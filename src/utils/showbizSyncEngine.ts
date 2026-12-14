import type {
  ArkState,
  ShowbizAssistantUndoSnapshot,
  ShowbizBankTransaction,
  ShowbizCelebrityRelationshipRecord,
  ShowbizCelebrityRelationshipStatus,
  ShowbizCreatorStats,
  ShowbizDistributionRecord,
  ShowbizEconomyState,
  ShowbizMusicChartBoard,
  ShowbizMusicChartEntry,
  ShowbizMusicRelease,
  ShowbizNewsArticle,
  ShowbizPhoneComment,
  ShowbizPhonePost,
  ShowbizPhoneState,
  ShowbizRegionId,
  ShowbizReleaseTrackItem,
  ShowbizStoryChartMilestone,
  ShowbizStoryChartScope,
  ShowbizTrendingItem,
} from '../types/ark';
import {
  advanceShowbizVenturesByStoryClock,
  ensureShowbizEconomyState,
  formatUsd,
  refreshShowbizChartsAndMarket,
  syncBillboardDailyByStoryCycle,
} from './showbizEconomy';
import { advanceFlagshipBranchesByStoryClock } from './showbizFlagshipEngine';
import {
  dedupeCelebrityRelationshipComments,
  formatCompactMediaCount,
  mergePreservedMcCommentsIntoTrendingVideos,
  refreshCelebrityRelationshipCommentsPreservingMc,
  syncAllTrendingYoutubeCommentsFromStory,
  syncYoutubeSubLeaderboard,
} from './showbizMediaEngine';
import { dedupeShowbizPhoneComments, getShowbizMcProfile } from './showbizPhone';
import { SHOWBIZ_NPC_DIRECTORY } from './showbizNpcDirectory';
import {
  buildRegionSpotifyCharts,
  ensureReleasePerTrackStats,
  getMusicReleaseProjectLabel,
  getShowbizRegionMeta,
  isMultiTrackProjectRelease,
  resolveShowbizRegion,
} from './showbizRegionEngine';
import {
  formatInGameRelativeTime,
  getStoryClockStamp,
} from './storyClock';
import {
  ensureStarterThreadsFeed,
  processPendingRapidLikesIntoThreads,
} from './showbizThreadsEngine';
import {
  advanceShowbizBeefsByStoryClock,
  computeActiveBeefFameMultiplier,
} from './showbizBeefEngine';
import { resolveMusicGenreProfile } from './showbizMusicGenres';
import { detectAndIngestStoryNpcPhoneActivity } from './showbizPhoneNotifications';
import { ensureAndRefreshYoutubeReactions } from './showbizReactionEngine';
import { syncDailyMusicRevenueReport } from './showbizRevenueEngine';
import {
  buildSeedOrScanRedditPosts,
  buildSeedOrScanXPosts,
} from './showbizXRedditEngine';
import {
  evaluateDailySystemUpdateSnapshot,
  recordDailyUpdateLog,
} from './showbizDailyUpdateEngine';
import type {
  ShowbizDailySystemUpdateLog,
  ShowbizPhoneNotificationItem,
  ShowbizPhoneToStoryEvent,
} from '../types/ark';

export interface ShowbizFullSyncResult {
  nextPhone: ShowbizPhoneState;
  summary: string;
  changes: string[];
  deltaRoyaltyUsd: number;
  syncedReleasesCount: number;
  newsAdded: number;
  postsAdded: number;
}

function normalizeMatchKey(text?: string): string {
  return (text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function isMcChartEntry(
  entry: ShowbizMusicChartEntry,
  mcKeys: Set<string>,
  releaseTitleKeys: Set<string>,
): boolean {
  if (entry.isMcTrack === true) return true;
  if (entry.contactId || entry.id.includes('_story_npc_')) return false;
  const artistKey = normalizeMatchKey(entry.artist);
  if (artistKey && mcKeys.has(artistKey)) return true;
  const artistTokens = (entry.artist || '')
    .split(/\s*(?:&|feat\.?|ft\.?|x|,|\+)\s*/i)
    .map((part) => normalizeMatchKey(part))
    .filter((k) => k.length >= 2);
  if (artistTokens.some((tok) => mcKeys.has(tok))) return true;
  const titleKey = normalizeMatchKey(entry.title);
  if (
    entry.isStoryArtist &&
    !entry.contactId &&
    titleKey &&
    releaseTitleKeys.has(titleKey) &&
    artistTokens.length === 0
  ) {
    return true;
  }
  return false;
}

/**
 * Ước tính mốc tối thiểu thực tế của lượt stream Spotify & view YouTube tương ứng thứ hạng Billboard Hot 100
 */
function computeBillboardRankFloorMetrics(rank: number): {
  minSpotifyStreams: number;
  minDailyStreams: number;
  minYoutubeViews: number;
  rankRoyaltyBonusUsd: number;
  minMonthlyListeners: number;
  minYtSubsBoost: number;
  minIgBoost: number;
} {
  const clamped = Math.max(1, Math.min(100, Math.round(rank)));
  if (clamped === 1) {
    return {
      minSpotifyStreams: 24_500_000,
      minDailyStreams: 2_850_000,
      minYoutubeViews: 14_200_000,
      rankRoyaltyBonusUsd: 165_000,
      minMonthlyListeners: 14_500_000,
      minYtSubsBoost: 240_000,
      minIgBoost: 360_000,
    };
  }
  if (clamped <= 5) {
    return {
      minSpotifyStreams: 14_000_000 + (6 - clamped) * 1_800_000,
      minDailyStreams: 1_550_000 + (6 - clamped) * 220_000,
      minYoutubeViews: 8_200_000 + (6 - clamped) * 1_000_000,
      rankRoyaltyBonusUsd: 92_000 + (6 - clamped) * 12_500,
      minMonthlyListeners: 9_200_000 + (6 - clamped) * 900_000,
      minYtSubsBoost: 145_000,
      minIgBoost: 220_000,
    };
  }
  if (clamped <= 10) {
    return {
      minSpotifyStreams: 8_500_000 + (11 - clamped) * 950_000,
      minDailyStreams: 920_000 + (11 - clamped) * 110_000,
      minYoutubeViews: 5_000_000 + (11 - clamped) * 550_000,
      rankRoyaltyBonusUsd: 54_000 + (11 - clamped) * 6_500,
      minMonthlyListeners: 5_800_000 + (11 - clamped) * 550_000,
      minYtSubsBoost: 95_000,
      minIgBoost: 145_000,
    };
  }
  if (clamped <= 25) {
    const factor = 26 - clamped;
    return {
      minSpotifyStreams: 3_600_000 + factor * 290_000,
      minDailyStreams: 410_000 + factor * 30_000,
      minYoutubeViews: 2_200_000 + factor * 175_000,
      rankRoyaltyBonusUsd: 24_000 + factor * 1_800,
      minMonthlyListeners: 2_650_000 + factor * 185_000,
      minYtSubsBoost: 52_000,
      minIgBoost: 78_000,
    };
  }
  if (clamped <= 50) {
    const factor = 51 - clamped;
    return {
      minSpotifyStreams: 1_450_000 + factor * 82_000,
      minDailyStreams: 185_000 + factor * 8_500,
      minYoutubeViews: 920_000 + factor * 48_000,
      rankRoyaltyBonusUsd: 10_500 + factor * 520,
      minMonthlyListeners: 1_150_000 + factor * 56_000,
      minYtSubsBoost: 24_000,
      minIgBoost: 38_000,
    };
  }
  // Rank 51..100
  const factor = 101 - clamped;
  return {
    minSpotifyStreams: 420_000 + factor * 20_000,
    minDailyStreams: 58_000 + factor * 2_400,
    minYoutubeViews: 280_000 + factor * 12_500,
    rankRoyaltyBonusUsd: 3_600 + factor * 135,
    minMonthlyListeners: 390_000 + factor * 14_500,
    minYtSubsBoost: 9_500,
    minIgBoost: 15_000,
  };
}

export function computeCumulativeReleaseRoyaltyUsd(
  release: Pick<
    ShowbizMusicRelease,
    'spotifyStreams' | 'viewsCount' | 'billboardCurrentRank' | 'billboardPeakRank' | 'audioQualityScore'
  >,
): number {
  const streams = Math.max(0, Number(release.spotifyStreams) || 0);
  const views = Math.max(0, Number(release.viewsCount) || 0);
  const bestRank = release.billboardPeakRank || release.billboardCurrentRank;
  const bbBonus =
    bestRank && bestRank >= 1 && bestRank <= 100
      ? computeBillboardRankFloorMetrics(bestRank).rankRoyaltyBonusUsd
      : 0;
  const qualityMult =
    release.audioQualityScore && release.audioQualityScore >= 85
      ? 1.12
      : release.audioQualityScore && release.audioQualityScore >= 75
        ? 1.05
        : 1;
  // Spotify ~$0.0042/stream + YouTube ~$0.0024/view + radio/sync licensing bonus khi vào Billboard
  const raw = (streams * 0.0042 + views * 0.0024 + bbBonus) * qualityMult;
  return Number(Math.max(0, raw).toFixed(2));
}

function getBillboardMilestoneMeta(rank: number): {
  key: string;
  label: string;
  isBreaking: boolean;
} {
  if (rank === 1) {
    return { key: 'bb_no1', label: 'QUÁN QUÂN #1 BILLBOARD HOT 100', isBreaking: true };
  }
  if (rank <= 10) {
    return { key: 'bb_top10', label: `TOP 10 BILLBOARD (#${rank})`, isBreaking: true };
  }
  if (rank <= 40) {
    return { key: 'bb_top40', label: `TOP 40 BILLBOARD (#${rank})`, isBreaking: true };
  }
  return { key: 'bb_top100', label: `BILLBOARD HOT 100 (#${rank})`, isBreaking: false };
}

/**
 * Đồng bộ chéo toàn bộ hệ sinh thái Showbiz từ BXH Billboard / Regional / Spotify / YouTube:
 * - Cập nhật thứ hạng, lượt stream Spotify, view YouTube cho các ca khúc của Main.
 * - Tính lại doanh thu bản quyền thực tế (không còn bị kẹt mốc cũ như $991), đồng bộ sang Distro & giải ngân phần chênh lệch vào Ngân hàng.
 * - Cập nhật đồng bộ Creator Stats (Spotify Monthly Listeners, YouTube Subs, Insta Followers), Spotify Charts & YouTube Top 100.
 * - Tự sinh tin báo chí Showbiz & bài đăng MXH khi lọt/thăng hạng Billboard Top 100 (chống trùng mốc).
 */
function inferChartScopeFromLabel(rawLabel: string): {
  scope: ShowbizStoryChartScope;
  chartName: string;
} {
  const lower = normalizeMatchKey(rawLabel);
  if (/hot\s*trending/.test(lower)) {
    return { scope: 'hot_trending', chartName: 'Hot Trending Songs' };
  }
  if (/billboard|hot\s*100|global\s*200/.test(lower)) {
    return { scope: 'billboard', chartName: 'Billboard Hot 100' };
  }
  if (/viral/.test(lower)) {
    return { scope: 'viral', chartName: 'Viral 50' };
  }
  if (/spotify/.test(lower)) {
    return { scope: 'spotify', chartName: 'Spotify Top Charts' };
  }
  if (/melon|zing|nhaccuatui|vpop|kpop|jpop|regional|noi\s*dia|quoc\s*noi/.test(lower)) {
    return { scope: 'regional', chartName: 'BXH Khu vực' };
  }
  return { scope: 'trending', chartName: 'Top Trending' };
}

/**
 * Quét các lượt truyện gần đây + bộ nhớ truyện để trích xuất thành tích BXH / Trending / Hot Trending / Viral / Billboard
 * của Main (Wavy) để Showbiz Phone & BXH không bao giờ bị kẹt ở "Ngoài Top 100" khi trong truyện đã đạt hạng.
 */
export function extractStoryChartAndTrendingAchievements(
  state: ArkState,
  phone: ShowbizPhoneState,
): ShowbizStoryChartMilestone[] {
  const now = Date.now();
  const clockStamp = getStoryClockStamp(state.memory?.storyClock);
  const mc = getShowbizMcProfile(state);
  const mcName = mc.name || mc.realName || 'Nghệ sĩ';
  const mcKeys = [
    mc.name,
    mc.realName,
    phone.customDisplayName,
    state.player?.name,
  ]
    .map((s) => normalizeMatchKey(s))
    .filter((s) => s.length >= 2);
  const releases = Array.isArray(phone.musicReleases) ? phone.musicReleases : [];
  const mcKeySet = new Set(mcKeys);

  // Build known non-MC artist/NPC keys so another artist's chart rank (e.g. Justin Bieber, Travis Scott) is NEVER assigned to Main
  const otherArtistKeys = new Set<string>();
  const registerOtherArtist = (raw?: string) => {
    if (!raw) return;
    const shortName = raw.split('(')[0].trim();
    const key = normalizeMatchKey(shortName);
    if (key.length >= 3 && !mcKeySet.has(key)) {
      otherArtistKeys.add(key);
    }
  };
  for (const c of phone.contacts || []) registerOtherArtist(c.name);
  for (const npc of SHOWBIZ_NPC_DIRECTORY) registerOtherArtist(npc.name);
  for (const cs of state.memory?.characterStates || []) registerOtherArtist(cs.name);
  for (const pt of state.portraitBank?.portraits || []) {
    if (!pt.isMc) registerOtherArtist(pt.name);
  }
  const otherArtistKeyList = Array.from(otherArtistKeys);

  const textBlocks: Array<{ text: string; sourceTag: string }> = [];
  const recentTurns = (state.turns || []).slice(-12);
  for (let i = 0; i < recentTurns.length; i += 1) {
    const t = recentTurns[i];
    const combined = `${t.user || ''}\n${t.assistant || ''}`.trim();
    if (combined) {
      textBlocks.push({ text: combined, sourceTag: `turn_${t.id || i}` });
    }
  }
  for (const entry of (state.memory?.entries || []).slice(-20)) {
    const combined = `${entry.title || ''} ${entry.content || ''}`.trim();
    if (combined) {
      textBlocks.push({ text: combined, sourceTag: `mem_${entry.id}` });
    }
  }
  if (state.memory?.rollingSummary?.content?.trim()) {
    textBlocks.push({ text: state.memory.rollingSummary.content.trim(), sourceTag: 'summary' });
  }

  const detectedMap = new Map<string, ShowbizStoryChartMilestone>();
  for (const existing of phone.storyChartAchievements || []) {
    const dedupKey = `${normalizeMatchKey(existing.title)}::${existing.scope}`;
    detectedMap.set(dedupKey, existing);
  }

  // Regex nhận diện cả tiếng Việt & tiếng Anh:
  // VD: "Top #1 Trending", "#2 Hot Trending Songs", "đứng thứ #3 Billboard Hot 100", "Top 1 Viral 50", "hạng 2 Trending YouTube"
  const chartRegexA =
    /(?:top|hạng|vị\s*trí|no\.?|#)\s*#?(\d{1,3})\s*(?:trên\s*(?:bxh|bảng\s*xếp\s*hạng)?\s*)?(hot\s*trending(?:\s*songs)?|trending(?:\s*(?:youtube|music|âm\s*nhạc|toàn\s*cầu|global|vietnam|việt\s*nam|us|uk|k-?pop))?|billboard(?:\s*(?:hot\s*100|global\s*200))?|viral(?:\s*50)?|spotify(?:\s*(?:global|top\s*50|top\s*100|charts?))?|melon(?:\s*top\s*100)?|zingchart|bxh\s*(?:âm\s*nhạc|streaming|khu\s*vực))/gi;
  const chartRegexB =
    /(hot\s*trending(?:\s*songs)?|trending(?:\s*(?:youtube|music|âm\s*nhạc))?|billboard(?:\s*(?:hot\s*100|global\s*200))?|viral(?:\s*50)?|spotify(?:\s*(?:global|top\s*50|top\s*100))?|melon)\s*(?:hạng|vị\s*trí|top|no\.?|#|:|-)\s*#?(\d{1,3})/gi;

  const findTrackTitleInSnippet = (snippet: string): string | null => {
    const normSnippet = normalizeMatchKey(snippet);
    for (const rel of releases) {
      const k = normalizeMatchKey(rel.title);
      if (k.length >= 2 && normSnippet.includes(k)) {
        return rel.title;
      }
    }
    const quoted = /[""“«']([^""”»'\n]{2,56})[""”»']/.exec(snippet);
    if (quoted && quoted[1]) {
      const candidate = quoted[1].trim();
      const lower = normalizeMatchKey(candidate);
      if (
        candidate.length >= 2 &&
        !mcKeys.some((mk) => mk === lower) &&
        !otherArtistKeys.has(lower) &&
        !/^(trending|billboard|hot trending|top|viral|spotify|youtube)$/i.test(lower)
      ) {
        return candidate;
      }
    }
    return releases[0]?.title || null;
  };

  const isOwnedByOtherArtistInSnippet = (snippet: string): boolean => {
    const norm = normalizeMatchKey(snippet);
    for (const otherKey of otherArtistKeyList) {
      if (!norm.includes(otherKey)) continue;
      // If another artist is explicitly credited as owner or subject of the chart rank in this snippet
      if (
        norm.includes(`cua ${otherKey}`) ||
        norm.includes(`${otherKey} dat`) ||
        norm.includes(`${otherKey} giu`) ||
        norm.includes(`${otherKey} dung`) ||
        norm.includes(`${otherKey} leo`) ||
        norm.includes(`${otherKey} chiem`) ||
        norm.includes(`${otherKey} thong tri`) ||
        norm.includes(`by ${otherKey}`) ||
        !mcKeys.some((mk) => norm.includes(mk))
      ) {
        return true;
      }
    }
    return false;
  };

  const isContextAboutMc = (snippet: string): boolean => {
    const norm = normalizeMatchKey(snippet);
    if (isOwnedByOtherArtistInSnippet(snippet)) return false;
    if (
      releases.some((r) => {
        const rk = normalizeMatchKey(r.title);
        return rk.length >= 3 && norm.includes(rk);
      })
    ) {
      return true;
    }
    if (mcKeys.some((mk) => norm.includes(mk))) return true;
    if (/\b(cua ban|ca khuc cua ban|bai hat cua ban|dia don cua ban)\b/.test(norm)) {
      return true;
    }
    return false;
  };

  for (const block of textBlocks) {
    const rawText = block.text;
    const processMatch = (rankNum: number, rawChartLabel: string, matchIdx: number) => {
      if (!Number.isFinite(rankNum) || rankNum < 1 || rankNum > 100) return;
      const start = Math.max(0, matchIdx - 140);
      const end = Math.min(rawText.length, matchIdx + 140);
      const snippet = rawText.slice(start, end);
      if (!isContextAboutMc(snippet)) return;

      const title = findTrackTitleInSnippet(snippet);
      if (!title) return;

      const { scope, chartName } = inferChartScopeFromLabel(rawChartLabel);
      const dedupKey = `${normalizeMatchKey(title)}::${scope}`;
      const existing = detectedMap.get(dedupKey);
      const bestRank = existing ? Math.min(existing.rank, rankNum) : rankNum;
      detectedMap.set(dedupKey, {
        id: existing?.id || `sc_ach_${scope}_${normalizeMatchKey(title).replace(/\s+/g, '_').slice(0, 24)}`,
        title,
        artistName: mcName,
        chartName,
        rank: bestRank,
        scope,
        storyDayKey: clockStamp.dayKey,
        storyDateLabel: clockStamp.dateLabel,
        sourceNote: snippet.replace(/\s+/g, ' ').trim().slice(0, 140),
        detectedAt: now,
      });
    };

    let m: RegExpExecArray | null;
    chartRegexA.lastIndex = 0;
    while ((m = chartRegexA.exec(rawText)) !== null) {
      processMatch(Number(m[1]), m[2], m.index);
    }
    chartRegexB.lastIndex = 0;
    while ((m = chartRegexB.exec(rawText)) !== null) {
      processMatch(Number(m[2]), m[1], m.index);
    }
  }

  return Array.from(detectedMap.values())
    .sort((a, b) => a.rank - b.rank || b.detectedAt - a.detectedAt)
    .slice(0, 24);
}

function upsertMcEntryIntoChartBoard(
  boardEntries: ShowbizMusicChartEntry[],
  board: ShowbizMusicChartBoard,
  input: {
    title: string;
    artist: string;
    rank: number;
    storyNote?: string;
    release?: ShowbizMusicRelease;
    track?: ShowbizReleaseTrackItem;
  },
): ShowbizMusicChartEntry[] {
  const targetRank = Math.max(1, Math.min(100, Math.round(input.rank)));
  const rel = input.release;
  const tr = input.track;
  const effectiveTitle = tr?.title || (board === 'albums' ? rel?.title : undefined) || input.title;
  const titleKey = normalizeMatchKey(effectiveTitle);
  const artistKey = normalizeMatchKey(rel?.artistName || input.artist);
  const existingIdx = boardEntries.findIndex((e) => {
    if (e.contactId || e.id.includes('_story_npc_')) return false;
    if (rel?.id && e.releaseId && e.releaseId === rel.id) {
      return !tr?.id || !e.trackId || e.trackId === tr.id;
    }
    if (normalizeMatchKey(e.title) !== titleKey) return false;
    if (e.isMcTrack === true) return true;
    return normalizeMatchKey(e.artist) === artistKey;
  });
  const existing = existingIdx >= 0 ? boardEntries[existingIdx] : undefined;
  const isAlbumsBoard = board === 'albums';
  const isDailyBillboard = board === 'billboard_daily';
  const trackCount = rel?.tracks?.length || existing?.trackCount;
  const streamCount = tr?.spotifyStreams || rel?.spotifyStreams || 0;
  const dailyStreamCount =
    tr?.spotifyDailyStreams ||
    rel?.spotifyDailyStreams ||
    Math.max(220_000, Math.round((101 - targetRank) * 48_000));
  const prevDailyVal =
    existing?.dailyStreams && existing.dailyStreams > 0
      ? existing.dailyStreams
      : Math.max(150_000, Math.round(dailyStreamCount * 0.91));
  const nextDailyVal = Math.max(150_000, Math.round(dailyStreamCount));
  const dailyDelta = nextDailyVal - prevDailyVal;
  const dailyDeltaPct =
    prevDailyVal > 0
      ? Number(((dailyDelta / prevDailyVal) * 100).toFixed(1))
      : 0;
  const streamsLabel = isAlbumsBoard
    ? `${formatCompactMediaCount(Math.max(12_000, Math.round((streamCount || (101 - targetRank) * 280_000) / 180)))} units · ${trackCount || 3} bài`
    : isDailyBillboard
      ? `${formatCompactMediaCount(nextDailyVal)}/ngày`
      : streamCount > 0
        ? `${formatCompactMediaCount(streamCount)} streams`
        : existing?.streamsLabel || `${formatCompactMediaCount(Math.max(450_000, (101 - targetRank) * 140_000))} streams`;

  const nextEntry: ShowbizMusicChartEntry = {
    id:
      existing?.id ||
      `${board}_story_${titleKey.replace(/\s+/g, '_').slice(0, 24)}_${Date.now()}`,
    board,
    rank: targetRank,
    prevRank: existing ? existing.rank : Math.min(100, targetRank + 3),
    peakRank: existing ? Math.min(existing.peakRank, targetRank) : targetRank,
    weeksOnChart: existing ? existing.weeksOnChart : 1,
    ...(isDailyBillboard
      ? {
          daysOnChart: existing?.daysOnChart ? existing.daysOnChart : 1,
          dailyStreams: nextDailyVal,
          prevDailyStreams: prevDailyVal,
          streamDelta: dailyDelta,
          streamDeltaPct: dailyDeltaPct,
          streamHistory: [
            ...(existing?.streamHistory || [prevDailyVal]).slice(-7),
            nextDailyVal,
          ],
        }
      : {}),
    title: effectiveTitle,
    artist: rel?.artistName || input.artist,
    isStoryArtist: true,
    isMcTrack: true,
    streamsLabel,
    trendScore: Math.max(existing?.trendScore || 60, 102 - targetRank),
    storyNote: input.storyNote || existing?.storyNote || 'Đồng bộ từ diễn biến truyện',
    ...(rel?.id ? { releaseId: rel.id } : existing?.releaseId ? { releaseId: existing.releaseId } : {}),
    ...(tr?.id ? { trackId: tr.id } : existing?.trackId ? { trackId: existing.trackId } : {}),
    ...(tr && rel ? { parentReleaseTitle: rel.title } : existing?.parentReleaseTitle ? { parentReleaseTitle: existing.parentReleaseTitle } : {}),
    ...(isAlbumsBoard && trackCount ? { trackCount } : {}),
    ...(rel?.releaseType ? { releaseType: rel.releaseType } : existing?.releaseType ? { releaseType: existing.releaseType } : {}),
    ...(rel?.coverAvatarData ? { coverAvatarData: rel.coverAvatarData } : existing?.coverAvatarData ? { coverAvatarData: existing.coverAvatarData } : {}),
    ...(rel?.coverThumbData ? { coverThumbData: rel.coverThumbData } : existing?.coverThumbData ? { coverThumbData: existing.coverThumbData } : {}),
    ...(rel?.coverDescription ? { coverDescription: rel.coverDescription } : existing?.coverDescription ? { coverDescription: existing.coverDescription } : {}),
    ...(rel?.coverMeta ? { coverMeta: rel.coverMeta } : existing?.coverMeta ? { coverMeta: existing.coverMeta } : {}),
    ...(tr?.featuredArtist || rel?.featuringArtist
      ? { featuringArtist: tr?.featuredArtist || rel?.featuringArtist }
      : existing?.featuringArtist
        ? { featuringArtist: existing.featuringArtist }
        : {}),
  };

  const withoutExisting = boardEntries.filter((_, i) => i !== existingIdx);
  const insertAt = Math.max(0, Math.min(withoutExisting.length, targetRank - 1));
  const merged = [
    ...withoutExisting.slice(0, insertAt),
    nextEntry,
    ...withoutExisting.slice(insertAt),
  ].slice(0, 100);

  return merged.map((entry, idx) => ({
    ...entry,
    rank: idx + 1,
    peakRank: Math.min(entry.peakRank || idx + 1, idx + 1),
  }));
}

function upsertMcStoryTrendingAchievements(
  existingTrending: ShowbizTrendingItem[] | undefined,
  achievements: ShowbizStoryChartMilestone[],
  releases: ShowbizMusicRelease[],
  mcName: string,
  mcHandle: string,
  storyDateLabel: string,
): ShowbizTrendingItem[] | undefined {
  const trendingAchs = achievements.filter(
    (a) => a.scope === 'trending' || a.scope === 'hot_trending',
  );
  if (trendingAchs.length === 0) return existingTrending;

  const now = Date.now();
  let list = Array.isArray(existingTrending) ? [...existingTrending] : [];
  for (const ach of trendingAchs) {
    const titleKey = normalizeMatchKey(ach.title);
    const matchedRel = releases.find((r) => normalizeMatchKey(r.title) === titleKey);
    const existingIdx = list.findIndex(
      (item) =>
        item.isMcRelated &&
        (normalizeMatchKey(item.title).includes(titleKey) ||
          titleKey.includes(normalizeMatchKey(item.title))),
    );
    const targetRank = Math.max(1, Math.min(30, ach.rank));
    const prevItem = existingIdx >= 0 ? list[existingIdx] : undefined;
    const item: ShowbizTrendingItem = {
      id: prevItem?.id || `sb_tr_story_${titleKey.replace(/\s+/g, '_').slice(0, 24)}`,
      rank: targetRank,
      prevRank: prevItem?.rank ?? Math.min(30, targetRank + 2),
      title: matchedRel
        ? `${matchedRel.title}${matchedRel.featuringArtist ? ` (ft. ${matchedRel.featuringArtist})` : ''} — ${mcName}`
        : `${ach.title} — ${mcName}`,
      channelName: mcName,
      channelHandle: mcHandle,
      verified: true,
      category: 'music',
      viewsCount: Math.max(
        prevItem?.viewsCount || 0,
        matchedRel?.viewsCount || 0,
        Math.round((35 - Math.min(30, targetRank)) * 95_000),
      ),
      likesCount: Math.max(
        prevItem?.likesCount || 0,
        matchedRel?.likesCount || 0,
        Math.round((35 - Math.min(30, targetRank)) * 11_000),
      ),
      commentsCount: Math.max(prevItem?.commentsCount || 0, 1_400),
      durationLabel: prevItem?.durationLabel || '03:24',
      publishedLabel: storyDateLabel,
      summary:
        prevItem?.summary ||
        `Đạt #${targetRank} ${ach.chartName} theo diễn biến truyện (${storyDateLabel}).`,
      storyReason: ach.sourceNote || `Đạt #${targetRank} ${ach.chartName}`,
      isMcRelated: true,
      ...(matchedRel ? { releaseId: matchedRel.id } : {}),
      ...(matchedRel?.coverThumbData || matchedRel?.coverAvatarData
        ? { thumbnailData: matchedRel.coverThumbData || matchedRel.coverAvatarData }
        : prevItem?.thumbnailData
          ? { thumbnailData: prevItem.thumbnailData }
          : {}),
      updatedAt: now,
    };
    const without = list.filter((_, i) => i !== existingIdx);
    const pos = Math.max(0, Math.min(without.length, targetRank - 1));
    list = [...without.slice(0, pos), item, ...without.slice(pos)].slice(0, 30);
  }
  return list.map((it, idx) => ({ ...it, rank: idx + 1 }));
}

/**
 * Quét các khoản thu nhập / bản quyền / cát-xê mới được xác nhận trong cốt truyện gần nhất
 * và giải ngân ĐÚNG MỘT LẦN (chống cộng trùng tuyệt đối nhờ settledStoryIncomeKeys).
 */
function extractAndSettleStoryIncomeDeltas(
  state: ArkState,
  economy: ShowbizEconomyState,
  mcKeys: Set<string>,
  storyDateLabel: string,
): {
  nextEconomy: ShowbizEconomyState;
  creditedUsd: number;
  notes: string[];
} {
  const recentTurns = (state.turns || []).slice(-8);
  if (recentTurns.length === 0) {
    return { nextEconomy: economy, creditedUsd: 0, notes: [] };
  }
  const settledKeys = new Set<string>(economy.settledStoryIncomeKeys || []);
  let nextPersonal = economy.personalBalanceUsd;
  let nextCompany = economy.companyBalanceUsd;
  const newTxs: ShowbizBankTransaction[] = [];
  const notes: string[] = [];
  let creditedUsd = 0;
  const now = Date.now();

  // Nhận diện các câu xác nhận tiền thực sự về tài khoản / nhận cát-xê / chia doanh thu / bản quyền
  const incomeRegex =
    /(?:nhận\s*(?:được|về|chuyển\s*khoản)|chuyển\s*vào\s*tài\s*khoản|giải\s*ngân|thanh\s*toán\s*(?:cát-?xê|hợp\s*đồng|bản\s*quyền|royalty|doanh\s*thu)|thu\s*về\s*(?:bản\s*quyền|doanh\s*thu|cát-?xê|tiền\s*thưởng))[^.!?\n]{0,65}?\$\s*([0-9][0-9.,]{1,12})(?:\s*(k|m|nghìn|triệu))?/gi;

  for (let i = 0; i < recentTurns.length; i += 1) {
    const turn = recentTurns[i];
    const body = turn.assistant || '';
    if (!body) continue;
    incomeRegex.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = incomeRegex.exec(body)) !== null) {
      const rawNum = m[1].replace(/,/g, '');
      let amount = Number(rawNum);
      if (!Number.isFinite(amount) || amount < 50 || amount > 50_000_000) continue;
      const unit = (m[2] || '').toLowerCase();
      if (unit === 'k' || unit === 'nghìn') amount *= 1_000;
      if (unit === 'm' || unit === 'triệu') amount *= 1_000_000;
      amount = Math.round(amount);

      const snippet = body.slice(Math.max(0, m.index - 80), Math.min(body.length, m.index + 120));
      const normSnippet = normalizeMatchKey(snippet);
      // Bỏ qua nếu là chi tiêu / mua đồ / thuế / phạt / của người khác
      if (/(chi\s*tra|phai\s*tra|mat\s*tien|bi\s*phat|mua\s*sam|dat\s*coc)/.test(normSnippet)) {
        continue;
      }
      const mentionsMc =
        Array.from(mcKeys).some((k) => normSnippet.includes(k)) ||
        /\b(tai khoan|ban quyen|royalty|cat xe|hop dong|doanh thu)\b/.test(normSnippet);
      if (!mentionsMc) continue;

      const incomeKey = `story_inc_${turn.id || i}_${amount}`;
      if (settledKeys.has(incomeKey)) continue;
      settledKeys.add(incomeKey);

      const toCompany = /(cong\s*ty|company|nhan\s*hieu|bst|du\s*an)/.test(normSnippet);
      if (toCompany) {
        nextCompany = Number((nextCompany + amount).toFixed(2));
      } else {
        nextPersonal = Number((nextPersonal + amount).toFixed(2));
      }
      creditedUsd += amount;
      const noteText = `Đồng bộ khoản thu xác nhận trong truyện (${storyDateLabel})`;
      notes.push(`+${formatUsd(amount)} (${toCompany ? 'TK Công ty' : 'TK Cá nhân'})`);
      newTxs.push({
        id: `sb_tx_${incomeKey}`,
        account: toCompany ? 'company' : 'personal',
        type: 'story_sync',
        title: `Thu nhập / bản quyền đồng bộ từ truyện`,
        amountUsd: amount,
        note: noteText,
        createdAt: now,
      });
    }
  }

  if (creditedUsd <= 0) {
    return { nextEconomy: economy, creditedUsd: 0, notes: [] };
  }

  return {
    nextEconomy: {
      ...economy,
      personalBalanceUsd: nextPersonal,
      companyBalanceUsd: nextCompany,
      transactions: [...newTxs, ...economy.transactions].slice(0, 120),
      settledStoryIncomeKeys: Array.from(settledKeys).slice(-120),
    },
    creditedUsd,
    notes,
  };
}

export function syncShowbizEcosystemFull(
  state: ArkState,
  phone: ShowbizPhoneState,
  options?: {
    refreshCharts?: boolean;
    reason?: string;
  },
): ShowbizFullSyncResult {
  const now = Date.now();
  const clockStamp = getStoryClockStamp(state.memory?.storyClock);
  const mc = getShowbizMcProfile(state);
  const mcName = mc.name || mc.realName || 'Nghệ sĩ';
  const mcHandle = mc.handle || '@artist';
  const region = resolveShowbizRegion(state, phone);
  const regionMeta = getShowbizRegionMeta(region);

  const mcKeys = new Set<string>(
    [mc.name, mc.realName, mc.handle, phone.customDisplayName, phone.customHandle]
      .map((s) => normalizeMatchKey(s))
      .filter((s) => s.length >= 2),
  );

  let workingEconomy: ShowbizEconomyState = ensureShowbizEconomyState(state, phone);
  if (options?.refreshCharts) {
    workingEconomy = refreshShowbizChartsAndMarket(
      state,
      { ...phone, economy: workingEconomy },
      'charts',
    );
  } else {
    // Tự động chốt chu kỳ Billboard Ngày mới nếu cốt truyện đã sang lượt/ngày mới
    const dailyCycleRes = syncBillboardDailyByStoryCycle(state, {
      ...phone,
      economy: workingEconomy,
    });
    if (dailyCycleRes.updated) {
      workingEconomy = dailyCycleRes.economy;
    }
  }

  const existingReleases = Array.isArray(phone.musicReleases) ? phone.musicReleases : [];
  const releaseTitleKeys = new Set<string>();
  const releaseMapByTitle = new Map<string, ShowbizMusicRelease>();
  const trackOwnerByTitle = new Map<
    string,
    { release: ShowbizMusicRelease; track: ShowbizReleaseTrackItem }
  >();
  const multiTrackProjectTitleKeys = new Set<string>();
  const multiTrackProjectIds = new Set<string>();

  for (const rel of existingReleases) {
    const rk = normalizeMatchKey(rel.title);
    if (rk) {
      releaseTitleKeys.add(rk);
      releaseMapByTitle.set(rk, rel);
    }
    if (isMultiTrackProjectRelease(rel)) {
      if (rk) multiTrackProjectTitleKeys.add(rk);
      multiTrackProjectIds.add(rel.id);
    }
    for (const tr of rel.tracks || []) {
      const tk = normalizeMatchKey(tr.title);
      if (tk) {
        releaseTitleKeys.add(tk);
        if (!trackOwnerByTitle.has(tk)) {
          trackOwnerByTitle.set(tk, { release: rel, track: tr });
        }
      }
    }
  }

  // Dọn các bản Mixtape / Album / EP nhiều bài bị gom cục khỏi BXH Ca khúc (Billboard Hot 100 & Regional)
  const stripLumpedProjectsFromSongBoard = (
    entries: ShowbizMusicChartEntry[],
  ): ShowbizMusicChartEntry[] => {
    const filtered = entries.filter((entry) => {
      if (entry.trackId) return true;
      if (!entry.isStoryArtist) return true;
      const tk = normalizeMatchKey(entry.title);
      if (entry.releaseId && multiTrackProjectIds.has(entry.releaseId)) return false;
      if (tk && multiTrackProjectTitleKeys.has(tk)) return false;
      return true;
    });
    if (filtered.length === entries.length) return entries;
    return filtered.map((e, idx) => ({ ...e, rank: idx + 1 }));
  };
  workingEconomy = {
    ...workingEconomy,
    billboard: stripLumpedProjectsFromSongBoard(workingEconomy.billboard || []),
    billboardDaily: stripLumpedProjectsFromSongBoard(
      workingEconomy.billboardDaily || [],
    ),
    melon: stripLumpedProjectsFromSongBoard(workingEconomy.melon || []),
  };

  // 1) Trích xuất thành tích BXH / Trending / Hot Trending / Viral / Billboard / Album từ cốt truyện gần đây
  const storyAchievements = extractStoryChartAndTrendingAchievements(state, phone);
  for (const ach of storyAchievements) {
    const achTitleKey = normalizeMatchKey(ach.title);
    const matchedRel = releaseMapByTitle.get(achTitleKey);
    const matchedTrackOwner = trackOwnerByTitle.get(achTitleKey);
    const isAlbumAchievement =
      /(billboard\s*200|bxh\s*album|album\s*chart|mixtape|top\s*albums)/i.test(
        ach.chartName || '',
      ) || Boolean(matchedRel && isMultiTrackProjectRelease(matchedRel));

    if (isAlbumAchievement && (ach.scope === 'billboard' || ach.scope === 'regional')) {
      workingEconomy = {
        ...workingEconomy,
        albums: upsertMcEntryIntoChartBoard(workingEconomy.albums || [], 'albums', {
          title: matchedRel?.title || ach.title,
          artist: mcName,
          rank: ach.rank,
          storyNote: `${ach.chartName} #${ach.rank} (${ach.storyDateLabel || clockStamp.dateLabel})`,
          release: matchedRel,
        }),
      };
    } else if (ach.scope === 'billboard') {
      workingEconomy = {
        ...workingEconomy,
        billboard: upsertMcEntryIntoChartBoard(workingEconomy.billboard || [], 'billboard', {
          title: matchedTrackOwner?.track.title || ach.title,
          artist: mcName,
          rank: ach.rank,
          storyNote: `${ach.chartName} #${ach.rank} (${ach.storyDateLabel || clockStamp.dateLabel})`,
          release: matchedTrackOwner?.release || matchedRel,
          track: matchedTrackOwner?.track,
        }),
        billboardDaily: upsertMcEntryIntoChartBoard(
          workingEconomy.billboardDaily || [],
          'billboard_daily',
          {
            title: matchedTrackOwner?.track.title || ach.title,
            artist: mcName,
            rank: ach.rank,
            storyNote: `${ach.chartName} #${ach.rank} (${ach.storyDateLabel || clockStamp.dateLabel})`,
            release: matchedTrackOwner?.release || matchedRel,
            track: matchedTrackOwner?.track,
          },
        ),
      };
    } else if (ach.scope === 'regional') {
      workingEconomy = {
        ...workingEconomy,
        melon: upsertMcEntryIntoChartBoard(workingEconomy.melon || [], 'melon', {
          title: matchedTrackOwner?.track.title || ach.title,
          artist: mcName,
          rank: ach.rank,
          storyNote: `${ach.chartName} #${ach.rank} (${ach.storyDateLabel || clockStamp.dateLabel})`,
          release: matchedTrackOwner?.release || matchedRel,
          track: matchedTrackOwner?.track,
        }),
      };
    }
  }
  const syncedTrendingVideos = upsertMcStoryTrendingAchievements(
    phone.trendingVideos,
    storyAchievements,
    existingReleases,
    mcName,
    mcHandle,
    clockStamp.dateLabel,
  );

  // 2) Đồng bộ thu nhập / bản quyền xác nhận từ truyện (idempotent, chống cộng trùng)
  const storyIncomeRes = extractAndSettleStoryIncomeDeltas(
    state,
    workingEconomy,
    mcKeys,
    clockStamp.dateLabel,
  );
  workingEconomy = storyIncomeRes.nextEconomy;

  // 3) Tiến độ & hạch toán tự động theo ngày trong game cho tất cả Dự án / BST đang chạy (idempotent theo storyDayKey)
  const ventureClockRes = advanceShowbizVenturesByStoryClock(
    state,
    phone,
    workingEconomy,
    clockStamp.dayKey,
    clockStamp.dateLabel,
  );
  workingEconomy = ventureClockRes.nextEconomy;

  // 3b) Hạch toán doanh thu & chi phí thuê/vận hành định kỳ theo tháng cho các chi nhánh Flagship
  const flagshipClockRes = advanceFlagshipBranchesByStoryClock(
    workingEconomy,
    clockStamp.dayKey,
  );
  workingEconomy = flagshipClockRes.nextEconomy;

  const bbByTitle = new Map<string, ShowbizMusicChartEntry>();
  for (const entry of workingEconomy.billboard || []) {
    if (isMcChartEntry(entry, mcKeys, releaseTitleKeys)) {
      bbByTitle.set(normalizeMatchKey(entry.title), entry);
    }
  }
  const regionalByTitle = new Map<string, ShowbizMusicChartEntry>();
  for (const entry of workingEconomy.melon || []) {
    if (isMcChartEntry(entry, mcKeys, releaseTitleKeys)) {
      regionalByTitle.set(normalizeMatchKey(entry.title), entry);
    }
  }
  const albumsByTitle = new Map<string, ShowbizMusicChartEntry>();
  for (const entry of workingEconomy.albums || []) {
    if (isMcChartEntry(entry, mcKeys, releaseTitleKeys)) {
      albumsByTitle.set(normalizeMatchKey(entry.title), entry);
    }
  }

  const changes: string[] = [];
  let totalDeltaRoyaltyUsd = 0;
  let syncedReleasesCount = 0;
  let bestRankAcrossReleases: number | null = null;
  let highestMonthlyListenersFloor = 0;
  let totalYtSubsBoost = 0;
  let totalIgBoost = 0;

  const newArticles: ShowbizNewsArticle[] = [];
  const newPosts: ShowbizPhonePost[] = [];
  const royaltyBreakdownNotes: string[] = [];

  const updatedReleases: ShowbizMusicRelease[] = existingReleases.map((rel) => {
    const titleKey = normalizeMatchKey(rel.title);
    const isProject = isMultiTrackProjectRelease(rel);
    const albumEntry = isProject ? albumsByTitle.get(titleKey) : undefined;
    const bbEntry = !isProject ? bbByTitle.get(titleKey) : undefined;
    const regEntry = !isProject ? regionalByTitle.get(titleKey) : undefined;

    const qualityMult =
      rel.audioQualityScore && rel.audioQualityScore >= 85
        ? 1.15
        : rel.audioQualityScore && rel.audioQualityScore >= 75
          ? 1.07
          : 1;

    let nextTracks: ShowbizReleaseTrackItem[] | undefined = rel.tracks;
    let nextSpotifyStreams = Math.max(0, Number(rel.spotifyStreams) || 0);
    let nextDailyStreams = Math.max(0, Number(rel.spotifyDailyStreams) || 0);
    let nextViews = Math.max(0, Number(rel.viewsCount) || 0);
    let nextLikes = Math.max(0, Number(rel.likesCount) || 0);
    let nextShares = Math.max(0, Number(rel.sharesCount) || 0);

    const prevBbRank = rel.billboardCurrentRank;
    let currentBbRank = bbEntry?.rank ?? rel.billboardCurrentRank;
    let peakBbRank =
      currentBbRank && rel.billboardPeakRank
        ? Math.min(rel.billboardPeakRank, currentBbRank)
        : currentBbRank || rel.billboardPeakRank;

    const prevAlbumRank = rel.albumChartCurrentRank;
    const currentAlbumRank = albumEntry?.rank ?? rel.albumChartCurrentRank;
    const peakAlbumRank =
      currentAlbumRank && rel.albumChartPeakRank
        ? Math.min(rel.albumChartPeakRank, currentAlbumRank)
        : currentAlbumRank || rel.albumChartPeakRank;

    if (isProject && Array.isArray(rel.tracks) && rel.tracks.length > 0) {
      const preparedTracks = ensureReleasePerTrackStats(rel);
      let bestTrackBb: number | undefined;
      let bestTrackPeakBb: number | undefined;

      nextTracks = preparedTracks.map((tr) => {
        const trKey = normalizeMatchKey(tr.title);
        const trBb = bbByTitle.get(trKey);
        const trReg = regionalByTitle.get(trKey);
        let trStreams = Math.max(0, Number(tr.spotifyStreams) || 0);
        let trDaily = Math.max(0, Number(tr.spotifyDailyStreams) || 0);
        let trViews = Math.max(0, Number(tr.viewsCount) || 0);
        const trBbRank = trBb?.rank ?? tr.billboardCurrentRank;
        const trPeakBb =
          trBbRank && tr.billboardPeakRank
            ? Math.min(tr.billboardPeakRank, trBbRank)
            : trBbRank || tr.billboardPeakRank;
        const trRegRank = trReg?.rank ?? tr.melonCurrentRank;

        if (trBbRank && trBbRank >= 1 && trBbRank <= 100) {
          if (bestTrackBb === undefined || trBbRank < bestTrackBb) {
            bestTrackBb = trBbRank;
          }
          if (trPeakBb && (bestTrackPeakBb === undefined || trPeakBb < bestTrackPeakBb)) {
            bestTrackPeakBb = trPeakBb;
          }
          const floor = computeBillboardRankFloorMetrics(trBbRank);
          trStreams = Math.max(trStreams, Math.round(floor.minSpotifyStreams * qualityMult));
          trDaily = Math.max(trDaily, Math.round(floor.minDailyStreams * qualityMult));
          trViews = Math.max(trViews, Math.round(floor.minYoutubeViews * qualityMult));
          highestMonthlyListenersFloor = Math.max(
            highestMonthlyListenersFloor,
            Math.round(floor.minMonthlyListeners * qualityMult),
          );
        } else if (trRegRank && trRegRank >= 1 && trRegRank <= 100) {
          const regFactor = Math.max(1, 101 - trRegRank);
          trStreams = Math.max(
            trStreams,
            Math.round((150_000 + regFactor * 9_000) * qualityMult),
          );
          trDaily = Math.max(
            trDaily,
            Math.round((20_000 + regFactor * 1_050) * qualityMult),
          );
          trViews = Math.max(
            trViews,
            Math.round((95_000 + regFactor * 5_800) * qualityMult),
          );
        }

        return {
          ...tr,
          spotifyStreams: trStreams,
          spotifyDailyStreams: trDaily,
          viewsCount: trViews,
          ...(trBbRank ? { billboardCurrentRank: trBbRank } : {}),
          ...(trPeakBb ? { billboardPeakRank: trPeakBb } : {}),
          ...(trRegRank ? { melonCurrentRank: trRegRank } : {}),
        };
      });

      const sumStreams = nextTracks.reduce((s, t) => s + (t.spotifyStreams || 0), 0);
      const sumDaily = nextTracks.reduce((s, t) => s + (t.spotifyDailyStreams || 0), 0);
      const sumViews = nextTracks.reduce((s, t) => s + (t.viewsCount || 0), 0);
      nextSpotifyStreams = Math.max(nextSpotifyStreams, sumStreams);
      nextDailyStreams = Math.max(nextDailyStreams, sumDaily);
      nextViews = Math.max(nextViews, sumViews);

      if (currentAlbumRank && currentAlbumRank >= 1 && currentAlbumRank <= 100) {
        if (bestRankAcrossReleases === null || currentAlbumRank < bestRankAcrossReleases) {
          bestRankAcrossReleases = currentAlbumRank;
        }
        const floor = computeBillboardRankFloorMetrics(currentAlbumRank);
        const albumFloorStreams = Math.round(floor.minSpotifyStreams * 1.15 * qualityMult);
        const albumFloorDaily = Math.round(floor.minDailyStreams * 1.1 * qualityMult);
        if (nextSpotifyStreams < albumFloorStreams) {
          nextSpotifyStreams = albumFloorStreams;
          nextDailyStreams = Math.max(nextDailyStreams, albumFloorDaily);
          nextTracks = ensureReleasePerTrackStats({
            ...rel,
            tracks: nextTracks,
            spotifyStreams: nextSpotifyStreams,
            spotifyDailyStreams: nextDailyStreams,
            viewsCount: nextViews,
          });
        }
        highestMonthlyListenersFloor = Math.max(
          highestMonthlyListenersFloor,
          Math.round(floor.minMonthlyListeners * qualityMult),
        );
        if (!prevAlbumRank || (prevAlbumRank && currentAlbumRank < prevAlbumRank)) {
          totalYtSubsBoost += Math.round(floor.minYtSubsBoost * 0.45);
          totalIgBoost += Math.round(floor.minIgBoost * 0.45);
        }
      }

      currentBbRank = bestTrackBb;
      peakBbRank = bestTrackPeakBb ?? peakBbRank;
      if (bestTrackBb && (bestRankAcrossReleases === null || bestTrackBb < bestRankAcrossReleases)) {
        bestRankAcrossReleases = bestTrackBb;
      }
      nextLikes = Math.max(nextLikes, Math.round(nextViews * 0.085));
      nextShares = Math.max(nextShares, Math.round(nextViews * 0.018));
    } else {
      const climbedRank =
        Boolean(currentBbRank && prevBbRank && currentBbRank < prevBbRank) ||
        Boolean(bbEntry && bbEntry.prevRank > bbEntry.rank);

      if (currentBbRank && currentBbRank >= 1 && currentBbRank <= 100) {
        if (bestRankAcrossReleases === null || currentBbRank < bestRankAcrossReleases) {
          bestRankAcrossReleases = currentBbRank;
        }
        const floor = computeBillboardRankFloorMetrics(currentBbRank);
        const climbBoost = climbedRank ? 1.16 : 1.0;

        nextSpotifyStreams = Math.max(
          nextSpotifyStreams,
          Math.round(floor.minSpotifyStreams * qualityMult * climbBoost),
        );
        nextDailyStreams = Math.max(
          nextDailyStreams,
          Math.round(floor.minDailyStreams * qualityMult * climbBoost),
        );
        nextViews = Math.max(
          nextViews,
          Math.round(floor.minYoutubeViews * qualityMult * climbBoost),
        );
        nextLikes = Math.max(nextLikes, Math.round(nextViews * 0.085));
        nextShares = Math.max(nextShares, Math.round(nextViews * 0.018));

        highestMonthlyListenersFloor = Math.max(
          highestMonthlyListenersFloor,
          Math.round(floor.minMonthlyListeners * qualityMult),
        );
        if (!prevBbRank || (prevBbRank && currentBbRank < prevBbRank)) {
          totalYtSubsBoost += Math.round(floor.minYtSubsBoost * 0.55);
          totalIgBoost += Math.round(floor.minIgBoost * 0.55);
        }
      } else if (regEntry && regEntry.rank >= 1 && regEntry.rank <= 100) {
        const regFactor = Math.max(1, 101 - regEntry.rank);
        nextSpotifyStreams = Math.max(
          nextSpotifyStreams,
          Math.round((160_000 + regFactor * 9_500) * qualityMult),
        );
        nextDailyStreams = Math.max(
          nextDailyStreams,
          Math.round((22_000 + regFactor * 1_100) * qualityMult),
        );
        nextViews = Math.max(
          nextViews,
          Math.round((110_000 + regFactor * 6_200) * qualityMult),
        );
        nextLikes = Math.max(nextLikes, Math.round(nextViews * 0.08));
      }
    }

    const prevRoyaltyEarned = Math.max(0, Number(rel.royaltyEarnedUsd) || 0);
    // Nếu royaltyPaidUsd đã được ghi nhận rõ ràng thì dùng đúng giá trị đó; nếu chưa từng giải ngân (undefined) mà bài chưa từng đồng bộ, cho phép trả phần chênh lệch chưa thanh toán
    const prevRoyaltyPaid =
      typeof rel.royaltyPaidUsd === 'number' && Number.isFinite(rel.royaltyPaidUsd)
        ? Math.max(0, rel.royaltyPaidUsd)
        : rel.lastRefreshedAt
          ? prevRoyaltyEarned
          : 0;
    const computedRoyalty = computeCumulativeReleaseRoyaltyUsd({
      spotifyStreams: nextSpotifyStreams,
      viewsCount: nextViews,
      billboardCurrentRank: currentBbRank,
      billboardPeakRank: peakBbRank,
      audioQualityScore: rel.audioQualityScore,
    });
    const nextRoyaltyEarned = Math.max(prevRoyaltyEarned, computedRoyalty);
    const deltaRoyalty = Math.max(
      0,
      Number((nextRoyaltyEarned - prevRoyaltyPaid).toFixed(2)),
    );

    if (deltaRoyalty >= 1) {
      totalDeltaRoyaltyUsd = Number((totalDeltaRoyaltyUsd + deltaRoyalty).toFixed(2));
      royaltyBreakdownNotes.push(
        `"${rel.title}"${currentBbRank ? ` (#${currentBbRank} BB)` : ''}: +${formatUsd(deltaRoyalty)}`,
      );
    }

    const existingMilestones = new Set<string>(rel.syncedNewsMilestones || []);
    if (currentBbRank && currentBbRank >= 1 && currentBbRank <= 100) {
      const mMeta = getBillboardMilestoneMeta(currentBbRank);
      if (!existingMilestones.has(mMeta.key)) {
        existingMilestones.add(mMeta.key);
        const outlet =
          currentBbRank <= 10
            ? 'Billboard Global'
            : currentBbRank <= 40
              ? 'Rolling Stone'
              : 'Showbiz Daily';
        const articleId = `sb_news_bb_${rel.id}_${mMeta.key}_${now}`;
        newArticles.push({
          id: articleId,
          headline:
            currentBbRank === 1
              ? `${mcName} chính thức chiếm lĩnh #1 Billboard Hot 100 với "${rel.title}"`
              : `${mcName} đưa "${rel.title}" ${prevBbRank && prevBbRank > currentBbRank ? `thăng hạng mạnh lên #${currentBbRank}` : `lọt Top ${currentBbRank <= 10 ? 10 : currentBbRank <= 40 ? 40 : 100} (#${currentBbRank})`} Billboard Hot 100`,
          subheadline: `Doanh thu bản quyền đồng bộ đạt ${formatUsd(nextRoyaltyEarned)}, lượt stream Spotify chạm mốc ${formatCompactMediaCount(nextSpotifyStreams)} cùng ${formatCompactMediaCount(nextViews)} lượt xem YouTube.`,
          category: 'music',
          sourceOutlet: outlet,
          authorByline: 'Ban Âm Nhạc & BXH Quốc Tế',
          publishedLabel: clockStamp.dateLabel,
          readMinutes: 3,
          bodyParagraphs: [
            `Bảng xếp hạng Billboard Hot 100 vừa công bố cập nhật mới nhất (${clockStamp.dateLabel}): ca khúc "${rel.title}" của ${mcName} (${mcHandle}) chính thức ghi tên tại vị trí #${currentBbRank}${peakBbRank && peakBbRank < currentBbRank ? ` (Peak #${peakBbRank})` : ''}.`,
            `Đà bứt phá được thúc đẩy bởi ${formatCompactMediaCount(nextSpotifyStreams)} lượt stream trên Spotify (trung bình ${formatCompactMediaCount(nextDailyStreams)}/ngày) và ${formatCompactMediaCount(nextViews)} lượt xem trên YouTube.`,
            rel.audioQualityScore
              ? `Giới chuyên môn đánh giá cao chất lượng thu âm/mastering chuẩn phòng thu (${rel.audioQualityScore}/100 điểm) giúp bản thu giữ nhiệt ổn định trên các playlist lớn.`
              : `Cộng đồng người hâm mộ và các nhà phân phối âm nhạc đồng loạt ghi nhận mức doanh thu bản quyền tăng vọt lên ${formatUsd(nextRoyaltyEarned)}.`,
          ],
          relatedCharacters: [mcName],
          quoteHighlight: `"${rel.title}" lập dấu mốc ${mMeta.label} · ${formatCompactMediaCount(nextSpotifyStreams)} stream Spotify.`,
          viewsCount: Math.max(45_000, Math.round(nextDailyStreams * 0.25)),
          isBreaking: mMeta.isBreaking,
          createdAt: now,
          storyClockMinutes: clockStamp.clockMinutes,
          storyDateLabel: clockStamp.dateLabel,
          storyDayKey: clockStamp.dayKey,
        });

        newPosts.push({
          id: `sb_post_bb_${rel.id}_${mMeta.key}_${now}`,
          authorId: 'mc',
          authorName: mcName,
          authorHandle: mcHandle,
          authorRole: 'Nghệ sĩ chính',
          authorType: 'celebrity',
          verified: true,
          isMc: true,
          content: `🔥 "${rel.title}" chính thức đạt #${currentBbRank} Billboard Hot 100! ${formatCompactMediaCount(nextSpotifyStreams)} stream Spotify & ${formatCompactMediaCount(nextViews)} views YouTube — cảm ơn tất cả mọi người đã đồng hành! 🎶✨ #BillboardHot100 #${rel.title.replace(/[^a-zA-Z0-9]+/g, '')}`,
          hashtags: ['BillboardHot100', rel.title.replace(/[^a-zA-Z0-9]+/g, '') || 'NewMusic'],
          likes: Math.max(12_000, Math.round(nextLikes * 0.35)),
          likedByMc: true,
          shares: Math.max(1_200, Math.round(nextShares * 0.25)),
          comments: [
            {
              id: `sb_c_bb_${now}_1`,
              authorId: 'chart_data_official',
              authorName: 'Chart Data Official',
              authorHandle: '@chartdata',
              authorGroup: 'media',
              text: `Chúc mừng ${mcName}! "${rel.title}" đạt #${currentBbRank} Billboard Hot 100 với đà stream cực mạnh.`,
              createdAt: now,
            },
            {
              id: `sb_c_bb_${now}_2`,
              authorId: 'spotify_fans_club',
              authorName: 'Spotify Fans Club',
              authorHandle: '@musicstan_hq',
              authorGroup: 'fan',
              text: `Nghe đi nghe lại không chán luôn, xứng đáng Top 10! 🔥`,
              createdAt: now + 1,
            },
          ],
          createdAt: now,
          storyClockMinutes: clockStamp.clockMinutes,
          storyDateLabel: clockStamp.dateLabel,
          storyDayKey: clockStamp.dayKey,
        });
      }
    }

    const didChange =
      nextSpotifyStreams !== (rel.spotifyStreams || 0) ||
      nextViews !== rel.viewsCount ||
      nextRoyaltyEarned !== prevRoyaltyEarned ||
      currentBbRank !== prevBbRank ||
      currentAlbumRank !== prevAlbumRank;
    if (didChange) {
      syncedReleasesCount += 1;
      const rankSummary = currentAlbumRank
        ? `BXH ${getMusicReleaseProjectLabel(rel.releaseType)} #${currentAlbumRank}${currentBbRank ? ` · Track BB #${currentBbRank}` : ''}`
        : currentBbRank
          ? `Billboard #${currentBbRank}`
          : 'Catalog';
      changes.push(
        `"${rel.title}": ${rankSummary} · Spotify ${formatCompactMediaCount(nextSpotifyStreams)} · YT ${formatCompactMediaCount(nextViews)} · Royalty ${formatUsd(prevRoyaltyEarned)} → ${formatUsd(nextRoyaltyEarned)}`,
      );
    }

    return {
      ...rel,
      ...(nextTracks ? { tracks: nextTracks } : {}),
      spotifyStreams: nextSpotifyStreams,
      spotifyDailyStreams: nextDailyStreams,
      viewsCount: nextViews,
      likesCount: nextLikes,
      sharesCount: nextShares,
      royaltyEarnedUsd: nextRoyaltyEarned,
      royaltyPaidUsd: nextRoyaltyEarned,
      ...(currentBbRank ? { billboardCurrentRank: currentBbRank } : {}),
      ...(peakBbRank ? { billboardPeakRank: peakBbRank } : {}),
      ...(currentAlbumRank ? { albumChartCurrentRank: currentAlbumRank } : {}),
      ...(peakAlbumRank ? { albumChartPeakRank: peakAlbumRank } : {}),
      ...(existingMilestones.size > 0
        ? { syncedNewsMilestones: Array.from(existingMilestones) }
        : {}),
      lastRefreshedAt: now,
    };
  });

  // Kiểm tra các ca khúc Main đã nằm trên Billboard nhưng chưa có trong musicReleases -> vẫn ghi nhận doanh thu đồng bộ nhẹ
  const releaseById = new Map(updatedReleases.map((r) => [r.id, r]));
  const releaseByTitle = new Map(
    updatedReleases.map((r) => [normalizeMatchKey(r.title), r]),
  );

  // Đồng bộ lịch sử Distro (distributionHistory) theo đúng royaltyEarnedUsd mới nhất (không kẹt ở $991)
  const existingDistHistory = Array.isArray(phone.distributionHistory)
    ? phone.distributionHistory
    : [];
  let distroUpdatedCount = 0;
  const updatedDistHistory: ShowbizDistributionRecord[] = existingDistHistory.map((rec) => {
    const matched =
      releaseById.get(rec.releaseId) || releaseByTitle.get(normalizeMatchKey(rec.title));
    if (!matched) return rec;
    const nextEst = Math.max(rec.estimatedRoyaltyUsd || 0, matched.royaltyEarnedUsd || 0);
    if (Math.abs(nextEst - (rec.estimatedRoyaltyUsd || 0)) >= 0.5) {
      distroUpdatedCount += 1;
    }
    return {
      ...rec,
      estimatedRoyaltyUsd: Number(nextEst.toFixed(2)),
    };
  });

  // Cộng phần chênh lệch royalty mới phát sinh vào Ngân hàng kèm sao kê minh bạch
  let nextTransactions: ShowbizBankTransaction[] = workingEconomy.transactions || [];
  let nextPersonalBalance = workingEconomy.personalBalanceUsd;
  if (totalDeltaRoyaltyUsd >= 1) {
    const prevBal = nextPersonalBalance;
    nextPersonalBalance = Number((nextPersonalBalance + totalDeltaRoyaltyUsd).toFixed(2));
    const royaltyTx: ShowbizBankTransaction = {
      id: `sb_tx_royalty_sync_${now}`,
      account: 'personal',
      type: 'income',
      title: `Giải ngân bản quyền nhạc & BXH Billboard (${royaltyBreakdownNotes.length} bài)`,
      amountUsd: totalDeltaRoyaltyUsd,
      note: royaltyBreakdownNotes.slice(0, 3).join(' · ').slice(0, 140),
      createdAt: now,
    };
    nextTransactions = [royaltyTx, ...nextTransactions].slice(0, 120);
    changes.push(
      `Ngân hàng (TK Cá nhân): ${formatUsd(prevBal)} → ${formatUsd(nextPersonalBalance)} (+${formatUsd(totalDeltaRoyaltyUsd)} bản quyền)`,
    );
  }

  // Đồng bộ Creator Stats (Spotify Monthly Listeners, YouTube Subs, Instagram Followers)
  const prevStats: ShowbizCreatorStats = phone.creatorStats || {
    instaFollowers: 25_000,
    youtubeSubscribers: 12_000,
    spotifyMonthlyListeners: 18_000,
  };
  const totalSpotifyStreamsAll = updatedReleases.reduce(
    (sum, r) => sum + (r.spotifyStreams || 0),
    0,
  );
  const nextMonthlyListeners = Math.max(
    prevStats.spotifyMonthlyListeners || 0,
    highestMonthlyListenersFloor,
    Math.round(totalSpotifyStreamsAll * 0.24),
  );
  const nextYoutubeSubs = Math.max(
    prevStats.youtubeSubscribers || 0,
    (prevStats.youtubeSubscribers || 0) + totalYtSubsBoost,
  );
  const nextInstaFollowers = Math.max(
    prevStats.instaFollowers || 0,
    (prevStats.instaFollowers || 0) + totalIgBoost,
  );

  if (
    nextMonthlyListeners !== (prevStats.spotifyMonthlyListeners || 0) ||
    nextYoutubeSubs !== (prevStats.youtubeSubscribers || 0) ||
    nextInstaFollowers !== (prevStats.instaFollowers || 0)
  ) {
    changes.push(
      `Chỉ số nghệ sĩ: Spotify ${formatCompactMediaCount(prevStats.spotifyMonthlyListeners || 0)} → ${formatCompactMediaCount(nextMonthlyListeners)} · YT ${formatCompactMediaCount(prevStats.youtubeSubscribers || 0)} → ${formatCompactMediaCount(nextYoutubeSubs)} · IG ${formatCompactMediaCount(prevStats.instaFollowers || 0)} → ${formatCompactMediaCount(nextInstaFollowers)}`,
    );
  }

  const nextCreatorStats: ShowbizCreatorStats = {
    ...prevStats,
    instaFollowers: nextInstaFollowers,
    instaDelta:
      nextInstaFollowers - (prevStats.instaFollowers || 0) || prevStats.instaDelta,
    youtubeSubscribers: nextYoutubeSubs,
    youtubeDelta:
      nextYoutubeSubs - (prevStats.youtubeSubscribers || 0) || prevStats.youtubeDelta,
    spotifyMonthlyListeners: nextMonthlyListeners,
    spotifyTotalStreams: Math.max(
      prevStats.spotifyTotalStreams || 0,
      totalSpotifyStreamsAll,
    ),
    activeRegion: region,
    lastSyncedAt: now,
  };

  // Đồng bộ lại các mục trên Billboard, Regional & Album/Mixtape của Main (giữ đủ ảnh bìa, streamsLabel theo đúng track hoặc album)
  const updatedTrackLookup = new Map<
    string,
    { release: ShowbizMusicRelease; track: ShowbizReleaseTrackItem }
  >();
  for (const r of updatedReleases) {
    for (const tr of r.tracks || []) {
      updatedTrackLookup.set(normalizeMatchKey(tr.title), { release: r, track: tr });
    }
  }
  const syncSongEntryWithCatalog = (
    entry: ShowbizMusicChartEntry,
  ): ShowbizMusicChartEntry => {
    if (!isMcChartEntry(entry, mcKeys, releaseTitleKeys)) return entry;
    const key = normalizeMatchKey(entry.title);
    const trackHit = updatedTrackLookup.get(key);
    if (trackHit) {
      const { release: rel, track: tr } = trackHit;
      return {
        ...entry,
        releaseId: rel.id,
        trackId: tr.id,
        parentReleaseTitle: rel.title,
        releaseType: rel.releaseType,
        streamsLabel: `${formatCompactMediaCount(tr.spotifyStreams || 0)} streams`,
        ...(tr.featuredArtist || rel.featuringArtist
          ? { featuringArtist: tr.featuredArtist || rel.featuringArtist }
          : {}),
        ...(rel.coverAvatarData ? { coverAvatarData: rel.coverAvatarData } : {}),
        ...(rel.coverThumbData ? { coverThumbData: rel.coverThumbData } : {}),
        ...(rel.coverDescription ? { coverDescription: rel.coverDescription } : {}),
        ...(rel.coverMeta ? { coverMeta: rel.coverMeta } : {}),
      };
    }
    const matched = releaseByTitle.get(key);
    if (!matched) return entry;
    return {
      ...entry,
      releaseId: matched.id,
      releaseType: matched.releaseType,
      streamsLabel: `${formatCompactMediaCount(matched.spotifyStreams || 0)} streams`,
      ...(matched.coverAvatarData ? { coverAvatarData: matched.coverAvatarData } : {}),
      ...(matched.coverThumbData ? { coverThumbData: matched.coverThumbData } : {}),
      ...(matched.coverDescription ? { coverDescription: matched.coverDescription } : {}),
      ...(matched.coverMeta ? { coverMeta: matched.coverMeta } : {}),
    };
  };
  const syncedBillboard = (workingEconomy.billboard || []).map(syncSongEntryWithCatalog);
  const syncedMelon = (workingEconomy.melon || []).map(syncSongEntryWithCatalog);
  const syncedAlbums = (workingEconomy.albums || []).map((entry) => {
    if (!isMcChartEntry(entry, mcKeys, releaseTitleKeys)) return entry;
    const matched = releaseByTitle.get(normalizeMatchKey(entry.title));
    if (!matched) return entry;
    const trackCount = Math.max(matched.tracks?.length || 0, entry.trackCount || 1);
    const weeklyUnits = Math.max(
      6_000,
      Math.round(((matched.spotifyDailyStreams || (matched.spotifyStreams || 0) * 0.14) * 7) / 1_250),
    );
    return {
      ...entry,
      releaseId: matched.id,
      trackCount,
      releaseType: matched.releaseType,
      streamsLabel: `${formatCompactMediaCount(weeklyUnits)} units · ${trackCount} bài`,
      ...(matched.coverAvatarData ? { coverAvatarData: matched.coverAvatarData } : {}),
      ...(matched.coverThumbData ? { coverThumbData: matched.coverThumbData } : {}),
      ...(matched.coverDescription ? { coverDescription: matched.coverDescription } : {}),
      ...(matched.coverMeta ? { coverMeta: matched.coverMeta } : {}),
    };
  });

  if (storyIncomeRes.creditedUsd > 0) {
    changes.push(`Thu nhập đồng bộ từ truyện: ${storyIncomeRes.notes.join(' · ')}`);
  }
  if (ventureClockRes.settledCount > 0) {
    changes.push(
      `Tiến độ Dự án/BST (${clockStamp.dateStr}): ${ventureClockRes.summaryNotes.slice(0, 3).join(' · ')}`,
    );
  }
  if (storyAchievements.length > 0) {
    const topAch = storyAchievements[0];
    changes.push(
      `Thành tích BXH/Trending từ truyện: #${topAch.rank} ${topAch.chartName} ("${topAch.title}")`,
    );
  }

  const summaryParts: string[] = [];
  if (bestRankAcrossReleases !== null) {
    summaryParts.push(`Billboard #${bestRankAcrossReleases}`);
  } else if (storyAchievements.length > 0) {
    summaryParts.push(`#${storyAchievements[0].rank} ${storyAchievements[0].chartName}`);
  }
  if (syncedReleasesCount > 0) {
    summaryParts.push(`${syncedReleasesCount} bài đã đồng bộ`);
  }
  if (totalDeltaRoyaltyUsd >= 1) {
    summaryParts.push(`+${formatUsd(totalDeltaRoyaltyUsd)} bản quyền về Bank`);
  }
  if (storyIncomeRes.creditedUsd > 0) {
    summaryParts.push(`+${formatUsd(storyIncomeRes.creditedUsd)} thu nhập truyện`);
  }
  if (ventureClockRes.settledCount > 0) {
    summaryParts.push(
      `${ventureClockRes.settledCount} BST/dự án (${formatUsd(ventureClockRes.totalNetUsd, { signed: true })})`,
    );
  }
  if (distroUpdatedCount > 0) {
    summaryParts.push(`${distroUpdatedCount} bản ghi Distro`);
  }
  if (newArticles.length > 0) {
    summaryParts.push(`+${newArticles.length} tin báo chí`);
  }
  if (newPosts.length > 0) {
    summaryParts.push(`+${newPosts.length} bài MXH`);
  }
  const summary =
    summaryParts.length > 0
      ? summaryParts.join(' · ')
      : `Đã quét & đồng bộ toàn bộ hệ sinh thái ${regionMeta.shortLabel} (BXH, Trending, BST, Distro, Spotify, YT, Bank).`;

  const nextEconomy: ShowbizEconomyState = {
    ...workingEconomy,
    billboard: syncedBillboard,
    melon: syncedMelon,
    albums: syncedAlbums,
    personalBalanceUsd: nextPersonalBalance,
    transactions: nextTransactions,
    lastFullShowbizSyncAt: now,
    lastFullShowbizSyncSummary: summary,
  };

  const mergedNews =
    newArticles.length > 0
      ? [...newArticles, ...(phone.newsArticles || [])].slice(0, 60)
      : phone.newsArticles;
  const mergedPosts =
    newPosts.length > 0
      ? [...newPosts, ...(phone.posts || [])].slice(0, 80)
      : phone.posts;

  const mergedSyncedTrending = syncedTrendingVideos
    ? mergePreservedMcCommentsIntoTrendingVideos(
        phone.trendingVideos,
        syncedTrendingVideos,
        phone.youtubeMcCommentsByVideoKey,
      )
    : null;

  const intermediatePhone: ShowbizPhoneState = {
    ...phone,
    activeRegion: region,
    economy: nextEconomy,
    musicReleases: updatedReleases,
    distributionHistory: updatedDistHistory,
    ...(mergedSyncedTrending
      ? {
          trendingVideos: mergedSyncedTrending.mergedVideos,
          youtubeMcCommentsByVideoKey: mergedSyncedTrending.nextArchive,
          lastTrendingUpdatedAt: now,
        }
      : {}),
    ...(storyAchievements.length > 0 ? { storyChartAchievements: storyAchievements } : {}),
    creatorStats: nextCreatorStats,
    newsArticles: mergedNews,
    posts: mergedPosts,
    ...(newArticles.length > 0 ? { lastNewsUpdatedAt: now } : {}),
  };

  const ytReplySync = syncAllTrendingYoutubeCommentsFromStory(state, intermediatePhone);
  const phoneWithYtReplies: ShowbizPhoneState =
    ytReplySync.syncedRepliesCount > 0
      ? {
          ...intermediatePhone,
          ...(ytReplySync.trendingVideos ? { trendingVideos: ytReplySync.trendingVideos } : {}),
          ...(ytReplySync.youtubeMcCommentsByVideoKey
            ? { youtubeMcCommentsByVideoKey: ytReplySync.youtubeMcCommentsByVideoKey }
            : {}),
        }
      : intermediatePhone;

  // Cập nhật lại YouTube Sub Leaderboard & Spotify Charts với dữ liệu mới nhất
  const ytSynced = syncYoutubeSubLeaderboard(state, phoneWithYtReplies, {
    forceRebuildRegion: false,
  });
  const spCharts = buildRegionSpotifyCharts(state, {
    ...phoneWithYtReplies,
    creatorStats: ytSynced.creatorStats,
  });

  // Ghi ngược hạng Spotify riêng của từng Album/Mixtape và từng track lẻ vào musicReleases
  const spAlbumRankByRelId = new Map<string, number>();
  for (const e of spCharts.albums_100 || []) {
    if (e.isMcTrack && e.releaseId) spAlbumRankByRelId.set(e.releaseId, e.rank);
  }
  const spGlobalRankByTrackId = new Map<string, number>();
  for (const e of spCharts.global_100 || []) {
    if (e.isMcTrack && e.trackId) spGlobalRankByTrackId.set(e.trackId, e.rank);
  }
  const spRegionalRankByTrackId = new Map<string, number>();
  for (const e of spCharts.regional_100 || []) {
    if (e.isMcTrack && e.trackId) spRegionalRankByTrackId.set(e.trackId, e.rank);
  }
  const releasesWithSpotifyRanks = updatedReleases.map((rel) => {
    const spAlbumRank = spAlbumRankByRelId.get(rel.id) ?? rel.spotifyAlbumRank;
    const spAlbumPeak =
      spAlbumRank && rel.spotifyAlbumPeakRank
        ? Math.min(rel.spotifyAlbumPeakRank, spAlbumRank)
        : spAlbumRank || rel.spotifyAlbumPeakRank;
    const nextTracksWithSp =
      Array.isArray(rel.tracks) && rel.tracks.length > 0
        ? rel.tracks.map((tr) => {
            const gRank = spGlobalRankByTrackId.get(tr.id) ?? tr.spotifyGlobalRank;
            const rRank = spRegionalRankByTrackId.get(tr.id) ?? tr.spotifyRegionalRank;
            const bestSp =
              gRank && rRank ? Math.min(gRank, rRank) : gRank || rRank;
            const peakSp =
              bestSp && tr.spotifyPeakRank
                ? Math.min(tr.spotifyPeakRank, bestSp)
                : bestSp || tr.spotifyPeakRank;
            return {
              ...tr,
              ...(gRank ? { spotifyGlobalRank: gRank } : {}),
              ...(rRank ? { spotifyRegionalRank: rRank } : {}),
              ...(peakSp ? { spotifyPeakRank: peakSp } : {}),
            };
          })
        : rel.tracks;
    return {
      ...rel,
      ...(nextTracksWithSp ? { tracks: nextTracksWithSp } : {}),
      ...(spAlbumRank ? { spotifyAlbumRank: spAlbumRank } : {}),
      ...(spAlbumPeak ? { spotifyAlbumPeakRank: spAlbumPeak } : {}),
    };
  });

  let nextPhone: ShowbizPhoneState = {
    ...phoneWithYtReplies,
    musicReleases: releasesWithSpotifyRanks,
    creatorStats: {
      ...ytSynced.creatorStats,
      spotifyMonthlyListeners: nextMonthlyListeners,
      spotifyTotalStreams: Math.max(
        ytSynced.creatorStats.spotifyTotalStreams || 0,
        totalSpotifyStreamsAll,
      ),
    },
    youtubeSubLeaderboard: ytSynced.leaderboard,
    spotifyCharts: spCharts,
    lastYoutubeBoardUpdatedAt: now,
    lastSpotifyUpdatedAt: now,
    lastSyncedAt: now,
    lastSyncedStoryDayKey: clockStamp.dayKey,
    lastSyncedStoryClockMinutes: clockStamp.clockMinutes,
    stateRevision: (phone.stateRevision || 0) + 1,
    ...(bestRankAcrossReleases !== null || totalDeltaRoyaltyUsd >= 1
      ? {
          recentPhoneToStoryEvents: appendPhoneToStoryEventsList(
            phone.recentPhoneToStoryEvents,
            {
              id: `p2s_bb_${clockStamp.dayKey}_${bestRankAcrossReleases ?? 0}_${Math.round(totalDeltaRoyaltyUsd)}`,
              kind: 'billboard',
              summary:
                bestRankAcrossReleases !== null
                  ? `BXH Billboard cập nhật (#${bestRankAcrossReleases})${totalDeltaRoyaltyUsd >= 1 ? `, giải ngân thêm ${formatUsd(totalDeltaRoyaltyUsd)} tiền bản quyền` : ''}.`
                  : `Đồng bộ doanh thu bản quyền âm nhạc +${formatUsd(totalDeltaRoyaltyUsd)} vào tài khoản.`,
              storyDateLabel: clockStamp.dateLabel,
              storyClockMinutes: clockStamp.clockMinutes,
              createdAt: now,
            },
          ),
        }
      : {}),
  };

  // Đồng bộ luôn YouTube Reaction, Doanh thu ngày, Threads thế giới, X & Reddit khi đồng bộ toàn hệ sinh thái
  const rxRes = ensureAndRefreshYoutubeReactions(state, nextPhone);
  if (rxRes.changed || !nextPhone.lastYoutubeReactionsDayKey) {
    nextPhone = {
      ...nextPhone,
      youtubeReactionVideos: rxRes.videos,
      lastYoutubeReactionsUpdatedAt: now,
      lastYoutubeReactionsDayKey: clockStamp.dayKey,
    };
  }
  const revRes = syncDailyMusicRevenueReport(state, nextPhone, {
    creditToBank: false,
    forceRecalc: false,
  });
  nextPhone = revRes.nextPhone;

  const xRes = buildSeedOrScanXPosts(state, nextPhone);
  if (xRes.changed || !nextPhone.xLastUpdatedDayKey) {
    nextPhone = {
      ...nextPhone,
      xPosts: xRes.posts,
      xLastUpdatedDayKey: clockStamp.dayKey,
    };
  }
  const rdRes = buildSeedOrScanRedditPosts(state, nextPhone);
  if (rdRes.changed || !nextPhone.redditLastUpdatedDayKey) {
    nextPhone = {
      ...nextPhone,
      redditPosts: rdRes.posts,
      redditLastUpdatedDayKey: clockStamp.dayKey,
    };
  }
  const thRes = processPendingRapidLikesIntoThreads(state, nextPhone, 'reload');
  if (thRes.spawnedPosts.length > 0) {
    nextPhone = thRes.nextPhone;
  }
  const seededTh = ensureStarterThreadsFeed(state, nextPhone);
  if (seededTh.changed) {
    nextPhone = {
      ...nextPhone,
      threadsPosts: seededTh.posts,
    };
  }

  const dailySnap = evaluateDailySystemUpdateSnapshot(state, nextPhone);
  nextPhone = {
    ...nextPhone,
    dailyUpdateLogs: recordDailyUpdateLog(nextPhone, dailySnap),
  };

  return {
    nextPhone,
    summary,
    changes,
    deltaRoyaltyUsd: totalDeltaRoyaltyUsd,
    syncedReleasesCount,
    newsAdded: newArticles.length,
    postsAdded: newPosts.length,
  };
}

// ============================================================================
// 2-WAY SYNC: STORY <-> SHOWBIZ PHONE (24H DAY ROLLOVER & EVENT MIRRORING)
// ============================================================================

function appendPhoneToStoryEventsList(
  existing: ShowbizPhoneToStoryEvent[] | undefined,
  nextEvent: ShowbizPhoneToStoryEvent,
): ShowbizPhoneToStoryEvent[] {
  const prev = Array.isArray(existing) ? existing : [];
  const normSummary = nextEvent.summary.trim().toLowerCase();
  const filtered = prev.filter(
    (ev) => ev.id !== nextEvent.id && ev.summary.trim().toLowerCase() !== normSummary,
  );
  return [nextEvent, ...filtered].slice(0, 20);
}

/**
 * Ghi nhận sự kiện mới từ Showbiz Phone (ký/hoàn thành hợp đồng, thu âm .wav, phát hành Distro,
 * thăng hạng Billboard, đăng bài MXH/đọc báo, DM NPC) để phản ánh ngược về ngữ cảnh Cốt truyện chính.
 */
export function recordPhoneToStoryEvent(
  phone: ShowbizPhoneState,
  state: ArkState,
  payload: {
    kind: ShowbizPhoneToStoryEvent['kind'];
    summary: string;
    dedupKey?: string;
  },
): ShowbizPhoneState {
  const cleanSummary = payload.summary.trim().slice(0, 220);
  if (!cleanSummary) return phone;
  const clockStamp = getStoryClockStamp(state.memory?.storyClock);
  const now = Date.now();
  const ev: ShowbizPhoneToStoryEvent = {
    id:
      payload.dedupKey?.trim() ||
      `p2s_${payload.kind}_${clockStamp.dayKey}_${now.toString(36)}`,
    kind: payload.kind,
    summary: cleanSummary,
    storyDateLabel: clockStamp.dateLabel,
    storyClockMinutes: clockStamp.clockMinutes,
    createdAt: now,
  };
  return {
    ...phone,
    recentPhoneToStoryEvents: appendPhoneToStoryEventsList(
      phone.recentPhoneToStoryEvents,
      ev,
    ),
    stateRevision: (phone.stateRevision || 0) + 1,
  };
}

/**
 * Tự động phát hiện thay đổi quan trọng giữa prevPhone -> nextPhone (Phone -> Story)
 * để tạo bản ghi sự kiện đồng bộ ngược về ngữ cảnh cốt truyện mà không cần gọi tay ở mọi nút bấm.
 */
export function detectAndAttachPhoneToStoryEvents(
  prevPhone: ShowbizPhoneState,
  nextPhone: ShowbizPhoneState,
  state: ArkState,
): ShowbizPhoneState {
  let working = nextPhone;

  // 1. Hợp đồng vừa ký hoặc vừa hoàn thành
  const prevContracts = new Map(
    (prevPhone.economy?.contracts || []).map((c) => [c.id, c]),
  );
  for (const c of nextPhone.economy?.contracts || []) {
    const old = prevContracts.get(c.id);
    if (c.status === 'active' && old?.status !== 'active') {
      working = recordPhoneToStoryEvent(working, state, {
        kind: 'contract',
        dedupKey: `p2s_contract_sign_${c.id}`,
        summary: `Đã ký hợp đồng "${c.roleTitle}" với ${c.partnerName} (tổng giá trị ${formatUsd(c.totalValueUsd)}).`,
      });
    } else if (c.status === 'completed' && old?.status !== 'completed') {
      working = recordPhoneToStoryEvent(working, state, {
        kind: 'contract',
        dedupKey: `p2s_contract_done_${c.id}`,
        summary: `Hoàn tất hợp đồng "${c.roleTitle}" cùng ${c.partnerName} (đã thanh toán ${formatUsd(c.paidUsd || c.totalValueUsd)}).`,
      });
    }
  }

  // 2. File .wav mới thu âm trong Phòng thu Studio
  const prevWavIds = new Set(
    (prevPhone.economy?.studioWavFiles || []).map((w) => w.id),
  );
  for (const w of nextPhone.economy?.studioWavFiles || []) {
    if (!prevWavIds.has(w.id)) {
      working = recordPhoneToStoryEvent(working, state, {
        kind: 'studio',
        dedupKey: `p2s_wav_${w.id}`,
        summary: `Thu âm & xuất file "${w.fileName}" (${w.title}, chất lượng ${w.audioQualityScore}/100) tại Phòng thu Studio.`,
      });
    }
  }

  // 3. Nhạc mới phát hành lên Distro / Catalog
  const prevReleaseIds = new Set((prevPhone.musicReleases || []).map((r) => r.id));
  for (const rel of nextPhone.musicReleases || []) {
    if (!prevReleaseIds.has(rel.id)) {
      working = recordPhoneToStoryEvent(working, state, {
        kind: 'music',
        dedupKey: `p2s_rel_${rel.id}`,
        summary: `Phát hành sản phẩm âm nhạc "${rel.title}" (${rel.releaseType.toUpperCase()}, ${rel.genre}) lên ${rel.distributedPlatforms?.join(', ') || 'Distro'}.`,
      });
    }
  }

  // 4. Bài đăng MXH mới của Main
  const prevMcPostIds = new Set(
    (prevPhone.posts || []).filter((p) => p.isMc).map((p) => p.id),
  );
  for (const p of (nextPhone.posts || []).filter((post) => post.isMc).slice(0, 3)) {
    if (!prevMcPostIds.has(p.id)) {
      working = recordPhoneToStoryEvent(working, state, {
        kind: 'social',
        dedupKey: `p2s_post_${p.id}`,
        summary: `Main vừa đăng bài mới trên MXH: "${p.content.slice(0, 90)}${p.content.length > 90 ? '…' : ''}".`,
      });
    }
  }

  // 5. Tin nhắn DM mới gửi/nhận với NPC
  for (const [contactId, msgs] of Object.entries(nextPhone.dmThreads || {})) {
    const prevMsgs = prevPhone.dmThreads?.[contactId] || [];
    if (msgs.length > prevMsgs.length) {
      const latestMsg = msgs[msgs.length - 1];
      const contact = (nextPhone.contacts || []).find((c) => c.id === contactId);
      if (latestMsg && contact && !latestMsg.isSystemNotice) {
        working = recordPhoneToStoryEvent(working, state, {
          kind: 'dm',
          dedupKey: `p2s_dm_${contactId}_${latestMsg.id}`,
          summary: latestMsg.isMc
            ? `Main vừa nhắn DM cho ${contact.name}: "${latestMsg.text.slice(0, 80)}${latestMsg.text.length > 80 ? '…' : ''}".`
            : `${contact.name} vừa nhắn DM cho Main: "${latestMsg.text.slice(0, 80)}${latestMsg.text.length > 80 ? '…' : ''}".`,
        });
      }
    }
  }

  return working;
}

export interface ShowbizStoryClockSyncResult {
  nextPhone: ShowbizPhoneState;
  changed: boolean;
  dayRolledOver: boolean;
  addedNewsCount: number;
  addedPostsCount: number;
  newNotifications?: ShowbizPhoneNotificationItem[];
}

/**
 * Đồng bộ Truyện -> Showbiz Phone theo mốc đồng hồ trong game (storyClock), địa điểm & diễn biến:
 * - Khi cốt truyện bước sang ngày mới hoặc tua quá 24h:
 *   1) Neo lại nhãn thời gian thực tế cho bài MXH/báo chí cũ (chấm dứt nhãn "vài phút trước / 1 giờ trước" bị kẹt sang hôm sau).
 *   2) Tự tạo bản tin báo chí Showbiz & bài đăng MXH mới mang đúng ngày/giờ in-game hiện tại, phản ánh bối cảnh & trạng thái Main/BXH.
 * - Khi địa điểm hoặc trạng thái truyện thay đổi: cập nhật dấu mốc đồng bộ của Phone.
 */
export function syncShowbizPhoneWithStoryClockAndState(
  state: ArkState,
  phone: ShowbizPhoneState,
  options?: { allowStoryNpcActivity?: boolean },
): ShowbizStoryClockSyncResult {
  const clock = state.memory?.storyClock;
  if (!clock || clock.enabled === false) {
    return {
      nextPhone: phone,
      changed: false,
      dayRolledOver: false,
      addedNewsCount: 0,
      addedPostsCount: 0,
    };
  }

  const curStamp = getStoryClockStamp(clock);
  const prevDayKey = phone.lastSyncedStoryDayKey;
  const prevClockMinutes = phone.lastSyncedStoryClockMinutes;
  const elapsedMinutes =
    typeof prevClockMinutes === 'number' && Number.isFinite(prevClockMinutes)
      ? curStamp.clockMinutes - prevClockMinutes
      : 0;

  const isFirstAnchor = !prevDayKey;
  const dayRolledOver =
    Boolean(prevDayKey && prevDayKey !== curStamp.dayKey) ||
    (typeof prevClockMinutes === 'number' && elapsedMinutes >= 24 * 60);

  // Tìm địa điểm hiện tại của Main từ characterStates
  const mc = getShowbizMcProfile(state);
  const mcKeys = new Set(
    [mc.name, mc.realName, state.player?.name]
      .map((s) => normalizeMatchKey(s))
      .filter((s) => s.length >= 2),
  );
  const mcCharState = (state.memory?.characterStates || []).find((cs) => {
    const k = normalizeMatchKey(cs.name);
    if (!k) return false;
    for (const mk of mcKeys) {
      if (k === mk || k.includes(mk) || mk.includes(k)) return true;
    }
    return false;
  });
  const currentLocation = mcCharState?.location?.trim() || phone.lastSyncedStoryLocation || '';
  const locationChanged =
    Boolean(currentLocation) && currentLocation !== (phone.lastSyncedStoryLocation || '');

  // Neo thời gian cho các bài cũ chưa có storyClockMinutes (dùng mốc trước khi qua ngày để không bị nhảy thành hôm nay)
  const anchorMinutesForLegacy =
    dayRolledOver && typeof prevClockMinutes === 'number'
      ? prevClockMinutes
      : curStamp.clockMinutes;
  const anchorDayKeyForLegacy =
    dayRolledOver && prevDayKey ? prevDayKey : curStamp.dayKey;

  let postsChanged = false;
  const normalizedPosts = (phone.posts || []).map((post) => {
    if (
      typeof post.storyClockMinutes === 'number' &&
      Number.isFinite(post.storyClockMinutes) &&
      post.storyDayKey
    ) {
      return post;
    }
    postsChanged = true;
    return {
      ...post,
      storyClockMinutes: post.storyClockMinutes ?? anchorMinutesForLegacy,
      storyDayKey: post.storyDayKey || anchorDayKeyForLegacy,
      storyDateLabel: post.storyDateLabel || (dayRolledOver && prevDayKey ? prevDayKey.split('-').reverse().join('/') : curStamp.dateLabel),
    };
  });

  let newsChanged = false;
  const normalizedNews = (phone.newsArticles || []).map((art) => {
    const hasClock =
      typeof art.storyClockMinutes === 'number' &&
      Number.isFinite(art.storyClockMinutes) &&
      Boolean(art.storyDayKey);
    const nextClockMin = art.storyClockMinutes ?? anchorMinutesForLegacy;
    const nextDayKey = art.storyDayKey || anchorDayKeyForLegacy;
    const nextDateLabel =
      art.storyDateLabel ||
      (dayRolledOver && prevDayKey
        ? prevDayKey.split('-').reverse().join('/')
        : curStamp.dateLabel);
    const refreshedPublishedLabel = formatInGameRelativeTime({
      itemClockMinutes: nextClockMin,
      itemDateLabel: nextDateLabel,
      itemDayKey: nextDayKey,
      currentClock: clock,
      fallbackRealTs: art.createdAt,
      fallbackLabel: art.publishedLabel,
    });
    if (hasClock && refreshedPublishedLabel === art.publishedLabel) {
      return art;
    }
    newsChanged = true;
    return {
      ...art,
      storyClockMinutes: nextClockMin,
      storyDayKey: nextDayKey,
      storyDateLabel: nextDateLabel,
      publishedLabel: refreshedPublishedLabel,
    };
  });

  // Quét thêm thành tích BXH/Trending từ lượt truyện mới nhất, thu nhập truyện & tiến độ BST/Dự án theo ngày
  const extractedAchievements = extractStoryChartAndTrendingAchievements(state, phone);
  const prevAchSig = JSON.stringify((phone.storyChartAchievements || []).map((a) => `${a.id}:${a.rank}`));
  const nextAchSig = JSON.stringify(extractedAchievements.map((a) => `${a.id}:${a.rank}`));
  const achievementsChanged = extractedAchievements.length > 0 && nextAchSig !== prevAchSig;

  let syncedEconomy = phone.economy;
  let economyTouched = false;
  if (syncedEconomy) {
    const mcNameForSync = mc.name || mc.realName || 'Nghệ sĩ';
    const relMap = new Map(
      (phone.musicReleases || []).map((r) => [normalizeMatchKey(r.title), r]),
    );
    if (achievementsChanged) {
      for (const ach of extractedAchievements) {
        const matchedRel = relMap.get(normalizeMatchKey(ach.title));
        if (ach.scope === 'billboard') {
          syncedEconomy = {
            ...syncedEconomy,
            billboard: upsertMcEntryIntoChartBoard(syncedEconomy.billboard || [], 'billboard', {
              title: ach.title,
              artist: mcNameForSync,
              rank: ach.rank,
              storyNote: `${ach.chartName} #${ach.rank} (${curStamp.dateLabel})`,
              release: matchedRel,
            }),
          };
          economyTouched = true;
        } else if (ach.scope === 'regional') {
          syncedEconomy = {
            ...syncedEconomy,
            melon: upsertMcEntryIntoChartBoard(syncedEconomy.melon || [], 'melon', {
              title: ach.title,
              artist: mcNameForSync,
              rank: ach.rank,
              storyNote: `${ach.chartName} #${ach.rank} (${curStamp.dateLabel})`,
              release: matchedRel,
            }),
          };
          economyTouched = true;
        }
      }
    }

    const incRes = extractAndSettleStoryIncomeDeltas(
      state,
      syncedEconomy,
      mcKeys,
      curStamp.dateLabel,
    );
    if (incRes.creditedUsd > 0) {
      syncedEconomy = incRes.nextEconomy;
      economyTouched = true;
    }

    if (dayRolledOver || (syncedEconomy.ventures || []).some((v) => v.status === 'active' && v.lastSettledStoryDayKey !== curStamp.dayKey)) {
      const ventRes = advanceShowbizVenturesByStoryClock(
        state,
        phone,
        syncedEconomy,
        curStamp.dayKey,
        curStamp.dateLabel,
      );
      if (ventRes.nextEconomy !== syncedEconomy) {
        syncedEconomy = ventRes.nextEconomy;
        economyTouched = true;
      }
    }
    if ((syncedEconomy.flagshipBranches || []).length > 0) {
      const flsRes = advanceFlagshipBranchesByStoryClock(syncedEconomy, curStamp.dayKey);
      if (flsRes.nextEconomy !== syncedEconomy) {
        syncedEconomy = flsRes.nextEconomy;
        economyTouched = true;
      }
    }
  }

  const nextTrendingVideos = achievementsChanged
    ? upsertMcStoryTrendingAchievements(
        phone.trendingVideos,
        extractedAchievements,
        phone.musicReleases || [],
        mc.name || mc.realName || 'Nghệ sĩ',
        mc.handle || '@artist',
        curStamp.dateLabel,
      )
    : phone.trendingVideos;

  const hasPendingThreadsOnClock = (phone.rapidLikeEvents || []).some((ev) => {
    if (ev.processedToThreads || ev.count < 2) return false;
    const evDayMoved = Boolean(ev.storyDayKey && ev.storyDayKey !== curStamp.dayKey);
    const evMinsElapsed =
      typeof ev.storyClockMinutes === 'number'
        ? curStamp.clockMinutes - ev.storyClockMinutes >= 120
        : elapsedMinutes >= 120;
    return dayRolledOver || evDayMoved || evMinsElapsed;
  });

  const clockProgressed = elapsedMinutes >= 5;
  const shouldTickStreamsAndBeef = elapsedMinutes >= 30 || dayRolledOver;
  const latestTurn =
    (state.turns || []).length > 0
      ? state.turns[state.turns.length - 1]
      : undefined;
  const allowNpcActivity = options?.allowStoryNpcActivity === true;
  const npcActivityPreview = allowNpcActivity
    ? detectAndIngestStoryNpcPhoneActivity(state, phone, latestTurn)
    : { nextPhone: phone, changed: false, newNotifications: [] as ShowbizPhoneNotificationItem[] };

  const latestTurnText = `${latestTurn?.assistant || ''}\n${latestTurn?.user || ''}`;
  const latestTurnMentionsSocialOrReact =
    /\b(streamer|react|reaction|twitter|tweet|retweet|trending\s*x|trên\s*x|mạng\s*x|reddit|subreddit|r\/[a-z0-9_]+|upvote|threads)\b/i.test(
      latestTurnText,
    );
  const missingTodayDailyModules =
    !(phone.dailyUpdateLogs || []).some((l) => l.dayKey === curStamp.dayKey) ||
    phone.lastYoutubeReactionsDayKey !== curStamp.dayKey ||
    phone.xLastUpdatedDayKey !== curStamp.dayKey ||
    phone.redditLastUpdatedDayKey !== curStamp.dayKey ||
    phone.lastDailyRevenueDayKey !== curStamp.dayKey ||
    phone.lastThreadsScannedDayKey !== curStamp.dayKey;

  // Nếu đồng hồ chưa tiến lên, chưa sang ngày mới, chưa có tin/comment NPC và không có thay đổi nào -> return sớm
  if (
    !isFirstAnchor &&
    !clockProgressed &&
    !dayRolledOver &&
    !locationChanged &&
    !postsChanged &&
    !newsChanged &&
    !achievementsChanged &&
    !economyTouched &&
    !hasPendingThreadsOnClock &&
    !npcActivityPreview.changed &&
    !latestTurnMentionsSocialOrReact &&
    !missingTodayDailyModules
  ) {
    return {
      nextPhone: phone,
      changed: false,
      dayRolledOver: false,
      addedNewsCount: 0,
      addedPostsCount: 0,
      newNotifications: [] as ShowbizPhoneNotificationItem[],
    };
  }

  let nextPosts = normalizedPosts;
  let nextNews = normalizedNews;
  let addedNewsCount = 0;
  let addedPostsCount = 0;

  // Khi sang ngày mới trong truyện (hoặc nhảy >= 24h): sinh bản tin ngày mới & bài MXH ngày mới đúng mốc storyClock
  if (dayRolledOver) {
    const now = Date.now();
    const region = resolveShowbizRegion(state, phone);
    const regionMeta = getShowbizRegionMeta(region);
    const outlets = regionMeta.mediaOutlets;
    const primaryOutlet = outlets[0] || 'Showbiz Daily';
    const secondaryOutlet = outlets[1] || 'Billboard Global';
    const mcName = mc.name || mc.realName || 'Nghệ sĩ';
    const latestRel = (phone.musicReleases || [])[0];
    const activeContract = (syncedEconomy?.contracts || []).find(
      (c) => c.status === 'active',
    );
    const dailyNewsId = `sb_news_daily_${curStamp.dayKey}`;
    const alreadyHasDailyNews = nextNews.some((a) => a.id === dailyNewsId);

    if (!alreadyHasDailyNews) {
      const dailyArticles: ShowbizNewsArticle[] = [];
      if (latestRel && (latestRel.billboardCurrentRank || (latestRel.spotifyStreams || 0) >= 50_000)) {
        dailyArticles.push({
          id: dailyNewsId,
          headline: `Điểm tin ngày ${curStamp.dateStr}: "${latestRel.title}" của ${mcName} duy trì sức nóng tại ${regionMeta.shortLabel}`,
          subheadline: latestRel.billboardCurrentRank
            ? `Ca khúc đang giữ vị trí #${latestRel.billboardCurrentRank} Billboard Hot 100 cùng ${formatCompactMediaCount(latestRel.spotifyStreams || 0)} lượt stream Spotify.`
            : `Sản phẩm mới tiếp tục ghi nhận đà nghe ổn định với ${formatCompactMediaCount(latestRel.viewsCount || 0)} lượt xem và thảo luận tích cực.`,
          category: 'music',
          sourceOutlet: secondaryOutlet,
          authorByline: 'Bản tin Giải trí Sáng',
          publishedLabel: curStamp.dateLabel,
          readMinutes: 2,
          bodyParagraphs: [
            `Cập nhật sáng ${curStamp.dateStr} (${curStamp.shortTime}): bảng xếp hạng âm nhạc tại ${regionMeta.shortLabel} ghi nhận sức trụ hạng ổn định của "${latestRel.title}" do ${mcName} phát hành.`,
            activeContract
              ? `Song song mảng âm nhạc, giới truyền thông cũng chú ý tới lịch trình hợp tác giữa ${mcName} và ${activeContract.partnerName} trong chiến dịch "${activeContract.roleTitle}".`
              : `Nhiều playlist biên tập và diễn đàn người nghe tiếp tục đưa bản thu này vào danh sách gợi ý trong ngày.`,
          ],
          relatedCharacters: [mcName],
          quoteHighlight: `Bản tin ${curStamp.dateStr}: "${latestRel.title}" giữ nhiệt tốt trên các nền tảng số.`,
          viewsCount: Math.max(24_000, Math.round((latestRel.spotifyDailyStreams || 40_000) * 0.35)),
          isBreaking: Boolean(latestRel.billboardCurrentRank && latestRel.billboardCurrentRank <= 20),
          createdAt: now,
          storyClockMinutes: curStamp.clockMinutes,
          storyDateLabel: curStamp.dateLabel,
          storyDayKey: curStamp.dayKey,
        });
      } else {
        const hub = regionMeta.hubs[0] || regionMeta.shortLabel;
        dailyArticles.push({
          id: dailyNewsId,
          headline: `Bản tin Showbiz ${curStamp.dateStr}: Nhịp chuyển động mới tại ${hub}`,
          subheadline: `Các hãng đĩa, nhà mốt và nghệ sĩ tại ${regionMeta.shortLabel} đồng loạt khởi động lịch trình tuần mới.`,
          category: 'industry',
          sourceOutlet: primaryOutlet,
          authorByline: 'Ban Thời sự Giải trí',
          publishedLabel: curStamp.dateLabel,
          readMinutes: 2,
          bodyParagraphs: [
            `Bước sang ngày ${curStamp.dateStr}, các phòng thu lớn và trung tâm truyền thông tại ${hub} ghi nhận lịch làm việc dày đặc cho loạt dự án âm nhạc và thời trang mới.`,
            activeContract
              ? `Đáng chú ý trong danh sách chiến dịch đang triển khai có màn kết hợp giữa ${activeContract.partnerName} và ${mcName}.`
              : `Giới quan sát dự đoán tuần này sẽ có nhiều xáo trộn thú vị trên bảng xếp hạng streaming và mạng xã hội.`,
          ],
          relatedCharacters: activeContract ? [mcName, activeContract.partnerName] : [],
          viewsCount: 31_400,
          isBreaking: false,
          createdAt: now,
          storyClockMinutes: curStamp.clockMinutes,
          storyDateLabel: curStamp.dateLabel,
          storyDayKey: curStamp.dayKey,
        });
      }

      nextNews = [...dailyArticles, ...nextNews].slice(0, 40);
      addedNewsCount = dailyArticles.length;
    }

    const dailyPostId = `sb_post_daily_${curStamp.dayKey}`;
    const alreadyHasDailyPost = nextPosts.some((p) => p.id === dailyPostId);
    if (!alreadyHasDailyPost) {
      const dailyPost: ShowbizPhonePost = {
        id: dailyPostId,
        authorId: `media_daily_${region}`,
        authorName: primaryOutlet,
        authorHandle: `@${primaryOutlet.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'showbizdaily'}`,
        authorRole: `Trang tin ${regionMeta.shortLabel}`,
        authorType: 'media',
        verified: true,
        isMc: false,
        content: latestRel
          ? `📰 Điểm tin ngày mới (${curStamp.dateStr}): "${latestRel.title}" của ${mcName} vẫn giữ phong độ ổn định trên các BXH ${regionMeta.shortLabel}${latestRel.billboardCurrentRank ? ` (#${latestRel.billboardCurrentRank} Billboard)` : ''}. Bạn đang nghe bài nào hôm nay? 🎧`
          : `☀️ Điểm tin ngày mới (${curStamp.dateStr}) tại ${regionMeta.hubs[0] || regionMeta.shortLabel}: Lịch phát hành nhạc và sự kiện giải trí hôm nay đã chính thức lên sóng. #ShowbizDaily #${regionMeta.shortLabel.replace(/[^a-zA-Z0-9]+/g, '')}`,
        hashtags: ['ShowbizDaily', 'DailyUpdate'],
        likes: 4_200 + (curStamp.clockMinutes % 3_500),
        likedByMc: false,
        shares: 320,
        comments: [
          {
            id: `sb_cm_daily_${curStamp.dayKey}_1`,
            authorId: 'netizen_daily_1',
            authorName: 'Daily Music Radar',
            authorHandle: '@musicradar_feed',
            authorGroup: 'netizen',
            text: latestRel
              ? `Sáng ${curStamp.dateStr} mở playlist vẫn thấy "${latestRel.title}" lên đề xuất đầu tiên luôn 🔥`
              : `Hóng loạt tin tức và dự án mới trong ngày ${curStamp.dateStr} quá!`,
            createdAt: now,
          },
        ],
        createdAt: now,
        storyClockMinutes: curStamp.clockMinutes,
        storyDateLabel: curStamp.dateLabel,
        storyDayKey: curStamp.dayKey,
      };
      nextPosts = [dailyPost, ...nextPosts].slice(0, 80);
      addedPostsCount = 1;
    }
  }

  const mergedClockTrending = nextTrendingVideos
    ? mergePreservedMcCommentsIntoTrendingVideos(
        phone.trendingVideos,
        nextTrendingVideos,
        phone.youtubeMcCommentsByVideoKey,
      )
    : null;

  let nextPhone: ShowbizPhoneState = {
    ...phone,
    posts: nextPosts,
    newsArticles: nextNews,
    ...(syncedEconomy ? { economy: syncedEconomy } : {}),
    ...(mergedClockTrending
      ? {
          trendingVideos: mergedClockTrending.mergedVideos,
          youtubeMcCommentsByVideoKey: mergedClockTrending.nextArchive,
        }
      : {}),
    ...(extractedAchievements.length > 0
      ? { storyChartAchievements: extractedAchievements }
      : {}),
    ...(addedNewsCount > 0 ? { lastNewsUpdatedAt: Date.now() } : {}),
    lastSyncedStoryDayKey: curStamp.dayKey,
    lastSyncedStoryClockMinutes: curStamp.clockMinutes,
    ...(currentLocation ? { lastSyncedStoryLocation: currentLocation } : {}),
    stateRevision: (phone.stateRevision || 0) + 1,
  };

  const clockYtReplySync = syncAllTrendingYoutubeCommentsFromStory(state, nextPhone);
  if (clockYtReplySync.syncedRepliesCount > 0) {
    nextPhone = {
      ...nextPhone,
      ...(clockYtReplySync.trendingVideos
        ? { trendingVideos: clockYtReplySync.trendingVideos }
        : {}),
      ...(clockYtReplySync.youtubeMcCommentsByVideoKey
        ? { youtubeMcCommentsByVideoKey: clockYtReplySync.youtubeMcCommentsByVideoKey }
        : {}),
    };
  }

  if (hasPendingThreadsOnClock || dayRolledOver) {
    const threadsRes = processPendingRapidLikesIntoThreads(
      state,
      nextPhone,
      'clock_advance',
    );
    if (threadsRes.spawnedPosts.length > 0) {
      nextPhone = threadsRes.nextPhone;
    }
  }

  if ((nextPhone.threadsPosts || []).length < 5) {
    const seededThreads = ensureStarterThreadsFeed(state, nextPhone);
    if (seededThreads.changed) {
      nextPhone = {
        ...nextPhone,
        threadsPosts: seededThreads.posts,
      };
    }
  }

  // Advance active Beefs & passive genre/beef-boosted streaming momentum as time flows (including NPC cutscenes!)
  if (shouldTickStreamsAndBeef) {
    const beefTick = advanceShowbizBeefsByStoryClock(
      state,
      nextPhone,
      Math.max(30, elapsedMinutes),
      dayRolledOver,
    );
    if (beefTick.changed) {
      nextPhone = beefTick.nextPhone;
    }

    const activeBeefMeta = computeActiveBeefFameMultiplier(nextPhone);
    const hoursElapsed = Math.min(24, Math.max(0.5, elapsedMinutes / 60));
    if ((nextPhone.musicReleases || []).length > 0) {
      let totalNewStreams = 0;
      const updatedReleases = (nextPhone.musicReleases || []).map((rel, idx) => {
        if (idx > 4) return rel;
        const genreProf = resolveMusicGenreProfile(rel.genre);
        const dailyBase = Math.max(
          1_200,
          rel.spotifyDailyStreams || Math.round((rel.spotifyStreams || 8_000) * 0.08),
        );
        const addStreams = Math.max(
          50,
          Math.round(
            (dailyBase / 24) *
              hoursElapsed *
              genreProf.viralAffinity *
              activeBeefMeta.multiplier *
              (idx === 0 ? 1 : 0.45),
          ),
        );
        totalNewStreams += addStreams;
        return {
          ...rel,
          spotifyStreams: (rel.spotifyStreams || 0) + addStreams,
          viewsCount: (rel.viewsCount || 0) + Math.round(addStreams * 0.48),
          likesCount: (rel.likesCount || 0) + Math.round(addStreams * 0.045),
        };
      });
      nextPhone = {
        ...nextPhone,
        musicReleases: updatedReleases,
        ...(nextPhone.creatorStats && totalNewStreams > 0
          ? {
              creatorStats: {
                ...nextPhone.creatorStats,
                spotifyMonthlyListeners:
                  (nextPhone.creatorStats.spotifyMonthlyListeners || 0) +
                  Math.round(totalNewStreams * 0.16),
                instaFollowers:
                  (nextPhone.creatorStats.instaFollowers || 0) +
                  Math.round(totalNewStreams * 0.018 * activeBeefMeta.multiplier),
              },
            }
          : {}),
      };
    }
  }

  // Detect & ingest NPC DM messages or comments ONLY when explicitly triggered by a completed story turn
  let newNotifications: ShowbizPhoneNotificationItem[] = [];
  if (allowNpcActivity && npcActivityPreview.changed) {
    const ingested = detectAndIngestStoryNpcPhoneActivity(
      state,
      nextPhone,
      latestTurn,
    );
    if (ingested.changed) {
      nextPhone = ingested.nextPhone;
      newNotifications = ingested.newNotifications;
    }
  }

  // Đồng bộ Threads thế giới, YouTube Streamer Reaction, Doanh thu hàng ngày, X & Reddit theo ngày & mạch truyện
  const threadsWorldSync = processPendingRapidLikesIntoThreads(
    state,
    nextPhone,
    dayRolledOver || hasPendingThreadsOnClock ? 'clock_advance' : 'reload',
  );
  if (threadsWorldSync.spawnedPosts.length > 0) {
    nextPhone = threadsWorldSync.nextPhone;
  } else if (nextPhone.lastThreadsScannedDayKey !== curStamp.dayKey) {
    nextPhone = {
      ...nextPhone,
      lastThreadsScannedDayKey: curStamp.dayKey,
    };
  }

  const rxSync = ensureAndRefreshYoutubeReactions(state, nextPhone);
  if (rxSync.changed || nextPhone.lastYoutubeReactionsDayKey !== curStamp.dayKey) {
    nextPhone = {
      ...nextPhone,
      youtubeReactionVideos: rxSync.videos,
      lastYoutubeReactionsUpdatedAt: Date.now(),
      lastYoutubeReactionsDayKey: curStamp.dayKey,
    };
  }

  if (dayRolledOver || nextPhone.lastDailyRevenueDayKey !== curStamp.dayKey) {
    const revSync = syncDailyMusicRevenueReport(state, nextPhone, {
      creditToBank: false,
      forceRecalc: false,
    });
    nextPhone = revSync.nextPhone;
  }

  const xSync = buildSeedOrScanXPosts(state, nextPhone);
  if (xSync.changed || nextPhone.xLastUpdatedDayKey !== curStamp.dayKey) {
    nextPhone = {
      ...nextPhone,
      xPosts: xSync.posts,
      xLastUpdatedDayKey: curStamp.dayKey,
    };
  }

  const rdSync = buildSeedOrScanRedditPosts(state, nextPhone);
  if (rdSync.changed || nextPhone.redditLastUpdatedDayKey !== curStamp.dayKey) {
    nextPhone = {
      ...nextPhone,
      redditPosts: rdSync.posts,
      redditLastUpdatedDayKey: curStamp.dayKey,
    };
  }

  // Ghi nhận nhật ký Kiểm tra cập nhật hàng ngày cho mốc ngày hiện tại
  const dailyUpdateSnap = evaluateDailySystemUpdateSnapshot(state, nextPhone);
  nextPhone = {
    ...nextPhone,
    dailyUpdateLogs: recordDailyUpdateLog(nextPhone, dailyUpdateSnap),
  };

  return {
    nextPhone,
    changed: true,
    dayRolledOver,
    addedNewsCount,
    addedPostsCount,
    newNotifications,
  };
}

/**
 * Chạy kiểm tra & đồng bộ đầy đủ toàn bộ 10 mục cập nhật hàng ngày từ mục Cài đặt Điện thoại.
 * Lưu bền vững trạng thái cập nhật theo từng ngày trong `dailyUpdateLogs`.
 */
export function runCompleteDailySystemUpdate(
  state: ArkState,
  phone: ShowbizPhoneState,
  options?: { forceAll?: boolean },
): {
  nextPhone: ShowbizPhoneState;
  log: ShowbizDailySystemUpdateLog;
  updatedLabels: string[];
  summary: string;
} {
  const stamp = getStoryClockStamp(state.memory?.storyClock);
  const now = Date.now();
  const forceAll = Boolean(options?.forceAll);
  const updatedLabels: string[] = [];

  let working: ShowbizPhoneState = { ...phone };

  // 1. Đời tư & Hẹn hò Sao
  if (forceAll || working.lastCelebrityRelationshipDayKey !== stamp.dayKey || (working.celebrityRelationships || []).length === 0) {
    const celebRes = syncCelebrityRelationshipsWithWorld(state, working, {
      forceNewUpdate: forceAll,
      publishGossipPost: false,
    });
    working = celebRes.nextPhone;
    updatedLabels.push('Đời tư & Hẹn hò Sao');
  }

  // 2. BXH & Billboard Ngày + Kinh tế/Dự án/Beef
  const baseEcon = ensureShowbizEconomyState(state, working);
  const bbRes = syncBillboardDailyByStoryCycle(state, working, {
    forceCycle: forceAll || !baseEcon.billboardDaily?.length,
  });
  let nextEcon = bbRes.economy;
  const ventRes = advanceShowbizVenturesByStoryClock(
    state,
    working,
    nextEcon,
    stamp.dayKey,
    stamp.dateLabel,
  );
  nextEcon = ventRes.nextEconomy;
  const flsRes = advanceFlagshipBranchesByStoryClock(nextEcon, stamp.dayKey);
  nextEcon = flsRes.nextEconomy;
  working = {
    ...working,
    economy: nextEcon,
    lastSyncedStoryDayKey: stamp.dayKey,
    lastSyncedStoryClockMinutes: stamp.clockMinutes,
    lastSyncedAt: now,
  };
  if (bbRes.updated || forceAll) {
    updatedLabels.push('BXH & Billboard Ngày');
  }
  const beefTick = advanceShowbizBeefsByStoryClock(state, working, 60, false);
  if (beefTick.changed) {
    working = beefTick.nextPhone;
  }

  // 3. Threads Toàn cầu (không chỉ đợi Wavy)
  const seededTh = ensureStarterThreadsFeed(state, working);
  if (seededTh.changed) {
    working = { ...working, threadsPosts: seededTh.posts };
  }
  if (forceAll || working.lastThreadsScannedDayKey !== stamp.dayKey) {
    const thRes = processPendingRapidLikesIntoThreads(
      state,
      working,
      forceAll ? 'manual' : 'clock_advance',
    );
    working = {
      ...thRes.nextPhone,
      lastThreadsScannedDayKey: stamp.dayKey,
    };
    updatedLabels.push('Threads Toàn cầu');
  }

  // 4. YouTube & Streamer Reaction
  if (forceAll || working.lastYoutubeReactionsDayKey !== stamp.dayKey || (working.youtubeReactionVideos || []).length === 0) {
    const rxRes = ensureAndRefreshYoutubeReactions(state, working, {
      forceRefresh: forceAll,
    });
    working = {
      ...working,
      youtubeReactionVideos: rxRes.videos,
      lastYoutubeReactionsUpdatedAt: now,
      lastYoutubeReactionsDayKey: stamp.dayKey,
    };
    updatedLabels.push('YouTube Reaction');
  }

  // 5. Doanh thu Phân phối nhạc hàng ngày (không tự double-credit, người chơi có thể bấm Chốt vào Bank trong Distro)
  if (forceAll || working.lastDailyRevenueDayKey !== stamp.dayKey) {
    const revRes = syncDailyMusicRevenueReport(state, working, {
      creditToBank: false,
      forceRecalc: forceAll,
    });
    working = revRes.nextPhone;
    updatedLabels.push('Doanh thu hàng ngày');
  }

  // 6. Mạng xã hội X
  if (forceAll || working.xLastUpdatedDayKey !== stamp.dayKey || (working.xPosts || []).length === 0) {
    const xRes = buildSeedOrScanXPosts(state, working, { forceScan: forceAll });
    working = {
      ...working,
      xPosts: xRes.posts,
      xLastUpdatedDayKey: stamp.dayKey,
      xScanNonce: (working.xScanNonce || 0) + (forceAll ? 1 : 0),
    };
    updatedLabels.push('Mạng xã hội X');
  }

  // 7. Cộng đồng Reddit
  if (forceAll || working.redditLastUpdatedDayKey !== stamp.dayKey || (working.redditPosts || []).length === 0) {
    const rdRes = buildSeedOrScanRedditPosts(state, working, { forceScan: forceAll });
    working = {
      ...working,
      redditPosts: rdRes.posts,
      redditLastUpdatedDayKey: stamp.dayKey,
      redditScanNonce: (working.redditScanNonce || 0) + (forceAll ? 1 : 0),
    };
    updatedLabels.push('Cộng đồng Reddit');
  }

  // 8 & 9. Đảm bảo có điểm tin báo chí & bài MXH cho mốc ngày hiện tại nếu rỗng
  const region = resolveShowbizRegion(state, working);
  const regionMeta = getShowbizRegionMeta(region);
  const primaryOutlet = regionMeta.mediaOutlets[0] || 'Showbiz Daily';
  const dailyNewsId = `sb_news_daily_${stamp.dayKey}`;
  if (!(working.newsArticles || []).some((a) => a.storyDayKey === stamp.dayKey)) {
    const dailyNews: ShowbizNewsArticle = {
      id: dailyNewsId,
      headline: `Bản tin Showbiz ${stamp.dateStr}: Nhịp cập nhật toàn cầu tại ${regionMeta.shortLabel}`,
      subheadline: `BXH âm nhạc, diễn đàn Threads/X/Reddit và giới truyền thông đồng loạt cập nhật loạt chuyển động mới trong ngày.`,
      category: 'industry',
      sourceOutlet: primaryOutlet,
      authorByline: 'Ban Thời sự Giải trí',
      publishedLabel: stamp.dateLabel,
      readMinutes: 2,
      bodyParagraphs: [
        `Tính đến ${stamp.dateLabel}, toàn bộ hệ sinh thái giải trí tại ${regionMeta.shortLabel} ghi nhận sức nóng mới từ cả các nghệ sĩ top đầu quốc tế lẫn làn sóng thảo luận sôi nổi trên Threads, X và Reddit.`,
      ],
      relatedCharacters: [],
      viewsCount: 28_500,
      isBreaking: false,
      createdAt: now,
      storyClockMinutes: stamp.clockMinutes,
      storyDateLabel: stamp.dateLabel,
      storyDayKey: stamp.dayKey,
    };
    working = {
      ...working,
      newsArticles: [dailyNews, ...(working.newsArticles || [])].slice(0, 60),
      lastNewsUpdatedAt: now,
    };
    updatedLabels.push('Báo chí Showbiz');
  }

  if ((working.posts || []).length === 0) {
    const dailyPost: ShowbizPhonePost = {
      id: `sb_post_daily_${stamp.dayKey}`,
      authorId: `media_daily_${region}`,
      authorName: primaryOutlet,
      authorHandle: `@${primaryOutlet.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'showbizdaily'}`,
      authorRole: `Trang tin ${regionMeta.shortLabel}`,
      authorType: 'media',
      verified: true,
      isMc: false,
      content: `📰 Điểm tin ${stamp.dateStr}: Toàn bộ BXH, Threads, X, Reddit và bảng doanh thu ngày đã lên sóng. Bạn đang theo dõi nghệ sĩ nào hôm nay?`,
      hashtags: ['ShowbizDaily', 'DailyUpdate'],
      likes: 4_800,
      likedByMc: false,
      shares: 310,
      comments: [],
      createdAt: now,
      storyClockMinutes: stamp.clockMinutes,
      storyDateLabel: stamp.dateLabel,
      storyDayKey: stamp.dayKey,
    };
    working = {
      ...working,
      posts: [dailyPost],
    };
  }

  const log = evaluateDailySystemUpdateSnapshot(state, working);
  const nextPhone: ShowbizPhoneState = {
    ...working,
    dailyUpdateLogs: recordDailyUpdateLog(working, log),
    stateRevision: (phone.stateRevision || 0) + 1,
  };

  const summary =
    updatedLabels.length > 0
      ? `Đã cập nhật ${log.completedCount}/${log.totalCount} mục ngày ${stamp.dateStr}: ${updatedLabels.join(', ')}.`
      : `Toàn bộ ${log.completedCount}/${log.totalCount} mục ngày ${stamp.dateStr} đã ở trạng thái mới nhất.`;

  return { nextPhone, log, updatedLabels, summary };
}

// ============================================================================
// FIX ASSISTANT SNAPSHOT & UNDO UTILITIES (ROOT ARKSTATE + SHOWBIZ PHONE)
// ============================================================================

export interface RootStateUndoPatch {
  player?: ArkState['player'];
  world?: ArkState['world'];
  memory?: Pick<
    ArkState['memory'],
    'characterStates' | 'entries' | 'rollingSummary' | 'storyClock'
  >;
}

export function createAssistantUndoSnapshot(
  phone: ShowbizPhoneState,
  label: string,
  diffs: string[],
  rootState?: ArkState,
): ShowbizAssistantUndoSnapshot {
  const now = Date.now();
  // Loại bỏ snapshot cũ & chat history để tránh đệ quy phình dung lượng
  const {
    assistantUndoSnapshot: _omitSnap,
    assistantChatHistory: _omitChat,
    ...restPhone
  } = phone;

  let snapshotJson = '{}';
  try {
    snapshotJson = JSON.stringify(restPhone);
    // Nếu ảnh base64 quá nặng (>1.2MB), lược bỏ trường ảnh phụ khi tạo snapshot nhưng giữ nguyên toàn bộ số liệu/state
    if (snapshotJson.length > 1_200_000) {
      const compactClone = {
        ...restPhone,
        artistAvatarUrls: undefined,
        customMcAvatarData: undefined,
        artistProfilePosts: undefined,
      };
      snapshotJson = JSON.stringify(compactClone);
    }
  } catch {
    snapshotJson = '{}';
  }

  let rootStateSnapshotJson: string | undefined;
  if (rootState) {
    try {
      const rootPatch: RootStateUndoPatch = {
        player: rootState.player,
        world: rootState.world,
        memory: {
          characterStates: rootState.memory?.characterStates || [],
          entries: rootState.memory?.entries || [],
          rollingSummary: rootState.memory?.rollingSummary,
          storyClock: rootState.memory?.storyClock,
        },
      };
      const serializedRoot = JSON.stringify(rootPatch);
      if (serializedRoot.length <= 550_000) {
        rootStateSnapshotJson = serializedRoot;
      }
    } catch {
      rootStateSnapshotJson = undefined;
    }
  }

  return {
    id: `undo_${now}_${Math.random().toString(36).slice(2, 6)}`,
    createdAt: now,
    label: label.trim().slice(0, 120) || 'Can thiệp trực tiếp của Trợ lý',
    diffs: diffs.slice(0, 24),
    snapshotJson,
    ...(rootStateSnapshotJson ? { rootStateSnapshotJson } : {}),
  };
}

export function restoreAssistantUndoSnapshot(
  currentPhone: ShowbizPhoneState,
):
  | {
      ok: true;
      restoredPhone: ShowbizPhoneState;
      restoredRootPatch?: RootStateUndoPatch;
      snapshotLabel: string;
      restoredDiffs: string[];
    }
  | { ok: false; error: string } {
  const snap = currentPhone.assistantUndoSnapshot;
  if (!snap || !snap.snapshotJson) {
    return {
      ok: false,
      error: 'Hiện chưa có bản sao lưu (snapshot) nào trước lần sửa của Trợ lý để hoàn tác.',
    };
  }
  try {
    const parsed = JSON.parse(snap.snapshotJson) as Partial<ShowbizPhoneState>;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Dữ liệu snapshot không hợp lệ.' };
    }
    let restoredRootPatch: RootStateUndoPatch | undefined;
    if (snap.rootStateSnapshotJson) {
      try {
        const parsedRoot = JSON.parse(snap.rootStateSnapshotJson) as RootStateUndoPatch;
        if (parsedRoot && typeof parsedRoot === 'object') {
          restoredRootPatch = parsedRoot;
        }
      } catch {
        restoredRootPatch = undefined;
      }
    }
    const restoredPhone: ShowbizPhoneState = {
      ...currentPhone,
      ...parsed,
      // Giữ lại lịch sử chat trợ lý hiện tại & ảnh avatar nếu snapshot đã nén gọn
      assistantChatHistory: currentPhone.assistantChatHistory,
      artistAvatarUrls: parsed.artistAvatarUrls ?? currentPhone.artistAvatarUrls,
      customMcAvatarData: parsed.customMcAvatarData ?? currentPhone.customMcAvatarData,
      artistProfilePosts: parsed.artistProfilePosts ?? currentPhone.artistProfilePosts,
      // Xóa snapshot sau khi đã hoàn tác xong
      assistantUndoSnapshot: undefined,
    };
    return {
      ok: true,
      restoredPhone,
      ...(restoredRootPatch ? { restoredRootPatch } : {}),
      snapshotLabel: snap.label,
      restoredDiffs: snap.diffs || [],
    };
  } catch {
    return { ok: false, error: 'Không thể giải mã snapshot để hoàn tác.' };
  }
}

// ============================================================================
// CHART / RELEASE SHARE TO PERSONAL SOCIAL PROFILE (SYNCED 2-WAY STORY <-> PHONE)
// ============================================================================

export interface ChartShareSocialPayload {
  title: string;
  artist: string;
  featuringArtist?: string;
  boardLabel: string;
  rank: number;
  peakRank?: number;
  streamsLabel: string;
  caption?: string;
  coverImage?: string;
  coverThumbData?: string;
  isMcTrack?: boolean;
}

export function createChartShareSocialPost(
  state: ArkState,
  phone: ShowbizPhoneState,
  payload: ChartShareSocialPayload,
): {
  nextPhone: ShowbizPhoneState;
  post: ShowbizPhonePost;
  eventSummary: string;
} {
  const now = Date.now();
  const mc = getShowbizMcProfile(state);
  const mcName = (phone.customDisplayName || mc.name || mc.realName || 'Main').trim();
  const mcHandle = (phone.customHandle || mc.handle || '@artist').trim();
  const clockStamp = getStoryClockStamp(state.memory?.storyClock);
  const featStr = payload.featuringArtist?.trim()
    ? ` (ft. ${payload.featuringArtist.trim()})`
    : '';
  const cleanCaption = (payload.caption || '').trim();
  const defaultThought = payload.isMcTrack
    ? `Cảm ơn mọi người đã đưa "${payload.title}"${featStr} lên hạng #${payload.rank} ${payload.boardLabel} (${payload.streamsLabel})! 🎶🔥`
    : `Đang nghe "${payload.title}"${featStr} — ${payload.artist} (#${payload.rank} ${payload.boardLabel} · ${payload.streamsLabel}) 🎧✨`;

  const chartCardFooter = `🏆 ${payload.boardLabel} #${payload.rank}${payload.peakRank ? ` (Peak #${payload.peakRank})` : ''} · ${payload.title}${featStr} — ${payload.artist} · ${payload.streamsLabel}`;
  const content = cleanCaption
    ? `${cleanCaption}\n\n${chartCardFooter}`
    : `${defaultThought}\n\n${chartCardFooter}`;

  const coverImg = payload.coverImage?.trim() || payload.coverThumbData?.trim() || undefined;
  const thumbImg = payload.coverThumbData?.trim() || (coverImg && coverImg.length <= 26_000 ? coverImg : undefined);

  const post: ShowbizPhonePost = {
    id: `sb_share_chart_${now}_${Math.random().toString(36).slice(2, 6)}`,
    authorId: 'mc',
    authorName: mcName,
    authorHandle: mcHandle,
    authorRole: 'Nghệ sĩ',
    authorType: 'celebrity',
    verified: true,
    isMc: true,
    content,
    ...(coverImg ? { imageData: coverImg } : {}),
    ...(thumbImg ? { coverThumbData: thumbImg } : {}),
    imageCaption: `${payload.boardLabel} #${payload.rank} · "${payload.title}"${featStr} (${payload.streamsLabel})`,
    hashtags: [
      payload.boardLabel.replace(/[^a-zA-Z0-9]+/g, '') || 'MusicChart',
      payload.title.replace(/[^a-zA-Z0-9]+/g, '').slice(0, 22) || 'NowPlaying',
      'Showbiz',
    ],
    likes: payload.isMcTrack ? 1_240 : 420,
    likedByMc: true,
    shares: payload.isMcTrack ? 185 : 36,
    comments: [],
    createdAt: now,
    ...(clockStamp
      ? {
          storyClockMinutes: clockStamp.clockMinutes,
          storyDateLabel: clockStamp.dateLabel,
          storyDayKey: clockStamp.dayKey,
        }
      : {}),
  };

  const eventSummary = `${mcName} vừa chia sẻ thành tích BXH ${payload.boardLabel} #${payload.rank} của "${payload.title}"${featStr} (${payload.streamsLabel}) lên trang cá nhân MXH${cleanCaption ? ` kèm chia sẻ: "${cleanCaption.slice(0, 90)}"` : ''}.`;
  const nextEvent: ShowbizPhoneToStoryEvent = {
    id: `p2s_share_${now}_${Math.random().toString(36).slice(2, 5)}`,
    kind: 'social',
    summary: eventSummary,
    ...(clockStamp
      ? {
          storyDateLabel: clockStamp.dateLabel,
          storyClockMinutes: clockStamp.clockMinutes,
        }
      : {}),
    createdAt: now,
  };

  const nextPhone: ShowbizPhoneState = {
    ...phone,
    posts: [post, ...(phone.posts || [])].slice(0, 90),
    recentPhoneToStoryEvents: [
      nextEvent,
      ...(phone.recentPhoneToStoryEvents || []),
    ].slice(0, 18),
    stateRevision: (phone.stateRevision || 0) + 1,
  };

  return { nextPhone, post, eventSummary };
}

// ============================================================================
// CELEBRITY / TOP ARTIST RELATIONSHIP, DATING, RUMOR & MARRIAGE ENGINE (MXH)
// ============================================================================

export interface CelebrityRelationshipStatusMeta {
  status: ShowbizCelebrityRelationshipStatus;
  shortLabel: string;
  fullLabel: string;
  badgeClass: string;
  compactTag: string;
}

export function getCelebrityRelationshipStatusMeta(
  status: ShowbizCelebrityRelationshipStatus,
): CelebrityRelationshipStatusMeta {
  switch (status) {
    case 'public_dating':
      return {
        status,
        shortLabel: 'Hẹn hò công khai',
        fullLabel: 'Đang hẹn hò công khai',
        badgeClass:
          'bg-rose-500/20 text-rose-100 ring-1 ring-inset ring-rose-400/40',
        compactTag: '♥ Hẹn hò',
      };
    case 'rumored_dating':
      return {
        status,
        shortLabel: 'Tin đồn / Lộ hint',
        fullLabel: 'Tin đồn hẹn hò / lộ hint',
        badgeClass:
          'bg-amber-500/20 text-amber-100 ring-1 ring-inset ring-amber-400/40',
        compactTag: 'Tin đồn',
      };
    case 'married_engaged':
      return {
        status,
        shortLabel: 'Kết hôn / Đính hôn',
        fullLabel: 'Đã kết hôn / Vợ chồng',
        badgeClass:
          'bg-emerald-500/20 text-emerald-100 ring-1 ring-inset ring-emerald-400/40',
        compactTag: 'Kết hôn',
      };
    default:
      return {
        status: 'single_private',
        shortLabel: 'Độc thân / Giữ kín',
        fullLabel: 'Độc thân / Giữ kín đời tư',
        badgeClass:
          'bg-slate-500/20 text-slate-200 ring-1 ring-inset ring-slate-400/35',
        compactTag: 'Độc thân',
      };
  }
}

interface SeedCelebrityRelationshipTemplate {
  artistName: string;
  artistHandle: string;
  artistRole: string;
  partnerName?: string;
  partnerRole?: string;
  status: ShowbizCelebrityRelationshipStatus;
  statusLabel: string;
  headline: string;
  detail: string;
  regions: Array<ShowbizRegionId | 'all'>;
}

const SEED_CELEBRITY_RELATIONSHIPS: SeedCelebrityRelationshipTemplate[] = [
  {
    artistName: 'Taylor Swift',
    artistHandle: '@taylorswift',
    artistRole: 'Siêu sao Pop toàn cầu',
    partnerName: 'Travis Kelce',
    partnerRole: 'Ngôi sao NFL',
    status: 'public_dating',
    statusLabel: 'Đang hẹn hò công khai',
    headline: 'Taylor Swift & Travis Kelce sánh đôi sau hậu trường đêm diễn',
    detail:
      'Cả hai tiếp tục xuất hiện công khai đầy tình cảm sau lịch trình dày đặc, được người hâm mộ và truyền thông quốc tế gọi là cặp đôi quyền lực bậc nhất showbiz.',
    regions: ['us_west_global', 'global_international', 'uk_europe', 'all'],
  },
  {
    artistName: 'Beyoncé',
    artistHandle: '@beyonce',
    artistRole: 'Biểu tượng Pop / R&B',
    partnerName: 'Jay-Z',
    partnerRole: 'Rapper & Tỷ phú âm nhạc',
    status: 'married_engaged',
    statusLabel: 'Đã kết hôn / Vợ chồng',
    headline: 'Vợ chồng Beyoncé & Jay-Z giữ vững đế chế hôn nhân bền chặt',
    detail:
      'Cặp vợ chồng quyền lực vừa cùng xuất hiện tại buổi tiệc riêng của giới sản xuất âm nhạc và dành lời ủng hộ cho các dự án album mới.',
    regions: ['us_west_global', 'global_international', 'uk_europe', 'all'],
  },
  {
    artistName: 'Justin Bieber',
    artistHandle: '@justinbieber',
    artistRole: 'Siêu sao Pop / R&B',
    partnerName: 'Hailey Bieber',
    partnerRole: 'Người mẫu & Doanh nhân Rhode',
    status: 'married_engaged',
    statusLabel: 'Đã kết hôn / Vợ chồng',
    headline: 'Justin & Hailey Bieber chia sẻ khoảnh khắc đời thường gia đình nhỏ',
    detail:
      'Bất chấp những đồn đoán từ paparazzi, vợ chồng nhà Bieber vẫn thường xuyên đi ăn tối riêng tư tại Los Angeles và đăng ảnh kỷ niệm hạnh phúc.',
    regions: ['us_west_global', 'global_international', 'all'],
  },
  {
    artistName: 'Rihanna',
    artistHandle: '@badgalriri',
    artistRole: 'Ca sĩ & Biểu tượng thời trang',
    partnerName: 'A$AP Rocky',
    partnerRole: 'Rapper & Biểu tượng Streetwear',
    status: 'public_dating',
    statusLabel: 'Đang hẹn hò công khai · Gia đình nhỏ',
    headline: 'Rihanna & A$AP Rocky gây sốt thảm đỏ với gu thời trang đôi',
    detail:
      'Cặp đôi tiếp tục chứng minh độ ăn ý cả trong đời sống gia đình lẫn các chiến dịch thời trang cao cấp tại Paris và New York.',
    regions: ['us_west_global', 'global_international', 'uk_europe', 'all'],
  },
  {
    artistName: 'Zendaya',
    artistHandle: '@zendaya',
    artistRole: 'Diễn viên & Biểu tượng thời trang',
    partnerName: 'Tom Holland',
    partnerRole: 'Diễn viên Hollywood',
    status: 'married_engaged',
    statusLabel: 'Đã đính hôn / Công khai gắn bó',
    headline: 'Zendaya & Tom Holland được khen hết lời vì cách yêu kín đáo mà bền vững',
    detail:
      'Dù hạn chế chia sẻ đời tư trên mạng xã hội, cặp đôi vẫn luôn đồng hành ủng hộ nhau tại các buổi công chiếu phim và sự kiện lớn.',
    regions: ['us_west_global', 'uk_europe', 'global_international'],
  },
  {
    artistName: 'Sabrina Carpenter',
    artistHandle: '@sabrinacarpenter',
    artistRole: 'Ca sĩ Pop Top Billboard',
    partnerName: 'Một đạo diễn / diễn viên trẻ Hollywood',
    status: 'rumored_dating',
    statusLabel: 'Tin đồn hẹn hò / Lộ hint',
    headline: 'Netizen soi hàng loạt hint Sabrina Carpenter đi ăn tối muộn tại Tây Hollywood',
    detail:
      'Ống kính paparazzi bắt gặp hai nhân vật rời cùng một nhà hàng cách nhau 10 phút; phía đại diện chưa lên tiếng xác nhận khiến cộng đồng MXH bàn tán sôi nổi.',
    regions: ['us_west_global', 'global_international', 'uk_europe'],
  },
  {
    artistName: 'The Weeknd',
    artistHandle: '@theweeknd',
    artistRole: 'Siêu sao R&B / Pop',
    status: 'single_private',
    statusLabel: 'Độc thân / Giữ kín đời tư',
    headline: 'The Weeknd tập trung toàn lực cho dự án âm nhạc, giữ kín chuyện tình cảm',
    detail:
      'Nam ca sĩ gần như không xuất hiện tin đồn hẹn hò mới trong thời gian qua, dồn lịch trình cho phòng thu và chuỗi sân khấu lớn.',
    regions: ['us_west_global', 'global_international', 'uk_europe'],
  },
  {
    artistName: 'IU',
    artistHandle: '@dlwlrma',
    artistRole: 'Nữ hoàng nhạc số K-Pop & Diễn viên',
    partnerName: 'Lee Jong-suk',
    partnerRole: 'Diễn viên hạng A Hàn Quốc',
    status: 'public_dating',
    statusLabel: 'Đang hẹn hò công khai',
    headline: 'IU & Lee Jong-suk vẫn âm thầm ủng hộ lịch trình concert và phim ảnh của nhau',
    detail:
      'Cặp đôi nổi tiếng xứ Hàn giữ phong cách yêu tinh tế, ít phô trương nhưng luôn nhận được lời chúc phúc nồng nhiệt từ người hâm mộ.',
    regions: ['kpop_korea', 'global_international', 'all'],
  },
  {
    artistName: 'Taeyang',
    artistHandle: '@__youngbae__',
    artistRole: 'Nghệ sĩ K-Pop / Vocalist huyền thoại',
    partnerName: 'Min Hyo-rin',
    partnerRole: 'Diễn viên Hàn Quốc',
    status: 'married_engaged',
    statusLabel: 'Đã kết hôn / Vợ chồng',
    headline: 'Vợ chồng Taeyang & Min Hyo-rin được nhắc tên là hình mẫu hôn nhân K-Pop',
    detail:
      'Nam ca sĩ thường xuyên nhắc đến vợ và gia đình với sự trân trọng trong các buổi phỏng vấn âm nhạc gần đây.',
    regions: ['kpop_korea', 'global_international'],
  },
  {
    artistName: 'Jennie',
    artistHandle: '@jennierubyjane',
    artistRole: 'Nghệ sĩ Solo & Biểu tượng thời trang',
    partnerName: 'Một nghệ sĩ / nhà sản xuất quốc tế',
    status: 'rumored_dating',
    statusLabel: 'Tin đồn hẹn hò / Giữ kín đời tư',
    headline: 'MXH K-Pop rộ suy đoán sau loạt ảnh check-in trùng địa điểm tại Seoul & Paris',
    detail:
      'Cộng đồng mạng soi ra phụ kiện tương đồng và góc chụp giống nhau; phía công ty giữ nguyên lập trường tôn trọng đời sống riêng tư của nghệ sĩ.',
    regions: ['kpop_korea', 'global_international', 'us_west_global', 'all'],
  },
  {
    artistName: 'G-Dragon',
    artistHandle: '@xxxibgdrgn',
    artistRole: 'Biểu tượng K-Pop & Thời trang',
    status: 'rumored_dating',
    statusLabel: 'Tin đồn / Bắt gặp cùng hội bạn VIP',
    headline: 'G-Dragon gây chú ý khi xuất hiện tại tiệc kín nghệ thuật cùng gương mặt lạ',
    detail:
      'Chỉ một khoảnh khắc mờ hậu trường cũng đủ khiến từ khóa đời tư của nam nghệ sĩ leo thẳng top tìm kiếm Hàn Quốc trong vài giờ.',
    regions: ['kpop_korea', 'global_international'],
  },
  {
    artistName: 'Karina',
    artistHandle: '@katarinabluu',
    artistRole: 'Idol Gen 4 hàng đầu',
    status: 'single_private',
    statusLabel: 'Độc thân / Tập trung sự nghiệp',
    headline: 'Karina kín lịch comeback & quảng cáo, khẳng định ưu tiên âm nhạc',
    detail:
      'Nữ idol nhận được nhiều thiện cảm nhờ thái độ làm việc chuyên nghiệp và giữ khoảng cách an toàn trước mọi tin đồn bên lề.',
    regions: ['kpop_korea'],
  },
  {
    artistName: 'Kim Kardashian',
    artistHandle: '@kimkardashian',
    artistRole: 'Tỷ phú SKIMS & Biểu tượng truyền thông LA',
    partnerName: 'Một doanh nhân công nghệ / ngôi sao thể thao bí ẩn',
    partnerRole: 'Giới thượng lưu Beverly Hills',
    status: 'rumored_dating',
    statusLabel: 'Tin đồn hẹn hò / Bữa tối kín LA',
    headline: 'Kim Kardashian bị bắt gặp rời nhà hàng riêng tại Beverly Hills lúc nửa đêm',
    detail:
      'Ống kính TMZ ghi lại đoàn xe hộ tống của Kim Kardashian rời tiệc tối kín cùng nhân vật lạ mặt; truyền thông Mỹ lập tức dậy sóng đồn đoán về mối quan hệ mới hậu ly hôn.',
    regions: ['us_west_global', 'global_international', 'uk_europe', 'all'],
  },
  {
    artistName: 'Kylie Jenner',
    artistHandle: '@kyliejenner',
    artistRole: 'Founder Kylie Cosmetics & Biểu tượng MXH',
    partnerName: 'Timothée Chalamet',
    partnerRole: 'Nam diễn viên Hollywood hạng A',
    status: 'public_dating',
    statusLabel: 'Đang hẹn hò công khai',
    headline: 'Kylie Jenner & Timothée Chalamet gây bão khi ngồi sát nhau tại sự kiện lớn',
    detail:
      'Dù giữ kín chi tiết trên trang cá nhân, những khung hình thân mật tại lễ trao giải và các chuyến bay riêng bằng chuyên cơ giữa LA và Paris vẫn khiến MXH toàn cầu bàn tán không ngớt.',
    regions: ['us_west_global', 'global_international', 'uk_europe', 'all'],
  },
  {
    artistName: 'Kendall Jenner',
    artistHandle: '@kendalljenner',
    artistRole: 'Siêu mẫu Quốc tế & Founder 818 Tequila',
    partnerName: 'Bad Bunny',
    partnerRole: 'Siêu sao Latin Trap toàn cầu',
    status: 'rumored_dating',
    statusLabel: 'Tin đồn tái hợp / Xuất hiện cùng nhau',
    headline: 'Kendall Jenner & Bad Bunny lại lọt ống kính paparazzi sau tiệc đêm tại Malibu',
    detail:
      'Mối quan hệ "lúc gần lúc xa" của siêu mẫu nhà Jenner và nam ca sĩ hàng đầu Latin tiếp tục trở thành tâm điểm soi hint tại các khu nghỉ dưỡng Malibu và Aspen.',
    regions: ['us_west_global', 'global_international', 'uk_europe', 'all'],
  },
  {
    artistName: 'Drake',
    artistHandle: '@champagnepapi',
    artistRole: 'Siêu sao Rap / Hip-Hop · OVO',
    status: 'single_private',
    statusLabel: 'Độc thân / Dày đặc tin đồn tình ái',
    headline: 'Drake phủ nhận mọi ràng buộc tình cảm, khoe tiệc đêm kín tại dinh thự Beverly Hills',
    detail:
      'Nam rapper liên tục bị gắn tên với nhiều người mẫu trẻ trên MXH nhưng vẫn khẳng định đang tận hưởng cuộc sống độc thân và tập trung cho album mới.',
    regions: ['us_west_global', 'global_international', 'all'],
  },
  {
    artistName: 'Travis Scott',
    artistHandle: '@travisscott',
    artistRole: 'Rapper & Biểu tượng Sneaker · Cactus Jack',
    status: 'single_private',
    statusLabel: 'Độc thân / Dồn sức cho Tour & Sneaker',
    headline: 'Travis Scott giữ im lặng chuyện tình cảm, liên tục nhá hàng collab giày mới',
    detail:
      'Sau nhiều năm là tâm điểm báo chí cùng nhà Jenner, nam rapper hiện tập trung hoàn toàn vào chuỗi sân khấu stadium tour và các đợt drop sneaker giới hạn.',
    regions: ['us_west_global', 'global_international', 'all'],
  },
  {
    artistName: 'Ariana Grande',
    artistHandle: '@arianagrande',
    artistRole: 'Diva Pop / R&B & Diễn viên điện ảnh',
    partnerName: 'Ethan Slater',
    partnerRole: 'Diễn viên nhạc kịch Broadway',
    status: 'public_dating',
    statusLabel: 'Đang hẹn hò công khai',
    headline: 'Ariana Grande xuất hiện rạng rỡ bên nửa kia sau chuỗi sự kiện quảng bá phim',
    detail:
      'Bất chấp những luồng ý kiến trái chiều ban đầu từ netizen, nữ ca sĩ vẫn giữ thái độ bình thản và tập trung tối đa cho các dự án điện ảnh lẫn âm nhạc.',
    regions: ['us_west_global', 'global_international', 'uk_europe', 'all'],
  },
  {
    artistName: 'Selena Gomez',
    artistHandle: '@selenagomez',
    artistRole: 'Ca sĩ, Diễn viên & Tỷ phú Rare Beauty',
    partnerName: 'Benny Blanco',
    partnerRole: 'Siêu Producer & Nhạc sĩ Hollywood',
    status: 'married_engaged',
    statusLabel: 'Đã đính hôn / Công khai hạnh phúc',
    headline: 'Selena Gomez & Benny Blanco gây sốt với loạt khoảnh khắc đời thường ngọt ngào',
    detail:
      'Nữ nghệ sĩ thường xuyên chia sẻ ảnh đeo nhẫn và vào bếp cùng hôn phu, nhận được hàng triệu lượt thả tim chúc phúc từ cộng đồng mạng toàn cầu.',
    regions: ['us_west_global', 'global_international', 'all'],
  },
  {
    artistName: 'Dua Lipa',
    artistHandle: '@dualipa',
    artistRole: 'Ngôi sao Pop Anh Quốc',
    partnerName: 'Callum Turner',
    partnerRole: 'Nam diễn viên Anh Quốc',
    status: 'married_engaged',
    statusLabel: 'Đã đính hôn / Công khai gắn bó',
    headline: 'Dua Lipa & Callum Turner được bắt gặp tay trong tay dạo phố Paris đầy lãng mạn',
    detail:
      'Cặp đôi Anh Quốc ghi điểm tuyệt đối nhờ phong cách ăn mặc ăn ý và sự đồng hành kín đáo nhưng cực kỳ ngọt ngào giữa các chuyến lưu diễn châu Âu.',
    regions: ['uk_europe', 'us_west_global', 'global_international', 'all'],
  },
  {
    artistName: 'Olivia Rodrigo',
    artistHandle: '@oliviarodrigo',
    artistRole: 'Ca sĩ Pop-Rock Gen Z',
    partnerName: 'Louis Partridge',
    partnerRole: 'Nam diễn viên trẻ Anh Quốc',
    status: 'public_dating',
    statusLabel: 'Đang hẹn hò công khai',
    headline: 'Olivia Rodrigo & Louis Partridge ngọt ngào trên thảm đỏ liên hoan phim quốc tế',
    detail:
      'Cặp đôi Gen Z nhận về cơn mưa lời khen vì năng lượng tươi trẻ, luôn có mặt ở hàng ghế đầu cổ vũ sự nghiệp của đối phương.',
    regions: ['us_west_global', 'uk_europe', 'global_international', 'all'],
  },
  {
    artistName: 'Billie Eilish',
    artistHandle: '@billieeilish',
    artistRole: 'Ca sĩ đoạt Grammy & Oscar',
    status: 'single_private',
    statusLabel: 'Độc thân / Giữ kín đời tư tuyệt đối',
    headline: 'Billie Eilish tuyên bố đặt ranh giới rõ ràng, không chia sẻ chuyện yêu đương trên báo',
    detail:
      'Nữ ca sĩ khẳng định muốn khán giả chỉ tập trung vào âm nhạc và những chuyến lưu diễn thế giới thay vì mổ xẻ đời sống cá nhân.',
    regions: ['us_west_global', 'global_international', 'all'],
  },
  {
    artistName: 'Sydney Sweeney',
    artistHandle: '@sydney_sweeney',
    artistRole: 'Ngôi sao Điện ảnh Hollywood',
    status: 'rumored_dating',
    statusLabel: 'Tin đồn / Trở thành tâm điểm truyền thông LA',
    headline: 'Sydney Sweeney gây xôn xao khi xuất hiện một mình tại loạt tiệc hậu Oscar',
    detail:
      'Giới báo chí giải trí Hollywood đồng loạt đặt câu hỏi về tình trạng mối quan hệ hiện tại của nữ diễn viên khi cô liên tục dự tiệc cùng hội bạn sao hạng A.',
    regions: ['us_west_global', 'global_international', 'all'],
  },
  {
    artistName: 'Cristiano Ronaldo',
    artistHandle: '@cristiano',
    artistRole: 'Huyền thoại Bóng đá Toàn cầu',
    partnerName: 'Georgina Rodríguez',
    partnerRole: 'Người mẫu & Ngôi sao truyền hình',
    status: 'married_engaged',
    statusLabel: 'Gia đình gắn bó / Biểu tượng thượng lưu',
    headline: 'Cristiano Ronaldo & Georgina gây choáng với kỳ nghỉ siêu du thuyền tại Địa Trung Hải',
    detail:
      'Cặp đôi sở hữu lượng theo dõi khổng lồ nhất Instagram tiếp tục khuấy đảo MXH bằng loạt ảnh thời trang xa xỉ và cuộc sống gia đình viên mãn.',
    regions: ['global_international', 'uk_europe', 'us_west_global', 'all'],
  },
  {
    artistName: 'Lionel Messi',
    artistHandle: '@leomessi',
    artistRole: 'Huyền thoại Bóng đá Thế giới',
    partnerName: 'Antonela Roccuzzo',
    partnerRole: 'Doanh nhân & Biểu tượng thời trang',
    status: 'married_engaged',
    statusLabel: 'Đã kết hôn / Hôn nhân kiểu mẫu',
    headline: 'Vợ chồng Lionel Messi & Antonela dự tiệc VIP cùng dàn sao âm nhạc tại Miami',
    detail:
      'Mối tình thanh mai trúc mã bền chặt của nhà Messi luôn là biểu tượng đáng ngưỡng mộ bậc nhất trong giới thể thao và giải trí.',
    regions: ['global_international', 'us_west_global', 'all'],
  },
  {
    artistName: 'Lewis Hamilton',
    artistHandle: '@lewishamilton',
    artistRole: 'Nhà vô địch F1 & Biểu tượng thời trang',
    partnerName: 'Một siêu mẫu / nữ nghệ sĩ quốc tế',
    status: 'rumored_dating',
    statusLabel: 'Tin đồn hẹn hò / Bắt gặp tại Monaco & LA',
    headline: 'Lewis Hamilton lọt ống kính dùng bữa tối riêng cùng mỹ nhân showbiz sau chặng đua F1',
    detail:
      'Tay đua F1 sành điệu bậc nhất hành tinh tiếp tục giữ phong cách kín tiếng nhưng luôn là tâm điểm đồn đoán mỗi lần xuất hiện tại Met Gala và tuần lễ thời trang.',
    regions: ['uk_europe', 'us_west_global', 'global_international', 'all'],
  },
  {
    artistName: 'Lisa',
    artistHandle: '@lalalalisa_m',
    artistRole: 'Siêu sao K-Pop Toàn cầu · LLOUD',
    partnerName: 'Frédéric Arnault',
    partnerRole: 'Thiếu gia đế chế xa xỉ LVMH',
    status: 'rumored_dating',
    statusLabel: 'Tin đồn hẹn hò / Xuất hiện dày đặc tại Paris',
    headline: 'Lisa và doanh nhân nhà LVMH lại lọt khung hình đi dạo cuối tuần tại Paris',
    detail:
      'Dù đôi bên chưa từng ra thông cáo chính thức, việc liên tục đồng hành từ Paris, Monaco đến Los Angeles khiến công chúng gần như mặc định đây là cặp đôi quyền lực bậc nhất.',
    regions: ['kpop_korea', 'global_international', 'us_west_global', 'all'],
  },
  {
    artistName: 'Rosé',
    artistHandle: '@roses_are_rosie',
    artistRole: 'Ca sĩ & Nhạc sĩ Toàn cầu',
    status: 'single_private',
    statusLabel: 'Độc thân / Dồn sức cho kỷ nguyên Solo',
    headline: 'Rosé cười trừ trước tin đồn tình ái, khẳng định "người yêu lớn nhất là âm nhạc"',
    detail:
      'Nữ ca sĩ liên tục bay giữa Seoul, New York và Los Angeles để ghi âm, giữ đời sống tình cảm hoàn toàn sạch bóng thị phi.',
    regions: ['kpop_korea', 'global_international', 'us_west_global', 'all'],
  },
  {
    artistName: 'Jisoo',
    artistHandle: '@sooyaaa__',
    artistRole: 'Ca sĩ & Diễn viên · BLISSOO',
    status: 'single_private',
    statusLabel: 'Độc thân / Kín tiếng hậu chia tay',
    headline: 'Jisoo tập trung hoàn toàn cho dự án phim mới và thương hiệu riêng BLISSOO',
    detail:
      'Người đẹp nhà Dior nhận được sự ủng hộ tuyệt đối từ khán giả nhờ hình ảnh thanh lịch và lịch trình nghệ thuật bận rộn.',
    regions: ['kpop_korea', 'global_international', 'all'],
  },
  {
    artistName: 'Jungkook',
    artistHandle: '@jungkook.97',
    artistRole: 'Siêu sao Pop K-Pop · BTS',
    status: 'single_private',
    statusLabel: 'Độc thân / Tập trung sân khấu toàn cầu',
    headline: 'Jungkook thẳng thắn bác bỏ tin đồn trên livestream đêm, khẳng định chỉ có fan',
    detail:
      'Mỗi lần nam ca sĩ mở phát trực tiếp đều thu hút hàng triệu lượt xem và lập tức dập tắt mọi suy đoán vô căn cứ trên diễn đàn.',
    regions: ['kpop_korea', 'global_international', 'us_west_global', 'all'],
  },
  {
    artistName: 'Jang Wonyoung',
    artistHandle: '@for_everyoung10',
    artistRole: 'Idol Gen 4 · Center IVE & Miu Miu',
    status: 'single_private',
    statusLabel: 'Độc thân / Hình mẫu chuyên nghiệp tuyệt đối',
    headline: 'Jang Wonyoung kín lịch đại sứ toàn cầu, giữ vững nguyên tắc nói không với ồn ào đời tư',
    detail:
      'Nữ idol hàng đầu Gen 4 được truyền thông Hàn khen ngợi vì sự chuyên nghiệp đáng kinh ngạc khi liên tục phủ sóng từ Seoul đến Paris Fashion Week.',
    regions: ['kpop_korea', 'global_international', 'all'],
  },
  {
    artistName: 'Winter',
    artistHandle: '@imwinter',
    artistRole: 'Main Vocalist aespa',
    status: 'rumored_dating',
    statusLabel: 'Tin đồn nhẹ trên diễn đàn / Chưa xác thực',
    headline: 'Fan K-Pop tranh luận sôi nổi quanh loạt ảnh check-in trùng tông màu của Winter',
    detail:
      'Cộng đồng mạng nhanh chóng chia hai phe giữa hội soi hint và fan bảo vệ khẳng định đây chỉ là lịch trình quay quảng cáo tại Gangnam.',
    regions: ['kpop_korea', 'global_international', 'all'],
  },
  {
    artistName: 'Cha Eun-woo',
    artistHandle: '@eunwo.o_c',
    artistRole: 'Ca sĩ & Diễn viên hạng A Hàn Quốc',
    status: 'single_private',
    statusLabel: 'Độc thân / Kín tiếng tuyệt đối',
    headline: 'Cha Eun-woo gây sốt thảm đỏ Paris nhưng vẫn giữ nguyên kỷ lục không vướng tin đồn hẹn hò',
    detail:
      'Nam thần màn ảnh xứ Hàn tiếp tục là gương mặt đắt giá nhất các chiến dịch thời trang cao cấp và tạp chí châu Á.',
    regions: ['kpop_korea', 'global_international', 'all'],
  },
  {
    artistName: 'Đông Nhi',
    artistHandle: '@dongnhi',
    artistRole: 'Ca sĩ V-Pop hạng A',
    partnerName: 'Ông Cao Thắng',
    partnerRole: 'Nhà sản xuất & Doanh nhân giải trí',
    status: 'married_engaged',
    statusLabel: 'Đã kết hôn / Vợ chồng',
    headline: 'Gia đình Đông Nhi & Ông Cao Thắng tiếp tục gây bão tương tác trên MXH',
    detail:
      'Cặp vợ chồng lâu năm của V-biz vừa chia sẻ bộ ảnh đời thường ấm áp bên cạnh lịch trình điều hành công ty giải trí.',
    regions: ['vpop_vietnam', 'all'],
  },
  {
    artistName: 'Sơn Tùng M-TP',
    artistHandle: '@sontungmtp',
    artistRole: 'Siêu sao V-Pop',
    status: 'rumored_dating',
    statusLabel: 'Tin đồn / Giữ kín đời tư',
    headline: 'Netizen V-biz tiếp tục bàn tán về loạt hint đời tư kín tiếng của Sơn Tùng M-TP',
    detail:
      'Như thường lệ, nam ca sĩ chọn im lặng tuyệt đối trước các suy đoán trên mạng và chỉ đăng ảnh phòng thu úp mở sản phẩm mới.',
    regions: ['vpop_vietnam', 'all'],
  },
  {
    artistName: 'HIEUTHUHAI',
    artistHandle: '@hieuthuhai',
    artistRole: 'Rapper & Nghệ sĩ giải trí Top V-Pop',
    partnerName: 'Bạn gái tin đồn ngoài ngành',
    status: 'rumored_dating',
    statusLabel: 'Tin đồn hẹn hò / Lộ hint',
    headline: 'Fan soi chi tiết check-in trùng khớp của HIEUTHUHAI trong kỳ nghỉ ngắn ngày',
    detail:
      'Dù giữ kín chuyện tình cảm để tránh ồn ào, các góc ảnh trùng thời điểm vẫn khiến cộng đồng fan bàn luận rôm rả dưới phần bình luận.',
    regions: ['vpop_vietnam'],
  },
  {
    artistName: 'tlinh',
    artistHandle: '@lf.tlinh',
    artistRole: 'Nghệ sĩ R&B / Hip-Hop V-Pop',
    status: 'single_private',
    statusLabel: 'Độc thân / Tập trung âm nhạc',
    headline: 'tlinh tập trung sản xuất nhạc và diễn festival, giữ kín chuyện cá nhân',
    detail:
      'Nữ nghệ sĩ ghi điểm khi dồn năng lượng vào sân khấu live và các bản thu mới thay vì vướng vào ồn ào đời tư.',
    regions: ['vpop_vietnam'],
  },
  {
    artistName: 'Kenshi Yonezu',
    artistHandle: '@hachi_08',
    artistRole: 'Nhạc sĩ & Ca sĩ hàng đầu Nhật Bản',
    status: 'single_private',
    statusLabel: 'Độc thân / Giữ kín đời tư',
    headline: 'Kenshi Yonezu gần như nói không với scandal, tập trung sáng tác',
    detail:
      'Truyền thông Nhật Bản đánh giá nam nghệ sĩ là một trong những gương mặt kín tiếng nhất J-Pop về đời sống cá nhân.',
    regions: ['jpop_japan'],
  },
  {
    artistName: 'Gen Hoshino',
    artistHandle: '@iamgenhoshino',
    artistRole: 'Ca sĩ & Diễn viên J-Pop',
    partnerName: 'Yui Aragaki',
    partnerRole: 'Diễn viên hạng A Nhật Bản',
    status: 'married_engaged',
    statusLabel: 'Đã kết hôn / Vợ chồng',
    headline: 'Vợ chồng Gen Hoshino & Yui Aragaki dập tan tin đồn thất thiệt bằng sự gắn bó',
    detail:
      'Cặp đôi quốc dân của làng giải trí Nhật Bản tiếp tục nhận được sự yêu mến lớn sau những chia sẻ ấm áp trên radio.',
    regions: ['jpop_japan'],
  },
  {
    artistName: 'Bella Hadid',
    artistHandle: '@bellahadid',
    artistRole: 'Siêu mẫu Quốc tế & Founder Orebella',
    partnerName: 'Adan Banuelos',
    partnerRole: 'Vận động viên cưỡi ngựa chuyên nghiệp',
    status: 'public_dating',
    statusLabel: 'Đang hẹn hò công khai',
    headline: 'Bella Hadid tận hưởng cuộc sống bình yên bên bạn trai giữa lịch trình thời trang',
    detail:
      'Nàng siêu mẫu thường xuyên chia sẻ khoảnh khắc rời xa ồn ào Beverly Hills để đồng hành cùng bạn trai tại các giải đấu, nhận nhiều lời chúc phúc từ fan.',
    regions: ['us_west_global', 'global_international', 'uk_europe', 'all'],
  },
  {
    artistName: 'Gigi Hadid',
    artistHandle: '@gigihadid',
    artistRole: 'Siêu mẫu Quốc tế · Guest in Residence',
    partnerName: 'Bradley Cooper',
    partnerRole: 'Nam diễn viên & Đạo diễn Hollywood',
    status: 'public_dating',
    statusLabel: 'Đang hẹn hò công khai',
    headline: 'Gigi Hadid & Bradley Cooper bị bắt gặp tay trong tay dạo phố New York đầy tình tứ',
    detail:
      'Cặp đôi đình đám của làng mẫu và Hollywood ngày càng gắn bó, thường xuyên xuất hiện cùng nhau tại các buổi tiệc thân mật của hội bạn sao hạng A.',
    regions: ['us_west_global', 'global_international', 'uk_europe', 'all'],
  },
  {
    artistName: 'LeBron James',
    artistHandle: '@kingjames',
    artistRole: 'Huyền thoại NBA · Los Angeles Lakers',
    partnerName: 'Savannah James',
    partnerRole: 'Doanh nhân & Biểu tượng phong cách',
    status: 'married_engaged',
    statusLabel: 'Đã kết hôn / Gia đình kiểu mẫu LA',
    headline: 'Vợ chồng LeBron & Savannah James tỏa sáng tại hàng ghế VIP sự kiện lớn ở Los Angeles',
    detail:
      'Mối tình hơn hai thập kỷ từ thời trung học của siêu sao NBA luôn được xem là hình mẫu hôn nhân vững chắc bậc nhất giới thể thao & giải trí Mỹ.',
    regions: ['us_west_global', 'global_international', 'all'],
  },
  {
    artistName: 'Shohei Ohtani',
    artistHandle: '@shoheiohtani',
    artistRole: 'Siêu sao Bóng chày MLB · LA Dodgers',
    partnerName: 'Mamiko Tanaka',
    partnerRole: 'Cựu tuyển thủ bóng rổ Nhật Bản',
    status: 'married_engaged',
    statusLabel: 'Đã kết hôn / Kín đáo chuẩn mực',
    headline: 'Vợ chồng Shohei Ohtani gây thiện cảm tuyệt đối khi xuất hiện giản dị tại Los Angeles',
    detail:
      'Siêu sao thể thao số 1 châu Á tại Mỹ giữ đời sống hôn nhân cực kỳ tinh tế, mỗi lần cả hai xuất hiện trên thảm đỏ đều lập tức phủ sóng truyền thông Nhật - Mỹ.',
    regions: ['us_west_global', 'jpop_japan', 'global_international', 'all'],
  },
  {
    artistName: 'V',
    artistHandle: '@thv',
    artistRole: 'Nghệ sĩ Solo · BTS & Celine',
    status: 'single_private',
    statusLabel: 'Độc thân / Giữ kín đời tư',
    headline: 'V (BTS) gây sốt khí chất quý ông tại Paris, giữ nguyên thái độ kín tiếng trước mọi đồn đoán',
    detail:
      'Mỗi lần xuất hiện tại sự kiện thời trang quốc tế hay phòng thu, nam ca sĩ đều thu hút hàng triệu lượt tương tác nhưng tuyệt đối không để lộ chuyện riêng tư.',
    regions: ['kpop_korea', 'global_international', 'us_west_global', 'all'],
  },
  {
    artistName: 'Han So-hee',
    artistHandle: '@xeesoxee',
    artistRole: 'Nữ diễn viên hạng A Hàn Quốc',
    status: 'single_private',
    statusLabel: 'Độc thân / Tập trung phim ảnh & thời trang',
    headline: 'Han So-hee trở lại mạnh mẽ với dự án điện ảnh mới, khẳng định chỉ ưu tiên sự nghiệp',
    detail:
      'Sau giai đoạn trở thành tâm điểm tranh luận trên MXH Hàn, nữ diễn viên lấy lại phong độ đỉnh cao với loạt chiến dịch trang sức xa xỉ và lịch quay dày đặc.',
    regions: ['kpop_korea', 'global_international', 'all'],
  },
  {
    artistName: 'SZA',
    artistHandle: '@sza',
    artistRole: 'Nữ hoàng R&B Hiện đại',
    status: 'single_private',
    statusLabel: 'Độc thân / Đắm chìm trong sáng tác',
    headline: 'SZA chia sẻ trên story rằng mọi cảm xúc yêu đương đều đã dồn hết vào album mới',
    detail:
      'Nữ ca sĩ R&B hàng đầu luôn nổi tiếng với những ca từ sâu sắc về tình yêu, nhưng ngoài đời lại giữ cuộc sống cá nhân rất kín đáo giữa lịch diễn toàn cầu.',
    regions: ['us_west_global', 'global_international', 'all'],
  },
  {
    artistName: 'Charli XCX',
    artistHandle: '@charli_xcx',
    artistRole: 'Biểu tượng Pop / Club Anh Quốc',
    partnerName: 'George Daniel',
    partnerRole: 'Producer & Thành viên The 1975',
    status: 'married_engaged',
    statusLabel: 'Đã đính hôn / Cặp đôi âm nhạc',
    headline: 'Charli XCX & George Daniel vừa làm nhạc chung vừa ngọt ngào tại các after-party London',
    detail:
      'Cặp đôi nghệ sĩ Anh Quốc trở thành nguồn cảm hứng của giới indie-pop nhờ sự ăn ý từ phòng thu đến đời thường.',
    regions: ['uk_europe', 'us_west_global', 'global_international', 'all'],
  },
  {
    artistName: 'Jackson Wang',
    artistHandle: '@jacksonwang852g7',
    artistRole: 'Nghệ sĩ Toàn cầu · TEAM WANG',
    status: 'single_private',
    statusLabel: 'Độc thân / Bận rộn lịch trình xuyên lục địa',
    headline: 'Jackson Wang dí dỏm bảo lịch bay dày đặc khiến anh chưa có thời gian hẹn hò',
    detail:
      'Nam nghệ sĩ liên tục di chuyển giữa Thượng Hải, Seoul, Paris và Los Angeles cho các show diễn và thương hiệu thời trang riêng.',
    regions: ['global_international', 'kpop_korea', 'us_west_global', 'all'],
  },
];

function makeRelationshipGossipKey(
  artistName: string,
  status: ShowbizCelebrityRelationshipStatus,
  storyDayKey: string,
): string {
  return `${normalizeMatchKey(artistName)}::${status}::${storyDayKey || 'day0'}`;
}

function createCelebrityGossipPostForRecord(
  state: ArkState,
  record: ShowbizCelebrityRelationshipRecord,
  clockStamp: ReturnType<typeof getStoryClockStamp>,
): ShowbizPhonePost {
  const now = Date.now();
  const region = resolveShowbizRegion(state, state.showbizPhone);
  const regionMeta = getShowbizRegionMeta(region);
  const outletName =
    region === 'kpop_korea'
      ? 'Dispatch K-Buzz'
      : region === 'vpop_vietnam'
        ? 'V-Biz Radar 24h'
        : region === 'jpop_japan'
          ? 'Tokyo Showbiz Weekly'
          : regionMeta.mediaOutlets[0] || 'Pop Crave Insider';
  const outletHandle = `@${normalizeMatchKey(outletName).replace(/\s+/g, '') || 'showbizradar'}`;
  const meta = getCelebrityRelationshipStatusMeta(record.status);
  const partnerLine = record.partnerName
    ? ` cùng ${record.partnerName}${record.partnerRole ? ` (${record.partnerRole})` : ''}`
    : '';
  const dateTag = clockStamp?.dateLabel ? `[${clockStamp.dateLabel}] ` : '';

  const content = `${dateTag}[${meta.fullLabel.toUpperCase()}] ${record.headline}\n\n${record.detail}${partnerLine ? `\nNhân vật được nhắc tên: ${record.artistName}${partnerLine}.` : ''}`;

  const lowerArtistBlob = `${record.artistName} ${record.artistRole || ''} ${record.partnerName || ''}`.toLowerCase();
  const isKardashianJenner = /(kardashian|jenner|skims|818|kylie|kendall|kim)/i.test(lowerArtistBlob);
  const isKpopStar = /(k-?pop|idol|aespa|ive|blackpink|bts|seoul|hàn quốc|iu|g-dragon|karina|winter|wonyoung|jennie|lisa|rosé|jisoo|jungkook|cha eun-woo|han so-hee|taeyang)/i.test(lowerArtistBlob);
  const isSportsStar = /(bóng đá|nba|mlb|f1|nfl|ronaldo|messi|hamilton|lebron|ohtani|kelce)/i.test(lowerArtistBlob);
  const isRapHipHop = /(rapper|hip-?hop|trap|ovo|cactus jack|drake|travis scott|a\$ap|bad bunny|sza)/i.test(lowerArtistBlob);

  const commentTemplates: Array<{
    name: string;
    handle: string;
    badge: string;
    group: ShowbizPhoneComment['authorGroup'];
    text: string;
  }> = isKardashianJenner
    ? [
        {
          name: 'LA Tea Desk',
          handle: '@latea_bh',
          badge: 'Hóng tin LA',
          group: 'netizen',
          text: `Đúng chất nhà Kardashian-Jenner luôn, chỉ cần ${record.artistName} đi ăn tối ở Beverly Hills hay Malibu thôi là TMZ đã chiếm trọn trang nhất rồi!`,
        },
        {
          name: 'Chloe Vogue',
          handle: '@chloe_glam',
          badge: 'Fan thời trang',
          group: 'fan',
          text: `${record.artistName}${record.partnerName ? ` đứng cạnh ${record.partnerName}` : ''} lúc nào cũng sang chảnh và biết cách tạo sóng truyền thông đỉnh thật sự.`,
        },
        {
          name: 'Calabasas Watch',
          handle: '@calabasas_99',
          badge: 'Soi hint',
          group: 'netizen',
          text: `Khoan nha, nhìn lịch trình chuyên cơ từ Hidden Hills sang Paris tuần này là biết chuyện của ${record.artistName} không đơn giản đâu 👀`,
        },
      ]
    : isKpopStar
      ? [
          {
            name: 'K-Net Radar',
            handle: '@knet_buzz',
            badge: 'Diễn đàn Hàn',
            group: 'netizen',
            text: `Bài về ${record.artistName} đang nhảy view chóng mặt trên diễn đàn Hàn luôn kìa, mới ${clockStamp?.dateStr || 'hôm nay'} mà đã nóng rần rần!`,
          },
          {
            name: 'Mina Park',
            handle: '@minapark_vibe',
            badge: 'Fan bảo vệ',
            group: 'fan',
            text: `Dù sao cũng tôn trọng đời tư của ${record.artistName}, lịch trình comeback và sự kiện thời trang dày đặc thế kia mà lúc nào cũng bị soi kỹ quá.`,
          },
          {
            name: 'Seoul Spotter',
            handle: '@seoul_spot',
            badge: 'Soi hint',
            group: 'netizen',
            text:
              record.status === 'rumored_dating'
                ? `Phía công ty mà ra thông báo "khó xác nhận đời tư nghệ sĩ" thì hội fan K-Pop hiểu ý hết rồi đó haha.`
                : `Khí chất và độ phủ của ${record.artistName} ở cả Seoul lẫn Paris đúng là không đùa được đâu.`,
          },
        ]
      : isSportsStar
        ? [
            {
              name: 'VIP Courtside',
              handle: '@courtside_hq',
              badge: 'Thể thao & Sao',
              group: 'netizen',
              text: `${record.artistName}${record.partnerName ? ` và ${record.partnerName}` : ''} mỗi lần xuất hiện là truyền thông thể thao lẫn giải trí đều bùng nổ tương tác!`,
            },
            {
              name: 'Leo Sports',
              handle: '@leo_arena',
              badge: 'Fan thể thao',
              group: 'fan',
              text: `Đẳng cấp siêu sao toàn cầu có khác, giữ hình ảnh quá đẹp cả trong lẫn ngoài sân đấu.`,
            },
            {
              name: 'PopTea Daily',
              handle: '@popteadaily',
              badge: 'Tin Showbiz',
              group: 'netizen',
              text: `Lượt thả tim cho tin của ${record.artistName} hôm nay vượt mặt cả loạt drama Hollywood luôn rồi.`,
            },
          ]
        : isRapHipHop
          ? [
              {
                name: 'Studio Radar',
                handle: '@beat_radar',
                badge: 'Hip-Hop Fan',
                group: 'fan',
                text: `${record.artistName} mà lên tin đời tư kiểu này thì kiểu gì vài hôm nữa cũng có câu lyric nhắc khéo trong bài mới cho xem 🔥`,
              },
              {
                name: 'Jayden Brooks',
                handle: '@jayden_b',
                badge: 'Netizen',
                group: 'netizen',
                text: `Giới rap với người mẫu LA lúc nào cũng dày đặc tin đồn sau tiệc đêm, hóng xem ${record.artistName} có phản hồi trên story không.`,
              },
              {
                name: 'ScepticEye',
                handle: '@scepticeye99',
                badge: 'Cà khịa',
                group: 'netizen',
                text: 'Mỗi lần chuẩn bị ra album hoặc drop merch là báo chí lại réo tên rầm rộ ngay, bài cũ mà vẫn hiệu quả.',
              },
            ]
          : record.status === 'married_engaged'
            ? [
                {
                  name: 'Linh Chi',
                  handle: '@linhchi_music',
                  badge: 'Fan lâu năm',
                  group: 'fan',
                  text: `Nhìn ${record.artistName}${record.partnerName ? ` và ${record.partnerName}` : ''} bền chặt vậy mà ngưỡng mộ thật sự, đúng chuẩn cặp đôi đẹp nhất giới giải trí!`,
                },
                {
                  name: 'Minh Khôi',
                  handle: '@khoi_charts',
                  badge: 'Qua đường',
                  group: 'netizen',
                  text: 'Ít ồn ào mà vẫn giữ được phong độ sự nghiệp lẫn gia đình, hiếm có ai làm được như vậy.',
                },
                {
                  name: 'PopTea Daily',
                  handle: '@popteadaily',
                  badge: 'Tin Showbiz',
                  group: 'netizen',
                  text: `Bài đăng vừa lên chưa đầy 30 phút đã leo top bàn luận rồi, độ phủ của ${record.artistName} vẫn quá khủng.`,
                },
              ]
            : record.status === 'public_dating'
              ? [
                  {
                    name: 'Hana Kim',
                    handle: '@hanakim_stan',
                    badge: 'Fan cứng',
                    group: 'fan',
                    text: `Công khai yêu đương đàng hoàng thế này nhìn dễ thương quá trời, chúc ${record.artistName}${record.partnerName ? ` & ${record.partnerName}` : ''} luôn hạnh phúc!`,
                  },
                  {
                    name: 'Jayden Brooks',
                    handle: '@jayden_b',
                    badge: 'Netizen',
                    group: 'netizen',
                    text: 'Hai người đứng cạnh nhau visual với khí chất hợp nhau thật, đi sự kiện nào cũng chiếm trọn spotlight.',
                  },
                  {
                    name: 'ScepticEye',
                    handle: '@scepticeye99',
                    badge: 'Cà khịa',
                    group: 'netizen',
                    text: 'Cứ mỗi lần chuẩn bị ra dự án mới là báo chí lại réo tên cặp này liên tục, PR khéo thật.',
                  },
                ]
              : record.status === 'rumored_dating'
                ? [
                    {
                      name: 'Thám tử MXH',
                      handle: '@soihint_247',
                      badge: 'Soi hint',
                      group: 'netizen',
                      text: `Mấy tấm ảnh check-in trùng góc chụp lẫn khung giờ của ${record.artistName} thì khó mà trùng hợp ngẫu nhiên được lắm nha!`,
                    },
                    {
                      name: 'Mina Park',
                      handle: '@minapark_vibe',
                      badge: 'Fan bảo vệ',
                      group: 'fan',
                      text: `Chưa có xác nhận chính thức từ phía ${record.artistName} đâu mọi người ơi, đừng suy diễn quá đà kẻo ảnh hưởng nghệ sĩ.`,
                    },
                    {
                      name: 'Indie Radar',
                      handle: '@indie_radar',
                      badge: 'Qua đường',
                      group: 'netizen',
                      text: 'Phía đại diện giữ im lặng thế này thường là 80% đang tìm hiểu thật rồi đó haha.',
                    },
                  ]
                : [
                    {
                      name: 'Bảo Ngọc',
                      handle: '@baongoc_playlist',
                      badge: 'Fan âm nhạc',
                      group: 'fan',
                      text: `${record.artistName} cứ giữ kín đời tư rồi tung dự án chất lượng đều đều thế này là fan yên tâm nhất!`,
                    },
                    {
                      name: 'Kevin Tran',
                      handle: '@kevintran_biz',
                      badge: 'Khán giả',
                      group: 'netizen',
                      text: 'Tập trung sự nghiệp ở giai đoạn đỉnh cao là lựa chọn khôn ngoan, tránh thị phi không đáng có.',
                    },
                  ];

  const baseComments: ShowbizPhoneComment[] = commentTemplates.map((ct, idx) => ({
    id: `sb_celeb_cm_${now}_${idx}`,
    authorId: `celeb_cm_${idx}`,
    authorName: ct.name,
    authorHandle: ct.handle,
    authorGroup: ct.group,
    authorBadge: ct.badge,
    likes: Math.max(12, 180 - idx * 45 + (now % 37)),
    text: ct.text,
    createdAt: now - (commentTemplates.length - idx) * 60_000,
    ...(clockStamp
      ? {
          storyClockMinutes: clockStamp.clockMinutes,
          storyDateLabel: clockStamp.dateLabel,
          storyDayKey: clockStamp.dayKey,
        }
      : {}),
  }));

  // Carry over MC comments and their direct replies from the Celebrity Relationship card cleanly (deduped)
  const carriedMcAndReplies: ShowbizPhoneComment[] = [];
  for (const cm of dedupeCelebrityRelationshipComments(record.comments, 20)) {
    if (!cm.isMc) continue;
    carriedMcAndReplies.push({
      id: cm.id,
      authorId: 'mc',
      authorName: cm.authorName,
      authorHandle: cm.authorHandle,
      authorGroup: 'mc',
      authorBadge: 'Main',
      likes: cm.likes || 1,
      text: cm.text,
      createdAt: cm.createdAt || now,
      isMc: true,
    });
    for (const rep of cm.replies || []) {
      carriedMcAndReplies.push({
        id: rep.id,
        authorId: rep.isArtistOwner
          ? `artist_${normalizeMatchKey(rep.authorName)}`
          : `rep_${normalizeMatchKey(rep.authorHandle || rep.authorName)}`,
        authorName: rep.authorName,
        authorHandle: rep.authorHandle,
        authorGroup: rep.isArtistOwner ? 'npc' : 'netizen',
        authorBadge: rep.badgeLabel || (rep.isArtistOwner ? 'Chính chủ' : 'CĐM'),
        likes: rep.likes || 12,
        text: rep.text,
        createdAt: rep.createdAt || now,
        replyToCommentId: cm.id,
        replyToAuthorName: cm.authorName,
        replyToHandle: cm.authorHandle,
      });
    }
  }
  const comments: ShowbizPhoneComment[] = dedupeShowbizPhoneComments(
    [...carriedMcAndReplies, ...baseComments],
    24,
  );

  const artistTag = record.artistName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '')
    .slice(0, 20);

  return {
    id: `sb_celeb_rel_${now}_${Math.random().toString(36).slice(2, 6)}`,
    authorId: `gossip_${normalizeMatchKey(outletName) || 'radar'}`,
    authorName: outletName,
    authorHandle: outletHandle,
    authorRole: 'Bản tin Đời tư & Showbiz',
    authorType: record.status === 'rumored_dating' ? 'gossip' : 'media',
    verified: true,
    content,
    hashtags: [
      artistTag || 'Showbiz',
      record.status === 'married_engaged'
        ? 'ShowbizCouple'
        : record.status === 'public_dating'
          ? 'DatingNews'
          : record.status === 'rumored_dating'
            ? 'RumorRadar'
            : 'DoiTuSao',
      'ShowbizRadar',
    ],
    likes: record.status === 'rumored_dating' ? 4_820 : 3_150,
    shares: record.status === 'rumored_dating' ? 910 : 540,
    comments,
    createdAt: now,
    ...(clockStamp
      ? {
          storyClockMinutes: clockStamp.clockMinutes,
          storyDateLabel: clockStamp.dateLabel,
          storyDayKey: clockStamp.dayKey,
        }
      : {}),
  };
}

/**
 * Loại trừ hoàn toàn các ngữ cảnh chào tạm biệt / di chuyển / công việc / bạn bè
 * (ví dụ: "chia tay bạn bè ở bờ Tây", "bay sang New York hẹn tuần tới gặp lại", "chia tay đoàn/sân khấu").
 */
const NON_ROMANTIC_FAREWELL_OR_TRAVEL_RE =
  /(?:chia tay\s+(?:bạn bè|nhóm bạn|hội bạn|anh em|chị em|đoàn(?:\s+phim|\s+làm phim|\s+diễn)?|ekip|ê-?kíp|đồng nghiệp|sân khấu|khán giả|fan|người hâm mộ|bờ tây|bờ đông|thành phố|new york|los angeles|paris|seoul|london|tokyo|calabasas|malibu|chương trình|show|tour|lưu diễn|công ty|hãng|nhãn hàng|đội ngũ|gia đình|mọi người|tạm biệt)|bay sang|bay tới|bay về|đáp chuyến bay|ra sân bay|lên đường|rời đi|rời khỏi|tạm biệt|hẹn gặp lại|hẹn tuần tới|hẹn tháng tới|hẹn năm sau|hẹn lần sau|hẹn ngày tái ngộ|kết thúc chuyến|kết thúc lịch trình|chia tay nhau ở sân bay|chia tay ở sân bay)/i;

const EXPLICIT_ROMANTIC_MARRIAGE_RE =
  /(?:chính thức kết hôn|xác nhận kết hôn|tổ chức đám cưới|tổ chức hôn lễ|làm đám cưới|lễ cưới của|đã kết hôn\s+(?:với|cùng)|kết hôn\s+(?:với|cùng)|chính thức đính hôn|xác nhận đính hôn|cầu hôn thành công|nhận lời cầu hôn|đính hôn\s+(?:với|cùng)|về chung một nhà\s+(?:với|cùng)|trở thành vợ chồng\s+(?:với|cùng))/i;

const EXPLICIT_ROMANTIC_BREAKUP_DIRECT_RE =
  /(?:xác nhận chia tay\s+(?:bạn trai|bạn gái|người yêu|tình cũ|chồng|vợ|hôn phu|hôn thê)|chính thức chia tay\s+(?:bạn trai|bạn gái|người yêu|tình cũ|chồng|vợ|hôn phu|hôn thê)|đã chia tay\s+(?:bạn trai|bạn gái|người yêu|tình cũ|chồng|vợ|hôn phu|hôn thê)|chia tay\s+(?:bạn trai|bạn gái|người yêu|hôn phu|hôn thê)|chấm dứt mối quan hệ tình cảm|kết thúc mối quan hệ tình cảm|kết thúc chuyện tình|đường ai nấy đi\s+(?:sau|với|cùng)|chính thức ly hôn|xác nhận ly hôn|nộp đơn ly hôn|hủy hôn ước|hủy đính hôn)/i;

const EXPLICIT_ROMANTIC_BREAKUP_CONTEXT_RE =
  /(?:tình cảm|yêu nhau|hẹn hò|cặp đôi|chuyện tình|đại diện xác nhận|công ty quản lý xác nhận|hôn nhân)/i;

const EXPLICIT_ROMANTIC_PUBLIC_DATING_RE =
  /(?:chính thức công khai\s+(?:hẹn hò|tình cảm|người yêu|bạn trai|bạn gái|mối quan hệ tình cảm)|xác nhận\s+(?:đang\s+)?(?:hẹn hò|yêu nhau|tìm hiểu nghiêm túc)\s+(?:với|cùng)|công khai hẹn hò\s+(?:với|cùng)|chính thức hẹn hò\s+(?:với|cùng)|thừa nhận đang hẹn hò\s+(?:với|cùng)|công khai tình cảm\s+(?:với|cùng)|xác nhận mối quan hệ tình cảm\s+(?:với|cùng))/i;

const EXPLICIT_ROMANTIC_RUMOR_RE =
  /(?:tin đồn hẹn hò\s+(?:với|cùng)|tin đồn tình ái\s+(?:với|cùng)|vướng nghi vấn hẹn hò\s+(?:với|cùng)|nghi vấn hẹn hò\s+(?:với|cùng)|lộ hint hẹn hò\s+(?:với|cùng)|lộ ảnh hẹn hò\s+(?:với|cùng)|bị bắt gặp\s+(?:hẹn hò|tay trong tay|hôn nhau|đi hẹn hò riêng)\s+(?:với|cùng))/i;

const EXPLICIT_ROMANTIC_SINGLE_DENIAL_RE =
  /(?:xác nhận đang độc thân|khẳng định đang độc thân|tuyên bố đang độc thân|lên tiếng phủ nhận tin đồn hẹn hò|phủ nhận tin đồn hẹn hò|phủ nhận tin đồn tình ái|bác bỏ tin đồn hẹn hò|bác bỏ tin đồn yêu đương)/i;

const EXPLICIT_PARTNER_NOUN_RE =
  /(?:bạn trai|bạn gái|người yêu|hôn phu|hôn thê|vị hôn phu|vị hôn thê|chồng|vợ|tình cũ|nửa kia)/i;

export function isNonRomanticFarewellOrTravelContext(sentence: string): boolean {
  if (!sentence) return false;
  if (EXPLICIT_ROMANTIC_BREAKUP_DIRECT_RE.test(sentence)) return false;
  if (EXPLICIT_ROMANTIC_MARRIAGE_RE.test(sentence)) return false;
  if (EXPLICIT_ROMANTIC_PUBLIC_DATING_RE.test(sentence)) return false;
  return NON_ROMANTIC_FAREWELL_OR_TRAVEL_RE.test(sentence);
}

function escapeRegExpLiteral(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function findNamedRomanticPartnerInSentence(
  sentence: string,
  artistName: string,
  candidates: Map<string, { name: string; handle?: string; role?: string }>,
  mcKeySet: Set<string>,
  existingPartnerName?: string,
): string | undefined {
  const artistKey = normalizeMatchKey(artistName);
  const existingClean = (existingPartnerName || '').trim();
  if (
    existingClean &&
    !/bí ẩn|nửa kia|cùng ngành/i.test(existingClean) &&
    normalizeMatchKey(existingClean) !== artistKey &&
    !mcKeySet.has(normalizeMatchKey(existingClean))
  ) {
    const existingRe = new RegExp(
      `(?:^|[^\\p{L}\\p{N}])${escapeRegExpLiteral(existingClean)}(?:$|[^\\p{L}\\p{N}])`,
      'iu',
    );
    if (existingRe.test(sentence)) return existingClean;
  }

  for (const [k, other] of candidates) {
    if (!k || k === artistKey || mcKeySet.has(k)) continue;
    if (other.name.length < 3) continue;
    const otherRe = new RegExp(
      `(?:^|[^\\p{L}\\p{N}])${escapeRegExpLiteral(other.name)}(?:$|[^\\p{L}\\p{N}])`,
      'iu',
    );
    if (otherRe.test(sentence)) return other.name;
  }

  return undefined;
}

/**
 * Quét cốt truyện gần nhất để phát hiện diễn biến hẹn hò / tin đồn / kết hôn của nghệ sĩ bên ngoài
 * với điều kiện NGHIÊM NGẶT:
 * - CẤM bắt từ khóa đơn lẻ ("chia tay", "hẹn hò", "kết hôn", "công khai", "bắt gặp", "tin đồn", "độc thân").
 * - Loại trừ hoàn toàn ngữ cảnh chào tạm biệt / di chuyển / công việc / bạn bè ("chia tay bạn bè", "bay sang", "rời đi", "hẹn gặp lại"...).
 * - Chỉ cập nhật khi câu mô tả rõ hành động tình cảm đôi lứa/xác nhận quan hệ có đối tượng cụ thể.
 * - Tuyệt đối bỏ qua nghệ sĩ đã bị người chơi khóa thủ công (`manualLocked`) hoặc gán thủ công (`sourceOrigin === 'manual'`), và không bao giờ gán cho MC.
 */
function detectStoryCelebrityRelationshipUpdates(
  state: ArkState,
  phone: ShowbizPhoneState,
  clockStamp: ReturnType<typeof getStoryClockStamp>,
  existingMap?: Map<string, ShowbizCelebrityRelationshipRecord>,
): ShowbizCelebrityRelationshipRecord[] {
  const turns = (state.turns || []).slice(-6);
  if (turns.length === 0) return [];

  const recentText = turns
    .map((t) => `${t.user || ''}\n${t.assistant || ''}`)
    .join('\n');

  // Pre-filter phải là cụm tình cảm rõ ràng (KHÔNG bắt từ khóa đơn lẻ)
  const hasAnyExplicitRomanticSignal =
    EXPLICIT_ROMANTIC_MARRIAGE_RE.test(recentText) ||
    EXPLICIT_ROMANTIC_BREAKUP_DIRECT_RE.test(recentText) ||
    EXPLICIT_ROMANTIC_PUBLIC_DATING_RE.test(recentText) ||
    EXPLICIT_ROMANTIC_RUMOR_RE.test(recentText) ||
    EXPLICIT_ROMANTIC_SINGLE_DENIAL_RE.test(recentText) ||
    (/chia tay/i.test(recentText) && EXPLICIT_ROMANTIC_BREAKUP_CONTEXT_RE.test(recentText));
  if (!hasAnyExplicitRomanticSignal) {
    return [];
  }

  const mc = getShowbizMcProfile(state);
  const mcKeySet = new Set(
    [mc.name, mc.realName, state.player?.name]
      .filter(Boolean)
      .map((s) => normalizeMatchKey(s)),
  );

  const candidates = new Map<string, { name: string; handle?: string; role?: string }>();
  for (const rec of phone.celebrityRelationships || []) {
    const k = normalizeMatchKey(rec.artistName);
    if (k && !mcKeySet.has(k)) {
      candidates.set(k, {
        name: rec.artistName,
        handle: rec.artistHandle,
        role: rec.artistRole,
      });
    }
  }
  for (const c of phone.contacts || []) {
    const k = normalizeMatchKey(c.name);
    if (k && !mcKeySet.has(k) && !candidates.has(k)) {
      candidates.set(k, { name: c.name, handle: c.handle, role: c.role });
    }
  }
  for (const entry of (phone.economy?.billboard || []).slice(0, 20)) {
    const primary = entry.artist.split(/\s*(?:&|feat\.?|ft\.?|x|,)\s*/i)[0]?.trim();
    const k = normalizeMatchKey(primary);
    if (primary && k && !mcKeySet.has(k) && !candidates.has(k)) {
      candidates.set(k, { name: primary, role: 'Nghệ sĩ Top Billboard' });
    }
  }

  const sentences = recentText
    .split(/[\n.!?…]+/)
    .map((s) => s.replace(/\s+/g, ' ').trim())
    .filter((s) => s.length >= 12);

  const found: ShowbizCelebrityRelationshipRecord[] = [];
  const now = Date.now();
  const dayKey = clockStamp?.dayKey || 'day0';

  for (const [candKey, cand] of candidates) {
    // Tuyệt đối không ghi đè nghệ sĩ đã được người chơi chỉnh sửa / khóa thủ công
    const prevRec = existingMap?.get(candKey);
    if (prevRec && (prevRec.manualLocked || prevRec.sourceOrigin === 'manual')) {
      continue;
    }

    const artistBoundaryRe = new RegExp(
      `(?:^|[^\\p{L}\\p{N}])${escapeRegExpLiteral(cand.name)}(?:$|[^\\p{L}\\p{N}])`,
      'iu',
    );
    const passiveMentionRe = new RegExp(
      `(?:nhạc của|bài của|phong cách|giống|kiểu như|fan của|nghe)\\s+${escapeRegExpLiteral(cand.name)}`,
      'iu',
    );

    let matchedOutcome: {
      sentence: string;
      status: ShowbizCelebrityRelationshipStatus;
      statusLabel: string;
      partnerName?: string;
    } | null = null;

    for (const sentence of sentences) {
      if (!artistBoundaryRe.test(sentence)) continue;
      if (passiveMentionRe.test(sentence)) continue;

      const namedPartner = findNamedRomanticPartnerInSentence(
        sentence,
        cand.name,
        candidates,
        mcKeySet,
        prevRec?.partnerName,
      );
      const hasPartnerEvidence =
        Boolean(namedPartner) || EXPLICIT_PARTNER_NOUN_RE.test(sentence);

      // 1. Kết hôn / Đính hôn (bắt buộc cụm hành động rõ ràng + có đối tượng)
      if (EXPLICIT_ROMANTIC_MARRIAGE_RE.test(sentence) && hasPartnerEvidence) {
        matchedOutcome = {
          sentence,
          status: 'married_engaged',
          statusLabel: /(?:đính hôn|cầu hôn)/i.test(sentence)
            ? 'Đã đính hôn'
            : 'Đã kết hôn / Vợ chồng',
          ...(namedPartner ? { partnerName: namedPartner } : {}),
        };
        break;
      }

      // 2. Chia tay tình cảm đôi lứa (CẤM bắt "chia tay" đơn lẻ; loại bỏ tuyệt đối chào tạm biệt/di chuyển/bạn bè)
      if (EXPLICIT_ROMANTIC_BREAKUP_DIRECT_RE.test(sentence)) {
        matchedOutcome = {
          sentence,
          status: 'single_private',
          statusLabel: /(?:ly hôn|hủy hôn|hủy đính hôn)/i.test(sentence)
            ? 'Vừa xác nhận đường ai nấy đi'
            : 'Vừa xác nhận chia tay',
        };
        break;
      }

      if (
        /chia tay/i.test(sentence) &&
        !NON_ROMANTIC_FAREWELL_OR_TRAVEL_RE.test(sentence) &&
        Boolean(namedPartner) &&
        EXPLICIT_ROMANTIC_BREAKUP_CONTEXT_RE.test(sentence)
      ) {
        matchedOutcome = {
          sentence,
          status: 'single_private',
          statusLabel: 'Vừa xác nhận chia tay',
        };
        break;
      }

      // Chặn toàn bộ câu mang ngữ cảnh chào tạm biệt / di chuyển / công việc / bạn bè trước khi xét tiếp
      if (isNonRomanticFarewellOrTravelContext(sentence)) {
        continue;
      }

      // 3. Công khai hẹn hò (bắt buộc cụm xác nhận rõ + có đối tượng)
      if (EXPLICIT_ROMANTIC_PUBLIC_DATING_RE.test(sentence) && hasPartnerEvidence) {
        matchedOutcome = {
          sentence,
          status: 'public_dating',
          statusLabel: 'Đang hẹn hò công khai',
          ...(namedPartner ? { partnerName: namedPartner } : {}),
        };
        break;
      }

      // 4. Tin đồn hẹn hò (bắt buộc cụm tin đồn tình ái rõ + có đối tượng cụ thể)
      if (EXPLICIT_ROMANTIC_RUMOR_RE.test(sentence) && hasPartnerEvidence) {
        matchedOutcome = {
          sentence,
          status: 'rumored_dating',
          statusLabel: 'Tin đồn hẹn hò / Lộ hint',
          ...(namedPartner ? { partnerName: namedPartner } : {}),
        };
        break;
      }

      // 5. Lên tiếng xác nhận độc thân / bác bỏ tin đồn hẹn hò
      if (EXPLICIT_ROMANTIC_SINGLE_DENIAL_RE.test(sentence)) {
        matchedOutcome = {
          sentence,
          status: 'single_private',
          statusLabel: 'Độc thân / Giữ kín đời tư',
        };
        break;
      }
    }

    if (!matchedOutcome) continue;

    const cleanSnippet = matchedOutcome.sentence.slice(0, 180);
    found.push({
      id: `celeb_story_${candKey}_${dayKey}`,
      artistName: cand.name,
      ...(cand.handle ? { artistHandle: cand.handle } : {}),
      artistRole: cand.role || 'Nghệ sĩ trong cốt truyện',
      ...(matchedOutcome.partnerName
        ? { partnerName: matchedOutcome.partnerName }
        : {}),
      status: matchedOutcome.status,
      statusLabel: matchedOutcome.statusLabel,
      headline: `${cand.name}: ${matchedOutcome.statusLabel} (cập nhật từ mạch truyện)`,
      detail: cleanSnippet,
      sourceOrigin: 'story',
      storyDayKey: dayKey,
      storyDateLabel: clockStamp?.dateLabel,
      storyClockMinutes: clockStamp?.clockMinutes,
      updatedAt: now,
      isBreakingToday: true,
    });
    if (found.length >= 3) break;
  }

  return found;
}

/**
 * Đồng bộ & cập nhật bảng tình trạng đời tư (hẹn hò, tin đồn, kết hôn, độc thân)
 * của dàn nghệ sĩ top / người nổi tiếng trên MXH theo đúng mốc in-game time.
 * Đảm bảo KHÔNG lặp tin cũ như mới xảy ra khi đã sang ngày mới.
 */
export function syncCelebrityRelationshipsWithWorld(
  state: ArkState,
  phone: ShowbizPhoneState,
  options?: {
    forceNewUpdate?: boolean;
    publishGossipPost?: boolean;
  },
): {
  nextPhone: ShowbizPhoneState;
  addedOrUpdatedCount: number;
  publishedPost?: ShowbizPhonePost;
  summary: string;
} {
  const now = Date.now();
  const region = resolveShowbizRegion(state, phone);
  const clockStamp = getStoryClockStamp(state.memory?.storyClock);
  const currentDayKey = clockStamp?.dayKey || 'day_init';
  const prevDayKey = phone.lastCelebrityRelationshipDayKey || '';
  const dayChanged = Boolean(prevDayKey && prevDayKey !== currentDayKey);

  const mc = getShowbizMcProfile(state);
  const mcKeySet = new Set(
    [mc.name, mc.realName, state.player?.name]
      .filter(Boolean)
      .map((s) => normalizeMatchKey(s)),
  );

  // 1. Demote older records so past days' news are NEVER marked as breaking today,
  // and deduplicate comments + ensure any un-replied MC comment gets a direct reply on sync
  const existingMap = new Map<string, ShowbizCelebrityRelationshipRecord>();
  for (const rec of phone.celebrityRelationships || []) {
    const key = normalizeMatchKey(rec.artistName);
    if (!key || mcKeySet.has(key)) continue;
    let cleanedComments = rec.comments?.length
      ? dedupeCelebrityRelationshipComments(rec.comments, 36)
      : rec.comments;
    if (
      cleanedComments?.some((c) => c.isMc && (!c.replies || c.replies.length === 0))
    ) {
      cleanedComments = refreshCelebrityRelationshipCommentsPreservingMc(
        state,
        { ...rec, comments: cleanedComments },
        1,
      );
    }
    existingMap.set(key, {
      ...rec,
      ...(cleanedComments ? { comments: cleanedComments } : {}),
      isBreakingToday: rec.storyDayKey === currentDayKey,
    });
  }

  const seenSet = new Set<string>(phone.seenCelebrityGossipKeys || []);
  let addedOrUpdatedCount = 0;
  let featuredForPost: ShowbizCelebrityRelationshipRecord | null = null;

  // 2. Story-driven celebrity relationship updates take highest priority (skipping manually locked artists)
  const storyUpdates = detectStoryCelebrityRelationshipUpdates(
    state,
    phone,
    clockStamp,
    existingMap,
  );
  for (const su of storyUpdates) {
    const key = normalizeMatchKey(su.artistName);
    const gossipKey = makeRelationshipGossipKey(
      su.artistName,
      su.status,
      currentDayKey,
    );
    const prev = existingMap.get(key);
    if (prev && (prev.manualLocked || prev.sourceOrigin === 'manual')) {
      continue;
    }
    if (
      !prev ||
      prev.status !== su.status ||
      prev.detail !== su.detail ||
      !seenSet.has(gossipKey)
    ) {
      const mergedRecord: ShowbizCelebrityRelationshipRecord = prev
        ? {
            ...su,
            id: prev.id || su.id,
            ...(prev.comments && prev.comments.length > 0
              ? { comments: dedupeCelebrityRelationshipComments(prev.comments, 36) }
              : {}),
          }
        : su;
      existingMap.set(key, mergedRecord);
      seenSet.add(gossipKey);
      addedOrUpdatedCount += 1;
      if (!featuredForPost) featuredForPost = mergedRecord;
    }
  }

  // 3. Seed realistic regional + global top celebrities (including Kim/Kylie/Kendall & K-pop/Hollywood/Sports)
  if (existingMap.size < 36 || options?.forceNewUpdate) {
    const prioritized = [
      ...SEED_CELEBRITY_RELATIONSHIPS.filter((s) => s.regions.includes(region)),
      ...SEED_CELEBRITY_RELATIONSHIPS.filter(
        (s) => !s.regions.includes(region) && s.regions.includes('all'),
      ),
      ...SEED_CELEBRITY_RELATIONSHIPS.filter(
        (s) => !s.regions.includes(region) && !s.regions.includes('all'),
      ),
    ];
    for (const tpl of prioritized) {
      if (existingMap.size >= 45) break;
      const key = normalizeMatchKey(tpl.artistName);
      if (!key || mcKeySet.has(key) || existingMap.has(key)) continue;
      const rec: ShowbizCelebrityRelationshipRecord = {
        id: `celeb_seed_${key}`,
        artistName: tpl.artistName,
        artistHandle: tpl.artistHandle,
        artistRole: tpl.artistRole,
        ...(tpl.partnerName ? { partnerName: tpl.partnerName } : {}),
        ...(tpl.partnerRole ? { partnerRole: tpl.partnerRole } : {}),
        status: tpl.status,
        statusLabel: tpl.statusLabel,
        headline: tpl.headline,
        detail: tpl.detail,
        sourceOrigin: 'showbiz_roster',
        storyDayKey: currentDayKey,
        storyDateLabel: clockStamp?.dateLabel,
        storyClockMinutes: clockStamp?.clockMinutes,
        updatedAt: now,
        isBreakingToday: false,
      };
      existingMap.set(key, rec);
      seenSet.add(makeRelationshipGossipKey(rec.artistName, rec.status, currentDayKey));
      addedOrUpdatedCount += 1;
    }
  }

  // 4. Fresh evolution when in-game day advances OR user clicks "Cập nhật tin đời tư"
  if (dayChanged || options?.forceNewUpdate) {
    // Collect top chart artists not yet given a breaking update today
    const chartPool: Array<{ name: string; rank: number; track: string }> = [];
    for (const e of (phone.economy?.billboard || []).slice(0, 25)) {
      const primary = e.artist.split(/\s*(?:&|feat\.?|ft\.?|x|,)\s*/i)[0]?.trim();
      if (!primary || mcKeySet.has(normalizeMatchKey(primary))) continue;
      if (!chartPool.some((c) => normalizeMatchKey(c.name) === normalizeMatchKey(primary))) {
        chartPool.push({ name: primary, rank: e.rank, track: e.title });
      }
    }

    // Try evolving an existing rumored couple OR picking a fresh unseen chart artist
    const existingList = Array.from(existingMap.values());
    let evolved: ShowbizCelebrityRelationshipRecord | null = null;

    // A. Evolve an older rumor into fresh twist (only if not locked/manual and not already updated today)
    const oldRumor = existingList.find(
      (r) =>
        !r.manualLocked &&
        r.sourceOrigin !== 'manual' &&
        r.status === 'rumored_dating' &&
        r.storyDayKey !== currentDayKey &&
        !seenSet.has(
          makeRelationshipGossipKey(r.artistName, 'public_dating', currentDayKey),
        ),
    );
    if (oldRumor && (options?.forceNewUpdate || dayChanged)) {
      const confirms = (now + existingList.length) % 2 === 0;
      const nextStatus: ShowbizCelebrityRelationshipStatus = confirms
        ? 'public_dating'
        : 'single_private';
      evolved = {
        ...oldRumor,
        status: nextStatus,
        statusLabel: confirms
          ? 'Đang hẹn hò công khai'
          : 'Phủ nhận tin đồn / Độc thân',
        headline: confirms
          ? `${oldRumor.artistName} chính thức xác nhận mối quan hệ tình cảm sau chuỗi tin đồn`
          : `Phía ${oldRumor.artistName} lên tiếng phủ nhận tin đồn hẹn hò, khẳng định chỉ là đồng nghiệp`,
        detail: confirms
          ? `Sau nhiều ngày netizen soi hint, đại diện của ${oldRumor.artistName} xác nhận cả hai đang tìm hiểu nghiêm túc và mong khán giả ủng hộ.`
          : `Công ty quản lý của ${oldRumor.artistName} bác bỏ suy đoán trên MXH, cho biết lịch trình hiện tại hoàn toàn dành cho âm nhạc.`,
        storyDayKey: currentDayKey,
        storyDateLabel: clockStamp?.dateLabel,
        storyClockMinutes: clockStamp?.clockMinutes,
        updatedAt: now,
        isBreakingToday: true,
        linkedPostId: undefined,
      };
    }

    // B. Otherwise pick a fresh top-chart artist with an unseen gossip angle for today (skipping locked/manual artists)
    if (!evolved) {
      const freshChartArtist = chartPool.find((c) => {
        const key = normalizeMatchKey(c.name);
        const cur = existingMap.get(key);
        if (cur && (cur.manualLocked || cur.sourceOrigin === 'manual')) {
          return false;
        }
        if (cur && cur.storyDayKey === currentDayKey && cur.isBreakingToday) {
          return false;
        }
        return !seenSet.has(
          makeRelationshipGossipKey(c.name, 'rumored_dating', currentDayKey),
        );
      });
      if (freshChartArtist) {
        const key = normalizeMatchKey(freshChartArtist.name);
        const existingCur = existingMap.get(key);
        const statuses: Array<{
          status: ShowbizCelebrityRelationshipStatus;
          label: string;
          headline: string;
          detail: string;
          partner?: string;
        }> = [
          {
            status: 'rumored_dating',
            label: 'Tin đồn hẹn hò / Bắt gặp cùng nhau',
            headline: `${freshChartArtist.name} (Top #${freshChartArtist.rank} BXH) bị bắt gặp đi ăn tối riêng sau tiệc âm nhạc`,
            detail: `Giữa lúc ca khúc "${freshChartArtist.track}" đang phủ sóng BXH, hình ảnh ${freshChartArtist.name} rời tiệc cùng một nhân vật bí ẩn lập tức lọt top tìm kiếm MXH.`,
            partner: 'Nhân vật bí ẩn trong giới giải trí',
          },
          {
            status: 'public_dating',
            label: 'Đang hẹn hò công khai',
            headline: `${freshChartArtist.name} công khai ảnh sánh đôi đầy ngọt ngào giữa lịch trình tour`,
            detail: `Fan quốc tế bày tỏ sự thích thú khi chủ nhân bản hit "${freshChartArtist.track}" thoải mái chia sẻ khoảnh khắc hạnh phúc bên nửa kia.`,
            partner: existingCur?.partnerName || 'Nửa kia cùng ngành nghệ thuật',
          },
          {
            status: 'single_private',
            label: 'Độc thân / Giữ kín đời tư',
            headline: `${freshChartArtist.name} khẳng định đang độc thân, dồn sức cho kỷ nguyên âm nhạc mới`,
            detail: `Trong cuộc phỏng vấn mới nhất sau thành tích của "${freshChartArtist.track}", ${freshChartArtist.name} cười nói hiện chỉ muốn "hẹn hò với phòng thu".`,
          },
        ];
        const picked =
          statuses[(now + freshChartArtist.rank) % statuses.length];
        evolved = {
          id: existingCur?.id || `celeb_chart_${key}`,
          artistName: freshChartArtist.name,
          artistHandle:
            existingCur?.artistHandle ||
            `@${key.replace(/\s+/g, '') || 'artist'}`,
          artistRole:
            existingCur?.artistRole || `Nghệ sĩ Top #${freshChartArtist.rank} BXH`,
          ...(picked.partner ? { partnerName: picked.partner } : {}),
          status: picked.status,
          statusLabel: picked.label,
          headline: picked.headline,
          detail: picked.detail,
          sourceOrigin: 'chart_ecosystem',
          storyDayKey: currentDayKey,
          storyDateLabel: clockStamp?.dateLabel,
          storyClockMinutes: clockStamp?.clockMinutes,
          updatedAt: now,
          isBreakingToday: true,
        };
      }
    }

    if (evolved) {
      const k = normalizeMatchKey(evolved.artistName);
      const prevRec = existingMap.get(k);
      if (prevRec?.comments && prevRec.comments.length > 0) {
        const evolvedComments = evolved.comments || [];
        const existingIds = new Set(evolvedComments.map((c) => c.id));
        const preservedComments = prevRec.comments.filter(
          (c) => !existingIds.has(c.id),
        );
        evolved = {
          ...evolved,
          comments: [
            ...preservedComments.filter((c) => c.isMc),
            ...evolvedComments,
            ...preservedComments.filter((c) => !c.isMc),
          ].slice(0, 30),
        };
      }
      existingMap.set(k, evolved);
      seenSet.add(
        makeRelationshipGossipKey(evolved.artistName, evolved.status, currentDayKey),
      );
      addedOrUpdatedCount += 1;
      if (!featuredForPost) featuredForPost = evolved;
    }
  }

  // Sort: breaking today first, then story-origin, then newest updatedAt
  const sortedRecords = Array.from(existingMap.values())
    .sort((a, b) => {
      const breakDiff = (b.isBreakingToday ? 1 : 0) - (a.isBreakingToday ? 1 : 0);
      if (breakDiff !== 0) return breakDiff;
      const originDiff =
        (b.sourceOrigin === 'story' ? 1 : 0) - (a.sourceOrigin === 'story' ? 1 : 0);
      if (originDiff !== 0) return originDiff;
      return b.updatedAt - a.updatedAt;
    })
    .slice(0, 60);

  let publishedPost: ShowbizPhonePost | undefined;
  let nextPosts = phone.posts || [];
  let nextEvents = phone.recentPhoneToStoryEvents || [];

  const shouldPublish =
    Boolean(options?.publishGossipPost) &&
    Boolean(featuredForPost) &&
    !featuredForPost?.linkedPostId;

  if (shouldPublish && featuredForPost) {
    publishedPost = createCelebrityGossipPostForRecord(
      state,
      featuredForPost,
      clockStamp,
    );
    featuredForPost.linkedPostId = publishedPost.id;
    nextPosts = [publishedPost, ...nextPosts].slice(0, 90);
    const ev: ShowbizPhoneToStoryEvent = {
      id: `p2s_celeb_${now}_${Math.random().toString(36).slice(2, 5)}`,
      kind: 'social',
      summary: `MXH bàn tán tin đời tư sao: ${featuredForPost.artistName} (${featuredForPost.statusLabel}) — ${featuredForPost.headline}`,
      ...(clockStamp
        ? {
            storyDateLabel: clockStamp.dateLabel,
            storyClockMinutes: clockStamp.clockMinutes,
          }
        : {}),
      createdAt: now,
    };
    nextEvents = [ev, ...nextEvents].slice(0, 18);
  }

  const nextPhone: ShowbizPhoneState = {
    ...phone,
    posts: nextPosts,
    celebrityRelationships: sortedRecords,
    lastCelebrityRelationshipDayKey: currentDayKey,
    seenCelebrityGossipKeys: Array.from(seenSet).slice(-120),
    recentPhoneToStoryEvents: nextEvents,
    stateRevision: (phone.stateRevision || 0) + 1,
  };

  const summary = featuredForPost
    ? `Cập nhật đời tư sao (${clockStamp?.dateLabel || 'hôm nay'}): ${featuredForPost.artistName} — ${featuredForPost.statusLabel}.`
    : `Đã đồng bộ ${sortedRecords.length} hồ sơ tình trạng hẹn hò & kết hôn của nghệ sĩ top theo mốc thời gian hiện tại.`;

  return {
    nextPhone,
    addedOrUpdatedCount,
    publishedPost,
    summary,
  };
}

export function publishCelebrityRelationshipPost(
  state: ArkState,
  phone: ShowbizPhoneState,
  recordId: string,
): {
  ok: true;
  nextPhone: ShowbizPhoneState;
  post: ShowbizPhonePost;
} | { ok: false; error: string } {
  const list = phone.celebrityRelationships || [];
  const target = list.find((r) => r.id === recordId);
  if (!target) {
    return { ok: false, error: 'Không tìm thấy hồ sơ nghệ sĩ để đăng bài.' };
  }
  const clockStamp = getStoryClockStamp(state.memory?.storyClock);
  const currentDayKey = clockStamp?.dayKey || 'day_init';
  if (target.linkedPostId && target.storyDayKey === currentDayKey) {
    const already = (phone.posts || []).find((p) => p.id === target.linkedPostId);
    if (already) {
      return {
        ok: false,
        error: `Tin về ${target.artistName} đã có trên bảng tin MXH trong ngày hôm nay rồi (tránh lặp tin cũ).`,
      };
    }
  }

  const post = createCelebrityGossipPostForRecord(state, target, clockStamp);
  const now = Date.now();
  const ev: ShowbizPhoneToStoryEvent = {
    id: `p2s_celeb_pub_${now}`,
    kind: 'social',
    summary: `Bản tin MXH vừa đăng về ${target.artistName} (${target.statusLabel}): ${target.headline}`,
    ...(clockStamp
      ? {
          storyDateLabel: clockStamp.dateLabel,
          storyClockMinutes: clockStamp.clockMinutes,
        }
      : {}),
    createdAt: now,
  };

  const nextPhone: ShowbizPhoneState = {
    ...phone,
    posts: [post, ...(phone.posts || [])].slice(0, 90),
    celebrityRelationships: list.map((r) =>
      r.id === recordId
        ? {
            ...r,
            linkedPostId: post.id,
            storyDayKey: currentDayKey,
            storyDateLabel: clockStamp?.dateLabel || r.storyDateLabel,
            isBreakingToday: true,
            updatedAt: now,
          }
        : r,
    ),
    recentPhoneToStoryEvents: [
      ev,
      ...(phone.recentPhoneToStoryEvents || []),
    ].slice(0, 18),
    stateRevision: (phone.stateRevision || 0) + 1,
  };

  return { ok: true, nextPhone, post };
}

export function findArtistRelationshipRecord(
  phone: ShowbizPhoneState | undefined,
  artistName: string,
): ShowbizCelebrityRelationshipRecord | undefined {
  const key = normalizeMatchKey(artistName);
  if (!key || !phone?.celebrityRelationships?.length) return undefined;
  return phone.celebrityRelationships.find((r) => {
    const rk = normalizeMatchKey(r.artistName);
    if (rk === key) return true;
    const primaryArtist = normalizeMatchKey(
      artistName.split(/\s*(?:&|feat\.?|ft\.?|x|,)\s*/i)[0],
    );
    return Boolean(primaryArtist && rk === primaryArtist);
  });
}

export function getDefaultStatusLabelForCelebrity(
  status: ShowbizCelebrityRelationshipStatus,
): string {
  switch (status) {
    case 'public_dating':
      return 'Đang hẹn hò công khai';
    case 'rumored_dating':
      return 'Tin đồn hẹn hò / Lộ hint';
    case 'married_engaged':
      return 'Đã kết hôn / Đính hôn';
    case 'single_private':
    default:
      return 'Độc thân / Giữ kín đời tư';
  }
}

function buildCleanManualRelationshipCopy(
  artistName: string,
  status: ShowbizCelebrityRelationshipStatus,
  partnerName?: string,
): { headline: string; detail: string } {
  const cleanPartner = (partnerName || '').trim();
  if (status === 'married_engaged') {
    return {
      headline: cleanPartner
        ? `${artistName} & ${cleanPartner}: Đã kết hôn / đính hôn`
        : `${artistName}: Đã kết hôn / đính hôn`,
      detail: cleanPartner
        ? `Cặp đôi ${artistName} và ${cleanPartner} gắn bó bền chặt và được khán giả chúc phúc.`
        : `${artistName} giữ cuộc sống hôn nhân kín đáo và ổn định bên gia đình.`,
    };
  }
  if (status === 'public_dating') {
    return {
      headline: cleanPartner
        ? `${artistName} đang hẹn hò công khai cùng ${cleanPartner}`
        : `${artistName} đang trong mối quan hệ hẹn hò công khai`,
      detail: cleanPartner
        ? `${artistName} và ${cleanPartner} nhận nhiều ủng hộ từ công chúng khi công khai tình cảm.`
        : `${artistName} thoải mái chia sẻ trạng thái đang hẹn hò nhưng vẫn giữ chừng mực trước truyền thông.`,
    };
  }
  if (status === 'rumored_dating') {
    return {
      headline: cleanPartner
        ? `${artistName} vướng tin đồn hẹn hò / lộ hint cùng ${cleanPartner}`
        : `${artistName} vướng tin đồn hẹn hò trên MXH`,
      detail: cleanPartner
        ? `Cộng đồng mạng đang xôn xao bàn tán nhiều chi tiết trùng hợp giữa ${artistName} và ${cleanPartner}.`
        : `Dư luận đang đồn đoán xoay quanh đời sống tình cảm của ${artistName}, phía nghệ sĩ chưa lên tiếng xác nhận.`,
    };
  }
  return {
    headline: `${artistName} hiện độc thân, giữ kín đời tư và tập trung cho sự nghiệp`,
    detail: `${artistName} đang dành toàn bộ thời gian cho lịch trình âm nhạc, dự án cá nhân và không có diễn biến tình cảm công khai.`,
  };
}

export function updateCelebrityRelationshipManually(
  state: ArkState,
  phone: ShowbizPhoneState,
  recordId: string,
  input: {
    status: ShowbizCelebrityRelationshipStatus;
    partnerName?: string;
    partnerRole?: string;
    headline?: string;
    detail?: string;
    clearStoryTag?: boolean;
    manualLocked?: boolean;
  },
): {
  ok: true;
  nextPhone: ShowbizPhoneState;
  updatedRecord: ShowbizCelebrityRelationshipRecord;
} | { ok: false; error: string } {
  const list = phone.celebrityRelationships || [];
  const target = list.find((r) => r.id === recordId);
  if (!target) {
    return { ok: false, error: 'Không tìm thấy hồ sơ nghệ sĩ để cập nhật.' };
  }

  const now = Date.now();
  const clockStamp = getStoryClockStamp(state.memory?.storyClock);
  const cleanPartner = (input.partnerName ?? '').trim().slice(0, 80);
  const cleanPartnerRole = cleanPartner
    ? (input.partnerRole ?? target.partnerRole ?? '').trim().slice(0, 64)
    : '';
  const statusLabel = getDefaultStatusLabelForCelebrity(input.status);
  const fallbackCopy = buildCleanManualRelationshipCopy(
    target.artistName,
    input.status,
    cleanPartner || undefined,
  );

  const rawHeadline = (input.headline ?? '').trim();
  const hadBogusStoryTag = /\(cập nhật từ mạch truyện\)/i.test(target.headline || '');
  const nextHeadline =
    rawHeadline && !(input.clearStoryTag && /\(cập nhật từ mạch truyện\)/i.test(rawHeadline))
      ? rawHeadline.replace(/\s*\(cập nhật từ mạch truyện\)/gi, '').trim().slice(0, 180) ||
        fallbackCopy.headline
      : fallbackCopy.headline;

  const rawDetail = (input.detail ?? '').trim();
  const nextDetail =
    rawDetail
      ? rawDetail.slice(0, 360)
      : input.clearStoryTag || hadBogusStoryTag || target.status !== input.status || target.sourceOrigin === 'story'
        ? fallbackCopy.detail
        : target.detail || fallbackCopy.detail;

  const nextLocked = input.manualLocked !== false;
  const updatedRecord: ShowbizCelebrityRelationshipRecord = {
    ...target,
    status: input.status,
    statusLabel,
    ...(cleanPartner ? { partnerName: cleanPartner } : { partnerName: undefined }),
    ...(cleanPartnerRole ? { partnerRole: cleanPartnerRole } : { partnerRole: undefined }),
    headline: nextHeadline,
    detail: nextDetail,
    sourceOrigin: 'manual',
    manualLocked: nextLocked,
    isBreakingToday: false,
    storyDayKey: clockStamp?.dayKey || target.storyDayKey,
    storyDateLabel: clockStamp?.dateLabel || target.storyDateLabel,
    updatedAt: now,
  };

  const nextPhone: ShowbizPhoneState = {
    ...phone,
    celebrityRelationships: list.map((r) => (r.id === recordId ? updatedRecord : r)),
    stateRevision: (phone.stateRevision || 0) + 1,
  };

  return { ok: true, nextPhone, updatedRecord };
}

export function restoreCelebrityRelationshipDefault(
  state: ArkState,
  phone: ShowbizPhoneState,
  recordId: string,
  lockAfterRestore = true,
): {
  ok: true;
  nextPhone: ShowbizPhoneState;
  restoredRecord: ShowbizCelebrityRelationshipRecord;
} | { ok: false; error: string } {
  const list = phone.celebrityRelationships || [];
  const target = list.find((r) => r.id === recordId);
  if (!target) {
    return { ok: false, error: 'Không tìm thấy hồ sơ nghệ sĩ để khôi phục.' };
  }

  const now = Date.now();
  const clockStamp = getStoryClockStamp(state.memory?.storyClock);
  const key = normalizeMatchKey(target.artistName);
  const seed = SEED_CELEBRITY_RELATIONSHIPS.find(
    (s) => normalizeMatchKey(s.artistName) === key,
  );

  const restoredRecord: ShowbizCelebrityRelationshipRecord = seed
    ? {
        ...target,
        artistHandle: target.artistHandle || seed.artistHandle,
        artistRole: target.artistRole || seed.artistRole,
        partnerName: seed.partnerName,
        partnerRole: seed.partnerRole,
        status: seed.status,
        statusLabel: seed.statusLabel,
        headline: seed.headline,
        detail: seed.detail,
        sourceOrigin: lockAfterRestore ? 'manual' : 'showbiz_roster',
        manualLocked: lockAfterRestore,
        isBreakingToday: false,
        storyDayKey: clockStamp?.dayKey || target.storyDayKey,
        storyDateLabel: clockStamp?.dateLabel || target.storyDateLabel,
        updatedAt: now,
      }
    : (() => {
        const cleanCopy = buildCleanManualRelationshipCopy(
          target.artistName,
          'single_private',
        );
        return {
          ...target,
          partnerName: undefined,
          partnerRole: undefined,
          status: 'single_private',
          statusLabel: getDefaultStatusLabelForCelebrity('single_private'),
          headline: cleanCopy.headline,
          detail: cleanCopy.detail,
          sourceOrigin: lockAfterRestore ? 'manual' : 'showbiz_roster',
          manualLocked: lockAfterRestore,
          isBreakingToday: false,
          storyDayKey: clockStamp?.dayKey || target.storyDayKey,
          storyDateLabel: clockStamp?.dateLabel || target.storyDateLabel,
          updatedAt: now,
        };
      })();

  const nextPhone: ShowbizPhoneState = {
    ...phone,
    celebrityRelationships: list.map((r) => (r.id === recordId ? restoredRecord : r)),
    stateRevision: (phone.stateRevision || 0) + 1,
  };

  return { ok: true, nextPhone, restoredRecord };
}

export function toggleCelebrityRelationshipLock(
  phone: ShowbizPhoneState,
  recordId: string,
): {
  ok: true;
  nextPhone: ShowbizPhoneState;
  locked: boolean;
  artistName: string;
} | { ok: false; error: string } {
  const list = phone.celebrityRelationships || [];
  const target = list.find((r) => r.id === recordId);
  if (!target) {
    return { ok: false, error: 'Không tìm thấy hồ sơ nghệ sĩ.' };
  }
  const nextLocked = !target.manualLocked;
  const now = Date.now();
  const nextPhone: ShowbizPhoneState = {
    ...phone,
    celebrityRelationships: list.map((r) =>
      r.id === recordId
        ? {
            ...r,
            manualLocked: nextLocked,
            sourceOrigin: nextLocked
              ? 'manual'
              : r.sourceOrigin === 'manual'
                ? 'showbiz_roster'
                : r.sourceOrigin,
            updatedAt: now,
          }
        : r,
    ),
    stateRevision: (phone.stateRevision || 0) + 1,
  };
  return { ok: true, nextPhone, locked: nextLocked, artistName: target.artistName };
}

export function buildCelebrityRelationshipStoryPrompt(
  record: ShowbizCelebrityRelationshipRecord,
  mcName: string,
): string {
  const partnerPart = record.partnerName
    ? ` (đối phương: ${record.partnerName}${record.partnerRole ? ` — ${record.partnerRole}` : ''})`
    : '';
  const timePart = record.storyDateLabel ? ` · Mốc ${record.storyDateLabel}` : '';
  return `[Tin Đời tư Sao trên MXH Showbiz${timePart}]\n${mcName} lướt MXH thấy cộng đồng mạng đang bàn tán về ${record.artistName} — Trạng thái: ${record.statusLabel}${partnerPart}.\n- Tiêu đề: ${record.headline}\n- Diễn biến: ${record.detail}\nHãy đưa tin tức showbiz bên ngoài này vào câu chuyện một cách tự nhiên (cuộc trò chuyện lướt qua, không khí giới giải trí hoặc phản ứng phù hợp bối cảnh hiện tại).`;
}

