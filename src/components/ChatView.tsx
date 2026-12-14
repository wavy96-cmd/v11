import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import {
  Anchor,
  ArrowLeft,
  BarChart3,
  BookOpen,
  Brain,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Coins,
  Compass,
  Cpu,
  Database,
  Download,
  Eye,
  EyeOff,
  Feather,
  FileSignature,
  FileText,
  Image as ImageIcon,
  ImageOff,
  LayoutGrid,
  Loader2,
  Lock,
  Maximize2,
  MessageSquare,
  Music2,
  PanelBottom,
  RefreshCw,
  ScrollText,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Square,
  Store,
  Sun,
  Swords,
  Trash2,
  Trophy,
  User,
  UserCheck,
  Users,
  X,
  Zap,
  ZapOff,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  getImageProviderLabel,
  getTurnAttachedImages,
  getTurnStoryImages,
  resolveEnabledStoryImagePositions,
  STORY_IMAGE_POSITION_META,
  STORY_IMAGE_POSITIONS,
  type ArkState,
  type CompanionNpc,
  type CultivationRankingBoard,
  type CultivationRankingEntry,
  type MemoryManagerConfig,
  type MvuSnapshot,
  type PendingImage,
  type PortraitBankConfig,
  type PortraitGenProgress,
  type ShowbizContractItem,
  type ShowbizPhoneApiConfig,
  type ShowbizPhoneState,
  type SillyTavernPresetPack,
  type StoryImageConfig,
  type StoryImageGenerationProgress,
  type StoryImageItem,
  type StoryImagePosition,
  type StoryImageTargetMode,
  type Turn,
  type ViewName,
} from '../types/ark';
import {
  getActiveSillyTavernPreset,
  hasLkPrismMeta,
  hasSillyTavernChoicesEnabled,
  writeStoredTavernHelperVars,
} from '../utils/sillyTavernPreset';
import {
  KinhGioiFloatingOrb,
  KinhGioiStudioModal,
} from './KinhGioiStudioModal';
import {
  generateCultivationRankingsWithAi,
  getMemorySessionKey,
  recalculateCultivationRankingsWithAi,
  resolveActiveSceneCharacters,
  resolveModelForTask,
  simulateTopNpcSparWithAi,
  stripStoryPlanningAndMeta,
  unlockRankingNpcIntelWithAi,
  type MemoryBackfillProgress,
  type TurnSuggestionCategory,
  type TurnSuggestionItem,
} from '../utils/api';
import { formatDongKinhCurrencyLabel } from '../utils/dongKinhMvuHelper';
import { formatDifferentLifeMoney } from '../utils/differentLifeMvuHelper';
import { formatCyberpunkCredits } from '../utils/cyberpunkMvuHelper';
import {
  extractFootballOvrFromText,
  formatFootballCashEur,
  formatFootballMarketValueEurM,
  normalizeFootballLevelUpHud,
} from '../utils/footballMvuHelper';
import {
  formatCashbackCompactRmb,
  getTycoonCashbackBranchRules,
  resolveTycoonCashbackSystemType,
} from '../utils/tycoonCashbackMvuHelper';
import {
  computeAgeFromBirthday,
  formatAgeBirthdayLabel,
  isInvalidNpcPortrait,
  isInvalidNpcState,
  lookupKnownCelebrityProfile,
  normalizeCharacterKey,
  sanitizeCharacterName,
} from '../utils/characterUtils';
import {
  extractLkChoicesFromText,
  parseStoryTurnStream,
  splitNarrativeAndMeta,
  stripHiddenMvuTags,
} from '../utils/saveParser';
import { extractMatchSnippet, matchesQuery } from '../utils/search';
import {
  buildTurnMediaKey,
  revokeMediaKey,
} from '../utils/mediaMemoryManager';
import {
  addMinutesToClock,
  addMonthsToClock,
  addYearsToClock,
  clockToEpochMinutes,
  formatDeltaMinutesVi,
  formatStoryClock,
  normalizeStoryClock,
} from '../utils/storyClock';
import {
  applyClockDeltaToCultivation,
  CULTIVATION_SYSTEM_META,
  detectRankingIntelLocation,
  enforceTopTenPerBoard,
  getConstitutionLabels,
  getCultivationDisplayInfo,
  getRealmVisualTheme,
  normalizeConstitutionState,
  TECHNIQUE_TIER_META,
} from '../utils/cultivation';
import { collectAllAvailablePortraits } from '../utils/imageStyles';
import {
  createDefaultShowbizPhoneState,
  getStoryBoundCompanionFromState,
  syncAvatarsTwoWayBetweenPortraitBankAndPhone,
} from '../utils/storage';
import {
  extractCardDynamicSummary,
  getMvuEligibility,
  getMvuFlavorMeta,
  getMvuVitalPercent,
  isMvuVitalDanger,
  mergeDynamicStatData,
  reconcileMvuSnapshotTechniquesWithLorebook,
  resolveMvuSnapshotForPage,
  sanitizeMvuSnapshotInventory,
} from '../utils/mvuState';
import {
  batchFetchRealArtistAvatars,
  isMzstaticAlbumCoverUrl,
} from '../utils/showbizArtistProfile';
import {
  countUnreadContractOffers,
  getContractPartnerTypeLabel,
  syncContractsAndBrandStockWithStory,
} from '../utils/showbizContracts';
import { syncShowbizPhoneWithStoryClockAndState } from '../utils/showbizSyncEngine';
import { countShowbizPhoneUnread } from '../utils/showbizPhoneNotifications';
import { formatUsd } from '../utils/showbizEconomy';
import { getShowbizMcProfile } from '../utils/showbizPhone';
import { useHorizontalDragScroll } from '../utils/useHorizontalDragScroll';
import { useScrollActiveTabIntoView } from '../utils/useScrollActiveTabIntoView';
import { ShowbizPhonePanel, type ShowbizPhoneTab } from './ShowbizPhonePanel';
import { CharacterNameBadge } from './CharacterNameBadge';
import {
  CultivationPanel,
  type CultivationSubTab,
  type QuickCultivateResult,
} from './CultivationPanel';
import { MvuPanelModal } from './MvuPanelModal';
import {
  MVU_PORTRAIT_CLEARED_SENTINEL,
  type MvuSessionImageOption,
} from '../utils/portraitImageCompress';
import {
  ImagePickerModal,
  type ImagePickerTarget,
} from './ImagePickerModal';
import { ImagePromptTemplatePanel } from './ImagePromptTemplatePanel';
import { ImageStylePicker } from './ImageStylePicker';
import { MemoryManagerPanel, type MemorySubTab } from './MemoryManagerPanel';
import {
  PortraitBankPanel,
  type BgPortraitStatus,
} from './PortraitBankPanel';
import { ChatInput, type ChatInputHandle } from './ChatInput';
import { ChatMessage } from './ChatMessage';
import { ResolvedAvatarImage } from './ResolvedAvatarImage';

const PAGE_SCROLL_SESSION_KEY = 'ARK_LITE_PAGE_SCROLL_V1';
const MAX_SAVED_PAGE_SCROLLS = 400;
const MAX_LOCAL_PERSISTED_SCROLLS = 60;
const savedPageScrollPositions = new Map<string, number>();
let pageScrollPositionsHydrated = false;
let pageScrollPersistTimer: number | null = null;

function hydrateSavedPageScrollPositions(): void {
  if (pageScrollPositionsHydrated || typeof window === 'undefined') return;
  pageScrollPositionsHydrated = true;
  const loadFrom = (storage: Storage | null | undefined) => {
    if (!storage) return false;
    try {
      const raw = storage.getItem(PAGE_SCROLL_SESSION_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      if (!parsed || typeof parsed !== 'object') return false;
      let loadedAny = false;
      for (const [k, v] of Object.entries(parsed)) {
        if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
          savedPageScrollPositions.set(k, Math.round(v));
          loadedAny = true;
        }
      }
      return loadedAny;
    } catch {
      return false;
    }
  };
  // Prefer localStorage (survives mobile tab discard/reopen), then overlay sessionStorage
  try {
    loadFrom(window.localStorage);
  } catch {
    // Ignore localStorage errors in restricted browser contexts
  }
  try {
    loadFrom(window.sessionStorage);
  } catch {
    // Ignore sessionStorage errors in restricted browser contexts
  }
}

let pageScrollLocalPersistTimer: number | null = null;

function flushSavedPageScrollPositions(includeLocalStorage = true): void {
  if (typeof window === 'undefined') return;
  if (pageScrollPersistTimer !== null) {
    window.clearTimeout(pageScrollPersistTimer);
    pageScrollPersistTimer = null;
  }
  const entries = Array.from(savedPageScrollPositions.entries());
  try {
    const obj: Record<string, number> = {};
    for (const [k, v] of entries) {
      obj[k] = v;
    }
    window.sessionStorage.setItem(PAGE_SCROLL_SESSION_KEY, JSON.stringify(obj));
  } catch {
    // Ignore sessionStorage quota / access errors
  }
  if (!includeLocalStorage) return;
  if (pageScrollLocalPersistTimer !== null) {
    window.clearTimeout(pageScrollLocalPersistTimer);
    pageScrollLocalPersistTimer = null;
  }
  try {
    const recentEntries = entries.slice(-MAX_LOCAL_PERSISTED_SCROLLS);
    const localObj: Record<string, number> = {};
    for (const [k, v] of recentEntries) {
      localObj[k] = v;
    }
    window.localStorage.setItem(
      PAGE_SCROLL_SESSION_KEY,
      JSON.stringify(localObj),
    );
  } catch {
    // Ignore localStorage quota / access errors
  }
}

function savePageScrollPosition(
  key: string,
  scrollY: number,
  immediate = false,
): void {
  if (!key || !Number.isFinite(scrollY)) return;
  const clamped = Math.max(0, Math.round(scrollY));
  const prevVal = savedPageScrollPositions.get(key);
  if (!immediate && prevVal !== undefined && Math.abs(prevVal - clamped) < 4) {
    return;
  }
  if (savedPageScrollPositions.has(key)) {
    savedPageScrollPositions.delete(key);
  }
  savedPageScrollPositions.set(key, clamped);
  if (savedPageScrollPositions.size > MAX_SAVED_PAGE_SCROLLS) {
    const oldestKey = savedPageScrollPositions.keys().next().value;
    if (oldestKey) savedPageScrollPositions.delete(oldestKey);
  }
  if (immediate) {
    flushSavedPageScrollPositions(true);
  } else if (typeof window !== 'undefined') {
    if (pageScrollPersistTimer !== null) {
      window.clearTimeout(pageScrollPersistTimer);
    }
    pageScrollPersistTimer = window.setTimeout(() => {
      pageScrollPersistTimer = null;
      flushSavedPageScrollPositions(false);
    }, 350);
    if (pageScrollLocalPersistTimer !== null) {
      window.clearTimeout(pageScrollLocalPersistTimer);
    }
    pageScrollLocalPersistTimer = window.setTimeout(() => {
      pageScrollLocalPersistTimer = null;
      flushSavedPageScrollPositions(true);
    }, 1200);
  }
}

function getDocumentScrollY(): number {
  if (typeof window === 'undefined') return 0;
  return (
    window.scrollY ||
    window.pageYOffset ||
    document.documentElement?.scrollTop ||
    document.body?.scrollTop ||
    0
  );
}

function getMaxDocumentScrollY(): number {
  if (typeof window === 'undefined') return 0;
  const docEl = document.documentElement;
  const scrollHeight = Math.max(
    docEl?.scrollHeight || 0,
    document.body?.scrollHeight || 0,
  );
  return Math.max(0, scrollHeight - window.innerHeight);
}

const STORY_IMAGE_SIZES: Array<{ value: string; label: string }> = [
  { value: '', label: 'Mặc định theo Cấu hình' },
  { value: '920x1536', label: 'Khổ Dọc (920×1536 — Nhân vật / Kiếm hiệp)' },
  { value: '1536x920', label: 'Khổ Ngang (1536×920 — Đại cảnh giang hồ)' },
  { value: '1024x1024', label: 'Khổ Vuông 1:1 (1024×1024 — Avatar / Cận cảnh)' },
  { value: '1280x720', label: 'Ngang 16:9 (1280x720)' },
  { value: '720x1280', label: 'Dọc 9:16 (720x1280)' },
  { value: '896x1152', label: 'Chân dung 3:4 (896x1152)' },
];

function countWords(text: string): number {
  const clean = String(text || '').trim();
  if (!clean) return 0;
  return clean.split(/\s+/).filter(Boolean).length;
}

function extractTurnTimestamp(turn: Turn): number | null {
  if (
    typeof turn.createdAt === 'number' &&
    Number.isFinite(turn.createdAt) &&
    turn.createdAt > 1_000_000_000_000
  ) {
    return turn.createdAt;
  }
  const match = /(?:^|_)(\d{13})(?:$|_)/.exec(turn.id || '');
  if (match) {
    const parsed = Number(match[1]);
    if (Number.isFinite(parsed) && parsed > 1_000_000_000_000) {
      return parsed;
    }
  }
  return null;
}

function formatDurationVi(ms: number): string {
  if (!Number.isFinite(ms) || ms <= 0) return '0 giây';
  const totalSec = ms / 1000;
  if (totalSec < 60) {
    return totalSec < 10
      ? `${totalSec.toFixed(1).replace('.', ',')} giây`
      : `${Math.round(totalSec)} giây`;
  }
  const totalMin = Math.floor(totalSec / 60);
  const remSec = Math.round(totalSec % 60);
  if (totalMin < 60) {
    return remSec > 0 ? `${totalMin}p ${remSec}s` : `${totalMin} phút`;
  }
  const hours = Math.floor(totalMin / 60);
  const remMin = totalMin % 60;
  return remMin > 0 ? `${hours}g ${remMin}p` : `${hours} giờ`;
}

interface ChatViewProps {
  appState: ArkState;
  isHydrated?: boolean;
  turns: Turn[];
  currentPage: number;
  streamEnabled: boolean;
  longProseEnabled?: boolean;
  showRawTags: boolean;
  showPostMeta: boolean;
  hideBottomNav: boolean;
  lyricModeEnabled: boolean;
  storyOriginalBg?: boolean;
  onToggleStoryOriginalBg?: () => void;
  isGenerating: boolean;
  genPhase?: 'idle' | 'connecting' | 'receiving';
  genStatus: { text: string; isErr: boolean };
  onInputTypingPrewarm?: () => void;
  streamingTurnIndex: number | null;
  streamingTurnId?: string | null;
  streamingText: string;
  pendingImages: PendingImage[];
  isPreparingChatImages?: boolean;
  chatImageMaxInputMb?: number;
  chatImageMaxDimension?: number;
  chatImageQuality?: number;
  chatImageAutoClearAfterReply?: boolean;
  imageCaption: string;
  storyImageConfig: StoryImageConfig;
  memoryConfig: MemoryManagerConfig;
  portraitBank: PortraitBankConfig;
  generatingPortraitIds: string[];
  portraitProgress?: Record<string, PortraitGenProgress>;
  portraitErrors?: Record<string, string>;
  enrichingAppearanceIds: string[];
  isEnrichingAppearances: boolean;
  analyzingIdentityIds?: string[];
  verifyingReferenceIds?: string[];
  verifyingStoryBeatKey?: string | null;
  bgPortraitStatus: BgPortraitStatus | null;
  historyTurns: number;
  hasProxyConfigured: boolean;
  isSyncingMemory: boolean;
  isSyncingStates: boolean;
  isSummarizing: boolean;
  npcs: CompanionNpc[];
  activeCompanionName: string;
  mcName: string;
  mcPronoun: string;
  mcAbsentAtStart?: boolean;
  hasSeedreamConfigured: boolean;
  isGeneratingImage: boolean;
  generatingImageTurnIdx: number | null;
  generatingImageTurnId?: string | null;
  generatingImageProgress?: StoryImageGenerationProgress | null;
  isGeneratingSuggestions: boolean;
  onRequestAiSuggestions: (
    existingSuggestions: string[],
    turnIndex?: number,
  ) => Promise<{
    ok: boolean;
    suggestions?: TurnSuggestionItem[];
    error?: string;
    aborted?: boolean;
  }>;
  onCancelAiSuggestions: () => void;
  onImageCaptionChange: (val: string) => void;
  onOpenSwitchMainCharacter?: () => void;
  onNavigate: (view: ViewName) => void;
  onPageChange: (
    page: number | ((prevPage: number, totalTurns: number) => number),
  ) => void;
  onToggleStream: () => void;
  onToggleLongProse?: () => void;
  onStopGeneration: () => void;
  onRegenerateCurrent: () => void;
  onContinueCurrent?: () => void;
  onToggleRawTags: () => void;
  onTogglePostMeta: () => void;
  onToggleBottomNav: () => void;
  onToggleLyricMode: () => void;
  onUpdateStoryImageConfig: (
    patch:
      | Partial<StoryImageConfig>
      | ((prev: StoryImageConfig) => Partial<StoryImageConfig>),
  ) => void;
  onUpdateMemory: (
    updater: (prev: MemoryManagerConfig) => MemoryManagerConfig,
  ) => void;
  onUpdatePortraitBank: (
    updater: (prev: PortraitBankConfig) => PortraitBankConfig,
  ) => void;
  onSyncPortraitsFromCompanion: () => void;
  onCleanJunkPortraits: () => void;
  onAutoFillAppearances: () => void;
  onRefreshPortraitAppearance: (portraitId: string, force?: boolean) => void;
  onGeneratePortrait: (portraitId: string) => void;
  onPreviewPortraitPrompt?: (
    portraitId: string,
    options?: { ignoreCustomPrompt?: boolean; includeSceneContext?: boolean },
  ) => string;
  onAnalyzePortraitIdentity?: (
    portraitId: string,
    options?: {
      overwrite?: boolean;
      imageDataOverride?: string;
      isRealPhoto?: boolean;
    },
  ) => void;
  onVerifyPortraitAgainstReference?: (portraitId: string) => void;
  onVerifyStoryBeatImage?: (
    turnIndex: number,
    position: StoryImagePosition,
  ) => void;
  onToggleStoryBeatApplyComparison?: (
    turnIndex: number,
    position: StoryImagePosition,
    enabled: boolean,
  ) => void;
  onCancelPortrait?: (portraitId: string) => void;
  onScanCurrentPagePortraits: (turnIndex: number) => void;
  onCancelBgPortraits: () => void;
  onDismissBgPortraitStatus: () => void;
  onExtractMemories: (turnIndex: number) => void;
  onExtractStates: (turnIndex: number) => void;
  onRunRollingSummary: (forceAllOlder?: boolean) => void;
  onGenerateStoryImage: (
    turnIndex: number,
    position?: StoryImagePosition,
  ) => void;
  onCancelStoryImage: () => void;
  onClearTurnStoryImage: (
    turnIndex: number,
    position?: StoryImagePosition,
  ) => void;
  onUpdateTurn: (
    index: number,
    patch: Partial<Turn>,
    options?: { truncateAfter?: boolean },
  ) => void;
  onDeleteTurn: (index: number) => void;
  onPickImage: () => void;
  onSelectPendingImage: (img: PendingImage, suggestedCaption?: string) => void;
  onRemovePendingImage: (index: number) => void;
  onClearPendingImages: () => void;
  onUpdateChatImageConfig?: (patch: {
    chatImageMaxInputMb?: number;
    chatImageMaxDimension?: number;
    chatImageQuality?: number;
    chatImageAutoClearAfterReply?: boolean;
  }) => void;
  onRemoveTurnAttachedImage?: (turnIndex: number, imageIndex: number) => void;
  onClearTurnAttachedImages?: (turnIndex: number) => void;
  onSendTurn: (userText: string, captionOverride?: string) => void;
  onDownloadImage: (imgSrc: string, filename: string) => void;
  onNotify?: (msg: string, type?: 'info' | 'err') => void;
  turnsSinceLastBackup?: number;
  showBackupReminder?: boolean;
  isQuickBackingUp?: boolean;
  onQuickBackup?: () => void;
  onDismissBackupReminder?: () => void;
  onUpdateShowbizPhone?: (
    updater: (prev: ShowbizPhoneState) => ShowbizPhoneState,
  ) => void;
  onUpdateShowbizPhoneAiConfig?: (nextConfig: ShowbizPhoneApiConfig) => void;
  onApplyRootState?: (
    updater: (prev: ArkState) => ArkState,
    reason?: string,
  ) => void;
  memoryBackfillProgress?: MemoryBackfillProgress | null;
  onStartMemoryBackfill?: (options?: { forceOverwrite?: boolean }) => void;
  onStopMemoryBackfill?: () => void;
}

export const ChatView = memo(function ChatView({
  appState,
  isHydrated = true,
  turns,
  currentPage,
  streamEnabled,
  longProseEnabled = false,
  showRawTags,
  showPostMeta,
  hideBottomNav,
  lyricModeEnabled,
  storyOriginalBg = true,
  onToggleStoryOriginalBg,
  isGenerating,
  genPhase = 'idle',
  genStatus,
  onInputTypingPrewarm,
  streamingTurnIndex,
  streamingTurnId,
  streamingText,
  pendingImages,
  isPreparingChatImages = false,
  chatImageMaxInputMb = 30,
  chatImageMaxDimension = 1600,
  chatImageQuality = 0.84,
  chatImageAutoClearAfterReply = true,
  imageCaption,
  storyImageConfig,
  memoryConfig,
  portraitBank,
  generatingPortraitIds,
  portraitProgress,
  portraitErrors,
  enrichingAppearanceIds,
  analyzingIdentityIds,
  verifyingReferenceIds,
  verifyingStoryBeatKey,
  isEnrichingAppearances,
  bgPortraitStatus,
  historyTurns,
  hasProxyConfigured,
  isSyncingMemory,
  isSyncingStates,
  isSummarizing,
  npcs,
  activeCompanionName,
  mcName,
  mcPronoun,
  mcAbsentAtStart,
  hasSeedreamConfigured,
  isGeneratingImage,
  generatingImageTurnIdx,
  generatingImageTurnId,
  generatingImageProgress,
  isGeneratingSuggestions,
  onRequestAiSuggestions,
  onCancelAiSuggestions,
  onImageCaptionChange,
  onOpenSwitchMainCharacter,
  onNavigate,
  onPageChange,
  onToggleStream,
  onToggleLongProse,
  onStopGeneration,
  onRegenerateCurrent,
  onContinueCurrent,
  onToggleRawTags,
  onTogglePostMeta,
  onToggleBottomNav,
  onToggleLyricMode,
  onUpdateStoryImageConfig,
  onUpdateMemory,
  onUpdatePortraitBank,
  onSyncPortraitsFromCompanion,
  onCleanJunkPortraits,
  onAutoFillAppearances,
  onRefreshPortraitAppearance,
  onGeneratePortrait,
  onPreviewPortraitPrompt,
  onAnalyzePortraitIdentity,
  onVerifyPortraitAgainstReference,
  onVerifyStoryBeatImage,
  onToggleStoryBeatApplyComparison,
  onCancelPortrait,
  onScanCurrentPagePortraits,
  onCancelBgPortraits,
  onDismissBgPortraitStatus,
  onExtractMemories,
  onExtractStates,
  onRunRollingSummary,
  onGenerateStoryImage,
  onCancelStoryImage,
  onClearTurnStoryImage,
  onUpdateTurn,
  onDeleteTurn,
  onPickImage,
  onSelectPendingImage,
  onRemovePendingImage,
  onClearPendingImages,
  onUpdateChatImageConfig,
  onRemoveTurnAttachedImage,
  onClearTurnAttachedImages,
  onSendTurn,
  onDownloadImage,
  onNotify,
  turnsSinceLastBackup = 0,
  showBackupReminder = false,
  isQuickBackingUp = false,
  onQuickBackup,
  onDismissBackupReminder,
  onUpdateShowbizPhone,
  onUpdateShowbizPhoneAiConfig,
  onApplyRootState,
  memoryBackfillProgress = null,
  onStartMemoryBackfill,
  onStopMemoryBackfill,
}: ChatViewProps) {
  const draftScopeKey = appState.activeStoryCompanionId || 'main';
  const activeStPresetSummary = useMemo(
    () => getActiveSillyTavernPreset(appState.tawaPreset),
    [appState.tawaPreset],
  );
  const activeLkPrismPack = useMemo(
    () =>
      activeStPresetSummary.pack && hasLkPrismMeta(activeStPresetSummary.pack)
        ? activeStPresetSummary.pack
        : null,
    [activeStPresetSummary.pack],
  );
  const isStChoicesActive = useMemo(
    () => hasSillyTavernChoicesEnabled(activeStPresetSummary.pack),
    [activeStPresetSummary.pack],
  );
  const [kgStudioOpen, setKgStudioOpen] = useState(false);

  useEffect(() => {
    if (!activeLkPrismPack && kgStudioOpen) {
      setKgStudioOpen(false);
    }
  }, [activeLkPrismPack, kgStudioOpen]);

  const handleUpdateActivePrismPack = useCallback(
    (updater: (prevPack: SillyTavernPresetPack) => SillyTavernPresetPack) => {
      onApplyRootState?.((prev) => {
        const packs = Array.isArray(prev.tawaPreset?.sillyTavernPresets)
          ? prev.tawaPreset.sillyTavernPresets
          : [];
        const activeId = prev.tawaPreset?.activeSillyTavernPresetId;
        if (!activeId) return prev;
        let changed = false;
        const nextPacks = packs.map((p) => {
          if (p.id !== activeId) return p;
          changed = true;
          return updater(p);
        });
        if (!changed) return prev;
        return {
          ...prev,
          tawaPreset: {
            ...prev.tawaPreset,
            sillyTavernPresets: nextPacks,
          },
        };
      }, 'kinh_gioi_studio');
    },
    [onApplyRootState],
  );

  const submitLockRef = useRef<boolean>(false);
  const aiSuggestLockRef = useRef<boolean>(false);
  const storyImgLockRef = useRef<boolean>(false);
  const [zenMode, setZenMode] = useState(false);
  const [mvuOpen, setMvuOpen] = useState(false);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<TurnSuggestionItem[]>([]);
  const [aiSuggestionMode, setAiSuggestionMode] = useState<'append' | 'replace'>(
    'replace',
  );
  const [aiSuggestionError, setAiSuggestionError] = useState<string | null>(
    null,
  );
  const [storyQuery, setStoryQuery] = useState('');
  const [editingUserIdx, setEditingUserIdx] = useState<number | null>(null);
  const [editingAiIdx, setEditingAiIdx] = useState<number | null>(null);
  const [utilityMenuOpen, setUtilityMenuOpen] = useState(false);
  const [imagePickerTarget, setImagePickerTarget] =
    useState<ImagePickerTarget | null>(null);
  type UtilityPanelId =
    | 'none'
    | 'search'
    | 'memory'
    | 'cultivation'
    | 'image'
    | 'portraits'
    | 'showbiz_phone'
    | 'stats';

  const [activeUtility, setActiveUtility] = useState<UtilityPanelId>('none');
  const activeUtilityRef = useRef<UtilityPanelId>('none');
  activeUtilityRef.current = activeUtility;
  const prevUtilityOpenRef = useRef<boolean>(false);

  const handleToggleZenMode = useCallback(() => {
    setZenMode((prev) => {
      const next = !prev;
      if (next) {
        setSuggestionsOpen(false);
        setMvuOpen(false);
        setUtilityMenuOpen(false);
        setActiveUtility('none');
        setEditingUserIdx(null);
        setEditingAiIdx(null);
      }
      return next;
    });
  }, []);
  const [memoryInitialTab, setMemoryInitialTab] =
    useState<MemorySubTab>('lorebook');
  const [cultivationInitialTab, setCultivationInitialTab] =
    useState<CultivationSubTab>('realm');
  const [cultivationInitialSeclusionOpen, setCultivationInitialSeclusionOpen] =
    useState(false);
  const [lightboxImage, setLightboxImage] = useState<{
    src: string;
    label: string;
  } | null>(null);
  const [lightboxZoomed, setLightboxZoomed] = useState(false);

  useEffect(() => {
    setLightboxZoomed(false);
  }, [lightboxImage?.src]);

  useEffect(() => {
    if (!lightboxImage) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxImage(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxImage]);
  const [quickCharacterName, setQuickCharacterName] = useState<string | null>(
    null,
  );

  const utilityMenuRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const chatInputRef = useRef<ChatInputHandle | null>(null);

  useEffect(() => {
    if (!utilityMenuOpen) return;
    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      if (
        utilityMenuRef.current &&
        !utilityMenuRef.current.contains(e.target as Node)
      ) {
        setUtilityMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setUtilityMenuOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [utilityMenuOpen]);

  useEffect(() => {
    if (activeUtility === 'search') {
      requestAnimationFrame(() => searchInputRef.current?.focus());
    }
  }, [activeUtility]);

  const totalPages = Math.max(1, turns.length);
  const safePage = Math.min(Math.max(0, currentPage), totalPages - 1);
  const currentTurn = turns[safePage];
  const currentTurnId = currentTurn?.id || '';

  // Clear inline turn editors when switching pages or deleting the currently edited turn
  useEffect(() => {
    setEditingUserIdx(null);
    setEditingAiIdx(null);
  }, [safePage, currentTurnId]);

  const onlineCharacterNames = useMemo(() => {
    if (!currentTurn) return [];
    const rawAi = currentTurn.assistant || '';
    const cleanAi =
      splitNarrativeAndMeta(rawAi, false).mainText || stripHiddenMvuTags(rawAi);
    const cleanUser = currentTurn.user || '';
    if (!cleanAi.trim() && !cleanUser.trim()) return [];
    return resolveActiveSceneCharacters({
      currentUserText: cleanUser,
      currentAiText: cleanAi,
      recentTurns: [],
      mcName,
      mcPronoun,
      mcAbsentAtStart,
      npcs,
      portraits: portraitBank.portraits || [],
      characterStates: memoryConfig.characterStates || [],
    }).presentNames;
  }, [
    currentTurn,
    mcName,
    mcPronoun,
    mcAbsentAtStart,
    npcs,
    portraitBank.portraits,
    memoryConfig.characterStates,
  ]);

  const currentTurnAttachedImages = useMemo(
    () => getTurnAttachedImages(currentTurn),
    [currentTurn],
  );
  const currentAttachKey = currentTurn
    ? buildTurnMediaKey('attach', currentTurn, safePage)
    : '';
  const currentStoryKey = currentTurn
    ? buildTurnMediaKey('story', currentTurn, safePage)
    : '';

  const currentTurnStoryImages = useMemo(
    () => getTurnStoryImages(currentTurn),
    [currentTurn],
  );
  const currentTurnBeatMap = useMemo(() => {
    const map: Partial<Record<StoryImagePosition, StoryImageItem>> = {};
    for (const item of currentTurnStoryImages) {
      map[item.position] = item;
    }
    return map;
  }, [currentTurnStoryImages]);
  const hasAnyCurrentTurnStoryImage = useMemo(
    () => currentTurnStoryImages.some((item) => Boolean(item.imageData)),
    [currentTurnStoryImages],
  );
  const enabledBeatPositions = useMemo(
    () => resolveEnabledStoryImagePositions(storyImageConfig),
    [storyImageConfig],
  );
  const configuredBeatCount = enabledBeatPositions.length;
  const isAutoStoryImageOn = Boolean(
    storyImageConfig.enabled && storyImageConfig.autoGenerate,
  );
  const preferClearFaceSolo = storyImageConfig.preferClearFaceSolo !== false;
  const lockAvatarIdentity = storyImageConfig.lockAvatarIdentity !== false;

  const handleToggleQuickAutoStoryImage = useCallback(() => {
    if (isAutoStoryImageOn) {
      onUpdateStoryImageConfig({ autoGenerate: false });
      onNotify?.(
        'Đã chuyển sang đọc thuần chữ (tắt tự động sinh ảnh theo lượt).',
      );
    } else {
      onUpdateStoryImageConfig({ enabled: true, autoGenerate: true });
      onNotify?.('Đã bật tự động sinh ảnh minh họa theo lượt truyện.');
    }
  }, [isAutoStoryImageOn, onNotify, onUpdateStoryImageConfig]);

  const handleToggleStoryOriginalBgQuick = useCallback(() => {
    const next = !storyOriginalBg;
    onToggleStoryOriginalBg?.();
    onNotify?.(
      next
        ? 'Đã bật Nền gốc (tông xanh than dịu mắt).'
        : 'Đã tắt Nền gốc (hiển thị ảnh nền phía sau).',
    );
  }, [onNotify, onToggleStoryOriginalBg, storyOriginalBg]);

  const storyCardSurfaceClass = storyOriginalBg
    ? 'border border-white/10 bg-[#162032] shadow-[0_10px_24px_-16px_rgba(2,6,20,0.72)]'
    : 'border border-white/10 bg-[#131c2e]/85 shadow-[0_10px_24px_-16px_rgba(2,6,20,0.76)]';
  const storyPanelSurfaceClass = storyOriginalBg
    ? 'border border-white/10 bg-[#162032] shadow-[0_8px_20px_-14px_rgba(2,6,20,0.72)]'
    : 'border border-white/10 bg-[#131c2e]/85 shadow-[0_8px_20px_-14px_rgba(2,6,20,0.72)]';

  const handleToggleBeatPosition = useCallback(
    (pos: StoryImagePosition) => {
      const current = resolveEnabledStoryImagePositions(storyImageConfig);
      const exists = current.includes(pos);
      if (exists && current.length <= 1) {
        onNotify?.(
          'Cần giữ lại ít nhất 1 khung ảnh (hoặc tắt Tự động sinh ảnh để đọc thuần chữ).',
        );
        return;
      }
      const next = exists
        ? current.filter((p) => p !== pos)
        : STORY_IMAGE_POSITIONS.filter(
            (p) => current.includes(p) || p === pos,
          );
      const nextCount = (
        next.length === 1 ? 1 : next.length === 2 ? 2 : 3
      ) as 1 | 2 | 3;
      onUpdateStoryImageConfig({
        enabledPositions: next,
        maxImagesPerTurn: nextCount,
      });
    },
    [onNotify, onUpdateStoryImageConfig, storyImageConfig],
  );

  // Compute full-story totals ONLY when turns or showRawTags change (never on page flip) for snappy mobile paging
  const storyStatsBase = useMemo(() => {
    let userWords = 0;
    let aiWords = 0;
    let repliedTurns = 0;
    let imageCount = 0;
    const measuredDurations: number[] = [];
    const timestamps: number[] = [];

    turns.forEach((t) => {
      const uW = countWords(t.user || '');
      const cleanedAi = splitNarrativeAndMeta(
        t.assistant || '',
        showRawTags,
      ).mainText;
      const aW = countWords(cleanedAi);
      userWords += uW;
      aiWords += aW;
      if (aW > 0) repliedTurns += 1;
      imageCount += getTurnAttachedImages(t).length;
      imageCount += getTurnStoryImages(t).filter((b) =>
        Boolean(b.imageData),
      ).length;
      if (
        typeof t.durationMs === 'number' &&
        Number.isFinite(t.durationMs) &&
        t.durationMs > 0
      ) {
        measuredDurations.push(t.durationMs);
      }
      const ts = extractTurnTimestamp(t);
      if (ts !== null) {
        timestamps.push(ts);
      }
    });

    const totalWords = userWords + aiWords;
    const turnCount = turns.length;
    const avgWordsPerTurn =
      turnCount > 0 ? Math.round(totalWords / turnCount) : 0;
    const totalReadingMinutes = Math.max(
      totalWords > 0 ? 1 : 0,
      Math.round(totalWords / 220),
    );

    let avgTimeDisplay = '—';
    let avgTimeHint = 'Chưa có lượt truyện';

    if (turnCount > 0) {
      if (measuredDurations.length > 0) {
        const avgMs =
          measuredDurations.reduce((sum, d) => sum + d, 0) /
          measuredDurations.length;
        avgTimeDisplay = formatDurationVi(avgMs);
        avgTimeHint = `Đo thực tế (${measuredDurations.length} lượt gọi AI)`;
      } else {
        const gaps: number[] = [];
        for (let i = 1; i < timestamps.length; i++) {
          const diff = timestamps[i] - timestamps[i - 1];
          if (diff > 1000 && diff <= 2 * 60 * 60 * 1000) {
            gaps.push(diff);
          }
        }
        if (gaps.length > 0) {
          const avgGap = gaps.reduce((s, g) => s + g, 0) / gaps.length;
          avgTimeDisplay = formatDurationVi(avgGap);
          avgTimeHint = `Theo mốc thời gian (${gaps.length} khoảng lượt)`;
        } else if (totalWords > 0) {
          const estMsPerTurn = (totalWords / turnCount / 220) * 60 * 1000;
          avgTimeDisplay = `~${formatDurationVi(estMsPerTurn)}`;
          avgTimeHint = 'Ước tính nhịp đọc (~220 từ/phút)';
        } else {
          avgTimeDisplay = '0 giây';
          avgTimeHint = 'Chưa có dữ liệu thời gian';
        }
      }
    }

    return {
      totalWords,
      userWords,
      aiWords,
      turnCount,
      repliedTurns,
      imageCount,
      avgWordsPerTurn,
      totalReadingMinutes,
      avgTimeDisplay,
      avgTimeHint,
    };
  }, [turns, showRawTags]);

  const currentPageWords = useMemo(() => {
    if (!currentTurn) return 0;
    const uW = countWords(currentTurn.user || '');
    const aW = countWords(
      splitNarrativeAndMeta(currentTurn.assistant || '', showRawTags).mainText,
    );
    return uW + aW;
  }, [currentTurn, showRawTags]);

  const storyStats = useMemo(
    () => ({
      ...storyStatsBase,
      currentPageWords,
    }),
    [storyStatsBase, currentPageWords],
  );

  const activeSelectedNpc = useMemo(() => {
    if (!npcs.length) return null;
    return (
      npcs.find((n) => n.id === storyImageConfig.selectedNpcId) || npcs[0]
    );
  }, [npcs, storyImageConfig.selectedNpcId]);

  const activeTargetSummary = useMemo(() => {
    if (storyImageConfig.targetMode === 'npc') {
      return activeSelectedNpc
        ? `NPC: ${activeSelectedNpc.name || 'NPC'}`
        : 'Chọn NPC';
    }
    if (storyImageConfig.targetMode === 'mc') {
      return `NV chính${mcName ? `: ${mcName}` : ''}`;
    }
    if (storyImageConfig.targetMode === 'custom') {
      const c = storyImageConfig.customSubject.trim();
      return c
        ? `Tùy chọn: ${c.slice(0, 24)}${c.length > 24 ? '…' : ''}`
        : 'Tùy chọn mô tả';
    }
    return 'Cảnh truyện';
  }, [
    activeSelectedNpc,
    mcName,
    storyImageConfig.customSubject,
    storyImageConfig.targetMode,
  ]);

  const isGeneratingCurrentPageImage =
    isGeneratingImage &&
    (generatingImageTurnId
      ? Boolean(currentTurnId) && generatingImageTurnId === currentTurnId
      : generatingImageTurnIdx === safePage);

  const trimmedQuery = storyQuery.trim();
  const storyMatches = useMemo(() => {
    if (!trimmedQuery) return [];
    const results: Array<{
      turnIndex: number;
      sourceLabel: string;
      snippet: string;
    }> = [];
    turns.forEach((t, idx) => {
      const parsed = splitNarrativeAndMeta(t.assistant || '', showRawTags);
      const userMatched = matchesQuery(t.user || '', trimmedQuery);
      const aiMatched = matchesQuery(parsed.mainText || '', trimmedQuery);
      const capMatched = matchesQuery(t.imageCaption || '', trimmedQuery);

      if (userMatched || aiMatched || capMatched) {
        const sourceLabel =
          aiMatched && userMatched
            ? 'Lượt gọi & Trả lời'
            : aiMatched
              ? 'Lượt trả lời'
              : userMatched
                ? 'Lượt gọi'
                : 'Chú thích ảnh';
        const snippetSource = aiMatched
          ? parsed.mainText
          : userMatched
            ? t.user
            : t.imageCaption || '';
        results.push({
          turnIndex: idx,
          sourceLabel,
          snippet: extractMatchSnippet(snippetSource, trimmedQuery, 42),
        });
      }
    });
    return results;
  }, [turns, trimmedQuery, showRawTags]);

  const currentMatchPos = storyMatches.findIndex(
    (m) => m.turnIndex === safePage,
  );

  const storyScopeKey = appState.activeStoryCompanionId || 'main';
  const pageScrollKey = currentTurn
    ? currentTurnId
      ? `${storyScopeKey}::${currentTurnId}`
      : `${storyScopeKey}::idx_${safePage}`
    : '';

  const turnsRef = useRef<Turn[]>(turns);
  turnsRef.current = turns;
  const readingFrameRef = useRef<HTMLDivElement | null>(null);
  const activePageScrollKeyRef = useRef<string>(pageScrollKey);
  const prevPageScrollKeyRef = useRef<string | null>(null);
  const isRestoringScrollRef = useRef<boolean>(false);
  const restoreSeqRef = useRef<number>(0);
  const cancelActiveRestoreRef = useRef<(() => void) | null>(null);
  const navigationIntentRef = useRef<'switch' | 'new_turn' | null>(null);
  const lastScrollBeforeSwitchRef = useRef<number | null>(null);
  const seenTurnIdsRef = useRef<Set<string>>(
    new Set(turns.map((t) => t.id).filter(Boolean)),
  );
  const prevTurnsLengthRef = useRef<number>(turns.length);

  // Immediately invalidate any in-flight scroll restore (rAF, setTimeout, ResizeObserver, listeners)
  const invalidateActiveRestore = useCallback(() => {
    restoreSeqRef.current += 1;
    if (cancelActiveRestoreRef.current) {
      const cancelFn = cancelActiveRestoreRef.current;
      cancelActiveRestoreRef.current = null;
      cancelFn();
    }
  }, []);

  // Continuously record the current page's reading scroll offset (ignored while on utility sub-screens or restoring)
  useEffect(() => {
    hydrateSavedPageScrollPositions();
    const handleWindowScroll = () => {
      if (isRestoringScrollRef.current || activeUtilityRef.current !== 'none') {
        return;
      }
      const key = activePageScrollKeyRef.current;
      if (!key) return;
      savePageScrollPosition(key, getDocumentScrollY(), false);
    };
    const flushScrollNow = () => {
      const key = activePageScrollKeyRef.current;
      if (
        key &&
        !isRestoringScrollRef.current &&
        activeUtilityRef.current === 'none'
      ) {
        savePageScrollPosition(key, getDocumentScrollY(), true);
      }
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        flushScrollNow();
      }
    };
    window.addEventListener('scroll', handleWindowScroll, { passive: true });
    window.addEventListener('pagehide', flushScrollNow);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('scroll', handleWindowScroll);
      window.removeEventListener('pagehide', flushScrollNow);
      document.removeEventListener('visibilitychange', handleVisibility);
      flushScrollNow();
      invalidateActiveRestore();
    };
  }, [invalidateActiveRestore]);

  // MVU (Bảng Trạng Thái Đa Biến 1 chiều) — tự nhận diện mọi hệ thống MVU và giữ ổn định khi sửa/cắt trang
  const storyMvuIdentityKey = `${appState.activeSlotId || ''}|${appState.activeStoryCompanionId || ''}|${appState.world?.name || ''}|${appState.world?.genre || ''}`;
  const lastEligibleMvuRef = useRef<{
    key: string;
    eligibility: ReturnType<typeof getMvuEligibility>;
  } | null>(null);

  const mvuEligibility = useMemo(() => {
    const computed = getMvuEligibility(appState);
    if (computed.eligible) {
      lastEligibleMvuRef.current = {
        key: storyMvuIdentityKey,
        eligibility: computed,
      };
      return computed;
    }
    if (
      lastEligibleMvuRef.current &&
      lastEligibleMvuRef.current.key === storyMvuIdentityKey &&
      lastEligibleMvuRef.current.eligibility.eligible
    ) {
      return lastEligibleMvuRef.current.eligibility;
    }
    lastEligibleMvuRef.current = null;
    return computed;
  }, [
    storyMvuIdentityKey,
    appState.world,
    appState.memory,
    appState.companionMemories,
    appState.tawaPreset,
    appState.companions,
    appState.activeCompanionId,
    appState.activeStoryCompanionId,
    appState.activeSlotId,
    appState.slots,
    appState.player,
    appState.turns,
    appState.showbizPhone,
  ]);
  const mvuFlavorMeta = useMemo(
    () => getMvuFlavorMeta(mvuEligibility.flavor),
    [mvuEligibility.flavor],
  );
  const isShowbizWorld = useMemo(() => {
    if (mvuEligibility.eligible && mvuEligibility.flavor === 'showbiz') {
      return true;
    }
    const genre = appState.world?.genre;
    if (genre) return genre === 'showbiz';
    return /(?:showbiz|giải\s*trí)/i.test(appState.world?.genreLabel || '');
  }, [
    mvuEligibility.eligible,
    mvuEligibility.flavor,
    appState.world?.genre,
    appState.world?.genreLabel,
  ]);

  const showbizPhoneUiEnabled = useMemo(() => {
    if (typeof appState.config?.showbizPhoneUiEnabled === 'boolean') {
      return appState.config.showbizPhoneUiEnabled;
    }
    try {
      return (
        typeof window !== 'undefined' &&
        window.localStorage.getItem('ark_showbiz_phone_ui_enabled') === 'true'
      );
    } catch {
      return false;
    }
  }, [appState.config?.showbizPhoneUiEnabled]);

  const canUseShowbizPhoneUi = isShowbizWorld && showbizPhoneUiEnabled;

  const openUtilityScreen = useCallback(
    (
      panel: Exclude<UtilityPanelId, 'none'>,
    ) => {
      if (panel === 'showbiz_phone' && !canUseShowbizPhoneUi) {
        setUtilityMenuOpen(false);
        return;
      }
      setUtilityMenuOpen(false);
      if (activeUtilityRef.current === 'none') {
        const key = activePageScrollKeyRef.current;
        if (key && !isRestoringScrollRef.current) {
          savePageScrollPosition(key, getDocumentScrollY(), true);
        }
        invalidateActiveRestore();
      }
      activeUtilityRef.current = panel;
      if (panel === 'showbiz_phone') {
        setShowbizPhoneMounted(true);
      }
      setActiveUtility(panel);
      requestAnimationFrame(() => {
        window.scrollTo({ top: 0, behavior: 'auto' });
      });
    },
    [invalidateActiveRestore, canUseShowbizPhoneUi],
  );

  const closeUtilityScreen = useCallback(() => {
    setUtilityMenuOpen(false);
    activeUtilityRef.current = 'none';
    setActiveUtility('none');
  }, []);

  const handlePhonePanelUpdate = useCallback(
    (updater: (prev: ShowbizPhoneState) => ShowbizPhoneState) => {
      onUpdateShowbizPhone?.(updater);
    },
    [onUpdateShowbizPhone],
  );

  const handlePhonePanelUpdateAiConfig = useCallback(
    (nextCfg: ShowbizPhoneApiConfig) => {
      onUpdateShowbizPhoneAiConfig?.(nextCfg);
    },
    [onUpdateShowbizPhoneAiConfig],
  );

  const [showbizPhoneMounted, setShowbizPhoneMounted] = useState(false);

  // Immediately unmount Showbiz Phone whenever toggle is OFF or switching to a non-Showbiz world (zero RAM on iOS)
  useEffect(() => {
    if (!canUseShowbizPhoneUi) {
      if (activeUtility === 'showbiz_phone') {
        closeUtilityScreen();
      }
      if (showbizPhoneMounted) {
        setShowbizPhoneMounted(false);
      }
      return;
    }
    if (activeUtility === 'showbiz_phone' && !showbizPhoneMounted) {
      setShowbizPhoneMounted(true);
    }
  }, [
    canUseShowbizPhoneUi,
    activeUtility,
    showbizPhoneMounted,
    closeUtilityScreen,
  ]);

  const [phoneRequestedTab, setPhoneRequestedTab] = useState<{
    tab: ShowbizPhoneTab;
    nonce: number;
  } | null>(null);
  const [storyContractToast, setStoryContractToast] = useState<{
    offer: ShowbizContractItem;
    count: number;
  } | null>(null);
  const storyContractToastTimerRef = useRef<number | null>(null);
  const [phoneActivityToast, setPhoneActivityToast] = useState<{
    id: string;
    kind: 'dm' | 'group' | 'post_comment' | 'beef' | 'threads';
    senderName: string;
    preview: string;
    totalUnread: number;
  } | null>(null);
  const phoneActivityToastTimerRef = useRef<number | null>(null);
  const lastSeenPhoneNotifIdRef = useRef<string | null>(null);
  const phoneNotifInitRef = useRef<boolean>(false);
  const chatAppStateRef = useRef(appState);
  chatAppStateRef.current = appState;
  const bgContractSyncSigRef = useRef<string>('');
  const bgContractSyncReadyRef = useRef<boolean>(false);

  const unreadContractOffersCount = useMemo(
    () => countUnreadContractOffers(appState.showbizPhone?.economy),
    [
      appState.showbizPhone?.economy?.contracts,
      appState.showbizPhone?.economy?.lastContractsViewedAt,
    ],
  );

  const phoneUnread = useMemo(
    () => countShowbizPhoneUnread(appState.showbizPhone),
    [
      appState.showbizPhone?.contacts,
      appState.showbizPhone?.groups,
      appState.showbizPhone?.posts,
      appState.showbizPhone?.phoneNotifications,
    ],
  );

  const totalPhoneAlertCount =
    phoneUnread.totalAllUnread + unreadContractOffersCount;

  const handleClearPhoneRequestedTab = useCallback(() => {
    setPhoneRequestedTab(null);
  }, []);

  const handleOpenShowbizContractsFromToast = useCallback(() => {
    if (storyContractToastTimerRef.current !== null) {
      window.clearTimeout(storyContractToastTimerRef.current);
      storyContractToastTimerRef.current = null;
    }
    setStoryContractToast(null);
    setPhoneRequestedTab({ tab: 'contracts', nonce: Date.now() });
    openUtilityScreen('showbiz_phone');
  }, [openUtilityScreen]);

  const handleOpenFlagshipFromMainUi = useCallback(() => {
    setUtilityMenuOpen(false);
    if (!canUseShowbizPhoneUi) return;
    setPhoneRequestedTab({ tab: 'flagship_shop', nonce: Date.now() });
    openUtilityScreen('showbiz_phone');
  }, [canUseShowbizPhoneUi, openUtilityScreen]);

  const handleOpenPhoneFromActivityToast = useCallback(
    (kind: 'dm' | 'group' | 'post_comment' | 'beef' | 'threads') => {
      if (phoneActivityToastTimerRef.current !== null) {
        window.clearTimeout(phoneActivityToastTimerRef.current);
        phoneActivityToastTimerRef.current = null;
      }
      setPhoneActivityToast(null);
      const targetTab: ShowbizPhoneTab =
        kind === 'dm'
          ? 'dm'
          : kind === 'group'
            ? 'groups'
            : kind === 'beef'
              ? 'beef'
              : kind === 'threads'
                ? 'threads'
                : 'social';
      setPhoneRequestedTab({ tab: targetTab, nonce: Date.now() });
      openUtilityScreen('showbiz_phone');
    },
    [openUtilityScreen],
  );

  useEffect(() => {
    return () => {
      if (storyContractToastTimerRef.current !== null) {
        window.clearTimeout(storyContractToastTimerRef.current);
      }
      if (phoneActivityToastTimerRef.current !== null) {
        window.clearTimeout(phoneActivityToastTimerRef.current);
      }
    };
  }, []);

  // Live floating toast whenever an NPC sends a DM / group message or comments on Wavy's MXH post (only when Showbiz Smartphone UI is enabled)
  useEffect(() => {
    if (!canUseShowbizPhoneUi) {
      setPhoneActivityToast(null);
      return;
    }
    if (!isHydrated) return;
    const latest = phoneUnread.latestUnreadNotification;
    if (!phoneNotifInitRef.current) {
      phoneNotifInitRef.current = true;
      lastSeenPhoneNotifIdRef.current = latest?.id || null;
      return;
    }
    if (!latest) return;
    if (lastSeenPhoneNotifIdRef.current === latest.id) return;
    lastSeenPhoneNotifIdRef.current = latest.id;
    if (activeUtility === 'showbiz_phone') return;

    if (phoneActivityToastTimerRef.current !== null) {
      window.clearTimeout(phoneActivityToastTimerRef.current);
    }
    setPhoneActivityToast({
      id: latest.id,
      kind: latest.kind,
      senderName: latest.senderName,
      preview: latest.preview,
      totalUnread: phoneUnread.totalAllUnread,
    });
    phoneActivityToastTimerRef.current = window.setTimeout(() => {
      setPhoneActivityToast(null);
      phoneActivityToastTimerRef.current = null;
    }, 6500);
  }, [
    canUseShowbizPhoneUi,
    isHydrated,
    activeUtility,
    phoneUnread.latestUnreadNotification,
    phoneUnread.totalAllUnread,
  ]);

  // Background non-blocking story -> contract offer watcher (only when Showbiz Smartphone UI is enabled)
  useEffect(() => {
    if (!canUseShowbizPhoneUi) {
      setStoryContractToast(null);
      return;
    }
    if (!isHydrated) return;
    if (isGenerating || Boolean(streamingText)) return;
    if (activeUtility === 'showbiz_phone') return;
    if (!onUpdateShowbizPhone) return;

    const turnCount = appState.turns?.length || 0;
    const lastTurnId =
      turnCount > 0 ? appState.turns[turnCount - 1]?.id || String(turnCount) : '0';
    const sbPhone = appState.showbizPhone;
    const eco = sbPhone?.economy;
    const reachBucket = Math.floor(
      ((sbPhone?.creatorStats?.instaFollowers || 0) +
        (sbPhone?.creatorStats?.youtubeSubscribers || 0) +
        (sbPhone?.creatorStats?.spotifyMonthlyListeners || 0)) /
        2500,
    );
    const sig = [
      appState.activeSlotId || 'active',
      turnCount,
      lastTurnId,
      reachBucket,
      eco?.companyFounded ? 1 : 0,
      eco?.contracts?.length ?? -1,
      eco?.lastContractsSyncTurnCount ?? -1,
    ].join('|');

    if (bgContractSyncSigRef.current === sig) return;
    const isInitial = !bgContractSyncReadyRef.current;
    bgContractSyncReadyRef.current = true;
    bgContractSyncSigRef.current = sig;

    let cancelled = false;
    const runBgSync = () => {
      if (cancelled) return;
      const curState = chatAppStateRef.current;
      const curPhone = curState.showbizPhone || createDefaultShowbizPhoneState();
      const synced = syncContractsAndBrandStockWithStory(curState, curPhone);
      if (!synced.changed) return;
      onUpdateShowbizPhone((prev) => {
        const fresh = syncContractsAndBrandStockWithStory(
          chatAppStateRef.current,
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
      if (!isInitial && synced.newlyAddedOffers.length > 0) {
        if (storyContractToastTimerRef.current !== null) {
          window.clearTimeout(storyContractToastTimerRef.current);
        }
        setStoryContractToast({
          offer: synced.newlyAddedOffers[0],
          count: synced.newlyAddedOffers.length,
        });
        storyContractToastTimerRef.current = window.setTimeout(() => {
          setStoryContractToast(null);
          storyContractToastTimerRef.current = null;
        }, 6000);
      }
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      const idleId = win.requestIdleCallback(runBgSync, { timeout: 650 });
      return () => {
        cancelled = true;
        win.cancelIdleCallback?.(idleId);
      };
    }
    const timer = win.setTimeout(runBgSync, 280);
    return () => {
      cancelled = true;
      win.clearTimeout(timer);
    };
  }, [
    canUseShowbizPhoneUi,
    isHydrated,
    isGenerating,
    streamingText,
    activeUtility,
    appState.activeSlotId,
    appState.turns,
    appState.showbizPhone?.creatorStats?.instaFollowers,
    appState.showbizPhone?.creatorStats?.youtubeSubscribers,
    appState.showbizPhone?.creatorStats?.spotifyMonthlyListeners,
    appState.showbizPhone?.economy?.companyFounded,
    appState.showbizPhone?.economy?.contracts?.length,
    appState.showbizPhone?.economy?.lastContractsSyncTurnCount,
    onUpdateShowbizPhone,
  ]);

  // 2-way avatar sync between Ảnh NV/NPC (PortraitBank) and Điện thoại Showbiz + auto-fetch real photos for story NPCs
  const [fetchingRealNpcAvatars, setFetchingRealNpcAvatars] = useState(false);
  const autoFetchedNpcKeysRef = useRef<Set<string>>(new Set());
  const bgNpcAvatarFetchRunningRef = useRef<boolean>(false);

  const applyFetchedNpcAvatars = useCallback(
    (foundMap: Record<string, string>) => {
      if (Object.keys(foundMap).length === 0) return;
      const canReplace = (val?: string) =>
        !val || !val.trim() || isMzstaticAlbumCoverUrl(val);
      onUpdatePortraitBank((prev) => {
        let changed = false;
        const nextPortraits = (prev.portraits || []).map((p) => {
          if (!canReplace(p.imageData)) return p;
          const pk = normalizeCharacterKey(p.name);
          const url = pk ? foundMap[pk] : undefined;
          if (!url || isMzstaticAlbumCoverUrl(url) || url === p.imageData) {
            return p;
          }
          changed = true;
          return { ...p, imageData: url, updatedAt: Date.now() };
        });
        return changed ? { ...prev, portraits: nextPortraits } : prev;
      });
      onUpdateShowbizPhone?.((prev) => {
        const nextMap: Record<string, string> = {
          ...(prev.artistAvatarUrls || {}),
        };
        let mapChanged = false;
        for (const [k, url] of Object.entries(foundMap)) {
          if (canReplace(nextMap[k]) && !isMzstaticAlbumCoverUrl(url) && nextMap[k] !== url) {
            nextMap[k] = url;
            mapChanged = true;
          }
        }
        let contactsChanged = false;
        const nextContacts = (prev.contacts || []).map((c) => {
          if (!canReplace(c.avatarData)) return c;
          const ck = normalizeCharacterKey(c.name);
          const url = ck ? nextMap[ck] : undefined;
          if (!url || isMzstaticAlbumCoverUrl(url) || url === c.avatarData) {
            return c;
          }
          contactsChanged = true;
          return { ...c, avatarData: url };
        });
        if (!mapChanged && !contactsChanged) return prev;
        return {
          ...prev,
          artistAvatarUrls: nextMap,
          ...(contactsChanged ? { contacts: nextContacts } : {}),
        };
      });
    },
    [onUpdatePortraitBank, onUpdateShowbizPhone],
  );

  // Automatic 2-way sync + background real-photo fetch whenever new NPC cards appear or Ảnh NV/NPC opens
  const missingPortraitSignature = useMemo(() => {
    const missingKeys = (portraitBank?.portraits || [])
      .filter(
        (p) =>
          !p.isMc &&
          (!p.imageData?.trim() || isMzstaticAlbumCoverUrl(p.imageData)) &&
          !isInvalidNpcPortrait(p),
      )
      .map((p) => normalizeCharacterKey(p.name))
      .filter(Boolean)
      .sort();
    return `${activeUtility === 'portraits' ? 'open' : 'bg'}|${missingKeys.join(',')}`;
  }, [activeUtility, portraitBank?.portraits]);

  const lastTwoWayAvatarSyncSigRef = useRef<string>('');

  useEffect(() => {
    if (!isHydrated) return;
    if (isGenerating || Boolean(streamingText)) return;
    const curState = chatAppStateRef.current;
    const curBank = curState.portraitBank;
    const curPhone = curState.showbizPhone || createDefaultShowbizPhoneState();

    // Step 1: Immediate 2-way avatar copy (deduped per snapshot signature to prevent any ping-pong re-runs)
    const bankSig = (curBank?.portraits || [])
      .map((p) => `${p.id}:${p.imageData ? p.imageData.length : 0}:${p.imageData ? p.imageData.slice(0, 18) : ''}`)
      .join('|');
    const phoneAvatarEntries = Object.entries(curPhone.artistAvatarUrls || {});
    const phoneSig = `${phoneAvatarEntries.length}:${curPhone.customMcAvatarData?.length || 0}:${(curPhone.contacts || []).filter((c) => Boolean(c.avatarData)).length}`;
    const twoWaySig = `${bankSig}#${phoneSig}`;

    let effectivePortraits = curBank?.portraits || [];
    if (lastTwoWayAvatarSyncSigRef.current !== twoWaySig) {
      lastTwoWayAvatarSyncSigRef.current = twoWaySig;
      const twoWay = syncAvatarsTwoWayBetweenPortraitBankAndPhone(
        curBank,
        curPhone,
      );
      effectivePortraits = twoWay.portraitBank.portraits || [];
      if (twoWay.bankChanged) {
        onUpdatePortraitBank(() => twoWay.portraitBank);
      } else if (twoWay.phoneChanged && onUpdateShowbizPhone) {
        onUpdateShowbizPhone(() => twoWay.phone);
      }
    }

    // Step 2: Fetch real human portraits from Wikipedia (3/wave, 150ms) for NPC cards without a portrait or still using legacy mzstatic album art
    const missingNames = effectivePortraits
      .filter((p) => {
        if (p.isMc || isInvalidNpcPortrait(p)) return false;
        if (p.imageData && p.imageData.trim() && !isMzstaticAlbumCoverUrl(p.imageData)) {
          return false;
        }
        const k = normalizeCharacterKey(p.name);
        return Boolean(k && !autoFetchedNpcKeysRef.current.has(k));
      })
      .map((p) => p.name.trim())
      .filter(Boolean);

    if (missingNames.length === 0 || bgNpcAvatarFetchRunningRef.current) return;

    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (cancelled || bgNpcAvatarFetchRunningRef.current) return;
      bgNpcAvatarFetchRunningRef.current = true;
      const batch = missingNames.slice(0, 24);
      for (const n of batch) {
        const k = normalizeCharacterKey(n);
        if (k) autoFetchedNpcKeysRef.current.add(k);
      }
      void batchFetchRealArtistAvatars(batch, {
        maxCount: 24,
        batchSize: 3,
        delayMs: 150,
        shouldStop: () => cancelled,
        onChunkFound: (chunkMap) => {
          applyFetchedNpcAvatars(chunkMap);
        },
      }).finally(() => {
        bgNpcAvatarFetchRunningRef.current = false;
      });
    }, activeUtility === 'portraits' ? 120 : 600);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    isHydrated,
    isGenerating,
    streamingText,
    activeUtility,
    missingPortraitSignature,
    applyFetchedNpcAvatars,
    onUpdatePortraitBank,
    onUpdateShowbizPhone,
  ]);

  const handleAutoFetchRealNpcAvatars = useCallback(async () => {
    if (fetchingRealNpcAvatars) return;
    setFetchingRealNpcAvatars(true);
    try {
      const curState = chatAppStateRef.current;
      const curBank = curState.portraitBank;
      const curPhone = curState.showbizPhone || createDefaultShowbizPhoneState();

      // 1. Sync any existing images 2-way between Showbiz Phone & Ảnh NV/NPC first
      const twoWay = syncAvatarsTwoWayBetweenPortraitBankAndPhone(
        curBank,
        curPhone,
      );
      if (twoWay.bankChanged) {
        onUpdatePortraitBank(() => twoWay.portraitBank);
      } else if (twoWay.phoneChanged && onUpdateShowbizPhone) {
        onUpdateShowbizPhone(() => twoWay.phone);
      }

      // 2. Fetch real human portraits from Wikipedia for NPC cards missing an image or still holding mzstatic.com album art
      const missingNames = (twoWay.portraitBank.portraits || [])
        .filter(
          (p) =>
            !p.isMc &&
            !isInvalidNpcPortrait(p) &&
            (!(p.imageData && p.imageData.trim()) ||
              isMzstaticAlbumCoverUrl(p.imageData)),
        )
        .map((p) => p.name.trim())
        .filter(Boolean);

      if (missingNames.length === 0) {
        onNotify?.(
          twoWay.syncedCount > 0
            ? `Đã đồng bộ 2 chiều ${twoWay.syncedCount} ảnh giữa Ảnh NV/NPC và Điện thoại Showbiz.`
            : 'Tất cả thẻ NPC hiện đã có ảnh chân dung.',
          'info',
        );
        return;
      }

      const foundMap = await batchFetchRealArtistAvatars(missingNames, {
        maxCount: 42,
        batchSize: 3,
        delayMs: 150,
        forceRetryMisses: true,
        onChunkFound: (chunkMap) => {
          applyFetchedNpcAvatars(chunkMap);
        },
      });
      for (const n of missingNames.slice(0, 42)) {
        const k = normalizeCharacterKey(n);
        if (k) autoFetchedNpcKeysRef.current.add(k);
      }
      const fetchedCount = Object.keys(foundMap).length;
      if (fetchedCount > 0 || twoWay.syncedCount > 0) {
        applyFetchedNpcAvatars(foundMap);
        const parts: string[] = [];
        if (twoWay.syncedCount > 0) {
          parts.push(`đồng bộ ${twoWay.syncedCount} ảnh sẵn có`);
        }
        if (fetchedCount > 0) {
          parts.push(`tải mới ${fetchedCount} ảnh chân dung thật (0 KB) từ Wikipedia`);
        }
        onNotify?.(
          `Đã ${parts.join(' và ')} và lưu vĩnh viễn vào save.`,
          'info',
        );
      } else {
        onNotify?.(
          'Không tìm thấy ảnh chân dung Wikipedia mới cho các NPC còn thiếu (NPC hư cấu có thể vẽ AI hoặc tự tải ảnh lên).',
          'info',
        );
      }
    } finally {
      setFetchingRealNpcAvatars(false);
    }
  }, [
    fetchingRealNpcAvatars,
    applyFetchedNpcAvatars,
    onNotify,
    onUpdatePortraitBank,
    onUpdateShowbizPhone,
  ]);

  const handleBridgeShowbizToStory = useCallback(
    (storyPrompt: string, options?: { autoSend?: boolean }) => {
      const cleanPrompt = String(storyPrompt || '').trim();
      if (!cleanPrompt) return;
      // Optimistic UI: close phone immediately on Frame 1 before triggering story turn / state persistence
      closeUtilityScreen();
      if (options?.autoSend) {
        if (!isGenerating) {
          onNotify?.(
            'Đã đưa nội dung từ Điện thoại Showbiz vào truyện chính và gửi thẳng tới model chính văn.',
            'info',
          );
          requestAnimationFrame(() => {
            window.setTimeout(() => {
              onSendTurn(cleanPrompt);
            }, 0);
          });
          return;
        }
        window.setTimeout(() => {
          chatInputRef.current?.appendText(cleanPrompt, '\n\n', { focus: true });
          onNotify?.(
            'Model chính văn đang tạo lượt hiện tại — đã chèn sẵn vào khung nhập truyện để gửi ngay khi xong.',
            'info',
          );
        }, 0);
        return;
      }
      requestAnimationFrame(() => {
        window.setTimeout(() => {
          chatInputRef.current?.appendText(cleanPrompt, '\n\n', { focus: true });
          onNotify?.(
            'Đã đưa bài đăng MXH sang khung nhập truyện. Bạn có thể chỉnh nhẹ hoặc bấm Gửi ngay.',
            'info',
          );
        }, 0);
      });
    },
    [closeUtilityScreen, isGenerating, onNotify, onSendTurn],
  );

  const handleAdvanceStoryClock = useCallback(
    (
      deltaMinutes: number,
      reason: string,
    ): { prevLabel: string; nextLabel: string } | null => {
      const safeDelta = Math.max(15, Math.round(deltaMinutes || 0));
      const baseClock = normalizeStoryClock(memoryConfig.storyClock);
      const nextClock = {
        ...addMinutesToClock(baseClock, safeDelta),
        lastDeltaMinutes: safeDelta,
        lastReason: reason || 'Hoàn thành lịch trình Showbiz',
      };
      const prevLabel = formatStoryClock(baseClock).shortDateTime;
      const nextLabel = formatStoryClock(nextClock).shortDateTime;
      onUpdateMemory((prev) => {
        const cur = normalizeStoryClock(prev.storyClock);
        const advanced = addMinutesToClock(cur, safeDelta);
        return {
          ...prev,
          storyClock: {
            ...advanced,
            lastDeltaMinutes: safeDelta,
            lastReason: reason || 'Hoàn thành lịch trình Showbiz',
          },
        };
      });
      if (onUpdateShowbizPhone) {
        onUpdateShowbizPhone((prevPhone) => {
          const curState = chatAppStateRef.current;
          const nextStateForSync: ArkState = {
            ...curState,
            memory: {
              ...curState.memory,
              storyClock: nextClock,
            },
          };
          const synced = syncShowbizPhoneWithStoryClockAndState(
            nextStateForSync,
            prevPhone,
          );
          return synced.changed ? synced.nextPhone : prevPhone;
        });
      }
      return { prevLabel, nextLabel };
    },
    [memoryConfig.storyClock, onUpdateMemory, onUpdateShowbizPhone],
  );

  const isUtilityScreenOpen = activeUtility !== 'none';

  // Restore saved scroll position when switching pages OR returning from a utility sub-screen;
  // only scroll to top when creating a brand-new turn/page
  useLayoutEffect(() => {
    hydrateSavedPageScrollPositions();

    const wasUtilityOpen = prevUtilityOpenRef.current;
    prevUtilityOpenRef.current = isUtilityScreenOpen;

    if (isUtilityScreenOpen) {
      return;
    }

    const returningFromUtility = wasUtilityOpen && !isUtilityScreenOpen;
    const prevKey = prevPageScrollKeyRef.current;
    const prevLen = prevTurnsLengthRef.current;
    const currentTurns = turnsRef.current;

    const isNewlyCreatedTurn =
      navigationIntentRef.current === 'new_turn' ||
      (prevKey !== null &&
        Boolean(currentTurnId) &&
        !seenTurnIdsRef.current.has(currentTurnId) &&
        currentTurns.length > prevLen &&
        safePage === currentTurns.length - 1);

    for (const t of currentTurns) {
      if (t.id) seenTurnIdsRef.current.add(t.id);
    }
    prevTurnsLengthRef.current = currentTurns.length;

    if (prevKey === pageScrollKey && !returningFromUtility) {
      return;
    }

    // Cancel any leftover restore work from intermediate pages and claim a fresh sequence token
    invalidateActiveRestore();
    const mySeq = restoreSeqRef.current;

    activePageScrollKeyRef.current = pageScrollKey;
    prevPageScrollKeyRef.current = pageScrollKey;
    const intent = navigationIntentRef.current;
    const scrollBeforeSwitch = lastScrollBeforeSwitchRef.current;
    navigationIntentRef.current = null;

    if (!pageScrollKey) {
      lastScrollBeforeSwitchRef.current = null;
      if (restoreSeqRef.current === mySeq) {
        isRestoringScrollRef.current = false;
      }
      return;
    }

    const getReadingFrameTopY = (): number => {
      const el = readingFrameRef.current;
      if (!el) return 0;
      const rect = el.getBoundingClientRect();
      return Math.max(0, Math.round(rect.top + getDocumentScrollY() - 16));
    };

    let targetY: number | null = null;
    let shouldResetToTop = false;
    let useSmoothScroll = false;

    if (isNewlyCreatedTurn) {
      targetY = 0;
      shouldResetToTop = true;
      lastScrollBeforeSwitchRef.current = 0;
      savePageScrollPosition(pageScrollKey, 0, true);
    } else if (returningFromUtility) {
      const savedY = savedPageScrollPositions.get(pageScrollKey);
      targetY = typeof savedY === 'number' ? savedY : 0;
    } else if (prevKey === null) {
      // Fresh mount from another view (e.g., Mục -> Quay lại Truyện): restore saved offset or top
      const savedY = savedPageScrollPositions.get(pageScrollKey);
      targetY = typeof savedY === 'number' ? savedY : 0;
    } else if (intent === 'switch' || prevKey !== pageScrollKey) {
      // User switched pages via Trang trước / Trang sau / Chọn trang:
      // smoothly scroll to the top of the reading frame for that exact page
      targetY = getReadingFrameTopY();
      shouldResetToTop = true;
      useSmoothScroll = true;
      lastScrollBeforeSwitchRef.current = targetY;
      savePageScrollPosition(pageScrollKey, targetY, true);
    } else {
      if (restoreSeqRef.current === mySeq) {
        isRestoringScrollRef.current = false;
      }
      return;
    }

    isRestoringScrollRef.current = true;
    let cancelled = false;
    let rafId: number | null = null;
    let releaseRafId: number | null = null;
    let timeoutId: number | null = null;
    let resizeObserver: ResizeObserver | null = null;

    const isStale = () => cancelled || restoreSeqRef.current !== mySeq;

    const stopRestoring = () => {
      if (cancelled) return;
      cancelled = true;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (releaseRafId !== null) {
        cancelAnimationFrame(releaseRafId);
        releaseRafId = null;
      }
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
        timeoutId = null;
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
        resizeObserver = null;
      }
      window.removeEventListener('wheel', onUserInteract);
      window.removeEventListener('touchstart', onUserInteract);
      window.removeEventListener('pointerdown', onUserInteract);
      window.removeEventListener('keydown', onUserInteract);
      if (cancelActiveRestoreRef.current === stopRestoring) {
        cancelActiveRestoreRef.current = null;
      }
      // Only unlock scroll recording if no newer navigation sequence has taken over
      if (restoreSeqRef.current === mySeq) {
        isRestoringScrollRef.current = false;
        lastScrollBeforeSwitchRef.current = null;
      }
    };

    const onUserInteract = (ev: Event) => {
      if (isStale()) return;
      const target = ev.target;
      if (
        target instanceof Element &&
        target.closest('[data-pagination-nav="true"]')
      ) {
        // Let the pagination button's click handler snapshot & advance restoreSeqRef cleanly
        return;
      }
      stopRestoring();
    };

    cancelActiveRestoreRef.current = stopRestoring;

    const applyTargetScroll = (): boolean => {
      if (isStale() || targetY === null) return true;
      const resolvedTarget = useSmoothScroll ? getReadingFrameTopY() : targetY;
      const maxScroll = getMaxDocumentScrollY();
      const clamped = Math.min(resolvedTarget, maxScroll);
      window.scrollTo({
        top: clamped,
        behavior: useSmoothScroll ? 'smooth' : 'auto',
      });
      return shouldResetToTop || maxScroll >= resolvedTarget - 2;
    };

    const scheduleRelease = () => {
      if (isStale()) return;
      if (releaseRafId !== null) {
        cancelAnimationFrame(releaseRafId);
      }
      releaseRafId = requestAnimationFrame(() => {
        releaseRafId = null;
        if (isStale()) return;
        stopRestoring();
      });
    };

    const reachedTarget = applyTargetScroll();

    if (reachedTarget) {
      scheduleRelease();
    } else {
      window.addEventListener('wheel', onUserInteract, { passive: true });
      window.addEventListener('touchstart', onUserInteract, { passive: true });
      window.addEventListener('pointerdown', onUserInteract, { passive: true });
      window.addEventListener('keydown', onUserInteract, { passive: true });

      rafId = requestAnimationFrame(() => {
        rafId = null;
        if (isStale()) return;
        if (applyTargetScroll()) {
          scheduleRelease();
        }
      });

      if (typeof ResizeObserver !== 'undefined' && document.body) {
        resizeObserver = new ResizeObserver(() => {
          if (isStale()) return;
          if (applyTargetScroll()) {
            scheduleRelease();
          }
        });
        resizeObserver.observe(document.body);
      }

      timeoutId = window.setTimeout(() => {
        timeoutId = null;
        if (isStale()) return;
        applyTargetScroll();
        stopRestoring();
      }, 600);
    }

    return () => {
      stopRestoring();
    };
  }, [
    pageScrollKey,
    currentTurnId,
    safePage,
    turns.length,
    isUtilityScreenOpen,
    invalidateActiveRestore,
  ]);

  const navigateToPage = useCallback(
    (targetPage: number) => {
      if (!turns.length) return;
      const clampedTarget = Math.min(Math.max(0, targetPage), turns.length - 1);
      if (clampedTarget === safePage) {
        if (activeUtilityRef.current !== 'none') {
          setActiveUtility('none');
        }
        return;
      }

      // Capture leaving page's scroll right at click time BEFORE switching page (only when actually reading story)
      const isReadingStory = activeUtilityRef.current === 'none';
      const currentY = getDocumentScrollY();
      const wasRestoring = isRestoringScrollRef.current;
      const curKey = activePageScrollKeyRef.current;

      // Immediately increment restoreSeqRef & cancel all pending rAF / setTimeout / ResizeObserver from previous click
      invalidateActiveRestore();

      // Save leaving page's scroll position before leaving (don't overwrite with utility screen scroll)
      if (
        isReadingStory &&
        curKey &&
        (!wasRestoring || !savedPageScrollPositions.has(curKey))
      ) {
        savePageScrollPosition(curKey, currentY, true);
      }

      // Maintain fallback scroll anchor across rapid page bursts so short intermediate pages don't reset scroll to 0
      if (isReadingStory) {
        if (!wasRestoring || lastScrollBeforeSwitchRef.current === null) {
          lastScrollBeforeSwitchRef.current = currentY;
        } else if (currentY > 0) {
          lastScrollBeforeSwitchRef.current = currentY;
        }
      } else {
        lastScrollBeforeSwitchRef.current = 0;
      }

      isRestoringScrollRef.current = true;
      navigationIntentRef.current = 'switch';

      setActiveUtility('none');
      setEditingUserIdx(null);
      setEditingAiIdx(null);
      onPageChange(clampedTarget);
    },
    [invalidateActiveRestore, onPageChange, safePage, turns.length],
  );

  const jumpToMatch = (dir: -1 | 1) => {
    if (!storyMatches.length) return;
    if (currentMatchPos === -1) {
      const target =
        dir === 1
          ? storyMatches.find((m) => m.turnIndex > safePage) || storyMatches[0]
          : [...storyMatches].reverse().find((m) => m.turnIndex < safePage) ||
            storyMatches[storyMatches.length - 1];
      navigateToPage(target.turnIndex);
    } else {
      const nextPos =
        (currentMatchPos + dir + storyMatches.length) % storyMatches.length;
      navigateToPage(storyMatches[nextPos].turnIndex);
    }
  };

  const stepPage = useCallback(
    (delta: -1 | 1) => {
      if (turnsRef.current.length <= 1) return;
      invalidateActiveRestore();
      isRestoringScrollRef.current = true;
      navigationIntentRef.current = 'switch';
      setActiveUtility('none');
      setEditingUserIdx(null);
      setEditingAiIdx(null);
      onPageChange((prevPage, total) => {
        if (total <= 1) return 0;
        return Math.min(Math.max(0, prevPage + delta), total - 1);
      });
    },
    [invalidateActiveRestore, onPageChange],
  );

  const handlePrev = () => {
    stepPage(-1);
  };

  const handleNext = () => {
    stepPage(1);
  };

  const handleSubmit = useCallback(
    (trimmed: string, captionOverride?: string) => {
      if (isGenerating || submitLockRef.current) return;
      if (!trimmed && pendingImages.length === 0) {
        onSendTurn('', captionOverride);
        return;
      }
      submitLockRef.current = true;
      window.setTimeout(() => {
        submitLockRef.current = false;
      }, 350);
      const currentY = getDocumentScrollY();
      const wasRestoring = isRestoringScrollRef.current;
      const curKey = activePageScrollKeyRef.current;
      invalidateActiveRestore();
      if (curKey && (!wasRestoring || !savedPageScrollPositions.has(curKey))) {
        savePageScrollPosition(curKey, currentY, true);
      }
      navigationIntentRef.current = 'new_turn';
      onSendTurn(trimmed, captionOverride);
    },
    [invalidateActiveRestore, isGenerating, onSendTurn, pendingImages.length],
  );

  const isStreamingCurrentPage =
    isGenerating &&
    (streamingTurnId
      ? Boolean(currentTurnId) && streamingTurnId === currentTurnId
      : streamingTurnIndex === safePage);

  const effectiveAssistantText = isStreamingCurrentPage
    ? streamingText
    : showRawTags && currentTurn?.rawAssistant
      ? currentTurn.rawAssistant
      : currentTurn?.assistant || '';

  const prevTurnFootballOvr = useMemo(() => {
    if (safePage <= 0) return undefined;
    const prevTurn = turns[safePage - 1];
    if (!prevTurn) return undefined;
    return (
      extractFootballOvrFromText(
        prevTurn.assistant || prevTurn.rawAssistant,
      ) ?? prevTurn.mvuState?.football?.ovr
    );
  }, [turns, safePage]);

  const isFootballWorld = appState.world?.genre === 'football';
  const normalizedEffectiveAssistantText = useMemo(() => {
    if (isStreamingCurrentPage || !effectiveAssistantText) {
      return effectiveAssistantText;
    }
    if (
      !isFootballWorld &&
      !/EA\s*(?:SPORTS\s*)?FC\s*26/i.test(effectiveAssistantText)
    ) {
      return effectiveAssistantText;
    }
    return normalizeFootballLevelUpHud(
      effectiveAssistantText,
      prevTurnFootballOvr,
      {
        knownSyncedOvr: currentTurn?.mvuState?.football?.ovr,
      },
    ).text;
  }, [
    isStreamingCurrentPage,
    effectiveAssistantText,
    isFootballWorld,
    prevTurnFootballOvr,
    currentTurn?.mvuState?.football?.ovr,
  ]);

  const parsedAi = useMemo(
    () =>
      parseStoryTurnStream(
        normalizedEffectiveAssistantText,
        showRawTags,
        isStreamingCurrentPage,
      ),
    [normalizedEffectiveAssistantText, showRawTags, isStreamingCurrentPage],
  );

  // Track manual draft/preset expand state; auto-collapse the instant main story begins
  const [draftOpenOverride, setDraftOpenOverride] = useState<boolean | null>(
    null,
  );
  const prevHasMainStoryRef = useRef<boolean>(parsedAi.hasMainStory);
  const aiArticleRef = useRef<HTMLElement | null>(null);
  const draftPreviewRef = useRef<HTMLDivElement | null>(null);
  const autoFollowRef = useRef<boolean>(true);
  const isUserTouchingRef = useRef<boolean>(false);
  const touchStartYRef = useRef<number | null>(null);
  const touchMovedUpwardRef = useRef<boolean>(false);
  const lastScrollYRef = useRef<number>(0);
  const ignoreScrollUntilRef = useRef<number>(0);
  const [showScrollToBottomBtn, setShowScrollToBottomBtn] = useState(false);

  const STREAM_NEAR_BOTTOM_PX = 100;
  const STREAM_BOTTOM_COMFORT_OFFSET_PX = 84;

  const getDistanceToStreamBottom = useCallback((): number => {
    if (typeof window === 'undefined') return 0;
    const curY = getDocumentScrollY();
    const docDistFromBottom = Math.max(0, getMaxDocumentScrollY() - curY);
    const el = aiArticleRef.current;
    if (!el) return docDistFromBottom;
    const rect = el.getBoundingClientRect();
    const articleDistFromViewport = Math.max(
      0,
      rect.bottom - (window.innerHeight - STREAM_BOTTOM_COMFORT_OFFSET_PX),
    );
    return Math.min(docDistFromBottom, articleDistFromViewport);
  }, []);

  const handleJumpToStreamBottom = useCallback(() => {
    if (typeof window === 'undefined') return;
    const el = aiArticleRef.current;
    const maxDocY = getMaxDocumentScrollY();
    let targetY = maxDocY;
    if (el) {
      const rect = el.getBoundingClientRect();
      const desiredY =
        getDocumentScrollY() +
        (rect.bottom - (window.innerHeight - STREAM_BOTTOM_COMFORT_OFFSET_PX));
      targetY = Math.max(0, Math.min(maxDocY, Math.round(desiredY)));
    }
    autoFollowRef.current = true;
    touchMovedUpwardRef.current = false;
    setShowScrollToBottomBtn(false);
    lastScrollYRef.current = targetY;
    ignoreScrollUntilRef.current = performance.now() + 450;
    window.scrollTo({
      top: targetY,
      behavior: 'smooth',
    });
  }, []);

  // Reset all per-page transient UI states whenever active page or turn identity changes
  // so editing drafts, modals, or prompt previews can NEVER bleed across pages after switch/delete.
  useEffect(() => {
    setEditingUserIdx(null);
    setEditingAiIdx(null);
    setQuickCharacterName(null);
    setDraftOpenOverride(null);
    setAiSuggestions([]);
    setAiSuggestionError(null);
    setShowScrollToBottomBtn(false);
    prevHasMainStoryRef.current = false;
  }, [safePage, currentTurnId, streamingTurnIndex, streamingTurnId]);

  useEffect(() => {
    if (!prevHasMainStoryRef.current && parsedAi.hasMainStory && !showRawTags) {
      // Automatically collapse open preset/draft blocks as soon as main narrative begins
      setDraftOpenOverride(false);
    }
    prevHasMainStoryRef.current = parsedAi.hasMainStory;
  }, [parsedAi.hasMainStory, showRawTags]);

  // User-first scroll & touch observer during streaming:
  // - Immediately pauses auto-follow the moment the user swipes/wheels/scrolls upward (never fights mobile touch)
  // - Only resumes auto-follow when the user scrolls back within <= 100px of the bottom
  useEffect(() => {
    if (!isStreamingCurrentPage || isUtilityScreenOpen) {
      autoFollowRef.current = true;
      isUserTouchingRef.current = false;
      touchStartYRef.current = null;
      touchMovedUpwardRef.current = false;
      setShowScrollToBottomBtn(false);
      return;
    }

    const initialNearBottom =
      getDistanceToStreamBottom() <= STREAM_NEAR_BOTTOM_PX;
    autoFollowRef.current = initialNearBottom;
    setShowScrollToBottomBtn(!initialNearBottom);
    lastScrollYRef.current = getDocumentScrollY();

    const pauseAutoFollow = () => {
      if (autoFollowRef.current) {
        autoFollowRef.current = false;
      }
      if (getDistanceToStreamBottom() > 24) {
        setShowScrollToBottomBtn(true);
      }
    };

    const handleTouchStart = (ev: TouchEvent) => {
      isUserTouchingRef.current = true;
      touchMovedUpwardRef.current = false;
      touchStartYRef.current = ev.touches[0]?.clientY ?? null;
    };

    const handleTouchMove = (ev: TouchEvent) => {
      const startY = touchStartYRef.current;
      const curTouchY = ev.touches[0]?.clientY;
      if (startY !== null && typeof curTouchY === 'number') {
        // Finger moving downward on screen = scrolling content UP to read earlier text
        if (curTouchY - startY > 6) {
          touchMovedUpwardRef.current = true;
          pauseAutoFollow();
        }
      }
    };

    const handleTouchEnd = () => {
      const wasUpwardGesture = touchMovedUpwardRef.current;
      isUserTouchingRef.current = false;
      touchStartYRef.current = null;
      touchMovedUpwardRef.current = false;
      const dist = getDistanceToStreamBottom();
      if (!wasUpwardGesture && !autoFollowRef.current && dist <= STREAM_NEAR_BOTTOM_PX) {
        autoFollowRef.current = true;
        setShowScrollToBottomBtn(false);
      } else if (!autoFollowRef.current && dist > STREAM_NEAR_BOTTOM_PX) {
        setShowScrollToBottomBtn(true);
      }
    };

    const handleWheel = (ev: WheelEvent) => {
      if (ev.deltaY < 0) {
        pauseAutoFollow();
      }
    };

    let scrollRafId: number | null = null;
    const runScrollCheck = () => {
      scrollRafId = null;
      const curY = getDocumentScrollY();
      const prevY = lastScrollYRef.current;
      lastScrollYRef.current = curY;

      // Ignore scroll events triggered by our own programmatic auto-scroll step
      if (performance.now() < ignoreScrollUntilRef.current) {
        return;
      }

      const dist = getDistanceToStreamBottom();

      // Any upward manual scroll immediately pauses auto-follow
      if (curY < prevY - 4) {
        autoFollowRef.current = false;
        setShowScrollToBottomBtn(dist > 24);
        return;
      }

      // If user scrolled down or dragged scrollbar back near the bottom (<= 100px), re-enable auto-follow
      if (!autoFollowRef.current) {
        if (dist <= STREAM_NEAR_BOTTOM_PX && !isUserTouchingRef.current) {
          autoFollowRef.current = true;
          setShowScrollToBottomBtn(false);
        } else {
          setShowScrollToBottomBtn(dist > STREAM_NEAR_BOTTOM_PX);
        }
      } else if (dist > STREAM_NEAR_BOTTOM_PX + 40) {
        // User left the bottom (e.g. scrollbar jump) without upward delta
        autoFollowRef.current = false;
        setShowScrollToBottomBtn(true);
      }
    };

    const handleScroll = () => {
      if (scrollRafId !== null) return;
      scrollRafId = window.requestAnimationFrame(runScrollCheck);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('touchcancel', handleTouchEnd, { passive: true });
    window.addEventListener('wheel', handleWheel, { passive: true });

    return () => {
      if (scrollRafId !== null) window.cancelAnimationFrame(scrollRafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchcancel', handleTouchEnd);
      window.removeEventListener('wheel', handleWheel);
    };
  }, [isStreamingCurrentPage, isUtilityScreenOpen, getDistanceToStreamBottom]);

  // Smooth rAF-driven scroll-follow while streaming (strictly only when near bottom & user is not touching/scrolled up)
  useEffect(() => {
    if (!isStreamingCurrentPage || isUtilityScreenOpen) return;
    const rafId = requestAnimationFrame(() => {
      if (parsedAi.inDraftPhase && draftPreviewRef.current) {
        const draftEl = draftPreviewRef.current;
        const draftDist =
          draftEl.scrollHeight - draftEl.scrollTop - draftEl.clientHeight;
        if (draftDist <= STREAM_NEAR_BOTTOM_PX) {
          draftEl.scrollTop = draftEl.scrollHeight;
        }
        return;
      }

      if (isUserTouchingRef.current) {
        return;
      }

      if (!autoFollowRef.current) {
        const dist = getDistanceToStreamBottom();
        if (dist > STREAM_NEAR_BOTTOM_PX) {
          setShowScrollToBottomBtn(true);
        }
        return;
      }

      if (aiArticleRef.current) {
        const rect = aiArticleRef.current.getBoundingClientRect();
        const bottomGap =
          rect.bottom - (window.innerHeight - STREAM_BOTTOM_COMFORT_OFFSET_PX);
        // If viewport has drifted far above the bottom, pause auto-follow instead of yanking the user down
        if (bottomGap > STREAM_NEAR_BOTTOM_PX + 80) {
          autoFollowRef.current = false;
          setShowScrollToBottomBtn(true);
          return;
        }
        if (bottomGap > 4) {
          const gentleStep = Math.min(
            bottomGap,
            Math.max(2, Math.ceil(bottomGap * 0.3)),
          );
          const maxDocY = getMaxDocumentScrollY();
          const nextTop = Math.min(maxDocY, getDocumentScrollY() + gentleStep);
          lastScrollYRef.current = nextTop;
          ignoreScrollUntilRef.current = performance.now() + 120;
          window.scrollTo({
            top: nextTop,
            behavior: 'auto',
          });
        }
      }
    });
    return () => cancelAnimationFrame(rafId);
  }, [
    isStreamingCurrentPage,
    isUtilityScreenOpen,
    streamingText,
    parsedAi.inDraftPhase,
    getDistanceToStreamBottom,
  ]);

  const isDraftExpanded =
    draftOpenOverride !== null
      ? draftOpenOverride
      : isStreamingCurrentPage && parsedAi.inDraftPhase;

  const cultivationProfile = memoryConfig.cultivation?.enabled
    ? memoryConfig.cultivation
    : undefined;
  const cultivationDisplay = cultivationProfile
    ? getCultivationDisplayInfo(cultivationProfile)
    : null;
  const cultivationRealmTheme = cultivationProfile
    ? getRealmVisualTheme(cultivationProfile)
    : null;
  const cultivationConstitution = cultivationProfile
    ? normalizeConstitutionState(
        cultivationProfile.constitution,
        cultivationProfile.systemKind,
        cultivationProfile.realmIndex,
      )
    : null;

  const rankingIntelLocationStatus = useMemo(() => {
    const recentTurn = turns[turns.length - 1] || currentTurn;
    const recentText = recentTurn
      ? splitNarrativeAndMeta(recentTurn.assistant || '', false).mainText
      : '';
    return detectRankingIntelLocation({
      characterStates: memoryConfig.characterStates,
      mcName,
      recentTurnText: recentText,
      worldSetting: appState.world?.setting,
    });
  }, [
    turns,
    currentTurn,
    memoryConfig.characterStates,
    mcName,
    appState.world?.setting,
  ]);

  const portraitCountSummary = useMemo(() => {
    const list = portraitBank?.portraits || [];
    const withImg = list.filter((p) => Boolean(p.imageData)).length;
    const autoText = portraitBank?.autoGenerateOnAppear
      ? 'Tự sinh ngầm: Bật'
      : 'Tự sinh ngầm: Tắt';
    return `${withImg}/${list.length} có ảnh · ${autoText}`;
  }, [portraitBank]);

  const mcNameKey = useMemo(
    () => normalizeCharacterKey(mcName || ''),
    [mcName],
  );

  const knownCharacterKeys = useMemo(() => {
    const keys = new Set<string>();
    const add = (raw?: string, isMcFlag = false) => {
      const clean = isMcFlag ? String(raw || '').trim() : sanitizeCharacterName(raw || '') || '';
      if (!clean) return;
      const k = normalizeCharacterKey(clean);
      if (k && k.length >= 2) keys.add(k);
    };
    add(mcName, true);
    for (const n of npcs || []) add(n.name);
    for (const p of portraitBank?.portraits || []) {
      if (!isInvalidNpcPortrait(p)) add(p.name, Boolean(p.isMc));
    }
    for (const s of memoryConfig?.characterStates || []) {
      if (!isInvalidNpcState(s)) add(s.name, Boolean(s.isMc));
    }
    return keys;
  }, [mcName, memoryConfig?.characterStates, npcs, portraitBank?.portraits]);

  const quickCharacterInfo = useMemo(() => {
    if (!quickCharacterName) return null;
    const targetKey = normalizeCharacterKey(quickCharacterName);
    const celeb = lookupKnownCelebrityProfile(quickCharacterName);
    const celebKey = celeb ? normalizeCharacterKey(celeb.canonicalName) : '';
    const matchesName = (candidate?: string) => {
      const k = normalizeCharacterKey(candidate || '');
      if (!k) return false;
      return k === targetKey || (Boolean(celebKey) && k === celebKey);
    };

    const portrait = (portraitBank?.portraits || []).find((p) =>
      matchesName(p.name),
    );
    const npc = (npcs || []).find((n) => matchesName(n.name));
    const stateSnap = (memoryConfig?.characterStates || []).find((s) =>
      matchesName(s.name),
    );
    const isMc = Boolean(
      portrait?.isMc ||
        stateSnap?.isMc ||
        (mcNameKey && targetKey === mcNameKey),
    );

    const displayName =
      portrait?.name || npc?.name || stateSnap?.name || celeb?.canonicalName || quickCharacterName;
    const role =
      portrait?.role || npc?.role || celeb?.role || (isMc ? 'Nhân vật chính' : 'Nhân vật');
    const birthday =
      portrait?.birthday || npc?.birthday || celeb?.birthday || '';
    const age =
      portrait?.age ||
      npc?.age ||
      computeAgeFromBirthday(birthday, memoryConfig?.storyClock) ||
      '';
    const ageBirthLabel = formatAgeBirthdayLabel(age, birthday);
    const fashionStyle =
      portrait?.fashionStyle || npc?.fashionStyle || celeb?.fashionStyle || '';
    const appearance =
      portrait?.appearance || npc?.appearance || celeb?.appearance || npc?.desc || '';
    const personality =
      portrait?.personality || npc?.personality || celeb?.personality || '';
    const relationships =
      portrait?.relationships || npc?.relationships || celeb?.relationships || '';
    const signature =
      portrait?.signature || npc?.signature || celeb?.signature || '';

    return {
      displayName,
      isMc,
      role,
      age,
      birthday,
      ageBirthLabel,
      fashionStyle,
      appearance,
      personality,
      relationships,
      signature,
      portrait,
      stateSnap,
    };
  }, [
    mcNameKey,
    memoryConfig?.characterStates,
    memoryConfig?.storyClock,
    npcs,
    portraitBank?.portraits,
    quickCharacterName,
  ]);

  const storyClockState = useMemo(
    () => normalizeStoryClock(memoryConfig.storyClock),
    [memoryConfig.storyClock],
  );
  const formattedStoryClock = useMemo(
    () => formatStoryClock(storyClockState),
    [storyClockState],
  );

  const memorySummarySubtitle = useMemo(() => {
    const parts: string[] = [];
    if (storyClockState.enabled) {
      parts.push(formattedStoryClock.shortDateTime);
    }
    if (memoryConfig.entries.length > 0) {
      parts.push(`${memoryConfig.entries.length} ký ức`);
    }
    if (memoryConfig.characterStates.length > 0) {
      parts.push(`${memoryConfig.characterStates.length} trạng thái`);
    }
    if (memoryConfig.rollingSummary?.content?.trim()) {
      parts.push('Có tóm tắt');
    }
    if (!memoryConfig.enabled) {
      return parts.length > 0
        ? `Đang tắt tiêm · ${parts.join(' · ')}`
        : 'Đang tắt tiêm ngữ cảnh';
    }
    return parts.length > 0
      ? parts.join(' · ')
      : 'Đồng hồ, sổ tay, trạng thái & tóm tắt';
  }, [memoryConfig, storyClockState.enabled, formattedStoryClock.shortDateTime]);

  const latestTurnId = turns[turns.length - 1]?.id || '';
  const currentTurnAssistantText = (currentTurn?.assistant || '').trim();
  const currentTurnSignature = `${turns.length}:${latestTurnId}:${safePage}:${currentTurn?.id || ''}:${currentTurnAssistantText.length}:${currentTurnAssistantText.slice(-64)}`;
  const prevSuggestionSignatureRef = useRef<string>(currentTurnSignature);
  const latestSuggestionSigRef = useRef<string>(currentTurnSignature);
  latestSuggestionSigRef.current = currentTurnSignature;
  const wasGeneratingRef = useRef<boolean>(isGenerating);
  const autoSuggestedTurnSigRef = useRef<string>('');

  useEffect(() => {
    if (prevSuggestionSignatureRef.current === currentTurnSignature) return;
    prevSuggestionSignatureRef.current = currentTurnSignature;
    onCancelAiSuggestions();
    setAiSuggestions([]);
    setAiSuggestionError(null);
  }, [currentTurnSignature, onCancelAiSuggestions]);

  useEffect(() => {
    if (isGenerating) {
      onCancelAiSuggestions();
      setAiSuggestions([]);
      setAiSuggestionError(null);
    }
  }, [isGenerating, onCancelAiSuggestions]);



  const isCurrentTurnStreaming =
    isGenerating && streamingTurnIndex === safePage;

  const embeddedLkSuggestions = useMemo<TurnSuggestionItem[]>(() => {
    // Do NOT parse <lk_choices> on every SSE streaming tick — only parse once the turn settles.
    if (isStreamingCurrentPage) return [];
    const parsed =
      currentTurn?.lkChoices && currentTurn.lkChoices.length > 0
        ? currentTurn.lkChoices
        : (() => {
            const fromRaw = extractLkChoicesFromText(
              currentTurn?.rawAssistant || '',
            );
            if (fromRaw.length > 0) return fromRaw;
            return extractLkChoicesFromText(currentTurn?.assistant || '');
          })();
    if (!parsed.length) return [];
    const fallbackCategories: TurnSuggestionCategory[] = [
      'continue',
      'probe',
      'bold',
      'move',
    ];
    const resolveCategory = (
      label: string | undefined,
      idx: number,
    ): TurnSuggestionCategory => {
      const low = (label || '').toLowerCase();
      if (/thuận\s*nhịp|khéo\s*léo|tiếp\s*nhịp/.test(low)) return 'continue';
      if (/giữ\s*kẽ|thăm\s*dò|dò\s*xét|cẩn\s*trọng/.test(low)) return 'probe';
      if (/táo\s*bạo|phá\s*cách|mạo\s*hiểm|chủ\s*động/.test(low)) return 'bold';
      if (/chuyển\s*hướng|nội\s*tâm|đổi\s*tông|hạ\s*nhịp/.test(low)) return 'move';
      return fallbackCategories[idx % fallbackCategories.length];
    };
    const defaultLabels = ['Thuận nhịp', 'Giữ kẽ', 'Táo bạo', 'Chuyển hướng'];
    return parsed.slice(0, 4).map((item, idx) => ({
      id: `lk_choice_${currentTurn?.id || safePage}_${idx}`,
      category: resolveCategory(item.label, idx),
      label: item.label || defaultLabels[idx % defaultLabels.length],
      text: item.text,
      source: 'local',
    }));
  }, [
    isStreamingCurrentPage,
    currentTurn?.lkChoices,
    currentTurn?.rawAssistant,
    currentTurn?.assistant,
    currentTurn?.id,
    safePage,
  ]);

  const activeSuggestions = useMemo(() => {
    if (aiSuggestions.length > 0) return aiSuggestions;
    return embeddedLkSuggestions;
  }, [aiSuggestions, embeddedLkSuggestions]);

  // Tự động mở hộp Gợi ý khi lượt hiện tại có lựa chọn <lk_choices> mới,
  // NHƯNG tự ẩn mặc định nếu Preset SillyTavern đang bật thẻ lựa chọn (ui_choices_enabled / <lk_choices>)
  // để tránh trùng 2 bảng lựa chọn trên điện thoại (vẫn giữ nút mở thủ công trong khung nhập).
  const lastAutoOpenedLkKeyRef = useRef<string>('');
  const lkChoicesAutoKey = useMemo(() => {
    if (!embeddedLkSuggestions.length) return '';
    return `${currentTurn?.id || safePage}:${embeddedLkSuggestions.map((s) => s.text).join('|')}`;
  }, [currentTurn?.id, safePage, embeddedLkSuggestions]);

  useEffect(() => {
    if (isStChoicesActive) {
      setSuggestionsOpen(false);
      return;
    }
    if (!lkChoicesAutoKey || isUtilityScreenOpen) return;
    if (lastAutoOpenedLkKeyRef.current === lkChoicesAutoKey) return;
    lastAutoOpenedLkKeyRef.current = lkChoicesAutoKey;
    setSuggestionsOpen(true);
  }, [lkChoicesAutoKey, isUtilityScreenOpen, isStChoicesActive]);

  const displayedSuggestions = useMemo(() => {
    if (!suggestionsOpen) return [] as TurnSuggestionItem[];
    return activeSuggestions;
  }, [suggestionsOpen, activeSuggestions]);

  const handleTriggerAiSuggestions = useCallback(
    async (opts?: {
      modeOverride?: 'append' | 'replace';
      silentOnError?: boolean;
      targetPage?: number;
      expectedSignature?: string;
    }) => {
      if (isGenerating || isGeneratingSuggestions || aiSuggestLockRef.current) {
        return;
      }
      const mode = opts?.modeOverride ?? aiSuggestionMode;
      const pageToUse =
        typeof opts?.targetPage === 'number' ? opts.targetPage : safePage;
      const requestSig = opts?.expectedSignature || latestSuggestionSigRef.current;

      aiSuggestLockRef.current = true;
      setAiSuggestionError(null);
      const baseExisting =
        aiSuggestions.length > 0 ? aiSuggestions : embeddedLkSuggestions;
      const existingTexts =
        mode === 'append' ? baseExisting.map((s) => s.text) : [];
      try {
        const res = await onRequestAiSuggestions(existingTexts, pageToUse);
        if (res.aborted) return;
        // Bỏ qua kết quả trễ nếu người chơi đã chuyển trang hoặc tạo lượt mới
        if (latestSuggestionSigRef.current !== requestSig) return;
        if (!res.ok || !res.suggestions?.length) {
          if (mode === 'replace') {
            setAiSuggestions([]);
          }
          if (!opts?.silentOnError) {
            setAiSuggestionError(
              res.error ||
                'Không thể sinh gợi ý từ AI lúc này. Danh sách được để trống.',
            );
          }
          return;
        }
        const fresh = res.suggestions.slice(0, 4);
        setAiSuggestionError(null);
        setAiSuggestions((prev) => {
          if (mode === 'replace') {
            return fresh;
          }
          const seedPrev = prev.length > 0 ? prev : embeddedLkSuggestions;
          const seen = new Set<string>();
          const merged: TurnSuggestionItem[] = [];
          for (const item of [...fresh, ...seedPrev]) {
            const k = normalizeCharacterKey(item.text);
            if (!k || seen.has(k)) continue;
            seen.add(k);
            merged.push(item);
          }
          return merged.slice(0, 24);
        });
      } finally {
        aiSuggestLockRef.current = false;
      }
    },
    [
      isGenerating,
      isGeneratingSuggestions,
      aiSuggestionMode,
      safePage,
      aiSuggestions,
      embeddedLkSuggestions,
      onRequestAiSuggestions,
    ],
  );

  // Giữ nhịp tự nhiên: không tự động chạy gọi AI gợi ý nền sau mỗi lượt truyện;
  // người chơi tự mở ngăn Gợi ý và bấm "AI gợi ý" khi cần, hoặc tự nhập tình huống theo mạch truyện.
  useEffect(() => {
    wasGeneratingRef.current = isGenerating;
  }, [isGenerating]);

  const handleToggleSuggestions = useCallback(() => {
    setSuggestionsOpen((prev) => !prev);
  }, []);

  const handleToggleSuggestionMode = useCallback(() => {
    setAiSuggestionMode((m) => (m === 'append' ? 'replace' : 'append'));
  }, []);

  const handleTriggerAiSuggestionsClick = useCallback(() => {
    void handleTriggerAiSuggestions();
  }, [handleTriggerAiSuggestions]);

  const handleNavigateConfig = useCallback(() => {
    onNavigate('config');
  }, [onNavigate]);

  const handleOpenComposerImagePicker = useCallback(() => {
    setImagePickerTarget({ mode: 'composer' });
  }, []);

  const handleOpenLightbox = useCallback((src: string, label: string) => {
    setLightboxImage({ src, label });
  }, []);

  const handleStartEditUser = useCallback(() => {
    setEditingUserIdx(safePage);
  }, [safePage]);

  const handleCancelEditUser = useCallback(() => {
    setEditingUserIdx(null);
  }, []);

  const handleSaveEditUser = useCallback(
    (draft: string) => {
      onUpdateTurn(safePage, { user: draft }, { truncateAfter: true });
      setEditingUserIdx(null);
    },
    [onUpdateTurn, safePage],
  );

  const handleStartEditAi = useCallback(() => {
    setEditingAiIdx(safePage);
  }, [safePage]);

  const handleCancelEditAi = useCallback(() => {
    setEditingAiIdx(null);
  }, []);

  const handleSaveEditAi = useCallback(
    (draft: string) => {
      onUpdateTurn(safePage, { assistant: draft }, { truncateAfter: true });
      setEditingAiIdx(null);
    },
    [onUpdateTurn, safePage],
  );

  const handleCardUpdateTurnAssistant = useCallback(
    (nextAssistant: string) => {
      const currentAssistant = turnsRef.current[safePage]?.assistant ?? '';
      if (nextAssistant === currentAssistant) return;
      onUpdateTurn(
        safePage,
        { assistant: nextAssistant, rawAssistant: nextAssistant },
        { truncateAfter: false },
      );
    },
    [onUpdateTurn, safePage],
  );

  const handleToggleDraftExpanded = useCallback(() => {
    setDraftOpenOverride((prev) => {
      const currentExpanded =
        prev !== null ? prev : isStreamingCurrentPage && parsedAi.inDraftPhase;
      return !currentExpanded;
    });
  }, [isStreamingCurrentPage, parsedAi.inDraftPhase]);

  const handleTriggerGenerateStoryImageCurrentPage = useCallback(() => {
    if (isGeneratingImage || storyImgLockRef.current) return;
    storyImgLockRef.current = true;
    window.setTimeout(() => {
      storyImgLockRef.current = false;
    }, 350);
    if (!storyImageConfig.enabled) {
      onUpdateStoryImageConfig({ enabled: true });
    }
    onGenerateStoryImage(safePage);
  }, [
    isGeneratingImage,
    onGenerateStoryImage,
    onUpdateStoryImageConfig,
    safePage,
    storyImageConfig.enabled,
  ]);

  const suggestionsSlotMeta = useMemo(() => {
    const sugSlot = resolveModelForTask(appState.config, 'suggestions');
    return {
      isCustom: sugSlot.isCustomSlot,
      label: sugSlot.isCustomSlot
        ? `Riêng: ${sugSlot.model}`
        : `Mặc định: ${sugSlot.model || '—'}`,
      title: `Slot AI Gợi ý đang dùng: ${sugSlot.model || 'Chưa chọn'} (${sugSlot.isCustomSlot ? 'Slot riêng' : 'Mặc định theo Model chính'}). Bấm để đổi slot model.`,
    };
  }, [appState.config]);

  const handleSelectSuggestionCard = useCallback((text: string) => {
    chatInputRef.current?.setText(text, { focus: true });
  }, []);

  useEffect(() => {
    if (!mvuEligibility.eligible && mvuOpen) {
      setMvuOpen(false);
    }
  }, [mvuEligibility.eligible, mvuOpen]);

  const resolvedMvu = useMemo(() => {
    if (!mvuEligibility.eligible) {
      return {
        snapshot: null,
        sourcePageIndex: null,
        isFromCurrentPage: false,
        needsTechniqueQualityRepair: false,
      };
    }
    // Never parse <UpdateVariable>/<JSONPatch>/<mvu_state> on every streamingText chunk:
    // while streaming, display the latest settled MVU snapshot (Turn 1 seeded state or previous turn)
    // and only parse the new turn's MVU block once streaming completes.
    const settledPageIndex =
      isStreamingCurrentPage && !turns[safePage]?.mvuState && safePage > 0
        ? safePage - 1
        : safePage;
    const base = resolveMvuSnapshotForPage({
      turns,
      pageIndex: settledPageIndex,
      isStreamingCurrentPage: false,
      streamingText: '',
    });
    if (mvuEligibility.flavor === 'sillytavern_card') {
      const isLatestTurn =
        turns.length === 0 || settledPageIndex >= turns.length - 1;
      const liveCardVars =
        isLatestTurn &&
        appState.cardVars &&
        Object.keys(appState.cardVars).length > 0
          ? appState.cardVars
          : undefined;
      if (!base.snapshot) {
        if (!liveCardVars) {
          return {
            ...base,
            needsTechniqueQualityRepair: false,
          };
        }
        return {
          ...base,
          snapshot: {
            destiny: {
              name: appState.player?.name || 'Nhân vật chính',
              title: appState.player?.role || '',
              realm: '',
              aptitude: '',
              fortune: '',
              location: String(appState.world?.region || ''),
            },
            techniques: [],
            inventory: [],
            relations: [],
            statData: liveCardVars,
          },
          needsTechniqueQualityRepair: false,
        };
      }
      const cleanCardSnap: MvuSnapshot = {
        ...base.snapshot,
        ...(liveCardVars
          ? {
              statData: mergeDynamicStatData(
                base.snapshot.statData,
                liveCardVars,
              ),
            }
          : {}),
      };
      delete cleanCardSnap.showbiz;
      return {
        ...base,
        snapshot: cleanCardSnap,
        needsTechniqueQualityRepair: false,
      };
    }
    if (!base.snapshot) {
      return {
        ...base,
        needsTechniqueQualityRepair: false,
      };
    }
    const reconciled = reconcileMvuSnapshotTechniquesWithLorebook(
      base.snapshot,
      mvuEligibility.flavor,
      appState.world?.lorebook,
    );
    if (!reconciled.snapshot) {
      return {
        ...base,
        snapshot: null,
        needsTechniqueQualityRepair: false,
      };
    }
    if (mvuEligibility.flavor === 'showbiz' || mvuEligibility.flavor === 'pokemon') {
      return {
        ...base,
        snapshot: reconciled.snapshot,
        needsTechniqueQualityRepair: false,
      };
    }
    const sourceTurnText =
      base.sourcePageIndex !== null &&
      base.sourcePageIndex >= 0 &&
      base.sourcePageIndex < turns.length
        ? turns[base.sourcePageIndex]?.assistant
        : turns[settledPageIndex]?.assistant;
    const invSanitized = sanitizeMvuSnapshotInventory(
      reconciled.snapshot,
      sourceTurnText,
    );
    let finalSnapshot = invSanitized.snapshot;
    if (
      mvuEligibility.flavor === 'football' &&
      finalSnapshot.football &&
      settledPageIndex === safePage
    ) {
      const hudNormForMvu = normalizeFootballLevelUpHud(
        currentTurn?.assistant || currentTurn?.rawAssistant || '',
        prevTurnFootballOvr,
        { knownSyncedOvr: finalSnapshot.football.ovr },
      );
      if (
        hudNormForMvu.updatedOvr !== undefined &&
        hudNormForMvu.updatedOvr > finalSnapshot.football.ovr
      ) {
        finalSnapshot = {
          ...finalSnapshot,
          destiny: {
            ...finalSnapshot.destiny,
            realm: `OVR ${hudNormForMvu.updatedOvr} · POT ${finalSnapshot.football.potential}`,
          },
          football: {
            ...finalSnapshot.football,
            ovr: hudNormForMvu.updatedOvr,
            ...(hudNormForMvu.xpCurrent !== undefined
              ? { xpCurrent: hudNormForMvu.xpCurrent }
              : {}),
            ...(hudNormForMvu.xpRequired !== undefined
              ? { xpRequired: hudNormForMvu.xpRequired }
              : {}),
          },
        };
      }
    }
    return {
      ...base,
      snapshot: finalSnapshot,
      needsTechniqueQualityRepair: reconciled.changed || invSanitized.changed,
    };
  }, [
    mvuEligibility.eligible,
    mvuEligibility.flavor,
    appState.world?.lorebook,
    appState.world?.region,
    appState.player?.name,
    appState.player?.role,
    appState.cardVars,
    turns,
    safePage,
    isStreamingCurrentPage,
    currentTurn?.assistant,
    currentTurn?.rawAssistant,
    prevTurnFootballOvr,
  ]);

  const cardDynamicSummary = useMemo(() => {
    if (mvuEligibility.flavor !== 'sillytavern_card') return null;
    const isViewingLatestTurn =
      turns.length === 0 || safePage >= turns.length - 1;
    return extractCardDynamicSummary(
      resolvedMvu.snapshot,
      isViewingLatestTurn ? appState.cardVars : undefined,
    );
  }, [
    mvuEligibility.flavor,
    resolvedMvu.snapshot,
    appState.cardVars,
    turns.length,
    safePage,
  ]);

  useEffect(() => {
    if (
      !onApplyRootState ||
      isStreamingCurrentPage ||
      !resolvedMvu.needsTechniqueQualityRepair ||
      !resolvedMvu.snapshot ||
      resolvedMvu.sourcePageIndex === null ||
      resolvedMvu.sourcePageIndex < 0
    ) {
      return;
    }
    const targetIdx = resolvedMvu.sourcePageIndex;
    const repairedSnapshot = resolvedMvu.snapshot;
    onApplyRootState((prev) => {
      const prevTurns = prev.turns || [];
      const targetTurn = prevTurns[targetIdx];
      if (!targetTurn) return prev;
      const nextTurns = prevTurns.map((t, i) =>
        i === targetIdx ? { ...t, mvuState: repairedSnapshot } : t,
      );
      return {
        ...prev,
        turns: nextTurns,
      };
    }, 'mvu_technique_quality_reconcile');
  }, [
    onApplyRootState,
    isStreamingCurrentPage,
    resolvedMvu.needsTechniqueQualityRepair,
    resolvedMvu.snapshot,
    resolvedMvu.sourcePageIndex,
  ]);

  const activeMvuMcName = useMemo(() => {
    const bound = getStoryBoundCompanionFromState(appState);
    return (
      bound?.mc?.name ||
      appState.player?.name ||
      'Nhân vật chính'
    ).trim();
  }, [appState.companions, appState.activeCompanionId, appState.player?.name]);

  const handleInjectMvuAction = useCallback((actionText: string) => {
    setMvuOpen(false);
    handleSelectSuggestionCard(actionText);
  }, []);

  const handleUpdateMvuSnapshot = useCallback(
    (nextSnapshot: MvuSnapshot, notice?: string) => {
      if (!onApplyRootState) return;
      const targetIdx =
        resolvedMvu.sourcePageIndex !== null &&
        resolvedMvu.sourcePageIndex >= 0 &&
        resolvedMvu.sourcePageIndex < turns.length
          ? resolvedMvu.sourcePageIndex
          : safePage >= 0 && safePage < turns.length
            ? safePage
            : turns.length - 1;
      if (targetIdx < 0) return;

      let syncedCardVars: Record<string, unknown> | undefined;
      onApplyRootState((prev) => {
        const prevTurns = prev.turns || [];
        const nextTurns = prevTurns.map((t, i) =>
          i === targetIdx ? { ...t, mvuState: nextSnapshot } : t,
        );
        const shouldSyncCardVars =
          mvuEligibility.flavor === 'sillytavern_card' &&
          targetIdx >= prevTurns.length - 1 &&
          'statData' in nextSnapshot;
        const nextCardVars = shouldSyncCardVars
          ? nextSnapshot.statData
            ? { ...nextSnapshot.statData }
            : {}
          : undefined;
        if (nextCardVars) {
          syncedCardVars = nextCardVars;
        }
        return {
          ...prev,
          turns: nextTurns,
          ...(shouldSyncCardVars
            ? {
                cardVars: nextCardVars,
                slots: prev.activeSlotId
                  ? (prev.slots || []).map((slot) =>
                      slot.id === prev.activeSlotId
                        ? { ...slot, cardVars: nextCardVars }
                        : slot,
                    )
                  : prev.slots,
              }
            : {}),
        };
      }, 'mvu_equipment_toggle');

      if (syncedCardVars) {
        writeStoredTavernHelperVars(syncedCardVars);
      }

      if (notice) {
        onNotify?.(notice, 'info');
      }
    },
    [
      mvuEligibility.flavor,
      onApplyRootState,
      onNotify,
      resolvedMvu.sourcePageIndex,
      safePage,
      turns.length,
    ],
  );

  const mvuSessionGallery = useMemo<MvuSessionImageOption[]>(() => {
    const list: MvuSessionImageOption[] = [];
    const seen = new Set<string>();
    const pushUnique = (item: MvuSessionImageOption) => {
      const key = item.src.trim();
      if (!key || seen.has(key)) return;
      seen.add(key);
      list.push({ ...item, src: key });
    };

    const bankPortraits = portraitBank?.portraits || [];
    // Prioritize MC portraits first, then other character portraits in session
    const sortedPortraits = [...bankPortraits].sort(
      (a, b) => Number(Boolean(b.isMc)) - Number(Boolean(a.isMc)),
    );
    for (const p of sortedPortraits) {
      if (p.imageData?.trim()) {
        pushUnique({
          id: `pb_${p.id}`,
          label: p.isMc ? `${p.name} (Chân dung)` : p.name,
          sublabel: p.role,
          src: p.imageData,
          isMc: Boolean(p.isMc),
        });
      }
      if (p.referenceImageData?.trim()) {
        pushUnique({
          id: `pb_ref_${p.id}`,
          label: `${p.name} (Ảnh gốc)`,
          sublabel: p.role,
          src: p.referenceImageData,
          isMc: Boolean(p.isMc),
        });
      }
    }

    // Recent story illustrations / attached images from turns (newest first)
    for (let i = turns.length - 1; i >= 0 && list.length < 18; i--) {
      const t = turns[i];
      if (t.storyImageData?.trim()) {
        pushUnique({
          id: `turn_story_${t.id || i}`,
          label: `Minh họa Trang ${i + 1}`,
          src: t.storyImageData,
        });
      }
      const attached = [
        ...(Array.isArray(t.imageList) ? t.imageList : []),
        ...(t.imageData ? [t.imageData] : []),
      ];
      attached.forEach((imgSrc, imgIdx) => {
        if (imgSrc?.trim() && list.length < 18) {
          pushUnique({
            id: `turn_att_${t.id || i}_${imgIdx}`,
            label: `Ảnh đính kèm Trang ${i + 1}`,
            src: imgSrc,
          });
        }
      });
    }

    return list;
  }, [portraitBank?.portraits, turns]);

  const handleUpdateMvuPortrait = useCallback(
    (nextPortrait: string | null) => {
      if (!onApplyRootState) return;
      const portraitValue =
        nextPortrait === null ? MVU_PORTRAIT_CLEARED_SENTINEL : nextPortrait;

      if (resolvedMvu.snapshot && turns.length > 0) {
        const targetIdx =
          resolvedMvu.sourcePageIndex !== null &&
          resolvedMvu.sourcePageIndex >= 0 &&
          resolvedMvu.sourcePageIndex < turns.length
            ? resolvedMvu.sourcePageIndex
            : safePage >= 0 && safePage < turns.length
              ? safePage
              : turns.length - 1;

        const nextSnapshot: MvuSnapshot = {
          ...resolvedMvu.snapshot,
          portraitImage: portraitValue,
        };

        onApplyRootState((prev) => {
          const nextTurns = (prev.turns || []).map((t, i) =>
            i === targetIdx ? { ...t, mvuState: nextSnapshot } : t,
          );
          return {
            ...prev,
            turns: nextTurns,
          };
        }, 'mvu_portrait_update');
      } else {
        // Fallback before Turn 1 snapshot exists: persist directly on player.avatarData
        onApplyRootState((prev) => ({
          ...prev,
          player: {
            ...prev.player,
            avatarData: nextPortrait || undefined,
          },
        }), 'mvu_portrait_update');
      }

      onNotify?.(
        nextPortrait
          ? 'Đã gắn ảnh chân dung vào hồ sơ MVU và lưu bền vững.'
          : 'Đã gỡ ảnh chân dung khỏi khung hồ sơ MVU.',
        'info',
      );
    },
    [
      onApplyRootState,
      onNotify,
      resolvedMvu.snapshot,
      resolvedMvu.sourcePageIndex,
      safePage,
      turns.length,
    ],
  );

  const utilityScreenMeta =
    activeUtility === 'portraits'
      ? {
          title: 'Ảnh nhân vật / NPC',
          subtitle: portraitCountSummary,
          icon: Users,
          accentClass: 'text-emerald-300',
        }
      : activeUtility === 'memory'
        ? {
            title: 'Ký ức / AI Ghi nhớ',
            subtitle: memorySummarySubtitle,
            icon: Brain,
            accentClass: 'text-violet-300',
          }
        : activeUtility === 'cultivation' && cultivationProfile
          ? {
              title: 'Tu luyện & Túi đồ',
              subtitle: `${cultivationDisplay?.fullLabel || cultivationProfile.realmName} · ${cultivationProfile.techniques.length} công pháp`,
              icon: Swords,
              accentClass: 'text-emerald-300',
            }
          : activeUtility === 'image'
            ? {
                title: 'Sinh ảnh trong truyện',
                subtitle: activeTargetSummary,
                icon: Sparkles,
                accentClass: 'text-sky-300',
              }
            : activeUtility === 'search'
              ? {
                  title: 'Tìm kiếm trong truyện',
                  subtitle: trimmedQuery
                    ? `"${trimmedQuery}" · ${storyMatches.length} trang`
                    : `${turns.length} trang truyện`,
                  icon: Search,
                  accentClass: 'text-sky-300',
                }
              : activeUtility === 'showbiz_phone'
                ? {
                    title: 'Điện thoại Showbiz',
                    subtitle: `${appState.showbizPhone?.contacts?.length || 0} liên hệ · ${appState.showbizPhone?.groups?.length || 0} nhóm · ${appState.showbizPhone?.posts?.length || 0} bài MXH`,
                    icon: Smartphone,
                    accentClass: 'text-amber-300',
                  }
                : activeUtility === 'stats'
                  ? {
                      title: 'Thống kê lượt truyện',
                      subtitle: `${storyStats.totalWords.toLocaleString('vi-VN')} từ · ${storyStats.turnCount} lượt`,
                      icon: BarChart3,
                      accentClass: 'text-indigo-300',
                    }
                  : null;

  const utilityQuickTabs: Array<{
    id: Exclude<UtilityPanelId, 'none'>;
    label: string;
    icon: typeof Search;
  }> = [
    ...(canUseShowbizPhoneUi
      ? [{ id: 'showbiz_phone' as const, label: 'Điện thoại', icon: Smartphone }]
      : []),
    { id: 'portraits', label: 'Ảnh NV/NPC', icon: Users },
    { id: 'memory', label: 'Ký ức', icon: Brain },
    ...(cultivationProfile && !mvuEligibility.eligible
      ? [{ id: 'cultivation' as const, label: 'Tu luyện', icon: Swords }]
      : []),
    { id: 'image', label: 'Sinh ảnh', icon: Sparkles },
    { id: 'search', label: 'Tìm kiếm', icon: Search },
    { id: 'stats', label: 'Thống kê', icon: BarChart3 },
  ];

  const utilityQuickTabsRef = useScrollActiveTabIntoView(activeUtility);
  const utilityQuickTabsDrag = useHorizontalDragScroll(utilityQuickTabsRef);
  const storyToolbarRow1Drag = useHorizontalDragScroll();
  const storyToolbarRow2Drag = useHorizontalDragScroll();

  return (
    <section className="space-y-3.5">
      {/* Persistent Showbiz Phone Container: strictly mounted ONLY when Showbiz Smartphone UI toggle is ON */}
      {canUseShowbizPhoneUi && showbizPhoneMounted && (
        <div
          aria-hidden={activeUtility !== 'showbiz_phone'}
          className={
            activeUtility === 'showbiz_phone'
              ? 'space-y-1.5 -mt-2 pt-[env(safe-area-inset-top,0px)]'
              : 'hidden pointer-events-none'
          }
        >
          {activeUtility === 'showbiz_phone' && (
            <div className="ark-nav-surface bg-slate-950/95 sticky top-1 z-30 flex items-center justify-between gap-1.5 rounded-xl border px-2 py-1.5">
              <button
                type="button"
                onClick={closeUtilityScreen}
                title="Quay lại thẳng trang truyện đang đọc (giữ nguyên trang và vị trí cuộn)"
                className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-lg bg-sky-500/20 px-2.5 text-[11.5px] font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/40 transition-transform duration-75 hover:bg-sky-500/28 hover:text-white active:scale-95 whitespace-nowrap"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-sky-300" />
                <span>Quay lại Truyện</span>
                {turns.length > 0 && (
                  <span className="rounded bg-sky-400/20 px-1 py-0.5 text-[10px] font-bold text-sky-200 tabular-nums">
                    Tr. {safePage + 1}
                  </span>
                )}
              </button>

              <div
                {...utilityQuickTabsDrag}
                className="mobile-h-tabs flex min-w-0 flex-1 items-center gap-1 overflow-x-auto flex-nowrap whitespace-nowrap touch-pan-x scrollbar-none px-0.5"
              >
                {utilityQuickTabs.map((tab) => {
                  const TabIcon = tab.icon;
                  const active = activeUtility === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      data-active={active ? 'true' : undefined}
                      onClick={() => {
                        if (tab.id === 'image' && !storyImageConfig.enabled) {
                          onUpdateStoryImageConfig({ enabled: true });
                        }
                        openUtilityScreen(tab.id);
                      }}
                      className={`inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-lg px-2.5 text-[11px] font-semibold ring-1 ring-inset transition-transform duration-75 active:scale-95 whitespace-nowrap ${
                        active
                          ? 'bg-sky-500/22 text-sky-100 ring-sky-400/45'
                          : 'bg-white/[0.04] text-slate-300 ring-white/[0.07] hover:bg-white/[0.09] hover:text-white'
                      }`}
                    >
                      <TabIcon className="h-3 w-3 shrink-0" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => onNavigate('config')}
                title="Cài đặt"
                className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-lg bg-white/[0.055] px-2 text-[11px] font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.08] transition-transform duration-75 hover:bg-white/[0.11] hover:text-white active:scale-95 whitespace-nowrap"
              >
                <Settings className="h-3.5 w-3.5 text-slate-300" />
                <span className="hidden sm:inline">Cài đặt</span>
              </button>
            </div>
          )}

          <ShowbizPhonePanel
            isVisible={activeUtility === 'showbiz_phone'}
            state={appState}
            requestedTab={phoneRequestedTab}
            onClearRequestedTab={handleClearPhoneRequestedTab}
            onUpdatePhone={handlePhonePanelUpdate}
            onUpdatePhoneAiConfig={handlePhonePanelUpdateAiConfig}
            onApplyRootState={onApplyRootState}
            onUpdateMemory={onUpdateMemory}
            onAdvanceStoryClock={handleAdvanceStoryClock}
            onBridgeToStory={handleBridgeShowbizToStory}
            onReturnToStory={closeUtilityScreen}
            onShowBanner={onNotify}
          />
        </div>
      )}

      {activeUtility === 'showbiz_phone' ? null : isUtilityScreenOpen && utilityScreenMeta ? (
        <div className="space-y-3.5">
          {/* Dedicated Sub-Screen Sticky Header */}
          {(
            <div className="ark-nav-surface bg-slate-950/95 sticky top-2 z-30 space-y-2.5 rounded-2xl border p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <button
                    type="button"
                    onClick={closeUtilityScreen}
                    title="Quay lại thẳng trang truyện đang đọc (giữ nguyên trang và vị trí cuộn)"
                    className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-sky-500/20 px-3 text-xs font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/40 shadow-[0_6px_16px_-8px_rgba(14,165,233,0.55)] transition-all hover:bg-sky-500/28 hover:text-white active:scale-[0.98] whitespace-nowrap"
                  >
                    <ArrowLeft className="h-3.5 w-3.5 text-sky-300" />
                    <span>Quay lại Truyện</span>
                    {turns.length > 0 && (
                      <span className="rounded-md bg-sky-400/20 px-1.5 py-0.5 text-[10px] font-bold text-sky-200 tabular-nums">
                        Tr. {safePage + 1}
                      </span>
                    )}
                  </button>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <utilityScreenMeta.icon
                        className={`h-4 w-4 shrink-0 ${utilityScreenMeta.accentClass}`}
                      />
                      <h2 className="truncate text-sm font-bold tracking-tight text-slate-50">
                        {utilityScreenMeta.title}
                      </h2>
                    </div>
                    <p className="truncate text-[11px] text-slate-400">
                      {utilityScreenMeta.subtitle}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate('config')}
                  className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-xl bg-white/[0.055] px-2.5 text-xs font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.08] transition-colors hover:bg-white/[0.11] hover:text-white whitespace-nowrap"
                >
                  <Settings className="h-3.5 w-3.5 text-slate-300" />
                  <span>Cài đặt</span>
                </button>
              </div>

              {/* Quick Sub-Screen Switcher Strip */}
              <div
                {...utilityQuickTabsDrag}
                className="mobile-h-tabs flex items-center gap-1.5 overflow-x-auto flex-nowrap whitespace-nowrap touch-pan-x scrollbar-none border-t border-white/[0.07] pt-2 pb-0.5"
              >
                {utilityQuickTabs.map((tab) => {
                  const TabIcon = tab.icon;
                  const active = activeUtility === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      data-active={active ? 'true' : undefined}
                      onClick={() => {
                        if (tab.id === 'image' && !storyImageConfig.enabled) {
                          onUpdateStoryImageConfig({ enabled: true });
                        }
                        openUtilityScreen(tab.id);
                      }}
                      className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-[11px] font-semibold ring-1 ring-inset transition-all whitespace-nowrap ${
                        active
                          ? 'bg-sky-500/20 text-sky-100 ring-sky-400/40'
                          : 'bg-white/[0.04] text-slate-300 ring-white/[0.07] hover:bg-white/[0.09] hover:text-white'
                      }`}
                    >
                      <TabIcon className="h-3.5 w-3.5 shrink-0" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Dedicated Sub-Screen Content: Character / NPC Portrait Bank */}
          {activeUtility === 'portraits' && (
            <PortraitBankPanel
              portraitBank={portraitBank}
              appConfig={appState.config}
              activeCompanionName={activeCompanionName}
              activeMainName={getShowbizMcProfile(appState).realName}
              storyClock={memoryConfig.storyClock}
              hasSeedreamConfigured={hasSeedreamConfigured}
              generatingPortraitIds={generatingPortraitIds}
              portraitProgress={portraitProgress}
              portraitErrors={portraitErrors}
              enrichingAppearanceIds={enrichingAppearanceIds}
              analyzingIdentityIds={analyzingIdentityIds}
              verifyingReferenceIds={verifyingReferenceIds}
              isEnrichingAppearances={isEnrichingAppearances}
              bgPortraitStatus={bgPortraitStatus}
              onlineCharacterNames={onlineCharacterNames}
              currentPage={safePage}
              turnCount={turns.length}
              onClose={closeUtilityScreen}
              onNavigate={onNavigate}
              onUpdatePortraitBank={onUpdatePortraitBank}
              onSyncFromCompanion={onSyncPortraitsFromCompanion}
              onCleanJunkPortraits={onCleanJunkPortraits}
              onAutoFillAppearances={onAutoFillAppearances}
              onRefreshPortraitAppearance={onRefreshPortraitAppearance}
              onGeneratePortrait={onGeneratePortrait}
              onPreviewPortraitPrompt={onPreviewPortraitPrompt}
              onAnalyzePortraitIdentity={onAnalyzePortraitIdentity}
              onVerifyPortraitAgainstReference={onVerifyPortraitAgainstReference}
              onCancelPortrait={onCancelPortrait}
              onScanCurrentPagePortraits={onScanCurrentPagePortraits}
              onCancelBgPortraits={onCancelBgPortraits}
              onDismissBgPortraitStatus={onDismissBgPortraitStatus}
              onDownloadImage={onDownloadImage}
              onNotify={onNotify}
              fetchingRealNpcAvatars={fetchingRealNpcAvatars}
              onAutoFetchRealNpcAvatars={() => void handleAutoFetchRealNpcAvatars()}
              onOpenImagePicker={(portraitId, portraitName) =>
                setImagePickerTarget({
                  mode: 'character',
                  portraitId,
                  portraitName,
                })
              }
            />
          )}

          {/* Dedicated Sub-Screen Content: AI Memory & State Manager */}
          {activeUtility === 'memory' && (
            <MemoryManagerPanel
              memory={memoryConfig}
              turnCount={turns.length}
              currentPage={safePage}
              historyTurns={historyTurns}
              hasProxyConfigured={hasProxyConfigured}
              isSyncingMemory={isSyncingMemory}
              isSyncingStates={isSyncingStates}
              isSummarizing={isSummarizing}
              initialTab={memoryInitialTab}
              onClose={closeUtilityScreen}
              onNavigate={onNavigate}
              onJumpToPage={(pageIdx) => {
                if (pageIdx >= 0 && pageIdx < turns.length) {
                  navigateToPage(pageIdx);
                }
              }}
              onUpdateMemory={onUpdateMemory}
              onExtractMemories={onExtractMemories}
              onExtractStates={onExtractStates}
              onRunRollingSummary={onRunRollingSummary}
              onSelectCharacter={setQuickCharacterName}
            />
          )}

          {/* Dedicated Sub-Screen Content: Cultivation / Martial Arts & Inventory */}
          {activeUtility === 'cultivation' && cultivationProfile && (
            <CultivationPanel
              profile={cultivationProfile}
              mcName={mcName}
              storyClock={memoryConfig.storyClock}
              currentTurnText={
                splitNarrativeAndMeta(currentTurn?.assistant || '', false)
                  .mainText
              }
              initialTab={cultivationInitialTab}
              initialSeclusionOpen={cultivationInitialSeclusionOpen}
              intelLocationStatus={rankingIntelLocationStatus}
              mainModelName={appState.config?.model}
              onUpdateProfile={(updater) =>
                onUpdateMemory((prev) => ({
                  ...prev,
                  cultivation: updater(prev.cultivation || cultivationProfile),
                }))
              }
              onInsertStoryPrompt={(promptText: string) => {
                chatInputRef.current?.appendText(promptText, '\n', {
                  focus: true,
                });
              }}
              onQuickCultivate={(
                durationMinutes: number,
                label: string,
                options?: {
                  months?: number;
                  years?: number;
                  isSeclusionJump?: boolean;
                },
              ): QuickCultivateResult | null => {
                const computeShiftedClock = (base: ReturnType<typeof normalizeStoryClock>) => {
                  if (options?.years && options.years > 0) {
                    return addYearsToClock(base, options.years);
                  }
                  if (options?.months && options.months > 0) {
                    return addMonthsToClock(base, options.months);
                  }
                  return addMinutesToClock(base, durationMinutes);
                };

                const baseClock = normalizeStoryClock(memoryConfig.storyClock);
                const shifted = computeShiftedClock(baseClock);
                const exactDeltaMinutes = Math.max(
                  1,
                  clockToEpochMinutes(shifted) - clockToEpochMinutes(baseClock),
                );
                const isSeclusion = Boolean(options?.isSeclusionJump);
                const reasonLabel = isSeclusion
                  ? `Khóa tu luyện nhanh (${label})`
                  : `Tu luyện ngắn (${label})`;
                const beforeClockFmt = formatStoryClock(baseClock);
                const afterClockFmt = formatStoryClock(shifted);
                const clockRangeLabel = `${beforeClockFmt.canChiDateTime} → ${afterClockFmt.canChiDateTime}`;

                const calc = applyClockDeltaToCultivation(
                  cultivationProfile,
                  exactDeltaMinutes,
                  {
                    sceneText:
                      'bế quan đả tọa tu luyện chuyên tâm vận công luyện võ diễn võ',
                    reason: reasonLabel,
                    forceActiveTraining: true,
                    isSeclusionJump: isSeclusion,
                    periodLabel: label,
                    clockRangeLabel,
                  },
                );
                if (!calc.nextProfile) return null;

                onUpdateMemory((prev) => {
                  const prevClock = normalizeStoryClock(prev.storyClock);
                  const advancedBase = computeShiftedClock(prevClock);
                  const prevExactDelta = Math.max(
                    1,
                    clockToEpochMinutes(advancedBase) -
                      clockToEpochMinutes(prevClock),
                  );
                  const advancedClock = {
                    ...advancedBase,
                    initialized: true,
                    lastDeltaMinutes: prevExactDelta,
                    lastAdvanceReason: reasonLabel,
                    updatedAt: Date.now(),
                  };
                  const updatedCult =
                    applyClockDeltaToCultivation(
                      prev.cultivation || cultivationProfile,
                      prevExactDelta,
                      {
                        sceneText:
                          'bế quan đả tọa tu luyện chuyên tâm vận công luyện võ diễn võ',
                        reason: reasonLabel,
                        forceActiveTraining: true,
                        isSeclusionJump: isSeclusion,
                        periodLabel: label,
                        clockRangeLabel,
                      },
                    ).nextProfile || prev.cultivation;
                  return {
                    ...prev,
                    storyClock: advancedClock,
                    cultivation: updatedCult,
                  };
                });

                const beforeFmt = beforeClockFmt.shortDateTime;
                const afterFmt = afterClockFmt.shortDateTime;
                const deltaLabel = isSeclusion
                  ? label
                  : formatDeltaMinutesVi(exactDeltaMinutes);
                const energyShort = cultivationProfile.energyLabel
                  .split('/')[0]
                  .trim();

                if (
                  calc.becameReadyToBreakthrough ||
                  calc.nextProfile.readyToBreakthrough
                ) {
                  onNotify?.(
                    `${isSeclusion ? 'Bế quan' : 'Tu luyện'} ${label} (+${calc.expGained} ${energyShort}, → Năm ${afterClockFmt.canChiYear} ${afterClockFmt.dateStr}) — Chạm bình cảnh, đã khóa chờ chủ động đột phá!`,
                  );
                } else {
                  const extraParts: string[] = [];
                  if (calc.lockedTechniques.length > 0) {
                    extraParts.push(
                      `Công pháp chạm bình cảnh: ${calc.lockedTechniques.slice(0, 2).join(', ')}`,
                    );
                  }
                  if (calc.lockedMoves.length > 0) {
                    extraParts.push(
                      `Chiêu chạm bình cảnh: ${calc.lockedMoves.slice(0, 2).join(', ')}`,
                    );
                  }
                  onNotify?.(
                    `${isSeclusion ? 'Bế quan' : 'Tu luyện'} ${label}: +${calc.expGained} ${energyShort} (→ Năm ${afterClockFmt.canChiYear} ${afterClockFmt.dateStr})${extraParts.length ? ` · ${extraParts.join(' · ')}` : ''}.`,
                  );
                }

                return {
                  expGained: calc.expGained,
                  leveledTechniques: calc.leveledTechniques,
                  leveledMoves: calc.leveledMoves,
                  lockedTechniques: calc.lockedTechniques,
                  lockedMoves: calc.lockedMoves,
                  becameReadyToBreakthrough: calc.becameReadyToBreakthrough,
                  readyToBreakthrough: Boolean(
                    calc.nextProfile.readyToBreakthrough ||
                      calc.nextProfile.exp >= calc.nextProfile.maxExp,
                  ),
                  clockBeforeLabel: beforeFmt,
                  clockAfterLabel: afterFmt,
                  canChiBefore: `Năm ${beforeClockFmt.canChiYear} (${beforeClockFmt.dateStr})`,
                  canChiAfter: `Năm ${afterClockFmt.canChiYear} (${afterClockFmt.dateStr})`,
                  deltaLabel,
                  seclusionSummary: calc.seclusionSummary,
                  isSeclusionJump: isSeclusion,
                };
              }}
              onGenerateRankings={async (
                targetBoard: CultivationRankingBoard | 'all',
                onProgress?: (msg: string) => void,
              ) => {
                const res = await generateCultivationRankingsWithAi({
                  state: appState,
                  targetBoard,
                  onProgress,
                });
                if (!res.ok || !res.entries) {
                  return { ok: false, error: res.error };
                }
                const generatedBoards = new Set(res.boardsGenerated || []);
                onUpdateMemory((prev) => {
                  const curCult = prev.cultivation || cultivationProfile;
                  const keptOld = (curCult.rankings || []).filter(
                    (entry) => !generatedBoards.has(entry.board),
                  );
                  return {
                    ...prev,
                    cultivation: {
                      ...curCult,
                      rankings: enforceTopTenPerBoard([
                        ...keptOld,
                        ...res.entries!,
                      ]),
                      lastUpdatedAt: Date.now(),
                    },
                  };
                });
                return {
                  ok: true,
                  count: res.entries.length,
                  boardsCount: generatedBoards.size,
                };
              }}
              onUnlockRankingIntel={async (
                entry: CultivationRankingEntry,
                locationHint: string,
              ) => {
                const res = await unlockRankingNpcIntelWithAi({
                  state: appState,
                  entry,
                  locationHint,
                });
                if (!res.ok || !res.updatedEntry) {
                  return { ok: false, error: res.error };
                }
                onUpdateMemory((prev) => {
                  const curCult = prev.cultivation || cultivationProfile;
                  return {
                    ...prev,
                    cultivation: {
                      ...curCult,
                      rankings: enforceTopTenPerBoard(
                        (curCult.rankings || []).map((r) =>
                          r.id === entry.id ? res.updatedEntry! : r,
                        ),
                      ),
                      lastUpdatedAt: Date.now(),
                    },
                  };
                });
                return { ok: true };
              }}
              onRecalculateRankings={async (
                targetBoard: CultivationRankingBoard | 'all',
                onProgress?: (msg: string) => void,
              ) => {
                const res = await recalculateCultivationRankingsWithAi({
                  state: appState,
                  targetBoard,
                  onProgress,
                });
                if (!res.ok || !res.updatedRankings) {
                  return { ok: false, error: res.error };
                }
                onUpdateMemory((prev) => {
                  const curCult = prev.cultivation || cultivationProfile;
                  return {
                    ...prev,
                    cultivation: {
                      ...curCult,
                      rankings: enforceTopTenPerBoard(res.updatedRankings!),
                      lastUpdatedAt: Date.now(),
                    },
                  };
                });
                return { ok: true, changeSummary: res.changeSummary };
              }}
              onSimulateRankingSpar={async (
                targetBoard: CultivationRankingBoard | 'all',
                npcA: CultivationRankingEntry,
                npcB: CultivationRankingEntry,
                onProgress?: (msg: string) => void,
              ) => {
                // Read-only AI simulation: intentionally does NOT call onUpdateMemory or mutate MC state.
                const res = await simulateTopNpcSparWithAi({
                  state: appState,
                  targetBoard,
                  npcA,
                  npcB,
                  onProgress,
                });
                if (!res.ok || !res.summary) {
                  return { ok: false, error: res.error };
                }
                return {
                  ok: true,
                  npcAName: res.npcAName,
                  npcARank: res.npcARank,
                  npcBName: res.npcBName,
                  npcBRank: res.npcBRank,
                  boardLabel: res.boardLabel,
                  venue: res.venue,
                  summary: res.summary,
                  verdict: res.verdict,
                };
              }}
              onOpenClock={() => {
                setMemoryInitialTab('states');
                openUtilityScreen('memory');
              }}
              onClose={() => {
                setCultivationInitialSeclusionOpen(false);
                closeUtilityScreen();
              }}
              onNotify={onNotify}
            />
          )}

          {/* Dedicated Sub-Screen Content: Story Turn Statistics */}
          {activeUtility === 'stats' && (
            <div className="space-y-3.5 rounded-2xl bg-[#162032]/90 p-4 sm:p-5 ring-1 ring-inset ring-indigo-400/20 shadow-[0_12px_32px_-16px_rgba(2,8,23,0.68)]">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-[#111b2c]/90 p-3.5 ring-1 ring-inset ring-white/[0.06]">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                    <FileText className="h-3.5 w-3.5 text-sky-300" />
                    <span>Tổng số từ</span>
                  </div>
                  <div className="mt-1 text-xl font-bold text-slate-50 tabular-nums">
                    {storyStats.totalWords.toLocaleString('vi-VN')}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400 tabular-nums">
                    TB {storyStats.avgWordsPerTurn.toLocaleString('vi-VN')}{' '}
                    từ/lượt
                    {storyStats.turnCount > 0 && (
                      <>
                        {' '}
                        · Trang {safePage + 1}:{' '}
                        {storyStats.currentPageWords.toLocaleString('vi-VN')}
                      </>
                    )}
                  </div>
                </div>

                <div className="rounded-xl bg-[#111b2c]/90 p-3.5 ring-1 ring-inset ring-white/[0.06]">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                    <MessageSquare className="h-3.5 w-3.5 text-emerald-300" />
                    <span>Số lượt đã tương tác</span>
                  </div>
                  <div className="mt-1 text-xl font-bold text-slate-50 tabular-nums">
                    {storyStats.turnCount.toLocaleString('vi-VN')}{' '}
                    <span className="text-xs font-semibold text-slate-400">
                      lượt
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400 tabular-nums">
                    {storyStats.repliedTurns}/{storyStats.turnCount} lượt có
                    phản hồi AI
                    {storyStats.imageCount > 0 && (
                      <> · {storyStats.imageCount} ảnh</>
                    )}
                  </div>
                </div>

                <div className="rounded-xl bg-[#111b2c]/90 p-3.5 ring-1 ring-inset ring-white/[0.06]">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                    <Clock className="h-3.5 w-3.5 text-amber-300" />
                    <span>Thời gian TB mỗi lượt</span>
                  </div>
                  <div className="mt-1 text-xl font-bold text-slate-50 tabular-nums">
                    {storyStats.avgTimeDisplay}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    {storyStats.avgTimeHint}
                  </div>
                </div>
              </div>

              {storyStats.turnCount > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-3 text-xs text-slate-400 tabular-nums">
                  <span>
                    Lượt gọi:{' '}
                    <strong className="font-semibold text-slate-200">
                      {storyStats.userWords.toLocaleString('vi-VN')}
                    </strong>{' '}
                    từ · Lượt trả lời:{' '}
                    <strong className="font-semibold text-slate-200">
                      {storyStats.aiWords.toLocaleString('vi-VN')}
                    </strong>{' '}
                    từ
                  </span>
                  <span>
                    Đọc toàn truyện:{' '}
                    <strong className="font-semibold text-slate-200">
                      ~{storyStats.totalReadingMinutes} phút
                    </strong>
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Dedicated Sub-Screen Content: In-Story Image Generation (Seedream 5 Pro) */}
          {activeUtility === 'image' && (
            <div className="space-y-3.5 rounded-2xl bg-[#162032]/90 p-4 sm:p-5 ring-1 ring-inset ring-sky-400/20 shadow-[0_12px_32px_-16px_rgba(2,8,23,0.68)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-1.5">
                  <ImageIcon className="h-4 w-4 shrink-0 text-sky-300" />
                  <span className="text-xs font-bold text-slate-100">
                    Thiết lập sinh ảnh cho Trang {safePage + 1}
                  </span>
                  <span className="truncate text-[11px] font-medium text-sky-300">
                    · {activeTargetSummary}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateStoryImageConfig({
                        enabled: !storyImageConfig.enabled,
                      })
                    }
                    className={`min-h-[30px] rounded-lg px-2.5 text-[11px] font-semibold ring-1 ring-inset transition-colors whitespace-nowrap ${
                      storyImageConfig.enabled
                        ? 'bg-sky-500/16 text-sky-200 ring-sky-400/32'
                        : 'bg-white/[0.06] text-slate-300 ring-white/[0.09]'
                    }`}
                  >
                    Sinh ảnh: {storyImageConfig.enabled ? 'Bật' : 'Tắt'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateStoryImageConfig({
                        autoGenerate: !storyImageConfig.autoGenerate,
                      })
                    }
                    className={`min-h-[30px] rounded-lg px-2.5 text-[11px] font-semibold ring-1 ring-inset transition-colors whitespace-nowrap ${
                      storyImageConfig.autoGenerate
                        ? 'bg-emerald-500/16 text-emerald-200 ring-emerald-400/32'
                        : 'bg-white/[0.06] text-slate-300 ring-white/[0.09] hover:bg-white/[0.10]'
                    }`}
                  >
                    Tự động: {storyImageConfig.autoGenerate ? 'Bật' : 'Tắt'}
                  </button>
                </div>
              </div>

              <div className="space-y-3 border-t border-white/[0.07] pt-3">
                {/* Target Mode Selector */}
                <div>
                  <div className="mb-1.5 text-[11px] font-medium text-slate-400">
                    Đối tượng sinh ảnh
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                    {(
                      [
                        {
                          id: 'scene',
                          label: 'Cảnh truyện',
                          icon: ImageIcon,
                        },
                        {
                          id: 'npc',
                          label: npcs.length
                            ? `Chọn NPC (${npcs.length})`
                            : 'Chọn NPC',
                          icon: Users,
                        },
                        {
                          id: 'mc',
                          label: 'Nhân vật chính',
                          icon: User,
                        },
                        {
                          id: 'custom',
                          label: 'Tùy chọn',
                          icon: SlidersHorizontal,
                        },
                      ] as Array<{
                        id: StoryImageTargetMode;
                        label: string;
                        icon: typeof ImageIcon;
                      }>
                    ).map((opt) => {
                      const Icon = opt.icon;
                      const active = storyImageConfig.targetMode === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            const patch: Partial<StoryImageConfig> = {
                              targetMode: opt.id,
                            };
                            if (
                              opt.id === 'npc' &&
                              !storyImageConfig.selectedNpcId &&
                              npcs.length
                            ) {
                              patch.selectedNpcId = npcs[0].id;
                            }
                            onUpdateStoryImageConfig(patch);
                          }}
                          className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold ring-1 ring-inset transition-all ${
                            active
                              ? 'bg-sky-500/18 text-sky-100 ring-sky-400/38'
                              : 'bg-white/[0.045] text-slate-300 ring-white/[0.07] hover:bg-white/[0.09]'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* NPC Picker when mode === 'npc' */}
                {storyImageConfig.targetMode === 'npc' && (
                  <div className="space-y-2 rounded-xl bg-[#0e1625]/85 p-3 ring-1 ring-inset ring-white/[0.07]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-slate-400">
                        Chọn NPC từ hồ sơ{' '}
                        <span className="text-slate-200">
                          {activeCompanionName || 'Đồng nhân'}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => onNavigate('companion')}
                        className="text-[11px] font-semibold text-sky-300 hover:text-sky-200"
                      >
                        Quản lý NPC →
                      </button>
                    </div>

                    {npcs.length === 0 ? (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-white/[0.12] bg-white/[0.02] px-3 py-2.5 text-xs text-slate-400">
                        <span>
                          Hồ sơ hiện tại chưa có NPC nào. Hãy thêm NPC trong mục
                          Đồng nhân hoặc chuyển sang Tùy chọn.
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onNavigate('companion')}
                            className="min-h-[30px] rounded-lg bg-sky-500/16 px-2.5 text-[11px] font-semibold text-sky-200 ring-1 ring-inset ring-sky-400/30 hover:bg-sky-500/24"
                          >
                            Thêm NPC
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateStoryImageConfig({
                                targetMode: 'custom',
                              })
                            }
                            className="min-h-[30px] rounded-lg bg-white/[0.06] px-2.5 text-[11px] font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.09]"
                          >
                            Dùng Tùy chọn
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex flex-wrap gap-1.5">
                          {npcs.map((npc) => {
                            const selected = activeSelectedNpc?.id === npc.id;
                            return (
                              <button
                                key={npc.id}
                                type="button"
                                onClick={() =>
                                  onUpdateStoryImageConfig({
                                    selectedNpcId: npc.id,
                                  })
                                }
                                className={`inline-flex min-h-[34px] max-w-full items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold ring-1 ring-inset transition-colors ${
                                  selected
                                    ? 'bg-emerald-500/18 text-emerald-100 ring-emerald-400/38'
                                    : 'bg-white/[0.05] text-slate-300 ring-white/[0.07] hover:bg-white/[0.09]'
                                }`}
                              >
                                <span className="truncate">
                                  {npc.name || 'NPC'}
                                </span>
                                {npc.role && (
                                  <span className="truncate text-[10px] font-normal text-slate-400">
                                    ({npc.role})
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                        {activeSelectedNpc?.desc && (
                          <p className="line-clamp-2 text-[11px] leading-relaxed text-slate-400">
                            <span className="font-semibold text-slate-300">
                              Mô tả NPC:
                            </span>{' '}
                            {activeSelectedNpc.desc}
                          </p>
                        )}
                      </>
                    )}
                  </div>
                )}

                {/* Custom Subject / Extra Prompt Details */}
                <div>
                  <label
                    htmlFor="storyImageCustomInput"
                    className="mb-1.5 block text-[11px] font-medium text-slate-400"
                  >
                    {storyImageConfig.targetMode === 'custom'
                      ? 'Mô tả tùy chọn để sinh ảnh (nhân vật, hành động, khung cảnh...)'
                      : 'Chi tiết bổ sung (tùy chọn — góc máy, biểu cảm, trang phục, ánh sáng...)'}
                  </label>
                  <input
                    id="storyImageCustomInput"
                    type="text"
                    value={storyImageConfig.customSubject}
                    onChange={(e) =>
                      onUpdateStoryImageConfig({
                        customSubject: e.target.value,
                      })
                    }
                    placeholder={
                      storyImageConfig.targetMode === 'custom'
                        ? 'Ví dụ: Cô gái tóc bạc đứng dưới mưa đèn neon, ánh mắt bình thản...'
                        : 'Ví dụ: góc cận mặt, ánh hoàng hôn ấm áp, nụ cười nhẹ...'
                    }
                    className="w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                  />
                </div>

                {/* Art Style & Camera Angle Selector */}
                <ImageStylePicker
                  storyImageConfig={storyImageConfig}
                  onUpdateStoryImageConfig={onUpdateStoryImageConfig}
                  portraits={collectAllAvailablePortraits(appState)}
                  compact
                  onInsertVariable={(token) => {
                    const prev = storyImageConfig.customSubject || '';
                    onUpdateStoryImageConfig({
                      customSubject: prev.trim()
                        ? `${prev.trimEnd()} ${token}`
                        : token,
                    });
                  }}
                  onDownloadImage={onDownloadImage}
                  onNotify={onNotify}
                />

                {/* Editable Prompt Template & Before/After Injection Preview */}
                <ImagePromptTemplatePanel
                  appState={appState}
                  currentTurn={currentTurn}
                  storyImageConfig={storyImageConfig}
                  onUpdateStoryImageConfig={onUpdateStoryImageConfig}
                  onDownloadImage={onDownloadImage}
                  onNotify={onNotify}
                />

                {/* Selective Beat Frame Selector (Opening / Middle / Ending) */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px] font-medium text-slate-400">
                    <span>Chọn khung ảnh cần sinh theo lượt</span>
                    <span className="text-[10.5px] text-sky-300/90">
                      Đang bật {configuredBeatCount}/3 khung
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        {
                          pos: 'opening' as const,
                          label: 'Mở cảnh',
                          sub: 'Đầu đoạn',
                        },
                        {
                          pos: 'middle' as const,
                          label: 'Rõ mặt',
                          sub: 'Giữa đoạn',
                        },
                        {
                          pos: 'ending' as const,
                          label: 'Kết mở',
                          sub: 'Cuối đoạn',
                        },
                      ] as const
                    ).map((opt) => {
                      const active = enabledBeatPositions.includes(opt.pos);
                      return (
                        <button
                          key={opt.pos}
                          type="button"
                          aria-pressed={active}
                          onClick={() => handleToggleBeatPosition(opt.pos)}
                          className={`flex min-h-[44px] flex-col items-center justify-center rounded-xl px-2 py-1.5 text-center ring-1 ring-inset transition-all ${
                            active
                              ? 'bg-sky-500/18 text-sky-100 ring-sky-400/38'
                              : 'bg-white/[0.04] text-slate-400 ring-white/[0.07] hover:bg-white/[0.08] hover:text-slate-200'
                          }`}
                        >
                          <span className="text-xs font-semibold leading-tight">
                            {opt.label}
                          </span>
                          <span className="text-[10px] opacity-80">
                            {opt.sub}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        {
                          label: 'Chỉ 1 khung rõ mặt',
                          positions: ['middle'] as StoryImagePosition[],
                          count: 1 as const,
                        },
                        {
                          label: 'Đầu + Cuối',
                          positions: [
                            'opening',
                            'ending',
                          ] as StoryImagePosition[],
                          count: 2 as const,
                        },
                        {
                          label: 'Đủ 3 khung',
                          positions: [
                            'opening',
                            'middle',
                            'ending',
                          ] as StoryImagePosition[],
                          count: 3 as const,
                        },
                      ] as const
                    ).map((preset) => {
                      const isMatch =
                        enabledBeatPositions.length ===
                          preset.positions.length &&
                        preset.positions.every((p) =>
                          enabledBeatPositions.includes(p),
                        );
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() =>
                            onUpdateStoryImageConfig({
                              enabledPositions: [...preset.positions],
                              maxImagesPerTurn: preset.count,
                            })
                          }
                          className={`min-h-[26px] rounded-lg px-2 text-[10.5px] font-medium ring-1 ring-inset transition-colors ${
                            isMatch
                              ? 'bg-sky-500/16 text-sky-200 ring-sky-400/32'
                              : 'bg-white/[0.035] text-slate-400 ring-white/[0.07] hover:bg-white/[0.08] hover:text-slate-200'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Face Clarity & Avatar Identity Lock Controls */}
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  <button
                    type="button"
                    aria-pressed={preferClearFaceSolo}
                    onClick={() =>
                      onUpdateStoryImageConfig({
                        preferClearFaceSolo: !preferClearFaceSolo,
                      })
                    }
                    className={`flex items-start justify-between gap-2 rounded-xl px-3 py-2 text-left ring-1 ring-inset transition-all ${
                      preferClearFaceSolo
                        ? 'bg-emerald-500/14 text-emerald-100 ring-emerald-400/32'
                        : 'bg-white/[0.04] text-slate-300 ring-white/[0.08] hover:bg-white/[0.08]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-[11.5px] font-semibold">
                        <User className="h-3.5 w-3.5 shrink-0" />
                        <span>Ưu tiên 1 người rõ mặt</span>
                      </div>
                      <p className="mt-0.5 text-[10.5px] leading-snug text-slate-400">
                        Tránh cảnh 2+ người, quay lưng hoặc góc xa gây biến dạng
                        khuôn mặt.
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                        preferClearFaceSolo
                          ? 'bg-emerald-400/20 text-emerald-200'
                          : 'bg-white/[0.07] text-slate-400'
                      }`}
                    >
                      {preferClearFaceSolo ? 'Bật' : 'Tắt'}
                    </span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={lockAvatarIdentity}
                    onClick={() =>
                      onUpdateStoryImageConfig({
                        lockAvatarIdentity: !lockAvatarIdentity,
                      })
                    }
                    className={`flex items-start justify-between gap-2 rounded-xl px-3 py-2 text-left ring-1 ring-inset transition-all ${
                      lockAvatarIdentity
                        ? 'bg-indigo-500/15 text-indigo-100 ring-indigo-400/35'
                        : 'bg-white/[0.04] text-slate-300 ring-white/[0.08] hover:bg-white/[0.08]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-[11.5px] font-semibold">
                        <Lock className="h-3.5 w-3.5 shrink-0" />
                        <span>Khóa nhận diện từ Avatar</span>
                      </div>
                      <p className="mt-0.5 text-[10.5px] leading-snug text-slate-400">
                        Tự kéo tuổi trẻ trung, nét mặt, kiểu tóc từ avatar/hồ sơ
                        vào prompt.
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                        lockAvatarIdentity
                          ? 'bg-indigo-400/20 text-indigo-200'
                          : 'bg-white/[0.07] text-slate-400'
                      }`}
                    >
                      {lockAvatarIdentity ? 'Bật' : 'Tắt'}
                    </span>
                  </button>
                </div>

                {/* Size Selector */}
                <div>
                  <label
                    htmlFor="storyImageSizeSelect"
                    className="mb-1.5 block text-[11px] font-medium text-slate-400"
                  >
                    Tỷ lệ / Kích thước
                  </label>
                  <select
                    id="storyImageSizeSelect"
                    value={storyImageConfig.size}
                    onChange={(e) =>
                      onUpdateStoryImageConfig({ size: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-2 text-xs text-slate-100 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                  >
                    {STORY_IMAGE_SIZES.map((sz) => (
                      <option key={sz.value || 'default'} value={sz.value}>
                        {sz.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Actions Row */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                  {!hasSeedreamConfigured ? (
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-amber-200">
                      <span>
                        {appState.config.imageProvider === 'comfyui'
                          ? 'Chưa cấu hình ComfyUI URL / Workflow.'
                          : appState.config.imageProvider === 'custom'
                            ? 'Chưa có Custom Image Endpoint.'
                            : appState.config.imageProvider === 'latent'
                              ? 'Chưa nhập Latent API Key (lat_sk_...).'
                              : 'Chưa có Seedream Endpoint.'}
                      </span>
                      <button
                        type="button"
                        onClick={() => onNavigate('config')}
                        className="inline-flex min-h-[30px] items-center gap-1 rounded-lg bg-amber-500/16 px-2.5 font-semibold text-amber-100 ring-1 ring-inset ring-amber-400/32 hover:bg-amber-500/24"
                      >
                        <Settings className="h-3 w-3" />
                        <span>Mở Cấu hình</span>
                      </button>
                    </div>
                  ) : (
                    <span className="text-[11px] text-slate-400">
                      Dùng {getImageProviderLabel(appState.config.imageProvider)} đã cấu hình · Gọi tuần tự
                    </span>
                  )}

                  <div className="flex items-center gap-1.5">
                    {isGeneratingImage && (
                      <button
                        type="button"
                        onClick={onCancelStoryImage}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-rose-500/16 px-3 text-xs font-semibold text-rose-200 ring-1 ring-inset ring-rose-400/30 hover:bg-rose-500/24"
                      >
                        <Square className="h-3 w-3 fill-current" />
                        <span>Hủy ảnh</span>
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={isGeneratingImage || !currentTurn}
                      onClick={() => {
                        if (isGeneratingImage || storyImgLockRef.current) return;
                        storyImgLockRef.current = true;
                        window.setTimeout(() => {
                          storyImgLockRef.current = false;
                        }, 350);
                        onGenerateStoryImage(safePage);
                        closeUtilityScreen();
                      }}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-gradient-to-b from-sky-500 to-blue-600 px-3.5 text-xs font-semibold text-white shadow-[0_6px_16px_-6px_rgba(14,165,233,0.45)] transition-all hover:from-sky-400 hover:to-blue-500 active:scale-[0.98] disabled:opacity-45 whitespace-nowrap"
                    >
                      {isGeneratingImage ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {isGeneratingImage
                          ? 'Đang sinh ảnh...'
                          : hasAnyCurrentTurnStoryImage
                            ? `Vẽ lại (${configuredBeatCount} khung)`
                            : `Sinh ${configuredBeatCount} ảnh trang này`}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Dedicated Sub-Screen Content: Quick Story Search */}
          {activeUtility === 'search' && (
            <div className="space-y-3 rounded-2xl bg-[#162032]/90 p-4 sm:p-5 ring-1 ring-inset ring-sky-400/20 shadow-[0_12px_32px_-16px_rgba(2,8,23,0.68)]">
              <div className="flex items-center gap-1.5">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={storyQuery}
                    onChange={(e) => setStoryQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && storyMatches.length) {
                        e.preventDefault();
                        jumpToMatch(e.shiftKey ? -1 : 1);
                      }
                    }}
                    aria-label="Tìm nhanh trong nội dung truyện"
                    placeholder="Nhập từ khóa trong truyện (hỗ trợ không dấu)..."
                    className="min-h-[42px] w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 py-2 pl-9 pr-9 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                  />
                  {storyQuery && (
                    <button
                      type="button"
                      aria-label="Xóa tìm kiếm"
                      onClick={() => setStoryQuery('')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-100"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {trimmedQuery && (
                  <div className="flex shrink-0 items-center gap-1">
                    <span className="px-1.5 text-[11px] font-medium text-slate-300 tabular-nums whitespace-nowrap">
                      {storyMatches.length
                        ? currentMatchPos >= 0
                          ? `${currentMatchPos + 1} / ${storyMatches.length}`
                          : `${storyMatches.length} trang`
                        : '0 kết quả'}
                    </span>
                    <button
                      type="button"
                      disabled={!storyMatches.length}
                      aria-label="Kết quả trước"
                      onClick={() => jumpToMatch(-1)}
                      className="inline-flex h-10 w-9 items-center justify-center rounded-xl bg-white/[0.06] text-slate-200 ring-1 ring-inset ring-white/[0.08] hover:bg-white/[0.11] disabled:opacity-35"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={!storyMatches.length}
                      aria-label="Kết quả tiếp theo"
                      onClick={() => jumpToMatch(1)}
                      className="inline-flex h-10 w-9 items-center justify-center rounded-xl bg-white/[0.06] text-slate-200 ring-1 ring-inset ring-white/[0.08] hover:bg-white/[0.11] disabled:opacity-35"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {trimmedQuery ? (
                <div className="space-y-2">
                  {!storyMatches.length ? (
                    <p className="text-xs text-slate-400">
                      Không tìm thấy &quot;{trimmedQuery}&quot; trong{' '}
                      {turns.length} trang truyện.
                    </p>
                  ) : (
                    storyMatches.map((m) => {
                      const isCurrent = m.turnIndex === safePage;
                      return (
                        <button
                          key={m.turnIndex}
                          type="button"
                          onClick={() => {
                            navigateToPage(m.turnIndex);
                          }}
                          className={`block w-full rounded-xl px-3.5 py-2.5 text-left ring-1 ring-inset transition-colors ${
                            isCurrent
                              ? 'bg-sky-500/16 ring-sky-400/35'
                              : 'bg-[#0e1625]/80 ring-white/[0.06] hover:bg-white/[0.06]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="font-semibold text-sky-300 tabular-nums">
                              Trang {m.turnIndex + 1}
                              {isCurrent ? ' (Đang đọc)' : ''}
                            </span>
                            <span className="text-slate-400">
                              {m.sourceLabel}
                            </span>
                          </div>
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-300">
                            {m.snippet}
                          </p>
                        </button>
                      );
                    })
                  )}
                </div>
              ) : (
                <p className="text-xs text-slate-400">
                  Nhập tên nhân vật, địa điểm hoặc cụm từ bất kỳ để tìm xuyên
                  suốt {turns.length} trang truyện. Bấm vào kết quả để nhảy
                  thẳng tới trang đó.
                </p>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="mx-auto w-full max-w-4xl space-y-3.5">
          {/* Smart Backup Reminder Strip after X unbacked-up turns */}
          {!zenMode &&
            showBackupReminder &&
            turns.length > 0 &&
            onQuickBackup && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-amber-950/65 px-3.5 py-2.5 text-xs ring-1 ring-inset ring-amber-400/35">
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-amber-300" />
                  <span className="leading-snug text-amber-100">
                    Bạn đã chơi thêm{' '}
                    <strong className="font-bold tabular-nums">
                      {turnsSinceLastBackup} lượt
                    </strong>{' '}
                    chưa tải file backup .json về máy.
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    disabled={isQuickBackingUp}
                    onClick={onQuickBackup}
                    className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-xl bg-amber-400/22 px-3 text-xs font-semibold text-amber-50 ring-1 ring-inset ring-amber-300/45 transition-colors hover:bg-amber-400/32 active:scale-[0.98] disabled:opacity-60 whitespace-nowrap"
                  >
                    {isQuickBackingUp ? (
                      <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
                    ) : (
                      <Download className="h-3.5 w-3.5 shrink-0" />
                    )}
                    <span>Sao lưu ngay</span>
                  </button>
                  {onDismissBackupReminder && (
                    <button
                      type="button"
                      aria-label="Ẩn nhắc sao lưu"
                      onClick={onDismissBackupReminder}
                      className="shrink-0 rounded-lg p-1.5 text-amber-200/75 transition-colors hover:bg-white/10 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            )}

          {/* Compact Mobile-First Reader Control Bar */}
          <div className={`${storyPanelSurfaceClass} relative z-20 space-y-2 rounded-2xl p-2.5 sm:p-3.5`}>
            {/* Row 1: Smooth Horizontal Touch-Scroll Toolbar + Pinned Utility Dropdown (never clips popover) */}
            <div className="flex items-center justify-between gap-1.5 sm:gap-2">
              <div
                {...storyToolbarRow1Drag}
                className="mobile-h-tabs flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto flex-nowrap whitespace-nowrap touch-pan-x scrollbar-none py-0.5 sm:gap-2"
              >
                <button
                  type="button"
                  onClick={() => onNavigate('lobby')}
                  className="inline-flex min-h-[38px] sm:min-h-[36px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-white/[0.055] px-2.5 sm:px-3 text-xs font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.08] transition-all hover:bg-white/[0.10] hover:text-white active:scale-[0.98] whitespace-nowrap"
                >
                  <ArrowLeft className="h-3.5 w-3.5 shrink-0 text-slate-300" />
                  <span>Sảnh</span>
                </button>

                {zenMode && (
                  <span className="inline-flex shrink-0 items-center gap-1.5 px-1 text-xs font-medium text-slate-300 tabular-nums whitespace-nowrap">
                    <span className="shrink-0">
                      Tr. {safePage + 1}/{totalPages}
                    </span>
                  </span>
                )}

                {/* 1-Tap Quick Backup (.json) for Mobile */}
                {!zenMode && turns.length > 0 && onQuickBackup && (
                  <button
                    type="button"
                    disabled={isQuickBackingUp}
                    onClick={onQuickBackup}
                    title="Sao lưu nhanh toàn bộ truyện hiện tại ra file .json về máy (1 chạm)"
                    className={`inline-flex min-h-[38px] sm:min-h-[36px] shrink-0 items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold ring-1 ring-inset transition-all active:scale-[0.98] disabled:opacity-60 whitespace-nowrap ${
                      turnsSinceLastBackup >= 5
                        ? 'bg-amber-500/20 text-amber-100 ring-amber-400/45 hover:bg-amber-500/30'
                        : 'bg-emerald-500/14 text-emerald-200 ring-emerald-400/30 hover:bg-emerald-500/22'
                    }`}
                  >
                    {isQuickBackingUp ? (
                      <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
                    ) : (
                      <Download className="h-3.5 w-3.5 shrink-0" />
                    )}
                    <span>Sao lưu</span>
                    {turnsSinceLastBackup >= 5 && (
                      <span className="inline-flex shrink-0 items-center rounded-md bg-amber-400/25 px-1.5 py-0.5 text-[10px] leading-none font-bold tabular-nums text-amber-100">
                        +{turnsSinceLastBackup}
                      </span>
                    )}
                  </button>
                )}

                {/* Zen Mode (Đọc tập trung) Toggle Button */}
                <button
                  type="button"
                  aria-pressed={zenMode}
                  onClick={handleToggleZenMode}
                  title={
                    zenMode
                      ? 'Thoát chế độ Đọc tập trung (hiện lại thanh Gợi ý và Lượt mới)'
                      : 'Bật chế độ Đọc tập trung (ẩn các nút thao tác để tập trung đọc truyện)'
                  }
                  className={`inline-flex min-h-[38px] sm:min-h-[36px] shrink-0 items-center justify-center gap-1.5 rounded-xl px-2.5 sm:px-3 text-xs font-semibold ring-1 ring-inset transition-all active:scale-[0.98] whitespace-nowrap ${
                    zenMode
                      ? 'bg-emerald-500/20 text-emerald-100 ring-emerald-400/45 shadow-[0_4px_14px_-6px_rgba(16,185,129,0.45)] hover:bg-emerald-500/28'
                      : 'bg-white/[0.055] text-slate-200 ring-white/[0.08] hover:bg-white/[0.10] hover:text-white'
                  }`}
                >
                  <BookOpen
                    className={`h-3.5 w-3.5 shrink-0 ${
                      zenMode ? 'text-emerald-300' : 'text-sky-300'
                    }`}
                  />
                  <span className="sm:hidden">
                    {zenMode ? 'Thoát' : 'Tập trung'}
                  </span>
                  <span className="hidden sm:inline">
                    {zenMode ? 'Thoát tập trung' : 'Đọc tập trung'}
                  </span>
                </button>

                {/* Active SillyTavern Preset Quick Badge */}
                {!zenMode && activeStPresetSummary.pack && (
                  <button
                    type="button"
                    onClick={() => onNavigate('preset')}
                    title={`Preset: ${activeStPresetSummary.pack.name} · ${activeStPresetSummary.activeCount} mục đang bật — chạm để quản lý`}
                    className="inline-flex min-h-[38px] sm:min-h-[36px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-500/16 px-2.5 text-xs font-semibold text-emerald-100 ring-1 ring-inset ring-emerald-400/35 transition-all hover:bg-emerald-500/24 active:scale-[0.98] whitespace-nowrap tabular-nums"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
                    <span>
                      Preset ({activeStPresetSummary.activeCount} Active)
                    </span>
                  </button>
                )}

                {/* Quick 1-tap Showbiz Phone Button — CHỈ hiện khi bật Smartphone UI trong Cài đặt */}
                {!zenMode && canUseShowbizPhoneUi && (
                  <button
                    type="button"
                    onClick={() => openUtilityScreen('showbiz_phone')}
                    title="Mở Điện thoại Showbiz (DM, Chat nhóm, MXH, Beef, Hợp đồng)"
                    aria-label="Mở Điện thoại Showbiz"
                    className={`relative inline-flex min-h-[38px] sm:min-h-[36px] shrink-0 items-center justify-center gap-1.5 rounded-xl px-2.5 sm:px-3 text-xs font-semibold ring-1 ring-inset transition-colors active:scale-[0.98] whitespace-nowrap ${
                      phoneUnread.totalInboxUnread > 0
                        ? 'bg-rose-500/18 text-rose-100 ring-rose-400/45 hover:bg-rose-500/26'
                        : 'bg-amber-500/14 text-amber-100 ring-amber-400/30 hover:bg-amber-500/22'
                    }`}
                  >
                    <Smartphone
                      className={`h-3.5 w-3.5 shrink-0 ${
                        phoneUnread.totalInboxUnread > 0
                          ? 'text-rose-300'
                          : 'text-amber-300'
                      }`}
                    />
                    <span>Điện thoại</span>
                    {totalPhoneAlertCount > 0 && (
                      <span
                        className={`inline-flex h-[17px] min-w-[17px] shrink-0 items-center justify-center rounded-full px-1 text-[10px] font-extrabold tabular-nums ${
                          phoneUnread.totalInboxUnread > 0
                            ? 'bg-rose-500 text-white'
                            : 'bg-amber-400 text-slate-950'
                        }`}
                      >
                        {totalPhoneAlertCount > 99
                          ? '99+'
                          : totalPhoneAlertCount}
                      </span>
                    )}
                  </button>
                )}

                {/* Quick 1-tap Cửa hàng Flagship Button — CHỈ hiện khi bật Smartphone UI trong Cài đặt */}
                {!zenMode && canUseShowbizPhoneUi && (
                  <button
                    type="button"
                    onClick={handleOpenFlagshipFromMainUi}
                    title="Mở nhanh Cửa hàng Flagship (Wavys LAB & 36+ Nhà mốt)"
                    aria-label="Mở Cửa hàng Flagship"
                    className="inline-flex min-h-[38px] sm:min-h-[36px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-500/14 px-2.5 sm:px-3 text-xs font-semibold text-emerald-100 ring-1 ring-inset ring-emerald-400/32 transition-colors hover:bg-emerald-500/24 active:scale-[0.98] whitespace-nowrap"
                  >
                    <Store className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
                    <span>Flagship</span>
                  </button>
                )}

                {/* Quick 1-tap MVU Button — Kiếm Hiệp, Tiên Hiệp, One Piece & Showbiz */}
                {!zenMode && mvuEligibility.eligible && (
                  <button
                    type="button"
                    onClick={() => {
                      setUtilityMenuOpen(false);
                      setMvuOpen(true);
                    }}
                    title={mvuFlavorMeta.buttonTitle}
                    aria-label={mvuFlavorMeta.buttonAriaLabel}
                    className={`inline-flex min-h-[38px] sm:min-h-[36px] shrink-0 items-center justify-center gap-1.5 rounded-xl px-2.5 sm:px-3 text-xs font-semibold ring-1 ring-inset transition-colors active:scale-[0.98] whitespace-nowrap ${
                      mvuEligibility.flavor === 'pokemon'
                        ? 'bg-[#dc2626]/90 text-white ring-[#38bdf8]/70 hover:bg-[#b91c1c]'
                        : mvuEligibility.flavor === 'showbiz'
                          ? 'bg-[#1a1712] text-[#f3d98b] ring-[#d4af37]/50 hover:bg-[#241f16]'
                          : mvuEligibility.flavor === 'dong_kinh'
                            ? 'bg-[#361814]/90 text-[#f6e4c1] ring-[#b79b5c]/60 hover:bg-[#491e18]'
                            : mvuEligibility.flavor === 'different_life'
                              ? 'bg-sky-500/18 text-sky-100 ring-sky-400/45 hover:bg-sky-500/28'
                              : mvuEligibility.flavor === 'cyberpunk'
                                ? 'bg-[#081222] text-cyan-200 ring-cyan-400/50 hover:bg-[#0d1c33]'
                                : mvuEligibility.flavor === 'webnovel'
                                  ? 'bg-[#1a1510] text-amber-200 ring-amber-400/50 hover:bg-[#261e15]'
                                  : mvuEligibility.flavor === 'xianxia'
                                    ? 'bg-emerald-500/16 text-emerald-100 ring-emerald-400/38 hover:bg-emerald-500/26'
                                    : mvuEligibility.flavor === 'one_piece'
                                      ? 'bg-sky-500/16 text-sky-100 ring-sky-400/38 hover:bg-sky-500/26'
                                      : 'bg-amber-500/16 text-amber-100 ring-amber-400/38 hover:bg-amber-500/26'
                    }`}
                  >
                    {mvuEligibility.flavor === 'pokemon' ? (
                      <Compass className="h-3.5 w-3.5 shrink-0 text-[#38bdf8]" />
                    ) : mvuEligibility.flavor === 'one_piece' ? (
                      <Anchor className="h-3.5 w-3.5 shrink-0 text-sky-300" />
                    ) : mvuEligibility.flavor === 'showbiz' ? (
                      <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#d4af37]" />
                    ) : mvuEligibility.flavor === 'cyberpunk' ? (
                      <Cpu className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
                    ) : mvuEligibility.flavor === 'webnovel' ? (
                      <Feather className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                    ) : (
                      <ScrollText
                        className={`h-3.5 w-3.5 shrink-0 ${
                          mvuEligibility.flavor === 'xianxia'
                            ? 'text-emerald-300'
                            : 'text-amber-300'
                        }`}
                      />
                    )}
                    <span>{mvuEligibility.flavor === 'pokemon' ? 'Pokédex' : 'MVU'}</span>
                  </button>
                )}

                {/* Quick 1-tap Prose Length Toggle (Gọn nhịp ~1.800–2.100 chữ / Trường thiên 3.000–4.000 chữ) */}
                {!zenMode && onToggleLongProse && (
                  <button
                    type="button"
                    aria-pressed={longProseEnabled}
                    onClick={onToggleLongProse}
                    title={
                      longProseEnabled
                        ? 'Độ dài chính văn: Trường thiên (3.000–4.000 chữ) — bấm để chuyển về Gọn nhịp (~1.800–2.100 chữ)'
                        : 'Độ dài chính văn: Gọn nhịp (~1.800–2.100 chữ) — bấm để bật Trường thiên (3.000–4.000 chữ)'
                    }
                    aria-label={
                      longProseEnabled
                        ? 'Độ dài chính văn đang bật Trường thiên'
                        : 'Độ dài chính văn đang ở Gọn nhịp'
                    }
                    className={`inline-flex min-h-[38px] sm:min-h-[36px] shrink-0 items-center justify-center gap-1.5 rounded-xl px-2.5 sm:px-3 text-xs font-semibold ring-1 ring-inset transition-colors active:scale-[0.98] whitespace-nowrap ${
                      longProseEnabled
                        ? 'bg-violet-500/18 text-violet-100 ring-violet-400/42 hover:bg-violet-500/26'
                        : 'bg-white/[0.055] text-slate-200 ring-white/[0.08] hover:bg-white/[0.10] hover:text-white'
                    }`}
                  >
                    {longProseEnabled ? (
                      <BookOpen className="h-3.5 w-3.5 shrink-0 text-violet-300" />
                    ) : (
                      <FileText className="h-3.5 w-3.5 shrink-0 text-slate-300" />
                    )}
                    <span>{longProseEnabled ? 'Trường thiên' : 'Gọn nhịp'}</span>
                  </button>
                )}
              </div>

              {/* Tiện ích Dropdown / Popover (kept outside overflow-x-auto so menu popover is never clipped) */}
              {!zenMode && (
                <div ref={utilityMenuRef} className="relative shrink-0">
                    <button
                      type="button"
                      aria-haspopup="menu"
                      aria-expanded={utilityMenuOpen}
                      onClick={() => setUtilityMenuOpen((v) => !v)}
                      className={`inline-flex min-h-[40px] sm:min-h-[36px] items-center justify-center gap-1.5 rounded-xl px-2.5 sm:px-3 text-xs font-semibold ring-1 ring-inset transition-all active:scale-[0.98] whitespace-nowrap shrink-0 ${
                        utilityMenuOpen
                          ? 'bg-sky-500/18 text-sky-100 ring-sky-400/38'
                          : 'bg-white/[0.055] text-slate-200 ring-white/[0.08] hover:bg-white/[0.10] hover:text-white'
                      }`}
                    >
                      <LayoutGrid className="h-3.5 w-3.5 shrink-0 text-sky-300" />
                      <span>Tiện ích</span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 shrink-0 transition-transform duration-150 ${
                          utilityMenuOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {utilityMenuOpen && (
                      <div
                        role="menu"
                        aria-label="Menu tiện ích truyện"
                        className="absolute right-0 top-full z-40 mt-2 w-[min(324px,calc(100vw-2rem))] rounded-2xl bg-[#162134]/98 p-2 ring-1 ring-white/[0.10] shadow-xl"
                      >
                        <div className="space-y-1">
                          {/* Độ dài chính văn — Gạt nhanh Gọn nhịp / Trường thiên */}
                          {onToggleLongProse && (
                            <>
                              <button
                                type="button"
                                role="menuitemcheckbox"
                                aria-checked={longProseEnabled}
                                onClick={onToggleLongProse}
                                className={`flex min-h-[48px] w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left transition-colors ${
                                  longProseEnabled
                                    ? 'bg-violet-500/12 text-violet-50 hover:bg-violet-500/18'
                                    : 'text-slate-200 hover:bg-white/[0.06]'
                                }`}
                              >
                                <div className="flex min-w-0 items-center gap-2.5">
                                  {longProseEnabled ? (
                                    <BookOpen className="h-4 w-4 shrink-0 text-violet-300" />
                                  ) : (
                                    <FileText className="h-4 w-4 shrink-0 text-slate-300" />
                                  )}
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-1.5 text-xs font-semibold">
                                      <span>Độ dài chính văn</span>
                                      <span
                                        className={`text-[10.5px] font-semibold ${
                                          longProseEnabled
                                            ? 'text-violet-300'
                                            : 'text-slate-400'
                                        }`}
                                      >
                                        · {longProseEnabled ? 'Trường thiên' : 'Gọn nhịp'}
                                      </span>
                                    </div>
                                    <div className="truncate text-[10.5px] text-slate-400 tabular-nums">
                                      {longProseEnabled
                                        ? '3.000–4.000 chữ · Sâu tâm lý, chiêu thức & Lorebook'
                                        : '~1.800–2.100 chữ · Nhịp nhanh, gọn ý & ổn định'}
                                    </div>
                                  </div>
                                </div>
                                <span
                                  aria-hidden="true"
                                  className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                                    longProseEnabled
                                      ? 'bg-violet-500'
                                      : 'bg-white/[0.14]'
                                  }`}
                                >
                                  <span
                                    className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform ${
                                      longProseEnabled
                                        ? 'translate-x-[18px]'
                                        : 'translate-x-[3px]'
                                    }`}
                                  />
                                </span>
                              </button>
                              <div className="my-1 border-t border-white/[0.07]" />
                            </>
                          )}

                          {/* 0. Điện thoại Showbiz — CHỈ hiện khi bật Smartphone UI trong Cài đặt */}
                          {canUseShowbizPhoneUi && (
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => openUtilityScreen('showbiz_phone')}
                              className="flex min-h-[44px] w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-slate-200 transition-colors hover:bg-white/[0.06]"
                            >
                              <div className="flex min-w-0 items-center gap-2.5">
                                <Smartphone className="h-4 w-4 shrink-0 text-amber-300" />
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5 text-xs font-semibold">
                                    <span>Điện thoại Showbiz</span>
                                    {totalPhoneAlertCount > 0 && (
                                      <span
                                        className={`inline-flex h-[16px] min-w-[16px] items-center justify-center rounded-full px-1 text-[9.5px] font-extrabold tabular-nums ${
                                          phoneUnread.totalInboxUnread > 0
                                            ? 'bg-rose-500 text-white'
                                            : 'bg-amber-400 text-slate-950'
                                        }`}
                                      >
                                        {totalPhoneAlertCount > 99
                                          ? '99+'
                                          : totalPhoneAlertCount}
                                      </span>
                                    )}
                                  </div>
                                  <div className="truncate text-[11px] text-slate-400 tabular-nums">
                                    {phoneUnread.totalInboxUnread > 0
                                      ? [
                                          phoneUnread.dmUnread > 0
                                            ? `${phoneUnread.dmUnread} DM mới`
                                            : '',
                                          phoneUnread.groupUnread > 0
                                            ? `${phoneUnread.groupUnread} tin nhóm`
                                            : '',
                                          phoneUnread.commentUnread > 0
                                            ? `${phoneUnread.commentUnread} bình luận MXH`
                                            : '',
                                          unreadContractOffersCount > 0
                                            ? `${unreadContractOffersCount} hợp đồng`
                                            : '',
                                        ]
                                          .filter(Boolean)
                                          .join(' · ')
                                      : unreadContractOffersCount > 0
                                        ? `${unreadContractOffersCount} lời mời hợp đồng mới · ${appState.showbizPhone?.contacts?.length || 0} liên hệ`
                                        : `DM · Chat nhóm · MXH · Beef (${appState.showbizPhone?.contacts?.length || 0} liên hệ)`}
                                  </div>
                                </div>
                              </div>
                              <span className="shrink-0 text-[11px] font-medium text-amber-300">
                                Mở →
                              </span>
                            </button>
                          )}

                          {/* 0b. Cửa hàng Flagship — CHỈ hiện khi bật Smartphone UI trong Cài đặt */}
                          {canUseShowbizPhoneUi && (
                            <button
                              type="button"
                              role="menuitem"
                              onClick={handleOpenFlagshipFromMainUi}
                              className="flex min-h-[44px] w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-slate-200 transition-colors hover:bg-white/[0.06]"
                            >
                              <div className="flex min-w-0 items-center gap-2.5">
                                <Store className="h-4 w-4 shrink-0 text-emerald-300" />
                                <div className="min-w-0">
                                  <div className="text-xs font-semibold">
                                    Cửa hàng Flagship
                                  </div>
                                  <div className="truncate text-[11px] text-slate-400">
                                    Gian hàng Wavys LAB · Sản phẩm mở bán &amp; 36+ Nhà mốt
                                  </div>
                                </div>
                              </div>
                              <span className="shrink-0 text-[11px] font-medium text-emerald-300">
                                Mở →
                              </span>
                            </button>
                          )}

                          {/* 1. Tìm kiếm */}
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => openUtilityScreen('search')}
                            className="flex min-h-[44px] w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-slate-200 transition-colors hover:bg-white/[0.06]"
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <Search className="h-4 w-4 shrink-0 text-sky-300" />
                              <div className="min-w-0">
                                <div className="text-xs font-semibold">
                                  Tìm kiếm
                                </div>
                                <div className="truncate text-[11px] text-slate-400">
                                  {trimmedQuery
                                    ? `"${trimmedQuery}" · ${storyMatches.length} trang`
                                    : 'Tìm nhanh từ khóa trong truyện'}
                                </div>
                              </div>
                            </div>
                            <span className="shrink-0 text-[11px] font-medium text-sky-300">
                              Mở →
                            </span>
                          </button>

                          {/* 2. Ký ức / AI Ghi nhớ */}
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setMemoryInitialTab('lorebook');
                              openUtilityScreen('memory');
                            }}
                            className="flex min-h-[44px] w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-slate-200 transition-colors hover:bg-white/[0.06]"
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <Brain className="h-4 w-4 shrink-0 text-violet-300" />
                              <div className="min-w-0">
                                <div className="text-xs font-semibold">
                                  Ký ức / AI Ghi nhớ
                                </div>
                                <div className="truncate text-[11px] text-slate-400">
                                  {memorySummarySubtitle}
                                </div>
                              </div>
                            </div>
                            <span className="shrink-0 text-[11px] font-medium text-sky-300">
                              Mở →
                            </span>
                          </button>

                          {/* 2.1 Đổi Nhân Vật Chính ({{user}}) trực tiếp trong Save */}
                          {onOpenSwitchMainCharacter && (
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setUtilityMenuOpen(false);
                                onOpenSwitchMainCharacter();
                              }}
                              className="flex min-h-[44px] w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-slate-200 transition-colors hover:bg-white/[0.06]"
                            >
                              <div className="flex min-w-0 items-center gap-2.5">
                                <UserCheck className="h-4 w-4 shrink-0 text-amber-300" />
                                <div className="min-w-0">
                                  <div className="text-xs font-semibold">
                                    Đổi Nhân Vật Chính ({'{{user}}'})
                                  </div>
                                  <div className="truncate text-[11px] text-slate-400">
                                    Hiện tại: {mcName || 'Chưa đặt tên'} · Đổi tên &amp; đồng bộ Save
                                  </div>
                                </div>
                              </div>
                              <span className="shrink-0 text-[11px] font-medium text-amber-300">
                                Đổi →
                              </span>
                            </button>
                          )}

                          {/* 2a. MVU đa thể loại (Kiếm Hiệp / Tiên Hiệp / One Piece / Showbiz) */}
                          {mvuEligibility.eligible && (
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setUtilityMenuOpen(false);
                                setMvuOpen(true);
                              }}
                              className="flex min-h-[44px] w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-slate-200 transition-colors hover:bg-white/[0.06]"
                            >
                              <div className="flex min-w-0 items-center gap-2.5">
                                {mvuEligibility.flavor === 'pokemon' ? (
                                  <Compass className="h-4 w-4 shrink-0 text-[#38bdf8]" />
                                ) : mvuEligibility.flavor === 'one_piece' ? (
                                  <Anchor className="h-4 w-4 shrink-0 text-sky-300" />
                                ) : mvuEligibility.flavor === 'showbiz' ? (
                                  <Sparkles className="h-4 w-4 shrink-0 text-[#d4af37]" />
                                ) : (
                                  <ScrollText
                                    className={`h-4 w-4 shrink-0 ${
                                      mvuEligibility.flavor === 'xianxia'
                                        ? 'text-emerald-300'
                                        : 'text-amber-300'
                                    }`}
                                  />
                                )}
                                <div className="min-w-0">
                                  <div className="text-xs font-semibold">
                                    {mvuFlavorMeta.panelTitle}
                                  </div>
                                  <div className="truncate text-[11px] text-slate-400 tabular-nums">
                                    {mvuEligibility.flavor === 'sillytavern_card'
                                      ? [
                                          cardDynamicSummary?.primaryBadge,
                                          ...((cardDynamicSummary?.pinnedResources || [])
                                            .slice(0, 2)
                                            .map((r) => `${r.label}: ${r.displayValue}`)),
                                          cardDynamicSummary &&
                                          cardDynamicSummary.totalLeafVars > 0
                                            ? `${cardDynamicSummary.totalLeafVars} biến`
                                            : null,
                                        ]
                                          .filter(Boolean)
                                          .join(' · ') || 'Hồ Sơ Dynamic Card · Biến Số & Tài Nguyên'
                                      : mvuEligibility.flavor === 'pokemon'
                                      ? `${resolvedMvu.snapshot?.pokemon?.party?.length ?? (appState.world?.pokemonStarter ? 1 : 0)}/6 Đội Hình · ${resolvedMvu.snapshot?.pokemon?.pcBox?.length ?? 0} Kho PC · ${resolvedMvu.snapshot?.pokemon?.moneyLabel || '₽ 3.000'}`
                                      : mvuEligibility.flavor === 'showbiz'
                                        ? `${resolvedMvu.snapshot?.showbiz?.starTier || resolvedMvu.snapshot?.destiny.realm || 'Hồ Sơ Đỉnh Lưu'} · Sự Nghiệp · Brand · Tài Sản · Gia Đình`
                                        : resolvedMvu.snapshot
                                          ? `${resolvedMvu.snapshot.destiny.realm || 'Mệnh Cách'} · ${resolvedMvu.snapshot.techniques.length} ${mvuFlavorMeta.techUnit} · ${resolvedMvu.snapshot.inventory.length} ${mvuFlavorMeta.itemUnit} · ${resolvedMvu.snapshot.relations.length} ${mvuFlavorMeta.relUnit}`
                                          : 'Mệnh Cách · Công Pháp · Hành Trang · Nhân Mạch'}
                                  </div>
                                </div>
                              </div>
                              <span
                                className={`shrink-0 text-[11px] font-medium ${
                                  mvuEligibility.flavor === 'pokemon'
                                    ? 'text-[#38bdf8]'
                                    : mvuEligibility.flavor === 'showbiz'
                                      ? 'text-[#d4af37]'
                                      : mvuEligibility.flavor === 'xianxia'
                                        ? 'text-emerald-300'
                                        : mvuEligibility.flavor === 'one_piece'
                                          ? 'text-sky-300'
                                          : 'text-amber-300'
                                }`}
                              >
                                Mở →
                              </span>
                            </button>
                          )}

                          {/* 2b. Hồ sơ Tu luyện / Võ học & Túi đồ (chỉ hiện khi không dùng chế độ MVU) */}
                          {cultivationProfile && !mvuEligibility.eligible && (
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setCultivationInitialTab('realm');
                                openUtilityScreen('cultivation');
                              }}
                              className="flex min-h-[44px] w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-slate-200 transition-colors hover:bg-white/[0.06]"
                            >
                              <div className="flex min-w-0 items-center gap-2.5">
                                <Swords className="h-4 w-4 shrink-0 text-emerald-300" />
                                <div className="min-w-0">
                                  <div className="text-xs font-semibold">
                                    Tu luyện &amp; Túi đồ
                                  </div>
                                  <div className="truncate text-[11px] text-slate-400 tabular-nums">
                                    {cultivationDisplay?.fullLabel ||
                                      cultivationProfile.realmName}{' '}
                                    ·{' '}
                                    {cultivationProfile.readyToBreakthrough ||
                                    cultivationProfile.exp >=
                                      cultivationProfile.maxExp
                                      ? 'Sẵn sàng đột phá'
                                      : `${cultivationProfile.exp}/${cultivationProfile.maxExp}`}{' '}
                                    · {cultivationProfile.techniques.length} công
                                    pháp · {cultivationProfile.inventory.length}{' '}
                                    vật phẩm
                                  </div>
                                </div>
                              </div>
                              <span className="shrink-0 text-[11px] font-medium text-sky-300">
                                Mở →
                              </span>
                            </button>
                          )}

                          {/* 3. Sinh ảnh trong truyện */}
                          <div className="flex min-h-[44px] items-center justify-between gap-2 rounded-xl px-3 py-2 text-slate-200 transition-colors hover:bg-white/[0.06]">
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                if (!storyImageConfig.enabled) {
                                  onUpdateStoryImageConfig({ enabled: true });
                                }
                                openUtilityScreen('image');
                              }}
                              className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                            >
                              <Sparkles className="h-4 w-4 shrink-0 text-sky-300" />
                              <div className="min-w-0">
                                <div className="text-xs font-semibold">
                                  Sinh ảnh trong truyện
                                </div>
                                <div className="truncate text-[11px] text-slate-400">
                                  {storyImageConfig.enabled
                                    ? activeTargetSummary
                                    : `Đang tắt · ${getImageProviderLabel(appState.config.imageProvider)}`}
                                </div>
                              </div>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onUpdateStoryImageConfig({
                                  enabled: !storyImageConfig.enabled,
                                });
                              }}
                              className={`min-h-[30px] shrink-0 rounded-lg px-2.5 text-[11px] font-semibold ring-1 ring-inset transition-colors whitespace-nowrap ${
                                storyImageConfig.enabled
                                  ? 'bg-emerald-500/16 text-emerald-200 ring-emerald-400/30'
                                  : 'bg-white/[0.06] text-slate-300 ring-white/[0.09]'
                              }`}
                            >
                              {storyImageConfig.enabled ? 'Bật' : 'Tắt'}
                            </button>
                          </div>

                          {/* 4. Thư viện Ảnh Nhân vật / NPC */}
                          <div className="flex min-h-[44px] items-center justify-between gap-2 rounded-xl px-3 py-2 text-slate-200 transition-colors hover:bg-white/[0.06]">
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => openUtilityScreen('portraits')}
                              className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                            >
                              <Users className="h-4 w-4 shrink-0 text-emerald-300" />
                              <div className="min-w-0">
                                <div className="text-xs font-semibold">
                                  Ảnh nhân vật / NPC
                                </div>
                                <div className="truncate text-[11px] text-slate-400 tabular-nums">
                                  {portraitCountSummary}
                                </div>
                              </div>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdatePortraitBank((prev) => ({
                                  ...prev,
                                  autoGenerateOnAppear:
                                    !prev.autoGenerateOnAppear,
                                }))
                              }
                              title="Bật/Tắt tự sinh ảnh NPC chạy ngầm khi xuất hiện"
                              className={`min-h-[30px] shrink-0 rounded-lg px-2 text-[11px] font-semibold ring-1 ring-inset transition-colors whitespace-nowrap ${
                                portraitBank?.autoGenerateOnAppear
                                  ? 'bg-emerald-500/16 text-emerald-200 ring-emerald-400/30'
                                  : 'bg-white/[0.06] text-slate-300 ring-white/[0.09]'
                              }`}
                            >
                              {portraitBank?.autoGenerateOnAppear
                                ? 'Tự động'
                                : 'Thủ công'}
                            </button>
                          </div>

                          {/* 4b. Giao diện chọn ảnh nhanh (modal) */}
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setUtilityMenuOpen(false);
                              setImagePickerTarget({ mode: 'composer' });
                            }}
                            className="flex min-h-[44px] w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-slate-200 transition-colors hover:bg-white/[0.06]"
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <ImageIcon className="h-4 w-4 shrink-0 text-sky-300" />
                              <div className="min-w-0">
                                <div className="text-xs font-semibold">
                                  Chọn ảnh
                                </div>
                                <div className="truncate text-[11px] text-slate-400">
                                  Ảnh NV/NPC, ảnh truyện &amp; đính kèm
                                </div>
                              </div>
                            </div>
                            <span className="shrink-0 text-[11px] font-medium text-sky-300">
                              Mở
                            </span>
                          </button>

                          {/* 5. Thống kê */}
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => openUtilityScreen('stats')}
                            className="flex min-h-[44px] w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-slate-200 transition-colors hover:bg-white/[0.06]"
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <BarChart3 className="h-4 w-4 shrink-0 text-indigo-300" />
                              <div className="min-w-0">
                                <div className="text-xs font-semibold">
                                  Thống kê
                                </div>
                                <div className="truncate text-[11px] text-slate-400 tabular-nums">
                                  {storyStats.totalWords.toLocaleString(
                                    'vi-VN',
                                  )}{' '}
                                  từ · {storyStats.turnCount} lượt
                                </div>
                              </div>
                            </div>
                            <span className="shrink-0 text-[11px] font-medium text-sky-300">
                              Mở →
                            </span>
                          </button>

                          {/* 6. Cài đặt hệ thống (mở trang riêng) */}
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setUtilityMenuOpen(false);
                              onNavigate('config');
                            }}
                            className="flex min-h-[44px] w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-slate-200 transition-colors hover:bg-white/[0.06]"
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <Settings className="h-4 w-4 shrink-0 text-slate-300" />
                              <div className="min-w-0">
                                <div className="text-xs font-semibold">
                                  Cài đặt hệ thống
                                </div>
                                <div className="truncate text-[11px] text-slate-400">
                                  Proxy API, Model &amp; Seedream 5 Pro
                                </div>
                              </div>
                            </div>
                            <span className="shrink-0 text-[11px] font-medium text-sky-300">
                              Mở →
                            </span>
                          </button>

                          <div className="my-1 border-t border-white/[0.07]" />

                          {/* Chế độ Lyric 4-Bar (mô-đun ẩn gọn nhẹ) */}
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              onToggleLyricMode();
                              setUtilityMenuOpen(false);
                            }}
                            className="flex min-h-[42px] w-full items-center justify-between gap-2.5 rounded-xl px-3 py-1.5 text-left text-slate-200 transition-colors hover:bg-white/[0.06]"
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <Music2
                                className={`h-4 w-4 shrink-0 ${
                                  lyricModeEnabled
                                    ? 'text-emerald-300'
                                    : 'text-slate-400'
                                }`}
                              />
                              <div className="min-w-0">
                                <div className="text-xs font-semibold">
                                  Lyric 4-Bar (Diễn theo nhạc)
                                </div>
                                <div className="truncate text-[10px] text-slate-400">
                                  Giữ nguyên văn ca từ · NPC diễn nhịp 4 bar
                                </div>
                              </div>
                            </div>
                            <span
                              className={`shrink-0 text-[11px] font-semibold ${
                                lyricModeEnabled
                                  ? 'text-emerald-300'
                                  : 'text-slate-400'
                              }`}
                            >
                              {lyricModeEnabled ? 'Bật' : 'Tắt'}
                            </span>
                          </button>

                          {/* Hậu kỳ */}
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              onTogglePostMeta();
                              setUtilityMenuOpen(false);
                            }}
                            className="flex min-h-[42px] w-full items-center justify-between gap-2.5 rounded-xl px-3 py-1.5 text-left text-slate-200 transition-colors hover:bg-white/[0.06]"
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              {showPostMeta ? (
                                <Eye className="h-4 w-4 shrink-0 text-emerald-300" />
                              ) : (
                                <EyeOff className="h-4 w-4 shrink-0 text-slate-400" />
                              )}
                              <span className="text-xs font-semibold">
                                Hậu kỳ (thẻ meta)
                              </span>
                            </div>
                            <span
                              className={`shrink-0 text-[11px] font-semibold ${
                                showPostMeta
                                  ? 'text-emerald-300'
                                  : 'text-slate-400'
                              }`}
                            >
                              {showPostMeta ? 'Hiện' : 'Ẩn'}
                            </span>
                          </button>

                          {/* Ẩn / Hiện thanh mục cấu hình dưới */}
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              onToggleBottomNav();
                              setUtilityMenuOpen(false);
                            }}
                            className="flex min-h-[42px] w-full items-center justify-between gap-2.5 rounded-xl px-3 py-1.5 text-left text-slate-200 transition-colors hover:bg-white/[0.06]"
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <PanelBottom
                                className={`h-4 w-4 shrink-0 ${
                                  hideBottomNav
                                    ? 'text-amber-300'
                                    : 'text-slate-400'
                                }`}
                              />
                              <span className="text-xs font-semibold">
                                {hideBottomNav
                                  ? 'Hiện thanh mục dưới'
                                  : 'Ẩn thanh mục dưới'}
                              </span>
                            </div>
                            <span
                              className={`shrink-0 text-[11px] font-semibold ${
                                hideBottomNav
                                  ? 'text-amber-300'
                                  : 'text-slate-400'
                              }`}
                            >
                              {hideBottomNav ? 'Đang ẩn' : 'Đang hiện'}
                            </span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
            </div>

            {/* Row 2: Compact AI Generation, Pure-Text / Auto-Image & Display Controls (Single-row horizontal touch scroll, zero grid wrapping) */}
            {!zenMode && (
              <div
                {...storyToolbarRow2Drag}
                className="mobile-h-tabs flex items-center gap-1.5 overflow-x-auto flex-nowrap whitespace-nowrap touch-pan-x scrollbar-none border-t border-white/[0.07] pt-2 pb-0.5 sm:gap-2"
              >
                <button
                  type="button"
                  aria-pressed={streamEnabled}
                  onClick={onToggleStream}
                  title={
                    isGenerating
                      ? streamEnabled
                        ? 'Đang stream phản hồi AI (bấm để tắt stream cho lượt sau)'
                        : 'Đang gọi AI không stream'
                      : streamEnabled
                        ? 'Chế độ Stream đang bật (bấm để tắt)'
                        : 'Chế độ Stream đang tắt (bấm để bật)'
                  }
                  className={`inline-flex min-h-[38px] sm:min-h-[36px] shrink-0 items-center justify-center gap-1.5 rounded-xl px-2.5 sm:px-3 text-[11.5px] sm:text-xs font-semibold ring-1 ring-inset transition-all active:scale-[0.98] whitespace-nowrap ${
                    isGenerating
                      ? streamEnabled
                        ? 'bg-emerald-500/20 text-emerald-100 ring-emerald-400/42'
                        : 'bg-sky-500/18 text-sky-100 ring-sky-400/38'
                      : streamEnabled
                        ? 'bg-emerald-500/14 text-emerald-200 ring-emerald-400/28 hover:bg-emerald-500/22'
                        : 'bg-white/[0.05] text-slate-400 ring-white/[0.08] hover:bg-white/[0.09] hover:text-slate-200'
                  }`}
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
                      <span>
                        {genPhase === 'receiving'
                          ? 'Đang nhận dữ liệu...'
                          : 'Đang kết nối máy chủ...'}
                      </span>
                    </>
                  ) : streamEnabled ? (
                    <>
                      <Zap className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
                      <span>Stream</span>
                    </>
                  ) : (
                    <>
                      <ZapOff className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span>Stream</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onStopGeneration}
                  disabled={!isGenerating}
                  title="Dừng tạo nội dung đang chạy"
                  className={`inline-flex min-h-[38px] sm:min-h-[36px] shrink-0 items-center justify-center gap-1.5 rounded-xl px-2.5 sm:px-3 text-[11.5px] sm:text-xs font-semibold ring-1 ring-inset transition-all active:scale-[0.98] disabled:opacity-35 whitespace-nowrap ${
                    isGenerating
                      ? 'bg-rose-500/22 text-rose-100 ring-rose-400/45 hover:bg-rose-500/30'
                      : 'bg-rose-500/12 text-rose-200 ring-rose-400/24 hover:bg-rose-500/20'
                  }`}
                >
                  <Square className="h-3 w-3 shrink-0 fill-current" />
                  <span>Dừng</span>
                </button>

                {onContinueCurrent && Boolean(currentTurn?.assistant?.trim()) && (
                  <button
                    type="button"
                    onClick={onContinueCurrent}
                    disabled={isGenerating || !turns.length}
                    title="Nối tiếp trực tiếp từ câu cuối cùng đang dở (tiết kiệm quota, không xóa phần đã viết)"
                    className={`inline-flex min-h-[38px] sm:min-h-[36px] shrink-0 items-center justify-center gap-1.5 rounded-xl px-2.5 sm:px-3 text-[11.5px] sm:text-xs font-semibold ring-1 ring-inset transition-all active:scale-[0.98] disabled:opacity-35 whitespace-nowrap ${
                      currentTurn?.incompleteReason
                        ? 'bg-emerald-500/24 text-emerald-100 ring-emerald-400/50 hover:bg-emerald-500/34'
                        : 'bg-emerald-500/12 text-emerald-200 ring-emerald-400/28 hover:bg-emerald-500/22'
                    }`}
                  >
                    <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                    <span>Nối tiếp đoạn dở</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onRegenerateCurrent}
                  disabled={!turns.length}
                  title="Hủy luồng cũ (nếu đang chạy) và tạo lại lượt trả lời hiện tại từ đầu"
                  className="inline-flex min-h-[38px] sm:min-h-[36px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-amber-500/14 px-2.5 sm:px-3 text-[11.5px] sm:text-xs font-semibold text-amber-200 ring-1 ring-inset ring-amber-400/28 transition-all hover:bg-amber-500/22 active:scale-[0.98] disabled:opacity-35 whitespace-nowrap"
                >
                  <RefreshCw className="h-3 w-3 shrink-0" />
                  <span>Làm lại</span>
                </button>

                <button
                  type="button"
                  aria-pressed={showRawTags}
                  onClick={onToggleRawTags}
                  title={
                    showRawTags
                      ? 'Đang hiện thẻ thô — bấm để ẩn'
                      : 'Đang ẩn thẻ thô — bấm để hiện'
                  }
                  className={`inline-flex min-h-[38px] sm:min-h-[36px] shrink-0 items-center justify-center gap-1.5 rounded-xl px-2.5 sm:px-3 text-[11.5px] sm:text-xs font-semibold ring-1 ring-inset transition-all active:scale-[0.98] whitespace-nowrap ${
                    showRawTags
                      ? 'bg-sky-500/18 text-sky-100 ring-sky-400/36 hover:bg-sky-500/25'
                      : 'bg-white/[0.05] text-slate-300 ring-white/[0.08] hover:bg-white/[0.09] hover:text-white'
                  }`}
                >
                  {showRawTags ? (
                    <Eye className="h-3.5 w-3.5 shrink-0 text-sky-300" />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  )}
                  <span>Thẻ thô</span>
                </button>

                <button
                  type="button"
                  aria-pressed={isAutoStoryImageOn}
                  onClick={handleToggleQuickAutoStoryImage}
                  title={
                    isAutoStoryImageOn
                      ? 'Đang tự động vẽ ảnh minh họa theo lượt — bấm để chuyển sang đọc thuần chữ'
                      : 'Đang đọc thuần chữ (tắt tự động vẽ ảnh) — bấm để bật lại tự động vẽ ảnh'
                  }
                  className={`inline-flex min-h-[38px] sm:min-h-[36px] shrink-0 items-center justify-center gap-1.5 rounded-xl px-2.5 sm:px-3 text-[11.5px] sm:text-xs font-semibold ring-1 ring-inset transition-all active:scale-[0.98] whitespace-nowrap ${
                    isAutoStoryImageOn
                      ? 'bg-sky-500/16 text-sky-100 ring-sky-400/34 hover:bg-sky-500/24'
                      : 'bg-white/[0.05] text-slate-300 ring-white/[0.09] hover:bg-white/[0.10] hover:text-white'
                  }`}
                >
                  {isAutoStoryImageOn ? (
                    <>
                      <ImageIcon className="h-3.5 w-3.5 shrink-0 text-sky-300" />
                      <span>Ảnh tự động ({configuredBeatCount})</span>
                    </>
                  ) : (
                    <>
                      <ImageOff className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span>Đọc thuần chữ</span>
                    </>
                  )}
                </button>

                {onToggleStoryOriginalBg && (
                  <button
                    type="button"
                    aria-pressed={storyOriginalBg}
                    onClick={handleToggleStoryOriginalBgQuick}
                    title={
                      storyOriginalBg
                        ? 'Đang bật Nền gốc xanh than dịu mắt — bấm để hiện ảnh nền phía sau'
                        : 'Đang hiện ảnh nền phía sau — bấm để bật lại Nền gốc dịu mắt'
                    }
                    className={`inline-flex min-h-[38px] sm:min-h-[36px] shrink-0 items-center justify-center gap-1.5 rounded-xl px-2.5 sm:px-3 text-[11.5px] sm:text-xs font-semibold ring-1 ring-inset transition-all active:scale-[0.98] whitespace-nowrap ${
                      storyOriginalBg
                        ? 'bg-amber-500/16 text-amber-100 ring-amber-400/35 hover:bg-amber-500/24'
                        : 'bg-white/[0.05] text-slate-300 ring-white/[0.09] hover:bg-white/[0.10] hover:text-white'
                    }`}
                  >
                    {storyOriginalBg ? (
                      <Sun className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                    ) : (
                      <ImageIcon className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    )}
                    <span>Nền gốc</span>
                  </button>
                )}
              </div>
            )}

            {/* Live two-phase connection progress bar while generating */}
            {isGenerating && (
              <div className="flex items-center justify-between gap-2.5 border-t border-white/[0.08] pt-2 text-[11px] font-medium">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full animate-pulse ${
                      genPhase === 'receiving' ? 'bg-emerald-400' : 'bg-amber-400'
                    }`}
                  />
                  <span
                    className={`truncate ${
                      genPhase === 'receiving' ? 'text-emerald-200' : 'text-amber-200'
                    }`}
                  >
                    {genPhase === 'receiving'
                      ? 'Đang nhận dữ liệu...'
                      : 'Đang kết nối máy chủ...'}
                  </span>
                </div>
                <span className="shrink-0 text-[10px] text-slate-400">
                  {genPhase === 'receiving' ? 'Đã thông luồng' : 'Chờ phản hồi'}
                </span>
              </div>
            )}

            {/* Compact error notice (only shown when generation errors, never on manual stop) */}
            {!isGenerating && genStatus.isErr && genStatus.text && (
              <div className="border-t border-rose-400/20 pt-2 text-[11px] font-medium text-rose-300">
                {genStatus.text}
              </div>
            )}

            {/* Clean single-line MVU Quick Stats strip — ALWAYS visible on MVU worlds or saves with MVU data */}
            {!zenMode && (mvuEligibility.eligible || Boolean(resolvedMvu.snapshot)) && (
              <div className="flex items-center justify-between gap-2 border-t border-white/[0.07] pt-2 text-[11px] text-slate-300">
                <button
                  type="button"
                  onClick={() => setMvuOpen(true)}
                  className="flex min-w-0 items-center gap-1.5 truncate text-left transition-colors hover:text-white"
                >
                  {mvuEligibility.flavor === 'sillytavern_card' ? (
                    <Database className="h-3.5 w-3.5 shrink-0 text-teal-300" />
                  ) : mvuEligibility.flavor === 'pokemon' ? (
                    <Compass className="h-3.5 w-3.5 shrink-0 text-[#38bdf8]" />
                  ) : mvuEligibility.flavor === 'one_piece' ? (
                    <Anchor className="h-3.5 w-3.5 shrink-0 text-sky-300" />
                  ) : mvuEligibility.flavor === 'showbiz' ? (
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#d4af37]" />
                  ) : mvuEligibility.flavor === 'football' ? (
                    <Trophy className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
                  ) : mvuEligibility.flavor === 'webnovel' ? (
                    <Feather className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                  ) : mvuEligibility.flavor === 'tycoon_cashback' ? (
                    <Coins className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                  ) : mvuEligibility.flavor === 'cyberpunk' ? (
                    <Cpu className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
                  ) : (
                    <ScrollText
                      className={`h-3.5 w-3.5 shrink-0 ${
                        mvuEligibility.flavor === 'xianxia'
                          ? 'text-emerald-300'
                          : mvuEligibility.flavor === 'douluo'
                            ? 'text-violet-300'
                            : mvuEligibility.flavor === 'dong_kinh'
                              ? 'text-[#e3b975]'
                              : mvuEligibility.flavor === 'different_life'
                                ? 'text-sky-300'
                                : mvuEligibility.flavor === 'apocalypse'
                                  ? 'text-cyan-300'
                                  : 'text-amber-300'
                      }`}
                    />
                  )}
                  <span
                    className={`font-semibold truncate ${
                      mvuEligibility.flavor === 'sillytavern_card'
                        ? 'text-teal-200'
                        : mvuEligibility.flavor === 'pokemon'
                        ? 'text-sky-200'
                        : mvuEligibility.flavor === 'showbiz'
                          ? 'text-[#f3d98b]'
                          : mvuEligibility.flavor === 'football'
                            ? 'text-emerald-200'
                            : mvuEligibility.flavor === 'webnovel'
                              ? 'text-amber-200'
                              : mvuEligibility.flavor === 'tycoon_cashback'
                                ? 'text-amber-200'
                                : mvuEligibility.flavor === 'dong_kinh'
                                ? 'text-[#f3d9a4]'
                                : mvuEligibility.flavor === 'different_life'
                                  ? 'text-sky-200'
                                  : mvuEligibility.flavor === 'cyberpunk'
                                    ? 'text-cyan-200'
                                    : mvuEligibility.flavor === 'apocalypse'
                                      ? 'text-cyan-200'
                                      : mvuEligibility.flavor === 'xianxia'
                                        ? 'text-emerald-200'
                                        : mvuEligibility.flavor === 'douluo'
                                          ? 'text-violet-200'
                                          : mvuEligibility.flavor === 'one_piece'
                                            ? 'text-sky-200'
                                            : 'text-amber-200'
                    }`}
                  >
                    {mvuEligibility.flavor === 'sillytavern_card'
                      ? cardDynamicSummary?.primaryBadge || 'Hồ Sơ Dynamic Card'
                      : mvuEligibility.flavor === 'pokemon'
                      ? resolvedMvu.snapshot?.pokemon?.trainerRank ||
                        resolvedMvu.snapshot?.destiny.title ||
                        'Máy Pokédex Rotom OS'
                      : mvuEligibility.flavor === 'showbiz'
                        ? resolvedMvu.snapshot?.showbiz?.starTier?.trim() ||
                          resolvedMvu.snapshot?.destiny.realm?.trim() ||
                          'Hồ Sơ Đỉnh Lưu · VOGUE / BILLBOARD'
                        : mvuEligibility.flavor === 'football'
                          ? resolvedMvu.snapshot?.football
                            ? `OVR ${resolvedMvu.snapshot.football.ovr} · ${resolvedMvu.snapshot.football.club}`
                            : resolvedMvu.snapshot?.destiny.realm?.trim() ||
                              'EA SPORTS FC 26 · Hồ Sơ Cầu Thủ'
                          : mvuEligibility.flavor === 'webnovel'
                            ? resolvedMvu.snapshot?.webnovel
                              ? `${resolvedMvu.snapshot.webnovel.protagonist.penName} · ${resolvedMvu.snapshot.webnovel.platform.contractPlatform}`
                              : appState.world?.webnovelProfile
                                ? `${appState.world.webnovelProfile.penName} · ${appState.world.webnovelProfile.platform}`
                                : 'Khởi Điểm 1.3 · Hồ Sơ Tác Giả'
                            : mvuEligibility.flavor === 'tycoon_cashback'
                              ? (() => {
                                  const cb = resolvedMvu.snapshot?.tycoonCashback;
                                  const branch = getTycoonCashbackBranchRules(
                                    resolveTycoonCashbackSystemType({
                                      rawSystemType: cb?.systemType,
                                      profile: appState.world?.tycoonCashbackProfile,
                                      worldRules: appState.world?.rules,
                                      personalRules: appState.player?.personalRules,
                                    }),
                                  );
                                  return `Lv.${cb?.systemLevel ?? 1} · ${branch.shortBadge}`;
                                })()
                              : mvuEligibility.flavor === 'dong_kinh'
                              ? resolvedMvu.snapshot?.dongKinh
                                ? [
                                    resolvedMvu.snapshot.dongKinh.time.era,
                                    resolvedMvu.snapshot.dongKinh.time.date,
                                    resolvedMvu.snapshot.dongKinh.time.hour,
                                  ]
                                    .filter(Boolean)
                                    .join(' · ') || 'Sổ Hành Tung'
                                : 'Sổ Hành Tung'
                              : mvuEligibility.flavor === 'different_life'
                                ? resolvedMvu.snapshot?.differentLife
                                  ? `${resolvedMvu.snapshot.differentLife.world.lifeStage} · ${resolvedMvu.snapshot.differentLife.world.currentTime}`
                                  : 'Cổng Thông Tin Học Đường & Cuộc Đời · v1.4'
                                : mvuEligibility.flavor === 'cyberpunk'
                                  ? resolvedMvu.snapshot?.cyberpunk?.environment.districtTier ||
                                    appState.world?.cyberpunkProfile?.districtTier ||
                                    'Tầng Phố Neon'
                                  : mvuEligibility.flavor === 'apocalypse'
                                    ? (() => {
                                        const fg =
                                          resolvedMvu.snapshot?.apocalypse?.frozenGlobal;
                                        if (fg) {
                                          return `${fg.world.disasterStage} · ${fg.world.disasterCountdown}`;
                                        }
                                        return (
                                          resolvedMvu.snapshot?.apocalypse?.storyDate ||
                                          'Băng Phong Toàn Cầu v3.1.3'
                                        );
                                      })()
                                    : mvuEligibility.flavor === 'douluo'
                                      ? resolvedMvu.snapshot?.douluo?.rankTitle?.trim() ||
                                        resolvedMvu.snapshot?.destiny.realm?.trim() ||
                                        'Đấu La Đại Lục · Hồ Sơ Hồn Sư'
                                      : resolvedMvu.snapshot?.destiny.realm?.trim() ||
                                        (mvuEligibility.flavor === 'one_piece'
                                          ? 'Chưa ghi nhận thực lực / truy nã'
                                          : 'Chờ đồng bộ cảnh giới MVU')}
                  </span>
                  {mvuEligibility.flavor === 'sillytavern_card' &&
                    cardDynamicSummary &&
                    cardDynamicSummary.pinnedResources.length > 0 && (
                      <span className="flex shrink-0 items-center gap-1">
                        {cardDynamicSummary.pinnedResources
                          .slice(0, 3)
                          .map((res, idx) => {
                            const hasCurrencyUnit =
                              /[a-zA-Z\u00C0-\u024F\u1E00-\u1EFF\u4E00-\u9FFF$€£¥₫₽₱₩₿]/.test(
                                res.displayValue,
                              );
                            const chipText =
                              idx === 0
                                ? hasCurrencyUnit
                                  ? `💰 ${res.displayValue}`
                                  : `💰 ${res.label}: ${res.displayValue}`
                                : `${res.label}: ${res.displayValue}`;
                            return (
                              <span
                                key={res.path.join('.')}
                                className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold tabular-nums whitespace-nowrap ring-1 ring-inset ${
                                  idx === 0
                                    ? 'bg-amber-500/20 text-amber-100 ring-amber-400/45'
                                    : 'hidden sm:inline-flex bg-amber-500/12 text-amber-200 ring-amber-400/25'
                                }`}
                                title={
                                  res.groupLabel
                                    ? `${res.groupLabel} › ${res.label}: ${res.displayValue}`
                                    : `${res.label}: ${res.displayValue}`
                                }
                              >
                                <span>{chipText}</span>
                              </span>
                            );
                          })}
                      </span>
                    )}
                  <span className="text-slate-500 shrink-0" aria-hidden="true">
                    ·
                  </span>
                  <span className="truncate tabular-nums text-slate-400">
                    {mvuEligibility.flavor === 'sillytavern_card'
                      ? cardDynamicSummary?.secondaryChips.join(' · ') ||
                        'Nhấn để mở toàn bộ biến số động'
                      : mvuEligibility.flavor === 'pokemon'
                      ? `${resolvedMvu.snapshot?.pokemon?.party?.length ?? (appState.world?.pokemonStarter ? 1 : 0)}/6 Đội Hình · ${resolvedMvu.snapshot?.pokemon?.pcBox?.length ?? 0} Kho PC · ${resolvedMvu.snapshot?.pokemon?.moneyLabel || '₽ 3.000'}`
                      : mvuEligibility.flavor === 'showbiz'
                        ? [
                            resolvedMvu.snapshot?.showbiz?.cashLabel ||
                              resolvedMvu.snapshot?.vitals?.currency,
                            resolvedMvu.snapshot?.showbiz?.fansLabel ||
                              resolvedMvu.snapshot?.vitals?.reputation,
                            resolvedMvu.snapshot?.showbiz?.agency ||
                              resolvedMvu.snapshot?.destiny.faction,
                          ]
                            .filter(Boolean)
                            .join(' · ') || 'Sự Nghiệp · Công Ty & Brand · Tài Sản'
                        : mvuEligibility.flavor === 'football'
                          ? (() => {
                              const fb = resolvedMvu.snapshot?.football;
                              if (!fb) {
                                return 'OVR · PlayStyles+ · Chuyển Nhượng · Đời Tư';
                              }
                              return `${fb.position}${fb.fcIqRole ? ` (${fb.fcIqRole})` : ''} · ${formatFootballMarketValueEurM(fb.marketValueEurM)} · Số dư ${formatFootballCashEur(fb.cashBalance ?? 45000)} · ${fb.seasonStats.matches} Trận`;
                            })()
                          : mvuEligibility.flavor === 'webnovel'
                            ? (() => {
                                const wn = resolvedMvu.snapshot?.webnovel;
                                if (!wn) {
                                  const wp = appState.world?.webnovelProfile;
                                  return wp
                                    ? `《${wp.novelTitle}》 · Khả dụng ¥2,000 tệ`
                                    : 'Nền tảng · Tiểu thuyết · Số dư & Thu nhập ¥';
                                }
                                return `《${wn.novel.title}》 · Khả dụng ¥${(wn.cashBalance ?? 0).toLocaleString('en-US')} tệ · ${wn.novel.progress}`;
                              })()
                            : mvuEligibility.flavor === 'tycoon_cashback'
                              ? (() => {
                                  const cb = resolvedMvu.snapshot?.tycoonCashback;
                                  if (!cb) {
                                    return 'Quỹ Hệ Thống · Tiền Mặt Cá Nhân · Nhiệm Vụ';
                                  }
                                  const openQ = cb.activeQuests.filter(
                                    (q) =>
                                      q.status === 'active' ||
                                      q.status === 'completed',
                                  ).length;
                                  return `Quỹ HT ${formatCashbackCompactRmb(cb.systemFund)} · Cá nhân ${formatCashbackCompactRmb(cb.personalCash)} · ${openQ} nhiệm vụ`;
                                })()
                              : mvuEligibility.flavor === 'dong_kinh'
                              ? resolvedMvu.snapshot?.dongKinh
                                ? [
                                    formatDongKinhCurrencyLabel(
                                      resolvedMvu.snapshot.dongKinh.wealth,
                                    ),
                                    resolvedMvu.snapshot.dongKinh.travel.location,
                                  ]
                                    .filter(Boolean)
                                    .join(' · ') || 'Chờ đồng bộ hành tung & tài sản'
                                : 'Chờ đồng bộ hành tung & tài sản'
                              : mvuEligibility.flavor === 'different_life'
                                ? resolvedMvu.snapshot?.differentLife
                                  ? `${formatDifferentLifeMoney(resolvedMvu.snapshot.differentLife.finance.cash)} · ${resolvedMvu.snapshot.differentLife.world.currentLocation}`
                                  : 'Học tập · Tài chính · Nhân mạch · Sự nghiệp'
                                : mvuEligibility.flavor === 'cyberpunk'
                                  ? (() => {
                                      const cp = resolvedMvu.snapshot?.cyberpunk;
                                      if (cp) {
                                        return `${formatCyberpunkCredits(cp.protagonist.credits)} · Nhân Tính ${cp.protagonist.humanity}%`;
                                      }
                                      const prof = appState.world?.cyberpunkProfile;
                                      return `${formatCyberpunkCredits(prof?.startingCredits ?? 3500)} · Nhân Tính ${prof?.startingHumanity ?? 78}%`;
                                    })()
                                  : mvuEligibility.flavor === 'apocalypse'
                                    ? (() => {
                                        const fg =
                                          resolvedMvu.snapshot?.apocalypse?.frozenGlobal;
                                        if (fg) {
                                          return `${fg.world.temperature} · Tuyết ${fg.world.snowDepthMeters}m · Tinh Lực ${fg.player.stamina}/100 · ${fg.player.goldenFinger.name}`;
                                        }
                                        return (
                                          resolvedMvu.snapshot?.apocalypse?.headline ||
                                          'Thế Giới · Người Chơi · Khu Tị Nạn · Vật Tư'
                                        );
                                      })()
                                    : mvuEligibility.flavor === 'douluo'
                                      ? (() => {
                                          const dl = resolvedMvu.snapshot?.douluo;
                                          if (!dl) {
                                            return 'Võ Hồn · Hồn Hoàn · Hồn Cốt · Thần Vị';
                                          }
                                          const totalRings = (dl.martialSouls || []).reduce(
                                            (sum, ms) => sum + (ms.rings?.length || 0),
                                            0,
                                          );
                                          return (
                                            [
                                              dl.soulPowerRank
                                                ? `Cấp ${dl.soulPowerRank}`
                                                : null,
                                              dl.martialSouls?.[0]?.name || null,
                                              totalRings > 0
                                                ? `${totalRings} Hồn Hoàn`
                                                : null,
                                            ]
                                              .filter(Boolean)
                                              .join(' · ') ||
                                            'Võ Hồn · Hồn Hoàn · Hồn Cốt · Thần Vị'
                                          );
                                        })()
                                      : resolvedMvu.snapshot
                                        ? (() => {
                                            const snap = resolvedMvu.snapshot;
                                            const livingCount = snap.relations.filter(
                                              (r) => !r.isDeceased,
                                            ).length;
                                            const hpChunk = snap.vitals?.hp
                                              ? `HP ${getMvuVitalPercent(snap.vitals.hp)}% · `
                                              : '';
                                            return `${hpChunk}${snap.techniques.length} ${mvuFlavorMeta.techUnit} · ${snap.inventory.length} ${mvuFlavorMeta.itemUnit} · ${livingCount} ${mvuFlavorMeta.relUnit}`;
                                          })()
                                        : `0 ${mvuFlavorMeta.techUnit} · 0 ${mvuFlavorMeta.itemUnit} · 0 ${mvuFlavorMeta.relUnit}`}
                  </span>
                  {mvuEligibility.flavor === 'cyberpunk' &&
                    (resolvedMvu.snapshot?.cyberpunk?.protagonist.humanity ?? 100) <
                      30 && (
                      <span className="shrink-0 font-semibold text-rose-400">
                        · Loạn Thần Cyber
                      </span>
                    )}
                  {resolvedMvu.snapshot &&
                    mvuEligibility.flavor !== 'showbiz' &&
                    mvuEligibility.flavor !== 'football' &&
                    mvuEligibility.flavor !== 'webnovel' &&
                    mvuEligibility.flavor !== 'tycoon_cashback' &&
                    mvuEligibility.flavor !== 'pokemon' &&
                    mvuEligibility.flavor !== 'dong_kinh' &&
                    mvuEligibility.flavor !== 'different_life' &&
                    mvuEligibility.flavor !== 'cyberpunk' &&
                    mvuEligibility.flavor !== 'apocalypse' &&
                    isMvuVitalDanger(
                      resolvedMvu.snapshot.vitals,
                      resolvedMvu.snapshot.destiny.bodyStatus,
                    ) && (
                      <span className="shrink-0 font-semibold text-red-400">
                        · Cảnh báo
                      </span>
                    )}
                </button>
                <button
                  type="button"
                  onClick={() => setMvuOpen(true)}
                  className={`shrink-0 font-semibold transition-colors whitespace-nowrap ${
                    mvuEligibility.flavor === 'sillytavern_card'
                      ? 'text-teal-300 hover:text-teal-100'
                      : mvuEligibility.flavor === 'pokemon'
                      ? 'text-[#38bdf8] hover:text-sky-200'
                      : mvuEligibility.flavor === 'showbiz'
                        ? 'text-[#d4af37] hover:text-[#f3d98b]'
                        : mvuEligibility.flavor === 'football'
                          ? 'text-emerald-300 hover:text-emerald-100'
                          : mvuEligibility.flavor === 'webnovel'
                            ? 'text-amber-300 hover:text-amber-100'
                            : mvuEligibility.flavor === 'tycoon_cashback'
                              ? 'text-amber-300 hover:text-amber-100'
                              : mvuEligibility.flavor === 'dong_kinh'
                              ? 'text-[#e3b975] hover:text-[#fbe9c8]'
                              : mvuEligibility.flavor === 'different_life'
                                ? 'text-sky-300 hover:text-sky-100'
                                : mvuEligibility.flavor === 'cyberpunk'
                                  ? 'text-cyan-300 hover:text-cyan-100'
                                  : mvuEligibility.flavor === 'apocalypse'
                                    ? 'text-cyan-300 hover:text-cyan-100'
                                    : mvuEligibility.flavor === 'xianxia'
                                      ? 'text-emerald-300 hover:text-emerald-200'
                                      : mvuEligibility.flavor === 'douluo'
                                        ? 'text-violet-300 hover:text-violet-200'
                                        : mvuEligibility.flavor === 'one_piece'
                                          ? 'text-sky-300 hover:text-sky-200'
                                          : 'text-amber-300 hover:text-amber-200'
                  }`}
                >
                  {mvuEligibility.flavor === 'pokemon'
                    ? 'Mở Pokédex'
                    : mvuEligibility.flavor === 'tycoon_cashback'
                      ? 'Mở Hệ Thống'
                      : 'Mở MVU'}
                </button>
              </div>
            )}

            {/* Clean single-line Cultivation & Bag strip (legacy fallback when MVU is not active) */}
            {!zenMode && !mvuEligibility.eligible && cultivationProfile && (
              <div className="flex items-center justify-between gap-2 border-t border-white/[0.07] pt-2 text-[11px] text-slate-300">
                <button
                  type="button"
                  onClick={() => {
                    setCultivationInitialTab('realm');
                    openUtilityScreen('cultivation');
                  }}
                  className="flex min-w-0 items-center gap-1.5 truncate text-left transition-colors hover:text-emerald-200"
                >
                  <Swords
                    className={`h-3.5 w-3.5 shrink-0 ${
                      cultivationRealmTheme?.compactIconClass || 'text-emerald-300'
                    }`}
                  />
                  <span
                    className={`font-semibold truncate ${
                      cultivationRealmTheme?.compactTextClass || 'text-emerald-200'
                    }`}
                  >
                    {cultivationDisplay?.fullLabel || cultivationProfile.realmName}
                  </span>
                  <span className="text-slate-500" aria-hidden="true">
                    ·
                  </span>
                  <span
                    className={`shrink-0 tabular-nums ${
                      cultivationProfile.readyToBreakthrough ||
                      cultivationProfile.exp >= cultivationProfile.maxExp
                        ? 'font-semibold text-amber-300'
                        : 'text-slate-300'
                    }`}
                  >
                    {cultivationProfile.readyToBreakthrough ||
                    cultivationProfile.exp >= cultivationProfile.maxExp
                      ? cultivationDisplay && cultivationDisplay.overflowExp > 0
                        ? `Đột phá (+${cultivationDisplay.overflowExp} dư)`
                        : 'Sẵn sàng đột phá'
                      : `${cultivationProfile.exp}/${cultivationProfile.maxExp}`}
                  </span>
                  <span
                    className="hidden text-slate-500 sm:inline"
                    aria-hidden="true"
                  >
                    ·
                  </span>
                  <span className="hidden shrink-0 tabular-nums text-slate-400 sm:inline">
                    {cultivationProfile.techniques.length} công pháp ·{' '}
                    {cultivationProfile.inventory.length} món
                  </span>
                </button>
                <div className="flex shrink-0 items-center gap-2 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => {
                      setCultivationInitialTab('realm');
                      setCultivationInitialSeclusionOpen(true);
                      openUtilityScreen('cultivation');
                    }}
                    className="inline-flex items-center gap-1 rounded-md bg-amber-500/15 px-1.5 py-0.5 font-semibold text-amber-200 ring-1 ring-inset ring-amber-400/30 transition-colors hover:bg-amber-500/25"
                  >
                    <Lock className="h-3 w-3 text-amber-300" />
                    <span>Khóa tu</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCultivationInitialTab('realm');
                      setCultivationInitialSeclusionOpen(false);
                      openUtilityScreen('cultivation');
                    }}
                    className="font-semibold text-emerald-300 transition-colors hover:text-emerald-200"
                  >
                    Hồ sơ
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCultivationInitialTab('rankings');
                      setCultivationInitialSeclusionOpen(false);
                      openUtilityScreen('cultivation');
                    }}
                    className="font-semibold text-sky-300 transition-colors hover:text-sky-200"
                  >
                    Bảng XH
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCultivationInitialTab('inventory');
                      setCultivationInitialSeclusionOpen(false);
                      openUtilityScreen('cultivation');
                    }}
                    className="font-semibold text-slate-400 transition-colors hover:text-amber-200"
                  >
                    Túi đồ
                  </button>
                </div>
              </div>
            )}

            {/* Minimal 1-line active search reminder */}
            {!zenMode && trimmedQuery && (
              <div className="flex items-center justify-between gap-2 border-t border-white/[0.07] pt-2 text-[11px] text-slate-300">
                <button
                  type="button"
                  onClick={() => openUtilityScreen('search')}
                  className="flex min-w-0 items-center gap-1.5 truncate text-left hover:text-sky-300"
                >
                  <Search className="h-3.5 w-3.5 shrink-0 text-sky-300" />
                  <span className="truncate">
                    Đang tìm &quot;{trimmedQuery}&quot; ({storyMatches.length}{' '}
                    trang)
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setStoryQuery('')}
                  className="shrink-0 font-semibold text-slate-400 hover:text-slate-100"
                >
                  Xóa lọc
                </button>
              </div>
            )}

            {/* Lightweight 1-line Background Auto-Portrait Status */}
            {!zenMode && bgPortraitStatus && (
              <div
                className={`flex items-center justify-between gap-2 border-t border-white/[0.07] pt-2 text-[11px] ${
                  bgPortraitStatus.isErr
                    ? 'text-rose-300'
                    : bgPortraitStatus.active
                      ? 'text-sky-300'
                      : 'text-emerald-300'
                }`}
              >
                <button
                  type="button"
                  onClick={() => openUtilityScreen('portraits')}
                  className="flex min-w-0 flex-1 items-start gap-1.5 text-left hover:underline"
                >
                  {bgPortraitStatus.active ? (
                    <Loader2 className="mt-0.5 h-3.5 w-3.5 shrink-0 animate-spin" />
                  ) : (
                    <Users className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  )}
                  <span
                    className={
                      bgPortraitStatus.isErr
                        ? 'break-words leading-snug'
                        : 'truncate'
                    }
                  >
                    {bgPortraitStatus.text}
                  </span>
                </button>
                <div className="flex shrink-0 items-center gap-1.5">
                  {bgPortraitStatus.active ? (
                    <button
                      type="button"
                      onClick={onCancelBgPortraits}
                      className="font-semibold text-rose-300 hover:text-rose-200"
                    >
                      Dừng
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => openUtilityScreen('portraits')}
                        className="font-semibold text-sky-300 hover:text-sky-200"
                      >
                        Xem ảnh
                      </button>
                      <button
                        type="button"
                        aria-label="Ẩn thông báo ảnh ngầm"
                        onClick={onDismissBgPortraitStatus}
                        className="rounded p-0.5 text-slate-400 hover:text-slate-100"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

      {/* Turn Content */}
      <div ref={readingFrameRef} className="scroll-mt-4">
      {!currentTurn ? (
        <div className={`${storyCardSurfaceClass} rounded-2xl p-6 text-sm text-slate-300`}>
          Chưa có lượt nào. Nhập file Save (.json) hoặc nhập lượt gọi mới bên dưới.
        </div>
      ) : (
        <ChatMessage
          turn={currentTurn}
          safePage={safePage}
          totalTurns={turns.length}
          storyCardSurfaceClass={storyCardSurfaceClass}
          zenMode={zenMode}
          isEditingUser={editingUserIdx === safePage}
          isEditingAi={editingAiIdx === safePage}
          onStartEditUser={handleStartEditUser}
          onCancelEditUser={handleCancelEditUser}
          onSaveEditUser={handleSaveEditUser}
          onStartEditAi={handleStartEditAi}
          onCancelEditAi={handleCancelEditAi}
          onSaveEditAi={handleSaveEditAi}
          onDeleteTurn={onDeleteTurn}
          currentTurnAttachedImages={currentTurnAttachedImages}
          currentAttachKey={currentAttachKey}
          isGenerating={isGenerating}
          genPhase={genPhase}
          isStreamingCurrentPage={isStreamingCurrentPage}
          parsedAi={parsedAi}
          showRawTags={showRawTags}
          showPostMeta={showPostMeta}
          trimmedQuery={trimmedQuery}
          knownCharacterKeys={knownCharacterKeys}
          mcNameKey={mcNameKey}
          prevTurnFootballOvr={prevTurnFootballOvr}
          onCharacterClick={setQuickCharacterName}
          isAutoStoryImageOn={isAutoStoryImageOn}
          onToggleQuickAutoStoryImage={handleToggleQuickAutoStoryImage}
          storyImageEnabled={storyImageConfig.enabled}
          hasSeedreamConfigured={hasSeedreamConfigured}
          isGeneratingImage={isGeneratingImage}
          isGeneratingCurrentPageImage={isGeneratingCurrentPageImage}
          generatingImageProgress={generatingImageProgress}
          hasAnyCurrentTurnStoryImage={hasAnyCurrentTurnStoryImage}
          configuredBeatCount={configuredBeatCount}
          activeTargetSummary={activeTargetSummary}
          verifyingStoryBeatKey={verifyingStoryBeatKey ?? null}
          currentTurnBeatMap={currentTurnBeatMap}
          onTriggerGenerateStoryImageCurrentPage={
            handleTriggerGenerateStoryImageCurrentPage
          }
          onGenerateStoryImage={onGenerateStoryImage}
          onVerifyStoryBeatImage={onVerifyStoryBeatImage}
          onToggleStoryBeatApplyComparison={onToggleStoryBeatApplyComparison}
          onClearTurnStoryImage={onClearTurnStoryImage}
          onCancelStoryImage={onCancelStoryImage}
          onDownloadImage={onDownloadImage}
          onRemoveTurnAttachedImage={onRemoveTurnAttachedImage}
          onClearTurnAttachedImages={onClearTurnAttachedImages}
          onOpenLightbox={handleOpenLightbox}
          isDraftExpanded={isDraftExpanded}
          onToggleDraftExpanded={handleToggleDraftExpanded}
          aiArticleRef={aiArticleRef}
          draftPreviewRef={draftPreviewRef}
          onContinueCurrent={onContinueCurrent}
          onCardUpdateMessage={handleCardUpdateTurnAssistant}
          isSillyTavernCard={
            mvuEligibility.flavor === 'sillytavern_card' ||
            Boolean(appState.world?.characterCard) ||
            /sillytavern/i.test(appState.world?.genreLabel || '')
          }
        />
      )}
      </div>

      {/* Bottom Pagination Bar (One-Handed Thumb Zone, directly above New Turn Composer) */}
      <nav
        aria-label="Điều hướng trang truyện"
        data-pagination-nav="true"
        className={`${storyPanelSurfaceClass} rounded-2xl p-2.5 sm:p-3`}
      >
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <button
            type="button"
            onClick={handlePrev}
            disabled={safePage <= 0}
            aria-label="Trang trước"
            className="inline-flex min-h-[44px] items-center justify-center gap-1 rounded-xl bg-white/[0.055] px-3 text-xs font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.08] transition-all hover:bg-white/[0.10] hover:text-white active:scale-[0.98] disabled:opacity-35 whitespace-nowrap sm:justify-self-start sm:px-3.5"
          >
            <ChevronLeft className="h-4 w-4 shrink-0" />
            <span className="sm:hidden">Trước</span>
            <span className="hidden sm:inline">Trang trước</span>
          </button>

          {turns.length > 1 ? (
            <label className="relative inline-flex min-h-[44px] items-center justify-center">
              <span className="sr-only">Chọn trang truyện</span>
              <select
                aria-label="Chọn trang truyện"
                value={safePage}
                onChange={(e) => {
                  const targetIdx = Number(e.target.value);
                  if (Number.isFinite(targetIdx)) {
                    navigateToPage(targetIdx);
                  }
                }}
                className="min-h-[38px] cursor-pointer rounded-xl bg-white/[0.04] px-2.5 py-1 text-center text-xs font-semibold text-slate-100 tabular-nums ring-1 ring-inset ring-white/[0.09] transition-colors hover:bg-white/[0.08] focus:outline-none focus:ring-sky-400/50"
              >
                {turns.map((_, idx) => (
                  <option
                    key={idx}
                    value={idx}
                    className="bg-[#121c2d] text-slate-100"
                  >
                    Trang {idx + 1} / {totalPages}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <span className="px-1.5 text-center text-xs font-semibold text-slate-200 tabular-nums whitespace-nowrap">
              <span className="sm:hidden">
                Tr. {safePage + 1}/{totalPages}
              </span>
              <span className="hidden sm:inline">
                Trang {safePage + 1} / {totalPages}
              </span>
            </span>
          )}

          <button
            type="button"
            onClick={handleNext}
            disabled={safePage >= turns.length - 1}
            aria-label="Trang sau"
            className="inline-flex min-h-[44px] items-center justify-center gap-1 rounded-xl bg-white/[0.055] px-3 text-xs font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.08] transition-all hover:bg-white/[0.10] hover:text-white active:scale-[0.98] disabled:opacity-35 whitespace-nowrap sm:justify-self-end sm:px-3.5"
          >
            <span className="sm:hidden">Sau</span>
            <span className="hidden sm:inline">Trang sau</span>
            <ChevronRight className="h-4 w-4 shrink-0" />
          </button>
        </div>
      </nav>

      {/* New Turn Composer (isolated component with local typing state — zero parent re-renders on keystroke) */}
      {!zenMode && (
        <ChatInput
          ref={chatInputRef}
          draftScopeKey={draftScopeKey}
          storyPanelSurfaceClass={storyPanelSurfaceClass}
          turnsLength={turns.length}
          safePage={safePage}
          suggestionsOpen={suggestionsOpen}
          onToggleSuggestions={handleToggleSuggestions}
          isGeneratingSuggestions={isGeneratingSuggestions}
          activeSuggestionsCount={
            isStChoicesActive && aiSuggestions.length === 0
              ? 0
              : activeSuggestions.length
          }
          displayedSuggestions={displayedSuggestions}
          aiSuggestionMode={aiSuggestionMode}
          onToggleSuggestionMode={handleToggleSuggestionMode}
          onCancelAiSuggestions={onCancelAiSuggestions}
          onTriggerAiSuggestions={handleTriggerAiSuggestionsClick}
          aiSuggestionError={aiSuggestionError}
          hasProxyConfigured={hasProxyConfigured}
          suggestionsModelLabel={suggestionsSlotMeta.label}
          suggestionsModelIsCustom={suggestionsSlotMeta.isCustom}
          suggestionsModelTitle={suggestionsSlotMeta.title}
          onNavigateConfig={handleNavigateConfig}
          pendingImages={pendingImages}
          isPreparingChatImages={isPreparingChatImages}
          chatImageMaxInputMb={chatImageMaxInputMb}
          chatImageMaxDimension={chatImageMaxDimension}
          chatImageQuality={chatImageQuality}
          chatImageAutoClearAfterReply={chatImageAutoClearAfterReply}
          imageCaption={imageCaption}
          onImageCaptionChange={onImageCaptionChange}
          onPickImage={onPickImage}
          onOpenImagePicker={handleOpenComposerImagePicker}
          onRemovePendingImage={onRemovePendingImage}
          onClearPendingImages={onClearPendingImages}
          onUpdateChatImageConfig={onUpdateChatImageConfig}
          onOpenLightbox={handleOpenLightbox}
          isGenerating={isGenerating}
          genPhase={genPhase}
          onInputTypingPrewarm={onInputTypingPrewarm}
          onSend={handleSubmit}
        />
      )}

      {isStreamingCurrentPage && !isUtilityScreenOpen && showScrollToBottomBtn && (
        <div
          className="fixed right-3.5 z-[85]"
          style={{
            bottom: hideBottomNav
              ? 'calc(18px + var(--safe-b) + var(--ark-vv-offset, 0px))'
              : 'calc(var(--nav-h) + 14px + var(--safe-b) + var(--ark-vv-offset, 0px))',
          }}
        >
          <button
            type="button"
            onClick={handleJumpToStreamBottom}
            aria-label="Cuộn xuống cuối để tiếp tục theo dõi đoạn đang stream"
            className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl bg-[#101a2d]/95 px-3.5 py-2 text-xs font-semibold text-sky-200 ring-1 ring-inset ring-sky-400/40 shadow-[0_12px_28px_-8px_rgba(2,8,23,0.85)] transition-transform hover:bg-[#162540] hover:text-white active:scale-[0.97] whitespace-nowrap"
          >
            <ChevronDown className="h-4 w-4 shrink-0 text-sky-300" />
            <span>Xuống cuối</span>
          </button>
        </div>
      )}
        </div>
      )}

      {/* Quick Character Profile & Portrait Modal */}
      {quickCharacterInfo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Hồ sơ nhanh của ${quickCharacterInfo.displayName}`}
          onClick={() => setQuickCharacterName(null)}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-[#090f1b]/80 p-3 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88dvh] w-full max-w-md flex-col overflow-hidden rounded-3xl bg-[#152034] ring-1 ring-blue-400/25 shadow-[0_24px_60px_-14px_rgba(2,6,23,0.88)]"
          >
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/[0.08] px-4 py-3">
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <CharacterNameBadge
                  name={quickCharacterInfo.displayName}
                  variant="list"
                  isMc={quickCharacterInfo.isMc}
                />
                <span className="truncate text-xs text-slate-400">
                  {quickCharacterInfo.isMc ? 'NV chính' : 'NPC'} ·{' '}
                  {quickCharacterInfo.role}
                  {quickCharacterInfo.ageBirthLabel
                    ? ` · ${quickCharacterInfo.ageBirthLabel}`
                    : ''}
                </span>
              </div>
              <button
                type="button"
                aria-label="Đóng hồ sơ nhanh"
                onClick={() => setQuickCharacterName(null)}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.07] text-slate-200 ring-1 ring-inset ring-white/[0.10] hover:bg-white/[0.12]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
              <div className="flex items-start gap-3">
                <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-[#0e1625] ring-1 ring-white/[0.10]">
                  {quickCharacterInfo.portrait?.imageData ? (
                    <button
                      type="button"
                      onClick={() => {
                        const img = quickCharacterInfo.portrait?.imageData;
                        if (img) {
                          setLightboxImage({
                            src: img,
                            label: quickCharacterInfo.displayName,
                          });
                        }
                      }}
                      className="group relative block h-full w-full focus:outline-none"
                      aria-label={`Phóng to ảnh ${quickCharacterInfo.displayName}`}
                    >
                      <ResolvedAvatarImage
                        src={quickCharacterInfo.portrait.imageData}
                        alt={quickCharacterInfo.displayName}
                        keyHint={quickCharacterInfo.portrait.id}
                        className="h-full w-full object-cover object-[50%_18%]"
                        compactError
                      />
                      <span className="pointer-events-none absolute bottom-1 right-1 rounded-md bg-slate-950/90 p-0.5 text-slate-100">
                        <Maximize2 className="h-3 w-3" />
                      </span>
                    </button>
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-slate-400">
                      <User className="h-5 w-5 text-blue-300/80" />
                      <span className="text-[10px] font-medium">Chưa có ảnh</span>
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-1.5 text-xs">
                  {quickCharacterInfo.stateSnap ? (
                    <div className="space-y-1 rounded-xl bg-[#101829]/85 p-2.5 text-[11px] text-slate-300 ring-1 ring-inset ring-white/[0.06]">
                      <div className="font-semibold text-blue-200">
                        Trạng thái hiện tại
                      </div>
                      {quickCharacterInfo.stateSnap.location && (
                        <div>
                          <span className="text-slate-400">Vị trí: </span>
                          {quickCharacterInfo.stateSnap.location}
                        </div>
                      )}
                      {quickCharacterInfo.stateSnap.mood && (
                        <div>
                          <span className="text-slate-400">Tâm trạng: </span>
                          {quickCharacterInfo.stateSnap.mood}
                        </div>
                      )}
                      {quickCharacterInfo.stateSnap.status && (
                        <div>
                          <span className="text-slate-400">Mới nhất: </span>
                          {quickCharacterInfo.stateSnap.status}
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs leading-relaxed text-slate-300">
                      {quickCharacterInfo.appearance ||
                        'Chưa có mô tả chi tiết cho nhân vật này trong thư viện.'}
                    </p>
                  )}
                </div>
              </div>

              {(quickCharacterInfo.ageBirthLabel ||
                quickCharacterInfo.fashionStyle ||
                quickCharacterInfo.personality ||
                (quickCharacterInfo.stateSnap && quickCharacterInfo.appearance) ||
                quickCharacterInfo.relationships ||
                quickCharacterInfo.signature) && (
                <div className="space-y-1.5 rounded-xl bg-[#101829]/85 p-3 text-xs leading-relaxed ring-1 ring-inset ring-white/[0.06]">
                  {quickCharacterInfo.ageBirthLabel && (
                    <div>
                      <span className="font-semibold text-cyan-300">
                        Tuổi tác &amp; ngày sinh:{' '}
                      </span>
                      <span className="tabular-nums text-slate-200">
                        {quickCharacterInfo.ageBirthLabel}
                      </span>
                    </div>
                  )}
                  {quickCharacterInfo.fashionStyle && (
                    <div>
                      <span className="font-semibold text-violet-300">
                        Style ăn mặc:{' '}
                      </span>
                      <span className="text-slate-200">
                        {quickCharacterInfo.fashionStyle}
                      </span>
                    </div>
                  )}
                  {quickCharacterInfo.personality && (
                    <div>
                      <span className="font-semibold text-sky-300">
                        Tính cách &amp; khí chất:{' '}
                      </span>
                      <span className="text-slate-200">
                        {quickCharacterInfo.personality}
                      </span>
                    </div>
                  )}
                  {quickCharacterInfo.stateSnap &&
                    quickCharacterInfo.appearance && (
                      <div>
                        <span className="font-semibold text-indigo-300">
                          Ngoại hình:{' '}
                        </span>
                        <span className="text-slate-200">
                          {quickCharacterInfo.appearance}
                        </span>
                      </div>
                    )}
                  {quickCharacterInfo.relationships && (
                    <div>
                      <span className="font-semibold text-emerald-300">
                        Quan hệ &amp; thái độ:{' '}
                      </span>
                      <span className="text-slate-200">
                        {quickCharacterInfo.relationships}
                      </span>
                    </div>
                  )}
                  {quickCharacterInfo.signature && (
                    <div>
                      <span className="font-semibold text-amber-300">
                        Điểm nhấn:{' '}
                      </span>
                      <span className="text-slate-200">
                        {quickCharacterInfo.signature}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {quickCharacterInfo.isMc && cultivationProfile && (
                <div
                  className={`space-y-2 rounded-xl p-3 text-xs leading-relaxed ring-1 ring-inset ${
                    cultivationRealmTheme
                      ? `${cultivationRealmTheme.cardClass} ${cultivationRealmTheme.shimmerClass}`
                      : 'bg-emerald-500/[0.07] ring-emerald-400/20'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 font-semibold text-slate-100">
                      <Swords
                        className={`h-3.5 w-3.5 shrink-0 ${
                          cultivationRealmTheme?.compactIconClass || 'text-emerald-300'
                        }`}
                      />
                      <span>
                        {CULTIVATION_SYSTEM_META[cultivationProfile.systemKind].label}
                      </span>
                    </div>
                    <span
                      className={`text-[11px] font-semibold tabular-nums ${
                        cultivationRealmTheme?.compactTextClass || 'text-amber-200'
                      }`}
                    >
                      {cultivationDisplay?.fullLabel || cultivationProfile.realmName}{' '}
                      · {cultivationProfile.exp}/{cultivationProfile.maxExp}
                      {cultivationDisplay && cultivationDisplay.overflowExp > 0
                        ? ` (+${cultivationDisplay.overflowExp} dư)`
                        : ''}
                    </span>
                  </div>
                  {cultivationConstitution && (
                    <div className="rounded-lg bg-[#0a111f]/65 px-2.5 py-1.5 text-[11px] text-slate-200/95 ring-1 ring-inset ring-white/[0.07]">
                      {(() => {
                        const cLbl = getConstitutionLabels(
                          cultivationProfile.systemKind,
                        );
                        return (
                          <>
                            <span className="text-slate-400">{cLbl.rootTitle}: </span>
                            <span className="font-semibold text-cyan-200">
                              {cultivationConstitution.spiritRoot.name} ({cultivationConstitution.spiritRoot.purity}%)
                            </span>
                            <span className="text-slate-500"> · </span>
                            <span className="text-slate-400">{cLbl.physiqueTitle}: </span>
                            <span className="font-semibold text-amber-200">
                              {cultivationConstitution.physique.name}
                            </span>
                            <span className="text-slate-500"> · </span>
                            <span className="text-slate-400">{cLbl.foundationTitle}: </span>
                            <span className="font-semibold text-emerald-200">
                              {cultivationConstitution.foundation.solidity}%
                            </span>
                          </>
                        );
                      })()}
                    </div>
                  )}
                  {cultivationProfile.techniques.length > 0 && (
                    <div className="space-y-1 text-[11px] text-slate-300">
                      {cultivationProfile.techniques.slice(0, 3).map((tech) => (
                        <div
                          key={tech.id}
                          className="flex items-center justify-between gap-2"
                        >
                          <span className="truncate font-medium text-slate-100">
                            {tech.name}
                          </span>
                          <span className="shrink-0 tabular-nums text-slate-400">
                            {TECHNIQUE_TIER_META[tech.tier].label} · T{tech.level} ·{' '}
                            {tech.mastery}%
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2 border-t border-white/[0.07] pt-1.5 text-[11px] text-slate-400">
                    <span className="tabular-nums">
                      {cultivationProfile.bagName}:{' '}
                      {cultivationProfile.inventory.length} vật phẩm
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setQuickCharacterName(null);
                        setCultivationInitialTab('realm');
                        openUtilityScreen('cultivation');
                      }}
                      className="font-semibold text-emerald-300 hover:text-emerald-200"
                    >
                      Mở Hồ sơ &amp; Túi đồ →
                    </button>
                  </div>
                </div>
              )}

              {quickCharacterInfo.portrait &&
                generatingPortraitIds.includes(quickCharacterInfo.portrait.id) &&
                (() => {
                  const prog =
                    portraitProgress?.[quickCharacterInfo.portrait!.id];
                  return (
                    <div className="rounded-xl bg-sky-500/12 px-3 py-2 text-[11px] text-sky-100 ring-1 ring-inset ring-sky-400/25">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex min-w-0 items-center gap-1.5 font-semibold text-sky-200">
                          <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
                          <span className="truncate">
                            {prog?.label || 'Đang tạo ảnh nhân vật...'}
                          </span>
                        </span>
                        {prog && (
                          <span className="shrink-0 text-[10px] font-medium tabular-nums text-sky-200/80">
                            {getImageProviderLabel(prog.provider)}{' '}
                            · Tối đa {prog.timeoutSec}s
                          </span>
                        )}
                      </div>
                      {prog && prog.maxAttempts > 1 && (
                        <div className="mt-1 text-[10px] text-sky-200/80">
                          Lần thử {prog.attempt}/{prog.maxAttempts} (tự động thử
                          lại nếu gặp timeout tạm thời).
                        </div>
                      )}
                    </div>
                  );
                })()}

              {quickCharacterInfo.portrait &&
                !generatingPortraitIds.includes(
                  quickCharacterInfo.portrait.id,
                ) &&
                portraitErrors?.[quickCharacterInfo.portrait.id] && (
                  <div className="rounded-xl bg-rose-500/12 px-3 py-2 text-[11px] leading-relaxed text-rose-100 ring-1 ring-inset ring-rose-400/25">
                    <div className="font-semibold text-rose-200">
                      Không tạo được ảnh nhân vật
                    </div>
                    <p className="mt-0.5 break-words text-rose-100/90">
                      {portraitErrors[quickCharacterInfo.portrait.id]}
                    </p>
                  </div>
                )}

              <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                {quickCharacterInfo.isMc && cultivationProfile && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuickCharacterName(null);
                      setCultivationInitialTab('realm');
                      openUtilityScreen('cultivation');
                    }}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-emerald-500/16 px-3.5 text-xs font-semibold text-emerald-100 ring-1 ring-inset ring-emerald-400/30 hover:bg-emerald-500/24 whitespace-nowrap"
                  >
                    <Swords className="h-3.5 w-3.5 text-emerald-300" />
                    <span>Tu luyện &amp; Túi đồ</span>
                  </button>
                )}
                {quickCharacterInfo.portrait && (
                  <button
                    type="button"
                    onClick={() => {
                      const pid = quickCharacterInfo.portrait?.id;
                      const pname = quickCharacterInfo.displayName;
                      setQuickCharacterName(null);
                      if (pid) {
                        setImagePickerTarget({
                          mode: 'character',
                          portraitId: pid,
                          portraitName: pname,
                        });
                      }
                    }}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-sky-500/14 px-3.5 text-xs font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/28 hover:bg-sky-500/22 whitespace-nowrap"
                  >
                    <ImageIcon className="h-3.5 w-3.5 text-sky-300" />
                    <span>Ảnh ngoài / Thư viện</span>
                  </button>
                )}
                {quickCharacterInfo.portrait &&
                  hasSeedreamConfigured &&
                  (generatingPortraitIds.includes(
                    quickCharacterInfo.portrait.id,
                  ) ? (
                    <div className="inline-flex items-center gap-1.5">
                      <span className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-sky-500/18 px-3 text-xs font-semibold text-sky-200 ring-1 ring-inset ring-sky-400/30 whitespace-nowrap">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>Đang vẽ...</span>
                      </span>
                      {onCancelPortrait && (
                        <button
                          type="button"
                          onClick={() => {
                            const pid = quickCharacterInfo.portrait?.id;
                            if (pid) onCancelPortrait(pid);
                          }}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-rose-500/16 px-3 text-xs font-semibold text-rose-200 ring-1 ring-inset ring-rose-400/30 hover:bg-rose-500/24 whitespace-nowrap"
                        >
                          <Square className="h-3 w-3 fill-current" />
                          <span>Hủy</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        const pid = quickCharacterInfo.portrait?.id;
                        if (pid) onGeneratePortrait(pid);
                      }}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-gradient-to-b from-sky-500 to-blue-600 px-3.5 text-xs font-semibold text-white shadow-[0_6px_16px_-6px_rgba(14,165,233,0.45)] hover:from-sky-400 hover:to-blue-500 whitespace-nowrap"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>
                        {portraitErrors?.[quickCharacterInfo.portrait.id]
                          ? 'Thử lại'
                          : quickCharacterInfo.portrait.imageData
                            ? 'Vẽ lại ảnh'
                            : 'Tạo ảnh NV'}
                      </span>
                    </button>
                  ))}
                <button
                  type="button"
                  onClick={() => {
                    setQuickCharacterName(null);
                    openUtilityScreen('portraits');
                  }}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-white/[0.06] px-3.5 text-xs font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.09] hover:bg-white/[0.11] whitespace-nowrap"
                >
                  <Users className="h-3.5 w-3.5 text-blue-300" />
                  <span>Mở Thư viện Ảnh NV</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lightweight On-Demand Image Picker Modal */}
      {imagePickerTarget && (
        <ImagePickerModal
          target={imagePickerTarget}
          portraits={portraitBank?.portraits || []}
          turns={turns}
          currentPage={safePage}
          pendingImage={pendingImages[0] || null}
          pendingImages={pendingImages}
          onClose={() => setImagePickerTarget(null)}
          onAttachToComposer={onSelectPendingImage}
          onAssignToCurrentTurn={(src, subjectLabel) => {
            if (safePage >= 0 && safePage < turns.length) {
              const targetT = turns[safePage];
              if (currentStoryKey) {
                revokeMediaKey(currentStoryKey);
                revokeMediaKey(`inline:${currentStoryKey}`);
              }
              if (targetT) {
                const openKey = buildTurnMediaKey(
                  'story',
                  targetT,
                  safePage,
                  'opening',
                );
                revokeMediaKey(openKey);
                revokeMediaKey(`inline:${openKey}`);
              }
              const existingBeats = getTurnStoryImages(targetT).filter(
                (b) => b.position !== 'opening',
              );
              const assignedOpening: StoryImageItem = {
                id: `${targetT?.id || safePage}_opening`,
                position: 'opening',
                imageData: src,
                prompt: '',
                subject: subjectLabel || STORY_IMAGE_POSITION_META.opening.label,
                status: 'done',
              };
              const nextBeats = STORY_IMAGE_POSITIONS.map((pos) =>
                pos === 'opening'
                  ? assignedOpening
                  : existingBeats.find((b) => b.position === pos),
              ).filter((x): x is StoryImageItem => Boolean(x));
              onUpdateTurn(safePage, {
                storyImageData: src,
                storyImageSubject: subjectLabel,
                storyImages: nextBeats,
              });
              onNotify?.(`Đã gán ảnh "${subjectLabel}" cho Trang ${safePage + 1}.`);
            }
          }}
          onAssignToCharacter={(portraitId, src) => {
            const targetChar = (portraitBank?.portraits || []).find(
              (p) => p.id === portraitId,
            );
            onUpdatePortraitBank((prev) => ({
              ...prev,
              portraits: (prev.portraits || []).map((p) =>
                p.id === portraitId
                  ? {
                      ...p,
                      imageData: src,
                      autoGenerated: false,
                      avatarLockSourceSig: undefined,
                      updatedAt: Date.now(),
                    }
                  : p,
              ),
            }));
            onNotify?.(
              `Đã gán ảnh chân dung cho ${targetChar?.name || 'nhân vật'}.`,
            );
          }}
          onPickFromDevice={onPickImage}
        />
      )}

      {/* Fullscreen Image Lightbox (portaled to document.body so ancestor transforms/blur never clip it) */}
      {lightboxImage &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Xem ảnh minh họa toàn màn hình"
            onClick={() => setLightboxImage(null)}
            className="fixed inset-0 z-[10050] flex items-center justify-center bg-slate-950/90 p-2 sm:p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[94dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-[#162032]/98 ring-1 ring-white/[0.12] shadow-[0_24px_60px_-14px_rgba(2,6,23,0.92)] sm:rounded-3xl"
            >
              <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/[0.08] px-3.5 py-2.5 sm:px-4 sm:py-3">
                <span className="truncate text-xs font-semibold text-slate-100 sm:text-sm">
                  {lightboxImage.label}
                </span>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setLightboxZoomed((v) => !v)}
                    title={
                      lightboxZoomed ? 'Thu về vừa khung' : 'Phóng lớn thêm'
                    }
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-white/[0.06] px-2.5 text-xs font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.10] transition-colors hover:bg-white/[0.12] hover:text-white"
                  >
                    {lightboxZoomed ? (
                      <ZoomOut className="h-3.5 w-3.5 text-sky-300" />
                    ) : (
                      <ZoomIn className="h-3.5 w-3.5 text-sky-300" />
                    )}
                    <span className="hidden sm:inline">
                      {lightboxZoomed ? 'Vừa khung' : 'Phóng lớn'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onDownloadImage(
                        lightboxImage.src,
                        `minh_hoa_trang_${safePage + 1}.png`,
                      )
                    }
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-sky-500/16 px-2.5 text-xs font-semibold text-sky-200 ring-1 ring-inset ring-sky-400/30 hover:bg-sky-500/24 sm:px-3"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Tải ảnh</span>
                  </button>
                  <button
                    type="button"
                    aria-label="Đóng"
                    onClick={() => setLightboxImage(null)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white/[0.06] text-slate-200 ring-1 ring-inset ring-white/[0.10] hover:bg-white/[0.12]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="flex min-h-0 flex-1 overflow-auto overscroll-contain bg-[#080e1a] p-2 sm:p-4">
                <img
                  src={lightboxImage.src}
                  alt={lightboxImage.label}
                  referrerPolicy="no-referrer"
                  onClick={() => setLightboxZoomed((v) => !v)}
                  className={`m-auto block shrink-0 rounded-xl object-contain shadow-[0_16px_44px_-12px_rgba(0,0,0,0.85)] transition-all duration-200 select-auto [-webkit-touch-callout:default] ${
                    lightboxZoomed
                      ? 'h-auto max-h-none w-[160%] max-w-none cursor-zoom-out sm:w-[135%]'
                      : 'h-auto w-auto max-h-[82dvh] max-w-full cursor-zoom-in sm:max-h-[85dvh]'
                  }`}
                />
              </div>
            </div>
          </div>,
          document.body,
        )}
      {/* Compact Non-Blocking Floating Toast when Fame/Chart Triggers a New Contract Offer (only when Showbiz Smartphone UI is enabled) */}
      {canUseShowbizPhoneUi &&
        storyContractToast &&
        activeUtility !== 'showbiz_phone' &&
        createPortal(
          <div
            role="status"
            aria-live="polite"
            className="ark-toast-enter pointer-events-none fixed inset-x-3 top-3 z-[85] flex justify-center sm:inset-x-auto sm:right-4 sm:top-4 sm:justify-end"
          >
            <div className="pointer-events-auto flex w-full max-w-[360px] items-center gap-2.5 rounded-2xl border border-amber-400/40 bg-[#0d1527]/96 px-3 py-2.5 shadow-lg">
              <button
                type="button"
                onClick={handleOpenShowbizContractsFromToast}
                className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300 ring-1 ring-inset ring-amber-400/35">
                  <FileSignature className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-bold text-amber-200">
                    {storyContractToast.count > 1
                      ? `${storyContractToast.count} lời mời hợp đồng mới`
                      : `Hợp đồng mới: ${storyContractToast.offer.partnerName}`}
                  </div>
                  <div className="mt-0.5 truncate text-[11px] text-slate-300 tabular-nums">
                    {getContractPartnerTypeLabel(
                      storyContractToast.offer.partnerType,
                    )}{' '}
                    · {formatUsd(storyContractToast.offer.totalValueUsd)} · Bấm xem
                  </div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setStoryContractToast(null)}
                aria-label="Đóng thông báo lời mời hợp đồng"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-white/[0.08] hover:text-slate-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>,
          document.body,
        )}
      {/* Compact Non-Blocking Floating Toast when NPC Messages or Comments on Wavy's Post (only when Showbiz Smartphone UI is enabled) */}
      {canUseShowbizPhoneUi &&
        phoneActivityToast &&
        activeUtility !== 'showbiz_phone' &&
        createPortal(
          <div
            role="status"
            aria-live="polite"
            className="ark-toast-enter pointer-events-none fixed inset-x-3 top-16 z-[86] flex justify-center sm:inset-x-auto sm:right-4 sm:top-20 sm:justify-end"
          >
            <div className="pointer-events-auto flex w-full max-w-[368px] items-center gap-2.5 rounded-2xl border border-rose-400/45 bg-[#0d1527]/96 px-3 py-2.5 shadow-xl">
              <button
                type="button"
                onClick={() =>
                  handleOpenPhoneFromActivityToast(phoneActivityToast.kind)
                }
                className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-500/20 text-rose-300 ring-1 ring-inset ring-rose-400/40">
                  <Smartphone className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-xs font-bold text-rose-100">
                      {phoneActivityToast.kind === 'dm'
                        ? `Tin nhắn mới từ ${phoneActivityToast.senderName}`
                        : phoneActivityToast.kind === 'group'
                          ? `Tin nhắn nhóm · ${phoneActivityToast.senderName}`
                          : phoneActivityToast.kind === 'beef'
                            ? `Biến Beef · ${phoneActivityToast.senderName}`
                            : phoneActivityToast.kind === 'threads'
                              ? `Threads nóng · ${phoneActivityToast.senderName}`
                              : `${phoneActivityToast.senderName} vừa bình luận bài của bạn`}
                    </span>
                  </div>
                  <div className="mt-0.5 truncate text-[11px] text-slate-300">
                    “{phoneActivityToast.preview}” · Bấm mở điện thoại
                  </div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setPhoneActivityToast(null)}
                aria-label="Đóng thông báo điện thoại"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-white/[0.08] hover:text-slate-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>,
          document.body,
        )}

      {/* MVU đa thể loại (Kiếm Hiệp / Tiên Hiệp / One Piece / Showbiz) */}
      {mvuEligibility.eligible && (
        <MvuPanelModal
          open={mvuOpen}
          onClose={() => setMvuOpen(false)}
          flavor={mvuEligibility.flavor}
          mcName={activeMvuMcName}
          mcAvatarData={appState.player?.avatarData}
          sessionGallery={mvuSessionGallery}
          storyDateLabel={undefined}
          isTransmigratorHint={/xuyên\s*không|ký\s*chủ|hệ\s*thống|trùng\s*sinh|transmigrat/i.test(
            `${appState.player?.role || ''} ${appState.player?.description || ''} ${appState.player?.backstory || ''} ${appState.player?.personalRules || ''} ${appState.world?.setting || ''} ${appState.world?.rules || ''}`,
          )}
          snapshot={resolvedMvu.snapshot}
          world={appState.world}
          lorebook={appState.world?.lorebook}
          player={appState.player}
          pokemonStarter={appState.world?.pokemonStarter}
          apocalypseSubMode={appState.world?.apocalypseSubMode}
          douluoEra={appState.world?.douluoEra}
          showbizPhone={appState.showbizPhone}
          portraits={appState.portraitBank?.portraits}
          companionNpcs={npcs}
          characterStates={appState.memory?.characterStates}
          memoryEntries={appState.memory?.entries}
          memoryConfig={memoryConfig}
          memorySessionKey={getMemorySessionKey(appState)}
          turns={turns}
          currentPageIndex={safePage}
          sourcePageIndex={resolvedMvu.sourcePageIndex}
          isLiveStream={isStreamingCurrentPage && resolvedMvu.isFromCurrentPage}
          onInjectAction={handleInjectMvuAction}
          onUpdateSnapshot={handleUpdateMvuSnapshot}
          onUpdatePortrait={handleUpdateMvuPortrait}
          onUpdateMemory={onUpdateMemory}
          memoryBackfillProgress={memoryBackfillProgress}
          onStartMemoryBackfill={onStartMemoryBackfill}
          onStopMemoryBackfill={onStopMemoryBackfill}
          cardVars={
            mvuEligibility.flavor === 'sillytavern_card'
              ? appState.cardVars
              : undefined
          }
        />
      )}

      {activeLkPrismPack && !kgStudioOpen && (
        <KinhGioiFloatingOrb
          onOpen={() => setKgStudioOpen(true)}
          presetName={activeLkPrismPack.name}
        />
      )}

      {activeLkPrismPack && (
        <KinhGioiStudioModal
          open={kgStudioOpen}
          onClose={() => setKgStudioOpen(false)}
          pack={activeLkPrismPack}
          onUpdatePack={handleUpdateActivePrismPack}
          onNotify={onNotify}
        />
      )}
    </section>
  );
});
