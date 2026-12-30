// Chạy lệnh trên tài nguyên Cloudflare thật: `node scripts/cloudflare.mjs <migrate|seed|bootstrap|import|deploy>`.
// Cần `wrangler login` hoặc CLOUDFLARE_API_TOKEN. Chọn môi trường wrangler bằng CLOUDFLARE_ENV.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { unstable_readConfig } from 'wrangler';

const [task, ...args] = process.argv.slice(2);
const commands = {
  migrate: ['npx payload migrate'],
  seed: ['npm run seed'],
  bootstrap: ['npm run admin:bootstrap'],
  import: [['npm run import:atlas --', ...args].join(' ')],
  deploy: ['npx opennextjs-cloudflare build', 'npx opennextjs-cloudflare deploy'],
}[task];

if (!commands) {
  console.error('Dùng: node scripts/cloudflare.mjs <migrate|seed|bootstrap|import|deploy>');
  process.exit(1);
}

// Trên Workers Builds: chỉ nhánh main được đụng tới bản chính thức, và main phải dùng đúng bản đó.
const branch = process.env.WORKERS_CI_BRANCH;
if (branch && (branch === 'main') !== (process.env.CLOUDFLARE_ENV === 'production')) {
  console.error(
    `Nhánh "${branch}" không khớp CLOUDFLARE_ENV. Nhánh main cần CLOUDFLARE_ENV=production, nhánh khác thì không đặt.`,
  );
  process.exit(1);
}

const env = { ...process.env, NODE_ENV: 'production' };
const remoteConfig = 'wrangler.remote.jsonc';

if (task === 'deploy') {
  // OpenNext đóng gói các tệp .env* này vào Worker: không để lọt chuỗi kết nối cũ hay mật khẩu.
  const forbidden = /^\s*(export\s+)?(DATABASE_URI|MONGODB_URI|FIRST_ADMIN_PASSWORD)\s*=\s*\S/m;
  const leaking = ['.env', '.env.local', '.env.production', '.env.production.local'].filter(
    (file) => existsSync(file) && forbidden.test(readFileSync(file, 'utf8')),
  );
  if (leaking.length) {
    console.error(
      `Xóa DATABASE_URI, MONGODB_URI, FIRST_ADMIN_PASSWORD khỏi ${leaking.join(', ')} trước khi deploy.`,
    );
    process.exit(1);
  }
  // Next.js đóng cứng NEXT_PUBLIC_* và header ngay lúc build, nên `vars` phải có mặt từ lúc này.
  const { vars } = unstable_readConfig({ env: process.env.CLOUDFLARE_ENV });
  const missing = ['NEXT_PUBLIC_SITE_URL', 'R2_PUBLIC_URL'].filter((name) => !vars[name]);
  if (missing.length) {
    console.error(`Điền ${missing.join(', ')} vào "vars" của wrangler.jsonc trước khi deploy.`);
    process.exit(1);
  }
  Object.assign(env, vars);
} else {
  // Script chạy ngoài Worker chỉ nối được D1 thật khi binding có "remote": true. Không ghi cờ này
  // vào wrangler.jsonc, vì `preview` cục bộ cũng sẽ đọc và ghi thẳng vào D1 thật.
  const config = readFileSync('wrangler.jsonc', 'utf8');
  // Chép tệp (--copy-files) cần ghi vào bucket thật.
  const bindings = args.includes('--copy-files') ? ['D1', 'R2'] : ['D1'];
  writeFileSync(
    remoteConfig,
    bindings.reduce(
      (text, name) => text.replaceAll(`"binding": "${name}",`, `"binding": "${name}", "remote": true,`),
      config,
    ),
  );
  env.PAYLOAD_WRANGLER_REMOTE_CONFIG = remoteConfig;
}

let exitCode = 0;
try {
  for (const command of commands) {
    const { status } = spawnSync(command, { env, stdio: 'inherit', shell: true });
    if (status !== 0) {
      exitCode = status ?? 1;
      break;
    }
  }
} finally {
  rmSync(remoteConfig, { force: true });
}
process.exit(exitCode);
