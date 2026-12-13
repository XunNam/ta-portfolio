# Phase 06: Framer Motion, Xử lý Lỗi, SEO, Audit A11y & Deploy Vercel

> **Thuộc lộ trình:** MVP · Giai đoạn 7 / 7 (Hoàn tất MVP Production-Ready trên Vercel)  
> **Tham chiếu SRS & Backlog:** `FR-10`, `US-19`, `US-20`, SRS Mục 5  
> **Mục tiêu tăng trưởng:** Nâng cấp trải nghiệm chuyển động bằng Framer Motion tinh tế (tôn trọng `prefers-reduced-motion`), hoàn thiện trang `404` & `error.tsx`, thiết lập SEO Metadata/Open Graph/Robots/Sitemap, kiểm định Accessibility & Hiệu năng, và **triển khai chính thức lên Vercel kết nối MongoDB Atlas + Cloudflare R2**.

---

## 1. Phạm vi công việc chi tiết

### 1.1. Framer Motion Micro-Interactions (`US-19`)
- Bọc toàn bộ ứng dụng trong `<MotionConfig reducedMotion="user">` tại `src/components/providers/MotionProvider.tsx` (gắn vào `RootLayout`).
- Áp dụng chuyển động GPU-only (`opacity`, `transform`, thời lượng ngắn `150ms – 280ms`, `viewport={{ once: true }}`):
  - Staggered entrance nhẹ cho Hero, Bento Overview, các mốc Lộ trình công việc và Projects Grid.
  - Phản hồi xúc giác `whileTap={{ scale: 0.98 }}` cho Button, ThemeToggle và Copy Email.
  - Hiệu ứng mở/đóng mượt (`AnimatePresence`) cho `MobileDrawer` và `Toast`.

### 1.2. Error Resilience & Editorial 404 (`FR-10`, `US-20`)
- `src/app/not-found.tsx`: Trang `404 — Không tìm thấy trang` chuẩn phong cách Swiss Editorial (giữ nguyên Navbar & Footer, có nút `Quay về Trang chủ` và `Xem CV`).
- `src/app/error.tsx` & `src/app/global-error.tsx`: Thông báo lỗi lịch sự bằng tiếng Việt khi phát sinh sự cố runtime hoặc mất kết nối MongoDB local, kèm nút `Thử tải lại`.
- Đảm bảo khi MongoDB local ngừng chạy, trang web không bị crash trắng màn hình mà trả về trạng thái dự phòng an toàn.

### 1.3. SEO Metadata, `robots.ts` & `sitemap.ts`
- Cấu hình `generateMetadata` động cho:
  - `/`: lấy tiêu đề & mô tả SEO từ Global `site-settings` / `hero` trong CMS.
  - `/projects/[slug]`: lấy `title`, `summary` và `coverImage` làm Open Graph image.
  - `/cv`: tiêu đề & mô tả cho trang Hồ sơ năng lực (PDF).
- Tạo `src/app/robots.ts`: cho phép index các route công khai và **Disallow `/admin`**, `/api/`.
- Tạo `src/app/sitemap.ts`: tự động liệt kê `/`, `/cv`, và tất cả `/projects/[slug]` đang ở trạng thái `published`.

### 1.4. Kiểm định Chất lượng Toàn diện (QA Audit)
- Kiểm tra tương phản màu WCAG 2.1 AA (`>= 4.5:1`) cho cả Chế độ Sáng (`Old Paper`) và Chế độ Tối (`Warm Charcoal`).
- Kiểm tra toàn bộ giao diện **100% Tiếng Việt** không sót chữ tiếng Anh thừa và không lỗi hiển thị dấu.
- Kiểm tra kịch bản **Ẩn tự động khi dữ liệu CMS trống**: Avatar trống, Lời nhắn trống, Lộ trình công việc trống, dự án thiếu `liveUrl`/`gallery`, CV đã xóa PDF.
- Kiểm tra kịch bản **Xóa & Chạy lại dự án với MongoDB Atlas & R2 có sẵn (Fresh Re-clone & Existing Cloud DB Reconnect Test):** Thử clone sạch repo vào một thư mục mới (hoặc xóa `.next` & `node_modules`), cài `npm install`, trỏ `.env.local` vào đúng `DATABASE_URI` Atlas & Cloudflare R2 sẵn có và chạy lại → xác nhận toàn bộ dữ liệu trên `/admin`, `/admin/r2-files`, `/`, `/projects/[slug]`, `/cv` load thành công ngay lập tức không mất dữ liệu.
- **Deploy lên Vercel Production:**
  - Nhập toàn bộ biến môi trường từ `.env.example` vào **Vercel → Project Settings → Environment Variables** (cập nhật `NEXT_PUBLIC_SITE_URL` sang domain `.vercel.app`).
  - Kiểm tra kết nối MongoDB Atlas (`0.0.0.0/0` Network Access) và Cloudflare R2 CORS trên domain Production.
  - Kiểm tra Lighthouse / Core Web Vitals trên URL Vercel thực tế.

---

## 2. Cấu trúc File dự kiến tạo/sửa

```text
ta-portfolio/src/
├── components/providers/MotionProvider.tsx
├── components/ui/MotionPrimitives.tsx        # Reveal, StaggerGrid wrappers
└── app/
    ├── layout.tsx                            # Bọc MotionConfig
    ├── not-found.tsx
    ├── error.tsx
    ├── robots.ts
    └── sitemap.ts
```

---

## 3. Verification Checklist (Nghiệm thu MVP trước khi Commit)

- [ ] Bật `prefers-reduced-motion` trên hệ điều hành/DevTools → các hiệu ứng di chuyển tự động giảm/tắt.
- [ ] Tạm dừng dịch vụ MongoDB local → tải `/` không bị crash trắng trang, hiển thị fallback/error boundary rõ ràng; bật lại MongoDB → trang hoạt động bình thường.
- [ ] Truy cập `/duong-dan-sai` → hiển thị trang `404` Editorial tiếng Việt chuẩn mực.
- [ ] Truy cập `/robots.txt` và `/sitemap.xml` → thấy `Disallow: /admin` và danh sách URL dự án `published`.
- [ ] **Nghiệm thu Fresh Re-clone & Vercel Production:** Cài chạy lại từ thư mục sạch trỏ tới cùng Atlas DB + R2 và truy cập bản deploy trên **Vercel** → `/admin`, `/admin/r2-files` và toàn bộ trang công khai load đủ dữ liệu & ảnh/PDF từ R2 tức thì.
- [ ] Chạy `npx.cmd tsc --noEmit` và `npm.cmd run build` đạt 0 lỗi, 0 warning nghiêm trọng.

---

## 4. Lệnh Git Commit & Push cuối Phase 06 (Hoàn tất MVP)

```powershell
git status
git add -A
git commit -m "feat(polish): add Framer Motion, editorial 404/error boundaries, SEO, and MVP audit" -m "Hoan thien MVP: tich hop Framer Motion kem MotionConfig reducedMotion='user', trang 404 & error boundary tieng Viet khi MongoDB offline, generateMetadata dong, robots.ts (Disallow /admin), sitemap.ts va nghiem thu WCAG AA / Responsive (FR-10, US-19, US-20)."
git push origin main
```
