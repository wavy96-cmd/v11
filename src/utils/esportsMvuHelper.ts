import type {
  MvuEsportsActiveMatch,
  MvuEsportsForumItem,
  MvuEsportsMatchSlot,
  MvuEsportsMeta,
  MvuEsportsRival,
  MvuEsportsStage,
  MvuEsportsStanding,
  MvuEsportsStats,
  MvuEsportsTeammate,
} from '../types/ark';

export const ESPORTS_STAGE_ORDER: readonly MvuEsportsStage[] = [
  'Vòng bảng',
  'First Stand',
  'Playoff',
  'MSI',
  'Chung kết Thế giới',
] as const;

function cleanStr(val: unknown, maxLen = 220): string {
  if (typeof val === 'number' && Number.isFinite(val)) return String(val);
  if (typeof val !== 'string') return '';
  return val.replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

function clampInt(val: unknown, min: number, max: number, fallback: number): number {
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

export function isEsportsHeadCoachRole(
  careerMode?: string,
  role?: string,
): boolean {
  if (careerMode === 'head_coach') return true;
  if (careerMode === 'player') return false;
  return /(?:head\s*coach|huấn\s*luyện\s*viên|\bhlv\b|ban\s*huấn\s*luyện|giám\s*đốc\s*chiến\s*thuật)/i.test(
    String(role || ''),
  );
}

export function getDefaultMediaPressureLabel(pressure: number): string {
  if (pressure >= 82) return 'Báo động đỏ · Nguy cơ xe tải biểu ngữ';
  if (pressure >= 65) return 'Bão dư luận FMKorea / Hupu / Reddit';
  if (pressure >= 42) return 'Tranh luận sôi nổi · Kỳ vọng lớn';
  if (pressure >= 20) return 'Tích cực · Fan ủng hộ';
  return 'Yên ả · Sân khấu thuận lợi';
}

export function normalizeEsportsStage(raw: unknown): MvuEsportsStage {
  const text = cleanStr(raw, 80).toLowerCase();
  if (!text) return 'Vòng bảng';
  if (/thế\s*giới|worlds|cktg|summoner/i.test(text)) {
    return 'Chung kết Thế giới';
  }
  if (/\bmsi\b|mid[-\s]*season/i.test(text)) {
    return 'MSI';
  }
  if (/first\s*stand/i.test(text)) {
    return 'First Stand';
  }
  if (/chung\s*kết\s*khu\s*vực|finals/i.test(text)) {
    return 'Chung kết Khu vực';
  }
  if (/playoff|loại\s*trực\s*tiếp|tứ\s*kết|bán\s*kết|bo5/i.test(text)) {
    return 'Playoff';
  }
  return 'Vòng bảng';
}

export function getEsportsStageIndex(stage: MvuEsportsStage): number {
  if (stage === 'Chung kết Khu vực') return 2;
  const idx = ESPORTS_STAGE_ORDER.indexOf(stage);
  return idx >= 0 ? idx : 0;
}

export function computeEsportsOverallRating(stats: MvuEsportsStats): number {
  const values = [stats.apm, stats.tactics, stats.mentality];
  if (typeof stats.championPool === 'number') values.push(stats.championPool);
  else values.push(stats.reflex);
  if (typeof stats.synergy === 'number') values.push(stats.synergy);
  return Math.round(values.reduce((acc, v) => acc + v, 0) / values.length);
}

function cleanStringList(raw: unknown, limit = 8, itemMaxLen = 40): string[] {
  if (Array.isArray(raw)) {
    return raw
      .map((x) => cleanStr(x, itemMaxLen))
      .filter(Boolean)
      .slice(0, limit);
  }
  if (typeof raw === 'string') {
    return raw
      .split(/[,/·•|]+/)
      .map((s) => cleanStr(s, itemMaxLen))
      .filter(Boolean)
      .slice(0, limit);
  }
  return [];
}

function sanitizeMatchSlots(raw: unknown): MvuEsportsMatchSlot[] {
  if (!Array.isArray(raw)) return [];
  const out: MvuEsportsMatchSlot[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const champion = cleanStr(rec.champion ?? rec.champ ?? rec.pick, 40);
    const ign = cleanStr(rec.ign ?? rec.player ?? rec.name, 40);
    const role = cleanStr(rec.role ?? rec.lane ?? rec.pos, 30) || 'Lane';
    if (!champion && !ign) continue;
    const csNum =
      typeof rec.cs === 'number' && Number.isFinite(rec.cs)
        ? Math.max(0, Math.round(rec.cs))
        : undefined;
    out.push({
      ign: ign || role,
      role,
      champion: champion || 'Unknown',
      ...(cleanStr(rec.kda, 24) ? { kda: cleanStr(rec.kda, 24) } : {}),
      ...(csNum !== undefined ? { cs: csNum } : {}),
      ...(cleanStr(rec.note, 100) ? { note: cleanStr(rec.note, 100) } : {}),
      ...(Boolean(rec.isPlayer) ? { isPlayer: true } : {}),
    });
    if (out.length >= 5) break;
  }
  return out;
}

function sanitizeActiveMatch(raw: unknown): MvuEsportsActiveMatch | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const rec = raw as Record<string, unknown>;
  const seriesLabel = cleanStr(rec.seriesLabel ?? rec.series ?? rec.matchTitle, 110) || undefined;
  const format = cleanStr(rec.format ?? rec.draftFormat, 60) || undefined;
  const gameClock = cleanStr(rec.gameClock ?? rec.time ?? rec.clock, 60) || undefined;
  const scoreLabel = cleanStr(rec.scoreLabel ?? rec.kills ?? rec.score, 60) || undefined;
  const goldDiff = cleanStr(rec.goldDiff ?? rec.gold, 60) || undefined;
  const blueTeam = cleanStr(rec.blueTeam ?? rec.blueName, 50) || undefined;
  const redTeam = cleanStr(rec.redTeam ?? rec.redName, 50) || undefined;
  const blueBans = cleanStringList(rec.blueBans, 5);
  const redBans = cleanStringList(rec.redBans, 5);
  const fearlessLocked = cleanStringList(rec.fearlessLocked ?? rec.lockedChamps, 20);
  const blueLineup = sanitizeMatchSlots(rec.blueLineup ?? rec.bluePicks ?? rec.blue);
  const redLineup = sanitizeMatchSlots(rec.redLineup ?? rec.redPicks ?? rec.red);

  const hasAny =
    Boolean(seriesLabel || format || gameClock || scoreLabel || goldDiff || blueTeam || redTeam) ||
    blueBans.length > 0 ||
    redBans.length > 0 ||
    fearlessLocked.length > 0 ||
    blueLineup.length > 0 ||
    redLineup.length > 0;

  if (!hasAny) return undefined;

  return {
    ...(seriesLabel ? { seriesLabel } : {}),
    ...(format ? { format } : {}),
    ...(gameClock ? { gameClock } : {}),
    ...(scoreLabel ? { scoreLabel } : {}),
    ...(goldDiff ? { goldDiff } : {}),
    ...(blueTeam ? { blueTeam } : {}),
    ...(redTeam ? { redTeam } : {}),
    ...(blueBans.length > 0 ? { blueBans } : {}),
    ...(redBans.length > 0 ? { redBans } : {}),
    ...(fearlessLocked.length > 0 ? { fearlessLocked } : {}),
    ...(blueLineup.length > 0 ? { blueLineup } : {}),
    ...(redLineup.length > 0 ? { redLineup } : {}),
  };
}

export function sanitizeMvuEsportsMeta(
  raw: Record<string, unknown>,
): MvuEsportsMeta | undefined {
  if (!raw || typeof raw !== 'object') return undefined;

  const ign = cleanStr(raw.ign ?? raw.playerId ?? raw.id ?? raw.tag, 50);
  const role = cleanStr(raw.role ?? raw.position ?? raw.lane, 60) || 'Đường Giữa';
  const rawCareerMode = cleanStr(raw.careerMode ?? raw.mode, 30).toLowerCase();
  const careerMode: 'player' | 'head_coach' =
    rawCareerMode === 'head_coach' ||
    rawCareerMode === 'coach' ||
    isEsportsHeadCoachRole(undefined, role)
      ? 'head_coach'
      : 'player';

  const signatureChamps = cleanStringList(
    raw.signatureChamps ?? raw.champions ?? raw.pool ?? raw.mains,
    8,
  );
  const teamName = cleanStr(raw.teamName ?? raw.team ?? raw.club, 70);
  const leagueName = cleanStr(raw.leagueName ?? raw.league ?? raw.region, 60) || undefined;
  const tournamentEvent =
    cleanStr(raw.tournamentEvent ?? raw.tournament ?? raw.event, 80) || undefined;
  const fearlessDraft =
    typeof raw.fearlessDraft === 'boolean' ? raw.fearlessDraft : true;
  const mediaPressure =
    raw.mediaPressure !== undefined || raw.fanPressure !== undefined
      ? clampInt(raw.mediaPressure ?? raw.fanPressure, 0, 100, 35)
      : undefined;
  const mediaPressureLabel =
    cleanStr(raw.mediaPressureLabel ?? raw.fanMood, 90) ||
    (mediaPressure !== undefined
      ? getDefaultMediaPressureLabel(mediaPressure)
      : undefined);

  const salaryLabel = cleanStr(raw.salaryLabel ?? raw.salary ?? raw.contract, 80) || undefined;
  const cashLabel =
    cleanStr(raw.cashLabel ?? raw.cashBalance ?? raw.cash ?? raw.balance ?? raw.money, 80) ||
    undefined;
  const assets = cleanStringList(
    raw.assets ?? raw.properties ?? raw.holdings ?? raw.taiSan,
    12,
    80,
  );
  const rankTier = cleanStr(raw.rankTier ?? raw.rank ?? raw.soloQueue, 70) || undefined;

  const rawStats =
    raw.stats && typeof raw.stats === 'object'
      ? (raw.stats as Record<string, unknown>)
      : raw;
  const stats: MvuEsportsStats = {
    apm: clampInt(rawStats.apm ?? rawStats.mechanics ?? rawStats.micro, 0, 100, 84),
    reflex: clampInt(rawStats.reflex ?? rawStats.reaction, 0, 100, 84),
    tactics: clampInt(rawStats.tactics ?? rawStats.macro ?? rawStats.iq, 0, 100, 82),
    mentality: clampInt(rawStats.mentality ?? rawStats.mental ?? rawStats.composure, 0, 100, 82),
    championPool: clampInt(
      rawStats.championPool ?? rawStats.champPool ?? rawStats.poolDepth,
      0,
      100,
      80,
    ),
    synergy: clampInt(
      rawStats.synergy ?? rawStats.teamSynergy ?? rawStats.chemistry,
      0,
      100,
      78,
    ),
  };

  const stage = normalizeEsportsStage(raw.stage ?? raw.round ?? raw.phase);
  const seasonLabel = cleanStr(raw.seasonLabel ?? raw.season, 80) || undefined;
  const wins = clampInt(raw.wins ?? raw.win, 0, 99, 0);
  const losses = clampInt(raw.losses ?? raw.loss, 0, 99, 0);
  const teamRank = cleanStr(raw.teamRank ?? raw.standing ?? raw.placement, 40) || undefined;
  const nextMatch = cleanStr(raw.nextMatch ?? raw.upcomingMatch, 110) || undefined;
  const headline = cleanStr(raw.headline ?? raw.summary, 180) || undefined;
  const activeMatch = sanitizeActiveMatch(
    raw.activeMatch ?? raw.currentMatch ?? raw.match ?? raw.draft,
  );

  const rawStandings = Array.isArray(raw.standings ?? raw.leaderboard)
    ? ((raw.standings ?? raw.leaderboard) as unknown[])
    : [];
  const standings: MvuEsportsStanding[] = [];
  const seenStandings = new Set<string>();
  for (let i = 0; i < rawStandings.length; i += 1) {
    const item = rawStandings[i];
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const team = cleanStr(rec.team ?? rec.name, 60);
    if (!team) continue;
    const key = normalizeKey(team);
    if (seenStandings.has(key)) continue;
    seenStandings.add(key);
    standings.push({
      rank: clampInt(rec.rank ?? rec.pos, 1, 32, standings.length + 1),
      team,
      wins: clampInt(rec.wins ?? rec.w, 0, 99, 0),
      losses: clampInt(rec.losses ?? rec.l, 0, 99, 0),
      ...(cleanStr(rec.pointsLabel ?? rec.points, 30)
        ? { pointsLabel: cleanStr(rec.pointsLabel ?? rec.points, 30) }
        : {}),
      ...(Boolean(rec.isPlayerTeam) ? { isPlayerTeam: true } : {}),
    });
  }
  standings.sort((a, b) => a.rank - b.rank);

  const rawTeammates = Array.isArray(raw.teammates ?? raw.roster)
    ? ((raw.teammates ?? raw.roster) as unknown[])
    : [];
  const teammates: MvuEsportsTeammate[] = [];
  const seenTeammates = new Set<string>();
  for (const item of rawTeammates) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const tIgn = cleanStr(rec.ign ?? rec.name ?? rec.id, 50);
    if (!tIgn) continue;
    const key = normalizeKey(tIgn);
    if (seenTeammates.has(key)) continue;
    seenTeammates.add(key);
    const champs = cleanStringList(rec.signatureChamps ?? rec.champs, 5);
    teammates.push({
      ign: tIgn,
      ...(cleanStr(rec.realName, 50) ? { realName: cleanStr(rec.realName, 50) } : {}),
      role: cleanStr(rec.role ?? rec.position, 40) || 'Đồng đội',
      ...(champs.length > 0 ? { signatureChamps: champs } : {}),
      synergy: clampInt(rec.synergy ?? rec.chemistry ?? rec.bond, 0, 100, 75),
      ...(cleanStr(rec.form ?? rec.status, 50)
        ? { form: cleanStr(rec.form ?? rec.status, 50) }
        : {}),
      ...(cleanStr(rec.note ?? rec.desc, 140)
        ? { note: cleanStr(rec.note ?? rec.desc, 140) }
        : {}),
    });
  }

  const rawRivals = Array.isArray(raw.rivals ?? raw.opponents)
    ? ((raw.rivals ?? raw.opponents) as unknown[])
    : [];
  const rivals: MvuEsportsRival[] = [];
  const seenRivals = new Set<string>();
  for (const item of rawRivals) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const rIgn = cleanStr(rec.ign ?? rec.name, 50);
    if (!rIgn) continue;
    const key = normalizeKey(rIgn);
    if (seenRivals.has(key)) continue;
    seenRivals.add(key);
    rivals.push({
      ign: rIgn,
      ...(cleanStr(rec.team, 60) ? { team: cleanStr(rec.team, 60) } : {}),
      ...(cleanStr(rec.role ?? rec.position, 40)
        ? { role: cleanStr(rec.role ?? rec.position, 40) }
        : {}),
      ...(cleanStr(rec.threatLevel ?? rec.tier, 40)
        ? { threatLevel: cleanStr(rec.threatLevel ?? rec.tier, 40) }
        : {}),
      ...(cleanStr(rec.rivalryNote ?? rec.note ?? rec.desc, 150)
        ? { rivalryNote: cleanStr(rec.rivalryNote ?? rec.note ?? rec.desc, 150) }
        : {}),
    });
  }

  const rawForum = Array.isArray(raw.forumBuzz ?? raw.transfers ?? raw.news ?? raw.forum)
    ? ((raw.forumBuzz ?? raw.transfers ?? raw.news ?? raw.forum) as unknown[])
    : [];
  const forumBuzz: MvuEsportsForumItem[] = [];
  const seenForum = new Set<string>();
  for (const item of rawForum) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const title = cleanStr(rec.title ?? rec.headline, 120);
    const summary = cleanStr(rec.summary ?? rec.content ?? rec.body, 220);
    if (!title && !summary) continue;
    const key = normalizeKey(title || summary);
    if (seenForum.has(key)) continue;
    seenForum.add(key);
    forumBuzz.push({
      title: title || 'Tin nóng LoL Esports',
      source: cleanStr(rec.source, 50) || 'FMKorea · Reddit',
      ...(cleanStr(rec.tag ?? rec.category, 40)
        ? { tag: cleanStr(rec.tag ?? rec.category, 40) }
        : {}),
      summary: summary || title,
    });
  }

  const hasContent =
    Boolean(ign) ||
    Boolean(teamName) ||
    Boolean(headline) ||
    Boolean(cashLabel) ||
    Boolean(activeMatch) ||
    assets.length > 0 ||
    signatureChamps.length > 0 ||
    standings.length > 0 ||
    teammates.length > 0 ||
    rivals.length > 0 ||
    forumBuzz.length > 0 ||
    raw.stats !== undefined;

  if (!hasContent) return undefined;

  return {
    careerMode,
    ign: ign || (careerMode === 'head_coach' ? 'HeadCoach' : 'ProPlayer'),
    role,
    ...(signatureChamps.length > 0 ? { signatureChamps } : {}),
    teamName: teamName || 'Chiến đội mới',
    ...(leagueName ? { leagueName } : {}),
    ...(tournamentEvent ? { tournamentEvent } : {}),
    fearlessDraft,
    ...(mediaPressure !== undefined ? { mediaPressure } : {}),
    ...(mediaPressureLabel ? { mediaPressureLabel } : {}),
    ...(salaryLabel ? { salaryLabel } : {}),
    ...(cashLabel ? { cashLabel } : {}),
    ...(assets.length > 0 ? { assets } : {}),
    ...(rankTier ? { rankTier } : {}),
    stats,
    stage,
    ...(seasonLabel ? { seasonLabel } : {}),
    wins,
    losses,
    ...(teamRank ? { teamRank } : {}),
    ...(nextMatch ? { nextMatch } : {}),
    ...(headline ? { headline } : {}),
    ...(activeMatch ? { activeMatch } : {}),
    ...(standings.length > 0 ? { standings } : {}),
    ...(teammates.length > 0 ? { teammates } : {}),
    ...(rivals.length > 0 ? { rivals } : {}),
    ...(forumBuzz.length > 0 ? { forumBuzz } : {}),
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

export function mergeMvuEsportsMeta(
  prev?: MvuEsportsMeta,
  inc?: MvuEsportsMeta,
): MvuEsportsMeta | undefined {
  if (!prev && !inc) return undefined;
  if (!prev) return inc;
  if (!inc) return prev;

  const mergedTeammates = mergeListByKey(
    prev.teammates,
    inc.teammates,
    (t) => t.ign,
    (a, b) => ({
      ...a,
      ...b,
      realName: b.realName || a.realName,
      signatureChamps:
        b.signatureChamps && b.signatureChamps.length > 0
          ? b.signatureChamps
          : a.signatureChamps,
      form: b.form || a.form,
      note: b.note || a.note,
    }),
  );

  const mergedRivals = mergeListByKey(
    prev.rivals,
    inc.rivals,
    (r) => r.ign,
    (a, b) => ({
      ...a,
      ...b,
      team: b.team || a.team,
      role: b.role || a.role,
      threatLevel: b.threatLevel || a.threatLevel,
      rivalryNote: b.rivalryNote || a.rivalryNote,
    }),
  );

  const combinedForum: MvuEsportsForumItem[] = [];
  const seenForum = new Set<string>();
  for (const item of [...(inc.forumBuzz || []), ...(prev.forumBuzz || [])]) {
    const key = normalizeKey(item.title);
    if (seenForum.has(key)) continue;
    seenForum.add(key);
    combinedForum.push(item);
    if (combinedForum.length >= 10) break;
  }

  const mergedActiveMatch: MvuEsportsActiveMatch | undefined =
    inc.activeMatch && prev.activeMatch
      ? {
          ...prev.activeMatch,
          ...inc.activeMatch,
          blueBans:
            inc.activeMatch.blueBans && inc.activeMatch.blueBans.length > 0
              ? inc.activeMatch.blueBans
              : prev.activeMatch.blueBans,
          redBans:
            inc.activeMatch.redBans && inc.activeMatch.redBans.length > 0
              ? inc.activeMatch.redBans
              : prev.activeMatch.redBans,
          fearlessLocked:
            inc.activeMatch.fearlessLocked && inc.activeMatch.fearlessLocked.length > 0
              ? inc.activeMatch.fearlessLocked
              : prev.activeMatch.fearlessLocked,
          blueLineup:
            inc.activeMatch.blueLineup && inc.activeMatch.blueLineup.length > 0
              ? inc.activeMatch.blueLineup
              : prev.activeMatch.blueLineup,
          redLineup:
            inc.activeMatch.redLineup && inc.activeMatch.redLineup.length > 0
              ? inc.activeMatch.redLineup
              : prev.activeMatch.redLineup,
        }
      : inc.activeMatch || prev.activeMatch;

  const mediaPressure = inc.mediaPressure ?? prev.mediaPressure;

  return {
    careerMode: inc.careerMode || prev.careerMode,
    ign: inc.ign || prev.ign,
    role: inc.role || prev.role,
    ...((inc.signatureChamps && inc.signatureChamps.length > 0) ||
    (prev.signatureChamps && prev.signatureChamps.length > 0)
      ? {
          signatureChamps:
            inc.signatureChamps && inc.signatureChamps.length > 0
              ? inc.signatureChamps
              : prev.signatureChamps,
        }
      : {}),
    teamName: inc.teamName || prev.teamName,
    ...(inc.leagueName || prev.leagueName
      ? { leagueName: inc.leagueName || prev.leagueName }
      : {}),
    ...(inc.tournamentEvent || prev.tournamentEvent
      ? { tournamentEvent: inc.tournamentEvent || prev.tournamentEvent }
      : {}),
    fearlessDraft: inc.fearlessDraft ?? prev.fearlessDraft ?? true,
    ...(mediaPressure !== undefined ? { mediaPressure } : {}),
    ...(inc.mediaPressureLabel || prev.mediaPressureLabel
      ? { mediaPressureLabel: inc.mediaPressureLabel || prev.mediaPressureLabel }
      : {}),
    ...(inc.salaryLabel || prev.salaryLabel
      ? { salaryLabel: inc.salaryLabel || prev.salaryLabel }
      : {}),
    ...(inc.cashLabel || prev.cashLabel
      ? { cashLabel: inc.cashLabel || prev.cashLabel }
      : {}),
    ...((inc.assets && inc.assets.length > 0) || (prev.assets && prev.assets.length > 0)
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
    ...(inc.rankTier || prev.rankTier
      ? { rankTier: inc.rankTier || prev.rankTier }
      : {}),
    stats: {
      apm: inc.stats?.apm ?? prev.stats.apm,
      reflex: inc.stats?.reflex ?? prev.stats.reflex,
      tactics: inc.stats?.tactics ?? prev.stats.tactics,
      mentality: inc.stats?.mentality ?? prev.stats.mentality,
      championPool: inc.stats?.championPool ?? prev.stats.championPool ?? 80,
      synergy: inc.stats?.synergy ?? prev.stats.synergy ?? 78,
    },
    stage: inc.stage || prev.stage,
    ...(inc.seasonLabel || prev.seasonLabel
      ? { seasonLabel: inc.seasonLabel || prev.seasonLabel }
      : {}),
    wins: inc.wins ?? prev.wins,
    losses: inc.losses ?? prev.losses,
    ...(inc.teamRank || prev.teamRank
      ? { teamRank: inc.teamRank || prev.teamRank }
      : {}),
    ...(inc.nextMatch || prev.nextMatch
      ? { nextMatch: inc.nextMatch || prev.nextMatch }
      : {}),
    ...(inc.headline || prev.headline
      ? { headline: inc.headline || prev.headline }
      : {}),
    ...(mergedActiveMatch ? { activeMatch: mergedActiveMatch } : {}),
    ...(inc.standings && inc.standings.length > 0
      ? { standings: inc.standings }
      : prev.standings && prev.standings.length > 0
        ? { standings: prev.standings }
        : {}),
    ...(mergedTeammates ? { teammates: mergedTeammates } : {}),
    ...(mergedRivals ? { rivals: mergedRivals } : {}),
    ...(combinedForum.length > 0 ? { forumBuzz: combinedForum } : {}),
  };
}
