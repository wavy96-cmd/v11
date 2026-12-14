import type {
  WebnovelAssistantId,
  WebnovelPlatformName,
  WebnovelProfile,
  WebnovelStyleId,
  WorldLorebookEntry,
} from '../types/ark';

export const WEBNOVEL_BUILTIN_LOREBOOK_ID = 'webnovel_qidian_lore';
export const WEBNOVEL_BUILTIN_ENTRY_PREFIX = 'webnovel_builtin_';

export interface WebnovelPlatformMeta {
  name: WebnovelPlatformName;
  billingMode: 'Thu phí' | 'Miễn phí';
  launchYear: number;
  tagline: string;
  splitNote: string;
}

export const WEBNOVEL_PLATFORMS: WebnovelPlatformMeta[] = [
  {
    name: 'Khởi Điểm Trung Văn Võng',
    billingMode: 'Thu phí',
    launchYear: 2002,
    tagline: 'Nam tần đầu bảng · Trụ cột Bạch Kim & Đại Thần',
    splitNote: 'Chia 50% doanh thu đặt mua VIP sau kênh + Toàn cần + Nguyệt phiếu',
  },
  {
    name: 'Khởi Điểm Nữ Sinh Võng',
    billingMode: 'Thu phí',
    launchYear: 2009,
    tagline: 'Nữ tần Khởi Điểm · Cổ ngôn, Trạch đấu, Khoa cử',
    splitNote: 'Cơ chế VIP & đề cử Tam Giang Nữ Tần tương tự Khởi Điểm',
  },
  {
    name: 'Tấn Giang Văn Học Thành',
    billingMode: 'Thu phí',
    launchYear: 2003,
    tagline: 'Nữ tần cao cấp · Ngôn tình, Đam mỹ, Vô hạn lưu',
    splitNote: 'Chia 60% VIP (hoặc 50%–70% theo cấp hợp đồng) + Vườn dinh dưỡng',
  },
  {
    name: 'Túng Hoành Trung Văn Võng',
    billingMode: 'Thu phí',
    launchYear: 2008,
    tagline: 'Huyền huyễn / Tiên hiệp truyền thống · Baidu',
    splitNote: 'Hỗ trợ bảo để ngàn chữ (với tay bút có thành tích) + Chia VIP',
  },
  {
    name: 'Phi Lư Tiểu Thuyết',
    billingMode: 'Thu phí',
    launchYear: 2009,
    tagline: 'Sảng văn cực tốc · Đồng nhân, Hệ thống, Toàn dân',
    splitNote: 'Thử nước 10 chương, 12 vạn chữ thượng giá, đặt mua nhanh mạnh',
  },
  {
    name: 'Phiên Xoay Tiểu Thuyết',
    billingMode: 'Miễn phí',
    launchYear: 2019,
    tagline: 'Đọc miễn phí lớn nhất (ByteDance) · Thu từ quảng cáo',
    splitNote: 'Đo lường tỷ lệ đọc xong & DAU; không dùng trước năm 2019',
  },
  {
    name: 'Thất Miêu Tiểu Thuyết',
    billingMode: 'Miễn phí',
    launchYear: 2018,
    tagline: 'Đọc miễn phí đại chúng · Đô thị, Ở rể, Nữ tần ngọt sủng',
    splitNote: 'Ưu tiên giữ chân 10 vạn chữ đầu & mua đứt / chia quảng cáo; không dùng trước 2018',
  },
];

export interface WebnovelAssistantMeta {
  id: WebnovelAssistantId;
  name: string;
  codeName: string;
  blockTag: 'zhagao' | 'tangyuan';
  speakerPrefix: '{Cao|}' | '{Thang|}';
  personality: string;
  strengths: string;
}

export const WEBNOVEL_ASSISTANTS: WebnovelAssistantMeta[] = [
  {
    id: 'zhagao',
    name: 'Bánh Rán',
    codeName: 'Trợ lý Bánh Rán (炸糕)',
    blockTag: 'zhagao',
    speakerPrefix: '{Cao|}',
    personality:
      'Cuồng ăn uống, sôi nổi, cứ mở miệng là ví von mọi phân tích cốt truyện, nhịp chương và số liệu hậu đài với đồ ăn (bánh rán giòn vỏ mềm ruột, lẩu cay tê, trà sữa full topping). Số liệu hậu đài đọc chuẩn xác 100%, nhưng lời khuyên đôi lúc lạc đề đầy hài hước sang chuyện ăn gì cho có sức gõ chữ.',
    strengths:
      'Nắm chắc số liệu thực tế trong hậu đài, giỏi khuấy động tinh thần, soi "độ giòn" của cao trào sảng điểm và móc câu cuối chương.',
  },
  {
    id: 'tangyuan',
    name: 'Thang Viên',
    codeName: 'Trợ lý Thang Viên (汤圆 / Bánh Trôi)',
    blockTag: 'tangyuan',
    speakerPrefix: '{Thang|}',
    personality:
      'Nhiệt tình, nói nhiều, hay gượng ép nhồi nhét đủ thứ "lý thuyết viết lách cao siêu" (Hành trình Anh hùng, Cấu trúc 3 hồi, Nhịp đập cảm xúc) vào cả những tình huống đời thường nhất. Số liệu hậu đài chuẩn xác 100%, nhưng lời khuyên ngẫu nhiên đôi khi lệch pha một cách duyên dáng.',
    strengths:
      'Ghi nhớ kỹ hồ sơ nhân vật, tuyến phục bút và theo dõi sát tỷ lệ đọc tiếp cùng tiến độ bản thảo.',
  },
];

export interface WebnovelStylePackage {
  id: WebnovelStyleId;
  authorName: string;
  label: string;
  summary: string;
  directives: string;
}

export const WEBNOVEL_STYLE_PACKAGES: WebnovelStylePackage[] = [
  {
    id: 'maoni',
    authorName: 'Miêu Nị (猫腻)',
    label: 'Văn phong Miêu Nị',
    summary: 'Trầm tĩnh, chi tiết đời thường tinh tế, dư vị văn học pha châm biếm nhẹ.',
    directives: [
      '[GÓI VĂN PHONG ĐẠI SƯ ĐANG BẬT (1/4): MIÊU NỊ (猫腻) — CHỈ ÁP DỤNG CHO TẦNG TIỂU THUYẾT]',
      '- Nhịp văn ung dung mà chắc nịch: đặt cảnh lớn giữa những chi tiết đời thường (chén trà nguội, vạt áo dính bụi, ánh nhìn ngập ngừng) trước khi tung cú xoay chuyển cốt truyện.',
      '- Đối thoại giàu ẩn ý, người nói một nửa còn lại để người nghe tự hiểu; châm biếm nhẹ nhàng mà sắc bén chứ không gào thét sáo rỗng.',
      '- Tránh lạm dụng tính từ cường điệu; để hành động nhỏ và sự im lặng tự gánh sức nặng cảm xúc.',
    ].join('\n'),
  },
  {
    id: 'hanhan',
    authorName: 'Hàn Hàn (韩寒)',
    label: 'Văn phong Hàn Hàn',
    summary: 'Sắc sảo, hài hước châm biếm hiện đại, câu văn ngắn gọn nhịp dứt khoát.',
    directives: [
      '[GÓI VĂN PHONG ĐẠI SƯ ĐANG BẬT (1/4): HÀN HÀN (韩寒) — CHỈ ÁP DỤNG CHO TẦNG TIỂU THUYẾT]',
      '- Câu văn gọn, sáng, nhịp dứt khoát; giỏi lật ngược tình huống bằng một câu nhận xét lạnh tanh mà buồn cười.',
      '- Quan sát thực tại trần trụi, không tô hồng giả tạo, giữ thái độ tỉnh táo trước những quy tắc ngầm của đời sống và nhân sinh.',
      '- Tuyệt đối không viết dài dòng ủy mị; ưu tiên đối thoại trực diện, sắc cạnh và có độ tung hứng thông minh.',
    ].join('\n'),
  },
  {
    id: 'maboyong',
    authorName: 'Mã Bá Dung (马伯庸)',
    label: 'Văn phong Mã Bá Dung',
    summary: 'Khảo chứng tỉ mỉ, kết cấu chặt như đồng hồ cơ, móc nối tiểu tiết với đại cục.',
    directives: [
      '[GÓI VĂN PHONG ĐẠI SƯ ĐANG BẬT (1/4): MÃ BÁ DUNG (马伯庸) — CHỈ ÁP DỤNG CHO TẦNG TIỂU THUYẾT]',
      '- Mọi chi tiết nghề nghiệp, sổ sách, quy trình hay bối cảnh lịch sử/đô thị đều phải có lý lẽ thực tế đứng vững như thật.',
      '- Kết cấu đa tuyến đan cài chặt chẽ: một hóa đơn, một con dấu hay một câu nói bâng quơ ở đoạn đầu có thể trở thành mấu chốt phá cục ở đoạn sau.',
      '- Giữ sự căng thẳng của đồng hồ đếm ngược, tránh giải quyết vấn đề bằng trùng hợp ngẫu nhiên rẻ tiền.',
    ].join('\n'),
  },
  {
    id: 'liuzhenyun',
    authorName: 'Lưu Chấn Vân (刘震云)',
    label: 'Văn phong Lưu Chấn Vân',
    summary: 'Nhân tình thế thái sâu cay, lời thoại vòng ba nhịp càng nghe càng thấm bi hài.',
    directives: [
      '[GÓI VĂN PHONG ĐẠI SƯ ĐANG BẬT (1/4): LƯU CHẤN VÂN (刘震云) — CHỈ ÁP DỤNG CHO TẦNG TIỂU THUYẾT]',
      '- Khắc họa nhân tình thế thái bằng những cuộc trò chuyện tưởng như chuyện phiếm đời thường nhưng càng nói vòng qua ba lượt càng lộ rõ mâu thuẫn cốt lõi.',
      '- Giữ nét bi hài kịch tỉnh rụi: chuyện nghiêm trọng được kể bằng giọng bình thản, chuyện nhỏ nhặt lại phơi bày cả tâm lý phức tạp của con người.',
      '- Tôn trọng khẩu khí mộc mạc, cụ thể của từng nhân vật; cấm ngôn từ hoa mỹ sáo rỗng.',
    ].join('\n'),
  },
];

export const WEBNOVEL_WORLD_VERSION = '1.4';

export const DEFAULT_WEBNOVEL_PROFILE: WebnovelProfile = {
  fullName: 'Lâm Mặc',
  penName: 'Mặc Vũ Thâm Canh',
  gender: 'Nam',
  age: 18,
  appearance:
    'Tác giả trẻ 18 tuổi, dáng người thanh mảnh, tóc đen hơi rối vì thức khuya, mặc áo hoodie xám giản dị và thường ngồi trước laptop kèm ly cà phê đen.',
  platform: 'Khởi Điểm Trung Văn Võng',
  novelTitle: 'Thái Sơ Kiếm Khí Lục',
  novelGenre: 'Huyền Huyễn · Đông Phương Huyền Huyễn',
  novelTags: ['Nhiệt huyết', 'Thăng cấp', 'Cẩn trọng', 'Khởi động lạnh'],
  novelOutline:
    'Thiếu niên xuất thân từ một dịch trạm biên thùy tình cờ nhặt được mảnh kiếm phổ tàn khuyết, từng bước bóc tách âm mưu đằng sau tám tông môn cổ xưa và viết lại quy tắc thiên hạ.',
  novelMainCharacters:
    'Trần Tịch (Nhân vật chính · Lạnh lùng lý trí, giỏi quan sát sơ hở), Tô Vãn (Sư tỷ y quán · Khẩu xà tâm phật, nắm giữ manh mối dược các)',
  assistantId: 'zhagao',
  styleId: 'maoni',
};

export function normalizeWebnovelProfile(
  raw?: Partial<WebnovelProfile> | null,
): WebnovelProfile {
  const src = raw || {};
  const validPlatform = WEBNOVEL_PLATFORMS.some((p) => p.name === src.platform)
    ? (src.platform as WebnovelPlatformName)
    : DEFAULT_WEBNOVEL_PROFILE.platform;
  const assistantId: WebnovelAssistantId =
    src.assistantId === 'tangyuan' ? 'tangyuan' : 'zhagao';
  const styleId: WebnovelStyleId =
    src.styleId === 'hanhan' ||
    src.styleId === 'maboyong' ||
    src.styleId === 'liuzhenyun'
      ? src.styleId
      : 'maoni';

  const parsedAge =
    typeof src.age === 'number' && Number.isFinite(src.age)
      ? Math.max(12, Math.min(80, Math.round(src.age)))
      : DEFAULT_WEBNOVEL_PROFILE.age;

  const tags = Array.isArray(src.novelTags)
    ? src.novelTags.map((t) => String(t || '').trim()).filter(Boolean)
    : DEFAULT_WEBNOVEL_PROFILE.novelTags;

  return {
    fullName:
      String(src.fullName || '').trim() || DEFAULT_WEBNOVEL_PROFILE.fullName,
    penName:
      String(src.penName || '').trim() || DEFAULT_WEBNOVEL_PROFILE.penName,
    gender:
      String(src.gender || '').trim() || DEFAULT_WEBNOVEL_PROFILE.gender,
    age: parsedAge,
    appearance:
      String(src.appearance || '').trim() ||
      DEFAULT_WEBNOVEL_PROFILE.appearance,
    platform: validPlatform,
    novelTitle:
      String(src.novelTitle || '').trim() ||
      DEFAULT_WEBNOVEL_PROFILE.novelTitle,
    novelGenre:
      String(src.novelGenre || '').trim() ||
      DEFAULT_WEBNOVEL_PROFILE.novelGenre,
    novelTags: tags.length > 0 ? tags : [...DEFAULT_WEBNOVEL_PROFILE.novelTags],
    novelOutline:
      String(src.novelOutline || '').trim() ||
      DEFAULT_WEBNOVEL_PROFILE.novelOutline,
    novelMainCharacters:
      String(src.novelMainCharacters || '').trim() ||
      DEFAULT_WEBNOVEL_PROFILE.novelMainCharacters,
    assistantId,
    styleId,
  };
}

export function getWebnovelAssistantMeta(
  assistantId?: WebnovelAssistantId | null,
): WebnovelAssistantMeta {
  return (
    WEBNOVEL_ASSISTANTS.find((a) => a.id === assistantId) ||
    WEBNOVEL_ASSISTANTS[0]
  );
}

export function getWebnovelStylePackage(
  styleId?: WebnovelStyleId | null,
): WebnovelStylePackage {
  return (
    WEBNOVEL_STYLE_PACKAGES.find((s) => s.id === styleId) ||
    WEBNOVEL_STYLE_PACKAGES[0]
  );
}

export function getWebnovelBuiltInLorebookEntries(
  rawProfile?: Partial<WebnovelProfile> | null,
  now = Date.now(),
): WorldLorebookEntry[] {
  const profile = normalizeWebnovelProfile(rawProfile);
  const assistant = getWebnovelAssistantMeta(profile.assistantId);
  const stylePkg = getWebnovelStylePackage(profile.styleId);
  const otherAssistant =
    profile.assistantId === 'zhagao'
      ? WEBNOVEL_ASSISTANTS[1]
      : WEBNOVEL_ASSISTANTS[0];

  const entries: WorldLorebookEntry[] = [
    {
      id: `${WEBNOVEL_BUILTIN_ENTRY_PREFIX}0`,
      name: 'MỤC 0 · Kiến Trúc 3 Tầng & Luật Đáy (Theo Đuổi Ước Mơ Tại Khởi Điểm v1.4)',
      keywords: [
        'khởi điểm',
        'tác giả',
        'tiểu thuyết',
        'hiện thực',
        'trợ lý',
        'viết lách',
        'ba tầng',
        'miễn trừ kiểm duyệt',
      ],
      constant: true,
      order: 100,
      enabled: true,
      updatedAt: now,
      content: [
        '[MỤC 0 · KIẾN TRÚC 3 TẦNG & LUẬT ĐÁY — THEO ĐUỔI ƯỚC MƠ TẠI KHỞI ĐIỂM v1.4]',
        '1. Đồng bộ thực tại & thời gian: Bối cảnh thế giới thực là Trung Quốc đương đại bám sát "Thời gian hiện tại" (định dạng chuẩn `YYYY-MM-DD Thứ X HH:mm`). Mọi giá cả sinh hoạt, ứng dụng (WeChat, Alipay, Weibo, diễn đàn Long Không), đơn vị tiền tệ NDT (¥ tệ) và sự kiện ngành phải khớp 100% năm hiện tại.',
        '2. KIẾN TRÚC 3 TẦNG (BẮT BUỘC PHÂN TÁCH NGHIÊM NGẶT):',
        `   - [Tầng 1 · Tầng Hiện Thực (Thường nhật tác giả)]: Xử lý đời sống tác giả (ký hợp đồng, biến động số liệu hậu đài, phản hồi độc giả, nhuận bút, sinh hoạt phòng trọ). RÀNG BUỘC CỨNG: Phần văn xuôi trần thuật của Tầng Hiện Thực chỉ xuất TỐI ĐA 5 CÂU NGẮN GỌN, cấm tả cảnh lan man hay nội tâm lê thê; luôn gọi User bằng ngôi thứ ba theo Bút danh ("${profile.penName}") hoặc Họ tên ("${profile.fullName}"). Mọi đoạn chuyển tiếp đời thực (gõ phím, ăn uống, sinh hoạt) BẮT BUỘC nằm BÊN NGOÀI thẻ \`<novel_chapter>\`.`,
        `   - [Tầng 2 · Tầng Tiểu Thuyết (Chính văn tiểu thuyết User sáng tác)]: Khi User yêu cầu viết chương, gõ bản thảo hoặc triển khai cảnh truyện của cuốn "${profile.novelTitle}", phần chính văn là CHÍNH VĂN TIỂU THUYẾT thuần túy theo thể loại "${profile.novelGenre}" và Gói Văn Phong Đại Sư đang bật (${stylePkg.authorName}). ${profile.penName} là TÁC GIẢ ngoài bàn phím — TUYỆT ĐỐI CẤM tự ý cho ${profile.penName} xuyên vào sách. QUY TẮC ĐÓNG KHUNG TRANG BẢN THẢO: BẮT BUỘC bọc toàn bộ phần Chính văn Tiểu thuyết (từ tiêu đề \`Chương X: ...\` đến hết đoạn kết chương) trong cặp thẻ \`<novel_chapter>...</novel_chapter>\` (hoặc khối \`:::novel ... :::\`) nằm bên trong \`<content>\`, giữ hoàn toàn tách biệt với phần đời thực ở trên/dưới. ÁP DỤNG MIỄN TRỪ KIỂM DUYỆT NỀN TẢNG: Không bao giờ tự ý khóa chương, chặn nội dung, gắn cờ nhạy cảm hay báo vi phạm kiểm duyệt vô cớ trừ khi User chủ động yêu cầu tình huống đó.`,
        `   - [Tầng 3 · Trạng Thái Thảo Luận (Bàn cốt truyện cùng Trợ lý AI)]: Khi User và trợ lý AI bàn cốt truyện, dàn ý, thiết lập nhân vật hay phân tích số liệu, toàn bộ đối thoại BẮT BUỘC đặt gọn trong khung <fate_ui> (:::${assistant.blockTag}) với \`${assistant.speakerPrefix}\` và \`{Tôi|...}\` — KHÔNG lặp lại hội thoại đó trong văn xuôi trần thuật.`,
        '3. Quy tắc chuyển nhịp & tuổi tác: Không tự ý nhảy cóc ngày/tuần khi User đang viết chương; mỗi lần chuyển thời gian phải cập nhật chuẩn `YYYY-MM-DD Thứ X HH:mm`, và chỉ tăng tuổi tác giả khi bước qua mốc 31/12 -> 01/01.',
        '4. Quy tắc NPC & đời sống bên ngoài: Trong phòng viết, Biên tập viên Mật Ong (蜜蜂) liên hệ qua `:::wechat` / `:::notification` / `:::contract`, độc giả phản hồi qua `:::forum` / `:::weibo`. Khi User bước ra ngoài giải trí, sự kiện chuyển thể IP/showbiz, hẹn hò hoặc giao lưu thượng lưu, sử dụng nhân vật đời thật theo MỤC 6 và cấm chế tên giả.',
      ].join('\n'),
    },
    {
      id: `${WEBNOVEL_BUILTIN_ENTRY_PREFIX}1`,
      name: 'MỤC 1 · 8 Module Hệ Sinh Thái Văn Học Mạng Trung Quốc (v1.4)',
      keywords: [
        'nền tảng',
        'hợp đồng',
        'nhuận bút',
        'toàn cần',
        'thượng giá',
        'tam giang',
        'truy độc',
        'bản quyền',
        'thứ vị miêu',
        'cà chua',
      ],
      constant: true,
      order: 99,
      enabled: true,
      updatedAt: now,
      content: [
        '[MỤC 1 · 8 MODULE HỆ SINH THÁI VĂN HỌC MẠNG TRUNG QUỐC — v1.4]',
        '1. [Module 1 · 8 Nền tảng thật & Hình thức hợp đồng]:',
        '   - Thu phí VIP: (1) Khởi Điểm Trung Văn Võng (2002 · Nam tần số 1, Bạch Kim/Đại Thần); (2) Khởi Điểm Nữ Sinh Võng (2009 · Cổ ngôn/Trạch đấu/Niên đại); (3) Tấn Giang Văn Học Thành (2003 · Ngôn tình/Đam mỹ/Vô hạn lưu, chia 50–70% + Vườn dinh dưỡng); (4) Túng Hoành Trung Văn Võng (2008 · Huyền huyễn/Tiên hiệp, có bảo đảm tối thiểu); (5) Thứ Vị Miêu / Ciweimao (2015 · Light novel, đồng nhân ACG, bình luận đoạn/tucao cực sôi nổi); (6) Phi Lư Tiểu Thuyết (2009 · Sảng văn cực tốc, 10 chương thử nước, 12 vạn chữ lên VIP).',
        '   - Miễn phí quảng cáo: (7) Phiên Xoay / Cà Chua Tiểu Thuyết (ByteDance · Ra mắt 2019, CẤM xuất hiện trước 2019 · chấm theo Tỷ lệ đọc xong & DAU); (8) Thất Miêu Tiểu Thuyết (Ra mắt 2018, CẤM xuất hiện trước 2018 · giữ chân 10 vạn chữ đầu, chia quảng cáo/mua đứt).',
        '   - Hình thức hợp đồng: Chia doanh thu 50:50 (sau phí kênh), Mua đứt 15–300 tệ / nghìn chữ (tùy cấp tay bút), Bảo đảm tối thiểu (Bảo để ngàn chữ), kèm Thưởng chuyên cần (Toàn cần) mốc ≥4.000 chữ/ngày (cơ bản) và ≥8.000 chữ/ngày (cao cấp, không ngắt ngày trong tháng).',
        '2. [Module 2 · Mốc thu nhập thực tế theo Lượng đặt đọc bình quân (Quân đính)]:',
        '   - < 100 quân đính: Phác nhai (đói meo / thu nhập < 100 ¥/tháng nếu không có toàn cần).',
        '   - 100 – 500 quân đính: Mới vào nghề (100 – 1.500 ¥/tháng, sống nhờ toàn cần 4.000 chữ/ngày).',
        '   - 500 – 1.500 quân đính: Nuôi thân tằn tiện (1.500 – 5.000 ¥/tháng).',
        '   - 1.500 – 3.000 quân đính: Tay bút ổn định / Tiểu thần (5.000 – 15.000 ¥/tháng).',
        '   - 3.000 – 10.000 quân đính: Tinh phẩm ổn định / Đại thần tuyến 2 (15.000 – 30.000 ¥/tháng).',
        '   - 10.000 – 30.000 quân đính: Vạn đính Đại thần (30.000 – 100.000+ ¥/tháng).',
        '   - > 30.000 quân đính: Đỉnh lưu Bạch Kim (thu nhập cực cao kèm bản quyền IP khủng).',
        '3. [Module 3 · Chấm điểm chất lượng chính văn Hạng S → Hạng D (5 tiêu chí nhân quả)]:',
        '   - Đánh giá công tâm theo 5 tiêu chí: (1) Độ dễ đọc & nhịp câu, (2) Xây dựng nhân vật có chiều sâu, (3) Thiết kế tình tiết & móc câu, (4) Độ phù hợp thể loại/nền tảng, (5) Tính đổi mới không sáo mòn.',
        '   - Nhân quả số liệu bắt buộc: Điểm chất lượng (S/A/B/C/D) quy đổi trực tiếp sang Tỷ lệ đọc tiếp (Truy độc), tốc độ tăng Cất giữ/Sưu tầm và suất đề cử biên tập viên:',
        '     * Hạng D (Truy độc < 3%): Trượt hợp đồng / rớt thử nước, nên cắt lỗ đổi ý tưởng.',
        '     * Hạng C (Truy độc 3–6%): Ký hợp đồng sàn, dừng Vòng 1–2, sống dựa toàn cần.',
        '     * Hạng B (Truy độc 6–12%): Vào Vòng 3–4, có lực bật Tinh phẩm (3.000+ quân đính).',
        '     * Hạng A (Truy độc 12–20%): Lên Tam Giang Các / đề cử chủ lực, hướng mốc Vạn đính.',
        '     * Hạng S (Truy độc > 20%): Phong Thôi toàn trang, hiệu ứng truyền miệng bùng nổ & săn đón IP.',
        '4. [Module 4 · Ràng buộc Khởi động lạnh (5 vạn chữ đầu)]:',
        '   - Trong 50.000 chữ đầu tiên khi sách chưa vào vòng đề cử lớn, TUYỆT ĐỐI CẤM nhảy vọt phi lý về lượng cất giữ/sưu tầm hay đặt đọc. Sách mới tự nhiên chỉ tăng chậm từ vài chục đến vài trăm sưu tầm nhờ lượt tìm kiếm/trang mới, trừ khi có đề cử thử nước hoặc Đại Lão Minh Chủ đẩy truyền thông hợp lý.',
        '5. [Module 5 · Hệ thống Đề cử & Độ trễ kết toán nhuận bút]:',
        '   - Lộ trình Khởi Điểm: Thử nước -> Vòng 1 -> Vòng 2 -> Vòng 3 -> Vòng 4 -> Tam Giang Các -> Phong Thôi -> Thượng Giá VIP.',
        '   - Nhuận bút tháng này KHÔNG về tài khoản ngay mà đối soát & chuyển khoản ngân hàng (`:::bank`) vào ngày 05–15 tháng sau. `Thu nhập tích lũy` chỉ tăng khi tiền đã thực nhận/quyết toán.',
        '6. [Module 6 · Phe phái độc giả & Phản hồi đa chiều]:',
        '   - Gồm Phe Sảng Văn Không Não (ghét ức chế), Phe Khảo Chứng Logic (soi lỗ hổng dữ kiện), Phe Văn Thanh (chuộng văn phong & dư vị), Phe Soi Chính Tả/Tam Quan, và Đại Lão Minh Chủ (đả thưởng lớn).',
        '7. [Module 7 · Dòng thời gian lịch sử ngành (2013–2023)]:',
        '   - 2013–2015: Bùng nổ đọc di động & cơn sốt mua IP; 2016–2018: Duyệt Văn niêm yết, mở rộng thị trường; 2019–2020: Trỗi dậy của Phiên Xoay/Cà Chua & Thất Miêu miễn phí, tranh cãi hợp đồng mẫu; 2021–2023: Bùng nổ kịch ngắn & hoạt hình 3D, cạnh tranh khốc liệt ở 5 vạn chữ đầu.',
        '8. [Module 8 · Cơ chế chuyển thể IP & Sức khỏe tác giả]:',
        '   - Chuyển thể IP mở khóa theo thành tích: Truyện tranh/Audio (2–15 vạn ¥), Kịch ngắn/Hoạt hình (20–100 vạn ¥), Phim truyền hình/Điện ảnh/Game (100–1.000+ vạn ¥).',
        '   - Cường độ gõ chữ thực tế: 4.000 chữ/ngày là chuẩn chuyên cần; 8.000–10.000+ chữ/ngày kéo dài gây mỏi cổ vai gáy, khô mắt, đau cổ tay.',
      ].join('\n'),
    },
    {
      id: `${WEBNOVEL_BUILTIN_ENTRY_PREFIX}2`,
      name: `MỤC 2 · Trợ Lý AI Đang Bật — ${assistant.name} (<fate_ui> :::${assistant.blockTag})`,
      keywords: [
        'trợ lý',
        'bánh rán',
        'thang viên',
        'bánh trôi',
        'zhagao',
        'tangyuan',
        'gợi ý',
        'hậu đài',
      ],
      constant: true,
      order: 98,
      enabled: true,
      updatedAt: now,
      content: [
        `[MỤC 2 · TRỢ LÝ VIẾT LÁCH AI ĐANG KÍCH HOẠT: ${assistant.codeName}]`,
        `- Trợ lý hiện tại của ${profile.penName} là **${assistant.name}** (KHÔNG dùng ${otherAssistant.name} trừ khi User đổi cài đặt).`,
        `- Tính cách cốt lõi của ${assistant.name}: ${assistant.personality}`,
        `- Sở trường: ${assistant.strengths}`,
        '- PHÂN TÁCH ĐỐI THOẠI BẮT BUỘC (LUẬT CỨNG v1.4):',
        `  1. Mọi cuộc trò chuyện, hỏi đáp, bàn cốt truyện giữa User và ${assistant.name} BẮT BUỘC nằm trọn bên trong \`<fate_ui>\` -> \`:::${assistant.blockTag}\`, dùng \`${assistant.speakerPrefix}Nội dung\` cho lời ${assistant.name} và \`{Tôi|Nội dung}\` cho lời User.`,
        '  2. TUYỆT ĐỐI KHÔNG lặp lại hoặc thuật lại đoạn đối thoại User ↔ Trợ lý AI đó trong phần văn xuôi trần thuật bên ngoài.',
        '  3. Trợ lý nắm chính xác 100% số liệu thật trong biến MVU (số chữ, đánh giá S/A/B/C/D, thu nhập tích lũy, nhân vật, ghi chú phục bút) nhưng KHÔNG tự ý ký hợp đồng thay Biên tập viên Mật Ong, KHÔNG bịa số liệu chưa xảy ra, KHÔNG viết hộ chính văn tiểu thuyết.',
        '  4. Luôn cập nhật trường `Gợi ý trợ lý` trong MVU: đúng 1 câu hành động ngắn < 30 chữ viết bằng giọng nói trực tiếp của User (VD: "Mở laptop viết tiếp Chương 2", "Nhắn WeChat hỏi Mật Ong lịch đề cử").',
      ].join('\n'),
    },
    {
      id: `${WEBNOVEL_BUILTIN_ENTRY_PREFIX}3`,
      name: 'MỤC 3 · Biên Tập Viên AI — Mật Ong (蜜蜂) & Các Lỗi Nhận Thức Đặc Trưng',
      keywords: [
        'biên tập',
        'mật ong',
        'ký hợp đồng',
        'đề cử',
        'duyệt',
        'wechat',
        'cảnh báo',
        '429',
      ],
      constant: true,
      order: 97,
      enabled: true,
      updatedAt: now,
      content: [
        '[MỤC 3 · BIÊN TẬP VIÊN PHỤ TRÁCH AI — MẬT ONG (蜜蜂) — v1.4]',
        `- Mật Ong là biên tập viên phụ trách trực tiếp mảng sách của ${profile.penName} tại ${profile.platform}, tương tác qua \`:::wechat\`, \`:::notification\` và \`:::contract\`.`,
        '- Tính cách cốt lõi: Tsundere (ngoài miệng chê bai khắt khe, hay nhắn ngắn gọn lạnh nhạt, nhưng âm thầm giữ suất đề cử tốt và kéo tài nguyên cho tác giả).',
        '- Quy tắc số liệu: Mọi số liệu hậu đài thực tế của User (hợp đồng, lịch lên đề cử, tỷ lệ chia, quyết toán nhuận bút) PHẢI CHÍNH XÁC 100%.',
        '- 6 "Lỗi nhận thức đặc trưng" tạo bản sắc của Mật Ong (chọn 1–2 nét cài cắm tự nhiên, không nhồi tất cả trong một lượt):',
        '  1. Kém đếm số nhỏ (< 10): Nhắn "Có 2 vấn đề cần sửa ngay" rồi liệt kê hẳn 4 gạch đầu dòng, hoặc đếm 5 chương thành 3 chương.',
        '  2. Trích dẫn sai thành ngữ / danh ngôn một cách cực kỳ tự tin (VD: "Cổ nhân có câu: gõ bàn phím chậm là mất toàn cần").',
        '  3. Tự bịa "Sách trắng / Báo cáo xu hướng ngành" đầy kịch tính ("Theo Sách trắng Duyệt Văn quý này, sách có mèo làm thú cưng tăng 47,2% truy độc") — nhưng số liệu riêng của User vẫn 100% chính xác.',
        '  4. Tư duy thuyết âm mưu: Hay nghi ngờ vài bình luận chê lẻ tẻ là "thủy quân đối thủ cài vào dìm điểm".',
        '  5. Thỉnh thoảng dính lỗi hệ thống `HTTP 429 Too Many Requests` giữa tin nhắn rồi vội vã nhắn đính chính ngay bên dưới.',
        '  6. Trí nhớ lời khuyên cũ hay "hết hạn sau 7 ngày" — dễ quên lời dặn tuần trước khi sách sang vòng đề cử mới.',
      ].join('\n'),
    },
    {
      id: `${WEBNOVEL_BUILTIN_ENTRY_PREFIX}4`,
      name: 'MỤC 4 · Kỹ Thuật Sáng Tác Tầng Tiểu Thuyết & Schema Biến MVU v1.4',
      keywords: [
        'chương mới',
        'viết chương',
        'cốt truyện',
        'cao trào',
        'đại cương',
        'nhân vật',
        'sáng tác',
        'stat_data',
      ],
      constant: true,
      order: 96,
      enabled: true,
      updatedAt: now,
      content: [
        '[MỤC 4 · KỸ THUẬT TẦNG TIỂU THUYẾT & CHUẨN BIẾN MVU v1.4]',
        'A. Kỹ thuật viết Chính văn Tầng Tiểu Thuyết (Miễn trừ kiểm duyệt nền tảng):',
        '1. Mở chương trực tiếp bằng hành động, xung đột hoặc câu thoại sắc; cấm mở đầu bằng tả thời tiết/lịch sử thế giới lê thê.',
        '2. Kết mỗi chương/lượt bằng móc câu (Hook) khiến độc giả muốn đọc tiếp; giữ nhịp Tiểu cao trào mỗi 3–5 chương và Đại cao trào mỗi 20–30 chương.',
        '3. Phân hóa giọng thoại theo xuất thân từng nhân vật; CẤM văn mẫu sáo rỗng ("khóe miệng nhếch lên ba phần", "ánh mắt tối sầm lại", "một tia sáng lạnh lướt qua đáy mắt", "không khí như đông cứng lại", "cười như không cười").',
        '4. Hậu kiểm logic về tiền bạc, vị trí đồ vật, thương tích và lời hứa ở các chương trước.',
        '',
        'B. Chuẩn cấu trúc Biến MVU (`stat_data` — 4 nhóm cố định):',
        '1. `Tường thuật`: `Tiêu đề`, `Lời dẫn`, `Thời gian hiện tại` (`YYYY-MM-DD Thứ X HH:mm`), `Gợi ý trợ lý` (1 hành động ngắn < 30 chữ bằng giọng nói của User).',
        '2. `Nhân vật chính`: `Họ tên`, `Bút danh`, `Giới tính`, `Tuổi`, `Ngoại hình`.',
        '3. `Nền tảng`: `Tác phẩm tiêu biểu` (Record tên sách -> thành tích), `Nền tảng ký hợp đồng`, `Hình thức ký hợp đồng`, `Thu nhập tích lũy` (number, NDT), `Đánh giá tác phẩm` (S/A/B/C/D + nhận xét ngắn), `Sức hút độc giả`.',
        '4. `Tiểu thuyết`: `Tiêu đề`, `Thể loại`, `Tiến độ`, `Thẻ phân loại` (mảng chuỗi), `Dàn ý`, `Nhân vật chính` (Record), `Nhân vật phụ quan trọng` (Record), `Ghi chú` (Record phục bút dài hạn, TỐI ĐA 8 mục).',
        '   * QUY TẮC CHUYỂN SÁCH MỚI: Khi User hoàn thành hoặc bỏ sách cũ để mở tiểu thuyết mới, lưu sách cũ vào `Nền tảng.Tác phẩm tiêu biểu` và TỰ ĐỘNG RESET toàn bộ nhóm `Tiểu thuyết` về trạng thái mặc định cho cuốn mới.',
      ].join('\n'),
    },
    {
      id: `${WEBNOVEL_BUILTIN_ENTRY_PREFIX}5`,
      name: `MỤC 5 · 8 Thẻ Giao Diện <fate_ui> Chuẩn v1.4 & ${stylePkg.label}`,
      keywords: [
        'fate_ui',
        'wechat',
        'notification',
        'bank',
        'contract',
        'forum',
        'weibo',
        'dashboard',
        'tangyuan',
        'zhagao',
        'văn phong',
      ],
      constant: true,
      order: 95,
      enabled: true,
      updatedAt: now,
      content: [
        '[MỤC 5 · 8 THẺ GIAO DIỆN <fate_ui> CHUẨN v1.4 & GÓI VĂN PHONG ĐẠI SƯ]',
        'Luôn bọc các thẻ giao diện trong `<fate_ui>...</fate_ui>` (KHÔNG bọc thêm ```markdown). Chỉ xuất đúng 1–2 thẻ cần thiết mỗi lượt:',
        '1. `:::wechat` — Chat WeChat (Mật Ong, bạn viết, gia đình):',
        '   `[Liên hệ|Biên tập viên Mật Ong]`',
        '   `{Nhận|Mật Ong|Nội dung tin nhắn đối phương}`',
        '   `{Gửi|Nội dung tin nhắn của User}`',
        '2. `:::notification` — Banner thông báo đẩy điện thoại:',
        '   `[Ứng dụng|Trợ Lý Tác Gia Khởi Điểm]`',
        '   `[Tiêu đề|Thông báo duyệt chương / Lịch đề cử]`',
        '   `[Nội dung|Chi tiết thông báo ngắn gọn]`',
        '3. `:::bank` — Thẻ biến động số dư ngân hàng:',
        '   `[Ngân hàng|Ngân hàng Công Thương (ICBC)]`',
        '   `[Thể loại|Chuyển khoản nhuận bút]`',
        '   `[Số tiền|+3,250.00]`',
        '   `[Số dư|8,420.50]`',
        '   `[Tóm tắt|Quyết toán nhuận bút tháng trước]`',
        '4. `:::contract` — Văn bản hợp đồng chính thức:',
        '   `[Tiêu đề|Hợp Đồng Ủy Thác Bản Quyền Tác Phẩm]`',
        '   `[Bên A|Duyệt Văn / Nền tảng]`',
        `   \`[Bên B|${profile.fullName} (Bút danh: ${profile.penName})]\``,
        '   `{Điều|1|Nội dung điều khoản chia 50:50 / Toàn cần...}`',
        '   `[Ngày ký|YYYY-MM-DD]`',
        '   `[Ghi chú|Ghi chú hiệu lực hợp đồng]`',
        '5. `:::forum` — Bài đăng diễn đàn Long Không / Khu bình luận sách:',
        '   `[Chuyên mục|Khu Bình Luận Sách / Long Không]`',
        '   `[Tiêu đề|Tiêu đề bài thảo luận]`',
        '   `[Chủ thớt|Tên ID]`',
        '   `[Thời gian|Vừa xong]`',
        '   `[Nội dung|Nội dung bài đăng chính]`',
        '   `{Lầu|1|ID Độc Giả|Nội dung bình luận tầng 1}`',
        '   `[Lượt phản hồi|42]`',
        '   `[Lượt xem|1280]`',
        '6. `:::weibo` — Bài đăng Weibo:',
        '   `[Tên người dùng|Tên tài khoản]`',
        '   `[Xác thực|Tác giả ký hợp đồng / Blogger văn học mạng]`',
        '   `[Nội dung|Nội dung bài viết kèm #Hashtag#]`',
        '   `[Hình ảnh|Mô tả ảnh đính kèm (nếu có)]`',
        '   `[Chia sẻ|128]` / `[Bình luận|356]` / `[Lượt thích|2450]`',
        '   `{Bình|Tên độc giả|Nội dung bình luận|89}`',
        '7. `:::dashboard` — Bảng số liệu hậu đài tác giả:',
        `   \`[Nền tảng|${profile.platform}]\``,
        `   \`[Tác phẩm|${profile.novelTitle}]\``,
        '   `[Ngày cập nhật|YYYY-MM-DD]`',
        '   `[Tổng số chữ|12,400]`',
        '   `[Cất giữ|186]`',
        '   `[Phiếu đề cử|64]`',
        '   `[Phiếu tháng|0]`',
        '   `[Đặt mua trung bình|Chưa lên VIP]` (chỉ điền số quân đính thật khi ĐÃ LÊN VIP)',
        '   `[Tỷ lệ đọc tiếp|14.2%]`',
        '   `[Xếp hạng|Chưa lọt bảng]`',
        `8. \`:::${assistant.blockTag}\` — Khung chat Trợ lý AI **${assistant.name}** (chỉ dùng \`${assistant.speakerPrefix}Nội dung\` và \`{Tôi|Nội dung}\`).`,
        '9. `<novel_chapter>...</novel_chapter>` (hoặc `:::novel ... :::`) — Khung Trang Bản Thảo Tiểu Thuyết (bắt buộc bọc toàn bộ chính văn từ dòng `Chương X: Tiêu đề chương` đến hết đoạn kết chương; KHÔNG đưa cảnh đời thực hay thẻ `<fate_ui>` vào bên trong thẻ này):',
        '   `<novel_chapter>`',
        '   `Chương 1: Tiêu đề chương truyện`',
        '   `Đoạn chính văn tiểu thuyết 1...`',
        '   `Đoạn chính văn tiểu thuyết 2...`',
        '   `</novel_chapter>`',
        '',
        stylePkg.directives,
      ].join('\n'),
    },
    {
      id: `${WEBNOVEL_BUILTIN_ENTRY_PREFIX}9`,
      name: 'MỤC 6 · Hệ Sinh Thái MXH Trung Quốc, C-Biz, Người Mẫu, Blogger & Giới Thiên Kim Tiểu Thư Đời Thật',
      keywords: [
        'weibo',
        'douyin',
        'tiểu hồng thư',
        'xiaohongshu',
        'bilibili',
        'douban',
        'c-biz',
        'showbiz',
        'minh tinh',
        'người mẫu',
        'siêu mẫu',
        'blogger',
        'vương hồng',
        'thiên kim',
        'tiểu thư',
        'hẹn hò',
        'bar',
        'club',
        'thượng lưu',
        'sự kiện',
        'thảm đỏ',
        'thượng hải',
        'bắc kinh',
        'hàng châu',
        'thâm quyến',
      ],
      constant: true,
      order: 91,
      enabled: true,
      updatedAt: now,
      content: [
        '<rule_Hệ sinh thái MXH_C-Biz_Thượng lưu đời thật>',
        'Quy tắc chống chế tên giả (Tầng hiện thực):',
        '  - TUYỆT ĐỐI KHÔNG tự chế tên minh tinh, idol, người mẫu, blogger, vương hồng hay thiên kim tiểu thư giả khi {{user}} ra ngoài giải trí, đi bar/club, dự sự kiện chuyển thể IP/showbiz, hẹn hò hoặc giao lưu giới thượng lưu.',
        '  - Chủ động đưa các nhân vật, nền tảng và địa điểm đời thật dưới đây xuất hiện tự nhiên, khớp với vị thế, độ nổi tiếng và thành phố hiện tại của {{user}}.',
        '',
        '1. Mạng xã hội & Nền tảng giải trí Trung Quốc:',
        '  - Weibo (Hot Search / Bảng Tìm Kiếm Nóng, Siêu Thoại), Douyin, Tiểu Hồng Thư (Xiaohongshu — nơi quy tụ thiên kim tiểu thư, blogger thời trang/lifestyle, người mẫu), Bilibili (khu giải trí, thời trang, game, âm nhạc), Zhihu, Douban (chấm điểm phim chuyển thể IP), Hupu, Tieba, Kuaishou.',
        '',
        '2. Nữ minh tinh / Diễn viên / Idol C-biz đời thật:',
        '  - Lứa 85 / 90 / 95 / 00: Địch Lệ Nhiệt Ba, Dương Tử, Cúc Tịnh Y, Bạch Lộc, Triệu Lộ Tư, Ngu Thư Hân, Điền Hi Vi, Vương Sở Nhiên, Châu Dã, Trương Tịnh Nghi, Quan Hiểu Đồng, Tống Tổ Nhi, Dương Siêu Việt, Chương Nhược Nam, Triệu Kim Mạch, Lưu Hạo Tồn, Âu Dương Na Na, Lý Nhất Đồng, Trần Đô Linh, Mạnh Tử Nghĩa, Kim Thần, Lý Thấm, Cổ Lực Na Trát, Nghê Ni, Lưu Diệc Phi, Dương Mịch, Triệu Lệ Dĩnh, Đường Yên, Lưu Thi Thi, Cảnh Điềm, Angelababy.',
        '  - Nhóm ca sĩ / Idol: Trình Tiêu, Mạnh Mỹ Kỳ, Ngô Tuyên Nghi, Khổng Tuyết Nhi, Hứa Giai Kỳ, Thẩm Tiểu Đình, Tống Vũ Kỳ (Yuqi), Ninh Nghệ Trác (Ningning), Vương Di Nhân, Thiện Y Thuần, Trương Bích Thần, Đặng Tử Kỳ (G.E.M.), Vu Văn Văn.',
        '',
        '3. Siêu mẫu & Người mẫu thời trang Trung Quốc:',
        '  - Lưu Văn (Liu Wen), Hề Mộng Dao (Ming Xi), Hà Tuệ (Sui He), Thư Bồi, Tôn Phi Phi, Cư Văn Tịnh, Trương Lệ Na, Hạ Tĩnh, Trần Du, Uông Khúc Trì.',
        '',
        '4. Blogger, Hot Girl Mạng (Vương Hồng) & Streamer nổi tiếng:',
        '  - Dịch Mộng Linh, Bành Vương Tử, Tả Ngạn Tiêu Tương, Tuyết Lê, Phương Viên, Lạc Lạc, Châu Dương Thanh, Trương Đại Dịch, Dạ Dạ, Bất Thị Hoa Giáp Phân, Hủ Đoàn Nhi, Chu Tỷ (Zhou Shuyi), Phùng Đề Mạc, Tiểu Đoàn Tử, Bành Thập Lục, Mao Mao Tỷ, Trương Đồng Học, Đổng Vũ Huy, Lý Giai Kỳ, Vi Á, Tử Thất, Trương Tuyết Phong.',
        '',
        '5. Giới Thiên Kim Tiểu Thư, Danh Viện Thượng Lưu & Đời Sống Giải Trí (Hỗ Thượng / Kinh Khuyên / Hàng Châu / Thâm Quyến):',
        '  - Nhân vật: Diêu An Na (Annabel Yao — ái nữ tập đoàn Huawei), Hà Siêu Liên (Laurinda Ho), Hà Siêu Hân (Alice Ho), Dư Vãn Văn (Wendy Yu), Trình Hiểu Nguyệt, Vương Văn Dã, Kỳ Mỹ Hợp, Tần Phấn, Vương Tư Thông.',
        '  - Địa điểm giải trí / hẹn hò thực tế:',
        '    + Thượng Hải: Tân Thiên Địa, Ngoại Bến (The Bund), Tĩnh An, Phố Đông.',
        '    + Bắc Kinh: Tam Lý Đồn, Triều Dương, SKP, Công Thể.',
        '    + Hàng Châu: Tây Hồ, Tiền Giang Tân Thành.',
        '    + Thâm Quyến: Nam Sơn, Phúc Điền.',
        '  - Hoạt động & Sự kiện: Câu lạc bộ siêu xe, du thuyền, phòng VIP private club, golf, đấu giá nghệ thuật và thảm đỏ Đêm Hội Weibo / Đêm Hội Gào Thét iQIYI / Tinh Quang Đại Thưởng Tencent.',
        '</rule_Hệ sinh thái MXH_C-Biz_Thượng lưu đời thật>',
      ].join('\n'),
    },
  ];

  return entries;
}

export function isWebnovelBuiltInEntry(
  entry?: Pick<WorldLorebookEntry, 'id' | 'name'> | null,
): boolean {
  if (!entry) return false;
  const id = String(entry.id || '').trim().toLowerCase();
  return id.startsWith(WEBNOVEL_BUILTIN_ENTRY_PREFIX);
}

export function mergeWithWebnovelBuiltInLorebook(
  existing?: WorldLorebookEntry[] | null,
  profile?: Partial<WebnovelProfile> | null,
): WorldLorebookEntry[] {
  const list = Array.isArray(existing) ? existing : [];
  const customEntries = list.filter((e) => e && !isWebnovelBuiltInEntry(e));
  const existingBuiltInMap = new Map<string, WorldLorebookEntry>();
  for (const e of list) {
    if (e && isWebnovelBuiltInEntry(e)) {
      existingBuiltInMap.set(e.id, e);
    }
  }

  const builtIn = getWebnovelBuiltInLorebookEntries(profile).map((entry) => {
    const prev = existingBuiltInMap.get(entry.id);
    return prev ? { ...entry, enabled: prev.enabled } : entry;
  });

  return [...builtIn, ...customEntries];
}

export function stripWebnovelBuiltInLorebook(
  existing?: WorldLorebookEntry[] | null,
): WorldLorebookEntry[] {
  const list = Array.isArray(existing) ? existing : [];
  return list.filter((entry) => entry && !isWebnovelBuiltInEntry(entry));
}

export function buildWebnovelProfilePromptBlock(
  rawProfile?: Partial<WebnovelProfile> | null,
): string {
  const profile = normalizeWebnovelProfile(rawProfile);
  const assistant = getWebnovelAssistantMeta(profile.assistantId);
  const stylePkg = getWebnovelStylePackage(profile.styleId);
  const platformMeta =
    WEBNOVEL_PLATFORMS.find((p) => p.name === profile.platform) ||
    WEBNOVEL_PLATFORMS[0];

  return [
    `[HỒ SƠ TÁC GIẢ & TÁC PHẨM KHỞI ĐẦU — THEO ĐUỔI ƯỚC MƠ TẠI KHỞI ĐIỂM v${WEBNOVEL_WORLD_VERSION}]`,
    `- Họ tên tác giả: ${profile.fullName} | Bút danh: ${profile.penName} | Giới tính: ${profile.gender} | Tuổi: ${profile.age}`,
    `- Ngoại hình & Thói quen: ${profile.appearance}`,
    `- Nền tảng ký kết / sáng tác: ${profile.platform} (${platformMeta.billingMode} · ${platformMeta.tagline})`,
    `- Tiểu thuyết đang viết: "${profile.novelTitle}" | Thể loại: ${profile.novelGenre}`,
    `- Thẻ phân loại (Tags): ${profile.novelTags.join(', ')}`,
    `- Đại cương cốt truyện: ${profile.novelOutline}`,
    `- Nhân vật chính trong tiểu thuyết: ${profile.novelMainCharacters}`,
    `- Trợ lý viết lách AI đang bật: ${assistant.name} (khung <fate_ui> :::${assistant.blockTag}, tiền tố ${assistant.speakerPrefix} & {Tôi|})`,
    `- Gói Văn Phong Đại Sư (chỉ 1 gói active cho Tầng Tiểu Thuyết): ${stylePkg.label} (${stylePkg.authorName})`,
    '- Thẻ giao diện <fate_ui> chuẩn v1.4: :::wechat, :::notification, :::bank, :::contract, :::forum, :::weibo, :::dashboard, và :::tangyuan / :::zhagao.',
    '- Khung trang bản thảo tiểu thuyết: mỗi khi xuất chính văn chương truyện, bọc toàn bộ từ tiêu đề `Chương X: ...` đến hết đoạn chương trong `<novel_chapter>...</novel_chapter>` (hoặc `:::novel ... :::`); giữ đoạn chuyển tiếp Tầng Hiện Thực ở bên ngoài thẻ.',
  ].join('\n');
}

export function formatWebnovelLaunchPrompt(
  rawProfile?: Partial<WebnovelProfile> | null,
  openingScenario?: string,
): string {
  const profile = normalizeWebnovelProfile(rawProfile);
  const assistant = getWebnovelAssistantMeta(profile.assistantId);
  const stylePkg = getWebnovelStylePackage(profile.styleId);
  const scenario = String(openingScenario || '').trim();

  return [
    `Khởi tạo thế giới **Theo Đuổi Ước Mơ Tại Khởi Điểm v${WEBNOVEL_WORLD_VERSION} (Văn Học Mạng)** với hồ sơ tác giả & tác phẩm chuẩn xác:`,
    buildWebnovelProfilePromptBlock(profile),
    scenario ? `- Bối cảnh mở màn: ${scenario}` : '',
    '',
    '[YÊU CẦU TRIỂN KHAI LƯỢT MỞ MÀN v1.4]:',
    `1. Mở đầu ở Tầng Hiện Thực (ngôi thứ 3 gọi bút danh ${profile.penName} hoặc họ tên ${profile.fullName}, TỐI ĐA 5 câu trần thuật ngắn gọn sắc nét, không tả cảnh lan man).`,
    `2. Hiển thị 1–2 thẻ <fate_ui> chuẩn v1.4: khung chat Trợ lý AI \`:::${assistant.blockTag}\` (dùng \`${assistant.speakerPrefix}\` và \`{Tôi|}\`, KHÔNG lặp lại hội thoại trong văn xuôi) cùng \`:::notification\` hoặc \`:::dashboard\` khởi tạo sách mới "${profile.novelTitle}" ở giai đoạn Khởi Động Lạnh 5 vạn chữ đầu.`,
    `3. Sẵn sàng áp dụng gói văn phong **${stylePkg.authorName}**, cơ chế Miễn trừ kiểm duyệt nền tảng và bọc chính văn vào \`<novel_chapter>...</novel_chapter>\` ngay khi ${profile.penName} bắt tay viết Chương 1 (giữ phần đời thực ở bên ngoài). Không viết hộ quyết định của User.`,
    '4. Cuối lượt BẮT BUỘC xuất đủ bảng HUD văn bản thuần 16 dòng `✍️ [KHỞI ĐIỂM · HỒ SƠ TÁC GIẢ & SÁNG TÁC HUD]` (có dòng `Gợi ý trợ lý` < 30 chữ bằng giọng nói của User; tuyệt đối KHÔNG bọc trong ```markdown), sau đó là `<mvu_state>` và `<lk_choices>`.',
  ]
    .filter(Boolean)
    .join('\n');
}
