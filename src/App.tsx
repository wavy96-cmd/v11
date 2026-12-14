/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Component,
  lazy,
  memo,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type ErrorInfo,
  type LazyExoticComponent,
  type ReactNode,
} from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronDown,
  Home,
  Image as ImageIcon,
  Layers,
  Save,
  Settings,
  Sliders,
  X,
} from 'lucide-react';
import {
  installGlobalTouchFeedback,
  setHapticFeedbackEnabled,
  useActionConfirmFeedback,
} from './utils/touchFeedback';
import { useResolvedMediaUrl } from './hooks/useResolvedMediaUrl';
import { LobbyView } from './components/LobbyView';
import type { BgPortraitStatus } from './components/PortraitBankPanel';

function isDynamicImportFetchError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err || '');
  return /Failed to fetch dynamically imported module|Importing a module script failed|Loading chunk|Outdated Optimize Dep|error loading dynamically imported module/i.test(
    msg,
  );
}

function lazyWithRetry<T extends ComponentType<any>>(
  importer: () => Promise<{ default: T }>,
): LazyExoticComponent<T> {
  return lazy(async () => {
    const retryDelaysMs = [250, 600, 1100];
    let lastError: unknown;
    for (let attempt = 0; attempt <= retryDelaysMs.length; attempt += 1) {
      try {
        return await importer();
      } catch (err) {
        lastError = err;
        if (!isDynamicImportFetchError(err) || attempt === retryDelaysMs.length) {
          throw err;
        }
        await new Promise((resolve) =>
          window.setTimeout(resolve, retryDelaysMs[attempt]),
        );
      }
    }
    throw lastError;
  });
}

class LazyViewErrorBoundary extends Component<
  { resetKey: string; children: ReactNode },
  { hasError: boolean; errorMessage: string }
> {
  constructor(props: { resetKey: string; children: ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: unknown) {
    return {
      hasError: true,
      errorMessage:
        error instanceof Error
          ? error.message
          : 'Không thể tải module giao diện.',
    };
  }

  componentDidUpdate(prevProps: { resetKey: string; children: ReactNode }) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, errorMessage: '' });
    }
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    console.error('Lazy view load error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[38vh] flex-col items-center justify-center gap-3 rounded-2xl border border-amber-400/25 bg-slate-950/90 px-6 py-10 text-center">
          <p className="text-sm font-semibold text-amber-200">
            Không thể tải giao diện (kết nối tạm gián đoạn hoặc máy chủ vừa cập nhật)
          </p>
          <p className="max-w-md text-xs text-slate-400 break-words">
            {this.state.errorMessage}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-xl bg-amber-500/85 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400"
            >
              Tải lại trang
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const ChatView = lazyWithRetry(() =>
  import('./components/ChatView').then((m) => ({
    default: memo(m.ChatView),
  })),
);
const CompanionView = lazyWithRetry(() =>
  import('./components/CompanionView').then((m) => ({
    default: m.CompanionView,
  })),
);
const ConfigView = lazyWithRetry(() =>
  import('./components/ConfigView').then((m) => ({ default: m.ConfigView })),
);
const ConfirmModal = lazyWithRetry(() =>
  import('./components/ConfirmModal').then((m) => ({
    default: m.ConfirmModal,
  })),
);
const ContextView = lazyWithRetry(() =>
  import('./components/ContextView').then((m) => ({ default: m.ContextView })),
);
const DataView = lazyWithRetry(() =>
  import('./components/DataView').then((m) => ({ default: m.DataView })),
);
const ImageSaveModal = lazyWithRetry(() =>
  import('./components/ImageSaveModal').then((m) => ({
    default: m.ImageSaveModal,
  })),
);
const LobbyWallpaperModal = lazyWithRetry(() =>
  import('./components/LobbyWallpaperModal').then((m) => ({
    default: m.LobbyWallpaperModal,
  })),
);
const PresetView = lazyWithRetry(() =>
  import('./components/PresetView').then((m) => ({ default: m.PresetView })),
);
const SwitchMainCharacterModal = lazyWithRetry(() =>
  import('./components/SwitchMainCharacterModal').then((m) => ({
    default: m.SwitchMainCharacterModal,
  })),
);
const ImportCharacterCardModal = lazyWithRetry(() =>
  import('./components/ImportCharacterCardModal').then((m) => ({
    default: m.ImportCharacterCardModal,
  })),
);
const WorldSetupView = lazyWithRetry(() =>
  import('./components/WorldSetupView').then((m) => ({
    default: m.WorldSetupView,
  })),
);

function ViewLoadingFallback() {
  return (
    <div className="flex min-h-[42vh] flex-col items-center justify-center gap-3 rounded-2xl border border-slate-700/40 bg-slate-950/90 px-6 py-12 text-center">
      <div className="h-7 w-7 animate-spin rounded-full border-2 border-amber-300/25 border-t-amber-300" />
      <p className="text-xs font-medium tracking-wide text-slate-300">
        Đang tải giao diện...
      </p>
    </div>
  );
}
import {
  BUILT_IN_DEFAULT_WALLPAPER_SVG,
  DEFAULT_LOBBY_OVERLAY_OPACITY,
  clampOverlayOpacity,
  clearAllCustomWallpapersFromIdb,
  compressLobbyWallpaperFile,
  deleteCustomWallpaperFromIdb,
  getCachedIdbWallpaperUrl,
  hydrateLobbyWallpaperSettingsFromIdb,
  isIdbWallpaperRef,
  loadLobbyWallpaperSettings,
  normalizeWallpaperImageUrl,
  resolveActiveLobbyWallpaper,
  resolveIdbWallpaperUrl,
  saveLobbyWallpaperSettings,
  saveLobbyWallpaperSettingsToIdb,
  storeCustomWallpaperInIdb,
  subscribeIdbWallpaperCache,
  type LobbyWallpaperSettings,
  type LobbyWallpaperSlotId,
} from './utils/lobbyWallpaper';
import {
  getImageProviderLabel,
  getTurnAttachedImages,
  getTurnStoryImages,
  hasImageGeneratorConfigured,
  MAX_PENDING_CHAT_IMAGES,
  resolveEnabledStoryImagePositions,
  STORY_IMAGE_POSITION_META,
  STORY_IMAGE_POSITIONS,
  type AnimeJourneyPack,
  type AppConfig,
  type ArkState,
  type BannerMessage,
  type CharacterIdentityLock,
  type CharacterPortrait,
  type CharacterPresetFileV1,
  type CharacterStateSnapshot,
  type CompanionProfile,
  type ContextConfig,
  type ImageProvider,
  type MemoryEntry,
  type MemoryManagerConfig,
  type MvuSnapshot,
  type PendingImage,
  type PlayerInfo,
  type PortraitBankConfig,
  type PortraitGenProgress,
  type ReferenceComparisonResult,
  type SaveSlot,
  type ShowbizMusicRelease,
  type ShowbizPhoneApiConfig,
  type ShowbizPhoneState,
  type StoryClockState,
  type StoryImageConfig,
  type StoryImageGenerationProgress,
  type StoryImageItem,
  type StoryImagePosition,
  type Turn,
  type ViewName,
  type WorldGenreId,
  WorldInfo,
  type WorldLorebookEntry,
  WorldSetupPayload,
} from './types/ark';
import type { CharacterCardImportConfirmPayload } from './components/ImportCharacterCardModal';
import {
  applyCharacterCardTemplateMacros,
  parseSillyTavernCharacterCardFile,
  type ParsedSillyTavernCharacterCard,
} from './utils/sillyTavernCard';
import {
  ensureSillyTavernMainWindowPolyfills,
  executeTavernHelperScriptNow,
  hydrateTavernHelperStorage,
  installFloatingScriptWidgetsDraggableObserver,
  mergeTavernHelperScripts,
  parseAndApplyCardVariableUpdates,
  readStoredTavernHelperScripts,
  readStoredTavernHelperVars,
  registerArkTavernContextProvider,
  runEnabledTavernHelperScripts,
  saveTavernHelperScripts,
  setActiveCardRegexRules,
  subscribeTavernHelperVars,
  writeStoredTavernHelperVars,
} from './utils/sillyTavernPreset';
import {
  formatCharacterPersonalRulesAndAssetsNote,
  normalizePersonalAssets,
} from './utils/characterPreset';
import {
  ensureShowbizEconomyState,
  syncCharacterAssetsIntoEconomy,
} from './utils/showbizEconomy';
import {
  normalizeAnimeJourneyHistory,
  upsertAnimeJourneyHistory,
} from './utils/animeJourney';
// Per-genre built-in lorebooks & initial MVU helpers are loaded on demand via dynamic import()
// so startup bundles stay minimal on mobile devices.
import {
  AVATAR_COMFYUI_TIMEOUT_MS,
  AVATAR_SEEDREAM_TIMEOUT_MS,
  buildCharacterPortraitPrompt,
  bumpMemorySessionEpoch,
  computeAvatarSignature,
  CUSTOM_IMAGE_REQUEST_TIMEOUT_MS,
  detectCharactersInTurnForPortraits,
  enrichVividNpcProfilesWithAi,
  executeModelTurn,
  extractBestCharacterContextFromTurns,
  extractCharacterContextSnippet,
  extractCharacterIdentityLockFromImageWithAiDetailed,
  generateCharacterPortraitImage,
  generateStoryImage,
  generateTurnSuggestionsWithAi,
  getMemorySessionEpoch,
  getMemorySessionKey,
  isComfyUiBusy,
  LATENT_REQUEST_TIMEOUT_MS,
  mergeCharacterIdentityLock,
  mergeContinuationProse,
  normalizeCharacterKey,
  prewarmProxyConnection,
  resolveActiveSceneCharacters,
  resolveStoryBeatPromptsForTurn,
  runAiMemorySync,
  runHierarchicalJournalStep,
  runLongTermMemoryAndNpcDossierStep,
  runMemoryBackfillForOldSave,
  runRollingSummaryUpdate,
  runWorkingScratchpadUpdate,
  stripStoryPlanningAndMeta,
  verifyCharacterImageAgainstReferenceWithAi,
  type MemoryBackfillProgress,
} from './utils/api';
import {
  applyCardCurrencyOverride,
  extractMvuStateFromText,
  formatCardCurrencyAmount,
  getMvuEligibility,
  mergeMvuSnapshotPreservingHistory,
  resolveLatestDynamicStatusFromMvu,
  resolveMvuSnapshotForPage,
  sanitizeTurnsMvuSnapshots,
  seedInitialMvuFromWorldSetup,
  type ShowbizTurnsSanitizeContext,
} from './utils/mvuState';
import {
  enforceFootballLevelUpConsistency,
  extractFootballOvrFromText,
  normalizeFootballLevelUpHud,
  patchFootballHudTextWithMeta,
} from './utils/footballMvuHelper';
import { patchEidolonHudTextWithSanitizedMeta } from './utils/eidolonVrmmoMvuHelper';
import { patchXianxiaVrmmoHudTextWithSanitizedMeta } from './utils/xianxiaVrmmoHelper';
import {
  applyDirectMainCharacterSwitch,
  type DirectMcSwitchInput,
} from './utils/mcRename';
import {
  buildAllowedRosterKeys,
  buildCultivationNonNpcKeys,
  cleanAndDeduplicateCharacterStates,
  cleanJunkCompanionNpcs,
  cleanJunkPortraitsFromBank,
  extractSoloPoseAndExpression,
  findExactProperNameInText,
  isInvalidNpcPortrait,
  isPlayfulTeasingOrParodyName,
  isPortraitAutoScannedUnconfirmed,
  isSoloPoseExpressionSnippet,
  matchPortraitByName,
  resolveEffectiveCharacterAge,
  resolveLocalVividNpcProfile,
  resolvePortraitRoleTier,
  sanitizeCharacterName,
  sanitizeLegacyContextSnippetForPortrait,
  stripNonSceneChatBlocks,
} from './utils/characterUtils';
import {
  compactLongTermMemory,
  deleteLongTermMemoriesFromPage,
  extractLocalLongTermMemories,
  getLongTermMemoriesBySession,
  mergeLongTermShardsWithFallback,
  mergeMemoryEntries,
  mergeMemoryWithExtrasCache,
  replaceSessionLongTermMemories,
  rollbackHierarchicalJournalToPage,
  rollbackMemoryExtrasCacheToPage,
  rollbackNpcDossiersToPage,
  stripVectorsFromLongTermShards,
  writeMemoryExtrasCache,
} from './utils/longTermMemory';
import {
  buildSuggestedEntitiesNote,
  detectEntitiesNoteMismatch,
  isGenericEntitiesNote,
  normalizeContextConfig,
  resolveContextForTransition,
} from './utils/contextNote';
import { filterWorldLorebookForGenre } from './utils/lorebook';
import {
  buildFallbackVisualMemoryLog,
  extractLkChoicesFromText,
  extractStoryImageBeatPrompts,
  extractTurnsFromObject,
  extractVisualMemoryFromText,
  parseSaveJsonSafe,
  sanitizeCompletedStoryResponse,
} from './utils/saveParser';
import {
  applyAutoGenreProseStyleToPreset,
  cancelPendingBackgroundStorageTimers,
  checkAppVersionAndCleanStaleCaches,
  clearAllComposerDrafts,
  clearAndWriteCleanAutoSave,
  compactImportedSaveState,
  createDefaultMemoryConfig,
  createDefaultModules,
  createDefaultPortraitBank,
  createDefaultShowbizPhoneState,
  createInitialState,
  DEFAULT_PREFILL,
  DEFAULT_SAFETY,
  DEFAULT_STORY_IMAGE_CONFIG,
  deepCloneSafe,
  detectStorageHealth,
  downloadImageSource,
  extractWorldStyleContextFromArkState,
  getActiveCompanionFromState,
  getStoryBoundCompanionFromState,
  hasSubstantialShowbizPhoneData,
  IDB_PERSIST_DEBOUNCE_MS,
  inferWorldGenreFromBackupPayload,
  loadAutoSaveFromIndexedDb,
  loadBackupTrackingMeta,
  loadBackupTrackingMetaFromIndexedDb,
  loadPersistedStateWithMeta,
  LYRIC_PERFORMANCE_MODULE,
  LYRIC_PERFORMANCE_MODULE_ID,
  markAutoSaveStateCommittedInIdb,
  markBackupDownloaded,
  mergeShowbizPhoneSafely,
  normalizeCompanionProfile,
  normalizeMemoryConfig,
  normalizePortraitBank,
  normalizeShowbizPhoneState,
  normalizeTawaPreset,
  persistState,
  readLightBootSummary,
  requestPersistentStorage,
  resolvePersistableActiveView,
  sanitizeShowbizPhoneApiConfig,
  saveAutoSaveToIndexedDb,
  STORAGE_KEY,
  syncAvatarsTwoWayBetweenPortraitBankAndPhone,
  syncPortraitBankWithCompanion,
  triggerDownloadJson,
  writeStoredLongProseEnabled,
  type AutoSaveStatus,
  type BackupTrackingMeta,
  type ImageSaveFallbackPayload,
  type LightBootSummary,
  type StorageHealthInfo,
} from './utils/storage';
import {
  cleanJunkShowbizContacts,
  getShowbizMcProfile,
  remapShowbizPhoneContactIds,
} from './utils/showbizPhone';
import {
  detectAndAttachPhoneToStoryEvents,
  syncShowbizPhoneWithStoryClockAndState,
} from './utils/showbizSyncEngine';
import {
  extractPersistableSampleImages,
  mergeUserSampleImages,
  normalizeStoryImageConfig,
} from './utils/imageStyles';
import {
  clearUserSamplesVault,
  loadUserSamplesFromVault,
  saveUserSamplesToVault,
} from './utils/sampleVault';
import {
  ATTACHED_IMAGE_RETENTION_PAGES,
  buildTurnMediaKey,
  collectReferencedMediaKeys,
  deleteMediaBlob,
  evictDistantMediaUrls,
  extractMediaKey,
  hydrateTurnsMediaForExport,
  isMediaRef,
  offloadArchivedTurnsMediaToVault,
  offloadDistantTurnImagesToVault,
  pruneOldTurnAttachedImages,
  pruneOrphanedMediaBlobs,
  QUICK_OPTIMIZE_PAGE_RADIUS,
  quickOptimizeMediaMemory,
  releaseTurnAttachedImageMedia,
  revokeAllMediaUrls,
  revokeMediaKey,
  storeBlobInMediaVault,
  storeDataUrlInMediaVault,
} from './utils/mediaMemoryManager';
import {
  clampChatImageMaxDimension,
  clampChatImageMaxInputMb,
  clampChatImageQuality,
  formatBytesCompact,
  prepareChatImageFile,
} from './utils/chatImageUpload';
import {
  buildFriendlyFullBackupFileName,
  buildFriendlySaveFileName,
  finalizeExportDownloadStats,
  formatExportBannerMessage,
  optimizeSavePayloadForExport,
  type SaveExportMode,
  type SaveExportStats,
} from './utils/saveExportOptimizer';
import {
  applyClockDeltaToCultivation,
  createStarterCultivationProfile,
  detectAndSyncStoryBreakthrough,
  detectAndSyncStoryConstitutionEvents,
  detectCultivationSystemKind,
  getCultivationDisplayInfo,
  normalizeCultivationProfile,
} from './utils/cultivation';
import {
  advanceStoryClockFromTurn,
  clockToEpochMinutes,
  createDefaultStoryClock,
  formatStoryClock,
  getStoryClockDayKey,
  inferStoryClockFromLegacyTurns,
  normalizeStoryClock,
  reconcileAiClockUpdate,
} from './utils/storyClock';
import {
  clampPageIndex,
  ensureUniqueTurnIds,
  resolveActiveStoryCompanionKey,
  truncatePreClockMapFromIndex,
  truncateTurnsFromState,
  updateTurnAndTruncateAfterInState,
} from './utils/turnSync';

const VIEW_LABELS: Readonly<Record<ViewName, string>> = Object.freeze({
  lobby: 'Sảnh chính · Sẵn sàng',
  setup: 'Khởi tạo · Dựng Thế giới & Phiên mới',
  chat: 'Truyện · 1 Lượt = 1 Trang',
  config: 'Cấu hình hệ thống · Proxy & Seedream 5 Pro',
  companion: 'Đồng nhân · Tạo Thế giới Đồng nhân',
  preset: 'P&P Preset · Tawa / Omega',
  context: 'Ngữ cảnh · Ký ức & Trạng thái AI',
  data: 'Dữ liệu · Slots & Tải Save',
});

const SYSTEM_CONFIG_VIEWS: readonly ViewName[] = Object.freeze([
  'config',
  'preset',
  'context',
]);

const SYSTEM_QUICK_MENU_ITEMS: ReadonlyArray<{ id: ViewName; label: string }> =
  Object.freeze([
    { id: 'lobby', label: 'Sảnh chính' },
    { id: 'config', label: 'Cấu hình hệ thống' },
    { id: 'preset', label: 'P&P Preset' },
    { id: 'context', label: 'Ngữ cảnh' },
  ]);

const SESSION_QUICK_MENU_ITEMS: ReadonlyArray<{ id: ViewName; label: string }> =
  Object.freeze([
    { id: 'lobby', label: 'Sảnh chính' },
    { id: 'setup', label: 'Khởi tạo thế giới' },
    { id: 'companion', label: 'Đồng nhân' },
    { id: 'context', label: 'Ngữ cảnh' },
    { id: 'preset', label: 'P&P Preset' },
    { id: 'config', label: 'Cấu hình hệ thống' },
    { id: 'data', label: 'Dữ liệu & Save' },
  ]);

const SYSTEM_BOTTOM_NAV_ITEMS: ReadonlyArray<{
  id: ViewName;
  label: string;
  icon: typeof Home;
}> = Object.freeze([
  { id: 'lobby', label: 'Sảnh', icon: Home },
  { id: 'config', label: 'Cấu hình', icon: Settings },
  { id: 'preset', label: 'Preset', icon: Sliders },
  { id: 'context', label: 'Ngữ cảnh', icon: Layers },
]);

const SYSTEM_BOTTOM_NAV_WITH_STORY_ITEMS: ReadonlyArray<{
  id: ViewName;
  label: string;
  icon: typeof Home;
}> = Object.freeze([
  { id: 'chat' as ViewName, label: 'Truyện', icon: BookOpen },
  ...SYSTEM_BOTTOM_NAV_ITEMS,
]);

const IMPORTED_GENRE_DEFAULT_WORLD_NAMES: Readonly<Record<string, string>> =
  Object.freeze({
    showbiz: 'Showbiz Hiện đại',
    football: 'EA SPORTS FC 26 Career',
    webnovel: 'Theo Đuổi Ước Mơ Tại Khởi Điểm',
    dong_kinh: 'Đông Kinh Mộng Hoa Lục',
  });

const STORY_ORIGINAL_BG_STORAGE_KEY = 'ARK_STORY_ORIGINAL_BG_V1';
const INITIAL_GEN_STATUS = Object.freeze({ text: 'Sẵn sàng', isErr: false });
const INITIAL_PROXY_LOGS: string[] = ['Sẵn sàng kiểm tra proxy...'];
const NOOP_FN = () => {};

function readInitialStoryOriginalBg(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const raw = window.localStorage.getItem(STORY_ORIGINAL_BG_STORAGE_KEY);
    if (raw === '0' || raw === 'false') return false;
    return true;
  } catch {
    return true;
  }
}

interface ConfirmDialogState {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  confirmTone: 'primary' | 'danger';
  onConfirm: () => void;
  onCancel: () => void;
}

const INITIAL_CONFIRM_DIALOG_STATE: ConfirmDialogState = Object.freeze({
  open: false,
  title: '',
  message: '',
  confirmLabel: 'Xác nhận',
  cancelLabel: 'Hủy',
  confirmTone: 'primary',
  onConfirm: NOOP_FN,
  onCancel: NOOP_FN,
});

const CLEAN_RESET_AUTO_SAVE_REASONS = new Set([
  'reset_clean',
  'delete_slot_clean',
  'new_session',
]);

const IMMEDIATE_PERSIST_REASONS = new Set([
  'pagehide',
  'beforeunload',
  'freeze',
  'visibility_hidden',
  'reset_clean',
  'delete_slot_clean',
]);

function isCleanResetAutoSaveReason(reason?: string | null): boolean {
  return Boolean(reason && CLEAN_RESET_AUTO_SAVE_REASONS.has(reason));
}

function extractPersistWatchFields(target: ArkState): unknown[] {
  return [
    target.player,
    target.world,
    target.config,
    target.tawaPreset,
    target.context,
    target.turns,
    target.currentPage,
    target.slots,
    target.checkpoint,
    target.streamEnabled,
    target.hideBottomNav,
    target.lobbyBgDataUrl,
    target.storyImage,
    target.memory,
    target.portraitBank,
    target.showbizPhone,
    target.companions,
    target.companionStories,
    target.companionMemories,
    target.companionPortraits,
    target.companionContexts,
    target.companionPhones,
    target.animeJourneyHistory,
    target.activeCompanionId,
    target.activeStoryCompanionId,
    target.activeSlotId,
    target.cardVars,
  ];
}

function collectCleanStoryExcerpt(
  workingState: ArkState,
  preferredTurnIndex?: number,
): string {
  const turns = workingState.turns || [];
  if (!turns.length) return '';
  const center =
    typeof preferredTurnIndex === 'number' &&
    preferredTurnIndex >= 0 &&
    preferredTurnIndex < turns.length
      ? preferredTurnIndex
      : Math.min(workingState.currentPage, turns.length - 1);
  const indices = Array.from(
    new Set(
      [center, center - 1, center - 2].filter(
        (i) => i >= 0 && i < turns.length,
      ),
    ),
  );
  return indices
    .map((i) => stripStoryPlanningAndMeta(turns[i]?.assistant || ''))
    .filter(Boolean)
    .join('\n\n');
}

function collectCleanUserExcerpt(
  workingState: ArkState,
  preferredTurnIndex?: number,
): string {
  const turns = workingState.turns || [];
  if (!turns.length) return '';
  const center =
    typeof preferredTurnIndex === 'number' &&
    preferredTurnIndex >= 0 &&
    preferredTurnIndex < turns.length
      ? preferredTurnIndex
      : Math.min(workingState.currentPage, turns.length - 1);
  const indices = Array.from(
    new Set(
      [center, center - 1].filter((i) => i >= 0 && i < turns.length),
    ),
  );
  return indices
    .map((i) => stripStoryPlanningAndMeta(turns[i]?.user || ''))
    .filter(Boolean)
    .join('\n');
}

/**
 * Chuẩn hóa an toàn toàn bộ sản phẩm trong Showbiz Phone khi nạp/khôi phục save:
 * 1) Chỉ mẫu có `releaseStatus === 'released'` mới được giữ `soldQty > 0`;
 *    mọi mẫu chưa mở bán (`unreleased` hoặc thiếu `releaseStatus`) bắt buộc `soldQty = 0`.
 * 2) Loại bỏ sản phẩm mồ côi trong `publishedFashionShopProducts` không còn thuộc venture nào.
 * 3) Neo mốc `lastSettledStoryDayKey` của các dự án active theo ngày hiện tại của save để không tự chạy bù ngày cũ.
 */
function sanitizePhoneVenturesForLoadedSave(
  phone: ShowbizPhoneState,
  storyDayKey?: string,
): ShowbizPhoneState {
  if (!phone.economy) return phone;
  const rawVentures = Array.isArray(phone.economy.ventures)
    ? phone.economy.ventures
    : [];
  const nextVentures = rawVentures.map((v) => ({
    ...v,
    ...(v.status === 'active' && storyDayKey
      ? {
          lastSettledStoryDayKey: storyDayKey,
          settledDayKeys: Array.from(
            new Set([...(v.settledDayKeys || []), `day_${storyDayKey}`]),
          ).slice(-90),
        }
      : {}),
    ...(Array.isArray(v.items)
      ? {
          items: v.items.map((it) => {
            const rel: 'unreleased' | 'released' =
              it.releaseStatus === 'released' ? 'released' : 'unreleased';
            const bQty = Math.max(1, Math.round(it.batchQty || 1));
            const clampedSold =
              rel === 'released'
                ? Math.min(bQty, Math.max(0, Math.round(it.soldQty || 0)))
                : 0;
            return {
              ...it,
              releaseStatus: rel,
              soldQty: clampedSold,
            };
          }),
        }
      : {}),
  }));

  const validVentureIds = new Set(nextVentures.map((v) => v.id));
  const rawShop = phone.economy.publishedFashionShopProducts;
  const nextShop = Array.isArray(rawShop)
    ? rawShop
        .filter((p) => validVentureIds.has(p.ventureId))
        .map((p) => {
          const rel: 'unreleased' | 'released' =
            p.releaseStatus === 'released' ? 'released' : 'unreleased';
          const bQty = Math.max(1, Math.round(p.batchQty || 1));
          const clampedSold =
            rel === 'released'
              ? Math.min(bQty, Math.max(0, Math.round(p.soldQty || 0)))
              : 0;
          return {
            ...p,
            releaseStatus: rel,
            soldQty: clampedSold,
          };
        })
    : undefined;

  const loadedMonthKey = storyDayKey ? storyDayKey.slice(0, 7) : undefined;
  const rawBranches = phone.economy.flagshipBranches;
  const nextBranches = Array.isArray(rawBranches)
    ? rawBranches.map((b) =>
        (b.status === 'active' || b.status === 'paused') &&
        loadedMonthKey &&
        !b.lastSettledMonthKey
          ? {
              ...b,
              lastSettledMonthKey: loadedMonthKey,
              settledMonthKeys: Array.from(
                new Set([...(b.settledMonthKeys || []), loadedMonthKey]),
              ).slice(-36),
            }
          : b,
      )
    : undefined;

  return {
    ...phone,
    economy: {
      ...phone.economy,
      ventures: nextVentures,
      ...(nextShop ? { publishedFashionShopProducts: nextShop } : {}),
      ...(nextBranches ? { flagshipBranches: nextBranches } : {}),
    },
  };
}

function buildArkShowbizSanitizeContext(arkState: ArkState): ShowbizTurnsSanitizeContext {
  const elig = getMvuEligibility(arkState);
  const boundComp = getStoryBoundCompanionFromState(arkState);
  const isCashbackWorld =
    elig.flavor === 'tycoon_cashback' || arkState.world?.genre === 'tycoon_cashback';
  return {
    isShowbiz:
      elig.flavor === 'showbiz' ||
      (!isCashbackWorld &&
        (arkState.turns || []).some((t) => Boolean(t?.mvuState?.showbiz))),
    ...(isCashbackWorld ? { worldGenre: 'tycoon_cashback' } : {}),
    mcName: getShowbizMcProfile(arkState).name || arkState.player?.name || '',
    player: arkState.player,
    showbizPhone: arkState.showbizPhone,
    portraits: arkState.portraitBank?.portraits,
    companionNpcs: boundComp?.npcs,
    characterStates: arkState.memory?.characterStates,
    memoryEntries: arkState.memory?.entries,
  };
}

function sanitizeArkStateMvuInventories(
  arkState: ArkState,
  options?: { activeOnly?: boolean },
): {
  state: ArkState;
  changed: boolean;
} {
  const activeOnly = options?.activeOnly !== false;
  let phoneChanged = false;
  let workingPhone = arkState.showbizPhone;
  if (workingPhone?.contacts?.length) {
    const mcName = getShowbizMcProfile(arkState).name || arkState.player?.name || '';
    const threadCounts: Record<string, number> = {};
    for (const [cid, msgs] of Object.entries(workingPhone.dmThreads || {})) {
      if (Array.isArray(msgs) && msgs.length > 0) threadCounts[cid] = msgs.length;
    }
    const cleanedContacts = cleanJunkShowbizContacts(workingPhone.contacts, mcName, {
      threadCountById: threadCounts,
    });
    if (cleanedContacts.removedCount > 0) {
      phoneChanged = true;
      workingPhone = remapShowbizPhoneContactIds(
        workingPhone,
        cleanedContacts.contacts,
        cleanedContacts.mergedIdMap,
      );
    }
  }

  const workingArkState: ArkState = phoneChanged
    ? { ...arkState, showbizPhone: workingPhone }
    : arkState;

  const mainShowbizCtx = buildArkShowbizSanitizeContext(workingArkState);
  const cleanedTurns = sanitizeTurnsMvuSnapshots(
    workingArkState.turns || [],
    mainShowbizCtx,
  );

  if (activeOnly) {
    if (!phoneChanged && !cleanedTurns.changed) {
      return { state: arkState, changed: false };
    }
    return {
      state: {
        ...workingArkState,
        turns: cleanedTurns.turns,
      },
      changed: true,
    };
  }

  let compStoriesChanged = false;
  let nextCompanionStories = workingArkState.companionStories || {};
  if (workingArkState.companionStories && typeof workingArkState.companionStories === 'object') {
    const updatedStories: Record<string, Turn[]> = { ...workingArkState.companionStories };
    for (const [compId, storyTurns] of Object.entries(workingArkState.companionStories)) {
      if (!Array.isArray(storyTurns) || storyTurns.length === 0) continue;
      const compObj = (workingArkState.companions || []).find((c) => c.id === compId);
      const compPhone = workingArkState.companionPhones?.[compId];
      const compIsShowbiz =
        Boolean(compPhone) ||
        storyTurns.some((t) => Boolean(t?.mvuState?.showbiz)) ||
        (compId === workingArkState.activeStoryCompanionId && mainShowbizCtx.isShowbiz);
      const cleanedCompTurns = sanitizeTurnsMvuSnapshots(storyTurns, {
        isShowbiz: compIsShowbiz,
        mcName: compObj?.mc?.name || workingArkState.player?.name || '',
        player: workingArkState.player,
        showbizPhone: compPhone || workingArkState.showbizPhone,
        portraits: workingArkState.companionPortraits?.[compId]?.portraits || workingArkState.portraitBank?.portraits,
        companionNpcs: compObj?.npcs,
        characterStates: workingArkState.memory?.characterStates,
        memoryEntries: workingArkState.memory?.entries,
      });
      if (cleanedCompTurns.changed) {
        compStoriesChanged = true;
        updatedStories[compId] = cleanedCompTurns.turns;
      }
    }
    if (compStoriesChanged) {
      nextCompanionStories = updatedStories;
    }
  }

  let slotsChanged = false;
  const nextSlots = (workingArkState.slots || []).map((slot) => {
    if (!slot) return slot;
    let slotPhoneChanged = false;
    let nextSlotPhone = slot.showbizPhone;
    if (nextSlotPhone?.contacts?.length) {
      const slotThreadCounts: Record<string, number> = {};
      for (const [cid, msgs] of Object.entries(nextSlotPhone.dmThreads || {})) {
        if (Array.isArray(msgs) && msgs.length > 0) slotThreadCounts[cid] = msgs.length;
      }
      const cleanedSlotContacts = cleanJunkShowbizContacts(
        nextSlotPhone.contacts,
        slot.player?.name || workingArkState.player?.name || '',
        { threadCountById: slotThreadCounts },
      );
      if (cleanedSlotContacts.removedCount > 0) {
        slotPhoneChanged = true;
        nextSlotPhone = remapShowbizPhoneContactIds(
          nextSlotPhone,
          cleanedSlotContacts.contacts,
          cleanedSlotContacts.mergedIdMap,
        );
      }
    }

    if (!slot.turns?.length) {
      if (!slotPhoneChanged) return slot;
      slotsChanged = true;
      return {
        ...slot,
        showbizPhone: nextSlotPhone,
      };
    }
    const slotComp =
      slot.companionSnapshot ||
      (slot.activeStoryCompanionId
        ? (workingArkState.companions || []).find(
            (c) => c.id === slot.activeStoryCompanionId,
          )
        : undefined);
    const slotIsShowbiz =
      Boolean(nextSlotPhone) ||
      slot.turns.some((t) => Boolean(t?.mvuState?.showbiz)) ||
      /showbiz|giải\s*trí|ca\s*sĩ|rapper|idol/i.test(
        `${slot.world?.name || ''} ${slot.world?.setting || ''} ${slot.player?.role || ''}`,
      );
    const cleanedSlotTurns = sanitizeTurnsMvuSnapshots(slot.turns, {
      isShowbiz: slotIsShowbiz,
      mcName: slot.player?.name || workingArkState.player?.name || '',
      player: slot.player || workingArkState.player,
      showbizPhone: nextSlotPhone,
      portraits: slot.portraitBank?.portraits,
      companionNpcs: slotComp?.npcs,
      characterStates: slot.memory?.characterStates,
      memoryEntries: slot.memory?.entries,
    });
    if (!cleanedSlotTurns.changed && !slotPhoneChanged) return slot;
    slotsChanged = true;
    return {
      ...slot,
      ...(slotPhoneChanged ? { showbizPhone: nextSlotPhone } : {}),
      turns: cleanedSlotTurns.turns,
    };
  });
  if (!phoneChanged && !cleanedTurns.changed && !compStoriesChanged && !slotsChanged) {
    return { state: arkState, changed: false };
  }
  return {
    state: {
      ...workingArkState,
      turns: cleanedTurns.turns,
      companionStories: nextCompanionStories,
      slots: nextSlots,
    },
    changed: true,
  };
}

function computeActiveSessionSig(target: ArkState): string {
  const len = target.turns?.length || 0;
  const lastId = len > 0 ? target.turns[len - 1]?.id || '' : '';
  return `${target.activeSlotId || 'main'}:${target.world?.genre || ''}:${len}:${lastId}`;
}

export default function App() {
  // Instant frame-1 boot: read only tiny (<2KB) metadata summary synchronously
  // so mobile renders the UI shell immediately without freezing on large JSON saves.
  const bootSummaryRef = useRef<LightBootSummary | null>(null);
  if (bootSummaryRef.current === null) {
    bootSummaryRef.current = readLightBootSummary();
  }
  const initialLoadRef = useRef<ReturnType<typeof loadPersistedStateWithMeta> | null>(
    null,
  );
  const localHydrationDoneRef = useRef(false);
  const sanitizedActiveSessionSigRef = useRef('');
  const initialMvuSanitizedRef = useRef(false);

  const [state, setState] = useState<ArkState>(() => createInitialState());
  const stateRef = useRef<ArkState>(state);
  stateRef.current = state;
  const turnsRef = useRef<Turn[]>(state.turns);
  turnsRef.current = state.turns;

  // Stable memoized derivations so AI streaming frames never re-allocate arrays or re-run regexes
  const activeBoundCompanion = useMemo(
    () => getStoryBoundCompanionFromState(state),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      state.companions,
      state.activeCompanionId,
      state.activeStoryCompanionId,
      state.activeSlotId,
      state.slots,
    ],
  );
  const activeBoundNpcs = useMemo<CompanionProfile['npcs']>(
    () => activeBoundCompanion?.npcs || [],
    [activeBoundCompanion],
  );
  const lyricModeEnabled = useMemo(
    () =>
      state.tawaPreset.modules.some(
        (m) =>
          Boolean(m?.enabled) &&
          (m.id === LYRIC_PERFORMANCE_MODULE_ID ||
            /<lyric_4bar_performance>/i.test(m.content || '')),
      ),
    [state.tawaPreset.modules],
  );
  const hasProxyConfigured = Boolean((state.config.proxyUrl || '').trim());
  const hasSeedreamConfigured = useMemo(
    () => hasImageGeneratorConfigured(state.config),
    [state.config],
  );

  const [autoSaveStatus, setAutoSaveStatus] = useState<AutoSaveStatus>(() => ({
    lastSavedAt: bootSummaryRef.current?.savedAt ?? null,
    lastReason: bootSummaryRef.current?.reason || 'init',
    backend: bootSummaryRef.current?.hadRawData ? 'ls' : 'none',
    turnCount: bootSummaryRef.current?.turnCount || 0,
    worldName: bootSummaryRef.current?.worldName || '',
    tiered: Boolean(bootSummaryRef.current?.isTieredLocalCache),
  }));
  const [storageHealth, setStorageHealth] = useState<StorageHealthInfo | null>(
    null,
  );
  const [backupMeta, setBackupMeta] = useState<BackupTrackingMeta>(() =>
    loadBackupTrackingMeta(),
  );
  const [isQuickBackingUp, setIsQuickBackingUp] = useState(false);

  const [banner, setBanner] = useState<BannerMessage | null>(null);
  const { isConfirmed, triggerConfirm } = useActionConfirmFeedback(1150);

  useEffect(() => {
    return installGlobalTouchFeedback();
  }, []);

  useEffect(() => {
    setHapticFeedbackEnabled(state.config.hapticFeedbackEnabled !== false);
  }, [state.config.hapticFeedbackEnabled]);
  const [imageSaveFallback, setImageSaveFallback] =
    useState<ImageSaveFallbackPayload | null>(null);
  const [hasOpenedStory, setHasOpenedStory] = useState<boolean>(
    () =>
      (bootSummaryRef.current?.turnCount || 0) > 0 ||
      bootSummaryRef.current?.lastActiveView === 'chat',
  );
  const [pendingImages, setPendingImages] = useState<PendingImage[]>([]);
  const pendingImagesRef = useRef<PendingImage[]>(pendingImages);
  pendingImagesRef.current = pendingImages;
  const [isPreparingChatImages, setIsPreparingChatImages] = useState(false);
  const [imageCaption, setImageCaption] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [genPhase, setGenPhase] = useState<'idle' | 'connecting' | 'receiving'>(
    'idle',
  );
  const [genStatus, setGenStatus] = useState<{ text: string; isErr: boolean }>(
    INITIAL_GEN_STATUS,
  );
  const [streamingState, setStreamingState] = useState<{
    turnIndex: number;
    turnId: string;
    text: string;
  } | null>(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [generatingImageTurnIdx, setGeneratingImageTurnIdx] = useState<
    number | null
  >(null);
  const [generatingImageTurnId, setGeneratingImageTurnId] = useState<
    string | null
  >(null);
  const [generatingImageProgress, setGeneratingImageProgress] =
    useState<StoryImageGenerationProgress | null>(null);
  const [generatingPortraitIds, setGeneratingPortraitIds] = useState<string[]>(
    [],
  );
  const [portraitErrors, setPortraitErrors] = useState<Record<string, string>>(
    {},
  );
  const [portraitProgress, setPortraitProgress] = useState<
    Record<string, PortraitGenProgress>
  >({});
  const [enrichingAppearanceIds, setEnrichingAppearanceIds] = useState<
    string[]
  >([]);
  const [analyzingIdentityIds, setAnalyzingIdentityIds] = useState<string[]>(
    [],
  );
  const [verifyingReferenceIds, setVerifyingReferenceIds] = useState<string[]>(
    [],
  );
  const [verifyingStoryBeatKey, setVerifyingStoryBeatKey] = useState<
    string | null
  >(null);
  const [isEnrichingAppearances, setIsEnrichingAppearances] = useState(false);
  const [enrichingNpcIds, setEnrichingNpcIds] = useState<string[]>([]);
  const [isEnrichingAllNpcs, setIsEnrichingAllNpcs] = useState(false);
  const [bgPortraitStatus, setBgPortraitStatus] =
    useState<BgPortraitStatus | null>(null);
  const [isSyncingMemory, setIsSyncingMemory] = useState(false);
  const [isSyncingStates, setIsSyncingStates] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [memoryBackfillProgress, setMemoryBackfillProgress] =
    useState<MemoryBackfillProgress | null>(null);
  const memoryBackfillAbortRef = useRef<AbortController | null>(null);
  const [isGeneratingSuggestions, setIsGeneratingSuggestions] = useState(false);
  const [proxyLogs, setProxyLogs] = useState<string[]>(INITIAL_PROXY_LOGS);
  const [switchMcModalOpen, setSwitchMcModalOpen] = useState(false);
  const [wallpaperModalOpen, setWallpaperModalOpen] = useState(false);
  const [useStoryOriginalBg, setUseStoryOriginalBg] = useState<boolean>(
    readInitialStoryOriginalBg,
  );
  const handleToggleStoryOriginalBg = useCallback(() => {
    setUseStoryOriginalBg((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(STORY_ORIGINAL_BG_STORAGE_KEY, next ? '1' : '0');
      } catch {
        // Ignore localStorage quota / access errors
      }
      return next;
    });
  }, []);
  const [wallpaperSettings, setWallpaperSettings] =
    useState<LobbyWallpaperSettings>(() => loadLobbyWallpaperSettings());
  const wallpaperSettingsRef = useRef<LobbyWallpaperSettings>(wallpaperSettings);
  useEffect(() => {
    wallpaperSettingsRef.current = wallpaperSettings;
  }, [wallpaperSettings]);

  const [uploadingWallpaperSlot, setUploadingWallpaperSlot] =
    useState<LobbyWallpaperSlotId | null>(null);
  const [wallpaperUploadError, setWallpaperUploadError] = useState<string | null>(
    null,
  );
  const [bgImageFailed, setBgImageFailed] = useState(false);

  // Hydrate wallpaper settings + custom uploaded images from IndexedDB on mount
  useEffect(() => {
    let cancelled = false;
    void hydrateLobbyWallpaperSettingsFromIdb().then((hydrated) => {
      if (cancelled || !hydrated) return;
      wallpaperSettingsRef.current = hydrated;
      setWallpaperSettings(hydrated);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState>(
    INITIAL_CONFIRM_DIALOG_STATE,
  );

  const activeStoryCompanionIdRef = useRef<string | null>(
    state.activeStoryCompanionId ?? null,
  );
  const turnPreClockRef = useRef<Map<number, StoryClockState>>(new Map());
  const abortControllerRef = useRef<AbortController | null>(null);
  const streamSessionRef = useRef<number>(0);
  const imageAbortControllerRef = useRef<AbortController | null>(null);
  const suggestionAbortRef = useRef<AbortController | null>(null);
  const bgPortraitAbortRef = useRef<AbortController | null>(null);
  const singlePortraitAbortMapRef = useRef<Map<string, AbortController>>(
    new Map(),
  );
  const inFlightPortraitIdsRef = useRef<Set<string>>(new Set());
  const bgPortraitBatchIdsRef = useRef<Set<string>>(new Set());
  const bgPortraitClearTimerRef = useRef<number | null>(null);
  const streamRafRef = useRef<number | null>(null);
  const streamTargetRef = useRef<{
    turnIndex: number;
    turnId: string;
    text: string;
  } | null>(null);
  const streamAbortedRef = useRef<boolean>(false);
  const persistTimerRef = useRef<number | null>(null);
  const persistDirtyRef = useRef<boolean>(false);
  const lastPersistedFieldsRef = useRef<unknown[] | null>(null);
  const userMutatedBeforeRestoreRef = useRef<boolean>(false);
  const userNavigatedPageRef = useRef<boolean>(false);
  const idbHydrationSettledRef = useRef<boolean>(false);
  const [idbHydrationSettled, setIdbHydrationSettled] = useState<boolean>(false);
  const lastQuotaWarnRef = useRef<boolean>(false);
  const saveFileInputRef = useRef<HTMLInputElement>(null);
  const chatImageInputRef = useRef<HTMLInputElement>(null);
  const characterCardInputRef = useRef<HTMLInputElement>(null);
  const [importCardModalOpen, setImportCardModalOpen] = useState(false);
  const [pendingCharacterCard, setPendingCharacterCard] =
    useState<ParsedSillyTavernCharacterCard | null>(null);

  const persistIdleRef = useRef<number | null>(null);
  const persistIdleUsesRicRef = useRef<boolean>(false);

  const cancelScheduledPersist = useCallback(() => {
    if (persistTimerRef.current !== null) {
      window.clearTimeout(persistTimerRef.current);
      persistTimerRef.current = null;
    }
    if (persistIdleRef.current !== null) {
      if (persistIdleUsesRicRef.current) {
        const cancelIdle = (
          window as Window & { cancelIdleCallback?: (id: number) => void }
        ).cancelIdleCallback;
        if (typeof cancelIdle === 'function') {
          cancelIdle(persistIdleRef.current);
        }
      } else {
        window.clearTimeout(persistIdleRef.current);
      }
      persistIdleRef.current = null;
      persistIdleUsesRicRef.current = false;
    }
  }, []);

  const hasRealPersistDiff = useCallback((target: ArkState): boolean => {
    const prevFields = lastPersistedFieldsRef.current;
    if (prevFields === null) return true;
    const nextFields = extractPersistWatchFields(target);
    if (prevFields.length !== nextFields.length) return true;
    for (let i = 0; i < nextFields.length; i += 1) {
      if (!Object.is(prevFields[i], nextFields[i])) return true;
    }
    return false;
  }, []);

  const commitPersistSnapshot = useCallback(
    (overrideState?: ArkState, reason = 'auto', immediate = false) => {
      cancelScheduledPersist();
      const isForcedPersistReason =
        isCleanResetAutoSaveReason(reason) ||
        reason.startsWith('auto_restore') ||
        reason === 'load_slot' ||
        reason === 'import_save';
      if (
        (!localHydrationDoneRef.current ||
          (!idbHydrationSettledRef.current &&
            Boolean(initialLoadRef.current?.isTieredLocalCache))) &&
        !isForcedPersistReason
      ) {
        persistDirtyRef.current = true;
        return;
      }
      const target = overrideState || stateRef.current;
      // Idle = 0% CPU: skip full JSON serialization & IndexedDB commit if persisted state has not actually changed
      if (!isForcedPersistReason && !hasRealPersistDiff(target)) {
        persistDirtyRef.current = false;
        return;
      }
      const lsResult = persistState(target, { reason, skipIdb: true });
      persistDirtyRef.current = false;
      lastPersistedFieldsRef.current = extractPersistWatchFields(target);

      if (lsResult.quotaFallback && !lastQuotaWarnRef.current) {
        lastQuotaWarnRef.current = true;
        void detectStorageHealth({
          hadLocalStorageData: lsResult.localStorageOk,
          hadIdbAutoSave: true,
          quotaWarning: true,
          tieredActive: Boolean(lsResult.tieredCache),
        }).then((health) => setStorageHealth(health));
      }

      setAutoSaveStatus((prev) => ({
        lastSavedAt: lsResult.savedAt,
        lastReason: reason,
        backend: lsResult.localStorageOk
          ? prev.backend === 'idb+ls' || prev.backend === 'idb'
            ? 'idb+ls'
            : 'ls'
          : prev.backend === 'idb+ls' || prev.backend === 'idb'
            ? 'idb'
            : 'none',
        turnCount: target.turns.length,
        worldName: target.world?.name || '',
        tiered: Boolean(lsResult.tieredCache || prev.tiered),
      }));

      void saveAutoSaveToIndexedDb(
        target,
        reason,
        lsResult.savedAt,
        immediate ? { immediate: true } : { immediate: false, debounceMs: 0 },
      ).then((idbResult) => {
        if (idbResult.quotaError) {
          lastQuotaWarnRef.current = true;
          setBanner({
            text: 'Bộ nhớ trình duyệt gần đầy — dữ liệu đang chơi vẫn giữ an toàn. Hãy bấm "Tối ưu nhanh" hoặc tải Backup (.json) về máy.',
            type: 'err',
          });
          void detectStorageHealth({
            hadLocalStorageData: lsResult.localStorageOk,
            hadIdbAutoSave: idbResult.ok,
            quotaWarning: true,
            tieredActive: Boolean(idbResult.tiered || lsResult.tieredCache),
          }).then((health) => setStorageHealth(health));
        } else if (idbResult.quotaRecovered) {
          setBanner({
            text: 'Bộ nhớ trình duyệt vừa chạm ngưỡng — hệ thống đã tự dọn ảnh rác và lưu phiên an toàn.',
            type: 'info',
          });
        }

        setAutoSaveStatus((prev) => {
          if (prev.lastSavedAt && prev.lastSavedAt > idbResult.savedAt) {
            return prev;
          }
          const nextBackend =
            idbResult.ok && lsResult.localStorageOk
              ? 'idb+ls'
              : idbResult.ok
                ? 'idb'
                : lsResult.localStorageOk
                  ? 'ls'
                  : 'none';
          return {
            lastSavedAt: idbResult.savedAt,
            lastReason: reason,
            backend: nextBackend,
            turnCount: target.turns.length,
            worldName: target.world?.name || '',
            tiered: Boolean(idbResult.tiered || lsResult.tieredCache),
          };
        });
      });
    },
    [cancelScheduledPersist, hasRealPersistDiff],
  );

  const isGeneratingRef = useRef<boolean>(isGenerating);
  isGeneratingRef.current = isGenerating;

  // Debounce persistence by at least 2500ms and execute inside requestIdleCallback
  // (fallback setTimeout(..., 100)) so mobile scrolling/taps/streaming never stutter.
  const scheduleDeferredPersist = useCallback(
    (reason = 'auto', delayMs = IDB_PERSIST_DEBOUNCE_MS) => {
      persistDirtyRef.current = true;
      cancelScheduledPersist();
      if (isGeneratingRef.current && reason === 'auto') {
        return;
      }
      const effectiveDelay = Math.max(IDB_PERSIST_DEBOUNCE_MS, delayMs);
      persistTimerRef.current = window.setTimeout(() => {
        persistTimerRef.current = null;
        if (isGeneratingRef.current && reason === 'auto') {
          persistDirtyRef.current = true;
          return;
        }
        const runIdleCommit = () => {
          persistIdleRef.current = null;
          persistIdleUsesRicRef.current = false;
          if (isGeneratingRef.current && reason === 'auto') {
            persistDirtyRef.current = true;
            return;
          }
          commitPersistSnapshot(stateRef.current, reason, false);
        };
        const ric = (
          window as Window & {
            requestIdleCallback?: (
              cb: () => void,
              opts?: { timeout: number },
            ) => number;
          }
        ).requestIdleCallback;
        if (typeof ric === 'function') {
          persistIdleUsesRicRef.current = true;
          persistIdleRef.current = ric(runIdleCommit, { timeout: 3000 });
        } else {
          persistIdleUsesRicRef.current = false;
          persistIdleRef.current = window.setTimeout(runIdleCommit, 100);
        }
      }, effectiveDelay);
    },
    [cancelScheduledPersist, commitPersistSnapshot],
  );

  // Interactive save triggers use >= 2500ms debounce + idle scheduling;
  // only fatal browser unload/hide/clean-reset events flush synchronously.
  const flushPersistNow = useCallback(
    (overrideState?: ArkState, reason = 'auto') => {
      if (IMMEDIATE_PERSIST_REASONS.has(reason)) {
        commitPersistSnapshot(overrideState || stateRef.current, reason, true);
        return;
      }
      if (overrideState) {
        stateRef.current = overrideState;
      }
      scheduleDeferredPersist(reason, IDB_PERSIST_DEBOUNCE_MS);
    },
    [commitPersistSnapshot, scheduleDeferredPersist],
  );

  // When streaming finishes, wait >= 2500ms before persisting smoothly on idle
  useEffect(() => {
    if (!isGenerating && persistDirtyRef.current && persistTimerRef.current === null) {
      scheduleDeferredPersist('auto', IDB_PERSIST_DEBOUNCE_MS);
    }
  }, [isGenerating, scheduleDeferredPersist]);

  // Mobile-friendly debounced persistence (>= 2500ms + idle): skip serialization on pure view switches
  // AND skip completely while a stream is actively receiving tokens.
  useEffect(() => {
    const nextFields = extractPersistWatchFields(state);
    const prevFields = lastPersistedFieldsRef.current;
    if (!localHydrationDoneRef.current) {
      // Keep baseline synced while async boot hydration completes so empty shell never overwrites real saves
      lastPersistedFieldsRef.current = nextFields;
      return;
    }
    if (prevFields === null) {
      // Seed baseline on initial mount so the very first subsequent mutation is detected accurately
      lastPersistedFieldsRef.current = nextFields;
      return;
    }
    if (
      prevFields.length === nextFields.length &&
      prevFields.every((val, idx) => Object.is(val, nextFields[idx]))
    ) {
      return;
    }

    userMutatedBeforeRestoreRef.current = true;
    if (isGeneratingRef.current) {
      // Never write to IndexedDB/localStorage during active streaming — mark dirty and wait until stream ends
      persistDirtyRef.current = true;
      cancelScheduledPersist();
      return;
    }
    scheduleDeferredPersist('auto', IDB_PERSIST_DEBOUNCE_MS);
  }, [state, cancelScheduledPersist, scheduleDeferredPersist]);

  // Force-flush latest state to IndexedDB + localStorage ONLY when browser truly hides/unloads/freezes tab
  // AND the state has actually changed (never serialize unchanged idle state).
  useEffect(() => {
    const forceLifecycleFlush = (trigger: string, onlyIfDirty = false) => {
      if (isGeneratingRef.current && trigger === 'visibility_hidden') {
        persistDirtyRef.current = true;
        return;
      }
      const cur = stateRef.current;
      const isDirty =
        persistDirtyRef.current ||
        persistTimerRef.current !== null ||
        persistIdleRef.current !== null;
      const changed = hasRealPersistDiff(cur);
      if (onlyIfDirty && !isDirty && !changed) return;
      if (!isDirty && !changed) return;
      commitPersistSnapshot(cur, trigger, true);
    };
    const handlePageHide = () => forceLifecycleFlush('pagehide');
    const handleBeforeUnload = () => forceLifecycleFlush('beforeunload');
    const handleFreeze = () => forceLifecycleFlush('freeze');
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        forceLifecycleFlush('visibility_hidden', true);
        if (!persistDirtyRef.current) {
          cancelScheduledPersist();
          cancelPendingBackgroundStorageTimers();
        }
      }
    };
    window.addEventListener('pagehide', handlePageHide);
    window.addEventListener('beforeunload', handleBeforeUnload);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('freeze', handleFreeze);
    return () => {
      window.removeEventListener('pagehide', handlePageHide);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('freeze', handleFreeze);
      cancelScheduledPersist();
    };
  }, [cancelScheduledPersist, commitPersistSnapshot, hasRealPersistDiff]);

  // Background tab hibernation only: 0 active timers and 0 global input/resize listeners while idle or typing.
  useEffect(() => {
    const root = document.documentElement;
    const syncVisibilityState = () => {
      if (document.visibilityState === 'hidden') {
        root.dataset.arkIdle = '1';
        if (!persistDirtyRef.current) {
          cancelScheduledPersist();
          cancelPendingBackgroundStorageTimers();
        }
      } else if (root.dataset.arkIdle) {
        delete root.dataset.arkIdle;
      }
    };
    if (document.visibilityState === 'hidden') {
      syncVisibilityState();
    }
    document.addEventListener('visibilitychange', syncVisibilityState);
    return () => {
      document.removeEventListener('visibilitychange', syncVisibilityState);
      if (root.dataset.arkIdle) {
        delete root.dataset.arkIdle;
      }
    };
  }, [cancelScheduledPersist]);

  // Hydrate any user-assigned Style (01–15) & Camera Angle (01–08) sample images
  // mirrored in IndexedDB (protects user uploads from localStorage quota limits)
  // without EVER overwriting newer user samples already in ARK_LITE_AI_STUDIO_V1.
  useEffect(() => {
    let cancelled = false;
    void loadUserSamplesFromVault().then((vaultSamples) => {
      if (cancelled) return;
      const curSamples = extractPersistableSampleImages(
        stateRef.current.storyImage?.sampleImages,
      );
      if (vaultSamples && Object.keys(vaultSamples).length > 0) {
        const merged = mergeUserSampleImages(curSamples, vaultSamples);
        const curKeys = Object.keys(curSamples);
        const mergedKeys = Object.keys(merged);
        const changed =
          mergedKeys.length !== curKeys.length ||
          mergedKeys.some((k) => merged[k] !== curSamples[k]);
        if (changed) {
          setState((prev) => ({
            ...prev,
            storyImage: {
              ...prev.storyImage,
              sampleImages: merged,
            },
          }));
          scheduleDeferredPersist('vault_samples_sync', IDB_PERSIST_DEBOUNCE_MS);
        }
        // Keep IndexedDB synced with any newer entries from localStorage
        if (Object.keys(curSamples).length > 0) {
          void saveUserSamplesToVault(merged).catch(() => {});
        }
      } else if (Object.keys(curSamples).length > 0) {
        // Seed IndexedDB mirror from existing ARK_LITE_AI_STUDIO_V1 user samples
        void saveUserSamplesToVault(curSamples).catch(() => {});
      }
    }).catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [scheduleDeferredPersist]);

  // Strict Active-Page Media Memory Manager (radius = 0):
  // Only decode/retain images for the exact active page; revoke & offload all non-current page base64 images
  // to IndexedDB Blobs and never prefetch adjacent pages in the background.
  const lastLazyUnloadSigRef = useRef<string>('');

  const prepareRestoredStateForInstantRender = useCallback(
    async (target: ArkState): Promise<ArkState> => {
      const isChat = target.activeView === 'chat';
      const isLobby = target.activeView === 'lobby';
      const activePage = isChat
        ? clampPageIndex(target.currentPage, target.turns.length)
        : -1;
      evictDistantMediaUrls(activePage, 0, { keepLobbyBg: isLobby });

      let nextState = target;
      if (target.turns.length > 0) {
        try {
          const offloaded = await offloadDistantTurnImagesToVault(
            target.turns,
            activePage,
            0,
          );
          if (offloaded.changed) {
            const activeStoryKey = resolveActiveStoryCompanionKey(target);
            nextState = {
              ...target,
              turns: offloaded.turns,
              companionStories: activeStoryKey
                ? { ...target.companionStories, [activeStoryKey]: offloaded.turns }
                : target.companionStories,
            };
          }
        } catch {
          // Keep turns untouched if IndexedDB media vault is unavailable
        }
      }

      // Satisfy lazy-unload signature so the 320ms post-mount effect does not re-run & re-render right after restore
      lastLazyUnloadSigRef.current = `${nextState.activeSlotId || 'main'}|${nextState.activeView}|${nextState.currentPage}|${nextState.turns.length}`;

      if (isChat && nextState.turns.length > 0 && activePage >= 0) {
        const activeTurn = nextState.turns[activePage];
        if (activeTurn) {
          void import('./components/ChatMessage')
            .then((mod) => mod.prewarmRestoredTurnParseCache(activeTurn))
            .catch(() => {});
        }
      }

      return nextState;
    },
    [],
  );

  useEffect(() => {
    if (isGenerating || isGeneratingRef.current) {
      return;
    }
    const unloadSig = `${state.activeSlotId || 'main'}|${state.activeView}|${state.currentPage}|${state.turns.length}`;
    if (lastLazyUnloadSigRef.current === unloadSig) {
      return;
    }
    lastLazyUnloadSigRef.current = unloadSig;

    const isLobbyActive = state.activeView === 'lobby';
    const activeMediaPage = state.activeView === 'chat' ? state.currentPage : -1;
    evictDistantMediaUrls(activeMediaPage, 0, {
      keepLobbyBg: isLobbyActive,
    });

    const hasInlineLobbyBgToOffload =
      !isLobbyActive &&
      Boolean(stateRef.current.lobbyBgDataUrl?.startsWith('data:image/'));
    if (state.turns.length === 0 && !hasInlineLobbyBgToOffload) {
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (cancelled || isGeneratingRef.current) return;
      // 1. Offload all non-current turn illustrations / attachments (radius = 0) into IndexedDB Blobs
      void offloadDistantTurnImagesToVault(
        stateRef.current.turns,
        stateRef.current.activeView === 'chat' ? stateRef.current.currentPage : -1,
        0,
      )
        .then(({ changed, turns: compactedTurns }) => {
          if (cancelled || !changed || isGeneratingRef.current) return;
          setState((cur) => {
            if (cur.turns.length !== compactedTurns.length) return cur;
            // Merge only still-matching turns by id so streaming/edited current turns and currentPage are NEVER overwritten
            let anyTurnChanged = false;
            const mergedTurns = cur.turns.map((t, idx) => {
              const compacted = compactedTurns[idx];
              if (!compacted || compacted.id !== t.id) return t;
              if (cur.activeView === 'chat' && idx === cur.currentPage) {
                return t;
              }
              if (
                compacted.storyImageData === t.storyImageData &&
                compacted.storyImages === t.storyImages &&
                compacted.imageData === t.imageData &&
                compacted.imageList === t.imageList
              ) {
                return t;
              }
              anyTurnChanged = true;
              return {
                ...t,
                storyImageData: compacted.storyImageData,
                ...(compacted.storyImages
                  ? { storyImages: compacted.storyImages }
                  : {}),
                imageData: compacted.imageData,
                ...(compacted.imageList ? { imageList: compacted.imageList } : {}),
              };
            });
            if (!anyTurnChanged) return cur;
            const activeStoryKey = resolveActiveStoryCompanionKey(cur);
            return {
              ...cur,
              turns: mergedTurns,
              companionStories: activeStoryKey
                ? { ...cur.companionStories, [activeStoryKey]: mergedTurns }
                : cur.companionStories,
            };
          });
        })
        .catch(() => {});

      // 2. Offload inline lobby custom background into IndexedDB when outside Lobby so its Object URL can be unloaded
      const curLobbyBg = stateRef.current.lobbyBgDataUrl;
      if (!isLobbyActive && curLobbyBg && curLobbyBg.startsWith('data:image/')) {
        const bgKey = `lobby_bg:${Date.now()}`;
        void storeDataUrlInMediaVault(bgKey, curLobbyBg)
          .then((ref) => {
            if (cancelled || !ref || isGeneratingRef.current) return;
            revokeMediaKey('inline:lobby_bg:active');
            revokeMediaKey(bgKey);
            setState((prev) =>
              prev.lobbyBgDataUrl === curLobbyBg
                ? { ...prev, lobbyBgDataUrl: ref }
                : prev,
            );
          })
          .catch(() => {});
      }
    }, 320);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [isGenerating, state.activeSlotId, state.currentPage, state.turns.length, state.activeView]);

  // Release all managed Object URLs on page unload
  useEffect(() => {
    const onUnload = () => revokeAllMediaUrls();
    window.addEventListener('beforeunload', onUnload);
    return () => {
      window.removeEventListener('beforeunload', onUnload);
      revokeAllMediaUrls();
    };
  }, []);

  const showBanner = useCallback((text: string, type: 'info' | 'err' = 'info') => {
    setBanner(text ? { text, type } : null);
  }, []);

  // Check APP_VERSION on mount: automatically clean stale browser caches after updates without touching saves
  useEffect(() => {
    let cancelled = false;
    void checkAppVersionAndCleanStaleCaches().then((res) => {
      if (!cancelled && res.updated && !res.reloading) {
        showBanner(
          'Đã cập nhật phiên bản mới và làm sạch bộ nhớ đệm cũ (giữ nguyên toàn bộ save của bạn).',
        );
      }
    });
    return () => {
      cancelled = true;
    };
  }, [showBanner]);

  // Register live Ark Lite context provider, SillyTavern/TavernHelper polyfills,
  // draggable floating widget observer, then restore Tavern Helper Scripts from IndexedDB
  // before safely auto-running enabled scripts.
  useEffect(() => {
    let cancelled = false;
    let runTimer: number | null = null;

    registerArkTavernContextProvider(() => {
      const cur = stateRef.current;
      return {
        turns: cur.turns || [],
        playerName: cur.player?.name || 'User',
        charName: cur.world?.name || 'Character',
        personaDescription: cur.world?.setting || '',
        onNotify: showBanner,
      };
    });
    ensureSillyTavernMainWindowPolyfills();
    installFloatingScriptWidgetsDraggableObserver();

    void (async () => {
      // Phase 1: Restore saved scripts list & floating widget positions from IndexedDB only
      const restored = await hydrateTavernHelperStorage();
      if (cancelled) return;
      if (!restored.ok && restored.error) {
        showBanner(restored.error, 'err');
      }

      // Phase 2: Auto-run each enabled script independently inside try/catch
      const enabledScripts = restored.scripts.filter((s) => s.enabled);
      if (enabledScripts.length === 0) return;

      runTimer = window.setTimeout(() => {
        if (cancelled) return;
        try {
          const runResult = runEnabledTavernHelperScripts(restored.scripts);
          if (runResult.failed.length > 0) {
            const failedNames = runResult.failed
              .map((f) => `${f.name} (${f.error})`)
              .join('; ');
            showBanner(
              `Một số Tavern Helper Script gặp lỗi khi tự chạy lại (danh sách script đã lưu vẫn được giữ nguyên): ${failedNames}`,
              'err',
            );
          }
        } catch (err) {
          const errMsg = err instanceof Error ? err.message : String(err);
          console.warn('[TavernHelper Startup Auto-Run]', err);
          showBanner(
            `Lỗi khi tự chạy Tavern Helper Scripts sau khi tải lại trang (danh sách script đã lưu vẫn được giữ nguyên): ${errMsg}`,
            'err',
          );
        }
      }, 60);
    })();

    return () => {
      cancelled = true;
      if (runTimer !== null) {
        window.clearTimeout(runTimer);
      }
      registerArkTavernContextProvider(null);
    };
  }, [showBanner]);

  const syncingCardVarsFromStateRef = useRef(false);
  const syncCardSessionStores = useCallback(
    (world?: WorldInfo | null, cardVars?: Record<string, unknown> | null) => {
      setActiveCardRegexRules(world?.characterCard?.regexRules || []);
      syncingCardVarsFromStateRef.current = true;
      try {
        writeStoredTavernHelperVars(
          cardVars && typeof cardVars === 'object' && !Array.isArray(cardVars)
            ? cardVars
            : {},
        );
      } finally {
        syncingCardVarsFromStateRef.current = false;
      }
    },
    [],
  );

  // Keep active Card Regex rules scoped to the active world/slot
  useEffect(() => {
    setActiveCardRegexRules(state.world?.characterCard?.regexRules || []);
  }, [state.world?.characterCard?.regexRules]);

  // 2-way sync: interactive Card iframe variable mutations stay persisted per-slot in state.cardVars
  useEffect(() => {
    return subscribeTavernHelperVars(() => {
      if (syncingCardVarsFromStateRef.current) return;
      const liveVars = readStoredTavernHelperVars();
      try {
        if (
          JSON.stringify(stateRef.current.cardVars || {}) ===
          JSON.stringify(liveVars || {})
        ) {
          return;
        }
      } catch {
        // Proceed with sync if comparison cannot be serialized
      }
      setState((prev) => {
        const nextCardVars = deepCloneSafe(liveVars);
        const nextSlots = prev.activeSlotId
          ? (prev.slots || []).map((slot) =>
              slot.id === prev.activeSlotId
                ? { ...slot, cardVars: nextCardVars }
                : slot,
            )
          : prev.slots;
        const nextState: ArkState = {
          ...prev,
          cardVars: nextCardVars,
          slots: nextSlots,
        };
        stateRef.current = nextState;
        return nextState;
      });
    });
  }, []);

  const ensureActiveSessionSanitized = useCallback((target: ArkState) => {
    if (!target.turns?.length) {
      return { state: target, changed: false };
    }
    const sig = computeActiveSessionSig(target);
    if (sanitizedActiveSessionSigRef.current === sig) {
      return { state: target, changed: false };
    }
    const cleaned = sanitizeArkStateMvuInventories(target, { activeOnly: true });
    sanitizedActiveSessionSigRef.current = computeActiveSessionSig(cleaned.state);
    return cleaned;
  }, []);

  // Startup Auto-Restore: paint UI shell first, then hydrate localStorage & IndexedDB asynchronously
  // without scanning inactive save slots (only sanitize the active session when entering 'chat').
  const bootHydrationStartedRef = useRef(false);
  useEffect(() => {
    if (bootHydrationStartedRef.current) return;
    bootHydrationStartedRef.current = true;
    let cancelled = false;
    void (async () => {
      try {
        // Yield one macrotask so the Lobby UI shell paints immediately on mobile without scheduling rAF
        await new Promise<void>((resolve) => {
          window.setTimeout(resolve, 0);
        });
        if (cancelled) return;

        // Step 1: Hydrate localStorage asynchronously with lazy slot parsing (skip inactive slots)
        if (!localHydrationDoneRef.current) {
          const loaded = loadPersistedStateWithMeta({ lazySlots: true });
          const autoStyledInit = applyAutoGenreProseStyleToPreset(
            loaded.state.tawaPreset,
            extractWorldStyleContextFromArkState(loaded.state),
          );
          let initFinalState = autoStyledInit.changed
            ? { ...loaded.state, tawaPreset: autoStyledInit.preset }
            : loaded.state;
          // Only sanitize active session MVU if directly restoring into 'chat'; on 'lobby' wait until "Tiếp tục"
          if (
            initFinalState.activeView === 'chat' &&
            initFinalState.turns.length > 0
          ) {
            const sanitizedActive = ensureActiveSessionSanitized(initFinalState);
            if (sanitizedActive.changed) {
              initialMvuSanitizedRef.current = true;
              initFinalState = sanitizedActive.state;
            }
          }
          if (autoStyledInit.changed) {
            initialMvuSanitizedRef.current = true;
          }
          initialLoadRef.current = {
            ...loaded,
            state: initFinalState,
          };
          localHydrationDoneRef.current = true;

          if (!userMutatedBeforeRestoreRef.current && loaded.hadRawData) {
            const preparedLocalState =
              initFinalState.activeView === 'chat' && initFinalState.turns.length > 0
                ? await prepareRestoredStateForInstantRender(initFinalState)
                : initFinalState;
            if (cancelled) return;
            initialLoadRef.current = {
              ...loaded,
              state: preparedLocalState,
            };
            activeStoryCompanionIdRef.current =
              preparedLocalState.activeStoryCompanionId ?? null;
            setActiveCardRegexRules(
              preparedLocalState.world?.characterCard?.regexRules || [],
            );
            if (
              isCleanResetAutoSaveReason(loaded.reason) ||
              Object.keys(preparedLocalState.cardVars || {}).length > 0 ||
              !preparedLocalState.world?.characterCard
            ) {
              syncCardSessionStores(
                preparedLocalState.world,
                preparedLocalState.cardVars,
              );
            }
            stateRef.current = preparedLocalState;
            lastPersistedFieldsRef.current =
              extractPersistWatchFields(preparedLocalState);
            setState(preparedLocalState);
            if (
              preparedLocalState.turns.length > 0 ||
              preparedLocalState.activeView === 'chat'
            ) {
              setHasOpenedStory(true);
            }
            setAutoSaveStatus({
              lastSavedAt: loaded.savedAt,
              lastReason: loaded.reason || 'init',
              backend: 'ls',
              turnCount: preparedLocalState.turns.length,
              worldName: preparedLocalState.world?.name || '',
              tiered: Boolean(loaded.isTieredLocalCache),
            });
          }
        }

        await requestPersistentStorage();

        const [idbRecord, idbBackupMeta] = await Promise.all([
          loadAutoSaveFromIndexedDb({ lazySlots: true }),
          loadBackupTrackingMetaFromIndexedDb(),
        ]);
        if (cancelled) return;

        if (idbBackupMeta) {
          setBackupMeta((prev) =>
            (idbBackupMeta.lastBackupAt || 0) > (prev.lastBackupAt || 0)
              ? idbBackupMeta
              : prev,
          );
        }

        const initMeta = initialLoadRef.current;
        const localState = stateRef.current;
        const localSavedAt = initMeta?.savedAt || 0;
        const localReason = initMeta?.reason || '';
        const localIsCleanReset = isCleanResetAutoSaveReason(localReason);
        const idbIsCleanReset = isCleanResetAutoSaveReason(idbRecord?.reason);
        const localTurns = localState.turns.length;
        const localSlots = localState.slots.length;
        const localHasData =
          localTurns > 0 ||
          localSlots > 0 ||
          Object.keys(localState.companionStories || {}).length > 0;
        const localHasRichPhone = hasSubstantialShowbizPhoneData(
          localState.showbizPhone,
        );
        const idbHasRichPhone = hasSubstantialShowbizPhoneData(
          idbRecord?.state?.showbizPhone,
        );

        let effectiveState = localState;
        let restoredMessage = '';

        // Nếu localStorage vừa được Reset sạch / Xóa save gần hơn hoặc bằng IDB, tuyệt đối KHÔNG hồi sinh dữ liệu cũ từ IDB!
        const suppressIdbResurrection =
          localIsCleanReset &&
          (!idbRecord || localSavedAt >= (idbRecord.savedAt || 0));

        if (suppressIdbResurrection && idbRecord && !idbIsCleanReset) {
          void clearAndWriteCleanAutoSave(localState, localReason || 'reset_clean');
        }

        const localIsSlimTieredCache = Boolean(initMeta?.isTieredLocalCache);
        const idbHasMoreColdOrSlotData =
          Boolean(idbRecord) &&
          !suppressIdbResurrection &&
          !idbIsCleanReset &&
          (idbRecord!.turnCount > localTurns ||
            idbRecord!.slotCount > localSlots ||
            (localIsSlimTieredCache && idbRecord!.turnCount >= localTurns));

        if (
          idbRecord &&
          !suppressIdbResurrection &&
          (!userMutatedBeforeRestoreRef.current || idbHasMoreColdOrSlotData)
        ) {
          const idbHasData =
            idbRecord.turnCount > 0 ||
            idbRecord.slotCount > 0 ||
            Object.keys(idbRecord.state.companionStories || {}).length > 0 ||
            idbHasRichPhone ||
            idbRecord.state.activeView !== 'lobby';
          const idbIsNewerCleanReset =
            idbIsCleanReset && idbRecord.savedAt >= localSavedAt;
          const shouldRestoreFromIdb =
            idbIsNewerCleanReset ||
            localIsSlimTieredCache ||
            (!localHasData && idbHasData) ||
            (!localHasRichPhone && idbHasRichPhone && !localIsCleanReset) ||
            (idbHasData &&
              !idbIsCleanReset &&
              (idbRecord.savedAt > localSavedAt ||
                idbRecord.turnCount > localTurns ||
                idbRecord.slotCount > localSlots));

          if (shouldRestoreFromIdb) {
            const restoredActiveView: ViewName =
              idbRecord.state.turns.length > 0 &&
              (idbRecord.state.activeView === 'chat' ||
                idbRecord.restoredChatView ||
                (!localHasData && idbRecord.state.activeView === 'lobby'))
                ? 'chat'
                : idbRecord.state.activeView;
            const rawRestoredPhone =
              idbIsCleanReset || localIsCleanReset
                ? idbRecord.state.showbizPhone || createDefaultShowbizPhoneState()
                : mergeShowbizPhoneSafely(
                    idbRecord.state.showbizPhone,
                    localState.showbizPhone,
                  );
            const sanitizedRestoredPhone = sanitizePhoneVenturesForLoadedSave(
              rawRestoredPhone,
              getStoryClockDayKey(idbRecord.state.memory?.storyClock),
            );
            const mergedCompPhones =
              idbIsCleanReset || localIsCleanReset
                ? { ...(idbRecord.state.companionPhones || {}) }
                : {
                    ...(localState.companionPhones || {}),
                    ...(idbRecord.state.companionPhones || {}),
                  };
            const liveBeforeRestore = stateRef.current;
            let resolvedRestoredPage = clampPageIndex(
              idbRecord.state.currentPage,
              idbRecord.state.turns.length,
            );
            if (userNavigatedPageRef.current && idbRecord.state.turns.length > 0) {
              const liveSelectedTurn =
                liveBeforeRestore.turns[
                  clampPageIndex(
                    liveBeforeRestore.currentPage,
                    liveBeforeRestore.turns.length,
                  )
                ];
              const matchedIdx = liveSelectedTurn?.id
                ? idbRecord.state.turns.findIndex(
                    (t) => t.id === liveSelectedTurn.id,
                  )
                : -1;
              if (matchedIdx !== -1) {
                resolvedRestoredPage = matchedIdx;
              } else if (!localIsSlimTieredCache) {
                resolvedRestoredPage = clampPageIndex(
                  liveBeforeRestore.currentPage,
                  idbRecord.state.turns.length,
                );
              }
            }
            const liveExtraTurns =
              userMutatedBeforeRestoreRef.current && liveBeforeRestore.turns.length > 0
                ? liveBeforeRestore.turns.filter(
                    (lt) =>
                      lt?.id &&
                      !idbRecord.state.turns.some((it) => it?.id === lt.id),
                  )
                : [];
            const mergedRestoredTurns =
              liveExtraTurns.length > 0
                ? [...idbRecord.state.turns, ...liveExtraTurns]
                : idbRecord.state.turns;
            const mergedRestoredSamples = {
              ...(idbRecord.state.storyImage?.sampleImages || {}),
              ...(liveBeforeRestore.storyImage?.sampleImages || {}),
            };
            const finalRestoredView: ViewName =
              userMutatedBeforeRestoreRef.current &&
              liveBeforeRestore.activeView !== 'lobby'
                ? liveBeforeRestore.activeView
                : restoredActiveView;
            const rawRestored: ArkState = {
              ...idbRecord.state,
              turns: mergedRestoredTurns,
              storyImage: {
                ...idbRecord.state.storyImage,
                sampleImages: mergedRestoredSamples,
              },
              showbizPhone: sanitizedRestoredPhone,
              companionPhones: mergedCompPhones,
              activeView: finalRestoredView,
              currentPage: clampPageIndex(
                resolvedRestoredPage,
                mergedRestoredTurns.length,
              ),
            };
            // Sanitize ONLY the active session (never scan inactive slots), and only if entering 'chat'
            const sanitizedRestored =
              finalRestoredView === 'chat'
                ? ensureActiveSessionSanitized(rawRestored)
                : { state: rawRestored, changed: false };
            const restoredStyleSync = applyAutoGenreProseStyleToPreset(
              sanitizedRestored.state.tawaPreset,
              extractWorldStyleContextFromArkState(sanitizedRestored.state),
            );
            const restored = restoredStyleSync.changed
              ? {
                  ...sanitizedRestored.state,
                  tawaPreset: restoredStyleSync.preset,
                }
              : sanitizedRestored.state;
            const preparedRestored =
              await prepareRestoredStateForInstantRender(restored);
            if (cancelled) return;
            const restoreOffloadedMedia = preparedRestored !== restored;
            effectiveState = preparedRestored;
            activeStoryCompanionIdRef.current =
              preparedRestored.activeStoryCompanionId ?? null;
            setActiveCardRegexRules(
              preparedRestored.world?.characterCard?.regexRules || [],
            );
            if (
              idbIsCleanReset ||
              localIsCleanReset ||
              Object.keys(preparedRestored.cardVars || {}).length > 0 ||
              !preparedRestored.world?.characterCard
            ) {
              syncCardSessionStores(
                preparedRestored.world,
                preparedRestored.cardVars,
              );
            }
            stateRef.current = preparedRestored;
            lastPersistedFieldsRef.current =
              extractPersistWatchFields(preparedRestored);
            setState(preparedRestored);
            if (preparedRestored.turns.length > 0) {
              setHasOpenedStory(true);
            }
            setAutoSaveStatus({
              lastSavedAt: idbRecord.savedAt,
              lastReason: idbRecord.reason || 'auto_restore_idb',
              backend: initMeta?.hadRawData ? 'idb+ls' : 'idb',
              turnCount: preparedRestored.turns.length,
              worldName: preparedRestored.world?.name || '',
              tiered: Boolean(idbRecord.isTiered || localIsSlimTieredCache),
            });
            const restoreMutatedPayload =
              sanitizedRestored.changed ||
              restoredStyleSync.changed ||
              restoreOffloadedMedia;
            if (restoreMutatedPayload) {
              flushPersistNow(
                preparedRestored,
                sanitizedRestored.changed || restoredStyleSync.changed
                  ? 'auto_restore_mvu_sanitize'
                  : 'auto_restore_media_offload',
              );
            } else {
              // State came straight from IndexedDB unchanged: mark IDB committed & only refresh slim LS cache if needed
              markAutoSaveStateCommittedInIdb(preparedRestored);
              if (!localIsSlimTieredCache && !idbIsCleanReset) {
                persistState(preparedRestored, {
                  reason: 'auto_restore_ls_cache',
                  skipIdb: true,
                });
              }
            }
            if (
              restoreMutatedPayload ||
              (!localIsSlimTieredCache && !idbIsCleanReset)
            ) {
              restoredMessage =
                preparedRestored.activeView === 'chat' &&
                preparedRestored.turns.length > 0
                  ? `Đã tự động khôi phục phiên gần nhất (Trang ${preparedRestored.currentPage + 1}/${preparedRestored.turns.length}) từ IndexedDB.`
                  : preparedRestored.turns.length > 0
                    ? `Đã tự động khôi phục phiên gần nhất (${preparedRestored.turns.length} lượt) từ IndexedDB.`
                    : `Đã tự động khôi phục dữ liệu gần nhất (${preparedRestored.slots.length} slot) từ IndexedDB.`;
            } else if (
              preparedRestored.activeView === 'chat' &&
              preparedRestored.turns.length > 0
            ) {
              restoredMessage = `Đã tự động khôi phục phiên đang đọc (Trang ${preparedRestored.currentPage + 1}/${preparedRestored.turns.length}) từ Auto-Save.`;
            } else if (preparedRestored.turns.length > 0) {
              restoredMessage = `Đã tự động nạp lại phiên gần nhất (${preparedRestored.turns.length} lượt) từ Auto-Save.`;
            }
          } else if (initialMvuSanitizedRef.current) {
            initialMvuSanitizedRef.current = false;
            flushPersistNow(localState, 'boot_mvu_inventory_sanitize');
          }
        } else if (initialMvuSanitizedRef.current && !userMutatedBeforeRestoreRef.current) {
          initialMvuSanitizedRef.current = false;
          flushPersistNow(localState, 'boot_mvu_inventory_sanitize');
        } else if (
          idbRecord &&
          idbHasRichPhone &&
          !userMutatedBeforeRestoreRef.current &&
          !localIsCleanReset &&
          !idbIsCleanReset &&
          idbRecord.savedAt >= localSavedAt
        ) {
          const mergedPhone = sanitizePhoneVenturesForLoadedSave(
            mergeShowbizPhoneSafely(
              idbRecord.state.showbizPhone,
              localState.showbizPhone,
            ),
            getStoryClockDayKey(localState.memory?.storyClock),
          );
          if (mergedPhone !== localState.showbizPhone) {
            const patched: ArkState = {
              ...localState,
              showbizPhone: mergedPhone,
              companionPhones: {
                ...(idbRecord.state.companionPhones || {}),
                ...(localState.companionPhones || {}),
              },
            };
            effectiveState = patched;
            stateRef.current = patched;
            setState((prev) => ({
              ...prev,
              showbizPhone: sanitizePhoneVenturesForLoadedSave(
                mergeShowbizPhoneSafely(mergedPhone, prev.showbizPhone),
                getStoryClockDayKey(prev.memory?.storyClock),
              ),
              companionPhones: {
                ...(idbRecord.state.companionPhones || {}),
                ...(prev.companionPhones || {}),
              },
            }));
          }
        }

        // Fallback Auto-Restore: if active session turns are empty on reload but saved Slots exist
        // (and user did NOT just perform a clean reset / slot deletion), hydrate the newest Slot cleanly.
        if (
          !userMutatedBeforeRestoreRef.current &&
          !localIsCleanReset &&
          !idbIsCleanReset &&
          effectiveState.turns.length === 0 &&
          effectiveState.slots.length > 0
        ) {
          const sortedSlots = [...effectiveState.slots].sort((a, b) => {
            const ta = a.savedAt ? Date.parse(a.savedAt) || 0 : 0;
            const tb = b.savedAt ? Date.parse(b.savedAt) || 0 : 0;
            return tb - ta;
          });
          const newestSlot = sortedSlots.find(
            (slot) => Array.isArray(slot.turns) && slot.turns.length > 0,
          );
          if (newestSlot) {
            const loadedTurns = ensureUniqueTurnIds(
              deepCloneSafe(newestSlot.turns || []),
            );
            const nextPlayer: PlayerInfo = newestSlot.player
              ? { ...newestSlot.player }
              : effectiveState.player;
            const nextWorld: WorldInfo = newestSlot.world
              ? { ...newestSlot.world }
              : effectiveState.world;
            const nextMemory = newestSlot.memory
              ? normalizeMemoryConfig(newestSlot.memory)
              : createDefaultMemoryConfig({
                  enabled: effectiveState.memory?.enabled,
                  autoMemory: effectiveState.memory?.autoMemory,
                  autoStateTracker: effectiveState.memory?.autoStateTracker,
                  autoRollingSummary: effectiveState.memory?.autoRollingSummary,
                });
            const restoredBoundId =
              typeof newestSlot.activeStoryCompanionId === 'string' &&
              effectiveState.companions.some(
                (c) => c.id === newestSlot.activeStoryCompanionId,
              )
                ? newestSlot.activeStoryCompanionId
                : null;
            const slotComp =
              newestSlot.companionSnapshot ||
              (restoredBoundId
                ? effectiveState.companions.find((c) => c.id === restoredBoundId)
                : undefined);
            const nextPortraits = newestSlot.portraitBank
              ? cleanJunkPortraitsFromBank(
                  normalizePortraitBank(newestSlot.portraitBank),
                  slotComp,
                  nextPlayer.name,
                  buildCultivationNonNpcKeys(nextMemory.cultivation),
                ).bank
              : syncPortraitBankWithCompanion(
                  createDefaultPortraitBank({
                    autoGenerateOnAppear:
                      effectiveState.portraitBank?.autoGenerateOnAppear,
                    maxAutoPerTurn: effectiveState.portraitBank?.maxAutoPerTurn,
                    includeMcAuto: effectiveState.portraitBank?.includeMcAuto,
                  }),
                  slotComp,
                  nextPlayer.name,
                  nextMemory.storyClock,
                );
            // Cô lập tuyệt đối Điện thoại theo đúng Slot — không trộn từ effectiveState cũ!
            const nextPhone = sanitizePhoneVenturesForLoadedSave(
              newestSlot.showbizPhone
                ? normalizeShowbizPhoneState(newestSlot.showbizPhone)
                : createDefaultShowbizPhoneState(),
              getStoryClockDayKey(nextMemory.storyClock),
            );
            const baseNewestSlotPreset = newestSlot.tawaPreset
              ? normalizeTawaPreset(newestSlot.tawaPreset, effectiveState.tawaPreset)
              : effectiveState.tawaPreset;
            const newestSlotStyleSync = applyAutoGenreProseStyleToPreset(
              baseNewestSlotPreset,
              {
                genre: nextWorld.genre,
                genreLabel: nextWorld.genreLabel,
                worldName: nextWorld.name,
                setting: nextWorld.setting,
                rules: nextWorld.rules,
                openingScenario: nextWorld.openingScenario,
                lorebook: nextWorld.lorebook,
                playerRole: nextPlayer.role,
                playerDesc: nextPlayer.description,
                cultivationKind: nextMemory.cultivation?.systemKind,
                showbizPhone: nextPhone,
                companion: slotComp || null,
                turns: loadedTurns,
              },
            );
            const hydratedFromSlot: ArkState = {
              ...effectiveState,
              turns: loadedTurns,
              currentPage: Math.max(0, loadedTurns.length - 1),
              player: nextPlayer,
              world: nextWorld,
              memory: nextMemory,
              portraitBank: nextPortraits,
              showbizPhone: nextPhone,
              context: newestSlot.context
                ? { ...effectiveState.context, ...newestSlot.context }
                : effectiveState.context,
              tawaPreset: newestSlotStyleSync.preset,
              activeStoryCompanionId: restoredBoundId,
              activeSlotId: newestSlot.id || null,
              cardVars: deepCloneSafe(newestSlot.cardVars || {}),
              activeView: 'chat',
            };
            const preparedHydratedSlot =
              await prepareRestoredStateForInstantRender(hydratedFromSlot);
            if (cancelled) return;
            effectiveState = preparedHydratedSlot;
            activeStoryCompanionIdRef.current = restoredBoundId;
            syncCardSessionStores(
              preparedHydratedSlot.world,
              preparedHydratedSlot.cardVars,
            );
            stateRef.current = preparedHydratedSlot;
            lastPersistedFieldsRef.current =
              extractPersistWatchFields(preparedHydratedSlot);
            setState(preparedHydratedSlot);
            setHasOpenedStory(true);
            flushPersistNow(preparedHydratedSlot, 'auto_restore_slot');
            restoredMessage = `Đã tự động nạp lại Slot gần nhất "${newestSlot.name || 'Save'}" (${loadedTurns.length} lượt).`;
          }
        } else if (!restoredMessage && localHasData && !localIsCleanReset) {
          // Seed / sync IndexedDB auto-save mirror on startup when localStorage already has the session
          void saveAutoSaveToIndexedDb(effectiveState, 'startup_sync')
            .then((res) => {
              if (!cancelled && res.ok) {
                setAutoSaveStatus((prev) => ({
                  ...prev,
                  lastSavedAt: prev.lastSavedAt || res.savedAt,
                  backend: prev.backend === 'ls' ? 'idb+ls' : prev.backend,
                }));
              }
            })
            .catch(() => {});
          if (initMeta?.restoredChatView && effectiveState.turns.length > 0) {
            restoredMessage = `Đã tự động khôi phục phiên đang đọc (Trang ${effectiveState.currentPage + 1}/${effectiveState.turns.length}).`;
          }
        }

        if (restoredMessage && !cancelled) {
          showBanner(restoredMessage);
        }

        const health = await detectStorageHealth({
          hadLocalStorageData: Boolean(initMeta?.hadRawData),
          hadIdbAutoSave: Boolean(idbRecord),
          quotaWarning: lastQuotaWarnRef.current,
          tieredActive: Boolean(idbRecord?.isTiered || initMeta?.isTieredLocalCache),
        });
        if (!cancelled) {
          setStorageHealth(health);
        }
      } catch {
        // Keep app responsive even if storage/IndexedDB hydration encounters a transient browser error
      } finally {
        if (!cancelled) {
          idbHydrationSettledRef.current = true;
          setIdbHydrationSettled(true);
          if (persistDirtyRef.current && !isGeneratingRef.current) {
            flushPersistNow(stateRef.current, 'post_hydration_sync');
          }
        }
      }
    })();

    return () => {
      cancelled = true;
      if (!idbHydrationSettledRef.current) {
        bootHydrationStartedRef.current = false;
      }
    };
  }, [flushPersistNow, prepareRestoredStateForInstantRender, showBanner, syncCardSessionStores]);

  const closeImageSaveFallback = useCallback(() => {
    setImageSaveFallback((prev) => {
      if (prev?.ownsObjectUrl && prev.previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(prev.previewUrl);
      }
      return null;
    });
  }, []);

  const handleDownloadImage = useCallback(
    (src: string, filename: string) => {
      void downloadImageSource(src, filename, showBanner, {
        onFallbackPreview: (payload) => {
          setImageSaveFallback((prev) => {
            if (prev?.ownsObjectUrl && prev.previewUrl.startsWith('blob:')) {
              URL.revokeObjectURL(prev.previewUrl);
            }
            return payload;
          });
        },
      });
    },
    [showBanner],
  );

  const appendProxyLog = useCallback((line: string) => {
    const ts = new Date().toLocaleTimeString('vi-VN', { hour12: false });
    setProxyLogs((prev) => [...prev, `[${ts}] ${line}`]);
  }, []);

  const prevActiveViewRef = useRef<ViewName>(state.activeView);
  useEffect(() => {
    if (state.activeView === 'chat' || state.turns.length > 0) {
      setHasOpenedStory(true);
    }
  }, [state.activeView, state.turns.length]);

  useEffect(() => {
    if (prevActiveViewRef.current !== state.activeView) {
      prevActiveViewRef.current = state.activeView;
      if (state.activeView !== 'chat') {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    }
  }, [state.activeView]);

  const goView = useCallback(
    (viewName: ViewName) => {
      // If an auto-save was queued, push it well past the view-switch paint so mobile taps stay instant
      if (persistDirtyRef.current) {
        scheduleDeferredPersist('auto', IDB_PERSIST_DEBOUNCE_MS);
      }
      // If user clicks "Tiếp tục" (chat) before async boot hydration finished, hydrate immediately
      // and run active-session MVU sanitization ONLY on this chosen save.
      if (viewName === 'chat') {
        let baseState = stateRef.current;
        if (!localHydrationDoneRef.current) {
          const loaded = loadPersistedStateWithMeta({ lazySlots: true });
          initialLoadRef.current = loaded;
          localHydrationDoneRef.current = true;
          if (loaded.hadRawData) {
            baseState = loaded.state;
            activeStoryCompanionIdRef.current =
              baseState.activeStoryCompanionId ?? null;
          }
        }
        const sanitized = ensureActiveSessionSanitized(baseState);
        const nextChatState: ArkState = {
          ...sanitized.state,
          activeView: 'chat',
        };
        stateRef.current = nextChatState;
        setState(nextChatState);
        if (sanitized.changed) {
          scheduleDeferredPersist(
            'continue_mvu_sanitize',
            IDB_PERSIST_DEBOUNCE_MS,
          );
        }
        return;
      }
      setState((prev) =>
        prev.activeView === viewName
          ? prev
          : { ...prev, activeView: viewName },
      );
    },
    [ensureActiveSessionSanitized, scheduleDeferredPersist],
  );

  // Sync active companion story whenever turns change while inside a companion story
  const updateTurnsWithCompanionSync = useCallback(
    (updater: (turns: Turn[]) => Turn[], nextPage?: number) => {
      const prevSync = stateRef.current;
      const syncNextTurns = updater(turnsRef.current || prevSync.turns);
      const compKeySync = activeStoryCompanionIdRef.current;
      const syncNextState: ArkState = {
        ...prevSync,
        turns: syncNextTurns,
        currentPage:
          typeof nextPage === 'number'
            ? clampPageIndex(nextPage, syncNextTurns.length)
            : clampPageIndex(prevSync.currentPage, syncNextTurns.length),
        companionStories: compKeySync
          ? { ...prevSync.companionStories, [compKeySync]: syncNextTurns }
          : prevSync.companionStories,
      };
      stateRef.current = syncNextState;
      turnsRef.current = syncNextTurns;
      setState((prev) => {
        const nextTurns = updater(prev.turns);
        const compKey = activeStoryCompanionIdRef.current;
        const nextCompanionStories = compKey
          ? { ...prev.companionStories, [compKey]: nextTurns }
          : prev.companionStories;
        const nextState: ArkState = {
          ...prev,
          turns: nextTurns,
          currentPage:
            typeof nextPage === 'number'
              ? clampPageIndex(nextPage, nextTurns.length)
              : clampPageIndex(prev.currentPage, nextTurns.length),
          companionStories: nextCompanionStories,
        };
        stateRef.current = nextState;
        turnsRef.current = nextTurns;
        return nextState;
      });
    },
    [],
  );

  const handleUpdateStoryImageConfig = useCallback(
    (
      patchOrUpdater:
        | Partial<StoryImageConfig>
        | ((prev: StoryImageConfig) => Partial<StoryImageConfig>),
    ) => {
      const prev = stateRef.current;
      const prevImg = prev.storyImage || DEFAULT_STORY_IMAGE_CONFIG;
      const patch =
        typeof patchOrUpdater === 'function'
          ? patchOrUpdater(prevImg)
          : patchOrUpdater;
      const nextSamples =
        'sampleImages' in patch
          ? extractPersistableSampleImages(patch.sampleImages)
          : prevImg.sampleImages;
      const nextStoryImage: StoryImageConfig = {
        ...prevImg,
        ...patch,
        sampleImages: nextSamples,
      };
      const nextState: ArkState = {
        ...prev,
        storyImage: nextStoryImage,
      };
      stateRef.current = nextState;
      setState((cur) => ({
        ...cur,
        storyImage: nextStoryImage,
      }));
      if (
        'enabled' in patch ||
        'autoGenerate' in patch ||
        'enabledPositions' in patch ||
        'maxImagesPerTurn' in patch ||
        'preferClearFaceSolo' in patch ||
        'lockAvatarIdentity' in patch ||
        'sampleImages' in patch ||
        'customStyles' in patch ||
        'promptTemplate' in patch ||
        'stylePreset' in patch ||
        'cameraAngle' in patch
      ) {
        flushPersistNow(nextState);
      }
      if ('sampleImages' in patch) {
        void saveUserSamplesToVault(nextSamples || {});
      }
    },
    [flushPersistNow],
  );

  const updateMemoryWithCompanionSync = useCallback(
    (updater: (prev: MemoryManagerConfig) => MemoryManagerConfig) => {
      setState((prev) => {
        const nextMem = updater(prev.memory || createDefaultMemoryConfig());
        const compKey = activeStoryCompanionIdRef.current;
        const nextCompMemories = compKey
          ? { ...(prev.companionMemories || {}), [compKey]: nextMem }
          : prev.companionMemories || {};
        return {
          ...prev,
          memory: nextMem,
          companionMemories: nextCompMemories,
        };
      });
    },
    [],
  );

  const handleRunMemorySync = useCallback(
    async (
      turnIndex: number,
      mode: 'memory' | 'state' | 'both',
      silent = false,
      stateOverride?: ArkState,
    ) => {
      const working = stateOverride || stateRef.current;
      const launchSessionKey = getMemorySessionKey(working);
      const launchEpoch = getMemorySessionEpoch(launchSessionKey);
      const targetTurnId = working.turns?.[turnIndex]?.id || '';
      if (mode === 'memory' || mode === 'both') setIsSyncingMemory(true);
      if (mode === 'state' || mode === 'both') setIsSyncingStates(true);

      let res: Awaited<ReturnType<typeof runAiMemorySync>>;
      try {
        res = await runAiMemorySync({
          state: working,
          turnIndex,
          mode,
          onLog: appendProxyLog,
        });
      } catch (err) {
        res = {
          ok: false,
          error:
            err instanceof Error
              ? err.message
              : 'Lỗi không xác định khi đồng bộ ký ức / trạng thái.',
        };
      } finally {
        if (mode === 'memory' || mode === 'both') setIsSyncingMemory(false);
        if (mode === 'state' || mode === 'both') setIsSyncingStates(false);
      }

      const curAfterSync = stateRef.current;
      const syncStale =
        getMemorySessionKey(curAfterSync) !== launchSessionKey ||
        getMemorySessionEpoch(launchSessionKey) !== launchEpoch ||
        curAfterSync.turns.length <= turnIndex ||
        (Boolean(targetTurnId) &&
          curAfterSync.turns?.[turnIndex]?.id !== targetTurnId);
      if (syncStale) {
        return {
          ok: false,
          addedMemories: 0,
          updatedStates: 0,
          error: 'Phiên hoặc trang đã thay đổi trong lúc đồng bộ.',
        };
      }

      if (!res.ok) {
        if (!silent) {
          showBanner(
            res.error || 'Không thể cập nhật ký ức / trạng thái từ AI.',
            'err',
          );
        }
        return {
          ok: false,
          addedMemories: 0,
          updatedStates: 0,
          error: res.error || 'Không thể cập nhật ký ức / trạng thái từ AI.',
        };
      }

      const normKey = (s: string) =>
        String(s || '')
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/đ/g, 'd')
          .replace(/Đ/g, 'D')
          .toLowerCase()
          .replace(/\s+/g, ' ')
          .trim();

      const nowTs = Date.now();
      const addedMems = res.memories || [];
      const updatedStates = res.states || [];
      const activeCompForMem = getStoryBoundCompanionFromState(working);
      const knownNamesForMem = Array.from(
        new Set(
          [
            working.player?.name || '',
            activeCompForMem?.mc?.name || '',
            ...(activeCompForMem?.npcs || []).map((n) => n.name),
            ...(working.portraitBank?.portraits || [])
              .filter(
                (p) =>
                  !isPortraitAutoScannedUnconfirmed(p) &&
                  !isInvalidNpcPortrait(p),
              )
              .map((p) => p.name),
          ].filter(Boolean),
        ),
      );

      updateMemoryWithCompanionSync((prev) => {
        const nextEntries = addedMems.length
          ? mergeMemoryEntries(prev.entries || [], addedMems, knownNamesForMem)
          : [...(prev.entries || [])];

        let nextStates = [...(prev.characterStates || [])];
        if (updatedStates.length) {
          for (let i = 0; i < updatedStates.length; i++) {
            const st = updatedStates[i];
            const nameKey = normKey(st.name);
            const existingIdx = nextStates.findIndex(
              (s) =>
                (nameKey && normKey(s.name) === nameKey) ||
                (st.isMc && s.isMc),
            );
            if (existingIdx >= 0) {
              const cur = nextStates[existingIdx];
              nextStates[existingIdx] = {
                ...cur,
                name: st.name || cur.name,
                isMc: st.isMc || cur.isMc,
                location: st.location || cur.location,
                mood: st.mood || cur.mood,
                status: st.status || cur.status,
                lastTurnIndex: st.lastTurnIndex ?? cur.lastTurnIndex,
                updatedAt: nowTs + i,
              };
            } else {
              const newSnapshot: CharacterStateSnapshot = {
                id: `st_${nowTs}_${i}_${Math.random().toString(36).slice(2, 5)}`,
                name: st.name,
                isMc: st.isMc,
                location: st.location,
                mood: st.mood,
                status: st.status,
                lastTurnIndex: st.lastTurnIndex,
                updatedAt: nowTs + i,
              };
              nextStates = [...nextStates, newSnapshot];
            }
          }
        }
        nextStates = cleanAndDeduplicateCharacterStates(nextStates, {
          comp: activeCompForMem,
          fallbackMcName: working.player?.name,
          knownValidNames: knownNamesForMem,
        }).states;

        let nextClock = prev.storyClock;
        let nextCultivation = prev.cultivation;
        const preClock = turnPreClockRef.current.get(turnIndex);
        if (
          res.clockUpdate &&
          preClock &&
          prev.storyClock?.enabled &&
          prev.storyClock?.autoAdvance &&
          prev.storyClock?.lastTurnIndex === turnIndex &&
          prev.storyClock?.lastAdvanceReason !== 'Chỉnh tay'
        ) {
          const reconciled = reconcileAiClockUpdate(
            preClock,
            res.clockUpdate,
            turnIndex,
          );
          if (reconciled) {
            const extraDelta =
              clockToEpochMinutes(reconciled) -
              clockToEpochMinutes(prev.storyClock);
            nextClock = reconciled;
            if (extraDelta > 0 && prev.cultivation?.enabled) {
              const cultDelta = applyClockDeltaToCultivation(
                prev.cultivation,
                extraDelta,
                { reason: 'Đồng bộ thời gian AI' },
              );
              nextCultivation = cultDelta.nextProfile;
            }
          }
        }

        return compactLongTermMemory(
          {
            ...prev,
            entries: nextEntries,
            characterStates: nextStates,
            storyClock: nextClock,
            cultivation: nextCultivation,
          },
          knownNamesForMem,
        ).memory;
      });

      if (res.clockUpdate) {
        const preClock = turnPreClockRef.current.get(turnIndex);
        const curClock = stateRef.current.memory?.storyClock;
        if (
          preClock &&
          curClock?.enabled &&
          curClock?.autoAdvance &&
          curClock?.lastTurnIndex === turnIndex &&
          curClock?.lastAdvanceReason !== 'Chỉnh tay'
        ) {
          const reconciled = reconcileAiClockUpdate(
            preClock,
            res.clockUpdate,
            turnIndex,
          );
          if (reconciled) {
            const snap = formatStoryClock(reconciled).compactLabel;
            updateTurnsWithCompanionSync((turns) =>
              turns.map((t, i) =>
                i === turnIndex ? { ...t, storyClockSnapshot: snap } : t,
              ),
            );
          }
        }
      }

      if (!silent) {
        if (mode === 'memory') {
          showBanner(
            addedMems.length
              ? `Đã cập nhật ${addedMems.length} mục ký ức từ Trang ${turnIndex + 1}.`
              : `Trang ${turnIndex + 1} chưa có chi tiết mới cần ghi thêm vào sổ tay.`,
          );
        } else if (mode === 'state') {
          showBanner(
            updatedStates.length
              ? `Đã cập nhật trạng thái cho ${updatedStates.length} nhân vật tại Trang ${turnIndex + 1}.`
              : `Không tìm thấy thay đổi trạng thái nhân vật ở Trang ${turnIndex + 1}.`,
          );
        } else {
          showBanner(
            `Đã đồng bộ ${addedMems.length} ký ức & ${updatedStates.length} trạng thái nhân vật.`,
          );
        }
      }
      return {
        ok: true,
        addedMemories: addedMems.length,
        updatedStates: updatedStates.length,
      };
    },
    [
      appendProxyLog,
      showBanner,
      updateMemoryWithCompanionSync,
      updateTurnsWithCompanionSync,
    ],
  );

  const handleRunRollingSummary = useCallback(
    async (
      forceAllOlder = false,
      silent = false,
      stateOverride?: ArkState,
    ) => {
      const working = stateOverride || stateRef.current;
      const launchSessionKey = getMemorySessionKey(working);
      const launchEpoch = getMemorySessionEpoch(launchSessionKey);
      setIsSummarizing(true);
      let res: Awaited<ReturnType<typeof runRollingSummaryUpdate>>;
      try {
        res = await runRollingSummaryUpdate({
          state: working,
          forceAllOlder,
          onLog: appendProxyLog,
        });
      } catch (err) {
        res = {
          ok: false,
          error:
            err instanceof Error
              ? err.message
              : 'Lỗi không xác định khi tóm tắt mạch truyện.',
        };
      } finally {
        setIsSummarizing(false);
      }

      const curAfterSummary = stateRef.current;
      if (
        getMemorySessionKey(curAfterSummary) !== launchSessionKey ||
        getMemorySessionEpoch(launchSessionKey) !== launchEpoch
      ) {
        return;
      }

      if (!res.ok) {
        if (!silent) {
          showBanner(
            res.error || 'Không thể tóm tắt các lượt cũ.',
            'err',
          );
        }
        return;
      }

      updateMemoryWithCompanionSync((prev) =>
        compactLongTermMemory({
          ...prev,
          rollingSummary: {
            content: res.content || prev.rollingSummary.content,
            summarizedUpToTurn:
              typeof res.summarizedUpToTurn === 'number'
                ? res.summarizedUpToTurn
                : prev.rollingSummary.summarizedUpToTurn,
            updatedAt: Date.now(),
          },
        }).memory,
      );

      if (!silent) {
        showBanner(
          `Đã cập nhật bản tóm tắt mạch truyện dài (Trang 1–${res.summarizedUpToTurn || 0}).`,
        );
      }
    },
    [appendProxyLog, showBanner, updateMemoryWithCompanionSync],
  );

  const handleStopMemoryBackfill = useCallback(() => {
    if (memoryBackfillAbortRef.current) {
      memoryBackfillAbortRef.current.abort();
      memoryBackfillAbortRef.current = null;
    }
    setMemoryBackfillProgress(null);
  }, []);

  const handleStartMemoryBackfill = useCallback(async (backfillOpts?: { forceOverwrite?: boolean }) => {
    if (memoryBackfillAbortRef.current) return;
    if (isGeneratingRef.current) {
      showBanner('Vui lòng đợi AI viết xong trang hiện tại rồi đồng bộ.', 'err');
      return;
    }
    const snapshot = stateRef.current;
    if ((snapshot.turns?.length || 0) <= 1) return;

    const forceOverwrite = Boolean(backfillOpts?.forceOverwrite);
    const launchSessionKey = getMemorySessionKey(snapshot);
    const launchEpoch = getMemorySessionEpoch(launchSessionKey);
    const controller = new AbortController();
    memoryBackfillAbortRef.current = controller;

    setMemoryBackfillProgress({
      running: true,
      currentFromPage: 1,
      currentToPage: Math.min(5, snapshot.turns.length),
      processedPages: 0,
      totalTargetPages: snapshot.turns.length,
      totalStoryPages: snapshot.turns.length,
      batchesDone: 0,
      totalBatches: Math.max(1, Math.ceil(snapshot.turns.length / 5)),
      phaseLabel: forceOverwrite
        ? `Đang làm mới & ghi đè ký ức ${snapshot.turns.length} trang...`
        : `Đang chuẩn bị đồng bộ ${snapshot.turns.length} trang...`,
    });

    try {
      const res = await runMemoryBackfillForOldSave({
        state: snapshot,
        forceOverwrite,
        signal: controller.signal,
        shouldAbort: () => {
          const cur = stateRef.current;
          return (
            getMemorySessionKey(cur) !== launchSessionKey ||
            getMemorySessionEpoch(launchSessionKey) !== launchEpoch
          );
        },
        onProgress: (prog) => {
          if (memoryBackfillAbortRef.current !== controller) return;
          setMemoryBackfillProgress(prog);
        },
        onBatchCommitted: (payload) => {
          const cur = stateRef.current;
          if (
            getMemorySessionKey(cur) !== launchSessionKey ||
            getMemorySessionEpoch(launchSessionKey) !== launchEpoch
          ) {
            return;
          }
          const applyPayload = (prevMem: MemoryManagerConfig): MemoryManagerConfig => ({
            ...prevMem,
            ...(payload.workingScratchpad
              ? { workingScratchpad: payload.workingScratchpad }
              : {}),
            ...(payload.workingScratchpadByPage
              ? { workingScratchpadByPage: payload.workingScratchpadByPage }
              : {}),
            microSummaries: payload.microSummaries,
            macroSummaries: payload.macroSummaries,
            journalLastSummarizedPage: payload.journalLastSummarizedPage,
            longTermShards: payload.longTermShards,
            npcDossiers: payload.npcDossiers,
          });
          const nextMemForPersist = applyPayload(
            cur.memory || createDefaultMemoryConfig(),
          );
          const compKey = activeStoryCompanionIdRef.current;
          const nextSnapshotState: ArkState = {
            ...cur,
            memory: nextMemForPersist,
            companionMemories: compKey
              ? { ...(cur.companionMemories || {}), [compKey]: nextMemForPersist }
              : cur.companionMemories || {},
          };
          stateRef.current = nextSnapshotState;
          updateMemoryWithCompanionSync(applyPayload);
          flushPersistNow(nextSnapshotState, 'memory_backfill_batch');
        },
        onLog: appendProxyLog,
      });

      if (res.stoppedEarly) {
        showBanner(
          res.batchesProcessed > 0
            ? `Đã tạm dừng đồng bộ (đã giữ ${res.batchesProcessed} chặng và ${res.shardsAdded} mảnh ký ức vừa lưu).`
            : 'Đã dừng đồng bộ trang cũ.',
        );
      } else if (res.batchesProcessed > 0 || res.shardsAdded > 0) {
        showBanner(
          forceOverwrite
            ? `Đã làm mới & ghi đè hoàn tất ${res.batchesProcessed} chặng (${res.shardsAdded} mảnh ký ức chi tiết).`
            : `Đã đồng bộ hoàn tất ${res.batchesProcessed} chặng trang cũ (${res.shardsAdded} mảnh ký ức mới).`,
        );
      } else {
        showBanner('Các trang cũ đều đã có dữ liệu ký ức đầy đủ.');
      }
    } catch (err) {
      showBanner(
        err instanceof Error
          ? err.message
          : 'Không thể đồng bộ ký ức từ các trang cũ.',
        'err',
      );
    } finally {
      if (memoryBackfillAbortRef.current === controller) {
        memoryBackfillAbortRef.current = null;
        setMemoryBackfillProgress(null);
      }
    }
  }, [appendProxyLog, flushPersistNow, showBanner, updateMemoryWithCompanionSync]);

  const handleCancelStoryImage = useCallback(() => {
    if (imageAbortControllerRef.current) {
      imageAbortControllerRef.current.abort();
      imageAbortControllerRef.current = null;
    }
    setIsGeneratingImage(false);
    setGeneratingImageTurnIdx(null);
    setGeneratingImageTurnId(null);
    setGeneratingImageProgress(null);
    updateTurnsWithCompanionSync((turns) =>
      turns.map((t) => {
        if (!Array.isArray(t.storyImages) || !t.storyImages.length) return t;
        const hasInFlight = t.storyImages.some(
          (item) => item.status === 'pending' || item.status === 'generating',
        );
        if (!hasInFlight) return t;
        const cleaned = t.storyImages
          .map((item) => {
            if (item.status === 'pending' || item.status === 'generating') {
              return item.imageData
                ? { ...item, status: 'done' as const, error: undefined }
                : null;
            }
            return item;
          })
          .filter((x): x is StoryImageItem => Boolean(x));
        return {
          ...t,
          storyImages: cleaned.length > 0 ? cleaned : undefined,
        };
      }),
    );
  }, [updateTurnsWithCompanionSync]);

  const handleCancelAiSuggestions = useCallback(() => {
    if (suggestionAbortRef.current) {
      suggestionAbortRef.current.abort();
      suggestionAbortRef.current = null;
    }
    setIsGeneratingSuggestions(false);
  }, []);

  const handleRequestAiSuggestions = useCallback(
    async (existingSuggestions: string[], turnIndex?: number) => {
      if (suggestionAbortRef.current) {
        suggestionAbortRef.current.abort();
      }
      const controller = new AbortController();
      suggestionAbortRef.current = controller;
      setIsGeneratingSuggestions(true);

      const curState = stateRef.current;
      const resolvedTurnIndex =
        typeof turnIndex === 'number' && Number.isFinite(turnIndex)
          ? turnIndex
          : curState.currentPage;
      try {
        return await generateTurnSuggestionsWithAi({
          state: curState,
          turnIndex: resolvedTurnIndex,
          existingSuggestions,
          signal: controller.signal,
          onLog: appendProxyLog,
        });
      } catch (err) {
        return {
          ok: false,
          aborted: controller.signal.aborted,
          error:
            err instanceof Error
              ? err.message
              : 'Không thể tạo gợi ý lượt mới từ AI.',
        };
      } finally {
        if (suggestionAbortRef.current === controller) {
          suggestionAbortRef.current = null;
          setIsGeneratingSuggestions(false);
        }
      }
    },
    [appendProxyLog],
  );

  const cacheAvatarVisualLock = useCallback(
    (
      portraitId: string,
      visualLock: string,
      sourceSig: string,
      identityLock?: CharacterIdentityLock,
    ) => {
      const cleanedLock = String(visualLock || '').trim();
      const cleanedSig = String(sourceSig || '').trim();
      if (!portraitId || (!cleanedLock && !identityLock)) return;
      setState((prev) => {
        const prevBank = prev.portraitBank || createDefaultPortraitBank();
        let changed = false;
        const nextPortraits = (prevBank.portraits || []).map((p) => {
          if (p.id !== portraitId) return p;
          const mergedLock = mergeCharacterIdentityLock(
            p.identityLock,
            identityLock,
            false,
          );
          const lockJsonSame =
            JSON.stringify(p.identityLock || null) ===
            JSON.stringify(mergedLock || null);
          if (
            p.avatarVisualLock === (cleanedLock || p.avatarVisualLock) &&
            p.avatarLockSourceSig === (cleanedSig || p.avatarLockSourceSig) &&
            lockJsonSame
          ) {
            return p;
          }
          changed = true;
          return {
            ...p,
            identityLock: mergedLock,
            avatarVisualLock: cleanedLock || p.avatarVisualLock,
            avatarLockSourceSig: cleanedSig || p.avatarLockSourceSig,
            updatedAt: Date.now(),
          };
        });
        if (!changed) return prev;
        const nextBank: PortraitBankConfig = {
          ...prevBank,
          portraits: nextPortraits,
        };
        const compKey = activeStoryCompanionIdRef.current || '';
        const nextCompPortraits = compKey
          ? { ...(prev.companionPortraits || {}), [compKey]: nextBank }
          : prev.companionPortraits || {};
        const nextState: ArkState = {
          ...prev,
          portraitBank: nextBank,
          companionPortraits: nextCompPortraits,
        };
        stateRef.current = nextState;
        return nextState;
      });
    },
    [],
  );

  const handleAnalyzePortraitIdentity = useCallback(
    async (
      portraitId: string,
      options?: {
        overwrite?: boolean;
        imageDataOverride?: string;
        isRealPhoto?: boolean;
      },
    ) => {
      const curState = stateRef.current;
      const target = (curState.portraitBank?.portraits || []).find(
        (p) => p.id === portraitId,
      );
      if (!target) return;

      const sourceImg = (
        options?.imageDataOverride ||
        target.referenceImageData ||
        target.imageData ||
        ''
      ).trim();
      if (!sourceImg) {
        showBanner(
          `Nhân vật ${target.name} chưa có ảnh mẫu người thật hoặc ảnh avatar để AI đối chiếu.`,
          'err',
        );
        return;
      }
      if (!curState.config.proxyUrl?.trim()) {
        showBanner(
          'Chưa cấu hình Proxy API nên chưa thể chạy AI đối chiếu ảnh. Bạn vẫn có thể tự nhập khóa nhận diện thủ công.',
          'err',
        );
        return;
      }

      const isRealPhoto = Boolean(
        options?.isRealPhoto ?? Boolean(target.referenceImageData?.trim()),
      );
      setAnalyzingIdentityIds((prev) =>
        prev.includes(portraitId) ? prev : [...prev, portraitId],
      );
      try {
        const resolvedAge = resolveEffectiveCharacterAge({
          age: target.age,
          birthday: target.birthday,
          extraText: [target.appearance, target.role, target.signature]
            .filter(Boolean)
            .join(' '),
          clock: curState.memory?.storyClock,
        });
        const knownAgeLabel = resolvedAge.ageNum
          ? resolvedAge.birthYear
            ? `${resolvedAge.ageNum} tuổi (sinh năm ${resolvedAge.birthYear})`
            : `${resolvedAge.ageNum} tuổi`
          : resolvedAge.ageLabel || undefined;
        const extracted =
          await extractCharacterIdentityLockFromImageWithAiDetailed({
            state: curState,
            characterName: target.name,
            imageData: sourceImg,
            isRealPhotoReference: isRealPhoto,
            knownAgeLabel,
            knownAgeNum: resolvedAge.ageNum,
            existingProfileHints: [
              target.identityLock?.gender,
              knownAgeLabel,
              target.appearance,
              target.fashionStyle,
            ]
              .filter(Boolean)
              .join(', '),
            timeoutMs: 28_000,
            onLog: appendProxyLog,
          });

        if (!extracted.ok || !extracted.visualLock || !extracted.identityLock) {
          showBanner(
            `Không trích xuất được khóa nhận diện cho ${target.name} (model: ${extracted.modelUsed || 'chưa chọn'}): ${extracted.errorMessage || 'Proxy chưa trả về dữ liệu Vision hợp lệ.'}`,
            'err',
          );
          return;
        }

        const sig = computeAvatarSignature(sourceImg);
        const shouldOverwrite = options?.overwrite !== false;
        setState((prev) => {
          const prevBank = prev.portraitBank || createDefaultPortraitBank();
          const nextPortraits = (prevBank.portraits || []).map((p) => {
            if (p.id !== portraitId) return p;
            const nextIdentityLock = mergeCharacterIdentityLock(
              p.identityLock,
              extracted.identityLock,
              shouldOverwrite,
            );
            return {
              ...p,
              identityLock: nextIdentityLock,
              avatarVisualLock: extracted.visualLock || p.avatarVisualLock,
              avatarLockSourceSig: sig,
              updatedAt: Date.now(),
            };
          });
          const nextBank: PortraitBankConfig = {
            ...prevBank,
            portraits: nextPortraits,
          };
          const compKey = activeStoryCompanionIdRef.current || '';
          const nextCompPortraits = compKey
            ? { ...(prev.companionPortraits || {}), [compKey]: nextBank }
            : prev.companionPortraits || {};
          const nextState: ArkState = {
            ...prev,
            portraitBank: nextBank,
            companionPortraits: nextCompPortraits,
          };
          stateRef.current = nextState;
          return nextState;
        });

        showBanner(
          `Đã phân tích Vision (${extracted.modelUsed}${extracted.usedCustomSlot ? ' · Slot riêng' : ''}) từ ${isRealPhoto ? 'ảnh mẫu người thật' : 'ảnh avatar'} và cập nhật khóa nhận diện cho ${target.name}.`,
        );
      } catch (err) {
        showBanner(
          `Không thể phân tích Vision cho ${target.name}: ${err instanceof Error ? err.message : 'Lỗi kết nối'}`,
          'err',
        );
      } finally {
        setAnalyzingIdentityIds((prev) => prev.filter((id) => id !== portraitId));
      }
    },
    [appendProxyLog, showBanner],
  );

  const handleVerifyPortraitAgainstReference = useCallback(
    async (
      portraitId: string,
      options?: {
        targetImageOverride?: string;
        silent?: boolean;
      },
    ) => {
      const curState = stateRef.current;
      const target = (curState.portraitBank?.portraits || []).find(
        (p) => p.id === portraitId,
      );
      if (!target) return;

      const refImg = String(target.referenceImageData || '').trim();
      const targetImg = String(
        options?.targetImageOverride || target.imageData || '',
      ).trim();

      setVerifyingReferenceIds((prev) =>
        prev.includes(portraitId) ? prev : [...prev, portraitId],
      );
      try {
        const resolvedAge = resolveEffectiveCharacterAge({
          age: target.age,
          birthday: target.birthday,
          extraText: [target.appearance, target.role, target.signature]
            .filter(Boolean)
            .join(' '),
          clock: curState.memory?.storyClock,
        });
        const knownAgeLabel = resolvedAge.ageNum
          ? resolvedAge.birthYear
            ? `${resolvedAge.ageNum} tuổi (sinh năm ${resolvedAge.birthYear})`
            : `${resolvedAge.ageNum} tuổi`
          : resolvedAge.ageLabel || undefined;

        const cmpResult = await verifyCharacterImageAgainstReferenceWithAi({
          state: curState,
          characterName: target.name,
          referenceImageData: refImg,
          targetImageData: targetImg,
          knownAgeLabel,
          knownAgeNum: resolvedAge.ageNum,
          identityLock: target.identityLock,
          profileHints: {
            appearance: target.appearance,
            fashionStyle: target.fashionStyle,
            signature: target.signature,
            personality: target.personality,
            gender: target.identityLock?.gender,
          },
          targetLabel: 'ảnh chân dung nhân vật',
          timeoutMs: 32_000,
          onLog: appendProxyLog,
        });

        setState((prev) => {
          const prevBank = prev.portraitBank || createDefaultPortraitBank();
          const nextPortraits = (prevBank.portraits || []).map((p) =>
            p.id === portraitId
              ? {
                  ...p,
                  lastReferenceComparison: cmpResult,
                  updatedAt: Date.now(),
                }
              : p,
          );
          const nextBank: PortraitBankConfig = {
            ...prevBank,
            portraits: nextPortraits,
          };
          const compKey = activeStoryCompanionIdRef.current || '';
          const nextCompPortraits = compKey
            ? { ...(prev.companionPortraits || {}), [compKey]: nextBank }
            : prev.companionPortraits || {};
          const nextState: ArkState = {
            ...prev,
            portraitBank: nextBank,
            companionPortraits: nextCompPortraits,
          };
          stateRef.current = nextState;
          return nextState;
        });

        if (!options?.silent) {
          if (cmpResult.status === 'verified') {
            showBanner(
              `Đối chiếu API (${cmpResult.modelUsed}) cho ${target.name}: ${cmpResult.overallScore ?? 0}/100 (Mặt ${cmpResult.faceMatchScore ?? 0} · Tuổi ${cmpResult.ageAccuracyScore ?? 0} · Da ${cmpResult.skinRealismScore ?? 0}).`,
              cmpResult.verdict === 'mismatch' ? 'err' : 'info',
            );
          } else {
            showBanner(
              `Đối chiếu API thất bại cho ${target.name}: ${cmpResult.errorMessage || 'Không thể đối chiếu qua Vision API.'}`,
              'err',
            );
          }
        }
      } catch (err) {
        if (!options?.silent) {
          showBanner(
            `Lỗi khi gọi API đối chiếu ảnh cho ${target.name}: ${err instanceof Error ? err.message : 'Lỗi kết nối'}`,
            'err',
          );
        }
      } finally {
        setVerifyingReferenceIds((prev) =>
          prev.filter((id) => id !== portraitId),
        );
      }
    },
    [appendProxyLog, showBanner],
  );

  const handleVerifyStoryBeatImage = useCallback(
    async (turnIndex: number, position: StoryImagePosition) => {
      const curState = stateRef.current;
      const turn = curState.turns[turnIndex];
      if (!turn) return;
      const beats = getTurnStoryImages(turn);
      const beatItem = beats.find((b) => b.position === position);
      if (!beatItem || !beatItem.imageData?.trim()) {
        showBanner('Chưa có ảnh lượt truyện ở vị trí này để đối chiếu.', 'err');
        return;
      }

      const portraits = curState.portraitBank?.portraits || [];
      const portraitsWithRef = portraits.filter((p) =>
        Boolean((p.referenceImageData || '').trim()),
      );
      if (!portraitsWithRef.length) {
        showBanner(
          'Chưa có nhân vật nào gắn "Ảnh mẫu người thật" để đối chiếu API với ảnh cảnh này. Hãy vào Ảnh NV gắn ảnh mẫu trước.',
          'err',
        );
        return;
      }

      const beatSearchBlob = normalizeCharacterKey(
        `${beatItem.subject || ''} ${beatItem.prompt || ''}`,
      );
      const turnProseBlob = normalizeCharacterKey(
        `${turn.assistant || ''} ${turn.user || ''}`,
      );
      const matchedPortrait =
        portraitsWithRef.find((p) => {
          const key = normalizeCharacterKey(p.name);
          return key && beatSearchBlob.includes(key);
        }) ||
        portraitsWithRef.find((p) => {
          const key = normalizeCharacterKey(p.name);
          return key && turnProseBlob.includes(key);
        }) ||
        portraitsWithRef.find((p) => p.isMc) ||
        portraitsWithRef[0];

      const beatKey = `${turn.id}_${position}`;
      setVerifyingStoryBeatKey(beatKey);
      try {
        const resolvedAge = resolveEffectiveCharacterAge({
          age: matchedPortrait.age,
          birthday: matchedPortrait.birthday,
          extraText: [
            matchedPortrait.appearance,
            matchedPortrait.role,
            matchedPortrait.signature,
          ]
            .filter(Boolean)
            .join(' '),
          clock: curState.memory?.storyClock,
        });
        const knownAgeLabel = resolvedAge.ageNum
          ? resolvedAge.birthYear
            ? `${resolvedAge.ageNum} tuổi (sinh năm ${resolvedAge.birthYear})`
            : `${resolvedAge.ageNum} tuổi`
          : resolvedAge.ageLabel || undefined;

        const posLabel =
          STORY_IMAGE_POSITION_META[position]?.label || position;
        const cmpResult = await verifyCharacterImageAgainstReferenceWithAi({
          state: curState,
          characterName: matchedPortrait.name,
          referenceImageData: matchedPortrait.referenceImageData,
          targetImageData: beatItem.imageData,
          knownAgeLabel,
          knownAgeNum: resolvedAge.ageNum,
          identityLock: matchedPortrait.identityLock,
          profileHints: {
            appearance: matchedPortrait.appearance,
            fashionStyle: matchedPortrait.fashionStyle,
            signature: matchedPortrait.signature,
            personality: matchedPortrait.personality,
            gender: matchedPortrait.identityLock?.gender,
          },
          targetLabel: `ảnh cảnh "${posLabel}" (Trang ${turnIndex + 1})`,
          timeoutMs: 32_000,
          onLog: appendProxyLog,
        });

        updateTurnsWithCompanionSync((turns) =>
          turns.map((t, idx) => {
            if (idx !== turnIndex) return t;
            const curBeats = getTurnStoryImages(t);
            const updatedBeats: StoryImageItem[] = curBeats.map((b) =>
              b.position === position
                ? { ...b, referenceComparison: cmpResult }
                : b,
            );
            return {
              ...t,
              storyImages: updatedBeats,
            };
          }),
        );

        if (cmpResult.status === 'verified') {
          showBanner(
            `Đã đối chiếu ảnh "${posLabel}" với mẫu ${matchedPortrait.name} (${cmpResult.modelUsed}): ${cmpResult.overallScore ?? 0}/100.`,
            cmpResult.verdict === 'mismatch' ? 'err' : 'info',
          );
        } else {
          showBanner(
            `Đối chiếu ảnh "${posLabel}" thất bại: ${cmpResult.errorMessage || 'Vision API không phản hồi.'}`,
            'err',
          );
        }
      } catch (err) {
        showBanner(
          `Lỗi khi đối chiếu ảnh lượt truyện: ${err instanceof Error ? err.message : 'Lỗi kết nối'}`,
          'err',
        );
      } finally {
        setVerifyingStoryBeatKey((cur) => (cur === beatKey ? null : cur));
      }
    },
    [appendProxyLog, showBanner, updateTurnsWithCompanionSync],
  );

  const handleToggleStoryBeatApplyComparison = useCallback(
    (turnIndex: number, position: StoryImagePosition, enabled: boolean) => {
      updateTurnsWithCompanionSync((turns) =>
        turns.map((t, idx) => {
          if (idx !== turnIndex) return t;
          const curBeats = getTurnStoryImages(t);
          const updatedBeats: StoryImageItem[] = curBeats.map((b) =>
            b.position === position && b.referenceComparison
              ? {
                  ...b,
                  referenceComparison: {
                    ...b.referenceComparison,
                    applyToPrompt: enabled,
                  },
                }
              : b,
          );
          return {
            ...t,
            storyImages: updatedBeats,
          };
        }),
      );
    },
    [updateTurnsWithCompanionSync],
  );

  const clearBgPortraitTimer = useCallback(() => {
    if (bgPortraitClearTimerRef.current !== null) {
      window.clearTimeout(bgPortraitClearTimerRef.current);
      bgPortraitClearTimerRef.current = null;
    }
  }, []);

  const abortBgPortraitBatchAndClean = useCallback(() => {
    clearBgPortraitTimer();
    if (bgPortraitAbortRef.current) {
      bgPortraitAbortRef.current.abort();
      bgPortraitAbortRef.current = null;
    }
    if (bgPortraitBatchIdsRef.current.size > 0) {
      const staleIds = Array.from(bgPortraitBatchIdsRef.current).filter(
        (id) => !singlePortraitAbortMapRef.current.has(id),
      );
      bgPortraitBatchIdsRef.current.clear();
      if (staleIds.length > 0) {
        const staleSet = new Set(staleIds);
        for (const id of staleIds) {
          inFlightPortraitIdsRef.current.delete(id);
        }
        setGeneratingPortraitIds((prev) =>
          prev.filter((id) => !staleSet.has(id)),
        );
        setPortraitProgress((prev) => {
          let changed = false;
          const next = { ...prev };
          for (const id of staleIds) {
            if (id in next) {
              delete next[id];
              changed = true;
            }
          }
          return changed ? next : prev;
        });
      }
    }
    if (singlePortraitAbortMapRef.current.size === 0) {
      setBgPortraitStatus((cur) => (cur && cur.active ? null : cur));
    }
  }, [clearBgPortraitTimer]);

  const handleGenerateStoryImage = useCallback(
    async (
      turnIndex: number,
      turnOverride?: Turn,
      singlePosition?: StoryImagePosition,
    ) => {
      const curState = stateRef.current;
      const isComfyStory = curState.config.imageProvider === 'comfyui';
      if (
        !isComfyStory &&
        (bgPortraitAbortRef.current || bgPortraitBatchIdsRef.current.size > 0)
      ) {
        appendProxyLog(
          '[Ảnh truyện] Tạm dừng sinh ảnh ngầm để ưu tiên vẽ minh họa lượt truyện.',
        );
        abortBgPortraitBatchAndClean();
      }
      if (
        imageAbortControllerRef.current !== null ||
        singlePortraitAbortMapRef.current.size > 0 ||
        inFlightPortraitIdsRef.current.size > 0 ||
        (isComfyStory &&
          (bgPortraitAbortRef.current !== null ||
            isComfyUiBusy(curState.config.comfyuiUrl)))
      ) {
        showBanner(
          'Đang có yêu cầu vẽ ảnh đang chạy. Vui lòng chờ hoàn tất hoặc bấm Dừng trước khi tạo ảnh mới.',
        );
        return;
      }
      const targetTurn = turnOverride || curState.turns[turnIndex];
      if (!targetTurn) {
        showBanner('Chưa có lượt truyện để sinh ảnh minh họa.', 'err');
        return;
      }
      const targetTurnId = targetTurn.id;
      const positionsToRun: StoryImagePosition[] = singlePosition
        ? [singlePosition]
        : resolveEnabledStoryImagePositions(curState.storyImage);

      const beatPrompts = resolveStoryBeatPromptsForTurn(targetTurn);

      const controller = new AbortController();
      imageAbortControllerRef.current = controller;
      setIsGeneratingImage(true);
      setGeneratingImageTurnIdx(turnIndex);
      setGeneratingImageTurnId(targetTurnId);
      setGeneratingImageProgress({
        turnId: targetTurnId,
        currentPosition: positionsToRun[0],
        currentIndex: 1,
        total: positionsToRun.length,
        positions: positionsToRun,
      });

      const syncLegacyFields = (items: StoryImageItem[]) => {
        const primary =
          items.find((x) => x.position === 'opening' && x.imageData) ||
          items.find((x) => Boolean(x.imageData));
        return primary
          ? {
              storyImageData: primary.imageData,
              storyImagePrompt: primary.prompt,
              storyImageSubject: primary.subject,
            }
          : {
              storyImageData: undefined,
              storyImagePrompt: undefined,
              storyImageSubject: undefined,
            };
      };

      const mergeTurnBeatImages = (
        updater: (existingByPos: Map<StoryImagePosition, StoryImageItem>) => void,
      ) => {
        updateTurnsWithCompanionSync((turns) =>
          turns.map((t) => {
            if (t.id !== targetTurnId) return t;
            const currentItems = getTurnStoryImages(t);
            const byPos = new Map<StoryImagePosition, StoryImageItem>();
            for (const item of currentItems) {
              byPos.set(item.position, { ...item });
            }
            updater(byPos);
            const ordered = STORY_IMAGE_POSITIONS.map((p) => byPos.get(p)).filter(
              (x): x is StoryImageItem => Boolean(x),
            );
            return {
              ...t,
              storyImages: ordered.length > 0 ? ordered : undefined,
              ...syncLegacyFields(ordered),
            };
          }),
        );
      };

      // Snapshot any verified comparison results per beat BEFORE updating statuses to pending/generating
      // so redrawing NEVER strips or loses the comparison result before generateStoryImage reads it!
      const existingBeatComparisonByPos = new Map<
        StoryImagePosition,
        ReferenceComparisonResult
      >();
      for (const existingBeat of getTurnStoryImages(targetTurn)) {
        if (existingBeat.referenceComparison) {
          existingBeatComparisonByPos.set(
            existingBeat.position,
            existingBeat.referenceComparison,
          );
        }
      }

      // Mark queued beat slots as pending immediately (non-blocking — prose stays visible)
      mergeTurnBeatImages((byPos) => {
        for (const pos of positionsToRun) {
          const prev = byPos.get(pos);
          byPos.set(pos, {
            id: prev?.id || `${targetTurnId}_${pos}`,
            position: pos,
            ...(prev?.imageData ? { imageData: prev.imageData } : {}),
            ...(prev?.referenceComparison
              ? { referenceComparison: prev.referenceComparison }
              : {}),
            ...(prev?.appliedComparisonPatch
              ? { appliedComparisonPatch: prev.appliedComparisonPatch }
              : {}),
            prompt: prev?.prompt || beatPrompts[pos] || '',
            subject: prev?.subject || STORY_IMAGE_POSITION_META[pos].label,
            status: 'pending',
            error: undefined,
          });
        }
      });

      let successCount = 0;
      let appliedPatchCount = 0;
      let lastError = '';
      let lastSubjectLabel = '';

      try {
        for (let stepIdx = 0; stepIdx < positionsToRun.length; stepIdx += 1) {
          if (controller.signal.aborted) {
            break;
          }
          const pos = positionsToRun[stepIdx];
          const liveState = stateRef.current;
          const resolvedIdx = liveState.turns.findIndex(
            (t) => t.id === targetTurnId,
          );
          if (resolvedIdx === -1) {
            return;
          }

          setGeneratingImageProgress({
            turnId: targetTurnId,
            currentPosition: pos,
            currentIndex: stepIdx + 1,
            total: positionsToRun.length,
            positions: positionsToRun,
          });

          mergeTurnBeatImages((byPos) => {
            const prev = byPos.get(pos);
            byPos.set(pos, {
              id: prev?.id || `${targetTurnId}_${pos}`,
              position: pos,
              ...(prev?.imageData ? { imageData: prev.imageData } : {}),
              ...(prev?.referenceComparison
                ? { referenceComparison: prev.referenceComparison }
                : {}),
              ...(prev?.appliedComparisonPatch
                ? { appliedComparisonPatch: prev.appliedComparisonPatch }
                : {}),
              prompt: prev?.prompt || beatPrompts[pos] || '',
              subject: prev?.subject || STORY_IMAGE_POSITION_META[pos].label,
              status: 'generating',
              error: undefined,
            });
          });

          const turnForBeat = liveState.turns[resolvedIdx] || targetTurn;
          const liveBeatCmp =
            getTurnStoryImages(turnForBeat).find((b) => b.position === pos)
              ?.referenceComparison || existingBeatComparisonByPos.get(pos);
          const res = await generateStoryImage({
            state: liveState,
            turn: turnForBeat,
            storyImageConfig: liveState.storyImage,
            position: pos,
            aiBeatPrompt: beatPrompts[pos],
            existingBeatComparison: liveBeatCmp,
            signal: controller.signal,
            onLog: appendProxyLog,
            onCacheAvatarVisualLock: cacheAvatarVisualLock,
          });

          if (res.aborted || controller.signal.aborted) {
            if (imageAbortControllerRef.current === controller) {
              showBanner('Đã hủy yêu cầu sinh ảnh.');
            }
            return;
          }

          const postIdx = stateRef.current.turns.findIndex(
            (t) => t.id === targetTurnId,
          );
          if (postIdx === -1) {
            return;
          }

          if (!res.ok || !res.imageUrl) {
            lastError =
              res.error ||
              'Không thể sinh ảnh minh họa. Kiểm tra lại cấu hình ComfyUI / Seedream.';
            mergeTurnBeatImages((byPos) => {
              const prev = byPos.get(pos);
              byPos.set(pos, {
                id: prev?.id || `${targetTurnId}_${pos}`,
                position: pos,
                ...(prev?.imageData ? { imageData: prev.imageData } : {}),
                ...(prev?.referenceComparison
                  ? { referenceComparison: prev.referenceComparison }
                  : {}),
                ...(prev?.appliedComparisonPatch
                  ? { appliedComparisonPatch: prev.appliedComparisonPatch }
                  : {}),
                prompt: res.prompt || prev?.prompt || '',
                subject: res.subjectLabel || STORY_IMAGE_POSITION_META[pos].label,
                status: 'error',
                error: lastError,
              });
            });
            continue;
          }

          const oldTurn = stateRef.current.turns[postIdx];
          if (oldTurn) {
            const beatKey = buildTurnMediaKey('story', oldTurn, postIdx, pos);
            revokeMediaKey(beatKey);
            revokeMediaKey(`inline:${beatKey}`);
            const oldBeat = getTurnStoryImages(oldTurn).find(
              (b) => b.position === pos,
            );
            if (oldBeat?.imageData && isMediaRef(oldBeat.imageData)) {
              revokeMediaKey(extractMediaKey(oldBeat.imageData));
            }
            if (pos === 'opening') {
              const legacyKey = buildTurnMediaKey('story', oldTurn, postIdx);
              revokeMediaKey(legacyKey);
              revokeMediaKey(`inline:${legacyKey}`);
              if (oldTurn.storyImageData && isMediaRef(oldTurn.storyImageData)) {
                revokeMediaKey(extractMediaKey(oldTurn.storyImageData));
              }
            }
          }

          mergeTurnBeatImages((byPos) => {
            byPos.set(pos, {
              id: `${targetTurnId}_${pos}`,
              position: pos,
              imageData: res.imageUrl,
              prompt: res.prompt,
              subject: res.subjectLabel,
              status: 'done',
              error: undefined,
              ...(res.appliedComparisonPatch
                ? { appliedComparisonPatch: res.appliedComparisonPatch }
                : {}),
            });
          });
          successCount += 1;
          if (res.appliedComparisonPatch) {
            appliedPatchCount += 1;
          }
          lastSubjectLabel = res.subjectLabel;
        }

        if (controller.signal.aborted) {
          return;
        }

        const finalIdx = stateRef.current.turns.findIndex(
          (t) => t.id === targetTurnId,
        );
        const pageLabel = finalIdx >= 0 ? finalIdx + 1 : turnIndex + 1;
        const patchSuffix =
          appliedPatchCount > 0
            ? ' (đã nạp chỉnh sửa từ kết quả đối chiếu vào prompt)'
            : '';

        if (successCount === 0) {
          showBanner(
            lastError ||
              'Không thể sinh ảnh minh họa. Kiểm tra lại cấu hình tạo ảnh.',
            'err',
          );
        } else if (positionsToRun.length === 1) {
          showBanner(
            `Đã sinh ảnh cho Trang ${pageLabel} (${lastSubjectLabel || STORY_IMAGE_POSITION_META[positionsToRun[0]].label})${patchSuffix}.`,
          );
        } else if (successCount < positionsToRun.length) {
          showBanner(
            `Đã sinh ${successCount}/${positionsToRun.length} khung ảnh cho Trang ${pageLabel}${patchSuffix}. Bạn có thể bấm Thử lại trên khung bị lỗi.`,
          );
        } else {
          showBanner(
            `Đã sinh trọn bộ ${successCount} khung ảnh (Đầu · Giữa · Cuối) cho Trang ${pageLabel}${patchSuffix}.`,
          );
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          const msg =
            err instanceof Error
              ? err.message
              : String(err || 'Lỗi không xác định');
          appendProxyLog(`[Ảnh truyện] Lỗi bất ngờ: ${msg}`);
          showBanner(`Lỗi sinh ảnh minh họa: ${msg}`, 'err');
        }
      } finally {
        // Clear any leftover pending/generating statuses on abort or error (only if no newer run superseded us)
        if (
          !imageAbortControllerRef.current ||
          imageAbortControllerRef.current === controller
        ) {
          mergeTurnBeatImages((byPos) => {
            for (const [pos, item] of byPos.entries()) {
              if (item.status === 'pending' || item.status === 'generating') {
                if (item.imageData) {
                  byPos.set(pos, { ...item, status: 'done', error: undefined });
                } else {
                  byPos.delete(pos);
                }
              }
            }
          });
          if (imageAbortControllerRef.current === controller) {
            imageAbortControllerRef.current = null;
          }
          setIsGeneratingImage(false);
          setGeneratingImageTurnIdx(null);
          setGeneratingImageTurnId(null);
          setGeneratingImageProgress(null);
        }
      }
    },
    [
      abortBgPortraitBatchAndClean,
      appendProxyLog,
      cacheAvatarVisualLock,
      showBanner,
      updateTurnsWithCompanionSync,
    ],
  );

  const handleClearTurnStoryImage = useCallback(
    (turnIndex: number, position?: StoryImagePosition) => {
      const targetTurn = stateRef.current.turns[turnIndex];
      if (targetTurn) {
        const existingBeats = getTurnStoryImages(targetTurn);
        if (position) {
          const beatKey = buildTurnMediaKey(
            'story',
            targetTurn,
            turnIndex,
            position,
          );
          revokeMediaKey(`inline:${beatKey}`);
          const targetBeat = existingBeats.find((b) => b.position === position);
          if (targetBeat?.imageData && isMediaRef(targetBeat.imageData)) {
            void deleteMediaBlob(extractMediaKey(targetBeat.imageData));
          } else {
            revokeMediaKey(beatKey);
          }
          if (position === 'opening' && targetTurn.storyImageData) {
            const legacyKey = buildTurnMediaKey('story', targetTurn, turnIndex);
            revokeMediaKey(`inline:${legacyKey}`);
            if (
              isMediaRef(targetTurn.storyImageData) &&
              targetTurn.storyImageData !== targetBeat?.imageData
            ) {
              void deleteMediaBlob(extractMediaKey(targetTurn.storyImageData));
            } else {
              revokeMediaKey(legacyKey);
            }
          }
        } else {
          for (const beat of existingBeats) {
            const beatKey = buildTurnMediaKey(
              'story',
              targetTurn,
              turnIndex,
              beat.position,
            );
            revokeMediaKey(`inline:${beatKey}`);
            if (beat.imageData && isMediaRef(beat.imageData)) {
              void deleteMediaBlob(extractMediaKey(beat.imageData));
            } else {
              revokeMediaKey(beatKey);
            }
          }
          const key = buildTurnMediaKey('story', targetTurn, turnIndex);
          revokeMediaKey(`inline:${key}`);
          if (targetTurn.storyImageData && isMediaRef(targetTurn.storyImageData)) {
            void deleteMediaBlob(extractMediaKey(targetTurn.storyImageData));
          } else {
            revokeMediaKey(key);
          }
        }
      }
      updateTurnsWithCompanionSync((turns) =>
        turns.map((t, i) => {
          if (i !== turnIndex) return t;
          if (!position) {
            return {
              ...t,
              storyImageData: undefined,
              storyImagePrompt: undefined,
              storyImageSubject: undefined,
              storyImages: undefined,
            };
          }
          const remaining = getTurnStoryImages(t).filter(
            (b) => b.position !== position,
          );
          const primary =
            remaining.find((b) => b.position === 'opening' && b.imageData) ||
            remaining.find((b) => Boolean(b.imageData));
          return {
            ...t,
            storyImages: remaining.length > 0 ? remaining : undefined,
            storyImageData: primary?.imageData,
            storyImagePrompt: primary?.prompt,
            storyImageSubject: primary?.subject,
          };
        }),
      );
    },
    [updateTurnsWithCompanionSync],
  );


  const updatePortraitBankWithCompanionSync = useCallback(
    (updater: (prev: PortraitBankConfig) => PortraitBankConfig) => {
      const prev = stateRef.current;
      const prevBank = prev.portraitBank || createDefaultPortraitBank();
      const nextBank = updater(prevBank);
      const compKey = activeStoryCompanionIdRef.current || '';
      const nextCompPortraits = compKey
        ? { ...(prev.companionPortraits || {}), [compKey]: nextBank }
        : prev.companionPortraits || {};

      // 2-way sync: mirror manual portrait profile edits back into matching active Companion NPCs
      let nextCompanions = prev.companions;
      if (compKey && Array.isArray(prev.companions) && prev.companions.length) {
        const prevById = new Map(
          (prevBank.portraits || []).map((p) => [p.id, p]),
        );
        const changedPortraits: Array<{
          prevPortrait?: CharacterPortrait;
          nextPortrait: CharacterPortrait;
        }> = [];
        for (const np of nextBank.portraits || []) {
          if (np.isMc) continue;
          const op = prevById.get(np.id);
          if (!op) continue;
          const roleChanged = (op.role || '') !== (np.role || '');
          const profileChanged =
            (op.name || '') !== (np.name || '') ||
            roleChanged ||
            (op.age || '') !== (np.age || '') ||
            (op.birthday || '') !== (np.birthday || '') ||
            (op.fashionStyle || '') !== (np.fashionStyle || '') ||
            (op.appearance || '') !== (np.appearance || '') ||
            (op.personality || '') !== (np.personality || '') ||
            (op.relationships || '') !== (np.relationships || '') ||
            (op.signature || '') !== (np.signature || '');
          if (
            roleChanged ||
            (profileChanged && (np.profileManual || np.appearanceManual))
          ) {
            changedPortraits.push({ prevPortrait: op, nextPortrait: np });
          }
        }

        if (changedPortraits.length > 0) {
          let compTouched = false;
          nextCompanions = prev.companions.map((comp) => {
            if (comp.id !== compKey) return comp;
            let npcsTouched = false;
            const updatedNpcs = (comp.npcs || []).map((npc) => {
              const npcKey = normalizeCharacterKey(npc.name);
              const match = changedPortraits.find(({ prevPortrait, nextPortrait }) => {
                if (nextPortrait.npcId && npc.id === nextPortrait.npcId) return true;
                if (prevPortrait?.npcId && npc.id === prevPortrait.npcId) return true;
                const oldKey = prevPortrait
                  ? normalizeCharacterKey(prevPortrait.name)
                  : '';
                const newKey = normalizeCharacterKey(nextPortrait.name);
                return (
                  (Boolean(oldKey) && npcKey === oldKey) ||
                  (Boolean(newKey) && npcKey === newKey)
                );
              });
              if (!match) return npc;
              const p = match.nextPortrait;
              npcsTouched = true;
              const nextDesc = [
                p.appearance?.trim(),
                p.fashionStyle?.trim() ? `Style: ${p.fashionStyle.trim()}` : '',
                p.personality?.trim(),
                p.relationships?.trim(),
                p.signature?.trim(),
              ]
                .filter(Boolean)
                .join(' · ')
                .slice(0, 260);
              return {
                ...npc,
                name: p.name.trim() || npc.name,
                role: p.role.trim() || npc.role,
                age: p.age?.trim() || undefined,
                birthday: p.birthday?.trim() || undefined,
                fashionStyle: p.fashionStyle?.trim() || undefined,
                appearance: p.appearance.trim() || undefined,
                personality: p.personality?.trim() || undefined,
                relationships: p.relationships?.trim() || undefined,
                signature: p.signature?.trim() || undefined,
                desc: nextDesc || npc.desc,
                profileManual: Boolean(p.profileManual || p.appearanceManual),
              };
            });
            if (!npcsTouched) return comp;
            compTouched = true;
            return { ...comp, npcs: updatedNpcs };
          });
          if (!compTouched) {
            nextCompanions = prev.companions;
          }
        }
      }

      // 2-way avatar sync between Portrait Bank (Ảnh NV/NPC) and Showbiz Phone
      const prevPhone = prev.showbizPhone || createDefaultShowbizPhoneState();
      const twoWay = syncAvatarsTwoWayBetweenPortraitBankAndPhone(
        nextBank,
        prevPhone,
      );
      if (
        nextBank === prevBank &&
        nextCompanions === prev.companions &&
        !twoWay.bankChanged &&
        !twoWay.phoneChanged
      ) {
        return;
      }

      const syncedBank = twoWay.bankChanged ? twoWay.portraitBank : nextBank;
      const syncedPhone = twoWay.phoneChanged ? twoWay.phone : prev.showbizPhone;
      const nextCompPortraitsSynced = compKey
        ? { ...(prev.companionPortraits || {}), [compKey]: syncedBank }
        : nextCompPortraits;
      const nextCompPhonesSynced =
        twoWay.phoneChanged && compKey && syncedPhone
          ? { ...(prev.companionPhones || {}), [compKey]: syncedPhone }
          : prev.companionPhones;
      const nextSlotsSynced =
        prev.activeSlotId && (twoWay.bankChanged || twoWay.phoneChanged)
          ? (prev.slots || []).map((slot) =>
              slot.id === prev.activeSlotId
                ? {
                    ...slot,
                    portraitBank: syncedBank,
                    ...(syncedPhone ? { showbizPhone: syncedPhone } : {}),
                  }
                : slot,
            )
          : prev.slots;

      const nextSnapshot: ArkState = {
        ...prev,
        companions: nextCompanions,
        portraitBank: syncedBank,
        companionPortraits: nextCompPortraitsSynced,
        ...(syncedPhone ? { showbizPhone: syncedPhone } : {}),
        ...(nextCompPhonesSynced ? { companionPhones: nextCompPhonesSynced } : {}),
        slots: nextSlotsSynced,
      };
      const didDeletePortrait =
        (syncedBank.portraits || []).length < (prevBank.portraits || []).length;
      const prevImgCount = (prevBank.portraits || []).filter((p) =>
        Boolean(p.imageData && p.imageData.trim()),
      ).length;
      const nextImgCount = (syncedBank.portraits || []).filter((p) =>
        Boolean(p.imageData && p.imageData.trim()),
      ).length;
      const didUpdatePortraitImage =
        nextImgCount !== prevImgCount || twoWay.bankChanged || twoWay.phoneChanged;

      stateRef.current = nextSnapshot;
      setState((cur) => ({
        ...cur,
        companions: nextCompanions,
        portraitBank: syncedBank,
        companionPortraits: compKey
          ? { ...(cur.companionPortraits || {}), [compKey]: syncedBank }
          : cur.companionPortraits || {},
        ...(syncedPhone ? { showbizPhone: syncedPhone } : {}),
        ...(twoWay.phoneChanged && compKey && syncedPhone
          ? {
              companionPhones: {
                ...(cur.companionPhones || {}),
                [compKey]: syncedPhone,
              },
            }
          : {}),
        slots:
          cur.activeSlotId && (twoWay.bankChanged || twoWay.phoneChanged)
            ? (cur.slots || []).map((slot) =>
                slot.id === cur.activeSlotId
                  ? {
                      ...slot,
                      portraitBank: syncedBank,
                      ...(syncedPhone ? { showbizPhone: syncedPhone } : {}),
                    }
                  : slot,
              )
            : cur.slots,
      }));

      if (didDeletePortrait || didUpdatePortraitImage) {
        flushPersistNow(
          nextSnapshot,
          didDeletePortrait ? 'delete_portrait' : 'portrait_avatar_sync',
        );
      }
    },
    [flushPersistNow],
  );

  const syncVividUpdatesToCompanionNpcs = useCallback(
    (
      updatesByNameKey: Map<
        string,
        {
          role?: string;
          age?: string;
          birthday?: string;
          fashionStyle?: string;
          personality?: string;
          appearance?: string;
          relationships?: string;
          signature?: string;
        }
      >,
      forceManual: boolean,
    ) => {
      if (!updatesByNameKey.size) return;
      setState((prev) => {
        const activeId = prev.activeCompanionId;
        if (!activeId) return prev;
        let touched = false;
        const nextCompanions = prev.companions.map((comp) => {
          if (comp.id !== activeId) return comp;
          const nextNpcs = (comp.npcs || []).map((npc) => {
            const key = normalizeCharacterKey(npc.name);
            const hit = updatesByNameKey.get(key);
            if (!hit) return npc;
            if (npc.profileManual && !forceManual) return npc;
            const nextRole =
              !npc.role || npc.role === 'NPC' || npc.role === 'Nhân vật đồng nhân' || npc.role === 'Đồng nhân'
                ? hit.role || npc.role
                : npc.role;
            const nextAge = forceManual
              ? hit.age || npc.age
              : npc.age?.trim() || hit.age || undefined;
            const nextBirthday = forceManual
              ? hit.birthday || npc.birthday
              : npc.birthday?.trim() || hit.birthday || undefined;
            const nextFashion = forceManual
              ? hit.fashionStyle || npc.fashionStyle
              : npc.fashionStyle?.trim() || hit.fashionStyle || undefined;
            const nextPersonality = forceManual
              ? hit.personality || npc.personality
              : npc.personality?.trim() || hit.personality || undefined;
            const nextAppearance = forceManual
              ? hit.appearance || npc.appearance
              : npc.appearance?.trim() || hit.appearance || undefined;
            const nextRelationships = forceManual
              ? hit.relationships || npc.relationships
              : npc.relationships?.trim() || hit.relationships || undefined;
            const nextSignature = forceManual
              ? hit.signature || npc.signature
              : npc.signature?.trim() || hit.signature || undefined;
            const nextDesc =
              npc.desc?.trim() ||
              [
                nextAppearance,
                nextFashion ? `Style: ${nextFashion}` : '',
                nextPersonality,
                nextRelationships,
                nextSignature,
              ]
                .filter(Boolean)
                .join(' · ')
                .slice(0, 260);
            touched = true;
            return {
              ...npc,
              role: nextRole,
              desc: nextDesc,
              ...(nextAge ? { age: nextAge } : {}),
              ...(nextBirthday ? { birthday: nextBirthday } : {}),
              ...(nextFashion ? { fashionStyle: nextFashion } : {}),
              ...(nextPersonality ? { personality: nextPersonality } : {}),
              ...(nextAppearance ? { appearance: nextAppearance } : {}),
              ...(nextRelationships ? { relationships: nextRelationships } : {}),
              ...(nextSignature ? { signature: nextSignature } : {}),
              ...(forceManual ? { profileManual: false } : {}),
            };
          });
          return { ...comp, npcs: nextNpcs };
        });
        return touched ? { ...prev, companions: nextCompanions } : prev;
      });
    },
    [],
  );

  const enrichPortraitsAppearances = useCallback(
    async (options?: {
      portraitIds?: string[];
      forceManual?: boolean;
      silent?: boolean;
      turnIndex?: number;
      stateOverride?: ArkState;
      signal?: AbortSignal;
      timeoutMs?: number;
    }) => {
      const workingState = options?.stateOverride || stateRef.current;
      const forceManual = Boolean(options?.forceManual);
      const silent = Boolean(options?.silent);
      const activeComp = getStoryBoundCompanionFromState(workingState);
      const cleanStoryText = collectCleanStoryExcerpt(
        workingState,
        options?.turnIndex,
      );
      const cleanUserText = collectCleanUserExcerpt(
        workingState,
        options?.turnIndex,
      );

      const allPortraits = workingState.portraitBank?.portraits || [];
      const targetList = options?.portraitIds?.length
        ? allPortraits.filter(
            (p) =>
              options.portraitIds!.includes(p.id) &&
              (forceManual || !p.aiAutoEnrichLocked),
          )
        : allPortraits.filter(
            (p) =>
              !p.aiAutoEnrichLocked &&
              (forceManual || !p.appearanceManual || !p.profileManual),
          );

      if (!targetList.length) {
        if (!silent) {
          showBanner(
            'Không có nhân vật nào cần làm sinh động hồ sơ (các mục đã sửa thủ công hoặc đang tạm khóa AI được giữ nguyên).',
          );
        }
        return;
      }

      const targetIds = targetList.map((p) => p.id);
      if (!options?.portraitIds?.length) setIsEnrichingAppearances(true);
      setEnrichingAppearanceIds((prev) =>
        Array.from(new Set([...prev, ...targetIds])),
      );

      try {
      // Step 1: Instant local 3-tier resolution (a) Companion -> (b) Story visual cues -> (c) Built-in vivid celebrity profiles
      const localUpdates = new Map<
        string,
        {
          role?: string;
          age?: string;
          birthday?: string;
          fashionStyle?: string;
          personality?: string;
          appearance: string;
          relationships?: string;
          signature?: string;
          source: 'companion' | 'story' | 'celebrity' | 'combined' | 'none';
        }
      >();
      // Audit & migrate 'Ngữ cảnh xuất hiện' -> concise solo pose & expression per character
      const auditedSnippetMap = new Map<string, string | undefined>();
      let snippetAuditChangedCount = 0;
      for (const p of targetList) {
        const rawSnip = (p.contextSnippet || '').trim();
        let nextSnip: string | undefined;
        if (rawSnip && isSoloPoseExpressionSnippet(rawSnip)) {
          nextSnip = rawSnip;
        } else {
          const fromTurns = extractBestCharacterContextFromTurns(
            workingState.turns || [],
            p.name,
            options?.turnIndex ?? workingState.currentPage,
            undefined,
            180,
            {
              role: p.role,
              personality: p.personality,
              signature: p.signature,
              appearance: p.appearance,
              isMc: p.isMc,
            },
          );
          nextSnip =
            fromTurns ||
            sanitizeLegacyContextSnippetForPortrait(p, [p.role, p.signature]);
        }
        auditedSnippetMap.set(p.id, nextSnip);
        if ((rawSnip || undefined) !== nextSnip) {
          snippetAuditChangedCount += 1;
        }
      }

      for (const p of targetList) {
        if (p.aiAutoEnrichLocked && !forceManual) continue;
        const allowApp = forceManual || !p.appearanceManual;
        const allowVivid = forceManual || !p.profileManual;
        if (!allowApp && !allowVivid) continue;
        const auditedSnip = auditedSnippetMap.get(p.id) || '';
        const effectiveStoryText =
          auditedSnip && !cleanStoryText.includes(auditedSnip)
            ? `${auditedSnip}\n${cleanStoryText}`.trim()
            : cleanStoryText;
        const resolved = resolveLocalVividNpcProfile({
          name: p.name,
          isMc: p.isMc,
          comp: activeComp,
          cleanStoryText: effectiveStoryText,
          storyClock: workingState.memory?.storyClock,
        });
        if (
          resolved.appearance ||
          resolved.personality ||
          resolved.relationships ||
          resolved.signature ||
          resolved.role ||
          resolved.age ||
          resolved.birthday ||
          resolved.fashionStyle
        ) {
          localUpdates.set(p.id, {
            role: resolved.role || undefined,
            age: resolved.age || undefined,
            birthday: resolved.birthday || undefined,
            fashionStyle: resolved.fashionStyle || undefined,
            personality: resolved.personality || undefined,
            appearance: resolved.appearance,
            relationships: resolved.relationships || undefined,
            signature: resolved.signature || undefined,
            source: resolved.source,
          });
        }
      }

      if (localUpdates.size > 0 || snippetAuditChangedCount > 0) {
        const compSyncMap = new Map<
          string,
          {
            role?: string;
            age?: string;
            birthday?: string;
            fashionStyle?: string;
            personality?: string;
            appearance?: string;
            relationships?: string;
            signature?: string;
          }
        >();
        updatePortraitBankWithCompanionSync((prev) => ({
          ...prev,
          portraits: (prev.portraits || []).map((p) => {
            const hasAuditedSnippet = auditedSnippetMap.has(p.id);
            const auditedSnip = hasAuditedSnippet
              ? auditedSnippetMap.get(p.id)
              : p.contextSnippet;
            const u = localUpdates.get(p.id);
            if (!u) {
              if (hasAuditedSnippet && auditedSnip !== p.contextSnippet) {
                return {
                  ...p,
                  contextSnippet: auditedSnip,
                  updatedAt: Date.now(),
                };
              }
              return p;
            }
            if (p.aiAutoEnrichLocked && !forceManual) {
              if (hasAuditedSnippet && auditedSnip !== p.contextSnippet) {
                return {
                  ...p,
                  contextSnippet: auditedSnip,
                };
              }
              return p;
            }
            const allowApp = forceManual || !p.appearanceManual;
            const allowVivid = forceManual || !p.profileManual;
            const nextAge = allowVivid
              ? forceManual
                ? u.age || p.age
                : p.age?.trim() || u.age
              : p.age;
            const nextBirthday = allowVivid
              ? forceManual
                ? u.birthday || p.birthday
                : p.birthday?.trim() || u.birthday
              : p.birthday;
            const nextFashion = allowVivid
              ? forceManual
                ? u.fashionStyle || p.fashionStyle
                : p.fashionStyle?.trim() || u.fashionStyle
              : p.fashionStyle;
            const nextAppearance = allowApp
              ? forceManual
                ? u.appearance || p.appearance
                : p.appearance?.trim()
                  ? u.source === 'story' || u.source === 'combined'
                    ? u.appearance
                    : p.appearance
                  : u.appearance || p.appearance
              : p.appearance;
            const nextPersonality = allowVivid
              ? forceManual
                ? u.personality || p.personality
                : p.personality?.trim() || u.personality
              : p.personality;
            const nextRelationships = allowVivid
              ? forceManual
                ? u.relationships || p.relationships
                : p.relationships?.trim() || u.relationships
              : p.relationships;
            const nextSignature = allowVivid
              ? forceManual
                ? u.signature || p.signature
                : p.signature?.trim() || u.signature
              : p.signature;
            if (!p.isMc) {
              compSyncMap.set(normalizeCharacterKey(p.name), {
                role: u.role,
                age: nextAge,
                birthday: nextBirthday,
                fashionStyle: nextFashion,
                personality: nextPersonality,
                appearance: nextAppearance,
                relationships: nextRelationships,
                signature: nextSignature,
              });
            }
            return {
              ...p,
              role: p.role || u.role || p.role,
              ...(nextAge ? { age: nextAge } : {}),
              ...(nextBirthday ? { birthday: nextBirthday } : {}),
              ...(nextFashion ? { fashionStyle: nextFashion } : {}),
              appearance: nextAppearance,
              ...(nextPersonality ? { personality: nextPersonality } : {}),
              ...(nextRelationships ? { relationships: nextRelationships } : {}),
              ...(nextSignature ? { signature: nextSignature } : {}),
              contextSnippet: auditedSnip,
              appearanceManual: forceManual ? false : p.appearanceManual,
              profileManual: forceManual ? false : p.profileManual,
              updatedAt: Date.now(),
            };
          }),
        }));
        if (compSyncMap.size > 0) {
          syncVividUpdatesToCompanionNpcs(compSyncMap, forceManual);
        }
      }

      // Step 2: AI Proxy enrichment (synthesizes all 8 vivid fields grounded in actual story + celebrity/character knowledge + story clock, never forcing MC when absent)
      const hasProxy = Boolean((workingState.config?.proxyUrl || '').trim());
      let aiUpdatedCount = 0;

      if (hasProxy) {
        const aiTargets = targetList
          .filter((p) => {
            if (p.aiAutoEnrichLocked && !forceManual) return false;
            const allowApp = forceManual || !p.appearanceManual;
            const allowVivid = forceManual || !p.profileManual;
            if (!allowApp && !allowVivid) return false;
            if (forceManual) return true;
            const missingAnyField =
              !p.age?.trim() ||
              !p.birthday?.trim() ||
              !p.fashionStyle?.trim() ||
              !p.appearance?.trim() ||
              !p.personality?.trim() ||
              !p.relationships?.trim() ||
              !p.signature?.trim();
            return (
              missingAnyField ||
              Boolean(cleanStoryText) ||
              Boolean(auditedSnippetMap.get(p.id))
            );
          })
          .map((p) => {
            const loc = localUpdates.get(p.id);
            return {
              id: p.id,
              name: p.name,
              isMc: p.isMc,
              role: p.role,
              currentAge: loc?.age || p.age || '',
              currentBirthday: loc?.birthday || p.birthday || '',
              currentFashionStyle: loc?.fashionStyle || p.fashionStyle || '',
              currentAppearance: loc?.appearance || p.appearance || '',
              currentPersonality: loc?.personality || p.personality || '',
              currentRelationships: loc?.relationships || p.relationships || '',
              currentSignature: loc?.signature || p.signature || '',
              sceneContext: auditedSnippetMap.get(p.id) || '',
            };
          });

        if (aiTargets.length > 0 && !options?.signal?.aborted) {
          const aiRes = await enrichVividNpcProfilesWithAi({
            state: workingState,
            targets: aiTargets,
            cleanStoryText,
            cleanUserText,
            signal: options?.signal,
            timeoutMs: options?.timeoutMs,
            onLog: appendProxyLog,
          });

          if (aiRes.ok && Object.keys(aiRes.results).length > 0) {
            const targetIdSet = new Set(aiTargets.map((t) => t.id));
            const compSyncMap = new Map<
              string,
              {
                role?: string;
                age?: string;
                birthday?: string;
                fashionStyle?: string;
                personality?: string;
                appearance?: string;
                relationships?: string;
                signature?: string;
              }
            >();

            updatePortraitBankWithCompanionSync((prev) => ({
              ...prev,
              portraits: (prev.portraits || []).map((p) => {
                if (!targetIdSet.has(p.id)) return p;
                if (p.aiAutoEnrichLocked && !forceManual) return p;
                const allowApp = forceManual || !p.appearanceManual;
                const allowVivid = forceManual || !p.profileManual;
                if (!allowApp && !allowVivid) return p;
                const hit = aiRes.results[normalizeCharacterKey(p.name)];
                if (!hit) return p;
                aiUpdatedCount += 1;
                const nextRole =
                  p.role &&
                  p.role !== 'NPC' &&
                  p.role !== 'NPC trong truyện' &&
                  p.role !== 'NPC đồng nhân'
                    ? p.role
                    : hit.role || p.role;
                const nextAge = allowVivid
                  ? hit.age || p.age
                  : p.age;
                const nextBirthday = allowVivid
                  ? hit.birthday || p.birthday
                  : p.birthday;
                const nextFashion = allowVivid
                  ? hit.fashionStyle || p.fashionStyle
                  : p.fashionStyle;
                const nextAppearance = allowApp
                  ? hit.appearance || p.appearance
                  : p.appearance;
                const nextPersonality = allowVivid
                  ? hit.personality || p.personality
                  : p.personality;
                const nextRelationships = allowVivid
                  ? hit.relationships || p.relationships
                  : p.relationships;
                const nextSignature = allowVivid
                  ? hit.signature || p.signature
                  : p.signature;
                if (!p.isMc) {
                  compSyncMap.set(normalizeCharacterKey(p.name), {
                    role: nextRole,
                    age: nextAge,
                    birthday: nextBirthday,
                    fashionStyle: nextFashion,
                    personality: nextPersonality,
                    appearance: nextAppearance,
                    relationships: nextRelationships,
                    signature: nextSignature,
                  });
                }
                const nextPoseSnippet = allowVivid
                  ? hit.poseExpression ||
                    sanitizeLegacyContextSnippetForPortrait(
                      {
                        ...p,
                        role: nextRole,
                        personality: nextPersonality,
                        appearance: nextAppearance,
                        signature: nextSignature,
                      },
                      [nextRole, nextSignature],
                    )
                  : p.contextSnippet;
                return {
                  ...p,
                  role: nextRole,
                  ...(nextAge ? { age: nextAge } : {}),
                  ...(nextBirthday ? { birthday: nextBirthday } : {}),
                  ...(nextFashion ? { fashionStyle: nextFashion } : {}),
                  appearance: nextAppearance,
                  ...(nextPersonality ? { personality: nextPersonality } : {}),
                  ...(nextRelationships
                    ? { relationships: nextRelationships }
                    : {}),
                  ...(nextSignature ? { signature: nextSignature } : {}),
                  contextSnippet: nextPoseSnippet || undefined,
                  appearanceManual: forceManual ? false : p.appearanceManual,
                  profileManual: forceManual ? false : p.profileManual,
                  updatedAt: Date.now(),
                };
              }),
            }));
            syncVividUpdatesToCompanionNpcs(compSyncMap, forceManual);
          }
        }
      }

      if (!silent) {
        const totalUpdated = Math.max(aiUpdatedCount, localUpdates.size);
        if (totalUpdated > 0) {
          showBanner(
            `Đã làm sinh động hồ sơ cho ${totalUpdated} nhân vật (giữ nguyên các phần bạn đã chỉnh thủ công).`,
          );
        } else if (!hasProxy) {
          showBanner(
            'Đã kiểm tra hồ sơ cục bộ. Cấu hình Proxy API để AI làm sinh động đầy đủ tuổi tác, style ăn mặc, tính cách và ngoại hình.',
          );
        } else {
          showBanner('Đã kiểm tra và cập nhật hồ sơ nhân vật.');
        }
      }
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : String(err || 'Lỗi không xác định');
        appendProxyLog(`[Hồ sơ NV] Lỗi làm sinh động hồ sơ: ${msg}`);
        if (!silent) {
          showBanner(`Lỗi làm sinh động hồ sơ nhân vật: ${msg}`, 'err');
        }
      } finally {
        if (!options?.portraitIds?.length) setIsEnrichingAppearances(false);
        setEnrichingAppearanceIds((prev) =>
          prev.filter((id) => !targetIds.includes(id)),
        );
      }
    },
    [
      appendProxyLog,
      showBanner,
      syncVividUpdatesToCompanionNpcs,
      updatePortraitBankWithCompanionSync,
    ],
  );

  const enrichCompanionNpcs = useCallback(
    async (options?: { npcIds?: string[]; forceManual?: boolean }) => {
      const workingState = stateRef.current;
      const forceManual = Boolean(options?.forceManual);
      const activeComp = getActiveCompanionFromState(workingState);
      const allNpcs = activeComp?.npcs || [];
      if (!allNpcs.length) {
        showBanner('Chưa có NPC đồng nhân nào để làm sinh động.', 'err');
        return;
      }

      const targetList = options?.npcIds?.length
        ? allNpcs.filter((n) => options.npcIds!.includes(n.id))
        : allNpcs.filter(
            (n) =>
              forceManual ||
              !n.profileManual ||
              !n.age?.trim() ||
              !n.birthday?.trim() ||
              !n.fashionStyle?.trim() ||
              !n.personality?.trim() ||
              !n.appearance?.trim(),
          );

      if (!targetList.length) {
        showBanner(
          'Tất cả NPC đã có hồ sơ thủ công hoàn chỉnh. Bấm "Làm sinh động" trên từng NPC nếu muốn làm mới.',
        );
        return;
      }

      const targetIds = targetList.map((n) => n.id);
      if (!options?.npcIds?.length) setIsEnrichingAllNpcs(true);
      setEnrichingNpcIds((prev) => Array.from(new Set([...prev, ...targetIds])));

      try {
      const cleanStoryText = collectCleanStoryExcerpt(workingState);
      const cleanUserText = collectCleanUserExcerpt(workingState);

      // Step 1: Instant local vivid profile resolution
      const localMap = new Map<
        string,
        {
          role?: string;
          age?: string;
          birthday?: string;
          fashionStyle?: string;
          personality?: string;
          appearance?: string;
          relationships?: string;
          signature?: string;
        }
      >();
      for (const npc of targetList) {
        const resolved = resolveLocalVividNpcProfile({
          name: npc.name,
          isMc: false,
          comp: activeComp,
          cleanStoryText,
          storyClock: workingState.memory?.storyClock,
        });
        if (
          resolved.appearance ||
          resolved.personality ||
          resolved.relationships ||
          resolved.signature ||
          resolved.age ||
          resolved.birthday ||
          resolved.fashionStyle
        ) {
          localMap.set(normalizeCharacterKey(npc.name), {
            role: resolved.role || undefined,
            age: resolved.age || undefined,
            birthday: resolved.birthday || undefined,
            fashionStyle: resolved.fashionStyle || undefined,
            personality: resolved.personality || undefined,
            appearance: resolved.appearance || undefined,
            relationships: resolved.relationships || undefined,
            signature: resolved.signature || undefined,
          });
        }
      }
      if (localMap.size > 0) {
        syncVividUpdatesToCompanionNpcs(localMap, forceManual);
        updatePortraitBankWithCompanionSync((prev) => ({
          ...prev,
          portraits: (prev.portraits || []).map((p) => {
            if (p.isMc) return p;
            if (p.aiAutoEnrichLocked && !forceManual) return p;
            const hit = localMap.get(normalizeCharacterKey(p.name));
            if (!hit) return p;
            const allowApp = forceManual || !p.appearanceManual;
            const allowVivid = forceManual || !p.profileManual;
            return {
              ...p,
              role: p.role || hit.role || p.role,
              ...(allowVivid && (forceManual ? hit.age : !p.age?.trim() && hit.age)
                ? { age: hit.age }
                : {}),
              ...(allowVivid &&
              (forceManual ? hit.birthday : !p.birthday?.trim() && hit.birthday)
                ? { birthday: hit.birthday }
                : {}),
              ...(allowVivid &&
              (forceManual
                ? hit.fashionStyle
                : !p.fashionStyle?.trim() && hit.fashionStyle)
                ? { fashionStyle: hit.fashionStyle }
                : {}),
              appearance: allowApp
                ? forceManual
                  ? hit.appearance || p.appearance
                  : p.appearance || hit.appearance || ''
                : p.appearance,
              ...(allowVivid && hit.personality && (forceManual || !p.personality?.trim())
                ? { personality: hit.personality }
                : {}),
              ...(allowVivid && hit.relationships && (forceManual || !p.relationships?.trim())
                ? { relationships: hit.relationships }
                : {}),
              ...(allowVivid && hit.signature && (forceManual || !p.signature?.trim())
                ? { signature: hit.signature }
                : {}),
              updatedAt: Date.now(),
            };
          }),
        }));
      }

      // Step 2: AI enrichment via Proxy API
      const hasProxy = Boolean((workingState.config?.proxyUrl || '').trim());
      let aiUpdatedCount = 0;

      if (hasProxy) {
        const aiTargets = targetList.map((npc) => {
          const loc = localMap.get(normalizeCharacterKey(npc.name));
          return {
            id: npc.id,
            name: npc.name,
            isMc: false,
            role: npc.role || 'NPC',
            currentAge: npc.age || loc?.age || '',
            currentBirthday: npc.birthday || loc?.birthday || '',
            currentFashionStyle: npc.fashionStyle || loc?.fashionStyle || '',
            currentAppearance:
              npc.appearance || loc?.appearance || npc.desc || '',
            currentPersonality: npc.personality || loc?.personality || '',
            currentRelationships: npc.relationships || loc?.relationships || '',
            currentSignature: npc.signature || loc?.signature || '',
          };
        });

        const aiRes = await enrichVividNpcProfilesWithAi({
          state: workingState,
          targets: aiTargets,
          cleanStoryText,
          cleanUserText,
          onLog: appendProxyLog,
        });

        if (aiRes.ok && Object.keys(aiRes.results).length > 0) {
          const aiMap = new Map<
            string,
            {
              role?: string;
              age?: string;
              birthday?: string;
              fashionStyle?: string;
              personality?: string;
              appearance?: string;
              relationships?: string;
              signature?: string;
            }
          >();
          for (const [k, v] of Object.entries(aiRes.results)) {
            aiMap.set(k, v);
          }
          aiUpdatedCount = aiMap.size;
          syncVividUpdatesToCompanionNpcs(aiMap, forceManual);

          // Mirror vivid updates straight into Portrait Bank too (respecting manual edits unless forced)
          updatePortraitBankWithCompanionSync((prev) => ({
            ...prev,
            portraits: (prev.portraits || []).map((p) => {
              if (p.isMc) return p;
              if (p.aiAutoEnrichLocked && !forceManual) return p;
              const hit = aiMap.get(normalizeCharacterKey(p.name));
              if (!hit) return p;
              const allowApp = forceManual || !p.appearanceManual;
              const allowVivid = forceManual || !p.profileManual;
              return {
                ...p,
                role: p.role || hit.role || p.role,
                ...(allowVivid && hit.age ? { age: hit.age } : {}),
                ...(allowVivid && hit.birthday
                  ? { birthday: hit.birthday }
                  : {}),
                ...(allowVivid && hit.fashionStyle
                  ? { fashionStyle: hit.fashionStyle }
                  : {}),
                appearance: allowApp
                  ? hit.appearance || p.appearance
                  : p.appearance,
                ...(allowVivid && hit.personality
                  ? { personality: hit.personality }
                  : {}),
                ...(allowVivid && hit.relationships
                  ? { relationships: hit.relationships }
                  : {}),
                ...(allowVivid && hit.signature
                  ? { signature: hit.signature }
                  : {}),
                updatedAt: Date.now(),
              };
            }),
          }));
        }
      }

      const totalUpdated = Math.max(aiUpdatedCount, localMap.size);
      if (totalUpdated > 0) {
        showBanner(
          `Đã làm sinh động hồ sơ cho ${totalUpdated} NPC (đồng bộ cùng Thư viện Ảnh Nhân vật).`,
        );
      } else if (!hasProxy) {
        showBanner(
          'Chưa cấu hình Proxy API. Hãy cấu hình Proxy để AI tự làm sinh động hồ sơ NPC.',
          'err',
        );
      } else {
        showBanner('Đã kiểm tra hồ sơ NPC hiện tại.');
      }
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : String(err || 'Lỗi không xác định');
        appendProxyLog(`[Hồ sơ NPC] Lỗi làm sinh động NPC: ${msg}`);
        showBanner(`Lỗi làm sinh động hồ sơ NPC: ${msg}`, 'err');
      } finally {
        if (!options?.npcIds?.length) setIsEnrichingAllNpcs(false);
        setEnrichingNpcIds((prev) =>
          prev.filter((id) => !targetIds.includes(id)),
        );
      }
    },
    [
      appendProxyLog,
      showBanner,
      syncVividUpdatesToCompanionNpcs,
      updatePortraitBankWithCompanionSync,
    ],
  );

  const handleCleanJunkPortraits = useCallback(() => {
    const curState = stateRef.current;
    const activeComp = getStoryBoundCompanionFromState(curState);
    const compKey = activeStoryCompanionIdRef.current || '';
    const mcName = (activeComp?.mc?.name || curState.player?.name || '').trim();
    const cultivationBlockedKeys = buildCultivationNonNpcKeys(
      curState.memory?.cultivation,
    );

    // 1. Purge junk/abbreviation/location/short-tail entries ONLY from the story-bound Companion (never unrelated saves)
    const removedCompNpcNames: string[] = [];
    let cleanedActiveComp: CompanionProfile | undefined = activeComp;
    if (
      activeComp &&
      compKey &&
      Array.isArray(activeComp.npcs) &&
      activeComp.npcs.length
    ) {
      const cleanedCompNpcs = cleanJunkCompanionNpcs(activeComp.npcs, {
        mcName,
        extraBlockedKeys: cultivationBlockedKeys,
      }).filter(
        (n) =>
          !isInvalidNpcPortrait(
            {
              name: n.name,
              role: n.role || '',
              appearance: n.appearance || n.desc || '',
              personality: n.personality,
              isMc: false,
            },
            undefined,
            cultivationBlockedKeys,
          ),
      );
      const keptIds = new Set(cleanedCompNpcs.map((n) => n.id));
      for (const n of activeComp.npcs) {
        if (!keptIds.has(n.id)) {
          removedCompNpcNames.push(n.name);
        }
      }
      if (removedCompNpcNames.length > 0) {
        cleanedActiveComp = { ...activeComp, npcs: cleanedCompNpcs };
      }
    }

    // 2. Clean Portrait Bank aggressively (deletes non-person, geographic, short codes, lyrics, fillers & shortened tail duplicates)
    const { bank: cleanedBank, removedNames: removedPortraitNames } =
      cleanJunkPortraitsFromBank(
        curState.portraitBank || createDefaultPortraitBank(),
        cleanedActiveComp,
        curState.player?.name,
        cultivationBlockedKeys,
        { aggressiveJunkClean: true },
      );

    // 3. Clean & deduplicate Character States in Memory
    const { states: cleanedStates, removedNames: removedStateNames } =
      cleanAndDeduplicateCharacterStates(
        curState.memory?.characterStates || [],
        {
          comp: cleanedActiveComp,
          fallbackMcName: curState.player?.name,
          knownValidNames: cleanedBank.portraits
            .filter((p) => !isPortraitAutoScannedUnconfirmed(p))
            .map((p) => p.name),
          extraBlockedKeys: cultivationBlockedKeys,
        },
      );

    // 4. Clean junk contacts from the current save's Showbiz Phone as well
    const curPhone = curState.showbizPhone || createDefaultShowbizPhoneState();
    const showbizMcName = getShowbizMcProfile(curState).name;
    const phoneThreadCounts: Record<string, number> = {};
    for (const [cid, msgs] of Object.entries(curPhone.dmThreads || {})) {
      if (Array.isArray(msgs) && msgs.length > 0) {
        phoneThreadCounts[cid] = msgs.length;
      }
    }
    const cleanedPhoneContacts = cleanJunkShowbizContacts(
      curPhone.contacts || [],
      showbizMcName,
      { threadCountById: phoneThreadCounts },
    );
    const phoneChanged = cleanedPhoneContacts.removedCount > 0;
    const nextPhone: ShowbizPhoneState = phoneChanged
      ? remapShowbizPhoneContactIds(
          curPhone,
          cleanedPhoneContacts.contacts,
          cleanedPhoneContacts.mergedIdMap,
        )
      : curPhone;

    const prevPortraitMap = new Map(
      (curState.portraitBank?.portraits || []).map((p) => [
        p.id,
        (p.contextSnippet || '').trim(),
      ]),
    );
    let snippetMigratedCount = 0;
    for (const p of cleanedBank.portraits) {
      const prevSnip = prevPortraitMap.get(p.id) || '';
      const nextSnip = (p.contextSnippet || '').trim();
      if (prevSnip !== nextSnip) {
        snippetMigratedCount += 1;
      }
    }

    const portraitChanged =
      removedPortraitNames.length > 0 ||
      snippetMigratedCount > 0 ||
      (curState.portraitBank?.portraits || []).length !==
        cleanedBank.portraits.length;
    const statesChanged = removedStateNames.length > 0;
    const compChanged =
      removedCompNpcNames.length > 0 && Boolean(cleanedActiveComp) && Boolean(compKey);

    if (portraitChanged || statesChanged || compChanged || phoneChanged) {
      const nextMemory = statesChanged
        ? {
            ...curState.memory,
            characterStates: cleanedStates,
          }
        : curState.memory;
      const nextCompanions =
        compChanged && cleanedActiveComp
          ? (curState.companions || []).map((c) =>
              c.id === cleanedActiveComp!.id ? cleanedActiveComp! : c,
            )
          : curState.companions;
      const nextPortraitBank = portraitChanged
        ? cleanedBank
        : curState.portraitBank;
      const nextCompPortraits =
        portraitChanged && compKey
          ? { ...(curState.companionPortraits || {}), [compKey]: cleanedBank }
          : curState.companionPortraits;
      const nextCompMemories =
        statesChanged && compKey
          ? { ...(curState.companionMemories || {}), [compKey]: nextMemory }
          : curState.companionMemories;
      const nextCompPhones =
        phoneChanged && compKey
          ? { ...(curState.companionPhones || {}), [compKey]: nextPhone }
          : curState.companionPhones;

      const nextSnapshot: ArkState = {
        ...curState,
        companions: nextCompanions,
        portraitBank: nextPortraitBank,
        companionPortraits: nextCompPortraits,
        memory: nextMemory,
        companionMemories: nextCompMemories,
        showbizPhone: nextPhone,
        companionPhones: nextCompPhones,
      };
      stateRef.current = nextSnapshot;
      setState((prev) => ({
        ...prev,
        companions:
          compChanged && cleanedActiveComp
            ? (prev.companions || []).map((c) =>
                c.id === cleanedActiveComp!.id ? cleanedActiveComp! : c,
              )
            : prev.companions,
        portraitBank: portraitChanged ? cleanedBank : prev.portraitBank,
        companionPortraits:
          portraitChanged && compKey
            ? { ...(prev.companionPortraits || {}), [compKey]: cleanedBank }
            : prev.companionPortraits,
        memory: statesChanged
          ? { ...prev.memory, characterStates: cleanedStates }
          : prev.memory,
        companionMemories:
          statesChanged && compKey
            ? {
                ...(prev.companionMemories || {}),
                [compKey]: { ...prev.memory, characterStates: cleanedStates },
              }
            : prev.companionMemories,
        showbizPhone: phoneChanged ? nextPhone : prev.showbizPhone,
        companionPhones:
          phoneChanged && compKey
            ? { ...(prev.companionPhones || {}), [compKey]: nextPhone }
            : prev.companionPhones,
      }));
      // Immediately persist deletion to localStorage & IndexedDB
      flushPersistNow(nextSnapshot, 'clean_junk_portraits');
    }

    const allRemoved = Array.from(
      new Set([
        ...removedPortraitNames,
        ...removedStateNames,
        ...removedCompNpcNames,
        ...cleanedPhoneContacts.removedNames,
      ]),
    );
    if (allRemoved.length > 0) {
      const preview = allRemoved.slice(0, 4).join(', ');
      showBanner(
        `Đã xóa & gộp trùng ${allRemoved.length} mục NPC rác (${preview}${
          allRemoved.length > 4 ? '...' : ''
        })${
          snippetMigratedCount > 0
            ? ` và chuẩn hóa dáng/biểu cảm cho ${snippetMigratedCount} hồ sơ`
            : ''
        }, giữ nguyên ${cleanedBank.portraits.length} nhân vật hợp lệ.`,
      );
    } else if (snippetMigratedCount > 0) {
      showBanner(
        `Đã chuẩn hóa lại dáng người & biểu cảm riêng lẻ cho ${snippetMigratedCount} hồ sơ nhân vật.`,
      );
    } else {
      showBanner(
        'Danh sách NPC & dáng/biểu cảm nhân vật đã sạch, không phát hiện mục rác, tên viết tắt hay địa danh.',
      );
    }
  }, [flushPersistNow, showBanner]);

  const isSyncingTurnCharactersRef = useRef(false);

  const handleSyncPortraitsFromCompanion = useCallback(() => {
    if (isSyncingTurnCharactersRef.current) {
      showBanner('Đang đồng bộ nhân vật lượt này, vui lòng chờ giây lát...');
      return;
    }

    const curState = stateRef.current;
    // Chỉ đồng bộ từ Đồng hành thực sự gắn với save hiện tại (tuyệt đối không kéo NPC của save khác)
    const activeComp = getStoryBoundCompanionFromState(curState);
    const turns = curState.turns || [];
    const safePage =
      turns.length > 0
        ? Math.min(Math.max(0, curState.currentPage), turns.length - 1)
        : -1;
    const currentTurn = safePage >= 0 ? turns[safePage] : undefined;
    const prevBank = curState.portraitBank || createDefaultPortraitBank();
    const prevCount = (prevBank.portraits || []).length;

    // 1. Clean junk names & sync roster from active Companion / player profile
    const mcNameForSync = (
      activeComp?.mc?.name ||
      curState.player?.name ||
      ''
    ).trim();
    const cultivationBlockedKeys = buildCultivationNonNpcKeys(
      curState.memory?.cultivation,
    );
    const cleanedActiveComp: CompanionProfile | undefined = activeComp
      ? {
          ...activeComp,
          npcs: cleanJunkCompanionNpcs(activeComp.npcs || [], {
            mcName: mcNameForSync,
            extraBlockedKeys: cultivationBlockedKeys,
          }),
        }
      : undefined;
    const { bank: cleanedPrevBank, removedNames } = cleanJunkPortraitsFromBank(
      prevBank,
      cleanedActiveComp,
      curState.player?.name,
      cultivationBlockedKeys,
    );
    const syncedFromCompBank = syncPortraitBankWithCompanion(
      cleanedPrevBank,
      cleanedActiveComp,
      curState.player?.name,
      curState.memory?.storyClock,
    );
    const addedFromCompCount = Math.max(
      0,
      (syncedFromCompBank.portraits || []).length -
        (cleanedPrevBank.portraits || []).length,
    );

    // 2. Scan the CURRENT STORY TURN for appearing NPCs, updated posture/context & turn presence
    const mergedPortraits: CharacterPortrait[] = [
      ...(syncedFromCompBank.portraits || []),
    ];
    const detectedNames: string[] = [];
    const detectedPortraitIds: string[] = [];
    let addedFromTurnCount = 0;
    let updatedFromTurnCount = 0;

    if (
      currentTurn &&
      ((currentTurn.assistant || '').trim() || (currentTurn.user || '').trim())
    ) {
      const allowedKnownKeys = buildAllowedRosterKeys(
        cleanedActiveComp,
        curState.player?.name,
      );
      const scanState: ArkState = {
        ...curState,
        companions: cleanedActiveComp
          ? (curState.companions || []).map((c) =>
              c.id === cleanedActiveComp.id ? cleanedActiveComp : c,
            )
          : curState.companions,
        portraitBank: syncedFromCompBank,
      };
      const cleanTurnProse = stripNonSceneChatBlocks(
        stripStoryPlanningAndMeta(
          currentTurn.assistant || currentTurn.user || '',
        ),
      );
      const rawDetected = detectCharactersInTurnForPortraits(
        currentTurn,
        scanState,
        { strictNewNpcGate: true },
      );

      const seenCandKeys = new Set<string>();
      const nowTs = Date.now();
      const MAX_NEW_TURN_NPCS = 3;

      for (let i = 0; i < rawDetected.length; i++) {
        const cand = rawDetected[i];
        const cleanName = cand.isMc
          ? String(cand.name || '').trim()
          : sanitizeCharacterName(
              cand.name,
              allowedKnownKeys,
              cultivationBlockedKeys,
            ) || '';
        if (!cleanName) continue;
        const candKey = normalizeCharacterKey(cleanName);
        if (!candKey || seenCandKeys.has(candKey)) continue;
        seenCandKeys.add(candKey);

        const rawSnippet = String(
          stripStoryPlanningAndMeta(cand.contextSnippet || '') ?? '',
        )
          .replace(/\s+/g, ' ')
          .trim();
        const soloFromCand =
          rawSnippet && isSoloPoseExpressionSnippet(rawSnippet)
            ? rawSnippet
            : '';
        const contextSnippet = (
          soloFromCand ||
          extractCharacterContextSnippet(
            cleanTurnProse,
            cleanName,
            cand.name,
            180,
            {
              role: cand.role,
              personality: cand.personality,
              signature: cand.signature,
              appearance: cand.appearance,
              isMc: cand.isMc,
              allowProfileFallback: true,
            },
          )
        ).slice(0, 180);

        const aliasMatched = matchPortraitByName(cleanName, mergedPortraits);
        const existingIdx = mergedPortraits.findIndex(
          (p) =>
            (cand.npcId && p.npcId === cand.npcId) ||
            normalizeCharacterKey(p.name) === candKey ||
            (aliasMatched && p.id === aliasMatched.id) ||
            (cand.isMc && p.isMc),
        );

        if (existingIdx >= 0) {
          const cur = mergedPortraits[existingIdx];
          const isLocked = Boolean(cur.aiAutoEnrichLocked);
          const cleanPrevSnip =
            cur.contextSnippet && isSoloPoseExpressionSnippet(cur.contextSnippet)
              ? cur.contextSnippet.slice(0, 180)
              : '';
          const nextSnippet = contextSnippet || cleanPrevSnip || undefined;
          const updatedEntry: CharacterPortrait = {
            ...cur,
            role: isLocked ? cur.role : cur.role || cand.role,
            appearance:
              cur.appearanceManual || isLocked
                ? cur.appearance
                : cur.appearance || cand.appearance,
            ...(cur.profileManual || isLocked
              ? {}
              : {
                  age: cur.age || cand.age || undefined,
                  birthday: cur.birthday || cand.birthday || undefined,
                  fashionStyle:
                    cur.fashionStyle || cand.fashionStyle || undefined,
                  personality: cur.personality || cand.personality || undefined,
                  relationships:
                    cur.relationships || cand.relationships || undefined,
                  signature: cur.signature || cand.signature || undefined,
                }),
            contextSnippet: nextSnippet,
            npcId: cur.npcId || cand.npcId,
            lastSeenTurnIndex: safePage,
            updatedAt: nowTs + i,
          };
          mergedPortraits[existingIdx] = updatedEntry;
          updatedFromTurnCount += 1;
          detectedNames.push(updatedEntry.name);
          detectedPortraitIds.push(updatedEntry.id);
        } else {
          if (addedFromTurnCount >= MAX_NEW_TURN_NPCS) {
            continue;
          }
          const newEntry: CharacterPortrait = {
            id: `port_turn_${nowTs}_${i}_${Math.random().toString(36).slice(2, 5)}`,
            name: cleanName,
            isMc: cand.isMc,
            role: cand.role,
            ...(cand.age ? { age: cand.age } : {}),
            ...(cand.birthday ? { birthday: cand.birthday } : {}),
            ...(cand.fashionStyle ? { fashionStyle: cand.fashionStyle } : {}),
            appearance: cand.appearance,
            ...(cand.personality ? { personality: cand.personality } : {}),
            ...(cand.relationships
              ? { relationships: cand.relationships }
              : {}),
            ...(cand.signature ? { signature: cand.signature } : {}),
            ...(contextSnippet ? { contextSnippet } : {}),
            appearanceManual: false,
            profileManual: false,
            npcId: cand.npcId,
            lastSeenTurnIndex: safePage,
            updatedAt: nowTs + i,
          };
          mergedPortraits.push(newEntry);
          addedFromTurnCount += 1;
          detectedNames.push(newEntry.name);
          detectedPortraitIds.push(newEntry.id);
        }
      }
    }

    // 3. Final junk safeguard & persist Portrait Bank (2-way synced with Companion)
    const { bank: finalBank } = cleanJunkPortraitsFromBank(
      {
        ...syncedFromCompBank,
        portraits: mergedPortraits,
      },
      cleanedActiveComp,
      curState.player?.name,
      cultivationBlockedKeys,
      { aggressiveJunkClean: true },
    );

    updatePortraitBankWithCompanionSync(() => finalBank);

    // 4. Reflect turn presence into Character States ONLY for verified roster characters
    // (MC, Companion NPCs, already-tracked valid states, or pinned/manual/locked portraits).
    // Newly auto-scanned Portrait Bank items stay isolated in Portrait Bank and NEVER inject into story state!
    if (safePage >= 0) {
      const nowStateTs = Date.now();
      const verifiedDetectedByKey = new Map(
        finalBank.portraits
          .filter(
            (p) =>
              detectedPortraitIds.includes(p.id) &&
              !isPortraitAutoScannedUnconfirmed(p),
          )
          .map((p) => [normalizeCharacterKey(p.name), p]),
      );
      const knownValidNames = Array.from(
        new Set(
          [
            curState.player?.name || '',
            activeComp?.mc?.name || '',
            ...(activeComp?.npcs || []).map((n) => n.name),
            ...finalBank.portraits
              .filter((p) => !isPortraitAutoScannedUnconfirmed(p))
              .map((p) => p.name),
          ].filter(Boolean),
        ),
      );
      updateMemoryWithCompanionSync((prev) => {
        const nextStates = [...(prev.characterStates || [])];
        let idxOffset = 0;
        for (const [key, portrait] of verifiedDetectedByKey.entries()) {
          const existingIdx = nextStates.findIndex(
            (s) =>
              normalizeCharacterKey(s.name) === key ||
              (portrait.isMc && s.isMc),
          );
          if (existingIdx >= 0) {
            nextStates[existingIdx] = {
              ...nextStates[existingIdx],
              lastTurnIndex: safePage,
              updatedAt: nowStateTs + idxOffset,
            };
          } else {
            nextStates.push({
              id: `st_turn_${nowStateTs}_${idxOffset}_${Math.random().toString(36).slice(2, 5)}`,
              name: portrait.name,
              isMc: Boolean(portrait.isMc),
              location: '',
              mood: '',
              status: portrait.contextSnippet || 'Đang xuất hiện trong cảnh',
              lastTurnIndex: safePage,
              updatedAt: nowStateTs + idxOffset,
            });
          }
          idxOffset += 1;
        }
        const cleaned = cleanAndDeduplicateCharacterStates(nextStates, {
          comp: activeComp,
          fallbackMcName: curState.player?.name,
          knownValidNames,
        }).states;
        return {
          ...prev,
          characterStates: cleaned,
        };
      });
    }

    // Build clear, specific status message for immediate feedback
    const pageLabel = safePage >= 0 ? `Trang ${safePage + 1}` : '';
    const uniqueDetected = Array.from(new Set(detectedNames));
    const namesPreview = uniqueDetected.slice(0, 4).join(', ');
    const summaryParts: string[] = [];
    if (uniqueDetected.length > 0) {
      summaryParts.push(
        `nhận diện ${uniqueDetected.length} nhân vật (${namesPreview}${
          uniqueDetected.length > 4 ? '...' : ''
        })`,
      );
    }
    if (addedFromTurnCount > 0) {
      summaryParts.push(`thêm ${addedFromTurnCount} NPC mới từ lượt`);
    }
    if (addedFromCompCount > 0) {
      summaryParts.push(`kéo ${addedFromCompCount} hồ sơ Đồng nhân`);
    }
    if (updatedFromTurnCount > 0) {
      summaryParts.push(`cập nhật ${updatedFromTurnCount} hồ sơ`);
    }
    if (removedNames.length > 0) {
      summaryParts.push(`lọc ${removedNames.length} tên rác`);
    }

    const hasProxyConfigured = Boolean((curState.config?.proxyUrl || '').trim());
    const hasTurnProse = Boolean(
      currentTurn &&
        ((currentTurn.assistant || '').trim() ||
          (currentTurn.user || '').trim()),
    );

    if (!hasTurnProse) {
      showBanner(
        summaryParts.length > 0
          ? `Đã đồng bộ hồ sơ (${summaryParts.join(' · ')}) — chưa có lượt truyện để quét diễn biến.`
          : `Danh sách ${finalBank.portraits.length || prevCount} nhân vật đã đồng bộ sẵn với Đồng nhân (chưa có lượt truyện để quét).`,
      );
      window.setTimeout(() => {
        void enrichPortraitsAppearances({ silent: true });
      }, 60);
      return;
    }

    if (!hasProxyConfigured) {
      showBanner(
        summaryParts.length > 0
          ? `Đã đồng bộ ${pageLabel}: ${summaryParts.join(' · ')}. (Chưa cấu hình Proxy API nên chỉ cập nhật cục bộ.)`
          : `Đã quét ${pageLabel} (${finalBank.portraits.length} nhân vật hiện có). Chưa cấu hình Proxy API để AI phân tích trạng thái sâu.`,
      );
      window.setTimeout(() => {
        void enrichPortraitsAppearances({
          silent: true,
          turnIndex: safePage,
          portraitIds:
            detectedPortraitIds.length > 0 ? detectedPortraitIds : undefined,
        });
      }, 60);
      return;
    }

    // 5. Run turn-aware AI sync (Character States + Relationship/Profile Enrichment) with clear completion feedback
    showBanner(
      summaryParts.length > 0
        ? `Đã quét ${pageLabel}: ${summaryParts.join(' · ')}. Đang đồng bộ trạng thái & hồ sơ bằng AI...`
        : `Đang quét ngữ cảnh ${pageLabel} bằng AI để cập nhật trạng thái & mối quan hệ nhân vật...`,
    );

    const postSyncStateSnapshot: ArkState = {
      ...curState,
      portraitBank: finalBank,
    };

    isSyncingTurnCharactersRef.current = true;
    void (async () => {
      try {
        const stateRes = await handleRunMemorySync(
          safePage,
          'state',
          true,
          postSyncStateSnapshot,
        );
        await enrichPortraitsAppearances({
          silent: true,
          turnIndex: safePage,
          stateOverride: {
            ...stateRef.current,
            portraitBank: finalBank,
          },
          portraitIds:
            detectedPortraitIds.length > 0 ? detectedPortraitIds : undefined,
        });

        const updatedStatesCount = stateRes?.updatedStates || 0;
        if (stateRes?.ok) {
          const aiParts: string[] = [];
          if (updatedStatesCount > 0) {
            aiParts.push(
              `cập nhật trạng thái/vị trí/tâm trạng cho ${updatedStatesCount} nhân vật`,
            );
          }
          if (uniqueDetected.length > 0) {
            aiParts.push(
              `làm mới hồ sơ & ngữ cảnh cho ${uniqueDetected.length} nhân vật lượt này`,
            );
          }
          showBanner(
            aiParts.length > 0
              ? `Hoàn tất đồng bộ ${pageLabel}: ${aiParts.join(' · ')}.`
              : `Đã hoàn tất đồng bộ ${pageLabel} — hồ sơ & trạng thái nhân vật đã ở bản mới nhất.`,
          );
        } else {
          showBanner(
            summaryParts.length > 0
              ? `Đã đồng bộ cục bộ ${pageLabel} (${summaryParts.join(' · ')}), nhưng AI cập nhật trạng thái gặp lỗi: ${stateRes?.error || 'không phản hồi'}.`
              : `Đồng bộ AI cho ${pageLabel} gặp lỗi: ${stateRes?.error || 'không phản hồi'}.`,
            'err',
          );
        }
      } finally {
        isSyncingTurnCharactersRef.current = false;
      }
    })();
  }, [
    enrichPortraitsAppearances,
    handleRunMemorySync,
    showBanner,
    updateMemoryWithCompanionSync,
    updatePortraitBankWithCompanionSync,
  ]);

  const handleCancelBgPortraits = useCallback(() => {
    clearBgPortraitTimer();
    if (bgPortraitAbortRef.current) {
      bgPortraitAbortRef.current.abort();
      bgPortraitAbortRef.current = null;
    }
    if (singlePortraitAbortMapRef.current.size > 0) {
      for (const ctrl of singlePortraitAbortMapRef.current.values()) {
        ctrl.abort();
      }
      singlePortraitAbortMapRef.current.clear();
    }
    bgPortraitBatchIdsRef.current.clear();
    inFlightPortraitIdsRef.current.clear();
    setBgPortraitStatus(null);
    setGeneratingPortraitIds([]);
    setPortraitProgress({});
  }, [clearBgPortraitTimer]);

  const handleCancelSinglePortrait = useCallback(
    (portraitId: string) => {
      clearBgPortraitTimer();
      const existingCtrl = singlePortraitAbortMapRef.current.get(portraitId);
      if (existingCtrl) {
        existingCtrl.abort();
        singlePortraitAbortMapRef.current.delete(portraitId);
      } else if (
        bgPortraitBatchIdsRef.current.has(portraitId) ||
        bgPortraitAbortRef.current
      ) {
        // Portrait is currently being generated inside background auto-portrait batch
        abortBgPortraitBatchAndClean();
      }
      inFlightPortraitIdsRef.current.delete(portraitId);
      bgPortraitBatchIdsRef.current.delete(portraitId);
      setGeneratingPortraitIds((prev) => prev.filter((id) => id !== portraitId));
      setPortraitProgress((prev) => {
        if (!(portraitId in prev)) return prev;
        const next = { ...prev };
        delete next[portraitId];
        return next;
      });
      if (
        singlePortraitAbortMapRef.current.size === 0 &&
        !bgPortraitAbortRef.current
      ) {
        setBgPortraitStatus((cur) => (cur && cur.active ? null : cur));
      }
    },
    [abortBgPortraitBatchAndClean, clearBgPortraitTimer],
  );

  const handlePreviewPortraitPrompt = useCallback(
    (
      portraitId: string,
      options?: { ignoreCustomPrompt?: boolean; includeSceneContext?: boolean },
    ): string => {
      const curState = stateRef.current;
      const target = (curState.portraitBank?.portraits || []).find(
        (p) => p.id === portraitId,
      );
      if (!target) return '';
      const useScene = Boolean(
        options?.includeSceneContext ?? target.useSceneContextInPortrait,
      );
      let effectiveSceneContext = '';
      if (useScene) {
        const currentTurn = curState.turns[curState.currentPage];
        const sceneHint = stripStoryPlanningAndMeta(
          currentTurn?.assistant || currentTurn?.user || '',
        );
        const profileHints = {
          role: target.role,
          personality: target.personality,
          signature: target.signature,
          appearance: target.appearance,
          isMc: target.isMc,
        };
        effectiveSceneContext =
          extractCharacterContextSnippet(
            sceneHint,
            target.name,
            undefined,
            180,
            profileHints,
          ) ||
          extractBestCharacterContextFromTurns(
            curState.turns || [],
            target.name,
            curState.currentPage,
            undefined,
            180,
            profileHints,
          ) ||
          '';
      }
      return buildCharacterPortraitPrompt({
        character: target,
        state: curState,
        sceneContext: effectiveSceneContext,
        ignoreCustomPrompt: Boolean(options?.ignoreCustomPrompt),
        useSceneContext: useScene,
      });
    },
    [],
  );

  const handleGenerateSinglePortrait = useCallback(
    async (portraitId: string) => {
      let curState = stateRef.current;
      let target = (curState.portraitBank?.portraits || []).find(
        (p) => p.id === portraitId,
      );
      if (!target) {
        showBanner('Không tìm thấy nhân vật cần vẽ ảnh trong thư viện.', 'err');
        return;
      }

      const isComfyProvider = curState.config.imageProvider === 'comfyui';
      const isCustomProvider = curState.config.imageProvider === 'custom';
      const isLatentProvider = curState.config.imageProvider === 'latent';
      const providerLabel = getImageProviderLabel(curState.config.imageProvider);
      const avatarTimeoutMs = isComfyProvider
        ? AVATAR_COMFYUI_TIMEOUT_MS
        : isCustomProvider
          ? CUSTOM_IMAGE_REQUEST_TIMEOUT_MS
          : isLatentProvider
            ? LATENT_REQUEST_TIMEOUT_MS
            : AVATAR_SEEDREAM_TIMEOUT_MS;
      const timeoutSec = Math.max(15, Math.round(avatarTimeoutMs / 1000));

      const hasImageEngine = hasImageGeneratorConfigured(curState.config);
      if (!hasImageEngine) {
        const msg = isComfyProvider
          ? 'Chưa cấu hình đầy đủ ComfyUI Base URL và Workflow API JSON trong tab Cấu hình.'
          : isCustomProvider
            ? 'Chưa cấu hình Custom Image Endpoint URL trong tab Cấu hình.'
            : isLatentProvider
              ? 'Chưa nhập Latent API Key (lat_sk_...) trong tab Cấu hình → Họa Đồ AI · Latent.moe.'
              : 'Chưa cấu hình Seedream 5 Pro Endpoint. Hãy vào tab Cấu hình để nhập Endpoint tạo ảnh.';
        setPortraitErrors((prev) => ({ ...prev, [portraitId]: msg }));
        setBgPortraitStatus({ active: false, text: msg, isErr: true });
        showBanner(msg, 'err');
        return;
      }

      // For non-ComfyUI proxies, cleanly abort & reset any background auto-portrait batch FIRST
      // so manual generation gets full proxy priority and never shows 2 concurrent running states.
      if (
        !isComfyProvider &&
        (bgPortraitAbortRef.current || bgPortraitBatchIdsRef.current.size > 0)
      ) {
        appendProxyLog(
          '[Ảnh NV] Tạm dừng sinh ảnh ngầm để ưu tiên yêu cầu vẽ thủ công.',
        );
        abortBgPortraitBatchAndClean();
      }

      // Strict synchronous in-flight guard: NEVER fire overlapping/duplicate requests for the same portrait
      if (
        inFlightPortraitIdsRef.current.has(portraitId) ||
        singlePortraitAbortMapRef.current.has(portraitId)
      ) {
        showBanner(
          `Ảnh cho "${target.name}" đang được tạo, vui lòng chờ xong hoặc bấm Hủy.`,
        );
        return;
      }

      // Single-flight guard across image slots to prevent 2 concurrent running states or proxy queue deadlocks
      if (
        singlePortraitAbortMapRef.current.size > 0 ||
        imageAbortControllerRef.current !== null ||
        (isComfyProvider &&
          (inFlightPortraitIdsRef.current.size > 0 ||
            bgPortraitAbortRef.current !== null ||
            isComfyUiBusy(curState.config.comfyuiUrl)))
      ) {
        showBanner(
          isComfyProvider
            ? 'ComfyUI đang vẽ một ảnh khác. Vui lòng chờ hoàn tất hoặc bấm Hủy trước khi tạo ảnh mới.'
            : 'Đang có một yêu cầu tạo ảnh khác đang chạy. Vui lòng chờ hoàn tất hoặc bấm Hủy trước khi tạo ảnh mới.',
        );
        return;
      }

      const controller = new AbortController();
      inFlightPortraitIdsRef.current.add(portraitId);
      singlePortraitAbortMapRef.current.set(portraitId, controller);

      const startedAt = Date.now();
      const plannedMaxAttempts = 1;
      clearBgPortraitTimer();
      setPortraitErrors((prev) => {
        if (!(portraitId in prev)) return prev;
        const next = { ...prev };
        delete next[portraitId];
        return next;
      });
      setGeneratingPortraitIds((prev) =>
        prev.includes(portraitId) ? prev : [...prev, portraitId],
      );
      const imageProvider: ImageProvider = isComfyProvider
        ? 'comfyui'
        : isCustomProvider
          ? 'custom'
          : isLatentProvider
            ? 'latent'
            : 'seedream';
      setPortraitProgress((prev) => ({
        ...prev,
        [portraitId]: {
          portraitId,
          phase: 'preparing',
          label: `Đang khởi tạo yêu cầu ${providerLabel}...`,
          provider: imageProvider,
          attempt: 1,
          maxAttempts: plannedMaxAttempts,
          startedAt,
          timeoutSec,
        },
      }));
      setBgPortraitStatus({
        active: true,
        text: `Đang vẽ ảnh nhân vật (${providerLabel}): ${target.name}...`,
      });

      try {
        // Auto-resolve missing appearance before calling image engine (skip if user provided a manual customPrompt)
        if (
          !target.customPrompt?.trim() &&
          !target.appearance?.trim() &&
          !target.appearanceManual &&
          !target.aiAutoEnrichLocked
        ) {
          setPortraitProgress((prev) => ({
            ...prev,
            [portraitId]: {
              portraitId,
              phase: 'preparing',
              label: 'Đang bổ sung mô tả ngoại hình nhân vật...',
              provider: imageProvider,
              attempt: 1,
              maxAttempts: plannedMaxAttempts,
              startedAt,
              timeoutSec,
            },
          }));
          try {
            await enrichPortraitsAppearances({
              portraitIds: [portraitId],
              forceManual: false,
              silent: true,
              signal: controller.signal,
              timeoutMs: 12_000,
            });
          } catch (enrichErr) {
            appendProxyLog(
              `[Ảnh NV] Bỏ qua bước bổ sung ngoại hình cho "${target.name}": ${
                enrichErr instanceof Error ? enrichErr.message : String(enrichErr)
              }`,
            );
          }
          if (controller.signal.aborted) return;
          curState = stateRef.current;
          target =
            (curState.portraitBank?.portraits || []).find(
              (p) => p.id === portraitId,
            ) || target;
        }

        // Strictly separate transient story-turn descriptions from fixed character portrait profiles:
        // only read story turn context if the user explicitly opted in on this character card.
        const useSceneForPortrait = Boolean(target.useSceneContextInPortrait);
        let effectiveSceneContext = '';
        if (useSceneForPortrait) {
          const currentTurn = curState.turns[curState.currentPage];
          const sceneHint = stripStoryPlanningAndMeta(
            currentTurn?.assistant || currentTurn?.user || '',
          );
          const profileHints = {
            role: target.role,
            personality: target.personality,
            signature: target.signature,
            appearance: target.appearance,
            isMc: target.isMc,
          };
          effectiveSceneContext =
            extractCharacterContextSnippet(
              sceneHint,
              target.name,
              undefined,
              180,
              profileHints,
            ) ||
            extractBestCharacterContextFromTurns(
              curState.turns || [],
              target.name,
              curState.currentPage,
              undefined,
              180,
              profileHints,
            ) ||
            '';
        }

        const targetDisplayName = target.name;
        const res = await generateCharacterPortraitImage({
          state: curState,
          character: target,
          sceneContext: effectiveSceneContext,
          useSceneContext: useSceneForPortrait,
          signal: controller.signal,
          timeoutMs: avatarTimeoutMs,
          maxRetries: 0,
          onLog: appendProxyLog,
          onProgress: (prog) => {
            if (
              controller.signal.aborted ||
              singlePortraitAbortMapRef.current.get(portraitId) !== controller
            ) {
              return;
            }
            const progProviderLabel = getImageProviderLabel(prog.provider);
            setPortraitProgress((prev) => ({
              ...prev,
              [portraitId]: {
                ...prog,
                portraitId,
              },
            }));
            setBgPortraitStatus({
              active: true,
              text: `${targetDisplayName} (${progProviderLabel}): ${prog.label}`,
            });
          },
          onCacheAvatarVisualLock: cacheAvatarVisualLock,
        });

        if (
          res.aborted ||
          controller.signal.aborted ||
          singlePortraitAbortMapRef.current.get(portraitId) !== controller
        ) {
          if (singlePortraitAbortMapRef.current.get(portraitId) === controller) {
            setBgPortraitStatus({
              active: false,
              text: `Đã dừng tạo ảnh cho "${target.name}".`,
              isErr: false,
            });
            bgPortraitClearTimerRef.current = window.setTimeout(() => {
              bgPortraitClearTimerRef.current = null;
              setBgPortraitStatus((cur) => (cur && !cur.active ? null : cur));
            }, 4000);
          }
          return;
        }

        if (!res.ok || !res.imageUrl) {
          const errMsg =
            res.error ||
            `Không thể tạo ảnh cho "${target.name}". Kiểm tra cấu hình ${providerLabel}.`;
          setPortraitErrors((prev) => ({ ...prev, [portraitId]: errMsg }));
          setBgPortraitStatus({
            active: false,
            text: `Lỗi vẽ "${target.name}": ${errMsg}`,
            isErr: true,
          });
          showBanner(errMsg, 'err');
          return;
        }

        setPortraitErrors((prev) => {
          if (!(portraitId in prev)) return prev;
          const next = { ...prev };
          delete next[portraitId];
          return next;
        });
        const targetKey = normalizeCharacterKey(targetDisplayName);
        updatePortraitBankWithCompanionSync((prev) => {
          const list = prev.portraits || [];
          const hasExactId = list.some((p) => p.id === portraitId);
          return {
            ...prev,
            portraits: list.map((p) => {
              const isMatch = hasExactId
                ? p.id === portraitId
                : Boolean(targetKey) && normalizeCharacterKey(p.name) === targetKey;
              return isMatch
                ? {
                    ...p,
                    imageData: res.imageUrl,
                    prompt: res.prompt,
                    lastAppliedComparisonPatch:
                      res.appliedComparisonPatch || undefined,
                    autoGenerated: false,
                    updatedAt: Date.now(),
                  }
                : p;
            }),
          };
        });
        setBgPortraitStatus({
          active: false,
          text: res.appliedComparisonPatch
            ? `Đã tạo ảnh nhân vật: ${target.name} (đã nạp chỉnh sửa đối chiếu vào prompt)`
            : `Đã tạo ảnh nhân vật: ${target.name}`,
          isErr: false,
        });
        bgPortraitClearTimerRef.current = window.setTimeout(() => {
          bgPortraitClearTimerRef.current = null;
          setBgPortraitStatus((cur) => (cur && !cur.active ? null : cur));
        }, 8000);
        showBanner(
          res.appliedComparisonPatch
            ? `Đã tạo ảnh nhân vật: ${target.name} (đã áp dụng chỉnh sửa đối chiếu vào prompt).`
            : `Đã tạo ảnh nhân vật: ${target.name}.`,
        );
        // If character has a real-person reference photo and Proxy API is configured,
        // automatically run real Vision API 2-image verification on the freshly drawn portrait.
        if (
          target.referenceImageData?.trim() &&
          curState.config.proxyUrl?.trim()
        ) {
          void handleVerifyPortraitAgainstReference(portraitId, {
            targetImageOverride: res.imageUrl,
            silent: false,
          });
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          const rawMsg =
            err instanceof Error ? err.message : String(err || 'Lỗi không xác định');
          const errMsg = `Không thể tạo ảnh cho "${target.name}": ${rawMsg}`;
          appendProxyLog(`[Ảnh NV] ${errMsg}`);
          setPortraitErrors((prev) => ({ ...prev, [portraitId]: errMsg }));
          setBgPortraitStatus({
            active: false,
            text: errMsg,
            isErr: true,
          });
          showBanner(errMsg, 'err');
        }
      } finally {
        const currentOwner = singlePortraitAbortMapRef.current.get(portraitId);
        if (!currentOwner || currentOwner === controller) {
          if (currentOwner === controller) {
            singlePortraitAbortMapRef.current.delete(portraitId);
          }
          inFlightPortraitIdsRef.current.delete(portraitId);
          setGeneratingPortraitIds((prev) =>
            prev.filter((id) => id !== portraitId),
          );
          setPortraitProgress((prev) => {
            if (!(portraitId in prev)) return prev;
            const next = { ...prev };
            delete next[portraitId];
            return next;
          });
          if (
            singlePortraitAbortMapRef.current.size === 0 &&
            !bgPortraitAbortRef.current
          ) {
            setBgPortraitStatus((cur) => (cur && cur.active ? null : cur));
          }
        }
      }
    },
    [
      abortBgPortraitBatchAndClean,
      appendProxyLog,
      cacheAvatarVisualLock,
      clearBgPortraitTimer,
      enrichPortraitsAppearances,
      handleVerifyPortraitAgainstReference,
      showBanner,
      updatePortraitBankWithCompanionSync,
    ],
  );

  const mergePortraitContextSnippet = useCallback(
    (
      prevSnippet?: string,
      nextSnippet?: string,
      charName?: string,
      extraAliases?: Array<string | undefined>,
    ): string => {
      const normalizeSolo = (raw?: string): string => {
        const cleaned = String(stripStoryPlanningAndMeta(raw || '') ?? '')
          .replace(/\s+/g, ' ')
          .trim();
        if (!cleaned) return '';
        if (isSoloPoseExpressionSnippet(cleaned)) {
          return cleaned.slice(0, 180);
        }
        if (!charName) return '';
        return extractSoloPoseAndExpression(cleaned, charName, {
          alternateName: extraAliases?.find((a) => Boolean(a && a.trim())),
          allowProfileFallback: false,
        }).slice(0, 180);
      };

      const cleanNext = normalizeSolo(nextSnippet);
      const cleanPrev = normalizeSolo(prevSnippet);
      return cleanNext || cleanPrev;
    },
    [],
  );

  const handleRunBackgroundAutoPortraits = useCallback(
    async (
      turnIndex: number,
      options?: { manual?: boolean; stateOverride?: ArkState },
    ) => {
      const manual = Boolean(options?.manual);
      const workingState = options?.stateOverride || stateRef.current;
      const activeComp = getStoryBoundCompanionFromState(workingState);
      const targetTurn = workingState.turns[turnIndex];
      if (!targetTurn) {
        if (manual) {
          showBanner('Chưa có lượt truyện để quét nhân vật.', 'err');
        }
        return;
      }

      const allowedKnownKeys = buildAllowedRosterKeys(
        activeComp,
        workingState.player?.name,
      );
      const cultivationBlockedKeys = buildCultivationNonNpcKeys(
        workingState.memory?.cultivation,
      );

      // Clean any previously leaked junk entries first without deleting valid characters/images
      const { bank: cleanedBank, removedNames } = cleanJunkPortraitsFromBank(
        workingState.portraitBank || createDefaultPortraitBank(),
        activeComp,
        workingState.player?.name,
        cultivationBlockedKeys,
      );
      if (removedNames.length > 0) {
        updatePortraitBankWithCompanionSync(() => cleanedBank);
      }

      const cleanWorkingState: ArkState = {
        ...workingState,
        portraitBank: cleanedBank,
      };

      const cleanTurnProse = stripNonSceneChatBlocks(
        stripStoryPlanningAndMeta(
          targetTurn.assistant || targetTurn.user || '',
        ),
      );

      const rawDetected = detectCharactersInTurnForPortraits(
        targetTurn,
        cleanWorkingState,
        { strictNewNpcGate: true },
      );

      // Strictly filter out junk/malformed candidate names and attach a clean turn contextSnippet for every valid character
      const seenCandKeys = new Set<string>();
      const sanitizedDetected: Array<{
        cand: (typeof rawDetected)[number];
        cleanName: string;
        candKey: string;
        contextSnippet: string;
      }> = [];

      for (const cand of rawDetected) {
        const cleanName = cand.isMc
          ? String(cand.name || '').trim()
          : sanitizeCharacterName(
              cand.name,
              allowedKnownKeys,
              cultivationBlockedKeys,
            ) || '';
        if (!cleanName) continue;
        const candKey = normalizeCharacterKey(cleanName);
        if (!candKey || seenCandKeys.has(candKey)) continue;
        seenCandKeys.add(candKey);

        const rawSnippet = String(stripStoryPlanningAndMeta(cand.contextSnippet || '') ?? '')
          .replace(/\s+/g, ' ')
          .trim();
        const soloFromCand =
          rawSnippet && isSoloPoseExpressionSnippet(rawSnippet)
            ? rawSnippet
            : '';
        const contextSnippet = (
          soloFromCand ||
          extractCharacterContextSnippet(cleanTurnProse, cleanName, cand.name, 180, {
            role: cand.role,
            personality: cand.personality,
            signature: cand.signature,
            appearance: cand.appearance,
            isMc: cand.isMc,
            allowProfileFallback: true,
          })
        ).slice(0, 180);

        sanitizedDetected.push({
          cand,
          cleanName,
          candKey,
          contextSnippet,
        });
      }

      if (!sanitizedDetected.length) {
        if (manual) {
          showBanner(
            removedNames.length > 0
              ? `Đã lọc bỏ ${removedNames.length} mục tên rác. Không nhận diện được thêm nhân vật hợp lệ ở Trang ${turnIndex + 1}.`
              : `Không nhận diện được tên nhân vật cụ thể ở Trang ${turnIndex + 1}.`,
          );
        }
        return;
      }

      const nowTs = Date.now();
      const mergedPortraits: CharacterPortrait[] = [
        ...(cleanedBank.portraits || []),
      ];
      const rawMatchedQueue: Array<{
        portrait: CharacterPortrait;
        contextSnippet: string;
      }> = [];

      const MAX_NEW_AUTO_NPCS_PER_SCAN = 3;
      let newAutoAddedCount = 0;

      for (let i = 0; i < sanitizedDetected.length; i++) {
        const { cand, cleanName, candKey, contextSnippet } =
          sanitizedDetected[i];

        const aliasMatched = !cand.isMc
          ? matchPortraitByName(
              cleanName,
              mergedPortraits.filter((p) => !p.isMc),
            )
          : undefined;
        const existingIdx = mergedPortraits.findIndex(
          (p) =>
            (cand.npcId && p.npcId === cand.npcId) ||
            normalizeCharacterKey(p.name) === candKey ||
            (aliasMatched && p.id === aliasMatched.id) ||
            (cand.isMc && p.isMc),
        );

        let entry: CharacterPortrait;
        if (existingIdx >= 0) {
          const cur = mergedPortraits[existingIdx];
          const preferCleanOverCur =
            !cur.isMc &&
            Boolean(cleanName) &&
            !isPlayfulTeasingOrParodyName(cleanName, allowedKnownKeys) &&
            (isPlayfulTeasingOrParodyName(cur.name, allowedKnownKeys) ||
              !cur.name.trim());
          const targetCharName = cur.isMc
            ? cur.name
            : preferCleanOverCur
              ? cleanName
              : cur.name || cleanName;
          const nextSnippet = mergePortraitContextSnippet(
            cur.contextSnippet,
            contextSnippet,
            targetCharName,
            [cur.name, cand.name, cur.role, cur.signature],
          );
          const isLocked = Boolean(cur.aiAutoEnrichLocked);
          entry = {
            ...cur,
            name: targetCharName,
            role: isLocked ? cur.role : cur.role || cand.role,
            appearance:
              cur.appearanceManual || isLocked
                ? cur.appearance
                : cur.appearance || cand.appearance,
            ...(cur.profileManual || isLocked
              ? {}
              : {
                  age: cur.age || cand.age || undefined,
                  birthday: cur.birthday || cand.birthday || undefined,
                  fashionStyle:
                    cur.fashionStyle || cand.fashionStyle || undefined,
                  personality: cur.personality || cand.personality || undefined,
                  relationships:
                    cur.relationships || cand.relationships || undefined,
                  signature: cur.signature || cand.signature || undefined,
                }),
            contextSnippet: nextSnippet || undefined,
            npcId: cur.npcId || cand.npcId,
            lastSeenTurnIndex: turnIndex,
          };
          mergedPortraits[existingIdx] = entry;
        } else {
          if (newAutoAddedCount >= MAX_NEW_AUTO_NPCS_PER_SCAN) {
            continue;
          }
          // On automatic background scans, never auto-register brand-new Mob/background extras
          // unless the player explicitly mentioned them in their turn input.
          const isBrandNewMob =
            !cand.isMc &&
            resolvePortraitRoleTier({ role: cand.role, isMc: false }).tier ===
              'mob';
          const userMentionedNewMob =
            isBrandNewMob &&
            Boolean((targetTurn.user || '').trim()) &&
            findExactProperNameInText(
              stripStoryPlanningAndMeta(targetTurn.user || ''),
              cleanName,
              { allowHonorificShortName: true },
            ).count > 0;
          if (!manual && isBrandNewMob && !userMentionedNewMob) {
            continue;
          }
          entry = {
            id: `port_auto_${nowTs}_${i}_${Math.random().toString(36).slice(2, 5)}`,
            name: cleanName,
            isMc: cand.isMc,
            role: cand.role,
            ...(cand.age ? { age: cand.age } : {}),
            ...(cand.birthday ? { birthday: cand.birthday } : {}),
            ...(cand.fashionStyle ? { fashionStyle: cand.fashionStyle } : {}),
            appearance: cand.appearance,
            ...(cand.personality ? { personality: cand.personality } : {}),
            ...(cand.relationships
              ? { relationships: cand.relationships }
              : {}),
            ...(cand.signature ? { signature: cand.signature } : {}),
            ...(contextSnippet ? { contextSnippet } : {}),
            appearanceManual: false,
            profileManual: false,
            npcId: cand.npcId,
            lastSeenTurnIndex: turnIndex,
            updatedAt: nowTs + i,
          };
          mergedPortraits.push(entry);
          newAutoAddedCount += 1;
        }
        rawMatchedQueue.push({
          portrait: entry,
          contextSnippet: entry.contextSnippet || contextSnippet,
        });
      }

      // Final junk-name safeguard before persisting & enriching
      const { bank: updatedBankSnapshot } = cleanJunkPortraitsFromBank(
        {
          ...cleanedBank,
          portraits: mergedPortraits,
        },
        activeComp,
        workingState.player?.name,
        cultivationBlockedKeys,
      );

      const survivingById = new Map<string, CharacterPortrait>();
      const survivingByKey = new Map<string, CharacterPortrait>();
      for (const sp of updatedBankSnapshot.portraits) {
        survivingById.set(sp.id, sp);
        const k = normalizeCharacterKey(sp.name);
        if (k) survivingByKey.set(k, sp);
      }

      const matchedQueue = rawMatchedQueue
        .map((item) => {
          const validPortrait =
            survivingById.get(item.portrait.id) ||
            survivingByKey.get(normalizeCharacterKey(item.portrait.name));
          if (!validPortrait) return null;
          return {
            portrait: validPortrait,
            contextSnippet:
              item.contextSnippet || validPortrait.contextSnippet || '',
          };
        })
        .filter(
          (
            item,
          ): item is { portrait: CharacterPortrait; contextSnippet: string } =>
            item !== null,
        );

      if (!matchedQueue.length) {
        if (manual) {
          showBanner(
            `Không nhận diện được tên nhân vật hợp lệ ở Trang ${turnIndex + 1}.`,
          );
        }
        return;
      }

      // Persist newly discovered valid characters, contextSnippet, and lastSeenTurnIndex immediately
      updatePortraitBankWithCompanionSync((prev) => {
        const { bank: safePrev } = cleanJunkPortraitsFromBank(
          prev,
          activeComp,
          workingState.player?.name,
          cultivationBlockedKeys,
        );
        const nextList = [...(safePrev.portraits || [])];
        for (const item of matchedQueue) {
          const p = item.portrait;
          const pKey = normalizeCharacterKey(p.name);
          const aliasHit = !p.isMc
            ? matchPortraitByName(
                p.name,
                nextList.filter((x) => !x.isMc),
              )
            : undefined;
          const idx = nextList.findIndex(
            (x) =>
              x.id === p.id ||
              (p.npcId && x.npcId === p.npcId) ||
              normalizeCharacterKey(x.name) === pKey ||
              (aliasHit && x.id === aliasHit.id) ||
              (p.isMc && x.isMc),
          );
          if (idx >= 0) {
            const cur = nextList[idx];
            const targetCharName = cur.isMc ? cur.name : p.name || cur.name;
            const mergedSnippet = mergePortraitContextSnippet(
              cur.contextSnippet,
              item.contextSnippet || p.contextSnippet,
              targetCharName,
              [cur.name, p.name, cur.role, cur.signature],
            );
            const isLocked = Boolean(cur.aiAutoEnrichLocked);
            nextList[idx] = {
              ...cur,
              name: targetCharName,
              role: isLocked ? cur.role : cur.role || p.role,
              appearance:
                cur.appearanceManual || isLocked
                  ? cur.appearance
                  : cur.appearance || p.appearance,
              ...(cur.profileManual || isLocked
                ? {}
                : {
                    age: cur.age || p.age || undefined,
                    birthday: cur.birthday || p.birthday || undefined,
                    fashionStyle:
                      cur.fashionStyle || p.fashionStyle || undefined,
                    personality: cur.personality || p.personality || undefined,
                    relationships:
                      cur.relationships || p.relationships || undefined,
                    signature: cur.signature || p.signature || undefined,
                  }),
              contextSnippet: mergedSnippet || undefined,
              npcId: cur.npcId || p.npcId,
              lastSeenTurnIndex: turnIndex,
            };
          } else {
            nextList.push({
              ...p,
              ...(item.contextSnippet
                ? { contextSnippet: item.contextSnippet }
                : {}),
            });
          }
        }
        return cleanJunkPortraitsFromBank(
          { ...safePrev, portraits: nextList },
          activeComp,
          workingState.player?.name,
          cultivationBlockedKeys,
        ).bank;
      });

      if (
        !manual &&
        (singlePortraitAbortMapRef.current.size > 0 ||
          imageAbortControllerRef.current !== null)
      ) {
        return;
      }

      abortBgPortraitBatchAndClean();
      const controller = new AbortController();
      bgPortraitAbortRef.current = controller;

      const batchActiveIds = new Set<string>();
      try {
        // Enrich vivid profiles & appearances of detected non-manual, unlocked characters with AI before Seedream
        const idsToEnrich = matchedQueue
          .filter(
            (item) =>
              !item.portrait.aiAutoEnrichLocked &&
              (!item.portrait.appearanceManual || !item.portrait.profileManual),
          )
          .map((item) => item.portrait.id);
        if (idsToEnrich.length > 0 && !controller.signal.aborted) {
          if (manual) {
            setBgPortraitStatus({
              active: true,
              text: `Đang phân tích hồ sơ ${idsToEnrich.length} nhân vật ở Trang ${turnIndex + 1}...`,
            });
          }
          try {
            await enrichPortraitsAppearances({
              portraitIds: idsToEnrich,
              forceManual: false,
              silent: true,
              turnIndex,
              signal: controller.signal,
              timeoutMs: 25_000,
              stateOverride: {
                ...cleanWorkingState,
                portraitBank: updatedBankSnapshot,
              },
            });
          } catch (enrichErr) {
            appendProxyLog(
              `[Ảnh ngầm] Bỏ qua bước bổ sung hồ sơ: ${
                enrichErr instanceof Error ? enrichErr.message : String(enrichErr)
              }`,
            );
          }
        }

        if (controller.signal.aborted) {
          if (bgPortraitAbortRef.current === controller) {
            setBgPortraitStatus(null);
          }
          return;
        }

        const includeMc = Boolean(cleanedBank.includeMcAuto);
        const maxPerTurn = Math.max(
          1,
          Math.min(3, Number(cleanedBank.maxAutoPerTurn) || 2),
        );

        const missingTargets = matchedQueue
          .filter((item) => {
            if (item.portrait.imageData) return false;
            if (item.portrait.isMc && !includeMc) return false;
            return true;
          })
          .slice(0, maxPerTurn);

        if (!missingTargets.length) {
          if (bgPortraitAbortRef.current === controller) {
            setBgPortraitStatus(null);
          }
          if (manual) {
            showBanner(
              `Đã cập nhật mô tả ngoại hình — các nhân vật xuất hiện ở Trang ${turnIndex + 1} đều đã có ảnh.`,
            );
          }
          return;
        }

        const hasImageEngine = hasImageGeneratorConfigured(workingState.config);
        if (!hasImageEngine) {
          const msg =
            workingState.config.imageProvider === 'comfyui'
              ? 'Chưa cấu hình đầy đủ ComfyUI Base URL và Workflow API JSON trong tab Cấu hình để sinh ảnh nhân vật.'
              : workingState.config.imageProvider === 'custom'
                ? 'Chưa cấu hình Custom Image Endpoint URL trong tab Cấu hình để sinh ảnh nhân vật.'
                : workingState.config.imageProvider === 'latent'
                  ? 'Chưa nhập Latent API Key (lat_sk_...) trong tab Cấu hình để sinh ảnh nhân vật.'
                  : 'Chưa cấu hình Seedream 5 Pro Endpoint trong tab Cấu hình để sinh ảnh nhân vật.';
          if (manual) {
            showBanner(msg, 'err');
          }
          if (bgPortraitAbortRef.current === controller) {
            setBgPortraitStatus({
              active: false,
              text: msg,
              isErr: true,
            });
          }
          return;
        }

        const isBgComfy = workingState.config.imageProvider === 'comfyui';
        if (
          singlePortraitAbortMapRef.current.size > 0 ||
          imageAbortControllerRef.current !== null ||
          (isBgComfy &&
            (inFlightPortraitIdsRef.current.size > 0 ||
              isComfyUiBusy(workingState.config.comfyuiUrl)))
        ) {
          if (manual) {
            showBanner(
              isBgComfy
                ? 'ComfyUI đang vẽ ảnh khác, vui lòng chờ xong rồi thử lại.'
                : 'Đang có yêu cầu tạo ảnh khác đang chạy, vui lòng chờ xong hoặc bấm Hủy rồi thử lại.',
            );
          }
          return;
        }

        const bgProvider: ImageProvider =
          workingState.config.imageProvider === 'comfyui'
            ? 'comfyui'
            : workingState.config.imageProvider === 'custom'
              ? 'custom'
              : workingState.config.imageProvider === 'latent'
                ? 'latent'
                : 'seedream';
        const bgTimeoutSec = Math.max(
          15,
          Math.round(
            (bgProvider === 'comfyui'
              ? AVATAR_COMFYUI_TIMEOUT_MS
              : bgProvider === 'custom'
                ? CUSTOM_IMAGE_REQUEST_TIMEOUT_MS
                : bgProvider === 'latent'
                  ? LATENT_REQUEST_TIMEOUT_MS
                  : AVATAR_SEEDREAM_TIMEOUT_MS) / 1000,
          ),
        );

        const generatedNames: string[] = [];
        let lastError = '';

        for (let i = 0; i < missingTargets.length; i++) {
          if (
            controller.signal.aborted ||
            bgPortraitAbortRef.current !== controller
          ) {
            break;
          }
          const { portrait, contextSnippet } = missingTargets[i];

          // Re-check latest state so we use the newly enriched appearance & skip if already generated
          const latestEntry = (
            stateRef.current.portraitBank?.portraits || []
          ).find(
            (x) =>
              x.id === portrait.id ||
              normalizeCharacterKey(x.name) ===
                normalizeCharacterKey(portrait.name),
          );
          if (latestEntry?.imageData) continue;
          const targetId = latestEntry?.id || portrait.id;
          const targetChar = latestEntry || portrait;

          if (
            singlePortraitAbortMapRef.current.has(targetId) ||
            inFlightPortraitIdsRef.current.has(targetId)
          ) {
            continue;
          }

          const bgItemStartedAt = Date.now();
          setBgPortraitStatus({
            active: true,
            text: `Đang sinh ảnh ngầm (${i + 1}/${missingTargets.length}): ${targetChar.name}...`,
          });
          batchActiveIds.add(targetId);
          bgPortraitBatchIdsRef.current.add(targetId);
          inFlightPortraitIdsRef.current.add(targetId);
          setGeneratingPortraitIds((prev) =>
            prev.includes(targetId) ? prev : [...prev, targetId],
          );
          setPortraitProgress((prev) => ({
            ...prev,
            [targetId]: {
              portraitId: targetId,
              phase: 'preparing',
              label: `Đang sinh ảnh ngầm (${i + 1}/${missingTargets.length})...`,
              provider: bgProvider,
              attempt: 1,
              maxAttempts: 1,
              startedAt: bgItemStartedAt,
              timeoutSec: bgTimeoutSec,
            },
          }));
          setPortraitErrors((prev) => {
            if (!(targetId in prev)) return prev;
            const next = { ...prev };
            delete next[targetId];
            return next;
          });

          try {
            const bgUseScene = Boolean(targetChar.useSceneContextInPortrait);
            const res = await generateCharacterPortraitImage({
              state: stateRef.current,
              character: targetChar,
              sceneContext: bgUseScene
                ? contextSnippet || targetChar.contextSnippet || ''
                : '',
              useSceneContext: bgUseScene,
              signal: controller.signal,
              maxRetries: 0,
              onLog: appendProxyLog,
              onProgress: (prog) => {
                if (
                  controller.signal.aborted ||
                  bgPortraitAbortRef.current !== controller
                ) {
                  return;
                }
                setPortraitProgress((prev) => ({
                  ...prev,
                  [targetId]: {
                    ...prog,
                    portraitId: targetId,
                  },
                }));
                setBgPortraitStatus({
                  active: true,
                  text: `Sinh ảnh ngầm (${i + 1}/${missingTargets.length}) · ${targetChar.name}: ${prog.label}`,
                });
              },
              onCacheAvatarVisualLock: cacheAvatarVisualLock,
            });

            if (
              res.aborted ||
              controller.signal.aborted ||
              bgPortraitAbortRef.current !== controller
            ) {
              if (bgPortraitAbortRef.current === controller) {
                setBgPortraitStatus(null);
              }
              return;
            }

            if (res.ok && res.imageUrl) {
              generatedNames.push(targetChar.name);
              updatePortraitBankWithCompanionSync((prev) => ({
                ...prev,
                portraits: prev.portraits.map((p) =>
                  p.id === targetId ||
                  normalizeCharacterKey(p.name) ===
                    normalizeCharacterKey(targetChar.name)
                    ? {
                        ...p,
                        imageData: res.imageUrl,
                        prompt: res.prompt,
                        autoGenerated: true,
                        lastSeenTurnIndex: turnIndex,
                        updatedAt: Date.now(),
                      }
                    : p,
                ),
              }));
            } else {
              const errMsg =
                res.error ||
                `Không thể sinh ảnh cho "${targetChar.name}". Kiểm tra cấu hình Seedream 5 Pro.`;
              lastError = errMsg;
              setPortraitErrors((prev) => ({ ...prev, [targetId]: errMsg }));
            }
          } finally {
            batchActiveIds.delete(targetId);
            bgPortraitBatchIdsRef.current.delete(targetId);
            if (!singlePortraitAbortMapRef.current.has(targetId)) {
              inFlightPortraitIdsRef.current.delete(targetId);
              setGeneratingPortraitIds((prev) =>
                prev.filter((id) => id !== targetId),
              );
              setPortraitProgress((prev) => {
                if (!(targetId in prev)) return prev;
                const next = { ...prev };
                delete next[targetId];
                return next;
              });
            }
          }
        }

        if (bgPortraitAbortRef.current === controller) {
          if (generatedNames.length > 0) {
            setBgPortraitStatus({
              active: false,
              text: `Đã tự sinh ảnh ngầm: ${generatedNames.join(', ')}`,
              isErr: false,
            });
            bgPortraitClearTimerRef.current = window.setTimeout(() => {
              bgPortraitClearTimerRef.current = null;
              setBgPortraitStatus((cur) => (cur && !cur.active ? null : cur));
            }, 12000);
          } else if (lastError) {
            setBgPortraitStatus({
              active: false,
              text: `Sinh ảnh ngầm lỗi: ${lastError}`,
              isErr: true,
            });
            if (manual) {
              showBanner(`Sinh ảnh nhân vật lỗi: ${lastError}`, 'err');
            }
          } else {
            setBgPortraitStatus(null);
          }
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          const msg =
            err instanceof Error ? err.message : String(err || 'Lỗi không xác định');
          appendProxyLog(`[Ảnh ngầm] Lỗi bất ngờ: ${msg}`);
          if (bgPortraitAbortRef.current === controller) {
            setBgPortraitStatus({
              active: false,
              text: `Sinh ảnh ngầm lỗi: ${msg}`,
              isErr: true,
            });
          }
          if (manual) {
            showBanner(`Sinh ảnh nhân vật lỗi: ${msg}`, 'err');
          }
        }
      } finally {
        if (batchActiveIds.size > 0) {
          const remaining = Array.from(batchActiveIds).filter(
            (id) => !singlePortraitAbortMapRef.current.has(id),
          );
          for (const id of batchActiveIds) {
            bgPortraitBatchIdsRef.current.delete(id);
          }
          batchActiveIds.clear();
          if (remaining.length > 0) {
            const remainingSet = new Set(remaining);
            for (const id of remaining) {
              inFlightPortraitIdsRef.current.delete(id);
            }
            setGeneratingPortraitIds((prev) =>
              prev.filter((id) => !remainingSet.has(id)),
            );
            setPortraitProgress((prev) => {
              let changed = false;
              const next = { ...prev };
              for (const id of remaining) {
                if (id in next) {
                  delete next[id];
                  changed = true;
                }
              }
              return changed ? next : prev;
            });
          }
        }
        if (bgPortraitAbortRef.current === controller) {
          bgPortraitAbortRef.current = null;
          if (singlePortraitAbortMapRef.current.size === 0) {
            setBgPortraitStatus((cur) => (cur && cur.active ? null : cur));
          }
        }
      }
    },
    [
      abortBgPortraitBatchAndClean,
      appendProxyLog,
      cacheAvatarVisualLock,
      clearBgPortraitTimer,
      enrichPortraitsAppearances,
      mergePortraitContextSnippet,
      showBanner,
      updatePortraitBankWithCompanionSync,
    ],
  );

  const cancelScheduledStreamFrame = useCallback(() => {
    if (streamRafRef.current !== null) {
      cancelAnimationFrame(streamRafRef.current);
      streamRafRef.current = null;
    }
  }, []);

  useEffect(
    () => () => {
      cancelScheduledStreamFrame();
      clearBgPortraitTimer();
      imageAbortControllerRef.current?.abort();
      bgPortraitAbortRef.current?.abort();
      for (const ctrl of singlePortraitAbortMapRef.current.values()) {
        ctrl.abort();
      }
      singlePortraitAbortMapRef.current.clear();
    },
    [cancelScheduledStreamFrame, clearBgPortraitTimer],
  );

  // Model execution engine
  const runModelTurn = useCallback(
    async (
      turnIndex: number,
      snapshotState?: ArkState,
      options?: { continueExisting?: boolean; forceRestart?: boolean },
    ) => {
      if (isGeneratingRef.current && !options?.forceRestart) return;

      // Always read the freshest synchronous state + turnsRef (never stale React closure state)
      const latestRefState = stateRef.current;
      const latestTurns = snapshotState?.turns || turnsRef.current || latestRefState.turns;
      const baseWorkingState: ArkState = snapshotState
        ? { ...snapshotState, turns: latestTurns }
        : { ...latestRefState, turns: latestTurns };

      const baseTurn = baseWorkingState.turns[turnIndex];
      if (!baseTurn) return;
      const targetTurnId = baseTurn.id;
      const isContinueMode = Boolean(
        options?.continueExisting && baseTurn.assistant?.trim(),
      );
      const existingPrefixText = isContinueMode ? baseTurn.assistant || '' : '';
      const existingPrefixRaw = isContinueMode
        ? baseTurn.rawAssistant || baseTurn.assistant || ''
        : '';

      // Capture pre-turn clock so regenerating this turn recalculates from the exact pre-turn anchor
      const existingPreClock = turnPreClockRef.current.get(turnIndex);
      const preTurnClock = existingPreClock
        ? normalizeStoryClock(existingPreClock)
        : normalizeStoryClock(baseWorkingState.memory?.storyClock);
      turnPreClockRef.current.set(turnIndex, preTurnClock);

      // 1. Bump streamSessionRef IMMEDIATELY to isolate this session from any old late callbacks/finally blocks
      const currentSession = streamSessionRef.current + 1;
      streamSessionRef.current = currentSession;

      // 2. Abort any old AbortController and immediately null abortControllerRef BEFORE creating a new one
      cancelScheduledStreamFrame();
      cancelScheduledPersist();
      if (abortControllerRef.current) {
        const staleController = abortControllerRef.current;
        abortControllerRef.current = null;
        staleController.abort();
      }

      const controller = new AbortController();
      abortControllerRef.current = controller;
      const startTs = Date.now();
      streamAbortedRef.current = false;
      isGeneratingRef.current = true;
      streamTargetRef.current = {
        turnIndex,
        turnId: targetTurnId,
        text: existingPrefixText,
      };
      setIsGenerating(true);
      setGenPhase('connecting');
      setStreamingState({
        turnIndex,
        turnId: targetTurnId,
        text: existingPrefixText,
      });
      setGenStatus({
        text: 'Đang kết nối máy chủ...',
        isErr: false,
      });

      // Clear target turn's assistant text synchronously BEFORE building the API payload when starting fresh / Regenerate.
      // In "Nối tiếp đoạn dở" mode, NEVER wipe the existing prose!
      // Keep any existing `mvuState` intact until a newer snapshot arrives so the MVU strip never flickers or resets to empty.
      let workingState: ArkState = baseWorkingState;
      if (!isContinueMode) {
        const clearedTurns = baseWorkingState.turns.map((t) =>
          t.id === targetTurnId
            ? {
                ...t,
                assistant: '',
                rawAssistant: undefined,
                lkChoices: undefined,
                incompleteReason: undefined,
              }
            : t,
        );
        const compKey = activeStoryCompanionIdRef.current;
        workingState = {
          ...baseWorkingState,
          turns: clearedTurns,
          companionStories: compKey
            ? { ...baseWorkingState.companionStories, [compKey]: clearedTurns }
            : baseWorkingState.companionStories,
        };
        stateRef.current = workingState;
        turnsRef.current = clearedTurns;
        updateTurnsWithCompanionSync((turns) =>
          turns.map((t) =>
            t.id === targetTurnId
              ? {
                  ...t,
                  assistant: '',
                  rawAssistant: undefined,
                  lkChoices: undefined,
                  incompleteReason: undefined,
                }
              : t,
          ),
        );
      }

      // Flush the full accumulated stream chunk immediately (zero typewriter slicing/delay).
      // Coalesce bursts arriving within the same paint frame (~16ms) so very long turns stay fluid.
      const flushStreamChunk = () => {
        streamRafRef.current = null;
        if (streamAbortedRef.current || streamSessionRef.current !== currentSession) {
          return;
        }
        const target = streamTargetRef.current;
        if (!target) return;
        setStreamingState({
          turnIndex: target.turnIndex,
          turnId: target.turnId,
          text: target.text,
        });
      };

      let result: Awaited<ReturnType<typeof executeModelTurn>>;
      try {
        result = await executeModelTurn({
          state: workingState,
          turnIndex,
          signal: controller.signal,
          isCurrentSession: () => streamSessionRef.current === currentSession,
          ...(isContinueMode
            ? {
                continueFromExisting: {
                  existingText: existingPrefixText,
                  existingRawText: existingPrefixRaw,
                },
              }
            : {}),
          onChunk: (accumulated) => {
            if (
              streamAbortedRef.current ||
              streamSessionRef.current !== currentSession
            ) {
              return;
            }
            const displayAccumulated = isContinueMode
              ? mergeContinuationProse(existingPrefixText, accumulated)
              : accumulated;
            const isFirstChunk =
              !streamTargetRef.current?.text ||
              streamTargetRef.current.text === existingPrefixText;
            streamTargetRef.current = {
              turnIndex,
              turnId: targetTurnId,
              text: displayAccumulated,
            };
            if (isFirstChunk || document.hidden) {
              cancelScheduledStreamFrame();
              setStreamingState({
                turnIndex,
                turnId: targetTurnId,
                text: displayAccumulated,
              });
            } else if (streamRafRef.current === null) {
              streamRafRef.current = requestAnimationFrame(flushStreamChunk);
            }
          },
          onResetStream: () => {
            if (
              streamAbortedRef.current ||
              streamSessionRef.current !== currentSession
            ) {
              return;
            }
            cancelScheduledStreamFrame();
            streamTargetRef.current = {
              turnIndex,
              turnId: targetTurnId,
              text: existingPrefixText,
            };
            setStreamingState({
              turnIndex,
              turnId: targetTurnId,
              text: existingPrefixText,
            });
          },
          onPhaseChange: (phase) => {
            if (
              streamAbortedRef.current ||
              controller.signal.aborted ||
              streamSessionRef.current !== currentSession
            ) {
              return;
            }
            setGenPhase(phase);
            setGenStatus({
              text:
                phase === 'receiving'
                  ? isContinueMode
                    ? 'Đang nhận dữ liệu (nối tiếp)...'
                    : 'Đang nhận dữ liệu...'
                  : 'Đang kết nối máy chủ...',
              isErr: false,
            });
          },
          onLog: appendProxyLog,
        });
      } catch (unexpectedErr) {
        if (streamSessionRef.current !== currentSession) {
          return;
        }
        const msg =
          unexpectedErr instanceof Error
            ? unexpectedErr.message
            : String(unexpectedErr);
        const isAbortErr =
          controller.signal.aborted ||
          (unexpectedErr instanceof DOMException &&
            unexpectedErr.name === 'AbortError') ||
          (unexpectedErr instanceof Error &&
            (unexpectedErr.name === 'AbortError' ||
              /abort/i.test(unexpectedErr.message)));
        result = {
          ok: false,
          text: `[Lỗi luồng stream] ${msg}`,
          statusLabel: 'Lỗi luồng',
          aborted: isAbortErr,
        };
      }

      // STRICT SESSION ISOLATION: if a newer session (Delete / Regenerate / New Turn) took over,
      // exit immediately and NEVER touch abortControllerRef, streamingState, isGenerating, or turns.
      if (streamSessionRef.current !== currentSession) {
        return;
      }

      // If user already pressed Stop (or AbortSignal triggered), smoothly return to idle without any error notice
      if (
        streamAbortedRef.current ||
        result.aborted ||
        controller.signal.aborted
      ) {
        if (!streamAbortedRef.current && streamSessionRef.current === currentSession) {
          const partialText =
            streamTargetRef.current?.text || existingPrefixText || '';
          cancelScheduledStreamFrame();
          streamTargetRef.current = null;
          if (abortControllerRef.current === controller) {
            abortControllerRef.current = null;
          }
          isGeneratingRef.current = false;
          setStreamingState(null);
          setIsGenerating(false);
          setGenPhase('idle');
          if (partialText) {
            const cleanPartial = sanitizeCompletedStoryResponse(partialText);
            updateTurnsWithCompanionSync((turns) =>
              turns.map((t) =>
                t.id === targetTurnId
                  ? {
                      ...t,
                      assistant: cleanPartial,
                      ...(partialText !== cleanPartial
                        ? { rawAssistant: partialText }
                        : {}),
                      incompleteReason: 'interrupted',
                    }
                  : t,
              ),
            );
            window.setTimeout(() => {
              flushPersistNow(stateRef.current, 'turn_partial');
            }, 0);
          }
          setGenStatus({
            text: partialText ? 'Đã dừng (đã giữ phần đã viết)' : 'Sẵn sàng',
            isErr: false,
          });
        }
        return;
      }

      const elapsedMs = Math.max(1, Date.now() - startTs);
      const streamedSnapshotBeforeFinish = streamTargetRef.current?.text || '';
      const hasPreservableStreamedText =
        !result.ok &&
        (isContinueMode
          ? Boolean(existingPrefixText.trim())
          : streamedSnapshotBeforeFinish.trim().length >= 15);

      const effectiveOk = result.ok || hasPreservableStreamedText;
      const effectiveIncompleteReason: 'length' | 'interrupted' | undefined =
        result.incompleteReason ||
        (hasPreservableStreamedText ? 'interrupted' : undefined);

      let rawFinalText = '';
      let finalText = '';
      if (isContinueMode) {
        if (result.ok) {
          const contRaw = result.rawText || result.text || '';
          const contClean = sanitizeCompletedStoryResponse(
            result.text || contRaw,
          );
          finalText = mergeContinuationProse(existingPrefixText, contClean);
          rawFinalText = existingPrefixRaw
            ? `${existingPrefixRaw}\n${contRaw}`
            : contRaw;
        } else {
          finalText =
            streamedSnapshotBeforeFinish.trim().length >
            existingPrefixText.trim().length
              ? sanitizeCompletedStoryResponse(streamedSnapshotBeforeFinish) ||
                existingPrefixText
              : existingPrefixText;
          rawFinalText = existingPrefixRaw || finalText;
        }
      } else if (result.ok) {
        rawFinalText =
          result.rawText || streamedSnapshotBeforeFinish || result.text || '';
        finalText = sanitizeCompletedStoryResponse(
          result.text || rawFinalText,
        );
      } else if (hasPreservableStreamedText) {
        rawFinalText = streamedSnapshotBeforeFinish;
        finalText =
          sanitizeCompletedStoryResponse(streamedSnapshotBeforeFinish) ||
          streamedSnapshotBeforeFinish.trim();
      } else {
        rawFinalText = result.rawText || result.text || '';
        finalText = result.text || rawFinalText;
      }

      if (streamSessionRef.current !== currentSession) {
        return;
      }
      cancelScheduledStreamFrame();
      streamTargetRef.current = null;
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      isGeneratingRef.current = false;
      setStreamingState(null);
      setIsGenerating(false);
      setGenPhase('idle');

      // Verify target turn still exists (protect against cross-page overwrite if deleted mid-flight)
      const latest = stateRef.current;
      const resolvedTurnIndex = latest.turns.findIndex(
        (t) => t.id === targetTurnId,
      );
      if (resolvedTurnIndex === -1) {
        setGenStatus({ text: 'Sẵn sàng', isErr: false });
        return;
      }

      // Deterministically advance Story Clock on every completed turn (independent of system wall-clock)
      const activeCompForClock = getStoryBoundCompanionFromState(latest);
      const curClock = normalizeStoryClock(latest.memory?.storyClock);
      let nextStoryClock: StoryClockState = curClock;
      let nextCultivationAfterTurn = latest.memory?.cultivation;
      let turnClockSnapshot: string | undefined;

      const mcNameForBreakthrough =
        activeCompForClock?.mc?.name || latest.player?.name || '';
      const combinedSceneText = `${baseTurn.user || ''}\n${finalText}`;

      const isEidolonWorldForClock =
        latest.world?.genre === 'eidolon_vrmmo' ||
        latest.world?.genre === 'xianxia_vrmmo' ||
        latest.world?.genre === 'kairo_studio';
      if (result.ok && finalText && curClock.enabled && !isEidolonWorldForClock) {
        if (curClock.autoAdvance) {
          const clockBase =
            clockToEpochMinutes(curClock) >= clockToEpochMinutes(preTurnClock)
              ? curClock
              : preTurnClock;
          const stepped = advanceStoryClockFromTurn(clockBase, {
            userText: baseTurn.user || '',
            assistantText: finalText,
            turnIndex: resolvedTurnIndex,
            worldHint:
              activeCompForClock?.worldSetting || latest.world?.name || '',
          });
          nextStoryClock = stepped.nextClock;
          turnClockSnapshot = formatStoryClock(nextStoryClock).compactLabel;

          let breakthroughReadyNotice = false;
          let masteryProgressNotice: string[] = [];
          let bottleneckNotice: string[] = [];
          let storyBreakthroughBanner: string | undefined;

          if (latest.memory?.cultivation?.enabled) {
            let previewCult = latest.memory.cultivation;
            if (stepped.deltaMinutes > 0) {
              const previewCalc = applyClockDeltaToCultivation(
                previewCult,
                stepped.deltaMinutes,
                {
                  sceneText: combinedSceneText,
                  reason: stepped.reason,
                },
              );
              previewCult = previewCalc.nextProfile ?? previewCult;
              breakthroughReadyNotice = previewCalc.becameReadyToBreakthrough;
              masteryProgressNotice = previewCalc.masteryProgressNotes;
              bottleneckNotice = [
                ...previewCalc.lockedTechniques,
                ...previewCalc.lockedMoves,
              ];
            }
            let storyConstitutionBanner: string | undefined;
            const btPreview = detectAndSyncStoryBreakthrough(previewCult, {
              userText: baseTurn.user || '',
              assistantText: finalText,
              mcName: mcNameForBreakthrough,
            });
            if (btPreview.synced) {
              previewCult = btPreview.nextProfile;
              storyBreakthroughBanner = btPreview.bannerMessage;
            }
            const constPreview = detectAndSyncStoryConstitutionEvents(previewCult, {
              userText: baseTurn.user || '',
              assistantText: finalText,
              mcName: mcNameForBreakthrough,
            });
            if (constPreview.synced) {
              previewCult = constPreview.nextProfile;
              storyConstitutionBanner = constPreview.bannerMessage;
            }
            nextCultivationAfterTurn = previewCult;

            updateMemoryWithCompanionSync((prev) => {
              let cultUpdated = prev.cultivation;
              if (cultUpdated?.enabled) {
                if (stepped.deltaMinutes > 0) {
                  cultUpdated =
                    applyClockDeltaToCultivation(
                      cultUpdated,
                      stepped.deltaMinutes,
                      {
                        sceneText: combinedSceneText,
                        reason: stepped.reason,
                      },
                    ).nextProfile ?? cultUpdated;
                }
                const btSync = detectAndSyncStoryBreakthrough(cultUpdated, {
                  userText: baseTurn.user || '',
                  assistantText: finalText,
                  mcName: mcNameForBreakthrough,
                });
                if (btSync.synced) {
                  cultUpdated = btSync.nextProfile;
                }
                const constSync = detectAndSyncStoryConstitutionEvents(cultUpdated, {
                  userText: baseTurn.user || '',
                  assistantText: finalText,
                  mcName: mcNameForBreakthrough,
                });
                if (constSync.synced) {
                  cultUpdated = constSync.nextProfile;
                }
              }
              return {
                ...prev,
                storyClock: nextStoryClock,
                cultivation: cultUpdated,
              };
            });

            if (storyBreakthroughBanner) {
              showBanner(storyBreakthroughBanner);
            } else if (storyConstitutionBanner) {
              showBanner(storyConstitutionBanner);
            } else if (breakthroughReadyNotice) {
              showBanner(
                'Đã tích đủ tu vi/nội lực — Sẵn sàng đột phá cảnh giới trong Hồ sơ Tu luyện!',
              );
            } else if (masteryProgressNotice.length > 0) {
              showBanner(
                `Tiến độ tu luyện theo truyện: ${masteryProgressNotice.slice(0, 3).join(' · ')}.`,
              );
            } else if (bottleneckNotice.length > 0) {
              showBanner(
                `Chạm bình cảnh: ${bottleneckNotice.slice(0, 2).join(', ')} — mở Hồ sơ Tu luyện để xem hướng đột phá.`,
              );
            }
          } else {
            updateMemoryWithCompanionSync((prev) => ({
              ...prev,
              storyClock: nextStoryClock,
            }));
          }
        } else {
          turnClockSnapshot = formatStoryClock(curClock).compactLabel;
          // Even when Story Clock autoAdvance is paused, still sync confirmed story realm breakthroughs & constitution evolutions
          if (latest.memory?.cultivation?.enabled) {
            let previewCult = latest.memory.cultivation;
            const btPreview = detectAndSyncStoryBreakthrough(previewCult, {
              userText: baseTurn.user || '',
              assistantText: finalText,
              mcName: mcNameForBreakthrough,
            });
            if (btPreview.synced) {
              previewCult = btPreview.nextProfile;
            }
            const constPreview = detectAndSyncStoryConstitutionEvents(previewCult, {
              userText: baseTurn.user || '',
              assistantText: finalText,
              mcName: mcNameForBreakthrough,
            });
            if (constPreview.synced) {
              previewCult = constPreview.nextProfile;
            }
            if (btPreview.synced || constPreview.synced) {
              nextCultivationAfterTurn = previewCult;
              updateMemoryWithCompanionSync((prev) => {
                if (!prev.cultivation?.enabled) return prev;
                let cultUpdated = prev.cultivation;
                const btSync = detectAndSyncStoryBreakthrough(cultUpdated, {
                  userText: baseTurn.user || '',
                  assistantText: finalText,
                  mcName: mcNameForBreakthrough,
                });
                if (btSync.synced) cultUpdated = btSync.nextProfile;
                const constSync = detectAndSyncStoryConstitutionEvents(cultUpdated, {
                  userText: baseTurn.user || '',
                  assistantText: finalText,
                  mcName: mcNameForBreakthrough,
                });
                if (constSync.synced) cultUpdated = constSync.nextProfile;
                return { ...prev, cultivation: cultUpdated };
              });
              if (btPreview.synced && btPreview.bannerMessage) {
                showBanner(btPreview.bannerMessage);
              } else if (constPreview.synced && constPreview.bannerMessage) {
                showBanner(constPreview.bannerMessage);
              }
            }
          }
        }
      } else if (result.ok && finalText && latest.memory?.cultivation?.enabled) {
        // Even if Story Clock is disabled, honor explicit story-driven training, realm breakthroughs & constitution evolutions
        const combinedLower = combinedSceneText.toLowerCase();
        const practicedAnyNamed = latest.memory.cultivation.techniques.some(
          (t) =>
            (t.name.length >= 3 &&
              combinedLower.includes(t.name.toLowerCase())) ||
            Boolean(
              t.moves?.some(
                (mv) =>
                  mv.name.length >= 3 &&
                  combinedLower.includes(mv.name.toLowerCase()),
              ),
            ),
        );
        let previewCult = latest.memory.cultivation;
        let masteryNotes: string[] = [];
        if (practicedAnyNamed) {
          const previewCalc = applyClockDeltaToCultivation(previewCult, 30, {
            sceneText: combinedSceneText,
            reason: 'Tu luyện theo diễn biến cốt truyện',
            forceActiveTraining: true,
          });
          previewCult = previewCalc.nextProfile ?? previewCult;
          masteryNotes = previewCalc.masteryProgressNotes;
        }
        const btPreview = detectAndSyncStoryBreakthrough(previewCult, {
          userText: baseTurn.user || '',
          assistantText: finalText,
          mcName: mcNameForBreakthrough,
        });
        if (btPreview.synced) {
          previewCult = btPreview.nextProfile;
        }
        const constPreview = detectAndSyncStoryConstitutionEvents(previewCult, {
          userText: baseTurn.user || '',
          assistantText: finalText,
          mcName: mcNameForBreakthrough,
        });
        if (constPreview.synced) {
          previewCult = constPreview.nextProfile;
        }
        if (practicedAnyNamed || btPreview.synced || constPreview.synced) {
          nextCultivationAfterTurn = previewCult;
          updateMemoryWithCompanionSync((prev) => {
            if (!prev.cultivation?.enabled) return prev;
            let cultUpdated = practicedAnyNamed
              ? (applyClockDeltaToCultivation(prev.cultivation, 30, {
                  sceneText: combinedSceneText,
                  reason: 'Tu luyện theo diễn biến cốt truyện',
                  forceActiveTraining: true,
                }).nextProfile ?? prev.cultivation)
              : prev.cultivation;
            const btSync = detectAndSyncStoryBreakthrough(cultUpdated, {
              userText: baseTurn.user || '',
              assistantText: finalText,
              mcName: mcNameForBreakthrough,
            });
            if (btSync.synced) {
              cultUpdated = btSync.nextProfile;
            }
            const constSync = detectAndSyncStoryConstitutionEvents(cultUpdated, {
              userText: baseTurn.user || '',
              assistantText: finalText,
              mcName: mcNameForBreakthrough,
            });
            if (constSync.synced) {
              cultUpdated = constSync.nextProfile;
            }
            return {
              ...prev,
              cultivation: cultUpdated,
            };
          });
          if (btPreview.synced && btPreview.bannerMessage) {
            showBanner(btPreview.bannerMessage);
          } else if (constPreview.synced && constPreview.bannerMessage) {
            showBanner(constPreview.bannerMessage);
          } else if (masteryNotes.length > 0) {
            showBanner(
              `Tiến độ tu luyện theo truyện: ${masteryNotes.slice(0, 3).join(' · ')}.`,
            );
          }
        }
      }

      let extractedBeatPrompts: ReturnType<typeof extractStoryImageBeatPrompts> = null;
      let extractedLkChoices: ReturnType<typeof extractLkChoicesFromText> = [];
      if (result.ok) {
        try {
          extractedBeatPrompts = extractStoryImageBeatPrompts(
            rawFinalText || result.text || '',
          );
        } catch {
          extractedBeatPrompts = null;
        }
        try {
          extractedLkChoices = extractLkChoicesFromText(
            rawFinalText || result.text || '',
          ).slice(0, 4);
        } catch {
          extractedLkChoices = [];
        }
      }

      let extractedMvuState: ReturnType<typeof extractMvuStateFromText> = null;
      if (result.ok) {
        try {
          const mvuEligibilityForSave = getMvuEligibility(latest);
          const priorBranchTurnsForMvu =
            resolvedTurnIndex > 0 ? latest.turns.slice(0, resolvedTurnIndex) : [];
          const previousMvuBeforeTurn =
            mvuEligibilityForSave.eligible && resolvedTurnIndex > 0
              ? resolveMvuSnapshotForPage({
                  turns: latest.turns || [],
                  pageIndex: resolvedTurnIndex - 1,
                }).snapshot
              : null;
          const mvuMcNameForSave =
            getShowbizMcProfile(latest).name || latest.player?.name || '';
          const mvuTurnUserText = latest.turns?.[resolvedTurnIndex]?.user || '';
          const rawExtractedMvuState = extractMvuStateFromText(
            rawFinalText || result.text || '',
            {
              previousMvu: previousMvuBeforeTurn,
              mcName: mvuMcNameForSave,
              flavor: mvuEligibilityForSave.flavor,
              apocalypseProfile: latest.world?.apocalypseProfile,
              differentLifeProfile: latest.world?.differentLifeProfile,
              cyberpunkProfile: latest.world?.cyberpunkProfile,
              webnovelProfile: latest.world?.webnovelProfile,
              tycoonCashbackProfile: latest.world?.tycoonCashbackProfile,
              xianxiaVrmmoProfile: latest.world?.xianxiaVrmmoProfile,
              userText: mvuTurnUserText,
              cardVars:
                mvuEligibilityForSave.flavor === 'sillytavern_card'
                  ? latest.cardVars && Object.keys(latest.cardVars).length > 0
                    ? latest.cardVars
                    : readStoredTavernHelperVars()
                  : undefined,
            },
          );
          if (rawExtractedMvuState && mvuEligibilityForSave.eligible) {
            const boundCompForMvu = getStoryBoundCompanionFromState(latest);
            try {
              extractedMvuState = mergeMvuSnapshotPreservingHistory({
                incoming: rawExtractedMvuState,
                previousMvu: previousMvuBeforeTurn,
                historicalTurns: priorBranchTurnsForMvu,
                currentTurnUser: mvuTurnUserText,
                currentTurnProse: finalText || '',
                currentTurnRawAssistant: rawFinalText || result.text || '',
                flavor: mvuEligibilityForSave.flavor,
                lorebook: latest.world?.lorebook,
                mcName: mvuMcNameForSave,
                player: latest.player,
                showbizPhone: latest.showbizPhone,
                portraits: latest.portraitBank?.portraits,
                companionNpcs: boundCompForMvu?.npcs,
                characterStates: latest.memory?.characterStates,
                memoryEntries: latest.memory?.entries,
                pokemonStarter: latest.world?.pokemonStarter,
              });
            } catch {
              extractedMvuState = rawExtractedMvuState;
            }
            if (
              mvuEligibilityForSave.flavor === 'football' &&
              extractedMvuState?.football
            ) {
              const prevFoot = previousMvuBeforeTurn?.football;
              const enforced = enforceFootballLevelUpConsistency(
                extractedMvuState.football,
                {
                  prev: prevFoot,
                  hudText: rawFinalText || finalText,
                },
              );
              const didOvrIncrease =
                enforced.leveledUp ||
                Boolean(prevFoot && enforced.meta.ovr > prevFoot.ovr);
              extractedMvuState = {
                ...extractedMvuState,
                destiny: {
                  ...extractedMvuState.destiny,
                  realm: `OVR ${enforced.meta.ovr} · POT ${enforced.meta.potential}`,
                },
                football: enforced.meta,
              };
              const hudNeedsPatch =
                enforced.leveledUp ||
                enforced.statsChanged ||
                didOvrIncrease ||
                /⚽?\s*\[EA\s*(?:SPORTS\s*)?FC\s*26\s*[·|]\s*PLAYER\s*CAREER\s*HUD\]/i.test(
                  finalText,
                );
              if (hudNeedsPatch) {
                finalText = patchFootballHudTextWithMeta(
                  finalText,
                  enforced.meta,
                  {
                    leveledUp: didOvrIncrease,
                    statsChanged: enforced.statsChanged,
                  },
                );
                if (rawFinalText) {
                  rawFinalText = patchFootballHudTextWithMeta(
                    rawFinalText,
                    enforced.meta,
                    {
                      leveledUp: didOvrIncrease,
                      statsChanged: enforced.statsChanged,
                      updateJsonBlock: true,
                    },
                  );
                }
              }
            }
            if (
              mvuEligibilityForSave.flavor === 'eidolon_vrmmo' &&
              extractedMvuState?.eidolonVrmmo
            ) {
              finalText = patchEidolonHudTextWithSanitizedMeta(
                finalText,
                extractedMvuState.eidolonVrmmo,
              );
              if (rawFinalText) {
                rawFinalText = patchEidolonHudTextWithSanitizedMeta(
                  rawFinalText,
                  extractedMvuState.eidolonVrmmo,
                );
              }
            }
            if (
              mvuEligibilityForSave.flavor === 'xianxia_vrmmo' &&
              extractedMvuState?.eidolonVrmmo
            ) {
              finalText = patchXianxiaVrmmoHudTextWithSanitizedMeta(
                finalText,
                extractedMvuState.eidolonVrmmo,
              );
              if (rawFinalText) {
                rawFinalText = patchXianxiaVrmmoHudTextWithSanitizedMeta(
                  rawFinalText,
                  extractedMvuState.eidolonVrmmo,
                );
              }
            }
          } else {
            extractedMvuState = rawExtractedMvuState;
          }

          if (
            mvuEligibilityForSave.flavor === 'football' ||
            /EA\s*(?:SPORTS\s*)?FC\s*26/i.test(finalText)
          ) {
            const prevTurnForFootball =
              resolvedTurnIndex > 0 ? latest.turns[resolvedTurnIndex - 1] : undefined;
            const prevTurnFootballOvr =
              extractFootballOvrFromText(
                prevTurnForFootball?.assistant || prevTurnForFootball?.rawAssistant,
              ) ?? previousMvuBeforeTurn?.football?.ovr;

            const normFinal = normalizeFootballLevelUpHud(
              finalText,
              prevTurnFootballOvr,
              {
                allowBumpWithoutPrevOvr: resolvedTurnIndex === 0,
                updateJsonBlock: false,
              },
            );
            if (normFinal.text !== finalText) {
              finalText = normFinal.text;
            }
            if (rawFinalText) {
              const normRaw = normalizeFootballLevelUpHud(
                rawFinalText,
                prevTurnFootballOvr,
                {
                  allowBumpWithoutPrevOvr: resolvedTurnIndex === 0,
                  updateJsonBlock: true,
                },
              );
              if (normRaw.text !== rawFinalText) {
                rawFinalText = normRaw.text;
              }
            }
            if (normFinal.updatedOvr !== undefined) {
              if (extractedMvuState?.football) {
                const nextOvr = Math.max(
                  extractedMvuState.football.ovr,
                  normFinal.updatedOvr,
                );
                extractedMvuState = {
                  ...extractedMvuState,
                  destiny: {
                    ...extractedMvuState.destiny,
                    realm: `OVR ${nextOvr} · POT ${extractedMvuState.football.potential}`,
                  },
                  football: {
                    ...extractedMvuState.football,
                    ovr: nextOvr,
                    ...(normFinal.xpCurrent !== undefined
                      ? { xpCurrent: normFinal.xpCurrent }
                      : {}),
                    ...(normFinal.xpRequired !== undefined
                      ? { xpRequired: normFinal.xpRequired }
                      : {}),
                  },
                };
              } else if (normFinal.leveledUp && previousMvuBeforeTurn?.football) {
                const baseFoot = previousMvuBeforeTurn.football;
                extractedMvuState = {
                  ...previousMvuBeforeTurn,
                  destiny: {
                    ...previousMvuBeforeTurn.destiny,
                    realm: `OVR ${normFinal.updatedOvr} · POT ${baseFoot.potential}`,
                  },
                  football: {
                    ...baseFoot,
                    ovr: normFinal.updatedOvr,
                    ...(normFinal.xpCurrent !== undefined
                      ? { xpCurrent: normFinal.xpCurrent }
                      : {}),
                    ...(normFinal.xpRequired !== undefined
                      ? { xpRequired: normFinal.xpRequired }
                      : {}),
                  },
                };
              }
            }
          }
        } catch (mvuErr) {
          appendProxyLog(
            `[MVU] Bỏ qua khối cập nhật biến lỗi cuối lượt (vẫn giữ trọn chính văn): ${
              mvuErr instanceof Error ? mvuErr.message : String(mvuErr)
            }`,
          );
          extractedMvuState = null;
        }
      } else if (
        finalText &&
        (getMvuEligibility(latest).flavor === 'football' ||
          /EA\s*(?:SPORTS\s*)?FC\s*26/i.test(finalText))
      ) {
        const prevTurnForFootball =
          resolvedTurnIndex > 0 ? latest.turns[resolvedTurnIndex - 1] : undefined;
        const prevTurnFootballOvr =
          extractFootballOvrFromText(
            prevTurnForFootball?.assistant || prevTurnForFootball?.rawAssistant,
          ) ?? prevTurnForFootball?.mvuState?.football?.ovr;
        const normInterrupted = normalizeFootballLevelUpHud(
          finalText,
          prevTurnFootballOvr,
          { allowBumpWithoutPrevOvr: resolvedTurnIndex === 0 },
        );
        if (normInterrupted.text !== finalText) {
          finalText = normInterrupted.text;
        }
      }

      const savedRawAssistant =
        rawFinalText && rawFinalText.trim() !== finalText.trim()
          ? rawFinalText
          : undefined;

      let nextCardVarsAfterTurn: Record<string, unknown> | undefined;
      let cardVarsChangedAfterTurn = false;
      const rawCardResponseSource = rawFinalText || result.text || finalText || '';
      const hasCardVarDirectiveInReply =
        Boolean(latest.world?.characterCard) ||
        /<(?:UpdateVariable|JSONPatch)\b|\{\{\s*(?:set|add)(?:global)?var::/i.test(
          rawCardResponseSource,
        );
      if (rawCardResponseSource && hasCardVarDirectiveInReply) {
        try {
          const currentCardVars =
            latest.cardVars && Object.keys(latest.cardVars).length > 0
              ? latest.cardVars
              : readStoredTavernHelperVars();
          const parsedVarUpdate = parseAndApplyCardVariableUpdates(
            rawCardResponseSource,
            currentCardVars,
          );
          if (parsedVarUpdate.changed) {
            nextCardVarsAfterTurn = parsedVarUpdate.nextVars;
            cardVarsChangedAfterTurn = true;
            syncingCardVarsFromStateRef.current = true;
            try {
              writeStoredTavernHelperVars(parsedVarUpdate.nextVars);
            } finally {
              syncingCardVarsFromStateRef.current = false;
            }
          }
        } catch {
          // Keep existing cardVars if variable update block is malformed
        }
      }

      const prevAttachedImages = getTurnAttachedImages(baseTurn);
      const extractedVisualMemory = result.ok
        ? extractVisualMemoryFromText(
            rawFinalText || result.text || '',
            resolvedTurnIndex + 1,
          )
        : '';
      let resolvedVisualMemory = extractedVisualMemory;
      if (
        !resolvedVisualMemory &&
        result.ok &&
        finalText &&
        (prevAttachedImages.length > 0 ||
          (baseTurn.attachedImageClearedCount || 0) > 0 ||
          Boolean(baseTurn.imageCaption?.trim()))
      ) {
        if (baseTurn.visualMemoryLog?.trim() && prevAttachedImages.length === 0) {
          resolvedVisualMemory = baseTurn.visualMemoryLog.trim();
        } else {
          const activeCompForVisual = getActiveCompanionFromState(latest);
          const mcNameForVisual = (
            activeCompForVisual?.mc?.name ||
            latest.player?.name ||
            ''
          ).trim();
          const sceneCharsForVisual = resolveActiveSceneCharacters({
            currentUserText: baseTurn.user || '',
            currentAiText: finalText,
            recentTurns: latest.turns.slice(
              Math.max(0, resolvedTurnIndex - 3),
              resolvedTurnIndex,
            ),
            mcName: mcNameForVisual,
            mcPronoun: latest.player?.pronoun || '',
            npcs: activeCompForVisual?.npcs || [],
            portraits: latest.portraitBank?.portraits || [],
            characterStates: latest.memory?.characterStates || [],
          });
          resolvedVisualMemory = buildFallbackVisualMemoryLog({
            pageNumber: resolvedTurnIndex + 1,
            mcName: mcNameForVisual,
            presentNames: sceneCharsForVisual.presentNames,
            imageCaption: baseTurn.imageCaption,
            userText: baseTurn.user,
            assistantText: finalText,
            imageCount:
              prevAttachedImages.length ||
              baseTurn.attachedImageClearedCount ||
              1,
          });
        }
      }

      const shouldAutoClearAttachedImages =
        result.ok &&
        Boolean(finalText) &&
        prevAttachedImages.length > 0 &&
        latest.config.chatImageAutoClearAfterReply !== false;

      if (shouldAutoClearAttachedImages) {
        releaseTurnAttachedImageMedia(baseTurn, resolvedTurnIndex, {
          deleteVaultBlobs: true,
        });
      }

      if (finalText) {
        updateTurnsWithCompanionSync((turns) => {
          const mapped = turns.map((t) =>
            t.id === targetTurnId
              ? {
                  ...t,
                  assistant: finalText,
                  ...(savedRawAssistant
                    ? { rawAssistant: savedRawAssistant }
                    : { rawAssistant: undefined }),
                  ...(extractedBeatPrompts
                    ? { storyImagePrompts: extractedBeatPrompts }
                    : {}),
                  ...(extractedLkChoices.length > 0
                    ? { lkChoices: extractedLkChoices }
                    : isContinueMode
                      ? {}
                      : { lkChoices: undefined }),
                  ...(extractedMvuState ? { mvuState: extractedMvuState } : {}),
                  ...(resolvedVisualMemory
                    ? { visualMemoryLog: resolvedVisualMemory }
                    : {}),
                  incompleteReason: effectiveIncompleteReason,
                  ...(effectiveOk ? { durationMs: elapsedMs } : {}),
                  ...(turnClockSnapshot
                    ? { storyClockSnapshot: turnClockSnapshot }
                    : {}),
                  ...(shouldAutoClearAttachedImages
                    ? {
                        imageData: '',
                        imageList: undefined,
                        attachedImageClearedCount:
                          (t.attachedImageClearedCount || 0) +
                          prevAttachedImages.length,
                      }
                    : {}),
                }
              : t,
          );
          return pruneOldTurnAttachedImages(mapped, {
            keepLatestPages: ATTACHED_IMAGE_RETENTION_PAGES,
            releaseMedia: true,
          }).turns;
        });
      }

      const resolvedStatusLabel =
        effectiveIncompleteReason === 'length'
          ? 'Đã chạm giới hạn độ dài của lần gọi này — bấm Nối tiếp để viết phần còn lại'
          : effectiveIncompleteReason === 'interrupted'
            ? 'Luồng bị ngắt giữa chừng — đã giữ nguyên phần đã viết, bấm Nối tiếp đoạn dở để viết tiếp'
            : result.statusLabel;

      setGenStatus({
        text: resolvedStatusLabel,
        isErr: !effectiveOk,
      });

      if (effectiveIncompleteReason === 'length') {
        showBanner(
          'Đã chạm giới hạn độ dài của lần gọi này — bấm "Nối tiếp đoạn dở" để viết phần còn lại (không cần làm lại từ đầu).',
        );
      } else if (effectiveIncompleteReason === 'interrupted') {
        showBanner(
          'Luồng kết nối bị ngắt giữa chừng — đã giữ nguyên toàn bộ phần chữ đã xuất. Bấm "Nối tiếp đoạn dở" để viết tiếp.',
        );
      } else if (!result.ok && prevAttachedImages.length > 0) {
        const firstLine = (result.text || '').split('\n')[0]?.trim();
        showBanner(
          firstLine
            ? `${firstLine} — Bạn có thể bấm × trên từng ảnh để gỡ bớt hoặc thử gửi lại.`
            : 'Gửi ảnh đính kèm tới AI thất bại. Bạn có thể bấm × trên từng ảnh để gỡ bớt hoặc thử gửi lại.',
          'err',
        );
      }

      // Auto-generate sequential 3-beat story illustrations (non-blocking) when enabled & ComfyUI/Seedream is configured
      const rawUpdatedTurnsSnapshot = finalText
        ? latest.turns.map((t) =>
            t.id === targetTurnId
              ? {
                  ...t,
                  assistant: finalText,
                  ...(savedRawAssistant
                    ? { rawAssistant: savedRawAssistant }
                    : { rawAssistant: undefined }),
                  ...(extractedBeatPrompts
                    ? { storyImagePrompts: extractedBeatPrompts }
                    : {}),
                  ...(extractedLkChoices.length > 0
                    ? { lkChoices: extractedLkChoices }
                    : isContinueMode
                      ? {}
                      : { lkChoices: undefined }),
                  ...(extractedMvuState ? { mvuState: extractedMvuState } : {}),
                  ...(resolvedVisualMemory
                    ? { visualMemoryLog: resolvedVisualMemory }
                    : {}),
                  incompleteReason: effectiveIncompleteReason,
                  ...(effectiveOk ? { durationMs: elapsedMs } : {}),
                  ...(turnClockSnapshot
                    ? { storyClockSnapshot: turnClockSnapshot }
                    : {}),
                  ...(shouldAutoClearAttachedImages
                    ? {
                        imageData: '',
                        imageList: undefined,
                        attachedImageClearedCount:
                          (t.attachedImageClearedCount || 0) +
                          prevAttachedImages.length,
                      }
                    : {}),
                }
              : t,
          )
        : latest.turns;
      const updatedTurnsSnapshot = pruneOldTurnAttachedImages(
        rawUpdatedTurnsSnapshot,
        {
          keepLatestPages: ATTACHED_IMAGE_RETENTION_PAGES,
          releaseMedia: false,
        },
      ).turns;
      const basePostTurnState: ArkState = {
        ...latest,
        memory: {
          ...(latest.memory || createDefaultMemoryConfig()),
          storyClock: nextStoryClock,
          cultivation: nextCultivationAfterTurn,
        },
        turns: updatedTurnsSnapshot,
        ...(cardVarsChangedAfterTurn && nextCardVarsAfterTurn
          ? {
              cardVars: nextCardVarsAfterTurn,
              slots: latest.activeSlotId
                ? (latest.slots || []).map((slot) =>
                    slot.id === latest.activeSlotId
                      ? { ...slot, cardVars: nextCardVarsAfterTurn }
                      : slot,
                  )
                : latest.slots,
            }
          : {}),
      };
      // 2-way Story -> Showbiz Phone sync on every turn commit (handles 24h day rollover, timestamps & daily feed)
      // Only allow story-prose NPC DM/comment ingestion when an actual assistant turn just completed
      const completedAssistantProse = (
        updatedTurnsSnapshot[updatedTurnsSnapshot.length - 1]?.assistant || ''
      ).trim();
      const storyToPhoneSync = syncShowbizPhoneWithStoryClockAndState(
        basePostTurnState,
        basePostTurnState.showbizPhone || createDefaultShowbizPhoneState(),
        { allowStoryNpcActivity: Boolean(completedAssistantProse) },
      );
      const compKeyForTurn = activeStoryCompanionIdRef.current || '';
      const postTurnStateSnapshot: ArkState = storyToPhoneSync.changed
        ? {
            ...basePostTurnState,
            showbizPhone: storyToPhoneSync.nextPhone,
            companionPhones: compKeyForTurn
              ? {
                  ...(basePostTurnState.companionPhones || {}),
                  [compKeyForTurn]: storyToPhoneSync.nextPhone,
                }
              : basePostTurnState.companionPhones || {},
            slots: basePostTurnState.activeSlotId
              ? (basePostTurnState.slots || []).map((slot) =>
                  slot.id === basePostTurnState.activeSlotId
                    ? { ...slot, showbizPhone: storyToPhoneSync.nextPhone }
                    : slot,
                )
              : basePostTurnState.slots,
          }
        : basePostTurnState;
      if (storyToPhoneSync.changed || cardVarsChangedAfterTurn) {
        stateRef.current = postTurnStateSnapshot;
        setState((prev) => ({
          ...prev,
          ...(storyToPhoneSync.changed
            ? {
                showbizPhone: storyToPhoneSync.nextPhone,
                companionPhones: compKeyForTurn
                  ? {
                      ...(prev.companionPhones || {}),
                      [compKeyForTurn]: storyToPhoneSync.nextPhone,
                    }
                  : prev.companionPhones || {},
              }
            : {}),
          ...(cardVarsChangedAfterTurn && nextCardVarsAfterTurn
            ? { cardVars: nextCardVarsAfterTurn }
            : {}),
          slots: prev.activeSlotId
            ? (prev.slots || []).map((slot) =>
                slot.id === prev.activeSlotId
                  ? {
                      ...slot,
                      ...(storyToPhoneSync.changed
                        ? { showbizPhone: storyToPhoneSync.nextPhone }
                        : {}),
                      ...(cardVarsChangedAfterTurn && nextCardVarsAfterTurn
                        ? { cardVars: nextCardVarsAfterTurn }
                        : {}),
                    }
                  : slot,
              )
            : prev.slots,
        }));
        if (
          storyToPhoneSync.changed &&
          storyToPhoneSync.newNotifications &&
          storyToPhoneSync.newNotifications.length > 0
        ) {
          const firstNotif = storyToPhoneSync.newNotifications[0];
          const extra = storyToPhoneSync.newNotifications.length - 1;
          const label =
            firstNotif.kind === 'dm'
              ? `Điện thoại báo tin nhắn mới từ ${firstNotif.senderName}`
              : firstNotif.kind === 'post_comment'
                ? `${firstNotif.senderName} vừa bình luận vào bài MXH của bạn`
                : firstNotif.kind === 'beef'
                  ? `Biến Beef mới từ ${firstNotif.senderName}`
                  : `Thông báo mới từ ${firstNotif.senderName}`;
          showBanner(
            extra > 0
              ? `${label} (+${extra} thông báo mới trên Điện thoại).`
              : `${label}: “${firstNotif.preview.slice(0, 72)}”`,
            'info',
          );
        }
      }
      // Immediately persist Auto-Save to IndexedDB + localStorage as soon as a turn completes
      flushPersistNow(postTurnStateSnapshot, 'turn_complete');

      if (
        result.ok &&
        finalText &&
        latest.storyImage?.enabled &&
        latest.storyImage?.autoGenerate &&
        hasImageGeneratorConfigured(latest.config)
      ) {
        void handleGenerateStoryImage(resolvedTurnIndex, {
          ...baseTurn,
          assistant: finalText,
          ...(savedRawAssistant ? { rawAssistant: savedRawAssistant } : {}),
          ...(extractedBeatPrompts
            ? { storyImagePrompts: extractedBeatPrompts }
            : {}),
        });
      }

      // Instant local Long-Term Memory capture (promises, secrets, relationship milestones, key plot events)
      // Works immediately & durably even offline; AI sync below upgrades matching entries when Proxy is configured.
      if (
        result.ok &&
        finalText &&
        latest.memory?.enabled &&
        latest.memory.autoMemory
      ) {
        const activeCompForLocalMem = getStoryBoundCompanionFromState(latest);
        const knownCharNames = Array.from(
          new Set(
            [
              latest.player?.name || '',
              activeCompForLocalMem?.mc?.name || '',
              ...(activeCompForLocalMem?.npcs || []).map((n) => n.name),
              ...(latest.portraitBank?.portraits || []).map((p) => p.name),
            ].filter(Boolean),
          ),
        );
        const localExtracted = extractLocalLongTermMemories({
          userText: stripStoryPlanningAndMeta(baseTurn.user || ''),
          assistantText: stripStoryPlanningAndMeta(finalText),
          turnIndex: resolvedTurnIndex,
          knownCharacterNames: knownCharNames,
        });
        if (localExtracted.length > 0) {
          updateMemoryWithCompanionSync((prev) => {
            const merged = mergeMemoryEntries(
              prev.entries || [],
              localExtracted,
              knownCharNames,
            );
            return compactLongTermMemory(
              { ...prev, entries: merged },
              knownCharNames,
            ).memory;
          });
        }
      }

      // Auto AI Memory, State Tracker & Rolling Summary when enabled & Proxy API is configured
      if (
        result.ok &&
        finalText &&
        latest.memory?.enabled &&
        (latest.config.proxyUrl || '').trim()
      ) {
        const wantMem = Boolean(latest.memory.autoMemory);
        const wantState = Boolean(latest.memory.autoStateTracker);
        if (wantMem || wantState) {
          void handleRunMemorySync(
            resolvedTurnIndex,
            wantMem && wantState ? 'both' : wantMem ? 'memory' : 'state',
            true,
            postTurnStateSnapshot,
          );
        }

        if (latest.memory.autoRollingSummary) {
          const historyWin = Math.max(1, latest.context?.historyTurns || 16);
          const cutoff = Math.max(0, updatedTurnsSnapshot.length - historyWin);
          const alreadyUpTo =
            latest.memory.rollingSummary?.summarizedUpToTurn || 0;
          if (cutoff > alreadyUpTo) {
            void handleRunRollingSummary(false, true, postTurnStateSnapshot);
          }
        }
      }

      // Background Working Scratchpad (~150 words, every turn) & Hierarchical Rolling Journal (every 5 pages outside 5-turn window, auto-merging every 25 pages)
      if (result.ok && finalText && latest.memory?.enabled) {
        const turnCountAtLaunch = updatedTurnsSnapshot.length;
        const targetTurnId =
          updatedTurnsSnapshot[turnCountAtLaunch - 1]?.id || '';
        const sessionKeyAtLaunch = getMemorySessionKey(postTurnStateSnapshot);
        const epochAtLaunch = getMemorySessionEpoch(sessionKeyAtLaunch);
        const isSameSession = () =>
          getMemorySessionKey(stateRef.current) === sessionKeyAtLaunch;
        const isBgStale = () => {
          const cur = stateRef.current;
          return (
            getMemorySessionKey(cur) !== sessionKeyAtLaunch ||
            getMemorySessionEpoch(sessionKeyAtLaunch) !== epochAtLaunch ||
            cur.turns.length < turnCountAtLaunch ||
            (Boolean(targetTurnId) &&
              cur.turns?.[turnCountAtLaunch - 1]?.id !== targetTurnId)
          );
        };

        void (async () => {
          if (isBgStale()) return;

          const padRes = await runWorkingScratchpadUpdate({
            state: postTurnStateSnapshot,
            completedTurnCount: turnCountAtLaunch,
            latestUserText: baseTurn.user || '',
            latestAssistantText: finalText,
            shouldAbort: isBgStale,
            onLog: appendProxyLog,
          }).catch(() => null);

          if (padRes) {
            const curState = stateRef.current;
            const curTurnAtIdx = curState.turns?.[turnCountAtLaunch - 1];
            if (!isBgStale()) {
              updateMemoryWithCompanionSync((prev) => ({
                ...prev,
                workingScratchpadByPage: {
                  ...(prev.workingScratchpadByPage || {}),
                  ...padRes.workingScratchpadByPage,
                },
                ...(curState.turns.length === turnCountAtLaunch ||
                (prev.workingScratchpad?.lastTurnNumber || 0) <=
                  turnCountAtLaunch
                  ? { workingScratchpad: padRes.workingScratchpad }
                  : {}),
              }));
            } else if (
              isSameSession() &&
              (curState.turns.length < turnCountAtLaunch ||
                (Boolean(targetTurnId) && curTurnAtIdx?.id !== targetTurnId))
            ) {
              rollbackMemoryExtrasCacheToPage(
                sessionKeyAtLaunch,
                curState.turns.length,
              );
            }
          }

          if (isBgStale()) return;

          const outsideWindow = Math.max(0, turnCountAtLaunch - 5);
          const alreadyJournalPage =
            postTurnStateSnapshot.memory?.journalLastSummarizedPage || 0;
          if (outsideWindow - alreadyJournalPage >= 5) {
            const journalRes = await runHierarchicalJournalStep({
              state: postTurnStateSnapshot,
              completedTurnCount: turnCountAtLaunch,
              shouldAbort: isBgStale,
              onLog: appendProxyLog,
            }).catch(() => null);

            if (journalRes) {
              const curState = stateRef.current;
              const curTurnAtIdx = curState.turns?.[turnCountAtLaunch - 1];
              if (!isBgStale()) {
                updateMemoryWithCompanionSync((prev) => ({
                  ...prev,
                  microSummaries: journalRes.microSummaries,
                  macroSummaries: journalRes.macroSummaries,
                  journalLastSummarizedPage:
                    journalRes.journalLastSummarizedPage,
                }));
              } else if (
                isSameSession() &&
                (curState.turns.length < turnCountAtLaunch ||
                  (Boolean(targetTurnId) && curTurnAtIdx?.id !== targetTurnId))
              ) {
                rollbackMemoryExtrasCacheToPage(
                  sessionKeyAtLaunch,
                  curState.turns.length,
                );
              }
            }
          }

          if (isBgStale()) return;

          // Background Long-Term Memory Shards (IndexedDB `longTermMemories`) + Dynamic NPC Dossiers
          const ragRes = await runLongTermMemoryAndNpcDossierStep({
            state: postTurnStateSnapshot,
            completedTurnCount: turnCountAtLaunch,
            latestUserText: baseTurn.user || '',
            latestAssistantText: finalText,
            shouldAbort: isBgStale,
            onLog: appendProxyLog,
          }).catch(() => null);

          if (ragRes) {
            const curState = stateRef.current;
            const curTurnAtIdx = curState.turns?.[turnCountAtLaunch - 1];
            if (!isBgStale()) {
              updateMemoryWithCompanionSync((prev) => ({
                ...prev,
                longTermShards: ragRes.longTermShards,
                npcDossiers: ragRes.npcDossiers,
              }));
            } else if (
              isSameSession() &&
              (curState.turns.length < turnCountAtLaunch ||
                (Boolean(targetTurnId) && curTurnAtIdx?.id !== targetTurnId))
            ) {
              void deleteLongTermMemoriesFromPage(
                sessionKeyAtLaunch,
                curState.turns.length + 1,
              );
              rollbackMemoryExtrasCacheToPage(
                sessionKeyAtLaunch,
                curState.turns.length,
              );
            }
          }
        })();
      }

      // Background auto-portrait generation for appearing characters/NPCs (non-blocking)
      if (
        result.ok &&
        finalText &&
        latest.portraitBank?.autoGenerateOnAppear
      ) {
        void handleRunBackgroundAutoPortraits(resolvedTurnIndex, {
          manual: false,
          stateOverride: postTurnStateSnapshot,
        });
      }
    },
    [
      appendProxyLog,
      cancelScheduledPersist,
      cancelScheduledStreamFrame,
      flushPersistNow,
      handleGenerateStoryImage,
      handleRunBackgroundAutoPortraits,
      handleRunMemorySync,
      handleRunRollingSummary,
      showBanner,
      updateMemoryWithCompanionSync,
      updateTurnsWithCompanionSync,
    ],
  );

  const handleStopGeneration = useCallback(
    (skipSavePartial = false) => {
      streamSessionRef.current += 1;
      bumpMemorySessionEpoch(getMemorySessionKey(stateRef.current));
      streamAbortedRef.current = true;
      isGeneratingRef.current = false;
      const target = streamTargetRef.current;
      cancelScheduledStreamFrame();
      if (abortControllerRef.current) {
        const oldController = abortControllerRef.current;
        abortControllerRef.current = null;
        oldController.abort();
      }
      const savedPartialText = Boolean(!skipSavePartial && target && target.text);
      if (!skipSavePartial && target && target.text) {
        const savedRaw = target.text;
        if (savedRaw) {
          const cleanSaved = sanitizeCompletedStoryResponse(savedRaw);
          updateTurnsWithCompanionSync((turns) =>
            turns.map((t) =>
              t.id === target.turnId
                ? {
                    ...t,
                    assistant: cleanSaved,
                    ...(savedRaw !== cleanSaved ? { rawAssistant: savedRaw } : {}),
                    incompleteReason: 'interrupted',
                  }
                : t,
            ),
          );
          window.setTimeout(() => {
            flushPersistNow(stateRef.current, 'turn_stop_partial');
          }, 0);
        }
      }
      streamTargetRef.current = null;
      setStreamingState(null);
      setIsGenerating(false);
      setGenPhase('idle');
      setGenStatus({
        text: savedPartialText ? 'Đã dừng (đã giữ phần đã viết)' : 'Sẵn sàng',
        isErr: false,
      });
    },
    [cancelScheduledStreamFrame, flushPersistNow, updateTurnsWithCompanionSync],
  );

  const handlePrewarmProxy = useCallback(() => {
    const cfg = stateRef.current.config;
    if (!(cfg?.proxyUrl || '').trim()) return;
    try {
      prewarmProxyConnection(cfg);
    } catch {
      // Ignore prewarm errors when offline or proxy URL is invalid
    }
  }, []);

  const handleOpenSwitchMcModal = useCallback(() => {
    setSwitchMcModalOpen(true);
  }, []);

  const handleSendNewTurn = useCallback(
    (userText: string, captionOverride?: string) => {
      if (isGeneratingRef.current) return;
      const attachedList = pendingImages
        .map((img) => img.dataUrl)
        .filter(Boolean)
        .slice(0, MAX_PENDING_CHAT_IMAGES);
      const primaryImgUrl = attachedList[0] || '';
      const caption = (
        captionOverride !== undefined ? captionOverride : imageCaption
      ).trim();

      if (!userText && attachedList.length === 0) {
        showBanner('Hãy nhập nội dung lượt gọi hoặc chọn ảnh trước khi gửi.', 'err');
        return;
      }

      const nowTs = Date.now();
      const newTurn: Turn = {
        id: `turn_${nowTs}_${Math.random().toString(36).slice(2, 6)}`,
        user: userText,
        assistant: '',
        imageData: primaryImgUrl,
        ...(attachedList.length > 1 ? { imageList: attachedList } : {}),
        imageCaption: caption,
        createdAt: nowTs,
      };

      const prev = stateRef.current;
      const baseTurns = turnsRef.current || prev.turns;
      const prunedTurns = pruneOldTurnAttachedImages(
        ensureUniqueTurnIds([...baseTurns, newTurn]),
        {
          keepLatestPages: ATTACHED_IMAGE_RETENTION_PAGES,
          releaseMedia: true,
        },
      ).turns;
      const nextIndex = prunedTurns.length - 1;
      const compKey = activeStoryCompanionIdRef.current;
      const nextState: ArkState = {
        ...prev,
        turns: prunedTurns,
        currentPage: nextIndex,
        companionStories: compKey
          ? { ...prev.companionStories, [compKey]: prunedTurns }
          : prev.companionStories,
      };

      // Mark generating synchronously BEFORE setState so auto-save & Lazy Unload effects never fire mid-stream
      isGeneratingRef.current = true;
      cancelScheduledPersist();
      stateRef.current = nextState;
      turnsRef.current = prunedTurns;
      setState(nextState);
      pendingImagesRef.current = [];
      setPendingImages([]);
      setImageCaption('');
      void runModelTurn(nextIndex, nextState, { forceRestart: true });
    },
    [
      cancelScheduledPersist,
      imageCaption,
      pendingImages,
      runModelTurn,
      showBanner,
    ],
  );

  const handleRegenerateCurrent = useCallback(() => {
    const latestState = stateRef.current;
    const latestTurns = turnsRef.current || latestState.turns;
    if (!latestTurns.length) return;

    // 1. Invalidate old stream session and abort + null abortControllerRef BEFORE starting new session
    streamSessionRef.current += 1;
    streamAbortedRef.current = true;
    cancelScheduledStreamFrame();
    cancelScheduledPersist();
    if (abortControllerRef.current) {
      const oldController = abortControllerRef.current;
      abortControllerRef.current = null;
      oldController.abort();
    }
    streamTargetRef.current = null;

    // 2. Read the exact latest turns snapshot from refs & roll back LongTermMemory/Dossiers to page N-1 before Redo
    const safeIdx = clampPageIndex(latestState.currentPage, latestTurns.length);
    const redoPageNumber = safeIdx + 1;
    const redoSurvivingPages = Math.max(0, safeIdx);
    const sessionKeyForRedo = getMemorySessionKey(latestState);
    handleStopMemoryBackfill();
    bumpMemorySessionEpoch(sessionKeyForRedo);
    void deleteLongTermMemoriesFromPage(sessionKeyForRedo, redoPageNumber);
    rollbackMemoryExtrasCacheToPage(sessionKeyForRedo, redoSurvivingPages);
    const baseMemForRedo = latestState.memory || createDefaultMemoryConfig();
    const rolledJournalForRedo = rollbackHierarchicalJournalToPage(
      baseMemForRedo,
      redoSurvivingPages,
    );
    const rolledMemoryForRedo: MemoryManagerConfig = {
      ...baseMemForRedo,
      workingScratchpad: rolledJournalForRedo.workingScratchpad,
      workingScratchpadByPage: rolledJournalForRedo.workingScratchpadByPage,
      microSummaries: rolledJournalForRedo.microSummaries,
      macroSummaries: rolledJournalForRedo.macroSummaries,
      journalLastSummarizedPage: rolledJournalForRedo.journalLastSummarizedPage,
      ...(Array.isArray(baseMemForRedo.longTermShards)
        ? {
            longTermShards: baseMemForRedo.longTermShards.filter(
              (s) => s.pageNumber <= redoSurvivingPages,
            ),
          }
        : {}),
      ...(Array.isArray(baseMemForRedo.npcDossiers)
        ? {
            npcDossiers: rollbackNpcDossiersToPage(
              baseMemForRedo.npcDossiers,
              redoSurvivingPages,
            ),
          }
        : {}),
    };

    const freshSnapshot: ArkState = {
      ...latestState,
      turns: latestTurns,
      memory: rolledMemoryForRedo,
      currentPage: safeIdx,
    };
    stateRef.current = freshSnapshot;
    turnsRef.current = latestTurns;
    setState(freshSnapshot);
    void runModelTurn(safeIdx, freshSnapshot, { forceRestart: true });
  }, [cancelScheduledPersist, cancelScheduledStreamFrame, runModelTurn]);

  const handleContinueCurrentTurn = useCallback(() => {
    const latestTurns = turnsRef.current || stateRef.current.turns;
    if (isGeneratingRef.current || !latestTurns.length) return;
    const safeIdx = clampPageIndex(
      stateRef.current.currentPage,
      latestTurns.length,
    );
    const targetTurn = latestTurns[safeIdx];
    if (!targetTurn || !targetTurn.assistant?.trim()) return;
    void runModelTurn(
      safeIdx,
      { ...stateRef.current, turns: latestTurns },
      { continueExisting: true },
    );
  }, [runModelTurn]);

  const handleDeleteTurn = useCallback(
    (turnIndex: number) => {
      const cur = stateRef.current;
      const curTurns = turnsRef.current || cur.turns;
      if (turnIndex < 0 || turnIndex >= curTurns.length) return;
      const targetTurn = curTurns[turnIndex];
      const targetTurnId = targetTurn?.id || '';
      const totalPages = curTurns.length;
      const pageNum = turnIndex + 1;
      const removedCount = totalPages - turnIndex;
      const rollbackPageNum = pageNum > 1 ? pageNum - 1 : 1;

      setConfirmDialog({
        open: true,
        title:
          removedCount > 1
            ? `Xóa Trang ${pageNum}–${totalPages}?`
            : `Xóa Trang ${pageNum}?`,
        message:
          pageNum > 1
            ? `Xóa trang ${pageNum} và toàn bộ các trang phía sau (từ trang ${pageNum} đến trang cuối${removedCount > 1 ? ` — tổng ${removedCount} trang` : ''}) để viết lại nhánh mới? Trạng thái MVU, đồng hồ thời gian và ký ức sẽ được khôi phục về đúng mốc cuối của Trang ${rollbackPageNum}.`
            : `Xóa trang ${pageNum} và toàn bộ các trang phía sau (từ trang ${pageNum} đến trang cuối${removedCount > 1 ? ` — tổng ${removedCount} trang` : ''}) để viết lại nhánh mới?`,
        confirmLabel:
          removedCount > 1
            ? `Xóa từ Trang ${pageNum} (${removedCount} trang)`
            : `Xóa Trang ${pageNum}`,
        cancelLabel: 'Hủy',
        confirmTone: 'danger',
        onConfirm: () => {
          setConfirmDialog((d) => ({ ...d, open: false }));

          // Always bump streamSessionRef & abort + null any lingering controller before mutating turns
          streamSessionRef.current += 1;
          if (streamTargetRef.current || abortControllerRef.current) {
            const deletingStreamingTurn =
              streamTargetRef.current?.turnId === targetTurnId ||
              (typeof streamTargetRef.current?.turnIndex === 'number' &&
                streamTargetRef.current.turnIndex >= turnIndex);
            handleStopGeneration(deletingStreamingTurn);
          }
          if (imageAbortControllerRef.current) {
            handleCancelStoryImage();
          }
          if (bgPortraitAbortRef.current) {
            handleCancelBgPortraits();
          }

          const latestBase = stateRef.current;
          const latestTurnsNow = turnsRef.current || latestBase.turns;
          const latest: ArkState = { ...latestBase, turns: latestTurnsNow };
          const exactIdx = targetTurnId
            ? latest.turns.findIndex((t) => t.id === targetTurnId)
            : turnIndex;
          if (exactIdx === -1 || exactIdx >= latest.turns.length) return;

          const preCutClock = turnPreClockRef.current.get(exactIdx) || null;
          truncatePreClockMapFromIndex(turnPreClockRef.current, exactIdx);

          const { nextState, removedCount: actualRemoved, nextPage } =
            truncateTurnsFromState(
              latest,
              exactIdx,
              activeStoryCompanionIdRef.current,
              preCutClock,
            );
          if (actualRemoved <= 0) return;

          userNavigatedPageRef.current = true;
          userMutatedBeforeRestoreRef.current = true;
          const delSessionKey = getMemorySessionKey(nextState);
          handleStopMemoryBackfill();
          bumpMemorySessionEpoch(getMemorySessionKey(latest));
          bumpMemorySessionEpoch(delSessionKey);
          rollbackMemoryExtrasCacheToPage(
            delSessionKey,
            nextState.turns.length,
          );
          void deleteLongTermMemoriesFromPage(
            delSessionKey,
            nextState.turns.length + 1,
          );
          stateRef.current = nextState;
          turnsRef.current = nextState.turns;
          setState(nextState);
          flushPersistNow(nextState, 'truncate_turns');
          showBanner(
            nextState.turns.length > 0
              ? `Đã xóa từ Trang ${exactIdx + 1} trở về sau (${actualRemoved} trang) và khôi phục MVU, thời gian, ký ức về mốc Trang ${nextPage + 1}.`
              : `Đã xóa toàn bộ ${actualRemoved} trang từ Trang 1. Bạn có thể bắt đầu nhánh truyện mới.`,
          );
        },
        onCancel: () => {
          setConfirmDialog((d) => ({ ...d, open: false }));
        },
      });
    },
    [
      flushPersistNow,
      handleCancelBgPortraits,
      handleCancelStoryImage,
      handleStopGeneration,
      showBanner,
    ],
  );

  // Lobby & World Setup actions
  const handleOpenWorldSetup = useCallback(() => {
    goView('setup');
  }, [goView]);

  const handleStartBlankSession = useCallback(() => {
    handleStopGeneration();
    activeStoryCompanionIdRef.current = null;
    turnPreClockRef.current.clear();
    const prev = stateRef.current;
    userMutatedBeforeRestoreRef.current = true;
      const freshPortraits = createDefaultPortraitBank({
        autoGenerateOnAppear: prev.portraitBank?.autoGenerateOnAppear,
        maxAutoPerTurn: prev.portraitBank?.maxAutoPerTurn,
        includeMcAuto: prev.portraitBank?.includeMcAuto,
      });
      const nextState: ArkState = {
        ...prev,
        checkpoint: {
          savedAt: new Date().toISOString(),
          turns: deepCloneSafe(prev.turns),
          player: { ...prev.player },
          world: { ...prev.world },
          memory: deepCloneSafe(prev.memory || createDefaultMemoryConfig()),
          portraitBank: deepCloneSafe(
            prev.portraitBank || createDefaultPortraitBank(),
          ),
          showbizPhone: deepCloneSafe(
            prev.showbizPhone || createDefaultShowbizPhoneState(),
          ),
          context: { ...prev.context },
          activeCompanionId: prev.activeCompanionId,
          activeStoryCompanionId: prev.activeStoryCompanionId ?? null,
          tawaPreset: deepCloneSafe(prev.tawaPreset),
        },
        turns: [],
        memory: createDefaultMemoryConfig({
          enabled: prev.memory?.enabled,
          autoMemory: prev.memory?.autoMemory,
          autoStateTracker: prev.memory?.autoStateTracker,
          autoRollingSummary: prev.memory?.autoRollingSummary,
          storyClock: createDefaultStoryClock({
            enabled: prev.memory?.storyClock?.enabled,
            autoAdvance: prev.memory?.storyClock?.autoAdvance,
          }),
        }),
        portraitBank: freshPortraits,
        showbizPhone: createDefaultShowbizPhoneState(),
        activeStoryCompanionId: null,
        activeSlotId: null,
        currentPage: 0,
        activeView: 'chat',
      };
      const blankSessionKey = getMemorySessionKey(nextState);
      handleStopMemoryBackfill();
      bumpMemorySessionEpoch(getMemorySessionKey(prev));
      bumpMemorySessionEpoch(blankSessionKey);
      rollbackMemoryExtrasCacheToPage(blankSessionKey, 0);
      void replaceSessionLongTermMemories(blankSessionKey, []);
      stateRef.current = nextState;
      setState(nextState);
      flushPersistNow(nextState, 'new_session');
    showBanner(
      'Đã khởi tạo trang truyện trống (có thể Hoàn tác trong mục Dữ liệu nếu cần).',
    );
  }, [flushPersistNow, handleStopGeneration, showBanner]);

  const triggerImportCharacterCard = useCallback(() => {
    setImportCardModalOpen(true);
  }, []);

  const triggerPickCharacterCardFile = useCallback(() => {
    if (characterCardInputRef.current) {
      characterCardInputRef.current.value = '';
      characterCardInputRef.current.click();
    }
  }, []);

  const handleCharacterCardFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      e.target.value = '';
      try {
        const parsed = await parseSillyTavernCharacterCardFile(file);
        setPendingCharacterCard(parsed);
        setImportCardModalOpen(true);
      } catch (err) {
        showBanner(
          err instanceof Error
            ? err.message
            : 'Không thể giải mã file Character Card SillyTavern.',
          'err',
        );
      }
    },
    [showBanner],
  );

  const handleConfirmImportCharacterCard = useCallback(
    (payload: CharacterCardImportConfirmPayload) => {
      const card = pendingCharacterCard;
      if (!card) return;
      setPendingCharacterCard(null);
      setImportCardModalOpen(false);
      handleStopGeneration();
      activeStoryCompanionIdRef.current = null;
      turnPreClockRef.current.clear();

      const cur = stateRef.current;
      userMutatedBeforeRestoreRef.current = true;

      const rawGreeting =
        payload.greetingIndex > 0 &&
        payload.greetingIndex <= card.alternateGreetings.length
          ? card.alternateGreetings[payload.greetingIndex - 1]
          : card.firstMes;
      const fallbackGreeting =
        rawGreeting ||
        card.firstMes ||
        card.alternateGreetings[0] ||
        `Chào mừng đến với ${card.name}. Hãy nhập thiết lập hoặc hành động mở đầu của bạn.`;
      const hasCustomStartingFunds =
        typeof payload.startingFundsAmount === 'number' &&
        Number.isFinite(payload.startingFundsAmount) &&
        payload.startingFundsAmount > 0;
      const startingFundsUnit = (payload.startingFundsUnit || 'NDT').trim() || 'NDT';
      const formattedStartingFunds = hasCustomStartingFunds
        ? formatCardCurrencyAmount(payload.startingFundsAmount!, startingFundsUnit)
        : '';

      const baseResolvedFirstMes = applyCharacterCardTemplateMacros(
        fallbackGreeting,
        {
          userName: payload.userName,
          charName: card.name,
        },
      );
      const isInteractiveFirstMes = Boolean(
        card.hasInteractiveHtml ||
          /<!doctype|<html|<script\b/i.test(baseResolvedFirstMes),
      );
      const resolvedFirstMes =
        formattedStartingFunds && !isInteractiveFirstMes
          ? `${baseResolvedFirstMes.trimEnd()}\n\n> 💰 **Vốn khởi điểm do người chơi thiết lập:** ${formattedStartingFunds}`
          : baseResolvedFirstMes;

      let parsedGender = '';
      let parsedAge = '';
      if (payload.userGenderAge) {
        const ageMatch = payload.userGenderAge.match(
          /\b(\d{1,3})\s*(?:tuổi|t|yo|years?\s*old)?\b/i,
        );
        if (ageMatch) {
          parsedAge = ageMatch[1];
          parsedGender = payload.userGenderAge
            .replace(ageMatch[0], '')
            .replace(/^[\s,./·-]+|[\s,./·-]+$/g, '')
            .trim();
        } else {
          parsedGender = payload.userGenderAge;
        }
      }

      const startingFundsRuleNote = formattedStartingFunds
        ? `[VỐN KHỞI ĐIỂM DO NGƯỜI CHƠI THIẾT LẬP: Nhân vật chính bắt đầu với ${formattedStartingFunds}. Bắt buộc sử dụng đúng số vốn này trong mọi diễn biến và trạng thái biến số của Card, thay thế cho mọi mức tiền mặc định nhỏ hơn của Card (như 2.000 tệ).]`
        : '';

      const nextPlayer: PlayerInfo = {
        name: payload.userName || '',
        pronoun: '',
        role: '',
        description: payload.userBackground || '',
        gender: parsedGender,
        age: parsedAge,
        backstory: payload.userBackground || '',
        ...(startingFundsRuleNote ? { personalRules: startingFundsRuleNote } : {}),
        absentAtStart: false,
      };

      const scenarioWithFunds = formattedStartingFunds
        ? [
            card.scenario?.trim() || '',
            `[Vốn khởi điểm của {{user}}: ${formattedStartingFunds} — dùng con số này thay cho mức mặc định ban đầu của Card.]`,
          ]
            .filter(Boolean)
            .join('\n\n')
        : card.scenario || '';

      const nextWorld: WorldInfo = {
        name: card.name,
        genreLabel:
          payload.roleMode === 'world'
            ? 'SillyTavern World / Simulator Card'
            : 'SillyTavern Character Card',
        setting: card.description || '',
        rules: card.personality || '',
        openingScenario: scenarioWithFunds,
        ...(card.lorebookEntries.length > 0
          ? { lorebook: deepCloneSafe(card.lorebookEntries) }
          : {}),
        characterCard: {
          cardName: card.name,
          roleMode: payload.roleMode,
          ...(card.description ? { description: card.description } : {}),
          ...(card.personality ? { personality: card.personality } : {}),
          ...(scenarioWithFunds ? { scenario: scenarioWithFunds } : {}),
          ...(card.systemPrompt ? { systemPrompt: card.systemPrompt } : {}),
          ...(card.postHistoryInstructions
            ? { postHistoryInstructions: card.postHistoryInstructions }
            : {}),
          ...(card.avatarDataUrl ? { avatarDataUrl: card.avatarDataUrl } : {}),
          ...(card.regexRules.length > 0
            ? { regexRules: deepCloneSafe(card.regexRules) }
            : {}),
          specVersion: card.specVersion,
          lorebookCount: card.lorebookEntries.length,
          regexCount: card.regexRules.length,
          importedAt: Date.now(),
        },
      };

      const mergedRegexCount = card.regexRules.length;
      const embeddedScriptCount = card.embeddedScripts?.length || 0;
      const parsedRawCardVars = parseAndApplyCardVariableUpdates(
        [card.systemPrompt, card.postHistoryInstructions, baseResolvedFirstMes]
          .filter(Boolean)
          .join('\n'),
        card.initialVariables ? deepCloneSafe(card.initialVariables) : {},
      ).nextVars;
      let initialCardVars = hasCustomStartingFunds
        ? applyCardCurrencyOverride(
            parsedRawCardVars,
            payload.startingFundsAmount!,
            startingFundsUnit,
          )
        : parsedRawCardVars;

      const nextMemory = createDefaultMemoryConfig({
        enabled: cur.memory?.enabled,
        autoMemory: cur.memory?.autoMemory,
        autoStateTracker: cur.memory?.autoStateTracker,
        autoRollingSummary: cur.memory?.autoRollingSummary,
      });
      const nextPortraits = createDefaultPortraitBank({
        autoGenerateOnAppear: cur.portraitBank?.autoGenerateOnAppear,
        maxAutoPerTurn: cur.portraitBank?.maxAutoPerTurn,
        includeMcAuto: cur.portraitBank?.includeMcAuto,
      });
      const suggestedNote = buildSuggestedEntitiesNote({
        world: nextWorld,
        player: nextPlayer,
        companion: null,
        portraits: [],
        memory: nextMemory,
      });
      const nextContext = normalizeContextConfig({
        ...cur.context,
        entitiesNote: suggestedNote,
      });
      const freshPhone = createDefaultShowbizPhoneState();

      const buildInitialCardMvuSnapshot = (
        vars: Record<string, unknown>,
      ): MvuSnapshot | undefined => {
        const seedSource = [
          card.systemPrompt,
          card.postHistoryInstructions,
          resolvedFirstMes,
        ]
          .filter(Boolean)
          .join('\n');
        const extracted = extractMvuStateFromText(seedSource, {
          flavor: 'sillytavern_card',
          mcName: nextPlayer.name || card.name,
          cardVars: vars,
        });
        if (extracted) {
          if (formattedStartingFunds) {
            return {
              ...extracted,
              vitals: {
                ...(extracted.vitals || {
                  hp: { current: 100, max: 100 },
                  qi: { current: 100, max: 100 },
                }),
                currency: formattedStartingFunds,
              },
              statData: deepCloneSafe(vars),
            };
          }
          return extracted;
        }
        if (Object.keys(vars).length > 0 || formattedStartingFunds) {
          return {
            destiny: {
              name: nextPlayer.name || card.name,
              title: nextPlayer.role || '',
              realm: '',
              aptitude: '',
              fortune: '',
              location: nextWorld.region || '',
            },
            ...(formattedStartingFunds
              ? {
                  vitals: {
                    hp: { current: 100, max: 100 },
                    qi: { current: 100, max: 100 },
                    currency: formattedStartingFunds,
                  },
                }
              : {}),
            techniques: [],
            inventory: [],
            relations: [],
            statData: deepCloneSafe(vars),
          } satisfies MvuSnapshot;
        }
        return undefined;
      };

      let initialTurnMvuState = buildInitialCardMvuSnapshot(initialCardVars);

      const initialTurn: Turn = {
        id: `turn_stcard_${Date.now()}`,
        user: '',
        assistant: resolvedFirstMes,
        createdAt: Date.now(),
        ...(initialTurnMvuState ? { mvuState: initialTurnMvuState } : {}),
      };

      const slotId = `slot_${Date.now()}`;
      const newSlot: SaveSlot = {
        id: slotId,
        name: `${card.name}${payload.userName ? ` · ${payload.userName}` : ''}`,
        savedAt: new Date().toISOString(),
        turns: deepCloneSafe([initialTurn]),
        player: { ...nextPlayer },
        world: deepCloneSafe(nextWorld),
        memory: deepCloneSafe(nextMemory),
        portraitBank: deepCloneSafe(nextPortraits),
        showbizPhone: deepCloneSafe(freshPhone),
        activeStoryCompanionId: null,
        companionSnapshot: null,
        context: { ...nextContext },
        tawaPreset: deepCloneSafe(cur.tawaPreset),
        cardVars: deepCloneSafe(initialCardVars),
      };

      const nextState: ArkState = {
        ...cur,
        checkpoint: {
          savedAt: new Date().toISOString(),
          turns: deepCloneSafe(cur.turns),
          player: { ...cur.player },
          world: deepCloneSafe(cur.world),
          memory: deepCloneSafe(cur.memory || createDefaultMemoryConfig()),
          portraitBank: deepCloneSafe(
            cur.portraitBank || createDefaultPortraitBank(),
          ),
          showbizPhone: deepCloneSafe(
            cur.showbizPhone || createDefaultShowbizPhoneState(),
          ),
          context: { ...cur.context },
          activeCompanionId: cur.activeCompanionId,
          activeStoryCompanionId: cur.activeStoryCompanionId ?? null,
          tawaPreset: deepCloneSafe(cur.tawaPreset),
          cardVars: deepCloneSafe(cur.cardVars || {}),
        },
        player: nextPlayer,
        world: nextWorld,
        context: nextContext,
        memory: nextMemory,
        portraitBank: nextPortraits,
        showbizPhone: freshPhone,
        turns: [initialTurn],
        slots: [newSlot, ...(cur.slots || [])],
        activeSlotId: slotId,
        activeStoryCompanionId: null,
        cardVars: initialCardVars,
        currentPage: 0,
        activeView: 'chat',
      };

      const cardSessionKey = getMemorySessionKey(nextState);
      handleStopMemoryBackfill();
      bumpMemorySessionEpoch(getMemorySessionKey(cur));
      bumpMemorySessionEpoch(cardSessionKey);
      rollbackMemoryExtrasCacheToPage(cardSessionKey, 0);
      void replaceSessionLongTermMemories(cardSessionKey, []);

      syncCardSessionStores(nextWorld, initialCardVars);

      // If the imported Character Card bundles TavernHelper scripts (e.g. CP32Runtime / HUD controllers),
      // persist them to IndexedDB and safely run enabled ones before the opening greeting renders.
      if (card.embeddedScripts && card.embeddedScripts.length > 0) {
        const mergedEmbedded = mergeTavernHelperScripts(
          readStoredTavernHelperScripts(),
          card.embeddedScripts,
        );
        void saveTavernHelperScripts(mergedEmbedded.nextScripts).then((res) => {
          if (!res.ok && res.error) {
            showBanner(res.error, 'err');
          }
        });
        for (const embeddedScript of [
          ...mergedEmbedded.addedScripts,
          ...mergedEmbedded.updatedScripts,
        ]) {
          if (!embeddedScript.enabled) continue;
          try {
            executeTavernHelperScriptNow(embeddedScript, { force: true });
          } catch (scriptErr) {
            console.warn(
              `[Card Embedded Script: ${embeddedScript.name}]`,
              scriptErr,
            );
          }
        }
        if (hasCustomStartingFunds) {
          const postScriptVars = readStoredTavernHelperVars();
          initialCardVars = applyCardCurrencyOverride(
            Object.keys(postScriptVars).length > 0 ? postScriptVars : initialCardVars,
            payload.startingFundsAmount!,
            startingFundsUnit,
          );
          initialTurnMvuState = buildInitialCardMvuSnapshot(initialCardVars);
          if (initialTurnMvuState) {
            initialTurn.mvuState = initialTurnMvuState;
          }
          newSlot.turns = deepCloneSafe([initialTurn]);
          newSlot.cardVars = deepCloneSafe(initialCardVars);
          nextState.turns = [initialTurn];
          nextState.cardVars = initialCardVars;
          nextState.slots = [newSlot, ...(cur.slots || [])];
          syncCardSessionStores(nextWorld, initialCardVars);
        }
      }

      stateRef.current = nextState;
      setHasOpenedStory(true);
      setState(nextState);
      flushPersistNow(nextState, 'import_character_card');

      const extrasSummary = [
        card.lorebookEntries.length > 0
          ? `${card.lorebookEntries.length} mục Lorebook`
          : '',
        mergedRegexCount > 0 ? `${mergedRegexCount} Regex` : '',
        embeddedScriptCount > 0 ? `${embeddedScriptCount} Script` : '',
      ]
        .filter(Boolean)
        .join(' · ');
      showBanner(
        `Đã tạo Save Slot "${newSlot.name}" từ Card ${card.specVersion}${
          extrasSummary ? ` (kế thừa ${extrasSummary})` : ''
        }.`,
      );
    },
    [
      flushPersistNow,
      handleStopGeneration,
      pendingCharacterCard,
      showBanner,
      syncCardSessionStores,
    ],
  );

  const handleStartConfiguredWorld = useCallback(
    async (payload: WorldSetupPayload) => {
      handleStopGeneration();
      turnPreClockRef.current.clear();

      // Dynamic per-genre module loading: only fetch lorebook/MVU initializer for the selected genre
      let effectiveGenreLorebook = filterWorldLorebookForGenre(
        payload.lorebook,
        payload.genre,
      );
      let normalizedWebnovelProfile = payload.webnovelProfile;
      let dongKinhFirstMes = '';
      let defaultDongKinhMvu: Turn['mvuState'] | undefined;
      let defaultApocalypseMvu: Turn['mvuState'] | undefined;
      let defaultDifferentLifeMvu: Turn['mvuState'] | undefined;
      let defaultCyberpunkMvu: Turn['mvuState'] | undefined;
      let dynamicOpeningPrompt = '';

      if (payload.genre === 'football') {
        const { mergeWithFootballBuiltInLorebook } = await import(
          './data/footballBuiltInLorebook'
        );
        effectiveGenreLorebook = mergeWithFootballBuiltInLorebook(
          effectiveGenreLorebook,
        );
      } else if (payload.genre === 'webnovel') {
        const {
          formatWebnovelLaunchPrompt,
          mergeWithWebnovelBuiltInLorebook,
          normalizeWebnovelProfile,
        } = await import('./data/webnovelBuiltInLorebook');
        effectiveGenreLorebook = mergeWithWebnovelBuiltInLorebook(
          effectiveGenreLorebook,
          payload.webnovelProfile,
        );
        if (payload.webnovelProfile) {
          normalizedWebnovelProfile = normalizeWebnovelProfile(
            payload.webnovelProfile,
          );
          dynamicOpeningPrompt = formatWebnovelLaunchPrompt(
            payload.webnovelProfile,
            payload.openingScenario,
          );
        }
      } else if (payload.genre === 'dong_kinh') {
        const [{ DONG_KINH_DEFAULT_FIRST_MES }, { createDefaultDongKinhMvuSnapshot }] =
          await Promise.all([
            import('./data/dongKinhBuiltInLorebook'),
            import('./utils/dongKinhMvuHelper'),
          ]);
        dongKinhFirstMes = DONG_KINH_DEFAULT_FIRST_MES;
        defaultDongKinhMvu = createDefaultDongKinhMvuSnapshot(
          payload.mc.name || 'Khách trú cầu Kim Lương',
        );
      } else if (payload.genre === 'apocalypse') {
        const [
          { formatApocalypseCreationPrompt },
          { createInitialApocalypseMvuSnapshot },
        ] = await Promise.all([
          import('./data/apocalypseBuiltInLorebook'),
          import('./utils/apocalypseMvuHelper'),
        ]);
        defaultApocalypseMvu = createInitialApocalypseMvuSnapshot(
          payload.apocalypseProfile,
          payload.apocalypseProfile?.name || payload.mc.name || 'Lâm Thần',
        );
        if (payload.apocalypseProfile) {
          dynamicOpeningPrompt = formatApocalypseCreationPrompt(
            payload.apocalypseProfile,
            payload.openingScenario,
          );
        }
      } else if (payload.genre === 'different_life') {
        const [
          { formatDifferentLifeEnrollmentPrompt },
          { createInitialDifferentLifeMvuSnapshot },
        ] = await Promise.all([
          import('./data/differentLifeBuiltInLorebook'),
          import('./utils/differentLifeMvuHelper'),
        ]);
        defaultDifferentLifeMvu = createInitialDifferentLifeMvuSnapshot(
          payload.differentLifeProfile,
          payload.differentLifeProfile?.fullName || payload.mc.name || 'Trần Mặc',
        );
        if (payload.differentLifeProfile) {
          dynamicOpeningPrompt = formatDifferentLifeEnrollmentPrompt(
            payload.differentLifeProfile,
            payload.openingScenario,
          );
        }
      } else if (payload.genre === 'scifi') {
        const [
          { formatCyberpunkLaunchPrompt },
          { createInitialCyberpunkMvuSnapshot },
        ] = await Promise.all([
          import('./data/cyberpunkBuiltInLorebook'),
          import('./utils/cyberpunkMvuHelper'),
        ]);
        defaultCyberpunkMvu = createInitialCyberpunkMvuSnapshot(
          payload.cyberpunkProfile,
          payload.cyberpunkProfile?.alias || payload.mc.name || 'V',
        );
        if (payload.cyberpunkProfile) {
          dynamicOpeningPrompt = formatCyberpunkLaunchPrompt(
            payload.cyberpunkProfile,
            payload.openingScenario,
          );
        }
      } else if (payload.genre === 'eidolon_vrmmo') {
        const { mergeWithEidolonVrmmoBuiltInLorebook } = await import(
          './data/eidolonVrmmoBuiltInLorebook'
        );
        effectiveGenreLorebook = mergeWithEidolonVrmmoBuiltInLorebook(
          effectiveGenreLorebook,
        );
      } else if (payload.genre === 'xianxia_vrmmo') {
        const { mergeWithXianxiaVrmmoBuiltInLorebook } = await import(
          './data/xianxiaVrmmoBuiltInLorebook'
        );
        effectiveGenreLorebook = mergeWithXianxiaVrmmoBuiltInLorebook(
          effectiveGenreLorebook,
        );
      }

      const prev = stateRef.current;
      const nowTs = Date.now();
      const newProfileId = `world_${nowTs}`;

      const startClock: StoryClockState = normalizeStoryClock({
        enabled:
          payload.genre === 'eidolon_vrmmo' ||
          payload.genre === 'xianxia_vrmmo' ||
          payload.genre === 'kairo_studio'
            ? false
            : true,
        autoAdvance:
          payload.genre === 'eidolon_vrmmo' ||
          payload.genre === 'xianxia_vrmmo' ||
          payload.genre === 'kairo_studio'
            ? false
            : payload.startClock.autoAdvance,
        initialized: true,
        year: payload.startClock.year,
        month: payload.startClock.month,
        day: payload.startClock.day,
        hour: payload.startClock.hour,
        minute: payload.startClock.minute,
        eraLabel: payload.startClock.eraLabel || undefined,
        lastAdvanceReason: 'Mốc khởi đầu thế giới',
        updatedAt: nowTs,
      });
      const formattedStartClock = formatStoryClock(startClock);

      const nextPlayer: PlayerInfo = {
        name: payload.mc.name,
        pronoun: payload.mc.pronoun,
        ...(payload.mc.gender ? { gender: payload.mc.gender } : {}),
        ...(payload.mc.age ? { age: payload.mc.age } : {}),
        ...(payload.mc.handle ? { handle: payload.mc.handle } : {}),
        role: payload.mc.role || undefined,
        description: payload.mc.description || undefined,
        ...(payload.mc.personalRules
          ? { personalRules: payload.mc.personalRules }
          : {}),
        ...(payload.mc.backstory ? { backstory: payload.mc.backstory } : {}),
        ...(payload.mc.initialRelationships
          ? { initialRelationships: payload.mc.initialRelationships }
          : {}),
        ...(payload.mc.avatarData ? { avatarData: payload.mc.avatarData } : {}),
        ...(payload.mc.region || payload.region
          ? { region: payload.mc.region || payload.region }
          : {}),
        ...(payload.mc.startingStats
          ? { startingStats: payload.mc.startingStats }
          : {}),
        ...(payload.mc.assets
          ? { assets: normalizePersonalAssets(payload.mc.assets) }
          : {}),
        absentAtStart: payload.mc.absentAtStart,
      };

      const nextWorld: WorldInfo = {
        name: payload.worldName,
        genre: payload.genre,
        genreLabel: payload.genreLabel,
        ...(payload.region || payload.mc.region
          ? { region: payload.region || payload.mc.region }
          : {}),
        setting: payload.setting || undefined,
        rules: payload.rules || undefined,
        atmosphere: payload.atmosphere || undefined,
        dramaLevel: payload.dramaLevel,
        eraLabel: payload.startClock.eraLabel || undefined,
        openingScenario: payload.openingScenario || undefined,
        ...(effectiveGenreLorebook.length > 0
          ? { lorebook: effectiveGenreLorebook }
          : {}),
        ...(payload.pokemonStarter
          ? { pokemonStarter: payload.pokemonStarter }
          : {}),
        ...(payload.apocalypseSubMode
          ? { apocalypseSubMode: payload.apocalypseSubMode }
          : {}),
        ...(payload.apocalypseProfile
          ? { apocalypseProfile: payload.apocalypseProfile }
          : {}),
        ...(payload.differentLifeProfile
          ? { differentLifeProfile: payload.differentLifeProfile }
          : {}),
        ...(payload.cyberpunkProfile
          ? { cyberpunkProfile: payload.cyberpunkProfile }
          : {}),
        ...(normalizedWebnovelProfile
          ? { webnovelProfile: normalizedWebnovelProfile }
          : {}),
        ...(payload.eidolonVrmmoProfile
          ? { eidolonVrmmoProfile: payload.eidolonVrmmoProfile }
          : {}),
        ...(payload.xianxiaVrmmoProfile
          ? { xianxiaVrmmoProfile: payload.xianxiaVrmmoProfile }
          : {}),
        ...(payload.kairoStudioProfile
          ? { kairoStudioProfile: payload.kairoStudioProfile }
          : {}),
        ...(payload.douluoEra ? { douluoEra: payload.douluoEra } : {}),
      };

      // Build synchronized profile so NPCs, vivid profiles, blue name badges & Portrait Bank work seamlessly
      const syncedCompanion: CompanionProfile = {
        id: newProfileId,
        name: payload.worldName,
        role: payload.genreLabel,
        sourceQuery: payload.genreLabel,
        sourceContent: '',
        mc: {
          sourceMode: 'custom',
          name: payload.mc.absentAtStart ? '' : payload.mc.name,
          pronoun: payload.mc.absentAtStart ? '' : payload.mc.pronoun,
          roleType: 'custom',
          canonMcName: '',
          originRole: payload.mc.role,
          canonMcRelation: payload.mc.initialRelationships || '',
          gender: payload.mc.gender || '',
          age: payload.mc.age || '',
          personality: payload.mc.description,
          appearance: payload.mc.description,
        },
        worldSetting: payload.setting,
        worldRules: payload.rules,
        npcs: payload.npcs.map((n, idx) => ({
          id: n.id || `npc_${nowTs}_${idx}`,
          name: n.name,
          role: n.role || 'NPC',
          desc: [n.relationshipToMc, n.personality, n.appearance]
            .filter(Boolean)
            .join(' · '),
          personality: n.personality || undefined,
          appearance: n.appearance || undefined,
          relationships: n.relationshipToMc?.trim() || undefined,
          currentLocation: n.initialLocation?.trim() || undefined,
          privateSecret: n.privateSecret?.trim() || undefined,
          profileManual: Boolean(
            n.personality ||
              n.appearance ||
              n.relationshipToMc?.trim() ||
              n.initialLocation?.trim() ||
              n.privateSecret?.trim(),
          ),
        })),
        canonCandidates: [],
        note: [
          payload.atmosphere ? `Không khí: ${payload.atmosphere}` : '',
          payload.mc.absentAtStart
            ? 'Nhân vật chính chưa có mặt từ đầu — tập trung vào dàn NPC và bối cảnh.'
            : '',
        ]
          .filter(Boolean)
          .join(' | '),
      };

      // Seed Lorebook entries
      const seededEntries: MemoryEntry[] = [
        {
          id: `mem_world_start_${nowTs}`,
          title: `Khởi điểm: ${payload.worldName}`,
          content: [
            `Mốc thời gian bắt đầu: ${formattedStartClock.fullLabel}.`,
            payload.setting || `Thể loại ${payload.genreLabel}.`,
          ]
            .filter(Boolean)
            .join(' '),
          category: 'timeline',
          pinned: true,
          updatedAt: nowTs,
        },
      ];
      if (payload.rules || payload.atmosphere) {
        seededEntries.push({
          id: `mem_world_rules_${nowTs}`,
          title: 'Luật lệ & Không khí thế giới',
          content: [
            payload.atmosphere ? `Không khí: ${payload.atmosphere}.` : '',
            payload.rules,
          ]
            .filter(Boolean)
            .join(' '),
          category: 'detail',
          pinned: true,
          updatedAt: nowTs + 1,
        });
      }
      const isShowbizWorldSetup = payload.genre === 'showbiz';
      const mcRulesAssetsSummary = formatCharacterPersonalRulesAndAssetsNote(
        nextPlayer,
        { includeShowbizFields: isShowbizWorldSetup },
      );
      if (!payload.mc.absentAtStart && mcRulesAssetsSummary) {
        seededEntries.push({
          id: `mem_mc_rules_assets_${nowTs}`,
          title: isShowbizWorldSetup
            ? `Quy tắc & Tài sản riêng (${payload.mc.name || 'Nhân vật chính'})`
            : `Quy tắc & Tiểu sử (${payload.mc.name || 'Nhân vật chính'})`,
          content: mcRulesAssetsSummary,
          category: 'detail',
          pinned: true,
          updatedAt: nowTs + 2,
        });
      }
      const initialRelSummaryLines = [
        ...payload.npcs
          .filter((n) => n.name?.trim() && (n.relationshipToMc?.trim() || n.role?.trim()))
          .map(
            (n) =>
              `${n.name.trim()} (${n.role || 'NPC'}): ${n.relationshipToMc?.trim() || n.initialMood || 'Nhân vật khởi đầu'}`,
          ),
        ...(payload.mc.initialRelationships?.trim()
          ? payload.mc.initialRelationships
              .trim()
              .split(/\r?\n+/)
              .map((l) => l.trim())
              .filter(Boolean)
          : []),
      ];
      if (!payload.mc.absentAtStart && initialRelSummaryLines.length > 0) {
        seededEntries.push({
          id: `mem_mc_initial_relations_${nowTs}`,
          title: `Mối quan hệ khởi đầu của ${payload.mc.name || 'Nhân vật chính'}`,
          content: initialRelSummaryLines.join('\n'),
          category: 'relationship',
          pinned: true,
          updatedAt: nowTs + 3,
        });
      }
      if (
        payload.genre === 'eidolon_vrmmo' &&
        payload.eidolonVrmmoProfile?.inheritedSaveSummary?.trim()
      ) {
        const inheritSrc = payload.eidolonVrmmoProfile.inheritedSaveSourceName?.trim();
        seededEntries.push({
          id: `mem_eidolon_inherited_${nowTs}`,
          title: inheritSrc
            ? `Lịch sử kế thừa từ save trước (${inheritSrc})`
            : 'Lịch sử kế thừa từ save trước',
          content: payload.eidolonVrmmoProfile.inheritedSaveSummary.trim(),
          category: 'timeline',
          pinned: true,
          updatedAt: nowTs + 4,
        });
      }

      // Seed initial Character States
      const seededStates: CharacterStateSnapshot[] = [];
      if (payload.syncPortraitsAndStates) {
        if (!payload.mc.absentAtStart && payload.mc.name) {
          seededStates.push({
            id: `st_mc_${nowTs}`,
            name: payload.mc.name,
            isMc: true,
            location: payload.mc.role || payload.worldName,
            mood: 'Bắt đầu hành trình',
            status: payload.mc.description || 'Vừa bước vào bối cảnh mở đầu',
            updatedAt: nowTs,
          });
        }
        payload.npcs.forEach((n, idx) => {
          seededStates.push({
            id: `st_npc_${nowTs}_${idx}`,
            name: n.name,
            isMc: false,
            location: n.initialLocation || payload.worldName,
            mood: n.initialMood || 'Ổn định',
            status: n.role || 'Có mặt trong bối cảnh khởi đầu',
            updatedAt: nowTs + idx + 1,
          });
        });
      }

      const detectedCultKind = detectCultivationSystemKind({
        genre: payload.genre,
        genreLabel: payload.genreLabel,
        worldName: payload.worldName,
        setting: payload.setting,
        rules: payload.rules,
        mcRole: payload.mc.role,
        mcDesc: payload.mc.description,
        openingScenario: payload.openingScenario,
        enableMartialSystem: payload.enableMartialSystem,
      });
      const initialCultivation = detectedCultKind
        ? createStarterCultivationProfile(detectedCultKind, {
            mcRole: payload.mc.role,
            mcDesc: payload.mc.description,
            worldName: payload.worldName,
          })
        : undefined;

      const nextMemory: MemoryManagerConfig = {
        ...createDefaultMemoryConfig({
          enabled: true,
          autoMemory: prev.memory?.autoMemory ?? false,
          autoStateTracker: prev.memory?.autoStateTracker ?? false,
          autoRollingSummary: prev.memory?.autoRollingSummary ?? false,
          storyClock: startClock,
          cultivation: initialCultivation,
        }),
        entries: seededEntries,
        characterStates: seededStates,
      };

      const freshPortraitBase = createDefaultPortraitBank({
        autoGenerateOnAppear: prev.portraitBank?.autoGenerateOnAppear,
        maxAutoPerTurn: prev.portraitBank?.maxAutoPerTurn,
        includeMcAuto: prev.portraitBank?.includeMcAuto,
      });
      const syncedPortraitBank: PortraitBankConfig = payload.syncPortraitsAndStates
        ? syncPortraitBankWithCompanion(
            freshPortraitBase,
            syncedCompanion,
            payload.mc.absentAtStart ? '' : payload.mc.name,
          )
        : freshPortraitBase;
      const nextPortraitBank: PortraitBankConfig =
        !payload.mc.absentAtStart && payload.mc.avatarData
          ? {
              ...syncedPortraitBank,
              portraits: syncedPortraitBank.portraits.map((p) =>
                p.isMc ? { ...p, imageData: payload.mc.avatarData } : p,
              ),
            }
          : syncedPortraitBank;

      const entitiesSummary = [
        `Thế giới: ${payload.worldName} (${payload.genreLabel}).`,
        payload.atmosphere ? `Không khí: ${payload.atmosphere}.` : '',
        payload.setting ? `Bối cảnh: ${payload.setting}` : '',
        payload.rules ? `Quy tắc: ${payload.rules}` : '',
        !payload.mc.absentAtStart && mcRulesAssetsSummary
          ? mcRulesAssetsSummary
          : '',
        payload.mc.absentAtStart
          ? 'Nhân vật chính không có mặt từ đầu; tập trung vào dàn NPC và bối cảnh.'
          : '',
      ]
        .filter(Boolean)
        .join(' ');

      const nextContext: ContextConfig = {
        ...prev.context,
        entitiesNote: entitiesSummary || prev.context.entitiesNote,
      };

      const checkpoint = {
        savedAt: new Date().toISOString(),
        turns: deepCloneSafe(prev.turns),
        player: { ...prev.player },
        world: { ...prev.world },
        memory: deepCloneSafe(prev.memory || createDefaultMemoryConfig()),
        portraitBank: deepCloneSafe(
          prev.portraitBank || createDefaultPortraitBank(),
        ),
        context: { ...prev.context },
        activeCompanionId: prev.activeCompanionId,
        tawaPreset: deepCloneSafe(prev.tawaPreset),
        cardVars: deepCloneSafe(prev.cardVars || {}),
      };

      const wantAiOpening = payload.launchMode === 'ai_opening';
      const trimmedOpeningScenario = (payload.openingScenario || '').trim();
      const isDefaultDongKinhOpening =
        payload.genre === 'dong_kinh' &&
        (!trimmedOpeningScenario ||
          trimmedOpeningScenario.startsWith('【Năm Tuyên Hòa thứ sáu') ||
          /cầu\s*kim\s*lương|yến\s*nhi/i.test(trimmedOpeningScenario));
      const usedDongKinhBuiltInOpening = isDefaultDongKinhOpening;
      const rawBaseTurnMvu =
        defaultDongKinhMvu ||
        defaultApocalypseMvu ||
        defaultDifferentLifeMvu ||
        defaultCyberpunkMvu;
      const setupMvuEligibility = getMvuEligibility({
        world: nextWorld,
        player: nextPlayer,
        memory: nextMemory,
        companions: [syncedCompanion],
        activeCompanionId: syncedCompanion.id,
        activeStoryCompanionId: syncedCompanion.id,
      } as ArkState);
      const initialTurnMvu = setupMvuEligibility.eligible
        ? seedInitialMvuFromWorldSetup({
            flavor: setupMvuEligibility.flavor,
            baseSnapshot: rawBaseTurnMvu,
            payload,
            player: nextPlayer,
            world: nextWorld,
            startClockLabel:
              setupMvuEligibility.flavor === 'eidolon_vrmmo' ||
              setupMvuEligibility.flavor === 'xianxia_vrmmo' ||
              setupMvuEligibility.flavor === 'kairo_studio'
                ? undefined
                : formattedStartClock.compactLabel,
          })
        : rawBaseTurnMvu;

      let initialTurns: Turn[] = [];
      if (usedDongKinhBuiltInOpening) {
        initialTurns = [
          {
            id: `turn_${nowTs}`,
            user: '',
            assistant: dongKinhFirstMes,
            createdAt: nowTs,
            storyClockSnapshot: 'Năm Tuyên Hòa thứ sáu · Ngày 15 tháng Hai · Canh năm',
            mvuState: initialTurnMvu || defaultDongKinhMvu,
          },
        ];
      } else if (wantAiOpening) {
        const openingPrompt =
          dynamicOpeningPrompt ||
          payload.openingScenario ||
          [
            `Bắt đầu cảnh mở màn cho thế giới "${payload.worldName}" (${payload.genreLabel}) tại mốc thời gian ${formattedStartClock.fullLabel}.`,
            payload.mc.absentAtStart
              ? 'Hãy mở màn bằng góc nhìn bối cảnh và dàn NPC khởi đầu (chưa có mặt nhân vật chính), không tự sinh thêm NPC ngẫu nhiên ngoài danh sách khi chưa cần.'
              : payload.mc.name
                ? `Hãy dẫn nhập tự nhiên vào bối cảnh mở đầu, giữ trọng tâm vào nhân vật chính ${payload.mc.name}${payload.npcs.length ? ' và các nhân vật khởi đầu đã thiết lập' : ''}, không tự sinh tràn lan NPC nền ngẫu nhiên.`
                : 'Hãy dẫn nhập giàu không khí vào khung cảnh mở đầu, giữ trọng tâm gọn gàng và không tự sinh tràn lan NPC nền ngẫu nhiên.',
          ].join(' ');
        initialTurns = [
          {
            id: `turn_${nowTs}`,
            user: openingPrompt,
            assistant: '',
            createdAt: nowTs,
            ...(payload.genre !== 'eidolon_vrmmo' &&
            payload.genre !== 'xianxia_vrmmo' &&
            payload.genre !== 'kairo_studio'
              ? { storyClockSnapshot: formattedStartClock.compactLabel }
              : {}),
            ...(initialTurnMvu ? { mvuState: initialTurnMvu } : {}),
          },
        ];
      }

      const buildInitialStartingRelease = (
        playerInfo: PlayerInfo,
        ts: number,
      ): ShowbizMusicRelease | null => {
        const rawTitle = playerInfo.startingStats?.startingTrackTitle?.trim();
        if (!rawTitle) return null;
        const cleanTitle = rawTitle.slice(0, 120);
        const artistName = (playerInfo.name || 'Nghệ sĩ').trim();
        const artistHandle = playerInfo.handle?.trim()
          ? playerInfo.handle.trim().startsWith('@')
            ? playerInfo.handle.trim()
            : `@${playerInfo.handle.trim()}`
          : `@${artistName.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 20) || 'artist'}`;
        const spListeners = Math.max(
          0,
          Math.round(playerInfo.startingStats?.spotifyMonthlyListeners || 0),
        );
        const igFollowers = Math.max(
          0,
          Math.round(playerInfo.startingStats?.instaFollowers || 0),
        );
        const ytSubs = Math.max(
          0,
          Math.round(playerInfo.startingStats?.youtubeSubscribers || 0),
        );
        const tier = playerInfo.startingStats?.fameTier;
        const tierFloorDaily =
          tier === 'superstar'
            ? 850_000
            : tier === 'star'
              ? 320_000
              : tier === 'established'
                ? 110_000
                : tier === 'rising'
                  ? 32_000
                  : 6_500;
        const dailyStreams = Math.max(
          tierFloorDaily,
          Math.round(spListeners * 0.055),
          Math.round(igFollowers * 0.02),
        );
        const totalStreams = Math.max(dailyStreams * 9, Math.round(spListeners * 1.4));
        const viewsCount = Math.max(
          Math.round(totalStreams * 0.62),
          Math.round(ytSubs * 1.1),
        );
        return {
          id: 'sb_rel_init_starting_track',
          title: cleanTitle,
          releaseType: 'single',
          genre: 'Pop / Rap',
          artistName,
          artistHandle,
          description:
            'Ca khúc khởi đầu do người chơi trực tiếp gắn sẵn cho nhân vật chính.',
          distributedPlatforms: ['spotify', 'youtube', 'billboard', 'insta'],
          spotifyDailyStreams: dailyStreams,
          spotifyStreams: totalStreams,
          viewsCount,
          likesCount: Math.max(120, Math.round(viewsCount * 0.068)),
          sharesCount: Math.max(20, Math.round(viewsCount * 0.012)),
          comments: [],
          createdAt: ts,
        };
      };

      activeStoryCompanionIdRef.current = newProfileId;
      const initStats = nextPlayer.startingStats;
      const hasNumericInitStats = Boolean(
        initStats &&
          ((initStats.instaFollowers || 0) > 0 ||
            (initStats.youtubeSubscribers || 0) > 0 ||
            (initStats.spotifyMonthlyListeners || 0) > 0 ||
            (initStats.fameTier && initStats.fameTier !== 'auto')),
      );
      const initialStartingRelease = buildInitialStartingRelease(nextPlayer, nowTs);
      let initialPhone: ShowbizPhoneState = {
        ...createDefaultShowbizPhoneState(),
        ...(nextPlayer.handle ? { customHandle: nextPlayer.handle } : {}),
        ...(nextPlayer.region ? { activeRegion: nextPlayer.region } : {}),
        ...(initStats ? { manualStatsOverride: { ...initStats } } : {}),
        ...(hasNumericInitStats && initStats
          ? {
              creatorStats: {
                instaFollowers: initStats.instaFollowers ?? 0,
                youtubeSubscribers: initStats.youtubeSubscribers ?? 0,
                spotifyMonthlyListeners: initStats.spotifyMonthlyListeners ?? 0,
                activeRegion: nextPlayer.region,
                lastSyncedAt: nowTs,
              },
            }
          : {}),
        ...(initialStartingRelease ? { musicReleases: [initialStartingRelease] } : {}),
      };
      const startStyleSync = applyAutoGenreProseStyleToPreset(
        prev.tawaPreset,
        {
          genre: payload.genre,
          genreLabel: payload.genreLabel,
          worldName: payload.worldName,
          setting: payload.setting,
          rules: payload.rules,
          openingScenario: payload.openingScenario,
          lorebook: nextWorld.lorebook,
          playerRole: payload.mc.role,
          playerDesc: payload.mc.description,
          enableMartialSystem: payload.enableMartialSystem,
          cultivationKind: detectedCultKind,
          explicitLobbySelection: true,
        },
        { disableOffGenreCustomModules: true },
      );
      const draftStateForPhone: ArkState = {
        ...prev,
        checkpoint,
        player: nextPlayer,
        world: nextWorld,
        context: nextContext,
        tawaPreset: startStyleSync.preset,
        companions: [syncedCompanion, ...prev.companions],
        activeCompanionId: newProfileId,
        activeStoryCompanionId: newProfileId,
        activeSlotId: null,
        memory: nextMemory,
        portraitBank: nextPortraitBank,
        showbizPhone: initialPhone,
        turns: initialTurns,
        currentPage: 0,
        activeView: 'chat',
      };
      if (nextPlayer.assets) {
        const seededEco = syncCharacterAssetsIntoEconomy(
          ensureShowbizEconomyState(draftStateForPhone, initialPhone),
          nextPlayer.assets,
          { syncCash: true, replaceLists: true },
        );
        initialPhone = {
          ...initialPhone,
          economy: seededEco,
        };
      }

      const nextState: ArkState = {
        ...draftStateForPhone,
        companionStories: {
          ...prev.companionStories,
          [newProfileId]: initialTurns,
        },
        companionMemories: {
          ...(prev.companionMemories || {}),
          [newProfileId]: nextMemory,
        },
        companionPortraits: {
          ...(prev.companionPortraits || {}),
          [newProfileId]: nextPortraitBank,
        },
        companionContexts: {
          ...(prev.companionContexts || {}),
          [newProfileId]: nextContext,
        },
        companionPhones: {
          ...(prev.companionPhones || {}),
          [newProfileId]: initialPhone,
        },
        showbizPhone: initialPhone,
        cardVars: {},
      };

      userMutatedBeforeRestoreRef.current = true;
      const worldSessionKey = getMemorySessionKey(nextState);
      handleStopMemoryBackfill();
      bumpMemorySessionEpoch(getMemorySessionKey(prev));
      bumpMemorySessionEpoch(worldSessionKey);
      rollbackMemoryExtrasCacheToPage(
        worldSessionKey,
        nextState.turns.length,
      );
      void replaceSessionLongTermMemories(worldSessionKey, []);
      syncCardSessionStores(nextWorld, {});
      stateRef.current = nextState;
      setState(nextState);
      flushPersistNow(nextState, 'start_world');
      pendingImagesRef.current = [];
      setPendingImages([]);
      setImageCaption('');

      if (usedDongKinhBuiltInOpening) {
        showBanner(
          `Đã mở "${payload.worldName}" · Năm Tuyên Hòa thứ sáu, ngày 15 tháng Hai, Canh năm — Sổ Hành Tung đã sẵn sàng.`,
        );
      } else if (wantAiOpening) {
        showBanner(
          `Đã khởi tạo "${payload.worldName}" (${formattedStartClock.compactLabel}) — đang gọi AI viết cảnh mở màn...`,
        );
        void runModelTurn(0, nextState);
      } else {
        showBanner(
          `Đã khởi tạo "${payload.worldName}" · Mốc ${formattedStartClock.compactLabel}${
            payload.npcs.length ? ` · ${payload.npcs.length} NPC` : ''
          } (đã lưu Checkpoint phiên cũ).`,
        );
      }
    },
    [
      flushPersistNow,
      handleStopGeneration,
      runModelTurn,
      showBanner,
      syncCardSessionStores,
    ],
  );

  const handleSyncGenreProseStyle = useCallback(
    (ctx: {
      genre: WorldGenreId;
      enableMartialSystem?: boolean;
      worldName?: string;
      setting?: string;
      rules?: string;
      silent?: boolean;
    }) => {
      const prev = stateRef.current;
      const synced = applyAutoGenreProseStyleToPreset(
        prev.tawaPreset,
        {
          genre: ctx.genre,
          enableMartialSystem: ctx.enableMartialSystem,
          worldName: ctx.worldName,
          setting: ctx.setting,
          rules: ctx.rules,
          explicitLobbySelection: true,
        },
        { disableOffGenreCustomModules: true },
      );
      if (!synced.changed) return;
      userMutatedBeforeRestoreRef.current = true;
      const nextState: ArkState = {
        ...prev,
        tawaPreset: synced.preset,
      };
      stateRef.current = nextState;
      setState(nextState);
      flushPersistNow(nextState, 'auto_genre_style');
    },
    [flushPersistNow],
  );

  const handleUpdateActivePlayerProfile = useCallback(
    (nextPlayer: PlayerInfo, replaceEconomyAssets = true) => {
      setState((prev) => {
        const activeKey = resolveActiveStoryCompanionKey(prev);
        const curPhone = prev.showbizPhone || createDefaultShowbizPhoneState();
        const nextWithPlayer: ArkState = {
          ...prev,
          player: nextPlayer,
        };
        const syncedEconomy = nextPlayer.assets
          ? syncCharacterAssetsIntoEconomy(
              ensureShowbizEconomyState(nextWithPlayer, curPhone),
              nextPlayer.assets,
              {
                syncCash: nextPlayer.assets.cashUsd > 0,
                replaceLists: replaceEconomyAssets,
              },
            )
          : curPhone.economy;

        const regionChanged =
          Boolean(nextPlayer.region) && nextPlayer.region !== curPhone.activeRegion;
        const statsChanged =
          Boolean(nextPlayer.startingStats) &&
          JSON.stringify(nextPlayer.startingStats) !==
            JSON.stringify(prev.player?.startingStats);

        const trimmedStartingTrack =
          nextPlayer.startingStats?.startingTrackTitle?.trim() || '';
        const prevStartingTrack =
          prev.player?.startingStats?.startingTrackTitle?.trim() || '';
        const startingTrackChanged = trimmedStartingTrack !== prevStartingTrack;
        let updatedReleases = curPhone.musicReleases || [];
        if (startingTrackChanged && trimmedStartingTrack) {
          const cleanTitle = trimmedStartingTrack.slice(0, 120);
          const artistName = (nextPlayer.name || 'Nghệ sĩ').trim();
          const artistHandle = nextPlayer.handle?.trim()
            ? nextPlayer.handle.trim().startsWith('@')
              ? nextPlayer.handle.trim()
              : `@${nextPlayer.handle.trim()}`
            : `@${artistName.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 20) || 'artist'}`;
          const existingInitIdx = updatedReleases.findIndex(
            (r) => r.id === 'sb_rel_init_starting_track',
          );
          if (existingInitIdx >= 0) {
            updatedReleases = updatedReleases.map((r, i) =>
              i === existingInitIdx
                ? { ...r, title: cleanTitle, artistName, artistHandle }
                : r,
            );
          } else if (
            !updatedReleases.some(
              (r) =>
                normalizeCharacterKey(r.title) ===
                normalizeCharacterKey(cleanTitle),
            )
          ) {
            const spListeners = Math.max(
              0,
              Math.round(
                nextPlayer.startingStats?.spotifyMonthlyListeners ||
                  curPhone.creatorStats?.spotifyMonthlyListeners ||
                  0,
              ),
            );
            const igFollowers = Math.max(
              0,
              Math.round(
                nextPlayer.startingStats?.instaFollowers ||
                  curPhone.creatorStats?.instaFollowers ||
                  0,
              ),
            );
            const dailyStreams = Math.max(
              15_000,
              Math.round(spListeners * 0.055),
              Math.round(igFollowers * 0.02),
            );
            const totalStreams = Math.max(
              dailyStreams * 9,
              Math.round(spListeners * 1.4),
            );
            const viewsCount = Math.round(totalStreams * 0.62);
            updatedReleases = [
              {
                id: 'sb_rel_init_starting_track',
                title: cleanTitle,
                releaseType: 'single',
                genre: 'Pop / Rap',
                artistName,
                artistHandle,
                description:
                  'Ca khúc khởi đầu do người chơi trực tiếp gắn sẵn cho nhân vật chính.',
                distributedPlatforms: ['spotify', 'youtube', 'billboard', 'insta'],
                spotifyDailyStreams: dailyStreams,
                spotifyStreams: totalStreams,
                viewsCount,
                likesCount: Math.max(120, Math.round(viewsCount * 0.068)),
                sharesCount: Math.max(20, Math.round(viewsCount * 0.012)),
                comments: [],
                createdAt: Date.now(),
              },
              ...updatedReleases,
            ];
          }
        }

        const nextPhone: ShowbizPhoneState = {
          ...curPhone,
          ...(nextPlayer.handle ? { customHandle: nextPlayer.handle } : {}),
          ...(nextPlayer.region ? { activeRegion: nextPlayer.region } : {}),
          ...(statsChanged && nextPlayer.startingStats
            ? {
                manualStatsOverride: {
                  ...(nextPlayer.startingStats.fameTier
                    ? { fameTier: nextPlayer.startingStats.fameTier }
                    : {}),
                  instaFollowers: nextPlayer.startingStats.instaFollowers ?? 0,
                  youtubeSubscribers:
                    nextPlayer.startingStats.youtubeSubscribers ?? 0,
                  spotifyMonthlyListeners:
                    nextPlayer.startingStats.spotifyMonthlyListeners ?? 0,
                  ...(trimmedStartingTrack
                    ? { startingTrackTitle: trimmedStartingTrack }
                    : {}),
                },
                creatorStats: {
                  ...(curPhone.creatorStats || {
                    instaFollowers: nextPlayer.startingStats.instaFollowers ?? 0,
                    youtubeSubscribers:
                      nextPlayer.startingStats.youtubeSubscribers ?? 0,
                    lastSyncedAt: Date.now(),
                  }),
                  instaFollowers: nextPlayer.startingStats.instaFollowers ?? 0,
                  youtubeSubscribers:
                    nextPlayer.startingStats.youtubeSubscribers ?? 0,
                  spotifyMonthlyListeners:
                    nextPlayer.startingStats.spotifyMonthlyListeners ?? 0,
                  activeRegion: nextPlayer.region || curPhone.activeRegion,
                  lastSyncedAt: Date.now(),
                },
              }
            : {}),
          ...(startingTrackChanged && trimmedStartingTrack
            ? { musicReleases: updatedReleases }
            : {}),
          ...(regionChanged
            ? {
                youtubeSubLeaderboard: [],
                spotifyCharts: undefined,
                oneTapSyncSaveFingerprint: undefined,
              }
            : {}),
          ...(syncedEconomy ? { economy: syncedEconomy } : {}),
        };

        const nextPortraits: PortraitBankConfig = nextPlayer.avatarData
          ? {
              ...prev.portraitBank,
              portraits: prev.portraitBank.portraits.map((p) =>
                p.isMc
                  ? {
                      ...p,
                      ...(nextPlayer.name ? { name: nextPlayer.name } : {}),
                      imageData: nextPlayer.avatarData,
                    }
                  : p,
              ),
            }
          : prev.portraitBank;

        return {
          ...prev,
          player: nextPlayer,
          portraitBank: nextPortraits,
          showbizPhone: nextPhone,
          ...(activeKey
            ? {
                companionPortraits: {
                  ...(prev.companionPortraits || {}),
                  [activeKey]: nextPortraits,
                },
                companionPhones: {
                  ...(prev.companionPhones || {}),
                  [activeKey]: nextPhone,
                },
              }
            : {}),
        };
      });
      showBanner('Đã cập nhật hồ sơ Nhân vật chính & đồng bộ Tài sản riêng.');
    },
    [showBanner],
  );

  const handleImportCharacterPresetToActiveSave = useCallback(
    (preset: CharacterPresetFileV1, safeAvatar?: string) => {
      const ch = preset.character;
      const nextPlayer: PlayerInfo = {
        name: ch.name,
        pronoun: ch.pronoun,
        ...(ch.handle ? { handle: ch.handle } : {}),
        ...(ch.role ? { role: ch.role } : {}),
        ...(ch.description ? { description: ch.description } : {}),
        ...(ch.personalRules ? { personalRules: ch.personalRules } : {}),
        ...(ch.backstory ? { backstory: ch.backstory } : {}),
        ...(safeAvatar || ch.avatarData
          ? { avatarData: safeAvatar || ch.avatarData }
          : {}),
        ...(ch.region || preset.meta?.region
          ? { region: ch.region || preset.meta?.region }
          : {}),
        ...(ch.startingStats ? { startingStats: ch.startingStats } : {}),
        assets: normalizePersonalAssets(ch.assets),
        absentAtStart: Boolean(ch.absentAtStart),
      };
      handleUpdateActivePlayerProfile(nextPlayer, true);
    },
    [handleUpdateActivePlayerProfile],
  );

  const handleDirectSwitchMainCharacter = useCallback(
    (input: DirectMcSwitchInput) => {
      const cur = stateRef.current;
      const result = applyDirectMainCharacterSwitch(cur, input);
      stateRef.current = result.nextState;
      setState(result.nextState);
      flushPersistNow(result.nextState, 'switch_main_character');

      const syncParts: string[] = [];
      if (result.replacedCounts.showbizPhone > 0) {
        syncParts.push('Showbiz Phone / Flagship');
      }
      if (result.replacedCounts.mvuTurns > 0) {
        syncParts.push(`${result.replacedCounts.mvuTurns} trang MVU`);
      }
      if (
        result.replacedCounts.memoryEntries > 0 ||
        result.replacedCounts.characterStates > 0 ||
        result.replacedCounts.summaryUpdated
      ) {
        syncParts.push('Bộ nhớ & Tóm tắt');
      }
      if (result.replacedCounts.rulesUpdated) {
        syncParts.push('Quy tắc riêng');
      }
      syncParts.push(
        result.replacedCounts.slotUpdated
          ? 'Auto-Save + Slot hiện tại'
          : 'Auto-Save',
      );

      const fromPart = result.oldName ? `từ "${result.oldName}" ` : '';
      showBanner(
        `Đã đổi nhân vật chính ${fromPart}sang "${result.newName}" (đồng bộ: ${syncParts.join(', ')}).`,
      );
    },
    [flushPersistNow, showBanner],
  );

  const handleChangeLobbyBg = useCallback((nextBgDataUrl: string) => {
    setState((prev) => ({
      ...prev,
      lobbyBgDataUrl: nextBgDataUrl,
    }));
  }, []);

  const activeWallpaper = useMemo(
    () => resolveActiveLobbyWallpaper(wallpaperSettings, state.lobbyBgDataUrl),
    [wallpaperSettings, state.lobbyBgDataUrl],
  );

  const activeSrcIsIdbWp = isIdbWallpaperRef(activeWallpaper.src);
  const [resolvedIdbWpUrl, setResolvedIdbWpUrl] = useState<string>(() =>
    activeSrcIsIdbWp ? getCachedIdbWallpaperUrl(activeWallpaper.src) : '',
  );
  const [isResolvingIdbWp, setIsResolvingIdbWp] = useState<boolean>(() =>
    Boolean(activeSrcIsIdbWp && !getCachedIdbWallpaperUrl(activeWallpaper.src)),
  );

  useEffect(() => {
    if (!activeSrcIsIdbWp) {
      setResolvedIdbWpUrl('');
      setIsResolvingIdbWp(false);
      return;
    }
    let cancelled = false;
    const syncFromCache = () => {
      const cached = getCachedIdbWallpaperUrl(activeWallpaper.src);
      if (!cancelled && cached) {
        setResolvedIdbWpUrl(cached);
        setIsResolvingIdbWp(false);
      }
    };
    syncFromCache();
    const unsub = subscribeIdbWallpaperCache(syncFromCache);
    if (!getCachedIdbWallpaperUrl(activeWallpaper.src)) {
      setIsResolvingIdbWp(true);
      void resolveIdbWallpaperUrl(activeWallpaper.src).then((url) => {
        if (cancelled) return;
        setResolvedIdbWpUrl(url);
        setIsResolvingIdbWp(false);
      });
    }
    return () => {
      cancelled = true;
      unsub();
    };
  }, [activeSrcIsIdbWp, activeWallpaper.src]);

  const { resolvedUrl: resolvedGlobalBg, isLoading: isResolvingGlobalBg } =
    useResolvedMediaUrl(activeWallpaper.src, {
      keyHint: `lobby_bg:active:${activeWallpaper.slotId}`,
      pageIndex: null,
      kind: 'bg',
      enabled: Boolean(activeWallpaper.src && !activeSrcIsIdbWp),
    });

  const activeSrcIsLegacyIdb = isMediaRef(activeWallpaper.src);
  const isResolvingActiveBg =
    (activeSrcIsIdbWp && !resolvedIdbWpUrl && isResolvingIdbWp) ||
    (activeSrcIsLegacyIdb && !resolvedGlobalBg && isResolvingGlobalBg);

  const candidateGlobalBgUrl = activeSrcIsIdbWp
    ? resolvedIdbWpUrl
    : resolvedGlobalBg ||
      (activeWallpaper.src && !activeSrcIsLegacyIdb
        ? activeWallpaper.src
        : '');

  const globalBgUrlToRender =
    !bgImageFailed && candidateGlobalBgUrl
      ? candidateGlobalBgUrl
      : isResolvingActiveBg
        ? ''
        : BUILT_IN_DEFAULT_WALLPAPER_SVG;

  useEffect(() => {
    setBgImageFailed(false);
  }, [candidateGlobalBgUrl]);

  const syncAppLobbyBg = useCallback(
    (nextSettings: LobbyWallpaperSettings) => {
      const resolved = resolveActiveLobbyWallpaper(
        nextSettings,
        stateRef.current.lobbyBgDataUrl,
      );
      const nextValue =
        resolved.slotId === 'default' && !resolved.isCustomOverride
          ? ''
          : resolved.src;
      handleChangeLobbyBg(nextValue);
    },
    [handleChangeLobbyBg],
  );

  const handleSelectWallpaperSlot = useCallback(
    (slotId: LobbyWallpaperSlotId) => {
      setWallpaperUploadError(null);
      setBgImageFailed(false);
      const next = saveLobbyWallpaperSettings({
        ...wallpaperSettingsRef.current,
        activeSlotId: slotId,
      });
      wallpaperSettingsRef.current = next;
      setWallpaperSettings(next);
      syncAppLobbyBg(next);
    },
    [syncAppLobbyBg],
  );

  const handleChangeWallpaperOverlayOpacity = useCallback((opacity: number) => {
    const next = saveLobbyWallpaperSettings({
      ...wallpaperSettingsRef.current,
      overlayOpacity: clampOverlayOpacity(opacity),
    });
    wallpaperSettingsRef.current = next;
    setWallpaperSettings(next);
  }, []);

  const handleApplyWallpaperUrl = useCallback(
    (rawUrl: string) => {
      setWallpaperUploadError(null);
      try {
        const normalizedUrl = normalizeWallpaperImageUrl(rawUrl);
        const current = wallpaperSettingsRef.current;
        const prevSlotVal = current.customSlots.custom;
        if (prevSlotVal && isIdbWallpaperRef(prevSlotVal)) {
          void deleteCustomWallpaperFromIdb(prevSlotVal);
        } else if (prevSlotVal && isMediaRef(prevSlotVal)) {
          void deleteMediaBlob(extractMediaKey(prevSlotVal));
        }
        revokeMediaKey('lobby_wp_thumb:custom');
        revokeMediaKey('lobby_bg:active:custom');
        setBgImageFailed(false);

        const next = saveLobbyWallpaperSettings({
          ...current,
          activeSlotId: 'custom',
          customSlots: {
            ...current.customSlots,
            custom: normalizedUrl,
          },
        });
        wallpaperSettingsRef.current = next;
        setWallpaperSettings(next);
        syncAppLobbyBg(next);
      } catch (err) {
        setWallpaperUploadError(
          err instanceof Error
            ? err.message
            : 'Đường dẫn URL ảnh nền không hợp lệ.',
        );
      }
    },
    [syncAppLobbyBg],
  );

  const handleUploadWallpaperForSlot = useCallback(
    async (slotId: LobbyWallpaperSlotId, file: File) => {
      setWallpaperUploadError(null);
      setUploadingWallpaperSlot(slotId);
      try {
        const compressedDataUrl = await compressLobbyWallpaperFile(file);
        const storedRef = await storeCustomWallpaperInIdb(
          slotId,
          compressedDataUrl,
        );

        const current = wallpaperSettingsRef.current;
        const prevSlotVal = current.customSlots[slotId];
        if (prevSlotVal && prevSlotVal !== storedRef) {
          if (isIdbWallpaperRef(prevSlotVal)) {
            void deleteCustomWallpaperFromIdb(prevSlotVal);
          } else if (isMediaRef(prevSlotVal)) {
            void deleteMediaBlob(extractMediaKey(prevSlotVal));
          }
        }
        revokeMediaKey(`lobby_wp_thumb:${slotId}`);
        revokeMediaKey(`lobby_bg:active:${slotId}`);
        setBgImageFailed(false);

        const next = saveLobbyWallpaperSettings({
          ...current,
          activeSlotId: slotId,
          customSlots: {
            ...current.customSlots,
            [slotId]: storedRef,
          },
        });
        await saveLobbyWallpaperSettingsToIdb(next);
        wallpaperSettingsRef.current = next;
        setWallpaperSettings(next);
        syncAppLobbyBg(next);
      } catch (err) {
        setWallpaperUploadError(
          err instanceof Error
            ? err.message
            : 'Không thể tải ảnh lên. Vui lòng thử ảnh khác.',
        );
      } finally {
        setUploadingWallpaperSlot(null);
      }
    },
    [syncAppLobbyBg],
  );

  const handleResetWallpaperSlot = useCallback(
    (slotId: LobbyWallpaperSlotId) => {
      setWallpaperUploadError(null);
      const current = wallpaperSettingsRef.current;
      const prevSlotVal = current.customSlots[slotId];
      if (prevSlotVal && isIdbWallpaperRef(prevSlotVal)) {
        void deleteCustomWallpaperFromIdb(prevSlotVal);
      } else if (prevSlotVal && isMediaRef(prevSlotVal)) {
        void deleteMediaBlob(extractMediaKey(prevSlotVal));
      }
      revokeMediaKey(`lobby_wp_thumb:${slotId}`);
      revokeMediaKey(`lobby_bg:active:${slotId}`);
      setBgImageFailed(false);

      const nextCustomSlots = { ...current.customSlots };
      delete nextCustomSlots[slotId];

      const nextActive: LobbyWallpaperSlotId =
        slotId === 'custom' && current.activeSlotId === 'custom'
          ? 'paper_collage'
          : current.activeSlotId;

      const next = saveLobbyWallpaperSettings({
        ...current,
        activeSlotId: nextActive,
        customSlots: nextCustomSlots,
      });
      wallpaperSettingsRef.current = next;
      setWallpaperSettings(next);
      syncAppLobbyBg(next);
    },
    [syncAppLobbyBg],
  );

  const handleResetAllWallpapersToDefault = useCallback(() => {
    setWallpaperUploadError(null);
    const current = wallpaperSettingsRef.current;
    for (const [slotId, val] of Object.entries(current.customSlots)) {
      if (val && isIdbWallpaperRef(val)) {
        void deleteCustomWallpaperFromIdb(val);
      } else if (val && isMediaRef(val)) {
        void deleteMediaBlob(extractMediaKey(val));
      }
      revokeMediaKey(`lobby_wp_thumb:${slotId}`);
      revokeMediaKey(`lobby_bg:active:${slotId}`);
    }
    void clearAllCustomWallpapersFromIdb();
    const oldBg = stateRef.current.lobbyBgDataUrl;
    if (oldBg && isMediaRef(oldBg)) {
      void deleteMediaBlob(extractMediaKey(oldBg));
    }
    revokeMediaKey('inline:lobby_bg:active');
    setBgImageFailed(false);

    const next = saveLobbyWallpaperSettings({
      activeSlotId: 'paper_collage',
      overlayOpacity: DEFAULT_LOBBY_OVERLAY_OPACITY,
      customSlots: {},
    });
    wallpaperSettingsRef.current = next;
    setWallpaperSettings(next);
    handleChangeLobbyBg('/wallpapers/paper-collage.jpg');
  }, [handleChangeLobbyBg]);

  const appendPendingImages = useCallback(
    (
      incoming: PendingImage[],
      options?: { suggestedCaption?: string; notifyOnAdd?: boolean },
    ) => {
      const validIncoming = incoming
        .filter((item) => Boolean(item?.dataUrl))
        .map((item, idx) => ({
          ...item,
          id:
            item.id ||
            `pimg_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
          name: item.name || `anh_${idx + 1}.png`,
        }));
      if (!validIncoming.length) return;

      const currentList = pendingImagesRef.current;
      const remaining = MAX_PENDING_CHAT_IMAGES - currentList.length;
      if (remaining <= 0) {
        showBanner(
          `Tối đa ${MAX_PENDING_CHAT_IMAGES} ảnh mỗi lượt. Hãy xóa bớt ảnh chờ trước khi thêm ảnh mới.`,
          'err',
        );
        return;
      }

      const accepted = validIncoming.slice(0, remaining);
      const overflowCount = validIncoming.length - accepted.length;
      const nextList = [...currentList, ...accepted].slice(
        0,
        MAX_PENDING_CHAT_IMAGES,
      );
      pendingImagesRef.current = nextList;
      setPendingImages(nextList);

      if (options?.suggestedCaption && !imageCaption.trim() && accepted.length > 0) {
        setImageCaption(options.suggestedCaption);
      }

      if (overflowCount > 0) {
        showBanner(
          `Chỉ được gửi tối đa ${MAX_PENDING_CHAT_IMAGES} ảnh mỗi lượt — đã giữ ${accepted.length} ảnh đầu và bỏ qua ${overflowCount} ảnh vượt giới hạn.`,
          'err',
        );
      } else if (options?.notifyOnAdd && accepted.length > 0) {
        showBanner(
          accepted.length === 1
            ? `Đã thêm ảnh "${accepted[0].name}" vào hàng chờ gửi (${nextList.length}/${MAX_PENDING_CHAT_IMAGES}).`
            : `Đã thêm ${accepted.length} ảnh vào hàng chờ gửi (${nextList.length}/${MAX_PENDING_CHAT_IMAGES}).`,
        );
      }
    },
    [imageCaption, showBanner],
  );

  const handleRemovePendingImage = useCallback((index: number) => {
    setPendingImages((prev) => {
      const removed = prev[index];
      if (removed?.dataUrl?.startsWith('blob:')) {
        try {
          URL.revokeObjectURL(removed.dataUrl);
        } catch {
          // ignore
        }
      }
      const next = prev.filter((_, i) => i !== index);
      pendingImagesRef.current = next;
      if (next.length === 0) {
        setImageCaption('');
      }
      return next;
    });
  }, []);

  const handleClearPendingImages = useCallback(() => {
    for (const img of pendingImagesRef.current) {
      if (img?.dataUrl?.startsWith('blob:')) {
        try {
          URL.revokeObjectURL(img.dataUrl);
        } catch {
          // ignore
        }
      }
    }
    pendingImagesRef.current = [];
    setPendingImages([]);
    setImageCaption('');
  }, []);

  const handleUpdateChatImageConfig = useCallback(
    (
      patch: Partial<
        Pick<
          AppConfig,
          | 'chatImageMaxInputMb'
          | 'chatImageMaxDimension'
          | 'chatImageQuality'
          | 'chatImageAutoClearAfterReply'
        >
      >,
    ) => {
      setState((prev) => ({
        ...prev,
        config: {
          ...prev.config,
          ...(patch.chatImageMaxInputMb !== undefined
            ? {
                chatImageMaxInputMb: clampChatImageMaxInputMb(
                  patch.chatImageMaxInputMb,
                ),
              }
            : {}),
          ...(patch.chatImageMaxDimension !== undefined
            ? {
                chatImageMaxDimension: clampChatImageMaxDimension(
                  patch.chatImageMaxDimension,
                ),
              }
            : {}),
          ...(patch.chatImageQuality !== undefined
            ? {
                chatImageQuality: clampChatImageQuality(patch.chatImageQuality),
              }
            : {}),
          ...(patch.chatImageAutoClearAfterReply !== undefined
            ? {
                chatImageAutoClearAfterReply: Boolean(
                  patch.chatImageAutoClearAfterReply,
                ),
              }
            : {}),
        },
      }));
    },
    [],
  );

  const handleRemoveTurnAttachedImage = useCallback(
    (turnIndex: number, imageIndex: number) => {
      const cur = stateRef.current;
      const target = cur.turns[turnIndex];
      if (!target) return;
      const attached = getTurnAttachedImages(target);
      if (imageIndex < 0 || imageIndex >= attached.length) return;

      releaseTurnAttachedImageMedia(target, turnIndex, {
        onlyImageIndex: imageIndex,
        deleteVaultBlobs: true,
      });

      const remaining = attached.filter((_, idx) => idx !== imageIndex);
      updateTurnsWithCompanionSync((turns) =>
        turns.map((t) =>
          t.id === target.id
            ? {
                ...t,
                imageData: remaining[0] || '',
                imageList: remaining.length > 1 ? remaining : undefined,
                attachedImageClearedCount:
                  (t.attachedImageClearedCount || 0) + 1,
              }
            : t,
        ),
      );
      window.setTimeout(() => {
        flushPersistNow(stateRef.current, 'remove_single_attached_image');
      }, 0);
      showBanner(
        remaining.length > 0
          ? `Đã gỡ ảnh #${imageIndex + 1} ở Trang ${turnIndex + 1} (còn ${remaining.length} ảnh).`
          : `Đã gỡ ảnh đính kèm ở Trang ${turnIndex + 1} (giữ nguyên chữ & chú thích).`,
      );
    },
    [flushPersistNow, showBanner, updateTurnsWithCompanionSync],
  );

  const handleClearTurnAttachedImages = useCallback(
    (turnIndex: number) => {
      const cur = stateRef.current;
      const target = cur.turns[turnIndex];
      if (!target) return;
      const attached = getTurnAttachedImages(target);
      if (!attached.length) return;

      releaseTurnAttachedImageMedia(target, turnIndex, {
        deleteVaultBlobs: true,
      });

      updateTurnsWithCompanionSync((turns) =>
        turns.map((t) =>
          t.id === target.id
            ? {
                ...t,
                imageData: '',
                imageList: undefined,
                attachedImageClearedCount:
                  (t.attachedImageClearedCount || 0) + attached.length,
              }
            : t,
        ),
      );
      window.setTimeout(() => {
        flushPersistNow(stateRef.current, 'clear_attached_images');
      }, 0);
      showBanner(
        `Đã xóa ${attached.length} ảnh tạm ở Trang ${turnIndex + 1} để nhẹ máy (vẫn giữ nguyên nội dung truyện & chú thích).`,
      );
    },
    [flushPersistNow, showBanner, updateTurnsWithCompanionSync],
  );

  // Chat image picker (supports batch selection up to MAX_PENDING_CHAT_IMAGES with configurable limit & auto resize/compression)
  const handleChatImageFileChange = useCallback(
    async (ev: React.ChangeEvent<HTMLInputElement>) => {
      const rawFiles = Array.from(ev.target.files || []);
      ev.target.value = '';
      if (!rawFiles.length) return;

      const remainingSlots =
        MAX_PENDING_CHAT_IMAGES - pendingImagesRef.current.length;
      if (remainingSlots <= 0) {
        showBanner(
          `Đã đạt tối đa ${MAX_PENDING_CHAT_IMAGES} ảnh mỗi lượt. Hãy xóa bớt ảnh trước khi chọn thêm.`,
          'err',
        );
        return;
      }

      const filesToRead = rawFiles.slice(0, remainingSlots);
      const skippedCount = rawFiles.length - filesToRead.length;
      const cfg = stateRef.current.config;
      const uploadSettings = {
        maxInputMb: clampChatImageMaxInputMb(cfg.chatImageMaxInputMb),
        maxDimension: clampChatImageMaxDimension(cfg.chatImageMaxDimension),
        quality: clampChatImageQuality(cfg.chatImageQuality),
      };

      setIsPreparingChatImages(true);
      try {
        const loaded: PendingImage[] = [];
        const errors: string[] = [];
        let totalOrigBytes = 0;
        let totalCompBytes = 0;
        let anyOptimized = false;

        for (let idx = 0; idx < filesToRead.length; idx += 1) {
          const file = filesToRead[idx];
          const prepared = await prepareChatImageFile(file, uploadSettings);
          if (prepared.ok && prepared.dataUrl) {
            loaded.push({
              id: `pimg_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
              dataUrl: prepared.dataUrl,
              name: file.name || `anh_${idx + 1}.jpg`,
              originalBytes: prepared.originalBytes,
              compressedBytes: prepared.compressedBytes,
              width: prepared.width,
              height: prepared.height,
            });
            totalOrigBytes += prepared.originalBytes || 0;
            totalCompBytes += prepared.compressedBytes || 0;
            if (prepared.wasCompressed || prepared.wasResized) {
              anyOptimized = true;
            }
          } else {
            errors.push(
              prepared.error || `Không thể đọc tệp ảnh "${file.name || idx + 1}".`,
            );
          }
        }

        if (loaded.length > 0) {
          setPendingImages((prev) => {
            const next = [...prev, ...loaded].slice(0, MAX_PENDING_CHAT_IMAGES);
            pendingImagesRef.current = next;
            return next;
          });
        }

        if (errors.length > 0 && loaded.length === 0) {
          showBanner(errors[0], 'err');
        } else if (errors.length > 0) {
          showBanner(
            `Đã nạp ${loaded.length} ảnh; bỏ qua ${errors.length} ảnh lỗi: ${errors[0]}`,
            'err',
          );
        } else if (skippedCount > 0) {
          showBanner(
            `Chỉ hỗ trợ tối đa ${MAX_PENDING_CHAT_IMAGES} ảnh mỗi lượt — đã thêm ${loaded.length} ảnh đầu và bỏ qua ${skippedCount} ảnh dư.`,
            'err',
          );
        } else if (anyOptimized && totalOrigBytes > 0 && totalCompBytes > 0) {
          showBanner(
            `Đã chuẩn hóa ${loaded.length} ảnh (${formatBytesCompact(totalOrigBytes)} → ${formatBytesCompact(totalCompBytes)}) để gửi nhanh & ổn định.`,
          );
        }
      } finally {
        setIsPreparingChatImages(false);
      }
    },
    [showBanner],
  );

  // Save JSON import / slots / backups
  const applyImportedJsonText = useCallback(
    async (rawText: string) => {
      if (!rawText) {
        showBanner('Chưa dán nội dung JSON.', 'err');
        return;
      }
      let parsedRes;
      try {
        parsedRes = parseSaveJsonSafe(rawText);
      } catch (e) {
        showBanner(
          `File JSON không hợp lệ: ${e instanceof Error ? e.message : String(e)}`,
          'err',
        );
        return;
      }

      const data = parsedRes.data;
      const wrappedInner =
        data.savedState && typeof data.savedState === 'object'
          ? (data.savedState as Record<string, unknown>)
          : data.state && typeof data.state === 'object'
            ? (data.state as Record<string, unknown>)
            : data.payload && typeof data.payload === 'object'
              ? (data.payload as Record<string, unknown>)
              : null;
      const root: Record<string, unknown> = wrappedInner
        ? { ...data, ...wrappedInner }
        : data;

      const extracted = ensureUniqueTurnIds(extractTurnsFromObject(root));
      activeStoryCompanionIdRef.current = null;
      turnPreClockRef.current.clear();
      const importedHasCustomContext = Boolean(
        root.context &&
          typeof root.context === 'object' &&
          typeof (root.context as Partial<ContextConfig>).entitiesNote ===
            'string' &&
          !isGenericEntitiesNote(
            (root.context as Partial<ContextConfig>).entitiesNote,
          ),
      );

      const inferredGenre = inferWorldGenreFromBackupPayload(root, extracted);
      const rawRootWorld =
        root.world && typeof root.world === 'object'
          ? (root.world as Partial<WorldInfo>)
          : null;
      const resolvedGenre = rawRootWorld?.genre || inferredGenre;
      const filteredImportedLorebook = filterWorldLorebookForGenre(
        rawRootWorld?.lorebook,
        resolvedGenre,
      );
      let normalizedImportedLorebook = filteredImportedLorebook;
      if (resolvedGenre === 'football') {
        const { mergeWithFootballBuiltInLorebook } = await import(
          './data/footballBuiltInLorebook'
        );
        normalizedImportedLorebook = mergeWithFootballBuiltInLorebook(
          filteredImportedLorebook,
        );
      } else if (resolvedGenre === 'webnovel') {
        const { mergeWithWebnovelBuiltInLorebook } = await import(
          './data/webnovelBuiltInLorebook'
        );
        normalizedImportedLorebook = mergeWithWebnovelBuiltInLorebook(
          filteredImportedLorebook,
          rawRootWorld?.webnovelProfile,
        );
      } else if (resolvedGenre === 'eidolon_vrmmo') {
        const { mergeWithEidolonVrmmoBuiltInLorebook } = await import(
          './data/eidolonVrmmoBuiltInLorebook'
        );
        normalizedImportedLorebook = mergeWithEidolonVrmmoBuiltInLorebook(
          filteredImportedLorebook,
        );
      } else if (resolvedGenre === 'xianxia_vrmmo') {
        const { mergeWithXianxiaVrmmoBuiltInLorebook } = await import(
          './data/xianxiaVrmmoBuiltInLorebook'
        );
        normalizedImportedLorebook = mergeWithXianxiaVrmmoBuiltInLorebook(
          filteredImportedLorebook,
        );
      }

      const prev = stateRef.current;
      const fresh = createInitialState();

      const nextPlayer: PlayerInfo =
        root.player && typeof root.player === 'object'
          ? {
              ...fresh.player,
              ...(root.player as Partial<PlayerInfo>),
            }
          : fresh.player;
      const nextWorld: WorldInfo = rawRootWorld
        ? {
            ...fresh.world,
            name: '',
            ...rawRootWorld,
            ...(resolvedGenre ? { genre: resolvedGenre } : {}),
            lorebook:
              normalizedImportedLorebook.length > 0
                ? normalizedImportedLorebook
                : undefined,
          }
        : {
            ...fresh.world,
            name:
              (resolvedGenre &&
                IMPORTED_GENRE_DEFAULT_WORLD_NAMES[resolvedGenre]) ||
              fresh.world.name,
            ...(resolvedGenre ? { genre: resolvedGenre } : {}),
            ...(normalizedImportedLorebook.length > 0
              ? { lorebook: normalizedImportedLorebook }
              : {}),
          };
      const nextConfig =
        root.config && typeof root.config === 'object'
          ? { ...prev.config, ...(root.config as Partial<AppConfig>) }
          : prev.config;
      const baseImportedPreset =
        root.tawaPreset && typeof root.tawaPreset === 'object'
          ? normalizeTawaPreset(root.tawaPreset)
          : fresh.tawaPreset;

      const rawImportedMemory = root.memory
        ? normalizeMemoryConfig(root.memory)
        : createDefaultMemoryConfig({
            enabled: prev.memory?.enabled,
            autoMemory: prev.memory?.autoMemory,
            autoStateTracker: prev.memory?.autoStateTracker,
            autoRollingSummary: prev.memory?.autoRollingSummary,
            storyClock: createDefaultStoryClock({
              enabled: prev.memory?.storyClock?.enabled,
              autoAdvance: prev.memory?.storyClock?.autoAdvance,
            }),
          });
      const importedHasClock = Boolean(
        root.memory &&
          typeof root.memory === 'object' &&
          (root.memory as Record<string, unknown>).storyClock &&
          rawImportedMemory.storyClock?.initialized,
      );
      const nextMemory: MemoryManagerConfig =
        !importedHasClock && extracted.length > 0
          ? {
              ...rawImportedMemory,
              storyClock: inferStoryClockFromLegacyTurns(
                extracted,
                nextWorld.name,
                {
                  enabled: rawImportedMemory.storyClock?.enabled,
                  autoAdvance: rawImportedMemory.storyClock?.autoAdvance,
                },
              ),
            }
          : rawImportedMemory;

      // Không tự kéo NPC từ Đồng hành save khác khi nhập một file save độc lập
      const nextPortraitBank = root.portraitBank
        ? cleanJunkPortraitsFromBank(
            normalizePortraitBank(root.portraitBank),
            undefined,
            nextPlayer.name,
            buildCultivationNonNpcKeys(nextMemory.cultivation),
          ).bank
        : createDefaultPortraitBank({
            autoGenerateOnAppear: prev.portraitBank?.autoGenerateOnAppear,
            maxAutoPerTurn: prev.portraitBank?.maxAutoPerTurn,
            includeMcAuto: prev.portraitBank?.includeMcAuto,
          });
      const rawNextShowbizPhone = root.showbizPhone
        ? normalizeShowbizPhoneState(root.showbizPhone)
        : createDefaultShowbizPhoneState();
      const importedClockDayKey = getStoryClockDayKey(nextMemory.storyClock);
      // Khi nhập save: chỉ giữ soldQty cho mẫu đã có releaseStatus === 'released',
      // ép soldQty = 0 cho mọi mẫu chưa mở bán và neo mốc ngày hiện tại của save.
      const nextShowbizPhone: ShowbizPhoneState = sanitizePhoneVenturesForLoadedSave(
        rawNextShowbizPhone,
        importedClockDayKey,
      );

      const importedIsShowbiz =
        resolvedGenre === 'showbiz' ||
        hasSubstantialShowbizPhoneData(nextShowbizPhone) ||
        extracted.some((t) => Boolean(t?.mvuState?.showbiz)) ||
        /showbiz|giải\s*trí|idol|ca\s*sĩ|rapper/i.test(
          `${nextWorld.name || ''} ${nextWorld.setting || ''} ${nextPlayer.role || ''}`,
        );
      const sanitizedImportedTurns = sanitizeTurnsMvuSnapshots(extracted, {
        isShowbiz: importedIsShowbiz,
        worldGenre: resolvedGenre,
        defaultLocation: importedIsShowbiz ? 'Los Angeles, USA' : undefined,
        mcName: nextPlayer.name,
        player: nextPlayer,
        showbizPhone: nextShowbizPhone,
        portraits: nextPortraitBank.portraits,
        characterStates: nextMemory.characterStates,
        memoryEntries: nextMemory.entries,
      }).turns;

      const resolvedImportContext = resolveContextForTransition({
        currentContext: fresh.context,
        incomingContext:
          root.context && typeof root.context === 'object'
            ? (root.context as Partial<ContextConfig>)
            : null,
        world: nextWorld,
        player: nextPlayer,
        companion: null,
        portraits: nextPortraitBank.portraits,
        memory: nextMemory,
        turns: sanitizedImportedTurns,
      });
      const nextContext = resolvedImportContext.context;

      const importStyleSync = applyAutoGenreProseStyleToPreset(
        baseImportedPreset,
        {
          genre: nextWorld.genre,
          genreLabel: nextWorld.genreLabel,
          worldName: nextWorld.name,
          setting: nextWorld.setting,
          rules: nextWorld.rules,
          openingScenario: nextWorld.openingScenario,
          lorebook: nextWorld.lorebook,
          playerRole: nextPlayer.role,
          playerDesc: nextPlayer.description,
          cultivationKind: nextMemory.cultivation?.systemKind,
          showbizPhone: nextShowbizPhone,
          turns: sanitizedImportedTurns,
        },
        { disableOffGenreCustomModules: true },
      );
      const nextPreset = importStyleSync.preset;

      const importedCardVars =
        root.cardVars &&
        typeof root.cardVars === 'object' &&
        !Array.isArray(root.cardVars)
          ? deepCloneSafe(root.cardVars as Record<string, unknown>)
          : {};

      const newSlot = {
        id: `slot_${Date.now()}`,
        name: `${nextPlayer.name ? `${nextPlayer.name} — ` : ''}${new Date().toLocaleTimeString(
          'vi-VN',
          { hour12: false },
        )}`,
        savedAt: new Date().toISOString(),
        turns: deepCloneSafe(sanitizedImportedTurns),
        player: { ...nextPlayer },
        world: { ...nextWorld },
        memory: deepCloneSafe(nextMemory),
        portraitBank: deepCloneSafe(nextPortraitBank),
        showbizPhone: deepCloneSafe(nextShowbizPhone),
        activeStoryCompanionId: null,
        context: { ...nextContext },
        tawaPreset: deepCloneSafe(nextPreset),
        cardVars: deepCloneSafe(importedCardVars),
      };

      let mergedImportedSamplesToVault: Record<string, string> | null = null;
      const nextStoryImage: StoryImageConfig =
        root.storyImage && typeof root.storyImage === 'object'
          ? (() => {
              const importedImg = normalizeStoryImageConfig(
                root.storyImage,
                prev.storyImage || DEFAULT_STORY_IMAGE_CONFIG,
              );
              const mergedSamples = mergeUserSampleImages(
                importedImg.sampleImages,
                prev.storyImage?.sampleImages,
              );
              if (Object.keys(mergedSamples).length > 0) {
                mergedImportedSamplesToVault = mergedSamples;
              }
              return {
                ...importedImg,
                sampleImages: mergedSamples,
              };
            })()
          : prev.storyImage;

      // Cô lập hoàn toàn trạng thái Đồng hành / Bộ nhớ / Portrait / Điện thoại theo file backup vừa nạp
      const importedCompanions: CompanionProfile[] =
        Array.isArray(root.companions) && root.companions.length > 0
          ? (root.companions as Partial<CompanionProfile>[]).map((c) =>
              normalizeCompanionProfile(c),
            )
          : fresh.companions;

      const importedCompanionMemories: Record<string, MemoryManagerConfig> = {};
      if (
        root.companionMemories &&
        typeof root.companionMemories === 'object'
      ) {
        for (const [cid, rawMem] of Object.entries(
          root.companionMemories as Record<string, unknown>,
        )) {
          if (!cid) continue;
          importedCompanionMemories[cid] = normalizeMemoryConfig(rawMem);
        }
      }

      const importedCompanionPortraits: Record<string, PortraitBankConfig> = {};
      if (
        root.companionPortraits &&
        typeof root.companionPortraits === 'object'
      ) {
        for (const [cid, rawBank] of Object.entries(
          root.companionPortraits as Record<string, unknown>,
        )) {
          if (!cid) continue;
          importedCompanionPortraits[cid] = normalizePortraitBank(rawBank);
        }
      }

      const importedCompanionContexts: Record<string, ContextConfig> = {};
      if (
        root.companionContexts &&
        typeof root.companionContexts === 'object'
      ) {
        for (const [cid, rawCtx] of Object.entries(
          root.companionContexts as Record<string, unknown>,
        )) {
          if (!cid) continue;
          importedCompanionContexts[cid] = normalizeContextConfig(
            rawCtx,
            fresh.context,
          );
        }
      }

      const importedCompanionPhones: Record<string, ShowbizPhoneState> = {};
      if (
        root.companionPhones &&
        typeof root.companionPhones === 'object'
      ) {
        for (const [cid, rawPhone] of Object.entries(
          root.companionPhones as Record<string, unknown>,
        )) {
          if (!cid) continue;
          importedCompanionPhones[cid] = normalizeShowbizPhoneState(rawPhone);
        }
      }

      const importedCompanionStories: Record<string, Turn[]> = {};
      if (
        root.companionStories &&
        typeof root.companionStories === 'object'
      ) {
        for (const [cid, rawTurns] of Object.entries(
          root.companionStories as Record<string, unknown>,
        )) {
          if (!cid || !Array.isArray(rawTurns)) continue;
          const matchedComp = importedCompanions.find((c) => c.id === cid);
          const compGenre = inferWorldGenreFromBackupPayload(
            {
              world: {
                genre:
                  matchedComp?.worldSetting && /showbiz|giải\s*trí/i.test(matchedComp.worldSetting)
                    ? 'showbiz'
                    : resolvedGenre,
                setting: matchedComp?.worldSetting,
                rules: matchedComp?.worldRules,
              },
              showbizPhone: importedCompanionPhones[cid],
            },
            rawTurns as Turn[],
          );
          importedCompanionStories[cid] = sanitizeTurnsMvuSnapshots(
            ensureUniqueTurnIds(rawTurns as Turn[]),
            {
              isShowbiz: compGenre === 'showbiz',
              worldGenre: compGenre,
              defaultLocation:
                compGenre === 'showbiz' ? 'Los Angeles, USA' : undefined,
              mcName: matchedComp?.mc?.name || nextPlayer.name,
              player: nextPlayer,
              showbizPhone: importedCompanionPhones[cid],
            },
          ).turns;
        }
      }

      const importedActiveCompanionId =
        typeof root.activeCompanionId === 'string' &&
        importedCompanions.some((c) => c.id === root.activeCompanionId)
          ? root.activeCompanionId
          : importedCompanions[0]?.id || fresh.activeCompanionId;

      const importedActiveStoryCompanionId =
        typeof root.activeStoryCompanionId === 'string' &&
        importedCompanions.some((c) => c.id === root.activeStoryCompanionId)
          ? root.activeStoryCompanionId
          : null;

      const importedAnimeJourneyHistory: AnimeJourneyPack[] = Array.isArray(
        root.animeJourneyHistory,
      )
        ? normalizeAnimeJourneyHistory(root.animeJourneyHistory)
        : [];

      const importedSlots = Array.isArray(root.slots)
        ? root.slots
            .filter(
              (slotItem): slotItem is Record<string, unknown> =>
                Boolean(slotItem && typeof slotItem === 'object'),
            )
            .map((slotItem) => {
              const rawSlotWorld =
                slotItem.world && typeof slotItem.world === 'object'
                  ? (slotItem.world as Partial<WorldInfo>)
                  : undefined;
              const slotTurnsRaw = Array.isArray(slotItem.turns)
                ? ensureUniqueTurnIds(slotItem.turns as Turn[])
                : [];
              const slotGenre =
                rawSlotWorld?.genre ||
                inferWorldGenreFromBackupPayload(slotItem, slotTurnsRaw);
              const slotIsShowbiz =
                slotGenre === 'showbiz' ||
                slotTurnsRaw.some((t) => Boolean(t?.mvuState?.showbiz));
              const slotPhone = slotItem.showbizPhone
                ? normalizeShowbizPhoneState(slotItem.showbizPhone)
                : undefined;
              const sanitizedSlotTurns = sanitizeTurnsMvuSnapshots(slotTurnsRaw, {
                isShowbiz: slotIsShowbiz,
                worldGenre: slotGenre,
                defaultLocation: slotIsShowbiz ? 'Los Angeles, USA' : undefined,
                showbizPhone: slotPhone,
              }).turns;
              const filteredSlotLore = filterWorldLorebookForGenre(
                rawSlotWorld?.lorebook,
                slotGenre,
              );
              const cleanSlotWorld: WorldInfo | undefined = rawSlotWorld
                ? {
                    ...rawSlotWorld,
                    name: rawSlotWorld.name || '',
                    ...(slotGenre && !rawSlotWorld.genre ? { genre: slotGenre } : {}),
                    lorebook:
                      filteredSlotLore.length > 0 ? filteredSlotLore : undefined,
                  }
                : undefined;
              const cleanSlotPreset =
                slotItem.tawaPreset && typeof slotItem.tawaPreset === 'object'
                  ? applyAutoGenreProseStyleToPreset(
                      normalizeTawaPreset(slotItem.tawaPreset),
                      {
                        genre: slotGenre,
                        genreLabel: rawSlotWorld?.genreLabel,
                        worldName: rawSlotWorld?.name,
                        setting: rawSlotWorld?.setting,
                        rules: rawSlotWorld?.rules,
                        openingScenario: rawSlotWorld?.openingScenario,
                        lorebook: filteredSlotLore,
                        showbizPhone: slotPhone,
                        turns: sanitizedSlotTurns,
                      },
                      { disableOffGenreCustomModules: true },
                    ).preset
                  : undefined;
              return {
                ...(slotItem as unknown as ArkState['slots'][number]),
                ...(cleanSlotWorld ? { world: cleanSlotWorld } : {}),
                ...(cleanSlotPreset ? { tawaPreset: cleanSlotPreset } : {}),
                ...(slotItem.memory
                  ? { memory: normalizeMemoryConfig(slotItem.memory) }
                  : {}),
                ...(slotItem.portraitBank
                  ? { portraitBank: normalizePortraitBank(slotItem.portraitBank) }
                  : {}),
                ...(slotPhone ? { showbizPhone: slotPhone } : {}),
                turns: sanitizedSlotTurns,
              };
            })
        : [newSlot, ...prev.slots];

      const resolvedSlots =
        Array.isArray(root.slots) && importedSlots.length === 0 && sanitizedImportedTurns.length > 0
          ? [newSlot]
          : importedSlots;

      const importedNextState: ArkState = {
        ...fresh,
        checkpoint: {
          savedAt: new Date().toISOString(),
          turns: deepCloneSafe(prev.turns),
          player: { ...prev.player },
          world: { ...prev.world },
          memory: deepCloneSafe(prev.memory || createDefaultMemoryConfig()),
          portraitBank: deepCloneSafe(
            prev.portraitBank || createDefaultPortraitBank(),
          ),
          context: { ...prev.context },
          activeCompanionId: prev.activeCompanionId,
          tawaPreset: deepCloneSafe(prev.tawaPreset),
          cardVars: deepCloneSafe(prev.cardVars || {}),
        },
        streamEnabled:
          typeof root.streamEnabled === 'boolean'
            ? root.streamEnabled
            : prev.streamEnabled,
        longProseEnabled:
          typeof root.longProseEnabled === 'boolean'
            ? root.longProseEnabled
            : prev.longProseEnabled,
        hideBottomNav:
          typeof root.hideBottomNav === 'boolean'
            ? root.hideBottomNav
            : prev.hideBottomNav,
        lobbyBgDataUrl:
          typeof root.lobbyBgDataUrl === 'string'
            ? root.lobbyBgDataUrl
            : prev.lobbyBgDataUrl,
        player: nextPlayer,
        world: nextWorld,
        config: nextConfig,
        tawaPreset: nextPreset,
        storyImage: nextStoryImage,
        context: nextContext,
        memory: nextMemory,
        companions: importedCompanions,
        activeCompanionId: importedActiveCompanionId,
        companionStories: importedCompanionStories,
        companionMemories: importedCompanionMemories,
        portraitBank: nextPortraitBank,
        showbizPhone: nextShowbizPhone,
        companionPortraits: importedCompanionPortraits,
        companionContexts: importedCompanionContexts,
        companionPhones: importedCompanionPhones,
        animeJourneyHistory: importedAnimeJourneyHistory,
        turns: sanitizedImportedTurns,
        activeStoryCompanionId: importedActiveStoryCompanionId,
        activeSlotId: Array.isArray(root.slots)
          ? typeof root.activeSlotId === 'string'
            ? root.activeSlotId
            : resolvedSlots[0]?.id || null
          : newSlot.id,
        cardVars: deepCloneSafe(importedCardVars),
        currentPage: sanitizedImportedTurns.length
          ? sanitizedImportedTurns.length - 1
          : 0,
        slots: resolvedSlots,
        activeView: 'chat',
      };

      clearAllComposerDrafts();
      const { state: compactedImportedState, stats: importCompactStats } =
        compactImportedSaveState(importedNextState, 2);
      const preparedImported =
        await prepareRestoredStateForInstantRender(compactedImportedState);

      if (mergedImportedSamplesToVault) {
        void saveUserSamplesToVault(mergedImportedSamplesToVault).catch(() => {});
      }
      activeStoryCompanionIdRef.current = importedActiveStoryCompanionId;
      userMutatedBeforeRestoreRef.current = true;
      const importedSessionKey = getMemorySessionKey(preparedImported);
      handleStopMemoryBackfill();
      bumpMemorySessionEpoch(getMemorySessionKey(prev));
      bumpMemorySessionEpoch(importedSessionKey);
      const importedShards = preparedImported.memory?.longTermShards || [];
      const importedDossiers = preparedImported.memory?.npcDossiers || [];
      writeMemoryExtrasCache(
        importedSessionKey,
        {
          workingScratchpad: preparedImported.memory?.workingScratchpad,
          workingScratchpadByPage:
            preparedImported.memory?.workingScratchpadByPage,
          microSummaries: preparedImported.memory?.microSummaries,
          macroSummaries: preparedImported.memory?.macroSummaries,
          journalLastSummarizedPage:
            preparedImported.memory?.journalLastSummarizedPage,
          longTermShards: importedShards,
          npcDossiers: importedDossiers,
        },
        { replaceJournal: true },
      );
      void replaceSessionLongTermMemories(importedSessionKey, importedShards);
      sanitizedActiveSessionSigRef.current =
        computeActiveSessionSig(preparedImported);
      syncCardSessionStores(preparedImported.world, preparedImported.cardVars);
      stateRef.current = preparedImported;
      lastPersistedFieldsRef.current =
        extractPersistWatchFields(preparedImported);
      setState(preparedImported);
      setHasOpenedStory(true);
      flushPersistNow(preparedImported, 'import_save');

      if (extracted.length > 0) {
        const contextHint = importedHasCustomContext
          ? ' · Đã khôi phục Ghi chú thực thể & thế giới từ file save.'
          : ' · Đã tự cập nhật Ghi chú thực thể & thế giới khớp với save.';
        const compactHint =
          importCompactStats.compactedTurns > 0
            ? ` · Đã nén nhẹ ${importCompactStats.compactedTurns} trang cũ.`
            : '';
        showBanner(
          `Đã nhập thành công ${extracted.length} lượt truyện${
            parsedRes.repaired ? ' (đã tự khép phần đuôi JSON bị cắt dở)' : ''
          }.${contextHint}${compactHint}`,
        );
      } else {
        const keys = Object.keys(data || {}).join(', ');
        showBanner(
          `Đã nạp hồ sơ nhưng tìm thấy 0 lượt truyện (các khóa cấp cao: ${keys}).`,
          'err',
        );
      }
    },
    [
      flushPersistNow,
      prepareRestoredStateForInstantRender,
      showBanner,
      syncCardSessionStores,
    ],
  );

  const handleSaveFileChange = useCallback(
    async (ev: React.ChangeEvent<HTMLInputElement>) => {
      const file = ev.target.files?.[0];
      if (!file) return;
      try {
        const txt = await file.text();
        await applyImportedJsonText(txt);
      } catch {
        const fr = new FileReader();
        fr.onload = () => {
          void applyImportedJsonText(String(fr.result || '')).catch(() => {
            showBanner('Không thể đọc file save JSON này.', 'err');
          });
        };
        fr.readAsText(file, 'utf-8');
      } finally {
        ev.target.value = '';
      }
    },
    [applyImportedJsonText, showBanner],
  );

  const triggerImportSave = useCallback(() => {
    if (saveFileInputRef.current) {
      saveFileInputRef.current.value = '';
      saveFileInputRef.current.click();
    }
  }, []);

  const handleSaveCurrentToSlot = useCallback(() => {
    const cur = stateRef.current;
    const sessionKey = getMemorySessionKey(cur);
    const baseMem = mergeMemoryWithExtrasCache(
      cur.memory || createDefaultMemoryConfig(),
      sessionKey,
    );
    const compactedMemory = compactLongTermMemory({
      ...baseMem,
      ...(baseMem.cultivation
        ? { cultivation: normalizeCultivationProfile(baseMem.cultivation) }
        : {}),
    }).memory;
    const storyComp = getStoryBoundCompanionFromState(cur);
    const cleanedSlotPortraits = cleanJunkPortraitsFromBank(
      cur.portraitBank || createDefaultPortraitBank(),
      storyComp,
      cur.player?.name,
      buildCultivationNonNpcKeys(compactedMemory.cultivation),
    ).bank;
    const slotPhone = normalizeShowbizPhoneState(cur.showbizPhone);
    const prunedSlotTurns = pruneOldTurnAttachedImages(cur.turns, {
      keepLatestPages: ATTACHED_IMAGE_RETENTION_PAGES,
      releaseMedia: false,
    }).turns;
    const latestSlotStatus = resolveLatestDynamicStatusFromMvu({
      turns: prunedSlotTurns,
      pageIndex: Math.min(
        cur.currentPage,
        Math.max(0, prunedSlotTurns.length - 1),
      ),
      world: cur.world,
      player: cur.player,
      memory: compactedMemory,
    });
    const slot = {
      id: `slot_${Date.now()}`,
      name: `${cur.player.name || 'Slot'} (${prunedSlotTurns.length} lượt)`,
      savedAt: new Date().toISOString(),
      turns: deepCloneSafe(prunedSlotTurns),
      player: { ...cur.player },
      world: { ...cur.world },
      memory: deepCloneSafe(compactedMemory),
      portraitBank: deepCloneSafe(cleanedSlotPortraits),
      showbizPhone: deepCloneSafe(slotPhone),
      activeStoryCompanionId: cur.activeStoryCompanionId ?? null,
      companionSnapshot: storyComp ? deepCloneSafe(storyComp) : null,
      context: { ...cur.context },
      tawaPreset: deepCloneSafe(cur.tawaPreset),
      cardVars: deepCloneSafe(cur.cardVars ?? readStoredTavernHelperVars()),
      ...(latestSlotStatus.label
        ? { latestStatusLabel: latestSlotStatus.label }
        : {}),
    };
    const nextState: ArkState = {
      ...cur,
      memory: compactedMemory,
      activeSlotId: slot.id,
      slots: [slot, ...cur.slots],
    };
    stateRef.current = nextState;
    setState(nextState);
    flushPersistNow(nextState, 'slot_save');
    triggerConfirm('save_slot');
    showBanner(`Đã lưu vào slot: ${slot.name} (đã cô lập NPC & đồng bộ Auto-Save).`);
  }, [flushPersistNow, showBanner, triggerConfirm]);

  const handleDownloadSave = useCallback(
    async (
      slotIdx?: number,
      mode: SaveExportMode = 'full',
    ): Promise<SaveExportStats | null> => {
      const cur = stateRef.current;
      const target =
        typeof slotIdx === 'number' && cur.slots[slotIdx]
          ? cur.slots[slotIdx]
          : null;
      const rawTurns = target ? target.turns : cur.turns;
      const hydratedTurns = await hydrateTurnsMediaForExport(rawTurns);
      const exportSessionKey = getMemorySessionKey(cur);
      let rawMem = target?.memory
        ? target.memory
        : mergeMemoryWithExtrasCache(
            cur.memory || createDefaultMemoryConfig(),
            exportSessionKey,
          );
      if (!target) {
        const idbShards = await getLongTermMemoriesBySession(
          exportSessionKey,
        ).catch(() => []);
        if (idbShards.length > 0) {
          rawMem = {
            ...rawMem,
            longTermShards: stripVectorsFromLongTermShards(
              mergeLongTermShardsWithFallback(
                idbShards,
                rawMem.longTermShards || [],
                exportSessionKey,
              ),
            ),
          };
        }
      }
      const compactedMemory = compactLongTermMemory({
        ...rawMem,
        ...(rawMem.cultivation
          ? { cultivation: normalizeCultivationProfile(rawMem.cultivation) }
          : {}),
      }).memory;
      const exportPlayer = target ? target.player : cur.player;
      const exportWorld = target ? target.world : cur.world;
      const exportComp = target
        ? target.companionSnapshot || undefined
        : getStoryBoundCompanionFromState(cur);
      const exportPortraits = cleanJunkPortraitsFromBank(
        target?.portraitBank || cur.portraitBank || createDefaultPortraitBank(),
        exportComp,
        exportPlayer?.name,
        buildCultivationNonNpcKeys(compactedMemory.cultivation),
      ).bank;
      const exportPhone = normalizeShowbizPhoneState(
        target?.showbizPhone || cur.showbizPhone,
      );
      const exportContext = target
        ? resolveContextForTransition({
            currentContext: cur.context,
            incomingContext: target.context || null,
            world: exportWorld,
            player: exportPlayer,
            companion: null,
            portraits: exportPortraits?.portraits,
            memory: compactedMemory,
            turns: hydratedTurns,
          }).context
        : cur.context;
      const payload = {
        player: exportPlayer,
        world: exportWorld,
        config: cur.config,
        tawaPreset: target?.tawaPreset || cur.tawaPreset,
        storyImage: cur.storyImage,
        context: exportContext,
        memory: compactedMemory,
        portraitBank: exportPortraits,
        showbizPhone: exportPhone,
        turns: hydratedTurns,
        savedState: { turns: hydratedTurns },
        cardVars: deepCloneSafe(
          target ? target.cardVars || {} : cur.cardVars ?? readStoredTavernHelperVars(),
        ),
      };
      const fileName = buildFriendlySaveFileName({
        world: exportWorld,
        player: exportPlayer,
        slotName: target?.name,
        currentPageIndex: target ? null : cur.currentPage,
        totalTurns: hydratedTurns.length,
      });

      let stats: SaveExportStats;
      if (mode === 'optimized') {
        const optimized = await optimizeSavePayloadForExport(
          payload,
          'save',
          fileName,
        );
        const downloadedBytes = triggerDownloadJson(
          fileName,
          optimized.payload,
          { compact: true },
        );
        stats = finalizeExportDownloadStats(optimized.stats, downloadedBytes);
      } else {
        const finalBytes = triggerDownloadJson(fileName, payload);
        stats = {
          mode: 'full',
          scope: 'save',
          fileName,
          rawBytes: finalBytes,
          finalBytes,
          savedBytes: 0,
          savedPercent: 0,
          compressedImages: 0,
          trimmedDraftFields: 0,
        };
      }
      showBanner(formatExportBannerMessage(stats));

      if (typeof slotIdx !== 'number') {
        const nextMeta = markBackupDownloaded(cur.turns.length);
        setBackupMeta(nextMeta);
      }
      return stats;
    },
    [showBanner],
  );

  const handleDownloadFullBackup = useCallback(
    async (mode: SaveExportMode = 'full'): Promise<SaveExportStats | null> => {
      setIsQuickBackingUp(true);
      try {
        const cur = stateRef.current;
        const hydratedTurns = await hydrateTurnsMediaForExport(cur.turns);
        const backupSessionKey = getMemorySessionKey(cur);
        let baseMem = mergeMemoryWithExtrasCache(
          cur.memory || createDefaultMemoryConfig(),
          backupSessionKey,
        );
        const idbShards = await getLongTermMemoriesBySession(
          backupSessionKey,
        ).catch(() => []);
        if (idbShards.length > 0) {
          baseMem = {
            ...baseMem,
            longTermShards: stripVectorsFromLongTermShards(
              mergeLongTermShardsWithFallback(
                idbShards,
                baseMem.longTermShards || [],
                backupSessionKey,
              ),
            ),
          };
        }
        const compactedMemory = compactLongTermMemory({
          ...baseMem,
          ...(baseMem.cultivation
            ? { cultivation: normalizeCultivationProfile(baseMem.cultivation) }
            : {}),
        }).memory;
        const compactedCompanionMemories: Record<string, MemoryManagerConfig> =
          {};
        for (const [cid, mem] of Object.entries(cur.companionMemories || {})) {
          compactedCompanionMemories[cid] = compactLongTermMemory({
            ...mem,
            ...(mem.cultivation
              ? { cultivation: normalizeCultivationProfile(mem.cultivation) }
              : {}),
          }).memory;
        }
        const hydratedSlots = await Promise.all(
          (cur.slots || []).map(async (slot) => ({
            ...slot,
            ...(slot.memory
              ? {
                  memory: compactLongTermMemory({
                    ...slot.memory,
                    ...(slot.memory.cultivation
                      ? {
                          cultivation: normalizeCultivationProfile(
                            slot.memory.cultivation,
                          ),
                        }
                      : {}),
                  }).memory,
                }
              : {}),
            turns: await hydrateTurnsMediaForExport(slot.turns || []),
          })),
        );
        const hydratedCompanionStories: Record<string, Turn[]> = {};
        for (const [cid, storyTurns] of Object.entries(
          cur.companionStories || {},
        )) {
          hydratedCompanionStories[cid] = await hydrateTurnsMediaForExport(
            storyTurns || [],
          );
        }
        const now = new Date();
        const fileName = buildFriendlyFullBackupFileName(now);

        const backupPayload = {
          exportedAt: now.toISOString(),
          player: cur.player,
          world: cur.world,
          config: cur.config,
          tawaPreset: cur.tawaPreset,
          storyImage: cur.storyImage,
          context: cur.context,
          memory: compactedMemory,
          companionMemories: compactedCompanionMemories,
          portraitBank: cur.portraitBank,
          showbizPhone: cur.showbizPhone || createDefaultShowbizPhoneState(),
          companionPortraits: cur.companionPortraits,
          companionContexts: cur.companionContexts || {},
          companionPhones: cur.companionPhones || {},
          companions: cur.companions || [],
          activeCompanionId: cur.activeCompanionId,
          activeStoryCompanionId: cur.activeStoryCompanionId ?? null,
          companionStories: hydratedCompanionStories,
          animeJourneyHistory: cur.animeJourneyHistory || [],
          turns: hydratedTurns,
          slots: hydratedSlots,
          cardVars: deepCloneSafe(cur.cardVars ?? readStoredTavernHelperVars()),
        };

        let stats: SaveExportStats;
        if (mode === 'optimized') {
          const optimized = await optimizeSavePayloadForExport(
            backupPayload,
            'backup',
            fileName,
          );
          const downloadedBytes = triggerDownloadJson(
            fileName,
            optimized.payload,
            { compact: true },
          );
          stats = finalizeExportDownloadStats(optimized.stats, downloadedBytes);
        } else {
          const finalBytes = triggerDownloadJson(fileName, backupPayload);
          stats = {
            mode: 'full',
            scope: 'backup',
            fileName,
            rawBytes: finalBytes,
            finalBytes,
            savedBytes: 0,
            savedPercent: 0,
            compressedImages: 0,
            trimmedDraftFields: 0,
          };
        }
        showBanner(formatExportBannerMessage(stats));

        flushPersistNow(cur, 'manual_backup');
        const nextMeta = markBackupDownloaded(cur.turns.length);
        setBackupMeta(nextMeta);
        return stats;
      } finally {
        setIsQuickBackingUp(false);
      }
    },
    [flushPersistNow, showBanner],
  );

  const handleUndoCheckpoint = useCallback(() => {
    const cp = stateRef.current.checkpoint;
    if (!cp) {
      showBanner('Không có checkpoint để hoàn tác.', 'err');
      return;
    }
    const restoredBoundId =
      typeof cp.activeStoryCompanionId === 'string' &&
      stateRef.current.companions.some((c) => c.id === cp.activeStoryCompanionId)
        ? cp.activeStoryCompanionId
        : null;
    activeStoryCompanionIdRef.current = restoredBoundId;
    turnPreClockRef.current.clear();
    const restoredTurns = ensureUniqueTurnIds(
      deepCloneSafe(cp.turns || []),
    );
    const cpNextWorld = cp.world ? { ...cp.world } : stateRef.current.world;
    const cpNextCardVars = deepCloneSafe(cp.cardVars || {});
    syncCardSessionStores(cpNextWorld, cpNextCardVars);
    setState((prev) => {
      const nextPlayer = cp.player ? { ...cp.player } : prev.player;
      const nextWorld = cp.world ? { ...cp.world } : prev.world;
      const nextMemory = cp.memory ? normalizeMemoryConfig(cp.memory) : prev.memory;
      const nextPhone = cp.showbizPhone
        ? normalizeShowbizPhoneState(cp.showbizPhone)
        : createDefaultShowbizPhoneState();
      const cpComp = restoredBoundId
        ? prev.companions.find((c) => c.id === restoredBoundId) || null
        : null;
      const baseCpPreset = cp.tawaPreset
        ? normalizeTawaPreset(cp.tawaPreset, prev.tawaPreset)
        : prev.tawaPreset;
      const cpStyleSync = applyAutoGenreProseStyleToPreset(baseCpPreset, {
        genre: nextWorld.genre,
        genreLabel: nextWorld.genreLabel,
        worldName: nextWorld.name,
        setting: nextWorld.setting,
        rules: nextWorld.rules,
        openingScenario: nextWorld.openingScenario,
        lorebook: nextWorld.lorebook,
        playerRole: nextPlayer.role,
        playerDesc: nextPlayer.description,
        cultivationKind: nextMemory.cultivation?.systemKind,
        showbizPhone: nextPhone,
        companion: cpComp,
        turns: restoredTurns,
      });
      return {
        ...prev,
        turns: restoredTurns,
        player: nextPlayer,
        world: nextWorld,
        context: cp.context ? { ...cp.context } : prev.context,
        activeCompanionId:
          cp.activeCompanionId &&
          prev.companions.some((c) => c.id === cp.activeCompanionId)
            ? cp.activeCompanionId
            : prev.activeCompanionId,
        activeStoryCompanionId: restoredBoundId,
        activeSlotId: null,
        cardVars: cpNextCardVars,
        memory: nextMemory,
        portraitBank: cp.portraitBank
          ? normalizePortraitBank(cp.portraitBank)
          : prev.portraitBank,
        showbizPhone: nextPhone,
        tawaPreset: cpStyleSync.preset,
        currentPage: Math.max(0, restoredTurns.length - 1),
      };
    });
    showBanner('Đã hoàn tác về checkpoint trước đó.');
  }, [showBanner, syncCardSessionStores]);

  const handleUpdateShowbizPhone = useCallback(
    (updater: (prev: ShowbizPhoneState) => ShowbizPhoneState) => {
      const curState = stateRef.current;
      const curPhone = curState.showbizPhone || createDefaultShowbizPhoneState();
      const rawNextPhone = updater(curPhone);
      if (rawNextPhone === curPhone) return;
      const normalizedPhone = normalizeShowbizPhoneState(rawNextPhone);

      const didAvatarChange =
        curPhone.artistAvatarUrls !== rawNextPhone.artistAvatarUrls ||
        curPhone.customMcAvatarData !== rawNextPhone.customMcAvatarData ||
        curPhone.contacts.some(
          (c, i) => c.avatarData !== rawNextPhone.contacts[i]?.avatarData,
        );

      const twoWay = didAvatarChange
        ? syncAvatarsTwoWayBetweenPortraitBankAndPhone(
            curState.portraitBank,
            normalizedPhone,
          )
        : null;
      const twoWayPhone = twoWay?.phoneChanged ? twoWay.phone : normalizedPhone;
      const nextPhone = detectAndAttachPhoneToStoryEvents(
        curPhone,
        twoWayPhone,
        curState,
      );
      const nextPortraitBank = twoWay?.bankChanged
        ? twoWay.portraitBank
        : curState.portraitBank;

      const compKey = activeStoryCompanionIdRef.current || '';
      const nextCompPhones = compKey
        ? { ...(curState.companionPhones || {}), [compKey]: nextPhone }
        : curState.companionPhones || {};
      const nextCompPortraits =
        twoWay?.bankChanged && compKey && nextPortraitBank
          ? { ...(curState.companionPortraits || {}), [compKey]: nextPortraitBank }
          : curState.companionPortraits || {};
      const nextSlots = curState.activeSlotId
        ? (curState.slots || []).map((slot) =>
            slot.id === curState.activeSlotId
              ? {
                  ...slot,
                  showbizPhone: nextPhone,
                  ...(twoWay?.bankChanged && nextPortraitBank
                    ? { portraitBank: nextPortraitBank }
                    : {}),
                }
              : slot,
          )
        : curState.slots;

      const nextSnapshot: ArkState = {
        ...curState,
        showbizPhone: nextPhone,
        companionPhones: nextCompPhones,
        ...(twoWay?.bankChanged && nextPortraitBank
          ? {
              portraitBank: nextPortraitBank,
              companionPortraits: nextCompPortraits,
            }
          : {}),
        slots: nextSlots,
      };
      stateRef.current = nextSnapshot;
      setState((prev) => ({
        ...prev,
        showbizPhone: nextPhone,
        companionPhones: compKey
          ? { ...(prev.companionPhones || {}), [compKey]: nextPhone }
          : prev.companionPhones || {},
        ...(twoWay?.bankChanged && nextPortraitBank
          ? {
              portraitBank: nextPortraitBank,
              companionPortraits: compKey
                ? { ...(prev.companionPortraits || {}), [compKey]: nextPortraitBank }
                : prev.companionPortraits || {},
            }
          : {}),
        slots: prev.activeSlotId
          ? (prev.slots || []).map((slot) =>
              slot.id === prev.activeSlotId
                ? {
                    ...slot,
                    showbizPhone: nextPhone,
                    ...(twoWay?.bankChanged && nextPortraitBank
                      ? { portraitBank: nextPortraitBank }
                      : {}),
                  }
                : slot,
            )
          : prev.slots,
      }));

      const didChartCoverChange =
        (curPhone.economy?.billboard !== rawNextPhone.economy?.billboard &&
          (rawNextPhone.economy?.billboard || []).some(
            (e, i) => e.coverUrl !== curPhone.economy?.billboard?.[i]?.coverUrl,
          )) ||
        (curPhone.economy?.billboardDaily !== rawNextPhone.economy?.billboardDaily &&
          (rawNextPhone.economy?.billboardDaily || []).some(
            (e, i) =>
              e.coverUrl !== curPhone.economy?.billboardDaily?.[i]?.coverUrl,
          )) ||
        (curPhone.economy?.melon !== rawNextPhone.economy?.melon &&
          (rawNextPhone.economy?.melon || []).some(
            (e, i) => e.coverUrl !== curPhone.economy?.melon?.[i]?.coverUrl,
          )) ||
        (curPhone.economy?.albums !== rawNextPhone.economy?.albums &&
          (rawNextPhone.economy?.albums || []).some(
            (e, i) => e.coverUrl !== curPhone.economy?.albums?.[i]?.coverUrl,
          )) ||
        (curPhone.spotifyCharts !== rawNextPhone.spotifyCharts &&
          ([
            'global_100',
            'regional_100',
            'viral_50',
            'genre_100',
            'albums_100',
          ] as const).some((board) =>
            (rawNextPhone.spotifyCharts?.[board] || []).some(
              (e, i) =>
                e.coverUrl !== curPhone.spotifyCharts?.[board]?.[i]?.coverUrl,
            ),
          ));

      if (didAvatarChange || didChartCoverChange) {
        // Persist fetched/uploaded artist portrait & single cover URLs immediately to localStorage + IndexedDB
        flushPersistNow(
          nextSnapshot,
          didAvatarChange ? 'showbiz_avatar_sync' : 'showbiz_cover_sync',
        );
        return;
      }

      const isCriticalShowbizMutation =
        curPhone.economy?.contracts !== rawNextPhone.economy?.contracts ||
        curPhone.economy?.ventures !== rawNextPhone.economy?.ventures ||
        curPhone.economy?.eventInvitations !== rawNextPhone.economy?.eventInvitations ||
        curPhone.economy?.personalBalanceUsd !== rawNextPhone.economy?.personalBalanceUsd ||
        curPhone.economy?.companyBalanceUsd !== rawNextPhone.economy?.companyBalanceUsd ||
        curPhone.economy?.billboard !== rawNextPhone.economy?.billboard ||
        curPhone.economy?.billboardDaily !== rawNextPhone.economy?.billboardDaily ||
        curPhone.economy?.lastDailyBillboardCycleKey !== rawNextPhone.economy?.lastDailyBillboardCycleKey ||
        curPhone.economy?.melon !== rawNextPhone.economy?.melon ||
        curPhone.economy?.albums !== rawNextPhone.economy?.albums ||
        curPhone.economy?.studioWavFiles !== rawNextPhone.economy?.studioWavFiles ||
        curPhone.economy?.equipmentCatalog !== rawNextPhone.economy?.equipmentCatalog ||
        curPhone.economy?.realEstate !== rawNextPhone.economy?.realEstate ||
        curPhone.musicReleases !== rawNextPhone.musicReleases ||
        curPhone.distributionHistory !== rawNextPhone.distributionHistory ||
        curPhone.trendingVideos !== rawNextPhone.trendingVideos ||
        curPhone.youtubeMcCommentsByVideoKey !== rawNextPhone.youtubeMcCommentsByVideoKey ||
        curPhone.youtubeMcCommentHistory !== rawNextPhone.youtubeMcCommentHistory ||
        curPhone.recentPhoneToStoryEvents !== rawNextPhone.recentPhoneToStoryEvents ||
        curPhone.storyChartAchievements !== rawNextPhone.storyChartAchievements ||
        curPhone.posts !== rawNextPhone.posts ||
        curPhone.threadsPosts !== rawNextPhone.threadsPosts ||
        curPhone.lastThreadsScannedDayKey !== rawNextPhone.lastThreadsScannedDayKey ||
        curPhone.threadsScanNonce !== rawNextPhone.threadsScanNonce ||
        curPhone.youtubeReactionVideos !== rawNextPhone.youtubeReactionVideos ||
        curPhone.lastYoutubeReactionsDayKey !== rawNextPhone.lastYoutubeReactionsDayKey ||
        curPhone.dailyRevenueReports !== rawNextPhone.dailyRevenueReports ||
        curPhone.lastDailyRevenueDayKey !== rawNextPhone.lastDailyRevenueDayKey ||
        curPhone.dailyUpdateLogs !== rawNextPhone.dailyUpdateLogs ||
        curPhone.xPosts !== rawNextPhone.xPosts ||
        curPhone.xLastUpdatedDayKey !== rawNextPhone.xLastUpdatedDayKey ||
        curPhone.redditPosts !== rawNextPhone.redditPosts ||
        curPhone.redditLastUpdatedDayKey !== rawNextPhone.redditLastUpdatedDayKey ||
        curPhone.rapidLikeEvents !== rawNextPhone.rapidLikeEvents ||
        curPhone.followedNpcKeys !== rawNextPhone.followedNpcKeys ||
        curPhone.newsArticles !== rawNextPhone.newsArticles ||
        curPhone.dmThreads !== rawNextPhone.dmThreads ||
        curPhone.blockedShowbizNames !== rawNextPhone.blockedShowbizNames ||
        curPhone.assistantChatHistory !== rawNextPhone.assistantChatHistory ||
        curPhone.assistantUndoSnapshot !== rawNextPhone.assistantUndoSnapshot ||
        curPhone.lastMaintenanceRepairAt !== rawNextPhone.lastMaintenanceRepairAt ||
        curPhone.creatorStats !== rawNextPhone.creatorStats ||
        curPhone.manualStatsOverride !== rawNextPhone.manualStatsOverride ||
        curPhone.celebrityRelationships !== rawNextPhone.celebrityRelationships ||
        curPhone.lastCelebrityRelationshipDayKey !== rawNextPhone.lastCelebrityRelationshipDayKey ||
        curPhone.instagramTop100 !== rawNextPhone.instagramTop100 ||
        curPhone.beefs !== rawNextPhone.beefs ||
        curPhone.phoneNotifications !== rawNextPhone.phoneNotifications ||
        curPhone.contacts.length !== rawNextPhone.contacts.length;

      if (isCriticalShowbizMutation) {
        // Immediately flush contracts, studio .wav/gear, Distro releases, Billboard, MXH, News, DMs & Fix Assistant edits so mobile reload never drops them
        flushPersistNow(nextSnapshot, 'showbiz_phone_critical');
        return;
      }

      // Defer lightweight non-critical UI metadata writes off the tap frame (>= 2500ms + idle)
      scheduleDeferredPersist('showbiz_phone_update', IDB_PERSIST_DEBOUNCE_MS);
    },
    [flushPersistNow, scheduleDeferredPersist],
  );

  const handleApplyFixAssistantRootState = useCallback(
    (updater: (prev: ArkState) => ArkState, reason = 'fix_assistant_direct') => {
      let didMutate = false;
      setState((prev) => {
        const rawNext = updater(prev);
        if (rawNext === prev) return prev;
        didMutate = true;
        const normalizedPhone = normalizeShowbizPhoneState(
          rawNext.showbizPhone ||
            prev.showbizPhone ||
            createDefaultShowbizPhoneState(),
        );
        const compKey = activeStoryCompanionIdRef.current || '';
        const turnsChanged = rawNext.turns !== prev.turns;
        const nextCompPhones = compKey
          ? { ...(rawNext.companionPhones || {}), [compKey]: normalizedPhone }
          : rawNext.companionPhones || {};
        const nextCompStories =
          compKey && turnsChanged
            ? { ...(rawNext.companionStories || {}), [compKey]: rawNext.turns }
            : rawNext.companionStories;
        const nextSlots = rawNext.activeSlotId
          ? (rawNext.slots || []).map((slot) =>
              slot.id === rawNext.activeSlotId
                ? {
                    ...slot,
                    ...(turnsChanged
                      ? {
                          turns: rawNext.turns,
                          savedAt: new Date().toISOString(),
                        }
                      : {}),
                    showbizPhone: normalizedPhone,
                    player: rawNext.player,
                    world: rawNext.world,
                    memory: rawNext.memory,
                  }
                : slot,
            )
          : rawNext.slots;
        const nextSnapshot: ArkState = {
          ...rawNext,
          currentPage: clampPageIndex(
            prev.currentPage,
            rawNext.turns?.length ?? prev.turns.length,
          ),
          showbizPhone: normalizedPhone,
          companionPhones: nextCompPhones,
          ...(nextCompStories ? { companionStories: nextCompStories } : {}),
          slots: nextSlots,
        };
        stateRef.current = nextSnapshot;
        return nextSnapshot;
      });
      window.setTimeout(() => {
        if (didMutate) {
          flushPersistNow(stateRef.current, reason);
        }
      }, 0);
    },
    [flushPersistNow],
  );

  const handleUpdateShowbizPhoneAiConfig = useCallback(
    (nextPhoneCfg: ShowbizPhoneApiConfig) => {
      const cleanCfg = sanitizeShowbizPhoneApiConfig(nextPhoneCfg);
      const curState = stateRef.current;
      const nextTaskModels = { ...(curState.config.taskModels || {}) };
      if (cleanCfg.model) {
        nextTaskModels.showbizPhone = cleanCfg.model;
      } else {
        delete nextTaskModels.showbizPhone;
      }
      const nextConfig: AppConfig = {
        ...curState.config,
        taskModels: nextTaskModels,
        showbizPhoneConfig: cleanCfg,
      };
      const nextSnapshot: ArkState = {
        ...curState,
        config: nextConfig,
      };
      stateRef.current = nextSnapshot;
      setState((prev) => {
        const prevTaskModels = { ...(prev.config.taskModels || {}) };
        if (cleanCfg.model) {
          prevTaskModels.showbizPhone = cleanCfg.model;
        } else {
          delete prevTaskModels.showbizPhone;
        }
        return {
          ...prev,
          config: {
            ...prev.config,
            taskModels: prevTaskModels,
            showbizPhoneConfig: cleanCfg,
          },
        };
      });
      flushPersistNow(nextSnapshot, 'showbiz_phone_ai_config');
    },
    [flushPersistNow],
  );

  const handleRequestResetClean = useCallback(() => {
    setConfirmDialog({
      open: true,
      title: 'Reset sạch toàn bộ dữ liệu?',
      message:
        'Thao tác này sẽ xóa toàn bộ dữ liệu save, slot, checkpoint, truyện đồng nhân và cấu hình lưu trên trình duyệt để đưa về trạng thái trắng mặc định.',
      confirmLabel: 'Xóa sạch dữ liệu',
      cancelLabel: 'Hủy',
      confirmTone: 'danger',
      onConfirm: () => {
        setConfirmDialog((d) => ({ ...d, open: false }));
        userMutatedBeforeRestoreRef.current = true;
        handleStopGeneration(true);
        handleCancelStoryImage();
        handleCancelBgPortraits();
        cancelScheduledPersist();
        persistDirtyRef.current = false;
        turnPreClockRef.current.clear();
        try {
          localStorage.removeItem(STORAGE_KEY);
        } catch {
          // ignore
        }
        void clearUserSamplesVault();
        activeStoryCompanionIdRef.current = null;
        pendingImagesRef.current = [];
        setPendingImages([]);
        setImageCaption('');
        setProxyLogs(['Sẵn sàng kiểm tra proxy...']);
        const fresh = createInitialState();
        syncCardSessionStores(fresh.world, {});
        stateRef.current = fresh;
        lastPersistedFieldsRef.current = extractPersistWatchFields(fresh);
        setState(fresh);
        const resetMeta = markBackupDownloaded(0);
        setBackupMeta(resetMeta);
        setAutoSaveStatus({
          lastSavedAt: Date.now(),
          lastReason: 'reset_clean',
          backend: 'idb+ls',
          turnCount: 0,
          worldName: fresh.world?.name || '',
          tiered: false,
        });
        void clearAndWriteCleanAutoSave(fresh, 'reset_clean');
        showBanner('Đã reset sạch toàn bộ dữ liệu và xóa sạch Auto-Save về mặc định.');
      },
      onCancel: () => {
        setConfirmDialog((d) => ({ ...d, open: false }));
      },
    });
  }, [
    cancelScheduledPersist,
    handleCancelBgPortraits,
    handleCancelStoryImage,
    handleStopGeneration,
    showBanner,
    syncCardSessionStores,
  ]);

  // Companion handlers
  const handleUpdateActiveCompanion = useCallback(
    (
      updater: (cur: CompanionProfile) => CompanionProfile,
      syncPlayerWorld = false,
    ) => {
      setState((prev) => {
        const current = getActiveCompanionFromState(prev);
        const updated = updater(current);
        const exists = prev.companions.some((c) => c.id === current.id);
        const nextCompanions = exists
          ? prev.companions.map((c) => (c.id === current.id ? updated : c))
          : [updated, ...prev.companions];

        const prevNpcById = new Map(
          (current.npcs || []).map((n) => [n.id, n]),
        );
        const changedNpcIds = new Set<string>();
        for (const n of updated.npcs || []) {
          if (!n.id) continue;
          const prevNpc = prevNpcById.get(n.id);
          if (
            !prevNpc ||
            (prevNpc.name || '') !== (n.name || '') ||
            (prevNpc.role || '') !== (n.role || '') ||
            (prevNpc.age || '') !== (n.age || '') ||
            (prevNpc.birthday || '') !== (n.birthday || '') ||
            (prevNpc.fashionStyle || '') !== (n.fashionStyle || '') ||
            (prevNpc.appearance || '') !== (n.appearance || '') ||
            (prevNpc.personality || '') !== (n.personality || '') ||
            (prevNpc.relationships || '') !== (n.relationships || '') ||
            (prevNpc.signature || '') !== (n.signature || '')
          ) {
            changedNpcIds.add(n.id);
          }
        }

        const syncedPortraits = syncPortraitBankWithCompanion(
          prev.portraitBank || createDefaultPortraitBank(),
          updated,
          updated.mc?.name || prev.player.name,
          prev.memory?.storyClock,
          changedNpcIds.size > 0 ? changedNpcIds : undefined,
        );

        const nextWorldForSync: WorldInfo = {
          ...prev.world,
          name: updated.name || prev.world.name,
          genreLabel: updated.role || prev.world.genreLabel,
          setting: updated.worldSetting || prev.world.setting,
          rules: updated.worldRules || prev.world.rules,
        };
        const nextPlayerForSync: PlayerInfo = {
          ...prev.player,
          name: updated.mc?.name || prev.player.name,
          pronoun: updated.mc?.pronoun || prev.player.pronoun,
          role: updated.mc?.originRole || prev.player.role,
        };
        const suggestedCompNote = buildSuggestedEntitiesNote({
          world: nextWorldForSync,
          player: nextPlayerForSync,
          companion: updated,
          portraits: syncedPortraits.portraits,
          memory: prev.memory,
        });
        const existingCompCtx = (prev.companionContexts || {})[updated.id];
        const shouldRefreshActiveContext =
          syncPlayerWorld &&
          Boolean(suggestedCompNote) &&
          (isGenericEntitiesNote(prev.context.entitiesNote) ||
            detectEntitiesNoteMismatch(
              prev.context.entitiesNote,
              suggestedCompNote,
              {
                world: nextWorldForSync,
                player: nextPlayerForSync,
                companion: updated,
                portraits: syncedPortraits.portraits,
              },
            ).isMismatched);
        const nextCompContext: ContextConfig =
          shouldRefreshActiveContext ||
          !existingCompCtx ||
          isGenericEntitiesNote(existingCompCtx.entitiesNote)
            ? {
                ...(existingCompCtx || prev.context),
                entitiesNote:
                  suggestedCompNote ||
                  existingCompCtx?.entitiesNote ||
                  prev.context.entitiesNote,
              }
            : existingCompCtx;

        return {
          ...prev,
          companions: nextCompanions,
          activeCompanionId: updated.id,
          portraitBank: syncedPortraits,
          companionPortraits: {
            ...(prev.companionPortraits || {}),
            [updated.id]: syncedPortraits,
          },
          companionContexts: {
            ...(prev.companionContexts || {}),
            [updated.id]: nextCompContext,
          },
          ...(syncPlayerWorld
            ? {
                player: nextPlayerForSync,
                world: nextWorldForSync,
                ...(shouldRefreshActiveContext
                  ? { context: nextCompContext }
                  : {}),
              }
            : {}),
        };
      });
    },
    [],
  );

  const handleCreateNewFanficProfile = useCallback(() => {
    const idx = (stateRef.current.companions?.length || 0) + 1;
    const next: CompanionProfile = {
      id: `comp_${Date.now()}`,
      name: `Thế giới đồng nhân ${idx}`,
      role: 'Đồng nhân / AU',
      sourceQuery: '',
      sourceContent: '',
      mc: {
        sourceMode: 'custom',
        name: stateRef.current.player.name || '',
        pronoun: stateRef.current.player.pronoun || '',
        roleType: 'transmigrator',
        canonMcName: '',
        originRole: '',
        canonMcRelation: '',
        gender: 'Nam',
        age: '20',
        personality: '',
        appearance: '',
      },
      worldSetting: '',
      worldRules: '',
      npcs: [],
      canonCandidates: [],
      note: '',
    };
    setState((prev) => {
      const prevCompKey = prev.activeCompanionId || '';
      const updatedMap = prevCompKey
        ? {
            ...(prev.companionPortraits || {}),
            [prevCompKey]: prev.portraitBank || createDefaultPortraitBank(),
          }
        : prev.companionPortraits || {};
      const nextBank = syncPortraitBankWithCompanion(
        createDefaultPortraitBank({
          autoGenerateOnAppear: prev.portraitBank?.autoGenerateOnAppear,
          maxAutoPerTurn: prev.portraitBank?.maxAutoPerTurn,
          includeMcAuto: prev.portraitBank?.includeMcAuto,
        }),
        next,
        next.mc?.name || prev.player.name,
      );
      return {
        ...prev,
        companions: [next, ...prev.companions],
        activeCompanionId: next.id,
        portraitBank: nextBank,
        companionPortraits: {
          ...updatedMap,
          [next.id]: nextBank,
        },
      };
    });
    showBanner(`Đã tạo hồ sơ Đồng nhân mới #${idx}`);
  }, [showBanner]);

  const handleDeleteFanficProfile = useCallback(
    (id: string) => {
      if (stateRef.current.companions.length <= 1) {
        showBanner('Cần giữ ít nhất 1 hồ sơ đồng nhân.', 'err');
        return;
      }
      setState((prev) => {
        const remaining = prev.companions.filter((c) => c.id !== id);
        const nextActiveId =
          prev.activeCompanionId === id
            ? remaining[0].id
            : prev.activeCompanionId;
        const nextCompPortraits = { ...(prev.companionPortraits || {}) };
        delete nextCompPortraits[id];
        const nextCompContexts = { ...(prev.companionContexts || {}) };
        delete nextCompContexts[id];
        const nextComp =
          remaining.find((c) => c.id === nextActiveId) || remaining[0];
        const nextBank =
          prev.activeCompanionId === id
            ? syncPortraitBankWithCompanion(
                nextCompPortraits[nextActiveId]
                  ? normalizePortraitBank(nextCompPortraits[nextActiveId])
                  : createDefaultPortraitBank({
                      autoGenerateOnAppear:
                        prev.portraitBank?.autoGenerateOnAppear,
                      maxAutoPerTurn: prev.portraitBank?.maxAutoPerTurn,
                      includeMcAuto: prev.portraitBank?.includeMcAuto,
                    }),
                nextComp,
                nextComp?.mc?.name || prev.player.name,
              )
            : prev.portraitBank;
        const nextContextForDelete =
          prev.activeStoryCompanionId === id
            ? resolveContextForTransition({
                currentContext: prev.context,
                incomingContext: nextCompContexts[nextActiveId] || null,
                world: {
                  name: nextComp?.name || prev.world.name,
                  genreLabel: nextComp?.role,
                  setting: nextComp?.worldSetting,
                  rules: nextComp?.worldRules,
                },
                player: {
                  name: nextComp?.mc?.name || prev.player.name,
                  pronoun: nextComp?.mc?.pronoun || prev.player.pronoun,
                  role: nextComp?.mc?.originRole,
                },
                companion: nextComp,
                portraits: nextBank.portraits,
              }).context
            : prev.context;
        return {
          ...prev,
          companions: remaining,
          activeCompanionId: nextActiveId,
          portraitBank: nextBank,
          companionPortraits: nextCompPortraits,
          companionContexts: nextCompContexts,
          context: nextContextForDelete,
        };
      });
    },
    [showBanner],
  );

  const handleImportFanficProfile = useCallback(
    (profile: CompanionProfile) => {
      setState((prev) => {
        const prevCompKey = prev.activeCompanionId || '';
        const updatedMap = prevCompKey
          ? {
              ...(prev.companionPortraits || {}),
              [prevCompKey]: prev.portraitBank || createDefaultPortraitBank(),
            }
          : prev.companionPortraits || {};
        const nextBank = syncPortraitBankWithCompanion(
          createDefaultPortraitBank({
            autoGenerateOnAppear: prev.portraitBank?.autoGenerateOnAppear,
            maxAutoPerTurn: prev.portraitBank?.maxAutoPerTurn,
            includeMcAuto: prev.portraitBank?.includeMcAuto,
          }),
          profile,
          profile.mc?.name || prev.player.name,
        );
        const importedCompContext = resolveContextForTransition({
          currentContext: prev.context,
          incomingContext: null,
          world: {
            name: profile.name,
            genreLabel: profile.role,
            setting: profile.worldSetting,
            rules: profile.worldRules,
          },
          player: {
            name: profile.mc?.name || '',
            pronoun: profile.mc?.pronoun || '',
            role: profile.mc?.originRole,
          },
          companion: profile,
          portraits: nextBank.portraits,
        }).context;
        return {
          ...prev,
          companions: [profile, ...prev.companions],
          activeCompanionId: profile.id,
          portraitBank: nextBank,
          companionPortraits: {
            ...updatedMap,
            [profile.id]: nextBank,
          },
          companionContexts: {
            ...(prev.companionContexts || {}),
            [profile.id]: importedCompContext,
          },
        };
      });
      showBanner(`Đã nạp hồ sơ Đồng nhân: ${profile.name}`);
    },
    [showBanner],
  );

  const handleSaveAnimeJourneyPack = useCallback((pack: AnimeJourneyPack) => {
    setState((prev) => ({
      ...prev,
      animeJourneyHistory: upsertAnimeJourneyHistory(
        prev.animeJourneyHistory,
        pack,
      ),
    }));
  }, []);

  const handleDeleteAnimeJourneyPack = useCallback((packId: string) => {
    setState((prev) => ({
      ...prev,
      animeJourneyHistory: (prev.animeJourneyHistory || []).filter(
        (item) => item.id !== packId,
      ),
    }));
  }, []);

  const handleEnterCompanionWorld = useCallback(() => {
    const curState = stateRef.current;
    const cur = getActiveCompanionFromState(curState);
    const compKey = cur.id || 'default';
    activeStoryCompanionIdRef.current = compKey;
    turnPreClockRef.current.clear();

    setState((prev) => {
      const checkpoint =
        prev.turns.length > 0
          ? {
              savedAt: new Date().toISOString(),
              turns: deepCloneSafe(prev.turns),
              player: { ...prev.player },
              world: { ...prev.world },
              memory: deepCloneSafe(prev.memory || createDefaultMemoryConfig()),
              portraitBank: deepCloneSafe(
                prev.portraitBank || createDefaultPortraitBank(),
              ),
              context: { ...prev.context },
              activeCompanionId: prev.activeCompanionId,
              tawaPreset: deepCloneSafe(prev.tawaPreset),
            }
          : prev.checkpoint;

      const existingStories = prev.companionStories || {};
      const existingMemories = prev.companionMemories || {};
      const existingPortraits = prev.companionPortraits || {};
      const existingContexts = { ...(prev.companionContexts || {}) };
      if (prev.activeStoryCompanionId) {
        existingContexts[prev.activeStoryCompanionId] = { ...prev.context };
      }
      let storyTurns = existingStories[compKey];

      if (!Array.isArray(storyTurns)) {
        const mcName =
          cur.mc?.name || prev.player.name || 'Nhân vật chính';
        const mcPronoun =
          cur.mc?.pronoun || prev.player.pronoun || 'ta';
        const worldLabel = cur.name || 'Thế giới đồng nhân';
        const settingSummary = cur.worldSetting
          ? cur.worldSetting.trim().slice(0, 220)
          : 'Khung cảnh mở đầu của bản đồng nhân đang bắt đầu.';

        storyTurns = [
          {
            id: `dn_page_${compKey}_${Date.now()}`,
            user: `Bắt đầu hành trình tại ${worldLabel} với nhân vật chính ${mcName} (xưng hô: ${mcPronoun}).`,
            assistant:
              `Trang truyện riêng cho "${worldLabel}" đã được khởi tạo.\n\n` +
              `Nhân vật chính: ${mcName} (${mcPronoun}).\n` +
              `Bối cảnh: ${settingSummary}\n\n` +
              'Bạn có thể nhập lượt gọi đầu tiên ở ô bên dưới để bắt đầu diễn biến mới.',
          },
        ];
      }

      const clonedTurns = ensureUniqueTurnIds(deepCloneSafe(storyTurns));
      const baseCompMemory = existingMemories[compKey]
        ? normalizeMemoryConfig(existingMemories[compKey])
        : createDefaultMemoryConfig({
            enabled: prev.memory?.enabled,
            autoMemory: prev.memory?.autoMemory,
            autoStateTracker: prev.memory?.autoStateTracker,
            autoRollingSummary: prev.memory?.autoRollingSummary,
          });
      let compMemory = baseCompMemory;
      if (!compMemory.cultivation) {
        const compCultKind = detectCultivationSystemKind({
          worldName: cur.name,
          genreLabel: cur.role,
          setting: cur.worldSetting,
          rules: cur.worldRules,
          mcRole: cur.mc?.originRole,
          mcDesc: cur.mc?.appearance,
        });
        if (compCultKind) {
          compMemory = {
            ...compMemory,
            cultivation: createStarterCultivationProfile(compCultKind, {
              mcRole: cur.mc?.originRole,
              mcDesc: cur.mc?.appearance,
              worldName: cur.name,
            }),
          };
        }
      }
      const baseCompPortraits = existingPortraits[compKey]
        ? normalizePortraitBank(existingPortraits[compKey])
        : createDefaultPortraitBank({
            autoGenerateOnAppear: prev.portraitBank?.autoGenerateOnAppear,
            maxAutoPerTurn: prev.portraitBank?.maxAutoPerTurn,
            includeMcAuto: prev.portraitBank?.includeMcAuto,
          });
      const compPortraits = syncPortraitBankWithCompanion(
        baseCompPortraits,
        cur,
        cur.mc?.name || prev.player.name,
      );
      const nextCompPlayer: PlayerInfo = {
        name: cur.mc?.name || prev.player.name,
        pronoun: cur.mc?.pronoun || prev.player.pronoun,
        role: cur.mc?.originRole || undefined,
      };
      const nextCompWorld: WorldInfo = {
        name: cur.name || prev.world.name,
        genreLabel: cur.role || undefined,
        setting: cur.worldSetting || undefined,
        rules: cur.worldRules || undefined,
      };
      const nextCompContext = resolveContextForTransition({
        currentContext: prev.context,
        incomingContext: existingContexts[compKey] || null,
        world: nextCompWorld,
        player: nextCompPlayer,
        companion: cur,
        portraits: compPortraits.portraits,
        memory: compMemory,
        turns: clonedTurns,
      }).context;

      const existingPhones = { ...(prev.companionPhones || {}) };
      if (prev.activeStoryCompanionId) {
        existingPhones[prev.activeStoryCompanionId] = normalizeShowbizPhoneState(
          prev.showbizPhone,
        );
      }
      const compPhone = existingPhones[compKey]
        ? normalizeShowbizPhoneState(existingPhones[compKey])
        : createDefaultShowbizPhoneState();

      const compStyleSync = applyAutoGenreProseStyleToPreset(prev.tawaPreset, {
        genre: nextCompWorld.genre,
        genreLabel: nextCompWorld.genreLabel,
        worldName: nextCompWorld.name,
        setting: nextCompWorld.setting,
        rules: nextCompWorld.rules,
        playerRole: nextCompPlayer.role,
        playerDesc: nextCompPlayer.description,
        cultivationKind: compMemory.cultivation?.systemKind,
        showbizPhone: compPhone,
        companion: cur,
        turns: clonedTurns,
      });

      return {
        ...prev,
        checkpoint,
        player: nextCompPlayer,
        world: nextCompWorld,
        context: nextCompContext,
        tawaPreset: compStyleSync.preset,
        activeStoryCompanionId: compKey,
        activeSlotId: null,
        companionStories: {
          ...existingStories,
          [compKey]: clonedTurns,
        },
        companionMemories: {
          ...existingMemories,
          [compKey]: compMemory,
        },
        companionPortraits: {
          ...existingPortraits,
          [compKey]: compPortraits,
        },
        companionContexts: {
          ...existingContexts,
          [compKey]: nextCompContext,
        },
        companionPhones: {
          ...existingPhones,
          [compKey]: compPhone,
        },
        memory: compMemory,
        portraitBank: compPortraits,
        showbizPhone: compPhone,
        turns: clonedTurns,
        currentPage: Math.max(0, clonedTurns.length - 1),
        activeView: 'chat',
      };
    });

    showBanner(
      `Đã mở trang truyện riêng cho Đồng nhân: ${
        cur.name || 'Đồng nhân'
      } & tự đồng bộ Ghi chú ngữ cảnh.`,
    );
  }, [showBanner]);

  const isLobby = state.activeView === 'lobby';
  const isSystemConfigView = SYSTEM_CONFIG_VIEWS.includes(state.activeView);
  const isChatView = state.activeView === 'chat';
  const isDataView = state.activeView === 'data';
  const canReturnToStory =
    !isChatView &&
    !isLobby &&
    (hasOpenedStory ||
      state.turns.length > 0 ||
      Boolean(state.activeStoryCompanionId));
  const currentStoryPageDisplay =
    state.turns.length > 0
      ? Math.min(Math.max(0, state.currentPage), state.turns.length - 1) + 1
      : 0;
  const effectiveBottomNavItems = canReturnToStory
    ? SYSTEM_BOTTOM_NAV_WITH_STORY_ITEMS
    : SYSTEM_BOTTOM_NAV_ITEMS;
  const isBottomNavHidden = !isSystemConfigView || state.hideBottomNav;
  const showFloatingRestoreNav = isSystemConfigView && state.hideBottomNav;

  // Keep appState reference passed to ChatView stable across top-bar UI toggles
  // (Gọn nhịp / showPostMeta / showRawTags / hideBottomNav / streamEnabled) so
  // React skips recomputing story/MVU memos and never re-renders ChatMessage.
  const chatAppState = useMemo<ArkState>(
    () => state,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      state.player,
      state.world,
      state.config,
      state.tawaPreset,
      state.context,
      state.turns,
      state.currentPage,
      state.slots,
      state.checkpoint,
      state.storyImage,
      state.memory,
      state.portraitBank,
      state.showbizPhone,
      state.companions,
      state.companionStories,
      state.companionMemories,
      state.companionPortraits,
      state.companionContexts,
      state.companionPhones,
      state.animeJourneyHistory,
      state.activeCompanionId,
      state.activeStoryCompanionId,
      state.activeSlotId,
      state.activeView,
    ],
  );

  const handleOpenWallpaperModal = useCallback(() => {
    setWallpaperModalOpen(true);
  }, []);

  // Stable memoized callbacks so React.memo on ChatView & ConfigView prevents heavy re-renders on mobile
  const handleChatPageChange = useCallback(
    (
      pageOrUpdater:
        | number
        | ((prevPage: number, totalTurns: number) => number),
    ) => {
      userNavigatedPageRef.current = true;
      userMutatedBeforeRestoreRef.current = true;
      persistDirtyRef.current = true;
      setState((prev) => {
        const total = prev.turns.length;
        if (total <= 0) return prev;
        const currentClamped = clampPageIndex(prev.currentPage, total);
        const requested =
          typeof pageOrUpdater === 'function'
            ? pageOrUpdater(currentClamped, total)
            : pageOrUpdater;
        const safeClamped = clampPageIndex(requested, total);
        if (safeClamped === prev.currentPage) return prev;
        return {
          ...prev,
          currentPage: safeClamped,
        };
      });
    },
    [],
  );

  const handleToggleStream = useCallback(() => {
    setState((prev) => ({
      ...prev,
      streamEnabled: !prev.streamEnabled,
    }));
  }, []);

  const handleToggleLongProse = useCallback(() => {
    const nextEnabled = !Boolean(stateRef.current.longProseEnabled);
    writeStoredLongProseEnabled(nextEnabled);
    setState((prev) => ({
      ...prev,
      longProseEnabled: nextEnabled,
    }));
    showBanner(
      nextEnabled
        ? 'Đã bật chế độ Trường thiên (3.000–4.000 chữ) — triển khai sâu tâm lý, bối cảnh, chiêu thức & Lorebook.'
        : 'Đã chuyển về Mặc định / Gọn nhịp (~1.800–2.100 chữ) — tiết tấu nhanh, gọn ý & tiết kiệm quota.',
    );
  }, [showBanner]);

  const handleStopChatGeneration = useCallback(() => {
    handleStopGeneration(false);
  }, [handleStopGeneration]);

  const handleToggleRawTags = useCallback(() => {
    setState((prev) => ({
      ...prev,
      showRawTags: !prev.showRawTags,
    }));
  }, []);

  const handleTogglePostMeta = useCallback(() => {
    setState((prev) => ({
      ...prev,
      showPostMeta: !prev.showPostMeta,
    }));
  }, []);

  const handleToggleBottomNav = useCallback(() => {
    setState((prev) => ({
      ...prev,
      hideBottomNav: !prev.hideBottomNav,
    }));
  }, []);

  const handleToggleLyricMode = useCallback(() => {
    const currentMod = stateRef.current.tawaPreset.modules.find(
      (m) =>
        m.id === LYRIC_PERFORMANCE_MODULE_ID ||
        /<lyric_4bar_performance>/i.test(m.content || ''),
    );
    const willEnable = !(currentMod?.enabled ?? false);
    setState((prev) => {
      const exists = prev.tawaPreset.modules.some(
        (m) =>
          m.id === LYRIC_PERFORMANCE_MODULE_ID ||
          /<lyric_4bar_performance>/i.test(m.content || ''),
      );
      let nextModules = prev.tawaPreset.modules;
      if (exists) {
        nextModules = prev.tawaPreset.modules.map((m) =>
          m.id === LYRIC_PERFORMANCE_MODULE_ID ||
          /<lyric_4bar_performance>/i.test(m.content || '')
            ? { ...m, enabled: willEnable }
            : m,
        );
      } else {
        nextModules = [...prev.tawaPreset.modules];
        const insertIdx = nextModules.findIndex(
          (m) =>
            m.content.trim() === 'Chat History' ||
            m.content.trim() === '</chathistory>',
        );
        const inserted = {
          ...LYRIC_PERFORMANCE_MODULE,
          enabled: willEnable,
        };
        if (insertIdx >= 0) {
          nextModules.splice(insertIdx, 0, inserted);
        } else {
          nextModules.push(inserted);
        }
      }
      return {
        ...prev,
        tawaPreset: {
          ...prev.tawaPreset,
          modules: nextModules,
        },
      };
    });
    showBanner(
      willEnable
        ? 'Đã bật mô-đun Lyric 4-Bar (giữ nguyên văn ca từ, NPC diễn theo từng nhịp 4 bar).'
        : 'Đã tắt mô-đun Lyric 4-Bar.',
    );
  }, [showBanner]);

  const handleChatAutoFillAppearances = useCallback(() => {
    void enrichPortraitsAppearances({
      forceManual: false,
      silent: false,
    });
  }, [enrichPortraitsAppearances]);

  const handleChatRefreshPortraitAppearance = useCallback(
    (portraitId: string, force?: boolean) => {
      void enrichPortraitsAppearances({
        portraitIds: [portraitId],
        forceManual: Boolean(force),
        silent: !force,
      });
    },
    [enrichPortraitsAppearances],
  );

  const handleChatGeneratePortrait = useCallback(
    (portraitId: string) => {
      void handleGenerateSinglePortrait(portraitId);
    },
    [handleGenerateSinglePortrait],
  );

  const handleChatAnalyzePortraitIdentity = useCallback(
    (
      portraitId: string,
      opts?: {
        overwrite?: boolean;
        imageDataOverride?: string;
        isRealPhoto?: boolean;
      },
    ) => {
      void handleAnalyzePortraitIdentity(portraitId, opts);
    },
    [handleAnalyzePortraitIdentity],
  );

  const handleChatVerifyPortraitAgainstReference = useCallback(
    (portraitId: string) => {
      void handleVerifyPortraitAgainstReference(portraitId);
    },
    [handleVerifyPortraitAgainstReference],
  );

  const handleChatVerifyStoryBeatImage = useCallback(
    (turnIdx: number, position: StoryImagePosition) => {
      void handleVerifyStoryBeatImage(turnIdx, position);
    },
    [handleVerifyStoryBeatImage],
  );

  const handleChatScanCurrentPagePortraits = useCallback(
    (turnIdx: number) => {
      void handleRunBackgroundAutoPortraits(turnIdx, {
        manual: true,
      });
    },
    [handleRunBackgroundAutoPortraits],
  );

  const handleDismissBgPortraitStatus = useCallback(() => {
    setBgPortraitStatus(null);
  }, []);

  const handleChatExtractMemories = useCallback(
    (turnIdx: number) => {
      void handleRunMemorySync(turnIdx, 'memory');
    },
    [handleRunMemorySync],
  );

  const handleChatExtractStates = useCallback(
    (turnIdx: number) => {
      void handleRunMemorySync(turnIdx, 'state');
    },
    [handleRunMemorySync],
  );

  const handleChatRunRollingSummary = useCallback(
    (forceAllOlder?: boolean) => {
      void handleRunRollingSummary(Boolean(forceAllOlder));
    },
    [handleRunRollingSummary],
  );

  const handleChatGenerateStoryImage = useCallback(
    (turnIdx: number, position?: StoryImagePosition) => {
      void handleGenerateStoryImage(turnIdx, undefined, position);
    },
    [handleGenerateStoryImage],
  );

  const handleChatUpdateTurn = useCallback(
    (
      idx: number,
      patch: Partial<Turn>,
      options?: { truncateAfter?: boolean },
    ) => {
      const shouldTruncateDownstream =
        Boolean(options?.truncateAfter) ||
        Object.prototype.hasOwnProperty.call(patch, 'user') ||
        Object.prototype.hasOwnProperty.call(patch, 'assistant');

      if (!shouldTruncateDownstream) {
        updateTurnsWithCompanionSync((turns) =>
          turns.map((t, i) =>
            i === idx
              ? {
                  ...t,
                  ...patch,
                }
              : t,
          ),
        );
        scheduleDeferredPersist('edit_turn', IDB_PERSIST_DEBOUNCE_MS);
        return;
      }

      const cur = stateRef.current;
      if (idx < 0 || idx >= cur.turns.length) return;
      const targetTurn = cur.turns[idx];
      const targetTurnId = targetTurn?.id || '';

      // Stop any in-flight generation / image / portrait scan so no stale response writes into the truncated branch
      if (streamTargetRef.current || abortControllerRef.current) {
        const affectsStream =
          streamTargetRef.current?.turnId === targetTurnId ||
          (typeof streamTargetRef.current?.turnIndex === 'number' &&
            streamTargetRef.current.turnIndex >= idx);
        if (affectsStream) {
          handleStopGeneration(false);
        }
      }
      if (imageAbortControllerRef.current) {
        handleCancelStoryImage();
      }
      if (bgPortraitAbortRef.current) {
        handleCancelBgPortraits();
      }

      const latestBase = stateRef.current;
      const latestTurnsNow = turnsRef.current || latestBase.turns;
      const latest: ArkState = { ...latestBase, turns: latestTurnsNow };
      const exactIdx = targetTurnId
        ? latest.turns.findIndex((t) => t.id === targetTurnId)
        : idx;
      if (exactIdx === -1 || exactIdx >= latest.turns.length) return;

      const exactCutIndex = exactIdx + 1;
      const preCutClock =
        exactCutIndex < latest.turns.length
          ? turnPreClockRef.current.get(exactCutIndex) || null
          : null;
      if (exactCutIndex < latest.turns.length) {
        truncatePreClockMapFromIndex(turnPreClockRef.current, exactCutIndex);
      }

      const { nextState, removedCount, nextPage } =
        updateTurnAndTruncateAfterInState(
          latest,
          exactIdx,
          patch,
          activeStoryCompanionIdRef.current,
          preCutClock,
        );

      userNavigatedPageRef.current = true;
      userMutatedBeforeRestoreRef.current = true;
      const truncSessionKey = getMemorySessionKey(nextState);
      handleStopMemoryBackfill();
      bumpMemorySessionEpoch(getMemorySessionKey(latest));
      bumpMemorySessionEpoch(truncSessionKey);
      if (removedCount > 0) {
        rollbackMemoryExtrasCacheToPage(
          truncSessionKey,
          nextState.turns.length,
        );
        void deleteLongTermMemoriesFromPage(
          truncSessionKey,
          nextState.turns.length + 1,
        );
      }
      stateRef.current = nextState;
      turnsRef.current = nextState.turns;
      setState(nextState);
      flushPersistNow(
        nextState,
        removedCount > 0 ? 'edit_turn_truncate' : 'edit_turn',
      );

      if (removedCount > 0) {
        showBanner(
          `Đã lưu chỉnh sửa Trang ${nextPage + 1} và xóa ${removedCount} trang phía sau để nối tiếp từ mốc này.`,
        );
      } else {
        showBanner(`Đã lưu chỉnh sửa Trang ${nextPage + 1}.`);
      }
    },
    [
      flushPersistNow,
      handleCancelBgPortraits,
      handleCancelStoryImage,
      handleStopGeneration,
      scheduleDeferredPersist,
      showBanner,
      updateTurnsWithCompanionSync,
    ],
  );

  const handleChatPickImage = useCallback(() => {
    if (pendingImages.length >= MAX_PENDING_CHAT_IMAGES) {
      showBanner(
        `Đã đạt tối đa ${MAX_PENDING_CHAT_IMAGES} ảnh mỗi lượt. Hãy xóa bớt ảnh trước khi chọn thêm.`,
        'err',
      );
      return;
    }
    if (chatImageInputRef.current) {
      chatImageInputRef.current.value = '';
      chatImageInputRef.current.click();
    }
  }, [pendingImages.length, showBanner]);

  const handleChatSelectPendingImage = useCallback(
    (img: PendingImage, suggestedCaption?: string) => {
      appendPendingImages([img], {
        suggestedCaption,
        notifyOnAdd: true,
      });
    },
    [appendPendingImages],
  );

  const handleQuickBackupAction = useCallback(() => {
    void handleDownloadFullBackup();
  }, [handleDownloadFullBackup]);

  const handleSaveConfigFromView = useCallback(
    ({ config, prefill }: { config: AppConfig; prefill: string }) => {
      setState((prev) => ({
        ...prev,
        config,
        tawaPreset: { ...prev.tawaPreset, prefill },
      }));
      showBanner(
        'Đã lưu Cấu hình hệ thống (Proxy API, Prefill, Safety Settings và Seedream 5 Pro).',
      );
    },
    [showBanner],
  );

  const handleTogglePrefillFromView = useCallback(
    (currentPrefill: string) => {
      const nextEnabled = !stateRef.current.tawaPreset.prefillEnabled;
      setState((prev) => ({
        ...prev,
        tawaPreset: {
          ...prev.tawaPreset,
          prefillEnabled: nextEnabled,
          prefill: currentPrefill,
        },
      }));
      showBanner(
        nextEnabled
          ? 'Đã BẬT gửi Prefill khi gọi AI.'
          : 'Đã TẮT gửi Prefill khi gọi AI.',
      );
    },
    [showBanner],
  );

  const handleResetSafetyFromView = useCallback(() => {
    setState((prev) => ({
      ...prev,
      config: {
        ...prev.config,
        safetySettings: DEFAULT_SAFETY.map((s) => ({ ...s })),
      },
    }));
    showBanner('Đã khôi phục Safety Settings về BLOCK_NONE.');
  }, [showBanner]);

  const handleAttachSeedreamToChat = useCallback(
    (imgUrl: string, caption: string) => {
      appendPendingImages(
        [
          {
            dataUrl: imgUrl,
            name: `seedream_${Date.now()}.png`,
          },
        ],
        {
          suggestedCaption: caption,
          notifyOnAdd: false,
        },
      );
      if (pendingImages.length < MAX_PENDING_CHAT_IMAGES) {
        showBanner(
          'Đã gắn ảnh Seedream vào hàng chờ. Quay về Sảnh và bấm "Tiếp tục" để gửi kèm trong lượt truyện.',
        );
      }
    },
    [appendPendingImages, pendingImages.length, showBanner],
  );

  const hideGlobalWallpaperInStory = isChatView && useStoryOriginalBg;

  const lobbyOverlayRatio = activeWallpaper.overlayOpacity / 100;

  const handleGlobalWallpaperImageError = useCallback(() => {
    if (globalBgUrlToRender !== BUILT_IN_DEFAULT_WALLPAPER_SVG) {
      setBgImageFailed(true);
    }
  }, [globalBgUrlToRender]);

  return (
    <div
      className={`relative isolate min-h-dvh text-[#ecf2f9] ${
        isChatView ? 'ark-chat-scroll-root ' : ''
      }${
        hideGlobalWallpaperInStory
          ? 'bg-slate-950 md:bg-[#0f172a]'
          : 'bg-transparent'
      }`}
    >
      {/* Global Synchronized Wallpaper Background Layer (z-0 inside isolated root so body background never covers it) */}
      {!hideGlobalWallpaperInStory && (
        <GlobalWallpaperLayer
          imageUrl={globalBgUrlToRender}
          isLobby={isLobby}
          overlayRatio={lobbyOverlayRatio}
          onImageError={handleGlobalWallpaperImageError}
        />
      )}

      {/* Hidden File Inputs */}
      <input
        ref={saveFileInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={handleSaveFileChange}
      />
      <input
        ref={chatImageInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleChatImageFileChange}
      />
      <input
        ref={characterCardInputRef}
        type="file"
        accept=".png,.json,image/png,application/json"
        className="hidden"
        onChange={handleCharacterCardFileChange}
      />

      {isLobby ? (
        <div className="relative z-10">
          {banner && (
            <div className="pointer-events-none fixed inset-x-0 top-14 z-50 mx-auto max-w-2xl px-4 sm:px-6">
              <div
                className={`pointer-events-auto flex items-center justify-between gap-2.5 rounded-2xl px-4 py-2.5 text-xs shadow-xl ring-1 ring-inset ${
                  banner.type === 'err'
                    ? 'bg-[#2a121b]/95 text-rose-100 ring-rose-400/35'
                    : 'bg-[#102236]/95 text-sky-100 ring-sky-400/35'
                }`}
              >
                <span className="leading-relaxed">{banner.text}</span>
                <button
                  type="button"
                  aria-label="Đóng thông báo"
                  onClick={() => setBanner(null)}
                  className="shrink-0 rounded-lg p-1 text-current/80 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
          <LobbyView
            turnCount={
              state.turns.length ||
              (!idbHydrationSettled
                ? bootSummaryRef.current?.turnCount || 0
                : 0)
            }
            slotCount={
              state.slots.length ||
              (!idbHydrationSettled
                ? bootSummaryRef.current?.slotCount || 0
                : 0)
            }
            cultivationSummary={
              (() => {
                const liveStatus = resolveLatestDynamicStatusFromMvu({
                  turns: state.turns,
                  pageIndex: state.currentPage,
                  world: state.world,
                  player: state.player,
                  memory: state.memory,
                });
                if (liveStatus.source === 'mvu' && liveStatus.label) {
                  return liveStatus.label;
                }
                if (state.memory?.cultivation?.enabled) {
                  return getCultivationDisplayInfo(state.memory.cultivation)
                    .compactLabel;
                }
                return liveStatus.label || undefined;
              })()
            }
            autoSaveStatus={autoSaveStatus}
            storageHealth={storageHealth}
            turnsSinceLastBackup={Math.max(
              0,
              state.turns.length -
                (state.turns.length >= backupMeta.lastBackupTurnCount
                  ? backupMeta.lastBackupTurnCount
                  : 0),
            )}
            lastBackupAt={backupMeta.lastBackupAt}
            isQuickBackingUp={isQuickBackingUp}
            onStartNewStory={handleOpenWorldSetup}
            onNavigate={goView}
            onOpenWallpaperModal={handleOpenWallpaperModal}
            onQuickBackup={handleQuickBackupAction}
          />
        </div>
      ) : (
        <div
          className="relative z-10 mx-auto w-full max-w-4xl lg:max-w-6xl pt-3.5 pl-[max(0.875rem,var(--safe-l))] pr-[max(0.875rem,var(--safe-r))] sm:pl-[max(1.5rem,var(--safe-l))] sm:pr-[max(1.5rem,var(--safe-r))]"
          style={{
            paddingBottom: isBottomNavHidden
              ? '32px'
              : 'calc(var(--nav-h) + var(--safe-b) + 24px)',
          }}
        >
          {/* Topbar isolated in memoized AppTopBar so toggling Mục never re-renders App or ChatView */}
          <AppTopBar
            activeView={state.activeView}
            isChatView={isChatView}
            isDataView={isDataView}
            isSystemConfigView={isSystemConfigView}
            canReturnToStory={canReturnToStory}
            currentStoryPageDisplay={currentStoryPageDisplay}
            turnCount={state.turns.length}
            currentPage={state.currentPage}
            saveSlotConfirmed={isConfirmed('save_slot')}
            confirmDialogOpen={confirmDialog.open}
            onGoView={goView}
            onSaveSlot={handleSaveCurrentToSlot}
            onSelectStoryPage={handleChatPageChange}
            onOpenWallpaperModal={handleOpenWallpaperModal}
          />

          {/* Global Banner */}
          {banner && (
            <div
              className={`mb-3.5 flex items-center justify-between gap-2.5 rounded-2xl px-4 py-2.5 text-xs ring-1 ring-inset ${
                banner.type === 'err'
                  ? 'bg-[#2a121b]/92 text-rose-100 ring-rose-400/35'
                  : 'bg-[#102236]/92 text-sky-100 ring-sky-400/35'
              }`}
            >
              <span className="leading-relaxed">{banner.text}</span>
              <button
                type="button"
                aria-label="Đóng thông báo"
                onClick={() => setBanner(null)}
                className="shrink-0 rounded-lg p-1 text-current/80 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Active Screen */}
          <main>
            <LazyViewErrorBoundary resetKey={state.activeView}>
            <Suspense fallback={<ViewLoadingFallback />}>
            {state.activeView === 'setup' && (
              <WorldSetupView
                state={state}
                hasProxyConfigured={Boolean(
                  (state.config.proxyUrl || '').trim(),
                )}
                onStartConfiguredWorld={handleStartConfiguredWorld}
                onStartBlankSession={handleStartBlankSession}
                onTriggerImportCharacterCard={triggerImportCharacterCard}
                onSyncGenreProseStyle={handleSyncGenreProseStyle}
                onNavigate={goView}
                onNotify={showBanner}
                onAppendProxyLog={appendProxyLog}
              />
            )}

            {state.activeView === 'chat' && (
              <ChatView
                appState={chatAppState}
                turns={state.turns}
                currentPage={state.currentPage}
                streamEnabled={state.streamEnabled}
                longProseEnabled={Boolean(state.longProseEnabled)}
                showRawTags={state.showRawTags}
                showPostMeta={state.showPostMeta}
                hideBottomNav={state.hideBottomNav}
                lyricModeEnabled={lyricModeEnabled}
                storyOriginalBg={useStoryOriginalBg}
                onToggleStoryOriginalBg={handleToggleStoryOriginalBg}
                isGenerating={isGenerating}
                genPhase={genPhase}
                genStatus={genStatus}
                onInputTypingPrewarm={handlePrewarmProxy}
                streamingTurnIndex={streamingState?.turnIndex ?? null}
                streamingTurnId={streamingState?.turnId ?? null}
                streamingText={streamingState?.text ?? ''}
                pendingImages={pendingImages}
                isPreparingChatImages={isPreparingChatImages}
                chatImageMaxInputMb={clampChatImageMaxInputMb(
                  state.config.chatImageMaxInputMb,
                )}
                chatImageMaxDimension={clampChatImageMaxDimension(
                  state.config.chatImageMaxDimension,
                )}
                chatImageQuality={clampChatImageQuality(
                  state.config.chatImageQuality,
                )}
                chatImageAutoClearAfterReply={
                  state.config.chatImageAutoClearAfterReply !== false
                }
                imageCaption={imageCaption}
                storyImageConfig={state.storyImage}
                memoryConfig={state.memory}
                portraitBank={state.portraitBank}
                generatingPortraitIds={generatingPortraitIds}
                portraitProgress={portraitProgress}
                portraitErrors={portraitErrors}
                enrichingAppearanceIds={enrichingAppearanceIds}
                analyzingIdentityIds={analyzingIdentityIds}
                verifyingReferenceIds={verifyingReferenceIds}
                verifyingStoryBeatKey={verifyingStoryBeatKey}
                isEnrichingAppearances={isEnrichingAppearances}
                bgPortraitStatus={bgPortraitStatus}
                historyTurns={state.context.historyTurns || 12}
                hasProxyConfigured={hasProxyConfigured}
                isSyncingMemory={isSyncingMemory}
                isSyncingStates={isSyncingStates}
                isSummarizing={isSummarizing}
                npcs={activeBoundNpcs}
                activeCompanionName={activeBoundCompanion?.name || 'Đồng nhân'}
                mcName={activeBoundCompanion?.mc?.name || state.player.name || ''}
                mcPronoun={
                  activeBoundCompanion?.mc?.pronoun || state.player.pronoun || 'tôi'
                }
                mcAbsentAtStart={Boolean(state.player.absentAtStart)}
                hasSeedreamConfigured={hasSeedreamConfigured}
                isGeneratingImage={isGeneratingImage}
                generatingImageTurnIdx={generatingImageTurnIdx}
                  generatingImageTurnId={generatingImageTurnId}
                  generatingImageProgress={generatingImageProgress}
                  isGeneratingSuggestions={isGeneratingSuggestions}
                  onRequestAiSuggestions={handleRequestAiSuggestions}
                  onCancelAiSuggestions={handleCancelAiSuggestions}
                  onImageCaptionChange={setImageCaption}
                  onOpenSwitchMainCharacter={handleOpenSwitchMcModal}
                  onNavigate={goView}
                  onPageChange={handleChatPageChange}
                  onToggleStream={handleToggleStream}
                  onToggleLongProse={handleToggleLongProse}
                  onStopGeneration={handleStopChatGeneration}
                  onRegenerateCurrent={handleRegenerateCurrent}
                  onContinueCurrent={handleContinueCurrentTurn}
                  onToggleRawTags={handleToggleRawTags}
                  onTogglePostMeta={handleTogglePostMeta}
                  onToggleBottomNav={handleToggleBottomNav}
                  onToggleLyricMode={handleToggleLyricMode}
                  onUpdateStoryImageConfig={handleUpdateStoryImageConfig}
                  onUpdateMemory={updateMemoryWithCompanionSync}
                  onUpdatePortraitBank={updatePortraitBankWithCompanionSync}
                  onSyncPortraitsFromCompanion={
                    handleSyncPortraitsFromCompanion
                  }
                  onCleanJunkPortraits={handleCleanJunkPortraits}
                  onAutoFillAppearances={handleChatAutoFillAppearances}
                  onRefreshPortraitAppearance={
                    handleChatRefreshPortraitAppearance
                  }
                  onGeneratePortrait={handleChatGeneratePortrait}
                  onPreviewPortraitPrompt={handlePreviewPortraitPrompt}
                  onAnalyzePortraitIdentity={handleChatAnalyzePortraitIdentity}
                  onVerifyPortraitAgainstReference={
                    handleChatVerifyPortraitAgainstReference
                  }
                  onVerifyStoryBeatImage={handleChatVerifyStoryBeatImage}
                  onToggleStoryBeatApplyComparison={
                    handleToggleStoryBeatApplyComparison
                  }
                  onCancelPortrait={handleCancelSinglePortrait}
                  onScanCurrentPagePortraits={
                    handleChatScanCurrentPagePortraits
                  }
                  onCancelBgPortraits={handleCancelBgPortraits}
                  onDismissBgPortraitStatus={handleDismissBgPortraitStatus}
                  onExtractMemories={handleChatExtractMemories}
                  onExtractStates={handleChatExtractStates}
                  onRunRollingSummary={handleChatRunRollingSummary}
                  onGenerateStoryImage={handleChatGenerateStoryImage}
                  onCancelStoryImage={handleCancelStoryImage}
                  onClearTurnStoryImage={handleClearTurnStoryImage}
                  onUpdateTurn={handleChatUpdateTurn}
                  onDeleteTurn={handleDeleteTurn}
                  onPickImage={handleChatPickImage}
                  onSelectPendingImage={handleChatSelectPendingImage}
                  onRemovePendingImage={handleRemovePendingImage}
                  onClearPendingImages={handleClearPendingImages}
                  onUpdateChatImageConfig={handleUpdateChatImageConfig}
                  onRemoveTurnAttachedImage={handleRemoveTurnAttachedImage}
                  onClearTurnAttachedImages={handleClearTurnAttachedImages}
                  onSendTurn={handleSendNewTurn}
                  onDownloadImage={handleDownloadImage}
                  onNotify={showBanner}
                  turnsSinceLastBackup={Math.max(
                    0,
                    state.turns.length -
                      (state.turns.length >= backupMeta.lastBackupTurnCount
                        ? backupMeta.lastBackupTurnCount
                        : 0),
                  )}
                  showBackupReminder={false}
                  isQuickBackingUp={isQuickBackingUp}
                  onQuickBackup={handleQuickBackupAction}
                  onDismissBackupReminder={undefined}
                  isHydrated={idbHydrationSettled}
                  onUpdateShowbizPhone={handleUpdateShowbizPhone}
                  onUpdateShowbizPhoneAiConfig={handleUpdateShowbizPhoneAiConfig}
                  onApplyRootState={handleApplyFixAssistantRootState}
                  memoryBackfillProgress={memoryBackfillProgress}
                  onStartMemoryBackfill={handleStartMemoryBackfill}
                  onStopMemoryBackfill={handleStopMemoryBackfill}
                />
            )}

            {state.activeView === 'config' && (
              <ConfigView
                appState={state}
                config={state.config}
                storyImageConfig={state.storyImage}
                tawaPreset={state.tawaPreset}
                proxyLogs={proxyLogs}
                onAppendProxyLog={appendProxyLog}
                onSaveConfig={handleSaveConfigFromView}
                onUpdateStoryImageConfig={handleUpdateStoryImageConfig}
                onTogglePrefill={handleTogglePrefillFromView}
                onResetSafety={handleResetSafetyFromView}
                onNotify={showBanner}
                onDownloadImage={handleDownloadImage}
                onAttachSeedreamToChat={handleAttachSeedreamToChat}
                onOpenWallpaperModal={() => setWallpaperModalOpen(true)}
              />
            )}

            {state.activeView === 'companion' && (
              <CompanionView
                state={state}
                generatingPortraitIds={generatingPortraitIds}
                portraitProgress={portraitProgress}
                portraitErrors={portraitErrors}
                enrichingAppearanceIds={enrichingAppearanceIds}
                analyzingIdentityIds={analyzingIdentityIds}
                verifyingReferenceIds={verifyingReferenceIds}
                isEnrichingAppearances={isEnrichingAppearances}
                enrichingNpcIds={enrichingNpcIds}
                isEnrichingAllNpcs={isEnrichingAllNpcs}
                bgPortraitStatus={bgPortraitStatus}
                animeJourneyHistory={state.animeJourneyHistory || []}
                onSaveAnimeJourneyPack={handleSaveAnimeJourneyPack}
                onDeleteAnimeJourneyPack={handleDeleteAnimeJourneyPack}
                onUpdateActiveCompanion={handleUpdateActiveCompanion}
                onUpdatePortraitBank={updatePortraitBankWithCompanionSync}
                onSyncPortraitsFromCompanion={handleSyncPortraitsFromCompanion}
                onCleanJunkPortraits={handleCleanJunkPortraits}
                onAutoFillAppearances={() =>
                  void enrichPortraitsAppearances({
                    forceManual: false,
                    silent: false,
                  })
                }
                onRefreshPortraitAppearance={(portraitId, force) =>
                  void enrichPortraitsAppearances({
                    portraitIds: [portraitId],
                    forceManual: Boolean(force),
                    silent: !force,
                  })
                }
                onEnrichNpcProfile={(npcId, force) =>
                  void enrichCompanionNpcs({
                    npcIds: [npcId],
                    forceManual: Boolean(force),
                  })
                }
                onEnrichAllNpcs={() =>
                  void enrichCompanionNpcs({ forceManual: false })
                }
                onGeneratePortrait={(portraitId) =>
                  void handleGenerateSinglePortrait(portraitId)
                }
                onPreviewPortraitPrompt={handlePreviewPortraitPrompt}
                onAnalyzePortraitIdentity={(portraitId, opts) =>
                  void handleAnalyzePortraitIdentity(portraitId, opts)
                }
                onVerifyPortraitAgainstReference={(portraitId) =>
                  void handleVerifyPortraitAgainstReference(portraitId)
                }
                onCancelPortrait={handleCancelSinglePortrait}
                onCancelBgPortraits={handleCancelBgPortraits}
                onDismissBgPortraitStatus={() => setBgPortraitStatus(null)}
                onDownloadImage={handleDownloadImage}
                onSelectCompanion={(id) =>
                  setState((prev) => {
                    const prevCompKey = prev.activeCompanionId || '';
                    const updatedMap = prevCompKey
                      ? {
                          ...(prev.companionPortraits || {}),
                          [prevCompKey]:
                            prev.portraitBank || createDefaultPortraitBank(),
                        }
                      : prev.companionPortraits || {};
                    const nextComp =
                      prev.companions.find((c) => c.id === id) ||
                      prev.companions[0];
                    const nextBase = updatedMap[id]
                      ? normalizePortraitBank(updatedMap[id])
                      : createDefaultPortraitBank({
                          autoGenerateOnAppear:
                            prev.portraitBank?.autoGenerateOnAppear,
                          maxAutoPerTurn: prev.portraitBank?.maxAutoPerTurn,
                          includeMcAuto: prev.portraitBank?.includeMcAuto,
                        });
                    const nextBank = syncPortraitBankWithCompanion(
                      nextBase,
                      nextComp,
                      nextComp?.mc?.name || prev.player.name,
                    );
                    const updatedContexts = {
                      ...(prev.companionContexts || {}),
                    };
                    if (
                      prevCompKey &&
                      prev.activeStoryCompanionId === prevCompKey
                    ) {
                      updatedContexts[prevCompKey] = { ...prev.context };
                    }
                    const nextCompContext =
                      prev.activeStoryCompanionId && nextComp
                        ? resolveContextForTransition({
                            currentContext: prev.context,
                            incomingContext: updatedContexts[id] || null,
                            world: {
                              name: nextComp.name,
                              genreLabel: nextComp.role,
                              setting: nextComp.worldSetting,
                              rules: nextComp.worldRules,
                            },
                            player: {
                              name: nextComp.mc?.name || prev.player.name,
                              pronoun:
                                nextComp.mc?.pronoun || prev.player.pronoun,
                              role: nextComp.mc?.originRole,
                            },
                            companion: nextComp,
                            portraits: nextBank.portraits,
                            memory: (prev.companionMemories || {})[id],
                            turns: (prev.companionStories || {})[id],
                          }).context
                        : prev.context;
                    return {
                      ...prev,
                      activeCompanionId: id,
                      portraitBank: nextBank,
                      companionPortraits: {
                        ...updatedMap,
                        [id]: nextBank,
                      },
                      companionContexts: prev.activeStoryCompanionId
                        ? { ...updatedContexts, [id]: nextCompContext }
                        : updatedContexts,
                      ...(prev.activeStoryCompanionId
                        ? { context: nextCompContext }
                        : {}),
                    };
                  })
                }
                onCreateNewProfile={handleCreateNewFanficProfile}
                onDeleteProfile={handleDeleteFanficProfile}
                onImportProfile={handleImportFanficProfile}
                onEnterCompanionWorld={handleEnterCompanionWorld}
                onNavigate={goView}
                onNotify={showBanner}
              />
            )}

            {state.activeView === 'preset' && (
              <PresetView
                tawaPreset={state.tawaPreset}
                storyImageConfig={state.storyImage}
                onUpdateStoryImageConfig={handleUpdateStoryImageConfig}
                onNotify={showBanner}
                onSavePreset={(modules, prefill, options) => {
                  const prev = stateRef.current;
                  const nextState: ArkState = {
                    ...prev,
                    tawaPreset: {
                      ...prev.tawaPreset,
                      modules,
                      prefill,
                      ...(typeof options?.exclusiveStyleMode === 'boolean'
                        ? { exclusiveStyleMode: options.exclusiveStyleMode }
                        : {}),
                      ...(typeof options?.prefillEnabled === 'boolean'
                        ? { prefillEnabled: options.prefillEnabled }
                        : {}),
                      ...(Array.isArray(options?.deletedEmbeddedIds)
                        ? { deletedEmbeddedIds: options.deletedEmbeddedIds }
                        : {}),
                      ...(Array.isArray(options?.sillyTavernPresets)
                        ? { sillyTavernPresets: options.sillyTavernPresets }
                        : {}),
                      ...(options?.activeSillyTavernPresetId !== undefined
                        ? {
                            activeSillyTavernPresetId:
                              options.activeSillyTavernPresetId,
                          }
                        : {}),
                    },
                  };
                  stateRef.current = nextState;
                  setState(nextState);
                  flushPersistNow(nextState);
                  if (!options?.silent) {
                    showBanner(
                      options?.message || 'Đã lưu chuỗi P&P Preset.',
                    );
                  }
                }}
                onResetDefault={() => {
                  const prev = stateRef.current;
                  const nextState: ArkState = {
                    ...prev,
                    tawaPreset: {
                      ...prev.tawaPreset,
                      modules: createDefaultModules(),
                      prefill: DEFAULT_PREFILL,
                      exclusiveStyleMode: true,
                      deletedEmbeddedIds: [],
                      activeSillyTavernPresetId: null,
                    },
                  };
                  stateRef.current = nextState;
                  setState(nextState);
                  flushPersistNow(nextState);
                  showBanner('Đã khôi phục P&P Preset mặc định.');
                }}
              />
            )}

            {state.activeView === 'context' && (
              <ContextView
                context={state.context}
                memory={state.memory}
                portraitBank={state.portraitBank}
                world={state.world}
                player={state.player}
                activeCompanion={
                  state.activeStoryCompanionId
                    ? state.companions.find(
                        (c) => c.id === state.activeStoryCompanionId,
                      ) || null
                    : null
                }
                turns={state.turns}
                worldGenre={state.world?.genre}
                turnCount={state.turns.length}
                currentPage={state.currentPage}
                hasProxyConfigured={Boolean(
                  (state.config.proxyUrl || '').trim(),
                )}
                isSyncingMemory={isSyncingMemory}
                isSyncingStates={isSyncingStates}
                isSummarizing={isSummarizing}
                onSaveContext={(next: ContextConfig) => {
                  setState((prev) => {
                    const activeKey = resolveActiveStoryCompanionKey(prev);
                    return {
                      ...prev,
                      context: next,
                      ...(activeKey
                        ? {
                            companionContexts: {
                              ...(prev.companionContexts || {}),
                              [activeKey]: { ...next },
                            },
                          }
                        : {}),
                    };
                  });
                  showBanner('Đã lưu cài đặt Ngữ cảnh.');
                }}
                onUpdateWorldLorebook={(nextEntries: WorldLorebookEntry[]) => {
                  setState((prev) => {
                    const nextWorld: WorldInfo = {
                      ...prev.world,
                      lorebook: nextEntries,
                    };
                    const nextSlots = prev.activeSlotId
                      ? prev.slots.map((slot) =>
                          slot.id === prev.activeSlotId
                            ? {
                                ...slot,
                                world: {
                                  ...slot.world,
                                  lorebook: nextEntries,
                                },
                              }
                            : slot,
                        )
                      : prev.slots;
                    return {
                      ...prev,
                      world: nextWorld,
                      slots: nextSlots,
                    };
                  });
                }}
                showbizPhone={state.showbizPhone}
                onUpdatePlayerProfile={handleUpdateActivePlayerProfile}
                onImportCharacterPreset={handleImportCharacterPresetToActiveSave}
                onOpenSwitchMainCharacter={() => setSwitchMcModalOpen(true)}
                onNavigate={goView}
                onUpdateMemory={updateMemoryWithCompanionSync}
                onUpdatePortraitBank={updatePortraitBankWithCompanionSync}
                onSyncPortraitsFromCompanion={handleSyncPortraitsFromCompanion}
                onExtractMemories={(turnIdx) =>
                  void handleRunMemorySync(turnIdx, 'memory')
                }
                onExtractStates={(turnIdx) =>
                  void handleRunMemorySync(turnIdx, 'state')
                }
                onRunRollingSummary={(forceAllOlder) =>
                  void handleRunRollingSummary(Boolean(forceAllOlder))
                }
              />
            )}

            {state.activeView === 'data' && (
              <DataView
                slots={state.slots}
                turns={state.turns}
                portraits={state.portraitBank.portraits || []}
                showbizPhone={state.showbizPhone}
                currentPage={state.currentPage}
                lobbyBgDataUrl={state.lobbyBgDataUrl}
                hasCheckpoint={Boolean(state.checkpoint)}
                autoSaveStatus={autoSaveStatus}
                storageHealth={storageHealth}
                turnsSinceLastBackup={Math.max(
                  0,
                  state.turns.length -
                    (state.turns.length >= backupMeta.lastBackupTurnCount
                      ? backupMeta.lastBackupTurnCount
                      : 0),
                )}
                lastBackupAt={backupMeta.lastBackupAt}
                isQuickBackingUp={isQuickBackingUp}
                onQuickBackup={(mode) => handleDownloadFullBackup(mode)}
                onQuickOptimizeMemory={async () => {
                  const cur = stateRef.current;
                  const { revokedCount, freedBytes: revokedBytes } =
                    quickOptimizeMediaMemory(
                      cur.currentPage,
                      QUICK_OPTIMIZE_PAGE_RADIUS,
                    );

                  let offloadedImages = 0;
                  let offloadedBytes = 0;
                  let compactedMemoryEntries = 0;
                  let stateMutated = false;

                  // 0. Auto-prune user-attached chat images on pages older than latest 3 turns
                  const prunedActive = pruneOldTurnAttachedImages(cur.turns, {
                    keepLatestPages: ATTACHED_IMAGE_RETENTION_PAGES,
                    releaseMedia: true,
                  });
                  if (prunedActive.changed) {
                    offloadedImages += prunedActive.prunedImagesCount;
                    offloadedBytes += prunedActive.freedBytes;
                    stateMutated = true;
                    updateTurnsWithCompanionSync(() => prunedActive.turns);
                  }

                  // 1. Offload distant inline images in active turns
                  const { changed, turns: compactedTurns, offloadedCount } =
                    await offloadDistantTurnImagesToVault(
                      prunedActive.turns,
                      cur.currentPage,
                      QUICK_OPTIMIZE_PAGE_RADIUS,
                    );

                  if (changed) {
                    offloadedImages += offloadedCount;
                    const latest = stateRef.current;
                    if (latest.turns.length === compactedTurns.length) {
                      const mergedTurns = latest.turns.map((t, idx) => {
                        const compacted = compactedTurns[idx];
                        if (!compacted || compacted.id !== t.id) return t;
                        if (
                          Math.abs(idx - latest.currentPage) <=
                          QUICK_OPTIMIZE_PAGE_RADIUS
                        ) {
                          return t;
                        }
                        if (
                          compacted.storyImageData === t.storyImageData &&
                          compacted.storyImages === t.storyImages &&
                          compacted.imageData === t.imageData &&
                          compacted.imageList === t.imageList
                        ) {
                          return t;
                        }
                        if (
                          t.storyImageData?.startsWith('data:image/') &&
                          compacted.storyImageData !== t.storyImageData
                        ) {
                          offloadedBytes += t.storyImageData.length;
                        }
                        if (
                          Array.isArray(t.storyImages) &&
                          t.storyImages.length > 0 &&
                          compacted.storyImages !== t.storyImages
                        ) {
                          t.storyImages.forEach((bItem, bIdx) => {
                            if (
                              bItem?.imageData?.startsWith('data:image/') &&
                              bItem.imageData !== t.storyImageData &&
                              compacted.storyImages?.[bIdx]?.imageData !==
                                bItem.imageData
                            ) {
                              offloadedBytes += bItem.imageData.length;
                            }
                          });
                        }
                        if (
                          Array.isArray(t.imageList) &&
                          t.imageList.length > 0 &&
                          compacted.imageList !== t.imageList
                        ) {
                          t.imageList.forEach((src, imgIdx) => {
                            if (
                              src?.startsWith('data:image/') &&
                              compacted.imageList?.[imgIdx] !== src
                            ) {
                              offloadedBytes += src.length;
                            }
                          });
                        } else if (
                          t.imageData?.startsWith('data:image/') &&
                          compacted.imageData !== t.imageData
                        ) {
                          offloadedBytes += t.imageData.length;
                        }
                        return {
                          ...t,
                          storyImageData: compacted.storyImageData,
                          ...(compacted.storyImages
                            ? { storyImages: compacted.storyImages }
                            : {}),
                          imageData: compacted.imageData,
                          ...(compacted.imageList
                            ? { imageList: compacted.imageList }
                            : {}),
                        };
                      });
                      const activeStoryKey =
                        resolveActiveStoryCompanionKey(latest);
                      const nextState: ArkState = {
                        ...latest,
                        turns: mergedTurns,
                        companionStories: activeStoryKey
                          ? {
                              ...latest.companionStories,
                              [activeStoryKey]: mergedTurns,
                            }
                          : latest.companionStories,
                      };
                      stateRef.current = nextState;
                      setState(nextState);
                      stateMutated = true;
                    }
                  }

                  // 2. Offload heavy inline base64 images inside saved Slots
                  const latestBeforeArchives = stateRef.current;
                  let slotsChanged = false;
                  const nextSlots = [...(latestBeforeArchives.slots || [])];
                  for (let sIdx = 0; sIdx < nextSlots.length; sIdx += 1) {
                    const slot = nextSlots[sIdx];
                    if (!slot?.turns?.length) continue;
                    const slotOffload = await offloadArchivedTurnsMediaToVault(
                      slot.turns,
                      `slot_${slot.id || sIdx}`,
                    );
                    if (slotOffload.changed) {
                      slotsChanged = true;
                      offloadedImages += slotOffload.offloadedCount;
                      offloadedBytes += slotOffload.offloadedBytes;
                      nextSlots[sIdx] = { ...slot, turns: slotOffload.turns };
                    }
                  }

                  // 3. Offload heavy inline base64 images inside inactive Companion Stories
                  const activeStoryKeyNow =
                    resolveActiveStoryCompanionKey(latestBeforeArchives);
                  let compStoriesChanged = false;
                  const nextCompStories: Record<string, Turn[]> = {
                    ...(latestBeforeArchives.companionStories || {}),
                  };
                  for (const [cid, storyTurns] of Object.entries(nextCompStories)) {
                    if (cid === activeStoryKeyNow || !storyTurns?.length) continue;
                    const compOffload = await offloadArchivedTurnsMediaToVault(
                      storyTurns,
                      `comp_${cid}`,
                    );
                    if (compOffload.changed) {
                      compStoriesChanged = true;
                      offloadedImages += compOffload.offloadedCount;
                      offloadedBytes += compOffload.offloadedBytes;
                      nextCompStories[cid] = compOffload.turns;
                    }
                  }

                  // 4. Compact long-term memory duplicates & oversized text entries
                  const memCompact = compactLongTermMemory(
                    latestBeforeArchives.memory || createDefaultMemoryConfig(),
                  );
                  const memoryChanged =
                    memCompact.removedDuplicates > 0 ||
                    memCompact.compactedCount > 0 ||
                    memCompact.prunedStates > 0;
                  if (memoryChanged) {
                    compactedMemoryEntries =
                      memCompact.removedDuplicates +
                      memCompact.compactedCount +
                      memCompact.prunedStates;
                    offloadedBytes += memCompact.savedBytes;
                  }

                  if (slotsChanged || compStoriesChanged || memoryChanged) {
                    const curLatest = stateRef.current;
                    const mergedArchiveState: ArkState = {
                      ...curLatest,
                      ...(slotsChanged ? { slots: nextSlots } : {}),
                      ...(compStoriesChanged
                        ? { companionStories: nextCompStories }
                        : {}),
                      ...(memoryChanged ? { memory: memCompact.memory } : {}),
                    };
                    stateRef.current = mergedArchiveState;
                    setState(mergedArchiveState);
                    stateMutated = true;
                  }

                  // 5. Offload inline lobby background data URL if present
                  const latestBg = stateRef.current.lobbyBgDataUrl;
                  if (latestBg && latestBg.startsWith('data:image/')) {
                    const bgKey = `lobby_bg:${Date.now()}`;
                    const ref = await storeDataUrlInMediaVault(bgKey, latestBg);
                    if (ref) {
                      revokeMediaKey('inline:lobby_bg:active');
                      revokeMediaKey(bgKey);
                      offloadedImages += 1;
                      offloadedBytes += latestBg.length;
                      const updatedBgState: ArkState = {
                        ...stateRef.current,
                        lobbyBgDataUrl: ref,
                      };
                      stateRef.current = updatedBgState;
                      setState(updatedBgState);
                      stateMutated = true;
                    }
                  }

                  // 6. Safely prune unreferenced orphan blobs from IndexedDB Media Vault
                  const liveKeys = collectReferencedMediaKeys(stateRef.current);
                  const { deletedCount: prunedOrphanBlobs, freedBytes: orphanBytes } =
                    await pruneOrphanedMediaBlobs(liveKeys);

                  if (stateMutated || prunedOrphanBlobs > 0) {
                    flushPersistNow(stateRef.current, 'quick_optimize');
                  }

                  const refreshedHealth = await detectStorageHealth({
                    hadLocalStorageData: true,
                    hadIdbAutoSave: true,
                    quotaWarning: false,
                    tieredActive: true,
                  });
                  lastQuotaWarnRef.current = refreshedHealth.quotaWarning;
                  setStorageHealth(refreshedHealth);

                  return {
                    revokedUrls: revokedCount,
                    offloadedImages,
                    freedBytes: revokedBytes + offloadedBytes + orphanBytes,
                    prunedOrphanBlobs,
                    compactedMemoryEntries,
                  };
                }}
                onTriggerImport={triggerImportSave}
                onTriggerImportCharacterCard={triggerImportCharacterCard}
                onImportJsonText={applyImportedJsonText}
                onSaveSlot={handleSaveCurrentToSlot}
                onDownloadSave={handleDownloadSave}
                onDownloadFullBackup={handleDownloadFullBackup}
                onUndoCheckpoint={handleUndoCheckpoint}
                onRequestResetClean={handleRequestResetClean}
                onLoadSlot={async (idx) => {
                  const prev = stateRef.current;
                  const s = prev.slots[idx];
                  if (!s) return;
                  const fresh = createInitialState();
                  userMutatedBeforeRestoreRef.current = true;
                  const restoredBoundId =
                    typeof s.activeStoryCompanionId === 'string' &&
                    prev.companions.some(
                      (c) => c.id === s.activeStoryCompanionId,
                    )
                      ? s.activeStoryCompanionId
                      : null;
                  activeStoryCompanionIdRef.current = restoredBoundId;
                  turnPreClockRef.current.clear();
                  const rawLoadedTurns = ensureUniqueTurnIds(
                    deepCloneSafe(s.turns || []),
                  );
                  const slotHasCustomContext = Boolean(
                    s.context &&
                      typeof s.context.entitiesNote === 'string' &&
                      !isGenericEntitiesNote(s.context.entitiesNote),
                  );
                  const nextPlayer: PlayerInfo = s.player
                    ? { ...s.player }
                    : fresh.player;
                  const slotInferredGenre =
                    s.world?.genre ||
                    inferWorldGenreFromBackupPayload(
                      s as unknown as Record<string, unknown>,
                      rawLoadedTurns,
                    );
                  const filteredSlotLorebook = filterWorldLorebookForGenre(
                    s.world?.lorebook,
                    slotInferredGenre,
                  );
                  let normalizedSlotLorebook = filteredSlotLorebook;
                  if (slotInferredGenre === 'football') {
                    const { mergeWithFootballBuiltInLorebook } = await import(
                      './data/footballBuiltInLorebook'
                    );
                    normalizedSlotLorebook =
                      mergeWithFootballBuiltInLorebook(filteredSlotLorebook);
                  } else if (slotInferredGenre === 'webnovel') {
                    const { mergeWithWebnovelBuiltInLorebook } = await import(
                      './data/webnovelBuiltInLorebook'
                    );
                    normalizedSlotLorebook = mergeWithWebnovelBuiltInLorebook(
                      filteredSlotLorebook,
                      s.world?.webnovelProfile,
                    );
                  }
                  const nextWorld: WorldInfo = s.world
                    ? {
                        ...s.world,
                        ...(slotInferredGenre && !s.world.genre
                          ? { genre: slotInferredGenre }
                          : {}),
                        lorebook:
                          normalizedSlotLorebook.length > 0
                            ? normalizedSlotLorebook
                            : undefined,
                      }
                    : {
                        ...fresh.world,
                        ...(slotInferredGenre ? { genre: slotInferredGenre } : {}),
                        ...(normalizedSlotLorebook.length > 0
                          ? { lorebook: normalizedSlotLorebook }
                          : {}),
                      };
                  const nextMemory = s.memory
                    ? normalizeMemoryConfig(s.memory)
                    : createDefaultMemoryConfig({
                        enabled: prev.memory?.enabled,
                        autoMemory: prev.memory?.autoMemory,
                        autoStateTracker: prev.memory?.autoStateTracker,
                        autoRollingSummary: prev.memory?.autoRollingSummary,
                      });
                  // Cô lập NPC theo đúng save/slot này — tuyệt đối không kéo NPC của Đồng hành/save khác!
                  const slotComp =
                    s.companionSnapshot ||
                    (restoredBoundId
                      ? prev.companions.find((c) => c.id === restoredBoundId)
                      : undefined);
                  const nextPortraits = s.portraitBank
                    ? cleanJunkPortraitsFromBank(
                        normalizePortraitBank(s.portraitBank),
                        slotComp,
                        nextPlayer.name,
                        buildCultivationNonNpcKeys(nextMemory.cultivation),
                      ).bank
                    : syncPortraitBankWithCompanion(
                        createDefaultPortraitBank({
                          autoGenerateOnAppear:
                            prev.portraitBank?.autoGenerateOnAppear,
                          maxAutoPerTurn: prev.portraitBank?.maxAutoPerTurn,
                          includeMcAuto: prev.portraitBank?.includeMcAuto,
                        }),
                        slotComp,
                        nextPlayer.name,
                        nextMemory.storyClock,
                      );
                  const nextPhone = sanitizePhoneVenturesForLoadedSave(
                    s.showbizPhone
                      ? normalizeShowbizPhoneState(s.showbizPhone)
                      : createDefaultShowbizPhoneState(),
                    getStoryClockDayKey(nextMemory.storyClock),
                  );
                  const slotIsShowbiz =
                    nextWorld.genre === 'showbiz' ||
                    hasSubstantialShowbizPhoneData(nextPhone) ||
                    rawLoadedTurns.some((t) => Boolean(t?.mvuState?.showbiz)) ||
                    /showbiz|giải\s*trí|idol|ca\s*sĩ|rapper/i.test(
                      `${nextWorld.name || ''} ${nextWorld.setting || ''} ${nextPlayer.role || ''}`,
                    );
                  const sanitizedSlotTurns = sanitizeTurnsMvuSnapshots(
                    rawLoadedTurns,
                    {
                      isShowbiz: slotIsShowbiz,
                      worldGenre: nextWorld.genre,
                      defaultLocation: slotIsShowbiz
                        ? 'Los Angeles, USA'
                        : undefined,
                      mcName: nextPlayer.name,
                      player: nextPlayer,
                      showbizPhone: nextPhone,
                      portraits: nextPortraits.portraits,
                      companionNpcs: slotComp?.npcs,
                      characterStates: nextMemory.characterStates,
                      memoryEntries: nextMemory.entries,
                    },
                  );
                  const loadedTurns = sanitizedSlotTurns.turns;
                  const resolvedSlotContext = resolveContextForTransition({
                    currentContext: fresh.context,
                    incomingContext: s.context || null,
                    world: nextWorld,
                    player: nextPlayer,
                    companion: slotComp || null,
                    portraits: nextPortraits.portraits,
                    memory: nextMemory,
                    turns: loadedTurns,
                  });
                  const baseLoadedSlotPreset = s.tawaPreset
                    ? normalizeTawaPreset(s.tawaPreset)
                    : fresh.tawaPreset;
                  const loadedSlotStyleSync = applyAutoGenreProseStyleToPreset(
                    baseLoadedSlotPreset,
                    {
                      genre: nextWorld.genre,
                      genreLabel: nextWorld.genreLabel,
                      worldName: nextWorld.name,
                      setting: nextWorld.setting,
                      rules: nextWorld.rules,
                      openingScenario: nextWorld.openingScenario,
                      lorebook: nextWorld.lorebook,
                      playerRole: nextPlayer.role,
                      playerDesc: nextPlayer.description,
                      cultivationKind: nextMemory.cultivation?.systemKind,
                      showbizPhone: nextPhone,
                      companion: slotComp || null,
                      turns: loadedTurns,
                    },
                    { disableOffGenreCustomModules: true },
                  );
                  const refreshedSlotStatus = resolveLatestDynamicStatusFromMvu({
                    turns: loadedTurns,
                    world: nextWorld,
                    player: nextPlayer,
                    memory: nextMemory,
                    cachedStatusLabel: s.latestStatusLabel,
                  });
                  const nextSlotsAfterLoad =
                    sanitizedSlotTurns.changed ||
                    filteredSlotLorebook.length !== (s.world?.lorebook?.length || 0) ||
                    (refreshedSlotStatus.label &&
                      refreshedSlotStatus.label !== s.latestStatusLabel)
                      ? prev.slots.map((slotItem, slotIdx) =>
                          slotIdx === idx
                            ? {
                                ...slotItem,
                                world: nextWorld,
                                turns: loadedTurns,
                                tawaPreset: loadedSlotStyleSync.preset,
                                ...(refreshedSlotStatus.label
                                  ? { latestStatusLabel: refreshedSlotStatus.label }
                                  : {}),
                                savedAt: new Date().toISOString(),
                              }
                            : slotItem,
                        )
                      : prev.slots;
                  const nextState: ArkState = {
                    ...prev,
                    turns: loadedTurns,
                    slots: nextSlotsAfterLoad,
                    activeStoryCompanionId: restoredBoundId,
                    activeSlotId: s.id || null,
                    player: nextPlayer,
                    world: nextWorld,
                    context: resolvedSlotContext.context,
                    memory: nextMemory,
                    portraitBank: nextPortraits,
                    showbizPhone: nextPhone,
                    tawaPreset: loadedSlotStyleSync.preset,
                    cardVars: deepCloneSafe(s.cardVars || {}),
                    currentPage: Math.max(0, loadedTurns.length - 1),
                    activeView: 'chat',
                  };
                  clearAllComposerDrafts();
                  const preparedSlotState =
                    await prepareRestoredStateForInstantRender(nextState);
                  const slotSessionKey = getMemorySessionKey(preparedSlotState);
                  handleStopMemoryBackfill();
                  bumpMemorySessionEpoch(getMemorySessionKey(prev));
                  bumpMemorySessionEpoch(slotSessionKey);
                  const slotShards =
                    preparedSlotState.memory?.longTermShards || [];
                  const slotDossiers =
                    preparedSlotState.memory?.npcDossiers || [];
                  rollbackMemoryExtrasCacheToPage(slotSessionKey, 0);
                  if (
                    slotShards.length > 0 ||
                    slotDossiers.length > 0 ||
                    preparedSlotState.memory?.microSummaries?.length ||
                    preparedSlotState.memory?.macroSummaries?.length
                  ) {
                    writeMemoryExtrasCache(
                      slotSessionKey,
                      {
                        workingScratchpad:
                          preparedSlotState.memory?.workingScratchpad,
                        workingScratchpadByPage:
                          preparedSlotState.memory?.workingScratchpadByPage,
                        microSummaries:
                          preparedSlotState.memory?.microSummaries,
                        macroSummaries:
                          preparedSlotState.memory?.macroSummaries,
                        journalLastSummarizedPage:
                          preparedSlotState.memory?.journalLastSummarizedPage,
                        longTermShards: slotShards,
                        npcDossiers: slotDossiers,
                      },
                      { replaceJournal: true },
                    );
                  }
                  void replaceSessionLongTermMemories(
                    slotSessionKey,
                    slotShards,
                  );
                  sanitizedActiveSessionSigRef.current =
                    computeActiveSessionSig(preparedSlotState);
                  syncCardSessionStores(
                    preparedSlotState.world,
                    preparedSlotState.cardVars,
                  );
                  stateRef.current = preparedSlotState;
                  lastPersistedFieldsRef.current =
                    extractPersistWatchFields(preparedSlotState);
                  setState(preparedSlotState);
                  setHasOpenedStory(true);
                  flushPersistNow(preparedSlotState, 'load_slot');
                  showBanner(
                    `Đã nạp slot "${s.name || 'Save'}" (đã cô lập dữ liệu NPC & Điện thoại theo save)${
                      slotHasCustomContext
                        ? ' · Khôi phục Ghi chú ngữ cảnh của slot.'
                        : ' · Đã cập nhật ngữ cảnh khớp save.'
                    }`,
                  );
                }}
                onCloneSlot={(idx) => {
                  setState((prev) => {
                    const s = prev.slots[idx];
                    if (!s) return prev;
                    const cloned = {
                      ...deepCloneSafe(s),
                      id: `slot_${Date.now()}`,
                      name: `${s.name || 'Slot'} (Bản sao)`,
                      savedAt: new Date().toISOString(),
                    };
                    const nextSlots = [...prev.slots];
                    nextSlots.splice(idx + 1, 0, cloned);
                    return { ...prev, slots: nextSlots };
                  });
                }}
                onDeleteSlot={(idx) => {
                  const cur = stateRef.current;
                  const deletedSlot = cur.slots[idx];
                  if (!deletedSlot) return;
                  userMutatedBeforeRestoreRef.current = true;
                  cancelScheduledPersist();
                  persistDirtyRef.current = false;

                  const remainingSlots = cur.slots.filter((_, i) => i !== idx);
                  const matchesActiveTurnOrigin =
                    Array.isArray(deletedSlot.turns) &&
                    deletedSlot.turns.length > 0 &&
                    cur.turns.length > 0 &&
                    Boolean(deletedSlot.turns[0]?.id) &&
                    deletedSlot.turns[0].id === cur.turns[0]?.id;
                  const isDeletingActiveSession =
                    (Boolean(cur.activeSlotId) && cur.activeSlotId === deletedSlot.id) ||
                    remainingSlots.length === 0 ||
                    matchesActiveTurnOrigin;

                  let nextState: ArkState;
                  if (isDeletingActiveSession) {
                    activeStoryCompanionIdRef.current = null;
                    turnPreClockRef.current.clear();
                    const nextCompanionPhones =
                      remainingSlots.length === 0
                        ? {}
                        : (() => {
                            const copy = { ...(cur.companionPhones || {}) };
                            if (deletedSlot.activeStoryCompanionId) {
                              delete copy[deletedSlot.activeStoryCompanionId];
                            }
                            return copy;
                          })();
                    nextState = {
                      ...cur,
                      slots: remainingSlots,
                      turns: [],
                      currentPage: 0,
                      activeSlotId: null,
                      activeStoryCompanionId: null,
                      checkpoint: null,
                      cardVars: {},
                      showbizPhone: createDefaultShowbizPhoneState(),
                      companionPhones: nextCompanionPhones,
                      memory: createDefaultMemoryConfig({
                        enabled: cur.memory?.enabled,
                        autoMemory: cur.memory?.autoMemory,
                        autoStateTracker: cur.memory?.autoStateTracker,
                        autoRollingSummary: cur.memory?.autoRollingSummary,
                      }),
                      portraitBank: createDefaultPortraitBank({
                        autoGenerateOnAppear: cur.portraitBank?.autoGenerateOnAppear,
                        maxAutoPerTurn: cur.portraitBank?.maxAutoPerTurn,
                        includeMcAuto: cur.portraitBank?.includeMcAuto,
                      }),
                    };
                  } else {
                    nextState = {
                      ...cur,
                      slots: remainingSlots,
                    };
                  }

                  if (isDeletingActiveSession) {
                    syncCardSessionStores(nextState.world, {});
                    const delSlotSessionKey = getMemorySessionKey(cur);
                    handleStopMemoryBackfill();
                    bumpMemorySessionEpoch(delSlotSessionKey);
                    bumpMemorySessionEpoch(getMemorySessionKey(nextState));
                    rollbackMemoryExtrasCacheToPage(
                      delSlotSessionKey,
                      0,
                    );
                    void replaceSessionLongTermMemories(delSlotSessionKey, []);
                  }
                  stateRef.current = nextState;
                  lastPersistedFieldsRef.current = extractPersistWatchFields(nextState);
                  setState(nextState);
                  const cleanReason = isDeletingActiveSession
                    ? 'delete_slot_clean'
                    : 'delete_slot';
                  setAutoSaveStatus({
                    lastSavedAt: Date.now(),
                    lastReason: cleanReason,
                    backend: 'idb+ls',
                    turnCount: nextState.turns.length,
                    worldName: nextState.world?.name || '',
                    tiered: false,
                  });
                  void clearAndWriteCleanAutoSave(nextState, cleanReason);
                  showBanner(
                    isDeletingActiveSession
                      ? `Đã xóa save "${deletedSlot.name || 'Slot'}" và dọn sạch phiên đang mở + Auto-Save.`
                      : `Đã xóa save "${deletedSlot.name || 'Slot'}" và cập nhật sạch Auto-Save.`,
                  );
                }}
              />
            )}
            </Suspense>
            </LazyViewErrorBoundary>
          </main>
        </div>
      )}

      {/* Floating Restore Bottom Nav Button */}
      {showFloatingRestoreNav && (
        <button
          type="button"
          onClick={() =>
            setState((prev) => ({ ...prev, hideBottomNav: false }))
          }
          className="fixed right-3.5 z-40 min-h-[42px] rounded-xl bg-[#162236] px-3.5 text-xs font-semibold text-amber-200 ring-1 ring-inset ring-amber-400/35 transition-transform hover:bg-[#1e2d46] active:scale-[0.98]"
          style={{ bottom: 'calc(14px + var(--safe-b))' }}
        >
          Hiện thanh mục
        </button>
      )}

      {/* Fixed Bottom Navigation (System Config Tabs Only) */}
      {!isBottomNavHidden && (
        <nav
          aria-label="Điều hướng cấu hình hệ thống"
          className={`ark-nav-surface [backdrop-filter:none] [-webkit-backdrop-filter:none] bg-[#0d1524]/98 fixed bottom-0 left-0 right-0 z-40 grid ${
            effectiveBottomNavItems.length === 5 ? 'grid-cols-5' : 'grid-cols-4'
          } border-t px-1.5 pt-1.5`}
          style={{
            height: 'calc(var(--nav-h) + var(--safe-b))',
            paddingBottom: 'var(--safe-b)',
          }}
        >
          {effectiveBottomNavItems.map((item) => {
            const Icon = item.icon;
            const active = state.activeView === item.id;
            const isReturnStoryItem = item.id === 'chat';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => goView(item.id)}
                className={`flex min-h-[46px] min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[11px] font-semibold transition-colors ${
                  active
                    ? 'bg-sky-400/14 text-sky-300'
                    : isReturnStoryItem
                      ? 'bg-sky-500/10 text-sky-200 hover:bg-sky-500/20 hover:text-white'
                      : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active || isReturnStoryItem ? 'text-sky-300' : ''
                  }`}
                />
                <span className="max-w-full truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}

      {/* Cross-platform Mobile / Fallback Image Save Modal */}
      {imageSaveFallback && (
        <Suspense fallback={null}>
          <ImageSaveModal
            payload={imageSaveFallback}
            onClose={closeImageSaveFallback}
            onNotify={showBanner}
          />
        </Suspense>
      )}

      {/* Direct Save-Wide Main Character Switch Modal */}
      {switchMcModalOpen && (
        <Suspense fallback={null}>
          <SwitchMainCharacterModal
            open={switchMcModalOpen}
            currentName={
              (state.player?.renamedAt ? state.player?.name : '') ||
              activeBoundCompanion?.mc?.name ||
              state.player?.name ||
              ''
            }
            currentRole={
              state.player?.role || activeBoundCompanion?.mc?.originRole || ''
            }
            currentAppearance={
              state.player?.description || activeBoundCompanion?.mc?.appearance || ''
            }
            currentPronoun={
              state.player?.pronoun || activeBoundCompanion?.mc?.pronoun || ''
            }
            previousNames={state.player?.previousNames || []}
            hasActiveSlot={Boolean(state.activeSlotId)}
            onConfirm={handleDirectSwitchMainCharacter}
            onClose={() => setSwitchMcModalOpen(false)}
          />
        </Suspense>
      )}

      {/* In-app Confirmation Modal */}
      {confirmDialog.open && (
        <Suspense fallback={null}>
          <ConfirmModal
            open={confirmDialog.open}
            title={confirmDialog.title}
            message={confirmDialog.message}
            confirmLabel={confirmDialog.confirmLabel}
            cancelLabel={confirmDialog.cancelLabel}
            confirmTone={confirmDialog.confirmTone}
            onConfirm={confirmDialog.onConfirm}
            onCancel={confirmDialog.onCancel}
            onDismiss={() => setConfirmDialog((d) => ({ ...d, open: false }))}
          />
        </Suspense>
      )}

      {/* Global Wallpaper Manager Modal (shared across Lobby, Config, Setup, Preset, Context, Story) */}
      {wallpaperModalOpen && (
        <Suspense fallback={null}>
          <LobbyWallpaperModal
            open={wallpaperModalOpen}
            settings={wallpaperSettings}
            activeSlotId={activeWallpaper.slotId}
            legacyLobbyBgDataUrl={state.lobbyBgDataUrl}
            isUploadingSlot={uploadingWallpaperSlot}
            uploadError={wallpaperUploadError}
            onClose={() => setWallpaperModalOpen(false)}
            onSelectSlot={handleSelectWallpaperSlot}
            onUploadForSlot={(slotId, file) =>
              void handleUploadWallpaperForSlot(slotId, file)
            }
            onApplyImageUrl={handleApplyWallpaperUrl}
            onResetSlot={handleResetWallpaperSlot}
            onResetAllToDefault={handleResetAllWallpapersToDefault}
            onChangeOverlayOpacity={handleChangeWallpaperOverlayOpacity}
          />
        </Suspense>
      )}
      {/* SillyTavern Character Card Initialization & Player Creator Modal */}
      {(importCardModalOpen || pendingCharacterCard) && (
        <Suspense fallback={null}>
          <ImportCharacterCardModal
            open={importCardModalOpen || Boolean(pendingCharacterCard)}
            card={pendingCharacterCard}
            onPickFile={triggerPickCharacterCardFile}
            onCardLoaded={(loadedCard) => {
              setPendingCharacterCard(loadedCard);
              setImportCardModalOpen(true);
            }}
            onCancel={() => {
              setPendingCharacterCard(null);
              setImportCardModalOpen(false);
            }}
            onConfirm={handleConfirmImportCharacterCard}
          />
        </Suspense>
      )}
    </div>
  );
}

interface GlobalWallpaperLayerProps {
  imageUrl?: string;
  isLobby: boolean;
  overlayRatio: number;
  onImageError: () => void;
}

const GlobalWallpaperLayer = memo(function GlobalWallpaperLayer({
  imageUrl,
  isLobby,
  overlayRatio,
  onImageError,
}: GlobalWallpaperLayerProps) {
  const [isLandscapeImg, setIsLandscapeImg] = useState(false);

  useEffect(() => {
    setIsLandscapeImg(false);
  }, [imageUrl]);

  const activeSrc = imageUrl ?? '';

  return (
    <div
      aria-hidden="true"
      className="app-bg-layer fixed inset-0 z-0 pointer-events-none overflow-hidden select-none bg-[#060913]"
      style={
        activeSrc
          ? undefined
          : {
              backgroundColor: '#060913',
            }
      }
    >
      {/* Ambient blurred side wings on wide screens (PC / Tablet) so portrait artwork never over-zooms */}
      {activeSrc && !isLandscapeImg && (
        <img
          src={activeSrc}
          alt=""
          decoding="async"
          loading="eager"
          className="hidden h-full w-full scale-105 object-cover object-[center_22%] opacity-20 md:block"
          style={{ objectPosition: 'center 22%' }}
        />
      )}

      {/* Primary artwork layer: natural full-bleed on portrait mobile, centered 2:3 portrait frame on wide PC/Tablet */}
      {activeSrc && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className={
              isLandscapeImg
                ? 'relative h-full w-full'
                : 'relative h-full w-full md:aspect-[2/3] md:h-full md:w-auto md:max-w-[480px] lg:max-w-[520px] md:[mask-image:linear-gradient(to_right,transparent_0%,black_6%,black_94%,transparent_100%)]'
            }
          >
            <img
              src={activeSrc}
              alt=""
              decoding="async"
              loading="eager"
              onLoad={(ev) => {
                const { naturalWidth, naturalHeight } = ev.currentTarget;
                if (naturalWidth > 0 && naturalHeight > 0) {
                  setIsLandscapeImg(naturalWidth > naturalHeight * 1.12);
                }
              }}
              onError={onImageError}
              className="h-full w-full object-cover object-[center_22%]"
              style={{ objectPosition: 'center 22%' }}
            />
          </div>
        </div>
      )}

      {/* Measured contrast scrim: light over upper portrait face, deeper under lower-half logo & menu */}
      <div
        className="absolute inset-0 transition-colors duration-150"
        style={{
          background: isLobby
            ? `linear-gradient(180deg, rgba(0, 0, 0, ${Math.min(
                0.7,
                overlayRatio * 0.78,
              ).toFixed(3)}) 0%, rgba(0, 0, 0, ${(
                overlayRatio * 0.28
              ).toFixed(3)}) 32%, rgba(0, 0, 0, ${(
                overlayRatio * 0.72
              ).toFixed(3)}) 62%, rgba(0, 0, 0, ${Math.min(
                0.9,
                overlayRatio * 1.34,
              ).toFixed(3)}) 100%)`
            : `linear-gradient(180deg, rgba(5, 10, 22, ${Math.min(
                0.9,
                0.42 + overlayRatio * 0.52,
              ).toFixed(3)}) 0%, rgba(7, 13, 27, ${Math.min(
                0.88,
                0.34 + overlayRatio * 0.56,
              ).toFixed(3)}) 50%, rgba(5, 10, 22, ${Math.min(
                0.92,
                0.48 + overlayRatio * 0.5,
              ).toFixed(3)}) 100%)`,
        }}
      />
    </div>
  );
});

interface AppTopBarProps {
  activeView: ViewName;
  isChatView: boolean;
  isDataView: boolean;
  isSystemConfigView: boolean;
  canReturnToStory: boolean;
  currentStoryPageDisplay: number;
  turnCount: number;
  currentPage: number;
  saveSlotConfirmed: boolean;
  confirmDialogOpen: boolean;
  onGoView: (viewName: ViewName) => void;
  onSaveSlot: () => void;
  onSelectStoryPage: (pageIdx: number) => void;
  onOpenWallpaperModal: () => void;
}

const AppTopBar = memo(function AppTopBar({
  activeView,
  isChatView,
  isDataView,
  isSystemConfigView,
  canReturnToStory,
  currentStoryPageDisplay,
  turnCount,
  currentPage,
  saveSlotConfirmed,
  confirmDialogOpen,
  onGoView,
  onSaveSlot,
  onSelectStoryPage,
  onOpenWallpaperModal,
}: AppTopBarProps) {
  const [quickMenuOpen, setQuickMenuOpen] = useState(false);
  const [pagePickerOpen, setPagePickerOpen] = useState(false);
  const quickMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!quickMenuOpen) {
      setPagePickerOpen(false);
      return;
    }
    const handlePointerDown = (ev: PointerEvent) => {
      if (
        quickMenuRef.current &&
        !quickMenuRef.current.contains(ev.target as Node)
      ) {
        setQuickMenuOpen(false);
        setPagePickerOpen(false);
      }
    };
    const handleKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        setQuickMenuOpen(false);
        setPagePickerOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown, true);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, true);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [quickMenuOpen]);

  useEffect(() => {
    setQuickMenuOpen(false);
    setPagePickerOpen(false);
  }, [activeView, confirmDialogOpen]);

  const activeQuickMenuItems = useMemo(() => {
    const baseItems = isSystemConfigView
      ? SYSTEM_QUICK_MENU_ITEMS
      : SESSION_QUICK_MENU_ITEMS;
    if (!canReturnToStory) return baseItems;
    return [
      {
        id: 'chat' as ViewName,
        label:
          currentStoryPageDisplay > 0
            ? `Quay lại Truyện (Trang ${currentStoryPageDisplay})`
            : 'Quay lại Truyện',
      },
      ...baseItems,
    ];
  }, [canReturnToStory, currentStoryPageDisplay, isSystemConfigView]);

  return (
    <header
      className={`ark-nav-surface ${
        isChatView
          ? 'relative border-slate-800 bg-slate-950 md:bg-[#101829]/98'
          : 'sticky top-2'
      } z-[80] mb-3.5 flex flex-wrap items-center justify-between gap-2 overflow-visible rounded-2xl border px-3 py-2.5 sm:px-3.5`}
    >
      <div className="flex shrink-0 items-center">
        <button
          type="button"
          onClick={() => {
            setQuickMenuOpen(false);
            onGoView('lobby');
          }}
          aria-label="Ark Lite — Về Sảnh chính"
          title={`Ark Lite — ${VIEW_LABELS[activeView]} (Về Sảnh chính)`}
          className="flex h-[38px] w-[38px] shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-800 bg-slate-900 transition-colors hover:border-amber-200/65 active:scale-[0.97] md:border-amber-200/40 md:bg-gradient-to-br md:from-[#233252] md:via-[#17223a] md:to-[#111a2e]"
        >
          <svg
            viewBox="0 0 40 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="block h-full w-full"
          >
            <defs>
              <linearGradient
                id="arkLiteGlyphGrad"
                x1="6"
                y1="6"
                x2="34"
                y2="34"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#fff6cf" />
                <stop offset="52%" stopColor="#efd07c" />
                <stop offset="100%" stopColor="#d4a448" />
              </linearGradient>
              <linearGradient
                id="arkLiteRuleGrad"
                x1="8"
                y1="26"
                x2="32"
                y2="26"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#f5da88" stopOpacity="0" />
                <stop offset="50%" stopColor="#f5da88" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M20 5.5L22.2 8.2L20 10.2L17.8 8.2L20 5.5Z"
              fill="url(#arkLiteGlyphGrad)"
              fillOpacity="0.94"
            />
            <text
              x="20"
              y="22.8"
              textAnchor="middle"
              fill="url(#arkLiteGlyphGrad)"
              fontSize="11.5"
              fontWeight="800"
              fontFamily="'Playfair Display', Georgia, serif"
              letterSpacing="0.5"
            >
              ARK
            </text>
            <line
              x1="8"
              y1="26"
              x2="32"
              y2="26"
              stroke="url(#arkLiteRuleGrad)"
              strokeWidth="1"
              strokeLinecap="round"
            />
            <text
              x="20"
              y="33.8"
              textAnchor="middle"
              fill="#f3dfad"
              fillOpacity="0.92"
              fontSize="6.5"
              fontWeight="700"
              fontFamily="'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
              letterSpacing="1.4"
            >
              LITE
            </text>
          </svg>
        </button>
      </div>

      <div
        ref={quickMenuRef}
        className="relative z-[85] flex min-w-0 flex-wrap items-center justify-end gap-1.5"
      >
        {!isDataView && (
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={quickMenuOpen}
            onClick={() => setQuickMenuOpen((v) => !v)}
            className={`inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl border px-2.5 sm:px-3 text-xs font-semibold transition-colors active:scale-[0.98] whitespace-nowrap ${
              quickMenuOpen
                ? 'border-sky-400/50 bg-slate-900 text-sky-100 md:bg-sky-500/18'
                : 'border-slate-800 bg-slate-900 text-slate-200 hover:bg-slate-800 hover:text-white md:border-white/[0.08] md:bg-white/[0.055]'
            }`}
          >
            <span>Mục</span>
            <ChevronDown
              className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform duration-150 ${
                quickMenuOpen ? 'rotate-180 text-sky-300' : ''
              }`}
            />
          </button>
        )}

        {isChatView ? (
          <button
            type="button"
            onClick={onSaveSlot}
            title="Lưu nhanh phiên truyện hiện tại vào Slot"
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 text-xs font-semibold text-emerald-200 transition-colors hover:bg-slate-800 hover:text-emerald-100 active:scale-[0.98] whitespace-nowrap md:border-emerald-400/28 md:bg-emerald-500/14"
          >
            {saveSlotConfirmed ? (
              <Check className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
            ) : (
              <Save className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
            )}
            <span>{saveSlotConfirmed ? '✓ Đã lưu' : 'Lưu Slot'}</span>
          </button>
        ) : (
          <>
            {canReturnToStory && (
              <button
                type="button"
                onClick={() => {
                  setQuickMenuOpen(false);
                  onGoView('chat');
                }}
                title="Quay lại thẳng trang truyện đang đọc (giữ nguyên trang và vị trí cuộn)"
                className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border border-sky-400/40 bg-sky-500/20 px-2.5 sm:px-3 text-xs font-semibold text-sky-100 transition-colors hover:bg-sky-500/28 hover:text-white active:scale-[0.98] whitespace-nowrap"
              >
                <ArrowLeft className="h-3.5 w-3.5 shrink-0 text-sky-300" />
                <span className="sm:hidden">Truyện</span>
                <span className="hidden sm:inline">Quay lại Truyện</span>
                {currentStoryPageDisplay > 0 && (
                  <span className="hidden shrink-0 rounded-md bg-sky-400/20 px-1.5 py-0.5 text-[10px] font-bold text-sky-200 tabular-nums sm:inline">
                    Tr. {currentStoryPageDisplay}
                  </span>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setQuickMenuOpen(false);
                onGoView('lobby');
              }}
              title="Về Sảnh chính"
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-2.5 text-xs font-semibold text-slate-200 transition-colors hover:bg-slate-800 hover:text-white active:scale-[0.98] whitespace-nowrap sm:px-3 md:border-white/[0.08] md:bg-white/[0.055]"
            >
              <Home className="h-3.5 w-3.5 shrink-0 text-sky-300" />
              <span className={canReturnToStory ? 'hidden sm:inline' : ''}>
                Về Sảnh
              </span>
            </button>
          </>
        )}

        {quickMenuOpen && !isDataView && (
          <div
            role="menu"
            aria-label="Menu chuyển mục"
            className="absolute right-0 top-[calc(100%+8px)] z-[90] flex min-w-[216px] max-w-[calc(100vw-2rem)] flex-col gap-1 rounded-2xl border border-slate-800 bg-slate-950 p-1.5 md:border-white/[0.12] md:bg-[#182438]"
          >
            {turnCount > 1 && (() => {
              const safePageIdx = clampPageIndex(currentPage, turnCount);
              return (
                <div className="mb-0.5 rounded-xl border border-slate-800 bg-slate-900 px-2.5 py-2 md:border-white/[0.08] md:bg-white/[0.04]">
                  <button
                    type="button"
                    aria-expanded={pagePickerOpen}
                    onClick={() => setPagePickerOpen((prev) => !prev)}
                    className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs font-semibold text-sky-100 transition-colors hover:border-sky-400/50 hover:text-white"
                  >
                    <span className="tabular-nums">
                      Trang {safePageIdx + 1} / {turnCount}
                    </span>
                    <span className="text-[10px] font-medium text-slate-400">
                      {pagePickerOpen ? 'Đóng ▲' : 'Chọn trang ▼'}
                    </span>
                  </button>
                  {pagePickerOpen && (
                    <div
                      role="listbox"
                      aria-label={`Chọn trang truyện (${turnCount} trang)`}
                      className="mt-1.5 max-h-48 space-y-0.5 overflow-y-auto rounded-lg border border-slate-800/90 bg-slate-950/95 p-1"
                    >
                      {Array.from({ length: turnCount }, (_, idx) => {
                        const isActivePage = idx === safePageIdx;
                        return (
                          <button
                            key={idx}
                            type="button"
                            role="option"
                            aria-selected={isActivePage}
                            onClick={() => {
                              onSelectStoryPage(idx);
                              if (activeView !== 'chat') {
                                onGoView('chat');
                              }
                              setPagePickerOpen(false);
                              setQuickMenuOpen(false);
                            }}
                            className={`flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-xs tabular-nums transition-colors ${
                              isActivePage
                                ? 'bg-sky-500/20 font-semibold text-sky-200'
                                : 'font-medium text-slate-300 hover:bg-white/[0.07] hover:text-white'
                            }`}
                          >
                            <span>Trang {idx + 1} / {turnCount}</span>
                            {isActivePage && (
                              <span className="text-[10px] text-sky-300">Hiện tại</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()}
            {activeQuickMenuItems.map((item) => (
              <button
                key={item.id}
                type="button"
                role="menuitem"
                onClick={() => {
                  setQuickMenuOpen(false);
                  onGoView(item.id);
                }}
                className={`min-h-[38px] rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeView === item.id
                    ? 'bg-sky-400/18 text-sky-200'
                    : 'text-slate-200 hover:bg-white/[0.07] hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
            <div className="my-0.5 h-px bg-slate-800" />
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setQuickMenuOpen(false);
                onOpenWallpaperModal();
              }}
              className="flex min-h-[38px] items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/15 hover:text-white whitespace-nowrap"
            >
              <ImageIcon className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
              <span>Ảnh nền &amp; Lớp phủ</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
});
