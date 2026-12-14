import React, {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ArrowDown,
  ArrowDownRight,
  ArrowUp,
  ArrowUpRight,
  BookOpenCheck,
  Check,
  ChevronDown,
  ChevronUp,
  Disc3,
  Flame,
  Globe2,
  GripVertical,
  Headphones,
  ListMusic,
  Music2,
  Pencil,
  Play,
  Plus,
  Radio,
  RefreshCw,
  Search,
  Share2,
  Sparkles,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react';
import type {
  ArkState,
  ShowbizMusicRelease,
  ShowbizPhoneState,
  ShowbizSpotifyChartEntry,
  ShowbizSpotifyChartId,
  ShowbizSpotifyPlaylist,
  ShowbizSpotifyPlaylistTrack,
} from '../types/ark';
import { useResolvedMediaUrl } from '../hooks/useResolvedMediaUrl';
import { normalizeCharacterKey } from '../utils/characterUtils';
import { formatCompactCountDot, formatUsdStandard } from '../utils/currencyFormat';
import {
  batchFetchSongCoverUrls,
  isValidItunesCoverUrl,
} from '../utils/showbizArtistProfile';
import { evaluateMainShowbizFame } from '../utils/showbizMediaEngine';
import { getShowbizMcProfile } from '../utils/showbizPhone';
import { useHorizontalDragScroll } from '../utils/useHorizontalDragScroll';
import { useScrollActiveTabIntoView } from '../utils/useScrollActiveTabIntoView';
import {
  buildRegionSpotifyCharts,
  ensureReleasePerTrackStats,
  getMusicReleaseProjectLabel,
  getShowbizRegionMeta,
  isMultiTrackProjectRelease,
  resolveShowbizRegion,
} from '../utils/showbizRegionEngine';
import {
  createChartShareSocialPost,
  type ChartShareSocialPayload,
} from '../utils/showbizSyncEngine';
import { VirtualList } from './VirtualList';

type SpotifySubTab = ShowbizSpotifyChartId | 'catalog' | 'playlists';
type SpotifyLimitMode = 10 | 25 | 100;
type PlaylistSourceMode = 'catalog' | 'global_100' | 'viral_50';

const DND_TRACK_MIME = 'application/x-ark-spotify-track';
const DND_REORDER_MIME = 'application/x-ark-playlist-reorder';

function normalizeTrackSig(title: string, artist: string): string {
  return `${title.trim().toLowerCase()}::${artist.trim().toLowerCase()}`;
}

interface ShowbizSpotifyAppProps {
  state: ArkState;
  phone: ShowbizPhoneState;
  onUpdatePhone: (
    updater: (prev: ShowbizPhoneState) => ShowbizPhoneState,
  ) => void;
  onBridgeToStory: (
    storyPrompt: string,
    options?: { autoSend?: boolean },
  ) => void;
  onOpenDistributor?: () => void;
  onShowBanner?: (text: string, type?: 'info' | 'err') => void;
}

const SpotifyTrackCover: React.FC<{
  src?: string;
  title: string;
}> = React.memo(({ src, title }) => {
  const { resolvedUrl } = useResolvedMediaUrl(src, {
    keyHint: `sb_sp_cov_${title.slice(0, 16)}`,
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
      <div className="aspect-square h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-zinc-900 ring-1 ring-white/15">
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
    <div className="flex aspect-square h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-slate-800 via-slate-900 to-emerald-950 text-emerald-300 ring-1 ring-emerald-400/25">
      <Disc3 className="h-5 w-5" />
    </div>
  );
});
SpotifyTrackCover.displayName = 'SpotifyTrackCover';

const SpotifyChartRow: React.FC<{
  entry: ShowbizSpotifyChartEntry;
  coverSrc?: string;
  onBridge: (entry: ShowbizSpotifyChartEntry) => void;
  onShare?: (entry: ShowbizSpotifyChartEntry) => void;
}> = React.memo(({ entry, coverSrc, onBridge, onShare }) => {
  const delta = entry.prevRank - entry.rank;
  const isUp = delta > 0;
  const isDown = delta < 0;

  return (
    <div
      className={`flex items-center gap-2.5 border-b border-white/[0.05] px-3 py-2.5 transition-colors hover:bg-white/[0.03] ${
        entry.isMcTrack ? 'bg-emerald-500/14 ring-1 ring-inset ring-emerald-400/35' : ''
      }`}
    >
      <div className="flex w-9 shrink-0 flex-col items-center justify-center text-center">
        <span
          className={`text-sm font-extrabold leading-none tabular-nums ${
            entry.rank === 1
              ? 'text-emerald-300'
              : entry.rank <= 3
                ? 'text-emerald-200'
                : 'text-zinc-200'
          }`}
        >
          {entry.rank}
        </span>
        <span
          className={`mt-1 inline-flex items-center text-[9.5px] font-semibold tabular-nums ${
            isUp
              ? 'text-emerald-400'
              : isDown
                ? 'text-rose-400'
                : 'text-zinc-500'
          }`}
        >
          {isUp ? (
            <>
              <ArrowUpRight className="h-2.5 w-2.5" />
              {delta}
            </>
          ) : isDown ? (
            <>
              <ArrowDownRight className="h-2.5 w-2.5" />
              {Math.abs(delta)}
            </>
          ) : (
            '•'
          )}
        </span>
      </div>

      <SpotifyTrackCover src={coverSrc} title={entry.title} />

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span
            className={`truncate text-[12.5px] font-bold ${
              entry.isMcTrack ? 'text-emerald-200' : 'text-zinc-50'
            }`}
          >
            {entry.title}
          </span>
          {entry.featuringArtist && (
            <span className="shrink-0 rounded bg-fuchsia-500/20 px-1 py-0.5 text-[9.5px] font-bold text-fuchsia-200">
              ft. {entry.featuringArtist}
            </span>
          )}
          {entry.board === 'albums_100' && (
            <span className="shrink-0 rounded bg-amber-500/20 px-1.5 py-0.5 text-[9.5px] font-bold text-amber-200 ring-1 ring-amber-400/30">
              {getMusicReleaseProjectLabel(entry.releaseType || 'album')}
              {entry.trackCount ? ` · ${entry.trackCount} bài` : ''}
            </span>
          )}
          {entry.isMcTrack && (
            <span className="shrink-0 rounded bg-emerald-500/25 px-1.5 py-0.5 text-[9.5px] font-bold text-emerald-200">
              Bạn
            </span>
          )}
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[10.5px] text-zinc-400">
          <span className="truncate font-medium text-zinc-200">
            {entry.artist}
          </span>
          {entry.parentReleaseTitle && entry.board !== 'albums_100' && (
            <>
              <span aria-hidden="true">·</span>
              <span className="truncate text-indigo-300/95">
                Từ {getMusicReleaseProjectLabel(entry.releaseType)} &ldquo;{entry.parentReleaseTitle}&rdquo;
              </span>
            </>
          )}
          {entry.genre && (
            <>
              <span aria-hidden="true">·</span>
              <span className="truncate text-zinc-400">{entry.genre}</span>
            </>
          )}
          <span aria-hidden="true">·</span>
          <span className="tabular-nums text-emerald-300/90">
            {formatCompactCountDot(entry.dailyStreams)}/ngày
          </span>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <div className="hidden text-right text-[10px] text-zinc-400 tabular-nums sm:block">
          <div>Tổng {formatCompactCountDot(entry.totalStreams)}</div>
          <div>Đỉnh #{entry.peakRank}</div>
        </div>
        {onShare && (
          <button
            type="button"
            onClick={() => onShare(entry)}
            title="Chia sẻ thứ hạng Spotify về Trang cá nhân MXH"
            className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-xl bg-sky-500/12 text-sky-200 ring-1 ring-inset ring-sky-400/25 transition-colors hover:bg-sky-500/25 hover:text-sky-50"
          >
            <Share2 className="h-3.5 w-3.5" />
          </button>
        )}
        <button
          type="button"
          onClick={() => onBridge(entry)}
          title="Đưa thứ hạng Spotify này vào truyện"
          className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-xl bg-white/[0.05] text-zinc-200 ring-1 ring-inset ring-white/[0.08] transition-colors hover:bg-emerald-500/25 hover:text-emerald-100"
        >
          <BookOpenCheck className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
});
SpotifyChartRow.displayName = 'SpotifyChartRow';

const PlaylistSourceRow: React.FC<{
  track: ShowbizSpotifyPlaylistTrack;
  alreadyAdded: boolean;
  onAdd: (track: ShowbizSpotifyPlaylistTrack) => void;
}> = React.memo(({ track, alreadyAdded, onAdd }) => {
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    e.dataTransfer.effectAllowed = 'copy';
    e.dataTransfer.setData(DND_TRACK_MIME, JSON.stringify(track));
    e.dataTransfer.setData('text/plain', `${track.title} — ${track.artist}`);
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      className="flex cursor-grab items-center gap-2 border-b border-white/[0.05] px-2.5 py-2 transition-colors hover:bg-white/[0.04] active:cursor-grabbing"
    >
      <GripVertical className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
      <div className="flex w-7 shrink-0 items-center justify-center text-[11px] font-extrabold text-zinc-300 tabular-nums">
        {typeof track.sourceRank === 'number' ? `#${track.sourceRank}` : '♪'}
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[11.5px] font-bold text-zinc-100">
          {track.title}
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[10px] text-zinc-400">
          <span className="truncate text-zinc-300">{track.artist}</span>
          {track.genre && (
            <>
              <span aria-hidden="true">·</span>
              <span className="truncate">{track.genre}</span>
            </>
          )}
          {typeof track.dailyStreams === 'number' && track.dailyStreams > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums text-emerald-300/90">
                {formatCompactCountDot(track.dailyStreams)}/ngày
              </span>
            </>
          )}
        </div>
      </div>
      <button
        type="button"
        onClick={() => onAdd(track)}
        className={`inline-flex min-h-[30px] shrink-0 items-center gap-1 rounded-lg px-2 text-[10.5px] font-semibold transition-colors whitespace-nowrap ${
          alreadyAdded
            ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/30'
            : 'bg-white/[0.07] text-zinc-100 ring-1 ring-inset ring-white/[0.12] hover:bg-emerald-500 hover:text-zinc-950'
        }`}
      >
        {alreadyAdded ? (
          <>
            <Check className="h-3 w-3" />
            <span>Đã thêm</span>
          </>
        ) : (
          <>
            <Plus className="h-3 w-3" />
            <span>Thêm</span>
          </>
        )}
      </button>
    </div>
  );
});
PlaylistSourceRow.displayName = 'PlaylistSourceRow';

export const ShowbizSpotifyApp: React.FC<ShowbizSpotifyAppProps> = React.memo(
  ({
    state,
    phone,
    onUpdatePhone,
    onBridgeToStory,
    onOpenDistributor,
    onShowBanner,
  }) => {
    const stateRef = useRef(state);
    stateRef.current = state;

    const mc = useMemo(
      () => getShowbizMcProfile(state),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [
        state.player,
        state.companions,
        state.activeCompanionId,
        state.activeStoryCompanionId,
        state.showbizPhone?.customDisplayName,
        state.showbizPhone?.customHandle,
      ],
    );

    const activeRegion = useMemo(
      () => resolveShowbizRegion(stateRef.current, phone),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [
        phone.activeRegion,
        state.player,
        state.world,
        state.activeStoryCompanionId,
        state.activeCompanionId,
      ],
    );
    const regionMeta = useMemo(
      () => getShowbizRegionMeta(activeRegion),
      [activeRegion],
    );
    const fame = useMemo(
      () => evaluateMainShowbizFame(stateRef.current, phone),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [
        phone.creatorStats,
        phone.musicReleases,
        phone.posts,
        phone.contacts,
        phone.manualStatsOverride,
        state.player?.startingStats,
        state.turns?.length,
      ],
    );

    const spotifyCharts = useMemo(() => {
      const existing = phone.spotifyCharts;
      if (
        existing &&
        Array.isArray(existing.global_100) &&
        existing.global_100.length >= 90 &&
        Array.isArray(existing.regional_100) &&
        existing.regional_100.length >= 90 &&
        Array.isArray(existing.albums_100) &&
        existing.albums_100.length >= 40 &&
        existing.regional_100[0]?.region === activeRegion
      ) {
        return existing;
      }
      return buildRegionSpotifyCharts(stateRef.current, phone);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [phone.spotifyCharts, phone.musicReleases, activeRegion]);

    const didPersistChartsRef = useRef<string>('');
    useEffect(() => {
      const sig = `${activeRegion}_${phone.spotifyCharts?.regional_100?.length || 0}_${phone.spotifyCharts?.albums_100?.length || 0}`;
      if (didPersistChartsRef.current === sig) return;
      const needsSave =
        !phone.spotifyCharts ||
        (phone.spotifyCharts.global_100?.length || 0) < 90 ||
        (phone.spotifyCharts.albums_100?.length || 0) < 40 ||
        phone.spotifyCharts.regional_100?.[0]?.region !== activeRegion;
      didPersistChartsRef.current = sig;
      if (!needsSave) return;
      const timer = window.setTimeout(() => {
        onUpdatePhone((prev) => ({
          ...prev,
          activeRegion,
          spotifyCharts: buildRegionSpotifyCharts(stateRef.current, prev),
          lastSpotifyUpdatedAt: Date.now(),
        }));
      }, 120);
      return () => window.clearTimeout(timer);
    }, [activeRegion, onUpdatePhone, phone.spotifyCharts]);

    const [subTab, setSubTab] = useState<SpotifySubTab>('global_100');
    const subTabsRef = useScrollActiveTabIntoView(subTab);
    const subTabsDrag = useHorizontalDragScroll(subTabsRef);
    const [limit, setLimit] = useState<SpotifyLimitMode>(10);
    const [query, setQuery] = useState('');
    const deferredQuery = useDeferredValue(query);
    const [shareDraft, setShareDraft] = useState<ChartShareSocialPayload | null>(
      null,
    );
    const [shareCaption, setShareCaption] = useState('');

    // Playlist cá nhân state
    const playlists = useMemo(
      () => phone.spotifyPlaylists || [],
      [phone.spotifyPlaylists],
    );
    const [selectedPlaylistId, setSelectedPlaylistId] = useState<string>(
      () => phone.spotifyPlaylists?.[0]?.id || '',
    );
    const playlistTabsRef = useScrollActiveTabIntoView(selectedPlaylistId);
    const playlistTabsDrag = useHorizontalDragScroll(playlistTabsRef);
    const [newPlaylistName, setNewPlaylistName] = useState('');
    const [editingPlaylistId, setEditingPlaylistId] = useState<string | null>(
      null,
    );
    const [editingPlaylistName, setEditingPlaylistName] = useState('');
    const [playlistSourceMode, setPlaylistSourceMode] =
      useState<PlaylistSourceMode>('global_100');
    const playlistSourceTabsRef = useScrollActiveTabIntoView(playlistSourceMode);
    const playlistSourceTabsDrag = useHorizontalDragScroll(playlistSourceTabsRef);
    const [playlistSourceLimit, setPlaylistSourceLimit] =
      useState<SpotifyLimitMode>(10);
    const [playlistSourceQuery, setPlaylistSourceQuery] = useState('');
    const deferredPlaylistSourceQuery = useDeferredValue(playlistSourceQuery);
    const [isDropZoneActive, setIsDropZoneActive] = useState(false);

    useEffect(() => {
      if (playlists.length === 0) {
        if (selectedPlaylistId) setSelectedPlaylistId('');
        return;
      }
      if (!playlists.some((p) => p.id === selectedPlaylistId)) {
        setSelectedPlaylistId(playlists[0].id);
      }
    }, [playlists, selectedPlaylistId]);

    const activePlaylist: ShowbizSpotifyPlaylist | null = useMemo(
      () => playlists.find((p) => p.id === selectedPlaylistId) || playlists[0] || null,
      [playlists, selectedPlaylistId],
    );

    const spotifyReleases = useMemo(
      () =>
        (phone.musicReleases || []).filter(
          (r) =>
            !r.distributedPlatforms ||
            r.distributedPlatforms.includes('spotify') ||
            (r.spotifyStreams || 0) > 0,
        ),
      [phone.musicReleases],
    );

    // Chuyển Catalog của Main (gồm cả từng track lẻ trong Mixtape / Album / EP) thành track có thể kéo thả vào Playlist
    const catalogPickableTracks: ShowbizSpotifyPlaylistTrack[] = useMemo(() => {
      const list: ShowbizSpotifyPlaylistTrack[] = [];
      for (const rel of spotifyReleases) {
        const baseDaily =
          rel.spotifyDailyStreams ||
          Math.round((rel.spotifyStreams || Math.round(rel.viewsCount * 0.45)) * 0.14);
        if (rel.tracks && rel.tracks.length > 0) {
          const tracksWithStats = ensureReleasePerTrackStats(rel);
          const projLabel = getMusicReleaseProjectLabel(rel.releaseType);
          for (const tr of tracksWithStats) {
            list.push({
              id: `cat_${rel.id}_t${tr.trackNumber}`,
              title: tr.title,
              artist: mc.name,
              genre: `${tr.genre || rel.genre} · ${projLabel} ${rel.title}`,
              source: 'catalog',
              dailyStreams:
                tr.spotifyDailyStreams ||
                Math.max(1, Math.round(baseDaily / Math.max(1, tracksWithStats.length))),
              releaseId: rel.id,
              coverAvatarData: rel.coverAvatarData,
              addedAt: rel.createdAt,
            });
          }
        } else {
          list.push({
            id: `cat_${rel.id}`,
            title: rel.title,
            artist: mc.name,
            genre: rel.genre,
            source: 'catalog',
            dailyStreams: baseDaily,
            releaseId: rel.id,
            coverAvatarData: rel.coverAvatarData,
            addedAt: rel.createdAt,
          });
        }
      }
      return list;
    }, [spotifyReleases, mc.name]);

    const playlistSourceTracks: ShowbizSpotifyPlaylistTrack[] = useMemo(() => {
      let base: ShowbizSpotifyPlaylistTrack[];
      if (playlistSourceMode === 'catalog') {
        base = catalogPickableTracks;
      } else {
        const entries =
          playlistSourceMode === 'global_100'
            ? spotifyCharts.global_100 || []
            : spotifyCharts.viral_50 || [];
        base = entries.map((e) => ({
          id: `${playlistSourceMode}_${e.id}`,
          title: e.title,
          artist: e.artist,
          genre: e.genre,
          source: playlistSourceMode,
          sourceRank: e.rank,
          dailyStreams: e.dailyStreams,
          addedAt: 0,
        }));
      }
      const q = deferredPlaylistSourceQuery.trim().toLowerCase();
      const filtered = q
        ? base.filter((t) =>
            `${t.title} ${t.artist} ${t.genre || ''} ${t.sourceRank || ''}`
              .toLowerCase()
              .includes(q),
          )
        : base;
      if (q || playlistSourceMode === 'catalog') return filtered;
      return filtered.slice(0, playlistSourceLimit);
    }, [
      playlistSourceMode,
      catalogPickableTracks,
      spotifyCharts.global_100,
      spotifyCharts.viral_50,
      deferredPlaylistSourceQuery,
      playlistSourceLimit,
    ]);

    const activePlaylistTrackSigs = useMemo(() => {
      const set = new Set<string>();
      for (const t of activePlaylist?.tracks || []) {
        set.add(normalizeTrackSig(t.title, t.artist));
      }
      return set;
    }, [activePlaylist]);

    const totalMainSpotifyStreams = useMemo(
      () =>
        spotifyReleases.reduce(
          (sum, r) => sum + (r.spotifyStreams || Math.round(r.viewsCount * 0.45)),
          0,
        ),
      [spotifyReleases],
    );

    const activeBoardEntries: ShowbizSpotifyChartEntry[] = useMemo(() => {
      if (subTab === 'catalog' || subTab === 'playlists') return [];
      return spotifyCharts[subTab] || [];
    }, [spotifyCharts, subTab]);

    const filteredEntries = useMemo(() => {
      const q = deferredQuery.trim().toLowerCase();
      if (!q) return activeBoardEntries;
      return activeBoardEntries.filter((e) =>
        `${e.title} ${e.artist} ${e.featuringArtist || ''} ${e.genre || ''} ${e.rank}`
          .toLowerCase()
          .includes(q),
      );
    }, [activeBoardEntries, deferredQuery]);

    const visibleEntries = useMemo(() => {
      if (deferredQuery.trim()) return filteredEntries;
      return filteredEntries.slice(0, limit);
    }, [filteredEntries, limit, deferredQuery]);

    const mainEntryOnBoard = useMemo(
      () => activeBoardEntries.find((e) => e.isMcTrack) || null,
      [activeBoardEntries],
    );

    const boardCutoffDaily = useMemo(() => {
      if (subTab === 'global_100') return regionMeta.spotifyGlobal100CutoffDaily;
      if (subTab === 'regional_100') return regionMeta.spotifyRegional100CutoffDaily;
      if (subTab === 'viral_50') return regionMeta.spotifyViral50CutoffDaily;
      if (subTab === 'albums_100') {
        return Math.max(120_000, Math.round(regionMeta.spotifyRegional100CutoffDaily * 0.9));
      }
      return regionMeta.spotifyGenre100CutoffDaily;
    }, [subTab, regionMeta]);

    const maxBoardSize = subTab === 'viral_50' ? 50 : 100;

    const handleRefreshSpotify = () => {
      const rebuilt = buildRegionSpotifyCharts(state, phone);
      onUpdatePhone((prev) => {
        const carryBoardCovers = (board: ShowbizSpotifyChartId) => {
          const bySig = new Map<string, string>();
          for (const oldItem of prev.spotifyCharts?.[board] || []) {
            if (isValidItunesCoverUrl(oldItem.coverUrl)) {
              bySig.set(
                normalizeTrackSig(oldItem.title, oldItem.artist),
                oldItem.coverUrl.trim(),
              );
            }
          }
          return (rebuilt[board] || []).map((item) => {
            if (isValidItunesCoverUrl(item.coverUrl)) return item;
            const kept = bySig.get(normalizeTrackSig(item.title, item.artist));
            if (kept) return { ...item, coverUrl: kept };
            if (item.coverUrl) {
              const { coverUrl: _drop, ...rest } = item;
              return rest;
            }
            return item;
          });
        };
        return {
          ...prev,
          activeRegion,
          spotifyCharts: {
            global_100: carryBoardCovers('global_100'),
            regional_100: carryBoardCovers('regional_100'),
            viral_50: carryBoardCovers('viral_50'),
            genre_100: carryBoardCovers('genre_100'),
            albums_100: carryBoardCovers('albums_100'),
          },
          lastSpotifyUpdatedAt: Date.now(),
        };
      });
      fetchedSpotifyCoverIdsRef.current.clear();
      forceRetrySpotifyCoversRef.current = true;
      setMcSpotifyItunesMissedIds((prev) => (prev.size > 0 ? new Set() : prev));
      setSpotifyCoverRefreshNonce((n) => n + 1);
      onShowBanner?.(
        `Đã làm mới Spotify Charts & BXH Album/Mixtape (${regionMeta.shortLabel}) & đang quét lại ảnh bìa iTunes.`,
        'info',
      );
    };

    const handleBridgeEntry = useCallback(
      (entry: ShowbizSpotifyChartEntry) => {
        const boardLabel =
          entry.board === 'global_100'
            ? 'Spotify Top 100 Global'
            : entry.board === 'regional_100'
              ? `Spotify ${regionMeta.spotifyRegionalLabel}`
              : entry.board === 'viral_50'
                ? 'Spotify Viral 50'
                : entry.board === 'albums_100'
                  ? 'Spotify Top 100 Album / Mixtape'
                  : 'Spotify Top 100 Thể loại';
        const matchedRel =
          (entry.releaseId
            ? (phone.musicReleases || []).find((r) => r.id === entry.releaseId)
            : undefined) ||
          (phone.musicReleases || []).find(
            (r) =>
              normalizeCharacterKey(r.title) ===
              normalizeCharacterKey(entry.title),
          );
        const matchedTrack =
          entry.trackId && matchedRel?.tracks
            ? matchedRel.tracks.find((t) => t.id === entry.trackId)
            : undefined;
        const featName =
          entry.featuringArtist ||
          matchedTrack?.featuredArtist ||
          matchedRel?.featuringArtist;
        const featText = featName ? ` (ft. ${featName})` : '';
        const coverText = matchedRel?.coverDescription
          ? `\n- Ảnh bìa chính thức: ${matchedRel.coverDescription} (KHÔNG tự bịa ảnh bìa khác).`
          : '';
        const fullLyric = (matchedTrack?.lyrics || matchedRel?.lyrics || '').trim();
        const lyricText = fullLyric
          ? `\n- Toàn bộ lyric chính thức (NPC & người nghe thưởng thức trọn vẹn cả bài — không cắt 4 bar, phản hồi tự nhiên đa sắc thái):\n${fullLyric.slice(0, 6000)}`
          : '';
        const isAlbumBoard = entry.board === 'albums_100';
        const itemKindLabel = isAlbumBoard
          ? `${getMusicReleaseProjectLabel(entry.releaseType || 'album')} (${entry.trackCount || matchedRel?.tracks?.length || 1} bài)`
          : entry.parentReleaseTitle
            ? `Ca khúc (trích từ ${getMusicReleaseProjectLabel(entry.releaseType)} "${entry.parentReleaseTitle}")`
            : 'Ca khúc';
        const trackBreakdown =
          isAlbumBoard && matchedRel?.tracks && matchedRel.tracks.length > 0
            ? `\n- Chỉ số từng bài (tách riêng, không gom cục):\n${ensureReleasePerTrackStats(matchedRel)
                .map(
                  (t) =>
                    `  #${t.trackNumber} "${t.title}" — ${formatCompactCountDot(t.spotifyStreams || 0)} streams (${formatCompactCountDot(t.spotifyDailyStreams || 0)}/ngày)${t.billboardCurrentRank ? ` · Billboard #${t.billboardCurrentRank}` : ''}${t.spotifyGlobalRank ? ` · Spotify Global #${t.spotifyGlobalRank}` : ''}`,
                )
                .join('\n')}`
            : '';
        onBridgeToStory(
          `[Cập nhật từ Spotify — ${boardLabel}]\n${itemKindLabel} "${entry.title}"${featText} của ${entry.artist} đang giữ hạng #${entry.rank} với ${formatCompactCountDot(entry.dailyStreams)} lượt nghe/ngày (tổng ${formatCompactCountDot(entry.totalStreams)} streams, đỉnh #${entry.peakRank}).${trackBreakdown}${coverText}${lyricText}\nHãy đưa thông tin bảng xếp hạng Spotify này vào mạch truyện hiện tại một cách tự nhiên.`,
          { autoSend: true },
        );
      },
      [onBridgeToStory, phone.musicReleases, regionMeta.spotifyRegionalLabel],
    );

    const handleBridgeCatalogTrack = (rel: ShowbizMusicRelease) => {
      const spStreams = rel.spotifyStreams || Math.round(rel.viewsCount * 0.45);
      const projLabel = getMusicReleaseProjectLabel(rel.releaseType);
      const tracksWithStats =
        rel.tracks && rel.tracks.length > 0 ? ensureReleasePerTrackStats(rel) : [];
      const epNote =
        tracksWithStats.length > 0
          ? ` (${projLabel} ${tracksWithStats.length} bài${rel.spotifyAlbumRank ? ` · BXH Album/Mixtape Spotify #${rel.spotifyAlbumRank}` : ''}${rel.albumChartCurrentRank ? ` · BXH Album #${rel.albumChartCurrentRank}` : ''} — từng track tách riêng: ${tracksWithStats
              .slice(0, 8)
              .map(
                (t) =>
                  `#${t.trackNumber} "${t.title}" (${formatCompactCountDot(t.spotifyStreams || 0)} streams${t.billboardCurrentRank ? `, BB #${t.billboardCurrentRank}` : ''})`,
              )
              .join('; ')})`
          : '';
      const featText = rel.featuringArtist
        ? ` ft. ${rel.featuringArtist}${rel.featuringRole ? ` (${rel.featuringRole})` : ''}`
        : '';
      const coverText = rel.coverDescription
        ? `\n- Ảnh bìa chính thức: ${rel.coverDescription} (KHÔNG tự bịa mô tả ảnh bìa khác).`
        : rel.coverPrompt
          ? `\n- Concept ảnh bìa thật: ${rel.coverPrompt}`
          : '';
      const fullLyric = (rel.lyrics || '').trim();
      const lyricText = fullLyric
        ? `\n- Toàn bộ lyric chính thức (NPC nghe trọn bài từ đầu đến cuối, phản hồi tự nhiên theo cá tính riêng và đúng mối quan hệ trong truyện):\n${fullLyric.slice(0, 6000)}`
        : '';
      onBridgeToStory(
        `[Spotify Artist Dashboard — ${mc.name}]\nSản phẩm "${rel.title}"${featText}${epNote} (${rel.genre}) trên Spotify hiện đạt ${formatCompactCountDot(spStreams)} tổng lượt stream${rel.spotifyDailyStreams ? ` (${formatCompactCountDot(rel.spotifyDailyStreams)}/ngày)` : ''}, đưa lượng người nghe hàng tháng của ${mc.name} lên ${formatCompactCountDot(fame.spotifyMonthlyListeners)}.${coverText}${lyricText}\nHãy tiếp diễn mạch truyện theo đúng quy mô thực tế này.`,
        { autoSend: true },
      );
    };

    const handleConfirmShareDraft = useCallback(
      (alsoBridge: boolean) => {
        if (!shareDraft) return;
        let eventSummary = '';
        let postedContent = '';
        onUpdatePhone((prevPhone) => {
          const res = createChartShareSocialPost(stateRef.current, prevPhone, {
            ...shareDraft,
            caption: shareCaption.trim() || undefined,
          });
          eventSummary = res.eventSummary;
          postedContent = res.post.content;
          return res.nextPhone;
        });
        if (alsoBridge) {
          onBridgeToStory(
            `[Chia sẻ Spotify về Trang cá nhân MXH — ${shareDraft.boardLabel}]\n${mc.name} vừa chia sẻ "${shareDraft.title}"${shareDraft.featuringArtist ? ` (ft. ${shareDraft.featuringArtist})` : ''} — ${shareDraft.artist} (#${shareDraft.rank} ${shareDraft.boardLabel} · ${shareDraft.streamsLabel}) lên trang cá nhân:\n"${postedContent}"\nHãy lồng ghép phản ứng của fan, đồng nghiệp và mạch truyện một cách tự nhiên.`,
            { autoSend: true },
          );
        }
        setShareDraft(null);
        setShareCaption('');
        onShowBanner?.(
          eventSummary ||
            `Đã chia sẻ "${shareDraft.title}" về Trang cá nhân MXH!`,
          'info',
        );
      },
      [mc.name, onBridgeToStory, onShowBanner, onUpdatePhone, shareCaption, shareDraft],
    );

    const handleCreatePlaylist = () => {
      const name = newPlaylistName.trim();
      if (!name) return;
      const now = Date.now();
      const id = `pl_${now}_${Math.random().toString(36).slice(2, 6)}`;
      const created: ShowbizSpotifyPlaylist = {
        id,
        name,
        tracks: [],
        createdAt: now,
        updatedAt: now,
      };
      onUpdatePhone((prev) => ({
        ...prev,
        spotifyPlaylists: [created, ...(prev.spotifyPlaylists || [])],
      }));
      setSelectedPlaylistId(id);
      setNewPlaylistName('');
      onShowBanner?.(`Đã tạo playlist cá nhân "${name}" trên Spotify.`, 'info');
    };

    const handleSaveRenamePlaylist = (plId: string) => {
      const nextName = editingPlaylistName.trim();
      if (!nextName) {
        setEditingPlaylistId(null);
        return;
      }
      onUpdatePhone((prev) => ({
        ...prev,
        spotifyPlaylists: (prev.spotifyPlaylists || []).map((pl) =>
          pl.id === plId ? { ...pl, name: nextName, updatedAt: Date.now() } : pl,
        ),
      }));
      setEditingPlaylistId(null);
      onShowBanner?.(`Đã đổi tên playlist thành "${nextName}".`, 'info');
    };

    const handleDeletePlaylist = (plId: string) => {
      const target = playlists.find((p) => p.id === plId);
      onUpdatePhone((prev) => ({
        ...prev,
        spotifyPlaylists: (prev.spotifyPlaylists || []).filter(
          (pl) => pl.id !== plId,
        ),
      }));
      if (editingPlaylistId === plId) setEditingPlaylistId(null);
      if (target) {
        onShowBanner?.(`Đã xóa playlist "${target.name}".`, 'info');
      }
    };

    const handleAddTrackToPlaylist = useCallback(
      (track: ShowbizSpotifyPlaylistTrack) => {
        const now = Date.now();
        const sig = normalizeTrackSig(track.title, track.artist);
        const existingTarget = activePlaylist;

        if (
          existingTarget &&
          existingTarget.tracks.some(
            (t) => normalizeTrackSig(t.title, t.artist) === sig,
          )
        ) {
          onShowBanner?.(
            `"${track.title}" đã có trong playlist "${existingTarget.name}".`,
            'info',
          );
          return;
        }

        const itemToInsert: ShowbizSpotifyPlaylistTrack = {
          ...track,
          id: `plt_${now}_${Math.random().toString(36).slice(2, 6)}`,
          addedAt: now,
        };

        let createdFallbackId = '';
        onUpdatePhone((prev) => {
          const list = prev.spotifyPlaylists || [];
          const targetId = existingTarget?.id || list[0]?.id || '';
          if (!targetId) {
            createdFallbackId = `pl_${now}_${Math.random().toString(36).slice(2, 6)}`;
            const fresh: ShowbizSpotifyPlaylist = {
              id: createdFallbackId,
              name: `Playlist của ${mc.name}`,
              tracks: [itemToInsert],
              createdAt: now,
              updatedAt: now,
            };
            return {
              ...prev,
              spotifyPlaylists: [fresh],
            };
          }
          return {
            ...prev,
            spotifyPlaylists: list.map((pl) => {
              if (pl.id !== targetId) return pl;
              if (
                pl.tracks.some(
                  (t) => normalizeTrackSig(t.title, t.artist) === sig,
                )
              ) {
                return pl;
              }
              return {
                ...pl,
                tracks: [...pl.tracks, itemToInsert],
                updatedAt: now,
              };
            }),
          };
        });

        if (createdFallbackId) {
          setSelectedPlaylistId(createdFallbackId);
        }
        onShowBanner?.(
          `Đã thêm "${track.title}" vào playlist "${existingTarget?.name || `Playlist của ${mc.name}`}".`,
          'info',
        );
      },
      [activePlaylist, mc.name, onShowBanner, onUpdatePhone],
    );

    const handleRemoveTrackFromPlaylist = (plId: string, trackId: string) => {
      onUpdatePhone((prev) => ({
        ...prev,
        spotifyPlaylists: (prev.spotifyPlaylists || []).map((pl) =>
          pl.id === plId
            ? {
                ...pl,
                tracks: pl.tracks.filter((t) => t.id !== trackId),
                updatedAt: Date.now(),
              }
            : pl,
        ),
      }));
    };

    const handleMoveTrackInPlaylist = (
      plId: string,
      fromIndex: number,
      toIndex: number,
    ) => {
      if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return;
      onUpdatePhone((prev) => ({
        ...prev,
        spotifyPlaylists: (prev.spotifyPlaylists || []).map((pl) => {
          if (pl.id !== plId) return pl;
          if (
            fromIndex >= pl.tracks.length ||
            toIndex >= pl.tracks.length
          ) {
            return pl;
          }
          const copy = [...pl.tracks];
          const [moved] = copy.splice(fromIndex, 1);
          copy.splice(toIndex, 0, moved);
          return { ...pl, tracks: copy, updatedAt: Date.now() };
        }),
      }));
    };

    const handleDropOnPlaylist = (
      e: React.DragEvent<HTMLDivElement>,
      targetIndex?: number,
    ) => {
      e.preventDefault();
      setIsDropZoneActive(false);

      const reorderRaw = e.dataTransfer.getData(DND_REORDER_MIME);
      if (reorderRaw && activePlaylist) {
        const fromIdx = Number.parseInt(reorderRaw, 10);
        const destIdx =
          typeof targetIndex === 'number'
            ? targetIndex
            : activePlaylist.tracks.length - 1;
        if (Number.isFinite(fromIdx) && Number.isFinite(destIdx)) {
          handleMoveTrackInPlaylist(activePlaylist.id, fromIdx, destIdx);
        }
        return;
      }

      const raw = e.dataTransfer.getData(DND_TRACK_MIME);
      if (!raw) return;
      try {
        const parsed = JSON.parse(raw) as ShowbizSpotifyPlaylistTrack;
        if (parsed && parsed.title && parsed.artist) {
          handleAddTrackToPlaylist(parsed);
        }
      } catch {
        // Bỏ qua payload kéo thả không hợp lệ
      }
    };

    const handleBridgePlaylist = (pl: ShowbizSpotifyPlaylist) => {
      const sample = pl.tracks
        .slice(0, 8)
        .map((t, idx) => `${idx + 1}. "${t.title}" — ${t.artist}`)
        .join('\n');
      onBridgeToStory(
        `[Spotify Playlist cá nhân — "${pl.name}" của ${mc.name}]\nDanh sách hiện có ${pl.tracks.length} ca khúc:\n${sample || '(Chưa có bài nào)'}\nHãy đưa sở thích âm nhạc / playlist cá nhân này của ${mc.name} vào mạch truyện một cách tự nhiên.`,
        { autoSend: true },
      );
    };

    const fetchedSpotifyCoverIdsRef = useRef<Set<string>>(new Set());
    const forceRetrySpotifyCoversRef = useRef<boolean>(false);
    const [spotifyCoverRefreshNonce, setSpotifyCoverRefreshNonce] = useState<number>(0);
    const [mcSpotifyItunesMissedIds, setMcSpotifyItunesMissedIds] = useState<Set<string>>(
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

    const mcReleaseCoverLookup = useMemo(() => {
      const byId = new Map<string, string>();
      const byTitle = new Map<string, string>();
      const releaseIds = new Set<string>();
      for (const rel of phone.musicReleases || []) {
        releaseIds.add(rel.id);
        const cov = (rel.coverThumbData || rel.coverAvatarData || '').trim();
        if (!cov) continue;
        byId.set(rel.id, cov);
        const rk = normalizeCharacterKey(rel.title);
        if (rk && !byTitle.has(rk)) byTitle.set(rk, cov);
        for (const tr of rel.tracks || []) {
          const tk = normalizeCharacterKey(tr.title);
          if (tk && !byTitle.has(tk)) byTitle.set(tk, cov);
        }
      }
      return { byId, byTitle, releaseIds };
    }, [phone.musicReleases]);

    const mcFallbackCover = useMemo(
      () => (phone.customMcAvatarData || '').trim() || mc.avatarData || undefined,
      [phone.customMcAvatarData, mc.avatarData],
    );

    // Strictly identifies tracks actually authored/released by Main (never other "Trong save" / NPC / celebrity artists)
    const isSpotifyEntryOwnedByMain = useCallback(
      (entry: ShowbizSpotifyChartEntry): boolean => {
        if (entry.isMcTrack) return true;
        if (entry.releaseId && mcReleaseCoverLookup.releaseIds.has(entry.releaseId)) {
          return true;
        }
        if (mcNameKeys.size === 0) return false;
        const fullKey = normalizeCharacterKey(entry.artist);
        if (mcNameKeys.has(fullKey)) return true;
        const parts = entry.artist
          .split(/\s*(?:&|feat\.?|ft\.?|x|,|\+)\s*/i)
          .map((p) => normalizeCharacterKey(p))
          .filter((k) => k.length >= 2);
        return parts.some((k) => mcNameKeys.has(k));
      },
      [mcNameKeys, mcReleaseCoverLookup.releaseIds],
    );

    const resolveSpotifyEntryCover = useCallback(
      (entry: ShowbizSpotifyChartEntry): string | undefined => {
        if (entry.coverThumbData) return entry.coverThumbData;
        // 1. Always prioritize valid iTunes coverUrl first
        if (isValidItunesCoverUrl(entry.coverUrl)) return entry.coverUrl;

        // 2. Never assign Main's avatar/cover to other artists (even if tagged isStoryArtist / "Trong save")
        if (!isSpotifyEntryOwnedByMain(entry)) {
          return undefined;
        }

        // 3. Use Main's own release art if present, else avatar after iTunes miss
        const ownRelCover =
          (entry.releaseId ? mcReleaseCoverLookup.byId.get(entry.releaseId) : undefined) ||
          mcReleaseCoverLookup.byTitle.get(normalizeCharacterKey(entry.title));
        if (ownRelCover) return ownRelCover;
        if (mcSpotifyItunesMissedIds.has(entry.id)) {
          return mcFallbackCover;
        }
        return undefined;
      },
      [
        isSpotifyEntryOwnedByMain,
        mcSpotifyItunesMissedIds,
        mcReleaseCoverLookup,
        mcFallbackCover,
      ],
    );

    const handleOpenShareSpotifyEntry = useCallback(
      (entry: ShowbizSpotifyChartEntry) => {
        const boardLabel =
          entry.board === 'global_100'
            ? 'Spotify Top 100 Global'
            : entry.board === 'regional_100'
              ? `Spotify ${regionMeta.spotifyRegionalLabel}`
              : entry.board === 'viral_50'
                ? 'Spotify Viral 50'
                : entry.board === 'albums_100'
                  ? 'Spotify Top 100 Album / Mixtape'
                  : 'Spotify Top 100 Thể loại';
        const matchedRel =
          (entry.releaseId
            ? (phone.musicReleases || []).find((r) => r.id === entry.releaseId)
            : undefined) ||
          (phone.musicReleases || []).find(
            (r) =>
              normalizeCharacterKey(r.title) ===
              normalizeCharacterKey(entry.title),
          );
        const cov = resolveSpotifyEntryCover(entry);
        const thumb =
          entry.coverThumbData ||
          matchedRel?.coverThumbData ||
          (cov && cov.length <= 26_000 ? cov : undefined);
        setShareDraft({
          title: entry.title,
          artist: entry.artist,
          featuringArtist: entry.featuringArtist || matchedRel?.featuringArtist,
          boardLabel,
          rank: entry.rank,
          peakRank: entry.peakRank,
          streamsLabel: `${formatCompactCountDot(entry.dailyStreams)}/ngày · Tổng ${formatCompactCountDot(entry.totalStreams)}`,
          coverImage: matchedRel?.coverAvatarData || cov || thumb,
          coverThumbData: thumb,
          isMcTrack: isSpotifyEntryOwnedByMain(entry),
        });
        setShareCaption('');
      },
      [
        isSpotifyEntryOwnedByMain,
        phone.musicReleases,
        regionMeta.spotifyRegionalLabel,
        resolveSpotifyEntryCover,
      ],
    );

    const handleOpenShareCatalogTrack = useCallback(
      (rel: ShowbizMusicRelease) => {
        const spStreams = rel.spotifyStreams || Math.round(rel.viewsCount * 0.45);
        const spDaily = rel.spotifyDailyStreams || Math.round(spStreams * 0.14);
        setShareDraft({
          title: rel.title,
          artist: rel.artistName || mc.name,
          featuringArtist: rel.featuringArtist,
          boardLabel: 'Spotify Artist',
          rank: 1,
          streamsLabel: `${formatCompactCountDot(spStreams)} streams (${formatCompactCountDot(spDaily)}/ngày)`,
          coverImage: rel.coverAvatarData || rel.coverThumbData,
          coverThumbData: rel.coverThumbData || rel.coverAvatarData,
          isMcTrack: true,
        });
        setShareCaption('');
      },
      [mc.name],
    );

    // Source 2: Auto-fetch iTunes single/album covers sequentially (3 songs/wave, 150ms delay) for ALL rows lacking valid iTunes coverUrl
    useEffect(() => {
      if (subTab === 'catalog' || subTab === 'playlists') return;
      const board: ShowbizSpotifyChartId = subTab;
      const forceRetry = forceRetrySpotifyCoversRef.current;
      forceRetrySpotifyCoversRef.current = false;

      const missing = visibleEntries
        .filter((e) => {
          if (isValidItunesCoverUrl(e.coverUrl)) return false;
          return forceRetry || !fetchedSpotifyCoverIdsRef.current.has(e.id);
        })
        .slice(0, forceRetry ? 60 : 36);
      if (missing.length === 0) return;

      const sigById = new Map<string, string>();
      for (const m of missing) {
        sigById.set(m.id, normalizeTrackSig(m.title, m.artist));
      }

      let cancelled = false;
      const timer = window.setTimeout(() => {
        if (cancelled) return;
        for (const m of missing) {
          fetchedSpotifyCoverIdsRef.current.add(m.id);
        }
        void batchFetchSongCoverUrls(
          missing.map((m) => ({
            id: m.id,
            title: m.title,
            artist: m.artist,
            strictArtistMatch: isSpotifyEntryOwnedByMain(m),
          })),
          {
            maxCount: forceRetry ? 60 : 36,
            batchSize: 3,
            delayMs: 150,
            forceRetryMisses: forceRetry,
            shouldStop: () => cancelled,
            onChunkFound: (chunkMap) => {
              if (cancelled) return;
              const chunkBySig = new Map<string, string>();
              for (const [id, url] of Object.entries(chunkMap)) {
                const sig = sigById.get(id);
                if (sig) chunkBySig.set(sig, url);
              }
              onUpdatePhone((prev) => {
                const baseCharts =
                  prev.spotifyCharts || buildRegionSpotifyCharts(stateRef.current, prev);
                const list = baseCharts[board] || [];
                let changed = false;
                const nextList = list.map((item) => {
                  const sig = normalizeTrackSig(item.title, item.artist);
                  const url = chunkMap[item.id] || chunkBySig.get(sig);
                  if (!url || item.coverUrl === url) return item;
                  changed = true;
                  return { ...item, coverUrl: url };
                });
                if (!changed) return prev;
                return {
                  ...prev,
                  spotifyCharts: {
                    ...baseCharts,
                    [board]: nextList,
                  },
                };
              });
            },
          },
        ).then((foundMap) => {
          if (cancelled) return;
          const missedMainIds = missing
            .filter((m) => isSpotifyEntryOwnedByMain(m) && !foundMap[m.id])
            .map((m) => m.id);
          if (missedMainIds.length > 0) {
            setMcSpotifyItunesMissedIds((prev) => {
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
      visibleEntries,
      isSpotifyEntryOwnedByMain,
      onUpdatePhone,
      spotifyCoverRefreshNonce,
    ]);

    const getItemKey = useCallback(
      (item: ShowbizSpotifyChartEntry) => item.id,
      [],
    );
    const estimateHeight = useCallback(() => 66, []);
    const renderRow = useCallback(
      (item: ShowbizSpotifyChartEntry) => (
        <SpotifyChartRow
          entry={item}
          coverSrc={resolveSpotifyEntryCover(item)}
          onBridge={handleBridgeEntry}
          onShare={handleOpenShareSpotifyEntry}
        />
      ),
      [handleBridgeEntry, handleOpenShareSpotifyEntry, resolveSpotifyEntryCover],
    );

    const getPlaylistSourceKey = useCallback(
      (item: ShowbizSpotifyPlaylistTrack) => item.id,
      [],
    );
    const estimatePlaylistSourceHeight = useCallback(() => 52, []);
    const renderPlaylistSourceRow = useCallback(
      (tr: ShowbizSpotifyPlaylistTrack) => (
        <PlaylistSourceRow
          track={tr}
          alreadyAdded={activePlaylistTrackSigs.has(
            normalizeTrackSig(tr.title, tr.artist),
          )}
          onAdd={handleAddTrackToPlaylist}
        />
      ),
      [activePlaylistTrackSigs, handleAddTrackToPlaylist],
    );

    return (
      <div className="space-y-2.5">
        {/* Spotify Dark Emerald Artist Header */}
        <div className="rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-[#0e2618] via-[#0c1614] to-[#0a0f18] p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-zinc-950 shadow-md shadow-emerald-950/50">
                <Headphones className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="truncate text-sm font-extrabold text-white">
                    Spotify · Charts &amp; Artist
                  </h3>
                  <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-200 ring-1 ring-emerald-400/30">
                    <Globe2 className="h-2.5 w-2.5" />
                    {regionMeta.shortLabel}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[11px] text-zinc-300 tabular-nums">
                  {mc.name}:{' '}
                  <strong className="text-emerald-300">
                    {formatCompactCountDot(fame.spotifyMonthlyListeners)}
                  </strong>{' '}
                  người nghe/tháng · Tổng{' '}
                  <strong className="text-zinc-100">
                    {formatCompactCountDot(totalMainSpotifyStreams)}
                  </strong>{' '}
                  streams
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {onOpenDistributor && (
                <button
                  type="button"
                  onClick={onOpenDistributor}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-emerald-500 px-2.5 text-[11px] font-bold text-zinc-950 transition-colors hover:bg-emerald-400 whitespace-nowrap"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Phát hành</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleRefreshSpotify}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-white/[0.07] px-2.5 text-[11px] font-semibold text-zinc-100 ring-1 ring-inset ring-white/[0.12] hover:bg-white/[0.14] whitespace-nowrap"
              >
                <RefreshCw className="h-3.5 w-3.5 text-emerald-300" />
                <span>Cập nhật</span>
              </button>
            </div>
          </div>

          {/* Segmented Tabs */}
          <div
            {...subTabsDrag}
            className="mobile-h-tabs mt-2.5 flex items-center gap-1 overflow-x-auto flex-nowrap whitespace-nowrap touch-pan-x scrollbar-none rounded-xl bg-black/40 p-1 ring-1 ring-white/[0.07]"
          >
            {(
              [
                { id: 'global_100', label: 'Top 100 Global', icon: Globe2 },
                {
                  id: 'regional_100',
                  label: regionMeta.spotifyRegionalLabel,
                  icon: TrendingUp,
                },
                { id: 'albums_100', label: 'BXH Album / Mixtape', icon: Disc3 },
                { id: 'viral_50', label: 'Viral 50', icon: Flame },
                { id: 'genre_100', label: 'Top 100 Thể loại', icon: Radio },
                {
                  id: 'catalog',
                  label: `Nhạc của Main (${spotifyReleases.length})`,
                  icon: Music2,
                },
                {
                  id: 'playlists',
                  label: `Playlist cá nhân (${playlists.length})`,
                  icon: ListMusic,
                },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = subTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  data-active={active ? 'true' : undefined}
                  onClick={() => {
                    setSubTab(tab.id);
                    setLimit(10);
                  }}
                  className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-emerald-500 text-zinc-950 font-bold'
                      : 'text-zinc-300 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* INLINE SHARE-TO-PROFILE COMPOSER */}
        {shareDraft && (
          <div className="space-y-2 rounded-2xl border border-emerald-400/35 bg-[#0d1c17] p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <SpotifyTrackCover
                  src={shareDraft.coverThumbData || shareDraft.coverImage}
                  title={shareDraft.title}
                />
                <div className="min-w-0">
                  <div className="truncate text-xs font-bold text-emerald-200">
                    Chia sẻ Spotify về Trang cá nhân MXH
                  </div>
                  <div className="truncate text-[11px] text-zinc-300">
                    {shareDraft.boardLabel} #{shareDraft.rank} · “{shareDraft.title}”
                    {shareDraft.featuringArtist
                      ? ` (ft. ${shareDraft.featuringArtist})`
                      : ''}{' '}
                    — {shareDraft.artist}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShareDraft(null);
                  setShareCaption('');
                }}
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.08] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <input
              type="text"
              value={shareCaption}
              onChange={(e) => setShareCaption(e.target.value)}
              placeholder="Viết cảm nghĩ kèm bài share (bỏ trống sẽ tự tạo caption)..."
              className="min-h-[38px] w-full rounded-xl bg-[#070d0b] px-3 text-xs text-zinc-100 placeholder:text-zinc-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-emerald-400/50"
            />
            <div className="flex flex-wrap items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => handleConfirmShareDraft(false)}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-sky-500/25 px-3 text-[11px] font-bold text-sky-50 ring-1 ring-inset ring-sky-400/45 hover:bg-sky-500/35"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>Đăng về Trang cá nhân</span>
              </button>
              <button
                type="button"
                onClick={() => handleConfirmShareDraft(true)}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-emerald-500 px-3 text-[11px] font-bold text-zinc-950 hover:bg-emerald-400"
              >
                <BookOpenCheck className="h-3.5 w-3.5" />
                <span>Đăng &amp; Đưa vào truyện</span>
              </button>
            </div>
          </div>
        )}

        {/* CHARTS VIEW (Global 100 / Regional 100 / Viral 50 / Genre 100) */}
        {subTab !== 'catalog' && subTab !== 'playlists' && (
          <div className="space-y-2.5">
            {/* Anti-Privilege Status + Search & Collapse/Expand */}
            <div className="space-y-2 rounded-2xl border border-white/[0.08] bg-[#11151c] p-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className="text-zinc-300">
                  Vị trí của <strong className="text-white">{mc.name}</strong>:{' '}
                  {mainEntryOnBoard ? (
                    <strong className="text-emerald-300">
                      #{mainEntryOnBoard.rank}/{maxBoardSize} (
                      {formatCompactCountDot(mainEntryOnBoard.dailyStreams)}/ngày)
                    </strong>
                  ) : (
                    <strong className="text-amber-200">
                      Ngoài Top {maxBoardSize}
                    </strong>
                  )}
                </span>
                {!mainEntryOnBoard && (
                  <span className="text-[10px] text-zinc-400 tabular-nums">
                    Cần &ge; {formatCompactCountDot(boardCutoffDaily)} stream/ngày để vào #{maxBoardSize}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <div className="relative min-w-[140px] flex-1">
                  <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Tìm ca khúc, nghệ sĩ, thể loại..."
                    className="min-h-[34px] w-full rounded-xl bg-[#090c11] pr-2.5 pl-8 text-[11.5px] text-zinc-100 placeholder:text-zinc-500 ring-1 ring-inset ring-white/[0.09] focus:outline-none focus:ring-emerald-400/50"
                  />
                </div>
                <div className="inline-flex rounded-xl bg-[#090c11] p-0.5 ring-1 ring-inset ring-white/[0.08]">
                  {([10, 25, 100] as const).map((lim) => (
                    <button
                      key={lim}
                      type="button"
                      onClick={() => setLimit(lim)}
                      className={`min-h-[30px] rounded-lg px-2 text-[10.5px] font-semibold transition-colors whitespace-nowrap ${
                        limit === lim
                          ? 'bg-emerald-500/25 text-emerald-200'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {lim === 100 ? `Đủ ${maxBoardSize}` : `Top ${lim}`}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Virtualized 1-100 Spotify Chart Board */}
            <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#11151c]">
              <div className="flex items-center justify-between border-b border-white/[0.06] px-3 py-2 text-[11px] font-semibold text-zinc-400">
                <span>
                  {subTab === 'global_100'
                    ? 'Spotify Top 100 Global (Ca khúc)'
                    : subTab === 'regional_100'
                      ? `Spotify ${regionMeta.spotifyRegionalLabel} (Ca khúc)`
                      : subTab === 'albums_100'
                        ? `Spotify Top 100 Album / Mixtape · ${regionMeta.shortLabel}`
                        : subTab === 'viral_50'
                          ? `Spotify Viral 50 · ${regionMeta.shortLabel}`
                          : `Spotify Top 100 Thể loại · ${regionMeta.shortLabel}`}
                </span>
                <span className="tabular-nums">
                  {visibleEntries.length}/{filteredEntries.length}
                </span>
              </div>

              {visibleEntries.length === 0 ? (
                <div className="p-5 text-center text-xs text-zinc-400">
                  Không có ca khúc nào khớp từ khóa tìm kiếm.
                </div>
              ) : visibleEntries.length <= 15 ? (
                <div>
                  {visibleEntries.map((item) => (
                    <SpotifyChartRow
                      key={item.id}
                      entry={item}
                      coverSrc={resolveSpotifyEntryCover(item)}
                      onBridge={handleBridgeEntry}
                      onShare={handleOpenShareSpotifyEntry}
                    />
                  ))}
                </div>
              ) : (
                <VirtualList
                  items={visibleEntries}
                  getItemKey={getItemKey}
                  estimateItemHeight={estimateHeight}
                  renderItem={renderRow}
                  scrollMode="container"
                  gap={0}
                  overscanPx={260}
                  fallbackViewportHeight={430}
                  className="max-h-[450px] overflow-y-auto"
                  ariaLabel="Bảng xếp hạng Spotify"
                />
              )}

              {!query.trim() && filteredEntries.length > 10 && (
                <div className="border-t border-white/[0.06] bg-[#0b0e13] p-2 text-center">
                  <button
                    type="button"
                    onClick={() =>
                      setLimit((prev) =>
                        prev === 10 ? 25 : prev === 25 ? 100 : 10,
                      )
                    }
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-white/[0.06] px-3.5 text-[11.5px] font-semibold text-zinc-200 ring-1 ring-inset ring-white/[0.1] hover:bg-white/[0.12]"
                  >
                    {limit < 100 ? (
                      <>
                        <ChevronDown className="h-3.5 w-3.5" />
                        <span>
                          {limit === 10
                            ? 'Mở rộng Top 25'
                            : `Mở rộng đầy đủ 1–${filteredEntries.length}`}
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

        {/* MAIN'S SPOTIFY CATALOG */}
        {subTab === 'catalog' && (
          <div className="space-y-2.5">
            {spotifyReleases.length === 0 ? (
              <div className="rounded-2xl border border-white/[0.08] bg-[#11151c] p-5 text-center">
                <Disc3 className="mx-auto h-7 w-7 text-emerald-400" />
                <p className="mt-2 text-xs font-bold text-white">
                  Chưa có bản phát hành nào trên Spotify
                </p>
                <p className="mt-1 text-[11.5px] text-zinc-400">
                  Dùng ứng dụng &ldquo;Phân phối nhạc&rdquo; để đưa Single / EP của {mc.name} lên Spotify, YouTube và BXH cùng lúc.
                </p>
                {onOpenDistributor && (
                  <button
                    type="button"
                    onClick={onOpenDistributor}
                    className="mt-3 inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-emerald-500 px-4 text-xs font-bold text-zinc-950 hover:bg-emerald-400"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Mở Phân phối nhạc</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                {spotifyReleases.map((rel) => {
                  const spStreams =
                    rel.spotifyStreams || Math.round(rel.viewsCount * 0.45);
                  const spDaily =
                    rel.spotifyDailyStreams || Math.round(spStreams * 0.14);
                  const isProject = isMultiTrackProjectRelease(rel);
                  const projLabel = getMusicReleaseProjectLabel(rel.releaseType);
                  const tracksWithStats =
                    rel.tracks && rel.tracks.length > 0
                      ? ensureReleasePerTrackStats(rel)
                      : [];
                  const albumRank = rel.spotifyAlbumRank || rel.albumChartCurrentRank;
                  return (
                    <div
                      key={rel.id}
                      className="rounded-2xl border border-white/[0.08] bg-[#11151c] p-3"
                    >
                      <div className="flex items-center gap-2.5">
                        <SpotifyTrackCover
                          src={rel.coverThumbData || rel.coverAvatarData}
                          title={rel.title}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="truncate text-xs font-bold text-white">
                              {rel.title}
                            </span>
                            {rel.featuringArtist && (
                              <span className="shrink-0 rounded bg-fuchsia-500/20 px-1.5 py-0.5 text-[9.5px] font-bold text-fuchsia-200">
                                ft. {rel.featuringArtist}
                              </span>
                            )}
                            {isProject && (
                              <span className="shrink-0 rounded bg-amber-500/20 px-1.5 py-0.5 text-[9.5px] font-bold text-amber-200 ring-1 ring-amber-400/30">
                                {projLabel} · {Math.max(tracksWithStats.length, 1)} bài
                              </span>
                            )}
                            {albumRank && (
                              <span className="shrink-0 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9.5px] font-bold text-emerald-200 ring-1 ring-emerald-400/35 tabular-nums">
                                BXH Album #{albumRank}
                              </span>
                            )}
                            {rel.distributorName && (
                              <span className="shrink-0 rounded bg-white/[0.06] px-1.5 py-0.5 text-[9.5px] text-zinc-300">
                                {rel.distributorName}
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[10.5px] text-zinc-400 tabular-nums">
                            <span>{rel.genre}</span>
                            <span>·</span>
                            <span className="font-semibold text-emerald-300">
                              {formatCompactCountDot(spStreams)} streams
                            </span>
                            <span>·</span>
                            <span>{formatCompactCountDot(spDaily)}/ngày</span>
                            {typeof rel.royaltyEarnedUsd === 'number' &&
                              rel.royaltyEarnedUsd > 0 && (
                                <>
                                  <span>·</span>
                                  <span className="text-amber-300">
                                    Royalty {formatUsdStandard(rel.royaltyEarnedUsd)}
                                  </span>
                                </>
                              )}
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleOpenShareCatalogTrack(rel)}
                            title="Chia sẻ sản phẩm này về Trang cá nhân MXH"
                            className="inline-flex min-h-[34px] min-w-[34px] shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-200 ring-1 ring-inset ring-sky-400/30 hover:bg-sky-500/25"
                          >
                            <Share2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleBridgeCatalogTrack(rel)}
                            className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-xl bg-emerald-500/20 px-2.5 text-[11px] font-semibold text-emerald-100 ring-1 ring-inset ring-emerald-400/35 hover:bg-emerald-500/30 whitespace-nowrap"
                          >
                            <Play className="h-3 w-3 fill-current" />
                            <span>Vào truyện</span>
                          </button>
                        </div>
                      </div>

                      {/* Tách hiển thị từng bài (track) độc lập bên trong Mixtape / Album / EP */}
                      {tracksWithStats.length > 0 && (
                        <div className="mt-2.5 space-y-1 border-t border-white/[0.06] pt-2">
                          <div className="flex items-center justify-between text-[10px] font-semibold text-zinc-400">
                            <span>
                              Từng bài tách riêng ({tracksWithStats.length} track)
                            </span>
                            <span>Stream &amp; BXH Ca khúc độc lập</span>
                          </div>
                          {tracksWithStats.map((tr) => (
                            <div
                              key={tr.id}
                              className="flex items-center justify-between gap-2 rounded-lg bg-black/30 px-2.5 py-1.5 text-[10.5px]"
                            >
                              <div className="flex min-w-0 items-center gap-1.5">
                                <span className="w-5 shrink-0 font-bold text-zinc-500 tabular-nums">
                                  {String(tr.trackNumber).padStart(2, '0')}
                                </span>
                                <span className="truncate font-semibold text-zinc-100">
                                  {tr.title}
                                </span>
                                {tr.featuredArtist && (
                                  <span className="shrink-0 text-[9.5px] text-fuchsia-300">
                                    ft. {tr.featuredArtist}
                                  </span>
                                )}
                              </div>
                              <div className="flex shrink-0 items-center gap-1.5 tabular-nums">
                                {tr.billboardCurrentRank && (
                                  <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[9.5px] font-bold text-sky-200">
                                    BB #{tr.billboardCurrentRank}
                                  </span>
                                )}
                                {tr.spotifyGlobalRank && (
                                  <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9.5px] font-bold text-emerald-200">
                                    SP #{tr.spotifyGlobalRank}
                                  </span>
                                )}
                                <span className="font-semibold text-emerald-300">
                                  {formatCompactCountDot(tr.spotifyStreams || 0)}
                                </span>
                                <span className="text-[9.5px] text-zinc-400">
                                  ({formatCompactCountDot(tr.spotifyDailyStreams || 0)}/ng)
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* PERSONAL PLAYLISTS WITH DRAG & DROP FROM CATALOG + GLOBAL 1-100 / VIRAL 50 */}
        {subTab === 'playlists' && (
          <div className="space-y-2.5">
            {/* Tạo & chọn Playlist cá nhân */}
            <div className="space-y-2 rounded-2xl border border-emerald-500/20 bg-[#11151c] p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                  <ListMusic className="h-4 w-4 text-emerald-400" />
                  <span>Playlist cá nhân trên Spotify</span>
                </div>
                <span className="text-[10px] text-zinc-400">
                  Kéo thả bài hoặc bấm + Thêm
                </span>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleCreatePlaylist();
                }}
                className="flex items-center gap-1.5"
              >
                <input
                  type="text"
                  value={newPlaylistName}
                  onChange={(e) => setNewPlaylistName(e.target.value)}
                  placeholder="Đặt tên playlist mới (VD: Late Night Studio)..."
                  className="min-h-[36px] min-w-0 flex-1 rounded-xl bg-[#090c11] px-3 text-[11.5px] text-zinc-100 placeholder:text-zinc-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-emerald-400/50"
                />
                <button
                  type="submit"
                  disabled={!newPlaylistName.trim()}
                  className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl bg-emerald-500 px-3 text-[11.5px] font-bold text-zinc-950 transition-colors hover:bg-emerald-400 disabled:opacity-45 whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Tạo</span>
                </button>
              </form>

              {playlists.length > 0 && (
                <div
                  {...playlistTabsDrag}
                  className="mobile-h-tabs flex items-center gap-1.5 overflow-x-auto flex-nowrap whitespace-nowrap touch-pan-x scrollbar-none pt-0.5"
                >
                  {playlists.map((pl) => {
                    const isSel = activePlaylist?.id === pl.id;
                    return (
                      <button
                        key={pl.id}
                        type="button"
                        data-active={isSel ? 'true' : undefined}
                        onClick={() => setSelectedPlaylistId(pl.id)}
                        className={`inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                          isSel
                            ? 'bg-emerald-500/25 text-emerald-100 ring-1 ring-emerald-400/45'
                            : 'bg-white/[0.05] text-zinc-300 ring-1 ring-white/[0.08] hover:bg-white/[0.1]'
                        }`}
                      >
                        <span className="max-w-[130px] truncate">{pl.name}</span>
                        <span className="rounded-md bg-black/35 px-1.5 py-0.5 text-[9.5px] tabular-nums">
                          {pl.tracks.length}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Khu vực Playlist đang chọn (Drop Zone) */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'copy';
                if (!isDropZoneActive) setIsDropZoneActive(true);
              }}
              onDragLeave={() => setIsDropZoneActive(false)}
              onDrop={(e) => handleDropOnPlaylist(e)}
              className={`rounded-2xl border p-3 transition-colors ${
                isDropZoneActive
                  ? 'border-dashed border-emerald-400 bg-emerald-500/12 ring-2 ring-emerald-400/25'
                  : 'border-white/[0.08] bg-[#11151c]'
              }`}
            >
              {activePlaylist ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-2">
                    {editingPlaylistId === activePlaylist.id ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          handleSaveRenamePlaylist(activePlaylist.id);
                        }}
                        className="flex min-w-0 flex-1 items-center gap-1.5"
                      >
                        <input
                          type="text"
                          value={editingPlaylistName}
                          onChange={(e) =>
                            setEditingPlaylistName(e.target.value)
                          }
                          autoFocus
                          className="min-h-[32px] min-w-0 flex-1 rounded-lg bg-[#090c11] px-2.5 text-xs font-semibold text-white ring-1 ring-emerald-400/45 focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500 text-zinc-950"
                          aria-label="Lưu tên playlist"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingPlaylistId(null)}
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.07] text-zinc-300"
                          aria-label="Hủy đổi tên"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </form>
                    ) : (
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <h4 className="truncate text-xs font-extrabold text-white">
                            {activePlaylist.name}
                          </h4>
                          <span className="shrink-0 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9.5px] font-bold text-emerald-200 tabular-nums">
                            {activePlaylist.tracks.length} bài
                          </span>
                        </div>
                        <p className="mt-0.5 text-[10px] text-zinc-400">
                          Kéo bài từ kho bên dưới thả vào đây hoặc kéo đổi thứ tự
                        </p>
                      </div>
                    )}

                    {editingPlaylistId !== activePlaylist.id && (
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPlaylistId(activePlaylist.id);
                            setEditingPlaylistName(activePlaylist.name);
                          }}
                          title="Đổi tên playlist"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.06] text-zinc-300 hover:bg-white/[0.12] hover:text-white"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleDeletePlaylist(activePlaylist.id)
                          }
                          title="Xóa playlist"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500/15 text-rose-300 hover:bg-rose-500/25"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                        {activePlaylist.tracks.length > 0 && (
                          <button
                            type="button"
                            onClick={() => handleBridgePlaylist(activePlaylist)}
                            className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-emerald-500/20 px-2 text-[10.5px] font-semibold text-emerald-100 ring-1 ring-emerald-400/35 hover:bg-emerald-500/30 whitespace-nowrap"
                          >
                            <BookOpenCheck className="h-3 w-3" />
                            <span>Vào truyện</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {activePlaylist.tracks.length === 0 ? (
                    <div className="mt-2.5 rounded-xl border border-dashed border-white/[0.12] bg-[#090c11]/80 px-3 py-5 text-center">
                      <ListMusic className="mx-auto h-6 w-6 text-emerald-400/80" />
                      <p className="mt-1.5 text-[11.5px] font-semibold text-zinc-200">
                        Playlist đang trống
                      </p>
                      <p className="mt-0.5 text-[10.5px] text-zinc-400">
                        Kéo thả ca khúc từ Catalog của Main, Global 1–100 hoặc Viral 50 bên dưới vào khung này (hoặc bấm + Thêm).
                      </p>
                    </div>
                  ) : (
                    <div className="mt-2 max-h-[240px] divide-y divide-white/[0.05] overflow-y-auto rounded-xl border border-white/[0.06] bg-[#090c11]">
                      {activePlaylist.tracks.map((tr, idx) => (
                        <div
                          key={tr.id}
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.effectAllowed = 'move';
                            e.dataTransfer.setData(
                              DND_REORDER_MIME,
                              String(idx),
                            );
                            e.dataTransfer.setData('text/plain', tr.title);
                          }}
                          onDragOver={(e) => {
                            e.preventDefault();
                          }}
                          onDrop={(e) => {
                            e.stopPropagation();
                            handleDropOnPlaylist(e, idx);
                          }}
                          className="flex cursor-grab items-center gap-2 px-2.5 py-2 hover:bg-white/[0.03] active:cursor-grabbing"
                        >
                          <GripVertical className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
                          <span className="w-5 shrink-0 text-center text-[10.5px] font-bold text-emerald-300 tabular-nums">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-[11.5px] font-bold text-zinc-100">
                              {tr.title}
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[10px] text-zinc-400">
                              <span className="truncate text-zinc-300">
                                {tr.artist}
                              </span>
                              <span className="rounded bg-white/[0.06] px-1 py-0.2 text-[9px] text-zinc-300">
                                {tr.source === 'catalog'
                                  ? 'Catalog Main'
                                  : tr.source === 'global_100'
                                    ? `Global #${tr.sourceRank || '?'}`
                                    : tr.source === 'viral_50'
                                      ? `Viral #${tr.sourceRank || '?'}`
                                      : 'BXH'}
                              </span>
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-0.5">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() =>
                                handleMoveTrackInPlaylist(
                                  activePlaylist.id,
                                  idx,
                                  idx - 1,
                                )
                              }
                              aria-label="Đưa lên"
                              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.08] hover:text-white disabled:opacity-30"
                            >
                              <ArrowUp className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === activePlaylist.tracks.length - 1}
                              onClick={() =>
                                handleMoveTrackInPlaylist(
                                  activePlaylist.id,
                                  idx,
                                  idx + 1,
                                )
                              }
                              aria-label="Đưa xuống"
                              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.08] hover:text-white disabled:opacity-30"
                            >
                              <ArrowDown className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleRemoveTrackFromPlaylist(
                                  activePlaylist.id,
                                  tr.id,
                                )
                              }
                              aria-label="Xóa khỏi playlist"
                              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-rose-300/85 hover:bg-rose-500/20 hover:text-rose-200"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="py-4 text-center">
                  <p className="text-xs font-bold text-zinc-100">
                    Chưa có playlist cá nhân nào
                  </p>
                  <p className="mt-1 text-[11px] text-zinc-400">
                    Nhập tên để tạo playlist ở trên, hoặc kéo thả / bấm + Thêm bất kỳ ca khúc nào bên dưới để tự tạo playlist mới.
                  </p>
                </div>
              )}
            </div>

            {/* Kho chọn bài tích hợp (Catalog Main + Global 1–100 + Viral 50) để kéo thả vào Playlist */}
            <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#11151c]">
              <div className="space-y-2 border-b border-white/[0.06] p-2.5">
                <div
                  {...playlistSourceTabsDrag}
                  className="mobile-h-tabs flex items-center gap-1 overflow-x-auto flex-nowrap whitespace-nowrap touch-pan-x scrollbar-none"
                >
                  {(
                    [
                      {
                        id: 'global_100' as const,
                        label: `Global 1–100 (${spotifyCharts.global_100?.length || 0})`,
                        icon: Globe2,
                      },
                      {
                        id: 'viral_50' as const,
                        label: `Viral 50 (${spotifyCharts.viral_50?.length || 0})`,
                        icon: Flame,
                      },
                      {
                        id: 'catalog' as const,
                        label: `Catalog Main (${catalogPickableTracks.length})`,
                        icon: Music2,
                      },
                    ] as const
                  ).map((src) => {
                    const Icon = src.icon;
                    const active = playlistSourceMode === src.id;
                    return (
                      <button
                        key={src.id}
                        type="button"
                        data-active={active ? 'true' : undefined}
                        onClick={() => setPlaylistSourceMode(src.id)}
                        className={`inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-lg px-2.5 text-[10.5px] font-semibold transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-emerald-500 text-zinc-950 font-bold'
                            : 'bg-white/[0.05] text-zinc-300 hover:bg-white/[0.1]'
                        }`}
                      >
                        <Icon className="h-3 w-3 shrink-0" />
                        <span>{src.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <div className="relative min-w-[140px] flex-1">
                    <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                    <input
                      type="text"
                      value={playlistSourceQuery}
                      onChange={(e) => setPlaylistSourceQuery(e.target.value)}
                      placeholder="Tìm bài để kéo thả vào playlist..."
                      className="min-h-[34px] w-full rounded-xl bg-[#090c11] pr-2.5 pl-8 text-[11px] text-zinc-100 placeholder:text-zinc-500 ring-1 ring-inset ring-white/[0.09] focus:outline-none focus:ring-emerald-400/50"
                    />
                  </div>
                  {playlistSourceMode !== 'catalog' && (
                    <div className="inline-flex rounded-xl bg-[#090c11] p-0.5 ring-1 ring-inset ring-white/[0.08]">
                      {([10, 25, 100] as const).map((lim) => (
                        <button
                          key={lim}
                          type="button"
                          onClick={() => setPlaylistSourceLimit(lim)}
                          className={`min-h-[28px] rounded-lg px-2 text-[10px] font-semibold transition-colors whitespace-nowrap ${
                            playlistSourceLimit === lim
                              ? 'bg-emerald-500/25 text-emerald-200'
                              : 'text-zinc-400 hover:text-zinc-200'
                          }`}
                        >
                          {lim === 100
                            ? playlistSourceMode === 'viral_50'
                              ? 'Đủ 50'
                              : 'Đủ 100'
                            : `Top ${lim}`}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {playlistSourceTracks.length === 0 ? (
                <div className="p-4 text-center text-[11px] text-zinc-400">
                  {playlistSourceMode === 'catalog'
                    ? 'Main chưa phát hành bài nào lên Spotify. Chuyển sang Global 1–100 hoặc Viral 50 để chọn bài.'
                    : 'Không tìm thấy ca khúc phù hợp.'}
                </div>
              ) : playlistSourceTracks.length <= 15 ? (
                <div className="max-h-[300px] overflow-y-auto">
                  {playlistSourceTracks.map((tr) => (
                    <PlaylistSourceRow
                      key={tr.id}
                      track={tr}
                      alreadyAdded={activePlaylistTrackSigs.has(
                        normalizeTrackSig(tr.title, tr.artist),
                      )}
                      onAdd={handleAddTrackToPlaylist}
                    />
                  ))}
                </div>
              ) : (
                <VirtualList
                  items={playlistSourceTracks}
                  getItemKey={getPlaylistSourceKey}
                  estimateItemHeight={estimatePlaylistSourceHeight}
                  renderItem={renderPlaylistSourceRow}
                  scrollMode="container"
                  gap={0}
                  overscanPx={220}
                  fallbackViewportHeight={300}
                  className="max-h-[300px] overflow-y-auto"
                  ariaLabel="Kho chọn ca khúc vào Playlist Spotify"
                />
              )}
            </div>
          </div>
        )}
      </div>
    );
  },
);
ShowbizSpotifyApp.displayName = 'ShowbizSpotifyApp';
