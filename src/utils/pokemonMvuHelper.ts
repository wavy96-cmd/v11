import type {
  MvuPokedexEntry,
  MvuPokemonBaseStats,
  MvuPokemonHonor,
  MvuPokemonMeta,
  MvuPokemonUnit,
  MvuVitalStat,
  PokemonStarterProfile,
} from '../types/ark';
import {
  clampPokemonDexId,
  clampPokemonLevel,
  computePokemonPowerRank,
  estimateDefaultPokemonStats,
  normalizePokemonNameKey,
  resolvePokemonMovesForLevel,
  resolvePokemonSpeciesMeta,
  sanitizePokemonMovesForLevel,
} from '../data/pokemonCatalog';

function pickStr(
  rec: Record<string, unknown>,
  keys: string[],
  maxLen = 140,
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

function clampNum(raw: unknown, min: number, max: number, fallback: number): number {
  const n = typeof raw === 'number' ? raw : Number(String(raw ?? '').replace(/[^0-9.\-]/g, ''));
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function parseHpVital(raw: unknown, fallbackMax: number): MvuVitalStat {
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    const r = raw as Record<string, unknown>;
    const max = clampNum(r.max ?? r.total, 1, 9999, fallbackMax);
    const current = clampNum(r.current ?? r.cur ?? r.value, 0, max, max);
    return { current, max };
  }
  if (typeof raw === 'string') {
    const ratio = /(\d+)\s*\/\s*(\d+)/.exec(raw);
    if (ratio) {
      const max = Math.max(1, Number(ratio[2]));
      const cur = Math.max(0, Math.min(max, Number(ratio[1])));
      return { current: cur, max };
    }
    const pct = /(\d+)\s*%/.exec(raw);
    if (pct) {
      const cur = Math.max(0, Math.min(100, Number(pct[1])));
      return { current: cur, max: 100 };
    }
  }
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    const cur = Math.max(0, Math.round(raw));
    const max = Math.max(fallbackMax, cur);
    return { current: cur, max };
  }
  return { current: fallbackMax, max: fallbackMax };
}

function normalizeGender(raw: unknown): '♂' | '♀' | '—' {
  const s = String(raw || '').trim().toLowerCase();
  if (s === '♂' || s === 'm' || s === 'male' || s === 'đực' || s === 'duc' || s === 'nam') {
    return '♂';
  }
  if (s === '♀' || s === 'f' || s === 'female' || s === 'cái' || s === 'cai' || s === 'nữ' || s === 'nu') {
    return '♀';
  }
  return '—';
}

function parseBaseStats(
  raw: unknown,
  fallback: MvuPokemonBaseStats,
): MvuPokemonBaseStats {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ...fallback };
  }
  const r = raw as Record<string, unknown>;
  return {
    hp: clampNum(r.hp ?? r.HP, 1, 999, fallback.hp),
    atk: clampNum(r.atk ?? r.attack ?? r.cong, 1, 999, fallback.atk),
    def: clampNum(r.def ?? r.defense ?? r.thu, 1, 999, fallback.def),
    spa: clampNum(r.spa ?? r.spAtk ?? r.sp_atk ?? r.congDb, 1, 999, fallback.spa),
    spd: clampNum(r.spd ?? r.spDef ?? r.sp_def ?? r.thuDb, 1, 999, fallback.spd),
    spe: clampNum(r.spe ?? r.speed ?? r.toc, 1, 999, fallback.spe),
  };
}

function parsePokemonUnit(raw: unknown, idx: number): MvuPokemonUnit | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  const rawSpecies = pickStr(r, ['species', 'name', 'loai', 'pokemon'], 64) || '';
  const rawDex = r.dexId ?? r.dex ?? r.nationalDex ?? r.pokedexId;
  const resolved = resolvePokemonSpeciesMeta(rawSpecies, rawDex);
  const species = resolved.species;
  if (!species || (species === 'Pokémon' && !resolved.dexId)) return null;

  const level = clampNum(r.level ?? r.lv ?? r.cap, 1, 100, 5);
  const defaultStats = estimateDefaultPokemonStats(level, resolved.seed);
  const baseStats = parseBaseStats(r.baseStats ?? r.stats ?? r.chiSo, defaultStats);

  const estimatedMaxHp = Math.max(
    18,
    Math.round(((2 * baseStats.hp * level) / 100) + level + 10),
  );
  const hp = parseHpVital(r.hp ?? r.health, estimatedMaxHp);

  const expPercent = clampNum(
    r.expPercent ?? r.exp ?? r.expPct ?? r.kinhNghiem,
    0,
    100,
    0,
  );

  const rawTypes = Array.isArray(r.types)
    ? r.types
    : typeof r.types === 'string'
      ? r.types.split(/[/,·•|]+/)
      : typeof r.type === 'string'
        ? r.type.split(/[/,·•|]+/)
        : resolved.seed?.types || ['Normal'];
  const types = rawTypes
    .map((t) => String(t || '').trim())
    .filter(Boolean)
    .slice(0, 2);
  if (types.length === 0) types.push('Normal');

  const rawMoves = Array.isArray(r.moves)
    ? r.moves
    : typeof r.moves === 'string'
      ? r.moves.split(/[,;·•|]+/)
      : Array.isArray(r.chieuThuc)
        ? r.chieuThuc
        : [];
  const parsedMoves = rawMoves
    .map((m) => {
      if (typeof m === 'string') return m.trim();
      if (m && typeof m === 'object' && 'name' in m) {
        return String((m as { name?: unknown }).name || '').trim();
      }
      return '';
    })
    .filter(Boolean)
    .slice(0, 4);
  const moves = sanitizePokemonMovesForLevel(parsedMoves, {
    species,
    dexId: resolved.dexId,
    types,
    level,
    seed: resolved.seed,
  });

  const nickname = pickStr(r, ['nickname', 'bietDanh', 'nick'], 48);
  const evolutionHint =
    pickStr(r, ['evolutionHint', 'evolution', 'tienHoa', 'evoHint'], 96) ||
    resolved.seed?.evolutionHint ||
    'Chưa rõ mốc tiến hóa';
  const powerRank = computePokemonPowerRank(
    level,
    baseStats,
    pickStr(r, ['powerRank', 'rank', 'tier', 'sucManh'], 40),
  );
  const ability =
    pickStr(r, ['ability', 'dacTinh'], 48) || resolved.seed?.ability;
  const heldItem = pickStr(r, ['heldItem', 'item', 'vatPhamCam'], 64);
  const friendshipRaw = r.friendship ?? r.thanThiet ?? r.affection;
  const friendship =
    friendshipRaw !== undefined && friendshipRaw !== null
      ? clampNum(friendshipRaw, 0, 255, 70)
      : undefined;
  const isShiny = Boolean(r.isShiny ?? r.shiny);
  const teraType = pickStr(r, ['teraType', 'tera'], 24);
  const nature = pickStr(r, ['nature', 'tinhCach'], 24);
  const notes = pickStr(r, ['notes', 'note', 'ghiChu'], 160);
  const id =
    pickStr(r, ['id', 'uid'], 64) ||
    `pk_${resolved.dexId || 0}_${normalizePokemonNameKey(nickname || species)}_${idx}`;

  return {
    id,
    dexId: resolved.dexId,
    species,
    ...(nickname && nickname.toLowerCase() !== species.toLowerCase()
      ? { nickname }
      : {}),
    gender: normalizeGender(r.gender ?? r.gioiTinh),
    types,
    level,
    hp,
    expPercent,
    evolutionHint,
    powerRank,
    ...(friendship !== undefined ? { friendship } : {}),
    ...(ability ? { ability } : {}),
    ...(heldItem ? { heldItem } : {}),
    moves,
    ...(isShiny ? { isShiny: true } : {}),
    ...(teraType ? { teraType } : {}),
    ...(nature ? { nature } : {}),
    baseStats,
    ...(notes ? { notes } : {}),
  };
}

function parsePokedexEntry(raw: unknown): MvuPokedexEntry | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  const rawSpecies = pickStr(r, ['species', 'name', 'loai'], 64) || '';
  const resolved = resolvePokemonSpeciesMeta(
    rawSpecies,
    r.dexId ?? r.dex ?? r.id,
  );
  if (!resolved.dexId && !rawSpecies) return null;
  const rawStatus = String(r.status ?? r.state ?? '').trim().toLowerCase();
  const status: 'seen' | 'caught' =
    /caught|captured|owned|bắt|bat|thu\s*phục|thu\s*phuc/.test(rawStatus)
      ? 'caught'
      : 'seen';
  const rawTypes = Array.isArray(r.types)
    ? r.types.map((t) => String(t || '').trim()).filter(Boolean).slice(0, 2)
    : resolved.seed?.types;
  return {
    dexId: resolved.dexId,
    species: resolved.species,
    status,
    ...(rawTypes && rawTypes.length > 0 ? { types: rawTypes } : {}),
    ...(pickStr(r, ['regionFound', 'region', 'location'], 80)
      ? { regionFound: pickStr(r, ['regionFound', 'region', 'location'], 80) }
      : {}),
    ...(pickStr(r, ['note', 'notes', 'moTa'], 140)
      ? { note: pickStr(r, ['note', 'notes', 'moTa'], 140) }
      : {}),
    ...(r.isShiny || r.shiny ? { isShiny: true } : {}),
  };
}

function parseHonorList(
  raw: unknown,
  defaultKind: 'badge' | 'ribbon' | 'credit',
): MvuPokemonHonor[] {
  if (!Array.isArray(raw)) return [];
  const out: MvuPokemonHonor[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && item.trim()) {
      out.push({ name: item.trim().slice(0, 80), kind: defaultKind });
      continue;
    }
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const r = item as Record<string, unknown>;
    const name = pickStr(r, ['name', 'title', 'ten'], 80);
    if (!name) continue;
    const location = pickStr(r, ['location', 'city', 'gym', 'hall'], 80);
    const issuer = pickStr(r, ['issuer', 'leader', 'professor', 'giver'], 64);
    const earnedAt = pickStr(r, ['earnedAt', 'date', 'ngay'], 48);
    const note = pickStr(r, ['note', 'desc', 'moTa'], 120);
    out.push({
      name,
      kind: defaultKind,
      ...(location ? { location } : {}),
      ...(issuer ? { issuer } : {}),
      ...(earnedAt ? { earnedAt } : {}),
      ...(note ? { note } : {}),
    });
  }
  return out;
}

function syncPokedexWithOwned(
  pokedex: MvuPokedexEntry[],
  owned: MvuPokemonUnit[],
  defaultRegion?: string,
): MvuPokedexEntry[] {
  const byKey = new Map<string, MvuPokedexEntry>();
  const keyOf = (dexId: number, species: string) =>
    dexId > 0 ? `dex:${dexId}` : `sp:${normalizePokemonNameKey(species)}`;

  for (const entry of pokedex) {
    const k = keyOf(entry.dexId, entry.species);
    const prev = byKey.get(k);
    if (!prev || (prev.status === 'seen' && entry.status === 'caught')) {
      byKey.set(k, { ...prev, ...entry, status: prev?.status === 'caught' ? 'caught' : entry.status });
    }
  }

  for (const unit of owned) {
    const k = keyOf(unit.dexId, unit.species);
    const prev = byKey.get(k);
    byKey.set(k, {
      dexId: unit.dexId || prev?.dexId || 0,
      species: unit.species || prev?.species || 'Pokémon',
      status: 'caught',
      types: unit.types.length > 0 ? unit.types : prev?.types,
      regionFound: prev?.regionFound || defaultRegion,
      note: prev?.note,
      ...(unit.isShiny || prev?.isShiny ? { isShiny: true } : {}),
    });
  }

  return Array.from(byKey.values()).sort((a, b) => {
    const da = a.dexId || 99999;
    const db = b.dexId || 99999;
    return da - db;
  });
}

export function sanitizeMvuPokemonMeta(
  rawPokemon: Record<string, unknown>,
): MvuPokemonMeta | undefined {
  const storyDate = pickStr(rawPokemon, ['storyDate', 'date', 'ngay'], 80);
  const region = pickStr(rawPokemon, ['region', 'daiKhu', 'grandRegion'], 100);
  const city = pickStr(rawPokemon, ['city', 'location', 'thanhPho'], 80);
  const moneyLabel = pickStr(
    rawPokemon,
    ['moneyLabel', 'money', 'pokedollar', 'currency', 'tienMat'],
    64,
  );
  const trainerRank = pickStr(
    rawPokemon,
    ['trainerRank', 'rank', 'capBac', 'cardTier'],
    80,
  );
  const careerPath = pickStr(
    rawPokemon,
    ['careerPath', 'career', 'ngheNghiep', 'role'],
    100,
  );
  const ageStage = pickStr(rawPokemon, ['ageStage', 'age', 'doTuoi'], 100);
  const familyBackground = pickStr(
    rawPokemon,
    ['familyBackground', 'background', 'giaThe', 'origin'],
    100,
  );
  const auraTalent = pickStr(rawPokemon, ['auraTalent', 'aura', 'nangLucAura'], 80);
  const academyCredits = pickStr(
    rawPokemon,
    ['academyCredits', 'tinChi', 'gpa'],
    64,
  );

  const rawParty = Array.isArray(rawPokemon.party)
    ? rawPokemon.party
    : Array.isArray(rawPokemon.doiHinh)
      ? rawPokemon.doiHinh
      : Array.isArray(rawPokemon.team)
        ? rawPokemon.team
        : [];
  const rawPcBox = Array.isArray(rawPokemon.pcBox)
    ? rawPokemon.pcBox
    : Array.isArray(rawPokemon.khoPc)
      ? rawPokemon.khoPc
      : Array.isArray(rawPokemon.storage)
        ? rawPokemon.storage
        : [];

  const parsedPartyAll: MvuPokemonUnit[] = [];
  rawParty.forEach((item, idx) => {
    const u = parsePokemonUnit(item, idx);
    if (u) parsedPartyAll.push(u);
  });

  // Enforce strict max 6 in active party; overflow safely into PC Box
  const party = parsedPartyAll.slice(0, 6);
  const overflow = parsedPartyAll.slice(6);

  const pcBox: MvuPokemonUnit[] = [...overflow];
  rawPcBox.forEach((item, idx) => {
    const u = parsePokemonUnit(item, idx + 100);
    if (u) pcBox.push(u);
  });

  const rawPokedex = Array.isArray(rawPokemon.pokedex)
    ? rawPokemon.pokedex
    : Array.isArray(rawPokemon.dex)
      ? rawPokemon.dex
      : [];
  const parsedDex: MvuPokedexEntry[] = [];
  for (const item of rawPokedex) {
    const e = parsePokedexEntry(item);
    if (e) parsedDex.push(e);
  }
  const pokedex = syncPokedexWithOwned(parsedDex, [...party, ...pcBox], region);

  const badges = parseHonorList(
    rawPokemon.badges ?? rawPokemon.huyHieu ?? rawPokemon.gymBadges,
    'badge',
  );
  const ribbons = parseHonorList(
    rawPokemon.ribbons ?? rawPokemon.ruyBang ?? rawPokemon.contestRibbons,
    'ribbon',
  );
  const credits = parseHonorList(
    rawPokemon.credits ?? rawPokemon.tinChiList ?? rawPokemon.academyAwards,
    'credit',
  );

  const hasContent =
    Boolean(
      storyDate ||
        region ||
        city ||
        moneyLabel ||
        trainerRank ||
        careerPath ||
        ageStage ||
        familyBackground ||
        auraTalent ||
        academyCredits,
    ) ||
    party.length > 0 ||
    pcBox.length > 0 ||
    pokedex.length > 0 ||
    badges.length > 0 ||
    ribbons.length > 0 ||
    credits.length > 0;

  if (!hasContent) return undefined;

  return {
    ...(storyDate ? { storyDate } : {}),
    ...(region ? { region } : {}),
    ...(city ? { city } : {}),
    ...(moneyLabel ? { moneyLabel } : {}),
    ...(trainerRank ? { trainerRank } : {}),
    ...(careerPath ? { careerPath } : {}),
    ...(ageStage ? { ageStage } : {}),
    ...(familyBackground ? { familyBackground } : {}),
    ...(auraTalent ? { auraTalent } : {}),
    ...(academyCredits ? { academyCredits } : {}),
    party,
    pcBox,
    pokedex,
    badges,
    ribbons,
    credits,
  };
}

function mergeHonorLists(
  prev: MvuPokemonHonor[] = [],
  incoming: MvuPokemonHonor[] = [],
): MvuPokemonHonor[] {
  const map = new Map<string, MvuPokemonHonor>();
  for (const item of prev) {
    const k = normalizePokemonNameKey(item.name);
    if (k) map.set(k, item);
  }
  for (const item of incoming) {
    const k = normalizePokemonNameKey(item.name);
    if (!k) continue;
    const old = map.get(k);
    map.set(k, { ...old, ...item });
  }
  return Array.from(map.values());
}

function unitSignatureKey(u: MvuPokemonUnit): string {
  const nick = u.nickname ? normalizePokemonNameKey(u.nickname) : '';
  return `${u.dexId || 0}:${normalizePokemonNameKey(u.species)}:${nick}`;
}

export function mergeMvuPokemonMeta(
  prev?: MvuPokemonMeta,
  incoming?: MvuPokemonMeta,
): MvuPokemonMeta | undefined {
  if (!prev && !incoming) return undefined;
  if (!prev) return incoming;
  if (!incoming) return prev;

  // Party: prefer incoming if non-empty, otherwise preserve previous
  const nextParty =
    incoming.party.length > 0 ? incoming.party.slice(0, 6) : prev.party.slice(0, 6);
  const partyKeys = new Set(nextParty.map(unitSignatureKey));

  // PC Box: merge previous + incoming, excluding units currently inside active party
  const pcMap = new Map<string, MvuPokemonUnit>();
  for (const u of prev.pcBox || []) {
    const k = unitSignatureKey(u);
    if (!partyKeys.has(k)) pcMap.set(k, u);
  }
  for (const u of incoming.pcBox || []) {
    const k = unitSignatureKey(u);
    if (!partyKeys.has(k)) pcMap.set(k, u);
  }
  const nextPcBox = Array.from(pcMap.values());

  const mergedDex = syncPokedexWithOwned(
    [...(prev.pokedex || []), ...(incoming.pokedex || [])],
    [...nextParty, ...nextPcBox],
    incoming.region || prev.region,
  );

  return {
    storyDate: incoming.storyDate || prev.storyDate,
    region: incoming.region || prev.region,
    city: incoming.city || prev.city,
    moneyLabel: incoming.moneyLabel || prev.moneyLabel,
    trainerRank: incoming.trainerRank || prev.trainerRank,
    careerPath: incoming.careerPath || prev.careerPath,
    ageStage: incoming.ageStage || prev.ageStage,
    familyBackground: incoming.familyBackground || prev.familyBackground,
    auraTalent: incoming.auraTalent || prev.auraTalent,
    academyCredits: incoming.academyCredits || prev.academyCredits,
    party: nextParty,
    pcBox: nextPcBox,
    pokedex: mergedDex,
    badges: mergeHonorLists(prev.badges, incoming.badges),
    ribbons: mergeHonorLists(prev.ribbons, incoming.ribbons),
    credits: mergeHonorLists(prev.credits, incoming.credits),
  };
}

export function buildStarterPokemonMetaFromProfile(
  starter?: PokemonStarterProfile,
  storyDateLabel?: string,
): MvuPokemonMeta | undefined {
  if (!starter) return undefined;
  const resolved = resolvePokemonSpeciesMeta(
    starter.starterSpecies,
    starter.starterDexId,
  );
  const dexId = clampPokemonDexId(resolved.dexId || starter.starterDexId) || 25;
  const species = resolved.species || starter.starterSpecies || 'Pikachu';
  const level = clampPokemonLevel(starter.starterLevel, 5);
  const types = resolved.seed?.types || ['Normal'];
  const baseStats = estimateDefaultPokemonStats(level, resolved.seed);
  const maxHp = Math.max(
    18,
    Math.round((2 * baseStats.hp * level) / 100 + level + 10),
  );
  const powerRank = computePokemonPowerRank(level, baseStats);
  const moves = resolvePokemonMovesForLevel({
    species,
    dexId,
    types,
    level,
    seed: resolved.seed,
  });
  const starterUnit: MvuPokemonUnit = {
    id: `starter_${dexId}`,
    dexId,
    species,
    ...(starter.starterNickname?.trim()
      ? { nickname: starter.starterNickname.trim() }
      : {}),
    gender: starter.starterGender || '♂',
    types,
    level,
    hp: { current: maxHp, max: maxHp },
    expPercent: 0,
    evolutionHint:
      resolved.seed?.evolutionHint || 'Lv.16 (Tiến hóa giai đoạn tiếp)',
    powerRank,
    friendship: level >= 30 ? 120 : 70,
    ability: resolved.seed?.ability,
    moves,
    ...(starter.starterShiny ? { isShiny: true } : {}),
    baseStats,
  };

  return {
    ...(storyDateLabel ? { storyDate: storyDateLabel } : {}),
    region: starter.regionName,
    city: starter.startingCity,
    moneyLabel: '₽ 3.000',
    trainerRank: 'Tân Binh (Thẻ Xanh Nhạt)',
    careerPath: starter.careerPath,
    ageStage: starter.ageStage,
    familyBackground: starter.familyBackground,
    ...(starter.auraTalent && !/^không\s*có/i.test(starter.auraTalent)
      ? { auraTalent: starter.auraTalent }
      : {}),
    party: [starterUnit],
    pcBox: [],
    pokedex: [
      {
        dexId,
        species,
        status: 'caught',
        types: starterUnit.types,
        regionFound: starter.regionName,
        ...(starter.starterShiny ? { isShiny: true } : {}),
      },
    ],
    badges: [],
    ribbons: [],
    credits: [],
  };
}

/**
 * Safeguards Turn 1 MVU initialization so if the AI accidentally defaulted the player's starter
 * to Lv. 5 despite a higher/custom `starterLevel` selected in the lobby, the unit's level,
 * HP, powerRank, and canon moveset are synchronized cleanly.
 */
export function enforceStarterPokemonLevelOnInitialMeta(
  pokemonMeta: MvuPokemonMeta | undefined,
  starter?: PokemonStarterProfile,
): MvuPokemonMeta | undefined {
  if (!pokemonMeta || !starter) return pokemonMeta;
  const targetLevel = clampPokemonLevel(starter.starterLevel, 5);
  if (pokemonMeta.party.length === 0) {
    const built = buildStarterPokemonMetaFromProfile(starter);
    return built ? { ...pokemonMeta, party: built.party } : pokemonMeta;
  }
  const resolvedStarter = resolvePokemonSpeciesMeta(
    starter.starterSpecies,
    starter.starterDexId,
  );
  const targetDexId = clampPokemonDexId(
    resolvedStarter.dexId || starter.starterDexId,
  );
  const targetKey = normalizePokemonNameKey(
    resolvedStarter.species || starter.starterSpecies || '',
  );

  let changed = false;
  const nextParty = pokemonMeta.party.map((unit, idx) => {
    const matchesStarter =
      (targetDexId > 0 && unit.dexId === targetDexId) ||
      (targetKey && normalizePokemonNameKey(unit.species) === targetKey) ||
      idx === 0;
    if (!matchesStarter) return unit;

    const unitMeta = resolvePokemonSpeciesMeta(unit.species, unit.dexId);
    const shouldSyncLevel = targetLevel !== 5 && unit.level === 5;
    const finalLevel = shouldSyncLevel ? targetLevel : unit.level;
    const baseStats =
      unit.baseStats || estimateDefaultPokemonStats(finalLevel, unitMeta.seed);
    const syncedMoves = sanitizePokemonMovesForLevel(unit.moves, {
      species: unit.species,
      dexId: unit.dexId,
      types: unit.types,
      level: finalLevel,
      seed: unitMeta.seed,
    });
    const movesChanged =
      syncedMoves.length !== unit.moves.length ||
      syncedMoves.some((m, i) => m !== unit.moves[i]);

    if (!shouldSyncLevel && !movesChanged) return unit;
    changed = true;
    const scaledMaxHp = shouldSyncLevel
      ? Math.max(
          18,
          Math.round((2 * baseStats.hp * finalLevel) / 100 + finalLevel + 10),
        )
      : unit.hp.max;
    const hpRatio =
      unit.hp.max > 0 ? Math.min(1, unit.hp.current / unit.hp.max) : 1;
    return {
      ...unit,
      level: finalLevel,
      hp: shouldSyncLevel
        ? {
            current: Math.max(1, Math.round(scaledMaxHp * hpRatio)),
            max: scaledMaxHp,
          }
        : unit.hp,
      powerRank: computePokemonPowerRank(finalLevel, baseStats),
      moves: syncedMoves,
    };
  });

  if (!changed) return pokemonMeta;
  return {
    ...pokemonMeta,
    party: nextParty,
  };
}
