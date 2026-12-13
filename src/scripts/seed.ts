import path from 'node:path';
import dotenv from 'dotenv';
import { getPayload } from 'payload';
import { plainTextToLexical } from '../payload/utils/richText';
import { stringsToOrderedTags } from '../payload/utils/tags';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const SEED_CONTEXT = { disableRevalidate: true };

async function runSeed() {
  if (!process.env.DATABASE_URI) {
    console.error('[Seed] Thiếu biến môi trường DATABASE_URI trong .env.local.');
    process.exit(1);
  }

  const { default: config } = await import('../payload/payload.config');

  console.log('[Seed] Đang kết nối tới MongoDB Atlas (Payload Local API)...');
  const payload = await getPayload({ config });

  // 1. Hero Global (idempotent: chỉ chèn khi document chưa tồn tại trong DB)
  const existingHero = (await payload.findGlobal({ slug: 'hero' })) as unknown as Record<
    string,
    unknown
  >;
  const hasHeroInDb = Boolean(existingHero?.id || existingHero?.createdAt);

  if (!hasHeroInDb) {
    await payload.updateGlobal({
      slug: 'hero',
      context: SEED_CONTEXT,
      data: {
        availabilityText: 'Sẵn sàng thực tập · Frontend & Kỹ thuật Ứng dụng AI',
        headline:
          'Kỹ sư Phần mềm kiến tạo sản phẩm web xúc giác với tốc độ tăng cường bởi AI.',
        subheadline: plainTextToLexical(
          'Kết hợp tư duy Design Engineering (Next.js, Tailwind CSS, Framer Motion) cùng quy trình AI để biến ý tưởng thành giao diện hoàn chỉnh, mượt mà và chuẩn xác.',
        ),
        primaryCtaLabel: 'Hồ sơ GitHub',
        secondaryCtaLabel: 'Xem CV',
        tertiaryCtaLabel: 'Thông tin liên hệ',
        personalNoteTitle: 'Đôi lời gửi người đọc',
        personalNote: plainTextToLexical(
          'Chào bạn, mình là Bùi Thế Anh. Cảm ơn bạn đã ghé thăm góc nhỏ này — mình tin rằng AI không thay thế tư duy kỹ thuật, mà giúp lập trình viên có thêm thời gian chăm chút từng chi tiết trải nghiệm cho người dùng.',
        ),
      },
    });
    console.log('[Seed] Đã khởi tạo Global: hero');
  } else {
    console.log('[Seed] Bỏ qua Global hero (đã có dữ liệu).');
  }

  // 2. SiteSettings Global (idempotent: chỉ chèn khi document chưa tồn tại trong DB)
  const existingSettings = (await payload.findGlobal({
    slug: 'site-settings',
  })) as unknown as Record<string, unknown>;
  const hasSettings = Boolean(existingSettings?.id || existingSettings?.createdAt);

  if (!hasSettings) {
    await payload.updateGlobal({
      slug: 'site-settings',
      context: SEED_CONTEXT,
      data: {
        brandName: 'T.Anh // Dev',
        roleTitle: 'Software Engineer · AI-Augmented Frontend',
        aboutTitle: 'Quy trình Frontend kết hợp AI',
        aboutSummary: plainTextToLexical(
          'Không chỉ viết code thuần túy, mình thiết kế hệ thống UI chuẩn Design Tokens và điều phối các AI coding/design agents để rút ngắn thời gian từ ý tưởng đến sản phẩm thật.',
        ),
        aiWorkflowSteps: [
          {
            stepIndex: plainTextToLexical('01'),
            title: plainTextToLexical('Phân tích & Thiết kế Spec'),
            description: plainTextToLexical(
              'Xác định rõ SRS, luồng dữ liệu và hệ thống Design Tokens (màu sắc, typography, spacing) trước khi bắt đầu code.',
            ),
          },
          {
            stepIndex: plainTextToLexical('02'),
            title: plainTextToLexical('Tạo mẫu & Điều phối AI Agents'),
            description: plainTextToLexical(
              'Sử dụng OpenArtifact, Figma Bridge và Codex để dựng nhanh prototype có tính thẩm mỹ cao và kiểm chứng từng component.',
            ),
          },
          {
            stepIndex: plainTextToLexical('03'),
            title: plainTextToLexical('Hoàn thiện Production & Tối ưu'),
            description: plainTextToLexical(
              'Tích hợp CMS, kiểm tra TypeScript strict, tối ưu Responsive, hiệu năng Core Web Vitals và độ tương phản WCAG AA.',
            ),
          },
        ],
        coreTechStack: stringsToOrderedTags([
          'Next.js',
          'TypeScript',
          'Tailwind CSS',
          'Framer Motion',
          'Payload CMS',
          'MongoDB Atlas',
          'Cloudflare R2',
        ]),
        aiToolchain: stringsToOrderedTags([
          'Codex',
          'OpenArtifact',
          'Figma Bridge',
          'Thiết kế Prompt',
        ]),
        spotifyBadgeId: 'c15237fc5206d23f570839d492859976a55763bb',
        contactEmail: 'bui.theanh@outlook.com',
        locationText: 'TP.HCM · Trực tiếp / Từ xa',
        availabilityNote: plainTextToLexical(
          'Sẵn sàng trao đổi về cơ hội thực tập Frontend / Software Engineer hoặc dự án sản phẩm web.',
        ),
        socialLinks: [
          {
            platform: 'github',
            label: 'GitHub',
            url: 'https://github.com/XunNam',
          },
        ],
        seoDefaultDescription:
          'Portfolio cá nhân của Bùi Thế Anh (T.Anh // Dev) — Kỹ sư Phần mềm & Lập trình Frontend Ứng dụng AI tại TP.HCM.',
      },
    });
    console.log('[Seed] Đã khởi tạo Global: site-settings');
  } else {
    console.log('[Seed] Bỏ qua Global site-settings (đã có dữ liệu).');
  }

  // 3. CV Global (idempotent: chỉ chèn khi document chưa tồn tại trong DB)
  const existingCV = (await payload.findGlobal({ slug: 'cv' })) as unknown as Record<
    string,
    unknown
  >;
  const hasCVInDb = Boolean(existingCV?.id || existingCV?.createdAt);

  if (!hasCVInDb) {
    await payload.updateGlobal({
      slug: 'cv',
      context: SEED_CONTEXT,
      data: {
        pageTitle: 'Hồ sơ năng lực (CV)',
        pageSubtitle: plainTextToLexical(
          'Xem trực tuyến hoặc tải về bản PDF mới nhất của Bùi Thế Anh — lưu trữ trực tiếp trên Cloudflare R2.',
        ),
      },
    });
    console.log('[Seed] Đã khởi tạo Global: cv');
  } else {
    console.log('[Seed] Bỏ qua Global cv (đã có dữ liệu).');
  }

  // 4. Experiences Collection (idempotent: chỉ chèn khi collection rỗng)
  const existingExperiences = await payload.find({
    collection: 'experiences',
    limit: 1,
  });

  if (existingExperiences.totalDocs === 0) {
    const seedExperiences = [
      {
        role: 'Thực tập sinh Frontend & AI Workflow',
        organization: 'Xưởng Sản phẩm số Độc lập',
        startDate: '06/2025',
        endDate: '',
        isCurrent: true,
        description: plainTextToLexical(
          'Xây dựng giao diện Next.js chuẩn Design Tokens và tối ưu quy trình thiết kế từ Figma sang code bằng AI agents.',
        ),
        status: 'published' as const,
        sortOrder: 1,
      },
      {
        role: 'Cộng tác viên Thiết kế & Lập trình Giao diện',
        organization: 'Dự án Cộng đồng Công nghệ',
        startDate: '09/2024',
        endDate: '05/2025',
        isCurrent: false,
        description: plainTextToLexical(
          'Thiết kế hệ thống component tái sử dụng, tối ưu Responsive Mobile và hiệu năng Core Web Vitals.',
        ),
        status: 'published' as const,
        sortOrder: 2,
      },
    ];

    for (const exp of seedExperiences) {
      await payload.create({
        collection: 'experiences',
        context: SEED_CONTEXT,
        data: exp,
      });
    }
    console.log(`[Seed] Đã chèn ${seedExperiences.length} mốc Lộ trình công việc.`);
  } else {
    console.log('[Seed] Bỏ qua Collection experiences (đã có dữ liệu).');
  }

  // 5. Projects Collection (idempotent: chỉ chèn khi chưa tồn tại theo slug hoặc rỗng)
  const existingProjects = await payload.find({
    collection: 'projects',
    limit: 1,
  });

  if (existingProjects.totalDocs === 0) {
    const seedProjects = [
      {
        slug: 'editorial-task-os',
        title: 'PaperOS — Không gian quản lý công việc tối giản',
        summary: plainTextToLexical(
          'Ứng dụng quản lý công việc phong cách Swiss Editorial tối giản với phím tắt toàn cục và đồng bộ trạng thái tức thời.',
        ),
        status: 'published' as const,
        featured: true,
        sortOrder: 1,
        role: 'Design Engineer',
        year: '2026',
        githubUrl: 'https://github.com/XunNam',
        techStack: stringsToOrderedTags(['Next.js', 'Tailwind CSS', 'Framer Motion']),
        aiTools: stringsToOrderedTags(['Codex', 'Figma Bridge']),
        problem: plainTextToLexical(
          'Các công cụ quản lý công việc phổ biến thường quá rối mắt với nhiều menu lồng nhau, làm gián đoạn mạch tập trung khi lập trình.',
        ),
        solution: plainTextToLexical(
          'Xây dựng giao diện lấy cảm hứng từ hệ điều hành cổ điển kết hợp lưới Swiss Editorial, hỗ trợ Command Palette, phím tắt toàn cục và độ phản hồi dưới 50ms.',
        ),
        aiWorkflowNote: plainTextToLexical(
          'Dùng OpenArtifact để thử nghiệm 3 biến thể layout trước khi đồng bộ Design Tokens qua Figma Bridge và sinh code component bằng Codex.',
        ),
      },
      {
        slug: 'ai-ui-token-inspector',
        title: 'TokenCraft — Công cụ kiểm tra Design Token & Tương phản',
        summary: plainTextToLexical(
          'Công cụ kiểm tra độ tương phản WCAG AA cho bảng màu Sáng/Tối và xuất trực tiếp biến CSS cho Tailwind v4.',
        ),
        status: 'published' as const,
        featured: false,
        sortOrder: 2,
        role: 'Lập trình viên Frontend',
        year: '2025',
        githubUrl: 'https://github.com/XunNam',
        techStack: stringsToOrderedTags(['React', 'TypeScript', 'Vite']),
        aiTools: stringsToOrderedTags(['Rà soát Spec với AI']),
        problem: plainTextToLexical(
          'Khi thiết kế đồng thời Light Mode nền giấy ấm và Dark Mode than ấm, việc đảm bảo độ tương phản chữ/nền thủ công dễ sai sót.',
        ),
        solution: plainTextToLexical(
          'Phát triển công cụ tính toán tỷ lệ tương phản APCA/WCAG 2.1 theo thời gian thực và xuất thẳng file tokens CSS tương thích Tailwind CSS v4.',
        ),
        aiWorkflowNote: plainTextToLexical(
          'Kết hợp AI để sinh bộ test case kiểm chứng tự động các cặp màu biên và phát hiện sớm màu chữ bị thiếu tương phản trên nền pastel.',
        ),
      },
    ];

    for (const proj of seedProjects) {
      await payload.create({
        collection: 'projects',
        context: SEED_CONTEXT,
        data: proj,
      });
    }
    console.log(`[Seed] Đã chèn ${seedProjects.length} dự án mẫu.`);
  } else {
    console.log('[Seed] Bỏ qua Collection projects (đã có dữ liệu).');
  }

  console.log('[Seed] Hoàn tất kiểm tra và khởi tạo dữ liệu idempotent!');
  process.exit(0);
}

runSeed().catch((err) => {
  console.error('[Seed] Lỗi khi chạy script seed:', err);
  process.exit(1);
});
