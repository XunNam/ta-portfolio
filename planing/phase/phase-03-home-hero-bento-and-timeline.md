# Phase 03: Trang chủ — Hero (Avatar & Lời nhắn), Bento Grid & Lộ trình Công việc

> **Thuộc lộ trình:** MVP · Giai đoạn 3 / 6  
> **Tham chiếu SRS & Backlog:** `FR-02`, `FR-03`, `FR-08`, `FR-11`, `US-04`, `US-05`, `US-06`, `US-07`, `US-08`, `US-23`  
> **Mục tiêu tăng trưởng:** Hoàn thiện phần nội dung chính của Trang chủ `/` đọc dữ liệu thật từ Payload Local API bằng **100% Tiếng Việt**, đầy đủ Hero 2 cột (Ảnh đại diện + Lời nhắn tự ẩn khi trống), 4 module Bento (Spotify Stats + Copy Email + Toast), và Section Lộ trình công việc (`Đến nay`, tự động ẩn hoàn toàn nếu không có dữ liệu).

---

## 1. Phạm vi công việc chi tiết

### 1.1. `Section/Hero` 2 cột (`src/components/home/HeroSection.tsx`)
- Cột trái (7 cols):
  - `Availability Badge`: tự ẩn hoàn toàn nếu `availabilityText` trống trong CMS.
  - `Headline (H1)` + `Subheadline`.
  - Cụm 3 Core CTAs đúng thứ tự ưu tiên: `1. Hồ sơ GitHub ↗` (Primary) → `2. Xem CV` (Secondary `/cv`) → `3. Thông tin liên hệ ↓` (Tertiary `#contact`).
- Cột phải (5 cols — `HeroProfileCard`):
  - Hiển thị **Ảnh đại diện (`avatar`)** qua `next/image` (ưu tiên `priority`, fallback khi lỗi ảnh) và **Cụm lời nhắn cá nhân (`personalNoteTitle` + `personalNote`)**.
  - **Quy tắc tự động ẩn:** Thiếu ảnh → ẩn khung ảnh; thiếu lời nhắn → ẩn hộp lời nhắn; thiếu **cả hai** → ẩn hoàn toàn cột phải, cột trái tự giãn rộng cân đối không để khoảng trắng dư.

### 1.2. `Section/BentoOverview` (4 Module OS Craft)
- **Module 1 (`AboutAICard`):** Tóm tắt giới thiệu + 3 bước quy trình kết hợp AI (100% Tiếng Việt).
- **Module 2 (`TechStackCard`):** Phân tách `Công nghệ lõi` và `Bộ công cụ AI` với thẻ tự động xuống dòng (`flex-wrap`).
- **Module 3 (`SpotifyWidget.tsx`):**
  - Dùng **URL tuyệt đối**: `https://spotifystats.com/badge/${spotifyBadgeId}.svg` và link `https://spotifystats.com/badge/${spotifyBadgeId}/open` (`target="_blank" rel="noopener noreferrer"`), attribution `qua spotifystats.com`.
  - Ảnh responsive `w-full max-w-[480px] h-auto` không tràn màn hình `390px`.
  - Đầy đủ 3 trạng thái: **Skeleton Loading** (`aspect-[480/104]`), **Loaded**, và **Error Fallback** (`onError` hiển thị thông báo tiếng Việt + link mở trực tiếp `spotifystats.com`). Tự ẩn/gọn nếu `spotifyBadgeId` để trống trong CMS.
- **Module 4 (`ContactCard.tsx`, `id="contact"`):**
  - **Không có Contact Form.** Hiển thị địa điểm, ghi chú sẵn sàng, Email (nút `Sao chép Email` + link `mailto:`) và các nút Social (`GitHub`, `LinkedIn`, ... tự ẩn từng nút nếu trống URL).
  - Bấm `Sao chép Email`: dùng `navigator.clipboard.writeText` (kèm fallback `execCommand` nếu cần), đổi nút thành `Đã sao chép ✓` trong `2000ms` và bật `Toast` ở góc dưới phải trong `3000ms`.

### 1.3. `Section/Timeline` (`src/components/home/TimelineSection.tsx`)
- Đọc danh sách từ Payload Collection `experiences` (`status === 'published'`), sắp xếp theo `sortOrder` / mới nhất lên đầu.
- Định dạng thời gian: `MM/YYYY — MM/YYYY`; khi `isCurrent === true` hoặc bỏ trống `endDate` → hiển thị **`MM/YYYY — Đến nay`** kèm dấu chấm & badge xanh `--accent-secondary`.
- **Quy tắc Tự động Ẩn (`Empty = Hidden`):** Nếu `experiences.length === 0` → **return `null`**, ẩn hoàn toàn cả `<section>` (không hiển thị tiêu đề `"Lộ trình công việc"` với dòng trống bên dưới) và tự ẩn link `"Lộ trình"` trên `Navbar`.

### 1.4. Tương thích ngược với Dữ liệu MongoDB cũ (Defensive Rendering)
- Mọi component (`HeroSection`, `BentoOverview`, `TimelineSection`) đọc qua `?.` / `??` với giá trị an toàn: nếu document `hero` hoặc `site-settings` có sẵn trong MongoDB thiếu các trường mới (`avatar`, `personalNote`, `aiWorkflowSteps`, `socialLinks`) → tự ẩn khối thiếu hoặc fallback gọn gàng, tuyệt đối không gây crash runtime hay hydration mismatch.

---

## 2. Cấu trúc File dự kiến tạo/sửa

```text
ta-portfolio/src/
├── app/page.tsx                          # Kết nối Payload Local API cho Home
└── components/home/
    ├── HeroSection.tsx
    ├── BentoOverview.tsx
    ├── SpotifyWidget.tsx
    ├── ContactCard.tsx
    └── TimelineSection.tsx
```

---

## 3. Verification Checklist (Bắt buộc kiểm tra trước khi Commit)

- [ ] Trang `/` tải dữ liệu thật từ MongoDB local qua Payload Local API, toàn bộ giao diện bằng Tiếng Việt chuẩn xác.
- [ ] Thử xóa `avatar` / `personalNote` trong `/admin` → phần tương ứng biến mất sạch sẽ; xóa cả hai → Hero thu gọn đẹp mắt không có khoảng trống thừa.
- [ ] Thử xóa toàn bộ (hoặc chuyển sang `Nháp`) các mốc trong Collection `experiences` → toàn bộ section `"Lộ trình công việc"` và link `"Lộ trình"` trên Navbar tự ẩn hoàn toàn; thêm lại mốc có `isCurrent: true` → hiển thị ngay `"Đến nay"` sau khi lưu.
- [ ] Thử nút `Sao chép Email`: đổi icon sang tích xanh 2 giây + hiện Toast xác nhận; thử chặn mạng tới `spotifystats.com` → hiện Error Fallback sạch sẽ.
- [ ] Kiểm tra hiển thị Mobile `390px` (Hero Profile Card, Spotify Widget không tràn ngang, Timeline xếp 1 cột) và cả Light/Dark Mode.
- [ ] `npx tsc --noEmit` và `npm run build` đạt 0 lỗi.

---

## 4. Lệnh Git Commit & Push cuối Phase 03

```powershell
git status
git add -A
git commit -m "feat(home): build CMS-driven Hero, Bento overview, and auto-hiding Timeline" -m "Hien thuc trang chu (/) bang 100% tieng Viet doc du lieu tu Payload Local API: Hero 2 cot voi Avatar & Loi nhan tu an khi trong, 4 module Bento (Spotify Stats URL tuyet doi + Loading/Error, Lien he khong form + Copy Email + Toast), va Section Lo trinh cong viec hien thi 'Den nay' va tu an hoan toan khi khong co du lieu (FR-02, FR-03, FR-08, FR-11, US-04..US-08, US-23)."
git push origin main
```
