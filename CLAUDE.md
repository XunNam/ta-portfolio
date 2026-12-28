# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Portfolio cá nhân (Next.js App Router + Payload CMS 3 nhúng trong cùng app, MongoDB Atlas, Cloudflare R2, deploy Vercel). Nội dung UI và comment viết bằng tiếng Việt. Xem thêm `AGENTS.md`: phiên bản Next.js ở đây (16.x) có breaking changes, hãy đọc `node_modules/next/dist/docs/` trước khi viết code Next.js.

> **Đang chuyển đổi (nhánh `claude/project-thread-hgle1z`, chưa gộp vào `main`):** nhánh này chạy Cloudflare Workers (OpenNext), D1 và R2 binding. Các phần bên dưới về MongoDB và Vercel mô tả `main`. Chạy local: tạo `.dev.vars` (`PAYLOAD_SECRET`, `NEXT_PUBLIC_SITE_URL=http://localhost:8787`), nạp vào môi trường, `npm run payload migrate`, rồi `npm run preview`.

## Lệnh thường dùng

```powershell
npm run dev                 # next dev --turbopack (site: :3000, CMS: :3000/admin)
npm run build               # next build
npm run start
npm run typecheck           # tsc --noEmit — kiểm tra duy nhất của dự án
npm run seed                # tsx src/scripts/seed.ts — nạp dữ liệu mẫu (idempotent, cần DATABASE_URI)
npm run admin:bootstrap     # tạo admin đầu tiên, đọc FIRST_ADMIN_EMAIL / FIRST_ADMIN_PASSWORD (>= 15 ký tự) từ env
npm run generate:importmap  # chạy lại khi thêm/đổi component tham chiếu trong payload.config (cập nhật src/app/(payload)/admin/importMap.js)
```

- Không có test runner và không có linter; dùng `npm run typecheck` (và `npm run build`) để kiểm chứng thay đổi.
- Cấu hình môi trường: sao chép `.env.example` thành `.env.local` (`DATABASE_URI`, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SITE_URL`, các biến `R2_*`, `CLOUDFLARE_BROWSER_RUN_*`). Không commit `.env.local`.
- Dev server ghi log ra `.dev-*.log` (đã bị gitignore, không commit).

## Kiến trúc

**Hai nhóm route trong `src/app`:**
- `(frontend)/` — site công khai: `/`, `/projects/[slug]`, `/cv`, 404/error.
- `(payload)/` — admin Payload (`/admin`, `/api/[...slug]`) và view tùy biến `/admin/r2-files` (quản lý tệp R2). `importMap.js` là file sinh ra bởi Payload.
- `api/admin/*` — route handler riêng cho admin (`bento-layout`, `r2-files`), kiểm tra quyền qua `isAdminAuthenticated` trong `src/lib/cms.ts`.

**Luồng dữ liệu CMS → frontend:**
- `src/payload/` định nghĩa schema: collections (`Users`, `Media`, `Documents`, `Experiences`, `Projects`, `R2FileMeta`), globals (`Hero`, `SiteSettings`, `CV`), `access/`, `hooks/`, `utils/`. Cấu hình gốc là `src/payload/payload.config.ts` (alias `@payload-config`).
- Frontend **không** gọi REST/GraphQL mà đọc qua Payload Local API trong `src/lib/cms.ts`. File này chuẩn hóa dữ liệu thô (`asString`, `normalizeImageMedia`, …) sang kiểu trong `src/types/portfolio.ts`, và bọc các hàm đọc công khai (`getHeroData`, `getSiteSettings`, `getCVData`, `getPublishedExperiences`, `getPublishedProjects`) bằng `unstable_cache` với tag `portfolio-public` (revalidate 60s). Khi kết nối DB lỗi, `getSafePayload()` trả `null` và các hàm trả về giá trị fallback thay vì ném lỗi.
- Hook trong `src/payload/hooks/revalidate.ts` gọi `revalidateTag('portfolio-public', { expire: 0 })` + `revalidatePath` sau khi ghi collection/global. Collection/global mới ảnh hưởng trang công khai phải gắn các hook này; script chạy ngoài Next (seed, bootstrap) truyền `context: { disableRevalidate: true }` và hook đã nuốt lỗi thiếu cache context.
- `src/payload/hooks/previewImage.ts` tự chụp ảnh xem trước (1200×630) qua Cloudflare Browser Run cho dự án, lưu vào collection `media`.

**Lưu trữ tệp:** `Media` và `Documents` đi qua `@payloadcms/storage-s3` tới Cloudflare R2 (`disableLocalStorage`, `generateFileURL` trỏ thẳng `R2_PUBLIC_URL`; helper ở `src/lib/r2.ts`). Plugin chỉ bật khi `isR2Configured()`. Ảnh phục vụ trực tiếp (`images.unoptimized: true` trong `next.config.ts` — cố ý, do lỗ hổng GHSA-2464-fhr4-w9xw của bộ tối ưu ảnh); `remotePatterns` sinh từ `R2_PUBLIC_URL`.

**Bento Grid trang chủ:** bố cục lưu dạng JSON (`SiteSettings`), chuẩn hóa bằng `src/lib/bento-layout.ts` (ID thẻ cố định, 12/6/1 cột cho lg/md/sm, ràng buộc min/max width). Admin kéo-thả bằng `react-grid-layout` (`components/home/bento/BentoGridEditor.tsx`), người xem dùng `BentoGridStatic`; lưu qua `api/admin/bento-layout`.

**Bảo mật/cấu hình đáng chú ý:**
- `PAYLOAD_SECRET` bị từ chối ở runtime production nếu thiếu, yếu (< 32 ký tự) hoặc là giá trị placeholder.
- CORS/CSRF của Payload lấy từ `getAllowedOrigins()` (`src/lib/url.ts`) — gồm `NEXT_PUBLIC_SITE_URL`, `VERCEL_URL`, `VERCEL_PROJECT_PRODUCTION_URL`; đặt `NEXT_PUBLIC_SITE_URL` đúng origin (kể cả cổng) khi dùng admin.
- Mọi URL từ CMS đi qua `sanitizeHttpUrl` trước khi render.
- Database cố định tên `ta-portfolio` qua `DATABASE_URI`; app không drop/ghi đè dữ liệu khi khởi động.
- Security headers cấu hình trong `next.config.ts`.

## Quy ước

- TypeScript `strict`; alias `@/*` → `src/*`, `@payload-config` → `src/payload/payload.config.ts`.
- Cấu trúc: `components/` chia theo vùng (`ui`, `layout`, `home`, `projects`, `cv`, `admin`, `seo`, `providers`); component dùng chung là primitive trong `components/ui`. Tailwind CSS v4 (token thiết kế trong `src/app/globals.css`), animation bằng Framer Motion qua `MotionProvider`/`MotionPrimitives` (tôn trọng reduced motion).
- Component React dùng PascalCase (`ProjectCard.tsx`); module `lib/`, `payload/` dùng kebab-case hoặc camelCase theo file hiện có (`bento-layout.ts`, `previewImage.ts`) — theo file lân cận.
- Phông chữ có subset `vietnamese`; mọi chuỗi giao diện/CMS dùng tiếng Việt có dấu.
- Tài liệu sản phẩm: `docs/SRS.md`, `docs/PRODUCT_BACKLOG.md`; kế hoạch theo phase ở `planing/phase/`.

## Commit và push

- Khi được yêu cầu hoàn thành, commit và push lên GitHub: luôn ký commit bằng khóa đã được thiết lập sẵn. Nếu không tìm thấy khóa, hoặc hết thời gian chờ do người dùng chưa thao tác nhập mã khóa để ký, tuyệt đối không push commit chưa được ký lên GitHub.
