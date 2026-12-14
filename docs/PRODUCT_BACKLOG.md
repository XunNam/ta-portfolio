# Product Backlog & User Stories — Personal Portfolio

> **Tài liệu tham chiếu:** [SRS.md](./SRS.md)  
> **Mục đích:** Phân rã toàn bộ yêu cầu từ SRS thành **Epic → Feature → User Story** có Acceptance Criteria (AC) kiểm chứng được cả trên **Figma Desktop Prototype** (qua OpenArtifact + Figma Bridge) lẫn **Code Production** (Next.js + Tailwind CSS + Framer Motion + Payload CMS 3.0 + MongoDB Atlas + Cloudflare R2 + Vercel).

---

## 1. Tổng quan Backlog & Chiến lược Release

### Quy ước phân loại ưu tiên (MoSCoW)
- **Must-have (MVP):** Bắt buộc có trong bản dựng Prototype Figma và phiên bản web MVP đầu tiên.
- **Should-have (MVP):** Quan trọng cho chất lượng trải nghiệm (Motion, SEO, Error resilience), làm gọn trong MVP.
- **Could-have (Phase 2):** Không làm trong MVP; tách sang giai đoạn mở rộng sau khi sản phẩm lõi đã chạy ổn định.

### Bảng tổng hợp Epics

| Mã Epic | Tên Epic | Tham chiếu SRS | Số Story | Phạm vi Release |
|---|---|---|---|---|
| `EP-01` | Design System, Theme & Responsive Shell | `FR-01`, `FR-07`, Mục 4 | `US-01` → `US-03` (3) | **MVP** |
| `EP-02` | Home Hero & Core Conversion CTAs | `FR-02`, Mục 1.3 | `US-04` (1) | **MVP** |
| `EP-03` | Tactile Bento Overview, Lộ trình công việc & Interactive Modules | `FR-03`, `FR-08`, `FR-11` | `US-05` → `US-08`, `US-23` (5) | **MVP** |
| `EP-04` | Projects Showcase & Project Detail Case Study | `FR-04`, `FR-05`, `FR-10` | `US-09` → `US-11` (3) | **MVP** |
| `EP-05` | CV Page & PDF Viewer | `FR-06` | `US-12` → `US-13` (2) | **MVP** |
| `EP-06` | Payload CMS 3.0, MongoDB Atlas & R2 Bucket Manager | `FR-09`, `FR-12`, Mục 6 | `US-14` → `US-18`, `US-24` → `US-26` (8) | **MVP** |
| `EP-07` | Motion, Quality, SEO & Phase 2 Extensions | Mục 1.4, Mục 5 | `US-19` → `US-22` (4) | **MVP (2)** / **Phase 2 (2)** |

---

## 2. Chi tiết Epics, Features & User Stories

---

### `EP-01`: Design System, Theme & Responsive Shell
*Xây dựng hệ thống Design Tokens (Old Paper Light / Warm Charcoal Dark), bộ khung điều hướng đa thiết bị và chân trang.*

#### Feature 1.1: Design Tokens & Theme Switching (`FR-07`)

##### `US-01`: Áp dụng Design Tokens (Old Paper + 2 màu phối) & Chuyển đổi Light/Dark Mode
- **Mô tả:** As a **Visitor (Client / Recruiter)**, I want **to switch seamlessly between Warm Old Paper Light Mode and Warm Charcoal Dark Mode**, so that **I can read the portfolio comfortably in any lighting condition while experiencing a cohesive editorial aesthetic**.
- **Độ ưu tiên:** `Must-have (MVP)`
- **Acceptance Criteria (AC):**
  - [ ] Given người dùng truy cập lần đầu chưa có cấu hình lưu trữ, When trang tải xong, Then giao diện mặc định hiển thị **Light Mode** (`--bg-canvas: #F4EDD8`, `--text-primary: #1C1917`).
  - [ ] Given người dùng đang ở Light Mode, When bấm nút `ThemeToggle` trên Navbar, Then toàn bộ bề mặt, chữ, viền hairline và 2 màu nhấn (`Burnt Terracotta` & `Deep Forest/Sage`) chuyển tức thời sang bộ token Dark Mode (`#171513` / `#EFE7D3`).
  - [ ] Given người dùng đã chọn Dark Mode và tải lại trang (`F5`), When trang render lại, Then trạng thái Dark Mode được giữ nguyên từ `localStorage` và không bị nhấp nháy màn hình trắng/vàng (Zero-FOUC).
  - [ ] Tỷ lệ tương phản chữ/nền đạt chuẩn WCAG AA (`>= 4.5:1`) ở cả 2 chế độ.
  - [ ] Toàn bộ giao diện hiển thị **100% Tiếng Việt** chuẩn xác, không bị lỗi dấu với bộ font `Plus Jakarta Sans` + `Inter` + `JetBrains Mono` (hỗ trợ subset `vietnamese`, hoặc dự phòng `Be Vietnam Pro`).
- **Prototype Note:** Bắt buộc cấu hình **Figma Variables** với 2 Modes (`Light` / `Dark`) trong page `00_Tokens_&_Components`. Trên Prototype, nối interaction `On Click` từ `Comp/ThemeToggle` của `Screen/Home/1440-Light` sang `Screen/Home/1440-Dark` (và ngược lại).

#### Feature 1.2: Responsive Navigation & Footer (`FR-01`)

##### `US-02`: Thanh điều hướng Sticky Navbar & Mobile Navigation Drawer
- **Mô tả:** As a **Visitor on Desktop or Mobile**, I want **a clean sticky navigation bar with quick access to Projects, CV, Contact, and Theme Toggle**, so that **I can jump to key conversion pages from anywhere without losing context**.
- **Độ ưu tiên:** `Must-have (MVP)`
- **Acceptance Criteria (AC):**
  - [ ] Trên Desktop (`>= 768px`), Navbar hiển thị Brand bên trái, 3 link (`Projects`, `CV`, `Contact`) và `ThemeToggle` bên phải, có viền dưới `1px solid var(--border-hairline)`.
  - [ ] Khi đang ở route `/cv`, mục `CV` hiển thị trạng thái `Active` rõ ràng.
  - [ ] Trên Mobile (`390px`), `ThemeToggle` vẫn hiển thị trực tiếp trên thanh Top Bar cạnh nút `Menu` (không bị giấu vào trong drawer).
  - [ ] Bấm nút `Menu` trên Mobile mở `MobileDrawer` chứa các link điều hướng; bấm `Close (X)`, bấm phím `Esc` hoặc chọn 1 link sẽ đóng drawer.
- **Prototype Note:** Tạo 2 variants `Comp/Navbar/Desktop-1440` và `Comp/Navbar/Mobile-390`. Trên page `03_Mobile_390_Light`, nối interaction bấm nút Menu để mở overlay `Comp/MobileDrawer/Open`.

##### `US-03`: Footer chuẩn Swiss Editorial & Nút Back to Top
- **Mô tả:** As a **Visitor**, I want **a concise footer with quick links and a back-to-top action**, so that **I can easily navigate after scrolling to the bottom of a page**.
- **Độ ưu tiên:** `Must-have (MVP)`
- **Acceptance Criteria (AC):**
  - [ ] Footer hiển thị đồng nhất trên 3 màn hình (`/`, `/projects/[slug]`, `/cv`).
  - [ ] Chứa tên thương hiệu/bản quyền, quick links (`Home`, `CV`, `GitHub`) và nút `Back to top ↑` cuộn mượt về đầu trang.
  - [ ] Trên Mobile `390px`, các cụm nội dung xếp dọc căn trái gọn gàng, không tràn ngang.
- **Prototype Note:** Dựng component `Section/Footer` gắn ở cuối cả 3 màn hình Desktop và Mobile.

---

### `EP-02`: Home Hero & Core Conversion CTAs
*Thiết lập ấn tượng đầu tiên về định vị AI-Augmented Frontend Engineer và phân cấp đúng thứ tự chuyển đổi.*

#### Feature 2.1: Hero Section (`FR-02`)

##### `US-04`: Hiển thị Hero Section (3 Core CTAs, Ảnh đại diện & Lời nhắn cá nhân)
- **Mô tả:** As a **Recruiter or Client**, I want **to immediately see the owner's avatar, personal note, positioning, and GitHub, CV, and Contact actions in priority order**, so that **I feel a human connection and can evaluate or reach out within seconds**.
- **Độ ưu tiên:** `Must-have (MVP)`
- **Acceptance Criteria (AC):**
  - [ ] Hero hiển thị `Availability Badge`, `Headline (H1)`, `Subheadline`, cụm 3 Core CTAs (bằng Tiếng Việt) và `Comp/HeroProfileCard` (gồm **Ảnh đại diện** + **Cụm lời nhắn cá nhân**).
  - [ ] Thứ tự CTA bắt buộc từ trái sang phải (trên Desktop) và từ trên xuống dưới (trên Mobile): `1. Hồ sơ GitHub (Primary Terracotta)` → `2. Xem CV (Secondary Surface)` → `3. Thông tin liên hệ (Tertiary)`.
  - [ ] Click `Hồ sơ GitHub` mở tab mới với `rel="noopener noreferrer"`; click `Xem CV` chuyển route `/cv`; click `Thông tin liên hệ` cuộn mượt tới `#contact`.
  - [ ] **Tự động ẩn khi trống:** Nếu `avatar` trống → chỉ hiện lời nhắn; nếu `personalNote` trống → chỉ hiện ảnh; nếu cả 2 trống → ẩn hoàn toàn cột phải, không để khoảng trống dư.
  - [ ] Tất cả button có đủ trạng thái `Default`, `Hover`, `Focus-visible`, `Active`.
- **Prototype Note:** Dựng `Section/Hero` 2 cột trên `Main.dc.html` và `HomeDark.dc.html` (và stack dọc trên `MobileHome.dc.html`), dùng `data-picture-slot` cho Avatar trên Open Artifacts.

---

### `EP-03`: Tactile Bento Overview & Interactive Modules
*Thể hiện chiều sâu năng lực, phong cách OS Craft, Spotify Stats và thông tin liên hệ không cần Form.*

#### Feature 3.1: Bento Grid Overview (`FR-03`)

##### `US-05`: Bento Module Giới thiệu & Quy trình kết hợp AI (About & AI Workflow)
- **Mô tả:** As a **Tech Lead / Hiring Manager**, I want **to see how the developer integrates AI tools into their engineering workflow**, so that **I can distinguish an AI-augmented engineer from a generic coder**.
- **Độ ưu tiên:** `Must-have (MVP)`
- **Acceptance Criteria (AC):**
  - [ ] Module nằm trong lưới Bento (`col-span-7` Desktop, `1 col` Mobile) với header bar kiểu OS Craft (VD: `01 // WORKFLOW`).
  - [ ] Hiển thị đoạn tóm tắt và danh sách các bước workflow (Spec/Design → AI Implementation → Review/Refine) lấy từ CMS `site-settings`.
  - [ ] Văn bản tuân thủ giới hạn cột đọc dễ nhìn, không bị tràn khung ở Mobile `390px`.
- **Prototype Note:** Dựng `Bento/AboutAI` dùng Auto-Layout `Vertical` với padding `24px` (Desktop) / `16px` (Mobile) và header hairline.

##### `US-06`: Bento Module Tech Stack & AI Toolchain
- **Mô tả:** As a **Client or Recruiter**, I want **to scan the core frontend technologies and AI tools in categorized tags**, so that **I can quickly verify stack compatibility**.
- **Độ ưu tiên:** `Must-have (MVP)`
- **Acceptance Criteria (AC):**
  - [ ] Module (`col-span-5` Desktop) phân tách rõ 2 nhóm: `Core Stack` (dùng `Comp/Tag/Neutral`) và `AI Toolchain` (dùng `Comp/Tag/Accent-AI` màu Sage).
  - [ ] Danh sách tag tự động xuống dòng (`flex-wrap`) khi co giãn màn hình từ `1440px` → `1024px` → `390px`.
  - [ ] Toàn bộ danh sách chỉnh sửa được trong Payload CMS `site-settings`.
- **Prototype Note:** Sử dụng Auto-Layout `Wrap` cho container chứa `Comp/Tag` trong `Bento/TechStack` để Figma Bridge giữ nguyên tính năng wrap.

##### `US-07`: Bento Widget Spotify Now / Last Played (Spotify Stats)
- **Mô tả:** As a **Visitor**, I want **to see what the portfolio owner is currently playing or last played on Spotify**, so that **the portfolio feels personal and alive**.
- **Độ ưu tiên:** `Must-have (MVP)`
- **Acceptance Criteria (AC):**
  - [ ] Widget hiển thị trong Bento Card (`col-span-5` Desktop) với header OS Craft (`● SPOTIFY / RECENTLY PLAYED`).
  - [ ] Code thật sử dụng **URL tuyệt đối**: `https://spotifystats.com/badge/${spotifyBadgeId}.svg` và link bọc ngoài `https://spotifystats.com/badge/${spotifyBadgeId}/open` (`target="_blank" rel="noopener noreferrer"`), kèm dòng ghi nhận nhỏ `via spotifystats.com`.
  - [ ] Ảnh áp dụng `w-full max-w-[480px] h-auto` đảm bảo không làm vỡ khung Mobile `390px`.
  - [ ] Có **Loading Skeleton** (khung tỷ lệ `480:104`) trước khi ảnh tải xong và **Error Fallback UI** khi `spotifystats.com` không phản hồi (`onError`).
  - [ ] Nếu `spotifyBadgeId` để trống trong CMS, hiển thị Empty state gọn gàng hoặc ẩn có kiểm soát.
- **Prototype Note:** Trên Figma, tạo `Comp/SpotifyWidget` với 3 variants trong page `04_States_&_EdgeCases`: `Loaded (Mockup 480x104)`, `Skeleton-Loading`, và `Error-Fallback`. Ghi chú rõ `[DEV: Render absolute SVG URL from spotifystats.com]`.

#### Feature 3.2: Contact Information & Copy Feedback (`FR-03`, `FR-08`)

##### `US-08`: Bento Module Thông tin liên hệ (CMS-managed) & Copy Email kèm Toast
- **Mô tả:** As a **Client or Recruiter**, I want **to view up-to-date contact channels and copy the email address in one click**, so that **I can reach out immediately without filling out a complex form**.
- **Độ ưu tiên:** `Must-have (MVP)`
- **Acceptance Criteria (AC):**
  - [ ] Module (`col-span-7` Desktop, `id="contact"`) hiển thị: Trạng thái sẵn sàng (`availabilityNote`), Địa điểm (`locationText`), Email kèm nút `Copy Email`, và các nút Social (`GitHub`, `LinkedIn`, ...). **Không có Contact Form.**
  - [ ] Click `Copy Email` sao chép email vào clipboard, đổi icon nút sang dấu tích `Copied ✓` trong `2000ms` và bật `Comp/Toast` ở góc màn hình trong `3000ms`.
  - [ ] Nếu trình duyệt chặn Clipboard API, có fallback hoặc hiển thị Toast hướng dẫn copy thủ công / mở `mailto:`.
  - [ ] Toàn bộ Email, địa điểm, ghi chú và danh sách Social chỉnh sửa được qua Payload CMS `site-settings`.
- **Prototype Note:** Tạo state `Email-Copied` cho `Comp/ContactCard` và component `Comp/Toast/Success`. Trên Figma Prototype, nối interaction click nút Copy Email để hiện overlay Toast hoặc chuyển sang variant đã copy.

#### Feature 3.3: Lộ trình công việc (`FR-11`)

##### `US-23`: Section Lộ trình công việc (Ngày bắt đầu / Kết thúc / "Đến nay") & Tự động ẩn khi trống
- **Mô tả:** As a **Recruiter or Client**, I want **to view the owner's chronological work/internship timeline with clear start/end dates or "Đến nay" for active roles**, so that **I can track practical experience without seeing empty headings if none are published**.
- **Độ ưu tiên:** `Must-have (MVP)`
- **Acceptance Criteria (AC):**
  - [ ] Chỉ hiển thị các mốc có `status === 'published'` từ Collection `experiences`, sắp xếp mới nhất lên đầu.
  - [ ] Mỗi mốc hiển thị: Vai trò (`role`), Tổ chức (`organization`), Mô tả ngắn (`description`, tự ẩn nếu trống) và thời gian (`MM/YYYY — MM/YYYY`).
  - [ ] Khi `isCurrent === true` hoặc bỏ trống `endDate`, hệ thống hiển thị **`MM/YYYY — Đến nay`** kèm badge/chấm nhấn màu `--accent-secondary`.
  - [ ] **Quy tắc Ẩn Tự Động:** Khi không có mốc nào `published` (`experiences.length === 0`), **ẩn hoàn toàn cả Section `Lộ trình công việc`** (kể cả tiêu đề section và link điều hướng tương ứng), không hiển thị tiêu đề kèm khoảng trắng bên dưới.
- **Prototype Note:** Dựng `Section/Timeline` trên `Main.dc.html`, `HomeDark.dc.html` và `MobileHome.dc.html` (kèm mốc `"Đến nay"`), đồng thời minh họa trạng thái tự ẩn hoàn toàn tại `StatesAndEdgeCases.dc.html`.

---

### `EP-04`: Projects Showcase & Project Detail Case Study
*Phục vụ Client xem sản phẩm trực quan và Recruiter đọc chiều sâu kỹ thuật từng dự án.*

#### Feature 4.1: Projects Showcase Grid (`FR-04`)

##### `US-09`: Lưới Dự án nổi bật trên Trang Chủ (Published Projects Grid)
- **Mô tả:** As a **Client**, I want **to browse visual project cards with preview thumbnails, concise summaries, and key tags**, so that **I can quickly gauge the quality of past work**.
- **Độ ưu tiên:** `Must-have (MVP)`
- **Acceptance Criteria (AC):**
  - [ ] Chỉ render các dự án có `status === 'published'` từ MongoDB, sắp xếp `featured` trước rồi theo `sortOrder`.
  - [ ] Desktop hiển thị lưới 2 cột (`gap-4`), Mobile `390px` xếp 1 cột.
  - [ ] Mỗi `Comp/ProjectCard` hiển thị: Index (`01`, `02`), Năm, Badge `Featured` (nếu có), Ảnh `aspect-[16/10]`, Title, Summary tối đa 2 dòng, tối đa **4 tags** (nếu dư hiện `+N`).
  - [ ] Hover card làm đậm viền `--border-strong`, zoom nhẹ thumbnail và dịch icon `↗`.
  - [ ] Có **Loading Skeleton** (4 cards) và **Empty State** phong cách Editorial khi chưa có dự án nào được xuất bản.
- **Prototype Note:** Dựng `Comp/ProjectCard` với variants `Default`, `Hover`, `Skeleton-Loading`, và `Comp/EmptyState/Projects-Empty`. Nối click từ `ProjectCard` trên `Screen/Home` sang `Screen/ProjectDetail`.

#### Feature 4.2: Project Detail Page (`FR-05`, `FR-10`)

##### `US-10`: Trang Chi tiết Dự án (`/projects/[slug]`) chuẩn Case Study
- **Mô tả:** As a **Client or Tech Lead**, I want **to view a dedicated detail page for each project showing live preview links, repository, problem/solution, and AI workflow**, so that **I can evaluate both the visual product and engineering depth**.
- **Độ ưu tiên:** `Must-have (MVP)`
- **Acceptance Criteria (AC):**
  - [ ] Truy cập `/projects/[slug]` tải đúng dữ liệu dự án theo `slug` qua Payload Local API.
  - [ ] Hiển thị Breadcrumb (`Home / Projects / [Title]`), Title, Summary, Role, Year, nút `Live Demo ↗` (ẩn nếu trống `liveUrl`), nút `GitHub Repo ↗` (ẩn nếu trống `githubUrl`).
  - [ ] Hiển thị Cover Image lớn, nội dung `Problem`, `Solution`, `AI Workflow Note` (ẩn block nếu bỏ trống), danh sách đầy đủ `Tech Stack` & `AI Tools`, và `Gallery` ảnh bổ sung (nếu có).
  - [ ] Trên Desktop chia 2 cột (`Main 8 cols` + `Sticky Sidebar 4 cols`); trên Mobile stack dọc 1 cột.
- **Prototype Note:** Dựng hoàn chỉnh `Screen/ProjectDetail` ở `1440-Light`, `1440-Dark` và `390-Light`. Nối Breadcrumb `Home` quay lại `Screen/Home`.

##### `US-11`: Điều hướng Prev/Next Project & Trang 404 Editorial
- **Mô tả:** As a **Visitor**, I want **to move directly to the next/previous project or see a helpful 404 page on invalid URLs**, so that **I never hit a dead end while browsing**.
- **Độ ưu tiên:** `Must-have (MVP)`
- **Acceptance Criteria (AC):**
  - [ ] Cuối trang `/projects/[slug]` có thanh điều hướng `← Previous Project` và `Next Project →` (ẩn bên tương ứng nếu đang ở đầu/cuối danh sách, hoặc vòng tròn tùy dữ liệu).
  - [ ] Truy cập `/projects/slug-khong-ton-tai` hoặc dự án đang `draft` trả về HTTP `404` và hiển thị giao diện `404` chuẩn Swiss Editorial có nút quay về Home.
- **Prototype Note:** Dựng `Section/ProjectNav` ở cuối `Screen/ProjectDetail` và frame `Screen/404` trong page `04_States_&_EdgeCases`.

---

### `EP-05`: CV Page & PDF Viewer
*Cho phép xem trực tiếp, tải xuống file PDF CV và xử lý mượt trên cả Desktop lẫn Mobile.*

#### Feature 5.1: Trang CV Hiển thị File PDF (`FR-06`)

##### `US-12`: Trang `/cv` Nhúng Trực tiếp File PDF kèm Download & Open New Tab
- **Mô tả:** As a **Recruiter / Hiring Manager**, I want **to view the candidate's PDF resume directly in the browser and download it with one click**, so that **I can review or save the CV into our ATS without friction**.
- **Độ ưu tiên:** `Must-have (MVP)`
- **Acceptance Criteria (AC):**
  - [ ] Truy cập `/cv` hiển thị `Section/CVHeader` (Tiêu đề, tên file gốc, dung lượng file, ngày cập nhật mới nhất) và 2 nút hành động: `Download PDF` (Primary) + `Mở trong tab mới ↗` (Secondary).
  - [ ] Trên Desktop/Tablet, `Section/CVViewer` nhúng trực tiếp file PDF (`<iframe src="...#view=FitH&toolbar=1">`) trong khung viền hairline `1px`, chiều cao tối thiểu `78vh`.
  - [ ] Click `Download PDF` tải file xuống máy; click `Mở trong tab mới` mở file PDF trên tab trình duyệt mới.
- **Prototype Note:** Dựng `Screen/CV` ở `1440-Light`, `1440-Dark` và `390-Light`. Trong khung `Comp/PDFViewerFrame`, đặt một mockup trang CV chuẩn A4 để thể hiện trực quan trên Figma.

##### `US-13`: Tối ưu CV Viewer trên Mobile & Empty State khi chưa có PDF
- **Mô tả:** As a **Visitor on Mobile (or when no PDF is uploaded)**, I want **clear action buttons to open/download the PDF or an informative empty state**, so that **I never get stuck on a broken blank iframe**.
- **Độ ưu tiên:** `Must-have (MVP)`
- **Acceptance Criteria (AC):**
  - [ ] Trên Mobile (`< 768px`), hiển thị card thông tin file PDF nổi bật kèm 2 nút kích thước lớn (`Mở PDF toàn màn hình` & `Tải file PDF`) để đảm bảo hoạt động tốt trên iOS Safari / Chrome Android.
  - [ ] Khi trong CMS chưa upload PDF hoặc admin vừa **xóa** file PDF (`pdfDocument === null`), ẩn khung iframe & nút Download, thay bằng `Comp/EmptyState/CV-Empty` rõ ràng kèm nút về Home / Contact.
  - [ ] Có `Loading Skeleton` khung A4 trong lúc tải route.
- **Prototype Note:** Dựng variant `Comp/PDFViewerFrame/Mobile-Card` trên `Screen/CV/390-Light` và `Comp/EmptyState/CV-Empty` trong page `04_States_&_EdgeCases`.

---

### `EP-06`: Payload CMS 3.0, MongoDB Atlas & Cloudflare R2 Bucket Manager
*Triển khai Backend/CMS tích hợp trong Next.js dùng MongoDB Atlas, Payload Local API, lưu trữ file trên Cloudflare R2 và trang quản lý R2 File Manager trong `/admin/r2-files`.*

#### Feature 6.1: Cấu hình CMS, Atlas & R2 Storage (`FR-09`)

##### `US-14`: Khởi tạo Payload CMS 3.0 + MongoDB Atlas + Cloudflare R2 & Local API
- **Mô tả:** As a **Developer / Portfolio Owner**, I want **Payload CMS 3.0 embedded inside the Next.js app connected to MongoDB Atlas and Cloudflare R2**, so that **all structured data and media/PDF files persist in the cloud and survive any repo re-clone or Vercel redeployment**.
- **Độ ưu tiên:** `Must-have (MVP)`
- **Acceptance Criteria (AC):**
  - [ ] Cài đặt và cấu hình thành công `payload`, `@payloadcms/next`, `@payloadcms/db-mongodb`, `@payloadcms/storage-s3`, `@aws-sdk/client-s3` kết nối tới `DATABASE_URI` (MongoDB Atlas) và Bucket Cloudflare R2.
  - [ ] Truy cập `/admin` hiển thị trang đăng nhập hoặc quản trị Payload CMS. Chủ sở hữu tạo tài khoản đầu tiên bằng lệnh khởi tạo. Quản trị viên đã đăng nhập tạo thêm tài khoản trong collection `users`.
  - [ ] Các Server Components của Next.js lấy dữ liệu qua `getPayload({ config })` (Local API), giữ tương thích ngược schema khi nâng cấp.
- **Prototype Note:** `N/A — Backend/Code-only`.

#### Feature 6.2: Quản lý Nội dung Portfolio & File PDF qua CMS (`FR-06`, `FR-09`)

##### `US-15`: Chỉnh sửa Hero Section (Avatar, Lời nhắn) & Thông tin Liên hệ / Profile qua CMS Globals
- **Mô tả:** As a **Portfolio Owner**, I want **to edit my Hero copy, avatar, personal note, availability badge, AI workflow, Tech Stack, Spotify Badge ID, and Contact Info from `/admin`**, so that **I can keep my personal brand updated without editing source code**.
- **Độ ưu tiên:** `Must-have (MVP)`
- **Acceptance Criteria (AC):**
  - [ ] Global `hero` cho phép sửa `availabilityText`, `headline`, `subheadline`, nhãn 3 nút CTA, upload/xóa `avatar`, và sửa/xóa `personalNoteTitle` + `personalNote`.
  - [ ] Global `site-settings` cho phép sửa `brandName`, `aboutSummary`, `aiWorkflowSteps`, `coreTechStack`, `aiToolchain`, `spotifyBadgeId`, `contactEmail`, `locationText`, `availabilityNote` và mảng `socialLinks`.
  - [ ] Dữ liệu sau khi bấm Save được lưu vào MongoDB local và phản ánh đúng kiểu TypeScript ở Frontend.
- **Prototype Note:** `N/A — Backend/Code-only`.

##### `US-24`: Thêm, Sửa, Xóa Lộ trình công việc (`experiences`) qua CMS Collection
- **Mô tả:** As a **Portfolio Owner**, I want **to add, edit, reorder, and delete work timeline items (with start date, end date, or current-role flag) in `/admin`**, so that **my experience timeline updates automatically or hides completely when empty**.
- **Độ ưu tiên:** `Must-have (MVP)`
- **Acceptance Criteria (AC):**
  - [ ] Collection `experiences` có các trường: `role`, `organization`, `startDate`, `endDate`, `isCurrent`, `description`, `status` (`draft`/`published`), `sortOrder`.
  - [ ] Khi xóa toàn bộ mốc hoặc chuyển hết về `draft`, trang chủ `/` tự ẩn hoàn toàn `Section/Timeline`.
- **Prototype Note:** `N/A — Backend/Code-only`.

##### `US-16`: CRUD Dự án & Upload Ảnh Media qua CMS Collections
- **Mô tả:** As a **Portfolio Owner**, I want **to create, edit, reorder, publish/unpublish, and delete projects with cover images and galleries in `/admin`**, so that **each project automatically appears on Home and gets its own detail page**.
- **Độ ưu tiên:** `Must-have (MVP)`
- **Acceptance Criteria (AC):**
  - [ ] Collection `projects` có đầy đủ trường theo Data Schema (`slug` unique, `title`, `summary`, `status`, `featured`, `sortOrder`, `role`, `year`, `liveUrl`, `githubUrl`, `coverImage`, `gallery`, `techStack`, `aiTools`, `problem`, `solution`, `aiWorkflowNote`).
  - [ ] Collection `media` cho phép upload ảnh (`jpeg`, `png`, `webp`, `avif`, `<= 5MB`) và gán `alt` text bắt buộc.
  - [ ] Dự án đặt `status = draft` không xuất hiện trên `/` và trả về `404` khi truy cập `/projects/[slug]`.
- **Prototype Note:** `N/A — Backend/Code-only`.

##### `US-17`: Upload, Thay thế và Xóa File PDF CV trong CMS Admin
- **Mô tả:** As a **Portfolio Owner**, I want **to upload a new PDF, replace an existing one, or delete the CV PDF directly from the CMS admin panel**, so that **my `/cv` page is always up to date or cleanly taken offline when needed**.
- **Độ ưu tiên:** `Must-have (MVP)`
- **Acceptance Criteria (AC):**
  - [ ] Collection `documents` chỉ chấp nhận `mimeTypes: ['application/pdf']` và giới hạn kích thước `<= 10MB`; từ chối file sai định dạng với thông báo lỗi rõ ràng.
  - [ ] Trong Global `cv`, admin có thể chọn file từ `documents`, upload file mới trực tiếp, thay thế sang file khác hoặc bấm gỡ/xóa file PDF.
  - [ ] Khi xóa file PDF trong `documents` hoặc gỡ liên kết trong Global `cv`, trang `/cv` chuyển sang `Empty State` mà không bị lỗi crash server.
- **Prototype Note:** `N/A — Backend/Code-only`.

##### `US-18`: On-Demand Revalidation khi dữ liệu CMS thay đổi
- **Mô tả:** As a **Portfolio Owner**, I want **public pages to update immediately after I save or delete content in `/admin`**, so that **I can verify my edits in real time without rebuilding the app**.
- **Độ ưu tiên:** `Must-have (MVP)`
- **Acceptance Criteria (AC):**
  - [ ] Hook `afterChange` và `afterDelete` trên `hero`, `site-settings`, `cv`, `projects`, `experiences` gọi `revalidatePath` cho `/`, `/cv`, và `/projects/[slug]`.
  - [ ] Sau khi sửa tiêu đề Hero hoặc thay file PDF CV trong `/admin`, tải lại trang công khai thấy ngay nội dung mới.
- **Prototype Note:** `N/A — Backend/Code-only`.

#### Feature 6.3: Trang Quản lý Tệp Cloudflare R2 trong CMS Admin (`FR-12`)

##### `US-25`: Liệt kê, Tìm kiếm, Lọc ngày giờ, Sắp xếp & Mở công khai các tệp trên R2 Bucket
- **Mô tả:** As a **Portfolio Owner**, I want **a dedicated R2 File Manager view inside `/admin/r2-files` that lists all objects on my Cloudflare R2 bucket with search, date/time filter, alphabetical sorting, and public link access**, so that **I can audit and open every uploaded asset directly from the CMS**.
- **Độ ưu tiên:** `Must-have (MVP)`
- **Acceptance Criteria (AC):**
  - [ ] Chỉ Admin đã đăng nhập `/admin` mới truy cập được `/admin/r2-files` (có liên kết trong sidebar của `/admin`).
  - [ ] Danh sách lấy trực tiếp từ R2 qua `ListObjectsV2Command`, ghép mô tả tiếng Việt từ `r2-file-meta` theo `r2Key`.
  - [ ] Tìm kiếm theo tên tệp, lọc theo khoảng ngày/giờ upload (`LastModified`), và sắp xếp theo bảng chữ cái (`A → Z`, `Z → A`, `Mới nhất`).
  - [ ] Bấm vào tên tệp mở tab mới dẫn tới liên kết công khai của tệp trên R2 Bucket.
- **Prototype Note:** `N/A — Admin CMS UI (tham chiếu thiết kế Payload Admin)`.

##### `US-26`: Xem/Sửa thông tin tệp R2, Đổi tên an toàn (không mất mô tả) & Xóa tệp khỏi R2
- **Mô tả:** As a **Portfolio Owner**, I want **responsive action controls on every R2 file to inspect details, edit the Vietnamese description, safely rename the file without losing its description or leaving orphan DB records, and delete files from R2**, so that **my cloud storage and MongoDB Atlas stay 100% in sync**.
- **Độ ưu tiên:** `Must-have (MVP)`
- **Acceptance Criteria (AC):**
  - [ ] Desktop hiển thị các nút `Xem thông tin`, `Đổi tên`, `Xóa` ngang hàng trên từng dòng; màn hình nhỏ (`< 768px`) gom vào menu tùy chọn (`⋯`).
  - [ ] Modal **Xem thông tin tệp** hiển thị: Tên tệp (sửa được trực tiếp tại đây), Thời gian upload (từ R2 `LastModified`), Mô tả tệp (tiếng Việt, có thể để trống), Liên kết công khai R2 (chỉ xem, không sửa).
  - [ ] Đổi tên thực hiện theo luồng 4 bước (`HeadObject` kiểm tra trùng → `CopyObject` sang tên mới → cập nhật trực tiếp `r2Key` trên đúng `_id` của `r2-file-meta` & `media`/`documents`, có Rollback nếu DB lỗi → `DeleteObject` tên cũ) đảm bảo **không mất mô tả và không để lại bản ghi mồ côi**.
  - [ ] Xóa tệp xác nhận trước khi xóa trên R2 (`DeleteObject`) và xóa bản ghi `r2-file-meta` tương ứng.
- **Prototype Note:** `N/A — Admin CMS UI`.

---

### `EP-07`: Motion, Quality, SEO & Phase 2 Backlog
*Hoàn thiện trải nghiệm Motion (Framer Motion), chuẩn chất lượng SEO/Error Resilience và lưu trữ các tính năng Phase 2.*

#### Feature 7.1: Motion & Quality Polish (MVP)

##### `US-19`: Hiệu ứng Framer Motion tinh tế & Tôn trọng `prefers-reduced-motion`
- **Mô tả:** As a **Client or Design Lead**, I want **subtle, tactile Framer Motion transitions across sections, cards, and theme switches**, so that **the site feels crafted like an editorial OS without feeling sluggish or distracting**.
- **Độ ưu tiên:** `Should-have (MVP)`
- **Acceptance Criteria (AC):**
  - [ ] Hero và Bento Grid xuất hiện theo hiệu ứng staggered entrance mượt mà (`opacity` + `translateY` nhẹ), chỉ animate thuộc tính GPU.
  - [ ] Card hover, button press (`whileTap`), và Mobile Drawer dùng chuyển động nhanh gọn (`150ms – 250ms`).
  - [ ] Bọc ứng dụng trong `<MotionConfig reducedMotion="user">` để tự động tắt chuyển động lớn khi người dùng bật `prefers-reduced-motion`.
- **Prototype Note:** Trên Figma Prototype, thiết lập transition `Smart Animate` (`200ms`, `Ease Out`) cho hover state của `ProjectCard` và chuyển đổi `ThemeToggle` / `MobileDrawer`.

##### `US-20`: SEO Metadata động, `robots.txt` & Fallback khi MongoDB Offline (`FR-10`)
- **Mô tả:** As a **Portfolio Owner**, I want **clean Open Graph metadata for each route, search engine exclusion for `/admin`, and graceful error handling if local MongoDB is down**, so that **links share nicely on social platforms and local development never crashes silently**.
- **Độ ưu tiên:** `Should-have (MVP)`
- **Acceptance Criteria (AC):**
  - [ ] Trang `/`, `/cv` và `/projects/[slug]` xuất `generateMetadata` gồm `title`, `description`, và `openGraph` image hợp lệ.
  - [ ] `/robots.txt` cấu hình `Disallow: /admin`.
  - [ ] Nếu MongoDB local chưa bật khi chạy dev/SSR, `app/error.tsx` hoặc data layer bắt lỗi an toàn và hiển thị màn hình thông báo thân thiện.
- **Prototype Note:** `N/A — Backend/Code-only`.

#### Feature 7.2: Mở rộng Giai đoạn 2 (Out-of-Scope MVP)

##### `US-21`: Form gửi tin nhắn liên hệ trực tiếp kèm Anti-Spam (Phase 2)
- **Mô tả:** As a **Client**, I want **to submit a direct project inquiry form on the portfolio and receive confirmation**, so that **I can contact the developer without opening my email client**.
- **Độ ưu tiên:** `Could-have (Phase 2)`
- **Acceptance Criteria (AC):**
  - [ ] Form gồm Name, Email, Message; gửi qua Server Action / Email provider (Resend) và lưu bản sao vào CMS `inquiries`.
  - [ ] Có validation và bảo vệ chống spam.
- **Prototype Note:** `N/A — Out of Scope MVP (Không dựng trong Prototype đợt này)`.

##### `US-22`: Trang `/projects` lọc theo Tag & Spotify Web API Custom UI (Phase 2)
- **Mô tả:** As a **Visitor**, I want **to filter all projects by Tech/AI tag and see a custom-styled Spotify player matching the Old Paper tokens**, so that **large project archives and music widgets blend 100% seamlessly**.
- **Độ ưu tiên:** `Could-have (Phase 2)`
- **Acceptance Criteria (AC):**
  - [ ] Route `/projects` cho phép filter theo `techStack` và `aiTools` khi số lượng dự án vượt quá 6–8 dự án.
  - [ ] Thay thế `spotifystats.com` SVG bằng Spotify OAuth API + custom React component dùng biến màu `--bg-surface` / `--text-primary`.
- **Prototype Note:** `N/A — Out of Scope MVP`.

---

## 3. Figma Prototype & Handoff Checklist (Cho OpenArtifact + Figma Bridge)

Trước khi chốt bàn giao Prototype từ **OpenArtifact → Figma Desktop → Code Next.js**, kiểm tra đủ các mục sau:

| Hạng mục kiểm tra | Yêu cầu bắt buộc | Trạng thái |
|---|---|---|
| **Figma Pages** | Đủ 5 pages: `00_Tokens_&_Components`, `01_Desktop_1440_Light`, `02_Desktop_1440_Dark`, `03_Mobile_390_Light`, `04_States_&_EdgeCases`. | [ ] |
| **Color Variables** | Đủ 15 Semantic Tokens (`--bg-canvas` → `--status-error`) gắn đủ 2 Modes `Light` (`#F4EDD8`) & `Dark` (`#171513`). | [ ] |
| **3 Màn hình cốt lõi** | `Screen/Home`, `Screen/ProjectDetail`, `Screen/CV` có mặt đầy đủ ở cả Desktop `1440px` (Light/Dark) và Mobile `390px` (Light). | [ ] |
| **Core CTA Order** | Hero thể hiện đúng thứ tự: `1. GitHub (Primary)` → `2. Xem CV (Secondary)` → `3. Liên hệ (Tertiary)`. | [ ] |
| **Figma Interactive Flows** | Đã nối dây Prototype cho: (1) `Light ↔ Dark Toggle`, (2) `Home → Project Detail → Home`, (3) `Home → CV`, (4) `Mobile Menu → Drawer Open/Close`, (5) `Copy Email → Toast`. | [ ] |
| **UI Edge States** | Có frame riêng cho `ProjectCard Skeleton`, `CV PDF Empty State`, `Projects Empty State`, `Spotify Error Fallback`, `404 Page`. | [ ] |
| **Auto-Layout Hygiene** | Không dùng absolute positioning sai quy chuẩn; đặt tên theo `Screen/...`, `Section/...`, `Bento/...`, `Comp/...`; Tag container bật Auto-Layout `Wrap`. | [ ] |
