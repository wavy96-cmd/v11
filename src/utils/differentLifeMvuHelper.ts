import type {
  DifferentLifeProfile,
  DifferentLifeStage,
  MvuDifferentLifeMeta,
  MvuSnapshot,
} from '../types/ark';
import {
  computeAgeFromBirthDate,
  DEFAULT_DIFFERENT_LIFE_PROFILE,
} from '../data/differentLifeBuiltInLorebook';
import {
  repairApocalypseUpdateVariableText,
  type ApocalypseJsonPatchOp,
  type ApocalypseJsonPatchOpType,
} from './apocalypseMvuHelper';

// ═══════════════════════════════════════════════════════════════════════════
// CUỘC ĐỜI KHÁC BIỆT v1.4 — CỔNG THÔNG TIN HỌC ĐƯỜNG & CUỘC ĐỜI MVU ENGINE
// ═══════════════════════════════════════════════════════════════════════════

const VALID_OPS = new Set<string>(['replace', 'delta', 'insert', 'add', 'remove']);

const DIFFERENT_LIFE_PATH_ROOTS = new Set<string>([
  'Tự sự',
  'Thế giới',
  'Cốt truyện',
  'Định hướng',
  'Nhân vật chính',
  'Học tập',
  'Tài chính',
  'Nhân mạch',
  'Đánh giá chuyên môn',
  'Phân tích giá trị',
  'Tác phẩm tiêu biểu',
  'Cục diện xã giao',
  'Hiệu ứng cánh bướm',
  'Lý lịch',
  'Đầu ra',
  'Công ty',
  'Công việc',
  'Đánh giá',
]);

const VALID_STAGES: DifferentLifeStage[] = [
  'Cấp ba',
  'Đại học',
  'Thạc sĩ',
  'Công sở',
  'Giải trí nội địa',
  'Giải trí Hàn',
];

const cleanStr = (v: unknown, maxLen = 280): string => {
  if (typeof v === 'number' && Number.isFinite(v)) return String(v);
  if (typeof v !== 'string') return '';
  return v.replace(/\s+/g, ' ').trim().slice(0, maxLen);
};

const toNum = (v: unknown, fallback = 0): number => {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  const n = Number(String(v ?? '').replace(/[^\d.-]/g, ''));
  return Number.isFinite(n) ? n : fallback;
};

const clampNum = (v: unknown, min: number, max: number, fallback: number): number => {
  const n = toNum(v, fallback);
  return Math.max(min, Math.min(max, n));
};

const toStrList = (v: unknown, maxItems = 40, maxLen = 240): string[] => {
  if (Array.isArray(v)) {
    return v.map((x) => cleanStr(x, maxLen)).filter(Boolean).slice(0, maxItems);
  }
  if (typeof v === 'string' && v.trim()) {
    return v
      .split(/\n|[;•]/)
      .map((s) => cleanStr(s, maxLen))
      .filter(Boolean)
      .slice(0, maxItems);
  }
  return [];
};

const toStrRecord = (v: unknown, maxLen = 260): Record<string, string> => {
  const out: Record<string, string> = {};
  if (!v || typeof v !== 'object' || Array.isArray(v)) return out;
  for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
    const key = cleanStr(k, 100);
    if (!key || key === '$meta') continue;
    const text =
      val !== null && typeof val === 'object'
        ? cleanStr(JSON.stringify(val), maxLen)
        : cleanStr(val, maxLen);
    if (text) out[key] = text;
  }
  return out;
};

const toMixedRecord = (v: unknown): Record<string, string | number> => {
  const out: Record<string, string | number> = {};
  if (!v || typeof v !== 'object' || Array.isArray(v)) return out;
  for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
    const key = cleanStr(k, 100);
    if (!key || key === '$meta') continue;
    if (typeof val === 'number' && Number.isFinite(val)) {
      out[key] = val;
    } else {
      const text =
        val !== null && typeof val === 'object'
          ? cleanStr(JSON.stringify(val), 200)
          : cleanStr(val, 200);
      if (text) out[key] = text;
    }
  }
  return out;
};

const toScoreRecord = (v: unknown): Record<string, number> => {
  const out: Record<string, number> = {};
  if (!v || typeof v !== 'object' || Array.isArray(v)) return out;
  for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
    const key = cleanStr(k, 100);
    if (!key || key === '$meta') continue;
    out[key] = clampNum(val, -100, 100, 0);
  }
  return out;
};

export function normalizeDifferentLifeStage(
  raw: unknown,
  fallback: DifferentLifeStage = 'Đại học',
): DifferentLifeStage {
  const s = cleanStr(raw, 60);
  if (!s) return fallback;
  const exact = VALID_STAGES.find((st) => st.toLowerCase() === s.toLowerCase());
  if (exact) return exact;
  if (/cấp\s*ba|thpt|lớp\s*1[0-2]|trung học/i.test(s)) return 'Cấp ba';
  if (/thạc\s*sĩ|nghiên cứu sinh|cao học/i.test(s)) return 'Thạc sĩ';
  if (/công\s*sở|đi làm|nhân viên|doanh nghiệp/i.test(s)) return 'Công sở';
  if (/giải trí\s*hàn|k-?pop|hàn quốc|seoul/i.test(s)) return 'Giải trí Hàn';
  if (/giải trí|showbiz|nội địa|diễn viên|c-?biz/i.test(s)) return 'Giải trí nội địa';
  if (/đại\s*học|sinh viên/i.test(s)) return 'Đại học';
  return fallback;
}

export function createDefaultDifferentLifeMeta(
  profile?: DifferentLifeProfile | null,
  mcName?: string,
): MvuDifferentLifeMeta {
  const p = profile || DEFAULT_DIFFERENT_LIFE_PROFILE;
  const name = cleanStr(p.fullName || mcName, 80) || 'Lâm Hạo';
  const currentTime = `Ngày ${p.startDay} Tháng ${p.startMonth} Năm ${p.startYear} 08:30`;
  const computedAge =
    computeAgeFromBirthDate(p.birthDate, currentTime, p.startYear) ?? 18;
  const isWorkOrEnt =
    p.lifeStage === 'Công sở' ||
    p.lifeStage === 'Giải trí nội địa' ||
    p.lifeStage === 'Giải trí Hàn';

  return {
    version: '1.4',
    narrative: {
      title: `Khởi đầu ${p.lifeStage} · Năm ${p.startYear}`,
      lead: `${name} bước vào chặng đường ${p.lifeStage} tại ${p.schoolOrCompany}.`,
    },
    world: {
      lifeStage: p.lifeStage,
      currentTime,
      currentLocation: p.schoolOrCompany || 'Chờ xác định',
      termProgress: isWorkOrEnt ? p.gradeOrRank || 'Đang công tác' : p.gradeOrRank || 'Học kỳ 1 · Tuần 1',
      eraNews: [],
      socialFocus: [],
      campusDynamics: [],
      industryNews: [],
    },
    plot: {
      notebook: {},
      locks: [],
    },
    direction: {
      library: [],
      ban: [],
    },
    protagonist: {
      fullName: name,
      gender: p.gender || 'Nam',
      hometown: p.hometown || 'Chờ xác định',
      birthDate: p.birthDate || '2006-05-18',
      age: computedAge,
      studentStatus: isWorkOrEnt
        ? `Thẻ BHXH: ${p.studentOrSocialId}`
        : `${p.schoolOrCompany} · ${p.gradeOrRank} (${p.studentOrSocialId})`,
      nationality: p.nationality || 'Trung Quốc',
      occupation: isWorkOrEnt ? p.majorOrRole : `Học sinh / Sinh viên (${p.lifeStage})`,
      appearance: p.appearance || 'Chờ xác định',
      bodyStatus: p.physiqueStatus || 'Khỏe mạnh',
      mentalStatus: p.mentalStatus || 'Ổn định',
      outfit: 'Trang phục thường ngày phù hợp bối cảnh',
      position: isWorkOrEnt ? p.majorOrRole : 'Không',
      monthlySalary: isWorkOrEnt ? Math.max(0, p.monthlyAllowance) : 0,
      assets: Math.max(0, p.startingCash),
      debt: 0,
    },
    academics: {
      trainingProgram:
        p.lifeStage === 'Đại học'
          ? `${p.schoolOrCompany} · ${p.majorOrRole}`
          : p.lifeStage === 'Thạc sĩ'
            ? `Cao học ${p.majorOrRole}`
            : p.majorOrRole || 'Chờ xác định',
      currentCourses: {},
      failedCourses: {},
      earnedCredits: 0,
      cumulativeGpa: p.lifeStage === 'Đại học' ? Number((p.academicScore / 25).toFixed(2)) : 0,
      failedCredits: 0,
      academicStatus: 'Bình thường',
      disciplinaryRecords: {},
      highSchool: {
        school: p.lifeStage === 'Cấp ba' ? p.schoolOrCompany : '',
        gradeLevel: p.lifeStage === 'Cấp ba' ? p.gradeOrRank || 'Lớp 10' : '',
        track: 'Chưa định',
        subjectCombo: p.lifeStage === 'Cấp ba' ? p.majorOrRole : '',
        subjectScores: {},
        classRank: '',
        gradeRank: '',
        rankTrend: '',
        academicTest: '',
        homeroomTeacher: '',
        academicPoints: p.academicScore || 60,
        dailyAcademicDelta: 0,
      },
      postgrad: {
        degreeType: p.lifeStage === 'Thạc sĩ' ? 'Thạc sĩ' : '',
        advisor: '',
        researchDirection: p.lifeStage === 'Thạc sĩ' ? p.majorOrRole : '',
        groupMeeting: '',
        proposalDefense: '',
        midtermCheck: '',
        thesisProgress: '',
        publicationReq: '',
        researchStipend: '',
      },
    },
    finance: {
      cash: Math.max(0, p.startingCash),
      familyAllowance:
        p.monthlyAllowance > 0
          ? `${p.familyEconomy} · ${p.monthlyAllowance.toLocaleString('vi-VN')}/tháng (${p.transferChannel})`
          : `${p.familyEconomy} (Tự lập · ${p.transferChannel})`,
      partTimeJobs: {},
      ledger: {},
      fixedAssets: {},
      importantItems: {
        [p.cardKind === 'bhxh' ? 'Thẻ BHXH' : 'Thẻ sinh viên']: p.studentOrSocialId,
      },
      realEstate: {},
      fxRate: p.lifeStage === 'Giải trí Hàn' ? '1 CNY ≈ 190 KRW' : '',
      locks: [],
    },
    network: {
      relationsBook: {},
      relationScores: {},
      lovers: {},
      paramours: {},
      team: {},
      recentInteractions: [],
      socialMap: [],
      aiTakeover: {},
      locks: [],
      ambiguityHeat: 0,
      dailyAmbiguityGrowth: 0,
      starProfiles: {},
    },
    professionalEval: {
      currentStanding: 'Không',
      professionalSkill: 'Không',
      mediaTrend: 'Không',
      socialEvaluation: 'Không',
      fanbase: 'Không',
    },
    valueAnalysis: {
      agency: p.lifeStage === 'Giải trí nội địa' || p.lifeStage === 'Giải trí Hàn' ? p.schoolOrCompany : 'Không',
      contractStatus: [],
      investmentProjects: {},
      endorsements: {},
    },
    representativeWorks: {
      filmTv: {},
      music: {},
      variety: {},
      awards: {},
    },
    butterflyEffect: {
      erasedList: {},
      swappedPositions: {},
    },
    resume: {
      politicalStatus: 'Quần chúng / Đoàn viên',
      studentWork: {},
      awardHistory: {},
      certificates: {},
      internships: {},
    },
    outcome: {
      direction: 'Chưa định',
      progress: {},
      finalDestination: 'Chưa định',
    },
    company: {
      name: isWorkOrEnt ? p.schoolOrCompany : 'Chờ xác định',
      mainBusiness: isWorkOrEnt ? p.majorOrRole : 'Chờ xác định',
      companyType: 'Chờ xác định',
      leadership: 'Chờ xác định',
    },
    work: {
      currentTask: isWorkOrEnt ? 'Làm quen công việc & nhận bàn giao' : 'Chờ xác định',
      promotionProgress: '',
      contractStatus: isWorkOrEnt ? 'Đang hiệu lực' : 'Không',
      tenureYears: 0,
      equity: 'Không',
      rankBasis: isWorkOrEnt ? p.gradeOrRank : '',
      rankSystem: {},
      shiftSchedule: {},
    },
    workEvaluation: {
      internalEval: 'Không',
      professionalSkill: 'Không',
      industryInfluence: 'Không',
      socialEval: 'Không',
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// CANONICAL VIETNAMESE TREE <-> MvuDifferentLifeMeta CONVERTERS
// ═══════════════════════════════════════════════════════════════════════════

type JsonTree = Record<string, unknown>;

function metaToCanonicalTree(m: MvuDifferentLifeMeta): JsonTree {
  return {
    'Tự sự': {
      'Tiêu đề': m.narrative.title,
      'Lời dẫn': m.narrative.lead,
    },
    'Thế giới': {
      'Giai đoạn cuộc đời': m.world.lifeStage,
      'Thời gian hiện tại': m.world.currentTime,
      'Địa điểm hiện tại': m.world.currentLocation,
      'Tiến độ học kỳ': m.world.termProgress,
      'Tin tức thời đại': [...m.world.eraNews],
      'Tiêu điểm xã hội': [...m.world.socialFocus],
      'Động thái trường học': [...m.world.campusDynamics],
      'Tin tức ngành nghề': [...m.world.industryNews],
    },
    'Cốt truyện': {
      'Sổ ghi nhớ': { ...m.plot.notebook },
      'Khóa': [...m.plot.locks],
    },
    'Định hướng': {
      Library: [...m.direction.library],
      Ban: [...m.direction.ban],
    },
    'Nhân vật chính': {
      'Họ tên': m.protagonist.fullName,
      'Giới tính': m.protagonist.gender,
      'Nguyên quán': m.protagonist.hometown,
      'Ngày sinh': m.protagonist.birthDate,
      'Tuổi': m.protagonist.age,
      'Học tịch': m.protagonist.studentStatus,
      'Quốc tịch': m.protagonist.nationality,
      'Nghề nghiệp': m.protagonist.occupation,
      'Ngoại hình': m.protagonist.appearance,
      'Trạng thái cơ thể': m.protagonist.bodyStatus,
      'Trạng thái tâm lý': m.protagonist.mentalStatus,
      'Trang phục': m.protagonist.outfit,
      'Chức vụ': m.protagonist.position,
      'Lương tháng': m.protagonist.monthlySalary,
      'Tài sản': m.protagonist.assets,
      'Nợ nần': m.protagonist.debt,
    },
    'Học tập': {
      'Chương trình đào tạo': m.academics.trainingProgram,
      'Môn học học kỳ này': { ...m.academics.currentCourses },
      'Môn học chưa đạt': { ...m.academics.failedCourses },
      'Tín chỉ đã đạt': m.academics.earnedCredits,
      'Điểm trung bình tích lũy': m.academics.cumulativeGpa,
      'Tín chỉ trượt tích lũy': m.academics.failedCredits,
      'Trạng thái học tập': m.academics.academicStatus,
      'Hồ sơ kỷ luật': { ...m.academics.disciplinaryRecords },
      'Cấp ba': {
        'Trường học': m.academics.highSchool.school,
        'Khối lớp': m.academics.highSchool.gradeLevel,
        'Hướng học lên': m.academics.highSchool.track,
        'Tổ hợp môn': m.academics.highSchool.subjectCombo,
        'Điểm các môn': { ...m.academics.highSchool.subjectScores },
        'Thứ hạng lớp': m.academics.highSchool.classRank,
        'Thứ hạng khối': m.academics.highSchool.gradeRank,
        'Xu hướng thứ hạng': m.academics.highSchool.rankTrend,
        'Thi học lực': m.academics.highSchool.academicTest,
        'Giáo viên chủ nhiệm': m.academics.highSchool.homeroomTeacher,
        'Điểm học lực': m.academics.highSchool.academicPoints,
        'Biến động học lực hôm nay': m.academics.highSchool.dailyAcademicDelta,
      },
      'Nghiên cứu sinh': {
        'Loại học vị': m.academics.postgrad.degreeType,
        'Giảng viên hướng dẫn': m.academics.postgrad.advisor,
        'Hướng nghiên cứu': m.academics.postgrad.researchDirection,
        'Họp nhóm nghiên cứu': m.academics.postgrad.groupMeeting,
        'Bảo vệ đề cương': m.academics.postgrad.proposalDefense,
        'Kiểm tra giữa kỳ': m.academics.postgrad.midtermCheck,
        'Tiến độ luận văn': m.academics.postgrad.thesisProgress,
        'Yêu cầu công bố': m.academics.postgrad.publicationReq,
        'Trợ cấp nghiên cứu': m.academics.postgrad.researchStipend,
      },
    },
    'Tài chính': {
      'Tiền bạc': m.finance.cash,
      'Chu cấp gia đình': m.finance.familyAllowance,
      'Việc làm thêm': { ...m.finance.partTimeJobs },
      'Khoản thu chi': { ...m.finance.ledger },
      'Tài sản cố định': { ...m.finance.fixedAssets },
      'Vật phẩm quan trọng': { ...m.finance.importantItems },
      'Bất động sản': { ...m.finance.realEstate },
      'Quy đổi ngoại tệ': m.finance.fxRate,
      'Khóa': [...m.finance.locks],
    },
    'Nhân mạch': {
      'Sổ quan hệ': { ...m.network.relationsBook },
      'Điểm quan hệ': { ...m.network.relationScores },
      'Người yêu': { ...m.network.lovers },
      'Tình nhân': { ...m.network.paramours },
      'Đội ngũ': { ...m.network.team },
      'Tương tác gần đây': [...m.network.recentInteractions],
      'Bản đồ xã giao': [...m.network.socialMap],
      'AI tiếp quản': { ...m.network.aiTakeover },
      'Khóa': [...m.network.locks],
      'Độ nóng mập mờ': m.network.ambiguityHeat,
      'Tăng trưởng mập mờ hôm nay': m.network.dailyAmbiguityGrowth,
      'Hồ sơ ngôi sao': { ...m.network.starProfiles },
    },
    'Đánh giá chuyên môn': {
      'Địa vị hiện tại': m.professionalEval.currentStanding,
      'Năng lực chuyên môn': m.professionalEval.professionalSkill,
      'Xu hướng truyền thông': m.professionalEval.mediaTrend,
      'Đánh giá xã hội': m.professionalEval.socialEvaluation,
      'Nền tảng người hâm mộ': m.professionalEval.fanbase,
    },
    'Phân tích giá trị': {
      'Công ty quản lý': m.valueAnalysis.agency,
      'Trạng thái hợp đồng': [...m.valueAnalysis.contractStatus],
      'Dự án đầu tư': { ...m.valueAnalysis.investmentProjects },
      'Đại diện quảng cáo': { ...m.valueAnalysis.endorsements },
    },
    'Tác phẩm tiêu biểu': {
      'Tác phẩm phim ảnh': { ...m.representativeWorks.filmTv },
      'Tác phẩm âm nhạc': { ...m.representativeWorks.music },
      'Tác phẩm tạp kỹ': { ...m.representativeWorks.variety },
      'Giải thưởng đạt được': { ...m.representativeWorks.awards },
    },
    'Cục diện xã giao': {
      'Bản đồ xã giao': [...m.network.socialMap],
      'Tương tác gần đây': [...m.network.recentInteractions],
    },
    'Hiệu ứng cánh bướm': {
      'Danh sách đã xóa sổ': { ...m.butterflyEffect.erasedList },
      'Hoán đổi vị trí': { ...m.butterflyEffect.swappedPositions },
    },
    'Lý lịch': {
      'Diện mạo chính trị': m.resume.politicalStatus,
      'Công tác sinh viên': { ...m.resume.studentWork },
      'Hồ sơ giải thưởng': { ...m.resume.awardHistory },
      'Chứng chỉ': { ...m.resume.certificates },
      'Kinh nghiệm thực tập': { ...m.resume.internships },
    },
    'Đầu ra': {
      'Định hướng': m.outcome.direction,
      'Tiến triển': { ...m.outcome.progress },
      'Bến đỗ cuối cùng': m.outcome.finalDestination,
    },
    'Công ty': {
      'Tên doanh nghiệp': m.company.name,
      'Nghiệp vụ chính': m.company.mainBusiness,
      'Loại hình doanh nghiệp': m.company.companyType,
      'Lãnh đạo doanh nghiệp': m.company.leadership,
    },
    'Công việc': {
      'Nhiệm vụ hiện tại': m.work.currentTask,
      'Tiến độ thăng tiến': m.work.promotionProgress,
      'Trạng thái hợp đồng': m.work.contractStatus,
      'Thâm niên làm việc': m.work.tenureYears,
      'Cổ phần nắm giữ': m.work.equity,
      'Căn cứ cấp bậc': m.work.rankBasis,
      'Hệ thống cấp bậc': { ...m.work.rankSystem },
      'Lịch trực': { ...m.work.shiftSchedule },
    },
    'Đánh giá': {
      'Đánh giá nội bộ': m.workEvaluation.internalEval,
      'Năng lực chuyên môn': m.workEvaluation.professionalSkill,
      'Ảnh hưởng trong ngành': m.workEvaluation.industryInfluence,
      'Đánh giá xã hội': m.workEvaluation.socialEval,
    },
  };
}

function canonicalTreeToMeta(
  tree: JsonTree,
  prev: MvuDifferentLifeMeta,
  lastPatchAnalysis?: string,
): MvuDifferentLifeMeta {
  const narr = (tree['Tự sự'] || {}) as JsonTree;
  const world = (tree['Thế giới'] || {}) as JsonTree;
  const plot = (tree['Cốt truyện'] || {}) as JsonTree;
  const dir = (tree['Định hướng'] || {}) as JsonTree;
  const mc = (tree['Nhân vật chính'] || {}) as JsonTree;
  const acad = (tree['Học tập'] || {}) as JsonTree;
  const hs = (acad['Cấp ba'] || {}) as JsonTree;
  const pg = (acad['Nghiên cứu sinh'] || {}) as JsonTree;
  const fin = (tree['Tài chính'] || {}) as JsonTree;
  const net = (tree['Nhân mạch'] || {}) as JsonTree;
  const soc = (tree['Cục diện xã giao'] || {}) as JsonTree;
  const pe = (tree['Đánh giá chuyên môn'] || {}) as JsonTree;
  const va = (tree['Phân tích giá trị'] || {}) as JsonTree;
  const works = (tree['Tác phẩm tiêu biểu'] || {}) as JsonTree;
  const bf = (tree['Hiệu ứng cánh bướm'] || {}) as JsonTree;
  const res = (tree['Lý lịch'] || {}) as JsonTree;
  const out = (tree['Đầu ra'] || {}) as JsonTree;
  const comp = (tree['Công ty'] || {}) as JsonTree;
  const work = (tree['Công việc'] || {}) as JsonTree;
  const we = (tree['Đánh giá'] || {}) as JsonTree;

  const currentTime =
    cleanStr(world['Thời gian hiện tại'], 120) || prev.world.currentTime;
  const birthDate =
    cleanStr(mc['Ngày sinh'], 60) || prev.protagonist.birthDate;
  const autoAge = computeAgeFromBirthDate(birthDate, currentTime);
  const effectiveAge =
    autoAge !== null
      ? autoAge
      : clampNum(mc['Tuổi'], 10, 99, prev.protagonist.age);

  const cashVal = Math.round(toNum(fin['Tiền bạc'], prev.finance.cash));
  const assetsVal = Math.round(
    toNum(mc['Tài sản'], cashVal || prev.protagonist.assets),
  );

  const socialMapMerged =
    toStrList(net['Bản đồ xã giao'], 30).length > 0
      ? toStrList(net['Bản đồ xã giao'], 30)
      : toStrList(soc['Bản đồ xã giao'], 30);
  const recentMerged =
    toStrList(net['Tương tác gần đây'], 30).length > 0
      ? toStrList(net['Tương tác gần đây'], 30)
      : toStrList(soc['Tương tác gần đây'], 30);

  return {
    version: '1.4',
    narrative: {
      title: cleanStr(narr['Tiêu đề'], 140) || prev.narrative.title,
      lead: cleanStr(narr['Lời dẫn'], 280) || prev.narrative.lead,
    },
    world: {
      lifeStage: normalizeDifferentLifeStage(
        world['Giai đoạn cuộc đời'],
        prev.world.lifeStage,
      ),
      currentTime,
      currentLocation:
        cleanStr(world['Địa điểm hiện tại'], 140) || prev.world.currentLocation,
      termProgress:
        cleanStr(world['Tiến độ học kỳ'], 120) || prev.world.termProgress,
      eraNews: toStrList(world['Tin tức thời đại'], 20),
      socialFocus: toStrList(world['Tiêu điểm xã hội'], 20),
      campusDynamics: toStrList(world['Động thái trường học'], 20),
      industryNews: toStrList(world['Tin tức ngành nghề'], 20),
    },
    plot: {
      notebook: toStrRecord(plot['Sổ ghi nhớ']),
      locks: toStrList(plot['Khóa'], 20),
    },
    direction: {
      library: toStrList(dir.Library ?? dir['Thư viện'], 30),
      ban: toStrList(dir.Ban ?? dir['Cấm'], 30),
    },
    protagonist: {
      fullName: cleanStr(mc['Họ tên'], 80) || prev.protagonist.fullName,
      gender: cleanStr(mc['Giới tính'], 24) || prev.protagonist.gender,
      hometown: cleanStr(mc['Nguyên quán'], 80) || prev.protagonist.hometown,
      birthDate,
      age: effectiveAge,
      studentStatus:
        cleanStr(mc['Học tịch'], 160) || prev.protagonist.studentStatus,
      nationality:
        cleanStr(mc['Quốc tịch'], 60) || prev.protagonist.nationality,
      occupation:
        cleanStr(mc['Nghề nghiệp'], 100) || prev.protagonist.occupation,
      appearance:
        cleanStr(mc['Ngoại hình'], 240) || prev.protagonist.appearance,
      bodyStatus:
        cleanStr(mc['Trạng thái cơ thể'], 100) || prev.protagonist.bodyStatus,
      mentalStatus:
        cleanStr(mc['Trạng thái tâm lý'], 100) || prev.protagonist.mentalStatus,
      outfit: cleanStr(mc['Trang phục'], 160) || prev.protagonist.outfit,
      position: cleanStr(mc['Chức vụ'], 100) || prev.protagonist.position,
      monthlySalary: Math.max(
        0,
        Math.round(toNum(mc['Lương tháng'], prev.protagonist.monthlySalary)),
      ),
      assets: assetsVal,
      debt: Math.max(0, Math.round(toNum(mc['Nợ nần'], prev.protagonist.debt))),
    },
    academics: {
      trainingProgram:
        cleanStr(acad['Chương trình đào tạo'], 160) ||
        prev.academics.trainingProgram,
      currentCourses: toStrRecord(acad['Môn học học kỳ này']),
      failedCourses: toStrRecord(acad['Môn học chưa đạt']),
      earnedCredits: Number(
        toNum(acad['Tín chỉ đã đạt'], prev.academics.earnedCredits).toFixed(1),
      ),
      cumulativeGpa: Number(
        clampNum(
          acad['Điểm trung bình tích lũy'],
          0,
          5,
          prev.academics.cumulativeGpa,
        ).toFixed(2),
      ),
      failedCredits: Number(
        toNum(acad['Tín chỉ trượt tích lũy'], prev.academics.failedCredits).toFixed(1),
      ),
      academicStatus:
        cleanStr(acad['Trạng thái học tập'], 80) ||
        prev.academics.academicStatus,
      disciplinaryRecords: toStrRecord(acad['Hồ sơ kỷ luật']),
      highSchool: {
        school: cleanStr(hs['Trường học'], 120),
        gradeLevel: cleanStr(hs['Khối lớp'], 60),
        track: cleanStr(hs['Hướng học lên'], 80),
        subjectCombo: cleanStr(hs['Tổ hợp môn'], 100),
        subjectScores: toMixedRecord(hs['Điểm các môn']),
        classRank: cleanStr(hs['Thứ hạng lớp'], 40),
        gradeRank: cleanStr(hs['Thứ hạng khối'], 40),
        rankTrend: cleanStr(hs['Xu hướng thứ hạng'], 60),
        academicTest: cleanStr(hs['Thi học lực'], 100),
        homeroomTeacher: cleanStr(hs['Giáo viên chủ nhiệm'], 80),
        academicPoints: Number(
          clampNum(
            hs['Điểm học lực'],
            0,
            100,
            prev.academics.highSchool.academicPoints,
          ).toFixed(1),
        ),
        dailyAcademicDelta: Number(
          toNum(
            hs['Biến động học lực hôm nay'],
            prev.academics.highSchool.dailyAcademicDelta,
          ).toFixed(1),
        ),
      },
      postgrad: {
        degreeType: cleanStr(pg['Loại học vị'], 60),
        advisor: cleanStr(pg['Giảng viên hướng dẫn'], 80),
        researchDirection: cleanStr(pg['Hướng nghiên cứu'], 140),
        groupMeeting: cleanStr(pg['Họp nhóm nghiên cứu'], 140),
        proposalDefense: cleanStr(pg['Bảo vệ đề cương'], 120),
        midtermCheck: cleanStr(pg['Kiểm tra giữa kỳ'], 120),
        thesisProgress: cleanStr(pg['Tiến độ luận văn'], 160),
        publicationReq: cleanStr(pg['Yêu cầu công bố'], 160),
        researchStipend: cleanStr(pg['Trợ cấp nghiên cứu'], 100),
      },
    },
    finance: {
      cash: cashVal,
      familyAllowance:
        cleanStr(fin['Chu cấp gia đình'], 160) || prev.finance.familyAllowance,
      partTimeJobs: toStrRecord(fin['Việc làm thêm']),
      ledger: toMixedRecord(fin['Khoản thu chi']),
      fixedAssets: toStrRecord(fin['Tài sản cố định']),
      importantItems: toStrRecord(fin['Vật phẩm quan trọng']),
      realEstate: toStrRecord(fin['Bất động sản']),
      fxRate: cleanStr(fin['Quy đổi ngoại tệ'], 80),
      locks: toStrList(fin['Khóa'], 20),
    },
    network: {
      relationsBook: toStrRecord(net['Sổ quan hệ']),
      relationScores: toScoreRecord(net['Điểm quan hệ']),
      lovers: toStrRecord(net['Người yêu']),
      paramours: toStrRecord(net['Tình nhân']),
      team: toStrRecord(net['Đội ngũ']),
      recentInteractions: recentMerged,
      socialMap: socialMapMerged,
      aiTakeover: toStrRecord(net['AI tiếp quản']),
      locks: toStrList(net['Khóa'], 20),
      ambiguityHeat: Number(
        clampNum(
          net['Độ nóng mập mờ'],
          0,
          100,
          prev.network.ambiguityHeat,
        ).toFixed(1),
      ),
      dailyAmbiguityGrowth: Number(
        toNum(
          net['Tăng trưởng mập mờ hôm nay'],
          prev.network.dailyAmbiguityGrowth,
        ).toFixed(1),
      ),
      starProfiles: toStrRecord(net['Hồ sơ ngôi sao']),
    },
    professionalEval: {
      currentStanding:
        cleanStr(pe['Địa vị hiện tại'], 120) ||
        prev.professionalEval.currentStanding,
      professionalSkill:
        cleanStr(pe['Năng lực chuyên môn'], 120) ||
        prev.professionalEval.professionalSkill,
      mediaTrend:
        cleanStr(pe['Xu hướng truyền thông'], 120) ||
        prev.professionalEval.mediaTrend,
      socialEvaluation:
        cleanStr(pe['Đánh giá xã hội'], 140) ||
        prev.professionalEval.socialEvaluation,
      fanbase:
        cleanStr(pe['Nền tảng người hâm mộ'], 140) ||
        prev.professionalEval.fanbase,
    },
    valueAnalysis: {
      agency: cleanStr(va['Công ty quản lý'], 120) || prev.valueAnalysis.agency,
      contractStatus: toStrList(va['Trạng thái hợp đồng'], 15),
      investmentProjects: toStrRecord(va['Dự án đầu tư']),
      endorsements: toStrRecord(va['Đại diện quảng cáo']),
    },
    representativeWorks: {
      filmTv: toStrRecord(works['Tác phẩm phim ảnh']),
      music: toStrRecord(works['Tác phẩm âm nhạc']),
      variety: toStrRecord(works['Tác phẩm tạp kỹ']),
      awards: toStrRecord(works['Giải thưởng đạt được']),
    },
    butterflyEffect: {
      erasedList: toStrRecord(bf['Danh sách đã xóa sổ']),
      swappedPositions: toStrRecord(bf['Hoán đổi vị trí']),
    },
    resume: {
      politicalStatus:
        cleanStr(res['Diện mạo chính trị'], 80) || prev.resume.politicalStatus,
      studentWork: toStrRecord(res['Công tác sinh viên']),
      awardHistory: toStrRecord(res['Hồ sơ giải thưởng']),
      certificates: toStrRecord(res['Chứng chỉ']),
      internships: toStrRecord(res['Kinh nghiệm thực tập']),
    },
    outcome: {
      direction: cleanStr(out['Định hướng'], 120) || prev.outcome.direction,
      progress: toStrRecord(out['Tiến triển']),
      finalDestination:
        cleanStr(out['Bến đỗ cuối cùng'], 140) || prev.outcome.finalDestination,
    },
    company: {
      name: cleanStr(comp['Tên doanh nghiệp'], 120) || prev.company.name,
      mainBusiness:
        cleanStr(comp['Nghiệp vụ chính'], 140) || prev.company.mainBusiness,
      companyType:
        cleanStr(comp['Loại hình doanh nghiệp'], 100) ||
        prev.company.companyType,
      leadership:
        cleanStr(comp['Lãnh đạo doanh nghiệp'], 120) || prev.company.leadership,
    },
    work: {
      currentTask:
        cleanStr(work['Nhiệm vụ hiện tại'], 180) || prev.work.currentTask,
      promotionProgress: cleanStr(work['Tiến độ thăng tiến'], 140),
      contractStatus:
        cleanStr(work['Trạng thái hợp đồng'], 100) || prev.work.contractStatus,
      tenureYears: Number(
        Math.max(0, toNum(work['Thâm niên làm việc'], prev.work.tenureYears)).toFixed(1),
      ),
      equity: cleanStr(work['Cổ phần nắm giữ'], 100) || prev.work.equity,
      rankBasis: cleanStr(work['Căn cứ cấp bậc'], 140),
      rankSystem: toStrRecord(work['Hệ thống cấp bậc']),
      shiftSchedule: toStrRecord(work['Lịch trực']),
    },
    workEvaluation: {
      internalEval:
        cleanStr(we['Đánh giá nội bộ'], 140) || prev.workEvaluation.internalEval,
      professionalSkill:
        cleanStr(we['Năng lực chuyên môn'], 140) ||
        prev.workEvaluation.professionalSkill,
      industryInfluence:
        cleanStr(we['Ảnh hưởng trong ngành'], 140) ||
        prev.workEvaluation.industryInfluence,
      socialEval:
        cleanStr(we['Đánh giá xã hội'], 140) || prev.workEvaluation.socialEval,
    },
    ...(lastPatchAnalysis ? { lastPatchAnalysis } : {}),
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// 5-OP JSONPATCH PARSER & APPLICATOR
// ═══════════════════════════════════════════════════════════════════════════

export function extractDifferentLifeJsonPatchFromText(
  rawText: string,
  options?: { requireClosed?: boolean },
): { ops: ApocalypseJsonPatchOp[]; analysis?: string } {
  try {
    const source = String(rawText || '');
    if (!/<(?:UpdateVariable|JSONPatch)\b/i.test(source)) {
      return { ops: [] };
    }
    if (options?.requireClosed) {
      const hasClosed =
        /<\/UpdateVariable\s*>/i.test(source) || /<\/JSONPatch\s*>/i.test(source);
      if (!hasClosed) return { ops: [] };
    }

    const repaired = repairApocalypseUpdateVariableText(source);
    const analysisMatch = /<Analysis\b[^>]*>([\s\S]*?)<\/Analysis\s*>/i.exec(
      repaired,
    );
    const analysis = analysisMatch?.[1]
      ? cleanStr(analysisMatch[1], 240)
      : undefined;

    const ops: ApocalypseJsonPatchOp[] = [];
    const patchRe = /<JSONPatch\b[^>]*>([\s\S]*?)<\/JSONPatch\s*>/gi;
    let m: RegExpExecArray | null;
    while ((m = patchRe.exec(repaired)) !== null) {
      const cleaned = (m[1] || '')
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/i, '')
        .replace(/,\s*([}\]])/g, '$1')
        .trim();
      if (!cleaned) continue;
      try {
        const parsed = JSON.parse(cleaned);
        if (Array.isArray(parsed)) {
          for (const item of parsed) {
            if (!item || typeof item !== 'object') continue;
            const o = item as Record<string, unknown>;
            const op = String(o.op ?? '').trim().toLowerCase();
            const path = String(o.path ?? '').trim();
            if (!VALID_OPS.has(op) || !path) continue;
            ops.push({
              op: op as ApocalypseJsonPatchOpType,
              path: path.startsWith('/') ? path : `/${path}`,
              ...('value' in o ? { value: o.value } : {}),
            });
          }
        }
      } catch {
        // Try extracting outermost [...]
        const first = cleaned.indexOf('[');
        const last = cleaned.lastIndexOf(']');
        if (first >= 0 && last > first) {
          try {
            const arr = JSON.parse(cleaned.slice(first, last + 1));
            if (Array.isArray(arr)) {
              for (const item of arr) {
                if (!item || typeof item !== 'object') continue;
                const o = item as Record<string, unknown>;
                const op = String(o.op ?? '').trim().toLowerCase();
                const path = String(o.path ?? '').trim();
                if (!VALID_OPS.has(op) || !path) continue;
                ops.push({
                  op: op as ApocalypseJsonPatchOpType,
                  path: path.startsWith('/') ? path : `/${path}`,
                  ...('value' in o ? { value: o.value } : {}),
                });
              }
            }
          } catch {
            // ignore malformed block
          }
        }
      }
    }
    return { ops, analysis };
  } catch {
    return { ops: [] };
  }
}

export function isDifferentLifeJsonPatchOps(
  ops: ApocalypseJsonPatchOp[],
): boolean {
  if (!Array.isArray(ops) || !ops.length) return false;
  return ops.some((op) => {
    const seg = String(op?.path || '').replace(/^\/+/, '').split('/')[0];
    return DIFFERENT_LIFE_PATH_ROOTS.has(seg);
  });
}

const DANGEROUS_DL_PATCH_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function applySingleOp(root: JsonTree, op: ApocalypseJsonPatchOp): void {
  const segments = String(op?.path || '')
    .replace(/^\/+/, '')
    .split('/')
    .map((s) => s.replace(/~1/g, '/').replace(/~0/g, '~'))
    .filter(Boolean);
  if (!segments.length || segments[0] === '$meta') return;
  if (segments.some((s) => DANGEROUS_DL_PATCH_KEYS.has(s))) return;

  let cursor: unknown = root;
  for (let i = 0; i < segments.length - 1; i += 1) {
    const seg = segments[i];
    if (Array.isArray(cursor)) {
      const idx = Number(seg);
      if (!Number.isInteger(idx) || idx < 0 || idx >= cursor.length) return;
      cursor = cursor[idx];
    } else if (cursor && typeof cursor === 'object') {
      const obj = cursor as JsonTree;
      if (
        obj[seg] === null ||
        obj[seg] === undefined ||
        typeof obj[seg] !== 'object'
      ) {
        if (op.op === 'remove') return;
        obj[seg] = {};
      }
      cursor = obj[seg];
    } else {
      return;
    }
  }

  const last = segments[segments.length - 1];
  if (!cursor || typeof cursor !== 'object') return;

  if (Array.isArray(cursor)) {
    if (op.op === 'remove') {
      const idx = Number(last);
      if (Number.isInteger(idx) && idx >= 0 && idx < cursor.length) {
        cursor.splice(idx, 1);
      }
      return;
    }
    if (op.op === 'insert' || op.op === 'add') {
      if (last === '-' || last === String(cursor.length)) {
        cursor.push(op.value);
      } else {
        const idx = Number(last);
        if (Number.isInteger(idx) && idx >= 0 && idx <= cursor.length) {
          cursor.splice(idx, 0, op.value);
        } else {
          cursor.push(op.value);
        }
      }
      return;
    }
    if (op.op === 'replace') {
      const idx = Number(last);
      if (Number.isInteger(idx) && idx >= 0 && idx < cursor.length) {
        cursor[idx] = op.value;
      } else {
        cursor.push(op.value);
      }
      return;
    }
    if (op.op === 'delta') {
      const idx = Number(last);
      if (Number.isInteger(idx) && idx >= 0 && idx < cursor.length) {
        cursor[idx] = toNum(cursor[idx], 0) + toNum(op.value, 0);
      }
    }
    return;
  }

  const target = cursor as JsonTree;
  switch (op.op) {
    case 'replace':
      target[last] = op.value;
      break;
    case 'insert':
    case 'add':
      if (Array.isArray(target[last])) {
        (target[last] as unknown[]).push(op.value);
      } else {
        target[last] = op.value;
      }
      break;
    case 'delta': {
      const prevVal = toNum(target[last], 0);
      const deltaVal = toNum(op.value, 0);
      const sum = prevVal + deltaVal;
      target[last] =
        Number.isInteger(prevVal) && Number.isInteger(deltaVal)
          ? Math.round(sum)
          : Number(sum.toFixed(2));
      break;
    }
    case 'remove':
      delete target[last];
      break;
  }
}

export function applyDifferentLifeJsonPatch(
  prev: MvuDifferentLifeMeta,
  ops: ApocalypseJsonPatchOp[],
  analysis?: string,
): MvuDifferentLifeMeta {
  try {
    const tree = metaToCanonicalTree(prev);
    for (const op of Array.isArray(ops) ? ops : []) {
      try {
        applySingleOp(tree, op);
      } catch {
        // Safely skip malformed individual patch op
      }
    }
    return canonicalTreeToMeta(tree, prev, analysis);
  } catch {
    return prev;
  }
}

export function formatDifferentLifeMoney(amount: number): string {
  const n = Math.round(Number.isFinite(amount) ? amount : 0);
  return `${n.toLocaleString('vi-VN')} ¥`;
}

export function syncDifferentLifeSnapshotFromMeta(
  meta: MvuDifferentLifeMeta,
  previousMvu?: MvuSnapshot | null,
  mcName?: string,
): MvuSnapshot {
  const effectiveName = meta.protagonist.fullName || mcName || 'Nhân vật chính';
  const stageBadge = `${meta.world.lifeStage} · ${meta.world.termProgress}`;

  return {
    ...(previousMvu || {}),
    destiny: {
      ...(previousMvu?.destiny || {}),
      name: effectiveName,
      realm: stageBadge,
      title: meta.narrative.title || `${meta.world.lifeStage} · ${meta.protagonist.occupation}`,
      aptitude:
        meta.world.lifeStage === 'Cấp ba'
          ? `Học lực ${meta.academics.highSchool.academicPoints}`
          : meta.world.lifeStage === 'Đại học'
            ? `GPA ${meta.academics.cumulativeGpa.toFixed(2)} · ${meta.academics.earnedCredits} TC`
            : meta.protagonist.occupation,
      fortune: formatDifferentLifeMoney(meta.finance.cash),
      faction: meta.protagonist.studentStatus || meta.company.name,
      location: meta.world.currentLocation,
      bodyStatus: `${meta.protagonist.bodyStatus} · ${meta.protagonist.mentalStatus}`,
    },
    vitals: {
      ...(previousMvu?.vitals || {}),
      condition: `${meta.protagonist.bodyStatus} · ${meta.protagonist.mentalStatus}`,
      currency: formatDifferentLifeMoney(meta.finance.cash),
    },
    techniques: previousMvu?.techniques || [],
    inventory: previousMvu?.inventory || [],
    relations: previousMvu?.relations || [],
    objectives: previousMvu?.objectives || [],
    rumors: previousMvu?.rumors || [],
    differentLife: meta,
  };
}

export function createInitialDifferentLifeMvuSnapshot(
  profile?: DifferentLifeProfile | null,
  mcName?: string,
): MvuSnapshot {
  const meta = createDefaultDifferentLifeMeta(profile, mcName);
  return syncDifferentLifeSnapshotFromMeta(meta, null, mcName);
}

export function sanitizeMvuDifferentLifeMeta(
  raw: unknown,
): MvuDifferentLifeMeta | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const r = raw as Partial<MvuDifferentLifeMeta>;
  if (!r.world || !r.protagonist) return undefined;
  const base = createDefaultDifferentLifeMeta();
  const merged: MvuDifferentLifeMeta = {
    ...base,
    ...r,
    narrative: { ...base.narrative, ...(r.narrative || {}) },
    world: { ...base.world, ...(r.world || {}) },
    plot: { ...base.plot, ...(r.plot || {}) },
    direction: { ...base.direction, ...(r.direction || {}) },
    protagonist: { ...base.protagonist, ...(r.protagonist || {}) },
    academics: {
      ...base.academics,
      ...(r.academics || {}),
      highSchool: {
        ...base.academics.highSchool,
        ...(r.academics?.highSchool || {}),
      },
      postgrad: {
        ...base.academics.postgrad,
        ...(r.academics?.postgrad || {}),
      },
    },
    finance: { ...base.finance, ...(r.finance || {}) },
    network: { ...base.network, ...(r.network || {}) },
    professionalEval: {
      ...base.professionalEval,
      ...(r.professionalEval || {}),
    },
    valueAnalysis: { ...base.valueAnalysis, ...(r.valueAnalysis || {}) },
    representativeWorks: {
      ...base.representativeWorks,
      ...(r.representativeWorks || {}),
    },
    butterflyEffect: { ...base.butterflyEffect, ...(r.butterflyEffect || {}) },
    resume: { ...base.resume, ...(r.resume || {}) },
    outcome: { ...base.outcome, ...(r.outcome || {}) },
    company: { ...base.company, ...(r.company || {}) },
    work: { ...base.work, ...(r.work || {}) },
    workEvaluation: { ...base.workEvaluation, ...(r.workEvaluation || {}) },
  };
  const tree = metaToCanonicalTree(merged);
  return canonicalTreeToMeta(tree, base, cleanStr(r.lastPatchAnalysis, 240) || undefined);
}

export function mergeMvuDifferentLifeMeta(
  prev?: MvuDifferentLifeMeta,
  incoming?: MvuDifferentLifeMeta,
): MvuDifferentLifeMeta | undefined {
  if (!prev && !incoming) return undefined;
  if (!prev) return incoming;
  if (!incoming) return prev;
  return incoming;
}

export function buildDifferentLifeMvuPromptDirective(options: {
  mcName: string;
  previousMvu?: MvuSnapshot | null;
  profile?: DifferentLifeProfile | null;
  storyAuditBlock?: string;
}): string {
  const { mcName, previousMvu, profile, storyAuditBlock } = options;
  const meta =
    previousMvu?.differentLife ||
    createDefaultDifferentLifeMeta(profile, mcName);
  const compactTree = metaToCanonicalTree(meta);

  return [
    '<mvu_system_protocol>',
    'BẮT BUỘC — GIAO THỨC CẬP NHẬT CỔNG THÔNG TIN HỌC ĐƯỜNG & CUỘC ĐỜI v1.4 (<UpdateVariable> + 5-OP <JSONPatch>):',
    '1. Cuối mỗi lượt phản hồi (SAU chính văn và TRƯỚC `<lk_choices>`), BẮT BUỘC xuất ĐÚNG 1 khối `<UpdateVariable>` theo mẫu:',
    '<UpdateVariable><Analysis>Tóm tắt thay đổi vòng này ≤100 ký tự, 1 dòng, không ngoặc góc</Analysis><JSONPatch>[{"op":"replace","path":"/Thế giới/Thời gian hiện tại","value":"Ngày 1 Tháng 9 Năm 2024 11:30"},{"op":"delta","path":"/Tài chính/Tiền bạc","value":-35},{"op":"insert","path":"/Nhân mạch/Sổ quan hệ/Trần Minh","value":"Bạn cùng phòng · Tính cách cởi mở"},{"op":"replace","path":"/Nhân mạch/Điểm quan hệ/Trần Minh","value":25}]</JSONPatch></UpdateVariable>',
    '2. Chỉ sử dụng 5 op viết thường: `replace`, `delta`, `insert`, `add`, `remove`. Đường dẫn phân tách bằng `/`. Hệ thống tự động tính lại `Tuổi` theo `Ngày sinh` và `Thời gian hiện tại`.',
    '3. Kiểm tra đầy đủ các phân mục có biến động: `Tự sự`, `Thế giới` (`Giai đoạn cuộc đời`, `Thời gian hiện tại`, `Địa điểm hiện tại`, `Tiến độ học kỳ`, các mảng Tin tức), `Nhân vật chính` (Cơ thể/Tâm lý/Trang phục/Lương/Tài sản/Nợ), `Học tập` (Thời khóa biểu `Môn học học kỳ này`, GPA/Tín chỉ, hoặc `Cấp ba/Điểm học lực` & `Điểm các môn`, hoặc `Nghiên cứu sinh`), `Tài chính` (`Tiền bạc`, `Khoản thu chi`, `Tài sản cố định`), `Nhân mạch` (`Sổ quan hệ`, `Điểm quan hệ` -100~100, `Người yêu`, `Độ nóng mập mờ`, `Hồ sơ ngôi sao`), `Lý lịch`, `Đầu ra`, `Công ty`, `Công việc` (`Lịch trực`, `Hệ thống cấp bậc`), `Cốt truyện/Sổ ghi nhớ` và `Định hướng` (`Library`/`Ban`).',
    '4. Thẻ giao diện đắm chìm `<fate_ui>`: Khi có tin nhắn điện thoại/WeChat/QQ, bài đăng Moments/Weibo/Forum, Hot Search, bảng điểm, thời khóa biểu, hợp đồng hay thông báo chính thức, hãy chèn trực tiếp trong chính văn theo cú pháp `<fate_ui>:::loại\n[Tiêu đề|Giá trị]\n{Dòng|Nội dung}\n:::</fate_ui>` (ví dụ `:::sms`, `:::wechat`, `:::qq`, `:::moments`, `:::weibo`, `:::forum`, `:::trending`, `:::schedule`, `:::grade`, `:::document`, `:::medical`, `:::contract`, `:::notification`). Tuyệt đối không đặt `<fate_ui>` trong phần suy nghĩ.',
    '5. TRẠNG THÁI BIẾN SỐ HIỆN TẠI (chỉ patch những mục thay đổi trong lượt này):',
    JSON.stringify(compactTree),
    ...(storyAuditBlock ? [storyAuditBlock] : []),
    '</mvu_system_protocol>',
  ].join('\n\n');
}
