/**
 * Chép dữ liệu từ MongoDB Atlas sang D1. Chỉ đọc Atlas, không sửa gì ở đó.
 *
 *   npm run import:atlas -- [cờ]            vào D1 cục bộ (.wrangler/)
 *   node scripts/cloudflare.mjs import [cờ] vào D1 thật (chọn môi trường bằng CLOUDFLARE_ENV)
 *
 * Cờ:
 *   --dry-run     chỉ đọc Atlas, sao lưu và báo số bản ghi
 *   --reset       XÓA dữ liệu đang có trong D1 đích rồi chép lại
 *   --copy-files  chép tệp từ địa chỉ R2 nguồn sang bucket R2 đích (dùng cho bản thử)
 *
 * Biến môi trường:
 *   MONGODB_URI          chuỗi kết nối Atlas (đặt trong shell hoặc tệp .env.migrate)
 *   SOURCE_R2_PUBLIC_URL địa chỉ công khai của bucket đang dùng
 */
import { createHash, pbkdf2Sync, randomBytes, timingSafeEqual } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { isDeepStrictEqual } from 'node:util';
import dotenv from 'dotenv';
import { BSON, MongoClient, type Db, type Document } from 'mongodb';
import { getPayload, type FlattenedField, type Payload } from 'payload';

import { getCloudflare } from '../lib/cloudflare';
import { plainTextToLexical } from '../payload/utils/richText';
import { stringsToOrderedTags } from '../payload/utils/tags';

for (const file of ['.env.migrate', '.env.local']) {
  dotenv.config({ path: path.resolve(process.cwd(), file), quiet: true });
}

// Thứ tự ghi: bản ghi được tham chiếu phải có trước.
const COLLECTIONS = [
  'users',
  'media',
  'documents',
  'experiences',
  'projects',
  'r2-file-meta',
] as const;
const GLOBALS = ['hero', 'site-settings', 'cv'] as const;
type CollectionSlug = (typeof COLLECTIONS)[number];
type GlobalSlug = (typeof GLOBALS)[number];
type Data = Record<string, unknown>;

// Phiên đăng nhập và khóa tạm không chuyển: quản trị viên đăng nhập lại.
const SKIPPED_FIELDS = new Set(['id', 'sessions', 'loginAttempts', 'lockUntil']);

const flags = new Set(process.argv.slice(2));
const dryRun = flags.has('--dry-run');
const reset = flags.has('--reset');
const copyFiles = flags.has('--copy-files');
for (const flag of flags) {
  if (!['--dry-run', '--reset', '--copy-files'].includes(flag)) {
    throw new Error(`Không hiểu cờ "${flag}".`);
  }
}

const warnings: string[] = [];
const ids = new Map<string, string>();

/** ID mới suy ra từ ID cũ, nên chạy lại vẫn cho cùng kết quả. */
function newId(collection: string, oldId: string): string {
  const hex = createHash('sha256').update(`${collection}:${oldId}`).digest('hex');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-5${hex.slice(13, 16)}-8${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

function isObjectId(value: unknown): boolean {
  return (value as { _bsontype?: string } | null)?._bsontype === 'ObjectId';
}

function oldIdOf(value: unknown): string {
  if (typeof value === 'string') return value;
  if (isObjectId(value)) return String(value);
  if (value && typeof value === 'object') {
    const doc = value as { id?: unknown; _id?: unknown };
    return oldIdOf(doc.id ?? doc._id);
  }
  return '';
}

function mapReference(collection: string, value: unknown, where: string): string | null {
  if (value === null || value === undefined || value === '') return null;
  const mapped = ids.get(`${collection}:${oldIdOf(value)}`);
  if (!mapped) {
    warnings.push(`${where}: liên kết tới ${collection}/${oldIdOf(value)} không còn tồn tại, bỏ qua.`);
  }
  return mapped ?? null;
}

/** Đổi ID trong nội dung Lexical: ảnh chèn, liên kết nội bộ, khối quan hệ. */
function mapRichText(node: unknown, where: string): unknown {
  if (Array.isArray(node)) return node.map((child) => mapRichText(child, where));
  if (isObjectId(node)) return String(node);
  if (node instanceof Date) return node.toISOString();
  if (!node || typeof node !== 'object') return node;

  const source = node as Data;
  const result: Data = {};
  for (const [key, value] of Object.entries(source)) result[key] = mapRichText(value, where);

  if (typeof source.relationTo === 'string' && source.value) {
    result.value = mapReference(source.relationTo, source.value, where);
  }
  return result;
}

function toIso(value: unknown): unknown {
  return value instanceof Date ? value.toISOString() : value;
}

function transformFields(fields: FlattenedField[], source: Data, where: string): Data {
  const result: Data = {};

  for (const field of fields) {
    if (!('name' in field) || SKIPPED_FIELDS.has(field.name)) continue;
    const value = source[field.name];
    const location = `${where}.${field.name}`;

    if (value === undefined || value === null) {
      // Trường có giá trị mặc định thì để D1 tự điền.
      if (!('defaultValue' in field) || field.defaultValue === undefined) {
        if (field.type !== 'array') result[field.name] = null;
      }
      continue;
    }

    switch (field.type) {
      case 'upload':
      case 'relationship':
        if (typeof field.relationTo !== 'string' || field.hasMany) {
          throw new Error(`${location}: script chưa hỗ trợ kiểu liên kết này.`);
        }
        result[field.name] = mapReference(field.relationTo, value, location);
        break;
      case 'richText':
        result[field.name] =
          typeof value === 'string'
            ? value.trim()
              ? plainTextToLexical(value)
              : null
            : mapRichText(value, location);
        break;
      case 'array': {
        const items = Array.isArray(value) ? value : [];
        // Dữ liệu cũ có thể lưu danh sách thẻ dưới dạng mảng chuỗi.
        const rows = items.every((item) => typeof item === 'string')
          ? stringsToOrderedTags(items as string[])
          : (items as Data[]);
        result[field.name] = rows.flatMap((row: object, index) => {
          const item = row as Data;
          const data = transformFields(field.flattenedFields, item, `${location}[${index}]`);
          const lostRequiredLink = field.flattenedFields.some(
            (child) =>
              (child.type === 'upload' || child.type === 'relationship') &&
              child.required &&
              !data[child.name],
          );
          if (lostRequiredLink) return [];
          const rowId = oldIdOf(item.id ?? item._id) || newId(location, String(index));
          return [{ ...data, id: rowId }];
        });
        break;
      }
      case 'group':
      case 'tab':
      case 'blocks':
        throw new Error(`${location}: script chưa hỗ trợ kiểu "${field.type}".`);
      case 'json':
        result[field.name] = mapRichText(value, location);
        break;
      default:
        result[field.name] = toIso(value);
    }
  }

  return result;
}

function transformDocument(fields: FlattenedField[], source: Document, where: string): Data {
  const data = transformFields(fields, source as Data, where);
  for (const key of ['createdAt', 'updatedAt'] as const) {
    if (source[key]) data[key] = new Date(source[key]).toISOString();
  }
  return data;
}

async function readSource(db: Db) {
  const names = (await db.listCollections().toArray()).map((item) => item.name);
  const collections = new Map<CollectionSlug, Document[]>();

  for (const slug of COLLECTIONS) {
    const name = [slug, `${slug}s`].find((candidate) => names.includes(candidate));
    collections.set(slug, name ? await db.collection(name).find().sort({ _id: 1 }).toArray() : []);
  }

  const globals = new Map<GlobalSlug, Document>();
  for (const slug of GLOBALS) {
    const doc = await db.collection('globals').findOne({ globalType: slug });
    if (doc) globals.set(slug, doc);
  }

  return { names, collections, globals };
}

/** Bản sao toàn bộ Atlas dạng Extended JSON (đọc lại được bằng mongoimport). */
async function backup(db: Db, names: string[]) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const directory = path.resolve(process.cwd(), 'backup-atlas', stamp);
  mkdirSync(directory, { recursive: true });
  for (const name of names) {
    const docs = await db.collection(name).find().toArray();
    writeFileSync(
      path.join(directory, `${name}.json`),
      BSON.EJSON.stringify(docs, undefined, 2, { relaxed: false }),
    );
  }
  console.log(`Đã sao lưu Atlas vào ${directory} (chứa mã băm mật khẩu, giữ kín).`);
}

function fieldsOf(payload: Payload, slug: CollectionSlug): FlattenedField[] {
  return payload.collections[slug].config.flattenedFields;
}

function globalFieldsOf(payload: Payload, slug: GlobalSlug): FlattenedField[] {
  return payload.globals.config.find((item) => item.slug === slug)!.flattenedFields;
}

/** Hỏi mật khẩu mà không hiện ký tự ra màn hình. */
async function askHidden(question: string): Promise<string> {
  process.stdout.write(question);
  const muted = new Writable({ write: (_chunk, _encoding, done) => done() });
  const reader = createInterface({ input: process.stdin, output: muted, terminal: Boolean(process.stdin.isTTY) });
  try {
    // Luồng vào đóng giữa chừng thì coi như bỏ qua, không treo tiến trình.
    return await Promise.race([
      reader.question(''),
      new Promise<string>((resolve) => reader.once('close', () => resolve(''))),
    ]);
  } finally {
    reader.close();
    process.stdout.write('\n');
  }
}

const WORKERS_HASH_PREFIX = 'pbkdf2-sha256-100k-v1:';

/** Tham số của hai kiểu mã băm Payload mà Workers không chạy được (quá 100.000 vòng). */
function oldHashParameters(hash: string) {
  const prefix = 'pbkdf2-sha256-v1:';
  return hash.startsWith(prefix)
    ? { digest: hash.slice(prefix.length), iterations: 600000, keyLength: 32 }
    : { digest: hash, iterations: 25000, keyLength: 512 };
}

/**
 * Muốn giữ nguyên mật khẩu thì phải băm lại với 100.000 vòng, nên cần người dùng nhập mật khẩu
 * hiện tại một lần.
 */
async function upgradePasswordHashes(users: Data[]) {
  for (const user of users) {
    const { hash, salt, email } = user as { hash?: string; salt?: string; email?: string };
    if (!hash || !salt || hash.startsWith(WORKERS_HASH_PREFIX)) continue;

    const { digest, iterations, keyLength } = oldHashParameters(hash);
    const expected = Buffer.from(digest, 'hex');
    let upgraded = false;
    for (let attempt = 0; attempt < 3 && !upgraded; attempt += 1) {
      const password = await askHidden(`Mật khẩu hiện tại của ${email} (Enter để bỏ qua): `);
      if (!password) break;

      const actual = pbkdf2Sync(password, salt, iterations, keyLength, 'sha256');
      if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
        console.log('Mật khẩu không đúng.');
        continue;
      }
      const newSalt = randomBytes(32).toString('hex');
      user.salt = newSalt;
      user.hash = WORKERS_HASH_PREFIX + pbkdf2Sync(password, newSalt, 100000, 32, 'sha256').toString('hex');
      upgraded = true;
    }
    if (!upgraded) {
      warnings.push(`${email}: chưa băm lại mật khẩu nên KHÔNG đăng nhập được trên Workers.`);
    } else {
      console.log(`Đã băm lại mật khẩu của ${email}.`);
    }
  }
}

async function prepareTarget(payload: Payload) {
  const occupied: string[] = [];
  for (const slug of COLLECTIONS) {
    const { totalDocs } = await payload.db.count({ collection: slug });
    if (totalDocs) occupied.push(`${slug} (${totalDocs})`);
  }
  for (const slug of GLOBALS) {
    const doc = (await payload.db.findGlobal({ slug })) as Data | null;
    if (doc?.createdAt) occupied.push(slug);
  }
  if (!occupied.length) return;

  if (!reset) {
    throw new Error(
      `D1 đích đã có dữ liệu: ${occupied.join(', ')}. Thêm --reset nếu muốn XÓA rồi chép lại.`,
    );
  }
  for (const slug of [...COLLECTIONS].reverse()) {
    await payload.db.deleteMany({ collection: slug, where: {} });
  }
  console.log('Đã xóa dữ liệu cũ trong D1 đích.');
}

/** So phần đã ghi với phần đọc lại: bỏ qua null, mảng rỗng và khóa chỉ có ở D1. */
function findDifferences(expected: unknown, actual: unknown, where: string): string[] {
  const isEmpty = (value: unknown) =>
    value === null || value === undefined || (Array.isArray(value) && value.length === 0);
  if (isEmpty(expected)) return isEmpty(actual) ? [] : [where];

  if (Array.isArray(expected)) {
    if (!Array.isArray(actual) || actual.length !== expected.length) return [where];
    return expected.flatMap((item, i) => findDifferences(item, actual[i], `${where}[${i}]`));
  }
  if (typeof expected === 'object') {
    if (!actual || typeof actual !== 'object') return [where];
    return Object.entries(expected as Data).flatMap(([key, value]) =>
      findDifferences(value, (actual as Data)[key], `${where}.${key}`),
    );
  }
  return isDeepStrictEqual(expected, actual) ? [] : [where];
}

function fileKeys(written: Map<CollectionSlug, Data[]>): Map<string, string | undefined> {
  const keys = new Map<string, string | undefined>();
  for (const slug of ['media', 'documents'] as const) {
    for (const doc of written.get(slug) ?? []) {
      if (typeof doc.filename !== 'string') continue;
      const prefix = String(doc.prefix ?? slug).replace(/^\/+|\/+$/g, '');
      keys.set(prefix ? `${prefix}/${doc.filename}` : doc.filename, doc.mimeType as string);
    }
  }
  for (const doc of written.get('r2-file-meta') ?? []) {
    const key = String(doc.r2Key);
    if (!keys.has(key)) keys.set(key, undefined);
  }
  return keys;
}

async function handleFiles(keys: Map<string, string | undefined>) {
  const base = (process.env.SOURCE_R2_PUBLIC_URL || 'https://ta-portfolio-r2.buitheanh.dev')
    .trim()
    .replace(/\/+$/, '');
  const bucket = copyFiles ? (await getCloudflare()).env.R2 : null;
  let ok = 0;

  for (const [key, mimeType] of keys) {
    const url = `${base}/${key.split('/').map(encodeURIComponent).join('/')}`;
    try {
      const response = await fetch(url, { method: bucket ? 'GET' : 'HEAD' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      if (bucket) {
        const contentType = response.headers.get('content-type') ?? mimeType;
        await bucket.put(key, await response.arrayBuffer(), {
          httpMetadata: contentType ? { contentType } : undefined,
        });
      }
      ok += 1;
    } catch (error) {
      warnings.push(`Tệp ${key}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  console.log(`${copyFiles ? 'Đã chép' : 'Mở được'} ${ok}/${keys.size} tệp từ ${base}.`);
}

async function main() {
  const uri = (process.env.MONGODB_URI || process.env.DATABASE_URI || '').trim();
  if (!uri) throw new Error('Thiếu MONGODB_URI (chuỗi kết nối MongoDB Atlas).');

  const client = new MongoClient(uri);
  await client.connect();
  let payload: Payload | undefined;

  try {
    const db = client.db();
    const source = await readSource(db);
    const total = [...source.collections.values()].reduce((sum, docs) => sum + docs.length, 0);
    if (!total && !source.globals.size) {
      throw new Error(`Database "${db.databaseName}" không có dữ liệu. Kiểm tra tên trong URI.`);
    }
    await backup(db, source.names);

    const { default: config } = await import('../payload/payload.config');
    payload = await getPayload({ config });

    for (const [slug, docs] of source.collections) {
      for (const doc of docs) ids.set(`${slug}:${String(doc._id)}`, newId(slug, String(doc._id)));
    }

    const written = new Map<CollectionSlug, Data[]>();
    for (const slug of COLLECTIONS) {
      written.set(
        slug,
        source.collections.get(slug)!.map((doc) => ({
          ...transformDocument(fieldsOf(payload!, slug), doc, `${slug}/${String(doc._id)}`),
          id: newId(slug, String(doc._id)),
        })),
      );
    }
    const globals = new Map<GlobalSlug, Data>();
    for (const [slug, doc] of source.globals) {
      globals.set(slug, transformDocument(globalFieldsOf(payload, slug), doc, slug));
    }

    console.log('Atlas:', Object.fromEntries([...written].map(([slug, docs]) => [slug, docs.length])));
    console.log('Global:', [...globals.keys()].join(', ') || '(không có)');

    if (dryRun) return;

    await upgradePasswordHashes(written.get('users')!);
    await prepareTarget(payload);

    const differences: string[] = [];
    for (const [slug, docs] of written) {
      for (const { id, ...data } of docs) {
        // Ghi thẳng qua tầng DB: không chạy hook, không tải lại tệp, không chụp lại ảnh.
        await payload.db.create({
          collection: slug,
          customID: id as string,
          data: structuredClone(data),
          returning: false,
        });
      }
      const { docs: stored } = await payload.db.find({ collection: slug, limit: 0, pagination: false });
      if (stored.length !== docs.length) {
        differences.push(`${slug}: ghi ${docs.length}, đọc lại ${stored.length}`);
      }
      const byId = new Map(stored.map((doc) => [String(doc.id), doc]));
      for (const doc of docs) {
        differences.push(...findDifferences(doc, byId.get(doc.id as string), `${slug}/${doc.id}`));
      }
    }

    for (const [slug, data] of globals) {
      await payload.db.updateGlobal({ slug, data: structuredClone(data), returning: false });
      differences.push(...findDifferences(data, await payload.db.findGlobal({ slug }), slug));
    }

    await handleFiles(fileKeys(written));

    if (differences.length) {
      console.error(`Đối chiếu: ${differences.length} chỗ KHÔNG khớp:\n  ${differences.join('\n  ')}`);
      process.exitCode = 1;
    } else {
      console.log('Đối chiếu: mọi bản ghi trong D1 khớp với Atlas.');
    }
  } finally {
    if (warnings.length) console.warn(`Cảnh báo:\n  ${warnings.join('\n  ')}`);
    await payload?.destroy();
    await client.close();
  }
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  // Binding của wrangler giữ tiến trình sống nên phải thoát chủ động.
  .finally(() => process.exit());
