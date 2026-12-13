# Phase 02: Tích hợp Payload CMS 3.0, MongoDB Local & Local API

> **Thuộc lộ trình:** MVP · Giai đoạn 2 / 6  
> **Tham chiếu SRS & Backlog:** `FR-09`, `US-14`, `US-15`, `US-16`, `US-17`, `US-18`, `US-24`, SRS Mục 6  
> **Mục tiêu tăng trưởng:** Trang quản trị `/admin` của Payload CMS 3.0 chạy trực tiếp trong repo Next.js, kết nối MongoDB local, quản lý đầy đủ dữ liệu Portfolio (bao gồm Ảnh đại diện Hero, Lời nhắn cá nhân, Lộ trình công việc và Upload/Xóa file PDF CV), có lớp `Local API` an toàn và script seed dữ liệu mẫu 100% Tiếng Việt.

---

## 1. Phạm vi công việc chi tiết

### 1.1. Cài đặt & Cấu hình Payload CMS 3.0 + MongoDB Local
- Cài đặt: `payload`, `@payloadcms/next`, `@payloadcms/db-mongodb`, `@payloadcms/richtext-lexical`, `sharp` (nếu cần xử lý ảnh upload).
- Tạo `.env.example` (commit lên Git) và `.env.local` (KHÔNG commit):
  - `DATABASE_URI=mongodb://127.0.0.1:27017/ta-portfolio` *(cố định tên DB cụ thể để đảm bảo mọi lần xóa/chạy lại dự án đều trỏ đúng dữ liệu cũ)*
  - `PAYLOAD_SECRET=<chuỗi bí mật>`
  - `NEXT_PUBLIC_SITE_URL=http://localhost:3000`
  - *(Tùy chọn bền vững ngoài thư mục repo)* `MEDIA_STATIC_DIR` và `DOCUMENTS_STATIC_DIR` (mặc định `./public/media` và `./public/documents`).
- Cấu hình `next.config.ts` bọc bởi `withPayload(...)` và thiết lập route `/admin` (`src/app/(payload)/admin/[[...segments]]/page.tsx`) + route API nội bộ Payload (`/api/[...slug]/route.ts`).

### 1.2. Định nghĩa Globals & Collections (Đồng bộ SRS Mục 6)
- **3 Globals (`src/payload/globals/`):**
  1. `Hero.ts` (`slug: 'hero'`): `availabilityText`, `headline`, `subheadline`, `primaryCtaLabel`, `secondaryCtaLabel`, `tertiaryCtaLabel`, **`avatar` (upload relation tới `media`)**, **`personalNoteTitle`**, **`personalNote`**.
  2. `SiteSettings.ts` (`slug: 'site-settings'`): `brandName`, `roleTitle`, `aboutTitle`, `aboutSummary`, `aiWorkflowSteps` (array), `coreTechStack` (array), `aiToolchain` (array), `spotifyBadgeId`, `contactEmail`, `locationText`, `availabilityNote`, `socialLinks` (array), `seoDefaultDescription`.
  3. `CV.ts` (`slug: 'cv'`): `pageTitle`, `pageSubtitle`, `pdfDocument` (upload relation tới `documents`, cho phép gắn hoặc xóa/để trống).
- **5 Collections (`src/payload/collections/`):**
  1. `Users.ts` (`slug: 'users'`): `auth: true` cho tài khoản Admin.
  2. `Projects.ts` (`slug: 'projects'`): `slug` (unique), `title`, `summary`, `status` (`draft`/`published`), `featured`, `sortOrder`, `role`, `year`, `liveUrl`, `githubUrl`, `coverImage`, `gallery`, `techStack`, `aiTools`, `problem`, `solution`, `aiWorkflowNote`.
  3. `Experiences.ts` (`slug: 'experiences'`): `role`, `organization`, `startDate` (`MM/YYYY`), `endDate` (`MM/YYYY`), `isCurrent` (checkbox → hiển thị `"Đến nay"`), `description`, `status` (`draft`/`published`), `sortOrder`.
  4. `Media.ts` (`slug: 'media'`): Upload ảnh lưu local tại `public/media`, validate `image/jpeg`, `image/png`, `image/webp`, `image/avif` (`<= 5MB`), trường `alt` bắt buộc.
  5. `Documents.ts` (`slug: 'documents'`): Upload PDF lưu local tại `public/documents`, validate chỉ nhận `application/pdf` (`<= 10MB`), hỗ trợ Upload mới / Thay thế / Xóa hẳn file PDF.

### 1.3. Revalidation Hooks, TypeScript Interfaces & Local API Layer
- Tạo `src/payload/hooks/revalidate.ts`: hook `afterChange` và `afterDelete` gọi `revalidatePath('/')`, `revalidatePath('/cv')`, và `revalidatePath('/projects/[slug]')`.
- Tạo `src/types/portfolio.ts` đồng bộ 1-1 với SRS Mục 6.1.
- Tạo `src/lib/cms.ts`: bọc `getPayload({ config })` với `try/catch` (Graceful Degradation khi MongoDB local chưa chạy → trả về kết quả kèm flag lỗi kết nối thay vì làm crash toàn trang).
- Tạo `src/scripts/seed.ts`: Script seed dữ liệu mẫu 100% Tiếng Việt (Hero, SiteSettings, 2 Projects mẫu `PaperOS` & `TokenCraft`, 3 Experiences mẫu có mốc `"Đến nay"`).

### 1.4. Quy tắc Tương thích ngược MongoDB & Khôi phục Tức thì (Zero-Data-Loss Re-bootstrap)
- **Không tự động sửa/xóa DB lúc khởi động:** Ứng dụng Next.js & Payload tuyệt đối không drop collection, không chạy seed tự động khi start server. Script `seed.ts` phải **idempotent** (chỉ chèn khi collection/global chưa có dữ liệu; không ghi đè dữ liệu hiện hữu của người dùng).
- **Schema tương thích ngược:** Cố định toàn bộ slug (`hero`, `site-settings`, `cv`, `users`, `projects`, `experiences`, `media`, `documents`) và tên field cốt lõi. Mọi field mới thêm trong tương lai phải khai báo `required: false` hoặc có `defaultValue` hợp lệ.
- **Lưu trữ file upload bền vững:** `Media.ts` và `Documents.ts` đọc `process.env.MEDIA_STATIC_DIR || 'public/media'` và `process.env.DOCUMENTS_STATIC_DIR || 'public/documents'`, cho phép trỏ ra thư mục cố định bên ngoài repo để không mất ảnh/PDF khi xóa & clone lại thư mục dự án.
- **Defensive Local API:** `src/lib/cms.ts` luôn dùng `??` / `?.` chuẩn hóa giá trị trả về từ document cũ thiếu field mới, đảm bảo không lỗi runtime.

---

## 2. Cấu trúc File dự kiến tạo/sửa

```text
ta-portfolio/
├── .env.example
├── next.config.ts
├── src/
│   ├── types/portfolio.ts
│   ├── lib/cms.ts
│   ├── scripts/seed.ts
│   ├── payload/
│   │   ├── payload.config.ts
│   │   ├── hooks/revalidate.ts
│   │   ├── globals/
│   │   │   ├── Hero.ts
│   │   │   ├── SiteSettings.ts
│   │   │   └── CV.ts
│   │   └── collections/
│   │       ├── Users.ts
│   │       ├── Projects.ts
│   │       ├── Experiences.ts
│   │       ├── Media.ts
│   │       └── Documents.ts
│   └── app/(payload)/...
```

---

## 3. Verification Checklist (Bắt buộc kiểm tra trước khi Commit)

- [ ] MongoDB local đang chạy (`mongodb://127.0.0.1:27017`).
- [ ] Truy cập `http://localhost:3000/admin` mở được giao diện Payload CMS 3.0 và tạo được tài khoản Admin đầu tiên.
- [ ] Chạy script seed thành công: tạo đủ dữ liệu Hero, SiteSettings, Experiences (có mốc `isCurrent: true`), và Projects.
- [ ] Kiểm tra Validation upload: upload file `.jpg`/`.png` vào `documents` bị từ chối; upload file `.pdf` `<= 10MB` thành công và xóa lại được.
- [ ] Chỉnh sửa 1 trường trong `Hero` hoặc `Experiences` và kiểm tra log revalidation chạy không lỗi.
- [ ] **Kiểm thử Re-bootstrap với DB có sẵn:** Dừng server, xóa `.next` (hoặc thử kết nối từ bản clone sạch thứ 2 cùng `DATABASE_URI=mongodb://127.0.0.1:27017/ta-portfolio`) → khởi động lại thấy `/admin` đăng nhập được bằng user cũ và toàn bộ dữ liệu CMS load lên ngay lập tức không bị ghi đè.
- [ ] `npx tsc --noEmit` và `npm run build` đạt 0 lỗi; `.env.local` không nằm trong danh sách `git status`.

---

## 4. Lệnh Git Commit & Push cuối Phase 02

```powershell
git status
git add -A
git commit -m "feat(cms): integrate Payload CMS 3.0 with MongoDB local and data layer" -m "Tich hop Payload CMS 3.0 trong Next.js (/admin) ket noi MongoDB local; dinh nghia 3 Globals (hero kem avatar & loi nhan, site-settings, cv) va 5 Collections (users, projects, experiences, media, documents chi nhan PDF); bo sung hooks revalidatePath, Local API wrapper va script seed tieng Viet (FR-09, US-14..US-18, US-24)."
git push origin main
```
