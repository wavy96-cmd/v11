import {
  DifferentLifeProfile,
  DifferentLifeStage,
  KhacBietVanTuongLifePace,
  KhacBietVanTuongProfile,
  KhacBietVanTuongRegionContext,
  KhacBietVanTuongStageId,
  WorldLorebookEntry,
} from '../types/ark';

export const KHAC_BIET_VAN_TUONG_BUILTIN_ENTRY_PREFIX = 'builtin_kbvt_';
export const LEGACY_DIFFERENT_LIFE_PREFIX = 'builtin_difflife_';

export const KHAC_BIET_VAN_TUONG_BUILTIN_LOREBOOK_META = {
  title: 'Cuộc Đời Khác Biệt × Nhân Sinh Vạn Tượng · Quy Chuẩn Thế Giới Hiện Thực',
  version: '2.0',
  entryCount: 7,
  constantCount: 4,
  keywordCount: 3,
} as const;

export interface KhacBietStagePreset {
  id: KhacBietVanTuongStageId;
  label: string;
  shortLabel: string;
  ageRange: string;
  defaultAge: number;
  defaultIdentity: string;
  defaultEducation: string;
  defaultOccupation: string;
  defaultHousing: string;
  legacyStage: DifferentLifeStage;
  desc: string;
}

export const KHAC_BIET_VAN_TUONG_STAGES: KhacBietStagePreset[] = [
  {
    id: 'childhood',
    label: 'Ấu thơ / Tiểu học',
    shortLabel: 'Tiểu học',
    ageRange: '7–11 tuổi',
    defaultAge: 10,
    defaultIdentity: 'Học sinh tiểu học',
    defaultEducation: 'Tiểu học · Lớp 5',
    defaultOccupation: 'Học sinh tiểu học',
    defaultHousing: 'Sống cùng gia đình',
    legacyStage: 'Cấp ba',
    desc: 'Tuổi nhỏ sống cùng gia đình, đi học hàng ngày, làm bài tập và lớn lên tự nhiên.',
  },
  {
    id: 'high_school',
    label: 'THCS / THPT',
    shortLabel: 'THCS / THPT',
    ageRange: '13–18 tuổi',
    defaultAge: 16,
    defaultIdentity: 'Học sinh THPT',
    defaultEducation: 'THPT · Lớp 11',
    defaultOccupation: 'Học sinh THPT',
    defaultHousing: 'Nhà gia đình / Ký túc xá nội trú',
    legacyStage: 'Cấp ba',
    desc: 'Áp lực học hành, thi chuyển cấp / đại học, bạn bè cùng lớp và những rung động đầu đời.',
  },
  {
    id: 'study_abroad',
    label: 'Du học sinh',
    shortLabel: 'Du học sinh',
    ageRange: '18–25 tuổi',
    defaultAge: 20,
    defaultIdentity: 'Du học sinh đại học',
    defaultEducation: 'Đại học quốc tế · Năm 2',
    defaultOccupation: 'Du học sinh & làm thêm bán thời gian',
    defaultHousing: 'Phòng thuê chia sẻ gần trường',
    legacyStage: 'Đại học',
    desc: 'Tự lập nơi xứ người, xoay xở ngôn ngữ, tín chỉ, tiền thuê nhà và nhịp sống xa gia đình.',
  },
  {
    id: 'university_postgrad',
    label: 'Sinh viên / Sau đại học',
    shortLabel: 'Đại học / Thạc sĩ',
    ageRange: '18–26 tuổi',
    defaultAge: 19,
    defaultIdentity: 'Tân sinh viên đại học',
    defaultEducation: 'Đại học · Năm 1',
    defaultOccupation: 'Sinh viên đại học',
    defaultHousing: 'Ký túc xá sinh viên',
    legacyStage: 'Đại học',
    desc: 'Giảng đường, tín chỉ, đề tài nghiên cứu, làm thêm, thực tập và chuyển tiếp ra đời.',
  },
  {
    id: 'office_career',
    label: 'Dân công sở / Đi làm',
    shortLabel: 'Công sở',
    ageRange: '22–38 tuổi',
    defaultAge: 26,
    defaultIdentity: 'Nhân viên văn phòng',
    defaultEducation: 'Cử nhân đại học',
    defaultOccupation: 'Chuyên viên hành chính / Vận hành',
    defaultHousing: 'Căn hộ studio thuê gần tuyến đi làm',
    legacyStage: 'Công sở',
    desc: 'Chấm công, KPI, đồng nghiệp, thăng chức, chuyển việc, tích góp và cân bằng đời sống.',
  },
  {
    id: 'freelance_startup',
    label: 'Đam mê / Nghề tự do / Khởi nghiệp / Giải trí',
    shortLabel: 'Tự do / Sáng tạo',
    ageRange: '18–35 tuổi',
    defaultAge: 24,
    defaultIdentity: 'Người làm nghề tự do / Sáng tạo',
    defaultEducation: 'Cử nhân / Tự đào tạo chuyên môn',
    defaultOccupation: 'Thiết kế / Sáng tạo nội dung / Khởi nghiệp nhỏ',
    defaultHousing: 'Phòng thuê kết hợp góc làm việc',
    legacyStage: 'Giải trí nội địa',
    desc: 'Tự chủ thời gian, tìm dự án, theo đuổi nghệ thuật, giải trí hoặc gây dựng sự nghiệp riêng.',
  },
  {
    id: 'midlife_retire',
    label: 'Trung niên / Nghỉ hưu',
    shortLabel: 'Trung niên',
    ageRange: '42–65 tuổi',
    defaultAge: 48,
    defaultIdentity: 'Người trưởng thành trung niên',
    defaultEducation: 'Đại học / Nhiều năm kinh nghiệm xã hội',
    defaultOccupation: 'Quản lý cấp trung / Chủ tiệm nhỏ / Chuẩn bị nghỉ hưu',
    defaultHousing: 'Nhà riêng tại khu dân cư yên tĩnh',
    legacyStage: 'Công sở',
    desc: 'Sức khỏe, tài chính dài hạn, chăm lo gia đình, nhìn lại quãng đường cũ hoặc mở chương mới.',
  },
  {
    id: 'random',
    label: 'Thả ngẫu nhiên hoàn toàn',
    shortLabel: 'Ngẫu nhiên',
    ageRange: 'Bất kỳ',
    defaultAge: 22,
    defaultIdentity: 'Khởi tạo ngẫu nhiên theo bối cảnh',
    defaultEducation: 'Tự sinh khớp tuổi & xuất thân',
    defaultOccupation: 'Tự sinh khớp giai đoạn',
    defaultHousing: 'Tự sinh khớp hoàn cảnh gia đình',
    legacyStage: 'Đại học',
    desc: 'Không cần điền cầu kỳ — chỉ cần nhấn bắt đầu, thế giới tự bổ sung xuất thân, lứa tuổi và vào thẳng cảnh đời thường.',
  },
];

export interface KhacBietRegionPreset {
  id: KhacBietVanTuongRegionContext;
  label: string;
  defaultCountry: string;
  defaultCity: string;
  currency: string;
  desc: string;
}

export const KHAC_BIET_VAN_TUONG_REGIONS: KhacBietRegionPreset[] = [
  {
    id: 'domestic',
    label: 'Nội địa',
    defaultCountry: 'Việt Nam',
    defaultCity: 'Hà Nội',
    currency: 'VNĐ',
    desc: 'Đời sống đô thị, học đường, công sở hoặc giải trí quen thuộc trong nước.',
  },
  {
    id: 'korea',
    label: 'Hàn Quốc',
    defaultCountry: 'Hàn Quốc',
    defaultCity: 'Seoul',
    currency: 'KRW',
    desc: 'Trường trung học, đại học Seoul, thực tập sinh giải trí hoặc công sở Hàn Quốc.',
  },
  {
    id: 'international',
    label: 'Quốc tế',
    defaultCountry: 'Nhật Bản',
    defaultCity: 'Tokyo',
    currency: 'JPY',
    desc: 'Tự do chọn bất kỳ quốc gia & thành phố nào trên thế giới (Nhật, Trung, Mỹ, Âu...).',
  },
];

export interface KhacBietPacePreset {
  id: KhacBietVanTuongLifePace;
  label: string;
  shortDesc: string;
}

export const KHAC_BIET_VAN_TUONG_PACES: KhacBietPacePreset[] = [
  {
    id: 'slow_daily',
    label: 'Nhịp đời thường chậm rãi',
    shortDesc: 'Tĩnh tại, tập trung sinh hoạt thường ngày, không ép drama hay tuyến tình cảm.',
  },
  {
    id: 'balanced_real',
    label: 'Cân bằng thực tế',
    shortDesc: 'Đời thường làm gốc, biến cố và cơ hội chỉ nảy sinh tự nhiên theo nhân quả thực.',
  },
  {
    id: 'eventful_turning',
    label: 'Nhiều biến cố & bước ngoặt',
    shortDesc: 'Xã hội và hoàn cảnh dễ tạo ngã rẽ lớn, thử thách nhưng vẫn giữ logic hiện thực.',
  },
];

export function inferCurrencyByCountry(country?: string, region?: KhacBietVanTuongRegionContext): string {
  const text = String(country || '').toLowerCase();
  if (/việt nam|viet nam|vietnam/.test(text)) return 'VNĐ';
  if (/hàn quốc|han quoc|korea|seoul|busan/.test(text)) return 'KRW';
  if (/trung quốc|trung quoc|china|bắc kinh|thượng hải|quảng châu|thâm quyến/.test(text)) return 'CNY';
  if (/nhật bản|nhat ban|japan|tokyo|osaka|kyoto/.test(text)) return 'JPY';
  if (/mỹ|hoa kỳ|usa|united states|new york|california/.test(text)) return 'USD';
  if (/anh|uk|united kingdom|london/.test(text)) return 'GBP';
  if (/pháp|đức|ý|tây ban nha|hà lan|châu âu|eu|paris|berlin/.test(text)) return 'EUR';
  if (/úc|australia|sydney|melbourne/.test(text)) return 'AUD';
  if (/canada|toronto|vancouver/.test(text)) return 'CAD';
  if (/singapore/.test(text)) return 'SGD';
  if (region === 'korea') return 'KRW';
  if (region === 'international') return 'USD';
  return 'VNĐ';
}

export function getKhacBietStagePreset(stageId?: KhacBietVanTuongStageId): KhacBietStagePreset {
  return (
    KHAC_BIET_VAN_TUONG_STAGES.find((s) => s.id === stageId) ||
    KHAC_BIET_VAN_TUONG_STAGES.find((s) => s.id === 'university_postgrad')!
  );
}

export function getKhacBietRegionPreset(regionId?: KhacBietVanTuongRegionContext): KhacBietRegionPreset {
  return (
    KHAC_BIET_VAN_TUONG_REGIONS.find((r) => r.id === regionId) ||
    KHAC_BIET_VAN_TUONG_REGIONS[0]
  );
}

export function getKhacBietPacePreset(paceId?: KhacBietVanTuongLifePace): KhacBietPacePreset {
  return (
    KHAC_BIET_VAN_TUONG_PACES.find((p) => p.id === paceId) ||
    KHAC_BIET_VAN_TUONG_PACES[1]
  );
}

export const DEFAULT_KHAC_BIET_VAN_TUONG_PROFILE: KhacBietVanTuongProfile = {
  startingStage: 'university_postgrad',
  regionContext: 'domestic',
  eraYear: 2026,
  country: 'Việt Nam',
  city: 'Hà Nội',
  familyBg: 'Gia đình bình thường, thu nhập ổn định',
  identityOrOccupation: '',
  openingScene: '',
  lifePace: 'balanced_real',
  worldMod: '',
  allowStageTransitions: true,
  noForcedDramaOrRomance: true,
};

export function normalizeKhacBietVanTuongProfile(
  raw?: Partial<KhacBietVanTuongProfile> | null
): KhacBietVanTuongProfile {
  const regionContext: KhacBietVanTuongRegionContext =
    raw?.regionContext === 'korea' || raw?.regionContext === 'international'
      ? raw.regionContext
      : 'domestic';
  const regionPreset = getKhacBietRegionPreset(regionContext);

  const validStages = new Set<KhacBietVanTuongStageId>(
    KHAC_BIET_VAN_TUONG_STAGES.map((s) => s.id)
  );
  const startingStage: KhacBietVanTuongStageId =
    raw?.startingStage && validStages.has(raw.startingStage)
      ? raw.startingStage
      : 'university_postgrad';

  const lifePace: KhacBietVanTuongLifePace =
    raw?.lifePace === 'slow_daily' || raw?.lifePace === 'eventful_turning'
      ? raw.lifePace
      : 'balanced_real';

  const parsedYear = Number(raw?.eraYear);
  const eraYear =
    Number.isFinite(parsedYear) && parsedYear >= 1950 && parsedYear <= 2040
      ? Math.round(parsedYear)
      : 2026;

  return {
    startingStage,
    regionContext,
    eraYear,
    country: (raw?.country || '').trim() || regionPreset.defaultCountry,
    city: (raw?.city || '').trim() || regionPreset.defaultCity,
    familyBg: (raw?.familyBg || '').trim(),
    identityOrOccupation: (raw?.identityOrOccupation || '').trim(),
    openingScene: (raw?.openingScene || '').trim(),
    lifePace,
    worldMod: (raw?.worldMod || '').trim(),
    allowStageTransitions: raw?.allowStageTransitions !== false,
    noForcedDramaOrRomance: raw?.noForcedDramaOrRomance !== false,
  };
}

export function mapKhacBietToLegacyDifferentLifeProfile(
  profile: KhacBietVanTuongProfile,
  mcName = 'Nhân vật chính',
  mcGender: 'Nam' | 'Nữ' = 'Nam'
): DifferentLifeProfile {
  const stagePreset = getKhacBietStagePreset(profile.startingStage);
  const legacyStage: DifferentLifeStage =
    profile.regionContext === 'korea' && profile.startingStage === 'freelance_startup'
      ? 'Giải trí Hàn'
      : stagePreset.legacyStage;

  const birthYear = Math.max(1940, profile.eraYear - stagePreset.defaultAge);
  const currency = inferCurrencyByCountry(profile.country, profile.regionContext);
  const startingCash =
    currency === 'VNĐ' ? 3500000 : currency === 'KRW' ? 500000 : currency === 'JPY' ? 60000 : 1200;

  return {
    startMode:
      profile.startingStage === 'high_school'
        ? 'high_school'
        : profile.startingStage === 'university_postgrad' ||
            profile.startingStage === 'study_abroad'
          ? 'university'
          : 'custom',
    lifeStage: legacyStage,
    startYear: profile.eraYear,
    startMonth: 9,
    startDay: 1,
    fullName: mcName.trim() || 'Nhân vật chính',
    gender: mcGender,
    birthDate: `${birthYear}-05-12`,
    hometown: `${profile.city}, ${profile.country}`,
    nationality: profile.country,
    appearance: 'Gọn gàng, đời thường, hợp hoàn cảnh sống',
    schoolOrCompany: profile.identityOrOccupation || stagePreset.defaultEducation,
    majorOrRole: profile.identityOrOccupation || stagePreset.defaultOccupation,
    gradeOrRank: stagePreset.shortLabel,
    academicTier: 'trung_binh',
    academicScore: 76,
    familyEconomy: profile.familyBg || 'Bình thường, ổn định',
    monthlyAllowance: Math.round(startingCash * 0.7),
    startingCash,
    transferChannel:
      profile.regionContext === 'korea'
        ? 'KakaoPay / Chuyển khoản ngân hàng'
        : profile.regionContext === 'domestic'
        ? 'Chuyển khoản ngân hàng / Ví điện tử'
        : 'Tài khoản ngân hàng quốc tế',
    physiqueStatus: 'Khỏe mạnh bình thường',
    mentalStatus: 'Ổn định, tỉnh táo',
    studentOrSocialId: `${profile.eraYear}${String(Math.floor(100000 + Math.random() * 899999))}`,
    cardKind:
      profile.startingStage === 'office_career' ||
      profile.startingStage === 'freelance_startup' ||
      profile.startingStage === 'midlife_retire'
        ? 'bhxh'
        : 'student',
    koreanHighSchoolMode:
      profile.regionContext === 'korea' && profile.startingStage === 'high_school'
        ? 'seoul'
        : 'none',
    customNote: profile.worldMod || undefined,
  };
}

export function buildKhacBietVanTuongProfilePromptBlock(
  profile?: KhacBietVanTuongProfile | null,
  legacyProfile?: DifferentLifeProfile | null
): string {
  const p = profile
    ? normalizeKhacBietVanTuongProfile(profile)
    : normalizeKhacBietVanTuongProfile({
        startingStage:
          legacyProfile?.lifeStage === 'Cấp ba'
            ? 'high_school'
            : legacyProfile?.lifeStage === 'Công sở'
            ? 'office_career'
            : legacyProfile?.lifeStage === 'Giải trí nội địa' ||
              legacyProfile?.lifeStage === 'Giải trí Hàn'
            ? 'freelance_startup'
            : 'university_postgrad',
        regionContext:
          legacyProfile?.lifeStage === 'Giải trí Hàn' ||
          legacyProfile?.koreanHighSchoolMode === 'seoul' ||
          legacyProfile?.koreanHighSchoolMode === 'art_school'
            ? 'korea'
            : 'domestic',
        eraYear: legacyProfile?.startYear || 2026,
        country: legacyProfile?.nationality || 'Việt Nam',
        city: legacyProfile?.hometown || 'Hà Nội',
        familyBg: legacyProfile?.familyEconomy || '',
        identityOrOccupation: legacyProfile?.majorOrRole || legacyProfile?.schoolOrCompany || '',
        worldMod: legacyProfile?.customNote || '',
      });

  const stagePreset = getKhacBietStagePreset(p.startingStage);
  const regionPreset = getKhacBietRegionPreset(p.regionContext);
  const pacePreset = getKhacBietPacePreset(p.lifePace);
  const currency = inferCurrencyByCountry(p.country, p.regionContext);

  return [
    '=== HỒ SƠ CẤU HÌNH: ĐỜI SỐNG · CUỘC ĐỜI KHÁC BIỆT × NHÂN SINH VẠN TƯỢNG ===',
    `- Bối cảnh khu vực: ${regionPreset.label} · ${p.city}, ${p.country} · Niên đại: Năm ${p.eraYear} (Tiền tệ: ${currency})`,
    `- Điểm xuất phát & Giai đoạn: ${stagePreset.label} (${stagePreset.ageRange})${
      p.startingStage === 'random'
        ? ' — AI âm thầm sinh đầy đủ độ tuổi, hoàn cảnh, học tập/công việc hợp lý rồi mở thẳng cảnh đời thường.'
        : ''
    }`,
    `- Hoàn cảnh gia đình: ${p.familyBg || 'Bổ sung âm thầm ở mức bình thường thực tế theo địa phương & niên đại'}`,
    `- Thân phận / Học vấn / Nghề nghiệp: ${p.identityOrOccupation || stagePreset.defaultOccupation}`,
    `- Khung cảnh mở đầu ưu tiên: ${p.openingScene || 'Tự chọn một khoảnh khắc sinh hoạt thường nhật tự nhiên khớp giờ & thời tiết'}`,
    `- Nhịp sống & Mức độ biến cố: ${pacePreset.label} — ${pacePreset.shortDesc}`,
    `- Chế độ thế giới / Thiết lập bổ sung: ${
      p.worldMod
        ? `Áp dụng ngay thiết lập riêng của người chơi: "${p.worldMod}" (giữ thế giới và phản ứng của NPC xung quanh vẫn tuân theo logic thực tế).`
        : 'Thuần hiện thực 100% — không phép màu, không bàn tay vàng, không hệ thống gian lận.'
    }`,
    '- Quy tắc chuyển tiếp giai đoạn: Cho phép nhân vật chuyển tiếp tự nhiên qua các mốc đời (THPT -> Đại học/Du học -> Thạc sĩ -> Công sở / Giải trí / Khởi nghiệp -> Trung niên / Nghỉ hưu) khi đủ thời gian và điều kiện thực tế, không tự ý mặc định cưới hỏi hay nghỉ hưu nếu người chơi không đi theo hướng đó.',
    '- Quy tắc Trang 1 & Tự sự: Vào thẳng một cảnh sinh hoạt đời thường tự nhiên (KHÔNG đọc lại bảng hồ sơ, KHÔNG diễn thuyết giới thiệu hệ thống). Không ép biến cố giả tạo hay tuyến tình cảm khi người chơi chọn đời bình dị. Tuyệt đối KHÔNG quyết định thay suy nghĩ, lời nói hay lựa chọn của người chơi.',
  ].join('\n');
}

const RAW_KHAC_BIET_VAN_TUONG_LOREBOOK: Array<{
  uid: number;
  name: string;
  constant: boolean;
  order: number;
  keywords: string[];
  content: string;
}> = [
  {
    uid: 0,
    name: 'KBVT · 0. Thế Giới Hiện Thực Mở & Không Ép Tuyến',
    constant: true,
    order: 100,
    keywords: ['thế giới', 'hiện thực', 'xã hội', 'bối cảnh', 'niên đại'],
    content: [
      '[NGUYÊN TẮC THẾ GIỚI HIỆN THỰC MỞ]',
      '- Mô phỏng đời sống con người trong xã hội thực khớp đúng quốc gia, thành phố, mùa vụ, giá cả, thiết bị và tập quán của niên đại đang chơi.',
      '- Thế giới KHÔNG xoay quanh nhân vật chính: đường phố, trường học, công ty, thị trường và người xung quanh đều tự vận hành dù nhân vật chính có mặt hay không.',
      '- Không có nhiệm vụ bắt buộc, không có kết cục định sẵn, không chấm điểm thành bại kiểu trò chơi. Sống bình dị, học hành, đi làm, đổi nghề, vấp ngã, bỏ lỡ hay sống độc thân đều là hướng đi hợp lệ.',
      '- Nếu người chơi thêm thiết lập riêng hoặc bàn tay vàng, kích hoạt ngay theo mô tả nhưng vẫn giữ xã hội và phản ứng của mọi người xung quanh chân thực, không biến thế giới thành sân khấu chiều lòng vô điều kiện.',
    ].join('\n'),
  },
  {
    uid: 1,
    name: 'KBVT · 1. Khởi Tạo Tự Nhiên & Vào Thẳng Cảnh Đời Thường',
    constant: true,
    order: 99,
    keywords: ['khởi tạo', 'mở đầu', 'bắt đầu', 'trang 1', 'nhân vật'],
    content: [
      '[KHỞI TẠO TỰ NHIÊN & QUY TẮC TRANG 1]',
      '- Khi người chơi nhập thông tin ngắn gọn hoặc chỉ nhắn "Bắt đầu", âm thầm hoàn thiện toàn bộ nền tảng hợp lý (tuổi, ngày sinh, quê quán, gia đình, chỗ ở, học tập/công việc, tài chính, sức khỏe, thói quen và các mối quan hệ sẵn có) vào hồ sơ MVU.',
      '- Trang 1 PHẢI mở thẳng vào một khoảnh khắc sinh hoạt đang diễn ra tự nhiên (ánh sáng, không gian, âm thanh, việc dang dở) đúng giai đoạn đã chọn.',
      '- CẤM đọc lại bảng hồ sơ dài dòng, CẤM mở bài kiểu "Chào mừng đến với thế giới..." hay liệt kê lý lịch nhân vật như đơn xin việc trong mạch truyện chính.',
      '- Không nhồi nhét biến cố sốc hay màn gặp gỡ định mệnh gượng ép ngay trang đầu nếu người chơi không yêu cầu.',
    ].join('\n'),
  },
  {
    uid: 2,
    name: 'KBVT · 2. Thời Gian Liên Tục & Giai Đoạn Đời Người',
    constant: true,
    order: 98,
    keywords: ['thời gian', 'đồng hồ', 'lịch', 'giai đoạn', 'tuổi', 'tua nhanh'],
    content: [
      '[THỜI GIAN LIÊN TỤC & CHUYỂN TIẾP GIAI ĐOẠN]',
      '- Duy trì một đồng hồ thực duy nhất (YYYY-MM-DD Thứ X HH:mm). Đầu mỗi lượt viết đặt dòng tiêu đề: 【YYYY-MM-DD | Thứ X | HH:mm | Địa điểm cụ thể】.',
      '- Thời gian chỉ tiến theo thời lượng thực của hành động (trò chuyện vài phút, ăn uống 30–60 phút, một ca làm nửa ngày, ngủ qua đêm sang sáng hôm sau), không nhảy cóc vô cớ trừ khi người chơi chủ động tua thời gian.',
      '- Nhân vật chuyển tiếp tự nhiên qua các chặng đời (Tiểu học -> THCS/THPT -> Đại học/Du học -> Thạc sĩ -> Công sở / Giải trí / Khởi nghiệp -> Trung niên / Nghỉ hưu) khi đủ thời gian, tuổi tác và điều kiện thực tế (kỳ thi, tốt nghiệp, nộp đơn, ký hợp đồng...).',
      '- Không mặc định tuổi nào phải yêu đương, kết hôn, sinh con hay nghỉ hưu — mọi bước ngoặt phải đi ra từ lựa chọn của người chơi.',
    ].join('\n'),
  },
  {
    uid: 3,
    name: 'KBVT · 3. NPC Độc Lập & Quan Hệ Phi Đối Xứng',
    constant: false,
    order: 97,
    keywords: [
      'nhân vật',
      'npc',
      'quan hệ',
      'bạn bè',
      'bạn cùng phòng',
      'gia đình',
      'bố',
      'mẹ',
      'đồng nghiệp',
      'sếp',
      'thầy',
      'cô',
      'người yêu',
      'hẹn hò',
      'lịch trình',
      'liên lạc',
      'nhắn tin',
      'gọi điện',
      'giao tiếp',
    ],
    content: [
      '[NPC ĐỘC LẬP & QUAN HỆ PHI ĐỐI XỨNG]',
      '- Mỗi NPC là một con người có nhịp sống, lịch làm việc/học tập, áp lực tài chính, vòng quan hệ riêng và mục tiêu riêng; họ vẫn thay đổi, bận rộn, chuyển nhà, thăng chức hoặc xa dần khi không gặp nhân vật chính.',
      '- Quan hệ có thể phi đối xứng: sự nhiệt tình của người này không đồng nghĩa cảm tình tương đương của người kia; thân thiết tăng nhờ tiếp xúc thực tế và có thể phai nhạt theo thời gian hoặc hiểu lầm.',
      '- KHÔNG ép tuyến tình cảm nếu người chơi chọn đời bình dị hoặc giữ khoảng cách. Khi có tình cảm, phát triển chậm và có chi tiết đời thường thay vì rơi vào lưới tình tức thì.',
      '- NPC có thể từ chối lời mời, không bắt máy khi bận, quên chuyện vặt hoặc không đồng tình. Duy trì ranh giới thông tin: NPC chỉ biết những gì họ chứng kiến hoặc được kể.',
    ].join('\n'),
  },
  {
    uid: 4,
    name: 'KBVT · 4. Học Vấn, Trưởng Thành & Sự Nghiệp Đa Tuyến',
    constant: false,
    order: 96,
    keywords: [
      'trường',
      'đi học',
      'lớp',
      'thi',
      'thi cử',
      'điểm',
      'gpa',
      'tín chỉ',
      'học bổng',
      'du học',
      'đại học',
      'thạc sĩ',
      'luận văn',
      'thực tập',
      'công ty',
      'việc làm',
      'phỏng vấn',
      'lương',
      'thăng chức',
      'nghỉ việc',
      'khởi nghiệp',
      'giải trí',
      'thực tập sinh',
      'nghệ sĩ',
      'nghề tự do',
      'tốt nghiệp',
      'nghỉ hưu',
    ],
    content: [
      '[HỌC VẤN, TRƯỞNG THÀNH & SỰ NGHIỆP ĐA TUYẾN]',
      '- Học đường & Du học: bám sát nhịp học kỳ, bài kiểm tra, điểm chuyên cần, tín chỉ, thực tập, học bổng, visa/làm thêm (nếu du học) và áp lực chọn ngành/tốt nghiệp; kết quả học tập phản ánh thói quen ôn luyện thực tế.',
      '- Công sở & Sự nghiệp: quy trình tuyển dụng, thử việc, KPI, tăng ca, giao tiếp với cấp trên/đồng nghiệp, chuyển việc hoặc học nâng cao đều đòi hỏi kỹ năng, hồ sơ và thời gian tích lũy.',
      '- Khởi nghiệp / Nghề tự do / Giải trí (Nội địa, Hàn Quốc, Quốc tế): có rủi ro dòng tiền, cạnh tranh thị trường, lịch tập luyện/tuyển chọn gắt gao, hợp đồng ràng buộc và độ trễ trước khi có thành quả.',
      '- Khi người chơi tua nhanh nhiều tháng hoặc nhiều năm (VD: "ôn thi hết học kỳ", "đi làm thêm 1 năm"), tóm tắt có chọn lọc những biến chuyển hợp lý về tuổi, học lực/kỹ năng, số dư, sức khỏe và nhân mạch rồi dừng ở một cảnh cụ thể mới.',
    ].join('\n'),
  },
  {
    uid: 5,
    name: 'KBVT · 5. Tài Chính, Sinh Hoạt, Liên Lạc & Biến Chuyển Xã Hội',
    constant: false,
    order: 95,
    keywords: [
      'tiền',
      'lương',
      'chi tiêu',
      'mua',
      'bán',
      'thuê nhà',
      'tiền trọ',
      'tiết kiệm',
      'nợ',
      'tài sản',
      'tài khoản',
      'ngân hàng',
      'ví',
      'ba lô',
      'đồ vật',
      'sức khỏe',
      'ốm',
      'bệnh',
      'mệt',
      'ngủ',
      'ăn',
      'điện thoại',
      'tin nhắn',
      'mạng xã hội',
      'tin tức',
      'thời tiết',
      'thành phố',
      'giá cả',
    ],
    content: [
      '[TÀI CHÍNH, SINH HOẠT, LIÊN LẠC & XÃ HỘI]',
      '- Tài chính thực tế theo đúng đơn vị tiền tệ và mặt bằng giá của quốc gia/niên đại đang chơi: thu nhập (lương, trợ cấp gia đình, làm thêm, dự án) và chi cố định (tiền thuê nhà, điện nước, ăn uống, đi lại, học phí, trả nợ) phải khớp dòng tiền, không tự sinh tiền vô căn cứ.',
      '- Thể trạng & Sinh hoạt: thiếu ngủ, bỏ bữa, làm quá sức hoặc ốm đau ảnh hưởng trực tiếp tới tinh lực, hiệu suất học tập/công việc và chi phí y tế; thói quen tốt cải thiện sức bền dần theo thời gian.',
      '- Liên lạc & Xã hội: điện thoại, ứng dụng nhắn tin, phương thức thanh toán và tin tức thời sự phải khớp đúng năm hiện tại (không dùng app/thiết bị chưa tồn tại ở niên đại cũ). Chú ý thời tiết, giao thông, mùa lễ và biến chuyển kinh tế địa phương làm nền tự nhiên.',
    ].join('\n'),
  },
  {
    uid: 6,
    name: 'KBVT · 6. Kỷ Luật Tự Sự & Văn Phong Đời Sống',
    constant: true,
    order: 94,
    keywords: ['văn phong', 'tự sự', 'kỷ luật', 'ngôi kể', 'nhịp viết'],
    content: [
      '[KỶ LUẬT TỰ SỰ & VĂN PHONG ĐỜI SỐNG]',
      '- Văn phong cụ thể, tiết chế, giàu cảm giác sống thực: ưu tiên hành động nhỏ, lời thoại tự nhiên, không gian và thời tiết thay vì bình luận triết lý rỗng.',
      '- Cho phép khoảng lặng, chờ đợi, trò chuyện vu vơ hay một buổi tối chẳng có gì đặc biệt. Không tạo cảnh "cả phòng ngoái nhìn nhân vật chính", không dùng sáo ngữ melodrama ("bánh răng vận mệnh", "ánh mắt phức tạp", "lạnh sống lưng").',
      '- Tuyệt đối KHÔNG quyết định thay suy nghĩ, cảm xúc sâu, lời nói hay lựa chọn tiếp theo của người chơi; dừng mạch đúng lúc để người chơi tự phản ứng. Không kết lượt bằng danh sách câu hỏi ép chọn kiểu hệ thống.',
      '- Giữ nhất quán tuyệt đối vị trí, trang phục, đồ mang theo, giờ giấc và trạng thái sức khỏe từ lượt trước sang lượt sau.',
      '- Khung UI Card tự động: bọc gọn tin nhắn điện thoại / nhóm lớp / công việc vào `:::chat`, tin mạng xã hội / thông báo trường-công ty vào `:::news`, và bảng điểm · bảng lương · thu chi vào `:::dashboard`.',
    ].join('\n'),
  },
];

export function getKhacBietVanTuongBuiltInLorebookEntries(): WorldLorebookEntry[] {
  const now = Date.now();
  return RAW_KHAC_BIET_VAN_TUONG_LOREBOOK.map((item) => ({
    id: `${KHAC_BIET_VAN_TUONG_BUILTIN_ENTRY_PREFIX}${item.uid}`,
    name: item.name,
    keywords: [...item.keywords],
    content: item.content,
    enabled: true,
    constant: item.constant,
    order: item.order,
    updatedAt: now,
  }));
}

export function stripKhacBietVanTuongBuiltInLorebook(
  entries: WorldLorebookEntry[] | undefined | null
): WorldLorebookEntry[] {
  if (!Array.isArray(entries)) return [];
  return entries.filter(
    (e) =>
      e &&
      typeof e.id === 'string' &&
      !e.id.startsWith(KHAC_BIET_VAN_TUONG_BUILTIN_ENTRY_PREFIX) &&
      !e.id.startsWith(LEGACY_DIFFERENT_LIFE_PREFIX)
  );
}

export function mergeWithKhacBietVanTuongBuiltInLorebook(
  existing: WorldLorebookEntry[] | undefined | null
): WorldLorebookEntry[] {
  const existingMap = new Map<string, WorldLorebookEntry>();
  if (Array.isArray(existing)) {
    for (const item of existing) {
      if (item && typeof item.id === 'string') {
        existingMap.set(item.id, item);
      }
    }
  }

  const builtIns = getKhacBietVanTuongBuiltInLorebookEntries().map((base) => {
    const saved = existingMap.get(base.id);
    if (!saved) return base;
    return {
      ...base,
      enabled: typeof saved.enabled === 'boolean' ? saved.enabled : base.enabled,
      constant: typeof saved.constant === 'boolean' ? saved.constant : base.constant,
      content: saved.content && saved.content.trim() ? saved.content : base.content,
      keywords:
        Array.isArray(saved.keywords) && saved.keywords.length > 0
          ? saved.keywords
          : base.keywords,
    };
  });

  const userEntries = stripKhacBietVanTuongBuiltInLorebook(existing);
  return [...builtIns, ...userEntries];
}
