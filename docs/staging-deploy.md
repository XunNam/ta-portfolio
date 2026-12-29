# Deploy bản thử và chuyển thử dữ liệu (giai đoạn 3)

Tài liệu này dành cho phiên Claude Code (hoặc người) chạy trên máy có chuỗi kết nối Atlas.
Làm lần lượt. Gặp lỗi thì dừng lại và báo, không bỏ qua bước.

## Ràng buộc

- Chỉ tạo và ghi vào tài nguyên có đuôi `-staging`. Không ghi vào bucket `ta-portfolio`, không đổi DNS
  của `buitheanh.dev`, không đụng dự án Vercel, không gộp vào `main`. Atlas chỉ được đọc.
- Không in chuỗi kết nối, mật khẩu hay secret ra màn hình hoặc vào commit.
- Lệnh tạo tài nguyên báo "đã tồn tại" thì dùng lại.

## 1. Chuẩn bị

Làm trong worktree riêng để `.env.local` của bản đang chạy không bị đóng gói vào Worker.

```powershell
git fetch origin claude/project-thread-dpdncc
git worktree add ../ta-portfolio-staging claude/project-thread-dpdncc
cd ../ta-portfolio-staging
npm ci
npx wrangler login          # người dùng bấm Allow trên trình duyệt
```

Người dùng tạo tệp `.env.migrate` trong worktree (đã bị gitignore) với:

- `MONGODB_URI`: giá trị `DATABASE_URI` đang dùng trong `.env.local` của thư mục chính.
- `PAYLOAD_SECRET`: chuỗi ngẫu nhiên mới, tối thiểu 32 ký tự.

## 2. Tạo tài nguyên thử

```powershell
npx wrangler d1 create ta-portfolio-staging --location apac
npx wrangler r2 bucket create ta-portfolio-staging
npx wrangler r2 bucket create ta-portfolio-cache-staging
npx wrangler r2 bucket domain add ta-portfolio-staging --domain ta-portfolio-staging-r2.buitheanh.dev --zone-id 383cd6a254646faabd3343fc27a86d58
```

Sửa `wrangler.jsonc`:

- Cả hai `database_id`: ID của D1 vừa tạo. Không thêm binding mới nếu wrangler đề nghị.
- `NEXT_PUBLIC_SITE_URL`: `https://ta-portfolio-staging.buitheanh.workers.dev`
- `R2_PUBLIC_URL`: `https://ta-portfolio-staging-r2.buitheanh.dev`
- `IMAGE_TRANSFORMATIONS`: `"true"` nếu người dùng đã bật Image Transformations cho zone
  `buitheanh.dev` (Dashboard > Images > Transformations), nếu chưa thì để `"false"`.

## 3. Migration và deploy

```powershell
$env:PAYLOAD_SECRET = "<giá trị trong .env.migrate>"
npm run deploy:database
npm run deploy
npx wrangler secret put PAYLOAD_SECRET      # cùng giá trị trên
```

Ghi lại kích thước Worker và "Worker Startup Time" mà wrangler in ra (giới hạn 64 MiB và 1 giây).
OpenNext không hỗ trợ Windows đầy đủ: nếu build lỗi vì đường dẫn hay symlink, chạy các bước trên trong WSL.

## 4. Chuyển thử dữ liệu

```powershell
node scripts/cloudflare.mjs import --dry-run
node scripts/cloudflare.mjs import --copy-files
```

Chạy lại từ đầu thì thêm `--reset`. Đạt khi dòng cuối báo mọi bản ghi khớp và không có cảnh báo tệp.
Thư mục `backup-atlas/` là bản sao lưu Atlas: giữ lại, không chia sẻ.

## 5. Kiểm tra

Trang công khai có cache, nên đợi khoảng một phút sau khi chép dữ liệu.

- `https://ta-portfolio-staging.buitheanh.workers.dev`: trang chủ, từng dự án, `/cv` khớp với `https://buitheanh.dev`.
- `/admin`: đăng nhập bằng mật khẩu hiện tại, sửa một nội dung và thấy trang công khai cập nhật, tải một ảnh,
  thử đổi tên rồi xóa một tệp thử ở `/admin/r2-files`.

Cuối cùng commit `wrangler.jsonc` (commit có ký) và push lên `claude/project-thread-dpdncc`, rồi báo cho
người dùng: kích thước, thời gian khởi động, kết quả đối chiếu và những gì chưa đạt.
Ảnh chụp xem trước (Browser Run) cần thêm secret `CLOUDFLARE_BROWSER_RUN_TOKEN` và `vars`
`CLOUDFLARE_BROWSER_RUN_ACCOUNT_ID`, có thể thử sau.
