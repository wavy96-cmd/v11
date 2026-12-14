import type {
  MvuObjectiveItem,
  MvuRumorItem,
  MvuSnapshot,
  WorldLorebookEntry,
} from '../types/ark';
import {
  normalizeMvuEntityKey,
  resolveMvuRumorStatusTone,
} from '../utils/mvuState';

export const WUXIA_WORLD_MAP_IMAGE_URL =
  '/assets/aistudio/d02058cd-a0f9-404d-9adf-5125f2209595_67a5ced4.webp';

export type WuxiaMapCategory = 'city' | 'town' | 'sect';

export type WuxiaSubZoneDanger = 'safe' | 'caution' | 'danger' | 'forbidden';

export type WuxiaBlueprintLayout =
  | 'city_grid'
  | 'water_city'
  | 'mountain_sect'
  | 'cliff_citadel'
  | 'island'
  | 'valley'
  | 'frontier_post';

export type WuxiaSubZoneIconKind =
  | 'gate'
  | 'hall'
  | 'market'
  | 'tavern'
  | 'dock'
  | 'garrison'
  | 'library'
  | 'forbidden'
  | 'road'
  | 'garden';

export interface WuxiaSubZone {
  id: string;
  name: string;
  shortLabel?: string;
  description: string;
  danger: WuxiaSubZoneDanger;
  icon: WuxiaSubZoneIconKind;
  /** Position inside the Tier-2 architectural schematic (0..100%) */
  bx: number;
  by: number;
  /** Optional aliases to auto-highlight current sub-zone from destiny.location */
  aliases?: string[];
}

export interface WuxiaBlueprintEdge {
  from: string;
  to: string;
  dashed?: boolean;
}

export interface WuxiaMapLocation {
  id: string;
  name: string;
  /** Short crisp label for crowded pins on Tier-1 map */
  mapLabel: string;
  category: WuxiaMapCategory;
  region: string;
  summary: string;
  /** Exact coordinates on the antique Ming map image (% X, % Y) */
  x: number;
  y: number;
  blueprintLayout: WuxiaBlueprintLayout;
  /** Optional high-resolution regional map artwork for Tier-2 interactive view */
  detailMapImage?: string;
  detailMapWidth?: number;
  detailMapHeight?: number;
  aliases: string[];
  subZones?: WuxiaSubZone[];
  edges?: WuxiaBlueprintEdge[];
}

export interface WuxiaLocationAlertInfo {
  hasAlert: boolean;
  hotRumors: MvuRumorItem[];
  relatedRumors: MvuRumorItem[];
  relatedObjectives: MvuObjectiveItem[];
  wantedNotice: string | null;
}

export const WUXIA_DANGER_META: Record<
  WuxiaSubZoneDanger,
  {
    label: string;
    shortLabel: string;
    textClass: string;
    bgClass: string;
    borderClass: string;
    dotColor: string;
  }
> = {
  safe: {
    label: 'An toàn · Khu vực có trật tự',
    shortLabel: 'An toàn',
    textClass: 'text-emerald-300',
    bgClass: 'bg-emerald-500/15',
    borderClass: 'border-emerald-400/35',
    dotColor: '#34d399',
  },
  caution: {
    label: 'Cảnh giác · Giang hồ phức tạp',
    shortLabel: 'Cảnh giác',
    textClass: 'text-amber-300',
    bgClass: 'bg-amber-500/15',
    borderClass: 'border-amber-400/35',
    dotColor: '#fbbf24',
  },
  danger: {
    label: 'Nguy hiểm · Dễ nổ ra xung đột',
    shortLabel: 'Nguy hiểm',
    textClass: 'text-orange-300',
    bgClass: 'bg-orange-500/15',
    borderClass: 'border-orange-400/40',
    dotColor: '#fb923c',
  },
  forbidden: {
    label: 'Cấm địa cực nguy · Thập tử nhất sinh',
    shortLabel: 'Cấm địa cực nguy',
    textClass: 'text-rose-300',
    bgClass: 'bg-rose-500/18',
    borderClass: 'border-rose-400/45',
    dotColor: '#fb7185',
  },
};

export const WUXIA_CATEGORY_META: Record<
  WuxiaMapCategory,
  {
    label: string;
    shortLabel: string;
    accentText: string;
    pinFill: string;
    pinRing: string;
  }
> = {
  city: {
    label: 'Ngũ Đại Thành Thị',
    shortLabel: 'Đại Thành',
    accentText: 'text-amber-300',
    pinFill: 'bg-amber-400',
    pinRing: 'ring-amber-300/80',
  },
  town: {
    label: 'Dịch Trạm & Thôn Trấn',
    shortLabel: 'Thôn Trấn',
    accentText: 'text-sky-300',
    pinFill: 'bg-sky-400',
    pinRing: 'ring-sky-300/80',
  },
  sect: {
    label: 'Môn Phái & Thế Lực',
    shortLabel: 'Môn Phái',
    accentText: 'text-emerald-300',
    pinFill: 'bg-emerald-400',
    pinRing: 'ring-emerald-300/80',
  },
};

export const WUXIA_WORLD_MAP_LOCATIONS: WuxiaMapLocation[] = [
  // ======================== NGŨ ĐẠI THÀNH THỊ (5) ========================
  {
    id: 'kim-lang',
    name: 'Kim Lăng',
    mapLabel: 'Kim Lăng',
    category: 'city',
    region: 'Giang Nam · Đế Đô Cổ Kính',
    summary:
      'Đế đô phồn hoa bậc nhất Giang Nam với Hoàng Thành Đông Thành, Tổng Đà Cẩm Y Vệ, Ngõ Hạnh Hoa mở sàn Đấu Giá Đại Minh, Bến Thượng Tân Hà thông Thái Hồ và dãy Tử Kim Sơn uy nghiêm.',
    x: 72,
    y: 56,
    blueprintLayout: 'water_city',
    detailMapImage: '/assets/aistudio/Jinling_Map_01e14e68.webp',
    detailMapWidth: 1000,
    detailMapHeight: 1000,
    aliases: [
      'kim lang',
      'nam kinh',
      'tan hoai',
      'ngo hanh hoa',
      'thuong tan ha',
      'tu kim son',
      'tran phu tu',
      'truong phong tieu cuc',
    ],
    subZones: [
      {
        id: 'kim-lang-hoang-thanh',
        name: 'Hoàng Thành Kim Lăng & Cung Cấm Đông Thành',
        shortLabel: 'Hoàng Thành Kim Lăng',
        description:
          'Quần thể đại nội đồ sộ nằm phía Đông hào nước trung tâm, tường cao hào sâu với đại nội thị vệ canh phòng nghiêm ngặt nhất cố đô Đại Minh.',
        danger: 'forbidden',
        icon: 'gate',
        bx: 72,
        by: 48,
        aliases: ['hoang thanh kim lang', 'cung cam dong thanh', 'dai noi kim lang'],
      },
      {
        id: 'kim-lang-cam-y-ve',
        name: 'Tổng Đà Cẩm Y Vệ & Trấn Phủ Tư',
        shortLabel: 'Cẩm Y Vệ · Trấn Phủ Tư',
        description:
          'Khu dinh thự kiên cố có hào nước riêng ngay phía Nam Hoàng Thành, đại bản doanh chỉ huy các toán tuần tra Phi Ngư Phục đeo Tú Xuân Đao. Kẻ mang Lệnh Truy Nã bén mảng tới sẽ lập tức bị vây bắt.',
        danger: 'forbidden',
        icon: 'garrison',
        bx: 68,
        by: 68,
        aliases: [
          'tong da cam y ve',
          'cam y ve kim lang',
          'tran phu tu',
          'nha mon kim lang',
        ],
      },
      {
        id: 'kim-lang-ngo-hanh-hoa',
        name: 'Ngõ Hạnh Hoa — Chợ Đen & Đấu Giá Đại Minh',
        shortLabel: 'Ngõ Hạnh Hoa',
        description:
          'Khu phố thị sầm uất ở nửa Nam nội thành, nơi mở sàn Đấu Giá Đại Minh và Chợ Đen giao dịch tàn quyển bí kíp cổ phổ, thần binh thất truyền và kỳ dược bằng Quan Ngân.',
        danger: 'danger',
        icon: 'market',
        bx: 48,
        by: 62,
        aliases: ['ngo hanh hoa', 'cho den', 'dau gia dai minh', 'dau gia'],
      },
      {
        id: 'kim-lang-truong-phong',
        name: 'Nội Thành Bắc & Trường Phong Tiêu Cục',
        shortLabel: 'Trường Phong Tiêu Cục',
        description:
          'Trung tâm thương mại, tửu lâu, khách điếm và tổng bộ Trường Phong Tiêu Cục ở khu vực phía Bắc sông Tần Hoài. Phù hợp nghỉ chân, nghe ngóng phong thanh hoặc nhận áp tiêu.',
        danger: 'safe',
        icon: 'hall',
        bx: 44,
        by: 42,
        aliases: [
          'noi thanh bac',
          'truong phong tieu cuc',
          'truong phong',
          'tieu cuc',
          'tuu lau',
          'khach diem',
        ],
      },
      {
        id: 'kim-lang-ben-tan-hoai',
        name: 'Bến Thượng Tân Hà & Cửa Ngõ Thái Hồ',
        shortLabel: 'Bến Thượng Tân Hà',
        description:
          'Bến thuyền lớn hướng ra vùng sông nước phía Tây Kim Lăng, tuyến đường thủy huyết mạch thông thẳng về Thái Hồ, Tô Châu và Thiên Đăng Trấn, luôn đông đúc thương thuyền lẫn tai mắt giang hồ.',
        danger: 'caution',
        icon: 'dock',
        bx: 28,
        by: 46,
        aliases: [
          'ben thuong tan ha',
          'thuong tan ha',
          'ben tan hoai',
          'tan hoai',
          'cua ngo thai ho',
        ],
      },
      {
        id: 'kim-lang-tu-kim-son',
        name: 'Tử Kim Sơn & Đền Đài Đông Bắc',
        shortLabel: 'Tử Kim Sơn',
        description:
          'Khu kiến trúc cổ tọa lạc trên dãy núi phía Đông Bắc thành, địa thế hiểm yếu u tĩnh — nơi lý tưởng cho các cuộc mật đàm bí mật, hẹn đấu sinh tử hoặc tầm sư gặp kỳ ngộ.',
        danger: 'danger',
        icon: 'road',
        bx: 81,
        by: 28,
        aliases: ['tu kim son', 'den dai dong bac', 'dong bac kim lang'],
      },
      {
        id: 'kim-lang-co-lam',
        name: 'Ngoại Thành Cổ Lâm & Trang Viên Nam Môn',
        shortLabel: 'Ngoại Thành Cổ Lâm',
        description:
          'Quần thể sơn trang và rừng rậm phía Nam thành Kim Lăng, đường mòn khuất nẻo thích hợp ẩn thân và làm lối rút lui an toàn tránh sự truy lùng gắt gao của quan phủ.',
        danger: 'caution',
        icon: 'garden',
        bx: 34,
        by: 83,
        aliases: [
          'ngoai thanh co lam',
          'co lam',
          'trang vien nam mon',
          'nam mon kim lang',
          'ngoai thanh kim lang',
        ],
      },
    ],
    edges: [
      { from: 'kim-lang-ben-tan-hoai', to: 'kim-lang-truong-phong' },
      { from: 'kim-lang-truong-phong', to: 'kim-lang-ngo-hanh-hoa' },
      { from: 'kim-lang-truong-phong', to: 'kim-lang-hoang-thanh', dashed: true },
      { from: 'kim-lang-hoang-thanh', to: 'kim-lang-cam-y-ve', dashed: true },
      { from: 'kim-lang-hoang-thanh', to: 'kim-lang-tu-kim-son', dashed: true },
      { from: 'kim-lang-ngo-hanh-hoa', to: 'kim-lang-co-lam' },
    ],
  },
  {
    id: 'to-chau',
    name: 'Tô Châu',
    mapLabel: 'Tô Châu',
    category: 'city',
    region: 'Giang Nam · Thủy Hương Nhã Cảnh',
    summary:
      'Thành cổ non nước hữu tình bậc nhất Giang Nam bên kênh đào Thái Hồ, nổi danh Túy Tiên Lâu, Bến Cô Tô, Hàn Sơn Tự và hòn đảo biệt lập gợi nhắc thủy trại Yến Tử Ổ đầy bí ẩn.',
    x: 77,
    y: 62,
    blueprintLayout: 'water_city',
    detailMapImage: '/assets/aistudio/Suzhou_Map_8bae2c13.webp',
    detailMapWidth: 1000,
    detailMapHeight: 1000,
    aliases: [
      'to chau',
      'co to',
      'tuy tien lau',
      'thai ho',
      'han son tu',
      'yen tu o',
      'mo dung',
    ],
    subZones: [
      {
        id: 'to-chau-tuy-tien-lau',
        name: 'Thành Thị Tô Châu & Túy Tiên Lâu',
        shortLabel: 'Tô Châu · Túy Tiên Lâu',
        description:
          'Trung tâm thương mại phồn hoa vùng Giang Nam nằm bên bờ kênh đào, nơi tập trung Túy Tiên Lâu, phủ nha, lôi đài công khai và chợ giao dịch tấp nập giang hồ nhân sĩ.',
        danger: 'safe',
        icon: 'tavern',
        bx: 58,
        by: 46,
        aliases: [
          'thanh thi to chau',
          'tuy tien lau',
          'phu nha to chau',
          'phu nha',
          'loi dai to chau',
        ],
      },
      {
        id: 'to-chau-ben-co-to',
        name: 'Bến Cô Tô & Thủy Vực Thái Hồ',
        shortLabel: 'Bến Cô Tô · Thái Hồ',
        description:
          'Cửa ngõ giao thông đường thủy sầm uất nối liền các bến thuyền quanh vùng sông nước Tô Châu, thuận tiện thuê thuyền xuôi Thái Hồ, ra Đông Hải hoặc dò tin thương khách.',
        danger: 'safe',
        icon: 'dock',
        bx: 44,
        by: 51,
        aliases: ['ben co to', 'co to', 'thuy vuc thai ho', 'thai ho'],
      },
      {
        id: 'to-chau-han-son-tu',
        name: 'Sơn Trang Bắc Sơn / Hàn Sơn Tự',
        shortLabel: 'Hàn Sơn Tự',
        description:
          'Cụm kiến trúc cổ kính tọa lạc trên sườn núi phía Bắc thành, tiếng chuông ngân vang giữa sương sớm — địa điểm ẩn cư, tĩnh tọa và hẹn ước giao đấu của các cao thủ võ lâm.',
        danger: 'caution',
        icon: 'hall',
        bx: 43,
        by: 23,
        aliases: ['son trang bac son', 'han son tu', 'bac son to chau'],
      },
      {
        id: 'to-chau-yen-vu-trang',
        name: 'Trang Viên Tây Hồ / Yên Vũ Trang',
        shortLabel: 'Trang Viên Tây Hồ',
        description:
          'Đại trang viên nằm ở bán đảo phía Tây hồ nước, trúc xanh mù sương nhưng tầng tầng hộ vệ, là cửa ngõ trực tiếp dẫn sang vùng Yên Vũ Trang ven biển.',
        danger: 'caution',
        icon: 'garden',
        bx: 13,
        by: 57,
        aliases: ['trang vien tay ho', 'yen vu trang', 'tay ho to chau'],
      },
      {
        id: 'to-chau-yen-tu-o',
        name: 'Đảo Nam Thái Hồ / Mộ Dung Thế Gia - Yến Tử Ổ',
        shortLabel: 'Yến Tử Ổ · Nam Thái Hồ',
        description:
          'Quần thể kiến trúc trên hòn đảo biệt lập giữa hồ phía Nam, gợi nhắc thủy trại Mộ Dung Thế Gia / Yến Tử Ổ đầy bí ẩn với thủy lộ chằng chịt và cao thủ phòng vệ nghiêm mật.',
        danger: 'danger',
        icon: 'forbidden',
        bx: 43,
        by: 68,
        aliases: [
          'dao nam thai ho',
          'mo dung the gia',
          'yen tu o',
          'thuy trai mo dung',
        ],
      },
    ],
    edges: [
      { from: 'to-chau-ben-co-to', to: 'to-chau-tuy-tien-lau' },
      { from: 'to-chau-ben-co-to', to: 'to-chau-han-son-tu' },
      { from: 'to-chau-ben-co-to', to: 'to-chau-yen-vu-trang' },
      { from: 'to-chau-ben-co-to', to: 'to-chau-yen-tu-o', dashed: true },
    ],
  },
  {
    id: 'lac-duong',
    name: 'Lạc Dương',
    mapLabel: 'Lạc Dương',
    category: 'city',
    region: 'Trung Nguyên · Tâm Điểm Võ Lâm',
    summary:
      'Cổ đô Trung Nguyên hội tụ anh hùng hào kiệt tứ phương với dòng sông chảy xuyên lòng thành, Đại Sòng Bạc Lạc Dương, Phân Đà Cái Bang, Bạch Mã Tự và cửa ngõ lên Thiếu Lâm, Chung Nam Sơn.',
    x: 57,
    y: 49,
    blueprintLayout: 'city_grid',
    detailMapImage:
      '/assets/aistudio/55e23950-2f39-4550-97e2-13ec60cd4bdc_938e7038.webp',
    detailMapWidth: 1024,
    detailMapHeight: 1024,
    aliases: [
      'lac duong',
      'trung nguyen',
      'dai song bac',
      'bach ma tu',
      'trang vien dong son',
    ],
    subZones: [
      {
        id: 'lac-duong-cho-trung-nguyen',
        name: 'Nội Thành Lạc Dương & Chợ Trung Nguyên',
        shortLabel: 'Nội Thành Lạc Dương',
        description:
          'Trung tâm cố đô phồn hoa bậc nhất Trung Nguyên với dòng sông chảy xuyên lòng thành, nơi tập trung Đại Sòng Bạc Lạc Dương, tửu lâu, lôi đài tỷ võ và các thương hội sầm uất.',
        danger: 'safe',
        icon: 'market',
        bx: 43,
        by: 47,
        aliases: [
          'noi thanh lac duong',
          'cho trung nguyen',
          'dai song bac',
          'song bac lac duong',
          'pho lac duong',
        ],
      },
      {
        id: 'lac-duong-cai-bang',
        name: 'Phân Đà Cái Bang & Bến Sông Tây Thành',
        shortLabel: 'Phân Đà Cái Bang',
        description:
          'Khu vực tập kết của đệ tử Cái Bang bên bờ sông phía Tây thành — đầu mối thu thập tin đồn giang hồ đệ nhất Trung Nguyên, dễ dò tung tích tàn quyển và kẻ thù chỉ với ít bạc vụn.',
        danger: 'safe',
        icon: 'dock',
        bx: 28,
        by: 53,
        aliases: ['phan da cai bang', 'cai bang lac duong', 'ben song tay thanh'],
      },
      {
        id: 'lac-duong-chung-nam',
        name: 'Sơn Trang Ven Hồ Nam Thành & Đường Lên Chung Nam Sơn',
        shortLabel: 'Đường Chung Nam Sơn',
        description:
          'Quần thể kiến trúc lớn bên hồ nước phía Nam Lạc Dương, cửa ngõ dẫn thẳng sang Chung Nam Sơn (Cổ Mộ Phái / Toàn Chân Giáo) và Tây Nhạc Hoa Sơn. Thường có đạo sĩ lẫn thích khách ẩn hiện.',
        danger: 'danger',
        icon: 'road',
        bx: 57,
        by: 75,
        aliases: [
          'son trang ven ho nam thanh',
          'duong len chung nam son',
          'chung nam',
          'nam thanh lac duong',
        ],
      },
      {
        id: 'lac-duong-cua-ngo-thieu-lam',
        name: 'Trang Viên Đông Sơn & Cửa Ngõ Thiếu Lâm',
        shortLabel: 'Cửa Ngõ Thiếu Lâm',
        description:
          'Đại trang viên trên sườn núi phía Đông thành, điểm dừng chân quan trọng trên trục đường dẫn sang Tung Sơn Thiếu Lâm Tự. Tăng nhân tuần sơn và đệ tử giang hồ chuẩn bị Đoạt Thư thường lui tới.',
        danger: 'caution',
        icon: 'gate',
        bx: 77,
        by: 45,
        aliases: [
          'trang vien dong son',
          'cua ngo thieu lam',
          'duong len thieu lam',
          'dong son lac duong',
        ],
      },
      {
        id: 'lac-duong-bach-ma-tu',
        name: 'Bạch Mã Tự & Hồ Bắc Thành',
        shortLabel: 'Bạch Mã Tự',
        description:
          'Quần thể cổ tự nghìn năm và hồ nước yên tĩnh ở vùng đồi phía Bắc Lạc Dương, khói hương bảng lảng — chốn thanh tịnh để tĩnh tâm chữa thương, đàm đạo Phật pháp hoặc gặp cao tăng ẩn thế.',
        danger: 'safe',
        icon: 'hall',
        bx: 37,
        by: 18,
        aliases: ['bach ma tu', 'ho bac thanh', 'bac thanh lac duong'],
      },
    ],
    edges: [
      { from: 'lac-duong-cho-trung-nguyen', to: 'lac-duong-cai-bang' },
      { from: 'lac-duong-cho-trung-nguyen', to: 'lac-duong-chung-nam' },
      { from: 'lac-duong-cho-trung-nguyen', to: 'lac-duong-cua-ngo-thieu-lam' },
      { from: 'lac-duong-cho-trung-nguyen', to: 'lac-duong-bach-ma-tu' },
    ],
  },
  {
    id: 'thanh-do',
    name: 'Thành Đô',
    mapLabel: 'Thành Đô',
    category: 'city',
    region: 'Ba Thục · Phủ Đệ Tây Nam',
    summary:
      'Phủ thành sầm uất bậc nhất Ba Thục bao quanh bởi sông hồ, cửa ngõ tiến vào Đường Môn và Nga Mi Sơn, nổi danh Thanh Vân Trang, Từ Gia Trang và hồ Bích Thủy huyền bí.',
    x: 39,
    y: 58,
    blueprintLayout: 'city_grid',
    detailMapImage:
      '/assets/aistudio/5566b112-89ae-4e9d-8c2f-21a10879389d_8233f981.webp',
    detailMapWidth: 1024,
    detailMapHeight: 1024,
    aliases: [
      'thanh do',
      'ba thuc',
      'thuc trung',
      'tu gia trang',
      'thanh van trang',
      'ho bich thuy',
    ],
    subZones: [
      {
        id: 'thanh-do-trung-tam',
        name: 'Trung Tâm Nội Thành Thành Đô',
        shortLabel: 'Trung Tâm Nội Thành',
        description:
          'Quảng trường Ba Thục, Tửu lâu, Võ quán và Chợ giao dịch sầm uất giữa lòng thành bao quanh bởi sông nước. Nơi hội tụ sàn Đấu Giá Đại Minh, thương đoàn Miêu Cương và đệ tử giang hồ Tây Nam.',
        danger: 'safe',
        icon: 'market',
        bx: 43,
        by: 48,
        aliases: [
          'trung tam noi thanh',
          'noi thanh thanh do',
          'quang truong ba thuc',
          'quang truong thanh do',
          'duoc diem',
          'vo quan thanh do',
        ],
      },
      {
        id: 'thanh-do-thanh-van-trang',
        name: 'Thanh Vân Trang / Cụm Kiến Trúc Tây Bắc',
        shortLabel: 'Thanh Vân Trang',
        description:
          'Khu trang viên bề thế tọa lạc trên sườn núi phía Tây Bắc Thành Đô, tường cao hào nước bao bọc và cao thủ tuần phòng nghiêm mật, ẩn giấu nhiều bí mật võ lâm lẫn manh mối cấm địa.',
        danger: 'danger',
        icon: 'hall',
        bx: 32,
        by: 19,
        aliases: ['thanh van trang', 'thanh van bao', 'tay bac thanh do'],
      },
      {
        id: 'thanh-do-tu-gia-trang',
        name: 'Từ Gia Trang / Cụm Kiến Trúc Đông Nam',
        shortLabel: 'Từ Gia Trang',
        description:
          'Đại trang viên giáp hồ nước phía Đông Nam Thành Đô, nổi danh cơ quan ám khí tinh xảo và là cửa ngõ trực tiếp dẫn sang lãnh địa Đường Môn & Nga Mi Sơn.',
        danger: 'caution',
        icon: 'garrison',
        bx: 75,
        by: 67,
        aliases: [
          'tu gia trang',
          'duong len nga mi',
          'duong len duong mon',
          'dong nam thanh do',
        ],
      },
      {
        id: 'thanh-do-ho-bich-thuy',
        name: 'Hồ Bích Thủy & Cấm Địa Đông Bắc',
        shortLabel: 'Hồ Bích Thủy',
        description:
          'Khu vực hồ nước xanh thẳm và trận đồ cổ trên núi phía Đông Bắc Thành Đô. Phong cảnh u tịch nhưng tầng tầng trận pháp và sát cơ rình rập, kẻ tự tiện xâm nhập khó toàn thân rút lui.',
        danger: 'forbidden',
        icon: 'forbidden',
        bx: 58,
        by: 22,
        aliases: ['ho bich thuy', 'cam dia dong bac', 'tran do dong bac'],
      },
      {
        id: 'thanh-do-ben-thuyen-nam',
        name: 'Bến Thuyền Nam Thành & Hồ Tây Nam',
        shortLabel: 'Bến Thuyền Nam Thành',
        description:
          'Bến nước rộng lớn, dịch trạm đường thủy và lối ra ngoại thành phía Nam. Thuận tiện thuê thuyền, gặp xa phu đi các vùng lân cận hoặc dò la phong thanh giang hồ lúc chập tối.',
        danger: 'safe',
        icon: 'dock',
        bx: 26,
        by: 72,
        aliases: ['ben thuyen nam thanh', 'ho tay nam', 'ngoai thanh nam thanh do'],
      },
    ],
    edges: [
      { from: 'thanh-do-trung-tam', to: 'thanh-do-thanh-van-trang' },
      { from: 'thanh-do-trung-tam', to: 'thanh-do-tu-gia-trang' },
      { from: 'thanh-do-trung-tam', to: 'thanh-do-ho-bich-thuy', dashed: true },
      { from: 'thanh-do-trung-tam', to: 'thanh-do-ben-thuyen-nam' },
    ],
  },
  {
    id: 'yen-kinh',
    name: 'Yên Kinh',
    mapLabel: 'Yên Kinh',
    category: 'city',
    region: 'Kinh Thành · Hoàng Đô Đại Minh',
    summary:
      'Kinh đô uy nghiêm bậc nhất Đại Minh với Tử Cấm Thành tường son hào sâu, Tổng Bộ Cẩm Y Vệ & Đông Xưởng canh phòng nghiêm ngặt, Hồ Côn Minh phía Nam và đường núi dẫn lên Hắc Mộc Nhai.',
    x: 66,
    y: 30,
    blueprintLayout: 'city_grid',
    detailMapImage:
      '/assets/aistudio/654a1501-48bb-49dd-9877-603df24cdcf2_b4a70c70.webp',
    detailMapWidth: 1024,
    detailMapHeight: 1024,
    aliases: [
      'yen kinh',
      'bac kinh',
      'kinh thanh',
      'hoang thanh',
      'tu cam thanh',
      'dong xuong',
      'ho con minh',
      'trang vien tay son',
    ],
    subZones: [
      {
        id: 'yen-kinh-hoang-thanh',
        name: 'Tử Cấm Thành & Hoàng Thành Ngoại Vi',
        shortLabel: 'Tử Cấm Thành',
        description:
          'Trung tâm Kinh Thành Đại Minh với tường thành đỏ và hào nước bao quanh, nơi canh phòng nghiêm ngặt nhất thiên hạ. Đại nội thị vệ tuần tra ngày đêm, cấm tuyệt đối giao đấu tự do hay thi triển khinh công vượt tường.',
        danger: 'forbidden',
        icon: 'gate',
        bx: 47,
        by: 45,
        aliases: ['tu cam thanh', 'hoang thanh', 'hoang thanh ngoai vi'],
      },
      {
        id: 'yen-kinh-cam-y-ve',
        name: 'Tổng Bộ Cẩm Y Vệ & Đông Xưởng',
        shortLabel: 'Cẩm Y Vệ · Đông Xưởng',
        description:
          'Khu vực cơ quan mật thám triều đình nằm sát Hoàng Thành phía Đông với Trấn Phủ Ty và chiếu ngục tăm tối, mức độ nguy hiểm cực cao. Một sơ sẩy nhỏ cũng có thể dẫn tới vây sát toàn thành.',
        danger: 'forbidden',
        icon: 'garrison',
        bx: 56,
        by: 44,
        aliases: ['tong bo cam y ve', 'cam y ve', 'dong xuong', 'tran phu ty'],
      },
      {
        id: 'yen-kinh-duong-hac-moc-nhai',
        name: 'Sơn Trang Cửa Ngõ & Đường Lên Hắc Mộc Nhai',
        shortLabel: 'Đường Hắc Mộc Nhai',
        description:
          'Cụm kiến trúc trên dãy núi phía Bắc Kinh Thành, cửa ngõ huyết mạch dẫn sang Kê Minh Dịch và dãy núi Hắc Mộc Nhai của Nhật Nguyệt Thần Giáo. Giáo chúng ma giáo thường âm thầm kiểm soát các hẻm núi dọc đường.',
        danger: 'danger',
        icon: 'road',
        bx: 57,
        by: 20,
        aliases: [
          'son trang cua ngo',
          'duong len hac moc nhai',
          'duong nui hac moc nhai',
          'duong hac moc nhai',
        ],
      },
      {
        id: 'yen-kinh-ho-con-minh',
        name: 'Hồ Côn Minh & Hành Cung Nam Thành',
        shortLabel: 'Hồ Côn Minh',
        description:
          'Khu vực hồ nước lớn và quần thể đình đài nguy nga phía Nam thành, nơi tụ họp các bậc quyền quý, văn nhân và nhiều cao thủ ẩn sĩ thưởng trà đàm đạo.',
        danger: 'caution',
        icon: 'garden',
        bx: 49,
        by: 75,
        aliases: ['ho con minh', 'hanh cung nam thanh', 'nam thanh yen kinh'],
      },
      {
        id: 'yen-kinh-trang-vien-tay-son',
        name: 'Trang Viên Tây Sơn',
        shortLabel: 'Trang Viên Tây Sơn',
        description:
          'Đại trang viên nằm ẩn khuất ở vùng đồi núi phía Tây Kinh Thành, địa thế hiểm yếu, thường là chốn hội họp bí mật của các thế lực giang hồ lẫn quan lại triều đình.',
        danger: 'caution',
        icon: 'hall',
        bx: 21,
        by: 38,
        aliases: ['trang vien tay son', 'tay son yen kinh'],
      },
      {
        id: 'yen-kinh-dich-tram-dong-mon',
        name: 'Dịch Trạm Đông Môn',
        shortLabel: 'Dịch Trạm Đông Môn',
        description:
          'Trạm giao thương, tửu điếm và bến xe ngựa nhộn nhịp ở cửa ngõ phía Đông Kinh Thành dẫn về Thập Lục Châu và địa bàn Cái Bang. Thuận tiện nghe ngóng phong thanh và thuê xa phu đi xa.',
        danger: 'safe',
        icon: 'tavern',
        bx: 74,
        by: 51,
        aliases: ['dich tram dong mon', 'dong mon yen kinh', 'dich tram cua ngo'],
      },
    ],
    edges: [
      { from: 'yen-kinh-dich-tram-dong-mon', to: 'yen-kinh-hoang-thanh' },
      { from: 'yen-kinh-hoang-thanh', to: 'yen-kinh-cam-y-ve', dashed: true },
      { from: 'yen-kinh-hoang-thanh', to: 'yen-kinh-duong-hac-moc-nhai' },
      { from: 'yen-kinh-hoang-thanh', to: 'yen-kinh-ho-con-minh' },
      { from: 'yen-kinh-hoang-thanh', to: 'yen-kinh-trang-vien-tay-son' },
    ],
  },

  // ======================== DỊCH TRẠM & THÔN TRẤN (12) ========================
  {
    id: 'ke-minh-dich',
    name: 'Kê Minh Dịch',
    mapLabel: 'Kê Minh Dịch',
    category: 'town',
    region: 'Bắc Cương · Giao Lộ Thiên Hạ',
    summary:
      'Trạm dịch huyết mạch phía bắc Yên Kinh, khách thương, tiêu sư và mật thám qua lại tấp nập, dễ nghe phong thanh biên ải và kích hoạt kỳ ngộ.',
    x: 71,
    y: 15,
    blueprintLayout: 'frontier_post',
    aliases: ['ke minh dich'],
  },
  {
    id: 'trai-bac-thao-nguyen',
    name: 'Trại Bắc Thảo Nguyên',
    mapLabel: 'Trại Bắc Thảo Nguyên',
    category: 'town',
    region: 'Mạc Bắc · Thảo Nguyên Bao La',
    summary:
      'Thảo nguyên gió lộng ngoài ải bắc, doanh trại kỵ binh và thương đội ngựa quý như Hãn Huyết Bảo Mã qua lại, thường xảy ra tranh chấp biên cảnh.',
    x: 49,
    y: 21,
    blueprintLayout: 'frontier_post',
    aliases: ['trai bac thao nguyen', 'thao nguyen', 'mac bac'],
  },
  {
    id: 'trai-ngoai-dai-mac',
    name: 'Trại Ngoại Đại Mạc',
    mapLabel: 'Trại Ngoại Đại Mạc',
    category: 'town',
    region: 'Tây Bắc · Biển Cát Hoang Vu',
    summary:
      'Biên ải cát vàng mịt mù ngoài cửa ải với Long Môn Khách Sạn khét tiếng — nơi áp dụng luật rừng mạnh được yếu thua và cất giấu nhiều bí mật cổ phổ.',
    x: 21,
    y: 25,
    blueprintLayout: 'frontier_post',
    aliases: ['trai ngoai dai mac', 'dai mac', 'long mon khach san'],
  },
  {
    id: 'thap-luc-chau',
    name: 'Thập Lục Châu',
    mapLabel: 'Thập Lục Châu',
    category: 'town',
    region: 'Yên Vân · Cửa Ải Cổ',
    summary:
      'Vùng đất chiến lược sát bờ biển phía đông bắc, binh mã đồn trú dày đặc nhưng cũng là tuyến buôn lậu vũ khí và dược thảo của giang hồ.',
    x: 77,
    y: 28,
    blueprintLayout: 'frontier_post',
    aliases: ['thap luc chau', 'yen van'],
  },
  {
    id: 'hoang-binh-nguyen',
    name: 'Hoàng Bình Nguyên',
    mapLabel: 'Hoàng Bình Nguyên',
    category: 'town',
    region: 'Hà Bắc · Đồng Bằng Trung Bộ',
    summary:
      'Đồng bằng rộng lớn nối liền Yên Kinh với Lạc Dương, đất trống trải dễ bị phục kích cướp tiêu nhưng thuận tiện phi ngựa đường dài.',
    x: 54,
    y: 39,
    blueprintLayout: 'frontier_post',
    aliases: ['hoang binh nguyen'],
  },
  {
    id: 'ac-nhan-coc',
    name: 'Ác Nhân Cốc',
    mapLabel: 'Ác Nhân Cốc',
    category: 'town',
    region: 'Tây Bắc · Vùng Đất Vô Pháp',
    summary:
      'Thung lũng hung hiểm ngoài vòng pháp luật, sào huyệt của lũ đại đạo bị truy nã đỏ và cao thủ tà đạo. Bước chân vào phải luôn cảnh giác ám toán.',
    x: 35,
    y: 38,
    blueprintLayout: 'valley',
    aliases: ['ac nhan coc'],
  },
  {
    id: 'lang-tieu-thanh',
    name: 'Lăng Tiêu Thành',
    mapLabel: 'Lăng Tiêu Thành',
    category: 'town',
    region: 'Tây Thục · Tuyết Sơn Cổ Thành',
    summary:
      'Tòa thành băng tuyết trên sườn núi cao khắc nghiệt, kiếm khách ẩn dật và kẻ săn dị bảo hàn ngọc thường tụ hội giữa trời tuyết trắng.',
    x: 25,
    y: 55,
    blueprintLayout: 'cliff_citadel',
    aliases: ['lang tieu thanh', 'tuyet son'],
  },
  {
    id: 'thien-dang-tran',
    name: 'Thiên Đăng Trấn',
    mapLabel: 'Thiên Đăng Trấn',
    category: 'town',
    region: 'Tây Nam · Cổ Trấn Lồng Đèn',
    summary:
      'Trấn nhỏ yên bình rợp ánh đèn lồng đỏ, cửa ngõ khởi đầu của nhiều tân thủ giang hồ nhưng đêm khuya thường có thích khách và kỳ ngộ bất ngờ.',
    x: 39,
    y: 54,
    blueprintLayout: 'frontier_post',
    aliases: ['thien dang tran'],
  },
  {
    id: 'niem-la-ba',
    name: 'Niệm La Bá',
    mapLabel: 'Niệm La Bá',
    category: 'town',
    region: 'Tây Nam · Bí Cảnh Huyễn Vũ',
    summary:
      'Trấn cốc thần bí của thế lực Niệm La Bá vùng Tây Nam, sương độc lảng bảng, nổi danh vũ điệu đoạt mạng Yên Vũ Hoàn và Lệ Hồn Vũ.',
    x: 31,
    y: 59,
    blueprintLayout: 'valley',
    aliases: ['niem la ba'],
  },
  {
    id: 'yen-vu-trang',
    name: 'Yên Vũ Trang',
    mapLabel: 'Yên Vũ Trang',
    category: 'town',
    region: 'Giang Nam · Sơn Trang Mù Sương',
    summary:
      'Sơn trang thơ mộng bên hồ sương khói sát Tô Châu, nổi danh tiệc trà văn nhân nhưng ẩn giấu nhiều bí mật giang hồ và manh mối cấm địa.',
    x: 80,
    y: 63,
    blueprintLayout: 'water_city',
    aliases: ['yen vu trang'],
  },
  {
    id: 'huong-duong-pha',
    name: 'Hương Dương Pha',
    mapLabel: 'Hương Dương Pha',
    category: 'town',
    region: 'Vân Nam · Sườn Đồi Hoang Dã',
    summary:
      'Sườn đồi cỏ rậm vùng Tây Nam gần lãnh địa Miêu Cương, nhiều thảo dược quý hiếm nhưng thường xuất hiện cổ độc và sơn tặc cướp đường.',
    x: 32,
    y: 70,
    blueprintLayout: 'valley',
    aliases: ['huong duong pha'],
  },
  {
    id: 'mai-hoa-linh',
    name: 'Mai Hoa Lĩnh',
    mapLabel: 'Mai Hoa Lĩnh',
    category: 'town',
    region: 'Lĩnh Nam · Đỉnh Rừng Mai Đỏ',
    summary:
      'Dãy núi phủ rừng mai rực rỡ phương nam, nơi ẩn cư của nhiều kiếm khách cô độc và thường lưu truyền tin đồn về tàn quyển cổ phổ thất lạc.',
    x: 62,
    y: 76,
    blueprintLayout: 'mountain_sect',
    aliases: ['mai hoa linh'],
  },

  // ======================== MÔN PHÁI & THẾ LỰC (20) ========================
  {
    id: 'cam-y-ve',
    name: 'Cẩm Y Vệ',
    mapLabel: 'Cẩm Y Vệ',
    category: 'sect',
    region: 'Kinh Kỳ · Thân Quân Triều Đình',
    summary:
      'Tổng đà của lực lượng mật thám hoàng gia (Tà phái/Triều đình · Dương Cương), quyền hành tiền trảm hậu tấu, nổi danh Truy Hồn Trảo và Thất Sát Đao.',
    x: 69,
    y: 32,
    blueprintLayout: 'cliff_citadel',
    aliases: ['cam y ve', 'tong da cam y ve'],
  },
  {
    id: 'hac-moc-nhai',
    name: 'Hắc Mộc Nhai - Nhật Nguyệt Thần Giáo',
    mapLabel: 'Hắc Mộc Nhai',
    category: 'sect',
    region: 'Hà Bắc · Đỉnh Vách Đá Thần Giáo',
    summary:
      'Tổng đàn bất khả xâm phạm của Nhật Nguyệt Thần Giáo trên vách đá dựng đứng, nơi ngự trị của Đông Phương Bất Bại cùng tuyệt học Quỳ Hoa Bảo Điển.',
    x: 59,
    y: 33,
    blueprintLayout: 'cliff_citadel',
    aliases: [
      'hac moc nhai',
      'nhat nguyet than giao',
      'thanh duc dien',
      'dong phuong bat bai',
    ],
    subZones: [
      {
        id: 'hac-moc-nhai-rong-roc',
        name: 'Chân Núi Ròng Rọc',
        shortLabel: 'Chân Núi Ròng Rọc',
        description:
          'Con đường duy nhất lên đỉnh Hắc Mộc Nhai bằng giỏ tre kéo ròng rọc qua vách đá ngàn trượng. Giáo chúng kiểm tra lệnh bài gắt gao từng người một.',
        danger: 'danger',
        icon: 'gate',
        bx: 22,
        by: 76,
        aliases: ['chan nui rong roc', 'rong roc'],
      },
      {
        id: 'hac-moc-nhai-thanh-duc-dien',
        name: 'Thành Đức Điện',
        shortLabel: 'Thành Đức Điện',
        description:
          'Đại điện uy nghiêm của Nhật Nguyệt Thần Giáo nơi các đường chủ và trưởng lão tụ họp nghị sự, sát khí bức người, một lời bất kính khó toàn mạng.',
        danger: 'forbidden',
        icon: 'hall',
        bx: 52,
        by: 48,
        aliases: ['thanh duc dien'],
      },
      {
        id: 'hac-moc-nhai-hoa-vien',
        name: 'Hoa Viên Hậu Sơn',
        shortLabel: 'Hoa Viên Hậu Sơn',
        description:
          'Khuê phòng ẩn giữa vườn hoa mẫu đơn đỏ thắm và hồ nước yên tĩnh — chốn riêng tư bí mật nơi Đông Phương Bất Bại ẩn tu Quỳ Hoa Bảo Điển.',
        danger: 'forbidden',
        icon: 'garden',
        bx: 78,
        by: 34,
        aliases: ['hoa vien hau son', 'hau son hac moc nhai'],
      },
      {
        id: 'hac-moc-nhai-vach-da-cam-dia',
        name: 'Vách Đá Cấm Địa',
        shortLabel: 'Vách Đá Cấm Địa',
        description:
          'Vách núi cheo leo sau điện, gió gào thét quanh năm, giấu mật đạo thoát thân và huyệt đá cất giữ điển tịch ma giáo từ trăm năm trước.',
        danger: 'forbidden',
        icon: 'forbidden',
        bx: 34,
        by: 22,
        aliases: ['vach da cam dia', 'cam dia hac moc nhai'],
      },
    ],
    edges: [
      { from: 'hac-moc-nhai-rong-roc', to: 'hac-moc-nhai-thanh-duc-dien' },
      { from: 'hac-moc-nhai-thanh-duc-dien', to: 'hac-moc-nhai-hoa-vien' },
      { from: 'hac-moc-nhai-thanh-duc-dien', to: 'hac-moc-nhai-vach-da-cam-dia', dashed: true },
      { from: 'hac-moc-nhai-hoa-vien', to: 'hac-moc-nhai-vach-da-cam-dia', dashed: true },
    ],
  },
  {
    id: 'thien-son-di-hoa-cung',
    name: 'Thiên Sơn & Di Hoa Cung',
    mapLabel: 'Thiên Sơn · Di Hoa',
    category: 'sect',
    region: 'Tây Vực · Tuyết Đỉnh Ẩn Thế',
    summary:
      'Đỉnh tuyết sơn quanh năm băng giá — lãnh địa ẩn thế của phái Thiên Sơn (Hàn Băng Chân Khí, Sinh Tử Phù) và Di Hoa Cung lãnh khốc với Minh Ngọc Công.',
    x: 19,
    y: 18,
    blueprintLayout: 'mountain_sect',
    aliases: ['thien son', 'di hoa cung', 'linh thuu cung'],
  },
  {
    id: 'minh-giao-quang-minh-dinh',
    name: 'Minh Giáo - Quang Minh Đỉnh',
    mapLabel: 'Quang Minh Đỉnh',
    category: 'sect',
    region: 'Côn Lôn · Thánh Hỏa Tổng Đàn',
    summary:
      'Tổng đàn thánh hỏa Minh Giáo trên đỉnh núi hiểm trở vùng Tây Vực, ẩn tàng mật đạo Càn Khôn Đại Na Di và Thánh Hỏa Lệnh Pháp.',
    x: 15,
    y: 34,
    blueprintLayout: 'cliff_citadel',
    aliases: ['minh giao', 'quang minh dinh', 'thanh hoa'],
  },
  {
    id: 'huyet-dao-mon',
    name: 'Huyết Đao Môn',
    mapLabel: 'Huyết Đao Môn',
    category: 'sect',
    region: 'Tây Tạng · Ác Tăng Tuyết Cốc',
    summary:
      'Tà phái khát máu của ác tăng Tây Vực lấy máu nuôi đao, nổi danh Huyết Đao Kinh và Huyết Hải Ma Đao, cực kỳ hung hiểm với người ngoài.',
    x: 23,
    y: 46,
    blueprintLayout: 'valley',
    aliases: ['huyet dao mon'],
  },
  {
    id: 'bong-lai-tien-canh',
    name: 'Bồng Lai Tiên Cảnh',
    mapLabel: 'Bồng Lai',
    category: 'sect',
    region: 'Đông Hải · Hải Đảo Mây Mù',
    summary:
      'Hòn đảo huyền ảo giữa biển khơi sương mù bao phủ, nơi truyền thuyết có kỳ nhân dị sĩ ẩn cư và trân tàng những pho tuyệt học thất truyền.',
    x: 75,
    y: 42,
    blueprintLayout: 'island',
    aliases: ['bong lai', 'bong lai tien canh', 'bong lai dao'],
  },
  {
    id: 'cai-bang',
    name: 'Cái Bang',
    mapLabel: 'Cái Bang',
    category: 'sect',
    region: 'Trung Nguyên · Đệ Nhất Đại Bang',
    summary:
      'Tổng đà đệ nhất đại bang chính phái thiên hạ (Dương Cương), mạng lưới tình báo trải khắp chốn, nổi danh Giáng Long Chưởng và Đả Cẩu Bổng Pháp.',
    x: 71,
    y: 47,
    blueprintLayout: 'frontier_post',
    aliases: ['cai bang', 'tong da cai bang'],
  },
  {
    id: 'thieu-lam',
    name: 'Thiếu Lâm',
    mapLabel: 'Thiếu Lâm',
    category: 'sect',
    region: 'Tung Sơn · Thái Sơn Bắc Đẩu',
    summary:
      'Ngôi cổ tự nghìn năm đứng đầu chính đạo võ lâm (Dương Cương), Tàng Kinh Các lưu giữ Dịch Cân Kinh, Long Trảo Thủ và Đạt Ma Kiếm Pháp.',
    x: 60,
    y: 49,
    blueprintLayout: 'mountain_sect',
    aliases: ['thieu lam', 'thieu lam tu', 'tung son'],
  },
  {
    id: 'co-mo-chung-nam-son',
    name: 'Cổ Mộ Phái / Chung Nam Sơn',
    mapLabel: 'Cổ Mộ · Chung Nam',
    category: 'sect',
    region: 'Thiểm Tây · Hoạt Tử Nhân Mộ',
    summary:
      'Núi Chung Nam linh khí ngút trời với Toàn Chân Giáo và Hoạt Tử Nhân Mộ u tĩnh — nơi Tiểu Long Nữ ẩn cư cùng Hàn Ngọc Sàng, Ngọc Nữ Tâm Kinh và chân bản Cửu Âm.',
    x: 51,
    y: 50,
    blueprintLayout: 'mountain_sect',
    aliases: ['co mo', 'co mo phai', 'chung nam son', 'hoat tu nhan mo', 'toan chan'],
  },
  {
    id: 'hoa-son-phai',
    name: 'Hoa Sơn Phái',
    mapLabel: 'Hoa Sơn',
    category: 'sect',
    region: 'Tây Nhạc · Kiếm Tông Danh Môn',
    summary:
      'Ngọn Tây Nhạc hiểm trở bậc nhất thiên hạ, nơi tổ chức Hoa Sơn Luận Kiếm và trụ sở Hoa Sơn Phái với Tử Hà Thần Công, Hoa Sơn Kiếm Pháp.',
    x: 48,
    y: 52,
    blueprintLayout: 'mountain_sect',
    aliases: ['hoa son', 'hoa son phai', 'tu qua nhai'],
  },
  {
    id: 'tuong-duong-thanh',
    name: 'Tương Dương Thành',
    mapLabel: 'Tương Dương',
    category: 'sect',
    region: 'Hồ Bắc · Pháo Đài Anh Hùng',
    summary:
      'Thành trì trọng yếu do Quách Tĩnh & Hoàng Dung trấn thủ, tụ họp anh hùng hào kiệt võ lâm bảo vệ biên cương và lưu truyền bí kíp Cửu Âm Chân Kinh.',
    x: 53,
    y: 54,
    blueprintLayout: 'city_grid',
    aliases: ['tuong duong', 'tuong duong thanh'],
  },
  {
    id: 'tuyet-tinh-coc',
    name: 'Tuyệt Tình Cốc',
    mapLabel: 'Tuyệt Tình Cốc',
    category: 'sect',
    region: 'Hồ Bắc · Thung Lũng Tình Hoa',
    summary:
      'Sơn cốc kín đáo đầy hoa Tình Hoa rực rỡ nhưng chứa kỳ độc thấu tim, phía sau có Đoạn Trường Nhai sâu thẳm và hầm cá sấu đầy bí mật.',
    x: 50,
    y: 56,
    blueprintLayout: 'valley',
    aliases: ['tuyet tinh coc', 'doan truong nhai'],
  },
  {
    id: 'vo-dang',
    name: 'Võ Đang',
    mapLabel: 'Võ Đang',
    category: 'sect',
    region: 'Hồ Bắc · Đạo Gia Thánh Địa',
    summary:
      'Danh sơn đạo gia sừng sững giữa biển mây (Chính phái · Thái Cực), nổi danh Thái Cực Thần Công, Thái Cực Kiếm và Lưỡng Nghi Kiếm Pháp.',
    x: 55,
    y: 57,
    blueprintLayout: 'mountain_sect',
    aliases: ['vo dang', 'vo dang son', 'vo dang phai'],
  },
  {
    id: 'dao-hoa-dao',
    name: 'Đào Hoa Đảo',
    mapLabel: 'Đào Hoa Đảo',
    category: 'sect',
    region: 'Đông Hải · Kỳ Môn Độn Giáp',
    summary:
      'Hải đảo ẩn thế phủ kín rừng đào nở rộ bố trí theo Bát Quái Kỳ Môn, nổi danh Bích Hải Triều Sinh Khúc, Đàn Chỉ Thần Công và Lạc Anh Thần Kiếm Chưởng.',
    x: 84,
    y: 58,
    blueprintLayout: 'island',
    aliases: ['dao hoa dao'],
  },
  {
    id: 'than-thuy-cung',
    name: 'Thần Thủy Cung',
    mapLabel: 'Thần Thủy Cung',
    category: 'sect',
    region: 'Giang Nam · Thủy Uyên Ẩn Thế',
    summary:
      'Môn phái ẩn thế chỉ toàn nữ đệ tử ẩn mình dưới đáy Thủy Uyên (Âm Nhu), canh giữ nghiêm ngặt tuyệt học Thệ Thủy Quyết và Kinh Hồng Kiếm Pháp.',
    x: 74,
    y: 65,
    blueprintLayout: 'water_city',
    aliases: ['than thuy cung', 'thuy uyen'],
  },
  {
    id: 'nga-mi',
    name: 'Nga Mi',
    mapLabel: 'Nga Mi',
    category: 'sect',
    region: 'Ba Thục · Kim Đỉnh Phật Quang',
    summary:
      'Chính phái nữ lưu uy danh tại Nga Mi Sơn (Âm Nhu), tinh thông trị liệu, hộ thuẫn cùng Ly Biệt Thích và Kim Đỉnh Miên Chưởng.',
    x: 38,
    y: 65,
    blueprintLayout: 'mountain_sect',
    aliases: ['nga mi', 'nga mi son', 'nga mi phai'],
  },
  {
    id: 'duong-mon',
    name: 'Đường Môn',
    mapLabel: 'Đường Môn',
    category: 'sect',
    region: 'Thục Trung · Thế Gia Ám Khí',
    summary:
      'Gia tộc trung lập bí ẩn bậc nhất Thục Trung (Âm Nhu), nổi danh Bạo Vũ Lê Hoa Châm, Mê Hồn Tiêu và tầng tầng cơ quan độc bẫy.',
    x: 41,
    y: 66,
    blueprintLayout: 'cliff_citadel',
    aliases: ['duong mon', 'duong gia bao'],
  },
  {
    id: 'cuc-lac-coc',
    name: 'Cực Lạc Cốc',
    mapLabel: 'Cực Lạc Cốc',
    category: 'sect',
    region: 'Nam Cương · Sơn Cốc Tà Đạo',
    summary:
      'Thế lực tà đạo quỷ dị (Âm Nhu) chuyên tu độc công và đoạt mệnh thuật, nổi danh Hủ Cốt Chưởng, Truy Phong Đao và Song Thích.',
    x: 67,
    y: 70,
    blueprintLayout: 'valley',
    aliases: ['cuc lac coc'],
  },
  {
    id: 'ngu-tien-giao',
    name: 'Ngũ Tiên Giáo',
    mapLabel: 'Ngũ Tiên Giáo',
    category: 'sect',
    region: 'Miêu Cương · Cổ Độc Thánh Đàn',
    summary:
      'Tà phái tộc Miêu Cương chuyên nuôi Ngũ Độc Cổ Trùng (rắn, rết, bọ cạp, nhện, cóc), nổi danh Thiên Chu Vạn Độc Thủ và Kim Xà Kiếm Pháp.',
    x: 36,
    y: 75,
    blueprintLayout: 'valley',
    aliases: ['ngu tien giao', 'mieu cuong', 'ngu doc giao'],
  },
  {
    id: 'quan-tu-duong',
    name: 'Quân Tử Đường',
    mapLabel: 'Quân Tử Đường',
    category: 'sect',
    region: 'Giang Nam · Văn Nhân Kiếm Khách',
    summary:
      'Môn phái trung lập quy tụ văn nhân nhã sĩ tinh thông cầm kỳ thi họa nhưng ẩn chứa sát cơ, nổi danh Tiêu Dao Thoái Pháp và Lạc Anh Phi Hoa Kiếm.',
    x: 76,
    y: 76,
    blueprintLayout: 'water_city',
    aliases: ['quan tu duong'],
  },
];

/**
 * Extracts a short relevant snippet from the active Lorebook if any entry mentions this location.
 */
function findLorebookSnippetForLocation(
  loc: WuxiaMapLocation,
  lorebook: WorldLorebookEntry[],
): string | null {
  if (!lorebook || lorebook.length === 0) return null;
  const targets = [normalizeMvuEntityKey(loc.name), ...loc.aliases].filter(
    (t) => t.length >= 4,
  );
  for (const entry of lorebook) {
    if (!entry.enabled) continue;
    const haystack = normalizeMvuEntityKey(
      `${entry.name || ''} ${(entry.keywords || []).join(' ')} ${entry.content || ''}`,
    );
    const matched = targets.some((t) => haystack.includes(t));
    if (!matched) continue;
    const lines = (entry.content || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 18);
    const bestLine = lines.find((line) => {
      const norm = normalizeMvuEntityKey(line);
      return targets.some((t) => norm.includes(t));
    });
    if (bestLine) {
      const cleaned = bestLine.replace(/^[-+*•\s]+/, '').trim();
      return cleaned.length > 165 ? `${cleaned.slice(0, 162)}…` : cleaned;
    }
  }
  return null;
}

/**
 * Builds Tier-2 sub-zones & architectural paths for any of the 37 locations.
 * Key cities and Hắc Mộc Nhai use hand-authored blueprints; all other sects/towns
 * get authentic layout-adapted sub-zones enriched with active Lorebook context.
 */
export function resolveLocationBlueprint(
  loc: WuxiaMapLocation,
  lorebook: WorldLorebookEntry[] = [],
): {
  subZones: WuxiaSubZone[];
  edges: WuxiaBlueprintEdge[];
  loreSnippet: string | null;
} {
  const loreSnippet = findLorebookSnippetForLocation(loc, lorebook);

  if (loc.subZones && loc.subZones.length > 0) {
    return {
      subZones: loc.subZones,
      edges: loc.edges || [],
      loreSnippet,
    };
  }

  const shortName = loc.mapLabel;

  if (loc.category === 'sect') {
    if (loc.blueprintLayout === 'island') {
      const subZones: WuxiaSubZone[] = [
        {
          id: `${loc.id}-ben-thuyen`,
          name: `Bến Thuyền ${shortName}`,
          shortLabel: 'Bến Thuyền',
          description: `Bến cập thuyền duy nhất dẫn lên ${loc.name}. Sương biển che phủ tầm mắt, tàu thuyền lạ khó tìm đúng luồng vào nếu không có hải đồ.`,
          danger: 'caution',
          icon: 'dock',
          bx: 22,
          by: 76,
        },
        {
          id: `${loc.id}-tran-phap`,
          name: 'Trận Pháp Ngoại Vi',
          shortLabel: 'Trận Pháp',
          description: `Vòng phòng ngự kỳ môn biến ảo bao quanh trung tâm ${shortName}. Kẻ thiếu kinh nghiệm dễ lạc lối hoặc trúng cơ quan cảnh báo.`,
          danger: 'danger',
          icon: 'garden',
          bx: 32,
          by: 42,
        },
        {
          id: `${loc.id}-chinh-dien`,
          name: `Chính Điện ${shortName}`,
          shortLabel: 'Chính Điện',
          description:
            loreSnippet ||
            `Trung tâm nghị sự và tiếp khách của ${loc.name}, nơi tụ họp các cao thủ hạch tâm và lưu giữ quy củ môn phái.`,
          danger: 'caution',
          icon: 'hall',
          bx: 58,
          by: 48,
        },
        {
          id: `${loc.id}-cam-dia`,
          name: 'Tàng Kinh Các / Cấm Địa',
          shortLabel: 'Cấm Địa',
          description: `Khu vực mật thất canh giữ tuyệt học trấn phái và bí tịch thất truyền của ${loc.name}. Tự tiện xâm nhập sẽ bị toàn đảo truy sát.`,
          danger: 'forbidden',
          icon: 'forbidden',
          bx: 78,
          by: 24,
        },
        {
          id: `${loc.id}-hau-son`,
          name: 'Hậu Sơn Vọng Hải',
          shortLabel: 'Hậu Sơn',
          description: `Vách đá hướng ra Đông Hải vắng lặng, gió biển thổi mạnh — nơi lý tưởng để tĩnh tọa vận công hoặc tìm mật đạo rời đảo.`,
          danger: 'caution',
          icon: 'road',
          bx: 78,
          by: 72,
        },
      ];
      return {
        subZones,
        edges: [
          { from: subZones[0].id, to: subZones[1].id },
          { from: subZones[1].id, to: subZones[2].id },
          { from: subZones[2].id, to: subZones[3].id, dashed: true },
          { from: subZones[2].id, to: subZones[4].id },
        ],
        loreSnippet,
      };
    }

    const isEvilOrSecret =
      loc.id === 'cam-y-ve' ||
      loc.id === 'huyet-dao-mon' ||
      loc.id === 'cuc-lac-coc' ||
      loc.id === 'ngu-tien-giao' ||
      loc.id === 'duong-mon' ||
      loc.id === 'tuyet-tinh-coc';

    const subZones: WuxiaSubZone[] = [
      {
        id: `${loc.id}-son-mon`,
        name: `Sơn Môn ${shortName}`,
        shortLabel: 'Sơn Môn',
        description: `Cổng vào chính thức của ${loc.name}, luôn có đệ tử tuần tra canh gác và kiểm tra danh tính người giang hồ đến bái sơn.`,
        danger: isEvilOrSecret ? 'danger' : 'caution',
        icon: 'gate',
        bx: 24,
        by: 74,
      },
      {
        id: `${loc.id}-chinh-dien`,
        name: `Chính Điện ${shortName}`,
        shortLabel: 'Chính Điện',
        description:
          loreSnippet ||
          `Đại điện uy nghiêm giữa trung tâm ${loc.name}, nơi chưởng môn và trưởng lão truyền thụ võ học, xử lý đại sự võ lâm.`,
        danger: isEvilOrSecret ? 'danger' : 'caution',
        icon: 'hall',
        bx: 52,
        by: 48,
      },
      {
        id: `${loc.id}-tang-kinh-cac`,
        name: 'Tàng Kinh Các / Cấm Địa',
        shortLabel: 'Tàng Kinh Các',
        description: `Kho mật tịch trân tàng nội công và chiêu thức trấn phái của ${loc.name}. Mục tiêu hàng đầu của các cuộc Đoạt Thư với cao thủ canh giữ nghiêm mật.`,
        danger: 'forbidden',
        icon: 'library',
        bx: 54,
        by: 20,
      },
      {
        id: `${loc.id}-hau-son`,
        name: 'Hậu Sơn',
        shortLabel: 'Hậu Sơn',
        description: `Khu rừng trúc và vách núi phía sau đại điện, ít người qua lại — thích hợp bế quan đột phá, luyện chiêu hoặc dùng khinh công thâm nhập lặng lẽ.`,
        danger: isEvilOrSecret ? 'danger' : 'caution',
        icon: 'garden',
        bx: 80,
        by: 36,
      },
      {
        id: `${loc.id}-tram-dich`,
        name: 'Trạm Dịch Gần Nhất',
        shortLabel: 'Trạm Dịch',
        description: `Quán trà và điểm dừng xa phu dưới chân núi ${shortName}, nơi lãng khách nghỉ chân, đổi bạc và nghe ngóng tin đồn trước khi lên sơn môn.`,
        danger: 'safe',
        icon: 'tavern',
        bx: 76,
        by: 76,
      },
    ];

    return {
      subZones,
      edges: [
        { from: subZones[4].id, to: subZones[0].id },
        { from: subZones[0].id, to: subZones[1].id },
        { from: subZones[1].id, to: subZones[2].id, dashed: true },
        { from: subZones[1].id, to: subZones[3].id },
        { from: subZones[3].id, to: subZones[2].id, dashed: true },
      ],
      loreSnippet,
    };
  }

  // Towns, Post Stations, Valleys & Frontier Lands
  const isHostileFrontier =
    loc.id === 'ac-nhan-coc' ||
    loc.id === 'trai-ngoai-dai-mac' ||
    loc.id === 'niem-la-ba';

  const subZones: WuxiaSubZone[] = [
    {
      id: `${loc.id}-cua-ngo`,
      name: `Cửa Ngõ & Trạm Xa Phu ${shortName}`,
      shortLabel: 'Trạm Xa Phu',
      description: `Điểm giao lộ dẫn vào ${loc.name}, nơi xa phu và thương đoàn dừng chân tiếp nước, kết nối nhanh với Ngũ Đại Thành Thị lân cận.`,
      danger: isHostileFrontier ? 'caution' : 'safe',
      icon: 'gate',
      bx: 24,
      by: 74,
    },
    {
      id: `${loc.id}-khach-diem`,
      name:
        loc.id === 'trai-ngoai-dai-mac'
          ? 'Long Môn Khách Sạn'
          : `Tửu Quán & Khách Điếm ${shortName}`,
      shortLabel:
        loc.id === 'trai-ngoai-dai-mac' ? 'Long Môn Khách Sạn' : 'Khách Điếm',
      description:
        loreSnippet ||
        `Chốn dừng chân ồn ã nhất ${loc.name}, nơi tụ họp lãng khách, tiêu sư và kẻ buôn tin. Dễ kích hoạt kỳ ngộ hoặc nghe phong thanh bảo vật vào đêm mưa.`,
      danger: isHostileFrontier ? 'danger' : 'safe',
      icon: 'tavern',
      bx: 52,
      by: 48,
    },
    {
      id: `${loc.id}-cho-phien`,
      name: isHostileFrontier ? 'Sàn Giao Dịch Ngầm' : 'Chợ Phiên & Lò Rèn',
      shortLabel: isHostileFrontier ? 'Chợ Ngầm' : 'Chợ Phiên',
      description: isHostileFrontier
        ? `Nơi tụ tập đạo tặc và thương nhân vô pháp trao đổi vật phẩm cướp bóc, ám khí độc và mảnh tàn quyển không rõ lai lịch.`
        : `Phố nhỏ bày bán dược liệu, binh khí thường, lương khô và đồ nghề sinh hoạt giang hồ với giá cả phải chăng.`,
      danger: isHostileFrontier ? 'danger' : 'caution',
      icon: 'market',
      bx: 76,
      by: 56,
    },
    {
      id: `${loc.id}-ngoai-vi`,
      name: isHostileFrontier ? 'Sào Huyệt Cấm Địa' : 'Cổ Lâm & Bí Cảnh Ngoại Vi',
      shortLabel: isHostileFrontier ? 'Sào Huyệt' : 'Ngoại Vi',
      description: isHostileFrontier
        ? `Khu vực sâu nhất trong ${loc.name}, đầy cạm bẫy và cao thủ khát máu ẩn nấp. Kẻ yếu bước vào khó giữ toàn mạng.`
        : `Vùng hoang vắng ngoài rìa ${loc.name}, thường xảy ra cướp tiêu, phục kích hoặc ẩn giấu di tích cổ nhân để lại kỳ ngộ.`,
      danger: isHostileFrontier ? 'forbidden' : 'danger',
      icon: 'forbidden',
      bx: 48,
      by: 22,
    },
  ];

  return {
    subZones,
    edges: [
      { from: subZones[0].id, to: subZones[1].id },
      { from: subZones[1].id, to: subZones[2].id },
      { from: subZones[1].id, to: subZones[3].id, dashed: true },
      { from: subZones[2].id, to: subZones[3].id, dashed: true },
    ],
    loreSnippet,
  };
}

/**
 * Matches snapshot.destiny.location string to one of the 37 Ming world map landmarks.
 */
export function matchCurrentMapLocation(
  locationText?: string | null,
): WuxiaMapLocation | null {
  const norm = normalizeMvuEntityKey(locationText || '');
  if (!norm) return null;

  let bestMatch: WuxiaMapLocation | null = null;
  let bestScore = 0;

  for (const loc of WUXIA_WORLD_MAP_LOCATIONS) {
    const candidates = [
      normalizeMvuEntityKey(loc.name),
      normalizeMvuEntityKey(loc.mapLabel),
      ...loc.aliases,
    ].filter(Boolean);

    for (const alias of candidates) {
      if (alias.length < 3) continue;
      if (norm === alias) {
        return loc;
      }
      if (norm.includes(alias)) {
        // Prefer longer, more specific alias matches (e.g. "ngo hanh hoa" -> Kim Lang)
        const score = alias.length * 2 + (loc.category === 'city' ? 1 : 0);
        if (score > bestScore) {
          bestScore = score;
          bestMatch = loc;
        }
      }
    }
  }

  return bestMatch;
}

/**
 * Matches a sub-zone inside a location based on snapshot.destiny.location text.
 */
export function matchCurrentSubZoneId(
  subZones: WuxiaSubZone[],
  locationText?: string | null,
): string | null {
  const norm = normalizeMvuEntityKey(locationText || '');
  if (!norm) return null;

  for (const sz of subZones) {
    const candidates = [
      normalizeMvuEntityKey(sz.name),
      normalizeMvuEntityKey(sz.shortLabel || ''),
      ...(sz.aliases || []),
    ].filter((c) => c.length >= 4);
    if (candidates.some((c) => norm.includes(c))) {
      return sz.id;
    }
  }
  return null;
}

/**
 * Inspects snapshot.rumors, snapshot.objectives, and snapshot.vitals.reputation
 * to compute red alert markers for each landmark on the map.
 */
export function getLocationAlerts(
  loc: WuxiaMapLocation,
  snapshot: MvuSnapshot | null,
  currentLocationId: string | null,
): WuxiaLocationAlertInfo {
  if (!snapshot) {
    return {
      hasAlert: false,
      hotRumors: [],
      relatedRumors: [],
      relatedObjectives: [],
      wantedNotice: null,
    };
  }

  const needles = [
    normalizeMvuEntityKey(loc.name),
    normalizeMvuEntityKey(loc.mapLabel),
    ...loc.aliases,
  ].filter((n) => n.length >= 4);

  const matchesText = (text: string): boolean => {
    const norm = normalizeMvuEntityKey(text);
    if (!norm) return false;
    return needles.some((needle) => norm.includes(needle));
  };

  const rumors = snapshot.rumors || [];
  const relatedRumors = rumors.filter((r) =>
    matchesText(`${r.title || ''} ${r.source || ''} ${r.content || ''}`),
  );
  const hotRumors = relatedRumors.filter(
    (r) =>
      resolveMvuRumorStatusTone(r.status) === 'hot' ||
      /truy na|truy sat|dau gia|bi canh|huyet sat|doat thu|khan cap/i.test(
        normalizeMvuEntityKey(`${r.title} ${r.content || ''} ${r.status || ''}`),
      ),
  );

  const relatedObjectives = (snapshot.objectives || []).filter(
    (obj) =>
      obj.status !== 'completed' &&
      matchesText(`${obj.title || ''} ${obj.location || ''} ${obj.progress || ''}`),
  );

  let wantedNotice: string | null = null;
  const reputationRaw = (snapshot.vitals?.reputation || '').trim();
  if (reputationRaw) {
    const segments = reputationRaw
      .split(/[·|;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const activeWantedSeg = segments.find((seg) => {
      const normSeg = normalizeMvuEntityKey(seg);
      const isWanted =
        normSeg.includes('truy na') || normSeg.includes('truy sat');
      if (!isWanted) return false;
      const afterColon = normSeg.includes(':')
        ? normSeg.split(':').slice(1).join(':').trim()
        : normSeg.replace(/lenh truy na|truy na|truy sat/g, '').trim();
      if (
        !afterColon ||
        afterColon === '0' ||
        afterColon === 'khong' ||
        afterColon === 'khong co' ||
        afterColon === 'chua co' ||
        afterColon === 'trong sach'
      ) {
        return false;
      }
      return true;
    });

    if (activeWantedSeg) {
      if (
        matchesText(activeWantedSeg) ||
        loc.id === 'cam-y-ve' ||
        (currentLocationId && loc.id === currentLocationId)
      ) {
        wantedNotice = activeWantedSeg;
      }
    }
  }

  const hasAlert =
    hotRumors.length > 0 ||
    Boolean(wantedNotice) ||
    relatedObjectives.some((o) =>
      /khan|nguy|truy|giet|doat|cuu|pha/i.test(
        normalizeMvuEntityKey(`${o.title} ${o.progress || ''}`),
      ),
    );

  return {
    hasAlert,
    hotRumors,
    relatedRumors,
    relatedObjectives,
    wantedNotice,
  };
}

/**
 * Generates clean Vietnamese third-person travel/stealth prompts injected into the story composer.
 */
export function buildSubZoneTravelPrompts(
  loc: WuxiaMapLocation,
  subZone: WuxiaSubZone,
  mcName: string,
): { normalPrompt: string; stealthPrompt: string } {
  const actor =
    mcName && mcName.trim() && mcName.trim() !== 'Chưa rõ'
      ? mcName.trim()
      : 'Nhân vật chính';

  const normalPrompt = `${actor} rời vị trí hiện tại, trực tiếp tiến tới ${subZone.name} thuộc khu vực ${loc.name}, vừa đi vừa quan sát động tĩnh xung quanh và dò xét tình hình tại đây.`;

  const stealthPrompt = `${actor} thu liễm khí tức, vận triển thân pháp khinh công (như Nhạn Hành Công / Xuyên Vân Tung) men theo mái ngói và bóng tối lặng lẽ lẻn tới ${subZone.name} tại ${loc.name}, tránh tai mắt tuần tra để thăm dò bí mật bên trong.`;

  return { normalPrompt, stealthPrompt };
}
