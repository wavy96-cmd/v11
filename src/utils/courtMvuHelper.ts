import type {
  MvuCourtConfidant,
  MvuCourtEstateItem,
  MvuCourtFactionMember,
  MvuCourtMeta,
  MvuCourtSchemeItem,
  MvuCourtTrack,
} from '../types/ark';

function cleanStr(val: unknown, maxLen = 240): string {
  if (typeof val !== 'string') {
    if (typeof val === 'number' && Number.isFinite(val)) return String(val);
    return '';
  }
  const s = val.replace(/\s+/g, ' ').trim();
  return s.length > maxLen ? `${s.slice(0, maxLen - 1)}…` : s;
}

function clampScore(val: unknown, fallback: number, min = 0, max = 100): number {
  const n =
    typeof val === 'number'
      ? val
      : typeof val === 'string'
        ? Number(val.replace(/[^\d.-]/g, ''))
        : NaN;
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function normalizeKey(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function normalizeCourtTrack(raw: unknown): MvuCourtTrack {
  const s = cleanStr(raw, 60);
  if (/(?:hậu\s*cung|hau\s*cung|phi\s*tần|cung\s*đấu|hoàng\s*cung|tần\s*phi)/i.test(s)) {
    return 'Hậu Cung';
  }
  if (/(?:quan\s*trường|quan\s*truong|triều\s*đình|triều\s*cục|đông\s*cung|mưu\s*sĩ|hàn\s*lâm|ngự\s*sử)/i.test(s)) {
    return 'Quan Trường';
  }
  return 'Nội Trạch · Gia Tộc';
}

export function getDefaultPrestigeMetricName(track: MvuCourtTrack): 'Thánh Sủng' | 'Uy Tín' {
  return track === 'Hậu Cung' ? 'Thánh Sủng' : 'Uy Tín';
}

export function getDefaultPrestigeLabel(
  prestige: number,
  metricName: 'Thánh Sủng' | 'Uy Tín',
): string {
  if (metricName === 'Thánh Sủng') {
    if (prestige >= 85) return 'Độc Chiếm Thánh Tâm · Quyền Khuynh Hậu Cung';
    if (prestige >= 68) return 'Thánh Quyến Thâm Hậu · Lục Cung Kính Sợ';
    if (prestige >= 48) return 'Đắc Sủng Ổn Định · Có Tiếng Nói';
    if (prestige >= 28) return 'Ẩn Nhẫn Tự Bảo · Chờ Thời Tiến Thân';
    return 'Bạc Phận Thất Sủng · Bước Đi Như Trên Băng Mỏng';
  }
  if (prestige >= 85) return 'Danh Chấn Kinh Thành · Nhất Ngôn Cửu Đỉnh';
  if (prestige >= 68) return 'Uy Vọng Hiển Hách · Chưởng Khống Đại Cục';
  if (prestige >= 48) return 'Đứng Vững Chân Trụ · Được Trọng Vọng';
  if (prestige >= 28) return 'Từng Bước Gây Dựng · Lặng Lẽ Tích Thế';
  return 'Thế Cô Lực Mỏng · Cần Ẩn Nhẫn Giữ Mình';
}

function sanitizeFactionMembers(raw: unknown): MvuCourtFactionMember[] {
  if (!Array.isArray(raw)) return [];
  const out: MvuCourtFactionMember[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const name = cleanStr(rec.name ?? rec.character ?? rec.npc, 80);
    if (!name) continue;
    const key = normalizeKey(name);
    if (!key || seen.has(key)) continue;
    seen.add(key);

    const trust = clampScore(rec.trust ?? rec.tinNhiem ?? rec.affinity, 45);
    const suspicion = clampScore(rec.suspicion ?? rec.canhGiac ?? rec.wariness, 30);
    const title = cleanStr(rec.title ?? rec.rank ?? rec.role, 80);
    const faction = cleanStr(rec.faction ?? rec.camp ?? rec.phePhai, 90);
    const stance =
      cleanStr(rec.stance ?? rec.alignment ?? rec.lapTruong, 40) ||
      (suspicion >= 70
        ? 'Đối địch'
        : suspicion >= 50 && trust < 45
          ? 'Dè chừng'
          : trust >= 70 && suspicion <= 35
            ? 'Đồng minh'
            : 'Trung lập');
    const note = cleanStr(rec.note ?? rec.summary ?? rec.detail, 220);

    out.push({
      name,
      ...(title ? { title } : {}),
      ...(faction ? { faction } : {}),
      trust,
      suspicion,
      ...(stance ? { stance } : {}),
      ...(note ? { note } : {}),
    });
    if (out.length >= 16) break;
  }
  return out;
}

function sanitizeConfidants(raw: unknown): MvuCourtConfidant[] {
  if (!Array.isArray(raw)) return [];
  const out: MvuCourtConfidant[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const name = cleanStr(rec.name ?? rec.person, 80);
    if (!name) continue;
    const key = normalizeKey(name);
    if (!key || seen.has(key)) continue;
    seen.add(key);

    const role = cleanStr(rec.role ?? rec.title ?? rec.position, 80) || 'Tâm phúc';
    const loyalty = clampScore(rec.loyalty ?? rec.trungThanh ?? rec.trust, 78);
    const specialty = cleanStr(rec.specialty ?? rec.skill ?? rec.soTruong, 100);
    const assignment = cleanStr(rec.assignment ?? rec.task ?? rec.mission, 140);
    const status = cleanStr(rec.status, 80);

    out.push({
      name,
      role,
      loyalty,
      ...(specialty ? { specialty } : {}),
      ...(assignment ? { assignment } : {}),
      ...(status ? { status } : {}),
    });
    if (out.length >= 14) break;
  }
  return out;
}

function sanitizeEstates(raw: unknown): MvuCourtEstateItem[] {
  if (!Array.isArray(raw)) return [];
  const out: MvuCourtEstateItem[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const name = cleanStr(rec.name ?? rec.title ?? rec.asset, 100);
    if (!name) continue;
    const key = normalizeKey(name);
    if (!key || seen.has(key)) continue;
    seen.add(key);

    const kind = cleanStr(rec.kind ?? rec.type ?? rec.category, 60) || 'Sản nghiệp';
    const valueLabel = cleanStr(rec.valueLabel ?? rec.value ?? rec.scale, 80);
    const yieldLabel = cleanStr(rec.yieldLabel ?? rec.income ?? rec.yield, 80);
    const status = cleanStr(rec.status, 70);
    const note = cleanStr(rec.note ?? rec.description, 200);

    out.push({
      name,
      kind,
      ...(valueLabel ? { valueLabel } : {}),
      ...(yieldLabel ? { yieldLabel } : {}),
      ...(status ? { status } : {}),
      ...(note ? { note } : {}),
    });
    if (out.length >= 16) break;
  }
  return out;
}

function sanitizeSchemes(raw: unknown): MvuCourtSchemeItem[] {
  if (!Array.isArray(raw)) return [];
  const out: MvuCourtSchemeItem[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const title = cleanStr(rec.title ?? rec.name ?? rec.clue, 120);
    if (!title) continue;
    const key = normalizeKey(title);
    if (!key || seen.has(key)) continue;
    seen.add(key);

    const kind = cleanStr(rec.kind ?? rec.type, 50) || 'Mưu cục';
    const stage = cleanStr(rec.stage ?? rec.status ?? rec.progress, 70) || 'Đang bày cục';
    const riskLevel = cleanStr(rec.riskLevel ?? rec.risk, 40);
    const target = cleanStr(rec.target ?? rec.subject, 90);
    const note = cleanStr(rec.note ?? rec.detail ?? rec.summary, 240);

    out.push({
      title,
      ...(kind ? { kind } : {}),
      stage,
      ...(riskLevel ? { riskLevel } : {}),
      ...(target ? { target } : {}),
      ...(note ? { note } : {}),
    });
    if (out.length >= 16) break;
  }
  return out;
}

export function sanitizeMvuCourtMeta(
  raw: Record<string, unknown>,
): MvuCourtMeta | undefined {
  const track = normalizeCourtTrack(raw.track ?? raw.route ?? raw.loTuyen);
  const rankTitle = cleanStr(raw.rankTitle ?? raw.title ?? raw.rank ?? raw.phamHam, 120);
  const rankGrade = cleanStr(raw.rankGrade ?? raw.grade ?? raw.phamCap, 80);
  const residence = cleanStr(raw.residence ?? raw.palace ?? raw.courtyard ?? raw.phuDe, 100);
  const patron = cleanStr(raw.patron ?? raw.backer ?? raw.hauThuan, 120);
  const prestige = clampScore(
    raw.prestige ?? raw.favor ?? raw.uyTin ?? raw.thanhSung,
    35,
  );
  const rawMetricName = cleanStr(raw.prestigeMetricName ?? raw.metricName, 40);
  const prestigeMetricName: 'Thánh Sủng' | 'Uy Tín' =
    /thánh\s*sủng|thanh\s*sung|sủng/i.test(rawMetricName)
      ? 'Thánh Sủng'
      : /uy\s*tín|uy\s*tin/i.test(rawMetricName)
        ? 'Uy Tín'
        : getDefaultPrestigeMetricName(track);
  const prestigeLabel =
    cleanStr(raw.prestigeLabel ?? raw.favorLabel, 110) ||
    getDefaultPrestigeLabel(prestige, prestigeMetricName);
  const silverLabel = cleanStr(raw.silverLabel ?? raw.silver ?? raw.nganPhieu, 90);
  const dowrySummary = cleanStr(raw.dowrySummary ?? raw.estateSummary ?? raw.cuaHoiMon, 160);
  const storyDate = cleanStr(raw.storyDate ?? raw.date ?? raw.timeLabel, 90);
  const headline = cleanStr(raw.headline ?? raw.news ?? raw.courtNews, 240);

  const factions = sanitizeFactionMembers(raw.factions ?? raw.courtFigures ?? raw.phePhai);
  const confidants = sanitizeConfidants(raw.confidants ?? raw.servants ?? raw.spies ?? raw.tamPhuc);
  const estates = sanitizeEstates(raw.estates ?? raw.assets ?? raw.sanNghiep);
  const schemes = sanitizeSchemes(raw.schemes ?? raw.clues ?? raw.plots ?? raw.muuCuc);

  const hasContent =
    Boolean(rankTitle || rankGrade || patron || silverLabel || dowrySummary || headline) ||
    factions.length > 0 ||
    confidants.length > 0 ||
    estates.length > 0 ||
    schemes.length > 0;

  if (!hasContent) return undefined;

  return {
    track,
    rankTitle: rankTitle || '',
    ...(rankGrade ? { rankGrade } : {}),
    ...(residence ? { residence } : {}),
    patron: patron || '',
    prestige,
    prestigeLabel,
    prestigeMetricName,
    ...(silverLabel ? { silverLabel } : {}),
    ...(dowrySummary ? { dowrySummary } : {}),
    ...(storyDate ? { storyDate } : {}),
    ...(headline ? { headline } : {}),
    ...(factions.length > 0 ? { factions } : {}),
    ...(confidants.length > 0 ? { confidants } : {}),
    ...(estates.length > 0 ? { estates } : {}),
    ...(schemes.length > 0 ? { schemes } : {}),
  };
}

function mergeByKey<T>(
  prev: T[] | undefined,
  inc: T[] | undefined,
  getKey: (item: T) => string,
  mergeItem: (oldItem: T, newItem: T) => T,
  maxItems: number,
): T[] | undefined {
  const prevList = Array.isArray(prev) ? prev : [];
  const incList = Array.isArray(inc) ? inc : [];
  if (prevList.length === 0 && incList.length === 0) return undefined;
  if (incList.length === 0) return prevList.slice(0, maxItems);
  if (prevList.length === 0) return incList.slice(0, maxItems);

  const map = new Map<string, T>();
  const order: string[] = [];
  for (const item of prevList) {
    const k = getKey(item);
    if (!k) continue;
    map.set(k, item);
    order.push(k);
  }
  for (const item of incList) {
    const k = getKey(item);
    if (!k) continue;
    const existing = map.get(k);
    if (existing) {
      map.set(k, mergeItem(existing, item));
    } else {
      map.set(k, item);
      order.push(k);
    }
  }
  return order
    .map((k) => map.get(k))
    .filter((v): v is T => Boolean(v))
    .slice(0, maxItems);
}

export function mergeMvuCourtMeta(
  prev?: MvuCourtMeta,
  incoming?: MvuCourtMeta,
): MvuCourtMeta | undefined {
  if (!prev && !incoming) return undefined;
  if (!prev) return incoming;
  if (!incoming) return prev;

  const track = incoming.track || prev.track;
  const prestige = Number.isFinite(incoming.prestige) ? incoming.prestige : prev.prestige;
  const prestigeMetricName =
    incoming.prestigeMetricName || prev.prestigeMetricName || getDefaultPrestigeMetricName(track);

  const factions = mergeByKey(
    prev.factions,
    incoming.factions,
    (f) => normalizeKey(f.name),
    (oldItem, newItem) => ({
      name: newItem.name || oldItem.name,
      title: newItem.title || oldItem.title,
      faction: newItem.faction || oldItem.faction,
      trust: Number.isFinite(newItem.trust) ? newItem.trust : oldItem.trust,
      suspicion: Number.isFinite(newItem.suspicion) ? newItem.suspicion : oldItem.suspicion,
      stance: newItem.stance || oldItem.stance,
      note: newItem.note || oldItem.note,
    }),
    16,
  );

  const confidants = mergeByKey(
    prev.confidants,
    incoming.confidants,
    (c) => normalizeKey(c.name),
    (oldItem, newItem) => ({
      name: newItem.name || oldItem.name,
      role: newItem.role || oldItem.role,
      loyalty: Number.isFinite(newItem.loyalty) ? newItem.loyalty : oldItem.loyalty,
      specialty: newItem.specialty || oldItem.specialty,
      assignment: newItem.assignment || oldItem.assignment,
      status: newItem.status || oldItem.status,
    }),
    14,
  );

  const estates = mergeByKey(
    prev.estates,
    incoming.estates,
    (e) => normalizeKey(e.name),
    (oldItem, newItem) => ({
      name: newItem.name || oldItem.name,
      kind: newItem.kind || oldItem.kind,
      valueLabel: newItem.valueLabel || oldItem.valueLabel,
      yieldLabel: newItem.yieldLabel || oldItem.yieldLabel,
      status: newItem.status || oldItem.status,
      note: newItem.note || oldItem.note,
    }),
    16,
  );

  const schemes = mergeByKey(
    prev.schemes,
    incoming.schemes,
    (s) => normalizeKey(s.title),
    (oldItem, newItem) => ({
      title: newItem.title || oldItem.title,
      kind: newItem.kind || oldItem.kind,
      stage: newItem.stage || oldItem.stage,
      riskLevel: newItem.riskLevel || oldItem.riskLevel,
      target: newItem.target || oldItem.target,
      note: newItem.note || oldItem.note,
    }),
    16,
  );

  return {
    track,
    rankTitle: incoming.rankTitle || prev.rankTitle,
    ...(incoming.rankGrade || prev.rankGrade
      ? { rankGrade: incoming.rankGrade || prev.rankGrade }
      : {}),
    ...(incoming.residence || prev.residence
      ? { residence: incoming.residence || prev.residence }
      : {}),
    patron: incoming.patron || prev.patron,
    prestige,
    prestigeLabel:
      incoming.prestigeLabel ||
      prev.prestigeLabel ||
      getDefaultPrestigeLabel(prestige, prestigeMetricName),
    prestigeMetricName,
    ...(incoming.silverLabel || prev.silverLabel
      ? { silverLabel: incoming.silverLabel || prev.silverLabel }
      : {}),
    ...(incoming.dowrySummary || prev.dowrySummary
      ? { dowrySummary: incoming.dowrySummary || prev.dowrySummary }
      : {}),
    ...(incoming.storyDate || prev.storyDate
      ? { storyDate: incoming.storyDate || prev.storyDate }
      : {}),
    ...(incoming.headline || prev.headline
      ? { headline: incoming.headline || prev.headline }
      : {}),
    ...(factions && factions.length > 0 ? { factions } : {}),
    ...(confidants && confidants.length > 0 ? { confidants } : {}),
    ...(estates && estates.length > 0 ? { estates } : {}),
    ...(schemes && schemes.length > 0 ? { schemes } : {}),
  };
}
