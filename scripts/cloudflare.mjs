// Chạy lệnh trên tài nguyên Cloudflare thật: `node scripts/cloudflare.mjs <migrate|seed|bootstrap|deploy>`.
// Cần `wrangler login` hoặc CLOUDFLARE_API_TOKEN. Chọn môi trường wrangler bằng CLOUDFLARE_ENV.
import { spawnSync } from 'node:child_process';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { unstable_readConfig } from 'wrangler';

const task = process.argv[2];
const commands = {
  migrate: ['npx payload migrate'],
  seed: ['npm run seed'],
  bootstrap: ['npm run admin:bootstrap'],
  deploy: ['npx opennextjs-cloudflare build', 'npx opennextjs-cloudflare deploy'],
}[task];

if (!commands) {
  console.error('Dùng: node scripts/cloudflare.mjs <migrate|seed|bootstrap|deploy>');
  process.exit(1);
}

const env = { ...process.env, NODE_ENV: 'production' };
const remoteConfig = 'wrangler.remote.jsonc';

if (task === 'deploy') {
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
  writeFileSync(remoteConfig, config.replaceAll('"binding": "D1",', '"binding": "D1", "remote": true,'));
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
