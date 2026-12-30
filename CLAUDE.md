# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Portfolio cá nhân (Next.js App Router + Payload CMS 3 nhúng trong cùng app, Cloudflare D1 và R2, chạy trên Cloudflare Workers qua OpenNext). Nội dung UI và comment viết bằng tiếng Việt. Xem thêm `AGENTS.md`: phiên bản Next.js ở đây (16.x) có breaking changes, hãy đọc `node_modules/next/dist/docs/` trước khi viết code Next.js.

> **Hai môi trường:** `main` là bản chính thức (Worker `ta-portfolio`, `CLOUDFLARE_ENV=production`, https://buitheanh.dev); `dev` là bản phát triển (Worker `ta-portfolio-dev`, cấu hình gốc của `wrangler.jsonc`). Binding và `vars` không kế thừa giữa hai môi trường, thêm ở đâu phải thêm cả hai.
> Push vào `main` hoặc `dev` là Workers Builds tự áp migration và deploy Worker tương ứng. Bản chính thức không bật địa chỉ `workers.dev`.

## Lệnh thường dùng

```powershell
npm run dev                 # next dev (site: :3000, CMS: :3000/admin), D1/R2 giả lập cục bộ
npm run build               # next build --webpack
npm run preview             # build OpenNext và chạy trên workerd cục bộ
npm run payload migrate     # áp migration vào D1 cục bộ (thêm `:create` để sinh migration khi đổi schema)
npm run deploy:database     # áp migration vào D1 của môi trường chọn bằng CLOUDFLARE_ENV
npm run deploy              # build và deploy Worker (không đặt CLOUDFLARE_ENV = bản dev)
node scripts/cloudflare.mjs import   # chép dữ liệu MongoDB Atlas sang D1 trên Cloudflare (`npm run import:atlas` cho D1 cục bộ)
npm run start
npm run typecheck           # tsc --noEmit — kiểm tra duy nhất của dự án
npm run seed                # tsx src/scripts/seed.ts — nạp dữ liệu mẫu (idempotent)
npm run admin:bootstrap     # tạo admin đầu tiên, đọc FIRST_ADMIN_EMAIL / FIRST_ADMIN_PASSWORD (>= 15 ký tự) từ env
npm run generate:importmap  # chạy lại khi thêm/đổi component tham chiếu trong payload.config (cập nhật src/app/(payload)/admin/importMap.js)
```

- Không có test runner và không có linter; dùng `npm run typecheck` (và `npm run build`) để kiểm chứng thay đổi.
- Cấu hình: local dùng `.env.local` (mẫu `.env.example`, không commit); trên Cloudflare dùng `vars` trong `wrangler.jsonc` và `wrangler secret`. OpenNext đóng gói `.env*` vào Worker khi build.
- Script `src/scripts/migrate-from-atlas.ts` đọc `MONGODB_URI` (đặt trong `.env.migrate`, không commit), sao lưu vào `backup-atlas/`, ghi qua tầng DB rồi đối chiếu. Cờ: `--dry-run`, `--reset` (xóa D1 đích), `--copy-files` (chép tệp sang bucket đích).
- Dev server ghi log ra `.dev-*.log` (đã bị gitignore, không commit).

## Kiến trúc

**Hai nhóm route trong `src/app`:**
- `(frontend)/` — site công khai: `/`, `/projects/[slug]`, `/cv`, 404/error.
- `(payload)/` — admin Payload (`/admin`, `/api/[...slug]`) và view tùy biến `/admin/r2-files` (quản lý tệp R2). `importMap.js` là file sinh ra bởi Payload.
- `api/admin/*` — route handler riêng cho admin (`bento-layout`, `r2-files`), kiểm tra quyền qua `isAdminAuthenticated` trong `src/lib/cms.ts` hoặc `requireAuthenticatedAdmin`. `r2-files` thao tác trực tiếp trên binding R2 (đổi tên = đọc, ghi, xóa).

**Luồng dữ liệu CMS → frontend:**
- `src/payload/` định nghĩa schema: collections (`Users`, `Media`, `Documents`, `Experiences`, `Projects`, `R2FileMeta`), globals (`Hero`, `SiteSettings`, `CV`), `access/`, `hooks/`, `utils/`. Cấu hình gốc là `src/payload/payload.config.ts` (alias `@payload-config`).
- Frontend **không** gọi REST/GraphQL mà đọc qua Payload Local API trong `src/lib/cms.ts`. File này chuẩn hóa dữ liệu thô (`asString`, `normalizeImageMedia`, …) sang kiểu trong `src/types/portfolio.ts`, và bọc các hàm đọc công khai (`getProjectBySlug`, `getHeroData`, `getSiteSettings`, `getCVData`, `getPublishedExperiences`, `getPublishedProjects`) bằng `unstable_cache` với tag `portfolio-public` (revalidate 60s). Khi kết nối DB lỗi, `getSafePayload()` trả `null` và các hàm trả về giá trị fallback thay vì ném lỗi.
- Hook trong `src/payload/hooks/revalidate.ts` gọi `revalidateTag('portfolio-public', { expire: 0 })` + `revalidatePath` sau khi ghi collection/global. Collection/global mới ảnh hưởng trang công khai phải gắn các hook này; script chạy ngoài Next (seed, bootstrap) truyền `context: { disableRevalidate: true }` và hook đã nuốt lỗi thiếu cache context.
- `src/payload/hooks/previewImage.ts` tự chụp ảnh xem trước (1200×630) qua Cloudflare Browser Run cho dự án, lưu vào collection `media`.

**Lưu trữ tệp và D1:** `Media` và `Documents` đi qua `@payloadcms/storage-r2` tới binding R2 (`generateFileURL` trỏ thẳng `R2_PUBLIC_URL`; helper ở `src/lib/r2.ts`). Binding lấy qua `getCloudflare()` trong `src/lib/cloudflare.ts`. DB là D1 (`@payloadcms/db-d1-sqlite`, ID uuid, `push: false` nên đổi schema phải có migration). D1 kiểm tra khóa ngoại: không xóa được ảnh đang nằm trong `gallery`. Không có `sharp`: `srcset` dùng URL `/cdn-cgi/image/` khi `IMAGE_TRANSFORMATIONS=true`; ảnh phục vụ trực tiếp (`images.unoptimized: true` — cố ý, do lỗ hổng GHSA-2464-fhr4-w9xw).

**Bento Grid trang chủ:** bố cục lưu dạng JSON (`SiteSettings`), chuẩn hóa bằng `src/lib/bento-layout.ts` (ID thẻ cố định, 12/6/1 cột cho lg/md/sm, ràng buộc min/max width). Admin kéo-thả bằng `react-grid-layout` (`components/home/bento/BentoGridEditor.tsx`), người xem dùng `BentoGridStatic`; lưu qua `api/admin/bento-layout`.

**Bảo mật/cấu hình đáng chú ý:**
- `PAYLOAD_SECRET` bị từ chối ở runtime production nếu thiếu, yếu (< 32 ký tự) hoặc là giá trị placeholder.
- CORS/CSRF của Payload lấy từ `getAllowedOrigins()` (`src/lib/url.ts`) — gồm `NEXT_PUBLIC_SITE_URL` và `EXTRA_ALLOWED_ORIGINS`; đặt `NEXT_PUBLIC_SITE_URL` đúng origin (kể cả cổng) khi dùng admin.
- Mọi URL từ CMS đi qua `sanitizeHttpUrl` trước khi render.
- Workers chỉ cho PBKDF2 tối đa 100.000 vòng (`auth.passwordHashIterations`). GraphQL đã tắt. Cache trang dùng R2 (dữ liệu), D1 (tag) và Durable Object (hàng đợi), xem `open-next.config.ts`.
- Security headers cấu hình trong `next.config.ts`; `SITE_NOINDEX=true` lúc build thêm `X-Robots-Tag` cho bản thử.

## Quy ước

- TypeScript `strict`; alias `@/*` → `src/*`, `@payload-config` → `src/payload/payload.config.ts`.
- Cấu trúc: `components/` chia theo vùng (`ui`, `layout`, `home`, `projects`, `cv`, `admin`, `seo`, `providers`); component dùng chung là primitive trong `components/ui`. Tailwind CSS v4 (token thiết kế trong `src/app/globals.css`), animation bằng Framer Motion qua `MotionProvider`/`MotionPrimitives` (tôn trọng reduced motion).
- Component React dùng PascalCase (`ProjectCard.tsx`); module `lib/`, `payload/` dùng kebab-case hoặc camelCase theo file hiện có (`bento-layout.ts`, `previewImage.ts`) — theo file lân cận.
- Phông chữ có subset `vietnamese`; mọi chuỗi giao diện/CMS dùng tiếng Việt có dấu.
- Tài liệu sản phẩm: `docs/SRS.md`, `docs/PRODUCT_BACKLOG.md`; kế hoạch theo phase ở `planing/phase/`.

## Commit và push

- Khi được yêu cầu hoàn thành, commit và push lên GitHub: luôn ký commit bằng khóa đã được thiết lập sẵn. Nếu không tìm thấy khóa, hoặc hết thời gian chờ do người dùng chưa thao tác nhập mã khóa để ký, tuyệt đối không push commit chưa được ký lên GitHub.
