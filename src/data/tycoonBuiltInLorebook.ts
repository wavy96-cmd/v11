import type {
  TycoonMode,
  TycoonOriginId,
  TycoonProfile,
  WorldLorebookEntry,
} from '../types/ark';

export const TYCOON_BUILTIN_ENTRY_PREFIX = 'builtin_tycoon_';

export const TYCOON_BUILTIN_LOREBOOK_META = {
  entryCount: 10,
};

export interface TycoonModeOption {
  id: TycoonMode;
  label: string;
  badge: string;
  desc: string;
}

export const TYCOON_MODE_OPTIONS: TycoonModeOption[] = [
  {
    id: 'realistic',
    label: 'Thực Chiến · Bình Thường',
    badge: 'Không Hệ Thống',
    desc: 'Thuần bản lĩnh tài chính, gọi vốn, đánh cổ phiếu, M&A và đấu trí HĐQT theo dòng tiền đời thực.',
  },
  {
    id: 'system',
    label: 'Hệ Thống Dắt Mối · Thần Hào',
    badge: 'Kích Hoạt UID 3',
    desc: 'Mở khóa Hệ Thống Chiến Lược & Dắt Mối Độc Quyền: quét xu hướng thị trường, soi kèo startup/M&A/showbiz/bóng đá/Esports và thưởng vốn mồi.',
  },
];

export interface TycoonOriginPreset {
  id: TycoonOriginId;
  label: string;
  badge: string;
  shortDesc: string;
  defaultIdentityTitle: string;
  defaultCompanyName: string;
  defaultCashBalance: number;
  defaultNetWorth: number;
  defaultCompanyValuation: number;
  defaultOwnershipPercent: number;
  defaultStage: string;
  defaultPortfolio: Array<{
    name: string;
    kind: string;
    stakeOrValue: string;
    status: string;
  }>;
  defaultAssets: string[];
  starterLead: {
    title: string;
    capitalNeeded: string;
    expectedReturn: string;
    riskNote: string;
  };
}

export const TYCOON_ORIGIN_PRESETS: TycoonOriginPreset[] = [
  {
    id: 'founder_garage',
    label: 'Founder Khởi Nghiệp Từ Gara',
    badge: '~$100K',
    shortDesc:
      'Vốn khởi đầu ~$100K, nắm ý tưởng lõi / sản phẩm công nghệ đột phá, tự gọi vốn Seed & Series A.',
    defaultIdentityTitle: 'Founder & CEO',
    defaultCompanyName: 'Aetheris Labs',
    defaultCashBalance: 100_000,
    defaultNetWorth: 500_000,
    defaultCompanyValuation: 500_000,
    defaultOwnershipPercent: 85,
    defaultStage: 'Gara / Pre-Seed',
    defaultPortfolio: [
      {
        name: 'Aetheris Core MVP (Sản phẩm lõi)',
        kind: 'Startup Công nghệ',
        stakeOrValue: '85% cổ phần · Định giá $500K',
        status: 'Đang chuẩn bị Pitch Deck gọi vốn Seed',
      },
    ],
    defaultAssets: [
      'Studio thuê kiêm văn phòng gara',
      'Cụm workstation & thiết bị dev chuyên dụng',
    ],
    starterLead: {
      title: 'Kèo Seed Tech: Nền tảng AI tối ưu chi phí suy luận cho doanh nghiệp vừa',
      capitalNeeded: '$45,000',
      expectedReturn: 'Định giá mục tiêu $4M–$8M sau vòng Seed',
      riskNote: 'Đốt tiền nhanh nếu không chốt được khách hàng B2B trong 90 ngày',
    },
  },
  {
    id: 'wall_street_shark',
    label: 'Cá Mập Quỹ Đầu Tư / Phố Wall',
    badge: '~$3M',
    shortDesc:
      'Vốn thanh khoản ~$3M, chuyên đánh cổ phiếu, bán khống (Short-sell), LBO & thâu tóm thù địch M&A.',
    defaultIdentityTitle: 'Managing Partner · Quỹ Đầu Tư',
    defaultCompanyName: 'Vanguard Apex Capital',
    defaultCashBalance: 3_000_000,
    defaultNetWorth: 12_000_000,
    defaultCompanyValuation: 45_000_000,
    defaultOwnershipPercent: 25,
    defaultStage: 'Quỹ Đầu Tư / Hedge Fund',
    defaultPortfolio: [
      {
        name: 'Vị thế Long NVDA & Semiconductor Index',
        kind: 'Chứng khoán',
        stakeOrValue: '$4.2M danh mục',
        status: 'Đang có lãi +14%',
      },
      {
        name: 'Hồ sơ Short-sell mục tiêu công ty thổi phồng doanh thu',
        kind: 'Bán khống / M&A',
        stakeOrValue: '$1.8M ký quỹ',
        status: 'Đang thu thập bằng chứng kiểm toán',
      },
    ],
    defaultAssets: [
      'Căn hộ cao cấp gần trung tâm tài chính',
      'Mercedes-AMG GT / Porsche 911',
      'Đồng hồ Patek Philippe Calatrava',
    ],
    starterLead: {
      title: 'Kèo Bán Khống / Chênh lệch thông tin báo cáo quý công ty công nghệ sinh học',
      capitalNeeded: '$800,000',
      expectedReturn: 'Lợi nhuận kỳ vọng +65%–140% khi công bố kiểm toán',
      riskNote: 'Rủi ro bị Short Squeeze nếu quỹ lớn khác nhảy vào đỡ giá',
    },
  },
  {
    id: 'chaebol_heir',
    label: 'Thiếu Gia / Ái Nữ Tài Phiệt (Chaebol / Hào Môn)',
    badge: '~$50M+',
    shortDesc:
      'Vốn mặt ~$50M+ cùng cổ phần gia tộc & bất động sản hạng sang, đấu đá quyền kế thừa và bành trướng đế chế.',
    defaultIdentityTitle: 'Phó Chủ Tịch Điều Hành · Người Kế Thừa',
    defaultCompanyName: 'Khang Thịnh Holdings',
    defaultCashBalance: 50_000_000,
    defaultNetWorth: 380_000_000,
    defaultCompanyValuation: 2_500_000_000,
    defaultOwnershipPercent: 12,
    defaultStage: 'Tập đoàn Tài phiệt',
    defaultPortfolio: [
      {
        name: '12% Cổ phần Tập đoàn Gia tộc Khang Thịnh',
        kind: 'Cổ phần Chiến lược',
        stakeOrValue: '$300M vốn hóa',
        status: 'Đang đối đầu phe chú bác trong HĐQT',
      },
      {
        name: 'Quỹ Đầu Tư Mạo Hiểm Riêng (Family Office)',
        kind: 'Private Equity',
        stakeOrValue: '$30M phân bổ',
        status: 'Tìm thương vụ AI / Giải trí độc lập để lập uy tín',
      },
    ],
    defaultAssets: [
      'Penthouse 450m² khu thượng lưu trung tâm',
      'Rolls-Royce Phantom & Ferrari SF90',
      'Richard Mille RM 11-03 & bộ sưu tập đồng hồ Thụy Sĩ',
    ],
    starterLead: {
      title: 'Kèo M&A Liên Ngành: Mua cổ phần chi phối hãng giải trí K-Pop / C-Biz hoặc CLB hạng Nhất',
      capitalNeeded: '$18,000,000',
      expectedReturn: 'Tăng uy tín truyền thông + lợi nhuận IP x3 trong 18 tháng',
      riskNote: 'Phe bảo thủ trong HĐQT gia tộc có thể lấy cớ phản đối nếu lỗ quý đầu',
    },
  },
  {
    id: 'angel_tycoon',
    label: 'Chủ Tịch Tự Do / Nhà Đầu Tư Thiên Thần',
    badge: '~$10M',
    shortDesc:
      'Vốn tự do ~$10M, săn startup kỳ lân, đầu tư bất động sản, mua cổ phần giải trí / bóng đá / Esports.',
    defaultIdentityTitle: 'Chủ Tịch & Nhà Đầu Tư Thiên Thần',
    defaultCompanyName: 'Horizon Global Ventures',
    defaultCashBalance: 10_000_000,
    defaultNetWorth: 35_000_000,
    defaultCompanyValuation: 80_000_000,
    defaultOwnershipPercent: 60,
    defaultStage: 'Quỹ Thiên Thần / Holding',
    defaultPortfolio: [
      {
        name: 'Danh mục 4 Startup Seed (AI & Fintech)',
        kind: 'Angel Equity',
        stakeOrValue: '$18M định giá',
        status: '1 startup chuẩn bị gọi vòng Series A',
      },
      {
        name: 'Bất động sản thương mại cho thuê',
        kind: 'Bất động sản',
        stakeOrValue: '$7M tài sản',
        status: 'Dòng tiền thụ động ổn định',
      },
    ],
    defaultAssets: [
      'Biệt thự hiện đại có hầm xe riêng',
      'Mercedes-AMG G63 Brabus & Porsche Taycan',
      'Audemars Piguet Royal Oak',
    ],
    starterLead: {
      title: 'Kèo Thiên Thần Độc Quyền: Rót vốn vòng sớm cho Studio AI / Esports / IP Văn học mạng',
      capitalNeeded: '$2,500,000',
      expectedReturn: 'Định giá x5–x10 trước vòng Series B',
      riskNote: 'Đội ngũ sáng lập trẻ có nguy cơ bất đồng định hướng nếu không cài điều khoản HĐQT',
    },
  },
];

export const TYCOON_CITY_OPTIONS: string[] = [
  'Silicon Valley (Mỹ)',
  'Phố Wall - New York (Mỹ)',
  'Seoul - Gangnam (Hàn Quốc)',
  'Thượng Hải - Phố Đông (Trung Quốc)',
  'TP.HCM & Hà Nội (Việt Nam)',
];

export const TYCOON_YEAR_PRESETS: number[] = [2026, 2020, 2015, 2010];

export const DEFAULT_TYCOON_PROFILE: TycoonProfile = {
  mode: 'realistic',
  originId: 'founder_garage',
  originLabel: TYCOON_ORIGIN_PRESETS[0].label,
  city: TYCOON_CITY_OPTIONS[0],
  startYear: 2026,
  companyName: TYCOON_ORIGIN_PRESETS[0].defaultCompanyName,
  identityTitle: TYCOON_ORIGIN_PRESETS[0].defaultIdentityTitle,
};

export function getTycoonOriginPreset(
  originId?: TycoonOriginId | string | null,
): TycoonOriginPreset {
  return (
    TYCOON_ORIGIN_PRESETS.find((item) => item.id === originId) ||
    TYCOON_ORIGIN_PRESETS[0]
  );
}

export function normalizeTycoonProfile(
  raw?: Partial<TycoonProfile> | null,
): TycoonProfile {
  const mode: TycoonMode = raw?.mode === 'system' ? 'system' : 'realistic';
  const preset = getTycoonOriginPreset(raw?.originId);
  const parsedYear = Number(raw?.startYear);
  const startYear =
    Number.isFinite(parsedYear) && parsedYear >= 1980 && parsedYear <= 2050
      ? Math.trunc(parsedYear)
      : 2026;
  const city =
    typeof raw?.city === 'string' && raw.city.trim()
      ? raw.city.trim()
      : TYCOON_CITY_OPTIONS[0];
  const companyName =
    typeof raw?.companyName === 'string' && raw.companyName.trim()
      ? raw.companyName.trim()
      : preset.defaultCompanyName;
  const identityTitle =
    typeof raw?.identityTitle === 'string' && raw.identityTitle.trim()
      ? raw.identityTitle.trim()
      : preset.defaultIdentityTitle;

  return {
    mode,
    originId: preset.id,
    originLabel: preset.label,
    city,
    startYear,
    companyName,
    identityTitle,
  };
}

interface RawTycoonLoreDef {
  uid: number;
  comment: string;
  key: string[];
  content: string;
  constant: boolean;
  order: number;
}

// Verbatim 10-entry Lorebook from tycoon_empire_lore_aa312043.json (UIDs 0..9)
const TYCOON_RAW_ENTRIES: RawTycoonLoreDef[] = [
  {
    uid: 0,
    key: [
      'thương trường',
      'tài chính',
      'công nghệ',
      'khởi nghiệp',
      'startup',
      'đầu tư',
      'tập đoàn',
      'tỷ phú',
      'cổ phiếu',
      'm&a',
      'ipo',
    ],
    comment:
      'Quy Tắc Thương Trường Đời Thật, Chống Chế Tên Giả & 2 Chế Độ Chơi (Thực Chiến / Hệ Thống Dắt Mối)',
    content:
      '[Quy tắc Cốt lõi — Thương Trường · Đế Chế Tài Chính & Công Nghệ]\n1. TUYỆT ĐỐI KHÔNG tự chế tên tập đoàn lớn, quỹ đầu tư, sàn chứng khoán, tỷ phú, minh tinh, siêu mẫu, thiên kim tiểu thư, CLB bóng đá hay đội tuyển Esports giả (trừ công ty riêng của {{user}} và nhân vật gốc trong hồ sơ).\n2. Vận hành theo đúng 1 trong 2 Chế độ đã chọn:\n   - Chế độ Thực Chiến (realistic): Không có hệ thống hay bàn tay vàng. Mọi thương vụ, gọi vốn, đánh cổ phiếu, thâu tóm M&A và đấu đá hội đồng quản trị đều vận hành theo logic kinh tế, dòng tiền và nhân mạch thực tế.\n   - Chế độ Hệ Thống Dắt Mối (system): Kích hoạt [💡 HỆ THỐNG DẮT MỐI] — tự động quét xu hướng thị trường, gợi ý ý tưởng startup, soi kèo cổ phiếu/M&A/đầu tư liên ngành (Showbiz, Bóng đá, Esports, IP Văn học mạng) kèm tỷ lệ thành công, vốn cần thiết và rủi ro ẩn để {{user}} quyết định.\n3. Phân tầng thái độ giới thượng lưu & thương trường:\n   - Cá mập Phố Wall / Chủ tịch Chaebol / Tỷ phú công nghệ: Thực dụng, sắc bén, tôn trọng người nắm vốn lớn, công nghệ lõi hoặc lợi ích trao đổi ngang hàng.\n   - Giới nghệ sĩ, siêu mẫu, blogger & thiên kim tiểu thư: Tương tác tự nhiên theo vị thế tài chính, sức ảnh hưởng truyền thông và độ chịu chơi của {{user}} tại các sự kiện, tiệc VIP hoặc thương vụ tài trợ.',
    constant: true,
    order: 100,
  },
  {
    uid: 1,
    key: [
      'phố wall',
      'wall street',
      'silicon valley',
      'seoul',
      'chaebol',
      'thượng hải',
      'bắc kinh',
      'việt nam',
      'quỹ đầu tư',
      'ngân hàng',
      'tập đoàn',
    ],
    comment:
      'Bản Đồ Tập Đoàn, Quỹ Đầu Tư, Sàn Chứng Khoán & Tỷ Phú Toàn Cầu Đời Thật',
    content:
      '[Hệ Sinh Thái Tài Chính & Công Nghệ Toàn Cầu Đời Thật]\n- Mỹ (Silicon Valley & Phố Wall — Sàn NASDAQ, NYSE):\n  + Big Tech & AI: Apple, NVIDIA (Jensen Huang), Microsoft, OpenAI (Sam Altman), Tesla & SpaceX (Elon Musk), Meta (Mark Zuckerberg), Google/Alphabet, Amazon (Jeff Bezos).\n  + Quỹ đầu tư & Ngân hàng: Sequoia Capital, Andreessen Horowitz (a16z), Y Combinator, SoftBank Vision Fund (Masayoshi Son), BlackRock, Blackstone, Goldman Sachs, JP Morgan, Morgan Stanley, Berkshire Hathaway (Warren Buffett).\n- Hàn Quốc (Seoul / Gangnam — Sàn KOSPI):\n  + Tứ đại Chaebol: Samsung (Lee Jae-yong), SK Group, Hyundai Motor, LG; cùng Naver, Kakao, HYBE, Krafton.\n- Trung Quốc (Thượng Hải / Bắc Kinh / Hàng Châu / Thâm Quyến — Sàn HKEX, SSE):\n  + Tập đoàn công nghệ & vốn: Tencent (Mã Hóa Đằng), ByteDance (Trương Nhất Minh), Alibaba (Jack Ma), Huawei, Xiaomi (Lôi Quân), BYD, CATL, NetEase, Bilibili, Tập đoàn Duyệt Văn.\n- Việt Nam (TP.HCM / Hà Nội — Sàn HOSE): Vingroup, FPT, Masan, Techcombank, Vietcombank, VNG và hệ sinh thái startup công nghệ/F&B/bất động sản.',
    constant: true,
    order: 99,
  },
  {
    uid: 2,
    key: [
      'gọi vốn',
      'seed',
      'series a',
      'unicorn',
      'kỳ lân',
      'ipo',
      'bán khống',
      'short',
      'thâu tóm',
      'm&a',
      'hội đồng quản trị',
      'cổ phần',
      'sec',
    ],
    comment:
      'Cơ Chế Khởi Nghiệp, Gọi Vốn, Chứng Khoán, Bán Khống & Thâu Tóm M&A',
    content:
      '[Luật Chơi Tài Chính, Startup & Đấu Đá Doanh Nghiệp]\n1. Lộ trình Startup -> Đế chế: Gara / Pre-Seed -> Seed Round -> Series A / B / C -> Kỳ Lân (Unicorn, định giá $1B+) -> Decacorn ($10B+) -> IPO rung chuông sàn NASDAQ / NYSE / HKEX.\n2. Quyền lực Cổ phần & Hội đồng quản trị (HĐQT): Pha loãng cổ phần qua các vòng gọi vốn; cấu trúc cổ phiếu đa quyền biểu quyết (Dual-class shares) để nhà sáng lập giữ quyền kiểm soát; nguy cơ bị quỹ đầu tư liên kết lật đổ nếu doanh thu lao dốc.\n3. Chiến thuật Phố Wall: Đánh cổ phiếu theo tin tức/báo cáo tài chính, bán khống (Short-sell) công ty gian lận, mua lại bằng đòn bẩy nợ (LBO), thâu tóm thù địch (Hostile Takeover), bẫy thuốc độc (Poison Pill) và đối mặt với thanh tra Ủy ban Chứng khoán (SEC).',
    constant: false,
    order: 98,
  },
  {
    uid: 3,
    key: [
      'hệ thống',
      'dắt mối',
      'kèo',
      'ý tưởng',
      'nhiệm vụ',
      'quét thị trường',
      'cơ hội',
      'thần hào',
    ],
    comment:
      'Cơ Chế Hệ Thống Dắt Mối Ý Tưởng & Kèo Thương Vụ (Chỉ Bật Ở Chế Độ Hệ Thống)',
    content:
      "[Cơ Chế Hệ Thống Dắt Mối — Chỉ kích hoạt khi tycoonMode === 'system']\n- Khi {{user}} tìm kiếm cơ hội mới hoặc bước sang giai đoạn tài chính mới, Hệ Thống tự động quét dữ liệu thị trường và xuất khối [💡 HỆ THỐNG DẮT MỐI] gồm 1–2 kèo cụ thể:\n  + Kèo Ý tưởng Startup / Sản phẩm đột phá (AI, phần mềm, thời trang, F&B, game, giải trí).\n  + Kèo Tài chính / M&A (cổ phiếu sắp bùng nổ, công ty đang bị định giá thấp, suất mua cổ phần CLB bóng đá / đội tuyển Esports / bản quyền IP).\n- Mỗi kèo ghi rõ: [Tên kèo] | [Vốn cần thiết] | [Biên lợi nhuận / Định giá dự kiến] | [Rủi ro ẩn].\n- Hoàn thành thương vụ lớn giúp mở khóa phần thưởng: vốn mồi, nhân tài quản lý cấp S hoặc thông tin nội bộ thị trường. (Nếu ở Chế độ Thực Chiến `realistic`, tuyệt đối không kích hoạt mục này).",
    constant: false,
    order: 97,
  },
  {
    uid: 4,
    key: [
      'showbiz',
      'giải trí',
      'hãng đĩa',
      'công ty giải trí',
      'idol',
      'minh tinh',
      'ca sĩ',
      'rapper',
      'met gala',
      'grammy',
      'cannes',
      'hẹn hò',
      'đầu tư phim',
    ],
    comment:
      'Giao Thoa & Đầu Tư Showbiz Toàn Cầu (US-UK, K-Pop, C-Biz — Chọn Lọc Đời Thật)',
    content:
      '[Đầu Tư & Giao Thoa Giới Giải Trí Toàn Cầu Đời Thật]\nKhi {{user}} đầu tư vào công ty giải trí, hãng đĩa, sản xuất phim/concert, tài trợ sự kiện hoặc giao lưu tiệc VIP:\n- Hãng đĩa & Công ty giải trí: Universal Music, Sony Music, Warner Music; Cactus Jack (Travis Scott), OVO Sound (Drake), Roc Nation (Jay-Z), 88rising; Big 4 K-Pop (HYBE, SM, YG, JYP, The Black Label).\n- Siêu sao US-UK & Hollywood: Travis Scott, Drake, Kendrick Lamar, The Weeknd, Rihanna, Taylor Swift, Billie Eilish, Dua Lipa, Sabrina Carpenter, Timothée Chalamet, Zendaya, Margot Robbie, Leonardo DiCaprio.\n- Idol & Sao Hàn Quốc: Jennie, Jisoo, Rosé, Lisa (BLACKPINK), Karina, Winter (aespa), Jang Wonyoung (IVE), IU, Suzy, G-Dragon, Jungkook, V (BTS), Cha Eun-woo, Song Hye-kyo, Han So-hee, Go Youn-jung.\n- Minh tinh C-Biz (Trung Quốc): Địch Lệ Nhiệt Ba, Dương Mịch, Triệu Lệ Dĩnh, Lưu Diệc Phi, Nghê Ni, Bạch Lộc, Triệu Lộ Tư, Ngu Thư Hân, Dương Tử, Cúc Tịnh Y, Điền Hi Vi, Vương Sở Nhiên, Châu Dã, Trương Tịnh Nghi, Chương Nhược Nam; Tiêu Chiến, Vương Nhất Bác, Châu Kiệt Luân, Vương Gia Nhĩ (Jackson Wang).\n- Sự kiện thảm đỏ quyền lực: Met Gala (New York), LHP Cannes, Grammy, Đêm Hội Weibo, Tinh Quang Đại Thưởng Tencent, Đêm Hội Gào Thét iQIYI.',
    constant: false,
    order: 96,
  },
  {
    uid: 5,
    key: [
      'bóng đá',
      'clb',
      'câu lạc bộ',
      'mua clb',
      'premier league',
      'la liga',
      'champions league',
      'tài trợ áo đấu',
      'cầu thủ',
      'chuyển nhượng',
    ],
    comment:
      'Đầu Tư Thể Thao & Bóng Đá Đỉnh Cao (CLB Châu Âu, Siêu Sao & Đại Lý Đời Thật)',
    content:
      "[Kinh Tế Bóng Đá & Thương Vụ Mua Lại / Tài Trợ CLB Đời Thật]\nKhi {{user}} đàm phán mua cổ phần/thâu tóm CLB bóng đá, ký hợp đồng tài trợ áo đấu hoặc mời siêu sao làm đại sứ thương hiệu:\n- Các CLB hàng đầu: Man City (Pep Guardiola, Haaland, Rodri, Foden), Arsenal (Mikel Arteta, Saka, Ødegaard, Declan Rice), Liverpool (Salah, Van Dijk), Chelsea (Cole Palmer), Man Utd (Bruno Fernandes, Mainoo); Real Madrid (Mbappé, Vinícius Jr, Jude Bellingham), FC Barcelona (Lamine Yamal, Pedri), Bayern Munich (Harry Kane, Musiala), PSG (Dembélé, Hakimi), Inter Milan, AC Milan, Inter Miami (Messi), Al-Nassr (Cristiano Ronaldo).\n- Siêu cò & Truyền thông chuyển nhượng: Jorge Mendes, Pini Zahavi, Rafaela Pimenta, Fabrizio Romano ('Here we go!'), David Ornstein.\n- Kinh tế CLB: Giá trị mua lại CLB Ngoại Hạng Anh/La Liga từ €300M đến €5B+; nguồn thu từ bản quyền truyền hình, vé VIP Champions League, tài trợ ngực áo (Nike, Adidas, Puma) và bán áo đấu toàn cầu.",
    constant: false,
    order: 95,
  },
  {
    uid: 6,
    key: [
      'esports',
      'liên minh',
      'lol',
      'đội tuyển',
      'mua đội',
      'lck',
      'lpl',
      't1',
      'gen.g',
      'blg',
      'gam',
      'faker',
      'gaming',
    ],
    comment:
      'Đầu Tư Esports, Gaming & Các Đội Tuyển Hàng Đầu 2026 (LCK, LPL, LEC, LCP/VCS)',
    content:
      '[Hệ Sinh Thái Đầu Tư Esports & Gaming Toàn Cầu (Mốc 2026)]\nKhi {{user}} đầu tư mua suất franchise, tài trợ đội tuyển Esports hoặc tổ chức giải đấu:\n- LCK (Hàn Quốc): T1 (6 cúp CKTG — Faker, Doran, Oner, Peyz, Keria), Gen.G (Chovy, Kiin, Canyon, Ruler), Hanwha Life Esports (ĐKVĐ MSI 2026 — Zeus, Kanavi, Zeka, Gumayusi, Delight), Dplus KIA (ShowMaker), KT Rolster (Bdd).\n- LPL (Trung Quốc): Bilibili Gaming / BLG (ĐKVĐ CKTG 2026 tại New York — Bin, Xun, Knight, Viper, ON), Top Esports (369, JackeyLove), JD Gaming (GALA), Invictus Gaming (Rookie, Meiko), Weibo Gaming (Xiaohu, Elk).\n- Phương Tây & Việt Nam: G2 Esports (Caps), Karmine Corp, Cloud9, Team Liquid; GAM Esports (Levi, Kiaya), Team Secret Whales (LCP/VCS).\n- Giá trị thương mại: Suất franchise LCK/LPL trị giá $10M–$30M+; kiếm tiền từ tài trợ phần cứng/xe sang, bán merchandise, streaming và bản quyền phát sóng.',
    constant: false,
    order: 94,
  },
  {
    uid: 7,
    key: [
      'văn học mạng',
      'ip',
      'chuyển thể',
      'khởi điểm',
      'duyệt văn',
      'tấn giang',
      'phiên xoay',
      'weibo',
      'douyin',
      'tiểu hồng thư',
      'xiaohongshu',
      'blogger',
      'vương hồng',
      'streamer',
    ],
    comment:
      'Đầu Tư Nền Tảng Văn Học Mạng, Chuyển Thể IP, MXH & KOL/Streamer Đời Thật',
    content:
      '[Kinh Tế IP Văn Học Mạng, MXH & Creator Đời Thật]\nKhi {{user}} mua bản quyền chuyển thể IP (phim ảnh, hoạt hình, game, phim ngắn), chạy chiến dịch truyền thông hoặc làm việc với KOL/Streamer:\n- Nền tảng IP & MXH Trung Quốc: Tập đoàn Duyệt Văn (Khởi Điểm), Tấn Giang, Phiên Xoay / Cà Chua (ByteDance); Weibo (Hot Search), Douyin, Tiểu Hồng Thư (Xiaohongshu), Bilibili, Douban. Giá mua siêu IP từ 500 vạn đến hàng chục triệu tệ.\n- Blogger, Vương Hồng & Streamer Trung Quốc: Dịch Mộng Linh, Bành Vương Tử, Châu Dương Thanh, Lý Giai Kỳ, Đổng Vũ Huy, Chu Thục Di (Zhou Shuyi), Phùng Đề Mạc, Trương Tuyết Phong, Hà Đồng Học.\n- Streamer & Creator Quốc tế / Hàn Quốc: Kai Cenat, IShowSpeed, Pokimane, Wisdom Kaye, Emma Chamberlain, Nara Smith; Song Ji-a (Freezia), Pony, Dex.',
    constant: false,
    order: 93,
  },
  {
    uid: 8,
    key: [
      'thiên kim',
      'tiểu thư',
      'danh viện',
      'siêu mẫu',
      'người mẫu',
      'tiệc vip',
      'private club',
      'bar',
      'hẹn hò',
      'thượng lưu',
      'tân thiên địa',
      'tam lý đồn',
      'beverly hills',
      'cheongdam',
    ],
    comment:
      'Giới Thiên Kim Tiểu Thư, Siêu Mẫu & Tọa Độ Ăn Chơi Thượng Lưu Toàn Cầu',
    content:
      '[Giới Thiên Kim Tiểu Thư, Siêu Mẫu & Tọa Độ VIP Toàn Cầu]\n- Thiên kim tiểu thư & Danh viện thượng lưu: Diêu An Na (Annabel Yao — ái nữ Huawei), Hà Siêu Liên (Laurinda Ho), Hà Siêu Hân (Alice Ho), Dư Vãn Văn (Wendy Yu), Trình Hiểu Nguyệt, Vương Văn Dã, Kỳ Mỹ Hợp; thiếu gia Tần Phấn, Vương Tư Thông.\n- Siêu mẫu quốc tế & Trung Quốc: Bella Hadid, Gigi Hadid, Kendall Jenner, Hailey Bieber, Kaia Gerber, Lưu Văn (Liu Wen), Hề Mộng Dao (Ming Xi), Hà Tuệ (Sui He), Tôn Phi Phi, Hạ Tĩnh.\n- Tọa độ ăn chơi & hẹn hò VIP thực tế:\n  + New York & LA: Zero Bond, Casa Cipriani, Carbone, Penthouse view Central Park / Tribeca; Nobu Malibu, Chateau Marmont, Delilah, Beverly Hills / Bel Air.\n  + Thượng Hải & Bắc Kinh: Tân Thiên Địa, Ngoại Bến (The Bund), Tĩnh An, Phố Đông (Thang Thần Nhất Phẩm); Tam Lý Đồn, Triều Dương, SKP, Công Thể.\n  + Seoul & Châu Âu: Cheongdam-dong, Hannam The Hill, Nine One Hannam, Signiel Residences; Ritz Paris, Hotel Costes, du thuyền Monaco / Saint-Tropez / Ibiza / Dubai.',
    constant: false,
    order: 92,
  },
  {
    uid: 9,
    key: [
      'xa xỉ',
      'lvmh',
      'kering',
      'siêu xe',
      'chuyên cơ',
      'du thuyền',
      'đồng hồ',
      'đấu giá',
      'forbes',
      'bloomberg',
      'wsj',
      'tài sản',
    ],
    comment:
      'Đế Chế Xa Xỉ, Siêu Xe, Chuyên Cơ & Truyền Thông Kinh Tế Toàn Cầu',
    content:
      "[Tài Sản Tỷ Phú, Đế Chế Xa Xỉ & Truyền Thông Kinh Tế]\n- Tập đoàn xa xỉ & Đồng hồ tỷ phú: LVMH (Louis Vuitton, Dior, Tiffany, Bulgari), Kering (Gucci, Balenciaga, YSL, Bottega Veneta), Hermès, Chanel, Prada; đồng hồ Richard Mille, Patek Philippe, Audemars Piguet, Rolex, Jacob & Co.\n- Di chuyển & Bộ sưu tập: Chuyên cơ riêng (Gulfstream G700, Bombardier Global 7500), siêu du thuyền 80m+, siêu xe (Bugatti, Ferrari, Lamborghini, McLaren, Rolls-Royce Cullinan/Phantom, Mercedes-AMG G63 Brabus); đấu giá nghệ thuật Sotheby's & Christie's.\n- Truyền thông Kinh tế & Xếp hạng: Forbes (Bảng xếp hạng Tỷ phú Real-Time), Bloomberg, Wall Street Journal (WSJ), Financial Times, CNBC, TechCrunch, Diễn đàn Kinh tế Thế giới Davos.",
    constant: false,
    order: 91,
  },
];

export function getTycoonBuiltInLorebookEntries(
  profile?: Partial<TycoonProfile> | null,
): WorldLorebookEntry[] {
  const normalized = normalizeTycoonProfile(profile);
  const now = Date.now();
  return TYCOON_RAW_ENTRIES.map((raw) => ({
    id: `${TYCOON_BUILTIN_ENTRY_PREFIX}${raw.uid}`,
    name: raw.comment,
    keywords: [...raw.key],
    content: raw.content,
    // UID 3 (Hệ Thống Dắt Mối) MUST only enable when tycoonMode === 'system'
    enabled: raw.uid === 3 ? normalized.mode === 'system' : true,
    constant: raw.constant,
    order: raw.order,
    updatedAt: now,
  }));
}

export function stripTycoonBuiltInLorebook(
  entries: WorldLorebookEntry[] = [],
): WorldLorebookEntry[] {
  return (entries || []).filter(
    (entry) => !String(entry?.id || '').startsWith(TYCOON_BUILTIN_ENTRY_PREFIX),
  );
}

export function mergeWithTycoonBuiltInLorebook(
  existing: WorldLorebookEntry[] = [],
  profile?: Partial<TycoonProfile> | null,
): WorldLorebookEntry[] {
  const builtIn = getTycoonBuiltInLorebookEntries(profile);
  const userCustom = stripTycoonBuiltInLorebook(existing);
  return [...builtIn, ...userCustom];
}

export function buildTycoonProfilePromptBlock(
  profile?: Partial<TycoonProfile> | null,
): string {
  const p = normalizeTycoonProfile(profile);
  const preset = getTycoonOriginPreset(p.originId);
  const modeLabel =
    p.mode === 'system'
      ? 'Chế độ Hệ Thống Dắt Mối · Thần Hào Thương Nghiệp (system)'
      : 'Chế độ Thực Chiến · Bình Thường (realistic)';

  return [
    '[HỒ SƠ KHỞI NGHIỆP & CHẾ ĐỘ THƯƠNG TRƯỜNG — BẮT BUỘC TUÂN THỦ 100%]',
    `- Chế độ chơi đang chọn: ${modeLabel}`,
    p.mode === 'system'
      ? '- Quy tắc Chế độ Hệ Thống Dắt Mối: ĐƯỢC PHÉP kích hoạt [💡 HỆ THỐNG DẮT MỐI] — quét xu hướng thị trường, gợi ý 1–2 kèo startup/chứng khoán/M&A/liên ngành cụ thể (vốn cần thiết, biên lợi nhuận, rủi ro ẩn) và thưởng vốn mồi / nhân tài / tin nội bộ khi chốt deal.'
      : '- Quy tắc Chế độ Thực Chiến (realistic): TUYỆT ĐỐI KHÔNG xuất hiện Hệ Thống, bảng nhiệm vụ thần hào, bàn tay vàng hay buff siêu nhiên. Mọi thương vụ, gọi vốn, đánh cổ phiếu, M&A và đấu trí HĐQT phải vận hành thuần logic kinh tế, dòng tiền và nhân mạch thực tế. Dòng `💡 Kèo Hệ Thống` trong HUD phải ghi "Tắt (Chế độ Thực Chiến)".',
    `- Xuất thân: ${preset.label} (${preset.shortDesc})`,
    `- Chiến trường khởi đầu: ${p.city} | Năm khởi đầu: ${p.startYear}`,
    `- Chức danh / Vị thế: ${p.identityTitle || preset.defaultIdentityTitle} tại ${p.companyName || preset.defaultCompanyName}`,
    `- Quy mô tài chính khởi điểm tương ứng xuất thân: Tiền mặt khả dụng ~$${preset.defaultCashBalance.toLocaleString('en-US')} | Net Worth ~$${preset.defaultNetWorth.toLocaleString('en-US')} | Giai đoạn: ${preset.defaultStage}.`,
    '- Cấm tuyệt đối rò rỉ dữ liệu cổ trang/kiếm hiệp/showbiz/bóng đá/văn học mạng không liên quan; chỉ dùng tập đoàn, quỹ đầu tư, sàn chứng khoán, tỷ phú, sao, CLB & đội tuyển đời thật theo bối cảnh.',
    p.mode === 'system'
      ? '- Khung UI Card tự động: bọc bảng giao dịch M&A / danh mục đầu tư / báo cáo tài chính vào `:::dashboard`, tin kinh tế Bloomberg / WSJ / Forbes vào `:::news`, tin nhắn đối tác / thư ký vào `:::chat`, và gợi ý kèo [HỆ THỐNG DẮT MỐI] vào `:::system`.'
      : '- Khung UI Card tự động: bọc bảng giao dịch M&A / danh mục đầu tư / báo cáo tài chính vào `:::dashboard`, tin kinh tế Bloomberg / WSJ / Forbes vào `:::news`, và tin nhắn đối tác / thư ký vào `:::chat`.',
  ].join('\n');
}
