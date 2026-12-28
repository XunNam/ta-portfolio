import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';

import { NO_STORE_HEADERS, requireAuthenticatedAdmin } from '@/lib/admin-auth';
import { DEFAULT_BENTO_LAYOUT, normalizeBentoLayout } from '@/lib/bento-layout';

export const dynamic = 'force-dynamic';

function safeRevalidateHome() {
  try {
    revalidatePath('/');
  } catch {
    // Bỏ qua khi chạy ngoài ngữ cảnh request tĩnh
  }
}

export async function PATCH(request: Request) {
  const auth = await requireAuthenticatedAdmin(request, { requireSameOrigin: true });
  if (!auth.ok) return auth.response;

  let body: { bentoLayout?: unknown };
  try {
    body = (await request.json()) as { bentoLayout?: unknown };
  } catch {
    return NextResponse.json(
      { error: 'Dữ liệu gửi lên không hợp lệ.' },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  if (!body || typeof body.bentoLayout !== 'object' || body.bentoLayout === null) {
    return NextResponse.json(
      { error: 'Thiếu dữ liệu cấu hình bố cục bentoLayout.' },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const normalized = normalizeBentoLayout(body.bentoLayout);

  try {
    await auth.payload.updateGlobal({
      slug: 'site-settings',
      overrideAccess: false,
      user: auth.user,
      data: {
        bentoLayout: normalized as unknown as Record<string, unknown>,
      },
    });

    safeRevalidateHome();

    return NextResponse.json(
      {
        bentoLayout: normalized,
      },
      { headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    console.error('[Bento Layout API] Lỗi cập nhật SiteSettings:', error);
    return NextResponse.json(
      { error: 'Không thể lưu cấu hình bố cục Bento vào CMS.' },
      { status: 500, headers: NO_STORE_HEADERS },
    );
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAuthenticatedAdmin(request, { requireSameOrigin: true });
  if (!auth.ok) return auth.response;

  try {
    await auth.payload.updateGlobal({
      slug: 'site-settings',
      overrideAccess: false,
      user: auth.user,
      data: {
        bentoLayout: DEFAULT_BENTO_LAYOUT as unknown as Record<string, unknown>,
      },
    });

    safeRevalidateHome();

    return NextResponse.json(
      {
        bentoLayout: DEFAULT_BENTO_LAYOUT,
      },
      { headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    console.error('[Bento Layout API] Lỗi khôi phục mặc định:', error);
    return NextResponse.json(
      { error: 'Không thể khôi phục bố cục mặc định.' },
      { status: 500, headers: NO_STORE_HEADERS },
    );
  }
}
