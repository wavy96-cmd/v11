import React, {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  BadgeCheck,
  BarChart3,
  Bitcoin,
  Building2,
  Camera,
  ChevronDown,
  ChevronUp,
  Disc3,
  FileSignature,
  Flame,
  Globe2,
  Lock,
  Music2,
  Plus,
  RefreshCw,
  Search,
  Share2,
  TrendingDown,
  TrendingUp,
  User,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import type {
  ArkState,
  ShowbizBankAccountMode,
  ShowbizCelebrityRelationshipRecord,
  ShowbizEconomyState,
  ShowbizInstagramAccountCategory,
  ShowbizInstagramRankEntry,
  ShowbizMarketAsset,
  ShowbizMusicChartBoard,
  ShowbizMusicChartEntry,
  ShowbizPhoneState,
  ShowbizRegionId,
} from '../types/ark';
import {
  formatCompactCountDot,
  parseFormattedMoney,
} from '../utils/currencyFormat';
import {
  addTrackToShowbizChart,
  computeInitialBrandSharePriceUsd,
  computeShowbizNetWorthSummary,
  executeShowbizMarketTrade,
  formatSignedPct,
  formatUsd,
  formatVisualImageMetaSummary,
  foundMainShowbizCompany,
  makeCompanyTicker,
  refreshShowbizChartsAndMarket,
  syncBillboardDailyByStoryCycle,
} from '../utils/showbizEconomy';
import { useResolvedMediaUrl } from '../hooks/useResolvedMediaUrl';
import { normalizeCharacterKey } from '../utils/characterUtils';
import {
  type ArtistProfileTarget,
  batchFetchSongCoverUrls,
  isValidItunesCoverUrl,
} from '../utils/showbizArtistProfile';
import {
  buildInstagramRankStoryPrompt,
  getInstagramCategoryMeta,
  syncInstagramTop100Board,
} from '../utils/showbizInstagramChart';
import {
  getShowbizMcProfile,
  isChartEntryOwnedByMain,
} from '../utils/showbizPhone';
import { useHorizontalDragScroll } from '../utils/useHorizontalDragScroll';
import { useScrollActiveTabIntoView } from '../utils/useScrollActiveTabIntoView';
import {
  buildRegionMusicChartTop100,
  ensureReleasePerTrackStats,
  getMusicReleaseProjectLabel,
  getShowbizRegionMeta,
  isMultiTrackProjectRelease,
  resolveShowbizRegion,
} from '../utils/showbizRegionEngine';
import {
  createChartShareSocialPost,
  findArtistRelationshipRecord,
  getCelebrityRelationshipStatusMeta,
  syncShowbizEcosystemFull,
} from '../utils/showbizSyncEngine';
import { getStoryClockStamp } from '../utils/storyClock';
import { CurrencyInput } from './CurrencyInput';
import { VirtualList } from './VirtualList';

export type MarketSubTab =
  | 'billboard'
  | 'billboard_daily'
  | 'melon'
  | 'albums'
  | 'instagram'
  | 'stock'
  | 'crypto';
type DailyMoveFilter = 'all' | 'up' | 'down';
type ChartLimitMode = 10 | 25 | 100;
type IgLimitMode = 25 | 50 | 100;
type IgCategoryFilter =
  | 'all'
  | 'media_all'
  | 'entertainment_magazine'
  | 'news_broadcast'
  | ShowbizInstagramAccountCategory;
type IgFollowerRangeFilter =
  | 'all'
  | 'gt_100m'
  | 'gt_50m'
  | 'gt_10m'
  | '1m_10m'
  | 'gt_1m';

interface ShowbizChartsMarketAppProps {
  state: ArkState;
  phone: ShowbizPhoneState;
  economy: ShowbizEconomyState;
  requestedSubTab?: MarketSubTab | null;
  onClearRequestedSubTab?: () => void;
  onOpenContracts?: () => void;
  onOpenArtistProfile?: (target: ArtistProfileTarget) => void;
  onUpdateEconomy: (
    updater: (prev: ShowbizEconomyState) => ShowbizEconomyState,
  ) => void;
  onUpdatePhone?: (
    updater: (prev: ShowbizPhoneState) => ShowbizPhoneState,
  ) => void;
  onBridgeToStory: (storyPrompt: string) => void;
  onShowBanner?: (text: string, type?: 'info' | 'err') => void;
}

const MiniSparkline: React.FC<{ points: number[]; positive: boolean }> = React.memo(({
  points,
  positive,
}) => {
  const safe = points.length >= 2 ? points : [1, 1];
  const min = Math.min(...safe);
  const max = Math.max(...safe);
  const span = max - min || 1;
  const w = 64;
  const h = 24;
  const coords = safe
    .map((val, idx) => {
      const x = (idx / (safe.length - 1)) * w;
      const y = h - 3 - ((val - min) / span) * (h - 6);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const stroke = positive ? '#34d399' : '#fb7185';
  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      fill="none"
      aria-hidden="true"
      className="shrink-0 overflow-visible"
    >
      <polyline
        points={coords}
        fill="none"
        stroke={stroke}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
});

const ChartTrackCover: React.FC<{
  src?: string;
  title: string;
}> = React.memo(({ src, title }) => {
  const { resolvedUrl } = useResolvedMediaUrl(src, {
    keyHint: `sb_chart_cov_${title.slice(0, 16)}`,
    pageIndex: null,
    kind: 'misc',
    enabled: Boolean(src),
  });
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed((prev) => (prev ? false : prev));
  }, [resolvedUrl]);

  if (resolvedUrl && !failed) {
    return (
      <div className="aspect-square h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-slate-900 ring-1 ring-white/15">
        <img
          src={resolvedUrl}
          alt={title}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-[50%_18%]"
        />
      </div>
    );
  }
  return (
    <div className="flex aspect-square h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-slate-800 via-slate-900 to-sky-950 text-sky-300 ring-1 ring-white/12">
      <Disc3 className="h-4.5 w-4.5" />
    </div>
  );
});
ChartTrackCover.displayName = 'ChartTrackCover';

function carryChartCovers(
  prevList: ShowbizMusicChartEntry[],
  nextList: ShowbizMusicChartEntry[],
): ShowbizMusicChartEntry[] {
  const bySig = new Map<string, string>();
  for (const item of prevList) {
    if (isValidItunesCoverUrl(item.coverUrl)) {
      bySig.set(
        `${normalizeCharacterKey(item.title)}::${normalizeCharacterKey(item.artist)}`,
        item.coverUrl.trim(),
      );
    }
  }
  return nextList.map((item) => {
    if (isValidItunesCoverUrl(item.coverUrl)) return item;
    const sig = `${normalizeCharacterKey(item.title)}::${normalizeCharacterKey(item.artist)}`;
    const kept = bySig.get(sig);
    if (kept) return { ...item, coverUrl: kept };
    if (item.coverUrl) {
      const { coverUrl: _drop, ...rest } = item;
      return rest;
    }
    return item;
  });
}

function formatSignedStreamDelta(delta: number): string {
  if (delta === 0) return '0';
  const sign = delta > 0 ? '+' : '-';
  return `${sign}${formatCompactCountDot(Math.abs(delta))}`;
}

const MusicChartRow: React.FC<{
  entry: ShowbizMusicChartEntry;
  isOwnedByMain?: boolean;
  coverSrc?: string;
  relRecord?: ShowbizCelebrityRelationshipRecord;
  onBridge: (entry: ShowbizMusicChartEntry) => void;
  onShare?: (entry: ShowbizMusicChartEntry) => void;
}> = React.memo(({ entry, isOwnedByMain, coverSrc, relRecord, onBridge, onShare }) => {
  const delta = entry.prevRank - entry.rank;
  const isUp = delta > 0;
  const isDown = delta < 0;
  const isDailyBoard = entry.board === 'billboard_daily';
  const streamDelta =
    typeof entry.streamDelta === 'number'
      ? entry.streamDelta
      : typeof entry.dailyStreams === 'number' &&
          typeof entry.prevDailyStreams === 'number'
        ? entry.dailyStreams - entry.prevDailyStreams
        : 0;
  const streamDeltaPct =
    typeof entry.streamDeltaPct === 'number'
      ? entry.streamDeltaPct
      : typeof entry.prevDailyStreams === 'number' && entry.prevDailyStreams > 0
        ? Number(((streamDelta / entry.prevDailyStreams) * 100).toFixed(1))
        : 0;
  const isStreamUp = streamDelta > 0;
  const isStreamDown = streamDelta < 0;
  const relMeta =
    relRecord && relRecord.status !== 'single_private'
      ? getCelebrityRelationshipStatusMeta(relRecord.status)
      : null;
  return (
    <div
      className={`flex items-center gap-2.5 border-b border-white/[0.05] px-3 py-2 transition-colors hover:bg-white/[0.03] ${
        isOwnedByMain
          ? 'bg-emerald-500/[0.08]'
          : entry.isStoryArtist
            ? 'bg-sky-500/[0.04]'
            : ''
      }`}
    >
      <div className="flex w-9 shrink-0 flex-col items-center justify-center text-center">
        <span
          className={`text-sm font-bold leading-none tabular-nums ${
            entry.rank === 1
              ? 'text-amber-300'
              : entry.rank <= 3
                ? 'text-sky-200'
                : 'text-slate-200'
          }`}
        >
          {entry.rank}
        </span>
        <span
          className={`mt-1 text-[10px] font-semibold tabular-nums ${
            isUp
              ? 'text-emerald-400'
              : isDown
                ? 'text-rose-400'
                : 'text-slate-500'
          }`}
        >
          {isUp ? `▲ ${delta}` : isDown ? `▼ ${Math.abs(delta)}` : '—'}
        </span>
      </div>

      <ChartTrackCover src={coverSrc} title={entry.title} />

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="truncate text-[12.5px] font-bold text-slate-50">
            {entry.title}
          </span>
          {entry.board === 'albums' && (
            <span className="shrink-0 rounded bg-amber-500/20 px-1.5 py-0.5 text-[9.5px] font-bold text-amber-200 ring-1 ring-inset ring-amber-400/30">
              {getMusicReleaseProjectLabel(entry.releaseType)}
              {entry.trackCount && entry.trackCount > 0
                ? ` · ${entry.trackCount} bài`
                : ''}
            </span>
          )}
          {entry.featuringArtist && (
            <span className="shrink-0 rounded bg-fuchsia-500/20 px-1 py-0.5 text-[9.5px] font-bold text-fuchsia-200">
              ft. {entry.featuringArtist}
            </span>
          )}
          {isOwnedByMain ? (
            <span className="shrink-0 text-[10px] font-bold text-emerald-300">
              ★ Của bạn
            </span>
          ) : entry.isStoryArtist ? (
            <span className="shrink-0 text-[10px] font-semibold text-sky-300/80">
              ★ Nghệ sĩ save
            </span>
          ) : null}
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10.5px] text-slate-400">
          <span className="truncate font-medium text-slate-200">
            {entry.artist}
          </span>
          {relMeta && relRecord && (
            <span
              title={`${relRecord.statusLabel}${relRecord.partnerName ? ` · ${relRecord.partnerName}` : ''}`}
              className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold leading-none ${relMeta.badgeClass}`}
            >
              {relMeta.compactTag}
            </span>
          )}
          <span>·</span>
          <span className="font-semibold text-slate-100 tabular-nums">
            {entry.streamsLabel}
          </span>
          {isDailyBoard && (
            <span
              title={
                typeof entry.prevDailyStreams === 'number'
                  ? `Chu kỳ trước: ${formatCompactCountDot(entry.prevDailyStreams)}/ngày → Chu kỳ này: ${formatCompactCountDot(entry.dailyStreams || 0)}/ngày`
                  : 'Biến động stream chu kỳ này'
              }
              className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[9.5px] font-bold leading-none tabular-nums ring-1 ring-inset ${
                isStreamUp
                  ? 'bg-emerald-500/18 text-emerald-300 ring-emerald-400/35'
                  : isStreamDown
                    ? 'bg-rose-500/18 text-rose-300 ring-rose-400/35'
                    : 'bg-white/[0.06] text-slate-300 ring-white/[0.1]'
              }`}
            >
              <span>
                {isStreamUp ? '▲' : isStreamDown ? '▼' : '•'}{' '}
                {formatSignedStreamDelta(streamDelta)}
              </span>
              <span className="opacity-85">
                ({formatSignedPct(streamDeltaPct)})
              </span>
            </span>
          )}
          <span>·</span>
          <span className="tabular-nums">Đỉnh #{entry.peakRank}</span>
          <span>·</span>
          <span className="tabular-nums">
            {isDailyBoard
              ? `${entry.daysOnChart || entry.weeksOnChart} ngày`
              : `${entry.weeksOnChart} tuần`}
          </span>
        </div>
        {entry.parentReleaseTitle && entry.board !== 'albums' && (
          <p className="mt-0.5 truncate text-[10px] text-indigo-300/90">
            Từ {getMusicReleaseProjectLabel(entry.releaseType)} “{entry.parentReleaseTitle}” (xếp hạng bài riêng)
          </p>
        )}
        {entry.storyNote && (
          <p className="mt-0.5 truncate text-[10px] text-sky-300/90">
            {entry.storyNote}
          </p>
        )}
      </div>

      {isDailyBoard && entry.streamHistory && entry.streamHistory.length >= 2 && (
        <div
          className="hidden shrink-0 items-center sm:flex"
          title="Xu hướng stream qua các chu kỳ cập nhật gần nhất"
        >
          <MiniSparkline
            points={entry.streamHistory}
            positive={!isStreamDown}
          />
        </div>
      )}

      <div className="flex shrink-0 items-center gap-1">
        {onShare && (
          <button
            type="button"
            onClick={() => onShare(entry)}
            title="Chia sẻ bài hát & thứ hạng về trang cá nhân MXH"
            className="inline-flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center rounded-xl bg-sky-500/12 px-2 text-[11px] font-semibold text-sky-200 ring-1 ring-inset ring-sky-400/25 transition-colors hover:bg-sky-500/25 hover:text-sky-50"
          >
            <Share2 className="h-3.5 w-3.5 shrink-0" />
          </button>
        )}
        <button
          type="button"
          onClick={() => onBridge(entry)}
          title="Đưa thứ hạng ca khúc này vào mạch truyện"
          className="inline-flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center rounded-xl bg-white/[0.05] px-2 text-[11px] font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.08] transition-colors hover:bg-emerald-500/20 hover:text-emerald-100 hover:ring-emerald-400/35"
        >
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
        </button>
      </div>
    </div>
  );
});
MusicChartRow.displayName = 'MusicChartRow';

const InstagramRankAvatar: React.FC<{
  src?: string;
  name: string;
}> = React.memo(({ src, name }) => {
  const { resolvedUrl } = useResolvedMediaUrl(src, {
    keyHint: `sb_ig_av_${name.slice(0, 18)}`,
    pageIndex: null,
    kind: 'misc',
    enabled: Boolean(src),
  });
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [resolvedUrl]);

  const initials = useMemo(() => {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }, [name]);

  if (resolvedUrl && !failed) {
    return (
      <div className="aspect-square h-10 w-10 shrink-0 overflow-hidden rounded-full bg-slate-900 ring-1 ring-white/15">
        <img
          src={resolvedUrl}
          alt={name}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-[50%_18%]"
        />
      </div>
    );
  }

  return (
    <div className="flex aspect-square h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-slate-800 via-slate-900 to-rose-950 text-[11px] font-bold text-slate-200 ring-1 ring-white/12">
      {initials}
    </div>
  );
});
InstagramRankAvatar.displayName = 'InstagramRankAvatar';

const InstagramRankRow: React.FC<{
  entry: ShowbizInstagramRankEntry;
  avatarSrc?: string;
  relRecord?: ShowbizCelebrityRelationshipRecord;
  onOpenProfile?: (entry: ShowbizInstagramRankEntry) => void;
  onBridge: (entry: ShowbizInstagramRankEntry) => void;
}> = React.memo(({ entry, avatarSrc, relRecord, onOpenProfile, onBridge }) => {
  const catMeta = getInstagramCategoryMeta(entry.category);
  const relMeta =
    relRecord && relRecord.status !== 'single_private'
      ? getCelebrityRelationshipStatusMeta(relRecord.status)
      : null;

  return (
    <div
      className={`flex items-center gap-2.5 border-b border-white/[0.05] px-3 py-2.5 transition-colors hover:bg-white/[0.03] ${
        entry.isMain
          ? 'bg-rose-500/12 ring-1 ring-inset ring-rose-400/35'
          : entry.isStoryNpc
            ? 'bg-sky-500/[0.06]'
            : ''
      }`}
    >
      <div className="flex w-9 shrink-0 flex-col items-center justify-center text-center">
        <span
          className={`text-sm font-extrabold leading-none tabular-nums ${
            entry.rank === 1
              ? 'text-amber-300'
              : entry.rank <= 3
                ? 'text-rose-200'
                : entry.rank <= 10
                  ? 'text-sky-200'
                  : 'text-slate-200'
          }`}
        >
          {entry.rank}
        </span>
        <span className="mt-1 text-[9px] font-semibold text-slate-500 tabular-nums">
          TOP
        </span>
      </div>

      {onOpenProfile ? (
        <button
          type="button"
          onClick={() => onOpenProfile(entry)}
          className="shrink-0 rounded-full transition-opacity hover:opacity-90"
          title={`Xem trang cá nhân ${entry.name}`}
        >
          <InstagramRankAvatar src={avatarSrc} name={entry.name} />
        </button>
      ) : (
        <InstagramRankAvatar src={avatarSrc} name={entry.name} />
      )}

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1">
          {onOpenProfile ? (
            <button
              type="button"
              onClick={() => onOpenProfile(entry)}
              className="truncate text-left text-[12.5px] font-bold text-slate-50 hover:text-sky-300"
            >
              {entry.name}
            </button>
          ) : (
            <span className="truncate text-[12.5px] font-bold text-slate-50">
              {entry.name}
            </span>
          )}
          {entry.verified && (
            <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-sky-400" />
          )}
          {entry.isMain && (
            <span className="shrink-0 rounded bg-rose-500/25 px-1.5 py-0.5 text-[9.5px] font-bold text-rose-100">
              ★ Bạn
            </span>
          )}
          {entry.isStoryNpc && (
            <span className="shrink-0 text-[10px] font-bold text-sky-300">
              ★ Trong save
            </span>
          )}
          <span
            className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold leading-none ${catMeta.badgeClass}`}
          >
            {catMeta.shortLabel}
          </span>
          {relMeta && relRecord && !entry.isMain && (
            <span
              title={`${relRecord.statusLabel}${relRecord.partnerName ? ` · ${relRecord.partnerName}` : ''}`}
              className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold leading-none ${relMeta.badgeClass}`}
            >
              {relMeta.compactTag}
            </span>
          )}
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[10.5px] text-slate-400">
          <span className="truncate font-medium text-sky-300/90">
            {entry.handle}
          </span>
          <span>·</span>
          <span className="font-bold text-slate-100 tabular-nums">
            {formatCompactCountDot(entry.followers)} follow
          </span>
          {entry.countryOrMarket && (
            <>
              <span>·</span>
              <span className="truncate text-slate-400">
                {entry.countryOrMarket}
              </span>
            </>
          )}
        </div>
        {entry.roleNote && (
          <p className="mt-0.5 truncate text-[10px] text-slate-400">
            {entry.roleNote}
          </p>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-1">
        {onOpenProfile && (
          <button
            type="button"
            onClick={() => onOpenProfile(entry)}
            title="Xem hồ sơ / trang cá nhân"
            className="inline-flex min-h-[34px] min-w-[34px] shrink-0 items-center justify-center rounded-xl bg-sky-500/12 px-2 text-[11px] font-semibold text-sky-200 ring-1 ring-inset ring-sky-400/25 transition-colors hover:bg-sky-500/25 hover:text-sky-50"
          >
            <User className="h-3.5 w-3.5 shrink-0" />
          </button>
        )}
        <button
          type="button"
          onClick={() => onBridge(entry)}
          title="Đưa thông tin thứ hạng Instagram này vào mạch truyện"
          className="inline-flex min-h-[34px] min-w-[34px] shrink-0 items-center justify-center rounded-xl bg-white/[0.05] px-2 text-[11px] font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.08] transition-colors hover:bg-rose-500/20 hover:text-rose-100 hover:ring-rose-400/35"
        >
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
        </button>
      </div>
    </div>
  );
});
InstagramRankRow.displayName = 'InstagramRankRow';

export const ShowbizChartsMarketApp: React.FC<ShowbizChartsMarketAppProps> = React.memo(({
  state,
  phone,
  economy,
  requestedSubTab,
  onClearRequestedSubTab,
  onOpenContracts,
  onOpenArtistProfile,
  onUpdateEconomy,
  onUpdatePhone,
  onBridgeToStory,
  onShowBanner,
}) => {
  const mc = useMemo(
    () => getShowbizMcProfile(state),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      state.player,
      state.companions,
      state.activeCompanionId,
      state.activeStoryCompanionId,
      state.portraitBank?.portraits,
      state.showbizPhone?.customDisplayName,
      state.showbizPhone?.customHandle,
    ],
  );
  const [subTab, setSubTab] = useState<MarketSubTab>(
    requestedSubTab || 'billboard',
  );
  const subTabsRef = useScrollActiveTabIntoView(subTab);
  const subTabsDrag = useHorizontalDragScroll(subTabsRef);
  useEffect(() => {
    if (requestedSubTab) {
      setSubTab(requestedSubTab);
      onClearRequestedSubTab?.();
    }
  }, [requestedSubTab, onClearRequestedSubTab]);

  const [chartLimit, setChartLimit] = useState<ChartLimitMode>(10);
  const [chartQuery, setChartQuery] = useState('');
  const deferredChartQuery = useDeferredValue(chartQuery);
  const [dailyMoveFilter, setDailyMoveFilter] =
    useState<DailyMoveFilter>('all');
  const [igLimit, setIgLimit] = useState<IgLimitMode>(25);
  const [igQuery, setIgQuery] = useState('');
  const deferredIgQuery = useDeferredValue(igQuery);
  const [igCategoryFilter, setIgCategoryFilter] =
    useState<IgCategoryFilter>('all');
  const [igFollowerRange, setIgFollowerRange] =
    useState<IgFollowerRangeFilter>('all');
  const [shareTarget, setShareTarget] = useState<ShowbizMusicChartEntry | null>(
    null,
  );
  const [shareCaption, setShareCaption] = useState('');
  /** Cho phép chuyển xem nguồn chart khu vực khác (VD: Melon Hàn Quốc) mà không ghi đè môi trường gốc của nhân vật */
  const [viewedChartRegion, setViewedChartRegion] = useState<
    'default' | ShowbizRegionId
  >('default');

  const activeRegion = useMemo(
    () => resolveShowbizRegion(state, phone),
    [state, phone],
  );
  const regionMeta = useMemo(
    () => getShowbizRegionMeta(activeRegion),
    [activeRegion],
  );

  const effectiveViewedRegion: ShowbizRegionId =
    viewedChartRegion === 'default' ? activeRegion : viewedChartRegion;
  const viewedRegionMeta = useMemo(
    () => getShowbizRegionMeta(effectiveViewedRegion),
    [effectiveViewedRegion],
  );
  const isViewingAlternateRegion =
    subTab === 'melon' && effectiveViewedRegion !== activeRegion;

  // Release track form
  const [releaseOpen, setReleaseOpen] = useState(false);
  const [trackTitle, setTrackTitle] = useState('');
  const [trackArtist, setTrackArtist] = useState(mc.name);
  const [trackNote, setTrackNote] = useState('');

  // Found company & IPO form (only when company not yet founded)
  const defaultCompanyMeta = useMemo(
    () => makeCompanyTicker(mc.name || mc.realName),
    [mc.name, mc.realName],
  );
  const [foundFormOpen, setFoundFormOpen] = useState(false);
  const [companyNameDraft, setCompanyNameDraft] = useState(
    economy.companyName || defaultCompanyMeta.companyName,
  );
  const [companyTickerDraft, setCompanyTickerDraft] = useState(
    economy.companyTicker || defaultCompanyMeta.ticker,
  );
  const [seedCapitalDraft, setSeedCapitalDraft] = useState<number>(0);

  const companyFounded = Boolean(economy.companyFounded);
  const estimatedIpoUsd = useMemo(
    () =>
      computeInitialBrandSharePriceUsd(
        state,
        phone,
        companyNameDraft || economy.companyName || defaultCompanyMeta.companyName,
      ),
    [state, phone, companyNameDraft, economy.companyName, defaultCompanyMeta.companyName],
  );

  // Trade ticket state
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);
  const [tradeSide, setTradeSide] = useState<'buy' | 'sell'>('buy');
  const [tradeAccount, setTradeAccount] =
    useState<ShowbizBankAccountMode>('personal');
  const [tradeQtyDraft, setTradeQtyDraft] = useState<string>('10');

  useEffect(() => {
    if (!companyFounded && tradeAccount === 'company') {
      setTradeAccount('personal');
    }
  }, [companyFounded, tradeAccount]);

  const netWorth = useMemo(
    () => computeShowbizNetWorthSummary(economy),
    [economy],
  );

  const holdingsByAssetId = useMemo(() => {
    const map = new Map(economy.holdings.map((h) => [h.assetId, h]));
    return map;
  }, [economy.holdings]);

  const alternateRegionalChart = useMemo(() => {
    if (subTab !== 'melon' || effectiveViewedRegion === activeRegion) {
      return null;
    }
    const baseEntries = buildRegionMusicChartTop100(
      'melon',
      effectiveViewedRegion,
    );
    const cutoffDaily = viewedRegionMeta.spotifyRegional100CutoffDaily;
    // Tuân thủ nghiêm ngặt quy tắc chống ưu tiên: chỉ ghép bài của Main nếu lượng nghe ngày thực tế >= mốc #100 của thị trường đang xem
    const qualifyingMainEntries: Array<{
      entry: ShowbizMusicChartEntry;
      daily: number;
    }> = [];
    for (const rel of phone.musicReleases || []) {
      const weeks = Math.max(
        1,
        Math.ceil((Date.now() - rel.createdAt) / (7 * 86_400_000)),
      );
      if (isMultiTrackProjectRelease(rel)) {
        // Không gom Mixtape/Album/EP thành 1 cục trên BXH bài hát — xét riêng từng track
        const projectLabel = getMusicReleaseProjectLabel(rel.releaseType);
        const tracks = ensureReleasePerTrackStats(rel);
        for (const tr of tracks) {
          const daily =
            typeof tr.spotifyDailyStreams === 'number' &&
            tr.spotifyDailyStreams > 0
              ? Math.round(tr.spotifyDailyStreams)
              : Math.round((tr.spotifyStreams || tr.viewsCount || 0) * 0.14);
          if (daily >= cutoffDaily) {
            const streamsLabel =
              effectiveViewedRegion === 'kpop_korea'
                ? `${formatCompactCountDot(Math.round(daily * 0.28))} ULs`
                : `${formatCompactCountDot(daily)}/ngày`;
            qualifyingMainEntries.push({
              daily,
              entry: {
                id: `melon_alt_${effectiveViewedRegion}_mc_${rel.id}_${tr.id}`,
                board: 'melon',
                rank: 100,
                prevRank: 100,
                peakRank: 100,
                weeksOnChart: weeks,
                title: tr.title,
                artist: rel.artistName,
                ...(tr.featuredArtist ? { featuringArtist: tr.featuredArtist } : {}),
                isStoryArtist: true,
                isMcTrack: true,
                releaseId: rel.id,
                trackId: tr.id,
                parentReleaseTitle: rel.title,
                releaseType: rel.releaseType,
                streamsLabel,
                trendScore: Math.min(
                  99,
                  Math.max(40, Math.round(52 + daily / (cutoffDaily * 0.12))),
                ),
                storyNote: `Track #${tr.trackNumber} từ ${projectLabel} "${rel.title}" đủ ngưỡng stream trên ${viewedRegionMeta.regionalChartTitle}`,
              },
            });
          }
        }
        continue;
      }

      const daily =
        typeof rel.spotifyDailyStreams === 'number' &&
        rel.spotifyDailyStreams > 0
          ? Math.round(rel.spotifyDailyStreams)
          : Math.round((rel.spotifyStreams || rel.viewsCount || 0) * 0.14);
      if (daily >= cutoffDaily) {
        const streamsLabel =
          effectiveViewedRegion === 'kpop_korea'
            ? `${formatCompactCountDot(Math.round(daily * 0.28))} ULs`
            : `${formatCompactCountDot(daily)}/ngày`;
        qualifyingMainEntries.push({
          daily,
          entry: {
            id: `melon_alt_${effectiveViewedRegion}_mc_${rel.id}`,
            board: 'melon',
            rank: 100,
            prevRank: 100,
            peakRank: 100,
            weeksOnChart: weeks,
            title: rel.title,
            artist: rel.artistName,
            ...(rel.featuringArtist ? { featuringArtist: rel.featuringArtist } : {}),
            isStoryArtist: true,
            isMcTrack: true,
            releaseId: rel.id,
            releaseType: rel.releaseType,
            streamsLabel,
            trendScore: Math.min(99, Math.max(40, Math.round(52 + daily / (cutoffDaily * 0.12)))),
            storyNote: `Đủ ngưỡng stream thực tế để góp mặt trên ${viewedRegionMeta.regionalChartTitle}`,
          },
        });
      }
    }

    if (qualifyingMainEntries.length === 0) {
      return baseEntries;
    }

    const combined = [
      ...baseEntries.map((e, idx) => ({
        entry: e,
        score: e.trendScore || 100 - idx,
      })),
      ...qualifyingMainEntries.map((q) => ({
        entry: q.entry,
        score: q.entry.trendScore,
      })),
    ];
    combined.sort((a, b) => b.score - a.score);
    return combined.slice(0, 100).map((item, idx) => ({
      ...item.entry,
      rank: idx + 1,
      peakRank: Math.min(item.entry.peakRank || idx + 1, idx + 1),
    }));
  }, [
    subTab,
    effectiveViewedRegion,
    activeRegion,
    viewedRegionMeta.spotifyRegional100CutoffDaily,
    viewedRegionMeta.regionalChartTitle,
    phone.musicReleases,
  ]);

  const currentStoryClockStamp = useMemo(
    () => getStoryClockStamp(state.memory?.storyClock),
    [state.memory?.storyClock],
  );
  const currentDailyCycleKey = `${currentStoryClockStamp.dayKey}::t${(state.turns || []).length}`;
  const lastAutoSyncedDailyCycleRef = useRef<string>('');

  // Tự động đồng bộ Billboard Ngày ngay khi chu kỳ truyện (lượt truyện hoặc ngày trong truyện) tiến lên
  useEffect(() => {
    const isAnyMusicChartTab =
      subTab === 'billboard' ||
      subTab === 'billboard_daily' ||
      subTab === 'melon' ||
      subTab === 'albums';
    if (!isAnyMusicChartTab) return;
    const hasDailyData =
      Array.isArray(economy.billboardDaily) &&
      economy.billboardDaily.length >= 80 &&
      economy.billboardDaily.some(
        (e) => typeof e.dailyStreams === 'number' && e.dailyStreams > 0,
      );
    const needsSync =
      !hasDailyData ||
      economy.lastDailyBillboardCycleKey !== currentDailyCycleKey;
    if (!needsSync) {
      lastAutoSyncedDailyCycleRef.current = currentDailyCycleKey;
      return;
    }
    if (lastAutoSyncedDailyCycleRef.current === currentDailyCycleKey) {
      return;
    }
    lastAutoSyncedDailyCycleRef.current = currentDailyCycleKey;

    if (onUpdatePhone) {
      onUpdatePhone((prevPhone) => {
        const prevEco = prevPhone.economy || economy;
        const res = syncBillboardDailyByStoryCycle(state, prevPhone);
        if (!res.updated) return prevPhone;
        const ecoWithCovers: ShowbizEconomyState = {
          ...res.economy,
          billboard: carryChartCovers(
            prevEco.billboard || [],
            res.economy.billboard || [],
          ),
          billboardDaily: carryChartCovers(
            prevEco.billboardDaily || [],
            res.economy.billboardDaily || [],
          ),
          melon: carryChartCovers(prevEco.melon || [], res.economy.melon || []),
          albums: carryChartCovers(
            prevEco.albums || [],
            res.economy.albums || [],
          ),
        };
        return {
          ...prevPhone,
          economy: ecoWithCovers,
        };
      });
    } else {
      onUpdateEconomy((prevEco) => {
        const res = syncBillboardDailyByStoryCycle(state, {
          ...phone,
          economy: prevEco,
        });
        if (!res.updated) return prevEco;
        return {
          ...res.economy,
          billboard: carryChartCovers(
            prevEco.billboard || [],
            res.economy.billboard || [],
          ),
          billboardDaily: carryChartCovers(
            prevEco.billboardDaily || [],
            res.economy.billboardDaily || [],
          ),
          melon: carryChartCovers(prevEco.melon || [], res.economy.melon || []),
          albums: carryChartCovers(
            prevEco.albums || [],
            res.economy.albums || [],
          ),
        };
      });
    }
  }, [
    currentDailyCycleKey,
    economy,
    onUpdateEconomy,
    onUpdatePhone,
    phone,
    state,
    subTab,
  ]);

  const activeChartEntries: ShowbizMusicChartEntry[] = useMemo(() => {
    if (subTab === 'billboard') return economy.billboard;
    if (subTab === 'billboard_daily') {
      return economy.billboardDaily && economy.billboardDaily.length > 0
        ? economy.billboardDaily
        : buildRegionMusicChartTop100('billboard_daily', activeRegion);
    }
    if (subTab === 'melon') {
      return alternateRegionalChart || economy.melon;
    }
    if (subTab === 'albums') {
      return economy.albums && economy.albums.length > 0
        ? economy.albums
        : buildRegionMusicChartTop100('albums', activeRegion);
    }
    return [];
  }, [
    subTab,
    economy.billboard,
    economy.billboardDaily,
    economy.melon,
    economy.albums,
    alternateRegionalChart,
    activeRegion,
  ]);

  const dailyChartStats = useMemo(() => {
    if (subTab !== 'billboard_daily') return null;
    let risersCount = 0;
    let fallersCount = 0;
    let totalDailyStreams = 0;
    let totalStreamDelta = 0;
    let topGainer: ShowbizMusicChartEntry | null = null;
    let topGainerPct = -Infinity;
    for (const e of activeChartEntries) {
      const daily = e.dailyStreams || 0;
      const d =
        typeof e.streamDelta === 'number'
          ? e.streamDelta
          : typeof e.dailyStreams === 'number' &&
              typeof e.prevDailyStreams === 'number'
            ? e.dailyStreams - e.prevDailyStreams
            : 0;
      const pct =
        typeof e.streamDeltaPct === 'number'
          ? e.streamDeltaPct
          : e.prevDailyStreams && e.prevDailyStreams > 0
            ? Number(((d / e.prevDailyStreams) * 100).toFixed(1))
            : 0;
      totalDailyStreams += daily;
      totalStreamDelta += d;
      if (d > 0) risersCount += 1;
      else if (d < 0) fallersCount += 1;
      if (pct > topGainerPct) {
        topGainerPct = pct;
        topGainer = e;
      }
    }
    return {
      totalCount: activeChartEntries.length,
      risersCount,
      fallersCount,
      totalDailyStreams,
      totalStreamDelta,
      topGainer,
      topGainerPct: Number.isFinite(topGainerPct) ? topGainerPct : 0,
    };
  }, [activeChartEntries, subTab]);

  const filteredChartEntries = useMemo(() => {
    let base = activeChartEntries;
    if (subTab === 'billboard_daily' && dailyMoveFilter !== 'all') {
      base = base.filter((e) => {
        const d =
          typeof e.streamDelta === 'number'
            ? e.streamDelta
            : typeof e.dailyStreams === 'number' &&
                typeof e.prevDailyStreams === 'number'
              ? e.dailyStreams - e.prevDailyStreams
              : 0;
        return dailyMoveFilter === 'up' ? d > 0 : d < 0;
      });
    }
    const q = deferredChartQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter((e) =>
      `${e.title} ${e.artist} ${e.featuringArtist || ''} ${e.rank}`
        .toLowerCase()
        .includes(q),
    );
  }, [activeChartEntries, dailyMoveFilter, deferredChartQuery, subTab]);

  const visibleChartEntries = useMemo(() => {
    if (
      deferredChartQuery.trim() ||
      (subTab === 'billboard_daily' && dailyMoveFilter !== 'all')
    ) {
      return filteredChartEntries;
    }
    return filteredChartEntries.slice(0, chartLimit);
  }, [
    filteredChartEntries,
    chartLimit,
    dailyMoveFilter,
    deferredChartQuery,
    subTab,
  ]);

  const mainChartEntry = useMemo(() => {
    return (
      activeChartEntries.find((e) =>
        isChartEntryOwnedByMain(e, state, phone),
      ) || null
    );
  }, [activeChartEntries, phone, state]);

  const storyChartAchievements = useMemo(
    () => phone.storyChartAchievements || [],
    [phone.storyChartAchievements],
  );

  // Huy hiệu xếp hạng tổng hợp của Main: chỉ tính bài thực sự thuộc Main, không gán nhầm bài của nghệ sĩ khác (như Justin Bieber)
  const mainBestStandingBadge = useMemo<{
    ranked: boolean;
    label: string;
    detail?: string;
  }>(() => {
    if (mainChartEntry) {
      return {
        ranked: true,
        label: `${mc.name}: #${mainChartEntry.rank}/100`,
        detail: `"${mainChartEntry.title}"`,
      };
    }
    const isMcChart = (entry: ShowbizMusicChartEntry) =>
      isChartEntryOwnedByMain(entry, state, phone);
    const otherAlbum = (economy.albums || []).find(isMcChart);
    if (otherAlbum) {
      return {
        ranked: true,
        label: `${mc.name}: #${otherAlbum.rank} BXH Album/Mixtape`,
        detail: `"${otherAlbum.title}"`,
      };
    }
    const otherDaily = (economy.billboardDaily || []).find(isMcChart);
    if (otherDaily) {
      return {
        ranked: true,
        label: `${mc.name}: #${otherDaily.rank} Billboard Ngày`,
        detail: `"${otherDaily.title}"`,
      };
    }
    const otherBb = (economy.billboard || []).find(isMcChart);
    if (otherBb) {
      return {
        ranked: true,
        label: `${mc.name}: #${otherBb.rank} Billboard`,
        detail: `"${otherBb.title}"`,
      };
    }
    const otherReg = (economy.melon || []).find(isMcChart);
    if (otherReg) {
      return {
        ranked: true,
        label: `${mc.name}: #${otherReg.rank} Khu vực`,
        detail: `"${otherReg.title}"`,
      };
    }
    if (storyChartAchievements.length > 0) {
      const topAch = storyChartAchievements[0];
      return {
        ranked: true,
        label: `${mc.name}: #${topAch.rank} ${topAch.chartName}`,
        detail: `"${topAch.title}"`,
      };
    }
    const mcTrending = (phone.trendingVideos || []).find((v) => v.isMcRelated);
    if (mcTrending) {
      return {
        ranked: true,
        label: `${mc.name}: #${mcTrending.rank} Trending`,
        detail: mcTrending.title,
      };
    }
    const rankedAlbumRel = (phone.musicReleases || []).find(
      (r) => typeof r.albumChartCurrentRank === 'number' && r.albumChartCurrentRank >= 1,
    );
    if (rankedAlbumRel?.albumChartCurrentRank) {
      return {
        ranked: true,
        label: `${mc.name}: #${rankedAlbumRel.albumChartCurrentRank} Album/Mixtape`,
        detail: `"${rankedAlbumRel.title}"`,
      };
    }
    const rankedRel = (phone.musicReleases || []).find(
      (r) => typeof r.billboardCurrentRank === 'number' && r.billboardCurrentRank >= 1,
    );
    if (rankedRel?.billboardCurrentRank) {
      return {
        ranked: true,
        label: `${mc.name}: #${rankedRel.billboardCurrentRank} Billboard`,
        detail: `"${rankedRel.title}"`,
      };
    }
    return {
      ranked: false,
      label: `${mc.name}: Ngoài Top 100`,
    };
  }, [
    mainChartEntry,
    mc.name,
    mc.realName,
    economy.albums,
    economy.billboardDaily,
    economy.billboard,
    economy.melon,
    storyChartAchievements,
    phone.trendingVideos,
    phone.musicReleases,
  ]);

  const filteredAssets: ShowbizMarketAsset[] = useMemo(() => {
    if (subTab === 'stock') {
      return economy.marketAssets.filter((a) => a.kind === 'stock');
    }
    if (subTab === 'crypto') {
      return economy.marketAssets.filter((a) => a.kind === 'crypto');
    }
    return [];
  }, [economy.marketAssets, subTab]);

  const handleRefresh = () => {
    if (subTab === 'instagram') {
      const synced = syncInstagramTop100Board(state, phone);
      onUpdatePhone?.((prev) => syncInstagramTop100Board(state, prev).nextPhone);
      onShowBanner?.(
        synced.mainRank
          ? `Đã đồng bộ Top 100 Instagram Followers (${mc.name} hạng #${synced.mainRank}/100 · ${formatCompactCountDot(synced.mainFollowers)} follow).`
          : `Đã đồng bộ Top 100 Instagram Followers (${mc.name}: ${formatCompactCountDot(synced.mainFollowers)} follow · mốc #100 là ${formatCompactCountDot(synced.threshold100)}).`,
        'info',
      );
      return;
    }
    const scope =
      subTab === 'billboard' ||
      subTab === 'billboard_daily' ||
      subTab === 'melon' ||
      subTab === 'albums'
        ? 'charts'
        : 'market';

    let syncSummary = '';
    let latestDailyCycleLabel = '';
    if (scope === 'charts' && onUpdatePhone) {
      onUpdatePhone((prevPhone) => {
        const prevEco = prevPhone.economy || economy;
        const refreshed = refreshShowbizChartsAndMarket(state, prevPhone, 'charts');
        latestDailyCycleLabel = refreshed.lastDailyBillboardCycleLabel || '';
        const ecoWithCovers: ShowbizEconomyState = {
          ...refreshed,
          billboard: carryChartCovers(
            prevEco.billboard || [],
            refreshed.billboard || [],
          ),
          billboardDaily: carryChartCovers(
            prevEco.billboardDaily || [],
            refreshed.billboardDaily || [],
          ),
          melon: carryChartCovers(prevEco.melon || [], refreshed.melon || []),
          albums: carryChartCovers(
            prevEco.albums || [],
            refreshed.albums || [],
          ),
        };
        const synced = syncShowbizEcosystemFull(
          state,
          { ...prevPhone, economy: ecoWithCovers },
          { refreshCharts: false, reason: 'charts_refresh' },
        );
        syncSummary = synced.summary;
        return synced.nextPhone;
      });
    } else {
      onUpdateEconomy((prev) => {
        const refreshed = refreshShowbizChartsAndMarket(state, phone, scope);
        latestDailyCycleLabel = refreshed.lastDailyBillboardCycleLabel || '';
        if (scope !== 'charts') return refreshed;
        return {
          ...refreshed,
          billboard: carryChartCovers(
            prev.billboard || [],
            refreshed.billboard || [],
          ),
          billboardDaily: carryChartCovers(
            prev.billboardDaily || [],
            refreshed.billboardDaily || [],
          ),
          melon: carryChartCovers(prev.melon || [], refreshed.melon || []),
          albums: carryChartCovers(prev.albums || [], refreshed.albums || []),
        };
      });
    }

    if (scope === 'charts') {
      // Force re-scan of all chart entries lacking a valid iTunes coverUrl
      fetchedChartCoverIdsRef.current.clear();
      forceRetryCoversRef.current = true;
      setMcItunesMissedIds((prev) => (prev.size > 0 ? new Set() : prev));
      setAltPreviewCovers((prev) => {
        const cleaned: Record<string, string> = {};
        for (const [k, v] of Object.entries(prev)) {
          if (isValidItunesCoverUrl(v)) cleaned[k] = v;
        }
        return cleaned;
      });
      setCoverRefreshNonce((n) => n + 1);
    }

    onShowBanner?.(
      scope === 'charts'
        ? subTab === 'billboard_daily'
          ? `Đã chốt chu kỳ Billboard Ngày${latestDailyCycleLabel ? ` (${latestDailyCycleLabel})` : ''} — biến động tăng/giảm stream đã cập nhật theo nhịp truyện.`
          : syncSummary
            ? `Đã đồng bộ BXH & toàn bộ hệ sinh thái: ${syncSummary}`
            : 'Đã làm mới BXH âm nhạc & đang quét lại ảnh bìa iTunes.'
        : 'Đã cập nhật bảng giá Chứng khoán & Coin theo nhịp thị trường.',
      'info',
    );
  };

  const handleAddTrack = () => {
    const board: ShowbizMusicChartBoard =
      subTab === 'billboard_daily'
        ? 'billboard_daily'
        : subTab === 'melon'
          ? 'melon'
          : subTab === 'albums'
            ? 'albums'
            : 'billboard';
    const title = trackTitle.trim();
    const artist = (trackArtist.trim() || mc.name).trim();
    if (!title) {
      onShowBanner?.(
        board === 'albums'
          ? 'Hãy nhập tên Album / Mixtape muốn đưa lên BXH.'
          : 'Hãy nhập tên ca khúc muốn đưa lên BXH.',
        'err',
      );
      return;
    }
    const artistNorm = normalizeCharacterKey(artist);
    const isManualMcTrack =
      Boolean(artistNorm) &&
      (mcNameKeys.has(artistNorm) ||
        artist
          .split(/\s*(?:&|feat\.?|ft\.?|x|,|\+)\s*/i)
          .some((part) => mcNameKeys.has(normalizeCharacterKey(part))));
    let syncNote = '';
    if (onUpdatePhone) {
      onUpdatePhone((prevPhone) => {
        const prevEco = prevPhone.economy || economy;
        const withTrackEco = addTrackToShowbizChart(prevEco, {
          board,
          title,
          artist,
          isMcTrack: isManualMcTrack,
          storyNote: trackNote.trim() || undefined,
          ...(board === 'albums' ? { releaseType: 'mixtape' as const } : {}),
        });
        const synced = syncShowbizEcosystemFull(
          state,
          { ...prevPhone, economy: withTrackEco },
          { refreshCharts: false, reason: 'chart_add_track' },
        );
        syncNote = synced.deltaRoyaltyUsd >= 1 ? ` · ${synced.summary}` : '';
        return synced.nextPhone;
      });
    } else {
      onUpdateEconomy((prev) =>
        addTrackToShowbizChart(prev, {
          board,
          title,
          artist,
          isMcTrack: isManualMcTrack,
          storyNote: trackNote.trim() || undefined,
          ...(board === 'albums' ? { releaseType: 'mixtape' as const } : {}),
        }),
      );
    }
    setTrackTitle('');
    setTrackNote('');
    setReleaseOpen(false);
    const boardDisplay =
      board === 'billboard'
        ? 'Billboard Hot 100'
        : board === 'billboard_daily'
          ? 'Billboard Ngày'
          : board === 'albums'
            ? 'BXH Album / Mixtape (Billboard 200)'
            : regionMeta.regionalChartTitle;
    onShowBanner?.(
      `Đã đưa "${title}" (${artist}) lên ${boardDisplay}${syncNote}.`,
      'info',
    );
  };

  const handleSelectAsset = (asset: ShowbizMarketAsset) => {
    if (selectedAssetId === asset.id) {
      setSelectedAssetId(null);
      return;
    }
    setSelectedAssetId(asset.id);
    setTradeSide('buy');
    const defaultQty =
      asset.priceUsd >= 10000
        ? '0.1'
        : asset.priceUsd >= 500
          ? '2'
          : asset.priceUsd >= 50
            ? '10'
            : '50';
    setTradeQtyDraft(defaultQty);
  };

  const handleFoundCompany = () => {
    const res = foundMainShowbizCompany(state, phone, economy, {
      companyName: companyNameDraft || defaultCompanyMeta.companyName,
      ticker: companyTickerDraft || defaultCompanyMeta.ticker,
      seedCapitalFromPersonalUsd: seedCapitalDraft > 0 ? seedCapitalDraft : 0,
      source: 'manual',
    });
    if (!res.ok) {
      onShowBanner?.(res.error, 'err');
      return;
    }
    onUpdateEconomy(() => res.nextEconomy);
    setFoundFormOpen(false);
    setSeedCapitalDraft(0);
    setSelectedAssetId(res.stock.id);
    onShowBanner?.(
      `Đã thành lập ${res.nextEconomy.companyName} và niêm yết ${res.stock.symbol} ở giá khởi điểm ${formatUsd(res.stock.priceUsd)}.`,
      'info',
    );
  };

  const handleExecuteTrade = (asset: ShowbizMarketAsset) => {
    const effectiveAccount: ShowbizBankAccountMode =
      tradeAccount === 'company' && !companyFounded ? 'personal' : tradeAccount;
    const qty = parseFormattedMoney(tradeQtyDraft);
    const res = executeShowbizMarketTrade(economy, {
      assetId: asset.id,
      side: tradeSide,
      quantity: qty,
      account: effectiveAccount,
    });
    if (!res.ok) {
      onShowBanner?.(res.error, 'err');
      return;
    }
    onUpdateEconomy(() => res.nextEconomy);
    onShowBanner?.(res.message, 'info');
  };

  const handleBridgeChartEntry = useCallback(
    (entry: ShowbizMusicChartEntry) => {
      const boardName =
        entry.board === 'billboard'
          ? `Billboard Hot 100 (${regionMeta.shortLabel})`
          : entry.board === 'billboard_daily'
            ? `Billboard Ngày (${economy.lastDailyBillboardCycleLabel || regionMeta.shortLabel})`
            : entry.board === 'albums'
              ? `BXH Album / Mixtape · Billboard 200 (${regionMeta.shortLabel})`
              : `${viewedRegionMeta.regionalChartTitle} (${viewedRegionMeta.shortLabel})`;
      const titleKey = normalizeCharacterKey(entry.title);
      const matchedRel = (phone.musicReleases || []).find(
        (r) =>
          (entry.releaseId && r.id === entry.releaseId) ||
          normalizeCharacterKey(r.title) === titleKey ||
          (r.tracks || []).some((t) => normalizeCharacterKey(t.title) === titleKey),
      );
      const matchedTrack =
        entry.board !== 'albums' && matchedRel?.tracks?.length
          ? matchedRel.tracks.find(
              (t) =>
                (entry.trackId && t.id === entry.trackId) ||
                normalizeCharacterKey(t.title) === titleKey,
            )
          : undefined;
      const featName =
        entry.featuringArtist ||
        matchedTrack?.featuredArtist ||
        matchedRel?.featuringArtist;
      const featText = featName ? ` (ft. ${featName})` : '';
      const coverMetaStr = formatVisualImageMetaSummary(
        entry.coverMeta || matchedRel?.coverMeta,
        entry.coverDescription || matchedRel?.coverDescription,
      );
      const coverText = coverMetaStr
        ? `\n- Ảnh bìa chính thức: ${coverMetaStr} (KHÔNG tự bịa ảnh bìa khác).`
        : '';
      const trackBreakdown =
        entry.board === 'albums' && matchedRel?.tracks && matchedRel.tracks.length > 0
          ? `\n- Tracklist tách lẻ (${matchedRel.tracks.length} bài, mỗi bài có stream & thứ hạng riêng):\n${matchedRel.tracks
              .map((tr) => {
                const rankBits = [
                  tr.billboardCurrentRank ? `Billboard #${tr.billboardCurrentRank}` : '',
                  tr.spotifyGlobalRank ? `Spotify Global #${tr.spotifyGlobalRank}` : '',
                ]
                  .filter(Boolean)
                  .join(' · ');
                return `  • #${String(tr.trackNumber).padStart(2, '0')} "${tr.title}"${tr.featuredArtist ? ` ft. ${tr.featuredArtist}` : ''} — ${formatCompactCountDot(tr.spotifyStreams || 0)} stream${rankBits ? ` (${rankBits})` : ''}`;
              })
              .join('\n')}`
          : '';
      const dailyDeltaText =
        entry.board === 'billboard_daily' &&
        typeof entry.streamDelta === 'number'
          ? `, biến động chu kỳ: ${formatSignedStreamDelta(entry.streamDelta)} stream (${formatSignedPct(entry.streamDeltaPct || 0)})${
              typeof entry.prevDailyStreams === 'number'
                ? ` so với ${formatCompactCountDot(entry.prevDailyStreams)}/ngày chu kỳ trước`
                : ''
            }`
          : '';
      const fullLyric = (matchedTrack?.lyrics || matchedRel?.lyrics || '').trim();
      const lyricSection =
        entry.board !== 'albums' && fullLyric
          ? `\n- Toàn bộ lyric chính thức (nếu NPC / fan nghe nhạc, họ nghe trọn bài, phản hồi tự nhiên đa dạng theo cá tính riêng và đúng mối quan hệ trong truyện):\n${fullLyric.slice(0, 6000)}`
          : '';
      const subjectLabel =
        entry.board === 'albums'
          ? `${getMusicReleaseProjectLabel(entry.releaseType || matchedRel?.releaseType)} "${entry.title}"${entry.trackCount ? ` (${entry.trackCount} bài)` : ''}`
          : `Ca khúc "${entry.title}"${featText}${entry.parentReleaseTitle ? ` (track lẻ từ ${getMusicReleaseProjectLabel(entry.releaseType)} "${entry.parentReleaseTitle}")` : ''}`;
      onBridgeToStory(
        `[Cập nhật từ Điện thoại Showbiz — ${boardName}]\n${subjectLabel} của ${entry.artist} hiện đang giữ hạng #${entry.rank} (${entry.streamsLabel}${dailyDeltaText}, đỉnh #${entry.peakRank}). ${entry.storyNote ? `Ghi nhận: ${entry.storyNote}. ` : ''}${coverText}${trackBreakdown}${lyricSection}\nHãy đưa diễn biến bảng xếp hạng này vào mạch truyện hiện tại một cách tự nhiên.`,
      );
    },
    [
      economy.lastDailyBillboardCycleLabel,
      onBridgeToStory,
      phone.musicReleases,
      regionMeta.shortLabel,
      viewedRegionMeta.regionalChartTitle,
      viewedRegionMeta.shortLabel,
    ],
  );

  const handleOpenShareChartEntry = useCallback(
    (entry: ShowbizMusicChartEntry) => {
      setShareTarget(entry);
      setShareCaption('');
    },
    [],
  );

  const [altPreviewCovers, setAltPreviewCovers] = useState<Record<string, string>>({});
  const altPreviewCoversRef = useRef(altPreviewCovers);
  altPreviewCoversRef.current = altPreviewCovers;
  const fetchedChartCoverIdsRef = useRef<Set<string>>(new Set());
  const forceRetryCoversRef = useRef<boolean>(false);
  const [coverRefreshNonce, setCoverRefreshNonce] = useState<number>(0);
  const [mcItunesMissedIds, setMcItunesMissedIds] = useState<Set<string>>(
    () => new Set(),
  );

  const mcNameKeys = useMemo(() => {
    const set = new Set<string>();
    const n1 = normalizeCharacterKey(mc.name);
    const n2 = normalizeCharacterKey(mc.realName);
    if (n1.length >= 2) set.add(n1);
    if (n2.length >= 2) set.add(n2);
    return set;
  }, [mc.name, mc.realName]);

  const mcReleaseTitleKeys = useMemo(() => {
    const set = new Set<string>();
    for (const rel of phone.musicReleases || []) {
      const rk = normalizeCharacterKey(rel.title);
      if (rk) set.add(rk);
      for (const tr of rel.tracks || []) {
        const tk = normalizeCharacterKey(tr.title);
        if (tk) set.add(tk);
      }
    }
    return set;
  }, [phone.musicReleases]);

  const mcReleaseCoverByTitle = useMemo(() => {
    const map = new Map<string, string>();
    for (const rel of phone.musicReleases || []) {
      const cov = (rel.coverThumbData || rel.coverAvatarData || '').trim();
      if (!cov) continue;
      const rk = normalizeCharacterKey(rel.title);
      if (rk && !map.has(rk)) map.set(rk, cov);
      for (const tr of rel.tracks || []) {
        const tk = normalizeCharacterKey(tr.title);
        if (tk && !map.has(tk)) map.set(tk, cov);
      }
    }
    return map;
  }, [phone.musicReleases]);

  const mcFallbackCover = useMemo(
    () => (phone.customMcAvatarData || '').trim() || mc.avatarData || undefined,
    [phone.customMcAvatarData, mc.avatarData],
  );

  // Strictly identifies tracks actually authored/released by Main (never other "Trong save" / NPC / celebrity artists)
  const isEntryOwnedByMain = useCallback(
    (entry: ShowbizMusicChartEntry): boolean =>
      isChartEntryOwnedByMain(entry, state, phone),
    [phone, state],
  );

  const resolveEntryCover = useCallback(
    (entry: ShowbizMusicChartEntry): string | undefined => {
      // 1. Prioritize local thumbnail/cover on entry, then valid iTunes coverUrl
      if (entry.coverThumbData) return entry.coverThumbData;
      if (entry.coverAvatarData) return entry.coverAvatarData;
      if (isValidItunesCoverUrl(entry.coverUrl)) return entry.coverUrl;
      const altCover = altPreviewCovers[entry.id];
      if (isValidItunesCoverUrl(altCover)) return altCover;

      // 2. Never assign Main's avatar/cover to other artists (even if tagged isStoryArtist / "Trong save")
      if (!isEntryOwnedByMain(entry)) {
        return undefined;
      }

      // 3. Use Main's release art (immediately if available) or avatar after iTunes miss
      const relCover = mcReleaseCoverByTitle.get(
        normalizeCharacterKey(entry.title),
      );
      if (relCover) return relCover;
      if (mcItunesMissedIds.has(entry.id)) {
        return mcFallbackCover;
      }
      return undefined;
    },
    [
      altPreviewCovers,
      isEntryOwnedByMain,
      mcItunesMissedIds,
      mcReleaseCoverByTitle,
      mcFallbackCover,
    ],
  );

  const handleConfirmShareToProfile = useCallback(
    (alsoBridgeToStory: boolean) => {
      if (!shareTarget) return;
      if (!onUpdatePhone) {
        onShowBanner?.(
          'Không thể đăng về trang cá nhân lúc này vì thiếu kết nối Showbiz Phone.',
          'err',
        );
        return;
      }
      const boardLabel =
        shareTarget.board === 'billboard'
          ? 'Billboard Hot 100'
          : shareTarget.board === 'billboard_daily'
            ? 'Billboard Ngày'
            : shareTarget.board === 'albums'
              ? 'BXH Album / Mixtape (Billboard 200)'
              : viewedRegionMeta.regionalChartTitle;
      const titleKey = normalizeCharacterKey(shareTarget.title);
      const matchedRel = (phone.musicReleases || []).find(
        (r) =>
          (shareTarget.releaseId && r.id === shareTarget.releaseId) ||
          normalizeCharacterKey(r.title) === titleKey ||
          (r.tracks || []).some((t) => normalizeCharacterKey(t.title) === titleKey),
      );
      const coverSrc = resolveEntryCover(shareTarget);
      const thumbSrc =
        shareTarget.coverThumbData ||
        matchedRel?.coverThumbData ||
        (coverSrc && coverSrc.length <= 26_000 ? coverSrc : undefined);
      const fullImg =
        matchedRel?.coverAvatarData || coverSrc || thumbSrc || undefined;
      const isMine = isEntryOwnedByMain(shareTarget);

      let createdEventSummary = '';
      let postedContent = '';
      onUpdatePhone((prevPhone) => {
        const res = createChartShareSocialPost(state, prevPhone, {
          title: shareTarget.title,
          artist: shareTarget.artist,
          featuringArtist:
            shareTarget.featuringArtist || matchedRel?.featuringArtist,
          boardLabel,
          rank: shareTarget.rank,
          peakRank: shareTarget.peakRank,
          streamsLabel: shareTarget.streamsLabel,
          caption: shareCaption.trim() || undefined,
          coverImage: fullImg,
          coverThumbData: thumbSrc,
          isMcTrack: isMine,
        });
        createdEventSummary = res.eventSummary;
        postedContent = res.post.content;
        return res.nextPhone;
      });

      if (alsoBridgeToStory) {
        onBridgeToStory(
          `[Chia sẻ BXH về Trang cá nhân MXH — ${boardLabel}]\n${mc.name} vừa chia sẻ bài đăng khoe/nhắc đến "${shareTarget.title}" (${shareTarget.artist} · Hạng #${shareTarget.rank} ${boardLabel} · ${shareTarget.streamsLabel}) lên trang cá nhân:\n"${postedContent}"\nHãy lồng ghép phản ứng của fan, đồng nghiệp và mạch truyện hiện tại một cách tự nhiên.`,
        );
      }

      setShareTarget(null);
      setShareCaption('');
      onShowBanner?.(
        createdEventSummary ||
          `Đã chia sẻ "${shareTarget.title}" (#${shareTarget.rank} ${boardLabel}) về Trang cá nhân MXH!`,
        'info',
      );
    },
    [
      isEntryOwnedByMain,
      mc.name,
      onBridgeToStory,
      onShowBanner,
      onUpdatePhone,
      phone.musicReleases,
      resolveEntryCover,
      shareCaption,
      shareTarget,
      state,
      viewedRegionMeta.regionalChartTitle,
    ],
  );

  // Source 2: Auto-fetch iTunes single/album covers sequentially (3 songs/wave, 150ms delay) for ALL rows lacking valid iTunes coverUrl
  useEffect(() => {
    if (
      subTab !== 'billboard' &&
      subTab !== 'billboard_daily' &&
      subTab !== 'melon' &&
      subTab !== 'albums'
    ) {
      return;
    }
    const board: ShowbizMusicChartBoard = subTab;
    const ecoBoardKey: 'billboard' | 'billboardDaily' | 'melon' | 'albums' =
      board === 'billboard_daily' ? 'billboardDaily' : board;
    const forceRetry = forceRetryCoversRef.current;
    forceRetryCoversRef.current = false;

    const missing = visibleChartEntries
      .filter((e) => {
        if (
          isValidItunesCoverUrl(e.coverUrl) ||
          isValidItunesCoverUrl(altPreviewCoversRef.current[e.id])
        ) {
          return false;
        }
        return forceRetry || !fetchedChartCoverIdsRef.current.has(e.id);
      })
      .slice(0, forceRetry ? 60 : 36);
    if (missing.length === 0) return;

    const sigById = new Map<string, string>();
    for (const m of missing) {
      sigById.set(
        m.id,
        `${normalizeCharacterKey(m.title)}::${normalizeCharacterKey(m.artist)}`,
      );
    }

    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      for (const m of missing) {
        fetchedChartCoverIdsRef.current.add(m.id);
      }
      void batchFetchSongCoverUrls(
        missing.map((m) => ({
          id: m.id,
          title: m.title,
          artist: m.artist,
          strictArtistMatch: isEntryOwnedByMain(m),
        })),
        {
          maxCount: forceRetry ? 60 : 36,
          batchSize: 3,
          delayMs: 150,
          forceRetryMisses: forceRetry,
          shouldStop: () => cancelled,
          onChunkFound: (chunkMap) => {
            if (cancelled) return;
            if (isViewingAlternateRegion) {
              setAltPreviewCovers((prev) => ({ ...prev, ...chunkMap }));
              return;
            }
            const chunkBySig = new Map<string, string>();
            for (const [id, url] of Object.entries(chunkMap)) {
              const sig = sigById.get(id);
              if (sig) chunkBySig.set(sig, url);
            }
            onUpdateEconomy((prev) => {
              const list = prev[ecoBoardKey] || [];
              let changed = false;
              const nextList = list.map((item) => {
                const sig = `${normalizeCharacterKey(item.title)}::${normalizeCharacterKey(item.artist)}`;
                const url = chunkMap[item.id] || chunkBySig.get(sig);
                if (!url || item.coverUrl === url) return item;
                changed = true;
                return { ...item, coverUrl: url };
              });
              if (!changed) return prev;
              return { ...prev, [ecoBoardKey]: nextList };
            });
          },
        },
      ).then((foundMap) => {
        if (cancelled) return;
        const missedMainIds = missing
          .filter((m) => isEntryOwnedByMain(m) && !foundMap[m.id])
          .map((m) => m.id);
        if (missedMainIds.length > 0) {
          setMcItunesMissedIds((prev) => {
            let added = false;
            const next = new Set(prev);
            for (const id of missedMainIds) {
              if (!next.has(id)) {
                next.add(id);
                added = true;
              }
            }
            return added ? next : prev;
          });
        }
      });
    }, 120);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    subTab,
    visibleChartEntries,
    isViewingAlternateRegion,
    isEntryOwnedByMain,
    onUpdateEconomy,
    coverRefreshNonce,
  ]);

  const getChartItemKey = useCallback(
    (item: ShowbizMusicChartEntry) => item.id,
    [],
  );
  const estimateChartRowHeight = useCallback(
    () => (subTab === 'billboard_daily' ? 76 : 66),
    [subTab],
  );
  const renderChartRow = useCallback(
    (item: ShowbizMusicChartEntry) => (
      <MusicChartRow
        entry={item}
        isOwnedByMain={isEntryOwnedByMain(item)}
        coverSrc={resolveEntryCover(item)}
        relRecord={findArtistRelationshipRecord(phone, item.artist)}
        onBridge={handleBridgeChartEntry}
        onShare={onUpdatePhone ? handleOpenShareChartEntry : undefined}
      />
    ),
    [
      handleBridgeChartEntry,
      handleOpenShareChartEntry,
      isEntryOwnedByMain,
      onUpdatePhone,
      phone,
      resolveEntryCover,
    ],
  );

  const handleBridgeAsset = (asset: ShowbizMarketAsset) => {
    const holding = holdingsByAssetId.get(asset.id);
    const holdingNote = holding
      ? ` Hiện đang nắm giữ ${holding.quantity} ${asset.symbol} (giá trị khoảng ${formatUsd(holding.quantity * asset.priceUsd)}).`
      : '';
    onBridgeToStory(
      `[Cập nhật từ Điện thoại Showbiz — Thị trường ${asset.kind === 'crypto' ? 'Coin' : 'Chứng khoán'}]\nMã ${asset.symbol} (${asset.name}) đang giao dịch ở mức ${formatUsd(asset.priceUsd)} (${formatSignedPct(asset.changePct)}).${holdingNote} ${asset.storyDriver ? `Bối cảnh: ${asset.storyDriver}. ` : ''}Hãy lồng ghép thông tin thị trường này vào nhịp truyện nếu phù hợp.`,
    );
  };

  const instagramSyncSnapshot = useMemo(
    () => syncInstagramTop100Board(state, phone),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      state.player,
      state.companions,
      state.activeCompanionId,
      state.activeStoryCompanionId,
      state.portraitBank?.portraits,
      phone.creatorStats?.instaFollowers,
      phone.manualStatsOverride?.instaFollowers,
      phone.customDisplayName,
      phone.customHandle,
      phone.customMcAvatarData,
      phone.artistAvatarUrls,
      phone.contacts,
      phone.instagramTop100,
    ],
  );

  // Persist stable Top 100 Instagram Followers into phone state once initialized or when Main's IG follower count changes
  const lastIgPersistSigRef = useRef<string>('');
  useEffect(() => {
    if (!onUpdatePhone || subTab !== 'instagram') return;
    const stored = phone.instagramTop100 || [];
    const storedMain = stored.find((e) => e.isMain);
    const needsPersist =
      stored.length < 100 ||
      (storedMain?.followers ?? -1) !== instagramSyncSnapshot.mainFollowers ||
      (storedMain?.rank ?? null) !== instagramSyncSnapshot.mainRank;
    const sig = `${stored.length}|${instagramSyncSnapshot.mainFollowers}|${instagramSyncSnapshot.mainRank ?? 'out'}`;
    if (!needsPersist || lastIgPersistSigRef.current === sig) return;
    lastIgPersistSigRef.current = sig;
    onUpdatePhone((prev) => syncInstagramTop100Board(state, prev).nextPhone);
  }, [
    instagramSyncSnapshot.mainFollowers,
    instagramSyncSnapshot.mainRank,
    onUpdatePhone,
    phone.instagramTop100,
    state,
    subTab,
  ]);

  const isEntertainmentMagazineEntry = useCallback(
    (entry: ShowbizInstagramRankEntry): boolean => {
      if (entry.category !== 'media_outlet') return false;
      const text = `${entry.name} ${entry.handle} ${entry.roleNote || ''}`.toLowerCase();
      // Separate general global news / sports broadcast networks from entertainment/music/fashion magazines & showbiz outlets
      if (/\b(bbc|cnn|espn|natgeo|national geographic)\b/.test(text)) {
        return false;
      }
      return true;
    },
    [],
  );

  const matchesIgFollowerRange = useCallback(
    (followers: number, range: IgFollowerRangeFilter): boolean => {
      if (range === 'gt_100m') return followers >= 100_000_000;
      if (range === 'gt_50m') return followers >= 50_000_000;
      if (range === 'gt_10m') return followers >= 10_000_000;
      if (range === '1m_10m') {
        return followers >= 1_000_000 && followers < 10_000_000;
      }
      if (range === 'gt_1m') return followers >= 1_000_000;
      return true;
    },
    [],
  );

  const igCategoryCounts = useMemo(() => {
    const counts: Record<IgCategoryFilter, number> = {
      all: 0,
      media_all: 0,
      entertainment_magazine: 0,
      news_broadcast: 0,
      media_outlet: 0,
      journalist_host: 0,
      artist: 0,
      actor: 0,
      athlete: 0,
      creator_fashion: 0,
    };
    for (const e of instagramSyncSnapshot.entries) {
      if (!matchesIgFollowerRange(e.followers, igFollowerRange)) continue;
      counts.all += 1;
      counts[e.category] += 1;
      if (e.category === 'media_outlet' || e.category === 'journalist_host') {
        counts.media_all += 1;
      }
      if (e.category === 'media_outlet') {
        if (isEntertainmentMagazineEntry(e)) {
          counts.entertainment_magazine += 1;
        } else {
          counts.news_broadcast += 1;
        }
      }
    }
    return counts;
  }, [
    igFollowerRange,
    instagramSyncSnapshot.entries,
    isEntertainmentMagazineEntry,
    matchesIgFollowerRange,
  ]);

  const categoryFilteredInstagramEntries = useMemo(() => {
    return instagramSyncSnapshot.entries.filter((entry) => {
      if (igCategoryFilter === 'all') return true;
      if (igCategoryFilter === 'media_all') {
        return (
          entry.category === 'media_outlet' ||
          entry.category === 'journalist_host'
        );
      }
      if (igCategoryFilter === 'entertainment_magazine') {
        return isEntertainmentMagazineEntry(entry);
      }
      if (igCategoryFilter === 'news_broadcast') {
        return (
          entry.category === 'media_outlet' &&
          !isEntertainmentMagazineEntry(entry)
        );
      }
      return entry.category === igCategoryFilter;
    });
  }, [
    igCategoryFilter,
    instagramSyncSnapshot.entries,
    isEntertainmentMagazineEntry,
  ]);

  const igFollowerTierCounts = useMemo(() => {
    let gt100m = 0;
    let gt50m = 0;
    let gt10m = 0;
    let between1m10m = 0;
    let gt1m = 0;
    for (const e of categoryFilteredInstagramEntries) {
      if (e.followers >= 100_000_000) gt100m += 1;
      if (e.followers >= 50_000_000) gt50m += 1;
      if (e.followers >= 10_000_000) gt10m += 1;
      if (e.followers >= 1_000_000 && e.followers < 10_000_000) between1m10m += 1;
      if (e.followers >= 1_000_000) gt1m += 1;
    }
    return {
      all: categoryFilteredInstagramEntries.length,
      gt_100m: gt100m,
      gt_50m: gt50m,
      gt_10m: gt10m,
      '1m_10m': between1m10m,
      gt_1m: gt1m,
    };
  }, [categoryFilteredInstagramEntries]);

  const filteredInstagramEntries = useMemo(() => {
    const q = deferredIgQuery.trim().toLowerCase();
    return categoryFilteredInstagramEntries.filter((entry) => {
      if (!matchesIgFollowerRange(entry.followers, igFollowerRange)) {
        return false;
      }
      if (!q) return true;
      return (
        entry.name.toLowerCase().includes(q) ||
        entry.handle.toLowerCase().includes(q) ||
        (entry.roleNote || '').toLowerCase().includes(q) ||
        entry.categoryLabel.toLowerCase().includes(q) ||
        (entry.countryOrMarket || '').toLowerCase().includes(q) ||
        `#${entry.rank}` === q ||
        String(entry.rank) === q
      );
    });
  }, [
    categoryFilteredInstagramEntries,
    deferredIgQuery,
    igFollowerRange,
    matchesIgFollowerRange,
  ]);

  const visibleInstagramEntries = useMemo(
    () =>
      deferredIgQuery.trim()
        ? filteredInstagramEntries
        : filteredInstagramEntries.slice(0, igLimit),
    [deferredIgQuery, filteredInstagramEntries, igLimit],
  );

  const handleOpenInstagramProfile = useCallback(
    (entry: ShowbizInstagramRankEntry) => {
      if (!onOpenArtistProfile) return;
      const key = normalizeCharacterKey(entry.name);
      const avatarData =
        entry.avatarData ||
        (entry.isMain ? mc.avatarData : undefined) ||
        phone.artistAvatarUrls?.[key];
      onOpenArtistProfile({
        name: entry.name,
        handle: entry.handle,
        avatarData,
        isMc: Boolean(entry.isMain),
        roleHint: entry.roleNote || entry.categoryLabel,
      });
    },
    [mc.avatarData, onOpenArtistProfile, phone.artistAvatarUrls],
  );

  const handleBridgeInstagramEntry = useCallback(
    (entry: ShowbizInstagramRankEntry) => {
      onBridgeToStory(
        buildInstagramRankStoryPrompt(
          entry,
          mc.name,
          instagramSyncSnapshot.mainRank,
          instagramSyncSnapshot.mainFollowers,
        ),
      );
    },
    [
      instagramSyncSnapshot.mainFollowers,
      instagramSyncSnapshot.mainRank,
      mc.name,
      onBridgeToStory,
    ],
  );

  const getIgItemKey = useCallback(
    (item: ShowbizInstagramRankEntry) => item.id,
    [],
  );
  const estimateIgRowHeight = useCallback(() => 74, []);
  const renderIgRow = useCallback(
    (item: ShowbizInstagramRankEntry) => {
      const key = normalizeCharacterKey(item.name);
      const avatarSrc =
        item.avatarData ||
        (item.isMain ? mc.avatarData : undefined) ||
        phone.artistAvatarUrls?.[key];
      return (
        <InstagramRankRow
          entry={item}
          avatarSrc={avatarSrc}
          relRecord={
            item.isMain
              ? undefined
              : findArtistRelationshipRecord(phone, item.name)
          }
          onOpenProfile={
            onOpenArtistProfile ? handleOpenInstagramProfile : undefined
          }
          onBridge={handleBridgeInstagramEntry}
        />
      );
    },
    [
      handleBridgeInstagramEntry,
      handleOpenInstagramProfile,
      mc.avatarData,
      onOpenArtistProfile,
      phone,
    ],
  );

  const isChartsTab =
    subTab === 'billboard' ||
    subTab === 'billboard_daily' ||
    subTab === 'melon' ||
    subTab === 'albums';
  const isInstagramTab = subTab === 'instagram';
  const isMarketTab = subTab === 'stock' || subTab === 'crypto';

  return (
    <div className="space-y-2.5">
      {/* Header & Refresh */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#101829]/95 p-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <BarChart3 className="h-4 w-4 shrink-0 text-emerald-300" />
              <h3 className="truncate text-[13px] font-bold text-slate-50">
                {isInstagramTab
                  ? 'Top 100 Instagram Followers'
                  : subTab === 'billboard_daily'
                    ? 'Billboard Ngày · Biến động Stream'
                    : 'BXH Âm nhạc & Thị trường'}
              </h3>
            </div>
            <p className="mt-0.5 truncate text-[10.5px] text-slate-400">
              {isInstagramTab
                ? 'Bảng xếp hạng ổn định gồm nghệ sĩ, sao toàn cầu & giới truyền thông/báo chí.'
                : isChartsTab
                  ? subTab === 'billboard_daily'
                    ? `${economy.lastDailyBillboardCycleLabel || currentStoryClockStamp.dateLabel} — Stream tăng/giảm tự động theo từng chu kỳ cập nhật của truyện.`
                    : subTab === 'albums'
                      ? 'BXH riêng dành cho Album, Mixtape & EP — tách biệt hoàn toàn với BXH bài hát đơn lẻ.'
                      : economy.lastChartSummary ||
                        'Thứ hạng phản ứng theo sức nóng nghệ sĩ & diễn biến truyện.'
                  : economy.lastMarketSummary ||
                    'Giá cổ phiếu giải trí & Coin đồng bộ theo nhịp cốt truyện.'}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {isChartsTab && (
              <button
                type="button"
                onClick={() => {
                  setTrackArtist(mc.name);
                  setReleaseOpen((v) => !v);
                }}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-fuchsia-500/18 px-2.5 text-[11.5px] font-semibold text-fuchsia-100 ring-1 ring-inset ring-fuchsia-400/35 transition-colors hover:bg-fuchsia-500/28 whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5 shrink-0" />
                <span>{subTab === 'albums' ? 'Thêm Album' : 'Ra mắt bài'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleRefresh}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-emerald-500/18 px-2.5 text-[11.5px] font-semibold text-emerald-100 ring-1 ring-inset ring-emerald-400/35 transition-colors hover:bg-emerald-500/28 whitespace-nowrap"
            >
              <RefreshCw className="h-3.5 w-3.5 shrink-0" />
              <span>
                {subTab === 'billboard_daily' ? 'Cập nhật chu kỳ' : 'Làm mới'}
              </span>
            </button>
          </div>
        </div>

        {/* Sub-tab Segmented Control */}
        <div
          {...subTabsDrag}
          className="mobile-h-tabs mt-2 flex items-center gap-1 overflow-x-auto flex-nowrap whitespace-nowrap touch-pan-x scrollbar-none rounded-xl bg-[#090f1d] p-1 ring-1 ring-inset ring-white/[0.06]"
        >
          {(
            [
              { id: 'billboard', label: 'Billboard', icon: Flame },
              { id: 'billboard_daily', label: 'Billboard Ngày', icon: Activity },
              {
                id: 'melon',
                label:
                  effectiveViewedRegion === 'kpop_korea'
                    ? 'Melon 100'
                    : effectiveViewedRegion === 'vpop_vietnam'
                      ? 'V-Pop 100'
                      : effectiveViewedRegion === 'jpop_japan'
                        ? 'Japan 100'
                        : effectiveViewedRegion === 'uk_europe'
                          ? 'UK 100'
                          : 'Top Khu vực',
                icon: Music2,
              },
              { id: 'albums', label: 'Album / Mixtape', icon: Disc3 },
              { id: 'instagram', label: 'IG Top 100', icon: Camera },
              { id: 'stock', label: 'Cổ phiếu', icon: TrendingUp },
              { id: 'crypto', label: 'Coin', icon: Bitcoin },
            ] as const
          ).map((t) => {
            const active = subTab === t.id;
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                data-active={active ? 'true' : undefined}
                onClick={() => setSubTab(t.id)}
                className={`flex min-h-[36px] flex-none sm:flex-1 shrink-0 items-center justify-center gap-1 rounded-lg px-2.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? t.id === 'instagram'
                      ? 'bg-rose-500/22 text-rose-100 ring-1 ring-inset ring-rose-400/40'
                      : t.id === 'billboard_daily'
                        ? 'bg-emerald-500/22 text-emerald-100 ring-1 ring-inset ring-emerald-400/40'
                        : t.id === 'albums'
                          ? 'bg-amber-500/22 text-amber-100 ring-1 ring-inset ring-amber-400/40'
                          : 'bg-sky-500/22 text-sky-100 ring-1 ring-inset ring-sky-400/40'
                    : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* MUSIC CHARTS VIEW */}
      {isChartsTab && (
        <div className="space-y-2.5">
          {releaseOpen && (
            <div className="space-y-2.5 rounded-2xl border border-fuchsia-400/25 bg-[#12192c] p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-100">
                  {subTab === 'albums'
                    ? 'Đưa Album / Mixtape mới lên BXH Album / Mixtape'
                    : `Đưa ca khúc mới lên ${
                        subTab === 'billboard'
                          ? 'Billboard Hot 100'
                          : subTab === 'billboard_daily'
                            ? 'Billboard Ngày'
                            : regionMeta.regionalChartTitle
                      }`}
                </span>
                <button
                  type="button"
                  onClick={() => setReleaseOpen(false)}
                  className="text-[11px] font-medium text-slate-400 hover:text-slate-200"
                >
                  Đóng
                </button>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={trackTitle}
                  onChange={(e) => setTrackTitle(e.target.value)}
                  placeholder="Tên ca khúc (VD: Midnight Encore)"
                  className="min-h-[40px] w-full rounded-xl bg-[#0a1020] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-fuchsia-400/50"
                />
                <input
                  type="text"
                  value={trackArtist}
                  onChange={(e) => setTrackArtist(e.target.value)}
                  placeholder="Nghệ sĩ thể hiện"
                  className="min-h-[40px] w-full rounded-xl bg-[#0a1020] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-fuchsia-400/50"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={trackNote}
                  onChange={(e) => setTrackNote(e.target.value)}
                  placeholder="Ghi chú hiệu ứng (VD: Debut #1 sau đêm concert...)"
                  className="min-h-[40px] min-w-0 flex-1 rounded-xl bg-[#0a1020] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-fuchsia-400/50"
                />
                <button
                  type="button"
                  onClick={handleAddTrack}
                  className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl bg-fuchsia-500/28 px-4 text-xs font-semibold text-fuchsia-50 ring-1 ring-inset ring-fuchsia-400/45 hover:bg-fuchsia-500/38 whitespace-nowrap"
                >
                  <Disc3 className="h-3.5 w-3.5 shrink-0" />
                  <span>Phát hành</span>
                </button>
              </div>
            </div>
          )}

          {/* Anti-privilege & Region / Chart Source Switcher + Search & Collapse/Expand */}
          <div className="space-y-2 rounded-2xl border border-white/[0.08] bg-[#101829]/95 p-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-sky-200">
                <Globe2 className="h-3.5 w-3.5 text-sky-300" />
                <span>
                  {isViewingAlternateRegion
                    ? `Đang xem: ${viewedRegionMeta.shortLabel} (Mặc định: ${regionMeta.shortLabel})`
                    : `Thị trường mặc định: ${regionMeta.shortLabel}`}
                </span>
              </span>
              <span
                className={`rounded-lg px-2 py-0.5 text-[10.5px] font-bold tabular-nums ${
                  mainBestStandingBadge.ranked
                    ? 'bg-emerald-500/18 text-emerald-200 ring-1 ring-emerald-400/35'
                    : 'bg-white/[0.05] text-slate-300 ring-1 ring-white/[0.08]'
                }`}
                title={mainBestStandingBadge.detail}
              >
                {mainBestStandingBadge.label}
              </span>
            </div>

            {storyChartAchievements.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-amber-400/20 bg-amber-500/[0.08] px-2.5 py-1.5 text-[10.5px]">
                <Flame className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                <span className="font-semibold text-amber-200">
                  Đồng bộ từ truyện:
                </span>
                {storyChartAchievements.slice(0, 3).map((ach) => (
                  <span
                    key={ach.id}
                    className="rounded-md bg-amber-400/15 px-1.5 py-0.5 font-semibold text-amber-100 ring-1 ring-amber-300/25"
                  >
                    #{ach.rank} {ach.chartName} · {ach.title}
                  </span>
                ))}
              </div>
            )}

            {/* Chart Source / Region Switcher (Default / Melon Korea / US West / Global / UK / V-Pop / J-Pop) */}
            <div className="flex flex-wrap items-center gap-1 rounded-xl bg-[#090f1d] p-1 ring-1 ring-inset ring-white/[0.06]">
              <span className="px-1.5 text-[10px] font-semibold text-slate-400">
                Nguồn chart:
              </span>
              {(
                [
                  {
                    id: 'default' as const,
                    label: `Mặc định (${regionMeta.shortLabel})`,
                  },
                  { id: 'kpop_korea' as const, label: 'Melon · Hàn Quốc' },
                  { id: 'us_west_global' as const, label: 'US West · Apple' },
                  { id: 'global_international' as const, label: 'Global' },
                  { id: 'uk_europe' as const, label: 'UK 100' },
                  { id: 'vpop_vietnam' as const, label: 'V-Pop' },
                  { id: 'jpop_japan' as const, label: 'Japan 100' },
                ] as const
              )
                .filter(
                  (opt) => opt.id === 'default' || opt.id !== activeRegion,
                )
                .map((opt) => {
                  const isActive =
                    opt.id === 'default'
                      ? viewedChartRegion === 'default' ||
                        effectiveViewedRegion === activeRegion
                      : subTab === 'melon' && viewedChartRegion === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        if (opt.id === 'default') {
                          setViewedChartRegion('default');
                        } else {
                          setViewedChartRegion(opt.id);
                          if (subTab !== 'melon') {
                            setSubTab('melon');
                          }
                        }
                      }}
                      className={`min-h-[26px] rounded-lg px-2 text-[10px] font-semibold transition-colors whitespace-nowrap ${
                        isActive
                          ? opt.id === 'kpop_korea'
                            ? 'bg-emerald-500/25 text-emerald-100 ring-1 ring-inset ring-emerald-400/45'
                            : 'bg-sky-500/25 text-sky-100 ring-1 ring-inset ring-sky-400/40'
                          : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
            </div>

            {subTab === 'billboard_daily' && dailyChartStats && (
              <div className="space-y-2 rounded-xl border border-emerald-400/20 bg-emerald-500/[0.06] p-2.5">
                <div className="flex flex-wrap items-center justify-between gap-1.5 text-[10.5px]">
                  <span className="inline-flex items-center gap-1.5 font-bold text-emerald-200">
                    <Activity className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
                    <span>
                      {economy.lastDailyBillboardCycleLabel ||
                        `${currentStoryClockStamp.dateLabel} · Chu kỳ #${economy.dailyBillboardCycleCount || 1}`}
                    </span>
                  </span>
                  <span className="font-semibold text-slate-200 tabular-nums">
                    Top 100:{' '}
                    {formatCompactCountDot(dailyChartStats.totalDailyStreams)}
                    /ngày{' '}
                    <span
                      className={
                        dailyChartStats.totalStreamDelta >= 0
                          ? 'text-emerald-300'
                          : 'text-rose-300'
                      }
                    >
                      ({formatSignedStreamDelta(dailyChartStats.totalStreamDelta)})
                    </span>
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <div className="inline-flex rounded-xl bg-[#090f1d] p-0.5 ring-1 ring-inset ring-white/[0.08]">
                    {(
                      [
                        {
                          id: 'all' as const,
                          label: `Tất cả (${dailyChartStats.totalCount})`,
                        },
                        {
                          id: 'up' as const,
                          label: `▲ Tăng (${dailyChartStats.risersCount})`,
                        },
                        {
                          id: 'down' as const,
                          label: `▼ Giảm (${dailyChartStats.fallersCount})`,
                        },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setDailyMoveFilter(opt.id)}
                        className={`min-h-[28px] rounded-lg px-2 text-[10px] font-semibold transition-colors whitespace-nowrap tabular-nums ${
                          dailyMoveFilter === opt.id
                            ? opt.id === 'up'
                              ? 'bg-emerald-500/25 text-emerald-100'
                              : opt.id === 'down'
                                ? 'bg-rose-500/25 text-rose-100'
                                : 'bg-sky-500/25 text-sky-100'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  {dailyChartStats.topGainer && (
                    <span className="truncate text-[10px] font-semibold text-emerald-200/95 tabular-nums">
                      Bứt phá nhất: “{dailyChartStats.topGainer.title}” (
                      {formatSignedPct(dailyChartStats.topGainerPct)})
                    </span>
                  )}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-1.5">
              <div className="relative min-w-[140px] flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={chartQuery}
                  onChange={(e) => setChartQuery(e.target.value)}
                  placeholder="Tìm ca khúc, nghệ sĩ, hạng..."
                  className="min-h-[34px] w-full rounded-xl bg-[#090f1d] pr-2.5 pl-8 text-[11.5px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.09] focus:outline-none focus:ring-sky-400/45"
                />
              </div>
              <div className="inline-flex rounded-xl bg-[#090f1d] p-0.5 ring-1 ring-inset ring-white/[0.08]">
                {([10, 25, 100] as const).map((lim) => (
                  <button
                    key={lim}
                    type="button"
                    onClick={() => setChartLimit(lim)}
                    className={`min-h-[30px] rounded-lg px-2 text-[10.5px] font-semibold transition-colors whitespace-nowrap ${
                      chartLimit === lim
                        ? 'bg-sky-500/25 text-sky-100'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {lim === 100 ? 'Đủ 100' : `Top ${lim}`}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {shareTarget && (
            <div className="space-y-2 rounded-2xl border border-sky-400/35 bg-[#0e192d] p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <ChartTrackCover
                    src={resolveEntryCover(shareTarget)}
                    title={shareTarget.title}
                  />
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold text-sky-100">
                      Chia sẻ về Trang cá nhân MXH
                    </div>
                    <div className="truncate text-[11px] text-slate-300">
                      #{shareTarget.rank} · “{shareTarget.title}” — {shareTarget.artist} ({shareTarget.streamsLabel})
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShareTarget(null);
                    setShareCaption('');
                  }}
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-white/[0.08] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <input
                type="text"
                value={shareCaption}
                onChange={(e) => setShareCaption(e.target.value)}
                placeholder="Viết cảm nghĩ / caption kèm bài share (bỏ trống sẽ tự tạo caption chuẩn)..."
                className="min-h-[38px] w-full rounded-xl bg-[#070d1a] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-sky-400/50"
              />
              <div className="flex flex-wrap items-center justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => handleConfirmShareToProfile(false)}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-sky-500/25 px-3 text-[11px] font-bold text-sky-50 ring-1 ring-inset ring-sky-400/45 hover:bg-sky-500/35"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Đăng về Trang cá nhân</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleConfirmShareToProfile(true)}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-emerald-500/25 px-3 text-[11px] font-bold text-emerald-50 ring-1 ring-inset ring-emerald-400/45 hover:bg-emerald-500/35"
                >
                  <ArrowUpRight className="h-3.5 w-3.5" />
                  <span>Đăng &amp; Đưa vào truyện</span>
                </button>
              </div>
            </div>
          )}

          <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#101829]/95">
            <div className="flex items-center justify-between border-b border-white/[0.06] px-3.5 py-2.5 text-[11px] font-semibold text-slate-400">
              <span>
                {subTab === 'billboard'
                  ? `Billboard Hot 100 · ${regionMeta.shortLabel}`
                  : subTab === 'billboard_daily'
                    ? `Billboard Ngày · ${economy.lastDailyBillboardCycleLabel || regionMeta.shortLabel}`
                    : subTab === 'albums'
                      ? `BXH Album / Mixtape (Billboard 200) · ${regionMeta.shortLabel}`
                      : `${viewedRegionMeta.regionalChartTitle} · ${viewedRegionMeta.shortLabel}`}
              </span>
              <span className="tabular-nums">
                {visibleChartEntries.length}/{filteredChartEntries.length}{' '}
                {subTab === 'albums' ? 'album / mixtape' : 'ca khúc'}
              </span>
            </div>

            {visibleChartEntries.length === 0 ? (
              <div className="p-5 text-center text-xs text-slate-400">
                {subTab === 'albums'
                  ? 'Không tìm thấy album / mixtape khớp bộ lọc.'
                  : 'Không tìm thấy ca khúc khớp bộ lọc.'}
              </div>
            ) : visibleChartEntries.length <= 15 ? (
              <div>
                {visibleChartEntries.map((entry) => (
                  <MusicChartRow
                    key={entry.id}
                    entry={entry}
                    isOwnedByMain={isEntryOwnedByMain(entry)}
                    coverSrc={resolveEntryCover(entry)}
                    relRecord={findArtistRelationshipRecord(phone, entry.artist)}
                    onBridge={handleBridgeChartEntry}
                    onShare={onUpdatePhone ? handleOpenShareChartEntry : undefined}
                  />
                ))}
              </div>
            ) : (
              <VirtualList
                items={visibleChartEntries}
                getItemKey={getChartItemKey}
                estimateItemHeight={estimateChartRowHeight}
                renderItem={renderChartRow}
                scrollMode="container"
                gap={0}
                overscanPx={260}
                fallbackViewportHeight={420}
                className="max-h-[440px] overflow-y-auto"
                ariaLabel="Bảng xếp hạng âm nhạc 1 đến 100"
              />
            )}

            {!chartQuery.trim() && filteredChartEntries.length > 10 && (
              <div className="border-t border-white/[0.06] bg-[#0b1220] p-2 text-center">
                <button
                  type="button"
                  onClick={() =>
                    setChartLimit((prev) =>
                      prev === 10 ? 25 : prev === 25 ? 100 : 10,
                    )
                  }
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-white/[0.06] px-3.5 text-[11.5px] font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.1] hover:bg-white/[0.12]"
                >
                  {chartLimit < 100 ? (
                    <>
                      <ChevronDown className="h-3.5 w-3.5" />
                      <span>
                        {chartLimit === 10
                          ? `Mở rộng Top 25`
                          : `Mở rộng đầy đủ 1–${filteredChartEntries.length}`}
                      </span>
                    </>
                  ) : (
                    <>
                      <ChevronUp className="h-3.5 w-3.5" />
                      <span>Thu gọn về Top 10</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TOP 100 INSTAGRAM FOLLOWERS VIEW (CELEBRITIES + MEDIA INDUSTRY) */}
      {isInstagramTab && (
        <div className="space-y-2.5">
          {/* Pinned Main Position Summary Card */}
          <div className="space-y-2 rounded-2xl border border-rose-400/25 bg-[#101829]/95 p-3">
            <div className="flex items-center justify-between gap-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <InstagramRankAvatar src={mc.avatarData} name={mc.name} />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="truncate text-[12.5px] font-bold text-white">
                      {mc.name}
                    </span>
                    <span className="truncate text-[10.5px] font-medium text-sky-300/90">
                      {mc.handle}
                    </span>
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px] text-slate-300 tabular-nums">
                    <span className="font-bold text-rose-200">
                      {formatCompactCountDot(instagramSyncSnapshot.mainFollowers)} follow IG
                    </span>
                    <span>·</span>
                    <span>
                      {instagramSyncSnapshot.mainRank
                        ? `Đang xếp hạng #${instagramSyncSnapshot.mainRank}/100`
                        : `Cần thêm ${formatCompactCountDot(
                            Math.max(
                              0,
                              instagramSyncSnapshot.threshold100 -
                                instagramSyncSnapshot.mainFollowers,
                            ),
                          )} để vào #100`}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <span
                  className={`rounded-lg px-2 py-1 text-[10.5px] font-bold tabular-nums ${
                    instagramSyncSnapshot.mainRank
                      ? 'bg-emerald-500/20 text-emerald-100 ring-1 ring-emerald-400/35'
                      : 'bg-white/[0.06] text-slate-300 ring-1 ring-white/[0.1]'
                  }`}
                >
                  {instagramSyncSnapshot.mainRank
                    ? `#${instagramSyncSnapshot.mainRank}/100`
                    : 'Ngoài Top 100'}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    handleBridgeInstagramEntry({
                      id: 'ig_main_mc',
                      rank: instagramSyncSnapshot.mainRank ?? 101,
                      name: mc.name,
                      handle: mc.handle,
                      category: 'artist',
                      categoryLabel: 'Nghệ sĩ',
                      followers: instagramSyncSnapshot.mainFollowers,
                      isMain: true,
                    })
                  }
                  title="Đưa cột mốc Instagram của bạn vào truyện"
                  className="inline-flex min-h-[30px] items-center gap-1 rounded-lg bg-rose-500/18 px-2 text-[10px] font-semibold text-rose-100 ring-1 ring-inset ring-rose-400/30 hover:bg-rose-500/28"
                >
                  <ArrowUpRight className="h-3 w-3 shrink-0" />
                  <span className="hidden sm:inline">Vào truyện</span>
                </button>
              </div>
            </div>

            {/* Search + Limit */}
            <div className="flex flex-wrap items-center gap-1.5">
              <div className="relative min-w-[140px] flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={igQuery}
                  onChange={(e) => setIgQuery(e.target.value)}
                  placeholder="Tìm sao, báo chí, host, @handle, #hạng..."
                  className="min-h-[34px] w-full rounded-xl bg-[#090f1d] pr-2.5 pl-8 text-[11.5px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.09] focus:outline-none focus:ring-rose-400/45"
                />
              </div>
              <div className="inline-flex rounded-xl bg-[#090f1d] p-0.5 ring-1 ring-inset ring-white/[0.08]">
                {([25, 50, 100] as const).map((lim) => (
                  <button
                    key={lim}
                    type="button"
                    onClick={() => setIgLimit(lim)}
                    className={`min-h-[30px] rounded-lg px-2 text-[10.5px] font-semibold transition-colors whitespace-nowrap ${
                      igLimit === lim
                        ? 'bg-rose-500/25 text-rose-100'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {lim === 100 ? 'Đủ 100' : `Top ${lim}`}
                  </button>
                ))}
              </div>
            </div>

            {/* Follower Milestone Range Filter Chips (>100M, >50M, >10M, 1M-10M, >1M) */}
            <div className="flex flex-wrap items-center gap-1 rounded-xl bg-[#090f1d] p-1 ring-1 ring-inset ring-white/[0.06]">
              <span className="px-1.5 text-[10px] font-semibold text-slate-400">
                Followers:
              </span>
              {(
                [
                  { id: 'all', label: 'Tất cả' },
                  { id: 'gt_100m', label: '>100M' },
                  { id: 'gt_50m', label: '>50M' },
                  { id: 'gt_10m', label: '>10M' },
                  { id: '1m_10m', label: '1M–10M' },
                  { id: 'gt_1m', label: '>1M' },
                ] as const
              ).map((tier) => {
                const active = igFollowerRange === tier.id;
                const count = igFollowerTierCounts[tier.id];
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setIgFollowerRange(tier.id)}
                    className={`min-h-[26px] rounded-lg px-2 text-[10px] font-semibold tabular-nums transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-emerald-500/25 text-emerald-100 ring-1 ring-inset ring-emerald-400/45'
                        : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-200'
                    }`}
                  >
                    {tier.label} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Instagram Category Panel alongside Top 100 Instagram Followers Board */}
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-[196px_minmax(0,1fr)] md:items-start">
            {/* Dedicated Instagram Category Filter Sidebar / Mobile Strip */}
            <aside
              aria-label="Instagram Category"
              className="rounded-2xl border border-white/[0.08] bg-[#101829]/95 p-2.5"
            >
              <div className="mb-2 flex items-center justify-between gap-1.5 border-b border-white/[0.06] pb-1.5">
                <span className="text-[11px] font-bold text-slate-100">
                  Instagram Category
                </span>
                {(igCategoryFilter !== 'all' ||
                  igFollowerRange !== 'all' ||
                  igQuery.trim()) && (
                  <button
                    type="button"
                    onClick={() => {
                      setIgCategoryFilter('all');
                      setIgFollowerRange('all');
                      setIgQuery('');
                    }}
                    className="rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[9.5px] font-semibold text-slate-300 hover:bg-white/[0.12] hover:text-white"
                  >
                    Đặt lại
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1 md:flex-col md:gap-1">
                {(
                  [
                    { id: 'all', label: 'Tất cả' },
                    { id: 'artist', label: 'Nghệ sĩ' },
                    { id: 'entertainment_magazine', label: 'Tạp chí giải trí' },
                    { id: 'journalist_host', label: 'Phóng viên/Host' },
                    { id: 'creator_fashion', label: 'Nhà sáng tạo nội dung' },
                    { id: 'news_broadcast', label: 'Đài & Báo tin tức' },
                    { id: 'media_all', label: 'Toàn bộ Truyền thông' },
                    { id: 'actor', label: 'Diễn viên' },
                    { id: 'athlete', label: 'Vận động viên' },
                  ] as const
                ).map((chip) => {
                  const active = igCategoryFilter === chip.id;
                  const count = igCategoryCounts[chip.id];
                  const isMediaChip =
                    chip.id === 'media_all' ||
                    chip.id === 'entertainment_magazine' ||
                    chip.id === 'news_broadcast' ||
                    chip.id === 'journalist_host';
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => setIgCategoryFilter(chip.id)}
                      className={`inline-flex min-h-[28px] items-center justify-between gap-2 rounded-lg px-2 py-1 text-[10.5px] font-semibold tabular-nums transition-colors whitespace-nowrap md:w-full ${
                        active
                          ? isMediaChip
                            ? 'bg-amber-500/25 text-amber-100 ring-1 ring-inset ring-amber-400/45'
                            : 'bg-rose-500/25 text-rose-100 ring-1 ring-inset ring-rose-400/45'
                          : 'bg-[#090f1d] text-slate-300 ring-1 ring-inset ring-white/[0.05] hover:bg-white/[0.06] hover:text-white'
                      }`}
                    >
                      <span className="truncate">{chip.label}</span>
                      <span
                        className={`shrink-0 rounded px-1 py-0.2 text-[9.5px] ${
                          active
                            ? 'bg-black/25 text-white'
                            : 'bg-white/[0.05] text-slate-400'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Stable Top 100 Instagram Ranked Board */}
            <div className="min-w-0 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#101829]/95">
              <div className="flex items-center justify-between gap-2 border-b border-white/[0.06] bg-[#0b1220] px-3 py-2 text-[11px]">
                <span className="inline-flex items-center gap-1.5 font-bold text-slate-100">
                  <Users className="h-3.5 w-3.5 text-rose-300" />
                  <span>Top 100 Instagram Followers</span>
                </span>
                <span className="text-[10.5px] font-medium text-slate-400 tabular-nums">
                  {visibleInstagramEntries.length}/{filteredInstagramEntries.length} tài khoản
                </span>
              </div>

              {visibleInstagramEntries.length === 0 ? (
                <div className="space-y-2 p-5 text-center text-xs text-slate-400">
                  <p>Không tìm thấy tài khoản khớp bộ lọc danh mục &amp; phạm vi followers.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setIgCategoryFilter('all');
                      setIgFollowerRange('all');
                      setIgQuery('');
                    }}
                    className="inline-flex min-h-[30px] items-center rounded-lg bg-white/[0.07] px-3 text-[11px] font-semibold text-slate-200 hover:bg-white/[0.12]"
                  >
                    Xóa toàn bộ bộ lọc
                  </button>
                </div>
              ) : visibleInstagramEntries.length <= 20 ? (
                <div>
                  {visibleInstagramEntries.map((entry) => (
                    <React.Fragment key={entry.id}>
                      {renderIgRow(entry)}
                    </React.Fragment>
                  ))}
                </div>
              ) : (
                <VirtualList
                  items={visibleInstagramEntries}
                  getItemKey={getIgItemKey}
                  estimateItemHeight={estimateIgRowHeight}
                  renderItem={renderIgRow}
                  scrollMode="container"
                  gap={0}
                  overscanPx={280}
                  fallbackViewportHeight={440}
                  className="max-h-[460px] overflow-y-auto"
                  ariaLabel="Bảng xếp hạng Top 100 Instagram Followers"
                />
              )}

              {!igQuery.trim() && filteredInstagramEntries.length > 25 && (
                <div className="border-t border-white/[0.06] bg-[#0b1220] p-2 text-center">
                  <button
                    type="button"
                    onClick={() =>
                      setIgLimit((prev) =>
                        prev === 25 ? 50 : prev === 50 ? 100 : 25,
                      )
                    }
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-white/[0.06] px-3.5 text-[11.5px] font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.1] hover:bg-white/[0.12]"
                  >
                    {igLimit < 100 ? (
                      <>
                        <ChevronDown className="h-3.5 w-3.5" />
                        <span>
                          {igLimit === 25
                            ? 'Mở rộng Top 50'
                            : `Mở rộng đầy đủ 1–${filteredInstagramEntries.length}`}
                        </span>
                      </>
                    ) : (
                      <>
                        <ChevronUp className="h-3.5 w-3.5" />
                        <span>Thu gọn về Top 25</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* STOCKS & CRYPTO VIEW */}
      {isMarketTab && (
        <div className="space-y-2.5">
          {/* Compact Portfolio Strip */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/[0.07] bg-[#101829]/95 p-3">
              <div className="text-[11px] font-medium text-slate-400">
                Giá trị danh mục
              </div>
              <div className="mt-1 text-base font-bold text-slate-50 tabular-nums">
                {formatUsd(netWorth.portfolioValueUsd)}
              </div>
              <div
                className={`mt-0.5 text-[11px] font-semibold tabular-nums ${
                  netWorth.portfolioPnlUsd >= 0
                    ? 'text-emerald-400'
                    : 'text-rose-400'
                }`}
              >
                Lãi/lỗ: {formatUsd(netWorth.portfolioPnlUsd, { signed: true })}
              </div>
            </div>
            <div className="rounded-2xl border border-white/[0.07] bg-[#101829]/95 p-3">
              <div className="text-[11px] font-medium text-slate-400">
                Tiền mặt Cá nhân
              </div>
              <div className="mt-1 text-base font-bold text-sky-100 tabular-nums">
                {formatUsd(economy.personalBalanceUsd)}
              </div>
              <div className="mt-0.5 truncate text-[11px] text-slate-400">
                Sẵn sàng khớp lệnh
              </div>
            </div>
            <div className="col-span-2 rounded-2xl border border-white/[0.07] bg-[#101829]/95 p-3 sm:col-span-1">
              <div className="text-[11px] font-medium text-slate-400">
                Quỹ Công ty
              </div>
              {companyFounded ? (
                <>
                  <div className="mt-1 text-base font-bold text-amber-100 tabular-nums">
                    {formatUsd(economy.companyBalanceUsd)}
                  </div>
                  <div className="mt-0.5 truncate text-[11px] text-slate-400">
                    {economy.companyName}
                  </div>
                </>
              ) : (
                <>
                  <div className="mt-1 text-sm font-bold text-slate-300">
                    Chưa thành lập
                  </div>
                  <div className="mt-0.5 truncate text-[11px] text-slate-500">
                    Mở khi lập công ty
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Company IPO Gate Card (Brand stock only lists after company is founded) */}
          {subTab === 'stock' && !companyFounded && (
            <div className="space-y-2.5 rounded-2xl border border-amber-400/22 bg-[#11192a]/95 p-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-200">
                    <Lock className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                    <span className="truncate">
                      Cổ phiếu thương hiệu của {mc.name} chưa niêm yết
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                    Mã cổ phiếu riêng chỉ mở giao dịch sau khi bạn thành lập công ty hoặc hãng đĩa trong truyện. Giá IPO khởi điểm dự kiến theo sức ảnh hưởng hiện tại:{' '}
                    <span className="font-bold text-emerald-300 tabular-nums">
                      {formatUsd(estimatedIpoUsd)}
                    </span>{' '}
                    <span className="text-slate-400">
                      (tăng/giảm theo BXH, danh tiếng &amp; hợp đồng).
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCompanyNameDraft(
                      economy.companyName || defaultCompanyMeta.companyName,
                    );
                    setCompanyTickerDraft(
                      economy.companyTicker || defaultCompanyMeta.ticker,
                    );
                    setFoundFormOpen((v) => !v);
                  }}
                  className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl bg-amber-500/20 px-3 text-[11.5px] font-semibold text-amber-100 ring-1 ring-inset ring-amber-400/35 transition-colors hover:bg-amber-500/30 whitespace-nowrap"
                >
                  <Building2 className="h-3.5 w-3.5 shrink-0" />
                  <span>{foundFormOpen ? 'Đóng mẫu' : 'Thành lập công ty'}</span>
                </button>
              </div>

              {foundFormOpen && (
                <div className="space-y-2 border-t border-white/[0.07] pt-2.5">
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <input
                      type="text"
                      value={companyNameDraft}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCompanyNameDraft(val);
                        if (!companyTickerDraft) {
                          setCompanyTickerDraft(makeCompanyTicker(val).ticker);
                        }
                      }}
                      placeholder={`Tên công ty (VD: ${defaultCompanyMeta.companyName})`}
                      className="min-h-[38px] w-full rounded-xl bg-[#090f1d] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-amber-400/50 sm:col-span-2"
                    />
                    <input
                      type="text"
                      value={companyTickerDraft}
                      onChange={(e) =>
                        setCompanyTickerDraft(
                          e.target.value
                            .toUpperCase()
                            .replace(/[^A-Z0-9]/g, '')
                            .slice(0, 6),
                        )
                      }
                      placeholder={`Mã (VD: ${defaultCompanyMeta.ticker})`}
                      className="min-h-[38px] w-full rounded-xl bg-[#090f1d] px-3 text-xs font-bold uppercase tracking-wide text-amber-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-amber-400/50"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="min-w-[160px] flex-1">
                      <CurrencyInput
                        value={seedCapitalDraft}
                        onChangeValue={setSeedCapitalDraft}
                        placeholder="Vốn góp ban đầu từ Cá nhân (tùy chọn, VD: 5.000)"
                        className="min-h-[38px] w-full rounded-xl bg-[#090f1d] px-3 text-xs font-semibold text-slate-100 tabular-nums placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-amber-400/50"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleFoundCompany}
                      className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-emerald-500/24 px-3.5 text-xs font-bold text-emerald-50 ring-1 ring-inset ring-emerald-400/45 transition-colors hover:bg-emerald-500/34 whitespace-nowrap"
                    >
                      <TrendingUp className="h-3.5 w-3.5 shrink-0" />
                      <span>Mở công ty &amp; IPO {formatUsd(estimatedIpoUsd)}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Asset Ticker Board */}
          <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#101829]/95">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] px-3.5 py-2.5 text-[11px] font-semibold text-slate-400">
              <span>
                {subTab === 'stock'
                  ? companyFounded
                    ? 'Cổ phiếu Thương hiệu & Tập đoàn Giải trí'
                    : 'Cổ phiếu các Tập đoàn Giải trí'
                  : 'Thị trường Coin / Tài sản số'}
              </span>
              <div className="flex items-center gap-2.5">
                {subTab === 'stock' && onOpenContracts && (
                  <button
                    type="button"
                    onClick={onOpenContracts}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-300 transition-colors hover:text-sky-200 whitespace-nowrap"
                  >
                    <FileSignature className="h-3 w-3 shrink-0" />
                    <span>Xem Hợp đồng</span>
                  </button>
                )}
                <span className="tabular-nums">Chạm mã để Mua / Bán</span>
              </div>
            </div>
            <div className="divide-y divide-white/[0.05]">
              {filteredAssets.map((asset) => {
                const isUp = asset.changePct >= 0;
                const holding = holdingsByAssetId.get(asset.id);
                const expanded = selectedAssetId === asset.id;
                const holdingValue = holding
                  ? holding.quantity * asset.priceUsd
                  : 0;
                const holdingPnl = holding
                  ? (asset.priceUsd - holding.avgCostUsd) * holding.quantity
                  : 0;

                const parsedQty = Math.max(0, parseFormattedMoney(tradeQtyDraft));
                const orderTotal = parsedQty * asset.priceUsd;
                const activeBalance =
                  tradeAccount === 'company' && companyFounded
                    ? economy.companyBalanceUsd
                    : economy.personalBalanceUsd;
                const ipoPrice =
                  asset.isStoryLinked &&
                  typeof economy.companyInitialSharePriceUsd === 'number' &&
                  economy.companyInitialSharePriceUsd > 0
                    ? economy.companyInitialSharePriceUsd
                    : null;
                const vsIpoPct =
                  ipoPrice && ipoPrice > 0
                    ? ((asset.priceUsd - ipoPrice) / ipoPrice) * 100
                    : null;

                return (
                  <div
                    key={asset.id}
                    className={
                      asset.isStoryLinked ? 'bg-amber-500/[0.045]' : ''
                    }
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectAsset(asset)}
                      className="flex min-h-[60px] w-full items-center justify-between gap-2.5 px-3.5 py-2.5 text-left transition-colors hover:bg-white/[0.035]"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[13px] font-bold tracking-tight text-slate-50">
                            {asset.symbol}
                          </span>
                          <span className="truncate text-[11.5px] text-slate-400">
                            {asset.name}
                          </span>
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[10.5px] text-slate-400">
                          <span>{asset.sector}</span>
                          {ipoPrice !== null && (
                            <>
                              <span>·</span>
                              <span className="font-medium text-amber-200/90 tabular-nums">
                                IPO {formatUsd(ipoPrice)}
                                {vsIpoPct !== null && Math.abs(vsIpoPct) >= 0.1
                                  ? ` (${formatSignedPct(vsIpoPct)})`
                                  : ''}
                              </span>
                            </>
                          )}
                          {holding && (
                            <>
                              <span>·</span>
                              <span className="font-semibold text-sky-300 tabular-nums">
                                Đang giữ: {holding.quantity} (
                                {formatUsd(holdingValue)})
                              </span>
                            </>
                          )}
                        </div>
                        {asset.storyDriver && (
                          <p className="mt-0.5 truncate text-[10.5px] text-amber-200/85">
                            {asset.storyDriver}
                          </p>
                        )}
                      </div>

                      <div className="hidden sm:block">
                        <MiniSparkline points={asset.history} positive={isUp} />
                      </div>

                      <div className="shrink-0 text-right">
                        <div className="text-[13px] font-bold text-slate-50 tabular-nums">
                          {formatUsd(asset.priceUsd)}
                        </div>
                        <div
                          className={`mt-0.5 inline-flex items-center gap-0.5 text-[11px] font-semibold tabular-nums ${
                            isUp ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {isUp ? (
                            <TrendingUp className="h-3 w-3 shrink-0" />
                          ) : (
                            <TrendingDown className="h-3 w-3 shrink-0" />
                          )}
                          <span>{formatSignedPct(asset.changePct)}</span>
                        </div>
                      </div>
                    </button>

                    {/* Inline Buy / Sell Ticket */}
                    {expanded && (
                      <div className="space-y-2.5 border-t border-white/[0.06] bg-[#0b1220] px-3.5 py-3">
                        {holding && (
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300">
                            <span className="tabular-nums">
                              Vị thế: <strong>{holding.quantity}</strong>{' '}
                              {asset.symbol} · Giá vốn{' '}
                              <strong>{formatUsd(holding.avgCostUsd)}</strong>
                            </span>
                            <span
                              className={`font-semibold tabular-nums ${
                                holdingPnl >= 0
                                  ? 'text-emerald-400'
                                  : 'text-rose-400'
                              }`}
                            >
                              P/L: {formatUsd(holdingPnl, { signed: true })}
                            </span>
                          </div>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="inline-flex rounded-xl bg-[#070c17] p-1 ring-1 ring-inset ring-white/[0.07]">
                            <button
                              type="button"
                              onClick={() => setTradeSide('buy')}
                              className={`min-h-[34px] rounded-lg px-3.5 text-xs font-semibold transition-colors ${
                                tradeSide === 'buy'
                                  ? 'bg-emerald-500/26 text-emerald-100 ring-1 ring-inset ring-emerald-400/45'
                                  : 'text-slate-400 hover:text-slate-200'
                              }`}
                            >
                              Mua vào
                            </button>
                            <button
                              type="button"
                              onClick={() => setTradeSide('sell')}
                              className={`min-h-[34px] rounded-lg px-3.5 text-xs font-semibold transition-colors ${
                                tradeSide === 'sell'
                                  ? 'bg-rose-500/26 text-rose-100 ring-1 ring-inset ring-rose-400/45'
                                  : 'text-slate-400 hover:text-slate-200'
                              }`}
                            >
                              Bán ra
                            </button>
                          </div>

                          <div className="inline-flex items-center gap-1 rounded-xl bg-[#070c17] p-1 ring-1 ring-inset ring-white/[0.07]">
                            <Wallet className="ml-1.5 h-3.5 w-3.5 text-slate-400" />
                            <button
                              type="button"
                              onClick={() => setTradeAccount('personal')}
                              className={`min-h-[32px] rounded-lg px-2.5 text-[11px] font-semibold ${
                                tradeAccount === 'personal'
                                  ? 'bg-sky-500/24 text-sky-100'
                                  : 'text-slate-400 hover:text-slate-200'
                              }`}
                            >
                              Cá nhân
                            </button>
                            <button
                              type="button"
                              disabled={!companyFounded}
                              title={
                                companyFounded
                                  ? `Giao dịch bằng quỹ ${economy.companyName}`
                                  : 'Cần thành lập công ty trước khi dùng quỹ công ty'
                              }
                              onClick={() => setTradeAccount('company')}
                              className={`min-h-[32px] rounded-lg px-2.5 text-[11px] font-semibold disabled:cursor-not-allowed disabled:opacity-40 ${
                                tradeAccount === 'company' && companyFounded
                                  ? 'bg-amber-500/24 text-amber-100'
                                  : 'text-slate-400 hover:text-slate-200'
                              }`}
                            >
                              Công ty
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="number"
                            min="0"
                            step="any"
                            value={tradeQtyDraft}
                            onChange={(e) => setTradeQtyDraft(e.target.value)}
                            placeholder="Số lượng"
                            className="min-h-[40px] w-28 rounded-xl bg-[#101829] px-3 text-xs font-semibold text-slate-100 tabular-nums ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-sky-400/50"
                          />
                          <div className="flex flex-wrap items-center gap-1">
                            {tradeSide === 'buy' ? (
                              [0.1, 0.25, 0.5].map((ratio) => {
                                const q = Number(
                                  (
                                    (activeBalance * ratio) /
                                    asset.priceUsd
                                  ).toFixed(asset.priceUsd >= 1000 ? 4 : 2),
                                );
                                return (
                                  <button
                                    key={ratio}
                                    type="button"
                                    onClick={() =>
                                      setTradeQtyDraft(String(Math.max(0, q)))
                                    }
                                    className="min-h-[34px] rounded-lg bg-white/[0.05] px-2 text-[11px] font-semibold text-slate-300 hover:bg-white/[0.1] tabular-nums"
                                  >
                                    {Math.round(ratio * 100)}%
                                  </button>
                                );
                              })
                            ) : (
                              [0.25, 0.5, 1].map((ratio) => {
                                const q = holding
                                  ? Number(
                                      (holding.quantity * ratio).toFixed(6),
                                    )
                                  : 0;
                                return (
                                  <button
                                    key={ratio}
                                    type="button"
                                    disabled={!holding}
                                    onClick={() => setTradeQtyDraft(String(q))}
                                    className="min-h-[34px] rounded-lg bg-white/[0.05] px-2 text-[11px] font-semibold text-slate-300 hover:bg-white/[0.1] disabled:opacity-40 tabular-nums"
                                  >
                                    {ratio === 1
                                      ? 'Bán hết'
                                      : `${Math.round(ratio * 100)}%`}
                                  </button>
                                );
                              })
                            )}
                          </div>
                          <div className="ml-auto text-right text-[11px] text-slate-300 tabular-nums">
                            Tổng:{' '}
                            <strong className="text-slate-50">
                              {formatUsd(orderTotal)}
                            </strong>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                          <button
                            type="button"
                            onClick={() => handleBridgeAsset(asset)}
                            className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-white/[0.05] px-3 text-xs font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.08] hover:bg-white/[0.1]"
                          >
                            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
                            <span>Đưa vào truyện</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleExecuteTrade(asset)}
                            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 text-xs font-bold ring-1 ring-inset transition-colors ${
                              tradeSide === 'buy'
                                ? 'bg-emerald-500/26 text-emerald-50 ring-emerald-400/45 hover:bg-emerald-500/36'
                                : 'bg-rose-500/26 text-rose-50 ring-rose-400/45 hover:bg-rose-500/36'
                            }`}
                          >
                            {tradeSide === 'buy' ? (
                              <ArrowDownRight className="h-3.5 w-3.5 shrink-0" />
                            ) : (
                              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                            )}
                            <span>
                              {tradeSide === 'buy'
                                ? `Xác nhận Mua ${asset.symbol}`
                                : `Xác nhận Bán ${asset.symbol}`}
                            </span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
