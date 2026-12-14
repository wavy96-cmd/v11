import type {
  ArkState,
  ShowbizDailyRevenueReleaseItem,
  ShowbizDailyRevenueReport,
  ShowbizDailyRevenueTrackItem,
  ShowbizEconomyState,
  ShowbizPhoneState,
} from '../types/ark';
import { formatCompactCountDot, formatUsdStandard } from './currencyFormat';
import { computeActiveBeefFameMultiplier } from './showbizBeefEngine';
import { ensureShowbizEconomyState } from './showbizEconomy';
import {
  ensureReleasePerTrackStats,
  getMusicReleaseProjectLabel,
  isMultiTrackProjectRelease,
} from './showbizRegionEngine';
import { getStoryClockStamp } from './storyClock';

function quickHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Tính báo cáo doanh thu hàng ngày chi tiết theo từng bản phát hành (single, MV, mixtape/album/EP + từng track lẻ),
 * chia nguồn thu Spotify / YouTube / Apple Music & DSP khác, so sánh biến động với ngày/chu kỳ trước.
 */
export function buildDailyRevenueReportForCurrentDay(
  state: ArkState,
  phone: ShowbizPhoneState,
  options?: { cycleBump?: number },
): ShowbizDailyRevenueReport {
  const stamp = getStoryClockStamp(state.memory?.storyClock);
  const existingReports = phone.dailyRevenueReports || [];
  const sameDayExisting = existingReports.find((r) => r.dayKey === stamp.dayKey);
  const prevDayReport = existingReports.find((r) => r.dayKey !== stamp.dayKey);
  const prevReleaseMap = new Map<string, ShowbizDailyRevenueReleaseItem>();
  for (const item of prevDayReport?.releases || sameDayExisting?.releases || []) {
    prevReleaseMap.set(item.releaseId, item);
  }

  const beefMult = computeActiveBeefFameMultiplier(phone).multiplier;
  const dailyBoard = phone.economy?.billboardDaily || [];
  const turnCount = (state.turns || []).length;
  const cycleIndex =
    (sameDayExisting?.cycleIndex || 0) + (options?.cycleBump ? 1 : 0) || 1;
  const now = Date.now();

  const releases: ShowbizDailyRevenueReleaseItem[] = (
    phone.musicReleases || []
  ).map((rel) => {
    const h = quickHash(
      `${rel.id}|${stamp.dayKey}|t${turnCount}|c${cycleIndex}`,
    );
    // Tìm biến động stream từ Billboard Ngày nếu có
    const dailyEntry = dailyBoard.find(
      (b) =>
        b.releaseId === rel.id ||
        b.title.toLowerCase() === rel.title.toLowerCase(),
    );
    const chartMomentum =
      dailyEntry && typeof dailyEntry.streamDeltaPct === 'number'
        ? Math.max(0.75, Math.min(1.45, 1 + dailyEntry.streamDeltaPct / 100))
        : 0.92 + ((h % 31) - 12) * 0.014;
    const combinedMult = Math.max(
      0.7,
      Math.min(2.4, chartMomentum * (1 + (beefMult - 1) * 0.45)),
    );

    const hasSpotify = (rel.distributedPlatforms || ['spotify', 'youtube']).includes(
      'spotify',
    );
    const hasYoutube = (rel.distributedPlatforms || ['spotify', 'youtube']).includes(
      'youtube',
    );

    const baseDailyStreams =
      typeof rel.spotifyDailyStreams === 'number' && rel.spotifyDailyStreams > 0
        ? rel.spotifyDailyStreams
        : Math.max(
            240,
            Math.round((rel.spotifyStreams || rel.viewsCount || 1200) * 0.14),
          );
    const dailyStreams = Math.max(
      120,
      Math.round(baseDailyStreams * combinedMult),
    );
    const dailyViews = Math.max(
      80,
      Math.round(
        Math.max(rel.viewsCount * 0.09, dailyStreams * 0.42) * combinedMult,
      ),
    );

    // Mức chia bản quyền thực tế theo nền tảng (USD / 1 lượt nghe)
    const spotifyUsd = hasSpotify
      ? Math.max(2, Number((dailyStreams * 0.0041).toFixed(2)))
      : 0;
    const youtubeUsd = hasYoutube
      ? Math.max(1, Number((dailyViews * 0.0023).toFixed(2)))
      : Number((dailyViews * 0.0011).toFixed(2));
    const appleOtherUsd = Math.max(
      1,
      Number((dailyStreams * 0.0024).toFixed(2)),
    );

    let trackBreakdown: ShowbizDailyRevenueTrackItem[] | undefined;
    if (isMultiTrackProjectRelease(rel)) {
      const tracks = ensureReleasePerTrackStats(rel);
      const totalTrackStreams =
        tracks.reduce(
          (sum, tr) => sum + Math.max(1, tr.spotifyDailyStreams || tr.spotifyStreams || 1),
          0,
        ) || 1;
      trackBreakdown = tracks.map((tr, tIdx) => {
        const share =
          Math.max(1, tr.spotifyDailyStreams || tr.spotifyStreams || 1) /
          totalTrackStreams;
        const tStreams = Math.max(40, Math.round(dailyStreams * share));
        const tSpot = Number((spotifyUsd * share).toFixed(2));
        const tYt = Number((youtubeUsd * share).toFixed(2));
        const tApp = Number((appleOtherUsd * share).toFixed(2));
        const tTot = Number((tSpot + tYt + tApp).toFixed(2));
        const tPrevShift = ((quickHash(`${tr.id}|${stamp.dayKey}|${tIdx}`) % 27) - 11) / 100;
        return {
          trackId: tr.id,
          trackTitle: tr.title,
          spotifyUsd: tSpot,
          youtubeUsd: tYt,
          appleOtherUsd: tApp,
          totalUsd: tTot,
          streamsDelta: Math.round(tStreams * tPrevShift),
        };
      });
    }

    const totalUsd = Number((spotifyUsd + youtubeUsd + appleOtherUsd).toFixed(2));
    const prevRec = prevReleaseMap.get(rel.id);
    const prevDayTotalUsd = prevRec
      ? prevRec.totalUsd
      : Number(
          (totalUsd * (0.86 + ((h % 29) * 0.01))).toFixed(2),
        );
    const deltaUsd = Number((totalUsd - prevDayTotalUsd).toFixed(2));
    const deltaPct =
      prevDayTotalUsd > 0
        ? Number(((deltaUsd / prevDayTotalUsd) * 100).toFixed(1))
        : 0;

    return {
      releaseId: rel.id,
      title: rel.title,
      artistName: rel.artistName,
      releaseType: rel.releaseType,
      distributorName: rel.distributorName || 'DistroKid',
      spotifyUsd,
      youtubeUsd,
      appleOtherUsd,
      totalUsd,
      prevDayTotalUsd,
      deltaUsd,
      deltaPct,
      dailyStreams,
      dailyViews,
      ...(trackBreakdown ? { trackBreakdown } : {}),
    };
  });

  const spotifyTotalUsd = Number(
    releases.reduce((s, r) => s + r.spotifyUsd, 0).toFixed(2),
  );
  const youtubeTotalUsd = Number(
    releases.reduce((s, r) => s + r.youtubeUsd, 0).toFixed(2),
  );
  const appleOtherTotalUsd = Number(
    releases.reduce((s, r) => s + r.appleOtherUsd, 0).toFixed(2),
  );
  const totalUsd = Number(
    (spotifyTotalUsd + youtubeTotalUsd + appleOtherTotalUsd).toFixed(2),
  );
  const prevTotalUsd = prevDayReport
    ? prevDayReport.totalUsd
    : Number(
        releases.reduce((s, r) => s + r.prevDayTotalUsd, 0).toFixed(2),
      );
  const deltaUsd = Number((totalUsd - prevTotalUsd).toFixed(2));
  const deltaPct =
    prevTotalUsd > 0
      ? Number(((deltaUsd / prevTotalUsd) * 100).toFixed(1))
      : 0;

  return {
    id: sameDayExisting?.id || `rev_day_${stamp.dayKey}`,
    dayKey: stamp.dayKey,
    dateLabel: stamp.dateLabel,
    cycleIndex,
    totalUsd,
    prevTotalUsd,
    deltaUsd,
    deltaPct,
    spotifyTotalUsd,
    youtubeTotalUsd,
    appleOtherTotalUsd,
    releases,
    creditedToBalance: Boolean(sameDayExisting?.creditedToBalance),
    createdAt: now,
  };
}

/**
 * Cập nhật báo cáo doanh thu cho ngày hiện tại, tuỳ chọn chốt & cộng thẳng vào số dư + sao kê ngân hàng (không cộng trùng cùng ngày).
 */
export function syncDailyMusicRevenueReport(
  state: ArkState,
  phone: ShowbizPhoneState,
  options?: { creditToBank?: boolean; forceRecalc?: boolean },
): {
  nextPhone: ShowbizPhoneState;
  report: ShowbizDailyRevenueReport;
  creditedNowUsd: number;
  summary: string;
} {
  const stamp = getStoryClockStamp(state.memory?.storyClock);
  const existing = phone.dailyRevenueReports || [];
  const sameDay = existing.find((r) => r.dayKey === stamp.dayKey);

  if (
    sameDay &&
    !options?.forceRecalc &&
    !(options?.creditToBank && !sameDay.creditedToBalance)
  ) {
    return {
      nextPhone: phone,
      report: sameDay,
      creditedNowUsd: 0,
      summary: `Doanh thu ngày ${stamp.dateLabel} đã được ghi nhận (${formatUsdStandard(sameDay.totalUsd)}).`,
    };
  }

  const report = buildDailyRevenueReportForCurrentDay(state, phone, {
    cycleBump: options?.forceRecalc ? 1 : 0,
  });

  let creditedNowUsd = 0;
  let nextEconomy: ShowbizEconomyState = ensureShowbizEconomyState(state, phone);
  let nextReleases = phone.musicReleases || [];

  const shouldCredit =
    Boolean(options?.creditToBank) &&
    !report.creditedToBalance &&
    report.totalUsd >= 1;

  if (shouldCredit) {
    creditedNowUsd = Math.round(report.totalUsd);
    report.creditedToBalance = true;
    const now = Date.now();
    nextEconomy = {
      ...nextEconomy,
      personalBalanceUsd: nextEconomy.personalBalanceUsd + creditedNowUsd,
      transactions: [
        {
          id: `sb_tx_daily_rev_${stamp.dayKey}_${now}`,
          account: 'personal' as const,
          type: 'income' as const,
          amountUsd: creditedNowUsd,
          title: `Doanh thu bản quyền nhạc ngày ${stamp.dateLabel}`,
          note: `Spotify ${formatUsdStandard(report.spotifyTotalUsd)} · YouTube ${formatUsdStandard(report.youtubeTotalUsd)} · Apple/Khác ${formatUsdStandard(report.appleOtherTotalUsd)} (${report.releases.length} sản phẩm)`,
          createdAt: now,
        },
        ...(nextEconomy.transactions || []),
      ].slice(0, 60),
    };

    const gainByRelease = new Map(
      report.releases.map((r) => [r.releaseId, r]),
    );
    nextReleases = nextReleases.map((rel) => {
      const revItem = gainByRelease.get(rel.id);
      if (!revItem) return rel;
      const gain = Math.round(revItem.totalUsd);
      return {
        ...rel,
        royaltyEarnedUsd: (rel.royaltyEarnedUsd || 0) + gain,
        royaltyPaidUsd: (rel.royaltyPaidUsd || 0) + gain,
        spotifyDailyStreams: revItem.dailyStreams,
      };
    });
  }

  const nextReports = [
    report,
    ...existing.filter((r) => r.dayKey !== stamp.dayKey),
  ].slice(0, 30);

  return {
    nextPhone: {
      ...phone,
      musicReleases: nextReleases,
      economy: nextEconomy,
      dailyRevenueReports: nextReports,
      lastDailyRevenueDayKey: stamp.dayKey,
      stateRevision: (phone.stateRevision || 0) + 1,
    },
    report,
    creditedNowUsd,
    summary: shouldCredit
      ? `Đã chốt & cộng ${formatUsdStandard(creditedNowUsd)} doanh thu phân phối ngày ${stamp.dateLabel} vào tài khoản cá nhân!`
      : `Đã cập nhật báo cáo doanh thu ngày ${stamp.dateLabel}: ${formatUsdStandard(report.totalUsd)} (${report.deltaPct >= 0 ? '+' : ''}${report.deltaPct}% so với hôm trước).`,
  };
}

export function buildDailyRevenueStoryBridgePrompt(
  report: ShowbizDailyRevenueReport,
  mcName: string,
): string {
  const topReleases = report.releases
    .slice(0, 4)
    .map(
      (r) =>
        `  • "${r.title}" (${getMusicReleaseProjectLabel(r.releaseType)} · ${r.distributorName}): ${formatUsdStandard(r.totalUsd)} (${r.deltaPct >= 0 ? '+' : ''}${r.deltaPct}%) — ${formatCompactCountDot(r.dailyStreams)} stream Spotify, ${formatCompactCountDot(r.dailyViews)} view YT`,
    )
    .join('\n');
  return `[Báo cáo Doanh thu Phân phối Âm nhạc — Ngày ${report.dateLabel}]
- Tổng doanh thu trong ngày của ${mcName}: ${formatUsdStandard(report.totalUsd)} (${report.deltaUsd >= 0 ? '+' : '-'}${formatUsdStandard(Math.abs(report.deltaUsd))} · ${report.deltaPct >= 0 ? '+' : ''}${report.deltaPct}% so với ngày trước)
- Cơ cấu nền tảng: Spotify ${formatUsdStandard(report.spotifyTotalUsd)} · YouTube ${formatUsdStandard(report.youtubeTotalUsd)} · Apple Music & DSP khác ${formatUsdStandard(report.appleOtherTotalUsd)}
- Chi tiết sản phẩm nổi bật:
${topReleases || '  • Chưa có sản phẩm phát hành'}
Hãy đưa số liệu doanh thu phân phối nhạc ngày ${report.dateLabel} này vào diễn biến truyện (khi ${mcName}, quản lý hoặc ekip kiểm tra báo cáo tài chính/royalty).`;
}
