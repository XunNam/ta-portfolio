# Lộ trình Phát triển Tăng trưởng (Incremental Development Roadmap) — Personal Portfolio

> **Repository gốc:** `d:\Đồ án\Portfolio\ta-portfolio` (`origin`: `https://github.com/XunNam/ta-portfolio.git`)  
> **Tài liệu nguồn:** [SRS.md](../../docs/SRS.md) (v1.2) · [PRODUCT_BACKLOG.md](../../docs/PRODUCT_BACKLOG.md)  
> **Tech Stack cốt lõi:** Next.js 15 (App Router + TypeScript strict) + Tailwind CSS v4 + Framer Motion + Payload CMS 3.0 + **MongoDB Atlas** + **Cloudflare R2** + **Vercel**  
> **Ngôn ngữ giao diện:** 100% Tiếng Việt (`Plus Jakarta Sans` + `Inter` + `JetBrains Mono`, hỗ trợ `vietnamese` subset; dự phòng `Be Vietnam Pro`)

---

## 1. Chiến lược Phát triển Tăng trưởng & Chia Giai đoạn

Mỗi giai đoạn (Phase) tạo ra một **phần tăng trưởng chạy được và kiểm chứng được độc lập**, tuân thủ nguyên tắc:
1. Làm gọn và hoàn thiện từng lớp từ **Nền tảng UI → CMS + Atlas + R2 → R2 File Manager → Trang chủ → Chi tiết Dự án → Trang CV PDF → Polish & Deploy Vercel**.
2. Không trộn lẫn tính năng **Phase 07 (Out-of-Scope)** vào các Phase MVP.
3. Kết thúc mỗi Phase phải **build sạch (`tsc` + `next build`), kiểm tra checklist thực tế, commit với tiêu đề + mô tả rõ ràng và push lên `origin/main`**.
4. **Tương thích ngược MongoDB Atlas & Khôi phục Tức thì:** Mọi thay đổi schema CMS và Frontend ở các Phase sau phải giữ tương thích ngược 100% với dữ liệu MongoDB Atlas sẵn có (không đổi tên slug/field đã phát hành, field mới luôn optional hoặc có `defaultValue`, không drop/reset DB lúc boot). Nếu xóa toàn bộ thư mục dự án, cài đặt lại và trỏ đúng `DATABASE_URI` + R2 Env, hệ thống phải load lại toàn bộ dữ liệu lên `/admin`, `/admin/r2-files` và Frontend ngay lập tức.

### Bảng tổng hợp các Phase

| File Kế hoạch | Tên Phase | Mã FR / US liên quan | Phần tăng trưởng đạt được (Increment) | Phạm vi |
|---|---|---|---|---|
| [00-roadmap-overview.md](./00-roadmap-overview.md) | Tổng quan Lộ trình & Quy chuẩn Git | Toàn dự án | Bản đồ phát triển, chuẩn môi trường Atlas/R2/Vercel và quy trình Commit/Push | Tài liệu |
| [phase-01-project-foundation-and-design-system.md](./phase-01-project-foundation-and-design-system.md) | Khởi tạo Dự án, Design Tokens & Khung Responsive | `FR-01`, `FR-07`, `US-01` → `US-03` | App Next.js chạy được, chuyển đổi Light (`Old Paper`) / Dark (`Warm Charcoal`) không FOUC, `Navbar`, `MobileDrawer`, `Footer`, UI Primitives *(Đã xong)* | **MVP** |
| [phase-02-payload-cms-and-mongodb-local.md](./phase-02-payload-cms-and-mongodb-local.md) | Payload CMS 3.0, MongoDB Atlas & Cloudflare R2 Storage | `FR-09`, `US-14` → `US-18`, `US-24` | Trang `/admin` kết nối MongoDB Atlas (`ta-portfolio`) & R2 Bucket (`@payloadcms/storage-s3`), đủ 3 Globals + 6 Collections (kèm `r2-file-meta`), Revalidation hooks, Local API & Seed tiếng Việt | **MVP** |
| [phase-02b-r2-file-manager-admin.md](./phase-02b-r2-file-manager-admin.md) | Trang Quản lý Tệp Cloudflare R2 (`/admin/r2-files`) | `FR-12`, `US-25`, `US-26` | Liệt kê object trên R2, tìm kiếm tên, lọc ngày giờ, sắp xếp A–Z, mở Public URL, modal Xem/Sửa thông tin & mô tả tiếng Việt, đổi tên an toàn (Copy → Update DB → Delete + Rollback), xóa khỏi R2 | **MVP** |
| [phase-03-home-hero-bento-and-timeline.md](./phase-03-home-hero-bento-and-timeline.md) | Trang chủ: Hero (Avatar/Lời nhắn), Bento & Lộ trình | `FR-02`, `FR-03`, `FR-08`, `FR-11`, `US-04` → `US-08`, `US-23` | Trang `/` 100% Tiếng Việt từ CMS: Hero 2 cột (Avatar + Lời nhắn tự ẩn khi trống), 4 Bento Cards (Spotify + Copy Email + Toast), Lộ trình công việc (`Đến nay`, tự ẩn hoàn toàn nếu trống) | **MVP** |
| [phase-04-projects-showcase-and-case-study.md](./phase-04-projects-showcase-and-case-study.md) | Dự án tiêu biểu & Trang Chi tiết Case Study | `FR-04`, `FR-05`, `FR-10`, `US-09` → `US-11` | Lưới `Dự án tiêu biểu` trên `/` + trang `/projects/[slug]` SSR đầy đủ Case Study, Prev/Next navigation, Skeleton/Empty/404 | **MVP** |
| [phase-05-cv-pdf-viewer-and-management.md](./phase-05-cv-pdf-viewer-and-management.md) | Trang `/cv` Trình xem PDF từ R2 & Quản lý CMS | `FR-06`, `US-12`, `US-13`, `US-17` | Xem trực tiếp PDF từ Cloudflare R2 trên Desktop (`iframe`), Mobile PDF Action Card, Tải xuống/Mở tab mới, Upload/Thay thế/Xóa PDF trong `/admin` & Empty State | **MVP** |
| [phase-06-motion-error-handling-seo-and-a11y.md](./phase-06-motion-error-handling-seo-and-a11y.md) | Framer Motion, SEO, Audit A11y & Deploy Vercel | `FR-10`, `US-19`, `US-20`, SRS Mục 5 | Chuyển động Framer Motion mượt + `reducedMotion`, trang `404` & `error.tsx`, `generateMetadata`, `robots.txt`, `sitemap.xml`, nghiệm thu WCAG AA & Deploy Vercel | **MVP** |
| [phase-07-post-mvp-extensions.md](./phase-07-post-mvp-extensions.md) | Mở rộng Sau MVP (Phase 2 Backlog) | `US-21`, `US-22`, SRS Mục 1.4 | Contact Form + Resend, trang `/projects` lọc nâng cao, Spotify Web API custom UI, Presigned Upload (> 4.5MB), đa ngôn ngữ | **Phase 2** |

---

## 2. Yêu cầu Môi trường & Hạ tầng Cloud (Trước khi bắt đầu Phase 02)

| Thành phần | Yêu cầu | Ghi chú kiểm tra |
|---|---|---|
| **Node.js & npm** | Node.js `>= 20.x` (khuyến nghị LTS 22) | `node -v; npm.cmd -v` |
| **MongoDB Atlas** | Cluster MongoDB Atlas (M0 Free trở lên), DB cố định `ta-portfolio`, Network Access bật `0.0.0.0/0` cho Vercel | Lấy URI dạng `mongodb+srv://.../ta-portfolio` |
| **Cloudflare R2** | 1 Bucket (`ta-portfolio-assets`), bật Public URL (`r2.dev` hoặc Custom Domain), API Token (`Object Read & Write`), cấu hình CORS | Khai báo vào `.env.local` & Vercel Env (theo `.env.example`) |
| **Git & Vercel** | Repo `XunNam/ta-portfolio` kết nối Vercel để auto-deploy từ nhánh `main` | `git status -sb; git remote -v` |

---

## 3. Quy chuẩn Commit & Push sau mỗi Phase

Sau khi hoàn thành toàn bộ công việc và kiểm thử của **mỗi Phase**, thực hiện đúng 5 bước sau:

1. **Kiểm tra kiểu TypeScript & Build Production:**
   ```powershell
   npx.cmd tsc --noEmit
   npm.cmd run build
   ```
2. **Kiểm thử trực quan & chức năng:** Chạy `npm.cmd run dev` và kiểm tra từng tiêu chí trong bảng **Verification Checklist** của file Phase đó (bao gồm Desktop `1440px`, Mobile `390px`, Light/Dark Mode).
3. **Kiểm tra thay đổi Git (đảm bảo không commit `.env.local`, `node_modules`, `.next`):**
   ```powershell
   git status
   ```
4. **Commit theo chuẩn Conventional Commits (Tiêu đề ngắn + Mô tả chi tiết rõ ràng):**
   ```powershell
   git add -A
   git commit -m "<type>(<scope>): <tiêu đề ngắn>" -m "<mô tả chi tiết các module đã làm và mã FR/US>"
   ```
5. **Push lên GitHub (`origin/main`):**
   ```powershell
   git push origin main
   ```
