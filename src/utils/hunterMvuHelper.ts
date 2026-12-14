import type {
  HunterJjkBindingVow,
  HunterJjkBondCharacter,
  HunterJjkCombatState,
  HunterJjkCombatant,
  HunterJjkExpandedDomain,
  HunterJjkInnateTechnique,
  HunterJjkLongArc,
  HunterJjkSixStats,
  HunterJjkWorldEvent,
  HunterJjkWorldProfile,
  MvuHunterMeta,
  MvuHunterMission,
  MvuHunterRank,
  MvuHunterRelic,
  MvuHunterSquadMate,
} from '../types/ark';
import {
  getJjkRankStartingYen,
  getJjkTimelinePreset,
  isZeroCeHeavenlyRestriction,
  JJK_VOW_CHIPS,
} from './jjkCombatOracle';

export const JJK_RANK_ORDER: readonly MvuHunterRank[] = [
  'Cấp 4',
  'Cấp 3',
  'Chuẩn Cấp 2',
  'Cấp 2',
  'Chuẩn Cấp 1',
  'Cấp 1',
  'Đặc Biệt Cấp 1',
  'Đặc Cấp',
] as const;

export const HUNTER_RANK_ORDER: readonly MvuHunterRank[] = [
  'Cấp E',
  'Cấp D',
  'Cấp C',
  'Cấp B',
  'Cấp A',
  'Cấp S',
  'Đặc Cấp',
] as const;

export const HUNTER_RANK_SHORT: Record<MvuHunterRank, string> = {
  'Cấp 4': 'C4',
  'Cấp 3': 'C3',
  'Chuẩn Cấp 2': 'CC2',
  'Cấp 2': 'C2',
  'Chuẩn Cấp 1': 'CC1',
  'Cấp 1': 'C1',
  'Đặc Biệt Cấp 1': 'ĐB1',
  'Đặc Cấp': 'ĐC',
  'Cấp E': 'E',
  'Cấp D': 'D',
  'Cấp C': 'C',
  'Cấp B': 'B',
  'Cấp A': 'A',
  'Cấp S': 'S',
};

function cleanStr(val: unknown, maxLen = 240): string {
  if (typeof val === 'number' && Number.isFinite(val)) return String(val);
  if (typeof val !== 'string') return '';
  return val.replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

function clampInt(
  val: unknown,
  min: number,
  max: number,
  fallback: number,
): number {
  const num =
    typeof val === 'number'
      ? val
      : typeof val === 'string'
        ? Number(val.replace(/[^\d.-]/g, ''))
        : NaN;
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

function normalizeKey(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function normalizeHunterRank(raw: unknown): MvuHunterRank {
  const text = cleanStr(raw, 60).toLowerCase();
  if (!text) return 'Cấp 2';
  if (/đặc\s*biệt\s*cấp\s*1|special\s*grade\s*1/i.test(text))
    return 'Đặc Biệt Cấp 1';
  if (/đặc\s*cấp|special\s*grade|\bss\b|quốc\s*gia/i.test(text))
    return 'Đặc Cấp';
  if (/chuẩn\s*cấp\s*1|bán\s*cấp\s*1|semi[\s-]*grade\s*1/i.test(text))
    return 'Chuẩn Cấp 1';
  if (/cấp\s*1\b|grade\s*1\b/i.test(text)) return 'Cấp 1';
  if (/chuẩn\s*cấp\s*2|bán\s*cấp\s*2|semi[\s-]*grade\s*2/i.test(text))
    return 'Chuẩn Cấp 2';
  if (/cấp\s*2\b|grade\s*2\b/i.test(text)) return 'Cấp 2';
  if (/cấp\s*3\b|grade\s*3\b/i.test(text)) return 'Cấp 3';
  if (/cấp\s*4\b|grade\s*4\b/i.test(text)) return 'Cấp 4';
  if (/cấp\s*s\b|\bs[\s-]*rank\b|^s$/i.test(text)) return 'Cấp S';
  if (/cấp\s*a\b|\ba[\s-]*rank\b|^a$/i.test(text)) return 'Cấp A';
  if (/cấp\s*b\b|\bb[\s-]*rank\b|^b$/i.test(text)) return 'Cấp B';
  if (/cấp\s*c\b|\bc[\s-]*rank\b|^c$/i.test(text)) return 'Cấp C';
  if (/cấp\s*d\b|\bd[\s-]*rank\b|^d$/i.test(text)) return 'Cấp D';
  if (/cấp\s*e\b|\be[\s-]*rank\b|^e$/i.test(text)) return 'Cấp E';
  return 'Cấp 2';
}

export function isLegacyHunterRank(rank: MvuHunterRank): boolean {
  return (
    rank === 'Cấp E' ||
    rank === 'Cấp D' ||
    rank === 'Cấp C' ||
    rank === 'Cấp B' ||
    rank === 'Cấp A' ||
    rank === 'Cấp S'
  );
}

export function getHunterRankIndex(rank: MvuHunterRank): number {
  const list = isLegacyHunterRank(rank) ? HUNTER_RANK_ORDER : JJK_RANK_ORDER;
  const idx = list.indexOf(rank);
  return idx >= 0 ? idx : 0;
}

export function getDefaultCorruptionLabel(level: number): string {
  if (level >= 80) return 'Nguy cơ hắc hóa · Bạo tẩu';
  if (level >= 55) return 'Nhiễm chú nặng · Áp lực tâm trí';
  if (level >= 25) return 'Nhiễu chú nhẹ · Cần chú ý';
  return 'Tinh thần ổn định · Thanh sạch';
}

function cleanStringList(raw: unknown, limit = 10, itemMaxLen = 120): string[] {
  if (Array.isArray(raw)) {
    return raw
      .map((x) => cleanStr(x, itemMaxLen))
      .filter(Boolean)
      .slice(0, limit);
  }
  if (typeof raw === 'string') {
    return raw
      .split(/[,/·•|\n]+/)
      .map((s) => cleanStr(s, itemMaxLen))
      .filter(Boolean)
      .slice(0, limit);
  }
  return [];
}

function sanitizeSixStats(raw: unknown): HunterJjkSixStats | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const rec = raw as Record<string, unknown>;
  const hasAny =
    rec.ceTotal !== undefined ||
    rec.ceOutput !== undefined ||
    rec.ceControl !== undefined ||
    rec.physical !== undefined ||
    rec.intellect !== undefined ||
    rec.spirit !== undefined;
  if (!hasAny) return undefined;
  return {
    ceTotal: clampInt(rec.ceTotal ?? rec.totalCe, 0, 220, 65),
    ceOutput: clampInt(rec.ceOutput ?? rec.output, 0, 220, 65),
    ceControl: clampInt(rec.ceControl ?? rec.control, 0, 220, 65),
    physical: clampInt(rec.physical ?? rec.body ?? rec.taijutsu, 0, 220, 65),
    intellect: clampInt(rec.intellect ?? rec.intelligence, 0, 220, 65),
    spirit: clampInt(rec.spirit ?? rec.mental ?? rec.willpower, 0, 220, 65),
  };
}

function sanitizeInnateTechnique(
  raw: unknown,
): HunterJjkInnateTechnique | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const rec = raw as Record<string, unknown>;
  const name = cleanStr(rec.name ?? rec.title, 90);
  if (!name) return undefined;
  const description = cleanStr(rec.description ?? rec.effect ?? rec.desc, 280);
  const mastery = clampInt(rec.mastery ?? rec.proficiency, 0, 100, 30);
  const stage = cleanStr(rec.stage ?? rec.releaseStage, 60);
  const restriction = cleanStr(rec.restriction ?? rec.vow ?? rec.limit, 260);
  const extensionMoves = cleanStringList(
    rec.extensionMoves ?? rec.extensions ?? rec.moves,
    8,
    80,
  );
  return {
    name,
    ...(description ? { description } : {}),
    mastery,
    ...(stage ? { stage } : {}),
    ...(restriction ? { restriction } : {}),
    ...(extensionMoves.length > 0 ? { extensionMoves } : {}),
  };
}

function sanitizeBindingVows(raw: unknown): HunterJjkBindingVow[] {
  if (!Array.isArray(raw)) return [];
  const out: HunterJjkBindingVow[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (typeof item === 'string') {
      const txt = cleanStr(item, 200);
      if (!txt) continue;
      const k = normalizeKey(txt);
      if (seen.has(k)) continue;
      seen.add(k);
      out.push({ name: 'Ràng buộc chú thuật', effect: txt });
      continue;
    }
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const name = cleanStr(rec.name ?? rec.title, 80) || 'Ràng buộc chú thuật';
    const effect = cleanStr(rec.effect ?? rec.desc ?? rec.detail, 220);
    if (!effect && name === 'Ràng buộc chú thuật') continue;
    const k = normalizeKey(`${name} ${effect}`);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push({ name, effect: effect || name });
  }
  return out.slice(0, 10);
}

function sanitizeCombat(raw: unknown): HunterJjkCombatState | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const rec = raw as Record<string, unknown>;
  const active = Boolean(rec.active ?? rec.inCombat);
  const domainClash = Boolean(rec.domainClash ?? rec.clash);
  const briefing = cleanStr(rec.briefing ?? rec.summary ?? rec.situation, 260);

  const rawCombatants = Array.isArray(rec.combatants ?? rec.units ?? rec.enemies)
    ? ((rec.combatants ?? rec.units ?? rec.enemies) as unknown[])
    : [];
  const combatants: HunterJjkCombatant[] = [];
  for (const item of rawCombatants) {
    if (!item || typeof item !== 'object') continue;
    const c = item as Record<string, unknown>;
    const name = cleanStr(c.name, 70);
    if (!name) continue;
    combatants.push({
      name,
      ...(cleanStr(c.faction ?? c.side, 50)
        ? { faction: cleanStr(c.faction ?? c.side, 50) }
        : {}),
      ...(c.threatLevel !== undefined || c.tl !== undefined
        ? { threatLevel: clampInt(c.threatLevel ?? c.tl, 1, 10, 4) }
        : {}),
      ...(cleanStr(c.status ?? c.state, 90)
        ? { status: cleanStr(c.status ?? c.state, 90) }
        : {}),
    });
  }

  const rawDomains = Array.isArray(rec.expandedDomains ?? rec.domains)
    ? ((rec.expandedDomains ?? rec.domains) as unknown[])
    : [];
  const expandedDomains: HunterJjkExpandedDomain[] = [];
  for (const item of rawDomains) {
    if (!item || typeof item !== 'object') continue;
    const d = item as Record<string, unknown>;
    const name = cleanStr(d.name ?? d.title, 80);
    if (!name) continue;
    expandedDomains.push({
      name,
      ...(cleanStr(d.caster ?? d.owner, 60)
        ? { caster: cleanStr(d.caster ?? d.owner, 60) }
        : {}),
      ...(cleanStr(d.effect ?? d.desc, 180)
        ? { effect: cleanStr(d.effect ?? d.desc, 180) }
        : {}),
    });
  }

  if (
    !active &&
    !domainClash &&
    !briefing &&
    combatants.length === 0 &&
    expandedDomains.length === 0
  ) {
    return undefined;
  }

  return {
    active,
    domainClash,
    ...(briefing ? { briefing } : {}),
    ...(combatants.length > 0 ? { combatants: combatants.slice(0, 12) } : {}),
    ...(expandedDomains.length > 0
      ? { expandedDomains: expandedDomains.slice(0, 4) }
      : {}),
  };
}

function sanitizeBonds(raw: unknown): HunterJjkBondCharacter[] {
  if (!Array.isArray(raw)) return [];
  const out: HunterJjkBondCharacter[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const name = cleanStr(rec.name, 70);
    if (!name) continue;
    const key = normalizeKey(name);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      name,
      ...(cleanStr(rec.gender, 24) ? { gender: cleanStr(rec.gender, 24) } : {}),
      ...(rec.age !== undefined
        ? { age: clampInt(rec.age, 1, 1500, 18) }
        : {}),
      ...(cleanStr(rec.role ?? rec.identity ?? rec.faction, 80)
        ? { role: cleanStr(rec.role ?? rec.identity ?? rec.faction, 80) }
        : {}),
      ...(cleanStr(rec.powerEval ?? rec.rank ?? rec.grade, 60)
        ? { powerEval: cleanStr(rec.powerEval ?? rec.rank ?? rec.grade, 60) }
        : {}),
      ...(rec.threatLevel !== undefined || rec.tl !== undefined
        ? { threatLevel: clampInt(rec.threatLevel ?? rec.tl, 1, 10, 5) }
        : {}),
      ...(cleanStr(rec.mbti, 12) ? { mbti: cleanStr(rec.mbti, 12) } : {}),
      ...(cleanStr(rec.jungFunctions ?? rec.jung, 40)
        ? { jungFunctions: cleanStr(rec.jungFunctions ?? rec.jung, 40) }
        : {}),
      ...(cleanStr(rec.status ?? rec.currentStatus, 90)
        ? { status: cleanStr(rec.status ?? rec.currentStatus, 90) }
        : {}),
      ...(cleanStr(rec.technique ?? rec.ability, 110)
        ? { technique: cleanStr(rec.technique ?? rec.ability, 110) }
        : {}),
      ...(cleanStr(rec.domain, 80) ? { domain: cleanStr(rec.domain, 80) } : {}),
      ...(cleanStr(rec.trumpCard ?? rec.ace, 110)
        ? { trumpCard: cleanStr(rec.trumpCard ?? rec.ace, 110) }
        : {}),
      ...(cleanStr(rec.stage ?? rec.relationStage, 60)
        ? { stage: cleanStr(rec.stage ?? rec.relationStage, 60) }
        : {}),
      affection: clampInt(rec.affection ?? rec.favorability, -100, 100, 15),
      trust: clampInt(rec.trust ?? rec.synergy, 0, 100, 40),
      ...(cleanStr(rec.impression ?? rec.note, 200)
        ? { impression: cleanStr(rec.impression ?? rec.note, 200) }
        : {}),
    });
  }
  return out.slice(0, 20);
}

function sanitizeLongArc(raw: unknown): HunterJjkLongArc | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const rec = raw as Record<string, unknown>;
  const mainAxis = cleanStr(rec.mainAxis ?? rec.axis ?? rec.theme, 180);
  const currentAct = cleanStr(rec.currentAct ?? rec.act, 80);
  const factionAgendas = cleanStringList(
    rec.factionAgendas ?? rec.agendas,
    10,
    180,
  );
  const unresolvedHooks = cleanStringList(
    rec.unresolvedHooks ?? rec.hooks ?? rec.foreshadowing,
    10,
    180,
  );
  if (
    !mainAxis &&
    !currentAct &&
    factionAgendas.length === 0 &&
    unresolvedHooks.length === 0
  ) {
    return undefined;
  }
  return {
    mainAxis: mainAxis || 'Biến động Chú Thuật Giới & quỹ đạo sinh tử',
    currentAct: currentAct || 'Màn 1 · Khởi (Lập thế & Thăm dò)',
    factionAgendas,
    unresolvedHooks,
  };
}

function sanitizeWorldEvents(raw: unknown): HunterJjkWorldEvent[] {
  if (!Array.isArray(raw)) return [];
  const out: HunterJjkWorldEvent[] = [];
  for (const item of raw) {
    if (typeof item === 'string') {
      const txt = cleanStr(item, 200);
      if (txt) out.push({ name: 'Sự kiện Chú Thuật Giới', description: txt });
      continue;
    }
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const name = cleanStr(rec.name ?? rec.title, 90);
    const description = cleanStr(rec.description ?? rec.desc ?? rec.detail, 220);
    if (!name && !description) continue;
    out.push({
      name: name || 'Biến cố chú thuật',
      description: description || name,
    });
  }
  return out.slice(0, 10);
}

export function sanitizeMvuHunterMeta(
  raw: Record<string, unknown>,
): MvuHunterMeta | undefined {
  if (!raw || typeof raw !== 'object') return undefined;

  const associationName =
    cleanStr(
      raw.associationName ?? raw.organization ?? raw.guild ?? raw.school,
      80,
    ) || undefined;
  const faction =
    cleanStr(raw.faction ?? raw.camp ?? raw.side, 80) || associationName;
  const rank = normalizeHunterRank(raw.rank ?? raw.grade ?? raw.tier);
  const codename =
    cleanStr(raw.codename ?? raw.title ?? raw.alias, 70) || undefined;
  const roleTitle = cleanStr(raw.roleTitle ?? raw.identity, 80) || undefined;
  const gender = cleanStr(raw.gender, 24) || undefined;
  const age =
    raw.age !== undefined ? clampInt(raw.age, 1, 1500, 17) : undefined;

  const innateTechnique = sanitizeInnateTechnique(raw.innateTechnique);
  const techniqueSystem =
    cleanStr(
      raw.techniqueSystem ??
        innateTechnique?.name ??
        raw.ability ??
        raw.cursedTechnique ??
        raw.system,
      110,
    ) || 'Sinh Đắc Thuật Thức';

  const signatureSkills = cleanStringList(
    raw.signatureSkills ??
      raw.skills ??
      raw.techniques ??
      innateTechnique?.extensionMoves,
    8,
    70,
  );
  const domainExpansion =
    cleanStr(raw.domainExpansion ?? raw.domain ?? raw.territory, 90) ||
    undefined;
  const domainAbility =
    cleanStr(raw.domainAbility ?? raw.antiDomain, 90) || domainExpansion;
  const reverseCursedTechnique =
    cleanStr(raw.reverseCursedTechnique ?? raw.rct, 80) || undefined;
  const blackFlashCount =
    raw.blackFlashCount !== undefined
      ? clampInt(raw.blackFlashCount, 0, 999, 0)
      : undefined;

  const sixStats = sanitizeSixStats(raw.sixStats ?? raw.stats);
  const zeroCe = isZeroCeHeavenlyRestriction(sixStats);

  const manaMax = zeroCe
    ? 0
    : clampInt(raw.manaMax ?? raw.maxMana ?? raw.cursedEnergyMax, 0, 999999, 100);
  const manaCurrent = zeroCe
    ? 0
    : clampInt(
        raw.manaCurrent ?? raw.mana ?? raw.cursedEnergy,
        0,
        Math.max(0, manaMax),
        manaMax,
      );
  const manaLabel =
    cleanStr(raw.manaLabel ?? raw.energyLabel, 40) || 'Chú lực (CE)';

  const hpMax =
    raw.hpMax !== undefined ? clampInt(raw.hpMax, 10, 99999, 100) : undefined;
  const hpCurrent =
    raw.hpCurrent !== undefined
      ? clampInt(raw.hpCurrent, 0, hpMax ?? 100, hpMax ?? 100)
      : undefined;
  const bodyStatus = cleanStr(raw.bodyStatus, 100) || undefined;
  const mentalStatus = cleanStr(raw.mentalStatus, 100) || undefined;

  const statusEffects: Array<{ name: string; detail?: string }> = [];
  if (Array.isArray(raw.statusEffects)) {
    for (const item of raw.statusEffects) {
      if (typeof item === 'string') {
        const s = cleanStr(item, 80);
        if (s) statusEffects.push({ name: s });
      } else if (item && typeof item === 'object') {
        const rec = item as Record<string, unknown>;
        const name = cleanStr(rec.name ?? rec.title, 70);
        if (!name) continue;
        const detail = cleanStr(rec.detail ?? rec.desc, 140);
        statusEffects.push({ name, ...(detail ? { detail } : {}) });
      }
    }
  }

  const corruption = clampInt(
    raw.corruption ?? raw.erosion ?? raw.darkening,
    0,
    100,
    8,
  );
  const corruptionLabel =
    cleanStr(raw.corruptionLabel ?? raw.corruptionStatus, 80) ||
    getDefaultCorruptionLabel(corruption);

  const bindingVows = sanitizeBindingVows(raw.bindingVows ?? raw.vows);

  const yen =
    raw.yen !== undefined || raw.jpy !== undefined
      ? clampInt(raw.yen ?? raw.jpy, 0, 999999999999, 0)
      : undefined;
  const reputation =
    raw.reputation !== undefined
      ? clampInt(raw.reputation, -1000, 100000, 0)
      : undefined;
  const creditsLabel =
    cleanStr(raw.creditsLabel ?? raw.points ?? raw.money ?? raw.bounty, 70) ||
    undefined;
  const cashLabel =
    cleanStr(raw.cashLabel ?? raw.cashBalance ?? raw.cash ?? raw.funds, 80) ||
    (yen !== undefined ? `¥${yen.toLocaleString('en-US')}` : undefined);
  const assets = cleanStringList(
    raw.assets ?? raw.properties ?? raw.holdings ?? raw.safehouses ?? raw.taiSan,
    12,
    80,
  );

  const equippedWeapon =
    cleanStr(raw.equippedWeapon ?? raw.activeWeapon, 80) || undefined;
  let equippedSlots: Record<string, string> | undefined;
  if (raw.equippedSlots && typeof raw.equippedSlots === 'object') {
    const entries = Object.entries(raw.equippedSlots as Record<string, unknown>)
      .map(([k, v]) => [cleanStr(k, 40), cleanStr(v, 80)] as const)
      .filter(([k, v]) => Boolean(k) && Boolean(v));
    if (entries.length > 0) {
      equippedSlots = Object.fromEntries(entries);
    }
  }
  const windowQuestsCompleted =
    raw.windowQuestsCompleted !== undefined
      ? clampInt(raw.windowQuestsCompleted, 0, 9999, 0)
      : undefined;

  const currentDateTime =
    cleanStr(raw.currentDateTime ?? raw.dateTime ?? raw.timestamp, 50) ||
    undefined;
  const storyDate =
    cleanStr(raw.storyDate ?? raw.date, 70) || currentDateTime || undefined;
  const timelineArc =
    cleanStr(raw.timelineArc ?? raw.arc ?? raw.chapter, 100) || undefined;
  const canonDivergence =
    raw.canonDivergence !== undefined || raw.divergence !== undefined
      ? clampInt(raw.canonDivergence ?? raw.divergence, 0, 100, 0)
      : undefined;

  let upcomingEvent: { name: string; countdownDays: number } | undefined;
  if (raw.upcomingEvent && typeof raw.upcomingEvent === 'object') {
    const ue = raw.upcomingEvent as Record<string, unknown>;
    const name = cleanStr(ue.name ?? ue.title, 100);
    if (name) {
      upcomingEvent = {
        name,
        countdownDays: clampInt(ue.countdownDays ?? ue.days, 0, 9999, 7),
      };
    }
  }

  const headline =
    cleanStr(raw.headline ?? raw.alert ?? raw.summary, 200) || undefined;

  const combat = sanitizeCombat(raw.combat ?? raw.battle);
  const bonds = sanitizeBonds(raw.bonds ?? raw.characters ?? raw.npcs);
  const longArc = sanitizeLongArc(raw.longArc ?? raw.mainPlot);
  const worldEvents = sanitizeWorldEvents(raw.worldEvents ?? raw.events);
  const butterflyEffects = cleanStringList(
    raw.butterflyEffects ?? raw.butterfly,
    12,
    200,
  );

  const rawMissions = Array.isArray(raw.missions ?? raw.gates ?? raw.quests)
    ? ((raw.missions ?? raw.gates ?? raw.quests) as unknown[])
    : [];
  const missions: MvuHunterMission[] = [];
  const seenMissions = new Set<string>();
  for (const item of rawMissions) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const title = cleanStr(rec.title ?? rec.name, 100);
    if (!title) continue;
    const key = normalizeKey(title);
    if (seenMissions.has(key)) continue;
    seenMissions.add(key);
    const rewardYen =
      rec.rewardYen !== undefined
        ? clampInt(rec.rewardYen, 0, 999999999, 0)
        : undefined;
    missions.push({
      title,
      ...(cleanStr(rec.kind ?? rec.type, 50)
        ? { kind: cleanStr(rec.kind ?? rec.type, 50) }
        : {}),
      dangerRank:
        cleanStr(rec.dangerRank ?? rec.grade ?? rec.rank ?? rec.danger, 40) ||
        'Cấp 2',
      ...(cleanStr(rec.importance ?? rec.priority, 20)
        ? { importance: cleanStr(rec.importance ?? rec.priority, 20) }
        : {}),
      ...(cleanStr(rec.location ?? rec.area, 70)
        ? { location: cleanStr(rec.location ?? rec.area, 70) }
        : {}),
      ...(cleanStr(rec.target, 100)
        ? { target: cleanStr(rec.target, 100) }
        : {}),
      ...(cleanStr(rec.reward, 90)
        ? { reward: cleanStr(rec.reward, 90) }
        : rewardYen !== undefined
          ? { reward: `¥${rewardYen.toLocaleString('en-US')}` }
          : {}),
      ...(rewardYen !== undefined ? { rewardYen } : {}),
      ...(cleanStr(rec.status ?? rec.progress, 60)
        ? { status: cleanStr(rec.status ?? rec.progress, 60) }
        : {}),
      ...(cleanStr(rec.note ?? rec.desc, 160)
        ? { note: cleanStr(rec.note ?? rec.desc, 160) }
        : {}),
    });
  }

  const rawRelics = Array.isArray(
    raw.relics ?? raw.weapons ?? raw.cursedTools ?? raw.bag,
  )
    ? ((raw.relics ?? raw.weapons ?? raw.cursedTools ?? raw.bag) as unknown[])
    : [];
  const relics: MvuHunterRelic[] = [];
  const seenRelics = new Set<string>();
  for (const item of rawRelics) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const name = cleanStr(rec.name ?? rec.title, 80);
    if (!name) continue;
    const key = normalizeKey(name);
    if (seenRelics.has(key)) continue;
    seenRelics.add(key);
    relics.push({
      name,
      ...(cleanStr(rec.grade ?? rec.rank ?? rec.tier, 40)
        ? { grade: cleanStr(rec.grade ?? rec.rank ?? rec.tier, 40) }
        : {}),
      ...(cleanStr(rec.kind ?? rec.type, 40)
        ? { kind: cleanStr(rec.kind ?? rec.type, 40) }
        : {}),
      ...(rec.quantity !== undefined || rec.qty !== undefined
        ? { quantity: clampInt(rec.quantity ?? rec.qty, 1, 999, 1) }
        : {}),
      effect:
        cleanStr(rec.effect ?? rec.desc ?? rec.ability, 180) ||
        'Chú cụ đặc chế hỗ trợ thực chiến',
      ...(typeof rec.equipped === 'boolean' ? { equipped: rec.equipped } : {}),
    });
  }

  const rawSquad = Array.isArray(raw.squad ?? raw.party ?? raw.teammates)
    ? ((raw.squad ?? raw.party ?? raw.teammates) as unknown[])
    : [];
  const squad: MvuHunterSquadMate[] = [];
  const seenSquad = new Set<string>();
  for (const item of rawSquad) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const name = cleanStr(rec.name, 70);
    if (!name) continue;
    const key = normalizeKey(name);
    if (seenSquad.has(key)) continue;
    seenSquad.add(key);
    squad.push({
      name,
      ...(cleanStr(rec.rank ?? rec.grade, 40)
        ? { rank: cleanStr(rec.rank ?? rec.grade, 40) }
        : {}),
      ...(cleanStr(rec.role, 50) ? { role: cleanStr(rec.role, 50) } : {}),
      ...(cleanStr(rec.ability ?? rec.technique, 80)
        ? { ability: cleanStr(rec.ability ?? rec.technique, 80) }
        : {}),
      trust: clampInt(rec.trust ?? rec.synergy ?? rec.bond, 0, 100, 72),
      ...(cleanStr(rec.status, 60) ? { status: cleanStr(rec.status, 60) } : {}),
      ...(cleanStr(rec.note ?? rec.desc, 140)
        ? { note: cleanStr(rec.note ?? rec.desc, 140) }
        : {}),
    });
  }

  const hasContent =
    Boolean(associationName) ||
    Boolean(faction) ||
    Boolean(codename) ||
    Boolean(domainExpansion) ||
    Boolean(cashLabel) ||
    Boolean(headline) ||
    Boolean(sixStats) ||
    Boolean(innateTechnique) ||
    Boolean(combat) ||
    Boolean(longArc) ||
    bonds.length > 0 ||
    bindingVows.length > 0 ||
    assets.length > 0 ||
    signatureSkills.length > 0 ||
    missions.length > 0 ||
    relics.length > 0 ||
    squad.length > 0 ||
    raw.rank !== undefined ||
    raw.techniqueSystem !== undefined;

  if (!hasContent) return undefined;

  return {
    ...(associationName ? { associationName } : {}),
    ...(faction ? { faction } : {}),
    rank,
    ...(codename ? { codename } : {}),
    ...(roleTitle ? { roleTitle } : {}),
    ...(gender ? { gender } : {}),
    ...(age !== undefined ? { age } : {}),
    techniqueSystem,
    ...(signatureSkills.length > 0 ? { signatureSkills } : {}),
    ...(domainExpansion ? { domainExpansion } : {}),
    manaCurrent,
    manaMax,
    manaLabel,
    ...(hpCurrent !== undefined ? { hpCurrent } : {}),
    ...(hpMax !== undefined ? { hpMax } : {}),
    ...(bodyStatus ? { bodyStatus } : {}),
    ...(mentalStatus ? { mentalStatus } : {}),
    ...(statusEffects.length > 0 ? { statusEffects } : {}),
    corruption,
    corruptionLabel,
    ...(sixStats ? { sixStats } : {}),
    ...(innateTechnique ? { innateTechnique } : {}),
    ...(reverseCursedTechnique ? { reverseCursedTechnique } : {}),
    ...(domainAbility ? { domainAbility } : {}),
    ...(blackFlashCount !== undefined ? { blackFlashCount } : {}),
    ...(bindingVows.length > 0 ? { bindingVows } : {}),
    ...(yen !== undefined ? { yen } : {}),
    ...(reputation !== undefined ? { reputation } : {}),
    ...(creditsLabel ? { creditsLabel } : {}),
    ...(cashLabel ? { cashLabel } : {}),
    ...(assets.length > 0 ? { assets } : {}),
    ...(equippedWeapon ? { equippedWeapon } : {}),
    ...(equippedSlots ? { equippedSlots } : {}),
    ...(windowQuestsCompleted !== undefined ? { windowQuestsCompleted } : {}),
    ...(storyDate ? { storyDate } : {}),
    ...(currentDateTime ? { currentDateTime } : {}),
    ...(timelineArc ? { timelineArc } : {}),
    ...(canonDivergence !== undefined ? { canonDivergence } : {}),
    ...(upcomingEvent ? { upcomingEvent } : {}),
    ...(headline ? { headline } : {}),
    ...(combat ? { combat } : {}),
    ...(bonds.length > 0 ? { bonds } : {}),
    ...(longArc ? { longArc } : {}),
    ...(worldEvents.length > 0 ? { worldEvents } : {}),
    ...(butterflyEffects.length > 0 ? { butterflyEffects } : {}),
    ...(missions.length > 0 ? { missions } : {}),
    ...(relics.length > 0 ? { relics } : {}),
    ...(squad.length > 0 ? { squad } : {}),
  };
}

function mergeListByKey<T>(
  prevList: T[] | undefined,
  incList: T[] | undefined,
  getKey: (item: T) => string,
  mergeItem: (a: T, b: T) => T,
): T[] | undefined {
  const prev = Array.isArray(prevList) ? prevList : [];
  const inc = Array.isArray(incList) ? incList : [];
  if (prev.length === 0 && inc.length === 0) return undefined;
  if (inc.length === 0) return prev;
  if (prev.length === 0) return inc;

  const out: T[] = prev.map((item) => ({ ...item }));
  const indexMap = new Map<string, number>();
  out.forEach((item, idx) => indexMap.set(normalizeKey(getKey(item)), idx));

  for (const next of inc) {
    const k = normalizeKey(getKey(next));
    const idx = indexMap.get(k);
    if (idx !== undefined) {
      out[idx] = mergeItem(out[idx], next);
    } else {
      indexMap.set(k, out.length);
      out.push({ ...next });
    }
  }
  return out;
}

export function mergeMvuHunterMeta(
  prev?: MvuHunterMeta,
  inc?: MvuHunterMeta,
): MvuHunterMeta | undefined {
  if (!prev && !inc) return undefined;
  if (!prev) return inc;
  if (!inc) return prev;

  const mergedMissions = mergeListByKey(
    prev.missions,
    inc.missions,
    (m) => m.title,
    (a, b) => ({
      ...a,
      ...b,
      kind: b.kind || a.kind,
      importance: b.importance || a.importance,
      location: b.location || a.location,
      target: b.target || a.target,
      reward: b.reward || a.reward,
      rewardYen: b.rewardYen ?? a.rewardYen,
      status: b.status || a.status,
      note: b.note || a.note,
    }),
  );

  const mergedRelics = mergeListByKey(
    prev.relics,
    inc.relics,
    (r) => r.name,
    (a, b) => ({
      ...a,
      ...b,
      grade: b.grade || a.grade,
      kind: b.kind || a.kind,
      quantity: b.quantity ?? a.quantity,
      effect: b.effect || a.effect,
    }),
  );

  const mergedSquad = mergeListByKey(
    prev.squad,
    inc.squad,
    (s) => s.name,
    (a, b) => ({
      ...a,
      ...b,
      rank: b.rank || a.rank,
      role: b.role || a.role,
      ability: b.ability || a.ability,
      status: b.status || a.status,
      note: b.note || a.note,
    }),
  );

  const mergedBonds = mergeListByKey(
    prev.bonds,
    inc.bonds,
    (b) => b.name,
    (a, b) => ({
      ...a,
      ...b,
      gender: b.gender || a.gender,
      age: b.age ?? a.age,
      role: b.role || a.role,
      powerEval: b.powerEval || a.powerEval,
      threatLevel: b.threatLevel ?? a.threatLevel,
      mbti: b.mbti || a.mbti,
      jungFunctions: b.jungFunctions || a.jungFunctions,
      status: b.status || a.status,
      technique: b.technique || a.technique,
      domain: b.domain || a.domain,
      trumpCard: b.trumpCard || a.trumpCard,
      stage: b.stage || a.stage,
      impression: b.impression || a.impression,
    }),
  );

  const mergedVows = mergeListByKey(
    prev.bindingVows,
    inc.bindingVows,
    (v) => v.name,
    (a, b) => ({ ...a, ...b, effect: b.effect || a.effect }),
  );

  const mergedSkills = Array.from(
    new Set([...(prev.signatureSkills || []), ...(inc.signatureSkills || [])]),
  ).slice(0, 10);

  const mergedButterfly = Array.from(
    new Map(
      [...(prev.butterflyEffects || []), ...(inc.butterflyEffects || [])].map(
        (item) => [normalizeKey(item), item],
      ),
    ).values(),
  ).slice(0, 14);

  const mergedWorldEvents = mergeListByKey(
    prev.worldEvents,
    inc.worldEvents,
    (e) => e.name,
    (a, b) => ({ ...a, ...b, description: b.description || a.description }),
  );

  const mergedInnate: HunterJjkInnateTechnique | undefined =
    inc.innateTechnique || prev.innateTechnique
      ? {
          name:
            inc.innateTechnique?.name ||
            prev.innateTechnique?.name ||
            inc.techniqueSystem ||
            prev.techniqueSystem,
          ...(inc.innateTechnique?.description ||
          prev.innateTechnique?.description
            ? {
                description:
                  inc.innateTechnique?.description ||
                  prev.innateTechnique?.description,
              }
            : {}),
          mastery:
            inc.innateTechnique?.mastery ?? prev.innateTechnique?.mastery ?? 30,
          ...(inc.innateTechnique?.stage || prev.innateTechnique?.stage
            ? {
                stage:
                  inc.innateTechnique?.stage || prev.innateTechnique?.stage,
              }
            : {}),
          ...(inc.innateTechnique?.restriction ||
          prev.innateTechnique?.restriction
            ? {
                restriction:
                  inc.innateTechnique?.restriction ||
                  prev.innateTechnique?.restriction,
              }
            : {}),
          ...((inc.innateTechnique?.extensionMoves?.length ||
            prev.innateTechnique?.extensionMoves?.length)
            ? {
                extensionMoves: Array.from(
                  new Set([
                    ...(prev.innateTechnique?.extensionMoves || []),
                    ...(inc.innateTechnique?.extensionMoves || []),
                  ]),
                ).slice(0, 8),
              }
            : {}),
        }
      : undefined;

  const mergedLongArc: HunterJjkLongArc | undefined =
    inc.longArc || prev.longArc
      ? {
          mainAxis: inc.longArc?.mainAxis || prev.longArc?.mainAxis || '',
          currentAct: inc.longArc?.currentAct || prev.longArc?.currentAct || '',
          factionAgendas:
            inc.longArc?.factionAgendas && inc.longArc.factionAgendas.length > 0
              ? inc.longArc.factionAgendas
              : prev.longArc?.factionAgendas || [],
          unresolvedHooks:
            inc.longArc?.unresolvedHooks &&
            inc.longArc.unresolvedHooks.length > 0
              ? inc.longArc.unresolvedHooks
              : prev.longArc?.unresolvedHooks || [],
        }
      : undefined;

  return {
    ...(inc.associationName || prev.associationName
      ? { associationName: inc.associationName || prev.associationName }
      : {}),
    ...(inc.faction || prev.faction
      ? { faction: inc.faction || prev.faction }
      : {}),
    rank: inc.rank || prev.rank,
    ...(inc.codename || prev.codename
      ? { codename: inc.codename || prev.codename }
      : {}),
    ...(inc.roleTitle || prev.roleTitle
      ? { roleTitle: inc.roleTitle || prev.roleTitle }
      : {}),
    ...(inc.gender || prev.gender
      ? { gender: inc.gender || prev.gender }
      : {}),
    ...(inc.age !== undefined || prev.age !== undefined
      ? { age: inc.age ?? prev.age }
      : {}),
    techniqueSystem: inc.techniqueSystem || prev.techniqueSystem,
    ...(mergedSkills.length > 0 ? { signatureSkills: mergedSkills } : {}),
    ...(inc.domainExpansion || prev.domainExpansion
      ? { domainExpansion: inc.domainExpansion || prev.domainExpansion }
      : {}),
    manaCurrent: inc.manaCurrent ?? prev.manaCurrent,
    manaMax: inc.manaMax ?? prev.manaMax,
    manaLabel: inc.manaLabel || prev.manaLabel || 'Chú lực (CE)',
    ...(inc.hpCurrent !== undefined || prev.hpCurrent !== undefined
      ? { hpCurrent: inc.hpCurrent ?? prev.hpCurrent }
      : {}),
    ...(inc.hpMax !== undefined || prev.hpMax !== undefined
      ? { hpMax: inc.hpMax ?? prev.hpMax }
      : {}),
    ...(inc.bodyStatus || prev.bodyStatus
      ? { bodyStatus: inc.bodyStatus || prev.bodyStatus }
      : {}),
    ...(inc.mentalStatus || prev.mentalStatus
      ? { mentalStatus: inc.mentalStatus || prev.mentalStatus }
      : {}),
    ...(inc.statusEffects
      ? { statusEffects: inc.statusEffects }
      : prev.statusEffects
        ? { statusEffects: prev.statusEffects }
        : {}),
    corruption: inc.corruption ?? prev.corruption,
    corruptionLabel:
      inc.corruptionLabel ||
      prev.corruptionLabel ||
      getDefaultCorruptionLabel(inc.corruption ?? prev.corruption),
    ...(inc.sixStats || prev.sixStats
      ? { sixStats: { ...(prev.sixStats || {}), ...(inc.sixStats || {}) } as HunterJjkSixStats }
      : {}),
    ...(mergedInnate ? { innateTechnique: mergedInnate } : {}),
    ...(inc.reverseCursedTechnique || prev.reverseCursedTechnique
      ? {
          reverseCursedTechnique:
            inc.reverseCursedTechnique || prev.reverseCursedTechnique,
        }
      : {}),
    ...(inc.domainAbility || prev.domainAbility
      ? { domainAbility: inc.domainAbility || prev.domainAbility }
      : {}),
    ...(inc.blackFlashCount !== undefined || prev.blackFlashCount !== undefined
      ? {
          blackFlashCount: Math.max(
            prev.blackFlashCount ?? 0,
            inc.blackFlashCount ?? 0,
          ),
        }
      : {}),
    ...(mergedVows ? { bindingVows: mergedVows } : {}),
    ...(inc.yen !== undefined || prev.yen !== undefined
      ? { yen: inc.yen ?? prev.yen }
      : {}),
    ...(inc.reputation !== undefined || prev.reputation !== undefined
      ? { reputation: inc.reputation ?? prev.reputation }
      : {}),
    ...(inc.creditsLabel || prev.creditsLabel
      ? { creditsLabel: inc.creditsLabel || prev.creditsLabel }
      : {}),
    ...(inc.cashLabel || prev.cashLabel
      ? { cashLabel: inc.cashLabel || prev.cashLabel }
      : {}),
    ...((inc.assets && inc.assets.length > 0) ||
    (prev.assets && prev.assets.length > 0)
      ? {
          assets: Array.from(
            new Map(
              [...(prev.assets || []), ...(inc.assets || [])].map((item) => [
                normalizeKey(item),
                item,
              ]),
            ).values(),
          ).slice(0, 12),
        }
      : {}),
    ...(inc.equippedWeapon || prev.equippedWeapon
      ? { equippedWeapon: inc.equippedWeapon || prev.equippedWeapon }
      : {}),
    ...(inc.equippedSlots || prev.equippedSlots
      ? {
          equippedSlots: {
            ...(prev.equippedSlots || {}),
            ...(inc.equippedSlots || {}),
          },
        }
      : {}),
    ...(inc.windowQuestsCompleted !== undefined ||
    prev.windowQuestsCompleted !== undefined
      ? {
          windowQuestsCompleted: Math.max(
            prev.windowQuestsCompleted ?? 0,
            inc.windowQuestsCompleted ?? 0,
          ),
        }
      : {}),
    ...(inc.storyDate || prev.storyDate
      ? { storyDate: inc.storyDate || prev.storyDate }
      : {}),
    ...(inc.currentDateTime || prev.currentDateTime
      ? { currentDateTime: inc.currentDateTime || prev.currentDateTime }
      : {}),
    ...(inc.timelineArc || prev.timelineArc
      ? { timelineArc: inc.timelineArc || prev.timelineArc }
      : {}),
    ...(inc.canonDivergence !== undefined || prev.canonDivergence !== undefined
      ? { canonDivergence: inc.canonDivergence ?? prev.canonDivergence }
      : {}),
    ...(inc.upcomingEvent || prev.upcomingEvent
      ? { upcomingEvent: inc.upcomingEvent || prev.upcomingEvent }
      : {}),
    ...(inc.headline || prev.headline
      ? { headline: inc.headline || prev.headline }
      : {}),
    ...(inc.combat !== undefined
      ? { combat: inc.combat }
      : prev.combat
        ? { combat: prev.combat }
        : {}),
    ...(mergedBonds ? { bonds: mergedBonds } : {}),
    ...(mergedLongArc ? { longArc: mergedLongArc } : {}),
    ...(mergedWorldEvents ? { worldEvents: mergedWorldEvents } : {}),
    ...(mergedButterfly.length > 0 ? { butterflyEffects: mergedButterfly } : {}),
    ...(mergedMissions ? { missions: mergedMissions } : {}),
    ...(mergedRelics ? { relics: mergedRelics } : {}),
    ...(mergedSquad ? { squad: mergedSquad } : {}),
  };
}

export function createDefaultHunterJjkMeta(options: {
  profile?: HunterJjkWorldProfile;
  mcRole?: string;
  mcGender?: string;
  mcAge?: string | number;
  startClockLabel?: string;
  seededAssets?: string[];
}): MvuHunterMeta {
  const { profile, mcRole, mcGender, mcAge, startClockLabel, seededAssets } =
    options;
  const timeline = getJjkTimelinePreset(profile?.timelineId);
  const sixStats: HunterJjkSixStats = profile?.sixStats || {
    ceTotal: 70,
    ceOutput: 70,
    ceControl: 70,
    physical: 70,
    intellect: 70,
    spirit: 70,
  };
  const zeroCe = isZeroCeHeavenlyRestriction(sixStats);
  const rank: MvuHunterRank = profile?.rank || 'Cấp 2';
  const faction = profile?.faction || 'Cao Chuyên Tokyo';
  const yen = profile?.startingYen ?? getJjkRankStartingYen(rank);
  const weaponName =
    profile?.startingWeapon ||
    (zeroCe ? 'Trường Côn Chú Cụ Cấp 1' : 'Đoản Đao Chú Cụ Cấp 2');
  const ceMax = zeroCe ? 0 : Math.max(80, sixStats.ceTotal * 10);
  const hpMax = Math.max(100, sixStats.physical * 10);

  const vowChipLabels = JJK_VOW_CHIPS.filter((c) =>
    (profile?.vowChips || []).includes(c.id),
  ).map((c) => c.label);

  const bindingVows: HunterJjkBindingVow[] = [];
  if (profile?.techniqueVowText) {
    bindingVows.push({
      name: 'Ràng buộc Sinh Đắc Thuật Thức',
      effect: profile.techniqueVowText,
    });
  }
  if (zeroCe) {
    bindingVows.push({
      name: 'Thiên Dữ Chú Phược (0 Chú Lực)',
      effect:
        'Đánh đổi toàn bộ chú lực lấy nhục thể siêu phàm, ngũ quan tuyệt đỉnh và khả năng xuyên kết giới / miễn dịch khóa tất trúng Lãnh Địa thường.',
    });
  }
  for (const label of vowChipLabels.slice(0, 3)) {
    bindingVows.push({ name: 'Khế ước nhân quả', effect: label });
  }

  const startDate = (profile?.startDate || timeline.startDate).replace(/-/g, '.');
  const parsedAge =
    typeof mcAge === 'number'
      ? mcAge
      : typeof mcAge === 'string' && mcAge.trim()
        ? Number(mcAge.replace(/[^\d]/g, '')) || undefined
        : undefined;

  return {
    associationName: faction,
    faction,
    rank,
    roleTitle: mcRole?.trim() || `Chú Thuật Sư ${rank} · ${faction}`,
    ...(mcGender?.trim() ? { gender: mcGender.trim() } : {}),
    ...(parsedAge ? { age: parsedAge } : {}),
    techniqueSystem:
      profile?.techniqueName || mcRole?.trim() || 'Tàn Hưởng Kính Ấn',
    signatureSkills: zeroCe
      ? ['Cận Chiến Chú Cụ', 'Cảm Tri Khí Lưu']
      : [profile?.techniqueName || 'Tàn Hưởng Kính Ấn', 'Cường Hóa Chú Lực'],
    manaCurrent: ceMax,
    manaMax: ceMax,
    manaLabel: zeroCe ? 'Chú lực (Thiên Dữ 0 CE)' : 'Chú lực (CE)',
    hpCurrent: hpMax,
    hpMax,
    bodyStatus: 'Khỏe mạnh · Đỉnh phong thể trạng',
    mentalStatus: 'Tỉnh táo · Quan sát sắc bén',
    corruption: 5,
    corruptionLabel: 'Tinh thần ổn định · Thanh sạch',
    sixStats,
    innateTechnique: {
      name: zeroCe
        ? 'Không (Thiên Dữ Chú Phược · Nhục Thể Tuyệt Đối)'
        : profile?.techniqueName || 'Tàn Hưởng Kính Ấn',
      description:
        profile?.techniqueEffect ||
        'Thuật thức chú lực cân bằng theo luật nhân quả.',
      mastery: zeroCe ? 0 : 35,
      stage: zeroCe ? 'Thiên Dữ Chú Phược' : 'Sơ khai',
      restriction: profile?.techniqueVowText || 'Tuân thủ giới hạn khối lượng & cự ly',
    },
    reverseCursedTechnique: 'Chưa nắm vững',
    domainAbility: 'Không',
    blackFlashCount: 0,
    ...(bindingVows.length > 0 ? { bindingVows } : {}),
    yen,
    reputation: 15,
    cashLabel: `¥${yen.toLocaleString('en-US')}`,
    creditsLabel: `Danh vọng Chú Thuật Giới: 15`,
    ...(seededAssets && seededAssets.length > 0
      ? { assets: seededAssets.slice(0, 12) }
      : {}),
    equippedWeapon: weaponName,
    equippedSlots: { 'Vũ khí': weaponName },
    windowQuestsCompleted: 0,
    currentDateTime: `${startDate} 18:30`,
    storyDate: startClockLabel || `${startDate} 18:30`,
    timelineArc: timeline.arcTitle,
    canonDivergence: 0,
    upcomingEvent: {
      name: timeline.upcomingEventName,
      countdownDays: timeline.upcomingEventDays,
    },
    headline: timeline.openingHint,
    combat: {
      active: false,
      domainClash: false,
      briefing: 'Chưa giao chiến — cảnh giới tàn uế xung quanh.',
      combatants: [],
      expandedDomains: [],
    },
    longArc: {
      mainAxis: `${timeline.arcTitle} — Định hình vị thế giữa các thế lực Chú Thuật Giới`,
      currentAct: 'Màn 1 · Khởi (Lập thế & Thăm dò)',
      factionAgendas: [
        '[Đang diễn ra] Tổng Giám Bộ & Ngự Tam Gia theo dõi dị biến chú linh trên toàn vùng',
        '[Đang diễn ra] Các thế lực ngầm âm thầm gom chú vật và tuyển mộ dị số',
      ],
      unresolvedHooks: [
        `[Đang diễn ra] Đếm ngược tới biến cố: ${timeline.upcomingEventName}`,
      ],
    },
    butterflyEffects: [
      `Khởi điểm tại mốc ${timeline.shortLabel} dưới danh nghĩa ${faction} (${rank}).`,
    ],
    relics: [
      {
        name: weaponName,
        grade: zeroCe ? 'Cấp 1' : 'Cấp 2',
        kind: 'Chú cụ cận chiến',
        quantity: 1,
        effect: 'Chú cụ tiêu chuẩn đã khắc chú lực, có thể thanh tẩy chú linh.',
        equipped: true,
      },
    ],
  };
}
