import type {
  DouluoEraId,
  MvuDouluoBattleArmor,
  MvuDouluoButterflyEvent,
  MvuDouluoDomainItem,
  MvuDouluoFactionStanding,
  MvuDouluoGodhood,
  MvuDouluoMartialSoul,
  MvuDouluoMecha,
  MvuDouluoMeta,
  MvuDouluoRingColor,
  MvuDouluoSoulBone,
  MvuDouluoSoulBoneSlot,
  MvuDouluoSoulRing,
  MvuDouluoSoulTool,
} from '../types/ark';

function pickStr(
  rec: Record<string, unknown>,
  keys: string[],
  maxLen = 160,
): string | undefined {
  for (const k of keys) {
    const v = rec[k];
    if (typeof v === 'string' && v.trim()) {
      return v.replace(/\s+/g, ' ').trim().slice(0, maxLen);
    }
    if (typeof v === 'number' && Number.isFinite(v)) {
      return String(v);
    }
  }
  return undefined;
}

function clampInt(
  raw: unknown,
  min: number,
  max: number,
  fallback?: number,
): number | undefined {
  if (raw === null || raw === undefined || raw === '') return fallback;
  const n =
    typeof raw === 'number'
      ? raw
      : Number(String(raw).replace(/[^0-9.\-]/g, ''));
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function normKey(s: string): string {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function normalizeDouluoEra(raw: unknown): DouluoEraId | undefined {
  const s = normKey(String(raw || ''));
  if (!s) return undefined;
  if (
    s.includes('douluo 3') ||
    s.includes('dau 3') ||
    s.includes('long vuong') ||
    s.includes('duong vu lan') ||
    s.includes('phan 3') ||
    s === '3'
  ) {
    return 'douluo_3';
  }
  if (
    s.includes('douluo 2') ||
    s.includes('dau 2') ||
    s.includes('tuyet the duong mon') ||
    s.includes('hoac vu hao') ||
    s.includes('phan 2') ||
    s === '2'
  ) {
    return 'douluo_2';
  }
  if (
    s.includes('douluo 1') ||
    s.includes('dau 1') ||
    s.includes('duong tam') ||
    s.includes('phan 1') ||
    s === '1'
  ) {
    return 'douluo_1';
  }
  return undefined;
}

export function resolveDouluoRankTitle(rank: number): string {
  if (rank >= 150) return 'Thần Vương';
  if (rank >= 140) return 'Chuẩn Thần Vương';
  if (rank >= 130) return 'Nhất Cấp Thần';
  if (rank >= 120) return 'Nhị Cấp Thần';
  if (rank >= 110) return 'Tam Cấp Thần';
  if (rank >= 100) return 'Thần Quan';
  if (rank >= 99) return 'Cực Hạn Đấu La';
  if (rank >= 95) return 'Siêu Cấp Đấu La';
  if (rank >= 91) return 'Phong Hào Đấu La';
  if (rank >= 81) return 'Hồn Đấu La';
  if (rank >= 71) return 'Hồn Thánh';
  if (rank >= 61) return 'Hồn Đế';
  if (rank >= 51) return 'Hồn Vương';
  if (rank >= 41) return 'Hồn Tông';
  if (rank >= 31) return 'Hồn Tôn';
  if (rank >= 21) return 'Đại Hồn Sư';
  if (rank >= 11) return 'Hồn Sư';
  return 'Hồn Sĩ';
}

export function normalizeDouluoRingColor(
  rawColor: unknown,
  ageYears?: number,
): MvuDouluoRingColor {
  const s = normKey(String(rawColor || ''));
  if (s.includes('than kim') || s.includes('god')) return 'Thần Kim';
  if (s.includes('cam kim') || s.includes('hung thu') || s.includes('orange')) {
    return 'Cam Kim';
  }
  if (
    s.includes('vang kim') ||
    s.includes('trieu nam') ||
    s.includes('bach kim') ||
    s.includes('gold')
  ) {
    return 'Vàng Kim';
  }
  if (s.includes('do') || s.includes('huyet') || s.includes('red')) return 'Đỏ';
  if (s.includes('den') || s.includes('hac') || s.includes('black')) return 'Đen';
  if (s.includes('tim') || s.includes('tu') || s.includes('purple')) return 'Tím';
  if (s.includes('vang') || s.includes('hoang') || s.includes('yellow')) return 'Vàng';
  if (s.includes('trang') || s.includes('bach') || s.includes('white')) return 'Trắng';

  if (typeof ageYears === 'number' && Number.isFinite(ageYears)) {
    if (ageYears >= 1_000_000) return 'Vàng Kim';
    if (ageYears >= 200_000) return 'Cam Kim';
    if (ageYears >= 100_000) return 'Đỏ';
    if (ageYears >= 10_000) return 'Đen';
    if (ageYears >= 1_000) return 'Tím';
    if (ageYears >= 100) return 'Vàng';
  }
  return 'Vàng';
}

function normalizeSoulBoneSlot(raw: unknown): MvuDouluoSoulBoneSlot {
  const s = normKey(String(raw || ''));
  if (s.includes('ngoai phu') || s.includes('external') || s.includes('bat chu') || s.includes('canh')) {
    return 'Ngoại Phụ';
  }
  if (s.includes('dau') || s.includes('head') || s.includes('so')) return 'Đầu';
  if (s.includes('than') || s.includes('nguc') || s.includes('torso')) return 'Thân mình';
  if (s.includes('tay trai') || s.includes('ta ti') || s.includes('left arm')) return 'Tay trái';
  if (s.includes('tay phai') || s.includes('huu ti') || s.includes('right arm')) return 'Tay phải';
  if (s.includes('chan trai') || s.includes('ta thoi') || s.includes('left leg')) return 'Chân trái';
  if (s.includes('chan phai') || s.includes('huu thoi') || s.includes('right leg')) return 'Chân phải';
  return 'Ngoại Phụ';
}

function parseSoulRing(raw: unknown, idx: number): MvuDouluoSoulRing | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  const index = clampInt(r.index ?? r.thuTu ?? r.order ?? r.slot, 1, 12, idx + 1) ?? idx + 1;
  const ageYears = clampInt(r.ageYears ?? r.years ?? r.soNam, 1, 10_000_000);
  const ageLabel =
    pickStr(r, ['ageLabel', 'age', 'nienHan', 'tuVi'], 48) ||
    (ageYears ? `${ageYears.toLocaleString('vi-VN')} năm` : 'Chưa rõ');
  const color = normalizeDouluoRingColor(
    r.color ?? r.mau ?? r.mauSac,
    ageYears,
  );
  const goldStripes = clampInt(
    r.goldStripes ?? r.vanVang ?? r.stripes,
    0,
    9,
  );
  const sourceBeast = pickStr(r, ['sourceBeast', 'beast', 'honThu', 'nguon'], 72);
  const skillName =
    pickStr(r, ['skillName', 'skill', 'honKy', 'name', 'ten'], 80) ||
    `Đệ ${index} Hồn Kỹ`;
  const skillDesc = pickStr(r, ['skillDesc', 'desc', 'effect', 'moTa'], 200);
  return {
    index,
    ...(ageYears !== undefined ? { ageYears } : {}),
    ageLabel,
    color,
    ...(goldStripes !== undefined && goldStripes > 0 ? { goldStripes } : {}),
    ...(sourceBeast ? { sourceBeast } : {}),
    skillName,
    ...(skillDesc ? { skillDesc } : {}),
  };
}

function parseMartialSoul(raw: unknown): MvuDouluoMartialSoul | null {
  if (typeof raw === 'string' && raw.trim()) {
    return {
      name: raw.trim().slice(0, 72),
      quality: 'Ưu tú',
      rings: [],
    };
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  const name = pickStr(r, ['name', 'ten', 'martialSoul', 'voHon'], 72);
  if (!name) return null;
  const quality =
    pickStr(r, ['quality', 'phamChat', 'grade', 'tier'], 48) || 'Ưu tú';
  const category = pickStr(r, ['category', 'kind', 'loai'], 48);
  const extremeAttribute = pickStr(
    r,
    ['extremeAttribute', 'attribute', 'thuocTinh', 'cucHan'],
    64,
  );
  const isAwakenedTrueBody = Boolean(
    r.isAwakenedTrueBody ?? r.trueBody ?? r.chanThan,
  );
  const note = pickStr(r, ['note', 'moTa', 'desc'], 180);
  const rawRings = Array.isArray(r.rings)
    ? r.rings
    : Array.isArray(r.soulRings)
      ? r.soulRings
      : Array.isArray(r.honHoan)
        ? r.honHoan
        : [];
  const rings: MvuDouluoSoulRing[] = [];
  rawRings.forEach((item, i) => {
    const parsed = parseSoulRing(item, i);
    if (parsed) rings.push(parsed);
  });
  rings.sort((a, b) => a.index - b.index);

  return {
    name,
    quality,
    ...(category ? { category } : {}),
    ...(extremeAttribute ? { extremeAttribute } : {}),
    ...(isAwakenedTrueBody ? { isAwakenedTrueBody: true } : {}),
    ...(note ? { note } : {}),
    rings: rings.slice(0, 10),
  };
}

function parseSoulBone(raw: unknown): MvuDouluoSoulBone | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  const name = pickStr(r, ['name', 'ten', 'boneName'], 80);
  if (!name) return null;
  const slot = normalizeSoulBoneSlot(r.slot ?? r.viTri ?? r.position ?? name);
  const ageLabel =
    pickStr(r, ['ageLabel', 'age', 'nienHan'], 48) || 'Vạn năm';
  const skillName = pickStr(r, ['skillName', 'skill', 'kyNang'], 80);
  const effect = pickStr(r, ['effect', 'desc', 'moTa', 'note'], 180);
  return {
    slot,
    name,
    ageLabel,
    ...(skillName ? { skillName } : {}),
    ...(effect ? { effect } : {}),
  };
}

function parseStringList(raw: unknown, maxItems = 10): string[] | undefined {
  if (typeof raw === 'string' && raw.trim()) {
    return [raw.trim().slice(0, 120)];
  }
  if (!Array.isArray(raw)) return undefined;
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && item.trim()) {
      out.push(item.replace(/\s+/g, ' ').trim().slice(0, 120));
    } else if (item && typeof item === 'object' && !Array.isArray(item)) {
      const name = pickStr(item as Record<string, unknown>, ['name', 'ten', 'title'], 120);
      if (name) out.push(name);
    }
    if (out.length >= maxItems) break;
  }
  return out.length > 0 ? out : undefined;
}

export function sanitizeMvuDouluoMeta(
  rawDouluo: Record<string, unknown>,
): MvuDouluoMeta | undefined {
  const era = normalizeDouluoEra(
    rawDouluo.era ?? rawDouluo.part ?? rawDouluo.phan ?? rawDouluo.eraId,
  );
  const eraLabel = pickStr(rawDouluo, ['eraLabel', 'partLabel', 'thoiDai'], 72);
  const arcTitle = pickStr(rawDouluo, ['arcTitle', 'arc', 'thien', 'chapterArc'], 96);
  const sceneTitle = pickStr(rawDouluo, ['sceneTitle', 'scene', 'man', 'act'], 96);
  const douluoDate = pickStr(
    rawDouluo,
    ['douluoDate', 'storyDate', 'date', 'lich', 'dauLaLich'],
    84,
  );
  const butterflyScore = clampInt(
    rawDouluo.butterflyScore ?? rawDouluo.hoDiep ?? rawDouluo.divergenceScore,
    0,
    100,
  );
  const butterflySummary = pickStr(
    rawDouluo,
    ['butterflySummary', 'hoDiepNote', 'divergenceSummary'],
    220,
  );

  const rawButterflyEvents = Array.isArray(rawDouluo.butterflyEvents)
    ? rawDouluo.butterflyEvents
    : Array.isArray(rawDouluo.suKienHoDiep)
      ? rawDouluo.suKienHoDiep
      : [];
  const butterflyEvents: MvuDouluoButterflyEvent[] = [];
  for (const item of rawButterflyEvents) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const r = item as Record<string, unknown>;
    const title = pickStr(r, ['title', 'name', 'ten'], 96);
    const divergence = pickStr(r, ['divergence', 'desc', 'saiLech', 'change'], 200);
    if (!title && !divergence) continue;
    const impact = pickStr(r, ['impact', 'heQua', 'note'], 160);
    butterflyEvents.push({
      title: title || 'Biến số Hồ Điệp',
      divergence: divergence || title || '',
      ...(impact ? { impact } : {}),
    });
    if (butterflyEvents.length >= 10) break;
  }

  const soulPowerRank =
    clampInt(
      rawDouluo.soulPowerRank ??
        rawDouluo.rank ??
        rawDouluo.level ??
        rawDouluo.honLuc ??
        rawDouluo.capBac,
      1,
      200,
    ) ?? 10;
  const rankTitle =
    pickStr(rawDouluo, ['rankTitle', 'title', 'danhHieu', 'canhGioi'], 64) ||
    resolveDouluoRankTitle(soulPowerRank);
  const equivalentTier = pickStr(
    rawDouluo,
    ['equivalentTier', 'combatTier', 'tuongDuong', 'chienLuc'],
    96,
  );
  const spiritualPower = pickStr(
    rawDouluo,
    ['spiritualPower', 'tinhThanLuc', 'spiritRealm'],
    80,
  );

  const rawSouls = Array.isArray(rawDouluo.martialSouls)
    ? rawDouluo.martialSouls
    : Array.isArray(rawDouluo.voHon)
      ? rawDouluo.voHon
      : rawDouluo.martialSoul
        ? [rawDouluo.martialSoul]
        : [];
  const martialSouls: MvuDouluoMartialSoul[] = [];
  for (const s of rawSouls) {
    const parsed = parseMartialSoul(s);
    if (parsed) martialSouls.push(parsed);
    if (martialSouls.length >= 4) break;
  }

  const rawBones = Array.isArray(rawDouluo.soulBones)
    ? rawDouluo.soulBones
    : Array.isArray(rawDouluo.honCot)
      ? rawDouluo.honCot
      : [];
  const soulBones: MvuDouluoSoulBone[] = [];
  for (const b of rawBones) {
    const parsed = parseSoulBone(b);
    if (parsed) soulBones.push(parsed);
    if (soulBones.length >= 10) break;
  }

  const rawDomains = Array.isArray(rawDouluo.domains)
    ? rawDouluo.domains
    : Array.isArray(rawDouluo.linhVuc)
      ? rawDouluo.linhVuc
      : [];
  const domains: MvuDouluoDomainItem[] = [];
  for (const d of rawDomains) {
    if (typeof d === 'string' && d.trim()) {
      domains.push({ name: d.trim().slice(0, 72) });
    } else if (d && typeof d === 'object' && !Array.isArray(d)) {
      const r = d as Record<string, unknown>;
      const name = pickStr(r, ['name', 'ten'], 72);
      if (!name) continue;
      const kind = pickStr(r, ['kind', 'loai'], 48);
      const effect = pickStr(r, ['effect', 'desc', 'moTa'], 160);
      domains.push({
        name,
        ...(kind ? { kind } : {}),
        ...(effect ? { effect } : {}),
      });
    }
    if (domains.length >= 6) break;
  }

  const fusionSkills = parseStringList(
    rawDouluo.fusionSkills ?? rawDouluo.dungHopKy,
    6,
  );
  const soulSpirits = parseStringList(
    rawDouluo.soulSpirits ?? rawDouluo.honLinh,
    8,
  );

  let battleArmor: MvuDouluoBattleArmor | undefined;
  const rawArmor =
    rawDouluo.battleArmor && typeof rawDouluo.battleArmor === 'object'
      ? (rawDouluo.battleArmor as Record<string, unknown>)
      : rawDouluo.dauKhai && typeof rawDouluo.dauKhai === 'object'
        ? (rawDouluo.dauKhai as Record<string, unknown>)
        : null;
  if (rawArmor) {
    const tier = pickStr(rawArmor, ['tier', 'level', 'cap', 'chu'], 48) || 'Chưa có';
    const name = pickStr(rawArmor, ['name', 'ten'], 72);
    const forgeGrade = pickStr(rawArmor, ['forgeGrade', 'ren', 'chatLieu'], 64);
    const progress = pickStr(rawArmor, ['progress', 'tienDo'], 64);
    const effect = pickStr(rawArmor, ['effect', 'note', 'moTa'], 160);
    battleArmor = {
      tier,
      ...(name ? { name } : {}),
      ...(forgeGrade ? { forgeGrade } : {}),
      ...(progress ? { progress } : {}),
      ...(effect ? { effect } : {}),
    };
  } else if (typeof rawDouluo.battleArmor === 'string' && rawDouluo.battleArmor.trim()) {
    battleArmor = { tier: rawDouluo.battleArmor.trim().slice(0, 64) };
  }

  let mecha: MvuDouluoMecha | undefined;
  const rawMecha =
    rawDouluo.mecha && typeof rawDouluo.mecha === 'object'
      ? (rawDouluo.mecha as Record<string, unknown>)
      : rawDouluo.coGiap && typeof rawDouluo.coGiap === 'object'
        ? (rawDouluo.coGiap as Record<string, unknown>)
        : null;
  if (rawMecha) {
    const tier = pickStr(rawMecha, ['tier', 'color', 'cap', 'mau'], 48) || 'Chưa có';
    const name = pickStr(rawMecha, ['name', 'ten'], 72);
    const effect = pickStr(rawMecha, ['effect', 'note', 'moTa'], 160);
    mecha = {
      tier,
      ...(name ? { name } : {}),
      ...(effect ? { effect } : {}),
    };
  } else if (typeof rawDouluo.mecha === 'string' && rawDouluo.mecha.trim()) {
    mecha = { tier: rawDouluo.mecha.trim().slice(0, 64) };
  }

  const rawTools = Array.isArray(rawDouluo.soulTools)
    ? rawDouluo.soulTools
    : Array.isArray(rawDouluo.honDaoKhi)
      ? rawDouluo.honDaoKhi
      : [];
  const soulTools: MvuDouluoSoulTool[] = [];
  for (const t of rawTools) {
    if (typeof t === 'string' && t.trim()) {
      soulTools.push({ name: t.trim().slice(0, 72) });
    } else if (t && typeof t === 'object' && !Array.isArray(t)) {
      const r = t as Record<string, unknown>;
      const name = pickStr(r, ['name', 'ten'], 72);
      if (!name) continue;
      const levelLabel = pickStr(r, ['levelLabel', 'level', 'cap'], 32);
      const kind = pickStr(r, ['kind', 'loai'], 48);
      const effect = pickStr(r, ['effect', 'desc', 'moTa'], 160);
      soulTools.push({
        name,
        ...(levelLabel ? { levelLabel } : {}),
        ...(kind ? { kind } : {}),
        ...(effect ? { effect } : {}),
      });
    }
    if (soulTools.length >= 12) break;
  }

  let godhood: MvuDouluoGodhood | undefined;
  const rawGod =
    rawDouluo.godhood && typeof rawDouluo.godhood === 'object'
      ? (rawDouluo.godhood as Record<string, unknown>)
      : rawDouluo.thanVi && typeof rawDouluo.thanVi === 'object'
        ? (rawDouluo.thanVi as Record<string, unknown>)
        : null;
  if (rawGod) {
    const godTitle = pickStr(rawGod, ['godTitle', 'title', 'tenThanVi', 'name'], 72);
    const godTier = pickStr(rawGod, ['godTier', 'tier', 'capThan'], 48);
    const trialName = pickStr(rawGod, ['trialName', 'trial', 'thanKhao'], 72);
    const trialProgress = pickStr(rawGod, ['trialProgress', 'progress', 'tienDo'], 72);
    const divineWeapon = pickStr(rawGod, ['divineWeapon', 'weapon', 'thanKhi'], 72);
    const note = pickStr(rawGod, ['note', 'moTa'], 180);
    if (godTitle || godTier || trialName || trialProgress || divineWeapon || note) {
      godhood = {
        ...(godTitle ? { godTitle } : {}),
        ...(godTier ? { godTier } : {}),
        ...(trialName ? { trialName } : {}),
        ...(trialProgress ? { trialProgress } : {}),
        ...(divineWeapon ? { divineWeapon } : {}),
        ...(note ? { note } : {}),
      };
    }
  }

  const goldSoulCoins = pickStr(
    rawDouluo,
    ['goldSoulCoins', 'kimHonTe', 'currency', 'coins'],
    64,
  );
  const contributionPoints = pickStr(
    rawDouluo,
    ['contributionPoints', 'diemCongHien', 'contribution'],
    64,
  );
  const rawAssets =
    rawDouluo.assets ??
    rawDouluo.taiSan ??
    rawDouluo.estates ??
    rawDouluo.properties;
  const assets: string[] = Array.isArray(rawAssets)
    ? rawAssets
        .map((x) => (typeof x === 'string' ? x.trim().slice(0, 90) : ''))
        .filter(Boolean)
        .slice(0, 12)
    : typeof rawAssets === 'string'
      ? rawAssets
          .split(/[\n,;•|]+/)
          .map((x) => x.trim().slice(0, 90))
          .filter(Boolean)
          .slice(0, 12)
      : [];

  const rawFactions = Array.isArray(rawDouluo.factions)
    ? rawDouluo.factions
    : Array.isArray(rawDouluo.theLuc)
      ? rawDouluo.theLuc
      : [];
  const factions: MvuDouluoFactionStanding[] = [];
  for (const f of rawFactions) {
    if (!f || typeof f !== 'object' || Array.isArray(f)) continue;
    const r = f as Record<string, unknown>;
    const name = pickStr(r, ['name', 'ten'], 72);
    if (!name) continue;
    const standing =
      pickStr(r, ['standing', 'reputation', 'quanHe', 'danhVong'], 56) ||
      'Trung lập';
    const score = clampInt(r.score ?? r.diem, -100, 100);
    const role = pickStr(r, ['role', 'chucVu', 'thanPhan'], 64);
    const note = pickStr(r, ['note', 'moTa'], 140);
    factions.push({
      name,
      standing,
      ...(score !== undefined ? { score } : {}),
      ...(role ? { role } : {}),
      ...(note ? { note } : {}),
    });
    if (factions.length >= 10) break;
  }

  const headline = pickStr(rawDouluo, ['headline', 'tinTuc', 'news'], 200);

  const hasContent =
    Boolean(
      era ||
        eraLabel ||
        arcTitle ||
        sceneTitle ||
        douluoDate ||
        butterflySummary ||
        equivalentTier ||
        spiritualPower ||
        battleArmor ||
        mecha ||
        godhood ||
        goldSoulCoins ||
        contributionPoints ||
        headline,
    ) ||
    assets.length > 0 ||
    rawDouluo.soulPowerRank !== undefined ||
    rawDouluo.rank !== undefined ||
    rawDouluo.honLuc !== undefined ||
    martialSouls.length > 0 ||
    soulBones.length > 0 ||
    domains.length > 0 ||
    soulTools.length > 0 ||
    factions.length > 0 ||
    butterflyEvents.length > 0;

  if (!hasContent) return undefined;

  return {
    ...(era ? { era } : {}),
    ...(eraLabel ? { eraLabel } : {}),
    ...(arcTitle ? { arcTitle } : {}),
    ...(sceneTitle ? { sceneTitle } : {}),
    ...(douluoDate ? { douluoDate } : {}),
    ...(butterflyScore !== undefined ? { butterflyScore } : {}),
    ...(butterflySummary ? { butterflySummary } : {}),
    ...(butterflyEvents.length > 0 ? { butterflyEvents } : {}),
    soulPowerRank,
    rankTitle,
    ...(equivalentTier ? { equivalentTier } : {}),
    ...(spiritualPower ? { spiritualPower } : {}),
    martialSouls,
    soulBones,
    ...(domains.length > 0 ? { domains } : {}),
    ...(fusionSkills ? { fusionSkills } : {}),
    ...(soulSpirits ? { soulSpirits } : {}),
    ...(battleArmor ? { battleArmor } : {}),
    ...(mecha ? { mecha } : {}),
    ...(soulTools.length > 0 ? { soulTools } : {}),
    ...(godhood ? { godhood } : {}),
    ...(goldSoulCoins ? { goldSoulCoins } : {}),
    ...(contributionPoints ? { contributionPoints } : {}),
    ...(assets.length > 0 ? { assets } : {}),
    ...(factions.length > 0 ? { factions } : {}),
    ...(headline ? { headline } : {}),
  };
}

function mergeMartialSouls(
  prev: MvuDouluoMartialSoul[] = [],
  inc: MvuDouluoMartialSoul[] = [],
): MvuDouluoMartialSoul[] {
  const map = new Map<string, MvuDouluoMartialSoul>();
  for (const s of prev) {
    const k = normKey(s.name);
    if (k) map.set(k, s);
  }
  for (const s of inc) {
    const k = normKey(s.name);
    if (!k) continue;
    const old = map.get(k);
    if (!old) {
      map.set(k, s);
    } else {
      const ringMap = new Map<number, MvuDouluoSoulRing>();
      for (const r of old.rings || []) ringMap.set(r.index, r);
      for (const r of s.rings || []) ringMap.set(r.index, r);
      const mergedRings = Array.from(ringMap.values()).sort(
        (a, b) => a.index - b.index,
      );
      map.set(k, {
        ...old,
        ...s,
        rings: mergedRings,
      });
    }
  }
  return Array.from(map.values()).slice(0, 4);
}

function mergeByKey<T>(
  prev: T[] | undefined,
  inc: T[] | undefined,
  keyFn: (item: T) => string,
  maxItems: number,
): T[] | undefined {
  const map = new Map<string, T>();
  for (const it of prev || []) {
    const k = keyFn(it);
    if (k) map.set(k, it);
  }
  for (const it of inc || []) {
    const k = keyFn(it);
    if (!k) continue;
    const old = map.get(k);
    map.set(k, old ? { ...old, ...it } : it);
  }
  const out = Array.from(map.values()).slice(0, maxItems);
  return out.length > 0 ? out : undefined;
}

export function mergeMvuDouluoMeta(
  prev?: MvuDouluoMeta,
  incoming?: MvuDouluoMeta,
): MvuDouluoMeta | undefined {
  if (!prev && !incoming) return undefined;
  if (!prev) return incoming;
  if (!incoming) return prev;

  const mergedSouls = mergeMartialSouls(prev.martialSouls, incoming.martialSouls);
  const mergedBones =
    mergeByKey(
      prev.soulBones,
      incoming.soulBones,
      (b) => `${normKey(b.slot)}:${normKey(b.name)}`,
      10,
    ) || [];
  const mergedDomains = mergeByKey(
    prev.domains,
    incoming.domains,
    (d) => normKey(d.name),
    6,
  );
  const mergedTools = mergeByKey(
    prev.soulTools,
    incoming.soulTools,
    (t) => normKey(t.name),
    12,
  );
  const mergedFactions = mergeByKey(
    prev.factions,
    incoming.factions,
    (f) => normKey(f.name),
    10,
  );
  const mergedButterflyEvents = mergeByKey(
    prev.butterflyEvents,
    incoming.butterflyEvents,
    (e) => normKey(e.title),
    10,
  );

  const mergeStrings = (a?: string[], b?: string[], max = 8) => {
    const map = new Map<string, string>();
    for (const s of a || []) {
      const k = normKey(s);
      if (k) map.set(k, s);
    }
    for (const s of b || []) {
      const k = normKey(s);
      if (k) map.set(k, s);
    }
    const out = Array.from(map.values()).slice(0, max);
    return out.length > 0 ? out : undefined;
  };

  const mergedArmor: MvuDouluoBattleArmor | undefined =
    incoming.battleArmor || prev.battleArmor
      ? {
          tier: incoming.battleArmor?.tier || prev.battleArmor?.tier || 'Chưa có',
          name: incoming.battleArmor?.name || prev.battleArmor?.name,
          forgeGrade:
            incoming.battleArmor?.forgeGrade || prev.battleArmor?.forgeGrade,
          progress: incoming.battleArmor?.progress || prev.battleArmor?.progress,
          effect: incoming.battleArmor?.effect || prev.battleArmor?.effect,
        }
      : undefined;

  const mergedMecha: MvuDouluoMecha | undefined =
    incoming.mecha || prev.mecha
      ? {
          tier: incoming.mecha?.tier || prev.mecha?.tier || 'Chưa có',
          name: incoming.mecha?.name || prev.mecha?.name,
          effect: incoming.mecha?.effect || prev.mecha?.effect,
        }
      : undefined;

  const mergedGodhood: MvuDouluoGodhood | undefined =
    incoming.godhood || prev.godhood
      ? {
          godTitle: incoming.godhood?.godTitle || prev.godhood?.godTitle,
          godTier: incoming.godhood?.godTier || prev.godhood?.godTier,
          trialName: incoming.godhood?.trialName || prev.godhood?.trialName,
          trialProgress:
            incoming.godhood?.trialProgress || prev.godhood?.trialProgress,
          divineWeapon:
            incoming.godhood?.divineWeapon || prev.godhood?.divineWeapon,
          note: incoming.godhood?.note || prev.godhood?.note,
        }
      : undefined;

  const soulPowerRank = incoming.soulPowerRank || prev.soulPowerRank;
  const rankTitle =
    incoming.rankTitle || prev.rankTitle || resolveDouluoRankTitle(soulPowerRank);

  return {
    era: incoming.era || prev.era,
    eraLabel: incoming.eraLabel || prev.eraLabel,
    arcTitle: incoming.arcTitle || prev.arcTitle,
    sceneTitle: incoming.sceneTitle || prev.sceneTitle,
    douluoDate: incoming.douluoDate || prev.douluoDate,
    butterflyScore:
      incoming.butterflyScore !== undefined
        ? incoming.butterflyScore
        : prev.butterflyScore,
    butterflySummary: incoming.butterflySummary || prev.butterflySummary,
    ...(mergedButterflyEvents ? { butterflyEvents: mergedButterflyEvents } : {}),
    soulPowerRank,
    rankTitle,
    equivalentTier: incoming.equivalentTier || prev.equivalentTier,
    spiritualPower: incoming.spiritualPower || prev.spiritualPower,
    martialSouls: mergedSouls,
    soulBones: mergedBones,
    ...(mergedDomains ? { domains: mergedDomains } : {}),
    ...(mergeStrings(prev.fusionSkills, incoming.fusionSkills, 6)
      ? { fusionSkills: mergeStrings(prev.fusionSkills, incoming.fusionSkills, 6) }
      : {}),
    ...(mergeStrings(prev.soulSpirits, incoming.soulSpirits, 8)
      ? { soulSpirits: mergeStrings(prev.soulSpirits, incoming.soulSpirits, 8) }
      : {}),
    ...(mergedArmor ? { battleArmor: mergedArmor } : {}),
    ...(mergedMecha ? { mecha: mergedMecha } : {}),
    ...(mergedTools ? { soulTools: mergedTools } : {}),
    ...(mergedGodhood ? { godhood: mergedGodhood } : {}),
    goldSoulCoins: incoming.goldSoulCoins || prev.goldSoulCoins,
    contributionPoints: incoming.contributionPoints || prev.contributionPoints,
    ...(mergeStrings(prev.assets, incoming.assets, 12)
      ? { assets: mergeStrings(prev.assets, incoming.assets, 12) }
      : {}),
    ...(mergedFactions ? { factions: mergedFactions } : {}),
    headline: incoming.headline || prev.headline,
  };
}
