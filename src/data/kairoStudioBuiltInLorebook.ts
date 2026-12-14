import type {
  KairoStudioProfile,
  KairoStudioScaleId,
  KairoStudioTrackId,
  WorldLorebookEntry,
} from '../types/ark';

export const KAIRO_STUDIO_BUILTIN_ID_PREFIX = 'kairo_studio_builtin_';

export const KAIRO_STUDIO_BUILTIN_LOREBOOK_META = {
  title: 'Kairo Studio · Đế Chế Sáng Tạo & Quản Lý Lorebook v1',
  entryCount: 7,
  alwaysOnCount: 7,
  keywordCount: 0,
  description:
    'Bộ Từ Điển Thế Giới 7 mục (UID 0–6) mô phỏng vòng lặp sáng tạo Kairosoft (Manga / Anime / Game Dev / Tập đoàn Giải trí Đa ngành), kho hệ máy Console & ma trận Thể loại/Chủ đề chuẩn RAWG + Kairosoft, nghiên cứu ý tưởng thực tế, nâng cấp máy móc phòng làm việc, quản lý Thể lực & Cảm hứng nhân sự, đối thủ, giải thưởng cuối năm và hệ sinh thái hiện đại 2026.',
};

export const KAIRO_RAWG_PLATFORMS = {
  classicHandheld: [
    'PC Indie',
    'Game Boy / Retro Handheld',
    'PS1 / PS2',
    'PSP / DS',
  ],
  modernNextGen: [
    'Nintendo Switch / Switch 2',
    'PlayStation 5',
    'Xbox Series X',
    'Steam Deck',
    'Mobile (iOS/Android)',
    'Kính thực tế ảo VR',
    'Hệ máy Console độc quyền do chính Studio tự phát triển',
  ],
} as const;

export const KAIRO_RAWG_GENRES = [
  'Hành động (Action)',
  'Nhập vai (RPG)',
  'Phiêu lưu (Adventure)',
  'Mô phỏng (Simulation)',
  'Chiến thuật (Strategy)',
  'Giải đố (Puzzle)',
  'Visual Novel / Tình cảm',
  'Thể thao / Esports',
  'Kinh dị / Trinh thám',
  'Đời thường (Slice of Life)',
] as const;

export const KAIRO_RAWG_THEMES = [
  'Du hành thời gian',
  'Mèo máy tương lai',
  'Thế giới mở (Open World)',
  'Cyberpunk',
  'Tu tiên / Huyền huyễn',
  'Học đường',
  'Hậu tận thế',
  'Âm nhạc / Idol',
  'Ẩm thực',
  'Roguelike',
  'Pixel Art',
] as const;

export type KairoComboTier =
  | 'Combo Huyền Thoại'
  | 'Tuyệt Vời'
  | 'Bình Thường'
  | 'Lệch Pha';

export interface KairoComboEvaluation {
  tier: KairoComboTier;
  badgeText: string;
  effectHint: string;
}

type CanonicalGenreKey =
  | 'action'
  | 'rpg'
  | 'adventure'
  | 'simulation'
  | 'strategy'
  | 'puzzle'
  | 'visual_novel'
  | 'sports_esports'
  | 'horror_mystery'
  | 'slice_of_life';

type CanonicalThemeKey =
  | 'time_travel'
  | 'future_robot_cat'
  | 'open_world'
  | 'cyberpunk'
  | 'cultivation_fantasy'
  | 'school'
  | 'post_apocalypse'
  | 'music_idol'
  | 'culinary'
  | 'roguelike'
  | 'pixel_art'
  | 'esports';

function normalizeComboText(value?: string | null): string {
  return (value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
}

function detectCanonicalGenreKey(raw?: string | null): CanonicalGenreKey | null {
  const text = normalizeComboText(raw);
  if (!text) return null;
  if (/nhap vai|\brpg\b|jrpg|arpg/.test(text)) return 'rpg';
  if (/hanh dong|action|shonen|chien dau|mecha/.test(text)) return 'action';
  if (/phieu luu|adventure|fantasy|tham hiem/.test(text)) return 'adventure';
  if (/mo phong|simulation|quan ly|tycoon|xay dung/.test(text)) return 'simulation';
  if (/chien thuat|strategy|tactical|moba|rts|tower defense/.test(text)) return 'strategy';
  if (/giai do|puzzle|tri tue/.test(text)) return 'puzzle';
  if (/visual novel|tinh cam|romance|hen ho|galgame|otome/.test(text)) return 'visual_novel';
  if (/the thao|esport|bong da|bong ro|dua xe/.test(text)) return 'sports_esports';
  if (/kinh di|trinh tham|horror|mystery|tam ly|dieu tra/.test(text)) return 'horror_mystery';
  if (/doi thuong|slice of life|chua lanh|iyashikei|hai huoc/.test(text)) return 'slice_of_life';
  return null;
}

function detectCanonicalThemeKey(raw?: string | null): CanonicalThemeKey | null {
  const text = normalizeComboText(raw);
  if (!text) return null;
  if (/du hanh thoi gian|thoi gian|time travel|vong lap|xuyen khong/.test(text)) return 'time_travel';
  if (/meo may|robot meo|tuong lai|doraemon|android/.test(text)) return 'future_robot_cat';
  if (/the gioi mo|open world|sandbox/.test(text)) return 'open_world';
  if (/cyberpunk|cong nghe cao|sci-?fi|khoa hoc vien tuong/.test(text)) return 'cyberpunk';
  if (/tu tien|huyen huyen|tien hiep|kiem hiep|vo hiep|ma phap|isekai/.test(text)) return 'cultivation_fantasy';
  if (/hoc duong|truong hoc|sinh vien|cau lac bo/.test(text)) return 'school';
  if (/hau tan the|tan the|sinh ton|zombie|apocalypse/.test(text)) return 'post_apocalypse';
  if (/am nhac|idol|ban nhac|ca si|nhac cu/.test(text)) return 'music_idol';
  if (/am thuc|nau an|dau bep|nha hang|ramen|banh/.test(text)) return 'culinary';
  if (/roguelike|roguelite|ham nguc|dungeon/.test(text)) return 'roguelike';
  if (/pixel art|pixel|retro|8-?bit|16-?bit/.test(text)) return 'pixel_art';
  if (/esport|giai dau|tuyen thu/.test(text)) return 'esports';
  return null;
}

const LEGENDARY_COMBO_PAIRS = new Set<string>([
  'rpg+open_world',
  'rpg+cultivation_fantasy',
  'rpg+roguelike',
  'slice_of_life+future_robot_cat',
  'slice_of_life+culinary',
  'strategy+esports',
  'strategy+roguelike',
  'strategy+cyberpunk',
  'action+cyberpunk',
  'action+post_apocalypse',
  'adventure+time_travel',
  'adventure+open_world',
  'simulation+culinary',
  'simulation+music_idol',
  'simulation+pixel_art',
  'visual_novel+school',
  'visual_novel+time_travel',
  'horror_mystery+time_travel',
  'horror_mystery+school',
  'sports_esports+school',
  'sports_esports+esports',
]);

const GREAT_COMBO_PAIRS = new Set<string>([
  'action+cultivation_fantasy',
  'action+roguelike',
  'action+pixel_art',
  'action+open_world',
  'action+time_travel',
  'rpg+pixel_art',
  'rpg+time_travel',
  'rpg+cyberpunk',
  'rpg+post_apocalypse',
  'rpg+future_robot_cat',
  'adventure+future_robot_cat',
  'adventure+pixel_art',
  'adventure+cultivation_fantasy',
  'adventure+post_apocalypse',
  'adventure+roguelike',
  'simulation+school',
  'simulation+future_robot_cat',
  'simulation+cyberpunk',
  'simulation+open_world',
  'strategy+cultivation_fantasy',
  'strategy+pixel_art',
  'strategy+open_world',
  'strategy+time_travel',
  'strategy+post_apocalypse',
  'puzzle+time_travel',
  'puzzle+pixel_art',
  'puzzle+future_robot_cat',
  'puzzle+culinary',
  'puzzle+cyberpunk',
  'visual_novel+music_idol',
  'visual_novel+cyberpunk',
  'visual_novel+cultivation_fantasy',
  'visual_novel+future_robot_cat',
  'visual_novel+culinary',
  'sports_esports+music_idol',
  'sports_esports+pixel_art',
  'sports_esports+cyberpunk',
  'horror_mystery+post_apocalypse',
  'horror_mystery+cyberpunk',
  'horror_mystery+pixel_art',
  'horror_mystery+cultivation_fantasy',
  'slice_of_life+school',
  'slice_of_life+music_idol',
  'slice_of_life+pixel_art',
]);

const MISMATCH_COMBO_PAIRS = new Set<string>([
  'horror_mystery+future_robot_cat',
  'horror_mystery+music_idol',
  'horror_mystery+culinary',
  'slice_of_life+post_apocalypse',
  'slice_of_life+roguelike',
  'sports_esports+post_apocalypse',
  'puzzle+post_apocalypse',
  'puzzle+open_world',
  'visual_novel+roguelike',
]);

function buildComboEvaluation(tier: KairoComboTier): KairoComboEvaluation {
  switch (tier) {
    case 'Combo Huyền Thoại':
      return {
        tier,
        badgeText: 'Combo: Huyền thoại ★★',
        effectHint: 'Độ tương thích đỉnh cao · Cộng mạnh Điểm Sáng Tạo & dễ kích hoạt truyền miệng',
      };
    case 'Tuyệt Vời':
      return {
        tier,
        badgeText: 'Combo: Tuyệt vời ★',
        effectHint: 'Phối hợp ăn ý · Cộng thêm Điểm Sáng Tạo & ghi điểm tốt với giới phê bình',
      };
    case 'Lệch Pha':
      return {
        tier,
        badgeText: 'Combo: Lệch pha ⚠',
        effectHint: 'Thể loại & Chủ đề khó ăn khớp · Bị trừ Điểm Sáng Tạo trừ khi kịch bản xuất sắc',
      };
    default:
      return {
        tier: 'Bình Thường',
        badgeText: 'Combo: Bình thường',
        effectHint: 'Phối hợp an toàn · Chất lượng phụ thuộc tay nghề nhân sự và thiết bị',
      };
  }
}

export function evaluateKairoGenreThemeCombo(
  genre?: string | null,
  theme?: string | null,
  declaredCompatibility?: string | null,
): KairoComboEvaluation {
  const declared = normalizeComboText(declaredCompatibility);
  if (/huyen thoai|doc dao|amazing|legend/.test(declared)) {
    return buildComboEvaluation('Combo Huyền Thoại');
  }
  if (/tuyet voi|great/.test(declared)) {
    return buildComboEvaluation('Tuyệt Vời');
  }
  if (/lech pha|bad|xau|kem/.test(declared)) {
    return buildComboEvaluation('Lệch Pha');
  }

  const gKey = detectCanonicalGenreKey(genre);
  const tKey = detectCanonicalThemeKey(theme);
  if (gKey && tKey) {
    const pairKey = `${gKey}+${tKey}`;
    if (LEGENDARY_COMBO_PAIRS.has(pairKey)) {
      return buildComboEvaluation('Combo Huyền Thoại');
    }
    if (GREAT_COMBO_PAIRS.has(pairKey)) {
      return buildComboEvaluation('Tuyệt Vời');
    }
    if (MISMATCH_COMBO_PAIRS.has(pairKey)) {
      return buildComboEvaluation('Lệch Pha');
    }
  }

  return buildComboEvaluation('Bình Thường');
}

export interface KairoStudioTrackOption {
  id: KairoStudioTrackId;
  label: string;
  shortLabel: string;
  mediumLabel: string;
  tagline: string;
  starterEquipment: Array<{
    name: string;
    category: string;
    tier: string;
    bonus: string;
  }>;
  starterIdeas: Array<{
    name: string;
    kind: 'Thể loại' | 'Chủ đề' | 'Tư liệu nghiên cứu';
    source: string;
  }>;
}

export const KAIRO_STUDIO_TRACK_OPTIONS: KairoStudioTrackOption[] = [
  {
    id: 'manga',
    label: 'Manga Studio (The Manga Works)',
    shortLabel: 'Manga Studio',
    mediumLabel: 'Manga',
    tagline:
      'Sáng tác oneshot, đấu thầu đăng dài kỳ trên tuần san, thuê trợ lý vẽ nền/tô bóng và đưa truyện lên bản in Tankobon + chuyển thể Anime.',
    starterEquipment: [
      {
        name: 'Bàn vẽ gỗ cũ & Bút sắt G-Pen',
        category: 'Bàn vẽ & Đồ họa',
        tier: 'Cấp 1',
        bonus: '+4 Nét vẽ/lượt · Tốn Thể lực hơn bảng vẽ điện tử',
      },
      {
        name: 'Kệ tài liệu Manga & Đèn bàn chống cận',
        category: 'Tiện nghi & Hồi Thể lực',
        tier: 'Cấp 1',
        bonus: '+3 Kịch bản · Giữ nhịp thức đêm chạy deadline ổn định',
      },
    ],
    starterIdeas: [
      { name: 'Shonen Hành Động', kind: 'Thể loại', source: 'Vốn nền tảng' },
      { name: 'Học Đường Đời Thường', kind: 'Chủ đề', source: 'Quan sát thực tế' },
      { name: 'Kỹ thuật chia khung truyện (Koma-wari)', kind: 'Tư liệu nghiên cứu', source: 'Tạp chí Manga cũ' },
    ],
  },
  {
    id: 'anime',
    label: 'Anime Studio (Anime Studio Story)',
    shortLabel: 'Anime Studio',
    mediumLabel: 'Anime',
    tagline:
      'Lập kế hoạch Anime theo mùa 12 tập, chọn khung giờ phát sóng, tuyển đạo diễn hình ảnh & Seiyuu, thu hồi vốn qua bản quyền streaming và Figure/Blu-ray.',
    starterEquipment: [
      {
        name: 'Bàn vẽ Keyframe & Máy scan bảng vẽ cơ bản',
        category: 'Bàn vẽ & Đồ họa',
        tier: 'Cấp 1',
        bonus: '+4 Đồ họa hoạt hình · Hỗ trợ sản xuất tập ngắn/OVA',
      },
      {
        name: 'Máy trạm dựng phim văn phòng (CPU tầm trung)',
        category: 'Phần cứng PC/Render',
        tier: 'Cấp 1',
        bonus: '+3 Nhịp điệu & Dựng cảnh · Tốc độ render cơ bản',
      },
    ],
    starterIdeas: [
      { name: 'Fantasy Phiêu Lưu', kind: 'Thể loại', source: 'Vốn nền tảng' },
      { name: 'Âm Nhạc & Ban Nhạc Trẻ', kind: 'Chủ đề', source: 'Khảo sát giới trẻ 2026' },
      { name: 'Sổ tay Storyboard & Góc máy điện ảnh', kind: 'Tư liệu nghiên cứu', source: 'Phim rạp sưu tầm' },
    ],
  },
  {
    id: 'gamedev',
    label: 'Game Dev Studio (Game Dev Story)',
    shortLabel: 'Game Dev Studio',
    mediumLabel: 'Game',
    tagline:
      'Chọn nền tảng PC/Console/Mobile, phối hợp Thể loại + Chủ đề độc đáo, lập trình Engine, fix bug trước ngày mở bán và tiến tới tự chế tạo máy chơi game riêng.',
    starterEquipment: [
      {
        name: 'Dàn PC Dev văn phòng & Bộ Engine mã nguồn mở',
        category: 'Phần cứng PC/Render',
        tier: 'Cấp 1',
        bonus: '+4 Đồ họa & Lập trình · Phù hợp game Indie PC/Mobile',
      },
      {
        name: 'Tai nghe kiểm âm & Thư viện SFX miễn phí',
        category: 'Âm thanh & MoCap',
        tier: 'Cấp 1',
        bonus: '+3 Âm thanh · Chưa có phòng thu riêng',
      },
    ],
    starterIdeas: [
      { name: 'RPG Nhập Vai', kind: 'Thể loại', source: 'Vốn nền tảng' },
      { name: 'Mô Phỏng Quản Lý', kind: 'Chủ đề', source: 'Đam mê cá nhân' },
      { name: 'Ghi chép thiết kế Gameplay Loop Indie', kind: 'Tư liệu nghiên cứu', source: 'Phân tích game đối thủ' },
    ],
  },
  {
    id: 'multi_entertainment',
    label: 'Tập Đoàn Giải Trí Đa Ngành',
    shortLabel: 'Đa Ngành (IP Empire)',
    mediumLabel: 'IP Đa ngành',
    tagline:
      'Vận hành hệ sinh thái sáng tạo tổng hợp — khởi đi từ một IP gốc (Manga/Webnovel/Indie Game) rồi mở rộng đồng bộ sang Anime, Game AAA, Merchandise & Điện ảnh.',
    starterEquipment: [
      {
        name: 'Bộ bàn làm việc đa năng & Workstation khởi nghiệp',
        category: 'Phần cứng PC/Render',
        tier: 'Cấp 1',
        bonus: '+4 Sáng tạo đa phương tiện · Linh hoạt chuyển đổi dự án',
      },
      {
        name: 'Bảng trắng lập kế hoạch IP & Góc trà cà phê nhỏ',
        category: 'Tiện nghi & Hồi Thể lực',
        tier: 'Cấp 1',
        bonus: '+3 Kịch bản · Hồi +5% Thể lực khi họp ý tưởng',
      },
    ],
    starterIdeas: [
      { name: 'Đô Thị Hiện Đại 2026', kind: 'Thể loại', source: 'Vốn nền tảng' },
      { name: 'Khởi Nghiệp & Thử Thách', kind: 'Chủ đề', source: 'Trải nghiệm thực tế' },
      { name: 'Sơ đồ khai thác bản quyền Đa phương tiện (Media Mix)', kind: 'Tư liệu nghiên cứu', source: 'Nghiên cứu thị trường' },
    ],
  },
];

export const KAIRO_STUDIO_HQ_PRESETS: Array<{
  id: string;
  label: string;
  regionHint: string;
}> = [
  {
    id: 'tokyo',
    label: 'Tokyo (Akihabara / Shibuya)',
    regionHint: 'Thủ phủ Manga, Anime, Console & cộng đồng Otaku toàn cầu',
  },
  {
    id: 'shanghai',
    label: 'Thượng Hải (Từ Gia Hối / Phố Đông)',
    regionHint: 'Trung tâm Game Gacha/ACGN, Donghua & nền tảng Bilibili/Khởi Điểm',
  },
  {
    id: 'seoul',
    label: 'Seoul (Gangnam)',
    regionHint: 'Đế chế Webtoon cuộn dọc, Game Online/Esports & Media toàn cầu',
  },
  {
    id: 'los_angeles',
    label: 'Los Angeles (Hollywood)',
    regionHint: 'Kinh đô điện ảnh, Game AAA phương Tây, Streaming & quỹ đầu tư giải trí',
  },
];

export interface KairoStudioScaleOption {
  id: KairoStudioScaleId;
  label: string;
  shortLabel: string;
  startingFundsUsd: number;
  startingStaffCount: number;
  hqScaleLabel: string;
  monthlyRentUsd: number;
}

export const KAIRO_STUDIO_SCALE_OPTIONS: KairoStudioScaleOption[] = [
  {
    id: 'solo_room',
    label: 'Phòng trọ 1 người (Vốn 5.000 USD · Tự cày từ số 0)',
    shortLabel: 'Phòng trọ 1 người ($5,000)',
    startingFundsUsd: 5000,
    startingStaffCount: 1,
    hqScaleLabel: 'Phòng trọ khởi nghiệp',
    monthlyRentUsd: 450,
  },
  {
    id: 'small_office',
    label: 'Văn phòng nhỏ 3 người (Vốn 25.000 USD)',
    shortLabel: 'Văn phòng nhỏ 3 người ($25,000)',
    startingFundsUsd: 25000,
    startingStaffCount: 3,
    hqScaleLabel: 'Văn phòng nhỏ (3 chỗ ngồi)',
    monthlyRentUsd: 1800,
  },
  {
    id: 'indie_funded',
    label: 'Studio độc lập có vốn đầu tư (Vốn 100.000 USD)',
    shortLabel: 'Studio độc lập có vốn ($100,000)',
    startingFundsUsd: 100000,
    startingStaffCount: 5,
    hqScaleLabel: 'Studio độc lập tiêu chuẩn',
    monthlyRentUsd: 4800,
  },
];

export const DEFAULT_KAIRO_STUDIO_PROFILE: KairoStudioProfile = {
  studioName: 'Kairo Pixel Studio',
  trackId: 'gamedev',
  trackLabel: 'Game Dev Studio (Game Dev Story)',
  headquarters: 'Tokyo (Akihabara / Shibuya)',
  scaleId: 'solo_room',
  scaleLabel: 'Phòng trọ 1 người (Vốn 5.000 USD · Tự cày từ số 0)',
  startingFundsUsd: 5000,
  startingStaffCount: 1,
};

export function getKairoStudioTrackOption(
  trackId?: string | null,
): KairoStudioTrackOption {
  return (
    KAIRO_STUDIO_TRACK_OPTIONS.find((t) => t.id === trackId) ||
    KAIRO_STUDIO_TRACK_OPTIONS[2]
  );
}

export function getKairoStudioScaleOption(
  scaleId?: string | null,
): KairoStudioScaleOption {
  return (
    KAIRO_STUDIO_SCALE_OPTIONS.find((s) => s.id === scaleId) ||
    KAIRO_STUDIO_SCALE_OPTIONS[0]
  );
}

export function normalizeKairoStudioProfile(
  raw?: Partial<KairoStudioProfile> | null,
): KairoStudioProfile {
  const track = getKairoStudioTrackOption(raw?.trackId);
  const scale = getKairoStudioScaleOption(raw?.scaleId);
  const studioName =
    typeof raw?.studioName === 'string' && raw.studioName.trim()
      ? raw.studioName.trim().slice(0, 80)
      : DEFAULT_KAIRO_STUDIO_PROFILE.studioName;
  const headquarters =
    typeof raw?.headquarters === 'string' && raw.headquarters.trim()
      ? raw.headquarters.trim().slice(0, 100)
      : DEFAULT_KAIRO_STUDIO_PROFILE.headquarters;
  return {
    studioName,
    trackId: track.id,
    trackLabel: track.label,
    headquarters,
    scaleId: scale.id,
    scaleLabel: scale.label,
    startingFundsUsd:
      typeof raw?.startingFundsUsd === 'number' &&
      Number.isFinite(raw.startingFundsUsd) &&
      raw.startingFundsUsd > 0
        ? Math.round(raw.startingFundsUsd)
        : scale.startingFundsUsd,
    startingStaffCount:
      typeof raw?.startingStaffCount === 'number' &&
      Number.isFinite(raw.startingStaffCount) &&
      raw.startingStaffCount >= 1
        ? Math.round(raw.startingStaffCount)
        : scale.startingStaffCount,
  };
}

const RAW_KAIRO_STUDIO_BUILTIN_ENTRIES: WorldLorebookEntry[] = [
  {
    id: `${KAIRO_STUDIO_BUILTIN_ID_PREFIX}uid_0`,
    name: '[UID 0] Quy Luật Vòng Lặp Sáng Tạo Kairosoft (4 Giai Đoạn, Ma Trận Combo & Hall of Fame 32/40)',
    keywords: [
      'kairo',
      'studio',
      'dự án',
      'ý tưởng',
      'deadline',
      'phát hành',
      'chấm điểm',
      'hall of fame',
      'bản quyền',
      'chuyển thể',
      'combo',
      'tương thích',
    ],
    content: `[UID 0 — QUY LUẬT VÒNG LẶP SÁNG TẠO KAIROSOFT]
Mọi dự án sáng tạo (Manga, Anime, Game hoặc IP Đa ngành) đều vận hành theo đúng 4 giai đoạn chặt chẽ, rõ cảm giác "nuôi tác phẩm từ bản nháp đến siêu phẩm":
1. GIAI ĐOẠN 1 — LÊN Ý TƯỞNG & MA TRẬN ĐỘ TƯƠNG THÍCH COMBO (Thể loại + Chủ đề):
   - Người chơi chọn phối hợp **1 Thể loại (Genre)** + **1 Chủ đề (Tag)** từ kho chuẩn RAWG + Kairosoft (chi tiết tại UID 1).
   - AI BẮT BUỘC tự động đánh giá **Độ tương thích Combo** theo 4 bậc và phản ánh trực tiếp vào điểm Sáng tạo khi ra mắt:
     * **Combo Huyền Thoại** *(VD: RPG + Thế giới mở, Đời thường + Mèo máy tương lai, Chiến thuật + Esports, Hành động + Cyberpunk, Mô phỏng + Ẩm thực)*: Cộng mạnh Điểm Sáng Tạo (+25% đến +35%), tăng vọt tỷ lệ kích hoạt truyền miệng và đề cử Hall of Fame.
     * **Tuyệt Vời** *(VD: Hành động + Roguelike, Phiêu lưu + Pixel Art, Visual Novel + Âm nhạc/Idol)*: Cộng thêm Điểm Sáng Tạo (+10% đến +15%), dễ ghi điểm tốt với giới phê bình.
     * **Bình Thường**: An toàn, không cộng/trừ thưởng Combo — kết quả phụ thuộc vào tay nghề nhân sự và thiết bị.
     * **Lệch Pha** *(VD: Kinh dị/Trinh thám + Mèo máy tương lai, Đời thường + Hậu tận thế, Giải đố + Thế giới mở)*: Bị trừ Điểm Sáng Tạo (-15% đến -25%) khi ra mắt, trừ khi kịch bản bẻ lái cực kỳ xuất sắc để lật kèo.
2. GIAI ĐOẠN 2 — SẢN XUẤT & CHẠY DEADLINE (Tích lũy 4 Chỉ Số Cốt Lõi):
   - Tiến độ chạy từ \`0% → 100%\` qua từng chặng (Phác thảo/Prototype → Sản xuất chính → Chạy nước rút Deadline → Kiểm thử/Fix bug/Chỉnh bản in).
   - Xuyên suốt quá trình sản xuất, dự án tích lũy 4 chỉ số đặc trưng của dòng game Kairosoft:
     * **Nét vẽ / Đồ họa** (Art & Graphics)
     * **Kịch bản / Cốt truyện** (Story & Script)
     * **Âm thanh / Nhịp điệu** (Sound & Pacing)
     * **Độ sáng tạo** (Creativity & Fun)
   - Trong quá trình làm việc có thể phát sinh sự cố thực tế: lỗi bug cứng đầu, trễ hạn in, mất điện, nhân sự bí ý tưởng hoặc bất ngờ bùng nổ sáng tạo (Aura).
3. GIAI ĐOẠN 3 — PHÁT HÀNH & HỘI ĐỒNG CHẤM ĐIỂM (4 NHÀ PHÊ BÌNH · THANG 40):
   - Khi tác phẩm ra mắt, **4 nhà phê bình / tạp chí chuyên ngành** (như Famitsu / IGN / AnimeNews / Tuần san Manga — đôi khi có sự góp mặt khách mời của các giám khảo kinh điển Kairosoft như **Kairobot**, **Sally Prin**, **Mister X**) sẽ lần lượt chấm điểm từ **1 đến 10** kèm câu nhận xét sắc sảo, thực tế (KHÔNG tâng bốc vô lý).
   - Tổng điểm **≥ 32/40** kích hoạt danh hiệu **🏆 Hall of Fame (Đền Thờ Danh Vọng / Bùng Nổ Doanh Số)**, tăng mạnh lượng fan cốt lõi, doanh thu dài hạn và mở khóa lời mời chuyển thể/hợp tác lớn.
   - Dưới 24/40 là tác phẩm trung bình/kén khách, doanh thu thấp, cần rút kinh nghiệm nâng cấp thiết bị hoặc học thêm tư liệu.
4. GIAI ĐOẠN 4 — KHAI THÁC BẢN QUYỀN & CHUYỂN THỂ ĐA NGÀNH (MEDIA MIX):
   - Tác phẩm thành công tiếp tục sinh lời qua tái bản Tankobon, DLC/Bản mở rộng, bản quyền quốc tế, Merchandise (Figure, Artbook, Nhạc phim) và chuỗi chuyển thể liên ngành: **Manga → Anime → Game → Live-Action / Điện ảnh**.`,
    enabled: true,
    constant: true,
    order: 100,
  },
  {
    id: `${KAIRO_STUDIO_BUILTIN_ID_PREFIX}uid_1`,
    name: '[UID 1] Nghiên Cứu Nguồn Cảm Hứng, Kho Hệ Máy Console & Ma Trận Thể Loại/Chủ Đề (Chuẩn RAWG + Kairosoft)',
    keywords: [
      'nghiên cứu',
      'cảm hứng',
      'hiệu sách',
      'tiểu thuyết',
      'light novel',
      'console',
      'engine',
      'triển lãm',
      'chủ đề mới',
      'tư liệu',
      'rawg',
      'platform',
      'hệ máy',
      'switch',
      'ps5',
      'xbox',
      'steam deck',
      'vr',
      'mobile',
      'retro',
      'thể loại',
      'chủ đề',
      'combo',
    ],
    content: `[UID 1 — NGHIÊN CỨU NGUỒN CẢM HỨNG, KHO HỆ MÁY CONSOLE & MA TRẬN THỂ LOẠI/CHỦ ĐỀ CHUẨN RAWG + KAIROSOFT]
Không có tác phẩm hay nào sinh ra từ việc ngồi lì trong phòng kín mãi mãi. Nhân vật chính và nhân sự có thể chi thời gian & kinh phí đi **Nghiên cứu thực tế / Tiêu thụ văn hóa phẩm** để kiếm **Điểm Nghiên cứu (RP)** và mở khóa **Chủ đề mới / Thể loại mới / Hệ máy mới / Kỹ thuật sáng tác mới**:
1. HOẠT ĐỘNG SĂN Ý TƯỞNG THEO NGÀNH:
   - **Manga Studio:** Đi hiệu sách cũ, mua tuần san (Jump, Magazine, Sunday) phân tích ngắt trang (cliffhanger), đọc tiểu thuyết mạng/sảng văn trên Khởi Điểm/Tấn Giang/Syosetsu, đi thực địa quan sát đời sống (chợ đêm, ga tàu, quán ramen, trường học).
   - **Anime Studio:** Mua bản quyền/nghiên cứu Light Novel & Manga ăn khách, xem phim rạp học ánh sáng/cắt cảnh, đi thực tế bối cảnh (Location Scouting), dự triển lãm Comiket / AnimeJapan / BilibiliWorld.
   - **Game Dev Studio:** Mua các hệ máy chơi game từ cổ điển tới thế hệ mới về nghiên cứu trực tiếp, mổ xẻ gameplay bom tấn đối thủ, mua giấy phép phát hành (Dev Kit / Platform License) và Engine hiện đại.
   - **Tập đoàn Giải trí Đa ngành:** Kết hợp toàn bộ các phương thức săn tư liệu trên để xây dựng vũ trụ IP liên thông Truyện – Phim – Game.
2. KHO HỆ MÁY CHƠI GAME (PLATFORMS — CHUẨN RAWG + KAIROSOFT CHO NHÁNH GAME DEV):
   Studio có thể mua máy về nghiên cứu hoặc mua giấy phép phát hành (Dev Kit) theo lộ trình vốn & quy mô:
   - **Cổ điển & Cầm tay (Vốn thấp · Dễ tiếp cận giai đoạn đầu):**
     * \`PC Indie\` (phí phát hành thấp, linh hoạt sáng tạo, dễ tung bản Demo trên Steam/Itch)
     * \`Game Boy / Retro Handheld\` (chuyên trị game Pixel Art/hoài niệm, chi phí dev rất rẻ)
     * \`PS1 / PS2\` (tư liệu vàng về thiết kế RPG/Hành động cổ điển, tạo bản remaster/retro-style)
     * \`PSP / DS\` (thiết kế game cầm tay sáng tạo, nhịp chơi gọn và cuốn)
   - **Hiện đại & Thế hệ mới (Doanh số lớn · Cần vốn mua Dev Kit & đội ngũ mạnh):**
     * \`Nintendo Switch / Switch 2\` (vua doanh số game gia đình, RPG, Đời thường & Indie)
     * \`PlayStation 5\` (thị trường bom tấn đồ họa cao, Hành động/Phiêu lưu/JRPG)
     * \`Xbox Series X\` (mạnh về Game Pass, Bắn súng/Chiến thuật/Thế giới mở phương Tây)
     * \`Steam Deck\` (tệp game thủ hardcore chuộng Roguelike, RPG, Indie tối ưu cầm tay)
     * \`Mobile (iOS/Android)\` (tệp người dùng khổng lồ, mạnh về Gacha/Mô phỏng/Giải đố/Esports di động)
     * \`Kính thực tế ảo VR\` (đột phá trải nghiệm nhập vai/Kinh dị/Âm nhạc, kén phần cứng nhưng điểm Sáng tạo rất cao)
     * **\`Hệ máy Console độc quyền do chính Studio tự phát triển\`** *(Mở khóa khi đạt Cấp Tập đoàn & có kỹ sư phần cứng hạng S như Chimpan Z — tốn vốn R&D khổng lồ nhưng thu trọn lợi nhuận nền tảng!)*
3. KHO THỂ LOẠI (GENRES) & CHỦ ĐỀ (TAGS) KẾT HỢP ĐA NGÀNH (MANGA / ANIME / GAME):
   - **10 Thể loại chuẩn (Genres):**
     1. \`Hành động (Action)\` · 2. \`Nhập vai (RPG)\` · 3. \`Phiêu lưu (Adventure)\` · 4. \`Mô phỏng (Simulation)\` · 5. \`Chiến thuật (Strategy)\` · 6. \`Giải đố (Puzzle)\` · 7. \`Visual Novel / Tình cảm\` · 8. \`Thể thao / Esports\` · 9. \`Kinh dị / Trinh thám\` · 10. \`Đời thường (Slice of Life)\`.
   - **11 Chủ đề chuẩn (Tags):**
     1. \`Du hành thời gian\` · 2. \`Mèo máy tương lai\` · 3. \`Thế giới mở (Open World)\` · 4. \`Cyberpunk\` · 5. \`Tu tiên / Huyền huyễn\` · 6. \`Học đường\` · 7. \`Hậu tận thế\` · 8. \`Âm nhạc / Idol\` · 9. \`Ẩm thực\` · 10. \`Roguelike\` · 11. \`Pixel Art\`.
4. QUY TẮC MA TRẬN ĐỘ TƯƠNG THÍCH (COMBO MATRIX):
   - Khi ghép **1 Thể loại + 1 Chủ đề**, AI tự động chấm hạng Combo và ghi rõ trong HUD/MVU (\`Combo Huyền Thoại\` / \`Tuyệt Vời\` / \`Bình Thường\` / \`Lệch Pha\`):
     * **Combo Huyền Thoại (+Điểm Sáng Tạo cực mạnh):** VD \`Nhập vai (RPG) + Thế giới mở (Open World)\`, \`Đời thường (Slice of Life) + Mèo máy tương lai\`, \`Chiến thuật (Strategy) + Esports\`, \`Hành động + Cyberpunk\`, \`Phiêu lưu + Du hành thời gian\`, \`Mô phỏng + Ẩm thực\`, \`Visual Novel + Học đường\`, \`Nhập vai (RPG) + Tu tiên / Huyền huyễn\`, \`Kinh dị / Trinh thám + Du hành thời gian\`.
     * **Tuyệt Vời (+Điểm Sáng Tạo tốt):** VD \`Hành động + Roguelike\`, \`Nhập vai (RPG) + Pixel Art\`, \`Đời thường + Học đường\`, \`Mô phỏng + Âm nhạc / Idol\`, \`Chiến thuật + Hậu tận thế\`, \`Giải đố + Du hành thời gian\`.
     * **Bình Thường (Ổn định):** Các tổ hợp cân bằng, không cộng/trừ thưởng đặc biệt.
     * **Lệch Pha (-Điểm Sáng Tạo khi ra mắt):** VD \`Kinh dị / Trinh thám + Mèo máy tương lai\`, \`Đời thường + Hậu tận thế\`, \`Thể thao / Esports + Hậu tận thế\`, \`Giải đố + Thế giới mở\`, \`Visual Novel + Roguelike\`.`,
    enabled: true,
    constant: true,
    order: 99,
  },
  {
    id: `${KAIRO_STUDIO_BUILTIN_ID_PREFIX}uid_2`,
    name: '[UID 2] Nâng Cấp Máy Móc, Dev Kit Console, Bàn Làm Việc & Cơ Sở Vật Chất Studio',
    keywords: [
      'máy móc',
      'thiết bị',
      'nâng cấp',
      'wacom',
      'pc',
      'gpu',
      'phòng thu',
      'motion capture',
      'văn phòng',
      'cơ sở vật chất',
      'dev kit',
      'console',
      'switch',
      'ps5',
      'xbox',
      'steam deck',
      'vr',
    ],
    content: `[UID 2 — NÂNG CẤP MÁY MÓC, DEV KIT CONSOLE, BÀN LÀM VIỆC & CƠ SỞ VẬT CHẤT STUDIO]
Mọi nâng cấp cơ sở vật chất và hệ máy nghiên cứu/Dev Kit đều phải tốn tiền thật từ Quỹ Studio, có lộ trình từng bậc rõ ràng và tác động trực tiếp vào tốc độ tăng 4 chỉ số sáng tạo + khả năng hồi phục Thể lực nhân sự:
- **Cấp 1 — Khởi nghiệp tiết kiệm:** Bàn gỗ cũ, bút mực G-Pen truyền thống, PC Dev văn phòng tầm trung, ghế thường; hệ máy khởi đầu là \`PC Indie\`, \`Mobile (iOS/Android)\` hoặc bộ máy cổ điển sưu tầm (\`Game Boy / Retro Handheld\`, \`PS1 / PS2\`, \`PSP / DS\`). Chi phí duy trì thấp nhưng dễ mỏi lưng, tốn Thể lực khi chạy deadline, trần chỉ số Đồ họa/Âm thanh thấp.
- **Cấp 2 — Studio bán chuyên:** *Bảng vẽ màn hình Wacom Cintiq*, màn hình chuẩn màu, PC trang bị GPU render tầm trung, *Ghế công thái học*, *Máy pha cà phê & tủ lạnh nhỏ*, bổ sung Dev Kit \`Nintendo Switch / Switch 2\` hoặc \`Steam Deck\`. Tăng +20% tốc độ cộng Nét vẽ/Đồ họa và giảm tốc độ tụt Thể lực.
- **Cấp 3 — Chuyên nghiệp hiện đại:** *Dàn PC Render GPU cụm máy trạm*, *Phòng thu âm cách âm chuyên dụng*, Dev Kit \`PlayStation 5\`, \`Xbox Series X\`, bộ thiết bị \`Kính thực tế ảo VR\`, thư viện tài nguyên/Engine bản quyền cao cấp, phòng nghỉ trưa & khu ăn nhẹ cho nhân sự. Đẩy mạnh chất lượng Âm thanh/Nhịp điệu và tỷ lệ kích hoạt Bùng Nổ Sáng Tạo.
- **Cấp 4 — Trụ sở Đế chế Giải trí (Cấp Tập đoàn):** *Phòng Motion Capture (MoCap)*, phòng chiếu kiểm định phim chuẩn rạp, phòng Lab phần cứng R&D để phát triển **\`Hệ máy Console độc quyền do chính Studio tự phát triển\`**, trụ sở nhiều tầng tại khu trung tâm (Akihabara/Shibuya, Từ Gia Hối, Gangnam, Hollywood). Mở khóa năng lực sản xuất siêu phẩm AAA / Anime điện ảnh / Hệ sinh thái Console riêng.
*Lưu ý:* Cấm tặng không máy móc hay Dev Kit cao cấp — mỗi món thiết bị/hệ máy mới đều phải mua/đầu tư rõ giá tiền trong cốt truyện và cập nhật vào danh sách thiết bị của MVU.`,
    enabled: true,
    constant: true,
    order: 98,
  },
  {
    id: `${KAIRO_STUDIO_BUILTIN_ID_PREFIX}uid_3`,
    name: '[UID 3] Quản Lý Nhân Sự, Thể Lực (Stamina), Cảm Hứng (Aura) & Dàn Nhân Vật Kinh Điển Kairosoft',
    keywords: [
      'nhân sự',
      'tuyển dụng',
      'trợ lý',
      'biên tập',
      'lập trình viên',
      'họa sĩ',
      'seiyuu',
      'thể lực',
      'cảm hứng',
      'aura',
      'lương',
      'kairobot',
      'sally prin',
      'mister x',
      'chimpan z',
      'grizzly bearington',
      'thư ký',
    ],
    content: `[UID 3 — QUẢN LÝ NHÂN SỰ, THỂ LỰC, CẢM HỨNG & DÀN NHÂN VẬT KINH ĐIỂN KAIROSOFT]
1. NHÂN SỰ CÓ CÁ TÍNH & HỒ SƠ RÕ RÀNG:
   - Mỗi nhân viên, biên tập viên, trợ lý họa sĩ, lập trình viên, nhạc sĩ hay Seiyuu đều có tính cách riêng, điểm mạnh/yếu nghề nghiệp, mức **Lương hàng tháng (USD)** và ước mơ riêng — tuyệt đối không biến họ thành "NPC gật đầu vô hồn".
2. HAI CHỈ SỐ SINH TỬ: **THỂ LỰC (Stamina 0–100%)** & **CẢM HỨNG (Inspiration / Aura)**:
   - Nếu ép nhân sự tăng ca liên tục khi Thể lực < 30%: sản phẩm tăng nguy cơ phát sinh lỗi (bug, nét vẽ méo, tập phim vỡ khung hình), giảm chất lượng chỉ số, hoặc nhân sự bị **Kiệt sức (Burnout)** phải nghỉ ốm, thậm chí xin nghỉ việc.
   - Khi quản lý biết thưởng nóng đúng lúc, nâng cấp ghế/máy móc, cho nghỉ phép hoặc rủ cả nhóm đi ăn lẩu/karaoke/đi chơi dã ngoại giải tỏa áp lực: nhân sự hồi nhanh Thể lực và có cơ hội kích hoạt trạng thái **✨ Bùng Nổ Sáng Tạo (Kairo Aura)** — nhân đôi lượng chỉ số đóng góp cho dự án trong 1–2 tuần.
3. DÀN NHÂN VẬT BIỂU TƯỢNG KINH ĐIỂN KAIROSOFT (RECURRING CHARACTERS — CÓ THỂ GẶP & CHIÊU MỘ):
   - Thế giới Kairo Studio 2026 khéo léo lồng ghép 6 gương mặt huyền thoại kinh điển của vũ trụ Kairosoft dưới vai trò tự nhiên (Ban Giám Khảo chấm điểm tác phẩm, Nhà đầu tư bí ẩn, Biên tập viên huyền thoại, Đối tác hoặc Nhân viên siêu cấp hạng S có thể chiêu mộ về sau khi Studio đủ danh tiếng & quỹ lương):
     * **Kairobot** *(Linh vật Robot trắng đầu vuông mắt xanh)*: Trưởng Ban Giám Khảo huyền thoại tại Lễ Trao Giải Cuối Năm & biểu tượng Hall of Fame; về sau khi Studio đạt cấp cao có thể nhận lời làm **Nhân sự siêu cấp toàn năng** (cộng cực mạnh cả 4 chỉ số sáng tạo).
     * **Sally Prin** *(Công chúa tóc vàng vương miện nhỏ)*: Biên tập viên ngôi sao / Nhà đầu tư quý tộc yêu nghệ thuật; thường bất ngờ ghé thăm thẩm định dự án tiềm năng, tài trợ truyền thông hoặc gia nhập đội ngũ khi Studio có tác phẩm Hall of Fame.
     * **Mister X** *(Quý ông vest đen đeo kính râm bí ẩn)*: Nhà phê bình sắc bén, nhà đầu tư thiên thần & tay môi giới bản quyền quốc tế bí ẩn; hay xuất hiện đúng lúc mang tới hợp đồng chuyển thể đa phương tiện, giấy phép công nghệ hiếm hoặc thử thách sinh tử.
     * **Chimpan Z** *(Chú khỉ đeo kính thiên tài công nghệ)*: Kỹ sư phần cứng & lập trình Engine thiên tài; chuyên xử lý bug khó, tối ưu đồ họa và là chìa khóa mở khóa dự án **tự chế tạo hệ máy Console / công nghệ dựng hình riêng**.
     * **Grizzly Bearington** *(Chú gấu nâu khổng lồ hiền lành)*: Họa sĩ/Đạo diễn nghệ thuật bậc thầy với phong thái ấm áp, sức bền Thể lực cực dồi dào và khả năng vực dậy tinh thần cả nhóm khi chạy deadline.
     * **Thư ký Kairo (Kairo Secretary)** *(Thư ký điều hành tận tụy)*: Trợ lý văn phòng chu đáo chuyên nhắc hạn tiền thuê, lịch phát hành, phản hồi cộng đồng fan và thông báo đề cử Lễ Trao Giải Cuối Năm.
4. LUẬT DANH BẠ NGHIÊM NGẶT:
   - Chỉ thêm nhân sự/đối tác/nhân vật kinh điển Kairosoft vào bảng MVU \`staffAndPartners\` sau khi họ **thực sự xuất hiện, gặp gỡ trực tiếp, chấm điểm hoặc gia nhập** trong cốt truyện (KHÔNG tự nhồi sẵn khi chưa gặp).
   - Một khi đã có tên trong bảng Nhân Sự & Đối Tác, **TUYỆT ĐỐI CẤM tự ý xóa bỏ** nhân vật đó khỏi MVU ở các lượt sau (trừ khi họ chính thức nghỉ việc/chấm dứt hợp đồng trong cốt truyện).`,
    enabled: true,
    constant: true,
    order: 97,
  },
  {
    id: `${KAIRO_STUDIO_BUILTIN_ID_PREFIX}uid_4`,
    name: '[UID 4] Thị Trường, Đối Thủ Cạnh Tranh Toàn Cầu & Lễ Trao Giải Cuối Năm',
    keywords: [
      'thị trường',
      'đối thủ',
      'bảng xếp hạng',
      'bxh',
      'giải thưởng',
      'cuối năm',
      'tân binh',
      'khung giờ',
      'xu hướng',
    ],
    content: `[UID 4 — THỊ TRƯỜNG, ĐỐI THỦ CẠNH TRANH & GIẢI THƯỞNG CUỐI NĂM]
1. CỤC DIỆN ĐỐI THỦ SÔ ĐỘNG:
   - Thị trường 2026 luôn chuyển động với hàng loạt studio cạnh tranh từ nhóm Indie mới nổi đến các gã khổng lồ kỳ cựu tại **Tokyo** (NXB tuần san lớn, hãng Anime/Console huyền thoại), **Thượng Hải** (ông lớn Game ACGN/Gacha & nền tảng streaming), **Seoul** (đế chế Webtoon & Game Online) và **Los Angeles** (hãng phim Hollywood & nhà phát hành AAA).
   - Đối thủ cũng liên tục tung bom tấn, giành khung giờ phát sóng vàng, tranh trang bìa tạp chí hoặc lôi kéo nhân tài bằng lương cao — tạo áp lực cạnh tranh chân thực.
2. XU HƯỚNG KHÁN GIẢ THEO MÙA:
   - Mỗi quý/mùa thị trường xoay vòng thị hiếu (VD: Mùa Xuân chuộng Học đường/Âm nhạc, Mùa Hè chuộng Hành động/Phiêu lưu, Mùa Thu chuộng Trinh thám/Tâm lý, Mùa Đông chuộng Giả tưởng/Ấm áp). Đón đúng xu hướng giúp doanh số tăng mạnh, ngược xu hướng thì phải nhờ chất lượng vượt trội để tự tạo trào lưu.
3. LỄ TRAO GIẢI CUỐI NĂM (THÁNG 12 HÀNG NĂM):
   - Cuối mỗi năm diễn ra **Lễ Trao Giải Ngành Sáng Tạo** (thường có **Kairobot** trao Cúp Vàng và **Sally Prin / Mister X** góp mặt trên hàng ghế danh dự) vinh danh các hạng mục lớn:
     * **Tân Binh Xuất Sắc Nhất (Best Newcomer)**
     * **Giải Đồ Họa / Kịch Bản / Âm Thanh Xuất Sắc**
     * **🏆 Tác Phẩm Của Năm (Grand Prize / GOTY / Anime of the Year / Manga Grand Award)**
     * **Giải Đạo Diễn / Tác Giả Vàng**
   - Đoạt giải thưởng mang lại tiền thưởng nóng, tăng vọt **Danh tiếng (Fame)**, mở khóa nhân tài hạng S (bao gồm cơ hội chiêu mộ **Chimpan Z**, **Grizzly Bearington**, **Sally Prin**, **Kairobot**) nộp đơn ứng tuyển và thu hút nhà đầu tư/đối tác lớn.`,
    enabled: true,
    constant: true,
    order: 96,
  },
  {
    id: `${KAIRO_STUDIO_BUILTIN_ID_PREFIX}uid_5`,
    name: '[UID 5] Hệ Sinh Thái Hiện Đại 2026, Mạng Xã Hội & Cộng Đồng Fan Quốc Tế',
    keywords: [
      '2026',
      'mạng xã hội',
      'fan',
      'cộng đồng',
      'trailer',
      'livestream',
      'drama',
      'trending',
      'review',
      'bình luận',
    ],
    content: `[UID 5 — HỆ SINH THÁI HIỆN ĐẠI 2026 & CỘNG ĐỒNG FAN]
- Bối cảnh nền là thế giới hiện đại năm **2026** chân thực, sống động:
  * Mạng xã hội tốc độ cao (X/Twitter, YouTube, TikTok, Bilibili, Reddit, diễn đàn Manga/Anime/Game) phản ứng tức thì ngay khi studio tung teaser, PV trailer, chương mở đầu hoặc bản demo chơi thử.
  * Độc giả và game thủ có đủ mọi sắc thái chân thực: fan cứng nhiệt huyết vẽ fanart/cosplay/phân tích từng chi tiết nhỏ (theorycrafting), người qua đường tò mò, reviewer khó tính soi từng lỗi đồ họa hay lỗ hổng kịch bản, và đôi khi cả drama bản quyền hoặc chiến dịch dìm điểm (review bomb) cần xử lý truyền thông khéo léo.
  * Livestream công bố dự án mới, bảng xếp hạng doanh số tuần (Oricon / Steam Top Sellers / App Store / Box Office), và các sự kiện ký tặng/offline fanmeeting đều là đòn bẩy quan trọng để biến người xem qua đường thành **Fan cốt lõi (Core Fandom)** trung thành.`,
    enabled: true,
    constant: true,
    order: 95,
  },
  {
    id: `${KAIRO_STUDIO_BUILTIN_ID_PREFIX}uid_6`,
    name: '[UID 6] Nhịp Thời Gian Quản Lý (Năm/Tháng/Tuần), Kinh Tế Chặt Chẽ & Tính Cách Chủ Studio Thực Tế',
    keywords: [
      'thời gian',
      'tuần',
      'tháng',
      'tài chính',
      'quỹ',
      'thu chi',
      'phá sản',
      'tính cách',
      'nhân vật chính',
    ],
    content: `[UID 6 — NHỊP THỜI GIAN QUẢN LÝ, KINH TẾ & TÍNH CÁCH NHÂN VẬT CHÍNH]
1. NHỊP THỜI GIAN QUẢN LÝ ĐẶC TRƯNG KAIROSOFT (NĂM · THÁNG · TUẦN):
   - Thời gian trong game tiến triển tự nhiên theo đúng hành động quản lý (1 tháng = 4 tuần; KHÔNG dùng đồng hồ cộng +5 phút ngoài truyện):
     * Đi hiệu sách/mua máy/nghiên cứu ngắn/gặp đối tác: trôi **1–3 ngày** (hoặc chuyển sang nửa sau tuần).
     * Lên ý tưởng, lập kế hoạch dự án, tuyển dụng/phỏng vấn: trôi **1 tuần**.
     * Chạy một chặng sản xuất, vẽ chương truyện, dựng tập phim, lập trình sprint: trôi **2–4 tuần** (tương ứng tăng mạnh tiến độ % và 4 chỉ số dự án).
   - Cuối mỗi tháng (hết Tuần 4 → sang Tháng mới), BẮT BUỘC chốt sổ **Thu/Chi tháng** (trừ tiền thuê văn phòng, lương nhân sự, khấu hao/chi phí vận hành; cộng doanh thu bán bản quyền/tái bản/doanh số sản phẩm đang lưu hành).
2. KINH TẾ THỰC TẾ, CÓ ÁP LỰC PHÁ SẢN:
   - Quỹ Studio luôn phải tính toán sát sao. Vung tay nâng cấp máy móc hoặc tuyển quá nhiều nhân sự lương cao khi chưa có tác phẩm sinh lời sẽ khiến dòng tiền âm liên tục, đối mặt nguy cơ nợ nần hoặc phải nhận hợp đồng gia công (Contract Work / Outsource) để cứu quỹ.
3. TÍNH CÁCH NHÂN VẬT CHÍNH (CHỦ STUDIO / SÁNG LẬP VIÊN):
   - Mặc định xây dựng nhân vật chính **đời thường, giàu đam mê sáng tạo, thực tế, biết đùa giỡn tự nhiên, biết lắng nghe và trân trọng đồng đội/nhân sự**, biết lo lắng trước hóa đơn tiền thuê nhà hay deadline dồn dập.
   - **TUYỆT ĐỐI CẤM** lối mòn "tổng tài lạnh lùng, mặt đơ, ít nói, khinh người, nhếch mép cười lạnh hay ảo tưởng thiên tài vô địch thiên hạ".
4. KHUNG UI CARD TỰ ĐỘNG:
   - Bọc gọn BXH doanh số tuần (Steam/Oricon) / bình luận fan X·Bilibili vào \`:::news\`, bảng tổng kết dự án / thu chi tháng vào \`:::dashboard\`, tin nhắn nhân sự / biên tập viên / đối tác vào \`:::chat\`, và thông báo mở khóa ý tưởng / giải thưởng vào \`:::system\`.`,
    enabled: true,
    constant: true,
    order: 94,
  },
];

export function getKairoStudioBuiltInLorebookEntries(): WorldLorebookEntry[] {
  const now = Date.now();
  return RAW_KAIRO_STUDIO_BUILTIN_ENTRIES.map((entry) => ({
    ...entry,
    keywords: [...entry.keywords],
    updatedAt: now,
  }));
}

export function stripKairoStudioBuiltInLorebook(
  entries?: WorldLorebookEntry[] | null,
): WorldLorebookEntry[] {
  if (!Array.isArray(entries)) return [];
  return entries.filter(
    (entry) =>
      entry &&
      typeof entry.id === 'string' &&
      !entry.id.startsWith(KAIRO_STUDIO_BUILTIN_ID_PREFIX),
  );
}

export function mergeWithKairoStudioBuiltInLorebook(
  existing?: WorldLorebookEntry[] | null,
): WorldLorebookEntry[] {
  const custom = stripKairoStudioBuiltInLorebook(existing);
  const builtIns = getKairoStudioBuiltInLorebookEntries();
  return [...builtIns, ...custom];
}
