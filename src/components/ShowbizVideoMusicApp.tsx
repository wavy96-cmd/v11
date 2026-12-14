import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  BadgeCheck,
  BookOpenCheck,
  ChevronDown,
  ChevronUp,
  Crown,
  Disc3,
  Eye,
  FileText,
  Flame,
  Globe2,
  Heart,
  ImagePlus,
  Loader2,
  MessageCircle,
  MessageSquare,
  Music2,
  Play,
  RefreshCw,
  Search,
  Send,
  Sparkles,
  Trash2,
  TrendingUp,
  Trophy,
  Upload,
  Users,
  X,
} from 'lucide-react';
import type {
  ArkState,
  ShowbizFanCommentTone,
  ShowbizLyricBarPresetId,
  ShowbizMusicComment,
  ShowbizMusicCommentReply,
  ShowbizMusicRelease,
  ShowbizMusicReleaseType,
  ShowbizPhoneState,
  ShowbizPhoneToStoryEvent,
  ShowbizReactionCreatorStyle,
  ShowbizTrendingCategory,
  ShowbizTrendingItem,
  ShowbizYoutubeChannelEntry,
  ShowbizYoutubeCreatorType,
  ShowbizYoutubeMcCommentActivity,
  ShowbizYoutubeReactionVideo,
} from '../types/ark';
import { hasImageGeneratorConfigured } from '../types/ark';
import { useResolvedMediaUrl } from '../hooks/useResolvedMediaUrl';
import {
  buildMusicReleaseStoryBridgePrompt,
  buildTrendingStoryBridgePrompt,
  buildYoutubeMilestoneStoryBridgePrompt,
  composeAndGenerateMusicCoverWithAi,
  compressMusicCoverAvatar,
  evaluateMainShowbizFame,
  formatCompactMediaCount,
  generateMusicFanReactionsWithAi,
  generateTrendingVideoComments,
  getStoryClockCompactLabel,
  makeYoutubeVideoCommentKey,
  mergePreservedMcCommentsIntoTrendingVideos,
  refreshShowbizTrendingWithAi,
  syncAllTrendingYoutubeCommentsFromStory,
  syncYoutubeSubLeaderboard,
} from '../utils/showbizMediaEngine';
import {
  buildYoutubeReactionStoryBridgePrompt,
  createReactionVideoForTarget,
  ensureAndRefreshYoutubeReactions,
} from '../utils/showbizReactionEngine';
import {
  generateReactionCommentsWithAi,
  generateReactionOwnerAndViewerRepliesWithAi,
  generateReleaseMcCommentRepliesWithAi,
  generateYoutubeAudienceCommentsWithAi,
  generateYoutubeOwnerAndCommunityRepliesWithAi,
  getCleanMcStageName,
  matchesReactionVideo,
} from '../utils/showbizSocialAi';
import { getShowbizMcProfile, makeShowbizHandle } from '../utils/showbizPhone';
import {
  getMusicReleaseProjectLabel,
  getShowbizRegionMeta,
  resolveActiveFourBarFocus,
  SHOWBIZ_LYRIC_BAR_PRESETS,
  sliceLyricsIntoFourBarBlocks,
} from '../utils/showbizRegionEngine';
import {
  resolveMusicGenreProfile,
  SHOWBIZ_MUSIC_GENRE_LABELS,
  SHOWBIZ_MUSIC_GENRES,
} from '../utils/showbizMusicGenres';
import { getStoryClockStamp } from '../utils/storyClock';
import { useScrollActiveTabIntoView } from '../utils/useScrollActiveTabIntoView';
import { VirtualList } from './VirtualList';

type VideoMusicSubTab = 'trending' | 'reaction' | 'leaderboard' | 'upload' | 'my_music';
type ReactionStyleFilter = 'all' | 'mc_only' | ShowbizReactionCreatorStyle;
type FanToneFilter = 'all' | 'fan' | 'netizen' | 'hater' | 'critic';
type CreatorTypeFilter = 'all' | 'music' | 'streamer' | 'vlogger' | 'podcast';
type LeaderboardLimitMode = 10 | 25 | 100;

interface ShowbizVideoMusicAppProps {
  state: ArkState;
  phone: ShowbizPhoneState;
  onUpdatePhone: (
    updater: (prev: ShowbizPhoneState) => ShowbizPhoneState,
  ) => void;
  onBridgeToStory: (
    storyPrompt: string,
    options?: { autoSend?: boolean },
  ) => void;
  onShowBanner?: (text: string, type?: 'info' | 'err') => void;
  onShareToDm?: (payload: {
    title: string;
    summary: string;
    kind: 'news' | 'video' | 'post';
  }) => void;
}

const RELEASE_TYPE_LABELS: Record<ShowbizMusicReleaseType, string> = {
  single: 'Single',
  mv: 'MV Official',
  demo: 'Demo / Audio',
  live: 'Live Stage',
  ep: 'EP / Mini Album',
  mixtape: 'Mixtape',
  album: 'Album (LP)',
};

const TRENDING_CATEGORY_LABELS: Record<ShowbizTrendingCategory, string> = {
  music: 'Âm nhạc',
  drama: 'Drama / Nóng',
  stage: 'Sân khấu',
  variety: 'Giải trí',
  vlog: 'Hậu trường',
  interview: 'Phỏng vấn',
};

const GENRE_PRESETS = SHOWBIZ_MUSIC_GENRE_LABELS;

function getToneLabel(tone: ShowbizFanCommentTone, badgeLabel?: string): string {
  if (badgeLabel) return badgeLabel;
  switch (tone) {
    case 'stan':
      return 'Fan cứng';
    case 'fan':
      return 'Fan idol';
    case 'hater':
      return 'Anti-fan';
    case 'critic':
      return 'Chuyên môn';
    case 'npc':
      return 'Trong giới';
    default:
      return 'CĐM';
  }
}

function getToneTextColor(tone: ShowbizFanCommentTone): string {
  switch (tone) {
    case 'stan':
    case 'fan':
      return 'text-rose-300';
    case 'hater':
      return 'text-amber-300';
    case 'critic':
      return 'text-sky-300';
    case 'npc':
      return 'text-emerald-300';
    default:
      return 'text-slate-400';
  }
}

/**
 * Small crisp cover avatar stored strictly inside each Main music release record.
 * Never depends on or shares chat-turn temporary image arrays.
 */
const MusicCoverAvatar: React.FC<{
  src?: string;
  title: string;
  size?: 'sm' | 'md' | 'lg';
}> = React.memo(({ src, title, size = 'md' }) => {
  const { resolvedUrl } = useResolvedMediaUrl(src, {
    keyHint: `sb_music_cov_${title.slice(0, 18)}`,
    pageIndex: null,
    kind: 'misc',
    enabled: Boolean(src),
  });
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [resolvedUrl]);

  const sizeClass =
    size === 'sm'
      ? 'aspect-square h-11 w-11 rounded-xl'
      : size === 'lg'
        ? 'aspect-square h-16 w-16 rounded-2xl'
        : 'aspect-square h-13 w-13 rounded-xl';

  if (resolvedUrl && !imgFailed) {
    return (
      <div
        className={`${sizeClass} relative shrink-0 overflow-hidden bg-slate-900 ring-1 ring-white/15`}
      >
        <img
          src={resolvedUrl}
          alt={`Ảnh bìa ${title}`}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-[50%_18%]"
        />
      </div>
    );
  }

  return (
    <div
      className={`${sizeClass} flex shrink-0 items-center justify-center bg-gradient-to-br from-slate-800 via-slate-900 to-rose-950 text-rose-300 ring-1 ring-white/12`}
      aria-label={`Bìa nhạc mặc định ${title}`}
    >
      <Disc3 className={size === 'lg' ? 'h-7 w-7' : 'h-5 w-5'} />
    </div>
  );
});

const TrendingThumb: React.FC<{
  item: ShowbizTrendingItem;
}> = React.memo(({ item }) => {
  const { resolvedUrl } = useResolvedMediaUrl(item.thumbnailData, {
    keyHint: `sb_tr_thumb_${item.id}`,
    pageIndex: null,
    kind: 'misc',
    enabled: Boolean(item.thumbnailData),
  });
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [resolvedUrl]);

  return (
    <div
      className="relative aspect-[16/10] w-[118px] shrink-0 overflow-hidden rounded-xl bg-slate-900 ring-1 ring-white/12 sm:w-[134px]"
      style={
        !resolvedUrl || failed
          ? {
              background:
                item.accentGradient ||
                'linear-gradient(135deg, #0f172a 0%, #1e293b 55%, #090f1b 100%)',
            }
          : undefined
      }
    >
      {resolvedUrl && !failed ? (
        <>
          <img
            src={resolvedUrl}
            alt={item.title}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="h-full w-full object-cover object-[50%_18%]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
        </>
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-black/45 text-white ring-1 ring-white/25">
            <Play className="ml-0.5 h-4 w-4 fill-current" />
          </div>
        </div>
      )}
      <span className="absolute top-1.5 left-1.5 rounded-md bg-black/75 px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums">
        #{item.rank}
      </span>
      <span className="absolute right-1.5 bottom-1.5 rounded bg-black/80 px-1.5 py-0.5 text-[9.5px] font-semibold text-slate-100 tabular-nums">
        {item.durationLabel}
      </span>
    </div>
  );
});

const CREATOR_TYPE_BADGE: Record<ShowbizYoutubeCreatorType, string> = {
  artist: 'Nghệ sĩ',
  label: 'Hãng đĩa',
  streamer: 'Streamer',
  vlogger: 'Vlogger',
  entertainment: 'Giải trí / Viral',
  podcast: 'Podcast / Media',
  npc: 'Nhân vật truyện',
};

const YoutubeLeaderboardRow: React.FC<{
  ch: ShowbizYoutubeChannelEntry;
}> = React.memo(({ ch }) => {
  const rankDelta =
    typeof ch.prevRank === 'number' ? ch.prevRank - ch.rank : 0;
  const rankBadgeClass =
    ch.rank === 1
      ? 'bg-amber-400/20 text-amber-200 ring-1 ring-amber-400/40'
      : ch.rank === 2
        ? 'bg-slate-200/15 text-slate-100 ring-1 ring-slate-300/35'
        : ch.rank === 3
          ? 'bg-orange-400/20 text-orange-200 ring-1 ring-orange-400/35'
          : ch.rank <= 10
            ? 'bg-rose-500/15 text-rose-200 ring-1 ring-rose-400/25'
            : 'bg-white/[0.05] text-slate-300';

  return (
    <div
      className={`flex items-center gap-2.5 border-b border-white/[0.05] px-3 py-2.5 ${
        ch.isMain
          ? 'bg-rose-500/14 ring-1 ring-inset ring-rose-400/35'
          : ch.isStoryNpc
            ? 'bg-emerald-500/[0.05]'
            : ''
      }`}
    >
      <div
        className={`flex h-7 w-8 shrink-0 items-center justify-center rounded-lg text-[11px] font-extrabold tabular-nums ${rankBadgeClass}`}
      >
        {ch.rank}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1">
          <span
            className={`truncate text-xs font-bold ${
              ch.isMain ? 'text-rose-100' : 'text-slate-100'
            }`}
          >
            {ch.name}
          </span>
          {ch.verified && (
            <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-sky-400" />
          )}
          {ch.isMain && (
            <span className="shrink-0 text-[10px] font-bold text-rose-300">
              · Bạn
            </span>
          )}
          {ch.isStoryNpc && !ch.isMain && (
            <span className="shrink-0 text-[10px] font-semibold text-emerald-300">
              · Save
            </span>
          )}
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[10.5px] text-slate-400">
          {ch.creatorType && (
            <span className="font-medium text-sky-300/90">
              {CREATOR_TYPE_BADGE[ch.creatorType]}
            </span>
          )}
          {ch.creatorType && <span aria-hidden="true">·</span>}
          <span className="truncate">{ch.category}</span>
          {rankDelta !== 0 && (
            <span
              className={`inline-flex items-center font-semibold tabular-nums ${
                rankDelta > 0 ? 'text-emerald-300' : 'text-rose-300'
              }`}
            >
              {rankDelta > 0 ? (
                <ArrowUpRight className="h-3 w-3" />
              ) : (
                <ArrowDownRight className="h-3 w-3" />
              )}
              {Math.abs(rankDelta)}
            </span>
          )}
        </div>
      </div>

      <div className="shrink-0 text-right tabular-nums">
        <div className="text-xs font-bold text-white">
          {formatCompactMediaCount(ch.subscribers)}{' '}
          <span className="text-[10px] font-normal text-rose-300">sub</span>
        </div>
        {typeof ch.instaFollowers === 'number' && ch.instaFollowers > 0 && (
          <div className="text-[10px] text-slate-400">
            IG {formatCompactMediaCount(ch.instaFollowers)}
          </div>
        )}
      </div>
    </div>
  );
});
YoutubeLeaderboardRow.displayName = 'YoutubeLeaderboardRow';

export const ShowbizVideoMusicApp: React.FC<ShowbizVideoMusicAppProps> =
  React.memo(({ state, phone, onUpdatePhone, onBridgeToStory, onShowBanner, onShareToDm }) => {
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

    const storyClockLabel = getStoryClockCompactLabel(state);
    const trendingItems = phone.trendingVideos || [];
    const musicReleases = phone.musicReleases || [];
    const canGenImages = hasImageGeneratorConfigured(state.config);

    const fameAssessment = useMemo(
      () => evaluateMainShowbizFame(state, phone),
      [state, phone],
    );
    const boardSync = useMemo(
      () => syncYoutubeSubLeaderboard(state, phone),
      [state, phone],
    );
    const creatorStats = boardSync.creatorStats;
    const regionMeta = useMemo(
      () => getShowbizRegionMeta(boardSync.region),
      [boardSync.region],
    );

    // Khởi tạo & lưu bền vững kho video YouTube Streamer Reaction
    const reactionVideos = phone.youtubeReactionVideos || [];
    const [reactionStyleFilter, setReactionStyleFilter] =
      useState<ReactionStyleFilter>('all');
    const [expandedReactionId, setExpandedReactionId] = useState<string>('');
    const [expandedReactionComments, setExpandedReactionComments] = useState<
      Record<string, boolean>
    >({});
    const [reactionCommentDrafts, setReactionCommentDrafts] = useState<
      Record<string, string>
    >({});
    const [reloadingReactionId, setReloadingReactionId] = useState<string | null>(null);
    const [replyingReactionId, setReplyingReactionId] = useState<string | null>(null);
    const [replyingTrendingVideoId, setReplyingTrendingVideoId] = useState<string | null>(null);
    const [invitePickerOpen, setInvitePickerOpen] = useState(false);

    const didInitReactionRef = useRef<string>('');
    useEffect(() => {
      const stamp = getStoryClockStamp(state.memory?.storyClock);
      const initKey = `${stamp.dayKey}|${(state.turns || []).length}|${reactionVideos.length}`;
      if (didInitReactionRef.current === initKey) return;
      didInitReactionRef.current = initKey;
      const rxRes = ensureAndRefreshYoutubeReactions(state, phone);
      if (rxRes.changed || phone.lastYoutubeReactionsDayKey !== stamp.dayKey) {
        onUpdatePhone((prev) => {
          const fresh = ensureAndRefreshYoutubeReactions(state, prev);
          return {
            ...prev,
            youtubeReactionVideos: fresh.videos,
            lastYoutubeReactionsUpdatedAt: Date.now(),
            lastYoutubeReactionsDayKey: stamp.dayKey,
          };
        });
      }
    }, [state, phone, reactionVideos.length, onUpdatePhone]);

    const filteredReactionVideos = useMemo(() => {
      if (reactionStyleFilter === 'all') return reactionVideos;
      if (reactionStyleFilter === 'mc_only') {
        return reactionVideos.filter((v) => v.isMcTarget);
      }
      return reactionVideos.filter((v) => v.creatorStyle === reactionStyleFilter);
    }, [reactionVideos, reactionStyleFilter]);

    const handleRefreshReactions = () => {
      const stamp = getStoryClockStamp(state.memory?.storyClock);
      let added = 0;
      onUpdatePhone((prev) => {
        const res = ensureAndRefreshYoutubeReactions(state, prev, {
          forceRefresh: true,
        });
        added = res.addedCount;
        return {
          ...prev,
          youtubeReactionVideos: res.videos,
          lastYoutubeReactionsUpdatedAt: Date.now(),
          lastYoutubeReactionsDayKey: stamp.dayKey,
          stateRevision: (prev.stateRevision || 0) + 1,
        };
      });
      onShowBanner?.(
        added > 0
          ? `Đã quét thêm ${added} video Streamer Reaction âm nhạc mới.`
          : 'Danh sách YouTube Reaction đã được làm mới theo BXH & mạch truyện.',
        'info',
      );
    };

    const handleInviteStreamerReaction = (target: {
      trackTitle: string;
      artistName: string;
      genre: string;
      releaseId?: string;
      releaseType?: ShowbizMusicReleaseType;
      isMcTarget?: boolean;
      isMultiTrack?: boolean;
    }) => {
      const stamp = getStoryClockStamp(state.memory?.storyClock);
      const newVideo = createReactionVideoForTarget(
        state,
        target,
        Date.now() % 97,
      );
      onUpdatePhone((prev) => ({
        ...prev,
        youtubeReactionVideos: [
          newVideo,
          ...(prev.youtubeReactionVideos || []),
        ].slice(0, 32),
        lastYoutubeReactionsUpdatedAt: Date.now(),
        lastYoutubeReactionsDayKey: stamp.dayKey,
        stateRevision: (prev.stateRevision || 0) + 1,
      }));
      setExpandedReactionId(newVideo.id);
      setInvitePickerOpen(false);
      onShowBanner?.(
        `${newVideo.channelName} vừa lên sóng video reaction "${target.trackTitle}" (${newVideo.scoreOutOf10}/10).`,
        'info',
      );
    };

    const handleToggleLikeReaction = (videoId: string) => {
      onUpdatePhone((prev) => ({
        ...prev,
        youtubeReactionVideos: (prev.youtubeReactionVideos || []).map((v) =>
          v.id === videoId
            ? {
                ...v,
                likedByMc: !v.likedByMc,
                likesCount: Math.max(0, v.likesCount + (v.likedByMc ? -1 : 1)),
              }
            : v,
        ),
      }));
    };

    const handleReloadReactionComments = async (video: ShowbizYoutubeReactionVideo) => {
      if (reloadingReactionId === video.id) return;
      setReloadingReactionId(video.id);
      setExpandedReactionComments((prev) => ({ ...prev, [video.id]: true }));
      try {
        const aiRes = await generateReactionCommentsWithAi(state, phone, video);
        if (aiRes.ok) {
          onUpdatePhone((prev) => ({
            ...prev,
            youtubeReactionVideos: (prev.youtubeReactionVideos || []).map((v) => {
              if (!matchesReactionVideo(v, video)) return v;
              const existingMc = (v.comments || []).filter((c) => c.isMc).map((cm) => {
                if (
                  aiRes.mcOwnerReply &&
                  cm.id === aiRes.mcOwnerReply.targetCommentId
                ) {
                  const existingReps = cm.replies || [];
                  const seenR = new Set(
                    existingReps.map((r) =>
                      `${String(r.authorHandle || '')}::${String(r.text || '').slice(0, 48)}`.toLowerCase(),
                    ),
                  );
                  const freshReps = aiRes.mcOwnerReply.replies.filter(
                    (r) =>
                      !seenR.has(
                        `${String(r.authorHandle || '')}::${String(r.text || '').slice(0, 48)}`.toLowerCase(),
                      ),
                  );
                  return {
                    ...cm,
                    ...(aiRes.mcOwnerReply.artistHeartedBy
                      ? { artistHeartedBy: aiRes.mcOwnerReply.artistHeartedBy }
                      : {}),
                    replies: [...existingReps, ...freshReps].slice(0, 18),
                  };
                }
                return cm;
              });
              const seen = new Set<string>();
              const merged: ShowbizMusicComment[] = [];
              for (const cm of [...existingMc, ...aiRes.comments]) {
                const dk = `${String(cm.authorHandle || '').toLowerCase()}::${String(cm.text || '').trim().toLowerCase().slice(0, 64)}`;
                if (seen.has(dk)) continue;
                seen.add(dk);
                merged.push(cm);
              }
              return {
                ...v,
                viewsCount: v.viewsCount + 1_200 + aiRes.comments.length * 450,
                likesCount: v.likesCount + 85 + aiRes.comments.length * 24,
                comments: merged.slice(0, 28),
              };
            }),
            stateRevision: (prev.stateRevision || 0) + 1,
          }));
          onShowBanner?.(
            `Đã tải +${aiRes.comments.length} bình luận Reaction mới từ AI (giữ nguyên bình luận của bạn).`,
            'info',
          );
        } else {
          onShowBanner?.(
            aiRes.errorMessage || 'Chưa tải được bình luận Reaction mới từ Model Điện thoại.',
            'err',
          );
        }
      } catch (err) {
        onShowBanner?.(
          err instanceof Error && err.message
            ? `Lỗi khi tải bình luận Reaction: ${err.message}`
            : 'Không thể tải bình luận Reaction lúc này.',
          'err',
        );
      } finally {
        setReloadingReactionId((cur) => (cur === video.id ? null : cur));
      }
    };

    const handleSubmitMcReactionComment = async (video: ShowbizYoutubeReactionVideo) => {
      const raw = (reactionCommentDrafts[video.id] || '').trim();
      if (!raw) return;
      const now = Date.now();
      const stamp = getStoryClockStamp(state.memory?.storyClock);
      const cleanName = getCleanMcStageName(state);
      const mcComment: ShowbizMusicComment = {
        id: `yt_rx_mc_${now}_${Math.random().toString(36).slice(2, 6)}`,
        authorName: cleanName,
        authorHandle: mc.handle || makeShowbizHandle(cleanName),
        tone: 'npc',
        badgeLabel: 'Nghệ sĩ chính chủ',
        text: raw.slice(0, 420),
        likes: 28 + (now % 90),
        likedByMc: true,
        isMc: true,
        createdAt: now,
        storyTimeLabel: stamp.dateLabel,
      };
      onUpdatePhone((prev) => ({
        ...prev,
        youtubeReactionVideos: (prev.youtubeReactionVideos || []).map((v) =>
          matchesReactionVideo(v, video)
            ? { ...v, comments: [mcComment, ...(v.comments || [])].slice(0, 28) }
            : v,
        ),
        stateRevision: (prev.stateRevision || 0) + 1,
      }));
      setReactionCommentDrafts((prev) => ({ ...prev, [video.id]: '' }));
      setExpandedReactionComments((prev) => ({ ...prev, [video.id]: true }));
      setReplyingReactionId(video.id);
      onShowBanner?.(
        `Đã gửi bình luận dưới video reaction của ${video.channelName} — đang chờ chủ kênh phản hồi...`,
        'info',
      );

      try {
        const aiRes = await generateReactionOwnerAndViewerRepliesWithAi(
          state,
          phone,
          video,
          raw,
        );
        if (aiRes.ok && aiRes.replies.length > 0) {
          onUpdatePhone((prev) => ({
            ...prev,
            youtubeReactionVideos: (prev.youtubeReactionVideos || []).map((v) => {
              if (!matchesReactionVideo(v, video)) return v;
              return {
                ...v,
                comments: (v.comments || []).map((cm) => {
                  if (cm.id !== mcComment.id) return cm;
                  const existingReps = cm.replies || [];
                  return {
                    ...cm,
                    likes: Math.max(cm.likes, 180 + (now % 420)),
                    ...(aiRes.artistHeartedBy
                      ? { artistHeartedBy: aiRes.artistHeartedBy }
                      : {}),
                    replies: [...existingReps, ...aiRes.replies].slice(0, 18),
                  };
                }),
              };
            }),
            stateRevision: (prev.stateRevision || 0) + 1,
          }));
          onShowBanner?.(
            `${video.channelName} & khán giả vừa phản hồi bình luận của bạn!`,
            'info',
          );
        } else if (aiRes.errorMessage) {
          onShowBanner?.(
            `Đã gửi bình luận (chưa tải được phản hồi AI: ${aiRes.errorMessage}).`,
            'err',
          );
        }
      } catch (err) {
        onShowBanner?.(
          err instanceof Error && err.message
            ? `Lỗi khi lấy phản hồi Reaction: ${err.message}`
            : 'Không thể lấy phản hồi từ chủ kênh Reaction lúc này.',
          'err',
        );
      } finally {
        setReplyingReactionId((cur) => (cur === video.id ? null : cur));
      }
    };

    const handleBridgeReactionToStory = (video: ShowbizYoutubeReactionVideo) => {
      const prompt = buildYoutubeReactionStoryBridgePrompt(video, mc.name || 'Wavy');
      const now = Date.now();
      onUpdatePhone((prev) => ({
        ...prev,
        youtubeReactionVideos: (prev.youtubeReactionVideos || []).map((v) =>
          v.id === video.id ? { ...v, bridgedToStoryAt: now } : v,
        ),
      }));
      onBridgeToStory(prompt, { autoSend: true });
    };

    // Khởi tạo & lưu bền vững creatorStats + BXH 1–100 Sub YouTube theo khu vực địa lý (không chặn UI)
    const didInitBoardRef = useRef<string>('');
    useEffect(() => {
      const targetKey = `${boardSync.region}_${phone.youtubeSubLeaderboard?.length || 0}`;
      if (didInitBoardRef.current === targetKey) return;
      const hasStats =
        typeof phone.creatorStats?.youtubeSubscribers === 'number' &&
        typeof phone.creatorStats?.instaFollowers === 'number' &&
        phone.creatorStats?.activeRegion === boardSync.region;
      const hasBoard =
        Array.isArray(phone.youtubeSubLeaderboard) &&
        phone.youtubeSubLeaderboard.length >= 95 &&
        phone.youtubeSubLeaderboard.every((r) => !r.region || r.region === boardSync.region);
      if (hasStats && hasBoard) {
        didInitBoardRef.current = targetKey;
        return;
      }
      didInitBoardRef.current = targetKey;
      const win = window as Window & {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
        cancelIdleCallback?: (id: number) => void;
      };
      const commit = () => {
        onUpdatePhone((prev) => {
          const synced = syncYoutubeSubLeaderboard(state, prev, {
            forceRebuildRegion: true,
          });
          return {
            ...prev,
            activeRegion: synced.region,
            creatorStats: synced.creatorStats,
            youtubeSubLeaderboard: synced.leaderboard,
            lastYoutubeBoardUpdatedAt: synced.updatedAt,
          };
        });
      };
      if (typeof win.requestIdleCallback === 'function') {
        const id = win.requestIdleCallback(commit, { timeout: 220 });
        return () => win.cancelIdleCallback?.(id);
      }
      const timer = window.setTimeout(commit, 120);
      return () => window.clearTimeout(timer);
    }, [
      boardSync.region,
      phone.creatorStats,
      phone.youtubeSubLeaderboard,
      onUpdatePhone,
      state,
    ]);

    const [subTab, setSubTab] = useState<VideoMusicSubTab>(
      musicReleases.length > 0 && trendingItems.length === 0
        ? 'my_music'
        : 'trending',
    );
    const [refreshingTrending, setRefreshingTrending] = useState(false);

    // BXH 1–100 filter & collapse/expand controls
    const [leaderboardLimit, setLeaderboardLimit] =
      useState<LeaderboardLimitMode>(10);
    const [creatorFilter, setCreatorFilter] =
      useState<CreatorTypeFilter>('all');
    const [leaderboardQuery, setLeaderboardQuery] = useState('');

    // Upload Music draft state (isolated from chat-turn pendingImages!)
    const [titleDraft, setTitleDraft] = useState('');
    const [releaseTypeDraft, setReleaseTypeDraft] =
      useState<ShowbizMusicReleaseType>('single');
    const [genreDraft, setGenreDraft] = useState('Pop / R&B');
    const [artistDraft, setArtistDraft] = useState(mc.name);
    const [handleDraft, setHandleDraft] = useState(mc.handle);
    const [descDraft, setDescDraft] = useState('');
    const [lyricsDraft, setLyricsDraft] = useState('');
    const [lyricBarPresetDraft, setLyricBarPresetDraft] =
      useState<ShowbizLyricBarPresetId>('hook_4');
    const [lyricBarFocusDraft, setLyricBarFocusDraft] = useState('');
    const [coverAvatarDraft, setCoverAvatarDraft] = useState<string | undefined>(
      undefined,
    );
    const [coverPromptDraft, setCoverPromptDraft] = useState('');
    const [generatingCover, setGeneratingCover] = useState(false);
    const [uploadingCoverFile, setUploadingCoverFile] = useState(false);
    const [submittingRelease, setSubmittingRelease] = useState(false);

    // Selected track in "Danh sách nhạc của Main"
    const [selectedReleaseId, setSelectedReleaseId] = useState<string>(
      musicReleases[0]?.id || '',
    );
    const [toneFilter, setToneFilter] = useState<FanToneFilter>('all');
    const [showFullLyricsDetail, setShowFullLyricsDetail] = useState(false);
    const [selectedEpTrackId, setSelectedEpTrackId] = useState<string>('');
    const [refreshingReleaseId, setRefreshingReleaseId] = useState<string | null>(
      null,
    );
    const [generatingTrackCoverId, setGeneratingTrackCoverId] = useState<
      string | null
    >(null);
    const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

    const uploadCoverInputRef = useRef<HTMLInputElement | null>(null);
    const trackCoverInputRef = useRef<HTMLInputElement | null>(null);
    const pendingTrackCoverIdRef = useRef<string | null>(null);

    const selectedRelease = useMemo(() => {
      if (!musicReleases.length) return null;
      return (
        musicReleases.find((r) => r.id === selectedReleaseId) || musicReleases[0]
      );
    }, [musicReleases, selectedReleaseId]);

    const filteredComments = useMemo(() => {
      if (!selectedRelease) return [];
      const list = selectedRelease.comments || [];
      if (toneFilter === 'all') return list;
      if (toneFilter === 'fan') {
        return list.filter(
          (c) => c.tone === 'fan' || c.tone === 'stan' || c.tone === 'npc',
        );
      }
      return list.filter((c) => c.tone === toneFilter);
    }, [selectedRelease, toneFilter]);

    const handleRefreshTrending = async () => {
      if (refreshingTrending) return;
      setRefreshingTrending(true);
      try {
        const res = await refreshShowbizTrendingWithAi(state, phone);
        if (res.ok) {
          let preservedCount = 0;
          let remappedOpenId: string | null = null;
          onUpdatePhone((prev) => {
            const synced = syncYoutubeSubLeaderboard(state, prev, {
              nudgeRivals: true,
            });
            const merged = mergePreservedMcCommentsIntoTrendingVideos(
              prev.trendingVideos && prev.trendingVideos.length > 0
                ? prev.trendingVideos
                : trendingItems,
              res.items,
              prev.youtubeMcCommentsByVideoKey,
            );
            preservedCount = merged.preservedMcCommentCount;

            if (openTrendingCommentsId) {
              const prevOpenVideo = (
                prev.trendingVideos && prev.trendingVideos.length > 0
                  ? prev.trendingVideos
                  : trendingItems
              ).find((v) => v.id === openTrendingCommentsId);
              if (prevOpenVideo) {
                const openKey = makeYoutubeVideoCommentKey(prevOpenVideo);
                const matched = merged.mergedVideos.find(
                  (v) =>
                    v.id === prevOpenVideo.id ||
                    (prevOpenVideo.releaseId &&
                      v.releaseId === prevOpenVideo.releaseId) ||
                    makeYoutubeVideoCommentKey(v) === openKey,
                );
                if (matched) {
                  remappedOpenId = matched.id;
                }
              }
            }

            return {
              ...prev,
              trendingVideos: merged.mergedVideos,
              youtubeMcCommentsByVideoKey: merged.nextArchive,
              lastTrendingUpdatedAt: Date.now(),
              creatorStats: synced.creatorStats,
              youtubeSubLeaderboard: synced.leaderboard,
              lastYoutubeBoardUpdatedAt: synced.updatedAt,
              stateRevision: (prev.stateRevision || 0) + 1,
            };
          });
          if (remappedOpenId && remappedOpenId !== openTrendingCommentsId) {
            setOpenTrendingCommentsId(remappedOpenId);
          }
          onShowBanner?.(
            preservedCount > 0
              ? `${res.note} (Đã giữ nguyên ${preservedCount} bình luận của bạn)`
              : res.note,
            'info',
          );
        }
      } catch (err) {
        onShowBanner?.(
          err instanceof Error && err.message
            ? `Lỗi khi làm mới Top Trending: ${err.message}`
            : 'Không thể làm mới Top Trending lúc này.',
          'err',
        );
      } finally {
        setRefreshingTrending(false);
      }
    };

    const filteredLeaderboard = useMemo(() => {
      const q = leaderboardQuery.trim().toLowerCase();
      return boardSync.leaderboard.filter((ch) => {
        if (creatorFilter === 'music') {
          const ct = ch.creatorType || 'artist';
          if (ct !== 'artist' && ct !== 'label') return false;
        } else if (creatorFilter === 'streamer') {
          if (ch.creatorType !== 'streamer') return false;
        } else if (creatorFilter === 'vlogger') {
          if (ch.creatorType !== 'vlogger' && ch.creatorType !== 'entertainment')
            return false;
        } else if (creatorFilter === 'podcast') {
          if (ch.creatorType !== 'podcast') return false;
        }
        if (q) {
          const hay = `${ch.name} ${ch.handle} ${ch.category}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
    }, [boardSync.leaderboard, creatorFilter, leaderboardQuery]);

    const visibleLeaderboard = useMemo(() => {
      if (leaderboardQuery.trim()) return filteredLeaderboard;
      return filteredLeaderboard.slice(0, leaderboardLimit);
    }, [filteredLeaderboard, leaderboardLimit, leaderboardQuery]);

    const draftFourBarBlocks = useMemo(
      () => sliceLyricsIntoFourBarBlocks(lyricsDraft),
      [lyricsDraft],
    );

    const activeDraftFourBarText = useMemo(() => {
      if (lyricBarFocusDraft.trim()) return lyricBarFocusDraft.trim();
      return resolveActiveFourBarFocus(lyricsDraft, lyricBarPresetDraft);
    }, [lyricBarFocusDraft, lyricsDraft, lyricBarPresetDraft]);

    const selectedTrackFourBarBlocks = useMemo(
      () => sliceLyricsIntoFourBarBlocks(selectedRelease?.lyrics),
      [selectedRelease?.lyrics],
    );

    const activeEpTrack = useMemo(() => {
      const tracks = selectedRelease?.tracks || [];
      if (!tracks.length) return null;
      return tracks.find((t) => t.id === selectedEpTrackId) || tracks[0];
    }, [selectedRelease?.tracks, selectedEpTrackId]);

    const activeEpTrackFourBarBlocks = useMemo(
      () => sliceLyricsIntoFourBarBlocks(activeEpTrack?.lyrics),
      [activeEpTrack?.lyrics],
    );

    const getLeaderboardKey = useCallback(
      (item: ShowbizYoutubeChannelEntry) => item.id,
      [],
    );
    const estimateLeaderboardRowHeight = useCallback(() => 64, []);
    const renderLeaderboardRow = useCallback(
      (item: ShowbizYoutubeChannelEntry) => <YoutubeLeaderboardRow ch={item} />,
      [],
    );

    const subTabsRef = useScrollActiveTabIntoView(subTab);
    const [openTrendingCommentsId, setOpenTrendingCommentsId] = useState<string | null>(null);
    const [trendingCommentDrafts, setTrendingCommentDrafts] = useState<Record<string, string>>({});
    const [reloadingTrendingCommentsId, setReloadingTrendingCommentsId] = useState<string | null>(null);
    const [trendingCommentReloadNonce, setTrendingCommentReloadNonce] = useState<Record<string, number>>({});
    const [replyingToCommentId, setReplyingToCommentId] = useState<string | null>(null);
    const [trendingReplyDrafts, setTrendingReplyDrafts] = useState<Record<string, string>>({});

    // Auto-sync story reactions onto Main's YouTube comments whenever turns advance
    const lastYtStorySyncKeyRef = useRef<string>('');
    useEffect(() => {
      const turnCount = state.turns?.length || 0;
      const mcCommentCount = Object.values(phone.youtubeMcCommentsByVideoKey || {}).reduce(
        (sum, list) => sum + (Array.isArray(list) ? list.length : 0),
        0,
      );
      if (turnCount === 0 || (mcCommentCount === 0 && !(phone.trendingVideos || []).some((v) => (v.comments || []).some((c) => c.isMc)))) {
        return;
      }
      const syncKey = `${turnCount}::${mcCommentCount}::${phone.trendingVideos?.length || 0}`;
      if (lastYtStorySyncKeyRef.current === syncKey) return;
      lastYtStorySyncKeyRef.current = syncKey;
      const res = syncAllTrendingYoutubeCommentsFromStory(state, phone);
      if (res.syncedRepliesCount > 0 && res.trendingVideos) {
        onUpdatePhone((prev) => {
          const fresh = syncAllTrendingYoutubeCommentsFromStory(state, prev);
          if (fresh.syncedRepliesCount <= 0 || !fresh.trendingVideos) return prev;
          return {
            ...prev,
            trendingVideos: fresh.trendingVideos,
            ...(fresh.youtubeMcCommentsByVideoKey
              ? { youtubeMcCommentsByVideoKey: fresh.youtubeMcCommentsByVideoKey }
              : {}),
            stateRevision: (prev.stateRevision || 0) + 1,
          };
        });
      }
    }, [onUpdatePhone, phone, state]);

    const handleToggleTrendingComments = useCallback(
      (item: ShowbizTrendingItem) => {
        const nextOpen = openTrendingCommentsId === item.id ? null : item.id;
        setOpenTrendingCommentsId(nextOpen);
        if (!nextOpen) return;

        const canonicalKey = makeYoutubeVideoCommentKey(item);
        onUpdatePhone((prev) => {
          const baseVideos =
            prev.trendingVideos && prev.trendingVideos.length > 0
              ? prev.trendingVideos
              : trendingItems;
          const archive = prev.youtubeMcCommentsByVideoKey || {};
          const archivedMc = [
            ...(archive[item.id] || []),
            ...(item.releaseId ? archive[`rel::${item.releaseId}`] || [] : []),
            ...(canonicalKey ? archive[canonicalKey] || [] : []),
          ].filter((c) => c && c.isMc);
          const dedupMc: ShowbizMusicComment[] = [];
          const seen = new Set<string>();
          for (const c of archivedMc) {
            const k = c.id || `${c.text}::${c.createdAt}`;
            if (seen.has(k)) continue;
            seen.add(k);
            dedupMc.push(c);
          }
          const withSeeded = baseVideos.map((v) => {
            if (v.id !== item.id) return v;
            const baseList =
              v.comments && v.comments.length > 0
                ? v.comments
                : generateTrendingVideoComments(state, prev, v);
            const existingIds = new Set(baseList.map((c) => c.id));
            const restoredMc = dedupMc.filter((c) => !existingIds.has(c.id));
            const combined = [...restoredMc, ...baseList];
            const totalReplies = combined.reduce(
              (acc, cm) => acc + (cm.replies?.length || 0),
              0,
            );
            return {
              ...v,
              comments: combined,
              commentsCount: Math.max(v.commentsCount, combined.length + totalReplies),
            };
          });
          const storySynced = syncAllTrendingYoutubeCommentsFromStory(state, {
            ...prev,
            trendingVideos: withSeeded,
          });
          return {
            ...prev,
            trendingVideos:
              storySynced.syncedRepliesCount > 0 && storySynced.trendingVideos
                ? storySynced.trendingVideos
                : withSeeded,
            youtubeMcCommentsByVideoKey:
              storySynced.syncedRepliesCount > 0 && storySynced.youtubeMcCommentsByVideoKey
                ? storySynced.youtubeMcCommentsByVideoKey
                : prev.youtubeMcCommentsByVideoKey,
          };
        });
      },
      [onUpdatePhone, openTrendingCommentsId, state, trendingItems],
    );

    const matchesTrendingVideo = useCallback(
      (v: ShowbizTrendingItem, target: ShowbizTrendingItem, canonicalKey: string): boolean => {
        if (v.id === target.id) return true;
        if (target.releaseId && v.releaseId && v.releaseId === target.releaseId) return true;
        if (canonicalKey && makeYoutubeVideoCommentKey(v) === canonicalKey) return true;
        return false;
      },
      [],
    );

    const handleAddTrendingVideoComment = useCallback(
      async (item: ShowbizTrendingItem) => {
        const draft = (trendingCommentDrafts[item.id] || '').trim();
        if (!draft) return;
        const now = Date.now();
        const clockStamp = getStoryClockStamp(state.memory?.storyClock);
        const timeLabel = getStoryClockCompactLabel(state) || clockStamp.dateLabel;
        const cleanMcName = getCleanMcStageName(state);
        const newComment: ShowbizMusicComment = {
          id: `sb_tr_mc_${now}`,
          authorName: cleanMcName,
          authorHandle: mc.handle,
          tone: 'npc',
          badgeLabel: 'Chủ máy',
          text: draft,
          likes: 1,
          likedByMc: true,
          createdAt: now,
          storyTimeLabel: timeLabel,
          isMc: true,
        };
        const canonicalKey = makeYoutubeVideoCommentKey(item);
        onUpdatePhone((prev) => {
          const baseVideos =
            prev.trendingVideos && prev.trendingVideos.length > 0
              ? prev.trendingVideos
              : trendingItems;
          const nextArchive: Record<string, ShowbizMusicComment[]> = {
            ...(prev.youtubeMcCommentsByVideoKey || {}),
          };
          const archiveKeys = [
            item.id,
            ...(item.releaseId ? [`rel::${item.releaseId}`] : []),
            ...(canonicalKey ? [canonicalKey] : []),
          ];
          for (const key of archiveKeys) {
            const cur = nextArchive[key] || [];
            nextArchive[key] = [
              newComment,
              ...cur.filter((c) => c.id !== newComment.id),
            ].slice(0, 24);
          }

          const mcTrendingItem = baseVideos.find(
            (v) => v.isMcRelated && v.id !== item.id,
          );
          const activityRecord: ShowbizYoutubeMcCommentActivity = {
            id: `yt_mc_act_${now}`,
            commentId: newComment.id,
            source: 'trending',
            videoId: item.id,
            videoTitle: item.title,
            channelName: item.channelName,
            channelHandle: item.channelHandle,
            videoRank: item.rank,
            ...(mcTrendingItem
              ? {
                  mcTrendingRank: mcTrendingItem.rank,
                  mcTrendingTitle: mcTrendingItem.title,
                }
              : {}),
            commentText: draft,
            mcName: cleanMcName,
            mcHandle: mc.handle,
            storyDateLabel: clockStamp.dateLabel || timeLabel,
            storyClockMinutes: clockStamp.clockMinutes,
            createdAt: now,
          };

          const mcRankContext = mcTrendingItem
            ? ` (trong khi ${cleanMcName} đang ở Top #${mcTrendingItem.rank} Trending với "${mcTrendingItem.title}")`
            : '';
          const storySyncEvent: ShowbizPhoneToStoryEvent = {
            id: `p2s_yt_cm_${now}`,
            kind: 'social',
            summary: `${cleanMcName} (${mc.handle}) bình luận YouTube dưới video Top #${item.rank} Trending "${item.title}" [ID:${item.id}] của ${item.channelName} (${item.channelHandle})${mcRankContext}: "${draft}"`,
            storyDateLabel: clockStamp.dateLabel || timeLabel,
            storyClockMinutes: clockStamp.clockMinutes,
            createdAt: now,
          };

          return {
            ...prev,
            trendingVideos: baseVideos.map((v) => {
              if (!matchesTrendingVideo(v, item, canonicalKey)) return v;
              const existing = v.comments || [];
              const mcExisting = existing.filter((c) => c.isMc && c.id !== newComment.id);
              const audienceExisting = existing.filter((c) => !c.isMc);
              const nextComments = [
                newComment,
                ...mcExisting,
                ...audienceExisting,
              ].slice(0, Math.max(40, mcExisting.length + 25));
              return {
                ...v,
                comments: nextComments,
                commentsCount: Math.max(v.commentsCount + 1, nextComments.length),
              };
            }),
            youtubeMcCommentsByVideoKey: nextArchive,
            youtubeMcCommentHistory: [
              activityRecord,
              ...(prev.youtubeMcCommentHistory || []).filter(
                (a) => a.commentId !== newComment.id,
              ),
            ].slice(0, 36),
            recentPhoneToStoryEvents: [
              storySyncEvent,
              ...(prev.recentPhoneToStoryEvents || []),
            ].slice(0, 24),
            stateRevision: (prev.stateRevision || 0) + 1,
          };
        });
        setTrendingCommentDrafts((prev) => ({ ...prev, [item.id]: '' }));
        setReplyingTrendingVideoId(item.id);
        onShowBanner?.(
          `Đã đăng bình luận trên video của ${item.channelName} — đang tải phản hồi nghệ sĩ & khán giả từ AI...`,
          'info',
        );

        try {
          const aiRes = await generateYoutubeOwnerAndCommunityRepliesWithAi(state, phone, {
            videoTitle: item.title,
            channelName: item.channelName,
            channelHandle: item.channelHandle,
            videoSummary: item.summary,
            isMcVideo: Boolean(item.isMcRelated),
            mcCommentText: draft,
          });
          if (aiRes.ok && aiRes.replies.length > 0) {
            onUpdatePhone((prev) => {
              const baseVideos =
                prev.trendingVideos && prev.trendingVideos.length > 0
                  ? prev.trendingVideos
                  : trendingItems;
              const nextArchive: Record<string, ShowbizMusicComment[]> = {
                ...(prev.youtubeMcCommentsByVideoKey || {}),
              };
              const nextVideos = baseVideos.map((v) => {
                if (!matchesTrendingVideo(v, item, canonicalKey)) return v;
                const nextComments = (v.comments || []).map((cm) => {
                  if (cm.id !== newComment.id) return cm;
                  return {
                    ...cm,
                    likes: Math.max(cm.likes, 45 + (now % 220)),
                    ...(aiRes.artistHeartedBy
                      ? { artistHeartedBy: aiRes.artistHeartedBy }
                      : {}),
                    replies: [...(cm.replies || []), ...aiRes.replies].slice(0, 24),
                  };
                });
                const mcOnly = nextComments.filter((c) => c.isMc);
                if (mcOnly.length > 0) {
                  nextArchive[v.id] = mcOnly;
                  if (v.releaseId) nextArchive[`rel::${v.releaseId}`] = mcOnly;
                  if (canonicalKey) nextArchive[canonicalKey] = mcOnly;
                }
                const totalReplies = nextComments.reduce(
                  (acc, cm) => acc + (cm.replies?.length || 0),
                  0,
                );
                return {
                  ...v,
                  comments: nextComments,
                  commentsCount: Math.max(
                    v.commentsCount + aiRes.replies.length,
                    nextComments.length + totalReplies,
                  ),
                };
              });
              return {
                ...prev,
                trendingVideos: nextVideos,
                youtubeMcCommentsByVideoKey: nextArchive,
                stateRevision: (prev.stateRevision || 0) + 1,
              };
            });
            onShowBanner?.(
              `${item.channelName} & khán giả vừa phản hồi bình luận của bạn trên YouTube!`,
              'info',
            );
          } else if (aiRes.errorMessage) {
            onShowBanner?.(
              `Đã đăng bình luận (chưa tải được phản hồi AI: ${aiRes.errorMessage}).`,
              'err',
            );
          }
        } catch (err) {
          onShowBanner?.(
            err instanceof Error && err.message
              ? `Lỗi khi lấy phản hồi YouTube: ${err.message}`
              : 'Không thể lấy phản hồi YouTube lúc này.',
            'err',
          );
        } finally {
          setReplyingTrendingVideoId((cur) => (cur === item.id ? null : cur));
        }
      },
      [
        matchesTrendingVideo,
        mc.handle,
        onShowBanner,
        onUpdatePhone,
        phone,
        state,
        trendingCommentDrafts,
        trendingItems,
      ],
    );

    const handleReloadTrendingVideoComments = useCallback(
      async (item: ShowbizTrendingItem) => {
        if (reloadingTrendingCommentsId === item.id) return;
        const nextNonce = (trendingCommentReloadNonce[item.id] || 0) + 1;
        setReloadingTrendingCommentsId(item.id);
        setTrendingCommentReloadNonce((prev) => ({
          ...prev,
          [item.id]: nextNonce,
        }));
        const canonicalKey = makeYoutubeVideoCommentKey(item);

        try {
          const existingComments = item.comments || [];
          const aiRes = await generateYoutubeAudienceCommentsWithAi(
            state,
            phone,
            item,
            existingComments,
          );
          if (aiRes.ok) {
            let keptMcCount = 0;
            onUpdatePhone((prev) => {
              const baseVideos =
                prev.trendingVideos && prev.trendingVideos.length > 0
                  ? prev.trendingVideos
                  : trendingItems;
              const archive = prev.youtubeMcCommentsByVideoKey || {};
              const archivedMc = [
                ...(archive[item.id] || []),
                ...(item.releaseId ? archive[`rel::${item.releaseId}`] || [] : []),
                ...(canonicalKey ? archive[canonicalKey] || [] : []),
              ].filter((c) => c && c.isMc);

              const nextArchive: Record<string, ShowbizMusicComment[]> = { ...archive };
              const nextVideos = baseVideos.map((v) => {
                if (!matchesTrendingVideo(v, item, canonicalKey)) return v;
                const existingMc = (v.comments || []).filter((c) => c.isMc);
                const seenMc = new Set<string>();
                const mergedMc: ShowbizMusicComment[] = [];
                for (const cm of [...existingMc, ...archivedMc]) {
                  const dk = cm.id || `mc::${String(cm.text || '').trim().toLowerCase()}`;
                  if (seenMc.has(dk)) continue;
                  seenMc.add(dk);
                  if (
                    aiRes.mcOwnerReply &&
                    cm.id === aiRes.mcOwnerReply.targetCommentId
                  ) {
                    const prevReps = cm.replies || [];
                    const seenR = new Set(
                      prevReps.map((r) =>
                        `${String(r.authorHandle || '')}::${String(r.text || '').slice(0, 48)}`.toLowerCase(),
                      ),
                    );
                    const addReps = aiRes.mcOwnerReply.replies.filter(
                      (r) =>
                        !seenR.has(
                          `${String(r.authorHandle || '')}::${String(r.text || '').slice(0, 48)}`.toLowerCase(),
                        ),
                    );
                    mergedMc.push({
                      ...cm,
                      ...(aiRes.mcOwnerReply.artistHeartedBy
                        ? { artistHeartedBy: aiRes.mcOwnerReply.artistHeartedBy }
                        : {}),
                      replies: [...prevReps, ...addReps].slice(0, 24),
                    });
                  } else {
                    mergedMc.push(cm);
                  }
                }
                keptMcCount = mergedMc.length;
                const mergedComments = [...mergedMc, ...aiRes.audienceComments].slice(0, 45);
                if (mergedMc.length > 0) {
                  nextArchive[v.id] = mergedMc;
                  if (v.releaseId) nextArchive[`rel::${v.releaseId}`] = mergedMc;
                  if (canonicalKey) nextArchive[canonicalKey] = mergedMc;
                }
                const totalReplies = mergedComments.reduce(
                  (acc, cm) => acc + (cm.replies?.length || 0),
                  0,
                );
                return {
                  ...v,
                  comments: mergedComments,
                  commentsCount: Math.max(
                    v.commentsCount + Math.max(1, aiRes.audienceComments.length),
                    mergedComments.length + totalReplies,
                  ),
                };
              });

              return {
                ...prev,
                trendingVideos: nextVideos,
                youtubeMcCommentsByVideoKey: nextArchive,
                stateRevision: (prev.stateRevision || 0) + 1,
              };
            });
            onShowBanner?.(
              keptMcCount > 0
                ? `Đã tải +${aiRes.audienceComments.length} bình luận YouTube mới từ AI (giữ nguyên ${keptMcCount} bình luận của bạn).`
                : `Đã tải +${aiRes.audienceComments.length} bình luận khán giả mới nhất từ AI.`,
              'info',
            );
          } else {
            onShowBanner?.(
              aiRes.errorMessage || 'Chưa tải được bình luận YouTube mới từ Model Điện thoại.',
              'err',
            );
          }
        } catch (err) {
          onShowBanner?.(
            err instanceof Error && err.message
              ? `Lỗi khi tải bình luận YouTube: ${err.message}`
              : 'Không thể tải bình luận YouTube lúc này.',
            'err',
          );
        } finally {
          setReloadingTrendingCommentsId((cur) => (cur === item.id ? null : cur));
        }
      },
      [
        matchesTrendingVideo,
        onShowBanner,
        onUpdatePhone,
        phone,
        reloadingTrendingCommentsId,
        state,
        trendingCommentReloadNonce,
        trendingItems,
      ],
    );

    const handleToggleLikeTrendingComment = useCallback(
      (videoId: string, commentId: string) => {
        onUpdatePhone((prev) => {
          const baseVideos =
            prev.trendingVideos && prev.trendingVideos.length > 0
              ? prev.trendingVideos
              : trendingItems;
          const nextVideos = baseVideos.map((v) =>
            v.id === videoId
              ? {
                  ...v,
                  comments: (v.comments || []).map((cm) =>
                    cm.id === commentId
                      ? {
                          ...cm,
                          likedByMc: !cm.likedByMc,
                          likes: Math.max(0, cm.likes + (cm.likedByMc ? -1 : 1)),
                        }
                      : cm,
                  ),
                }
              : v,
          );
          const nextArchive = { ...(prev.youtubeMcCommentsByVideoKey || {}) };
          const updatedVideo = nextVideos.find((v) => v.id === videoId);
          if (updatedVideo) {
            const mcOnly = (updatedVideo.comments || []).filter((c) => c.isMc);
            if (mcOnly.length > 0) {
              nextArchive[updatedVideo.id] = mcOnly;
              if (updatedVideo.releaseId) nextArchive[`rel::${updatedVideo.releaseId}`] = mcOnly;
              const ck = makeYoutubeVideoCommentKey(updatedVideo);
              if (ck) nextArchive[ck] = mcOnly;
            }
          }
          return {
            ...prev,
            trendingVideos: nextVideos,
            youtubeMcCommentsByVideoKey: nextArchive,
          };
        });
      },
      [onUpdatePhone, trendingItems],
    );

    const handleToggleLikeTrendingReply = useCallback(
      (videoId: string, commentId: string, replyId: string) => {
        onUpdatePhone((prev) => {
          const baseVideos =
            prev.trendingVideos && prev.trendingVideos.length > 0
              ? prev.trendingVideos
              : trendingItems;
          const nextVideos = baseVideos.map((v) =>
            v.id === videoId
              ? {
                  ...v,
                  comments: (v.comments || []).map((cm) =>
                    cm.id === commentId
                      ? {
                          ...cm,
                          replies: (cm.replies || []).map((rp) =>
                            rp.id === replyId
                              ? {
                                  ...rp,
                                  likedByMc: !rp.likedByMc,
                                  likes: Math.max(0, rp.likes + (rp.likedByMc ? -1 : 1)),
                                }
                              : rp,
                          ),
                        }
                      : cm,
                  ),
                }
              : v,
          );
          const nextArchive = { ...(prev.youtubeMcCommentsByVideoKey || {}) };
          const updatedVideo = nextVideos.find((v) => v.id === videoId);
          if (updatedVideo) {
            const mcOnly = (updatedVideo.comments || []).filter((c) => c.isMc);
            if (mcOnly.length > 0) {
              nextArchive[updatedVideo.id] = mcOnly;
              if (updatedVideo.releaseId) nextArchive[`rel::${updatedVideo.releaseId}`] = mcOnly;
              const ck = makeYoutubeVideoCommentKey(updatedVideo);
              if (ck) nextArchive[ck] = mcOnly;
            }
          }
          return {
            ...prev,
            trendingVideos: nextVideos,
            youtubeMcCommentsByVideoKey: nextArchive,
          };
        });
      },
      [onUpdatePhone, trendingItems],
    );

    const handleAddReplyToTrendingComment = useCallback(
      async (item: ShowbizTrendingItem, parentComment: ShowbizMusicComment) => {
        const draft = (trendingReplyDrafts[parentComment.id] || '').trim();
        if (!draft) return;
        const now = Date.now();
        const clockStamp = getStoryClockStamp(state.memory?.storyClock);
        const timeLabel = getStoryClockCompactLabel(state) || clockStamp.dateLabel;
        const cleanMcName = getCleanMcStageName(state);
        const newReply: ShowbizMusicCommentReply = {
          id: `sb_tr_rep_mc_${now}`,
          authorName: cleanMcName,
          authorHandle: mc.handle,
          tone: 'npc',
          badgeLabel: 'Chủ máy',
          verified: true,
          isMc: true,
          text: draft,
          likes: 1,
          likedByMc: true,
          createdAt: now,
          storyTimeLabel: timeLabel,
        };
        const canonicalKey = makeYoutubeVideoCommentKey(item);
        onUpdatePhone((prev) => {
          const baseVideos =
            prev.trendingVideos && prev.trendingVideos.length > 0
              ? prev.trendingVideos
              : trendingItems;
          const nextArchive = { ...(prev.youtubeMcCommentsByVideoKey || {}) };
          const nextVideos = baseVideos.map((v) => {
            if (!matchesTrendingVideo(v, item, canonicalKey)) return v;
            const nextComments = (v.comments || []).map((cm) =>
              cm.id === parentComment.id
                ? {
                    ...cm,
                    replies: [...(cm.replies || []), newReply].slice(0, 24),
                  }
                : cm,
            );
            const mcOnly = nextComments.filter((c) => c.isMc);
            if (mcOnly.length > 0) {
              nextArchive[v.id] = mcOnly;
              if (v.releaseId) nextArchive[`rel::${v.releaseId}`] = mcOnly;
              if (canonicalKey) nextArchive[canonicalKey] = mcOnly;
            }
            return {
              ...v,
              comments: nextComments,
              commentsCount: Math.max(v.commentsCount + 1, nextComments.length),
            };
          });
          const storySyncEvent: ShowbizPhoneToStoryEvent = {
            id: `p2s_yt_rep_${now}`,
            kind: 'social',
            summary: `${cleanMcName} (${mc.handle}) trả lời bình luận trên video "${item.title}" của ${item.channelName}: "${draft}"`,
            storyDateLabel: clockStamp.dateLabel || timeLabel,
            storyClockMinutes: clockStamp.clockMinutes,
            createdAt: now,
          };
          return {
            ...prev,
            trendingVideos: nextVideos,
            youtubeMcCommentsByVideoKey: nextArchive,
            recentPhoneToStoryEvents: [
              storySyncEvent,
              ...(prev.recentPhoneToStoryEvents || []),
            ].slice(0, 24),
            stateRevision: (prev.stateRevision || 0) + 1,
          };
        });
        setTrendingReplyDrafts((prev) => ({ ...prev, [parentComment.id]: '' }));
        setReplyingToCommentId(null);
        setReplyingTrendingVideoId(item.id);

        try {
          const aiRes = await generateYoutubeOwnerAndCommunityRepliesWithAi(state, phone, {
            videoTitle: item.title,
            channelName: item.channelName,
            channelHandle: item.channelHandle,
            videoSummary: item.summary,
            isMcVideo: Boolean(item.isMcRelated),
            mcCommentText: draft,
            parentCommentAuthor: parentComment.authorName,
            parentCommentText: parentComment.text,
          });
          if (aiRes.ok && aiRes.replies.length > 0) {
            onUpdatePhone((prev) => {
              const baseVideos =
                prev.trendingVideos && prev.trendingVideos.length > 0
                  ? prev.trendingVideos
                  : trendingItems;
              const nextArchive = { ...(prev.youtubeMcCommentsByVideoKey || {}) };
              const nextVideos = baseVideos.map((v) => {
                if (!matchesTrendingVideo(v, item, canonicalKey)) return v;
                const nextComments = (v.comments || []).map((cm) =>
                  cm.id === parentComment.id
                    ? {
                        ...cm,
                        replies: [...(cm.replies || []), ...aiRes.replies.slice(0, 2)].slice(0, 24),
                      }
                    : cm,
                );
                const mcOnly = nextComments.filter((c) => c.isMc);
                if (mcOnly.length > 0) {
                  nextArchive[v.id] = mcOnly;
                  if (v.releaseId) nextArchive[`rel::${v.releaseId}`] = mcOnly;
                  if (canonicalKey) nextArchive[canonicalKey] = mcOnly;
                }
                return {
                  ...v,
                  comments: nextComments,
                  commentsCount: Math.max(v.commentsCount + aiRes.replies.length, nextComments.length),
                };
              });
              return {
                ...prev,
                trendingVideos: nextVideos,
                youtubeMcCommentsByVideoKey: nextArchive,
                stateRevision: (prev.stateRevision || 0) + 1,
              };
            });
          } else if (aiRes.errorMessage) {
            onShowBanner?.(
              `Đã trả lời bình luận (chưa tải được phản hồi AI: ${aiRes.errorMessage}).`,
              'err',
            );
          }
        } catch (err) {
          onShowBanner?.(
            err instanceof Error && err.message
              ? `Lỗi khi lấy phản hồi trả lời YouTube: ${err.message}`
              : 'Không thể lấy phản hồi YouTube lúc này.',
            'err',
          );
        } finally {
          setReplyingTrendingVideoId((cur) => (cur === item.id ? null : cur));
        }
      },
      [
        matchesTrendingVideo,
        mc.handle,
        onShowBanner,
        onUpdatePhone,
        phone,
        state,
        trendingItems,
        trendingReplyDrafts,
      ],
    );

    const handleRefreshYoutubeLeaderboard = () => {
      const synced = syncYoutubeSubLeaderboard(state, phone, {
        nudgeRivals: true,
        forceRebuildRegion: true,
      });
      onUpdatePhone((prev) => ({
        ...prev,
        activeRegion: synced.region,
        creatorStats: synced.creatorStats,
        youtubeSubLeaderboard: synced.leaderboard,
        lastYoutubeBoardUpdatedAt: synced.updatedAt,
      }));
      const cleanNote =
        synced.removedForeignCount > 0
          ? ` · Đã lọc ${synced.removedForeignCount} kênh ngoại lai`
          : '';
      onShowBanner?.(
        synced.mainRankInTop100
          ? `Đã tái cấu trúc BXH YouTube 1–100 (${regionMeta.shortLabel})${cleanNote} · ${mc.name} giữ hạng #${synced.mainRankInTop100}/100.`
          : `Đã tái cấu trúc BXH YouTube 1–100 (${regionMeta.shortLabel})${cleanNote} · ${mc.name}: ${synced.mainMilestone.badgeLabel} (${formatCompactMediaCount(synced.creatorStats.youtubeSubscribers)} sub).`,
        'info',
      );
    };

    const handlePickDraftCoverFile = async (file: File) => {
      setUploadingCoverFile(true);
      try {
        const compressed = await compressMusicCoverAvatar(file, {
          maxEdge: 220,
          quality: 0.78,
        });
        if (!compressed.ok || !compressed.imageData) {
          onShowBanner?.(
            compressed.error || 'Không thể nén ảnh bìa đã chọn.',
            'err',
          );
          return;
        }
        setCoverAvatarDraft(compressed.imageData);
        onShowBanner?.(
          `Đã gắn ảnh bìa avatar gọn nhẹ (~${compressed.approxKb || 16} KB).`,
          'info',
        );
      } finally {
        setUploadingCoverFile(false);
      }
    };

    const handleGenerateDraftCover = async () => {
      if (generatingCover) return;
      if (!titleDraft.trim()) {
        onShowBanner?.(
          'Hãy nhập Tên bài hát trước để AI viết prompt ảnh bìa khớp concept.',
          'err',
        );
        return;
      }
      setGeneratingCover(true);
      try {
        const res = await composeAndGenerateMusicCoverWithAi(state, {
          title: titleDraft.trim(),
          genre: genreDraft.trim() || 'Pop / R&B',
          releaseType: releaseTypeDraft,
          description: descDraft.trim(),
          artistName: artistDraft.trim() || mc.name,
        });
        setCoverPromptDraft(res.coverPrompt);
        if (res.coverAvatarData) {
          setCoverAvatarDraft(res.coverAvatarData);
        }
        onShowBanner?.(res.note, 'info');
      } finally {
        setGeneratingCover(false);
      }
    };

    const handleUploadMusicRelease = async () => {
      if (submittingRelease) return;
      const cleanTitle = titleDraft.trim();
      if (!cleanTitle) {
        onShowBanner?.('Hãy nhập tên bài hát / demo / MV trước khi đăng.', 'err');
        return;
      }

      setSubmittingRelease(true);
      try {
        const cleanArtist = artistDraft.trim() || mc.name;
        const cleanHandle = handleDraft.trim()
          ? handleDraft.trim().startsWith('@')
            ? handleDraft.trim()
            : `@${handleDraft.trim()}`
          : makeShowbizHandle(cleanArtist);

        const now = Date.now();
        const cleanLyrics = lyricsDraft.trim();
        const resolvedFocusText =
          lyricBarFocusDraft.trim() ||
          resolveActiveFourBarFocus(cleanLyrics, lyricBarPresetDraft);

        const baseRelease: ShowbizMusicRelease = {
          id: `sb_rel_${now}_${Math.random().toString(36).slice(2, 6)}`,
          title: cleanTitle,
          releaseType: releaseTypeDraft,
          genre: genreDraft.trim() || 'Pop / R&B',
          artistName: cleanArtist,
          artistHandle: cleanHandle,
          description: descDraft.trim(),
          ...(cleanLyrics ? { lyrics: cleanLyrics } : {}),
          lyricBarPresetId: lyricBarPresetDraft,
          ...(resolvedFocusText ? { lyricBarFocusText: resolvedFocusText } : {}),
          distributedPlatforms: ['youtube'],
          ...(coverAvatarDraft ? { coverAvatarData: coverAvatarDraft } : {}),
          ...(coverPromptDraft.trim()
            ? { coverPrompt: coverPromptDraft.trim() }
            : {}),
          viewsCount: 0,
          likesCount: 0,
          sharesCount: 0,
          comments: [],
          createdAt: now,
          storyTimeLabel: storyClockLabel,
          lastRefreshedAt: now,
        };

        const reactRes = await generateMusicFanReactionsWithAi(
          state,
          phone,
          baseRelease,
          { isInitialUpload: true },
        );

        const finalizedRelease: ShowbizMusicRelease = {
          ...baseRelease,
          viewsCount: reactRes.deltaViews,
          likesCount: reactRes.deltaLikes,
          sharesCount: reactRes.deltaShares,
          trendingRank: reactRes.trendingRank,
          fanBuzzSummary: reactRes.fanBuzzSummary,
          comments: reactRes.newComments,
          lastRefreshedAt: Date.now(),
        };

        const qualifiesForTrending =
          fameAssessment.canEnterTopTrending ||
          finalizedRelease.viewsCount >= 65_000;

        onUpdatePhone((prev) => {
          const prevReleases = prev.musicReleases || [];
          const nextReleases = [finalizedRelease, ...prevReleases].slice(0, 40);
          const syncedBoard = syncYoutubeSubLeaderboard(
            state,
            { ...prev, musicReleases: nextReleases },
            {
              youtubeDelta: reactRes.deltaYoutubeSubs,
              instaDelta: reactRes.deltaInstaFollowers,
            },
          );

          let nextTrending = prev.trendingVideos || [];
          if (qualifiesForTrending) {
            const candidateTrending: ShowbizTrendingItem = {
              id: `sb_tr_rel_${finalizedRelease.id}`,
              rank: 10,
              title: `${finalizedRelease.artistName} — "${finalizedRelease.title}" (${RELEASE_TYPE_LABELS[finalizedRelease.releaseType]})`,
              channelName: finalizedRelease.artistName,
              channelHandle: finalizedRelease.artistHandle,
              verified:
                syncedBoard.creatorStats.youtubeSubscribers >= 100_000 ||
                syncedBoard.creatorStats.instaFollowers >= 250_000,
              channelSubscribers: syncedBoard.creatorStats.youtubeSubscribers,
              channelInstaFollowers: syncedBoard.creatorStats.instaFollowers,
              category:
                finalizedRelease.releaseType === 'live' ? 'stage' : 'music',
              viewsCount: finalizedRelease.viewsCount,
              likesCount: finalizedRelease.likesCount,
              commentsCount: Math.max(
                finalizedRelease.comments.length,
                Math.round(finalizedRelease.likesCount * 0.08),
              ),
              durationLabel:
                finalizedRelease.releaseType === 'mv'
                  ? '3:48'
                  : finalizedRelease.releaseType === 'demo'
                    ? '2:18'
                    : '3:32',
              publishedLabel: `Vừa đăng · ${storyClockLabel}`,
              summary:
                finalizedRelease.description.slice(0, 180) ||
                `Bản phát hành ${finalizedRelease.genre} mới của ${finalizedRelease.artistName}.`,
              storyReason:
                finalizedRelease.fanBuzzSummary ||
                `Đạt ${formatCompactMediaCount(finalizedRelease.viewsCount)} lượt xem thực tế.`,
              isMcRelated: true,
              releaseId: finalizedRelease.id,
              ...(finalizedRelease.coverAvatarData
                ? { thumbnailData: finalizedRelease.coverAvatarData }
                : {}),
              accentGradient:
                'linear-gradient(135deg, #991b1b 0%, #be123c 48%, #1e1b4b 100%)',
              updatedAt: Date.now(),
            };
            const prevTrending = (prev.trendingVideos || []).filter(
              (v) => v.releaseId !== finalizedRelease.id,
            );
            nextTrending = [...prevTrending, candidateTrending]
              .sort((a, b) => b.viewsCount - a.viewsCount)
              .slice(0, 10)
              .map((item, idx) => ({
                ...item,
                prevRank: item.rank,
                rank: idx + 1,
              }));
          }

          return {
            ...prev,
            musicReleases: nextReleases,
            trendingVideos: nextTrending,
            lastTrendingUpdatedAt: qualifiesForTrending
              ? Date.now()
              : prev.lastTrendingUpdatedAt,
            creatorStats: syncedBoard.creatorStats,
            youtubeSubLeaderboard: syncedBoard.leaderboard,
            lastYoutubeBoardUpdatedAt: syncedBoard.updatedAt,
          };
        });

        setSelectedReleaseId(finalizedRelease.id);
        setTitleDraft('');
        setDescDraft('');
        setLyricsDraft('');
        setLyricBarFocusDraft('');
        setLyricBarPresetDraft('hook_4');
        setCoverAvatarDraft(undefined);
        setCoverPromptDraft('');
        setSubTab('my_music');
        onShowBanner?.(
          `Đã đăng "${finalizedRelease.title}" (+${formatCompactMediaCount(finalizedRelease.viewsCount)} view · +${formatCompactMediaCount(reactRes.deltaYoutubeSubs)} sub YT · +${formatCompactMediaCount(reactRes.deltaInstaFollowers)} follow IG).`,
          'info',
        );
      } finally {
        setSubmittingRelease(false);
      }
    };

    const handleRefreshTrackFanComments = async (
      release: ShowbizMusicRelease,
    ) => {
      if (refreshingReleaseId === release.id) return;
      setRefreshingReleaseId(release.id);
      try {
        const res = await generateMusicFanReactionsWithAi(
          state,
          phone,
          release,
          { isInitialUpload: false },
        );
        const now = Date.now();
        onUpdatePhone((prev) => {
          let updatedTrack: ShowbizMusicRelease | null = null;
          const nextReleases = (prev.musicReleases || []).map((r) => {
            if (r.id !== release.id) return r;
            const nextViews = r.viewsCount + res.deltaViews;
            const nextLikes = r.likesCount + res.deltaLikes;
            const nextShares = r.sharesCount + res.deltaShares;
            const existingComments = r.comments || [];
            const keptMcComments = existingComments.filter((c) => c.isMc);
            const otherExisting = existingComments.filter((c) => !c.isMc);
            const mergedComments = [
              ...keptMcComments,
              ...res.newComments,
              ...otherExisting,
            ].slice(0, Math.max(80, keptMcComments.length + 60));

            updatedTrack = {
              ...r,
              viewsCount: nextViews,
              likesCount: nextLikes,
              sharesCount: nextShares,
              trendingRank: res.trendingRank ?? r.trendingRank,
              fanBuzzSummary: res.fanBuzzSummary || r.fanBuzzSummary,
              comments: mergedComments,
              lastRefreshedAt: now,
            };
            return updatedTrack;
          });

          const syncedBoard = syncYoutubeSubLeaderboard(
            state,
            { ...prev, musicReleases: nextReleases },
            {
              youtubeDelta: res.deltaYoutubeSubs,
              instaDelta: res.deltaInstaFollowers,
            },
          );

          const prevTrending = prev.trendingVideos || [];
          const hasInTrending = prevTrending.some(
            (t) => t.releaseId === release.id,
          );
          let nextTrending = prevTrending.map((t) =>
            t.releaseId === release.id
              ? {
                  ...t,
                  viewsCount: t.viewsCount + res.deltaViews,
                  likesCount: t.likesCount + res.deltaLikes,
                  commentsCount: Math.max(
                    t.commentsCount + res.newComments.length,
                    Math.round((t.likesCount + res.deltaLikes) * 0.08),
                  ),
                  channelSubscribers: syncedBoard.creatorStats.youtubeSubscribers,
                  channelInstaFollowers: syncedBoard.creatorStats.instaFollowers,
                  storyReason: res.fanBuzzSummary || t.storyReason,
                  updatedAt: now,
                }
              : t,
          );

          // Nếu bài mới vượt ngưỡng viral thực tế thì tự lọt vào Top Trending theo đúng số view
          if (
            !hasInTrending &&
            updatedTrack &&
            ((updatedTrack as ShowbizMusicRelease).viewsCount >= 65_000 ||
              fameAssessment.canEnterTopTrending)
          ) {
            const trk = updatedTrack as ShowbizMusicRelease;
            nextTrending = [
              ...nextTrending,
              {
                id: `sb_tr_rel_${trk.id}`,
                rank: 10,
                title: `${trk.artistName} — "${trk.title}" (${RELEASE_TYPE_LABELS[trk.releaseType]})`,
                channelName: trk.artistName,
                channelHandle: trk.artistHandle,
                verified: syncedBoard.creatorStats.youtubeSubscribers >= 100_000,
                channelSubscribers: syncedBoard.creatorStats.youtubeSubscribers,
                channelInstaFollowers: syncedBoard.creatorStats.instaFollowers,
                category: trk.releaseType === 'live' ? 'stage' : 'music',
                viewsCount: trk.viewsCount,
                likesCount: trk.likesCount,
                commentsCount: Math.max(
                  trk.comments.length,
                  Math.round(trk.likesCount * 0.08),
                ),
                durationLabel: trk.releaseType === 'mv' ? '3:48' : '3:32',
                publishedLabel: trk.storyTimeLabel || storyClockLabel,
                summary: trk.description.slice(0, 180),
                storyReason: trk.fanBuzzSummary || 'Đang tăng tốc lượt nghe thực tế.',
                isMcRelated: true,
                releaseId: trk.id,
                ...(trk.coverAvatarData ? { thumbnailData: trk.coverAvatarData } : {}),
                accentGradient:
                  'linear-gradient(135deg, #991b1b 0%, #be123c 48%, #1e1b4b 100%)',
                updatedAt: now,
              },
            ];
          }

          if (nextTrending.length > 0) {
            nextTrending = [...nextTrending]
              .sort((a, b) => b.viewsCount - a.viewsCount)
              .slice(0, 10)
              .map((item, idx) => ({
                ...item,
                prevRank: item.rank,
                rank: idx + 1,
              }));
          }

          return {
            ...prev,
            musicReleases: nextReleases,
            trendingVideos: nextTrending,
            creatorStats: syncedBoard.creatorStats,
            youtubeSubLeaderboard: syncedBoard.leaderboard,
            lastYoutubeBoardUpdatedAt: syncedBoard.updatedAt,
          };
        });
        onShowBanner?.(
          `+${res.newComments.length} bình luận · +${formatCompactMediaCount(res.deltaViews)} view · +${formatCompactMediaCount(res.deltaYoutubeSubs)} sub YT · +${formatCompactMediaCount(res.deltaInstaFollowers)} follow IG.`,
          'info',
        );
      } catch (err) {
        onShowBanner?.(
          err instanceof Error && err.message
            ? `Lỗi khi làm mới bình luận bài nhạc: ${err.message}`
            : 'Không thể làm mới bình luận bài nhạc lúc này.',
          'err',
        );
      } finally {
        setRefreshingReleaseId(null);
      }
    };

    const handleReplaceTrackCoverFile = async (
      releaseId: string,
      file: File,
    ) => {
      const compressed = await compressMusicCoverAvatar(file, {
        maxEdge: 220,
        quality: 0.78,
      });
      if (!compressed.ok || !compressed.imageData) {
        onShowBanner?.(
          compressed.error || 'Không thể nén ảnh bìa cho bài nhạc.',
          'err',
        );
        return;
      }
      onUpdatePhone((prev) => ({
        ...prev,
        musicReleases: (prev.musicReleases || []).map((r) =>
          r.id === releaseId
            ? { ...r, coverAvatarData: compressed.imageData }
            : r,
        ),
        trendingVideos: (prev.trendingVideos || []).map((t) =>
          t.releaseId === releaseId
            ? { ...t, thumbnailData: compressed.imageData }
            : t,
        ),
      }));
      onShowBanner?.(
        `Đã cập nhật ảnh bìa avatar cho bài nhạc (~${compressed.approxKb || 16} KB).`,
        'info',
      );
    };

    const handleGenerateTrackCoverWithAi = async (
      release: ShowbizMusicRelease,
    ) => {
      if (generatingTrackCoverId === release.id) return;
      setGeneratingTrackCoverId(release.id);
      try {
        const res = await composeAndGenerateMusicCoverWithAi(state, {
          title: release.title,
          genre: release.genre,
          releaseType: release.releaseType,
          description: release.description,
          artistName: release.artistName,
        });
        onUpdatePhone((prev) => ({
          ...prev,
          musicReleases: (prev.musicReleases || []).map((r) =>
            r.id === release.id
              ? {
                  ...r,
                  coverPrompt: res.coverPrompt,
                  ...(res.coverAvatarData
                    ? { coverAvatarData: res.coverAvatarData }
                    : {}),
                }
              : r,
          ),
          ...(res.coverAvatarData
            ? {
                trendingVideos: (prev.trendingVideos || []).map((t) =>
                  t.releaseId === release.id
                    ? { ...t, thumbnailData: res.coverAvatarData }
                    : t,
                ),
              }
            : {}),
        }));
        onShowBanner?.(res.note, 'info');
      } finally {
        setGeneratingTrackCoverId(null);
      }
    };

    const handleRemoveTrackCoverExplicit = (releaseId: string) => {
      onUpdatePhone((prev) => ({
        ...prev,
        musicReleases: (prev.musicReleases || []).map((r) => {
          if (r.id !== releaseId) return r;
          const next = { ...r };
          delete next.coverAvatarData;
          return next;
        }),
      }));
      onShowBanner?.('Đã gỡ ảnh bìa riêng của bài nhạc này.', 'info');
    };

    const handleDeleteTrackExplicit = (release: ShowbizMusicRelease) => {
      onUpdatePhone((prev) => ({
        ...prev,
        musicReleases: (prev.musicReleases || []).filter(
          (r) => r.id !== release.id,
        ),
        trendingVideos: (prev.trendingVideos || []).filter(
          (t) => t.releaseId !== release.id,
        ),
      }));
      if (selectedReleaseId === release.id) {
        const remaining = musicReleases.filter((r) => r.id !== release.id);
        setSelectedReleaseId(remaining[0]?.id || '');
      }
      onShowBanner?.(`Đã xóa bài "${release.title}" khỏi danh sách nhạc.`, 'info');
    };

    const handleToggleLikeComment = (releaseId: string, commentId: string) => {
      onUpdatePhone((prev) => ({
        ...prev,
        musicReleases: (prev.musicReleases || []).map((r) => {
          if (r.id !== releaseId) return r;
          return {
            ...r,
            comments: (r.comments || []).map((c) => {
              if (c.id !== commentId) return c;
              const nextLiked = !c.likedByMc;
              return {
                ...c,
                likedByMc: nextLiked,
                likes: Math.max(0, c.likes + (nextLiked ? 1 : -1)),
              };
            }),
          };
        }),
      }));
    };

    const handleSubmitMcReply = async (release: ShowbizMusicRelease) => {
      const text = (replyDrafts[release.id] || '').trim();
      if (!text) return;
      const now = Date.now();
      const clockStamp = getStoryClockStamp(state.memory?.storyClock);
      const timeLabel = storyClockLabel || clockStamp.dateLabel;
      const cleanName = getCleanMcStageName(state);
      const mcComment: ShowbizMusicComment = {
        id: `sb_mc_self_${now}`,
        authorName: release.artistName || cleanName,
        authorHandle: release.artistHandle || mc.handle,
        tone: 'npc',
        badgeLabel: 'Chủ kênh',
        text,
        likes: 1,
        likedByMc: true,
        createdAt: now,
        storyTimeLabel: timeLabel,
        isMc: true,
      };
      const activityRecord: ShowbizYoutubeMcCommentActivity = {
        id: `yt_mc_rel_act_${now}`,
        commentId: mcComment.id,
        source: 'music_release',
        videoId: release.id,
        videoTitle: release.featuringArtist
          ? `${release.title} (ft. ${release.featuringArtist})`
          : release.title,
        channelName: release.featuringArtist || release.artistName || cleanName,
        channelHandle: release.artistHandle || mc.handle,
        ...(release.trendingRank ? { videoRank: release.trendingRank } : {}),
        commentText: text,
        mcName: cleanName,
        mcHandle: mc.handle,
        storyDateLabel: clockStamp.dateLabel || timeLabel,
        storyClockMinutes: clockStamp.clockMinutes,
        createdAt: now,
      };
      const storySyncEvent: ShowbizPhoneToStoryEvent = {
        id: `p2s_yt_rel_cm_${now}`,
        kind: 'social',
        summary: `${cleanName} (${mc.handle}) bình luận YouTube dưới sản phẩm "${activityRecord.videoTitle}" [ID:${release.id}]: "${text}"`,
        storyDateLabel: clockStamp.dateLabel || timeLabel,
        storyClockMinutes: clockStamp.clockMinutes,
        createdAt: now,
      };
      onUpdatePhone((prev) => ({
        ...prev,
        musicReleases: (prev.musicReleases || []).map((r) =>
          r.id === release.id
            ? { ...r, comments: [mcComment, ...(r.comments || [])].slice(0, 80) }
            : r,
        ),
        youtubeMcCommentHistory: [
          activityRecord,
          ...(prev.youtubeMcCommentHistory || []).filter(
            (a) => a.commentId !== mcComment.id,
          ),
        ].slice(0, 36),
        recentPhoneToStoryEvents: [
          storySyncEvent,
          ...(prev.recentPhoneToStoryEvents || []),
        ].slice(0, 24),
        stateRevision: (prev.stateRevision || 0) + 1,
      }));
      setReplyDrafts((prev) => ({ ...prev, [release.id]: '' }));

      // Sinh phản hồi tự nhiên từ fan/khán giả dưới bình luận chính chủ qua Slot Model Điện thoại
      try {
        const aiRes = await generateReleaseMcCommentRepliesWithAi(
          state,
          phone,
          release,
          text,
        );
        if (aiRes.ok && aiRes.replies.length > 0) {
          onUpdatePhone((prev) => ({
            ...prev,
            musicReleases: (prev.musicReleases || []).map((r) =>
              r.id === release.id
                ? {
                    ...r,
                    comments: (r.comments || []).map((cm) =>
                      cm.id === mcComment.id
                        ? {
                            ...cm,
                            likes: Math.max(cm.likes, 36 + (now % 140)),
                            replies: [...(cm.replies || []), ...aiRes.replies].slice(0, 18),
                          }
                        : cm,
                    ),
                  }
                : r,
            ),
            stateRevision: (prev.stateRevision || 0) + 1,
          }));
        } else if (aiRes.errorMessage) {
          onShowBanner?.(
            `Đã gửi bình luận (chưa tải được phản hồi AI: ${aiRes.errorMessage}).`,
            'err',
          );
        }
      } catch (err) {
        onShowBanner?.(
          err instanceof Error && err.message
            ? `Lỗi khi tải phản hồi dưới sản phẩm: ${err.message}`
            : 'Không thể tải phản hồi từ khán giả lúc này.',
          'err',
        );
      }
    };

    const handleBridgeReleaseToMainStory = (
      release: ShowbizMusicRelease,
      focus: 'release' | 'comments',
    ) => {
      const prompt = buildMusicReleaseStoryBridgePrompt(
        release,
        mc.realName || mc.name,
        focus,
      );
      onUpdatePhone((prev) => ({
        ...prev,
        musicReleases: (prev.musicReleases || []).map((r) =>
          r.id === release.id ? { ...r, bridgedToStoryAt: Date.now() } : r,
        ),
      }));
      onBridgeToStory(prompt, { autoSend: true });
    };

    const handleBridgeTrendingToMainStory = (item: ShowbizTrendingItem) => {
      const prompt = buildTrendingStoryBridgePrompt(
        item,
        mc.realName || mc.name,
      );
      onUpdatePhone((prev) => ({
        ...prev,
        trendingVideos: (prev.trendingVideos || []).map((t) =>
          t.id === item.id ? { ...t, bridgedToStoryAt: Date.now() } : t,
        ),
      }));
      onBridgeToStory(prompt, { autoSend: true });
    };

    return (
      <div className="space-y-3">
        {/* Hidden inputs strictly for cover avatars (separated from chat pendingImages) */}
        <input
          ref={uploadCoverInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) void handlePickDraftCoverFile(file);
          }}
        />
        <input
          ref={trackCoverInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            const targetId = pendingTrackCoverIdRef.current;
            if (file && targetId) {
              void handleReplaceTrackCoverFile(targetId, file);
            }
          }}
        />

        {/* YouTube / Video & Trending App Header */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#101829] p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-red-600 to-rose-600 text-white shadow-sm">
                <Play className="ml-0.5 h-4 w-4 fill-current" />
              </div>
              <div className="min-w-0">
                <h3 className="truncate text-sm font-bold text-white">
                  ShowbizTube · Video &amp; Nhạc
                </h3>
                <p className="truncate text-[11px] text-slate-400">
                  {storyClockLabel} · {trendingItems.length} video thịnh hành ·{' '}
                  {musicReleases.length} bài của {mc.name}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void handleRefreshTrending()}
              disabled={refreshingTrending}
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-rose-500/20 px-3 text-xs font-semibold text-rose-100 ring-1 ring-inset ring-rose-400/35 transition-colors hover:bg-rose-500/30 disabled:opacity-50 whitespace-nowrap"
            >
              {refreshingTrending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              <span>Cập nhật Trending</span>
            </button>
          </div>

          {/* Live Creator Audience Strip: Sub YouTube + Follow Insta + BXH Rank */}
          <div className="mt-2.5 grid grid-cols-3 gap-1.5 rounded-xl bg-[#090f1d] p-2 ring-1 ring-white/[0.06]">
            <div className="min-w-0 rounded-lg bg-white/[0.03] px-2 py-1.5">
              <div className="flex items-center gap-1 text-[10px] font-medium text-slate-400">
                <Play className="h-2.5 w-2.5 text-rose-400 fill-current" />
                <span className="truncate">Sub YouTube</span>
              </div>
              <div className="mt-0.5 flex items-baseline gap-1">
                <span className="text-xs font-bold text-white tabular-nums">
                  {formatCompactMediaCount(creatorStats.youtubeSubscribers)}
                </span>
                {typeof creatorStats.youtubeDelta === 'number' &&
                  creatorStats.youtubeDelta > 0 && (
                    <span className="text-[10px] font-semibold text-emerald-300 tabular-nums">
                      +{formatCompactMediaCount(creatorStats.youtubeDelta)}
                    </span>
                  )}
              </div>
            </div>

            <div className="min-w-0 rounded-lg bg-white/[0.03] px-2 py-1.5">
              <div className="flex items-center gap-1 text-[10px] font-medium text-slate-400">
                <Users className="h-2.5 w-2.5 text-fuchsia-400" />
                <span className="truncate">Follow Insta</span>
              </div>
              <div className="mt-0.5 flex items-baseline gap-1">
                <span className="text-xs font-bold text-white tabular-nums">
                  {formatCompactMediaCount(creatorStats.instaFollowers)}
                </span>
                {typeof creatorStats.instaDelta === 'number' &&
                  creatorStats.instaDelta > 0 && (
                    <span className="text-[10px] font-semibold text-fuchsia-300 tabular-nums">
                      +{formatCompactMediaCount(creatorStats.instaDelta)}
                    </span>
                  )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSubTab('leaderboard')}
              className="min-w-0 rounded-lg bg-amber-500/10 px-2 py-1.5 text-left ring-1 ring-inset ring-amber-400/20 transition-colors hover:bg-amber-500/18"
            >
              <div className="flex items-center gap-1 text-[10px] font-medium text-amber-200/90">
                <Trophy className="h-2.5 w-2.5 text-amber-300" />
                <span className="truncate">BXH 100 Sub</span>
              </div>
              <div className="mt-0.5 truncate text-xs font-bold text-amber-100 tabular-nums">
                {boardSync.mainRankInTop100
                  ? `Hạng #${boardSync.mainRankInTop100}/100`
                  : boardSync.mainMilestone.badgeLabel}
              </div>
            </button>
          </div>

          {/* Segmented Sub-App Tabs (Smooth horizontal mobile scroll) */}
          <div
            ref={subTabsRef}
            className="mobile-h-tabs mt-2.5 items-center gap-1 rounded-xl bg-[#090f1d] p-1 ring-1 ring-white/[0.06]"
          >
            {(
              [
                {
                  id: 'trending' as const,
                  label: 'Top Trending',
                  icon: Flame,
                  count: trendingItems.length,
                },
                {
                  id: 'reaction' as const,
                  label: 'Reaction',
                  icon: Sparkles,
                  count: reactionVideos.length,
                },
                {
                  id: 'leaderboard' as const,
                  label: 'BXH 1–100',
                  icon: Trophy,
                  count: 100,
                },
                {
                  id: 'upload' as const,
                  label: 'Upload nhạc',
                  icon: Upload,
                  count: 0,
                },
                {
                  id: 'my_music' as const,
                  label: 'Nhạc của Main',
                  icon: Music2,
                  count: musicReleases.length,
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
                  onClick={() => setSubTab(tab.id)}
                  className={`inline-flex min-h-[38px] flex-1 shrink-0 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-rose-500/22 text-white ring-1 ring-inset ring-rose-400/40'
                      : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{tab.label}</span>
                  {tab.count > 0 && tab.id !== 'leaderboard' && (
                    <span className="text-[10.5px] opacity-80 tabular-nums">
                      ({tab.count})
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* SUB-TAB 1: REAL-TIME TOP TRENDING (FAME-GROUNDED) */}
        {subTab === 'trending' && (
          <div className="space-y-2.5">
            {!fameAssessment.canEnterTopTrending && (
              <div className="rounded-xl border border-amber-400/20 bg-amber-500/10 px-3 py-2 text-[11px] leading-relaxed text-amber-100/95">
                <span className="font-semibold text-amber-200">
                  Mức fame hiện tại ({fameAssessment.tierLabel}):{' '}
                </span>
                <span>
                  Top Trending bám sát độ nổi tiếng thực tế trong save — kênh {mc.name} ({formatCompactMediaCount(creatorStats.youtubeSubscribers)} sub YT · {formatCompactMediaCount(creatorStats.instaFollowers)} follow IG) cần tích lũy thêm người nghe hoặc có cú hích viral trong truyện để chen chân lên bảng thịnh hành.
                </span>
              </div>
            )}

            {trendingItems.length === 0 ? (
              <div className="rounded-2xl border border-white/[0.08] bg-[#101829] p-5 text-center">
                <Flame className="mx-auto h-7 w-7 text-rose-400" />
                <p className="mt-2 text-xs font-semibold text-slate-100">
                  Bảng Top Trending chưa được quét cho khung giờ này
                </p>
                <p className="mt-1 text-[11.5px] text-slate-400">
                  Bấm cập nhật để tổng hợp MV, fancam, drama và sản phẩm đang gây sốt theo fame &amp; diễn biến thực tế trong game.
                </p>
                <button
                  type="button"
                  onClick={() => void handleRefreshTrending()}
                  disabled={refreshingTrending}
                  className="mt-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-rose-500/25 px-4 text-xs font-semibold text-rose-50 ring-1 ring-inset ring-rose-400/40 hover:bg-rose-500/35 disabled:opacity-50"
                >
                  {refreshingTrending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="h-3.5 w-3.5" />
                  )}
                  <span>Tải Top Trending ngay</span>
                </button>
              </div>
            ) : (
              trendingItems.map((item) => {
                const rankDelta =
                  typeof item.prevRank === 'number'
                    ? item.prevRank - item.rank
                    : null;
                return (
                  <article
                    key={item.id}
                    className="rounded-2xl border border-white/[0.08] bg-[#101829] p-3 transition-colors hover:border-white/[0.15]"
                  >
                    <div className="flex gap-3">
                      <TrendingThumb item={item} />

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center gap-1.5 text-[10.5px] text-slate-400">
                          <span className="font-semibold text-rose-300">
                            {TRENDING_CATEGORY_LABELS[item.category]}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{item.publishedLabel}</span>
                          {rankDelta !== null && rankDelta !== 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span
                                className={`inline-flex items-center font-semibold tabular-nums ${
                                  rankDelta > 0
                                    ? 'text-emerald-300'
                                    : 'text-rose-300'
                                }`}
                              >
                                {rankDelta > 0 ? (
                                  <ArrowUpRight className="h-3 w-3" />
                                ) : (
                                  <ArrowDownRight className="h-3 w-3" />
                                )}
                                {Math.abs(rankDelta)}
                              </span>
                            </>
                          )}
                        </div>

                        <h4 className="line-clamp-2 text-[13px] font-bold leading-snug text-slate-50">
                          {item.title}
                        </h4>

                        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-slate-300">
                          <span className="inline-flex items-center gap-1 font-medium">
                            <span>{item.channelName}</span>
                            {item.verified && (
                              <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                            )}
                          </span>
                          <span className="text-slate-500">·</span>
                          <span className="text-slate-400 tabular-nums">
                            {formatCompactMediaCount(item.viewsCount)} lượt xem
                          </span>
                          <span className="text-slate-500">·</span>
                          <span className="text-slate-400 tabular-nums">
                            ♥ {formatCompactMediaCount(item.likesCount)}
                          </span>
                        </div>

                        {(typeof item.channelSubscribers === 'number' ||
                          typeof item.channelInstaFollowers === 'number') && (
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10.5px] text-slate-400 tabular-nums">
                            {typeof item.channelSubscribers === 'number' &&
                              item.channelSubscribers > 0 && (
                                <span>
                                  YT {formatCompactMediaCount(item.channelSubscribers)} sub
                                </span>
                              )}
                            {typeof item.channelInstaFollowers === 'number' &&
                              item.channelInstaFollowers > 0 && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span>
                                    IG {formatCompactMediaCount(item.channelInstaFollowers)} follow
                                  </span>
                                </>
                              )}
                          </div>
                        )}
                      </div>
                    </div>

                    {(item.storyReason || item.summary) && (
                      <p className="mt-2 text-[11.5px] leading-relaxed text-slate-300">
                        {item.storyReason || item.summary}
                      </p>
                    )}

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-2">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] tabular-nums">
                        <button
                          type="button"
                          onClick={() => handleToggleTrendingComments(item)}
                          className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-xl px-2.5 font-semibold transition-colors whitespace-nowrap ${
                            openTrendingCommentsId === item.id
                              ? 'bg-rose-500/20 text-rose-100 ring-1 ring-inset ring-rose-400/40'
                              : 'bg-white/[0.05] text-slate-200 ring-1 ring-inset ring-white/[0.08] hover:bg-white/[0.1] hover:text-white'
                          }`}
                        >
                          <MessageSquare className="h-3.5 w-3.5 shrink-0 text-rose-300" />
                          <span>
                            {formatCompactMediaCount(item.commentsCount)} bình luận
                          </span>
                          {openTrendingCommentsId === item.id ? (
                            <ChevronUp className="h-3 w-3 shrink-0" />
                          ) : (
                            <ChevronDown className="h-3 w-3 shrink-0" />
                          )}
                        </button>
                        {item.releaseId && (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedReleaseId(item.releaseId!);
                              setSubTab('my_music');
                            }}
                            className="min-h-[34px] font-semibold text-sky-300 hover:text-sky-200 whitespace-nowrap"
                          >
                            Chi tiết bài hát →
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        {onShareToDm && (
                          <button
                            type="button"
                            onClick={() =>
                              onShareToDm({
                                kind: 'video',
                                title: `${item.title} (${item.channelName})`,
                                summary:
                                  item.summary ||
                                  `${formatCompactMediaCount(item.viewsCount)} lượt xem trên ShowbizTube`,
                              })
                            }
                            className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl bg-emerald-500/18 px-2.5 text-[11.5px] font-semibold text-emerald-100 ring-1 ring-inset ring-emerald-400/38 transition-colors hover:bg-emerald-500/28 whitespace-nowrap"
                          >
                            <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                            <span>Gửi DM</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleBridgeTrendingToMainStory(item)}
                          className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl bg-sky-500/20 px-3 text-[11.5px] font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/40 transition-colors hover:bg-sky-500/30 whitespace-nowrap"
                        >
                          <BookOpenCheck className="h-3.5 w-3.5 shrink-0" />
                          <span>Đưa vào truyện</span>
                        </button>
                      </div>
                    </div>

                    {/* Expandable ShowbizTube Video Comments Drawer */}
                    {openTrendingCommentsId === item.id && (() => {
                      const videoComments = item.comments || [];
                      const totalReplyCount = videoComments.reduce(
                        (acc, cm) => acc + (cm.replies?.length || 0),
                        0,
                      );
                      return (
                      <div className="mt-2.5 space-y-2.5 rounded-xl border border-white/[0.08] bg-[#0a101d] p-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                          <span className="font-bold text-slate-100">
                            Bình luận khán giả ({videoComments.length}
                            {totalReplyCount > 0 ? ` · ${totalReplyCount} reply` : ''})
                            {replyingTrendingVideoId === item.id && (
                              <span className="ml-1.5 text-[10px] font-medium text-rose-300">
                                · AI đang phản hồi...
                              </span>
                            )}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleReloadTrendingVideoComments(item)}
                              disabled={
                                reloadingTrendingCommentsId === item.id ||
                                replyingTrendingVideoId === item.id
                              }
                              title="Làm mới bình luận & đồng bộ reply từ Model Điện thoại"
                              className="inline-flex min-h-[30px] items-center gap-1 rounded-lg bg-white/[0.06] px-2.5 text-[10.5px] font-semibold text-slate-100 ring-1 ring-inset ring-white/[0.1] transition-colors hover:bg-white/[0.12] disabled:opacity-50"
                            >
                              {reloadingTrendingCommentsId === item.id ||
                              replyingTrendingVideoId === item.id ? (
                                <Loader2 className="h-3 w-3 animate-spin text-rose-300" />
                              ) : (
                                <RefreshCw className="h-3 w-3 text-rose-300" />
                              )}
                              <span>Reload BL</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setOpenTrendingCommentsId(null)}
                              className="text-[11px] font-medium text-slate-400 hover:text-slate-200"
                            >
                              Thu gọn
                            </button>
                          </div>
                        </div>

                        {/* Player Comment Input */}
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={trendingCommentDrafts[item.id] || ''}
                            onChange={(e) =>
                              setTrendingCommentDrafts((prev) => ({
                                ...prev,
                                [item.id]: e.target.value,
                              }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAddTrendingVideoComment(item);
                              }
                            }}
                            placeholder={`Viết bình luận dưới tên ${mc.name}...`}
                            className="min-h-[36px] flex-1 rounded-xl bg-[#111a2d] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none focus:ring-rose-400/50"
                          />
                          <button
                            type="button"
                            onClick={() => handleAddTrendingVideoComment(item)}
                            disabled={!(trendingCommentDrafts[item.id] || '').trim()}
                            className="inline-flex h-[36px] shrink-0 items-center justify-center gap-1 rounded-xl bg-rose-500/24 px-3 text-xs font-semibold text-rose-100 ring-1 ring-inset ring-rose-400/40 hover:bg-rose-500/34 disabled:opacity-45"
                            aria-label="Gửi bình luận video"
                          >
                            <Send className="h-3.5 w-3.5" />
                            <span>Gửi</span>
                          </button>
                        </div>

                        {/* Video Comments List */}
                        <div className="space-y-2">
                          {videoComments.map((cm) => {
                            const toneLabel =
                              cm.isMc
                                ? 'Bạn'
                                : cm.tone === 'fan' || cm.tone === 'stan'
                                  ? 'Fan'
                                  : cm.tone === 'critic'
                                    ? 'Chuyên môn'
                                    : cm.tone === 'hater'
                                      ? 'Trái chiều'
                                      : 'Khán giả';
                            const cmReplies = cm.replies || [];
                            const isReplyingThis = replyingToCommentId === cm.id;
                            return (
                              <div
                                key={cm.id}
                                className={`rounded-xl px-2.5 py-2 text-[11.5px] ${
                                  cm.isMc
                                    ? 'bg-sky-500/12 ring-1 ring-inset ring-sky-400/25'
                                    : 'bg-white/[0.03] ring-1 ring-inset ring-white/[0.05]'
                                }`}
                              >
                                <div className="flex flex-wrap items-center justify-between gap-1.5">
                                  <div className="flex min-w-0 flex-wrap items-center gap-x-1.5 text-[11px]">
                                    <span className="font-bold text-slate-100">
                                      {cm.authorName}
                                    </span>
                                    <span className="text-slate-500">
                                      {cm.authorHandle}
                                    </span>
                                    <span className="text-slate-600">·</span>
                                    <span
                                      className={`font-medium ${
                                        cm.isMc
                                          ? 'text-sky-300'
                                          : cm.tone === 'hater'
                                            ? 'text-amber-300'
                                            : cm.tone === 'critic'
                                              ? 'text-violet-300'
                                              : 'text-slate-400'
                                      }`}
                                    >
                                      {cm.badgeLabel || toneLabel}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2.5">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setReplyingToCommentId((cur) =>
                                          cur === cm.id ? null : cm.id,
                                        )
                                      }
                                      className="text-[10.5px] font-medium text-slate-400 hover:text-sky-300"
                                    >
                                      Trả lời{cmReplies.length > 0 ? ` (${cmReplies.length})` : ''}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleToggleLikeTrendingComment(item.id, cm.id)
                                      }
                                      className={`inline-flex items-center gap-1 text-[10.5px] tabular-nums transition-colors ${
                                        cm.likedByMc
                                          ? 'font-semibold text-rose-300'
                                          : 'text-slate-400 hover:text-rose-300'
                                      }`}
                                    >
                                      <Heart
                                        className={`h-3 w-3 ${
                                          cm.likedByMc ? 'fill-rose-400 text-rose-400' : ''
                                        }`}
                                      />
                                      <span>{formatCompactMediaCount(cm.likes)}</span>
                                    </button>
                                  </div>
                                </div>
                                <p className="mt-1 leading-relaxed text-slate-200">
                                  {cm.text}
                                </p>

                                {/* Artist Hearted Badge */}
                                {cm.artistHeartedBy && (
                                  <div className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-rose-500/16 px-1.5 py-0.5 text-[10px] font-semibold text-rose-200 ring-1 ring-inset ring-rose-400/30">
                                    <Heart className="h-2.5 w-2.5 fill-rose-400 text-rose-400" />
                                    <span>Được {cm.artistHeartedBy} thả tim</span>
                                  </div>
                                )}

                                {/* Nested Replies Thread */}
                                {cmReplies.length > 0 && (
                                  <div className="mt-2 space-y-1.5 border-l-2 border-white/[0.1] pl-2.5">
                                    {cmReplies.map((rp) => (
                                      <div
                                        key={rp.id}
                                        className={`rounded-lg px-2 py-1.5 text-[11px] ${
                                          rp.isArtistOwner || rp.isStorySynced
                                            ? 'bg-rose-500/10 ring-1 ring-inset ring-rose-400/25'
                                            : rp.isMc
                                              ? 'bg-sky-500/10 ring-1 ring-inset ring-sky-400/20'
                                              : 'bg-white/[0.025]'
                                        }`}
                                      >
                                        <div className="flex flex-wrap items-center justify-between gap-1">
                                          <div className="flex min-w-0 flex-wrap items-center gap-x-1 text-[10.5px]">
                                            <span className="font-bold text-slate-100">
                                              {rp.authorName}
                                            </span>
                                            {rp.verified && (
                                              <BadgeCheck className="h-3 w-3 shrink-0 text-sky-400" />
                                            )}
                                            <span className="text-slate-500">
                                              {rp.authorHandle}
                                            </span>
                                            {rp.badgeLabel && (
                                              <>
                                                <span className="text-slate-600">·</span>
                                                <span
                                                  className={
                                                    rp.isArtistOwner || rp.isStorySynced
                                                      ? 'font-semibold text-rose-300'
                                                      : rp.isMc
                                                        ? 'font-semibold text-sky-300'
                                                        : 'text-slate-400'
                                                  }
                                                >
                                                  {rp.badgeLabel}
                                                </span>
                                              </>
                                            )}
                                          </div>
                                          <button
                                            type="button"
                                            onClick={() =>
                                              handleToggleLikeTrendingReply(
                                                item.id,
                                                cm.id,
                                                rp.id,
                                              )
                                            }
                                            className={`inline-flex items-center gap-1 text-[10px] tabular-nums ${
                                              rp.likedByMc
                                                ? 'font-semibold text-rose-300'
                                                : 'text-slate-400 hover:text-rose-300'
                                            }`}
                                          >
                                            <Heart
                                              className={`h-2.5 w-2.5 ${
                                                rp.likedByMc ? 'fill-rose-400 text-rose-400' : ''
                                              }`}
                                            />
                                            <span>{formatCompactMediaCount(rp.likes)}</span>
                                          </button>
                                        </div>
                                        <p className="mt-0.5 leading-snug text-slate-200/95">
                                          {rp.text}
                                        </p>
                                      </div>
                                    ))}
                                  </div>
                                )}

                                {/* Inline Main Reply Composer */}
                                {isReplyingThis && (
                                  <div className="mt-2 flex items-center gap-1.5 pl-2">
                                    <input
                                      type="text"
                                      value={trendingReplyDrafts[cm.id] || ''}
                                      onChange={(e) =>
                                        setTrendingReplyDrafts((prev) => ({
                                          ...prev,
                                          [cm.id]: e.target.value,
                                        }))
                                      }
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                          e.preventDefault();
                                          handleAddReplyToTrendingComment(item, cm);
                                        }
                                      }}
                                      placeholder={`Trả lời ${cm.authorName}...`}
                                      className="min-h-[32px] flex-1 rounded-lg bg-[#111a2d] px-2.5 text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.09] focus:outline-none focus:ring-sky-400/50"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => handleAddReplyToTrendingComment(item, cm)}
                                      disabled={!(trendingReplyDrafts[cm.id] || '').trim()}
                                      className="inline-flex h-[32px] shrink-0 items-center justify-center rounded-lg bg-sky-500/24 px-2.5 text-[11px] font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/40 hover:bg-sky-500/34 disabled:opacity-45"
                                    >
                                      Gửi
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                      );
                    })()}
                  </article>
                );
              })
            )}
          </div>
        )}

        {/* SUB-TAB 2: BXH SUB YOUTUBE 1–100 THEO MÔI TRƯỜNG & CHỐNG ƯU TIÊN MAIN */}
        {subTab === 'leaderboard' && (
          <div className="space-y-2.5">
            {/* Main Status & Anti-Privilege Progress Card */}
            <div className="rounded-2xl border border-amber-400/20 bg-gradient-to-br from-[#131d33] via-[#101829] to-[#1a1328] p-3.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-amber-300">
                    <Trophy className="h-3.5 w-3.5 shrink-0" />
                    <span>BXH YouTube 1–100</span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-sky-200 ring-1 ring-sky-400/25">
                      <Globe2 className="h-2.5 w-2.5" />
                      {regionMeta.shortLabel}
                    </span>
                  </div>
                  <h4 className="mt-1 truncate text-sm font-bold text-white">
                    {mc.name}{' '}
                    <span className="text-xs font-normal text-slate-400">
                      {mc.handle}
                    </span>
                  </h4>
                  <p className="mt-0.5 text-[11px] text-slate-300">
                    {boardSync.mainEntry.tierLabel || fameAssessment.tierLabel} ·{' '}
                    <strong className="text-rose-200 tabular-nums">
                      {formatCompactMediaCount(creatorStats.youtubeSubscribers)} sub YT
                    </strong>{' '}
                    ·{' '}
                    <strong className="text-fuchsia-200 tabular-nums">
                      {formatCompactMediaCount(creatorStats.instaFollowers)} follow IG
                    </strong>
                  </p>
                </div>

                <div className="rounded-xl bg-black/35 px-2.5 py-1.5 text-right ring-1 ring-white/[0.08]">
                  <div className="text-[10px] text-slate-400">
                    {boardSync.mainRankInTop100 ? 'Vị trí thực tế' : 'Trạng thái cột mốc'}
                  </div>
                  <div className="text-sm font-extrabold text-amber-200 tabular-nums">
                    {boardSync.mainRankInTop100
                      ? `#${boardSync.mainRankInTop100} / 100`
                      : boardSync.mainMilestone.badgeLabel}
                  </div>
                </div>
              </div>

              {/* Next Rung / Million-Sub Milestone Progress */}
              {!boardSync.mainRankInTop100 && !boardSync.mainMilestone.reachedMillionSubs ? (
                <div className="mt-3 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="truncate text-slate-300">
                      Cột mốc:{' '}
                      <strong className="text-amber-200">
                        Mục tiêu triệu sub (1.000.000 sub)
                      </strong>{' '}
                      <span className="text-slate-400 tabular-nums">
                        · Ngưỡng #100: {formatCompactMediaCount(boardSync.youtubeTop100CutoffSubs)}
                      </span>
                    </span>
                    <span className="shrink-0 font-semibold text-amber-200 tabular-nums">
                      Còn thiếu {formatCompactMediaCount(boardSync.mainMilestone.remainingSubs)}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.08]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-400 transition-all"
                      style={{ width: `${boardSync.mainMilestone.progressPct}%` }}
                    />
                  </div>
                </div>
              ) : boardSync.nextTargetChannel ? (
                <div className="mt-3 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="truncate text-slate-300">
                      {boardSync.mainRankInTop100 ? 'Mục tiêu vượt kế tiếp: ' : 'Ngưỡng lọt Top 100: '}
                      <strong className="text-white">
                        #{boardSync.nextTargetChannel.rank}{' '}
                        {boardSync.nextTargetChannel.name}
                      </strong>{' '}
                      <span className="text-slate-400 tabular-nums">
                        ({formatCompactMediaCount(boardSync.nextTargetChannel.subscribers)} sub)
                      </span>
                    </span>
                    <span className="shrink-0 font-semibold text-amber-200 tabular-nums">
                      Còn thiếu {formatCompactMediaCount(boardSync.subsNeededForNextRank)}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.08]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-400 transition-all"
                      style={{
                        width: `${Math.max(
                          2,
                          Math.min(
                            100,
                            Math.round(
                              (creatorStats.youtubeSubscribers /
                                Math.max(1, boardSync.nextTargetChannel.subscribers)) *
                                100,
                            ),
                          ),
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              ) : (
                <div className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                  <Crown className="h-4 w-4 text-amber-300" />
                  <span>Đã chạm đỉnh #1 BXH YouTube 1–100!</span>
                </div>
              )}

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleRefreshYoutubeLeaderboard}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-white/[0.08] px-3 text-[11.5px] font-semibold text-slate-100 ring-1 ring-inset ring-white/[0.12] hover:bg-white/[0.14] whitespace-nowrap"
                >
                  <TrendingUp className="h-3.5 w-3.5 text-emerald-300" />
                  <span>Làm sạch &amp; tái cấu trúc BXH</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onBridgeToStory(
                      buildYoutubeMilestoneStoryBridgePrompt(
                        boardSync,
                        mc.realName || mc.name,
                      ),
                      { autoSend: true },
                    )
                  }
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-sky-500/20 px-3 text-[11.5px] font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/40 hover:bg-sky-500/30 whitespace-nowrap"
                >
                  <BookOpenCheck className="h-3.5 w-3.5" />
                  <span>Đưa cột mốc vào truyện</span>
                </button>
              </div>
            </div>

            {/* Rising Story NPCs / Artists below Top 100 cutoff — shown as "Mục tiêu triệu sub" instead of fake rank */}
            {boardSync.unrankedStoryChannels.length > 0 && (
              <div className="space-y-2 rounded-2xl border border-white/[0.08] bg-[#101829]/90 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-slate-200">
                    Nhân vật truyện chưa vào Top 100 ({boardSync.unrankedStoryChannels.length})
                  </span>
                  <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-200 ring-1 ring-amber-400/25">
                    Không gán hạng ảo
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {boardSync.unrankedStoryChannels.slice(0, 6).map((ch) => (
                    <div
                      key={ch.id}
                      className="flex items-center justify-between gap-2 rounded-xl bg-[#090f1d] px-2.5 py-2 ring-1 ring-white/[0.06]"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[11.5px] font-bold text-slate-100">
                          {ch.name}
                        </div>
                        <div className="truncate text-[10px] text-slate-400">
                          {formatCompactMediaCount(ch.subscribers)} sub · {ch.category}
                        </div>
                      </div>
                      <span className="shrink-0 rounded-lg bg-amber-500/14 px-2 py-0.5 text-[10px] font-bold text-amber-200 ring-1 ring-amber-400/30 whitespace-nowrap">
                        {ch.milestone.badgeLabel}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Category Filters, Search & Collapse/Expand Controls */}
            <div className="space-y-2 rounded-2xl border border-white/[0.08] bg-[#101829] p-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <div className="relative min-w-[140px] flex-1">
                  <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={leaderboardQuery}
                    onChange={(e) => setLeaderboardQuery(e.target.value)}
                    placeholder="Tìm kênh, streamer, hãng đĩa..."
                    className="min-h-[34px] w-full rounded-xl bg-[#090f1d] pr-2.5 pl-8 text-[11.5px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.09] focus:outline-none focus:ring-rose-400/45"
                  />
                </div>
                <div className="inline-flex rounded-xl bg-[#090f1d] p-0.5 ring-1 ring-inset ring-white/[0.08]">
                  {([10, 25, 100] as const).map((lim) => (
                    <button
                      key={lim}
                      type="button"
                      onClick={() => setLeaderboardLimit(lim)}
                      className={`min-h-[30px] rounded-lg px-2 text-[10.5px] font-semibold transition-colors whitespace-nowrap ${
                        leaderboardLimit === lim
                          ? 'bg-rose-500/25 text-rose-100'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {lim === 100 ? 'Đủ 100' : `Top ${lim}`}
                    </button>
                  ))}
                </div>
              </div>

              <div className="no-scrollbar flex items-center gap-1 overflow-x-auto pb-0.5">
                {(
                  [
                    { id: 'all', label: 'Tất cả (100)' },
                    { id: 'music', label: 'Âm nhạc / Hãng đĩa' },
                    { id: 'streamer', label: 'Streamer' },
                    { id: 'vlogger', label: 'Vlogger & Giải trí' },
                    { id: 'podcast', label: 'Podcast / Media' },
                  ] as const
                ).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCreatorFilter(cat.id)}
                    className={`min-h-[30px] shrink-0 rounded-lg px-2.5 text-[10.5px] font-semibold transition-colors whitespace-nowrap ${
                      creatorFilter === cat.id
                        ? 'bg-white/[0.14] text-white'
                        : 'bg-white/[0.04] text-slate-400 hover:bg-white/[0.08] hover:text-slate-200'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 1–100 Virtualized Collapsible Leaderboard */}
            <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#101829]">
              <div className="flex items-center justify-between border-b border-white/[0.06] px-3 py-2 text-[11px] font-semibold text-slate-400">
                <span>
                  BXH YouTube · {regionMeta.shortLabel} ({visibleLeaderboard.length}/{filteredLeaderboard.length})
                </span>
                <span>Sub YT / Follow IG</span>
              </div>

              {visibleLeaderboard.length === 0 ? (
                <div className="p-5 text-center text-xs text-slate-400">
                  Không có kênh nào khớp bộ lọc hiện tại.
                </div>
              ) : visibleLeaderboard.length <= 15 ? (
                <div>
                  {visibleLeaderboard.map((ch) => (
                    <YoutubeLeaderboardRow key={ch.id} ch={ch} />
                  ))}
                </div>
              ) : (
                <VirtualList
                  items={visibleLeaderboard}
                  getItemKey={getLeaderboardKey}
                  estimateItemHeight={estimateLeaderboardRowHeight}
                  renderItem={renderLeaderboardRow}
                  scrollMode="container"
                  gap={0}
                  overscanPx={260}
                  fallbackViewportHeight={420}
                  className="max-h-[440px] overflow-y-auto"
                  ariaLabel="BXH YouTube 1 đến 100"
                />
              )}

              {!leaderboardQuery.trim() && filteredLeaderboard.length > 10 && (
                <div className="border-t border-white/[0.06] bg-[#0b1220] p-2 text-center">
                  <button
                    type="button"
                    onClick={() =>
                      setLeaderboardLimit((prev) =>
                        prev === 10 ? 25 : prev === 25 ? 100 : 10,
                      )
                    }
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-white/[0.06] px-3.5 text-[11.5px] font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.1] hover:bg-white/[0.12]"
                  >
                    {leaderboardLimit < 100 ? (
                      <>
                        <ChevronDown className="h-3.5 w-3.5" />
                        <span>
                          {leaderboardLimit === 10
                            ? `Mở rộng Top 25 (hiện ${filteredLeaderboard.length} kênh)`
                            : `Mở rộng đầy đủ 1–${filteredLeaderboard.length}`}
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

        {/* SUB-TAB 2: UPLOAD MUSIC */}
        {subTab === 'upload' && (
          <div className="space-y-3 rounded-2xl border border-white/[0.08] bg-[#101829] p-3.5">
            <div className="space-y-0.5">
              <h4 className="text-sm font-bold text-white">
                Đăng tải sản phẩm âm nhạc / Demo / MV
              </h4>
              <p className="text-[11.5px] text-slate-400">
                Bài hát sẽ được lưu vào Danh sách nhạc của {mc.name} kèm ảnh bìa avatar gọn nhẹ và mở luồng bình luận fan thời gian thực.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-slate-300">
                  Tên bài hát / MV
                </span>
                <input
                  type="text"
                  value={titleDraft}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  maxLength={110}
                  placeholder="VD: Midnight Neon, Đêm Không Ngủ..."
                  className="min-h-[40px] w-full rounded-xl bg-[#090f1d] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-rose-400/50"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-slate-300">
                  Loại phát hành
                </span>
                <select
                  value={releaseTypeDraft}
                  onChange={(e) =>
                    setReleaseTypeDraft(
                      e.target.value as ShowbizMusicReleaseType,
                    )
                  }
                  className="min-h-[40px] w-full rounded-xl bg-[#090f1d] px-3 text-xs text-slate-100 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-rose-400/50"
                >
                  {(
                    Object.entries(RELEASE_TYPE_LABELS) as Array<
                      [ShowbizMusicReleaseType, string]
                    >
                  ).map(([val, label]) => (
                    <option key={val} value={val}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="space-y-1.5">
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-slate-300">
                  Phong cách / Thể loại (chọn nhanh hoặc tự nhập)
                </span>
                <input
                  type="text"
                  value={genreDraft}
                  onChange={(e) => setGenreDraft(e.target.value)}
                  maxLength={48}
                  placeholder="VD: Ballad, Rage, Trap, Cloudrap, Drill, Jersey Club, West Coast..."
                  className="min-h-[38px] w-full rounded-xl bg-[#090f1d] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-rose-400/50"
                />
              </label>
              <div className="flex flex-wrap gap-1.5">
                {SHOWBIZ_MUSIC_GENRES.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGenreDraft(g.label)}
                    className={`min-h-[28px] rounded-lg px-2.5 text-[10.5px] font-medium ring-1 ring-inset transition-colors whitespace-nowrap ${
                      genreDraft.toLowerCase() === g.label.toLowerCase()
                        ? 'bg-rose-500/22 text-rose-100 ring-rose-400/40'
                        : 'bg-white/[0.04] text-slate-300 ring-white/[0.08] hover:bg-white/[0.09]'
                    }`}
                  >
                    {g.shortLabel}
                  </button>
                ))}
              </div>
              {(() => {
                const gp = resolveMusicGenreProfile(genreDraft);
                return (
                  <p className="rounded-lg bg-[#090f1d] px-2.5 py-1.5 text-[10.5px] leading-snug text-slate-300 ring-1 ring-inset ring-rose-400/20">
                    <strong className="text-rose-200">
                      {gp.label} ({gp.bpmRange}):
                    </strong>{' '}
                    {gp.vibeSummary}
                  </p>
                );
              })()}
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-slate-300">
                  Nghệ sĩ / Kênh đăng tải
                </span>
                <input
                  type="text"
                  value={artistDraft}
                  onChange={(e) => setArtistDraft(e.target.value)}
                  maxLength={64}
                  placeholder={mc.name}
                  className="min-h-[38px] w-full rounded-xl bg-[#090f1d] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-rose-400/50"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-slate-300">
                  Tài khoản (@handle)
                </span>
                <input
                  type="text"
                  value={handleDraft}
                  onChange={(e) => setHandleDraft(e.target.value)}
                  maxLength={36}
                  placeholder={mc.handle}
                  className="min-h-[38px] w-full rounded-xl bg-[#090f1d] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-rose-400/50"
                />
              </label>
            </div>

            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-slate-300">
                Mô tả / Concept bài hát
              </span>
              <textarea
                rows={2}
                value={descDraft}
                onChange={(e) => setDescDraft(e.target.value)}
                maxLength={800}
                placeholder="Cảm hứng sáng tác, không khí MV, câu chuyện đằng sau bản thu..."
                className="w-full rounded-xl bg-[#090f1d] p-3 text-xs leading-relaxed text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-rose-400/50"
              />
            </label>

            {/* Full Lyrics & 4-Bar Listening Presets */}
            <div className="space-y-2 rounded-xl border border-white/[0.08] bg-[#0a1120] p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-100">
                  <FileText className="h-3.5 w-3.5 text-rose-300" />
                  <span>Full Lyrics &amp; Preset 4 Bar nghe thử</span>
                </span>
                <span className="text-[10px] text-slate-400 tabular-nums">
                  {lyricsDraft.trim() ? `${lyricsDraft.trim().split(/\r?\n/).filter(Boolean).length} dòng` : 'Bình luận bám sát lời'}
                </span>
              </div>

              <textarea
                rows={6}
                value={lyricsDraft}
                onChange={(e) => setLyricsDraft(e.target.value)}
                maxLength={5000}
                placeholder={`Dán hoặc viết toàn bộ lời bài hát (Full Lyrics) tại đây...\nVD:\n[Verse 1]\nNeon reflections on the Pacific Coast Highway\nMidnight static humming through the studio door\n...\n[Hook]\n...`}
                className="w-full rounded-xl bg-[#070c17] p-3 font-mono text-[11.5px] leading-relaxed text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-rose-400/50"
              />

              <div className="space-y-1.5">
                <div className="text-[10.5px] font-semibold text-slate-300">
                  Chọn đoạn 4 bar trọng tâm để khán giả nghe thử &amp; bình luận:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {SHOWBIZ_LYRIC_BAR_PRESETS.map((preset) => {
                    const active = lyricBarPresetDraft === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setLyricBarPresetDraft(preset.id);
                          setLyricBarFocusDraft('');
                        }}
                        className={`min-h-[30px] rounded-lg px-2.5 text-[10.5px] font-semibold ring-1 ring-inset transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-rose-500/24 text-rose-100 ring-rose-400/45'
                            : 'bg-white/[0.04] text-slate-300 ring-white/[0.08] hover:bg-white/[0.08]'
                        }`}
                      >
                        {preset.shortLabel}
                      </button>
                    );
                  })}
                </div>

                {draftFourBarBlocks.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <div className="text-[10px] text-slate-400">
                      Hoặc chạm trực tiếp 1 cụm 4 bar tự tách từ Full Lyrics:
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {draftFourBarBlocks.slice(0, 8).map((blk) => {
                        const selected =
                          activeDraftFourBarText === blk.text;
                        return (
                          <button
                            key={blk.index}
                            type="button"
                            onClick={() => {
                              setLyricBarPresetDraft(blk.presetId);
                              setLyricBarFocusDraft(blk.text);
                            }}
                            className={`rounded-lg px-2 py-1 text-[10px] font-semibold ring-1 ring-inset transition-colors ${
                              selected
                                ? 'bg-sky-500/22 text-sky-100 ring-sky-400/40'
                                : 'bg-white/[0.04] text-slate-300 ring-white/[0.08] hover:bg-white/[0.08]'
                            }`}
                          >
                            {blk.label} ({blk.lines.length} dòng)
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {activeDraftFourBarText && (
                  <div className="rounded-lg bg-rose-500/[0.08] p-2.5 text-[11px] leading-relaxed text-rose-100/95 ring-1 ring-inset ring-rose-400/25">
                    <div className="mb-1 text-[10px] font-bold uppercase tracking-wide text-rose-300">
                      Đoạn 4 bar đang phát thử
                    </div>
                    <pre className="whitespace-pre-wrap font-sans">
                      {activeDraftFourBarText}
                    </pre>
                  </div>
                )}
              </div>
            </div>

            {/* Dedicated Small Cover Avatar Section */}
            <div className="rounded-xl border border-white/[0.08] bg-[#0a1120] p-3 space-y-2.5">
              <div className="flex items-center gap-3">
                <div className="relative shrink-0">
                  <MusicCoverAvatar
                    src={coverAvatarDraft}
                    title={titleDraft || 'Bìa nhạc'}
                    size="lg"
                  />
                  {coverAvatarDraft && (
                    <button
                      type="button"
                      onClick={() => setCoverAvatarDraft(undefined)}
                      aria-label="Gỡ ảnh bìa nháp"
                      title="Gỡ ảnh bìa nháp"
                      className="absolute -top-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-slate-950/90 text-rose-200 ring-1 ring-rose-400/50 hover:bg-rose-600 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="text-xs font-semibold text-slate-100">
                    Ảnh bìa nhỏ (Avatar riêng của bài nhạc)
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Tự động nén gọn dạng avatar và lưu tách biệt trong Danh sách nhạc của Main — không bị xóa khi dọn ảnh cũ của màn Truyện.
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      disabled={uploadingCoverFile}
                      onClick={() => uploadCoverInputRef.current?.click()}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-white/[0.07] px-2.5 text-[11px] font-semibold text-slate-100 ring-1 ring-inset ring-white/[0.1] hover:bg-white/[0.12] disabled:opacity-50 whitespace-nowrap"
                    >
                      {uploadingCoverFile ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <ImagePlus className="h-3.5 w-3.5 text-sky-300" />
                      )}
                      <span>Chọn ảnh từ máy</span>
                    </button>

                    <button
                      type="button"
                      disabled={generatingCover}
                      onClick={() => void handleGenerateDraftCover()}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-fuchsia-500/20 px-2.5 text-[11px] font-semibold text-fuchsia-100 ring-1 ring-inset ring-fuchsia-400/35 hover:bg-fuchsia-500/30 disabled:opacity-50 whitespace-nowrap"
                    >
                      {generatingCover ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {canGenImages
                          ? 'AI viết prompt & tạo bìa'
                          : 'AI viết prompt ảnh bìa'}
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {coverPromptDraft && (
                <div className="rounded-lg bg-white/[0.03] px-2.5 py-2 text-[11px] text-slate-300 ring-1 ring-white/[0.06]">
                  <span className="font-semibold text-fuchsia-200">
                    Prompt ảnh bìa AI:{' '}
                  </span>
                  <span>{coverPromptDraft}</span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => void handleUploadMusicRelease()}
              disabled={submittingRelease || !titleDraft.trim()}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-4 text-xs font-bold text-white shadow-lg shadow-rose-950/40 transition-all hover:brightness-110 disabled:opacity-45"
            >
              {submittingRelease ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              <span>
                {submittingRelease
                  ? 'Đang đăng tải & tạo làn sóng bình luận fan...'
                  : 'Đăng tải nhạc & Mở bình luận fan thời gian thực'}
              </span>
            </button>
          </div>
        )}

        {/* SUB-TAB 3: MAIN'S MUSIC LIST + REAL-TIME FAN COMMENTS */}
        {subTab === 'my_music' && (
          <div className="space-y-3">
            {musicReleases.length === 0 ? (
              <div className="rounded-2xl border border-white/[0.08] bg-[#101829] p-5 text-center">
                <Music2 className="mx-auto h-7 w-7 text-rose-400" />
                <p className="mt-2 text-xs font-semibold text-slate-100">
                  Danh sách nhạc của {mc.name} đang trống
                </p>
                <p className="mt-1 text-[11.5px] text-slate-400">
                  Upload single, demo hoặc MV đầu tiên để theo dõi lượt view, ảnh bìa riêng và phản ứng fan MXH idol.
                </p>
                <button
                  type="button"
                  onClick={() => setSubTab('upload')}
                  className="mt-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-rose-500/25 px-4 text-xs font-semibold text-rose-50 ring-1 ring-inset ring-rose-400/40 hover:bg-rose-500/35"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload bài nhạc đầu tiên</span>
                </button>
              </div>
            ) : (
              <>
                {/* Main's Music Catalog List (each item stores its own protected small cover avatar) */}
                <div className="space-y-2 rounded-2xl border border-white/[0.08] bg-[#101829] p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-100 tabular-nums">
                      Danh sách nhạc của {mc.name} ({musicReleases.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setSubTab('upload')}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-rose-500/18 px-2.5 text-[11px] font-semibold text-rose-100 ring-1 ring-inset ring-rose-400/30 hover:bg-rose-500/28 whitespace-nowrap"
                    >
                      <Upload className="h-3 w-3" />
                      <span>Upload thêm</span>
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    {musicReleases.map((rel) => {
                      const isSelected = selectedRelease?.id === rel.id;
                      return (
                        <div
                          key={rel.id}
                          onClick={() => setSelectedReleaseId(rel.id)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedReleaseId(rel.id);
                            }
                          }}
                          className={`flex cursor-pointer items-center gap-2.5 rounded-xl p-2 transition-colors ${
                            isSelected
                              ? 'bg-rose-500/16 ring-1 ring-inset ring-rose-400/40'
                              : 'bg-[#0a1120] ring-1 ring-inset ring-white/[0.06] hover:bg-[#111c33]'
                          }`}
                        >
                          <MusicCoverAvatar
                            src={rel.coverAvatarData}
                            title={rel.title}
                            size="sm"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span className="truncate text-xs font-bold text-slate-50">
                                {rel.title}
                              </span>
                              {rel.trendingRank && (
                                <span className="shrink-0 text-[10.5px] font-bold text-rose-300 tabular-nums">
                                  #{rel.trendingRank}
                                </span>
                              )}
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[10.5px] text-slate-400 tabular-nums">
                              <span>{RELEASE_TYPE_LABELS[rel.releaseType]}</span>
                              <span aria-hidden="true">·</span>
                              <span>{rel.genre}</span>
                              <span aria-hidden="true">·</span>
                              <span>{formatCompactMediaCount(rel.viewsCount)} view</span>
                              <span aria-hidden="true">·</span>
                              <span>{rel.comments.length} bình luận</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Selected Track Detail + Cover Avatar Controls + Real-Time Idol Fan Comments */}
                {selectedRelease && (
                  <div className="space-y-3 rounded-2xl border border-white/[0.08] bg-[#101829] p-3.5">
                    <div className="flex items-start gap-3">
                      <MusicCoverAvatar
                        src={selectedRelease.coverAvatarData}
                        title={selectedRelease.title}
                        size="lg"
                      />
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-x-1.5 text-[11px] text-slate-400">
                          <span className="font-semibold text-rose-300">
                            {RELEASE_TYPE_LABELS[selectedRelease.releaseType]}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{selectedRelease.genre}</span>
                          {selectedRelease.storyTimeLabel && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{selectedRelease.storyTimeLabel}</span>
                            </>
                          )}
                        </div>
                        <h4 className="text-sm font-bold text-white">
                          {selectedRelease.title}
                        </h4>
                        <div className="text-[11.5px] text-slate-300">
                          {selectedRelease.artistName}{' '}
                          <span className="text-slate-400">
                            {selectedRelease.artistHandle}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5 text-[11px] text-slate-300 tabular-nums">
                          <span className="inline-flex items-center gap-1">
                            <Eye className="h-3.5 w-3.5 text-slate-400" />
                            {formatCompactMediaCount(selectedRelease.viewsCount)}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Heart className="h-3.5 w-3.5 text-rose-400" />
                            {formatCompactMediaCount(selectedRelease.likesCount)}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MessageSquare className="h-3.5 w-3.5 text-sky-400" />
                            {selectedRelease.comments.length} bình luận
                          </span>
                        </div>
                      </div>
                    </div>

                    {selectedRelease.description && (
                      <p className="rounded-xl bg-[#0a1120] p-2.5 text-xs leading-relaxed text-slate-300 ring-1 ring-white/[0.06]">
                        {selectedRelease.description}
                      </p>
                    )}

                    {/* Mixtape / Album / EP Multi-Track Viewer OR Single Track Lyrics & 4-Bar Viewer */}
                    {selectedRelease.tracks && selectedRelease.tracks.length > 0 ? (
                      <div className="space-y-2.5 rounded-xl border border-indigo-400/25 bg-[#0a1120] p-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex flex-wrap items-center gap-1.5 text-[11.5px] font-bold text-indigo-200">
                            <FileText className="h-3.5 w-3.5" />
                            <span>
                              Tracklist {getMusicReleaseProjectLabel(selectedRelease.releaseType)} ({selectedRelease.tracks.length} ca khúc tách riêng)
                            </span>
                            {selectedRelease.albumChartCurrentRank && (
                              <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[9.5px] font-bold text-amber-200 ring-1 ring-inset ring-amber-400/30">
                                BXH Album #{selectedRelease.albumChartCurrentRank}
                              </span>
                            )}
                            {selectedRelease.spotifyAlbumRank && (
                              <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9.5px] font-bold text-emerald-200 ring-1 ring-inset ring-emerald-400/30">
                                Spotify Albums #{selectedRelease.spotifyAlbumRank}
                              </span>
                            )}
                          </span>
                          {activeEpTrack?.lyrics && (
                            <button
                              type="button"
                              onClick={() =>
                                setShowFullLyricsDetail((v) => !v)
                              }
                              className="text-[10.5px] font-semibold text-sky-300 hover:text-sky-200"
                            >
                              {showFullLyricsDetail
                                ? 'Thu gọn Full Lyrics'
                                : 'Xem Full Lyrics'}
                            </button>
                          )}
                        </div>

                        {/* Clickable Track Selector Pills with per-track stats */}
                        <div className="flex flex-wrap gap-1.5">
                          {selectedRelease.tracks.map((tr) => {
                            const isCur = activeEpTrack?.id === tr.id;
                            const trBestRank =
                              tr.billboardCurrentRank
                                ? `BB #${tr.billboardCurrentRank}`
                                : tr.spotifyGlobalRank
                                  ? `SP #${tr.spotifyGlobalRank}`
                                  : tr.spotifyRegionalRank
                                    ? `Top #${tr.spotifyRegionalRank}`
                                    : '';
                            return (
                              <button
                                key={tr.id}
                                type="button"
                                onClick={() => setSelectedEpTrackId(tr.id)}
                                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[10.5px] font-semibold ring-1 ring-inset transition-colors ${
                                  isCur
                                    ? 'bg-indigo-500/28 text-indigo-100 ring-indigo-400/45'
                                    : 'bg-white/[0.04] text-slate-300 ring-white/[0.08] hover:bg-white/[0.08]'
                                }`}
                              >
                                <span className="text-indigo-300 tabular-nums">
                                  #{String(tr.trackNumber).padStart(2, '0')}
                                </span>
                                <span className="max-w-[140px] truncate">
                                  {tr.title}
                                </span>
                                {trBestRank && (
                                  <span className="rounded bg-sky-500/20 px-1 py-0.5 text-[9px] font-bold text-sky-200 tabular-nums">
                                    {trBestRank}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {activeEpTrack && (
                          <div className="space-y-2 rounded-lg border border-white/[0.06] bg-[#070c17] p-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-1.5">
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-white">
                                  #{String(activeEpTrack.trackNumber).padStart(2, '0')}{' '}
                                  {activeEpTrack.title}
                                  {activeEpTrack.featuredArtist && (
                                    <span className="ml-1.5 font-normal text-fuchsia-300">
                                      (feat. {activeEpTrack.featuredArtist})
                                    </span>
                                  )}
                                </div>
                                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-slate-300 tabular-nums">
                                  {typeof activeEpTrack.spotifyStreams === 'number' &&
                                    activeEpTrack.spotifyStreams > 0 && (
                                      <span className="text-emerald-300">
                                        {formatCompactMediaCount(activeEpTrack.spotifyStreams)} stream
                                        {activeEpTrack.spotifyDailyStreams
                                          ? ` (${formatCompactMediaCount(activeEpTrack.spotifyDailyStreams)}/ngày)`
                                          : ''}
                                      </span>
                                    )}
                                  {typeof activeEpTrack.viewsCount === 'number' &&
                                    activeEpTrack.viewsCount > 0 && (
                                      <span className="text-rose-300">
                                        {formatCompactMediaCount(activeEpTrack.viewsCount)} view
                                      </span>
                                    )}
                                  {activeEpTrack.billboardCurrentRank && (
                                    <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[9.5px] font-bold text-sky-200">
                                      Billboard #{activeEpTrack.billboardCurrentRank}
                                    </span>
                                  )}
                                  {activeEpTrack.spotifyGlobalRank && (
                                    <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9.5px] font-bold text-emerald-200">
                                      Spotify Global #{activeEpTrack.spotifyGlobalRank}
                                    </span>
                                  )}
                                  {activeEpTrack.melonCurrentRank && (
                                    <span className="rounded bg-fuchsia-500/20 px-1.5 py-0.5 text-[9.5px] font-bold text-fuchsia-200">
                                      Khu vực #{activeEpTrack.melonCurrentRank}
                                    </span>
                                  )}
                                </div>
                                {activeEpTrack.description && (
                                  <p className="mt-0.5 text-[10.5px] leading-relaxed text-slate-400">
                                    {activeEpTrack.description}
                                  </p>
                                )}
                              </div>
                              <span className="shrink-0 rounded bg-indigo-500/18 px-1.5 py-0.5 text-[9.5px] font-semibold text-indigo-200">
                                {SHOWBIZ_LYRIC_BAR_PRESETS.find(
                                  (p) => p.id === activeEpTrack.lyricBarPresetId,
                                )?.shortLabel || 'Hook (4 Bar)'}
                              </span>
                            </div>

                            {activeEpTrackFourBarBlocks.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {activeEpTrackFourBarBlocks
                                  .slice(0, 8)
                                  .map((blk) => {
                                    const activeFocus =
                                      (activeEpTrack.lyricBarFocusText || '').trim() ||
                                      resolveActiveFourBarFocus(
                                        activeEpTrack.lyrics,
                                        activeEpTrack.lyricBarPresetId,
                                      );
                                    const isCurrent = activeFocus === blk.text;
                                    return (
                                      <button
                                        key={blk.index}
                                        type="button"
                                        onClick={() => {
                                          onUpdatePhone((prev) => ({
                                            ...prev,
                                            musicReleases: (
                                              prev.musicReleases || []
                                            ).map((r) =>
                                              r.id === selectedRelease.id
                                                ? {
                                                    ...r,
                                                    tracks: (r.tracks || []).map(
                                                      (t) =>
                                                        t.id === activeEpTrack.id
                                                          ? {
                                                              ...t,
                                                              lyricBarPresetId:
                                                                blk.presetId,
                                                              lyricBarFocusText:
                                                                blk.text,
                                                            }
                                                          : t,
                                                    ),
                                                  }
                                                : r,
                                            ),
                                          }));
                                        }}
                                        className={`rounded-lg px-2 py-1 text-[10px] font-semibold ring-1 ring-inset transition-colors ${
                                          isCurrent
                                            ? 'bg-rose-500/24 text-rose-100 ring-rose-400/45'
                                            : 'bg-white/[0.04] text-slate-300 ring-white/[0.08] hover:bg-white/[0.08]'
                                        }`}
                                      >
                                        {blk.label}
                                      </button>
                                    );
                                  })}
                              </div>
                            )}

                            {((activeEpTrack.lyricBarFocusText || '').trim() ||
                              resolveActiveFourBarFocus(
                                activeEpTrack.lyrics,
                                activeEpTrack.lyricBarPresetId,
                              )) && (
                              <div className="rounded-lg bg-rose-500/[0.08] p-2.5 text-[11px] leading-relaxed text-rose-100 ring-1 ring-inset ring-rose-400/25">
                                <pre className="whitespace-pre-wrap font-sans">
                                  {(activeEpTrack.lyricBarFocusText || '').trim() ||
                                    resolveActiveFourBarFocus(
                                      activeEpTrack.lyrics,
                                      activeEpTrack.lyricBarPresetId,
                                    )}
                                </pre>
                              </div>
                            )}

                            {showFullLyricsDetail && activeEpTrack.lyrics && (
                              <pre className="max-h-56 overflow-y-auto whitespace-pre-wrap rounded-lg bg-[#050911] p-2.5 font-sans text-[11px] leading-relaxed text-slate-300 ring-1 ring-white/[0.06]">
                                {activeEpTrack.lyrics}
                              </pre>
                            )}
                          </div>
                        )}
                      </div>
                    ) : (
                      (selectedRelease.lyrics ||
                        selectedRelease.lyricBarFocusText) && (
                        <div className="space-y-2 rounded-xl border border-white/[0.08] bg-[#0a1120] p-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-rose-200">
                              <FileText className="h-3.5 w-3.5" />
                              <span>
                                Lời bài hát &amp; 4 Bar nghe thử (
                                {SHOWBIZ_LYRIC_BAR_PRESETS.find(
                                  (p) => p.id === selectedRelease.lyricBarPresetId,
                                )?.shortLabel || 'Hook'}
                                )
                              </span>
                            </span>
                            {selectedRelease.lyrics && (
                              <button
                                type="button"
                                onClick={() =>
                                  setShowFullLyricsDetail((v) => !v)
                                }
                                className="text-[10.5px] font-semibold text-sky-300 hover:text-sky-200"
                              >
                                {showFullLyricsDetail
                                  ? 'Thu gọn Full Lyrics'
                                  : 'Xem Full Lyrics'}
                              </button>
                            )}
                          </div>

                          {selectedTrackFourBarBlocks.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {selectedTrackFourBarBlocks
                                .slice(0, 8)
                                .map((blk) => {
                                  const activeFocus =
                                    (selectedRelease.lyricBarFocusText || '').trim() ||
                                    resolveActiveFourBarFocus(
                                      selectedRelease.lyrics,
                                      selectedRelease.lyricBarPresetId,
                                    );
                                  const isCurrent = activeFocus === blk.text;
                                  return (
                                    <button
                                      key={blk.index}
                                      type="button"
                                      onClick={() => {
                                        onUpdatePhone((prev) => ({
                                          ...prev,
                                          musicReleases: (
                                            prev.musicReleases || []
                                          ).map((r) =>
                                            r.id === selectedRelease.id
                                              ? {
                                                  ...r,
                                                  lyricBarPresetId: blk.presetId,
                                                  lyricBarFocusText: blk.text,
                                                }
                                              : r,
                                          ),
                                        }));
                                      }}
                                      className={`rounded-lg px-2 py-1 text-[10px] font-semibold ring-1 ring-inset transition-colors ${
                                        isCurrent
                                          ? 'bg-rose-500/24 text-rose-100 ring-rose-400/45'
                                          : 'bg-white/[0.04] text-slate-300 ring-white/[0.08] hover:bg-white/[0.08]'
                                      }`}
                                    >
                                      {blk.label}
                                    </button>
                                  );
                                })}
                            </div>
                          )}

                          {((selectedRelease.lyricBarFocusText || '').trim() ||
                            resolveActiveFourBarFocus(
                              selectedRelease.lyrics,
                              selectedRelease.lyricBarPresetId,
                            )) && (
                            <div className="rounded-lg bg-rose-500/[0.08] p-2.5 text-[11px] leading-relaxed text-rose-100 ring-1 ring-inset ring-rose-400/25">
                              <pre className="whitespace-pre-wrap font-sans">
                                {(selectedRelease.lyricBarFocusText || '').trim() ||
                                  resolveActiveFourBarFocus(
                                    selectedRelease.lyrics,
                                    selectedRelease.lyricBarPresetId,
                                  )}
                              </pre>
                            </div>
                          )}

                          {showFullLyricsDetail && selectedRelease.lyrics && (
                            <pre className="max-h-56 overflow-y-auto whitespace-pre-wrap rounded-lg bg-[#070c17] p-2.5 font-sans text-[11px] leading-relaxed text-slate-300 ring-1 ring-white/[0.06]">
                              {selectedRelease.lyrics}
                            </pre>
                          )}
                        </div>
                      )
                    )}

                    {selectedRelease.fanBuzzSummary && (
                      <p className="text-[11.5px] text-amber-200/95">
                        Dư luận hiện tại: {selectedRelease.fanBuzzSummary}
                      </p>
                    )}

                    {/* Action Toolbar: Cover controls + Refresh Fan Comments + Bridge to Story */}
                    <div className="flex flex-wrap items-center gap-1.5 border-y border-white/[0.06] py-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          void handleRefreshTrackFanComments(selectedRelease)
                        }
                        disabled={refreshingReleaseId === selectedRelease.id}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-rose-500/20 px-3 text-[11.5px] font-semibold text-rose-100 ring-1 ring-inset ring-rose-400/35 hover:bg-rose-500/30 disabled:opacity-50 whitespace-nowrap"
                      >
                        {refreshingReleaseId === selectedRelease.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <RefreshCw className="h-3.5 w-3.5" />
                        )}
                        <span>Làm mới tương tác fan</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleBridgeReleaseToMainStory(
                            selectedRelease,
                            'release',
                          )
                        }
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-sky-500/22 px-3 text-[11.5px] font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/40 hover:bg-sky-500/32 whitespace-nowrap"
                      >
                        <BookOpenCheck className="h-3.5 w-3.5" />
                        <span>Đưa bài hát vào truyện</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleBridgeReleaseToMainStory(
                            selectedRelease,
                            'comments',
                          )
                        }
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-indigo-500/20 px-3 text-[11.5px] font-semibold text-indigo-100 ring-1 ring-inset ring-indigo-400/35 hover:bg-indigo-500/30 whitespace-nowrap"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        <span>Đưa bình luận fan vào truyện</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          pendingTrackCoverIdRef.current = selectedRelease.id;
                          trackCoverInputRef.current?.click();
                        }}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-white/[0.06] px-2.5 text-[11px] font-medium text-slate-200 ring-1 ring-inset ring-white/[0.08] hover:bg-white/[0.11] whitespace-nowrap"
                      >
                        <ImagePlus className="h-3.5 w-3.5 text-sky-300" />
                        <span>Đổi bìa</span>
                      </button>

                      <button
                        type="button"
                        disabled={generatingTrackCoverId === selectedRelease.id}
                        onClick={() =>
                          void handleGenerateTrackCoverWithAi(selectedRelease)
                        }
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-white/[0.06] px-2.5 text-[11px] font-medium text-fuchsia-200 ring-1 ring-inset ring-white/[0.08] hover:bg-white/[0.11] disabled:opacity-50 whitespace-nowrap"
                      >
                        {generatingTrackCoverId === selectedRelease.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Sparkles className="h-3.5 w-3.5" />
                        )}
                        <span>AI tạo bìa</span>
                      </button>

                      {selectedRelease.coverAvatarData && (
                        <button
                          type="button"
                          onClick={() =>
                            handleRemoveTrackCoverExplicit(selectedRelease.id)
                          }
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-white/[0.04] px-2.5 text-[11px] font-medium text-slate-300 ring-1 ring-inset ring-white/[0.08] hover:bg-rose-500/18 hover:text-rose-200 whitespace-nowrap"
                        >
                          <X className="h-3.5 w-3.5" />
                          <span>Gỡ ảnh bìa</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          handleDeleteTrackExplicit(selectedRelease)
                        }
                        className="ml-auto inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-rose-500/12 px-2.5 text-[11px] font-medium text-rose-200 ring-1 ring-inset ring-rose-400/25 hover:bg-rose-500/22 whitespace-nowrap"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Xóa bài</span>
                      </button>
                    </div>

                    {/* Fan Comments Filter Controls */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11.5px] font-bold text-slate-100">
                          Bình luận khán giả ({(selectedRelease.comments || []).length})
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleRefreshTrackFanComments(selectedRelease)}
                          disabled={refreshingReleaseId === selectedRelease.id}
                          title="Làm mới bình luận bài nhạc (giữ nguyên bình luận của bạn)"
                          className="inline-flex min-h-[30px] shrink-0 items-center gap-1 rounded-lg bg-white/[0.06] px-2.5 text-[10.5px] font-semibold text-slate-100 ring-1 ring-inset ring-white/[0.1] transition-colors hover:bg-white/[0.12] disabled:opacity-50"
                        >
                          {refreshingReleaseId === selectedRelease.id ? (
                            <Loader2 className="h-3 w-3 animate-spin text-rose-300" />
                          ) : (
                            <RefreshCw className="h-3 w-3 text-rose-300" />
                          )}
                          <span>Reload bình luận</span>
                        </button>
                      </div>
                      <div className="no-scrollbar flex items-center gap-1 overflow-x-auto pb-0.5">
                        {(
                          [
                            { id: 'all', label: 'Tất cả bình luận' },
                            { id: 'fan', label: 'Fan / Đu idol' },
                            { id: 'netizen', label: 'Cộng đồng mạng' },
                            { id: 'hater', label: 'Anti / Tranh cãi' },
                            { id: 'critic', label: 'Chuyên môn' },
                          ] as const
                        ).map((f) => (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => setToneFilter(f.id)}
                            className={`min-h-[32px] shrink-0 rounded-lg px-2.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                              toneFilter === f.id
                                ? 'bg-white/[0.14] text-white'
                                : 'bg-white/[0.04] text-slate-400 hover:bg-white/[0.08] hover:text-slate-200'
                            }`}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>

                      {/* Real-time Comment Stream */}
                      <div className="space-y-2">
                        {filteredComments.length === 0 ? (
                          <p className="py-3 text-center text-xs text-slate-400">
                            Chưa có bình luận nào ở nhóm này. Bấm "Làm mới tương tác fan" để xem thêm phản ứng mới.
                          </p>
                        ) : (
                          filteredComments.map((cm) => (
                            <div
                              key={cm.id}
                              className="rounded-xl bg-[#0a1120] p-2.5 ring-1 ring-white/[0.06]"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center gap-x-1.5 text-[11px]">
                                    <span
                                      className={`font-bold ${
                                        cm.isMc ? 'text-sky-300' : 'text-slate-100'
                                      }`}
                                    >
                                      {cm.authorName}
                                    </span>
                                    <span className="text-slate-500">
                                      {cm.authorHandle}
                                    </span>
                                    <span aria-hidden="true" className="text-slate-600">
                                      ·
                                    </span>
                                    <span
                                      className={`font-medium ${getToneTextColor(cm.tone)}`}
                                    >
                                      {getToneLabel(cm.tone, cm.badgeLabel)}
                                    </span>
                                    {cm.storyTimeLabel && (
                                      <>
                                        <span aria-hidden="true" className="text-slate-600">
                                          ·
                                        </span>
                                        <span className="text-slate-500">
                                          {cm.storyTimeLabel}
                                        </span>
                                      </>
                                    )}
                                  </div>
                                  <p className="mt-1 text-xs leading-relaxed text-slate-200">
                                    {cm.text}
                                  </p>
                                </div>

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleToggleLikeComment(
                                      selectedRelease.id,
                                      cm.id,
                                    )
                                  }
                                  aria-label="Thả tim bình luận"
                                  className={`inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-lg px-2 text-[11px] font-semibold tabular-nums transition-colors ${
                                    cm.likedByMc
                                      ? 'bg-rose-500/20 text-rose-200'
                                      : 'text-slate-400 hover:bg-white/[0.06] hover:text-rose-200'
                                  }`}
                                >
                                  <Heart
                                    className={`h-3.5 w-3.5 ${
                                      cm.likedByMc ? 'fill-current' : ''
                                    }`}
                                  />
                                  <span>{formatCompactMediaCount(cm.likes)}</span>
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>

                      {/* Inline Reply from Main */}
                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="text"
                          value={replyDrafts[selectedRelease.id] || ''}
                          onChange={(e) =>
                            setReplyDrafts((prev) => ({
                              ...prev,
                              [selectedRelease.id]: e.target.value,
                            }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleSubmitMcReply(selectedRelease);
                            }
                          }}
                          placeholder={`Trả lời fan với tư cách ${selectedRelease.artistName}...`}
                          className="min-h-[40px] min-w-0 flex-1 rounded-xl bg-[#090f1d] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none focus:ring-rose-400/50"
                        />
                        <button
                          type="button"
                          onClick={() => handleSubmitMcReply(selectedRelease)}
                          disabled={!(replyDrafts[selectedRelease.id] || '').trim()}
                          className="inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-xl bg-white/[0.08] px-3 text-xs font-semibold text-slate-100 ring-1 ring-inset ring-white/[0.1] hover:bg-white/[0.14] disabled:opacity-40 whitespace-nowrap"
                        >
                          <Send className="h-3.5 w-3.5" />
                          <span>Gửi</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* SUB-TAB: YOUTUBE STREAMER / CREATOR MUSIC REACTION */}
        {subTab === 'reaction' && (
          <div className="space-y-2.5">
            {/* Header + Action bar */}
            <div className="rounded-2xl border border-fuchsia-400/20 bg-gradient-to-br from-[#1b122b] via-[#101829] to-[#0f172a] p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-fuchsia-300 shrink-0" />
                    <h4 className="truncate text-xs font-extrabold text-white">
                      Streamer & Creator Reaction Âm nhạc
                    </h4>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-300">
                    Phản ứng thật theo thể loại · phân tích beat, flow/vocal & sân khấu · tự đồng bộ mạch truyện.
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setInvitePickerOpen((v) => !v)}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-fuchsia-500/22 px-2.5 text-[11px] font-semibold text-fuchsia-100 ring-1 ring-inset ring-fuchsia-400/35 hover:bg-fuchsia-500/32 whitespace-nowrap"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>Tạo Reaction</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleRefreshReactions}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-white/[0.08] px-2.5 text-[11px] font-semibold text-slate-100 ring-1 ring-inset ring-white/[0.1] hover:bg-white/[0.14] whitespace-nowrap"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Quét mới</span>
                  </button>
                </div>
              </div>

              {/* Invite Streamer React Picker */}
              {invitePickerOpen && (
                <div className="mt-2.5 space-y-2 rounded-xl border border-fuchsia-400/25 bg-[#090f1d] p-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-fuchsia-200">
                      Chọn sản phẩm để Streamer lên sóng React ngay:
                    </span>
                    <button
                      type="button"
                      onClick={() => setInvitePickerOpen(false)}
                      className="text-slate-400 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {musicReleases.slice(0, 6).map((rel) => (
                      <button
                        key={rel.id}
                        type="button"
                        onClick={() =>
                          handleInviteStreamerReaction({
                            trackTitle: rel.title,
                            artistName: rel.artistName || mc.name || 'Wavy',
                            genre: rel.genre || 'Hip-Hop / R&B',
                            releaseId: rel.id,
                            releaseType: rel.releaseType,
                            isMcTarget: true,
                            isMultiTrack: (rel.tracks?.length || 0) > 1,
                          })
                        }
                        className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-rose-500/18 px-2.5 text-[11px] font-semibold text-rose-100 ring-1 ring-rose-400/30 hover:bg-rose-500/28"
                      >
                        <Music2 className="h-3 w-3 shrink-0" />
                        <span className="truncate max-w-[160px]">{rel.title}</span>
                      </button>
                    ))}
                    {(phone.economy?.billboardDaily || []).slice(0, 4).map((entry) => (
                      <button
                        key={`bb_rx_${entry.id}`}
                        type="button"
                        onClick={() =>
                          handleInviteStreamerReaction({
                            trackTitle: entry.title,
                            artistName: entry.artist,
                            genre: 'Pop / Hip-Hop',
                            isMcTarget: false,
                          })
                        }
                        className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-white/[0.06] px-2.5 text-[11px] font-medium text-slate-200 ring-1 ring-white/[0.08] hover:bg-white/[0.12]"
                      >
                        <TrendingUp className="h-3 w-3 text-amber-300 shrink-0" />
                        <span className="truncate max-w-[160px]">
                          #{entry.rank} {entry.title}
                        </span>
                      </button>
                    ))}
                    {musicReleases.length === 0 &&
                      (phone.economy?.billboardDaily || []).length === 0 && (
                        <span className="text-[11px] text-slate-400">
                          Bấm "Quét mới" để hệ thống tự động lấy các bài top đầu BXH toàn cầu.
                        </span>
                      )}
                  </div>
                </div>
              )}

              {/* Filter Chips */}
              <div className="mobile-h-tabs mt-2.5 gap-1.5">
                {(
                  [
                    { id: 'all', label: 'Tất cả' },
                    { id: 'mc_only', label: `Nhạc ${mc.name}` },
                    { id: 'streamer', label: 'Streamer' },
                    { id: 'hiphop_head', label: 'Hip-Hop Head' },
                    { id: 'producer_react', label: 'Producer' },
                    { id: 'vocal_coach', label: 'Vocal Coach' },
                    { id: 'kpop_reactor', label: 'K-Pop Reactor' },
                  ] as Array<{ id: ReactionStyleFilter; label: string }>
                ).map((chip) => {
                  const active = reactionStyleFilter === chip.id;
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => setReactionStyleFilter(chip.id)}
                      className={`inline-flex min-h-[30px] shrink-0 items-center rounded-lg px-2.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-fuchsia-500/28 text-white ring-1 ring-fuchsia-400/45'
                          : 'bg-[#090f1d] text-slate-400 ring-1 ring-white/[0.06] hover:text-slate-200'
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Reaction Cards */}
            {filteredReactionVideos.length === 0 ? (
              <div className="rounded-2xl border border-white/[0.07] bg-[#101829] p-5 text-center">
                <p className="text-xs text-slate-300">
                  Chưa có video Reaction nào khớp bộ lọc này.
                </p>
                <button
                  type="button"
                  onClick={handleRefreshReactions}
                  className="mt-2 inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-fuchsia-500/22 px-3 text-xs font-semibold text-fuchsia-100 ring-1 ring-fuchsia-400/35 hover:bg-fuchsia-500/32"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Quét Reaction mới ngay</span>
                </button>
              </div>
            ) : (
              filteredReactionVideos.map((vid) => {
                const isExpanded = expandedReactionId === vid.id;
                const showComments = Boolean(expandedReactionComments[vid.id]);
                const styleLabel: Record<ShowbizReactionCreatorStyle, string> = {
                  streamer: 'Streamer',
                  hiphop_head: 'Hip-Hop Reactor',
                  producer_react: 'Producer Breakdown',
                  vocal_coach: 'Vocal Coach',
                  kpop_reactor: 'K-Pop / MV Reactor',
                };
                return (
                  <div
                    key={vid.id}
                    className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#101829]"
                  >
                    {/* Gradient Thumbnail Banner */}
                    <div
                      className={`relative bg-gradient-to-br ${
                        vid.accentGradient || 'from-fuchsia-700/80 via-rose-800/75 to-slate-950'
                      } px-3.5 py-3`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-md bg-black/55 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-sm">
                            {styleLabel[vid.creatorStyle]}
                          </span>
                          <span className="rounded-md bg-black/45 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                            {vid.genre}
                          </span>
                          {vid.isMcTarget && (
                            <span className="rounded-md bg-rose-500/80 px-2 py-0.5 text-[10px] font-bold text-white">
                              Nhạc của {mc.name}
                            </span>
                          )}
                          {vid.syncedFromStoryTurnId && (
                            <span className="rounded-md bg-emerald-500/80 px-2 py-0.5 text-[10px] font-bold text-white">
                              Đồng bộ truyện
                            </span>
                          )}
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <span className="rounded-md bg-black/65 px-2 py-0.5 text-[10.5px] font-extrabold text-amber-300 tabular-nums">
                            ★ {vid.scoreOutOf10.toFixed(1)}/10
                          </span>
                          <span className="rounded-md bg-black/65 px-1.5 py-0.5 text-[10px] font-semibold text-slate-200 tabular-nums">
                            {vid.durationLabel}
                          </span>
                        </div>
                      </div>

                      <h4 className="mt-2 text-[13px] font-extrabold leading-snug text-white drop-shadow-sm">
                        {vid.title}
                      </h4>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-white/85">
                        <span className="inline-flex items-center gap-1 font-bold">
                          <BadgeCheck className="h-3.5 w-3.5 text-sky-300" />
                          {vid.channelName}
                        </span>
                        <span className="text-white/65">{vid.channelHandle}</span>
                        <span className="text-white/65">· {vid.subscribersLabel}</span>
                        <span className="text-white/75 tabular-nums">
                          · {formatCompactMediaCount(vid.viewsCount)} lượt xem
                        </span>
                        <span className="text-white/65">· {vid.storyDateLabel}</span>
                      </div>
                    </div>

                    {/* Body */}
                    <div className="space-y-2.5 p-3">
                      {/* Streamer Quote */}
                      <div className="rounded-xl bg-[#090f1d] px-3 py-2 text-xs italic leading-relaxed text-slate-200 ring-1 ring-inset ring-white/[0.06]">
                        “{vid.streamerQuote}”
                      </div>

                      {/* Target Song Pill + Expand Breakdown toggle */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-[11px] text-slate-300">
                          React bài:{' '}
                          <strong className="text-white">“{vid.targetTrackTitle}”</strong>{' '}
                          <span className="text-slate-400">— {vid.targetArtistName}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedReactionId(isExpanded ? '' : vid.id)
                          }
                          className="inline-flex min-h-[30px] items-center gap-1 rounded-lg bg-white/[0.06] px-2.5 text-[11px] font-semibold text-sky-200 hover:bg-white/[0.12]"
                        >
                          <span>{isExpanded ? 'Thu gọn phân tích' : 'Xem phân tích & mốc cảm xúc'}</span>
                          {isExpanded ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>

                      {/* Expandable Breakdown + Timestamp Highlights */}
                      {isExpanded && (
                        <div className="space-y-2 rounded-xl border border-white/[0.07] bg-[#090f1d] p-2.5">
                          {vid.emotionHighlights.length > 0 && (
                            <div className="space-y-1">
                              <div className="text-[10.5px] font-bold uppercase tracking-wide text-fuchsia-300">
                                Khoảnh khắc phản ứng nổi bật
                              </div>
                              {vid.emotionHighlights.map((hl, i) => (
                                <div
                                  key={`${vid.id}_hl_${i}`}
                                  className="text-[11.5px] leading-relaxed text-slate-200"
                                >
                                  • {hl}
                                </div>
                              ))}
                            </div>
                          )}
                          <div className="grid grid-cols-1 gap-1.5 pt-1 sm:grid-cols-2">
                            <div className="rounded-lg bg-[#101829] p-2 ring-1 ring-white/[0.06]">
                              <div className="text-[10px] font-bold uppercase text-sky-300">
                                Beat & Phối khí
                              </div>
                              <p className="mt-0.5 text-[11px] leading-relaxed text-slate-300">
                                {vid.breakdown.beat}
                              </p>
                            </div>
                            <div className="rounded-lg bg-[#101829] p-2 ring-1 ring-white/[0.06]">
                              <div className="text-[10px] font-bold uppercase text-emerald-300">
                                Flow / Vocal
                              </div>
                              <p className="mt-0.5 text-[11px] leading-relaxed text-slate-300">
                                {vid.breakdown.flowOrVocal}
                              </p>
                            </div>
                            <div className="rounded-lg bg-[#101829] p-2 ring-1 ring-white/[0.06]">
                              <div className="text-[10px] font-bold uppercase text-amber-300">
                                Sân khấu / Visual
                              </div>
                              <p className="mt-0.5 text-[11px] leading-relaxed text-slate-300">
                                {vid.breakdown.stageOrVisual}
                              </p>
                            </div>
                            <div className="rounded-lg bg-[#101829] p-2 ring-1 ring-white/[0.06]">
                              <div className="text-[10px] font-bold uppercase text-fuchsia-300">
                                Chốt đánh giá
                              </div>
                              <p className="mt-0.5 text-[11px] leading-relaxed text-slate-200">
                                {vid.breakdown.verdict}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Action Buttons Row */}
                      <div className="flex flex-wrap items-center justify-between gap-1.5 pt-0.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleToggleLikeReaction(vid.id)}
                            className={`inline-flex min-h-[34px] items-center gap-1 rounded-xl px-2.5 text-[11px] font-semibold tabular-nums transition-colors ${
                              vid.likedByMc
                                ? 'bg-rose-500/22 text-rose-200 ring-1 ring-rose-400/35'
                                : 'bg-white/[0.06] text-slate-300 hover:bg-white/[0.12]'
                            }`}
                          >
                            <Heart
                              className={`h-3.5 w-3.5 ${vid.likedByMc ? 'fill-current' : ''}`}
                            />
                            <span>{formatCompactMediaCount(vid.likesCount)}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setExpandedReactionComments((prev) => ({
                                ...prev,
                                [vid.id]: !prev[vid.id],
                              }))
                            }
                            className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-white/[0.06] px-2.5 text-[11px] font-semibold text-slate-200 hover:bg-white/[0.12] tabular-nums"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            <span>
                              {vid.comments.length +
                                vid.comments.reduce((acc, cm) => acc + (cm.replies?.length || 0), 0)}{' '}
                              BL
                            </span>
                          </button>

                          {onShareToDm && (
                            <button
                              type="button"
                              onClick={() =>
                                onShareToDm({
                                  title: `${vid.channelName}: ${vid.title}`,
                                  summary: `${vid.scoreOutOf10}/10 · "${vid.streamerQuote}"`,
                                  kind: 'video',
                                })
                              }
                              className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-white/[0.06] px-2.5 text-[11px] font-semibold text-slate-200 hover:bg-white/[0.12]"
                            >
                              <Send className="h-3.5 w-3.5" />
                              <span>Gửi DM</span>
                            </button>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleBridgeReactionToStory(vid)}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-sky-500/20 px-2.5 text-[11px] font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/35 hover:bg-sky-500/30 whitespace-nowrap"
                        >
                          <BookOpenCheck className="h-3.5 w-3.5" />
                          <span>Vào truyện</span>
                        </button>
                      </div>

                      {/* Viewer Comments Drawer */}
                      {showComments && (() => {
                        const totalRxReplies = vid.comments.reduce(
                          (acc, cm) => acc + (cm.replies?.length || 0),
                          0,
                        );
                        const isRxBusy =
                          reloadingReactionId === vid.id || replyingReactionId === vid.id;
                        return (
                        <div className="space-y-2 rounded-xl border border-white/[0.07] bg-[#090f1d] p-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold text-slate-200">
                              Bình luận khán giả ({vid.comments.length + totalRxReplies})
                              {isRxBusy && (
                                <span className="ml-1.5 text-[10px] font-medium text-fuchsia-300">
                                  · Đang gọi AI...
                                </span>
                              )}
                            </span>
                            <button
                              type="button"
                              disabled={reloadingReactionId === vid.id}
                              onClick={() => handleReloadReactionComments(vid)}
                              className="inline-flex min-h-[28px] items-center gap-1 rounded-lg bg-white/[0.06] px-2 text-[10.5px] font-semibold text-slate-300 hover:bg-white/[0.12] disabled:opacity-50"
                            >
                              <RefreshCw
                                className={`h-3 w-3 ${
                                  reloadingReactionId === vid.id ? 'animate-spin text-fuchsia-300' : ''
                                }`}
                              />
                              <span>{reloadingReactionId === vid.id ? 'Đang tải...' : 'Reload BL'}</span>
                            </button>
                          </div>

                          <div className="space-y-1.5 max-h-[280px] overflow-y-auto pr-0.5">
                            {vid.comments.map((cm) => {
                              const cmReplies = cm.replies || [];
                              return (
                              <div
                                key={cm.id}
                                className={`rounded-lg px-2.5 py-2 text-xs ${
                                  cm.isMc
                                    ? 'bg-rose-500/12 ring-1 ring-rose-400/30'
                                    : 'bg-[#101829] ring-1 ring-white/[0.05]'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex min-w-0 items-center gap-1.5">
                                    <span className="truncate text-[11px] font-bold text-white">
                                      {cm.authorName}
                                    </span>
                                    <span className="truncate text-[10px] text-slate-400">
                                      {cm.authorHandle}
                                    </span>
                                    {cm.badgeLabel && (
                                      <span className="shrink-0 rounded bg-white/[0.08] px-1.5 py-0.5 text-[9.5px] font-semibold text-sky-200">
                                        {cm.badgeLabel}
                                      </span>
                                    )}
                                  </div>
                                  <span className="shrink-0 text-[10px] text-slate-400 tabular-nums">
                                    ♥ {formatCompactMediaCount(cm.likes)}
                                  </span>
                                </div>
                                <p className="mt-1 text-[11.5px] leading-relaxed text-slate-200">
                                  {cm.text}
                                </p>

                                {cm.artistHeartedBy && (
                                  <div className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-rose-500/16 px-1.5 py-0.5 text-[10px] font-semibold text-rose-200 ring-1 ring-inset ring-rose-400/30">
                                    <Heart className="h-2.5 w-2.5 fill-rose-400 text-rose-400" />
                                    <span>Được {cm.artistHeartedBy} thả tim</span>
                                  </div>
                                )}

                                {cmReplies.length > 0 && (
                                  <div className="mt-2 space-y-1.5 border-l-2 border-fuchsia-400/25 pl-2.5">
                                    {cmReplies.map((rp) => (
                                      <div
                                        key={rp.id}
                                        className={`rounded-lg px-2 py-1.5 text-[11px] ${
                                          rp.isArtistOwner
                                            ? 'bg-fuchsia-500/14 ring-1 ring-inset ring-fuchsia-400/30'
                                            : 'bg-white/[0.03]'
                                        }`}
                                      >
                                        <div className="flex items-center justify-between gap-1.5">
                                          <div className="flex min-w-0 flex-wrap items-center gap-1 text-[10.5px]">
                                            <span className="font-bold text-white">
                                              {rp.authorName}
                                            </span>
                                            {rp.verified && (
                                              <BadgeCheck className="h-3 w-3 shrink-0 text-fuchsia-300" />
                                            )}
                                            <span className="text-slate-400">
                                              {rp.authorHandle}
                                            </span>
                                            {rp.badgeLabel && (
                                              <span className="rounded bg-fuchsia-500/20 px-1.5 py-0.5 text-[9.5px] font-semibold text-fuchsia-200">
                                                {rp.badgeLabel}
                                              </span>
                                            )}
                                          </div>
                                          <span className="shrink-0 text-[10px] text-slate-400 tabular-nums">
                                            ♥ {formatCompactMediaCount(rp.likes)}
                                          </span>
                                        </div>
                                        <p className="mt-0.5 leading-snug text-slate-200/95">
                                          {rp.text}
                                        </p>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                              );
                            })}
                          </div>

                          {/* MC Comment Box */}
                          <div className="flex items-center gap-2 pt-1">
                            <input
                              type="text"
                              value={reactionCommentDrafts[vid.id] || ''}
                              onChange={(e) =>
                                setReactionCommentDrafts((prev) => ({
                                  ...prev,
                                  [vid.id]: e.target.value,
                                }))
                              }
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleSubmitMcReactionComment(vid);
                                }
                              }}
                              placeholder={`Bình luận dưới video reaction của ${vid.channelName}...`}
                              className="min-h-[38px] min-w-0 flex-1 rounded-xl bg-[#101829] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none focus:ring-fuchsia-400/50"
                            />
                            <button
                              type="button"
                              onClick={() => handleSubmitMcReactionComment(vid)}
                              disabled={!(reactionCommentDrafts[vid.id] || '').trim()}
                              className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl bg-fuchsia-500/25 px-3 text-xs font-semibold text-white ring-1 ring-fuchsia-400/35 hover:bg-fuchsia-500/35 disabled:opacity-40"
                            >
                              <Send className="h-3.5 w-3.5" />
                              <span>Gửi</span>
                            </button>
                          </div>
                        </div>
                        );
                      })()}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    );
  });
