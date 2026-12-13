# Phase 07: Mở rộng Sau MVP (Post-MVP Extensions — Phase 2)

> **Thuộc lộ trình:** Out-of-Scope MVP · Giai đoạn mở rộng sau khi MVP đã hoàn thiện  
> **Tham chiếu SRS & Backlog:** `US-21`, `US-22`, SRS Mục 1.4 (Out-of-Scope Phase 2)  
> **Mục tiêu:** Lưu trữ sẵn phạm vi các tính năng nâng cao để phát triển tiếp sau khi bản MVP (Phase 01–06) đã vận hành ổn định, không làm phình to hay trì hoãn bản MVP đầu tiên.

---

## 1. Các tính năng dự kiến trong Phase 2

### 1.1. Biểu mẫu Liên hệ Trực tiếp & Chống Spam (`US-21`)
- Bổ sung Form gửi tin nhắn (`Họ tên`, `Email`, `Nội dung`) tại mục Liên hệ hoặc modal chuyên biệt.
- Xử lý qua Next.js Server Action: validate dữ liệu bằng `zod`, gửi email thông báo tới chủ Portfolio qua **Resend / SMTP**, lưu bản sao tin nhắn vào Collection `inquiries` trong Payload CMS, và tích hợp bảo vệ chống spam (Cloudflare Turnstile / honeypot).

### 1.2. Trang `/projects` Lọc Nâng cao (`US-22`)
- Khi số lượng dự án vượt quá 6–8 dự án, tách thêm route `/projects` có thanh lọc theo `Công nghệ`, `Công cụ AI`, và `Năm thực hiện` (giữ trạng thái lọc qua URL query params).

### 1.3. Tích hợp Spotify Web API Custom UI (`US-22`)
- Thay thế ảnh SVG từ `spotifystats.com` bằng kết nối trực tiếp Spotify OAuth Refresh Token qua Route Handler `/api/spotify` (cache ISR/revalidate ngắn) để render component React đồng bộ **100% Design Tokens** Sáng (`Old Paper`) & Tối (`Warm Charcoal`).

### 1.4. Hạ tầng Production & Cloud Deployment
- Chuyển Database từ MongoDB local sang **MongoDB Atlas** (cập nhật `DATABASE_URI`).
- Tích hợp adapter lưu trữ media/PDF lên **Cloudflare R2 / AWS S3** (`@payloadcms/storage-s3`) thay cho lưu ổ đĩa local `public/media` & `public/documents` để deploy serverless lên **Vercel** hoặc VPS/Docker.
- Bổ sung chuyển đổi song ngữ Việt / Anh (`next-intl` + Payload Localization) nếu có nhu cầu ứng tuyển quốc tế.

---

## 2. Nguyên tắc triển khai khi kích hoạt Phase 2
- Chỉ bắt đầu tạo nhánh hoặc commit cho Phase 07 sau khi người dùng xác nhận nghiệm thu xong toàn bộ **Phase 01 → Phase 06** và triển khai từng hạng mục nhỏ theo đúng quy trình: Code → Test → Build → Commit → Push.
