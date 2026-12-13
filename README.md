# Personal Portfolio (`ta-portfolio`)

Website Portfolio cá nhân định vị **AI-Augmented Software Engineer / Frontend Developer** theo phong cách **Swiss Editorial & Tech × Tactile Bento & OS Craft**, sử dụng tông màu **Old Paper (Giấy cổ ấm)** cho chế độ Sáng và **Warm Charcoal (Than ấm)** cho chế độ Tối.

## Tech Stack
- **Frontend:** Next.js 15 (App Router, TypeScript strict), Tailwind CSS v4, Framer Motion, Lucide React
- **CMS & Database (từ Phase 02):** Payload CMS 3.0 (`/admin`) tích hợp trực tiếp trong Next.js + MongoDB Local (`127.0.0.1:27017/ta-portfolio`)
- **Phông chữ Tiếng Việt:** `Plus Jakarta Sans`, `Inter`, `JetBrains Mono` (`subsets: ['latin', 'vietnamese']`)

## Cấu trúc Thư mục Dự án

```text
ta-portfolio/
├── docs/                  # Tài liệu SRS & Product Backlog chuẩn
├── planing/phase/         # Kế hoạch phát triển tăng trưởng theo từng Phase
├── public/                # Tài nguyên tĩnh & thư mục upload local
└── src/
    ├── app/               # App Router pages, layout, globals.css
    └── components/        # UI primitives & layout components
```

## Lộ trình Phát triển Tăng trưởng
Chi tiết các giai đoạn được lưu tại [`planing/phase/`](./planing/phase/00-roadmap-overview.md):
1. **Phase 01:** Khởi tạo dự án Next.js, Design Tokens, Theme Toggle (Zero-FOUC) & Responsive Shell
2. **Phase 02:** Tích hợp Payload CMS 3.0 (`/admin`), MongoDB Local (`ta-portfolio`), Revalidation & Seed
3. **Phase 03:** Trang chủ (`/`) — Hero 2 cột (Avatar & Lời nhắn tự ẩn), Bento Grid (Spotify, Liên hệ + Sao chép Email), Lộ trình công việc (`Đến nay`, tự ẩn khi trống)
4. **Phase 04:** Lưới Dự án tiêu biểu & Trang Chi tiết Case Study (`/projects/[slug]`)
5. **Phase 05:** Trang `/cv` trình xem PDF trực tiếp & Upload/Thay thế/Xóa PDF từ CMS
6. **Phase 06:** Framer Motion (`reducedMotion`), 404/Error Boundaries, SEO Metadata & Kiểm định A11y
7. **Phase 07:** Mở rộng sau MVP (Form liên hệ, lọc dự án, Spotify API custom UI, Production Cloud)

## Chạy Dự án ở Môi trường Local

### Yêu cầu
- Node.js `>= 20.x`
- MongoDB Server đang chạy tại `mongodb://127.0.0.1:27017`

### Các bước cài đặt & chạy
```powershell
npm install
npm run dev
```

Mở trình duyệt tại `http://localhost:3000`.

### Kiểm tra kiểu & Build Production
```powershell
npx tsc --noEmit
npm run build
```

> **Ghi chú tương thích ngược MongoDB:** Hệ thống luôn kết nối cố định tới database `ta-portfolio` qua biến `DATABASE_URI` trong `.env.local`, không ghi đè hay drop dữ liệu khi khởi động để đảm bảo xóa/clone lại repo vẫn khôi phục tức thì toàn bộ nội dung CMS.
