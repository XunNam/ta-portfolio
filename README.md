# Personal Portfolio (`ta-portfolio`)

Website Portfolio cá nhân của **Bùi Thế Anh** (`T.Anh // Dev`) — định vị **AI-Augmented Software Engineer / Frontend Developer** theo phong cách **Swiss Editorial & Tech × Tactile Bento & OS Craft**, sử dụng tông màu **Old Paper (Giấy cổ ấm)** cho chế độ Sáng và **Warm Charcoal (Than ấm)** cho chế độ Tối.

## Tech Stack
- **Frontend & Deploy:** Next.js 15 (App Router, TypeScript strict), Tailwind CSS v4, Framer Motion, Lucide React — triển khai trên **Vercel**
- **CMS & Database:** Payload CMS 3.0 (`/admin` & `/admin/r2-files`) tích hợp trực tiếp trong Next.js + **MongoDB Atlas**
- **Object Storage:** **Cloudflare R2 Bucket** (`@payloadcms/storage-s3` + `@aws-sdk/client-s3`) lưu trữ ảnh & tệp PDF CV
- **Phông chữ Tiếng Việt:** `Plus Jakarta Sans`, `Inter`, `JetBrains Mono` (`subsets: ['latin', 'vietnamese']`)

## Cấu trúc Thư mục Dự án

```text
ta-portfolio/
├── .env.example           # Mẫu biến môi trường cho Local & Vercel
├── docs/                  # Tài liệu SRS & Product Backlog chuẩn
├── planing/phase/         # Kế hoạch phát triển tăng trưởng theo từng Phase
├── public/                # Tài nguyên tĩnh
└── src/
    ├── app/               # App Router pages, layout, globals.css, (payload)/admin
    ├── components/        # UI primitives, layout, home, projects, cv, admin R2 manager
    ├── lib/               # Local API wrapper & Cloudflare R2 client
    └── payload/           # Globals, Collections, Storage S3 & Hooks
```

## Lộ trình Phát triển Tăng trưởng
Chi tiết từng giai đoạn được lưu tại [`planing/phase/`](./planing/phase/00-roadmap-overview.md):
1. **Phase 01:** Khởi tạo dự án Next.js, Design Tokens, Theme Toggle (Zero-FOUC) & Responsive Shell *(Đã hoàn tất)*
2. **Phase 02:** Tích hợp Payload CMS 3.0 (`/admin`), MongoDB Atlas, Cloudflare R2 Storage & Seed dữ liệu
3. **Phase 02B:** Trang Quản lý Tệp Cloudflare R2 trong Admin (`/admin/r2-files`)
4. **Phase 03:** Trang chủ (`/`) — Hero 2 cột (Avatar & Lời nhắn tự ẩn), Bento Grid (Spotify, Liên hệ + Sao chép Email), Lộ trình công việc (`Đến nay`, tự ẩn khi trống)
5. **Phase 04:** Lưới Dự án tiêu biểu & Trang Chi tiết Case Study (`/projects/[slug]`)
6. **Phase 05:** Trang `/cv` trình xem PDF trực tiếp từ R2 & Upload/Thay thế/Xóa PDF trong CMS
7. **Phase 06:** Framer Motion (`reducedMotion`), 404/Error Boundaries, SEO Metadata, Deploy Vercel & Kiểm định A11y
8. **Phase 07:** Mở rộng sau MVP (Form liên hệ, lọc dự án, Spotify API custom UI, Presigned Upload > 4.5MB)

## Chạy Dự án Local & Deploy Vercel

### 1. Chạy ở Local
```powershell
Copy-Item .env.example .env.local
# Điền thông tin MongoDB Atlas URI và Cloudflare R2 vào .env.local
npm install
npm run dev
```
Mở `http://localhost:3000` (Portfolio) hoặc `http://localhost:3000/admin` (Payload CMS).

Nếu cơ sở dữ liệu chưa có tài khoản quản trị, dùng PowerShell 7 để khởi tạo qua kết nối MongoDB đã cấu hình.

```powershell
$env:FIRST_ADMIN_EMAIL = Read-Host "Email quản trị"
$env:FIRST_ADMIN_PASSWORD = Read-Host "Mật khẩu quản trị (tối thiểu 15 ký tự)" -MaskInput
try {
    npm run admin:bootstrap
} finally {
    Remove-Item Env:FIRST_ADMIN_EMAIL, Env:FIRST_ADMIN_PASSWORD
}
```

Sau khi tạo tài khoản, vào `/admin` để đăng nhập. Tài khoản quản trị đang hoạt động có thể tạo thêm tài khoản trong collection `users`.

### 2. Deploy lên Vercel
1. Import repository `XunNam/ta-portfolio` trên Vercel.
2. Sao chép toàn bộ các biến từ `.env.example` vào **Project Settings → Environment Variables** (cập nhật `NEXT_PUBLIC_SITE_URL` sang domain Vercel).
3. Giới hạn IP Access List của Atlas theo địa chỉ thoát của máy chủ hoặc dùng kết nối riêng khi hạ tầng hỗ trợ. Cấp cho tài khoản chạy ứng dụng quyền đọc và ghi trên cơ sở dữ liệu của Portfolio.
4. Dùng token R2 `Object Read & Write` giới hạn ở bucket Portfolio. Bật Public URL cho bucket chứa tệp công khai và giới hạn CORS theo các nguồn cần tải ảnh hoặc PDF.

Các yêu cầu ghi dữ liệu từ trình duyệt dùng nguồn đã cấu hình. Đặt `NEXT_PUBLIC_SITE_URL` theo đúng nguồn mở trang quản trị, bao gồm cổng nếu chạy khác cổng mặc định. Ứng dụng cũng nhận hai tên miền chuẩn do Vercel cung cấp qua `VERCEL_URL` và `VERCEL_PROJECT_PRODUCTION_URL`.

Ảnh được phục vụ trực tiếp từ nguồn lưu trữ. Bộ tối ưu ảnh trên máy chủ Next.js đang tắt để tránh đường xử lý bị ảnh hưởng bởi [GHSA-2464-fhr4-w9xw](https://github.com/vercel/next.js/security/advisories/GHSA-2464-fhr4-w9xw).

> **Ghi chú tương thích ngược MongoDB Atlas:** Hệ thống luôn kết nối cố định tới database `ta-portfolio` qua `DATABASE_URI`, không ghi đè hay drop dữ liệu khi khởi động để đảm bảo xóa/clone lại repo hoặc redeploy Vercel vẫn khôi phục tức thì toàn bộ nội dung CMS và tệp R2.
