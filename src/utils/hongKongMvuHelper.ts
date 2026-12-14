import type {
  MvuHongKongBrother,
  MvuHongKongBusiness,
  MvuHongKongMeta,
  MvuHongKongPoliceHeat,
  MvuHongKongRank,
  MvuHongKongTerritory,
  MvuHongKongTriadFaction,
} from '../types/ark';

export const HONG_KONG_RANK_ORDER: readonly MvuHongKongRank[] = [
  'Tứ Cửu',
  'Thảo Hài',
  'Bạch Chỉ Phiến',
  'Hồng Côn',
  'Phó Sơn Chủ',
  'Long Đầu',
] as const;

export const HONG_KONG_RANK_CODE: Record<MvuHongKongRank, string> = {
  'Tứ Cửu': '49',
  'Thảo Hài': '432',
  'Bạch Chỉ Phiến': '415',
  'Hồng Côn': '426',
  'Phó Sơn Chủ': '438',
  'Long Đầu': '489',
};

function cleanStr(val: unknown, maxLen = 220): string {
  if (typeof val === 'number' && Number.isFinite(val)) return String(val);
  if (typeof val !== 'string') return '';
  return val.replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

function clampScore(val: unknown, min: number, max: number, fallback: number): number {
  const num =
    typeof val === 'number'
      ? val
      : typeof val === 'string'
        ? Number(val.replace(/[^\d.-]/g, ''))
        : NaN;
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

function parseHkdNumber(val: unknown): number | undefined {
  if (typeof val === 'number' && Number.isFinite(val)) {
    return Math.max(0, Math.round(val));
  }
  if (typeof val !== 'string') return undefined;
  const raw = val.trim();
  if (!raw) return undefined;
  const lower = raw.toLowerCase();
  const baseMatch = lower.match(/([\d.,]+)/);
  if (!baseMatch) return undefined;
  let numericStr = baseMatch[1];
  // Handle thousand separators like 120,000 or 120.000
  if (/^\d{1,3}([.,]\d{3})+$/.test(numericStr)) {
    numericStr = numericStr.replace(/[.,]/g, '');
  } else {
    numericStr = numericStr.replace(/,/g, '');
  }
  let num = Number(numericStr);
  if (!Number.isFinite(num)) return undefined;
  if (/(?:triệu|tr\b|m\b|million)/i.test(lower)) {
    num *= 1_000_000;
  } else if (/(?:vạn)/i.test(lower)) {
    num *= 10_000;
  } else if (/(?:nghìn|ngàn|k\b)/i.test(lower)) {
    num *= 1_000;
  }
  return Math.max(0, Math.round(num));
}

export function formatHkdAmount(amount?: number, fallbackLabel?: string): string {
  if (typeof amount === 'number' && Number.isFinite(amount)) {
    return `HK$ ${Math.max(0, Math.round(amount)).toLocaleString('en-US')}`;
  }
  const clean = cleanStr(fallbackLabel, 60);
  if (clean) {
    return /hk\$/i.test(clean) ? clean : `HK$ ${clean}`;
  }
  return 'HK$ 0';
}

export function normalizeHongKongRank(raw: unknown): MvuHongKongRank {
  const text = cleanStr(raw, 80).toLowerCase();
  if (!text) return 'Tứ Cửu';
  if (/long\s*đầu|489|tọa\s*quán|chưởng\s*đà\s*tổng|dragon\s*head/i.test(text)) {
    return 'Long Đầu';
  }
  if (/phó\s*sơn\s*chủ|438|nhị\s*lộ\s*nguyên\s*soái|phó\s*long\s*đầu/i.test(text)) {
    return 'Phó Sơn Chủ';
  }
  if (/hồng\s*côn|426|đường\s*chủ|song\s*hoa\s*hồng\s*côn|red\s*pole/i.test(text)) {
    return 'Hồng Côn';
  }
  if (/bạch\s*chỉ\s*phiến|415|quân\s*sư|white\s*paper\s*fan/i.test(text)) {
    return 'Bạch Chỉ Phiến';
  }
  if (/thảo\s*hài|432|straw\s*sandal|liên\s*lạc/i.test(text)) {
    return 'Thảo Hài';
  }
  return 'Tứ Cửu';
}

export function getHongKongRankIndex(rank: MvuHongKongRank): number {
  const idx = HONG_KONG_RANK_ORDER.indexOf(rank);
  return idx >= 0 ? idx : 0;
}

export function getDefaultPoliceHeatLabel(level: number): string {
  if (level >= 80) return 'Báo động càn quét';
  if (level >= 55) return 'Bám đuôi sát sao';
  if (level >= 30) return 'Đang để mắt';
  return 'Êm ấm · Ngoài tầm ngắm';
}

function normalizeKey(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function sanitizeMvuHongKongMeta(
  raw: Record<string, unknown>,
): MvuHongKongMeta | undefined {
  if (!raw || typeof raw !== 'object') return undefined;

  const societyName = cleanStr(
    raw.societyName ?? raw.triad ?? raw.gang ?? raw.faction,
    80,
  );
  const branchName = cleanStr(raw.branchName ?? raw.branch ?? raw.hall, 80);
  const rank = normalizeHongKongRank(raw.rank ?? raw.rankTitle ?? raw.position);
  const streetAlias = cleanStr(raw.streetAlias ?? raw.alias ?? raw.nickname, 80);
  const reputation = clampScore(
    raw.reputation ?? raw.streetRep ?? raw.prestige,
    0,
    100,
    25,
  );
  const reputationLabel = cleanStr(raw.reputationLabel, 80) || undefined;
  const brotherhood = clampScore(
    raw.brotherhood ?? raw.loyalty ?? raw.morale,
    0,
    100,
    60,
  );
  const brotherhoodLabel = cleanStr(raw.brotherhoodLabel, 80) || undefined;

  const cashHkd =
    parseHkdNumber(raw.cashHkd ?? raw.cash ?? raw.hkd ?? raw.money) ??
    parseHkdNumber(raw.cashLabel);
  const cashLabel =
    cleanStr(raw.cashLabel, 60) ||
    (cashHkd !== undefined ? formatHkdAmount(cashHkd) : undefined);

  const rawPersonalAssets =
    raw.personalAssets ??
    raw.taiSanCaNhan ??
    raw.holdings ??
    raw.valuables ??
    raw.luxuryItems;
  const personalAssets: string[] = [];
  const seenPersonalAssets = new Set<string>();
  const personalCandidates = Array.isArray(rawPersonalAssets)
    ? rawPersonalAssets
    : typeof rawPersonalAssets === 'string'
      ? rawPersonalAssets.split(/[\n,;•|]+/)
      : [];
  for (const item of personalCandidates) {
    const text = cleanStr(item, 90);
    if (!text) continue;
    const key = normalizeKey(text);
    if (seenPersonalAssets.has(key)) continue;
    seenPersonalAssets.add(key);
    personalAssets.push(text);
    if (personalAssets.length >= 12) break;
  }

  const storyDate = cleanStr(raw.storyDate ?? raw.date ?? raw.timeLabel, 80) || undefined;
  const headline = cleanStr(raw.headline ?? raw.brief ?? raw.summary, 180) || undefined;

  const rawTerritories = Array.isArray(raw.territories ?? raw.districts ?? raw.turf)
    ? ((raw.territories ?? raw.districts ?? raw.turf) as unknown[])
    : [];
  const territories: MvuHongKongTerritory[] = [];
  const seenTerritories = new Set<string>();
  for (const item of rawTerritories) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const name = cleanStr(rec.name ?? rec.district, 70);
    if (!name) continue;
    const key = normalizeKey(name);
    if (seenTerritories.has(key)) continue;
    seenTerritories.add(key);
    territories.push({
      name,
      status: cleanStr(rec.status ?? rec.state, 60) || 'Đang hoạt động',
      controlPct: clampScore(rec.controlPct ?? rec.control ?? rec.share, 0, 100, 35),
      ...(cleanStr(rec.incomeLabel ?? rec.income, 60)
        ? { incomeLabel: cleanStr(rec.incomeLabel ?? rec.income, 60) }
        : {}),
      ...(cleanStr(rec.note ?? rec.desc, 140)
        ? { note: cleanStr(rec.note ?? rec.desc, 140) }
        : {}),
    });
  }

  const rawBusinesses = Array.isArray(raw.businesses ?? raw.properties ?? raw.assets)
    ? ((raw.businesses ?? raw.properties ?? raw.assets) as unknown[])
    : [];
  const businesses: MvuHongKongBusiness[] = [];
  const seenBusinesses = new Set<string>();
  for (const item of rawBusinesses) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const name = cleanStr(rec.name ?? rec.title, 80);
    if (!name) continue;
    const key = normalizeKey(name);
    if (seenBusinesses.has(key)) continue;
    seenBusinesses.add(key);
    businesses.push({
      name,
      kind: cleanStr(rec.kind ?? rec.type ?? rec.category, 50) || 'Cơ sở kinh doanh',
      ...(cleanStr(rec.district ?? rec.location, 60)
        ? { district: cleanStr(rec.district ?? rec.location, 60) }
        : {}),
      ...(cleanStr(rec.revenueLabel ?? rec.revenue ?? rec.income, 60)
        ? { revenueLabel: cleanStr(rec.revenueLabel ?? rec.revenue ?? rec.income, 60) }
        : {}),
      ...(cleanStr(rec.status, 60) ? { status: cleanStr(rec.status, 60) } : {}),
      ...(cleanStr(rec.note ?? rec.desc, 140)
        ? { note: cleanStr(rec.note ?? rec.desc, 140) }
        : {}),
    });
  }

  const rawBrothers = Array.isArray(raw.brothers ?? raw.crew ?? raw.lieutenants)
    ? ((raw.brothers ?? raw.crew ?? raw.lieutenants) as unknown[])
    : [];
  const brothers: MvuHongKongBrother[] = [];
  const seenBrothers = new Set<string>();
  for (const item of rawBrothers) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const name = cleanStr(rec.name ?? rec.alias, 70);
    if (!name) continue;
    const key = normalizeKey(name);
    if (seenBrothers.has(key)) continue;
    seenBrothers.add(key);
    brothers.push({
      name,
      ...(cleanStr(rec.role ?? rec.title, 60)
        ? { role: cleanStr(rec.role ?? rec.title, 60) }
        : {}),
      loyalty: clampScore(rec.loyalty ?? rec.trust ?? rec.bond, 0, 100, 70),
      ...(cleanStr(rec.status, 80) ? { status: cleanStr(rec.status, 80) } : {}),
      ...(cleanStr(rec.note ?? rec.desc, 140)
        ? { note: cleanStr(rec.note ?? rec.desc, 140) }
        : {}),
    });
  }

  const rawFactions = Array.isArray(raw.factions ?? raw.societies ?? raw.triads)
    ? ((raw.factions ?? raw.societies ?? raw.triads) as unknown[])
    : [];
  const factions: MvuHongKongTriadFaction[] = [];
  const seenFactions = new Set<string>();
  for (const item of rawFactions) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const name = cleanStr(rec.name, 70);
    if (!name) continue;
    const key = normalizeKey(name);
    if (seenFactions.has(key)) continue;
    seenFactions.add(key);
    factions.push({
      name,
      relation: cleanStr(rec.relation ?? rec.stance ?? rec.status, 50) || 'Hòa hoãn',
      relationScore: clampScore(rec.relationScore ?? rec.score ?? rec.affinity, -100, 100, 0),
      ...(cleanStr(rec.leader ?? rec.boss, 60)
        ? { leader: cleanStr(rec.leader ?? rec.boss, 60) }
        : {}),
      ...(cleanStr(rec.turf ?? rec.district, 80)
        ? { turf: cleanStr(rec.turf ?? rec.district, 80) }
        : {}),
      ...(cleanStr(rec.note ?? rec.desc, 140)
        ? { note: cleanStr(rec.note ?? rec.desc, 140) }
        : {}),
    });
  }

  let policeHeat: MvuHongKongPoliceHeat | undefined;
  const rawHeat = raw.policeHeat ?? raw.police ?? raw.heat;
  if (rawHeat && typeof rawHeat === 'object') {
    const rec = rawHeat as Record<string, unknown>;
    const level = clampScore(rec.level ?? rec.heat ?? rec.alert, 0, 100, 15);
    policeHeat = {
      level,
      agency: cleanStr(rec.agency ?? rec.unit, 70) || 'O记 (OCTB) / ICAC',
      statusLabel:
        cleanStr(rec.statusLabel ?? rec.status, 70) || getDefaultPoliceHeatLabel(level),
      ...(cleanStr(rec.alertNote ?? rec.note ?? rec.detail, 160)
        ? { alertNote: cleanStr(rec.alertNote ?? rec.note ?? rec.detail, 160) }
        : {}),
    };
  } else if (typeof rawHeat === 'number' && Number.isFinite(rawHeat)) {
    const level = clampScore(rawHeat, 0, 100, 15);
    policeHeat = {
      level,
      agency: 'O记 (OCTB) / ICAC',
      statusLabel: getDefaultPoliceHeatLabel(level),
    };
  }

  const hasContent =
    Boolean(societyName) ||
    Boolean(branchName) ||
    Boolean(streetAlias) ||
    Boolean(headline) ||
    cashHkd !== undefined ||
    personalAssets.length > 0 ||
    territories.length > 0 ||
    businesses.length > 0 ||
    brothers.length > 0 ||
    factions.length > 0 ||
    Boolean(policeHeat) ||
    raw.rank !== undefined;

  if (!hasContent) return undefined;

  return {
    ...(societyName ? { societyName } : {}),
    ...(branchName ? { branchName } : {}),
    rank,
    ...(streetAlias ? { streetAlias } : {}),
    reputation,
    ...(reputationLabel ? { reputationLabel } : {}),
    brotherhood,
    ...(brotherhoodLabel ? { brotherhoodLabel } : {}),
    ...(cashHkd !== undefined ? { cashHkd } : {}),
    ...(cashLabel ? { cashLabel } : {}),
    ...(personalAssets.length > 0 ? { personalAssets } : {}),
    ...(storyDate ? { storyDate } : {}),
    ...(headline ? { headline } : {}),
    ...(territories.length > 0 ? { territories } : {}),
    ...(businesses.length > 0 ? { businesses } : {}),
    ...(brothers.length > 0 ? { brothers } : {}),
    ...(factions.length > 0 ? { factions } : {}),
    ...(policeHeat ? { policeHeat } : {}),
  };
}

function mergeByName<T extends { name: string }>(
  prevList: T[] | undefined,
  incList: T[] | undefined,
  mergeItem: (prev: T, inc: T) => T,
): T[] | undefined {
  const prev = Array.isArray(prevList) ? prevList : [];
  const inc = Array.isArray(incList) ? incList : [];
  if (prev.length === 0 && inc.length === 0) return undefined;
  if (inc.length === 0) return prev;
  if (prev.length === 0) return inc;

  const out: T[] = prev.map((item) => ({ ...item }));
  const indexByKey = new Map<string, number>();
  out.forEach((item, i) => indexByKey.set(normalizeKey(item.name), i));

  for (const nextItem of inc) {
    const key = normalizeKey(nextItem.name);
    const existingIdx = indexByKey.get(key);
    if (existingIdx !== undefined) {
      out[existingIdx] = mergeItem(out[existingIdx], nextItem);
    } else {
      indexByKey.set(key, out.length);
      out.push({ ...nextItem });
    }
  }
  return out;
}

export function mergeMvuHongKongMeta(
  prev?: MvuHongKongMeta,
  inc?: MvuHongKongMeta,
): MvuHongKongMeta | undefined {
  if (!prev && !inc) return undefined;
  if (!prev) return inc;
  if (!inc) return prev;

  const mergedTerritories = mergeByName(prev.territories, inc.territories, (a, b) => ({
    ...a,
    ...b,
    incomeLabel: b.incomeLabel || a.incomeLabel,
    note: b.note || a.note,
  }));

  const mergedBusinesses = mergeByName(prev.businesses, inc.businesses, (a, b) => ({
    ...a,
    ...b,
    district: b.district || a.district,
    revenueLabel: b.revenueLabel || a.revenueLabel,
    status: b.status || a.status,
    note: b.note || a.note,
  }));

  const mergedBrothers = mergeByName(prev.brothers, inc.brothers, (a, b) => ({
    ...a,
    ...b,
    role: b.role || a.role,
    status: b.status || a.status,
    note: b.note || a.note,
  }));

  const mergedFactions = mergeByName(prev.factions, inc.factions, (a, b) => ({
    ...a,
    ...b,
    leader: b.leader || a.leader,
    turf: b.turf || a.turf,
    note: b.note || a.note,
  }));

  const mergedHeat: MvuHongKongPoliceHeat | undefined =
    inc.policeHeat || prev.policeHeat
      ? {
          level: inc.policeHeat?.level ?? prev.policeHeat?.level ?? 15,
          agency: inc.policeHeat?.agency || prev.policeHeat?.agency || 'O记 (OCTB) / ICAC',
          statusLabel:
            inc.policeHeat?.statusLabel ||
            prev.policeHeat?.statusLabel ||
            getDefaultPoliceHeatLabel(inc.policeHeat?.level ?? prev.policeHeat?.level ?? 15),
          ...(inc.policeHeat?.alertNote || prev.policeHeat?.alertNote
            ? { alertNote: inc.policeHeat?.alertNote || prev.policeHeat?.alertNote }
            : {}),
        }
      : undefined;

  const cashHkd = inc.cashHkd !== undefined ? inc.cashHkd : prev.cashHkd;
  const cashLabel =
    inc.cashLabel ||
    (cashHkd !== undefined ? formatHkdAmount(cashHkd) : prev.cashLabel);

  return {
    ...(inc.societyName || prev.societyName
      ? { societyName: inc.societyName || prev.societyName }
      : {}),
    ...(inc.branchName || prev.branchName
      ? { branchName: inc.branchName || prev.branchName }
      : {}),
    rank: inc.rank || prev.rank,
    ...(inc.streetAlias || prev.streetAlias
      ? { streetAlias: inc.streetAlias || prev.streetAlias }
      : {}),
    reputation: inc.reputation ?? prev.reputation,
    ...(inc.reputationLabel || prev.reputationLabel
      ? { reputationLabel: inc.reputationLabel || prev.reputationLabel }
      : {}),
    brotherhood: inc.brotherhood ?? prev.brotherhood,
    ...(inc.brotherhoodLabel || prev.brotherhoodLabel
      ? { brotherhoodLabel: inc.brotherhoodLabel || prev.brotherhoodLabel }
      : {}),
    ...(cashHkd !== undefined ? { cashHkd } : {}),
    ...(cashLabel ? { cashLabel } : {}),
    ...((inc.personalAssets && inc.personalAssets.length > 0) ||
    (prev.personalAssets && prev.personalAssets.length > 0)
      ? {
          personalAssets: Array.from(
            new Map(
              [...(prev.personalAssets || []), ...(inc.personalAssets || [])].map(
                (item) => [normalizeKey(item), item],
              ),
            ).values(),
          ).slice(0, 12),
        }
      : {}),
    ...(inc.storyDate || prev.storyDate
      ? { storyDate: inc.storyDate || prev.storyDate }
      : {}),
    ...(inc.headline || prev.headline
      ? { headline: inc.headline || prev.headline }
      : {}),
    ...(mergedTerritories ? { territories: mergedTerritories } : {}),
    ...(mergedBusinesses ? { businesses: mergedBusinesses } : {}),
    ...(mergedBrothers ? { brothers: mergedBrothers } : {}),
    ...(mergedFactions ? { factions: mergedFactions } : {}),
    ...(mergedHeat ? { policeHeat: mergedHeat } : {}),
  };
}
