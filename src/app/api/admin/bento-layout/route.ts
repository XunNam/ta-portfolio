import config from '@payload-config';
import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { getPayload, type Payload } from 'payload';

import { DEFAULT_BENTO_LAYOUT, normalizeBentoLayout } from '@/lib/bento-layout';

export const dynamic = 'force-dynamic';

async function requireAuthenticatedAdmin(request: Request): Promise<
  | { ok: true; payload: Payload }
  | { ok: false; response: NextResponse }
> {
  try {
    const payload = await getPayload({ config });
    const { user } = await payload.auth({ headers: request.headers });
    if (!user) {
      return {
        ok: false,
        response: NextResponse.json(
          { error: 'Bạn cần đăng nhập tài khoản Quản trị (/admin) để chỉnh sửa bố cục.' },
          { status: 401 },
        ),
      };
    }
    return { ok: true, payload };
  } catch (error) {
    console.error('[Bento Layout API] Lỗi xác thực Payload:', error);
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Không thể kết nối hệ thống xác thực CMS.' },
        { status: 500 },
      ),
    };
  }
}

function safeRevalidateHome() {
  try {
    revalidatePath('/');
  } catch {
    // Bỏ qua khi chạy ngoài ngữ cảnh request tĩnh
  }
}

export async function PATCH(request: Request) {
  const auth = await requireAuthenticatedAdmin(request);
  if (!auth.ok) return auth.response;

  let body: { bentoLayout?: unknown };
  try {
    body = (await request.json()) as { bentoLayout?: unknown };
  } catch {
    return NextResponse.json({ error: 'Dữ liệu gửi lên không hợp lệ.' }, { status: 400 });
  }

  if (!body || typeof body.bentoLayout !== 'object' || body.bentoLayout === null) {
    return NextResponse.json(
      { error: 'Thiếu dữ liệu cấu hình bố cục bentoLayout.' },
      { status: 400 },
    );
  }

  const normalized = normalizeBentoLayout(body.bentoLayout);

  try {
    await auth.payload.updateGlobal({
      slug: 'site-settings',
      data: {
        bentoLayout: normalized,
      },
    });

    safeRevalidateHome();

    return NextResponse.json({
      bentoLayout: normalized,
    });
  } catch (error) {
    console.error('[Bento Layout API] Lỗi cập nhật SiteSettings:', error);
    return NextResponse.json(
      { error: 'Không thể lưu cấu hình bố cục Bento vào CMS.' },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAuthenticatedAdmin(request);
  if (!auth.ok) return auth.response;

  try {
    await auth.payload.updateGlobal({
      slug: 'site-settings',
      data: {
        bentoLayout: DEFAULT_BENTO_LAYOUT,
      },
    });

    safeRevalidateHome();

    return NextResponse.json({
      bentoLayout: DEFAULT_BENTO_LAYOUT,
    });
  } catch (error) {
    console.error('[Bento Layout API] Lỗi khôi phục mặc định:', error);
    return NextResponse.json(
      { error: 'Không thể khôi phục bố cục mặc định.' },
      { status: 500 },
    );
  }
}
