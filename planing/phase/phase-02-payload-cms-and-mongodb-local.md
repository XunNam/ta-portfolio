# Phase 02: Tích hợp Payload CMS 3.0, MongoDB Atlas & Cloudflare R2 Storage

> **Thuộc lộ trình:** MVP · Giai đoạn 2 / 7  
> **Tham chiếu SRS & Backlog:** `FR-09`, `US-14`, `US-15`, `US-16`, `US-17`, `US-18`, `US-24`, SRS Mục 6  
> **Mục tiêu tăng trưởng:** Trang quản trị `/admin` của Payload CMS 3.0 chạy trực tiếp trong Next.js, kết nối **MongoDB Atlas** (cố định DB `ta-portfolio`) và **Cloudflare R2 Bucket** (`@payloadcms/storage-s3`), quản lý đầy đủ nội dung Portfolio & file upload trên Cloud, kèm `Local API` an toàn và script seed idempotent dùng thông tin thật của **Bùi Thế Anh**.

---

## 1. Phạm vi công việc chi tiết

### 1.1. Cài đặt & Cấu hình Payload CMS 3.0 + MongoDB Atlas + Cloudflare R2
- Cài đặt local dependencies: `payload`, `@payloadcms/next`, `@payloadcms/db-mongodb`, `@payloadcms/storage-s3`, `@aws-sdk/client-s3`, `@payloadcms/richtext-lexical`, `sharp`.
- Sử dụng mẫu [`.env.example`](../../.env.example) để hướng dẫn cấu hình `.env.local` (KHÔNG commit):
  - `DATABASE_URI=mongodb+srv://.../ta-portfolio?...` *(cố định tên DB `ta-portfolio` trên MongoDB Atlas)*
  - `PAYLOAD_SECRET`, `NEXT_PUBLIC_SITE_URL`
  - `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_ENDPOINT`, `R2_PUBLIC_URL`
- Cấu hình `next.config.ts` bọc bởi `withPayload(...)`, đồng thời thêm `images.remotePatterns` cho phép `next/image` tải ảnh từ `R2_PUBLIC_URL` (domain `.r2.dev` hoặc custom domain).
- Tạo route `/admin` (`src/app/(payload)/admin/[[...segments]]/page.tsx`) + Payload REST/GraphQL endpoints (`/api/[...slug]/route.ts`).

### 1.2. Định nghĩa Globals, Collections & Cloudflare R2 Adapter (Đồng bộ SRS Mục 6)
- **Plugin Storage (`@payloadcms/storage-s3`):** Gắn cho 2 collection `media` và `documents`, cấu hình `endpoint: process.env.R2_ENDPOINT`, `region: 'auto'`, `forcePathStyle: true` (hoặc chuẩn R2 S3), trả về URL công khai dựa trên `R2_PUBLIC_URL`.
- **3 Globals (`src/payload/globals/`):**
  1. `Hero.ts` (`slug: 'hero'`): `availabilityText`, `headline`, `subheadline`, `primaryCtaLabel`, `secondaryCtaLabel`, `tertiaryCtaLabel`, **`avatar` (relation tới `media`)**, **`personalNoteTitle`**, **`personalNote`**.
  2. `SiteSettings.ts` (`slug: 'site-settings'`): `brandName` (`T.Anh // Dev`), `roleTitle`, `aboutTitle`, `aboutSummary`, `aiWorkflowSteps`, `coreTechStack`, `aiToolchain`, `spotifyBadgeId`, `contactEmail` (`bui.theanh@outlook.com`), `locationText` (`TP.HCM`), `availabilityNote`, `socialLinks` (`https://github.com/XunNam`, ...), `seoDefaultDescription`.
  3. `CV.ts` (`slug: 'cv'`): `pageTitle`, `pageSubtitle`, `pdfDocument` (relation tới `documents`, có thể gắn hoặc gỡ/xóa).
- **6 Collections (`src/payload/collections/`):**
   1. `Users.ts` (`slug: 'users'`): chủ sở hữu tạo tài khoản quản trị đầu tiên bằng `npm run admin:bootstrap`. Quản trị viên đã đăng nhập có thể cấp thêm tài khoản qua `/admin`.
  2. `Projects.ts` (`slug: 'projects'`): `slug` (unique), `title`, `summary`, `status` (`draft`/`published`), `featured`, `sortOrder`, `role`, `year`, `liveUrl`, `githubUrl`, `coverImage`, `gallery`, `techStack`, `aiTools`, `problem`, `solution`, `aiWorkflowNote`.
  3. `Experiences.ts` (`slug: 'experiences'`): `role`, `organization`, `startDate`, `endDate`, `isCurrent` (hiển thị `"Đến nay"`), `description`, `status` (`draft`/`published`), `sortOrder`.
  4. `Media.ts` (`slug: 'media'`): Upload ảnh lên **Cloudflare R2**, validate `image/jpeg`, `image/png`, `image/webp`, `image/avif` (`<= 4MB` tối ưu cho Vercel Serverless), trường `alt` bắt buộc.
  5. `Documents.ts` (`slug: 'documents'`): Upload PDF lên **Cloudflare R2**, validate chỉ nhận `application/pdf` (`<= 4MB` trên Vercel Serverless, hỗ trợ Upload mới / Thay thế / Xóa khỏi R2).
  6. `R2FileMeta.ts` (`slug: 'r2-file-meta'`): Lưu metadata bổ sung bằng tiếng Việt cho mỗi object trên R2 (`r2Key` unique & indexed, `description` optional) — phục vụ Phase 02B.

### 1.3. Revalidation Hooks, Local API Layer & Idempotent Seed
- `src/payload/hooks/revalidate.ts`: hook `afterChange` và `afterDelete` gọi `revalidatePath('/')`, `revalidatePath('/cv')`, và `revalidatePath('/projects/[slug]')`.
- `src/types/portfolio.ts`: Đồng bộ 1-1 với SRS Mục 6.1 (kèm `R2FileMeta` & `R2ObjectItem`).
- `src/lib/cms.ts`: Bọc `getPayload({ config })` với `try/catch` (Graceful Degradation khi DB gặp sự cố tạm thời) + defensive normalization (`??`, `?.`).
- `src/scripts/seed.ts`: Script seed **idempotent** (chỉ chèn khi chưa có dữ liệu, không bao giờ ghi đè bản ghi đã tồn tại) dùng thông tin thật của **Bùi Thế Anh** (`T.Anh // Dev`, `bui.theanh@outlook.com`, `https://github.com/XunNam`, `TP.HCM`).

### 1.4. Quy tắc Tương thích ngược MongoDB Atlas & Khôi phục Tức thì (Zero-Data-Loss Re-bootstrap)
- **Không tự động sửa/xóa DB lúc khởi động:** App tuyệt đối không drop collection và không chạy seed tự động khi start server.
- **Schema tương thích ngược:** Cố định slug của toàn bộ Globals & Collections; mọi field thêm mới về sau phải là `required: false` hoặc có `defaultValue` hợp lệ.
- **Khôi phục tức thì:** Vì cả dữ liệu cấu trúc (MongoDB Atlas) lẫn ảnh/PDF (Cloudflare R2) đều nằm trên Cloud, khi xóa thư mục code, clone lại, cài `npm install`, điền `.env.local` và chạy lại (hoặc deploy lên Vercel), toàn bộ user Admin, nội dung CMS và file media/CV đều load thành công ngay lập tức.

---

## 2. Cấu trúc File dự kiến tạo/sửa

```text
ta-portfolio/
├── next.config.ts                  # withPayload + remotePatterns cho R2
├── src/
│   ├── types/portfolio.ts
│   ├── lib/
│   │   ├── cms.ts                  # Payload Local API wrapper
│   │   └── r2.ts                   # S3Client dùng chung cho Cloudflare R2
│   ├── scripts/seed.ts             # Idempotent seed script
│   ├── payload/
│   │   ├── payload.config.ts
│   │   ├── hooks/revalidate.ts
│   │   ├── globals/{Hero,SiteSettings,CV}.ts
│   │   └── collections/{Users,Projects,Experiences,Media,Documents,R2FileMeta}.ts
│   └── app/(payload)/...
```

---

## 3. Verification Checklist (Bắt buộc kiểm tra trước khi Commit)

- [ ] Cấu hình xong `.env.local` trỏ tới **MongoDB Atlas (`ta-portfolio`)** và **Cloudflare R2 Bucket**.
- [ ] Khởi tạo tài khoản đầu tiên bằng `npm run admin:bootstrap`, sau đó đăng nhập tại `http://localhost:3000/admin`.
- [ ] Chạy `seed.ts` (hoặc nhập thử dữ liệu): hiển thị đủ Hero (`Bùi Thế Anh`), SiteSettings (`bui.theanh@outlook.com`, `github.com/XunNam`, `TP.HCM`), Experiences, Projects.
- [ ] Upload thử 1 ảnh vào `media` và 1 PDF (`<= 4MB`) vào `documents`: kiểm tra file xuất hiện trên **Cloudflare R2 Bucket** và mở được qua `R2_PUBLIC_URL`; file sai định dạng PDF bị từ chối.
- [ ] **Kiểm thử Re-bootstrap với Atlas có sẵn:** Dừng server, xóa `.next` và thử kết nối lại → `/admin` đăng nhập bằng tài khoản cũ và toàn bộ dữ liệu + link R2 load lên ngay lập tức không bị ghi đè.
- [ ] `npx.cmd tsc --noEmit` và `npm.cmd run build` đạt 0 lỗi; `.env.local` không nằm trong `git status`.

---

## 4. Lệnh Git Commit & Push cuối Phase 02

```powershell
git status
git add -A
git commit -m "feat(cms): integrate Payload CMS 3.0 with MongoDB Atlas and Cloudflare R2" -m "Tich hop Payload CMS 3.0 (/admin) ket noi MongoDB Atlas (db ta-portfolio) va Cloudflare R2 (@payloadcms/storage-s3); dinh nghia 3 Globals, 6 Collections (gom experiences va r2-file-meta), revalidation hooks, Local API an toan va idempotent seed (FR-09, US-14..US-18, US-24)."
git push origin main
```
