import type {
  HunterJjkSixStats,
  HunterJjkTimelineId,
  HunterJjkWorldProfile,
  MvuHunterMeta,
  MvuHunterRank,
  MvuSnapshot,
  WorldInfo,
} from '../types/ark';

export interface JjkTimelinePreset {
  id: HunterJjkTimelineId;
  label: string;
  shortLabel: string;
  startDate: string;
  arcTitle: string;
  upcomingEventName: string;
  upcomingEventDays: number;
  summary: string;
  openingHint: string;
}

export const JJK_TIMELINE_PRESETS: readonly JjkTimelinePreset[] = [
  {
    id: 'main_2018_06',
    label: '2018.06 · Bản Chính (Sau khi Hổ Trượng Du Nhân nuốt ngón tay)',
    shortLabel: '2018.06 Bản Chính',
    startDate: '2018-06-15',
    arcTitle: 'Bản Chính 2018 · Khởi Nguyên Chú Thai',
    upcomingEventName: 'Biến cố Thiếu Niên Viện & Ấu Ngư Nghịch Phạt',
    upcomingEventDays: 21,
    summary:
      'Hổ Trượng Du Nhân vừa nhập học Cao Chuyên Tokyo làm vật chứa Túc Na; Ất Cốt Ưu Thái đang tu hành tại hải ngoại; "Hạ Dầu Kiệt" mang vết khâu trán thực chất là Quyến Tác.',
    openingHint:
      'Mùa hạ 2018 tại Tokyo. Một tuần sau vụ Hổ Trượng Du Nhân nuốt ngón tay Đặc Cấp Chú Vật, dị động chú linh gia tăng khắp vùng Kanto, các ủy thác từ "Cửa Sổ" liên tiếp đổ về.',
  },
  {
    id: 'hidden_inventory_2006_08',
    label: '2006.08 · Hoài Ngọc · Ngọc Chiết (Hộ vệ Tinh Tương Thể)',
    shortLabel: '2006.08 Hoài Ngọc',
    startDate: '2006-08-05',
    arcTitle: 'Hoài Ngọc · Ngọc Chiết (2006)',
    upcomingEventName: 'Nhiệm vụ Hộ vệ Tinh Tương Thể Thiên Nội Lý Tử',
    upcomingEventDays: 10,
    summary:
      'Ngũ Điều Ngộ, Hạ Dầu Kiệt và Gia Nhập Tiêu Tử đang là học viên năm 2 (16 tuổi); Thất Hải Kiến Nhân và Hôi Nguyên Hùng năm 1 (15 tuổi); Phục Hắc Thậm Nhĩ đang nhận treo thưởng từ Bàn Tinh Giáo.',
    openingHint:
      'Tháng 8 năm 2006, nắng hè gay gắt phủ lên khuôn viên Cao Chuyên Chú Thuật Tokyo. Ngũ Điều Ngộ và Hạ Dầu Kiệt vừa nhận lệnh hộ vệ Tinh Tương Thể, trong khi giới nguyền rủa sư và Bàn Tinh Giáo đã treo thưởng rúng động thế giới ngầm.',
  },
  {
    id: 'night_parade_2017_11',
    label: '2017.11 · Trước Bách Quỷ Dạ Hành',
    shortLabel: '2017.11 Bách Quỷ',
    startDate: '2017-11-15',
    arcTitle: 'Tiền Tấu Bách Quỷ Dạ Hành (2017)',
    upcomingEventName: 'Bách Quỷ Dạ Hành tại Shinjuku & Kyoto (24/12)',
    upcomingEventDays: 39,
    summary:
      'Ất Cốt Ưu Thái, Thiền Viện Chân Hy, Cẩu Quyển Cức và Gấu Trúc đang là năm nhất Cao Chuyên Tokyo; Hạ Dầu Kiệt (bản thể thật) dẫn đầu Bàn Tinh Giáo chuẩn bị thả hàng nghìn chú linh đêm Giáng Sinh.',
    openingHint:
      'Cuối thu 2017 tại Tokyo. Ất Cốt Ưu Thái đang theo học năm nhất Cao Chuyên Tokyo dưới sự giám hộ của Ngũ Điều Ngộ, còn Bàn Tinh Giáo của Hạ Dầu Kiệt đang âm thầm gom chú linh hướng về đêm 24 tháng 12.',
  },
  {
    id: 'shibuya_2018_10',
    label: '2018.10 · Đêm Trước Biến Cố Shibuya',
    shortLabel: '2018.10 Shibuya',
    startDate: '2018-10-28',
    arcTitle: 'Đêm Trước Biến Cố Shibuya (2018.10)',
    upcomingEventName: 'Màn Chắn Halloween Shibuya & Phong Ấn Ngũ Điều Ngộ',
    upcomingEventDays: 3,
    summary:
      'Chỉ còn ba ngày trước đêm 31/10. Liên minh Quyến Tác và nhóm Đặc Cấp Chú Linh (Lậu Hồ, Hoa Ngự, Đà Cấn, Chân Nhân) đã dàn xong bẫy Ngục Môn Cương dưới ga tàu điện ngầm Shibuya.',
    openingHint:
      'Cuối tháng 10 năm 2018. Đường phố Shibuya rực ánh đèn chuẩn bị cho lễ hội Halloween, nhưng các "Cửa Sổ" đã ghi nhận mật độ tàn uế bất thường dưới tầng hầm B5F và các lệnh điều động khẩn cấp từ Cao Chuyên.',
  },
  {
    id: 'culling_game_2018_11',
    label: '2018.11 · Khai Mạc Tử Diệt Hồi Du',
    shortLabel: '2018.11 Tử Diệt Hồi Du',
    startDate: '2018-11-05',
    arcTitle: 'Tử Diệt Hồi Du · Thập Đại Kết Giới',
    upcomingEventName: 'Hạn chót 19 ngày tước đoạt thuật thức tại các Kết Giới',
    upcomingEventDays: 19,
    summary:
      'Ngũ Điều Ngộ đã bị phong ấn trong Ngục Môn Cương, Shibuya hóa phế tích. 10 Kết Giới sinh tử dựng khắp Nhật Bản cùng hàng trăm thuật sư cổ đại thụ nhục và người chơi giác ngộ mới.',
    openingHint:
      'Tháng 11 năm 2018. Sau biến cố Shibuya, luật chơi sinh tử của Quyến Tác chính thức kích hoạt trên 10 Kết Giới khắp Nhật Bản; Tiểu Kim vang lên điều lệ 19 ngày và mốc 100 điểm bổ sung luật mới.',
  },
  {
    id: 'custom',
    label: 'Tùy chỉnh mốc thời gian',
    shortLabel: 'Tùy chỉnh',
    startDate: '2018-06-15',
    arcTitle: 'Chú Ảnh Độc Lập · Tùy Chỉnh Thời Tuyến',
    upcomingEventName: 'Biến động Chú Thuật Giới sắp khởi phát',
    upcomingEventDays: 14,
    summary:
      'Tự do chọn ngày khởi đầu và bối cảnh tác chiến riêng theo dòng thời gian Chú Thuật Giới.',
    openingHint:
      'Màn đêm buông xuống khu đô thị hiện đại của Nhật Bản. Sau lớp Màn Chắn ngăn cách tầm mắt người thường, sóng chú lực lạ vừa bùng phát tại một khu phố đông đúc.',
  },
] as const;

export const JJK_FACTION_OPTIONS = [
  'Cao Chuyên Tokyo',
  'Cao Chuyên Kyoto',
  'Ngự Tam Gia',
  'Chú Thuật Sư Tự Do',
  'Nguyền Rủa Sư',
  'Phe Chú Linh',
] as const;

export interface JjkRankBudgetOption {
  rank: MvuHunterRank;
  budget: number;
  startingYen: number;
  desc: string;
}

export const JJK_RANK_BUDGETS: readonly JjkRankBudgetOption[] = [
  { rank: 'Cấp 4', budget: 240, startingYen: 120000, desc: 'Tân binh sơ cấp · 240 điểm' },
  { rank: 'Cấp 3', budget: 300, startingYen: 250000, desc: 'Thuật sư thực tập · 300 điểm' },
  { rank: 'Chuẩn Cấp 2', budget: 360, startingYen: 450000, desc: 'Tác chiến độc lập sơ kỳ · 360 điểm' },
  { rank: 'Cấp 2', budget: 420, startingYen: 700000, desc: 'Chú thuật sư tiêu chuẩn · 420 điểm' },
  { rank: 'Chuẩn Cấp 1', budget: 480, startingYen: 1200000, desc: 'Cận chiến tuyến chủ lực · 480 điểm' },
  { rank: 'Cấp 1', budget: 560, startingYen: 2200000, desc: 'Trụ cột Chú Thuật Giới · 560 điểm' },
  { rank: 'Đặc Biệt Cấp 1', budget: 600, startingYen: 3500000, desc: 'Tinh anh ngoài hệ Cao Chuyên · 600 điểm' },
  { rank: 'Đặc Cấp', budget: 780, startingYen: 8000000, desc: 'Quy cách lật đổ quốc gia · 780 điểm' },
] as const;

export const JJK_SIX_STAT_META: ReadonlyArray<{
  key: keyof HunterJjkSixStats;
  label: string;
  shortLabel: string;
  hint: string;
}> = [
  { key: 'ceTotal', label: 'Tổng lượng chú lực', shortLabel: 'Tổng CL', hint: 'Đặt 0 + Thể thuật >= 90 kích hoạt Thiên Dữ Chú Phược' },
  { key: 'ceOutput', label: 'Đầu ra chú lực', shortLabel: 'Đầu ra CL', hint: 'Uy lực công kích thuật thức & cường hóa chú lực' },
  { key: 'ceControl', label: 'Khống chế chú lực', shortLabel: 'Khống chế', hint: 'Độ tinh vi, tiết kiệm chú lực, tỷ lệ Hắc Thiểm' },
  { key: 'physical', label: 'Thể thuật', shortLabel: 'Thể thuật', hint: 'Sức mạnh cơ bắp, tốc độ, phản xạ cận chiến' },
  { key: 'intellect', label: 'Trí lực', shortLabel: 'Trí lực', hint: 'Phân tích thuật thức địch, chiến thuật & né tránh' },
  { key: 'spirit', label: 'Độ bền tinh thần', shortLabel: 'Tinh thần', hint: 'Kháng áp lực lãnh địa, tà niệm & chấn thương tâm lý' },
];

export interface JjkCausalChip {
  id: string;
  label: string;
  weight: number;
}

export const JJK_POWER_CHIPS: readonly JjkCausalChip[] = [
  { id: 'mid_long_range', label: 'Tầm trung/xa (+2)', weight: 2 },
  { id: 'wide_aoe', label: 'Phạm vi rộng/đa mục tiêu (+2)', weight: 2 },
  { id: 'control_mobility', label: 'Khống chế/dịch chuyển (+2)', weight: 2 },
  { id: 'high_burst', label: 'Bộc phát/xuyên giáp cao (+3)', weight: 3 },
  { id: 'heal_buff', label: 'Hồi phục/cường hóa (+2)', weight: 2 },
  { id: 'rule_interference', label: 'Can thiệp quy tắc (+4)', weight: 4 },
  { id: 'sure_hit_pierce', label: 'Tất trúng/phá phòng (+4)', weight: 4 },
] as const;

export const JJK_VOW_CHIPS: readonly JjkCausalChip[] = [
  { id: 'melee_touch', label: 'Bắt buộc cận chiến chạm vào (-2)', weight: -2 },
  { id: 'hand_sign_snap', label: 'Bắt buộc búng tay/ấn quyết (-1)', weight: -1 },
  { id: 'count_distance_medium', label: 'Giới hạn số lượng/cự ly/vật dẫn (-2)', weight: -2 },
  { id: 'cooldown_charge', label: 'Hồi chiêu/thời gian tụ lực (-1)', weight: -1 },
  { id: 'heavy_ce_drain', label: 'Tiêu hao chú lực cực lớn (-2)', weight: -2 },
  { id: 'body_brain_backlash', label: 'Phản phệ cơ thể/giác quan/não (-3)', weight: -3 },
  { id: 'mass_gap_limit', label: 'Chịu giới hạn khối lượng & chênh lệch thực lực, không vượt cấp tất sát (-2)', weight: -2 },
  { id: 'self_risk_strict', label: 'Tác dụng lên cả bản thân/điều kiện kích hoạt khắt khe (-2)', weight: -2 },
] as const;

export interface JjkRandomTechniquePreset {
  name: string;
  effect: string;
  vowText: string;
  powerChips: string[];
  vowChips: string[];
}

export const JJK_RANDOM_TECHNIQUES: readonly JjkRandomTechniquePreset[] = [
  {
    name: 'Tàn Hưởng Kính Ấn',
    effect: 'Lưu giữ âm vang hoặc quỹ đạo lực đánh trước đó lên bề mặt vật thể trong 6 giây, kích nổ lặp lại một nửa lực tác động từ góc khuất.',
    vowText: 'Bắt buộc chạm trực tiếp để khắc ấn; tối đa 3 ấn cùng lúc và không thể cộng dồn liên hoàn quá 2 lần trên mục tiêu vượt cấp.',
    powerChips: ['control_mobility', 'high_burst'],
    vowChips: ['melee_touch', 'count_distance_medium', 'mass_gap_limit'],
  },
  {
    name: 'Huyết Mặc Trói Tốc',
    effect: 'Ngưng tụ chú lực thành các đường mực đen trên mặt đất và không khí trong bán kính 12 mét để làm chậm động năng hoặc chuyển hướng đạn đạo nhẹ.',
    vowText: 'Cần kết ấn tay và tiêu hao chú lực liên tục; tốc độ vật thể vượt ngưỡng chịu tải của đầu ra chú lực sẽ xé rách đường mực ngay lập tức.',
    powerChips: ['mid_long_range', 'control_mobility'],
    vowChips: ['hand_sign_snap', 'count_distance_medium', 'mass_gap_limit'],
  },
  {
    name: 'Nhịp Đập Trọng Hồi',
    effect: 'Cường hóa xung lực đòn đánh theo nhịp 3 giây chuẩn xác, mỗi cú đánh đúng nhịp tăng lực xuyên chấn và rung nứt phòng hộ chú lực.',
    vowText: 'Nếu lệch nhịp quá 0,2 giây sẽ bị phản chấn cơ bắp và cưỡng chế gián đoạn thuật thức trong 5 giây; không có tầm xa.',
    powerChips: ['high_burst', 'heal_buff'],
    vowChips: ['melee_touch', 'cooldown_charge', 'body_brain_backlash'],
  },
  {
    name: 'Sương Phản Quang Khí',
    effect: 'Khúc xạ ánh sáng và dòng tàn uế trong bán kính 15 mét tạo ảnh ảo lệch vị trí thật 1,5 mét để đánh lạc hướng đối thủ.',
    vowText: 'Ảnh ảo không mang sát thương trực tiếp; người sở hữu cảm tri tinh vi hoặc Lục Nhãn vẫn có thể đọc ra điểm bất thường sau 2 nhịp giao chiêu.',
    powerChips: ['wide_aoe', 'control_mobility'],
    vowChips: ['hand_sign_snap', 'count_distance_medium', 'heavy_ce_drain'],
  },
  {
    name: 'Phân Đoạn Khắc Tức',
    effect: 'Đóng băng trạng thái vật lý của một vật thể cỡ nhỏ (tối đa 50kg) trong đúng 2 giây rồi giải phóng toàn bộ động năng dồn tích.',
    vowText: 'Phải chạm bàn tay vào mục tiêu và công bố số giây; dùng lên đối thủ sống có chênh lệch chú lực cao sẽ bị rút ngắn xuống dưới 0,3 giây và gây quá tải thần kinh.',
    powerChips: ['rule_interference', 'high_burst'],
    vowChips: ['melee_touch', 'body_brain_backlash', 'mass_gap_limit'],
  },
  {
    name: 'Thiên Dữ Chú Phược · Thể Xác Tuyệt Đối',
    effect: 'Không sở hữu Sinh Đắc Thuật Thức; đánh đổi toàn bộ chú lực lấy nhục thể siêu phàm, ngũ quan sắc bén tột đỉnh và khả năng xuyên kết giới.',
    vowText: 'Hoàn toàn không có chú lực để tự cường hóa hay mở Lãnh Địa; bắt buộc dựa vào Chú Cụ để thanh tẩy Chú Linh và vẫn có thể bị phát hiện bằng thị giác hay khí lưu.',
    powerChips: ['high_burst', 'control_mobility'],
    vowChips: ['melee_touch', 'self_risk_strict'],
  },
] as const;

export const JJK_TL_THRESHOLDS: Record<number, number> = {
  1: 25,
  2: 40,
  3: 55,
  4: 72,
  5: 92,
  6: 115,
  7: 142,
  8: 175,
  9: 215,
  10: 260,
};

export const DEFAULT_HUNTER_JJK_PROFILE: HunterJjkWorldProfile = {
  timelineId: 'main_2018_06',
  timelineLabel: '2018.06 · Bản Chính (Sau khi Hổ Trượng Du Nhân nuốt ngón tay)',
  startDate: '2018-06-15',
  faction: 'Cao Chuyên Tokyo',
  rank: 'Cấp 2',
  sixStats: {
    ceTotal: 70,
    ceOutput: 70,
    ceControl: 70,
    physical: 70,
    intellect: 70,
    spirit: 70,
  },
  techniqueName: 'Tàn Hưởng Kính Ấn',
  techniqueEffect:
    'Lưu giữ âm vang hoặc quỹ đạo lực đánh trước đó lên bề mặt vật thể trong 6 giây, kích nổ lặp lại một nửa lực tác động từ góc khuất.',
  techniqueVowText:
    'Bắt buộc chạm trực tiếp để khắc ấn; tối đa 3 ấn cùng lúc và chịu giới hạn khối lượng, không vượt cấp tất sát.',
  powerChips: ['control_mobility', 'high_burst'],
  vowChips: ['melee_touch', 'count_distance_medium', 'mass_gap_limit'],
  startingWeapon: 'Đoản Đao Chú Cụ Cấp 2',
  startingYen: 700000,
};

export function getJjkTimelinePreset(id?: string): JjkTimelinePreset {
  return (
    JJK_TIMELINE_PRESETS.find((t) => t.id === id) || JJK_TIMELINE_PRESETS[0]
  );
}

export function getJjkRankBudget(rank?: string): number {
  const found = JJK_RANK_BUDGETS.find((r) => r.rank === rank);
  if (found) return found.budget;
  switch (rank) {
    case 'Cấp E':
      return 240;
    case 'Cấp D':
      return 300;
    case 'Cấp C':
      return 360;
    case 'Cấp B':
      return 420;
    case 'Cấp A':
      return 560;
    case 'Cấp S':
      return 600;
    case 'Đặc Cấp':
      return 780;
    default:
      return 420;
  }
}

export function getJjkRankStartingYen(rank?: string): number {
  const found = JJK_RANK_BUDGETS.find((r) => r.rank === rank);
  return found ? found.startingYen : 700000;
}

export function getJjkStatTierLabel(value: number): string {
  if (value <= 0) return 'Không (0 · Nhánh Thiên Dữ)';
  if (value < 35) return 'Phàm nhân / Sơ khai';
  if (value < 55) return 'Cấp 4 – Cấp 3';
  if (value < 75) return 'Cấp 2 tiêu chuẩn';
  if (value < 95) return 'Chuẩn Cấp 1';
  if (value < 120) return 'Cấp 1 tinh anh';
  if (value < 150) return 'Đỉnh cao Cấp 1 / Chuẩn Đặc Cấp';
  if (value < 185) return 'Quy cách Đặc Cấp';
  return 'Thiên Hoa Bản · Phi Chuẩn';
}

export function isZeroCeHeavenlyRestriction(
  stats?: Partial<HunterJjkSixStats>,
  ceMax?: number,
): boolean {
  const ceTotal = typeof stats?.ceTotal === 'number' ? stats.ceTotal : undefined;
  const physical = typeof stats?.physical === 'number' ? stats.physical : 0;
  const hasZeroCe = ceTotal === 0 || (ceTotal === undefined && ceMax === 0);
  return hasZeroCe && physical >= 90;
}

export function estimateJjkThreatLevel(
  stats?: Partial<HunterJjkSixStats>,
  mastery = 35,
): { tl: number; label: string; score: number } {
  const ceTotal = Math.max(0, stats?.ceTotal ?? 65);
  const ceOutput = Math.max(0, stats?.ceOutput ?? 65);
  const ceControl = Math.max(0, stats?.ceControl ?? 65);
  const physical = Math.max(0, stats?.physical ?? 65);
  const intellect = Math.max(0, stats?.intellect ?? 65);
  const zeroCe = isZeroCeHeavenlyRestriction(stats);

  const meleeScore = zeroCe
    ? Math.round(physical * 0.86 + intellect * 0.08)
    : Math.round(physical * 0.66 + ceOutput * 0.26);
  const techScore = zeroCe
    ? 0
    : Math.round(ceOutput * 0.58 + ceControl * 0.34 + mastery * 0.24);
  const score = Math.max(meleeScore, techScore);

  let tl = 1;
  for (let level = 1; level <= 10; level += 1) {
    if (score >= JJK_TL_THRESHOLDS[level] - 8) {
      tl = level;
    }
  }
  const labels: Record<number, string> = {
    1: 'TL 1 · Cấp 4 / Dân thường có chú lực',
    2: 'TL 2 · Cấp 3 sơ cấp',
    3: 'TL 3 · Chuẩn Cấp 2',
    4: 'TL 4 · Cấp 2 thực chiến',
    5: 'TL 5 · Chuẩn Cấp 1',
    6: 'TL 6 · Chú Thuật Sư Cấp 1',
    7: 'TL 7 · Đỉnh cao Cấp 1 / Chú Linh Đặc Cấp',
    8: 'TL 8 · Đặc Cấp Chiến Lực',
    9: 'TL 9 · Đặc Cấp Tuyệt Đỉnh',
    10: 'TL 10 · Thiên Hoa Bản (Ngộ / Túc Na)',
  };
  return { tl, label: labels[tl] || `TL ${tl}`, score };
}

export interface CausalBalanceAudit {
  powerScore: number;
  vowScore: number;
  netBalance: number;
  hasCheatKeywords: boolean;
  cheatHits: string[];
  status: 'balanced' | 'strict' | 'overpowered';
  summary: string;
  autoBalanceNotice?: string;
}

const CHEAT_WORD_PATTERNS: Array<{ re: RegExp; label: string }> = [
  { re: /vô\s*địch/i, label: 'vô địch' },
  { re: /không\s*điểm\s*yếu/i, label: 'không điểm yếu' },
  { re: /không\s*giới\s*hạn|vô\s*hạn\s*chú\s*lực/i, label: 'không giới hạn' },
  { re: /tất\s*sát\s*tuyệt\s*đối|một\s*chiêu\s*chết\s*ngay|miểu\s*sát\s*mọi/i, label: 'tất sát tuyệt đối' },
  { re: /bất\s*tử\s*tuyệt\s*đối|miễn\s*nhiễm\s*mọi/i, label: 'miễn nhiễm mọi đòn' },
  { re: /xóa\s*sổ\s*khái\s*niệm|thao\s*túng\s*thực\s*tại\s*tuyệt\s*đối/i, label: 'can thiệp thực tại vô điều kiện' },
];

export function auditCausalBalance(input: {
  techniqueName?: string;
  techniqueEffect?: string;
  techniqueVowText?: string;
  powerChips?: string[];
  vowChips?: string[];
  sixStats?: Partial<HunterJjkSixStats>;
  rank?: string;
}): CausalBalanceAudit {
  const powerSet = new Set(input.powerChips || []);
  const vowSet = new Set(input.vowChips || []);

  const powerScore = JJK_POWER_CHIPS.reduce(
    (sum, chip) => sum + (powerSet.has(chip.id) ? chip.weight : 0),
    0,
  );
  const vowScore = JJK_VOW_CHIPS.reduce(
    (sum, chip) => sum + (vowSet.has(chip.id) ? Math.abs(chip.weight) : 0),
    0,
  );

  const combinedText = `${input.techniqueName || ''} ${input.techniqueEffect || ''}`;
  const cheatHits = CHEAT_WORD_PATTERNS.filter((p) => p.re.test(combinedText)).map(
    (p) => p.label,
  );
  const hasCheatKeywords = cheatHits.length > 0;
  const vowTextLen = (input.techniqueVowText || '').trim().length;
  const effectiveVowScore = vowScore + (vowTextLen >= 25 ? 2 : vowTextLen >= 10 ? 1 : 0);
  const netBalance = powerScore - effectiveVowScore;

  const statsSum = input.sixStats
    ? (input.sixStats.ceTotal ?? 0) +
      (input.sixStats.ceOutput ?? 0) +
      (input.sixStats.ceControl ?? 0) +
      (input.sixStats.physical ?? 0) +
      (input.sixStats.intellect ?? 0) +
      (input.sixStats.spirit ?? 0)
    : 0;
  const rankBudget = getJjkRankBudget(input.rank);
  const overBudget = statsSum > rankBudget;

  if (hasCheatKeywords || netBalance >= 3 || (powerScore >= 4 && effectiveVowScore === 0)) {
    const reasons: string[] = [];
    if (hasCheatKeywords) {
      reasons.push(`chứa từ khóa vượt chuẩn (${cheatHits.join(', ')})`);
    }
    if (netBalance >= 3 || (powerScore >= 4 && effectiveVowScore === 0)) {
      reasons.push(`Điểm mạnh +${powerScore} vượt Ràng buộc -${effectiveVowScore}`);
    }
    if (overBudget) {
      reasons.push(`Tổng 6 chỉ số ${statsSum}/${rankBudget} vượt ngân sách cấp bậc`);
    }
    const autoBalanceNotice =
      `Cảnh báo Cán Cân Nhân Quả (${reasons.join('; ')}): KHÔNG chặn người chơi khai cuộc, nhưng AI PHẢI tự động bổ sung 1–2 Khế Ước / Ràng Buộc tương đương công bằng ngay trong Lượt 1 (chặn vượt cấp tất sát, thêm điều kiện kích hoạt hoặc phản phệ chú lực/não bộ) mà KHÔNG làm phí lượt.`;
    return {
      powerScore,
      vowScore: effectiveVowScore,
      netBalance,
      hasCheatKeywords,
      cheatHits,
      status: 'overpowered',
      summary: `Lệch nhân quả (+${powerScore} vs -${effectiveVowScore}) · AI sẽ tự bổ sung 1–2 ràng buộc công bằng ngay Lượt 1`,
      autoBalanceNotice,
    };
  }

  if (netBalance <= -2) {
    return {
      powerScore,
      vowScore: effectiveVowScore,
      netBalance,
      hasCheatKeywords: false,
      cheatHits: [],
      status: 'strict',
      summary: `Ràng buộc chặt (+${powerScore} vs -${effectiveVowScore}) · Thuật thức hưởng biên độ gia cường uy lực theo quy tắc Chú Thuật`,
    };
  }

  return {
    powerScore,
    vowScore: effectiveVowScore,
    netBalance,
    hasCheatKeywords: false,
    cheatHits: [],
    status: 'balanced',
    summary: `Cán cân nhân quả cân bằng (+${powerScore} vs -${effectiveVowScore}) · Sẵn sàng khai cuộc`,
  };
}

export function normalizeHunterJjkWorldProfile(
  raw?: Partial<HunterJjkWorldProfile> | null,
): HunterJjkWorldProfile {
  const timeline = getJjkTimelinePreset(raw?.timelineId);
  const rank: MvuHunterRank =
    (raw?.rank as MvuHunterRank) || DEFAULT_HUNTER_JJK_PROFILE.rank;
  const clampStat = (v: unknown, fb: number) => {
    const n = typeof v === 'number' && Number.isFinite(v) ? Math.round(v) : fb;
    return Math.max(0, Math.min(220, n));
  };
  const baseSix = DEFAULT_HUNTER_JJK_PROFILE.sixStats;
  const sixStats: HunterJjkSixStats = {
    ceTotal: clampStat(raw?.sixStats?.ceTotal, baseSix.ceTotal),
    ceOutput: clampStat(raw?.sixStats?.ceOutput, baseSix.ceOutput),
    ceControl: clampStat(raw?.sixStats?.ceControl, baseSix.ceControl),
    physical: clampStat(raw?.sixStats?.physical, baseSix.physical),
    intellect: clampStat(raw?.sixStats?.intellect, baseSix.intellect),
    spirit: clampStat(raw?.sixStats?.spirit, baseSix.spirit),
  };

  const techniqueName =
    (raw?.techniqueName || '').trim() || DEFAULT_HUNTER_JJK_PROFILE.techniqueName;
  const techniqueEffect =
    (raw?.techniqueEffect || '').trim() ||
    DEFAULT_HUNTER_JJK_PROFILE.techniqueEffect;
  const techniqueVowText =
    (raw?.techniqueVowText || '').trim() ||
    DEFAULT_HUNTER_JJK_PROFILE.techniqueVowText;
  const powerChips = Array.isArray(raw?.powerChips)
    ? raw.powerChips.filter((c) => typeof c === 'string')
    : [...DEFAULT_HUNTER_JJK_PROFILE.powerChips];
  const vowChips = Array.isArray(raw?.vowChips)
    ? raw.vowChips.filter((c) => typeof c === 'string')
    : [...DEFAULT_HUNTER_JJK_PROFILE.vowChips];

  const audit = auditCausalBalance({
    techniqueName,
    techniqueEffect,
    techniqueVowText,
    powerChips,
    vowChips,
    sixStats,
    rank,
  });

  return {
    timelineId: timeline.id,
    timelineLabel: raw?.timelineLabel?.trim() || timeline.label,
    startDate: raw?.startDate?.trim() || timeline.startDate,
    faction: raw?.faction?.trim() || DEFAULT_HUNTER_JJK_PROFILE.faction,
    rank,
    sixStats,
    techniqueName,
    techniqueEffect,
    techniqueVowText,
    powerChips,
    vowChips,
    startingWeapon:
      raw?.startingWeapon?.trim() ||
      (isZeroCeHeavenlyRestriction(sixStats)
        ? 'Trường Côn Chú Cụ Cấp 1'
        : 'Đoản Đao Chú Cụ Cấp 2'),
    startingYen:
      typeof raw?.startingYen === 'number' && Number.isFinite(raw.startingYen)
        ? Math.max(0, Math.round(raw.startingYen))
        : getJjkRankStartingYen(rank),
    ...(audit.autoBalanceNotice
      ? { autoBalanceNotice: audit.autoBalanceNotice }
      : {}),
  };
}

const JJK_PROFILE_STORAGE_KEY = 'ark_lite_hunter_jjk_profile_cache_v35';

export function saveHunterJjkProfileCache(
  worldName: string,
  profile: HunterJjkWorldProfile,
): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const raw = window.localStorage.getItem(JJK_PROFILE_STORAGE_KEY);
    const map: Record<string, HunterJjkWorldProfile> = raw ? JSON.parse(raw) : {};
    const key = (worldName || 'default').trim().toLowerCase() || 'default';
    map[key] = profile;
    map.__latest__ = profile;
    window.localStorage.setItem(JJK_PROFILE_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota or sandbox errors
  }
}

export function loadHunterJjkProfileCache(
  worldName?: string,
): HunterJjkWorldProfile | undefined {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return undefined;
    const raw = window.localStorage.getItem(JJK_PROFILE_STORAGE_KEY);
    if (!raw) return undefined;
    const map = JSON.parse(raw) as Record<string, HunterJjkWorldProfile>;
    const key = (worldName || '').trim().toLowerCase();
    if (key && map[key]) return normalizeHunterJjkWorldProfile(map[key]);
    if (map.__latest__) return normalizeHunterJjkWorldProfile(map.__latest__);
    return undefined;
  } catch {
    return undefined;
  }
}

export function resolveHunterJjkProfile(
  world?: Pick<WorldInfo, 'name' | 'hunterJjkProfile'> | null,
): HunterJjkWorldProfile | undefined {
  if (world?.hunterJjkProfile) {
    return normalizeHunterJjkWorldProfile(world.hunterJjkProfile);
  }
  return loadHunterJjkProfileCache(world?.name);
}

export function getCanonDivergenceStage(percent: number): {
  label: string;
  desc: string;
  tier: 1 | 2 | 3 | 4;
} {
  const p = Math.max(0, Math.min(100, Math.round(percent)));
  if (p < 20) {
    return {
      tier: 1,
      label: 'Gợn Sóng Nhỏ',
      desc: 'Quỹ đạo nguyên tác gần như giữ nguyên, chỉ biến đổi vi mô quanh hành động của nhân vật chính.',
    };
  }
  if (p < 50) {
    return {
      tier: 2,
      label: 'Lệch Hướng Cục Bộ',
      desc: 'Một số sự kiện trung tâm và quan hệ nhân vật bắt đầu rẽ nhánh; các phe ngầm điều chỉnh kế hoạch.',
    };
  }
  if (p < 80) {
    return {
      tier: 3,
      label: 'Trật Đường Ray Nguyên Tác',
      desc: 'Các nút thắt sinh tử lớn đã thay đổi sâu sắc; hiệu ứng cánh bướm tái cấu trúc cục diện Chú Thuật Giới.',
    };
  }
  return {
    tier: 4,
    label: 'Thế Giới IF Độc Lập',
    desc: 'Quỹ đạo cũ hoàn toàn sụp đổ, lịch sử Chú Thuật Giới vận hành theo một đường thế giới hoàn toàn mới.',
  };
}

export interface JjkWeaponEvaluation {
  name: string;
  grade: string;
  traitLabel: string;
  meleeBonus: number;
  dodgeBonus: number;
  antiTechnique: boolean;
  soulCut: boolean;
}

export function evaluateEquippedJjkWeapon(
  hunter?: MvuHunterMeta,
): JjkWeaponEvaluation {
  const physical = hunter?.sixStats?.physical ?? 65;
  const equippedRelic = (hunter?.relics || []).find((r) => r.equipped);
  const rawName = (
    hunter?.equippedWeapon ||
    hunter?.equippedSlots?.['Vũ khí'] ||
    equippedRelic?.name ||
    ''
  ).trim();
  const grade = (equippedRelic?.grade || '').trim() || 'Cấp 2';

  if (!rawName || /tay không|không có|chưa trang bị/i.test(rawName)) {
    return {
      name: 'Tay không',
      grade: 'Không',
      traitLabel: 'Không cộng hưởng chú cụ',
      meleeBonus: 0,
      dodgeBonus: 0,
      antiTechnique: false,
      soulCut: false,
    };
  }

  const lower = rawName.toLowerCase();
  let gradeBase = 6;
  if (/đặc cấp/i.test(grade) || /du vân|thiên nghịch mâu|hắc thừng|thích hồn đao|vạn lý tỏa/i.test(lower)) {
    gradeBase = /chuẩn đặc cấp/i.test(grade) ? 12 : 16;
  } else if (/cấp 1|cấp a|cấp s/i.test(grade)) {
    gradeBase = 9;
  } else if (/cấp 2|cấp b/i.test(grade)) {
    gradeBase = 6;
  } else if (/cấp 3|cấp 4|cấp c|cấp d/i.test(grade)) {
    gradeBase = 3;
  }

  if (/du vân/i.test(lower)) {
    const pureStrengthBonus =
      gradeBase + Math.min(18, Math.round(Math.max(0, physical - 80) * 0.14));
    return {
      name: rawName,
      grade: 'Đặc Cấp',
      traitLabel: 'Cường lực thuần túy · Khuếch đại theo Thể thuật',
      meleeBonus: pureStrengthBonus,
      dodgeBonus: 2,
      antiTechnique: false,
      soulCut: false,
    };
  }

  if (/thiên nghịch mâu|hắc thừng/i.test(lower)) {
    return {
      name: rawName,
      grade: 'Đặc Cấp',
      traitLabel: 'Cưỡng chế hủy trừ / Nhiễu loạn thuật thức địch',
      meleeBonus: gradeBase,
      dodgeBonus: 3,
      antiTechnique: true,
      soulCut: false,
    };
  }

  if (/thích hồn đao/i.test(lower)) {
    return {
      name: rawName,
      grade: 'Đặc Cấp',
      traitLabel: 'Bỏ qua giáp cứng · Chém trực diện đường viền linh hồn',
      meleeBonus: gradeBase + 2,
      dodgeBonus: 2,
      antiTechnique: false,
      soulCut: true,
    };
  }

  if (/vạn lý tỏa/i.test(lower)) {
    return {
      name: rawName,
      grade: 'Đặc Cấp',
      traitLabel: 'Xiềng xích vô hạn tầm trung – xa khi giấu kín đuôi xích',
      meleeBonus: gradeBase - 2,
      dodgeBonus: 5,
      antiTechnique: false,
      soulCut: false,
    };
  }

  return {
    name: rawName,
    grade,
    traitLabel: 'Chú cụ đơn lẻ đang cầm tay (không cộng dồn nhiều vũ khí)',
    meleeBonus: gradeBase,
    dodgeBonus: Math.floor(gradeBase / 3),
    antiTechnique: false,
    soulCut: false,
  };
}

export interface JjkEnemyMatchup {
  name: string;
  faction: string;
  threatLevel: number;
  threshold: number;
  margin: number;
  verdict: string;
}

export interface JjkCombatOracleResult {
  asvTechnique: number;
  asvMelee: number;
  asvDodge: number;
  asvSpirit: number;
  bestOffense: number;
  isZeroCe: boolean;
  isBurnout: boolean;
  inBlackFlashZone: boolean;
  hpRatio: number;
  ceRatio: number;
  physMult: number;
  ceMult: number;
  weapon: JjkWeaponEvaluation;
  diceRoll: { d1: number; d2: number; sum: number; mod: number; delta: number };
  blackFlash: { chance: number; roll: number; triggered: boolean };
  hardLocks: string[];
  matchups: JjkEnemyMatchup[];
}

export function computeJjkCombatOracle(
  snapshot?: MvuSnapshot | null,
  options?: { deterministicPreview?: boolean },
): JjkCombatOracleResult {
  const hunter = snapshot?.hunter;
  const stats: HunterJjkSixStats = hunter?.sixStats || {
    ceTotal: 65,
    ceOutput: 65,
    ceControl: 65,
    physical: 65,
    intellect: 65,
    spirit: 65,
  };

  const hpMax = Math.max(
    1,
    hunter?.hpMax ?? snapshot?.vitals?.hp?.max ?? 100,
  );
  const hpCurrent = Math.max(
    0,
    Math.min(hpMax, hunter?.hpCurrent ?? snapshot?.vitals?.hp?.current ?? hpMax),
  );
  const ceMax = Math.max(
    0,
    hunter?.manaMax ?? snapshot?.vitals?.qi?.max ?? (stats.ceTotal === 0 ? 0 : 100),
  );
  const ceCurrent = Math.max(
    0,
    Math.min(ceMax, hunter?.manaCurrent ?? snapshot?.vitals?.qi?.current ?? ceMax),
  );

  const isZeroCe = isZeroCeHeavenlyRestriction(stats, ceMax);
  const hpRatio = hpCurrent / hpMax;
  const ceRatio = ceMax > 0 ? ceCurrent / ceMax : 0;

  const statusText = [
    hunter?.bodyStatus || '',
    hunter?.mentalStatus || '',
    ...(hunter?.statusEffects || []).map((s) => `${s.name} ${s.detail || ''}`),
  ]
    .join(' ')
    .toLowerCase();

  const isBurnout = /cháy\s*mạch|cháy\s*thuật\s*thức|kiệt\s*mạch|burnout/i.test(
    statusText,
  );
  const inBlackFlashZone =
    /vùng\s*hắc\s*thiểm|trạng\s*thái\s*120%|hắc\s*thiểm\s*zone|nhập\s*thần/i.test(
      statusText,
    );
  const hasFatigue =
    /mệt\s*mỏi|suy\s*nhược|phản\s*phệ|choáng|gãy\s*xương|xuất\s*huyết/i.test(
      statusText,
    );

  let physMult = 1.0;
  let ceMult = 1.0;

  if (hpRatio <= 0.25) {
    physMult *= 0.7;
    ceMult *= 0.8;
  } else if (hpRatio <= 0.55) {
    physMult *= 0.88;
  }

  if (!isZeroCe) {
    if (ceRatio <= 0.15) {
      ceMult *= 0.65;
    } else if (ceRatio <= 0.35) {
      ceMult *= 0.85;
    }
  }

  if (inBlackFlashZone) {
    ceMult *= 1.15;
    physMult *= 1.08;
  }
  if (hasFatigue) {
    physMult *= 0.92;
  }

  const mastery = Math.max(
    0,
    Math.min(100, hunter?.innateTechnique?.mastery ?? 35),
  );
  const stageText = (hunter?.innateTechnique?.stage || '').toLowerCase();
  const stageBonus = /bậc\s*thầy/i.test(stageText)
    ? 14
    : /đảo\s*ngược|cực\s*chi\s*phiên/i.test(stageText)
      ? 10
      : /thành\s*thạo/i.test(stageText)
        ? 5
        : 0;

  const weapon = evaluateEquippedJjkWeapon(hunter);

  const d1 = options?.deterministicPreview
    ? 5
    : Math.floor(Math.random() * 10) + 1;
  const d2 = options?.deterministicPreview
    ? 6
    : Math.floor(Math.random() * 10) + 1;
  const sum = d1 + d2;
  const mod = sum - 11;
  const diceDelta = Math.round(mod * 1.5);

  const baseMeleeRaw = isZeroCe
    ? Math.round((stats.physical * 0.86 + stats.intellect * 0.08) * physMult)
    : Math.round((stats.physical * 0.66 + stats.ceOutput * 0.26) * physMult);
  const baseDodgeRaw = isZeroCe
    ? Math.round((stats.physical * 0.66 + stats.intellect * 0.24) * physMult)
    : Math.round(
        (stats.physical * 0.48 + stats.intellect * 0.32 + stats.ceControl * 0.2) *
          physMult,
      );
  const baseTechRaw =
    isZeroCe || isBurnout
      ? 0
      : Math.round(
          (stats.ceOutput * 0.58 + stats.ceControl * 0.34 + mastery * 0.24) *
            ceMult +
            stageBonus,
        );

  const asvMelee = Math.max(0, baseMeleeRaw + weapon.meleeBonus + diceDelta);
  const asvDodge = Math.max(0, baseDodgeRaw + weapon.dodgeBonus + diceDelta);
  const asvTechnique =
    isZeroCe || isBurnout ? 0 : Math.max(0, baseTechRaw + diceDelta);
  const spiritInjuryMult = hpRatio <= 0.25 ? 0.85 : 1.0;
  const asvSpirit = Math.max(
    0,
    Math.round(
      (isZeroCe
        ? stats.spirit * 0.9 + stats.physical * 0.25
        : stats.spirit * 0.65 + stats.ceControl * 0.35) *
        spiritInjuryMult +
        diceDelta,
    ),
  );

  const bestOffense = Math.max(asvTechnique, asvMelee);

  const bfCount = hunter?.blackFlashCount ?? 0;
  const vowTextAll = (hunter?.bindingVows || [])
    .map((v) => `${v.name} ${v.effect}`)
    .join(' ')
    .toLowerCase();
  const hasBfVow = /hắc\s*thiểm|chú\s*lực\s*đồng\s*bộ\s*0\.000001/i.test(
    vowTextAll,
  );
  let bfChance = 0;
  if (!isZeroCe && ceCurrent > 0) {
    if (hasBfVow) {
      bfChance = inBlackFlashZone ? 28 : 14;
    } else {
      bfChance = Math.min(
        20,
        2 +
          (bfCount > 0 ? 1.5 : 0) +
          (stats.ceControl >= 90 ? 1.5 : 0) +
          (inBlackFlashZone ? 10 : 0),
      );
    }
  }
  const bfRoll = options?.deterministicPreview
    ? 50
    : Math.round(Math.random() * 1000) / 10;
  const bfTriggered = bfChance > 0 && bfRoll <= bfChance;

  const hardLocks: string[] = [];
  if (isZeroCe) {
    hardLocks.push(
      'Thiên Dữ Chú Phược (0 Chú Lực): Miễn dịch khóa tất trúng Lãnh Địa thường & xuyên kết giới, nhưng không dùng được Sinh Đắc Thuật Thức hay tự cường hóa chú lực; bắt buộc có Chú Cụ để tiêu diệt Chú Linh.',
    );
  }
  if (isBurnout) {
    hardLocks.push(
      'Khóa Cháy Mạch Thuật Thức: Sinh Đắc Thuật Thức tạm thời vô hiệu, chỉ có thể cận chiến thể thuật / chú cụ hoặc bí kỹ kết giới cơ bản.',
    );
  }
  const rct = (hunter?.reverseCursedTechnique || '').toLowerCase();
  if (!rct || /chưa\s*nắm|không/i.test(rct)) {
    hardLocks.push(
      'Khóa Trị Thương: Chưa nắm vững Phản Chuyển Thuật Thức — không thể tự tái tạo tứ chi hoặc xóa vết thương chí mạng giữa trận.',
    );
  }
  const domainAb = (hunter?.domainAbility || hunter?.domainExpansion || '').toLowerCase();
  if (!domainAb || /không|chưa/i.test(domainAb)) {
    hardLocks.push(
      'Khóa Lãnh Địa: Chưa có Triển Khai Lãnh Địa lẫn Bí Kỹ Kháng Lãnh Địa — khi đối phương mở Lãnh Địa hoàn chỉnh sẽ chịu áp lực tất trúng cực lớn.',
    );
  }
  if (hunter?.combat?.domainClash) {
    hardLocks.push(
      'Xung Đột Lãnh Địa đang kích hoạt: Hiệu ứng Tất Trúng của hai bên triệt tiêu lẫn nhau; thắng bại quyết định bởi độ tinh luyện Lãnh Địa, chú lực và cận chiến.',
    );
  }

  const enemies = (hunter?.combat?.combatants || []).filter((c) => {
    const f = (c.faction || '').toLowerCase();
    return !/đồng\s*minh|phe\s*ta|bạn|hỗ\s*trợ/i.test(f);
  });

  const matchups: JjkEnemyMatchup[] = enemies.map((enemy) => {
    const tl = Math.max(1, Math.min(10, Math.round(enemy.threatLevel ?? 4)));
    const threshold = JJK_TL_THRESHOLDS[tl] || 72;
    const margin = bestOffense - threshold;
    let verdict = 'Cân tài cân sức';
    if (margin >= 45) verdict = 'Áp đảo tuyệt đối';
    else if (margin >= 18) verdict = 'Chiếm ưu thế';
    else if (margin <= -45) verdict = 'Bị nghiền ép (Nguy cơ tử vong cao)';
    else if (margin <= -18) verdict = 'Bất lợi rõ rệt';
    return {
      name: enemy.name,
      faction: enemy.faction || 'Địch thủ',
      threatLevel: tl,
      threshold,
      margin,
      verdict,
    };
  });

  return {
    asvTechnique,
    asvMelee,
    asvDodge,
    asvSpirit,
    bestOffense,
    isZeroCe,
    isBurnout,
    inBlackFlashZone,
    hpRatio,
    ceRatio,
    physMult,
    ceMult,
    weapon,
    diceRoll: { d1, d2, sum, mod, delta: diceDelta },
    blackFlash: { chance: bfChance, roll: bfRoll, triggered: bfTriggered },
    hardLocks,
    matchups,
  };
}

export function buildJjkProfilePromptBlock(
  profile?: HunterJjkWorldProfile,
): string {
  if (!profile) return '';
  const tlInfo = estimateJjkThreatLevel(profile.sixStats, 30);
  const zeroCe = isZeroCeHeavenlyRestriction(profile.sixStats);
  const powerLabels = JJK_POWER_CHIPS.filter((c) =>
    profile.powerChips.includes(c.id),
  ).map((c) => c.label);
  const vowLabels = JJK_VOW_CHIPS.filter((c) =>
    profile.vowChips.includes(c.id),
  ).map((c) => c.label);

  const lines = [
    '<jjk_world_profile>',
    'HỒ SƠ KHỞI TẠO CHÚ ẢNH HỒI HƯỞNG v3.5 (BẮT BUỘC TUÂN THỦ 100% TIẾNG VIỆT, KHÔNG DÙNG CHỮ HÁN):',
    `- Mốc thời gian: ${profile.timelineLabel} (Khởi điểm: ${profile.startDate})`,
    `- Phe phái: ${profile.faction} | Cấp bậc khởi đầu: ${profile.rank} | Ước lượng Chiến lực: ${tlInfo.label}`,
    `- 6 Chỉ số ASV khởi đầu: Tổng CL=${profile.sixStats.ceTotal}, Đầu ra=${profile.sixStats.ceOutput}, Khống chế=${profile.sixStats.ceControl}, Thể thuật=${profile.sixStats.physical}, Trí lực=${profile.sixStats.intellect}, Tinh thần=${profile.sixStats.spirit}${zeroCe ? ' [ĐÃ KÍCH HOẠT THIÊN DỮ CHÚ PHƯỢC 0 CHÚ LỰC]' : ''}`,
    `- Sinh Đắc Thuật Thức: ${profile.techniqueName} — Hiệu ứng: ${profile.techniqueEffect}`,
    `- Ràng buộc / Hạn chế cốt lõi: ${profile.techniqueVowText}`,
    ...(powerLabels.length > 0
      ? [`- Đặc tính sức mạnh đã chọn: ${powerLabels.join(' · ')}`]
      : []),
    ...(vowLabels.length > 0
      ? [`- Ràng buộc cưỡng chế đã chọn: ${vowLabels.join(' · ')}`]
      : []),
    `- Trang bị khởi đầu: ${profile.startingWeapon || 'Đoản Đao Chú Cụ Cấp 2'} | Tài chính khởi đầu: ¥${(profile.startingYen ?? 700000).toLocaleString('en-US')}`,
    ...(profile.autoBalanceNotice ? [`- [CƯỠNG CHẾ CÂN BẰNG NHÂN QUẢ]: ${profile.autoBalanceNotice}`] : []),
    '</jjk_world_profile>',
  ];
  return lines.join('\n');
}

export function buildJjkCombatOraclePrompt(
  snapshot?: MvuSnapshot | null,
  world?: Pick<WorldInfo, 'name' | 'hunterJjkProfile'> | null,
): string {
  const oracle = computeJjkCombatOracle(snapshot, { deterministicPreview: false });
  const hunter = snapshot?.hunter;
  const profile = resolveHunterJjkProfile(world);
  const inCombat = Boolean(hunter?.combat?.active);

  const lines: string[] = [
    '<jjk_combat_oracle>',
    'BỘ PHÁN QUYẾT CHIẾN ĐẤU KHÁCH QUAN ASV (CHÚ ẢNH HỒI HƯỞNG v3.5 — CẤM THỔI PHỒNG CHIẾN LỰC):',
    `- Trạng thái tác chiến: ${inCombat ? 'ĐANG GIAO CHIẾN' : 'Ngoài chiến đấu / Cảnh giới'} | Thể lực: ${Math.round(oracle.hpRatio * 100)}% | Chú lực: ${oracle.isZeroCe ? '0 (Thiên Dữ Chú Phược)' : `${Math.round(oracle.ceRatio * 100)}%`} | Hệ số suy giảm: Thể chất ×${oracle.physMult.toFixed(2)}, Chú lực ×${oracle.ceMult.toFixed(2)}`,
    `- 4 Điểm Hành Động Hiệu Dụng (ASV lượt này, đã gồm xúc xắc 2d10 = ${oracle.diceRoll.d1}+${oracle.diceRoll.d2}=${oracle.diceRoll.sum}, hiệu chỉnh ${oracle.diceRoll.delta >= 0 ? '+' : ''}${oracle.diceRoll.delta}):`,
    `  1) Thuật thức công thủ: ${oracle.asvTechnique}`,
    `  2) Cận chiến thể thuật: ${oracle.asvMelee}`,
    `  3) Phản xạ né tránh: ${oracle.asvDodge}`,
    `  4) Kháng tinh thần / Lãnh địa: ${oracle.asvSpirit}`,
    `- Vũ khí đơn lẻ đang cầm tay: ${oracle.weapon.name} (${oracle.weapon.grade}) — ${oracle.weapon.traitLabel} (Cận chiến +${oracle.weapon.meleeBonus}, Né +${oracle.weapon.dodgeBonus}). CẤM cộng dồn chỉ số nhiều vũ khí cùng lúc.`,
    `- Phán quyết Hắc Thiểm lượt này: Tỷ lệ ${oracle.blackFlash.chance.toFixed(1)}% (Xúc xắc ${oracle.blackFlash.roll.toFixed(1)}) -> ${oracle.blackFlash.triggered ? 'ĐỦ ĐIỀU KIỆN KÍCH PHÁT HẮC THIỂM nếu lượt này đánh trúng đòn cận chiến có chú lực!' : 'CHƯA KÍCH PHÁT (không được tự ý cho nổ Hắc Thiểm lượt này).'}`,
  ];

  if (oracle.matchups.length > 0) {
    lines.push('- So chiếu ASV thực chiến với địch thủ đang có mặt:');
    for (const m of oracle.matchups) {
      lines.push(
        `  · ${m.name} (${m.faction}, TL ${m.threatLevel}, ngưỡng ${m.threshold}): Biên độ ${m.margin >= 0 ? '+' : ''}${m.margin} -> ${m.verdict}`,
      );
    }
  } else {
    lines.push(
      `- Ngưỡng tham chiếu TL (1–10): TL1=25, TL2=40, TL3=55, TL4=72, TL5=92, TL6=115, TL7=142, TL8=175, TL9=215, TL10=260. Điểm công mạnh nhất hiện tại của nhân vật chính = ${oracle.bestOffense}.`,
    );
  }

  if (oracle.hardLocks.length > 0) {
    lines.push('- Các khóa quy tắc cứng BẮT BUỘC tôn trọng:');
    for (const lock of oracle.hardLocks) {
      lines.push(`  · ${lock}`);
    }
  }

  const divergence = hunter?.canonDivergence ?? 0;
  const divStage = getCanonDivergenceStage(divergence);
  lines.push(
    `- Cổng kinh tế & Thế giới tuyến: Độ cải biên nguyên tác hiện tại ${divergence}% (${divStage.label}). Quỹ Yên Nhật hiện có: ¥${(hunter?.yen ?? profile?.startingYen ?? 700000).toLocaleString('en-US')}. Cấm tăng vọt cấp bậc, Yên Nhật hay độ thuần thục vô căn cứ; mọi ủy thác "Cửa Sổ" và thương tích đều phải có hậu quả thực tế.`,
  );
  lines.push('</jjk_combat_oracle>');

  return lines.join('\n');
}
