import type {
  DramaLevel,
  TycoonCashbackCity,
  TycoonCashbackDramaMode,
  TycoonCashbackModeId,
  TycoonCashbackProfile,
  WorldLorebookEntry,
} from '../types/ark';
import { getRealWorldSimBuiltInLorebookEntries } from './realWorldSimBuiltInLorebook';
import { getShowbizBuiltInLorebookEntries } from './showbizBuiltInLorebook';
import { getTycoonBuiltInLorebookEntries } from './tycoonBuiltInLorebook';
import { getWebnovelBuiltInLorebookEntries } from './webnovelBuiltInLorebook';

export const TYCOON_CASHBACK_BUILTIN_ENTRY_PREFIX = 'builtin_tycoon_cashback_';

const INHERITED_SHOWBIZ_ENTRY_IDS: ReadonlyArray<{
  id: string;
  constant: boolean;
  order: number;
}> = [
  { id: 'showbiz_builtin_0', constant: true, order: 92 },
  { id: 'showbiz_builtin_3', constant: true, order: 91 },
  { id: 'showbiz_builtin_5', constant: true, order: 90 },
  { id: 'showbiz_builtin_1', constant: false, order: 86 },
  { id: 'showbiz_builtin_2', constant: false, order: 85 },
  { id: 'showbiz_builtin_4', constant: false, order: 84 },
  { id: 'showbiz_builtin_6', constant: false, order: 83 },
  { id: 'showbiz_builtin_7', constant: false, order: 82 },
  { id: 'showbiz_builtin_8', constant: false, order: 81 },
  { id: 'showbiz_builtin_13', constant: false, order: 80 },
  { id: 'showbiz_builtin_16', constant: false, order: 79 },
  { id: 'showbiz_builtin_19', constant: false, order: 78 },
];

export interface TycoonCashbackCityOption {
  name: TycoonCashbackCity;
  universityHint: string;
  luxuryLandmarks: string;
}

export const TYCOON_CASHBACK_CITY_OPTIONS: TycoonCashbackCityOption[] = [
  {
    name: 'Thượng Hải',
    universityHint: 'Đại học trọng điểm khu Ngũ Giác Trường / Từ Gia Hối (Thượng Hải)',
    luxuryLandmarks:
      'Thang Thần Nhất Phẩm, Ngoại Bến (The Bund), IFC Lục Gia Chủy, Tân Thiên Địa, Hằng Long Plaza (Plaza 66), đường Hoài Hải',
  },
  {
    name: 'Hàng Châu',
    universityHint: 'Đại học trọng điểm khu Tây Hồ / Tử Kim Cảng (Hàng Châu)',
    luxuryLandmarks:
      'Biệt thự ven Tây Hồ, Tiền Giang Tân Thành, Hàng Châu Tower, MIXC Vạn Tượng Thành, phố Nam Sơn',
  },
  {
    name: 'Thâm Quyến',
    universityHint: 'Đại học trọng điểm khu Nam Sơn / Phúc Điền (Thâm Quyến)',
    luxuryLandmarks:
      'Thâm Quyến Bay No.1, Vạn Tượng Thiên Địa (MixC World), Khu phố tài chính Phúc Điền, Bến du thuyền Xà Khẩu',
  },
  {
    name: 'Bắc Kinh',
    universityHint: 'Đại học trọng điểm khu Hải Điến (Bắc Kinh)',
    luxuryLandmarks:
      'Bắc Kinh SKP, Tam Lý Đồn, Công Thể, CBD Quốc Mậu, biệt thự khu Triều Dương / Thuận Nghĩa',
  },
  {
    name: 'Thành Đô',
    universityHint: 'Đại học trọng điểm khu Vũ Hầu / Cao Tân (Thành Đô)',
    luxuryLandmarks:
      'Thái Cổ Lý (Taikoo Li), IFS Thành Đô, Thành Đô SKP, khu biệt thự Lộc Hồ, phố đêm Cửu Nhãn Kiều',
  },
];

export interface TycoonCashbackModeOption {
  id: TycoonCashbackModeId;
  label: string;
  badge: string;
  desc: string;
  systemRuleDetail: string;
}

export const TYCOON_CASHBACK_MODE_OPTIONS: TycoonCashbackModeOption[] = [
  {
    id: 'self_spending',
    label: 'Tiêu Cho Bản Thân (Hoàn Tiền x2–x10)',
    badge: 'Mặc định',
    desc: 'Chỉ tính khoản chi trực tiếp cho trải nghiệm, tài sản và nâng cấp của chính bản thân (không tính chi cho người khác); hoàn tiền x2–x10 vào Tiền Mặt Cá Nhân.',
    systemRuleDetail:
      'Chế độ [Tiêu Cho Bản Thân (Hoàn Tiền x2–x10)]: Quỹ Hệ Thống chỉ giải ngân cho nhiệm vụ tiêu tiền phục vụ trực tiếp chính Ký chủ. CHỈ tính các khoản chi trực tiếp cho trải nghiệm, ăn uống, mua đồ hiệu, siêu xe, bất động sản hoặc nâng cấp chất lượng sống của chính bản thân Ký chủ để tính tiến độ nhiệm vụ & hoàn tiền nhân x2–x10 vào Tiền Mặt Cá Nhân; TUYỆT ĐỐI KHÔNG tính tiền mua quà, bao nuôi hay trả hộ cho người khác.',
  },
  {
    id: 'drama_disbursement',
    label: 'Quỹ Giải Ngân Cẩu Huyết',
    badge: 'Vả mặt mạnh',
    desc: 'Càng bị hiểu lầm là sinh viên nghèo rớt mùng tơi, bị trà xanh/phú nhị đại khinh thường hoặc giấu thân phận trước gia đình ở quê, hệ thống càng ting ting tiền mặt & tài sản cứng.',
    systemRuleDetail:
      'Chế độ [Quỹ Giải Ngân Cẩu Huyết]: Hệ thống tự động đo lường chỉ số hiểu lầm và cẩu huyết xung quanh Ký chủ. Càng bị coi thường là sinh viên nghèo rớt mùng tơi, bị trà xanh/bạn gái cũ/phú nhị đại khinh miệt, hoặc khéo léo giấu nhẹm thân phận tỷ phú trước bố mẹ ở quê thì quỹ giải ngân càng lập tức ting ting thưởng nóng tiền mặt khổng lồ, siêu xe, penthouse hoặc cổ phần doanh nghiệp cứng.',
  },
  {
    id: 'daily_black_card',
    label: 'Thẻ Đen Vô Hạn Theo Ngày',
    badge: 'Tiêu hết nhận quà',
    desc: 'Mỗi ngày cấp hạn mức tiêu xài khổng lồ tự reset lúc 0h, tiêu hết mới mở khóa thưởng bất động sản/cổ phần.',
    systemRuleDetail:
      'Chế độ [Thẻ Đen Vô Hạn Theo Ngày]: Đúng 00:00 mỗi ngày, hệ thống nạp hạn mức tiêu xài khổng lồ vào Thẻ Đen (không cộng dồn sang ngày hôm sau nếu tiêu không hết, chỉ dùng cho tiêu xài hưởng thụ/tặng quà/đập tiền đúng quy định). Hoàn thành 100% hạn mức trong ngày lập tức mở khóa gói thưởng tài sản cứng vĩnh viễn: bất động sản hạng sang, siêu xe giới hạn hoặc cổ phần chi phối các tập đoàn/tòa nhà trung tâm.',
  },
];

const LEGACY_CASHBACK_X2_X10_OPTION: TycoonCashbackModeOption = {
  id: 'cashback_x2_x10',
  label: 'Hoàn Tiền Tiêu Xài (x2–x10 lần)',
  badge: 'Hoàn tiền',
  desc: 'Tiêu tiền hưởng thụ, tặng quà mỹ nhân đạt chuẩn nhan sắc hoặc vả mặt đều được hoàn tiền nhân bội trực tiếp vào thẻ.',
  systemRuleDetail:
    'Chế độ [Hoàn Tiền Tiêu Xài (x2–x10 lần)]: Mọi khoản chi tiêu hưởng thụ cá nhân (ăn chơi, mua đồ hiệu, thuê/mua siêu xe, bao bàn VIP), tặng quà cho mỹ nhân đạt chuẩn nhan sắc (từ 85 điểm trở lên) hoặc chi tiền vả mặt đối thủ đều kích hoạt hoàn tiền nhân hệ số từ x2 đến x10 lần chảy thẳng vào tài khoản cá nhân; hệ số nhân tăng theo độ chịu chơi, độ chấn động của đám đông và nhan sắc mục tiêu.',
};

export interface TycoonCashbackDramaOption {
  id: TycoonCashbackDramaMode;
  label: string;
  dramaLevel: DramaLevel;
  desc: string;
}

export const TYCOON_CASHBACK_DRAMA_OPTIONS: TycoonCashbackDramaOption[] = [
  {
    id: 'balanced_fun',
    label: 'Cân bằng giải trí',
    dramaLevel: 'balanced',
    desc: 'Đan xen nhịp tận hưởng cuộc sống sinh viên đại gia thoải mái, giao lưu mỹ nhân và các màn vả mặt vừa vặn sảng khoái.',
  },
  {
    id: 'heavy_dogblood',
    label: 'Cẩu huyết đậm đặc (Trà xanh, bạn gái cũ, phú nhị đại, tiệc thượng lưu)',
    dramaLevel: 'intense',
    desc: 'Tăng dày tần suất hiểu lầm nghèo – giàu, trà xanh quay xe, bạn gái cũ hối hận, phú nhị đại gáy sớm ăn vả và tiệc thượng lưu kịch tính.',
  },
];

export const DEFAULT_TYCOON_CASHBACK_PROFILE: TycoonCashbackProfile = {
  city: 'Thượng Hải',
  systemMode: 'self_spending',
  dramaMode: 'balanced_fun',
};

export function normalizeTycoonCashbackProfile(
  raw?: Partial<TycoonCashbackProfile> | null,
): TycoonCashbackProfile {
  const validCities = new Set<TycoonCashbackCity>(
    TYCOON_CASHBACK_CITY_OPTIONS.map((c) => c.name),
  );
  const validModes = new Set<TycoonCashbackModeId>([
    ...TYCOON_CASHBACK_MODE_OPTIONS.map((m) => m.id),
    'cashback_x2_x10',
  ]);
  const validDrama = new Set<TycoonCashbackDramaMode>(
    TYCOON_CASHBACK_DRAMA_OPTIONS.map((d) => d.id),
  );

  const city =
    raw?.city && validCities.has(raw.city)
      ? raw.city
      : DEFAULT_TYCOON_CASHBACK_PROFILE.city;
  const systemMode =
    raw?.systemMode && validModes.has(raw.systemMode)
      ? raw.systemMode
      : DEFAULT_TYCOON_CASHBACK_PROFILE.systemMode;
  const dramaMode =
    raw?.dramaMode && validDrama.has(raw.dramaMode)
      ? raw.dramaMode
      : DEFAULT_TYCOON_CASHBACK_PROFILE.dramaMode;

  return { city, systemMode, dramaMode };
}

export function getTycoonCashbackCityMeta(
  city?: TycoonCashbackCity | null,
): TycoonCashbackCityOption {
  return (
    TYCOON_CASHBACK_CITY_OPTIONS.find((item) => item.name === city) ||
    TYCOON_CASHBACK_CITY_OPTIONS[0]
  );
}

export function getTycoonCashbackModeMeta(
  modeId?: TycoonCashbackModeId | null,
): TycoonCashbackModeOption {
  if (modeId === 'cashback_x2_x10') {
    return LEGACY_CASHBACK_X2_X10_OPTION;
  }
  return (
    TYCOON_CASHBACK_MODE_OPTIONS.find((item) => item.id === modeId) ||
    TYCOON_CASHBACK_MODE_OPTIONS[0]
  );
}

export function getTycoonCashbackDramaMeta(
  dramaMode?: TycoonCashbackDramaMode | null,
): TycoonCashbackDramaOption {
  return (
    TYCOON_CASHBACK_DRAMA_OPTIONS.find((item) => item.id === dramaMode) ||
    TYCOON_CASHBACK_DRAMA_OPTIONS[0]
  );
}

export function resolveTycoonCashbackDramaLevel(
  dramaMode?: TycoonCashbackDramaMode | null,
): DramaLevel {
  return getTycoonCashbackDramaMeta(dramaMode).dramaLevel;
}

export function buildTycoonCashbackOpeningScenario(
  profile?: Partial<TycoonCashbackProfile> | null,
): string {
  const p = normalizeTycoonCashbackProfile(profile);
  return `Sáng thứ Ba tại phòng ký túc xá nam đại học ở ${p.city} năm 2026. Bạn vừa cúp tiết chuyên ngành, mở WeChat thấy số dư còn đúng 138 tệ trong khi mẹ ở quê vừa nhắn tin dặn dò "nhớ ăn uống đầy đủ để ôn thi cuối kỳ nhé con". Đúng lúc đó, tiếng thông báo điện tử lạnh lùng vang lên trong đầu: 【Hệ Thống Thần Hào Cẩu Huyết đã kích hoạt!】 kèm thông báo biến động số dư đầu tiên vừa ting ting vào điện thoại.`;
}

export function buildTycoonCashbackMcBackstory(
  profile?: Partial<TycoonCashbackProfile> | null,
): string {
  const p = normalizeTycoonCashbackProfile(profile);
  const cityMeta = getTycoonCashbackCityMeta(p.city);
  return `Nam sinh viên năm 2 tại ${cityMeta.universityHint}, năm 2026. Chán ngấy việc học hành, suốt ngày trốn tiết nằm ký túc xá và đang cực kỳ kẹt tiền cuối tháng. Gia đình ở quê thực chất thuộc diện khá giả nhưng bố mẹ quản lý chặt, luôn đinh ninh con trai mình ở ${p.city} chăm chỉ đèn sách nên chỉ gửi sinh hoạt phí vừa đủ ăn học.`;
}

export function buildTycoonCashbackGoldenFingerRule(
  profile?: Partial<TycoonCashbackProfile> | null,
): string {
  const p = normalizeTycoonCashbackProfile(profile);
  const modeMeta = getTycoonCashbackModeMeta(p.systemMode);
  return `BÀN TAY VÀNG THUẦN TIỀN 100% — ${modeMeta.label}: ${modeMeta.desc} Hệ thống 100% thuần tiền bạc, tiêu xài, siêu xe, bất động sản và cổ phần. TUYỆT ĐỐI CẤM thưởng kỹ năng y thuật, võ thuật, nấu ăn, lái xe thần sầu hay bắt làm nhiệm vụ khởi nghiệp/chạy bàn khổ sai.`;
}

export function buildTycoonCashbackWorldSetting(
  profile?: Partial<TycoonCashbackProfile> | null,
): string {
  const p = normalizeTycoonCashbackProfile(profile);
  const cityMeta = getTycoonCashbackCityMeta(p.city);
  return `Trung Quốc hiện đại năm 2026, lấy tâm điểm là ${p.city} phồn hoa — giao thoa giữa đời sống đại học (ký túc xá, căng-tin, hội sinh viên, phố ẩm thực, WeChat, Douyin, Xiaohongshu) và thế giới thượng lưu xa hoa (${cityMeta.luxuryLandmarks}, showroom siêu xe, private club VIP và các buổi tiệc thượng lưu).`;
}

export function buildTycoonCashbackWorldRules(
  profile?: Partial<TycoonCashbackProfile> | null,
): string {
  const p = normalizeTycoonCashbackProfile(profile);
  const modeMeta = getTycoonCashbackModeMeta(p.systemMode);
  const dramaMeta = getTycoonCashbackDramaMeta(p.dramaMode);
  return [
    `1. Hệ thống 100% thuần tiền bạc (${modeMeta.label}): chỉ thưởng tiền mặt, hạn mức thẻ đen, hoàn tiền, siêu xe, bất động sản và cổ phần. TUYỆT ĐỐI CẤM thưởng y thuật, võ thuật, nấu ăn, lái xe thần sầu hay ép làm nhiệm vụ khởi nghiệp/chạy bàn khổ sai.`,
    '2. Nguồn tiền hoàn toàn hợp pháp qua quỹ đầu tư/ủy thác nước ngoài đã đóng thuế đầy đủ, không bao giờ bị ngân hàng khóa thẻ hay điều tra phiền phức.',
    `3. Nhịp cẩu huyết (${dramaMeta.label}): ${dramaMeta.desc} Luôn giữ duyên hài hước từ việc giấu thân phận đại gia trước bố mẹ khá giả ở quê.`,
    '4. Mọi NPC Trung Quốc phải có Họ + Tên đầy đủ 2–3 chữ; mỹ nhân và NPC trọng tâm hiển thị rõ điểm Nhan sắc (0–100) cùng Hảo cảm / Độ kinh ngạc. Minh tinh, idol, người mẫu, blogger, thiên kim tiểu thư và tập đoàn lớn dùng 100% nhân vật & thương hiệu đời thật đã nhúng trong Lorebook.',
  ].join('\n');
}

function buildInheritedUiCardRulesEntry(now: number): WorldLorebookEntry {
  const webnovelEntries = getWebnovelBuiltInLorebookEntries(undefined, now);
  const realWorldEntries = getRealWorldSimBuiltInLorebookEntries();

  const rawWebnovelUi =
    webnovelEntries.find((e) => e.id === 'webnovel_builtin_5')?.content || '';
  // Reuse verbatim cards 1..6 (wechat, notification, bank, contract, forum, weibo) and strip author-only items 7..9
  const cutoffIdx = rawWebnovelUi.indexOf('7. `:::dashboard`');
  const inheritedFateUiBlock = (
    cutoffIdx > 0 ? rawWebnovelUi.slice(0, cutoffIdx) : rawWebnovelUi
  )
    .replace(
      '[MỤC 5 · 8 THẺ GIAO DIỆN <fate_ui> CHUẨN v1.4 & GÓI VĂN PHONG ĐẠI SƯ]',
      '[KẾ THỪA THẺ GIAO DIỆN CHAT, NGÂN HÀNG & MXH (<fate_ui>) — TỪ VĂN HỌC MẠNG & THẾ GIỚI THỰC]',
    )
    .replace(/\(Mật Ong, bạn viết, gia đình\)/g, '(Mẹ ở quê, bạn cùng phòng KTX, hotgirl mạng, quản lý VIP)')
    .replace(/\[Liên hệ\|Biên tập viên Mật Ong\]/g, '[Liên hệ|Mẹ ở quê / Bạn cùng phòng / Hotgirl]')
    .replace(/\{Nhận\|Mật Ong\|Nội dung tin nhắn đối phương\}/g, '{Nhận|Tên người gửi|Nội dung tin nhắn đối phương}')
    .replace(/\[Ứng dụng\|Trợ Lý Tác Gia Khởi Điểm\]/g, '[Ứng dụng|WeChat / Douyin / Hệ Thống Thần Hào]')
    .replace(/\[Tiêu đề\|Thông báo duyệt chương \/ Lịch đề cử\]/g, '[Tiêu đề|Biến động số dư / Hoàn tiền thành công]')
    .replace(/\[Thể loại\|Chuyển khoản nhuận bút\]/g, '[Thể loại|Giải ngân Quỹ Ủy Thác / Hoàn tiền Thần Hào]')
    .replace(/\[Tóm tắt\|Quyết toán nhuận bút tháng trước\]/g, '[Tóm tắt|Hoàn tiền tiêu xài x5 từ Hệ Thống (Hợp pháp)]')
    .replace(/\[Tiêu đề\|Hợp Đồng Ủy Thác Bản Quyền Tác Phẩm\]/g, '[Tiêu đề|Hợp Đồng Chuyển Nhượng Cổ Phần / Sổ Đỏ Penthouse]')
    .replace(/\[Bên A\|Duyệt Văn \/ Nền tảng\]/g, '[Bên A|Tập đoàn / Chủ sở hữu / Sàn giao dịch]')
    .replace(/\[Bên B\|[^\]]+\]/g, '[Bên B|{{user}} (Đại cổ đông / Chủ sở hữu)]')
    .replace(/\{Điều\|1\|Nội dung điều khoản chia 50:50 \/ Toàn cần\.\.\.\}/g, '{Điều|1|Chuyển giao 100% quyền sở hữu hợp pháp, đã khấu trừ thuế đầy đủ...}')
    .replace(/\[Chuyên mục\|Khu Bình Luận Sách \/ Long Không\]/g, '[Chuyên mục|Diễn đàn Trường Đại Học / Tieba / Zhihu]')
    .replace(/\[Xác thực\|Tác giả ký hợp đồng \/ Blogger văn học mạng\]/g, '[Xác thực|Blogger Tiểu Hồng Thư / Hot Search Weibo / Tài khoản Douyin]')
    .trim();

  const rawRealWorldCore =
    realWorldEntries.find((e) => e.id === 'builtin_realworldsim_0')?.content || '';
  const uiCardLineMatch = rawRealWorldCore.match(
    /3\.\s*Khung UI Card Tự Động:[\s\S]*$/i,
  );
  const inheritedRealWorldCardRule = uiCardLineMatch
    ? uiCardLineMatch[0].trim()
    : '3. Khung UI Card Tự Động:\n   - Bọc gọn tin nhắn điện thoại / nhóm chat vào `:::chat`, tin tức / Hot Search / mạng xã hội vào `:::news`, bảng tài sản · cổ phần vào `:::dashboard`, và thông báo Hệ Thống Thần Hào vào `:::system`.';

  return {
    id: `${TYCOON_CASHBACK_BUILTIN_ENTRY_PREFIX}ui_cards`,
    name: '[Kế Thừa Văn Học Mạng & Thế Giới Thực] Bộ Quy Tắc Thẻ Chat WeChat, Ting Ting Ngân Hàng, MXH & Hệ Thống',
    keywords: [
      'wechat',
      'nhắn tin',
      'tin nhắn',
      'mẹ',
      'ngân hàng',
      'số dư',
      'ting ting',
      'weibo',
      'douyin',
      'tiểu hồng thư',
      'diễn đàn',
      'hợp đồng',
      'thông báo',
      'hệ thống',
    ],
    content: [
      inheritedFateUiBlock,
      '',
      '7. `:::system` — Thẻ thông báo Hệ Thống Thần Hào Thuần Tiền (kích hoạt hoàn tiền, hạn mức Thẻ Đen, giải ngân cẩu huyết, mở khóa siêu xe/bất động sản/cổ phần).',
      '',
      inheritedRealWorldCardRule,
    ].join('\n'),
    enabled: true,
    constant: true,
    order: 93,
    updatedAt: now,
  };
}

function buildInheritedTycoonEntries(now: number): WorldLorebookEntry[] {
  const tycoonEntries = getTycoonBuiltInLorebookEntries({ mode: 'realistic' });
  const byId = new Map(tycoonEntries.map((e) => [e.id, e]));
  const result: WorldLorebookEntry[] = [];

  const ecoMap = byId.get('builtin_tycoon_1');
  if (ecoMap) {
    result.push({
      ...ecoMap,
      id: `${TYCOON_CASHBACK_BUILTIN_ENTRY_PREFIX}tycoon_1`,
      name: `[Kế Thừa Thương Trường] ${ecoMap.name}`,
      keywords: [...ecoMap.keywords],
      enabled: true,
      constant: false,
      order: 77,
      updatedAt: now,
    });
  }

  const equityAndMa = byId.get('builtin_tycoon_2');
  if (equityAndMa) {
    // Strip item #1 (Lộ trình Startup Gara/Pre-Seed) to strictly preserve 100% Pure-Money System without startup grind
    const cleanedEquityContent = equityAndMa.content
      .replace(/^1\.\s*Lộ trình Startup[^\n]*\n?/m, '')
      .replace(
        '[Luật Chơi Tài Chính, Startup & Đấu Đá Doanh Nghiệp]',
        '[Kế Thừa Thương Trường · Quy Tắc Cổ Phần, HĐQT & Thâu Tóm M&A (Thuần Tiền 100% — Không Khởi Nghiệp Khổ Sai)]',
      )
      .replace(/^2\.\s*/m, '1. ')
      .replace(/^3\.\s*/m, '2. ')
      .concat(
        '\n3. Khóa Thuần Tiền 100%: {{user}} tuyệt đối KHÔNG phải đi làm thuê, chạy bàn hay cày khởi nghiệp từ gara; mọi cổ phần công ty, ghế HĐQT hay thương vụ M&A đều dùng trực tiếp tiền mặt/cổ phần thưởng từ Hệ Thống Thần Hào để mua đứt, nắm quyền chi phối và hưởng cổ tức.',
      );

    result.push({
      id: `${TYCOON_CASHBACK_BUILTIN_ENTRY_PREFIX}tycoon_2`,
      name: '[Kế Thừa Thương Trường] Quy Tắc Cổ Phần Công Ty, HĐQT & Thâu Tóm M&A (Thuần Tiền)',
      keywords: [
        'cổ phần',
        'cổ tức',
        'hội đồng quản trị',
        'cổ đông',
        'thâu tóm',
        'm&a',
        'mua lại',
        'chứng khoán',
        'công ty',
      ],
      content: cleanedEquityContent,
      enabled: true,
      constant: false,
      order: 76,
      updatedAt: now,
    });
  }

  const heiressAndHotspots = byId.get('builtin_tycoon_8');
  if (heiressAndHotspots) {
    result.push({
      ...heiressAndHotspots,
      id: `${TYCOON_CASHBACK_BUILTIN_ENTRY_PREFIX}tycoon_8`,
      name: `[Kế Thừa Thương Trường] ${heiressAndHotspots.name}`,
      keywords: [...heiressAndHotspots.keywords],
      enabled: true,
      constant: false,
      order: 75,
      updatedAt: now,
    });
  }

  const luxuryAndSupercars = byId.get('builtin_tycoon_9');
  if (luxuryAndSupercars) {
    result.push({
      ...luxuryAndSupercars,
      id: `${TYCOON_CASHBACK_BUILTIN_ENTRY_PREFIX}tycoon_9`,
      name: `[Kế Thừa Thương Trường] ${luxuryAndSupercars.name}`,
      keywords: [...luxuryAndSupercars.keywords],
      enabled: true,
      constant: false,
      order: 74,
      updatedAt: now,
    });
  }

  return result;
}

export function getTycoonCashbackBuiltInLorebookEntries(
  profile?: Partial<TycoonCashbackProfile> | null,
): WorldLorebookEntry[] {
  const p = normalizeTycoonCashbackProfile(profile);
  const cityMeta = getTycoonCashbackCityMeta(p.city);
  const modeMeta = getTycoonCashbackModeMeta(p.systemMode);
  const dramaMeta = getTycoonCashbackDramaMeta(p.dramaMode);
  const now = Date.now();

  // 1. 4 Core Thần Hào Cẩu Huyết entries
  const coreEntries: WorldLorebookEntry[] = [
    {
      id: `${TYCOON_CASHBACK_BUILTIN_ENTRY_PREFIX}1`,
      name: 'Quy Tắc Hệ Thống Thuần Tiền 100% & Nguồn Tiền Hợp Pháp',
      keywords: [
        'hệ thống',
        'hoàn tiền',
        'thẻ đen',
        'số dư',
        'ting ting',
        'tiêu tiền',
        'tài sản',
        'siêu xe',
        'cổ phần',
        'bất động sản',
      ],
      content: [
        '[QUY TẮC TỐI THƯỢNG — HỆ THỐNG THẦN HÀO THUẦN TIỀN 100%]',
        `- ${modeMeta.systemRuleDetail}`,
        '- Nguồn tiền 100% hợp pháp & sạch tuyệt đối: Mọi khoản tiền thưởng, siêu xe, sổ đỏ bất động sản và cổ phần đều đi qua Quỹ Đầu Tư Ủy Thác Hải Ngoại đã hoàn tất kê khai & miễn tra thuế hợp pháp. Tài khoản ngân hàng tự động nâng cấp VIP Private Banking cao nhất, KHÔNG BAO GIỜ bị khóa thẻ, đóng băng dòng tiền hay dính điều tra nguồn gốc.',
        '- ĐIỀU CẤM TUYỆT ĐỐI (HARD BAN): Hệ thống chỉ xoay quanh TIỀN BẠC, TIÊU XÀI, SIÊU XE, BẤT ĐỘNG SẢN VÀ CỔ PHẦN. TUYỆT ĐỐI CẤM thưởng kỹ năng y thuật, võ thuật, nội công, nấu ăn, lái xe thần sầu, ca hát/hội họa cấp thần, giám bảo hay bắt Ký chủ làm nhiệm vụ khởi nghiệp, chạy bàn, giao hàng khổ sai. Nhân vật chính chỉ cần tận hưởng cuộc sống tiêu tiền sảng khoái.',
        '- Khi hệ thống thông báo biến động số dư hoặc giải ngân, dùng khung gọn gàng dạng `:::system` / `:::bank` kèm con số Nhân dân tệ (¥ / tệ) rõ ràng, trực quan.',
      ].join('\n'),
      enabled: true,
      constant: true,
      order: 100,
      updatedAt: now,
    },
    {
      id: `${TYCOON_CASHBACK_BUILTIN_ENTRY_PREFIX}2`,
      name: `Đời Sống Đại Học & Xã Hội Trung Quốc 2026 (${p.city})`,
      keywords: [
        'ký túc xá',
        'đại học',
        'wechat',
        'douyin',
        'xiaohongshu',
        'hội sinh viên',
        'bar',
        'nhà hàng',
        'cúp tiết',
        p.city.toLowerCase(),
      ],
      content: [
        `[BỐI CẢNH ĐẠI HỌC & XÃ HỘI TRUNG QUỐC 2026 — ${p.city.toUpperCase()}]`,
        `- Đời sống sinh viên năm 2 tại ${cityMeta.universityHint}: phòng ký túc xá 4 người, bạn cùng phòng cày game/bàn chuyện hoa khôi, căng-tin, cúp tiết chuyên ngành, nhóm WeChat lớp, câu lạc bộ và hội sinh viên.`,
        '- Hệ sinh thái số 2026: Thanh toán bằng WeChat Pay / Alipay, lướt Vòng Bạn Bè (WeChat Moments), livestream & video ngắn Douyin (nạp quà tặng đại gia, bảng top tuần), khoe check-in đồ hiệu & quán ăn Michelin trên Xiaohongshu (Tiểu Hồng Thư).',
        `- Tọa độ ăn chơi thượng lưu tại ${p.city}: ${cityMeta.luxuryLandmarks}, các showroom Ferrari/Lamborghini/Porsche/Rolls-Royce, khách sạn 5 sao, nhà hàng Omakase/Michelin, lounge & bar VIP mở rượu Ace of Spades / Dom Pérignon.`,
        '- Đơn vị tiền tệ chuẩn: Nhân dân tệ (tệ / vạn tệ / triệu tệ / ức tệ).',
      ].join('\n'),
      enabled: true,
      constant: true,
      order: 98,
      updatedAt: now,
    },
    {
      id: `${TYCOON_CASHBACK_BUILTIN_ENTRY_PREFIX}3`,
      name: 'Logic Kịch Bản Cẩu Huyết & Drama Giấu Thân Phận Gia Đình',
      keywords: [
        'trà xanh',
        'bạn gái cũ',
        'phú nhị đại',
        'hiểu lầm',
        'vả mặt',
        'quẹt thẻ',
        'bố mẹ',
        'ở quê',
        'tiệc',
        'cẩu huyết',
      ],
      content: [
        `[LOGIC KỊCH BẢN CẨU HUYẾT — MỨC ĐỘ: ${dramaMeta.label.toUpperCase()}]`,
        `- Định hướng nhịp truyện: ${dramaMeta.desc}`,
        '- Công thức sảng khoái chuẩn Thần Hào Đô Thị: Nhân vật chính ăn mặc giản dị đúng chất sinh viên hay cúp tiết nên thường bị nhân viên bán hàng mặt lạnh, trà xanh thực dụng, bạn gái cũ hám tiền hoặc phú nhị đại hống hách hiểu lầm là sinh viên nghèo rớt mùng tơi — để rồi cả hội trường/nhóm bạn chết lặng, sốc nặng khi Ký chủ thản nhiên quẹt Thẻ Đen không giới hạn, mua đứt nguyên lô hàng xa xỉ, bước lên siêu xe triệu đô hoặc lộ giấy chứng nhận cổ đông/chủ sở hữu.',
        '- Tuyến hài hước giấu thân phận với gia đình ở quê: Bố mẹ ở quê thực tế thuộc diện khá giả (làm ăn ổn định, có nhà cửa xe cộ) nhưng quản lý tài chính chặt, vẫn đinh ninh con trai ở thành phố ngoan ngoãn cày sách ôn thi nên hay gọi WeChat video kiểm tra, nhắc ăn uống đầy đủ và lâu lâu chuyển thêm 500–2.000 tệ sợ con thiếu tiền mua sách — tạo độ tương phản dở khóc dở cười khi Ký chủ đang ngồi trong penthouse hoặc siêu xe vài chục triệu tệ.',
      ].join('\n'),
      enabled: true,
      constant: true,
      order: 96,
      updatedAt: now,
    },
    {
      id: `${TYCOON_CASHBACK_BUILTIN_ENTRY_PREFIX}4`,
      name: 'Quy Tắc Tạo NPC Trung Quốc & Chỉ Số Nhan Sắc / Hảo Cảm',
      keywords: [
        'npc',
        'mỹ nhân',
        'hoa khôi',
        'nhan sắc',
        'hảo cảm',
        'kinh ngạc',
        'bạn cùng phòng',
        'nữ chính',
        'tiểu thư',
      ],
      content: [
        '[QUY TẮC TẠO NPC CHUẨN — THẦN HÀO ĐÔ THỊ TRUNG QUỐC]',
        '- Đối với NPC sinh viên, bạn cùng phòng, hoa khôi trường, nhân viên hay nhân vật gốc trong mạch truyện: bắt buộc đặt Tên Trung Quốc đầy đủ Họ + Tên gồm 2 hoặc 3 chữ tự nhiên (VD: Tô Vãn Tình, Lâm Thanh Tuyết, Hạ Mộng Dao, Thẩm Giai Nghi, Chu Hạo Nhiên, Vương Tử Hiên, Trương Lỗi, Triệu Minh Vũ). Đối với minh tinh, idol, siêu mẫu, blogger & thiên kim tiểu thư đời thật: sử dụng trực tiếp danh sách đời thật đã kế thừa từ Lorebook Showbiz & MXH Trung Quốc.',
        '- Hồ sơ mỹ nhân & NPC nổi bật: Khi một nhân vật nữ quan trọng hoặc đối tượng tương tác hệ thống xuất hiện, ghi rõ [Nhan sắc: XX/100] (mỹ nhân đạt chuẩn kích hoạt hoàn tiền đặc biệt từ 85+ trở lên; cực phẩm hoa khôi/người mẫu/thiên kim từ 90–96+), kèm [Hảo cảm: XX/100] và trạng thái [Kinh ngạc / Sốc] thay đổi thực tế theo độ chịu chi và phong thái điềm tĩnh của Ký chủ.',
        '- Cá tính đa dạng, không một màu: Có bạn cùng phòng hào sảng hài hước, hoa khôi thanh lãnh, streamer/người mẫu Douyin khéo léo, nữ quản lý cửa hàng xa xỉ tinh ý, trà xanh thích đánh giá qua vẻ ngoài và phú nhị đại hiếu thắng dễ tự vả mặt.',
      ].join('\n'),
      enabled: true,
      constant: true,
      order: 94,
      updatedAt: now,
    },
  ];

  // 2. Inherited UI Card Rules (WeChat, Bank, Notification, Contract, Forum, Weibo, System)
  //    from Văn Học Mạng & Trình Mô Phỏng Thế Giới Thực
  const uiCardEntry = buildInheritedUiCardRulesEntry(now);

  // 3. Inherited Chinese Social Media, C-Biz, Supermodels, Bloggers & Heiresses
  //    verbatim from Văn Học Mạng (MỤC 6) + RealWorldSim (Sương Mù Thông Tin & Dư Luận)
  const webnovelById = new Map(
    getWebnovelBuiltInLorebookEntries(undefined, now).map((e) => [e.id, e]),
  );
  const cnSocialEntry = webnovelById.get('webnovel_builtin_9');
  const inheritedWebnovelCnSocial: WorldLorebookEntry[] = cnSocialEntry
    ? [
        {
          ...cnSocialEntry,
          id: `${TYCOON_CASHBACK_BUILTIN_ENTRY_PREFIX}webnovel_cn_social`,
          name: '[Kế Thừa Văn Học Mạng] Hệ Sinh Thái MXH Trung Quốc, C-Biz, Người Mẫu, Blogger & Giới Thiên Kim Tiểu Thư Đời Thật',
          keywords: [...cnSocialEntry.keywords],
          enabled: true,
          constant: true,
          order: 92,
          updatedAt: now,
        },
      ]
    : [];

  const realWorldById = new Map(
    getRealWorldSimBuiltInLorebookEntries().map((e) => [e.id, e]),
  );
  const infoFogEntry = realWorldById.get('builtin_realworldsim_3');
  const inheritedRealWorldSocial: WorldLorebookEntry[] = infoFogEntry
    ? [
        {
          ...infoFogEntry,
          id: `${TYCOON_CASHBACK_BUILTIN_ENTRY_PREFIX}rws_social_news`,
          name: '[Kế Thừa Thế Giới Thực] Sương Mù Thông Tin, Tin Tức & Dư Luận Mạng Xã Hội',
          keywords: [...infoFogEntry.keywords],
          enabled: true,
          constant: false,
          order: 73,
          updatedAt: now,
        },
      ]
    : [];

  // 4. Inherited Showbiz & Global Hotgirl / Celebrity / Luxury Ecosystem
  //    verbatim from Giải trí & Showbiz
  const showbizById = new Map(
    getShowbizBuiltInLorebookEntries().map((e) => [e.id, e]),
  );
  const inheritedShowbizEntries: WorldLorebookEntry[] = [];
  for (const spec of INHERITED_SHOWBIZ_ENTRY_IDS) {
    const src = showbizById.get(spec.id);
    if (!src) continue;
    inheritedShowbizEntries.push({
      ...src,
      id: `${TYCOON_CASHBACK_BUILTIN_ENTRY_PREFIX}${spec.id}`,
      name: `[Kế Thừa Showbiz] ${src.name}`,
      keywords: [...src.keywords],
      enabled: true,
      constant: spec.constant,
      order: spec.order,
      updatedAt: now,
    });
  }

  // 5. Inherited Economy, Equity, Real Estate, Supercars & Luxury Life
  //    from Thương Trường (strictly stripped of startup-grind rules)
  const inheritedTycoonEntries = buildInheritedTycoonEntries(now);

  return [
    ...coreEntries,
    uiCardEntry,
    ...inheritedWebnovelCnSocial,
    ...inheritedShowbizEntries,
    ...inheritedTycoonEntries,
    ...inheritedRealWorldSocial,
  ];
}

export const TYCOON_CASHBACK_BUILTIN_LOREBOOK_META = {
  entryCount: getTycoonCashbackBuiltInLorebookEntries(
    DEFAULT_TYCOON_CASHBACK_PROFILE,
  ).length,
};

export function stripTycoonCashbackBuiltInLorebook(
  entries: WorldLorebookEntry[] = [],
): WorldLorebookEntry[] {
  return (entries || []).filter(
    (entry) =>
      !String(entry?.id || '').startsWith(TYCOON_CASHBACK_BUILTIN_ENTRY_PREFIX),
  );
}

export function mergeWithTycoonCashbackBuiltInLorebook(
  existing: WorldLorebookEntry[] = [],
  profile?: Partial<TycoonCashbackProfile> | null,
): WorldLorebookEntry[] {
  const list = Array.isArray(existing) ? existing : [];
  const existingBuiltInMap = new Map<string, WorldLorebookEntry>();
  for (const item of list) {
    if (
      item &&
      String(item.id || '').startsWith(TYCOON_CASHBACK_BUILTIN_ENTRY_PREFIX)
    ) {
      existingBuiltInMap.set(item.id, item);
    }
  }
  const builtIn = getTycoonCashbackBuiltInLorebookEntries(profile).map(
    (entry) => {
      const prev = existingBuiltInMap.get(entry.id);
      return prev ? { ...entry, enabled: prev.enabled !== false } : entry;
    },
  );
  const userCustom = stripTycoonCashbackBuiltInLorebook(list);
  return [...builtIn, ...userCustom];
}

export function isDefaultTycoonCashbackOpeningText(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return true;
  return TYCOON_CASHBACK_CITY_OPTIONS.some(
    (c) => buildTycoonCashbackOpeningScenario({ city: c.name }) === trimmed,
  );
}

