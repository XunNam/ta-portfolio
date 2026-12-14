import { getPayload } from 'payload';
import payloadConfig from '../payload/payload.config';

async function bootstrapAdmin() {
  const email = process.env.FIRST_ADMIN_EMAIL?.trim();
  const password = process.env.FIRST_ADMIN_PASSWORD;
  if (!process.env.DATABASE_URI?.trim() || !email || !password || password.length < 15) {
    throw new Error('Cần DATABASE_URI, FIRST_ADMIN_EMAIL và mật khẩu tối thiểu 15 ký tự.');
  }

  const payload = await getPayload({ config: payloadConfig });
  try {
    const { totalDocs } = await payload.count({ collection: 'users', overrideAccess: true });
    if (totalDocs > 0) {
      throw new Error('Cơ sở dữ liệu đã có tài khoản quản trị.');
    }

    await payload.create({
      collection: 'users',
      overrideAccess: true,
      context: { provisionFirstAdmin: true },
      data: { email, password },
      depth: 0,
    });
    console.log('Đã tạo tài khoản quản trị đầu tiên.');
  } finally {
    await payload.destroy();
  }
}

bootstrapAdmin().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'Không thể tạo tài khoản quản trị.');
  process.exitCode = 1;
});
