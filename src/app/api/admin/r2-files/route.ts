import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import type { Payload, TypedUser } from 'payload';

import {
  NO_STORE_HEADERS,
  requireAuthenticatedAdmin,
  validateR2ObjectKey,
} from '@/lib/admin-auth';
import { getCloudflare } from '@/lib/cloudflare';
import { buildR2PublicUrl } from '@/lib/r2';
import type { R2ObjectItem } from '@/types/portfolio';

export const dynamic = 'force-dynamic';

type CmsDocMatch = {
  collection: 'media' | 'documents';
  id: string;
  filename: string;
  prefix?: string;
};

function extractFilename(key: string): string {
  const parts = key.split('/');
  return parts[parts.length - 1] || key;
}

function extractDirPrefix(key: string): string {
  const idx = key.lastIndexOf('/');
  return idx >= 0 ? key.slice(0, idx) : '';
}

function toObjectKey(prefix: unknown, filename: unknown): string {
  const cleanFilename = typeof filename === 'string' ? filename.replace(/^\/+/, '') : '';
  const cleanPrefix =
    typeof prefix === 'string' ? prefix.replace(/^\/+|\/+$/g, '') : '';
  if (!cleanFilename) return '';
  return cleanPrefix ? `${cleanPrefix}/${cleanFilename}` : cleanFilename;
}

type StoredObject = { key: string; size: number; uploaded: Date };

type StoredObjectBody = StoredObject & {
  body: ReadableStream;
  httpMetadata?: Record<string, unknown>;
  customMetadata?: Record<string, string>;
};

// Phần binding R2 mà trang này dùng.
type FileBucket = {
  list(options: { cursor?: string }): Promise<{
    objects: StoredObject[];
    truncated: boolean;
    cursor?: string;
  }>;
  head(key: string): Promise<StoredObject | null>;
  get(key: string): Promise<StoredObjectBody | null>;
  put(
    key: string,
    value: ReadableStream,
    options: Pick<StoredObjectBody, 'httpMetadata' | 'customMetadata'>,
  ): Promise<unknown>;
  delete(key: string): Promise<void>;
};

async function getBucket(): Promise<FileBucket> {
  const { env } = await getCloudflare();
  return env.R2 as unknown as FileBucket;
}

function validateNewFilename(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed || trimmed === '.') {
    return 'Tên tệp mới không được để trống.';
  }
  if (/[\x00-\x1f\x7f]/.test(trimmed)) {
    return 'Tên tệp chứa ký tự điều khiển không hợp lệ.';
  }
  if (trimmed.includes('/') || trimmed.includes('\\') || trimmed.includes('..')) {
    return 'Tên tệp không được chứa ký tự "/", "\\" hoặc "..".';
  }
  if (trimmed.length > 220) {
    return 'Tên tệp không được vượt quá 220 ký tự.';
  }
  return null;
}

function safeRevalidatePublicRoutes() {
  try {
    revalidateTag('portfolio-public', { expire: 0 });
  } catch {
    // Bỏ qua nếu gọi ngoài ngữ cảnh Next.js
  }
  for (const path of ['/', '/cv']) {
    try {
      revalidatePath(path);
    } catch {
      // Bỏ qua nếu gọi ngoài ngữ cảnh tĩnh
    }
  }
}

async function findMatchingCmsDocs(
  payload: Payload,
  user: TypedUser,
  targetKey: string,
): Promise<CmsDocMatch[]> {
  const matches: CmsDocMatch[] = [];

  for (const collection of ['media', 'documents'] as const) {
    const res = await payload.find({
      collection,
      limit: 1000,
      depth: 0,
      overrideAccess: false,
      user,
    });

    for (const rawDoc of res.docs) {
      const doc = rawDoc as unknown as Record<string, unknown>;
      const key = toObjectKey(doc.prefix, doc.filename);
      if (key === targetKey) {
        matches.push({
          collection,
          id: String(doc.id ?? doc._id),
          filename: String(doc.filename ?? ''),
          prefix: typeof doc.prefix === 'string' ? doc.prefix : undefined,
        });
      }
    }
  }

  return matches;
}

export async function GET(request: Request) {
  const auth = await requireAuthenticatedAdmin(request);
  if (!auth.ok) return auth.response;

  try {
    const { payload, user } = auth;
    const bucket = await getBucket();

    // 1. Liệt kê toàn bộ objects trên Cloudflare R2 (phân trang bằng cursor)
    const rawObjects: Array<{ key: string; size: number; lastModified: string }> = [];
    let cursor: string | undefined;

    do {
      const result = await bucket.list({ cursor });

      for (const obj of result.objects) {
        if (obj.key.endsWith('/')) continue;
        rawObjects.push({
          key: obj.key,
          size: obj.size,
          lastModified: obj.uploaded.toISOString(),
        });
      }

      cursor = result.truncated ? result.cursor : undefined;
    } while (cursor);

    // 2. Truy vấn metadata tiếng Việt & nguồn CMS từ D1
    const [metaResult, mediaResult, docsResult] = await Promise.all([
      payload.find({
        collection: 'r2-file-meta',
        limit: 1000,
        depth: 0,
        overrideAccess: false,
        user,
      }),
      payload.find({
        collection: 'media',
        limit: 1000,
        depth: 0,
        overrideAccess: false,
        user,
      }),
      payload.find({
        collection: 'documents',
        limit: 1000,
        depth: 0,
        overrideAccess: false,
        user,
      }),
    ]);

    const descriptionByKey = new Map<string, string>();
    for (const raw of metaResult.docs) {
      const doc = raw as unknown as Record<string, unknown>;
      if (typeof doc.r2Key === 'string') {
        descriptionByKey.set(
          doc.r2Key,
          typeof doc.description === 'string' ? doc.description : '',
        );
      }
    }

    const cmsSourceByKey = new Map<string, 'media' | 'documents'>();
    for (const raw of mediaResult.docs) {
      const doc = raw as unknown as Record<string, unknown>;
      const key = toObjectKey(doc.prefix, doc.filename);
      if (key) cmsSourceByKey.set(key, 'media');
    }
    for (const raw of docsResult.docs) {
      const doc = raw as unknown as Record<string, unknown>;
      const key = toObjectKey(doc.prefix, doc.filename);
      if (key) cmsSourceByKey.set(key, 'documents');
    }

    // 3. Ghép dữ liệu R2 + D1
    let items: R2ObjectItem[] = rawObjects.map((obj) => ({
      key: obj.key,
      filename: extractFilename(obj.key),
      size: obj.size,
      lastModified: obj.lastModified,
      publicUrl: buildR2PublicUrl(obj.key),
      description: descriptionByKey.get(obj.key) ?? '',
      cmsSource: cmsSourceByKey.get(obj.key) ?? 'r2-only',
    }));

    // 4. Lọc theo từ khóa, khoảng ngày giờ upload & sắp xếp
    const { searchParams } = new URL(request.url);
    const q = (searchParams.get('q') ?? '').trim().toLowerCase();
    const fromParam = (searchParams.get('from') ?? '').trim();
    const toParam = (searchParams.get('to') ?? '').trim();
    const sort = (searchParams.get('sort') ?? 'newest').trim();

    if (q) {
      items = items.filter(
        (item) =>
          item.filename.toLowerCase().includes(q) ||
          item.key.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q),
      );
    }

    if (fromParam) {
      const fromTime = new Date(fromParam).getTime();
      if (!Number.isNaN(fromTime)) {
        items = items.filter((item) => new Date(item.lastModified).getTime() >= fromTime);
      }
    }

    if (toParam) {
      const toTime = new Date(toParam).getTime();
      if (!Number.isNaN(toTime)) {
        items = items.filter((item) => new Date(item.lastModified).getTime() <= toTime);
      }
    }

    if (sort === 'name-asc') {
      items.sort((a, b) =>
        a.filename.localeCompare(b.filename, 'vi', { sensitivity: 'base' }),
      );
    } else if (sort === 'name-desc') {
      items.sort((a, b) =>
        b.filename.localeCompare(a.filename, 'vi', { sensitivity: 'base' }),
      );
    } else {
      items.sort(
        (a, b) =>
          new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime(),
      );
    }

    return NextResponse.json(
      {
        items,
        total: items.length,
      },
      { headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    console.error('[R2 Admin API] Lỗi GET /api/admin/r2-files:', error);
    return NextResponse.json(
      { error: 'Không thể tải danh sách tệp từ Cloudflare R2. Vui lòng kiểm tra kết nối R2.' },
      { status: 500, headers: NO_STORE_HEADERS },
    );
  }
}

export async function PATCH(request: Request) {
  const auth = await requireAuthenticatedAdmin(request, { requireSameOrigin: true });
  if (!auth.ok) return auth.response;

  let body: {
    oldKey?: unknown;
    newFilename?: unknown;
    description?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { error: 'Dữ liệu gửi lên không hợp lệ.' },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const oldKey = typeof body.oldKey === 'string' ? body.oldKey.trim() : '';
  if (!oldKey) {
    return NextResponse.json(
      { error: 'Thiếu khóa tệp gốc (oldKey).' },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const oldKeyError = validateR2ObjectKey(oldKey);
  if (oldKeyError) {
    return NextResponse.json(
      { error: oldKeyError },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const hasNewFilename = typeof body.newFilename === 'string';
  const targetFilename = hasNewFilename
    ? (body.newFilename as string).trim()
    : extractFilename(oldKey);

  const filenameError = validateNewFilename(targetFilename);
  if (filenameError) {
    return NextResponse.json(
      { error: filenameError },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const dirPrefix = extractDirPrefix(oldKey);
  const newKey = dirPrefix ? `${dirPrefix}/${targetFilename}` : targetFilename;
  const newKeyError = validateR2ObjectKey(newKey);
  if (newKeyError) {
    return NextResponse.json(
      { error: newKeyError },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const hasDescriptionField = typeof body.description === 'string';
  const nextDescription = hasDescriptionField
    ? (body.description as string).trim()
    : undefined;

  const { payload, user } = auth;

  try {
    const bucket = await getBucket();

    // Tìm bản ghi meta & collection hiện có
    const existingMetaRes = await payload.find({
      collection: 'r2-file-meta',
      where: { r2Key: { equals: oldKey } },
      limit: 1,
      depth: 0,
      overrideAccess: false,
      user,
    });
    const existingMetaDoc = existingMetaRes.docs[0] as
      | (Record<string, unknown> & { id: string })
      | undefined;

    // Trường hợp A: Không đổi tên tệp — chỉ cập nhật/upsert mô tả tiếng Việt
    if (newKey === oldKey) {
      if (hasDescriptionField) {
        if (existingMetaDoc) {
          await payload.update({
            collection: 'r2-file-meta',
            id: existingMetaDoc.id,
            overrideAccess: false,
            user,
            data: { description: nextDescription ?? '' },
          });
        } else if (nextDescription) {
          await payload.create({
            collection: 'r2-file-meta',
            overrideAccess: false,
            user,
            data: {
              r2Key: oldKey,
              description: nextDescription,
            },
          });
        }
      }

      const head = await bucket.head(oldKey);
      if (!head) {
        return NextResponse.json(
          { error: `Không tìm thấy tệp "${oldKey}" trên R2.` },
          { status: 404, headers: NO_STORE_HEADERS },
        );
      }
      const cmsMatches = await findMatchingCmsDocs(payload, user, oldKey);

      return NextResponse.json(
        {
          item: {
            key: oldKey,
            filename: extractFilename(oldKey),
            size: head.size,
            lastModified: head.uploaded.toISOString(),
            publicUrl: buildR2PublicUrl(oldKey),
            description:
              nextDescription ??
              (typeof existingMetaDoc?.description === 'string'
                ? existingMetaDoc.description
                : ''),
            cmsSource: cmsMatches[0]?.collection ?? 'r2-only',
          } satisfies R2ObjectItem,
        },
        { headers: NO_STORE_HEADERS },
      );
    }

    // Trường hợp B: Đổi tên tệp. Binding R2 không có lệnh đổi tên nên đọc, ghi rồi xóa.
    // Bước 1: Kiểm tra tên mới chưa tồn tại trên R2
    if (await bucket.head(newKey)) {
      return NextResponse.json(
        { error: `Tên tệp "${targetFilename}" đã tồn tại trên bucket R2.` },
        { status: 409, headers: NO_STORE_HEADERS },
      );
    }

    const source = await bucket.get(oldKey);
    if (!source) {
      return NextResponse.json(
        { error: `Không tìm thấy tệp gốc "${oldKey}" trên R2.` },
        { status: 404, headers: NO_STORE_HEADERS },
      );
    }

    const cmsMatches = await findMatchingCmsDocs(payload, user, oldKey);

    // Bước 2: Ghi sang key mới, giữ nguyên metadata
    await bucket.put(newKey, source.body, {
      httpMetadata: source.httpMetadata,
      customMetadata: source.customMetadata,
    });

    // Bước 3: Cập nhật bản ghi trong D1, giữ nguyên ID (có rollback nếu lỗi)
    const finalDescription =
      nextDescription ??
      (typeof existingMetaDoc?.description === 'string'
        ? existingMetaDoc.description
        : '');

    try {
      if (existingMetaDoc) {
        await payload.db.updateOne({
          collection: 'r2-file-meta',
          id: existingMetaDoc.id,
          data: {
            r2Key: newKey,
            description: finalDescription,
          },
        });
      } else if (finalDescription) {
        await payload.create({
          collection: 'r2-file-meta',
          overrideAccess: false,
          user,
          data: {
            r2Key: newKey,
            description: finalDescription,
          },
        });
      }

      const nextPublicUrl = buildR2PublicUrl(newKey);
      for (const match of cmsMatches) {
        await payload.db.updateOne({
          collection: match.collection,
          id: match.id,
          data: {
            filename: targetFilename,
            url: nextPublicUrl,
          },
        });
      }
    } catch (dbError) {
      console.error('[R2 Admin API] Lỗi cập nhật D1, đang rollback newKey:', dbError);
      try {
        await bucket.delete(newKey);
      } catch (rollbackErr) {
        console.error('[R2 Admin API] Rollback DeleteObject(newKey) thất bại:', rollbackErr);
      }
      return NextResponse.json(
        {
          error:
            'Cập nhật cơ sở dữ liệu thất bại, hệ thống đã hoàn tác tệp mới để bảo toàn dữ liệu.',
        },
        { status: 500, headers: NO_STORE_HEADERS },
      );
    }

    // Bước 4: Xóa oldKey trên R2 sau khi DB đã cập nhật thành công
    await bucket.delete(oldKey);
    safeRevalidatePublicRoutes();

    const updatedHead = await bucket.head(newKey);

    return NextResponse.json(
      {
        item: {
          key: newKey,
          filename: targetFilename,
          size: updatedHead?.size ?? source.size,
          lastModified: (updatedHead?.uploaded ?? new Date()).toISOString(),
          publicUrl: buildR2PublicUrl(newKey),
          description: finalDescription,
          cmsSource: cmsMatches[0]?.collection ?? 'r2-only',
        } satisfies R2ObjectItem,
      },
      { headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    console.error('[R2 Admin API] Lỗi PATCH /api/admin/r2-files:', error);
    return NextResponse.json(
      { error: 'Không thể cập nhật thông tin hoặc đổi tên tệp trên R2.' },
      { status: 500, headers: NO_STORE_HEADERS },
    );
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAuthenticatedAdmin(request, { requireSameOrigin: true });
  if (!auth.ok) return auth.response;

  let body: { key?: unknown };
  try {
    body = (await request.json()) as { key?: unknown };
  } catch {
    return NextResponse.json(
      { error: 'Dữ liệu gửi lên không hợp lệ.' },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const key = typeof body?.key === 'string' ? body.key.trim() : '';
  if (!key) {
    return NextResponse.json(
      { error: 'Thiếu khóa tệp cần xóa (key).' },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const keyError = validateR2ObjectKey(key);
  if (keyError) {
    return NextResponse.json(
      { error: keyError },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  try {
    const { payload, user } = auth;
    const bucket = await getBucket();
    const cmsMatches = await findMatchingCmsDocs(payload, user, key);

    // 1. Xóa bản ghi media/documents trước: D1 từ chối nếu ảnh còn nằm trong thư viện dự án,
    //    khi đó tệp trên R2 phải được giữ lại.
    try {
      for (const match of cmsMatches) {
        await payload.db.deleteOne({
          collection: match.collection,
          where: { id: { equals: match.id } },
        });
      }
    } catch (dbError) {
      console.error('[R2 Admin API] Không xóa được bản ghi liên kết với tệp:', dbError);
      return NextResponse.json(
        { error: 'Tệp đang được dùng trong nội dung. Hãy gỡ tệp khỏi nội dung rồi xóa lại.' },
        { status: 409, headers: NO_STORE_HEADERS },
      );
    }

    // 2. Xóa object trên R2 và bản ghi mô tả
    await bucket.delete(key);
    await payload.delete({
      collection: 'r2-file-meta',
      where: { r2Key: { equals: key } },
      overrideAccess: false,
      user,
    });

    safeRevalidatePublicRoutes();

    return NextResponse.json(
      {
        deletedKey: key,
        removedCmsRecords: cmsMatches.length,
      },
      { headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    console.error('[R2 Admin API] Lỗi DELETE /api/admin/r2-files:', error);
    return NextResponse.json(
      { error: 'Không thể xóa tệp khỏi Cloudflare R2 Bucket.' },
      { status: 500, headers: NO_STORE_HEADERS },
    );
  }
}
