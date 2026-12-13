# Phase 04: Dự án Tiêu biểu & Trang Chi tiết Case Study (`/projects/[slug]`)

> **Thuộc lộ trình:** MVP · Giai đoạn 4 / 6  
> **Tham chiếu SRS & Backlog:** `FR-04`, `FR-05`, `FR-10`, `US-09`, `US-10`, `US-11`  
> **Mục tiêu tăng trưởng:** Hoàn thiện lưới `Dự án tiêu biểu` trên Trang chủ (`/`) và toàn bộ tuyến trang động `/projects/[slug]` hiển thị Case Study chuyên sâu cho cả Client (trực quan) và Nhà tuyển dụng (kỹ thuật & quy trình AI), đầy đủ Skeleton Loading, Empty State và xử lý 404.

---

## 1. Phạm vi công việc chi tiết

### 1.1. Lưới Dự án tiêu biểu trên Trang chủ (`Section/Projects`)
- Tạo `src/components/home/ProjectsSection.tsx` & `src/components/projects/ProjectCard.tsx`:
  - Truy vấn Collection `projects` với điều kiện `status === 'published'`, sắp xếp `featured` trước rồi theo `sortOrder` tăng dần và `createdAt` giảm dần.
  - Bố cục lưới: 2 cột Desktop (`gap-4`), 1 cột Mobile.
  - Nội dung mỗi card (100% Tiếng Việt): OS Header (`01 / 2026`, badge `NỔI BẬT` nếu `featured`, vai trò), Thumbnail `aspect-[16/10]` dùng `next/image` (kèm placeholder SVG Swiss Editorial nếu ảnh lỗi), Tiêu đề, Tóm tắt tối đa 2 dòng (`line-clamp-2`), tối đa **4 tags** (hiển thị `+N` nếu dư), footer `Xem chi tiết ↗`.
  - Hover state: viền chuyển `--border-strong`, ảnh zoom nhẹ `1.02`, icon `↗` trượt chéo.
  - **Empty State:** Khi chưa có dự án nào được xuất bản (`projects.length === 0`), hiển thị `EmptyState` phong cách Editorial thông báo rõ bằng tiếng Việt.

### 1.2. Trang Chi tiết Dự án (`/projects/[slug]`)
- Tạo `src/app/projects/[slug]/page.tsx` và `src/app/projects/[slug]/loading.tsx`:
  - Server Component truy vấn dự án theo `slug` + `status === 'published'` qua Payload Local API. Nếu không tồn tại hoặc đang ở trạng thái `draft` → gọi `notFound()` trả HTTP `404`.
  - **Header (`Section/ProjectHeader`):** Breadcrumb (`Trang chủ / Dự án / [Tên dự án]`), Badge vai trò & năm, Tiêu đề, Tóm tắt, cụm nút `Xem bản thử nghiệm ↗` (tự ẩn nếu không có `liveUrl`) và `Mã nguồn GitHub ↗` (tự ẩn nếu không có `githubUrl`).
  - **Hero Media (`Section/ProjectHeroMedia`):** Ảnh bìa lớn bo góc trong khung hairline OS window.
  - **Case Study 2 cột (`8 cols + 4 cols` Desktop / 1 cột Mobile):**
    - Main: `01 // Bài toán & Bối cảnh`, `02 // Giải pháp & Kiến trúc`, `03 // Quy trình kết hợp AI` (tự ẩn nếu trống `aiWorkflowNote`), và `Thư viện hình ảnh` (tự ẩn nếu trống `gallery`).
    - Sticky Sidebar: Vai trò, Năm thực hiện, toàn bộ `Công nghệ sử dụng` & `Công cụ AI`.
  - **Điều hướng cuối trang (`Section/ProjectNav`):** Thẻ `← Dự án trước` và `Dự án tiếp theo →` (tự ẩn bên tương ứng nếu không có).
  - **Tương thích ngược MongoDB cũ & Thiếu file vật lý:** Các trường optional trên bản ghi `Project` cũ (`aiWorkflowNote`, `gallery`, `liveUrl`, `githubUrl`) được đọc bằng `?.` và tự ẩn nếu thiếu; nếu DB có bản ghi `coverImage` nhưng ảnh vật lý chưa tồn tại trên đĩa mới → hiển thị SVG fallback Swiss Editorial không vỡ giao diện.

---

## 2. Cấu trúc File dự kiến tạo/sửa

```text
ta-portfolio/src/
├── app/
│   ├── page.tsx                              # Bổ sung ProjectsSection
│   └── projects/[slug]/
│       ├── page.tsx
│       └── loading.tsx                       # Skeleton loading cho Case Study
└── components/
    ├── home/ProjectsSection.tsx
    └── projects/
        ├── ProjectCard.tsx
        └── ProjectCaseStudy.tsx
```

---

## 3. Verification Checklist (Bắt buộc kiểm tra trước khi Commit)

- [ ] Trang `/` hiển thị các dự án `published` đúng thứ tự ưu tiên; tag quá 4 mục tự gom thành `+N`.
- [ ] Bấm vào từng Project Card chuyển mượt tới `/projects/[slug]`; dữ liệu Case Study, Gallery, và nút Live Demo / GitHub khớp 100% với CMS.
- [ ] Thử bỏ trống `liveUrl`, `gallery` hoặc `aiWorkflowNote` trong `/admin` → các khối tương ứng trên `/projects/[slug]` tự ẩn gọn gàng, không để khung trống.
- [ ] Thử chuyển 1 dự án sang `Nháp` hoặc truy cập `/projects/du-an-khong-ton-tai` → trả về HTTP `404`.
- [ ] Thử chuyển toàn bộ dự án sang `Nháp` → Trang chủ hiển thị `EmptyState` rõ ràng bằng tiếng Việt.
- [ ] `npx tsc --noEmit` và `npm run build` đạt 0 lỗi.

---

## 4. Lệnh Git Commit & Push cuối Phase 04

```powershell
git status
git add -A
git commit -m "feat(projects): implement Projects showcase grid and Project Detail case study" -m "Xay dung luoi Du an tieu bieu tren trang chu (/) kem Skeleton/Empty/Fallback va trang chi tiet dong /projects/[slug] (SSR qua Payload Local API, Case Study 8+4 cot, an block khi trong, dieu huong Prev/Next, xu ly 404) (FR-04, FR-05, FR-10, US-09..US-11)."
git push origin main
```
