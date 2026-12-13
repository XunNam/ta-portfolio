# Phase 05: Trang `/cv` Trình xem PDF & Quản lý qua CMS

> **Thuộc lộ trình:** MVP · Giai đoạn 6 / 7  
> **Tham chiếu SRS & Backlog:** `FR-06`, `US-12`, `US-13`, `US-17`  
> **Mục tiêu tăng trưởng:** Hoàn thiện tuyến `/cv` hiển thị trực tiếp file PDF lưu trên **Cloudflare R2** được Upload / Thay thế / Xóa từ Payload CMS (`/admin`), hỗ trợ tải xuống và mở tab mới trên Desktop lẫn trải nghiệm Mobile PDF Action Card mượt mà, kèm Empty State rõ ràng khi chưa có file.

---

## 1. Phạm vi công việc chi tiết

### 1.1. Tuyến `/cv` & `loading.tsx` (`src/app/cv/page.tsx`)
- Server Component truy vấn Global `cv` từ Payload Local API (`populate` đầy đủ `pdfDocument` từ Collection `documents`).
- **Header (`Section/CVHeader`):**
  - Nhãn `HỒ SƠ NĂNG LỰC // TÀI LIỆU PDF TỪ CMS`, Tiêu đề trang (`pageTitle`), phụ đề (`pageSubtitle`, tự ẩn nếu trống).
  - Khi `pdfDocument` tồn tại: hiển thị metadata tệp (`filename`, dung lượng định dạng `KB`/`MB`, ngày cập nhật `DD/MM/YYYY`) + 2 nút hành động: **`Tải xuống PDF`** (`<a href={url} download={filename}>`) và **`Mở trong tab mới ↗`**.

### 1.2. Trình xem PDF Đa thiết bị & Các trạng thái biên (`src/components/cv/PDFViewerFrame.tsx`)
- **Desktop & Tablet (`>= 768px`):**
  - Nhúng trực tiếp PDF từ Public URL của **Cloudflare R2** qua `<iframe src={`${pdfUrl}#view=FitH&toolbar=1`} title="Xem trước CV PDF" className="w-full min-h-[78vh] bg-[#FFFDF6]" />` trong khung hairline `1px` kiểu OS Craft.
  - Lưu ý kiểm tra header/CORS từ Cloudflare R2 (`Content-Type: application/pdf`, cho phép tải từ domain Vercel & `localhost:3000`) và kèm thanh fallback/lỗi nhẹ bên dưới nếu trình duyệt chặn plugin xem PDF inline.
- **Tối ưu Mobile (`< 768px`):**
  - Hiển thị **`Mobile PDF Action Card`** nổi bật (Icon PDF + Tên file + Dung lượng + Ngày cập nhật + 2 nút bấm kích thước lớn `>= 44px`: **`Mở PDF toàn màn hình ↗`** và **`Tải tệp PDF về máy`**) để người dùng iOS Safari / Chrome Android xem ngay trọn vẹn nhiều trang mà không bị kẹt iframe.
- **Loading Skeleton (`src/app/cv/loading.tsx`):** Khung tỷ lệ giấy A4 kèm nhãn `Đang tải tài liệu PDF...`.
- **Empty State (khi `pdfDocument === null`):** Khi chủ sở hữu **xóa** file PDF trong `/admin` hoặc chưa upload, ẩn hoàn toàn khung iframe và 2 nút Download/Open; hiển thị thông báo tiếng Việt thân thiện kèm nút `Quay về Trang chủ` và `Xem thông tin liên hệ`.
- **Tương thích Re-bootstrap với MongoDB Atlas & R2:** Vì file PDF thực tế được lưu trên **Cloudflare R2**, khi xóa & clone lại dự án (hoặc redeploy Vercel), file PDF vẫn giữ nguyên URL công khai; nếu file trên R2 bị xóa trực tiếp từ ngoài CMS hoặc `/admin/r2-files`, giao diện `/cv` vẫn hiển thị thông báo fallback & nút kiểm tra lại an toàn, không làm sập trang.

---

## 2. Cấu trúc File dự kiến tạo/sửa

```text
ta-portfolio/src/
├── app/cv/
│   ├── page.tsx
│   └── loading.tsx
└── components/cv/
    └── PDFViewerFrame.tsx
```

---

## 3. Verification Checklist (Bắt buộc kiểm tra trước khi Commit)

- [ ] Vào `/admin` → Collection `documents` / Global `cv`: upload 1 file CV `.pdf` thật và bấm Save.
- [ ] Truy cập `http://localhost:3000/cv` trên Desktop: thấy tên file, dung lượng, ngày cập nhật; file PDF hiển thị trực tiếp sắc nét trong khung viewer; bấm `Tải xuống PDF` tải đúng tên file và bấm `Mở trong tab mới` mở trọn file.
- [ ] Kiểm tra trên viewport Mobile `390px`: thấy `Mobile PDF Action Card` với 2 nút lớn dễ bấm, không tràn chiều ngang.
- [ ] Vào `/admin` **thay thế** sang file PDF khác → tải lại `/cv` thấy ngay file mới (nhờ Revalidation hook ở Phase 2).
- [ ] Vào `/admin` **xóa** liên kết / xóa file PDF → tải lại `/cv` thấy `Empty State` tiếng Việt sạch sẽ, không lỗi server/404.
- [ ] `npx tsc --noEmit` và `npm run build` đạt 0 lỗi.

---

## 4. Lệnh Git Commit & Push cuối Phase 05

```powershell
git status
git add -A
git commit -m "feat(cv): build /cv PDF viewer with CMS upload, replace, delete, and mobile card" -m "Hoan thien trang /cv (SSR qua Payload Local API): nhung truc tiep file PDF tu CMS (iframe #view=FitH), nut Tai xuong PDF & Mo tab moi, Mobile PDF Action Card cho man hinh nho, Loading Skeleton A4 va Empty State khi PDF bi xoa trong CMS (FR-06, US-12, US-13, US-17)."
git push origin main
```
