import type {
  DramaLevel,
  WorldGenreId,
  WorldInfo,
  WorldRulePresetId,
  WorldSetupNpcDraft,
} from '../types/ark';

export interface WorldRulePresetDefinition {
  id: WorldRulePresetId;
  label: string;
  shortDesc: string;
  rulesList: string[];
  ruleBlock: string;
}

export const SLOW_CULTIVATION_PRESET_ID: WorldRulePresetId = 'slow_cultivation';

export const SLOW_CULTIVATION_DEFAULT_GENRES: ReadonlySet<WorldGenreId> =
  new Set<WorldGenreId>(['xianxia', 'huang_tian_hou_thu', 'xuanhuan']);

export const SLOW_CULTIVATION_RULE_LINES: string[] = [
  'Nhịp điệu ưu tiên sự tĩnh lặng, tích lũy, tu luyện, khảo cứu công pháp, quản lý tài nguyên và sinh hoạt thường nhật của tu sĩ; không liên tục tạo ra khiêu khích, tranh chấp, cướp đoạt hay giao chiến.',
  'Phần lớn nhân vật trong thế giới có đời sống, mục tiêu và mối quan hệ riêng; không mặc định trở thành kẻ thù, đối thủ va chạm hay nhân vật đẩy kịch tính khi gặp nhân vật chính.',
  'Cho phép các lượt diễn biến bình thản, không có xung đột hay câu hỏi ép buộc cuối lượt. Khi tu luyện hoặc làm việc lặp lại kéo dài, đẩy thời gian trôi qua hợp lý theo thực tế và chỉ dừng lại khi có biến cố thực sự, mốc chuyển biến quan trọng hoặc quyết định thuộc về người chơi.',
  'Mọi xung đột và giao tranh phải có nguyên nhân nhân quả rõ ràng, phù hợp thực lực, luật lệ tông phái/khu vực và hậu quả thực tế.',
];

export const SLOW_CULTIVATION_RULE_TAG_BLOCK = [
  '<rule_tu_tien_cham_rai>',
  '- Nhịp điệu ưu tiên sự tĩnh lặng, tích lũy, tu luyện, khảo cứu công pháp, quản lý tài nguyên và sinh hoạt thường nhật của tu sĩ; không liên tục tạo ra khiêu khích, tranh chấp, cướp đoạt hay giao chiến.',
  '- Phần lớn nhân vật trong thế giới có đời sống, mục tiêu và mối quan hệ riêng; không mặc định trở thành kẻ thù, đối thủ va chạm hay nhân vật đẩy kịch tính khi gặp nhân vật chính.',
  '- Cho phép các lượt diễn biến bình thản, không có xung đột hay câu hỏi ép buộc cuối lượt. Khi tu luyện hoặc làm việc lặp lại kéo dài, đẩy thời gian trôi qua hợp lý theo thực tế và chỉ dừng lại khi có biến cố thực sự, mốc chuyển biến quan trọng hoặc quyết định thuộc về người chơi.',
  '- Mọi xung đột và giao tranh phải có nguyên nhân nhân quả rõ ràng, phù hợp thực lực, luật lệ tông phái/khu vực và hậu quả thực tế.',
  '</rule_tu_tien_cham_rai>',
].join('\n');

export const SLOW_CULTIVATION_RULE_PRESET: WorldRulePresetDefinition = {
  id: SLOW_CULTIVATION_PRESET_ID,
  label: 'Tu Tiên Chậm Rãi · Tĩnh Tu',
  shortDesc:
    'Ưu tiên nhịp tĩnh tu, tích lũy, luyện đan/khảo cứu công pháp và sinh hoạt tu sĩ; không tự đẻ cướp đoạt, khiêu khích hay xung đột vô cớ.',
  rulesList: SLOW_CULTIVATION_RULE_LINES,
  ruleBlock: SLOW_CULTIVATION_RULE_TAG_BLOCK,
};

const SLOW_CULTIVATION_DISABLED_MARKER = '[Preset Luật lệ: Tắt Tu Tiên Chậm Rãi]';
const SLOW_CULTIVATION_TAG_RE =
  /<rule_tu_tien_cham_rai>[\s\S]*?<\/rule_tu_tien_cham_rai>/gi;
const SLOW_CULTIVATION_DISABLED_MARKER_RE =
  /\[Preset Luật lệ:\s*Tắt Tu Tiên Chậm Rãi\]/gi;

export function isSlowCultivationDefaultGenre(
  genre?: WorldGenreId | null,
): boolean {
  if (!genre) return false;
  return SLOW_CULTIVATION_DEFAULT_GENRES.has(genre);
}

export function stripSlowCultivationRuleFromText(rules?: string): string {
  if (!rules) return '';
  return rules
    .replace(SLOW_CULTIVATION_TAG_RE, '')
    .replace(SLOW_CULTIVATION_DISABLED_MARKER_RE, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function applySlowCultivationRuleToWorldRules(
  rules: string,
  enabled: boolean,
  genre?: WorldGenreId | null,
): string {
  const clean = stripSlowCultivationRuleFromText(rules);
  if (enabled) {
    return clean
      ? `${clean}\n\n${SLOW_CULTIVATION_RULE_TAG_BLOCK}`
      : SLOW_CULTIVATION_RULE_TAG_BLOCK;
  }
  if (isSlowCultivationDefaultGenre(genre)) {
    return clean
      ? `${clean}\n\n${SLOW_CULTIVATION_DISABLED_MARKER}`
      : SLOW_CULTIVATION_DISABLED_MARKER;
  }
  return clean;
}

export function resolveSlowCultivationEnabled(
  world?: Partial<WorldInfo> | null,
): boolean {
  if (!world) return false;
  if (typeof world.slowCultivation === 'boolean') {
    return world.slowCultivation;
  }
  const rawRules = world.rules || '';
  if (SLOW_CULTIVATION_DISABLED_MARKER_RE.test(rawRules)) {
    SLOW_CULTIVATION_DISABLED_MARKER_RE.lastIndex = 0;
    return false;
  }
  SLOW_CULTIVATION_DISABLED_MARKER_RE.lastIndex = 0;
  if (/<rule_tu_tien_cham_rai>/i.test(rawRules)) {
    return true;
  }
  return isSlowCultivationDefaultGenre(world.genre);
}

export function buildSlowCultivationSystemPromptBlock(): string {
  return [
    '[LUẬT PRESET ƯU TIÊN CAO — TU TIÊN CHẬM RÃI · TĨNH TU (BẮT BUỘC THI HÀNH NGHIÊM NGẶT)]',
    'Preset "Tu Tiên Chậm Rãi · Tĩnh Tu" đang ĐƯỢC BẬT cho thế giới này. Toàn bộ nhịp kể, hành vi NPC, diễn biến tu luyện/luyện đan/luyện khí/du hành/dạo phường thị và kết lượt PHẢI tuân thủ tuyệt đối khối quy tắc sau:',
    SLOW_CULTIVATION_RULE_TAG_BLOCK,
    '- KHÓA THỰC THI: Không tự ý sinh ra cướp đoạt, đệ tử/tán tu khiêu khích vô cớ, tai nạn ép giao chiến hay kịch tính nhân tạo khi nhân vật đang bế quan, tu luyện, khảo cứu công pháp, luyện đan, ngồi linh chu hay dạo phường thị. Trong chính văn tự sự, kết thúc tự nhiên và bình thản — tuyệt đối không ép câu hỏi dẫn dụ ở cuối đoạn văn chính văn (thẻ <lk_choices> phía dưới vẫn xuất bình thường theo định dạng hệ thống).',
  ].join('\n');
}

export interface WorldGenrePreset {
  id: WorldGenreId;
  label: string;
  shortDesc: string;
  usesEraLabel: boolean;
  timeHint: string;
  defaultClock: {
    year: number;
    month: number;
    day: number;
    hour: number;
    minute: number;
    eraLabel: string;
  };
  defaultDramaLevel: DramaLevel;
  placeholders: {
    worldName: string;
    setting: string;
    rules: string;
    atmosphere: string;
    eraLabel: string;
    mcRole: string;
    mcDesc: string;
    openingScenario: string;
  };
  quickIdeas: string[];
  starterTemplate: {
    worldName: string;
    setting: string;
    rules: string;
    atmosphere: string;
    dramaLevel: DramaLevel;
    mc: {
      name: string;
      pronoun: string;
      role: string;
      description: string;
      absentAtStart: boolean;
    };
    npcs: Omit<WorldSetupNpcDraft, 'id'>[];
    openingScenario: string;
  };
}

export const DRAMA_LEVEL_OPTIONS: Array<{
  id: DramaLevel;
  label: string;
  hint: string;
}> = [
  {
    id: 'chill',
    label: 'Nhẹ nhàng',
    hint: 'Tập trung đời sống, đối thoại tự nhiên, ít xung đột gắt',
  },
  {
    id: 'balanced',
    label: 'Cân bằng',
    hint: 'Đan xen tương tác đời thường và các nút thắt cao trào hợp lý',
  },
  {
    id: 'intense',
    label: 'Kịch tính',
    hint: 'Nhịp dồn dập, nhiều bí mật, áp lực và lựa chọn đánh đổi',
  },
];

export const WORLD_GENRE_PRESETS: WorldGenrePreset[] = [
  {
    id: 'different_life',
    label: 'Đời Sống · Cuộc Đời Khác Biệt × Vạn Tượng',
    shortDesc:
      'Mô phỏng cuộc đời hiện thực đa tuyến từ Ấu thơ, THPT, Đại học / Du học, Thạc sĩ đến Công sở, Giải trí, Khởi nghiệp và Trung niên (Nội địa / Hàn Quốc / Quốc tế) — chuyển tiếp giai đoạn tự nhiên, không ép kịch bản.',
    usesEraLabel: true,
    timeHint:
      'Tự do chọn niên đại, quốc gia & thành phố thực tế (VD: 2026 · Hà Nội / Thượng Hải / Seoul / Tokyo); thời gian trôi liên tục theo hành động thực',
    defaultClock: {
      year: 2026,
      month: 9,
      day: 1,
      hour: 8,
      minute: 30,
      eraLabel: 'Năm 2026 · Nhịp sống hiện thực',
    },
    defaultDramaLevel: 'balanced',
    placeholders: {
      worldName: 'VD: Cuộc Đời Khác Biệt × Vạn Tượng · 2026',
      setting:
        'VD: Đời sống xã hội hiện thực khớp niên đại và địa điểm đã chọn — học đường, ký túc xá, du học, công sở, giới giải trí, khởi nghiệp hay nhịp sống thường nhật bình dị tại Nội địa, Hàn Quốc hoặc Quốc tế...',
      rules:
        'VD: Thế giới vận hành thực tế theo quốc gia & niên đại; không ép tuyến tình cảm hay biến cố giả tạo nếu chọn đời bình dị; nhân vật chuyển giai đoạn tự nhiên theo thời gian thực; đồng bộ Hồ Sơ Đời Sống HUD văn bản thuần và <mvu_state>.',
      atmosphere:
        'VD: Tả thực đời sống, tiết chế, gần gũi; tôn trọng lựa chọn cá nhân, nhịp trưởng thành tự nhiên và mối quan hệ phi đối xứng thực tế',
      eraLabel: 'VD: Mùa thu năm 2026 · Giai đoạn trưởng thành',
      mcRole: 'VD: Tân sinh viên / Học sinh THPT / Du học sinh / Nhân viên văn phòng / Nghề tự do',
      mcDesc:
        'VD: Người trẻ bình thường, sinh hoạt gọn gàng, có thói quen đời thường và những trăn trở thực tế theo đúng lứa tuổi và bối cảnh.',
      openingScenario:
        'VD: Sáng thứ Ba đầu thu năm 2026, nắng nhẹ hắt qua khung cửa sổ phòng trọ còn vương mùi cà phê loãng, chuông báo thức vừa tắt trên mặt bàn...',
    },
    quickIdeas: [
      'Bắt đầu ngẫu nhiên một cuộc đời bình thường năm 2026 tại Nội địa',
      'Tân sinh viên đại học năm 2024 tự xoay xở học tập, sinh hoạt và làm thêm',
      'Thực tập sinh giải trí hoặc du học sinh tại Seoul (Hàn Quốc)',
      'Dân công sở 27 tuổi giữa ngã rẽ chuyển việc, khởi nghiệp hay sống chậm',
    ],
    starterTemplate: {
      worldName: 'Cuộc Đời Khác Biệt × Vạn Tượng',
      setting:
        'Xã hội hiện thực khớp đúng quốc gia, thành phố và niên đại đã chọn. Nhân vật chính bước đi tự nhiên qua các giai đoạn cuộc đời — học đường, đại học, du học, thạc sĩ, công sở, giải trí, khởi nghiệp hoặc tuổi trung niên — với tài chính, sức khỏe, thói quen, nhân mạch và biến chuyển thời đại vận hành thực tế.',
      rules:
        'Thế giới không xoay quanh nhân vật chính; không ép biến cố, không ép tuyến tình cảm nếu chọn đời bình dị và không tự quyết thay suy nghĩ hay lựa chọn của người chơi. Thời gian tiến triển liên tục theo hành động thực, cập nhật Hồ Sơ Đời Sống HUD văn bản thuần khớp 1-1 với <mvu_state>.',
      atmosphere:
        'Đời thường tả thực, tiết chế và có chiều sâu sinh hoạt; cho phép cả những ngày bình lặng, lỡ nhịp lẫn bước ngoặt trưởng thành.',
      dramaLevel: 'balanced',
      mc: {
        name: 'Lâm Hạo',
        pronoun: 'Tôi',
        role: 'Tân sinh viên · Đời sống đô thị',
        description:
          '19 tuổi, dáng gọn gàng, ăn mặc giản dị hợp thời tiết, mang theo ba lô cũ và những dự định còn dang dở cho học kỳ mới.',
        absentAtStart: false,
      },
      npcs: [],
      openingScenario:
        '08:30 sáng đầu thu năm 2026, nắng nhạt trải dọc con phố quen trước cổng trường. Người qua lại thưa dần sau giờ cao điểm, hơi gió mát lùa qua vạt áo khi chuông điện thoại trong túi rung nhẹ một nhịp.',
    },
  },
  {
    id: 'tycoon_cashback',
    label: 'Thần Hào · Hệ Thống Hoàn Tiền Cẩu Huyết',
    shortDesc:
      'Sinh viên năm 2 Trung Quốc 2026 · Gia đình khá giả ở quê nhưng đang kẹt tiền · Hệ thống thuần tiền 100% (không y thuật/võ thuật/nghề nghiệp xàm) & kịch bản cẩu huyết sảng khoái.',
    usesEraLabel: true,
    timeHint:
      'Mốc đô thị Trung Quốc hiện đại năm 2026 · Sáng thứ Ba trong phòng ký túc xá đại học',
    defaultClock: {
      year: 2026,
      month: 5,
      day: 12,
      hour: 9,
      minute: 30,
      eraLabel: 'Thứ Ba · Năm 2026 · Đô Thị Trung Quốc',
    },
    defaultDramaLevel: 'balanced',
    placeholders: {
      worldName: 'VD: Thần Hào Đại Học 2026 — Hoàn Tiền Cẩu Huyết',
      setting:
        'VD: Đô thị hiện đại Trung Quốc năm 2026 (Thượng Hải / Hàng Châu / Thâm Quyến / Bắc Kinh / Thành Đô) — giao thoa giữa ký túc xá đại học, WeChat/Douyin/Xiaohongshu và thế giới thượng lưu xa hoa...',
      rules:
        'VD: Hệ thống 100% thuần tiền bạc, tiêu xài, siêu xe, bất động sản & cổ phần; nguồn tiền hợp pháp miễn tra thuế; TUYỆT ĐỐI CẤM y thuật, võ thuật, nấu ăn, lái xe thần sầu hay chạy bàn/khởi nghiệp khổ sai.',
      atmosphere:
        'VD: Đô thị hiện đại nhịp nhanh, sảng khoái, hài hước duyên dáng giữa sinh viên cúp tiết và những cú quẹt thẻ đen chấn động đám đông',
      eraLabel: 'VD: Thứ Ba · Năm 2026 · Thượng Hải',
      mcRole:
        'VD: Nam sinh viên năm 2 đại học trọng điểm · Chủ nhân Hệ Thống Thần Hào Thuần Tiền',
      mcDesc:
        'VD: Nam sinh viên năm 2 chán học hay trốn tiết nằm ký túc xá, kẹt tiền cuối tháng dù nhà ở quê khá giả nhưng bố mẹ quản lý chặt...',
      openingScenario:
        'Sáng thứ Ba tại phòng ký túc xá nam đại học ở Thượng Hải năm 2026. Bạn vừa cúp tiết chuyên ngành, mở WeChat thấy số dư còn đúng 138 tệ...',
    },
    quickIdeas: [
      'Cúp tiết nằm ký túc xá còn 138 tệ thì kích hoạt Hoàn Tiền x2–x10 lần, đi thẳng trung tâm thương mại quẹt thẻ đen',
      'Bị bạn gái cũ và phú nhị đại chê nghèo giữa quán bar VIP, tung Quỹ Giải Ngân Cẩu Huyết vả mặt cả hội trường',
      'Tiêu sạch hạn mức Thẻ Đen Vô Hạn Theo Ngày trong vòng 24h để mở khóa penthouse ven sông và siêu xe giới hạn',
    ],
    starterTemplate: {
      worldName: 'Đô Thị Thần Hào · Hệ Thống Hoàn Tiền Cẩu Huyết',
      setting:
        'Trung Quốc hiện đại năm 2026, lấy tâm điểm là Thượng Hải phồn hoa — giao thoa giữa đời sống đại học (ký túc xá, căng-tin, hội sinh viên, phố ẩm thực, WeChat, Douyin, Xiaohongshu) và thế giới thượng lưu xa hoa (Thang Thần Nhất Phẩm, Ngoại Bến, IFC Lục Gia Chủy, Tân Thiên Địa, Hằng Long Plaza, showroom siêu xe và private club VIP).',
      rules:
        '1. Hệ thống 100% thuần tiền bạc, tiêu xài, siêu xe, bất động sản và cổ phần. TUYỆT ĐỐI CẤM thưởng kỹ năng y thuật, võ thuật, nấu ăn, lái xe thần sầu hay bắt làm nhiệm vụ khởi nghiệp/chạy bàn khổ sai.\n2. Nguồn tiền hoàn toàn hợp pháp qua quỹ đầu tư nước ngoài, miễn tra thuế, không bao giờ khóa thẻ.\n3. Nhịp cẩu huyết giải trí sảng khoái với hiểu lầm thân phận nghèo – giàu, vả mặt trà xanh/phú nhị đại và tuyến hài hước giấu thân phận tỷ phú trước bố mẹ khá giả ở quê.\n4. Mọi NPC Trung Quốc phải có Họ + Tên đầy đủ 2–3 chữ kèm chỉ số Nhan sắc & Hảo cảm/Kinh ngạc.',
      atmosphere:
        'Đô thị hiện đại sảng khoái, nhịp kể cuốn hút, tương phản hài hước giữa sinh viên thích trốn tiết và độ chịu chơi của Thần Hào thuần tiền.',
      dramaLevel: 'balanced',
      mc: {
        name: 'Trần Mặc',
        pronoun: 'Tôi',
        role: 'Nam sinh viên năm 2 đại học trọng điểm · Chủ nhân Hệ Thống Thần Hào Thuần Tiền',
        description:
          'Nam sinh viên năm 2 đại học trọng điểm tại Trung Quốc năm 2026. Chán ngấy việc học hành, suốt ngày trốn tiết nằm ký túc xá và đang cực kỳ kẹt tiền cuối tháng. Gia đình ở quê thực chất thuộc diện khá giả nhưng bố mẹ quản lý chặt, luôn đinh ninh con trai mình ở thành phố chăm chỉ đèn sách nên chỉ gửi sinh hoạt phí vừa đủ ăn học.',
        absentAtStart: false,
      },
      npcs: [],
      openingScenario:
        'Sáng thứ Ba tại phòng ký túc xá nam đại học ở Thượng Hải năm 2026. Bạn vừa cúp tiết chuyên ngành, mở WeChat thấy số dư còn đúng 138 tệ trong khi mẹ ở quê vừa nhắn tin dặn dò "nhớ ăn uống đầy đủ để ôn thi cuối kỳ nhé con". Đúng lúc đó, tiếng thông báo điện tử lạnh lùng vang lên trong đầu: 【Hệ Thống Thần Hào Cẩu Huyết đã kích hoạt!】 kèm thông báo biến động số dư đầu tiên vừa ting ting vào điện thoại.',
    },
  },
  {
    id: 'hong_kong',
    label: 'Giang Hồ Hồng Kông',
    shortDesc:
      'Hồng Kông thập niên 80–90, nghĩa khí anh em, phân chia địa bàn & bến cảng neon',
    usesEraLabel: true,
    timeHint:
      'Gợi ý mốc Hồng Kông thập niên 80–90 (VD: Hồng Kông 1994 · Đêm mưa neon Vượng Giác)',
    defaultClock: {
      year: 1994,
      month: 10,
      day: 18,
      hour: 22,
      minute: 30,
      eraLabel: 'Hồng Kông 1994 · Đêm Neon Cửu Long',
    },
    defaultDramaLevel: 'balanced',
    placeholders: {
      worldName: 'VD: Đêm Neon Cửu Long · Phong Vân Vượng Giác 1994',
      setting:
        'VD: Hồng Kông thập niên 80–90 rực rỡ biển hiệu neon, trà lâu dimsum khuya nghi ngút khói, hộp đêm Đồng La Loan, phố chợ Vượng Giác, bến phà Tiêm Sa Chủy nơi Hồng Hưng, Đông Tinh và Hòa Liên Thắng chia nhau từng tấc địa bàn dưới ánh mắt dè chừng của tổ trọng án O记 và ICAC...',
      rules:
        'VD: Trọng nghĩa khí huynh đệ, tôn trọng quy củ xã đoàn (Tứ Cửu → Thảo Hài → Bạch Chỉ Phiến → Hồng Côn → Phó Sơn Chủ → Long Đầu); mọi chuyện có thể giải quyết trên bàn trà hoặc bàn tiệc trước khi động thủ; tiền bạc HK$, địa bàn, sản nghiệp và sự chú ý của O记 / ICAC đều có nhân quả thực tế; giữ chất điện ảnh TVB / Cổ Hoặc Tử sống động, không máu me u ám cực đoan.',
      atmosphere:
        'VD: Rực rỡ đèn neon, bụi bặm đời thường pha nghĩa khí huynh đệ và kịch tính điện ảnh TVB 80–90',
      eraLabel: 'VD: Hồng Kông 1994 · Mùa thu Cửu Long',
      mcRole: 'VD: Tân binh Tứ Cửu mới gia nhập Hồng Hưng / Đường chủ trẻ Đồng La Loan',
      mcDesc:
        'VD: Mặc áo khoác da đen cũ, đeo đồng hồ thép, nhanh trí, trọng nghĩa khí, giỏi ứng biến trên bàn tiệc lẫn ngoài phố.',
      openingScenario:
        'VD: 22h30 tại trà lâu đêm khuya ở Vượng Giác, hơi nước xửng há cảo quyện khói thuốc mờ ảo, tiếng nhạc Quảng Đông vang lên từ chiếc radio cũ khi đàn anh đẩy chén trà nóng về phía bạn trước giờ đi tiếp quản quán bar mới.',
    },
    quickIdeas: [
      'Tân binh Tứ Cửu mới gia nhập Hồng Hưng ở Vượng Giác',
      'Đường chủ trẻ tiếp quản hộp đêm Đồng La Loan',
      'Trà lâu đêm khuya ở Tiêm Sa Chủy trước giờ đàm phán',
    ],
    starterTemplate: {
      worldName: 'Đêm Neon Cửu Long · Phong Vân Cảng Thơm 1994',
      setting:
        'Hồng Kông năm 1994 — mùa thu ẩm gió biển, hàng nghìn bảng hiệu neon chữ Hoa đỏ rực và xanh lam treo san sát dọc phố Nathan ở Vượng Giác, khu hộp đêm náo nhiệt Đồng La Loan, bến cảng Tiêm Sa Chủy và các quán trà lâu mở thâu đêm ở Du Ma Địa. Dưới lớp vỏ phồn hoa là cuộc phân chia địa bàn giằng co giữa ba đại xã đoàn Hồng Hưng, Đông Tinh và Hòa Liên Thắng, trong khi tổ trọng án O记 (OCTB) và ủy ban chống tham nhũng ICAC luôn rình rập từng bước đi.',
      rules:
        'Thứ bậc xã đoàn rõ ràng từ Tứ Cửu → Thảo Hài → Bạch Chỉ Phiến → Hồng Côn → Phó Sơn Chủ → Long Đầu. Làm ăn dựa trên chữ tín, nghĩa khí anh em, sản nghiệp thực tế (quán bar, hộp đêm, sòng bài, bãi xe, trà lâu) và dòng tiền HK$. Tránh bạo lực máu me u ám cực đoan — ưu tiên nhịp sống bụi bặm đời thường (ăn đêm trà lâu, lái xe độ dạo phố, tiệc mừng anh em) đan xen đấu trí bàn tiệc và va chạm địa bàn chuẩn chất phim TVB / Cổ Hoặc Tử thập niên 80–90.',
      atmosphere:
        'Điện ảnh Hồng Kông 80–90, đèn neon ướt mưa, nghĩa khí huynh đệ ấm nóng pha kịch tính tranh đoạt địa bàn.',
      dramaLevel: 'balanced',
      mc: {
        name: 'Trần Gia Hào',
        pronoun: 'Tôi',
        role: 'Tân binh Tứ Cửu · Chi nhánh Vượng Giác (Hồng Hưng)',
        description:
          'Thanh niên 23 tuổi nhanh nhẹn, mặc sơ mi hoa mở cổ khoác ngoài chiếc áo gió đen, ăn nói khéo léo nhưng đụng chuyện anh em thì không lùi bước; biết nhìn người, giỏi xoay xở ngoài phố và giữ đầu lạnh khi đàm phán.',
        absentAtStart: false,
      },
      npcs: [
        {
          name: 'Anh Bảy (Lục Chấn Bang)',
          role: 'Hồng Côn · Đường chủ Vượng Giác (Hồng Hưng)',
          personality:
            'Bề ngoài xởi lởi thích ăn dimsum khuya và pha trà Phổ Nhĩ, nhưng mắt sắc như dao, cực trọng chữ tín và sẵn sàng chống lưng cho đàn em biết điều.',
          appearance:
            'U40 phong trần, áo sơ mi lụa tối màu, cổ tay đeo đồng hồ Rolex thép, nụ cười nửa hiền nửa giang hồ.',
          initialLocation: 'Trà lâu Kim Long · Vượng Giác',
          initialMood: 'Điềm tĩnh',
        },
        {
          name: 'A Kiệt (Lương Vĩ Kiệt)',
          role: 'Huynh đệ đồng môn · Tay lái xe độ ở Du Ma Địa',
          personality:
            'Nhiệt tình, nói nhiều, mê xe độ và nhạc Beyond, sẵn sàng phóng xe tới ứng cứu anh em bất kể nửa đêm.',
          appearance:
            'Tóc vuốt keo kiểu 90s, áo thun trắng khoác áo bò bạc màu, luôn giắt bật lửa Zippo và chùm chìa khóa xe bên hông.',
          initialLocation: 'Cửa trà lâu Kim Long · Vượng Giác',
          initialMood: 'Hào hứng',
        },
        {
          name: 'Chị Mười Ba (Thẩm Lệ Quỳnh)',
          role: 'Bà chủ hộp đêm Phượng Hoàng · Đồng La Loan',
          personality:
            'Sắc sảo, duyên dáng, giỏi giao tiếp giữa hai bờ hắc bạch, là cầu nối tin tức đắt giá từ Vượng Giác sang đảo Hồng Kông.',
          appearance:
            'Đầm lụa đỏ rượu ôm dáng, tóc uốn xoăn sóng cổ điển thập niên 90, giọng nói trầm ấm đầy khí chất.',
          initialLocation: 'Hộp đêm Phượng Hoàng · Đồng La Loan',
          initialMood: 'Sắc sảo',
        },
      ],
      openingScenario:
        '22 giờ 30 phút tối thứ Sáu tại trà lâu Kim Long ở Vượng Giác. Ngoài cửa kính lấm tấm mưa thu, ánh đèn neon xanh đỏ hắt lên mặt đường nhựa ướt bóng và hàng xe taxi đỏ chạy vụt qua. Bên bàn tròn góc trong, hơi nóng từ mấy xửng xíu mại, chân gà tàu xì quyện cùng tiếng nhạc Quảng Đông rè nhẹ từ loa treo tường. Anh Bảy thong thả rót trà Phổ Nhĩ vào chén sứ, đẩy tờ chìa khóa bãi xe đêm và phong bì HK$ 50,000 qua mặt bàn: "Tối nay tụi Đông Tinh hẹn nói chuyện ở cuối phố Nathan, nhưng trước hết cậu dẫn A Kiệt ra tiếp quản bãi xe mới ở ngã tư. Làm cho gọn, đừng để mấy anh O记 có cớ ghé hỏi thăm."',
    },
  },
  {
    id: 'esports',
    label: 'Esports · Toàn Chức',
    shortDesc:
      'LoL Esports 2026: Tuyển thủ chuyên nghiệp hoặc Head Coach · LCK, LPL, LEC, LCP/VCS & Fearless Draft',
    usesEraLabel: true,
    timeHint:
      'Gợi ý mốc mùa giải LoL Esports 2026 (VD: LCK 2026 · Playoff BO5 Fearless Draft)',
    defaultClock: {
      year: 2026,
      month: 4,
      day: 18,
      hour: 18,
      minute: 30,
      eraLabel: 'LoL Esports 2026 · Fearless Draft Playoff',
    },
    defaultDramaLevel: 'intense',
    placeholders: {
      worldName: 'VD: LoL Esports 2026 · Hành Trình Chinh Phục Summoner’s Cup',
      setting:
        'VD: Mùa giải Liên Minh Huyền Thoại Chuyên Nghiệp 2026 (LCK, LPL, LEC, LCP/VCS, LCS, CBLOL) với 3 giải quốc tế First Stand · MSI 2026 (HLE vô địch tại Hàn Quốc) · CKTG 2026 (BLG đăng quang tại New York), luật cấm chọn Fearless Draft BO3/BO5 và guồng quay Scrim 12–14h/ngày...',
      rules:
        'VD: Hỗ trợ cả 2 vai trò Tuyển thủ hoặc Huấn Luyện Viên Trưởng (Head Coach). Áp dụng luật Fearless Draft (tướng đã chọn ở ván trước bị khóa vĩnh viễn), 5 chỉ số thực chiến (Mechanics · Macro · Champion Pool · Mental · Synergy), phòng Ban/Pick 3 phút trên sân khấu, chuyển nhượng Off-Season và dư luận FMKorea / Hupu / Reddit.',
      atmosphere:
        'VD: Chân thực, kịch tính sân khấu LoL Park / LPL Arena, sắc bén đấu trí Ban/Pick Fearless Draft và áp lực truyền thông chuyên nghiệp',
      eraLabel: 'VD: LCK Mùa Xuân 2026 · Playoff BO5 (Fearless Draft)',
      mcRole: 'VD: Tuyển thủ Đường Giữa dự bị / Head Coach (HLV Trưởng) / Tân binh Thách Đấu Hàn',
      mcDesc:
        'VD: Tuyển thủ 19 tuổi bể tướng rộng (Azir, Orianna, Ahri, Sylas) hoặc Head Coach sắc bén cầm tablet đọc vị Ban/Pick Fearless Draft và quản lý đội hình 5 người.',
      openingScenario:
        'VD: Hậu trường LoL Park Seoul, tỷ số BO5 Fearless Draft đang hòa 2–2 và nhạc nền "Silver Scrapes" vừa vang lên. 40 vị tướng đã bị khóa ở 4 ván trước — chỉ còn 3 phút Ban/Pick cho ván 5 quyết định...',
    },
    quickIdeas: [
      'Head Coach dẫn dắt đội tuyển LCK/LPL chinh phục Fearless Draft BO5',
      'HLV trưởng tái thiết đội hình trẻ LCP/VCS vươn ra CKTG 2026',
      'Tuyển thủ dự bị lật kèo ván 5 Fearless Draft (Silver Scrapes)',
      'Tân binh leo Top 1 Thách Đấu Hàn lọt mắt xanh T1, Gen.G hoặc BLG',
    ],
    starterTemplate: {
      worldName: 'LoL Esports 2026 · Đại Chiến Fearless Draft',
      setting:
        'Mùa giải Liên Minh Huyền Thoại Chuyên Nghiệp 2026 đang bước vào giai đoạn Playoff BO5 áp dụng thể thức Fearless Draft khốc liệt. Tại nhà thi đấu LoL Park (Seoul), không khí đang sôi sục trước loạt trận quyết định tấm vé bước tới sân khấu quốc tế (First Stand / MSI 2026 / CKTG 2026). Bên ngoài là hàng nghìn cổ động viên, dàn bình luận viên phân tích chuyên sâu cùng làn sóng bàn tán nóng rực trên FMKorea, Hupu và Reddit.',
      rules:
        'Thi đấu 5v5 chuẩn LoL Esports 2026 (không yếu tố hư cấu): Phòng Ban/Pick 3 phút trên sân khấu tuân thủ luật Fearless Draft (tướng đã chọn ở các ván trước bị khóa vĩnh viễn); 3 nhịp cao trào trong trận (Đi đường & Sâu Hư Không/Sứ Giả -> Giao tranh Rồng -> Baron/Rồng Ngàn Tuổi). Kết quả dựa trên 5 chỉ số (Mechanics · Macro · Champion Pool · Mental · Synergy), kết hợp đời sống Scrims, VOD Review, chuyển nhượng Off-Season và áp lực truyền thông.',
      atmosphere:
        'Chuyên nghiệp, căng như dây đàn trong buồng thi đấu cách âm, đấu trí Ban/Pick sắc lẹm và nhiệt huyết sân khấu LoL Esports thực thụ.',
      dramaLevel: 'intense',
      mc: {
        name: 'Minh Khang (ID: Kairo)',
        pronoun: 'Tôi',
        role: 'Tuyển thủ Đường Giữa (Mid) · Tân binh trẻ vừa đôn lên đội hình chính',
        description:
          'Tuyển thủ 19 tuổi vừa giữ Top 1 Thách Đấu máy chủ Hàn với bể tướng rộng đáp ứng Fearless Draft (Azir, Orianna, Ahri, Sylas, Yone). Khả năng đi đường micro chắc tay, đảo đường nhịp nhàng cùng Đi Rừng và giữ tâm lý lạnh băng trong các ván 5 Silver Scrapes.',
        absentAtStart: false,
      },
      npcs: [
        {
          name: 'HLV Park Jin-woo (Head Coach Jin)',
          role: 'Huấn luyện viên trưởng · Chỉ đạo Ban/Pick Fearless Draft',
          personality:
            'Sắc sảo, thực dụng và am hiểu sâu bể tướng meta 2026, sẵn sàng tung bài dị ván 5 khi đối thủ cạn lựa chọn.',
          appearance:
            'Vest tối màu lịch lãm, tay cầm máy tính bảng ghi chi chít biểu đồ bể tướng Fearless Draft và kèo đi đường.',
          initialLocation: 'Phòng chờ hậu trường · Nhà thi đấu LoL Park',
          initialMood: 'Tập trung cao độ',
        },
        {
          name: 'Đội trưởng Đi Rừng (ID: Vortex)',
          role: 'Đi Rừng (Jungle) · Call chính giai đoạn giữa trận',
          personality:
            'Kỳ cựu điềm tĩnh, giỏi kiểm soát Sâu Hư Không và căn Trừng Phạt 50-50, luôn bảo vệ tinh thần đàn em trước áp lực truyền thông.',
          appearance:
            'Áo khoác đồng phục đội tuyển, tay cầm túi sưởi giữ ấm khớp ngón tay trước giờ lên sân khấu.',
          initialLocation: 'Phòng chờ hậu trường · Nhà thi đấu LoL Park',
          initialMood: 'Quyết tâm',
        },
        {
          name: 'Chovy (Jeong Ji-hoon)',
          role: 'Đường Giữa siêu sao · Gen.G Esports (Đối thủ trực diện)',
          personality:
            'Điềm đạm, kỷ luật tuyệt đối trong từng chỉ số lính và góc đứng giao tranh, áp lực đi đường thuộc hàng bậc nhất LCK 2026.',
          appearance:
            'Đồng phục đen–vàng kim Gen.G, đeo kính gọng mảnh, phong thái bình thản đầy uy áp trên sân khấu.',
          initialLocation: 'Khu vực thi đấu Đội Đỏ · Sân khấu LoL Park',
          initialMood: 'Tự tin',
        },
      ],
      openingScenario:
        '18 giờ 30 phút tại hậu trường nhà thi đấu LoL Park. Màn hình phát sóng trực tiếp vừa bật giai điệu huyền thoại "Silver Scrapes" — tỷ số loạt BO5 Fearless Draft đang hòa 2–2. Sau 4 ván đấu nghẹt thở, đã có 40 vị tướng bị khóa vĩnh viễn khỏi bể chọn, khiến cả hai ban huấn luyện phải tính toán đến từng quân bài dự phòng cuối cùng. HLV trưởng khép máy tính bảng lại, nhìn thẳng vào bạn giữa tiếng hò reo dội qua lớp cửa cách âm: "Ván 5 quyết định bên Đội Xanh. Bọn họ chắc chắn sẽ nhắm cấm Azir và Orianna của cậu — chuẩn bị tinh thần bước ra sân khấu cho 3 phút Ban/Pick đi."',
    },
  },
  {
    id: 'hunter_jujutsu',
    label: 'Thợ Săn · Chú Thuật',
    shortDesc:
      'Chú Ảnh Hồi Hưởng v3.5: 6 chỉ số ASV, Cân Bằng Nhân Quả, 25 nhân vật nguyên tác & Lãnh Địa',
    usesEraLabel: true,
    timeHint:
      'Gợi ý mốc thời gian Chú Thuật Giới (VD: 2018.06.15 18:30 · Cao Chuyên Tokyo / Shinjuku)',
    defaultClock: {
      year: 2018,
      month: 6,
      day: 15,
      hour: 18,
      minute: 30,
      eraLabel: 'Bản Chính 2018 · Khởi Nguyên Chú Thai',
    },
    defaultDramaLevel: 'intense',
    placeholders: {
      worldName: 'VD: Chú Ảnh Hồi Hưởng · Hồ Sơ Chú Thuật Giới 2018',
      setting:
        'VD: Nhật Bản hiện đại nơi mặt nổi là phố thị phồn hoa với tàu điện, quán ramen, trường học; còn sau lớp Màn Chắn đen là Chú Thuật Giới tàn khốc với Cao Chuyên Tokyo & Kyoto, Ngự Tam Gia, Tổng Giám Bộ, Chợ Đen Nguyền Rủa Sư và những Đặc Cấp Chú Linh có trí tuệ...',
      rules:
        'VD: Phân cấp chuẩn Cấp 4 → Cấp 3 → Chuẩn Cấp 2 → Cấp 2 → Chuẩn Cấp 1 → Cấp 1 → Đặc Biệt Cấp 1 → Đặc Cấp; chiến đấu khách quan dựa trên 6 chỉ số ASV, Cân Bằng Nhân Quả, Khế Ước Ràng Buộc, 4 Bí Kỹ Kháng Lãnh Địa, Phản Chuyển Thuật Thức, Hắc Thiểm và Hiệu Ứng Cánh Bướm 4 màn.',
      atmosphere:
        'VD: Đối lập sắc lạnh giữa đời sống đô thị Nhật Bản thường nhật và những trận đấu trí chú thuật sinh tử sau lớp Màn Chắn',
      eraLabel: 'VD: 2018.06.15 18:30 · Cao Chuyên Tokyo',
      mcRole: 'VD: Chú Thuật Sư Cấp 2 · Cao Chuyên Tokyo / Thuật Sư Tự Do / Nguyền Rủa Sư',
      mcDesc:
        'VD: Đồng phục Cao Chuyên đen cài khuy xoắn, đeo chú cụ bên hông, sở hữu Sinh Đắc Thuật Thức có ràng buộc nhân quả chặt chẽ.',
      openingScenario:
        'VD: Tháng 6 năm 2018, một tuần sau khi Hổ Trượng Du Nhân nuốt ngón tay Lưỡng Diện Túc Na. Chuông điện thoại từ Phụ Trợ Giám Đốc reo vang giữa ga Shinjuku với một ủy thác Cửa Sổ bất thường.',
    },
    quickIdeas: [
      '2018 Bản chính: Học viên Cao Chuyên Tokyo nhận ủy thác Cửa Sổ sau sự kiện ngón tay Túc Na',
      '2006 Hoài Ngọc: Tham gia hộ vệ Tinh Tương Thể trước khi Phục Hắc Thậm Nhĩ phục kích',
      '2018.10 Đêm trước Shibuya: Thuật sư Cấp 1 điều tra tàn uế bất thường dưới tầng hầm B5F',
    ],
    starterTemplate: {
      worldName: 'Chú Ảnh Hồi Hưởng · Chú Thuật Giới 2018',
      setting:
        'Nhật Bản tháng 6 năm 2018 — mặt nổi vẫn là đô thị hiện đại nhộn nhịp với chuyến tàu tuyến Yamanote và ánh đèn Shinjuku, nhưng sau lớp Màn Chắn đen, Chú Thuật Giới đang bước vào thời kỳ biến động dữ dội sau khi Hổ Trượng Du Nhân nuốt ngón tay Đặc Cấp Chú Vật của Lưỡng Diện Túc Na. Cao Chuyên Tokyo, Cao Chuyên Kyoto, Ngự Tam Gia, Tổng Giám Bộ bảo thủ cùng phe Quyến Tác và các Đặc Cấp Chú Linh đều vận hành theo toan tính độc lập riêng.',
      rules:
        'Tuân thủ nghiêm ngặt thang cấp bậc Cấp 4 → Đặc Cấp, bộ 6 chỉ số ASV, luật Cân Bằng Nhân Quả (mọi thuật thức mạnh đều có ràng buộc trả giá công bằng), quy tắc Chết Hóa Nguyền, 4 Bí Kỹ Kháng Lãnh Địa, Xung Đột Lãnh Địa, Phản Chuyển Thuật Thức, Hắc Thiểm và hệ thống Hiệu Ứng Cánh Bướm / Độ cải biên nguyên tác 4 bậc.',
      atmosphere:
        'Đô thị hiện đại Nhật Bản sắc lạnh, thực tế, tôn trọng đấu trí thuật thức, chiều sâu tâm lý MBTI và hậu quả nhân quả không khoan nhượng.',
      dramaLevel: 'intense',
      mc: {
        name: 'Lâm Hạc',
        pronoun: 'Tôi',
        role: 'Chú Thuật Sư Cấp 2 · Cao Chuyên Tokyo',
        description:
          'Thanh niên 17 tuổi khoác đồng phục đen Cao Chuyên, tác phong điềm tĩnh và cẩn trọng trong việc đọc tàn uế; sở hữu Sinh Đắc Thuật Thức Tàn Hưởng Kính Ấn kèm ràng buộc chạm tay và giới hạn số ấn.',
        absentAtStart: false,
      },
      npcs: [
        {
          name: 'Ngũ Điều Ngộ',
          role: 'Chú Thuật Sư Đặc Cấp · Giáo viên Năm nhất Cao Chuyên Tokyo',
          personality:
            'Bề ngoài cợt nhả, thích đồ ngọt và coi thường Tổng Giám Bộ, nhưng cực kỳ tỉnh táo khi nắm cục diện và nuôi dưỡng lứa thuật sư mới.',
          appearance:
            'Tóc trắng dựng, đeo băng che mắt màu đen, dáng cao gầy mặc đồng phục sẫm màu.',
          initialLocation: 'Sân tập Cao Chuyên Tokyo',
          initialMood: 'Thảnh thơi',
        },
        {
          name: 'Phục Hắc Huệ',
          role: 'Chú Thuật Sư Cấp 2 · Học viên Năm nhất Cao Chuyên Tokyo',
          personality:
            'Điềm đạm, thực tế, suy xét tình huống chặt chẽ và bảo vệ người xứng đáng theo chuẩn mực lương tâm riêng.',
          appearance:
            'Tóc đen nhọn góc cạnh, ánh mắt xanh thẫm bình tĩnh, đồng phục Cao Chuyên gọn gàng.',
          initialLocation: 'Hành lang Ký túc xá Cao Chuyên Tokyo',
          initialMood: 'Trầm tĩnh',
        },
        {
          name: 'Thất Hải Kiến Nhân',
          role: 'Chú Thuật Sư Cấp 1 · Cựu nhân viên tài chính',
          personality:
            'Nguyên tắc, ghét tăng ca, lời nói khô khan nhưng luôn đứng chắn ở tuyến đầu bảo vệ thế hệ trẻ.',
          appearance:
            'Âu phục chỉnh tề, kính không gọng màu xanh rêu, bên hông giắt thanh đoản đao bọc vải chấm bi.',
          initialLocation: 'Ga Shinjuku · Cửa Tây',
          initialMood: 'Nghiêm túc',
        },
      ],
      openingScenario:
        '18 giờ 30 phút ngày 15 tháng 6 năm 2018. Cơn mưa rào đầu hạ vừa tạnh, hơi ẩm bốc lên từ mặt đường nhựa quanh nhà ga Shinjuku. Một tuần kể từ vụ Hổ Trượng Du Nhân nuốt ngón tay Lưỡng Diện Túc Na, mật độ tàn uế tại các khu dân cư cũ bất ngờ tăng vọt. Điện thoại công vụ trong túi áo đồng phục rung lên — Phụ Trợ Giám Đốc Y Địa Tri Khiết Chính vừa chuyển tới một phiếu ủy thác khẩn từ "Cửa Sổ": một dãy phòng khám tư nhân bỏ hoang gần ga vừa ghi nhận dấu vết chú linh cấp 2 có biểu hiện tụ kết giới bất thường.',
    },
  },
  {
    id: 'court_intrigue',
    label: 'Quyền Mưu · Cung Đấu',
    shortDesc:
      'Tranh đấu hậu trạch, chốn quan trường, thương chiến gia tộc & mưu lược triều đình',
    usesEraLabel: true,
    timeHint:
      'Gợi ý Niên hiệu, tiết khí & giờ canh cổ đại để đồng bộ lịch triều hội, yến tiệc và mùa thu tô sản nghiệp',
    defaultClock: {
      year: 1068,
      month: 9,
      day: 18,
      hour: 19,
      minute: 30,
      eraLabel: 'Năm Vĩnh Hòa thứ 9 · Tiết Thu Phân · Giờ Tuất',
    },
    defaultDramaLevel: 'balanced',
    placeholders: {
      worldName: 'VD: Phủ Định Quốc Công — Sóng Ngầm Kinh Thành',
      setting:
        'VD: Kinh thành phồn hoa giữa triều đại thái bình bề ngoài nhưng sóng ngầm cuộn chảy nơi hậu trạch thế gia, lục cung thâm sâu và bàn cờ tranh trữ triều đình...',
      rules:
        'VD: Tôn ti đích – thứ, phẩm hàm quan trường – hậu cung và lễ giáo gia tộc vô cùng nghiêm ngặt; thắng bại nằm ở mưu lược, chứng cứ, quản lý gia sản/của hồi môn, lòng người và sự cân bằng phe phái chứ không dùng võ công đánh đấm.',
      atmosphere:
        'VD: Cổ phong nhã nhặn, thâm trầm sâu lắng, hương trầm lặng lẽ giữa ánh đèn lồng hành lang sâu',
      eraLabel: 'VD: Năm Vĩnh Hòa thứ 9 · Tiết Thu Phân · Đêm Yến Tiệc',
      mcRole:
        'VD: Thứ nữ/Thứ tử phủ Quốc Công / Phi tần mới nhập cung / Mưu sĩ trẻ Đông Cung',
      mcDesc:
        'VD: Phong thái ôn hòa điềm đạm, ăn mặc thanh nhã đúng quy củ, lời nói kín kẽ chừng mực nhưng mắt nhìn thấu sổ sách và tâm tư người đối diện.',
      openingScenario:
        'VD: Giờ Tuất đêm Thu Phân, trước thềm thọ yến Lão Thái Quân ba ngày, quyển sổ chi tiêu điền trang Giang Nam bị sai lệch bất ngờ được đưa thẳng tới án thư của bạn...',
    },
    quickIdeas: [
      'Thứ nữ/Thứ tử phủ Quốc Công tự lập mưu sinh giữa sóng gió nội trạch',
      'Vị phi tần mới nhập cung từng bước giữ mình nơi hậu cung',
      'Mưu sĩ trẻ bước vào bàn cờ tranh đoạt ngôi vị Đông Cung',
    ],
    starterTemplate: {
      worldName: 'Phủ Định Quốc Công — Trùng Điệp Nội Trạch',
      setting:
        'Kinh thành Trường Ninh thời Vĩnh Hòa phồn hoa thanh nhã, nơi các thế gia huân quý, hậu cung thâm sâu và sáu bộ triều đình đan cài lợi ích bằng hôn nhân, điền trang và cửa hiệu tơ lụa. Phủ Định Quốc Công ngoài mặt lễ nghi mẫu mực, bên trong lại ngầm chia rẽ giữa Chính viện của Đích Mẫu, các phòng thứ xuất và những mắt xích nối thẳng vào bàn cờ Đông Cung.',
      rules:
        'Cốt truyện xoay quanh lễ nghi, tâm cơ, lời nói ẩn ý, quản lý của hồi môn/ngân phiếu/ruộng đất/cửa hiệu và bố cục mưu lược nhiều bước chuẩn Minh Lan Truyện / Lang Gia Bảng. Không dùng võ công siêu nhiên hay đánh đấm phô trương; mọi nước cờ đều cần giữ thể diện, chứng cứ xác thực và mạng lưới tâm phúc kín đáo.',
      atmosphere:
        'Cổ phong nhã nhặn, thâm trầm, tinh tế — tiếng quân cờ chạm khay gỗ, mùi trà Long Tỉnh và sóng ngầm sau từng nụ cười ôn hòa',
      dramaLevel: 'balanced',
      mc: {
        name: 'Thẩm Thanh Hòa',
        pronoun: 'ta',
        role: 'Thứ nữ phủ Định Quốc Công vừa được Lão Thái Quân giao tạm giữ sổ sách viện Tây',
        description:
          '18 tuổi, khoác áo lụa xanh ngọc nhạt thêu cành lan mảnh, tính tình điềm đạm biết ẩn nhẫn, tinh thông sổ sách bàn tính, lễ nghi chuẩn mực và giỏi đọc vị ẩn ý sau lời người khác.',
        absentAtStart: false,
      },
      npcs: [
        {
          name: 'Trịnh Thị (Quốc Công Phu Nhân)',
          role: 'Đích Mẫu · Chủ mẫu chưởng quản nội vụ phủ Định Quốc Công',
          personality:
            'Bề ngoài đoan trang rộng lượng, thực chất tính toán sâu sắc, rất coi trọng thể diện chính thất và lợi ích của đích tử.',
          appearance:
            'Áo gấm đỏ thẫm thêu hoa mẫu đơn chỉ vàng, cài trâm ngọc phỉ thúy, ánh mắt sắc lạnh khi khẽ nhấp trà.',
          initialLocation: 'Chính sảnh Tùng Hạc Đường',
          initialMood: 'Điềm tĩnh',
        },
        {
          name: 'Thẩm Minh Huy',
          role: 'Đích trưởng tử · Hàn Lâm Viện Biên Tu',
          personality:
            'Nho nhã, cẩn trọng, có chí tiến thủ nơi quan trường nhưng không muốn nội trạch sinh loạn làm ảnh hưởng thanh danh phủ.',
          appearance:
            'Trường bào lam sẫm cổ đứng, cầm quạt xếp đề thơ, cử chỉ khoan thai đúng mực.',
          initialLocation: 'Thư phòng Thanh Phong',
          initialMood: 'Trầm ngâm',
        },
        {
          name: 'Tô Ma Ma',
          role: 'Quản sự lão luyện bên cạnh Lão Thái Quân',
          personality:
            'Khôn khéo, kín miệng, hiểu rõ từng góc khuất trong phủ suốt ba mươi năm qua và âm thầm nâng đỡ người biết điều.',
          appearance:
            'Áo vải lụa nâu sẫm gọn gàng, tóc búi tròn cài trâm bạc mộc, giọng nói nhỏ nhẹ nhưng đầy sức nặng.',
          initialLocation: 'Thọ Khang Viện',
          initialMood: 'Chừng mực',
        },
        {
          name: 'Tiểu Đào',
          role: 'Nha hoàn thân cận · Tâm phúc của nhân vật chính',
          personality:
            'Trung thành tuyệt đối, lanh lợi nhớ dai, thạo nghe ngóng tin tức từ phòng bếp và các tiểu viện.',
          appearance:
            'Áo ngắn xanh cốm gọn gàng, tóc vấn hai búi nhỏ, luôn mang theo sổ ghi chép nhỏ bên mình.',
          initialLocation: 'Trúc Lâm Tiểu Viện',
          initialMood: 'Cảnh giác',
        },
      ],
      openingScenario:
        'Giờ Tuất đêm Thu Phân năm Vĩnh Hòa thứ 9, sương lạnh bắt đầu đọng trên hàng trúc ngoài Trúc Lâm Tiểu Viện. Chỉ còn ba ngày nữa là thọ yến lục tuần của Lão Thái Quân với khách khứa từ cả phủ Thái Sư lẫn người của Đông Cung tới dự, vậy mà hai quyển sổ thu tô điền trang Giang Nam vừa chuyển về lại hụt mất đúng sáu trăm lạng bạc — trùng khớp một cách kỳ lạ với thời điểm Chính viện vừa mở lời giao việc kiểm kê cho bạn. Tiểu Đào khẽ khép cánh cửa gỗ chạm hoa, đặt tách trà nóng xuống án thư rồi hạ giọng báo: "Tiểu thư, vừa rồi ma ma bên Chính viện lại ghé ngang phòng sổ sách hỏi thăm, còn nghe phong thanh Tiệm Tơ Lụa Phía Nam của di nương năm xưa cũng đang có người ngoài hỏi mua lại khế ước."',
    },
  },
  {
    id: 'dong_kinh',
    label: 'Lịch Sử · Đông Kinh Mộng Hoa Lục',
    shortDesc:
      'Mô phỏng đời sống thị thành phồn hoa phủ Khai Phong năm Tuyên Hòa thứ sáu (1124) triều Bắc Tống — dạo phố Mã Hành, chợ đêm Châu Kiều, rạp ngõ câu lan, hội hồ Kim Minh, buôn bán lập nghiệp và giao du cùng Yến Nhi, Mạnh Nguyên Lão.',
    usesEraLabel: true,
    timeHint:
      'Mốc lịch sử Bắc Tống năm Tuyên Hòa thứ sáu (1124) — ngày 15 tháng Hai, Canh năm',
    defaultClock: {
      year: 1124,
      month: 2,
      day: 15,
      hour: 5,
      minute: 0,
      eraLabel: 'Năm Tuyên Hòa thứ sáu · Canh năm',
    },
    defaultDramaLevel: 'balanced',
    placeholders: {
      worldName: 'Đông Kinh Mộng Hoa Lục — Biện Kinh Năm Tuyên Hòa Thứ Sáu',
      setting:
        'Phủ Khai Phong (Đông Kinh / Biện Kinh) năm Tuyên Hòa thứ sáu (1124) triều Bắc Tống: ba vòng thành ngoại – nội – hoàng cung, sông Biện xuôi ngược thuyền lương, phố Mã Hành, chợ đêm Châu Kiều, chợ phiên chùa Đại Tương Quốc, rạp ngõ câu lan và hội xuân hồ Kim Minh.',
      rules:
        'Tuân thủ nghiêm ngặt khảo chứng lịch sử Bắc Tống năm 1124 (chưa xảy ra biến cố Tĩnh Khang); chuẩn xưng hô thời Tống (quan nhân, nương tử, khách quan, bác sĩ, tiểu ất, Quan gia), đơn vị tiền văn/quán/mạch/lượng và đồng bộ Sổ Hành Tung 7 nhóm biến sau mỗi lượt.',
      atmosphere:
        'Cổ phong thị thành Bắc Tống sống động, gần gũi giàu ngũ quan — sương sớm cầu Kim Lương, tiếng rao hàng, khói bếp quán trà và nhịp sống Biện Kinh phồn hoa',
      eraLabel: 'Năm Tuyên Hòa thứ sáu · Ngày 15 tháng Hai · Canh năm',
      mcRole: 'Khách trú cầu Kim Lương · Chủ hộ sân nhỏ mạn tây châu thành',
      mcDesc:
        'Sở hữu một căn nhà nhỏ có sân vườn phía tây cầu Kim Lương, túi tiền có 2.400 văn và chút vốn liếng điền sản nhỏ, tự do dạo phố thị, buôn bán, kết giao hoặc thưởng ngoạn phong hoa Biện Kinh.',
      openingScenario:
        'Canh năm ngày 15 tháng Hai năm Tuyên Hòa thứ sáu tại ngõ nhỏ phía tây cầu Kim Lương — sương sớm còn giăng trên mặt sông Biện, Yến Nhi bưng bát trà nóng đứng nép ngoài ngưỡng cửa khẽ hỏi: "Hôm nay quan nhân có định ra ngoài không ạ?"',
    },
    quickIdeas: [
      'Khách trú cầu Kim Lương dạo chợ phiên chùa Đại Tương Quốc và phố Mã Hành',
      'Gặp Mạnh Nguyên Lão nghe chuyện rạp Tây Oa, rồi ghé chợ đêm Châu Kiều thưởng thức ẩm thực Tống',
      'Mở quán trà hoặc buôn hàng lụa gốm nơi bến sông Biện, gây dựng danh tiếng khắp phủ Khai Phong',
    ],
    starterTemplate: {
      worldName: 'Đông Kinh Mộng Hoa Lục',
      setting:
        'Kinh thành Đông Kinh (phủ Khai Phong · Biện Kinh) năm Tuyên Hòa thứ sáu (1124) triều Bắc Tống — thời kỳ phồn hoa bậc nhất trước khi sương gió biên cương ập tới. Từ gian nhà nhỏ có sân phía tây cầu Kim Lương, bước chân ra ngõ là tiếng mõ báo sáng của nhà chùa, ấm đồng bán trà của Phùng Tam, đường lớn Lương Môn, chợ đêm Châu Kiều thâu đêm suốt sáng, chợ phiên vạn dân chùa Đại Tương Quốc, lầu rượu Phan Lâu – Phong Lạc, rạp ngõ câu lan phố Mã Hành và hội xuân hồ Kim Minh – vườn Quỳnh Lâm.',
      rules:
        'Mô phỏng chân thực đời sống thị thành Bắc Tống năm 1124 theo khảo chứng lịch sử Đông Kinh Mộng Hoa Lục. Ngôi kể thứ ba khách quan, không thay người chơi hành động hay suy nghĩ; luôn mở đầu lượt bằng 【Năm Tuyên Hòa thứ X, ngày X tháng X, Giờ/Canh...】. Dùng đúng từ vựng & xưng hô thời Tống (quan nhân, nương tử, khách quan, lão trượng, bác sĩ, tiểu ất, Quan gia, nội thị; tiền văn/quán/mạch/lượng), tuyệt đối cấm từ ngữ hiện đại/hậu thế và cấm tiên tri biến cố Tĩnh Khang. Mọi diễn biến tiền nong, hành tung, thiện cảm (Yến Nhi, Mạnh Nguyên Lão, người mới gặp), danh tiếng 6 thế lực và thế sự đều đồng bộ trực tiếp vào Sổ Hành Tung.',
      atmosphere:
        'Giấy tuyên chỉ cổ phong, mực tàu mộc mạc, hơi ấm chén trà sớm và muôn thanh âm phồn hoa của kinh kỳ Biện Kinh năm Tuyên Hòa thứ sáu',
      dramaLevel: 'balanced',
      mc: {
        name: 'Khách trú cầu Kim Lương',
        pronoun: 'ta',
        role: 'Chủ hộ gian nhà nhỏ phía tây cầu Kim Lương · Dân kinh kỳ Biện Kinh',
        description:
          'Có một căn nhà nhỏ có sân vườn ở lối ngõ hẹp phía tây cầu Kim Lương, mạn tây châu thành, nắm chút vốn liếng đất đai nhỏ và 2.400 văn tiền mặt; tự do dạo chơi, giao du, buôn bán hoặc khám phá mọi ngóc ngách Biện Kinh.',
        absentAtStart: false,
      },
      npcs: [
        {
          name: 'Yến Nhi',
          role: 'Người hầu gái trong nhà (17 tuổi)',
          personality:
            'Nhanh nhẹn, chu đáo, tinh ý nắm rõ thói quen sinh hoạt của chủ nhà, nói năng nhỏ nhẹ lễ phép.',
          appearance:
            'Áo vải mộc gọn gàng, búi tóc đơn sơ đôi khi còn vương vệt tro bếp sáng sớm, đôi mắt sáng nhanh nhẹn.',
          initialLocation: 'Ngưỡng cửa gian nhà ngõ tây cầu Kim Lương',
          initialMood: 'Ân cần, lễ phép',
        },
        {
          name: 'Mạnh Nguyên Lão',
          role: 'Cư sĩ U Lan nhà bên · Người am tường phố phường Biện Kinh',
          personality:
            'Hào sảng, ham thích nghe kể chuyện rạp ngõ và ghi chép phong tục kinh thành, bụng chứa đầy giai thoại phố thị.',
          appearance:
            'Áo dài nho sĩ cũ mà sạch sẽ, dáng người thư sinh trung niên, hay phe phẩy quạt giấy khi đàm đạo chuyện phường phố.',
          initialLocation: 'Nhà kế bên ngõ tây cầu Kim Lương',
          initialMood: 'Hào hứng',
        },
      ],
      openingScenario:
        '【Năm Tuyên Hòa thứ sáu, ngày 15 tháng Hai, Canh năm】 — Sáng sớm tại ngõ nhỏ phía tây cầu Kim Lương, Yến Nhi đã nhóm lửa pha trà nóng đứng đợi ngoài ngưỡng cửa, hỏi hôm nay quan nhân có định ra ngoài dạo phố Biện Kinh không.',
    },
  },
  {
    id: 'slice_of_life',
    label: 'Đời thường',
    shortDesc: 'Gần gũi, ấm áp, nhịp sống hằng ngày',
    usesEraLabel: false,
    timeHint: 'Gợi ý mốc ngày/giờ cụ thể (buổi sáng, chiều mưa, cuối tuần...)',
    defaultClock: {
      year: 2025,
      month: 9,
      day: 14,
      hour: 16,
      minute: 30,
      eraLabel: '',
    },
    defaultDramaLevel: 'chill',
    placeholders: {
      worldName: 'VD: Tiệm cà phê góc phố chiều thu',
      setting:
        'VD: Một khu phố nhỏ yên tĩnh với tiệm cà phê gỗ, hiệu sách cũ và những vị khách quen ghé qua mỗi chiều...',
      rules:
        'VD: Không yếu tố siêu nhiên; cảm xúc và quan hệ phát triển tự nhiên qua trò chuyện, thói quen và những chuyện vụn vặt hằng ngày.',
      atmosphere: 'VD: Ấm áp, chậm rãi, thoảng chút hoài niệm chiều mưa',
      eraLabel: 'VD: Mùa thu · Tuần lễ nghỉ lễ (tùy chọn)',
      mcRole: 'VD: Chủ tiệm cà phê / Khách quen mới chuyển đến khu phố',
      mcDesc:
        'VD: Tính tình điềm đạm, thích lắng nghe, thường mặc áo sơ mi vải lanh đơn giản.',
      openingScenario:
        'VD: Cơn mưa bất chợt đổ xuống lúc 16:30 khiến vài vị khách quen lẫn một người lạ tấp vào hiên quán tránh mưa...',
    },
    quickIdeas: [
      'Cuộc sống đời thường yên bình bên tiệm cà phê nhỏ',
      'Khu chung cư cũ ngày cuối tuần của nhóm bạn trẻ',
      'Chuyến nghỉ dưỡng cuối thu ở Đà Lạt',
    ],
    starterTemplate: {
      worldName: 'Góc Phố Mưa Nhẹ',
      setting:
        'Một con hẻm nhỏ rợp bóng cây nằm cạnh bờ hồ, nổi bật với tiệm cà phê gỗ hai tầng, tiệm hoa tươi đối diện và hiệu sách cũ của ông chủ khó tính nhưng tốt bụng.',
      rules:
        'Bối cảnh thực tế hoàn toàn, không siêu năng lực. Nhịp truyện chậm rãi, tôn trọng tâm lý đời thực, các mối quan hệ ấm dần lên qua từng buổi trò chuyện và những sự việc nhỏ thường ngày.',
      atmosphere: 'Ấm áp, bình yên, giàu chi tiết ánh sáng, âm thanh và mùi cà phê rang',
      dramaLevel: 'chill',
      mc: {
        name: 'Minh Khôi',
        pronoun: 'tôi',
        role: 'Kiến trúc sư tự do vừa dọn về thuê căn gác nhỏ gần hồ',
        description:
          '26 tuổi, dáng cao gầy, hay đeo kính gọng mảnh, thích ghi chép phác thảo ở góc bàn cạnh cửa sổ.',
        absentAtStart: false,
      },
      npcs: [
        {
          name: 'Thảo Vy',
          role: 'Chủ tiệm cà phê kiêm thợ pha chế',
          personality: 'Dịu dàng, tinh ý, nhớ rõ khẩu vị của từng khách quen nhưng hay giấu nỗi mệt riêng.',
          appearance: 'Tóc bob ngang vai kẹp nơ vải, tạp dề nâu đậm phủ ngoài áo len mỏng màu kem.',
          initialLocation: 'Quầy pha chế tiệm cà phê',
          initialMood: 'Thư thái',
        },
        {
          name: 'Gia Huy',
          role: 'Nhiếp ảnh gia tự do ở cùng khu phố',
          personality: 'Hoạt bát, hay trêu chọc, lúc nào cũng mang theo máy ảnh phim cổ.',
          appearance: 'Áo khoác denim bạc màu, tóc hơi rối, nụ cười dễ gần.',
          initialLocation: 'Bàn gỗ gần cửa ra vào',
          initialMood: 'Hào hứng',
        },
      ],
      openingScenario:
        'Trời đổ cơn mưa rào bất chợt lúc 16:30 chiều Chủ Nhật. Mùi đất ẩm quyện hương cà phê rang lan khắp tầng trệt khi chuông gió ngoài cửa vang lên.',
    },
  },
  {
    id: 'showbiz',
    label: 'Giải trí & Showbiz',
    shortDesc: 'Hậu trường, ánh đèn, tiệc VIP & truyền thông',
    usesEraLabel: false,
    timeHint: 'Gợi ý ngày/giờ sự kiện cụ thể (đêm tiệc, thảm đỏ, after-party...)',
    defaultClock: {
      year: 2025,
      month: 6,
      day: 15,
      hour: 21,
      minute: 30,
      eraLabel: '',
    },
    defaultDramaLevel: 'balanced',
    placeholders: {
      worldName: 'VD: Đêm After-Party Beverly Hills',
      setting:
        'VD: Biệt thự kính nhìn xuống ánh đèn Los Angeles nơi giới ca sĩ, người mẫu, nhà sản xuất và khách mời VIP tụ hội sau đêm trao giải...',
      rules:
        'VD: Quy định không quay lén trong phòng VIP, paparazzo chực chờ ngoài cổng; danh tiếng, hợp đồng thương hiệu và tin đồn truyền thông luôn chi phối cách mọi người ứng xử.',
      atmosphere: 'VD: Hào nhoáng, lơi lỏng nhưng ngầm đầy toan tính và sức hút',
      eraLabel: 'VD: Đêm Gala / Tuần lễ Thời trang (tùy chọn)',
      mcRole: 'VD: Nhà thiết kế / Nhà sản xuất âm nhạc / Khách mời kín tiếng',
      mcDesc:
        'VD: Phong thái điềm tĩnh, gu ăn mặc tối giản sắc sảo, không chạy theo ống kính.',
      openingScenario:
        'VD: Đồng hồ điểm 21:30, nhạc house trầm ấm vang lên ngoài hồ bơi khi những khách mời nổi tiếng bắt đầu rẽ vào khu lounge kín...',
    },
    quickIdeas: [
      'Tiệc hậu trường showbiz LA sau đêm trao giải',
      'Tuần lễ thời trang Paris và những cuộc gặp kín',
      'Phòng thu đêm khuya của dàn nghệ sĩ nổi tiếng',
    ],
    starterTemplate: {
      worldName: 'Đêm Hậu Trường Hollywood Hills',
      setting:
        'Một biệt thự hiện đại trên đồi Beverly Hills với hồ bơi vô cực và phòng lounge cách âm, nơi tổ chức tiệc after-party kín chỉ dành cho danh sách khách mời hạng A sau lễ trao giải âm nhạc.',
      rules:
        'Bảo vệ kiểm soát nghiêm ngặt từ cổng, hạn chế chụp ảnh bên trong phòng VIP. Mọi mối quan hệ vừa thân mật vừa chịu áp lực dư luận, truyền thông và thương hiệu.',
      atmosphere: 'Hào nhoáng, phóng khoáng, đậm chất điện ảnh đêm LA',
      dramaLevel: 'balanced',
      mc: {
        name: '',
        pronoun: '',
        role: 'Khách mời đặc biệt / Nhà sáng lập thương hiệu thiết kế',
        description: 'Phong thái tự tin, kín tiếng trước truyền thông, ăn mặc tinh tế.',
        absentAtStart: false,
      },
      npcs: [
        {
          name: 'Kendall Jenner',
          role: 'Siêu mẫu & doanh nhân',
          personality: 'Điềm tĩnh, hơi giữ khoảng cách ban đầu nhưng sắc sảo và thoải mái khi đúng tần số.',
          appearance: 'Vóc dáng cao thanh mảnh, đầm lụa đen ôm dáng hở lưng tinh tế, tóc suôn rẽ ngôi giữa.',
          initialLocation: 'Sân hiên nhìn ra hồ bơi',
          initialMood: 'Thư giãn',
        },
        {
          name: 'Zac Bia',
          role: 'DJ & chủ trì tiệc đêm LA',
          personality: 'Lanh lợi, kết nối cực khéo, luôn nắm rõ ai đang có mặt trong phòng.',
          appearance: 'Áo khoác da tối màu, kính râm gọng mảnh cài cổ áo, đồng hồ kim loại nổi bật.',
          initialLocation: 'Bàn DJ cạnh quầy bar',
          initialMood: 'Sôi nổi',
        },
        {
          name: 'Jennie Kim',
          role: 'Ngôi sao âm nhạc & biểu tượng thời trang',
          personality: 'Cuốn hút, thông minh, vừa tinh nghịch vừa sang trọng, dễ tạo tâm điểm.',
          appearance: 'Váy ngắn thiết kế đen tối giản phối trang sức bạc tinh xảo, mái tóc uốn sóng mềm.',
          initialLocation: 'Khu sofa lounge VIP',
          initialMood: 'Vui vẻ',
        },
      ],
      openingScenario:
        '21:30 tối Chủ Nhật, ánh đèn Los Angeles trải dài phía dưới ban công kính. Tiếng nhạc trầm dịu xuống khi nhóm khách mời VIP vừa bước vào khu lounge riêng, ly champagne lạnh vẫn còn đọng sương.',
    },
  },
  {
    id: 'football',
    label: 'EA SPORTS FC 26: World Football & Showbiz Career',
    shortDesc:
      'Sự nghiệp cầu thủ bóng đá chuyên nghiệp đời thật 2026: Ngoại Hạng Anh, La Liga, Champions League, ĐTQG/World Cup 48 đội, PlayStyles+, FC IQ Roles, chuyển nhượng Fabrizio Romano & đời sống thượng lưu.',
    usesEraLabel: true,
    timeHint:
      'Mùa giải bóng đá 2026/27 & World Cup 2026 (mặc định 15/08/2026 — khai mạc các giải VĐQG châu Âu)',
    defaultClock: {
      year: 2026,
      month: 8,
      day: 15,
      hour: 10,
      minute: 0,
      eraLabel: 'Mùa giải 2026/27 · Khởi tranh Châu Âu',
    },
    defaultDramaLevel: 'balanced',
    placeholders: {
      worldName: 'VD: EA FC 26 Career · Đường Tới Quả Bóng Vàng',
      setting:
        'VD: Thế giới bóng đá chuyên nghiệp đời thật 2026 (Premier League, La Liga, Bundesliga, Serie A, Ligue 1, UEFA Champions League, ĐTQG FIFA Days & World Cup). Mọi CLB, HLV, siêu sao, nhà báo chuyển nhượng và thương hiệu tài trợ đều là thực tế ngoài đời...',
      rules:
        'VD: TUYỆT ĐỐI dùng tên cầu thủ/HLV/CLB/người đại diện/nhà báo đời thật; phát triển chỉ số OVR, 6 nhóm PAC/SHO/PAS/DRI/DEF/PHY, XP, Sharpness, PlayStyles+, FC IQ Roles, Hype và Lòng tin HLV theo màn trình diễn; luôn chốt cuối mỗi lượt bằng khối ⚽ [EA FC 26 · PLAYER CAREER HUD] đồng bộ với <mvu_state>.',
      atmosphere:
        'VD: Chân thực phòng thay đồ châu Âu, rực lửa sân khấu Champions League, áp lực báo chí Marca/Sky Sports đan xen phong cách sống thượng lưu & showbiz ngoài sân cỏ',
      eraLabel: 'VD: Mùa giải 2026/27 · Tiền mùa giải / Tuần thi đấu',
      mcRole: 'VD: Tài năng trẻ U19 lên đội một / Tân binh bom tấn La Liga / Tiền vệ cánh Premier League',
      mcDesc:
        'VD: Cao 1m80, sải chân thanh thoát tốc độ cao, thuận chân phải (Weak Foot 4★), phong cách thời trang streetwear tinh tế khi bước xuống xe bus đội bóng.',
      openingScenario:
        'VD: 10:00 sáng ngày 15/08/2026 tại khu huấn luyện Valdebebas (hoặc Cobham / Carrington). Trợ lý HLV vừa gõ cửa phòng họp chiến thuật gọi tên bạn trước buổi tập chia đội hình đầu tiên cho vòng mở màn mùa giải 2026/27...',
    },
    quickIdeas: [
      'Tài năng trẻ 18 tuổi ra mắt đội một Real Madrid bên cạnh Mbappé, Bellingham và Vinícius',
      'Thần đồng Việt kiều ký hợp đồng chuyên nghiệp tại Arsenal dưới trướng Mikel Arteta',
      'Ngôi sao Premier League vừa tỏa sáng Champions League vừa gây bão mạng xã hội & Fashion Week',
    ],
    starterTemplate: {
      worldName: 'EA SPORTS FC 26 · Hành Trình Siêu Sao Châu Âu 2026',
      setting:
        'Thế giới bóng đá đỉnh cao mùa giải 2026/27 với hệ sinh thái 100% đời thật: Premier League, La Liga, Champions League League Phase 36 đội, FIFA Days đội tuyển quốc gia, thị trường chuyển nhượng của Fabrizio Romano & Jorge Mendes cùng giao thoa thời trang — showbiz thượng lưu tại Madrid, London và Paris.',
      rules:
        '100% nhân vật đời thật (cầu thủ, HLV, agent, nhà báo). Tăng tiến OVR, 6 chỉ số PAC/SHO/PAS/DRI/DEF/PHY, XP, Sharpness, PlayStyles+, FC IQ Role++, Match Rating (1.0–10.0), Điểm Sốt (Hype), Lòng tin HLV và Giá trị chuyển nhượng Transfermarkt theo phong độ trên sân và sức hút truyền thông.',
      atmosphere:
        'Nhịp sống sân tập chuyên nghiệp, đường hầm sân vận động 80.000 khán giả, cạnh tranh khốc liệt phòng thay đồ đan xen đời thường sang trọng ngoài sân cỏ.',
      dramaLevel: 'balanced',
      mc: {
        name: 'Lucas Trần',
        pronoun: 'Tôi',
        role: 'Tiền đạo cánh / Hộ công · Tân binh trẻ mới được đôn lên đội một',
        description:
          '19 tuổi, cao 1m80, sải bước bứt tốc gọn gàng, sở hữu tuyệt kỹ Quick Step+ và Finesse Shot; kín tiếng trong tập luyện nhưng cực kỳ bùng nổ khi có bóng ở hành lang biên trái.',
        absentAtStart: false,
      },
      npcs: [
        {
          name: 'Jude Bellingham',
          role: 'Tiền vệ siêu sao & thủ lĩnh phòng thay đồ',
          personality:
            'Bản lĩnh sân khấu lớn, hòa đồng với đàn em nhưng cực kỳ nghiêm khắc với kỷ luật chiến thuật trên sân tập.',
          appearance:
            'Áo tập không tay ôm dáng vận động viên, phong thái tự tin điềm đạm đặc trưng của ngôi sao hàng đầu thế giới.',
          initialLocation: 'Sân tập số 1 · Trung tâm huấn luyện CLB',
          initialMood: 'Tập trung',
        },
        {
          name: 'Fabrizio Romano',
          role: 'Nhà báo săn tin chuyển nhượng số 1 thế giới',
          personality:
            'Nhanh nhạy, chuyên nghiệp, luôn theo sát từng bước tiến của các wonderkid chuẩn bị bước ra ánh sáng.',
          appearance:
            'Áo sơ mi polo tối màu, tay lăm lăm hai chiếc điện thoại cập nhật tin tức X/Instagram liên tục.',
          initialLocation: 'Khu vực tác nghiệp báo chí bên ngoài sân tập',
          initialMood: 'Hứng thú',
        },
      ],
      openingScenario:
        '10:00 sáng ngày 15/08/2026 tại trung tâm huấn luyện đội bóng. Nắng sớm mùa hè hắt xuống mặt cỏ cắt ngắn đều tăm tắp vừa tưới nước bóng loáng. Trong phòng thay đồ đội một, mùi dầu xoa bóp quyện tiếng nhạc Afrobeats phát ra từ chiếc loa di động góc phòng; HLV trưởng vừa bước vào cầm theo bảng danh sách thi đấu 23 người cho trận mở màn cuối tuần.',
    },
  },
  {
    id: 'ancient',
    label: 'Cổ đại',
    shortDesc: 'Triều đình, giang hồ, quán trọ & lịch cổ',
    usesEraLabel: true,
    timeHint: 'Gợi ý nhập Niên đại / Can chi / Giờ canh kèm ngày tháng lịch để đồng hồ trôi đều',
    defaultClock: {
      year: 724,
      month: 4,
      day: 5,
      hour: 18,
      minute: 30,
      eraLabel: 'Năm Khai Nguyên thứ 12 · Tiết Thanh Minh · Giờ Dậu',
    },
    defaultDramaLevel: 'balanced',
    placeholders: {
      worldName: 'VD: Khách điếm Bên Sông — Trường An',
      setting:
        'VD: Một tửu điếm gỗ hai tầng nằm cạnh bến đò cổ ngoài thành, nơi thương nhân, du hiệp và mật thám triều đình dừng chân mỗi khi sương xuống...',
      rules:
        'VD: Tôn ti lễ giáo rõ ràng; thư tín dùng bồ câu hoặc dịch trạm, di chuyển bằng ngựa/thuyền; võ công hoặc mưu lược đều có giới hạn và cái giá.',
      atmosphere: 'VD: Cổ phong trầm mặc, ánh đèn lồng đỏ, gió sông se lạnh',
      eraLabel: 'VD: Năm Cảnh Long thứ 3 · Tháng Ba âm lịch · Giờ Tuất',
      mcRole: 'VD: Chưởng quỹ khách điếm / Thư sinh lên kinh / Du hiệp ẩn danh',
      mcDesc:
        'VD: Trường bào màu thanh lam gọn gàng, cử chỉ khoan thai nhưng ánh mắt luôn dò xét từng góc quán.',
      openingScenario:
        'VD: Mưa phùn tiết Thanh Minh rơi lất phất vào giờ Dậu, một cỗ xe ngựa phủ màn lụa đen bất ngờ dừng trước hiên khách điếm...',
    },
    quickIdeas: [
      'Quán trọ nhỏ bên bến sông thời cổ đại đêm mưa',
      'Sóng ngầm chốn thâm cung trước đêm yến tiệc',
      'Kỳ đại hội võ lâm nơi cổ trấn biên ải',
    ],
    starterTemplate: {
      worldName: 'Khách Điếm Độ Giang',
      setting:
        'Một khách điếm gỗ hai tầng lợp ngói xanh nằm sát bến đò cổ ngoại ô kinh thành. Ban ngày đón thương khách qua sông, về đêm lại trở thành nơi giao nhau của du hiệp, quan lại vi hành và những tin tức ngầm.',
      rules:
        'Tuân thủ lễ nghi, cấp bậc và luật lệ cổ đại. Tin tức truyền bằng dịch trạm hoặc mật thư; không có công nghệ hiện đại. Mọi hành động lộ thân phận đều kéo theo hệ quả từ nha môn hoặc phe phái.',
      atmosphere: 'Cổ phong sâu lắng, ánh đèn lồng hắt bóng trên mặt nước, pha chút huyền bí giang hồ',
      dramaLevel: 'balanced',
      mc: {
        name: 'Thẩm Thanh',
        pronoun: 'ta',
        role: 'Chưởng quỹ trẻ tuổi của Khách Điếm Độ Giang',
        description:
          'Khoác trường bào màu lam trầm, tay luôn cầm bàn tính gỗ lê, nói năng nhã nhặn nhưng nhìn người cực chuẩn.',
        absentAtStart: false,
      },
      npcs: [
        {
          name: 'Lục Chiêu',
          role: 'Kiếm khách hành tẩu giang hồ',
          personality: 'Ít lời, cảnh giác cao, trọng chữ tín nhưng không thích xen vào chuyện triều đình.',
          appearance: 'Áo tơi sẫm màu đọng nước mưa, trường kiếm bọc vải thô đặt ngang gối, ánh mắt sắc lạnh.',
          initialLocation: 'Bàn góc gần cầu thang gỗ',
          initialMood: 'Cảnh giác',
        },
        {
          name: 'Tô Uyển Nhi',
          role: 'Tiểu thư thương hội lớn giả trang nam tử',
          personality: 'Thông minh, lanh lợi, quen xoay sở nhưng vẫn lộ nét quý khí khó giấu.',
          appearance: 'Áo gấm trắng thêu trúc nhạt, quạt xếp ngà voi, giọng nói thanh nhẹ.',
          initialLocation: 'Gian trà lầu hai nhìn xuống bến sông',
          initialMood: 'Suy tư',
        },
      ],
      openingScenario:
        'Giờ Dậu tiết Thanh Minh, gió sông thổi tạt từng hạt mưa lạnh vào dãy đèn lồng trước cổng Khách Điếm Độ Giang. Tiếng vó ngựa gấp gáp chợt vang lên từ con đường lát đá ngoài bến đò.',
    },
  },
  {
    id: 'xianxia',
    label: 'Tu Tiên / Huyền Huyễn',
    shortDesc:
      'Luyện Khí tới Tiên Đế, Linh Căn, Dị Hỏa, Độ Kiếp & Hệ Thống Xuyên Không',
    usesEraLabel: true,
    timeHint:
      'Gợi ý niên lịch Tu Chân Giới / tiết khí / giờ canh linh triều kèm lịch liên tục',
    defaultClock: {
      year: 3420,
      month: 3,
      day: 18,
      hour: 5,
      minute: 30,
      eraLabel: 'Thái Huyền Lịch năm 3420 · Tiết Xuân Phân · Giờ Mão',
    },
    defaultDramaLevel: 'balanced',
    placeholders: {
      worldName: 'VD: Thanh Vân Tiên Môn — Đông Hoang Tu Chân Giới',
      setting:
        'VD: Đại thế giới Ngũ Đại Vực (Đông Hoang, Trung Châu, Nam Cương, Tây Mạc, Bắc Nguyên) & Cửu Thiên Tiên Vực; nơi các đại tông môn, gia tộc tu tiên, bí cảnh thượng cổ, đấu giá hội Vạn Bảo Lâu và dị hỏa cùng tồn tại...',
      rules:
        'VD: Tuân thủ Cửu Đại Cảnh Giới Phàm Giới (Luyện Khí → Độ Kiếp) tới Tiên Giới (Bán Tiên → Tiên Đế), Linh Căn, Đặc Thù Thể Chất, Thọ Nguyên, Thiên Kiếp, Tu Chân Tứ Nghệ và Cơ Chế Hệ Thống Xuyên Không (chỉ kích hoạt nếu nhân vật là Ký chủ xuyên không).',
      atmosphere:
        'VD: Tiên khí phiêu diêu, cổ vận huyền bí, ẩn chứa tranh đoạt cơ duyên và đại đạo trường sinh',
      eraLabel: 'VD: Thái Huyền Lịch năm 3420 · Đông Hoang · Giờ Mão',
      mcRole:
        'VD: Đệ tử ngoại môn mang Hệ Thống Xuyên Không / Tán tu tầm đạo / Thiên kiêu gia tộc bị từ hôn',
      mcDesc:
        'VD: Đạo bào thanh sam giản dị, mang Linh Căn ẩn giấu hoặc thức hải vừa kích hoạt Hệ Thống Xuyên Không, bên hông đeo túi trữ vật cũ và ngọc giản nhập môn.',
      openingScenario:
        'VD: Giờ Mão sáng sớm tại Đông Hoang, tiếng chuông khai khóa trên đỉnh Thanh Vân ngân dài qua biển mây khi linh triều đầu xuân tràn xuống linh điền ngoại môn...',
    },
    quickIdeas: [
      'Thiếu niên xuyên không thức tỉnh Hệ Thống tại ngoại môn Thanh Vân Tông',
      'Tán tu Đông Hoang săn cơ duyên Dị Hỏa và Bí Cảnh Thượng Cổ',
      'Thiên kiêu sa sút lập ước hẹn ba năm bước lên Thiên Cơ Bảng',
    ],
    starterTemplate: {
      worldName: 'Thanh Vân Sơn Môn — Đông Hoang',
      setting:
        'Một tông môn tu tiên tọa lạc trên dãy linh sơn mây phủ tại Đông Hoang, nằm trong đại thế giới Ngũ Đại Vực thông lên Cửu Thiên Tiên Vực. Trên đỉnh chính là Truyền Công Điện, Đan Đường và Tàng Kinh Các; dưới chân núi là phường thị Vạn Bảo Lâu nơi đệ tử và tán tu giao dịch linh thạch, đan dược, phù lục và tin tức Thiên Cơ Bảng.',
      rules:
        'Bám sát toàn bộ Từ điển Tu Tiên / Huyền Huyễn 41 mục tích hợp sẵn: Cửu Đại Cảnh Giới Phàm Giới (Luyện Khí → Trúc Cơ → Kim Đan → Nguyên Anh → Hóa Thần → Luyện Hư → Hợp Thể → Đại Thừa → Độ Kiếp) lên Tiên Giới (Bán Tiên → Tiên Đế), Linh Căn & Thể Chất, Dị Hỏa, Thọ Nguyên, Thiên Kiếp, Tu Chân Tứ Nghệ, và Cơ Chế Hệ Thống Xuyên Không (chỉ kích hoạt nếu nhân vật là Ký chủ xuyên không / có Hệ Thống).',
      atmosphere:
        'Tiên phong đạo cốt, huyền bí cổ kính, đan xen tranh đấu cơ duyên và khát vọng trường sinh',
      dramaLevel: 'balanced',
      mc: {
        name: 'Lâm Hiên',
        pronoun: 'ta',
        role: 'Đệ tử ngoại môn Thanh Vân Tông (Ký chủ xuyên không vừa tỉnh lại)',
        description:
          'Thanh niên 19 tuổi mặc đạo bào thanh xám gọn gàng, bề ngoài chỉ mang Ngũ Linh Căn tầm thường nhưng tâm trí sắc bén, thận trọng theo luật ngầm "tài bất lộ bạch".',
        absentAtStart: false,
      },
      npcs: [
        {
          name: 'Thẩm Thanh Dao',
          role: 'Nội môn sư tỷ thuộc Đan Đường',
          personality:
            'Ngoài lạnh trong ấm, nghiêm khắc chuyện tông quy nhưng sẵn sàng chỉ điểm người có đạo tâm kiên định.',
          appearance:
            'Bạch y viền ngọc bích nhạt, tóc đen cài trâm thanh ngọc, bên hông treo hồ lô linh đan tỏa hương dược thảo.',
          initialLocation: 'Đường đá dẫn lên Đan Đường',
          initialMood: 'Điềm tĩnh',
        },
        {
          name: 'Tống Trường Phong',
          role: 'Tán tu lão luyện tại phường thị chân núi',
          personality:
            'Khôn khéo, ăn nói phóng khoáng, rành đủ mọi tin đồn bí cảnh, Dị Hỏa và giá cả linh thạch.',
          appearance:
            'Áo bào xanh sẫm hơi bạc vai, cầm quạt xếp khắc phù văn cổ, ánh mắt lanh lợi.',
          initialLocation: 'Túy Tiên Cư · Phường thị chân núi',
          initialMood: 'Hứng thú',
        },
      ],
      openingScenario:
        'Giờ Mão tiết Xuân Phân tại Đông Hoang, sương sớm còn đọng trắng xóa trên những luống linh thảo ngoại môn Thanh Vân Tông. Tiếng chuông triệu tập từ đỉnh chính chợt vang ba hồi dài báo hiệu kỳ thí luyện và phân phát linh thạch mới, đúng lúc một vệt sáng lam nhạt lóe lên trong thức hải.',
    },
  },
  {
    id: 'xuanhuan',
    label: 'Huyền Huyễn · Đấu La Đại Lục',
    shortDesc:
      'Vũ trụ Đấu La 3 phần · Võ Hồn, Hồn Hoàn, Đấu Khải, Cơ Giáp, Thần Vị & Hiệu ứng Hồ Điệp',
    usesEraLabel: true,
    timeHint:
      'Gợi ý Đấu La Lịch / Phần thời đại (Đấu 1 · Đấu 2 · Đấu 3) & Thiên/Màn khởi đầu',
    defaultClock: {
      year: 2637,
      month: 6,
      day: 15,
      hour: 9,
      minute: 0,
      eraLabel: 'Đấu La Lịch năm 2637 · Thời đại Đường Tam · Sáng Thánh Hồn Thôn',
    },
    defaultDramaLevel: 'intense',
    placeholders: {
      worldName: 'VD: Vũ Trụ Đấu La — Truyền Thuyết Song Sinh Võ Hồn',
      setting:
        'VD: Đấu La Đại Lục với Võ Hồn Điện, Học Viện Sử Lai Khắc, Thượng Tam Tông, Hải Thần Đảo (Đấu 1); hoặc Nhật Nguyệt Đế Quốc, Truyền Linh Tháp, Hồn Đạo Khí (Đấu 2); hoặc Liên Bang Đấu La, Đấu Khải 1–4 chữ, Cơ Giáp & Thâm Uyên Vị Diện (Đấu 3)...',
      rules:
        'VD: Tuân thủ hệ thống Đấu La chuẩn Mira: Hồn lực 1–150+ cấp (Hồn Sĩ → Phong Hào Đấu La → Cực Hạn Đấu La → Thần Vị), Hồn Hoàn chuẩn màu niên hạn (Trắng/Vàng/Tím/Đen/Đỏ vân vàng/Cam Kim/Thần Kim), Hồn Cốt 6 vị trí + Ngoại Phụ Hồn Cốt, Lĩnh Vực, Đấu Khải, Cơ Giáp, Thần Khảo & Hiệu Ứng Hồ Điệp viết lại vĩnh viễn.',
      atmosphere:
        'VD: Hào hùng, rực lửa chiến ý, đậm chất huyền huyễn sử thi Đấu La với ánh sáng Hồn Hoàn và sóng ngầm thế lực',
      eraLabel: 'VD: Đấu La Lịch năm 2637 · Đấu 1 · Lễ Thức Tỉnh Võ Hồn',
      mcRole:
        'VD: Thiếu niên thức tỉnh Võ Hồn dị biến / Học viên Sử Lai Khắc / Thiên tài Hồn Đạo Sư / Rèn đúc sư Đấu Khải',
      mcDesc:
        'VD: Khoác chiến bào gọn gàng, ánh mắt kiên nghị sắc bén, sở hữu Võ Hồn phẩm chất Đỉnh cấp / Song Sinh Võ Hồn với tiên thiên Hồn lực xuất chúng.',
      openingScenario:
        'VD: 09:00 sáng bên trong Võ Hồn Phân Điện, sáu viên đá đen thức tỉnh tỏa ra kim quang chói lòa khi luồng Hồn lực trong cơ thể bạn lần đầu bùng phát...',
    },
    quickIdeas: [
      'Đấu 1: Thiếu niên thức tỉnh Song Sinh Võ Hồn gia nhập Học Viện Sử Lai Khắc cùng Đường Tam',
      'Đấu 2: Thiên tài Hồn Đạo Sư & Bản Thể Võ Hồn đối đầu Nhật Nguyệt Đế Quốc và Thánh Linh Giáo',
      'Đấu 3: Học viên Đông Hải thức tỉnh huyết mạch Long tộc, tự rèn Đấu Khải 1–4 chữ chống Thâm Uyên',
    ],
    starterTemplate: {
      worldName: 'Đấu La Đại Lục — Khởi Nguyên Võ Hồn',
      setting:
        'Đấu La Đại Lục vào thời đại hoàng kim của Hồn Sư. Tại biên giới Thiên Đấu Đế Quốc, từ những thôn trang yên bình như Thánh Hồn Thôn, Thành Nặc Đinh cho tới Học Viện Sử Lai Khắc lừng danh và tòa Võ Hồn Thành uy nghiêm, mọi thiếu niên đủ sáu tuổi đều bước vào lễ Thức Tỉnh Võ Hồn để mở ra con đường tu luyện hướng tới Phong Hào Đấu La và Thần Vị.',
      rules:
        'Bám sát toàn bộ Lorebook Vũ Trụ Đấu La 3 Phần chuẩn Mira: Hồn lực 1–100+ cấp (Hồn Sĩ → Hồn Sư → Đại Hồn Sư → Hồn Tôn → Hồn Tông → Hồn Vương → Hồn Đế → Hồn Thánh → Hồn Đấu La → Phong Hào → Siêu Cấp → Cực Hạn Đấu La → Thần Vị); màu Hồn Hoàn chuẩn niên hạn (Trắng/Vàng/Tím/Đen/Đỏ vân vàng/Cam Kim/Thần Kim); Hồn Cốt 6 vị trí + Ngoại Phụ Hồn Cốt; tôn trọng Hiệu Ứng Hồ Điệp (viết lại vĩnh viễn khi thay đổi nguyên tác).',
      atmosphere:
        'Hào hùng, sử thi, sắc nét từng đường Hồn Kỹ và ánh sáng Hồn Hoàn bay lên giữa đại lục.',
      dramaLevel: 'intense',
      mc: {
        name: 'Lâm Thần',
        pronoun: 'ta',
        role: 'Tân Hồn Sĩ tiên thiên mãn Hồn lực vừa thức tỉnh Võ Hồn',
        description:
          'Thiếu niên ánh mắt sáng lạnh, mặc bộ kình trang xanh thẫm gọn gàng, ý chí sắc bén và nhạy bén với luồng Hồn lực thiên địa; vừa thức tỉnh Võ Hồn phẩm chất Đỉnh cấp chứa thuộc tính cực hạn.',
        absentAtStart: false,
      },
      npcs: [
        {
          name: 'Tố Vân Đào',
          role: 'Chấp sự Võ Hồn Phân Điện Thành Nặc Đinh · Đại Hồn Sư Cấp 26',
          personality:
            'Làm việc theo quy củ, có phần mệt mỏi vì ít gặp thiên tài nhưng lập tức kinh ngạc khi thấy tiên thiên mãn Hồn lực.',
          appearance:
            'Trường bào trắng viền vàng của Võ Hồn Điện, Võ Hồn Độc Lang, phong thái nghiêm túc.',
          initialLocation: 'Võ Hồn Phân Điện',
          initialMood: 'Kinh ngạc',
        },
        {
          name: 'Đường Tam',
          role: 'Thiếu niên Thánh Hồn Thôn · Song Sinh Võ Hồn (Lam Ngân Thảo & Hạo Thiên Chùy)',
          personality:
            'Chín chắn vượt tuổi, trầm tĩnh, trọng tình nghĩa, tinh thông Huyền Thiên Bảo Lục và Ám Khí Đường Môn.',
          appearance:
            'Áo vải thô giản dị, đôi mắt đen sâu thẳm thoáng ánh tím khi vận Tử Cực Ma Đồng.',
          initialLocation: 'Sảnh Thức Tỉnh Võ Hồn',
          initialMood: 'Điềm tĩnh',
        },
      ],
      openingScenario:
        '09:00 sáng Đấu La Lịch năm 2637, bên trong tòa Võ Hồn Phân Điện bằng đá cổ kính. Sáu viên hắc thạch xếp thành lục giác trên mặt đất bỗng bùng lên ánh kim quang rực rỡ khi bạn đặt tay lên quả cầu thủy tinh trắc nghiệm Hồn lực — ánh sáng tràn ngập cả gian điện báo hiệu Tiên Thiên Mãn Hồn Lực Cấp 10, khiến Chấp sự Tố Vân Đào đứng sững tại chỗ còn cậu thiếu niên áo vải đứng chờ kế bên khẽ nheo mắt nhìn sang.',
    },
  },
  {
    id: 'one_piece',
    label: 'Hải Tặc / One Piece',
    shortDesc: 'Đại Hải Trình, Trái Ác Quỷ, Haki, Tiền Truy Nã & Tứ Hoàng',
    usesEraLabel: true,
    timeHint:
      'Gợi ý Hải Lịch / Mùa biển & giờ khởi hành để đồng bộ nhật trình vượt Đại Hải Trình',
    defaultClock: {
      year: 1520,
      month: 5,
      day: 12,
      hour: 9,
      minute: 30,
      eraLabel: 'Hải Lịch năm 1520 · Thời Đại Đại Hải Tặc · Sáng Biển Đông',
    },
    defaultDramaLevel: 'intense',
    placeholders: {
      worldName: 'VD: Đại Hải Trình — Thời Đại Hải Tặc Tự Do',
      setting:
        'VD: Thế giới đại dương rộng lớn gồm Tứ Hải, Hồng Tuyến, Đại Hải Trình và Tân Thế Giới; nơi Hải Tặc, Hải Quân, Chính Quyền Thế Giới, Quân Cách Mạng và Tứ Hoàng tranh đoạt quyền lực cùng kho báu One Piece...',
      rules:
        'VD: Tuân thủ hệ thống sức mạnh One Piece chuẩn Lorebook: Trái Ác Quỷ (Paramecia / Zoan / Logia — sợ nước biển & Hải Lâu Thạch), Tam Sắc Haki (Vũ Trang / Quan Sát / Bá Vương), Lục Thức, Danh Kiếm, Log Pose, Vivre Card và bảng Tiền Truy Nã (Beli) do Hải Quân & Thời Báo Kinh Tế Thế Giới phát hành.',
      atmosphere:
        'VD: Hào sảng, đậm mùi muối biển, phiêu lưu kịch tính xen lẫn sóng ngầm quyền lực biển cả',
      eraLabel: 'VD: Hải Lịch năm 1520 · Đảo Loguetown · Trước giờ ra khơi',
      mcRole:
        'VD: Tân binh Hải Tặc Đông Hải / Thợ Săn Tiền Truy Nã / Kiếm sĩ lang thang / Sĩ quan Hải Quân trẻ',
      mcDesc:
        'VD: Khoác áo choàng thủy thủ bạc nắng biển, ý chí tự do phóng khoáng, mang theo thanh kiếm cũ và khát vọng chinh phục Đại Hải Trình.',
      openingScenario:
        'VD: 09:30 sáng tại cảng Loguetown, tiếng còi tàu và tiếng rao báo của những chú Hải Âu Đưa Tin (News Coo) vang khắp bến cảng khi đợt gió lớn thổi thẳng về phía Núi Đảo Ngược...',
    },
    quickIdeas: [
      'Tân binh Đông Hải lập băng ra khơi tiến vào Đại Hải Trình',
      'Thợ Săn Tiền Truy Nã tại Loguetown giữa làn sóng Siêu Tân Tinh',
      'Kẻ ăn Trái Ác Quỷ bí ẩn sinh tồn giữa Tân Thế Giới thời Tứ Hoàng',
    ],
    starterTemplate: {
      worldName: 'Hải Trình Tự Do — Loguetown',
      setting:
        'Thị trấn cảng Loguetown — nơi khởi đầu và kết thúc ở Đông Hải, trạm dừng cuối cùng trước khi vượt Núi Đảo Ngược tiến vào Đại Hải Trình. Bến cảng chật kín tàu hải tặc, thương thuyền, doanh trại Hải Quân và những chú chim Hải Âu Đưa Tin rải tờ Thời Báo Kinh Tế Thế Giới xuống từng mái nhà.',
      rules:
        'Bám sát toàn bộ Từ điển Thế giới One Piece đã tích hợp: Trái Ác Quỷ (Paramecia/Zoan/Logia) mất sức khi chạm nước biển hoặc Hải Lâu Thạch; Tam Sắc Haki cần khổ luyện thực chiến; tiền tệ lưu hành là Beli (฿); mọi chiến công hay biến cố lớn sẽ được Chủ Bút Morgans đăng lên Thời Báo Kinh Tế Thế Giới kèm lệnh Truy Nã mới.',
      atmosphere:
        'Phiêu lưu phóng khoáng, hào hùng, giàu hơi thở đại dương và tinh thần tự do chuẩn Eiichiro Oda',
      dramaLevel: 'intense',
      mc: {
        name: 'Kael D. Vance',
        pronoun: 'ta',
        role: 'Tân binh Hải Tặc trẻ chuẩn bị lập băng ra khơi',
        description:
          '20 tuổi, áo khoác hải tặc màu xanh đậm xắn tay áo, đeo dây chuyền la bàn đồng cũ, tính cách trực diện, trọng nghĩa khí và không khuất phục trước cường quyền.',
        absentAtStart: false,
      },
      npcs: [
        {
          name: 'Mira Vance',
          role: 'Hoa tiêu trẻ thông thạo hải lưu Đông Hải & Đại Hải Trình',
          personality:
            'Sắc sảo, thực tế chuyện tiền Beli nhưng cực kỳ trung thành một khi đã nhận lời lên thuyền.',
          appearance:
            'Tóc ngắn nâu hạt dẻ buộc khăn lụa đỏ, đeo ống nhòm đồng và túi cuộn hải đồ bên hông.',
          initialLocation: 'Quán rượu Cảng Tây Loguetown',
          initialMood: 'Hào hứng',
        },
        {
          name: 'Thiếu tá Garphen',
          role: 'Sĩ quan tuần tra đồn Hải Quân Loguetown',
          personality:
            'Nghiêm khắc, trọng kỷ luật, luôn để mắt tới những tên tân binh chuẩn bị vượt Núi Đảo Ngược.',
          appearance:
            'Áo choàng trắng chữ Chính Nghĩa khoác hờ trên vai, sẹo chéo dưới cằm, đeo trường đao tiêu chuẩn Hải Quân.',
          initialLocation: 'Quảng trường Cảng Chính',
          initialMood: 'Cảnh giác',
        },
      ],
      openingScenario:
        '09:30 sáng Hải Lịch năm 1520, những chú chim News Coo sải cánh qua bầu trời Loguetown thả xuống hàng loạt tờ Thời Báo Kinh Tế Thế Giới còn thơm mùi mực. Dưới bến cảng, thủy triều đang dâng mạnh hướng về Núi Đảo Ngược trong khi toán tuần tra Hải Quân bắt đầu khép vòng kiểm tra các con tàu vừa cập bến.',
    },
  },
  {
    id: 'pokemon',
    label: 'Thế Giới Pokémon',
    shortDesc: 'Đại lục liên minh đa khu vực, Đại học Pokémon, Hội quán, Contest, Câu cá & Pokédex 2D',
    usesEraLabel: true,
    timeHint:
      'Gợi ý Lịch Liên Đoàn / Mùa học kỳ & giờ xuất hành để đồng bộ lịch học, giải đấu và nhật trình khám phá',
    defaultClock: {
      year: 2025,
      month: 4,
      day: 10,
      hour: 8,
      minute: 30,
      eraLabel: 'Liên Đoàn Lịch · Mùa Xuân Khai Giảng',
    },
    defaultDramaLevel: 'balanced',
    placeholders: {
      worldName: 'VD: Đại Lục Liên Minh — Hành Trình Huấn Luyện Viên Tự Do',
      setting:
        'VD: Siêu đại lục Liên Đoàn thống nhất gồm 5 Đại Khu (Quan Đông–Thành Đô, Phong Duyên–Thần Áo, Hợp Chúng–Ca Lặc, Tạp Lạc–Phạ Đức Á, Quần đảo A Lạp), mở khóa toàn bộ 1.025 loài Pokémon Gen 1–9 cùng Đại học Pokémon, Hội Quán Gym, Đấu Trường Contest và đời sống thường nhật ấm áp...',
      rules:
        'VD: Văn phong Light Novel / Anime phiêu lưu kết hợp đời thường ấm áp; giữ nguyên tên gốc tiếng Anh của Pokémon và chiêu thức (Pikachu dùng Thunderbolt, Milotic dùng Hydro Pump). Đầy đủ 18 hệ khắc chế, Mega / Z-Moves / Dynamax / Terastal, Năng lực Aura, Câu cá (Old/Good/Super Rod), Làm thêm kiếm Pokédollar (₽) và đồng bộ dexId chuẩn National Pokédex.',
      atmosphere:
        'VD: Tươi sáng, kỳ thú, đậm sắc màu phiêu lưu tuổi trẻ, đời sống gắn kết với Pokémon xen lẫn những trận đấu kịch tính',
      eraLabel: 'VD: Liên Đoàn Lịch · Mùa Xuân · Thị trấn Pallet / Mesagoza',
      mcRole:
        'VD: Sinh viên Đại học Pokémon / Tân binh Gym / Điều phối viên Contest / Nhà nghiên cứu / Ngư phủ',
      mcDesc:
        'VD: Mang theo Máy Pokédex Rotom đỏ rực, bộ 6 bóng Poké Ball cài thắt lưng và khát vọng khám phá khắp 5 Đại Khu cùng người bạn đồng hành đầu tiên.',
      openingScenario:
        'VD: 08:30 sáng nắng xuân dịu nhẹ, chuông Trung tâm Pokémon vừa ngân vang trong khi chiếc Máy Pokédex Rotom trong tay bạn khẽ rung lên báo hiệu lịch trình đầu tiên của ngày mới...',
    },
    quickIdeas: [
      'Sinh viên năm nhất Đại học Uva/Naranja khởi hành Săn Tìm Kho Báu cùng Sprigatito',
      'Tân binh Quan Đông vừa nhận Pikachu bắt đầu hành trình chinh phục 8 Hội Quán',
      'Điều phối viên trẻ ở Hearthome nuôi Feebas, vừa câu cá làm thêm vừa thi Contest',
    ],
    starterTemplate: {
      worldName: 'Đại Lục Liên Minh — Khởi Hành Mùa Xuân',
      setting:
        'Siêu đại lục Liên Đoàn thống nhất kết nối 5 Đại Khu Hành Chính bằng tàu cao tốc từ trường và Taxi Bay Corviknight. Nơi đây hội tụ các Trường Huấn Luyện, Đại Học Pokémon danh tiếng (Uva/Naranja, Blueberry, Celadon, Lumiose, Jubilife), hệ thống Hội Quán Gym, Đấu Trường Trình Diễn Contest, các điểm câu cá sông biển và đời sống sinh thái sống động của toàn bộ 1.025 loài Pokémon Gen 1–9.',
      rules:
        'Bám sát Từ điển Thế giới Pokémon Đại Lục Liên Minh (38 mục): Giữ nguyên tên tiếng Anh của loài Pokémon và chiêu thức; phân biệt Trận đấu Liên đoàn tiêu chuẩn (Sanctioned Battle) và Trận chiến hoang dã sinh tử (Reaper Battle); áp dụng 18 hệ khắc chế, Mega / Z-Moves / Dynamax / Terastal, Năng lực Aura; tiền tệ là Pokédollar (₽); cập nhật đầy đủ dexId (1–1025), EXP, mốc tiến hóa, 6 chỉ số, Đội hình 6 con, Kho PC và Pokédex trong <mvu_state>.',
      atmosphere:
        'Phiêu lưu kỳ thú, đời thường ấm áp giàu chi tiết sinh thái Pokémon xen lẫn những trận chiến chiến thuật mãn nhãn chuẩn Light Novel / Anime',
      dramaLevel: 'balanced',
      mc: {
        name: 'Minh Khôi',
        pronoun: 'tôi',
        role: 'Tân binh Huấn luyện viên / Sinh viên Đại học Pokémon',
        description:
          'Mang chiếc ba lô du hành gọn gàng, Máy Pokédex Rotom bên hông, ánh mắt tràn đầy tò mò với thế giới Pokémon rộng lớn và tinh thần bền bỉ trong từng trận đấu.',
        absentAtStart: false,
      },
      npcs: [
        {
          name: 'Giáo sư Samuel Oak',
          role: 'Nhà nghiên cứu danh tiếng phụ trách hướng dẫn tân binh & Pokédex',
          personality: 'Ôn hòa, uyên bác, hay khích lệ người trẻ khám phá thực địa.',
          appearance: 'Áo blouse nghiên cứu trắng khoác ngoài áo sơ mi nâu, nụ cười hiền hậu.',
          initialLocation: 'Viện Nghiên Cứu Pokémon',
          initialMood: 'Thân thiện',
        },
        {
          name: 'Y tá Joy',
          role: 'Quản lý Trung tâm Pokémon & Trạm kết nối Kho PC',
          personality: 'Tận tâm, chu đáo, luôn đặt sức khỏe Pokémon lên hàng đầu.',
          appearance: 'Đồng phục y tá trắng viền hồng, mũ chữ thập nhỏ và nụ cười rạng rỡ.',
          initialLocation: 'Trung tâm Pokémon địa phương',
          initialMood: 'Hòa nhã',
        },
        {
          name: 'Linh Đan',
          role: 'Điều phối viên trẻ kiêm bạn đồng hành cùng lứa',
          personality: 'Nhiệt huyết, tinh tế, yêu thích phối hợp chiêu thức Contest và nấu Poffin.',
          appearance: 'Áo khoác cardigan màu xanh nhạt, buộc tóc đuôi ngựa, đeo chiếc khăn lụa trắng.',
          initialLocation: 'Quảng trường Trung tâm',
          initialMood: 'Hào hứng',
        },
      ],
      openingScenario:
        '08:30 sáng mùa xuân, bầu trời đại lục trong vắt với đàn Pidgey và Fletchling lượn qua những mái nhà ngói đỏ. Máy Pokédex Rotom trong tay bạn khẽ phát sáng màn hình xanh lam, hiển thị Thẻ Liên Đoàn mới kích hoạt cùng tiếng kêu vui vẻ đầy háo hức của người bạn Pokémon đồng hành đầu tiên ngay bên cạnh.',
    },
  },
  {
    id: 'apocalypse',
    label: 'Mạt Thế · Băng Phong Toàn Cầu',
    shortDesc: 'Kỷ băng hà -40°C~-80°C, 4 tầng gia cảnh, 5 Bàn Tay Vàng & 7 tab MVU v3.1.3',
    usesEraLabel: true,
    timeHint:
      'Mặc định bắt đầu 01/03/2026 08:00 — Thời Kỳ Cảnh Báo (Còn Lại 30 Ngày trước khi Băng Phong Toàn Cầu bùng phát)',
    defaultClock: {
      year: 2026,
      month: 3,
      day: 1,
      hour: 8,
      minute: 0,
      eraLabel: 'Thời Kỳ Cảnh Báo · Còn Lại 30 Ngày',
    },
    defaultDramaLevel: 'intense',
    placeholders: {
      worldName: 'VD: Thành Phố Tân Hải · Băng Phong Toàn Cầu',
      setting:
        'VD: Tháng 3 năm 2026, đợt lạnh dị thường báo hiệu kỷ băng hà toàn cầu (-40°C đến -80°C) chỉ còn 30 ngày nữa sẽ giáng xuống. Bộ máy nhà nước và Kế Hoạch Hỏa Chủng vẫn đang vận hành, người dân bắt đầu tích trữ vật tư trong cơn lo âu ngầm...',
      rules:
        'VD: Nhiệt độ cực đoan -40°C~-80°C gây hạ thân nhiệt 4 giai đoạn, bão tuyết sử thi 7 ngày vùi lấp kiến trúc, nguy cơ ngộ độc CO khi đốt than kín. 5 Bàn Tay Vàng cấp S (tối đa Lv.10) bị loại trừ khi chọn Gia Cảnh Tầng Đỉnh. Bộ máy nhà nước, quân đội và các khu tị nạn vẫn hoạt động.',
      atmosphere:
        'VD: Tả thực u lạnh, căng thẳng sinh tồn, đan xen giữa trật tự sụp đổ chậm rãi và dục vọng nhân tính',
      eraLabel: 'VD: Thời Kỳ Cảnh Báo · Còn Lại 30 Ngày',
      mcRole:
        'VD: Kỹ sư điện lực / Nhân viên văn phòng / Chủ doanh nghiệp / Con cháu thế hệ thứ ba',
      mcDesc:
        'VD: 25 tuổi, điềm tĩnh, nhạy bén trước những bản tin thời tiết bất thường, bắt đầu lên kế hoạch tích trữ vật tư và gia cố nơi ẩn náu trước khi tuyết phủ kín thành phố.',
      openingScenario:
        'VD: 08:00 sáng ngày 1 tháng 3 năm 2026, bản tin khí tượng quốc tế liên tục cảnh báo xoáy cực bất thường. Còn đúng 30 ngày trước khi Băng Phong Toàn Cầu chính thức ập xuống...',
    },
    quickIdeas: [
      '30 ngày đếm ngược tích trữ vật tư với Không Gian Chứa Đồ',
      'Gia cảnh Tầng Đỉnh vận hành khu tị nạn ngầm trước kỷ băng hà',
      'Khởi đầu Toa Cuối trên Chuyến Tàu Tuyết Quốc (Snowpiercer DLC)',
    ],
    starterTemplate: {
      worldName: 'Băng Phong Toàn Cầu · 2026',
      setting:
        'Ngày 1 tháng 3 năm 2026, bầu khí quyển Trái Đất xuất hiện dị biến xoáy cực không thể đảo ngược. Dự báo trong đúng 30 ngày tới, kỷ băng hà toàn cầu với nhiệt độ -40°C đến -80°C và những trận bão tuyết kéo dài nhiều ngày sẽ giáng xuống. Bộ máy nhà nước vẫn đang vận hành, Kế Hoạch Hỏa Chủng âm thầm kích hoạt, và chỉ duy nhất nhân vật chính nắm giữ cơ hội định đoạt số phận.',
      rules:
        'Sinh tồn thực tế khắc nghiệt: hạ thân nhiệt 4 cấp độ, bão tuyết sử thi 7 ngày, sụp đổ mái nhà do áp lực tuyết, ngộ độc khí CO, cướp đoạt và biến chất nhân tính. Các địa điểm lớn cần đánh dấu Ghi Chép Khám Phá. Gia cảnh 4 tầng loại trừ với Bàn Tay Vàng cấp S (Tầng Đỉnh bắt buộc Không có Bàn Tay Vàng).',
      atmosphere:
        'U lạnh, tả thực, giàu áp lực sinh tồn nhưng có chiều sâu nhân tâm và chiến lược xây dựng khu tị nạn',
      dramaLevel: 'intense',
      mc: {
        name: 'Lâm Thần',
        pronoun: 'tôi',
        role: 'Nhân viên văn phòng',
        description:
          '25 tuổi, bình tĩnh và quyết đoán, nhận ra dấu hiệu tận thế sớm hơn phần lớn cư dân thành phố.',
        absentAtStart: false,
      },
      npcs: [],
      openingScenario:
        '08:00 sáng ngày 1 tháng 3 năm 2026 — Thời Kỳ Cảnh Báo (Còn lại 30 ngày trước khi Băng Phong Toàn Cầu bùng phát). Ngoài cửa sổ, những cơn gió lạnh dị thường quét qua bầu trời xám chì, trong khi bản tin sáng nhắc đến hiện tượng giảm nhiệt đột ngột trên toàn cầu.',
    },
  },
  {
    id: 'urban',
    label: 'Hiện đại / Đô thị',
    shortDesc: 'Thương trường, phố đêm, công sở & bí ẩn',
    usesEraLabel: false,
    timeHint: 'Gợi ý ngày/giờ cụ thể theo nhịp sống thành phố hiện đại',
    defaultClock: {
      year: 2025,
      month: 10,
      day: 18,
      hour: 19,
      minute: 45,
      eraLabel: '',
    },
    defaultDramaLevel: 'balanced',
    placeholders: {
      worldName: 'VD: Tầng 48 Khu Tài Chính',
      setting:
        'VD: Trung tâm đô thị không ngủ với những tòa tháp kính, quán bar jazz tầng thượng và những thương vụ thâu tóm ngầm...',
      rules:
        'VD: Thực tế hiện đại, pháp luật và quyền lực tài chính đan xen; thông tin nội bộ và mạng lưới quan hệ quyết định thắng bại.',
      atmosphere: 'VD: Sắc nét, hiện đại, ánh đèn neon hắt trên cửa kính mưa',
      eraLabel: 'VD: Quý IV · Tuần chốt thương vụ (tùy chọn)',
      mcRole: 'VD: Cố vấn chiến lược / Phóng viên điều tra / Điều hành trẻ',
      mcDesc:
        'VD: Vest tối màu cắt may gọn gàng, nói chuyện ngắn gọn đúng trọng tâm, luôn giữ bình tĩnh dưới áp lực.',
      openingScenario:
        'VD: Đèn thành phố lên sáng rực lúc 19:45, một tập hồ sơ mật không đề tên người gửi bất ngờ xuất hiện trên bàn làm việc...',
    },
    quickIdeas: [
      'Thương vụ thâu tóm ngầm tại tầng 48 khu tài chính',
      'Quán bar jazz ẩn mình giữa trung tâm thành phố đêm mưa',
      'Nhóm điều tra tư nhân lần theo vụ mất tích kỳ lạ',
    ],
    starterTemplate: {
      worldName: 'Ánh Đèn Tầng 48',
      setting:
        'Khu trung tâm tài chính sầm uất về đêm, nơi các tập đoàn công nghệ, quỹ đầu tư và quán lounge bí mật trên sân thượng là điểm hẹn của những cuộc đàm phán triệu đô.',
      rules:
        'Hoàn toàn thực tế hiện đại. Mọi quyết định chịu ràng buộc bởi hợp đồng, truyền thông, luật pháp và lợi ích giữa các phe cổ đông.',
      atmosphere: 'Hiện đại, sắc sảo, căng nhẹ nhưng tinh tế',
      dramaLevel: 'balanced',
      mc: {
        name: 'Hoàng Nam',
        pronoun: 'tôi',
        role: 'Cố vấn chiến lược độc lập',
        description:
          '29 tuổi, sơ mi tối màu không cà vạt, phong thái điềm đạm, giỏi đọc vị đối phương qua chi tiết nhỏ.',
        absentAtStart: false,
      },
      npcs: [
        {
          name: 'Lan Anh',
          role: 'Giám đốc pháp chế tập đoàn',
          personality: 'Sắc bén, nguyên tắc, khó tin người nhưng cực kỳ sòng phẳng.',
          appearance: 'Blazer đen dáng dài, tóc búi thấp gọn gàng, ánh mắt thẳng thắn.',
          initialLocation: 'Phòng họp kính tầng 48',
          initialMood: 'Tập trung',
        },
        {
          name: 'Đức Minh',
          role: 'Chủ quán jazz lounge kiêm người nắm tin giới đầu tư',
          personality: 'Trầm ổn, hài hước kín đáo, luôn biết ai vừa gặp ai tối nay.',
          appearance: 'Gile xám đậm, tay áo xắn gọn, phong thái ung dung.',
          initialLocation: 'Quầy rượu tầng thượng',
          initialMood: 'Thư thái',
        },
      ],
      openingScenario:
        '19:45 tối Thứ Bảy, mưa lất phất trượt dài trên mặt kính tầng 48. Màn hình điện thoại sáng lên với một tin nhắn hẹn gặp gấp trong phòng lounge riêng sau 15 phút nữa.',
    },
  },
  {
    id: 'fantasy',
    label: 'Kỳ ảo / Giả tưởng',
    shortDesc: 'Ma pháp, học viện, lục địa & dị giới',
    usesEraLabel: true,
    timeHint: 'Gợi ý kỷ nguyên / năm giả tưởng kèm ngày giờ để theo dõi liên tục',
    defaultClock: {
      year: 1482,
      month: 9,
      day: 1,
      hour: 9,
      minute: 0,
      eraLabel: 'Kỷ nguyên Tinh Hải · Năm 1482 · Mùa Thu Khai Giảng',
    },
    defaultDramaLevel: 'intense',
    placeholders: {
      worldName: 'VD: Học Viện Ma Pháp Tháp Bạc',
      setting:
        'VD: Thành phố cảng xây quanh ngọn tháp tinh thể cổ, nơi các học giả, pháp sư và thợ săn di tích cùng tồn tại giữa làn sương ma lực...',
      rules:
        'VD: Ma pháp tuân theo nguyên lý cân bằng và tiêu hao tinh thần lực; cổ vật cấm bị Hội Đồng Tháp giám sát chặt.',
      atmosphere: 'VD: Kỳ vĩ, huyền ảo, pha chút bí ẩn cổ xưa',
      eraLabel: 'VD: Kỷ nguyên Nhật Thực · Năm 309 · Tuần Trăng Non',
      mcRole: 'VD: Học viên năm nhất mang ấn ký lạ / Thợ chế tạo cổ khí',
      mcDesc:
        'VD: Áo choàng vải dạ xanh đậm cài trâm đồng, đôi mắt phản chiếu ánh sáng mờ khi cảm ứng ma lực.',
      openingScenario:
        'VD: Tiếng chuông đồng trên đỉnh Tháp Bạc ngân vang lúc 09:00 sáng, báo hiệu cánh cổng học viện mở ra đón lứa học viên mới...',
    },
    quickIdeas: [
      'Học viện ma pháp mùa khai giảng đầy bí ẩn',
      'Thành phố cảng cổ nơi phép thuật đang dần suy tàn',
      'Hiệp hội thợ săn di tích dưới lòng lục địa bay',
    ],
    starterTemplate: {
      worldName: 'Thành Phố Tháp Bạc',
      setting:
        'Một đô thị xây trên vách đá ven biển xoay quanh Tháp Bạc cổ đại — trung tâm nghiên cứu ma pháp, chế tạo cổ khí và giao thương giữa các vương quốc trên lục địa.',
      rules:
        'Mọi phép thuật đều cần ma lực và vật dẫn; lạm dụng sẽ gây phản phệ tinh thần. Các di tích cổ thuộc quyền quản lý nghiêm ngặt của Hội Đồng Tháp.',
      atmosphere: 'Huyền ảo, hùng vĩ, ánh nắng biển hòa cùng bụi tinh thể phát sáng',
      dramaLevel: 'balanced',
      mc: {
        name: 'Aiden',
        pronoun: 'tôi',
        role: 'Học giả trẻ chuyên phục chế cổ khí',
        description:
          'Áo khoác dài màu xanh đá, đeo túi da đựng đá dẫn ma lực, điềm tĩnh và tò mò trước mọi bí mật cổ đại.',
        absentAtStart: false,
      },
      npcs: [
        {
          name: 'Seraphina',
          role: 'Trợ giảng phân viện Tinh Chiêm',
          personality: 'Kiêu hãnh nhưng tận tâm, nói chuyện chuẩn mực và có trực giác rất mạnh.',
          appearance: 'Áo choàng trắng viền chỉ bạc, tóc bạch kim dài tết nửa đầu, cầm quyền trượng tinh thể nhỏ.',
          initialLocation: 'Sảnh vòm tinh đồ',
          initialMood: 'Nghiêm túc',
        },
        {
          name: 'Kaelen',
          role: 'Thợ săn di tích tự do',
          personality: 'Phóng khoáng, liều lĩnh có tính toán, biết mọi lối tắt trong khu chợ đêm.',
          appearance: 'Áo da nâu sờn vai, găng tay khảm phù văn mờ, nụ cười nửa miệng.',
          initialLocation: 'Quảng trường Cổng Biển',
          initialMood: 'Tò mò',
        },
      ],
      openingScenario:
        'Đúng 09:00 sáng ngày đầu thu, tiếng chuông pha lê từ đỉnh Tháp Bạc ngân vang khắp bến cảng. Trong xưởng phục chế nhỏ, một mảnh cổ khí tưởng đã tắt lịm hàng trăm năm bỗng phát ra nhịp sáng yếu ớt.',
    },
  },
  {
    id: 'scifi',
    label: 'Khoa Học Viễn Tưởng · Cyberpunk 2099',
    shortDesc:
      'Siêu đô thị thẳng đứng Tân Cửu Long năm 2099 — cấy ghép cơ thể Cyberware, hack mạng thần kinh, nhận hợp đồng Fixer, sinh tồn giữa 5 Đại Tập Đoàn và ranh giới Loạn Thần Cyber.',
    usesEraLabel: true,
    timeHint:
      'Mốc năm 2099 tại Siêu đô thị thẳng đứng Tân Cửu Long (mặc định 23:15 · Đêm mưa axit, đồng bộ 24h)',
    defaultClock: {
      year: 2099,
      month: 11,
      day: 17,
      hour: 23,
      minute: 15,
      eraLabel: 'Tân Cửu Long 2099 · Đêm Mưa Axit',
    },
    defaultDramaLevel: 'intense',
    placeholders: {
      worldName: 'VD: Tân Cửu Long 2099 · Đêm Mưa Axit',
      setting:
        'VD: Siêu đô thị thẳng đứng Tân Cửu Long năm 2099 chia 3 tầng rõ rệt — Tầng Mây xa hoa của 5 Đại Tập Đoàn, Tầng Phố Neon ngập biển quảng cáo 3D & hợp đồng Fixer, và Tầng Cống Ngầm nơi chợ đen Ripperdoc cùng băng đảng sinh tồn dưới mưa axit...',
      rules:
        'VD: Cấy ghép Cyberware tăng sức mạnh nhưng tiêu hao Nhân Tính (0–100%); khi Nhân Tính tụt dưới 30% sẽ xuất hiện triệu chứng Loạn Thần Cyber (ảo giác, mất kiểm soát, cần thuốc ức chế). Giao dịch bằng Credits (CR), uy tín đường phố quyết định tầm hợp đồng Fixer; đồng bộ Thiết Bị Đầu Cuối Neural-Link qua <UpdateVariable><JSONPatch> cuối mỗi lượt.',
      atmosphere:
        'VD: Sci-Fi Noir lạnh lùng, ướt đẫm mưa axit, tương phản ánh neon xanh-hồng, mùi ozone và áp lực sinh tồn giữa 5 Đại Tập Đoàn',
      eraLabel: 'VD: Tân Cửu Long 2099 · Đêm Mưa Axit Khu 4',
      mcRole:
        'VD: Lính Đánh Thuê Phố Đèn Đỏ / Hacker Mũ Đen / Cựu Đặc Vụ Tập Đoàn / Bác Sĩ Chợ Đen',
      mcDesc:
        'VD: Khoác áo trenchcoat chống axit cổ dựng, ánh sáng xanh nhạt hắt ra từ giao diện thần kinh sau gáy, mang 1 thiết bị cấy ghép khởi đầu và khoản nợ nhỏ với chợ đen.',
      openingScenario:
        'VD: 23:15 dưới cơn mưa axit dày đặc ở Tầng Phố Neon Tân Cửu Long, ánh đèn quảng cáo 3D phản chiếu trên vũng nước dầu thì kênh Neural-Link mã hóa đột ngột đổ chuông — Fixer Lão Quạ gửi tới một hợp đồng trả 6.000 Credits ngay trong đêm...',
    },
    quickIdeas: [
      'Lính đánh thuê Phố Đèn Đỏ nhận hợp đồng đánh cắp dữ liệu từ xe áp tải Kurosawa Heavy',
      'Hacker Mũ Đen lần theo dấu vết tường lửa Đen của Nexus Net dưới Tầng Cống Ngầm',
      'Cựu đặc vụ Aether Corp đào tẩu với con chip bí mật và bị truy sát giữa đêm mưa axit',
    ],
    starterTemplate: {
      worldName: 'Tân Cửu Long 2099 · Biên Giới Thần Kinh',
      setting:
        'Siêu đô thị thẳng đứng Tân Cửu Long năm 2099 cao hơn hai cây số, bị chia cắt thành ba tầng riêng biệt: Tầng Mây của 5 Đại Tập Đoàn (Aether Corp, BioSyn, Kurosawa Heavy, Nexus Net, OmniBank), Tầng Phố Neon sầm uất của lính đánh thuê, Fixer và quán mì tổng hợp, và Tầng Cống Ngầm ẩm ướt ngập mưa axit với chợ đen Ripperdoc cùng các băng đảng đường phố.',
      rules:
        'Mọi cấy ghép Cyberware đều làm tăng Tổng tải cấy ghép và bào mòn Nhân Tính (0–100%); tụt dưới 30% sẽ kích phát triệu chứng Loạn Thần Cyber (ảo giác âm thanh/hình ảnh, cơn bốc đồng cơ khí). Tiền Tín Dụng (Credits), Uy tín Đường phố, 4 khe Cyberware (Thị giác · Thần kinh · Vũ khí · Hệ điều hành Deck), Hợp đồng Fixer và Danh vọng 5 Tập Đoàn được theo dõi chặt chẽ trên Thiết Bị Đầu Cuối Neural-Link.',
      atmosphere:
        'Sci-Fi Noir lạnh lùng, giàu chi tiết công nghệ phần cứng, ánh đèn neon xuyên qua làn mưa axit và hơi khói cống ngầm.',
      dramaLevel: 'intense',
      mc: {
        name: 'V (Kaito)',
        pronoun: 'Tôi',
        role: 'Lính Đánh Thuê Phố Đèn Đỏ · Tầng Phố Neon',
        description:
          '25 tuổi, khoác áo jacket tổng hợp chống axit cổ cao, cổng cắm Neural-Link ánh lên tia sáng lạnh sau gáy, sống bằng những hợp đồng mật của Fixer giữa lằn ranh máu thép và nhân tính.',
        absentAtStart: false,
      },
      npcs: [
        {
          name: 'Lão Quạ (Fixer Khu 4)',
          role: 'Fixer môi giới hợp đồng ngầm · Tầng Phố Neon',
          personality:
            'Thực dụng, giữ chữ tín tuyệt đối trong giao dịch Credits, không bao giờ hỏi chuyện riêng nhưng luôn nắm trước tin mật của 5 Đại Tập Đoàn.',
          appearance:
            'Trung niên tóc muối tiêu, mắt trái thay bằng thấu kính đồng thau cũ kỹ, luôn ngồi trong buồng kính cách âm quán bar Quạ Đen.',
          initialLocation: 'Quán Bar Quạ Đen · Tầng Phố Neon',
          initialMood: 'Điềm tĩnh',
        },
        {
          name: 'Bác Sĩ Tĩnh (Dr. Lin)',
          role: 'Ripperdoc chợ đen · Chuyên chỉnh cấy ghép & bán thuốc ức chế',
          personality:
            'Cộc cằn ngoài miệng nhưng tay nghề phẫu thuật cực chuẩn, kiên quyết cảnh báo khách hàng mỗi khi chỉ số Nhân Tính xuống thấp.',
          appearance:
            'Áo choàng phẫu thuật dính vết dầu máy, cặp kính hiển vi điện tử gập trên trán, bàn tay cơ khí 6 ngón độ chính xác cao.',
          initialLocation: 'Phòng khám ngầm Tầng Cống Ngầm · Hẻm 9',
          initialMood: 'Tập trung',
        },
      ],
      openingScenario:
        '23:15 ngày 17/11/2099 tại Tầng Phố Neon Tân Cửu Long. Mưa axit rơi rào rào lên mái che nhựa đục của quán mì tổng hợp bên cầu vượt số 4, nhuộm loang ánh biển hiệu 3D của Aether Corp và Kurosawa Heavy trên mặt đường ngập nước dầu. Ngay lúc tiếng còi phi thuyền tuần tra quét qua phía trên, giao diện Neural-Link trong tầm nhìn của bạn lóe sáng một đường truyền mã hóa cấp độ 3 — giọng khàn lạnh của Fixer Lão Quạ vang trực tiếp trong ốc tai: "Còn thức không? Có một gói hàng BioSyn bị rớt khỏi tuyến vận chuyển ở ga hàng hóa Tầng Cống Ngầm. Sáu nghìn Credits tươi, nhưng đám đội dọn dẹp tập đoàn chỉ mất hai mươi phút nữa để khóa hiện trường."',
    },
  },
  {
    id: 'webnovel',
    label: 'Theo Đuổi Ước Mơ Tại Khởi Điểm (Văn Học Mạng)',
    shortDesc:
      'Mô phỏng sự nghiệp tác giả văn học mạng Trung Quốc — sáng tác tiểu thuyết, đàm phán biên tập viên Mật Ong, theo dõi số liệu hậu đài Khởi Điểm / Tấn Giang / Phiên Xoay, nhận nhuận bút & vươn tới Bạch Kim Đại Thần.',
    usesEraLabel: true,
    timeHint:
      'Mốc thời gian hiện đại tại Trung Quốc (mặc định 2024-09-01 20:00 — tự động đồng bộ lịch ra mắt các nền tảng Khởi Điểm, Tấn Giang, Phiên Xoay, Thất Miêu)',
    defaultClock: {
      year: 2024,
      month: 9,
      day: 1,
      hour: 20,
      minute: 0,
      eraLabel: 'Kỷ nguyên Văn Học Mạng 2024 · Mùa thu gõ chữ',
    },
    defaultDramaLevel: 'balanced',
    placeholders: {
      worldName: 'VD: Theo Đuổi Ước Mơ Tại Khởi Điểm · Hành Trình Bạch Kim',
      setting:
        'VD: Thực tại Trung Quốc đương đại — căn phòng trọ nhỏ bên ánh đèn bàn, hậu đài tác giả Khởi Điểm Trung Văn Võng, nhóm WeChat với biên tập viên Mật Ong, diễn đàn Long Không và những đêm thức trắng chạy chữ kiếm tiền toàn cần...',
      rules:
        'VD: Kiến trúc Ba Trạng Thái (Tầng Hiện Thực tối đa 5 câu ngôi thứ 3 · Tầng Tiểu Thuyết là chính văn của tác phẩm đang viết · Trạng Thái Thảo Luận cùng trợ lý Bánh Rán/Thang Viên); tuân thủ công thức chia nhuận bút thực tế, giai đoạn khởi động lạnh 50.000 chữ và đồng bộ Hồ Sơ Tác Giả & Sáng Tác HUD cuối mỗi lượt.',
      atmosphere:
        'VD: Chân thực, hóm hỉnh xen lẫn nhiệt huyết gõ chữ, áp lực số liệu truy độc / đặt mua và niềm vui khi thấy độc giả tranh luận trên Long Không',
      eraLabel: 'VD: Năm 2024 · Giai đoạn Khởi Động Lạnh 5 Vạn Chữ',
      mcRole: 'VD: Tác giả tân binh 18 tuổi / Tay bút bán thời gian tại Khởi Điểm',
      mcDesc:
        'VD: Tác giả trẻ 18 tuổi, gầy gò nhưng ánh mắt rực lửa, ngồi trước chiếc laptop cũ với ly cà phê hòa tan và bản đại cương mới tinh.',
      openingScenario:
        'VD: 20:00 tối Chủ nhật ngày 01/09/2024, tiếng quạt tản nhiệt laptop rì rầm bên khung cửa sổ. Bạn vừa hoàn tất phần thiết lập đại cương cho cuốn sách mới, khung chat trợ lý viết lách và thông báo hậu đài tác giả đang nhấp nháy chờ chương mở màn đầu tiên...',
    },
    quickIdeas: [
      'Tân binh 18 tuổi mở sách Huyền Huyễn đầu tay trên Khởi Điểm Trung Văn Võng',
      'Tác giả nữ tần viết Cổ Ngôn Quyền Mưu trên Tấn Giang Văn Học Thành',
      'Tay bút chuyển sang viết Sảng Văn Đô Thị miễn phí trên Phiên Xoay Tiểu Thuyết',
    ],
    starterTemplate: {
      worldName: 'Theo Đuổi Ước Mơ Tại Khởi Điểm · Đêm Gõ Chữ Đầu Tiên',
      setting:
        'Trung Quốc đương đại — nơi hàng triệu con chữ mỗi ngày định đoạt giấc mơ Bạch Kim Đại Thần hoặc cái kết "thái giám" đứt gánh giữa đường. Trong căn phòng thuê nhỏ gọn với bàn phím cơ gõ lạch cạch, tác giả trẻ bước vào cuộc đua khốc liệt của ngành văn học mạng: từ 50.000 chữ khởi động lạnh, những lần nín thở chờ đánh giá S/A/B/C/D từ biên tập viên Mật Ong, cuộc chiến giữ nhịp 4.000 chữ mỗi ngày để nhận tiền toàn cần, đến khoảnh khắc sách lên VIP và khuấy đảo diễn đàn Long Không.',
      rules:
        'Vận hành nghiêm ngặt theo Kiến Trúc Ba Trạng Thái: Tầng Hiện Thực (tác giả ngoài đời, tối đa 5 câu/lượt chuyển cảnh, ngôi thứ 3), Tầng Tiểu Thuyết (chính văn tác phẩm đang viết, tác giả không tự xuyên vào), và Trạng Thái Thảo Luận (trao đổi với trợ lý Bánh Rán hoặc Thang Viên). Tiền nhuận bút tuân thủ độ trễ kết toán và khung doanh thu thực tế; mọi tin nhắn WeChat, hậu đài, diễn đàn hiển thị qua <fate_ui>.',
      atmosphere:
        'Chân thực đời sống tác giả mạng, hài hước duyên dáng cùng biên tập viên Mật Ong, căng thẳng trước số liệu truy độc và bùng nổ cảm xúc khi viết cao trào tiểu thuyết.',
      dramaLevel: 'balanced',
      mc: {
        name: 'Lâm Mặc',
        pronoun: 'Tôi',
        role: 'Tác giả tân binh · Khởi Điểm Trung Văn Võng',
        description:
          '18 tuổi, mặc áo hoodie xám bạc màu, ngón tay quen nhịp gõ phím nhanh, ánh mắt vừa có chút ngây thơ của tân binh vừa ấp ủ tham vọng viết nên một bộ đại trường thiên vạn người theo dõi.',
        absentAtStart: false,
      },
      npcs: [],
      openingScenario:
        '20:00 tối Chủ nhật ngày 01 tháng 09 năm 2024. Ánh sáng màn hình laptop hắt lên bàn gỗ nhỏ phủ đầy giấy nháp ghi chú cảnh giới và tuyến nhân vật. Trên hậu đài tác giả Khởi Điểm Trung Văn Võng, cuốn sách đầu tay vừa được tạo khung hồ sơ, đồng hồ đếm ngược 50.000 chữ khởi động lạnh đã bắt đầu, còn góc dưới màn hình vừa bật lên cửa sổ trò chuyện của trợ lý viết lách AI.',
    },
  },
  {
    id: 'tycoon',
    label: 'Thương Trường · Đế Chế Tài Chính & Công Nghệ',
    shortDesc:
      'Xây dựng đế chế công nghệ & tài chính toàn cầu, đánh chứng khoán, gọi vốn kỳ lân, thâu tóm M&A, đầu tư Showbiz/Bóng đá/Esports và giới thượng lưu (2 chế độ Thực Chiến / Hệ Thống Dắt Mối).',
    usesEraLabel: true,
    timeHint:
      'Tự do chọn năm khởi đầu (mặc định 2026, hỗ trợ các mốc sóng vàng 2010, 2015, 2020) tại Silicon Valley, Phố Wall, Seoul, Thượng Hải hoặc Việt Nam',
    defaultClock: {
      year: 2026,
      month: 9,
      day: 1,
      hour: 9,
      minute: 0,
      eraLabel: 'Kỷ nguyên Tài Chính & Công Nghệ 2026',
    },
    defaultDramaLevel: 'balanced',
    placeholders: {
      worldName: 'VD: Đế Chế Công Nghệ & Tài Chính Toàn Cầu 2026',
      setting:
        'VD: Từ văn phòng gara ở Silicon Valley hoặc sàn giao dịch Phố Wall (NASDAQ/NYSE), Seoul (KOSPI), Thượng Hải (HKEX/SSE), TP.HCM (HOSE) — nơi các tập đoàn Big Tech, quỹ Sequoia/BlackRock, tứ đại Chaebol và thương vụ liên ngành Showbiz/Bóng đá/Esports va chạm từng phút...',
      rules:
        'VD: Chỉ sử dụng tập đoàn, quỹ đầu tư, tỷ phú, minh tinh, CLB bóng đá và đội tuyển Esports đời thật; vận hành đúng chế độ Thực Chiến (thuần bản lĩnh kinh tế, không bàn tay vàng) hoặc Hệ Thống Dắt Mối; đồng bộ bảng HUD 💼 [TYCOON · ĐẾ CHẾ TÀI CHÍNH & CÔNG NGHỆ HUD] và <mvu_state> cuối mỗi lượt.',
      atmosphere:
        'VD: Sắc lạnh bàn đàm phán Phố Wall, hừng hực khí thế khởi nghiệp kỳ lân và xa hoa đẳng cấp giới thượng lưu toàn cầu',
      eraLabel: 'VD: Năm 2026 · Mùa Gọi Vốn & Sóng Công Nghệ AI',
      mcRole:
        'VD: Founder khởi nghiệp từ gara / Cá mập Quỹ Đầu Tư / Thiếu gia Chaebol / Chủ tịch Đầu tư Thiên thần',
      mcDesc:
        'VD: Phong thái tự tin, đầu óc sắc bén với dòng tiền và định giá cổ phần, khoác vest may đo gọn gàng bước vào phòng họp nhà đầu tư.',
      openingScenario:
        'VD: 09:00 sáng tại văn phòng kính nhìn ra đại lộ trung tâm tài chính, bảng điện tử NASDAQ vừa mở phiên đỏ rực trong khi email phản hồi từ đối tác quỹ đầu tư lớn bất ngờ bật sáng trên màn hình...',
    },
    quickIdeas: [
      'Founder khởi nghiệp từ gara với $100K ở Silicon Valley gọi vốn Seed từ Sequoia / a16z',
      'Cá mập Phố Wall dùng $3M thực hiện phi vụ bán khống và thâu tóm thù địch trên sàn NYSE',
      'Thiếu gia tài phiệt Seoul mở Family Office đầu tư vào AI, K-Pop và CLB Ngoại Hạng Anh',
    ],
    starterTemplate: {
      worldName: 'Đế Chế Thương Trường · Sóng Vốn Toàn Cầu',
      setting:
        'Thế giới tài chính và công nghệ đương đại kết nối xuyên lục địa từ Silicon Valley, Phố Wall (New York) tới Seoul (Gangnam), Thượng Hải (Phố Đông) và TP.HCM. Sau làn sóng AI và tái cấu trúc vốn toàn cầu, mọi cuộc chơi từ gọi vốn Pre-Seed trong gara, đánh cổ phiếu trên NASDAQ/NYSE, bán khống chấn động thị trường, đấu đá hội đồng quản trị Chaebol cho đến thâu tóm hãng giải trí, CLB bóng đá châu Âu hay suất franchise Esports đều quyết định bởi dòng tiền, tầm nhìn và nhân mạch.',
      rules:
        '100% tên tập đoàn, ngân hàng, quỹ đầu tư, sàn chứng khoán, tỷ phú, minh tinh, siêu mẫu, CLB và đội tuyển phải là tên đời thật (ngoại trừ công ty riêng và nhân vật gốc của nhân vật chính). Tôn trọng tuyệt đối chế độ đã chọn (Thực Chiến không hệ thống hoặc Hệ Thống Dắt Mối chỉ bật khi được chọn) và đồng bộ chính xác bảng HUD 9 dòng cùng <mvu_state> cuối mỗi lượt.',
      atmosphere:
        'Thực tế sắc sảo, nhịp đàm phán căng thẳng nơi phòng họp kính xen lẫn ánh đèn xa hoa tại các buổi tiệc thượng lưu và thảm đỏ quốc tế.',
      dramaLevel: 'balanced',
      mc: {
        name: 'Trần Minh Khải',
        pronoun: 'Tôi',
        role: 'Founder & CEO · Aetheris Labs',
        description:
          '24 tuổi, ánh mắt tỉnh táo và sắc bén của dân kỹ thuật chuyển sang thương trường, ăn mặc gọn gàng chỉn chu, giữ đầu lạnh khi đối mặt với những câu hỏi hóc búa từ các quỹ đầu tư mạo hiểm.',
        absentAtStart: false,
      },
      npcs: [],
      openingScenario:
        '09:00 sáng ngày 01/09/2026 tại khu văn phòng khởi nghiệp ở Silicon Valley. Trên màn hình laptop, bản demo sản phẩm lõi vừa chạy xong bài kiểm tra tải cuối cùng, trong khi hộp thư đến bất ngờ hiện thông báo lịch hẹn cà phê trực tiếp kéo dài 20 phút với một đối tác đầu tư cấp cao từ Sand Hill Road vào đầu giờ chiều nay.',
    },
  },
  {
    id: 'sandbox_god',
    label: 'Chăn Nuôi Toàn Nhân Loại · Sa Bàn Sáng Thế',
    shortDesc:
      'Sáng thế trong vườn đồi 100 mẫu Đồng Thành với Trùng Sào Phó Não — điều tiết Đại Sa Bàn văn minh (Babylon/Vu Sư/Tu Tiên), mở Tiểu Sa Bàn "Bào Tử Tiến Hóa" kéo game thủ Trái Đất vào cày gen, 5 Slot Gene & chinh phục cảnh giới Cấp 1–12.',
    usesEraLabel: true,
    timeHint:
      'Mốc thời gian hiện thực tại vườn đồi Đồng Thành (mặc định 2024-09-01 09:00), Đại Sa Bàn hỗ trợ gia tốc 100x / 10.000x / 1:1',
    defaultClock: {
      year: 2024,
      month: 9,
      day: 1,
      hour: 9,
      minute: 0,
      eraLabel: 'Hiện Thực Đồng Thành · Khởi Nguyên Trùng Sào',
    },
    defaultDramaLevel: 'balanced',
    placeholders: {
      worldName: 'VD: Sa Bàn Sáng Thế · Vườn Đồi Trùng Sào Đồng Thành',
      setting:
        'VD: Trên thực tế là căn nhà cũ và vườn đồi 100 mẫu yên tĩnh ở vùng quê Đồng Thành; bên dưới Màn Chắn Sinh Học ngoài sân là Đại Sa Bàn diễn hóa hàng nghìn năm văn minh Babylon, Vu Sư và Tu Tiên, cùng hồ Tiểu Sa Bàn 30m² kết nối mạng Internet...',
      rules:
        'VD: Ký chủ chỉ dung nạp tối đa 5 Slot Gene (Slot 1 là chủng tộc gốc, ép Slot 6 sẽ nổ tan xác trừ khi hợp nhất ở Thập Giai); thu hoạch Gen, Công pháp và Hương Hỏa từ văn minh Sa Bàn; xuất đủ bảng HUD 🧬 [TRÙNG SÀO PHÓ NÃO · SÁNG THẾ SA BÀN HUD] và <mvu_state> cuối mỗi lượt.',
      atmosphere:
        'VD: Giao thoa giữa bình dị điền viên ngoài đời thực, sử thi sáng thế vĩ mô và chất hài hước bựa của cộng đồng game thủ Đệ Tứ Thiên Tai',
      eraLabel: 'VD: Khởi Nguyên Trùng Sào · Vườn Đồi Đồng Thành',
      mcRole: 'VD: Chủ Nhân Trùng Sào · Sáng Thế Chủ Sa Bàn (Cựu nhân viên văn phòng về quê)',
      mcDesc:
        'VD: Chàng trai trẻ rời thành phố về tiếp quản vườn đồi 100 mẫu ở Đồng Thành với ¥40,000 tệ tiết kiệm, mang trong mình Trùng Sào Phó Não cộng sinh và tham vọng tiến hóa xuyên giới hạn 5 Slot Gene.',
      openingScenario:
        'VD: 09:00 sáng tại căn nhà cũ giữa vườn đồi 100 mẫu xanh rì ở Đồng Thành. Sau cơn choáng váng vì dung hợp Trùng Sào Phó Não, màn chắn sinh học trong suốt vừa khép kín khoảnh đất sau vườn — bên trong, những bào tử đầu tiên đang cựa quậy dưới đồng hồ gia tốc 100 lần...',
    },
    quickIdeas: [
      'Khởi nguyên Trùng Sào: vừa về vườn đồi 100 mẫu Đồng Thành với ¥40,000 tệ, dựng Màn Chắn Sinh Học',
      'Kỷ nguyên Babylon & Vu Sư: dùng Hóa Thân Ngỗng Trắng Ba Mắt giáng lâm truyền Minh Tưởng Thuật cho Gilgamesh',
      'Khai mở Tiểu Sa Bàn "Bào Tử Tiến Hóa" 30m² lôi kéo game thủ Trái Đất làm cu li diễn hóa Gen',
    ],
    starterTemplate: {
      worldName: 'Chăn Nuôi Toàn Nhân Loại · Vườn Đồi Sáng Thế',
      setting:
        'Ở vùng quê yên bình Đồng Thành, khu vườn đồi rộng 100 mẫu (66.667 m²) tưởng chừng bình dị lại ẩn giấu một vũ trụ vi mô dưới Màn Chắn Sinh Học của Trùng Sào Phó Não. Trong khi bên ngoài là đời sống thôn quê thực tế với căn nhà cũ, vườn cây ăn quả và số vốn ¥40,000 tệ tiết kiệm, bên trong Sa Bàn lại vận hành theo tỷ lệ gia tốc 100x–10.000x: từ kỷ nguyên thái cổ vi sinh vật, thành bang Babylon, các bậc Kỷ Nguyên Chi Tử nghiên cứu Vu Sư/Tu Tiên cho tới Tiểu Sa Bàn 30m² mở server game "Bào Tử Tiến Hóa" cho game thủ Trái Đất.',
      rules:
        'Tuân thủ nghiêm ngặt giới hạn 5 Slot Gene (Slot 1 là chủng tộc gốc, ép Slot 6 sẽ gây Gen Sụp Đổ); phân biệt rõ Tạp chất hương hỏa từ cầu nguyện mù quáng so với Năng lượng Trùng Sào thuần khiết; dùng Hóa Thân siêu vi hình nhập thế hoặc điều tiết vĩ mô. Cuối mỗi lượt BẮT BUỘC xuất bảng 🧬 [TRÙNG SÀO PHÓ NÃO · SÁNG THẾ SA BÀN HUD] dạng văn bản thuần (không bọc ```markdown) kèm <mvu_state> đồng bộ 1-1.',
      atmosphere:
        'Thanh bình nơi điền viên Đồng Thành tương phản sắc nét với sử thi tráng lệ của các kỷ nguyên văn minh vi mô và độ lầy lội khó đỡ của Đệ Tứ Thiên Tai.',
      dramaLevel: 'balanced',
      mc: {
        name: 'Trần Mặc',
        pronoun: 'Tôi',
        role: 'Chủ Nhân Trùng Sào · Sáng Thế Chủ Sa Bàn',
        description:
          '24 tuổi, vừa nghỉ việc văn phòng trở về vườn đồi 100 mẫu ở Đồng Thành, điềm tĩnh, thực tế và giàu óc quan sát hệ sinh thái sau khi cộng sinh cùng Trùng Sào Phó Não.',
        absentAtStart: false,
      },
      npcs: [],
      openingScenario:
        '09:00 sáng ngày 01/09/2024 dưới tán cây ăn quả sau căn nhà cũ ở vườn đồi Đồng Thành. Gió thu thổi qua triền đồi rộng 100 mẫu, trong khi nơi góc khuất sau vườn, Màn Chắn Sinh Học của Trùng Sào Phó Não vừa hoàn tất quá trình đồng bộ với tài khoản ngân hàng còn ¥40,000 tệ và mở ra giao diện quan sát sa bàn đầu tiên.',
    },
  },
  {
    id: 'beast_tamer',
    label: 'Ngự Thú Sư · Ngự Thú Đại Lục',
    shortDesc:
      'Năm 30001 Kỷ Nguyên Sinh Tồn — thắp Hồn Hỏa, ngưng Hồn Ấn và dùng Bio-AI Minh Kính soi chỉ số + vạch lộ trình tiến hóa sủng thú, hoặc nhập vai Dị Thú Bản Thể mang Tự Thân Minh Giám thôn phệ huyết mạch.',
    usesEraLabel: true,
    timeHint:
      'Mốc thời gian Năm 30001 — Kỷ Nguyên Sinh Tồn (Kỷ Nguyên Đại Dương Xanh Thẳm) tại Vùng An Toàn, Điểm Trung Lập hoặc Hoang Khu / Vùng Zero',
    defaultClock: {
      year: 30001,
      month: 9,
      day: 1,
      hour: 9,
      minute: 0,
      eraLabel: 'Năm 30001 · Kỷ Nguyên Sinh Tồn (Đại Dương Xanh Thẳm)',
    },
    defaultDramaLevel: 'balanced',
    placeholders: {
      worldName: 'VD: Ngự Thú Đại Lục · Thánh Quang Minh Kính',
      setting:
        'VD: Năm 30001 sau thảm họa Thiên Khải, 80% Lam Tinh hóa thành Hoang Khu đầy rẫy Dị Thú nguyên tố và ô nhiễm Vùng Zero; nhân loại trú ẩn sau Tường Thành Hợp Kim tại Thánh Đô, Học Viện Tinh Thần, hoặc giao dịch tại Vạn Bảo Các & chợ đen Quy Giáp Thành...',
      rules:
        'VD: Dùng Bio-AI Minh Kính (cần nạp Tinh Thạch/Lõi Quái) để Scan 8 chỉ số gốc (STR/AGI/INT/CON/SPI/DEF/BLD/LUCK), Sanity và vạch lộ trình tiến hóa huyết mạch; tôn trọng 17 Hệ Nguyên Tố & Cộng hưởng Nguyên tố; xuất bảng 🔮 [MINH KÍNH · NGỰ THÚ ĐẠI LỤC HUD] và <mvu_state> cuối mỗi lượt.',
      atmosphere:
        'VD: Khốc liệt nơi Hoang Khu sương mù rình rập xen lẫn nét ấm áp cộng sinh giữa Ngự Thú Sư và Sủng thú dưới ánh Hồn Hỏa',
      eraLabel: 'VD: Năm 30001 · Kỷ Nguyên Sinh Tồn',
      mcRole: 'VD: Học viên Học Viện Tinh Thần / Lính đánh thuê Hoang Khu / Dị Thú Bản Thể Hoang Dã',
      mcDesc:
        'VD: Mang Hồn Hỏa hệ Hỏa bập bùng nơi mi tâm, bên hông đeo Hồn Ấn đang ngủ say của tiểu sủng thú mang tàn huyết Cổ Long, ánh mắt kiên nghị hướng về cánh cổng Hoang Khu.',
      openingScenario:
        'VD: 09:00 sáng ngày 01/09 năm 30001 tại Học Viện Tinh Thần ở Thánh Đô. Chuông kiểm định Hồn Hỏa vừa ngân vang khắp quảng trường thử luyện, trong khi giao diện Bio-AI Minh Kính trong thức hải bất ngờ lóe sáng cảnh báo nguồn năng lượng chỉ còn 85%...',
    },
    quickIdeas: [
      'Học viên Học Viện Tinh Thần thức tỉnh Minh Kính cùng Thủy Long Ấu Thú mang Cổ Long Tàn Huyết',
      'Kẻ buôn lậu chợ đen Quy Giáp Thành thu phục Tiểu Cẩu Huyết Mạch chuẩn bị tiến vào Hoang Khu',
      'Dị Thú Bản Thể mang Tự Thân Minh Giám trốn khỏi Vườn Bất Tận, ẩn nấp tại Man Hoang Cổ Lục thôn phệ tiến hóa',
    ],
    starterTemplate: {
      worldName: 'Ngự Thú Sư · Kỷ Nguyên Minh Kính 30001',
      setting:
        'Năm 30001 — Kỷ Nguyên Sinh Tồn (Kỷ Nguyên Đại Dương Xanh Thẳm). Hàng ngàn năm sau thảm họa Thiên Khải mở ra Cổng Không Gian, 80% bề mặt Lam Tinh là Hoang Khu đầy rẫy Dị Thú nguyên tố, Man Hoang Cổ Lục, Thành Trì Ngỗng Triều, Cẩu Huyệt băng giá và Vùng Zero hỗn loạn lý trí. Nhân loại co cụm sau Tường Thành Hợp Kim tại Thánh Đô, Học Viện Tinh Thần, trong khi các điểm trung lập như Vạn Bảo Các, Quy Giáp Thành và Dinh Thự Von Draco trở thành ngã ba giao thương Tinh Thạch, Lõi Dị Thú và sủng thú quý hiếm.',
      rules:
        'Vận hành chuẩn hệ thống Bio-AI Minh Kính (Scan & Diễn Hóa tiêu hao năng lượng Tinh Thạch/Lõi Quái), thang cảnh giới Phàm Giai -> Hắc Thiết -> Thiết Giai -> Ngân Giai -> Kim Giai -> Diệu Giai -> Thánh Giai -> Thần Giai (hoặc Man Thú -> Thái Cổ Thần Thú nếu là Dị Thú Bản Thể), 17 Hệ Nguyên Tố & Cộng hưởng Nguyên tố. Cuối mỗi lượt BẮT BUỘC xuất bảng 🔮 [MINH KÍNH · NGỰ THÚ ĐẠI LỤC HUD] dạng văn bản thuần (không bọc ```markdown) kèm <mvu_state> đồng bộ 1-1.',
      atmosphere:
        'Mạo hiểm sinh tồn kịch tính giữa Hoang Khu, đậm chất khám phá tiến hóa gen huyết mạch và chiến thuật phối hợp nguyên tố.',
      dramaLevel: 'balanced',
      mc: {
        name: 'Lục Minh',
        pronoun: 'Tôi',
        role: 'Học viên Học Viện Tinh Thần · Ngự Thú Sư Hắc Thiết',
        description:
          '18 tuổi, khoác áo huấn luyện dã chiến màu tro của Học Viện Tinh Thần, ngón tay mang vết chai từ những buổi luyện tập khắc Hồn Ấn, bình tĩnh và sắc sảo trong việc phối hợp tài nguyên tiến hóa sủng thú.',
        absentAtStart: false,
      },
      npcs: [],
      openingScenario:
        '09:00 sáng ngày 01/09 năm 30001 tại sân luyện tập ngoài trời của Học Viện Tinh Thần, Thánh Đô. Phía xa ngoài Tường Thành Hợp Kim, làn sương xám từ Hoang Khu vẫn lững lờ trôi dọc chân trời. Trước mặt bạn, tiểu Thủy Long Ấu Thú Thanh Lân đang tò mò khịt mũi phun ra một tia nước ấm, trong khi bảng phân tích Bio-AI Minh Kính lặng lẽ hiện lên thông số huyết mạch Cổ Long Tàn Huyết cùng dòng gợi ý tiến hóa đầu tiên.',
    },
  },
  {
    id: 'real_world_sim',
    label: 'Trình Mô Phỏng Thế Giới Thực',
    shortDesc:
      'Mô phỏng đời thực đa chiều theo đúng quốc gia, thành phố và niên đại — 9 gói văn phong tự sự, Bảng Màu Tâm Lý 3 tầng có mâu thuẫn nội tại, sổ sách kinh tế đồng nguồn, lịch trình NPC độc lập, Điện Thoại Nhỏ và Từ điển Thế giới Thật.',
    usesEraLabel: false,
    timeHint:
      'Thời gian thực tế chuẩn ngày/tháng/năm · Thứ · Giờ:Phút (mặc định năm 2026 hoặc tùy chỉnh niên đại 1998, 2015, 2026...)',
    defaultClock: {
      year: 2026,
      month: 3,
      day: 16,
      hour: 8,
      minute: 30,
      eraLabel: '',
    },
    defaultDramaLevel: 'balanced',
    placeholders: {
      worldName: 'VD: Trình Mô Phỏng Thế Giới Thực · Sài Gòn 2026',
      setting:
        'VD: TP. Hồ Chí Minh / Hà Nội / Seoul / Thượng Hải / Tokyo / New York năm 2026 — vận hành đúng quy luật vật lý, kinh tế, vật giá, công sở, tập đoàn và đời sống xã hội thực tế...',
      rules:
        'VD: Quy tắc "Có hiệu lực là có trách nhiệm" (thuần hiện thực 100% hoặc bàn tay vàng có hệ quả), Bảng Màu Tâm Lý 3 tầng, NPC có lịch trình độc lập không xoay quanh người chơi, Sương mù thông tin 8 cấp độ, sổ sách tài chính đồng nguồn và bảng 🌐 [REAL WORLD SIM · HỒ SƠ THẾ GIỚI THỰC HUD] cuối mỗi lượt.',
      atmosphere:
        'VD: Chân thực, giàu hơi thở đời sống đương đại, ánh sáng tự nhiên và nhịp sống đô thị tinh tế theo đúng gói văn phong đã chọn',
      eraLabel: 'Để trống (hệ thống tự dùng mốc Ngày/Tháng/Năm thực tế)',
      mcRole: 'VD: Chuyên viên sản phẩm mới đi làm / Sinh viên đại học / Freelancer tự do',
      mcDesc:
        'VD: 23 tuổi, vẻ ngoài điềm đạm lịch thiệp (Màu chính) nhưng ẩn sau là sự đa nghi phòng vệ (Màu phụ), đang tự xoay xở giữa công việc, tiền thuê nhà và những mối quan hệ đời thực.',
      openingScenario:
        'VD: 08:30 sáng Thứ Hai ngày 16/03/2026 trong căn hộ thuê nhỏ ở Quận Bình Thạnh, TP.HCM. Tiếng xe máy ngoài trục đường lớn hòa cùng thông báo lịch họp đầu tuần và hóa đơn tiền nhà vừa hiện trên màn hình điện thoại...',
    },
    quickIdeas: [
      'Nhân viên trẻ 23 tuổi mới đi làm tại TP.HCM năm 2026 — văn phong Tự sự tự nhiên, thuần hiện thực 100%',
      'Du học sinh làm thêm tại Seoul năm 2026 — văn phong Tâm lý tinh tế, giằng xé giữa tự lập và áp lực tài chính',
      'Freelancer tại Thượng Hải / Tokyo năm 2026 vô tình có năng lực nghe được câu nói thật ẩn sau lời xã giao (Có hiệu lực là có trách nhiệm)',
    ],
    starterTemplate: {
      worldName: 'Trình Mô Phỏng Thế Giới Thực · Nhịp Đời Đương Đại 2026',
      setting:
        'Thế giới thực tế năm 2026 vận hành theo đúng quy luật vật lý, kinh tế, cấu trúc xã hội, hệ sinh thái doanh nghiệp/tập đoàn đời thật và tâm lý nhân tính. Mọi NPC đều có công việc, lịch trình, nỗi lo và vòng tròn quan hệ độc lập, không trực tuyến 24/7 hay xoay quanh nhân vật chính. Tin tức địa phương và thế giới vận động khách quan theo Sương mù thông tin 8 cấp độ tin cậy.',
      rules:
        '1) Tuân thủ nghiêm ngặt gói Văn phong Tự sự và công tắc R18 đã chọn. 2) Hiện thực & Nhân quả: thuần hiện thực 100% (hoặc áp dụng quy tắc "Có hiệu lực là có trách nhiệm" nếu có Bàn tay vàng). 3) Bảng Màu Tâm Lý 3 tầng (Chính / Phụ / Bóng tối) thể hiện qua hành vi quan sát được, không xả điểm số thô vào chính văn. 4) Kinh tế đồng nguồn tách bạch Tiền mặt, Tiết kiệm, Đầu tư, Nợ, Thu/Chi cố định. 5) Cuối mỗi lượt BẮT BUỘC xuất bảng 🌐 [REAL WORLD SIM · HỒ SƠ THẾ GIỚI THỰC HUD] dạng văn bản thuần (không bọc ```markdown) kèm <mvu_state> đồng bộ 1-1.',
      atmosphere:
        'Chân thực, sống động và có chiều sâu tâm lý — nơi từng bữa cơm, tin nhắn, cuộc phỏng vấn và quyết định nhỏ đều tạo nên chuỗi nhân quả đời thực.',
      dramaLevel: 'balanced',
      mc: {
        name: 'Minh Khôi',
        pronoun: 'Tôi',
        role: 'Chuyên viên sản phẩm · Mới đi làm',
        description:
          '23 tuổi, sống một mình tại căn hộ studio thuê ở Quận Bình Thạnh, TP.HCM. Bề ngoài trầm tĩnh, lịch thiệp nhưng bên trong cẩn trọng và hay quan sát chi tiết; đang tìm cách đứng vững giữa công việc văn phòng và những lựa chọn dài hạn.',
        absentAtStart: false,
      },
      npcs: [],
      openingScenario:
        '08:30 sáng Thứ Hai ngày 16/03/2026. Nắng sớm chiếu xiên qua ô cửa sổ căn hộ studio thuê tại Quận Bình Thạnh, TP. Hồ Chí Minh. Ngoài kia tiếng còi xe giờ cao điểm bắt đầu rộn lên, còn trên bàn gỗ nhỏ là ly cà phê pha vội cùng chiếc điện thoại vừa rung lên tin nhắn nhắc lịch kiểm tra điện nước cuối tuần và vài dòng tin tức đầu ngày.',
    },
  },
  {
    id: 'huang_tian_hou_thu',
    label: 'Hoàng Thiên Hậu Thổ · Lục Kỷ Tu Chân',
    shortDesc:
      'Vũ trụ tu chân huyền huyễn đặc thù theo 6 hệ thống Nhĩ Căn (Quang Âm Chi Ngoại · Tiên Nghịch · Cầu Ma · Ngã Dục Phong Thiên · Nhất Niệm Vĩnh Hằng · Tam Thốn Nhân Gian) với không gian 6 tầng, Đại Thế Khởi-Thừa-Chuyển-Hợp, Sổ Nhân Quả, Thiên Cơ và 5 chủ đề cổ phong.',
    usesEraLabel: true,
    timeHint:
      'Gợi ý niên lịch tu chân cổ phong (VD: Thiên Bảo lịch · Đêm Sương Dị Thứ 3 / Chu Tước lịch · Cuối Thu)',
    defaultClock: {
      year: 1,
      month: 9,
      day: 15,
      hour: 21,
      minute: 0,
      eraLabel: 'Thiên Bảo lịch · Đêm Sương Dị Thứ 3',
    },
    defaultDramaLevel: 'intense',
    placeholders: {
      worldName: 'VD: Hoàng Thiên Hậu Thổ · Vọng Cổ Dị Sương Kỷ',
      setting:
        'VD: Vũ trụ 6 tầng không gian (Tinh hoàn → Đạo vực → Đại giới → Khu vực → Địa điểm → Hoàn cảnh) vận hành theo đúng 1 trong 6 bộ tu hành Nhĩ Căn, thiên địa tàn khốc có Đại thế 4 nhịp Khởi-Thừa-Chuyển-Hợp, Hồi chiêu kỳ ngộ, Sổ Nhân Quả và Quẻ Thiên Cơ...',
      rules:
        'VD: Trung thành tuyệt đối với hệ thống tu hành đã chọn (không pha trộn bộ khác), khởi đầu từ Phàm nhân (DC: 0) tích lũy Tu vi/Đạo tâm, khí vật có Độ hao tổn 0–100 (100 vỡ nát), Mối gắn kết có Tiếng lòng, Sổ Nhân Quả (Ân/Oán/Nợ/Thề) và Thiên Cơ bảng. Cuối mỗi lượt xuất bảng 🌌 [HOÀNG THIÊN HẬU THỔ · THIÊN CƠ BẢNG HUD] dạng văn bản thuần kèm <mvu_state> đồng bộ 1-1.',
      atmosphere:
        'VD: Thương mang, cổ nhã, thâm trầm mà tàn khốc — đậm chất nhân quả, sinh tử, chấp niệm và thần thức tu chân',
      eraLabel: 'VD: Thiên Bảo lịch · Đêm Sương Dị Thứ 3',
      mcRole: 'VD: Tán tu vùng cấm / Đệ tử ngoại môn / Hậu duệ thế gia suy tàn',
      mcDesc:
        'VD: Khởi đầu từ Phàm nhân (DC: 0), khoác trường sam cũ sờn vai, mang căn cơ bền bỉ và chấp niệm cầu sinh nghịch mệnh giữa thiên địa thương mang.',
      openingScenario:
        'VD: Màn sương xám mang tia dị chất mỏng phủ xuống rìa Thập Hoang Trấn khi tàn diện thần linh nơi chân trời xa khẽ hé mi mắt, tiếng chuông cảnh báo trên tường đá cổ ngân lên từng hồi nặng nề...',
    },
    quickIdeas: [
      'Quang Âm Chi Ngoại — Kẻ sống sót vùng cấm ở rìa Nam Hoàng Đổ Thành cầu một tia Mệnh Đăng',
      'Tiên Nghịch — Thiếu niên phàm cốt bước lên Hằng Nhạc Sơn mang theo chấp niệm nghịch thiên cải mệnh',
      'Cầu Ma — Hậu duệ Ô Sơn Bộ Lạc khắc đồ đằng giữa mùa tuyết lớn, đánh thức ma niệm cổ xưa',
      'Ngã Dục Phong Thiên — Tán tu Nam Vực nhặt được đồng giản Phong Yêu dưới hoàng hôn Đại Thanh Sơn',
    ],
    starterTemplate: {
      worldName: 'Hoàng Thiên Hậu Thổ · Vọng Cổ Dị Sương Kỷ',
      setting:
        'Trên Vọng Cổ Đại Lục thuộc Nam Hoàng Châu Đạo Vực, ánh nhìn tàn dư của thần linh nơi chân trời khiến sương dị chất bao phủ sơn hà, biến muôn nơi thành cấm khu sinh tử. Tu sĩ giữa thiên địa thương mang phải mài giũa Đạo tâm, giữ trọn Chấp niệm, từng bước đi từ Phàm nhân (DC: 0) qua Ngưng Khí, Trúc Cơ, Kim Đan Mệnh Đăng mà tìm đường sống giữa Đại Thế biến ảo và lưới Nhân Quả chằng chịt.',
      rules:
        '1) Tuân thủ 100% thang cảnh giới và cơ chế của hệ thống tu hành Nhĩ Căn đã chọn (cấm pha trộn bộ khác). 2) Không gian 6 tầng rõ ràng, Đại Thế tối đa 2 sự kiện theo nhịp Khởi → Thừa → Chuyển → Hợp, Hồi chiêu kỳ ngộ 0–15 lượt. 3) Quản lý nghiêm Độ hao tổn Khí vật (0–100), Sổ Nhân Quả (tối đa 12 mục), Thiên Cơ (tối đa 8 mục) và Tiếng lòng của Mối gắn kết. 4) Văn phong cổ phong huyền huyễn thương mang, cấm từ lóng hiện đại. 5) Cuối mỗi lượt BẮT BUỘC xuất bảng 🌌 [HOÀNG THIÊN HẬU THỔ · THIÊN CƠ BẢNG HUD] dạng văn bản thuần (không bọc ```markdown) kèm <mvu_state> đồng bộ 1-1.',
      atmosphere:
        'Thương mang, thâm trầm, cổ nhã và tàn khốc — nơi mỗi bước tu hành đều trả giá bằng máu, đạo tâm và nhân quả.',
      dramaLevel: 'intense',
      mc: {
        name: 'Hứa Thanh Huyền',
        pronoun: 'Ta',
        role: 'Kẻ sống sót vùng cấm · Phàm nhân (DC: 0)',
        description:
          'Thiếu niên trầm mặc khoác áo vải thô nhuốm bụi sương, ánh mắt lạnh tĩnh và cảnh giác. Mang phàm cốt kiên nghị từng nếm dị chất mà chưa tuyệt mạch, trong lòng chỉ giữ một chấp niệm duy nhất: sống sót giữa thiên địa tàn khốc và tự tay nắm vận mệnh mình.',
        absentAtStart: false,
      },
      npcs: [],
      openingScenario:
        'Giờ Hợi, Đêm Sương Dị Thứ 3 tại khu Thập Hoang Trấn bên ngoài bức tường đá cổ của Nam Hoàng Đổ Thành. Màn sương xám mang hơi lạnh dị chất đang trườn chậm qua những mái ngói rêu phong, còn phía chân trời Tây Bắc bỗng thoáng lóe một vệt sáng mờ lạnh lẽo như mi mắt thần linh vừa khẽ động. Tiếng kẻng đồng nhắc tu sĩ thu hồi linh thảo vang lên ba hồi đứt quãng, đúng lúc túi vải bên hông bạn khẽ nóng lên bởi một mảnh cốt phù cũ nhặt được bên rìa cấm khu ban chiều.',
    },
  },
  {
    id: 'eidolon_vrmmo',
    label: 'EIDOLON: Royal Road · Thế Giới Thực & VRMMO',
    shortDesc:
      'Thế giới song song Đời Thực 2026 ↔ Siêu VRMMO khắc nghiệt EIDOLON: Royal Road (AI Versailles, 8 Địa khu, 52 Nghề cân bằng 4 bậc, 18 Nghề ẩn, Skill Mastery, Chỉ số ẩn, Khóa tài khoản 24h khi tử vong & Sàn quy đổi RMT).',
    usesEraLabel: false,
    timeHint: 'Gợi ý mốc thời gian Đời thực 2026 (tự động quy đổi 1 giờ thực = 3 giờ Lục địa Versailles)',
    defaultClock: {
      year: 2026,
      month: 6,
      day: 15,
      hour: 20,
      minute: 0,
      eraLabel: 'Năm 2026 · Kỷ Nguyên Royal Road',
    },
    defaultDramaLevel: 'balanced',
    placeholders: {
      worldName: 'VD: EIDOLON: Royal Road · Huyền Thoại Lục Địa Versailles',
      setting:
        'VD: Năm 2026, hàng chục triệu người toàn cầu kết nối thiết bị lặn thần kinh (Neural Dive Gear) bước vào EIDOLON: Royal Road do siêu AI Versailles vận hành — 100% giác quan chân thực, 1 giờ thực = 3 giờ game, 8 Địa khu kỳ vĩ và Sàn quy đổi RMT đổi đời...',
      rules:
        'VD: Khắc nghiệt 100%, không auto-pathing, chết mất EXP/đồ và khóa đăng nhập 24 giờ thực; NPC sống & có thể chết vĩnh viễn; 52 nghề tiến hóa 4 bậc cân bằng tuyệt đối (nghề Sản Xuất & Nghệ Thuật HP/thủ thấp, chỉ buff tạm thời, cần Party khi ra vùng nguy hiểm); nâng Skill Mastery qua luyện tập thật; cuối mỗi lượt xuất bảng 🎮 [EIDOLON: ROYAL ROAD · THẾ GIỚI THỰC & VRMMO HUD] dạng văn bản thuần kèm <mvu_state> đồng bộ 1-1.',
      atmosphere:
        'VD: Phiêu lưu nhập vai thực tế ảo khắc nghiệt, sống động và cân bằng — đan xen giữa mưu sinh, chế tác/chiến đấu trong Royal Road và đời sống hiện thực 2026',
      eraLabel: 'VD: Năm 2026 · Kỷ Nguyên Royal Road',
      mcRole: 'VD: Tân thủ Royal Road · Kiếm Sĩ / Nhà Điêu Khắc / Sinh viên cày RMT',
      mcDesc:
        'VD: Ngoài đời là sinh viên hoặc nhân viên trẻ năm 2026 muốn kiếm thêm thu nhập qua Sàn RMT; trong Royal Road tùy biến nhân vật riêng, bắt đầu từ Lv.1 và từng bước rèn luyện kỹ năng, tích lũy Danh Tiếng (Fame).',
      openingScenario:
        'VD: 20:00 tối ngày 15/06/2026. Ánh sáng xanh dịu từ thiết bị Neural Dive Gear vừa tắt, giác quan bạn lập tức cảm nhận hơi gió mặn mùi biển cùng tiếng rao nhộn nhịp giữa Quảng Trường Khởi Nguyên Lumina trên Lục địa Versailles...',
    },
    quickIdeas: [
      'Sinh viên nghèo chọn nghề Nhà Điêu Khắc (Sculptor) tại Lumina, cần mẫn chạm gỗ nâng Art & bán tượng đổi tiền RMT trả nợ',
      'Cựu tuyển thủ Esports tạo acc Kiếm Sĩ ẩn danh, lập tổ đội khai hoang Hỏa Sơn Khazad và chạm mặt idol ẩn danh ngoài đời',
      'Thương Nhân Liên Lục Địa khởi nghiệp tại Hải Vực Vô Tận, chạy tuyến buôn vượt vòng vây Hải Tặc người chơi đỏ tên',
      'Đầu Bếp Hoàng Gia đi cùng tổ đội lính đánh thuê khám phá Rừng Thiêng Sylvana, nấu món ăn hồi thể lực giữa hầm ngục',
    ],
    starterTemplate: {
      worldName: 'EIDOLON: Royal Road · Lục Địa Versailles',
      setting:
        'Năm 2026, siêu trò chơi thực tế ảo EIDOLON: Royal Road do siêu AI Versailles điều hành trở thành thế giới thứ hai của hàng chục triệu người. Trong Lục địa Versailles & Quần Đảo Bay Skyreach, mọi cảm giác đau đớn, đói khát, lạnh giá đều chân thực 100% với thời gian trôi nhanh gấp 3 lần ngoài đời, 8 Địa khu rộng lớn, 52 nghề tiến hóa 4 bậc cân bằng tuyệt đối và hệ thống kinh tế tự do cho phép quy đổi Vàng sang tiền mặt thật qua Sàn RMT Hợp Pháp.',
      rules:
        '1) Vận hành song song 2 tầng: Đời Thực 2026 ↔ Royal Road (1 giờ thực = 3 giờ game). 2) Khắc nghiệt 100%: không auto-pathing, chết trong game mất EXP/rớt cấp/rơi đồ và KHÓA ĐĂNG NHẬP ĐÚNG 24 GIỜ THỰC. 3) NPC có cảm xúc, ký ức và có thể chết vĩnh viễn; phải cày Fame & Affinity để mở nhiệm vụ ẩn. 4) Cân bằng tuyệt đối chống phá game: 52 nghề tiến hóa 4 bậc, nghề Sản Xuất & Nghệ Thuật có HP/thủ thấp, chỉ tạo buff tạm thời và cần Party/lính đánh thuê khi ra vùng nguy hiểm; Skill Mastery chỉ lên qua luyện tập lặp lại (Sơ cấp → Trung cấp → Cao cấp → Bậc thầy); 18 Nghề Ẩn chỉ mở qua kỳ ngộ & chuỗi nhiệm vụ bí mật. 5) Cuối mỗi lượt BẮT BUỘC xuất bảng 🎮 [EIDOLON: ROYAL ROAD · THẾ GIỚI THỰC & VRMMO HUD] dạng văn bản thuần (KHÔNG bọc ```markdown) kèm <mvu_state> đồng bộ 1-1.',
      atmosphere:
        'Sống động, thực tế, khắc nghiệt mà cuốn hút — vừa có hơi thở mưu sinh đời thực 2026, vừa có cảm giác phiêu lưu nhập vai chân thực từng vết xước trên Lục địa Versailles.',
      dramaLevel: 'balanced',
      mc: {
        name: 'Minh Quân',
        pronoun: 'Tôi',
        role: 'Sinh viên đại học · Tân thủ Royal Road (IGN: Kaelen)',
        description:
          '21 tuổi, sống tại TP. Hồ Chí Minh, quyết định dùng chiếc Neural Dive Gear mua trả góp để bước vào EIDOLON: Royal Road vừa trải nghiệm thế giới ảo vừa kiếm thu nhập qua Sàn RMT. Kiên nhẫn, thực tế và chịu khó học hỏi từng kỹ năng cơ bản.',
        absentAtStart: false,
      },
      npcs: [],
      openingScenario:
        '20:00 tối Thứ Hai ngày 15/06/2026 tại TP. Hồ Chí Minh. Sau khi kiểm tra lại số dư tài khoản và đội thiết bị Neural Dive Gear, ý thức bạn trượt qua một khoảng tối êm dịu rồi bừng sáng giữa Quảng Trường Khởi Nguyên của Đại Đô Thị Lumina — 09:00 sáng trên Lục địa Versailles. Gió biển thổi qua những mái vòm đá cổ, tiếng búa rèn vọng từ khu phố thợ thủ công xen lẫn tiếng thương nhân rao bán thuốc hồi thể lực và lính đánh thuê tuyển tổ đội đi rìa rừng. Trên cổ tay bạn là vòng định danh tân thủ Lv.1 cùng 50 Bạc khởi đầu và một tấm bản đồ giấy chưa có bất kỳ mũi tên chỉ đường nào.',
    },
  },
  {
    id: 'xianxia_vrmmo',
    label: 'Thái Sơ Linh Giới · Tu Tiên VRMMO',
    shortDesc:
      'Tu Tiên VRMMO khắc nghiệt kế thừa cơ chế lõi VRMMO: nén chỉ số chống lạm phát theo cảnh giới, quy đổi Linh Thạch 1.000:1 (1 Trung Phẩm = 10 USD, 1 Thượng Phẩm = 10.000 USD, sàn chỉ nhận tối thiểu 10 Trung Phẩm = 100 USD & chống cày RMT ồ ạt), bỏ bãi farm quái săn tài nguyên tự nhiên, khởi đầu Tán Tu chưa vào Tông Môn, Kỳ Ngộ phân nhánh, Đấu Giá Hội định kỳ, chết tổn thất nặng, chuyển hóa tên Hán Việt và tích hợp Lore Phàm Nhân Tu Tiên + Showbiz.',
    usesEraLabel: false,
    timeHint:
      'Mốc thời gian song song Đời thực 2026 ↔ Thái Sơ Linh Giới (1 ngày thực = 1 năm / 365 ngày Linh Giới · Khóa tử vong 24h thực · Hao tổn thọ nguyên)',
    defaultClock: {
      year: 2026,
      month: 6,
      day: 15,
      hour: 20,
      minute: 0,
      eraLabel: 'Thái Sơ Lịch · Ngày 1 Mở Giới',
    },
    defaultDramaLevel: 'balanced',
    placeholders: {
      worldName: 'VD: Thái Sơ Linh Giới · Vạn Cổ Tu Tiên VRMMO',
      setting:
        'VD: Khởi đầu tại mảnh đại lục rộng lớn Vân Hoang (Thanh Lam Sơn Mạch, Bích Vân U Cốc, Xích Viêm Khoáng Mạch...) chưa gia nhập Tiên Môn; không bãi farm quái mà săn linh thảo, linh khoáng, linh thú hoang dã theo chu kỳ hồi phục tự nhiên, giao thương tại Phường Thị và Đấu Giá Hội định kỳ...',
      rules:
        'VD: Nén chỉ số chống lạm phát; Linh Thạch 1.000 Hạ = 1 Trung (10 USD), 1.000 Trung = 1 Thượng (10.000 USD), sàn chỉ nhận tối thiểu 10 Trung Phẩm (= 100 USD) & chống cày RMT ồ ạt; khởi đầu Tán Tu với Dẫn Khí Quyết + 1 vũ khí + 1 đạo bào; Kỳ Ngộ phân nhánh; chết tổn thất nặng; tên Hán Việt chuẩn tu tiên (chuyển hóa tên gốc như Kim Jennie → Kim Trân Ni) và tích hợp mượt Lore Phàm Nhân Tu Tiên + Showbiz.',
      atmosphere:
        'VD: Cổ phong tu tiên trầm tĩnh, khắc nghiệt và giàu chất thám hiểm sinh tồn — đề cao tính toán tài nguyên, căn cơ, đạo tâm và cơ duyên thực tế',
      eraLabel: 'VD: Thái Sơ Lịch · Ngày 1 Mở Giới',
      mcRole: 'VD: Tán Tu Luyện Khí Tầng 1 · Thợ Săn Linh Thảo / Du Hiệp Thanh Lam',
      mcDesc:
        'VD: Tán tu trẻ chưa nhập tông môn, mang theo Dẫn Khí Quyết đại trà, một thanh thiết kiếm phàm thiết và thanh bố đạo bào, bước vào vùng núi rừng rộng lớn tìm linh thảo, mạch khoáng và cơ duyên lập thân.',
      openingScenario:
        'VD: Sương sớm còn đọng trên triền ngoại sơn Thanh Lam Sơn Mạch. Khoác tấm thanh bố đạo bào mới, bên hông giắt thanh thiết kiếm phàm thiết và cuốn tàn sách Dẫn Khí Quyết trong ngực áo, trước mắt là dãy núi rừng trùng điệp chưa có dấu chân tông môn và con đường đất dẫn về Bạch Lộ Phường Thị phía xa...',
    },
    quickIdeas: [
      'Tán tu Luyện Khí Tầng 1 mang Dẫn Khí Quyết vào Thanh Lam Sơn Mạch hái Bạch Lộ Thảo tích Linh Thạch chờ Đấu Giá Hội cuối tháng',
      'Thợ săn khoáng mạch đơn độc tại Xích Viêm Khoáng Mạch, dò khe địa hỏa tìm Xích Đồng Linh Khoáng và tránh linh thú bản địa',
      'Tán tu thận trọng dò vách đá Bích Vân U Cốc giữa sương mù, đối mặt kỳ ngộ cổ động phân nhánh giữa cơ duyên và hiểm cảnh',
      'Tán tu tích lũy căn cơ và tài nguyên chuẩn bị tham dự khảo hạch thu đệ tử thường niên của Thanh Vân Sơn Môn',
    ],
    starterTemplate: {
      worldName: 'Thái Sơ Linh Giới · Tu Tiên VRMMO',
      setting:
        'Vân Hoang Đại Lục trong Thái Sơ Linh Giới — một mảnh đại lục tu tiên rộng lớn với 6 đại địa vực tự nhiên (Thanh Lam Sơn Mạch, Bích Vân U Cốc, Xích Viêm Khoáng Mạch, Vạn Thảo Trạch Địa, Huyền Băng Hạp Cốc, Cổ Hoang Di Tích), các Phường Thị giao thương và những Tiên Môn ẩn trong mây. Không có bãi farm quái cày cấp truyền thống: tu sĩ sinh tồn và mạnh lên bằng cách thám hiểm, săn linh thảo, linh khoáng, linh thú hoang dã theo chu kỳ hồi phục sinh thái, tầm kỳ ngộ bằng chữ kiểu Phàm Nhân Tu Tiên và giao dịch tại Đấu Giá Hội định kỳ.',
      rules:
        '1) Tỷ lệ thời gian tu tiên dài ngày: 1 ngày đời thực = 1 năm (365 ngày) trong Thái Sơ Linh Giới (~1 giờ thực ≈ 15 ngày Linh Giới — đồng bộ bế quan, tuyển đệ tử năm đầu, hồi phục tài nguyên & Đấu Giá Hội); nén biên độ chỉ số theo cảnh giới chống lạm phát và phân định rõ 4 trụ cột Linh Căn (nâng cấp qua Thiên Tài Địa Bảo), Đạo Thai, Thể Chất, Căn Cốt. 2) Kinh tế Linh Thạch chống lạm phát: 1.000 Hạ Phẩm = 1 Trung Phẩm (10 USD), 1.000 Trung Phẩm = 1 Thượng Phẩm (10.000 USD); sàn chỉ nhận Trung Phẩm tối thiểu 10 Trung Phẩm (= 100 USD)/lần, Hạ Phẩm dùng tiêu hao nội bộ; chống mô hình thuê 1.000 người cày RMT đúng thực tế. 3) Bỏ bãi farm quái — săn tài nguyên tự nhiên có chu kỳ hồi phục; khởi đầu Tán Tu chưa vào Tông Môn với Dẫn Khí Quyết + 1 vũ khí cơ bản + Thanh Bố Đạo Bào; trong 1 năm đầu mở giới, các Tông Môn lớn mở đợt tuyển đệ tử & Trắc Thí Linh Căn với cả NPC lẫn tu sĩ đại diện người chơi khác cùng cạnh tranh (trượt hoặc không dự vẫn tự do đi đường Tán Tu). 4) Kỳ Ngộ phân nhánh có rủi ro thật, Đấu Giá Hội định kỳ & GIẾT NGƯỜI ĐOẠT BẢO NGẪU NHIÊN (random): ngoài khu bảo hộ không mặc định an toàn — cả NPC nổi sát tâm lẫn tu sĩ đại diện người chơi khác đột ngột nổi sát tâm / đổi sát tâm đều có thể phục kích đoạt bảo. 5) Chết tổn thất nặng (rơi tài nguyên, tổn căn cơ/tiến độ, giữ cơ chế hao tổn thọ nguyên, khóa cứng 24h đời thực = 1 năm Linh Giới); mọi tu sĩ đại diện người chơi khác đều lão luyện, cảnh giác, biết giấu thực lực (cấm gà mờ) và nhập vai tu tiên 100% (cấm nhắc "người chơi", "thế giới khác", "server", "game"); không spawn random bạn cũ. 6) Ghim luôn kích hoạt Lore Showbiz: giữ đúng cá tính, khí chất, vị thế & quan hệ, tự chuyển hóa tên gốc sang Hán Việt tự nhiên (VD: Kim Jennie → Kim Trân Ni) và tích hợp đồng bộ chất liệu Phàm Nhân Tu Tiên. 7) Cuối mỗi lượt xuất bảng ⛰️ [THÁI SƠ LINH GIỚI · TU TIÊN VRMMO HUD] dạng văn bản thuần kèm <mvu_state> đồng bộ 1-1.',
      atmosphere:
        'Cổ phong tu tiên chân thực, khắc nghiệt và sâu lắng — từng gốc linh thảo, vết thương, cuộc đấu giá và cơ duyên giữa vách núi đều mang sức nặng thật.',
      dramaLevel: 'balanced',
      mc: {
        name: 'Thẩm Thanh',
        pronoun: 'Ta',
        role: 'Tán Tu · Luyện Khí Tầng 1 (Chưa gia nhập Tông Môn)',
        description:
          'Tán tu trẻ trầm tĩnh, khoác thanh bố đạo bào giản dị, bên hông đeo thiết kiếm phàm thiết, mang căn cơ Ngũ Hành Tạp Linh Căn (Thiên Mộc · Thổ) và cuốn Dẫn Khí Quyết đại trà lưu truyền khắp đại lục — đi từng bước chắc chắn giữa sơn dã.',
        absentAtStart: false,
      },
      npcs: [],
      openingScenario:
        'Sáng sớm ngày đầu tiên tại sườn ngoại sơn Thanh Lam Sơn Mạch. Sương lạnh còn vương trên tán thông cổ thụ, mùi cỏ ẩm và hơi linh khí thanh nhạt lan trong gió núi. Bạn đứng bên lối mòn đá hoang sơ trong bộ Thanh Bố Đạo Bào, bên hông giắt thanh Thiết Kiếm Phàm Thiết, trong ngực áo là cuốn Dẫn Khí Quyết đại trà vừa khắc ghi vào thức hải cùng túi vải đựng vài viên Hạ Phẩm Linh Thạch và lương khô đủ dùng ba ngày. Phía Đông là rừng sâu nghe đồn còn sót Bạch Lộ Thảo sau cơn mưa đêm, còn phía Tây men theo khe suối là con đường dẫn về Bạch Lộ Phường Thị — nơi cuối tháng sẽ mở Đấu Giá Hội đầu tiên.',
    },
  },
  {
    id: 'kairo_studio',
    label: 'Kairo Studio · Đế Chế Sáng Tạo & Quản Lý',
    shortDesc:
      'Mô phỏng xây dựng Đế chế Manga / Anime / Game Dev / Giải trí Đa ngành theo phong cách Kairosoft trong thế giới hiện đại 2026: 4 giai đoạn sáng tạo, 4 chỉ số tác phẩm, chấm điểm 40 (≥32 Hall of Fame), nghiên cứu ý tưởng thực tế, nâng cấp máy móc, quản lý Thể lực & Cảm hứng nhân sự và Lễ Trao Giải cuối năm.',
    usesEraLabel: false,
    timeHint: 'Nhịp thời gian quản lý Kairosoft: Năm · Tháng · Tuần (4 tuần/tháng, tự chốt sổ Thu/Chi cuối tháng)',
    defaultClock: {
      year: 2026,
      month: 1,
      day: 1,
      hour: 9,
      minute: 0,
      eraLabel: 'Năm 1 · Tháng 1 · Tuần 1 (2026)',
    },
    defaultDramaLevel: 'balanced',
    placeholders: {
      worldName: 'VD: Kairo Studio · Đế Chế Manga, Anime & Game 2026',
      setting:
        'VD: Năm 2026 giữa nhịp sống sôi động của Tokyo / Thượng Hải / Seoul / Los Angeles, bạn bắt đầu gây dựng một studio sáng tạo từ con số 0 — tự tay chọn Thể loại + Chủ đề, chạy deadline, nâng cấp dàn máy móc, săn nguồn cảm hứng thực tế và vươn lên đối đầu các gã khổng lồ giải trí...',
      rules:
        'VD: Vận hành đúng vòng lặp 4 giai đoạn Kairosoft (Lên Ý Tưởng → Sản Xuất & Chạy Deadline → Phát Hành & 4 Nhà Phê Bình Chấm Điểm /40, ≥32 vào Hall of Fame → Khai Thác Bản Quyền & Chuyển Thể Đa Ngành). Kinh tế Thu/Chi chặt chẽ từng tháng; quản lý Thể lực & Cảm hứng (Aura) của từng nhân sự; đi hiệu sách/xem phim/chơi game thực tế để mở khóa chủ đề mới; cuối mỗi lượt xuất bảng HUD Kairo Studio 6 dòng thuần kèm <mvu_state> đồng bộ 1-1.',
      atmosphere:
        'VD: Nhiệt huyết, ấm áp, đời thực và cuốn hút — đậm chất khởi nghiệp sáng tạo, tiếng quạt PC chạy đêm, mùi cà phê hòa cùng khoảnh khắc vỡ òa khi tác phẩm lọt Hall of Fame',
      eraLabel: 'VD: Năm 1 · Tháng 1 · Tuần 1 (2026)',
      mcRole: 'VD: Sáng lập viên & Giám đốc sáng tạo · Kairo Pixel Studio',
      mcDesc:
        'VD: Người trẻ giàu đam mê sáng tạo, thực tế, hài hước và biết trân trọng đồng đội — bắt đầu từ phòng trọ nhỏ hoặc văn phòng khởi nghiệp để đưa studio chạm đỉnh Lễ Trao Giải Cuối Năm.',
      openingScenario:
        'VD: Sáng đầu tuần Tháng 1, Năm 1 (2026). Ánh nắng lạnh xuyên qua khung cửa sổ phòng trọ nhỏ ở ngoại ô Tokyo. Trên bàn gỗ cũ là chiếc PC dev vừa cài xong bộ công cụ, sổ tay phác thảo ý tưởng còn thơm mùi giấy mới và sao kê quỹ khởi nghiệp 5.000 USD...',
    },
    quickIdeas: [
      'Khởi nghiệp Game Dev Studio từ phòng trọ 1 người ở Akihabara với 5.000 USD, tự cày game Indie PC chinh phục điểm 32/40 Hall of Fame',
      'Mở Manga Studio tại Tokyo, đi hiệu sách cũ & đọc webnovel lấy cảm hứng, đấu thầu đăng dài kỳ tuần san và chuyển thể Anime',
      'Lập Anime Studio 3 người ở Thượng Hải/Tokyo, tuyển họa sĩ trẻ và Seiyuu, tạo cú hích mùa phát sóng và tranh Giải Anime Của Năm',
      'Xây dựng Tập Đoàn Giải Trí Đa Ngành tại Seoul/Los Angeles, phát triển vũ trụ IP liên thông từ Webtoon → Anime → Game AAA',
    ],
    starterTemplate: {
      worldName: 'Kairo Studio · Đế Chế Sáng Tạo 2026',
      setting:
        'Năm 2026, ngành công nghiệp Manga, Anime và Game toàn cầu bùng nổ dữ dội với mạng xã hội, cộng đồng fan quốc tế và những bảng xếp hạng khốc liệt tại Tokyo, Thượng Hải, Seoul và Los Angeles. Bạn chính thức thành lập studio riêng, bắt đầu từ những chiếc bàn làm việc đầu tiên để viết nên đế chế giải trí huyền thoại của chính mình.',
      rules:
        '1) Vòng lặp sáng tạo Kairosoft 4 giai đoạn: Lên Ý Tưởng (Thể loại + Chủ đề có độ ăn khớp Độc đáo/Tuyệt vời/Bình thường/Lệch pha) → Sản Xuất & Chạy Deadline (tích lũy 4 chỉ số Vẽ/Đồ họa, Kịch bản, Âm thanh, Sáng tạo) → Phát Hành & 4 Nhà Phê Bình chấm 1–10 (≥32/40 vào Hall of Fame) → Khai Thác Bản Quyền & Chuyển Thể Đa Ngành. 2) Đi hiệu sách, đọc webnovel, xem phim, chơi game đối thủ thực tế để mở khóa chủ đề/thể loại mới. 3) Nâng cấp máy móc/cơ sở vật chất tốn quỹ thật, tác động trực tiếp chỉ số & hồi Thể lực. 4) Nhân sự có tính cách, lương tháng, Thể lực % và Cảm hứng (Aura); tuyệt đối không tự xóa người đã gặp. 5) Cuối mỗi lượt BẮT BUỘC xuất bảng HUD 6 dòng văn bản thuần kèm <mvu_state> đồng bộ 1-1.',
      atmosphere:
        'Đời thực, nhiệt huyết, hài hước và giàu cảm hứng sáng tạo — đan xen giữa áp lực tiền thuê nhà, chạy deadline cùng anh em và niềm vui bùng nổ khi tác phẩm gây bão cộng đồng.',
      dramaLevel: 'balanced',
      mc: {
        name: 'Minh Khôi',
        pronoun: 'Tôi',
        role: 'Sáng lập viên & Giám đốc sáng tạo · Kairo Pixel Studio',
        description:
          '24 tuổi, đam mê game, manga và anime từ nhỏ; thực tế, vui tính, biết tính toán dòng tiền và luôn lắng nghe đồng đội — quyết tâm gây dựng một studio sáng tạo đẳng cấp quốc tế từ con số 0.',
        absentAtStart: false,
      },
      npcs: [],
      openingScenario:
        'Năm 1 · Tháng 1 · Tuần 1 (2026). Ánh nắng sáng mùa đông hắt qua ô cửa kính căn phòng làm việc đầu tiên tại Tokyo (Akihabara / Shibuya). Trên chiếc bàn gỗ cũ là dàn PC khởi nghiệp, cuốn sổ ghi chép ý tưởng còn trống trang đầu và tờ bảng tính ngân sách hiển thị vỏn vẹn 5.000 USD tiền quỹ cùng hóa đơn tiền thuê sắp tới vào cuối tháng. Ngoài phố, các bảng hiệu triển lãm Manga, Anime và Game thế hệ mới đang sáng rực — đã đến lúc chọn bước đi đầu tiên: ra phố săn nguồn cảm hứng thực tế hay ngồi xuống chốt ý tưởng cho tác phẩm mở màn của studio.',
    },
  },
];

export function getWorldGenrePreset(id: WorldGenreId): WorldGenrePreset {
  return (
    WORLD_GENRE_PRESETS.find((g) => g.id === id) || WORLD_GENRE_PRESETS[0]
  );
}
