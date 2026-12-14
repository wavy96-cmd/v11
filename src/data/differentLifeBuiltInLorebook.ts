import type {
  DifferentLifeAcademicTierId,
  DifferentLifeProfile,
  DifferentLifeStage,
  DifferentLifeStartMode,
  WorldLorebookEntry,
} from '../types/ark';
import {
  DIFFERENT_LIFE_INDUSTRY_DLCS,
  DIFFERENT_LIFE_SCHOOL_DLCS,
  DIFFERENT_LIFE_TOTAL_LORE_COUNT,
} from './differentLifeLorebookCatalog';

export {
  DIFFERENT_LIFE_INDUSTRY_DLCS,
  DIFFERENT_LIFE_SCHOOL_DLCS,
  DIFFERENT_LIFE_TOTAL_LORE_COUNT,
};

// ═══════════════════════════════════════════════════════════════════════════
// ĐỜI SỐNG · CUỘC ĐỜI KHÁC BIỆT v1.4 — LOREBOOK ĐA TUYẾN & HỒ SƠ NHẬP HỌC
// ═══════════════════════════════════════════════════════════════════════════

export interface DifferentLifeStartModeMeta {
  id: DifferentLifeStartMode;
  label: string;
  defaultStage: DifferentLifeStage;
  cardKind: 'student' | 'bhxh';
  summary: string;
  defaultSchoolOrCompany: string;
  defaultMajorOrRole: string;
  defaultGradeOrRank: string;
  defaultAge: number;
}

export const DIFFERENT_LIFE_START_MODES: DifferentLifeStartModeMeta[] = [
  {
    id: 'high_school',
    label: 'Cấp ba',
    defaultStage: 'Cấp ba',
    cardKind: 'student',
    summary:
      'Nhập học lớp 10 (hoặc THPT Seoul / THPT Nghệ thuật), trải nghiệm điểm học lực, thi đại học và thanh xuân.',
    defaultSchoolOrCompany: 'Trường THPT Trọng Điểm Thành Phố',
    defaultMajorOrRole: 'Khối Tự nhiên / Xã hội',
    defaultGradeOrRank: 'Lớp 10 · Học kỳ 1',
    defaultAge: 15,
  },
  {
    id: 'university',
    label: 'Đại học',
    defaultStage: 'Đại học',
    cardKind: 'student',
    summary:
      'Tân sinh viên đại học năm nhất: tín chỉ, GPA, ký túc xá, câu lạc bộ, làm thêm và định hướng tốt nghiệp.',
    defaultSchoolOrCompany: 'Đại học Trọng Điểm Quốc Gia',
    defaultMajorOrRole: 'Kinh tế & Quản trị',
    defaultGradeOrRank: 'Năm nhất · Học kỳ 1',
    defaultAge: 18,
  },
  {
    id: 'masters',
    label: 'Thạc sĩ',
    defaultStage: 'Thạc sĩ',
    cardKind: 'student',
    summary:
      'Nghiên cứu sinh cao học: giảng viên hướng dẫn, họp nhóm nghiên cứu, bảo vệ đề cương, công bố bài báo & trợ cấp.',
    defaultSchoolOrCompany: 'Viện Nghiên Cứu Sau Đại Học',
    defaultMajorOrRole: 'Khoa học Máy tính / Tài chính',
    defaultGradeOrRank: 'Cao học năm 1',
    defaultAge: 22,
  },
  {
    id: 'custom',
    label: 'Tùy chỉnh',
    defaultStage: 'Công sở',
    cardKind: 'bhxh',
    summary:
      'Tự do chọn bất kỳ giai đoạn nào: Công sở, Giải trí nội địa, Giải trí Hàn, hoặc Cấp ba/Đại học/Thạc sĩ theo ý muốn.',
    defaultSchoolOrCompany: 'Công ty Công nghệ & Truyền thông',
    defaultMajorOrRole: 'Chuyên viên vận hành',
    defaultGradeOrRank: 'Nhân viên chính thức (P5)',
    defaultAge: 24,
  },
];

export const DIFFERENT_LIFE_STAGES: Array<{
  id: DifferentLifeStage;
  zoneLabel: string;
  summary: string;
}> = [
  {
    id: 'Cấp ba',
    zoneLabel: 'Khu B01–B03',
    summary: 'Học lực 2 trục, lớp 10–12, thi đại học & tùy chọn THPT Hàn Quốc',
  },
  {
    id: 'Đại học',
    zoneLabel: 'Khu C01',
    summary: 'GPA, tín chỉ, thời khóa biểu, CLB ngoại khóa & thực tập',
  },
  {
    id: 'Thạc sĩ',
    zoneLabel: 'Khu D01',
    summary: 'Nghiên cứu sinh, GVHD, họp nhóm, luận văn & công bố khoa học',
  },
  {
    id: 'Công sở',
    zoneLabel: 'Khu E01',
    summary: 'Phân tầng doanh nghiệp, KPI, hệ thống cấp bậc, chấm công & nhân mạch',
  },
  {
    id: 'Giải trí nội địa',
    zoneLabel: 'Khu E02',
    summary: 'Diễn viên, âm nhạc, phim truyền hình/chiếu rạp, fandom & tư bản C-Biz',
  },
  {
    id: 'Giải trí Hàn',
    zoneLabel: 'Khu E03',
    summary: 'Thực tập sinh, Idol/Diễn viên, Big4 SM/YG/JYP/HYBE, bảng nhạc & OTT Hàn',
  },
];

export interface DifferentLifeAcademicTierMeta {
  id: DifferentLifeAcademicTierId;
  label: string;
  score: number;
  summary: string;
}

export const DIFFERENT_LIFE_ACADEMIC_TIERS: DifferentLifeAcademicTierMeta[] = [
  {
    id: 'hoc_ba',
    label: 'Học bá',
    score: 90,
    summary: 'Điểm học lực 90 · Tiếp thu nhanh, luôn đứng nhóm dẫn đầu.',
  },
  {
    id: 'uu_tu',
    label: 'Ưu tú',
    score: 70,
    summary: 'Điểm học lực 70 · Nền tảng vững, dễ bứt phá khi tập trung.',
  },
  {
    id: 'trung_binh',
    label: 'Trung bình',
    score: 60,
    summary: 'Điểm học lực 60 · Khởi điểm phổ thông, tự do phân bổ thời gian.',
  },
  {
    id: 'hoc_kem',
    label: 'Học kém',
    score: 40,
    summary: 'Điểm học lực 40 · Nguy cơ cảnh báo học vụ, cần nỗ lực lội ngược dòng.',
  },
];

export const DIFFERENT_LIFE_ECONOMY_TIERS = [
  {
    label: 'Khó khăn',
    monthlyAllowance: 800,
    startingCash: 1500,
    desc: 'Gia đình tằn tiện, sớm phải tính chuyện làm thêm hoặc săn học bổng.',
  },
  {
    label: 'Bình thường',
    monthlyAllowance: 1800,
    startingCash: 5000,
    desc: 'Thu nhập gia đình phổ thông, đủ sinh hoạt căn bản hàng tháng.',
  },
  {
    label: 'Khá giả',
    monthlyAllowance: 4000,
    startingCash: 15000,
    desc: 'Điều kiện thoải mái, có vốn dư để đầu tư kỹ năng và giao tiếp.',
  },
  {
    label: 'Giàu có',
    monthlyAllowance: 12000,
    startingCash: 80000,
    desc: 'Gia thế mạnh, quan hệ rộng, ít áp lực mưu sinh nhưng kỳ vọng cao.',
  },
  {
    label: 'Tự lập hoàn toàn',
    monthlyAllowance: 0,
    startingCash: 3500,
    desc: 'Không nhận chu cấp từ gia đình, tự trang trải bằng lương hoặc làm thêm.',
  },
] as const;

export function getTransferChannelOptionsByYear(
  year: number,
  stage?: DifferentLifeStage,
): string[] {
  if (stage === 'Giải trí Hàn') {
    if (year < 2014) {
      return [
        'Chuyển khoản ngân hàng (KB / Shinhan)',
        'Tiền mặt / Sổ ngân hàng',
      ];
    }
    return [
      'KakaoPay / Toss',
      'Chuyển khoản ngân hàng (KB / Shinhan / Woori)',
      'Tiền mặt',
    ];
  }
  if (year <= 2007) {
    return [
      'Thẻ ngân hàng (Chuyển khoản ATM / Quầy)',
      'Bưu điện chuyển tiền',
      'Tiền mặt trực tiếp',
    ];
  }
  if (year <= 2012) {
    return [
      'Thẻ ngân hàng (Internet Banking)',
      'Alipay (Chi Phó Bảo)',
      'Tiền mặt trực tiếp',
    ];
  }
  return [
    'WeChat Pay (Vi Tín)',
    'Alipay (Chi Phó Bảo)',
    'Chuyển khoản thẻ ngân hàng',
    'Tiền mặt',
  ];
}

export function generateStudentOrSocialId(
  cardKind: 'student' | 'bhxh',
  year: number,
): string {
  const yr = Math.max(2004, Math.min(2030, Math.round(year || 2024)));
  const suffix = String(104289 + ((yr * 733) % 890000)).slice(0, 6);
  return cardKind === 'bhxh'
    ? `BHXH-${yr}-${suffix}`
    : `${yr}01${suffix.slice(0, 4)}`;
}

export function computeAgeFromBirthDate(
  birthDateStr?: string | null,
  currentDateStr?: string | null,
  fallbackYear?: number,
): number | null {
  const parseYmd = (raw?: string | null): [number, number, number] | null => {
    const s = String(raw || '').trim();
    if (!s) return null;
    // Matches YYYY-MM-DD or YYYY/MM/DD
    const iso = s.match(/(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
    if (iso) {
      return [Number(iso[1]), Number(iso[2]), Number(iso[3])];
    }
    // Matches "Ngày D Tháng M Năm YYYY"
    const vi = s.match(/Ngày\s*(\d{1,2})\s*Tháng\s*(\d{1,2})\s*Năm\s*(\d{4})/i);
    if (vi) {
      return [Number(vi[3]), Number(vi[2]), Number(vi[1])];
    }
    // Matches DD/MM/YYYY
    const dmy = s.match(/(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/);
    if (dmy) {
      return [Number(dmy[3]), Number(dmy[2]), Number(dmy[1])];
    }
    const yearOnly = s.match(/(19\d{2}|20\d{2})/);
    if (yearOnly) {
      return [Number(yearOnly[1]), 1, 1];
    }
    return null;
  };

  const b = parseYmd(birthDateStr);
  if (!b) return null;
  const c =
    parseYmd(currentDateStr) ||
    (fallbackYear ? [fallbackYear, 9, 1] : null);
  if (!c) return null;
  let age = c[0] - b[0];
  if (c[1] < b[1] || (c[1] === b[1] && c[2] < b[2])) {
    age -= 1;
  }
  return Math.max(10, Math.min(99, age));
}

export const DEFAULT_DIFFERENT_LIFE_PROFILE: DifferentLifeProfile = {
  startMode: 'university',
  lifeStage: 'Đại học',
  startYear: 2024,
  startMonth: 9,
  startDay: 1,
  fullName: 'Lâm Hạo',
  gender: 'Nam',
  birthDate: '2006-05-18',
  hometown: 'Hàng Châu',
  nationality: 'Trung Quốc',
  appearance: 'Cao 1m78, dáng gọn gàng, ánh mắt sáng, trang phục giản dị sạch sẽ',
  schoolOrCompany: 'Đại học Trọng Điểm Quốc Gia',
  majorOrRole: 'Kinh tế & Quản trị',
  gradeOrRank: 'Năm nhất · Học kỳ 1',
  academicTier: 'uu_tu',
  academicScore: 70,
  familyEconomy: 'Bình thường',
  monthlyAllowance: 1800,
  startingCash: 5000,
  transferChannel: 'WeChat Pay (Vi Tín)',
  physiqueStatus: 'Khỏe mạnh',
  mentalStatus: 'Ổn định',
  studentOrSocialId: '2024014289',
  cardKind: 'student',
  enableObservationZoneG: false,
  koreanHighSchoolMode: 'none',
  enabledIndustryDlcs: [],
  enabledSchoolDlcs: [],
  customNote: '',
};

export function formatDifferentLifeEnrollmentPrompt(
  profile: DifferentLifeProfile,
  extraScenario?: string,
): string {
  const age =
    computeAgeFromBirthDate(
      profile.birthDate,
      `${profile.startYear}-${String(profile.startMonth).padStart(2, '0')}-${String(profile.startDay).padStart(2, '0')}`,
      profile.startYear,
    ) ?? 18;
  const cardTitle =
    profile.cardKind === 'bhxh'
      ? `Thẻ BHXH số ${profile.studentOrSocialId}`
      : `Thẻ sinh viên số ${profile.studentOrSocialId}`;
  const academicMeta =
    DIFFERENT_LIFE_ACADEMIC_TIERS.find((t) => t.id === profile.academicTier) ||
    DIFFERENT_LIFE_ACADEMIC_TIERS[1];

  return [
    '【Hồ Sơ Khởi Đầu · Cuộc Đời Khác Biệt v1.4】',
    `- Hướng khởi đầu: ${profile.startMode === 'custom' ? 'Tùy chỉnh' : profile.lifeStage} → Giai đoạn cuộc đời: ${profile.lifeStage}`,
    `- Mốc thời gian bắt đầu: Ngày ${profile.startDay} Tháng ${profile.startMonth} Năm ${profile.startYear} (BẮT BUỘC phản ánh đúng bối cảnh xã hội, công nghệ, ứng dụng và giá cả của năm ${profile.startYear})`,
    `- Thẻ định danh đã cấp: ${cardTitle}`,
    `- Họ tên: ${profile.fullName} | Giới tính: ${profile.gender} | Ngày sinh: ${profile.birthDate} (${age} tuổi)`,
    `- Nguyên quán: ${profile.hometown} | Quốc tịch: ${profile.nationality}`,
    `- Ngoại hình: ${profile.appearance}`,
    `- Đơn vị (Trường / Công ty): ${profile.schoolOrCompany} | Chuyên ngành / Vị trí: ${profile.majorOrRole} | Khối lớp / Cấp bậc: ${profile.gradeOrRank}`,
    `- Nền tảng học lực: ${academicMeta.label} (${profile.academicScore} điểm)`,
    `- Kinh tế gia đình: ${profile.familyEconomy} | Chu cấp hàng tháng: ${profile.monthlyAllowance.toLocaleString('vi-VN')} | Tiền mặt khởi đầu: ${profile.startingCash.toLocaleString('vi-VN')} | Kênh chuyển tiền: ${profile.transferChannel}`,
    `- Trạng thái cơ thể / tâm lý: ${profile.physiqueStatus} / ${profile.mentalStatus}`,
    ...(profile.customNote?.trim()
      ? [`- Ghi chú thêm của người chơi: ${profile.customNote.trim()}`]
      : []),
    ...(extraScenario?.trim()
      ? [`- Cảnh mở màn bổ sung: ${extraScenario.trim()}`]
      : []),
    '',
    `Hãy mở màn chân thực, giàu không khí đời sống đúng niên đại năm ${profile.startYear} cho giai đoạn "${profile.lifeStage}", sử dụng thẻ <fate_ui> đúng chuẩn khi có tin nhắn/thông báo/thời khóa biểu, và kết thúc bằng khối <UpdateVariable><Analysis>...</Analysis><JSONPatch>[...]</JSONPatch></UpdateVariable> cập nhật đầy đủ biến số khởi đầu.`,
  ].join('\n');
}

export function buildDifferentLifeProfilePromptBlock(
  profile?: DifferentLifeProfile | null,
): string {
  if (!profile) return '';
  const age =
    computeAgeFromBirthDate(
      profile.birthDate,
      `${profile.startYear}-${String(profile.startMonth).padStart(2, '0')}-${String(profile.startDay).padStart(2, '0')}`,
      profile.startYear,
    ) ?? 18;
  return [
    '[HỒ SƠ GỐC CUỘC ĐỜI KHÁC BIỆT v1.4 — KHÓA NHẤT QUÁN NIÊN ĐẠI & THÂN PHẬN]',
    `- Giai đoạn khởi đầu: ${profile.lifeStage} (Bắt đầu ${profile.startDay}/${profile.startMonth}/${profile.startYear}). Mọi thiết bị, phần mềm, kênh thanh toán (${profile.transferChannel}) và tin tức PHẢI tuyệt đối tuân theo đúng niên đại thực tế của năm hiện tại trong truyện.`,
    `- Nhân vật chính: ${profile.fullName} (${profile.gender}, sinh ngày ${profile.birthDate}, ${age} tuổi, nguyên quán ${profile.hometown}, quốc tịch ${profile.nationality}).`,
    `- Trường/Công ty: ${profile.schoolOrCompany} · Chuyên ngành/Vị trí: ${profile.majorOrRole} · Khối/Cấp bậc: ${profile.gradeOrRank} · Mã thẻ: ${profile.studentOrSocialId}.`,
    `- Kinh tế: ${profile.familyEconomy} (Chu cấp: ${profile.monthlyAllowance.toLocaleString('vi-VN')}/tháng · Kênh: ${profile.transferChannel}) · Học lực khởi đầu: ${profile.academicScore}.`,
    '- Hỗ trợ chèn thẻ `<fate_ui>:::loại ... :::</fate_ui>` (sms, wechat, qq, call, email, notification, moments, qzone, forum, weibo, trending, news, breaking, document, medical, schedule, grade, order, meeting, contract) đúng thời điểm cần thiết trong chính văn, KHÔNG bao giờ xuất `<fate_ui>` trong suy nghĩ.',
  ].join('\n');
}

// ═══════════════════════════════════════════════════════════════════════════
// DYNAMIC ZONE-AWARE LOREBOOK LOADER (216 ENTRIES FROM STATIC JSON)
// ═══════════════════════════════════════════════════════════════════════════

interface RawDifferentLifeLoreItem {
  id: string;
  zone: string;
  name: string;
  keywords: string[];
  constant: boolean;
  defaultInZone: boolean;
  order: number;
  content: string;
}

let cachedRawLoreEntries: RawDifferentLifeLoreItem[] | null = null;
let loadingPromise: Promise<RawDifferentLifeLoreItem[]> | null = null;

export const DIFFERENT_LIFE_BUILTIN_LOREBOOK_META = {
  id: 'different_life_v1_4',
  name: 'Lorebook Cuộc Đời Khác Biệt v1.4',
  entryCount: DIFFERENT_LIFE_TOTAL_LORE_COUNT,
  summary:
    'Bộ Lorebook 216 mục chia theo phân khu A (Cốt lõi & Thời đại), B01–B03 (Cấp ba & THPT Hàn), C01 (Đại học), D01 (Thạc sĩ), E01–E03 (Công sở & Giải trí Nội địa / Hàn Quốc), F01–F27 (27 ngành nghề DLC), G01 (Tuyến Quan Sát & Ngôi sao) và H01–H02 (10 trường trọng điểm DLC).',
} as const;

export function getActiveZonesForDifferentLife(options?: {
  lifeStage?: DifferentLifeStage;
  enableObservationZoneG?: boolean;
  koreanHighSchoolMode?: 'none' | 'seoul' | 'art_school';
  enabledIndustryDlcs?: string[];
  enabledSchoolDlcs?: string[];
}): Set<string> {
  const stage = options?.lifeStage || 'Đại học';
  const active = new Set<string>(['A']);

  switch (stage) {
    case 'Cấp ba':
      if (options?.koreanHighSchoolMode === 'seoul') {
        active.add('B02');
      } else if (options?.koreanHighSchoolMode === 'art_school') {
        active.add('B02');
        active.add('B03');
      } else {
        active.add('B01');
      }
      break;
    case 'Đại học':
      active.add('C01');
      break;
    case 'Thạc sĩ':
      active.add('D01');
      break;
    case 'Công sở':
      active.add('E01');
      break;
    case 'Giải trí nội địa':
      active.add('E02');
      break;
    case 'Giải trí Hàn':
      active.add('E03');
      break;
  }

  if (options?.enableObservationZoneG) {
    active.add('G01');
  }
  for (const z of options?.enabledIndustryDlcs || []) {
    if (z) active.add(z);
  }
  for (const z of options?.enabledSchoolDlcs || []) {
    if (z) active.add(z);
  }
  return active;
}

function mapRawToWorldLorebookEntries(
  rawList: RawDifferentLifeLoreItem[],
  options?: {
    lifeStage?: DifferentLifeStage;
    enableObservationZoneG?: boolean;
    koreanHighSchoolMode?: 'none' | 'seoul' | 'art_school';
    enabledIndustryDlcs?: string[];
    enabledSchoolDlcs?: string[];
  },
): WorldLorebookEntry[] {
  const activeZones = getActiveZonesForDifferentLife(options);
  const selectedIds = new Set<string>([
    ...(options?.enabledIndustryDlcs || []),
    ...(options?.enabledSchoolDlcs || []),
  ]);

  return rawList.map((raw) => {
    const inActiveZone = activeZones.has(raw.zone) || selectedIds.has(raw.id);
    // For active zones, enable default entries (or user-picked F/H DLC entries).
    // For inactive zones, keep in the Lorebook catalog with enabled: false so users can toggle anytime without wasting tokens.
    const enabled =
      selectedIds.has(raw.id) || (inActiveZone && raw.defaultInZone);

    return {
      id: raw.id,
      name: raw.name,
      keywords: [...raw.keywords],
      content: raw.content,
      enabled,
      constant: raw.constant,
      order: raw.order,
    };
  });
}

function buildInlineCoreFallbackEntries(
  stage: DifferentLifeStage = 'Đại học',
): WorldLorebookEntry[] {
  return [
    {
      id: 'builtin_difflife_fallback_core',
      name: `A-01·Logic nền tảng & Giai đoạn ${stage} (Đệm khởi động)`,
      keywords: ['học tập', 'thời khóa biểu', 'tài chính', 'nhân mạch', 'công việc', 'giải trí'],
      content: [
        `[Cuộc Đời Khác Biệt v1.4 — Phân khu hoạt động: Khu A + ${stage}]`,
        '1. Tính chân thực theo niên đại: thiết bị, phần mềm nhắn tin (SMS/QQ trước 2011, WeChat sau 2011, WeChat Pay từ 08/2013), giá cả và tin tức xã hội phải chuẩn năm đang diễn ra.',
        '2. Quy mô số liệu thực tế: không bơm thổi số liệu giải trí cho học sinh/sinh viên bình thường; điểm số và học lực thay đổi có căn cứ rõ ràng.',
        '3. Luôn đồng bộ biến số cuối lượt qua `<UpdateVariable><Analysis>...</Analysis><JSONPatch>[...]</JSONPatch></UpdateVariable>` và dùng `<fate_ui>:::loại ... :::</fate_ui>` khi xuất hiện tin nhắn/bảng điểm/thông báo chính thức.',
      ].join('\n'),
      enabled: true,
      constant: true,
      order: 20,
    },
  ];
}

export async function loadDifferentLifeFullLorebook(): Promise<
  RawDifferentLifeLoreItem[]
> {
  if (cachedRawLoreEntries) return cachedRawLoreEntries;
  if (loadingPromise) return loadingPromise;

  loadingPromise = fetch('/data/differentLifeLorebook.json')
    .then(async (res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as RawDifferentLifeLoreItem[];
      if (Array.isArray(data) && data.length > 0) {
        cachedRawLoreEntries = data;
        return data;
      }
      return [];
    })
    .catch(() => [])
    .finally(() => {
      loadingPromise = null;
    });

  return loadingPromise;
}

/**
 * Synchronously returns cached full 216-entry Lorebook (configured for the given stage)
 * or triggers background preload and returns the core fallback immediately.
 */
export function getDifferentLifeBuiltInLorebookEntries(
  profile?: DifferentLifeProfile | null,
): WorldLorebookEntry[] {
  if (!cachedRawLoreEntries) {
    void loadDifferentLifeFullLorebook();
    return buildInlineCoreFallbackEntries(profile?.lifeStage || 'Đại học');
  }
  return mapRawToWorldLorebookEntries(cachedRawLoreEntries, {
    lifeStage: profile?.lifeStage,
    enableObservationZoneG: profile?.enableObservationZoneG,
    koreanHighSchoolMode: profile?.koreanHighSchoolMode,
    enabledIndustryDlcs: profile?.enabledIndustryDlcs,
    enabledSchoolDlcs: profile?.enabledSchoolDlcs,
  });
}

export async function getDifferentLifeBuiltInLorebookEntriesAsync(
  profile?: DifferentLifeProfile | null,
): Promise<WorldLorebookEntry[]> {
  const raw = await loadDifferentLifeFullLorebook();
  if (!raw.length) {
    return buildInlineCoreFallbackEntries(profile?.lifeStage || 'Đại học');
  }
  return mapRawToWorldLorebookEntries(raw, {
    lifeStage: profile?.lifeStage,
    enableObservationZoneG: profile?.enableObservationZoneG,
    koreanHighSchoolMode: profile?.koreanHighSchoolMode,
    enabledIndustryDlcs: profile?.enabledIndustryDlcs,
    enabledSchoolDlcs: profile?.enabledSchoolDlcs,
  });
}

/**
 * Merges custom user lorebook entries with the stage-tuned Different Life v1.4 built-in Lorebook.
 * Also dynamically adjusts active zone toggles when the player's `lifeStage` progresses in MVU!
 */
export function mergeWithDifferentLifeBuiltInLorebook(
  existing?: WorldLorebookEntry[] | null,
  options?: {
    profile?: DifferentLifeProfile | null;
    activeStageOverride?: DifferentLifeStage;
  },
): WorldLorebookEntry[] {
  const list = Array.isArray(existing) ? existing : [];
  const customEntries = list.filter(
    (e) => !String(e.id || '').startsWith('builtin_difflife_'),
  );
  const existingBuiltInMap = new Map<string, WorldLorebookEntry>();
  for (const e of list) {
    if (String(e.id || '').startsWith('builtin_difflife_')) {
      existingBuiltInMap.set(e.id, e);
    }
  }

  const effectiveProfile: DifferentLifeProfile | null = options?.profile
    ? {
        ...options.profile,
        lifeStage: options.activeStageOverride || options.profile.lifeStage,
      }
    : options?.activeStageOverride
      ? {
          ...DEFAULT_DIFFERENT_LIFE_PROFILE,
          lifeStage: options.activeStageOverride,
        }
      : null;

  const builtIn = getDifferentLifeBuiltInLorebookEntries(effectiveProfile);
  // Preserve manual toggles if user already has full built-in entries loaded and stage hasn't overridden them
  if (
    !options?.activeStageOverride &&
    existingBuiltInMap.size >= 50 &&
    builtIn.length <= 2
  ) {
    return list;
  }
  return [...builtIn, ...customEntries];
}

export function stripDifferentLifeBuiltInLorebook(
  existing?: WorldLorebookEntry[] | null,
): WorldLorebookEntry[] {
  const list = Array.isArray(existing) ? existing : [];
  return list.filter(
    (entry) => !String(entry.id || '').startsWith('builtin_difflife_'),
  );
}
