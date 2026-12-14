import type {
  RealWorldSimPalette,
  RealWorldSimProfile,
  RealWorldSimWritingStyleId,
  WorldLorebookEntry,
} from '../types/ark';

export const REAL_WORLD_SIM_BUILTIN_ENTRY_PREFIX = 'builtin_realworldsim_';

export const REAL_WORLD_SIM_BUILTIN_LOREBOOK_META = {
  packName: 'Trình Mô Phỏng Thế Giới Thực — Quy Luật & Từ Điển Đời Thật (9 mục)',
  totalEntries: 9,
  constantCount: 2,
  keywordCount: 7,
};

export interface RealWorldSimWritingStylePreset {
  id: RealWorldSimWritingStyleId;
  label: string;
  shortDesc: string;
  narrativeDirective: string;
}

export const REAL_WORLD_SIM_WRITING_STYLES: RealWorldSimWritingStylePreset[] = [
  {
    id: 'natural',
    label: 'Tự sự tự nhiên',
    shortDesc: 'Mặc định — cân bằng, chân thực đời sống',
    narrativeDirective:
      'Văn phong Tự sự tự nhiên: tiết tấu cân bằng, đối thoại đời thường gãy gọn, miêu tả chi tiết vừa đủ để cảnh vật và tâm lý nhân vật tự bộc lộ chân thực như một bộ phim đời sống đương đại.',
  },
  {
    id: 'psychological',
    label: 'Tâm lý tinh tế',
    shortDesc: 'Đào sâu nội tâm, giằng xé phi tuyến tính',
    narrativeDirective:
      'Văn phong Tâm lý tinh tế: chú trọng những khoảng lặng, sự do dự, ký ức vụn vỡ, dòng suy nghĩ đan xen và mâu thuẫn nội tại giữa Màu chính – Màu phụ – Màu bóng tối mà không giảng giải khô khan.',
  },
  {
    id: 'sensory',
    label: 'Đắm chìm giác quan',
    shortDesc: 'Mật độ cao về nhiệt độ, xúc giác, âm thanh, mùi hương',
    narrativeDirective:
      'Văn phong Đắm chìm giác quan: tăng mật độ miêu tả vật lý của ánh sáng, hơi lạnh/hơi ấm, tiếng ồn nền đô thị, mùi mưa/cà phê/khói thuốc/nước hoa, chất liệu vải và nhịp thở để tạo cảm giác hiện diện rõ rệt.',
  },
  {
    id: 'comic_storyboard',
    label: 'Phân cảnh truyện tranh',
    shortDesc: 'Cắt cảnh góc máy, đặc tả khung hình, nhịp nhanh',
    narrativeDirective:
      'Văn phong Phân cảnh truyện tranh: tổ chức cảnh như chuỗi khung hình điện ảnh/manga — cắt góc máy dứt khoát, cận cảnh biểu cảm/đôi tay/ánh mắt, chuyển cảnh gọn, nhịp nhanh và giàu động lực thị giác.',
  },
  {
    id: 'webnovel',
    label: 'Tự sự truyện mạng',
    shortDesc: 'Nhịp nhanh, làm chủ cục diện & sảng khoái có nhân quả',
    narrativeDirective:
      'Văn phong Tự sự truyện mạng: nhịp độ cuốn hút, thiết lập xung đột và điểm gỡ nút sắc nét, mang lại cảm giác chủ động nắm cục diện và sảng khoái thỏa mãn nhưng vẫn tuyệt đối tuân thủ nhân quả thực tế.',
  },
  {
    id: 'deep_subtext',
    label: 'Tự sự chiều sâu',
    shortDesc: 'Sóng ngầm, ẩn ý subtext, bất đối xứng thông tin',
    narrativeDirective:
      'Văn phong Tự sự chiều sâu: ưu tiên lời nói hai lớp nghĩa (subtext), bất đối xứng thông tin giữa các nhân vật, quan sát lợi ích ngầm và sức căng im lặng đằng sau thái độ xã giao lịch sự.',
  },
  {
    id: 'romance',
    label: 'Chuyện tình lãng mạn',
    shortDesc: 'Phát triển tuyến tình cảm tinh tế qua từng giai đoạn',
    narrativeDirective:
      'Văn phong Chuyện tình lãng mạn: tập trung vào rung động tinh tế, khoảng cách cơ thể, những khoảnh khắc vô tình chạm mắt, sự ngập ngừng và quá trình chuyển hóa cảm xúc tự nhiên theo đúng ngưỡng quan hệ.',
  },
  {
    id: 'healing_daily',
    label: 'Đời thường chữa lành',
    shortDesc: 'Thư thái, ấm áp, dừng chân nơi chi tiết bình dị',
    narrativeDirective:
      'Văn phong Đời thường chữa lành: nhịp điệu khoan thai, giàu hơi ấm nhân sinh, dừng lại ở bữa cơm nóng, chuyến xe cuối ngày, cuộc trò chuyện dịu nhẹ và những niềm vui nhỏ bé giữa nhịp sống hối hả.',
  },
  {
    id: 'hot_blooded',
    label: 'Tự sự nhiệt huyết',
    shortDesc: 'Khổ luyện, ý chí vượt giới hạn, tình đồng đội',
    narrativeDirective:
      'Văn phong Tự sự nhiệt huyết: đề cao mồ hôi, kỷ luật bền bỉ, bản lĩnh đối đầu áp lực, khát vọng bứt phá giới hạn bản thân và tinh thần sát cánh cùng đồng đội trong những thời khắc quyết định.',
  },
];

export const REAL_WORLD_SIM_LIFE_STATUS_OPTIONS: Array<{
  label: string;
  defaultProfession: string;
  defaultHousing: string;
  incomeMultiplier: number;
  expenseMultiplier: number;
  cashMultiplier: number;
}> = [
  {
    label: 'Học sinh / Sinh viên',
    defaultProfession: 'Sinh viên đại học năm ba · Làm thêm bán thời gian',
    defaultHousing: 'Phòng trọ nhỏ / Ký túc xá gần trường',
    incomeMultiplier: 0.35,
    expenseMultiplier: 0.45,
    cashMultiplier: 0.35,
  },
  {
    label: 'Mới đi làm',
    defaultProfession: 'Nhân viên văn phòng / Chuyên viên năm đầu',
    defaultHousing: 'Căn hộ studio thuê gần tuyến xe buýt / metro',
    incomeMultiplier: 1.0,
    expenseMultiplier: 0.72,
    cashMultiplier: 1.0,
  },
  {
    label: 'Việc làm ổn định',
    defaultProfession: 'Chuyên viên cao cấp / Quản lý dự án',
    defaultHousing: 'Căn hộ chung cư 1 phòng ngủ sạch sẽ',
    incomeMultiplier: 2.1,
    expenseMultiplier: 1.2,
    cashMultiplier: 3.2,
  },
  {
    label: 'Tự do / Kinh doanh',
    defaultProfession: 'Freelancer / Chủ tiệm độc lập',
    defaultHousing: 'Căn hộ kết hợp góc làm việc tại nhà',
    incomeMultiplier: 2.5,
    expenseMultiplier: 1.45,
    cashMultiplier: 2.8,
  },
  {
    label: 'Thất nghiệp / Đang chuyển hướng',
    defaultProfession: 'Đang tìm việc · Nhận việc thời vụ',
    defaultHousing: 'Phòng trọ bình dân sắp đến kỳ đóng tiền nhà',
    incomeMultiplier: 0.25,
    expenseMultiplier: 0.55,
    cashMultiplier: 0.45,
  },
];

export interface RealWorldSimLocationPreset {
  country: string;
  city: string;
  district: string;
  currencyUnit: string;
  baseMonthlyIncome: number;
  baseFixedExpense: number;
  baseCash: number;
  baseDeposit: number;
}

export const REAL_WORLD_SIM_LOCATION_PRESETS: RealWorldSimLocationPreset[] = [
  {
    country: 'Việt Nam',
    city: 'TP. Hồ Chí Minh',
    district: 'Quận Bình Thạnh',
    currencyUnit: 'VNĐ',
    baseMonthlyIncome: 15_000_000,
    baseFixedExpense: 9_500_000,
    baseCash: 8_500_000,
    baseDeposit: 25_000_000,
  },
  {
    country: 'Việt Nam',
    city: 'Hà Nội',
    district: 'Quận Cầu Giấy',
    currencyUnit: 'VNĐ',
    baseMonthlyIncome: 14_500_000,
    baseFixedExpense: 8_800_000,
    baseCash: 7_800_000,
    baseDeposit: 22_000_000,
  },
  {
    country: 'Hàn Quốc',
    city: 'Seoul',
    district: 'Mapo-gu',
    currencyUnit: '₩',
    baseMonthlyIncome: 3_100_000,
    baseFixedExpense: 1_950_000,
    baseCash: 1_600_000,
    baseDeposit: 6_500_000,
  },
  {
    country: 'Trung Quốc',
    city: 'Thượng Hải',
    district: 'Quận Từ Hối',
    currencyUnit: '¥',
    baseMonthlyIncome: 13_500,
    baseFixedExpense: 8_200,
    baseCash: 7_200,
    baseDeposit: 24_000,
  },
  {
    country: 'Nhật Bản',
    city: 'Tokyo',
    district: 'Shibuya-ku',
    currencyUnit: 'JPY',
    baseMonthlyIncome: 290_000,
    baseFixedExpense: 185_000,
    baseCash: 140_000,
    baseDeposit: 520_000,
  },
  {
    country: 'Hoa Kỳ',
    city: 'New York',
    district: 'Brooklyn',
    currencyUnit: 'USD',
    baseMonthlyIncome: 4_800,
    baseFixedExpense: 3_300,
    baseCash: 2_100,
    baseDeposit: 7_500,
  },
  {
    country: 'Hoa Kỳ',
    city: 'Los Angeles',
    district: 'Koreatown',
    currencyUnit: 'USD',
    baseMonthlyIncome: 4_600,
    baseFixedExpense: 3_100,
    baseCash: 2_000,
    baseDeposit: 6_800,
  },
  {
    country: 'Anh Quốc',
    city: 'London',
    district: 'Camden',
    currencyUnit: '£',
    baseMonthlyIncome: 3_100,
    baseFixedExpense: 2_200,
    baseCash: 1_400,
    baseDeposit: 4_500,
  },
];

export const REAL_WORLD_SIM_CONTRADICTION_PALETTES: RealWorldSimPalette[] = [
  {
    mainColor: 'Trầm tĩnh · Lịch thiệp',
    subColor: 'Đa nghi phòng vệ · Đọc vị người khác',
    shadowColor: 'Lạnh lùng cắt đứt · Âm thầm thu thập bằng chứng phản đòn',
    desire: 'Làm chủ cuộc đời & an toàn tuyệt đối',
    fear: 'Bị phản bội khi đã hạ thấp cảnh giác',
    coreContradiction: 'Khát khao một mối quan hệ chân thành nhưng luôn giữ sẵn đường lui',
  },
  {
    mainColor: 'Ấm áp · Dễ gần',
    subColor: 'Thực dụng ngầm · Giỏi tính toán thiệt hơn',
    shadowColor: 'Thu mình im lặng · Cười nhạt rời khỏi bàn cờ',
    desire: 'Được công nhận giá trị thực & sống dư dả',
    fear: 'Trở thành kẻ vô hình hoặc bị lợi dụng lòng tốt',
    coreContradiction: 'Muốn làm người tốt tử tế nhưng hiểu rõ đời thực chỉ tôn trọng kẻ có thực lực',
  },
  {
    mainColor: 'Lạnh lùng · Ít nói',
    subColor: 'Mềm lòng với chi tiết nhỏ · Trọng lời hứa',
    shadowColor: 'Tự dày vò bản thân · Ôm hết hậu quả một mình',
    desire: 'Một chốn yên ổn không phải đeo mặt nạ',
    fear: 'Gây tổn thương cho người mình trân trọng',
    coreContradiction: 'Dựng tường cao để tự vệ nhưng lại sợ cô độc kéo dài',
  },
  {
    mainColor: 'Khôn khéo · Hoạt ngôn',
    subColor: 'Hoài niệm · Mệt mỏi trước những cuộc xã giao',
    shadowColor: 'Bùng nổ sắc bén · Lật bài ngửa không nể nang',
    desire: 'Tự do tài chính & địa vị không ai dám coi nhẹ',
    fear: 'Mất kiểm soát tương lai và trượt dài xuống đáy',
    coreContradiction: 'Giỏi khuấy động đám đông nhưng chỉ thấy dễ thở khi ở một mình lúc đêm muộn',
  },
  {
    mainColor: 'Nổi loạn · Thẳng thắn',
    subColor: 'Kỷ luật ngầm · Khao khát chứng minh bản thân',
    shadowColor: 'Cố chấp cực đoan · Đốt cầu không hối tiếc',
    desire: 'Tự do tuyệt đối sống theo luật của riêng mình',
    fear: 'Bị giam cầm trong khuôn mẫu tầm thường',
    coreContradiction: 'Chống lại mọi quy tắc áp đặt nhưng lại tự đặt kỷ luật khắc nghiệt nhất cho bản thân',
  },
  {
    mainColor: 'Thực tế · Bền bỉ',
    subColor: 'Lãng mạn kín đáo · Giữ một ước mơ dang dở',
    shadowColor: 'Liều lĩnh đánh cược tất cả khi bị dồn tới chân tường',
    desire: 'Đổi đời bằng chính đôi tay mình và bảo vệ người thân',
    fear: 'Bất lực nhìn cơ hội vụt mất vì thiếu tiền và thiếu quyền',
    coreContradiction: 'Sống chặt chẽ từng đồng nhưng sẵn sàng đánh đổi lớn cho một lý tưởng hiếm hoi',
  },
  {
    mainColor: 'Lý tưởng hóa · Dịu dàng',
    subColor: 'Cứng đầu · Khó tha thứ cho sự giả tạo',
    shadowColor: 'Đóng băng cảm xúc · Trở nên tàn nhẫn một cách lý trí',
    desire: 'Được yêu thật lòng và tạo ra điều có ý nghĩa lâu dài',
    fear: 'Đánh mất bản chất lương thiện giữa guồng quay thực dụng',
    coreContradiction: 'Tin vào phần đẹp đẽ của con người nhưng nhìn thấu rất nhanh những vết nứt dối trá',
  },
];

export const DEFAULT_REAL_WORLD_SIM_PROFILE: RealWorldSimProfile = {
  writingStyle: 'natural',
  country: 'Việt Nam',
  city: 'TP. Hồ Chí Minh',
  district: 'Quận Bình Thạnh',
  eraYear: 2026,
  openingScene:
    'Một buổi sáng đầu tuần hơi oi nắng trong căn hộ thuê nhỏ ở Bình Thạnh; tiếng xe cộ ngoài trục đường lớn hòa cùng thông báo lịch làm việc và hóa đơn đầu tháng vừa nhảy trên màn hình điện thoại.',
  lifeStatus: 'Mới đi làm',
  profession: 'Chuyên viên sản phẩm · Văn phòng quận 1',
  housing: 'Căn hộ studio thuê tại Bình Thạnh',
  currencyUnit: 'VNĐ',
  palette: { ...REAL_WORLD_SIM_CONTRADICTION_PALETTES[0] },
  worldMod: '',
  r18Enabled: false,
};

export function getRealWorldSimWritingStylePreset(
  styleId?: string | null,
): RealWorldSimWritingStylePreset {
  const key = String(styleId || '').trim().toLowerCase();
  return (
    REAL_WORLD_SIM_WRITING_STYLES.find(
      (s) => s.id === key || s.label.toLowerCase() === key,
    ) || REAL_WORLD_SIM_WRITING_STYLES[0]
  );
}

export function inferRealWorldSimCurrencyUnit(
  country?: string,
  city?: string,
  explicit?: string,
): string {
  const cleanExplicit = String(explicit || '').trim();
  if (cleanExplicit) return cleanExplicit;
  const hay = `${country || ''} ${city || ''}`.toLowerCase();
  if (/(việt\s*nam|vietnam|hồ\s*chí\s*minh|sài\s*gòn|hà\s*nội|đà\s*nẵng)/i.test(hay)) {
    return 'VNĐ';
  }
  if (/(hàn\s*quốc|korea|seoul|busan|gangnam|incheon)/i.test(hay)) {
    return '₩';
  }
  if (/(trung\s*quốc|china|thượng\s*hải|bắc\s*kinh|thâm\s*quyến|hàng\s*châu|thành\s*đô)/i.test(hay)) {
    return '¥';
  }
  if (/(nhật\s*bản|japan|tokyo|osaka|kyoto)/i.test(hay)) {
    return 'JPY';
  }
  if (/(anh\s*quốc|uk|united\s*kingdom|london|manchester)/i.test(hay)) {
    return '£';
  }
  if (/(pháp|đức|ý|tây\s*ban\s*nha|paris|berlin|milan|madrid|châu\s*âu|europe)/i.test(hay)) {
    return '€';
  }
  return 'USD';
}

export function findRealWorldSimLocationPreset(
  country?: string,
  city?: string,
): RealWorldSimLocationPreset {
  const cLower = String(city || '').trim().toLowerCase();
  const coLower = String(country || '').trim().toLowerCase();
  const exactCity = REAL_WORLD_SIM_LOCATION_PRESETS.find(
    (p) => cLower && p.city.toLowerCase().includes(cLower),
  );
  if (exactCity) return exactCity;
  const exactCountry = REAL_WORLD_SIM_LOCATION_PRESETS.find(
    (p) => coLower && p.country.toLowerCase().includes(coLower),
  );
  if (exactCountry) return exactCountry;
  return REAL_WORLD_SIM_LOCATION_PRESETS[0];
}

export function rollRealWorldSimContradictionPalette(
  currentMainColor?: string,
): RealWorldSimPalette {
  const pool = REAL_WORLD_SIM_CONTRADICTION_PALETTES.filter(
    (p) => p.mainColor !== currentMainColor,
  );
  const pick =
    pool[Math.floor(Math.random() * pool.length)] ||
    REAL_WORLD_SIM_CONTRADICTION_PALETTES[0];
  return { ...pick };
}

export function normalizeRealWorldSimProfile(
  raw?: Partial<RealWorldSimProfile> | null,
): RealWorldSimProfile {
  const stylePreset = getRealWorldSimWritingStylePreset(raw?.writingStyle);
  const country = String(raw?.country || DEFAULT_REAL_WORLD_SIM_PROFILE.country).trim() || 'Việt Nam';
  const city = String(raw?.city || DEFAULT_REAL_WORLD_SIM_PROFILE.city).trim() || 'TP. Hồ Chí Minh';
  const district = String(raw?.district ?? '').trim();
  const eraNum = Number(raw?.eraYear);
  const eraYear =
    Number.isFinite(eraNum) && eraNum >= 1900 && eraNum <= 2150
      ? Math.trunc(eraNum)
      : 2026;
  const lifeStatus =
    String(raw?.lifeStatus || DEFAULT_REAL_WORLD_SIM_PROFILE.lifeStatus).trim() ||
    'Mới đi làm';
  const statusPreset =
    REAL_WORLD_SIM_LIFE_STATUS_OPTIONS.find((s) => s.label === lifeStatus) ||
    REAL_WORLD_SIM_LIFE_STATUS_OPTIONS[1];
  const profession =
    String(raw?.profession || '').trim() || statusPreset.defaultProfession;
  const housing =
    String(raw?.housing || '').trim() || statusPreset.defaultHousing;
  const currencyUnit = inferRealWorldSimCurrencyUnit(
    country,
    city,
    raw?.currencyUnit,
  );
  const rawPalette: Partial<RealWorldSimPalette> =
    raw?.palette && typeof raw.palette === 'object' ? raw.palette : {};
  const fallbackPalette = DEFAULT_REAL_WORLD_SIM_PROFILE.palette;
  const mainColor =
    String(rawPalette.mainColor || fallbackPalette.mainColor).trim() ||
    fallbackPalette.mainColor;
  const subColor =
    String(rawPalette.subColor || fallbackPalette.subColor).trim() ||
    fallbackPalette.subColor;
  const shadowColor =
    String(rawPalette.shadowColor || fallbackPalette.shadowColor).trim() ||
    fallbackPalette.shadowColor;
  const desire =
    String(rawPalette.desire || fallbackPalette.desire).trim() ||
    fallbackPalette.desire;
  const fear =
    String(rawPalette.fear || fallbackPalette.fear).trim() ||
    fallbackPalette.fear;
  const coreContradiction =
    String(rawPalette.coreContradiction || '').trim() ||
    `${mainColor} nhưng ẩn giấu ${subColor}; khao khát "${desire}" trong khi sợ "${fear}".`;

  return {
    writingStyle: stylePreset.id,
    country,
    city,
    district,
    eraYear,
    openingScene: String(raw?.openingScene ?? DEFAULT_REAL_WORLD_SIM_PROFILE.openingScene).trim(),
    lifeStatus,
    profession,
    housing,
    currencyUnit,
    palette: {
      mainColor,
      subColor,
      shadowColor,
      desire,
      fear,
      coreContradiction,
    },
    worldMod: String(raw?.worldMod ?? '').trim(),
    r18Enabled: Boolean(raw?.r18Enabled),
  };
}

export function buildRealWorldSimProfilePromptBlock(
  rawProfile?: Partial<RealWorldSimProfile> | null,
): string {
  const profile = normalizeRealWorldSimProfile(rawProfile);
  const stylePreset = getRealWorldSimWritingStylePreset(profile.writingStyle);
  const hasWorldMod = Boolean(profile.worldMod && profile.worldMod.trim());
  const placeLabel = [profile.district, profile.city, profile.country]
    .filter(Boolean)
    .join(', ');

  return [
    '[HỒ SƠ KHỞI TẠO — TRÌNH MÔ PHỎNG THẾ GIỚI THỰC (BẮT BUỘC BÁM SÁT 100%)]',
    `- Gói Văn Phong Tự Sự đang kích hoạt: ${stylePreset.label} (${stylePreset.shortDesc}).`,
    `  + Chỉ thị hành văn: ${stylePreset.narrativeDirective}`,
    `- Bối cảnh Niên đại & Địa điểm thực tế: Năm ${profile.eraYear} · ${placeLabel} (Đơn vị tiền tệ địa phương: ${profile.currencyUnit}).`,
    `- Tình trạng cuộc sống & Nghề nghiệp: ${profile.lifeStatus} · ${profile.profession} · Nơi ở: ${profile.housing}.`,
    profile.openingScene ? `- Khung cảnh mở đầu đã chọn: ${profile.openingScene}` : '',
    '- Bảng Màu Tâm Lý Nhân Vật Chính (3 tầng & Mâu thuẫn nội tại):',
    `  + Màu chính (60–70% thường ngày): ${profile.palette.mainColor}`,
    `  + Màu phụ (30–40% ẩn giấu): ${profile.palette.subColor}`,
    `  + Màu bóng tối (dưới áp lực cực độ): ${profile.palette.shadowColor}`,
    `  + Dục vọng cốt lõi: ${profile.palette.desire} | Nỗi sợ cốt lõi: ${profile.palette.fear}`,
    profile.palette.coreContradiction
      ? `  + Mâu thuẫn nội tại: ${profile.palette.coreContradiction}`
      : '',
    `- Quy tắc Ranh giới Hiện thực & Siêu nhiên: ${
      hasWorldMod
        ? `BÀN TAY VÀNG / QUY TẮC ĐẶC BIỆT ĐÃ BẬT — "${profile.worldMod}". Năng lực này có hiệu lực ngay lập tức nhưng TUYỆT ĐỐI tuân thủ nguyên tắc "Có hiệu lực là có trách nhiệm": phải có cái giá/giới hạn/dấu vết và thế giới xung quanh phản ứng chân thực theo chuỗi nhân quả.`
        : 'THUẦN HIỆN THỰC 100% — TUYỆT ĐỐI CẤM tự ý thêm phép thuật, dị năng, bảng hệ thống nhiệm vụ siêu nhiên hay tình tiết phi vật lý.'
    }`,
    `- Chế độ R18: ${
      profile.r18Enabled
        ? 'BẬT (tuân thủ nghiêm ngặt ranh giới tự chủ, tâm lý, sự đồng thuận và giai đoạn quan hệ thực tế của từng nhân vật; không ép tiến độ phi lý).'
        : 'TẮT (giữ ranh giới lãng mạn/gần gũi tinh tế, dừng đúng mực, không miêu tả nội dung tình dục rõ ràng).'
    }`,
  ]
    .filter(Boolean)
    .join('\n');
}

interface RawRealWorldSimLoreSeed {
  uid: number;
  name: string;
  keywords: string[];
  constant: boolean;
  order: number;
  content: string;
}

const REAL_WORLD_SIM_LORE_SEEDS: RawRealWorldSimLoreSeed[] = [
  // =========================================================================
  // PHẦN A — LUẬT NỀN CỐT LÕI (UID 0–5 NGUYÊN VĂN TỪ real_world_sim_lore.json)
  // =========================================================================
  {
    uid: 0,
    name: '[L1] Quy Tắc Ranh Giới Hiện Thực, Nhân Quả & Hệ Thống Thời Gian',
    keywords: [
      'mô phỏng thế giới thực',
      'thực tế',
      'quy luật',
      'siêu nhiên',
      'bàn tay vàng',
      'thời gian',
      'hiện thực',
    ],
    constant: true,
    order: 100,
    content: `[Quy Tắc Nền Tảng — Trình Mô Phỏng Thế Giới Thực]
1. Nền tảng Hiện thực & Nhân quả:
   - Các quy luật vật lý, kinh tế, cấu trúc xã hội và tâm lý nhân tính ngoài đời thực của đúng niên đại/quốc gia/thành phố đã chọn là nền móng mặc định.
   - Có hiệu lực là có trách nhiệm: Nếu {{user}} thiết lập năng lực siêu nhiên, bàn tay vàng hoặc quy tắc đặc biệt, năng lực đó có hiệu lực ngay lập tức nhưng bắt buộc phải gánh chịu hệ quả thực tế (nguồn năng lượng, cái giá sử dụng, phản ứng xã hội, sự truy xét của thể chế). Kể cả khi thiết lập vô địch, thế giới xung quanh vẫn phải phản ứng chân thực theo chuỗi nhân quả.
   - Cấm tự ý thêm yếu tố siêu nhiên/giả tưởng chưa được {{user}} tuyên bố hoặc suy ra từ thiết lập đã khóa.
2. Hệ thống Thời gian Thực tế:
   - Chỉ có một nguồn sự thật thời gian duy nhất (Ngày/Tháng/Năm · Thứ · Giờ:Phút). Thời gian trôi theo tiêu hao thực tế: trò chuyện ngắn (+5–15 phút), bữa ăn (+30–60 phút), hẹn hò/xã giao (+2–4 giờ), một ngày làm việc (+8–10 giờ), giấc ngủ (+6–8 giờ).
   - Khi thời gian bước qua chu kỳ mới (qua bữa ăn, đêm khuya, đầu tháng trả tiền thuê nhà/hóa đơn, kỳ lương), hệ thống tự động kết toán thu chi, hồi phục/mệt mỏi và nhịp đập cuộc sống của các NPC.
3. Khung UI Card Tự Động:
   - Bọc gọn tin nhắn điện thoại / nhóm chat vào \`:::chat\`, bảng tin địa phương & thế giới (5+3) / mạng xã hội vào \`:::news\`, bảng thu chi · tài chính cá nhân vào \`:::dashboard\`, và thông báo năng lực đặc biệt (chỉ khi Bàn Tay Vàng đang bật) vào \`:::system\`.`,
  },
  {
    uid: 1,
    name: '[L1] Hệ Thống Bảng Màu Nhân Vật (Màu Chính/Phụ/Bóng Tối) & Văn Phong Tự Sự',
    keywords: [
      'tính cách',
      'bảng màu',
      'mâu thuẫn',
      'dục vọng',
      'nỗi sợ',
      'văn phong',
      'cảm xúc',
      'trạng thái',
    ],
    constant: true,
    order: 99,
    content: `[Hệ Thống Bảng Màu Tâm Lý & Kỷ Luật Tự Sự]
1. Bảng Màu Nhân Vật (Chống nhân vật một màu):
   - Mỗi nhân vật (cả {{user}} và NPC) được nhào nặn bởi 3 tầng màu và Mâu thuẫn nội tại:
     + Màu chính (60–70% hành vi thường ngày): VD Ấm áp, Lạnh lùng, Trầm tĩnh, Khôn khéo, Nổi loạn, Thực tế, Lý tưởng hóa...
     + Màu phụ (30–40% ẩn giấu): VD bề ngoài lạnh lùng nhưng nội tâm mềm yếu, hoặc ngoài mặt hòa nhã nhưng bên trong đa nghi phòng vệ.
     + Màu bóng tối (bộc lộ dưới áp lực cực độ hoặc khi bị phản bội): VD thu mình im lặng, bùng nổ công kích, hoặc âm thầm thu thập bằng chứng phản đòn.
   - Dục vọng & Nỗi sợ song hành: Khao khát được yêu ↔ Sợ cô độc; Kiểm soát/Quyền lực ↔ Sợ bất lực; An toàn/Ổn định ↔ Sợ biến động; Được công nhận ↔ Sợ bị ngó lơ; Tự do ↔ Sợ bị kiểm soát.
2. Kỷ luật Trình bày Tự sự:
   - Chỉ miêu tả những gì quan sát được qua hành vi, ánh mắt, giọng điệu, nhiệt độ, mùi hương và phản ứng cơ thể; tuyệt đối không viết thẳng điểm số thiện cảm hay thuật ngữ tâm lý học khô khan vào chính văn.
   - Mức độ R18 tuân thủ nghiêm ngặt công tắc thiết lập của phiên chơi và ranh giới tự chủ, tâm lý, giai đoạn quan hệ của từng nhân vật.`,
  },
  {
    uid: 2,
    name: '[L2] Khung Xương NPC 3 Chiều, Cuộc Sống Độc Lập & Ngưỡng Quan Hệ',
    keywords: [
      'npc',
      'nhân vật',
      'gặp gỡ',
      'người qua đường',
      'lịch trình',
      'liên lạc',
      'nhắn tin',
      'hẹn',
      'quan hệ',
      'thiện cảm',
    ],
    constant: false,
    order: 98,
    content: `[Cuộc Sống Độc Lập Của NPC & Phát Triển Quan Hệ]
1. Khung xương NPC 3 chiều (Cơ thể · Tâm lý · Xã hội):
   - Chiều cơ thể (6 chỉ số str, agi, con, int, per, cha + ngoại hình, thể hình gắn liền nghề nghiệp và lối sống), chiều tâm lý (Bảng màu + Dấu ấn quá khứ), chiều xã hội (tầng lớp kinh tế, học vấn, nghề nghiệp). Cấm rập khuôn theo vùng miền hay nhãn nghề nghiệp.
2. Luật thép NPC không xoay quanh {{user}}:
   - NPC có công việc, lịch trình, nỗi lo và vòng tròn xã giao riêng. Khi {{user}} nhắn tin hoặc gọi điện, phải xét khung giờ và lịch trình hiện tại (đang tăng ca sẽ trả lời ngắn gọn, đang ngủ sẽ không nghe máy ngay — cấm trực tuyến 24/7 vô điều kiện).
   - Khi {{user}} vắng mặt nhiều ngày/tuần, cuộc sống NPC vẫn tiếp diễn (thăng chức, thất nghiệp, yêu đương, chia tay, ốm đau) và lộ dấu vết trong lần gặp lại.
3. Ngưỡng Quan hệ & Chủ động:
   - Người qua đường nơi công cộng chỉ có ấn tượng thoáng qua; chỉ nâng cấp thành NPC có hồ sơ khi {{user}} chủ động bắt chuyện, tương tác sâu hoặc điều tra.
   - Quan hệ có quán tính: một lời khen không biến người lạ thành tri kỷ, một lời xin lỗi hoa mỹ không xóa sạch sự phản bội. Ngưỡng NPC chủ động: hẹn ra ngoài (Thiện cảm > 35), nhờ giúp đỡ (Tin tưởng > 30), tâm sự sâu (Tin tưởng > 50), chủ động tạo không gian riêng tư (Hấp dẫn > 45 & Thiện cảm > 40).`,
  },
  {
    uid: 3,
    name: '[L3] Sương Mù Thông Tin (8 Cấp Độ Tin Cậy), Tin Tức (5 Địa Phương + 3 Thế Giới) & Sự Kiện',
    keywords: [
      'tin tức',
      'báo chí',
      'tin đồn',
      'thông tin',
      'nguồn tin',
      'mạng xã hội',
      'hot search',
      'dư luận',
      'sự kiện',
      'ngẫu nhiên',
    ],
    constant: false,
    order: 97,
    content: `[Sương Mù Thông Tin, Bảng Tin Công Cộng & Nhịp Đập Sự Kiện]
1. Sương mù thông tin (8 cấp độ kênh tin):
   - Cấp 1 (Tự mình trải nghiệm) > Cấp 2 (Bằng chứng trực tiếp/ghi âm/tài liệu) > Cấp 3 (Thông tin chính thức/chuyên môn) > Cấp 4 (Lời kể người quen đáng tin) > Cấp 5 (Người quen bình thường) > Cấp 6 (Người lạ/nhân chứng) > Cấp 7 (Mạng xã hội/mạng mở — độ méo mó cao) > Cấp 8 (Tin đồn vỉa hè/ẩn danh).
   - Khi NPC nói về tin đồn phải nêu rõ nguồn nghe/thấy ở đâu; cấm tự động nâng tin đồn cấp 6–8 thành sự thật khách quan.
2. Bảng tin tức & Dư luận (5 tin địa phương + 3 tin thế giới):
   - Phản ánh đời sống xã hội xung quanh thành phố và thế giới. Mặc định KHÔNG xoay quanh {{user}}; chuyện riêng tư hoặc hẹn hò bí mật không tự động lên báo trừ khi có phóng viên, nhân chứng công khai hoặc lan truyền mạng đủ lớn.
3. Sự kiện ngẫu nhiên & Vĩ mô:
   - Chia làm 4 nhóm: Tạp âm cuộc sống (hỏng đồ, kẹt xe, thông báo đột xuất), Cơ hội (mối quan hệ mới, đầu mối việc làm), Khó khăn (sự cố nhà ở, xung đột công sở, ốm vặt) và Biến động vĩ mô (kinh tế, chính sách, thời tiết) có điềm báo hợp lý.`,
  },
  {
    uid: 4,
    name: '[L3] Kinh Tế Đời Thực, Dòng Tiền, Nghề Nghiệp & Thương Mại',
    keywords: [
      'tiền',
      'tài chính',
      'lương',
      'thuê nhà',
      'nợ',
      'công việc',
      'phỏng vấn',
      'khởi nghiệp',
      'đầu tư',
      'chi tiêu',
      'mua',
      'bán',
    ],
    constant: false,
    order: 96,
    content: `[Hệ Thống Kinh Tế, Nghề Nghiệp & Sổ Sách Đời Thực]
1. Dòng tiền & Phân tách tài sản:
   - Tách bạch rõ Tiền mặt khả dụng (Cash), Tiền gửi tiết kiệm (Deposit), Đầu tư (Invest), Khoản nợ/Tín dụng (Debt/Credit), Bất động sản/Xe cộ và Thu nhập/Chi phí cố định hàng tháng.
   - Chi tiêu cụ thể hóa theo vật giá địa phương và niên đại (bát mì bao nhiêu tiền, cước xe bao nhiêu, tiền thuê nhà đến hạn ngày nào); không tự dưng sinh ra thu nhập hoặc khoản nợ không rõ nguồn gốc.
2. Nghề nghiệp & Khởi nghiệp:
   - Xin việc qua quy trình thực tế (hồ sơ, phỏng vấn, thử việc, ngưỡng bằng cấp/kỹ năng). Thăng chức đòi hỏi tích lũy năng lực, thành tích và quan hệ.
   - Mở công ty/cửa hàng cần sản phẩm, khách hàng, mặt bằng, vốn, nhân sự và giấy phép; lãi lỗ tích lũy theo quyết định kinh doanh và thị trường thực tế.`,
  },
  {
    uid: 5,
    name: '[L3] Cơ Thể, Y Tế, Kỹ Năng, Giao Thông & Hệ Quả Pháp Luật',
    keywords: [
      'sức khỏe',
      'mệt',
      'ốm',
      'bệnh viện',
      'đói',
      'ăn cơm',
      'tập luyện',
      'kỹ năng',
      'đánh nhau',
      'cảnh sát',
      'phạm pháp',
      'trộm',
      'du lịch',
      'di chuyển',
    ],
    constant: false,
    order: 95,
    content: `[Trạng Thái Cơ Thể, Kỹ Năng & Pháp Luật Đời Thực]
1. Sức khỏe, Thể lực & Ăn uống:
   - Sức khỏe (HP), Tinh lực (Energy), Áp lực (Stress), Tâm trạng và Dục vọng biến đổi liên tục theo giấc ngủ, dinh dưỡng, vận động và thương tích. Vết thương nặng hay bệnh tật cần thời gian điều trị thực tế, không tự khỏi sau một câu thoại.
   - Kỹ năng (Cấp 0: Chưa biết → Cấp 1: Nhập môn → Cấp 2: Thành thạo cơ bản → Cấp 3: Chuyên nghiệp → Cấp 4: Chuyên gia → Cấp 5: Đỉnh cao) tăng tiến qua học tập và rèn luyện dài hạn.
2. Đối kháng & Hệ quả Pháp luật:
   - Đối kháng quyết định bởi quân số, khoảng cách, vũ khí, địa hình, thể hình và sự huấn luyện — không phải trò trừ máu theo lượt.
   - Mọi hành vi phạm pháp (trộm cắp, lừa đảo, hành hung, đột nhập...) đều để lại dấu vết thực tế (camera, nhân chứng, dòng tiền, pháp y). Khi bị tạm giữ hoặc điều tra, thế giới bên ngoài vẫn tiếp tục vận hành chứ không đóng băng chờ đợi.`,
  },

  // =========================================================================
  // PHẦN B — TỪ ĐIỂN THẾ GIỚI THẬT CHỌN LỌC (UID 6–8, KÍCH HOẠT THEO TỪ KHÓA)
  // =========================================================================
  {
    uid: 6,
    name: '[Từ Điển Đời Thật] Tập Đoàn Công Nghệ, Ngân Hàng, Quỹ Đầu Tư & Thương Trường',
    keywords: [
      'công ty',
      'tập đoàn',
      'cổ phiếu',
      'đầu tư',
      'phỏng vấn',
      'khởi nghiệp',
      'phố wall',
      'seoul',
      'thượng hải',
      'việt nam',
    ],
    constant: false,
    order: 94,
    content: `[Từ Điển Công Sở, Tập Đoàn & Thị Trường Tài Chính Đời Thật — Chống Chế Tên Giả]
Sử dụng đúng tên các doanh nghiệp, ngân hàng, quỹ đầu tư và sàn giao dịch có thật phù hợp với niên đại đang chơi khi {{user}} đi làm, phỏng vấn xin việc, khởi nghiệp, gửi tiết kiệm hoặc đầu tư chứng khoán:
- Việt Nam (TP.HCM / Hà Nội — Sàn HOSE, HNX): Vingroup, FPT, Masan, Techcombank, Vietcombank, BIDV, VNG, Thế Giới Di Động, Viettel, Vinamilk và hệ sinh thái startup công nghệ, F&B, bất động sản địa phương.
- Mỹ (Silicon Valley & Phố Wall — Sàn NASDAQ, NYSE):
  + Công nghệ & AI: Apple, NVIDIA (Jensen Huang), Microsoft, OpenAI (Sam Altman), Tesla & SpaceX (Elon Musk), Meta (Mark Zuckerberg), Google/Alphabet, Amazon (Jeff Bezos).
  + Ngân hàng & Quỹ đầu tư: Goldman Sachs, JP Morgan, Morgan Stanley, BlackRock, Blackstone, Berkshire Hathaway (Warren Buffett), Sequoia Capital, Andreessen Horowitz (a16z), Y Combinator, SoftBank Vision Fund.
- Hàn Quốc (Seoul / Gangnam — Sàn KOSPI): Samsung (Lee Jae-yong), SK Group, Hyundai Motor, LG, Naver, Kakao, HYBE, Krafton.
- Trung Quốc (Thượng Hải / Bắc Kinh / Hàng Châu / Thâm Quyến — Sàn HKEX, SSE): Tencent (Mã Hóa Đằng), ByteDance (Trương Nhất Minh), Alibaba (Jack Ma), Huawei, Xiaomi (Lôi Quân), BYD, CATL, NetEase, Bilibili, Tập đoàn Duyệt Văn.
- Quy luật thực tế: Lộ trình gọi vốn (Pre-Seed → Seed → Series A/B/C → IPO), quy trình tuyển dụng doanh nghiệp lớn (CV → bài test → phỏng vấn chuyên môn → HR offer → thử việc 2 tháng) và biến động cổ phiếu theo báo cáo tài chính/chính sách vĩ mô đều vận hành đúng logic đời thực, không có bàn tay vàng ẩn.`,
  },
  {
    uid: 7,
    name: '[Từ Điển Đời Thật] Showbiz Quốc Tế, K-Pop, C-Biz, Blogger MXH & Tọa Độ Thành Phố',
    keywords: [
      'showbiz',
      'minh tinh',
      'idol',
      'rapper',
      'streamer',
      'tiktok',
      'tiểu hồng thư',
      'weibo',
      'sự kiện',
      'tiệc',
      'bar',
      'club',
    ],
    constant: false,
    order: 93,
    content: `[Từ Điển Nghệ Sĩ, KOL/Streamer & Tọa Độ Thành Phố Đời Thật — Chống Chế Tên Giả]
Khi nhân vật dạo phố, đi cà phê/bar/sự kiện, lướt mạng xã hội (TikTok, Tiểu Hồng Thư, Douyin, Weibo, Instagram, YouTube) hoặc tình cờ chạm mặt ngoài đời thực, dùng tên nghệ sĩ, creator và địa danh có thật tương ứng với thành phố (tuyệt đối không để siêu sao tự nhiên thân thiết vô lý nếu chưa có cơ duyên thực tế):
- US-UK & Hollywood: Travis Scott, Kendrick Lamar, Drake, Kanye West, Playboi Carti, A$AP Rocky, SZA, The Weeknd, Rihanna, Taylor Swift, Billie Eilish, Dua Lipa, Sabrina Carpenter, Bruno Mars, Timothée Chalamet, Zendaya, Margot Robbie, Leonardo DiCaprio; siêu mẫu Bella Hadid, Gigi Hadid, Kendall Jenner, Hailey Bieber.
- Hàn Quốc (K-Pop / K-Drama / KOL): Jennie, Jisoo, Rosé, Lisa (BLACKPINK), Karina, Winter (aespa), NewJeans, Jang Wonyoung (IVE), IU, Suzy, G-Dragon, Jungkook, V (BTS), Cha Eun-woo, Song Hye-kyo, Han So-hee, Go Youn-jung; YouTuber/KOL Song Ji-a (Freezia), Pony, Dex, Tzuyang, Pani Bottle.
- Trung Quốc (C-Biz / Tiểu Hồng Thư / Douyin): Địch Lệ Nhiệt Ba, Dương Mịch, Triệu Lệ Dĩnh, Lưu Diệc Phi, Bạch Lộc, Triệu Lộ Tư, Ngu Thư Hân, Dương Tử, Điền Hi Vi, Tiêu Chiến, Vương Nhất Bác, Châu Kiệt Luân, Jackson Wang; Blogger & Streamer Dịch Mộng Linh, Châu Dương Thanh, Lý Giai Kỳ, Đổng Vũ Huy, Chu Thục Di, Hà Đồng Học; giới danh viện Diêu An Na, Hà Siêu Liên, siêu mẫu Lưu Văn, Hề Mộng Dao.
- Streamer & Creator Quốc tế: Kai Cenat, IShowSpeed, Pokimane, Valkyrae, TenZ, Ludwig, Emma Chamberlain, Wisdom Kaye, Nara Smith, Caleb Simpson.
- Tọa độ đời thực theo thành phố:
  + Los Angeles & New York: Nobu Malibu, Chateau Marmont, Delilah, Erewhon, Melrose/Fairfax; SoHo, Carbone, Zero Bond, Casa Cipriani, Central Park, Tribeca.
  + Seoul: Cheongdam-dong, Apgujeong Rodeo, Hannam-dong, Seongsu-dong (phố pop-up & cà phê thời trang), Hongdae, Itaewon.
  + Thượng Hải & Bắc Kinh: An Phúc Lộ (Anfu Road), Ngoại Bến (The Bund), Tân Thiên Địa, Tĩnh An; Tam Lý Đồn, Triều Dương, SKP.
  + Tokyo & London: Harajuku, Shibuya, Aoyama, Ginza, Daikanyama; Soho, Shoreditch, Mayfair.`,
  },
  {
    uid: 8,
    name: '[Từ Điển Đời Thật] Bóng Đá Châu Âu & Esports 2026 (Nền Tin Tức Thế Giới)',
    keywords: [
      'bóng đá',
      'esports',
      'world cup',
      'c1',
      'cktg',
      'tin tức',
      'thể thao',
    ],
    constant: false,
    order: 92,
    content: `[Từ Điển Thể Thao, Bóng Đá Châu Âu & Esports 2026 — Nền Cho Bảng Tin Thế Giới]
Dùng làm bối cảnh đời thực chân xác cho mục 3 tin tức thế giới trên Điện thoại nhỏ, cuộc trò chuyện ngoài quán cà phê hoặc nhịp sống thể thao quanh năm (không ép {{user}} thành cầu thủ/tuyển thủ trừ khi hồ sơ quy định):
- Bóng đá Châu Âu & Quốc tế (Premier League, La Liga, Champions League, World Cup 2026):
  + Anh: Arsenal (Mikel Arteta, Bukayo Saka, Martin Ødegaard, Declan Rice), Man City (Pep Guardiola, Erling Haaland, Rodri, Phil Foden), Liverpool (Mohamed Salah, Virgil van Dijk), Chelsea (Cole Palmer), Man Utd (Bruno Fernandes, Kobbie Mainoo).
  + Tây Ban Nha, Đức, Pháp, Ý & Quốc tế: Real Madrid (Kylian Mbappé, Vinícius Jr, Jude Bellingham), FC Barcelona (Lamine Yamal, Pedri), Bayern Munich (Harry Kane, Jamal Musiala), PSG (Ousmane Dembélé, Achraf Hakimi), Inter Milan, AC Milan, Inter Miami (Lionel Messi), Al-Nassr (Cristiano Ronaldo).
  + Truyền thông chuyển nhượng thực tế: Fabrizio Romano, David Ornstein, Sky Sports, The Athletic.
- Esports (Liên Minh Huyền Thoại · Mốc 2026):
  + LCK (Hàn Quốc): T1 (Faker, Doran, Oner, Peyz, Keria), Gen.G (Chovy, Kiin, Canyon, Ruler), Hanwha Life Esports / HLE (Zeus, Kanavi, Zeka, Gumayusi, Delight), Dplus KIA (ShowMaker), KT Rolster (Bdd).
  + LPL (Trung Quốc): Bilibili Gaming / BLG (Bin, Xun, Knight, Viper, ON), Top Esports / TES (369, JackeyLove), JD Gaming (GALA), Invictus Gaming (Rookie, Meiko), Weibo Gaming (Xiaohu, Elk).
  + Phương Tây & Việt Nam: G2 Esports (Caps), Karmine Corp, Cloud9, Team Liquid; GAM Esports (Levi, Kiaya), Team Secret Whales (LCP/VCS).`,
  },
];

export function getRealWorldSimBuiltInLorebookEntries(): WorldLorebookEntry[] {
  return REAL_WORLD_SIM_LORE_SEEDS.map((seed) => ({
    id: `${REAL_WORLD_SIM_BUILTIN_ENTRY_PREFIX}${seed.uid}`,
    name: seed.name,
    keywords: seed.keywords,
    content: seed.content,
    enabled: true,
    constant: seed.constant,
    order: seed.order,
    category: 'world',
    priority: seed.order,
    alwaysActive: seed.constant,
  }));
}

export function stripRealWorldSimBuiltInLorebook(
  entries?: WorldLorebookEntry[] | null,
): WorldLorebookEntry[] {
  if (!Array.isArray(entries)) return [];
  return entries.filter(
    (entry) =>
      entry &&
      typeof entry.id === 'string' &&
      !entry.id.startsWith(REAL_WORLD_SIM_BUILTIN_ENTRY_PREFIX),
  );
}

export function mergeWithRealWorldSimBuiltInLorebook(
  existingEntries?: WorldLorebookEntry[] | null,
): WorldLorebookEntry[] {
  const builtIns = getRealWorldSimBuiltInLorebookEntries();
  const existingMap = new Map<string, WorldLorebookEntry>();
  const customEntries: WorldLorebookEntry[] = [];

  if (Array.isArray(existingEntries)) {
    for (const entry of existingEntries) {
      if (!entry || typeof entry.id !== 'string') continue;
      if (entry.id.startsWith(REAL_WORLD_SIM_BUILTIN_ENTRY_PREFIX)) {
        existingMap.set(entry.id, entry);
      } else {
        customEntries.push(entry);
      }
    }
  }

  const mergedBuiltIns = builtIns.map((builtIn) => {
    const prev = existingMap.get(builtIn.id);
    if (!prev) return builtIn;
    return {
      ...builtIn,
      enabled: prev.enabled !== false,
    };
  });

  return [...mergedBuiltIns, ...customEntries];
}
