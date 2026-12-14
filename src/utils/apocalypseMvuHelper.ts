import type {
  ApocalypseCharacterProfile,
  ApocalypseSubMode,
  MvuApocalypseAbilityItem,
  MvuApocalypseBase,
  MvuApocalypseCrystalCores,
  MvuApocalypseDisaster,
  MvuApocalypseEvolutionTier,
  MvuApocalypseMember,
  MvuApocalypseMeta,
  MvuApocalypseSpaceStorage,
  MvuApocalypseSupplies,
  MvuApocalypseVehicle,
  MvuFrozenCharacter,
  MvuFrozenExplorationRecord,
  MvuFrozenForce,
  MvuFrozenGlobalState,
  MvuFrozenHaremMember,
  MvuFrozenShelter,
  MvuFrozenShelterDemographics,
  MvuFrozenSupplies,
  MvuFrozenSupplyCategoryKey,
  MvuFrozenSupplyItem,
  MvuSnapshot,
} from '../types/ark';
import {
  APOCALYPSE_FAMILY_TIERS,
  APOCALYPSE_GOLDEN_FINGERS,
} from '../data/apocalypseBuiltInLorebook';

// ═══════════════════════════════════════════════════════════════════════════
// BĂNG PHONG TOÀN CẦU v3.1.3 — 5-OP JSONPATCH ENGINE & MVU HELPER
// ═══════════════════════════════════════════════════════════════════════════

export const FROZEN_SUPPLY_CATEGORIES: MvuFrozenSupplyCategoryKey[] = [
  'Thức Ăn Và Nước',
  'Thuốc Y Tế',
  'Nhiên Liệu Năng Lượng',
  'Vật Liệu Xây Dựng',
  'Vũ Khí Đạn Dược',
  'Công Cụ Linh Kiện',
  'Giáp Và Quần Áo',
  'Tạp Vật Khác',
];

export const FROZEN_TECH_KEYS = [
  'Hệ Thống Sưởi Ấm',
  'Trồng Trọt Nhà Kính',
  'Hệ Thống Lọc Nước',
  'Dây Chuyền Sản Xuất',
  'Trạm Y Tế',
] as const;

export type ApocalypseJsonPatchOpType =
  | 'replace'
  | 'delta'
  | 'insert'
  | 'add'
  | 'remove';

export interface ApocalypseJsonPatchOp {
  op: ApocalypseJsonPatchOpType;
  path: string;
  value?: unknown;
}

const VALID_APOCALYPSE_OPS = new Set<string>([
  'replace',
  'delta',
  'insert',
  'add',
  'remove',
]);

const APOCALYPSE_PATH_ROOTS = new Set<string>([
  'Thế Giới',
  'Người Chơi',
  'Khu Tị Nạn',
  'Vật Tư',
  'Thế Lực',
  'Nhân Vật',
  'Hậu Cung',
  'Sự Kiện',
  'Ghi Chép Khám Phá',
  '$meta',
]);

const VALID_EVOLUTION_TIERS: MvuApocalypseEvolutionTier[] = [
  'Người thường',
  'Cấp 1',
  'Cấp 2',
  'Cấp 3',
  'Cấp 4',
  'Cấp 5',
  'Cấp 6',
  'Cấp 7',
];

const cleanStr = (v: unknown, maxLen = 280): string => {
  if (typeof v === 'number' && Number.isFinite(v)) return String(v);
  if (typeof v !== 'string') return '';
  return v.replace(/\s+/g, ' ').trim().slice(0, maxLen);
};

const clampNum = (v: unknown, min: number, max: number, fallback: number): number => {
  const n = typeof v === 'number' ? v : Number(String(v ?? '').replace(/[^\d.-]/g, ''));
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
};

const toNum = (v: unknown, fallback = 0): number => {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  const n = Number(String(v ?? '').replace(/[^\d.-]/g, ''));
  return Number.isFinite(n) ? n : fallback;
};

const toBool = (v: unknown, fallback = false): boolean => {
  if (typeof v === 'boolean') return v;
  if (typeof v === 'string') {
    const s = v.trim().toLowerCase();
    if (['true', '1', 'có', 'đúng', 'yes', 'đang'].includes(s)) return true;
    if (['false', '0', 'không', 'sai', 'no'].includes(s)) return false;
  }
  return fallback;
};

const toStringList = (v: unknown, maxItems = 40, maxLen = 260): string[] => {
  if (Array.isArray(v)) {
    return v.map((x) => cleanStr(x, maxLen)).filter(Boolean).slice(0, maxItems);
  }
  if (typeof v === 'string' && v.trim()) {
    return v
      .split(/\n|[;•]|,(?=\s*[^\d])/)
      .map((s) => cleanStr(s, maxLen))
      .filter(Boolean)
      .slice(0, maxItems);
  }
  return [];
};

const isTemplateKey = (key: string): boolean => {
  const k = key.trim().toLowerCase();
  return !k || k === '(mẫu)' || k === 'mẫu' || k === '$meta' || k === 'template';
};

export function createEmptyShelterDemographics(): MvuFrozenShelterDemographics {
  return {
    professions: {
      'Công Nhân Kỹ Thuật': 0,
      'Nhân Viên Hành Chính': 0,
      'Trí Thức Cấp Cao': 0,
      'An Ninh': 0,
      'Lao Động Phổ Thông': 0,
      'Già Yếu Bệnh Tật': 0,
    },
    gender: {
      'Nam Giới': 0,
      'Nữ Giới': 0,
    },
    ageMale: {
      'Dưới 20 Tuổi': 0,
      '21-40 Tuổi': 0,
      '41-60 Tuổi': 0,
      'Trên 60 Tuổi': 0,
    },
    ageFemale: {
      'Dưới 20 Tuổi': 0,
      '21-40 Tuổi': 0,
      '41-60 Tuổi': 0,
      'Trên 60 Tuổi': 0,
    },
    femaleStatus: {
      'Còn Trinh': 0,
      'Mất Trinh': 0,
      'Kỳ Kinh Nguyệt': 0,
      'Mang Thai': 0,
    },
    prisoners: {
      'Nam Giới': 0,
      'Nữ Giới': 0,
    },
    specialStats: {
      'Còn Trinh Dưới 20 Tuổi': 0,
      'Còn Trinh 21-40 Tuổi': 0,
    },
  };
}

export function createEmptyShelter(name: string, location = ''): MvuFrozenShelter {
  return {
    name,
    location,
    level: 'Cỡ Nhỏ',
    affiliation: 'Sở Hữu Riêng',
    established: false,
    indoorTemp: '18°C',
    securityLevel: 1,
    defense: 10,
    capacity: 10,
    population: 1,
    resources: {},
    members: {},
    tech: {
      'Hệ Thống Sưởi Ấm': { level: 1, status: 'Đang Hoạt Động' },
      'Trồng Trọt Nhà Kính': { level: 0, status: 'Chưa Xây Dựng' },
      'Hệ Thống Lọc Nước': { level: 1, status: 'Đang Hoạt Động' },
      'Dây Chuyền Sản Xuất': { level: 0, status: 'Chưa Xây Dựng' },
      'Trạm Y Tế': { level: 0, status: 'Chưa Xây Dựng' },
    },
    rules: [],
    punishments: [],
    demographics: createEmptyShelterDemographics(),
  };
}

export function createEmptySupplies(): MvuFrozenSupplies {
  return {
    inShelter: {
      'Thức Ăn Và Nước': {},
      'Thuốc Y Tế': {},
      'Nhiên Liệu Năng Lượng': {},
      'Vật Liệu Xây Dựng': {},
      'Vũ Khí Đạn Dược': {},
      'Công Cụ Linh Kiện': {},
      'Giáp Và Quần Áo': {},
      'Tạp Vật Khác': {},
    },
    externalStorage: [],
    scavengeableOutside: [],
  };
}

export function createDefaultFrozenGlobalState(
  profile?: ApocalypseCharacterProfile | null,
  mcName?: string,
): MvuFrozenGlobalState {
  const effectiveName = cleanStr(profile?.name || mcName, 80) || 'Lâm Thần';
  const tierMeta = profile
    ? APOCALYPSE_FAMILY_TIERS.find((t) => t.id === profile.familyTier)
    : undefined;
  const familyStr = profile
    ? `[${tierMeta?.label || 'Trung Lưu'}] ${profile.familyLabel}`
    : 'Chờ Thiết Lập';
  const effectiveGF =
    profile?.familyTier === 'top'
      ? 'Không'
      : profile?.goldenFinger || 'Không gian chứa đồ';
  const gfMeta = APOCALYPSE_GOLDEN_FINGERS.find((g) => g.id === effectiveGF);
  const shelterName =
    cleanStr(profile?.shelterCustom, 120) ||
    cleanStr(profile?.shelterDefault, 120) ||
    'Nơi Ẩn Náu Khởi Đầu';

  const shelters: Record<string, MvuFrozenShelter> = {};
  if (profile) {
    const baseShelter = createEmptyShelter(shelterName, shelterName);
    baseShelter.established = profile.entryId === 0;
    baseShelter.affiliation =
      profile.entryId === 2
        ? 'Chính Phủ · Hỏa Chủng'
        : profile.entryId === 3 || profile.entryId === 4
          ? 'Chuyến Tàu Tuyết Quốc'
          : profile.entryId === 1
            ? 'Cứ Điểm Nhỏ'
            : 'Sở Hữu Riêng';
    baseShelter.level =
      profile.familyTier === 'top'
        ? 'Kiên Cố · Cấp Cơ Mật'
        : profile.familyTier === 'wealthy'
          ? 'Cỡ Vừa'
          : 'Cỡ Nhỏ';
    baseShelter.capacity =
      profile.familyTier === 'top'
        ? 60
        : profile.familyTier === 'wealthy'
          ? 25
          : profile.familyTier === 'middle'
            ? 10
            : 4;
    baseShelter.population = 1;
    if (profile.gender === 'Nữ') {
      baseShelter.demographics.gender['Nữ Giới'] = 1;
    } else {
      baseShelter.demographics.gender['Nam Giới'] = 1;
    }
    shelters[shelterName] = baseShelter;
  }

  return {
    version: '3.1.3',
    world: {
      year: 2026,
      month: 3,
      day: 1,
      timeText: 'Ngày 1 Tháng 3 Năm 2026 08:00',
      location: shelterName,
      weather: 'Âm u · Gió lạnh bất thường',
      temperature: '4°C',
      feelsLike: '0°C',
      disasterStage: 'Thời Kỳ Cảnh Báo',
      disasterCountdown: 'Còn Lại 30 Ngày',
      latestNews:
        'Cơ quan khí tượng quốc tế cảnh báo xoáy cực dị thường lan rộng toàn cầu.',
      newsList: [
        'Cơ quan khí tượng quốc tế cảnh báo xoáy cực dị thường lan rộng toàn cầu.',
      ],
      snowDepthMeters: 0,
      blizzardCount: 0,
      worldEvents: {},
    },
    player: {
      profile: {
        name: effectiveName,
        gender: profile?.gender || 'Nam',
        age: String(profile?.age || 25),
        occupation: profile?.occupation || 'Nhân viên văn phòng',
        height: '',
        weight: '',
        background: profile?.gapNote || '',
        familyBackground: familyStr,
        entryMode: profile ? profile.entryName : 'Sinh tồn độc lập',
      },
      goldenFinger: {
        name: effectiveGF,
        level: effectiveGF === 'Không' ? 0 : 1,
        exp: 0,
        nextLevelExp: 100,
        details: gfMeta?.lv1Spec || 'Chưa kích hoạt',
      },
      stamina: 98,
      dominance: 0,
      currency: '0 Tinh Hạch · 0 Vàng',
      personalAssets:
        profile?.familyTier === 'top'
          ? [
              'Biệt thự / Căn cứ tư nhân kiên cố',
              'Xe địa hình bọc thép',
              'Quỹ dự trữ kim loại quý',
            ]
          : profile?.familyTier === 'wealthy'
            ? ['Căn hộ cao cấp / Biệt thự gia đình', 'Xe SUV 2 cầu']
            : profile?.familyTier === 'middle'
              ? ['Căn hộ chung cư', 'Phương tiện di chuyển phổ thông']
              : profile?.familyTier === 'bottom'
                ? ['Phòng trọ / Nơi trú tạm']
                : [],
    },
    shelters,
    supplies: createEmptySupplies(),
    forces: {},
    characters: {},
    harem: {},
    events: {
      worldEvents: {},
      storyLog: [
        'Ngày 01/03/2026 · Thời Kỳ Cảnh Báo bắt đầu (còn 30 ngày trước khi Băng Phong Toàn Cầu giáng xuống).',
      ],
      currentActivities: ['Theo dõi cảnh báo thời tiết & chuẩn bị vật tư'],
      explorationLog: [],
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// CANONICAL VIETNAMESE TREE <-> MvuFrozenGlobalState CONVERTERS
// ═══════════════════════════════════════════════════════════════════════════

type JsonTree = Record<string, unknown>;

function shelterToCanonicalTree(s: MvuFrozenShelter): JsonTree {
  return {
    'Tên Gọi': s.name,
    'Vị Trí': s.location || null,
    'Cấp Độ': s.level,
    'Trực Thuộc': s.affiliation,
    'Đã Thành Lập': s.established,
    'Nhiệt Độ Bên Trong': s.indoorTemp || null,
    'Cấp Độ An Toàn': s.securityLevel,
    'Phòng Thủ': s.defense,
    'Sức Chứa': s.capacity,
    'Dân Số': s.population,
    'Tài Nguyên': { ...s.resources },
    'Thành Viên': { ...s.members },
    'Công Nghệ': {
      'Hệ Thống Sưởi Ấm': {
        'Cấp Độ': s.tech['Hệ Thống Sưởi Ấm'].level,
        'Trạng Thái': s.tech['Hệ Thống Sưởi Ấm'].status,
      },
      'Trồng Trọt Nhà Kính': {
        'Cấp Độ': s.tech['Trồng Trọt Nhà Kính'].level,
        'Trạng Thái': s.tech['Trồng Trọt Nhà Kính'].status,
      },
      'Hệ Thống Lọc Nước': {
        'Cấp Độ': s.tech['Hệ Thống Lọc Nước'].level,
        'Trạng Thái': s.tech['Hệ Thống Lọc Nước'].status,
      },
      'Dây Chuyền Sản Xuất': {
        'Cấp Độ': s.tech['Dây Chuyền Sản Xuất'].level,
        'Trạng Thái': s.tech['Dây Chuyền Sản Xuất'].status,
      },
      'Trạm Y Tế': {
        'Cấp Độ': s.tech['Trạm Y Tế'].level,
        'Trạng Thái': s.tech['Trạm Y Tế'].status,
      },
    },
    'Quy Tắc': {
      'Danh Sách Quy Tắc': [...s.rules],
      'Danh Sách Trừng Phạt': [...s.punishments],
    },
    'Thống Kê Thần Dân': {
      'Nghề Nghiệp': { ...s.demographics.professions },
      'Giới Tính': { ...s.demographics.gender },
      'Tuổi': {
        'Nam Giới': { ...s.demographics.ageMale },
        'Nữ Giới': { ...s.demographics.ageFemale },
      },
      'Trạng Thái Nữ Giới': { ...s.demographics.femaleStatus },
      'Tù Nhân': { ...s.demographics.prisoners },
      'Thống Kê Đặc Biệt': { ...s.demographics.specialStats },
    },
  };
}

function frozenStateToCanonicalTree(state: MvuFrozenGlobalState): JsonTree {
  const sheltersTree: JsonTree = {};
  for (const [k, s] of Object.entries(state.shelters || {})) {
    if (isTemplateKey(k)) continue;
    sheltersTree[k] = shelterToCanonicalTree(s);
  }

  const inShelterTree: JsonTree = {};
  for (const cat of FROZEN_SUPPLY_CATEGORIES) {
    const items = state.supplies?.inShelter?.[cat] || {};
    const catObj: JsonTree = {};
    for (const [itemName, item] of Object.entries(items)) {
      if (isTemplateKey(itemName)) continue;
      catObj[itemName] = {
        count: item.count,
        ...(item.unit ? { unit: item.unit } : {}),
        ...(item.note ? { note: item.note } : {}),
      };
    }
    inShelterTree[cat] = catObj;
  }

  const forcesTree: JsonTree = {};
  for (const [k, f] of Object.entries(state.forces || {})) {
    if (isTemplateKey(k)) continue;
    forcesTree[k] = {
      'Loại': f.type,
      'Cấp Độ': f.level,
      'Số Người': f.memberCount,
      'Thực Lực': f.strength,
      'Vị Trí': f.location || null,
      'Mối Quan Hệ': f.relation,
      'Thủ Lĩnh': f.leader || null,
      'Hoạt Động': f.activity || null,
      'Ghi Chú': f.note || null,
    };
  }

  const charsTree: JsonTree = {};
  for (const [k, c] of Object.entries(state.characters || {})) {
    if (isTemplateKey(k)) continue;
    charsTree[k] = {
      'Tên': c.name || k,
      'Giới Tính': c.gender || null,
      'Tuổi': c.age || null,
      'Thân Phận': c.identity || null,
      'Trạng Thái': c.status,
      'Độ Hảo Cảm': c.affinity,
      'Độ Trung Thành': c.loyalty,
      'Nơi Ở': c.residence || null,
      'Đang Đồng Hành': c.accompanying,
      'Suy Nghĩ Hiện Tại': c.currentThought || null,
      'Ghi Chú': c.note || null,
    };
  }

  const haremTree: JsonTree = {};
  for (const [k, h] of Object.entries(state.harem || {})) {
    if (isTemplateKey(k)) continue;
    haremTree[k] = {
      'Tên': h.name || k,
      'Thân Phận': h.identity || null,
      'Mối Quan Hệ': h.relation || null,
      'Trạng Thái': h.status,
      'Độ Hảo Cảm': h.affinity,
      'Độ Trung Thành': h.loyalty,
      'Kỳ Phát Tình': Boolean(h.inHeat),
      'Mang Thai': Boolean(h.pregnant),
      'Còn Trinh': h.virgin ?? true,
      'Kỳ Kinh Nguyệt': Boolean(h.menstruating),
      nsfw_status: h.nsfwStatus || null,
      'Suy Nghĩ Hiện Tại': h.currentThought || null,
      'Ghi Chú': h.note || null,
    };
  }

  const explorationTree: JsonTree = {};
  for (const rec of state.events?.explorationLog || []) {
    if (!rec.location) continue;
    explorationTree[rec.location] = {
      'Trạng Thái': rec.status || 'Đã Khám Phá',
      'Ngày': rec.day || '',
      'Người Sống Sót': rec.survivors || '',
      'Ghi Chú': rec.note || '',
    };
  }

  return {
    'Thế Giới': {
      'Năm': state.world.year ?? 2026,
      'Tháng': state.world.month ?? 3,
      'Ngày': state.world.day ?? 1,
      'Thời Gian': state.world.timeText,
      'Địa Điểm': state.world.location,
      'Thời Tiết': state.world.weather,
      'Nhiệt Độ': state.world.temperature,
      'Nhiệt Độ Cảm Nhận': state.world.feelsLike,
      'Giai Đoạn Thảm Họa': state.world.disasterStage,
      'Bùng Phát Thảm Họa': state.world.disasterCountdown,
      'Tin Tức Mới Nhất': state.world.latestNews || null,
      'Danh Sách Tin Tức': [...state.world.newsList],
      'Độ Dày Lớp Tuyết': state.world.snowDepthMeters,
      'Số Trận Bão Tuyết': state.world.blizzardCount,
      'Sự Kiện Thế Giới': { ...state.world.worldEvents },
    },
    'Người Chơi': {
      'Hồ Sơ': {
        'Họ Tên': state.player.profile.name,
        'Giới Tính': state.player.profile.gender,
        'Tuổi': state.player.profile.age,
        'Nghề Nghiệp': state.player.profile.occupation,
        'Chiều Cao': state.player.profile.height || null,
        'Cân Nặng': state.player.profile.weight || null,
        'Bối Cảnh': state.player.profile.background || null,
        'Gia Cảnh': state.player.profile.familyBackground,
        'Lối Vào Tận Thế': state.player.profile.entryMode || null,
      },
      'Bàn Tay Vàng': {
        'Tên Gọi': state.player.goldenFinger.name,
        'Cấp Độ': state.player.goldenFinger.level,
        'Kinh Nghiệm': state.player.goldenFinger.exp,
        'Kinh Nghiệm Cấp Tiếp Theo': state.player.goldenFinger.nextLevelExp,
        'Chi Tiết': state.player.goldenFinger.details,
      },
      'Trạng Thái': {
        'Tinh Lực': state.player.stamina,
        'Sức Thống Trị': state.player.dominance,
      },
      'Tài Sản Cá Nhân': {
        'Tiền Tệ Trao Đổi': state.player.currency || '0 Tinh Hạch',
        'Tài Sản Sở Hữu': [...(state.player.personalAssets || [])],
      },
    },
    'Khu Tị Nạn': sheltersTree,
    'Vật Tư': {
      'Trong Khu Tị Nạn': inShelterTree,
      'Kho Chứa Bên Ngoài': [...(state.supplies?.externalStorage || [])],
      'Có Thể Thu Thập Bên Ngoài': [
        ...(state.supplies?.scavengeableOutside || []),
      ],
    },
    'Thế Lực': forcesTree,
    'Nhân Vật': charsTree,
    'Hậu Cung': haremTree,
    'Sự Kiện': {
      'Sự Kiện Thế Giới': { ...(state.events?.worldEvents || {}) },
      'Nhật Ký Cốt Truyện': [...(state.events?.storyLog || [])],
      'Hoạt Động Hiện Tại': [...(state.events?.currentActivities || [])],
    },
    'Ghi Chép Khám Phá': explorationTree,
  };
}

function parseShelterFromTree(
  key: string,
  raw: unknown,
  fallback?: MvuFrozenShelter,
): MvuFrozenShelter {
  const base = fallback ? structuredClone(fallback) : createEmptyShelter(key);
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as JsonTree;

  const techRaw = (r['Công Nghệ'] || {}) as JsonTree;
  const nextTech = { ...base.tech };
  for (const techKey of FROZEN_TECH_KEYS) {
    const tr = techRaw[techKey];
    if (tr && typeof tr === 'object') {
      const tro = tr as JsonTree;
      nextTech[techKey] = {
        level: clampNum(
          tro['Cấp Độ'] ?? tro.level,
          0,
          10,
          nextTech[techKey].level,
        ),
        status:
          cleanStr(tro['Trạng Thái'] ?? tro.status, 80) ||
          nextTech[techKey].status,
      };
    }
  }

  const rulesRaw = (r['Quy Tắc'] || {}) as JsonTree;
  const demoRaw = (r['Thống Kê Thần Dân'] || {}) as JsonTree;
  const profRaw = (demoRaw['Nghề Nghiệp'] || {}) as JsonTree;
  const genderRaw = (demoRaw['Giới Tính'] || {}) as JsonTree;
  const ageRaw = (demoRaw['Tuổi'] || {}) as JsonTree;
  const ageMaleRaw = (ageRaw['Nam Giới'] || {}) as JsonTree;
  const ageFemaleRaw = (ageRaw['Nữ Giới'] || {}) as JsonTree;
  const femRaw = (demoRaw['Trạng Thái Nữ Giới'] || {}) as JsonTree;
  const prisRaw = (demoRaw['Tù Nhân'] || {}) as JsonTree;
  const specRaw = (demoRaw['Thống Kê Đặc Biệt'] || {}) as JsonTree;

  const nextDemo: MvuFrozenShelterDemographics = {
    professions: {
      'Công Nhân Kỹ Thuật': Math.max(0, Math.round(toNum(profRaw['Công Nhân Kỹ Thuật'], base.demographics.professions['Công Nhân Kỹ Thuật']))),
      'Nhân Viên Hành Chính': Math.max(0, Math.round(toNum(profRaw['Nhân Viên Hành Chính'], base.demographics.professions['Nhân Viên Hành Chính']))),
      'Trí Thức Cấp Cao': Math.max(0, Math.round(toNum(profRaw['Trí Thức Cấp Cao'], base.demographics.professions['Trí Thức Cấp Cao']))),
      'An Ninh': Math.max(0, Math.round(toNum(profRaw['An Ninh'], base.demographics.professions['An Ninh']))),
      'Lao Động Phổ Thông': Math.max(0, Math.round(toNum(profRaw['Lao Động Phổ Thông'], base.demographics.professions['Lao Động Phổ Thông']))),
      'Già Yếu Bệnh Tật': Math.max(0, Math.round(toNum(profRaw['Già Yếu Bệnh Tật'], base.demographics.professions['Già Yếu Bệnh Tật']))),
    },
    gender: {
      'Nam Giới': Math.max(0, Math.round(toNum(genderRaw['Nam Giới'], base.demographics.gender['Nam Giới']))),
      'Nữ Giới': Math.max(0, Math.round(toNum(genderRaw['Nữ Giới'], base.demographics.gender['Nữ Giới']))),
    },
    ageMale: {
      'Dưới 20 Tuổi': Math.max(0, Math.round(toNum(ageMaleRaw['Dưới 20 Tuổi'], base.demographics.ageMale['Dưới 20 Tuổi']))),
      '21-40 Tuổi': Math.max(0, Math.round(toNum(ageMaleRaw['21-40 Tuổi'], base.demographics.ageMale['21-40 Tuổi']))),
      '41-60 Tuổi': Math.max(0, Math.round(toNum(ageMaleRaw['41-60 Tuổi'], base.demographics.ageMale['41-60 Tuổi']))),
      'Trên 60 Tuổi': Math.max(0, Math.round(toNum(ageMaleRaw['Trên 60 Tuổi'], base.demographics.ageMale['Trên 60 Tuổi']))),
    },
    ageFemale: {
      'Dưới 20 Tuổi': Math.max(0, Math.round(toNum(ageFemaleRaw['Dưới 20 Tuổi'], base.demographics.ageFemale['Dưới 20 Tuổi']))),
      '21-40 Tuổi': Math.max(0, Math.round(toNum(ageFemaleRaw['21-40 Tuổi'], base.demographics.ageFemale['21-40 Tuổi']))),
      '41-60 Tuổi': Math.max(0, Math.round(toNum(ageFemaleRaw['41-60 Tuổi'], base.demographics.ageFemale['41-60 Tuổi']))),
      'Trên 60 Tuổi': Math.max(0, Math.round(toNum(ageFemaleRaw['Trên 60 Tuổi'], base.demographics.ageFemale['Trên 60 Tuổi']))),
    },
    femaleStatus: {
      'Còn Trinh': Math.max(0, Math.round(toNum(femRaw['Còn Trinh'], base.demographics.femaleStatus['Còn Trinh']))),
      'Mất Trinh': Math.max(0, Math.round(toNum(femRaw['Mất Trinh'], base.demographics.femaleStatus['Mất Trinh']))),
      'Kỳ Kinh Nguyệt': Math.max(0, Math.round(toNum(femRaw['Kỳ Kinh Nguyệt'], base.demographics.femaleStatus['Kỳ Kinh Nguyệt']))),
      'Mang Thai': Math.max(0, Math.round(toNum(femRaw['Mang Thai'], base.demographics.femaleStatus['Mang Thai']))),
    },
    prisoners: {
      'Nam Giới': Math.max(0, Math.round(toNum(prisRaw['Nam Giới'], base.demographics.prisoners['Nam Giới']))),
      'Nữ Giới': Math.max(0, Math.round(toNum(prisRaw['Nữ Giới'], base.demographics.prisoners['Nữ Giới']))),
    },
    specialStats: {
      'Còn Trinh Dưới 20 Tuổi': Math.max(0, Math.round(toNum(specRaw['Còn Trinh Dưới 20 Tuổi'], base.demographics.specialStats['Còn Trinh Dưới 20 Tuổi']))),
      'Còn Trinh 21-40 Tuổi': Math.max(0, Math.round(toNum(specRaw['Còn Trinh 21-40 Tuổi'], base.demographics.specialStats['Còn Trinh 21-40 Tuổi']))),
    },
  };

  const resourcesObj: Record<string, string | number> = {};
  if (r['Tài Nguyên'] && typeof r['Tài Nguyên'] === 'object') {
    for (const [rk, rv] of Object.entries(r['Tài Nguyên'] as JsonTree)) {
      if (isTemplateKey(rk)) continue;
      if (typeof rv === 'number' && Number.isFinite(rv)) {
        resourcesObj[rk] = rv;
      } else {
        const s = cleanStr(rv, 120);
        if (s) resourcesObj[rk] = s;
      }
    }
  }

  const membersObj: Record<string, string> = {};
  if (r['Thành Viên'] && typeof r['Thành Viên'] === 'object') {
    for (const [mk, mv] of Object.entries(r['Thành Viên'] as JsonTree)) {
      if (isTemplateKey(mk)) continue;
      const s =
        typeof mv === 'object' && mv !== null
          ? cleanStr(JSON.stringify(mv), 160)
          : cleanStr(mv, 160);
      membersObj[mk] = s || 'Thành viên';
    }
  }

  return {
    name: cleanStr(r['Tên Gọi'], 120) || key,
    location: cleanStr(r['Vị Trí'], 160) || base.location,
    level: cleanStr(r['Cấp Độ'], 80) || base.level,
    affiliation: cleanStr(r['Trực Thuộc'], 80) || base.affiliation,
    established: toBool(r['Đã Thành Lập'], base.established),
    indoorTemp: cleanStr(r['Nhiệt Độ Bên Trong'], 40) || base.indoorTemp,
    securityLevel: Math.max(0, Math.round(toNum(r['Cấp Độ An Toàn'], base.securityLevel))),
    defense: Math.max(0, Math.round(toNum(r['Phòng Thủ'], base.defense))),
    capacity: Math.max(0, Math.round(toNum(r['Sức Chứa'], base.capacity))),
    population: Math.max(0, Math.round(toNum(r['Dân Số'], base.population))),
    resources: resourcesObj,
    members: membersObj,
    tech: nextTech,
    rules: toStringList(rulesRaw['Danh Sách Quy Tắc'], 30, 200),
    punishments: toStringList(rulesRaw['Danh Sách Trừng Phạt'], 30, 200),
    demographics: nextDemo,
  };
}

function canonicalTreeToFrozenState(
  tree: JsonTree,
  prev: MvuFrozenGlobalState,
  lastPatchAnalysis?: string,
): MvuFrozenGlobalState {
  const wRaw = (tree['Thế Giới'] || {}) as JsonTree;
  const pRaw = (tree['Người Chơi'] || {}) as JsonTree;
  const pProf = (pRaw['Hồ Sơ'] || {}) as JsonTree;
  const pGF = (pRaw['Bàn Tay Vàng'] || {}) as JsonTree;
  const pStat = (pRaw['Trạng Thái'] || {}) as JsonTree;
  const pAssets = (pRaw['Tài Sản Cá Nhân'] || {}) as JsonTree;

  const worldEventsObj: Record<string, string> = {};
  const rawWE = (wRaw['Sự Kiện Thế Giới'] || {}) as JsonTree;
  for (const [k, v] of Object.entries(rawWE)) {
    if (isTemplateKey(k)) continue;
    const s = cleanStr(typeof v === 'object' && v !== null ? JSON.stringify(v) : v, 260);
    if (s) worldEventsObj[k] = s;
  }

  const sheltersOut: Record<string, MvuFrozenShelter> = {};
  const rawShelters = (tree['Khu Tị Nạn'] || {}) as JsonTree;
  for (const [k, v] of Object.entries(rawShelters)) {
    if (isTemplateKey(k)) continue;
    sheltersOut[k] = parseShelterFromTree(k, v, prev.shelters?.[k]);
  }

  const suppliesOut = createEmptySupplies();
  const rawSupplies = (tree['Vật Tư'] || {}) as JsonTree;
  const rawInShelter = (rawSupplies['Trong Khu Tị Nạn'] || {}) as JsonTree;
  for (const cat of FROZEN_SUPPLY_CATEGORIES) {
    const rawCat = rawInShelter[cat];
    if (rawCat && typeof rawCat === 'object') {
      for (const [itemName, itemVal] of Object.entries(rawCat as JsonTree)) {
        if (isTemplateKey(itemName)) continue;
        if (typeof itemVal === 'number' && Number.isFinite(itemVal)) {
          if (itemVal > 0) {
            suppliesOut.inShelter[cat][itemName] = {
              name: itemName,
              count: itemVal,
            };
          }
        } else if (itemVal && typeof itemVal === 'object') {
          const io = itemVal as JsonTree;
          const cnt = toNum(io.count ?? io['Số Lượng'] ?? io['số lượng'], 1);
          if (cnt > 0) {
            const parsedItem: MvuFrozenSupplyItem = {
              name: itemName,
              count: cnt,
              ...(cleanStr(io.unit ?? io['Đơn Vị'], 30)
                ? { unit: cleanStr(io.unit ?? io['Đơn Vị'], 30) }
                : {}),
              ...(cleanStr(io.note ?? io['Ghi Chú'], 140)
                ? { note: cleanStr(io.note ?? io['Ghi Chú'], 140) }
                : {}),
            };
            suppliesOut.inShelter[cat][itemName] = parsedItem;
          }
        } else if (typeof itemVal === 'string' && itemVal.trim()) {
          suppliesOut.inShelter[cat][itemName] = {
            name: itemName,
            count: toNum(itemVal, 1),
            note: cleanStr(itemVal, 120),
          };
        }
      }
    }
  }
  suppliesOut.externalStorage = toStringList(
    rawSupplies['Kho Chứa Bên Ngoài'],
    40,
    200,
  );
  suppliesOut.scavengeableOutside = toStringList(
    rawSupplies['Có Thể Thu Thập Bên Ngoài'],
    40,
    200,
  );

  const forcesOut: Record<string, MvuFrozenForce> = {};
  const rawForces = (tree['Thế Lực'] || {}) as JsonTree;
  for (const [k, v] of Object.entries(rawForces)) {
    if (isTemplateKey(k) || !v || typeof v !== 'object') continue;
    const fo = v as JsonTree;
    forcesOut[k] = {
      name: k,
      type: cleanStr(fo['Loại'], 80) || 'Thế Lực',
      level: cleanStr(fo['Cấp Độ'], 60) || 'Cỡ Nhỏ',
      memberCount: Math.max(0, Math.round(toNum(fo['Số Người'], 0))),
      strength: cleanStr(fo['Thực Lực'], 80) || 'Chưa Rõ',
      location: cleanStr(fo['Vị Trí'], 140) || undefined,
      relation: cleanStr(fo['Mối Quan Hệ'], 60) || 'Trung Lập',
      leader: cleanStr(fo['Thủ Lĩnh'], 80) || undefined,
      activity: cleanStr(fo['Hoạt Động'], 180) || undefined,
      note: cleanStr(fo['Ghi Chú'], 220) || undefined,
    };
  }

  const charsOut: Record<string, MvuFrozenCharacter> = {};
  const rawChars = (tree['Nhân Vật'] || {}) as JsonTree;
  for (const [k, v] of Object.entries(rawChars)) {
    if (isTemplateKey(k) || !v || typeof v !== 'object') continue;
    const co = v as JsonTree;
    charsOut[k] = {
      name: cleanStr(co['Tên'], 80) || k,
      gender: cleanStr(co['Giới Tính'], 24) || undefined,
      age: cleanStr(co['Tuổi'], 24) || undefined,
      identity: cleanStr(co['Thân Phận'], 100) || undefined,
      status: cleanStr(co['Trạng Thái'], 100) || 'Khỏe Mạnh',
      affinity: cleanStr(co['Độ Hảo Cảm'], 60) || 'Trung Lập',
      loyalty: clampNum(co['Độ Trung Thành'], 0, 100, 50),
      residence: cleanStr(co['Nơi Ở'], 120) || undefined,
      accompanying: toBool(co['Đang Đồng Hành'], false),
      currentThought: cleanStr(co['Suy Nghĩ Hiện Tại'], 200) || undefined,
      note: cleanStr(co['Ghi Chú'], 220) || undefined,
    };
  }

  const haremOut: Record<string, MvuFrozenHaremMember> = {};
  const rawHarem = (tree['Hậu Cung'] || {}) as JsonTree;
  for (const [k, v] of Object.entries(rawHarem)) {
    if (isTemplateKey(k) || !v || typeof v !== 'object') continue;
    const ho = v as JsonTree;
    haremOut[k] = {
      name: cleanStr(ho['Tên'], 80) || k,
      identity: cleanStr(ho['Thân Phận'], 100) || undefined,
      relation: cleanStr(ho['Mối Quan Hệ'], 100) || undefined,
      status: cleanStr(ho['Trạng Thái'], 100) || 'Khỏe Mạnh',
      affinity: clampNum(ho['Độ Hảo Cảm'], 0, 100, 50),
      loyalty: clampNum(ho['Độ Trung Thành'], 0, 100, 50),
      inHeat: toBool(ho['Kỳ Phát Tình'], false),
      pregnant: toBool(ho['Mang Thai'], false),
      virgin: ho['Còn Trinh'] !== undefined ? toBool(ho['Còn Trinh'], true) : true,
      menstruating: toBool(ho['Kỳ Kinh Nguyệt'], false),
      nsfwStatus: cleanStr(ho.nsfw_status, 180) || undefined,
      currentThought: cleanStr(ho['Suy Nghĩ Hiện Tại'], 200) || undefined,
      note: cleanStr(ho['Ghi Chú'], 220) || undefined,
    };
  }

  const rawEvents = (tree['Sự Kiện'] || {}) as JsonTree;
  const evWorldObj: Record<string, string> = { ...worldEventsObj };
  if (rawEvents['Sự Kiện Thế Giới'] && typeof rawEvents['Sự Kiện Thế Giới'] === 'object') {
    for (const [k, v] of Object.entries(rawEvents['Sự Kiện Thế Giới'] as JsonTree)) {
      if (isTemplateKey(k)) continue;
      const s = cleanStr(typeof v === 'object' && v !== null ? JSON.stringify(v) : v, 260);
      if (s) evWorldObj[k] = s;
    }
  }

  const explorationLog: MvuFrozenExplorationRecord[] = [];
  const rawExp = (tree['Ghi Chép Khám Phá'] || rawEvents['Ghi Chép Khám Phá'] || {}) as JsonTree;
  if (Array.isArray(rawExp)) {
    for (const item of rawExp) {
      if (typeof item === 'string' && item.trim()) {
        explorationLog.push({ location: cleanStr(item, 140), status: 'Đã Khám Phá' });
      } else if (item && typeof item === 'object') {
        const eo = item as JsonTree;
        const loc = cleanStr(eo['Địa Điểm'] ?? eo.location ?? eo['Tên'], 140);
        if (loc) {
          explorationLog.push({
            location: loc,
            status: cleanStr(eo['Trạng Thái'] ?? eo.status, 80) || 'Đã Khám Phá',
            day: cleanStr(eo['Ngày'] ?? eo.day, 60) || undefined,
            survivors: cleanStr(eo['Người Sống Sót'] ?? eo.survivors, 80) || undefined,
            note: cleanStr(eo['Ghi Chú'] ?? eo.note, 200) || undefined,
          });
        }
      }
    }
  } else if (rawExp && typeof rawExp === 'object') {
    for (const [locKey, val] of Object.entries(rawExp)) {
      if (isTemplateKey(locKey)) continue;
      if (typeof val === 'string') {
        explorationLog.push({ location: locKey, status: cleanStr(val, 160) || 'Đã Khám Phá' });
      } else if (val && typeof val === 'object') {
        const eo = val as JsonTree;
        explorationLog.push({
          location: locKey,
          status: cleanStr(eo['Trạng Thái'] ?? eo.status, 80) || 'Đã Khám Phá',
          day: cleanStr(eo['Ngày'] ?? eo.day, 60) || undefined,
          survivors: cleanStr(eo['Người Sống Sót'] ?? eo.survivors, 80) || undefined,
          note: cleanStr(eo['Ghi Chú'] ?? eo.note, 200) || undefined,
        });
      }
    }
  }

  return {
    version: '3.1.3',
    world: {
      year: wRaw['Năm'] !== null && wRaw['Năm'] !== undefined ? toNum(wRaw['Năm'], 2026) : prev.world.year,
      month: wRaw['Tháng'] !== null && wRaw['Tháng'] !== undefined ? toNum(wRaw['Tháng'], 3) : prev.world.month,
      day: wRaw['Ngày'] !== null && wRaw['Ngày'] !== undefined ? toNum(wRaw['Ngày'], 1) : prev.world.day,
      timeText: cleanStr(wRaw['Thời Gian'], 100) || prev.world.timeText,
      location: cleanStr(wRaw['Địa Điểm'], 140) || prev.world.location,
      weather: cleanStr(wRaw['Thời Tiết'], 100) || prev.world.weather,
      temperature: cleanStr(wRaw['Nhiệt Độ'], 40) || prev.world.temperature,
      feelsLike: cleanStr(wRaw['Nhiệt Độ Cảm Nhận'], 40) || prev.world.feelsLike,
      disasterStage: cleanStr(wRaw['Giai Đoạn Thảm Họa'], 80) || prev.world.disasterStage,
      disasterCountdown: cleanStr(wRaw['Bùng Phát Thảm Họa'], 80) || prev.world.disasterCountdown,
      latestNews: cleanStr(wRaw['Tin Tức Mới Nhất'], 240) || prev.world.latestNews,
      newsList: toStringList(wRaw['Danh Sách Tin Tức'], 25, 240),
      snowDepthMeters: Math.max(0, Number(toNum(wRaw['Độ Dày Lớp Tuyết'], prev.world.snowDepthMeters).toFixed(2))),
      blizzardCount: Math.max(0, Math.round(toNum(wRaw['Số Trận Bão Tuyết'], prev.world.blizzardCount))),
      worldEvents: evWorldObj,
    },
    player: {
      profile: {
        name: cleanStr(pProf['Họ Tên'], 80) || prev.player.profile.name,
        gender: cleanStr(pProf['Giới Tính'], 24) || prev.player.profile.gender,
        age: cleanStr(pProf['Tuổi'], 24) || prev.player.profile.age,
        occupation: cleanStr(pProf['Nghề Nghiệp'], 100) || prev.player.profile.occupation,
        height: cleanStr(pProf['Chiều Cao'], 40) || prev.player.profile.height,
        weight: cleanStr(pProf['Cân Nặng'], 40) || prev.player.profile.weight,
        background: cleanStr(pProf['Bối Cảnh'], 260) || prev.player.profile.background,
        familyBackground: cleanStr(pProf['Gia Cảnh'], 140) || prev.player.profile.familyBackground,
        entryMode: cleanStr(pProf['Lối Vào Tận Thế'], 100) || prev.player.profile.entryMode,
      },
      goldenFinger: {
        name: cleanStr(pGF['Tên Gọi'], 80) || prev.player.goldenFinger.name,
        level: clampNum(pGF['Cấp Độ'], 0, 10, prev.player.goldenFinger.level),
        exp: Math.max(0, Math.round(toNum(pGF['Kinh Nghiệm'], prev.player.goldenFinger.exp))),
        nextLevelExp: Math.max(1, Math.round(toNum(pGF['Kinh Nghiệm Cấp Tiếp Theo'], prev.player.goldenFinger.nextLevelExp))),
        details: cleanStr(pGF['Chi Tiết'], 280) || prev.player.goldenFinger.details,
      },
      stamina: clampNum(pStat['Tinh Lực'], 0, 100, prev.player.stamina),
      dominance: clampNum(pStat['Sức Thống Trị'], 0, 100, prev.player.dominance),
      currency:
        cleanStr(
          pAssets['Tiền Tệ Trao Đổi'] ?? pAssets['Tiền Tệ'],
          140,
        ) ||
        prev.player.currency ||
        '0 Tinh Hạch',
      personalAssets:
        'Tài Sản Sở Hữu' in pAssets
          ? toStringList(pAssets['Tài Sản Sở Hữu'], 25, 160)
          : prev.player.personalAssets || [],
    },
    shelters: sheltersOut,
    supplies: suppliesOut,
    forces: forcesOut,
    characters: charsOut,
    harem: haremOut,
    events: {
      worldEvents: evWorldObj,
      storyLog: toStringList(rawEvents['Nhật Ký Cốt Truyện'], 40, 260),
      currentActivities: toStringList(rawEvents['Hoạt Động Hiện Tại'], 20, 180),
      explorationLog,
    },
    ...(lastPatchAnalysis ? { lastPatchAnalysis } : {}),
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// AUTO-REPAIR MISSING </JSONPatch> & 5-OP JSONPATCH ENGINE (v3.1.3)
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Auto-repairs malformed `<UpdateVariable>` blocks where the AI omitted `</JSONPatch>`,
 * wrapped raw JSON array without `<JSONPatch>`, or added trailing commas.
 * Ported directly from Băng Phong Toàn Cầu v3.1.3 `MVU Sửa Chữa Đầu Ra`.
 */
export function repairApocalypseUpdateVariableText(rawText: string): string {
  const text = String(rawText || '');
  if (!/<(?:UpdateVariable|JSONPatch)\b/i.test(text)) return text;

  try {
    // 1. Repair <UpdateVariable> blocks that contain <JSONPatch> without </JSONPatch>
    let repaired = text.replace(
      /<UpdateVariable\b[^>]*>([\s\S]*?)(?:<\/UpdateVariable\s*>|$)/gi,
      (_full, inner: string) => {
        let body = String(inner || '');

        // Case A: Has <JSONPatch> open tag but missing </JSONPatch>
        if (/<JSONPatch\b[^>]*>/i.test(body) && !/<\/JSONPatch\s*>/i.test(body)) {
          body = `${body.trimEnd()}\n</JSONPatch>`;
        }

        // Case B: No <JSONPatch> tag at all, but contains a raw JSON array [{"op":...}]
        if (!/<JSONPatch\b/i.test(body)) {
          const arrMatch = /(\[\s*\{[\s\S]*\}\s*\])/.exec(body);
          if (arrMatch) {
            body = body.replace(arrMatch[1], `<JSONPatch>${arrMatch[1]}</JSONPatch>`);
          }
        }

        // Clean code fences inside <JSONPatch>
        body = body.replace(
          /<JSONPatch\b[^>]*>\s*```(?:json)?\s*([\s\S]*?)\s*```\s*<\/JSONPatch\s*>/gi,
          '<JSONPatch>$1</JSONPatch>',
        );

        return `<UpdateVariable>${body}</UpdateVariable>`;
      },
    );

    // 2. If <JSONPatch> exists outside <UpdateVariable> and lacks closing tag
    if (/<JSONPatch\b[^>]*>/i.test(repaired) && !/<\/JSONPatch\s*>/i.test(repaired)) {
      repaired = `${repaired.trimEnd()}\n</JSONPatch>`;
    }

    return repaired;
  } catch {
    return text;
  }
}

function tryParseJsonPatchArray(rawJson: string): ApocalypseJsonPatchOp[] {
  const cleaned = String(rawJson || '')
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  if (!cleaned) return [];

  const attempt = (candidate: string): ApocalypseJsonPatchOp[] | null => {
    try {
      const parsed = JSON.parse(candidate);
      if (!Array.isArray(parsed)) return null;
      const ops: ApocalypseJsonPatchOp[] = [];
      for (const item of parsed) {
        if (!item || typeof item !== 'object') continue;
        const o = item as Record<string, unknown>;
        const opRaw = String(o.op ?? '').trim().toLowerCase();
        const pathRaw = String(o.path ?? '').trim();
        if (!VALID_APOCALYPSE_OPS.has(opRaw) || !pathRaw) continue;
        ops.push({
          op: opRaw as ApocalypseJsonPatchOpType,
          path: pathRaw.startsWith('/') ? pathRaw : `/${pathRaw}`,
          ...('value' in o ? { value: o.value } : {}),
        });
      }
      return ops;
    } catch {
      return null;
    }
  };

  // Direct attempt
  const direct = attempt(cleaned);
  if (direct) return direct;

  // Strip trailing commas before ] or }
  const noTrailing = cleaned.replace(/,\s*([}\]])/g, '$1');
  const fixed1 = attempt(noTrailing);
  if (fixed1) return fixed1;

  // Extract outermost [...] slice
  const firstBracket = noTrailing.indexOf('[');
  const lastBracket = noTrailing.lastIndexOf(']');
  if (firstBracket >= 0 && lastBracket > firstBracket) {
    const sliced = attempt(noTrailing.slice(firstBracket, lastBracket + 1));
    if (sliced) return sliced;
  }

  // Salvage complete individual JSON op objects if stream truncated
  const salvaged: ApocalypseJsonPatchOp[] = [];
  const objRe = /\{\s*"op"\s*:\s*"[^"]+"\s*,\s*"path"\s*:\s*"[^"]+"[\s\S]*?\}/g;
  let m: RegExpExecArray | null;
  while ((m = objRe.exec(noTrailing)) !== null) {
    try {
      const parsed = JSON.parse(m[0]) as Record<string, unknown>;
      const opRaw = String(parsed.op ?? '').trim().toLowerCase();
      const pathRaw = String(parsed.path ?? '').trim();
      if (VALID_APOCALYPSE_OPS.has(opRaw) && pathRaw) {
        salvaged.push({
          op: opRaw as ApocalypseJsonPatchOpType,
          path: pathRaw.startsWith('/') ? pathRaw : `/${pathRaw}`,
          ...('value' in parsed ? { value: parsed.value } : {}),
        });
      }
    } catch {
      // skip incomplete object
    }
  }
  return salvaged;
}

export function extractApocalypseJsonPatchFromText(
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
    const analysisMatch = /<Analysis\b[^>]*>([\s\S]*?)<\/Analysis\s*>/i.exec(repaired);
    const analysis = analysisMatch?.[1]
      ? cleanStr(analysisMatch[1], 240)
      : undefined;

    const patchMatches: string[] = [];
    const patchRe = /<JSONPatch\b[^>]*>([\s\S]*?)<\/JSONPatch\s*>/gi;
    let m: RegExpExecArray | null;
    while ((m = patchRe.exec(repaired)) !== null) {
      if (m[1]?.trim()) patchMatches.push(m[1].trim());
    }

    // Apply ALL patch blocks in chronological order (usually 1)
    const allOps: ApocalypseJsonPatchOp[] = [];
    for (const block of patchMatches) {
      const ops = tryParseJsonPatchArray(block);
      if (ops.length > 0) allOps.push(...ops);
    }

    return { ops: allOps, analysis };
  } catch {
    return { ops: [] };
  }
}

/**
 * Checks whether a list of JSONPatch ops targets Băng Phong Toàn Cầu v3.1.3 paths
 * (so `<UpdateVariable>` is cleanly routed to Apocalypse instead of Đông Kinh).
 */
export function isApocalypseJsonPatchOps(ops: ApocalypseJsonPatchOp[]): boolean {
  if (!Array.isArray(ops) || !ops.length) return false;
  return ops.some((op) => {
    const seg = String(op?.path || '').replace(/^\/+/, '').split('/')[0];
    return APOCALYPSE_PATH_ROOTS.has(seg);
  });
}

function splitPatchPath(path: string): string[] {
  return String(path || '')
    .replace(/^\/+/, '')
    .split('/')
    .map((s) => s.replace(/~1/g, '/').replace(/~0/g, '~'))
    .filter((s) => s.length > 0);
}

const DANGEROUS_PATCH_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function applySingleOpToTree(root: JsonTree, op: ApocalypseJsonPatchOp): void {
  const segments = splitPatchPath(op.path);
  if (segments.length === 0) return;
  // Ignore framework $meta unlocks cleanly (tree is always extensible) and block prototype keys
  if (segments[0] === '$meta') return;
  if (segments.some((seg) => DANGEROUS_PATCH_KEYS.has(seg))) return;

  let cursor: unknown = root;
  for (let i = 0; i < segments.length - 1; i += 1) {
    const seg = segments[i];
    if (Array.isArray(cursor)) {
      const idx = Number(seg);
      if (!Number.isInteger(idx) || idx < 0 || idx >= cursor.length) return;
      cursor = cursor[idx];
    } else if (cursor && typeof cursor === 'object') {
      const obj = cursor as JsonTree;
      if (obj[seg] === null || obj[seg] === undefined || typeof obj[seg] !== 'object') {
        if (op.op === 'remove') return;
        // Auto-create intermediate shelter if targeting /Khu Tị Nạn/<shelterName>/...
        if (i === 1 && segments[0] === 'Khu Tị Nạn' && !isTemplateKey(seg)) {
          obj[seg] = shelterToCanonicalTree(createEmptyShelter(seg));
        } else {
          obj[seg] = {};
        }
      }
      cursor = obj[seg];
    } else {
      return;
    }
  }

  const lastKey = segments[segments.length - 1];
  if (cursor === null || cursor === undefined || typeof cursor !== 'object') return;

  if (Array.isArray(cursor)) {
    if (op.op === 'remove') {
      const idx = Number(lastKey);
      if (Number.isInteger(idx) && idx >= 0 && idx < cursor.length) {
        cursor.splice(idx, 1);
      }
      return;
    }
    if (op.op === 'insert' || op.op === 'add') {
      if (lastKey === '-' || lastKey === String(cursor.length)) {
        cursor.push(op.value);
      } else {
        const idx = Number(lastKey);
        if (Number.isInteger(idx) && idx >= 0 && idx <= cursor.length) {
          cursor.splice(idx, 0, op.value);
        } else {
          cursor.push(op.value);
        }
      }
      return;
    }
    if (op.op === 'replace') {
      const idx = Number(lastKey);
      if (Number.isInteger(idx) && idx >= 0 && idx < cursor.length) {
        cursor[idx] = op.value;
      } else {
        cursor.push(op.value);
      }
      return;
    }
    if (op.op === 'delta') {
      const idx = Number(lastKey);
      if (Number.isInteger(idx) && idx >= 0 && idx < cursor.length) {
        cursor[idx] = toNum(cursor[idx], 0) + toNum(op.value, 0);
      }
    }
    return;
  }

  const targetObj = cursor as JsonTree;
  switch (op.op) {
    case 'replace': {
      targetObj[lastKey] = op.value;
      break;
    }
    case 'insert':
    case 'add': {
      if (Array.isArray(targetObj[lastKey])) {
        (targetObj[lastKey] as unknown[]).push(op.value);
      } else {
        targetObj[lastKey] = op.value;
      }
      break;
    }
    case 'delta': {
      const prevVal = toNum(targetObj[lastKey], 0);
      const deltaVal = toNum(op.value, 0);
      const nextVal = prevVal + deltaVal;
      // Preserve clean floating precision for snow depth while rounding integer stats
      targetObj[lastKey] = Number.isInteger(deltaVal) && Number.isInteger(prevVal)
        ? Math.round(nextVal)
        : Number(nextVal.toFixed(2));
      break;
    }
    case 'remove': {
      delete targetObj[lastKey];
      break;
    }
  }
}

export function applyApocalypseJsonPatch(
  prevState: MvuFrozenGlobalState,
  ops: ApocalypseJsonPatchOp[],
  analysis?: string,
): MvuFrozenGlobalState {
  try {
    const tree = frozenStateToCanonicalTree(prevState);
    for (const op of Array.isArray(ops) ? ops : []) {
      try {
        applySingleOpToTree(tree, op);
      } catch {
        // Safely skip malformed individual patch op
      }
    }
    return canonicalTreeToFrozenState(tree, prevState, analysis);
  } catch {
    return prevState;
  }
}

/**
 * Synchronizes MvuSnapshot top-level fields (`destiny`, `vitals`, `apocalypse`) from `MvuFrozenGlobalState`
 * so the outer ChatView strip, Story context, and MVU modal stay 100% unified.
 */
export function syncApocalypseSnapshotFromFrozenState(
  frozen: MvuFrozenGlobalState,
  previousMvu?: MvuSnapshot | null,
  mcName?: string,
): MvuSnapshot {
  const primaryShelter = Object.values(frozen.shelters || {})[0];
  const gf = frozen.player.goldenFinger;
  const effectiveName = frozen.player.profile.name || mcName || 'Nhân vật chính';
  const gfSummary =
    gf.name && gf.name !== 'Không'
      ? `${gf.name} Lv.${gf.level}`
      : 'Phàm Nhân (Không Bàn Tay Vàng)';

  const prevApoc = previousMvu?.apocalypse;

  const currencyDisplay =
    frozen.player.currency?.trim() ||
    prevApoc?.crystalCores?.summary ||
    '0 Tinh Hạch · Vật tư trao đổi';
  const personalAssetsList =
    frozen.player.personalAssets && frozen.player.personalAssets.length > 0
      ? frozen.player.personalAssets
      : prevApoc?.personalAssets;

  const apocalypseMeta: MvuApocalypseMeta = {
    ...(prevApoc || {}),
    subMode: prevApoc?.subMode || 'hybrid_base',
    frozenGlobal: frozen,
    evolutionTier:
      gf.name && gf.name !== 'Không'
        ? (`Cấp ${Math.max(1, Math.min(7, gf.level))}` as MvuApocalypseEvolutionTier)
        : 'Người thường',
    evolutionNote: `${gfSummary} · EXP ${gf.exp}/${gf.nextLevelExp}`,
    ...(personalAssetsList && personalAssetsList.length > 0
      ? { personalAssets: personalAssetsList }
      : {}),
    storyDate: `${frozen.world.timeText} · ${frozen.world.disasterStage} (${frozen.world.disasterCountdown})`,
    headline:
      frozen.world.latestNews ||
      frozen.events.storyLog[frozen.events.storyLog.length - 1] ||
      `${frozen.world.weather} · ${frozen.world.temperature} (Cảm nhận ${frozen.world.feelsLike})`,
  };

  return {
    ...(previousMvu || {}),
    destiny: {
      ...(previousMvu?.destiny || {}),
      name: effectiveName,
      realm: `${frozen.world.disasterStage} · ${frozen.world.disasterCountdown}`,
      title: `${frozen.player.profile.familyBackground} · ${gfSummary}`,
      aptitude: previousMvu?.destiny?.aptitude || gfSummary,
      fortune:
        previousMvu?.destiny?.fortune ||
        frozen.player.profile.familyBackground,
      faction: primaryShelter
        ? `${primaryShelter.name} (${primaryShelter.population}/${primaryShelter.capacity} người)`
        : frozen.player.profile.entryMode || 'Sinh tồn độc lập',
      location: frozen.world.location,
      bodyStatus: `Tinh Lực ${frozen.player.stamina}/100 · Sức Thống Trị ${frozen.player.dominance}/100`,
    },
    vitals: {
      ...(previousMvu?.vitals || {}),
      hp: { current: frozen.player.stamina, max: 100 },
      qi: { current: frozen.player.dominance, max: 100 },
      condition: `${frozen.world.temperature} · Tuyết ${frozen.world.snowDepthMeters}m · ${frozen.world.disasterStage}`,
      currency: currencyDisplay,
    },
    techniques: previousMvu?.techniques || [],
    inventory: previousMvu?.inventory || [],
    relations: previousMvu?.relations || [],
    objectives: previousMvu?.objectives || [],
    rumors: previousMvu?.rumors || [],
    apocalypse: apocalypseMeta,
  };
}

export function createInitialApocalypseMvuSnapshot(
  profile?: ApocalypseCharacterProfile | null,
  mcName?: string,
): MvuSnapshot {
  const frozen = createDefaultFrozenGlobalState(profile, mcName);
  return syncApocalypseSnapshotFromFrozenState(frozen, null, mcName);
}

/**
 * Builds the Băng Phong Toàn Cầu v3.1.3 `<UpdateVariable><Analysis>...</Analysis><JSONPatch>[...]</JSONPatch></UpdateVariable>`
 * system prompt protocol for `mvuState.ts`.
 */
export function buildApocalypseV3PromptDirective(options: {
  mcName: string;
  previousMvu?: MvuSnapshot | null;
  profile?: ApocalypseCharacterProfile | null;
  storyAuditBlock?: string;
}): string {
  const { mcName, previousMvu, profile, storyAuditBlock } = options;
  const frozen =
    previousMvu?.apocalypse?.frozenGlobal ||
    createDefaultFrozenGlobalState(profile, mcName);

  const compactSnapshot = frozenStateToCanonicalTree(frozen);

  return [
    '<mvu_system_protocol>',
    'BẮT BUỘC — GIAO THỨC CẬP NHẬT BIẾN SỐ BĂNG PHONG TOÀN CẦU v3.1.3 (<UpdateVariable> + 5-OP <JSONPatch>):',
    '1. Cuối mỗi lượt phản hồi (SAU khi viết xong trọn vẹn chính văn và TRƯỚC thẻ `<lk_choices>`), BẮT BUỘC xuất ĐÚNG 1 khối `<UpdateVariable>` theo cấu trúc duy nhất sau:',
    '<UpdateVariable><Analysis>Tóm tắt thay đổi vòng này ≤100 ký tự, 1 dòng, không ngoặc góc</Analysis><JSONPatch>[{"op":"replace","path":"/Thế Giới/Thời Gian","value":"Ngày 1 Tháng 3 Năm 2026 10:30"},{"op":"delta","path":"/Người Chơi/Trạng Thái/Tinh Lực","value":-5}]</JSONPatch></UpdateVariable>',
    '2. NĂM LOẠI `op` HỢP LỆ DUY NHẤT (BẮT BUỘC viết thường từng chữ):',
    '   - `replace`: ghi đè giá trị mới tại `path`.',
    '   - `delta`: tăng/giảm SỐ (số dương để cộng, số âm để trừ) — dùng cho Tinh Lực, Sức Thống Trị, Dân Số, Độ Dày Lớp Tuyết, Số Trận Bão Tuyết, Thống Kê Thần Dân, Kinh Nghiệm, Số lượng vật tư.',
    '   - `insert` / `add`: thêm khóa mới vào đối tượng hoặc nối phần tử mới vào mảng (dùng `/-` ở cuối đường dẫn mảng, VD `/Sự Kiện/Nhật Ký Cốt Truyện/-`).',
    '   - `remove`: xóa một khóa (không truyền `value`).',
    '   - CẤM dùng `set`/`update`/`assign`/`delete`/`merge` và CẤM dùng dấu `.` thay cho `/`. Đường dẫn phân tách từng tầng bằng `/`.',
    '3. ĐỐI CHIẾU ĐẦY ĐỦ 7 NHÓM BIẾN SỐ MỖI LƯỢT (không bỏ sót biến có thay đổi trong chính văn):',
    '   - `/Thế Giới`: `Thời Gian`, `Địa Điểm`, `Thời Tiết`, `Nhiệt Độ`, `Nhiệt Độ Cảm Nhận`, `Giai Đoạn Thảm Họa`, `Bùng Phát Thảm Họa`, `Độ Dày Lớp Tuyết`, `Số Trận Bão Tuyết`, `Tin Tức Mới Nhất`, `Danh Sách Tin Tức/-`, `Sự Kiện Thế Giới/<tên>`.',
    '   - `/Người Chơi`: `Hồ Sơ` (`Họ Tên`, `Giới Tính`, `Tuổi`, `Nghề Nghiệp`, `Chiều Cao`, `Cân Nặng`, `Bối Cảnh`, `Gia Cảnh`), `Bàn Tay Vàng` (`Tên Gọi`, `Cấp Độ`, `Kinh Nghiệm`, `Kinh Nghiệm Cấp Tiếp Theo`, `Chi Tiết`), `Trạng Thái` (`Tinh Lực` 0–100, `Sức Thống Trị` 0–100), `Tài Sản Cá Nhân` (`Tiền Tệ Trao Đổi`: Tinh Hạch/Vàng/Điểm cống hiến/Thuốc lá..., `Tài Sản Sở Hữu`: danh sách nhà ở/xe bọc thép/vũ khí riêng/kho bí mật).',
    '   - `/Khu Tị Nạn/<Tên Khu>`: `Vị Trí`, `Cấp Độ`, `Trực Thuộc`, `Đã Thành Lập`, `Nhiệt Độ Bên Trong`, `Cấp Độ An Toàn`, `Phòng Thủ`, `Sức Chứa`, `Dân Số`, `Công Nghệ` (5 mục: `Hệ Thống Sưởi Ấm`, `Trồng Trọt Nhà Kính`, `Hệ Thống Lọc Nước`, `Dây Chuyền Sản Xuất`, `Trạm Y Tế`), `Quy Tắc`, và BẮT BUỘC đồng bộ đủ 18 khóa cố định trong `Thống Kê Thần Dân` (`Nghề Nghiệp`, `Giới Tính`, `Tuổi/Nam Giới`, `Tuổi/Nữ Giới`, `Trạng Thái Nữ Giới`, `Tù Nhân`, `Thống Kê Đặc Biệt`) mỗi khi chiêu mộ/thêm/bớt người.',
    '   - `/Vật Tư/Trong Khu Tị Nạn/<1 trong 8 nhóm>/<Tên Vật Phẩm>`: 8 nhóm bắt buộc đúng tên (`Thức Ăn Và Nước`, `Thuốc Y Tế`, `Nhiên Liệu Năng Lượng`, `Vật Liệu Xây Dựng`, `Vũ Khí Đạn Dược`, `Công Cụ Linh Kiện`, `Giáp Và Quần Áo`, `Tạp Vật Khác`), giá trị `{"count": <số>, "unit": "<đơn vị>", "note": "<ghi chú ngắn>"}`. Ngoài ra có `Kho Chứa Bên Ngoài` và `Có Thể Thu Thập Bên Ngoài`.',
    '   - `/Thế Lực/<Tên Thế Lực>`, `/Nhân Vật/<Tên Nhân Vật>`, `/Hậu Cung/<Tên>` (giữ đúng khóa trạng thái `Còn Trinh`, `Mang Thai`, `Kỳ Phát Tình`, `Kỳ Kinh Nguyệt`, `Độ Hảo Cảm`, `Độ Trung Thành`).',
    '   - `/Sự Kiện/Nhật Ký Cốt Truyện/-`, `/Sự Kiện/Hoạt Động Hiện Tại`, và `/Ghi Chép Khám Phá/<Tên Địa Điểm>` (đánh dấu mọi địa điểm đã tiến vào/khám phá).',
    '4. Nếu lượt này hoàn toàn không đổi biến nào, vẫn xuất `<UpdateVariable><Analysis>Không đổi</Analysis><JSONPatch>[]</JSONPatch></UpdateVariable>`. TUYỆT ĐỐI KHÔNG bỏ sót thẻ đóng `</JSONPatch>` và `</UpdateVariable>`.',
    '5. TRẠNG THÁI BIẾN SỐ HIỆN TẠI (trước lượt này — chỉ patch các trường thay đổi):',
    JSON.stringify(compactSnapshot),
    ...(storyAuditBlock ? [storyAuditBlock] : []),
    '</mvu_system_protocol>',
  ].join('\n\n');
}

// ═══════════════════════════════════════════════════════════════════════════
// SANITIZER & MERGER (v3.1.3 FrozenGlobal + Legacy V2 Backward Compatibility)
// ═══════════════════════════════════════════════════════════════════════════

function sanitizeFrozenGlobalState(raw: unknown): MvuFrozenGlobalState | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const r = raw as Record<string, unknown>;
  if (!r.world || !r.player) return undefined;
  // Already in typed MvuFrozenGlobalState shape — round-trip through canonical tree for guaranteed hygiene
  const base = createDefaultFrozenGlobalState();
  const typed = r as unknown as MvuFrozenGlobalState;
  const tree = frozenStateToCanonicalTree({
    ...base,
    ...typed,
    world: { ...base.world, ...(typed.world || {}) },
    player: {
      profile: { ...base.player.profile, ...(typed.player?.profile || {}) },
      goldenFinger: {
        ...base.player.goldenFinger,
        ...(typed.player?.goldenFinger || {}),
      },
      stamina: clampNum(typed.player?.stamina, 0, 100, base.player.stamina),
      dominance: clampNum(typed.player?.dominance, 0, 100, base.player.dominance),
      currency: cleanStr(typed.player?.currency, 140) || base.player.currency,
      personalAssets: Array.isArray(typed.player?.personalAssets)
        ? typed.player.personalAssets.map((x) => cleanStr(x, 160)).filter(Boolean)
        : base.player.personalAssets,
    },
    shelters: typed.shelters || {},
    supplies: typed.supplies || createEmptySupplies(),
    forces: typed.forces || {},
    characters: typed.characters || {},
    harem: typed.harem || {},
    events: {
      worldEvents: typed.events?.worldEvents || {},
      storyLog: Array.isArray(typed.events?.storyLog) ? typed.events.storyLog : [],
      currentActivities: Array.isArray(typed.events?.currentActivities)
        ? typed.events.currentActivities
        : [],
      explorationLog: Array.isArray(typed.events?.explorationLog)
        ? typed.events.explorationLog
        : [],
    },
  });
  return canonicalTreeToFrozenState(tree, base, cleanStr(typed.lastPatchAnalysis, 240) || undefined);
}

function normalizeSubMode(v: unknown): ApocalypseSubMode | undefined {
  const s = cleanStr(v, 48).toLowerCase();
  if (!s) return undefined;
  if (s === 'ability_evolution' || s === 'hardcore_survival' || s === 'hybrid_base') {
    return s;
  }
  if (/dị năng|di nang|tinh hạch|tiến hóa|mode.?1|chế độ 1/.test(s)) {
    return 'ability_evolution';
  }
  if (/hardcore|thực tế|khắc nghiệt|không dị năng|mode.?2|chế độ 2/.test(s)) {
    return 'hardcore_survival';
  }
  if (/căn cứ|can cu|hỗn hợp|hon hop|băng phong|mode.?3|chế độ 3/.test(s)) {
    return 'hybrid_base';
  }
  return undefined;
}

function normalizeEvolutionTier(
  v: unknown,
  subMode?: ApocalypseSubMode,
): MvuApocalypseEvolutionTier {
  if (subMode === 'hardcore_survival') return 'Người thường';
  const raw = cleanStr(v, 40);
  if (!raw) return 'Cấp 1';
  const exact = VALID_EVOLUTION_TIERS.find(
    (t) => t.toLowerCase() === raw.toLowerCase(),
  );
  if (exact) return exact;
  if (/người thường|phàm nhân|chưa thức tỉnh|cấp 0|level 0|tier 0/i.test(raw)) {
    return 'Người thường';
  }
  const m = raw.match(/([1-7])/);
  if (m) return `Cấp ${m[1]}` as MvuApocalypseEvolutionTier;
  return 'Cấp 1';
}

function sanitizeAbilities(raw: unknown): MvuApocalypseAbilityItem[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const out: MvuApocalypseAbilityItem[] = [];
  for (const item of raw) {
    if (typeof item === 'string') {
      const name = cleanStr(item, 80);
      if (name) out.push({ name, element: 'Đặc Biệt' });
      continue;
    }
    if (!item || typeof item !== 'object') continue;
    const o = item as Record<string, unknown>;
    const name = cleanStr(o.name ?? o.ability ?? o.title, 80);
    if (!name) continue;
    out.push({
      name,
      element: cleanStr(o.element ?? o.system ?? o.category, 60) || 'Đặc Biệt',
      tier: cleanStr(o.tier ?? o.level ?? o.rank, 40) || undefined,
      note: cleanStr(o.note ?? o.desc ?? o.description, 180) || undefined,
    });
  }
  return out.length > 0 ? out.slice(0, 12) : undefined;
}

function sanitizeSpaceStorage(raw: unknown): MvuApocalypseSpaceStorage | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const o = raw as Record<string, unknown>;
  const active = Boolean(o.active ?? o.unlocked ?? o.enabled ?? true);
  const capacityLabel = cleanStr(o.capacityLabel ?? o.capacity ?? o.size, 80) || undefined;
  const summary = cleanStr(o.summary ?? o.note ?? o.description, 220) || undefined;
  const items = toStringList(o.items, 16, 100);
  if (!active && !capacityLabel && !summary && items.length === 0) return undefined;
  return {
    active,
    ...(capacityLabel ? { capacityLabel } : {}),
    ...(summary ? { summary } : {}),
    ...(items.length > 0 ? { items } : {}),
  };
}

function sanitizeCrystalCores(raw: unknown): MvuApocalypseCrystalCores | undefined {
  if (typeof raw === 'string') {
    const summary = cleanStr(raw, 160);
    return summary ? { summary } : undefined;
  }
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return { totalCount: Math.max(0, Math.round(raw)), summary: `${Math.max(0, Math.round(raw))} Tinh Hạch` };
  }
  if (!raw || typeof raw !== 'object') return undefined;
  const o = raw as Record<string, unknown>;
  const totalRaw = o.totalCount ?? o.total ?? o.count;
  const totalCount =
    totalRaw !== undefined && totalRaw !== null
      ? Math.max(0, Math.round(toNum(totalRaw, 0)))
      : undefined;
  const summary =
    cleanStr(o.summary ?? o.label ?? o.text, 180) ||
    (totalCount !== undefined ? `${totalCount} Tinh Hạch` : '');
  const breakdown = cleanStr(o.breakdown ?? o.detail ?? o.note, 220) || undefined;
  if (!summary && !breakdown && totalCount === undefined) return undefined;
  return {
    ...(totalCount !== undefined ? { totalCount } : {}),
    summary: summary || 'Chưa có Tinh Hạch',
    ...(breakdown ? { breakdown } : {}),
  };
}

function sanitizeBase(raw: unknown): MvuApocalypseBase | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const o = raw as Record<string, unknown>;
  const name = cleanStr(o.name ?? o.baseName ?? o.title, 100);
  const levelLabel = cleanStr(o.levelLabel ?? o.level ?? o.tier, 80);
  const wallLevel = cleanStr(o.wallLevel ?? o.walls ?? o.defenseWall, 120);
  const powerWaterLevel = cleanStr(o.powerWaterLevel ?? o.powerWater ?? o.utilities, 120);
  const hydroponicsLevel = cleanStr(o.hydroponicsLevel ?? o.hydroponics ?? o.farm, 120);
  const armoryWorkshopLevel = cleanStr(o.armoryWorkshopLevel ?? o.armory ?? o.workshop, 120);
  if (!name && !levelLabel && !wallLevel && !powerWaterLevel) return undefined;
  return {
    name: name || 'Căn Cứ Sinh Tồn',
    location: cleanStr(o.location ?? o.area, 120) || undefined,
    levelLabel: levelLabel || 'Cấp 1 · Sơ Khởi',
    defenseScore:
      o.defenseScore !== undefined
        ? clampNum(o.defenseScore, 0, 100, 30)
        : undefined,
    wallLevel: wallLevel || 'Chưa nâng cấp',
    powerWaterLevel: powerWaterLevel || 'Chưa nâng cấp',
    hydroponicsLevel: hydroponicsLevel || 'Chưa xây dựng',
    armoryWorkshopLevel: armoryWorkshopLevel || 'Cơ bản',
    note: cleanStr(o.note ?? o.status, 220) || undefined,
  };
}

function sanitizeVehicle(raw: unknown): MvuApocalypseVehicle | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const o = raw as Record<string, unknown>;
  const name = cleanStr(o.name ?? o.model, 100);
  const kind = cleanStr(o.kind ?? o.type, 80) || undefined;
  if (!name && !kind) return undefined;
  const upgrades = toStringList(o.upgrades, 12, 100);
  return {
    name: name || kind || 'Xe Cơ Giới',
    ...(kind ? { kind } : {}),
    armorLevel: cleanStr(o.armorLevel ?? o.armor, 100) || undefined,
    fuelPct: o.fuelPct !== undefined ? clampNum(o.fuelPct, 0, 100, 50) : undefined,
    durabilityPct:
      o.durabilityPct !== undefined
        ? clampNum(o.durabilityPct, 0, 100, 80)
        : undefined,
    ...(upgrades.length > 0 ? { upgrades } : {}),
    status: cleanStr(o.status, 120) || undefined,
    note: cleanStr(o.note, 200) || undefined,
  };
}

function sanitizeSupplies(raw: unknown): MvuApocalypseSupplies | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const o = raw as Record<string, unknown>;
  const food = cleanStr(o.food ?? o.rations, 140);
  const water = cleanStr(o.water, 140);
  const fuel = cleanStr(o.fuel ?? o.gas, 140);
  const medicine = cleanStr(o.medicine ?? o.meds, 140);
  const ammo = cleanStr(o.ammo ?? o.weapons, 140);
  if (!food && !water && !fuel && !medicine && !ammo) return undefined;
  return {
    food: food || 'Chưa rõ',
    water: water || 'Chưa rõ',
    fuel: fuel || 'Chưa rõ',
    medicine: medicine || 'Chưa rõ',
    ammo: ammo || 'Chưa rõ',
  };
}

function sanitizeDisaster(raw: unknown): MvuApocalypseDisaster | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const o = raw as Record<string, unknown>;
  const currentOrNext = cleanStr(o.currentOrNext ?? o.name ?? o.type, 120);
  if (!currentOrNext) return undefined;
  return {
    currentOrNext,
    countdown: cleanStr(o.countdown ?? o.eta, 80) || undefined,
    severity: cleanStr(o.severity ?? o.level, 60) || undefined,
    preparednessPct:
      o.preparednessPct !== undefined
        ? clampNum(o.preparednessPct, 0, 100, 40)
        : undefined,
    note: cleanStr(o.note ?? o.effect, 220) || undefined,
  };
}

function sanitizeMembers(raw: unknown): MvuApocalypseMember[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const out: MvuApocalypseMember[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const o = item as Record<string, unknown>;
    const name = cleanStr(o.name, 80);
    if (!name) continue;
    out.push({
      name,
      profession: cleanStr(o.profession ?? o.role, 80) || 'Thành viên căn cứ',
      ability: cleanStr(o.ability ?? o.skill, 100) || undefined,
      loyalty: clampNum(o.loyalty, 0, 100, 65),
      status: cleanStr(o.status, 120) || undefined,
      note: cleanStr(o.note, 180) || undefined,
    });
  }
  return out.length > 0 ? out.slice(0, 30) : undefined;
}

export function sanitizeMvuApocalypseMeta(
  raw: unknown,
): MvuApocalypseMeta | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const o = raw as Record<string, unknown>;
  const frozenGlobal = sanitizeFrozenGlobalState(o.frozenGlobal);
  const subMode = normalizeSubMode(o.subMode ?? o.mode);
  const evolutionTier = normalizeEvolutionTier(
    o.evolutionTier ?? o.tier ?? o.level,
    subMode,
  );
  const abilities = sanitizeAbilities(o.abilities);
  const spaceStorage = sanitizeSpaceStorage(o.spaceStorage);
  const crystalCores = sanitizeCrystalCores(o.crystalCores);
  const personalAssets = toStringList(o.personalAssets ?? o.assets, 15, 140);
  const base = sanitizeBase(o.base);
  const vehicle = sanitizeVehicle(o.vehicle);
  const supplies = sanitizeSupplies(o.supplies);
  const disaster = sanitizeDisaster(o.disaster);
  const members = sanitizeMembers(o.members);
  const evolutionNote = cleanStr(o.evolutionNote ?? o.note, 220) || undefined;
  const storyDate = cleanStr(o.storyDate ?? o.date, 120) || undefined;
  const headline = cleanStr(o.headline, 240) || undefined;

  if (
    !frozenGlobal &&
    !abilities &&
    !crystalCores &&
    personalAssets.length === 0 &&
    !base &&
    !vehicle &&
    !supplies &&
    !disaster &&
    !members &&
    !evolutionNote &&
    !storyDate &&
    !headline &&
    !o.evolutionTier
  ) {
    return undefined;
  }

  return {
    ...(subMode ? { subMode } : {}),
    ...(frozenGlobal ? { frozenGlobal } : {}),
    evolutionTier,
    ...(evolutionNote ? { evolutionNote } : {}),
    ...(abilities ? { abilities } : {}),
    ...(spaceStorage ? { spaceStorage } : {}),
    ...(crystalCores ? { crystalCores } : {}),
    ...(personalAssets.length > 0 ? { personalAssets } : {}),
    ...(base ? { base } : {}),
    ...(vehicle ? { vehicle } : {}),
    ...(supplies ? { supplies } : {}),
    ...(disaster ? { disaster } : {}),
    ...(members ? { members } : {}),
    ...(storyDate ? { storyDate } : {}),
    ...(headline ? { headline } : {}),
  };
}

export function mergeMvuApocalypseMeta(
  prev?: MvuApocalypseMeta,
  incoming?: MvuApocalypseMeta,
): MvuApocalypseMeta | undefined {
  if (!prev && !incoming) return undefined;
  if (!prev) return incoming;
  if (!incoming) return prev;

  return {
    ...prev,
    ...incoming,
    subMode: incoming.subMode || prev.subMode,
    frozenGlobal: incoming.frozenGlobal || prev.frozenGlobal,
    evolutionTier: incoming.evolutionTier || prev.evolutionTier,
    evolutionNote: incoming.evolutionNote || prev.evolutionNote,
    abilities:
      incoming.abilities && incoming.abilities.length > 0
        ? incoming.abilities
        : prev.abilities,
    spaceStorage: incoming.spaceStorage || prev.spaceStorage,
    crystalCores: incoming.crystalCores || prev.crystalCores,
    personalAssets:
      incoming.personalAssets && incoming.personalAssets.length > 0
        ? incoming.personalAssets
        : prev.personalAssets,
    base: incoming.base ? { ...(prev.base || {}), ...incoming.base } : prev.base,
    vehicle: incoming.vehicle
      ? { ...(prev.vehicle || {}), ...incoming.vehicle }
      : prev.vehicle,
    supplies: incoming.supplies
      ? { ...(prev.supplies || {}), ...incoming.supplies }
      : prev.supplies,
    disaster: incoming.disaster
      ? { ...(prev.disaster || {}), ...incoming.disaster }
      : prev.disaster,
    members:
      incoming.members && incoming.members.length > 0
        ? incoming.members
        : prev.members,
    storyDate: incoming.storyDate || prev.storyDate,
    headline: incoming.headline || prev.headline,
  };
}

export function ensureApocalypseSnapshotCoherence(
  snapshot: MvuSnapshot,
): MvuSnapshot {
  if (snapshot.apocalypse?.frozenGlobal) {
    return syncApocalypseSnapshotFromFrozenState(
      snapshot.apocalypse.frozenGlobal,
      snapshot,
      snapshot.destiny?.name,
    );
  }
  return snapshot;
}
