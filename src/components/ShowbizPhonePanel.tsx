import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  AtSign,
  BadgeCheck,
  BarChart3,
  Bell,
  Brain,
  Camera,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronRight,
  ClipboardPaste,
  Clock,
  Eye,
  EyeOff,
  FileSignature,
  Filter,
  Flame,
  Globe,
  Hash,
  Headphones,
  Heart,
  Image,
  ImagePlus,
  Inbox,
  Landmark,
  Loader2,
  Lock,
  MessageCircle,
  MessageSquare,
  Newspaper,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  Rocket,
  RotateCcw,
  Search,
  Send,
  Settings2,
  Share2,
  Sparkles,
  Store,
  Trash2,
  TrendingDown,
  TrendingUp,
  Unlock,
  Upload,
  UserCheck,
  UserPlus,
  Users,
  Wifi,
  Wrench,
  X,
  Zap,
  ZoomIn,
} from 'lucide-react';
import { useResolvedMediaUrl } from '../hooks/useResolvedMediaUrl';
import { useViewportLazyLoad } from '../hooks/useViewportLazyLoad';
import { ShowbizArtistProfileView } from './ShowbizArtistProfileView';
import { ShowbizBankBusinessApp } from './ShowbizBankBusinessApp';
import { ShowbizBeefApp } from './ShowbizBeefApp';
import {
  ShowbizChartsMarketApp,
  type MarketSubTab,
} from './ShowbizChartsMarketApp';
import { ShowbizContractsApp } from './ShowbizContractsApp';
import { ShowbizDistributorApp } from './ShowbizDistributorApp';
import { ShowbizFixAssistantModal } from './ShowbizFixAssistantModal';
import { ShowbizNewsApp } from './ShowbizNewsApp';
import { ShowbizNpcFinderView } from './ShowbizNpcFinderView';
import { ShowbizRedditApp } from './ShowbizRedditApp';
import { ShowbizSettingsApp } from './ShowbizSettingsApp';
import { ShowbizSpotifyApp } from './ShowbizSpotifyApp';
import { ShowbizThreadsView } from './ShowbizThreadsView';
import { ShowbizVideoMusicApp } from './ShowbizVideoMusicApp';
import { ShowbizWardrobeAndShopView } from './ShowbizWardrobeAndShopView';
import { ShowbizXApp } from './ShowbizXApp';
import { VirtualList } from './VirtualList';
import type {
  ApiProtocol,
  ArkState,
  MemoryManagerConfig,
  ShowbizAccountType,
  ShowbizBankAccountMode,
  ShowbizCelebrityRelationshipRecord,
  ShowbizCelebrityRelationshipStatus,
  ShowbizCommentGroup,
  ShowbizContractItem,
  ShowbizEconomyState,
  ShowbizMusicComment,
  ShowbizPhoneApiConfig,
  ShowbizPhoneContact,
  ShowbizPhoneGroup,
  ShowbizPhoneMessage,
  ShowbizPhonePost,
  ShowbizPhoneState,
  ShowbizVisualImageMeta,
  ShowbizWallpaperThemeId,
  StoryClockState,
} from '../types/ark';
import {
  normalizeCharacterKey,
  resolvePortraitRoleTier,
} from '../utils/characterUtils';
import { prepareChatImageFile } from '../utils/chatImageUpload';
import { mergeMemoryEntries } from '../utils/longTermMemory';
import { storeDataUrlInMediaVault } from '../utils/mediaMemoryManager';
import { matchesQuery } from '../utils/search';
import {
  batchFetchRealArtistAvatars,
  collectSocialEcosystemCelebrities,
  isMzstaticAlbumCoverUrl,
  type ArtistProfileTarget,
} from '../utils/showbizArtistProfile';
import {
  countUnreadContractOffers,
  countUnreadEventInvitations,
  getContractPartnerTypeLabel,
  markContractOffersViewed,
  syncContractsAndBrandStockWithStory,
} from '../utils/showbizContracts';
import {
  buildCelebrityRelationshipStoryPrompt,
  getCelebrityRelationshipStatusMeta,
  publishCelebrityRelationshipPost,
  restoreCelebrityRelationshipDefault,
  syncCelebrityRelationshipsWithWorld,
  syncShowbizEcosystemFull,
  syncShowbizPhoneWithStoryClockAndState,
  toggleCelebrityRelationshipLock,
  updateCelebrityRelationshipManually,
} from '../utils/showbizSyncEngine';
import { SHOWBIZ_NPC_DIRECTORY } from '../utils/showbizNpcDirectory';
import {
  processPendingRapidLikesIntoThreads,
  recordRapidLikeSignal,
} from '../utils/showbizThreadsEngine';
import {
  SHOWBIZ_WALLPAPER_THEMES,
  computeShowbizNetWorthSummary,
  ensureShowbizEconomyState,
  formatSignedPct,
  formatUsd,
  formatVisualImageMetaSummary,
  refreshShowbizChartsAndMarket,
  resolveShowbizWallpaper,
  syncCharacterAssetsIntoEconomy,
} from '../utils/showbizEconomy';
import {
  dedupeCelebrityRelationshipComments,
  formatCompactMediaCount,
  generateCelebrityRelationshipComments,
  getStoryClockCompactLabel,
  refreshCelebrityRelationshipCommentsWithAi,
  syncYoutubeSubLeaderboard,
} from '../utils/showbizMediaEngine';
import {
  buildRegionSpotifyCharts,
  getShowbizRegionMeta,
  isForeignCreatorForRegion,
  resolveShowbizRegion,
  runShowbizDiagnostics,
} from '../utils/showbizRegionEngine';
import {
  SHOWBIZ_MC_IDENTITY_PRESETS,
  addEntriesToBlockedShowbizNames,
  applyShowbizIncomingBatchToPhone,
  buildBlockedShowbizKeySet,
  buildShowbizProtectedMainKeys,
  buildShowbizWorkTitleKeys,
  cleanJunkShowbizContacts,
  dedupeShowbizPhoneComments,
  removeEntriesFromBlockedShowbizNames,
  cleanJunkShowbizPosts,
  evaluateSuperstarDmResponseOutcome,
  formatShowbizPostForStoryBridge,
  generateShowbizIncomingMessagesWithAi,
  generateShowbizNpcPostsWithAi,
  getShowbizAccountTypeLabel,
  getShowbizCommentGroupLabel,
  getShowbizContactChannelLabel,
  getShowbizIncomingSourceLabel,
  getShowbizMcProfile,
  isChartEntryOwnedByMain,
  isJunkShowbizContactName,
  isShowbizDramaPost,
  lookupRealWorldCelebrityFollowers,
  makeShowbizHandle,
  reconcileShowbizPhoneReputation,
  remapShowbizPhoneContactIds,
  requestShowbizPostReactionsWithAi,
  resolveBaselineFollowersForContact,
  resolveShowbizBluecheck,
  resolveShowbizContactOnlineStatus,
  resolveShowbizPhoneRuntimeSummary,
  sanitizeShowbizCustomHandle,
  sanitizeShowbizDisplayName,
  sendShowbizDmWithAi,
  sendShowbizGroupMessageWithAi,
  shouldAutoSaveShowbizMemory,
  summarizeShowbizConversationForMemoryWithAi,
  syncChartSuperstarsIntoShowbizPhone,
  syncShowbizContactsFromCurrentSave,
  testShowbizPhoneAiConnection,
  type ShowbizIncomingFocus,
  type ShowbizMemoryExtractionResult,
} from '../utils/showbizPhone';
import { computeActiveBeefFameMultiplier } from '../utils/showbizBeefEngine';
import {
  markAllPhoneNotificationsAsRead,
  markPostCommentsAsRead,
} from '../utils/showbizPhoneNotifications';
import {
  compressAvatarSourceTo128,
  createDefaultShowbizPhoneState,
  getStoryBoundCompanionFromState,
  recompressLegacyShowbizPhoneAvatars,
} from '../utils/storage';
import {
  formatInGameRelativeTime,
  formatStoryClock,
  getStoryClockDayKey,
  getStoryClockStamp,
  normalizeStoryClock,
} from '../utils/storyClock';
import { useHorizontalDragScroll } from '../utils/useHorizontalDragScroll';
import { useScrollActiveTabIntoView } from '../utils/useScrollActiveTabIntoView';

import { evaluateDailySystemUpdateSnapshot } from '../utils/showbizDailyUpdateEngine';
import { getFlagshipStoreSummary } from '../utils/showbizWardrobeShop';

export type ShowbizPhoneTab =
  | 'home'
  | 'dm'
  | 'groups'
  | 'social'
  | 'threads'
  | 'x_social'
  | 'reddit'
  | 'beef'
  | 'npc_finder'
  | 'video_music'
  | 'spotify'
  | 'distributor'
  | 'news'
  | 'charts_market'
  | 'contracts'
  | 'bank_biz'
  | 'flagship_shop'
  | 'settings';
type PhoneTab = ShowbizPhoneTab;
type DmFilterTab = 'all' | 'known' | 'stranger';
type DmTimeFilter = 'all' | 'today' | 'week' | 'older';

interface ShowbizPhonePanelProps {
  isVisible?: boolean;
  state: ArkState;
  requestedTab?: { tab: PhoneTab; nonce: number } | null;
  onClearRequestedTab?: () => void;
  onUpdatePhone: (
    updater: (prev: ShowbizPhoneState) => ShowbizPhoneState,
  ) => void;
  onUpdatePhoneAiConfig: (nextConfig: ShowbizPhoneApiConfig) => void;
  onApplyRootState?: (
    updater: (prev: ArkState) => ArkState,
    reason?: string,
  ) => void;
  onUpdateMemory?: (
    updater: (prev: MemoryManagerConfig) => MemoryManagerConfig,
  ) => void;
  onAdvanceStoryClock?: (
    deltaMinutes: number,
    reason: string,
  ) => { prevLabel: string; nextLabel: string } | null;
  onBridgeToStory: (
    storyPrompt: string,
    options?: { autoSend?: boolean },
  ) => void;
  onReturnToStory?: () => void;
  onShowBanner?: (text: string, type?: 'info' | 'err') => void;
}

const EMPTY_SHELL_ECONOMY: ShowbizEconomyState = {
  billboard: [],
  melon: [],
  marketAssets: [],
  holdings: [],
  personalBalanceUsd: 0,
  companyBalanceUsd: 0,
  companyName: '',
  bankCardLast4: '0000',
  transactions: [],
  ventures: [],
  contracts: [],
  eventInvitations: [],
};

const GROUP_TEMPLATES = [
  { name: 'Nhóm Đoàn phim', topic: 'Lịch quay, kịch bản & chuyện trường quay' },
  { name: 'Hậu trường & Ê-kíp', topic: 'Trang phục, lịch chạy show & lịch trình' },
  { name: 'Hội đồng nghiệp thân', topic: 'Tám chuyện showbiz, ăn khuya & drama nội bộ' },
];

function formatRelativeTime(
  ts: number,
  storyClock?: StoryClockState,
  itemClockMinutes?: number,
  itemDateLabel?: string,
  itemDayKey?: string,
): string {
  if (storyClock?.enabled && storyClock?.initialized) {
    return formatInGameRelativeTime({
      currentClock: storyClock,
      itemClockMinutes,
      itemDateLabel,
      itemDayKey,
      fallbackRealTs: ts,
    });
  }
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'Vừa xong';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} phút trước`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} giờ trước`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay} ngày trước`;
}

function formatCompactCount(num: number): string {
  const n = Math.max(0, Math.round(num || 0));
  if (n >= 1000000) return `${(n / 1000000).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 10000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  return n.toLocaleString('vi-VN');
}

function formatFollowerCount(num: number): string {
  const n = Math.max(0, Math.round(num || 0));
  if (n >= 1_000_000_000) {
    return `${(n / 1_000_000_000).toFixed(2).replace(/\.?0+$/, '')}B`;
  }
  if (n >= 100_000_000) {
    return `${Math.round(n / 1_000_000)}M`;
  }
  if (n >= 1_000_000) {
    return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  }
  if (n >= 1_000) {
    return `${(n / 1_000).toFixed(n >= 100_000 ? 0 : 1).replace(/\.0$/, '')}K`;
  }
  return n.toLocaleString('vi-VN');
}

function formatFollowerDelta(delta: number): string {
  const abs = Math.abs(Math.round(delta || 0));
  if (!abs) return '';
  const sign = delta > 0 ? '+' : '-';
  return `${sign}${formatFollowerCount(abs)}`;
}

function getInitials(name: string): string {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return 'NV';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getAccountBadgeClasses(type?: ShowbizAccountType): string {
  switch (type) {
    case 'media':
      return 'bg-sky-500/16 text-sky-200 ring-sky-400/30';
    case 'gossip':
      return 'bg-amber-500/16 text-amber-200 ring-amber-400/30';
    case 'paparazzi':
      return 'bg-rose-500/16 text-rose-200 ring-rose-400/30';
    case 'brand':
      return 'bg-emerald-500/16 text-emerald-200 ring-emerald-400/30';
    case 'fanpage':
      return 'bg-violet-500/16 text-violet-200 ring-violet-400/30';
    case 'celebrity':
    case 'artist':
      return 'bg-fuchsia-500/16 text-fuchsia-200 ring-fuchsia-400/30';
    default:
      return 'bg-white/[0.06] text-slate-300 ring-white/[0.1]';
  }
}

function getCommentBadgeClasses(group?: ShowbizCommentGroup): string {
  switch (group) {
    case 'mc':
      return 'bg-sky-500/20 text-sky-200 ring-sky-400/35';
    case 'npc':
      return 'bg-indigo-500/18 text-indigo-200 ring-indigo-400/30';
    case 'media':
      return 'bg-cyan-500/15 text-cyan-200 ring-cyan-400/25';
    case 'paparazzi':
      return 'bg-rose-500/15 text-rose-200 ring-rose-400/25';
    case 'brand':
      return 'bg-emerald-500/15 text-emerald-200 ring-emerald-400/25';
    case 'fan':
      return 'bg-amber-500/15 text-amber-200 ring-amber-400/25';
    default:
      return 'bg-white/[0.06] text-slate-400 ring-white/[0.08]';
  }
}

const ContactAvatar = React.memo(function ContactAvatar({
  name,
  avatarData,
  size = 'md',
  lazy = true,
  scrollRootRef,
  online = false,
  onlineTitle,
}: {
  name: string;
  avatarData?: string;
  size?: 'sm' | 'md';
  lazy?: boolean;
  scrollRootRef?: React.RefObject<Element | null>;
  online?: boolean;
  onlineTitle?: string;
}) {
  const cls = size === 'sm' ? 'h-8 w-8 text-[11px]' : 'h-10 w-10 text-xs';
  const dotCls = size === 'sm' ? 'h-2.5 w-2.5' : 'h-2.5 w-2.5';
  const hasAvatarSource = Boolean(avatarData && avatarData.trim());
  const isLightweightRemoteUrl = Boolean(
    avatarData && /^https?:\/\//i.test(avatarData.trim()),
  );
  const { targetRef, isVisible } = useViewportLazyLoad<HTMLDivElement>({
    enabled: lazy && hasAvatarSource && !isLightweightRemoteUrl,
    rootRef: scrollRootRef,
    rootMargin: '180px 260px',
    unloadWhenOffscreen: false,
  });

  const shouldResolve =
    hasAvatarSource && (!lazy || isLightweightRemoteUrl || isVisible);
  const { resolvedUrl } = useResolvedMediaUrl(avatarData, {
    keyHint: `sb_avatar_${name}`,
    pageIndex: null,
    kind: 'misc',
    enabled: shouldResolve,
  });

  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgLoaded((prev) => (prev ? false : prev));
    setImgError((prev) => (prev ? false : prev));
  }, [resolvedUrl]);

  const showImage = Boolean(resolvedUrl && shouldResolve && !imgError);

  return (
    <div ref={targetRef} className={`${cls} relative shrink-0`}>
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-slate-800 font-semibold text-sky-200 ring-1 ring-white/[0.12]">
        <span aria-hidden={showImage && imgLoaded}>{getInitials(name)}</span>
        {showImage && (
          <img
            src={resolvedUrl}
            alt={name}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onLoad={() => setImgLoaded(true)}
            onError={() => setImgError(true)}
            className={`absolute inset-0 h-full w-full object-cover object-[50%_18%] transition-opacity duration-150 ${
              imgLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}
      </div>
      {online && (
        <span
          role="status"
          aria-label="Đang online"
          title={onlineTitle || 'Đang online'}
          className={`${dotCls} pointer-events-none absolute right-0 bottom-0 block rounded-full bg-emerald-400 ring-2 ring-[#0e1625]`}
        />
      )}
    </div>
  );
});

const ResolvedPostImage = React.memo(function ResolvedPostImage({
  src,
  keyHint,
  alt,
  className,
  lazy = true,
  onClick,
}: {
  src: string;
  keyHint: string;
  alt: string;
  className?: string;
  lazy?: boolean;
  onClick?: (resolvedUrl: string) => void;
}) {
  const hasSource = Boolean(src && src.trim());
  const { targetRef, isVisible } = useViewportLazyLoad<HTMLDivElement>({
    enabled: lazy && hasSource,
    rootMargin: '220px 0px',
    unloadWhenOffscreen: true,
  });

  const shouldResolve = hasSource && (!lazy || isVisible);
  const { resolvedUrl, isLoading } = useResolvedMediaUrl(src, {
    keyHint,
    pageIndex: null,
    kind: 'misc',
    enabled: shouldResolve,
  });

  const [reservedHeight, setReservedHeight] = useState<number>(176);
  const [imgError, setImgError] = useState<boolean>(false);

  useEffect(() => {
    setImgError(false);
  }, [resolvedUrl]);

  if (!hasSource) return null;

  return (
    <div
      ref={targetRef}
      style={!resolvedUrl && !imgError ? { minHeight: `${reservedHeight}px` } : undefined}
      className="w-full"
    >
      {!shouldResolve ? (
        <div
          style={{ height: `${reservedHeight}px` }}
          className="flex w-full items-center justify-center rounded-xl bg-[#0b1220] text-[11px] text-slate-500 ring-1 ring-white/[0.06]"
        >
          <span>Cuộn tới để tải ảnh...</span>
        </div>
      ) : isLoading && !resolvedUrl ? (
        <div
          style={{ height: `${reservedHeight}px` }}
          className="flex w-full items-center justify-center rounded-xl bg-[#0b1220] text-xs text-slate-400 ring-1 ring-white/[0.07]"
        >
          <Loader2 className="mr-2 h-4 w-4 animate-spin text-sky-300" />
          <span>Đang tải ảnh...</span>
        </div>
      ) : resolvedUrl && !imgError ? (
        <button
          type="button"
          onClick={() => onClick?.(resolvedUrl)}
          className="group relative block w-full overflow-hidden rounded-xl bg-[#0a101d] text-left ring-1 ring-white/[0.08]"
        >
          <img
            src={resolvedUrl}
            alt={alt}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            onLoad={(e) => {
              const h = e.currentTarget.getBoundingClientRect().height;
              if (h >= 80 && Math.abs(h - reservedHeight) > 8) {
                setReservedHeight(Math.round(h));
              }
            }}
            className={
              className ||
              'max-h-[360px] w-full object-cover object-[50%_20%] transition-transform duration-300 group-hover:scale-[1.01]'
            }
          />
          <span className="pointer-events-none absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-lg bg-slate-950/75 px-2 py-1 text-[10px] font-medium text-slate-200 opacity-85 backdrop-blur-sm group-hover:opacity-100">
            <ZoomIn className="h-3 w-3" />
            <span>Phóng to</span>
          </span>
        </button>
      ) : imgError ? (
        <div className="flex h-36 w-full flex-col items-center justify-center gap-1.5 rounded-xl bg-[#0b1220] text-[11px] text-slate-400 ring-1 ring-white/[0.07]">
          <Image className="h-4 w-4 text-slate-500" />
          <span>Ảnh tạm không tải được</span>
        </div>
      ) : null}
    </div>
  );
});

function extractImageFileFromDataTransfer(
  dataTransfer: DataTransfer | null,
): File | null {
  if (!dataTransfer) return null;
  if (dataTransfer.items) {
    for (let i = 0; i < dataTransfer.items.length; i++) {
      const item = dataTransfer.items[i];
      if (item.kind === 'file' && item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) return file;
      }
    }
  }
  if (dataTransfer.files && dataTransfer.files.length > 0) {
    for (let i = 0; i < dataTransfer.files.length; i++) {
      const file = dataTransfer.files[i];
      if (file.type.startsWith('image/')) return file;
    }
  }
  return null;
}

type ContactOnlineStatus = ReturnType<typeof resolveShowbizContactOnlineStatus>;
type ShareContactSocialMode = 'music_pr' | 'profile_pr' | 'engage_boost';

type DmVirtualRow =
  | {
      kind: 'header';
      id: string;
      group: 'known' | 'stranger';
      count: number;
      open: boolean;
    }
  | {
      kind: 'contact';
      id: string;
      contact: ShowbizPhoneContact;
    };

const ShowbizDmSectionHeaderRow = React.memo(function ShowbizDmSectionHeaderRow({
  group,
  count,
  open,
  onToggle,
}: {
  group: 'known' | 'stranger';
  count: number;
  open: boolean;
  onToggle: (group: 'known' | 'stranger') => void;
}) {
  const isKnownGroup = group === 'known';
  return (
    <button
      type="button"
      onClick={() => onToggle(group)}
      className={`flex min-h-[32px] w-full items-center justify-between gap-2 rounded-lg px-1.5 text-left text-[11px] font-bold tracking-wide hover:bg-white/[0.04] ${
        isKnownGroup ? 'text-sky-200/95' : 'mt-1 text-slate-300'
      }`}
    >
      <span className="inline-flex min-w-0 items-center gap-1.5">
        {open ? (
          <ChevronDown
            className={`h-3.5 w-3.5 shrink-0 ${
              isKnownGroup ? 'text-sky-300' : 'text-slate-400'
            }`}
          />
        ) : (
          <ChevronRight
            className={`h-3.5 w-3.5 shrink-0 ${
              isKnownGroup ? 'text-sky-300' : 'text-slate-400'
            }`}
          />
        )}
        {isKnownGroup ? (
          <UserCheck className="h-3.5 w-3.5 shrink-0 text-sky-300" />
        ) : (
          <Globe className="h-3.5 w-3.5 shrink-0 text-amber-300/85" />
        )}
        <span className="truncate">
          {isKnownGroup ? 'Người quen' : 'Người lạ/Page'}
        </span>
      </span>
      <span
        className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
          isKnownGroup
            ? 'bg-sky-500/15 text-sky-200'
            : 'bg-white/[0.06] text-slate-300'
        }`}
      >
        {count}
      </span>
    </button>
  );
});

const ShowbizDmContactRow = React.memo(function ShowbizDmContactRow({
  contact: c,
  lastMsg,
  storyClock,
  active,
  onlineStatus,
  isShareMenuOpen,
  mcName,
  scrollRootRef,
  onOpenContact,
  onToggleShare,
  onCloseShare,
  onShareSocial,
  onDeleteContact,
}: {
  contact: ShowbizPhoneContact;
  lastMsg?: ShowbizPhoneMessage;
  storyClock?: StoryClockState;
  active: boolean;
  onlineStatus: ContactOnlineStatus;
  isShareMenuOpen: boolean;
  mcName: string;
  scrollRootRef: React.RefObject<Element | null>;
  onOpenContact: (contactId: string) => void;
  onToggleShare: (contactId: string) => void;
  onCloseShare: () => void;
  onShareSocial: (
    contact: ShowbizPhoneContact,
    displayHandle: string,
    mode: ShareContactSocialMode,
  ) => void;
  onDeleteContact: (contact: ShowbizPhoneContact) => void;
}) {
  const memCount = c.memoryNotes?.length || 0;
  const unreadCount = c.unreadCount || 0;
  const channelLabel = getShowbizContactChannelLabel(c.contactChannel);
  const displayHandle = c.handle?.trim()
    ? c.handle.trim().startsWith('@')
      ? c.handle.trim()
      : `@${c.handle.trim()}`
    : makeShowbizHandle(c.name, 1);

  return (
    <div
      data-online={onlineStatus.isOnline ? 'true' : 'false'}
      data-active={active ? 'true' : 'false'}
      data-selected={active ? 'true' : 'false'}
      data-unread={unreadCount > 0 ? 'true' : 'false'}
      aria-selected={active}
      className="showbiz-phone-contact-item group flex flex-col gap-1.5 rounded-xl px-2.5 py-2"
    >
      <div className="flex items-center gap-2">
        <div
          role="button"
          tabIndex={0}
          onClick={() => onOpenContact(c.id)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpenContact(c.id);
            }
          }}
          className="flex min-h-[44px] min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-left focus:outline-none"
        >
          <ContactAvatar
            name={c.name}
            avatarData={c.avatarData}
            lazy
            scrollRootRef={scrollRootRef}
            online={onlineStatus.isOnline}
            onlineTitle={onlineStatus.detail}
          />
          <div className="min-w-0 flex-1 space-y-0.5">
            {/* Row 1: Name + Bluecheck + Memory count | Unread + Time/Online */}
            <div className="flex items-center justify-between gap-1.5">
              <div className="flex min-w-0 items-center gap-1">
                <span
                  className={`truncate text-[12.5px] leading-tight transition-colors ${
                    active
                      ? 'font-bold text-white'
                      : unreadCount > 0
                        ? 'font-bold text-slate-50'
                        : 'font-semibold text-slate-100 group-hover:text-white'
                  }`}
                >
                  {c.name}
                </span>
                {c.verified && (
                  <BadgeCheck
                    aria-label="Nghệ sĩ / Tài khoản đã xác minh"
                    className="h-3.5 w-3.5 shrink-0 fill-sky-400/18 text-sky-400"
                  />
                )}
                {memCount > 0 && (
                  <span
                    title={`NPC này có ${memCount} ghi chú trí nhớ từ DM/nhóm`}
                    className="inline-flex shrink-0 items-center gap-0.5 rounded bg-emerald-500/15 px-1 py-0.5 text-[9.5px] font-medium text-emerald-300 tabular-nums"
                  >
                    <Brain className="h-2.5 w-2.5 shrink-0" />
                    {memCount}
                  </span>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                {unreadCount > 0 && (
                  <span
                    title={`${unreadCount} tin nhắn mới chưa đọc`}
                    className="inline-flex h-[18px] min-w-[18px] shrink-0 items-center justify-center rounded-full bg-rose-500 px-1 text-[9.5px] font-bold text-white tabular-nums"
                  >
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
                {lastMsg ? (
                  <span className="shrink-0 text-[10px] text-slate-400 whitespace-nowrap">
                    {formatRelativeTime(
                      lastMsg.createdAt,
                      storyClock,
                      lastMsg.storyClockMinutes,
                      lastMsg.storyDateLabel,
                    )}
                  </span>
                ) : onlineStatus.isOnline ? (
                  <span
                    title={onlineStatus.detail}
                    className="shrink-0 text-[10px] font-medium text-emerald-300/95 whitespace-nowrap"
                  >
                    Đang online
                  </span>
                ) : null}
              </div>
            </div>

            {/* Row 2: @handle below Name + compact Share/PR button + optional channel & story condition badges */}
            <div className="flex min-w-0 items-center justify-between gap-1.5">
              <div className="flex min-w-0 items-center gap-1.5">
                <span
                  className={`truncate text-[11px] font-medium leading-tight ${
                    active
                      ? 'text-sky-200/90'
                      : 'text-sky-300/75 group-hover:text-sky-200/85'
                  }`}
                >
                  {displayHandle}
                </span>
                {channelLabel && (
                  <span
                    className={`shrink-0 rounded px-1.5 py-0.2 text-[9.5px] font-semibold ring-1 ring-inset whitespace-nowrap ${
                      c.contactChannel === 'fan'
                        ? 'bg-pink-500/15 text-pink-200 ring-pink-400/30'
                        : c.contactChannel === 'page'
                          ? 'bg-amber-500/15 text-amber-200 ring-amber-400/30'
                          : 'bg-slate-500/20 text-slate-300 ring-slate-400/30'
                    }`}
                  >
                    {channelLabel}
                  </span>
                )}
                {onlineStatus.storyCondition.kind !== 'normal' &&
                  onlineStatus.storyCondition.badgeLabel && (
                    <span
                      title={onlineStatus.storyCondition.detail}
                      className={`shrink-0 rounded px-1.5 py-0.2 text-[9.5px] font-semibold ring-1 ring-inset whitespace-nowrap ${
                        onlineStatus.storyCondition.kind === 'with_mc'
                          ? 'bg-emerald-500/20 text-emerald-200 ring-emerald-400/40'
                          : onlineStatus.storyCondition.kind ===
                              'hospitalized_or_injured'
                            ? 'bg-rose-500/18 text-rose-200 ring-rose-400/35'
                            : onlineStatus.storyCondition.kind === 'unreachable'
                              ? 'bg-slate-500/25 text-slate-200 ring-slate-400/35'
                              : onlineStatus.storyCondition.kind ===
                                  'busy_schedule'
                                ? 'bg-amber-500/16 text-amber-200 ring-amber-400/30'
                                : 'bg-violet-500/18 text-violet-200 ring-violet-400/35'
                      }`}
                    >
                      {onlineStatus.storyCondition.badgeLabel}
                    </span>
                  )}
              </div>
              <button
                type="button"
                aria-label={`Chia sẻ ${c.name} lên mạng xã hội`}
                aria-expanded={isShareMenuOpen}
                title={`Chia sẻ / PR ${c.name} (${displayHandle}) lên Bảng tin MXH`}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleShare(c.id);
                }}
                className={`inline-flex h-5 shrink-0 items-center gap-1 rounded-md px-1.5 text-[10px] font-medium ring-1 ring-inset transition-all ${
                  isShareMenuOpen
                    ? 'bg-sky-500/25 text-sky-100 ring-sky-400/45'
                    : 'bg-white/[0.04] text-slate-400 ring-white/[0.08] hover:bg-sky-500/18 hover:text-sky-200 hover:ring-sky-400/35'
                }`}
              >
                <Share2 className="h-2.5 w-2.5 shrink-0" />
                <span className="hidden sm:inline">Chia sẻ</span>
              </button>
            </div>

            {/* Row 3: Last DM preview or role/relation */}
            {(lastMsg || c.role || c.relation) && (
              <p
                className={`truncate text-[11px] leading-snug ${
                  unreadCount > 0
                    ? 'font-medium text-slate-200'
                    : 'text-slate-400'
                }`}
              >
                {lastMsg
                  ? `${lastMsg.isMc ? `${mcName}: ` : ''}${lastMsg.text}`
                  : c.role || c.relation}
              </p>
            )}

            {/* Row 4: Followers + event delta (preserved) */}
            {typeof c.followers === 'number' && c.followers > 0 && (
              <div className="flex items-center gap-1.5 text-[10px] text-slate-400 tabular-nums">
                <span className="truncate">
                  {formatFollowerCount(c.followers)} follower
                </span>
                {typeof c.followerDelta === 'number' &&
                  c.followerDelta !== 0 && (
                    <span
                      title={
                        c.followerEventReason ||
                        'Biến động follower do sự kiện gần đây'
                      }
                      className={`inline-flex shrink-0 items-center gap-0.5 rounded px-1 py-0.5 text-[9.5px] font-semibold whitespace-nowrap ${
                        c.followerDelta > 0
                          ? 'bg-emerald-500/14 text-emerald-300'
                          : 'bg-rose-500/14 text-rose-300'
                      }`}
                    >
                      {c.followerDelta > 0 ? (
                        <TrendingUp className="h-2.5 w-2.5 shrink-0" />
                      ) : (
                        <TrendingDown className="h-2.5 w-2.5 shrink-0" />
                      )}
                      <span>{formatFollowerDelta(c.followerDelta)}</span>
                    </span>
                  )}
              </div>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => onDeleteContact(c)}
          title="Xóa liên hệ này"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 opacity-75 transition-colors hover:bg-rose-500/15 hover:text-rose-300 hover:opacity-100"
        >
          <Trash2 className="h-3.5 w-3.5 shrink-0" />
        </button>
      </div>

      {isShareMenuOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="flex flex-wrap items-center gap-1.5 border-t border-white/[0.07] pt-1.5"
        >
          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-sky-300/90">
            <Share2 className="h-2.5 w-2.5 shrink-0" />
            <span>Chia sẻ lên MXH:</span>
          </span>
          <button
            type="button"
            onClick={() => onShareSocial(c, displayHandle, 'music_pr')}
            className="inline-flex items-center rounded-md bg-sky-500/16 px-2 py-0.5 text-[10px] font-semibold text-sky-200 ring-1 ring-inset ring-sky-400/30 transition-colors hover:bg-sky-500/26 hover:text-white"
          >
            Nhạc / Dự án mới
          </button>
          <button
            type="button"
            onClick={() => onShareSocial(c, displayHandle, 'profile_pr')}
            className="inline-flex items-center rounded-md bg-indigo-500/16 px-2 py-0.5 text-[10px] font-semibold text-indigo-200 ring-1 ring-inset ring-indigo-400/30 transition-colors hover:bg-indigo-500/26 hover:text-white"
          >
            PR liên hệ
          </button>
          <button
            type="button"
            onClick={() => onShareSocial(c, displayHandle, 'engage_boost')}
            className="inline-flex items-center rounded-md bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-200 ring-1 ring-inset ring-emerald-400/30 transition-colors hover:bg-emerald-500/25 hover:text-white"
          >
            Tăng tương tác
          </button>
          <button
            type="button"
            aria-label="Đóng bảng chia sẻ"
            onClick={onCloseShare}
            className="ml-auto inline-flex h-5 w-5 items-center justify-center rounded-md text-slate-400 hover:bg-white/[0.08] hover:text-slate-200"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}
    </div>
  );
});

const ShowbizDmMessageRow = React.memo(function ShowbizDmMessageRow({
  msg,
  contactId,
  contactName,
  storyClock,
  onToggleLike,
}: {
  msg: ShowbizPhoneMessage;
  contactId: string;
  contactName: string;
  storyClock?: StoryClockState;
  onToggleLike: (contactId: string, msgId: string) => void;
}) {
  if (msg.isSystemNotice) {
    return (
      <div className="flex flex-col items-center px-2 py-0.5">
        <div className="max-w-[92%] rounded-xl bg-white/[0.045] px-3 py-2 text-center text-[11px] leading-relaxed text-slate-300 ring-1 ring-inset ring-white/[0.09]">
          <div className="mb-0.5 inline-flex items-center gap-1 font-semibold text-amber-200/95">
            <Clock className="h-3 w-3 shrink-0" />
            <span>{msg.deliveryNote || 'Đã gửi · Chưa có phản hồi'}</span>
          </div>
          <div className="text-slate-300/90 whitespace-pre-wrap break-words">
            {msg.text}
          </div>
        </div>
        <span className="mt-1 text-[9.5px] text-slate-500">
          {formatRelativeTime(
            msg.createdAt,
            storyClock,
            msg.storyClockMinutes,
            msg.storyDateLabel,
          )}
        </span>
      </div>
    );
  }

  return (
    <div className={`flex flex-col ${msg.isMc ? 'items-end' : 'items-start'}`}>
      {!msg.isMc && msg.deliveryMode === 'proxy_reply' && (
        <div className="mb-1 inline-flex max-w-[84%] items-center gap-1 rounded-md bg-amber-500/14 px-2 py-0.5 text-[10px] font-semibold text-amber-200 ring-1 ring-inset ring-amber-400/30">
          <AlertCircle className="h-2.5 w-2.5 shrink-0" />
          <span className="truncate">
            {msg.proxySenderName || msg.senderName} · Trả lời thay qua máy{' '}
            {contactName}
          </span>
        </div>
      )}
      <div
        className={`max-w-[84%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed whitespace-pre-wrap break-words transition-colors ${
          msg.isMc
            ? msg.liked
              ? 'bg-sky-500/24 text-sky-50 ring-1 ring-inset ring-rose-400/45'
              : 'bg-sky-500/24 text-sky-50 ring-1 ring-inset ring-sky-400/30'
            : msg.deliveryMode === 'proxy_reply'
              ? 'bg-[#171825] text-amber-50 ring-1 ring-inset ring-amber-400/30'
              : msg.liked
                ? 'bg-[#0d1524] text-slate-100 ring-1 ring-inset ring-rose-400/40'
                : 'bg-[#0d1524] text-slate-100 ring-1 ring-inset ring-white/[0.08]'
        }`}
      >
        {msg.text}
      </div>
      <div
        className={`mt-1 flex flex-wrap items-center gap-1.5 px-1 ${
          msg.isMc ? 'flex-row-reverse' : 'flex-row'
        }`}
      >
        <span className="shrink-0 text-[10px] text-slate-500 whitespace-nowrap">
          {formatRelativeTime(
            msg.createdAt,
            storyClock,
            msg.storyClockMinutes,
            msg.storyDateLabel,
          )}
        </span>
        {msg.isMc && (msg.seenOnly || msg.seenAt) && (
          <span className="inline-flex shrink-0 items-center gap-0.5 text-[10px] font-medium text-sky-300/85 whitespace-nowrap">
            <CheckCheck className="h-3 w-3 shrink-0" />
            <span>Đã xem</span>
          </span>
        )}
        {!msg.isMc &&
          (msg.deliveryMode === 'delayed' ||
            msg.deliveryMode === 'proxy_reply') &&
          msg.deliveryNote && (
            <span className="max-w-[230px] truncate rounded bg-amber-500/14 px-1.5 py-0.2 text-[9.5px] font-medium text-amber-200/95 ring-1 ring-inset ring-amber-400/25">
              {msg.deliveryNote}
            </span>
          )}
        {!msg.isMc && msg.incomingSource && (
          <span className="shrink-0 rounded bg-indigo-500/15 px-1.5 py-0.2 text-[9.5px] font-medium text-indigo-200/90 ring-1 ring-inset ring-indigo-400/25 whitespace-nowrap">
            {getShowbizIncomingSourceLabel(msg.incomingSource)}
          </span>
        )}
        <button
          type="button"
          onClick={() => onToggleLike(contactId, msg.id)}
          aria-label={msg.liked ? 'Bỏ thả tim tin nhắn' : 'Thả tim tin nhắn'}
          aria-pressed={Boolean(msg.liked)}
          title={msg.liked ? 'Bỏ thả tim tin nhắn' : 'Thả tim tin nhắn'}
          className={`inline-flex min-h-[26px] min-w-[26px] shrink-0 items-center justify-center gap-1 rounded-full px-1.5 text-[10px] font-semibold transition-all active:scale-95 ${
            msg.liked
              ? 'bg-rose-500/18 text-rose-200 ring-1 ring-inset ring-rose-400/40 hover:bg-rose-500/28'
              : 'text-slate-500 hover:bg-rose-500/12 hover:text-rose-300'
          }`}
        >
          <Heart
            className={`h-3 w-3 shrink-0 ${
              msg.liked ? 'fill-rose-400 text-rose-400' : ''
            }`}
          />
          {msg.liked && <span className="tabular-nums">1</span>}
        </button>
      </div>
    </div>
  );
});

const ShowbizGroupMemberPickerRow = React.memo(
  function ShowbizGroupMemberPickerRow({
    contact,
    checked,
    onToggle,
  }: {
    contact: ShowbizPhoneContact;
    checked: boolean;
    onToggle: (contactId: string) => void;
  }) {
    return (
      <label
        className={`flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-xs ${
          checked
            ? 'bg-sky-500/16 text-sky-100'
            : 'text-slate-300 hover:bg-white/[0.04]'
        }`}
      >
        <input
          type="checkbox"
          checked={checked}
          onChange={() => onToggle(contact.id)}
          className="h-3.5 w-3.5 rounded"
        />
        <span className="truncate font-medium">{contact.name}</span>
        {contact.role && (
          <span className="truncate text-[10px] text-slate-400">
            · {contact.role}
          </span>
        )}
      </label>
    );
  },
);

const ShowbizGroupListRow = React.memo(function ShowbizGroupListRow({
  group: grp,
  active,
  mcName,
  onOpenGroup,
  onDeleteGroup,
}: {
  group: ShowbizPhoneGroup;
  active: boolean;
  mcName: string;
  onOpenGroup: (groupId: string) => void;
  onDeleteGroup: (group: ShowbizPhoneGroup) => void;
}) {
  const lastMsg = grp.messages[grp.messages.length - 1];
  const grpUnread = grp.unreadCount || 0;
  return (
    <div
      className={`flex items-center gap-2 rounded-xl p-2.5 transition-all duration-200 ${
        active
          ? 'bg-gradient-to-r from-sky-500/[0.16] to-indigo-500/[0.08] ring-1 ring-inset ring-sky-400/40'
          : grpUnread > 0
            ? 'bg-[#121e35]/90 ring-1 ring-inset ring-sky-400/22 hover:bg-[#172642]'
            : 'bg-[#0e1625]/75 ring-1 ring-inset ring-white/[0.045] hover:bg-[#162238]/90 hover:ring-white/[0.1]'
      }`}
    >
      <button
        type="button"
        onClick={() => onOpenGroup(grp.id)}
        className="min-w-0 flex-1 text-left"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="truncate text-xs font-semibold text-slate-100">
              {grp.name}
            </span>
            {grp.groupCategory === 'family' && (
              <span className="shrink-0 rounded bg-amber-500/15 px-1.5 py-0.2 text-[9.5px] font-semibold text-amber-200 ring-1 ring-inset ring-amber-400/30 whitespace-nowrap">
                Gia đình
              </span>
            )}
            {grp.groupCategory === 'friends' && (
              <span className="shrink-0 rounded bg-sky-500/15 px-1.5 py-0.2 text-[9.5px] font-semibold text-sky-200 ring-1 ring-inset ring-sky-400/30 whitespace-nowrap">
                Bạn bè
              </span>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {grpUnread > 0 && (
              <span className="inline-flex h-[18px] min-w-[18px] shrink-0 items-center justify-center rounded-full bg-rose-500 px-1 text-[9.5px] font-bold text-white tabular-nums">
                {grpUnread > 99 ? '99+' : grpUnread}
              </span>
            )}
            <span className="shrink-0 text-[10px] text-slate-400 tabular-nums">
              {grp.memberIds.length + 1} TV
            </span>
          </div>
        </div>
        <p
          className={`mt-0.5 truncate text-[11px] ${
            grpUnread > 0 ? 'font-medium text-slate-200' : 'text-slate-400'
          }`}
        >
          {lastMsg
            ? `${lastMsg.isMc ? mcName : lastMsg.senderName}: ${lastMsg.text}`
            : grp.topic || 'Chưa có tin nhắn'}
        </p>
      </button>
      <button
        type="button"
        onClick={() => onDeleteGroup(grp)}
        title="Xóa nhóm"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-rose-500/15 hover:text-rose-300"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
});

const ShowbizGroupMessageRow = React.memo(function ShowbizGroupMessageRow({
  msg,
  groupId,
  storyClock,
  onToggleLike,
}: {
  msg: ShowbizPhoneMessage;
  groupId: string;
  storyClock?: StoryClockState;
  onToggleLike: (groupId: string, msgId: string) => void;
}) {
  return (
    <div className={`flex flex-col ${msg.isMc ? 'items-end' : 'items-start'}`}>
      {!msg.isMc && (
        <span className="mb-0.5 px-1 text-[10px] font-semibold text-sky-300">
          {msg.senderName}
        </span>
      )}
      <div
        className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed whitespace-pre-wrap break-words transition-colors ${
          msg.isMc
            ? msg.liked
              ? 'bg-sky-500/24 text-sky-50 ring-1 ring-inset ring-rose-400/45'
              : 'bg-sky-500/24 text-sky-50 ring-1 ring-inset ring-sky-400/30'
            : msg.liked
              ? 'bg-[#0d1524] text-slate-100 ring-1 ring-inset ring-rose-400/40'
              : 'bg-[#0d1524] text-slate-100 ring-1 ring-inset ring-white/[0.08]'
        }`}
      >
        {msg.text}
      </div>
      <div
        className={`mt-1 flex items-center gap-1.5 px-1 ${
          msg.isMc ? 'flex-row-reverse' : 'flex-row'
        }`}
      >
        <span className="shrink-0 text-[10px] text-slate-500 whitespace-nowrap">
          {formatRelativeTime(
            msg.createdAt,
            storyClock,
            msg.storyClockMinutes,
            msg.storyDateLabel,
          )}
        </span>
        {!msg.isMc && msg.incomingSource && (
          <span className="shrink-0 rounded bg-indigo-500/15 px-1.5 py-0.2 text-[9.5px] font-medium text-indigo-200/90 ring-1 ring-inset ring-indigo-400/25 whitespace-nowrap">
            {getShowbizIncomingSourceLabel(msg.incomingSource)}
          </span>
        )}
        <button
          type="button"
          onClick={() => onToggleLike(groupId, msg.id)}
          aria-label={msg.liked ? 'Bỏ thả tim tin nhắn' : 'Thả tim tin nhắn'}
          aria-pressed={Boolean(msg.liked)}
          title={msg.liked ? 'Bỏ thả tim tin nhắn' : 'Thả tim tin nhắn'}
          className={`inline-flex min-h-[26px] min-w-[26px] shrink-0 items-center justify-center gap-1 rounded-full px-1.5 text-[10px] font-semibold transition-all active:scale-95 ${
            msg.liked
              ? 'bg-rose-500/18 text-rose-200 ring-1 ring-inset ring-rose-400/40 hover:bg-rose-500/28'
              : 'text-slate-500 hover:bg-rose-500/12 hover:text-rose-300'
          }`}
        >
          <Heart
            className={`h-3 w-3 shrink-0 ${
              msg.liked ? 'fill-rose-400 text-rose-400' : ''
            }`}
          />
          {msg.liked && <span className="tabular-nums">1</span>}
        </button>
      </div>
    </div>
  );
});

const ShowbizSocialPostRow = React.memo(function ShowbizSocialPostRow({
  post,
  storyClock,
  mcName,
  mcHandle,
  mcAvatarData,
  authorContact,
  isReacting,
  isAttachingHere,
  attachOpen,
  onDeletePost,
  onOpenLightbox,
  onTriggerPickPostImage,
  onRemoveImage,
  onToggleAttachPanel,
  onCloseAttachPanel,
  onPasteClipboard,
  onPasteFile,
  onNotifyError,
  onToggleLike,
  onToggleShare,
  onRefreshInteractions,
  onBridgeToStory,
  onShareToDm,
  onSubmitComment,
  onOpenArtistProfile,
  onMarkPostCommentsRead,
}: {
  post: ShowbizPhonePost;
  storyClock?: StoryClockState;
  mcName: string;
  mcHandle: string;
  mcAvatarData?: string;
  authorContact?: ShowbizPhoneContact;
  isReacting: boolean;
  isAttachingHere: boolean;
  attachOpen: boolean;
  onDeletePost: (postId: string) => void;
  onOpenLightbox: (url: string) => void;
  onTriggerPickPostImage: (postId: string) => void;
  onRemoveImage: (postId: string) => void;
  onToggleAttachPanel: (postId: string) => void;
  onCloseAttachPanel: () => void;
  onPasteClipboard: (postId: string) => void;
  onPasteFile: (postId: string, file: File) => void;
  onNotifyError: (msg: string) => void;
  onToggleLike: (postId: string) => void;
  onToggleShare: (postId: string) => void;
  onRefreshInteractions: (post: ShowbizPhonePost) => void;
  onBridgeToStory: (post: ShowbizPhonePost) => void;
  onShareToDm: (post: ShowbizPhonePost) => void;
  onSubmitComment: (post: ShowbizPhonePost, commentText: string) => void;
  onOpenArtistProfile: (target: ArtistProfileTarget) => void;
  onMarkPostCommentsRead?: (postId: string) => void;
}) {
  const [localCommentDraft, setLocalCommentDraft] = useState('');
  const localSubmitLockRef = useRef(false);
  useEffect(() => {
    if (!isReacting) {
      localSubmitLockRef.current = false;
    }
  }, [isReacting]);
  const isDramaPost = isShowbizDramaPost(post);
  const accountLabel = post.isMc
    ? 'Main'
    : getShowbizAccountTypeLabel(post.authorType);
  const fCount =
    post.authorFollowers ??
    authorContact?.followers ??
    (!post.isMc
      ? lookupRealWorldCelebrityFollowers(post.authorName)?.followers
      : undefined);
  const fDelta = post.authorFollowerDelta ?? authorContact?.followerDelta;

  const openAuthorProfile = () => {
    onOpenArtistProfile({
      name: post.isMc ? mcName : post.authorName,
      handle: post.isMc ? mcHandle : post.authorHandle,
      contactId: !post.isMc ? post.authorId : undefined,
      avatarData: post.isMc
        ? mcAvatarData || post.authorAvatarData
        : post.authorAvatarData,
      isMc: Boolean(post.isMc),
      roleHint: !post.isMc ? accountLabel : undefined,
    });
  };

  const submitLocalComment = () => {
    const trimmed = localCommentDraft.trim();
    if (!trimmed || isReacting || localSubmitLockRef.current) return;
    localSubmitLockRef.current = true;
    setLocalCommentDraft('');
    onSubmitComment(post, trimmed);
    window.setTimeout(() => {
      localSubmitLockRef.current = false;
    }, 500);
  };

  return (
    <article className="space-y-2.5 rounded-2xl bg-[#131d2f]/95 p-3.5 ring-1 ring-white/[0.08]">
      {/* Post Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={openAuthorProfile}
            className="shrink-0 rounded-full transition-transform active:scale-95 focus:outline-none focus:ring-2 focus:ring-sky-400/50"
            title={`Xem trang cá nhân ${post.isMc ? mcName : post.authorName}`}
            aria-label={`Xem trang cá nhân ${post.isMc ? mcName : post.authorName}`}
          >
            <ContactAvatar
              name={post.isMc ? mcName : post.authorName}
              avatarData={
                post.isMc
                  ? mcAvatarData || post.authorAvatarData
                  : post.authorAvatarData
              }
              size="sm"
              lazy
            />
          </button>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <button
                type="button"
                onClick={openAuthorProfile}
                className="text-left font-bold text-slate-100 hover:text-sky-300 hover:underline focus:outline-none"
                title={`Xem trang cá nhân ${post.isMc ? mcName : post.authorName}`}
              >
                {post.isMc ? mcName : post.authorName}
              </button>
              {post.verified && (
                <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-sky-400" />
              )}
              <span
                className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold ring-1 ring-inset whitespace-nowrap ${
                  post.isMc
                    ? 'bg-sky-500/20 text-sky-200 ring-sky-400/35'
                    : getAccountBadgeClasses(post.authorType)
                }`}
              >
                {accountLabel}
              </span>
              {isDramaPost && (
                <span className="shrink-0 rounded bg-amber-500/14 px-1.5 py-0.5 text-[10px] font-semibold text-amber-200 ring-1 ring-inset ring-amber-400/30 whitespace-nowrap">
                  Drama
                </span>
              )}
              <button
                type="button"
                onClick={openAuthorProfile}
                className="truncate text-[11px] text-slate-400 hover:text-sky-300 focus:outline-none"
              >
                {post.isMc ? mcHandle : post.authorHandle}
              </button>
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-slate-500">
              <span className="whitespace-nowrap">
                {formatRelativeTime(
                  post.createdAt,
                  storyClock,
                  post.storyClockMinutes,
                  post.storyDateLabel,
                  post.storyDayKey,
                )}
              </span>
              {fCount && fCount > 0 ? (
                <span className="inline-flex items-center gap-1 text-slate-400 whitespace-nowrap tabular-nums">
                  <span>·</span>
                  <span>{formatFollowerCount(fCount)} follower</span>
                  {typeof fDelta === 'number' && fDelta !== 0 && (
                    <span
                      title={
                        authorContact?.followerEventReason ||
                        'Biến động follower từ sự kiện gần đây'
                      }
                      className={`inline-flex items-center gap-0.5 font-semibold ${
                        fDelta > 0 ? 'text-emerald-300' : 'text-rose-300'
                      }`}
                    >
                      {fDelta > 0 ? (
                        <TrendingUp className="h-2.5 w-2.5 shrink-0" />
                      ) : (
                        <TrendingDown className="h-2.5 w-2.5 shrink-0" />
                      )}
                      <span>{formatFollowerDelta(fDelta)}</span>
                    </span>
                  )}
                </span>
              ) : null}
              {post.locationTag ? <span>· {post.locationTag}</span> : null}
              {post.lastRefreshedAt ? (
                <span>
                  · Làm mới{' '}
                  {formatRelativeTime(
                    post.lastRefreshedAt,
                    storyClock,
                    post.storyClockMinutes,
                    post.storyDateLabel,
                    post.storyDayKey,
                  )}
                </span>
              ) : null}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onDeletePost(post.id)}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-white/[0.06] hover:text-rose-300"
          title="Xóa bài đăng"
          aria-label="Xóa bài đăng"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Post Body */}
      {post.content && (
        <p className="text-xs leading-relaxed whitespace-pre-wrap text-slate-100">
          {post.content}
        </p>
      )}

      {/* Quoted Shared News Article Card (from News tab "Share về trang cá nhân") */}
      {post.sharedNews && (
        <div className="overflow-hidden rounded-xl border border-white/[0.11] bg-[#0b1222]">
          <div
            className="flex items-center justify-between gap-2 px-3 py-1.5 text-[10.5px] font-semibold text-white/95"
            style={{
              background:
                post.sharedNews.accentGradient ||
                'linear-gradient(135deg, #881337 0%, #be123c 50%, #111827 100%)',
            }}
          >
            <span className="inline-flex items-center gap-1.5 truncate">
              <Newspaper className="h-3 w-3 shrink-0" />
              <span className="truncate">{post.sharedNews.sourceOutlet}</span>
            </span>
            <span className="shrink-0 text-[10px] text-white/80 whitespace-nowrap">
              {post.sharedNews.publishedLabel}
            </span>
          </div>
          <div className="space-y-1 p-2.5">
            <p className="text-xs font-bold leading-snug text-slate-100">
              {post.sharedNews.headline}
            </p>
            {post.sharedNews.subheadline && (
              <p className="line-clamp-2 text-[11px] leading-relaxed text-slate-400">
                {post.sharedNews.subheadline}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Visual Photo Frame (Lifestyle / Studio / Selfie card) */}
      {post.photoFrame && (
        <div
          className="rounded-xl p-3 ring-1 ring-white/[0.1]"
          style={{
            background:
              post.photoFrame.accentGradient ||
              'linear-gradient(135deg, #1e293b 0%, #312e81 55%, #0f172a 100%)',
          }}
        >
          <div className="flex items-center justify-between gap-2 text-[10.5px] font-semibold text-white/85">
            <span>{post.photoFrame.title}</span>
            {post.photoFrame.moodTag && (
              <span className="text-white/75">{post.photoFrame.moodTag}</span>
            )}
          </div>
          <p className="mt-1.5 text-[11.5px] leading-relaxed text-white/95">
            {post.photoFrame.sceneDescription}
          </p>
        </div>
      )}

      {/* Attached Photo inside Post Card */}
      {(post.imageData || post.coverThumbData) && (
        <div className="space-y-1.5">
          <ResolvedPostImage
            src={post.imageData || post.coverThumbData || ''}
            keyHint={`post_img_${post.id}`}
            alt={`Ảnh bài đăng của ${post.isMc ? mcName : post.authorName}`}
            lazy
            onClick={onOpenLightbox}
          />
          <div className="flex flex-wrap items-center justify-between gap-2 px-0.5 text-[11px] text-slate-400">
            <span className="min-w-0 truncate">
              {post.imageCaption
                ? post.imageCaption
                : post.imageUpdatedAt
                  ? `Ảnh đính kèm · ${formatRelativeTime(post.imageUpdatedAt)}`
                  : 'Ảnh đính kèm'}
            </span>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => onTriggerPickPostImage(post.id)}
                disabled={isAttachingHere}
                className="shrink-0 rounded-lg bg-white/[0.06] px-2 py-1 text-[11px] font-medium text-slate-200 hover:bg-white/[0.11] whitespace-nowrap"
              >
                Thay ảnh
              </button>
              <button
                type="button"
                onClick={() => onRemoveImage(post.id)}
                className="shrink-0 rounded-lg bg-white/[0.05] px-2 py-1 text-[11px] font-medium text-slate-400 hover:bg-rose-500/18 hover:text-rose-200 whitespace-nowrap"
              >
                Gỡ ảnh
              </button>
            </div>
          </div>
          {post.imageMeta &&
            (post.imageMeta.objectType ||
              post.imageMeta.colors ||
              post.imageMeta.styleOrMaterial ||
              post.imageMeta.keyDetails) && (
              <div className="rounded-lg bg-[#0c1322] px-2.5 py-1.5 text-[10.5px] leading-snug text-slate-300 ring-1 ring-inset ring-sky-400/15">
                <span className="font-semibold text-sky-300">Chi tiết ảnh (AI/NPC nhận diện): </span>
                <span>{formatVisualImageMetaSummary(post.imageMeta)}</span>
              </div>
            )}
        </div>
      )}

      {/* Inline Paste / Select Photo Drawer for Existing Post */}
      {attachOpen && (
        <div className="space-y-2 rounded-xl bg-[#0d1524] p-2.5 ring-1 ring-sky-400/25">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="min-w-0 font-semibold text-sky-200">
              Gắn / Dán ảnh vào bài đăng này (giữ nguyên bài gốc)
            </span>
            <button
              type="button"
              onClick={onCloseAttachPanel}
              className="shrink-0 rounded p-0.5 text-slate-400 hover:text-slate-200"
              aria-label="Đóng khung gắn ảnh"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onTriggerPickPostImage(post.id)}
              disabled={isAttachingHere}
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg bg-sky-500/20 px-3 text-xs font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/30 hover:bg-sky-500/28 whitespace-nowrap"
            >
              {isAttachingHere ? (
                <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
              ) : (
                <ImagePlus className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>Chọn ảnh từ máy</span>
            </button>
            <button
              type="button"
              onClick={() => onPasteClipboard(post.id)}
              disabled={isAttachingHere}
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg bg-white/[0.07] px-3 text-xs font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.1] hover:bg-white/[0.12] whitespace-nowrap"
            >
              <ClipboardPaste className="h-3.5 w-3.5 shrink-0 text-amber-300" />
              <span>Dán từ Clipboard</span>
            </button>
            <input
              type="text"
              readOnly
              value=""
              onPaste={(e) => {
                const pasted = extractImageFileFromDataTransfer(
                  e.clipboardData,
                );
                if (pasted) {
                  e.preventDefault();
                  onPasteFile(post.id, pasted);
                } else {
                  onNotifyError('Không tìm thấy ảnh trong nội dung vừa dán.');
                }
              }}
              placeholder="Hoặc nhấn vào đây rồi Ctrl+V / Dán ảnh..."
              className="min-h-[36px] min-w-[160px] flex-1 rounded-lg bg-[#141e30] px-2.5 text-[11px] text-slate-200 placeholder:text-slate-400 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-sky-400/50"
            />
          </div>
        </div>
      )}

      {post.hashtags && post.hashtags.length > 0 && (
        <div className="flex flex-wrap gap-x-2 gap-y-1 text-[11px] font-medium text-sky-300">
          {post.hashtags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
      )}

      {/* Action Bar: Likes, Shares, Comments, Attach Photo, Refresh Interactions, Bridge to Story */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onToggleLike(post.id)}
            className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold transition-colors tabular-nums whitespace-nowrap ${
              post.likedByMc
                ? 'bg-rose-500/16 text-rose-200 ring-1 ring-inset ring-rose-400/30'
                : 'bg-white/[0.05] text-slate-300 hover:bg-white/[0.09]'
            }`}
            title="Thích bài viết"
          >
            <Heart
              className={`h-3.5 w-3.5 shrink-0 ${
                post.likedByMc ? 'fill-rose-400 text-rose-400' : ''
              }`}
            />
            <span>{formatCompactCount(post.likes)}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleShare(post.id)}
            className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold transition-colors tabular-nums whitespace-nowrap ${
              post.sharedByMc
                ? 'bg-sky-500/18 text-sky-200 ring-1 ring-inset ring-sky-400/30'
                : 'bg-white/[0.05] text-slate-300 hover:bg-white/[0.09]'
            }`}
            title="Chia sẻ bài viết"
          >
            <Share2 className="h-3.5 w-3.5 shrink-0" />
            <span>{formatCompactCount(post.shares || 0)}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if ((post.unreadCommentCount || 0) > 0) {
                onMarkPostCommentsRead?.(post.id);
              }
            }}
            title={
              (post.unreadCommentCount || 0) > 0
                ? 'Bấm để đánh dấu đã đọc bình luận mới trên bài đăng này'
                : 'Số lượng bình luận'
            }
            className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium tabular-nums whitespace-nowrap transition-colors ${
              (post.unreadCommentCount || 0) > 0
                ? 'bg-rose-500/20 text-rose-100 ring-1 ring-inset ring-rose-400/45 hover:bg-rose-500/30'
                : 'bg-white/[0.04] text-slate-300'
            }`}
          >
            <MessageCircle
              className={`h-3.5 w-3.5 shrink-0 ${
                (post.unreadCommentCount || 0) > 0
                  ? 'text-rose-300'
                  : 'text-sky-300'
              }`}
            />
            <span>{post.comments.length}</span>
            {(post.unreadCommentCount || 0) > 0 && (
              <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[9.5px] font-bold leading-none text-white">
                +{post.unreadCommentCount} mới
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onToggleAttachPanel(post.id)}
            disabled={isAttachingHere}
            className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
              attachOpen || post.imageData
                ? 'bg-indigo-500/18 text-indigo-200 ring-1 ring-inset ring-indigo-400/30'
                : 'bg-white/[0.05] text-slate-300 hover:bg-white/[0.09]'
            }`}
            title="Gắn hoặc dán ảnh trực tiếp vào bài đăng này"
          >
            {isAttachingHere ? (
              <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
            ) : (
              <ImagePlus className="h-3.5 w-3.5 shrink-0" />
            )}
            <span>{post.imageData ? 'Đổi ảnh' : 'Gắn ảnh'}</span>
          </button>

          <button
            type="button"
            onClick={() => onRefreshInteractions(post)}
            disabled={isReacting}
            className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold transition-colors disabled:opacity-45 whitespace-nowrap ${
              post.imageData
                ? 'bg-amber-500/18 text-amber-200 ring-1 ring-inset ring-amber-400/35 hover:bg-amber-500/26'
                : 'bg-white/[0.06] text-slate-200 ring-1 ring-inset ring-white/[0.09] hover:bg-white/[0.11]'
            }`}
            title="Làm mới lượt thích, chia sẻ và bình luận đa nguồn theo nội dung & ảnh đính kèm"
          >
            {isReacting ? (
              <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-sky-300" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5 shrink-0" />
            )}
            <span>Refresh tương tác</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onShareToDm(post)}
            className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl bg-sky-500/16 px-2.5 text-xs font-semibold text-sky-200 ring-1 ring-inset ring-sky-400/30 transition-colors hover:bg-sky-500/24 whitespace-nowrap"
            title="Chia sẻ bài đăng này qua tin nhắn DM"
          >
            <MessageCircle className="h-3.5 w-3.5 shrink-0" />
            <span>Gửi DM</span>
          </button>

          <button
            type="button"
            onClick={() => onBridgeToStory(post)}
            className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl bg-emerald-500/16 px-3 text-xs font-semibold text-emerald-200 ring-1 ring-inset ring-emerald-400/30 transition-colors hover:bg-emerald-500/24 whitespace-nowrap"
          >
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
            <span>
              {post.bridgedToStoryAt ? 'Đưa lại vào truyện' : 'Đưa vào truyện'}
            </span>
          </button>
        </div>
      </div>

      {/* Multi-source Comments */}
      {post.comments.length > 0 && (
        <div className="space-y-2 rounded-xl bg-[#0d1524]/90 p-2.5 ring-1 ring-white/[0.05]">
          <div className="flex items-center justify-between gap-2 border-b border-white/[0.06] pb-1.5 text-[11px]">
            <span className="font-semibold text-slate-300">
              Bình luận ({post.comments.length})
            </span>
            <button
              type="button"
              onClick={() => onRefreshInteractions(post)}
              disabled={isReacting}
              title="Làm mới bình luận bài đăng (giữ nguyên bình luận của bạn)"
              className="inline-flex min-h-[28px] shrink-0 items-center gap-1 rounded-lg bg-white/[0.06] px-2.5 text-[10.5px] font-semibold text-slate-100 ring-1 ring-inset ring-white/[0.1] transition-colors hover:bg-white/[0.12] disabled:opacity-50"
            >
              {isReacting ? (
                <Loader2 className="h-3 w-3 animate-spin text-sky-300" />
              ) : (
                <RefreshCw className="h-3 w-3 text-sky-300" />
              )}
              <span>Reload BL</span>
            </button>
          </div>
          {post.comments.map((cm) => {
            const group = cm.isMc ? 'mc' : cm.authorGroup || 'netizen';
            const badgeText = cm.isMc
              ? 'Main'
              : cm.authorBadge || getShowbizCommentGroupLabel(group);
            const isDirectReply = Boolean(!cm.isMc && (cm.replyToHandle || cm.replyToAuthorName));
            return (
              <div
                key={cm.id}
                className={`flex items-start justify-between gap-2 text-xs leading-relaxed ${
                  cm.isMc
                    ? 'rounded-lg bg-sky-500/10 px-2 py-1.5 ring-1 ring-inset ring-sky-400/20'
                    : isDirectReply
                      ? 'ml-3 rounded-lg border-l-2 border-sky-400/45 bg-white/[0.03] py-1 pr-2 pl-2.5'
                      : ''
                }`}
              >
                <div className="min-w-0 flex-1">
                  {isDirectReply && (
                    <div className="mb-0.5 text-[10px] font-semibold text-sky-300/95">
                      ↳ Trả lời {cm.replyToHandle || cm.replyToAuthorName}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      onOpenArtistProfile({
                        name: cm.isMc ? mcName : cm.authorName,
                        handle: cm.isMc ? mcHandle : cm.authorHandle,
                        contactId:
                          !cm.isMc && cm.authorId && cm.authorId !== 'mc'
                            ? cm.authorId
                            : undefined,
                        isMc: Boolean(cm.isMc),
                        roleHint: badgeText,
                      })
                    }
                    className={`text-left font-semibold hover:underline focus:outline-none ${
                      cm.isMc
                        ? 'text-sky-300'
                        : 'text-slate-100 hover:text-sky-300'
                    }`}
                    title={`Xem trang cá nhân ${cm.isMc ? mcName : cm.authorName}`}
                  >
                    {cm.isMc ? mcName : cm.authorName}
                  </button>
                  {(cm.isMc ? mcHandle : cm.authorHandle) && (
                    <span className="ml-1 text-[10.5px] font-medium text-slate-400">
                      {cm.isMc ? mcHandle : cm.authorHandle}
                    </span>
                  )}
                  <span
                    className={`ml-1.5 inline-block rounded px-1.5 py-0.2 align-middle text-[10px] font-medium ring-1 ring-inset ${getCommentBadgeClasses(group)}`}
                  >
                    {badgeText}
                  </span>
                  <span className="text-slate-500">: </span>
                  <span className="text-slate-300">{cm.text}</span>
                </div>
                {typeof cm.likes === 'number' && cm.likes > 0 && (
                  <span className="shrink-0 pt-0.5 text-[10px] text-slate-500 tabular-nums">
                    ♥ {formatCompactCount(cm.likes)}
                  </span>
                )}
              </div>
            );
          })}
          {isReacting && (
            <div className="flex items-center gap-1.5 px-1 pt-0.5 text-[10.5px] text-sky-300/90">
              <Loader2 className="h-3 w-3 animate-spin shrink-0" />
              <span>Đang tải phản hồi mới từ NPC &amp; cộng đồng mạng...</span>
            </div>
          )}
        </div>
      )}

      {/* Inline MC Comment Input */}
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={localCommentDraft}
          disabled={isReacting}
          onChange={(e) => setLocalCommentDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              submitLocalComment();
            }
          }}
          placeholder={`Bình luận với tư cách ${mcName} (${mcHandle})...`}
          className="min-h-[40px] min-w-0 flex-1 rounded-xl bg-[#0d1524] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none focus:ring-sky-400/50 disabled:opacity-60"
        />
        <button
          type="button"
          onClick={submitLocalComment}
          disabled={!localCommentDraft.trim() || isReacting}
          className="inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-xl bg-white/[0.07] px-3.5 text-xs font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.1] hover:bg-white/[0.12] disabled:opacity-40 whitespace-nowrap"
        >
          {isReacting ? <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-300" /> : 'Gửi'}
        </button>
      </div>
    </article>
  );
});

export const ShowbizPhonePanel: React.FC<ShowbizPhonePanelProps> = React.memo(({
  isVisible = true,
  state,
  requestedTab,
  onClearRequestedTab,
  onUpdatePhone,
  onUpdatePhoneAiConfig,
  onApplyRootState,
  onUpdateMemory,
  onAdvanceStoryClock,
  onBridgeToStory,
  onReturnToStory,
  onShowBanner,
}) => {
  const stateRef = useRef(state);
  stateRef.current = state;

  // Instant Shell Render: paint Frame 1 immediately with O(1) in-memory data,
  // then hydrate heavy migrations / junk filters / leaderboard rebuilds after 50ms (or idle).
  const [shellReady, setShellReady] = useState(false);
  useEffect(() => {
    if (shellReady) return;
    let cancelled = false;
    const activate = () => {
      if (!cancelled) setShellReady(true);
    };
    if (isVisible) {
      const timer = window.setTimeout(activate, 50);
      return () => {
        cancelled = true;
        window.clearTimeout(timer);
      };
    }
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      const id = win.requestIdleCallback(activate, { timeout: 1200 });
      return () => {
        cancelled = true;
        win.cancelIdleCallback?.(id);
      };
    }
    const timer = window.setTimeout(activate, 350);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [isVisible, shellReady]);

  const defaultPhoneRef = useRef<ShowbizPhoneState | null>(null);
  const rawPhone = state.showbizPhone;
  const phone = useMemo<ShowbizPhoneState>(() => {
    if (!rawPhone) {
      if (!defaultPhoneRef.current) {
        defaultPhoneRef.current = createDefaultShowbizPhoneState();
      }
      return defaultPhoneRef.current;
    }
    if (
      Array.isArray(rawPhone.contacts) &&
      Array.isArray(rawPhone.posts) &&
      Array.isArray(rawPhone.groups) &&
      rawPhone.dmThreads &&
      typeof rawPhone.dmThreads === 'object'
    ) {
      return rawPhone;
    }
    return {
      ...createDefaultShowbizPhoneState(),
      ...rawPhone,
      contacts: Array.isArray(rawPhone.contacts) ? rawPhone.contacts : [],
      posts: Array.isArray(rawPhone.posts) ? rawPhone.posts : [],
      groups: Array.isArray(rawPhone.groups) ? rawPhone.groups : [],
      dmThreads:
        rawPhone.dmThreads && typeof rawPhone.dmThreads === 'object'
          ? rawPhone.dmThreads
          : {},
    };
  }, [rawPhone]);
  const autoSaveMemoryEnabled = phone.autoSaveNpcMemory !== false;
  const hideDrama = Boolean(phone.hideDrama);
  const mcProfile = useMemo(
    () => getShowbizMcProfile(state),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      state.player,
      state.companions,
      state.activeCompanionId,
      state.activeStoryCompanionId,
      state.portraitBank?.portraits,
      phone.customDisplayName,
      phone.customHandle,
    ],
  );
  const protectedMainKeys = useMemo(
    () => buildShowbizProtectedMainKeys(state),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      state.player?.name,
      mcProfile.realName,
      mcProfile.name,
      mcProfile.handle,
      phone.customDisplayName,
      phone.customHandle,
    ],
  );
  const extraWorkTitleKeys = useMemo(
    () => buildShowbizWorkTitleKeys(phone),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [phone.musicReleases, phone.trendingVideos, phone.economy?.billboard, phone.economy?.melon],
  );
  const sanitizedPostsResult = useMemo(() => {
    if (!shellReady) {
      return {
        posts: phone.posts,
        removedPostsCount: 0,
        removedCommentsCount: 0,
      };
    }
    return cleanJunkShowbizPosts(phone.posts, {
      protectedMainKeys,
      extraWorkTitleKeys,
    });
  }, [shellReady, phone.posts, protectedMainKeys, extraWorkTitleKeys]);
  const cleanPosts = sanitizedPostsResult.posts;
  const dramaPostCount = useMemo(
    () => (shellReady ? cleanPosts.filter((p) => isShowbizDramaPost(p)).length : 0),
    [shellReady, cleanPosts],
  );
  const visiblePosts = useMemo(
    () =>
      hideDrama
        ? cleanPosts.filter((p) => !isShowbizDramaPost(p))
        : cleanPosts,
    [cleanPosts, hideDrama],
  );
  const hiddenDramaCount = Math.max(0, cleanPosts.length - visiblePosts.length);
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
  const activeRegionMeta = useMemo(
    () => getShowbizRegionMeta(activeRegion),
    [activeRegion],
  );
  const creatorAudienceSnapshot = useMemo(() => {
    if (!shellReady) {
      const existingStats = phone.creatorStats;
      const existingBoard = phone.youtubeSubLeaderboard || [];
      const mainEntry = existingBoard.find((c) => c.isMain);
      return {
        creatorStats: existingStats || {
          instaFollowers: 0,
          instaDelta: 0,
          youtubeSubscribers: 0,
          youtubeDelta: 0,
          spotifyMonthlyListeners: 0,
          spotifyDelta: 0,
          totalVideoViews: 0,
          lastSyncedAt: 0,
        },
        leaderboard: existingBoard,
        mainRankInTop100: mainEntry?.rank ?? null,
        mainMilestone: {
          badgeLabel: mainEntry ? `#${mainEntry.rank}` : 'Tân binh',
        },
      };
    }
    return syncYoutubeSubLeaderboard(stateRef.current, phone);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    shellReady,
    phone.creatorStats,
    phone.youtubeSubLeaderboard,
    phone.musicReleases,
    phone.posts,
    phone.contacts,
    phone.activeRegion,
    state.player?.name,
    state.player?.region,
    state.player?.startingStats,
    state.world?.region,
    state.turns?.length,
    state.memory?.entries?.length,
    phone.customDisplayName,
    phone.customHandle,
  ]);
  const creatorStats = creatorAudienceSnapshot.creatorStats;
  const mainYoutubeSubRank = creatorAudienceSnapshot.mainRankInTop100;
  // Compute diagnostics count asynchronously in idle time so renders and button taps stay <16ms
  const [diagnosticIssueCount, setDiagnosticIssueCount] = useState(0);
  useEffect(() => {
    if (!isVisible || !shellReady) return;
    let cancelled = false;
    const computeDiag = () => {
      if (cancelled) return;
      const count = runShowbizDiagnostics(stateRef.current, phone).filter(
        (item) => item.severity !== 'ok',
      ).length;
      setDiagnosticIssueCount((prev) => (prev === count ? prev : count));
    };
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      const id = win.requestIdleCallback(computeDiag, { timeout: 700 });
      return () => {
        cancelled = true;
        win.cancelIdleCallback?.(id);
      };
    }
    const timer = window.setTimeout(computeDiag, 200);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    isVisible,
    shellReady,
    activeRegion,
    phone,
    phone.contacts,
    phone.posts,
    phone.youtubeSubLeaderboard,
    phone.spotifyCharts,
    phone.economy,
    phone.newsArticles,
    phone.creatorStats,
    phone.musicReleases,
  ]);
  const runtime = useMemo(
    () => resolveShowbizPhoneRuntimeSummary(state.config),
    [state.config],
  );

  const [activeTab, setActiveTab] = useState<PhoneTab>(
    requestedTab?.tab || 'home',
  );
  const [preselectedDistributorWavId, setPreselectedDistributorWavId] =
    useState<string | null>(null);
  const [requestedFlagshipHouseId, setRequestedFlagshipHouseId] =
    useState<string | null>(null);
  const [flagshipAccountMode, setFlagshipAccountMode] =
    useState<ShowbizBankAccountMode | null>(null);
  const handleOpenFlagshipShop = useCallback((houseId?: string) => {
    setRequestedFlagshipHouseId(houseId || null);
    setActiveTab('flagship_shop');
  }, []);
  const activeTabRef = useRef<PhoneTab>(activeTab);
  activeTabRef.current = activeTab;
  const mainTabsRef = useScrollActiveTabIntoView(activeTab);
  const mainTabsDrag = useHorizontalDragScroll(mainTabsRef);
  const headerToolsDrag = useHorizontalDragScroll();
  const superstarStripDrag = useHorizontalDragScroll();
  const phoneScrollRef = useRef<HTMLDivElement | null>(null);
  const savedSocialScrollTopRef = useRef<number>(0);
  const [headerToolsExpanded, setHeaderToolsExpanded] = useState(false);
  const [mcProfileExpanded, setMcProfileExpanded] = useState(false);
  const [dmSharePayload, setDmSharePayload] = useState<{
    title: string;
    summary: string;
    kind: 'news' | 'video' | 'post';
  } | null>(null);
  const [dmShareSearch, setDmShareSearch] = useState('');
  const [dmShareNote, setDmShareNote] = useState('');
  const [socialRosterSearch, setSocialRosterSearch] = useState('');
  const [celebRelExpanded, setCelebRelExpanded] = useState(true);
  const [celebRelFilter, setCelebRelFilter] = useState<
    'all' | ShowbizCelebrityRelationshipStatus
  >('all');
  const [celebRelSearch, setCelebRelSearch] = useState('');
  const mountTimestampRef = useRef<number>(Date.now());
  const reloadThreadsProcessedRef = useRef<boolean>(false);
  const [selectedArtistProfile, setSelectedArtistProfile] =
    useState<ArtistProfileTarget | null>(null);
  const [contractToast, setContractToast] = useState<{
    offer: ShowbizContractItem;
    count: number;
    reason?: string;
  } | null>(null);
  const contractToastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!requestedTab?.tab) return;
    setActiveTab(requestedTab.tab);
    setSelectedArtistProfile(null);
    onClearRequestedTab?.();
  }, [requestedTab?.nonce, requestedTab?.tab, onClearRequestedTab]);

  useEffect(() => {
    if (activeTab !== 'social' && selectedArtistProfile) {
      setSelectedArtistProfile(null);
    }
  }, [activeTab, selectedArtistProfile]);

  useEffect(() => {
    return () => {
      if (contractToastTimerRef.current !== null) {
        window.clearTimeout(contractToastTimerRef.current);
      }
    };
  }, []);

  const showContractOfferToast = useCallback(
    (offer: ShowbizContractItem, count: number, reason?: string) => {
      if (contractToastTimerRef.current !== null) {
        window.clearTimeout(contractToastTimerRef.current);
      }
      setContractToast({ offer, count, reason });
      contractToastTimerRef.current = window.setTimeout(() => {
        setContractToast(null);
        contractToastTimerRef.current = null;
      }, 5600);
    },
    [],
  );

  const [requestedMarketSubTab, setRequestedMarketSubTab] =
    useState<MarketSubTab | null>(null);
  const handleOpenStocks = useCallback(() => {
    setRequestedMarketSubTab('stock');
    setActiveTab('charts_market');
  }, []);
  const handleClearRequestedMarketSubTab = useCallback(() => {
    setRequestedMarketSubTab(null);
  }, []);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [fixAssistantOpen, setFixAssistantOpen] = useState(false);
  const [wallpaperPanelOpen, setWallpaperPanelOpen] = useState(false);
  const [wallpaperUploading, setWallpaperUploading] = useState(false);

  // Incoming Messages (Chủ động nhắn tới) state — strictly on-demand, zero background API calls
  const [incomingPanelOpen, setIncomingPanelOpen] = useState(false);
  const [incomingFocus, setIncomingFocus] = useState<ShowbizIncomingFocus>('all');
  const incomingFocusTabsRef = useScrollActiveTabIntoView(incomingFocus);
  const incomingFocusTabsDrag = useHorizontalDragScroll(incomingFocusTabsRef);
  const [incomingLoading, setIncomingLoading] = useState(false);

  // Dynamic Wallpaper + Economy (Charts, Stocks/Crypto, Bank & Business) scoped per save
  const latestTurnForWallpaper = state.turns?.length
    ? state.turns[state.turns.length - 1]
    : null;
  const resolvedWallpaper = useMemo(
    () => resolveShowbizWallpaper(state, phone),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      phone.wallpaper,
      state.world,
      state.memory?.storyClock,
      latestTurnForWallpaper,
      state.turns?.length,
    ],
  );
  const { resolvedUrl: resolvedCustomWallpaperUrl } = useResolvedMediaUrl(
    resolvedWallpaper.customImageData,
    {
      keyHint: `sb_wp_${mcProfile.realName}`,
      pageIndex: null,
      kind: 'misc',
      enabled:
        resolvedWallpaper.mode === 'custom' &&
        Boolean(resolvedWallpaper.customImageData),
    },
  );
  const economy = useMemo(() => {
    if (!shellReady) {
      if (phone.economy) {
        return {
          ...EMPTY_SHELL_ECONOMY,
          ...phone.economy,
          billboard: Array.isArray(phone.economy.billboard)
            ? phone.economy.billboard
            : [],
          melon: Array.isArray(phone.economy.melon) ? phone.economy.melon : [],
          marketAssets: Array.isArray(phone.economy.marketAssets)
            ? phone.economy.marketAssets
            : [],
          holdings: Array.isArray(phone.economy.holdings)
            ? phone.economy.holdings
            : [],
          transactions: Array.isArray(phone.economy.transactions)
            ? phone.economy.transactions
            : [],
          ventures: Array.isArray(phone.economy.ventures)
            ? phone.economy.ventures
            : [],
          contracts: Array.isArray(phone.economy.contracts)
            ? phone.economy.contracts
            : [],
          eventInvitations: Array.isArray(phone.economy.eventInvitations)
            ? phone.economy.eventInvitations
            : [],
        };
      }
      return EMPTY_SHELL_ECONOMY;
    }
    return ensureShowbizEconomyState(state, phone);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    shellReady,
    phone.economy,
    phone.posts,
    phone.contacts,
    state.player,
    state.world,
    state.turns?.length,
  ]);
  const netWorthSummary = useMemo(
    () => computeShowbizNetWorthSummary(economy),
    [economy],
  );
  const unreadContractOffersCount = useMemo(
    () =>
      countUnreadContractOffers(economy) +
      countUnreadEventInvitations(economy),
    [economy],
  );
  const socialEcosystemCelebrities = useMemo(
    () =>
      shellReady && activeTab === 'social'
        ? collectSocialEcosystemCelebrities(state, phone, economy)
        : [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      shellReady,
      activeTab,
      phone.contacts,
      phone.posts,
      phone.youtubeSubLeaderboard,
      phone.spotifyCharts,
      phone.artistAvatarUrls,
      phone.customMcAvatarData,
      economy.billboard,
      economy.melon,
      economy.contracts,
      state.portraitBank?.portraits,
    ],
  );

  const filteredSocialCelebrities = useMemo(() => {
    const q = socialRosterSearch.trim().toLowerCase();
    if (!q) return socialEcosystemCelebrities;
    return socialEcosystemCelebrities.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.handle || '').toLowerCase().includes(q) ||
        (c.subtitle || '').toLowerCase().includes(q),
    );
  }, [socialEcosystemCelebrities, socialRosterSearch]);

  const celebrityRelationships = useMemo(
    () => phone.celebrityRelationships || [],
    [phone.celebrityRelationships],
  );
  const celebRelCounts = useMemo(() => {
    const counts = {
      all: celebrityRelationships.length,
      public_dating: 0,
      rumored_dating: 0,
      married_engaged: 0,
      single_private: 0,
    };
    for (const r of celebrityRelationships) {
      if (r.status in counts) {
        counts[r.status] += 1;
      }
    }
    return counts;
  }, [celebrityRelationships]);
  const filteredCelebrityRelationships = useMemo(() => {
    const q = celebRelSearch.trim().toLowerCase();
    return celebrityRelationships.filter((r) => {
      if (celebRelFilter !== 'all' && r.status !== celebRelFilter) return false;
      if (!q) return true;
      const hay = `${r.artistName} ${r.artistHandle || ''} ${r.partnerName || ''} ${r.headline} ${r.detail}`.toLowerCase();
      return hay.includes(q);
    });
  }, [celebRelFilter, celebRelSearch, celebrityRelationships]);

  // Auto-sync external celebrity dating/rumor/marriage statuses once per in-game day (and expand legacy saves with <30 stars)
  const lastCelebRelAutoSyncRef = useRef<string>('');
  useEffect(() => {
    if (!isVisible || !shellReady || activeTab !== 'social') return;
    const sc = state.memory?.storyClock;
    const dayKey = sc
      ? getStoryClockStamp(sc).dayKey
      : `turns_${Math.floor((state.turns?.length || 0) / 4)}`;
    const hasSeed = (phone.celebrityRelationships?.length || 0) >= 30;
    const syncedAlready =
      hasSeed && phone.lastCelebrityRelationshipDayKey === dayKey;
    const guardKey = `${dayKey}|${hasSeed ? '1' : '0'}`;
    if (syncedAlready || lastCelebRelAutoSyncRef.current === guardKey) return;
    lastCelebRelAutoSyncRef.current = guardKey;
    onUpdatePhone((prev) => {
      const res = syncCelebrityRelationshipsWithWorld(state, prev, {
        forceNewUpdate: false,
        publishGossipPost: true,
      });
      return res.nextPhone;
    });
  }, [
    activeTab,
    isVisible,
    onUpdatePhone,
    phone.celebrityRelationships?.length,
    phone.lastCelebrityRelationshipDayKey,
    shellReady,
    state,
  ]);

  // On page reload / fresh mount: automatically spawn Threads rumor discussions for rapid likes saved prior to reload
  useEffect(() => {
    if (!shellReady || reloadThreadsProcessedRef.current) return;
    const preReloadPending = (phone.rapidLikeEvents || []).some(
      (ev) =>
        !ev.processedToThreads &&
        ev.count >= 2 &&
        ev.lastAt <= mountTimestampRef.current,
    );
    reloadThreadsProcessedRef.current = true;
    if (!preReloadPending) return;
    let spawnedSummary = '';
    onUpdatePhone((prev) => {
      const res = processPendingRapidLikesIntoThreads(state, prev, 'reload');
      if (res.spawnedPosts.length > 0) {
        spawnedSummary = res.summary;
        return res.nextPhone;
      }
      return prev;
    });
    if (spawnedSummary) {
      onShowBanner?.(spawnedSummary, 'info');
    }
  }, [onShowBanner, onUpdatePhone, phone.rapidLikeEvents, shellReady, state]);

  const handleRefreshCelebrityRelationships = useCallback(() => {
    let summaryText = '';
    onUpdatePhone((prev) => {
      const res = syncCelebrityRelationshipsWithWorld(state, prev, {
        forceNewUpdate: true,
        publishGossipPost: true,
      });
      summaryText = res.summary;
      return res.nextPhone;
    });
    if (summaryText) {
      onShowBanner?.(summaryText, 'info');
    }
  }, [onShowBanner, onUpdatePhone, state]);

  const handlePublishCelebrityRelationshipToFeed = useCallback(
    (recordId: string) => {
      let msg = '';
      let isErr = false;
      onUpdatePhone((prev) => {
        const res = publishCelebrityRelationshipPost(state, prev, recordId);
        if (!res.ok) {
          msg = res.error;
          isErr = true;
          return prev;
        }
        msg = 'Đã đăng tin đời tư sao lên bảng tin MXH Showbiz.';
        return res.nextPhone;
      });
      if (msg) {
        onShowBanner?.(msg, isErr ? 'err' : 'info');
      }
    },
    [onShowBanner, onUpdatePhone, state],
  );

  const [openCelebRelCommentsId, setOpenCelebRelCommentsId] = useState<
    string | null
  >(null);
  const [editingCelebRelKey, setEditingCelebRelKey] = useState<string | null>(
    null,
  );
  const [celebRelEditStatus, setCelebRelEditStatus] =
    useState<ShowbizCelebrityRelationshipStatus>('single_private');
  const [celebRelEditPartner, setCelebRelEditPartner] = useState('');
  const [celebRelEditHeadline, setCelebRelEditHeadline] = useState('');
  const [celebRelEditClearStoryTag, setCelebRelEditClearStoryTag] =
    useState(false);
  const [celebRelEditLocked, setCelebRelEditLocked] = useState(true);
  const [celebRelCommentDrafts, setCelebRelCommentDrafts] = useState<
    Record<string, string>
  >({});
  const [reloadingCelebRelId, setReloadingCelebRelId] = useState<string | null>(
    null,
  );
  const [submittingCelebRelId, setSubmittingCelebRelId] = useState<string | null>(
    null,
  );
  const reloadingCelebRelRef = useRef<string | null>(null);
  const submittingCelebRelRef = useRef<string | null>(null);
  const [celebRelReloadNonce, setCelebRelReloadNonce] = useState<
    Record<string, number>
  >({});
  const [celebRelLiveComments, setCelebRelLiveComments] = useState<
    Record<string, ShowbizMusicComment[]>
  >({});

  const handleOpenEditCelebRel = useCallback(
    (rec: ShowbizCelebrityRelationshipRecord, celebKey: string) => {
      if (editingCelebRelKey === celebKey) {
        setEditingCelebRelKey(null);
        return;
      }
      const hasStoryTag = /\(cập nhật từ mạch truyện\)/i.test(rec.headline || '');
      setEditingCelebRelKey(celebKey);
      setCelebRelEditStatus(rec.status);
      setCelebRelEditPartner(rec.partnerName || '');
      setCelebRelEditHeadline(hasStoryTag ? '' : rec.headline || '');
      setCelebRelEditClearStoryTag(hasStoryTag || rec.sourceOrigin === 'story');
      setCelebRelEditLocked(rec.manualLocked !== false);
    },
    [editingCelebRelKey],
  );

  const handleSaveEditCelebRel = useCallback(
    (rec: ShowbizCelebrityRelationshipRecord) => {
      let msg = '';
      let isErr = false;
      onUpdatePhone((prev) => {
        const res = updateCelebrityRelationshipManually(state, prev, rec.id, {
          status: celebRelEditStatus,
          partnerName:
            celebRelEditStatus === 'single_private' ? '' : celebRelEditPartner,
          headline: celebRelEditHeadline,
          clearStoryTag: celebRelEditClearStoryTag,
          manualLocked: celebRelEditLocked,
        });
        if (!res.ok) {
          msg = res.error;
          isErr = true;
          return prev;
        }
        msg = celebRelEditLocked
          ? `Đã cập nhật & khóa trạng thái của ${rec.artistName} (hệ thống sẽ không tự ghi đè).`
          : `Đã cập nhật trạng thái của ${rec.artistName}.`;
        return res.nextPhone;
      });
      setEditingCelebRelKey(null);
      if (msg) {
        onShowBanner?.(msg, isErr ? 'err' : 'info');
      }
    },
    [
      celebRelEditClearStoryTag,
      celebRelEditHeadline,
      celebRelEditLocked,
      celebRelEditPartner,
      celebRelEditStatus,
      onShowBanner,
      onUpdatePhone,
      state,
    ],
  );

  const handleRestoreDefaultCelebRel = useCallback(
    (rec: ShowbizCelebrityRelationshipRecord) => {
      let msg = '';
      let isErr = false;
      onUpdatePhone((prev) => {
        const res = restoreCelebrityRelationshipDefault(
          state,
          prev,
          rec.id,
          true,
        );
        if (!res.ok) {
          msg = res.error;
          isErr = true;
          return prev;
        }
        msg = `Đã khôi phục mặc định & khóa trạng thái cho ${rec.artistName}.`;
        return res.nextPhone;
      });
      setEditingCelebRelKey(null);
      if (msg) {
        onShowBanner?.(msg, isErr ? 'err' : 'info');
      }
    },
    [onShowBanner, onUpdatePhone, state],
  );

  const handleToggleLockCelebRel = useCallback(
    (rec: ShowbizCelebrityRelationshipRecord) => {
      let msg = '';
      let isErr = false;
      onUpdatePhone((prev) => {
        const res = toggleCelebrityRelationshipLock(prev, rec.id);
        if (!res.ok) {
          msg = res.error;
          isErr = true;
          return prev;
        }
        msg = res.locked
          ? `Đã khóa trạng thái của ${res.artistName} — không tự ghi đè khi qua lượt.`
          : `Đã mở khóa trạng thái của ${res.artistName}.`;
        return res.nextPhone;
      });
      if (msg) {
        onShowBanner?.(msg, isErr ? 'err' : 'info');
      }
    },
    [onShowBanner, onUpdatePhone],
  );

  const getCelebRelKey = useCallback(
    (rec: Pick<ShowbizCelebrityRelationshipRecord, 'id' | 'artistName'>) =>
      normalizeCharacterKey(rec.artistName) || rec.id,
    [],
  );

  const isSameCelebRelRecord = useCallback(
    (
      a: Pick<ShowbizCelebrityRelationshipRecord, 'id' | 'artistName'>,
      b: Pick<ShowbizCelebrityRelationshipRecord, 'id' | 'artistName'>,
    ) => {
      if (a.id === b.id) return true;
      const ak = normalizeCharacterKey(a.artistName);
      const bk = normalizeCharacterKey(b.artistName);
      return Boolean(ak && bk && ak === bk);
    },
    [],
  );

  const celebRelScopeKey = `${state.activeSlotId || 'active'}|${state.activeStoryCompanionId || 'main'}`;
  useEffect(() => {
    setCelebRelLiveComments({});
    setOpenCelebRelCommentsId(null);
  }, [celebRelScopeKey]);

  useEffect(() => {
    setCelebRelLiveComments((prev) => {
      const keys = Object.keys(prev);
      if (keys.length === 0) return prev;
      let changed = false;
      const next: Record<string, ShowbizMusicComment[]> = { ...prev };
      const sigOf = (arr: ShowbizMusicComment[]) =>
        arr
          .map((c) => `${c.id}:${c.likes || 0}:${(c.replies || []).length}`)
          .join('|');
      for (const k of keys) {
        const liveList = prev[k];
        const persisted = (phone.celebrityRelationships || []).find(
          (r) => (normalizeCharacterKey(r.artistName) || r.id) === k,
        );
        if (
          persisted?.comments &&
          liveList &&
          persisted.comments.length === liveList.length &&
          sigOf(persisted.comments) === sigOf(liveList)
        ) {
          delete next[k];
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [phone.celebrityRelationships]);

  const resolveCelebRelComments = useCallback(
    (rec: ShowbizCelebrityRelationshipRecord): ShowbizMusicComment[] => {
      const key = getCelebRelKey(rec);
      const live = celebRelLiveComments[key];
      if (live && live.length > 0) return live;
      return Array.isArray(rec.comments) ? rec.comments : [];
    },
    [celebRelLiveComments, getCelebRelKey],
  );

  const handleToggleCelebRelComments = useCallback(
    (rec: ShowbizCelebrityRelationshipRecord) => {
      const key = getCelebRelKey(rec);
      const isCurrentlyOpen = openCelebRelCommentsId === key;
      const nextOpen = isCurrentlyOpen ? null : key;
      setOpenCelebRelCommentsId(nextOpen);

      if (nextOpen) {
        const currentComments = resolveCelebRelComments(rec);
        if (currentComments.length === 0) {
          const seeded = generateCelebrityRelationshipComments(
            stateRef.current,
            rec,
            0,
          );
          setCelebRelLiveComments((prev) => ({ ...prev, [key]: seeded }));
          onUpdatePhone((prev) => {
            const list = prev.celebrityRelationships || [];
            let matched = false;
            const updatedList = list.map((r) => {
              if (!isSameCelebRelRecord(r, rec)) return r;
              matched = true;
              return {
                ...r,
                comments:
                  r.comments && r.comments.length > 0 ? r.comments : seeded,
              };
            });
            return {
              ...prev,
              celebrityRelationships: matched
                ? updatedList
                : [{ ...rec, comments: seeded }, ...updatedList],
              stateRevision: (prev.stateRevision || 0) + 1,
            };
          });
        }
      }
    },
    [
      getCelebRelKey,
      isSameCelebRelRecord,
      onUpdatePhone,
      openCelebRelCommentsId,
      resolveCelebRelComments,
    ],
  );

  const handleReloadCelebRelComments = useCallback(
    async (rec: ShowbizCelebrityRelationshipRecord) => {
      const key = getCelebRelKey(rec);
      if (reloadingCelebRelRef.current === key || submittingCelebRelRef.current === key) {
        return;
      }
      reloadingCelebRelRef.current = key;
      const nextNonce = (celebRelReloadNonce[key] || 0) + 1;
      setReloadingCelebRelId(key);
      setCelebRelReloadNonce((prev) => ({ ...prev, [key]: nextNonce }));
      setOpenCelebRelCommentsId(key);

      try {
        const persistedRec = (
          stateRef.current.showbizPhone?.celebrityRelationships || []
        ).find((r) => isSameCelebRelRecord(r, rec));
        const liveOrPersisted =
          celebRelLiveComments[key]?.length
            ? celebRelLiveComments[key]
            : persistedRec?.comments?.length
              ? persistedRec.comments
              : resolveCelebRelComments(rec);
        const currentComments = dedupeCelebrityRelationshipComments(
          liveOrPersisted,
          36,
        );
        const baseRec: ShowbizCelebrityRelationshipRecord = {
          ...(persistedRec || rec),
          comments: currentComments,
        };
        const result = await refreshCelebrityRelationshipCommentsWithAi(
          stateRef.current,
          baseRec,
          nextNonce,
          { mode: 'reload' },
        );
        const nextComments = result.comments;

        setCelebRelLiveComments((prev) => ({ ...prev, [key]: nextComments }));

        onUpdatePhone((prev) => {
          const list = prev.celebrityRelationships || [];
          let matched = false;
          const updatedList = list.map((r) => {
            if (!isSameCelebRelRecord(r, rec)) return r;
            matched = true;
            const prevMc = (r.comments || []).filter((c) => c.isMc);
            const finalComments = dedupeCelebrityRelationshipComments(
              [...nextComments, ...prevMc],
              36,
            );
            return {
              ...r,
              comments: finalComments,
            };
          });
          return {
            ...prev,
            celebrityRelationships: matched
              ? updatedList
              : [{ ...rec, comments: nextComments }, ...updatedList],
            stateRevision: (prev.stateRevision || 0) + 1,
          };
        });

        onShowBanner?.(
          result.keptMcCount > 0 && result.addedRepliesCount > 0
            ? `Đã làm mới bình luận & thêm +${result.addedRepliesCount} phản hồi trực tiếp cho bình luận của bạn.`
            : result.keptMcCount > 0
              ? `Đã làm mới +${result.addedAudienceCount} bình luận tin đời tư sao (giữ nguyên ${result.keptMcCount} bình luận của bạn).`
              : `Đã làm mới +${Math.max(1, result.addedAudienceCount)} bình luận tin đời tư sao mới nhất.`,
          'info',
        );
      } finally {
        if (reloadingCelebRelRef.current === key) {
          reloadingCelebRelRef.current = null;
        }
        setReloadingCelebRelId((cur) => (cur === key ? null : cur));
      }
    },
    [
      celebRelLiveComments,
      celebRelReloadNonce,
      getCelebRelKey,
      isSameCelebRelRecord,
      onShowBanner,
      onUpdatePhone,
      resolveCelebRelComments,
    ],
  );

  const handleAddCelebRelComment = useCallback(
    async (rec: ShowbizCelebrityRelationshipRecord) => {
      const key = getCelebRelKey(rec);
      if (submittingCelebRelRef.current === key || reloadingCelebRelRef.current === key) {
        return;
      }
      const text = (celebRelCommentDrafts[key] || '').trim();
      if (!text) return;

      submittingCelebRelRef.current = key;
      setSubmittingCelebRelId(key);

      const now = Date.now();
      const mcComment: ShowbizMusicComment = {
        id: `sb_rel_mc_${now}_${Math.random().toString(36).slice(2, 6)}`,
        authorName: mcProfile.name,
        authorHandle: mcProfile.handle,
        tone: 'npc',
        badgeLabel: 'Bạn',
        text,
        likes: 1,
        likedByMc: true,
        createdAt: now,
        storyTimeLabel: getStoryClockCompactLabel(stateRef.current),
        isMc: true,
      };

      const persistedRec = (
        stateRef.current.showbizPhone?.celebrityRelationships || []
      ).find((r) => isSameCelebRelRecord(r, rec));
      const existingLocal = celebRelLiveComments[key]?.length
        ? celebRelLiveComments[key]
        : persistedRec?.comments?.length
          ? persistedRec.comments
          : resolveCelebRelComments(rec);
      const baseExisting =
        existingLocal.length > 0
          ? existingLocal
          : generateCelebrityRelationshipComments(stateRef.current, rec, 0);
      const optimisticComments = dedupeCelebrityRelationshipComments(
        [mcComment, ...baseExisting],
        36,
      );

      setCelebRelLiveComments((prev) => ({
        ...prev,
        [key]: optimisticComments,
      }));
      setCelebRelCommentDrafts((prev) => ({ ...prev, [key]: '' }));
      setOpenCelebRelCommentsId(key);

      onUpdatePhone((prev) => {
        const list = prev.celebrityRelationships || [];
        let matched = false;
        const updatedList = list.map((r) => {
          if (!isSameCelebRelRecord(r, rec)) return r;
          matched = true;
          const persistedExisting =
            r.comments && r.comments.length > 0
              ? r.comments
              : baseExisting;
          return {
            ...r,
            comments: dedupeCelebrityRelationshipComments(
              [mcComment, ...persistedExisting],
              36,
            ),
          };
        });
        return {
          ...prev,
          celebrityRelationships: matched
            ? updatedList
            : [{ ...rec, comments: optimisticComments }, ...updatedList],
          stateRevision: (prev.stateRevision || 0) + 1,
        };
      });

      // Automatically call API to generate direct replies to Wavy's new comment immediately
      const nextNonce = (celebRelReloadNonce[key] || 0) + 1;
      setCelebRelReloadNonce((prev) => ({ ...prev, [key]: nextNonce }));
      try {
        const recWithMc: ShowbizCelebrityRelationshipRecord = {
          ...(persistedRec || rec),
          comments: optimisticComments,
        };
        const result = await refreshCelebrityRelationshipCommentsWithAi(
          stateRef.current,
          recWithMc,
          nextNonce,
          { mode: 'mc_comment', latestMcCommentId: mcComment.id },
        );
        const nextComments = result.comments;

        setCelebRelLiveComments((prev) => ({ ...prev, [key]: nextComments }));

        onUpdatePhone((prev) => {
          const list = prev.celebrityRelationships || [];
          let matched = false;
          const updatedList = list.map((r) => {
            if (!isSameCelebRelRecord(r, rec)) return r;
            matched = true;
            const prevMc = (r.comments || []).filter((c) => c.isMc);
            const finalComments = dedupeCelebrityRelationshipComments(
              [...nextComments, ...prevMc],
              36,
            );
            return {
              ...r,
              comments: finalComments,
            };
          });
          return {
            ...prev,
            celebrityRelationships: matched
              ? updatedList
              : [{ ...rec, comments: nextComments }, ...updatedList],
            stateRevision: (prev.stateRevision || 0) + 1,
          };
        });

        if (result.addedRepliesCount > 0) {
          onShowBanner?.(
            `Đã nhận +${result.addedRepliesCount} phản hồi trực tiếp cho bình luận của bạn dưới tin ${rec.artistName}.`,
            'info',
          );
        }
      } finally {
        if (submittingCelebRelRef.current === key) {
          submittingCelebRelRef.current = null;
        }
        setSubmittingCelebRelId((cur) => (cur === key ? null : cur));
      }
    },
    [
      celebRelCommentDrafts,
      celebRelLiveComments,
      celebRelReloadNonce,
      getCelebRelKey,
      isSameCelebRelRecord,
      mcProfile.handle,
      mcProfile.name,
      onShowBanner,
      onUpdatePhone,
      resolveCelebRelComments,
    ],
  );

  // Auto-sync chart superstars into DM "Người lạ/Page" asynchronously after shell renders
  const lastSuperstarSyncKeyRef = useRef<string>('');
  useEffect(() => {
    if (!isVisible || !shellReady) return;
    const syncKey = `${phone.activeRegion || 'auto'}|${economy.billboard?.length || 0}|${economy.melon?.length || 0}|${phone.spotifyCharts?.global_100?.length || 0}|${phone.blockedShowbizNames?.length || 0}`;
    if (lastSuperstarSyncKeyRef.current === syncKey) return;
    lastSuperstarSyncKeyRef.current = syncKey;
    let cancelled = false;
    const runSuperstarSync = () => {
      if (cancelled) return;
      const synced = syncChartSuperstarsIntoShowbizPhone(
        stateRef.current,
        phone,
        economy,
      );
      if (synced.addedCount > 0) {
        onUpdatePhone((prev) => {
          const resynced = syncChartSuperstarsIntoShowbizPhone(
            stateRef.current,
            prev,
            economy,
          );
          if (resynced.addedCount === 0) return prev;
          return {
            ...prev,
            contacts: resynced.nextContacts,
          };
        });
      }
    };
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      const id = win.requestIdleCallback(runSuperstarSync, { timeout: 500 });
      return () => {
        cancelled = true;
        win.cancelIdleCallback?.(id);
      };
    }
    const timer = window.setTimeout(runSuperstarSync, 140);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    isVisible,
    shellReady,
    economy,
    onUpdatePhone,
    phone,
    phone.activeRegion,
    phone.blockedShowbizNames?.length,
    phone.spotifyCharts?.global_100?.length,
  ]);

  // Real-world artist lightweight avatar URL auto-fetching (0KB save storage) + legacy base64 re-compression
  const [fetchingRealAvatars, setFetchingRealAvatars] = useState(false);
  const [uploadingMcAvatar, setUploadingMcAvatar] = useState(false);
  const mcAvatarInputRef = useRef<HTMLInputElement | null>(null);
  const autoFetchedAvatarKeysRef = useRef<Set<string>>(new Set());
  const legacyAvatarRecompressedRef = useRef<boolean>(false);

  const collectMissingRealAvatarNames = useCallback(
    (includeAttempted: boolean): string[] => {
      const existingUrlMap = phone.artistAvatarUrls || {};
      const names: string[] = [];
      const seen = new Set<string>();

      const hasRealPortrait = (val?: string) =>
        Boolean(val && val.trim() && !isMzstaticAlbumCoverUrl(val));

      const pushCandidate = (rawName?: string, directAvatar?: string) => {
        const clean = String(rawName || '').trim();
        if (!clean || clean.length < 2) return;
        const key = normalizeCharacterKey(clean);
        if (!key || seen.has(key)) return;
        // Skip only if we already have a real portrait (manual upload or Wikipedia);
        // legacy mzstatic.com album covers are queued for automatic Wikipedia portrait replacement.
        if (hasRealPortrait(directAvatar) || hasRealPortrait(existingUrlMap[key])) {
          return;
        }
        if (!includeAttempted && autoFetchedAvatarKeysRef.current.has(key)) {
          return;
        }
        seen.add(key);
        names.push(clean);
      };

      for (const c of phone.contacts || []) {
        pushCandidate(c.name, c.avatarData);
      }
      for (const entry of [
        ...(economy.melon || []).slice(0, 20),
        ...(economy.billboard || []).slice(0, 20),
      ]) {
        if (!entry?.artist || entry.isStoryArtist) continue;
        const primary = entry.artist
          .split(/\s*(?:&|feat\.?|ft\.?|x|,)\s*/i)[0]
          ?.trim();
        pushCandidate(primary);
      }
      for (const entry of [
        ...(phone.spotifyCharts?.global_100 || []).slice(0, 18),
        ...(phone.spotifyCharts?.regional_100 || []).slice(0, 18),
        ...(phone.spotifyCharts?.viral_50 || []).slice(0, 10),
      ]) {
        if (!entry?.artist || entry.isMcTrack) continue;
        const primary = entry.artist
          .split(/\s*(?:&|feat\.?|ft\.?|x|,)\s*/i)[0]
          ?.trim();
        pushCandidate(primary);
      }
      for (const ch of (phone.youtubeSubLeaderboard || []).slice(0, 16)) {
        if (!ch?.name || ch.isMain) continue;
        pushCandidate(ch.name, ch.avatarData);
      }
      for (const vid of (phone.trendingVideos || []).slice(0, 8)) {
        if (!vid?.channelName) continue;
        pushCandidate(vid.channelName);
      }

      return names;
    },
    [
      economy.billboard,
      economy.melon,
      phone.artistAvatarUrls,
      phone.contacts,
      phone.spotifyCharts,
      phone.trendingVideos,
      phone.youtubeSubLeaderboard,
    ],
  );

  const mergeFetchedAvatarUrlsIntoPhone = useCallback(
    (foundMap: Record<string, string>) => {
      const keys = Object.keys(foundMap);
      if (keys.length === 0) return;
      const canReplaceAvatar = (current?: string) =>
        !current || !current.trim() || isMzstaticAlbumCoverUrl(current);
      onUpdatePhone((prev) => {
        const nextUrlMap: Record<string, string> = {
          ...(prev.artistAvatarUrls || {}),
        };
        let changed = false;
        for (const [k, url] of Object.entries(foundMap)) {
          if (canReplaceAvatar(nextUrlMap[k]) && nextUrlMap[k] !== url) {
            nextUrlMap[k] = url;
            changed = true;
          }
        }
        let contactsChanged = false;
        const nextContacts = (prev.contacts || []).map((c) => {
          if (!canReplaceAvatar(c.avatarData)) return c;
          const ck = normalizeCharacterKey(c.name);
          const url = ck ? nextUrlMap[ck] : undefined;
          if (!url || isMzstaticAlbumCoverUrl(url) || url === c.avatarData) {
            return c;
          }
          contactsChanged = true;
          return { ...c, avatarData: url };
        });
        let postsChanged = false;
        const nextPosts = (prev.posts || []).map((p) => {
          if (p.isMc || !canReplaceAvatar(p.authorAvatarData)) {
            return p;
          }
          const pk = normalizeCharacterKey(p.authorName);
          const url = pk ? nextUrlMap[pk] : undefined;
          if (!url || isMzstaticAlbumCoverUrl(url) || url === p.authorAvatarData) {
            return p;
          }
          postsChanged = true;
          return { ...p, authorAvatarData: url };
        });
        let ytChanged = false;
        const nextYt = Array.isArray(prev.youtubeSubLeaderboard)
          ? prev.youtubeSubLeaderboard.map((ch) => {
              if (ch.isMain || !canReplaceAvatar(ch.avatarData)) {
                return ch;
              }
              const yk = normalizeCharacterKey(ch.name);
              const url = yk ? nextUrlMap[yk] : undefined;
              if (!url || isMzstaticAlbumCoverUrl(url) || url === ch.avatarData) {
                return ch;
              }
              ytChanged = true;
              return { ...ch, avatarData: url };
            })
          : prev.youtubeSubLeaderboard;
        if (!changed && !contactsChanged && !postsChanged && !ytChanged) {
          return prev;
        }
        return {
          ...prev,
          artistAvatarUrls: nextUrlMap,
          ...(contactsChanged ? { contacts: nextContacts } : {}),
          ...(postsChanged ? { posts: nextPosts } : {}),
          ...(ytChanged ? { youtubeSubLeaderboard: nextYt } : {}),
        };
      });
    },
    [onUpdatePhone],
  );

  // Silent background real-artist avatar fetcher (iTunes primary + Wikipedia fallback, 3/wave, 150ms spacing, per-wave immediate persist)
  const bgAvatarFetchRunningRef = useRef(false);
  useEffect(() => {
    if (!isVisible || !shellReady || bgAvatarFetchRunningRef.current) return;
    const missing = collectMissingRealAvatarNames(false);
    if (missing.length === 0) return;

    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (cancelled || bgAvatarFetchRunningRef.current) return;
      bgAvatarFetchRunningRef.current = true;
      const batch = missing.slice(0, 30);
      for (const n of batch) {
        const k = normalizeCharacterKey(n);
        if (k) autoFetchedAvatarKeysRef.current.add(k);
      }
      void batchFetchRealArtistAvatars(batch, {
        maxCount: 30,
        batchSize: 3,
        delayMs: 150,
        shouldStop: () => cancelled,
        onChunkFound: (chunkMap) => {
          mergeFetchedAvatarUrlsIntoPhone(chunkMap);
        },
      }).finally(() => {
        bgAvatarFetchRunningRef.current = false;
      });
    }, 220);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    isVisible,
    shellReady,
    collectMissingRealAvatarNames,
    mergeFetchedAvatarUrlsIntoPhone,
  ]);

  // One-time idle pass per session to shrink any oversized legacy base64 avatars down to 128x128 WebP/JPEG
  useEffect(() => {
    if (!isVisible || !shellReady || legacyAvatarRecompressedRef.current) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (cancelled || legacyAvatarRecompressedRef.current) return;
      legacyAvatarRecompressedRef.current = true;
      const latestPhone =
        stateRef.current.showbizPhone || createDefaultShowbizPhoneState();
      void recompressLegacyShowbizPhoneAvatars(latestPhone).then((res) => {
        if (cancelled || res.compressedCount <= 0) return;
        onUpdatePhone((prev) => ({
          ...prev,
          ...(res.phone.customMcAvatarData
            ? { customMcAvatarData: res.phone.customMcAvatarData }
            : {}),
          ...(res.phone.artistAvatarUrls
            ? {
                artistAvatarUrls: {
                  ...(prev.artistAvatarUrls || {}),
                  ...res.phone.artistAvatarUrls,
                },
              }
            : {}),
          contacts: (prev.contacts || []).map((c) => {
            const shrunk = res.phone.contacts.find((nc) => nc.id === c.id);
            return shrunk?.avatarData && shrunk.avatarData !== c.avatarData
              ? { ...c, avatarData: shrunk.avatarData }
              : c;
          }),
          posts: (prev.posts || []).map((p) => {
            const shrunk = res.phone.posts.find((np) => np.id === p.id);
            return shrunk?.authorAvatarData &&
              shrunk.authorAvatarData !== p.authorAvatarData
              ? { ...p, authorAvatarData: shrunk.authorAvatarData }
              : p;
          }),
        }));
      });
    }, 1100);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [isVisible, shellReady, onUpdatePhone]);

  const handleAutoFetchRealArtistAvatars = async () => {
    if (fetchingRealAvatars) return;
    const candidates = collectMissingRealAvatarNames(true);
    if (candidates.length === 0) {
      notify('Toàn bộ nghệ sĩ trong danh bạ & BXH hiện đã có ảnh đại diện.', 'info');
      return;
    }
    setFetchingRealAvatars(true);
    try {
      const foundMap = await batchFetchRealArtistAvatars(candidates, {
        maxCount: 45,
        batchSize: 3,
        delayMs: 150,
        forceRetryMisses: true,
        onChunkFound: (chunkMap) => {
          mergeFetchedAvatarUrlsIntoPhone(chunkMap);
        },
      });
      for (const n of candidates.slice(0, 45)) {
        const k = normalizeCharacterKey(n);
        if (k) autoFetchedAvatarKeysRef.current.add(k);
      }
      const foundCount = Object.keys(foundMap).length;
      if (foundCount > 0) {
        mergeFetchedAvatarUrlsIntoPhone(foundMap);
        notify(
          `Đã tải & lưu vĩnh viễn ảnh chân dung người thật (0 KB) cho ${foundCount} nghệ sĩ từ Wikipedia.`,
          'info',
        );
      } else {
        notify(
          'Không tìm thêm được ảnh công khai mới (các nhân vật hư cấu có thể bấm vào trang cá nhân để tải ảnh nén 128×128).',
          'info',
        );
      }
    } finally {
      setFetchingRealAvatars(false);
    }
  };

  const handleUploadMcAvatarFile = async (file: File) => {
    setUploadingMcAvatar(true);
    try {
      const res = await compressAvatarSourceTo128(file, {
        size: 128,
        quality: 0.68,
      });
      if (!res.ok || !res.dataUrl) {
        notify(res.error || 'Không thể nén ảnh đại diện.', 'err');
        return;
      }
      const compressed = res.dataUrl;
      onUpdatePhone((prev) => ({
        ...prev,
        customMcAvatarData: compressed,
        posts: (prev.posts || []).map((p) =>
          p.isMc ? { ...p, authorAvatarData: compressed } : p,
        ),
      }));
      notify(
        `Đã cập nhật ảnh đại diện Main (${res.sizeKb ?? 12} KB · 128×128 ${(res.format || 'webp').toUpperCase()}).`,
        'info',
      );
    } finally {
      setUploadingMcAvatar(false);
      if (mcAvatarInputRef.current) {
        mcAvatarInputRef.current.value = '';
      }
    }
  };

  // Clear unread contract badge when opening Contracts tab
  useEffect(() => {
    if (activeTab !== 'contracts' || unreadContractOffersCount <= 0) return;
    const timer = window.setTimeout(() => {
      onUpdatePhone((prev) => {
        const currentEco = ensureShowbizEconomyState(stateRef.current, prev);
        return {
          ...prev,
          economy: markContractOffersViewed(currentEco),
        };
      });
    }, 240);
    return () => window.clearTimeout(timer);
  }, [activeTab, unreadContractOffersCount, onUpdatePhone]);
  const handleUpdateEconomy = useCallback(
    (updater: (prev: ShowbizEconomyState) => ShowbizEconomyState) => {
      onUpdatePhone((prev) => {
        const currentEco = ensureShowbizEconomyState(stateRef.current, prev);
        return {
          ...prev,
          economy: updater(currentEco),
        };
      });
    },
    [onUpdatePhone],
  );

  const handlePublishShowcasePost = useCallback(
    async (post: ShowbizPhonePost) => {
      onUpdatePhone((prev) => ({
        ...prev,
        posts: [post, ...prev.posts].slice(0, 80),
      }));
      if (!runtime.isReady) return;
      try {
        const res = await requestShowbizPostReactionsWithAi(
          stateRef.current,
          post,
          phone.contacts,
          undefined,
          { mode: 'initial', includeImage: Boolean(post.imageData) },
        );
        if (res.ok && (res.comments?.length || res.likeDelta || res.shareDelta)) {
          const addedNpcComments = (res.comments || []).filter((cm) => !cm.isMc);
          const latestCm = addedNpcComments[addedNpcComments.length - 1];
          const stamp = getStoryClockStamp(stateRef.current.memory?.storyClock);
          onUpdatePhone((prev) => ({
            ...prev,
            posts: prev.posts.map((p) =>
              p.id === post.id
                ? {
                    ...p,
                    likes: p.likes + (res.likeDelta || 0),
                    shares: (p.shares || 0) + (res.shareDelta || 0),
                    comments: dedupeShowbizPhoneComments(
                      [...p.comments, ...(res.comments || [])],
                      40,
                    ),
                    unreadCommentCount: p.isMc
                      ? (p.unreadCommentCount || 0) + addedNpcComments.length || undefined
                      : p.unreadCommentCount,
                  }
                : p,
            ),
            phoneNotifications:
              post.isMc && latestCm && addedNpcComments.length > 0
                ? [
                    {
                      id: `notif_cm_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                      kind: 'post_comment' as const,
                      senderName: latestCm.authorName,
                      senderHandle: latestCm.authorHandle,
                      preview: latestCm.text.slice(0, 120),
                      targetId: post.id,
                      targetTitle: post.content.slice(0, 48),
                      read: false,
                      createdAt: Date.now(),
                      storyDateLabel: stamp.dateLabel,
                    },
                    ...(prev.phoneNotifications || []),
                  ].slice(0, 40)
                : prev.phoneNotifications,
          }));
        }
      } catch {
        // ignore silent AI reaction failure
      }
    },
    [onUpdatePhone, phone.contacts, runtime.isReady],
  );

  const handleSelectWallpaperAuto = () => {
    onUpdatePhone((prev) => ({
      ...prev,
      wallpaper: {
        ...(prev.wallpaper || {}),
        mode: 'auto',
        locked: false,
      },
    }));
    onShowBanner?.('Đã bật ảnh nền tự đổi theo giờ & bối cảnh truyện.', 'info');
  };

  const handleSelectWallpaperPreset = (themeId: ShowbizWallpaperThemeId) => {
    onUpdatePhone((prev) => ({
      ...prev,
      wallpaper: {
        ...(prev.wallpaper || {}),
        mode: 'preset',
        presetId: themeId,
        locked: false,
      },
    }));
  };

  const handleToggleWallpaperLock = () => {
    onUpdatePhone((prev) => {
      const currentWp = prev.wallpaper || { mode: 'auto' as const };
      const nextLocked = !currentWp.locked;
      return {
        ...prev,
        wallpaper: {
          ...currentWp,
          locked: nextLocked,
          lastAutoThemeId: resolvedWallpaper.theme.id,
          lastAutoReason: resolvedWallpaper.reason,
        },
      };
    });
  };

  const handleUploadCustomWallpaper = async (file: File) => {
    setWallpaperUploading(true);
    try {
      const prepared = await prepareChatImageFile(file, {
        maxInputMb: state.config.chatImageMaxInputMb ?? 20,
        maxDimension: 1400,
        quality: 0.84,
      });
      if (!prepared.ok || !prepared.dataUrl) {
        onShowBanner?.(
          prepared.error || 'Không thể xử lý tệp ảnh nền đã chọn.',
          'err',
        );
        return;
      }
      const wallpaperKey = `sb_wp_${Date.now()}`;
      const storedKey =
        (await storeDataUrlInMediaVault(wallpaperKey, prepared.dataUrl)) ||
        prepared.dataUrl;
      onUpdatePhone((prev) => ({
        ...prev,
        wallpaper: {
          ...(prev.wallpaper || {}),
          mode: 'custom',
          customImageData: storedKey,
          locked: true,
        },
      }));
      onShowBanner?.('Đã đặt ảnh nền iPhone tùy chỉnh cho save này.', 'info');
    } catch (err) {
      onShowBanner?.(
        err instanceof Error
          ? err.message
          : 'Không thể tải ảnh nền. Hãy thử tệp ảnh khác.',
        'err',
      );
    } finally {
      setWallpaperUploading(false);
    }
  };

  const handleClearCustomWallpaper = () => {
    onUpdatePhone((prev) => ({
      ...prev,
      wallpaper: {
        mode: 'auto',
        locked: false,
      },
    }));
    onShowBanner?.('Đã xóa ảnh tùy chỉnh và quay về ảnh nền tự động.', 'info');
  };

  // Quick inline editor for custom MXH display name & @handle (scoped strictly to Showbiz Phone per save)
  const [identityEditorOpen, setIdentityEditorOpen] = useState(false);
  const [socialNameDraft, setSocialNameDraft] = useState(
    mcProfile.customDisplayName || mcProfile.name,
  );
  const [socialHandleDraft, setSocialHandleDraft] = useState(
    mcProfile.customHandle || mcProfile.handle,
  );
  const [handleManuallyEdited, setHandleManuallyEdited] = useState(
    Boolean(mcProfile.customHandle),
  );

  useEffect(() => {
    if (!identityEditorOpen) {
      setSocialNameDraft(mcProfile.customDisplayName || mcProfile.name);
      setSocialHandleDraft(mcProfile.customHandle || mcProfile.handle);
      setHandleManuallyEdited(Boolean(mcProfile.customHandle));
    }
  }, [
    identityEditorOpen,
    mcProfile.customDisplayName,
    mcProfile.customHandle,
    mcProfile.name,
    mcProfile.handle,
  ]);

  // Lightweight 24h iOS status bar clock (runs ONLY when Phone is visible and Story Clock is inactive)
  const storyClock = state.memory?.storyClock;
  const isStoryClockActive = Boolean(storyClock?.enabled && storyClock?.initialized);
  const [localClockText, setLocalClockText] = useState<string>(() => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  });
  useEffect(() => {
    if (isVisible === false || isStoryClockActive) return;
    const syncClock = () => {
      if (typeof document !== 'undefined' && document.hidden) return;
      const now = new Date();
      const next = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      setLocalClockText((prev) => (prev === next ? prev : next));
    };
    syncClock();
    const timer = window.setInterval(syncClock, 30000);
    return () => window.clearInterval(timer);
  }, [isVisible, isStoryClockActive]);

  const dailyUpdateCheck = useMemo(
    () => evaluateDailySystemUpdateSnapshot(state, phone),
    [state, phone],
  );
  const pendingDailyModulesCount = Math.max(
    0,
    dailyUpdateCheck.totalCount - dailyUpdateCheck.completedCount,
  );
  const normalizedStoryClock = useMemo(
    () => normalizeStoryClock(storyClock),
    [storyClock],
  );
  const formattedStoryClock = useMemo(
    () => formatStoryClock(normalizedStoryClock),
    [normalizedStoryClock],
  );
  const iosClockText = isStoryClockActive
    ? `${String(storyClock?.hour ?? 0).padStart(2, '0')}:${String(storyClock?.minute ?? 0).padStart(2, '0')}`
    : localClockText;
  const iosDateShortLabel = isStoryClockActive
    ? formattedStoryClock.dateStr
    : '';

  // Non-destructive 2-way Story Clock -> Phone day rollover sync when opening Phone after time passes
  const lastClockSyncKeyRef = useRef<string>('');
  useEffect(() => {
    if (!isVisible || !shellReady) return;
    const currentDayKey = getStoryClockDayKey(storyClock);
    const syncKey = `${currentDayKey}|${phone.lastSyncedStoryDayKey || ''}|${phone.posts.length}|${phone.newsArticles?.length || 0}`;
    if (lastClockSyncKeyRef.current === syncKey) return;
    if (
      phone.lastSyncedStoryDayKey === currentDayKey &&
      phone.posts.every((p) => typeof p.storyClockMinutes === 'number') &&
      (phone.newsArticles || []).every((a) => typeof a.storyClockMinutes === 'number')
    ) {
      lastClockSyncKeyRef.current = syncKey;
      return;
    }
    lastClockSyncKeyRef.current = syncKey;
    onUpdatePhone((prev) => {
      const synced = syncShowbizPhoneWithStoryClockAndState(
        stateRef.current,
        prev,
      );
      return synced.changed ? synced.nextPhone : prev;
    });
  }, [
    isVisible,
    shellReady,
    storyClock,
    phone.lastSyncedStoryDayKey,
    phone.posts,
    phone.newsArticles,
    onUpdatePhone,
  ]);

  // Dedicated AI settings local form
  const dedicatedCfg = state.config.showbizPhoneConfig || {};
  const [cfgUrl, setCfgUrl] = useState(dedicatedCfg.proxyUrl || '');
  const [cfgKey, setCfgKey] = useState(dedicatedCfg.proxyKey || '');
  const [cfgModel, setCfgModel] = useState(
    dedicatedCfg.model || state.config.taskModels?.showbizPhone || '',
  );
  const [cfgProtocol, setCfgProtocol] = useState<ApiProtocol | ''>(
    dedicatedCfg.apiProtocol || '',
  );
  const [cfgUseProxy, setCfgUseProxy] = useState<boolean>(
    typeof dedicatedCfg.useServerProxy === 'boolean'
      ? dedicatedCfg.useServerProxy
      : typeof state.config.useServerProxy === 'boolean'
        ? state.config.useServerProxy
        : true,
  );
  const [testingConn, setTestingConn] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  // Giữ đồng bộ form cấu hình AI Điện thoại khi thay đổi từ Cài đặt chung (ConfigView) hoặc nạp save
  useEffect(() => {
    const cfg = state.config.showbizPhoneConfig || {};
    setCfgUrl(cfg.proxyUrl || '');
    setCfgKey(cfg.proxyKey || '');
    setCfgModel(cfg.model || state.config.taskModels?.showbizPhone || '');
    setCfgProtocol(cfg.apiProtocol || '');
    setCfgUseProxy(
      typeof cfg.useServerProxy === 'boolean'
        ? cfg.useServerProxy
        : typeof state.config.useServerProxy === 'boolean'
          ? state.config.useServerProxy
          : true,
    );
  }, [
    state.config.showbizPhoneConfig?.proxyUrl,
    state.config.showbizPhoneConfig?.proxyKey,
    state.config.showbizPhoneConfig?.model,
    state.config.showbizPhoneConfig?.apiProtocol,
    state.config.showbizPhoneConfig?.useServerProxy,
    state.config.taskModels?.showbizPhone,
    state.config.useServerProxy,
  ]);

  const threadCountById = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const [id, msgs] of Object.entries(phone.dmThreads || {})) {
      if (Array.isArray(msgs) && msgs.length > 0) {
        counts[id] = msgs.length;
      }
    }
    return counts;
  }, [phone.dmThreads]);

  // Tự động lọc sạch các mục rác/trùng (danh bạ + bài đăng/bình luận Insta) ngay cả khi save cũ bị lẫn
  // Luôn dùng mcProfile.realName (thẻ Main thật của save) để loại trừ Main khỏi danh bạ NPC mà không làm ảnh hưởng nghệ danh MXH
  const sanitizedContactsResult = useMemo(() => {
    if (!shellReady) {
      return {
        contacts: phone.contacts,
        removedCount: 0,
        mergedIdMap: {} as Record<string, string>,
      };
    }
    return cleanJunkShowbizContacts(phone.contacts, mcProfile.realName, {
      threadCountById,
      extraWorkTitleKeys,
    });
  }, [shellReady, phone.contacts, mcProfile.realName, threadCountById, extraWorkTitleKeys]);
  const cleanContacts = sanitizedContactsResult.contacts;

  const autoCleanedSignatureRef = useRef<string>('');
  const dmListScrollRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!isVisible || !shellReady) return;
    const hasContactJunk = sanitizedContactsResult.removedCount > 0;
    const hasPostJunk =
      sanitizedPostsResult.removedPostsCount > 0 ||
      sanitizedPostsResult.removedCommentsCount > 0;
    if (!hasContactJunk && !hasPostJunk) return;
    const sig = `${phone.contacts.map((c) => `${c.id}:${c.name}`).join('|')}#${phone.posts.length}:${sanitizedPostsResult.removedPostsCount}:${sanitizedPostsResult.removedCommentsCount}`;
    if (autoCleanedSignatureRef.current === sig) return;
    autoCleanedSignatureRef.current = sig;

    let cancelled = false;
    const runCleanup = () => {
      if (cancelled) return;
      onUpdatePhone((prev) => {
        const counts: Record<string, number> = {};
        for (const [id, msgs] of Object.entries(prev.dmThreads || {})) {
          if (Array.isArray(msgs) && msgs.length > 0) counts[id] = msgs.length;
        }
        const prevWorkTitles = buildShowbizWorkTitleKeys(prev);
        const nextCleanContacts = cleanJunkShowbizContacts(
          prev.contacts,
          mcProfile.realName,
          {
            threadCountById: counts,
            extraWorkTitleKeys: prevWorkTitles,
          },
        );
        const nextCleanPosts = cleanJunkShowbizPosts(prev.posts, {
          protectedMainKeys,
          extraWorkTitleKeys: prevWorkTitles,
        });
        const contactsChanged = nextCleanContacts.removedCount > 0;
        const postsChanged =
          nextCleanPosts.removedPostsCount > 0 ||
          nextCleanPosts.removedCommentsCount > 0;
        if (!contactsChanged && !postsChanged) return prev;
        const remapped = contactsChanged
          ? remapShowbizPhoneContactIds(
              prev,
              nextCleanContacts.contacts,
              nextCleanContacts.mergedIdMap,
            )
          : prev;
        return postsChanged
          ? { ...remapped, posts: nextCleanPosts.posts }
          : remapped;
      });
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      const idleId = win.requestIdleCallback(runCleanup, { timeout: 350 });
      return () => {
        cancelled = true;
        win.cancelIdleCallback?.(idleId);
      };
    }
    const timer = win.setTimeout(runCleanup, 150);
    return () => {
      cancelled = true;
      win.clearTimeout(timer);
    };
  }, [
    isVisible,
    shellReady,
    sanitizedContactsResult.removedCount,
    sanitizedPostsResult.removedPostsCount,
    sanitizedPostsResult.removedCommentsCount,
    phone.contacts,
    phone.posts.length,
    mcProfile.realName,
    protectedMainKeys,
    onUpdatePhone,
  ]);

  // Dấu vân tay nhẹ cho trạng thái "Đồng bộ 1 lượt" theo từng save để các lần mở sau vào nhanh
  const currentSaveSyncFingerprint = useMemo(() => {
    const assets = state.player?.assets;
    return [
      state.activeSlotId || 'active',
      state.activeStoryCompanionId || 'none',
      (state.player?.name || '').trim(),
      (state.player?.handle || '').trim(),
      assets
        ? `${Math.round(assets.cashUsd || 0)}:${assets.realEstate?.length || 0}:${assets.garage?.length || 0}:${assets.equipmentCatalog?.length || 0}`
        : '0',
      state.turns?.length || 0,
      state.portraitBank?.portraits?.length || 0,
      phone.contacts.length,
      phone.posts.length,
    ].join('|');
  }, [
    state.activeSlotId,
    state.activeStoryCompanionId,
    state.player?.name,
    state.player?.handle,
    state.player?.assets,
    state.turns?.length,
    state.portraitBank?.portraits?.length,
    phone.contacts.length,
    phone.posts.length,
  ]);

  const isOneTapSyncedForCurrentSave = Boolean(
    phone.oneTapSyncCompletedAt &&
      phone.oneTapSyncSaveFingerprint === currentSaveSyncFingerprint,
  );
  const [oneTapSyncing, setOneTapSyncing] = useState(false);

  // Tự động đồng bộ dấu tích xanh (bluecheck), số follower thật ngoài đời của ngôi sao
  // và khởi tạo BXH 20 Sub YouTube / Follow Insta trong idle callback để không khựng khi mở iPhone trên mobile
  const reputationSyncSigRef = useRef<string>('');
  useEffect(() => {
    if (!isVisible || !shellReady) return;
    const hasForeignInYt = (phone.youtubeSubLeaderboard || []).some(
      (ch) =>
        !ch.isMain &&
        (isForeignCreatorForRegion(`${ch.name} ${ch.handle} ${ch.category || ''}`, activeRegion) ||
          (ch.region && ch.region !== activeRegion)),
    );
    const hasForeignInTrending = (phone.trendingVideos || []).some((v) =>
      isForeignCreatorForRegion(`${v.channelName} ${v.title}`, activeRegion),
    );
    // Nếu save hiện tại đã chạy "Đồng bộ 1 lượt" với đúng dấu vân tay hiện tại & không còn kênh ngoại lai, bỏ qua quét nền dư thừa để vào nhanh
    if (
      isOneTapSyncedForCurrentSave &&
      !hasForeignInYt &&
      !hasForeignInTrending &&
      phone.creatorStats &&
      phone.youtubeSubLeaderboard &&
      phone.youtubeSubLeaderboard.length >= 100 &&
      phone.spotifyCharts?.global_100?.length
    ) {
      return;
    }
    const portraitSig = (state.portraitBank?.portraits || [])
      .map((p) => `${p.name}:${p.role || ''}`)
      .join(',');
    const contactSig = phone.contacts
      .map(
        (c) =>
          `${c.id}:${c.name}:${c.role || ''}:${c.verified ? 1 : 0}:${c.followers || 0}:${c.appliedFollowerEventIds?.length || 0}`,
      )
      .join('|');
    const postSig = (phone.posts || [])
      .slice(0, 24)
      .map((p) => `${p.id}:${p.verified ? 1 : 0}:${p.authorFollowers || 0}`)
      .join('|');
    const eventSig = `${state.turns?.length || 0}:${state.memory?.entries?.length || 0}:${phone.youtubeSubLeaderboard?.length || 0}:${phone.creatorStats ? 1 : 0}:${activeRegion}:${phone.spotifyCharts?.global_100?.length || 0}:${hasForeignInYt ? 1 : 0}:${hasForeignInTrending ? 1 : 0}`;
    const fullSig = `${portraitSig}#${contactSig}#${postSig}#${eventSig}`;
    if (reputationSyncSigRef.current === fullSig) return;
    reputationSyncSigRef.current = fullSig;

    let cancelled = false;
    const runSync = () => {
      if (cancelled) return;
      const curState = stateRef.current;
      const curPhone = curState.showbizPhone || phone;
      const resolvedReg = resolveShowbizRegion(curState, curPhone);
      const result = reconcileShowbizPhoneReputation(curState, curPhone);
      const curHasForeignYt = (curPhone.youtubeSubLeaderboard || []).some(
        (ch) =>
          !ch.isMain &&
          (isForeignCreatorForRegion(`${ch.name} ${ch.handle} ${ch.category || ''}`, resolvedReg) ||
            (ch.region && ch.region !== resolvedReg)),
      );
      const curHasForeignTrending = (curPhone.trendingVideos || []).some((v) =>
        isForeignCreatorForRegion(`${v.channelName} ${v.title}`, resolvedReg),
      );
      const needsAudienceInit =
        !curPhone.creatorStats ||
        !curPhone.youtubeSubLeaderboard ||
        curPhone.youtubeSubLeaderboard.length < 100 ||
        !curPhone.spotifyCharts?.global_100?.length ||
        curPhone.activeRegion !== resolvedReg ||
        curHasForeignYt ||
        curHasForeignTrending;
      if (!result.changed && !needsAudienceInit) return;
      onUpdatePhone((prev) => {
        const reconciled = reconcileShowbizPhoneReputation(
          stateRef.current,
          prev,
        );
        let nextPhone = reconciled.changed ? reconciled.nextPhone : prev;
        const reg = resolveShowbizRegion(stateRef.current, nextPhone);
        const prevHasForeignYt = (nextPhone.youtubeSubLeaderboard || []).some(
          (ch) =>
            !ch.isMain &&
            (isForeignCreatorForRegion(`${ch.name} ${ch.handle} ${ch.category || ''}`, reg) ||
              (ch.region && ch.region !== reg)),
        );
        const prevHasForeignTrending = (nextPhone.trendingVideos || []).some(
          (v) => isForeignCreatorForRegion(`${v.channelName} ${v.title}`, reg),
        );
        if (
          !nextPhone.creatorStats ||
          !nextPhone.youtubeSubLeaderboard ||
          nextPhone.youtubeSubLeaderboard.length < 100 ||
          !nextPhone.spotifyCharts?.global_100?.length ||
          nextPhone.activeRegion !== reg ||
          prevHasForeignYt ||
          prevHasForeignTrending
        ) {
          const synced = syncYoutubeSubLeaderboard(
            stateRef.current,
            {
              ...nextPhone,
              activeRegion: reg,
            },
            { forceRebuildRegion: prevHasForeignYt || nextPhone.activeRegion !== reg },
          );
          const spCharts = buildRegionSpotifyCharts(stateRef.current, {
            ...nextPhone,
            activeRegion: reg,
            creatorStats: synced.creatorStats,
          });
          const cleanedTrending = prevHasForeignTrending
            ? (nextPhone.trendingVideos || []).filter(
                (v) => !isForeignCreatorForRegion(`${v.channelName} ${v.title}`, reg),
              )
            : nextPhone.trendingVideos;
          nextPhone = {
            ...nextPhone,
            activeRegion: reg,
            creatorStats: synced.creatorStats,
            youtubeSubLeaderboard: synced.leaderboard,
            spotifyCharts: spCharts,
            ...(cleanedTrending ? { trendingVideos: cleanedTrending } : {}),
          };
        }
        return nextPhone;
      });
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      const idleId = win.requestIdleCallback(runSync, { timeout: 450 });
      return () => {
        cancelled = true;
        win.cancelIdleCallback?.(idleId);
      };
    }
    const timer = win.setTimeout(runSync, 180);
    return () => {
      cancelled = true;
      win.clearTimeout(timer);
    };
  }, [
    state.portraitBank?.portraits,
    phone.contacts,
    phone.posts,
    phone.creatorStats,
    phone.youtubeSubLeaderboard,
    phone.spotifyCharts?.global_100?.length,
    phone.trendingVideos?.length,
    activeRegion,
    isOneTapSyncedForCurrentSave,
    isVisible,
    shellReady,
    state.turns?.length,
    state.memory?.entries?.length,
    onUpdatePhone,
  ]);

  // Real-time turn-by-turn sync for Main's company IPO detection, manager resolution,
  // active contract progress/payouts, fame/chart-triggered offers, and live brand stock fluctuations.
  const contractsSyncSigRef = useRef<string>('');
  const contractsSyncInitializedRef = useRef<boolean>(false);
  useEffect(() => {
    if (!isVisible || !shellReady) return;
    const turnCount = state.turns?.length || 0;
    const memCount = state.memory?.entries?.length || 0;
    const lastTurnId =
      turnCount > 0 ? state.turns[turnCount - 1]?.id || String(turnCount) : '0';
    const eco = phone.economy;
    const reachBucket = Math.floor(
      ((phone.creatorStats?.instaFollowers || 0) +
        (phone.creatorStats?.youtubeSubscribers || 0) +
        (phone.creatorStats?.spotifyMonthlyListeners || 0)) /
        2500,
    );
    const sig = [
      state.activeSlotId || 'active',
      turnCount,
      lastTurnId,
      memCount,
      activeRegion,
      reachBucket,
      phone.contacts.length,
      state.portraitBank?.portraits?.length || 0,
      eco?.companyFounded ? 1 : 0,
      eco?.contracts ? eco.contracts.length : -1,
      eco?.managerProfile?.name || '',
      eco?.managerProfile?.pinnedByUser ? 1 : 0,
      eco?.lastContractsSyncTurnCount ?? -1,
    ].join('|');

    if (contractsSyncSigRef.current === sig) return;
    const isInitialMount = !contractsSyncInitializedRef.current;
    contractsSyncInitializedRef.current = true;
    contractsSyncSigRef.current = sig;

    let cancelled = false;
    const runContractSync = () => {
      if (cancelled) return;
      const curState = stateRef.current;
      const curPhone = curState.showbizPhone || phone;
      const synced = syncContractsAndBrandStockWithStory(curState, curPhone);
      if (!synced.changed) return;
      onUpdatePhone((prev) => {
        const fresh = syncContractsAndBrandStockWithStory(
          stateRef.current,
          prev,
        );
        if (!fresh.changed) return prev;
        return {
          ...prev,
          economy: fresh.nextEconomy,
          ...(fresh.nextCreatorStats
            ? { creatorStats: fresh.nextCreatorStats }
            : {}),
        };
      });
      if (
        !isInitialMount &&
        synced.newlyAddedOffers.length > 0 &&
        activeTabRef.current !== 'contracts'
      ) {
        showContractOfferToast(
          synced.newlyAddedOffers[0],
          synced.newlyAddedOffers.length,
          synced.triggerReason,
        );
      }
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      const idleId = win.requestIdleCallback(runContractSync, { timeout: 350 });
      return () => {
        cancelled = true;
        win.cancelIdleCallback?.(idleId);
      };
    }
    const timer = win.setTimeout(runContractSync, 140);
    return () => {
      cancelled = true;
      win.clearTimeout(timer);
    };
  }, [
    isVisible,
    shellReady,
    state.activeSlotId,
    state.turns,
    state.memory?.entries?.length,
    state.portraitBank?.portraits?.length,
    phone.contacts.length,
    phone.creatorStats?.instaFollowers,
    phone.creatorStats?.youtubeSubscribers,
    phone.creatorStats?.spotifyMonthlyListeners,
    phone.economy,
    activeRegion,
    onUpdatePhone,
    showContractOfferToast,
  ]);

  // DM state
  const [selectedContactId, setSelectedContactId] = useState<string>(
    cleanContacts[0]?.id || '',
  );
  const [mobileDmThreadOpen, setMobileDmThreadOpen] = useState(false);
  const [dmSearchQuery, setDmSearchQuery] = useState('');
  const [dmFilterTab, setDmFilterTab] = useState<DmFilterTab>('all');
  const [dmTimeFilter, setDmTimeFilter] = useState<DmTimeFilter>('all');
  const dmFilterTabsRef = useScrollActiveTabIntoView(dmFilterTab);
  const dmFilterTabsDrag = useHorizontalDragScroll(dmFilterTabsRef);
  const dmTimeTabsRef = useScrollActiveTabIntoView(dmTimeFilter);
  const dmTimeTabsDrag = useHorizontalDragScroll(dmTimeTabsRef);
  const [dmSectionOpen, setDmSectionOpen] = useState<{
    known: boolean;
    stranger: boolean;
  }>({
    known: true,
    stranger: false,
  });
  const [dmDraft, setDmDraft] = useState('');
  const [dmSending, setDmSending] = useState(false);
  const [dmMemorySaving, setDmMemorySaving] = useState(false);
  const [showContactMemories, setShowContactMemories] = useState(false);
  const [addContactOpen, setAddContactOpen] = useState(false);
  const [newContactName, setNewContactName] = useState('');
  const [newContactRole, setNewContactRole] = useState('');
  const [newContactRelation, setNewContactRelation] = useState('');

  // Group state
  const [selectedGroupId, setSelectedGroupId] = useState<string>(
    phone.groups[0]?.id || '',
  );
  const [mobileGroupOpen, setMobileGroupOpen] = useState(false);
  const [createGroupOpen, setCreateGroupOpen] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupTopic, setNewGroupTopic] = useState('');
  const [newGroupMemberIds, setNewGroupMemberIds] = useState<string[]>([]);
  const [groupDraft, setGroupDraft] = useState('');
  const [groupSending, setGroupSending] = useState(false);
  const [groupMemorySaving, setGroupMemorySaving] = useState(false);

  // Social feed state
  const [postDraft, setPostDraft] = useState('');
  const [postLocation, setPostLocation] = useState('');
  const [postHashtags, setPostHashtags] = useState('');
  const [postImageDraft, setPostImageDraft] = useState<string>('');
  const [postImageMeta, setPostImageMeta] = useState<string>('');
  const [postImageCaptionDraft, setPostImageCaptionDraft] = useState('');
  const [postImgObjectType, setPostImgObjectType] = useState('');
  const [postImgColors, setPostImgColors] = useState('');
  const [postImgStyle, setPostImgStyle] = useState('');
  const [postImgDetails, setPostImgDetails] = useState('');
  const [uploadingImageScope, setUploadingImageScope] = useState<string | null>(
    null,
  );
  const [attachPanelPostId, setAttachPanelPostId] = useState<string | null>(
    null,
  );
  const [socialBusy, setSocialBusy] = useState(false);
  const [reactingPostId, setReactingPostId] = useState<string | null>(null);
  const [sharingContactId, setSharingContactId] = useState<string | null>(null);
  const [lightboxImageUrl, setLightboxImageUrl] = useState<string | null>(null);

  const composerFileInputRef = useRef<HTMLInputElement | null>(null);
  const postFileInputRef = useRef<HTMLInputElement | null>(null);
  const wallpaperFileInputRef = useRef<HTMLInputElement | null>(null);
  const postComposerRef = useRef<HTMLTextAreaElement | null>(null);
  const pendingAttachPostIdRef = useRef<string | null>(null);

  // Map portrait metadata để nhận diện NPC có trong Portrait Bank & ưu tiên thứ tự hiển thị
  const portraitMetaByKey = useMemo(() => {
    const map = new Map<
      string,
      { pinned: boolean; hasImage: boolean; isFeaturedTier: boolean }
    >();
    for (const p of state.portraitBank?.portraits || []) {
      const k = normalizeCharacterKey(p.name);
      if (!k) continue;
      const tier = resolvePortraitRoleTier(p).tier;
      map.set(k, {
        pinned: Boolean(p.pinned),
        hasImage: Boolean(p.imageData || p.referenceImageData),
        isFeaturedTier: tier === 'main',
      });
    }
    return map;
  }, [state.portraitBank?.portraits]);

  // Tập tên NPC đã được ghi nhận trong companion của save hiện tại
  const companionNpcKeySet = useMemo(() => {
    const set = new Set<string>();
    const storyComp = getStoryBoundCompanionFromState(state);
    for (const npc of storyComp?.npcs || []) {
      const k = normalizeCharacterKey(npc?.name || '');
      if (k) set.add(k);
    }
    return set;
  }, [state]);

  // Phân tách danh bạ DM thành 2 nhóm rõ ràng + lọc theo mốc thời gian hội thoại gần nhất:
  // 1) 'Người quen' (NPC đã từng tương tác DM / có trí nhớ / có trong Portrait Bank / NPC đồng hành trong save)
  // 2) 'Người lạ/Page' (các tài khoản không xác định, page hoặc liên hệ chưa tương tác)
  const categorizedDmContacts = useMemo(() => {
    if (activeTab !== 'dm') {
      return {
        totalMatched: 0,
        timeCounts: { all: 0, today: 0, week: 0, older: 0 },
        known: [] as ShowbizPhoneContact[],
        stranger: [] as ShowbizPhoneContact[],
      };
    }
    const q = dmSearchQuery.trim();
    const searchFiltered = q
      ? cleanContacts.filter((c) =>
          matchesQuery(
            `${c.name} ${c.handle} ${c.role || ''} ${c.relation || ''} ${c.bio || ''}`,
            q,
          ),
        )
      : cleanContacts;

    const nowDate = new Date();
    const startOfToday = new Date(
      nowDate.getFullYear(),
      nowDate.getMonth(),
      nowDate.getDate(),
    ).getTime();
    const startOfWeek = startOfToday - 6 * 24 * 60 * 60 * 1000;

    const getConversationTs = (c: ShowbizPhoneContact): number => {
      const msgs = phone.dmThreads[c.id] || [];
      return msgs[msgs.length - 1]?.createdAt || c.lastActiveAt || 0;
    };

    const matchesTimeBucket = (ts: number, bucket: DmTimeFilter): boolean => {
      if (bucket === 'all') return true;
      if (!ts || ts <= 0) return false;
      if (bucket === 'today') return ts >= startOfToday;
      if (bucket === 'week') return ts >= startOfWeek;
      return ts < startOfWeek;
    };

    const timeCounts = {
      all: searchFiltered.length,
      today: 0,
      week: 0,
      older: 0,
    };

    const filtered: ShowbizPhoneContact[] = [];
    for (const c of searchFiltered) {
      const ts = getConversationTs(c);
      if (ts > 0) {
        if (ts >= startOfToday) timeCounts.today += 1;
        if (ts >= startOfWeek) timeCounts.week += 1;
        else timeCounts.older += 1;
      }
      if (matchesTimeBucket(ts, dmTimeFilter)) {
        filtered.push(c);
      }
    }

    const isPageOrUnknownCue = (c: ShowbizPhoneContact) => {
      const text = `${c.role || ''} ${c.handle || ''} ${c.bio || ''}`.toLowerCase();
      return /\b(page|fanpage|báo|tạp chí|truyền thông|paparazzi|media|news|tin tức|hóng|kênh|brand|nhãn hàng|studio|công ty|ẩn danh|người lạ|không xác định|chưa rõ)\b/i.test(
        text,
      );
    };

    const knownScored: Array<{
      contact: ShowbizPhoneContact;
      hasMessages: boolean;
      unreadCount: number;
      lastTs: number;
      score: number;
    }> = [];
    const strangerScored: Array<{
      contact: ShowbizPhoneContact;
      hasMessages: boolean;
      unreadCount: number;
      lastTs: number;
      score: number;
    }> = [];

    for (const c of filtered) {
      const msgs = phone.dmThreads[c.id] || [];
      const hasMessages = msgs.length > 0;
      const hasMcReply = msgs.some((m) => m.isMc);
      const unreadCount = c.unreadCount || 0;
      const lastTs = getConversationTs(c);
      const key = normalizeCharacterKey(c.name);
      const pMeta = key ? portraitMetaByKey.get(key) : undefined;
      const inPortraitBank = Boolean(pMeta);
      const inCompanion = Boolean(key && companionNpcKeySet.has(key));
      const hasMemory = (c.memoryNotes?.length || 0) > 0;
      const hasAvatar = Boolean(c.avatarData?.trim() || pMeta?.hasImage);
      const hasRelation = Boolean(c.relation?.trim());
      const looksLikePageOrUnknown = isPageOrUnknownCue(c);
      const isChartStrangerCue =
        c.id.startsWith('sb_chart_') ||
        /nghệ\s*sĩ\s*(?:billboard|bxh)|chưa\s*quen\s*biết|liên\s*hệ\s*qua\s*ekip/i.test(
          `${c.role || ''} ${c.relation || ''} ${c.bio || ''}`,
        );
      const isExplicitExternalChannel =
        c.contactChannel === 'fan' ||
        c.contactChannel === 'stranger' ||
        c.contactChannel === 'page' ||
        isChartStrangerCue;

      // Giữ tin nhắn đến từ Fan / Người lạ / Page ở nhóm 'Người lạ/Page' cho tới khi Main phản hồi hoặc có trong Portrait Bank
      const isKnown = isExplicitExternalChannel
        ? inPortraitBank || hasMemory || hasMcReply
        : hasMessages ||
          hasMemory ||
          inPortraitBank ||
          (inCompanion && !looksLikePageOrUnknown) ||
          (c.source === 'manual' && !looksLikePageOrUnknown);

      if (isKnown) {
        let score = 0;
        if (pMeta?.pinned) score += 6;
        if (pMeta?.isFeaturedTier) score += 4;
        if (hasMemory) score += 4;
        if (inPortraitBank) score += 3;
        if (c.source === 'manual') score += 3;
        if (hasAvatar) score += 2;
        if (c.verified) score += 2;
        if (hasRelation) score += 1;

        knownScored.push({
          contact: c,
          hasMessages,
          unreadCount,
          lastTs,
          score,
        });
      } else {
        let score = 0;
        if (c.verified) score += 2;
        if (hasAvatar) score += 1;
        strangerScored.push({
          contact: c,
          hasMessages,
          unreadCount,
          lastTs,
          score,
        });
      }
    }

    knownScored.sort((a, b) => {
      if ((a.unreadCount > 0) !== (b.unreadCount > 0)) {
        return a.unreadCount > 0 ? -1 : 1;
      }
      if (a.hasMessages !== b.hasMessages) return a.hasMessages ? -1 : 1;
      if (a.hasMessages && b.hasMessages && b.lastTs !== a.lastTs) {
        return b.lastTs - a.lastTs;
      }
      if (b.score !== a.score) return b.score - a.score;
      return a.contact.name.localeCompare(b.contact.name, 'vi');
    });

    strangerScored.sort((a, b) => {
      if ((a.unreadCount > 0) !== (b.unreadCount > 0)) {
        return a.unreadCount > 0 ? -1 : 1;
      }
      if (a.hasMessages !== b.hasMessages) return a.hasMessages ? -1 : 1;
      if (a.hasMessages && b.hasMessages && b.lastTs !== a.lastTs) {
        return b.lastTs - a.lastTs;
      }
      if (b.score !== a.score) return b.score - a.score;
      return a.contact.name.localeCompare(b.contact.name, 'vi');
    });

    return {
      totalMatched: filtered.length,
      timeCounts,
      known: knownScored.map((x) => x.contact),
      stranger: strangerScored.map((x) => x.contact),
    };
  }, [
    activeTab,
    cleanContacts,
    dmSearchQuery,
    dmTimeFilter,
    phone.dmThreads,
    portraitMetaByKey,
    companionNpcKeySet,
  ]);

  const unreadSummary = useMemo(() => {
    let dmUnread = 0;
    let groupUnread = 0;
    let commentUnread = 0;
    let beefUnread = 0;
    const items: Array<{
      id: string;
      targetType: 'dm' | 'group' | 'post_comment' | 'beef';
      targetId: string;
      targetName: string;
      senderName: string;
      sourceLabel: string;
      preview: string;
      count: number;
      createdAt: number;
    }> = [];

    for (const c of cleanContacts) {
      const cnt = c.unreadCount || 0;
      if (cnt <= 0) continue;
      dmUnread += cnt;
      const msgs = phone.dmThreads[c.id] || [];
      const lastMsg = msgs[msgs.length - 1];
      const sourceLabel = lastMsg?.incomingSource
        ? getShowbizIncomingSourceLabel(lastMsg.incomingSource)
        : getShowbizContactChannelLabel(c.contactChannel) || 'DM mới';
      items.push({
        id: `unread_dm_${c.id}`,
        targetType: 'dm',
        targetId: c.id,
        targetName: c.name,
        senderName: c.name,
        sourceLabel,
        preview: lastMsg?.text || 'Tin nhắn mới',
        count: cnt,
        createdAt: lastMsg?.createdAt || c.lastActiveAt || 0,
      });
    }

    for (const g of phone.groups || []) {
      const cnt = g.unreadCount || 0;
      if (cnt <= 0) continue;
      groupUnread += cnt;
      const lastMsg = g.messages[g.messages.length - 1];
      const sourceLabel = lastMsg?.incomingSource
        ? getShowbizIncomingSourceLabel(lastMsg.incomingSource)
        : g.groupCategory === 'family'
          ? 'Nhóm gia đình'
          : g.groupCategory === 'friends'
            ? 'Nhóm bạn bè'
            : 'Chat nhóm';
      items.push({
        id: `unread_grp_${g.id}`,
        targetType: 'group',
        targetId: g.id,
        targetName: g.name,
        senderName: lastMsg?.senderName || g.name,
        sourceLabel,
        preview: lastMsg?.text || 'Tin nhắn nhóm mới',
        count: cnt,
        createdAt: lastMsg?.createdAt || g.updatedAt || 0,
      });
    }

    for (const p of phone.posts || []) {
      if (!p.isMc) continue;
      const cnt = p.unreadCommentCount || 0;
      if (cnt <= 0) continue;
      commentUnread += cnt;
      const npcComments = (p.comments || []).filter((cm) => !cm.isMc);
      const latestCm = npcComments[npcComments.length - 1];
      items.push({
        id: `unread_cm_${p.id}`,
        targetType: 'post_comment',
        targetId: p.id,
        targetName: 'Bình luận bài đăng MXH',
        senderName: latestCm?.authorName || 'NPC Showbiz',
        sourceLabel: 'Comment MXH',
        preview: latestCm?.text || p.content || 'Có bình luận mới trên bài của bạn',
        count: cnt,
        createdAt: latestCm?.createdAt || p.createdAt || 0,
      });
    }

    for (const n of phone.phoneNotifications || []) {
      if (n.read || n.kind !== 'beef') continue;
      beefUnread += 1;
      items.push({
        id: `unread_beef_${n.id}`,
        targetType: 'beef',
        targetId: n.targetId || n.id,
        targetName: n.targetTitle || `Beef · ${n.senderName}`,
        senderName: n.senderName,
        sourceLabel: 'Beef nóng',
        preview: n.preview,
        count: 1,
        createdAt: n.createdAt || 0,
      });
    }

    items.sort((a, b) => b.createdAt - a.createdAt);
    return {
      dmUnread,
      groupUnread,
      commentUnread,
      beefUnread,
      total: dmUnread + groupUnread + commentUnread + beefUnread,
      items: items.slice(0, 8),
    };
  }, [cleanContacts, phone.dmThreads, phone.groups, phone.posts, phone.phoneNotifications]);

  const selectedContact = useMemo(
    () =>
      cleanContacts.find((c) => c.id === selectedContactId) ||
      categorizedDmContacts.known[0] ||
      categorizedDmContacts.stranger[0] ||
      cleanContacts[0] ||
      null,
    [
      cleanContacts,
      selectedContactId,
      categorizedDmContacts.known,
      categorizedDmContacts.stranger,
    ],
  );

  const selectedGroup = useMemo(
    () =>
      phone.groups.find((g) => g.id === selectedGroupId) ||
      phone.groups[0] ||
      null,
    [phone.groups, selectedGroupId],
  );

  const selectedDmMessages: ShowbizPhoneMessage[] = useMemo(() => {
    if (!selectedContact) return [];
    return phone.dmThreads[selectedContact.id] || [];
  }, [phone.dmThreads, selectedContact]);

  const contactById = useMemo(() => {
    const map = new Map<string, ShowbizPhoneContact>();
    for (const c of cleanContacts) {
      map.set(c.id, c);
    }
    return map;
  }, [cleanContacts]);

  const notify = (text: string, type: 'info' | 'err' = 'info') => {
    onShowBanner?.(text, type);
  };

  // --- Shared Image Compression & IndexedDB Offload ---
  const processAndStoreShowbizImage = async (
    file: File,
    keyScope: string,
  ): Promise<{
    ok: boolean;
    storedRef?: string;
    sizeKb?: number;
    error?: string;
  }> => {
    setUploadingImageScope(keyScope);
    try {
      const prepared = await prepareChatImageFile(file, {
        maxInputMb: state.config.chatImageMaxInputMb,
        maxDimension: 1280,
        quality: 0.82,
        targetMaxPayloadKb: 480,
      });
      if (!prepared.ok || !prepared.dataUrl) {
        return {
          ok: false,
          error: prepared.error || 'Không thể xử lý tệp ảnh đã chọn.',
        };
      }
      const mediaKey = `showbiz_post:${keyScope}_${Date.now()}_${Math.random()
        .toString(36)
        .slice(2, 6)}`;
      const storedRef =
        (await storeDataUrlInMediaVault(mediaKey, prepared.dataUrl)) ||
        prepared.dataUrl;
      const sizeKb = Math.max(
        1,
        Math.round((prepared.compressedBytes || prepared.dataUrl.length) / 1024),
      );
      return { ok: true, storedRef, sizeKb };
    } catch (err) {
      return {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : 'Lỗi không xác định khi đọc/nén ảnh.',
      };
    } finally {
      setUploadingImageScope(null);
    }
  };

  const handleComposerImageFile = async (file: File) => {
    const res = await processAndStoreShowbizImage(file, 'composer');
    if (!res.ok || !res.storedRef) {
      notify(res.error || 'Không thể đính kèm ảnh.', 'err');
      return;
    }
    setPostImageDraft(res.storedRef);
    setPostImageMeta(`${res.sizeKb} KB`);
    notify(`Đã nén & gắn ảnh sống ảo (${res.sizeKb} KB).`, 'info');
  };

  const handleAttachImageToExistingPost = async (
    postId: string,
    file: File,
  ) => {
    const res = await processAndStoreShowbizImage(file, `post_${postId}`);
    if (!res.ok || !res.storedRef) {
      notify(res.error || 'Không thể gắn ảnh vào bài đăng.', 'err');
      return;
    }
    const now = Date.now();
    onUpdatePhone((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              imageData: res.storedRef,
              imageUpdatedAt: now,
            }
          : p,
      ),
    }));
    setAttachPanelPostId(null);
    notify(
      `Đã gắn ảnh vào bài đăng (${res.sizeKb} KB). Bấm "Refresh tương tác" để cập nhật like, share và bình luận theo bức ảnh!`,
      'info',
    );
  };

  const handlePasteFromClipboardApi = async (targetPostId: string | 'composer') => {
    try {
      if (
        typeof navigator === 'undefined' ||
        !navigator.clipboard ||
        typeof navigator.clipboard.read !== 'function'
      ) {
        notify(
          'Trình duyệt không hỗ trợ nút đọc clipboard trực tiếp. Hãy nhấn vào ô dán ảnh rồi bấm Ctrl+V (hoặc Dán trên điện thoại).',
          'info',
        );
        return;
      }
      const items = await navigator.clipboard.read();
      for (const item of items) {
        const imageType = item.types.find((t) => t.startsWith('image/'));
        if (imageType) {
          const blob = await item.getType(imageType);
          const ext = imageType.split('/')[1] || 'png';
          const file = new File([blob], `clipboard_${Date.now()}.${ext}`, {
            type: imageType,
          });
          if (targetPostId === 'composer') {
            await handleComposerImageFile(file);
          } else {
            await handleAttachImageToExistingPost(targetPostId, file);
          }
          return;
        }
      }
      notify(
        'Clipboard hiện không có hình ảnh nào. Hãy sao chép ảnh trước hoặc chọn ảnh từ máy.',
        'err',
      );
    } catch {
      notify(
        'Không thể tự đọc clipboard trong khung nhúng. Hãy bấm vào ô dán ảnh rồi nhấn Ctrl+V / Dán để gắn ảnh.',
        'info',
      );
    }
  };

  // --- Shared Memory Persistence for DM / Group Chat ---
  const applyShowbizMemoryResult = (
    result: ShowbizMemoryExtractionResult,
    target:
      | { kind: 'dm'; contactId: string }
      | { kind: 'group'; groupId: string },
  ) => {
    const now = Date.now();
    if (result.memoryEntry && onUpdateMemory) {
      const knownNames = Array.from(
        new Set([
          mcProfile.realName,
          mcProfile.name,
          ...phone.contacts.map((c) => c.name),
        ]),
      ).filter(Boolean);
      onUpdateMemory((prev) => ({
        ...prev,
        entries: mergeMemoryEntries(
          prev.entries || [],
          [result.memoryEntry!],
          knownNames,
        ),
        lastSyncedAt: now,
      }));
    }

    onUpdatePhone((prev) => {
      const notesByContactId = new Map<
        string,
        { note: string; relationHint?: string }
      >();
      for (const item of result.npcNotes || []) {
        notesByContactId.set(item.contactId, {
          note: item.note,
          relationHint: item.relationHint,
        });
      }

      const nextContacts = prev.contacts.map((c) => {
        const incoming = notesByContactId.get(c.id);
        if (!incoming && !(target.kind === 'dm' && c.id === target.contactId)) {
          return c;
        }
        const existingNotes = Array.isArray(c.memoryNotes) ? c.memoryNotes : [];
        const dedupedNotes = incoming?.note
          ? Array.from(new Set([...existingNotes, incoming.note])).slice(-12)
          : existingNotes;
        return {
          ...c,
          memoryNotes: dedupedNotes,
          ...(incoming?.relationHint && !c.relation
            ? { relation: incoming.relationHint }
            : {}),
          lastMemorySavedAt: now,
        };
      });

      const nextGroups =
        target.kind === 'group'
          ? prev.groups.map((g) =>
              g.id === target.groupId ? { ...g, lastMemorySavedAt: now } : g,
            )
          : prev.groups;

      return {
        ...prev,
        contacts: nextContacts,
        groups: nextGroups,
      };
    });
  };

  const handleSaveDmMemory = async (
    contact: ShowbizPhoneContact,
    messages: ShowbizPhoneMessage[],
    isAuto = false,
  ) => {
    if (!messages.length || dmMemorySaving) return;
    setDmMemorySaving(true);
    try {
      const res = await summarizeShowbizConversationForMemoryWithAi(
        state,
        { kind: 'dm', contact, messages },
        { isAuto },
      );
      if (!res.ok) {
        if (!isAuto) {
          notify(res.error || 'Không thể lưu trí nhớ DM.', 'err');
        }
        return;
      }
      if (res.savedCount === 0) {
        if (!isAuto) {
          notify('Đoạn chat hiện chưa có chi tiết nổi bật mới để lưu.', 'info');
        }
        return;
      }
      applyShowbizMemoryResult(res, { kind: 'dm', contactId: contact.id });
      if (!isAuto) {
        notify(
          `Đã lưu trí nhớ DM vào hồ sơ ${contact.name} & Trí nhớ dài hạn của save.`,
          'info',
        );
      }
    } finally {
      setDmMemorySaving(false);
    }
  };

  const handleSaveGroupMemory = async (
    group: ShowbizPhoneGroup,
    members: ShowbizPhoneContact[],
    messages: ShowbizPhoneMessage[],
    isAuto = false,
  ) => {
    if (!messages.length || groupMemorySaving) return;
    setGroupMemorySaving(true);
    try {
      const res = await summarizeShowbizConversationForMemoryWithAi(
        state,
        { kind: 'group', group, members, messages },
        { isAuto },
      );
      if (!res.ok) {
        if (!isAuto) {
          notify(res.error || 'Không thể lưu trí nhớ nhóm.', 'err');
        }
        return;
      }
      if (res.savedCount === 0) {
        if (!isAuto) {
          notify('Đoạn chat nhóm chưa có diễn biến mới nổi bật để lưu.', 'info');
        }
        return;
      }
      applyShowbizMemoryResult(res, { kind: 'group', groupId: group.id });
      if (!isAuto) {
        notify(
          `Đã lưu trí nhớ nhóm "${group.name}" cho ${res.savedCount} NPC & Trí nhớ dài hạn.`,
          'info',
        );
      }
    } finally {
      setGroupMemorySaving(false);
    }
  };

  // --- Handlers: Thả tim tin nhắn (DM & Chat nhóm) ---
  const handleToggleDmMessageLike = (contactId: string, messageId: string) => {
    onUpdatePhone((prev) => {
      const list = prev.dmThreads[contactId];
      if (!Array.isArray(list) || !list.length) return prev;
      const now = Date.now();
      let changed = false;
      const nextList = list.map((m) => {
        if (m.id !== messageId) return m;
        changed = true;
        const nextLiked = !m.liked;
        return {
          ...m,
          liked: nextLiked ? true : undefined,
          likedAt: nextLiked ? now : undefined,
        };
      });
      if (!changed) return prev;
      return {
        ...prev,
        dmThreads: {
          ...prev.dmThreads,
          [contactId]: nextList,
        },
      };
    });
  };

  const handleToggleGroupMessageLike = (groupId: string, messageId: string) => {
    onUpdatePhone((prev) => {
      let changed = false;
      const now = Date.now();
      const nextGroups = prev.groups.map((grp) => {
        if (grp.id !== groupId) return grp;
        const nextMsgs = grp.messages.map((m) => {
          if (m.id !== messageId) return m;
          changed = true;
          const nextLiked = !m.liked;
          return {
            ...m,
            liked: nextLiked ? true : undefined,
            likedAt: nextLiked ? now : undefined,
          };
        });
        return changed ? { ...grp, messages: nextMsgs } : grp;
      });
      if (!changed) return prev;
      return {
        ...prev,
        groups: nextGroups,
      };
    });
  };

  // --- Handlers: Single-Tap Full Sync, Sync Contacts & Junk Clean ---
  const handleOneTapFullSync = useCallback(async () => {
    if (oneTapSyncing) return;
    setOneTapSyncing(true);
    const yieldFrame = () =>
      new Promise<void>((resolve) => {
        window.setTimeout(resolve, 0);
      });

    try {
      const curState = stateRef.current;
      let workingPhone: ShowbizPhoneState = curState.showbizPhone || phone;

      // Bước 1: Đồng bộ hồ sơ nhân vật chính (@handle) & Tài sản riêng (BĐS, Garage, Studio/Catalog, tiền mặt)
      await yieldFrame();
      const playerHandle = sanitizeShowbizCustomHandle(curState.player?.handle || '');
      const baseEconomy = ensureShowbizEconomyState(curState, workingPhone);
      const syncedEconomy = curState.player?.assets
        ? syncCharacterAssetsIntoEconomy(baseEconomy, curState.player.assets, {
            syncCash: !baseEconomy.assetsSeededFromCharacterAt,
          })
        : baseEconomy;
      workingPhone = {
        ...workingPhone,
        ...(playerHandle && !workingPhone.customHandle
          ? { customHandle: playerHandle }
          : {}),
        economy: syncedEconomy,
      };

      // Bước 2: Đồng bộ danh bạ từ save hiện tại & lọc sạch tên rác/hư cấu khỏi danh bạ + feed Insta
      await yieldFrame();
      const contactSync = syncShowbizContactsFromCurrentSave(curState, workingPhone);
      workingPhone = contactSync.nextPhone;

      const dmCounts: Record<string, number> = {};
      for (const [id, msgs] of Object.entries(workingPhone.dmThreads || {})) {
        if (Array.isArray(msgs) && msgs.length > 0) dmCounts[id] = msgs.length;
      }
      const workTitles = buildShowbizWorkTitleKeys(workingPhone);
      const mcReal = getShowbizMcProfile(curState).realName;
      const mainKeys = buildShowbizProtectedMainKeys({
        ...curState,
        showbizPhone: workingPhone,
      });

      const cleanedContacts = cleanJunkShowbizContacts(
        workingPhone.contacts,
        mcReal,
        {
          threadCountById: dmCounts,
          extraWorkTitleKeys: workTitles,
          blockedKeys: buildBlockedShowbizKeySet(workingPhone.blockedShowbizNames),
        },
      );
      if (cleanedContacts.removedCount > 0) {
        workingPhone = remapShowbizPhoneContactIds(
          workingPhone,
          cleanedContacts.contacts,
          cleanedContacts.mergedIdMap,
        );
      }
      const cleanedPosts = cleanJunkShowbizPosts(workingPhone.posts, {
        protectedMainKeys: mainKeys,
        extraWorkTitleKeys: workTitles,
      });
      if (
        cleanedPosts.removedPostsCount > 0 ||
        cleanedPosts.removedCommentsCount > 0
      ) {
        workingPhone = {
          ...workingPhone,
          posts: cleanedPosts.posts,
        };
      }

      // Bước 3: Đồng bộ khu vực/môi trường, lọc ngoại lai & tái cấu trúc BXH 1–100 + Spotify
      await yieldFrame();
      const resolvedReg = resolveShowbizRegion(curState, workingPhone);
      const cleanedTrending = Array.isArray(workingPhone.trendingVideos)
        ? workingPhone.trendingVideos.filter(
            (v) => !isForeignCreatorForRegion(`${v.channelName} ${v.title}`, resolvedReg),
          )
        : undefined;
      workingPhone = {
        ...workingPhone,
        activeRegion: resolvedReg,
        ...(cleanedTrending ? { trendingVideos: cleanedTrending } : {}),
      };
      const reconciled = reconcileShowbizPhoneReputation(curState, workingPhone);
      workingPhone = reconciled.nextPhone;
      const ytSynced = syncYoutubeSubLeaderboard(curState, workingPhone, {
        forceRebuildRegion: true,
      });
      const spCharts = buildRegionSpotifyCharts(curState, {
        ...workingPhone,
        creatorStats: ytSynced.creatorStats,
      });
      const refreshedEconomyBase = refreshShowbizChartsAndMarket(
        curState,
        {
          ...workingPhone,
          creatorStats: ytSynced.creatorStats,
          spotifyCharts: spCharts,
        },
        'charts',
      );
      const contractSync = syncContractsAndBrandStockWithStory(curState, {
        ...workingPhone,
        economy: refreshedEconomyBase,
        creatorStats: ytSynced.creatorStats,
        spotifyCharts: spCharts,
      });
      const refreshedEconomy = contractSync.nextEconomy;
      const finalCreatorStats =
        contractSync.nextCreatorStats || ytSynced.creatorStats;
      const now = Date.now();

      const totalJunkCleaned =
        contactSync.removedJunkCount +
        cleanedContacts.removedCount +
        cleanedPosts.removedPostsCount +
        cleanedPosts.removedCommentsCount +
        ytSynced.removedForeignCount;
      const reCount = refreshedEconomy.realEstate?.length || 0;
      const carCount = refreshedEconomy.garage?.length || 0;

      const finalFingerprint = [
        curState.activeSlotId || 'active',
        curState.activeStoryCompanionId || 'none',
        (curState.player?.name || '').trim(),
        (curState.player?.handle || '').trim(),
        curState.player?.assets
          ? `${Math.round(curState.player.assets.cashUsd || 0)}:${curState.player.assets.realEstate?.length || 0}:${curState.player.assets.garage?.length || 0}:${curState.player.assets.equipmentCatalog?.length || 0}`
          : '0',
        curState.turns?.length || 0,
        curState.portraitBank?.portraits?.length || 0,
        workingPhone.contacts.length,
        workingPhone.posts.length,
      ].join('|');

      const baseFinalPhone: ShowbizPhoneState = {
        ...workingPhone,
        activeRegion: resolvedReg,
        economy: refreshedEconomy,
        creatorStats: finalCreatorStats,
        youtubeSubLeaderboard: ytSynced.leaderboard,
        spotifyCharts: spCharts,
        lastSpotifyUpdatedAt: now,
        lastYoutubeBoardUpdatedAt: now,
        lastSyncedAt: now,
        oneTapSyncCompletedAt: now,
        oneTapSyncSaveFingerprint: finalFingerprint,
      };

      const fullEcoSync = syncShowbizEcosystemFull(curState, baseFinalPhone, {
        refreshCharts: false,
        reason: 'one_tap_full_sync',
      });
      const syncedFinalPhone = fullEcoSync.nextPhone;
      const syncedStats = syncedFinalPhone.creatorStats || finalCreatorStats;
      const regMeta = getShowbizRegionMeta(resolvedReg);
      const summary = `${regMeta.shortLabel} · ${syncedFinalPhone.contacts.length} liên hệ · ${reCount} BĐS · ${carCount} xe · Insta ${formatCompactMediaCount(syncedStats.instaFollowers)} · YT ${formatCompactMediaCount(syncedStats.youtubeSubscribers)}${fullEcoSync.deltaRoyaltyUsd >= 1 ? ` · +$${Math.round(fullEcoSync.deltaRoyaltyUsd).toLocaleString('en-US')} royalty` : ''}`;

      const finalPhone: ShowbizPhoneState = {
        ...syncedFinalPhone,
        oneTapSyncSummary: summary,
      };

      onUpdatePhone((prev) => ({
        ...finalPhone,
        // Đồng bộ đầy đủ musicReleases, distributionHistory, newsArticles, posts, economy từ syncShowbizEcosystemFull;
        // chỉ bảo toàn các cấu hình cục bộ không nằm trong luồng đồng bộ
        wallpaper: prev.wallpaper ?? finalPhone.wallpaper,
        blockedShowbizNames:
          prev.blockedShowbizNames ?? finalPhone.blockedShowbizNames,
        assistantChatHistory:
          prev.assistantChatHistory ?? finalPhone.assistantChatHistory,
        assistantUndoSnapshot:
          prev.assistantUndoSnapshot ?? finalPhone.assistantUndoSnapshot,
      }));

      if (!selectedContactId && finalPhone.contacts[0]) {
        setSelectedContactId(finalPhone.contacts[0].id);
      }

      notify(
        `Đồng bộ 1 lượt xong: ${summary}${totalJunkCleaned > 0 ? ` · Đã lọc ${totalJunkCleaned} mục rác/ngoại lai` : ''}.`,
        'info',
      );
    } catch {
      notify('Không thể hoàn tất đồng bộ 1 lượt. Vui lòng thử lại.', 'err');
    } finally {
      setOneTapSyncing(false);
    }
  }, [oneTapSyncing, phone, onUpdatePhone, selectedContactId, notify]);

  const handleSyncSaveNpcs = () => {
    const result = syncShowbizContactsFromCurrentSave(state, phone);
    onUpdatePhone(() => result.nextPhone);
    if (!selectedContactId && result.nextPhone.contacts[0]) {
      setSelectedContactId(result.nextPhone.contacts[0].id);
    }
    const parts: string[] = [];
    if (result.addedCount > 0) {
      parts.push(`thêm ${result.addedCount} NPC từ save hiện tại`);
    }
    if (result.removedJunkCount > 0) {
      parts.push(`đã dọn ${result.removedJunkCount} mục rác/trùng`);
    }
    notify(
      parts.length
        ? `Đồng bộ danh bạ xong: ${parts.join(', ')} (tổng ${result.nextPhone.contacts.length} liên hệ).`
        : `Danh bạ đã khớp với save hiện tại (${result.nextPhone.contacts.length} liên hệ).`,
      'info',
    );
  };

  const handleCleanJunkContacts = () => {
    const countsById: Record<string, number> = {};
    for (const [id, msgs] of Object.entries(phone.dmThreads || {})) {
      if (Array.isArray(msgs) && msgs.length > 0) {
        countsById[id] = msgs.length;
      }
    }
    const cleanedContacts = cleanJunkShowbizContacts(
      phone.contacts,
      mcProfile.realName,
      {
        threadCountById: countsById,
        extraWorkTitleKeys,
        blockedKeys: buildBlockedShowbizKeySet(phone.blockedShowbizNames),
      },
    );
    const cleanedPosts = cleanJunkShowbizPosts(phone.posts, {
      protectedMainKeys,
      extraWorkTitleKeys,
    });
    const totalRemoved =
      cleanedContacts.removedCount +
      cleanedPosts.removedPostsCount +
      cleanedPosts.removedCommentsCount;
    if (totalRemoved === 0) {
      notify(
        'Danh bạ & bảng tin Insta hiện sạch, không phát hiện tên rác hay nhân vật hư cấu.',
        'info',
      );
      return;
    }
    onUpdatePhone((prev) => {
      const remapped =
        cleanedContacts.removedCount > 0
          ? remapShowbizPhoneContactIds(
              prev,
              cleanedContacts.contacts,
              cleanedContacts.mergedIdMap,
            )
          : prev;
      return {
        ...remapped,
        posts: cleanedPosts.posts,
        ...(cleanedContacts.removedNames.length > 0
          ? {
              blockedShowbizNames: addEntriesToBlockedShowbizNames(
                prev.blockedShowbizNames,
                cleanedContacts.removedNames,
              ),
            }
          : {}),
      };
    });
    if (selectedContactId && cleanedContacts.mergedIdMap[selectedContactId]) {
      setSelectedContactId(cleanedContacts.mergedIdMap[selectedContactId]);
    }
    const details: string[] = [];
    if (cleanedContacts.removedCount > 0) {
      details.push(`${cleanedContacts.removedCount} liên hệ rác`);
    }
    if (cleanedPosts.removedPostsCount > 0) {
      details.push(`${cleanedPosts.removedPostsCount} bài đăng Insta rác`);
    }
    if (cleanedPosts.removedCommentsCount > 0) {
      details.push(`${cleanedPosts.removedCommentsCount} bình luận rác`);
    }
    notify(`Đã dọn sạch ${details.join(', ')}.`, 'info');
  };

  const handleToggleAutoSaveMemory = () => {
    const nextVal = !autoSaveMemoryEnabled;
    onUpdatePhone((prev) => ({
      ...prev,
      autoSaveNpcMemory: nextVal,
    }));
    notify(
      nextVal
        ? 'Đã bật tự động lưu trí nhớ NPC từ DM & Chat nhóm.'
        : 'Đã tắt tự động lưu trí nhớ NPC (bạn vẫn có thể bấm nút "Lưu trí nhớ" thủ công).',
      'info',
    );
  };

  // --- Handlers: Dedicated AI Config ---
  const handleSaveAiConfig = () => {
    const nextCfg: ShowbizPhoneApiConfig = {
      ...(cfgUrl.trim() ? { proxyUrl: cfgUrl.trim() } : {}),
      ...(cfgKey.trim() ? { proxyKey: cfgKey.trim() } : {}),
      ...(cfgModel.trim() ? { model: cfgModel.trim() } : {}),
      ...(cfgProtocol ? { apiProtocol: cfgProtocol } : {}),
      useServerProxy: cfgUseProxy,
    };
    onUpdatePhoneAiConfig(nextCfg);
    setTestResult(null);
    notify(
      'Đã lưu cấu hình AI riêng cho Điện thoại Showbiz (không ảnh hưởng màn Truyện chính).',
      'info',
    );
  };

  const handleResetAiConfig = () => {
    setCfgUrl('');
    setCfgKey('');
    setCfgModel('');
    setCfgProtocol('');
    setCfgUseProxy(
      typeof state.config.useServerProxy === 'boolean'
        ? state.config.useServerProxy
        : true,
    );
    onUpdatePhoneAiConfig({});
    setTestResult(null);
    notify('Đã đưa Điện thoại Showbiz về dùng cấu hình AI chung.', 'info');
  };

  const handleTestAiConnection = async () => {
    setTestingConn(true);
    setTestResult(null);
    try {
      const nextCfg: ShowbizPhoneApiConfig = {
        ...(cfgUrl.trim() ? { proxyUrl: cfgUrl.trim() } : {}),
        ...(cfgKey.trim() ? { proxyKey: cfgKey.trim() } : {}),
        ...(cfgModel.trim() ? { model: cfgModel.trim() } : {}),
        ...(cfgProtocol ? { apiProtocol: cfgProtocol } : {}),
        useServerProxy: cfgUseProxy,
      };
      const previewState: ArkState = {
        ...state,
        config: {
          ...state.config,
          showbizPhoneConfig: nextCfg,
        },
      };
      const res = await testShowbizPhoneAiConnection(previewState);
      if (res.ok) {
        // Tự động lưu & kích hoạt cấu hình Slot Điện thoại ngay khi Test kết nối thành công
        // để người dùng đóng modal mà chưa bấm "Lưu cấu hình" vẫn chạy đúng Slot Model!
        onUpdatePhoneAiConfig(nextCfg);
        setTestResult({
          ok: true,
          message: `${res.message} · Đã tự động áp dụng cấu hình cho toàn bộ Điện thoại.`,
        });
      } else {
        setTestResult({ ok: false, message: res.message });
      }
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : 'Lỗi không xác định khi kiểm tra kết nối AI Điện thoại.';
      setTestResult({ ok: false, message: msg });
    } finally {
      setTestingConn(false);
    }
  };

  // --- Handlers: Contacts & DM ---
  const handleAddManualContact = () => {
    const name = newContactName.trim();
    if (!name) {
      notify('Vui lòng nhập tên liên hệ.', 'err');
      return;
    }
    if (
      isJunkShowbizContactName(name, new Set(), mcProfile.realName, undefined) ||
      (mcProfile.hasCustomSocialIdentity &&
        normalizeCharacterKey(name) === normalizeCharacterKey(mcProfile.name))
    ) {
      notify(
        `"${name}" không phải tên nhân vật hợp lệ hoặc trùng nhân vật Main đang cầm máy.`,
        'err',
      );
      return;
    }
    const now = Date.now();
    const roleClean = newContactRole.trim();
    const matchedPortrait = (state.portraitBank?.portraits || []).find(
      (p) => normalizeCharacterKey(p.name) === normalizeCharacterKey(name),
    );
    const verified = resolveShowbizBluecheck({
      name,
      role: roleClean,
      inPortraitBank: Boolean(matchedPortrait),
      portrait: matchedPortrait,
    });
    const baselineFollowers = resolveBaselineFollowersForContact({
      name,
      role: roleClean,
      verified,
      inPortraitBank: Boolean(matchedPortrait),
    });
    const newItem: ShowbizPhoneContact = {
      id: `sb_manual_${now}`,
      name,
      handle: makeShowbizHandle(name, cleanContacts.length + 1),
      role: roleClean,
      relation: newContactRelation.trim(),
      source: 'manual',
      verified,
      ...(typeof baselineFollowers === 'number'
        ? { followers: baselineFollowers }
        : {}),
      addedAt: now,
    };
    onUpdatePhone((prev) => ({
      ...prev,
      contacts: [newItem, ...prev.contacts],
      blockedShowbizNames: removeEntriesFromBlockedShowbizNames(
        prev.blockedShowbizNames,
        [newItem.name, newItem.handle],
      ),
    }));
    setSelectedContactId(newItem.id);
    setNewContactName('');
    setNewContactRole('');
    setNewContactRelation('');
    setAddContactOpen(false);
    notify(`Đã thêm "${name}" vào danh bạ save hiện tại.`, 'info');
  };

  const handleDeleteContact = (contact: ShowbizPhoneContact) => {
    onUpdatePhone((prev) => {
      const nextContacts = prev.contacts.filter((c) => c.id !== contact.id);
      const nextDm = { ...prev.dmThreads };
      delete nextDm[contact.id];
      const nextGroups = prev.groups.map((g) => ({
        ...g,
        memberIds: g.memberIds.filter((id) => id !== contact.id),
      }));
      const nextBlocked = addEntriesToBlockedShowbizNames(
        prev.blockedShowbizNames,
        [contact.name, contact.handle],
      );
      return {
        ...prev,
        contacts: nextContacts,
        dmThreads: nextDm,
        groups: nextGroups,
        blockedShowbizNames: nextBlocked,
      };
    });
    if (selectedContactId === contact.id) {
      setSelectedContactId('');
      setMobileDmThreadOpen(false);
    }
    notify(
      `Đã xóa "${contact.name}" và chặn tự động thêm lại khi đồng bộ.`,
      'info',
    );
  };

  const handleSendDm = async () => {
    const text = dmDraft.trim();
    if (!text || !selectedContact || dmSending) return;
    if (!runtime.isReady) {
      notify(
        'Chưa có Proxy Endpoint để gửi tin. Mở "Cài đặt AI" ở trên hoặc tab Cấu hình để nhập.',
        'err',
      );
      return;
    }

    const activeContact = selectedContact;
    const now = Date.now();
    const clockStamp = getStoryClockStamp(stateRef.current.memory?.storyClock);
    const mcMsg: ShowbizPhoneMessage = {
      id: `dm_mc_${now}`,
      senderId: 'mc',
      senderName: mcProfile.name,
      text,
      createdAt: now,
      storyClockMinutes: clockStamp.clockMinutes,
      storyDateLabel: clockStamp.dateLabel,
      isMc: true,
    };
    const nextHistory = [...selectedDmMessages, mcMsg];
    setDmDraft('');
    onUpdatePhone((prev) => ({
      ...prev,
      dmThreads: {
        ...prev.dmThreads,
        [activeContact.id]: [
          ...(prev.dmThreads[activeContact.id] || []),
          mcMsg,
        ].slice(-120),
      },
      contacts: prev.contacts.map((c) =>
        c.id === activeContact.id
          ? { ...c, lastActiveAt: now, unreadCount: undefined }
          : c,
      ),
    }));

    setDmSending(true);
    try {
      // Realistic status-based DM response mechanics for A-list / Global Superstars
      const superstarOutcome = evaluateSuperstarDmResponseOutcome(
        state,
        phone,
        economy,
        activeContact,
        selectedDmMessages,
        text,
      );

      if (superstarOutcome.action === 'seen_only') {
        await new Promise((resolve) => window.setTimeout(resolve, 680));
        const seenTs = Date.now();
        onUpdatePhone((prev) => ({
          ...prev,
          dmThreads: {
            ...prev.dmThreads,
            [activeContact.id]: (prev.dmThreads[activeContact.id] || []).map(
              (m) =>
                m.id === mcMsg.id
                  ? { ...m, seenAt: seenTs, seenOnly: true }
                  : m,
            ),
          },
        }));
        return;
      }

      if (
        superstarOutcome.action === 'manager_proxy' &&
        superstarOutcome.proxyText
      ) {
        await new Promise((resolve) => window.setTimeout(resolve, 820));
        const replyTs = Date.now();
        const replyStamp = getStoryClockStamp(stateRef.current.memory?.storyClock);
        const proxyMsg: ShowbizPhoneMessage = {
          id: `dm_proxy_${replyTs}`,
          senderId: activeContact.id,
          senderName:
            superstarOutcome.proxySenderName || `Quản lý của ${activeContact.name}`,
          text: superstarOutcome.proxyText,
          createdAt: replyTs,
          storyClockMinutes: replyStamp.clockMinutes,
          storyDateLabel: replyStamp.dateLabel,
          isMc: false,
          deliveryMode: 'proxy_reply',
          deliveryNote:
            superstarOutcome.deliveryNote || 'Quản lý / PR tiếp nhận hộp thư',
          proxySenderName:
            superstarOutcome.proxySenderName || `Quản lý của ${activeContact.name}`,
        };
        onUpdatePhone((prev) => ({
          ...prev,
          dmThreads: {
            ...prev.dmThreads,
            [activeContact.id]: [
              ...(prev.dmThreads[activeContact.id] || []).map((m) =>
                m.id === mcMsg.id ? { ...m, seenAt: replyTs } : m,
              ),
              proxyMsg,
            ].slice(-120),
          },
          contacts: prev.contacts.map((c) =>
            c.id === activeContact.id ? { ...c, lastActiveAt: replyTs } : c,
          ),
        }));
        return;
      }

      const res = await sendShowbizDmWithAi(
        state,
        activeContact,
        nextHistory,
        text,
      );
      if (!res.ok || !res.reply) {
        notify(res.error || 'Không nhận được phản hồi DM.', 'err');
        return;
      }
      const replyTs = Date.now();
      const replyStamp = getStoryClockStamp(stateRef.current.memory?.storyClock);
      const replyMode = res.replyMode || 'normal';
      const isNoReplyNotice = replyMode === 'no_reply';
      const npcMsg: ShowbizPhoneMessage = {
        id: isNoReplyNotice ? `dm_sys_${replyTs}` : `dm_npc_${replyTs}`,
        senderId: isNoReplyNotice ? 'system' : activeContact.id,
        senderName: isNoReplyNotice
          ? 'Hệ thống'
          : replyMode === 'proxy_reply' && res.proxySenderName
            ? res.proxySenderName
            : activeContact.name,
        text: res.reply,
        createdAt: replyTs,
        storyClockMinutes: replyStamp.clockMinutes,
        storyDateLabel: replyStamp.dateLabel,
        isMc: false,
        ...(isNoReplyNotice ? { isSystemNotice: true } : {}),
        ...(replyMode !== 'normal' ? { deliveryMode: replyMode } : {}),
        ...(res.deliveryNote ? { deliveryNote: res.deliveryNote } : {}),
        ...(res.proxySenderName ? { proxySenderName: res.proxySenderName } : {}),
      };
      const fullThreadAfterReply = [...nextHistory, npcMsg].slice(-120);
      onUpdatePhone((prev) => ({
        ...prev,
        dmThreads: {
          ...prev.dmThreads,
          [activeContact.id]: [
            ...(prev.dmThreads[activeContact.id] || []),
            npcMsg,
          ].slice(-120),
        },
        contacts: prev.contacts.map((c) =>
          c.id === activeContact.id ? { ...c, lastActiveAt: replyTs } : c,
        ),
      }));

      if (
        autoSaveMemoryEnabled &&
        shouldAutoSaveShowbizMemory(
          fullThreadAfterReply,
          activeContact.lastMemorySavedAt,
        )
      ) {
        void handleSaveDmMemory(activeContact, fullThreadAfterReply, true);
      }
    } finally {
      setDmSending(false);
    }
  };

  // --- Handlers: Groups ---
  const handleCreateGroup = () => {
    const name = newGroupName.trim();
    if (!name) {
      notify('Vui lòng nhập tên nhóm chat.', 'err');
      return;
    }
    if (!newGroupMemberIds.length) {
      notify('Hãy chọn ít nhất 1 thành viên NPC trong danh bạ.', 'err');
      return;
    }
    const now = Date.now();
    const grp: ShowbizPhoneGroup = {
      id: `sb_grp_${now}`,
      name,
      topic: newGroupTopic.trim(),
      memberIds: newGroupMemberIds,
      messages: [],
      createdAt: now,
      updatedAt: now,
    };
    onUpdatePhone((prev) => ({
      ...prev,
      groups: [grp, ...prev.groups],
    }));
    setSelectedGroupId(grp.id);
    setMobileGroupOpen(true);
    setCreateGroupOpen(false);
    setNewGroupName('');
    setNewGroupTopic('');
    setNewGroupMemberIds([]);
    notify(`Đã tạo nhóm "${name}".`, 'info');
  };

  const handleDeleteGroup = (group: ShowbizPhoneGroup) => {
    onUpdatePhone((prev) => ({
      ...prev,
      groups: prev.groups.filter((g) => g.id !== group.id),
    }));
    if (selectedGroupId === group.id) {
      setSelectedGroupId('');
      setMobileGroupOpen(false);
    }
    notify(`Đã xóa nhóm "${group.name}".`, 'info');
  };

  const handleSendGroupMessage = async (spontaneous = false) => {
    if (!selectedGroup || groupSending) return;
    if (!runtime.isReady) {
      notify(
        'Chưa có Proxy Endpoint để chat nhóm. Hãy cấu hình trong "Cài đặt AI".',
        'err',
      );
      return;
    }
    const activeGroup = selectedGroup;
    const directMembers = activeGroup.memberIds
      .map((id) => contactById.get(id))
      .filter((c): c is ShowbizPhoneContact => Boolean(c));
    // Nếu nhóm gia đình/bạn bè đến từ tin nhắn chủ động chưa gắn đủ contactId, tự dựng thành viên từ người đã nhắn trong nhóm
    const syntheticMembers: ShowbizPhoneContact[] = [];
    if (!directMembers.length) {
      const seenNames = new Set<string>();
      for (const m of activeGroup.messages) {
        if (m.isMc || !m.senderName?.trim()) continue;
        const k = normalizeCharacterKey(m.senderName);
        if (!k || seenNames.has(k)) continue;
        seenNames.add(k);
        syntheticMembers.push({
          id: m.senderId || `grp_syn_${k}`,
          name: m.senderName.trim(),
          handle: makeShowbizHandle(m.senderName, syntheticMembers.length + 1),
          role:
            activeGroup.groupCategory === 'family'
              ? 'Thành viên gia đình'
              : 'Bạn bè trong nhóm',
          source: 'manual',
          addedAt: activeGroup.createdAt || Date.now(),
        });
      }
    }
    const members = directMembers.length ? directMembers : syntheticMembers;
    if (!members.length) {
      notify('Nhóm hiện không còn thành viên NPC hợp lệ.', 'err');
      return;
    }

    const userText = spontaneous ? '' : groupDraft.trim();
    if (!spontaneous && !userText) return;

    const now = Date.now();
    const grpStamp = getStoryClockStamp(stateRef.current.memory?.storyClock);
    let updatedGroupForAi = activeGroup;
    if (!spontaneous && userText) {
      const mcMsg: ShowbizPhoneMessage = {
        id: `grp_mc_${now}`,
        senderId: 'mc',
        senderName: mcProfile.name,
        text: userText,
        createdAt: now,
        storyClockMinutes: grpStamp.clockMinutes,
        storyDateLabel: grpStamp.dateLabel,
        isMc: true,
      };
      setGroupDraft('');
      updatedGroupForAi = {
        ...activeGroup,
        messages: [...activeGroup.messages, mcMsg].slice(-140),
        updatedAt: now,
        unreadCount: undefined,
      };
      onUpdatePhone((prev) => ({
        ...prev,
        groups: prev.groups.map((g) =>
          g.id === activeGroup.id
            ? {
                ...g,
                messages: [...g.messages, mcMsg].slice(-140),
                updatedAt: now,
                unreadCount: undefined,
              }
            : g,
        ),
      }));
    }

    setGroupSending(true);
    try {
      const res = await sendShowbizGroupMessageWithAi(
        state,
        updatedGroupForAi,
        members,
        userText || undefined,
      );
      if (!res.ok || !res.replies?.length) {
        notify(res.error || 'Không nhận được phản hồi nhóm.', 'err');
        return;
      }
      const baseTs = Date.now();
      const replyGrpStamp = getStoryClockStamp(stateRef.current.memory?.storyClock);
      const npcMsgs: ShowbizPhoneMessage[] = res.replies.map((r, idx) => ({
        id: `grp_npc_${baseTs}_${idx}`,
        senderId: r.contactId,
        senderName: r.senderName,
        text: r.text,
        createdAt: baseTs + idx * 500,
        storyClockMinutes: replyGrpStamp.clockMinutes,
        storyDateLabel: replyGrpStamp.dateLabel,
        isMc: false,
      }));
      const fullGroupMessages = [
        ...updatedGroupForAi.messages,
        ...npcMsgs,
      ].slice(-140);
      onUpdatePhone((prev) => ({
        ...prev,
        groups: prev.groups.map((g) =>
          g.id === activeGroup.id
            ? {
                ...g,
                messages: [...g.messages, ...npcMsgs].slice(-140),
                updatedAt: baseTs,
              }
            : g,
        ),
      }));

      if (
        autoSaveMemoryEnabled &&
        shouldAutoSaveShowbizMemory(
          fullGroupMessages,
          activeGroup.lastMemorySavedAt,
        )
      ) {
        void handleSaveGroupMemory(
          activeGroup,
          members,
          fullGroupMessages,
          true,
        );
      }
    } finally {
      setGroupSending(false);
    }
  };

  // --- Handlers: Social Feed (MXH) ---
  const handlePublishMcPost = async () => {
    const content = postDraft.trim();
    const imageData = postImageDraft.trim();
    if ((!content && !imageData) || socialBusy) return;
    const now = Date.now();
    const postStamp = getStoryClockStamp(stateRef.current.memory?.storyClock);
    const hashtags = postHashtags
      .split(/[\s,]+/)
      .map((h) => h.trim())
      .filter(Boolean)
      .map((h) => (h.startsWith('#') ? h : `#${h}`))
      .slice(0, 6);

    const composedImageMeta: ShowbizVisualImageMeta | undefined =
      imageData &&
      (postImgObjectType.trim() ||
        postImgColors.trim() ||
        postImgStyle.trim() ||
        postImgDetails.trim() ||
        postImageCaptionDraft.trim())
        ? {
            ...(postImgObjectType.trim()
              ? { objectType: postImgObjectType.trim().slice(0, 80) }
              : {}),
            ...(postImgColors.trim()
              ? { colors: postImgColors.trim().slice(0, 100) }
              : {}),
            ...(postImgStyle.trim()
              ? { styleOrMaterial: postImgStyle.trim().slice(0, 120) }
              : {}),
            ...(postImgDetails.trim()
              ? { keyDetails: postImgDetails.trim().slice(0, 180) }
              : {}),
            ...(postImageCaptionDraft.trim()
              ? { caption: postImageCaptionDraft.trim().slice(0, 220) }
              : {}),
            ...(postImageMeta.trim()
              ? { imageRef: postImageMeta.trim().slice(0, 80) }
              : {}),
          }
        : undefined;
    const resolvedCaption =
      postImageCaptionDraft.trim() ||
      (composedImageMeta ? formatVisualImageMetaSummary(composedImageMeta) : '');

    const newPost: ShowbizPhonePost = {
      id: `sb_post_mc_${now}`,
      authorId: 'mc',
      authorName: mcProfile.name,
      authorHandle: mcProfile.handle,
      authorRole: mcProfile.role,
      authorType: 'user',
      verified: true,
      authorAvatarData: mcProfile.avatarData,
      isMc: true,
      content,
      ...(imageData ? { imageData, imageUpdatedAt: now } : {}),
      ...(resolvedCaption ? { imageCaption: resolvedCaption } : {}),
      ...(composedImageMeta ? { imageMeta: composedImageMeta } : {}),
      locationTag: postLocation.trim(),
      hashtags,
      likes: 1,
      shares: 0,
      likedByMc: true,
      sharedByMc: false,
      comments: [],
      createdAt: now,
      storyClockMinutes: postStamp.clockMinutes,
      storyDateLabel: postStamp.dateLabel,
      storyDayKey: postStamp.dayKey,
    };

    setPostDraft('');
    setPostLocation('');
    setPostHashtags('');
    setPostImageDraft('');
    setPostImageMeta('');
    setPostImageCaptionDraft('');
    setPostImgObjectType('');
    setPostImgColors('');
    setPostImgStyle('');
    setPostImgDetails('');
    onUpdatePhone((prev) => ({
      ...prev,
      posts: [newPost, ...prev.posts].slice(0, 80),
    }));

    if (!runtime.isReady) return;
    setReactingPostId(newPost.id);
    try {
      const res = await requestShowbizPostReactionsWithAi(
        state,
        newPost,
        phone.contacts,
        undefined,
        { mode: 'initial', includeImage: Boolean(imageData) },
      );
      if (res.ok && (res.comments?.length || res.likeDelta || res.shareDelta)) {
        const addedNpcComments = (res.comments || []).filter((cm) => !cm.isMc);
        const latestCm = addedNpcComments[addedNpcComments.length - 1];
        const stamp = getStoryClockStamp(storyClock);
        onUpdatePhone((prev) => ({
          ...prev,
          posts: prev.posts.map((p) =>
            p.id === newPost.id
              ? {
                  ...p,
                  likes: p.likes + (res.likeDelta || 0),
                  shares: (p.shares || 0) + (res.shareDelta || 0),
                  comments: dedupeShowbizPhoneComments(
                    [...p.comments, ...(res.comments || [])],
                    45,
                  ),
                  unreadCommentCount:
                    (p.unreadCommentCount || 0) + addedNpcComments.length ||
                    undefined,
                }
              : p,
          ),
          phoneNotifications:
            latestCm && addedNpcComments.length > 0
              ? [
                  {
                    id: `notif_cm_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                    kind: 'post_comment' as const,
                    senderName: latestCm.authorName,
                    senderHandle: latestCm.authorHandle,
                    preview: latestCm.text.slice(0, 120),
                    targetId: newPost.id,
                    targetTitle: newPost.content.slice(0, 48),
                    read: false,
                    createdAt: Date.now(),
                    storyDateLabel: stamp.dateLabel,
                  },
                  ...(prev.phoneNotifications || []),
                ].slice(0, 40)
              : prev.phoneNotifications,
        }));
      }
    } finally {
      setReactingPostId(null);
    }
  };

  const handleToggleHideDrama = () => {
    const next = !hideDrama;
    onUpdatePhone((prev) => ({
      ...prev,
      hideDrama: next,
    }));
    notify(
      next
        ? 'Đã bật Ẩn drama — bảng tin chỉ hiện tin cốt truyện, lịch trình & đời sống.'
        : 'Đã hiện lại toàn bộ bảng tin bao gồm drama & tin đồn showbiz.',
      'info',
    );
  };

  const handleRefreshNpcFeed = async () => {
    if (socialBusy) return;
    if (!runtime.isReady) {
      notify(
        'Chưa có Proxy Endpoint để tạo bài đăng MXH. Mở "Cài đặt AI" để cấu hình.',
        'err',
      );
      return;
    }
    let activeContacts = phone.contacts;
    if (!activeContacts.length) {
      const synced = syncShowbizContactsFromCurrentSave(state, phone);
      if (synced.nextPhone.contacts.length) {
        onUpdatePhone(() => synced.nextPhone);
        activeContacts = synced.nextPhone.contacts;
      }
    }
    setSocialBusy(true);
    try {
      const res = await generateShowbizNpcPostsWithAi(
        state,
        activeContacts,
        phone.posts,
        { hideDrama },
      );
      if (!res.ok || !res.posts?.length) {
        notify(res.error || 'Không thể tải bảng tin MXH mới.', 'err');
        return;
      }
      onUpdatePhone((prev) => {
        const withNewPosts: ShowbizPhoneState = {
          ...prev,
          posts: [...res.posts!, ...prev.posts].slice(0, 80),
        };
        return reconcileShowbizPhoneReputation(state, withNewPosts).nextPhone;
      });
      notify(
        hideDrama
          ? `Đã cập nhật ${res.posts.length} bài tin cốt truyện & đời sống (đang ẩn drama).`
          : `Đã cập nhật ${res.posts.length} bài đăng mới trên bảng tin MXH.`,
        'info',
      );
    } finally {
      setSocialBusy(false);
    }
  };

  const handleToggleLike = (postId: string) => {
    let burstTargetName = '';
    let burstCount = 0;
    let triggeredBurst = false;

    onUpdatePhone((prev) => {
      const targetPost = prev.posts.find((p) => p.id === postId);
      const nextLiked = targetPost ? !targetPost.likedByMc : false;
      let nextPhone: ShowbizPhoneState = {
        ...prev,
        posts: prev.posts.map((p) => {
          if (p.id !== postId) return p;
          const liked = !p.likedByMc;
          return {
            ...p,
            likedByMc: liked,
            likes: Math.max(0, p.likes + (liked ? 1 : -1)),
          };
        }),
      };

      if (targetPost && nextLiked && !targetPost.isMc) {
        let resolvedName = targetPost.authorName;
        let resolvedHandle = targetPost.authorHandle;
        let resolvedRole = targetPost.authorRole;

        // If liking a gossip/media post, try to resolve the featured idol/superstar mentioned inside
        if (
          targetPost.authorType === 'gossip' ||
          targetPost.authorType === 'media'
        ) {
          const hay = `${targetPost.content || ''} ${(targetPost.hashtags || []).join(' ')}`.toLowerCase();
          const matchedRel = (prev.celebrityRelationships || []).find((r) =>
            hay.includes(r.artistName.toLowerCase()),
          );
          if (matchedRel) {
            resolvedName = matchedRel.artistName;
            resolvedHandle = matchedRel.artistHandle || targetPost.authorHandle;
            resolvedRole = matchedRel.artistRole;
          } else {
            const matchedNpc = SHOWBIZ_NPC_DIRECTORY.find(
              (n) =>
                (n.category === 'kpop' ||
                  n.category === 'us_uk_music' ||
                  n.category === 'hollywood_fashion' ||
                  n.category === 'asia_vpop') &&
                hay.includes(n.name.toLowerCase()),
            );
            if (matchedNpc) {
              resolvedName = matchedNpc.name;
              resolvedHandle = matchedNpc.handle;
              resolvedRole = matchedNpc.role;
            }
          }
        }

        const sig = recordRapidLikeSignal(state, nextPhone, {
          targetName: resolvedName,
          targetHandle: resolvedHandle,
          targetRole: resolvedRole,
          postId: targetPost.id,
        });
        nextPhone = sig.nextPhone;
        if (sig.triggeredBurst) {
          burstTargetName = resolvedName;
          burstCount = sig.burstCount;
          triggeredBurst = true;
        }
      }

      return nextPhone;
    });

    if (triggeredBurst && burstTargetName) {
      onShowBanner?.(
        `Bạn vừa thả tim liên tục ×${burstCount} cho ${burstTargetName} — fan trên Threads có thể đã chụp màn hình & soi hint!`,
        'info',
      );
    }
  };

  const handleToggleShare = (postId: string) => {
    onUpdatePhone((prev) => ({
      ...prev,
      posts: prev.posts.map((p) => {
        if (p.id !== postId) return p;
        const nextShared = !p.sharedByMc;
        return {
          ...p,
          sharedByMc: nextShared,
          shares: Math.max(0, (p.shares || 0) + (nextShared ? 1 : -1)),
        };
      }),
    }));
  };

  const handleShareContactToSocial = (
    contact: ShowbizPhoneContact,
    displayHandle: string,
    mode: 'music_pr' | 'profile_pr' | 'engage_boost',
  ) => {
    const cleanTag = contact.name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .replace(/[^a-zA-Z0-9]+/g, '')
      .slice(0, 22);
    const roleLower = `${contact.role || ''} ${contact.bio || ''}`.toLowerCase();
    const isMusicRole =
      /(?:ca\s*s[ĩi]|idol|rapper|nh[ạa]c|producer|singer|vocal|album|mv|nh[óo]m\s*nh[ạa]c|girl\s*group|boy\s*group)/i.test(
        roleLower,
      );
    const isActorRole =
      /(?:di[ễe]n\s*vi[êe]n|phim|[đd][ạa]o\s*di[ễe]n|actor|actress|drama)/i.test(
        roleLower,
      );
    const isFashionRole =
      /(?:ng[ưư][ờo]i\s*m[ẫa]u|model|th[ờo]i\s*trang|fashion|stylist|nh[ãa]n\s*h[àa]ng)/i.test(
        roleLower,
      );

    let draftText = '';
    let hashtagsText = '';

    if (mode === 'music_pr') {
      if (isActorRole && !isMusicRole) {
        draftText = `Mọi người nhớ ghé ủng hộ dự án mới của ${contact.name} (${displayHandle}) nhé! Tạo hình với diễn xuất đợt này cuốn thật sự, vào tương tác đẩy nhiệt giúp ${contact.name} nào.`;
        hashtagsText = `${cleanTag ? `#${cleanTag} ` : ''}#DuAnMoi #Showbiz`;
      } else if (isFashionRole && !isMusicRole) {
        draftText = `Vừa lướt bộ ảnh & dự án mới của ${contact.name} (${displayHandle}) mà phải share liền cho cả nhà xem. Thần thái đỉnh quá, ai chưa follow thì ghé trang ${displayHandle} nhé!`;
        hashtagsText = `${cleanTag ? `#${cleanTag} ` : ''}#Fashion #Showbiz`;
      } else {
        draftText = `Bật đi bật lại bài mới của ${contact.name} (${displayHandle}) từ nãy tới giờ luôn 🎧 Mọi người qua nghe ủng hộ và thả tương tác đẩy nhiệt cho sản phẩm mới của ${contact.name} nhé!`;
        hashtagsText = `${cleanTag ? `#${cleanTag} ` : ''}#NhacMoi #StreamNow #Showbiz`;
      }
    } else if (mode === 'profile_pr') {
      draftText = `Góc giới thiệu tài khoản chất lượng cho mọi người: ${contact.name} (${displayHandle})${contact.role ? ` — ${contact.role}` : ''}. Ai hay hóng lịch trình & sản phẩm mới thì nhớ bấm theo dõi ${displayHandle} ngay nhé!`;
      hashtagsText = `${cleanTag ? `#${cleanTag} ` : ''}#Recommend #Showbiz`;
    } else {
      draftText = `Tag nhẹ ${displayHandle} lên sóng kéo tương tác hôm nay ✨ Mọi người có câu hỏi hay muốn thấy ${mcProfile.name} x ${contact.name} kết hợp dự án gì tiếp theo thì comment bên dưới nha!`;
      hashtagsText = `${cleanTag ? `#${cleanTag} ` : ''}#Collab #TuongTac`;
    }

    setPostDraft(draftText);
    setPostHashtags(hashtagsText);
    setSharingContactId(null);
    setActiveTab('social');
    setMobileDmThreadOpen(false);
    notify(
      `Đã soạn bài chia sẻ ${contact.name} (${displayHandle}) trên Bảng tin MXH — chỉnh thêm hoặc bấm "Đăng bài" ngay để kích tương tác!`,
      'info',
    );
    window.setTimeout(() => {
      postComposerRef.current?.focus();
      postComposerRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 60);
  };

  const handleRemoveImageFromPost = (postId: string) => {
    onUpdatePhone((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              imageData: undefined,
              imageCaption: undefined,
              imageUpdatedAt: undefined,
            }
          : p,
      ),
    }));
    notify('Đã gỡ ảnh khỏi bài đăng (nội dung gốc được giữ nguyên).', 'info');
  };

  const reactingPostLockRef = useRef<string | null>(null);

  const handleSubmitComment = async (
    post: ShowbizPhonePost,
    commentText: string,
  ) => {
    const text = commentText.trim();
    if (!text || reactingPostLockRef.current) return;
    reactingPostLockRef.current = post.id;

    const latestPost =
      (stateRef.current.showbizPhone?.posts || []).find((p) => p.id === post.id) ||
      post;
    const now = Date.now();
    const mcComment = {
      id: `sb_cm_mc_${now}_${Math.random().toString(36).slice(2, 5)}`,
      authorId: 'mc',
      authorName: mcProfile.name,
      authorHandle: mcProfile.handle,
      authorGroup: 'mc' as const,
      authorBadge: 'Main',
      text,
      likes: 1,
      createdAt: now,
      isMc: true,
    };
    const updatedPost: ShowbizPhonePost = {
      ...latestPost,
      comments: dedupeShowbizPhoneComments([...latestPost.comments, mcComment], 45),
    };
    onUpdatePhone((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        p.id === post.id
          ? {
              ...p,
              comments: dedupeShowbizPhoneComments([...p.comments, mcComment], 45),
              unreadCommentCount: undefined,
            }
          : p,
      ),
    }));

    if (!runtime.isReady) {
      reactingPostLockRef.current = null;
      return;
    }
    setReactingPostId(post.id);
    try {
      const liveContacts =
        stateRef.current.showbizPhone?.contacts || phone.contacts;
      const res = await requestShowbizPostReactionsWithAi(
        stateRef.current,
        updatedPost,
        liveContacts,
        text,
        { mode: 'comment_reply', includeImage: Boolean(updatedPost.imageData) },
      );
      if (res.ok && res.comments?.length) {
        const addedNpcComments = res.comments.filter((cm) => !cm.isMc);
        const latestCm = addedNpcComments[addedNpcComments.length - 1];
        const stamp = getStoryClockStamp(storyClock);
        onUpdatePhone((prev) => ({
          ...prev,
          posts: prev.posts.map((p) =>
            p.id === post.id
              ? {
                  ...p,
                  likes: p.likes + (res.likeDelta || 0),
                  shares: (p.shares || 0) + (res.shareDelta || 0),
                  comments: dedupeShowbizPhoneComments(
                    [...p.comments, ...res.comments!],
                    45,
                  ),
                  unreadCommentCount: p.isMc
                    ? (p.unreadCommentCount || 0) + addedNpcComments.length ||
                      undefined
                    : p.unreadCommentCount,
                }
              : p,
          ),
          phoneNotifications:
            post.isMc && latestCm && addedNpcComments.length > 0
              ? [
                  {
                    id: `notif_cm_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                    kind: 'post_comment' as const,
                    senderName: latestCm.authorName,
                    senderHandle: latestCm.authorHandle,
                    preview: latestCm.text.slice(0, 120),
                    targetId: post.id,
                    targetTitle: post.content.slice(0, 48),
                    read: false,
                    createdAt: Date.now(),
                    storyDateLabel: stamp.dateLabel,
                  },
                  ...(prev.phoneNotifications || []),
                ].slice(0, 40)
              : prev.phoneNotifications,
        }));
        const directCount = addedNpcComments.filter((c) =>
          Boolean(c.replyToCommentId),
        ).length;
        if (directCount > 0) {
          notify(
            `Đã nhận +${directCount} phản hồi trực tiếp cho bình luận của bạn.`,
            'info',
          );
        }
      }
    } finally {
      reactingPostLockRef.current = null;
      setReactingPostId(null);
    }
  };

  const handleRefreshPostInteractions = async (post: ShowbizPhonePost) => {
    if (reactingPostLockRef.current) return;
    if (!runtime.isReady) {
      notify(
        'Chưa có Proxy Endpoint để làm mới tương tác. Mở "Cài đặt AI" để cấu hình.',
        'err',
      );
      return;
    }
    reactingPostLockRef.current = post.id;
    setReactingPostId(post.id);
    try {
      const latestPost =
        (stateRef.current.showbizPhone?.posts || []).find((p) => p.id === post.id) ||
        post;
      const liveContacts =
        stateRef.current.showbizPhone?.contacts || phone.contacts;
      const res = await requestShowbizPostReactionsWithAi(
        stateRef.current,
        latestPost,
        liveContacts,
        undefined,
        {
          mode: 'refresh_interactions',
          includeImage: Boolean(latestPost.imageData),
        },
      );
      if (!res.ok) {
        notify(res.error || 'Không thể làm mới tương tác bài viết.', 'err');
        return;
      }
      const refreshedAt = Date.now();
      const addedNpcComments = (res.comments || []).filter((cm) => !cm.isMc);
      const latestCm = addedNpcComments[addedNpcComments.length - 1];
      const stamp = getStoryClockStamp(storyClock);
      onUpdatePhone((prev) => ({
        ...prev,
        posts: prev.posts.map((p) => {
          if (p.id !== post.id) return p;
          const keptMcComments = (p.comments || []).filter((c) => c.isMc);
          const existingDirectReplies = (p.comments || []).filter(
            (c) => !c.isMc && Boolean(c.replyToCommentId),
          );
          const existingOtherComments = (p.comments || []).filter(
            (c) => !c.isMc && !c.replyToCommentId,
          );
          const combinedRaw = res.replaceNpcComments
            ? [...keptMcComments, ...(res.comments || []), ...existingDirectReplies]
            : [
                ...keptMcComments,
                ...(res.comments || []),
                ...existingDirectReplies,
                ...existingOtherComments,
              ];
          const nextComments = dedupeShowbizPhoneComments(combinedRaw, 45);
          return {
            ...p,
            // Bảo toàn tuyệt đối imageData & nội dung gốc của bài đăng
            likes: p.likes + (res.likeDelta || 0),
            shares: (p.shares || 0) + (res.shareDelta || 0),
            comments: nextComments,
            unreadCommentCount: p.isMc
              ? (p.unreadCommentCount || 0) + addedNpcComments.length ||
                undefined
              : p.unreadCommentCount,
            lastRefreshedAt: refreshedAt,
          };
        }),
        phoneNotifications:
          post.isMc && latestCm && addedNpcComments.length > 0
            ? [
                {
                  id: `notif_cm_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                  kind: 'post_comment' as const,
                  senderName: latestCm.authorName,
                  senderHandle: latestCm.authorHandle,
                  preview: latestCm.text.slice(0, 120),
                  targetId: post.id,
                  targetTitle: post.content.slice(0, 48),
                  read: false,
                  createdAt: refreshedAt,
                  storyDateLabel: stamp.dateLabel,
                },
                ...(prev.phoneNotifications || []),
              ].slice(0, 40)
            : prev.phoneNotifications,
      }));
      const directReplyCount = (res.comments || []).filter(
        (c) => !c.isMc && Boolean(c.replyToCommentId),
      ).length;
      notify(
        directReplyCount > 0
          ? `Đã làm mới tương tác (+${directReplyCount} phản hồi trực tiếp bình luận của bạn, tổng ${res.comments?.length || 0} bình luận mới).`
          : post.imageData
            ? `Đã làm mới tương tác theo nội dung + bức ảnh (+${res.likeDelta || 0} like, +${res.shareDelta || 0} share, ${res.comments?.length || 0} bình luận đa nguồn).`
            : `Đã làm mới tương tác (+${res.likeDelta || 0} like, +${res.shareDelta || 0} share, ${res.comments?.length || 0} bình luận).`,
        'info',
      );
    } finally {
      reactingPostLockRef.current = null;
      setReactingPostId(null);
    }
  };

  const handleToggleIdentityEditor = () => {
    setIdentityEditorOpen((open) => {
      const next = !open;
      if (next) {
        setSocialNameDraft(mcProfile.customDisplayName || mcProfile.name);
        setSocialHandleDraft(mcProfile.customHandle || mcProfile.handle);
        setHandleManuallyEdited(Boolean(mcProfile.customHandle));
      }
      return next;
    });
  };

  const handleSaveSocialIdentity = () => {
    const cleanName = sanitizeShowbizDisplayName(socialNameDraft);
    const rawCleanHandle = sanitizeShowbizCustomHandle(socialHandleDraft);

    if (!cleanName && !rawCleanHandle) {
      onUpdatePhone((prev) => ({
        ...prev,
        customDisplayName: undefined,
        customHandle: undefined,
      }));
      setIdentityEditorOpen(false);
      notify(
        `Đã đặt lại tài khoản Điện thoại Showbiz về mặc định: ${mcProfile.realName} (${mcProfile.defaultHandle}).`,
        'info',
      );
      return;
    }

    const nextDisplayName = cleanName || mcProfile.realName;
    const derivedHandle =
      rawCleanHandle ||
      sanitizeShowbizCustomHandle(makeShowbizHandle(nextDisplayName, 0)) ||
      mcProfile.defaultHandle;

    const sameAsDefault =
      nextDisplayName === mcProfile.realName &&
      derivedHandle === mcProfile.defaultHandle;

    onUpdatePhone((prev) => ({
      ...prev,
      customDisplayName: sameAsDefault ? undefined : nextDisplayName,
      customHandle: sameAsDefault ? undefined : derivedHandle,
    }));
    setSocialNameDraft(nextDisplayName);
    setSocialHandleDraft(derivedHandle);
    setIdentityEditorOpen(false);
    notify(
      sameAsDefault
        ? `Đã dùng lại tên mặc định của save: ${mcProfile.realName} (${mcProfile.defaultHandle}).`
        : `Đã cập nhật tài khoản MXH: ${nextDisplayName} (${derivedHandle}). Thẻ Main "${mcProfile.realName}" trong truyện vẫn giữ nguyên.`,
      'info',
    );
  };

  const handleResetSocialIdentity = () => {
    onUpdatePhone((prev) => ({
      ...prev,
      customDisplayName: undefined,
      customHandle: undefined,
    }));
    setSocialNameDraft(mcProfile.realName);
    setSocialHandleDraft(mcProfile.defaultHandle);
    setHandleManuallyEdited(false);
    setIdentityEditorOpen(false);
    notify(
      `Đã đặt lại về mặc định theo save: ${mcProfile.realName} (${mcProfile.defaultHandle}).`,
      'info',
    );
  };

  const handleBridgePostToStory = (post: ShowbizPhonePost) => {
    const prompt = formatShowbizPostForStoryBridge(post, mcProfile.name, {
      handle: mcProfile.handle,
      realName: mcProfile.realName,
    });
    onUpdatePhone((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        p.id === post.id ? { ...p, bridgedToStoryAt: Date.now() } : p,
      ),
    }));
    onBridgeToStory(prompt);
  };

  const markContactRead = (contactId: string) => {
    const target = phone.contacts.find((c) => c.id === contactId);
    const hasUnreadNotif = (phone.phoneNotifications || []).some(
      (n) => !n.read && n.kind === 'dm' && n.targetId === contactId,
    );
    if ((!target || !target.unreadCount) && !hasUnreadNotif) return;
    onUpdatePhone((prev) => ({
      ...prev,
      contacts: prev.contacts.map((c) =>
        c.id === contactId ? { ...c, unreadCount: undefined } : c,
      ),
      phoneNotifications: (prev.phoneNotifications || []).map((n) =>
        !n.read && n.kind === 'dm' && n.targetId === contactId
          ? { ...n, read: true }
          : n,
      ),
    }));
  };

  const markGroupRead = (groupId: string) => {
    const target = phone.groups.find((g) => g.id === groupId);
    const hasUnreadNotif = (phone.phoneNotifications || []).some(
      (n) => !n.read && n.kind === 'group' && n.targetId === groupId,
    );
    if ((!target || !target.unreadCount) && !hasUnreadNotif) return;
    onUpdatePhone((prev) => ({
      ...prev,
      groups: prev.groups.map((g) =>
        g.id === groupId ? { ...g, unreadCount: undefined } : g,
      ),
      phoneNotifications: (prev.phoneNotifications || []).map((n) =>
        !n.read && n.kind === 'group' && n.targetId === groupId
          ? { ...n, read: true }
          : n,
      ),
    }));
  };

  const markPostCommentsRead = (postId: string) => {
    onUpdatePhone((prev) => markPostCommentsAsRead(prev, postId));
  };

  const handleMarkAllIncomingRead = () => {
    if (unreadSummary.total <= 0) return;
    onUpdatePhone((prev) => markAllPhoneNotificationsAsRead(prev));
    notify('Đã đánh dấu đã đọc toàn bộ thông báo & tin nhắn chưa đọc.', 'info');
  };

  const handleCheckIncomingMessages = async (
    focusOverride?: ShowbizIncomingFocus,
  ) => {
    if (incomingLoading) return;
    if (!runtime.isReady) {
      notify(
        'Chưa có Proxy Endpoint để nhận tin nhắn đến. Mở "Cài đặt AI" để cấu hình.',
        'err',
      );
      return;
    }
    const activeFocus = focusOverride || incomingFocus;
    setIncomingLoading(true);
    try {
      const batch = await generateShowbizIncomingMessagesWithAi(state, phone, {
        focus: activeFocus,
      });
      if (!batch.ok) {
        notify(
          batch.error || 'Chưa nhận được tin nhắn mới từ AI lúc này.',
          'err',
        );
        return;
      }

      let appliedDm = 0;
      let appliedGroup = 0;
      onUpdatePhone((prev) => {
        const applied = applyShowbizIncomingBatchToPhone(state, prev, batch);
        appliedDm = applied.addedDmCount;
        appliedGroup = applied.addedGroupMsgCount;
        return applied.nextPhone;
      });

      const parts: string[] = [];
      if (appliedDm > 0) parts.push(`${appliedDm} tin DM`);
      if (appliedGroup > 0) parts.push(`${appliedGroup} tin nhóm`);
      notify(
        parts.length
          ? `Đã nhận ${parts.join(' và ')} mới gửi tới ${mcProfile.name} (${mcProfile.handle}).`
          : 'Không có tin nhắn mới phát sinh trong đợt kiểm tra này.',
        'info',
      );
    } finally {
      setIncomingLoading(false);
    }
  };

  const handleOpenUnreadItem = (item: {
    targetType: 'dm' | 'group' | 'post_comment' | 'beef';
    targetId: string;
  }) => {
    if (item.targetType === 'dm') {
      setActiveTab('dm');
      setDmFilterTab('all');
      setDmTimeFilter('all');
      setDmSearchQuery('');
      setSelectedContactId(item.targetId);
      setMobileDmThreadOpen(true);
      setShowContactMemories(false);
      markContactRead(item.targetId);
    } else if (item.targetType === 'group') {
      setActiveTab('groups');
      setSelectedGroupId(item.targetId);
      setMobileGroupOpen(true);
      markGroupRead(item.targetId);
    } else if (item.targetType === 'post_comment') {
      setActiveTab('social');
      markPostCommentsRead(item.targetId);
      setIncomingPanelOpen(false);
    } else if (item.targetType === 'beef') {
      setActiveTab('beef');
      onUpdatePhone((prev) => ({
        ...prev,
        phoneNotifications: (prev.phoneNotifications || []).map((n) =>
          !n.read && n.kind === 'beef' ? { ...n, read: true } : n,
        ),
      }));
      setIncomingPanelOpen(false);
    }
  };

  const handleDeletePost = (postId: string) => {
    onUpdatePhone((prev) => ({
      ...prev,
      posts: prev.posts.filter((p) => p.id !== postId),
    }));
  };

  // Stable action bridge for memoized virtualized list rows (prevents re-rendering visible rows on unrelated state updates)
  const listActionsRef = useRef({
    markContactRead,
    handleShareContactToSocial,
    handleDeleteContact,
    handleToggleDmMessageLike,
    markGroupRead,
    handleDeleteGroup,
    handleToggleGroupMessageLike,
    handleDeletePost,
    handleRemoveImageFromPost,
    handlePasteFromClipboardApi,
    handleAttachImageToExistingPost,
    notify,
    handleToggleLike,
    handleToggleShare,
    handleRefreshPostInteractions,
    handleBridgePostToStory,
    handleSubmitComment,
    markPostCommentsRead,
  });
  listActionsRef.current = {
    markContactRead,
    handleShareContactToSocial,
    handleDeleteContact,
    handleToggleDmMessageLike,
    markGroupRead,
    handleDeleteGroup,
    handleToggleGroupMessageLike,
    handleDeletePost,
    handleRemoveImageFromPost,
    handlePasteFromClipboardApi,
    handleAttachImageToExistingPost,
    notify,
    handleToggleLike,
    handleToggleShare,
    handleRefreshPostInteractions,
    handleBridgePostToStory,
    handleSubmitComment,
    markPostCommentsRead,
  };

  const stableToggleDmSection = useCallback((group: 'known' | 'stranger') => {
    setDmSectionOpen((prev) => ({
      ...prev,
      [group]: !prev[group],
    }));
  }, []);

  const stableOpenContactDm = useCallback((contactId: string) => {
    setSelectedContactId(contactId);
    setMobileDmThreadOpen(true);
    setShowContactMemories(false);
    listActionsRef.current.markContactRead(contactId);
  }, []);

  const stableToggleShareContact = useCallback((contactId: string) => {
    setSharingContactId((prev) => (prev === contactId ? null : contactId));
  }, []);

  const stableCloseShareContact = useCallback(() => {
    setSharingContactId(null);
  }, []);

  const stableShareContactToSocial = useCallback(
    (
      contact: ShowbizPhoneContact,
      displayHandle: string,
      mode: ShareContactSocialMode,
    ) => {
      listActionsRef.current.handleShareContactToSocial(
        contact,
        displayHandle,
        mode,
      );
    },
    [],
  );

  const stableDeleteContact = useCallback((contact: ShowbizPhoneContact) => {
    listActionsRef.current.handleDeleteContact(contact);
  }, []);

  const stableToggleDmLike = useCallback((contactId: string, msgId: string) => {
    listActionsRef.current.handleToggleDmMessageLike(contactId, msgId);
  }, []);

  const stableToggleGroupMember = useCallback((contactId: string) => {
    setNewGroupMemberIds((prev) =>
      prev.includes(contactId)
        ? prev.filter((id) => id !== contactId)
        : [...prev, contactId],
    );
  }, []);

  const stableOpenGroupRoom = useCallback((groupId: string) => {
    setSelectedGroupId(groupId);
    setMobileGroupOpen(true);
    listActionsRef.current.markGroupRead(groupId);
  }, []);

  const stableDeleteGroup = useCallback((group: ShowbizPhoneGroup) => {
    listActionsRef.current.handleDeleteGroup(group);
  }, []);

  const stableToggleGroupLike = useCallback((groupId: string, msgId: string) => {
    listActionsRef.current.handleToggleGroupMessageLike(groupId, msgId);
  }, []);

  const stableDeletePost = useCallback((postId: string) => {
    listActionsRef.current.handleDeletePost(postId);
  }, []);

  const stableOpenLightbox = useCallback((url: string) => {
    setLightboxImageUrl(url);
  }, []);

  const stableTriggerPickPostImage = useCallback((postId: string) => {
    pendingAttachPostIdRef.current = postId;
    postFileInputRef.current?.click();
  }, []);

  const stableRemoveImageFromPost = useCallback((postId: string) => {
    listActionsRef.current.handleRemoveImageFromPost(postId);
  }, []);

  const stableToggleAttachPanel = useCallback((postId: string) => {
    setAttachPanelPostId((cur) => (cur === postId ? null : postId));
  }, []);

  const stableCloseAttachPanel = useCallback(() => {
    setAttachPanelPostId(null);
  }, []);

  const stablePasteClipboardToPost = useCallback((postId: string) => {
    void listActionsRef.current.handlePasteFromClipboardApi(postId);
  }, []);

  const stablePasteFileToPost = useCallback((postId: string, file: File) => {
    void listActionsRef.current.handleAttachImageToExistingPost(postId, file);
  }, []);

  const stableNotifyError = useCallback((msg: string) => {
    listActionsRef.current.notify(msg, 'err');
  }, []);

  const stableTogglePostLike = useCallback((postId: string) => {
    listActionsRef.current.handleToggleLike(postId);
  }, []);

  const stableTogglePostShare = useCallback((postId: string) => {
    listActionsRef.current.handleToggleShare(postId);
  }, []);

  const stableRefreshPostInteractions = useCallback((post: ShowbizPhonePost) => {
    void listActionsRef.current.handleRefreshPostInteractions(post);
  }, []);

  const stableBridgePostToStory = useCallback((post: ShowbizPhonePost) => {
    listActionsRef.current.handleBridgePostToStory(post);
  }, []);

  const stableSubmitPostComment = useCallback(
    (post: ShowbizPhonePost, commentText: string) => {
      void listActionsRef.current.handleSubmitComment(post, commentText);
    },
    [],
  );

  const stableOpenArtistProfile = useCallback(
    (target: ArtistProfileTarget) => {
      if (phoneScrollRef.current) {
        savedSocialScrollTopRef.current = phoneScrollRef.current.scrollTop;
        phoneScrollRef.current.scrollTop = 0;
      }
      setSelectedArtistProfile(target);
    },
    [],
  );

  const handleCloseArtistProfile = useCallback(() => {
    setLightboxImageUrl(null);
    setSelectedArtistProfile(null);
    requestAnimationFrame(() => {
      if (phoneScrollRef.current) {
        phoneScrollRef.current.scrollTop = savedSocialScrollTopRef.current || 0;
      }
    });
  }, []);

  const handleOpenShareToDm = useCallback(
    (payload: { title: string; summary: string; kind: 'news' | 'video' | 'post' }) => {
      setDmSharePayload(payload);
      setDmShareSearch('');
      setDmShareNote('');
    },
    [],
  );

  const stableSharePostToDm = useCallback(
    (post: ShowbizPhonePost) => {
      handleOpenShareToDm({
        kind: 'post',
        title: `Bài đăng MXH của ${post.authorName} (${post.authorHandle})`,
        summary: (
          post.content ||
          post.photoFrame?.sceneDescription ||
          post.sharedNews?.headline ||
          'Bài đăng mới trên MXH Showbiz'
        ).slice(0, 180),
      });
    },
    [handleOpenShareToDm],
  );

  const handleConfirmShareToDm = useCallback(
    (contact: ShowbizPhoneContact) => {
      if (!dmSharePayload) return;
      const kindLabel =
        dmSharePayload.kind === 'news'
          ? 'Bản tin Showbiz'
          : dmSharePayload.kind === 'video'
            ? 'Video ShowbizTube'
            : 'Bài đăng MXH';
      const noteText = dmShareNote.trim();
      const bodyParts = [
        `[Chia sẻ ${kindLabel}]`,
        dmSharePayload.title,
        dmSharePayload.summary ? `"${dmSharePayload.summary.slice(0, 180)}"` : '',
        noteText ? `💬 ${noteText}` : '',
      ].filter(Boolean);
      const sharedText = bodyParts.join('\n');
      const now = Date.now();
      const shareStamp = getStoryClockStamp(stateRef.current.memory?.storyClock);
      const msg: ShowbizPhoneMessage = {
        id: `sb_dm_share_${now}_${Math.random().toString(36).slice(2, 6)}`,
        senderId: 'mc',
        senderName: mcProfile.name,
        text: sharedText,
        createdAt: now,
        storyClockMinutes: shareStamp.clockMinutes,
        storyDateLabel: shareStamp.dateLabel,
        isMc: true,
      };
      onUpdatePhone((prev) => ({
        ...prev,
        dmThreads: {
          ...prev.dmThreads,
          [contact.id]: [...(prev.dmThreads?.[contact.id] || []), msg],
        },
      }));
      setDmSharePayload(null);
      setDmShareNote('');
      setDmShareSearch('');
      setSelectedContactId(contact.id);
      setMobileDmThreadOpen(true);
      setActiveTab('dm');
      onShowBanner?.(
        `Đã chia sẻ ${kindLabel.toLowerCase()} vào khung DM với ${contact.name}.`,
        'info',
      );
    },
    [dmShareNote, dmSharePayload, mcProfile.name, onShowBanner, onUpdatePhone],
  );

  const handleOpenDmFromProfile = useCallback(
    (target: {
      name: string;
      handle: string;
      contactId?: string;
      role?: string;
      avatarData?: string;
      followers?: number;
      verified?: boolean;
    }) => {
      const targetNameKey = target.name.trim().toLowerCase();
      const targetHandleKey = (target.handle || '').trim().toLowerCase();
      const existing =
        (target.contactId
          ? phone.contacts.find((c) => c.id === target.contactId)
          : undefined) ||
        phone.contacts.find(
          (c) =>
            c.name.trim().toLowerCase() === targetNameKey ||
            (targetHandleKey &&
              (c.handle || '').trim().toLowerCase() === targetHandleKey),
        );

      let resolvedContactId = existing?.id;
      if (!resolvedContactId) {
        const cleanSlug =
          target.handle.replace(/^@/, '') ||
          target.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '')
            .slice(0, 18) ||
          'artist';
        const newContact: ShowbizPhoneContact = {
          id: `sb_ct_star_${cleanSlug}_${Date.now().toString(36)}`,
          name: target.name,
          handle: target.handle.startsWith('@')
            ? target.handle
            : `@${cleanSlug}`,
          role: target.role || 'Nghệ sĩ Showbiz',
          relation: 'Người nổi tiếng trong hệ sinh thái BXH',
          bio: `${target.name} — ${target.role || 'Nghệ sĩ nổi tiếng'}.`,
          verified: target.verified ?? true,
          avatarData: target.avatarData,
          followers: target.followers || 250_000,
          source: 'save_npc',
          contactChannel:
            (target.followers || 0) >= 3_000_000 ? 'page' : 'stranger',
          addedAt: Date.now(),
        };
        resolvedContactId = newContact.id;
        onUpdatePhone((cur) => {
          if (
            cur.contacts.some(
              (c) => c.name.trim().toLowerCase() === targetNameKey,
            )
          ) {
            return cur;
          }
          return {
            ...cur,
            contacts: [...cur.contacts, newContact],
          };
        });
      }

      setSelectedArtistProfile(null);
      setSelectedContactId(resolvedContactId);
      setMobileDmThreadOpen(true);
      setActiveTab('dm');
    },
    [onUpdatePhone, phone.contacts],
  );

  // Pre-compute online status map per contact so scrolling/typing never recalculates status
  const contactOnlineStatusById = useMemo(() => {
    const map = new Map<string, ContactOnlineStatus>();
    for (const c of cleanContacts) {
      const msgs = phone.dmThreads[c.id];
      const lastMsg = msgs && msgs.length > 0 ? msgs[msgs.length - 1] : undefined;
      map.set(
        c.id,
        resolveShowbizContactOnlineStatus(c, state, lastMsg?.createdAt),
      );
    }
    return map;
  }, [cleanContacts, phone.dmThreads, state]);

  // Pre-compute memoized virtual rows for DM contacts list
  const dmRowsLayout = useMemo(() => {
    const isSearching =
      Boolean(dmSearchQuery.trim()) || dmTimeFilter !== 'all';
    const showKnownSection =
      (dmFilterTab === 'all' || dmFilterTab === 'known') &&
      categorizedDmContacts.known.length > 0;
    const showStrangerSection =
      (dmFilterTab === 'all' || dmFilterTab === 'stranger') &&
      categorizedDmContacts.stranger.length > 0;

    const isKnownOpen =
      isSearching || dmFilterTab === 'known' || dmSectionOpen.known;
    const isStrangerOpen =
      isSearching ||
      dmFilterTab === 'stranger' ||
      !showKnownSection ||
      dmSectionOpen.stranger;

    const rows: DmVirtualRow[] = [];
    if (showKnownSection) {
      rows.push({
        kind: 'header',
        id: 'hdr_known',
        group: 'known',
        count: categorizedDmContacts.known.length,
        open: isKnownOpen,
      });
      if (isKnownOpen) {
        for (const c of categorizedDmContacts.known) {
          rows.push({ kind: 'contact', id: c.id, contact: c });
        }
      }
    }
    if (showStrangerSection) {
      rows.push({
        kind: 'header',
        id: 'hdr_stranger',
        group: 'stranger',
        count: categorizedDmContacts.stranger.length,
        open: isStrangerOpen,
      });
      if (isStrangerOpen) {
        for (const c of categorizedDmContacts.stranger) {
          rows.push({ kind: 'contact', id: c.id, contact: c });
        }
      }
    }

    return {
      hasVisibleSections: showKnownSection || showStrangerSection,
      rows,
    };
  }, [
    dmSearchQuery,
    dmTimeFilter,
    dmFilterTab,
    categorizedDmContacts,
    dmSectionOpen,
  ]);

  const selectedGroupMemberIdSet = useMemo(
    () => new Set(newGroupMemberIds),
    [newGroupMemberIds],
  );

  // Stable VirtualList key / height / render callbacks
  const getDmRowKey = useCallback((row: DmVirtualRow) => row.id, []);
  const estimateDmRowHeight = useCallback(
    (row: DmVirtualRow) => (row.kind === 'header' ? 34 : 84),
    [],
  );

  const selectedContactIdValue = selectedContact?.id;
  const selectedContactNameValue = selectedContact?.name || '';
  const selectedGroupIdValue = selectedGroup?.id;

  const renderDmRow = useCallback(
    (row: DmVirtualRow) => {
      if (row.kind === 'header') {
        return (
          <ShowbizDmSectionHeaderRow
            group={row.group}
            count={row.count}
            open={row.open}
            onToggle={stableToggleDmSection}
          />
        );
      }
      const c = row.contact;
      const msgs = phone.dmThreads[c.id];
      const lastMsg = msgs && msgs.length > 0 ? msgs[msgs.length - 1] : undefined;
      const onlineStatus =
        contactOnlineStatusById.get(c.id) ||
        resolveShowbizContactOnlineStatus(c, state, lastMsg?.createdAt);
      return (
        <ShowbizDmContactRow
          contact={c}
          lastMsg={lastMsg}
          storyClock={storyClock}
          active={selectedContactIdValue === c.id}
          onlineStatus={onlineStatus}
          isShareMenuOpen={sharingContactId === c.id}
          mcName={mcProfile.name}
          scrollRootRef={dmListScrollRef}
          onOpenContact={stableOpenContactDm}
          onToggleShare={stableToggleShareContact}
          onCloseShare={stableCloseShareContact}
          onShareSocial={stableShareContactToSocial}
          onDeleteContact={stableDeleteContact}
        />
      );
    },
    [
      phone.dmThreads,
      contactOnlineStatusById,
      state,
      storyClock,
      selectedContactIdValue,
      sharingContactId,
      mcProfile.name,
      stableToggleDmSection,
      stableOpenContactDm,
      stableToggleShareContact,
      stableCloseShareContact,
      stableShareContactToSocial,
      stableDeleteContact,
    ],
  );

  const getMessageKey = useCallback((msg: ShowbizPhoneMessage) => msg.id, []);
  const estimateDmMsgHeight = useCallback(
    (msg: ShowbizPhoneMessage) =>
      Math.min(
        240,
        (msg.deliveryMode === 'proxy_reply' ? 84 : 64) +
          Math.ceil((msg.text?.length || 0) / 38) * 18,
      ),
    [],
  );
  const renderDmMsg = useCallback(
    (msg: ShowbizPhoneMessage) => (
      <ShowbizDmMessageRow
        msg={msg}
        contactId={selectedContactIdValue || ''}
        contactName={selectedContactNameValue}
        storyClock={storyClock}
        onToggleLike={stableToggleDmLike}
      />
    ),
    [
      selectedContactIdValue,
      selectedContactNameValue,
      storyClock,
      stableToggleDmLike,
    ],
  );

  const getContactKey = useCallback((c: ShowbizPhoneContact) => c.id, []);
  const estimateGroupPickerHeight = useCallback(() => 32, []);
  const renderGroupPickerRow = useCallback(
    (c: ShowbizPhoneContact) => (
      <ShowbizGroupMemberPickerRow
        contact={c}
        checked={selectedGroupMemberIdSet.has(c.id)}
        onToggle={stableToggleGroupMember}
      />
    ),
    [selectedGroupMemberIdSet, stableToggleGroupMember],
  );

  const getGroupKey = useCallback((grp: ShowbizPhoneGroup) => grp.id, []);
  const estimateGroupRowHeight = useCallback(() => 64, []);
  const renderGroupRow = useCallback(
    (grp: ShowbizPhoneGroup) => (
      <ShowbizGroupListRow
        group={grp}
        active={selectedGroupIdValue === grp.id}
        mcName={mcProfile.name}
        onOpenGroup={stableOpenGroupRoom}
        onDeleteGroup={stableDeleteGroup}
      />
    ),
    [
      selectedGroupIdValue,
      mcProfile.name,
      stableOpenGroupRoom,
      stableDeleteGroup,
    ],
  );

  const estimateGroupMsgHeight = useCallback(
    (msg: ShowbizPhoneMessage) =>
      Math.min(
        240,
        (msg.isMc ? 62 : 76) + Math.ceil((msg.text?.length || 0) / 38) * 18,
      ),
    [],
  );
  const renderGroupMsg = useCallback(
    (msg: ShowbizPhoneMessage) => (
      <ShowbizGroupMessageRow
        msg={msg}
        groupId={selectedGroupIdValue || ''}
        storyClock={storyClock}
        onToggleLike={stableToggleGroupLike}
      />
    ),
    [selectedGroupIdValue, storyClock, stableToggleGroupLike],
  );

  const getPostKey = useCallback((post: ShowbizPhonePost) => post.id, []);
  const estimatePostHeight = useCallback(
    (post: ShowbizPhonePost) =>
      (post.imageData ? 410 : 210) +
      Math.min(260, (post.comments?.length || 0) * 44),
    [],
  );
  const stableMarkPostCommentsRead = useCallback((postId: string) => {
    listActionsRef.current.markPostCommentsRead(postId);
  }, []);

  const renderSocialPost = useCallback(
    (post: ShowbizPhonePost) => (
      <ShowbizSocialPostRow
        post={post}
        storyClock={storyClock}
        mcName={mcProfile.name}
        mcHandle={mcProfile.handle}
        mcAvatarData={mcProfile.avatarData}
        authorContact={
          !post.isMc ? contactById.get(post.authorId) : undefined
        }
        isReacting={reactingPostId === post.id}
        isAttachingHere={uploadingImageScope === `post_${post.id}`}
        attachOpen={attachPanelPostId === post.id}
        onDeletePost={stableDeletePost}
        onOpenLightbox={stableOpenLightbox}
        onTriggerPickPostImage={stableTriggerPickPostImage}
        onRemoveImage={stableRemoveImageFromPost}
        onToggleAttachPanel={stableToggleAttachPanel}
        onCloseAttachPanel={stableCloseAttachPanel}
        onPasteClipboard={stablePasteClipboardToPost}
        onPasteFile={stablePasteFileToPost}
        onNotifyError={stableNotifyError}
        onToggleLike={stableTogglePostLike}
        onToggleShare={stableTogglePostShare}
        onRefreshInteractions={stableRefreshPostInteractions}
        onBridgeToStory={stableBridgePostToStory}
        onShareToDm={stableSharePostToDm}
        onSubmitComment={stableSubmitPostComment}
        onOpenArtistProfile={stableOpenArtistProfile}
        onMarkPostCommentsRead={stableMarkPostCommentsRead}
      />
    ),
    [
      storyClock,
      mcProfile.name,
      mcProfile.handle,
      mcProfile.avatarData,
      contactById,
      reactingPostId,
      uploadingImageScope,
      attachPanelPostId,
      stableDeletePost,
      stableOpenLightbox,
      stableTriggerPickPostImage,
      stableRemoveImageFromPost,
      stableToggleAttachPanel,
      stableCloseAttachPanel,
      stablePasteClipboardToPost,
      stablePasteFileToPost,
      stableNotifyError,
      stableTogglePostLike,
      stableTogglePostShare,
      stableRefreshPostInteractions,
      stableBridgePostToStory,
      stableSharePostToDm,
      stableSubmitPostComment,
      stableOpenArtistProfile,
      stableMarkPostCommentsRead,
    ],
  );

  return (
    <div className="w-full">
      {/* Hidden shared file inputs for composer & attaching photo to existing NPC posts */}
      <input
        ref={composerFileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) void handleComposerImageFile(file);
        }}
      />
      <input
        ref={postFileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          const targetId = pendingAttachPostIdRef.current;
          if (file && targetId) {
            void handleAttachImageToExistingPost(targetId, file);
          }
        }}
      />
      <input
        ref={wallpaperFileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) {
            void handleUploadCustomWallpaper(file);
          }
        }}
      />

      {/* Seamless Full-Bleed Điện thoại Showbiz Container (zero clipped black top/bottom frames) */}
      <div className="ios-phone-chassis relative mx-auto w-full">
        {/* Inner iOS OLED Screen (Viewport-bounded height with seamless edge-to-edge surface & smooth internal scroll) */}
        <div className="ios-phone-screen relative flex flex-col overflow-hidden rounded-[22px] sm:rounded-[28px]">
          {activeTab === 'home' && (
            <div
              aria-hidden="true"
              className="ios-wallpaper-layer pointer-events-none absolute inset-0 z-0"
              style={{
                background: resolvedWallpaper.theme.backgroundStyle,
              }}
            >
              {resolvedWallpaper.mode === 'custom' &&
                resolvedCustomWallpaperUrl && (
                  <img
                    src={resolvedCustomWallpaperUrl}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-[50%_20%]"
                  />
                )}
              <div
                className="absolute inset-0"
                style={{
                  background:
                    resolvedWallpaper.mode === 'custom' &&
                    resolvedCustomWallpaperUrl
                      ? 'linear-gradient(180deg, rgba(6,10,20,0.34) 0%, rgba(6,10,20,0.48) 56%, rgba(5,9,18,0.72) 100%)'
                      : 'linear-gradient(180deg, rgba(6,10,20,0.08) 0%, rgba(6,10,20,0.2) 64%, rgba(5,9,18,0.48) 100%)',
                }}
              />
            </div>
          )}

          {/* Slim Transparent iOS Status Bar + Subtle Dynamic Island */}
          <div
            aria-label="Thanh trạng thái iPhone"
            className="relative z-20 grid shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-2 bg-transparent px-4 pt-2 pb-1 select-none sm:px-5"
          >
            {/* Left: Live Story Clock & Short Date */}
            <div className="flex min-w-0 items-center gap-1.5">
              <span className="text-[11.5px] font-semibold tracking-tight text-slate-100/95 tabular-nums">
                {iosClockText}
              </span>
              {iosDateShortLabel ? (
                <span className="truncate text-[9.5px] font-medium text-sky-200/80 tabular-nums">
                  {iosDateShortLabel}
                </span>
              ) : (
                <span className="hidden truncate text-[9.5px] font-medium text-slate-400/80 sm:inline">
                  Showbiz
                </span>
              )}
            </div>

            {/* Center: Slim Dynamic Island */}
            <div
              aria-hidden="true"
              className="ios-dynamic-island flex h-[17px] w-[66px] shrink-0 items-center justify-end rounded-full px-1.5 sm:h-[19px] sm:w-[84px] sm:px-2"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#0f223d]/90 ring-1 ring-inset ring-sky-400/25" />
            </div>

            {/* Right: Cellular Signal + 5G + Wi-Fi + Battery */}
            <div className="flex shrink-0 items-center justify-end gap-1.5 text-slate-200/90">
              {/* 4-bar cellular signal */}
              <svg
                viewBox="0 0 16 12"
                fill="none"
                aria-hidden="true"
                className="h-2.5 w-3.5 shrink-0"
              >
                <rect x="0.5" y="8" width="2.4" height="3.5" rx="0.7" fill="currentColor" />
                <rect x="4.5" y="5.8" width="2.4" height="5.7" rx="0.7" fill="currentColor" />
                <rect x="8.5" y="3.4" width="2.4" height="8.1" rx="0.7" fill="currentColor" />
                <rect x="12.5" y="1" width="2.4" height="10.5" rx="0.7" fill="currentColor" />
              </svg>
              <span className="hidden text-[9.5px] font-semibold tracking-tight text-slate-300/85 sm:inline">
                5G
              </span>
              <Wifi className="h-3 w-3 shrink-0 text-slate-200/90" aria-hidden="true" />
              {/* Slim iOS Battery */}
              <div className="flex items-center gap-0.5" aria-hidden="true">
                <div className="relative flex h-[10px] w-[19px] items-center rounded-[3px] border border-slate-300/60 p-[1.5px]">
                  <div className="h-full w-[82%] rounded-[1.5px] bg-emerald-400/90" />
                </div>
                <div className="h-[4px] w-[1.5px] rounded-r-xs bg-slate-300/60" />
              </div>
            </div>
          </div>

          {/* Main iPhone Screen Workspace — single clean flex-1 min-h-0 overflow-y-auto scroll container */}
          <div className="relative z-10 flex min-h-0 flex-1 flex-col">
            {/* Compact Non-Blocking Contract Offer Toast inside iPhone Screen */}
            {contractToast && activeTab !== 'contracts' && (
              <div className="ark-toast-enter pointer-events-none absolute inset-x-2.5 top-2 z-30 flex justify-center">
                <div className="pointer-events-auto flex w-full max-w-[360px] items-center gap-2.5 rounded-2xl border border-amber-400/40 bg-[#0d1527]/96 px-3 py-2 shadow-lg">
                  <button
                    type="button"
                    onClick={() => {
                      setContractToast(null);
                      setActiveTab('contracts');
                    }}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300 ring-1 ring-inset ring-amber-400/35">
                      <FileSignature className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-200">
                        <span className="truncate">
                          {contractToast.count > 1
                            ? `${contractToast.count} lời mời hợp đồng mới`
                            : `Lời mời từ ${contractToast.offer.partnerName}`}
                        </span>
                      </div>
                      <div className="truncate text-[10.5px] text-slate-300">
                        {getContractPartnerTypeLabel(
                          contractToast.offer.partnerType,
                        )}{' '}
                        · {formatUsd(contractToast.offer.totalValueUsd)} · Bấm để xem
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setContractToast(null)}
                    aria-label="Đóng thông báo hợp đồng"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-white/[0.08] hover:text-slate-100"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}

            <div
              ref={phoneScrollRef}
              className="ios-phone-scroll relative z-10 min-h-0 flex-1 overflow-y-auto space-y-2.5 px-2.5 pt-1 pb-4 sm:space-y-3 sm:px-3 sm:pt-1.5 sm:pb-5"
            >
      {/* Top Bar: Active Main Phone Owner + Modern Showbiz scope + AI Config summary + Sync / Junk / Auto-memory / Wallpaper / AI Settings */}
      <div
        className={`space-y-2 rounded-2xl p-2.5 sm:p-3 ${
          activeTab === 'home'
            ? 'ios-home-glass-card'
            : 'border border-white/[0.08] bg-[#111929]'
        }`}
      >
        {/* Active Main Identity Strip — 1 ultra-compact horizontal row on mobile (<640px) with expandable stats */}
        <div
          className={`space-y-1.5 rounded-xl px-2.5 py-1.5 ring-1 ring-inset sm:space-y-2 sm:py-2 ${
            mcProfile.isGenericFallback
              ? 'bg-amber-500/10 ring-amber-400/25'
              : 'bg-sky-500/10 ring-sky-400/25'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-2.5">
              <div className="shrink-0 scale-90 sm:scale-100">
                <ContactAvatar
                  name={mcProfile.name}
                  avatarData={mcProfile.avatarData}
                  size="sm"
                  lazy={false}
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="hidden shrink-0 text-[11px] font-medium text-slate-400 whitespace-nowrap sm:inline">
                    Đang cầm máy:
                  </span>
                  <span className="truncate font-bold text-slate-50">
                    {mcProfile.name}
                  </span>
                  <span
                    className={`hidden shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ring-1 ring-inset whitespace-nowrap sm:inline-block ${
                      mcProfile.hasCustomSocialIdentity
                        ? 'bg-amber-500/18 text-amber-200 ring-amber-400/35'
                        : 'bg-sky-500/22 text-sky-200 ring-sky-400/35'
                    }`}
                  >
                    {mcProfile.hasCustomSocialIdentity ? 'Tài khoản MXH' : 'Main'}
                  </span>
                  <span className="truncate text-[11px] font-medium text-sky-300/90">
                    {mcProfile.handle}
                  </span>
                </div>
                <div className="hidden sm:block">
                  <p className="truncate text-[11px] text-slate-400">
                    {mcProfile.isGenericFallback
                      ? 'Chưa gắn thẻ Main trong Ảnh NV/NPC của save này — hãy gắn thẻ "Main" cho nhân vật chính để khóa danh tính.'
                      : mcProfile.hasCustomSocialIdentity
                        ? `Đang ẩn tên thật trên MXH · Thẻ Main truyện: ${mcProfile.realName} · Đời thường & Showbiz hiện đại`
                        : `${mcProfile.sourceLabel}${mcProfile.role ? ` · ${mcProfile.role}` : ''} · Đời thường & Showbiz hiện đại`}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] font-semibold tabular-nums">
                    <span className="text-sky-300">
                      {activeRegionMeta.shortLabel}
                    </span>
                    <span className="text-slate-600">·</span>
                    <span className="text-fuchsia-300">
                      Insta: {formatCompactMediaCount(creatorStats.instaFollowers)}
                    </span>
                    <span className="text-slate-600">·</span>
                    <span className="text-rose-300">
                      YT: {formatCompactMediaCount(creatorStats.youtubeSubscribers)}
                    </span>
                    <span className="text-slate-600">·</span>
                    <span className="text-emerald-300">
                      Spotify:{' '}
                      {formatCompactMediaCount(
                        creatorStats.spotifyMonthlyListeners || 0,
                      )}
                      /th
                    </span>
                    <span className="text-slate-600">·</span>
                    <span className="text-amber-300">
                      {mainYoutubeSubRank
                        ? `BXH YT: #${mainYoutubeSubRank}/100`
                        : `BXH YT: ${creatorAudienceSnapshot.mainMilestone.badgeLabel}`}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => setMcProfileExpanded((v) => !v)}
                aria-expanded={mcProfileExpanded}
                aria-label={
                  mcProfileExpanded
                    ? 'Thu gọn thông tin Main'
                    : 'Mở rộng thông tin & chỉ số Main'
                }
                className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset transition-transform duration-75 active:scale-95 sm:hidden ${
                  mcProfileExpanded
                    ? 'bg-sky-500/24 text-sky-100 ring-sky-400/45'
                    : 'bg-[#0d1524]/80 text-slate-300 ring-white/[0.12]'
                }`}
              >
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-150 ${
                    mcProfileExpanded ? 'rotate-180' : ''
                  }`}
                />
              </button>
              <button
                type="button"
                onClick={handleToggleIdentityEditor}
                className={`hidden min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-semibold ring-1 ring-inset transition-transform duration-75 active:scale-95 whitespace-nowrap sm:inline-flex ${
                  identityEditorOpen
                    ? 'bg-sky-500/24 text-sky-100 ring-sky-400/45'
                    : 'bg-[#0d1524]/80 text-slate-200 ring-white/[0.12] hover:bg-[#132036] hover:text-white'
                }`}
              >
                <Pencil className="h-3 w-3 shrink-0" />
                <span>Đổi tên / @tag</span>
              </button>
            </div>
          </div>

          {mcProfileExpanded && (
            <div className="space-y-1.5 border-t border-white/[0.08] pt-1.5 sm:hidden">
              <p className="text-[11px] leading-snug text-slate-400">
                {mcProfile.isGenericFallback
                  ? 'Chưa gắn thẻ Main trong Ảnh NV/NPC của save này — hãy gắn thẻ "Main" cho nhân vật chính.'
                  : mcProfile.hasCustomSocialIdentity
                    ? `Đang ẩn tên thật trên MXH · Main: ${mcProfile.realName}`
                    : `${mcProfile.sourceLabel}${mcProfile.role ? ` · ${mcProfile.role}` : ''}`}
              </p>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] font-semibold tabular-nums">
                <span className="text-sky-300">
                  {activeRegionMeta.shortLabel}
                </span>
                <span className="text-slate-600">·</span>
                <span className="text-fuchsia-300">
                  Insta: {formatCompactMediaCount(creatorStats.instaFollowers)}
                </span>
                <span className="text-slate-600">·</span>
                <span className="text-rose-300">
                  YT: {formatCompactMediaCount(creatorStats.youtubeSubscribers)}
                </span>
                <span className="text-slate-600">·</span>
                <span className="text-emerald-300">
                  Spotify:{' '}
                  {formatCompactMediaCount(
                    creatorStats.spotifyMonthlyListeners || 0,
                  )}
                  /th
                </span>
                <span className="text-slate-600">·</span>
                <span className="text-amber-300">
                  {mainYoutubeSubRank
                    ? `BXH YT: #${mainYoutubeSubRank}/100`
                    : `BXH YT: ${creatorAudienceSnapshot.mainMilestone.badgeLabel}`}
                </span>
              </div>
              <div className="pt-0.5">
                <button
                  type="button"
                  onClick={handleToggleIdentityEditor}
                  className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-semibold ring-1 ring-inset transition-transform duration-75 active:scale-95 whitespace-nowrap ${
                    identityEditorOpen
                      ? 'bg-sky-500/24 text-sky-100 ring-sky-400/45'
                      : 'bg-[#0d1524]/80 text-slate-200 ring-white/[0.12]'
                  }`}
                >
                  <Pencil className="h-3 w-3 shrink-0" />
                  <span>Đổi tên / @tag</span>
                </button>
              </div>
            </div>
          )}

          {identityEditorOpen && (() => {
            const previewName =
              sanitizeShowbizDisplayName(socialNameDraft) || mcProfile.realName;
            const normalizedHandlePreview =
              sanitizeShowbizCustomHandle(socialHandleDraft) ||
              sanitizeShowbizCustomHandle(makeShowbizHandle(previewName, 0)) ||
              mcProfile.defaultHandle;
            return (
              <div className="space-y-2.5 rounded-xl border border-white/[0.08] bg-[#0b1220]/90 p-2.5 sm:p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-100">
                      Tùy chỉnh Tên hiển thị MXH &amp; Tag (@handle)
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Áp dụng cho bài đăng, bình luận, DM &amp; nhóm trên điện thoại này — giữ nguyên thẻ Main &ldquo;{mcProfile.realName}&rdquo; trong truyện.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <label className="block space-y-1">
                    <span className="block text-[11px] font-medium text-slate-300">
                      Tên hiển thị MXH / Nghệ danh
                    </span>
                    <input
                      type="text"
                      value={socialNameDraft}
                      onChange={(e) => {
                        const nextVal = e.target.value;
                        setSocialNameDraft(nextVal);
                        if (!handleManuallyEdited) {
                          const autoSlug = sanitizeShowbizCustomHandle(
                            makeShowbizHandle(nextVal, 0),
                          );
                          setSocialHandleDraft(
                            nextVal.trim() ? autoSlug : mcProfile.defaultHandle,
                          );
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleSaveSocialIdentity();
                        }
                      }}
                      maxLength={48}
                      placeholder="VD: Wavy, jennierubyjen, lalalisa..."
                      className="min-h-[38px] w-full rounded-lg bg-[#0d1628] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-sky-400/50"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="flex items-center justify-between gap-2 text-[11px] font-medium text-slate-300">
                      <span className="inline-flex items-center gap-1">
                        <AtSign className="h-3 w-3 shrink-0 text-sky-300" />
                        <span>Tag / Handle (@...)</span>
                      </span>
                      <span className="truncate text-[10px] text-sky-300/90">
                        Hiển thị: {normalizedHandlePreview}
                      </span>
                    </span>
                    <input
                      type="text"
                      value={socialHandleDraft}
                      onChange={(e) => {
                        setHandleManuallyEdited(true);
                        setSocialHandleDraft(e.target.value);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleSaveSocialIdentity();
                        }
                      }}
                      maxLength={32}
                      placeholder="VD: @wavy, @jennierubyjen..."
                      className="min-h-[38px] w-full rounded-lg bg-[#0d1628] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-sky-400/50"
                    />
                  </label>
                </div>

                {/* Showbiz / Idol / Rapper Quick Presets */}
                <div className="space-y-1">
                  <span className="block text-[10.5px] font-medium text-slate-400">
                    Gợi ý nhanh phong cách showbiz / rapper / idol:
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {SHOWBIZ_MC_IDENTITY_PRESETS.map((preset) => {
                      const isActivePreset =
                        sanitizeShowbizDisplayName(socialNameDraft) ===
                          preset.displayName &&
                        sanitizeShowbizCustomHandle(socialHandleDraft) ===
                          preset.handle;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => {
                            setSocialNameDraft(preset.displayName);
                            setSocialHandleDraft(preset.handle);
                            setHandleManuallyEdited(true);
                          }}
                          title={`${preset.displayName} (${preset.handle}) · ${preset.vibe}`}
                          className={`inline-flex min-h-[30px] shrink-0 items-center gap-1 rounded-lg px-2.5 text-[11px] font-medium ring-1 ring-inset transition-colors whitespace-nowrap ${
                            isActivePreset
                              ? 'bg-sky-500/24 text-sky-100 ring-sky-400/45'
                              : 'bg-white/[0.045] text-slate-300 ring-white/[0.08] hover:bg-white/[0.1] hover:text-white'
                          }`}
                        >
                          <span className="font-semibold">{preset.displayName}</span>
                          <span className="text-[10px] text-slate-400">
                            {preset.handle}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={handleResetSocialIdentity}
                    disabled={!mcProfile.hasCustomSocialIdentity}
                    className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg bg-white/[0.05] px-2.5 text-[11px] font-semibold text-slate-300 ring-1 ring-inset ring-white/[0.09] transition-colors hover:bg-white/[0.1] hover:text-white disabled:opacity-40 whitespace-nowrap"
                  >
                    <RotateCcw className="h-3 w-3 shrink-0" />
                    <span>Mặc định ({mcProfile.realName})</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setIdentityEditorOpen(false)}
                      className="inline-flex min-h-[34px] shrink-0 items-center rounded-lg bg-white/[0.05] px-3 text-[11px] font-semibold text-slate-300 ring-1 ring-inset ring-white/[0.08] hover:bg-white/[0.1] whitespace-nowrap"
                    >
                      Đóng
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveSocialIdentity}
                      className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg bg-sky-500/26 px-3.5 text-[11px] font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/45 transition-colors hover:bg-sky-500/36 whitespace-nowrap"
                    >
                      <Check className="h-3.5 w-3.5 shrink-0" />
                      <span>Lưu hồ sơ MXH</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>

        <div className="space-y-1.5">
          {activeTab === 'home' && (
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5">
              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11.5px] font-semibold text-slate-100">
                <span>Điện thoại Showbiz</span>
                <span className="text-slate-500">·</span>
                <span className="text-slate-300 tabular-nums">
                  {cleanContacts.length} liên hệ
                </span>
                <span className="text-slate-500">·</span>
                <span className="text-slate-300 tabular-nums">
                  {phone.groups.length} nhóm
                </span>
                <span className="text-slate-500">·</span>
                <span className="text-slate-300 tabular-nums">
                  {phone.posts.length} bài MXH
                </span>
              </div>
              <p className="truncate text-[10.5px] text-slate-400">
                AI:{' '}
                <span className="font-medium text-sky-300">
                  {runtime.effectiveModel || 'Chưa chọn model'}
                </span>
                {' · '}
                {runtime.hasCustomEndpoint ? 'Endpoint riêng' : 'Endpoint chung'}
              </p>
            </div>
          )}

          <div
            {...headerToolsDrag}
            className="mobile-h-tabs flex w-full min-w-0 items-center gap-1.5 overflow-x-auto flex-nowrap whitespace-nowrap touch-pan-x scrollbar-none pb-0.5"
          >
            <button
              type="button"
              disabled={oneTapSyncing}
              onClick={handleOneTapFullSync}
              title={
                phone.oneTapSyncSummary
                  ? `Đã đồng bộ: ${phone.oneTapSyncSummary} — Bấm để đồng bộ lại toàn bộ`
                  : 'Đồng bộ 1 lượt toàn bộ khu vực/môi trường, hồ sơ NV, BĐS & Garage, Follow Insta / Sub YouTube / Spotify / BXH 1–100, danh bạ & feed sạch'
              }
              className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-[11.5px] font-bold ring-1 ring-inset transition-colors whitespace-nowrap active:scale-[0.98] disabled:opacity-60 ${
                isOneTapSyncedForCurrentSave
                  ? 'bg-emerald-500/20 text-emerald-100 ring-emerald-400/40 hover:bg-emerald-500/28'
                  : 'bg-gradient-to-r from-cyan-500/28 to-emerald-500/28 text-cyan-50 ring-cyan-400/45 hover:from-cyan-500/36 hover:to-emerald-500/36'
              }`}
            >
              {oneTapSyncing ? (
                <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
              ) : isOneTapSyncedForCurrentSave ? (
                <CheckCheck className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
              ) : (
                <Zap className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
              )}
              <span>
                {oneTapSyncing
                  ? 'Đang đồng bộ...'
                  : isOneTapSyncedForCurrentSave
                    ? 'Đã đồng bộ 1 lượt'
                    : 'Đồng bộ 1 lượt'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setIncomingPanelOpen((v) => !v)}
              className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-[11.5px] font-semibold ring-1 ring-inset transition-colors whitespace-nowrap ${
                incomingPanelOpen || unreadSummary.total > 0
                  ? 'bg-rose-500/18 text-rose-100 ring-rose-400/38 hover:bg-rose-500/26'
                  : 'bg-indigo-500/16 text-indigo-100 ring-indigo-400/30 hover:bg-indigo-500/24'
              }`}
            >
              {incomingLoading ? (
                <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
              ) : (
                <Bell className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>Tin nhắn đến</span>
              {unreadSummary.total > 0 && (
                <span className="inline-flex h-[17px] min-w-[17px] shrink-0 items-center justify-center rounded-full bg-rose-500 px-1 text-[9.5px] font-bold text-white tabular-nums">
                  {unreadSummary.total > 99 ? '99+' : unreadSummary.total}
                </span>
              )}
            </button>
            {activeTab !== 'home' && (
              <button
                type="button"
                onClick={() => setHeaderToolsExpanded((v) => !v)}
                className={`inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-xl px-2.5 text-[11.5px] font-semibold ring-1 ring-inset transition-colors whitespace-nowrap ${
                  headerToolsExpanded
                    ? 'bg-sky-500/22 text-sky-100 ring-sky-400/40'
                    : 'bg-white/[0.06] text-slate-200 ring-white/[0.1] hover:bg-white/[0.11]'
                }`}
              >
                <Settings2 className="h-3.5 w-3.5 shrink-0 text-sky-300" />
                <span>Tiện ích</span>
                <ChevronDown
                  className={`h-3 w-3 shrink-0 transition-transform ${
                    headerToolsExpanded ? 'rotate-180' : ''
                  }`}
                />
              </button>
            )}
            {(activeTab === 'home' || headerToolsExpanded) && (
              <>
                <button
                  type="button"
                  onClick={handleSyncSaveNpcs}
                  className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-xl bg-sky-500/16 px-2.5 text-[11.5px] font-semibold text-sky-200 ring-1 ring-inset ring-sky-400/30 transition-colors hover:bg-sky-500/24 whitespace-nowrap"
                >
                  <RefreshCw className="h-3.5 w-3.5 shrink-0" />
                  <span>Đồng bộ NPC</span>
                </button>
                <button
                  type="button"
                  onClick={handleCleanJunkContacts}
                  className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-xl bg-white/[0.055] px-2.5 text-[11.5px] font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.08] transition-colors hover:bg-white/[0.1] whitespace-nowrap"
                >
                  <Filter className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                  <span>Lọc tên rác</span>
                </button>
                <button
                  type="button"
                  onClick={handleToggleAutoSaveMemory}
                  title="Tự động lưu tóm tắt DM & Chat nhóm vào trí nhớ NPC và Trí nhớ dài hạn"
                  className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-[11.5px] font-semibold ring-1 ring-inset transition-colors whitespace-nowrap ${
                    autoSaveMemoryEnabled
                      ? 'bg-emerald-500/15 text-emerald-200 ring-emerald-400/30 hover:bg-emerald-500/22'
                      : 'bg-white/[0.05] text-slate-400 ring-white/[0.08] hover:bg-white/[0.09]'
                  }`}
                >
                  <Brain className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    Tự lưu trí nhớ: {autoSaveMemoryEnabled ? 'Bật' : 'Tắt'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setWallpaperPanelOpen((v) => !v)}
                  className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-[11.5px] font-semibold ring-1 ring-inset transition-colors whitespace-nowrap ${
                    wallpaperPanelOpen
                      ? 'bg-fuchsia-500/20 text-fuchsia-100 ring-fuchsia-400/40'
                      : 'bg-white/[0.055] text-slate-200 ring-white/[0.08] hover:bg-white/[0.1]'
                  }`}
                >
                  <Image className="h-3.5 w-3.5 shrink-0 text-fuchsia-300" />
                  <span>Ảnh nền</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFixAssistantOpen(true)}
                  title="Trợ lý sửa lỗi trong game: kiểm tra và sửa đồng bộ khu vực, BXH 1–100, Spotify, tài sản & tin tức mà không đụng cốt truyện"
                  className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-[11.5px] font-semibold ring-1 ring-inset transition-colors whitespace-nowrap ${
                    diagnosticIssueCount > 0
                      ? 'bg-amber-500/18 text-amber-100 ring-amber-400/38 hover:bg-amber-500/26'
                      : 'bg-emerald-500/12 text-emerald-200 ring-emerald-400/25 hover:bg-emerald-500/20'
                  }`}
                >
                  <Wrench className="h-3.5 w-3.5 shrink-0" />
                  <span>Trợ lý sửa lỗi</span>
                  {diagnosticIssueCount > 0 && (
                    <span className="inline-flex h-[17px] min-w-[17px] shrink-0 items-center justify-center rounded-full bg-amber-500 px-1 text-[9.5px] font-bold text-slate-950 tabular-nums">
                      {diagnosticIssueCount}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setSettingsOpen((v) => !v)}
                  className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-[11.5px] font-semibold ring-1 ring-inset transition-colors whitespace-nowrap ${
                    settingsOpen
                      ? 'bg-amber-500/18 text-amber-200 ring-amber-400/35'
                      : 'bg-white/[0.055] text-slate-200 ring-white/[0.08] hover:bg-white/[0.1]'
                  }`}
                >
                  <Settings2 className="h-3.5 w-3.5 shrink-0" />
                  <span>Cài đặt AI</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Collapsible Dynamic Wallpaper Picker & Auto-by-Story Controls */}
        {wallpaperPanelOpen && (
          <div className="space-y-3 rounded-xl border border-fuchsia-400/22 bg-[#0c1424]/95 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-100">
                  <Image className="h-3.5 w-3.5 shrink-0 text-fuchsia-300" />
                  <span>Ảnh nền iPhone Showbiz</span>
                </div>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  {resolvedWallpaper.reason} · {resolvedWallpaper.storyClockSummary}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleToggleWallpaperLock}
                  className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-semibold ring-1 ring-inset transition-colors whitespace-nowrap ${
                    resolvedWallpaper.locked
                      ? 'bg-amber-500/22 text-amber-100 ring-amber-400/40'
                      : 'bg-white/[0.06] text-slate-200 ring-white/[0.1] hover:bg-white/[0.12]'
                  }`}
                >
                  {resolvedWallpaper.locked ? (
                    <Lock className="h-3 w-3 shrink-0" />
                  ) : (
                    <Unlock className="h-3 w-3 shrink-0" />
                  )}
                  <span>{resolvedWallpaper.locked ? 'Đang khóa nền' : 'Khóa nền'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleSelectWallpaperAuto}
                  className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-semibold ring-1 ring-inset transition-colors whitespace-nowrap ${
                    resolvedWallpaper.mode === 'auto' && !resolvedWallpaper.locked
                      ? 'bg-sky-500/24 text-sky-100 ring-sky-400/45'
                      : 'bg-white/[0.06] text-slate-200 ring-white/[0.1] hover:bg-white/[0.12]'
                  }`}
                >
                  <Sparkles className="h-3 w-3 shrink-0" />
                  <span>Tự đổi theo truyện</span>
                </button>
                <button
                  type="button"
                  disabled={wallpaperUploading}
                  onClick={() => wallpaperFileInputRef.current?.click()}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-fuchsia-500/22 px-2.5 text-[11px] font-semibold text-fuchsia-100 ring-1 ring-inset ring-fuchsia-400/40 hover:bg-fuchsia-500/32 disabled:opacity-50 whitespace-nowrap"
                >
                  {wallpaperUploading ? (
                    <Loader2 className="h-3 w-3 shrink-0 animate-spin" />
                  ) : (
                    <Upload className="h-3 w-3 shrink-0" />
                  )}
                  <span>Chọn ảnh máy</span>
                </button>
                {resolvedWallpaper.mode === 'custom' && (
                  <button
                    type="button"
                    onClick={handleClearCustomWallpaper}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-white/[0.06] px-2.5 text-[11px] font-semibold text-rose-200 ring-1 ring-inset ring-rose-400/30 hover:bg-rose-500/20 whitespace-nowrap"
                  >
                    <RotateCcw className="h-3 w-3 shrink-0" />
                    <span>Gỡ ảnh</span>
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {SHOWBIZ_WALLPAPER_THEMES.map((theme) => {
                const isSelected =
                  resolvedWallpaper.mode !== 'custom' &&
                  resolvedWallpaper.theme.id === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => handleSelectWallpaperPreset(theme.id)}
                    className={`group relative overflow-hidden rounded-xl p-2.5 text-left ring-1 transition-all ${
                      isSelected
                        ? 'ring-2 ring-sky-400'
                        : 'ring-white/[0.12] hover:ring-white/30'
                    }`}
                    style={{ background: theme.backgroundStyle }}
                  >
                    <div className="relative z-10">
                      <div className="text-[11px] font-bold text-white drop-shadow-sm">
                        {theme.shortLabel}
                      </div>
                      <div className="mt-0.5 truncate text-[10px] text-slate-200/85">
                        {theme.label}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Collapsible Proactive Incoming Messages Drawer */}
        {incomingPanelOpen && (
          <div className="space-y-2.5 rounded-xl border border-indigo-400/20 bg-[#0c1424]/95 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-100">
                  <Inbox className="h-3.5 w-3.5 shrink-0 text-sky-300" />
                  <span>Hộp thư chủ động gửi tới {mcProfile.name}</span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Chỉ gọi AI khi bấm kiểm tra — tự khớp giờ trong truyện &amp; ngữ cảnh đời thường / showbiz hiện đại.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                {unreadSummary.total > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllIncomingRead}
                    className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg bg-white/[0.06] px-2.5 text-[11px] font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.1] hover:bg-white/[0.12] whitespace-nowrap"
                  >
                    <CheckCheck className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
                    <span>Đọc hết</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void handleCheckIncomingMessages()}
                  disabled={incomingLoading}
                  className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg bg-sky-500/24 px-3 text-[11px] font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/45 transition-colors hover:bg-sky-500/34 disabled:opacity-50 whitespace-nowrap"
                >
                  {incomingLoading ? (
                    <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5 shrink-0" />
                  )}
                  <span>
                    {incomingLoading ? 'Đang nhận tin...' : 'Nhận tin mới ngay'}
                  </span>
                </button>
              </div>
            </div>

            {/* Source focus chips */}
            <div
              {...incomingFocusTabsDrag}
              className="mobile-h-tabs flex items-center gap-1.5 overflow-x-auto flex-nowrap whitespace-nowrap touch-pan-x scrollbar-none pb-0.5"
            >
              {(
                [
                  { id: 'all', label: 'Đa nguồn (Tất cả)' },
                  { id: 'friend', label: 'Bạn rủ đi chơi' },
                  { id: 'npc', label: 'NPC chủ động' },
                  { id: 'groups', label: 'Nhóm bạn / Gia đình' },
                  { id: 'fan_page', label: 'Fan / Người lạ / Page' },
                ] as Array<{ id: ShowbizIncomingFocus; label: string }>
              ).map((opt) => {
                const active = incomingFocus === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    data-active={active ? 'true' : undefined}
                    onClick={() => setIncomingFocus(opt.id)}
                    aria-pressed={active}
                    className={`inline-flex min-h-[30px] shrink-0 items-center rounded-lg px-2.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-sky-500/24 text-sky-100 ring-1 ring-inset ring-sky-400/45'
                        : 'bg-white/[0.045] text-slate-300 ring-1 ring-inset ring-white/[0.08] hover:bg-white/[0.09] hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {/* Unread Incoming Queue */}
            {unreadSummary.items.length > 0 ? (
              <div className="space-y-1.5 border-t border-white/[0.07] pt-2">
                <div className="text-[10.5px] font-semibold uppercase tracking-wide text-slate-400">
                  Thông báo &amp; tin chưa đọc ({unreadSummary.total})
                </div>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {unreadSummary.items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleOpenUnreadItem(item)}
                      className="flex min-w-0 items-start justify-between gap-2 rounded-xl bg-[#131e33]/90 p-2 text-left ring-1 ring-inset ring-sky-400/20 transition-all hover:bg-[#192844] hover:ring-sky-400/40"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="truncate text-[11.5px] font-semibold text-slate-100">
                            {item.targetName}
                          </span>
                          <span
                            className={`shrink-0 rounded px-1.5 py-0.5 text-[9.5px] font-semibold ring-1 ring-inset whitespace-nowrap ${
                              item.targetType === 'post_comment'
                                ? 'bg-rose-500/20 text-rose-200 ring-rose-400/35'
                                : item.targetType === 'beef'
                                  ? 'bg-orange-500/20 text-orange-200 ring-orange-400/35'
                                  : 'bg-indigo-500/20 text-indigo-200 ring-indigo-400/30'
                            }`}
                          >
                            {item.sourceLabel}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-[11px] text-slate-300">
                          {item.targetType === 'group' ||
                          item.targetType === 'post_comment'
                            ? `${item.senderName}: ${item.preview}`
                            : item.preview}
                        </p>
                      </div>
                      <span className="mt-0.5 inline-flex h-[18px] min-w-[18px] shrink-0 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white tabular-nums">
                        {item.count}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <p className="border-t border-white/[0.06] pt-2 text-[11px] text-slate-400">
                Hiện không có tin nhắn chưa đọc. Chọn nguồn mong muốn rồi bấm “Nhận tin mới ngay” để bạn bè, NPC, nhóm gia đình hoặc fan/page nhắn tới.
              </p>
            )}
          </div>
        )}

        {/* Collapsible Dedicated AI Configuration */}
        {settingsOpen && (
          <div className="mt-3.5 space-y-3 border-t border-white/[0.08] pt-3.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold text-slate-100">
                  Cấu hình AI riêng cho Điện thoại Showbiz
                </h3>
                <p className="text-[11px] text-slate-400">
                  Để trống bất kỳ ô nào để tự động lấy theo cấu hình chung. Mọi
                  lượt gọi ở đây hoàn toàn độc lập với màn Truyện chính.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-white/[0.07] hover:text-slate-100"
                aria-label="Đóng cài đặt AI"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-slate-300">
                  Model riêng (Slot Điện thoại)
                </span>
                <input
                  type="text"
                  value={cfgModel}
                  onChange={(e) => setCfgModel(e.target.value)}
                  placeholder={`Mặc định: ${state.config.model || 'gemini-2.5-flash'}`}
                  className="min-h-[40px] w-full rounded-xl bg-[#0d1524] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-sky-400/50"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-slate-300">
                  Giao thức API
                </span>
                <select
                  value={cfgProtocol}
                  onChange={(e) =>
                    setCfgProtocol(e.target.value as ApiProtocol | '')
                  }
                  className="min-h-[40px] w-full rounded-xl bg-[#0d1524] px-3 text-xs text-slate-100 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-sky-400/50"
                >
                  <option value="">
                    Theo cấu hình chung ({state.config.apiProtocol || 'openai'})
                  </option>
                  <option value="openai">OpenAI Compatible</option>
                  <option value="gemini">Google Gemini Native</option>
                  <option value="auto">Tự động phát hiện</option>
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-slate-300">
                  Proxy Endpoint URL riêng
                </span>
                <input
                  type="url"
                  value={cfgUrl}
                  onChange={(e) => setCfgUrl(e.target.value)}
                  placeholder={
                    state.config.proxyUrl || 'https://.../v1/chat/completions'
                  }
                  className="min-h-[40px] w-full rounded-xl bg-[#0d1524] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-sky-400/50"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-slate-300">
                  API Key riêng
                </span>
                <input
                  type="password"
                  value={cfgKey}
                  onChange={(e) => setCfgKey(e.target.value)}
                  placeholder="Để trống để dùng Key chung"
                  className="min-h-[40px] w-full rounded-xl bg-[#0d1524] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-sky-400/50"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={cfgUseProxy}
                  onChange={(e) => setCfgUseProxy(e.target.checked)}
                  className="h-4 w-4 rounded border-white/20 bg-[#0d1524] text-sky-400"
                />
                <span>Đi qua Server Proxy (/api/proxy) chống lỗi CORS</span>
              </label>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetAiConfig}
                  className="min-h-[36px] rounded-xl bg-white/[0.05] px-3 text-xs font-semibold text-slate-300 ring-1 ring-inset ring-white/[0.08] hover:bg-white/[0.09]"
                >
                  Dùng mặc định chung
                </button>
                <button
                  type="button"
                  onClick={handleTestAiConnection}
                  disabled={testingConn}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-white/[0.07] px-3 text-xs font-semibold text-slate-100 ring-1 ring-inset ring-white/[0.12] hover:bg-white/[0.12] disabled:opacity-50"
                >
                  {testingConn ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Wifi className="h-3.5 w-3.5 text-emerald-300" />
                  )}
                  <span>Test kết nối</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveAiConfig}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-sky-500/24 px-3.5 text-xs font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/40 hover:bg-sky-500/32"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>Lưu cấu hình</span>
                </button>
              </div>
            </div>

            {testResult && (
              <div
                className={`rounded-xl px-3 py-2 text-xs ring-1 ring-inset ${
                  testResult.ok
                    ? 'bg-emerald-500/12 text-emerald-200 ring-emerald-400/25'
                    : 'bg-rose-500/12 text-rose-200 ring-rose-400/25'
                }`}
              >
                {testResult.message}
              </div>
            )}
          </div>
        )}
      </div>

      {/* iPhone HOME SCREEN (Default App Icon Grid + Story-Synced Widgets + Auto-Changing Wallpaper) */}
      {activeTab === 'home' && (() => {
        const featuredChart =
          economy.billboard.find((e) => isChartEntryOwnedByMain(e, state, phone)) ||
          economy.melon.find((e) => isChartEntryOwnedByMain(e, state, phone)) ||
          economy.billboard[0];
        const storyStock =
          economy.marketAssets.find((a) => a.isStoryLinked) ||
          economy.marketAssets[0];
        const risingChartCount =
          economy.billboard.filter(
            (e) => isChartEntryOwnedByMain(e, state, phone) && e.prevRank > e.rank,
          ).length +
          economy.melon.filter(
            (e) => isChartEntryOwnedByMain(e, state, phone) && e.prevRank > e.rank,
          ).length;
        const activeVenturesCount = economy.ventures.filter(
          (v) => v.status === 'active',
        ).length;
        const flagshipSummary = getFlagshipStoreSummary(economy);
        const pendingOffersCount = (economy.contracts || []).filter(
          (c) => c.status === 'offer' || c.status === 'negotiating',
        ).length;
        const activeContractsCount = (economy.contracts || []).filter(
          (c) => c.status === 'active',
        ).length;
        const musicReleasesCount = (phone.musicReleases || []).length;
        const trendingVideosCount = (phone.trendingVideos || []).length;
        const newsArticlesCount = (phone.newsArticles || []).length;

        const pendingRapidBurstCount = (phone.rapidLikeEvents || []).filter(
          (ev) => !ev.processedToThreads && ev.count >= 2,
        ).length;
        const threadsPostsCount = (phone.threadsPosts || []).length;
        const activeBeefsCount = (phone.beefs || []).filter(
          (b) => b.status !== 'ended' && b.status !== 'truce',
        ).length;
        const beefMultiplier = computeActiveBeefFameMultiplier(phone).multiplier;
        const xPostsCount = (phone.xPosts || []).length;
        const redditPostsCount = (phone.redditPosts || []).length;

        const homeApps: Array<{
          id: Exclude<PhoneTab, 'home'>;
          label: string;
          sublabel: string;
          icon: React.ComponentType<{ className?: string }>;
          gradient: string;
          badge?: number;
          badgeTone?: 'rose' | 'emerald' | 'sky' | 'amber';
        }> = [
          {
            id: 'social',
            label: 'MXH',
            sublabel:
              unreadSummary.commentUnread > 0
                ? `${unreadSummary.commentUnread} bình luận mới`
                : `${visiblePosts.length} bài`,
            icon: Sparkles,
            gradient:
              'linear-gradient(145deg, #f43f5e 0%, #ec4899 52%, #f97316 100%)',
            badge:
              unreadSummary.commentUnread > 0
                ? unreadSummary.commentUnread
                : visiblePosts.length > 0
                  ? visiblePosts.length
                  : undefined,
            badgeTone: unreadSummary.commentUnread > 0 ? 'rose' : 'sky',
          },
          {
            id: 'threads',
            label: 'Threads',
            sublabel:
              pendingRapidBurstCount > 0
                ? `${pendingRapidBurstCount} hint sắp nổ`
                : threadsPostsCount > 0
                  ? `${threadsPostsCount} luồng bàn tán`
                  : 'Soi hint · Đồn đoán',
            icon: AtSign,
            gradient:
              'linear-gradient(145deg, #111827 0%, #be185d 55%, #f43f5e 100%)',
            badge:
              pendingRapidBurstCount > 0
                ? pendingRapidBurstCount
                : threadsPostsCount > 0
                  ? threadsPostsCount
                  : undefined,
            badgeTone: pendingRapidBurstCount > 0 ? 'amber' : 'rose',
          },
          {
            id: 'x_social',
            label: 'X (Twitter)',
            sublabel:
              xPostsCount > 0
                ? `${xPostsCount} tin nhanh · Hashtag`
                : 'Trending · Quote · Fanwar',
            icon: Hash,
            gradient:
              'linear-gradient(145deg, #090d16 0%, #1e293b 55%, #0284c7 100%)',
            badge: xPostsCount > 0 ? xPostsCount : undefined,
            badgeTone: 'sky',
          },
          {
            id: 'reddit',
            label: 'Reddit',
            sublabel:
              redditPostsCount > 0
                ? `${redditPostsCount} thread phân tích`
                : 'Subreddit · Upvote · Sâu',
            icon: MessageSquare,
            gradient:
              'linear-gradient(145deg, #ea580c 0%, #f97316 54%, #dc2626 100%)',
            badge: redditPostsCount > 0 ? redditPostsCount : undefined,
            badgeTone: 'amber',
          },
          {
            id: 'beef',
            label: 'Beef & Fame',
            sublabel:
              activeBeefsCount > 0
                ? `Fame ×${beefMultiplier.toFixed(2)} · ${activeBeefsCount} kèo`
                : 'Cà khịa · Diss Track',
            icon: Flame,
            gradient:
              'linear-gradient(145deg, #f97316 0%, #ef4444 54%, #be123c 100%)',
            badge:
              unreadSummary.beefUnread > 0
                ? unreadSummary.beefUnread
                : activeBeefsCount > 0
                  ? activeBeefsCount
                  : undefined,
            badgeTone: unreadSummary.beefUnread > 0 ? 'rose' : 'amber',
          },
          {
            id: 'npc_finder',
            label: 'Tìm NPC',
            sublabel: `${SHOWBIZ_NPC_DIRECTORY.length}+ nghệ sĩ & sao`,
            icon: Search,
            gradient:
              'linear-gradient(145deg, #4f46e5 0%, #0ea5e9 56%, #06b6d4 100%)',
            badge:
              (phone.followedNpcKeys || []).length > 0
                ? (phone.followedNpcKeys || []).length
                : undefined,
            badgeTone: 'sky',
          },
          {
            id: 'dm',
            label: 'Tin nhắn riêng',
            sublabel: `${cleanContacts.length} liên hệ`,
            icon: MessageCircle,
            gradient:
              'linear-gradient(145deg, #22c55e 0%, #10b981 55%, #059669 100%)',
            badge:
              unreadSummary.dmUnread > 0 ? unreadSummary.dmUnread : undefined,
            badgeTone: 'rose',
          },
          {
            id: 'groups',
            label: 'Chat nhóm',
            sublabel: `${phone.groups.length} nhóm`,
            icon: Users,
            gradient:
              'linear-gradient(145deg, #38bdf8 0%, #3b82f6 55%, #6366f1 100%)',
            badge:
              unreadSummary.groupUnread > 0
                ? unreadSummary.groupUnread
                : undefined,
            badgeTone: 'rose',
          },
          {
            id: 'video_music',
            label: 'Video & Nhạc',
            sublabel:
              musicReleasesCount > 0
                ? `${musicReleasesCount} nhạc · BXH YT 100`
                : 'Trending · BXH 1–100',
            icon: Play,
            gradient:
              'linear-gradient(145deg, #ef4444 0%, #dc2626 54%, #991b1b 100%)',
            badge:
              musicReleasesCount > 0
                ? musicReleasesCount
                : trendingVideosCount > 0
                  ? trendingVideosCount
                  : undefined,
            badgeTone: 'rose',
          },
          {
            id: 'spotify',
            label: 'Spotify',
            sublabel: `${formatCompactMediaCount(creatorStats.spotifyMonthlyListeners || 0)}/th · Top 100`,
            icon: Headphones,
            gradient:
              'linear-gradient(145deg, #1ed760 0%, #1db954 54%, #0f7640 100%)',
            badge: musicReleasesCount > 0 ? musicReleasesCount : undefined,
            badgeTone: 'emerald',
          },
          {
            id: 'distributor',
            label: 'Phân phối nhạc',
            sublabel:
              (phone.distributionHistory || []).length > 0
                ? `${(phone.distributionHistory || []).length} đợt phát hành`
                : 'Đa nền tảng · Lyric',
            icon: Rocket,
            gradient:
              'linear-gradient(145deg, #8b5cf6 0%, #6366f1 52%, #0ea5e9 100%)',
            badge:
              (phone.distributionHistory || []).length > 0
                ? (phone.distributionHistory || []).length
                : undefined,
            badgeTone: 'sky',
          },
          {
            id: 'news',
            label: 'Tin tức Showbiz',
            sublabel:
              newsArticlesCount > 0
                ? `${newsArticlesCount} tin · ${activeRegionMeta.shortLabel}`
                : `${activeRegionMeta.shortLabel} · Báo chí`,
            icon: Newspaper,
            gradient:
              'linear-gradient(145deg, #f97316 0%, #e11d48 54%, #9f1239 100%)',
            badge: newsArticlesCount > 0 ? newsArticlesCount : undefined,
            badgeTone: 'amber',
          },
          {
            id: 'charts_market',
            label: 'BXH & Thị trường',
            sublabel: economy.companyFounded
              ? `${economy.companyTicker || 'IPO'} · Top 100 · Coin`
              : 'Top 100 · Cổ phiếu · Coin',
            icon: BarChart3,
            gradient:
              'linear-gradient(145deg, #f59e0b 0%, #ea580c 52%, #db2777 100%)',
            badge: risingChartCount > 0 ? risingChartCount : undefined,
            badgeTone: 'emerald',
          },
          {
            id: 'contracts',
            label: 'Hợp đồng',
            sublabel:
              unreadContractOffersCount > 0
                ? `${unreadContractOffersCount} lời mời mới · QL ${economy.managerProfile?.name || 'Showbiz'}`
                : pendingOffersCount > 0
                  ? `${pendingOffersCount} lời mời chờ · QL ${economy.managerProfile?.name || 'Showbiz'}`
                  : activeContractsCount > 0
                    ? `${activeContractsCount} đang hiệu lực`
                    : 'Nhãn hàng · Nhà mốt · Feat',
            icon: FileSignature,
            gradient:
              'linear-gradient(145deg, #6366f1 0%, #0284c7 54%, #0f766e 100%)',
            badge:
              unreadContractOffersCount > 0
                ? unreadContractOffersCount
                : undefined,
            badgeTone: 'amber',
          },
          {
            id: 'bank_biz',
            label: 'Ngân hàng & KD',
            sublabel: formatUsd(netWorthSummary.cashUsd, { compact: true }),
            icon: Landmark,
            gradient:
              'linear-gradient(145deg, #0ea5e9 0%, #0f766e 56%, #064e3b 100%)',
            badge: activeVenturesCount > 0 ? activeVenturesCount : undefined,
            badgeTone: 'emerald',
          },
          {
            id: 'flagship_shop',
            label: 'Cửa hàng Flagship',
            sublabel: (() => {
              const activeBranchCount = (economy.flagshipBranches || []).filter(
                (b) => b.status === 'active',
              ).length;
              if (activeBranchCount > 0 && flagshipSummary.releasedCount > 0) {
                return `${activeBranchCount} chi nhánh · ${flagshipSummary.releasedCount} mở bán`;
              }
              if (activeBranchCount > 0) {
                return `${activeBranchCount} chi nhánh · ${flagshipSummary.ownHouseName}`;
              }
              if (flagshipSummary.releasedCount > 0) {
                return `${flagshipSummary.releasedCount} mở bán · ${flagshipSummary.ownHouseName}`;
              }
              if (flagshipSummary.totalItems > 0) {
                return `${flagshipSummary.totalItems} mẫu · ${flagshipSummary.ownHouseName}`;
              }
              return 'Wavys LAB · 36+ Nhà mốt';
            })(),
            icon: Store,
            gradient:
              'linear-gradient(145deg, #10b981 0%, #059669 48%, #d97706 100%)',
            badge:
              (economy.flagshipBranches || []).filter((b) => b.status === 'active').length > 0
                ? (economy.flagshipBranches || []).filter((b) => b.status === 'active').length
                : flagshipSummary.releasedCount > 0
                  ? flagshipSummary.releasedCount
                  : flagshipSummary.totalItems > 0
                    ? flagshipSummary.totalItems
                    : undefined,
            badgeTone: flagshipSummary.releasedCount > 0 ? 'emerald' : 'amber',
          },
          {
            id: 'settings',
            label: 'Cài đặt',
            sublabel:
              pendingDailyModulesCount > 0
                ? `Chờ cập nhật ${pendingDailyModulesCount} mục`
                : `Đủ ${dailyUpdateCheck.completedCount}/${dailyUpdateCheck.totalCount} mục ngày`,
            icon: Settings2,
            gradient:
              'linear-gradient(145deg, #475569 0%, #334155 54%, #1e293b 100%)',
            badge:
              pendingDailyModulesCount > 0
                ? pendingDailyModulesCount
                : undefined,
            badgeTone: 'amber',
          },
        ];

        return (
          <div className="space-y-4 py-1 sm:py-2">
            {/* Compact iOS Clock & Story Atmosphere Banner */}
            <div className="flex flex-wrap items-end justify-between gap-2 px-1">
              <div>
                <div className="text-3xl font-bold tracking-tight text-white tabular-nums sm:text-4xl">
                  {iosClockText}
                </div>
                <p className="mt-0.5 text-[11.5px] font-medium text-slate-200/90">
                  {resolvedWallpaper.storyClockSummary} ·{' '}
                  {resolvedWallpaper.theme.label}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setWallpaperPanelOpen((v) => !v)}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-[#0a101d]/85 px-2.5 text-[11px] font-semibold text-slate-100 ring-1 ring-inset ring-white/15 transition-colors hover:bg-[#111b2e]"
              >
                <Image className="h-3.5 w-3.5 shrink-0 text-fuchsia-300" />
                <span>
                  {resolvedWallpaper.locked
                    ? 'Nền đang khóa'
                    : resolvedWallpaper.mode === 'auto'
                      ? 'Nền tự đổi'
                      : 'Đổi ảnh nền'}
                </span>
              </button>
            </div>

            {/* 2 Compact iOS Live Widgets */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setActiveTab('charts_market')}
                className="ios-home-glass-card group flex min-h-[82px] items-center justify-between gap-3 rounded-2xl p-3.5 text-left transition-transform active:scale-[0.985]"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wide text-amber-300">
                    <BarChart3 className="h-3.5 w-3.5 shrink-0" />
                    <span>BXH &amp; Thị trường</span>
                  </div>
                  <div className="mt-1 truncate text-xs font-bold text-white">
                    {featuredChart
                      ? `#${featuredChart.rank} ${featuredChart.title}`
                      : `Billboard & ${activeRegionMeta.regionalChartTitle}`}
                  </div>
                  <div className="mt-0.5 truncate text-[11px] text-slate-300">
                    {featuredChart
                      ? `${featuredChart.artist} · ${featuredChart.board === 'billboard' ? 'Billboard 100' : activeRegionMeta.regionalChartTitle}`
                      : `BXH 1–100 · ${activeRegionMeta.shortLabel}`}
                  </div>
                </div>
                {storyStock && (
                  <div className="shrink-0 text-right tabular-nums">
                    <div className="text-[11px] font-bold text-slate-200">
                      {storyStock.symbol}
                    </div>
                    <div className="text-xs font-bold text-white">
                      {formatUsd(storyStock.priceUsd)}
                    </div>
                    <div
                      className={`text-[10.5px] font-semibold ${
                        storyStock.changePct >= 0
                          ? 'text-emerald-300'
                          : 'text-rose-300'
                      }`}
                    >
                      {formatSignedPct(storyStock.changePct)}
                    </div>
                  </div>
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('bank_biz')}
                className="ios-home-glass-card group flex min-h-[82px] items-center justify-between gap-3 rounded-2xl p-3.5 text-left transition-transform active:scale-[0.985]"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wide text-emerald-300">
                    <Landmark className="h-3.5 w-3.5 shrink-0" />
                    <span>Ngân hàng &amp; Kinh doanh</span>
                  </div>
                  <div className="mt-1 truncate text-base font-bold text-white tabular-nums">
                    {formatUsd(netWorthSummary.totalNetWorthUsd)}
                  </div>
                  <div className="mt-0.5 truncate text-[11px] text-slate-300 tabular-nums">
                    Tiền mặt {formatUsd(netWorthSummary.cashUsd, { compact: true })} ·{' '}
                    {activeVenturesCount} dự án đang chạy
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
              </button>
            </div>

            {/* iPhone App Icon Grid */}
            <div className="grid grid-cols-3 gap-x-3 gap-y-4 px-1 pt-1 sm:grid-cols-4 sm:gap-x-4">
              {homeApps.map((app) => {
                const Icon = app.icon;
                return (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => setActiveTab(app.id)}
                    className="ios-app-tile flex flex-col items-center gap-1.5 text-center focus:outline-none"
                  >
                    <div className="relative">
                      <div
                        className="ios-app-squircle flex h-[60px] w-[60px] items-center justify-center rounded-[18px] text-white sm:h-[64px] sm:w-[64px]"
                        style={{ background: app.gradient }}
                      >
                        <Icon className="h-7 w-7 shrink-0 drop-shadow-sm" />
                      </div>
                      {typeof app.badge === 'number' && app.badge > 0 && (
                        <span
                          className={`absolute -top-1.5 -right-1.5 inline-flex h-[20px] min-w-[20px] items-center justify-center rounded-full px-1 text-[10px] font-bold text-white shadow-md ring-2 ring-[#070b14] tabular-nums ${
                            app.badgeTone === 'rose'
                              ? 'bg-rose-500'
                              : app.badgeTone === 'emerald'
                                ? 'bg-emerald-500'
                                : app.badgeTone === 'amber'
                                  ? 'bg-amber-500'
                                  : 'bg-sky-500'
                          }`}
                        >
                          {app.badge > 99 ? '99+' : app.badge}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 max-w-full">
                      <div className="truncate text-[11.5px] font-semibold leading-tight text-white drop-shadow-sm">
                        {app.label}
                      </div>
                      <div className="mt-0.5 truncate text-[10px] text-slate-300/85 tabular-nums">
                        {app.sublabel}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* Compact iOS Sub-App Header & Quick Switcher (shown inside any opened app) */}
      {activeTab !== 'home' && (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/[0.08] bg-[#0c1322] px-2.5 py-2">
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveTab('home')}
                className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-white/[0.07] px-3 text-xs font-semibold text-sky-100 ring-1 ring-inset ring-white/[0.1] transition-colors hover:bg-white/[0.12] whitespace-nowrap"
              >
                <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
                <span>Màn hình chính</span>
              </button>
              {onReturnToStory && (
                <button
                  type="button"
                  onClick={onReturnToStory}
                  title="Quay lại trang truyện chính"
                  className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl bg-sky-500/14 px-2.5 text-[11px] font-semibold text-sky-200 ring-1 ring-inset ring-sky-400/28 transition-colors hover:bg-sky-500/22 whitespace-nowrap sm:hidden"
                >
                  <span>Truyện</span>
                </button>
              )}
            </div>

            <div
              {...mainTabsDrag}
              className="mobile-h-tabs flex w-full basis-full sm:w-auto sm:basis-auto sm:flex-1 min-w-0 items-center gap-1 overflow-x-auto flex-nowrap whitespace-nowrap touch-pan-x scrollbar-none"
            >
              {(
                [
                  {
                    id: 'social',
                    label: 'MXH',
                    icon: Sparkles,
                    unread: unreadSummary.commentUnread,
                  },
                  {
                    id: 'threads',
                    label: 'Threads',
                    icon: AtSign,
                    unread: (phone.rapidLikeEvents || []).filter(
                      (ev) => !ev.processedToThreads && ev.count >= 2,
                    ).length,
                  },
                  {
                    id: 'x_social',
                    label: 'X',
                    icon: Hash,
                    unread: 0,
                  },
                  {
                    id: 'reddit',
                    label: 'Reddit',
                    icon: MessageSquare,
                    unread: 0,
                  },
                  {
                    id: 'beef',
                    label: 'Beef',
                    icon: Flame,
                    unread:
                      unreadSummary.beefUnread > 0
                        ? unreadSummary.beefUnread
                        : (phone.beefs || []).filter(
                            (b) => b.status !== 'ended' && b.status !== 'truce',
                          ).length,
                  },
                  {
                    id: 'npc_finder',
                    label: 'Tìm NPC',
                    icon: Search,
                    unread: 0,
                  },
                  {
                    id: 'dm',
                    label: 'DM',
                    icon: MessageCircle,
                    unread: unreadSummary.dmUnread,
                  },
                  {
                    id: 'groups',
                    label: 'Nhóm',
                    icon: Users,
                    unread: unreadSummary.groupUnread,
                  },
                  {
                    id: 'video_music',
                    label: 'Video & Nhạc',
                    icon: Play,
                    unread: 0,
                  },
                  {
                    id: 'spotify',
                    label: 'Spotify',
                    icon: Headphones,
                    unread: 0,
                  },
                  {
                    id: 'distributor',
                    label: 'Phân phối',
                    icon: Rocket,
                    unread: 0,
                  },
                  {
                    id: 'news',
                    label: 'Tin tức',
                    icon: Newspaper,
                    unread: 0,
                  },
                  {
                    id: 'charts_market',
                    label: 'BXH',
                    icon: BarChart3,
                    unread: 0,
                  },
                  {
                    id: 'contracts',
                    label: 'Hợp đồng',
                    icon: FileSignature,
                    unread: unreadContractOffersCount,
                  },
                  {
                    id: 'bank_biz',
                    label: 'Ngân hàng',
                    icon: Landmark,
                    unread: 0,
                  },
                  {
                    id: 'flagship_shop',
                    label: 'Flagship',
                    icon: Store,
                    unread: 0,
                  },
                  {
                    id: 'settings',
                    label: 'Cài đặt',
                    icon: Settings2,
                    unread: pendingDailyModulesCount,
                  },
                ] as const
              ).map((tab) => {
                const active = activeTab === tab.id;
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    data-active={active ? 'true' : undefined}
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl px-2.5 text-[11.5px] font-semibold transition-transform duration-75 active:scale-95 whitespace-nowrap ${
                      active
                        ? 'bg-sky-500/22 text-sky-100 ring-1 ring-inset ring-sky-400/40'
                        : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-200'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{tab.label}</span>
                    {tab.unread > 0 && (
                      <span className="inline-flex h-[16px] min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[9.5px] font-bold text-white tabular-nums">
                        {tab.unread > 99 ? '99+' : tab.unread}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 1: DM (1-ON-1) */}
      {activeTab === 'dm' && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:gap-6 lg:gap-8">
          {/* Contact list column */}
          <div
            className={`space-y-2.5 rounded-2xl bg-[#131d2f]/95 p-3 ring-1 ring-white/[0.08] md:col-span-5 ${
              mobileDmThreadOpen && selectedContact ? 'hidden md:block' : 'block'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="min-w-0 truncate text-xs font-bold text-slate-200 tabular-nums">
                Danh bạ trong save ({cleanContacts.length})
              </span>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveTab('npc_finder')}
                  className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl bg-indigo-500/20 px-2.5 text-[11px] font-semibold text-indigo-100 ring-1 ring-inset ring-indigo-400/35 hover:bg-indigo-500/30 whitespace-nowrap"
                >
                  <Search className="h-3.5 w-3.5 shrink-0 text-indigo-300" />
                  <span>Tìm NPC</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAddContactOpen((v) => !v)}
                  className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl bg-white/[0.06] px-2.5 text-[11px] font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.09] hover:bg-white/[0.11] whitespace-nowrap"
                >
                  <UserPlus className="h-3.5 w-3.5 shrink-0 text-sky-300" />
                  <span>Thêm người</span>
                </button>
              </div>
            </div>

            {addContactOpen && (
              <div className="space-y-2 rounded-xl bg-[#0d1524] p-2.5 ring-1 ring-white/[0.08]">
                <input
                  type="text"
                  value={newContactName}
                  onChange={(e) => setNewContactName(e.target.value)}
                  placeholder="Họ tên NPC (VD: Tô Hoài Cẩn)"
                  className="min-h-[38px] w-full rounded-lg bg-[#141e30] px-2.5 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none focus:ring-sky-400/50"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={newContactRole}
                    onChange={(e) => setNewContactRole(e.target.value)}
                    placeholder="Vai trò (VD: Đạo diễn)"
                    className="min-h-[36px] w-full rounded-lg bg-[#141e30] px-2.5 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={newContactRelation}
                    onChange={(e) => setNewContactRelation(e.target.value)}
                    placeholder="Quan hệ với MC"
                    className="min-h-[36px] w-full rounded-lg bg-[#141e30] px-2.5 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none"
                  />
                </div>
                <div className="flex justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => setAddContactOpen(false)}
                    className="min-h-[34px] rounded-lg px-2.5 text-xs text-slate-400 hover:text-slate-200"
                  >
                    Hủy
                  </button>
                  <button
                    type="button"
                    onClick={handleAddManualContact}
                    className="min-h-[34px] rounded-lg bg-sky-500/24 px-3 text-xs font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/35 hover:bg-sky-500/32"
                  >
                    Lưu liên hệ
                  </button>
                </div>
              </div>
            )}

            {/* Quick Search + Group Filter Tabs */}
            {cleanContacts.length > 0 && (
              <div className="space-y-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={dmSearchQuery}
                    onChange={(e) => setDmSearchQuery(e.target.value)}
                    placeholder="Tìm tên, vai trò, @handle..."
                    aria-label="Tìm liên hệ DM"
                    className="min-h-[38px] w-full rounded-xl bg-[#0d1524] pr-8 pl-8 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none focus:ring-sky-400/50"
                  />
                  {dmSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setDmSearchQuery('')}
                      aria-label="Xóa từ khóa tìm kiếm"
                      className="absolute top-1/2 right-1.5 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:bg-white/[0.08] hover:text-slate-100"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div
                  {...dmFilterTabsDrag}
                  className="mobile-h-tabs flex items-center gap-1.5 overflow-x-auto flex-nowrap whitespace-nowrap touch-pan-x scrollbar-none pb-0.5"
                >
                  {(
                    [
                      {
                        id: 'all',
                        label: 'Tất cả',
                        count: categorizedDmContacts.totalMatched,
                      },
                      {
                        id: 'known',
                        label: 'Người quen',
                        count: categorizedDmContacts.known.length,
                      },
                      {
                        id: 'stranger',
                        label: 'Người lạ/Page',
                        count: categorizedDmContacts.stranger.length,
                      },
                    ] as Array<{
                      id: DmFilterTab;
                      label: string;
                      count: number;
                    }>
                  ).map((chip) => {
                    const isChipActive = dmFilterTab === chip.id;
                    return (
                      <button
                        key={chip.id}
                        type="button"
                        data-active={isChipActive ? 'true' : undefined}
                        onClick={() => setDmFilterTab(chip.id)}
                        className={`inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg px-2.5 text-[11px] font-semibold transition-colors whitespace-nowrap tabular-nums ${
                          isChipActive
                            ? 'bg-sky-500/20 text-sky-100 ring-1 ring-inset ring-sky-400/35'
                            : 'bg-[#0d1524]/90 text-slate-400 ring-1 ring-inset ring-white/[0.06] hover:text-slate-200'
                        }`}
                      >
                        <span>{chip.label}</span>
                        <span className="opacity-75">({chip.count})</span>
                      </button>
                    );
                  })}
                </div>

                {/* Bộ lọc theo thời gian hội thoại gần nhất */}
                <div
                  {...dmTimeTabsDrag}
                  className="mobile-h-tabs flex items-center gap-1 overflow-x-auto flex-nowrap whitespace-nowrap touch-pan-x scrollbar-none pb-0.5"
                  role="group"
                  aria-label="Lọc hội thoại DM theo thời gian"
                >
                  <Clock className="mr-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                  {(
                    [
                      {
                        id: 'all',
                        label: 'Mọi lúc',
                        count: null,
                      },
                      {
                        id: 'today',
                        label: 'Hôm nay',
                        count: categorizedDmContacts.timeCounts.today,
                      },
                      {
                        id: 'week',
                        label: 'Tuần này',
                        count: categorizedDmContacts.timeCounts.week,
                      },
                      {
                        id: 'older',
                        label: 'Cũ hơn',
                        count: categorizedDmContacts.timeCounts.older,
                      },
                    ] as Array<{
                      id: DmTimeFilter;
                      label: string;
                      count: number | null;
                    }>
                  ).map((chip) => {
                    const isTimeActive = dmTimeFilter === chip.id;
                    return (
                      <button
                        key={chip.id}
                        type="button"
                        data-active={isTimeActive ? 'true' : undefined}
                        onClick={() => setDmTimeFilter(chip.id)}
                        aria-pressed={isTimeActive}
                        className={`inline-flex min-h-[30px] shrink-0 items-center gap-1 rounded-lg px-2 text-[11px] font-semibold transition-colors whitespace-nowrap tabular-nums ${
                          isTimeActive
                            ? 'bg-indigo-500/22 text-indigo-100 ring-1 ring-inset ring-indigo-400/40'
                            : 'bg-[#0d1524]/80 text-slate-400 ring-1 ring-inset ring-white/[0.06] hover:text-slate-200'
                        }`}
                      >
                        <span>{chip.label}</span>
                        {chip.count !== null && (
                          <span className="opacity-75">({chip.count})</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {cleanContacts.length === 0 ? (
              <div className="rounded-xl bg-[#0d1524]/80 p-5 text-center ring-1 ring-white/[0.06]">
                <p className="text-xs font-semibold text-slate-200">
                  Chưa có liên hệ nào trong save này
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                  Bấm “Đồng bộ NPC” để kéo đúng các nhân vật đã gặp trong save
                  hiện tại, hoặc thêm thủ công.
                </p>
                <button
                  type="button"
                  onClick={handleSyncSaveNpcs}
                  className="mt-3 inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-sky-500/20 px-3.5 text-xs font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/35 hover:bg-sky-500/28"
                >
                  <RefreshCw className="h-3.5 w-3.5 shrink-0" />
                  <span>Đồng bộ NPC từ save hiện tại</span>
                </button>
              </div>
            ) : categorizedDmContacts.totalMatched === 0 ? (
              <div className="rounded-xl bg-[#0d1524]/80 p-4 text-center ring-1 ring-white/[0.06]">
                <p className="text-xs text-slate-300">
                  {dmSearchQuery.trim() && dmTimeFilter !== 'all'
                    ? `Không tìm thấy hội thoại khớp với “${dmSearchQuery.trim()}” trong mục ${
                        dmTimeFilter === 'today'
                          ? 'Hôm nay'
                          : dmTimeFilter === 'week'
                            ? 'Tuần này'
                            : 'Cũ hơn'
                      }.`
                    : dmTimeFilter !== 'all'
                      ? `Chưa có hội thoại DM nào trong mục “${
                          dmTimeFilter === 'today'
                            ? 'Hôm nay'
                            : dmTimeFilter === 'week'
                              ? 'Tuần này'
                              : 'Cũ hơn'
                        }”.`
                      : `Không tìm thấy liên hệ khớp với “${dmSearchQuery.trim()}”.`}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setDmSearchQuery('');
                    setDmFilterTab('all');
                    setDmTimeFilter('all');
                  }}
                  className="mt-2 inline-flex min-h-[34px] items-center rounded-lg bg-white/[0.07] px-3 text-[11px] font-semibold text-slate-200 hover:bg-white/[0.12]"
                >
                  Xóa bộ lọc
                </button>
              </div>
            ) : !dmRowsLayout.hasVisibleSections ? (
              <div className="rounded-xl bg-[#0d1524]/80 p-4 text-center ring-1 ring-white/[0.06]">
                <p className="text-xs text-slate-300">
                  Chưa có liên hệ nào trong nhóm{' '}
                  <span className="font-semibold text-slate-100">
                    {dmFilterTab === 'known' ? 'Người quen' : 'Người lạ/Page'}
                  </span>
                  .
                </p>
                <button
                  type="button"
                  onClick={() => setDmFilterTab('all')}
                  className="mt-2 inline-flex min-h-[34px] items-center rounded-lg bg-white/[0.07] px-3 text-[11px] font-semibold text-slate-200 hover:bg-white/[0.12]"
                >
                  Xem tất cả liên hệ
                </button>
              </div>
            ) : (
              <VirtualList
                items={dmRowsLayout.rows}
                getItemKey={getDmRowKey}
                estimateItemHeight={estimateDmRowHeight}
                scrollMode="container"
                scrollContainerRef={dmListScrollRef}
                gap={6}
                overscanPx={220}
                fallbackViewportHeight={460}
                ariaLabel="Danh sách liên hệ DM"
                className="max-h-[460px] overflow-y-auto overscroll-contain pr-0.5"
                renderItem={renderDmRow}
              />
            )}
          </div>

          {/* Active DM Thread column */}
          <div
            className={`flex min-h-[420px] flex-col rounded-2xl bg-[#131d2f]/95 ring-1 ring-white/[0.08] md:col-span-7 ${
              mobileDmThreadOpen && selectedContact ? 'flex' : 'hidden md:flex'
            }`}
          >
            {selectedContact ? (() => {
              const selectedLastMsg =
                selectedDmMessages[selectedDmMessages.length - 1];
              const selectedOnlineStatus = resolveShowbizContactOnlineStatus(
                selectedContact,
                state,
                selectedLastMsg?.createdAt,
              );
              return (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] px-3.5 py-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setMobileDmThreadOpen(false)}
                      className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.06] text-slate-200 md:hidden"
                      aria-label="Quay lại danh bạ"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <ContactAvatar
                      name={selectedContact.name}
                      avatarData={selectedContact.avatarData}
                      size="sm"
                      lazy={false}
                      online={selectedOnlineStatus.isOnline}
                      onlineTitle={selectedOnlineStatus.detail}
                    />
                    <div className="min-w-0">
                      <div className="flex min-w-0 items-center gap-1.5">
                        <span className="truncate text-xs font-bold text-slate-100">
                          {selectedContact.name}
                        </span>
                        {selectedContact.verified && (
                          <BadgeCheck
                            className="h-3.5 w-3.5 shrink-0 text-sky-400"
                            aria-label="Tài khoản đã xác minh"
                          />
                        )}
                        {selectedOnlineStatus.storyCondition.kind !==
                        'normal' ? (
                          <span
                            title={selectedOnlineStatus.storyCondition.detail}
                            className={`shrink-0 rounded px-1.5 py-0.5 text-[9.5px] font-semibold ring-1 ring-inset whitespace-nowrap ${
                              selectedOnlineStatus.storyCondition.kind ===
                              'with_mc'
                                ? 'bg-emerald-500/20 text-emerald-200 ring-emerald-400/40'
                                : selectedOnlineStatus.storyCondition.kind ===
                                    'hospitalized_or_injured'
                                  ? 'bg-rose-500/18 text-rose-200 ring-rose-400/35'
                                  : selectedOnlineStatus.storyCondition.kind ===
                                      'unreachable'
                                    ? 'bg-slate-500/25 text-slate-200 ring-slate-400/35'
                                    : selectedOnlineStatus.storyCondition
                                          .kind === 'busy_schedule'
                                      ? 'bg-amber-500/16 text-amber-200 ring-amber-400/30'
                                      : 'bg-violet-500/18 text-violet-200 ring-violet-400/35'
                            }`}
                          >
                            {selectedOnlineStatus.storyCondition.badgeLabel}
                          </span>
                        ) : selectedOnlineStatus.isOnline ? (
                          <span
                            title={selectedOnlineStatus.detail}
                            className="shrink-0 text-[10px] font-semibold text-emerald-300 whitespace-nowrap"
                          >
                            · Đang online
                          </span>
                        ) : null}
                      </div>
                      <div className="truncate text-[11px] text-slate-400">
                        {[
                          selectedContact.role,
                          selectedContact.relation,
                          selectedContact.handle,
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </div>
                      {typeof selectedContact.followers === 'number' &&
                        selectedContact.followers > 0 && (
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10.5px] text-slate-400 tabular-nums">
                            <span className="font-medium text-slate-300 whitespace-nowrap">
                              {formatFollowerCount(selectedContact.followers)}{' '}
                              người theo dõi
                            </span>
                            {typeof selectedContact.followerDelta === 'number' &&
                              selectedContact.followerDelta !== 0 && (
                                <span
                                  title={
                                    selectedContact.followerEventReason ||
                                    'Biến động follower do sự kiện lớn gần đây'
                                  }
                                  className={`inline-flex shrink-0 items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[10px] font-semibold ring-1 ring-inset whitespace-nowrap ${
                                    selectedContact.followerDelta > 0
                                      ? 'bg-emerald-500/14 text-emerald-200 ring-emerald-400/30'
                                      : 'bg-rose-500/14 text-rose-200 ring-rose-400/30'
                                  }`}
                                >
                                  {selectedContact.followerDelta > 0 ? (
                                    <TrendingUp className="h-3 w-3 shrink-0" />
                                  ) : (
                                    <TrendingDown className="h-3 w-3 shrink-0" />
                                  )}
                                  <span>
                                    {formatFollowerDelta(
                                      selectedContact.followerDelta,
                                    )}
                                  </span>
                                </span>
                              )}
                          </div>
                        )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {selectedDmMessages.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          void handleSaveDmMemory(
                            selectedContact,
                            selectedDmMessages,
                            false,
                          )
                        }
                        disabled={dmMemorySaving}
                        title="Trích xuất & lưu tóm tắt đoạn DM này vào trí nhớ của NPC và Trí nhớ dài hạn"
                        className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-emerald-500/15 px-2.5 text-[11px] font-semibold text-emerald-200 ring-1 ring-inset ring-emerald-400/30 hover:bg-emerald-500/24 disabled:opacity-45"
                      >
                        {dmMemorySaving ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Brain className="h-3.5 w-3.5" />
                        )}
                        <span>Lưu trí nhớ</span>
                      </button>
                    )}

                    {selectedDmMessages.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdatePhone((prev) => ({
                            ...prev,
                            dmThreads: {
                              ...prev.dmThreads,
                              [selectedContact.id]: [],
                            },
                          }))
                        }
                        className="min-h-[32px] rounded-lg px-2 text-[11px] font-medium text-slate-400 hover:bg-white/[0.06] hover:text-rose-300"
                      >
                        Xóa chat
                      </button>
                    )}
                  </div>
                </div>

                {/* Live story condition sync banner when NPC is with_mc/injured/unreachable/busy/in crisis */}
                {selectedOnlineStatus.storyCondition.kind !== 'normal' && (
                  <div
                    className={`flex items-start gap-2 border-b px-3.5 py-2 text-[11px] leading-snug ${
                      selectedOnlineStatus.storyCondition.kind === 'with_mc'
                        ? 'border-emerald-400/20 bg-emerald-500/[0.09] text-emerald-100'
                        : selectedOnlineStatus.storyCondition.kind ===
                            'hospitalized_or_injured'
                          ? 'border-rose-400/15 bg-rose-500/[0.08] text-rose-100'
                          : selectedOnlineStatus.storyCondition.kind ===
                              'unreachable'
                            ? 'border-slate-400/15 bg-slate-500/[0.12] text-slate-200'
                            : selectedOnlineStatus.storyCondition.kind ===
                                'busy_schedule'
                              ? 'border-amber-400/15 bg-amber-500/[0.08] text-amber-100'
                              : 'border-violet-400/15 bg-violet-500/[0.08] text-violet-100'
                    }`}
                  >
                    {selectedOnlineStatus.storyCondition.kind === 'with_mc' ? (
                      <UserCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-300" />
                    ) : selectedOnlineStatus.storyCondition.kind ===
                      'busy_schedule' ? (
                      <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-85" />
                    ) : (
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-85" />
                    )}
                    <div className="min-w-0 flex-1">
                      <span className="font-semibold">
                        Đồng bộ mạch truyện ·{' '}
                        {selectedOnlineStatus.storyCondition.badgeLabel}:
                      </span>{' '}
                      <span className="opacity-90">
                        {selectedOnlineStatus.storyCondition.detail}
                      </span>
                    </div>
                  </div>
                )}

                {/* Saved NPC memory notes preview */}
                {selectedContact.memoryNotes &&
                  selectedContact.memoryNotes.length > 0 && (
                    <div className="border-b border-white/[0.06] bg-emerald-500/[0.06] px-3.5 py-2">
                      <button
                        type="button"
                        onClick={() => setShowContactMemories((v) => !v)}
                        className="flex w-full items-center justify-between gap-2 text-left text-[11px] font-medium text-emerald-200"
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <Brain className="h-3.5 w-3.5 text-emerald-300" />
                          <span>
                            {selectedContact.name} đang ghi nhớ{' '}
                            {selectedContact.memoryNotes.length} ký ức từ DM /
                            Nhóm
                          </span>
                        </span>
                        <span className="text-[10px] text-emerald-300/80">
                          {showContactMemories ? 'Thu gọn' : 'Xem'}
                        </span>
                      </button>
                      {showContactMemories && (
                        <ul className="mt-1.5 space-y-1 border-t border-emerald-400/15 pt-1.5 text-[11px] text-slate-300">
                          {selectedContact.memoryNotes
                            .slice(-5)
                            .map((note, idx) => (
                              <li key={idx} className="leading-snug">
                                • {note}
                              </li>
                            ))}
                        </ul>
                      )}
                    </div>
                  )}

                {selectedDmMessages.length === 0 ? (
                  <div className="max-h-[380px] flex-1 overflow-y-auto p-3.5">
                    <div className="py-10 text-center text-xs text-slate-400">
                      Bắt đầu nhắn tin riêng với{' '}
                      <span className="font-semibold text-slate-200">
                        {selectedContact.name}
                      </span>
                      . Tin nhắn và trí nhớ NPC được lưu riêng theo save này.
                    </div>
                    {dmSending && (
                      <div className="mt-2.5 flex items-center gap-2 text-xs text-slate-400">
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-300" />
                        <span>
                          {selectedOnlineStatus.storyCondition
                            .cannotReplyDirectly
                            ? `Đang gửi tin tới máy của ${selectedContact.name}...`
                            : selectedOnlineStatus.storyCondition.delayedReply
                              ? `Đang gửi tin (${selectedOnlineStatus.storyCondition.badgeLabel.toLowerCase()})...`
                              : `${selectedContact.name} đang soạn tin...`}
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <VirtualList
                    items={selectedDmMessages}
                    getItemKey={getMessageKey}
                    estimateItemHeight={estimateDmMsgHeight}
                    scrollMode="container"
                    gap={10}
                    overscanPx={260}
                    fallbackViewportHeight={380}
                    autoScrollToBottomKey={`${selectedContact.id}:${selectedDmMessages.length}:${dmSending ? 1 : 0}`}
                    ariaLabel={`Hội thoại với ${selectedContact.name}`}
                    className="max-h-[380px] flex-1 overflow-y-auto overscroll-contain p-3.5"
                    renderItem={renderDmMsg}
                    footer={
                      dmSending ? (
                        <div className="mt-2.5 flex items-center gap-2 text-xs text-slate-400">
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-300" />
                          <span>
                            {selectedOnlineStatus.storyCondition
                              .cannotReplyDirectly
                              ? `Đang gửi tin tới máy của ${selectedContact.name}...`
                              : selectedOnlineStatus.storyCondition.delayedReply
                                ? `Đang gửi tin (${selectedOnlineStatus.storyCondition.badgeLabel.toLowerCase()})...`
                                : `${selectedContact.name} đang soạn tin...`}
                          </span>
                        </div>
                      ) : null
                    }
                  />
                )}

                <div className="border-t border-white/[0.08] p-2.5">
                  <div className="flex items-end gap-2">
                    <textarea
                      rows={1}
                      value={dmDraft}
                      onChange={(e) => setDmDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          void handleSendDm();
                        }
                      }}
                      placeholder={`Nhắn cho ${selectedContact.name} với tư cách ${mcProfile.name} (${mcProfile.handle})...`}
                      className="min-h-[42px] max-h-28 flex-1 resize-none rounded-xl bg-[#0d1524] px-3 py-2.5 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-sky-400/50"
                    />
                    <button
                      type="button"
                      onClick={() => void handleSendDm()}
                      disabled={!dmDraft.trim() || dmSending}
                      className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl bg-sky-500/24 text-sky-100 ring-1 ring-inset ring-sky-400/35 hover:bg-sky-500/32 disabled:opacity-45"
                      aria-label="Gửi tin nhắn riêng"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </>
              );
            })() : (
              <div className="flex flex-1 flex-col items-center justify-center p-6 text-center text-xs text-slate-400">
                <MessageSquare className="mb-2 h-7 w-7 text-slate-600" />
                <p>Chọn một NPC bên trái để bắt đầu nhắn tin riêng.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: GROUP CHAT */}
      {activeTab === 'groups' && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:gap-6 lg:gap-8">
          {/* Group list column */}
          <div
            className={`space-y-2.5 rounded-2xl bg-[#131d2f]/95 p-3 ring-1 ring-white/[0.08] md:col-span-5 ${
              mobileGroupOpen && selectedGroup ? 'hidden md:block' : 'block'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-200">
                Nhóm chat ({phone.groups.length})
              </span>
              <button
                type="button"
                onClick={() => setCreateGroupOpen((v) => !v)}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-sky-500/18 px-2.5 text-[11px] font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/30 hover:bg-sky-500/26"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Tạo nhóm</span>
              </button>
            </div>

            {createGroupOpen && (
              <div className="space-y-2.5 rounded-xl bg-[#0d1524] p-3 ring-1 ring-white/[0.08]">
                <div className="flex flex-wrap gap-1.5">
                  {GROUP_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.name}
                      type="button"
                      onClick={() => {
                        setNewGroupName(tpl.name);
                        setNewGroupTopic(tpl.topic);
                      }}
                      className="min-h-[30px] rounded-lg bg-white/[0.06] px-2 text-[11px] text-slate-300 ring-1 ring-inset ring-white/[0.08] hover:bg-white/[0.11]"
                    >
                      {tpl.name}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  placeholder="Tên nhóm (VD: Đoàn phim Khúc Tương Tư)"
                  className="min-h-[38px] w-full rounded-lg bg-[#141e30] px-2.5 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none"
                />
                <input
                  type="text"
                  value={newGroupTopic}
                  onChange={(e) => setNewGroupTopic(e.target.value)}
                  placeholder="Chủ đề nhóm (tùy chọn)"
                  className="min-h-[36px] w-full rounded-lg bg-[#141e30] px-2.5 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none"
                />
                <div className="space-y-1">
                  <span className="text-[11px] font-semibold text-slate-300">
                    Chọn thành viên từ danh bạ save này:
                  </span>
                  {cleanContacts.length === 0 ? (
                    <p className="text-[11px] text-amber-300">
                      Chưa có NPC trong danh bạ. Hãy bấm “Đồng bộ NPC” ở trên.
                    </p>
                  ) : (
                    <VirtualList
                      items={cleanContacts}
                      getItemKey={getContactKey}
                      estimateItemHeight={estimateGroupPickerHeight}
                      scrollMode="container"
                      gap={4}
                      overscanPx={120}
                      fallbackViewportHeight={144}
                      ariaLabel="Chọn thành viên tạo nhóm"
                      className="max-h-36 overflow-y-auto overscroll-contain pr-1"
                      renderItem={renderGroupPickerRow}
                    />
                  )}
                </div>
                <div className="flex justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCreateGroupOpen(false)}
                    className="min-h-[34px] rounded-lg px-2.5 text-xs text-slate-400"
                  >
                    Hủy
                  </button>
                  <button
                    type="button"
                    onClick={handleCreateGroup}
                    className="min-h-[34px] rounded-lg bg-sky-500/24 px-3 text-xs font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/35"
                  >
                    Tạo nhóm
                  </button>
                </div>
              </div>
            )}

            {phone.groups.length === 0 ? (
              <div className="rounded-xl bg-[#0d1524]/80 p-5 text-center ring-1 ring-white/[0.06]">
                <p className="text-xs font-semibold text-slate-200">
                  Chưa có nhóm chat nào
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  Tạo nhóm đoàn phim, hậu trường hoặc hội bạn thân để nhiều NPC
                  cùng tương tác theo tính cách.
                </p>
              </div>
            ) : (
              <VirtualList
                items={phone.groups}
                getItemKey={getGroupKey}
                estimateItemHeight={estimateGroupRowHeight}
                scrollMode="container"
                gap={6}
                overscanPx={180}
                fallbackViewportHeight={400}
                ariaLabel="Danh sách nhóm chat"
                className="max-h-[400px] overflow-y-auto overscroll-contain pr-0.5"
                renderItem={renderGroupRow}
              />
            )}
          </div>

          {/* Active Group Room */}
          <div
            className={`flex min-h-[420px] flex-col rounded-2xl bg-[#131d2f]/95 ring-1 ring-white/[0.08] md:col-span-7 ${
              mobileGroupOpen && selectedGroup ? 'flex' : 'hidden md:flex'
            }`}
          >
            {selectedGroup ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] px-3.5 py-2.5">
                  <div className="flex min-w-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setMobileGroupOpen(false)}
                      className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.06] text-slate-200 md:hidden"
                      aria-label="Quay lại danh sách nhóm"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-slate-100">
                        {selectedGroup.name}
                      </div>
                      <div className="truncate text-[11px] text-slate-400">
                        {selectedGroup.memberIds
                          .map((id) => contactById.get(id)?.name)
                          .filter(Boolean)
                          .join(', ') || 'Chưa có thành viên'}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {selectedGroup.messages.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          const members = selectedGroup.memberIds
                            .map((id) => contactById.get(id))
                            .filter((c): c is ShowbizPhoneContact => Boolean(c));
                          void handleSaveGroupMemory(
                            selectedGroup,
                            members,
                            selectedGroup.messages,
                            false,
                          );
                        }}
                        disabled={groupMemorySaving}
                        title="Lưu tóm tắt cuộc trò chuyện nhóm vào trí nhớ các NPC & Trí nhớ dài hạn"
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-emerald-500/15 px-2.5 text-[11px] font-semibold text-emerald-200 ring-1 ring-inset ring-emerald-400/30 hover:bg-emerald-500/24 disabled:opacity-45"
                      >
                        {groupMemorySaving ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Brain className="h-3.5 w-3.5" />
                        )}
                        <span>Lưu trí nhớ</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void handleSendGroupMessage(true)}
                      disabled={groupSending}
                      className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-white/[0.06] px-2.5 text-[11px] font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.09] hover:bg-white/[0.11] disabled:opacity-45"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                      <span>Gợi chuyện nhóm</span>
                    </button>
                  </div>
                </div>

                {selectedGroup.messages.length === 0 ? (
                  <div className="max-h-[380px] flex-1 overflow-y-auto p-3.5">
                    <div className="py-10 text-center text-xs text-slate-400">
                      Nhắn tin mở đầu hoặc bấm “Gợi chuyện nhóm” để các thành
                      viên bắt đầu trao đổi.
                    </div>
                    {groupSending && (
                      <div className="mt-2.5 flex items-center gap-2 text-xs text-slate-400">
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-300" />
                        <span>Các thành viên đang nhắn trong nhóm...</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <VirtualList
                    items={selectedGroup.messages}
                    getItemKey={getMessageKey}
                    estimateItemHeight={estimateGroupMsgHeight}
                    scrollMode="container"
                    gap={10}
                    overscanPx={260}
                    fallbackViewportHeight={380}
                    autoScrollToBottomKey={`${selectedGroup.id}:${selectedGroup.messages.length}:${groupSending ? 1 : 0}`}
                    ariaLabel={`Hội thoại nhóm ${selectedGroup.name}`}
                    className="max-h-[380px] flex-1 overflow-y-auto overscroll-contain p-3.5"
                    renderItem={renderGroupMsg}
                    footer={
                      groupSending ? (
                        <div className="mt-2.5 flex items-center gap-2 text-xs text-slate-400">
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-300" />
                          <span>Các thành viên đang nhắn trong nhóm...</span>
                        </div>
                      ) : null
                    }
                  />
                )}

                <div className="border-t border-white/[0.08] p-2.5">
                  <div className="flex items-end gap-2">
                    <textarea
                      rows={1}
                      value={groupDraft}
                      onChange={(e) => setGroupDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          void handleSendGroupMessage(false);
                        }
                      }}
                      placeholder={`Nhắn vào "${selectedGroup.name}" với tư cách ${mcProfile.name} (${mcProfile.handle})...`}
                      className="min-h-[42px] max-h-28 flex-1 resize-none rounded-xl bg-[#0d1524] px-3 py-2.5 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-sky-400/50"
                    />
                    <button
                      type="button"
                      onClick={() => void handleSendGroupMessage(false)}
                      disabled={!groupDraft.trim() || groupSending}
                      className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl bg-sky-500/24 text-sky-100 ring-1 ring-inset ring-sky-400/35 hover:bg-sky-500/32 disabled:opacity-45"
                      aria-label="Gửi tin nhắn nhóm"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center p-6 text-center text-xs text-slate-400">
                <Users className="mb-2 h-7 w-7 text-slate-600" />
                <p>Chọn hoặc tạo một nhóm chat bên trái.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: MXH (SOCIAL FEED + ARTIST/CELEBRITY PROFILE SCREEN) */}
      {activeTab === 'social' && selectedArtistProfile && (
        <ShowbizArtistProfileView
          state={state}
          phone={phone}
          economy={economy}
          target={selectedArtistProfile}
          onBack={handleCloseArtistProfile}
          onUpdatePhone={onUpdatePhone}
          onOpenDmWithContact={handleOpenDmFromProfile}
          onTogglePostLike={stableTogglePostLike}
          onOpenLightbox={stableOpenLightbox}
          onBridgeToStory={onBridgeToStory}
          onSelectArtist={stableOpenArtistProfile}
          onShowBanner={onShowBanner}
        />
      )}

      {activeTab === 'social' && !selectedArtistProfile && (
        <div className="grid w-full min-w-0 grid-cols-1 items-start gap-4 lg:grid-cols-12 lg:gap-8">
          {/* Left Pane: MC Composer + Feed Controls + Celebrity Roster Strip (min-w-0 prevents CSS Grid from expanding horizontal strip!) */}
          <div className="w-full min-w-0 space-y-3 lg:sticky lg:top-4 lg:col-span-5">
            {/* Feed Control Strip: Tải bảng tin MXH + Ẩn/Hiện drama + Tự động tìm ảnh sao */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#131d2f]/95 p-3 ring-1 ring-white/[0.08]">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void handleRefreshNpcFeed()}
                  disabled={socialBusy}
                  className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl bg-sky-500/18 px-3 text-xs font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/32 transition-colors hover:bg-sky-500/26 disabled:opacity-45 whitespace-nowrap"
                >
                  {socialBusy ? (
                    <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-sky-300" />
                  ) : (
                    <RefreshCw className="h-3.5 w-3.5 shrink-0 text-sky-300" />
                  )}
                  <span>Tải bảng tin MXH</span>
                </button>

                <button
                  type="button"
                  aria-pressed={hideDrama}
                  onClick={handleToggleHideDrama}
                  title={
                    hideDrama
                      ? 'Đang ẩn bài drama/tin đồn — bấm để hiện lại toàn bộ bảng tin showbiz'
                      : 'Đang hiện cả drama/tin đồn — bấm để ẩn drama và chỉ xem tin cốt truyện & đời sống'
                  }
                  className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold ring-1 ring-inset transition-colors whitespace-nowrap ${
                    hideDrama
                      ? 'bg-emerald-500/18 text-emerald-100 ring-emerald-400/35 hover:bg-emerald-500/26'
                      : 'bg-amber-500/14 text-amber-100 ring-amber-400/30 hover:bg-amber-500/22'
                  }`}
                >
                  {hideDrama ? (
                    <EyeOff className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
                  ) : (
                    <Flame className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                  )}
                  <span>{hideDrama ? 'Đang ẩn drama' : 'Hiện drama'}</span>
                  {dramaPostCount > 0 && (
                    <span
                      className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] leading-none font-bold tabular-nums ${
                        hideDrama
                          ? 'bg-emerald-400/20 text-emerald-100'
                          : 'bg-amber-400/20 text-amber-100'
                      }`}
                    >
                      {dramaPostCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => void handleAutoFetchRealArtistAvatars()}
                  disabled={fetchingRealAvatars}
                  title="Tự động tra cứu ảnh đại diện thật siêu nhẹ (dạng URL, 0 KB bộ nhớ) từ Wikipedia & iTunes cho nghệ sĩ BXH/danh bạ"
                  className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl bg-indigo-500/18 px-3 text-xs font-semibold text-indigo-100 ring-1 ring-inset ring-indigo-400/35 transition-colors hover:bg-indigo-500/28 disabled:opacity-45 whitespace-nowrap"
                >
                  {fetchingRealAvatars ? (
                    <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-indigo-200" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-indigo-300" />
                  )}
                  <span>
                    {fetchingRealAvatars
                      ? 'Đang tìm ảnh...'
                      : 'Tự động tìm ảnh sao'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('threads')}
                  className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl bg-rose-500/18 px-3 text-xs font-semibold text-rose-100 ring-1 ring-inset ring-rose-400/35 transition-colors hover:bg-rose-500/28 whitespace-nowrap"
                >
                  <AtSign className="h-3.5 w-3.5 shrink-0 text-rose-300" />
                  <span>Threads</span>
                  {((phone.rapidLikeEvents || []).filter(
                    (ev) => !ev.processedToThreads && ev.count >= 2,
                  ).length > 0 ||
                    (phone.threadsPosts || []).length > 0) && (
                    <span className="rounded-md bg-rose-400/25 px-1.5 py-0.5 text-[10px] font-bold leading-none text-rose-50 tabular-nums">
                      {(phone.rapidLikeEvents || []).filter(
                        (ev) => !ev.processedToThreads && ev.count >= 2,
                      ).length > 0
                        ? `+${(phone.rapidLikeEvents || []).filter((ev) => !ev.processedToThreads && ev.count >= 2).length}`
                        : (phone.threadsPosts || []).length}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('beef')}
                  className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl bg-orange-500/18 px-3 text-xs font-semibold text-orange-100 ring-1 ring-inset ring-orange-400/35 transition-colors hover:bg-orange-500/28 whitespace-nowrap"
                >
                  <Flame className="h-3.5 w-3.5 shrink-0 text-orange-300" />
                  <span>Beef</span>
                  {(phone.beefs || []).filter(
                    (b) => b.status !== 'ended' && b.status !== 'truce',
                  ).length > 0 && (
                    <span className="rounded-md bg-orange-400/25 px-1.5 py-0.5 text-[10px] font-bold leading-none text-orange-50 tabular-nums">
                      ×{computeActiveBeefFameMultiplier(phone).multiplier.toFixed(2)}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('npc_finder')}
                  className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl bg-cyan-500/16 px-3 text-xs font-semibold text-cyan-100 ring-1 ring-inset ring-cyan-400/32 transition-colors hover:bg-cyan-500/26 whitespace-nowrap"
                >
                  <Search className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
                  <span>Tìm NPC</span>
                </button>
              </div>

              <span className="text-[11px] font-medium text-slate-400 tabular-nums">
                {hideDrama
                  ? `${visiblePosts.length}/${cleanPosts.length} bài tin thường`
                  : `${cleanPosts.length} bài đăng`}
              </span>
            </div>

            {/* Clickable Showbiz Artist / Celebrity Roster Strip (Syncs with ALL Charts & Story) */}
            {socialEcosystemCelebrities.length > 0 && (
              <div className="w-full max-w-full min-w-0 overflow-hidden space-y-2 rounded-2xl bg-[#131d2f]/95 p-2.5 ring-1 ring-white/[0.08]">
                <div className="flex items-center justify-between gap-2 px-0.5 text-[11px]">
                  <span className="truncate font-semibold text-slate-200">
                    Siêu sao BXH &amp; Nghệ sĩ · Vuốt ngang &amp; bấm xem trang cá nhân
                  </span>
                  <span className="shrink-0 text-[10px] text-slate-400 tabular-nums">
                    {filteredSocialCelebrities.length}/{socialEcosystemCelebrities.length}
                  </span>
                </div>
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={socialRosterSearch}
                    onChange={(e) => setSocialRosterSearch(e.target.value)}
                    placeholder="Tìm nhanh nghệ sĩ BXH, idol, rapper..."
                    aria-label="Tìm nhanh nghệ sĩ trên MXH"
                    className="min-h-[34px] w-full rounded-xl bg-[#0c1322] pr-7 pl-8 text-[11.5px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.07] focus:outline-none focus:ring-sky-400/45"
                  />
                  {socialRosterSearch && (
                    <button
                      type="button"
                      onClick={() => setSocialRosterSearch('')}
                      aria-label="Xóa tìm kiếm nghệ sĩ"
                      className="absolute top-1/2 right-1.5 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:text-white"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
                <div
                  {...superstarStripDrag}
                  className="mobile-h-tabs flex w-full min-w-0 max-w-full cursor-grab items-stretch gap-2 overflow-x-auto flex-nowrap whitespace-nowrap touch-pan-x scrollbar-none pb-1 active:cursor-grabbing select-none"
                >
                  {filteredSocialCelebrities.map((celeb) => (
                    <button
                      key={`${celeb.name}_${celeb.handle || ''}`}
                      type="button"
                      onClick={() =>
                        stableOpenArtistProfile({
                          name: celeb.name,
                          handle: celeb.handle,
                          contactId: celeb.contactId,
                          avatarData: celeb.avatarData,
                          isMc: celeb.isMc,
                          roleHint: celeb.subtitle,
                        })
                      }
                      className="flex w-[76px] shrink-0 flex-col items-center gap-1 rounded-xl bg-[#0c1322] px-1.5 py-2 text-center ring-1 ring-inset ring-white/[0.06] transition-colors hover:bg-white/[0.06] active:scale-[0.98]"
                      title={`Xem trang cá nhân ${celeb.name}`}
                    >
                      <ContactAvatar
                        name={celeb.name}
                        avatarData={celeb.avatarData}
                        size="sm"
                        lazy
                      />
                      <span className="w-full truncate text-[10.5px] font-semibold text-slate-100">
                        {celeb.name}
                      </span>
                      <span className="w-full truncate text-[9.5px] text-slate-400 tabular-nums">
                        {celeb.followers && celeb.followers > 0
                          ? formatFollowerCount(celeb.followers)
                          : celeb.subtitle || 'Showbiz'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Celebrity Dating / Rumor / Marriage Radar (Synced to Story Clock) */}
            <div className="space-y-2 rounded-2xl bg-[#131d2f]/95 p-3 ring-1 ring-white/[0.08]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setCelebRelExpanded((v) => !v)}
                  className="flex min-w-0 items-center gap-1.5 text-left"
                >
                  <Heart className="h-3.5 w-3.5 shrink-0 text-rose-400" />
                  <span className="truncate text-[11.5px] font-bold text-slate-100">
                    Đời tư &amp; Hẹn hò Sao ({celebrityRelationships.length})
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform ${
                      celebRelExpanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={handleRefreshCelebrityRelationships}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-rose-500/15 px-2 py-1 text-[10px] font-semibold text-rose-200 ring-1 ring-inset ring-rose-400/30 hover:bg-rose-500/25"
                  title="Cập nhật tin hẹn hò, tin đồn, kết hôn mới theo mốc ngày truyện"
                >
                  <RefreshCw className="h-3 w-3 shrink-0" />
                  <span>Cập nhật theo ngày truyện</span>
                </button>
              </div>

              {celebRelExpanded && (
                <>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        ['all', 'Tất cả', celebRelCounts.all],
                        ['public_dating', 'Hẹn hò', celebRelCounts.public_dating],
                        ['rumored_dating', 'Tin đồn', celebRelCounts.rumored_dating],
                        ['married_engaged', 'Kết hôn', celebRelCounts.married_engaged],
                        ['single_private', 'Độc thân', celebRelCounts.single_private],
                      ] as const
                    ).map(([key, label, count]) => {
                      const active = celebRelFilter === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setCelebRelFilter(key)}
                          className={`rounded-lg px-2 py-0.5 text-[10px] font-semibold transition-colors tabular-nums ${
                            active
                              ? 'bg-sky-500/25 text-sky-100 ring-1 ring-inset ring-sky-400/45'
                              : 'bg-white/[0.04] text-slate-400 hover:bg-white/[0.08] hover:text-slate-200'
                          }`}
                        >
                          {label} ({count})
                        </button>
                      );
                    })}
                  </div>

                  <div className="relative">
                    <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={celebRelSearch}
                      onChange={(e) => setCelebRelSearch(e.target.value)}
                      placeholder="Tìm sao (Kim Kardashian, Kylie, Kendall, Karina, Taylor...)"
                      aria-label="Tìm sao trong mục Đời tư & Hẹn hò"
                      className="min-h-[32px] w-full rounded-xl bg-[#0c1322] pr-7 pl-8 text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.07] focus:outline-none focus:ring-rose-400/45"
                    />
                    {celebRelSearch && (
                      <button
                        type="button"
                        onClick={() => setCelebRelSearch('')}
                        aria-label="Xóa tìm kiếm đời tư sao"
                        className="absolute top-1/2 right-1.5 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </div>

                  {filteredCelebrityRelationships.length === 0 ? (
                    <p className="py-2 text-center text-[11px] text-slate-400">
                      Chưa có nghệ sĩ khớp bộ lọc hiện tại. Bấm &ldquo;Cập nhật theo ngày truyện&rdquo; để quét tin mới.
                    </p>
                  ) : (
                    <div className="max-h-96 space-y-2 overflow-y-auto pr-0.5">
                      {filteredCelebrityRelationships.map((rec) => {
                        const meta = getCelebrityRelationshipStatusMeta(rec.status);
                        const artistKey = normalizeCharacterKey(rec.artistName);
                        const celebKey = getCelebRelKey(rec);
                        const matchedCeleb = socialEcosystemCelebrities.find(
                          (c) => normalizeCharacterKey(c.name) === artistKey,
                        );
                        const avatarSrc =
                          matchedCeleb?.avatarData ||
                          phone.artistAvatarUrls?.[artistKey];
                        const effectiveComments = resolveCelebRelComments(rec);
                        const isCommentsOpen = openCelebRelCommentsId === celebKey;
                        const totalReplyCount = effectiveComments.reduce(
                          (sum, cm) => sum + (cm.replies?.length || 0),
                          0,
                        );
                        const totalCommentCount =
                          effectiveComments.length + totalReplyCount;
                        const isBusyHere =
                          reloadingCelebRelId === celebKey ||
                          submittingCelebRelId === celebKey;
                        const displayCommentCount =
                          effectiveComments.length > 0
                            ? totalCommentCount
                            : 4;
                        const isEditingHere = editingCelebRelKey === celebKey;
                        const hasStoryTagOnRec =
                          rec.sourceOrigin === 'story' ||
                          /\(cập nhật từ mạch truyện\)/i.test(rec.headline || '');
                        return (
                          <div
                            key={celebKey}
                            className="space-y-1.5 rounded-xl bg-[#0c1322] p-2.5 ring-1 ring-inset ring-white/[0.06]"
                          >
                            <div className="flex items-start gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  stableOpenArtistProfile({
                                    name: rec.artistName,
                                    handle: rec.artistHandle,
                                    avatarData: avatarSrc,
                                    roleHint: rec.artistRole,
                                  })
                                }
                                className="shrink-0 rounded-full transition-opacity hover:opacity-90"
                                title={`Xem hồ sơ ${rec.artistName}`}
                              >
                                <ContactAvatar
                                  name={rec.artistName}
                                  avatarData={avatarSrc}
                                  size="sm"
                                  lazy
                                />
                              </button>
                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      stableOpenArtistProfile({
                                        name: rec.artistName,
                                        handle: rec.artistHandle,
                                        avatarData: avatarSrc,
                                        roleHint: rec.artistRole,
                                      })
                                    }
                                    className="truncate text-[11.5px] font-bold text-slate-100 hover:text-sky-300"
                                  >
                                    {rec.artistName}
                                  </button>
                                  <span
                                    className={`rounded px-1.5 py-0.5 text-[9.5px] font-bold leading-none ${meta.badgeClass}`}
                                  >
                                    {meta.shortLabel}
                                  </span>
                                  {rec.manualLocked && (
                                    <button
                                      type="button"
                                      onClick={() => handleToggleLockCelebRel(rec)}
                                      title="Đang khóa thủ công (bấm để mở khóa)"
                                      className="inline-flex items-center gap-0.5 rounded bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-bold text-amber-200 ring-1 ring-inset ring-amber-400/30 hover:bg-amber-500/30"
                                    >
                                      <Lock className="h-2.5 w-2.5 shrink-0" />
                                      <span>Đã khóa</span>
                                    </button>
                                  )}
                                  {rec.isBreakingToday && !rec.manualLocked && (
                                    <span className="rounded bg-rose-500/25 px-1.5 py-0.5 text-[9px] font-bold text-rose-100">
                                      Mới hôm nay
                                    </span>
                                  )}
                                </div>
                                {rec.partnerName && (
                                  <div className="text-[10.5px] text-slate-300">
                                    Cùng:{' '}
                                    <span className="font-semibold text-white">
                                      {rec.partnerName}
                                    </span>
                                    {rec.partnerRole ? ` (${rec.partnerRole})` : ''}
                                  </div>
                                )}
                                <p className="text-[11px] font-medium leading-snug text-slate-200">
                                  {rec.headline}
                                </p>
                                <p className="line-clamp-2 text-[10.5px] leading-snug text-slate-400">
                                  {rec.detail}
                                </p>
                              </div>
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.05] pt-1.5">
                              <span className="text-[10px] text-slate-500">
                                {rec.sourceOrigin === 'manual'
                                  ? 'Thủ công'
                                  : rec.sourceOrigin === 'story'
                                    ? 'Cốt truyện'
                                    : rec.sourceOrigin === 'chart_ecosystem'
                                      ? 'BXH Showbiz'
                                      : 'MXH Showbiz'}{' '}
                                · {rec.storyDateLabel || 'Mốc hiện tại'}
                              </span>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleOpenEditCelebRel(rec, celebKey)
                                  }
                                  title="Sửa trạng thái, tên người yêu hoặc khóa chống ghi đè"
                                  className={`inline-flex min-h-[28px] items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-semibold transition-colors ${
                                    isEditingHere
                                      ? 'bg-amber-500/25 text-amber-100 ring-1 ring-inset ring-amber-400/40'
                                      : 'bg-white/[0.05] text-slate-200 hover:bg-white/[0.1]'
                                  }`}
                                >
                                  <Pencil className="h-2.5 w-2.5 shrink-0" />
                                  <span>Sửa</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleToggleCelebRelComments(rec)}
                                  className={`inline-flex min-h-[28px] items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-semibold transition-colors ${
                                    isCommentsOpen
                                      ? 'bg-rose-500/22 text-rose-100 ring-1 ring-inset ring-rose-400/35'
                                      : 'bg-white/[0.05] text-slate-200 hover:bg-white/[0.1]'
                                  }`}
                                >
                                  <MessageSquare className="h-2.5 w-2.5 shrink-0" />
                                  <span>
                                    Bình luận ({displayCommentCount})
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handlePublishCelebrityRelationshipToFeed(rec.id)
                                  }
                                  className="inline-flex min-h-[28px] items-center gap-1 rounded-lg bg-white/[0.05] px-2 py-1 text-[10px] font-semibold text-slate-200 hover:bg-white/[0.1]"
                                >
                                  <Share2 className="h-2.5 w-2.5 shrink-0" />
                                  <span>Đăng MXH</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onBridgeToStory(
                                      buildCelebrityRelationshipStoryPrompt(
                                        rec,
                                        mcProfile.name,
                                      ),
                                      { autoSend: true },
                                    )
                                  }
                                  className="inline-flex min-h-[28px] items-center gap-1 rounded-lg bg-sky-500/15 px-2 py-1 text-[10px] font-semibold text-sky-200 ring-1 ring-inset ring-sky-400/25 hover:bg-sky-500/25"
                                >
                                  <ArrowUpRight className="h-2.5 w-2.5 shrink-0" />
                                  <span>Vào truyện</span>
                                </button>
                              </div>
                            </div>

                            {isEditingHere && (
                              <div className="space-y-2 rounded-xl border border-amber-400/25 bg-[#080e1a] p-2.5">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[10.5px] font-bold text-amber-200">
                                    Sửa trạng thái · {rec.artistName}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => setEditingCelebRelKey(null)}
                                    aria-label="Đóng chỉnh sửa trạng thái"
                                    className="flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-white/[0.06] hover:text-white"
                                  >
                                    <X className="h-3 w-3" />
                                  </button>
                                </div>

                                <div className="grid grid-cols-2 gap-1.5">
                                  {(
                                    [
                                      ['single_private', 'Độc thân / Giữ kín'],
                                      ['rumored_dating', 'Tin đồn / Lộ hint'],
                                      ['public_dating', 'Hẹn hò công khai'],
                                      ['married_engaged', 'Kết hôn / Đính hôn'],
                                    ] as const
                                  ).map(([stKey, stLabel]) => {
                                    const active = celebRelEditStatus === stKey;
                                    return (
                                      <button
                                        key={stKey}
                                        type="button"
                                        onClick={() => {
                                          setCelebRelEditStatus(stKey);
                                          if (stKey === 'single_private') {
                                            setCelebRelEditPartner('');
                                          }
                                          if (
                                            stKey !== rec.status &&
                                            celebRelEditHeadline.trim() ===
                                              (rec.headline || '').trim()
                                          ) {
                                            setCelebRelEditHeadline('');
                                          }
                                        }}
                                        className={`min-h-[30px] rounded-lg px-2 py-1 text-left text-[10px] font-semibold transition-colors ${
                                          active
                                            ? 'bg-sky-500/25 text-sky-100 ring-1 ring-inset ring-sky-400/50'
                                            : 'bg-white/[0.04] text-slate-300 ring-1 ring-inset ring-white/[0.07] hover:bg-white/[0.08]'
                                        }`}
                                      >
                                        {stLabel}
                                      </button>
                                    );
                                  })}
                                </div>

                                {celebRelEditStatus !== 'single_private' && (
                                  <div className="relative">
                                    <input
                                      type="text"
                                      value={celebRelEditPartner}
                                      onChange={(e) =>
                                        setCelebRelEditPartner(e.target.value)
                                      }
                                      placeholder="Tên người yêu / bạn đời (có thể để trống)..."
                                      aria-label="Tên người yêu hoặc bạn đời"
                                      className="min-h-[32px] w-full rounded-lg bg-[#111a2d] pr-7 pl-2.5 text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none focus:ring-sky-400/50"
                                    />
                                    {celebRelEditPartner && (
                                      <button
                                        type="button"
                                        onClick={() => setCelebRelEditPartner('')}
                                        aria-label="Xóa tên người yêu"
                                        className="absolute top-1/2 right-1.5 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded text-slate-400 hover:text-white"
                                      >
                                        <X className="h-3 w-3" />
                                      </button>
                                    )}
                                  </div>
                                )}

                                <div className="space-y-1">
                                  <input
                                    type="text"
                                    value={celebRelEditHeadline}
                                    onChange={(e) =>
                                      setCelebRelEditHeadline(e.target.value)
                                    }
                                    placeholder="Ghi chú / tiêu đề tùy chọn (để trống sẽ tự tạo sạch)..."
                                    aria-label="Ghi chú hoặc tiêu đề trạng thái"
                                    className="min-h-[32px] w-full rounded-lg bg-[#111a2d] px-2.5 text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none focus:ring-sky-400/50"
                                  />
                                  {hasStoryTagOnRec && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setCelebRelEditHeadline('');
                                        setCelebRelEditClearStoryTag(true);
                                      }}
                                      className="inline-flex min-h-[26px] items-center gap-1 rounded-md bg-rose-500/15 px-2 py-0.5 text-[10px] font-semibold text-rose-200 ring-1 ring-inset ring-rose-400/30 hover:bg-rose-500/25"
                                    >
                                      <X className="h-2.5 w-2.5 shrink-0" />
                                      <span>
                                        Xóa ghi chú &ldquo;cập nhật từ mạch truyện&rdquo;
                                      </span>
                                    </button>
                                  )}
                                </div>

                                <button
                                  type="button"
                                  onClick={() =>
                                    setCelebRelEditLocked((v) => !v)
                                  }
                                  className={`flex min-h-[30px] w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1 text-[10.5px] font-semibold transition-colors ${
                                    celebRelEditLocked
                                      ? 'bg-amber-500/15 text-amber-100 ring-1 ring-inset ring-amber-400/35'
                                      : 'bg-white/[0.04] text-slate-300 ring-1 ring-inset ring-white/[0.08]'
                                  }`}
                                >
                                  <span className="inline-flex items-center gap-1.5">
                                    {celebRelEditLocked ? (
                                      <Lock className="h-3 w-3 shrink-0 text-amber-300" />
                                    ) : (
                                      <Unlock className="h-3 w-3 shrink-0 text-slate-400" />
                                    )}
                                    <span>
                                      Khóa trạng thái (chặn tự ghi đè khi qua lượt)
                                    </span>
                                  </span>
                                  <span className="text-[9.5px] uppercase">
                                    {celebRelEditLocked ? 'BẬT' : 'TẮT'}
                                  </span>
                                </button>

                                <div className="flex flex-wrap items-center justify-between gap-1.5 pt-0.5">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleRestoreDefaultCelebRel(rec)
                                    }
                                    className="inline-flex min-h-[30px] items-center gap-1 rounded-lg bg-white/[0.06] px-2.5 py-1 text-[10px] font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.1] hover:bg-white/[0.12]"
                                  >
                                    <RotateCcw className="h-3 w-3 shrink-0" />
                                    <span>Khôi phục mặc định</span>
                                  </button>
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => setEditingCelebRelKey(null)}
                                      className="min-h-[30px] rounded-lg bg-white/[0.05] px-2.5 py-1 text-[10px] font-semibold text-slate-300 hover:bg-white/[0.1]"
                                    >
                                      Hủy
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleSaveEditCelebRel(rec)}
                                      className="inline-flex min-h-[30px] items-center gap-1 rounded-lg bg-emerald-500/25 px-3 py-1 text-[10.5px] font-bold text-emerald-100 ring-1 ring-inset ring-emerald-400/40 hover:bg-emerald-500/35"
                                    >
                                      <Check className="h-3 w-3 shrink-0" />
                                      <span>
                                        {celebRelEditLocked
                                          ? 'Lưu & Khóa'
                                          : 'Lưu trạng thái'}
                                      </span>
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}

                            {isCommentsOpen && (
                              <div className="space-y-2 rounded-xl border border-white/[0.07] bg-[#080e1a] p-2">
                                <div className="flex items-center justify-between gap-2 text-[10.5px]">
                                  <span className="font-bold text-slate-200">
                                    Bình luận MXH ({totalCommentCount})
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => void handleReloadCelebRelComments(rec)}
                                    disabled={isBusyHere}
                                    title="Làm mới bình luận tin đời tư sao (giữ nguyên bình luận của bạn)"
                                    className="inline-flex min-h-[28px] shrink-0 items-center gap-1 rounded-lg bg-white/[0.06] px-2 text-[10px] font-semibold text-slate-100 ring-1 ring-inset ring-white/[0.1] hover:bg-white/[0.12] disabled:opacity-50"
                                  >
                                    {reloadingCelebRelId === celebKey ? (
                                      <Loader2 className="h-3 w-3 animate-spin text-rose-300" />
                                    ) : (
                                      <RefreshCw className="h-3 w-3 text-rose-300" />
                                    )}
                                    <span>Reload BL</span>
                                  </button>
                                </div>

                                <div className="flex items-center gap-1.5">
                                  <input
                                    type="text"
                                    value={celebRelCommentDrafts[celebKey] || ''}
                                    disabled={isBusyHere}
                                    onChange={(e) =>
                                      setCelebRelCommentDrafts((prev) => ({
                                        ...prev,
                                        [celebKey]: e.target.value,
                                      }))
                                    }
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') {
                                        e.preventDefault();
                                        void handleAddCelebRelComment(rec);
                                      }
                                    }}
                                    placeholder={`Bình luận tin của ${rec.artistName}...`}
                                    className="min-h-[32px] min-w-0 flex-1 rounded-lg bg-[#111a2d] px-2.5 text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none focus:ring-rose-400/50 disabled:opacity-60"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => void handleAddCelebRelComment(rec)}
                                    disabled={
                                      isBusyHere ||
                                      !(celebRelCommentDrafts[celebKey] || '').trim()
                                    }
                                    className="inline-flex h-[32px] shrink-0 items-center justify-center rounded-lg bg-rose-500/22 px-2.5 text-[11px] font-semibold text-rose-100 ring-1 ring-inset ring-rose-400/35 hover:bg-rose-500/32 disabled:opacity-45"
                                    aria-label="Gửi bình luận tin đời tư sao"
                                  >
                                    {submittingCelebRelId === celebKey ? (
                                      <Loader2 className="h-3 w-3 animate-spin text-rose-200" />
                                    ) : (
                                      <Send className="h-3 w-3" />
                                    )}
                                  </button>
                                </div>

                                {isBusyHere && (
                                  <div className="flex items-center gap-1.5 rounded-lg bg-sky-500/10 px-2 py-1 text-[10px] text-sky-200">
                                    <Loader2 className="h-3 w-3 shrink-0 animate-spin text-sky-300" />
                                    <span>
                                      Đang tải phản hồi trực tiếp từ NPC &amp; cộng đồng mạng...
                                    </span>
                                  </div>
                                )}

                                <div className="space-y-1.5">
                                  {effectiveComments.map((cm) => (
                                    <div
                                      key={cm.id}
                                      className={`rounded-lg px-2 py-1.5 text-[11px] ${
                                        cm.isMc
                                          ? 'bg-sky-500/12 ring-1 ring-inset ring-sky-400/25'
                                          : 'bg-white/[0.03]'
                                      }`}
                                    >
                                      <div className="flex flex-wrap items-center justify-between gap-1">
                                        <div className="flex flex-wrap items-center gap-x-1.5">
                                          <span
                                            className={`font-bold ${
                                              cm.isMc
                                                ? 'text-sky-200'
                                                : 'text-slate-100'
                                            }`}
                                          >
                                            {cm.authorName}
                                          </span>
                                          <span className="text-[10px] text-slate-500">
                                            {cm.authorHandle}
                                          </span>
                                          {cm.badgeLabel && (
                                            <span
                                              className={`rounded px-1 py-0.5 text-[9px] font-semibold ${
                                                cm.isMc
                                                  ? 'bg-sky-500/20 text-sky-200'
                                                  : 'bg-white/[0.06] text-slate-300'
                                              }`}
                                            >
                                              {cm.badgeLabel}
                                            </span>
                                          )}
                                        </div>
                                        <span className="text-[9.5px] text-slate-500 tabular-nums">
                                          ♥ {formatCompactMediaCount(cm.likes)}
                                        </span>
                                      </div>
                                      <p className="mt-0.5 leading-snug text-slate-200">
                                        {cm.text}
                                      </p>
                                      {cm.replies && cm.replies.length > 0 && (
                                        <div className="mt-1.5 space-y-1 border-l-2 border-sky-400/45 pl-2">
                                          {cm.replies.map((rep) => (
                                            <div
                                              key={rep.id}
                                              className={`rounded-md px-2 py-1 text-[10.5px] ${
                                                rep.isArtistOwner || rep.tone === 'npc'
                                                  ? 'bg-rose-500/10 ring-1 ring-inset ring-rose-400/25'
                                                  : 'bg-white/[0.04]'
                                              }`}
                                            >
                                              <div className="flex flex-wrap items-center justify-between gap-1">
                                                <div className="flex flex-wrap items-center gap-x-1.5">
                                                  <span
                                                    className={`font-bold ${
                                                      rep.isArtistOwner || rep.tone === 'npc'
                                                        ? 'text-rose-200'
                                                        : 'text-slate-100'
                                                    }`}
                                                  >
                                                    {rep.authorName}
                                                  </span>
                                                  <span className="text-[9.5px] text-slate-400">
                                                    {rep.authorHandle}
                                                  </span>
                                                  {rep.badgeLabel && (
                                                    <span
                                                      className={`rounded px-1 py-0.5 text-[8.5px] font-semibold ${
                                                        rep.isArtistOwner || rep.tone === 'npc'
                                                          ? 'bg-rose-500/22 text-rose-200'
                                                          : 'bg-white/[0.07] text-slate-300'
                                                      }`}
                                                    >
                                                      {rep.badgeLabel}
                                                    </span>
                                                  )}
                                                  <span className="text-[9px] font-semibold text-sky-300/95">
                                                    ↳ Trả lời {cm.authorHandle || cm.authorName}
                                                  </span>
                                                </div>
                                                <span className="text-[9px] text-slate-500 tabular-nums">
                                                  ♥ {formatCompactMediaCount(rep.likes)}
                                                </span>
                                              </div>
                                              <p className="mt-0.5 leading-snug text-slate-200">
                                                {rep.text}
                                              </p>
                                            </div>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* MC Post Composer with Photo ("Đăng bài sống ảo") */}
            <div className="space-y-2.5 rounded-2xl bg-[#131d2f]/95 p-3.5 ring-1 ring-white/[0.08]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <div className="relative shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        stableOpenArtistProfile({
                          name: mcProfile.name,
                          handle: mcProfile.handle,
                          avatarData: mcProfile.avatarData,
                          isMc: true,
                        })
                      }
                      className="block rounded-full transition-opacity hover:opacity-90"
                      title="Xem trang cá nhân của bạn"
                    >
                      <ContactAvatar
                        name={mcProfile.name}
                        avatarData={mcProfile.avatarData}
                        size="sm"
                        lazy={false}
                      />
                    </button>
                    <input
                      ref={mcAvatarInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void handleUploadMcAvatarFile(f);
                      }}
                    />
                    <button
                      type="button"
                      disabled={uploadingMcAvatar}
                      onClick={() => mcAvatarInputRef.current?.click()}
                      title="Đổi ảnh đại diện Main (tự nén 128×128 siêu nhẹ)"
                      aria-label="Đổi ảnh đại diện Main"
                      className="absolute -right-1 -bottom-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-sky-500 text-slate-950 ring-2 ring-[#131d2f] hover:bg-sky-400 disabled:opacity-50"
                    >
                      {uploadingMcAvatar ? (
                        <Loader2 className="h-2.5 w-2.5 animate-spin" />
                      ) : (
                        <Camera className="h-2.5 w-2.5" />
                      )}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      stableOpenArtistProfile({
                        name: mcProfile.name,
                        handle: mcProfile.handle,
                        avatarData: mcProfile.avatarData,
                        isMc: true,
                      })
                    }
                    className="min-w-0 text-left text-xs transition-opacity hover:opacity-90"
                    title="Xem trang cá nhân của bạn"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-bold text-slate-100">
                        {mcProfile.name}
                      </span>
                      <span className="truncate text-slate-400">
                        {mcProfile.handle}
                      </span>
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[10px] font-semibold tabular-nums">
                      <span className="text-fuchsia-300">
                        {formatCompactMediaCount(creatorStats.instaFollowers)} follow Insta
                      </span>
                      <span className="text-slate-600">·</span>
                      <span className="text-rose-300">
                        {formatCompactMediaCount(creatorStats.youtubeSubscribers)} sub YouTube
                      </span>
                    </div>
                  </button>
                </div>
                <span className="shrink-0 text-[11px] font-medium text-slate-400">
                  Đăng bài sống ảo
                </span>
              </div>

              <textarea
                ref={postComposerRef}
                rows={3}
                value={postDraft}
                onChange={(e) => setPostDraft(e.target.value)}
                onPaste={(e) => {
                  const pastedFile = extractImageFileFromDataTransfer(
                    e.clipboardData,
                  );
                  if (pastedFile) {
                    e.preventDefault();
                    void handleComposerImageFile(pastedFile);
                  }
                }}
                placeholder="Đăng status hoặc dán/chọn ảnh sống ảo để fan, báo giải trí, nhãn hàng & NPC quen biết vào tương tác..."
                className="w-full resize-none rounded-xl bg-[#0d1524] p-3 text-xs leading-relaxed text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.09] focus:outline-none focus:ring-sky-400/50"
              />

              {/* Attached Composer Photo Preview */}
              {postImageDraft && (
                <div className="space-y-2 rounded-xl bg-[#0d1524] p-2.5 ring-1 ring-white/[0.08]">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-300">
                    <span className="min-w-0 truncate font-semibold text-sky-200">
                      Ảnh đính kèm bài viết{' '}
                      {postImageMeta ? `(${postImageMeta})` : ''}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setPostImageDraft('');
                        setPostImageMeta('');
                        setPostImageCaptionDraft('');
                        setPostImgObjectType('');
                        setPostImgColors('');
                        setPostImgStyle('');
                        setPostImgDetails('');
                      }}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white/[0.06] px-2 py-1 text-[11px] text-slate-300 hover:bg-rose-500/20 hover:text-rose-200 whitespace-nowrap"
                    >
                      <X className="h-3 w-3 shrink-0" />
                      <span>Gỡ ảnh</span>
                    </button>
                  </div>
                  <ResolvedPostImage
                    src={postImageDraft}
                    keyHint="composer_preview"
                    alt="Ảnh bài viết mới"
                    lazy={false}
                    className="max-h-56 w-full object-cover object-[50%_20%]"
                    onClick={(url) => setLightboxImageUrl(url)}
                  />
                  <input
                    type="text"
                    value={postImageCaptionDraft}
                    onChange={(e) => setPostImageCaptionDraft(e.target.value)}
                    placeholder="Mô tả tổng quan ảnh (giúp NPC, fan & truyện nhận diện chuẩn vật thể/bối cảnh)"
                    className="min-h-[34px] w-full rounded-lg bg-[#141e30] px-2.5 text-[11px] text-slate-200 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.07] focus:outline-none focus:ring-sky-400/40"
                  />
                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    <input
                      type="text"
                      value={postImgObjectType}
                      onChange={(e) => setPostImgObjectType(e.target.value)}
                      placeholder="Loại vật thể/chủ đề (VD: Giày Sneaker, Hoodie, Phòng thu)"
                      className="min-h-[32px] w-full rounded-lg bg-[#141e30] px-2.5 text-[11px] text-slate-200 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.07] focus:outline-none focus:ring-sky-400/40"
                    />
                    <input
                      type="text"
                      value={postImgColors}
                      onChange={(e) => setPostImgColors(e.target.value)}
                      placeholder="Màu sắc chủ đạo (VD: Trắng kem phối đỏ đô, đen nhám)"
                      className="min-h-[32px] w-full rounded-lg bg-[#141e30] px-2.5 text-[11px] text-slate-200 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.07] focus:outline-none focus:ring-sky-400/40"
                    />
                    <input
                      type="text"
                      value={postImgStyle}
                      onChange={(e) => setPostImgStyle(e.target.value)}
                      placeholder="Kiểu dáng / Chất liệu (VD: Da lộn chunky, cotton 420gsm)"
                      className="min-h-[32px] w-full rounded-lg bg-[#141e30] px-2.5 text-[11px] text-slate-200 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.07] focus:outline-none focus:ring-sky-400/40"
                    />
                    <input
                      type="text"
                      value={postImgDetails}
                      onChange={(e) => setPostImgDetails(e.target.value)}
                      placeholder="Chi tiết nổi bật (VD: Logo thêu gót, dây bản to, tag bạc)"
                      className="min-h-[32px] w-full rounded-lg bg-[#141e30] px-2.5 text-[11px] text-slate-200 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.07] focus:outline-none focus:ring-sky-400/40"
                    />
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => composerFileInputRef.current?.click()}
                    disabled={uploadingImageScope === 'composer'}
                    className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl bg-white/[0.06] px-3 text-xs font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.09] hover:bg-white/[0.11] disabled:opacity-50 whitespace-nowrap"
                  >
                    {uploadingImageScope === 'composer' ? (
                      <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-sky-300" />
                    ) : (
                      <ImagePlus className="h-3.5 w-3.5 shrink-0 text-sky-300" />
                    )}
                    <span>{postImageDraft ? 'Đổi ảnh' : 'Thêm ảnh'}</span>
                  </button>
                  <input
                    type="text"
                    value={postLocation}
                    onChange={(e) => setPostLocation(e.target.value)}
                    placeholder="Địa điểm (tùy chọn)"
                    className="min-h-[40px] min-w-[110px] flex-1 rounded-xl bg-[#0d1524] px-2.5 text-xs text-slate-200 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={postHashtags}
                    onChange={(e) => setPostHashtags(e.target.value)}
                    placeholder="#hashtag (tùy chọn)"
                    className="min-h-[40px] min-w-[110px] flex-1 rounded-xl bg-[#0d1524] px-2.5 text-xs text-slate-200 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => void handlePublishMcPost()}
                  disabled={(!postDraft.trim() && !postImageDraft) || socialBusy}
                  className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl bg-sky-500/24 px-4 text-xs font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/35 hover:bg-sky-500/32 disabled:opacity-45 whitespace-nowrap"
                >
                  <Send className="h-3.5 w-3.5 shrink-0" />
                  <span>Đăng bài</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Pane: Feed Stream (single DOM instance — zero image duplication) */}
          <div className="min-w-0 space-y-3 lg:col-span-7">
            {hideDrama && hiddenDramaCount > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-emerald-500/[0.08] px-3.5 py-2.5 text-xs text-emerald-100 ring-1 ring-inset ring-emerald-400/25">
                <div className="flex min-w-0 items-center gap-2">
                  <EyeOff className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
                  <span className="leading-snug">
                    Đang ẩn{' '}
                    <strong className="font-semibold tabular-nums">
                      {hiddenDramaCount}
                    </strong>{' '}
                    bài drama/tin đồn showbiz để giữ bảng tin nhẹ nhàng.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleToggleHideDrama}
                  className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-lg bg-emerald-500/18 px-2.5 text-[11px] font-semibold text-emerald-100 ring-1 ring-inset ring-emerald-400/35 hover:bg-emerald-500/28 whitespace-nowrap"
                >
                  <Eye className="h-3 w-3 shrink-0" />
                  <span>Hiện drama</span>
                </button>
              </div>
            )}

            {visiblePosts.length === 0 ? (
              <div className="rounded-2xl bg-[#131d2f]/80 p-6 text-center ring-1 ring-white/[0.07]">
                <p className="text-xs font-semibold text-slate-200">
                  {phone.posts.length === 0
                    ? 'Bảng tin MXH của save này đang trống'
                    : 'Không còn bài tin thường nào (toàn bộ bài hiện có thuộc nhóm drama)'}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                  {phone.posts.length === 0
                    ? hideDrama
                      ? `Bấm “Tải bảng tin MXH” để cập nhật tin cốt truyện, lịch trình & đời sống (không drama) — hoặc tự đăng bài sống ảo kèm ảnh của ${mcProfile.name}.`
                      : `Bấm “Tải bảng tin MXH” để hóng tin giải trí, drama giới thượng lưu, lịch comeback từ idol, báo chí, paparazzi và NPC — hoặc tự đăng bài sống ảo kèm ảnh của ${mcProfile.name}.`
                    : 'Bấm “Tải bảng tin MXH” để tạo thêm tin cốt truyện & đời sống, hoặc bấm “Hiện drama” để xem lại các bài đã ẩn.'}
                </p>
              </div>
            ) : (
              <div
                className="space-y-3"
                aria-label="Bảng tin MXH Showbiz"
              >
                {visiblePosts.map((post) => (
                  <React.Fragment key={getPostKey(post)}>
                    {renderSocialPost(post)}
                  </React.Fragment>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3B: THREADS (FAN BUZZ & RAPID-LIKE RUMOR STREAM) */}
      {activeTab === 'threads' && (
        <ShowbizThreadsView
          state={state}
          phone={phone}
          onUpdatePhone={onUpdatePhone}
          onBridgeToStory={onBridgeToStory}
          onShowBanner={onShowBanner}
        />
      )}

      {/* TAB 3B+: BEEF & FAME ACCELERATOR */}
      {activeTab === 'beef' && (
        <ShowbizBeefApp
          state={state}
          phone={phone}
          onUpdatePhone={onUpdatePhone}
          onBridgeToStory={onBridgeToStory}
          onOpenThreads={() => setActiveTab('threads')}
          onShowBanner={onShowBanner}
        />
      )}

      {/* TAB 3C: LARGE-SCALE NPC DIRECTORY FINDER */}
      {activeTab === 'npc_finder' && (
        <ShowbizNpcFinderView
          state={state}
          phone={phone}
          onUpdatePhone={onUpdatePhone}
          onOpenDmWithContact={(contactId) => {
            setSelectedContactId(contactId);
            setMobileDmThreadOpen(true);
            setActiveTab('dm');
          }}
          onOpenArtistProfile={(target) => {
            setActiveTab('social');
            stableOpenArtistProfile(target);
          }}
          onBridgeToStory={onBridgeToStory}
          onShowBanner={onShowBanner}
        />
      )}

      {/* TAB 4: VIDEO & TRENDING + UPLOAD MUSIC */}
      {activeTab === 'video_music' && (
        <ShowbizVideoMusicApp
          state={state}
          phone={phone}
          onUpdatePhone={onUpdatePhone}
          onBridgeToStory={onBridgeToStory}
          onShowBanner={onShowBanner}
          onShareToDm={handleOpenShareToDm}
        />
      )}

      {/* TAB 4B: SPOTIFY (REAL-WORLD TOP 100 GLOBAL / REGIONAL / VIRAL 50 / GENRE + CATALOG) */}
      {activeTab === 'spotify' && (
        <ShowbizSpotifyApp
          state={state}
          phone={phone}
          onUpdatePhone={onUpdatePhone}
          onBridgeToStory={onBridgeToStory}
          onOpenDistributor={() => setActiveTab('distributor')}
          onShowBanner={onShowBanner}
        />
      )}

      {/* TAB 4C: MULTI-PLATFORM MUSIC DISTRIBUTOR ("PHÂN PHỐI NHẠC") */}
      {activeTab === 'distributor' && (
        <ShowbizDistributorApp
          state={state}
          phone={phone}
          onUpdatePhone={onUpdatePhone}
          onBridgeToStory={onBridgeToStory}
          onOpenSpotify={() => setActiveTab('spotify')}
          preselectedWavId={preselectedDistributorWavId}
          onClearPreselectedWav={() => setPreselectedDistributorWavId(null)}
          onShowBanner={onShowBanner}
        />
      )}

      {/* TAB 5: SHOWBIZ NEWS (DRAMA & ARTIST INTERVIEWS) */}
      {activeTab === 'news' && (
        <ShowbizNewsApp
          state={state}
          phone={phone}
          onUpdatePhone={onUpdatePhone}
          onBridgeToStory={onBridgeToStory}
          onShowBanner={onShowBanner}
          onOpenSocialTab={() => setActiveTab('social')}
          onShareToDm={handleOpenShareToDm}
        />
      )}

      {/* TAB 6: CHARTS & MARKET (BILLBOARD / REGIONAL TOP 100 / STOCKS / CRYPTO) */}
      {activeTab === 'charts_market' && (
        <ShowbizChartsMarketApp
          state={state}
          phone={phone}
          economy={economy}
          requestedSubTab={requestedMarketSubTab}
          onClearRequestedSubTab={handleClearRequestedMarketSubTab}
          onOpenContracts={() => setActiveTab('contracts')}
          onOpenArtistProfile={(target) => {
            setActiveTab('social');
            stableOpenArtistProfile(target);
          }}
          onUpdateEconomy={handleUpdateEconomy}
          onUpdatePhone={onUpdatePhone}
          onBridgeToStory={onBridgeToStory}
          onShowBanner={onShowBanner}
        />
      )}

      {/* TAB 7: CONTRACTS (BRANDS / FASHION HOUSES / ARTIST COLLABS VIA MANAGER + MAJOR EVENTS) */}
      {activeTab === 'contracts' && (
        <ShowbizContractsApp
          state={state}
          phone={phone}
          economy={economy}
          onUpdateEconomy={handleUpdateEconomy}
          onUpdatePhone={onUpdatePhone}
          onAdvanceStoryClock={onAdvanceStoryClock}
          onBridgeToStory={onBridgeToStory}
          onOpenStocks={handleOpenStocks}
          onShowBanner={onShowBanner}
        />
      )}

      {/* TAB 8: BANK & BUSINESS VENTURES */}
      {activeTab === 'bank_biz' && (
        <ShowbizBankBusinessApp
          state={state}
          phone={phone}
          economy={economy}
          onOpenContracts={() => setActiveTab('contracts')}
          onOpenStocks={handleOpenStocks}
          onOpenFlagshipShop={handleOpenFlagshipShop}
          onOpenDistributorWithWav={(wavId) => {
            setPreselectedDistributorWavId(wavId);
            setActiveTab('distributor');
          }}
          onOpenLightbox={stableOpenLightbox}
          onUpdateEconomy={handleUpdateEconomy}
          onAdvanceStoryClock={
            onAdvanceStoryClock
              ? (mins) => {
                  onAdvanceStoryClock(
                    mins,
                    'Thu âm / Mix / Master tại Phòng thu Studio',
                  );
                }
              : undefined
          }
          onBridgeToStory={onBridgeToStory}
          onPublishShowcasePost={handlePublishShowcasePost}
          onShowBanner={onShowBanner}
        />
      )}

      {/* TAB 8B: CỬA HÀNG FLAGSHIP (WAVYS LAB STOREFRONT, CHI NHÁNH TOÀN CẦU, TỦ ĐỒ & 36+ NHÀ MỐT) */}
      {activeTab === 'flagship_shop' && (
        <ShowbizWardrobeAndShopView
          state={state}
          phone={phone}
          economy={economy}
          mcName={mcProfile.name || 'Wavy'}
          accountMode={
            flagshipAccountMode === 'company' && economy.companyFounded
              ? 'company'
              : flagshipAccountMode === 'personal'
                ? 'personal'
                : economy.companyFounded && economy.companyBalanceUsd > economy.personalBalanceUsd
                  ? 'company'
                  : 'personal'
          }
          onChangeAccountMode={setFlagshipAccountMode}
          initialSection="shop"
          autoOpenOwnFlagship
          initialSelectedHouseId={requestedFlagshipHouseId}
          onClearInitialHouseId={() => setRequestedFlagshipHouseId(null)}
          onOpenVenturesStudio={() => setActiveTab('bank_biz')}
          onUpdateEconomy={handleUpdateEconomy}
          onOpenLightbox={stableOpenLightbox}
          onBridgeToStory={onBridgeToStory}
          onPublishShowcasePost={handlePublishShowcasePost}
          onShowBanner={onShowBanner}
        />
      )}

      {/* TAB 9: X (TWITTER) */}
      {activeTab === 'x_social' && (
        <ShowbizXApp
          state={state}
          phone={phone}
          onUpdatePhone={onUpdatePhone}
          onBridgeToStory={onBridgeToStory}
          onShowBanner={onShowBanner}
        />
      )}

      {/* TAB 10: REDDIT COMMUNITIES */}
      {activeTab === 'reddit' && (
        <ShowbizRedditApp
          state={state}
          phone={phone}
          onUpdatePhone={onUpdatePhone}
          onBridgeToStory={onBridgeToStory}
          onShowBanner={onShowBanner}
        />
      )}

      {/* TAB 11: PHONE SETTINGS & DAILY UPDATE CHECKER */}
      {activeTab === 'settings' && (
        <ShowbizSettingsApp
          state={state}
          phone={phone}
          onUpdatePhone={onUpdatePhone}
          onJumpToTab={(tabTarget) => {
            const tabMap: Record<string, PhoneTab> = {
              feed: 'social',
              social: 'social',
              charts: 'charts_market',
              charts_market: 'charts_market',
              threads: 'threads',
              media: 'video_music',
              video_music: 'video_music',
              distro: 'distributor',
              distributor: 'distributor',
              x_social: 'x_social',
              reddit: 'reddit',
              news: 'news',
              bank: 'bank_biz',
              bank_biz: 'bank_biz',
              flagship: 'flagship_shop',
              flagship_shop: 'flagship_shop',
            };
            setActiveTab(tabMap[tabTarget] || 'home');
          }}
          onOpenAiConfig={() => setSettingsOpen(true)}
          onShowBanner={onShowBanner}
        />
      )}
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox for Zooming Showbiz Post Photos (kept outside overflow-hidden screen bezel) */}
      {lightboxImageUrl && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm"
          onClick={() => setLightboxImageUrl(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxImageUrl(null)}
            className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            aria-label="Đóng xem ảnh"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={lightboxImageUrl}
            alt="Ảnh phóng to"
            referrerPolicy="no-referrer"
            className="max-h-[88vh] max-w-[94vw] rounded-2xl object-contain shadow-2xl ring-1 ring-white/15"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {/* Share to DM Contact Picker Modal */}
      {dmSharePayload && (
        <div
          className="fixed inset-0 z-[125] flex items-center justify-center bg-slate-950/85 p-3.5 backdrop-blur-sm"
          onClick={() => setDmSharePayload(null)}
        >
          <div
            className="w-full max-w-md space-y-3 rounded-2xl border border-white/[0.12] bg-[#0f172a] p-3.5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-100">
                <MessageCircle className="h-4 w-4 text-sky-400" />
                <span>Gửi chia sẻ qua DM</span>
              </div>
              <button
                type="button"
                onClick={() => setDmSharePayload(null)}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-white/[0.08] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-xl bg-[#090f1d] px-3 py-2 ring-1 ring-inset ring-white/[0.08]">
              <div className="truncate text-xs font-bold text-sky-200">
                {dmSharePayload.title}
              </div>
              {dmSharePayload.summary && (
                <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-400">
                  {dmSharePayload.summary}
                </p>
              )}
            </div>

            <input
              type="text"
              value={dmShareNote}
              onChange={(e) => setDmShareNote(e.target.value)}
              placeholder="Thêm lời nhắn đính kèm (tùy chọn)..."
              className="min-h-[36px] w-full rounded-xl bg-[#090f1d] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-sky-400/50"
            />

            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={dmShareSearch}
                onChange={(e) => setDmShareSearch(e.target.value)}
                placeholder="Tìm người nhận trong danh bạ Showbiz..."
                className="min-h-[36px] w-full rounded-xl bg-[#090f1d] pr-3 pl-8 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-sky-400/50"
              />
            </div>

            <div className="max-h-60 space-y-1.5 overflow-y-auto pr-0.5">
              {cleanContacts
                .filter((c) => {
                  const q = dmShareSearch.trim();
                  if (!q) return true;
                  return matchesQuery(`${c.name} ${c.handle || ''} ${c.role || ''}`, q);
                })
                .slice(0, 30)
                .map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleConfirmShareToDm(c)}
                    className="flex w-full items-center justify-between gap-2.5 rounded-xl bg-white/[0.03] px-2.5 py-2 text-left ring-1 ring-inset ring-white/[0.06] transition-colors hover:bg-sky-500/18 hover:ring-sky-400/35"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <ContactAvatar
                        name={c.name}
                        avatarData={c.avatarData}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <div className="truncate text-xs font-bold text-slate-100">
                          {c.name}
                        </div>
                        <div className="truncate text-[10.5px] text-slate-400">
                          {c.handle || c.role || 'Liên hệ Showbiz'}
                        </div>
                      </div>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-sky-500/22 px-2.5 py-1 text-[11px] font-semibold text-sky-100">
                      <Send className="h-3 w-3" />
                      <span>Gửi</span>
                    </span>
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* Out-of-band In-Game Diagnostics & Auto-Fix Assistant (mounted lazily only when open) */}
      {fixAssistantOpen && (
        <ShowbizFixAssistantModal
          open={fixAssistantOpen}
          onClose={() => setFixAssistantOpen(false)}
          state={state}
          phone={phone}
          onUpdatePhone={onUpdatePhone}
          onApplyRootState={onApplyRootState}
          onShowBanner={onShowBanner}
        />
      )}
    </div>
  );
}, (prevProps, nextProps) => {
  // Keep-Alive optimization: while hidden, skip all re-renders (e.g. during story streaming)
  // so keeping ShowbizPhonePanel mounted costs 0% CPU and re-opens in 0ms!
  if (prevProps.isVisible === false && nextProps.isVisible === false) {
    return true;
  }
  return (
    prevProps.isVisible === nextProps.isVisible &&
    prevProps.state === nextProps.state &&
    prevProps.requestedTab === nextProps.requestedTab &&
    prevProps.onClearRequestedTab === nextProps.onClearRequestedTab &&
    prevProps.onUpdatePhone === nextProps.onUpdatePhone &&
    prevProps.onUpdatePhoneAiConfig === nextProps.onUpdatePhoneAiConfig &&
    prevProps.onApplyRootState === nextProps.onApplyRootState &&
    prevProps.onUpdateMemory === nextProps.onUpdateMemory &&
    prevProps.onAdvanceStoryClock === nextProps.onAdvanceStoryClock &&
    prevProps.onBridgeToStory === nextProps.onBridgeToStory &&
    prevProps.onReturnToStory === nextProps.onReturnToStory &&
    prevProps.onShowBanner === nextProps.onShowBanner
  );
});
