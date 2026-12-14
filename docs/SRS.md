# Software Requirements Specification (SRS) — Personal Portfolio (AI-Augmented Frontend & Design Engineer)

> **Phiên bản:** 1.2 (Chuyển hạ tầng sang MongoDB Atlas + Cloudflare R2 + Vercel, bổ sung R2 File Manager trong `/admin/r2-files`)  
> **Mục đích tài liệu:** Nguồn đặc tả chuẩn hóa dùng làm đầu vào trực tiếp cho **Google Antigravity + OpenArtifact (Baoyu Design) + Figma Bridge** để dựng Prototype và triển khai bản Production với **Next.js + Tailwind CSS + Framer Motion + Payload CMS 3.0 + MongoDB Atlas + Cloudflare R2 + Vercel**.

---

## 1. Product Vision & Scope

### 1.1. Mục tiêu kinh doanh & Định vị bản thân
- **Mục tiêu chính:** Xây dựng thương hiệu cá nhân chuyên nghiệp phục vụ lộ trình **ứng tuyển thực tập / việc làm** trong lĩnh vực Software Engineering & Frontend Development, đồng thời chứng minh năng lực tạo ra sản phẩm hoàn chỉnh theo tư duy **Design Engineering**.
- **Định vị cá nhân:** **AI-Augmented Software Engineer / Frontend Developer** — kết hợp nền tảng kỹ thuật Frontend hiện đại (Next.js, TypeScript, Tailwind CSS, Motion) với các công cụ AI (LLM coding agents, AI design workflows) để tăng tốc độ hoàn thiện sản phẩm, kiểm soát chất lượng UI/UX và giải quyết bài toán thực tế hiệu quả hơn một coder thuần túy.

### 1.2. Chân dung người xem (Target Audience — Kiến trúc 2 lớp)
| Nhóm đối tượng | Vai trò | Nhu cầu chính khi truy cập | Lớp thông tin phục vụ |
|---|---|---|---|
| **Primary: Client** | Khách hàng / Đối tác xem sản phẩm | Đánh giá nhanh gu thẩm mỹ, độ chỉn chu UI, tính trực quan của sản phẩm thực tế và cách liên hệ nhanh. | Trang chủ (`/`), Bento Overview, Projects Showcase (cover preview, Live Demo), Contact Card. |
| **Secondary: Recruiter / Hiring Manager / Tech Lead** | Nhà tuyển dụng / Quản lý kỹ thuật | Kiểm chứng năng lực kỹ thuật, tư duy kiến trúc, quy trình kết hợp AI, chất lượng code trên GitHub và thông tin hồ sơ (CV). | Core CTA GitHub, trang `/projects/[slug]` (Problem → Solution, Tech/AI Stack), trang `/cv` (PDF viewer + download). |

### 1.3. Hành động chuyển đổi (Core CTA Priority)
Mọi màn hình và bố cục Hero phải tôn trọng đúng **thứ tự ưu tiên chuyển đổi** sau:
1. **Ưu tiên 1 (Primary CTA):** **Xem hồ sơ GitHub** (`https://github.com/...`) — nút nổi bật nhất (Primary Solid Burnt Terracotta).
2. **Ưu tiên 2 (Secondary CTA):** **Xem trang CV** (`/cv`) — nút phụ rõ ràng (Secondary Outline / Surface).
3. **Ưu tiên 3 (Tertiary CTA):** **Thông tin liên hệ** (`#contact` anchor hoặc Copy Email nhanh) — liên kết hành động gọn nhẹ trong Hero & Bento Contact Card.

### 1.4. Phạm vi sản phẩm: In-Scope (MVP) vs. Out-of-Scope (Phase 2)

| Hạng mục | In-Scope (MVP — Giai đoạn hiện tại) | Out-of-Scope (Phase 2 — Mở rộng sau) |
|---|---|---|
| **Màn hình công khai** | Đúng 3 tuyến: `/` (Home), `/projects/[slug]` (Project Detail), `/cv` (CV PDF Viewer) + trang `404`. | Trang `/projects` riêng có bộ lọc nâng cao; trang `/blog` hoặc `/notes`. |
| **Quản lý nội dung (CMS) & Lưu trữ** | **Payload CMS 3.0** (`/admin`) kết nối **MongoDB Atlas** + **Cloudflare R2 Bucket** (`@payloadcms/storage-s3`): chỉnh sửa Hero (kèm Ảnh đại diện & Lời nhắn cá nhân), Lộ trình công việc (`experiences`), Thông tin liên hệ/Profile, Tech & AI Stack, CRUD Projects + Gallery, Upload/Thay thế/Xóa file PDF CV và **Trang Quản lý File R2 (`/admin/r2-files`)**. | Đa ngôn ngữ (i18n VI/EN động trong CMS); phân quyền nhiều tài khoản biên tập viên; Presigned Upload trực tiếp cho file > 4.5MB. |
| **Ngôn ngữ giao diện** | **100% Tiếng Việt** cho toàn bộ nhãn điều hướng, tiêu đề, nút bấm, trạng thái UI (chỉ giữ tên riêng công nghệ như `Next.js`, `TypeScript`, `GitHub`, `CV`, `PDF`, `Spotify`). | Hỗ trợ chuyển đổi song ngữ Anh/Việt. |
| **Liên hệ (Contact)** | Hiển thị thông tin liên hệ (Email kèm Copy + Toast, GitHub, LinkedIn, Social links, trạng thái sẵn sàng nhận việc) chỉnh sửa qua CMS. | Form gửi tin nhắn trực tiếp (Contact Form + SMTP/Resend email delivery + chống spam Turnstile). |
| **Tương tác & Theme** | Dark / Light Mode Toggle (lưu `localStorage`, chống FOUC); Spotify Stats badge (`spotifystats.com`); Framer Motion micro-interactions. | Tích hợp Spotify OAuth Web API trực tiếp để tự custom giao diện player hoàn toàn bằng code. |
| **API Architecture** | Dùng **Payload Local API** trực tiếp trong Next.js Server Components; không viết CRUD API rời. | External GraphQL/Public REST API kèm rate limiting cho bên thứ 3. |

---

## 2. Information Architecture & Sitemap

### 2.1. Cây Sitemap MVP
```text
Portfolio Root
├── /                         # Home: Hero + Bento Overview + Projects Showcase
├── /projects/[slug]          # Project Detail: Case Study trực quan + Tech/AI Workflow
├── /cv                       # CV Viewer: Nhúng trực tiếp PDF từ CMS + Download/Open New Tab
├── /admin                    # Payload CMS 3.0 Admin Panel (Auth protected)
├── /admin/r2-files           # Trang Quản lý toàn bộ tệp trên Cloudflare R2 Bucket
└── /not-found (404)          # Editorial 404 Page khi slug hoặc route không hợp lệ
```

### 2.2. Danh sách Section theo từng màn hình

#### Màn hình 1: Home (`/`)
| Thứ tự | Tên Section (Figma Frame) | Mục đích & Nội dung chính | Sắp xếp trên Mobile (`390px`) |
|---|---|---|---|
| 1 | `Section/Navbar` | Logo/Brand mark (`Editorial Monogram`), Navigation links (`Dự án`, `Lộ trình`, `CV`, `Liên hệ` — link `Lộ trình` tự ẩn nếu chưa có mốc công việc), `ThemeToggle` (`Sáng`/`Tối`). | Top bar sticky: Brand bên trái, `ThemeToggle` + nút `Menu` bên phải (không ẩn ThemeToggle vào drawer). |
| 2 | `Section/Hero` | Bố cục 2 cột Desktop:<br>• **Cột trái:** Status pill (`Sẵn sàng thực tập...`), H1 định vị bản thân, Subtitle, cụm 3 Core CTAs (`1. Hồ sơ GitHub` → `2. Xem CV` → `3. Liên hệ`).<br>• **Cột phải (`Comp/HeroProfileCard`):** **Ảnh đại diện (Avatar)** + **Cụm lời nhắn cá nhân** gửi người đọc (từ CMS; phần tử nào trống tự ẩn, nếu cả 2 trống cột trái tự mở rộng 1 cột). | Stack dọc 1 cột: Badge → Profile Card (Avatar + Lời nhắn) → H1 (`32px`) → Subtitle → CTAs. |
| 3 | `Section/BentoOverview` | Lưới **Tactile Bento & OS Craft** gồm 4 module:<br>• `Bento/AboutAI`: Giới thiệu ngắn + quy trình làm việc với AI.<br>• `Bento/TechStack`: Nhóm badge Công nghệ lõi & Công cụ AI.<br>• `Bento/Spotify`: Widget Spotify Stats (`spotifystats.com`).<br>• `Bento/Contact`: Email (nút Sao chép), Social links, Địa điểm/Trạng thái. | Stack 1 cột theo thứ tự ưu tiên: `AboutAI` → `Contact` → `TechStack` → `Spotify`. |
| 4 | `Section/Timeline` | **Lộ trình công việc** (`02 // Lộ trình công việc`): Danh sách mốc kinh nghiệm/công việc theo thời gian dọc, mỗi mốc có Vai trò, Tổ chức, Mô tả ngắn và khoảng thời gian (`MM/YYYY — MM/YYYY` hoặc **`Đến nay`** nếu chưa kết thúc). **Tự động ẩn hoàn toàn section nếu CMS không có mốc `published` nào.** | Stack dọc 1 cột theo thứ tự thời gian mới nhất lên đầu. |
| 5 | `Section/Projects` | Tiêu đề mục `Dự án tiêu biểu` (kèm số lượng dự án), lưới `ProjectCard` (2 cột trên Desktop). Mỗi card có Thumbnail `16:10`, Index (`01`, `02`...), Tiêu đề, Tóm tắt 2 dòng, tối đa 4 Tech/AI tags, mũi tên `↗`. | Stack 1 cột (`1-col`), card giữ nguyên tỷ lệ ảnh `16:10`. |
| 6 | `Section/Footer` | Bản quyền, tên & năm hiện tại, quick links (`Trang chủ`, `CV`, `GitHub`), nút `Về đầu trang ↑`. | Stack dọc căn trái, padding gọn. |

#### Màn hình 2: Project Detail (`/projects/[slug]`)
| Thứ tự | Tên Section (Figma Frame) | Mục đích & Nội dung chính |
|---|---|---|
| 1 | `Section/Navbar` | Giữ nguyên component `Navbar` dùng chung. |
| 2 | `Section/ProjectHeader` | Breadcrumb (`Home / Projects / [Title]`), Title, Summary, bảng Metadata (`Role`, `Year`, `Category`), cụm nút `Live Demo ↗` (ẩn nếu không có) & `Source Code (GitHub)`. |
| 3 | `Section/ProjectHeroMedia` | Ảnh bìa độ phân giải cao (tỷ lệ `16:9` hoặc `16:10`) bo góc trong khung hairline kiểu OS window. |
| 4 | `Section/ProjectCaseStudy` | Bố cục 2 cột trên Desktop (Main `8 cols` + Sticky Meta `4 cols`):<br>• Main: `Problem / Context`, `Solution & Architecture`, `AI-Augmented Workflow` (mô tả cách dùng AI để tăng tốc/kiểm thử), `Visual Gallery`.<br>• Sidebar: `Tech Stack` badges, `AI Tools` badges, `Key Highlights`. |
| 5 | `Section/ProjectNav` | Thanh điều hướng `← Previous Project` và `Next Project →` (dạng 2 card hairline song song). |
| 6 | `Section/Footer` | Giữ nguyên component `Footer` dùng chung. |

#### Màn hình 3: CV Page (`/cv`)
| Thứ tự | Tên Section (Figma Frame) | Mục đích & Nội dung chính |
|---|---|---|
| 1 | `Section/Navbar` | Giữ nguyên component `Navbar` dùng chung (active state tại link `CV`). |
| 2 | `Section/CVHeader` | Tiêu đề trang (`Curriculum Vitae`), phụ đề từ CMS, metadata file PDF (`Tên file`, `Cập nhật lần cuối`, `Dung lượng`), cụm nút hành động: `Download PDF` (Primary) & `Mở trong tab mới ↗` (Secondary). |
| 3 | `Section/CVViewer` | Khung trình chiếu file PDF trực tiếp (`iframe`/`object` tỷ lệ dọc A4 hoặc chiều cao `min-h-[75vh]`), viền hairline `1px` đồng bộ phong cách Swiss Editorial. Có UI riêng cho Mobile fallback và Empty State khi CMS chưa có file PDF. |
| 4 | `Section/Footer` | Giữ nguyên component `Footer` dùng chung. |

### 2.3. Luồng điều hướng chính (User Flows)

```mermaid
flowchart LR
    U["Client / Recruiter"] --> Home["/ (Home)"]
    Home -->|"1. Click GitHub CTA"| GH["External: GitHub Profile"]
    Home -->|"2. Click Xem CV"| CV["/cv (PDF Viewer)"]
    CV -->|"Tải về / Mở tab mới"| PDF["File PDF từ CMS"]
    Home -->|"3. Click Liên hệ / Copy Email"| Contact["#contact + Toast Copied"]
    Home -->|"Click Project Card"| Detail["/projects/[slug]"]
    Detail -->|"Live Demo / GitHub"| ExtProj["Demo / Repo"]
    Detail -->|"Next / Prev"| Detail
    Home -->|"Toggle Theme"| Theme["Light (Old Paper) <-> Dark (Charcoal)"]
    Admin["Portfolio Owner"] -->|"Login"| CMS["/admin (Payload CMS 3.0)"]
    CMS -->|"Edit Hero / Contact / Projects / Upload or Delete PDF"| DB[("MongoDB Local")]
    DB -->|"Payload Hook: revalidatePath"| Home
```

---

## 3. Functional Requirements (FR)

### `FR-01`: Top Navigation Bar & Mobile Drawer
- **Mô tả:** Thanh điều hướng cố định trên đầu trang (`sticky top-0 z-40`), nền có độ mờ nhẹ (`backdrop-blur-md`) kết hợp viền dưới hairline `1px`.
- **Thành phần:** Logo/Brand quay về `/`; 3 link điều hướng (`Projects` → `/#projects`, `CV` → `/cv`, `Contact` → `/#contact`); nút `ThemeToggle` (`Light`/`Dark`).
- **Hành vi Mobile (`< 768px`):** Ẩn các link text, giữ nguyên Brand bên trái và cụm `[ThemeToggle] + [Menu Button]` bên phải. Bấm `Menu Button` mở `MobileDrawer` (sheet trượt hoặc overlay toàn màn hình) có nút đóng `X`, phím `Esc` và click link tự động đóng drawer.

| UI State | Biểu hiện trên Desktop & Mobile |
|---|---|
| `Default` | Hiển thị nền canvas bán trong suốt, viền dưới hairline, link active có dấu chấm nhấn màu `Accent Primary` hoặc gạch chân mảnh. |
| `Hover / Focus` | Link chuyển màu `Text Primary`, hiện focus ring `2px` màu `Accent Primary` khi duyệt bằng phím `Tab`. |
| `Active` | Route `/cv` highlight mục `CV`; khi mở Mobile Drawer, nút Menu đổi icon sang `Close (X)` và khóa cuộn nền (`overflow-hidden`). |
| `Loading / Empty / Error` | Không phụ thuộc dữ liệu bất đồng bộ phức tạp; nếu Brand title từ CMS lỗi, fallback sang tên mặc định tĩnh trong cấu hình. |

---

### `FR-02`: Hero Section (CMS-Driven, Avatar & Lời nhắn cá nhân)
- **Mô tả:** Khu vực giới thiệu đầu trang (`/`), toàn bộ nội dung chữ, ảnh đại diện, lời nhắn và link cấu hình được từ Global `hero` & `site-settings` trong Payload CMS.
- **Thành phần:**
  1. `Availability Badge`: Trạng thái ngắn (ví dụ: `● Sẵn sàng thực tập · Frontend & Ứng dụng AI`).
  2. `Headline (H1)`: Câu định vị giá trị bằng tiếng Việt rõ ràng.
  3. `Subheadline`: 1–2 câu mô tả cách kết hợp Frontend engineering và AI tools.
  4. `Core CTA Group`: Bắt buộc đúng thứ tự trái → phải:
     - **Button 1 (Primary):** `Hồ sơ GitHub ↗` (mở tab mới `target="_blank" rel="noopener noreferrer"`).
     - **Button 2 (Secondary):** `Xem CV` (Next `<Link href="/cv">`).
     - **Button 3 (Tertiary Ghost/Link):** `Thông tin liên hệ ↓` (scroll mượt tới `#contact`).
  5. **`Comp/HeroProfileCard` (Cột phải Desktop / Phía trên hoặc dưới CTA trên Mobile):**
     - **Ảnh đại diện (`avatar`):** Khung ảnh chân dung bo góc chuẩn Tactile OS (`1:1` hoặc `4:5`), viền hairline `1px`.
     - **Cụm lời nhắn cá nhân (`personalNoteTitle` + `personalNote`):** Khối ghi chú ngắn kiểu Editorial gửi trực tiếp cho người đọc (Client / Nhà tuyển dụng).
     - **Quy tắc tự ẩn:** Nếu thiếu `avatar` → ẩn khung ảnh, chỉ hiển thị cụm lời nhắn; nếu thiếu `personalNote` → chỉ hiển thị ảnh đại diện; nếu **cả `avatar` và `personalNote` đều trống** → ẩn hoàn toàn cột phải, cột trái tự mở rộng gọn gàng không để khoảng trắng dư.

| UI State | Biểu hiện |
|---|---|
| `Default` | Bố cục 2 cột cân đối trên Desktop (Cột trái nội dung chính + CTAs 1-2-3; Cột phải Profile Card gồm Avatar + Lời nhắn). |
| `Hover / Focus` | Primary button đổi sang `--accent-primary-hover`, dịch nhẹ icon `↗`; Secondary button đổi nền sang `--bg-subtle`. |
| `Active` | Button thu nhỏ nhẹ `scale(0.98)` khi nhấn. |
| `Loading` | Hiển thị Skeleton khối chữ + 3 khối button + khung Avatar (chỉ kích hoạt nếu render streaming/client fallback). |
| `Empty` | **Tự động ẩn hoàn toàn** `availabilityText`, `avatar`, `personalNote` hoặc toàn bộ `Comp/HeroProfileCard` khi không có dữ liệu trong CMS; không render khung trống. |
| `Error` | Nếu không đọc được CMS Global, hiển thị thông báo fallback gọn; nếu ảnh `avatar` lỗi tải, ẩn ảnh hoặc hiển thị fallback monogram sạch sẽ. |

---

### `FR-03`: Tactile Bento Overview Grid (Bao gồm Spotify Stats & Contact Info)
- **Mô tả:** Grid 4 module dạng Bento Card theo ngôn ngữ **OS Craft** (mỗi card có thanh header nhỏ chứa label monospace + chấm trạng thái/icon, viền hairline `1px`, bo góc `12px`).
- **Chi tiết 4 Module:**
  1. **Module 1 — `About & AI Workflow` (`col-span-7` Desktop):** Tóm tắt nền tảng kỹ thuật và 3 bước workflow sử dụng AI (Design/Spec → AI-assisted Implementation → Review & Refine).
  2. **Module 2 — `Tech & AI Stack` (`col-span-5` Desktop):** Nhóm danh sách kỹ năng thành 2 cụm badge (`Core Stack` và `AI Toolchain`), quản lý qua CMS.
  3. **Module 3 — `Spotify Stats Widget` (`col-span-5` Desktop):**
     - Nguồn dữ liệu: Ảnh SVG từ SpotifyStats theo `spotifyBadgeId` cấu hình trong CMS (mặc định: `c15237fc5206d23f570839d492859976a55763bb`).
     - **Sửa lỗi đường dẫn:** Code thật phải dùng **URL tuyệt đối** thay vì relative path:
       - Link: `https://spotifystats.com/badge/${spotifyBadgeId}/open` (`target="_blank" rel="noopener noreferrer"`)
       - Ảnh SVG: `https://spotifystats.com/badge/${spotifyBadgeId}.svg`
       - Ghi nhận attribution nhỏ gọn `via spotifystats.com` theo yêu cầu widget.
     - **Responsive & Thẩm mỹ:** Ảnh dùng `w-full max-w-[480px] h-auto rounded-lg`, bọc trong Bento Card để không bị tràn chiều ngang trên màn hình `390px`.
  4. **Module 4 — `Contact & Availability` (`col-span-7` Desktop, `id="contact"`):**
     - Hiển thị thông tin liên hệ quản lý qua CMS: **Email** (kèm nút `Copy Email` thuộc `FR-08` và link `mailto:`), **GitHub**, **LinkedIn** (hoặc các social link trong CMS), **Địa điểm / Hình thức làm việc** (ví dụ: `Ho Chi Minh City · Onsite / Remote`).
     - **Tuyệt đối không có Contact Form gửi tin nhắn** trong phạm vi MVP.

| UI State | Biểu hiện |
|---|---|
| `Default` | Bento Grid 12 cột trên Desktop (2 hàng đối xứng `7+5` và `5+7`), 1 cột trên Mobile. |
| `Hover / Focus` | Card có link (Spotify, Social links) đổi màu viền sang `--border-strong` và hiện focus ring khi tab vào. |
| `Active` | Nút Copy Email / Social pill có phản hồi nhấn `scale(0.98)`. |
| `Loading` | Spotify Widget hiển thị Skeleton khung tỷ lệ `480:104` cho đến khi ảnh SVG tải xong (`onLoad`). |
| `Empty` | Nếu `spotifyBadgeId` bị xóa trống trong CMS, hiển thị card trạng thái *"Chưa cấu hình Spotify Stats"* hoặc ẩn module theo flag CMS. Nếu 1 social link bỏ trống, ẩn pill đó. |
| `Error` | Nếu ảnh từ `spotifystats.com` lỗi mạng hoặc timeout (`onError`), thay thế bằng UI fallback sạch sẽ: *"Spotify Stats hiện không khả dụng"* + link mở trực tiếp `spotifystats.com`. |

---

### `FR-04`: Projects Showcase Grid trên Trang Chủ
- **Mô tả:** Hiển thị danh sách các dự án từ Payload Collection `projects` có `status === 'published'`, sắp xếp theo `featured` (ưu tiên lên đầu) rồi đến `sortOrder` tăng dần và `createdAt` giảm dần.
- **Cấu trúc mỗi `ProjectCard`:**
  - Header bar nhỏ kiểu OS Craft: Số thứ tự (`01`, `02`...) + Năm (`2026`) + Badge `Featured` (nếu có).
  - Thumbnail (`aspect-[16/10]`, `object-cover`, bo góc trong khung).
  - Title (H3) + 1–2 dòng Summary (clamp tối đa 2 dòng).
  - Danh sách Tag (hiển thị tối đa **4 tag** đầu tiên; nếu còn dư hiển thị `+N`).
  - Footer của Card: Hint `Xem chi tiết ↗`. Toàn bộ card là một vùng click dẫn tới `/projects/[slug]`.

| UI State | Biểu hiện |
|---|---|
| `Default` | Grid 2 cột trên Desktop (`gap-4` / `16px`), 1 cột trên Mobile. |
| `Hover / Focus` | Viền card chuyển `--border-strong`, ảnh thumbnail zoom nhẹ `scale(1.02)`, icon `↗` trượt chéo `2px` mượt mà. |
| `Active` | Card phản hồi nhấn nhẹ trước khi chuyển route `/projects/[slug]`. |
| `Loading` | Hiển thị 4 Skeleton Cards đồng bộ kích thước `aspect-[16/10]` + text bars. |
| `Empty` | Nếu chưa có dự án nào ở trạng thái `published`, hiển thị `EmptyState` phong cách Editorial: *"Chưa có dự án nào được xuất bản. Vui lòng thêm dự án trong Payload CMS (`/admin`)."* (kèm link tới `/admin` nếu phù hợp hoặc chỉ thông báo gọn cho khách). |
| `Error` | Nếu ảnh cover của 1 dự án bị lỗi tải, hiển thị placeholder SVG họa tiết giấy/lưới Swiss thay vì icon ảnh vỡ của trình duyệt. |

---

### `FR-05`: Project Detail Page (`/projects/[slug]`)
- **Mô tả:** Trang chi tiết từng dự án được render phía server (SSR/ISR) qua Payload Local API theo `slug`.
- **Chức năng:**
  - Truy vấn bản ghi `projects` theo `slug` với điều kiện `status === 'published'`.
  - Hiển thị đầy đủ: Breadcrumb quay về Home, Title, Summary, Metadata (`Role`, `Year`), nút `Live Demo ↗` (chỉ render nếu `liveUrl` hợp lệ) và nút `GitHub Repo ↗` (chỉ render nếu `githubUrl` hợp lệ).
  - Hiển thị Ảnh bìa lớn (`coverImage`), các phần nội dung Case Study (`Problem`, `Solution`, `AI Workflow Note`), toàn bộ `Tech Stack` & `AI Tools`, và `Gallery` ảnh bổ sung (nếu có).
  - Hiển thị thanh điều hướng cuối trang: `Previous Project` & `Next Project` theo danh sách đã publish.

| UI State | Biểu hiện |
|---|---|
| `Default` | Bố cục đọc chuẩn Swiss Editorial (độ rộng cột văn bản tối đa `68ch` để dễ đọc), sidebar metadata sticky trên Desktop. |
| `Hover / Focus` | Các nút `Live Demo`, `GitHub Repo`, `Prev/Next Project` card có hover/focus state rõ ràng. |
| `Active` | Click ảnh trong Gallery (nếu hỗ trợ zoom) hoặc click chuyển dự án kế tiếp. |
| `Loading` | Next.js `loading.tsx` hiển thị skeleton cho Header + Hero Media + 2 cột Case Study. |
| `Empty` | Nếu dự án không có `liveUrl`, `gallery`, hoặc `aiWorkflowNote`, ẩn các block tương ứng để giữ bố cục sạch sẽ, không render khung rỗng. |
| `Error` | Nếu `slug` không tồn tại hoặc đang ở trạng thái `draft`, gọi `notFound()` của Next.js để trả HTTP `404` và hiển thị trang `404` tùy chỉnh (`FR-10`). |

---

### `FR-06`: CV Page (`/cv`) & Quản lý file PDF qua CMS
- **Mô tả:** Cho phép người xem xem trực tiếp file PDF CV trên web, tải xuống hoặc mở tab mới; đồng thời cho phép chủ sở hữu **Upload mới / Thay thế / Xóa** file PDF trực tiếp trong Payload CMS (`/admin`).
- **Luồng hiển thị trên `/cv`:**
  1. Server Component đọc Global `cv` từ Payload Local API (populate relation `pdfDocument` từ Collection `documents`).
  2. **Header Action Bar:** Hiển thị Tiêu đề (`Curriculum Vitae`), tên file gốc (`filename`), dung lượng (ví dụ `420 KB`), ngày cập nhật (`updatedAt`), nút `Download PDF` (thuộc tính `download`) và nút `Mở toàn màn hình ↗` (`target="_blank"`).
  3. **Trình xem PDF trực tiếp (Desktop & Tablet):** Render `<iframe src={`${pdfUrl}#view=FitH&toolbar=1`} title="CV Preview" />` bên trong khung giấy có viền hairline `1px` và chiều cao tối thiểu `78vh` (hoặc `840px` trên Desktop).
  4. **Tối ưu Mobile (`< 768px`):** Vì nhiều trình duyệt Mobile (iOS Safari, Chrome Android) chỉ hiển thị trang đầu của PDF trong `<iframe>` hoặc bắt tải về, trên Mobile hiển thị thêm **Card tóm tắt PDF nổi bật** (Icon PDF + Tên file + Dung lượng + 2 nút lớn `Mở PDF toàn màn hình` và `Tải file PDF`) phía trên hoặc thay thế iframe nếu trình duyệt không hỗ trợ inline PDF.
- **Luồng quản trị trong CMS (`/admin`):**
  - Trong Global `CV`, trường `pdfDocument` liên kết tới Collection `documents` (chỉ chấp nhận `mimeType: ['application/pdf']`, giới hạn kích thước `<= 10MB`).
  - Chủ portfolio có thể: **Upload file mới**, **Chọn/Thay thế** file PDF khác, hoặc **Xóa liên kết / Xóa hẳn file PDF** trong Collection `documents`. Khi xóa hoặc thay đổi, hook tự revalidate trang `/cv`.

| UI State | Biểu hiện |
|---|---|
| `Default` | Thanh công cụ phía trên rõ ràng, khung PDF hiển thị sắc nét trang CV bên dưới. |
| `Hover / Focus` | Nút `Download PDF` và `Mở tab mới` đổi sắc độ và hiện focus ring rõ ràng. |
| `Active` | Bấm `Download PDF` kích hoạt tải file với tên gốc; bấm `Mở tab mới` mở viewer gốc của trình duyệt. |
| `Loading` | Hiển thị Skeleton khung tài liệu A4 (`aspect-[1/1.414]` hoặc `h-[78vh]`) kèm badge `Đang tải tài liệu PDF...`. |
| `Empty` | Khi `pdfDocument === null` (chủ web vừa xóa PDF trong CMS hoặc chưa upload): Ẩn khung iframe & nút Download, hiển thị `EmptyState` rõ ràng: *"CV hiện đang được cập nhật. Bạn vui lòng quay lại sau hoặc liên hệ trực tiếp qua Email / GitHub."* kèm nút quay về Home & mở Contact. |
| `Error` | Nếu file PDF bị hỏng đường dẫn / lỗi tải trên trình duyệt, giữ nguyên 2 nút fallback `Tải PDF trực tiếp` và `Mở trong tab mới` để người dùng vẫn lấy được file. |

---

### `FR-07`: Dark / Light Mode Toggle
- **Mô tả:** Cho phép người dùng chuyển đổi tức thời giữa **Light Mode (Old Paper)** và **Dark Mode (Warm Charcoal)**.
- **Quy tắc kỹ thuật:**
  - **Mặc định lần đầu:** `Light` (Old Paper) để đảm bảo đúng Visual Key chủ đạo ngay khi vào trang; hoặc ưu tiên lựa chọn đã lưu trong `localStorage` (`portfolio-theme`).
  - **Chống nhấp nháy (Zero-FOUC):** Chèn script inline nhẹ trong `<head>` của `RootLayout` để đọc `localStorage` và gắn class `.dark` lên `<html>` trước khi trình duyệt paint.
  - **Cơ chế CSS:** Toàn bộ màu sắc dùng CSS Custom Properties (Semantic Tokens) thay đổi theo `:root` và `.dark`.

| UI State | Biểu hiện |
|---|---|
| `Default (Light)` | Hiển thị icon Mặt trăng (hoặc nhãn `DARK` / Sun-Moon switch kiểu OS Craft) trên nền giấy sáng `#F4EDD8`. |
| `Default (Dark)` | Hiển thị icon Mặt trời trên nền Warm Charcoal `#171513`, chữ `#EFE7D3`. |
| `Hover / Focus` | Nút toggle đổi nền `--bg-subtle`, hiển thị tooltip/aria-label (`Chuyển sang Dark Mode` / `Chuyển sang Light Mode`). |
| `Active` | Chuyển đổi màu nền/viền/chữ mượt mà (`transition-colors duration-200`). |
| `Loading / Empty / Error` | Dùng `suppressHydrationWarning` trên `<html>` và render icon trung tính trong lúc mount để không gây React hydration mismatch. |

---

### `FR-08`: Copy Email to Clipboard & Toast Feedback
- **Mô tả:** Nằm trong Bento `Contact Card` (và tùy chọn tại CTA Liên hệ) giúp Client/Recruiter sao chép địa chỉ email chỉ bằng 1 click mà không bắt buộc phải mở app mail mặc định.
- **Hành vi:**
  1. Click nút `Copy Email` → gọi `navigator.clipboard.writeText(email)`.
  2. Nếu trình duyệt không hỗ trợ Clipboard API (ví dụ ngữ cảnh HTTP không an toàn), fallback dùng `document.execCommand('copy')` trên textarea ẩn hoặc mở `mailto:`.
  3. Hiển thị trạng thái xác nhận ngay trên nút (`Copied ✓` trong `2000ms`) và bật `Toast` ở góc dưới bên phải màn hình (`Đã sao chép email: ...`).

| UI State | Biểu hiện |
|---|---|
| `Default` | Nút hiển thị icon Copy + địa chỉ email (ví dụ `hello@domain.com`). |
| `Hover / Focus` | Viền nút chuyển `--border-strong`, hiện gợi ý `Sao chép email`. |
| `Active (Success)` | Icon chuyển thành dấu tích xanh `--accent-secondary` trong 2 giây; Toast xuất hiện và tự ẩn sau 3 giây (có nút đóng `X`). |
| `Empty` | Nếu chưa cấu hình Email trong CMS, ẩn nút Copy Email. |
| `Error` | Nếu trình duyệt từ chối quyền Clipboard, Toast báo: *"Không thể tự động sao chép, vui lòng copy thủ công hoặc bấm gửi mail."* |

---

### `FR-09`: Payload CMS 3.0 Admin (`/admin`), MongoDB Atlas & Cloudflare R2
- **Mô tả:** Hệ thống quản trị nội dung tích hợp thẳng vào Next.js App Router tại route `/admin`, kết nối cố định tới cơ sở dữ liệu trên **MongoDB Atlas** (`DATABASE_URI`) và lưu trữ file upload (`media`, `documents`) trên **Cloudflare R2 Bucket** thông qua `@payloadcms/storage-s3`.
- **Quyền truy cập & Chức năng:**
  - Bảo vệ bởi Payload Authentication (Collection `users`). Chỉ chủ sở hữu / tài khoản được cấp quyền mới được truy cập `/admin` và `/admin/r2-files`.
  - Chủ sở hữu tạo tài khoản quản trị đầu tiên bằng lệnh `npm run admin:bootstrap` trên máy có quyền truy cập MongoDB. Quản trị viên đã đăng nhập cấp các tài khoản tiếp theo.
  - Quản lý **3 Globals** (`hero`, `site-settings`, `cv`) và **6 Collections** (`users`, `projects`, `experiences`, `media`, `documents`, `r2-file-meta`).
  - **Không viết REST CRUD API thủ công cho dữ liệu công khai:** Frontend sử dụng `getPayload({ config })` (Payload **Local API**) trực tiếp trong Server Components.
  - **Tương thích ngược & Seed an toàn:** Mọi cập nhật schema CMS chỉ bổ sung trường optional hoặc có `defaultValue`; không drop/reset DB khi khởi động app; script seed chỉ chạy thủ công và hoạt động theo cơ chế idempotent (chỉ chèn khi trống).
  - **Cập nhật tức thì (ISR / On-Demand Revalidation):** Gắn hook `afterChange` và `afterDelete` trên tất cả Globals/Collections để tự động gọi `revalidatePath('/')`, `revalidatePath('/cv')`, và `revalidatePath('/projects/[slug]')` ngay sau khi bấm Save hoặc Delete trong `/admin`.

---

### `FR-12`: Trang Quản lý Tệp Cloudflare R2 (`/admin/r2-files`)
- **Mô tả:** Trang chức năng tích hợp trực tiếp vào thanh điều hướng của Payload CMS Admin (chỉ tài khoản đã đăng nhập mới truy cập được) giúp quản trị toàn bộ tệp hiện có trên Cloudflare R2 Bucket.
- **Các chức năng bắt buộc:**
  1. **Liệt kê & Mở tệp công khai:** Gọi `ListObjectsV2Command` (`@aws-sdk/client-s3`) lấy danh sách object thật trên R2 (`Key`, `LastModified`, `Size`, `PublicUrl`), ghép với Collection `r2-file-meta` trên MongoDB Atlas theo khóa duy nhất `r2Key` để lấy mô tả tiếng Việt. Click vào tên tệp → mở tab mới tới liên kết công khai trên R2.
  2. **Tìm kiếm, Lọc & Sắp xếp:**
     - Ô tìm kiếm theo tên tệp (`Key`, không phân biệt hoa thường).
     - Bộ lọc khoảng ngày/giờ upload (theo `LastModified` lấy từ R2).
     - Sắp xếp theo bảng chữ cái (`A → Z`, `Z → A`) hoặc `Mới nhất trước`.
  3. **Hành động từng dòng tệp (Responsive):**
     - **Desktop (`>= 768px`):** Hiển thị các nút thao tác ngang hàng với từng tệp: `Xem thông tin`, `Đổi tên`, `Xóa tệp`.
     - **Mobile / màn hình nhỏ (`< 768px`):** Gom gọn các hành động vào một nút menu tùy chọn (`⋯`) cạnh mỗi tệp.
  4. **Modal / Panel Xem & Sửa thông tin tệp:**
     - **Tên tệp:** Hiển thị và cho phép chỉnh sửa trực tiếp ngay trong modal.
     - **Thời gian upload:** Lấy trực tiếp từ thuộc tính `LastModified` của R2 Bucket (chỉ đọc).
     - **Mô tả tệp:** Cho phép nhập/sửa tiếng Việt có dấu hoặc **để trống**, lưu trong `r2-file-meta` trên MongoDB Atlas theo `r2Key`.
     - **Liên kết công khai R2:** Chỉ xem (read-only), kèm nút sao chép URL & mở tab mới.
  5. **Luồng Đổi tên tệp an toàn (4 bước — Không mất mô tả & Không bản ghi mồ côi):**
     - *Bước 1 (`HeadObject`):* Kiểm tra tên mới (`newKey`) chưa tồn tại trên R2 để tránh ghi đè nhầm.
     - *Bước 2 (`CopyObject`):* Sao chép `oldKey → newKey` trên R2.
     - *Bước 3 (Cập nhật trực tiếp MongoDB Atlas giữ nguyên `_id`):* Cập nhật `r2Key: oldKey → newKey` ngay trên document hiện có trong `r2-file-meta` (giữ nguyên 100% mô tả, không tạo record mới) và đồng bộ `filename`/`url` nếu tệp thuộc `media` hoặc `documents`. Nếu cập nhật DB lỗi → **Rollback** bằng `DeleteObject(newKey)` trên R2.
     - *Bước 4 (`DeleteObject`):* Chỉ xóa `oldKey` trên R2 sau khi bước 3 thành công.
  6. **Xóa tệp khỏi Bucket R2:** Hiện hộp thoại xác nhận; nếu xóa thành công thì gọi `DeleteObject(key)` trên R2 và xóa luôn document tương ứng trong `r2-file-meta` (và thông báo nếu tệp đang được gắn vào Hero/Project/CV).

| UI State | Biểu hiện trên `/admin/r2-files` |
|---|---|
| `Default` | Bảng/danh sách tệp rõ ràng với thanh tìm kiếm, bộ lọc ngày/giờ và nút sắp xếp A–Z. |
| `Hover / Focus` | Dòng tệp, liên kết mở tab mới và nút thao tác/menu `⋯` nổi bật rõ ràng. |
| `Loading` | Hiển thị Skeleton danh sách khi gọi R2 `ListObjectsV2` hoặc trạng thái đang xử lý khi đổi tên/xóa. |
| `Empty` | Hiển thị thông báo gọn khi bucket chưa có tệp nào hoặc không khớp từ khóa/bộ lọc ngày giờ. |
| `Error` | Nếu thiếu biến môi trường R2, R2 lỗi kết nối, hoặc đổi tên bị trùng → hiển thị banner/toast lỗi tiếng Việt rõ nguyên nhân. |

---

### `FR-10`: Error Boundary, 404 Editorial Page & Graceful Degradation
- **Mô tả:** Đảm bảo ứng dụng không bao giờ trắng trang khi gặp đường dẫn sai hoặc khi MongoDB local chưa khởi động trong môi trường dev/runtime.
- **Hành vi:**
  - `app/not-found.tsx`: Trang 404 theo phong cách Swiss Editorial (`404 — Không tìm thấy trang`), giữ nguyên Navbar/Footer và nút lớn `Quay về Trang chủ` + `Xem CV`.
  - `app/error.tsx` & Try-Catch tại lớp Data Fetching: Nếu mất kết nối MongoDB local, ghi log lỗi server và trả về giao diện thông báo bảo trì nhẹ nhàng (hoặc fallback message rõ ràng) thay vì crash app.

---

### `FR-11`: Section Lộ trình công việc (`Section/Timeline`) & Quy tắc Ẩn Tự Động (`Empty = Hidden`)
- **Mô tả:** Hiển thị lộ trình học tập / công việc / thực tập từ Payload Collection `experiences` (`status === 'published'`), sắp xếp theo `sortOrder` tăng dần (hoặc `startDate` mới nhất lên đầu).
- **Cấu trúc mỗi `Comp/TimelineItem`:**
  - **Khoảng thời gian:** Định dạng `MM/YYYY — MM/YYYY` (hoặc `MM/YYYY`). Nếu `isCurrent === true` hoặc bỏ trống `endDate` → hiển thị **`MM/YYYY — Đến nay`** kèm badge/dot nhấn màu `--accent-secondary`.
  - **Nội dung chính:** Vai trò / Chức danh (`role`), Tên tổ chức / Công ty (`organization`), Mô tả ngắn công việc (`description` — tự ẩn nếu trống).
- **Quy tắc Ẩn Tự Động (`Empty = Hidden` — Áp dụng toàn trang):**
  - Nếu truy vấn `experiences` có `0` bản ghi `published` → **ẩn hoàn toàn cả `Section/Timeline`** (không hiển thị tiêu đề `"Lộ trình công việc"`, không hiển thị đường kẻ hay khoảng trống bên dưới) và tự ẩn link `"Lộ trình"` trên Navbar.
  - Nguyên tắc tương tự áp dụng cho các khối dữ liệu tùy chọn: `avatar`, `personalNote`, `availabilityText`, `spotifyBadgeId`, `aiWorkflowNote`, `gallery`, `liveUrl`, `githubUrl`. (Riêng `Section/Projects` và `/cv` vẫn giữ `EmptyState` rõ ràng ở mức trang/mục chính nếu chưa có dự án hoặc CV vừa bị xóa để người xem không hiểu nhầm trang bị lỗi).

| UI State | Biểu hiện |
|---|---|
| `Default` | Hiển thị trục thời gian dọc hairline `1px`, mốc đang làm có chấm tròn & nhãn **`Đến nay`** màu `--accent-secondary`. |
| `Hover / Focus` | Card mốc công việc chuyển viền sang `--border-strong`. |
| `Loading` | Hiển thị 2–3 dòng Skeleton mốc thời gian trong lúc streaming. |
| `Empty` | **Ẩn hoàn toàn 100%** cả Section và tiêu đề `"Lộ trình công việc"` khi danh sách trống (`experiences.length === 0`). |
| `Error` | Nếu lỗi đọc Collection `experiences`, ẩn section an toàn thay vì crash trang chủ. |

---

## 4. Visual Key & Design System Spec (Tối ưu cho OpenArtifact & Figma Bridge)

### 4.1. Định hướng thẩm mỹ: *Swiss Editorial & Tech × Tactile Bento & OS Craft*
- **Swiss Editorial & Tech:** Cấu trúc lưới nghiêm ngặt, phân cấp typographic rõ nét, khoảng thở rộng, dùng chỉ mục số monospace (`01`, `02`), đường kẻ mảnh (`hairline 1px`) phân tách nội dung như trang báo/ấn phẩm in kỹ thuật.
- **Tactile Bento & OS Craft:** Các khối thông tin đóng khung như module hệ điều hành cổ điển (tiêu đề module nằm ở top bar nhỏ, nút bấm có độ nảy xúc giác, bo góc vừa phải `12px`, ưu tiên **Border-First Elevation** thay vì đổ bóng nặng).

### 4.2. Semantic Color Tokens (Old Paper + Mực in + 2 Màu phối)

> **Quy tắc phối màu:** Tông nền **Vàng pastel ấm (Old Paper)** làm chủ đạo ở Light Mode và **Warm Charcoal** ở Dark Mode; kết hợp **đúng 2 màu nhấn** là **Burnt Terracotta** (năng lượng, hành động chính) và **Deep Forest / Sage** (công nghệ, AI status, xác nhận).

| Token Name (CSS Var / Figma Variable) | Light Mode (`Old Paper`) | Dark Mode (`Warm Charcoal`) | Mục đích sử dụng |
|---|---|---|---|
| `--bg-canvas` | `#F4EDD8` | `#171513` | Màu nền chính toàn trang (vàng giấy cổ ấm / than ấm) |
| `--bg-surface` | `#FAF6EA` | `#211E1B` | Nền các Bento Card & Project Card |
| `--bg-surface-elevated` | `#FFFDF6` | `#2A2622` | Nền nút secondary, popover, Toast, OS header bar |
| `--bg-subtle` | `#EAE1C6` | `#2E2A25` | Nền Tag/Badge trung tính, hover state cho surface |
| `--text-primary` | `#1C1917` | `#EFE7D3` | Tiêu đề, nội dung chính (mực in đậm / giấy sáng) |
| `--text-secondary` | `#575148` | `#B5AC9B` | Đoạn mô tả, subtitle, body secondary |
| `--text-muted` | `#7C7468` | `#857D70` | Metadata monospace, năm, số thứ tự, caption |
| `--border-hairline` | `#DDD3B8` | `#35302A` | Viền `1px` mặc định cho mọi Card, Navbar, Divider |
| `--border-strong` | `#BCAE8E` | `#4E473E` | Viền khi hover/active card hoặc input |
| `--accent-primary` | `#C44D2D` | `#E26D4C` | **Màu phối 1 (Burnt Terracotta):** Primary CTA (GitHub, Download), active indicator |
| `--accent-primary-hover` | `#A83E21` | `#EE8264` | Trạng thái Hover của Primary CTA |
| `--accent-primary-fg` | `#FFFDF6` | `#171513` | Màu chữ trên nền `--accent-primary` (đạt tương phản AA) |
| `--accent-secondary` | `#2D5A45` | `#5BA382` | **Màu phối 2 (Deep Forest / Sage):** AI status dot, Copy success, Tech/AI highlights |
| `--accent-secondary-soft` | `#E1ECE5` | `#1E332A` | Nền badge trạng thái `Open to work` / AI Tool tag |
| `--status-error` | `#B42318` | `#F97066` | Thông báo lỗi (404, upload lỗi, Spotify fallback) |

### 4.3. Typography Scale & Ngôn ngữ (100% Tiếng Việt)
- **Ngôn ngữ hiển thị:** Toàn bộ giao diện (Navbar, Hero, Lời nhắn, Bento Headers, Lộ trình công việc, Dự án, Trang CV, Footer, Toast, Empty/Error State) sử dụng **100% Tiếng Việt**, chỉ giữ nguyên thuật ngữ/tên riêng công nghệ phổ thông (`Next.js`, `TypeScript`, `Tailwind CSS`, `Framer Motion`, `Payload CMS`, `MongoDB`, `GitHub`, `LinkedIn`, `Spotify`, `CV`, `PDF`).
- **Bộ font chính (hỗ trợ đầy đủ bộ dấu tiếng Việt qua Google Fonts `subsets: ['latin', 'vietnamese']`):**
  - **Display & Headings (`--font-display`):** `Plus Jakarta Sans` (Weights: `600`, `700`). *Phương án dự phòng nếu phát hiện lệch dấu tiếng Việt ở font weight đặc thù:* **`Be Vietnam Pro`** (cùng phong cách Swiss Neo-Grotesk hiện đại, tối ưu riêng cho dấu tiếng Việt).
  - **Body Text (`--font-sans`):** `Inter` (Weights: `400`, `500`, `600`).
  - **Metadata / Index / Code Tags (`--font-mono`):** `JetBrains Mono` (Weights: `400`, `500`).

| Token | Desktop Size / Line-Height | Mobile Size / Line-Height | Weight | Letter Spacing | Ứng dụng |
|---|---|---|---|---|---|
| `text-display` | `48px` / `1.12` | `32px` / `1.18` | `700` | `-0.025em` | Hero H1, Project Detail H1 |
| `text-h2` | `30px` / `1.22` | `24px` / `1.25` | `700` | `-0.02em` | Section Headings (`Selected Works`, `CV`) |
| `text-h3` | `20px` / `1.3` | `18px` / `1.35` | `600` | `-0.01em` | Project Card Title, Bento Title |
| `text-body-lg` | `18px` / `1.6` | `16px` / `1.6` | `400` | `0em` | Hero Subtitle, Case Study Intro |
| `text-body` | `15px` / `1.6` | `15px` / `1.6` | `400` | `0em` | Nội dung mô tả, Project Case Study |
| `text-mono-sm` | `13px` / `1.4` | `12px` / `1.4` | `500` | `0.02em` | Tags, OS Card Header label, Metadata, Breadcrumb |
| `text-mono-xs` | `11px` / `1.3` | `11px` / `1.3` | `500` | `0.04em` | Index (`01`), Uppercase section eyebrow, Attribution |

### 4.4. Spacing System, Border Radius & Elevation
- **Spacing Scale (Base `4px`):** `4px` (`1`), `8px` (`2`), `12px` (`3`), `16px` (`4`), `24px` (`6`), `32px` (`8`), `48px` (`12`), `64px` (`16`).
- **Section Vertical Gap:** `64px` (Desktop) / `40px` (Mobile).
- **Card Padding:** `24px` (Desktop) / `16px` (Mobile).
- **Grid Gap:** `16px` (đồng nhất cho Bento Grid và Project Grid).
- **Border Radius:**
  - `radius-sm`: `6px` (Tags, Badges, Buttons)
  - `radius-md`: `12px` (Bento Cards, Project Cards, PDF Frame)
  - `radius-lg`: `16px` (Hero Media Container, Mobile Drawer)
  - `radius-full`: `9999px` (Status Pills, Theme Toggle, Social Pills)
- **Elevation (Border-First):** Không dùng drop shadow mờ nặng. Dùng viền `1px solid var(--border-hairline)`. Khi hover hoặc Tactile button nhấn nổi, có thể dùng hard micro-shadow nhẹ `0 2px 0 var(--border-hairline)` để tạo cảm giác Tactile / Paper craft.

### 4.5. Grid & Breakpoints
| Breakpoint | Khung Figma chuẩn | Container Max Width | Số cột Grid | Gutter / Margin |
|---|---|---|---|---|
| **Desktop (Default)** | `1440px` (`min-width: 1280px`) | `1200px` | `12 columns` | Gutter `16px`, Padding ngang `24px` |
| **Tablet Landscape** | `1024px` (`768px – 1279px`) | `960px` | `8 columns` | Gutter `16px`, Padding ngang `24px` |
| **Mobile Portrait** | `390px` (`< 768px`) | `100%` | `4 columns` (Stack 1 cột cho Cards) | Gutter `12px`, Margin `16px` |

### 4.6. Component Inventory (Danh sách Component tái sử dụng)

| Component | Variants | States bắt buộc trên Figma & Code |
|---|---|---|
| `Comp/Navbar` | `Desktop-1440`, `Mobile-390` | `Default`, `Scrolled (Hairline)`, `Active Link` |
| `Comp/MobileDrawer` | `Closed`, `Open` | `Open (Light)`, `Open (Dark)` |
| `Comp/HeroProfileCard` | `Full` (Avatar + Lời nhắn), `Avatar-Only`, `Note-Only` | `Default`, `Hidden (when both empty)` |
| `Comp/TimelineItem` | `Current ("Đến nay")`, `Completed` | `Default`, `Hover`, `Hidden-Section (when 0 items)` |
| `Comp/Button` | `Primary` (Terracotta), `Secondary` (Surface + Border), `Ghost` (Link), `IconOnly` | `Default`, `Hover`, `Focus`, `Active/Pressed`, `Disabled` |
| `Comp/Tag` | `Neutral` (Tech Stack), `Accent-AI` (Forest Soft), `Status-Dot` | `Default`, `Compact (+N)` |
| `Comp/BentoCard` | `HeaderBar-OS`, `Plain` | `Default`, `Hover (Interactive only)` |
| `Comp/ProjectCard` | `Standard`, `Featured` | `Default`, `Hover (Border strong + ↗ shift)`, `Skeleton-Loading`, `Image-Fallback` |
| `Comp/SpotifyWidget` | `Playing/Recent` | `Loaded (Mockup 480x104)`, `Skeleton-Loading`, `Error-Fallback` |
| `Comp/ContactCard` | `Default` | `Default`, `Email-Hover`, `Email-Copied (Checkmark)` |
| `Comp/PDFViewerFrame` | `Desktop-Embed`, `Mobile-Card` | `Loaded`, `Loading`, `Empty (No PDF)`, `Error` |
| `Comp/ThemeToggle` | `Light-Active`, `Dark-Active` | `Default`, `Hover`, `Focus` |
| `Comp/Toast` | `Success (Copied)`, `Error` | `Visible`, `Dismiss` |
| `Comp/EmptyState` | `Projects-Empty`, `CV-Empty` | `Default` |

### 4.7. Quy tắc dựng Figma cho OpenArtifact → Figma Bridge
Để **OpenArtifact (Baoyu Design)** sinh cấu trúc HTML/Design và đẩy qua **Figma Bridge** lên Figma Desktop mà **không bị vỡ Auto-Layout**, bắt buộc tuân thủ:
1. **Tổ chức Figma Pages:**
   - `00_Tokens_&_Components`: Chứa Figma Variables (`Light` / `Dark` modes), Color styles, Text styles và toàn bộ Master Components (`Comp/...`) kèm Variants.
   - `01_Desktop_1440_Light`: 3 màn hình chính (`Screen/Home`, `Screen/ProjectDetail`, `Screen/CV`) ở mode `Light`.
   - `02_Desktop_1440_Dark`: Bản sao 3 màn hình chuyển sang mode `Dark` (gắn qua Variables, không hardcode màu).
   - `03_Mobile_390_Light`: 3 màn hình chính ở `390px` + `MobileDrawer` mở.
   - `04_States_&_EdgeCases`: Chứa riêng các trạng thái `Loading Skeleton`, `Empty State (Projects / CV)`, `Spotify Error Fallback`, `Toast Copied`, `404 Page`.
2. **Quy ước đặt tên Layer / Frame:**
   - Màn hình: `Screen/<ScreenName>/<Breakpoint>-<Theme>` (VD: `Screen/Home/1440-Light`).
   - Khu vực: `Section/<SectionName>` (VD: `Section/Hero`, `Section/BentoOverview`, `Section/Projects`).
   - Module Bento: `Bento/<ModuleName>` (VD: `Bento/Spotify`, `Bento/Contact`).
   - Component: `Comp/<ComponentName>/<Variant>`.
3. **Quy tắc Auto-Layout an toàn cho Figma Bridge:**
   - **Đẩy từng Section độc lập (Chunking):** Không đẩy nguyên 1 file dài quá `3000px` trong một lần bridge nếu bị giới hạn bộ nhớ; đẩy theo từng `Section/...` vào trong Frame màn hình `Auto-Layout Vertical`.
   - **Không dùng `position: absolute` cho bố cục chính:** Chỉ dùng Auto-Layout `Horizontal` / `Vertical` / `Wrap` (cho danh sách Tag). Container cha dùng `Fixed width` (`1440px` / `1200px` / `390px`), các thành phần con dùng `Fill container` hoặc `Hug contents`.
   - **Giới hạn độ sâu lồng:** Tối đa 3–4 cấp Auto-Layout trong một card.
   - **Spotify Widget trên Figma:** Trong Prototype Figma, không nhúng ảnh SVG external dễ lỗi CORS; thay bằng một frame mockup tỷ lệ `480x104` chứa Cover art vuông, tên bài hát mẫu, nghệ sĩ, biểu tượng sóng âm và dòng `via spotifystats.com` (gắn ghi chú `[DEV: Replace with spotifystats.com absolute SVG URL]`).

---

## 5. Non-Functional Requirements (NFR)

### 5.1. Hiệu năng (Performance & Core Web Vitals)
- **LCP (Largest Contentful Paint):** `< 2.0s` trên kết nối Fast 4G (Hero text + first project image ưu tiên `priority` trong `next/image`).
- **CLS (Cumulative Layout Shift):** `< 0.05` — bắt buộc khai báo `width`/`height` hoặc `aspect-ratio` cố định cho mọi ảnh dự án và khung Spotify (`max-w-[480px] aspect-[480/104]`).
- **INP (Interaction to Next Paint):** `< 200ms` cho thao tác Toggle Theme, Copy Email, mở Mobile Drawer.
- **Tối ưu Asset & Animation:** Dùng `next/font/google` cho `Plus Jakarta Sans`, `Inter`, `JetBrains Mono` (hỗ trợ subset `vietnamese`). Framer Motion chỉ animate thuộc tính GPU (`transform`, `opacity`), tránh animate `width`/`height`/`top`.

### 5.2. Responsive & Tương thích trình duyệt
- Hỗ trợ mượt mà Desktop (`>= 1280px`), Tablet Landscape (`1024px`) và Mobile (`360px – 430px`) không xuất hiện thanh cuộn ngang (`overflow-x: hidden`).
- Trang `/cv` đảm bảo trên mọi trình duyệt Mobile (iOS Safari, Chrome Android) người dùng luôn có cách xem ngay hoặc tải file PDF về máy mà không bị kẹt trong khung iframe trống.

### 5.3. Accessibility (a11y — WCAG 2.1 Level AA)
- Độ tương phản màu chữ/nền đạt tối thiểu `4.5:1` cho văn bản thường và `3:1` cho chữ lớn/icon ở **cả Light Mode và Dark Mode**.
- Toàn bộ nút tương tác, link, Theme Toggle, Copy Email điều hướng được bằng bàn phím (`Tab`, `Enter`, `Space`), luôn có `:focus-visible` ring rõ ràng.
- Mobile Drawer khi mở phải hỗ trợ đóng bằng phím `Escape` và có `aria-expanded` / `aria-label`.
- Tôn trọng `prefers-reduced-motion: reduce`: tự động tắt hoặc giảm biên độ các hiệu ứng Framer Motion khi người dùng bật chế độ giảm chuyển động của hệ điều hành.

### 5.4. SEO & Metadata
- Sử dụng Next.js `generateMetadata` cho `/`, `/projects/[slug]`, `/cv` (Title động, Description, Open Graph image).
- Tạo `robots.txt` (hoặc `app/robots.ts`) cho phép index các trang công khai và **Disallow `/admin`** để tránh lộ trang quản trị lên công cụ tìm kiếm.

### 5.5. Ràng buộc Tech Stack, Bảo mật & Tương thích ngược MongoDB Atlas + R2 + Vercel
- **Frontend & Deploy:** Next.js 15 (App Router) + TypeScript (`strict: true`) + Tailwind CSS v4 + Framer Motion, triển khai trên **Vercel**.
- **CMS, Database & Object Storage:** Payload CMS 3.0 (`payload`, `@payloadcms/next`, `@payloadcms/db-mongodb`, `@payloadcms/storage-s3`, `@aws-sdk/client-s3`, `@payloadcms/richtext-lexical`) kết nối **MongoDB Atlas** (`DATABASE_URI`) và lưu tệp trên **Cloudflare R2 Bucket**.
- **Upload Validation & Giới hạn Vercel Serverless:** Collection `documents` (PDF CV) chỉ cho phép MIME type `application/pdf`; Collection `media` chỉ cho phép ảnh (`image/jpeg`, `image/png`, `image/webp`, `image/avif`). Khuyến nghị giới hạn tệp upload qua Serverless Route ở mức **`<= 4MB`** để tương thích trần payload `4.5MB` của Vercel Hobby/Pro.
- **Cấu hình Cloud bắt buộc:**
  - **MongoDB Atlas:** Giới hạn IP Access List theo địa chỉ thoát của máy chủ hoặc dùng kết nối riêng khi hạ tầng hỗ trợ. Tài khoản ứng dụng chỉ có quyền đọc và ghi trên cơ sở dữ liệu Portfolio.
  - **Cloudflare R2:** Bật Public URL (`r2.dev` hoặc custom domain), tạo API Token quyền `Object Read & Write` theo bucket, và cấu hình **CORS** cho `http://localhost:3000` + domain Vercel để iframe/trình duyệt tải được ảnh & PDF.
- **Biến môi trường (`.env.example` / `.env.local` / Vercel Env):** `DATABASE_URI`, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SITE_URL`, `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_ENDPOINT`, `R2_PUBLIC_URL` (tuyệt đối không commit `.env.local` lên Git).
- **Tương thích ngược MongoDB Atlas & Khôi phục Tức thì (Zero-Data-Loss Re-bootstrap):**
  1. **Tên DB cố định:** `DATABASE_URI` luôn trỏ cố định tới một tên DB cụ thể (VD: `.../ta-portfolio` trên MongoDB Atlas).
  2. **Schema tương thích ngược:** Không đổi tên Collection/Global slug hoặc tên field đã phát hành khi chưa có migration script; mọi field mới thêm về sau bắt buộc phải là **optional** hoặc có **`defaultValue`** hợp lệ; lớp Data Access (`src/lib/cms.ts`) và Frontend phải đọc dữ liệu theo kiểu defensive (`?.`, `??`, fallback an toàn).
  3. **Không phá hủy dữ liệu khi khởi động:** Ứng dụng tuyệt đối không tự drop DB, không reset collection hay ghi đè document có sẵn lúc boot. Script seed chỉ chạy thủ công và phải **idempotent**.
  4. **Khôi phục tức thì khi xóa & chạy lại dự án:** Khi người dùng xóa thư mục dự án, clone/tải lại, cài `npm install`, trỏ `.env.local` về đúng `DATABASE_URI` và cấu hình R2 rồi khởi chạy (hoặc deploy lên Vercel mới), toàn bộ tài khoản `users`, nội dung `hero`, `site-settings`, `cv`, `projects`, `experiences`, `r2-file-meta` và toàn bộ tệp trên Cloudflare R2 phải lập tức load thành công lên `/admin`, `/admin/r2-files` và Frontend.

---

## 6. Data Schema & Mock Data mẫu

### 6.1. TypeScript Interfaces (Đồng bộ Frontend & Payload CMS)

```typescript
// types/portfolio.ts

export type PublishStatus = 'draft' | 'published';

export interface ImageMedia {
  id: string;
  url: string;
  alt: string;
  width: number;
  height: number;
  filename: string;
}

export interface DocumentMedia {
  id: string;
  url: string;
  filename: string;
  mimeType: 'application/pdf';
  filesize: number; // bytes
  updatedAt: string; // ISO date
}

export interface HeroGlobal {
  availabilityText?: string;   // VD: "Sẵn sàng thực tập · Frontend & Ứng dụng AI"
  headline: string;
  subheadline: string;
  primaryCtaLabel: string;     // Mặc định: "Hồ sơ GitHub"
  secondaryCtaLabel: string;   // Mặc định: "Xem CV"
  tertiaryCtaLabel: string;    // Mặc định: "Thông tin liên hệ"
  avatar?: ImageMedia | null;  // Tự ẩn nếu null/chưa upload
  personalNoteTitle?: string;  // VD: "Đôi lời gửi bạn"
  personalNote?: string;       // Tự ẩn nếu trống
}

export interface Experience {
  id: string;
  role: string;                // VD: "Thực tập sinh Frontend & AI Workflow"
  organization: string;        // VD: "Studio Sản phẩm số"
  startDate: string;           // "06/2025" hoặc ISO date format sang MM/YYYY
  endDate?: string | null;     // Null/trống khi isCurrent === true
  isCurrent: boolean;          // True => hiển thị "Đến nay"
  description?: string;        // Tự ẩn nếu trống
  status: PublishStatus;
  sortOrder: number;
}

export interface SocialLinkItem {
  platform: 'github' | 'linkedin' | 'x' | 'facebook' | 'website';
  label: string;
  url: string;
}

export interface SiteSettingsGlobal {
  brandName: string;          // VD: "Minh.Dev"
  roleTitle: string;          // VD: "Software Engineer · AI-Augmented Frontend"
  aboutTitle: string;
  aboutSummary: string;
  aiWorkflowSteps: Array<{
    stepIndex: string;        // "01", "02", "03"
    title: string;
    description: string;
  }>;
  coreTechStack: string[];    // VD: ["Next.js", "TypeScript", "Tailwind CSS", "Framer Motion", "Payload CMS"]
  aiToolchain: string[];      // VD: ["Codex", "Claude / Gemini", "Figma Bridge", "v0 / OpenArtifact"]
  spotifyBadgeId?: string;    // VD: "c15237fc5206d23f570839d492859976a55763bb"
  contactEmail: string;
  locationText: string;       // VD: "TP.HCM · Onsite / Hybrid / Remote"
  availabilityNote: string;   // VD: "Sẵn sàng cho kỳ thực tập & vị trí Junior Frontend"
  socialLinks: SocialLinkItem[];
  seoDefaultDescription: string;
}

export interface CVGlobal {
  pageTitle: string;          // Mặc định: "Curriculum Vitae"
  pageSubtitle?: string;
  pdfDocument: DocumentMedia | null; // Null nếu chưa upload hoặc đã bị xóa trong CMS
  updatedAt: string;
}

export interface R2FileMeta {
  id: string;
  r2Key: string;               // Khóa duy nhất ánh xạ 1-1 tới Object Key trên R2 Bucket
  description?: string;        // Mô tả tiếng Việt (có thể để trống)
  updatedAt: string;
}

export interface R2ObjectItem {
  key: string;                 // Object Key trên Cloudflare R2
  filename: string;
  size: number;                // bytes
  lastModified: string;        // ISO date lấy trực tiếp từ R2
  publicUrl: string;           // Chỉ xem, trỏ tới Public URL của R2 Bucket
  description: string;         // Ghép từ R2FileMeta theo r2Key
  cmsSource?: 'media' | 'documents' | 'r2-only';
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  summary: string;
  status: PublishStatus;
  featured: boolean;
  sortOrder: number;
  role: string;
  year: string;
  liveUrl?: string;
  githubUrl?: string;
  coverImage: ImageMedia;
  gallery?: Array<{
    image: ImageMedia;
    caption?: string;
  }>;
  techStack: string[];
  aiTools: string[];
  problem: string;
  solution: string;
  aiWorkflowNote?: string;
  createdAt: string;
  updatedAt: string;
}
```

### 6.2. Ánh xạ cấu hình Payload CMS 3.0

| Loại | Slug trong Payload | Quyền đọc Public | Chức năng quản trị trong `/admin` |
|---|---|---|---|
| **Global** | `hero` | Public Read | Sửa câu định vị, subheadline, availability badge, nhãn 3 Core CTAs, **Ảnh đại diện (`avatar`)** và **Lời nhắn cá nhân (`personalNote`)**. |
| **Global** | `site-settings` | Public Read | Sửa Brand Name, About & AI Workflow, Tech/AI Stack, `spotifyBadgeId`, Email & Social Links. |
| **Global** | `cv` | Public Read | Gắn hoặc gỡ (`clear`) relation `pdfDocument`, sửa tiêu đề trang CV. |
| **Collection** | `experiences` | Published only | Thêm / Sửa / Xóa mốc lộ trình công việc (`role`, `organization`, `startDate`, `endDate`, `isCurrent` → `"Đến nay"`). |
| **Collection** | `projects` | Published only | Thêm / Sửa / Xóa dự án, bật `featured`, sắp xếp `sortOrder`, upload `coverImage` & `gallery`. |
| **Collection** | `media` | Public Read | Upload ảnh cho dự án & Avatar Hero (lưu trực tiếp trên **Cloudflare R2** qua `@payloadcms/storage-s3`). |
| **Collection** | `documents` | Public Read | Upload / Thay thế / Xóa file PDF CV trên **Cloudflare R2** (`mimeTypes: ['application/pdf']`, khuyến nghị `<= 4MB` cho Vercel). |
| **Collection** | `r2-file-meta` | Auth Only | Lưu mô tả tiếng Việt (`description`) cho từng tệp trên R2, ánh xạ duy nhất theo `r2Key`. |
| **Collection** | `users` | Auth Only | Tài khoản Admin đăng nhập vào `/admin` và `/admin/r2-files`. |

### 6.3. JSON Mock Seed Data (Dùng ngay cho Prototype Figma & OpenArtifact)

```json
{
  "hero": {
    "availabilityText": "Sẵn sàng thực tập · Frontend & Kỹ thuật Ứng dụng AI",
    "headline": "Kỹ sư Phần mềm kiến tạo sản phẩm web xúc giác với tốc độ tăng cường bởi AI.",
    "subheadline": "Kết hợp tư duy Design Engineering (Next.js, Tailwind CSS, Framer Motion) cùng quy trình AI để biến ý tưởng thành giao diện hoàn chỉnh, mượt mà và chuẩn xác.",
    "primaryCtaLabel": "Hồ sơ GitHub",
    "secondaryCtaLabel": "Xem CV",
    "tertiaryCtaLabel": "Thông tin liên hệ",
    "avatar": { "url": "https://pub-example.r2.dev/avatar.webp", "alt": "Ảnh đại diện Bùi Thế Anh" },
    "personalNoteTitle": "Đôi lời gửi người đọc",
    "personalNote": "Chào bạn, cảm ơn đã ghé thăm góc nhỏ này. Tôi tin rằng AI không thay thế tư duy kỹ thuật, mà giúp lập trình viên có thêm thời gian chăm chút từng chi tiết trải nghiệm cho người dùng."
  },
  "experiences": [
    {
      "role": "Thực tập sinh Frontend & AI Workflow",
      "organization": "Xưởng Sản phẩm số Độc lập",
      "startDate": "06/2025",
      "endDate": null,
      "isCurrent": true,
      "description": "Xây dựng giao diện Next.js chuẩn Design Tokens và tối ưu quy trình thiết kế từ Figma sang code bằng AI agents."
    },
    {
      "role": "Cộng tác viên Thiết kế & Lập trình Giao diện",
      "organization": "Dự án Cộng đồng Công nghệ",
      "startDate": "09/2024",
      "endDate": "05/2025",
      "isCurrent": false,
      "description": "Thiết kế hệ thống component tái sử dụng, tối ưu Responsive Mobile và hiệu năng Core Web Vitals."
    }
  ],
  "siteSettings": {
    "brandName": "T.Anh // Dev",
    "aboutTitle": "Quy trình Frontend kết hợp AI",
    "aboutSummary": "Không chỉ viết code thuần túy, tôi thiết kế hệ thống UI chuẩn Design Tokens và điều phối các AI coding/design agents để rút ngắn thời gian từ ý tưởng đến sản phẩm thật.",
    "coreTechStack": ["Next.js", "TypeScript", "Tailwind CSS", "Framer Motion", "Payload CMS", "MongoDB Atlas", "Cloudflare R2"],
    "aiToolchain": ["Codex", "OpenArtifact", "Figma Bridge", "Thiết kế Prompt"],
    "spotifyBadgeId": "c15237fc5206d23f570839d492859976a55763bb",
    "contactEmail": "bui.theanh@outlook.com",
    "locationText": "TP.HCM · Trực tiếp / Từ xa",
    "availabilityNote": "Sẵn sàng trao đổi về cơ hội thực tập Frontend / Software Engineer hoặc dự án sản phẩm web.",
    "socialLinks": [
      { "platform": "github", "label": "GitHub", "url": "https://github.com/XunNam" }
    ]
  },
  "projects": [
    {
      "slug": "editorial-task-os",
      "title": "PaperOS — Không gian quản lý công việc tối giản",
      "summary": "Ứng dụng quản lý công việc phong cách Swiss Editorial tối giản với phím tắt toàn cục và đồng bộ trạng thái tức thời.",
      "featured": true,
      "year": "2026",
      "role": "Design Engineer",
      "techStack": ["Next.js", "Tailwind CSS", "Framer Motion"],
      "aiTools": ["Codex", "Figma Bridge"]
    },
    {
      "slug": "ai-ui-token-inspector",
      "title": "TokenCraft — Công cụ kiểm tra Design Token & Tương phản",
      "summary": "Công cụ kiểm tra độ tương phản WCAG AA cho bảng màu Sáng/Tối và xuất trực tiếp biến CSS cho Tailwind.",
      "featured": false,
      "year": "2025",
      "role": "Lập trình viên Frontend",
      "techStack": ["React", "TypeScript", "Vite"],
      "aiTools": ["Rà soát Spec với AI"]
    }
  ]
}
```
