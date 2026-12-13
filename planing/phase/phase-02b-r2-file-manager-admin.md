# Phase 02B: Trang Quản lý Tệp Cloudflare R2 trong CMS Admin (`/admin/r2-files`)

> **Thuộc lộ trình:** MVP · Giai đoạn 3 / 7  
> **Tham chiếu SRS & Backlog:** `FR-12`, `US-25`, `US-26`  
> **Mục tiêu tăng trưởng:** Bổ sung trang quản trị trực quan ngay trong Payload CMS Admin (`/admin/r2-files`, có mục điều hướng ở sidebar `/admin`) để liệt kê, tìm kiếm, lọc ngày giờ, sắp xếp A–Z, mở công khai, xem/chỉnh sửa thông tin (tên tệp + mô tả tiếng Việt) và xóa tệp trực tiếp trên **Cloudflare R2 Bucket** mà **không làm mất mô tả và không sinh bản ghi mồ côi trên MongoDB Atlas**.

---

## 1. Phạm vi công việc chi tiết

### 1.1. Tích hợp Custom View & Auth Protection trong Payload Admin
- Đăng ký Custom View tại `admin.components.views` trong `payload.config.ts` cho đường dẫn `/admin/r2-files` và thêm liên kết điều hướng **`Quản lý Tệp R2`** vào `admin.components.afterNavLinks`.
- Mọi API Route phục vụ trang này (`/api/admin/r2-files/...`) bắt buộc xác thực phiên đăng nhập Payload Admin (`payload.auth({ headers })`); từ chối HTTP `401 Unauthorized` nếu chưa đăng nhập.

### 1.2. API Quản lý R2 & Đồng bộ nguyên vẹn MongoDB Atlas (`src/app/api/admin/r2-files/`)
1. **`GET /api/admin/r2-files`:**
   - Dùng `ListObjectsV2Command` (`@aws-sdk/client-s3`) lấy danh sách toàn bộ object trên `R2_BUCKET`.
   - Truy vấn `r2-file-meta`, `media`, `documents` từ MongoDB Atlas, ghép theo `r2Key` để trả về `R2ObjectItem[]` gồm `key`, `filename`, `size`, `lastModified` (thời gian upload từ R2), `publicUrl` (`${R2_PUBLIC_URL}/${key}`), `description` (tiếng Việt, có thể rỗng) và `cmsSource`.
   - Hỗ trợ query params `q` (tìm theo tên), `from` / `to` (lọc khoảng ngày/giờ upload), `sort` (`name-asc`, `name-desc`, `newest`).
2. **`PATCH /api/admin/r2-files` (Cập nhật mô tả và/hoặc Đổi tên tệp an toàn):**
   - **Chỉ sửa mô tả:** Upsert `description` vào `r2-file-meta` theo `r2Key`.
   - **Đổi tên tệp (`oldKey !== newKey`) — Luồng 4 bước an toàn:**
     1. `HeadObjectCommand(newKey)` kiểm tra chưa có tệp trùng tên trên R2 (nếu trùng → trả `409 Conflict`).
     2. `CopyObjectCommand(oldKey → newKey)` sao chép object sang tên mới trên R2.
     3. **Cập nhật trực tiếp trên cùng document `_id` trong MongoDB Atlas:**
        - Cập nhật `r2Key: oldKey → newKey` và `description` trên đúng document hiện có của `r2-file-meta` (hoặc tạo mới nếu trước đó chưa có mô tả) → **giữ nguyên 100% mô tả, không để lại bản ghi mồ côi**.
        - Nếu tệp nằm trong `media` hoặc `documents`, cập nhật `filename` & `url` trên đúng document `_id` hiện có → toàn bộ ảnh Hero/Project/CV trên web tự động trỏ sang tên mới không vỡ link.
        - **Rollback:** Nếu bước cập nhật DB lỗi → gọi `DeleteObjectCommand(newKey)` xóa bản sao mới trên R2 và trả lỗi `500`.
     4. `DeleteObjectCommand(oldKey)` xóa tên cũ khỏi R2 **sau khi** DB cập nhật thành công 100%, đồng thời gọi `revalidatePath` cho `/`, `/cv`, `/projects/[slug]`.
3. **`DELETE /api/admin/r2-files` (Xóa tệp khỏi Bucket R2):**
   - Xóa object trên R2 (`DeleteObjectCommand(key)`).
   - Xóa bản ghi tương ứng trong `r2-file-meta` (và dọn bản ghi `media`/`documents` liên kết với key đó nếu người dùng xác nhận xóa triệt để) → không để lại bản ghi mồ côi trên MongoDB Atlas.

### 1.3. Giao diện Responsive R2 File Manager (`src/components/admin/R2FileManager.tsx`)
- **Thanh công cụ:** Ô tìm kiếm theo tên tệp, bộ lọc ngày/giờ (`Từ ngày/giờ` – `Đến ngày/giờ`), select sắp xếp (`Tên A → Z`, `Tên Z → A`, `Mới nhất`), nút `Làm mới`.
- **Danh sách tệp Responsive:**
  - Click vào tên tệp → mở tab mới (`target="_blank" rel="noopener noreferrer"`) tới Public URL của R2 Bucket.
  - **Desktop (`>= 768px`):** Hiển thị 3 nút thao tác **ngang hàng** với từng tệp: `Xem thông tin`, `Đổi tên`, `Xóa`.
  - **Màn hình nhỏ (`< 768px`):** Gom gọn thành **nút menu tùy chọn (`⋯`)** mở dropdown chứa đủ `Xem thông tin`, `Đổi tên`, `Xóa`.
- **Modal Xem & Chỉnh sửa Thông tin tệp:**
  - **Tên tệp:** Ô nhập cho phép chỉnh sửa trực tiếp ngay trong modal.
  - **Thời gian tải lên:** Chỉ đọc, lấy từ `LastModified` của R2 Bucket (định dạng `DD/MM/YYYY HH:mm`).
  - **Mô tả tệp:** Textarea hỗ trợ tiếng Việt có dấu (có thể để trống).
  - **Liên kết công khai R2:** Ô chỉ đọc (`readOnly`), không thể sửa, kèm nút `Sao chép link` và `Mở tab mới ↗`.
  - Nút `Lưu thay đổi` thực thi PATCH (sửa mô tả và/hoặc đổi tên an toàn).
- **Hộp thoại xác nhận Xóa:** Cảnh báo rõ tệp sẽ bị xóa vĩnh viễn khỏi Cloudflare R2 Bucket trước khi thực hiện.

---

## 2. Cấu trúc File dự kiến tạo/sửa

```text
ta-portfolio/src/
├── payload/payload.config.ts                        # Gắn custom view & nav link
├── components/admin/
│   ├── R2NavLink.tsx
│   ├── R2FileManagerView.tsx
│   └── R2FileInfoModal.tsx
└── app/api/admin/r2-files/route.ts                  # GET list, PATCH rename/meta, DELETE object
```

---

## 3. Verification Checklist (Bắt buộc kiểm tra trước khi Commit)

- [ ] Truy cập `/admin/r2-files` khi chưa đăng nhập → bị chặn / chuyển hướng đăng nhập `/admin`; sau khi đăng nhập hiển thị link trong sidebar và load toàn bộ tệp thật từ Cloudflare R2.
- [ ] Tìm kiếm theo tên, lọc theo khoảng ngày/giờ upload và sắp xếp A–Z / Z–A hoạt động chính xác.
- [ ] Bấm vào tên tệp → mở tab mới trỏ đúng Public URL trên R2.
- [ ] Kiểm tra Responsive: Desktop thấy nút ngang hàng (`Xem thông tin`, `Đổi tên`, `Xóa`), màn hình Mobile `390px` thấy nút tùy chọn `⋯`.
- [ ] Mở **Xem thông tin tệp**: nhập mô tả tiếng Việt có dấu, lưu lại; sau đó **đổi tên tệp** → kiểm tra trên R2 thấy tên mới (tên cũ đã xóa), **mô tả tiếng Việt vẫn còn nguyên** và trong MongoDB Atlas Collection `r2-file-meta` **không có bản ghi mồ côi cũ**.
- [ ] Thử **Xóa tệp** → tệp biến mất khỏi Cloudflare R2 Bucket và `r2-file-meta`.
- [ ] `npx.cmd tsc --noEmit` và `npm.cmd run build` đạt 0 lỗi.

---

## 4. Lệnh Git Commit & Push cuối Phase 02B

```powershell
git status
git add -A
git commit -m "feat(admin): add Cloudflare R2 file manager in Payload CMS admin" -m "Xay dung trang /admin/r2-files trong Payload CMS Admin: liet ke, tim kiem, loc ngay gio, sap xep A-Z, mo link cong khai R2; modal xem/sua thong tin & mo ta tieng Viet luu MongoDB Atlas; doi ten an toan 4 buoc (Copy -> Update DB -> Delete kem Rollback) khong mat mo ta va khong ban ghi mo coi; xoa tep khoi R2 (FR-12, US-25, US-26)."
git push origin main
```
