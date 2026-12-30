# Personal Portfolio (`ta-portfolio`)

Website Portfolio cá nhân của **Bùi Thế Anh** (`T.Anh // Dev`) — định vị **AI-Augmented Software Engineer / Frontend Developer** theo phong cách **Swiss Editorial & Tech × Tactile Bento & OS Craft**, sử dụng tông màu **Old Paper (Giấy cổ ấm)** cho chế độ Sáng và **Warm Charcoal (Than ấm)** cho chế độ Tối.

## Tech Stack
- **Frontend & Deploy:** Next.js 16 (App Router, TypeScript strict), Tailwind CSS v4, Framer Motion, Lucide React — chạy trên **Cloudflare Workers** qua OpenNext
- **CMS & Database:** Payload CMS 3 (`/admin` & `/admin/r2-files`) tích hợp trực tiếp trong Next.js + **Cloudflare D1**
- **Object Storage:** **Cloudflare R2** qua binding (`@payloadcms/storage-r2`), ảnh thu nhỏ bằng Cloudflare Images
- **Phông chữ Tiếng Việt:** `Plus Jakarta Sans`, `Inter`, `JetBrains Mono` (`subsets: ['latin', 'vietnamese']`)

## Cấu trúc Thư mục Dự án

```text
ta-portfolio/
├── .env.example           # Mẫu biến môi trường cục bộ
├── wrangler.jsonc         # Cấu hình Worker, D1, R2 và biến trên Cloudflare
├── docs/                  # Tài liệu SRS & Product Backlog chuẩn
├── planing/phase/         # Kế hoạch phát triển tăng trưởng theo từng Phase
├── public/                # Tài nguyên tĩnh
├── scripts/               # Chạy migration, seed và deploy lên Cloudflare
└── src/
    ├── app/               # App Router pages, layout, globals.css, (payload)/admin
    ├── components/        # UI primitives, layout, home, projects, cv, admin R2 manager
    ├── lib/               # Local API wrapper, binding Cloudflare & URL R2
    └── payload/           # Globals, Collections, migrations & Hooks
```

## Lộ trình Phát triển Tăng trưởng
Chi tiết từng giai đoạn được lưu tại [`planing/phase/`](./planing/phase/00-roadmap-overview.md):
1. **Phase 01:** Khởi tạo dự án Next.js, Design Tokens, Theme Toggle (Zero-FOUC) & Responsive Shell *(Đã hoàn tất)*
2. **Phase 02:** Tích hợp Payload CMS 3.0 (`/admin`), MongoDB Atlas, Cloudflare R2 Storage & Seed dữ liệu
3. **Phase 02B:** Trang Quản lý Tệp Cloudflare R2 trong Admin (`/admin/r2-files`)
4. **Phase 03:** Trang chủ (`/`) — Hero 2 cột (Avatar & Lời nhắn tự ẩn), Bento Grid (Spotify, Liên hệ + Sao chép Email), Lộ trình công việc (`Đến nay`, tự ẩn khi trống)
5. **Phase 04:** Lưới Dự án tiêu biểu & Trang Chi tiết Case Study (`/projects/[slug]`)
6. **Phase 05:** Trang `/cv` trình xem PDF trực tiếp từ R2 & Upload/Thay thế/Xóa PDF trong CMS
7. **Phase 06:** Framer Motion (`reducedMotion`), 404/Error Boundaries, SEO Metadata, Deploy & Kiểm định A11y
8. **Phase 07:** Mở rộng sau MVP (Form liên hệ, lọc dự án, Spotify API custom UI, Presigned Upload > 4.5MB)

## Chạy ở local

```powershell
Copy-Item .env.example .env.local   # điền PAYLOAD_SECRET
npm install
npm run payload migrate             # tạo bảng trong D1 cục bộ (.wrangler/)
npm run dev
```

Mở `http://localhost:3000` (Portfolio) hoặc `http://localhost:3000/admin` (CMS). D1 và R2 cục bộ do wrangler giả lập, không đụng tới dữ liệu thật.

Tạo tài khoản quản trị đầu tiên (PowerShell 7):

```powershell
$env:FIRST_ADMIN_EMAIL = Read-Host "Email quản trị"
$env:FIRST_ADMIN_PASSWORD = Read-Host "Mật khẩu quản trị (tối thiểu 15 ký tự)" -MaskInput
try {
    npm run admin:bootstrap
} finally {
    Remove-Item Env:FIRST_ADMIN_EMAIL, Env:FIRST_ADMIN_PASSWORD
}
```

`npm run preview` chạy bản build trên workerd cục bộ. Biến cho bản này đặt trong `.dev.vars` để ghi đè `vars` của wrangler.

## Deploy lên Cloudflare

| Nhánh | Worker | Cấu hình trong `wrangler.jsonc` | Địa chỉ |
| --- | --- | --- | --- |
| `main` | `ta-portfolio` | `env.production` (`CLOUDFLARE_ENV=production`) | https://buitheanh.dev |
| `dev` | `ta-portfolio-dev` | cấu hình gốc | https://ta-portfolio-dev.buitheanh.workers.dev |

Workers Builds của mỗi Worker dùng lệnh build `npm run deploy:database` (áp migration) và lệnh deploy `npm run deploy`, với biến build `PAYLOAD_SECRET`; Worker chính thức có thêm `CLOUDFLARE_ENV=production`. Secret khi chạy đặt riêng cho từng Worker: `PAYLOAD_SECRET`, và `CLOUDFLARE_BROWSER_RUN_TOKEN` nếu dùng ảnh chụp xem trước.

Deploy tay: `npx wrangler login`, đặt `$env:CLOUDFLARE_ENV` (bỏ trống là bản dev), rồi `npm run deploy:database` và `npm run deploy`.

Ngoài mã, cần bật Image Transformations cho zone, tạo ứng dụng Cloudflare Access cho `/admin` và `/api/users/login`, và bật Cloudflare Web Analytics trong dashboard.

Ảnh được phục vụ trực tiếp từ R2. Bộ tối ưu ảnh của Next.js đang tắt để tránh đường xử lý bị ảnh hưởng bởi [GHSA-2464-fhr4-w9xw](https://github.com/vercel/next.js/security/advisories/GHSA-2464-fhr4-w9xw).
