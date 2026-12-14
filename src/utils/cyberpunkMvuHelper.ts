import type {
  CyberpunkContactItem,
  CyberpunkContractItem,
  CyberpunkDistrictTier,
  CyberpunkFactionStanding,
  CyberpunkImplantSlot,
  CyberpunkProfile,
  MvuCyberpunkMeta,
  MvuSnapshot,
} from '../types/ark';
import {
  buildStarterCyberwareSlots,
  DEFAULT_CYBERPUNK_PROFILE,
  getCyberpunkDistrictMeta,
  getCyberpunkOriginMeta,
} from '../data/cyberpunkBuiltInLorebook';
import {
  repairApocalypseUpdateVariableText,
  type ApocalypseJsonPatchOp,
  type ApocalypseJsonPatchOpType,
} from './apocalypseMvuHelper';

// ═══════════════════════════════════════════════════════════════════════════
// CYBERPUNK 2099 — THIẾT BỊ ĐẦU CUỐI NEURAL-LINK MVU ENGINE
// ═══════════════════════════════════════════════════════════════════════════

const VALID_OPS = new Set<string>(['replace', 'delta', 'insert', 'add', 'remove']);

const CYBERPUNK_PATH_ROOTS = new Set<string>([
  'Thời gian & Khu vực',
  'Thời gian',
  'Khu vực',
  'Nhân vật chính',
  'Cấy Ghép Cyberware',
  'Cyberware',
  'Hợp Đồng & Nhiệm Vụ',
  'Hợp đồng',
  'Quan Hệ & Phe Phái',
  'Phe phái',
  'Trang bị',
  'Kho đồ',
  'Tài sản',
  'Bất động sản',
]);

const FIVE_MEGACORPS = [
  'Aether Corp',
  'BioSyn',
  'Kurosawa Heavy',
  'Nexus Net',
  'OmniBank',
] as const;

const cleanStr = (v: unknown, maxLen = 260): string => {
  if (typeof v === 'number' && Number.isFinite(v)) return String(v);
  if (typeof v !== 'string') return '';
  return v.replace(/\s+/g, ' ').trim().slice(0, maxLen);
};

const toNum = (v: unknown, fallback = 0): number => {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  const n = Number(String(v ?? '').replace(/[^\d.-]/g, ''));
  return Number.isFinite(n) ? n : fallback;
};

const clampNum = (
  v: unknown,
  min: number,
  max: number,
  fallback: number,
): number => {
  const n = toNum(v, fallback);
  return Math.max(min, Math.min(max, Math.round(n)));
};

export function formatCyberpunkCredits(amount: number): string {
  const safe = Math.round(Number.isFinite(amount) ? amount : 0);
  return `${safe.toLocaleString('vi-VN')} CR`;
}

export function getCyberpunkStandingLabel(rep: number): string {
  if (rep <= -60) return 'Truy sát';
  if (rep <= -25) return 'Thù địch';
  if (rep < 15) return 'Trung lập';
  if (rep < 50) return 'Hợp tác';
  if (rep < 80) return 'Tín nhiệm';
  return 'Đồng minh cốt lõi';
}

export function normalizeCyberpunkDistrictTier(
  raw: unknown,
  fallback: CyberpunkDistrictTier = 'Tầng Phố Neon',
): CyberpunkDistrictTier {
  const s = cleanStr(raw, 60).toLowerCase();
  if (!s) return fallback;
  if (/mây|may|thượng\s*tầng|cloud/i.test(s)) return 'Tầng Mây';
  if (/cống\s*ngầm|cong\s*ngam|hạ\s*tầng|undercity|chợ\s*đen/i.test(s)) {
    return 'Tầng Cống Ngầm';
  }
  if (/neon|phố|trung\s*tầng/i.test(s)) return 'Tầng Phố Neon';
  return fallback;
}

function computeTotalLoad(cw: MvuCyberpunkMeta['cyberware']): number {
  const sum =
    (cw.optics?.load || 0) +
    (cw.nervous?.load || 0) +
    (cw.weapon?.load || 0) +
    (cw.deck?.load || 0);
  return Math.max(0, Math.min(100, Math.round(sum)));
}

export function createDefaultCyberpunkMeta(
  profile?: CyberpunkProfile | null,
  mcName?: string,
): MvuCyberpunkMeta {
  const p = profile || DEFAULT_CYBERPUNK_PROFILE;
  const origin = getCyberpunkOriginMeta(p.originId);
  const district = getCyberpunkDistrictMeta(p.districtTier);
  const slots = buildStarterCyberwareSlots(p.starterCyberwareId);
  const alias = cleanStr(p.alias || mcName, 60) || 'V';

  const corporations: Record<string, CyberpunkFactionStanding> = {};
  for (const corp of FIVE_MEGACORPS) {
    const rep = origin.corpBias[corp] ?? 0;
    corporations[corp] = {
      rep,
      stance: getCyberpunkStandingLabel(rep),
    };
  }

  return {
    version: '2099',
    environment: {
      dateTime: '17/11/2099 · 23:15',
      districtTier: p.districtTier,
      location: district.locationDefault,
      weather: district.weatherDefault,
      alertLevel: 'Bình thường (NCPD không can thiệp)',
    },
    protagonist: {
      alias,
      origin: origin.label,
      credits: Math.max(0, Math.round(p.startingCredits)),
      streetCred: clampNum(p.startingStreetCred, 0, 100, 20),
      humanity: clampNum(p.startingHumanity, 0, 100, 78),
      health: 100,
      neuralHeat: 12,
      statusEffect:
        p.startingHumanity < 30
          ? 'Cảnh báo Loạn Thần Cyber (Ảo giác võng mạc)'
          : 'Tỉnh táo · Đồng bộ thần kinh ổn định',
    },
    cyberware: {
      optics: slots.optics,
      nervous: slots.nervous,
      weapon: slots.weapon,
      deck: slots.deck,
      totalLoad: slots.totalLoad,
      maxSafeLoad: 80,
      reserveChrome: {},
    },
    contracts: {
      active: [
        {
          id: 'gig_01',
          title: 'Cuộc gọi đêm từ Fixer Lão Quạ',
          fixer: 'Lão Quạ',
          rewardCredits: 6000,
          dangerLevel: 'Cao',
          status: 'Chờ xác nhận',
          objective:
            'Nghe điều kiện hợp đồng khẩn cấp trong đêm mưa axit và quyết định nhận hay thương lượng lại.',
        },
      ],
      completed: [],
    },
    factions: {
      corporations,
      gangs: {
        'Hắc Long Hội': { rep: 5, stance: 'Trung lập' },
        'Lưỡi Dao Đèn Đỏ': { rep: 0, stance: 'Trung lập' },
        'Bóng Ma Mạng': {
          rep: p.originId === 'netrunner' ? 20 : 0,
          stance: p.originId === 'netrunner' ? 'Hợp tác' : 'Trung lập',
        },
      },
      contacts: [
        {
          name: 'Lão Quạ',
          role: 'Fixer môi giới Khu 4',
          faction: 'Tự do · Tầng Phố Neon',
          trust: 30,
          note: 'Trả Credits sòng phẳng, luôn có việc mật của 5 Tập Đoàn.',
        },
        {
          name: 'Bác Sĩ Tĩnh (Dr. Lin)',
          role: 'Ripperdoc chợ đen Hẻm 9',
          faction: 'Tầng Cống Ngầm',
          trust: p.originId === 'ripperdoc' ? 50 : 25,
          note: 'Nhận chỉnh Cyberware, bẻ khóa DRM & bán thuốc ức chế Immunoblocker.',
        },
      ],
    },
    gear: { ...origin.startingGear },
    assets: {
      'Nơi ở':
        p.districtTier === 'Tầng Mây'
          ? 'Penthouse Tầng Mây · Quyền thuê Cao cấp'
          : p.districtTier === 'Tầng Cống Ngầm'
            ? 'Khoang ngủ Hẻm 9 · Tầng Cống Ngầm'
            : 'Căn hộ Studio Khu 4 · Tầng Phố Neon',
    },
  };
}

function sanitizeImplantSlot(raw: unknown): CyberpunkImplantSlot | null {
  if (!raw) return null;
  if (typeof raw === 'string') {
    const name = cleanStr(raw, 100);
    if (!name || /^(?:trống|chưa lắp|không|none|null|-)$/i.test(name)) {
      return null;
    }
    return { name, tier: 'Tiêu chuẩn', effect: '', load: 12 };
  }
  if (typeof raw !== 'object' || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  const name = cleanStr(r.name ?? r['Tên'] ?? r.ten, 100);
  if (!name || /^(?:trống|chưa lắp|không|none|null|-)$/i.test(name)) {
    return null;
  }
  return {
    name,
    tier: cleanStr(r.tier ?? r['Cấp'] ?? r['Phân hạng'], 48) || 'Tiêu chuẩn',
    effect: cleanStr(r.effect ?? r['Công dụng'] ?? r['Hiệu ứng'], 200),
    load: clampNum(r.load ?? r['Tải'] ?? r['Tải cấy ghép'], 0, 60, 12),
  };
}

function sanitizeContractItem(
  raw: unknown,
  idx: number,
): CyberpunkContractItem | null {
  if (!raw) return null;
  if (typeof raw === 'string') {
    const title = cleanStr(raw, 120);
    if (!title) return null;
    return {
      id: `gig_${idx + 1}`,
      title,
      fixer: 'Fixer',
      rewardCredits: 3000,
      dangerLevel: 'Trung Bình',
      status: 'Đang thực hiện',
      objective: title,
    };
  }
  if (typeof raw !== 'object' || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  const title = cleanStr(
    r.title ?? r['Tên hợp đồng'] ?? r['Tên'] ?? r.name,
    120,
  );
  if (!title) return null;
  return {
    id: cleanStr(r.id, 40) || `gig_${idx + 1}`,
    title,
    fixer: cleanStr(r.fixer ?? r['Fixer'] ?? r['Người giao'], 60) || 'Fixer',
    rewardCredits: Math.max(
      0,
      Math.round(toNum(r.rewardCredits ?? r['Tiền thưởng'] ?? r.reward, 0)),
    ),
    dangerLevel:
      cleanStr(r.dangerLevel ?? r['Độ nguy hiểm'] ?? r.danger, 36) ||
      'Trung Bình',
    status:
      cleanStr(r.status ?? r['Trạng thái'], 40) || 'Đang thực hiện',
    objective:
      cleanStr(r.objective ?? r['Mục tiêu'] ?? r['Mô tả'], 220) || title,
  };
}

function sanitizeFactionMap(
  raw: unknown,
  defaults: Record<string, CyberpunkFactionStanding>,
): Record<string, CyberpunkFactionStanding> {
  const out: Record<string, CyberpunkFactionStanding> = {};
  for (const [k, v] of Object.entries(defaults)) {
    out[k] = { ...v };
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [rawKey, val] of Object.entries(raw as Record<string, unknown>)) {
    const key = cleanStr(rawKey, 80);
    if (!key || key === '$meta') continue;
    if (typeof val === 'number' && Number.isFinite(val)) {
      const rep = clampNum(val, -100, 100, 0);
      out[key] = { rep, stance: getCyberpunkStandingLabel(rep) };
    } else if (val && typeof val === 'object' && !Array.isArray(val)) {
      const rec = val as Record<string, unknown>;
      const rep = clampNum(
        rec.rep ?? rec['Danh vọng'] ?? rec['Điểm'],
        -100,
        100,
        out[key]?.rep ?? 0,
      );
      const stance =
        cleanStr(rec.stance ?? rec['Thái độ'] ?? rec['Quan hệ'], 48) ||
        getCyberpunkStandingLabel(rep);
      const note = cleanStr(rec.note ?? rec['Ghi chú'], 160);
      out[key] = { rep, stance, ...(note ? { note } : {}) };
    } else if (typeof val === 'string' && val.trim()) {
      const rep = out[key]?.rep ?? 0;
      out[key] = { rep, stance: cleanStr(val, 48) };
    }
  }
  return out;
}

function sanitizeContacts(
  raw: unknown,
  fallback: CyberpunkContactItem[],
): CyberpunkContactItem[] {
  if (!raw) return fallback;
  const list: CyberpunkContactItem[] = [];
  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (!item || typeof item !== 'object') continue;
      const r = item as Record<string, unknown>;
      const name = cleanStr(r.name ?? r['Tên'], 80);
      if (!name) continue;
      list.push({
        name,
        role: cleanStr(r.role ?? r['Vai trò'], 80) || 'Liên lạc ngầm',
        faction: cleanStr(r.faction ?? r['Phe phái'], 80) || 'Tự do',
        trust: clampNum(r.trust ?? r['Tin cậy'] ?? r['Thiện cảm'], -100, 100, 0),
        note: cleanStr(r.note ?? r['Ghi chú'], 180),
      });
    }
  } else if (typeof raw === 'object') {
    for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
      const name = cleanStr(k, 80);
      if (!name || name === '$meta') continue;
      if (typeof v === 'string') {
        list.push({
          name,
          role: 'Liên lạc ngầm',
          faction: 'Tân Cửu Long',
          trust: 10,
          note: cleanStr(v, 180),
        });
      } else if (v && typeof v === 'object' && !Array.isArray(v)) {
        const r = v as Record<string, unknown>;
        list.push({
          name,
          role: cleanStr(r.role ?? r['Vai trò'], 80) || 'Liên lạc ngầm',
          faction: cleanStr(r.faction ?? r['Phe phái'], 80) || 'Tự do',
          trust: clampNum(r.trust ?? r['Tin cậy'] ?? r['Thiện cảm'], -100, 100, 0),
          note: cleanStr(r.note ?? r['Ghi chú'], 180),
        });
      }
    }
  }
  return list.length > 0 ? list.slice(0, 30) : fallback;
}

function sanitizeStrRecord(raw: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const key = cleanStr(k, 90);
    if (!key || key === '$meta') continue;
    const text =
      v !== null && typeof v === 'object'
        ? cleanStr(JSON.stringify(v), 200)
        : cleanStr(v, 200);
    if (text) out[key] = text;
  }
  return out;
}

export function sanitizeMvuCyberpunkMeta(raw: unknown): MvuCyberpunkMeta {
  const def = createDefaultCyberpunkMeta();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return def;
  const r = raw as Record<string, unknown>;

  const envRaw =
    (r.environment as Record<string, unknown>) ||
    (r['Thời gian & Khu vực'] as Record<string, unknown>) ||
    {};
  const proRaw =
    (r.protagonist as Record<string, unknown>) ||
    (r['Nhân vật chính'] as Record<string, unknown>) ||
    {};
  const cwRaw =
    (r.cyberware as Record<string, unknown>) ||
    (r['Cấy Ghép Cyberware'] as Record<string, unknown>) ||
    {};
  const ctRaw =
    (r.contracts as Record<string, unknown>) ||
    (r['Hợp Đồng & Nhiệm Vụ'] as Record<string, unknown>) ||
    {};
  const facRaw =
    (r.factions as Record<string, unknown>) ||
    (r['Quan Hệ & Phe Phái'] as Record<string, unknown>) ||
    {};

  const optics =
    'optics' in cwRaw || 'Thị giác' in cwRaw
      ? sanitizeImplantSlot(cwRaw.optics ?? cwRaw['Thị giác'])
      : def.cyberware.optics;
  const nervous =
    'nervous' in cwRaw || 'Thần kinh' in cwRaw
      ? sanitizeImplantSlot(cwRaw.nervous ?? cwRaw['Thần kinh'])
      : def.cyberware.nervous;
  const weapon =
    'weapon' in cwRaw || 'Vũ khí' in cwRaw
      ? sanitizeImplantSlot(cwRaw.weapon ?? cwRaw['Vũ khí'])
      : def.cyberware.weapon;
  const deck =
    'deck' in cwRaw || 'Hệ điều hành Deck' in cwRaw
      ? sanitizeImplantSlot(cwRaw.deck ?? cwRaw['Hệ điều hành Deck'])
      : def.cyberware.deck;

  const cwObj: MvuCyberpunkMeta['cyberware'] = {
    optics,
    nervous,
    weapon,
    deck,
    totalLoad: 0,
    maxSafeLoad: clampNum(cwRaw.maxSafeLoad ?? cwRaw['Ngưỡng tải an toàn'], 40, 100, 80),
    reserveChrome: sanitizeStrRecord(cwRaw.reserveChrome ?? cwRaw['Linh kiện dự phòng']),
  };
  cwObj.totalLoad = computeTotalLoad(cwObj);

  const rawActiveContracts = ctRaw.active ?? ctRaw['Đang nhận'];
  const activeContracts: CyberpunkContractItem[] = Array.isArray(rawActiveContracts)
    ? rawActiveContracts
        .map((c, idx) => sanitizeContractItem(c, idx))
        .filter((x): x is CyberpunkContractItem => Boolean(x))
    : rawActiveContracts && typeof rawActiveContracts === 'object'
      ? Object.entries(rawActiveContracts as Record<string, unknown>)
          .map(([k, v], idx) =>
            typeof v === 'object' && v !== null
              ? sanitizeContractItem({ title: k, ...(v as Record<string, unknown>) }, idx)
              : sanitizeContractItem({ title: k, objective: String(v || '') }, idx),
          )
          .filter((x): x is CyberpunkContractItem => Boolean(x))
      : def.contracts.active;

  const rawCompleted = ctRaw.completed ?? ctRaw['Đã hoàn thành'];
  const completed: string[] = Array.isArray(rawCompleted)
    ? rawCompleted.map((x) => cleanStr(x, 120)).filter(Boolean).slice(0, 40)
    : [];

  const humanity = clampNum(
    proRaw.humanity ?? proRaw['Nhân Tính'],
    0,
    100,
    def.protagonist.humanity,
  );
  const rawStatus =
    cleanStr(proRaw.statusEffect ?? proRaw['Trạng thái'], 160) ||
    (humanity < 30
      ? 'Cảnh báo Loạn Thần Cyber (Ảo giác võng mạc · Cần Immunoblocker)'
      : 'Ổn định');

  return {
    version: '2099',
    environment: {
      dateTime:
        cleanStr(
          envRaw.dateTime ?? envRaw['Ngày Giờ'] ?? envRaw['Ngày/Giờ'],
          80,
        ) || def.environment.dateTime,
      districtTier: normalizeCyberpunkDistrictTier(
        envRaw.districtTier ?? envRaw['Tầng đô thị'],
        def.environment.districtTier,
      ),
      location:
        cleanStr(envRaw.location ?? envRaw['Địa điểm'], 140) ||
        def.environment.location,
      weather:
        cleanStr(envRaw.weather ?? envRaw['Thời tiết'], 120) ||
        def.environment.weather,
      alertLevel:
        cleanStr(envRaw.alertLevel ?? envRaw['Cảnh báo An ninh'], 100) ||
        def.environment.alertLevel,
    },
    protagonist: {
      alias:
        cleanStr(proRaw.alias ?? proRaw['Biệt danh'], 60) ||
        def.protagonist.alias,
      origin:
        cleanStr(proRaw.origin ?? proRaw['Xuất thân'], 80) ||
        def.protagonist.origin,
      credits: Math.max(
        0,
        Math.round(toNum(proRaw.credits ?? proRaw['Credits'], def.protagonist.credits)),
      ),
      streetCred: clampNum(
        proRaw.streetCred ?? proRaw['Uy tín Đường phố'],
        0,
        100,
        def.protagonist.streetCred,
      ),
      humanity,
      health: clampNum(proRaw.health ?? proRaw['Sinh lực'], 0, 100, 100),
      neuralHeat: clampNum(proRaw.neuralHeat ?? proRaw['Nhiệt thần kinh'], 0, 100, 12),
      statusEffect: rawStatus,
    },
    cyberware: cwObj,
    contracts: {
      active: activeContracts,
      completed,
    },
    factions: {
      corporations: sanitizeFactionMap(
        facRaw.corporations ?? facRaw['Tập Đoàn'],
        def.factions.corporations,
      ),
      gangs: sanitizeFactionMap(
        facRaw.gangs ?? facRaw['Băng Đảng'],
        def.factions.gangs,
      ),
      contacts: sanitizeContacts(
        facRaw.contacts ?? facRaw['Sổ Liên Lạc'],
        def.factions.contacts,
      ),
    },
    gear:
      r.gear || r['Trang bị']
        ? sanitizeStrRecord(r.gear ?? r['Trang bị'])
        : def.gear,
    assets:
      r.assets || r['Tài sản'] || r['Bất động sản']
        ? sanitizeStrRecord(r.assets ?? r['Tài sản'] ?? r['Bất động sản'])
        : def.assets,
    ...(typeof r.lastPatchAnalysis === 'string' && r.lastPatchAnalysis.trim()
      ? { lastPatchAnalysis: cleanStr(r.lastPatchAnalysis, 400) }
      : {}),
  };
}

export function mergeMvuCyberpunkMeta(
  prev?: MvuCyberpunkMeta | null,
  incoming?: MvuCyberpunkMeta | null,
): MvuCyberpunkMeta | undefined {
  if (!prev && !incoming) return undefined;
  if (!prev) return incoming ? sanitizeMvuCyberpunkMeta(incoming) : undefined;
  if (!incoming) return sanitizeMvuCyberpunkMeta(prev);
  return sanitizeMvuCyberpunkMeta({
    ...prev,
    ...incoming,
    environment: { ...prev.environment, ...incoming.environment },
    protagonist: { ...prev.protagonist, ...incoming.protagonist },
    cyberware: {
      ...prev.cyberware,
      ...incoming.cyberware,
      reserveChrome: {
        ...prev.cyberware.reserveChrome,
        ...incoming.cyberware.reserveChrome,
      },
    },
    contracts: {
      active:
        incoming.contracts.active.length > 0
          ? incoming.contracts.active
          : prev.contracts.active,
      completed:
        incoming.contracts.completed.length >= prev.contracts.completed.length
          ? incoming.contracts.completed
          : prev.contracts.completed,
    },
    factions: {
      corporations: {
        ...prev.factions.corporations,
        ...incoming.factions.corporations,
      },
      gangs: { ...prev.factions.gangs, ...incoming.factions.gangs },
      contacts:
        incoming.factions.contacts.length > 0
          ? incoming.factions.contacts
          : prev.factions.contacts,
    },
    gear:
      Object.keys(incoming.gear || {}).length > 0 ? incoming.gear : prev.gear,
    assets:
      Object.keys(incoming.assets || {}).length > 0
        ? incoming.assets
        : prev.assets,
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// VIETNAMESE JSON TREE <-> MvuCyberpunkMeta CONVERSION FOR JSONPATCH
// ═══════════════════════════════════════════════════════════════════════════

function metaToPatchTree(meta: MvuCyberpunkMeta): Record<string, unknown> {
  const corps: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(meta.factions.corporations)) {
    corps[k] = {
      'Danh vọng': v.rep,
      'Thái độ': v.stance,
      ...(v.note ? { 'Ghi chú': v.note } : {}),
    };
  }
  const gangs: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(meta.factions.gangs)) {
    gangs[k] = {
      'Danh vọng': v.rep,
      'Thái độ': v.stance,
      ...(v.note ? { 'Ghi chú': v.note } : {}),
    };
  }
  const contacts: Record<string, unknown> = {};
  for (const c of meta.factions.contacts) {
    contacts[c.name] = {
      'Vai trò': c.role,
      'Phe phái': c.faction,
      'Tin cậy': c.trust,
      'Ghi chú': c.note,
    };
  }
  const activeContracts: Record<string, unknown> = {};
  for (const g of meta.contracts.active) {
    activeContracts[g.title] = {
      id: g.id,
      Fixer: g.fixer,
      'Tiền thưởng': g.rewardCredits,
      'Độ nguy hiểm': g.dangerLevel,
      'Trạng thái': g.status,
      'Mục tiêu': g.objective,
    };
  }
  const slotToObj = (slot: CyberpunkImplantSlot | null) =>
    slot
      ? {
          Tên: slot.name,
          'Phân hạng': slot.tier,
          'Công dụng': slot.effect,
          Tải: slot.load,
        }
      : null;

  return {
    'Thời gian & Khu vực': {
      'Ngày Giờ': meta.environment.dateTime,
      'Tầng đô thị': meta.environment.districtTier,
      'Địa điểm': meta.environment.location,
      'Thời tiết': meta.environment.weather,
      'Cảnh báo An ninh': meta.environment.alertLevel,
    },
    'Nhân vật chính': {
      'Biệt danh': meta.protagonist.alias,
      'Xuất thân': meta.protagonist.origin,
      Credits: meta.protagonist.credits,
      'Uy tín Đường phố': meta.protagonist.streetCred,
      'Nhân Tính': meta.protagonist.humanity,
      'Sinh lực': meta.protagonist.health,
      'Nhiệt thần kinh': meta.protagonist.neuralHeat,
      'Trạng thái': meta.protagonist.statusEffect,
    },
    'Cấy Ghép Cyberware': {
      'Thị giác': slotToObj(meta.cyberware.optics),
      'Thần kinh': slotToObj(meta.cyberware.nervous),
      'Vũ khí': slotToObj(meta.cyberware.weapon),
      'Hệ điều hành Deck': slotToObj(meta.cyberware.deck),
      'Ngưỡng tải an toàn': meta.cyberware.maxSafeLoad,
      'Linh kiện dự phòng': { ...meta.cyberware.reserveChrome },
    },
    'Hợp Đồng & Nhiệm Vụ': {
      'Đang nhận': activeContracts,
      'Đã hoàn thành': [...meta.contracts.completed],
    },
    'Quan Hệ & Phe Phái': {
      'Tập Đoàn': corps,
      'Băng Đảng': gangs,
      'Sổ Liên Lạc': contacts,
    },
    'Trang bị': { ...meta.gear },
    'Tài sản': { ...(meta.assets || {}) },
  };
}

function decodePointerSegment(seg: string): string {
  return seg.replace(/~1/g, '/').replace(/~0/g, '~');
}

function normalizePathSegments(path: string): string[] {
  const segs = String(path || '')
    .split('/')
    .filter((s, idx) => !(idx === 0 && s === ''))
    .map(decodePointerSegment);
  if (segs.length === 0) return [];
  // Normalize common root aliases
  const rootMap: Record<string, string> = {
    'Thời gian': 'Thời gian & Khu vực',
    'Khu vực': 'Thời gian & Khu vực',
    Cyberware: 'Cấy Ghép Cyberware',
    'Hợp đồng': 'Hợp Đồng & Nhiệm Vụ',
    'Phe phái': 'Quan Hệ & Phe Phái',
    'Kho đồ': 'Trang bị',
    'Bất động sản': 'Tài sản',
  };
  if (rootMap[segs[0]]) {
    segs[0] = rootMap[segs[0]];
  }
  return segs;
}

const DANGEROUS_CP_PATCH_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function applySinglePatchOp(
  tree: Record<string, unknown>,
  op: ApocalypseJsonPatchOp,
): void {
  const segs = normalizePathSegments(op.path);
  if (segs.length === 0 || segs[0] === '$meta') return;
  if (segs.some((s) => DANGEROUS_CP_PATCH_KEYS.has(s))) return;

  let cursor: unknown = tree;
  for (let i = 0; i < segs.length - 1; i += 1) {
    const key = segs[i];
    if (Array.isArray(cursor)) {
      const idx = Number(key);
      if (!Number.isInteger(idx) || idx < 0 || idx >= cursor.length) return;
      cursor = cursor[idx];
    } else if (cursor && typeof cursor === 'object') {
      const obj = cursor as Record<string, unknown>;
      if (!(key in obj) || obj[key] === null || typeof obj[key] !== 'object') {
        if (op.op === 'remove') return;
        obj[key] = {};
      }
      cursor = obj[key];
    } else {
      return;
    }
  }

  const last = segs[segs.length - 1];
  if (Array.isArray(cursor)) {
    if (op.op === 'remove') {
      const idx = Number(last);
      if (Number.isInteger(idx) && idx >= 0 && idx < cursor.length) {
        cursor.splice(idx, 1);
      } else if (op.value !== undefined) {
        const found = cursor.indexOf(op.value);
        if (found >= 0) cursor.splice(found, 1);
      }
    } else if (op.op === 'add' || op.op === 'insert') {
      if (last === '-' || !Number.isInteger(Number(last))) {
        cursor.push(op.value);
      } else {
        cursor.splice(Math.max(0, Number(last)), 0, op.value);
      }
    } else if (op.op === 'replace') {
      const idx = Number(last);
      if (Number.isInteger(idx) && idx >= 0 && idx < cursor.length) {
        cursor[idx] = op.value;
      }
    }
    return;
  }

  if (!cursor || typeof cursor !== 'object') return;
  const target = cursor as Record<string, unknown>;

  if (op.op === 'remove') {
    delete target[last];
    return;
  }

  if (op.op === 'delta') {
    const prevNum = toNum(target[last], 0);
    const deltaVal = toNum(op.value, 0);
    target[last] = prevNum + deltaVal;
    return;
  }

  if (op.op === 'replace' || op.op === 'add' || op.op === 'insert') {
    if (
      Array.isArray(target[last]) &&
      (op.op === 'add' || op.op === 'insert') &&
      !Array.isArray(op.value)
    ) {
      (target[last] as unknown[]).push(op.value);
    } else {
      target[last] = op.value;
    }
  }
}

export function extractCyberpunkJsonPatchFromText(
  rawText: string,
  options?: { requireClosed?: boolean },
): { ops: ApocalypseJsonPatchOp[]; analysis: string } {
  try {
    const repaired = repairApocalypseUpdateVariableText(rawText);
    if (!repaired) return { ops: [], analysis: '' };

    if (options?.requireClosed && !/<\/UpdateVariable\s*>/i.test(repaired)) {
      return { ops: [], analysis: '' };
    }

    const analysisMatch = repaired.match(/<Analysis\b[^>]*>([\s\S]*?)<\/Analysis\s*>/i);
    const analysis = analysisMatch ? cleanStr(analysisMatch[1], 400) : '';

    const patchMatches = Array.from(
      repaired.matchAll(/<JSONPatch\b[^>]*>([\s\S]*?)<\/JSONPatch\s*>/gi),
    );
    const rawBlocks = patchMatches.map((m) => m[1]);
    if (rawBlocks.length === 0) {
      const uvMatch = repaired.match(
        /<UpdateVariable\b[^>]*>([\s\S]*?)(?:<\/UpdateVariable\s*>|$)/i,
      );
      if (uvMatch && uvMatch[1].includes('[')) {
        rawBlocks.push(uvMatch[1]);
      }
    }

    const ops: ApocalypseJsonPatchOp[] = [];
    for (const blk of rawBlocks) {
      const cleaned = blk
        .replace(/```(?:json)?/gi, '')
        .replace(/```/g, '')
        .replace(/,\s*([}\]])/g, '$1')
        .trim();
      const start = cleaned.indexOf('[');
      const end = cleaned.lastIndexOf(']');
      if (start < 0 || end <= start) continue;
      try {
        const parsed = JSON.parse(cleaned.slice(start, end + 1));
        if (!Array.isArray(parsed)) continue;
        for (const entry of parsed) {
          if (!entry || typeof entry !== 'object') continue;
          const rec = entry as Record<string, unknown>;
          const opName = String(rec.op || '').trim().toLowerCase();
          const path = String(rec.path || '').trim();
          if (!VALID_OPS.has(opName) || !path) continue;
          ops.push({
            op: opName as ApocalypseJsonPatchOpType,
            path,
            value: rec.value,
          });
        }
      } catch {
        // Ignore malformed chunk
      }
    }

    return { ops, analysis };
  } catch {
    return { ops: [], analysis: '' };
  }
}

export function isCyberpunkJsonPatchOps(ops: ApocalypseJsonPatchOp[]): boolean {
  if (!Array.isArray(ops) || ops.length === 0) return false;
  return ops.some((o) => {
    const root = normalizePathSegments(o.path)[0];
    return Boolean(root && CYBERPUNK_PATH_ROOTS.has(root));
  });
}

export function applyCyberpunkJsonPatch(
  baseMeta: MvuCyberpunkMeta,
  ops: ApocalypseJsonPatchOp[],
  analysis?: string,
): MvuCyberpunkMeta {
  try {
    const tree = metaToPatchTree(baseMeta);
    for (const op of Array.isArray(ops) ? ops : []) {
      try {
        applySinglePatchOp(tree, op);
      } catch {
        // Safely skip malformed individual patch op
      }
    }
    const next = sanitizeMvuCyberpunkMeta(tree);
    // Keep Cyberpsychosis warning synced automatically whenever Humanity drops below 30%
    if (
      next.protagonist.humanity < 30 &&
      !/loạn\s*thần|ảo\s*giác|cyberpsychosis/i.test(next.protagonist.statusEffect)
    ) {
      next.protagonist.statusEffect =
        'Cảnh báo Loạn Thần Cyber (<30% Nhân Tính · Xuất hiện ảo giác)';
    }
    return {
      ...next,
      ...(analysis?.trim()
        ? { lastPatchAnalysis: cleanStr(analysis, 400) }
        : baseMeta.lastPatchAnalysis
          ? { lastPatchAnalysis: baseMeta.lastPatchAnalysis }
          : {}),
    };
  } catch {
    return baseMeta;
  }
}

export function syncCyberpunkSnapshotFromMeta(
  meta: MvuCyberpunkMeta,
  baseSnapshot?: MvuSnapshot | null,
  mcName?: string,
): MvuSnapshot {
  const safeMeta = sanitizeMvuCyberpunkMeta(meta);
  const alias = safeMeta.protagonist.alias || mcName || 'V';
  return {
    ...(baseSnapshot || {}),
    destiny: {
      ...(baseSnapshot?.destiny || {}),
      name: alias,
      title: safeMeta.protagonist.origin,
      realm: `${safeMeta.environment.districtTier} · Uy tín ${safeMeta.protagonist.streetCred}`,
      aptitude: `Tải Cyberware ${safeMeta.cyberware.totalLoad}/${safeMeta.cyberware.maxSafeLoad}% · Nhân Tính ${safeMeta.protagonist.humanity}%`,
      fortune: formatCyberpunkCredits(safeMeta.protagonist.credits),
      location: safeMeta.environment.location,
      bodyStatus: safeMeta.protagonist.statusEffect,
      faction: 'Tân Cửu Long 2099',
    },
    vitals: {
      ...(baseSnapshot?.vitals || {}),
      hp: { current: safeMeta.protagonist.health, max: 100, label: 'Sinh lực' },
      currency: formatCyberpunkCredits(safeMeta.protagonist.credits),
      reputation: `Uy tín ${safeMeta.protagonist.streetCred}/100`,
      condition: safeMeta.protagonist.statusEffect,
    },
    techniques: [],
    inventory: Object.entries(safeMeta.gear || {}).map(([name, effect]) => ({
      name,
      category: 'Trang bị',
      quantity: '1',
      effect,
    })),
    relations: safeMeta.factions.contacts.map((c) => ({
      name: c.name,
      role: c.role,
      realm: c.faction,
      affinity: c.trust,
      attitude: getCyberpunkStandingLabel(c.trust),
      statusNote: c.note,
    })),
    objectives: safeMeta.contracts.active.map((g) => ({
      title: `${g.title} (${formatCyberpunkCredits(g.rewardCredits)})`,
      status: /hoàn\s*thành|xong/i.test(g.status)
        ? ('completed' as const)
        : /thất\s*bại|hủy/i.test(g.status)
          ? ('failed' as const)
          : ('active' as const),
      detail: `[${g.dangerLevel} · ${g.fixer} · ${g.status}] ${g.objective}`,
    })),
    rumors: baseSnapshot?.rumors || [],
    cyberpunk: safeMeta,
    ...(baseSnapshot?.portraitImage
      ? { portraitImage: baseSnapshot.portraitImage }
      : {}),
  };
}

export function createInitialCyberpunkMvuSnapshot(
  profile?: CyberpunkProfile | null,
  mcName?: string,
): MvuSnapshot {
  const meta = createDefaultCyberpunkMeta(profile, mcName);
  return syncCyberpunkSnapshotFromMeta(meta, null, mcName);
}

export function buildCyberpunkMvuPromptDirective(options: {
  mcName: string;
  previousMvu: MvuSnapshot | null;
  profile?: CyberpunkProfile | null;
  storyAuditBlock?: string;
}): string {
  const baseMeta =
    options.previousMvu?.cyberpunk ||
    createDefaultCyberpunkMeta(options.profile, options.mcName);
  const currentTree = metaToPatchTree(baseMeta);

  return [
    '[HỆ THỐNG MVU CHUYÊN BIỆT — THIẾT BỊ ĐẦU CUỐI NEURAL-LINK (CYBERPUNK 2099)]',
    'Sau khi kết thúc phần chính văn Sci-Fi Noir, BẮT BUỘC xuất đúng 1 khối `<UpdateVariable>` chứa `<Analysis>` và `<JSONPatch>` theo chuẩn JSON Patch 5 phép toán (`replace`, `delta`, `insert`, `add`, `remove`) để đồng bộ mọi biến động thực tế của lượt này:',
    '- `delta`: cộng/trừ số nguyên (VD: `Credits`, `Uy tín Đường phố`, `Nhân Tính`, `Sinh lực`, `Nhiệt thần kinh`, `Danh vọng` Tập Đoàn / Băng Đảng).',
    '- `replace`: cập nhật chuỗi hoặc thay thiết bị trong 4 khe Cyberware (`Thị giác`, `Thần kinh`, `Vũ khí`, `Hệ điều hành Deck`), thời gian, tầng đô thị, địa điểm, thời tiết, trạng thái hợp đồng, `/Tài sản/<Tên tài sản>`.',
    '- `add` / `insert`: thêm hợp đồng Fixer mới, liên lạc NPC mới, trang bị/chip dữ liệu mới, hoặc tài sản sở hữu mới vào `/Tài sản/<Tên tài sản>` (căn hộ, xe bay AV, mô tô, safehouse, ví lạnh, cổ phần).',
    '- `remove`: xóa vật phẩm đã dùng hết (VD: ống Immunoblocker đã tiêm), tài sản đã bán/mất, hoặc hợp đồng đã kết thúc.',
    '',
    'CẢNH BÁO NGƯỠNG LOẠN THẦN CYBER: Nếu `/Nhân vật chính/Nhân Tính` tụt xuống dưới 30%, BẮT BUỘC mô tả triệu chứng ảo giác/mất kiểm soát trong chính văn và cập nhật `/Nhân vật chính/Trạng thái` tương ứng.',
    '',
    'TRẠNG THÁI ĐẦU CUỐI NEURAL-LINK HIỆN TẠI (chỉ xuất patch cho các trường thực sự thay đổi trong lượt này):',
    JSON.stringify(currentTree),
    ...(options.storyAuditBlock ? ['', options.storyAuditBlock] : []),
    '',
    'Định dạng BẮT BUỘC ở cuối lượt (trước `<lk_choices>`):',
    '<UpdateVariable>',
    '<Analysis>Tóm tắt ngắn gọn 1–2 câu các thay đổi Credits, Nhân Tính, Cyberware, Hợp đồng hoặc Danh vọng.</Analysis>',
    '<JSONPatch>',
    '[',
    '  { "op": "replace", "path": "/Thời gian & Khu vực/Ngày Giờ", "value": "17/11/2099 · 23:35" },',
    '  { "op": "delta", "path": "/Nhân vật chính/Credits", "value": -200 },',
    '  { "op": "delta", "path": "/Nhân vật chính/Nhân Tính", "value": -4 },',
    '  { "op": "replace", "path": "/Hợp Đồng & Nhiệm Vụ/Đang nhận/Hộp Đen BioSyn", "value": { "Fixer": "Lão Quạ", "Tiền thưởng": 6000, "Độ nguy hiểm": "Cao", "Trạng thái": "Đang thực hiện", "Mục tiêu": "Thu hồi hộp đen trước khi đội Kurosawa khóa hiện trường" } }',
    ']',
    '</JSONPatch>',
    '</UpdateVariable>',
    'Tuyệt đối xuất JSON mảng hợp lệ, không dư dấu phẩy cuối.',
  ].join('\n');
}
