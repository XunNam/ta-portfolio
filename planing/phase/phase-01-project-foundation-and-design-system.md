# Phase 01: Khởi tạo Dự án, Design Tokens & Khung Responsive

> **Thuộc lộ trình:** MVP · Giai đoạn 1 / 6  
> **Tham chiếu SRS & Backlog:** `FR-01`, `FR-07`, `US-01`, `US-02`, `US-03`, SRS Mục 4 (Visual Key & Design System)  
> **Mục tiêu tăng trưởng:** Có ngay ứng dụng Next.js chạy được tại `localhost:3000` với bộ màu `Old Paper` (Sáng) / `Warm Charcoal` (Tối), phông chữ tiếng Việt chuẩn xác, nút chuyển chế độ Sáng/Tối không nhấp nháy (Zero-FOUC), `Navbar` + `MobileDrawer`, `Footer` và các UI Primitives tái sử dụng.

---

## 1. Phạm vi công việc chi tiết

### 1.1. Khởi tạo Next.js Workspace & Thư viện nền
- Khởi tạo dự án Next.js (App Router, TypeScript `strict: true`, Tailwind CSS, `src/` directory, ESLint) trực tiếp trong `d:\Đồ án\Portfolio\ta-portfolio` (giữ nguyên `.git`, `docs/`, `planing/`, `README.md`).
- Cài đặt các gói UI & Animation cần thiết cho Phase 1: `framer-motion`, `lucide-react` (icon nét mảnh chuẩn Swiss Editorial).
- Cấu hình `.gitignore` chuẩn Next.js + Payload (bắt buộc ignore `.env.local`, `.next/`, `node_modules/`, và các file media upload local thử nghiệm nếu cần).

### 1.2. Semantic Design Tokens & Phông chữ Tiếng Việt
- Cấu hình `next/font/google` trong `src/app/layout.tsx` với `subsets: ['latin', 'vietnamese']`:
  - `--font-display`: `Plus_Jakarta_Sans` (`600`, `700`) *(ghi chú sẵn fallback `Be Vietnam Pro` nếu cần điều chỉnh dấu tiếng Việt)*.
  - `--font-sans`: `Inter` (`400`, `500`, `600`).
  - `--font-mono`: `JetBrains_Mono` (`400`, `500`).
- Định nghĩa đầy đủ **15 Semantic Color Tokens** trong `src/app/globals.css` cho `:root` (Light `Old Paper`: `#F4EDD8`) và `.dark` (Dark `Warm Charcoal`: `#171513`), cùng Radius (`6px`, `12px`, `16px`, `9999px`) và Border-First Elevation (`1px solid var(--border-hairline)`).
- Chèn inline `<script>` chống FOUC trong `<head>` của `RootLayout` (đọc `localStorage.getItem('portfolio-theme')`, mặc định `light`) và gắn `suppressHydrationWarning` trên `<html>`.

### 1.3. Responsive Shell & UI Primitives (100% Tiếng Việt)
- `src/components/ui/Button.tsx`: Variants `primary` (Burnt Terracotta), `secondary` (Surface + Hairline + micro-shadow), `ghost`, `iconOnly`; đủ trạng thái `hover`, `focus-visible`, `active:scale-[0.98]`.
- `src/components/ui/Tag.tsx`: Variants `neutral`, `accent-ai` (Deep Forest/Sage), `status-dot`.
- `src/components/ui/BentoCard.tsx`: Khung module chuẩn OS Craft với top header bar monospace + viền hairline `1px` + bo góc `12px`.
- `src/components/ui/Toast.tsx`: Hiển thị thông báo nổi ở góc dưới phải màn hình (sẽ nối với Copy Email ở Phase 3).
- `src/components/layout/ThemeToggle.tsx`: Nút chuyển `CHẾ ĐỘ TỐI` / `CHẾ ĐỘ SÁNG` kèm icon Mặt trăng/Mặt trời.
- `src/components/layout/Navbar.tsx` & `MobileDrawer.tsx`: Sticky header `1px` hairline; Desktop hiện link `Lộ trình`, `Dự án`, `CV`, `Liên hệ` + `ThemeToggle`; Mobile (`< 768px`) giữ Brand + `ThemeToggle` + nút `Menu` luôn hiện, mở Drawer hỗ trợ đóng bằng nút `X`, click link hoặc phím `Escape`.
- `src/components/layout/Footer.tsx`: Bản quyền tiếng Việt, quick links (`Trang chủ`, `CV`, `GitHub`) và nút `Về đầu trang ↑`.
- Dựng tạm một trang `/` khung mẫu sử dụng các Primitives để kiểm chứng trực quan Light/Dark & Responsive.

---

## 2. Cấu trúc File dự kiến tạo/sửa

```text
ta-portfolio/
├── package.json
├── tsconfig.json
├── .gitignore
├── src/
│   ├── app/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx               # Shell preview cho Phase 1
│   └── components/
│       ├── layout/
│       │   ├── Navbar.tsx
│       │   ├── MobileDrawer.tsx
│       │   ├── Footer.tsx
│       │   └── ThemeToggle.tsx
│       └── ui/
│           ├── Button.tsx
│           ├── Tag.tsx
│           ├── BentoCard.tsx
│           └── Toast.tsx
```

---

## 3. Verification Checklist (Bắt buộc kiểm tra trước khi Commit)

- [ ] `npx tsc --noEmit` và `npm run build` chạy thành công với 0 lỗi.
- [ ] Mở `http://localhost:3000`: mặc định hiển thị **Light Mode (`#F4EDD8`)**, không bị lỗi dấu tiếng Việt ở tất cả mức chữ `Plus Jakarta Sans`, `Inter`, `JetBrains Mono`.
- [ ] Bấm `ThemeToggle`: chuyển sang **Dark Mode (`#171513`)**; nhấn `F5` tải lại trang vẫn giữ nguyên Dark Mode và **không nhấp nháy trắng/vàng (Zero-FOUC)**.
- [ ] Kiểm tra Responsive ở `1440px`, `1024px` và `390px`: không có thanh cuộn ngang (`overflow-x`); trên `390px` nút `ThemeToggle` luôn nằm ngoài Top Bar và `MobileDrawer` đóng được bằng phím `Esc`.
- [ ] Kiểm tra focus bằng phím `Tab`: mọi nút và link điều hướng đều hiện `:focus-visible` ring rõ ràng.

---

## 4. Lệnh Git Commit & Push cuối Phase 01

```powershell
git status
git add -A
git commit -m "feat(foundation): initialize Next.js app, Old Paper design tokens, and responsive shell" -m "Khoi tao Next.js App Router + TypeScript + Tailwind CSS + Framer Motion; thiet lap 15 semantic tokens (Light Old Paper / Dark Warm Charcoal), Google Fonts tieng Viet, ThemeToggle chong FOUC, Navbar, MobileDrawer, Footer va UI primitives (FR-01, FR-07, US-01..US-03)."
git push origin main
```
