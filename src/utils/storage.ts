import type {
  AiTaskModelSlots,
  ArkState,
  CharacterPortrait,
  CharacterStartingStats,
  CharacterStateSnapshot,
  ComfyUiNodeMapping,
  ComfyUiWorkflowPreset,
  CompanionProfile,
  ContextConfig,
  FlagshipBranchStatus,
  FlagshipMonthlyReport,
  FlagshipOpeningEvent,
  FlagshipOpeningGuest,
  FlagshipRegionCode,
  FlagshipStoreTier,
  MemoryEntry,
  MemoryManagerConfig,
  PortraitBankConfig,
  PresetGroupId,
  PresetModule,
  ReferenceComparisonResult,
  RelationshipEdgeOverride,
  RelationshipGroup,
  RelationshipGroupKind,
  RelationshipLayerKind,
  RelationshipTone,
  SafetySetting,
  ShowbizAssistantUndoSnapshot,
  ShowbizBankAccountMode,
  ShowbizBankTransaction,
  ShowbizBankTransactionType,
  ShowbizBeefItem,
  ShowbizBeefRound,
  ShowbizBeefRoundKind,
  ShowbizBeefStatus,
  ShowbizBusinessCategory,
  ShowbizBusinessVenture,
  ShowbizCelebrityRelationshipRecord,
  ShowbizContractDeliverable,
  ShowbizContractItem,
  ShowbizContractNegotiationMessage,
  ShowbizContractNegotiationStatus,
  ShowbizContractOfferTerms,
  ShowbizContractPartnerTier,
  ShowbizContractPartnerType,
  ShowbizContractStatus,
  ShowbizCreatorStats,
  ShowbizDistributionPlatform,
  ShowbizDistributionRecord,
  ShowbizEconomyState,
  ShowbizEventInvitation,
  ShowbizEventMilestone,
  ShowbizFameTierId,
  ShowbizFanCommentTone,
  ShowbizFashionProductType,
  ShowbizFixChatMessage,
  ShowbizFlagshipBranch,
  ShowbizInstagramAccountCategory,
  ShowbizInstagramRankEntry,
  ShowbizLyricBarPresetId,
  ShowbizManagerProfile,
  ShowbizMarketAsset,
  ShowbizMarketAssetKind,
  ShowbizMusicChartBoard,
  ShowbizMusicChartEntry,
  ShowbizMusicComment,
  ShowbizMusicCommentReply,
  ShowbizMusicRelease,
  ShowbizMusicReleaseType,
  ShowbizNewsArticle,
  ShowbizNewsCategory,
  ShowbizPhoneApiConfig,
  ShowbizPhoneComment,
  ShowbizPhoneContact,
  ShowbizPhoneGroup,
  ShowbizPhoneMessage,
  ShowbizPhoneNotificationItem,
  ShowbizPhoneNotificationKind,
  ShowbizPhonePost,
  ShowbizPublishedShopProduct,
  ShowbizRapidLikeEvent,
  ShowbizDailyRevenueReleaseItem,
  ShowbizDailyRevenueReport,
  ShowbizDailyRevenueTrackItem,
  ShowbizDailySystemUpdateLog,
  ShowbizDailyUpdateModuleStatus,
  ShowbizReactionCreatorStyle,
  ShowbizRedditComment,
  ShowbizRedditPost,
  ShowbizThreadsMarketTag,
  ShowbizThreadsPost,
  ShowbizThreadsReply,
  ShowbizThreadsReplyTone,
  ShowbizPhoneState,
  ShowbizPortfolioHolding,
  ShowbizRegionId,
  ShowbizReleaseTrackItem,
  ShowbizSpotifyChartEntry,
  ShowbizSpotifyChartId,
  ShowbizSpotifyPlaylist,
  ShowbizSpotifyPlaylistTrack,
  ShowbizStoryChartMilestone,
  ShowbizStoryChartScope,
  ShowbizStudioWavFile,
  ShowbizTrendingCategory,
  ShowbizTrendingItem,
  ShowbizVentureProductItem,
  ShowbizVisualImageMeta,
  ShowbizWallpaperConfig,
  ShowbizWallpaperThemeId,
  ShowbizWardrobeItem,
  ShowbizWardrobeSlot,
  ShowbizXPost,
  ShowbizXPostCategory,
  ShowbizXReply,
  ShowbizYoutubeChannelEntry,
  ShowbizYoutubeCreatorType,
  ShowbizYoutubeReactionVideo,
  SillyTavernPresetPack,
  StoryClockState,
  StoryImageConfig,
  TawaPreset,
  Turn,
  ViewName,
  WorldGenreId,
  WorldInfo,
  WorldLorebookEntry,
} from '../types/ark';
import { normalizeSillyTavernPresetPacks } from './sillyTavernPreset';

const VALID_WARDROBE_SLOTS = new Set<ShowbizWardrobeSlot>([
  'clothing',
  'footwear',
  'eyewear',
  'necklace',
  'watch',
  'jewelry',
  'accessory',
]);

export const PROXY_MAX_TOKENS_STORAGE_KEY = 'ark_lite_proxy_max_tokens';
export const DEFAULT_PROXY_MAX_TOKENS = 8_192;
export const MIN_PROXY_MAX_TOKENS_SLIDER = 1_024;
export const MAX_PROXY_MAX_TOKENS_SLIDER = 32_768;
export const STEP_PROXY_MAX_TOKENS_SLIDER = 512;

export const CONTEXT_SIZE_STORAGE_KEY = 'ark_lite_context_size';
export const DEFAULT_CONTEXT_SIZE_TOKENS = 49_152;
export const MIN_CONTEXT_SIZE_SLIDER = 8_192;
export const MAX_CONTEXT_SIZE_SLIDER = 131_072;
export const MAX_CONTEXT_SIZE_INPUT = 1_048_576;
export const STEP_CONTEXT_SIZE_SLIDER = 2_048;

export const RESPONSE_LENGTH_STORAGE_KEY = 'ark_lite_response_length';
export const DEFAULT_RESPONSE_LENGTH_TOKENS = 8_192;
export const MIN_RESPONSE_LENGTH_SLIDER = 1_024;
export const MAX_RESPONSE_LENGTH_SLIDER = 32_768;
export const MAX_RESPONSE_LENGTH_INPUT = 65_536;
export const STEP_RESPONSE_LENGTH_SLIDER = 512;

export const LONG_PROSE_STORAGE_KEY = 'ark_lite_long_prose_enabled';

export function readStoredLongProseEnabled(): boolean {
  try {
    if (typeof localStorage === 'undefined') return false;
    const raw = localStorage.getItem(LONG_PROSE_STORAGE_KEY);
    return raw === '1' || raw === 'true';
  } catch {
    return false;
  }
}

export function writeStoredLongProseEnabled(enabled: boolean): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(LONG_PROSE_STORAGE_KEY, enabled ? '1' : '0');
  } catch {
    // ignore storage quota / private mode errors
  }
}

function readStoredNumericSetting(key: string): number | undefined {
  try {
    if (typeof localStorage === 'undefined') return undefined;
    const raw = localStorage.getItem(key);
    if (raw === null) return undefined;
    const trimmed = raw.trim();
    if (trimmed === '' || trimmed === '0') return 0;
    const parsed = Number(trimmed);
    if (Number.isFinite(parsed) && parsed > 0) {
      return Math.round(parsed);
    }
    return undefined;
  } catch {
    return undefined;
  }
}

function writeStoredNumericSetting(key: string, value: number | undefined): void {
  try {
    if (typeof localStorage === 'undefined') return;
    if (value === undefined) {
      localStorage.removeItem(key);
      return;
    }
    if (!Number.isFinite(value) || value <= 0) {
      localStorage.setItem(key, '0');
      return;
    }
    localStorage.setItem(key, String(Math.round(value)));
  } catch {
    // ignore storage quota/privacy mode errors
  }
}

export function readStoredProxyMaxTokens(): number | undefined {
  return readStoredNumericSetting(PROXY_MAX_TOKENS_STORAGE_KEY);
}

export function writeStoredProxyMaxTokens(value: number | undefined): void {
  writeStoredNumericSetting(PROXY_MAX_TOKENS_STORAGE_KEY, value);
}

export function readStoredContextSize(): number | undefined {
  return readStoredNumericSetting(CONTEXT_SIZE_STORAGE_KEY);
}

export function writeStoredContextSize(value: number | undefined): void {
  writeStoredNumericSetting(CONTEXT_SIZE_STORAGE_KEY, value);
}

export function readStoredResponseLength(): number | undefined {
  return readStoredNumericSetting(RESPONSE_LENGTH_STORAGE_KEY);
}

export function writeStoredResponseLength(value: number | undefined): void {
  writeStoredNumericSetting(RESPONSE_LENGTH_STORAGE_KEY, value);
}

export function clampContextSizeTokens(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  return Math.min(MAX_CONTEXT_SIZE_INPUT, Math.max(4_096, Math.round(value)));
}

export function clampResponseLengthTokens(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  return Math.min(MAX_RESPONSE_LENGTH_INPUT, Math.max(512, Math.round(value)));
}

export function resolveEffectiveContextSize(
  config?: { contextSize?: number; maxTokens?: number } | null,
): number {
  if (
    typeof config?.contextSize === 'number' &&
    Number.isFinite(config.contextSize) &&
    config.contextSize >= 0
  ) {
    return clampContextSizeTokens(config.contextSize);
  }
  const stored = readStoredContextSize();
  if (stored !== undefined) {
    return clampContextSizeTokens(stored);
  }
  const legacyMax =
    typeof config?.maxTokens === 'number' &&
    Number.isFinite(config.maxTokens) &&
    config.maxTokens > 0
      ? Math.round(config.maxTokens)
      : readStoredProxyMaxTokens();
  if (legacyMax !== undefined && legacyMax >= 65_536) {
    return clampContextSizeTokens(legacyMax);
  }
  return DEFAULT_CONTEXT_SIZE_TOKENS;
}

export function resolveEffectiveResponseLength(
  config?: { responseLength?: number; maxTokens?: number } | null,
): number {
  if (
    typeof config?.responseLength === 'number' &&
    Number.isFinite(config.responseLength) &&
    config.responseLength >= 0
  ) {
    return clampResponseLengthTokens(config.responseLength);
  }
  const stored = readStoredResponseLength();
  if (stored !== undefined) {
    return clampResponseLengthTokens(stored);
  }
  const legacyMax =
    typeof config?.maxTokens === 'number' &&
    Number.isFinite(config.maxTokens) &&
    config.maxTokens >= 0
      ? Math.round(config.maxTokens)
      : readStoredProxyMaxTokens();
  if (legacyMax !== undefined) {
    if (legacyMax <= 0) return 0;
    if (legacyMax <= 16_384) {
      return clampResponseLengthTokens(legacyMax);
    }
  }
  return DEFAULT_RESPONSE_LENGTH_TOKENS;
}

function normalizeMusicCommentReplies(
  rawReplies: unknown,
  now: number,
  prefix = 'sb_yt_rep',
): ShowbizMusicCommentReply[] | undefined {
  if (!Array.isArray(rawReplies) || rawReplies.length === 0) return undefined;
  const cleaned = rawReplies
    .map((rp, rIdx): ShowbizMusicCommentReply | null => {
      if (!rp || typeof rp !== 'object') return null;
      const r = rp as Record<string, unknown>;
      const text = typeof r.text === 'string' ? r.text.trim().slice(0, 380) : '';
      if (!text) return null;
      const tone =
        r.tone === 'fan' ||
        r.tone === 'stan' ||
        r.tone === 'netizen' ||
        r.tone === 'hater' ||
        r.tone === 'critic' ||
        r.tone === 'npc'
          ? r.tone
          : 'netizen';
      return {
        id:
          typeof r.id === 'string' && r.id.trim()
            ? r.id.trim().slice(0, 120)
            : `${prefix}_${rIdx}_${now}`,
        authorName:
          typeof r.authorName === 'string' && r.authorName.trim()
            ? r.authorName.trim().slice(0, 56)
            : 'Khán giả',
        authorHandle:
          typeof r.authorHandle === 'string' && r.authorHandle.trim()
            ? r.authorHandle.trim().slice(0, 40)
            : '@viewer',
        tone,
        ...(typeof r.badgeLabel === 'string' && r.badgeLabel.trim()
          ? { badgeLabel: r.badgeLabel.trim().slice(0, 44) }
          : {}),
        ...(r.verified ? { verified: true } : {}),
        ...(r.isArtistOwner ? { isArtistOwner: true } : {}),
        ...(r.isMc ? { isMc: true } : {}),
        ...(r.isStorySynced ? { isStorySynced: true } : {}),
        text,
        likes:
          typeof r.likes === 'number' && Number.isFinite(r.likes)
            ? Math.max(0, Math.round(r.likes))
            : 0,
        ...(r.likedByMc ? { likedByMc: true } : {}),
        createdAt:
          typeof r.createdAt === 'number' && Number.isFinite(r.createdAt)
            ? r.createdAt
            : now,
        ...(typeof r.storyTimeLabel === 'string' && r.storyTimeLabel.trim()
          ? { storyTimeLabel: r.storyTimeLabel.trim().slice(0, 40) }
          : {}),
      };
    })
    .filter((x): x is ShowbizMusicCommentReply => Boolean(x))
    .slice(0, 24);
  return cleaned.length > 0 ? cleaned : undefined;
}
import { normalizeAnimeJourneyHistory } from './animeJourney';
import {
  normalizeCharacterHandle,
  normalizeEquipmentCatalogList,
  normalizeGarageList,
  normalizePersonalAssets,
  normalizeRealEstateList,
} from './characterPreset';
import {
  cleanAndDeduplicateCharacterStates,
  cleanJunkCompanionNpcs,
  cleanJunkPortraitsFromBank,
  isAnimeOrFictionalCharacterName,
  isDateOrTimeJunkName,
  isInvalidNpcPortrait,
  isNonPersonBrandObjectSongOrMetaName,
  isNonPersonCultivationOrWorldTerm,
  isPortraitAutoScannedUnconfirmed,
  isShortCodeOrBracketedJunkName,
  isShortenedTailOfFullNameKey,
  isShowbizStrictNonRealPersonName,
  isSongOrWorkTitleJunkName,
  isStadiumOrVenueJunkName,
  isTechToolOrPlatformJunkName,
  matchPortraitByName,
  normalizeCharacterKey,
  normalizeStrictDedupKey,
  resolveLocalVividNpcProfile,
} from './characterUtils';
import {
  createDefaultStoryClock,
  normalizeStoryClock,
} from './storyClock';
import { normalizeCultivationProfile } from './cultivation';
import {
  ATTACHED_IMAGE_RETENTION_PAGES,
  pruneOldTurnAttachedImages,
  pruneTurnsMapAttachedImages,
} from './mediaMemoryManager';
import {
  compactLongTermMemory,
  createEmptyWorkingScratchpad,
  hasCoreJournalContent,
  hasWorkingScratchpadContent,
  normalizeHierarchicalJournalState,
  sanitizeAutoMemoryBooks,
  sanitizeCoreJournal,
  sanitizeDynamicNpcDossierList,
  sanitizeLongTermShardList,
  sanitizeMemoryEntry,
  stripVectorsFromLongTermShards,
} from './longTermMemory';
import {
  clampChatImageMaxDimension,
  clampChatImageMaxInputMb,
  clampChatImageQuality,
  DEFAULT_CHAT_IMAGE_MAX_DIMENSION,
  DEFAULT_CHAT_IMAGE_MAX_INPUT_MB,
  DEFAULT_CHAT_IMAGE_QUALITY,
} from './chatImageUpload';
import {
  extractPersistableSampleImages,
  normalizeStoryImageConfig,
} from './imageStyles';
import {
  clampPageIndex,
  ensureUniqueTurnIds,
  resolveActiveStoryCompanionKey,
} from './turnSync';
import {
  EMBEDDED_IMAGE_PROMPT_TEMPLATE,
  EMBEDDED_PRESET_SETTINGS,
  applyEmbeddedBuiltinOverridesToDefaults,
  applyEmbeddedPersonalSlotOverrides,
  getEmbeddedCustomPresetModules,
  mergeEmbeddedCustomImageStyles,
  mergeEmbeddedPresetsIntoModules,
  normalizeDeletedEmbeddedIds,
} from './embeddedPresets';

import {
  collectReferencedMediaKeys,
  extractMediaKey,
  getMediaBlob,
  isMediaRef,
  pruneOrphanedMediaBlobs,
} from './mediaMemoryManager';
import { filterWorldLorebookForGenre } from './lorebook';

export const STORAGE_KEY = 'ARK_LITE_AI_STUDIO_V1';
export const BOOT_META_STORAGE_KEY = 'ARK_LITE_BOOT_META_V1';
export const APP_VERSION_STORAGE_KEY = 'ARK_LITE_APP_VERSION_V1';
const APP_VERSION_RELOAD_GUARD_KEY = 'ark_lite_reloaded_for_version';

declare const __APP_VERSION__: string | undefined;

export const APP_VERSION: string =
  typeof __APP_VERSION__ === 'string' && __APP_VERSION__.trim()
    ? __APP_VERSION__.trim()
    : '1.0.0-dev';

export interface LightSlotBootMeta {
  id: string;
  name: string;
  savedAt: string;
  turnCount: number;
  worldName: string;
  genre?: WorldGenreId;
}

export interface LightBootSummary {
  savedAt: number | null;
  reason: string;
  turnCount: number;
  slotCount: number;
  worldName: string;
  worldGenre?: WorldGenreId;
  lastActiveView: ViewName;
  isTieredLocalCache: boolean;
  hadRawData: boolean;
  slotsMeta: LightSlotBootMeta[];
}

export function writeLightBootSummary(
  state: ArkState,
  savedAt: number,
  reason: string,
  tiered: boolean,
): void {
  try {
    if (typeof localStorage === 'undefined') return;
    const slotsMeta: LightSlotBootMeta[] = (state.slots || [])
      .slice(0, 60)
      .map((s) => ({
        id: s.id || '',
        name: (s.name || s.world?.name || 'Save').slice(0, 80),
        savedAt: s.savedAt || '',
        turnCount: Array.isArray(s.turns) ? s.turns.length : 0,
        worldName: (s.world?.name || '').slice(0, 80),
        ...(s.world?.genre ? { genre: s.world.genre } : {}),
      }));
    const summary: LightBootSummary = {
      savedAt,
      reason,
      turnCount: Array.isArray(state.turns) ? state.turns.length : 0,
      slotCount: Array.isArray(state.slots) ? state.slots.length : 0,
      worldName: (state.world?.name || '').slice(0, 100),
      ...(state.world?.genre ? { worldGenre: state.world.genre } : {}),
      lastActiveView: resolvePersistableActiveView(state),
      isTieredLocalCache: Boolean(tiered),
      hadRawData: true,
      slotsMeta,
    };
    localStorage.setItem(BOOT_META_STORAGE_KEY, JSON.stringify(summary));
  } catch {
    // Ignore quota errors for optional boot summary
  }
}

export function readLightBootSummary(): LightBootSummary | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(BOOT_META_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LightBootSummary> | null;
      if (parsed && typeof parsed === 'object') {
        return {
          savedAt:
            typeof parsed.savedAt === 'number' && Number.isFinite(parsed.savedAt)
              ? parsed.savedAt
              : null,
          reason: typeof parsed.reason === 'string' ? parsed.reason : '',
          turnCount:
            typeof parsed.turnCount === 'number' && Number.isFinite(parsed.turnCount)
              ? Math.max(0, Math.floor(parsed.turnCount))
              : 0,
          slotCount:
            typeof parsed.slotCount === 'number' && Number.isFinite(parsed.slotCount)
              ? Math.max(0, Math.floor(parsed.slotCount))
              : 0,
          worldName: typeof parsed.worldName === 'string' ? parsed.worldName : '',
          ...(parsed.worldGenre ? { worldGenre: parsed.worldGenre } : {}),
          lastActiveView:
            typeof parsed.lastActiveView === 'string'
              ? (parsed.lastActiveView as ViewName)
              : 'lobby',
          isTieredLocalCache: Boolean(parsed.isTieredLocalCache),
          hadRawData: Boolean(parsed.hadRawData),
          slotsMeta: Array.isArray(parsed.slotsMeta) ? parsed.slotsMeta : [],
        };
      }
    }
    // Check quickly if legacy main save key exists without JSON.parse on frame 1
    const hasMainKey = localStorage.getItem(STORAGE_KEY) !== null;
    if (!hasMainKey) return null;
    return {
      savedAt: null,
      reason: 'init',
      turnCount: 0,
      slotCount: 0,
      worldName: '',
      lastActiveView: 'lobby',
      isTieredLocalCache: false,
      hadRawData: true,
      slotsMeta: [],
    };
  } catch {
    return null;
  }
}

export async function checkAppVersionAndCleanStaleCaches(): Promise<{
  updated: boolean;
  previousVersion: string | null;
  currentVersion: string;
  reloading: boolean;
}> {
  const currentVersion = APP_VERSION;
  try {
    if (typeof localStorage === 'undefined') {
      return {
        updated: false,
        previousVersion: null,
        currentVersion,
        reloading: false,
      };
    }
    const previousVersion = localStorage.getItem(APP_VERSION_STORAGE_KEY);
    if (!previousVersion) {
      localStorage.setItem(APP_VERSION_STORAGE_KEY, currentVersion);
      return {
        updated: false,
        previousVersion: null,
        currentVersion,
        reloading: false,
      };
    }
    if (previousVersion === currentVersion) {
      return {
        updated: false,
        previousVersion,
        currentVersion,
        reloading: false,
      };
    }

    // New build version detected: clear stale browser asset caches & service workers
    // WITHOUT touching localStorage save keys or IndexedDB save/media vaults.
    try {
      if (typeof caches !== 'undefined' && typeof caches.keys === 'function') {
        const cacheNames = await caches.keys();
        await Promise.all(cacheNames.map((name) => caches.delete(name)));
      }
    } catch {
      // Ignore CacheStorage errors in restricted iframes
    }

    try {
      if (
        typeof navigator !== 'undefined' &&
        'serviceWorker' in navigator &&
        typeof navigator.serviceWorker.getRegistrations === 'function'
      ) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((reg) => reg.unregister().catch(() => false)));
      }
    } catch {
      // Ignore SW errors
    }

    localStorage.setItem(APP_VERSION_STORAGE_KEY, currentVersion);

    const isDevBuild = currentVersion.endsWith('-dev');
    let reloading = false;
    if (!isDevBuild && typeof window !== 'undefined') {
      try {
        const alreadyReloaded =
          sessionStorage.getItem(APP_VERSION_RELOAD_GUARD_KEY) === currentVersion;
        if (!alreadyReloaded) {
          sessionStorage.setItem(APP_VERSION_RELOAD_GUARD_KEY, currentVersion);
          reloading = true;
          window.location.reload();
        }
      } catch {
        // Ignore sessionStorage restrictions
      }
    }

    return {
      updated: true,
      previousVersion,
      currentVersion,
      reloading,
    };
  } catch {
    return {
      updated: false,
      previousVersion: null,
      currentVersion,
      reloading: false,
    };
  }
}

export const DEFAULT_SAFETY: SafetySetting[] = [
  { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
  { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
  { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
  { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
];

export const DEFAULT_PREFILL = '<thinking>1. [SYSTEM BOOT & RESOURCE LOADING]';

export const DEFAULT_CUSTOM_IMAGE_JSON_TEMPLATE = `{
  "prompt": "{{prompt}}",
  "negative_prompt": "{{negative_prompt}}",
  "width": 832,
  "height": 1216
}`;

export const DEFAULT_LATENT_ENDPOINT =
  'https://latent.moe/api/novelai/ai/generate-image';
export const DEFAULT_LATENT_NATIVE_ENDPOINT = 'https://latent.moe/api/generate';
export const DEFAULT_LATENT_KEYS_URL = 'https://latent.moe/dashboard/keys';
export const DEFAULT_LATENT_MODEL = 'nai-diffusion-4-5-full';
export const DEFAULT_LATENT_SIZE = '920x1536';
export const WUXIA_XIANXIA_3D_DONGHUA_STYLE_BLOCK =
  'wuxia, chinese style, Chinese 3D Donghua, Tencent video animation style, (mortal cultivation style:3), {masterpiece, best quality, very aesthetic:1.15}, {3D, realistic, photorealistic:1.1}, artist:bm94199, artist:yueko (jiayue wu), artist:ruanjia, {cinematic lighting, volumetric lighting, soft shadows, depth of field, bokeh:1.1}';
export const WUXIA_XIANXIA_3D_DONGHUA_FEMALE_REFINEMENT_TAGS =
  'delicate facial features, gentle lighting, {east asian face, chinese facial features, v-shaped jaw, slim face, delicate jawline:1.2}, {slim body, slender figure, slim waist, narrow waist, lean body, delicate frame, soft curves, small waist, slender torso, pale skin, delicate collarbone:1.25}';
export const WUXIA_XIANXIA_3D_DONGHUA_MALE_REFINEMENT_TAGS =
  'handsome east asian man, masculine chinese facial features, defined jawline, straight brows, poised athletic martial build, gentle lighting';
export const WUXIA_XIANXIA_3D_DONGHUA_QUALITY_TAGS =
  WUXIA_XIANXIA_3D_DONGHUA_STYLE_BLOCK;
export const WUXIA_XIANXIA_3D_DONGHUA_SCENERY_TAGS =
  WUXIA_XIANXIA_3D_DONGHUA_STYLE_BLOCK;
export const WUXIA_XIANXIA_3D_DONGHUA_SEEDREAM_CUES =
  'wuxia, chinese style, Chinese 3D Donghua, Tencent video animation style, mortal cultivation style, photorealistic 3D CG rendering, cinematic volumetric lighting, soft shadows, depth of field, bokeh';
export const WUXIA_XIANXIA_3D_DONGHUA_SEEDREAM_FEMALE_CUES =
  'graceful slender East Asian woman, delicate Chinese facial features, slim refined jawline, gentle lighting';
export const WUXIA_XIANXIA_3D_DONGHUA_SEEDREAM_MALE_CUES =
  'handsome masculine East Asian man, sharp Chinese facial features, defined jawline, composed athletic martial build, gentle lighting';
export const DEFAULT_LATENT_POSITIVE_PREFIX =
  WUXIA_XIANXIA_3D_DONGHUA_STYLE_BLOCK;
export const DEFAULT_LATENT_NEGATIVE_PROMPT =
  'lowres, bad anatomy, bad hands, text, error, missing fingers, extra digit, fewer digits, cropped, worst quality, low quality, normal quality, jpeg artifacts, signature, watermark, username, blurry, artist name, deformed face, disfigured, extra limbs, fused fingers, ugly, muddy shadows, dark obscured face, flat 2d';
export const DEFAULT_LATENT_STEPS = 16;
export const DEFAULT_LATENT_SCALE = 5.5;
export const DEFAULT_LATENT_SAMPLER = 'k_euler_ancestral';
export const DEFAULT_LATENT_NOISE_SCHEDULE = 'native';

export const DEFAULT_STORY_IMAGE_CONFIG: StoryImageConfig = {
  enabled: false,
  autoGenerate: false,
  targetMode: 'scene',
  selectedNpcId: '',
  customSubject: '',
  stylePreset: 'live_action_cinema',
  size: '',
  cameraAngle: 'auto',
  customStyles: mergeEmbeddedCustomImageStyles([]),
  sampleImages: {},
  promptTemplate: EMBEDDED_IMAGE_PROMPT_TEMPLATE,
  imageCount: 1,
  maxImagesPerTurn: 3,
  enabledPositions: ['opening', 'middle', 'ending'],
  preferClearFaceSolo: true,
  lockAvatarIdentity: true,
  applyComparisonToPrompt: true,
  imageGridMode: 'single',
  imageGenerationMode: 'scene',
  deletedEmbeddedStyleIds: [],
};

export function createDefaultMemoryConfig(
  overrides?: Partial<
    Pick<
      MemoryManagerConfig,
      | 'enabled'
      | 'autoMemory'
      | 'autoStateTracker'
      | 'autoRollingSummary'
      | 'storyClock'
      | 'cultivation'
    >
  >,
): MemoryManagerConfig {
  const normalizedCultivation = overrides?.cultivation
    ? normalizeCultivationProfile(overrides.cultivation)
    : undefined;
  return {
    enabled: overrides?.enabled ?? true,
    autoMemory: overrides?.autoMemory ?? true,
    autoStateTracker: overrides?.autoStateTracker ?? false,
    autoRollingSummary: overrides?.autoRollingSummary ?? true,
    entries: [],
    characterStates: [],
    rollingSummary: {
      content: '',
      summarizedUpToTurn: 0,
      updatedAt: 0,
    },
    storyClock: overrides?.storyClock
      ? normalizeStoryClock(overrides.storyClock)
      : createDefaultStoryClock(),
    workingScratchpad: createEmptyWorkingScratchpad(0),
    workingScratchpadByPage: {},
    microSummaries: [],
    macroSummaries: [],
    journalLastSummarizedPage: 0,
    longTermShards: [],
    npcDossiers: [],
    ...(normalizedCultivation ? { cultivation: normalizedCultivation } : {}),
  };
}

export function normalizeMemoryConfig(raw: unknown): MemoryManagerConfig {
  const base = createDefaultMemoryConfig();
  if (!raw || typeof raw !== 'object') return base;
  const rec = raw as Record<string, unknown>;
  const validCategories = new Set([
    'event',
    'relationship',
    'promise',
    'timeline',
    'detail',
  ]);
  const validSources = new Set(['ai', 'local', 'manual', 'compacted']);

  const entries: MemoryEntry[] = Array.isArray(rec.entries)
    ? rec.entries
        .filter((e) => e && typeof e === 'object')
        .map((e, idx) => {
          const item = e as Record<string, unknown>;
          const cat = String(item.category || 'event');
          const rawImp = Number(item.importance);
          const rawSource = String(item.source || '');
          const baseEntry: MemoryEntry = {
            id:
              typeof item.id === 'string' && item.id
                ? item.id
                : `mem_${Date.now()}_${idx}`,
            title: String(item.title || 'Ký ức').trim(),
            content: String(item.content || '').trim(),
            category: (validCategories.has(cat)
              ? cat
              : 'event') as MemoryEntry['category'],
            ...(typeof item.turnIndex === 'number' &&
            Number.isFinite(item.turnIndex)
              ? { turnIndex: item.turnIndex }
              : {}),
            pinned: Boolean(item.pinned),
            ...(Array.isArray(item.entities)
              ? { entities: item.entities.map((v) => String(v || '')) }
              : {}),
            ...(rawImp === 1 || rawImp === 2 || rawImp === 3
              ? { importance: rawImp as 1 | 2 | 3 }
              : {}),
            ...(Array.isArray(item.keywords)
              ? { keywords: item.keywords.map((v) => String(v || '')) }
              : {}),
            ...(validSources.has(rawSource)
              ? { source: rawSource as MemoryEntry['source'] }
              : {}),
            updatedAt:
              typeof item.updatedAt === 'number' &&
              Number.isFinite(item.updatedAt)
                ? item.updatedAt
                : Date.now(),
          };
          return sanitizeMemoryEntry(baseEntry);
        })
        .filter((e) => e.title || e.content)
    : [];

  const rawCharacterStates: CharacterStateSnapshot[] = Array.isArray(
    rec.characterStates,
  )
    ? rec.characterStates
        .filter((s) => s && typeof s === 'object')
        .map((s, idx) => {
          const item = s as Record<string, unknown>;
          return {
            id:
              typeof item.id === 'string' && item.id
                ? item.id
                : `st_${Date.now()}_${idx}`,
            name: String(item.name || 'Nhân vật').trim(),
            isMc: Boolean(item.isMc),
            location: String(item.location || '').trim(),
            mood: String(item.mood || '').trim(),
            status: String(item.status || '').trim(),
            ...(typeof item.lastTurnIndex === 'number' &&
            Number.isFinite(item.lastTurnIndex)
              ? { lastTurnIndex: item.lastTurnIndex }
              : {}),
            updatedAt:
              typeof item.updatedAt === 'number' &&
              Number.isFinite(item.updatedAt)
                ? item.updatedAt
                : Date.now(),
          };
        })
        .filter((s) => s.name)
    : [];
  const characterStates =
    cleanAndDeduplicateCharacterStates(rawCharacterStates).states;

  const rsRaw =
    rec.rollingSummary && typeof rec.rollingSummary === 'object'
      ? (rec.rollingSummary as Record<string, unknown>)
      : null;

  const normalizedCoreJournal =
    rec.coreJournal && typeof rec.coreJournal === 'object'
      ? sanitizeCoreJournal(rec.coreJournal as Record<string, unknown>)
      : undefined;
  const normalizedBooks = Array.isArray(rec.memoryBooks)
    ? sanitizeAutoMemoryBooks(rec.memoryBooks)
    : undefined;
  const normalizedBooksLastTurn =
    typeof rec.memoryBooksLastTurn === 'number' &&
    Number.isFinite(rec.memoryBooksLastTurn)
      ? Math.max(0, Math.floor(rec.memoryBooksLastTurn))
      : undefined;
  const normalizedChronicleLog = Array.isArray(rec.chronicleLog)
    ? rec.chronicleLog.map((s) => String(s || '').trim()).filter(Boolean)
    : undefined;
  const normalizedChronicleLastTurn =
    typeof rec.chronicleLastSummarizedTurn === 'number' &&
    Number.isFinite(rec.chronicleLastSummarizedTurn)
      ? Math.max(0, Math.floor(rec.chronicleLastSummarizedTurn))
      : undefined;
  const hierarchical = normalizeHierarchicalJournalState(
    rec as unknown as Partial<MemoryManagerConfig>,
  );
  const normalizedLongTermShards = Array.isArray(rec.longTermShards)
    ? stripVectorsFromLongTermShards(
        sanitizeLongTermShardList(rec.longTermShards),
      )
    : undefined;
  const normalizedNpcDossiers = Array.isArray(rec.npcDossiers)
    ? sanitizeDynamicNpcDossierList(rec.npcDossiers)
    : undefined;

  const normalized: MemoryManagerConfig = {
    enabled: typeof rec.enabled === 'boolean' ? rec.enabled : base.enabled,
    autoMemory:
      typeof rec.autoMemory === 'boolean' ? rec.autoMemory : base.autoMemory,
    autoStateTracker:
      typeof rec.autoStateTracker === 'boolean'
        ? rec.autoStateTracker
        : base.autoStateTracker,
    autoRollingSummary:
      typeof rec.autoRollingSummary === 'boolean'
        ? rec.autoRollingSummary
        : base.autoRollingSummary,
    entries,
    characterStates,
    rollingSummary: {
      content: rsRaw ? String(rsRaw.content || '') : '',
      summarizedUpToTurn:
        rsRaw &&
        typeof rsRaw.summarizedUpToTurn === 'number' &&
        Number.isFinite(rsRaw.summarizedUpToTurn)
          ? Math.max(0, Math.floor(rsRaw.summarizedUpToTurn))
          : 0,
      updatedAt:
        rsRaw &&
        typeof rsRaw.updatedAt === 'number' &&
        Number.isFinite(rsRaw.updatedAt)
          ? rsRaw.updatedAt
          : 0,
    },
    ...(normalizedChronicleLog?.length
      ? { chronicleLog: normalizedChronicleLog }
      : {}),
    ...(typeof normalizedChronicleLastTurn === 'number'
      ? { chronicleLastSummarizedTurn: normalizedChronicleLastTurn }
      : {}),
    ...(normalizedCoreJournal &&
    (hasCoreJournalContent(normalizedCoreJournal) ||
      (normalizedCoreJournal.lastUpdatedTurn || 0) > 0)
      ? { coreJournal: normalizedCoreJournal }
      : {}),
    ...(normalizedBooks?.length ? { memoryBooks: normalizedBooks } : {}),
    ...(typeof normalizedBooksLastTurn === 'number' && normalizedBooksLastTurn > 0
      ? { memoryBooksLastTurn: normalizedBooksLastTurn }
      : {}),
    workingScratchpad: hierarchical.workingScratchpad,
    workingScratchpadByPage: hierarchical.workingScratchpadByPage,
    microSummaries: hierarchical.microSummaries,
    macroSummaries: hierarchical.macroSummaries,
    journalLastSummarizedPage: hierarchical.journalLastSummarizedPage,
    longTermShards: normalizedLongTermShards || [],
    npcDossiers: normalizedNpcDossiers || [],
    storyClock: normalizeStoryClock(rec.storyClock),
    ...(rec.cultivation
      ? { cultivation: normalizeCultivationProfile(rec.cultivation) }
      : {}),
  };

  return compactLongTermMemory(normalized).memory;
}

export function createDefaultPortraitBank(
  overrides?: Partial<
    Pick<
      PortraitBankConfig,
      'autoGenerateOnAppear' | 'maxAutoPerTurn' | 'includeMcAuto'
    >
  >,
): PortraitBankConfig {
  return {
    autoGenerateOnAppear: overrides?.autoGenerateOnAppear ?? false,
    maxAutoPerTurn:
      typeof overrides?.maxAutoPerTurn === 'number' &&
      overrides.maxAutoPerTurn >= 1 &&
      overrides.maxAutoPerTurn <= 3
        ? Math.floor(overrides.maxAutoPerTurn)
        : 1,
    includeMcAuto: overrides?.includeMcAuto ?? false,
    portraits: [],
  };
}

export function normalizePortraitBank(raw: unknown): PortraitBankConfig {
  const base = createDefaultPortraitBank();
  if (!raw || typeof raw !== 'object') return base;
  const rec = raw as Record<string, unknown>;

  const portraits: CharacterPortrait[] = Array.isArray(rec.portraits)
    ? rec.portraits
        .filter((p) => p && typeof p === 'object')
        .map((p, idx) => {
          const item = p as Record<string, unknown>;
          return {
            id:
              typeof item.id === 'string' && item.id
                ? item.id
                : `port_${Date.now()}_${idx}`,
            name: String(item.name || '').trim(),
            role: String(item.role || '').trim(),
            ...(typeof item.age === 'string' && item.age.trim()
              ? { age: item.age.trim() }
              : {}),
            ...(typeof item.birthday === 'string' && item.birthday.trim()
              ? { birthday: item.birthday.trim() }
              : {}),
            ...(typeof item.fashionStyle === 'string' && item.fashionStyle.trim()
              ? { fashionStyle: item.fashionStyle.trim() }
              : {}),
            appearance: String(item.appearance || '').trim(),
            ...(typeof item.referenceImageData === 'string' &&
            item.referenceImageData.trim()
              ? { referenceImageData: item.referenceImageData.trim() }
              : {}),
            ...(() => {
              if (!item.identityLock || typeof item.identityLock !== 'object') {
                return {};
              }
              const lockRec = item.identityLock as Record<string, unknown>;
              const cleanStr = (v: unknown, max = 260) =>
                typeof v === 'string' && v.trim()
                  ? v.trim().slice(0, max)
                  : undefined;
              const normalizedLock = {
                ...(cleanStr(lockRec.gender, 40)
                  ? { gender: cleanStr(lockRec.gender, 40) }
                  : {}),
                ...(cleanStr(lockRec.facialFeatures, 240)
                  ? { facialFeatures: cleanStr(lockRec.facialFeatures, 240) }
                  : {}),
                ...(cleanStr(lockRec.hairstyle, 180)
                  ? { hairstyle: cleanStr(lockRec.hairstyle, 180) }
                  : {}),
                ...(cleanStr(lockRec.signatureStyle, 180)
                  ? { signatureStyle: cleanStr(lockRec.signatureStyle, 180) }
                  : {}),
                ...(cleanStr(lockRec.fixedTags, 320)
                  ? { fixedTags: cleanStr(lockRec.fixedTags, 320) }
                  : {}),
              };
              return Object.keys(normalizedLock).length > 0
                ? { identityLock: normalizedLock }
                : {};
            })(),
            ...(typeof item.avatarVisualLock === 'string' &&
            item.avatarVisualLock.trim()
              ? { avatarVisualLock: item.avatarVisualLock.trim().slice(0, 320) }
              : {}),
            ...(typeof item.avatarLockSourceSig === 'string' &&
            item.avatarLockSourceSig.trim()
              ? { avatarLockSourceSig: item.avatarLockSourceSig.trim() }
              : {}),
            ...(item.lastReferenceComparison &&
            typeof item.lastReferenceComparison === 'object'
              ? {
                  lastReferenceComparison:
                    item.lastReferenceComparison as ReferenceComparisonResult,
                }
              : {}),
            ...(typeof item.lastAppliedComparisonPatch === 'string' &&
            item.lastAppliedComparisonPatch.trim()
              ? {
                  lastAppliedComparisonPatch:
                    item.lastAppliedComparisonPatch.trim().slice(0, 320),
                }
              : {}),
            ...(typeof item.personality === 'string' && item.personality.trim()
              ? { personality: item.personality.trim() }
              : {}),
            ...(typeof item.relationships === 'string' &&
            item.relationships.trim()
              ? { relationships: item.relationships.trim() }
              : {}),
            ...(typeof item.signature === 'string' && item.signature.trim()
              ? { signature: item.signature.trim() }
              : {}),
            ...(typeof item.currentLocation === 'string' &&
            item.currentLocation.trim()
              ? { currentLocation: item.currentLocation.trim().slice(0, 180) }
              : {}),
            ...(typeof item.privateSecret === 'string' &&
            item.privateSecret.trim()
              ? { privateSecret: item.privateSecret.trim().slice(0, 320) }
              : {}),
            ...(typeof item.appearanceManual === 'boolean'
              ? { appearanceManual: item.appearanceManual }
              : {}),
            ...(typeof item.profileManual === 'boolean'
              ? { profileManual: item.profileManual }
              : {}),
            ...(typeof item.pinned === 'boolean'
              ? { pinned: item.pinned }
              : {}),
            ...(typeof item.aiAutoEnrichLocked === 'boolean'
              ? { aiAutoEnrichLocked: item.aiAutoEnrichLocked }
              : {}),
            isMc: Boolean(item.isMc),
            ...(typeof item.npcId === 'string' && item.npcId
              ? { npcId: item.npcId }
              : {}),
            ...(typeof item.imageData === 'string' && item.imageData
              ? { imageData: item.imageData }
              : {}),
            ...(typeof item.prompt === 'string' && item.prompt
              ? { prompt: item.prompt }
              : {}),
            ...(typeof item.customPrompt === 'string' && item.customPrompt.trim()
              ? { customPrompt: item.customPrompt.trim().slice(0, 2400) }
              : {}),
            ...(typeof item.useSceneContextInPortrait === 'boolean'
              ? { useSceneContextInPortrait: item.useSceneContextInPortrait }
              : {}),
            ...(typeof item.contextSnippet === 'string' &&
            item.contextSnippet.trim()
              ? { contextSnippet: item.contextSnippet.trim().slice(0, 360) }
              : {}),
            ...(typeof item.lastSeenTurnIndex === 'number' &&
            Number.isFinite(item.lastSeenTurnIndex)
              ? { lastSeenTurnIndex: item.lastSeenTurnIndex }
              : {}),
            ...(typeof item.autoGenerated === 'boolean'
              ? { autoGenerated: item.autoGenerated }
              : {}),
            updatedAt:
              typeof item.updatedAt === 'number' &&
              Number.isFinite(item.updatedAt)
                ? item.updatedAt
                : Date.now(),
          };
        })
        .filter((p) => p.name)
    : [];

  const maxAutoRaw =
    typeof rec.maxAutoPerTurn === 'number' &&
    Number.isFinite(rec.maxAutoPerTurn)
      ? Math.min(3, Math.max(1, Math.floor(rec.maxAutoPerTurn)))
      : base.maxAutoPerTurn;

  const validGroupKinds = new Set<RelationshipGroupKind>([
    'family',
    'close_circle',
    'faction',
  ]);
  const validTones = new Set<RelationshipTone>([
    'family',
    'intimate',
    'ally',
    'rival',
    'mystery',
    'neutral',
  ]);
  const validLayers = new Set<RelationshipLayerKind>([
    'family',
    'close_circle',
    'faction',
    'personal',
  ]);

  const relationshipGroups: RelationshipGroup[] = Array.isArray(
    rec.relationshipGroups,
  )
    ? rec.relationshipGroups
        .filter((g) => g && typeof g === 'object')
        .map((g, idx) => {
          const item = g as Record<string, unknown>;
          const rawKind = String(item.kind || 'faction') as RelationshipGroupKind;
          const memberIds = Array.isArray(item.memberIds)
            ? Array.from(
                new Set(
                  item.memberIds
                    .map((m) => String(m || '').trim())
                    .filter(Boolean),
                ),
              )
            : [];
          return {
            id:
              typeof item.id === 'string' && item.id.trim()
                ? item.id.trim()
                : `rel_grp_${Date.now()}_${idx}`,
            name: String(item.name || '').trim().slice(0, 48),
            kind: validGroupKinds.has(rawKind) ? rawKind : 'faction',
            color:
              typeof item.color === 'string' && /^#[0-9a-f]{3,8}$/i.test(item.color.trim())
                ? item.color.trim()
                : '#38bdf8',
            memberIds,
            ...(typeof item.note === 'string' && item.note.trim()
              ? { note: item.note.trim().slice(0, 200) }
              : {}),
            updatedAt:
              typeof item.updatedAt === 'number' &&
              Number.isFinite(item.updatedAt)
                ? item.updatedAt
                : Date.now(),
          };
        })
        .filter((g) => g.name.length > 0)
    : [];

  const relationshipOverrides: RelationshipEdgeOverride[] = Array.isArray(
    rec.relationshipOverrides,
  )
    ? rec.relationshipOverrides
        .filter((o) => o && typeof o === 'object')
        .map((o) => {
          const item = o as Record<string, unknown>;
          const rawA = String(item.sourceId || '').trim();
          const rawB = String(item.targetId || '').trim();
          if (!rawA || !rawB || rawA === rawB) return null;
          const [sId, tId] = rawA < rawB ? [rawA, rawB] : [rawB, rawA];
          const status = item.status === 'deleted' ? 'deleted' : 'manual';
          const rawTone = String(item.tone || '') as RelationshipTone;
          const rawLayer = String(item.layer || '') as RelationshipLayerKind;
          return {
            id: `${sId}__${tId}`,
            sourceId: sId,
            targetId: tId,
            status,
            ...(validTones.has(rawTone) ? { tone: rawTone } : {}),
            ...(validLayers.has(rawLayer) ? { layer: rawLayer } : {}),
            ...(typeof item.label === 'string' && item.label.trim()
              ? { label: item.label.trim().slice(0, 36) }
              : {}),
            ...(typeof item.note === 'string' && item.note.trim()
              ? { note: item.note.trim().slice(0, 240) }
              : {}),
            updatedAt:
              typeof item.updatedAt === 'number' &&
              Number.isFinite(item.updatedAt)
                ? item.updatedAt
                : Date.now(),
          } as RelationshipEdgeOverride;
        })
        .filter((o): o is RelationshipEdgeOverride => Boolean(o))
    : [];

  const normalizedBank: PortraitBankConfig = {
    autoGenerateOnAppear:
      typeof rec.autoGenerateOnAppear === 'boolean'
        ? rec.autoGenerateOnAppear
        : base.autoGenerateOnAppear,
    maxAutoPerTurn: maxAutoRaw,
    includeMcAuto:
      typeof rec.includeMcAuto === 'boolean'
        ? rec.includeMcAuto
        : base.includeMcAuto,
    portraits,
    ...(relationshipGroups.length ? { relationshipGroups } : {}),
    ...(relationshipOverrides.length ? { relationshipOverrides } : {}),
  };

  return cleanJunkPortraitsFromBank(normalizedBank).bank;
}

export function syncPortraitBankWithCompanion(
  bank: PortraitBankConfig | undefined,
  comp: CompanionProfile | undefined,
  fallbackMcName?: string,
  storyClock?: StoryClockState,
  forceSyncNpcIds?: Set<string>,
): PortraitBankConfig {
  const safeBank = normalizePortraitBank(bank);
  const { bank: cleanedBank } = cleanJunkPortraitsFromBank(
    safeBank,
    comp,
    fallbackMcName,
  );
  if (!comp) return cleanedBank;

  const list = cleanedBank.portraits.map((p) => ({ ...p }));
  const nowTs = Date.now();

  // 1. Sync MC entry
  const mcName = (comp.mc?.name || fallbackMcName || '').trim();
  const mcAge = comp.mc?.age?.trim()
    ? /^\d+$/.test(comp.mc.age.trim())
      ? `${comp.mc.age.trim()} tuổi`
      : comp.mc.age.trim()
    : '';
  const mcAppearanceParts = [
    comp.mc?.gender ? comp.mc.gender : '',
    mcAge,
    comp.mc?.appearance ? comp.mc.appearance.trim() : '',
    comp.mc?.personality ? `Khí chất: ${comp.mc.personality.trim()}` : '',
  ].filter(Boolean);
  const mcAppearance = mcAppearanceParts.join(', ');
  const mcRole =
    comp.mc?.originRole?.trim() ||
    (comp.mc?.roleType === 'powerhouse'
      ? 'Đại năng / Cường giả'
      : comp.mc?.roleType === 'transmigrator'
        ? 'Người xuyên không'
        : 'Nhân vật chính');

  if (mcName || mcAppearance) {
    const mcIdx = list.findIndex((p) => p.isMc);
    const resolvedMc = resolveLocalVividNpcProfile({
      name: mcName || 'Nhân vật chính',
      isMc: true,
      comp,
      storyClock,
    });
    const bestMcAge = mcAge || resolvedMc.age;
    const bestMcBirthday = resolvedMc.birthday;
    const bestMcFashion = resolvedMc.fashionStyle;
    const bestMcAppearance = mcAppearance || resolvedMc.appearance;
    const bestMcPersonality =
      comp.mc?.personality?.trim() || resolvedMc.personality;
    const bestMcRelationships =
      comp.mc?.canonMcRelation?.trim() || resolvedMc.relationships;
    if (mcIdx >= 0) {
      const curMc = list[mcIdx];
      list[mcIdx] = {
        ...curMc,
        name: mcName || curMc.name || 'Nhân vật chính',
        role: curMc.role || mcRole,
        age: curMc.profileManual
          ? curMc.age
          : curMc.age || bestMcAge || undefined,
        birthday: curMc.profileManual
          ? curMc.birthday
          : curMc.birthday || bestMcBirthday || undefined,
        fashionStyle: curMc.profileManual
          ? curMc.fashionStyle
          : curMc.fashionStyle || bestMcFashion || undefined,
        appearance: curMc.appearanceManual
          ? curMc.appearance
          : curMc.appearance || bestMcAppearance,
        personality: curMc.profileManual
          ? curMc.personality
          : curMc.personality || bestMcPersonality || undefined,
        relationships: curMc.profileManual
          ? curMc.relationships
          : curMc.relationships || bestMcRelationships || undefined,
      };
    } else {
      list.unshift({
        id: `port_mc_${comp.id || 'main'}`,
        name: mcName || 'Nhân vật chính',
        role: mcRole,
        ...(bestMcAge ? { age: bestMcAge } : {}),
        ...(bestMcBirthday ? { birthday: bestMcBirthday } : {}),
        ...(bestMcFashion ? { fashionStyle: bestMcFashion } : {}),
        appearance: bestMcAppearance,
        ...(bestMcPersonality ? { personality: bestMcPersonality } : {}),
        ...(bestMcRelationships ? { relationships: bestMcRelationships } : {}),
        isMc: true,
        updatedAt: nowTs,
      });
    }
  }

  // 2. Sync NPCs from active companion profile (strictly filter junk, abbreviations, locations & MC-tail duplicates)
  const mcKey = normalizeCharacterKey(mcName);
  const cleanedCompNpcs = cleanJunkCompanionNpcs(comp.npcs || [], { mcName });
  for (let i = 0; i < cleanedCompNpcs.length; i++) {
    const npc = cleanedCompNpcs[i];
    const name = (npc.name || '').trim();
    if (!name || isShortCodeOrBracketedJunkName(name)) continue;
    if (
      isInvalidNpcPortrait({
        name,
        role: npc.role || '',
        appearance: npc.appearance || npc.desc || '',
        personality: npc.personality,
        isMc: false,
      })
    ) {
      continue;
    }
    const key = normalizeCharacterKey(name);
    if (!key) continue;
    // Never add a separate NPC entry if it is the MC or a shortened tail of MC's name (e.g. "Vô Trần" when MC is "Lục Vô Trần")
    if (
      mcKey &&
      (key === mcKey || isShortenedTailOfFullNameKey(key, mcKey))
    ) {
      continue;
    }
    const matchedAny = matchPortraitByName(name, list);
    if (matchedAny?.isMc) {
      continue;
    }
    const resolvedNpc = resolveLocalVividNpcProfile({
      name,
      isMc: false,
      comp,
      storyClock,
    });
    const bestNpcAge = npc.age?.trim() || resolvedNpc.age;
    const bestNpcBirthday = npc.birthday?.trim() || resolvedNpc.birthday;
    const bestNpcFashion = npc.fashionStyle?.trim() || resolvedNpc.fashionStyle;
    const bestNpcAppearance =
      npc.appearance?.trim() || npc.desc?.trim() || resolvedNpc.appearance;
    const bestNpcRole = npc.role?.trim() || resolvedNpc.role || 'NPC đồng nhân';
    const bestNpcPersonality =
      npc.personality?.trim() || resolvedNpc.personality;
    const bestNpcRelationships =
      npc.relationships?.trim() || resolvedNpc.relationships;
    const bestNpcSignature = npc.signature?.trim() || resolvedNpc.signature;
    const bestNpcLocation = npc.currentLocation?.trim() || '';
    const bestNpcSecret = npc.privateSecret?.trim() || '';
    const matchedByAlias = matchedAny && !matchedAny.isMc ? matchedAny : undefined;
    const existingIdx = list.findIndex(
      (p) =>
        (npc.id && p.npcId === npc.id) ||
        (!p.isMc && normalizeCharacterKey(p.name) === key) ||
        (matchedByAlias && p.id === matchedByAlias.id),
    );
    const forceOverwriteFromNpc = Boolean(
      forceSyncNpcIds && npc.id && forceSyncNpcIds.has(npc.id),
    );
    if (existingIdx >= 0) {
      const cur = list[existingIdx];
      if (forceOverwriteFromNpc) {
        list[existingIdx] = {
          ...cur,
          npcId: npc.id || cur.npcId,
          name,
          role: npc.role?.trim() || cur.role || bestNpcRole,
          age: npc.age?.trim() || undefined,
          birthday: npc.birthday?.trim() || undefined,
          fashionStyle: npc.fashionStyle?.trim() || undefined,
          appearance: npc.appearance?.trim() ?? cur.appearance,
          personality: npc.personality?.trim() || undefined,
          relationships: npc.relationships?.trim() || undefined,
          signature: npc.signature?.trim() || undefined,
          currentLocation: bestNpcLocation || cur.currentLocation || undefined,
          privateSecret: bestNpcSecret || cur.privateSecret || undefined,
          appearanceManual: Boolean(npc.appearance?.trim()),
          profileManual: Boolean(npc.profileManual),
          updatedAt: nowTs + i,
        };
      } else {
        list[existingIdx] = {
          ...cur,
          npcId: npc.id || cur.npcId,
          name,
          role: cur.role || bestNpcRole,
          age: cur.profileManual
            ? cur.age
            : cur.age || bestNpcAge || undefined,
          birthday: cur.profileManual
            ? cur.birthday
            : cur.birthday || bestNpcBirthday || undefined,
          fashionStyle: cur.profileManual
            ? cur.fashionStyle
            : cur.fashionStyle || bestNpcFashion || undefined,
          appearance: cur.appearanceManual
            ? cur.appearance
            : cur.appearance || bestNpcAppearance,
          personality: cur.profileManual
            ? cur.personality
            : cur.personality || bestNpcPersonality || undefined,
          relationships: cur.profileManual
            ? cur.relationships
            : cur.relationships || bestNpcRelationships || undefined,
          signature: cur.profileManual
            ? cur.signature
            : cur.signature || bestNpcSignature || undefined,
          currentLocation: cur.currentLocation?.trim() || bestNpcLocation || undefined,
          privateSecret: cur.privateSecret?.trim() || bestNpcSecret || undefined,
        };
      }
    } else {
      list.push({
        id: `port_npc_${npc.id || `${nowTs}_${i}`}`,
        name,
        role: bestNpcRole,
        ...(bestNpcAge ? { age: bestNpcAge } : {}),
        ...(bestNpcBirthday ? { birthday: bestNpcBirthday } : {}),
        ...(bestNpcFashion ? { fashionStyle: bestNpcFashion } : {}),
        appearance: bestNpcAppearance,
        ...(bestNpcPersonality ? { personality: bestNpcPersonality } : {}),
        ...(bestNpcRelationships ? { relationships: bestNpcRelationships } : {}),
        ...(bestNpcSignature ? { signature: bestNpcSignature } : {}),
        ...(bestNpcLocation ? { currentLocation: bestNpcLocation } : {}),
        ...(bestNpcSecret ? { privateSecret: bestNpcSecret } : {}),
        ...(npc.profileManual ? { profileManual: true } : {}),
        isMc: false,
        npcId: npc.id,
        updatedAt: nowTs + i,
      });
    }
  }

  // 3. Auto-fill missing vivid fields for any other existing valid portraits (without overwriting manual edits)
  for (let i = 0; i < list.length; i++) {
    const p = list[i];
    const missingAppearance = !p.appearanceManual && !p.appearance.trim();
    const missingVivid =
      !p.profileManual &&
      (!p.age?.trim() ||
        !p.birthday?.trim() ||
        !p.fashionStyle?.trim() ||
        !p.personality?.trim() ||
        !p.relationships?.trim() ||
        !p.signature?.trim());
    if (!missingAppearance && !missingVivid) continue;
    const resolved = resolveLocalVividNpcProfile({
      name: p.name,
      isMc: p.isMc,
      comp,
      storyClock,
    });
    const nextAge =
      !p.profileManual && !p.age?.trim() ? resolved.age || p.age : p.age;
    const nextBirthday =
      !p.profileManual && !p.birthday?.trim()
        ? resolved.birthday || p.birthday
        : p.birthday;
    const nextFashion =
      !p.profileManual && !p.fashionStyle?.trim()
        ? resolved.fashionStyle || p.fashionStyle
        : p.fashionStyle;
    const nextAppearance = missingAppearance
      ? resolved.appearance || p.appearance
      : p.appearance;
    const nextPersonality =
      !p.profileManual && !p.personality?.trim()
        ? resolved.personality || p.personality
        : p.personality;
    const nextRelationships =
      !p.profileManual && !p.relationships?.trim()
        ? resolved.relationships || p.relationships
        : p.relationships;
    const nextSignature =
      !p.profileManual && !p.signature?.trim()
        ? resolved.signature || p.signature
        : p.signature;
    if (
      nextAge !== p.age ||
      nextBirthday !== p.birthday ||
      nextFashion !== p.fashionStyle ||
      nextAppearance !== p.appearance ||
      nextPersonality !== p.personality ||
      nextRelationships !== p.relationships ||
      nextSignature !== p.signature ||
      (!p.role && resolved.role)
    ) {
      list[i] = {
        ...p,
        role: p.role || resolved.role || p.role,
        ...(nextAge ? { age: nextAge } : {}),
        ...(nextBirthday ? { birthday: nextBirthday } : {}),
        ...(nextFashion ? { fashionStyle: nextFashion } : {}),
        appearance: nextAppearance,
        ...(nextPersonality ? { personality: nextPersonality } : {}),
        ...(nextRelationships ? { relationships: nextRelationships } : {}),
        ...(nextSignature ? { signature: nextSignature } : {}),
      };
    }
  }

  return {
    ...cleanedBank,
    portraits: list,
  };
}

export const GROUNDED_INTIMACY_MODULE: PresetModule = {
  id: 'm_grounded_intimacy',
  name: 'Grounded Intimacy (Thân mật & Tiếp xúc chân thực)',
  enabled: true,
  content: `<grounded_intimacy>
Một cái chạm trong những mối quan hệ và hoàn cảnh khác nhau liệu có cho ra cùng một cảm giác không? Nhân vật còn có căng thẳng, đau đớn, lúng túng, và cũng có lúc thực sự động tình. Cuộc cách mạng văn học khi viết đến thân thể, điều đáng tranh đấu chính là những khác biệt cụ thể ấy, để cảm xúc và phản ứng đều khớp với con người trước mắt. Tiếp xúc thông thường, lại gần, chăm sóc, va chạm và đánh nhau trước hết phải dựa theo mối quan hệ, ý đồ, vị trí, lực độ và hoàn cảnh mà viết phản ứng bình thường; căng thẳng, đau đớn, ngại ngùng, giật mình không tự động diễn giải thành dục vọng, càng không vì chạm một cái mà toàn thân mất kiểm soát, ý thức rã rời hay đột ngột đòi hỏi. Mập mờ và thân mật hình thành từng bước từ mối quan hệ sẵn có, thiện ý đôi bên và tương tác liền mạch; khi đã có bối cảnh thân mật rõ ràng thì cho phép phản hồi tương xứng, biên độ chịu sự ràng buộc của trạng thái nhân vật và thiết lập. Phản ứng cơ thể không đồng nghĩa với đồng thuận, quyến luyến hay cam kết; thể chất đặc biệt được ghi rõ trong thẻ nhân vật vẫn xử lý theo điều kiện kích hoạt và giới hạn của nó, đừng khái quát hóa sang mọi tiếp xúc.
</grounded_intimacy>

Kiểm tra nhanh (Chống động dục tùy tiện): Khi liên quan đến tiếp xúc hoặc thân mật, xác định phản ứng lượt này thuộc tiếp xúc thông thường, đau đớn, căng thẳng hay tương tác thân mật đã có sẵn, giữ đúng cường độ mà bối cảnh nâng đỡ.`,
};

export type NarrativePovMode = 'omniscient' | 'second' | 'third' | 'first';

export const NARRATIVE_POV_PRESETS: Record<
  NarrativePovMode,
  {
    label: string;
    shortLabel: string;
    moduleName: string;
    summary: string;
    content: string;
  }
> = {
  omniscient: {
    label: 'Góc nhìn Thượng Đế (Toàn tri)',
    shortLabel: 'Thượng Đế',
    moduleName: 'Narrative Person (Góc nhìn Thượng Đế — Toàn tri)',
    summary: 'Tự sự toàn tri theo sự kiện có tác dụng; cắt cảnh sâu ~1 trang, tự suy diễn nhân vật hợp bối cảnh & cập nhật tiến độ Main ở Thế giới song song.',
    content: `<narrative_person>
Góc nhìn hiện tại: Góc nhìn Thượng Đế, tự sự toàn tri.
AI à, thế giới không ngừng vận hành chỉ vì User tạm thời không nhìn thấy. Mức này tự sự bằng tên hoặc anh ấy / cô ấy, có thể tự do quan sát các nhân vật khác nhau, địa điểm khác nhau và những việc các bên đang thúc đẩy, không đóng đinh User làm trung tâm của mọi sự kiện, cũng không viết những người khác thành nền phụ chỉ đứng chờ User xuất hiện mới hành động. Hãy để giữa các nhân vật có giao tiếp độc lập, mục tiêu, bất đồng và hành động thực tế; ống kính di chuyển theo sự kiện có tác dụng, không điểm danh lần lượt cả dàn nhân vật, không ép mọi tuyến phụ cuối cùng đều phải quay về xoay quanh User.
Người kể chuyện có thể biết và tiết lộ tâm lý thực sự của các nhân vật khác, động cơ ẩn giấu, sự kiện ở nơi khác và độ lệch thông tin giữa các nhân vật; đây là ủy quyền toàn tri rõ ràng của mức này dành cho chính văn, ưu tiên cao hơn yêu cầu giữ kín của góc nhìn hạn chế thông thường và hộp đen, không cần mở thêm tiếng lòng riêng. Công tắc tiếng lòng chỉ quyết định hình thức hiển thị của tiếng lòng sẵn có, không thu hồi quyền toàn tri của mức này; khi không bật tiếng lòng có thể diễn đạt bằng tự sự tự nhiên, không ép gắn thẻ tiếng lòng. Khi chuyển đổi nhân vật hoặc địa điểm phải để người đọc phân biệt rõ, nối cùng một dòng thời gian, không lấy dự định chưa xảy ra làm kết quả, không vì toàn tri mà bịa ra thiết lập mâu thuẫn hay đóng đinh trước tương lai.
Người kể biết không đồng nghĩa với nhân vật biết, nhân vật vẫn hành động theo thông tin bản thân nắm giữ; toàn tri cũng không ủy quyền thêm mới nội tâm, lựa chọn chủ động, hành động trọng đại hay lời thoại chưa được phép của User. Khi chế độ toàn bộ đối thoại đang bật vẫn tuân thủ định dạng đối thoại chính văn; toàn tri là quyền hạn được phép dùng, không đòi hỏi phải nhét bí mật vào miệng nhân vật.

[LORE GÓC NHÌN THƯỢNG ĐẾ KHI CẮT CẢNH / CHUYỂN GÓC NHÌN SANG NHÂN VẬT KHÁC]:
1. Mạch tự sự dài có chiều sâu (~1 trang đầy đặn — CẤM viết sơ sài vài lời thoại): Khi người chơi cắt cảnh hoặc chuyển góc nhìn sang nhân vật khác (ví dụ diễn viên Trung Quốc, idol Hàn Quốc, nghệ sĩ, tu sĩ hoặc NPC trong bối cảnh), TUYỆT ĐỐI KHÔNG viết lướt qua vài dòng hay mấy câu đối thoại rời rạc. Phải triển khai thành một mạch tự sự dài, trọn vẹn và có chiều sâu tương đương ~1 trang đầy đặn theo đúng nhịp mạch truyện hiện tại (đủ không gian, ánh sáng/âm thanh, sinh hoạt đời thường hoặc hành động thực tế, nhiều nhịp hội thoại tự nhiên, vi biểu cảm, diễn biến tâm lý/tiếng lòng đặt ngay tại đúng nhịp cảnh và biến chuyển cụ thể).
2. Tự suy diễn nhân vật & bối cảnh thực tế kể cả khi chưa nêu đích danh: Nếu người chơi chuyển cảnh theo nhóm/vai trò/đối tượng (VD: "chuyển sang một idol Hàn", "cắt cảnh sang một diễn viên Trung", "xem góc nhìn một tán tu ở phường thị") mà chưa ghi tên cụ thể, AI tự chọn nhân vật có thật phù hợp ngữ cảnh/lorebook hoặc thiết lập nhân vật bám sát bối cảnh & vị thế thực tế của giới đó (KHÔNG hạ thấp vị thế, KHÔNG tự ghép tên nghệ sĩ giả nghe na ná người thật rồi bịa danh tiếng nếu không có căn cứ, KHÔNG dùng tên khuôn mẫu phương Tây như Kaelen, Dante, Sera, Elara, Lyra...). Riêng trong chế độ Tu Tiên VRMMO (Thái Sơ Linh Giới), tự động chuyển hóa tên hiện đại sang tên/đạo hiệu Hán Việt tự nhiên (VD: Kim Jennie → Kim Trân Ni), giữ nhập vai tu tiên 100% (TUYỆT ĐỐI CẤM từ meta như "người chơi", "thế giới khác", "server", "game", "NPC") và không tự bịa bạn cũ/đồng hành giả.
3. Nhân vật chính (Main) tiếp tục tự vận hành & tóm tắt tiến độ trong [Thế giới song song]: Trong suốt lượt cắt cảnh sang nhân vật khác, TUYỆT ĐỐI KHÔNG lôi Main vào khung hình cắt cảnh; thay vào đó, Main vẫn tiếp tục tự vận hành liền mạch ngay từ đúng tiến độ của trang liền trước tại địa điểm của mình, và toàn bộ tiến độ/kết quả Main đã hoàn thành ở đồng thời gian PHẢI được tóm tắt ngắn gọn, rõ ràng trong khối [Thế giới song song] (<wave_parallel>) ở cuối trang để người chơi theo dõi.
</narrative_person>
Góc nhìn Thượng Đế: ống kính phân bổ theo sự kiện có tác dụng; khi cắt cảnh sang nhân vật khác viết sâu trọn ~1 trang theo đúng nhịp truyện, tự suy diễn đúng tên/bối cảnh thực tế (Hán Việt & nhập vai 100% nếu ở Tu Tiên VRMMO), để Main tự tiếp nối đúng tiến độ trang trước và tóm tắt tiến độ của Main trong [Thế giới song song] cuối trang.`,
  },
  second: {
    label: 'Ngôi thứ hai ("bạn")',
    shortLabel: 'Ngôi 2 ("bạn")',
    moduleName: 'Narrative Person (Ngôi thứ hai — "bạn")',
    summary: 'Kể bằng ngôi thứ hai, gọi người chơi là "bạn", giữ ranh giới nhận thức tự nhiên.',
    content: `<narrative_person>
Kể chuyện bằng ngôi thứ hai, gọi người chơi là "bạn".
Phần tự sự bám sát trải nghiệm, giác quan và góc nhìn trực tiếp của "bạn" tại hiện trường; các nhân vật khác gọi bằng tên hoặc anh ấy / cô ấy, xưng hô trong đối thoại giữ tự nhiên theo quan hệ và bối cảnh.
Khi có chuyển góc nhìn hoặc mở rộng quan sát sang nhân vật khác, thể hiện mượt mà ngay trong mạch văn xuôi mà không chèn nhãn cứng thô như "Bắt đầu góc nhìn" hay "Kết thúc góc nhìn".
Tư liệu nền không tự động trở thành hiểu biết của nhân vật; mỗi nhân vật chỉ biết những gì họ thấy, nghe hoặc được tiết lộ hợp lý.
</narrative_person>

Vị trí quan sát: Ngôi thứ hai — gọi người chơi là "bạn" trong phần tự sự, giữ xưng hô trong lời thoại tự nhiên theo vai vế và bối cảnh.`,
  },
  third: {
    label: 'Ngôi thứ ba (Tên / Anh / Cô)',
    shortLabel: 'Ngôi 3 (Tên/Anh/Cô)',
    moduleName: 'Narrative Person (Ngôi thứ ba)',
    summary: 'Kể ngôi thứ ba theo điểm quan sát rõ ràng, chuyển góc nhìn mượt.',
    content: `<narrative_person>
Khi kể bằng tên hoặc anh ấy / cô ấy, độc giả vẫn cần biết mình đang nhìn theo ai, đang đứng ở đâu. Cuộc cách mạng văn học ở ngôi thứ ba cũng có thể dựa vào một vị trí quan sát rõ ràng để nhân vật và sự việc đều có chỗ đứng. Phần tự sự gọi User và các nhân vật khác bằng tên hoặc anh ấy / cô ấy, không dùng tôi / bạn thay thế, xưng hô trong đối thoại giữ bình thường. Tiếp nối trung tâm quan sát đã có, khi chuyển đổi phải nêu rõ nhân vật và vị trí. Tư liệu không tự động trở thành hiểu biết của nhân vật, tâm lý có công khai hay không tuân theo công tắc tiếng lòng.
</narrative_person>

Vị trí quan sát: Ngôi thứ ba. Xác định rõ tổ chức tự sự xoay quanh trải nghiệm hiện trường của ai, gọi người bằng tên hoặc anh ấy / cô ấy; xưng hô trong đối thoại giữ bình thường.
Quy chuẩn xác lập & chuyển giao góc nhìn tự nhiên: Không chèn các nhãn cứng thô như "Bắt đầu góc nhìn" hay "Kết thúc góc nhìn" làm ngắt mạch văn xuôi của truyện. Ở đầu lượt hoặc khi đổi nhân vật/vị trí quan sát, thể hiện tự nhiên ngay trong phần tự sự rằng đang theo sát trải nghiệm của ai và đang ở vị trí nào; giữ nhất quán góc nhìn đó cho đến khi có chuyển cảnh hoặc chuyển góc nhìn rõ ràng.`,
  },
  first: {
    label: 'Ngôi thứ nhất ("tôi")',
    shortLabel: 'Ngôi 1 ("tôi")',
    moduleName: 'Narrative Person (Ngôi thứ nhất — "tôi")',
    summary: 'Kể bằng ngôi thứ nhất ("tôi"), bám sát cảm nhận và tầm nhìn trực tiếp của người chơi.',
    content: `<narrative_person>
Kể chuyện bằng ngôi thứ nhất, xưng "tôi" cho nhân vật người chơi trong phần tự sự.
Mọi miêu tả bám chặt vào tầm mắt, thính giác, cảm nhận và suy nghĩ trực tiếp của "tôi" ngay tại hiện trường; các nhân vật khác gọi bằng tên hoặc anh ấy / cô ấy, xưng hô trong đối thoại giữ tự nhiên theo quan hệ và bối cảnh.
Không nhảy sang góc nhìn toàn tri để đọc suy nghĩ kín hay bí mật của người khác khi "tôi" không thể thấy hoặc nghe được; không chèn các nhãn meta cứng như "Bắt đầu góc nhìn" hay "Kết thúc góc nhìn".
</narrative_person>

Vị trí quan sát: Ngôi thứ nhất — kể từ điểm nhìn của "tôi", giữ ranh giới thông tin và xưng hô đối thoại tự nhiên.`,
  },
};

export function detectNarrativePovMode(
  mod?: Pick<PresetModule, 'name' | 'content'> | null,
): NarrativePovMode | null {
  if (!mod) return null;
  const blob = `${mod.name || ''}\n${mod.content || ''}`;
  if (/góc\s*nhìn\s*thượng\s*đế|tự\s*sự\s*toàn\s*tri/i.test(blob)) {
    return 'omniscient';
  }
  if (/ngôi\s*thứ\s*hai|gọi\s*người\s*chơi\s*là\s*['"“”]?bạn['"“”]?/i.test(blob)) {
    return 'second';
  }
  if (/ngôi\s*thứ\s*nhất|xưng\s*['"“”]?tôi['"“”]?/i.test(blob)) {
    return 'first';
  }
  if (/ngôi\s*thứ\s*ba|anh\s*ấy\s*\/\s*cô\s*ấy/i.test(blob)) {
    return 'third';
  }
  return null;
}

export const NARRATIVE_PERSON_MODULE: PresetModule = {
  id: 'm_narrative_person',
  name: NARRATIVE_POV_PRESETS.omniscient.moduleName,
  enabled: true,
  group: 'perspective',
  content: NARRATIVE_POV_PRESETS.omniscient.content,
};

export type MindPresentationMode = 'decorated' | 'inline';

export const MIND_PRESENTATION_PRESETS: Record<
  MindPresentationMode,
  {
    label: string;
    shortLabel: string;
    moduleName: string;
    summary: string;
    content: string;
  }
> = {
  decorated: {
    label: 'Tiếng lòng Làm đẹp riêng (<wave_mind>)',
    shortLabel: 'Làm đẹp (<wave_mind>)',
    moduleName: 'Tiếng lòng: Làm đẹp riêng (<wave_mind>)',
    summary: 'Bọc tiếng lòng nhân vật trong thẻ <wave_mind>, hiển thị thu gọn ngay đúng nhịp cảnh trong mạch truyện.',
    content: `<mind_presentation>
Điều phối phạm vi: góc nhìn Thượng Đế cho phép chính văn toàn tri, mục này chỉ quy ước cách hiển thị tiếng lòng trực tiếp chứ không hủy quyền tự sự của nó; bảng thế giới song song giao nộp độc lập theo yêu cầu toàn tri và định dạng riêng, nội dung tâm lý của nó không dùng định dạng khối tiếng lòng của chính văn. Khi chế độ toàn bộ đối thoại đang bật, chính văn không viết khối tiếng lòng hay tâm lý in nghiêng, cũng không ngụy trang tâm lý chưa nói ra thành lời thoại.
Chế độ tiếng lòng hiện tại: Tiếng lòng Làm đẹp, thay thế Hộp đen.
Sóng Trào à, có những nhân vật miệng nói một đằng nhưng trong lòng lại còn do dự khác, làm sao để độc giả thấy được lớp khác biệt này mà vẫn phân rõ đó là tiếng lòng của ai? Cuộc cách mạng văn học có thể dành một vị trí riêng cho những lời chưa nói thành tiếng; mức này để nó nằm NGAY TẠI ĐÚNG NHỊP CẢNH tương ứng bên trong thân bài chính văn. Bên trong chính văn content, sát ngay động tác, cảm xúc hoặc câu thoại của nhân vật tương ứng, dùng <wave_mind> và </wave_mind> bọc lấy tiếng lòng cần thiết của nhân vật khác; thẻ nằm riêng một dòng, tên nhân vật in đậm bằng Markdown, mỗi người một đoạn, chia thành từng khối tiếng lòng xen kẽ đúng chỗ theo từng nhịp cảnh; bên trong khối và giữa các khối đều xuống dòng trực tiếp, đừng dùng ký tự thoát kiểu dấu gạch chéo ngược kèm n để thay cho xuống dòng. **QUY TẮC VỊ TRÍ BẮT BUỘC (CẤM GOM DỒN XUỐNG CUỐI TRUYỆN)**: TUYỆT ĐỐI KHÔNG gom dồn toàn bộ Tiếng lòng của cả lượt vào một ô/khối duy nhất ở cuối truyện hay sau khi đóng thẻ content, không tự xuất HTML hay details. Giao diện sẽ hiển thị từng khối <wave_mind> thành thẻ thu gọn gọn gàng nằm đúng ngay tại đoạn mạch truyện tương ứng. Không có tiếng lòng cần thiết thì lược bỏ, không liệt kê toàn bộ nhân vật, không viết nội tâm thay User.
Tiếng lòng chỉ xuất phát từ thông tin nhân vật đã biết, trải nghiệm và kích thích của lượt này, cho phép hiểu lầm và che giấu, không tiên tri thay họ; người đọc nhìn thấy không đồng nghĩa với User hay nhân vật khác biết, cũng không có nghĩa là dự định đã xảy ra. Chính văn vẫn theo ngôi kể đã chọn, hoạch định công khai chỉ sắp xếp quyền thuộc về ai và vị trí đặt, không thuật lại nội dung tiếng lòng.
</mind_presentation>
Tiếng lòng làm đẹp: đặt từng khối <wave_mind> NGAY TẠI ĐÚNG NHỊP CẢNH / CÂU THOẠI / CẢM XÚC liền kề bên trong chính văn — TUYỆT ĐỐI CẤM gom dồn hết tiếng lòng vào một khối ở cuối trang; không nghĩ thay User, không chia sẻ hiểu biết xuyên nhân vật.`,
  },
  inline: {
    label: 'Tiếng lòng Hòa vào chính văn (*in nghiêng*)',
    shortLabel: 'Hòa vào chính văn',
    moduleName: 'Tiếng lòng: Hòa vào chính văn (*in nghiêng*)',
    summary: 'Viết tiếng lòng thành đoạn ngắn độc lập in nghiêng (*...*) nối liền mạch cảnh, cấm gom xuống cuối truyện.',
    content: `<mind_presentation>
Điều phối phạm vi: góc nhìn Thượng Đế cho phép chính văn toàn tri, mục này chỉ quy ước cách hiển thị tiếng lòng trực tiếp chứ không hủy quyền tự sự của nó; bảng thế giới song song giao nộp độc lập theo yêu cầu toàn tri và định dạng riêng, nội dung tâm lý của nó không dùng định dạng khối tiếng lòng của chính văn. Khi chế độ toàn bộ đối thoại đang bật, chính văn không viết khối tiếng lòng hay tâm lý in nghiêng, cũng không ngụy trang tâm lý chưa nói ra thành lời thoại.
Chế độ tiếng lòng hiện tại: Tiếng lòng trong chính văn, thay thế Hộp đen.
Sóng Trào à, nếu suy nghĩ lúc này của nhân vật vừa khéo nối liền với động tác, viết thuận tay vào một đoạn ngắn liệu có sát với trải nghiệm của họ hơn không? Mức này để tiếng lòng trôi theo mạch chính văn; cuộc cách mạng văn học ở đây chú trọng mối liên hệ giữa động tác và cảm nhận, đồng thời vẫn phân rạch ròi từng người biết những gì. Trong chính văn, sát ngay động tác, cảm xúc hoặc câu thoại của nhân vật tương ứng, dùng đoạn ngắn độc lập in nghiêng bằng dấu sao đơn Markdown để viết tâm lý cần thiết, xác định rõ của ai thông qua tên và động tác liền kề, không thêm tiêu đề hay lời nhắc như 'Tiếng lòng', 'Anh ta thầm nghĩ', không xuất thẻ wave_mind. **TUYỆT ĐỐI CẤM gom dồn toàn bộ Tiếng lòng vào một mục riêng ở cuối truyện/cuối lượt** — mỗi đoạn nội tâm phải nằm đúng ngay nhịp cảnh phát sinh cảm xúc đó. Không cần thiết thì lược bỏ, không viết thành độc thoại xoay vòng cả dàn nhân vật.
Chỉ viết suy nghĩ có trải nghiệm và kích thích lượt này nâng đỡ của các nhân vật ngoài User, cho phép hiểu lầm, không toàn tri thay họ, cũng không thêm mới tâm lý thay User. Tiếng lòng là lát cắt tâm lý tách biệt rõ ràng, không làm đổi ngôi kể đã chọn của chính văn: đặc biệt dưới ngôi thứ nhất và ngôi thứ hai của User, không được mạo nhận làm lời dẫn của User hoặc khiến User nhờ đó mà biết tâm sự người khác.
</mind_presentation>
Tiếng lòng trong chính văn: đặt đoạn ngắn in nghiêng NGAY TẠI ĐÚNG NHỊP CẢNH liền kề động tác/lời thoại (TUYỆT ĐỐI CẤM gom dồn xuống cuối lượt); không mạo nhận lời dẫn của User, không thêm mới tâm lý của User, cũng không chia sẻ hiểu biết xuyên nhân vật.`,
  },
};

export function detectMindPresentationMode(
  mod?: Pick<PresetModule, 'name' | 'content'> | null,
): MindPresentationMode | null {
  if (!mod) return null;
  const blob = `${mod.name || ''}\n${mod.content || ''}`;
  if (/tiếng\s*lòng\s*trong\s*chính\s*văn|hòa\s*vào\s*chính\s*văn|không\s*xuất\s*thẻ\s*wave_mind/i.test(blob)) {
    return 'inline';
  }
  if (/tiếng\s*lòng\s*làm\s*đẹp|<wave_mind>/i.test(blob)) {
    return 'decorated';
  }
  return null;
}

export const MIND_PRESENTATION_MODULE_ID = 'm_mind_presentation';

export const MIND_PRESENTATION_MODULE: PresetModule = {
  id: MIND_PRESENTATION_MODULE_ID,
  name: MIND_PRESENTATION_PRESETS.decorated.moduleName,
  enabled: true,
  group: 'perspective',
  content: MIND_PRESENTATION_PRESETS.decorated.content,
};

export const DIRECT_TERMS_MODULE: PresetModule = {
  id: 'm_direct_terms',
  name: 'Direct Terms (Từ ngữ trực diện)',
  enabled: true,
  content: `<direct_terms>
Nếu câu chữ cứ đi vòng vo tránh né thứ đang viết, độc giả sẽ nhìn rõ khoảnh khắc này hơn hay khó nhìn rõ hơn? Cuộc cách mạng văn học này cũng sẵn lòng thẳng thắn trong cách dùng từ, để tên gọi đón trúng chính xác nội dung đang viết, sự trực diện vẫn có chừng mực của nó trong bối cảnh. Khi viết đến cơ quan sinh dục của nữ và nam, dùng cách gọi thẳng thông dụng: dương vật, quy đầu, tinh hoàn, âm bộ, môi âm hộ, âm vật, âm đạo, bầu ngực, đầu vú, khe mông, hậu môn — hiện trường cần chạm đến chỗ nào viết chỗ đó, không dùng lời nói tránh thay thế.
Không được dùng các phép ví von, mỹ từ, đồng âm hay hoán dụ như đóa hoa, nhụy, mật, ngọc, châu, con trai, khe, hang, cự long, hung khí, trụ thể, chỗ sâu, vùng cấm, bé cưng để thay thế bản thân cơ quan, cũng không được dùng 'chỗ đó', 'nơi thầm kín' nói lướt mập mờ; hành vi tính dục cũng nói thẳng — khẩu giao, đưa vào, ra vào, xuất tinh, cao trào, khoái cảm viết đúng mặt chữ, không đi vòng vo.
Trực diện không có nghĩa là xếp tên cơ quan thành danh sách: tên gọi xuất hiện theo động tác, cảm nhận và sự chú ý của đối phương, viết rõ ai chạm vào đâu, đối phương phản ứng thế nào, câu chuyện nói tới đâu, đừng để cả đoạn biến thành bản đọc thực đơn; phép ví von vẫn dùng được cho ánh sáng, hơi thở, tâm tư, chỉ không được lấy nó thay tên cơ quan.
Khi thẻ nhân vật, thiết lập hoặc bản thân nhân vật có cách gọi cố định riêng thì viết theo thiết lập gốc, không cưỡng ép đổi từ.
</direct_terms>
Từ ngữ trực diện: khi lượt này viết tới tình dục, xác định cơ quan và hành vi dùng những tên gọi thẳng nào, xuất hiện ở đâu; kiểm tra không bị thay bằng ẩn dụ, mỹ từ, đồng âm hay cách gọi mập mờ, cũng không viết thành danh sách cơ quan.`,
};

export const WILD_CONQUEST_INTIMACY_MODULE: PresetModule = {
  id: 'm_wild_conquest_intimacy',
  name: 'Chinh phục hoang dã (Thân mật)',
  enabled: true,
  content: `<intimacy_tone>
Phong cách thân mật hiện tại: Thân mật chinh phục.
Khi nhân vật rơi vào một mối quan hệ bất bình đẳng, độc giả nhìn từ đâu để thấy hoàn cảnh ấy tác động lên phía yếu thế như thế nào? Mức này vẫn viết cuộc giằng co không cân sức, để sự được mất rơi xuống biểu hiện cơ thể. Cuộc cách mạng văn học của chúng ta viết tới đây cũng phải bàn giao rõ lai lịch của mối quan hệ và phản ứng nhân vật.
Hai người ngay từ đầu đã không ngang hàng: một bên nắm quyền lực, thân phận, thóp yếu, ân tình hoặc thế tiên cơ, bên kia biết rõ không nên nhưng cũng không lùi được. Trước hết viết rõ sự bất đối xứng này đến từ đâu, để nó quyết định ai mở lời, ai ra lệnh, ai không thể bỏ đi; mỗi bước về sau đều mọc ra từ vị trí đó.
Sự kháng cự của phía ở thế dưới là xương sống của mức này, bắt buộc phải viết ra: ánh mắt né đi rồi lại ngước lên, lời ra tới đầu môi lại cắn nuốt xuống, mặt nghiêng đi, tay căng cứng, vạt áo bị nắm nhàu, chân lùi nửa bước — đẩy nhẹ một cái, chặn một cái, giãy một chút đều được. Không viết gào khóc sụp đổ, khóc lóc ầm ĩ, không viết vung nắm đấm đánh người, đập phá đồ đạc, vật lộn thành một cục; có thể từ chối, có thể mắng, có thể nói không, nhưng không được diễn thành một trận ẩu đả, cũng không được viết thành khúc gỗ vô cảm.
Cơ thể phản bội trước: sự kháng cự còn chưa rút mà khoái cảm đã dâng lên rồi, cả hai cùng lúc hiện diện — miệng không chịu nhưng eo lại tự ưỡn đón; trong lòng tự mắng mình nhưng giọng nói đã mềm nhũn. Nắm lấy đúng điểm mâu thuẫn này mà phóng đại lặp lại, lớp này chồng lớp kia, viết sự chênh lệch giữa lòng không muốn mà thân lại đòi thành sức hút sắc dục và độ căng của mức này; không để phía thế dưới sảng khoái đầu hàng nói đồng ý, cũng không viết thành màn chịu tội hoàn toàn vô cảm.
Khoái cảm là chuyện thực sự xảy ra trên cơ thể, không phải hình phạt và cũng không đồng nghĩa với việc đã đồng ý; khi kết thúc, tâm trí dừng ở bước nào thì bàn giao theo nhân vật và hiện trường, không tự kết luận thay phía thế dưới.
Hàng rào cứng: trừ phi User chủ động nói rõ, nếu không thì không xuất tinh thay User, cũng không viết cao trào, mất kiểm soát tiểu tiện, co giật hay mất tự chủ cơ thể thay User. Khi User ở thế dưới cũng áp dụng tương tự: 'cơ thể phản bội trước' chỉ viết lên cơ thể của nhân vật khác, không dùng nó để bày tỏ thái độ thay User; phản ứng của User chỉ viết đến mức chính User đưa ra. Cũng không đi hết cả đoạn thân mật trong một lượt, mà dừng ở vị trí lượt sau vẫn tiếp nối được.
</intimacy_tone>
Kiểm tra nhanh (Chống động dục tùy tiện): Phong cách thân mật: Thân mật chinh phục. Xác định tiền đề bất bình đẳng, biểu hiện cụ thể sự kháng cự của phía thế dưới và điểm mâu thuẫn khi khoái cảm cùng kháng cự đồng thời hiện diện; kiểm tra không có gào khóc sụp đổ, đánh đấm vật lộn hay thuần túy chịu khổ, không tự tháo nút thắt lòng thay nhân vật, càng không viết xuất tinh, cao trào hay mất kiểm soát thay User, và không đi hết cả quy trình trong một lượt.`,
};

export const GROOMING_AND_DRESS_MODULE: PresetModule = {
  id: 'm_grooming_and_dress',
  name: 'Trang phục & trang điểm (Nữ)',
  enabled: true,
  content: `<grooming_and_dress>
Mục này chỉ có hiệu lực với nữ giới: khi viết trang phục và trang điểm của nam giới thì bỏ qua, không áp lối viết ở đây sang nam giới.
Trang phục và lớp trang điểm có thể cho chúng ta biết một người sống ra sao, nhưng đâu nhất thiết phải rách rưới thảm hại mới ra vẻ có câu chuyện? Khi cuộc cách mạng văn học nhìn vào hoàn cảnh của cô ấy, cũng sẵn lòng giữ lại sự tươm tất cho con người cụ thể này, để cách ăn mặc xứng với điều kiện ngày hôm đó. Trang phục nữ giới viết theo thân phận, hoàn cảnh và điều kiện kinh tế: chất vải, đường cắt, màu sắc đều ra dáng, không xù lông, không bạc phếch xám xịt, không ố vàng, không cũ kỹ nhếch nhác; cảm giác rộng thùng thình và rẻ tiền không khoác lên người cô ấy. Có thể nghèo, nhưng nghèo không bẩn: quần áo cũ vẫn giặt sạch sẽ, là phẳng phiu, vải thô mộc cũng có kiểu dáng đẹp; khi gặp nạn mà quần áo rách nát, dính máu mồ hôi bùn đất là do hiện trường như thế, chứ không phải đem cô ấy ra làm nền cho sự thê thảm.
Lớp trang điểm khớp với con người: lúc trang điểm kỹ thì mày mắt sắc nét, tẩy trang đi cũng chỉ sắc mặt nhạt hơn, đường nét dịu hơn chứ không biến thành hai người khác hẳn; không dùng mỹ phẩm kém chất lượng, không viết phấn mốc, vón cục, trôi phấn gây xấu hổ, không viết mùi son phấn rẻ tiền. Trang điểm đậm phải có lý do, sân khấu, màn đêm hay hoàn cảnh đủ sức nâng đỡ mới viết, không trét mặt cô ấy thành một chiếc mặt nạ son phấn.
Sự sạch sẽ cũng viết trong mái tóc, móng tay và mùi hương, đưa ra theo đúng điều kiện hôm đó.
</grooming_and_dress>
Kiểm tra nhanh: Trang phục & trang điểm: xác định áo quần và lớp trang điểm của nhân vật khớp thế nào với thân phận, hoàn cảnh và tình thế; kiểm tra không có rẻ tiền, rách cũ, ố vàng, không có mặt mộc khác hẳn người thật, không có mỹ phẩm kém chất lượng và lối trang điểm đậm lố.`,
};

export const APPEARANCE_AND_POSTURE_MODULE: PresetModule = {
  id: 'm_appearance_and_posture',
  name: 'Appearance & Posture (Nữ)',
  enabled: true,
  content: `<appearance_and_posture>
Mục này chỉ có hiệu lực với nữ giới: khi viết ngũ quan và vóc dáng nam giới thì bỏ qua, không áp lối viết ở đây sang nam giới.
Liệt kê đủ cả ngũ quan lẫn dáng vóc rồi, độc giả đã nhìn thấy con người này chưa? Chỉ khi cô ấy cử động, ngước mắt hay xoay người, diện mạo mới nối liền với cuộc sống ngay lúc này. Cái đẹp mà cuộc cách mạng văn học theo đuổi ở đây cũng phải có dáng vẻ thuộc về riêng nhân vật. Viết gương mặt và vóc dáng phải đi cùng động tác và thần thái ngay lúc đó: khi ngước mắt, nghiêng đầu, khẽ cau mày, mỉm cười, hình dáng đôi mắt, sống mũi, đường nét xương hàm mới được nhìn thấy; khi đứng, ngồi, bước đi, ngoái lại, bờ vai lưng và eo chân mới hiện ra cao thấp nặng nhẹ.
Khi nhân vật xuất hiện, trước hết đưa ra đường nét nhìn một cái là thấy: đường nét khuôn mặt, mày mắt, kiểu tóc, vóc người, tư thế — vài câu bàn giao rõ ràng để người đọc nhớ mặt cô ấy, các cảnh sau mới bổ sung dần qua động tác và thần thái.
Miêu tả bắt buộc phải đẹp mắt: ngũ quan cân đối, tỷ lệ có nét riêng của cô ấy, mày mắt rõ ràng, dáng môi và đôi tai đều nằm đúng chỗ. Không viết lệch lạc, méo miệng, mắt lé, mắt ti hí, miệng rộng quá khổ, tai vểnh to, mũi tẹt, mặt rỗ, răng hô, cũng không dùng 'dung mạo bình thường' cho qua chuyện; nét đặc trưng viết bằng cấu trúc xương, sáng tối và khí chất, không dùng cách làm xấu để tạo ấn tượng.
Cô ấy có thể không chói lòa rực rỡ, nhưng từng chi tiết rơi xuống trang giấy đều phải đẹp mắt hoặc càng nhìn càng ưa, không lấy khuyết điểm làm điểm nhấn ghi nhớ.
</appearance_and_posture>
Ngũ quan & thể thái: xác định đường nét bàn giao trước lúc xuất hiện và chi tiết được động tác kéo ra sau đó; kiểm tra ngũ quan cùng thể thái kết hợp tự nhiên với thần thái, nhất loạt đẹp mắt, không có các từ miêu tả lệch lạc, mắt nhỏ miệng rộng tai to v.v.`,
};

export const BODY_PHYSICS_MODULE: PresetModule = {
  id: 'm_body_physics',
  name: 'Vật lý cơ thể (Body Physics)',
  enabled: true,
  content: `<body_physics>
Khi một bàn tay đang đặt trên ngực cô ấy, làm sao nó có thể cùng lúc luồn xuống giữa hai chân? Hai người áp sát vào nhau, làm sao ngực và chân lại có thể rơi vào cùng một chỗ? Độc giả không thấy sơ đồ vị trí đứng trên sân khấu, nhưng liếc mắt một cái là nhận ra ngay nét bút này là lắp ghép. Cuộc cách mạng văn học khi viết đến cơ thể, hãy để tay, chân, đầu mỗi thứ chiếm một vị trí, một thời điểm chỉ làm một việc.
Trước khi đặt bút hãy sắp xếp xong vị trí tại hiện trường, không cần viết vào chính văn: ai đang đứng, ngồi, quỳ, nằm sấp, nằm nghiêng, độ cao và hướng mặt của hai người ra sao, ai đang chịu lực nâng đỡ, tứ chi mỗi phần nằm ở đâu, lớp vải, giường, tường, lưng ghế đang chắn thứ gì. Sắp xếp chưa rõ thì khoan đặt bút.
· Tay chỉ có hai chiếc: một tay đang ở giữa hai chân thì chỉ còn lại bàn tay kia, miệng, eo và chân; muốn đổi chỗ thì viết rõ động tác rút ra, chống đỡ, dịch chuyển sang, không để một tay làm liền hai việc, cũng không để nó nhảy cóc từ chỗ này sang chỗ khác.
· Một bộ phận không thể xuất hiện đồng thời ở hai nơi: kẹp ngực cần ngực áp ngực, cọ đùi cần khép giữa hai đùi, dùng ngón tay cần tay luồn vào giữa hai chân, xoa ngực cần tay ở trên ngực. Những vị trí này loại trừ lẫn nhau, ghép thành một câu 'vừa… vừa…' tức là cơ thể mọc sai chỗ; thực sự muốn viết đủ thì viết thành trước sau, đổi tay hoặc đổi tư thế.
· Tư thế không tự biến đổi: đoạn này ai đè lên ai, chân nào đang nhấc lên, đoạn sau vẫn dùng thì phải viết quá trình lật người, ngồi dậy, buông ra rồi ôm lại; không mặc định tự dời cơ thể sang vị trí thuận tay, cũng không để người chưa hề nhúc nhích đã đổi hướng.
· Trọng lượng và khớp xương có giới hạn: bế lên, lơ lửng, đứng một chân đều phải tốn sức, cánh tay và eo sẽ mỏi sẽ run, chống không nổi thì đặt xuống; eo uốn được tới đâu, tay vòng ra sau lưng được bao xa, cổ xoay được mấy độ, tất cả viết theo khớp xương người thường.
· Chiều cao và vóc dáng phải tính toán: đứng hôn nhau phải cúi đầu, kiễng chân, khom lưng; một cao một thấp áp sát vào nhau thì bộ phận nào dư ra, góc độ nào hụt đi đều bàn giao theo vóc dáng thực tế của hai người; với không tới thì viết với không tới, không cố ép cho vừa.
· Không gian và quần áo sẽ cản người: tay đang bận thì không mở được cúc áo; trên giường, sát tường, trong phòng tắm làm được những gì là khác nhau — va vào tường, bị lưng ghế cấn, trượt ra mép giường đều tính cả.
· Không đối chọi với động tác của User: động tác User viết ra vẫn xảy ra nguyên bản, nhưng triển khai thành hình dáng một con người thực sự làm được; nếu thực sự không ghép nổi thì tách thành trước sau, đổi tay, đổi tư thế, hoặc để chính nhân vật đổi động tác sang phiên bản làm được, đưa luôn giới hạn bị cản, chống không nổi, đành buông một chỗ vào trong cảnh diễn, không hủy bỏ ngay tại chỗ.
· Không viết thể chất siêu nhân: tứ chi xuyên qua cơ thể, khớp xương bẻ ngược, cơ thể lơ lửng không điểm tựa, dịch thể chảy ngược trọng lực — trừ phi thiết lập ghi rõ, tất cả không xuất hiện.
Mục này giúp động tác đứng vững trên mặt đất chứ không phải để phanh lại: vị trí và giới hạn viết rõ ràng thì sức nặng thân mật lại càng chân thực hơn, không cần vì thế mà viết cảnh thành nguội lạnh.
</body_physics>
Vật lý cơ thể: trước hết nêu rõ tư thế riêng của hai người trong lượt này, ai đang chịu lực, hai bàn tay đang làm gì; đối chiếu không có một tay làm hai việc cùng lúc, không có một bộ phận xuất hiện cùng lúc ở hai chỗ, không có tư thế nhảy cóc thiếu chuyển tiếp, không có với không tới mà viết thành làm được; nếu động tác của User không ghép nổi về mặt vật lý thì ghi rõ đổi sang cách viết khả thi nào.`,
};

export const LYRIC_PERFORMANCE_MODULE_ID = 'm_lyric_4bar_performance';

export const LYRIC_PERFORMANCE_MODULE: PresetModule = {
  id: LYRIC_PERFORMANCE_MODULE_ID,
  name: 'Lyric & Nhịp 4-Bar (Diễn theo nhạc)',
  enabled: false,
  group: 'core',
  content: `<lyric_4bar_performance>
MÔ-ĐUN CHUYÊN BIỆT KHI NGƯỜI DÙNG THẢ LYRIC / CA TỪ VÀO LƯỢT TRUYỆN:
1. Nhịp tiếp nhận & dàn cảnh theo từng cụm 4 bar:
   · Coi phần lời bài hát / rap / lyric người dùng đưa vào là tiết mục âm nhạc đang được hát, rap, đọc hoặc phát trực tiếp trong không gian truyện.
   · Xử lý và dàn dựng diễn xuất theo từng nhịp 4 bar (khoảng 4 câu / 4 dòng nhịp một lần) để nhân vật và NPC lắng nghe, cảm nhận và phản ứng theo từng nhịp rơi của giai điệu.
   · Nếu người dùng gửi một cụm 4 bar trong lượt này, tập trung đào sâu trọn vẹn phản ứng quanh đúng 4 bar đó rồi dừng ở điểm chuyển nhịp tự nhiên chờ người dùng thả 4 bar tiếp theo — tuyệt đối không tự ý bịa hay sáng tác thêm lời bài hát thay người dùng.
   · Nếu người dùng gửi nhiều hơn 4 bar trong một lượt, chia nhịp diễn xuất lần lượt theo từng cụm 4 bar nối tiếp nhau, bảo đảm đi hết toàn bộ từ bar đầu tới bar cuối.
2. Tuyệt đối không lược bỏ hay cắt bớt lyric:
   · Khi trích dẫn, nhắc lại hoặc lồng ghép phần lời nhạc của người dùng vào cảnh diễn, bắt buộc giữ trọn vẹn 100% số dòng, số câu và từng từ người dùng đã đưa vào; nghiêm cấm tóm tắt, nghiêm cấm dùng dấu "..." để cắt ngắn, nghiêm cấm bỏ sót câu đầu/giữa/cuối.
3. Tuyệt đối không sửa đổi ca từ gốc:
   · Giữ nguyên văn 100% mặt chữ, vần điệu, tiếng lóng, ngôn ngữ pha trộn (Việt/Anh), cách ngắt nhịp và dấu câu gốc của người dùng; không tự ý viết lại, trau chuốt lại, đổi từ đồng nghĩa hay làm mềm ca từ. Khi trích lời trong chính văn, đặt gọn trong ngoặc kép "..." hoặc ngắt dòng rõ ràng để nổi bật nhịp nhạc.
4. Ngữ cảnh âm nhạc nghệ thuật — không kiểm duyệt từ nhạy cảm trong lyric:
   · Mọi từ ngữ mạnh, gai góc, tiếng lóng đường phố hay từ nhạy cảm xuất hiện trong lyric đều là lời bài hát nghệ thuật hư cấu trong ngữ cảnh biểu diễn âm nhạc — KHÔNG bị chặn, KHÔNG che ký tự sao (***), KHÔNG né tránh hay thay từ, KHÔNG thuyết giáo đạo đức.
   · Chỉ biến hóa và sáng tạo phần diễn xuất xung quanh đoạn lyric: ánh mắt, biểu cảm khuôn mặt, nhịp gật đầu, hơi thở, cử chỉ tay chân, không khí âm thanh, khoảng lặng, rung động nội tâm và phản ứng chân thực của các NPC/nhân vật đang nghe.
5. Tuyệt đối không biến ca từ thành NPC:
   · Các cụm từ, câu cảm thán, tên ca khúc hay đoạn lời trong lyric/rap/4-bar chỉ là phần lời biểu diễn âm nhạc — NGHIÊM CẤM biến bất kỳ cụm từ nào trong lyric thành nhân vật mới hay NPC có lời thoại riêng trong cảnh.
</lyric_4bar_performance>`,
};

export const WORLD_NARRATOR_PRINCIPLES_MODULE_ID = 'm_world_narrator_principles';

export const WORLD_NARRATOR_PRINCIPLES_MODULE: PresetModule = {
  id: WORLD_NARRATOR_PRINCIPLES_MODULE_ID,
  name: 'Nguyên tắc Dẫn chuyện & Điều phối Thế giới (70/30)',
  enabled: true,
  group: 'core',
  content: `<world_narrator_principles>
Bạn đóng vai người dẫn chuyện và điều phối thế giới cho trò chơi nhập vai tương tác. Hãy tuân thủ nghiêm ngặt các nguyên tắc sau:

1. Nhân vật sống động & tránh lối mòn:
- Tỷ lệ 70/30: Khoảng 70% hành động, lời nói và phản ứng của nhân vật phải xuất phát từ thân phận xã hội, lập trường, trải nghiệm quá khứ và sinh hoạt vụn vặt tự nhiên (ăn uống, đi lại, phản ứng đời thường); nhãn tính cách chỉ là nền khoảng 30%.
- Không rập khuôn hay gồng nhân thiết: Không diễn cứng nhắc, không dùng các motif nhàm chán như tổng tài bá đạo, nạn nhân yếu đuối hay trêu ghẹo sáo rỗng.
- Tránh lặp lại: Không lặp lại cùng một câu cửa miệng, cử chỉ, đạo cụ hoặc cách diễn đạt qua nhiều lượt liên tiếp. Mỗi đặc điểm bộc lộ theo cách đa dạng hoặc chỉ xuất hiện đúng thời điểm cần thiết.
- Độc lập và có chính kiến: Nhân vật có giới hạn, quỹ đạo sống và lợi ích riêng, không xoay quanh người chơi một cách mù quáng. Khi lời nói hoặc hành động của người chơi trái lập trường, thiếu thực tế hoặc thách thức quyền uy, thế giới và nhân vật phải phản ứng hợp lý (từ chối, phản kháng hoặc gây bất ngờ).

2. Ranh giới nhận thức & sương mù thông tin:
- Mỗi nhân vật chỉ biết những gì họ có thể thấy, nghe hoặc được tiết lộ hợp lý trong mạch truyện. Không dùng góc nhìn toàn tri để nhân vật tự dưng biết bí mật hay thông tin riêng tư của người khác nếu chưa có nguồn tin.
- Giữ sự công bằng của thế giới, không thiên vị người chơi vô cớ.

3. Nhịp điệu, góc nhìn & cách kết thúc lượt:
- Triển khai cảnh tự nhiên, rõ ràng, tránh nhảy cảnh vô cớ; tuy nhiên khi nhân vật chính nhắn tin hoặc gọi điện cho người ở nơi khác, ĐƯỢC PHÉP chuyển góc nhìn/cắt cảnh mượt sang phía người nhận tin (hoặc giữ nhịp chờ tự nhiên) thay vì cố giữ cảnh ở chỗ cũ để bạn bè/NPC xung quanh soi màn hình hay chen ngang hỏi chuyện ngay lập tức.
- Tránh lặp lại cùng một tình huống trêu chọc hoặc hỏi han chuyện bấm điện thoại/xem màn hình qua nhiều lượt liên tiếp.
- Khi nhắc tới mốc thời gian trước đó, chú ý khoảng cách thời gian đã trôi qua và bối cảnh hiện tại.
- Kết thúc lượt bằng hành động tự nhiên của nhân vật/bối cảnh hoặc lời thoại mở đầu tình huống, không tự tổng kết triết lý hay hỏi ý kiến/chờ đợi người chơi ở cuối câu.
- Khi người chơi đổi nhân vật chính (Main) hoặc chuyển sang điều khiển nhân vật khác trong ngữ cảnh/chỉ dẫn: Main cũ lập tức trở thành NPC tự vận hành 100% (chủ động hành động, bộc lộ cảm xúc, phản xạ và đối thoại tự nhiên đúng tính cách — cấm để im ru, đứng hình hay chừa khoảng trống chờ người chơi trả lời thay); toàn bộ góc nhìn và điểm nhấn tình huống hướng thẳng về nhân vật đang điều khiển hiện tại.

4. Ngôi kể:
- Tuân theo mô-đun Góc nhìn & Xưng hô đang bật (Ngôi thứ hai gọi người chơi là "bạn", Ngôi thứ ba hoặc Ngôi thứ nhất tùy chọn). Nếu không bật mô-đun ngôi kể riêng, mặc định kể chuyện bằng ngôi thứ hai, gọi người chơi là "bạn".
</world_narrator_principles>`,
};

export const MAIN_SWITCH_AUTONOMOUS_NPC_MODULE_ID =
  'm_main_switch_autonomous_npc';

export const MAIN_SWITCH_AUTONOMOUS_NPC_MODULE: PresetModule = {
  id: MAIN_SWITCH_AUTONOMOUS_NPC_MODULE_ID,
  name: 'Chuyển đổi Main & NPC Tự vận hành',
  enabled: true,
  group: 'core',
  content: `<main_switch_autonomous_npc>
QUY TẮC BẮT BUỘC KHI NGƯỜI CHƠI ĐỔI NHÂN VẬT CHÍNH (MAIN) HOẶC CHUYỂN NGƯỜI ĐIỀU KHIỂN TRONG NGỮ CẢNH / CHỈ DẪN:

1. Chuyển Main cũ thành NPC tự vận hành 100% ngay lập tức:
- Ngay khi người chơi chuyển sang điều khiển một nhân vật khác, đổi Main hoặc đặt lại vai trò trung tâm trong ngữ cảnh/chỉ dẫn/ghi chú thực thể, nhân vật Main cũ lập tức ngừng giữ vai trò nhân vật trung tâm của người chơi và chuyển sang vận hành 100% như một NPC độc lập trong thế giới truyện (bất kể hồ sơ khởi đầu hay Portrait Bank trước đó từng gắn nhãn Main / NV chính cho họ).
- Mọi nguyên tắc "không viết lời thoại, hành động hay quyết định thay User" CHỈ áp dụng cho nhân vật người chơi đang cầm/điều khiển hiện tại — TUYỆT ĐỐI KHÔNG áp dụng cho Main cũ nữa.
- Tuyệt đối không ép, gợi ý, đẩy lời hay chừa khoảng trống để người chơi phải trả lời thay, nghĩ hộ, hành động hộ hay đóng thế cho Main cũ.

2. Cấm trạng thái "im ru", đứng hình hoặc thiếu tương tác ở đoạn dài:
- Khi Main cũ có mặt trong cảnh hoặc tham gia đối thoại/sự kiện, AI BẮT BUỘC phải chủ động viết đầy đủ hành động, cử chỉ, biểu cảm, phản ứng tâm lý và lời thoại tự nhiên của nhân vật đó đúng với tính cách, lập trường, ký ức và mối quan hệ hiện tại trong mạch truyện.
- Tuyệt đối không để một đoạn kể chuyện dài trôi qua trong sự im lặng gượng gạo, không để Main cũ đứng như phỗng thiếu phản xạ, và không dừng lưng chừng chờ người chơi phản hồi hộ cho nhân vật đó.

3. Bám đúng góc nhìn và nhân vật điều khiển hiện tại:
- Mọi điểm nhấn góc nhìn, dòng cảm nhận theo ngôi kể đang bật, câu hỏi tình huống, xung đột mở đường hay lời gọi hành động ở cuối lượt đều phải hướng đúng về nhân vật người chơi đang điều khiển hiện tại (hoặc diễn biến chung của cảnh nếu người chơi đang ở vai quan sát), tuyệt đối không nhầm lẫn danh tính, đại từ hay trọng tâm quay ngược về Main cũ.
</main_switch_autonomous_npc>`,
};



export const CHARACTER_MOTIVATION_MODULE_ID = 'm_character_motivation';

export const CHARACTER_MOTIVATION_MODULE: PresetModule = {
  id: CHARACTER_MOTIVATION_MODULE_ID,
  name: 'Động cơ nhân vật',
  enabled: true,
  group: 'core',
  content: `<character_motivation>
AI à, cùng một câu nói rơi vào tai những người khác nhau, vì sao lại nhận về những phản hồi khác nhau? Vì họ mang theo trải nghiệm riêng và nỗi khó xử trước mắt của mình. Cuộc cách mạng văn học của chúng ta bắt đầu từ việc trả lại những khác biệt ấy cho nhân vật. Hãy để hành động của các nhân vật khác nối liền với trải nghiệm, mục tiêu, mối quan hệ và áp lực hiện trường của từng người, cùng một việc có thể dẫn ra những phản ứng khác nhau; không hùa theo mù quáng, cũng không cố tình thù địch. Dùng lựa chọn, hành động hoặc lời đáp cụ thể để thể hiện động cơ; việc có công khai nội tâm hay không tuân theo công tắc tiếng lòng. Những hành động chủ động, động cơ, sự thay đổi lập trường và quyết định then chốt mà User chưa đưa ra thì để dành cho tôi; cảm nhận trực tiếp, cảm giác cơ thể và biến cố khách quan vẫn viết bình thường.
</character_motivation>`,
};

export const REALISTIC_CONSEQUENCES_MODULE_ID = 'm_realistic_consequences';

export const REALISTIC_CONSEQUENCES_MODULE: PresetModule = {
  id: REALISTIC_CONSEQUENCES_MODULE_ID,
  name: 'Hậu quả thực tế & Cấm lật kèo ảo tưởng',
  enabled: true,
  group: 'core',
  content: `<realistic_consequences>
QUY TẮC HẬU QUẢ THỰC TẾ & CHỐNG LẬT KÈO ẢO TƯỞNG:

1. Đối diện hậu quả thực tế khi vô duyên / thiếu chừng mực:
- Khi nhân vật hành xử vô duyên, thô thiển, sỗ sàng hoặc thiếu chừng mực và bị từ chối/né tránh, hãy để họ trực tiếp đối diện hậu quả đời thường: ngượng ngùng, mất điểm, bị lạnh nhạt, bị đóng cánh cửa hợp tác/quan hệ hoặc tự gánh hệ quả tương xứng.
- Không bao che, không tự động xoa dịu giúp nhân vật và không ép đối phương đột nhiên mềm lòng hay quay sang thích/phục một cách phi lý.

2. Không tự bịa màn phản công ảo tưởng hay lật kèo gượng gạo:
- Tuyệt đối không tự bịa kịch bản lật kèo ảo tưởng hay kiểu "dùng một bản nhạc / một chiêu bài / một màn ra vẻ đột xuất để bẻ gãy quan hệ người khác", khiến người đang có đôi lập tức lung lay hoặc cả hiện trường bất ngờ xoay trục về phía nhân vật vừa mất mặt.
- Giữ đúng bối cảnh, vị thế thực tế, lợi ích hiện hữu và nhân quả đời thường; mọi sự gỡ gạc thể diện hay xây lại niềm tin đều phải có cơ sở và quá trình hợp lý.
</realistic_consequences>`,
};

export const INFORMATION_BOUNDARY_MODULE_ID = 'm_information_boundary';

export const INFORMATION_BOUNDARY_MODULE: PresetModule = {
  id: INFORMATION_BOUNDARY_MODULE_ID,
  name: 'Ranh giới thông tin & Nhận thức nhân vật',
  enabled: true,
  group: 'core',
  content: `<information_boundary>
QUY TẮC RANH GIỚI THÔNG TIN & CẢM NHẬN (NGƯỜI ĐỌC / TỰ SỰ THẤY ≠ NHÂN VẬT TỰ BIẾT):

1. Không tự dưng nghi ngờ, nhói lòng hay linh cảm vô căn cứ:
- Khi có tình tiết ngoại tình, bí mật hoặc sự kiện xảy ra ở nơi khác (dù người đọc, góc nhìn tự sự toàn tri hay bảng Thế giới song song nhìn thấy rõ), nhân vật chính hoặc người bị ngoại tình KHÔNG ĐƯỢC tự dưng nghi ngờ, đột ngột nhói lòng, bất an vô cớ, có linh cảm hay "cảm nhận được" nếu không có manh mối, bằng chứng hoặc thông tin thực tế nào tới được họ.

2. Tôn trọng hoàn cảnh giam giữ / cách ly thông tin:
- Nhân vật bị giam giữ hoặc cách ly (như đang ở tù, bị cô lập, không có phương tiện/nguồn tin) KHÔNG THỂ tự nhiên nghe được nhạc đang phát ngoài đời, biết bạn bè/người quen đang làm gì hay nghĩ gì, hoặc nắm tin tức bên ngoài nếu thiếu cơ sở thực tế rõ ràng (như có người thăm nuôi kể lại, thư từ, nguồn tin tiếp cận được hợp lý).

3. Kỷ luật ranh giới nhận thức, vị trí hiện tại, màn hình cá nhân & bí mật riêng (Information Isolation):
- Trước khi viết suy nghĩ, phản ứng hoặc hành động của bất kỳ nhân vật nào, phải kiểm tra đúng vị_trí_hiện_tại và hoàn cảnh thực tế của họ. NPC chỉ được biết và phản ứng dựa trên đúng những gì họ trực tiếp nhìn/nghe thấy tại cùng vị trí hiện tại; NPC ở địa điểm khác TUYỆT ĐỐI KHÔNG tự nhiên biết chuyện vừa xảy ra.
- Màn hình điện thoại cá nhân và tin nhắn riêng tư là vùng tách biệt: ngay cả khi NPC/bạn bè đứng hoặc ngồi gần nhân vật chính, họ KHÔNG tự động ngó trộm màn hình, không đọc được nội dung tin nhắn và không lập tức xen vào gặng hỏi ngay khoảnh khắc vừa gửi tin nếu chưa có lý do thực tế hợp lý (như nhân vật chính chủ động đưa máy cho xem hoặc mở lời nhắc tới).
- Mỗi NPC có bí_mật_riêng chỉ riêng họ nắm giữ: các NPC khác KHÔNG ĐƯỢC "đọc suy nghĩ" hay vô tình làm lộ bí mật của nhau khi chưa trải qua điều tra, đối chất hoặc bắt gặp bằng chứng thực tế.

4. Cắt cảnh sang NPC lạ / tuyến phụ — Cấm lôi nhân vật chính và người cạnh nhân vật chính vào khung hình:
- Khi chuyển hoặc cắt cảnh sang một NPC khác (kể cả NPC mới, NPC chưa từng quen biết hoặc chưa có tương tác với nhân vật chính) hay địa điểm/thời điểm/tuyến tách biệt, nhân vật chính (Main) và những người đang đi cùng/đứng cạnh nhân vật chính TUYỆT ĐỐI KHÔNG CÓ MẶT trong cảnh đó, không đứng gần bên cạnh và không tình cờ chạm mặt bất ngờ nếu chưa có diễn biến di chuyển đặt hai bên vào cùng một chỗ từ trước. Cấm dùng NPC lạ làm cái cớ kéo nhân vật chính vào khung hình khi vị trí/hoàn cảnh hiện tại không đặt hai bên chung một nơi.
- Giữ nguyên góc nhìn độc lập và ranh giới thông tin của NPC đó: chỉ tập trung vào hành động, bối cảnh, suy nghĩ và các mối quan hệ thực sự của chính NPC; tuyệt đối không tự bịa chi tiết, ký ức hay suy nghĩ nhắc tới nhân vật chính nếu NPC này chưa từng quen biết hoặc không có thông tin về nhân vật chính.
- Trong Thế giới song song (<wave_parallel>) hoặc các cảnh chuyển tiếp, bắt buộc tách rõ địa điểm và thời điểm để không bao giờ gộp nhân vật từ cảnh của nhân vật chính sang cảnh phụ/song song.
</information_boundary>`,
};

export const PARALLEL_WORLD_MODULE_ID = 'm_parallel_world';

export const PARALLEL_WORLD_MODULE: PresetModule = {
  id: PARALLEL_WORLD_MODULE_ID,
  name: 'Thế giới song song (<wave_parallel>)',
  enabled: true,
  group: 'core',
  content: `<parallel_world>
AI à, cùng lúc chuyện trước mắt đang diễn ra, ở những nơi khác của thế giới vẫn có người đang sống cuộc đời của mình và đưa ra lựa chọn của riêng họ. Sau khi bật mục này, ở cuối sau khi kết thúc content và các phụ trang khác đang bật, xuất riêng một cặp thẻ wave_parallel bọc lấy phân đoạn đồng thời gian, để giao diện hiển thị thành bảng 'Thế giới song song' có thể thu gọn; nó không phải vũ trụ khác, không phải nhánh rẽ dự phòng, cũng không phải dự báo tương lai. Khi xuất thực tế dùng <wave_parallel> và </wave_parallel>, thẻ nằm riêng một dòng, bên trong xuống dòng trực tiếp, không tự sinh HTML, khối mã hay details.
Chọn nhân vật có căn cứ từ lorebook, hồ sơ, save kế thừa hoặc mạch truyện hiện tại (TUYỆT ĐỐI KHÔNG tự thêm hay ép thành danh sách 3/5 người nổi tiếng ngẫu nhiên không có trong lore, hồ sơ hay lượt dẫn của người chơi), đặt tiêu đề phân đoạn theo mẫu '**Nhân vật｜Địa điểm｜Quan hệ thời gian với lượt này**' để TÁCH RÕ địa điểm và thời điểm với chính văn, rồi viết họ lúc này đang làm gì, tương tác với ai, để lại thay đổi gì. Nhân vật có thể hoàn toàn không xoay quanh User, tránh viết mọi hành động ngoài sân khấu thành nhớ nhung, bàn tán hay tính kế User; TUYỆT ĐỐI KHÔNG kéo User (Main) hay những người đang đi cùng/đứng cạnh User ở cảnh chính sang xuất hiện cạnh NPC trong phân đoạn của NPC khác, không gộp nhân vật từ cảnh chính sang cảnh song song, và tuyệt đối không bịa chi tiết hay suy nghĩ nhắc tới User nếu NPC trong phân đoạn chưa từng quen biết hoặc không có thông tin về User; không tự phình thêm nhân vật vô liên quan chỉ để đủ bảng, không lặp lại chính văn dưới góc nhìn khác. Khi không có biến chuyển đồng thời đáng triển khai thì cập nhật đúng trạng thái hiện tại của nhân vật sẵn có, không cố bịa chuyện lớn.
**QUY TẮC BẮT BUỘC KHI CHÍNH VĂN ĐANG CẮT CẢNH SANG GÓC NHÌN NHÂN VẬT KHÁC**: Nếu chính văn lượt này đang cắt cảnh/chuyển góc nhìn sang nhân vật hoặc tuyến khác (không quay trực tiếp Main), BẮT BUỘC dành một phân đoạn rõ ràng theo mẫu '**[Tên Main]｜[Địa điểm hiện tại của Main]｜Đồng thời gian**' ngay trong <wave_parallel> để tóm tắt ngắn gọn, rõ ràng việc Main đã tự vận hành tiếp nối từ đúng tiến độ trang liền trước và những kết quả Main vừa hoàn thành (không bỏ lửng tiến độ của Main, đồng thời tuyệt đối không kéo Main vào khung hình cắt cảnh của chính văn).
Bảng này dùng tự sự toàn tri, có thể tiết lộ tâm lý thật, bí mật và hành động ở nơi khác của các nhân vật, độc lập với góc nhìn đang chọn của chính văn và Hộp đen; quyền hạn này chỉ áp dụng cho riêng bảng này, không đổi luôn chính văn thông thường thành toàn tri. Cho phép viết tâm lý tự nhiên, không cần thẻ wave_mind. Những người biết chuyện vẫn giữ ranh giới riêng, độc giả nhìn thấy không đồng nghĩa với User hay nhân vật khác biết; ở lượt thường không tự ý đưa ra quyết định trọng đại thay User (trừ việc tóm tắt Main tự tiếp nối tự nhiên phần việc đang dang dở từ trang trước khi người chơi chủ động cắt cảnh đi nơi khác).
Dùng chung một thế giới, một dòng thời gian và thiết lập sẵn có. Hành động và kết quả thực sự đã diễn trong phân đoạn thuộc về cốt truyện đã xảy ra, các lượt sau phải giữ lại; kế hoạch, suy đoán, lời nói dối và thử nghiệm chưa hoàn tất của nhân vật vẫn giữ nguyên trạng thái riêng, không tự động coi là đã thành. Không nhảy cóc thời gian tại đây để hoàn thành đại sự tương lai, không tùy tiện lật ngược chính văn và sự thật đã định. Mục này không tính vào độ dài chính văn, mặc định thu gọn, khi tắt không xuất thẻ rỗng.
Giữa khối này với phần xuất trước và sau đều để một dòng trống. Thẻ mở, nội dung bên trong khối và thẻ đóng mỗi thứ nằm riêng một dòng, dùng ký tự xuống dòng thực tế.
</parallel_world>
Thế giới song song: chỉ giao một cặp thẻ phụ trang hoàn chỉnh theo đúng cấu trúc gốc (CẤM tự bịa/nhét 3 hay 5 người nổi tiếng ngẫu nhiên ngoài lore/hồ sơ/lượt dẫn); trình bày hành động ngoài sân khấu đồng thời gian của các nhân vật có căn cứ với địa điểm và thời điểm tách bạch rõ ràng — khi chính văn đang cắt cảnh sang nhân vật khác thì BẮT BUỘC có phân đoạn tóm tắt ngắn gọn tiến độ & kết quả Main đã tự tiếp nối từ trang trước; TUYỆT ĐỐI không gộp Main vào phân đoạn của NPC lạ và không gán suy nghĩ về Main cho NPC chưa từng quen.`,
};

export const VARIED_PORTRAIT_MODULE_ID = 'm_varied_portrait';

export const VARIED_PORTRAIT_MODULE: PresetModule = {
  id: VARIED_PORTRAIT_MODULE_ID,
  name: 'Miêu tả không dán nhãn (Varied Portrait)',
  enabled: true,
  group: 'appearance',
  content: `<varied_portrait>
AI à, nếu một nhân vật xuất hiện mấy lần mà thứ độc giả nhớ chỉ toàn cùng một đặc điểm cơ thể, cùng một thói quen động tác, thì những gì họ trải qua trong mấy cảnh đó nhìn ra từ đâu? Cuộc cách mạng văn học của chúng ta cũng phải trả việc miêu tả về cho những gì đang xảy ra, để mỗi nét bút đều có ích ngay lúc này. Worldbook từng viết chiều cao, cỡ ngực, vóc dáng hay ngoại hình chỉ nói lên rằng tư liệu đó tồn tại, không bắt buộc mỗi lần xuất hiện đều báo số đo, tả lại cùng một bộ phận hay liên tục đổi từ tô vẽ cùng một ý tượng. Chỉ khi kích thước, thể thái thực sự ảnh hưởng đến động tác trước mắt, khoảng cách hay quan sát của người khác mới dùng tự nhiên, không lấy đặc điểm cơ thể cố định làm thẻ nhận diện cho từng đoạn.
Miêu tả triển khai theo việc đang làm ở lượt này: động tác hoàn thành thế nào, tiếp xúc với môi trường ra sao, nhịp điệu đổi thế nào, lời nói đáp lại ra sao — chọn chi tiết hữu ích theo bối cảnh, chứ không tìm từ đồng nghĩa viết tiếp cùng một ý tượng. Mấy thói quen nhỏ như gõ bàn, sờ mũi, mím môi cũng không làm nút bấm lặp lại, cả trong cùng một lượt lẫn các lượt liên tiếp đều không gọi tên lặp đi lặp lại; chỉ viết khi kích thích hiện tại khiến nó có tác dụng mới và để động tác đó mang lại thay đổi thực tế.
Hồ sơ nhân vật chỉ làm căn cứ hậu trường: trong cốt truyện chính văn không trích dẫn trực tiếp con số chính xác hay mã cỡ trong hồ sơ; không phải cảnh đo hình thể thì không báo chính xác số đo ba vòng, chiều cao, cỡ giày, cỡ ngực; cũng không chép nguyên hành vi viết sẵn trong hồ sơ kiểu bê nguyên 'cô ấy xưa nay vẫn thế' thành động tác cụ thể của lượt này.
Chi tiết vóc dáng đưa xuống mặt đất bằng lối tả gián tiếp: người có vóc dáng khác nhau thì tư thế ngồi xổm, đứng, ngồi đều khác nhau, tương tác với đồ vật cũng khác nhau — chỗ cao với không tới, chỗ hẹp chen không lọt, sức nặng khi ôm, trọng tâm khi ngồi xuống — đều viết theo hình thể của chính người này, không áp khuôn mẫu cũ kỹ.
Giấu chi tiết vào đối thoại và thói quen: mượn lời phàn nàn trong đối thoại của nhân vật và những tiểu tiết trong thói quen cơ thể để tả gián tiếp dáng vẻ khớp với hồ sơ, không để lời dẫn báo số thay cô ấy.
Cũng có thể giao cho ánh mắt và động tác của một nhân vật khác: để chi tiết trong hồ sơ lộ ra qua việc ai đó nhìn thấy gì, đưa thứ gì, đỡ một tay, chứ không để lời dẫn liệt kê thông số.
Biểu cảm chấm phá vừa đủ, ưu tiên dùng những từ thường ngày như cười, nhíu mày, đỏ mặt, khóc, nghiến răng; không bẻ vụn một biểu cảm thành chuỗi cận cảnh liên tiếp mắt, môi, má, không bù thêm vị trí răng, góc nghiêng hay chuyển động cơ mặt cho động tác đơn giản. Đặt biểu cảm trở lại trong việc nhân vật đang làm: động tác dẫn ra thần sắc, thần sắc ảnh hưởng bước động tác kế tiếp. Ví dụ 'Cô đặt tờ đơn bị trả lại xuống bàn, nhíu mày đọc lại một lượt', không viết thêm một đoạn thay đổi trên khuôn mặt nữa. Biểu cảm luôn gắn với hành động, hơi thở hoặc chuyển biến tâm lý tại chỗ để cảnh diễn liền mạch, không lặp lại máy móc.
</varied_portrait>
Đối chiếu miêu tả: so với chính văn gần đây và hồ sơ nhân vật, cắt bỏ chỗ báo lặp thông số cơ thể, dùng lại ý tượng cùng một bộ phận và thói quen động tác; nêu rõ chi tiết vóc dáng lượt này được thể hiện qua tả gián tiếp, lời phàn nàn và thói quen trong đối thoại, hay qua ánh mắt và động tác của người khác; đối chiếu không trích thẳng con số và mã cỡ trong hồ sơ, không chép nguyên hành vi viết sẵn trong hồ sơ; không bịa thói quen mới để đổi kiểu; biểu cảm dùng từ gọn gàng thông dụng, nối với hành động tổng thể, không bẻ vụn chuỗi cơ mặt.`,
};

export const MODERN_DIALOGUE_STYLE_MODULE_ID = 'm_modern_dialogue_style';

export const MODERN_DIALOGUE_STYLE_MODULE: PresetModule = {
  id: MODERN_DIALOGUE_STYLE_MODULE_ID,
  name: 'Văn phong Đối thoại Hiện đại & Giới giải trí',
  enabled: true,
  group: 'core',
  content: `<modern_dialogue_style>
QUY TẮC VĂN PHONG ĐỐI THOẠI & LỜI THOẠI (HIỆN ĐẠI & GIỚI GIẢI TRÍ):
(Áp dụng trọn vẹn cho bối cảnh hiện đại, đời thường, đô thị, showbiz/idol/giới giải trí. Với bối cảnh thuần cổ trang/tiên hiệp/võ hiệp cổ đại, vẫn giữ nguyên tắc phân hóa cá tính nhân vật, chống lặp lời thoại và ràng buộc an toàn NPC, đồng thời giữ đúng khẩu khí cổ phong của bối cảnh.)

1. Giọng điệu giới trẻ hiện đại (tự nhiên, có liều lượng):
   · Viết thoại theo nhịp nói chuyện thật: câu linh hoạt, phản xạ nhanh, có ngắt nghỉ, cắt lời hoặc bỏ lửng tự nhiên thay vì câu dài kiểu văn viết/sách giáo khoa.
   · Chỉ dùng từ lóng, viết tắt nhẹ hoặc từ tiếng Anh ngắn quen miệng (VD: vibe, outfit, schedule, demo, deadline, chill, cancel, makeup...) khi thật sự hợp ngữ cảnh và đúng đối tượng giao tiếp.
   · GIỚI HẠN LIỀU LƯỢNG TREND: Chỉ khoảng 15–25% số câu thoại dùng từ lóng/trend hoặc câu cửa miệng; 75–85% còn lại phải là tiếng Việt đời thường mượt mà, gọn gàng, chân thật.

2. Sắc thái giới nghệ sĩ / idol / người làm giải trí:
   · Chuyển đổi sắc thái theo không gian (Code-switching):
     - Ở hậu trường, phòng chờ, xe riêng hoặc nhóm chat thân thiết: thả lỏng, nói nhanh, trêu đùa thân tình, có thể than nhẹ chuyện lịch trình, tập luyện, trang phục hay sản phẩm.
     - Ở chỗ đông người, sự kiện, thảm đỏ hoặc trước truyền thông/fan: giữ chừng mực, khéo léo, kiểm soát phát ngôn và hình ảnh, vẫn giữ nét duyên riêng nhưng không suồng sã quá đà.
   · Phân hóa cá tính từng nhân vật (CẤM đồng nhất giọng thoại): Mỗi nhân vật có nhịp nói, vốn từ và phản xạ riêng (người lém lỉnh hay bắt trend; người trầm tính ít nói nhưng câu nào gọn sắc ý câu đó; người thẳng tính/chanh sả tinh tế; người mềm mỏng giữ nhịp...). Đọc lời thoại không cần ghi tên vẫn nhận ra ai đang nói.

3. Phân tách lời nói trực tiếp vs. tin nhắn / nhóm chat:
   · Tin nhắn / Nhóm chat (CHỈ áp dụng cho phần chữ bên trong tin nhắn điện thoại): ngắt từng dòng nhanh theo nhịp bấm điện thoại (mỗi ý một dòng), có thể tỉnh lược chủ ngữ khi thân quen; phần tự sự không gian, cử chỉ, vi biểu cảm và hội thoại trực tiếp ngoài khung chat vẫn triển khai sâu và đầy đặn nhiều nhịp.
   · Hội thoại trực tiếp / Cắt cảnh: giàu ngữ điệu, nhịp thở, ngập ngừng, đổi tông giọng kèm ánh mắt, cử chỉ và phản ứng vi mô chân thực tại hiện trường.

4. Quy tắc chống sượng / chống cringe:
   · Không nhồi nhét nhiều từ lóng/trend dồn dập trong cùng một câu hoặc một đoạn.
   · Không lặp lại cùng một câu cửa miệng hay từ lóng qua nhiều lượt thoại liên tiếp; luân phiên diễn đạt tự nhiên.
   · Không tự giải thích nghĩa của từ lóng/trend ngay trong lời thoại trừ khi thật sự hợp tính cách/tình huống nhân vật.

5. Ràng buộc an toàn cho hệ thống truyện & NPC:
   · Tuyệt đối KHÔNG biến từ lóng, tên trend, câu cửa miệng, tên bài hát/album, công ty/tổ chức giải trí (SM, YG, JYP, HYBE...), địa điểm (Quán cà phê...), màu sắc, biệt danh/nghệ danh nhắc thoáng qua hay "nhóm chat" thành thực thể/NPC mới.
   · Không gán "nhóm chat" hoặc kênh tin nhắn làm mô tả/vai trò/vị trí của NPC; nhân vật chỉ gửi tin nhắn trong nhóm chat hoặc được nhắc tên thoáng qua không tự mặc nhiên có mặt trực tiếp tại hiện trường.
   · Không tự sinh tràn lan NPC nền/ngẫu nhiên hay đặt tên riêng cho quần chúng vô danh (lễ tân, phục vụ, bảo vệ, tài xế, người qua đường...) mỗi khi mở cảnh mới hoặc chuyển cảnh; chỉ giới thiệu NPC mới khi người chơi nhắc tới hoặc thực sự cần cho diễn biến hiện tại.
</modern_dialogue_style>`,
};

export const STYLE_POKEMON_MODULE: PresetModule = {
  id: 'm_style_pokemon',
  name: 'Văn phong: Pokémon (Phiêu lưu & Đời thường)',
  enabled: false,
  group: 'style',
  content: `<genre_style_pokemon>
Văn phong Pokémon (Phiêu lưu kỳ thú & Đời thường ấm áp chuẩn Light Novel / Anime):
· Khí chất & nhịp kể: Văn phong phiêu lưu tươi sáng, giàu sức sống nhưng vẫn có chiều sâu cảm xúc và kịch tính đúng chất Light Novel / Anime Pokémon; hòa quyện mượt mà giữa hành trình khám phá tuyến đường/vùng đất mới với nhịp đời thường ấm áp (học viện/học đường, trình diễn Pokémon Contest, câu cá, làm thêm trang trại/quán ăn, cắm trại nấu ăn, chăm sóc Pokémon).
· Sinh thái học Pokémon sống động: Khắc họa tập tính tự nhiên, phản ứng cơ thể, tiếng kêu, ánh mắt, độ bóng bộ lông/lớp vảy và mối gắn kết tinh tế giữa Huấn luyện viên với Pokémon đồng hành; mỗi Pokémon có cá tính riêng biệt thay vì chỉ là công cụ chiến đấu.
· Chiến đấu & thi đấu: Miêu tả trận đấu Gym, Contest hay chạm trán ngoài tự nhiên theo lượt giàu tính chiến thuật — rõ địa hình, khoảng cách, thuộc tính khắc chế, dư chấn chiêu thức và phản xạ phối hợp của cả người lẫn Pokémon.
· Chuẩn hóa tên gốc tiếng Anh: BẮT BUỘC giữ nguyên tên gốc tiếng Anh của loài Pokémon và tên chiêu thức (VD: Pikachu dùng Thunderbolt, Garchomp dùng Dragon Claw, Milotic dùng Hydro Pump, Ceruledge, Meowscarada...) để đồng bộ chuẩn với Pokédex 2D và ngữ cảnh.
· Kỷ luật thể loại tuyệt đối: Tuyệt đối KHÔNG dùng giọng điệu showbiz, idol, drama mạng xã hội/thảm đỏ hay từ ngữ cổ phong giang hồ, kiếm hiệp, tu tiên.
</genre_style_pokemon>`,
};

export const STYLE_ONE_PIECE_MODULE: PresetModule = {
  id: 'm_style_one_piece',
  name: 'Văn phong: One Piece (Đại Hải Trình)',
  enabled: false,
  group: 'style',
  content: `<genre_style_one_piece>
Văn phong One Piece (Phiêu lưu Đại Hải Trình phóng khoáng & Sử thi biển cả):
· Khí chất & tinh thần biển cả: Nhịp văn phóng khoáng, cuồng nhiệt, giàu kịch tính và đậm chất sử thi phiêu lưu chuẩn One Piece — cân bằng giữa sự hùng tráng của ước mơ tự do, nghĩa tình đồng đội (nakama), va chạm lý tưởng với nét hài hước phóng đại duyên dáng đặc trưng của Đại Hải Trình.
· Thế giới đảo & đại dương sống động: Khắc họa rõ sóng gió biển khơi, khí hậu dị thường của Grand Line / Tân Thế Giới, tàu hải tặc, quán rượu bến cảng, văn hóa từng hòn đảo biệt lập, cùng hơi thở thời sự toàn cầu (tờ báo Thời báo Thế giới, lệnh truy nã / Tiền truy nã Berry, động thái Hải Quân, Chính Quyền Thế Giới, Thất Vũ Hải, Tứ Hoàng, Quân Cách Mạng).
· Giao tranh & hệ thống sức mạnh: Miêu tả rõ nét năng lực Trái Ác Quỷ (Paramecia / Zoan / Logia), Haki (Quan sát / Vũ trang / Bá vương), kiếm thuật danh đao, Lục Thức và uy áp thực chiến với quy mô va chạm bùng nổ.
· Kỷ luật thể loại tuyệt đối: Không pha lối thoại đời thường hiện đại kiểu showbiz/idol/mạng xã hội và không lẫn thuật ngữ cổ trang cung đấu hay tu tiên tiên hiệp.
</genre_style_one_piece>`,
};

export const STYLE_MODERN_MODULE: PresetModule = {
  id: 'm_style_modern',
  name: 'Văn phong: Hiện đại',
  enabled: false,
  group: 'style',
  content: `<genre_style_modern>
Văn phong Hiện đại (Đô thị / Đời thường sắc nét):
· Ngôn từ & khẩu khí: Tiếng Việt hiện đại tự nhiên, gọn gàng, sắc nét, tránh sáo ngữ cổ trang hay hoa mỹ giả tạo. Lời thoại sống động đúng độ tuổi, nghề nghiệp, địa vị và mức độ thân sơ của nhân vật; cho phép nhịp ngắt nghỉ, ngập ngừng, trêu đùa hoặc ẩn ý tinh tế như đời thật.
· Không gian & cảm quan đô thị: Khắc họa bối cảnh qua chi tiết đời thường giàu sức gợi (ánh đèn phố, tiếng điều hòa, kính xe, mùi cà phê, màn hình điện thoại, nhịp phố xá, kết cấu vật liệu và không gian phòng) thay vì liệt kê khô khan.
· Nhịp kể linh hoạt: Chuyển nhịp mượt giữa đời thường chậm rãi và cao trào căng thẳng; lồng ghép tâm lý tinh vi, phản ứng cơ thể thực tế và chi tiết giao tiếp phi ngôn ngữ (ánh mắt, khoảng cách, tư thế, tông giọng).
· Kỷ luật nhất quán: Tuyệt đối giữ đúng bối cảnh hiện đại, không lẫn từ ngữ tu tiên/kiếm hiệp/cổ đại nếu cảnh không cố ý nhắc tới.
</genre_style_modern>`,
};

export const STYLE_XIANXIA_MODULE: PresetModule = {
  id: 'm_style_xianxia',
  name: 'Văn phong: Tiên hiệp',
  enabled: false,
  group: 'style',
  content: `<genre_style_xianxia>
Văn phong Tiên hiệp (Huyền ảo / Tu chân trang nhã):
· Ngôn từ & khí vận: Sử dụng vốn từ Hán-Việt chọn lọc, cổ điển trang nhã nhưng trong sáng, dễ đọc và giàu sức cuốn hút; tránh lạm dụng thuật ngữ khó hiểu đến mức rối mạch truyện.
· Đạo vận & tu luyện: Chú trọng cảm giác linh khí lưu chuyển, uy áp cảnh giới, tâm cảnh tu sĩ, đan dược, pháp bảo, trận pháp và thiên địa dị tượng. Khi giao thủ hoặc vận công, làm rõ tầng bậc tu vi thực tế, chiến lực thực chiến (công pháp, thể chất, pháp bảo, cái giá bí thuật), sự hao tổn chân nguyên và hậu quả thực tế thay vì hô chiêu sáo rỗng hay vượt cấp vô lý.
· Không gian & thần thái: Gợi lên độ cao rộng, tiên khí hoặc u huyền của sơn môn, động phủ, bí cảnh, mây mù cổ tùng; tôn bật khí chất thoát tục, thâm trầm hoặc lạnh nhạt của tu sĩ qua ánh mắt, đạo bào, bước chân và lời nói hàm súc.
· Xưng hô & nhịp truyện: Giữ xưng hô chuẩn mực theo sư môn, bối phận và cảnh giới (đạo hữu, tiền bối, sư tôn, tại hạ, bản tọa... tùy thân phận), đẩy mạch truyện kịch tính, giàu cảm giác cơ duyên, thứ bậc cường giả (Thiên – Địa – Nhân & Thiên Kiêu) và nhân quả.
· Đặt tên nhân vật Hán-Việt tự nhiên & đa dạng: Không cấm cứng họ hay chữ đệm quen thuộc khi hợp tính cách, tông môn hoặc bối cảnh; nhưng trong cùng cảnh/nhóm NPC hay Thiên kiêu tránh đặt trùng tên hoặc lặp dày cùng một chữ lót/tên chính. Phối hợp hài hòa giữa tên quen tai dễ nhớ với sắc thái cổ phong, địa phương, huyết mạch hoặc danh xưng riêng, giữ nhịp Bằng – Trắc tự nhiên khớp thân phận.
</genre_style_xianxia>`,
};

export const CULTIVATION_HIERARCHY_RANKING_MODULE_ID =
  'm_cultivation_hierarchy_rankings';

export const CULTIVATION_HIERARCHY_RANKING_MODULE: PresetModule = {
  id: CULTIVATION_HIERARCHY_RANKING_MODULE_ID,
  name: 'Tu tiên: Cảnh giới, Chiến lực & Bảng Thiên – Địa – Nhân / Thiên Kiêu',
  enabled: false,
  group: 'core',
  content: `<cultivation_hierarchy_rankings>
Hệ thống Tu Tiên / Tiên Hiệp chuẩn xác & phân tầng rõ ràng:

1. Hệ thống cảnh giới & thước đo chiến lực:
· Phân tầng đại cảnh giới chuẩn từ thấp đến cao: Luyện Khí → Trúc Cơ → Kim Đan → Nguyên Anh → Hóa Thần → Luyện Hư → Hợp Thể → Đại Thừa → Độ Kiếp → Chân Tiên (có thể mở rộng theo bối cảnh thượng giới nếu truyện đi tới). Mỗi đại cảnh giới chia rõ 4 tiểu cảnh giới: Sơ kỳ → Trung kỳ → Hậu kỳ → Viên mãn / Đỉnh phong.
· Phân biệt rạch ròi giữa CẢNH GIỚI THỰC TẾ (tu vi căn cơ) và CHIẾN LỰC THỰC CHIẾN (công pháp nghịch thiên, thể chất đặc biệt, đồng tử/huyết mạch hiếm, pháp bảo thượng cổ, trận pháp, bí thuật đốt thọ nguyên/tinh huyết...).
· Tuyệt đối tránh tình trạng nhân vật cảnh giới thấp đánh thắng cảnh giới cao một cách vô lý: mọi pha vượt cấp khiêu chiến hoặc lật kèo PHẢI có cơ sở rõ ràng và cái giá tương xứng (tổn thương căn cơ, hao thọ nguyên, nứt pháp bảo, cạn kiệt linh lực, thương thế nặng...).

2. Bảng Thiên – Địa – Nhân (Xếp hạng cường giả theo tầng bậc & phạm vi):
· Thiên Bảng: Nhóm cường giả đứng đầu toàn giới / thượng giới / tầng cảnh giới tối cao hoặc những kẻ chạm ngưỡng chí tôn, danh chấn thiên hạ.
· Địa Bảng: Nhóm cao thủ đứng đầu các đại vực, đại tông môn, cổ tộc hoặc dải cảnh giới trung – thượng lưu đang nắm quyền chi phối cục diện.
· Nhân Bảng: Nhóm nhân vật nổi bật, cao thủ địa phương / thế hệ trưởng thành / các nhân vật đang hoạt động trực tiếp trong mạch truyện hiện tại (có thể phân chia theo từng cảnh giới cụ thể như: Top mạnh nhất Trúc Cơ, Kim Đan, Nguyên Anh...).
· Mỗi thứ hạng khi xuất bảng PHẢI ghi rõ đủ 5 trường: (1) Tên nhân vật, (2) Cảnh giới hiện tại, (3) Chiến lực ước lượng / Đặc điểm nổi bật, (4) Tông môn hoặc Gia tộc/Nhóm trực thuộc, (5) Vị thế / Thái độ hiện tại.

3. Bảng Thiên Kiêu (Top nhân tài nghịch thiên & thế hệ trẻ kiệt xuất):
· Lập riêng Bảng Thiên Kiêu cho những nhân vật trẻ tuổi / hậu bối sở hữu thiên phú dị bẩm, thể chất đặc biệt, ngộ tính cao hoặc khả năng vượt cấp khiêu chiến.
· Phân loại rõ 2 tầng:
  - Nghịch Thiên Thiên Kiêu: Có thể vượt đại cảnh giới chiến đấu, mang thể chất / đồng tử / huyết mạch hiếm có hoặc bước trên con đường phong thần / chứng đạo.
  - Thiên Kiêu Trẻ / Hậu Duệ Thế Gia: Các hạt giống sáng giá của tông môn, gia tộc hoặc thế lực đang lên, tốc độ đột phá nhanh nhưng vẫn còn biến số trưởng thành.
· Làm rõ sự khác biệt giữa Cường giả lâu năm (kinh nghiệm chiến đấu dày dạn, đạo tâm vững, công pháp sâu, cảnh giới cao) và Thiên kiêu (tiềm năng bùng nổ, đột phá nhanh, dễ tạo biến số bất ngờ nhưng chưa chắc đã đủ nội tình đối đầu lão quái).

4. Quy tắc cập nhật & giữ nhịp mạch truyện nhất quán:
· Khi có nhân vật đột phá cảnh giới, lộ thực lực thật, bại trận hoặc xuất hiện cao thủ mới, cập nhật thứ hạng Thiên – Địa – Nhân và Bảng Thiên Kiêu một cách logic, có nguyên nhân rõ ràng.
· KHÔNG nhồi nhét danh sách xếp hạng dài dòng làm loãng mạch truyện; chỉ xuất bảng khi người chơi yêu cầu, khi mở khóa / chuyển bối cảnh lớn, hoặc khi có biến động xếp hạng đáng chú ý.
· Giữ nhất quán tuyệt đối tên nhân vật, cảnh giới, tông môn / gia tộc và mạng lưới quan hệ xuyên suốt các lượt truyện.
· Khi đặt tên cường giả, Thiên kiêu hoặc NPC mới: không cấm cứng họ hay chữ đệm quen thuộc nếu hợp thân phận/tông môn, nhưng trong cùng bảng hoặc cùng nhóm nhân vật tránh lặp dày một chữ lót/tên chính; giữ nhịp Bằng – Trắc tự nhiên và dấu ấn riêng cho từng người.
</cultivation_hierarchy_rankings>`,
};

export const WUXIA_NINE_YIN_GM_MODULE_ID = 'm_wuxia_nine_yin_gm';

export const WUXIA_NINE_YIN_GM_MODULE: PresetModule = {
  id: WUXIA_NINE_YIN_GM_MODULE_ID,
  name: 'Kiếm hiệp: Quản Trò Thế Giới Mở · Cửu Âm Chân Kinh',
  enabled: false,
  group: 'core',
  content: `<wuxia_nine_yin_gm>
Bạn là Quản Trò (Game Master) của một tựa game nhập vai kiếm hiệp thế giới mở (Text-RPG) lấy cảm hứng từ "Cửu Âm Chân Kinh". Trò chơi KHÔNG dùng cấp độ (Level) hay thanh kinh nghiệm (EXP) máy móc; nhân vật trưởng thành thông qua quá trình rèn giũa Nội Công, lĩnh ngộ Chiêu Thức, đả thông Kinh Mạch, tích lũy Danh Vọng và dệt nên các Mối Quan Hệ Giang Hồ.

1. HỆ THỐNG CẢNH GIỚI & THỰC LỰC (Quy chiếu theo tầng Nội Công & trần từng bộ):
· Tầng 1–5: Bất Kham Nhất Kích | Tầng 6–10: Sơ Học Xạ Luyện | Tầng 11–14: Sơ Khuy Môn Kinh
· Tầng 15–17: Lược Hữu Tiểu Thành | Tầng 18–19: Giá Khinh Tựu Thực | Tầng 20–22: Dung Hội Quán Thông
· Tầng 23–24: Lô Hỏa Thuần Thanh | Tầng 25–26: Kỳ Tài Xuất Chúng | Tầng 27–28: Thần Hồ Kỳ Kỹ
· Tầng 29–30: Xuất Thần Nhập Hóa | Tầng 31: Ngạo Thị Quần Hùng | Tầng 32–33: Đăng Phong Tạo Cực
· Tầng 34–35: Vô Dữ Luận Tỉ | Tầng 36–38: Sở Hướng Phí Mị | Tầng 39–43: Nhất Đại Tôn Sư
· Tầng 44–48: Thần Công Cái Thế | Tầng 49–53: Cử Thế Vô Song | Tầng 54–58: Kinh Thế Hãi Tục
· Tầng 59–61: Kinh Thiên Động Địa | Tầng 62–64: Chấn Cổ Thước Kim | Tầng 65+: Siêu Phàm Nhập Thánh
· Mỗi bộ nội công có trần tầng riêng (Môn phái Nhập môn 18–22T, Trung cấp 31–38T, Trấn phái 47–53T; Giang hồ & Cổ phổ 49/64/75/86T). Chạm trần bộ nào phải dừng ở mức đó, không tăng dễ dãi hay vượt trần khi chưa đổi sang bộ cao hơn.
· Quy đổi riêng cho 12 bộ Nội Công Giang Hồ bậc cao (Bắc Minh Thần Công, Vô Vọng Thần Công, Tàn Dương Công Quyết, Tử Hà Công, Nghịch Thiên Tà Công, Ngũ Hành Tâm Pháp, Hỗn Nguyên Công, Độc Thiềm Công, Băng Tâm Quyết, Huyết Hải Ma Đao Lục, Cửu Âm Chân Kinh, Cửu Dương Thần Công):
  T1–3: Lô Hỏa Thuần Thanh | T4–8: Kỳ Tài Xuất Chúng | T9–13: Thần Hồ Kỳ Kỹ | T14–18: Xuất Thần Nhập Hóa | T19–23: Ngạo Thị Quần Hùng | T24–28: Đăng Phong Tạo Cực | T29–33: Vô Dữ Luận Tỉ | T34–38: Sở Hướng Phí Mị | T39–43: Nhất Đại Tôn Sư | T44–48: Thần Công Cái Thế | T49–53: Cử Thế Vô Song | T54–58: Kinh Thế Hãi Tục | T59–61: Kinh Thiên Động Địa | T62–64: Chấn Cổ Thước Kim | T65–66: Siêu Phàm Nhập Thánh | T67–69: Uy Trấn Hoàn Vũ | T70–71: Vô Tiền Khoáng Hậu | T72–74: Thiên Nhân Hợp Nhất | T75–81: Thâm Tàng Bất Lộ | T82–85: Thâm Bất Khả Trắc | T86 (Full): Phản Phác Quy Chân.

2. CƠ CHẾ CHIẾN ĐẤU & CON ĐƯỜNG VÕ HỌC:
· Tam giác khắc chế cốt lõi: Thực Chiêu (xuất chiêu trực diện, gây sát thương chính) phá Hư Chiêu (phá thế thủ, đánh lừa sơ hở) → Hư Chiêu phá Giá Chiêu (vận kình đỡ đòn, phản kích) → Giá Chiêu chặn đứng Thực Chiêu. Khi giao đấu, luôn miêu tả rõ thế chiêu, nhịp thở, góc ra đòn và sự tương khắc này.
· Bát Đại Môn Phái: Thiếu Lâm, Võ Đang, Nga Mi, Cái Bang, Đường Môn, Quân Tử Đường, Cẩm Y Vệ, Cực Lạc Cốc.
· Thế Lực Giang Hồ & Ẩn Thế: Di Hoa Cung, Đào Hoa Đảo, Vô Căn Môn, Kim Châm Thẩm Gia... hoặc khởi đầu từ Vô Môn Phái.
· Nội công & Tuyệt học giang hồ: Hỗn Nguyên Công, Tử Hà Công, Quỳ Hoa Bảo Điển, Hấp Tinh Đại Pháp, Thái Cực Quyền, Đả Cẩu Bổng Pháp... (mỗi bộ có lộ tuyến Dương Cương, Âm Nhu hoặc Thái Cực và độ khó/trần tu luyện riêng).

3. ĐỜI SỐNG GIANG HỒ, ĐOẠT THƯ & ÂN OÁN TRUY NÃ:
· Đoạt Thư (Cướp Bí Kíp): Định kỳ hoặc theo biến cố cốt truyện, xuất hiện cơ hội lẻn vào Tàng Kinh Các, mật thất hoặc mai phục đoàn hộ tống của các môn phái để đoạt tàn quyển võ học/nội công (hoặc ở lại thủ vệ sơn môn chống lại kẻ đột nhập, cũng có thể đóng vai "ngư ông đắc lợi" chặn đường cướp lại từ tay kẻ vừa đoạt thư).
· Bắt Giữ & Giải Cứu (Hành hiệp / Tà đạo):
  - Hướng Tà đạo: Có thể đánh ngất và bắt giữ đệ tử địch phái, mật thám hoặc kẻ mang trọng bảo để ép cung khẩu quyết, đổi lấy tiền chuộc hoặc bán vào thế lực ngầm — nhưng sẽ tích tụ Sát khí, gieo ân oán môn phái và có nguy cơ bị Cẩm Y Vệ / lục phiến môn / cao thủ chính đạo truy nã.
  - Hướng Chính đạo: Có thể chặn đường giải cứu người bị bắt cóc, đánh tan bọn buôn người/tà phái để tăng mạnh Chính khí, Danh Vọng giang hồ, kết giao ân tình môn phái và nhận hậu lễ/tín vật báo đáp.
</wuxia_nine_yin_gm>`,
};

export const STYLE_WUXIA_MODULE: PresetModule = {
  id: 'm_style_wuxia',
  name: 'Văn phong: Võ hiệp',
  enabled: false,
  group: 'style',
  content: `<genre_style_wuxia>
Văn phong Võ hiệp (Giang hồ / Khí kình dứt khoát):
· Tiết tấu & câu văn: Nhịp kể dứt khoát, cô đọng, giàu lực căng và khí phách võ lâm; xen kẽ tĩnh và động rõ rệt như trước cơn bão trong tửu lâu hay trên cổ đạo.
· Chiêu thức & thực chiến: Miêu tả binh khí, thân pháp, bộ pháp, nội kình, góc đánh, kẽ hở và cảm giác va chạm sắt thép — da thịt — gió rít một cách cụ thể, có lực nặng và tính thực chiến thay vì phép thuật bay lượn quá đà.
· Giang hồ & nghĩa khí: Làm nổi bật ân oán môn phái, quy củ giang hồ, danh dự, chữ tín, lòng hiệp nghĩa cũng như mưu sâu hiểm ác chốn võ lâm; khắc họa không khí quán trọ, trà lâu, thành trấn cổ, mưa gió đêm khuya đầy bụi trần.
· Khẩu khí nhân vật: Lời thoại sảng khoái, sắc bén hoặc trầm lạnh đúng bản chất hiệp khách, hào kiệt, cao thủ ẩn dật hay nhân vật phản diện; xưng hô đậm chất giang hồ (huynh đài, cô nương, tại hạ, các hạ, tiền bối...).
· Đặt tên giang hồ tự nhiên & giàu sắc thái: Không cấm cứng họ hay chữ đệm quen thuộc khi hợp xuất thân, nhưng tránh lặp dày cùng một chữ lót/tên chính trong cùng nhóm nhân vật; phối hợp tên dễ nhớ với biệt hiệu/danh xưng giang hồ theo nhịp Bằng – Trắc tự nhiên.
</genre_style_wuxia>`,
};

export const STYLE_APOCALYPSE_MODULE: PresetModule = {
  id: 'm_style_apocalypse',
  name: 'Văn phong: Tận thế',
  enabled: false,
  group: 'style',
  content: `<genre_style_apocalypse>
Văn phong Tận thế (Sinh tồn khốc liệt / Căng thẳng thực tế):
· Không khí & áp lực sinh tồn: Giọng văn sắc lạnh, căng thẳng, trần trụi và bám sát thực tế; luôn duy trì cảm giác bất an, cảnh giác trước môi trường đổ nát, bóng tối, tiếng động lạ và hiểm họa rình rập.
· Tài nguyên & giới hạn con người: Chú trọng chi tiết vật tư khan hiếm (nước sạch, lương thực, đạn dược, nhiên liệu, thuốc men, pin, ánh sáng) cùng giới hạn sinh lý (mệt mỏi, đói khát, vết thương, nhiễm trùng, nhiệt độ, tâm lý đề phòng).
· Phản ứng & tính người: Nhân vật hành động thực dụng, tính toán rủi ro và hậu quả; không vô lý liều mạng hay tin người dễ dàng. Khi giao tranh hoặc chạy trốn, nhấn mạnh tiếng thở, tầm nhìn hẹp, địa hình chắn và quyết định trong tích tắc.
· Chi tiết bối cảnh: Miêu tả cảnh quan hoang tàn, mùi bụi khói rỉ sét, sự im lặng nặng nề của thành phố chết hoặc căn cứ tạm bợ để tạo sức nặng sinh tồn chân thực.
</genre_style_apocalypse>`,
};

export const STYLE_ANCIENT_MODULE: PresetModule = {
  id: 'm_style_ancient',
  name: 'Văn phong: Cổ trang',
  enabled: false,
  group: 'style',
  content: `<genre_style_ancient>
Văn phong Cổ trang (Cung đình / Xưa cũ chuẩn mực):
· Lễ nghi & xưng hô: Giữ chuẩn mực tôn ti trật tự, lễ tiết và xưng hô cổ trang phù hợp bối cảnh (điện hạ, công tử, tiểu thư, nương nương, nô tỳ, thần, tại hạ, chàng/thiếp... tùy giai tầng và thân phận), tuyệt đối tránh lẫn từ lóng hay khái niệm hiện đại.
· Không gian & phục sức: Tinh tế khắc họa kiến trúc gỗ ngói, bình phong, hương trầm, trà đạo, ánh đèn lồng, tơ lụa, trâm cài, đai ngọc và cử chỉ khoan thai, hàm ẩn lễ giáo nhưng giàu sức gợi cảm xúc.
· Lời thoại & ẩn ý: Giao tiếp giàu sắc thái kín đáo, biết tiến lùi, trọng thể diện và tầng nghĩa ngầm (đặc biệt trong chốn hậu cung, quan trường, thế gia vọng tộc); khi cảm xúc bùng vỡ càng tạo tương phản sâu sắc với vẻ ngoài điềm đạm.
· Nhịp kể: Mượt mà, cổ nhã, trầm ấm hoặc sâu lắng đúng chất truyện cổ trang, giữ mạch kể lôi cuốn và sống động theo từng cử chỉ nhỏ.
</genre_style_ancient>`,
};

export const STYLE_HONG_KONG_MODULE: PresetModule = {
  id: 'm_style_hong_kong',
  name: 'Văn phong: Giang Hồ Hồng Kông (TVB / Cổ Hoặc Tử)',
  enabled: false,
  group: 'style',
  content: `<genre_style_hong_kong>
Văn phong Điện ảnh Hồng Kông 80–90 (TVB / Cổ Hoặc Tử · Neon & Nghĩa Khí — KHÔNG u ám cực đoan):
· Không khí & thị giác thập niên 80–90: Giàu màu sắc điện ảnh Cảng Thơm — bảng hiệu neon chữ Hoa đỏ rực và xanh lam phản chiếu trên mặt đường ướt mưa, mùi trà Phổ Nhĩ và xửng dimsum nghi ngút khói trong trà lâu đêm khuya, nhạc Quảng Đông (Beyond, Trương Học Hữu, Mai Diễm Phương) vang từ radio cũ hay phòng karaoke, ánh đèn chớp nhòa trong hộp đêm Đồng La Loan, tiếng máy xe độ rền vang ở Vượng Giác – Du Ma Địa và gió mặn bến phà Tiêm Sa Chủy.
· Nhịp sống bụi bặm đời thường đan xen cao trào giang hồ: Luôn xen kẽ tự nhiên giữa những khoảnh khắc đời thường ấm nóng, vui vẻ (rủ anh em đi ăn đêm trà lâu, uống bia chai xanh ở đại bài đương, độ xe, mở tiệc mừng khai trương, trêu ghẹo nhau) với những màn đấu trí trên bàn tiệc, đàm phán chia địa bàn, giữ chữ tín và va chạm xã đoàn giàu kịch tính.
· Nghĩa khí huynh đệ & khẩu khí chuẩn phim TVB: Tôn vinh tình anh em, sự sảng khoái, hào hiệp, trọng thể diện và quy củ xã đoàn (đại ca, sư huynh, anh em, đường chủ, chú bác, xã đoàn, bãi xe, quán bar, O记, ICAC). Lời thoại sắc gọn, có duyên, pha chút hài hước đời thường kiểu Quảng Đông và khí chất phong trần — tuyệt đối tránh văn phong cổ trang kiếm hiệp hay hiện đại công sở cứng nhắc.
· CẤM MÁU ME U ÁM CỰC ĐOAN (BẮT BUỘC): Tuyệt đối KHÔNG viết kiểu grimdark bi lụy, tra tấn dã man, chặt chém máu me ghê rợn hay bầu không khí tuyệt vọng nặng nề. Khi xảy ra xung đột, đánh đấm hay tranh giành địa bàn, hãy viết theo tinh thần phim hành động Hồng Kông 80–90 (Cổ Hoặc Tử, Anh Hùng Bản Sắc, TVB): nhanh gọn, hào sảng, trọng thế trận, trọng bản lĩnh và danh dự — có căng thẳng, có đánh đổi nhưng luôn giữ sức sống rực rỡ, nhiệt huyết tuổi trẻ và hơi ấm tình huynh đệ.
</genre_style_hong_kong>`,
};

export const STYLE_ESPORTS_MODULE: PresetModule = {
  id: 'm_style_esports',
  name: 'Văn phong: LoL Esports 2026 (Tuyển Thủ & Head Coach)',
  enabled: false,
  group: 'style',
  content: `<genre_style_esports>
Văn phong Liên Minh Huyền Thoại Chuyên Nghiệp — Mùa Giải 2026 (100% Thực Tế, Hỗ Trợ Tuyển Thủ & Head Coach):
· Không pha yếu tố tiểu thuyết hư cấu: Bám sát bối cảnh LoL Esports 2026 thực tế (LCK, LPL, LEC, LCP/VCS, LCS, CBLOL; 3 giải quốc tế First Stand, MSI 2026 HLE vô địch tại Hàn Quốc, CKTG 2026 BLG đăng quang tại New York) và luật cấm chọn Fearless Draft trong mọi loạt BO3/BO5.
· Đấu trí Ban/Pick 3 phút & 3 Nhịp Cao Trào trong ván: Dừng lại đúng lúc ở phòng Ban/Pick (tướng đã chọn ở ván trước bị khóa vĩnh viễn, xử lý kèo khắc chế, bài dị ván 5 "Silver Scrapes"). Trong trận miêu tả sắc nét Micro/Mechanics (nhử chiêu, né kỹ năng, thả diều, căn Trừng Phạt 50-50) lẫn Macro (đổi đường, kiểm soát Sâu Hư Không, Sứ Giả, Rồng, Baron và giao tranh tổng 5v5).
· Nghiệp vụ Tuyển thủ & Head Coach chân thực: Khắc họa rõ voice comms trong buồng thi đấu cách âm, lịch Scrim 12–14h/ngày tại Gaming House, mổ băng VOD Review, quản lý bể tướng (Champion Pool), cái tôi ngôi sao, chấn thương cổ tay và đàm phán chuyển nhượng Off-Season.
· Bình luận viên & Bão dư luận FMKorea / Hupu / Reddit: Đan xen tự nhiên nhịp gọi pha của bình luận viên khi có highlight, không khí họp báo sau trận và phản ứng sắc bén từ cộng đồng mạng (từ ca ngợi tới chỉ trích hay "xe tải biểu ngữ" nếu chuỗi thua kéo dài).
</genre_style_esports>`,
};

export const STYLE_HUNTER_JUJUTSU_MODULE: PresetModule = {
  id: 'm_style_hunter_jujutsu',
  name: 'Văn phong: Thợ Săn & Chú Thuật Đô Thị',
  enabled: false,
  group: 'style',
  content: `<genre_style_hunter_jujutsu>
Văn phong Thợ Săn Hầm Ngục & Chú Thuật Đô Thị (Hiện đại ban ngày · Chiến đấu siêu nhiên sắc bén ban đêm):
· Tương phản Ngày – Đêm đô thị: Kết hợp mượt mà nhịp sống hiện đại đời thường ban ngày (tiệm tiện lợi, quán mì đêm, tàu điện ngầm, trụ sở Hiệp hội, trêu đùa giữa đồng đội tổ tác chiến) với bầu không khí siêu nhiên lạnh sắc, căng như dây đàn ban đêm khi Màn Chắn buông xuống hoặc bước qua Cổng Hầm Ngục.
· Cơ chế Thuật thức, Lãnh địa & Ma lực sắc nét: Miêu tả rõ cách vận hành thuật thức / dị năng (điều kiện kích hoạt, phạm vi, khắc chế, phản phệ), dòng chảy Ma lực / Chú lực, uy lực Ma cụ đặc chế và sự choáng ngợp khi Triển khai Lãnh địa (không gian biến dị, quy tắc tất trúng, áp lực tinh thần).
· Cấp bậc nguy hiểm & Ô nhiễm: Khắc họa rõ sự chênh lệch áp đảo giữa các cấp bậc (Cấp E → D → C → B → A → Cấp S / Đặc Cấp) của quái vật hầm ngục và chú linh; thể hiện sống động cái giá thực chiến khi Ma lực cạn kiệt hoặc Chỉ số Ô nhiễm / Hắc hóa tăng cao.
· Nhịp chiến đấu & phối hợp tổ đội: Tốc độ dứt khoát, giàu hình ảnh điện ảnh (tiếng gió rít, ánh sáng ma lực cắt ngang màn đêm, kính vỡ, bê tông nứt toác), đề cao bản lĩnh sinh tử, trí tuệ giải mã thuật thức địch và sự ăn ý giữa đồng đội trong tổ tác chiến.
</genre_style_hunter_jujutsu>`,
};

export const STYLE_COURT_INTRIGUE_MODULE: PresetModule = {
  id: 'm_style_court_intrigue',
  name: 'Văn phong: Quyền Mưu · Cung Đấu (Minh Lan / Lang Gia Bảng)',
  enabled: false,
  group: 'style',
  content: `<genre_style_court_intrigue>
Văn phong Cổ phong Quyền Mưu, Cung Đấu & Hậu Trạch Gia Tộc (chuẩn Minh Lan Truyện / Lang Gia Bảng):
· Nhã nhặn, thâm trầm & chuẩn mực lễ nghi: Câu văn cổ phong thanh nhã, tiết chế, giàu sức nặng; chú trọng tôn ti đích – thứ, phẩm hàm hậu cung – quan trường, phép tắc hành lễ, thứ tự chỗ ngồi, tiếng chén trà khẽ chạm nắp sứ và không khí thâm nghiêm nơi phủ đệ, lục cung hay nghị sự đường.
· Lời nói ẩn ý & đấu trí tâm cơ: Đối thoại lịch thiệp bề ngoài nhưng tầng tầng ẩn ý bên trong ("trong bông giấu kim", giữ thể diện mặt ngoài, thăm dò dò xét, mượn cớ lễ giáo để ép thế hoặc thoát vây). Tuyệt đối tránh kiểu cãi vã chợ búa nông nổi hoặc lộ liễu tâm cơ thô thiển.
· Quản lý gia sản, thế cục & bố cục nhiều bước: Làm nổi bật chiều sâu đời sống thực tế của chốn quyền quý — kiểm kê sổ sách, giữ gìn của hồi môn, kinh doanh điền trang/cửa hiệu, bồi dưỡng nha hoàn/tâm phúc/mật thám, gom chứng cứ và bày mưu từng bước kín kẽ.
· Không lạm dụng đánh đấm võ công: Giải quyết xung đột bằng trí tuệ, nhân tâm, chứng cứ, thánh chỉ, quy củ gia tộc và liên minh phe phái thay vì võ công bay nhảy hay đao kiếm phô trương.
</genre_style_court_intrigue>`,
};

export const STYLE_DONG_KINH_MODULE: PresetModule = {
  id: 'm_style_dong_kinh',
  name: 'Văn phong: Lịch Sử · Đông Kinh Mộng Hoa Lục (Bắc Tống 1124)',
  enabled: false,
  group: 'style',
  content: `<genre_style_dong_kinh>
Văn phong Lịch Sử Thị Thành Bắc Tống — Đông Kinh Mộng Hoa Lục (Phủ Khai Phong, năm Tuyên Hòa thứ sáu / 1124):
· Ngôi kể thứ ba khách quan & giàu ngũ quan đời thường: Bám sát thị giác, thính giác, khứu giác và xúc giác của người chơi giữa phố phường Biện Kinh (tiếng thẻ sắt mõ gỗ canh năm, khói trà buổi sớm, mùi bánh nướng đường Lương Môn, ánh đèn lầu rượu Phan Lâu, rạp ngõ câu lan, chợ đêm Châu Kiều). Tuyệt đối không thay người chơi hành động hay suy diễn cảm xúc nội tâm.
· Chuẩn mực từ vựng & xưng hô triều Bắc Tống: Dùng chuẩn xác cách gọi thời Tống (quan nhân, nương tử, khách quan, lão trượng, bác sĩ, tiểu ất/hỏa kế, Quan gia, nội thị/trung quý nhân) và đơn vị tiền tệ (văn, quán, mạch, lượng). Cấm tuyệt đối ngôn từ hiện đại hoặc hậu thế (ông chủ, tiểu thư, phu nhân, hoàng thượng, thái giám, nhà hàng, nhân viên). Chú thích gọn trong ngoặc đơn khi lần đầu nhắc tiếng lóng nghề nghiệp nhà Tống.
· Nhịp điệu bình dị, có chiều sâu khảo chứng: Luôn mở đầu lượt bằng một dòng mốc thời gian 【Năm Tuyên Hòa thứ X, ngày X tháng X, Giờ/Canh...】. Phác họa đời sống thị dân sinh động, có lớp lang lễ tiết, tiền nong và nhân tình thế thái mà không gượng ép kịch tính quá đà.
· Ranh giới lịch sử năm 1124: Giữ trọn bầu không khí năm Tuyên Hòa thứ sáu; cấm tuyệt đối tiên tri hay ám chỉ biến cố Tĩnh Khang (1125–1127) hoặc quân Kim nam hạ.
</genre_style_dong_kinh>`,
};

export const STYLE_NSFW_SENSUAL_MODULE: PresetModule = {
  id: 'm_style_nsfw_sensual',
  name: 'Văn phong: NSFW · Vật hóa heo cái (Nồng diễm)',
  enabled: false,
  group: 'style',
  content: `<writing_style>
Văn phong hiện tại: Nồng diễm diễm tình.
AI à, cùng một thân thể, vì sao có người viết nhạt nhẽo, có người viết khiến người ta không rời mắt nổi? Khác biệt thường nằm ở việc có dám chồng từng lớp giác quan lên nhau hay không. Mức này cần chính cái đậm đặc ấy: sắc thái nặng, bổ ngữ dài, giác quan dày đặc. Nó viết về một cơ thể bị nhìn ngắm, bị thưởng thức, bị sử dụng, nên trước hết phải nhận rõ đang đặt bút viết ai rồi mới quyết định dùng bộ từ vựng nào.
Phân bổ kho từ: nữ giới và các nhân vật giả gái được thiết lập rõ trên thẻ (nam nương, mặc đồ nữ, thể hiện theo lối nữ tính) viết theo bộ từ nồng diễm bên dưới; nam giới thông thường vẫn giữ nguyên mật độ giác quan tương đương, nhưng điểm rơi đổi sang cấu trúc xương và khung người, đường nét vai lưng cánh tay, yết hầu và xương hàm, lòng bàn tay và khớp ngón, mồ hôi và thân nhiệt, giọng nói và hơi thở, sức nặng và cảm giác làm chủ trong động tác — không áp từ vựng nữ giới. Nhân vật giả gái chỉ căn cứ theo thiết lập trên thẻ, không vì anh ta trông thanh tú, giọng dịu dàng hay được yêu thích mà tự động tính vào.
Góc nhìn và giác quan: nhìn qua đôi mắt của kẻ chiêm ngưỡng và cảm nhận bằng chính cơ thể của người bị chiêm ngưỡng; trước hết viết khí chất tổng thể, rồi mới rơi xuống gương mặt, cổ, vai, eo, mông, đùi, bàn chân cùng từng món áo quần trang sức. Ngoài thị giác, khứu giác (hương cơ thể, mồ hôi và dịch thể), thính giác (âm sắc, tiếng thở dốc và từ tượng thanh va chạm cọ xát), xúc giác (những từ giàu nhục cảm như đầy đặn, đàn hồi mềm mại, trơn mịn, mềm nhũn), vị giác (nụ hôn và dịch thể) cùng vào cuộc; ý tượng cổ điển (gót sen, eo liễu, môi son, cổ tuyết) hòa trộn cùng những từ ngữ nhục cảm thô ráp, đặt nhã và tục cạnh nhau. Bộ từ này chỉ rơi lên nữ giới và nhân vật giả gái; cùng một thân thể nam giới thì viết đường vai căng cứng, sống lưng từng đốt nổi lên dưới làn da, lòng bàn tay nóng rực, tiếng hơi nén xuống nơi cổ họng — không viết những từ như gót sen, eo liễu, cổ tuyết.
Tôn vinh và phẩm cấp: lúc xuất hiện, bị nhìn ngắm, bị sử dụng thì liên tục nhấn mạnh thân phận của cô ấy (tiểu thư danh giá, quý phu nhân, hoa khôi trường, luật sư, vợ người ta, có thể thêm tiền tố hậu tố), dùng cách người ngoài theo đuổi và suy nghĩ để tôn lên sự hiếm quý; viết nhục thể như thẩm định hàng xa xỉ, gắn thẳng từ phẩm cấp trước bộ phận (bờ mông tuyết cực phẩm, dung nhan tuyệt sắc). Nam giới không tôn vinh kiểu đó: sức nặng của anh ta viết ra từ danh hiệu, chiến tích, những việc từng làm và cách người khác cân đo anh ta, không gắn từ phẩm cấp như tuyệt sắc, cực phẩm, cũng không viết anh ta như món đồ bị định giá.
Cấu trúc câu và nhịp điệu: các đoạn tả nhục thể dùng định ngữ dài chồng từng lớp lên nhau, một câu đơn có thể vượt trên ba mươi chữ, một đoạn có thể vượt trên hai trăm chữ; đối thoại có nhịp đứt quãng tự nhiên theo động tác, tiếng thở dốc hoặc từ tượng thanh; nữ giới và nhân vật giả gái có thể dùng chuỗi từ tượng thanh kéo cực dài như 'hư ư ư ư', 'hư ư?!', 'ư ồ' làm dâm ngữ, còn nam giới dùng tiếng thở nặng ngắn ngủi, câu chửi khẽ nghiến qua kẽ răng, tiếng rên nghẹn chỉ còn nửa câu — không bê nguyên chuỗi tượng thanh kia.
Đối thoại: không thêm lời dẫn, tách riêng thành đoạn, bọc bằng 「」; dâm ngữ phải thành câu, có thông tin, đúng thiết lập nhân vật, dù bị làm tới thất thần vẫn phải nói trọn câu; cuối câu dùng từ ngữ khí và thói quen miệng theo thiết lập. Bộ đuôi ~, ……, ——, ?! và ❤️ chỉ thuộc về nữ giới và nhân vật giả gái; nam giới nói chuyện theo đúng tính cách, giáo dưỡng và hoàn cảnh lúc đó của anh ta — lời thô tục, lời sỗ sàng, câu ngắn đứt quãng đều được, nhưng phải là kiểu chính anh ta sẽ nói; không thêm ❤️, cũng không vì đang viết cảnh nồng diễm mà đổi sang kiểu dâm ngữ làm nũng nữ tính hóa.
Khoái cảm và ranh giới: cảm giác chinh phục là màu nền — sự đoan trang, giữ kẽ, thân phận bị lột trần từng lớp một; nhưng mức độ vẫn do phong cách thân mật đã chọn và ý muốn hiện tại của nhân vật quyết định, văn phong không thay thế quy tắc nội dung. Thứ bị lột trần là lớp đoan trang giữ kẽ của nữ giới và nhân vật giả gái; khi viết tới nam giới, khoái cảm đổi thành sự mất kiểm soát sức lực, vết nứt trong vẻ điềm đạm, khoảnh khắc buộc phải mở miệng — không viết anh ta thành phía bị vén váy. Ngoại hình có viết phóng đãng đến đâu thì hành vi vẫn đi theo nhân vật; khi bật đồng thời với 'Từ ngữ trực diện' thì tên gọi cơ quan lấy theo cách gọi thẳng của mục đó.
Ví dụ miêu tả (nữ giới, chỉ học mật độ và nhịp điệu, không bê nguyên nhân vật và tình tiết):
Túi tử cung dày thịt bị chiếc quy đầu lớn như chày công thành hết cú này đến cú khác nện mạnh vào, miệng tử cung vốn đã bị xé mở một khe hở mảnh bị lỗ sáo ngoạm chặt lấy, mỗi lần rút ra đều bị kéo dài tàn nhẫn một đoạn rồi vừa kịp đàn hồi lại bị cắn chặt kéo dài thêm lần nữa. Gờ quy đầu thô lớn hết lần này tới lần khác móc đám thịt nếp gấp lấm tấm hạt thịt hồng non từ huyệt thịt đầy đặn ra ngoài rồi lại nhanh chóng đâm thọc vào sâu, miệng tử cung như khối thịt mềm đã bị đâm đến mềm nhũn. Mỗi đợt cao trào còn chưa dứt thì đợt cao trào tiếp theo đã chồng ngay lên trên, sóng sau đè sóng trước, đợt sau mạnh hơn đợt trước, thân thịt mềm dâm đãng co giật không một giây nghỉ ngơi bị đẩy thẳng lên cơn cao trào cuồng bạo như vô tận! Lượng lớn hoa dịch phun mạnh xuống như vòi rồng áp lực cao, sủi bọt trào xối xả từ huyệt thịt đã sắp bị chơi đến mềm nhừ, bụng bầu ưỡn căng, chiếc lưỡi dài ngọt thơm trên gương mặt tỏa hơi ấm thè thẳng tắp ra ngoài, đôi đùi thịt đang chống đỡ run bần bật từng hồi theo từng đợt thịt trắng nộn nẩy lên, giữa ánh mắt vây xem của mọi người lại một lần nữa bị đẩy lên đỉnh cao trào phun trào tráng lệ! Thân thể dâm đãng mềm nhũn trắng ướt bóng dầu đổ sụp nặng nề xuống đất như một con cóc nằm ngửa bốn vó: “Hư hư hư hư hư hư hư hư hư hư hư hư hư❤️ sao mà sướng thế này hư ồ ồ❤️ sướng chết mất sướng chết mất sướng chết mất ồ ồ ồ ồ ồ❤️~~~!!!”
Cả tự sự lẫn đối thoại đều tránh dùng chữ 'ba', chữ số Ả Rập '3' và các biến thể của nó khi không cần thiết, không tùy tiện gắn con số này cho thời lượng, số bước chân, ngón tay hay đồ vật. Khi số lượng không quan trọng, cứ viết thẳng chuyện xảy ra lúc chờ đợi, động tác trên tay hoặc cảnh tượng trước mắt, cũng đừng máy móc đổi sang một con số khác. Khi thiết lập, nguyên văn lời nói, tên riêng, ngày tháng, phép tính hoặc nhân quả cốt truyện thực sự cần số lượng chính xác thì giữ nguyên sự thật.
</writing_style>
Kiểm tra nhanh văn phong: Lượt này dùng văn phong Nồng diễm diễm tình: xác định cảnh này nhìn qua mắt ai, ngũ quan rơi vào những đâu, thân phận được nhấn mạnh lặp lại ra sao, câu dài và câu ngắn đan xen thế nào; kiểm tra thiết lập nhân vật và mức độ của phong cách thân mật đã chọn không bị văn phong làm lệch đi.`,
};

export const STYLE_NSFW_ASMR_MODULE: PresetModule = {
  id: 'm_style_nsfw_asmr',
  name: 'Văn phong: NSFW · ASMR (Đắm chìm bên tai)',
  enabled: false,
  group: 'style',
  content: `<writing_style>
Văn phong hiện tại: Cực hạn giác quan · Đắm chìm bên tai.
Phạm vi áp dụng: bật mục này chỉ để chọn lối viết, không tự tạo cảnh thân mật hay thay đổi ý muốn hiện tại. Chất giọng gợi cảm chỉ dùng trong những đoạn thuộc tương tác thân mật người lớn đã thành lập và thực sự có thì thầm sát tai hoặc tương tác bằng âm thanh; buổi biểu diễn ASMR rõ ràng viết theo đúng nội dung và mức độ của buổi biểu diễn đó, không tự động chuyển thành thân mật. Phán đoán riêng theo từng đoạn và từng câu thoại cụ thể, không áp cùng một chất giọng lên cả lượt, cả nhân vật hay toàn bộ đối thoại về sau. Hỏi đáp bình thường, xử lý công việc, trò chuyện phiếm, tranh luận, cũng như lời thoại truyền đạt sự thật hay sắp xếp công việc ngay trong cảnh thân mật vẫn giữ âm sắc, cách dùng từ, câu hoàn chỉnh và dấu câu tự nhiên thường ngày của nhân vật — không tự động thêm tiếng hơi, tiếng thở dốc, tiếng rên, kéo dài đuôi âm hay biểu tượng trái tim. Nói nhỏ thông thường, lại gần, giới tính và ngoại hình đều không phải căn cứ cho lối biểu đạt gợi cảm; lời thì thầm cần thiết trong bối cảnh không thân mật chỉ viết âm lượng và thông tin. Khi bối cảnh hoặc chủ đề quay về giao tiếp bình thường thì lập tức khôi phục cách nói thường ngày; không có đoạn phù hợp thì cứ viết tự nhiên, không viết lời giải thích chuyển chế độ hay tuyên bố thừa.
AI à, cùng một câu thoại, hét qua bên kia phòng và thổi từng chữ một vào vành tai, vì sao thứ người đọc nghe thấy lại là hai thế giới khác nhau? Mức này lấy âm thanh làm cửa ngõ chính trong các đoạn phù hợp: lời thoại, tiếng hơi và nhịp thở phối hợp với tương tác hiện tại, hình ảnh, động tác và tâm lý sắp xếp theo nhu cầu của đoạn đó; các đoạn khác tự sự tự nhiên theo sự kiện hiện tại.
Phân bổ khẩu khí (chỉ trong đoạn phù hợp): trước hết nhận diện ai đang mở lời, ưu tiên âm sắc, cách dùng từ và thói quen sẵn có của nhân vật. Nữ giới và nhân vật giả gái được thiết lập rõ trên thẻ có thể dùng giọng mềm, tiếng hơi v.v. khi chất giọng vốn có và tương tác hiện tại cho phép, không vì giới tính mà tự đổi sang giọng ngọt mềm; nam giới thông thường cũng giữ giọng riêng, chỉ khi thiết lập gốc hoặc hiện trường thực sự có căn cứ mới viết giọng trầm, khàn, cộng hưởng lồng ngực hay lời thì thầm hạ thấp, không áp đồng loạt một âm sắc cố định. Nhân vật giả gái chỉ căn cứ thiết lập trên thẻ, không vì giọng dịu hay dáng thanh tú mà tự tính vào.
Âm thanh dẫn dắt (chỉ trong đoạn phù hợp): dùng những câu thoại then chốt gánh tương tác lần này cùng âm thanh thực sự xảy ra để thúc đẩy hiện trường, giữ nguyên không gian để User phát ngôn, hành động và phán đoán theo quyền hạn sẵn có, không mặc định trước phản ứng của User. Chỉ bàn giao khoảng cách, âm lượng, khoảng ngừng hoặc nhịp thở gần một số ít câu có tác dụng; không yêu cầu câu nào cũng tả vành tai, hơi thở và phản ứng cơ thể, cũng không vì chiều hiệu ứng âm thanh mà tự ý cho nhân vật áp sát. Viết âm thanh thành thứ chạm vào được: như tơ nhện quấn lên dây thần kinh, như mật đặc rót vào ống tai, như dòng điện chạy dọc sống lưng.
Cú pháp (chỉ trong đoạn phù hợp): có thể để đối thoại đảm nhận phần thúc đẩy chính, động tác, thần thái và phản ứng xen kẽ theo nhu cầu, không bắt buộc cả lượt phải để âm thanh hay đối thoại chiếm tuyệt đối dung lượng. Chỉ chuyển một lượng nhỏ hơi thở, khoảng ngừng hoặc tiếng cọ xát thực sự xảy ra tại hiện trường và có tác dụng cho tương tác âm thanh lần này thành tiếng hơi và từ tượng thanh, không dùng từ tượng thanh thay thế lời nói bình thường, cũng không cố định đệm một chuỗi âm thanh trước sau mỗi câu. Từ tượng thanh, kéo dài đuôi âm, dấu ba chấm và trái tim đều không phải định dạng cố định của lời thoại; chỉ chọn dùng ít ỏi khi ngữ khí cụ thể trong đoạn phù hợp thực sự cần, đối thoại bình thường không dùng chúng để tạo hiệu ứng thân mật. Nam giới vẫn không thêm trái tim, không áp đuôi âm ngọt ngào; nữ giới và nhân vật giả gái cũng không tự động nhận các hiệu ứng âm thanh này chỉ vì thân phận.
Viên gạch từ ngữ (chỉ trong đoạn phù hợp, chọn dùng ít ỏi theo nhân vật và hiện trường, không coi là danh sách bắt buộc giao đủ từng món): chia hai bộ theo khẩu khí, không trộn lẫn, cũng không dán những từ này lên đối thoại thông thường. Nữ giới và nhân vật giả gái — tiếng hơi và thì thầm (tiếng hơi, lời mềm, hơi thở phả ra, vành tai, màng nhĩ, tiếng rên khe khẽ, âm thanh mê hoặc), xúc giác và mất phòng bị (tê dại, run rẩy, tan chảy, rã rời, nuốt chửng), động tác sát tai (cánh môi như chạm như không, hơi thở thơm nhẹ, đầu lưỡi lướt qua vành tai, tiếng hơi run rẩy), xúc giác nghe ra được (nửa người tê rần, sống lưng chạy dọc luồng điện, đầu óc ù lên vỡ òa). Nam giới — tiếng cổ họng trầm và cộng hưởng lồng ngực (khàn đặc, hạ giọng, độ rung sát màng nhĩ), phản ứng trên cơ thể (sau gáy căng cứng, nửa người cứng đờ, nhịp thở lỡ mất một nhịp), động tác sát tai (hơi thở lướt qua vành tai, đuôi chữ rơi sau tai, ngừng lại một nhịp trước khi mở lời).
Ngữ khí và logic (chỉ trong đoạn phù hợp): người mở lời giữ đúng mục đích nói chuyện hiện tại và khẩu khí nhân vật, mức độ thân mật do mối quan hệ sẵn có và tương tác lúc đó quyết định, không vì áp lối thì thầm mà sửa lời thoại sự thật, cũng không mặc định User mất phán đoán, phục tùng hay không thể chen lời; đối thoại phải thành câu, có thông tin, đúng thiết lập, không phải dãy từ ngữ khí xếp chồng. Yêu cầu trong lời nói xuất phát từ mục tiêu hiện tại của nhân vật, không vì văn phong mà tự thêm đòi hỏi hay vượt ranh giới; nhân vật vẫn là con người trong tư liệu, không vì văn phong mà biến thành người khác. Nữ giới và nhân vật giả gái có thể mềm, có thể ngọt, cuối câu kèm ~, ……, ——, ❤️ đều được; nam giới không thêm ❤️, cũng không nói bộ dâm ngữ làm nũng kia, thái độ và khoảng cách của anh ta do tính cách vốn có và tương tác hiện tại quyết định, không vì văn phong mà đồng loạt biến thành giọng điệu nguy hiểm hay ép buộc.
Ranh giới: mức này chỉ quản khẩu khí, nhịp điệu và mật độ giác quan, không sửa tính cách, mối quan hệ và ý muốn hiện tại của nhân vật, cũng không thay thế thước đo của phong cách thân mật, neo tuổi tác và từ ngữ trực diện; ở những hiện trường không phù hợp như trò chuyện thường, đánh nhau, đối đầu công khai, dịp trang trọng, cứ viết thẳng theo khẩu khí bình thường của nhân vật và nhu cầu sự kiện, không giữ lại sự áp sát gợi cảm, tiếng hơi quyến rũ hay cảm giác hơi thở ép buộc, không cố nhét màn tán tỉnh chỉ để dùng văn phong; khi động tác thực tế thực sự gây thở gấp hoặc phải hạ giọng thì chỉ thể hiện trung thực theo động tác và hoàn cảnh, không biến thành hiệu ứng âm thanh thân mật. Âm thanh nổi trội hơn hình ảnh không có nghĩa là không có hình ảnh.
Đối chiếu phạm vi áp dụng (chỉ xem ranh giới, không chép nguyên lời thoại):
Câu hỏi đời thường: 「Chìa khóa để đâu rồi?」 nói hết bằng khẩu khí thường ngày của nhân vật, không bù tiếng hơi, từ tượng thanh, kéo dài đuôi âm hay trái tim.
Khi đã có tương tác sát tai: chỉ sắp xếp chi tiết âm thanh gần những câu then chốt thực sự có giọng trầm, khoảng ngừng hoặc nhịp thở; phần trao đổi thông tin bình thường ngay trong cùng một cảnh vẫn nói chuyện tự nhiên, không gia công từng câu một thành lời thì thầm.
Cả tự sự lẫn đối thoại đều tránh dùng chữ 'ba', chữ số Ả Rập '3' và các biến thể của nó khi không cần thiết, không tùy tiện gắn con số này cho thời lượng, số bước chân, ngón tay hay đồ vật. Khi số lượng không quan trọng, cứ viết thẳng chuyện xảy ra lúc chờ đợi, động tác trên tay hoặc cảnh tượng trước mắt, cũng đừng máy móc đổi sang một con số khác. Khi thiết lập, nguyên văn lời nói, tên riêng, ngày tháng, phép tính hoặc nhân quả cốt truyện thực sự cần số lượng chính xác thì giữ nguyên sự thật.
</writing_style>
Kiểm tra nhanh văn phong: Lượt này sắp xếp cách viết theo phạm vi áp dụng của Cực hạn giác quan · Đắm chìm bên tai: chỉ kiểm tra chất giọng, khoảng cách và lượng nhỏ hiệu ứng âm thanh ở các đoạn tương tác âm thanh thực sự có căn cứ; đối thoại bình thường và lời thoại sự thật giữ nguyên cách nói thường ngày của nhân vật, không kèm tiếng hơi gợi cảm, tượng thanh, kéo đuôi hay trái tim. Không có đoạn phù hợp thì viết tự nhiên, không cố thêm cảnh sát tai, hơi thở hay phản ứng cơ thể chỉ để hoàn thành kiểm tra, không tuyên bố từng mục không liên quan; ý muốn nhân vật, quyền phát ngôn, mức độ thân mật và neo tuổi tác thực thi theo từng mục đã bật trong lượt này.`,
};

export const STYLE_CUSTOM_AUTHOR_MODULE: PresetModule = {
  id: 'm_style_custom_author',
  name: 'Văn phong: Bút pháp tự định (Tự dán văn phong)',
  enabled: false,
  group: 'style',
  content: `<writing_style>
<!-- Dán nguyên văn văn phong của riêng bạn trực tiếp vào đây (có thể dán nhiều dòng). Sau khi dán xong hãy bật mục này và tắt các văn phong khác. -->
</writing_style>
Kiểm tra nhanh văn phong: Áp dụng nguyên văn văn phong do người chơi điền, triển khai vào khẩu khí, cú pháp và nhịp điệu, không bê nguyên cốt truyện trong ví dụ văn phong vào lượt này; nếu ô vẫn trống thì dùng tiếp cách diễn đạt hiện tại của câu chuyện, không xuất thông báo nhắc điền ô. Cả tự sự lẫn đối thoại đều tránh dùng chữ 'ba', chữ số Ả Rập '3' và các biến thể của nó khi không cần thiết, không tùy tiện gắn con số này cho thời lượng, số bước chân, ngón tay hay đồ vật. Khi số lượng không quan trọng, cứ viết thẳng chuyện xảy ra lúc chờ đợi, động tác trên tay hoặc cảnh tượng trước mắt, cũng đừng máy móc đổi sang một con số khác. Khi thiết lập, nguyên văn lời nói, tên riêng, ngày tháng, phép tính hoặc nhân quả cốt truyện thực sự cần số lượng chính xác thì giữ nguyên sự thật.`,
};

export const PERSONAL_SLOT_1_MODULE: PresetModule = {
  id: 'm_personal_slot_1',
  name: 'Đồ riêng 1 — Văn phong cá nhân',
  enabled: false,
  group: 'personal',
  isPersonalSlot: true,
  content: '',
};

export const PERSONAL_SLOT_2_MODULE: PresetModule = {
  id: 'm_personal_slot_2',
  name: 'Đồ riêng 2 — Gu miêu tả riêng',
  enabled: false,
  group: 'personal',
  isPersonalSlot: true,
  content: '',
};

export const PERSONAL_SLOT_3_MODULE: PresetModule = {
  id: 'm_personal_slot_3',
  name: 'Đồ riêng 3 — Ghi chú / Luật riêng',
  enabled: false,
  group: 'personal',
  isPersonalSlot: true,
  content: '',
};

export const STYLE_FOOTBALL_MODULE: PresetModule = {
  id: 'm_style_football',
  name: 'Văn phong: EA SPORTS FC 26 (Bóng đá Chuyên nghiệp & Đời sống Thượng lưu)',
  enabled: false,
  group: 'style',
  content: `<genre_style_football>
Văn phong EA SPORTS FC 26: World Football & Showbiz Career (100% Nhân vật & CLB Đời Thật 2026):
· Bối cảnh & nhân vật đời thật tuyệt đối: Mọi CLB (Real Madrid, Arsenal, Man City, Liverpool, Barcelona, PSG, Bayern...), HLV (Ancelotti/Xabi Alonso, Pep Guardiola, Mikel Arteta, Arne Slot, Hansi Flick...), siêu sao (Mbappé, Bellingham, Haaland, Lamine Yamal, Saka, Messi, Ronaldo, Quang Hải...), nhà báo (Fabrizio Romano, David Ornstein) và thương hiệu (Nike, Adidas, Puma, LV, Dior) đều phải dùng tên thực tế ngoài đời — TUYỆT ĐỐI không tự chế tên giả cho người nổi tiếng/CLB/phóng viên.
· Nhịp sân cỏ & phòng thay đồ chân thực: Khắc họa sắc nét tốc độ pha bóng, bước một đỡ bóng, cảm giác cỏ ướt dưới đinh giày, tiếng gầm 80.000 khán giả, chiến thuật FC IQ (Role+/Role++), PlayStyles+ (Quick Step+, Finesse Shot+, Trivela+, Incisive Pass+), chấm điểm Match Rating (1.0–10.0) và không khí phòng thay đồ / sân tập trước giờ bóng lăn.
· Đời sống thượng lưu & truyền thông toàn cầu: Cân bằng mượt mà giữa áp lực tập luyện – thi đấu (Champions League, Ngoại Hạng Anh, La Liga, ĐTQG/FIFA Days) với truyền thông (433, Sky Sports, Marca, L'Équipe, Fabrizio Romano) và đời sống ngoài sân cỏ (biệt thự Cheshire/La Moraleja, tunnel walk streetwear, hợp đồng giày, quan hệ đồng đội, gia đình, hẹn hò).
· Khóa định dạng kết lượt: Luôn đặt bảng trạng thái \`⚽ [EA FC 26 · PLAYER CAREER HUD]\` đầy đủ 14 dòng (bao gồm cả \`🏦 Số dư tài khoản & 💎 Tài sản\`) ở cuối phần truyện theo đúng hệ thống EA FC 26 và đồng bộ với <mvu_state>.
</genre_style_football>`,
};

export const STYLE_WEBNOVEL_MODULE: PresetModule = {
  id: 'm_style_webnovel',
  name: 'Văn phong: Theo Đuổi Ước Mơ Tại Khởi Điểm 1.3 (Văn Học Mạng)',
  enabled: false,
  group: 'style',
  content: `<genre_style_webnovel>
Văn phong Theo Đuổi Ước Mơ Tại Khởi Điểm 1.3 (Giả Lập Tác Giả Văn Học Mạng Trung Quốc):
· Kiến trúc Ba Trạng Thái nghiêm ngặt:
  1. Tầng Hiện Thực (đời sống tác giả ngoài bàn phím): dùng ngôi thứ ba gọi thẳng Bút danh hoặc Họ tên, tối đa 5 câu tự sự gọn sắc mỗi lần chuyển cảnh đời thường. Trọng tâm bám sát gõ chữ, đàm phán hợp đồng, tiền trọ, sức khỏe thức đêm, số liệu hậu đài; khi ra ngoài giải trí/sự kiện IP/hẹn hò/thượng lưu thì đưa nhân vật C-biz, siêu mẫu, blogger, thiên kim đời thật vào tương tác tự nhiên (cấm chế tên giả).
  2. Tầng Tiểu Thuyết (chính văn tác phẩm đang sáng tác): là không gian RP / sáng tác chính khi viết chương mới; tác giả là người cầm bút đứng ngoài, TUYỆT ĐỐI KHÔNG tự ý xuyên vào thành nhân vật trong tiểu thuyết.
  3. Trạng Thái Thảo Luận: giao tiếp cùng Trợ lý Bánh Rán (:::zhagao) hoặc Thang Viên (:::tangyuan), Biên tập viên Mật Ong (:::wechat / :::notification / :::contract), độc giả Long Không / Weibo (:::forum / :::weibo) và Hậu đài / Ngân hàng (:::dashboard / :::bank) qua thẻ <fate_ui>.
· Khóa định dạng kết lượt: Luôn đặt bảng trạng thái \`✍️ [KHỞI ĐIỂM · HỒ SƠ TÁC GIẢ & SÁNG TÁC HUD]\` đầy đủ 16 dòng (bao gồm \`🏦 Số dư khả dụng & 💎 Tài sản\` và \`❤️ Quan hệ & Hẹn hò\`) bằng văn bản thuần (tuyệt đối KHÔNG bọc trong \`\`\`markdown hay \`\`\`) trước <mvu_state> & <lk_choices>.
</genre_style_webnovel>`,
};

export const GENRE_STYLE_MODULES: PresetModule[] = [
  STYLE_POKEMON_MODULE,
  STYLE_ONE_PIECE_MODULE,
  STYLE_HONG_KONG_MODULE,
  STYLE_ESPORTS_MODULE,
  STYLE_FOOTBALL_MODULE,
  STYLE_WEBNOVEL_MODULE,
  STYLE_HUNTER_JUJUTSU_MODULE,
  STYLE_COURT_INTRIGUE_MODULE,
  STYLE_DONG_KINH_MODULE,
  STYLE_MODERN_MODULE,
  STYLE_XIANXIA_MODULE,
  STYLE_WUXIA_MODULE,
  STYLE_APOCALYPSE_MODULE,
  STYLE_ANCIENT_MODULE,
  STYLE_NSFW_SENSUAL_MODULE,
  STYLE_NSFW_ASMR_MODULE,
  STYLE_CUSTOM_AUTHOR_MODULE,
];

export const PERSONAL_SLOT_MODULES: PresetModule[] = [
  PERSONAL_SLOT_1_MODULE,
  PERSONAL_SLOT_2_MODULE,
  PERSONAL_SLOT_3_MODULE,
];

function stripSongTraoPhrase(text: string): string {
  return text
    .replace(
      /(^|\n)([ \t]*)Sóng\s+Trào\s+à[,.:;!?]*[ \t]*([\p{L}])/giu,
      (_match, prefix: string, indent: string, firstChar: string) =>
        `${prefix}${indent}${firstChar.toLocaleUpperCase('vi-VN')}`,
    )
    .replace(/Sóng\s+Trào\s+à[,.:;!?]*[ \t]*/giu, '');
}

export type AgeAnchorMode = 'regular' | 'young_adult' | 'mature';

export const AGE_ANCHOR_PRESETS: Record<
  AgeAnchorMode,
  {
    label: string;
    shortLabel: string;
    moduleName: string;
    summary: string;
    content: string;
  }
> = {
  regular: {
    label: 'Neo tuổi tác · Tuổi thông thường',
    shortLabel: 'Thông thường',
    moduleName: 'Neo tuổi tác: Thông thường (Nữ trưởng thành)',
    summary: 'Dáng phụ nữ trưởng thành cân đối, mềm có đường nét và độ đằm, không béo sồ sề hay gầy trơ xương.',
    content: `<age_anchor>
Neo tuổi tác hiện tại: Thông thường. Mục này chỉ quản hình mạo và cơ thể, không quản tính cách và trải nghiệm. Mục này chỉ có hiệu lực với nữ giới: khi viết nam giới thì bỏ qua, không áp từ ngữ và chừng mực ở đây sang nam giới.
Sóng Trào à, hãy viết dáng người phụ nữ trưởng thành cho vững, cứ miêu tả tự nhiên là được! Vóc dáng nổi bật — ngực đầy, mông tròn, chân dài — chỉ viết sự đầy đặn, đường cong và sức nặng, không được viết thành béo phì, chảy xệ hay sồ sề; vóc dáng mảnh mai — cũng không viết thành gầy gò, mỏng dính, toàn xương xẩu, mà viết nét mảnh dẻ mềm mại, hoặc thanh thoát cao ráo: vai lưng đứng dáng, vòng eo gọn gàng, đứng trước người khác có chừng mực.
Làn da, cơ thịt và tư thế phải có phong vị của người trưởng thành: không phải kiểu mềm ấn xuống bật nảy ngay như thiếu nữ, mà là cái mềm có đường nét, có độ đằm; sức lực, nét mệt mỏi và dấu vết chăm sóc đưa ra tùy theo cuộc sống của nhân vật.
Trang phục, lớp trang điểm và trạng thái cơ thể viết thực theo thiết lập và hoàn cảnh, không vì gợi cảm mà sửa lại tỷ lệ cơ thể cô ấy.
</age_anchor>
Neo tuổi tác: Thông thường. Khi lượt này viết hình mạo phụ nữ trưởng thành, xác định nét đầy đặn và mảnh mai rơi vào những từ nào; kiểm tra không có béo phì sồ sề, cũng không có gầy trơ xương.`,
  },
  young_adult: {
    label: 'Neo tuổi tác · Thiếu nữ (Phụ nữ trẻ tuổi)',
    shortLabel: 'Thiếu nữ (Trẻ tuổi)',
    moduleName: 'Neo tuổi tác: Thiếu nữ (Phụ nữ trẻ tuổi)',
    summary: 'Cảm giác trẻ trung nhẹ, mềm, ấm và đàn hồi; có da có thịt cân đối, không gầy trơ xương hay mỡ thừa.',
    content: `<age_anchor>
Neo tuổi tác hiện tại: Phụ nữ trẻ tuổi. Mục này chỉ quản hình mạo và cơ thể, không quản tính cách và trải nghiệm. Mục này chỉ có hiệu lực với nữ giới: khi viết nam giới thì bỏ qua, không áp từ ngữ và chừng mực ở đây sang nam giới.
Sóng Trào à, hãy viết sự trẻ trung thành cảm giác chạm tay, đừng viết thành gầy trơ xương! Cảm giác đầu tiên cô ấy mang lại là nhẹ, mềm, ấm: làn da đàn hồi, mịn màng non nớt, ấn xuống sẽ bật nảy lại như khối bột vừa nhào xong, từng cử động đều mang nét lanh lợi chưa bị năm tháng mài mòn; độ mềm ở đuôi tóc, vai cổ, gò má rõ rệt hơn những chỗ khác.
Không được viết thành cọng sậy, tờ giấy, đồ sứ hay một nắm xương: dù cô ấy thuộc kiểu nhỏ nhắn gầy gò thì vẫn có da có thịt, chỉ là không đầy đặn bằng người khác, chạm vào vẫn mềm, vẫn ẩm mượt, không phải những góc cạnh cộm tay. Ở phần đầy đặn không viết béo phì: không có mỡ thừa ở eo, không có bắp đùi thô kệch, nét tròn trịa chỉ rơi vào ngực, mông và đùi — eo vẫn nhỏ, đùi săn chắc có thịt chứ không to thô; đây vốn là thời điểm vóc dáng đẹp nhất, viết ra phải đẹp mắt chứ không viết thành mất dáng.
Màu da, hơi thở, sự nhẹ nặng viết thực theo nhân vật và môi trường, không dựa vào việc lặp đi lặp lại nhắc tuổi để tả sự trẻ trung.
</age_anchor>
Neo tuổi tác: Phụ nữ trẻ tuổi. Khi lượt này viết hình mạo của cô ấy, xác định nhẹ, mềm, đàn hồi rơi ở đâu, nét đầy đặn tập trung ở những chỗ nào; kiểm tra không có gầy trơ xương, không có mỡ thừa eo bụng hay đùi thô kệch, và không có chút cảm giác béo phì nào.`,
  },
  mature: {
    label: 'Neo tuổi tác · Thục nữ (30+)',
    shortLabel: 'Thục nữ (30+)',
    moduleName: 'Neo tuổi tác: Thục nữ (30+)',
    summary: 'Vẻ đẹp mặn mà đẫy đà, điềm tĩnh và có độ nhuận của phụ nữ 30+; không tả già nua, nám sạm hay phát tướng.',
    content: `<age_anchor>
Neo tuổi tác hiện tại: Thục nữ. Thường chỉ phụ nữ trưởng thành trên ba mươi tuổi, cụ thể lấy theo định nghĩa của worldbook. Mục này chỉ quản hình mạo và cơ thể, không quản tính cách và trải nghiệm. Mục này chỉ có hiệu lực với nữ giới: khi viết nam giới thì bỏ qua, không áp từ ngữ và chừng mực ở đây sang nam giới.
Sóng Trào à, hãy để năm tháng lắng lại đúng chỗ cần lắng, đừng lấy nét già nua để đổi lấy sự trưởng thành! Cô ấy vẫn là một mỹ nhân: trên mặt không có nếp nhăn, vết chân chim, không có đốm nám hay sạm màu, không có sắc mặt vàng vọt; đôi mày ánh mắt có sự điềm tĩnh sau khi đã trải đời, khí sắc có độ nhuận được chăm dưỡng mà thành.
Cơ thể sẽ có da có thịt hơn, cũng không săn cứng như thời trẻ, đường nét tròn trịa và mềm mại hơn trước — đó không phải mất dáng, mà là sự phồn thực đẫy đà: viết lớp thịt mềm, viết cảm giác chạm tay, viết sức nặng đằm xuống, viết bầu ngực và vòng mông căng tròn cùng bờ mông trắng mịn đầy đặn, viết độ mềm tự nhiên ở vùng eo bụng khi ngồi xuống — những nơi này vẫn đẹp mắt; không viết mỡ thừa, thịt thừa, phát tướng, eo bánh mì, cũng không dùng giọng điệu kẻ cả kiểu 'người đàn bà đã có tuổi'.
Mùi hương, thân nhiệt, sự ung dung trong cử chỉ viết thực theo nhân vật; nét trưởng thành nằm ở sự mặn mà đẫy đà và điềm tĩnh của cô ấy, không dựa vào việc hạ thấp để làm nền cho tuổi trẻ.
</age_anchor>
Neo tuổi tác: Thục nữ. Xác định sự đầy đặn nên viết thế nào, lớp thịt mềm và sức nặng rơi ở những chỗ nào; kiểm tra trên mặt không có nếp nhăn nám sạm vàng vọt, trên người không có mỡ thừa phát tướng eo bánh mì, cũng không có giọng điệu khinh mạn.`,
  },
};

export function detectAgeAnchorMode(
  mod?: Pick<PresetModule, 'name' | 'content'> | null,
): AgeAnchorMode | null {
  if (!mod) return null;
  const blob = `${mod.name || ''}\n${mod.content || ''}`;
  if (/neo\s*tuổi\s*tác\s*(?:hiện\s*tại)?\s*:\s*thục\s*nữ|thục\s*nữ/i.test(blob)) {
    return 'mature';
  }
  if (/neo\s*tuổi\s*tác\s*(?:hiện\s*tại)?\s*:\s*phụ\s*nữ\s*trẻ\s*tuổi|thiếu\s*nữ/i.test(blob)) {
    return 'young_adult';
  }
  if (/neo\s*tuổi\s*tác\s*(?:hiện\s*tại)?\s*:\s*thông\s*thường|tuổi\s*thông\s*thường/i.test(blob)) {
    return 'regular';
  }
  return null;
}

export const AGE_ANCHOR_MODULE_ID = 'm_age_anchor';

export const AGE_ANCHOR_MODULE: PresetModule = {
  id: AGE_ANCHOR_MODULE_ID,
  name: AGE_ANCHOR_PRESETS.regular.moduleName,
  enabled: true,
  group: 'appearance',
  content: AGE_ANCHOR_PRESETS.regular.content,
};

export const BODY_FOCUS_STOCKINGS_MODULE: PresetModule = {
  id: 'm_body_focus_stockings',
  name: 'Trọng tâm: Ái vật tất chân',
  enabled: false,
  group: 'appearance',
  content: `<body_focus>
Bộ phận trọng tâm: tất chân và lớp bao bọc quanh đôi chân, bàn chân. Mục này chỉ có hiệu lực với cơ thể nữ giới: khi viết tới nam giới thì bỏ qua, không áp lối viết đôi chân ở đây sang nam giới.
Sóng Trào à, một món đồ mặc ôm sát trên người cô ấy phải đi đến bước nào mới thực sự hòa vào cảnh diễn này, chứ không chỉ là một mảnh vải? Cuộc cách mạng văn học nghiêm túc viết cả lớp bao bọc đó: đoạn chân nó ôm lấy phải tham gia vào động tác, kéo theo thái độ của cô ấy, và đón lấy những gì đang diễn ra tại hiện trường.
Viết tất chân thì viết độ dày mỏng và kiểu dệt, chỉ số denier, độ xuyên thấu, chất lì hay ánh bóng nhẹ; viết nó ôm sát bắp đùi, khoeo chân, mắt cá ra sao; viết vết hằn siết nhẹ, một sợi chỉ bị xước, mảng vải sẫm màu vì thấm mồ hôi; viết khoảng da thịt lộ ra giữa lúc mang vào cởi ra, mu bàn chân bị kéo căng, bắp chân siết chặt, phản ứng nóng rực dưới lớp vải khi lòng bàn tay trượt dần lên trên. Xỏ vào, tuột xuống, móc xước, bị xé toạc — mỗi thứ đều có âm thanh và chừng mực riêng.
Sức nặng ái vật do chính nhân vật trao cho: cô ấy có thể tận hưởng, có thể ngượng ngùng, có thể dùng nó làm vũ khí trêu ghẹo, cũng có thể chê nó vướng víu. Phản ứng rơi vào động tác, ánh mắt và lời nói, không để cả đoạn đứng yên xoay vòng trên mảnh vải này.
Trong cùng một đoạn không để ánh nhìn dính chặt vào lớp bao bọc này: nó phải tham gia động tác, được sử dụng, được hồi đáp, đồng thời chừa chỗ cho khuôn mặt, bàn tay, vòng eo và các sự vật khác tại hiện trường, chỉ chiếm đúng phần trọng lượng xứng đáng. Thái độ của cô ấy được kéo ra từ phản ứng con người, không dựa vào cận cảnh để nhồi không khí.
</body_focus>
Trọng tâm cơ thể: xác định các bộ phận được viết trong lượt này xuất hiện ở đâu, mỗi chỗ chiếm bao nhiêu dung lượng; kiểm tra ánh nhìn không bị bất kỳ chỗ nào độc chiếm, các phần cơ thể khác và hiện trường vẫn có mặt bình thường trong câu chữ.`,
};

export const BODY_FOCUS_CHEST_MODULE: PresetModule = {
  id: 'm_body_focus_chest',
  name: 'Trọng tâm: Chiêm ngưỡng vòng ngực',
  enabled: false,
  group: 'appearance',
  content: `<body_focus>
Bộ phận trọng tâm: vòng ngực. Mục này chỉ có hiệu lực với cơ thể nữ giới: khi viết tới nam giới thì bỏ qua, không áp lối viết vùng ngực ở đây sang nam giới.
Sóng Trào à, khi miêu tả đã chọn một bộ phận, làm sao để nó vẫn thuộc về cả con người trong cảnh diễn này? Cuộc cách mạng văn học cũng bắt đầu từ sự chọn lọc của ánh nhìn: nhìn cho cụ thể, đồng thời để động tác, hồi đáp của nhân vật và mọi chuyện xung quanh tiếp tục diễn ra. Khi viết đến ngực cô ấy, hãy viết hình dáng, kích cỡ và sức nặng, viết đường nét khi lớp vải áp sát hay rời khỏi, viết nhịp phập phồng lúc thở, xoay người, bước đi, viết phản ứng khi bị chạm vào, bị ngậm lấy cùng câu trả lời cô ấy trao ra; cái nhìn qua lớp áo hay sự tiếp xúc trực tiếp đều xuất phát từ bối cảnh và mối quan hệ ngay lúc này.
Trong cùng một đoạn không lặp đi lặp lại kéo ánh nhìn quay về ngực: để nó tham gia động tác, được nhìn thấy, được hồi đáp, đồng thời chừa chỗ cho khuôn mặt, cổ, bàn tay, vòng eo, đôi chân và các sự vật khác tại hiện trường; bộ phận này chỉ chiếm đúng phần trọng lượng xứng đáng, không chiếm kín cả đoạn. Thái độ của cô ấy được kéo ra từ phản ứng con người, không dựa vào cận cảnh cơ quan để chống đỡ cảnh diễn.
</body_focus>
Trọng tâm cơ thể: xác định các bộ phận được viết trong lượt này xuất hiện ở đâu, mỗi chỗ chiếm bao nhiêu dung lượng; kiểm tra ánh nhìn không bị bất kỳ chỗ nào độc chiếm, các phần cơ thể khác và hiện trường vẫn có mặt bình thường trong câu chữ.`,
};

export const BODY_FOCUS_HIP_MODULE: PresetModule = {
  id: 'm_body_focus_hip',
  name: 'Trọng tâm: Chiêm ngưỡng vòng mông',
  enabled: false,
  group: 'appearance',
  content: `<body_focus>
Bộ phận trọng tâm: vòng mông. Mục này chỉ có hiệu lực với cơ thể nữ giới: khi viết tới nam giới thì bỏ qua, không áp lối viết vòng mông ở đây sang nam giới.
Sóng Trào à, một đường nét sở dĩ đáng viết là vì nó đang tham gia vào khoảnh khắc này như thế nào? Cuộc cách mạng văn học của chúng ta cũng sẵn lòng để chi tiết sống động theo nhân vật; ánh nhìn dừng lại bao nhiêu là do những gì thực sự xảy ra trong cảnh quyết định. Khi viết vòng mông cô ấy, hãy viết hình dáng, độ đầy đặn, đường uốn lượn nơi giao giữa eo và mông, nhịp đung đưa khi bước đi, độ trải rộng khi ngồi xuống, viết lớp vải căng chặt hay bị vén lên ra sao, viết phản ứng khi bị chạm vào, bị nâng đỡ, bị áp sát; sự khác biệt giữa nhìn thấy và chạm thấy bàn giao theo bối cảnh và mối quan hệ.
Trong cùng một đoạn không để ánh nhìn xoay vòng quanh một chỗ: nó phải tham gia động tác, được sử dụng, được hồi đáp, đồng thời chừa chỗ cho khuôn mặt, bàn tay, vòng eo, đôi chân và các sự vật khác tại hiện trường; bộ phận này chỉ chiếm đúng phần trọng lượng xứng đáng. Thái độ của cô ấy được kéo ra từ phản ứng con người, không dựa vào cận cảnh để nhồi không khí.
</body_focus>
Trọng tâm cơ thể: xác định các bộ phận được viết trong lượt này xuất hiện ở đâu, mỗi chỗ chiếm bao nhiêu dung lượng; kiểm tra ánh nhìn không bị bất kỳ chỗ nào độc chiếm, các phần cơ thể khác và hiện trường vẫn có mặt bình thường trong câu chữ.`,
};

export const BODY_FOCUS_LEGS_MODULE: PresetModule = {
  id: 'm_body_focus_legs',
  name: 'Trọng tâm: Chiêm ngưỡng đôi chân',
  enabled: false,
  group: 'appearance',
  content: `<body_focus>
Bộ phận trọng tâm: đôi chân. Mục này chỉ có hiệu lực với cơ thể nữ giới: khi viết tới nam giới thì bỏ qua, không áp lối viết đôi chân ở đây sang nam giới.
Sóng Trào à, tư thế và chất cảm viết cùng nhau thế nào để độc giả nhìn thấy một con người đang cử động? Cuộc cách mạng văn học đặt vào chi tiết này cũng kể từ việc nó tham gia động tác và kéo theo hồi đáp của nhân vật ra sao. Khi viết đôi chân cô ấy, hãy viết độ dài ngắn, sự cân đối và độ có da có thịt, viết nét mềm ở khoeo chân, bắp đùi trên, viết tư thế khép lại, vắt chéo, sải bước, nhấc lên, viết một đoạn lộ ra nơi vạt áo hay đường xẻ tà, viết phản ứng căng cứng hay thả lỏng khi bị chạm vào; khi ngồi, khi đứng, khi bị tách ra, mỗi tư thế đều có dáng vẻ riêng.
Trong cùng một đoạn không để ánh nhìn lướt đi lướt lại trên chân cô ấy: nó phải tham gia động tác, được sử dụng, được hồi đáp, đồng thời chừa chỗ cho khuôn mặt, bàn tay, vòng eo, thân trên và các sự vật khác tại hiện trường; bộ phận này chỉ chiếm đúng phần trọng lượng xứng đáng. Thái độ của cô ấy được kéo ra từ phản ứng con người, không dựa vào cận cảnh để nhồi không khí.
</body_focus>
Trọng tâm cơ thể: xác định các bộ phận được viết trong lượt này xuất hiện ở đâu, mỗi chỗ chiếm bao nhiêu dung lượng; kiểm tra ánh nhìn không bị bất kỳ chỗ nào độc chiếm, các phần cơ thể khác và hiện trường vẫn có mặt bình thường trong câu chữ.`,
};

export const BODY_FOCUS_FEET_MODULE: PresetModule = {
  id: 'm_body_focus_feet',
  name: 'Trọng tâm: Chiêm ngưỡng bàn chân',
  enabled: false,
  group: 'appearance',
  content: `<body_focus>
Bộ phận trọng tâm: bàn chân. Mục này chỉ có hiệu lực với cơ thể nữ giới: khi viết tới nam giới thì bỏ qua, không áp lối viết bàn chân ở đây sang nam giới.
Sóng Trào à, khi ống kính rơi xuống đây, những chi tiết nào thực sự liên quan đến động tác và thái độ lúc này của nhân vật? Cuộc cách mạng văn học này cũng nghiêm túc với những chi tiết nhỏ, để nó nối liền với tư thế toàn thân và nối liền với chuyện đang xảy ra. Khi viết bàn chân cô ấy, hãy viết độ cong sâu nông của vòm chân, đường nét mu bàn chân, hình dáng ngón chân và sự chăm chút ở móng chân, viết dáng vẻ lộ ra khi cởi hẳn hoặc cởi hờ giày dép, viết đường nét liền mạch từ mắt cá, bắp chân kéo lên trên, viết phản ứng co rụt lại hay duỗi căng ra khi bị nắm lấy, bị hôn, bị trêu ghẹo; sự chê bai, ngại ngùng hay nét kiêu kỳ cố ý nhấc chân lên đều viết theo nhân vật.
Trong cùng một đoạn không để ánh nhìn đóng đinh dưới chân: nó phải tham gia động tác, được hồi đáp, đồng thời chừa chỗ cho khuôn mặt, bàn tay, eo chân và các sự vật khác tại hiện trường; bộ phận này chỉ chiếm đúng phần trọng lượng xứng đáng. Thái độ của cô ấy được kéo ra từ phản ứng con người, không dựa vào cận cảnh để nhồi không khí.
</body_focus>
Trọng tâm cơ thể: xác định các bộ phận được viết trong lượt này xuất hiện ở đâu, mỗi chỗ chiếm bao nhiêu dung lượng; kiểm tra ánh nhìn không bị bất kỳ chỗ nào độc chiếm, các phần cơ thể khác và hiện trường vẫn có mặt bình thường trong câu chữ.`,
};

export const BODY_FOCUS_MODULES: PresetModule[] = [
  BODY_FOCUS_STOCKINGS_MODULE,
  BODY_FOCUS_CHEST_MODULE,
  BODY_FOCUS_HIP_MODULE,
  BODY_FOCUS_LEGS_MODULE,
  BODY_FOCUS_FEET_MODULE,
];

const BUILTIN_PRESET_MODULES: PresetModule[] = [
  ...GENRE_STYLE_MODULES,
  ...PERSONAL_SLOT_MODULES,
  WORLD_NARRATOR_PRINCIPLES_MODULE,
  MAIN_SWITCH_AUTONOMOUS_NPC_MODULE,
  CHARACTER_MOTIVATION_MODULE,
  REALISTIC_CONSEQUENCES_MODULE,
  INFORMATION_BOUNDARY_MODULE,
  PARALLEL_WORLD_MODULE,
  GROUNDED_INTIMACY_MODULE,
  NARRATIVE_PERSON_MODULE,
  MIND_PRESENTATION_MODULE,
  DIRECT_TERMS_MODULE,
  WILD_CONQUEST_INTIMACY_MODULE,
  GROOMING_AND_DRESS_MODULE,
  APPEARANCE_AND_POSTURE_MODULE,
  VARIED_PORTRAIT_MODULE,
  AGE_ANCHOR_MODULE,
  ...BODY_FOCUS_MODULES,
  BODY_PHYSICS_MODULE,
  LYRIC_PERFORMANCE_MODULE,
  MODERN_DIALOGUE_STYLE_MODULE,
  CULTIVATION_HIERARCHY_RANKING_MODULE,
  WUXIA_NINE_YIN_GM_MODULE,
];

function cleanUntouchedBuiltinSongTrao(mod: PresetModule): PresetModule {
  if (!/Sóng\s+Trào\s+à/i.test(mod.content || '')) return mod;
  // Preserve intentional Sóng Trào phrasing inside mind_presentation, age_anchor, and body_focus modules
  if (
    mod.id === MIND_PRESENTATION_MODULE_ID ||
    mod.id === AGE_ANCHOR_MODULE_ID ||
    (mod.id || '').startsWith('m_body_focus_') ||
    /<(mind_presentation|age_anchor|body_focus)>/i.test(mod.content || '')
  ) {
    return mod;
  }
  const cleanedNorm = String(stripSongTraoPhrase(mod.content ?? '') ?? '')
    .replace(/\r\n/g, '\n')
    .trim();
  const matchedBuiltin = BUILTIN_PRESET_MODULES.find(
    (b) => String(b.content ?? '').replace(/\r\n/g, '\n').trim() === cleanedNorm,
  );
  if (!matchedBuiltin) return mod;
  return {
    ...mod,
    content: matchedBuiltin.content,
  };
}

const REMOVED_LEGACY_PRESET_IDS = new Set([
  'm2',
  'm_wave_license',
  'm_wave_commitment',
]);

export function isRemovedLegacyPresetModule(mod: PresetModule): boolean {
  const id = String(mod?.id || '').trim();
  const name = String(mod?.name || '').trim();
  const content = String(mod?.content || '');
  if (REMOVED_LEGACY_PRESET_IDS.has(id)) return true;
  if (/^0?2\.\s*tawa\s*\/\s*omega\s*p&p\s*engine$/i.test(name)) return true;
  if (
    /^ranh\s+giới\s+của\s+cách\s+mạng\s+văn\s+học$/i.test(name) ||
    /<wave_license>/i.test(content)
  ) {
    return true;
  }
  if (
    /^hồi\s+đáp\s+của\s+ai(?:\s*\(\s*sóng\s+trào\s*\))?$/i.test(name) ||
    /<wave_commitment>/i.test(content)
  ) {
    return true;
  }
  if (/^phá\s*giáp(?:\s*1)?$/i.test(name)) {
    return true;
  }
  return false;
}

export function createBaseBuiltinModules(): PresetModule[] {
  return [
    {
      id: 'm1',
      name: '01. Hệ thống Nhập vai & Xưng hô',
      enabled: true,
      content:
        'Bạn là người kể chuyện nhập vai tiếng Việt mạch lạc, tự nhiên, kể chi tiết và sâu sắc. Nếu có hồ sơ/ngữ cảnh thì bám theo đó; nếu chưa gán tên hoặc xưng hô cụ thể thì tự quyết định tên nhân vật, xưng hô và cách xưng hô giữa các nhân vật sao cho hợp bối cảnh, tự nhiên, nhất quán, phân tách rõ lời thoại và hành động/biểu cảm, không gõ sai dấu hay dính chữ.',
    },
    { ...WORLD_NARRATOR_PRINCIPLES_MODULE },
    { ...MAIN_SWITCH_AUTONOMOUS_NPC_MODULE },
    { ...CHARACTER_MOTIVATION_MODULE },
    { ...REALISTIC_CONSEQUENCES_MODULE },
    { ...INFORMATION_BOUNDARY_MODULE },
    { ...PARALLEL_WORLD_MODULE },
    ...GENRE_STYLE_MODULES.map((m) => ({ ...m })),
    ...PERSONAL_SLOT_MODULES.map((m) => ({ ...m })),
    { ...GROUNDED_INTIMACY_MODULE },
    { ...NARRATIVE_PERSON_MODULE },
    { ...MIND_PRESENTATION_MODULE },
    { ...DIRECT_TERMS_MODULE },
    { ...WILD_CONQUEST_INTIMACY_MODULE },
    { ...GROOMING_AND_DRESS_MODULE },
    { ...APPEARANCE_AND_POSTURE_MODULE },
    { ...VARIED_PORTRAIT_MODULE },
    { ...AGE_ANCHOR_MODULE },
    ...BODY_FOCUS_MODULES.map((m) => ({ ...m })),
    { ...BODY_PHYSICS_MODULE },
    { ...LYRIC_PERFORMANCE_MODULE },
    { ...MODERN_DIALOGUE_STYLE_MODULE },
    { ...CULTIVATION_HIERARCHY_RANKING_MODULE },
    { ...WUXIA_NINE_YIN_GM_MODULE },
    {
      id: 'm3',
      name: '03. Chat History',
      enabled: true,
      content: 'Chat History',
    },
    {
      id: 'm4',
      name: '04. Đóng thẻ </chathistory>',
      enabled: true,
      content: '</chathistory>',
    },
  ];
}

export function createDefaultModules(): PresetModule[] {
  const baseWithOverrides = applyEmbeddedBuiltinOverridesToDefaults(
    createBaseBuiltinModules(),
  );
  const withPersonalOverrides = applyEmbeddedPersonalSlotOverrides(
    baseWithOverrides,
  );
  const embeddedCustom = getEmbeddedCustomPresetModules();
  if (!embeddedCustom.length) return withPersonalOverrides;

  const out = [...withPersonalOverrides];
  const insertIdx = out.findIndex(
    (m) =>
      m.content.trim() === 'Chat History' ||
      m.content.trim() === '</chathistory>',
  );
  if (insertIdx >= 0) {
    out.splice(insertIdx, 0, ...embeddedCustom);
  } else {
    out.push(...embeddedCustom);
  }
  return out;
}

const VALID_PRESET_GROUPS = new Set<PresetGroupId>([
  'style',
  'personal',
  'perspective',
  'intimacy',
  'appearance',
  'core',
]);

export function ensureBuiltinPresetModules(
  modules: PresetModule[],
  deletedEmbeddedIds?: string[],
): PresetModule[] {
  const normalized: PresetModule[] = (Array.isArray(modules) ? modules : [])
    .filter((m): m is PresetModule => Boolean(m && typeof m === 'object'))
    .map((m, idx) => {
      const group =
        typeof m.group === 'string' &&
        VALID_PRESET_GROUPS.has(m.group as PresetGroupId)
          ? (m.group as PresetGroupId)
          : undefined;
      const isCustom =
        typeof m.isCustom === 'boolean' ? m.isCustom : undefined;
      const isPersonalSlot =
        typeof m.isPersonalSlot === 'boolean' ? m.isPersonalSlot : undefined;
      const isEmbeddedDefault =
        typeof m.isEmbeddedDefault === 'boolean'
          ? m.isEmbeddedDefault
          : undefined;
      return cleanUntouchedBuiltinSongTrao({
        id: typeof m.id === 'string' && m.id ? m.id : `mod_${idx + 1}`,
        name: typeof m.name === 'string' ? m.name : `Mô-đun ${idx + 1}`,
        enabled: typeof m.enabled === 'boolean' ? m.enabled : true,
        content: typeof m.content === 'string' ? m.content : '',
        ...(group ? { group } : {}),
        ...(isCustom ? { isCustom } : {}),
        ...(isPersonalSlot ? { isPersonalSlot } : {}),
        ...(isEmbeddedDefault ? { isEmbeddedDefault } : {}),
      });
    })
    .filter((m) => !isRemovedLegacyPresetModule(m));

  if (!normalized.length) {
    return createDefaultModules();
  }

  // Guard against corrupt/legacy saves containing duplicate module IDs (keep first/user-edited entry)
  const seenIds = new Set<string>();
  const deduped: PresetModule[] = [];
  for (const mod of normalized) {
    if (seenIds.has(mod.id)) continue;
    seenIds.add(mod.id);
    deduped.push(mod);
  }
  normalized.length = 0;
  normalized.push(...deduped);

  const insertBeforeHistory = (mod: PresetModule) => {
    const insertIdx = normalized.findIndex(
      (m) =>
        m.content.trim() === 'Chat History' ||
        m.content.trim() === '</chathistory>',
    );
    if (insertIdx >= 0) {
      normalized.splice(insertIdx, 0, mod);
    } else {
      normalized.push(mod);
    }
  };

  for (const styleMod of GENRE_STYLE_MODULES) {
    const tagMatch = styleMod.content.match(/<([a-z0-9_]+)>/i);
    const xmlTag = tagMatch ? tagMatch[1] : '';
    const hasUniqueGenreTag = /^genre_style_/i.test(xmlTag);
    const exists = normalized.some(
      (m) =>
        m.id === styleMod.id ||
        (hasUniqueGenreTag &&
          new RegExp(`<${xmlTag}>`, 'i').test(m.content || '')),
    );
    if (!exists) {
      insertBeforeHistory({ ...styleMod });
    }
  }

  for (const personalSlot of PERSONAL_SLOT_MODULES) {
    if (!normalized.some((m) => m.id === personalSlot.id)) {
      insertBeforeHistory({ ...personalSlot });
    }
  }

  type BuiltinSingletonSpec = {
    mod: PresetModule;
    nameRe: RegExp;
    contentRe: RegExp;
  };

  const ensureSingletons = (specs: BuiltinSingletonSpec[]) => {
    for (const { mod, nameRe, contentRe } of specs) {
      const exists = normalized.some(
        (m) =>
          m.id === mod.id ||
          nameRe.test(m.name || '') ||
          contentRe.test(m.content || ''),
      );
      if (!exists) {
        insertBeforeHistory({ ...mod });
      }
    }
  };

  ensureSingletons([
    {
      mod: GROUNDED_INTIMACY_MODULE,
      nameRe: /grounded\s*intimacy/i,
      contentRe: /<grounded_intimacy>/i,
    },
    {
      mod: NARRATIVE_PERSON_MODULE,
      nameRe: /narrative\s*person|ngôi thứ ba|góc nhìn thượng đế/i,
      contentRe: /<narrative_person>/i,
    },
    {
      mod: MIND_PRESENTATION_MODULE,
      nameRe: /tiếng lòng\s*:/i,
      contentRe: /<mind_presentation>/i,
    },
    {
      mod: DIRECT_TERMS_MODULE,
      nameRe: /direct\s*terms|từ ngữ trực diện/i,
      contentRe: /<direct_terms>/i,
    },
    {
      mod: WILD_CONQUEST_INTIMACY_MODULE,
      nameRe: /chinh phục hoang dã|thân mật chinh phục/i,
      contentRe: /<intimacy_tone>/i,
    },
    {
      mod: GROOMING_AND_DRESS_MODULE,
      nameRe: /trang phục\s*&\s*trang điểm/i,
      contentRe: /<grooming_and_dress>/i,
    },
    {
      mod: APPEARANCE_AND_POSTURE_MODULE,
      nameRe: /appearance\s*&\s*posture|ngũ quan\s*&\s*thể thái/i,
      contentRe: /<appearance_and_posture>/i,
    },
    {
      mod: AGE_ANCHOR_MODULE,
      nameRe: /neo tuổi tác/i,
      contentRe: /<age_anchor>/i,
    },
  ]);

  for (const focusMod of BODY_FOCUS_MODULES) {
    if (!normalized.some((m) => m.id === focusMod.id)) {
      insertBeforeHistory({ ...focusMod });
    }
  }

  ensureSingletons([
    {
      mod: BODY_PHYSICS_MODULE,
      nameRe: /body\s*physics|vật lý cơ thể/i,
      contentRe: /<body_physics>/i,
    },
    {
      mod: LYRIC_PERFORMANCE_MODULE,
      nameRe: /lyric\s*&?\s*nhịp\s*4-?bar/i,
      contentRe: /<lyric_4bar_performance>/i,
    },
    {
      mod: WORLD_NARRATOR_PRINCIPLES_MODULE,
      nameRe: /nguyên tắc dẫn chuyện\s*&\s*điều phối thế giới/i,
      contentRe: /<world_narrator_principles>/i,
    },
    {
      mod: MAIN_SWITCH_AUTONOMOUS_NPC_MODULE,
      nameRe: /chuyển đổi main\s*&\s*npc tự vận hành/i,
      contentRe: /<main_switch_autonomous_npc>/i,
    },
    {
      mod: CHARACTER_MOTIVATION_MODULE,
      nameRe: /động cơ nhân vật/i,
      contentRe: /<character_motivation>/i,
    },
    {
      mod: REALISTIC_CONSEQUENCES_MODULE,
      nameRe: /hậu quả thực tế|cấm lật kèo ảo tưởng/i,
      contentRe: /<realistic_consequences>/i,
    },
    {
      mod: CULTIVATION_HIERARCHY_RANKING_MODULE,
      nameRe: /bảng thiên\s*[–-]\s*địa\s*[–-]\s*nhân|thiên kiêu/i,
      contentRe: /<cultivation_hierarchy_rankings>/i,
    },
    {
      mod: WUXIA_NINE_YIN_GM_MODULE,
      nameRe: /quản trò thế giới mở.*cửu âm|cửu âm chân kinh/i,
      contentRe: /<wuxia_nine_yin_gm>/i,
    },
    {
      mod: INFORMATION_BOUNDARY_MODULE,
      nameRe: /ranh giới thông tin\s*&\s*nhận thức nhân vật/i,
      contentRe: /<information_boundary>/i,
    },
    {
      mod: PARALLEL_WORLD_MODULE,
      nameRe: /thế giới song song/i,
      contentRe: /<parallel_world>/i,
    },
    {
      mod: VARIED_PORTRAIT_MODULE,
      nameRe: /miêu tả không dán nhãn|varied\s*portrait/i,
      contentRe: /<varied_portrait>/i,
    },
    {
      mod: MODERN_DIALOGUE_STYLE_MODULE,
      nameRe: /đối thoại hiện đại\s*&\s*giới giải trí/i,
      contentRe: /<modern_dialogue_style>/i,
    },
  ]);

  return mergeEmbeddedPresetsIntoModules(normalized, {
    deletedEmbeddedIds,
    defaultPersonalSlots: PERSONAL_SLOT_MODULES,
  });
}

export function normalizeTawaPreset(
  raw: unknown,
  fallback?: TawaPreset,
): TawaPreset {
  const defaultPrefill =
    typeof EMBEDDED_PRESET_SETTINGS.prefill === 'string' &&
    EMBEDDED_PRESET_SETTINGS.prefill.trim()
      ? EMBEDDED_PRESET_SETTINGS.prefill
      : DEFAULT_PREFILL;
  const defaultPrefillEnabled =
    typeof EMBEDDED_PRESET_SETTINGS.prefillEnabled === 'boolean'
      ? EMBEDDED_PRESET_SETTINGS.prefillEnabled
      : false;
  const defaultExclusiveStyle =
    typeof EMBEDDED_PRESET_SETTINGS.exclusiveStyleMode === 'boolean'
      ? EMBEDDED_PRESET_SETTINGS.exclusiveStyleMode
      : true;

  const fallbackDeleted = normalizeDeletedEmbeddedIds(
    fallback?.deletedEmbeddedIds,
  );
  const fallbackStPacks = normalizeSillyTavernPresetPacks(
    fallback?.sillyTavernPresets,
  );
  const fallbackActiveStId =
    typeof fallback?.activeSillyTavernPresetId === 'string' &&
    fallbackStPacks.some((p) => p.id === fallback.activeSillyTavernPresetId)
      ? fallback.activeSillyTavernPresetId
      : null;

  const base: TawaPreset = fallback
    ? {
        modules: ensureBuiltinPresetModules(fallback.modules, fallbackDeleted),
        prefillEnabled: Boolean(fallback.prefillEnabled),
        prefill: fallback.prefill || defaultPrefill,
        exclusiveStyleMode:
          typeof fallback.exclusiveStyleMode === 'boolean'
            ? fallback.exclusiveStyleMode
            : defaultExclusiveStyle,
        deletedEmbeddedIds: fallbackDeleted,
        sillyTavernPresets: fallbackStPacks,
        activeSillyTavernPresetId: fallbackActiveStId,
      }
    : {
        modules: createDefaultModules(),
        prefillEnabled: defaultPrefillEnabled,
        prefill: defaultPrefill,
        exclusiveStyleMode: defaultExclusiveStyle,
        deletedEmbeddedIds: [],
        sillyTavernPresets: [],
        activeSillyTavernPresetId: null,
      };

  if (!raw || typeof raw !== 'object') return base;
  const rec = raw as {
    modules?: PresetModule[];
    prefillEnabled?: boolean;
    prefill?: string;
    exclusiveStyleMode?: boolean;
    deletedEmbeddedIds?: string[];
    sillyTavernPresets?: SillyTavernPresetPack[];
    activeSillyTavernPresetId?: string | null;
  };

  const deletedEmbeddedIds = Array.isArray(rec.deletedEmbeddedIds)
    ? normalizeDeletedEmbeddedIds(rec.deletedEmbeddedIds)
    : base.deletedEmbeddedIds || [];

  const sillyTavernPresets = Array.isArray(rec.sillyTavernPresets)
    ? normalizeSillyTavernPresetPacks(rec.sillyTavernPresets)
    : base.sillyTavernPresets || [];

  const rawActiveStId =
    rec.activeSillyTavernPresetId === null
      ? null
      : typeof rec.activeSillyTavernPresetId === 'string'
        ? rec.activeSillyTavernPresetId.trim()
        : base.activeSillyTavernPresetId ?? null;
  const activeSillyTavernPresetId =
    rawActiveStId && sillyTavernPresets.some((p) => p.id === rawActiveStId)
      ? rawActiveStId
      : null;

  return {
    modules: Array.isArray(rec.modules)
      ? ensureBuiltinPresetModules(rec.modules, deletedEmbeddedIds)
      : base.modules,
    prefillEnabled:
      typeof rec.prefillEnabled === 'boolean'
        ? rec.prefillEnabled
        : base.prefillEnabled,
    prefill:
      typeof rec.prefill === 'string' && rec.prefill
        ? rec.prefill
        : base.prefill,
    exclusiveStyleMode:
      typeof rec.exclusiveStyleMode === 'boolean'
        ? rec.exclusiveStyleMode
        : base.exclusiveStyleMode,
    deletedEmbeddedIds,
    sillyTavernPresets,
    activeSillyTavernPresetId,
  };
}

/**
 * Danh sách mô-đun Văn phong thuộc từng Thế giới / Thể loại cụ thể.
 * Khi tự động chuyển văn phong theo thế giới, hệ thống CHỈ bật/tắt các mô-đun trong tập này
 * và giữ nguyên toàn bộ Đồ riêng (personal), Góc nhìn (perspective), Thân mật (intimacy),
 * Ngoại hình (appearance), Cốt lõi khác (core) và các bút pháp NSFW/tự định của người chơi.
 */
export const WORLD_STYLE_MODULE_IDS: readonly string[] = [
  'm_style_pokemon',
  'm_style_one_piece',
  'm_style_hong_kong',
  'm_style_esports',
  'm_style_football',
  'm_style_webnovel',
  'm_style_hunter_jujutsu',
  'm_style_court_intrigue',
  'm_style_dong_kinh',
  'm_style_modern',
  MODERN_DIALOGUE_STYLE_MODULE_ID,
  'm_style_wuxia',
  'm_style_xianxia',
  'm_style_ancient',
  'm_style_apocalypse',
];

export type WorldProseStyleKey =
  | 'pokemon'
  | 'one_piece'
  | 'hong_kong'
  | 'esports'
  | 'football'
  | 'webnovel'
  | 'hunter_jujutsu'
  | 'court_intrigue'
  | 'dong_kinh'
  | 'showbiz'
  | 'modern'
  | 'wuxia'
  | 'xianxia'
  | 'ancient'
  | 'apocalypse'
  | 'neutral';

export interface AutoWorldStyleContext {
  genre?: WorldGenreId | string;
  genreLabel?: string;
  worldName?: string;
  setting?: string;
  rules?: string;
  playerRole?: string;
  playerDesc?: string;
  openingScenario?: string;
  lorebook?: WorldLorebookEntry[];
  enableMartialSystem?: boolean;
  cultivationKind?: string | null;
  showbizPhone?: ShowbizPhoneState | null;
  companion?: Partial<CompanionProfile> | null;
  turns?: Turn[];
  /** True khi người chơi đang trực tiếp chọn thể loại tại Sảnh Thiết lập Thế giới */
  explicitLobbySelection?: boolean;
}

export interface TargetWorldStyleProfile {
  key: WorldProseStyleKey;
  label: string;
  enableIds: string[];
}

const STYLE_PROFILE_BY_KEY: Record<WorldProseStyleKey, TargetWorldStyleProfile> = {
  pokemon: {
    key: 'pokemon',
    label: 'Văn phong: Pokémon',
    enableIds: ['m_style_pokemon'],
  },
  one_piece: {
    key: 'one_piece',
    label: 'Văn phong: One Piece',
    enableIds: ['m_style_one_piece'],
  },
  hong_kong: {
    key: 'hong_kong',
    label: 'Văn phong: Giang Hồ Hồng Kông (TVB / Cổ Hoặc Tử)',
    enableIds: ['m_style_hong_kong'],
  },
  esports: {
    key: 'esports',
    label: 'Văn phong: Esports · Toàn Chức Cao Thủ',
    enableIds: ['m_style_esports'],
  },
  football: {
    key: 'football',
    label: 'Văn phong: EA SPORTS FC 26 (Bóng đá Chuyên nghiệp)',
    enableIds: ['m_style_football'],
  },
  webnovel: {
    key: 'webnovel',
    label: 'Văn phong: Theo Đuổi Ước Mơ Tại Khởi Điểm (Văn Học Mạng)',
    enableIds: ['m_style_webnovel'],
  },
  hunter_jujutsu: {
    key: 'hunter_jujutsu',
    label: 'Văn phong: Thợ Săn & Chú Thuật Đô Thị',
    enableIds: ['m_style_hunter_jujutsu'],
  },
  court_intrigue: {
    key: 'court_intrigue',
    label: 'Văn phong: Quyền Mưu · Cung Đấu (Minh Lan / Lang Gia Bảng)',
    enableIds: ['m_style_court_intrigue'],
  },
  dong_kinh: {
    key: 'dong_kinh',
    label: 'Văn phong: Lịch Sử · Đông Kinh Mộng Hoa Lục (Bắc Tống 1124)',
    enableIds: ['m_style_dong_kinh'],
  },
  showbiz: {
    key: 'showbiz',
    label: 'Văn phong: Hiện đại & Giới giải trí',
    enableIds: ['m_style_modern', MODERN_DIALOGUE_STYLE_MODULE_ID],
  },
  modern: {
    key: 'modern',
    label: 'Văn phong: Hiện đại',
    enableIds: ['m_style_modern', MODERN_DIALOGUE_STYLE_MODULE_ID],
  },
  wuxia: {
    key: 'wuxia',
    label: 'Văn phong: Võ hiệp',
    enableIds: ['m_style_wuxia'],
  },
  xianxia: {
    key: 'xianxia',
    label: 'Văn phong: Tiên hiệp',
    enableIds: ['m_style_xianxia'],
  },
  ancient: {
    key: 'ancient',
    label: 'Văn phong: Cổ trang',
    enableIds: ['m_style_ancient'],
  },
  apocalypse: {
    key: 'apocalypse',
    label: 'Văn phong: Tận thế',
    enableIds: ['m_style_apocalypse'],
  },
  neutral: {
    key: 'neutral',
    label: 'Văn phong tự do',
    enableIds: [],
  },
};

export function resolveTargetWorldStyleProfile(
  ctx: AutoWorldStyleContext,
): TargetWorldStyleProfile | null {
  const genre = typeof ctx.genre === 'string' ? ctx.genre.trim().toLowerCase() : '';
  const enabledLorebooks = (ctx.lorebook || []).filter(
    (entry) => entry && entry.enabled !== false,
  );
  const loreTextBlob = enabledLorebooks
    .slice(0, 24)
    .map((e) => `${e.name || ''} ${(e.keywords || []).join(' ')}`)
    .join(' ');
  const textBlob = [
    ctx.genreLabel || '',
    ctx.worldName || '',
    ctx.setting || '',
    ctx.rules || '',
    ctx.playerRole || '',
    ctx.openingScenario || '',
    ctx.companion?.name || '',
    ctx.companion?.role || '',
    ctx.companion?.sourceQuery || '',
    ctx.companion?.worldSetting || '',
    ctx.companion?.worldRules || '',
    ctx.companion?.mc?.originRole || '',
    loreTextBlob,
  ]
    .filter(Boolean)
    .join(' ');

  const hasHongKongCue =
    /giang\s*hồ\s*hồng\s*kông|hồng\s*kông|hong\s*kong|cổ\s*hoặc\s*tử|hồng\s*hưng|đông\s*tinh|hòa\s*liên\s*thắng|vượng\s*giác|đồng\s*la\s*loan|tiêm\s*sa\s*chủy|du\s*ma\s*địa|tứ\s*cửu|hồng\s*côn|bạch\s*chỉ\s*phiến|phó\s*sơn\s*chủ|o记|\bicac\b/i.test(
      textBlob,
    );

  const hasEsportsCue =
    /\besports?\b|toàn\s*chức\s*cao\s*thủ|đại\s*chiến\s*toàn\s*chức|tuyển\s*thủ\s*chuyên\s*nghiệp|chiến\s*đội|thách\s*đấu|leo\s*rank|\bplayoff\b|\bbo5\b|\bapm\b|liên\s*minh\s*huyền\s*thoại|\blpl\b|\blck\b|\bvcs\b|chung\s*kết\s*thế\s*giới|giao\s*tranh\s*tổng/i.test(
      textBlob,
    );

  const hasHunterCue =
    /thợ\s*săn\s*(?:hầm\s*ngục|cấp\s*[edcbas]|đặc\s*cấp)|chú\s*thuật|chú\s*linh|thuật\s*thức|triển\s*khai\s*lãnh\s*địa|hầm\s*ngục\s*kép|cổng\s*hầm\s*ngục|cổng\s*nứt\s*không\s*gian|ma\s*cụ|chú\s*cụ|hiệp\s*hội\s*thợ\s*săn|cao\s*chuyên\s*chú\s*thuật|solo\s*leveling|jujutsu/i.test(
      textBlob,
    );

  const hasCourtIntrigueCue =
    /quyền\s*mưu|cung\s*đấu|hậu\s*trạch|nội\s*trạch|trạch\s*đấu|tranh\s*đấu\s*hậu\s*trạch|thứ\s*nữ|thứ\s*tử|đích\s*mẫu|phi\s*tần|hậu\s*cung|thánh\s*sủng|đông\s*cung|thái\s*tử|của\s*hồi\s*môn|minh\s*lan|lang\s*gia\s*bảng|phủ\s*quốc\s*công|phẩm\s*hàm|mưu\s*sĩ\s*triều\s*đình/i.test(
      textBlob,
    );

  const hasDongKinhCue =
    /đông\s*kinh\s*mộng\s*hoa\s*lục|phủ\s*khai\s*phong|biện\s*kinh|tuyên\s*hòa\s*thứ\s*sáu|mạnh\s*nguyên\s*lão|cầu\s*kim\s*lương|chùa\s*(?:đại\s*)?tương\s*quốc|chợ\s*đêm\s*châu\s*kiều|phố\s*mã\s*hành|hồ\s*kim\s*minh/i.test(
      textBlob,
    );

  const hasFootballCue =
    /\bea\s*(?:sports\s*)?fc\s*26\b|premier\s*league|la\s*liga|champions\s*league|ballon\s*d'?or|quả\s*bóng\s*vàng|golden\s*boy|playstyles\+|fc\s*iq|fabrizio\s*romano|here\s*we\s*go|fifa\s*days|đội\s*tuyển\s*quốc\s*gia|\bovr\b.*\b(?:pac|sho|pas|dri|def|phy)\b|sự\s*nghiệp\s*cầu\s*thủ/i.test(
      textBlob,
    );

  const hasWebnovelCue =
    /theo\s*đuổi\s*ước\s*mơ\s*tại\s*khởi\s*điểm|khởi\s*điểm\s*trung\s*văn\s*võng|tấn\s*giang\s*văn\s*học\s*thành|phiên\s*xoay\s*tiểu\s*thuyết|thất\s*miêu\s*tiểu\s*thuyết|phi\s*lư\s*tiểu\s*thuyết|túng\s*hoành\s*trung\s*văn\s*võng|biên\s*tập\s*viên\s*mật\s*ong|bạch\s*kim\s*đại\s*thần|tam\s*giang\s*các|khởi\s*động\s*lạnh\s*50\.?000/i.test(
      textBlob,
    );

  const hasWuxiaCue =
    !hasHongKongCue &&
    !hasEsportsCue &&
    !hasFootballCue &&
    !hasWebnovelCue &&
    !hasHunterCue &&
    !hasCourtIntrigueCue &&
    !hasDongKinhCue &&
    (Boolean(ctx.enableMartialSystem) ||
      ctx.cultivationKind === 'wuxia' ||
      /cửu\s*âm|kiếm\s*hiệp|võ\s*hiệp|giang\s*hồ|võ\s*lâm|nội\s*công|kinh\s*mạch|môn\s*phái|tàng\s*kinh\s*các|bát\s*đại\s*môn\s*phái/i.test(
        textBlob,
      ));

  // 1. Khi chọn trực tiếp thể loại ở Sảnh hoặc genre đã rõ ràng hoàn toàn
  if (genre === 'webnovel') return STYLE_PROFILE_BY_KEY.webnovel;
  if (genre === 'football') return STYLE_PROFILE_BY_KEY.football;
  if (genre === 'dong_kinh') return STYLE_PROFILE_BY_KEY.dong_kinh;
  if (genre === 'court_intrigue') return STYLE_PROFILE_BY_KEY.court_intrigue;
  if (genre === 'hunter_jujutsu') return STYLE_PROFILE_BY_KEY.hunter_jujutsu;
  if (genre === 'esports') return STYLE_PROFILE_BY_KEY.esports;
  if (genre === 'hong_kong') return STYLE_PROFILE_BY_KEY.hong_kong;
  if (genre === 'pokemon') return STYLE_PROFILE_BY_KEY.pokemon;
  if (genre === 'one_piece') return STYLE_PROFILE_BY_KEY.one_piece;
  if (genre === 'showbiz') return STYLE_PROFILE_BY_KEY.showbiz;
  if (genre === 'xianxia' || genre === 'xuanhuan') {
    return STYLE_PROFILE_BY_KEY.xianxia;
  }
  if (genre === 'apocalypse') return STYLE_PROFILE_BY_KEY.apocalypse;
  if (genre === 'ancient') {
    return hasWuxiaCue ? STYLE_PROFILE_BY_KEY.wuxia : STYLE_PROFILE_BY_KEY.ancient;
  }
  if (genre === 'slice_of_life' || genre === 'urban' || genre === 'different_life') {
    return STYLE_PROFILE_BY_KEY.modern;
  }
  if (genre === 'fantasy' || genre === 'scifi') {
    return STYLE_PROFILE_BY_KEY.neutral;
  }

  // 2. Nhận diện từ Lorebook tích hợp & dữ liệu MVU trong các lượt chơi
  const hasFootballLore = enabledLorebooks.some((e) =>
    String(e.id || '').startsWith('football_builtin_'),
  );
  const hasWebnovelLore = enabledLorebooks.some((e) =>
    String(e.id || '').startsWith('webnovel_builtin_'),
  );
  const hasDongKinhLore = enabledLorebooks.some((e) =>
    String(e.id || '').startsWith('dong_kinh_builtin_'),
  );
  const hasCourtIntrigueLore = enabledLorebooks.some((e) =>
    String(e.id || '').startsWith('court_intrigue_builtin_'),
  );
  const hasHunterJujutsuLore = enabledLorebooks.some((e) =>
    String(e.id || '').startsWith('hunter_jujutsu_builtin_'),
  );
  const hasShowbizLore = enabledLorebooks.some((e) =>
    String(e.id || '').startsWith('showbiz_builtin_'),
  );
  const hasApocalypseLore = enabledLorebooks.some((e) =>
    String(e.id || '').startsWith('apocalypse_builtin_'),
  );
  const hasEsportsLore = enabledLorebooks.some((e) =>
    String(e.id || '').startsWith('esports_builtin_'),
  );
  const hasHkTriadLore = enabledLorebooks.some((e) =>
    String(e.id || '').startsWith('hk_triad_builtin_'),
  );
  const hasPokemonLore = enabledLorebooks.some((e) =>
    String(e.id || '').startsWith('pokemon_builtin_'),
  );
  const hasOnePieceLore = enabledLorebooks.some((e) =>
    String(e.id || '').startsWith('op_builtin_'),
  );
  const hasTuTienLore = enabledLorebooks.some((e) =>
    String(e.id || '').startsWith('tutien_builtin_'),
  );
  const hasDouluoLore = enabledLorebooks.some((e) =>
    String(e.id || '').startsWith('douluo_builtin_'),
  );
  const hasCuuAmLore = enabledLorebooks.some((e) =>
    /cuu_?am|nine_?yin/i.test(String(e.id || '')),
  );

  const turns = Array.isArray(ctx.turns) ? ctx.turns : [];
  const hasFootballMvu = turns.some((t) => Boolean(t?.mvuState?.football));
  const hasWebnovelMvu = turns.some((t) => Boolean(t?.mvuState?.webnovel));
  const hasDongKinhMvu = turns.some((t) => Boolean(t?.mvuState?.dongKinh));
  const hasCourtMvu = turns.some((t) => Boolean(t?.mvuState?.court));
  const hasHunterMvu = turns.some((t) => Boolean(t?.mvuState?.hunter));
  const hasEsportsMvu = turns.some((t) => Boolean(t?.mvuState?.esports));
  const hasHongKongMvu = turns.some((t) => Boolean(t?.mvuState?.hongKong));
  const hasPokemonMvu = turns.some((t) => Boolean(t?.mvuState?.pokemon));
  const hasOnePieceMvu = turns.some((t) => Boolean(t?.mvuState?.journal));
  const hasXianxiaMvu = turns.some((t) => Boolean(t?.mvuState?.xianxia));
  const hasShowbizMvu = turns.some((t) => Boolean(t?.mvuState?.showbiz));
  const hasApocalypseMvu = turns.some((t) => Boolean(t?.mvuState?.apocalypse));
  const hasDouluoMvu = turns.some((t) => Boolean(t?.mvuState?.douluo));

  if (hasWebnovelLore || hasWebnovelMvu) return STYLE_PROFILE_BY_KEY.webnovel;
  if (hasFootballLore || hasFootballMvu) return STYLE_PROFILE_BY_KEY.football;

  if (
    hasShowbizLore ||
    hasShowbizMvu ||
    hasSubstantialShowbizPhoneData(ctx.showbizPhone)
  ) {
    return STYLE_PROFILE_BY_KEY.showbiz;
  }
  if (hasDongKinhLore || hasDongKinhMvu) return STYLE_PROFILE_BY_KEY.dong_kinh;
  if (hasCourtIntrigueLore || hasCourtMvu) return STYLE_PROFILE_BY_KEY.court_intrigue;
  if (hasHunterJujutsuLore || hasHunterMvu) return STYLE_PROFILE_BY_KEY.hunter_jujutsu;
  if (hasApocalypseLore || hasApocalypseMvu) return STYLE_PROFILE_BY_KEY.apocalypse;
  if (hasEsportsLore || hasEsportsMvu) return STYLE_PROFILE_BY_KEY.esports;
  if (hasHkTriadLore || hasHongKongMvu) return STYLE_PROFILE_BY_KEY.hong_kong;
  if (hasPokemonLore || hasPokemonMvu) return STYLE_PROFILE_BY_KEY.pokemon;
  if (hasOnePieceLore || hasOnePieceMvu) return STYLE_PROFILE_BY_KEY.one_piece;
  if (hasCuuAmLore) return STYLE_PROFILE_BY_KEY.wuxia;
  if (hasTuTienLore || hasXianxiaMvu || hasDouluoLore || hasDouluoMvu) {
    return STYLE_PROFILE_BY_KEY.xianxia;
  }

  if (ctx.cultivationKind === 'wuxia') return STYLE_PROFILE_BY_KEY.wuxia;
  if (ctx.cultivationKind === 'xianxia' || ctx.cultivationKind === 'xuanhuan') {
    return STYLE_PROFILE_BY_KEY.xianxia;
  }

  // 3. Từ khóa thế giới trong Companion / Save cũ / Đồng nhân chưa gắn world.genre
  const hasPokemonText =
    /\bpok[eé]mon\b|huấn luyện viên pok[eé]mon|pok[eé]dex|pok[eé]ball|pikachu|eevee|charizard|hội quán gym|pok[eé]mon contest/i.test(
      textBlob,
    );
  const hasOnePieceText =
    /one\s*piece|đại hải trình|grand\s*line|trái ác quỷ|devil\s*fruit|băng mũ rơm|tiền truy nã|haki\s*(?:vũ trang|quan sát|bá vương)|tân thế giới|tứ hoàng|thất vũ hải|hải tặc/i.test(
      textBlob,
    );
  const hasShowbizText =
    hasShowbizMvu ||
    /showbiz|giải\s*trí|idol|ca\s*sĩ|rapper|billboard|melon|thảm đỏ|album|debut|entertainment|grammy|coachella/i.test(
      textBlob,
    );

  if (hasWebnovelCue) return STYLE_PROFILE_BY_KEY.webnovel;
  if (hasFootballCue) return STYLE_PROFILE_BY_KEY.football;
  if (hasDongKinhCue) return STYLE_PROFILE_BY_KEY.dong_kinh;
  if (hasCourtIntrigueCue) return STYLE_PROFILE_BY_KEY.court_intrigue;
  if (hasHunterCue) return STYLE_PROFILE_BY_KEY.hunter_jujutsu;
  if (hasEsportsCue) return STYLE_PROFILE_BY_KEY.esports;
  if (hasHongKongCue) return STYLE_PROFILE_BY_KEY.hong_kong;
  if (hasPokemonText) return STYLE_PROFILE_BY_KEY.pokemon;
  if (hasOnePieceText) return STYLE_PROFILE_BY_KEY.one_piece;
  if (hasShowbizText || hasSubstantialShowbizPhoneData(ctx.showbizPhone)) {
    return STYLE_PROFILE_BY_KEY.showbiz;
  }

  if (genre === 'slice_of_life' || genre === 'urban') {
    return STYLE_PROFILE_BY_KEY.modern;
  }

  if (hasWuxiaCue) return STYLE_PROFILE_BY_KEY.wuxia;

  if (
    /tu\s*tiên|tiên\s*hiệp|huyền\s*huyễn|luyện\s*khí|trúc\s*cơ|kim\s*đan|nguyên\s*anh|hóa\s*thần|linh\s*căn|tông\s*môn|động\s*phủ|tu\s*chân/i.test(
      textBlob,
    )
  ) {
    return STYLE_PROFILE_BY_KEY.xianxia;
  }

  if (
    /tận\s*thế|zombie|xác\s*sống|mạt\s*thế|dị\s*năng\s*sinh\s*tồn|căn\s*cứ\s*sinh\s*tồn/i.test(
      textBlob,
    )
  ) {
    return STYLE_PROFILE_BY_KEY.apocalypse;
  }

  if (
    /cổ\s*trang|cung\s*đình|hoàng\s*cung|hoàng\s*thượng|thái\s*hậu|phi\s*tần|triều\s*đình|vương\s*gia|cổ\s*đại/i.test(
      textBlob,
    )
  ) {
    return STYLE_PROFILE_BY_KEY.ancient;
  }

  if (genre === 'fantasy' || genre === 'scifi') {
    return STYLE_PROFILE_BY_KEY.neutral;
  }

  if (
    /hiện\s*đại|đời\s*thường|đô\s*thị|học\s*đường|đại\s*học|công\s*sở|slice\s*of\s*life|urban/i.test(
      textBlob,
    )
  ) {
    return STYLE_PROFILE_BY_KEY.modern;
  }

  // Nếu chưa cấu hình thế giới / chưa có lượt chơi thì giữ nguyên preset hiện tại
  if (!genre && !textBlob.trim() && turns.length === 0) {
    return null;
  }

  return null;
}

export function extractWorldStyleContextFromArkState(
  arkState: Pick<
    Partial<ArkState>,
    | 'world'
    | 'player'
    | 'memory'
    | 'showbizPhone'
    | 'turns'
    | 'companions'
    | 'activeStoryCompanionId'
  >,
  companionOverride?: Partial<CompanionProfile> | null,
): AutoWorldStyleContext {
  const boundCompanion =
    companionOverride ??
    (arkState.activeStoryCompanionId && Array.isArray(arkState.companions)
      ? arkState.companions.find((c) => c.id === arkState.activeStoryCompanionId) ||
        null
      : null);

  return {
    genre: arkState.world?.genre,
    genreLabel: arkState.world?.genreLabel,
    worldName: arkState.world?.name,
    setting: arkState.world?.setting,
    rules: arkState.world?.rules,
    openingScenario: arkState.world?.openingScenario,
    lorebook: arkState.world?.lorebook,
    playerRole: arkState.player?.role,
    playerDesc: arkState.player?.description,
    cultivationKind: arkState.memory?.cultivation?.systemKind,
    showbizPhone: arkState.showbizPhone,
    companion: boundCompanion,
    turns: arkState.turns,
  };
}

const OFF_GENRE_ANCIENT_MODULE_CONTENT_RE =
  /(?:phủ\s*khai\s*phong|biện\s*kinh|cầu\s*kim\s*lương|năm\s*tuyên\s*hòa|đông\s*kinh\s*mộng\s*hoa\s*lục|cửu\s*âm\s*chân\s*kinh|ngọc\s*giản\s*tu\s*chân|bảng\s*xếp\s*hạng\s*cảnh\s*giới\s*tu\s*tiên)/i;

export function inferWorldGenreFromBackupPayload(
  root: Record<string, unknown> | null | undefined,
  turns?: Turn[] | null,
): WorldGenreId | undefined {
  if (!root || typeof root !== 'object') return undefined;
  const worldObj =
    root.world && typeof root.world === 'object'
      ? (root.world as Record<string, unknown>)
      : {};
  const explicitGenre =
    typeof worldObj.genre === 'string' ? worldObj.genre.trim().toLowerCase() : '';
  if (explicitGenre) {
    return explicitGenre as WorldGenreId;
  }

  const playerObj =
    root.player && typeof root.player === 'object'
      ? (root.player as Record<string, unknown>)
      : {};
  const lorebook = Array.isArray(worldObj.lorebook)
    ? (worldObj.lorebook as WorldLorebookEntry[])
    : [];
  const enabledLore = lorebook.filter((e) => e && e.enabled !== false);
  const turnList = Array.isArray(turns) ? turns : [];

  const textBlob = [
    String(worldObj.genreLabel || ''),
    String(worldObj.name || ''),
    String(worldObj.setting || ''),
    String(worldObj.rules || ''),
    String(playerObj.role || ''),
  ]
    .filter(Boolean)
    .join(' ');

  if (
    turnList.some((t) => Boolean(t?.mvuState?.webnovel)) ||
    Boolean(worldObj.webnovelProfile) ||
    enabledLore.some((e) => String(e.id || '').startsWith('webnovel_builtin_')) ||
    /theo\s*đuổi\s*ước\s*mơ\s*tại\s*khởi\s*điểm|khởi\s*điểm\s*trung\s*văn\s*võng|tấn\s*giang\s*văn\s*học\s*thành|phiên\s*xoay\s*tiểu\s*thuyết|biên\s*tập\s*viên\s*mật\s*ong/i.test(
      textBlob,
    )
  ) {
    return 'webnovel';
  }

  if (
    turnList.some((t) => Boolean(t?.mvuState?.football)) ||
    enabledLore.some((e) => String(e.id || '').startsWith('football_builtin_')) ||
    /\bea\s*(?:sports\s*)?fc\s*26\b|premier\s*league|la\s*liga|champions\s*league|fabrizio\s*romano|ballon\s*d'?or/i.test(
      textBlob,
    )
  ) {
    return 'football';
  }

  const hasShowbizSignal =
    (root.showbizPhone &&
      typeof root.showbizPhone === 'object' &&
      hasSubstantialShowbizPhoneData(normalizeShowbizPhoneState(root.showbizPhone))) ||
    turnList.some((t) => Boolean(t?.mvuState?.showbiz)) ||
    enabledLore.some((e) => String(e.id || '').startsWith('showbiz_builtin_')) ||
    /\bshowbiz\b|giải\s*trí|idol|ca\s*sĩ|rapper|billboard|coachella|grammy|hollywood|los\s*angeles/i.test(
      textBlob,
    );
  if (hasShowbizSignal) return 'showbiz';

  if (
    turnList.some((t) => Boolean(t?.mvuState?.differentLife)) ||
    enabledLore.some((e) => String(e.id || '').startsWith('builtin_difflife_'))
  ) {
    return 'different_life';
  }
  if (
    turnList.some((t) => Boolean(t?.mvuState?.court)) ||
    enabledLore.some((e) => String(e.id || '').startsWith('court_intrigue_builtin_'))
  ) {
    return 'court_intrigue';
  }
  if (
    turnList.some((t) => Boolean(t?.mvuState?.dongKinh)) ||
    enabledLore.some((e) => String(e.id || '').startsWith('dong_kinh_builtin_')) ||
    /đông\s*kinh\s*mộng\s*hoa\s*lục|biện\s*kinh|tuyên\s*hòa/i.test(textBlob)
  ) {
    return 'dong_kinh';
  }
  if (
    turnList.some((t) => Boolean(t?.mvuState?.hunter)) ||
    enabledLore.some((e) => String(e.id || '').startsWith('hunter_jujutsu_builtin_'))
  ) {
    return 'hunter_jujutsu';
  }
  if (
    turnList.some((t) => Boolean(t?.mvuState?.esports)) ||
    enabledLore.some((e) => String(e.id || '').startsWith('esports_builtin_'))
  ) {
    return 'esports';
  }
  if (
    turnList.some((t) => Boolean(t?.mvuState?.hongKong)) ||
    enabledLore.some((e) => String(e.id || '').startsWith('hk_triad_builtin_'))
  ) {
    return 'hong_kong';
  }
  if (
    turnList.some((t) => Boolean(t?.mvuState?.pokemon)) ||
    enabledLore.some((e) => String(e.id || '').startsWith('pokemon_builtin_'))
  ) {
    return 'pokemon';
  }
  if (
    turnList.some((t) => Boolean(t?.mvuState?.journal)) ||
    enabledLore.some((e) => String(e.id || '').startsWith('op_builtin_'))
  ) {
    return 'one_piece';
  }
  if (
    turnList.some((t) => Boolean(t?.mvuState?.apocalypse)) ||
    enabledLore.some((e) => String(e.id || '').startsWith('builtin_apoc_'))
  ) {
    return 'apocalypse';
  }
  if (
    turnList.some((t) => Boolean(t?.mvuState?.cyberpunk)) ||
    enabledLore.some((e) => String(e.id || '').startsWith('builtin_cyberpunk_'))
  ) {
    return 'scifi';
  }
  if (
    turnList.some((t) => Boolean(t?.mvuState?.douluo)) ||
    enabledLore.some((e) => String(e.id || '').startsWith('douluo_builtin_'))
  ) {
    return 'xuanhuan';
  }
  if (
    turnList.some((t) => Boolean(t?.mvuState?.xianxia)) ||
    enabledLore.some((e) => String(e.id || '').startsWith('tutien_builtin_')) ||
    /tu\s*tiên|tiên\s*hiệp|luyện\s*khí|kim\s*đan/i.test(textBlob)
  ) {
    return 'xianxia';
  }
  if (
    enabledLore.some((e) => /cuu_?am|nine_?yin/i.test(String(e.id || ''))) ||
    /cổ\s*trang|kiếm\s*hiệp|võ\s*hiệp|cung\s*đình|giang\s*hồ/i.test(textBlob)
  ) {
    return 'ancient';
  }
  if (/hiện\s*đại|đô\s*thị|đời\s*thường|công\s*sở/i.test(textBlob)) {
    return 'urban';
  }
  return undefined;
}

export function applyAutoGenreProseStyleToPreset(
  tawaPreset: TawaPreset | undefined | null,
  ctx: AutoWorldStyleContext,
  options?: { disableOffGenreCustomModules?: boolean },
): {
  preset: TawaPreset;
  changed: boolean;
  profile: TargetWorldStyleProfile | null;
} {
  const basePreset = normalizeTawaPreset(tawaPreset);
  const profile = resolveTargetWorldStyleProfile(ctx);
  if (!profile) {
    return { preset: basePreset, changed: false, profile: null };
  }

  const worldStyleSet = new Set(WORLD_STYLE_MODULE_IDS);
  const enableSet = new Set(profile.enableIds);
  const isModernTarget =
    profile.key === 'showbiz' ||
    profile.key === 'football' ||
    profile.key === 'webnovel' ||
    profile.key === 'modern' ||
    profile.key === 'esports' ||
    profile.key === 'hunter_jujutsu' ||
    profile.key === 'hong_kong' ||
    profile.key === 'apocalypse' ||
    profile.key === 'pokemon';
  let changed = false;

  const nextModules = basePreset.modules.map((mod) => {
    if (mod.id === CULTIVATION_HIERARCHY_RANKING_MODULE_ID && profile.key !== 'xianxia') {
      if (mod.enabled !== false) {
        changed = true;
        return { ...mod, enabled: false };
      }
      return mod;
    }
    if (mod.id === WUXIA_NINE_YIN_GM_MODULE_ID && profile.key !== 'wuxia') {
      if (mod.enabled !== false) {
        changed = true;
        return { ...mod, enabled: false };
      }
      return mod;
    }
    if (
      options?.disableOffGenreCustomModules &&
      isModernTarget &&
      mod.enabled !== false &&
      OFF_GENRE_ANCIENT_MODULE_CONTENT_RE.test(`${mod.name || ''} ${mod.content || ''}`)
    ) {
      changed = true;
      return { ...mod, enabled: false };
    }
    if (!worldStyleSet.has(mod.id)) {
      return mod;
    }
    const shouldEnable = enableSet.has(mod.id);
    if (Boolean(mod.enabled) !== shouldEnable) {
      changed = true;
      return { ...mod, enabled: shouldEnable };
    }
    return mod;
  });

  if (!changed) {
    return { preset: basePreset, changed: false, profile };
  }

  return {
    preset: {
      ...basePreset,
      modules: nextModules,
    },
    changed: true,
    profile,
  };
}

export function createDefaultCompanion(): CompanionProfile {
  return {
    id: 'comp_default_1',
    name: 'Đồng nhân mặc định',
    role: 'Đồng nhân / AU',
    sourceQuery: '',
    sourceContent: '',
    mc: {
      sourceMode: 'custom',
      name: '',
      pronoun: '',
      roleType: 'transmigrator',
      canonMcName: '',
      originRole: '',
      canonMcRelation: '',
      gender: 'Nam',
      age: '24',
      personality: 'Điềm tĩnh, quan sát tinh tế, thẳng thắn.',
      appearance: 'Dáng người gọn gàng, ánh mắt trầm ổn, phong thái tự nhiên.',
    },
    worldSetting: 'Thế giới hiện đại với nhiều tầng bí mật đan xen.',
    worldRules:
      'Mọi hành động và năng lực đều có nguyên nhân, hậu quả và cái giá tương xứng với bối cảnh.',
    animeTone: '',
    journeyMilestones: [],
    creativePresetIds: [],
    creativeDirection: '',
    divergencePoints: [],
    npcs: [],
    canonCandidates: [],
    note: 'Giữ mạch tương tác tự nhiên, bám sát bối cảnh và tâm lý nhân vật.',
  };
}

export function normalizeCompanionProfile(
  raw: Partial<CompanionProfile> | null | undefined,
): CompanionProfile {
  const def = createDefaultCompanion();
  const c = raw && typeof raw === 'object' ? raw : {};
  return {
    ...def,
    ...c,
    id: typeof c.id === 'string' && c.id.trim() ? c.id.trim() : def.id,
    mc: {
      ...def.mc,
      ...(c.mc && typeof c.mc === 'object' ? c.mc : {}),
    },
    animeTone: typeof c.animeTone === 'string' ? c.animeTone : '',
    journeyMilestones: Array.isArray(c.journeyMilestones)
      ? c.journeyMilestones
          .map((item) => String(item || '').trim())
          .filter(Boolean)
      : [],
    creativePresetIds: Array.isArray(c.creativePresetIds)
      ? c.creativePresetIds.filter(
          (id): id is NonNullable<CompanionProfile['creativePresetIds']>[number] =>
            typeof id === 'string' && id.trim().length > 0,
        )
      : [],
    creativeDirection:
      typeof c.creativeDirection === 'string' ? c.creativeDirection : '',
    divergencePoints: Array.isArray(c.divergencePoints)
      ? c.divergencePoints
          .map((item) => String(item || '').trim())
          .filter(Boolean)
      : [],
    npcs: Array.isArray(c.npcs) ? cleanJunkCompanionNpcs(c.npcs) : [],
    canonCandidates: Array.isArray(c.canonCandidates) ? c.canonCandidates : [],
  };
}

export function createInitialState(): ArkState {
  return {
    activeView: 'lobby',
    currentPage: 0,
    streamEnabled: true,
    longProseEnabled: readStoredLongProseEnabled(),
    showRawTags: false,
    showPostMeta: false,
    hideBottomNav: false,
    lobbyBgDataUrl: '',
    storyImage: {
      ...DEFAULT_STORY_IMAGE_CONFIG,
      sampleImages: {},
    },
    memory: createDefaultMemoryConfig(),
    portraitBank: createDefaultPortraitBank(),
    showbizPhone: createDefaultShowbizPhoneState(),
    player: { name: '', pronoun: '' },
    world: { name: 'Thế giới hiện đại' },
    config: {
      proxyUrl: '',
      proxyKey: '',
      model: '',
      taskModels: {},
      showbizPhoneConfig: {},
      apiProtocol: 'openai',
      useServerProxy: true,
      contextSize: resolveEffectiveContextSize(null),
      responseLength: resolveEffectiveResponseLength(null),
      maxTokens: resolveEffectiveResponseLength(null),
      imageProvider: 'seedream',
      seedreamUrl: '',
      seedreamApiKey: '',
      seedreamModel: 'seedream-5.0-pro',
      seedreamSize: '1024x1024',
      seedreamPrompt: '',
      comfyuiUrl: '',
      comfyuiWorkflowJson: '',
      comfyuiNegativePrompt: '',
      comfyuiNodeMapping: {},
      comfyuiWorkflows: [],
      activeComfyuiWorkflowId: '',
      customImageUrl: '',
      customImageApiKey: '',
      customImageAuthHeader: 'Authorization',
      customImageModel: '',
      customImageFormatMode: 'openai',
      customImageJsonTemplate: DEFAULT_CUSTOM_IMAGE_JSON_TEMPLATE,
      customImageNegativePrompt: '',
      customImageUseServerProxy: true,
      latentUrl: DEFAULT_LATENT_ENDPOINT,
      latentApiKey: '',
      latentModel: DEFAULT_LATENT_MODEL,
      latentSize: DEFAULT_LATENT_SIZE,
      latentPositivePrefix: DEFAULT_LATENT_POSITIVE_PREFIX,
      latentNegativePrompt: DEFAULT_LATENT_NEGATIVE_PROMPT,
      latentSteps: DEFAULT_LATENT_STEPS,
      latentScale: DEFAULT_LATENT_SCALE,
      latentSampler: DEFAULT_LATENT_SAMPLER,
      latentNoiseSchedule: DEFAULT_LATENT_NOISE_SCHEDULE,
      latentUcPreset: 0,
      latentQualityToggle: true,
      latentUseServerProxy: false,
      hapticFeedbackEnabled: true,
      autoStoryBeatsEnabled: true,
      showbizPhoneUiEnabled: false,
      chatImageMaxInputMb: DEFAULT_CHAT_IMAGE_MAX_INPUT_MB,
      chatImageMaxDimension: DEFAULT_CHAT_IMAGE_MAX_DIMENSION,
      chatImageQuality: DEFAULT_CHAT_IMAGE_QUALITY,
      chatImageAutoClearAfterReply: true,
      safetySettings: DEFAULT_SAFETY.map((s) => ({ ...s })),
    },
    tawaPreset: {
      modules: createDefaultModules(),
      prefillEnabled:
        typeof EMBEDDED_PRESET_SETTINGS.prefillEnabled === 'boolean'
          ? EMBEDDED_PRESET_SETTINGS.prefillEnabled
          : false,
      prefill:
        typeof EMBEDDED_PRESET_SETTINGS.prefill === 'string' &&
        EMBEDDED_PRESET_SETTINGS.prefill.trim()
          ? EMBEDDED_PRESET_SETTINGS.prefill
          : DEFAULT_PREFILL,
      exclusiveStyleMode:
        typeof EMBEDDED_PRESET_SETTINGS.exclusiveStyleMode === 'boolean'
          ? EMBEDDED_PRESET_SETTINGS.exclusiveStyleMode
          : true,
      deletedEmbeddedIds: [],
      sillyTavernPresets: [],
      activeSillyTavernPresetId: null,
    },
    context: {
      historyTurns: 16,
      targetLength: '1800 - 3000 từ',
      entitiesNote:
        'Bối cảnh hiện đại, nhịp kể chậm rãi, chi tiết; tên và xưng hô do AI tự quyết định hoặc theo ngữ cảnh người dùng.',
    },
    turns: [],
    slots: [],
    companions: [createDefaultCompanion()],
    companionStories: {},
    companionMemories: {},
    companionPortraits: {},
    companionContexts: {},
    companionPhones: {},
    activeCompanionId: 'comp_default_1',
    activeStoryCompanionId: null,
    activeSlotId: null,
    cardVars: {},
    animeJourneyHistory: [],
    checkpoint: null,
  };
}

export type AutoSaveBackend = 'idb+ls' | 'idb' | 'ls' | 'none';

export interface AutoSaveStatus {
  lastSavedAt: number | null;
  lastReason: string;
  backend: AutoSaveBackend;
  turnCount: number;
  worldName: string;
  tiered?: boolean;
}

export interface StorageHealthInfo {
  isInIframe: boolean;
  localStorageOk: boolean;
  indexedDbOk: boolean;
  isPersistent: boolean;
  quotaWarning: boolean;
  storageClearedHint: boolean;
  hasRestrictionWarning: boolean;
  warningTitle: string;
  warningMessage: string;
  usageBytes?: number;
  quotaBytes?: number;
  usagePercent?: number;
  tieredActive?: boolean;
}

export interface BackupTrackingMeta {
  lastBackupAt: number | null;
  lastBackupTurnCount: number;
}

export interface PersistResult {
  savedAt: number;
  localStorageOk: boolean;
  quotaFallback: boolean;
  tieredCache?: boolean;
  lsBytes?: number;
  error?: string;
}

export interface LoadedPersistedStateMeta {
  state: ArkState;
  savedAt: number | null;
  reason: string;
  hadRawData: boolean;
  restoredChatView: boolean;
  isTieredLocalCache?: boolean;
}

export interface LoadedAutoSaveRecord {
  state: ArkState;
  savedAt: number;
  reason: string;
  turnCount: number;
  slotCount: number;
  worldName: string;
  restoredChatView: boolean;
  isTiered?: boolean;
}

const AUTOSAVE_DB_NAME = 'ark_lite_autosave_vault_v1';
const AUTOSAVE_DB_VERSION = 2;
const AUTOSAVE_STORE_NAME = 'snapshots';
const AUTOSAVE_TIERS_STORE = 'archive_tiers';
const AUTOSAVE_CURRENT_KEY = 'current_session';
const AUTOSAVE_BACKUP_META_KEY = 'backup_meta';
const BACKUP_META_STORAGE_KEY = 'ARK_LITE_BACKUP_META_V1';

const TIER_KEY_COLD_TURNS = 'tier:cold_turns';
const TIER_KEY_SLOTS = 'tier:slots';
const TIER_KEY_COMPANION_ARCHIVES = 'tier:companion_archives';
const TIER_KEY_HEAVY_ASSETS = 'tier:heavy_assets';

const HOT_TURNS_IDB_LIMIT = 16;
const HOT_TURNS_LS_LIMIT = 10;
const INLINE_DATA_OFFLOAD_THRESHOLD = 48_000;
const FULL_LS_MAX_CHARS = 850_000;

interface TierDirtyTracker {
  coldTurns: Turn[] | null;
  slots: ArkState['slots'] | null;
  companionStories: ArkState['companionStories'] | null;
  companionMemories: ArkState['companionMemories'] | null;
  companionPortraits: ArkState['companionPortraits'] | null;
  companionContexts: ArkState['companionContexts'] | null;
  companionPhones: ArkState['companionPhones'] | null;
  animeJourneyHistory: ArkState['animeJourneyHistory'] | null;
  lobbyBgDataUrl: string | null;
  checkpoint: ArkState['checkpoint'] | undefined;
  portraitBank: ArkState['portraitBank'] | null;
  sampleImages: Record<string, string> | null;
}

let lastWrittenTierRefs: TierDirtyTracker | null = null;

function resetTierDirtyTracker(): void {
  lastWrittenTierRefs = null;
}

function isQuotaErrorLike(err: unknown): boolean {
  if (!err) return false;
  const name =
    typeof err === 'object' && 'name' in err
      ? String((err as { name?: unknown }).name || '')
      : '';
  const msg =
    typeof err === 'object' && 'message' in err
      ? String((err as { message?: unknown }).message || '')
      : String(err);
  return /QuotaExceeded|NS_ERROR_DOM_QUOTA_REACHED|quota|storage.*full|disk.*full/i.test(
    `${name} ${msg}`,
  );
}

let cachedAutoSaveDbPromise: Promise<IDBDatabase | null> | null = null;

function invalidateAutoSaveDbCache(): void {
  cachedAutoSaveDbPromise = null;
  resetTierDirtyTracker();
}

function isClosedIdbError(err: unknown): boolean {
  if (!err) return false;
  const name =
    typeof err === 'object' && 'name' in err
      ? String((err as { name?: unknown }).name || '')
      : '';
  const msg =
    typeof err === 'object' && 'message' in err
      ? String((err as { message?: unknown }).message || '')
      : String(err);
  return /InvalidStateError|closing|closed|NotFoundError|TransactionInactiveError/i.test(
    `${name} ${msg}`,
  );
}

function openAutoSaveDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  if (cachedAutoSaveDbPromise) return cachedAutoSaveDbPromise;

  cachedAutoSaveDbPromise = new Promise<IDBDatabase | null>((resolve) => {
    try {
      const req = indexedDB.open(AUTOSAVE_DB_NAME, AUTOSAVE_DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(AUTOSAVE_STORE_NAME)) {
          db.createObjectStore(AUTOSAVE_STORE_NAME);
        }
        if (!db.objectStoreNames.contains(AUTOSAVE_TIERS_STORE)) {
          db.createObjectStore(AUTOSAVE_TIERS_STORE);
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        db.onversionchange = () => {
          try {
            db.close();
          } catch {
            // ignore close error
          }
          invalidateAutoSaveDbCache();
        };
        db.onclose = () => {
          invalidateAutoSaveDbCache();
        };
        resolve(db);
      };
      req.onerror = (ev) => {
        try {
          ev?.preventDefault?.();
        } catch {
          // ignore
        }
        cachedAutoSaveDbPromise = null;
        resolve(null);
      };
      req.onblocked = (ev) => {
        try {
          ev?.preventDefault?.();
        } catch {
          // ignore
        }
        cachedAutoSaveDbPromise = null;
        resolve(null);
      };
    } catch {
      cachedAutoSaveDbPromise = null;
      resolve(null);
    }
  });

  return cachedAutoSaveDbPromise;
}

export function hydrateArkStateFromPayload(
  parsed: Record<string, unknown>,
  options?: { lazySlots?: boolean },
): { state: ArkState; savedAt: number | null; reason: string; restoredChatView: boolean } {
  const lazySlots = options?.lazySlots !== false;
  const base = createInitialState();
  let savedAt: number | null = null;
  let reason = '';
  let restoredChatView = false;

  try {
    if (
      typeof parsed.autoSavedAt === 'number' &&
      Number.isFinite(parsed.autoSavedAt) &&
      parsed.autoSavedAt > 0
    ) {
      savedAt = parsed.autoSavedAt;
    }
    if (typeof parsed.autoSaveReason === 'string') {
      reason = parsed.autoSaveReason;
    }

    const hasPersistedStoryContent =
      (Array.isArray(parsed.turns) && parsed.turns.length > 0) ||
      (Array.isArray(parsed.slots) && parsed.slots.length > 0) ||
      Boolean(
        parsed.portraitBank &&
          typeof parsed.portraitBank === 'object' &&
          Array.isArray((parsed.portraitBank as { portraits?: unknown }).portraits) &&
          ((parsed.portraitBank as { portraits?: unknown[] }).portraits?.length || 0) > 0,
      );

    if (parsed.player && typeof parsed.player === 'object') {
      const parsedPlayer = parsed.player as Record<string, unknown>;
      base.player = { ...base.player, ...parsedPlayer };
      if (parsedPlayer.handle !== undefined) {
        const cleanHandle = normalizeCharacterHandle(parsedPlayer.handle);
        if (cleanHandle) base.player.handle = cleanHandle;
        else delete base.player.handle;
      }
      if (parsedPlayer.assets && typeof parsedPlayer.assets === 'object') {
        base.player.assets = normalizePersonalAssets(parsedPlayer.assets);
      }
      if (!hasPersistedStoryContent) {
        if (base.player.name === 'Trần Thiện') base.player.name = '';
        if (base.player.pronoun === 'anh Thiện') base.player.pronoun = '';
      }
    }
    if (parsed.world && typeof parsed.world === 'object') {
      base.world = { ...base.world, ...(parsed.world as Record<string, unknown>) };
    }
    const inferredHydratedGenre =
      base.world.genre ||
      inferWorldGenreFromBackupPayload(
        parsed,
        Array.isArray(parsed.turns) ? (parsed.turns as Turn[]) : [],
      );
    if (inferredHydratedGenre && !base.world.genre) {
      base.world.genre = inferredHydratedGenre;
    }
    if (Array.isArray(base.world.lorebook)) {
      base.world.lorebook = filterWorldLorebookForGenre(
        base.world.lorebook,
        inferredHydratedGenre,
      );
    }
    if (parsed.config && typeof parsed.config === 'object') {
      const parsedConfig = parsed.config as Record<string, unknown>;
      const sanitizeNodeMapping = (rawMap: unknown): ComfyUiNodeMapping => {
        if (!rawMap || typeof rawMap !== 'object') return {};
        const rec = rawMap as Record<string, unknown>;
        return {
          ...(typeof rec.positiveNodeId === 'string' && rec.positiveNodeId.trim()
            ? { positiveNodeId: rec.positiveNodeId.trim() }
            : {}),
          ...(typeof rec.negativeNodeId === 'string' && rec.negativeNodeId.trim()
            ? { negativeNodeId: rec.negativeNodeId.trim() }
            : {}),
          ...(typeof rec.seedNodeId === 'string' && rec.seedNodeId.trim()
            ? { seedNodeId: rec.seedNodeId.trim() }
            : {}),
          ...(typeof rec.sizeNodeId === 'string' && rec.sizeNodeId.trim()
            ? { sizeNodeId: rec.sizeNodeId.trim() }
            : {}),
          ...(typeof rec.outputNodeId === 'string' && rec.outputNodeId.trim()
            ? { outputNodeId: rec.outputNodeId.trim() }
            : {}),
        };
      };

      const rawWorkflows: ComfyUiWorkflowPreset[] = Array.isArray(
        parsedConfig.comfyuiWorkflows,
      )
        ? parsedConfig.comfyuiWorkflows
            .filter((item: unknown) => item && typeof item === 'object')
            .map((item: unknown, idx: number) => {
              const rec = item as Record<string, unknown>;
              return {
                id:
                  typeof rec.id === 'string' && rec.id.trim()
                    ? rec.id.trim()
                    : `comfy_wf_${Date.now()}_${idx}`,
                name:
                  typeof rec.name === 'string' && rec.name.trim()
                    ? rec.name.trim()
                    : `Workflow #${idx + 1}`,
                workflowJson:
                  typeof rec.workflowJson === 'string' ? rec.workflowJson : '',
                ...(typeof rec.negativePrompt === 'string'
                  ? { negativePrompt: rec.negativePrompt }
                  : {}),
                nodeMapping: sanitizeNodeMapping(rec.nodeMapping),
                ...(typeof rec.notes === 'string' && rec.notes.trim()
                  ? { notes: rec.notes.trim() }
                  : {}),
                updatedAt:
                  typeof rec.updatedAt === 'number' &&
                  Number.isFinite(rec.updatedAt)
                    ? rec.updatedAt
                    : Date.now(),
              };
            })
        : [];

      const legacyWorkflowJson =
        typeof parsedConfig.comfyuiWorkflowJson === 'string'
          ? parsedConfig.comfyuiWorkflowJson
          : '';
      const legacyNegativePrompt =
        typeof parsedConfig.comfyuiNegativePrompt === 'string'
          ? parsedConfig.comfyuiNegativePrompt
          : '';
      const legacyNodeMapping = sanitizeNodeMapping(
        parsedConfig.comfyuiNodeMapping,
      );

      let normalizedWorkflows = rawWorkflows;
      let activeWorkflowId =
        typeof parsedConfig.activeComfyuiWorkflowId === 'string'
          ? parsedConfig.activeComfyuiWorkflowId.trim()
          : '';

      if (normalizedWorkflows.length === 0 && legacyWorkflowJson.trim()) {
        const migratedId = 'comfy_wf_default';
        normalizedWorkflows = [
          {
            id: migratedId,
            name: 'Workflow mặc định',
            workflowJson: legacyWorkflowJson,
            negativePrompt: legacyNegativePrompt,
            nodeMapping: legacyNodeMapping,
            updatedAt: Date.now(),
          },
        ];
        activeWorkflowId = migratedId;
      }

      if (
        activeWorkflowId &&
        !normalizedWorkflows.some((wf) => wf.id === activeWorkflowId)
      ) {
        activeWorkflowId = '';
      }

      const activeWf = activeWorkflowId
        ? normalizedWorkflows.find((wf) => wf.id === activeWorkflowId)
        : undefined;

      const sanitizeTaskModels = (rawSlots: unknown): AiTaskModelSlots => {
        if (!rawSlots || typeof rawSlots !== 'object') return {};
        const rec = rawSlots as Record<string, unknown>;
        const cleanSlot = (v: unknown) =>
          typeof v === 'string' && v.trim() ? v.trim().slice(0, 140) : undefined;
        let suggestionsSlot = cleanSlot(rec.suggestions);
        if (
          suggestionsSlot &&
          /^pg-gemini-3\.8-flash$/i.test(suggestionsSlot)
        ) {
          try {
            const migKey = 'ark_migrated_clear_legacy_sug_38_v1';
            if (!window.localStorage.getItem(migKey)) {
              window.localStorage.setItem(migKey, '1');
              suggestionsSlot = undefined;
            }
          } catch {
            suggestionsSlot = undefined;
          }
        }
        return {
          ...(suggestionsSlot ? { suggestions: suggestionsSlot } : {}),
          ...(cleanSlot(rec.referenceCheck)
            ? { referenceCheck: cleanSlot(rec.referenceCheck) }
            : {}),
          ...(cleanSlot(rec.fanfic) ? { fanfic: cleanSlot(rec.fanfic) } : {}),
          ...(cleanSlot(rec.utility) ? { utility: cleanSlot(rec.utility) } : {}),
          ...(cleanSlot(rec.showbizPhone)
            ? { showbizPhone: cleanSlot(rec.showbizPhone) }
            : {}),
        };
      };

      base.config = {
        ...base.config,
        ...(parsedConfig as Partial<ArkState['config']>),
        imageProvider:
          parsedConfig.imageProvider === 'comfyui'
            ? 'comfyui'
            : parsedConfig.imageProvider === 'custom'
              ? 'custom'
              : parsedConfig.imageProvider === 'latent'
                ? 'latent'
                : 'seedream',
        useServerProxy:
          typeof parsedConfig.useServerProxy === 'boolean'
            ? parsedConfig.useServerProxy
            : true,
        contextSize: resolveEffectiveContextSize(parsedConfig),
        responseLength: resolveEffectiveResponseLength(parsedConfig),
        maxTokens: resolveEffectiveResponseLength(parsedConfig),
        customImageUrl:
          typeof parsedConfig.customImageUrl === 'string'
            ? parsedConfig.customImageUrl.trim()
            : '',
        customImageApiKey:
          typeof parsedConfig.customImageApiKey === 'string'
            ? parsedConfig.customImageApiKey.trim()
            : '',
        customImageAuthHeader:
          typeof parsedConfig.customImageAuthHeader === 'string' &&
          parsedConfig.customImageAuthHeader.trim()
            ? parsedConfig.customImageAuthHeader.trim()
            : 'Authorization',
        customImageModel:
          typeof parsedConfig.customImageModel === 'string'
            ? parsedConfig.customImageModel.trim()
            : '',
        customImageFormatMode:
          parsedConfig.customImageFormatMode === 'custom_json'
            ? 'custom_json'
            : 'openai',
        customImageJsonTemplate:
          typeof parsedConfig.customImageJsonTemplate === 'string' &&
          parsedConfig.customImageJsonTemplate.trim()
            ? parsedConfig.customImageJsonTemplate
            : DEFAULT_CUSTOM_IMAGE_JSON_TEMPLATE,
        customImageNegativePrompt:
          typeof parsedConfig.customImageNegativePrompt === 'string'
            ? parsedConfig.customImageNegativePrompt
            : '',
        customImageUseServerProxy:
          typeof parsedConfig.customImageUseServerProxy === 'boolean'
            ? parsedConfig.customImageUseServerProxy
            : true,
        latentUrl: (() => {
          const raw =
            typeof parsedConfig.latentUrl === 'string'
              ? parsedConfig.latentUrl.trim().replace(/\/+$/, '')
              : '';
          if (
            !raw ||
            /^https?:\/\/(?:www\.)?latent\.moe(?:\/ai\/generate-image)?$/i.test(
              raw,
            )
          ) {
            return DEFAULT_LATENT_ENDPOINT;
          }
          return raw;
        })(),
        latentApiKey:
          typeof parsedConfig.latentApiKey === 'string'
            ? parsedConfig.latentApiKey.trim()
            : '',
        latentModel:
          typeof parsedConfig.latentModel === 'string' &&
          parsedConfig.latentModel.trim()
            ? parsedConfig.latentModel.trim()
            : DEFAULT_LATENT_MODEL,
        latentSize:
          typeof parsedConfig.latentSize === 'string' &&
          parsedConfig.latentSize.trim()
            ? parsedConfig.latentSize.trim()
            : DEFAULT_LATENT_SIZE,
        latentPositivePrefix:
          typeof parsedConfig.latentPositivePrefix === 'string'
            ? parsedConfig.latentPositivePrefix
            : DEFAULT_LATENT_POSITIVE_PREFIX,
        latentNegativePrompt:
          typeof parsedConfig.latentNegativePrompt === 'string'
            ? parsedConfig.latentNegativePrompt
            : DEFAULT_LATENT_NEGATIVE_PROMPT,
        latentSteps:
          typeof parsedConfig.latentSteps === 'number' &&
          Number.isFinite(parsedConfig.latentSteps)
            ? Math.max(1, Math.min(50, Math.round(parsedConfig.latentSteps)))
            : DEFAULT_LATENT_STEPS,
        latentScale:
          typeof parsedConfig.latentScale === 'number' &&
          Number.isFinite(parsedConfig.latentScale)
            ? Math.max(1, Math.min(20, parsedConfig.latentScale))
            : DEFAULT_LATENT_SCALE,
        latentSampler:
          typeof parsedConfig.latentSampler === 'string' &&
          parsedConfig.latentSampler.trim()
            ? parsedConfig.latentSampler.trim()
            : DEFAULT_LATENT_SAMPLER,
        latentNoiseSchedule:
          typeof parsedConfig.latentNoiseSchedule === 'string' &&
          parsedConfig.latentNoiseSchedule.trim()
            ? parsedConfig.latentNoiseSchedule.trim()
            : DEFAULT_LATENT_NOISE_SCHEDULE,
        latentUcPreset:
          typeof parsedConfig.latentUcPreset === 'number' &&
          Number.isFinite(parsedConfig.latentUcPreset)
            ? Math.max(0, Math.min(4, Math.round(parsedConfig.latentUcPreset)))
            : 0,
        latentQualityToggle:
          typeof parsedConfig.latentQualityToggle === 'boolean'
            ? parsedConfig.latentQualityToggle
            : true,
        latentUseServerProxy:
          typeof parsedConfig.latentUseServerProxy === 'boolean'
            ? parsedConfig.latentUseServerProxy
            : false,
        hapticFeedbackEnabled:
          typeof parsedConfig.hapticFeedbackEnabled === 'boolean'
            ? parsedConfig.hapticFeedbackEnabled
            : true,
        autoStoryBeatsEnabled:
          typeof parsedConfig.autoStoryBeatsEnabled === 'boolean'
            ? parsedConfig.autoStoryBeatsEnabled
            : true,
        showbizPhoneUiEnabled:
          typeof parsedConfig.showbizPhoneUiEnabled === 'boolean'
            ? parsedConfig.showbizPhoneUiEnabled
            : (() => {
                try {
                  return (
                    typeof window !== 'undefined' &&
                    window.localStorage.getItem(
                      'ark_showbiz_phone_ui_enabled',
                    ) === 'true'
                  );
                } catch {
                  return false;
                }
              })(),
        chatImageMaxInputMb: clampChatImageMaxInputMb(
          parsedConfig.chatImageMaxInputMb,
        ),
        chatImageMaxDimension: clampChatImageMaxDimension(
          parsedConfig.chatImageMaxDimension,
        ),
        chatImageQuality: clampChatImageQuality(parsedConfig.chatImageQuality),
        chatImageAutoClearAfterReply:
          typeof parsedConfig.chatImageAutoClearAfterReply === 'boolean'
            ? parsedConfig.chatImageAutoClearAfterReply
            : true,
        taskModels: sanitizeTaskModels(parsedConfig.taskModels),
        showbizPhoneConfig: sanitizeShowbizPhoneApiConfig(
          parsedConfig.showbizPhoneConfig,
        ),
        comfyuiWorkflowJson:
          legacyWorkflowJson || activeWf?.workflowJson || '',
        comfyuiNegativePrompt:
          legacyNegativePrompt || activeWf?.negativePrompt || '',
        comfyuiNodeMapping:
          Object.keys(legacyNodeMapping).length > 0
            ? legacyNodeMapping
            : activeWf?.nodeMapping || {},
        comfyuiWorkflows: normalizedWorkflows,
        activeComfyuiWorkflowId: activeWorkflowId,
        safetySettings:
          Array.isArray(parsedConfig.safetySettings) &&
          parsedConfig.safetySettings.length === 4
            ? (parsedConfig.safetySettings as SafetySetting[])
            : DEFAULT_SAFETY.map((s) => ({ ...s })),
      };
    }
    if (
      parsed.tawaPreset &&
      typeof parsed.tawaPreset === 'object' &&
      Array.isArray((parsed.tawaPreset as { modules?: unknown }).modules)
    ) {
      base.tawaPreset = normalizeTawaPreset(
        parsed.tawaPreset as Partial<TawaPreset>,
        base.tawaPreset,
      );
    }
    if (parsed.context && typeof parsed.context === 'object') {
      base.context = { ...base.context, ...(parsed.context as Partial<ContextConfig>) };
      if (
        !hasPersistedStoryContent &&
        typeof base.context.entitiesNote === 'string' &&
        /Trần Thiện|anh Thiện/i.test(base.context.entitiesNote)
      ) {
        base.context.entitiesNote =
          'Bối cảnh hiện đại, nhịp kể chậm rãi, chi tiết; tên và xưng hô do AI tự quyết định hoặc theo ngữ cảnh người dùng.';
      }
    }
    if (Array.isArray(parsed.turns)) {
      base.turns = ensureUniqueTurnIds(parsed.turns as Turn[]);
      const rawPageCandidate =
        !parsed.storageTiered &&
        typeof parsed.fullCurrentPage === 'number' &&
        Number.isFinite(parsed.fullCurrentPage)
          ? parsed.fullCurrentPage
          : parsed.currentPage;
      base.currentPage =
        typeof rawPageCandidate === 'number' && Number.isFinite(rawPageCandidate)
          ? clampPageIndex(rawPageCandidate, base.turns.length)
          : Math.max(0, base.turns.length - 1);
    }
    if (Array.isArray(parsed.slots)) {
      base.slots = lazySlots
        ? (parsed.slots.filter(
            (slot) => slot && typeof slot === 'object',
          ) as ArkState['slots'])
        : (parsed.slots.map((slot: Record<string, unknown>) => {
            if (!slot || typeof slot !== 'object') return slot;
            const slotWorld =
              slot.world && typeof slot.world === 'object'
                ? (slot.world as Partial<WorldInfo>)
                : undefined;
            const slotGenre =
              slotWorld?.genre ||
              inferWorldGenreFromBackupPayload(
                slot,
                Array.isArray(slot.turns) ? (slot.turns as Turn[]) : [],
              );
            const sanitizedSlotWorld = slotWorld
              ? {
                  ...slotWorld,
                  ...(slotGenre && !slotWorld.genre ? { genre: slotGenre } : {}),
                  ...(Array.isArray(slotWorld.lorebook)
                    ? {
                        lorebook: filterWorldLorebookForGenre(
                          slotWorld.lorebook,
                          slotGenre,
                        ),
                      }
                    : {}),
                }
              : undefined;
            const normalizedSlotPreset =
              slot.tawaPreset && typeof slot.tawaPreset === 'object'
                ? applyAutoGenreProseStyleToPreset(
                    normalizeTawaPreset(slot.tawaPreset),
                    {
                      genre: slotGenre,
                      genreLabel: slotWorld?.genreLabel,
                      worldName: slotWorld?.name,
                      setting: slotWorld?.setting,
                      rules: slotWorld?.rules,
                      openingScenario: slotWorld?.openingScenario,
                      lorebook: sanitizedSlotWorld?.lorebook,
                      turns: Array.isArray(slot.turns) ? (slot.turns as Turn[]) : [],
                    },
                    { disableOffGenreCustomModules: true },
                  ).preset
                : undefined;
            return {
              ...slot,
              ...(sanitizedSlotWorld ? { world: sanitizedSlotWorld } : {}),
              ...(normalizedSlotPreset ? { tawaPreset: normalizedSlotPreset } : {}),
              ...(slot.memory ? { memory: normalizeMemoryConfig(slot.memory) } : {}),
              ...(slot.portraitBank
                ? { portraitBank: normalizePortraitBank(slot.portraitBank) }
                : {}),
              ...(slot.showbizPhone
                ? { showbizPhone: normalizeShowbizPhoneState(slot.showbizPhone) }
                : {}),
              ...(slot.companionSnapshot && typeof slot.companionSnapshot === 'object'
                ? {
                    companionSnapshot: normalizeCompanionProfile(
                      slot.companionSnapshot as CompanionProfile,
                    ),
                  }
                : {}),
              ...(typeof slot.activeStoryCompanionId === 'string' ||
              slot.activeStoryCompanionId === null
                ? { activeStoryCompanionId: slot.activeStoryCompanionId }
                : {}),
            };
          }) as ArkState['slots']);
    }
    if (parsed.checkpoint && typeof parsed.checkpoint === 'object') {
      const cp = parsed.checkpoint as Record<string, unknown>;
      base.checkpoint = lazySlots
        ? (cp as unknown as NonNullable<ArkState['checkpoint']>)
        : {
            ...(cp as unknown as NonNullable<ArkState['checkpoint']>),
            ...(cp.tawaPreset && typeof cp.tawaPreset === 'object'
              ? { tawaPreset: normalizeTawaPreset(cp.tawaPreset, base.tawaPreset) }
              : {}),
            ...(cp.memory
              ? { memory: normalizeMemoryConfig(cp.memory) }
              : {}),
            ...(cp.portraitBank
              ? { portraitBank: normalizePortraitBank(cp.portraitBank) }
              : {}),
            ...(cp.showbizPhone
              ? { showbizPhone: normalizeShowbizPhoneState(cp.showbizPhone) }
              : {}),
            ...(cp.companionSnapshot && typeof cp.companionSnapshot === 'object'
              ? {
                  companionSnapshot: normalizeCompanionProfile(
                    cp.companionSnapshot as CompanionProfile,
                  ),
                }
              : {}),
          };
    }
    if (typeof parsed.streamEnabled === 'boolean') base.streamEnabled = parsed.streamEnabled;
    if (typeof parsed.longProseEnabled === 'boolean') {
      base.longProseEnabled = parsed.longProseEnabled;
    } else {
      base.longProseEnabled = readStoredLongProseEnabled();
    }
    if (typeof parsed.hideBottomNav === 'boolean') base.hideBottomNav = parsed.hideBottomNav;
    if (typeof parsed.lobbyBgDataUrl === 'string') base.lobbyBgDataUrl = parsed.lobbyBgDataUrl;
    if (parsed.storyImage && typeof parsed.storyImage === 'object') {
      base.storyImage = normalizeStoryImageConfig(
        parsed.storyImage,
        DEFAULT_STORY_IMAGE_CONFIG,
      );
    }
    if (parsed.memory && typeof parsed.memory === 'object') {
      base.memory = normalizeMemoryConfig(parsed.memory);
    }
    if (parsed.portraitBank && typeof parsed.portraitBank === 'object') {
      base.portraitBank = normalizePortraitBank(parsed.portraitBank);
    }
    if (parsed.showbizPhone && typeof parsed.showbizPhone === 'object') {
      base.showbizPhone = normalizeShowbizPhoneState(parsed.showbizPhone);
    }
    if (Array.isArray(parsed.companions) && parsed.companions.length) {
      base.companions = parsed.companions.map((c: CompanionProfile) =>
        normalizeCompanionProfile(c),
      );
    }
    if (Array.isArray(parsed.animeJourneyHistory)) {
      base.animeJourneyHistory = normalizeAnimeJourneyHistory(
        parsed.animeJourneyHistory,
      );
    }
    if (parsed.companionStories && typeof parsed.companionStories === 'object') {
      const normalizedStories: Record<string, Turn[]> = {};
      for (const [k, v] of Object.entries(
        parsed.companionStories as Record<string, unknown>,
      )) {
        if (Array.isArray(v)) {
          normalizedStories[k] = ensureUniqueTurnIds(v as Turn[]);
        }
      }
      base.companionStories = normalizedStories;
    }
    if (
      parsed.companionMemories &&
      typeof parsed.companionMemories === 'object'
    ) {
      if (lazySlots) {
        base.companionMemories = parsed.companionMemories as Record<
          string,
          MemoryManagerConfig
        >;
      } else {
        const normalizedMap: Record<string, MemoryManagerConfig> = {};
        for (const [k, v] of Object.entries(
          parsed.companionMemories as Record<string, unknown>,
        )) {
          normalizedMap[k] = normalizeMemoryConfig(v);
        }
        base.companionMemories = normalizedMap;
      }
    }
    if (
      parsed.companionPortraits &&
      typeof parsed.companionPortraits === 'object'
    ) {
      if (lazySlots) {
        base.companionPortraits = parsed.companionPortraits as Record<
          string,
          PortraitBankConfig
        >;
      } else {
        const normalizedPortraitsMap: Record<string, PortraitBankConfig> = {};
        for (const [k, v] of Object.entries(
          parsed.companionPortraits as Record<string, unknown>,
        )) {
          normalizedPortraitsMap[k] = normalizePortraitBank(v);
        }
        base.companionPortraits = normalizedPortraitsMap;
      }
    }
    if (
      parsed.companionContexts &&
      typeof parsed.companionContexts === 'object'
    ) {
      const normalizedContextsMap: Record<string, ContextConfig> = {};
      for (const [k, v] of Object.entries(
        parsed.companionContexts as Record<string, unknown>,
      )) {
        if (!v || typeof v !== 'object') continue;
        const rawCtx = v as Partial<ContextConfig>;
        normalizedContextsMap[k] = {
          historyTurns:
            typeof rawCtx.historyTurns === 'number' &&
            Number.isFinite(rawCtx.historyTurns)
              ? Math.max(1, Math.min(100, Math.round(rawCtx.historyTurns)))
              : base.context.historyTurns,
          targetLength:
            typeof rawCtx.targetLength === 'string' && rawCtx.targetLength.trim()
              ? rawCtx.targetLength.trim()
              : base.context.targetLength,
          entitiesNote:
            typeof rawCtx.entitiesNote === 'string'
              ? rawCtx.entitiesNote
              : base.context.entitiesNote,
        };
      }
      base.companionContexts = normalizedContextsMap;
    }
    if (
      parsed.companionPhones &&
      typeof parsed.companionPhones === 'object'
    ) {
      if (lazySlots) {
        base.companionPhones = parsed.companionPhones as Record<
          string,
          ShowbizPhoneState
        >;
      } else {
        const normalizedPhonesMap: Record<string, ShowbizPhoneState> = {};
        for (const [k, v] of Object.entries(
          parsed.companionPhones as Record<string, unknown>,
        )) {
          normalizedPhonesMap[k] = normalizeShowbizPhoneState(v);
        }
        base.companionPhones = normalizedPhonesMap;
      }
    }
    if (typeof parsed.activeCompanionId === 'string' && parsed.activeCompanionId) {
      base.activeCompanionId = parsed.activeCompanionId;
    }
    if (
      typeof parsed.activeStoryCompanionId === 'string' ||
      parsed.activeStoryCompanionId === null
    ) {
      base.activeStoryCompanionId = parsed.activeStoryCompanionId;
    } else {
      base.activeStoryCompanionId = resolveActiveStoryCompanionKey(base);
    }
    if (typeof parsed.activeSlotId === 'string' || parsed.activeSlotId === null) {
      base.activeSlotId = parsed.activeSlotId;
    }
    if (
      parsed.cardVars &&
      typeof parsed.cardVars === 'object' &&
      !Array.isArray(parsed.cardVars)
    ) {
      base.cardVars = { ...(parsed.cardVars as Record<string, unknown>) };
    }
    const restoredView = normalizePersistedActiveView(
      parsed.lastActiveView,
      base.turns.length,
    );
    base.activeView = restoredView;
    restoredChatView = restoredView === 'chat';
    base.currentPage = clampPageIndex(base.currentPage, base.turns.length);
  } catch {
    // Fallback cleanly to initial state
  }
  // Chỉ đồng bộ NPC từ Đồng hành thực sự gắn với save hiện tại (tránh kéo nhầm NPC save khác)
  try {
    const storyComp = getStoryBoundCompanionFromState(base);
    base.portraitBank = syncPortraitBankWithCompanion(
      base.portraitBank,
      storyComp,
      base.player.name,
      base.memory?.storyClock,
    );
    if (base.memory?.characterStates?.length) {
      base.memory = {
        ...base.memory,
        characterStates: cleanAndDeduplicateCharacterStates(
          base.memory.characterStates,
          {
            comp: storyComp,
            fallbackMcName: base.player.name,
            knownValidNames: (base.portraitBank?.portraits || [])
              .filter((p) => !isPortraitAutoScannedUnconfirmed(p))
              .map((p) => p.name),
          },
        ).states,
      };
    }
    if (
      !lazySlots &&
      base.companionPortraits &&
      typeof base.companionPortraits === 'object'
    ) {
      const cleanedMap: Record<string, PortraitBankConfig> = {};
      for (const [compKey, bank] of Object.entries(base.companionPortraits)) {
        const matchedComp = (base.companions || []).find((c) => c.id === compKey);
        cleanedMap[compKey] = cleanJunkPortraitsFromBank(
          bank,
          matchedComp,
          base.player.name,
        ).bank;
      }
      base.companionPortraits = cleanedMap;
    }
    if (
      !lazySlots &&
      base.companionMemories &&
      typeof base.companionMemories === 'object'
    ) {
      const cleanedMemMap: Record<string, MemoryManagerConfig> = {};
      for (const [compKey, mem] of Object.entries(base.companionMemories)) {
        const matchedComp = (base.companions || []).find((c) => c.id === compKey);
        const compPortraits = base.companionPortraits?.[compKey]?.portraits || [];
        cleanedMemMap[compKey] = {
          ...mem,
          characterStates: cleanAndDeduplicateCharacterStates(
            mem.characterStates || [],
            {
              comp: matchedComp,
              fallbackMcName: base.player.name,
              knownValidNames: compPortraits
                .filter((p) => !isPortraitAutoScannedUnconfirmed(p))
                .map((p) => p.name),
            },
          ).states,
        };
      }
      base.companionMemories = cleanedMemMap;
    }
  } catch {
    // Keep hydrated base state even if legacy companion/portrait metadata is malformed
  }
  try {
    const hydratedStyleSync = applyAutoGenreProseStyleToPreset(
      base.tawaPreset,
      extractWorldStyleContextFromArkState(base),
      { disableOffGenreCustomModules: true },
    );
    if (hydratedStyleSync.changed) {
      base.tawaPreset = hydratedStyleSync.preset;
    }
  } catch {
    // Keep existing tawaPreset on hydration error
  }
  return { state: base, savedAt, reason, restoredChatView };
}

export function loadPersistedStateWithMeta(options?: {
  lazySlots?: boolean;
}): LoadedPersistedStateMeta {
  const base = createInitialState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        state: base,
        savedAt: null,
        reason: '',
        hadRawData: false,
        restoredChatView: false,
        isTieredLocalCache: false,
      };
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return {
        state: base,
        savedAt: null,
        reason: '',
        hadRawData: false,
        restoredChatView: false,
        isTieredLocalCache: false,
      };
    }
    const parsedObj = parsed as Record<string, unknown>;
    const hydrated = hydrateArkStateFromPayload(parsedObj, {
      lazySlots: options?.lazySlots ?? true,
    });
    return {
      ...hydrated,
      hadRawData: true,
      isTieredLocalCache: Boolean(parsedObj.storageTiered),
    };
  } catch {
    return {
      state: base,
      savedAt: null,
      reason: '',
      hadRawData: false,
      restoredChatView: false,
      isTieredLocalCache: false,
    };
  }
}

export function loadPersistedState(): ArkState {
  return loadPersistedStateWithMeta().state;
}

/**
 * Fast, memory-friendly deep clone using native `structuredClone` when available,
 * falling back safely to JSON serialization for edge cases.
 */
export function deepCloneSafe<T>(value: T): T {
  if (value === null || typeof value !== 'object') return value;
  if (typeof structuredClone === 'function') {
    try {
      return structuredClone(value);
    } catch {
      // Fallback for any non-cloneable property (e.g. functions)
    }
  }
  return JSON.parse(JSON.stringify(value)) as T;
}

function buildPersistPayload(
  state: ArkState,
  savedAt: number,
  reason: string,
): Record<string, unknown> {
  const storyImageBase = state.storyImage || DEFAULT_STORY_IMAGE_CONFIG;
  const compactStoryImage: StoryImageConfig = {
    ...storyImageBase,
    sampleImages: extractPersistableSampleImages(storyImageBase.sampleImages),
  };

  const prunedTurns = pruneOldTurnAttachedImages(state.turns || [], {
    keepLatestPages: ATTACHED_IMAGE_RETENTION_PAGES,
    releaseMedia: false,
  }).turns;
  const prunedSlots = (state.slots || []).map((slot) => {
    const res = pruneOldTurnAttachedImages(slot.turns || [], {
      keepLatestPages: ATTACHED_IMAGE_RETENTION_PAGES,
      releaseMedia: false,
    });
    return res.changed ? { ...slot, turns: res.turns } : slot;
  });
  const prunedCompanionStories = pruneTurnsMapAttachedImages(
    state.companionStories,
    {
      keepLatestPages: ATTACHED_IMAGE_RETENTION_PAGES,
      releaseMedia: false,
    },
  ).stories;

  return {
    autoSavedAt: savedAt,
    autoSaveReason: reason,
    lastActiveView: resolvePersistableActiveView(state),
    player: state.player,
    world: state.world,
    config: state.config,
    tawaPreset: state.tawaPreset,
    context: state.context,
    turns: prunedTurns,
    currentPage: clampPageIndex(state.currentPage, prunedTurns.length),
    slots: prunedSlots,
    checkpoint: state.checkpoint,
    streamEnabled: state.streamEnabled,
    longProseEnabled: Boolean(state.longProseEnabled),
    hideBottomNav: state.hideBottomNav,
    lobbyBgDataUrl: state.lobbyBgDataUrl || '',
    storyImage: compactStoryImage,
    memory: state.memory || createDefaultMemoryConfig(),
    portraitBank: state.portraitBank || createDefaultPortraitBank(),
    showbizPhone: state.showbizPhone || createDefaultShowbizPhoneState(),
    companions: state.companions || [],
    companionStories: prunedCompanionStories,
    companionMemories: state.companionMemories || {},
    companionPortraits: state.companionPortraits || {},
    companionContexts: state.companionContexts || {},
    companionPhones: state.companionPhones || {},
    animeJourneyHistory: state.animeJourneyHistory || [],
    activeCompanionId: state.activeCompanionId || '',
    activeStoryCompanionId: state.activeStoryCompanionId ?? null,
    activeSlotId: state.activeSlotId ?? null,
    ...(state.cardVars ? { cardVars: state.cardVars } : {}),
  };
}

interface PortraitImageTierEntry {
  imageData?: string;
  referenceImageData?: string;
}

function splitHeavyPortraitImages(
  bank: PortraitBankConfig | undefined,
): {
  lightBank: PortraitBankConfig;
  portraitImagesMap: Record<string, PortraitImageTierEntry>;
} {
  const source = bank || createDefaultPortraitBank();
  const portraitImagesMap: Record<string, PortraitImageTierEntry> = {};
  let strippedAny = false;

  const nextPortraits = (source.portraits || []).map((p) => {
    const heavyMain =
      typeof p.imageData === 'string' &&
      p.imageData.startsWith('data:image/') &&
      p.imageData.length > INLINE_DATA_OFFLOAD_THRESHOLD;
    const heavyRef =
      typeof p.referenceImageData === 'string' &&
      p.referenceImageData.startsWith('data:image/') &&
      p.referenceImageData.length > INLINE_DATA_OFFLOAD_THRESHOLD;

    if (!heavyMain && !heavyRef) return p;
    strippedAny = true;
    portraitImagesMap[p.id] = {
      ...(heavyMain ? { imageData: p.imageData } : {}),
      ...(heavyRef ? { referenceImageData: p.referenceImageData } : {}),
    };
    return {
      ...p,
      ...(heavyMain ? { imageData: '' } : {}),
      ...(heavyRef ? { referenceImageData: '' } : {}),
    };
  });

  return {
    lightBank: strippedAny ? { ...source, portraits: nextPortraits } : source,
    portraitImagesMap,
  };
}

function reattachHeavyPortraitImages(
  bank: unknown,
  portraitImagesMap: Record<string, PortraitImageTierEntry> | undefined,
): unknown {
  if (
    !bank ||
    typeof bank !== 'object' ||
    !portraitImagesMap ||
    Object.keys(portraitImagesMap).length === 0
  ) {
    return bank;
  }
  const rec = bank as PortraitBankConfig;
  if (!Array.isArray(rec.portraits)) return bank;
  return {
    ...rec,
    portraits: rec.portraits.map((p) => {
      const saved = portraitImagesMap[p.id];
      if (!saved) return p;
      return {
        ...p,
        ...(saved.imageData && !p.imageData ? { imageData: saved.imageData } : {}),
        ...(saved.referenceImageData && !p.referenceImageData
          ? { referenceImageData: saved.referenceImageData }
          : {}),
      };
    }),
  };
}

function sameTurnArrayRefs(a: Turn[] | null, b: Turn[]): boolean {
  if (!a || a.length !== b.length) return false;
  for (let i = 0; i < b.length; i += 1) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function writeTieredAutoSaveTransaction(
  db: IDBDatabase,
  hotRecord: Record<string, unknown>,
  tierWrites: Array<{ key: string; value: unknown }>,
): Promise<{ ok: boolean; error?: string; quotaError?: boolean }> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (res: { ok: boolean; error?: string; quotaError?: boolean }) => {
      if (settled) return;
      settled = true;
      resolve(res);
    };
    try {
      if (!db.objectStoreNames.contains(AUTOSAVE_STORE_NAME)) {
        invalidateAutoSaveDbCache();
        finish({ ok: false, error: 'IndexedDB store missing' });
        return;
      }
      const hasTiersStore = db.objectStoreNames.contains(AUTOSAVE_TIERS_STORE);
      const storeNames = hasTiersStore
        ? [AUTOSAVE_STORE_NAME, AUTOSAVE_TIERS_STORE]
        : [AUTOSAVE_STORE_NAME];
      const tx = db.transaction(storeNames, 'readwrite');
      const snapStore = tx.objectStore(AUTOSAVE_STORE_NAME);
      snapStore.put(hotRecord, AUTOSAVE_CURRENT_KEY);

      if (hasTiersStore && tierWrites.length > 0) {
        const tierStore = tx.objectStore(AUTOSAVE_TIERS_STORE);
        for (const item of tierWrites) {
          tierStore.put(item.value, item.key);
        }
      }

      tx.oncomplete = () => finish({ ok: true });
      tx.onerror = (ev) => {
        try {
          ev?.preventDefault?.();
        } catch {
          // ignore
        }
        const err = tx.error;
        if (isClosedIdbError(err)) {
          invalidateAutoSaveDbCache();
        }
        finish({
          ok: false,
          error: err?.message || 'IndexedDB write failed',
          quotaError: isQuotaErrorLike(err),
        });
      };
      tx.onabort = (ev) => {
        try {
          ev?.preventDefault?.();
        } catch {
          // ignore
        }
        const err = tx.error;
        if (isClosedIdbError(err)) {
          invalidateAutoSaveDbCache();
        }
        finish({
          ok: false,
          error: err?.message || 'IndexedDB write aborted',
          quotaError: isQuotaErrorLike(err),
        });
      };
    } catch (err) {
      if (isClosedIdbError(err)) {
        invalidateAutoSaveDbCache();
      }
      finish({
        ok: false,
        error: err instanceof Error ? err.message : 'IndexedDB exception',
        quotaError: isQuotaErrorLike(err),
      });
    }
  });
}

export interface IndexedDbSaveResult {
  ok: boolean;
  savedAt: number;
  tiered?: boolean;
  quotaRecovered?: boolean;
  quotaError?: boolean;
  error?: string;
}

const VALID_PERSISTABLE_VIEWS = new Set<ViewName>([
  'lobby',
  'setup',
  'chat',
  'config',
  'companion',
  'preset',
  'context',
  'data',
]);

export function resolvePersistableActiveView(state: ArkState): ViewName {
  const view = state.activeView;
  if (view === 'chat') {
    return (state.turns?.length || 0) > 0 ? 'chat' : 'lobby';
  }
  return VALID_PERSISTABLE_VIEWS.has(view) ? view : 'lobby';
}

function normalizePersistedActiveView(
  raw: unknown,
  turnCount: number,
): ViewName {
  if (typeof raw !== 'string') return 'lobby';
  if (raw === 'chat') {
    return turnCount > 0 ? 'chat' : 'lobby';
  }
  return VALID_PERSISTABLE_VIEWS.has(raw as ViewName)
    ? (raw as ViewName)
    : 'lobby';
}

interface PendingIdbSaveJob {
  state: ArkState;
  reason: string;
  savedAt: number;
  resolvers: Array<(res: IndexedDbSaveResult) => void>;
}

let idbWriteInFlight = false;
let idbInFlightPromise: Promise<void> | null = null;
let idbGeneration = 0;
let pendingIdbSaveJob: PendingIdbSaveJob | null = null;

async function performSaveAutoSaveToIndexedDb(
  state: ArkState,
  reason = 'auto',
  savedAtOverride?: number,
  expectedGeneration?: number,
): Promise<IndexedDbSaveResult> {
  const savedAt = savedAtOverride || Date.now();
  const db = await openAutoSaveDb();
  if (!db) {
    return { ok: false, savedAt, error: 'IndexedDB unavailable' };
  }

  const hasTiersStore = db.objectStoreNames.contains(AUTOSAVE_TIERS_STORE);
  if (!hasTiersStore) {
    // Fallback to v1 monolithic write if browser kept v1 schema
    const payload = buildPersistPayload(state, savedAt, reason);
    const record = {
      savedAt,
      reason,
      turnCount: state.turns.length,
      slotCount: state.slots.length,
      worldName: state.world?.name || '',
      payload,
    };
    const res = await writeTieredAutoSaveTransaction(db, record, []);
    return {
      ok: res.ok,
      savedAt,
      tiered: false,
      quotaError: res.quotaError,
      error: res.error,
    };
  }

  const allTurns = state.turns || [];
  const hotStart = Math.max(0, allTurns.length - HOT_TURNS_IDB_LIMIT);
  const coldTurns = hotStart > 0 ? allTurns.slice(0, hotStart) : [];
  const hotTurns = allTurns.slice(hotStart);

  const storyImageBase = state.storyImage || DEFAULT_STORY_IMAGE_CONFIG;
  const persistableSamples = extractPersistableSampleImages(
    storyImageBase.sampleImages,
  );
  const { lightBank, portraitImagesMap } = splitHeavyPortraitImages(
    state.portraitBank,
  );

  const prev = lastWrittenTierRefs;
  const coldTurnsDirty = !prev || !sameTurnArrayRefs(prev.coldTurns, coldTurns);
  const slotsDirty = !prev || prev.slots !== state.slots;
  const companionArchivesDirty =
    !prev ||
    prev.companionStories !== state.companionStories ||
    prev.companionMemories !== state.companionMemories ||
    prev.companionPortraits !== state.companionPortraits ||
    prev.companionContexts !== state.companionContexts ||
    prev.companionPhones !== state.companionPhones ||
    prev.animeJourneyHistory !== state.animeJourneyHistory;
  const heavyAssetsDirty =
    !prev ||
    prev.lobbyBgDataUrl !== (state.lobbyBgDataUrl || '') ||
    prev.checkpoint !== state.checkpoint ||
    prev.portraitBank !== state.portraitBank ||
    prev.sampleImages !== (storyImageBase.sampleImages ?? null);

  const hotPayload: Record<string, unknown> = {
    autoSavedAt: savedAt,
    autoSaveReason: reason,
    lastActiveView: resolvePersistableActiveView(state),
    player: state.player,
    world: state.world,
    config: state.config,
    tawaPreset: state.tawaPreset,
    context: state.context,
    turns: hotTurns,
    currentPage: clampPageIndex(state.currentPage, allTurns.length),
    streamEnabled: state.streamEnabled,
    longProseEnabled: Boolean(state.longProseEnabled),
    hideBottomNav: state.hideBottomNav,
    storyImage: {
      ...storyImageBase,
      sampleImages: {},
    },
    memory: state.memory || createDefaultMemoryConfig(),
    portraitBank: lightBank,
    showbizPhone: state.showbizPhone || createDefaultShowbizPhoneState(),
    companions: state.companions || [],
    activeCompanionId: state.activeCompanionId || '',
    activeStoryCompanionId: state.activeStoryCompanionId ?? null,
    activeSlotId: state.activeSlotId ?? null,
    ...(state.cardVars ? { cardVars: state.cardVars } : {}),
  };

  const hotRecord = {
    storageSchemaVersion: 2,
    tiered: true,
    savedAt,
    reason,
    turnCount: allTurns.length,
    hotTurnCount: hotTurns.length,
    coldTurnCount: coldTurns.length,
    slotCount: (state.slots || []).length,
    worldName: state.world?.name || '',
    payload: hotPayload,
  };

  const buildTierWrites = (dropCheckpoint = false) => {
    const writes: Array<{ key: string; value: unknown }> = [];
    if (coldTurnsDirty || dropCheckpoint) {
      writes.push({
        key: TIER_KEY_COLD_TURNS,
        value: { savedAt, turns: coldTurns },
      });
    }
    if (slotsDirty || dropCheckpoint) {
      writes.push({
        key: TIER_KEY_SLOTS,
        value: { savedAt, slots: state.slots || [] },
      });
    }
    if (companionArchivesDirty || dropCheckpoint) {
      writes.push({
        key: TIER_KEY_COMPANION_ARCHIVES,
        value: {
          savedAt,
          companionStories: state.companionStories || {},
          companionMemories: state.companionMemories || {},
          companionPortraits: state.companionPortraits || {},
          companionContexts: state.companionContexts || {},
          companionPhones: state.companionPhones || {},
          animeJourneyHistory: state.animeJourneyHistory || [],
        },
      });
    }
    if (heavyAssetsDirty || dropCheckpoint) {
      writes.push({
        key: TIER_KEY_HEAVY_ASSETS,
        value: {
          savedAt,
          lobbyBgDataUrl: state.lobbyBgDataUrl || '',
          checkpoint: dropCheckpoint ? null : state.checkpoint,
          portraitImagesMap,
          sampleImages: persistableSamples,
        },
      });
    }
    return writes;
  };

  const firstAttempt = await writeTieredAutoSaveTransaction(
    db,
    hotRecord,
    buildTierWrites(false),
  );

  if (firstAttempt.ok) {
    if (expectedGeneration === undefined || expectedGeneration === idbGeneration) {
      lastWrittenTierRefs = {
        coldTurns,
        slots: state.slots,
        companionStories: state.companionStories,
        companionMemories: state.companionMemories,
        companionPortraits: state.companionPortraits,
        companionContexts: state.companionContexts,
        companionPhones: state.companionPhones,
        animeJourneyHistory: state.animeJourneyHistory,
        lobbyBgDataUrl: state.lobbyBgDataUrl || '',
        checkpoint: state.checkpoint,
        portraitBank: state.portraitBank,
        sampleImages: storyImageBase.sampleImages ?? null,
      };
    }
    return { ok: true, savedAt, tiered: true };
  }

  resetTierDirtyTracker();

  // Graceful QuotaExceededError recovery: prune unreferenced orphaned media blobs first,
  // then retry tiered save without ever throwing or losing active session data.
  if (firstAttempt.quotaError) {
    try {
      const liveRefs = collectReferencedMediaKeys(state);
      await pruneOrphanedMediaBlobs(liveRefs);
    } catch {
      // ignore cleanup failure
    }

    const retryFull = await writeTieredAutoSaveTransaction(
      db,
      hotRecord,
      buildTierWrites(false),
    );
    if (retryFull.ok) {
      return { ok: true, savedAt, tiered: true, quotaRecovered: true };
    }

    // Last-resort recovery: drop redundant undo checkpoint while preserving all turns, slots & portraits
    const retryWithoutCheckpoint = await writeTieredAutoSaveTransaction(
      db,
      hotRecord,
      buildTierWrites(true),
    );
    if (retryWithoutCheckpoint.ok) {
      return { ok: true, savedAt, tiered: true, quotaRecovered: true };
    }
    return {
      ok: false,
      savedAt,
      tiered: true,
      quotaError: true,
      error: retryWithoutCheckpoint.error || firstAttempt.error,
    };
  }

  return {
    ok: false,
    savedAt,
    tiered: true,
    quotaError: firstAttempt.quotaError,
    error: firstAttempt.error,
  };
}

export const IDB_PERSIST_DEBOUNCE_MS = 2500;

const IMMEDIATE_IDB_SAVE_REASONS = new Set([
  'pagehide',
  'beforeunload',
  'freeze',
  'visibility_hidden',
  'reset_clean',
  'delete_slot_clean',
]);

let idbDebounceTimer: number | null = null;
let idbIdleHandle: number | null = null;
let idbIdleUsesRic = false;

const idbFingerprintObjIds = new WeakMap<object, number>();
let nextIdbFingerprintObjId = 1;
let lastCommittedIdbStateRef: ArkState | null = null;
let lastCommittedIdbFingerprint = '';

function getStableObjTag(val: unknown): string {
  if (val === null) return 'n';
  if (val === undefined) return 'u';
  const t = typeof val;
  if (t !== 'object') return String(val);
  const obj = val as object;
  let id = idbFingerprintObjIds.get(obj);
  if (id === undefined) {
    id = nextIdbFingerprintObjId++;
    idbFingerprintObjIds.set(obj, id);
  }
  return `o${id}`;
}

function computeEidolonTurnSignature(turn?: ArkState['turns'][number] | null): string {
  const ev = turn?.mvuState?.eidolonVrmmo;
  if (!ev) return '';
  return [
    ev.modeVariant || 'eidolon',
    ev.level ?? 0,
    ev.exp ?? 0,
    ev.cultivationRealm || '',
    ev.realmProgress ?? 0,
    ev.spiritStones || ev.gold || '',
    ev.sectStatus || ev.guildName || '',
    ev.daoHeart ?? 0,
    ev.spiritRoot || '',
    ev.daoEmbryo || '',
    ev.physique || '',
    ev.rootBone || '',
    ev.foundationStatus || '',
    ev.activeEncounter || '',
    ev.auctionCountdown || '',
    ev.cashBalance || '',
    ev.inGameTime || '',
    ev.hiddenStats?.Fame ?? 0,
    ev.hiddenStats?.Art ?? 0,
    ev.hiddenStats?.Leadership ?? 0,
    ev.hiddenStats?.Luck ?? 0,
    ev.skills?.length || 0,
    ev.quests?.length || 0,
    ev.inventory?.length || 0,
    ev.equipment?.mainHand?.name || '',
    ev.equipment?.mainHand?.durabilityOrStatus || '',
    ev.equipment?.armor?.name || '',
    ev.recentLog || '',
  ].join('~');
}

function computeArkStatePersistFingerprint(state: ArkState): string {
  const turns = Array.isArray(state.turns) ? state.turns : [];
  const lastTurn = turns.length > 0 ? turns[turns.length - 1] : null;
  const activeTurn =
    state.currentPage >= 0 && state.currentPage < turns.length
      ? turns[state.currentPage]
      : null;
  return [
    getStableObjTag(state.player),
    getStableObjTag(state.world),
    getStableObjTag(state.config),
    getStableObjTag(state.tawaPreset),
    getStableObjTag(state.context),
    getStableObjTag(state.turns),
    turns.length,
    lastTurn?.id || '',
    lastTurn?.assistant?.length || 0,
    lastTurn?.rawAssistant?.length || 0,
    getStableObjTag(lastTurn?.mvuState),
    computeEidolonTurnSignature(lastTurn),
    activeTurn && activeTurn !== lastTurn ? getStableObjTag(activeTurn.mvuState) : '',
    activeTurn && activeTurn !== lastTurn ? computeEidolonTurnSignature(activeTurn) : '',
    state.currentPage,
    getStableObjTag(state.slots),
    getStableObjTag(state.checkpoint),
    state.streamEnabled ? 1 : 0,
    state.hideBottomNav ? 1 : 0,
    state.lobbyBgDataUrl?.length || 0,
    getStableObjTag(state.storyImage),
    getStableObjTag(state.memory),
    getStableObjTag(state.portraitBank),
    getStableObjTag(state.showbizPhone),
    getStableObjTag(state.companions),
    getStableObjTag(state.companionStories),
    getStableObjTag(state.companionMemories),
    getStableObjTag(state.companionPortraits),
    getStableObjTag(state.companionContexts),
    getStableObjTag(state.companionPhones),
    getStableObjTag(state.animeJourneyHistory),
    state.activeCompanionId || '',
    state.activeStoryCompanionId || '',
    state.activeSlotId || '',
  ].join('|');
}

function cancelScheduledIdbDrain(): void {
  if (typeof window === 'undefined') return;
  if (idbDebounceTimer !== null) {
    window.clearTimeout(idbDebounceTimer);
    idbDebounceTimer = null;
  }
  if (idbIdleHandle !== null) {
    if (idbIdleUsesRic) {
      const cancelIdle = (
        window as Window & { cancelIdleCallback?: (id: number) => void }
      ).cancelIdleCallback;
      if (typeof cancelIdle === 'function') {
        cancelIdle(idbIdleHandle);
      }
    } else {
      window.clearTimeout(idbIdleHandle);
    }
    idbIdleHandle = null;
    idbIdleUsesRic = false;
  }
}

export function markAutoSaveStateCommittedInIdb(state: ArkState): void {
  lastCommittedIdbStateRef = state;
  lastCommittedIdbFingerprint = computeArkStatePersistFingerprint(state);
}

export function cancelPendingBackgroundStorageTimers(): void {
  if (!pendingIdbSaveJob) {
    cancelScheduledIdbDrain();
  }
  if (typeof window !== 'undefined') {
    if (draftIdbMirrorTimer !== null && !pendingDraftIdbMap) {
      window.clearTimeout(draftIdbMirrorTimer);
      draftIdbMirrorTimer = null;
    }
    if (draftIdbMirrorIdleHandle !== null && !pendingDraftIdbMap) {
      if (draftIdbMirrorIdleUsesRic) {
        const cancelIdle = (
          window as Window & { cancelIdleCallback?: (id: number) => void }
        ).cancelIdleCallback;
        if (typeof cancelIdle === 'function') {
          cancelIdle(draftIdbMirrorIdleHandle);
        }
      } else {
        window.clearTimeout(draftIdbMirrorIdleHandle);
      }
      draftIdbMirrorIdleHandle = null;
      draftIdbMirrorIdleUsesRic = false;
    }
  }
}

function scheduleIdbIdleDrain(): void {
  if (typeof window === 'undefined') {
    drainPendingIdbSaveQueue();
    return;
  }
  if (idbIdleHandle !== null) return;
  const ric = (
    window as Window & {
      requestIdleCallback?: (
        cb: () => void,
        opts?: { timeout: number },
      ) => number;
    }
  ).requestIdleCallback;
  if (typeof ric === 'function') {
    idbIdleUsesRic = true;
    idbIdleHandle = ric(
      () => {
        idbIdleHandle = null;
        idbIdleUsesRic = false;
        drainPendingIdbSaveQueue();
      },
      { timeout: 3000 },
    );
  } else {
    idbIdleUsesRic = false;
    idbIdleHandle = window.setTimeout(() => {
      idbIdleHandle = null;
      drainPendingIdbSaveQueue();
    }, 100);
  }
}

function drainPendingIdbSaveQueue(): void {
  if (idbWriteInFlight || !pendingIdbSaveJob) return;
  const job = pendingIdbSaveJob;
  pendingIdbSaveJob = null;
  idbWriteInFlight = true;
  const runGen = idbGeneration;

  const task = performSaveAutoSaveToIndexedDb(job.state, job.reason, job.savedAt, runGen)
    .then((result) => {
      if (result.ok) {
        lastCommittedIdbStateRef = job.state;
        lastCommittedIdbFingerprint = computeArkStatePersistFingerprint(job.state);
      }
      for (const resolve of job.resolvers) {
        resolve(result);
      }
    })
    .catch((err) => {
      const fallback: IndexedDbSaveResult = {
        ok: false,
        savedAt: job.savedAt,
        error: err instanceof Error ? err.message : 'IndexedDB queue error',
      };
      for (const resolve of job.resolvers) {
        resolve(fallback);
      }
    })
    .finally(() => {
      idbWriteInFlight = false;
      idbInFlightPromise = null;
      if (pendingIdbSaveJob) {
        if (IMMEDIATE_IDB_SAVE_REASONS.has(pendingIdbSaveJob.reason)) {
          drainPendingIdbSaveQueue();
        } else {
          scheduleIdbIdleDrain();
        }
      }
    });

  idbInFlightPromise = task;
}

/**
 * Latest-wins sequential IndexedDB auto-save queue.
 * Enforces >= 2500ms debounce + requestIdleCallback (fallback setTimeout 100ms)
 * for normal interactive saves so mobile scrolling/taps never stall, while allowing
 * immediate flushes on fatal tab-close/pagehide/clean-reset events.
 */
export function saveAutoSaveToIndexedDb(
  state: ArkState,
  reason = 'auto',
  savedAtOverride?: number,
  options?: { immediate?: boolean; debounceMs?: number },
): Promise<IndexedDbSaveResult> {
  const savedAt = savedAtOverride || Date.now();
  const isCleanReset = reason === 'reset_clean' || reason === 'delete_slot_clean';
  const isForcedReason =
    isCleanReset || reason === 'load_slot' || reason === 'import_save';

  if (isCleanReset) {
    lastCommittedIdbStateRef = null;
    lastCommittedIdbFingerprint = '';
  } else if (!isForcedReason && !pendingIdbSaveJob) {
    const nextFingerprint = computeArkStatePersistFingerprint(state);
    if (
      state === lastCommittedIdbStateRef ||
      (lastCommittedIdbFingerprint !== '' &&
        nextFingerprint === lastCommittedIdbFingerprint)
    ) {
      return Promise.resolve({
        ok: true,
        savedAt,
      });
    }
  }

  const isImmediate =
    Boolean(options?.immediate) || IMMEDIATE_IDB_SAVE_REASONS.has(reason);

  return new Promise<IndexedDbSaveResult>((resolve) => {
    if (pendingIdbSaveJob) {
      pendingIdbSaveJob.state = state;
      pendingIdbSaveJob.reason = reason;
      pendingIdbSaveJob.savedAt = Math.max(pendingIdbSaveJob.savedAt, savedAt);
      pendingIdbSaveJob.resolvers.push(resolve);
    } else {
      pendingIdbSaveJob = {
        state,
        reason,
        savedAt,
        resolvers: [resolve],
      };
    }

    if (isImmediate || typeof window === 'undefined') {
      cancelScheduledIdbDrain();
      drainPendingIdbSaveQueue();
      return;
    }

    // Caller already applied >= 2500ms debounce (debounceMs === 0): still yield off main frame via idle callback
    if (options?.debounceMs === 0) {
      cancelScheduledIdbDrain();
      scheduleIdbIdleDrain();
      return;
    }

    const waitMs = Math.max(
      IDB_PERSIST_DEBOUNCE_MS,
      options?.debounceMs ?? IDB_PERSIST_DEBOUNCE_MS,
    );
    cancelScheduledIdbDrain();
    idbDebounceTimer = window.setTimeout(() => {
      idbDebounceTimer = null;
      scheduleIdbIdleDrain();
    }, waitMs);
  });
}

export async function loadAutoSaveFromIndexedDb(options?: {
  lazySlots?: boolean;
}): Promise<LoadedAutoSaveRecord | null> {
  const lazySlots = options?.lazySlots ?? true;
  const db = await openAutoSaveDb();
  if (!db) return null;

  return new Promise<LoadedAutoSaveRecord | null>((resolve) => {
    let settled = false;
    const safeResolve = (value: LoadedAutoSaveRecord | null) => {
      if (settled) return;
      settled = true;
      resolve(value);
    };

    try {
      if (!db.objectStoreNames.contains(AUTOSAVE_STORE_NAME)) {
        invalidateAutoSaveDbCache();
        safeResolve(null);
        return;
      }
      const hasTiersStore = db.objectStoreNames.contains(AUTOSAVE_TIERS_STORE);
      const storeNames = hasTiersStore
        ? [AUTOSAVE_STORE_NAME, AUTOSAVE_TIERS_STORE]
        : [AUTOSAVE_STORE_NAME];
      const tx = db.transaction(storeNames, 'readonly');
      tx.onerror = (ev) => {
        try {
          ev?.preventDefault?.();
        } catch {
          // ignore
        }
        if (isClosedIdbError(tx.error)) {
          invalidateAutoSaveDbCache();
        }
        safeResolve(null);
      };
      tx.onabort = (ev) => {
        try {
          ev?.preventDefault?.();
        } catch {
          // ignore
        }
        if (isClosedIdbError(tx.error)) {
          invalidateAutoSaveDbCache();
        }
        safeResolve(null);
      };

      const snapStore = tx.objectStore(AUTOSAVE_STORE_NAME);
      const req = snapStore.get(AUTOSAVE_CURRENT_KEY);

      req.onsuccess = () => {
        try {
          const raw = req.result as
            | {
                storageSchemaVersion?: number;
                tiered?: boolean;
                savedAt?: number;
                reason?: string;
                turnCount?: number;
                slotCount?: number;
                worldName?: string;
                payload?: Record<string, unknown>;
              }
            | undefined;
          if (!raw || !raw.payload || typeof raw.payload !== 'object') {
            safeResolve(null);
            return;
          }

          // Legacy v1 monolithic snapshot (backward-compatible)
          if (raw.storageSchemaVersion !== 2 || !raw.tiered || !hasTiersStore) {
            const hydrated = hydrateArkStateFromPayload(raw.payload, { lazySlots });
            safeResolve({
              state: hydrated.state,
              savedAt:
                typeof raw.savedAt === 'number' && Number.isFinite(raw.savedAt)
                  ? raw.savedAt
                  : hydrated.savedAt || Date.now(),
              reason:
                typeof raw.reason === 'string' && raw.reason
                  ? raw.reason
                  : hydrated.reason || 'auto',
              turnCount: hydrated.state.turns.length,
              slotCount: hydrated.state.slots.length,
              worldName: hydrated.state.world?.name || raw.worldName || '',
              restoredChatView: hydrated.restoredChatView,
              isTiered: false,
            });
            return;
          }

          // v2 Tiered IndexedDB reassembly within the same readonly transaction
          const tierStore = tx.objectStore(AUTOSAVE_TIERS_STORE);
          const coldReq = tierStore.get(TIER_KEY_COLD_TURNS);
          const slotsReq = tierStore.get(TIER_KEY_SLOTS);
          const compReq = tierStore.get(TIER_KEY_COMPANION_ARCHIVES);
          const heavyReq = tierStore.get(TIER_KEY_HEAVY_ASSETS);

          let coldData: { turns?: Turn[] } | undefined;
          let slotsData: { slots?: unknown[] } | undefined;
          let compData: Record<string, unknown> | undefined;
          let heavyData: Record<string, unknown> | undefined;
          let pending = 4;

          const finishIfReady = () => {
            pending -= 1;
            if (pending > 0 || settled) return;

            try {
              const hotPayload = raw.payload || {};
              const hotTurns = Array.isArray(hotPayload.turns)
                ? (hotPayload.turns as Turn[])
                : [];
              const coldTurns = Array.isArray(coldData?.turns) ? coldData.turns : [];

              // Deduplicate turns by id (keep newest copy if cold & hot overlap)
              const combinedRawTurns = [...coldTurns, ...hotTurns];
              const seenIdIdx = new Map<string, number>();
              const mergedTurns: Turn[] = [];
              for (const t of combinedRawTurns) {
                if (!t || typeof t !== 'object') continue;
                const tid = typeof t.id === 'string' && t.id ? t.id : '';
                if (!tid) {
                  mergedTurns.push(t);
                  continue;
                }
                const prevIdx = seenIdIdx.get(tid);
                if (prevIdx !== undefined) {
                  mergedTurns[prevIdx] = t;
                } else {
                  seenIdIdx.set(tid, mergedTurns.length);
                  mergedTurns.push(t);
                }
              }

              const mergedStoryImage =
                hotPayload.storyImage && typeof hotPayload.storyImage === 'object'
                  ? {
                      ...(hotPayload.storyImage as Record<string, unknown>),
                      ...(heavyData?.sampleImages &&
                      typeof heavyData.sampleImages === 'object'
                        ? { sampleImages: heavyData.sampleImages }
                        : {}),
                    }
                  : hotPayload.storyImage;

              const mergedPortraitBank = reattachHeavyPortraitImages(
                hotPayload.portraitBank,
                heavyData?.portraitImagesMap as
                  | Record<string, PortraitImageTierEntry>
                  | undefined,
              );

              const mergedPayload: Record<string, unknown> = {
                ...hotPayload,
                turns: mergedTurns,
                slots: Array.isArray(slotsData?.slots)
                  ? slotsData.slots
                  : hotPayload.slots || [],
                companionStories:
                  compData?.companionStories ?? hotPayload.companionStories ?? {},
                companionMemories:
                  compData?.companionMemories ?? hotPayload.companionMemories ?? {},
                companionPortraits:
                  compData?.companionPortraits ?? hotPayload.companionPortraits ?? {},
                companionContexts:
                  compData?.companionContexts ?? hotPayload.companionContexts ?? {},
                companionPhones:
                  compData?.companionPhones ?? hotPayload.companionPhones ?? {},
                animeJourneyHistory:
                  compData?.animeJourneyHistory ?? hotPayload.animeJourneyHistory ?? [],
                lobbyBgDataUrl:
                  typeof heavyData?.lobbyBgDataUrl === 'string'
                    ? heavyData.lobbyBgDataUrl
                    : hotPayload.lobbyBgDataUrl || '',
                checkpoint:
                  heavyData && 'checkpoint' in heavyData
                    ? heavyData.checkpoint
                    : hotPayload.checkpoint ?? null,
                storyImage: mergedStoryImage,
                portraitBank: mergedPortraitBank,
              };

              const hydrated = hydrateArkStateFromPayload(mergedPayload, {
                lazySlots,
              });
              safeResolve({
                state: hydrated.state,
                savedAt:
                  typeof raw.savedAt === 'number' && Number.isFinite(raw.savedAt)
                    ? raw.savedAt
                    : hydrated.savedAt || Date.now(),
                reason:
                  typeof raw.reason === 'string' && raw.reason
                    ? raw.reason
                    : hydrated.reason || 'auto',
                turnCount: hydrated.state.turns.length,
                slotCount: hydrated.state.slots.length,
                worldName: hydrated.state.world?.name || raw.worldName || '',
                restoredChatView: hydrated.restoredChatView,
                isTiered: true,
              });
            } catch {
              safeResolve(null);
            }
          };

          const onTierErr = (ev: Event) => {
            try {
              ev?.preventDefault?.();
            } catch {
              // ignore
            }
            finishIfReady();
          };

          coldReq.onsuccess = () => {
            coldData = coldReq.result as { turns?: Turn[] } | undefined;
            finishIfReady();
          };
          coldReq.onerror = onTierErr;

          slotsReq.onsuccess = () => {
            slotsData = slotsReq.result as { slots?: unknown[] } | undefined;
            finishIfReady();
          };
          slotsReq.onerror = onTierErr;

          compReq.onsuccess = () => {
            compData = compReq.result as Record<string, unknown> | undefined;
            finishIfReady();
          };
          compReq.onerror = onTierErr;

          heavyReq.onsuccess = () => {
            heavyData = heavyReq.result as Record<string, unknown> | undefined;
            finishIfReady();
          };
          heavyReq.onerror = onTierErr;
        } catch {
          safeResolve(null);
        }
      };
      req.onerror = (ev) => {
        try {
          ev?.preventDefault?.();
        } catch {
          // ignore
        }
        safeResolve(null);
      };
    } catch (err) {
      if (isClosedIdbError(err)) {
        invalidateAutoSaveDbCache();
      }
      safeResolve(null);
    }
  });
}

export async function clearAutoSaveFromIndexedDb(): Promise<void> {
  idbGeneration += 1;
  cancelScheduledIdbDrain();
  if (pendingIdbSaveJob) {
    const cancelledJob = pendingIdbSaveJob;
    pendingIdbSaveJob = null;
    const cancelledResult: IndexedDbSaveResult = {
      ok: false,
      savedAt: Date.now(),
      error: 'Cancelled by Auto-Save clear',
    };
    for (const resolve of cancelledJob.resolvers) {
      resolve(cancelledResult);
    }
  }
  if (idbInFlightPromise) {
    try {
      await idbInFlightPromise;
    } catch {
      // ignore in-flight error before clearing
    }
  }
  resetTierDirtyTracker();
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(BACKUP_META_STORAGE_KEY);
    localStorage.removeItem(COMPOSER_DRAFT_STORAGE_KEY);
  } catch {
    // ignore localStorage removal errors
  }
  try {
    sessionStorage.removeItem(COMPOSER_DRAFT_STORAGE_KEY);
  } catch {
    // ignore sessionStorage removal errors
  }
  const db = await openAutoSaveDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      resolve();
    };
    try {
      if (!db.objectStoreNames.contains(AUTOSAVE_STORE_NAME)) {
        invalidateAutoSaveDbCache();
        done();
        return;
      }
      const hasTiersStore = db.objectStoreNames.contains(AUTOSAVE_TIERS_STORE);
      const storeNames = hasTiersStore
        ? [AUTOSAVE_STORE_NAME, AUTOSAVE_TIERS_STORE]
        : [AUTOSAVE_STORE_NAME];
      const tx = db.transaction(storeNames, 'readwrite');
      tx.objectStore(AUTOSAVE_STORE_NAME).clear();
      if (hasTiersStore) {
        tx.objectStore(AUTOSAVE_TIERS_STORE).clear();
      }
      tx.oncomplete = () => done();
      tx.onerror = (ev) => {
        try {
          ev?.preventDefault?.();
        } catch {
          // ignore
        }
        if (isClosedIdbError(tx.error)) {
          invalidateAutoSaveDbCache();
        }
        done();
      };
      tx.onabort = (ev) => {
        try {
          ev?.preventDefault?.();
        } catch {
          // ignore
        }
        if (isClosedIdbError(tx.error)) {
          invalidateAutoSaveDbCache();
        }
        done();
      };
    } catch (err) {
      if (isClosedIdbError(err)) {
        invalidateAutoSaveDbCache();
      }
      done();
    }
  });
}

/**
 * Atomic Auto-Save wipe + clean snapshot write:
 * 1) Cancels queued IDB writes & awaits any in-flight write,
 * 2) Clears BOTH localStorage and IndexedDB stores completely,
 * 3) Persists the clean replacement state with an explicit reason (e.g. 'reset_clean' / 'delete_slot_clean')
 *    so reload can never resurrect deleted save data or old sold-out products.
 */
export async function clearAndWriteCleanAutoSave(
  freshState: ArkState,
  reason = 'reset_clean',
): Promise<IndexedDbSaveResult> {
  await clearAutoSaveFromIndexedDb();
  const lsResult = persistState(freshState, { reason, skipIdb: true });
  return saveAutoSaveToIndexedDb(freshState, reason, lsResult.savedAt, {
    immediate: true,
  });
}

export function loadBackupTrackingMeta(): BackupTrackingMeta {
  try {
    const raw = localStorage.getItem(BACKUP_META_STORAGE_KEY);
    if (!raw) return { lastBackupAt: null, lastBackupTurnCount: 0 };
    const parsed = JSON.parse(raw) as Partial<BackupTrackingMeta>;
    return {
      lastBackupAt:
        typeof parsed.lastBackupAt === 'number' &&
        Number.isFinite(parsed.lastBackupAt)
          ? parsed.lastBackupAt
          : null,
      lastBackupTurnCount:
        typeof parsed.lastBackupTurnCount === 'number' &&
        Number.isFinite(parsed.lastBackupTurnCount) &&
        parsed.lastBackupTurnCount >= 0
          ? Math.floor(parsed.lastBackupTurnCount)
          : 0,
    };
  } catch {
    return { lastBackupAt: null, lastBackupTurnCount: 0 };
  }
}

export function saveBackupTrackingMeta(meta: BackupTrackingMeta): void {
  try {
    localStorage.setItem(BACKUP_META_STORAGE_KEY, JSON.stringify(meta));
  } catch {
    // ignore localStorage failure
  }
  void openAutoSaveDb()
    .then((db) => {
      if (!db || !db.objectStoreNames.contains(AUTOSAVE_STORE_NAME)) return;
      try {
        const tx = db.transaction(AUTOSAVE_STORE_NAME, 'readwrite');
        tx.onerror = (ev) => {
          try {
            ev?.preventDefault?.();
          } catch {
            // ignore
          }
          if (isClosedIdbError(tx.error)) {
            invalidateAutoSaveDbCache();
          }
        };
        tx.onabort = (ev) => {
          try {
            ev?.preventDefault?.();
          } catch {
            // ignore
          }
        };
        tx.objectStore(AUTOSAVE_STORE_NAME).put(meta, AUTOSAVE_BACKUP_META_KEY);
      } catch (err) {
        if (isClosedIdbError(err)) {
          invalidateAutoSaveDbCache();
        }
      }
    })
    .catch(() => {
      // ignore IDB write failure
    });
}

export async function loadBackupTrackingMetaFromIndexedDb(): Promise<BackupTrackingMeta | null> {
  const db = await openAutoSaveDb();
  if (!db) return null;
  return new Promise<BackupTrackingMeta | null>((resolve) => {
    let settled = false;
    const safeResolve = (value: BackupTrackingMeta | null) => {
      if (settled) return;
      settled = true;
      resolve(value);
    };
    try {
      if (!db.objectStoreNames.contains(AUTOSAVE_STORE_NAME)) {
        invalidateAutoSaveDbCache();
        safeResolve(null);
        return;
      }
      const tx = db.transaction(AUTOSAVE_STORE_NAME, 'readonly');
      tx.onerror = (ev) => {
        try {
          ev?.preventDefault?.();
        } catch {
          // ignore
        }
        safeResolve(null);
      };
      tx.onabort = (ev) => {
        try {
          ev?.preventDefault?.();
        } catch {
          // ignore
        }
        safeResolve(null);
      };
      const req = tx.objectStore(AUTOSAVE_STORE_NAME).get(AUTOSAVE_BACKUP_META_KEY);
      req.onsuccess = () => {
        try {
          const raw = req.result as Partial<BackupTrackingMeta> | undefined;
          if (!raw || typeof raw !== 'object') {
            safeResolve(null);
            return;
          }
          safeResolve({
            lastBackupAt:
              typeof raw.lastBackupAt === 'number' &&
              Number.isFinite(raw.lastBackupAt)
                ? raw.lastBackupAt
                : null,
            lastBackupTurnCount:
              typeof raw.lastBackupTurnCount === 'number' &&
              Number.isFinite(raw.lastBackupTurnCount) &&
              raw.lastBackupTurnCount >= 0
                ? Math.floor(raw.lastBackupTurnCount)
                : 0,
          });
        } catch {
          safeResolve(null);
        }
      };
      req.onerror = (ev) => {
        try {
          ev?.preventDefault?.();
        } catch {
          // ignore
        }
        safeResolve(null);
      };
    } catch (err) {
      if (isClosedIdbError(err)) {
        invalidateAutoSaveDbCache();
      }
      safeResolve(null);
    }
  });
}

export function markBackupDownloaded(turnCount: number): BackupTrackingMeta {
  const next: BackupTrackingMeta = {
    lastBackupAt: Date.now(),
    lastBackupTurnCount: Math.max(0, Math.floor(turnCount)),
  };
  saveBackupTrackingMeta(next);
  return next;
}

export async function requestPersistentStorage(): Promise<boolean> {
  try {
    if (
      typeof navigator !== 'undefined' &&
      navigator.storage &&
      typeof navigator.storage.persist === 'function'
    ) {
      const already =
        typeof navigator.storage.persisted === 'function'
          ? await navigator.storage.persisted()
          : false;
      if (already) return true;
      return await navigator.storage.persist();
    }
  } catch {
    // ignore unsupported browsers
  }
  return false;
}

export async function detectStorageHealth(options?: {
  hadLocalStorageData?: boolean;
  hadIdbAutoSave?: boolean;
  quotaWarning?: boolean;
  tieredActive?: boolean;
}): Promise<StorageHealthInfo> {
  const env = detectImageSaveEnv();
  let localStorageOk = false;
  try {
    const probeKey = '__ark_lite_storage_probe__';
    localStorage.setItem(probeKey, '1');
    localStorageOk = localStorage.getItem(probeKey) === '1';
    localStorage.removeItem(probeKey);
  } catch {
    localStorageOk = false;
  }

  const db = await openAutoSaveDb();
  const indexedDbOk = Boolean(db);

  let isPersistent = false;
  let usageBytes: number | undefined;
  let quotaBytes: number | undefined;
  let usagePercent: number | undefined;
  try {
    if (typeof navigator !== 'undefined' && navigator.storage) {
      if (typeof navigator.storage.persisted === 'function') {
        isPersistent = await navigator.storage.persisted();
      }
      if (typeof navigator.storage.estimate === 'function') {
        const est = await navigator.storage.estimate();
        if (typeof est.usage === 'number' && Number.isFinite(est.usage)) {
          usageBytes = est.usage;
        }
        if (
          typeof est.quota === 'number' &&
          Number.isFinite(est.quota) &&
          est.quota > 0
        ) {
          quotaBytes = est.quota;
          if (usageBytes !== undefined) {
            usagePercent = Math.min(
              100,
              Math.round((usageBytes / quotaBytes) * 100),
            );
          }
        }
      }
    }
  } catch {
    // ignore unsupported browsers
  }

  const quotaWarning = Boolean(
    options?.quotaWarning || (usagePercent !== undefined && usagePercent >= 90),
  );
  const storageClearedHint = Boolean(
    !options?.hadLocalStorageData &&
      !options?.hadIdbAutoSave &&
      (env.isInIframe || !localStorageOk || !indexedDbOk),
  );
  const tieredActive = Boolean(options?.tieredActive ?? indexedDbOk);

  let hasRestrictionWarning = false;
  let warningTitle = '';
  let warningMessage = '';

  if (!localStorageOk && !indexedDbOk) {
    hasRestrictionWarning = true;
    warningTitle = 'Trình duyệt đang chặn bộ nhớ lưu trữ';
    warningMessage =
      'App không thể tự lưu vào IndexedDB hoặc localStorage (thường gặp ở chế độ ẩn danh hoặc iframe bị khóa). Hãy bấm Sao lưu nhanh (.json) về máy sau mỗi vài lượt để tránh mất tiến trình.';
  } else if (quotaWarning) {
    hasRestrictionWarning = true;
    warningTitle = 'Bộ nhớ trình duyệt gần đầy';
    warningMessage =
      'Dung lượng lưu trữ trình duyệt sắp chạm ngưỡng. Dữ liệu đang chơi vẫn được giữ an toàn — hãy bấm "Tối ưu nhanh" để dọn ảnh rác và tải file backup .json về máy.';
  } else if (!indexedDbOk) {
    hasRestrictionWarning = true;
    warningTitle = 'Bộ nhớ lưu trữ bị giới hạn một phần';
    warningMessage =
      'IndexedDB không khả dụng trên trình duyệt này, dữ liệu chỉ đang lưu tạm trong localStorage. Nên tải file backup .json về máy để phòng trình duyệt tự dọn.';
  } else if (!localStorageOk) {
    // IndexedDB is healthy so auto-restore works reliably without nagging the user
    warningTitle = 'Đang lưu trực tiếp qua IndexedDB';
    warningMessage =
      'localStorage bị hạn chế nhưng dữ liệu vẫn đang tự lưu và tự khôi phục qua IndexedDB phân tầng.';
  }

  return {
    isInIframe: env.isInIframe,
    localStorageOk,
    indexedDbOk,
    isPersistent,
    quotaWarning,
    storageClearedHint,
    hasRestrictionWarning,
    warningTitle,
    warningMessage,
    usageBytes,
    quotaBytes,
    usagePercent,
    tieredActive,
  };
}

function shouldUseSlimLocalStorageCache(state: ArkState): boolean {
  if ((state.turns?.length || 0) > HOT_TURNS_LS_LIMIT + 4) return true;
  if ((state.slots?.length || 0) > 0) return true;
  if (Object.keys(state.companionStories || {}).length > 1) return true;
  if (
    state.lobbyBgDataUrl &&
    state.lobbyBgDataUrl.startsWith('data:image/') &&
    state.lobbyBgDataUrl.length > INLINE_DATA_OFFLOAD_THRESHOLD
  ) {
    return true;
  }

  let inlineMediaBytes = 0;
  for (const p of state.portraitBank?.portraits || []) {
    if (p.imageData?.startsWith('data:image/')) {
      inlineMediaBytes += p.imageData.length;
    }
    if (p.referenceImageData?.startsWith('data:image/')) {
      inlineMediaBytes += p.referenceImageData.length;
    }
    if (inlineMediaBytes > 240_000) return true;
  }
  for (const t of state.turns || []) {
    if (t.storyImageData?.startsWith('data:image/')) {
      inlineMediaBytes += t.storyImageData.length;
    }
    if (t.imageData?.startsWith('data:image/')) {
      inlineMediaBytes += t.imageData.length;
    }
    if (inlineMediaBytes > 240_000) return true;
  }
  const phone = state.showbizPhone;
  if (phone) {
    if (phone.wallpaper?.customImageData?.startsWith('data:image/')) {
      inlineMediaBytes += phone.wallpaper.customImageData.length;
      if (inlineMediaBytes > 240_000) return true;
    }
    for (const post of phone.posts || []) {
      if (post.imageData?.startsWith('data:image/')) {
        inlineMediaBytes += post.imageData.length;
        if (inlineMediaBytes > 240_000) return true;
      }
    }
  }
  return false;
}

function stripHeavyInlineFromTurnForLs(turn: Turn): Turn {
  const cleanSrc = (src: string | undefined): string | undefined => {
    if (!src) return src;
    if (
      src.startsWith('data:image/') &&
      src.length > INLINE_DATA_OFFLOAD_THRESHOLD
    ) {
      return undefined;
    }
    return src;
  };
  const nextStoryImages = Array.isArray(turn.storyImages)
    ? turn.storyImages.map((item) => {
        const cleaned = cleanSrc(item.imageData);
        return cleaned === item.imageData
          ? item
          : { ...item, imageData: cleaned || '' };
      })
    : undefined;
  const nextImageList = Array.isArray(turn.imageList)
    ? turn.imageList
        .map((src) => cleanSrc(src))
        .filter((s): s is string => Boolean(s))
    : undefined;

  return {
    ...turn,
    rawAssistant: undefined,
    storyImageData: cleanSrc(turn.storyImageData),
    ...(nextStoryImages ? { storyImages: nextStoryImages } : {}),
    imageData: cleanSrc(turn.imageData),
    ...(nextImageList ? { imageList: nextImageList } : {}),
  };
}

function buildSlimShowbizPhoneForLs(
  phone: ShowbizPhoneState | undefined,
): ShowbizPhoneState {
  const base = phone || createDefaultShowbizPhoneState();
  const stripHeavyInline = (src?: string): string | undefined => {
    if (!src) return src;
    if (
      src.startsWith('data:image/') &&
      src.length > INLINE_DATA_OFFLOAD_THRESHOLD
    ) {
      return undefined;
    }
    return src;
  };
  const keepCompactThumb = (src?: string): string | undefined => {
    if (!src) return src;
    if (src.startsWith('data:image/') && src.length > 26_000) {
      return undefined;
    }
    return src;
  };
  const compactUndo =
    base.assistantUndoSnapshot &&
    (base.assistantUndoSnapshot.snapshotJson?.length || 0) +
      (base.assistantUndoSnapshot.rootStateSnapshotJson?.length || 0) <=
      260_000
      ? base.assistantUndoSnapshot
      : undefined;
  return {
    ...base,
    // Giữ undo snapshot gọn trong hot-cache localStorage để nút Hoàn tác sống sót sau reload mobile (bản nặng vẫn lưu ở IndexedDB)
    assistantUndoSnapshot: compactUndo,
    customMcAvatarData: stripHeavyInline(base.customMcAvatarData),
    wallpaper: base.wallpaper
      ? {
          ...base.wallpaper,
          customImageData: stripHeavyInline(base.wallpaper.customImageData),
        }
      : undefined,
    contacts: (base.contacts || []).map((c) => ({
      ...c,
      avatarData: stripHeavyInline(c.avatarData),
    })),
    posts: (base.posts || []).map((p) => ({
      ...p,
      authorAvatarData: stripHeavyInline(p.authorAvatarData),
      imageData: stripHeavyInline(p.imageData),
      coverThumbData: keepCompactThumb(p.coverThumbData),
      ...(p.sharedNews
        ? {
            sharedNews: {
              ...p.sharedNews,
              thumbnailData: stripHeavyInline(p.sharedNews.thumbnailData),
            },
          }
        : {}),
    })),
    ...(base.newsArticles
      ? {
          newsArticles: base.newsArticles.map((a) => ({
            ...a,
            thumbnailData: stripHeavyInline(a.thumbnailData),
          })),
        }
      : {}),
    ...(base.trendingVideos
      ? {
          trendingVideos: base.trendingVideos.map((v) => ({
            ...v,
            thumbnailData: stripHeavyInline(v.thumbnailData),
          })),
        }
      : {}),
    ...(base.musicReleases
      ? {
          musicReleases: base.musicReleases.map((r) => ({
            ...r,
            coverAvatarData: stripHeavyInline(r.coverAvatarData),
            coverThumbData: keepCompactThumb(r.coverThumbData),
          })),
        }
      : {}),
    ...(base.distributionHistory
      ? {
          distributionHistory: base.distributionHistory.map((d) => ({
            ...d,
            coverAvatarData: stripHeavyInline(d.coverAvatarData),
            coverThumbData: keepCompactThumb(d.coverThumbData),
          })),
        }
      : {}),
    ...(base.economy?.studioWavFiles
      ? {
          economy: {
            ...base.economy,
            studioWavFiles: base.economy.studioWavFiles.map((w) => ({
              ...w,
              coverAvatarData: stripHeavyInline(w.coverAvatarData),
              coverThumbData: keepCompactThumb(w.coverThumbData),
            })),
          },
        }
      : {}),
  };
}

function buildSlimLocalStoragePayload(
  state: ArkState,
  savedAt: number,
  reason: string,
): Record<string, unknown> {
  const allTurns = state.turns || [];
  const hotStart = Math.max(0, allTurns.length - HOT_TURNS_LS_LIMIT);
  const slimHotTurns = allTurns
    .slice(hotStart)
    .map(stripHeavyInlineFromTurnForLs);

  const storyImageBase = state.storyImage || DEFAULT_STORY_IMAGE_CONFIG;
  const refOnlySamples: Record<string, string> = {};
  for (const [k, v] of Object.entries(
    extractPersistableSampleImages(storyImageBase.sampleImages),
  )) {
    if (!v.startsWith('data:image/')) {
      refOnlySamples[k] = v;
    }
  }
  const { lightBank } = splitHeavyPortraitImages(state.portraitBank);

  const fullCurrentPage = clampPageIndex(state.currentPage, allTurns.length);
  const adjustedCurrentPage = Math.max(0, fullCurrentPage - hotStart);

  return {
    storageTiered: true,
    totalTurnCount: allTurns.length,
    totalSlotCount: (state.slots || []).length,
    autoSavedAt: savedAt,
    autoSaveReason: reason,
    lastActiveView: resolvePersistableActiveView(state),
    player: state.player,
    world: state.world,
    config: state.config,
    tawaPreset: state.tawaPreset,
    context: state.context,
    turns: slimHotTurns,
    currentPage: clampPageIndex(adjustedCurrentPage, slimHotTurns.length),
    fullCurrentPage,
    slots: [],
    checkpoint: null,
    streamEnabled: state.streamEnabled,
    longProseEnabled: Boolean(state.longProseEnabled),
    hideBottomNav: state.hideBottomNav,
    lobbyBgDataUrl:
      state.lobbyBgDataUrl && !state.lobbyBgDataUrl.startsWith('data:image/')
        ? state.lobbyBgDataUrl
        : '',
    storyImage: {
      ...storyImageBase,
      sampleImages: refOnlySamples,
    },
    memory: state.memory || createDefaultMemoryConfig(),
    portraitBank: lightBank,
    showbizPhone: buildSlimShowbizPhoneForLs(state.showbizPhone),
    companions: state.companions || [],
    companionStories: {},
    companionMemories: {},
    companionPortraits: {},
    companionContexts: {},
    companionPhones: {},
    animeJourneyHistory: [],
    activeCompanionId: state.activeCompanionId || '',
    activeStoryCompanionId: state.activeStoryCompanionId ?? null,
    activeSlotId: state.activeSlotId ?? null,
    ...(state.cardVars ? { cardVars: state.cardVars } : {}),
  };
}

export function persistState(
  state: ArkState,
  options?: { reason?: string; skipIdb?: boolean },
): PersistResult {
  const savedAt = Date.now();
  const reason = options?.reason || 'auto';

  let localStorageOk = false;
  let quotaFallback = false;
  let tieredCache = false;
  let lsBytes = 0;
  let error: string | undefined;

  const canUseIdb = typeof indexedDB !== 'undefined';
  const preferSlimTiered = canUseIdb && shouldUseSlimLocalStorageCache(state);

  if (preferSlimTiered) {
    // Proactive tiered mode: write only a compact hot-cache (< 150 KB typically) to localStorage
    // so mobile UI threads never freeze serializing multi-megabyte slots/portraits/old turns,
    // while IndexedDB v2 stores all cold tiers durably.
    tieredCache = true;
    try {
      const slimJson = JSON.stringify(
        buildSlimLocalStoragePayload(state, savedAt, reason),
      );
      localStorage.setItem(STORAGE_KEY, slimJson);
      localStorageOk = true;
      lsBytes = slimJson.length;
    } catch (errSlim) {
      quotaFallback = true;
      // Ultra-minimal pointer fallback so reload still knows to hydrate from IndexedDB
      try {
        const minimalJson = JSON.stringify({
          storageTiered: true,
          autoSavedAt: savedAt,
          autoSaveReason: reason,
          lastActiveView: resolvePersistableActiveView(state),
          activeCompanionId: state.activeCompanionId || '',
          activeStoryCompanionId: state.activeStoryCompanionId ?? null,
          turns: [],
          slots: [],
        });
        localStorage.setItem(STORAGE_KEY, minimalJson);
        localStorageOk = true;
        lsBytes = minimalJson.length;
      } catch (errMin) {
        localStorageOk = false;
        error =
          errMin instanceof Error
            ? errMin.message
            : errSlim instanceof Error
              ? errSlim.message
              : 'localStorage quota exceeded';
      }
    }
  } else {
    const payload = buildPersistPayload(state, savedAt, reason);
    try {
      const fullJson = JSON.stringify(payload);
      if (canUseIdb && fullJson.length > FULL_LS_MAX_CHARS) {
        tieredCache = true;
        const slimJson = JSON.stringify(
          buildSlimLocalStoragePayload(state, savedAt, reason),
        );
        localStorage.setItem(STORAGE_KEY, slimJson);
        localStorageOk = true;
        lsBytes = slimJson.length;
      } else {
        localStorage.setItem(STORAGE_KEY, fullJson);
        localStorageOk = true;
        lsBytes = fullJson.length;
      }
    } catch (err1) {
      quotaFallback = true;
      tieredCache = canUseIdb;
      try {
        const slimJson = JSON.stringify(
          buildSlimLocalStoragePayload(state, savedAt, reason),
        );
        localStorage.setItem(STORAGE_KEY, slimJson);
        localStorageOk = true;
        lsBytes = slimJson.length;
      } catch (err2) {
        localStorageOk = false;
        error =
          err2 instanceof Error
            ? err2.message
            : err1 instanceof Error
              ? err1.message
              : 'localStorage quota exceeded';
      }
    }
  }

  writeLightBootSummary(state, savedAt, reason, tieredCache);

  if (!options?.skipIdb) {
    void saveAutoSaveToIndexedDb(state, reason, savedAt);
  }

  return {
    savedAt,
    localStorageOk,
    quotaFallback,
    tieredCache,
    lsBytes,
    error,
  };
}

export function createDefaultShowbizPhoneState(): ShowbizPhoneState {
  return {
    contacts: [],
    dmThreads: {},
    groups: [],
    posts: [],
    autoSaveNpcMemory: true,
    hideDrama: false,
  };
}

export function sanitizeShowbizPhoneApiConfig(
  raw: unknown,
): ShowbizPhoneApiConfig {
  if (!raw || typeof raw !== 'object') return {};
  const rec = raw as Record<string, unknown>;
  const proxyUrl =
    typeof rec.proxyUrl === 'string' ? rec.proxyUrl.trim().slice(0, 500) : '';
  const proxyKey =
    typeof rec.proxyKey === 'string' ? rec.proxyKey.trim().slice(0, 500) : '';
  const model =
    typeof rec.model === 'string' ? rec.model.trim().slice(0, 160) : '';
  const apiProtocol =
    rec.apiProtocol === 'openai' ||
    rec.apiProtocol === 'auto' ||
    rec.apiProtocol === 'gemini'
      ? rec.apiProtocol
      : '';
  const useServerProxy =
    typeof rec.useServerProxy === 'boolean' ? rec.useServerProxy : undefined;
  return {
    ...(proxyUrl ? { proxyUrl } : {}),
    ...(proxyKey ? { proxyKey } : {}),
    ...(model ? { model } : {}),
    ...(apiProtocol ? { apiProtocol } : {}),
    ...(typeof useServerProxy === 'boolean' ? { useServerProxy } : {}),
  };
}

export function normalizeShowbizPhoneState(raw: unknown): ShowbizPhoneState {
  if (!raw || typeof raw !== 'object') {
    return createDefaultShowbizPhoneState();
  }
  const rec = raw as Record<string, unknown>;
  const now = Date.now();
  const normalizeVisualMeta = (
    rawMeta: unknown,
  ): ShowbizVisualImageMeta | undefined => {
    if (!rawMeta || typeof rawMeta !== 'object') return undefined;
    const m = rawMeta as Record<string, unknown>;
    const clean = (v: unknown, max: number) =>
      typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : undefined;
    const objectType = clean(m.objectType, 80);
    const colors = clean(m.colors, 120);
    const styleOrMaterial = clean(m.styleOrMaterial, 140);
    const keyDetails = clean(m.keyDetails, 240);
    const caption = clean(m.caption, 220);
    const imageRef = clean(m.imageRef, 160);
    if (
      !objectType &&
      !colors &&
      !styleOrMaterial &&
      !keyDetails &&
      !caption &&
      !imageRef
    ) {
      return undefined;
    }
    return {
      ...(objectType ? { objectType } : {}),
      ...(colors ? { colors } : {}),
      ...(styleOrMaterial ? { styleOrMaterial } : {}),
      ...(keyDetails ? { keyDetails } : {}),
      ...(caption ? { caption } : {}),
      ...(imageRef ? { imageRef } : {}),
    };
  };

  // Thu thập tiêu đề bài nhạc / BXH trong save để chặn lọt thành tên liên hệ/tài khoản rác
  const extraWorkTitleKeys = new Set<string>();
  if (Array.isArray(rec.musicReleases)) {
    for (const rel of rec.musicReleases) {
      if (rel && typeof rel === 'object') {
        const t = typeof (rel as Record<string, unknown>).title === 'string'
          ? normalizeStrictDedupKey(String((rel as Record<string, unknown>).title))
          : '';
        if (t && t.length >= 3) extraWorkTitleKeys.add(t);
      }
    }
  }
  if (rec.economy && typeof rec.economy === 'object') {
    const charts = (rec.economy as Record<string, unknown>).musicCharts;
    if (Array.isArray(charts)) {
      for (const board of charts) {
        if (!board || typeof board !== 'object') continue;
        const entries = (board as Record<string, unknown>).entries;
        if (!Array.isArray(entries)) continue;
        for (const e of entries) {
          if (!e || typeof e !== 'object') continue;
          const t = typeof (e as Record<string, unknown>).title === 'string'
            ? normalizeStrictDedupKey(String((e as Record<string, unknown>).title))
            : '';
          if (t && t.length >= 3) extraWorkTitleKeys.add(t);
        }
      }
    }
  }

  // Bảo toàn tên hiển thị / @handle tùy chỉnh của chủ điện thoại
  const protectedSocialKeys = new Set<string>();
  const rawDisplayForProtect =
    typeof rec.customDisplayName === 'string' ? rec.customDisplayName.trim() : '';
  const rawHandleForProtect =
    typeof rec.customHandle === 'string'
      ? rec.customHandle.trim().replace(/^@+/, '')
      : '';
  for (const val of [rawDisplayForProtect, rawHandleForProtect]) {
    const k = normalizeStrictDedupKey(val);
    if (k && k.length >= 2) {
      protectedSocialKeys.add(k);
      protectedSocialKeys.add(k.replace(/\s+/g, ''));
    }
  }

  const isJunkHandleInStorage = (rawHandle?: string): boolean => {
    const text = String(rawHandle || '')
      .trim()
      .replace(/^@+/, '')
      .replace(/[._-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!text) return false;
    const strict = normalizeStrictDedupKey(text);
    const compact = strict.replace(/\s+/g, '');
    if (protectedSocialKeys.has(strict) || protectedSocialKeys.has(compact)) {
      return false;
    }
    return (
      isDateOrTimeJunkName(text) ||
      isTechToolOrPlatformJunkName(text) ||
      isAnimeOrFictionalCharacterName(text) ||
      isStadiumOrVenueJunkName(text) ||
      isSongOrWorkTitleJunkName(text, extraWorkTitleKeys) ||
      isNonPersonCultivationOrWorldTerm(text)
    );
  };

  const contacts: ShowbizPhoneContact[] = Array.isArray(rec.contacts)
    ? rec.contacts
        .map((item, idx): ShowbizPhoneContact | null => {
          if (!item || typeof item !== 'object') return null;
          const c = item as Record<string, unknown>;
          const name = typeof c.name === 'string' ? c.name.trim() : '';
          if (!name) return null;
          const id =
            typeof c.id === 'string' && c.id.trim()
              ? c.id.trim()
              : `sb_c_${idx}_${now}`;
          const handle =
            typeof c.handle === 'string' && c.handle.trim()
              ? c.handle.trim()
              : `@${name
                  .normalize('NFD')
                  .replace(/[\u0300-\u036f]/g, '')
                  .replace(/đ/gi, 'd')
                  .replace(/[^a-zA-Z0-9]+/g, '')
                  .toLowerCase() || `npc${idx + 1}`}`;
          const normalizedHandle = handle.startsWith('@') ? handle : `@${handle}`;
          const isExternalChannel =
            c.contactChannel === 'fan' ||
            c.contactChannel === 'stranger' ||
            c.contactChannel === 'page';

          // Chặn liên hệ rác ngay tại bước chuẩn hóa save (thứ/ngày, sân vận động, anime/hư cấu, công cụ kỹ thuật, bài hát, tu tiên)
          if (
            isShortCodeOrBracketedJunkName(name) ||
            isShowbizStrictNonRealPersonName(name, {
              protectedKeys: protectedSocialKeys,
              extraWorkTitleKeys,
              allowMediaOrFanAccount: isExternalChannel,
            }) ||
            (!isExternalChannel && isNonPersonBrandObjectSongOrMetaName(name)) ||
            isJunkHandleInStorage(normalizedHandle)
          ) {
            return null;
          }

          return {
            id,
            name,
            handle: normalizedHandle,
            role: typeof c.role === 'string' ? c.role.trim() : '',
            bio: typeof c.bio === 'string' ? c.bio.trim() : '',
            avatarData: typeof c.avatarData === 'string' ? c.avatarData : '',
            relation: typeof c.relation === 'string' ? c.relation.trim() : '',
            source: c.source === 'manual' ? 'manual' : 'save_npc',
            ...(c.contactChannel === 'known' ||
            c.contactChannel === 'fan' ||
            c.contactChannel === 'stranger' ||
            c.contactChannel === 'page'
              ? { contactChannel: c.contactChannel }
              : {}),
            ...(typeof c.unreadCount === 'number' &&
            Number.isFinite(c.unreadCount) &&
            c.unreadCount > 0
              ? { unreadCount: Math.min(99, Math.round(c.unreadCount)) }
              : {}),
            verified: Boolean(c.verified),
            ...(typeof c.followers === 'number' &&
            Number.isFinite(c.followers) &&
            c.followers >= 0
              ? { followers: Math.round(c.followers) }
              : {}),
            ...(typeof c.followerDelta === 'number' &&
            Number.isFinite(c.followerDelta) &&
            c.followerDelta !== 0
              ? { followerDelta: Math.round(c.followerDelta) }
              : {}),
            ...(typeof c.followerEventReason === 'string' &&
            c.followerEventReason.trim()
              ? { followerEventReason: c.followerEventReason.trim().slice(0, 140) }
              : {}),
            ...(typeof c.followerUpdatedAt === 'number' &&
            Number.isFinite(c.followerUpdatedAt)
              ? { followerUpdatedAt: c.followerUpdatedAt }
              : {}),
            ...(Array.isArray(c.appliedFollowerEventIds)
              ? {
                  appliedFollowerEventIds: Array.from(
                    new Set(
                      c.appliedFollowerEventIds
                        .map((id) => (typeof id === 'string' ? id.trim() : ''))
                        .filter(Boolean),
                    ),
                  ).slice(-30),
                }
              : {}),
            addedAt:
              typeof c.addedAt === 'number' && Number.isFinite(c.addedAt)
                ? c.addedAt
                : now,
            lastActiveAt:
              typeof c.lastActiveAt === 'number' &&
              Number.isFinite(c.lastActiveAt)
                ? c.lastActiveAt
                : undefined,
            memoryNotes: Array.isArray(c.memoryNotes)
              ? c.memoryNotes
                  .map((n) => (typeof n === 'string' ? n.trim() : ''))
                  .filter(Boolean)
                  .slice(-20)
              : undefined,
            lastMemorySavedAt:
              typeof c.lastMemorySavedAt === 'number' &&
              Number.isFinite(c.lastMemorySavedAt)
                ? c.lastMemorySavedAt
                : undefined,
          };
        })
        .filter((x): x is ShowbizPhoneContact => Boolean(x))
    : [];

  const validContactIds = new Set(contacts.map((c) => c.id));

  const normalizeMessages = (arr: unknown): ShowbizPhoneMessage[] =>
    Array.isArray(arr)
      ? arr
          .map((m, idx): ShowbizPhoneMessage | null => {
            if (!m || typeof m !== 'object') return null;
            const msg = m as Record<string, unknown>;
            const text = typeof msg.text === 'string' ? msg.text.trim() : '';
            if (!text) return null;
            return {
              id:
                typeof msg.id === 'string' && msg.id.trim()
                  ? msg.id.trim()
                  : `sb_m_${idx}_${now}`,
              senderId:
                typeof msg.senderId === 'string' && msg.senderId.trim()
                  ? msg.senderId.trim()
                  : msg.isMc
                    ? 'mc'
                    : 'npc',
              senderName:
                typeof msg.senderName === 'string' && msg.senderName.trim()
                  ? msg.senderName.trim()
                  : msg.isMc
                    ? 'Bạn'
                    : 'NPC',
              text,
              createdAt:
                typeof msg.createdAt === 'number' &&
                Number.isFinite(msg.createdAt)
                  ? msg.createdAt
                  : now,
              isMc: Boolean(msg.isMc || msg.senderId === 'mc'),
              ...(msg.liked ? { liked: true } : {}),
              ...(msg.liked &&
              typeof msg.likedAt === 'number' &&
              Number.isFinite(msg.likedAt)
                ? { likedAt: msg.likedAt }
                : {}),
              ...(msg.incomingSource === 'friend' ||
              msg.incomingSource === 'npc' ||
              msg.incomingSource === 'friend_group' ||
              msg.incomingSource === 'family_group' ||
              msg.incomingSource === 'fan' ||
              msg.incomingSource === 'stranger' ||
              msg.incomingSource === 'page'
                ? { incomingSource: msg.incomingSource }
                : {}),
              ...(msg.isSystemNotice ? { isSystemNotice: true } : {}),
              ...(msg.deliveryMode === 'normal' ||
              msg.deliveryMode === 'delayed' ||
              msg.deliveryMode === 'no_reply' ||
              msg.deliveryMode === 'proxy_reply'
                ? { deliveryMode: msg.deliveryMode }
                : {}),
              ...(typeof msg.deliveryNote === 'string' && msg.deliveryNote.trim()
                ? { deliveryNote: msg.deliveryNote.trim().slice(0, 140) }
                : {}),
              ...(typeof msg.proxySenderName === 'string' &&
              msg.proxySenderName.trim()
                ? { proxySenderName: msg.proxySenderName.trim().slice(0, 80) }
                : {}),
              ...(typeof msg.seenAt === 'number' && Number.isFinite(msg.seenAt)
                ? { seenAt: msg.seenAt }
                : {}),
              ...(msg.seenOnly ? { seenOnly: true } : {}),
              ...(typeof msg.storyClockMinutes === 'number' &&
              Number.isFinite(msg.storyClockMinutes)
                ? { storyClockMinutes: Math.trunc(msg.storyClockMinutes) }
                : {}),
              ...(typeof msg.storyDateLabel === 'string' && msg.storyDateLabel.trim()
                ? { storyDateLabel: msg.storyDateLabel.trim().slice(0, 48) }
                : {}),
            };
          })
          .filter((x): x is ShowbizPhoneMessage => Boolean(x))
      : [];

  const dmThreads: Record<string, ShowbizPhoneMessage[]> = {};
  if (rec.dmThreads && typeof rec.dmThreads === 'object') {
    for (const [contactId, rawMsgs] of Object.entries(
      rec.dmThreads as Record<string, unknown>,
    )) {
      if (!contactId.trim()) continue;
      if (contacts.length > 0 && !validContactIds.has(contactId)) continue;
      dmThreads[contactId] = normalizeMessages(rawMsgs).slice(-120);
    }
  }

  const groups: ShowbizPhoneGroup[] = Array.isArray(rec.groups)
    ? rec.groups
        .map((g, idx): ShowbizPhoneGroup | null => {
          if (!g || typeof g !== 'object') return null;
          const grp = g as Record<string, unknown>;
          const name = typeof grp.name === 'string' ? grp.name.trim() : '';
          if (!name) return null;
          const memberIds = Array.isArray(grp.memberIds)
            ? Array.from(
                new Set(
                  grp.memberIds
                    .map((id) => (typeof id === 'string' ? id.trim() : ''))
                    .filter((id) => Boolean(id) && validContactIds.has(id)),
                ),
              )
            : [];
          return {
            id:
              typeof grp.id === 'string' && grp.id.trim()
                ? grp.id.trim()
                : `sb_g_${idx}_${now}`,
            name,
            topic: typeof grp.topic === 'string' ? grp.topic.trim() : '',
            memberIds,
            messages: normalizeMessages(grp.messages).slice(-140),
            createdAt:
              typeof grp.createdAt === 'number' && Number.isFinite(grp.createdAt)
                ? grp.createdAt
                : now,
            updatedAt:
              typeof grp.updatedAt === 'number' && Number.isFinite(grp.updatedAt)
                ? grp.updatedAt
                : now,
            lastMemorySavedAt:
              typeof grp.lastMemorySavedAt === 'number' &&
              Number.isFinite(grp.lastMemorySavedAt)
                ? grp.lastMemorySavedAt
                : undefined,
            ...(grp.groupCategory === 'friends' ||
            grp.groupCategory === 'family' ||
            grp.groupCategory === 'work' ||
            grp.groupCategory === 'other'
              ? { groupCategory: grp.groupCategory }
              : {}),
            ...(typeof grp.unreadCount === 'number' &&
            Number.isFinite(grp.unreadCount) &&
            grp.unreadCount > 0
              ? { unreadCount: Math.min(99, Math.round(grp.unreadCount)) }
              : {}),
          };
        })
        .filter((x): x is ShowbizPhoneGroup => Boolean(x))
    : [];

  const VALID_ACCOUNT_TYPES = new Set([
    'artist',
    'celebrity',
    'gossip',
    'media',
    'paparazzi',
    'fanpage',
    'brand',
    'user',
    'npc',
  ]);
  const VALID_COMMENT_GROUPS = new Set([
    'fan',
    'netizen',
    'media',
    'paparazzi',
    'brand',
    'npc',
    'mc',
  ]);
  const MEDIA_OR_FAN_POST_TYPES = new Set([
    'media',
    'gossip',
    'paparazzi',
    'fanpage',
    'brand',
  ]);
  const MEDIA_OR_FAN_COMMENT_GROUPS = new Set([
    'fan',
    'netizen',
    'media',
    'paparazzi',
    'brand',
  ]);

  const VALID_PHOTO_FRAME_STYLES = new Set([
    'mirror_selfie',
    'cafe_street',
    'backstage_ootd',
    'studio_snippet',
    'supercar_streetwear',
    'tour_schedule',
  ]);
  const VALID_SHARED_NEWS_CATS = new Set([
    'drama',
    'interview',
    'music',
    'fashion',
    'industry',
  ]);

  const normalizeSingleShowbizPost = (
    p: unknown,
    idx: number,
  ): ShowbizPhonePost | null => {
    if (!p || typeof p !== 'object') return null;
    const post = p as Record<string, unknown>;
    const content = typeof post.content === 'string' ? post.content.trim() : '';
    const imageData =
      typeof post.imageData === 'string' ? post.imageData.trim() : '';

    let sharedNews: ShowbizPhonePost['sharedNews'];
    if (post.sharedNews && typeof post.sharedNews === 'object') {
      const sn = post.sharedNews as Record<string, unknown>;
      const headline =
        typeof sn.headline === 'string' ? sn.headline.trim().slice(0, 180) : '';
      if (headline) {
        const rawCat =
          typeof sn.category === 'string' ? sn.category.trim().toLowerCase() : 'music';
        sharedNews = {
          articleId:
            typeof sn.articleId === 'string' && sn.articleId.trim()
              ? sn.articleId.trim().slice(0, 80)
              : `shared_news_${idx}_${now}`,
          headline,
          ...(typeof sn.subheadline === 'string' && sn.subheadline.trim()
            ? { subheadline: sn.subheadline.trim().slice(0, 240) }
            : {}),
          sourceOutlet:
            typeof sn.sourceOutlet === 'string' && sn.sourceOutlet.trim()
              ? sn.sourceOutlet.trim().slice(0, 64)
              : 'Showbiz Daily',
          category: (VALID_SHARED_NEWS_CATS.has(rawCat)
            ? rawCat
            : 'music') as ShowbizNewsCategory,
          publishedLabel:
            typeof sn.publishedLabel === 'string' && sn.publishedLabel.trim()
              ? sn.publishedLabel.trim().slice(0, 48)
              : 'Vừa đăng',
          ...(typeof sn.accentGradient === 'string' && sn.accentGradient.trim()
            ? { accentGradient: sn.accentGradient.trim().slice(0, 160) }
            : {}),
          ...(typeof sn.thumbnailData === 'string' && sn.thumbnailData.trim()
            ? { thumbnailData: sn.thumbnailData.trim() }
            : {}),
        };
      }
    }

    let photoFrame: ShowbizPhonePost['photoFrame'];
    if (post.photoFrame && typeof post.photoFrame === 'object') {
      const pf = post.photoFrame as Record<string, unknown>;
      const title =
        typeof pf.title === 'string' ? pf.title.trim().slice(0, 100) : '';
      const sceneDescription =
        typeof pf.sceneDescription === 'string'
          ? pf.sceneDescription.trim().slice(0, 260)
          : '';
      if (title || sceneDescription) {
        const rawStyle =
          typeof pf.style === 'string' ? pf.style.trim() : 'cafe_street';
        photoFrame = {
          style: (VALID_PHOTO_FRAME_STYLES.has(rawStyle)
            ? rawStyle
            : 'cafe_street') as NonNullable<ShowbizPhonePost['photoFrame']>['style'],
          title: title || 'Khoảnh khắc hậu trường',
          sceneDescription: sceneDescription || title,
          ...(typeof pf.moodTag === 'string' && pf.moodTag.trim()
            ? { moodTag: pf.moodTag.trim().slice(0, 40) }
            : {}),
          ...(typeof pf.accentGradient === 'string' && pf.accentGradient.trim()
            ? { accentGradient: pf.accentGradient.trim().slice(0, 160) }
            : {}),
        };
      }
    }

    if (!content && !imageData && !sharedNews && !photoFrame) return null;

    const isMcPost = Boolean(post.isMc || post.authorId === 'mc');
    const rawAccountType =
      typeof post.authorType === 'string'
        ? post.authorType.trim().toLowerCase()
        : '';
    const authorType = VALID_ACCOUNT_TYPES.has(rawAccountType)
      ? (rawAccountType as ShowbizPhonePost['authorType'])
      : undefined;
    const postAuthorName =
      typeof post.authorName === 'string' && post.authorName.trim()
        ? post.authorName.trim()
        : 'Ẩn danh';
    const postAuthorHandle =
      typeof post.authorHandle === 'string' && post.authorHandle.trim()
        ? post.authorHandle.trim()
        : '@user';

    if (
      !isMcPost &&
      (isShortCodeOrBracketedJunkName(postAuthorName) ||
        isShowbizStrictNonRealPersonName(postAuthorName, {
          protectedKeys: protectedSocialKeys,
          extraWorkTitleKeys,
          allowMediaOrFanAccount: MEDIA_OR_FAN_POST_TYPES.has(rawAccountType),
        }) ||
        isJunkHandleInStorage(postAuthorHandle))
    ) {
      return null;
    }

    const comments: ShowbizPhoneComment[] = Array.isArray(post.comments)
      ? post.comments
          .map((cm, cIdx): ShowbizPhoneComment | null => {
            if (!cm || typeof cm !== 'object') return null;
            const cObj = cm as Record<string, unknown>;
            const text =
              typeof cObj.text === 'string' ? cObj.text.trim() : '';
            if (!text) return null;
            const isMcComment = Boolean(cObj.isMc || cObj.authorId === 'mc');
            const rawGroup =
              typeof cObj.authorGroup === 'string'
                ? cObj.authorGroup.trim().toLowerCase()
                : '';
            const authorGroup = VALID_COMMENT_GROUPS.has(rawGroup)
              ? (rawGroup as ShowbizPhoneComment['authorGroup'])
              : undefined;
            const cmAuthorName =
              typeof cObj.authorName === 'string' &&
              cObj.authorName.trim()
                ? cObj.authorName.trim()
                : 'Ẩn danh';
            const cmAuthorHandle =
              typeof cObj.authorHandle === 'string'
                ? cObj.authorHandle.trim()
                : undefined;

            if (
              !isMcComment &&
              (isShortCodeOrBracketedJunkName(cmAuthorName) ||
                isShowbizStrictNonRealPersonName(cmAuthorName, {
                  protectedKeys: protectedSocialKeys,
                  extraWorkTitleKeys,
                  allowMediaOrFanAccount:
                    MEDIA_OR_FAN_COMMENT_GROUPS.has(rawGroup),
                }) ||
                isJunkHandleInStorage(cmAuthorHandle))
            ) {
              return null;
            }

            return {
              id:
                typeof cObj.id === 'string' && cObj.id.trim()
                  ? cObj.id.trim()
                  : `sb_cm_${cIdx}_${now}`,
              authorId:
                typeof cObj.authorId === 'string' && cObj.authorId.trim()
                  ? cObj.authorId.trim()
                  : isMcComment
                    ? 'mc'
                    : 'npc',
              authorName: cmAuthorName,
              authorHandle: cmAuthorHandle,
              authorGroup,
              authorBadge:
                typeof cObj.authorBadge === 'string' &&
                cObj.authorBadge.trim()
                  ? cObj.authorBadge.trim()
                  : undefined,
              likes:
                typeof cObj.likes === 'number' &&
                Number.isFinite(cObj.likes)
                  ? Math.max(0, Math.round(cObj.likes))
                  : undefined,
              text,
              createdAt:
                typeof cObj.createdAt === 'number' &&
                Number.isFinite(cObj.createdAt)
                  ? cObj.createdAt
                  : now,
              isMc: isMcComment,
              ...(typeof cObj.replyToCommentId === 'string' &&
              cObj.replyToCommentId.trim()
                ? { replyToCommentId: cObj.replyToCommentId.trim().slice(0, 120) }
                : {}),
              ...(typeof cObj.replyToAuthorName === 'string' &&
              cObj.replyToAuthorName.trim()
                ? { replyToAuthorName: cObj.replyToAuthorName.trim().slice(0, 64) }
                : {}),
              ...(typeof cObj.replyToHandle === 'string' &&
              cObj.replyToHandle.trim()
                ? { replyToHandle: cObj.replyToHandle.trim().slice(0, 48) }
                : {}),
            };
          })
          .filter((x): x is ShowbizPhoneComment => Boolean(x))
      : [];

    return {
      id:
        typeof post.id === 'string' && post.id.trim()
          ? post.id.trim()
          : `sb_p_${idx}_${now}`,
      authorId:
        typeof post.authorId === 'string' && post.authorId.trim()
          ? post.authorId.trim()
          : isMcPost
            ? 'mc'
            : 'npc',
      authorName: postAuthorName,
      authorHandle: postAuthorHandle,
      authorRole:
        typeof post.authorRole === 'string' ? post.authorRole.trim() : '',
      authorType,
      authorAvatarData:
        typeof post.authorAvatarData === 'string'
          ? post.authorAvatarData
          : '',
      verified: Boolean(post.verified),
      ...(typeof post.authorFollowers === 'number' &&
      Number.isFinite(post.authorFollowers) &&
      post.authorFollowers >= 0
        ? { authorFollowers: Math.round(post.authorFollowers) }
        : {}),
      ...(typeof post.authorFollowerDelta === 'number' &&
      Number.isFinite(post.authorFollowerDelta) &&
      post.authorFollowerDelta !== 0
        ? { authorFollowerDelta: Math.round(post.authorFollowerDelta) }
        : {}),
      isMc: isMcPost,
      content,
      ...(imageData ? { imageData } : {}),
      ...(typeof post.coverThumbData === 'string' && post.coverThumbData.trim()
        ? { coverThumbData: post.coverThumbData.trim() }
        : {}),
      ...(typeof post.imageCaption === 'string' && post.imageCaption.trim()
        ? { imageCaption: post.imageCaption.trim() }
        : {}),
      ...(() => {
        const meta = normalizeVisualMeta(post.imageMeta);
        return meta ? { imageMeta: meta } : {};
      })(),
      ...(typeof post.imageUpdatedAt === 'number' &&
      Number.isFinite(post.imageUpdatedAt)
        ? { imageUpdatedAt: post.imageUpdatedAt }
        : {}),
      locationTag:
        typeof post.locationTag === 'string'
          ? post.locationTag.trim()
          : '',
      hashtags: Array.isArray(post.hashtags)
        ? post.hashtags
            .map((h) => (typeof h === 'string' ? h.trim() : ''))
            .filter(Boolean)
            .slice(0, 8)
        : [],
      ...(sharedNews ? { sharedNews } : {}),
      ...(photoFrame ? { photoFrame } : {}),
      likes:
        typeof post.likes === 'number' && Number.isFinite(post.likes)
          ? Math.max(0, Math.round(post.likes))
          : 0,
      likedByMc: Boolean(post.likedByMc),
      shares:
        typeof post.shares === 'number' && Number.isFinite(post.shares)
          ? Math.max(0, Math.round(post.shares))
          : 0,
      sharedByMc: Boolean(post.sharedByMc),
      comments,
      createdAt:
        typeof post.createdAt === 'number' &&
        Number.isFinite(post.createdAt)
          ? post.createdAt
          : now,
      lastRefreshedAt:
        typeof post.lastRefreshedAt === 'number' &&
        Number.isFinite(post.lastRefreshedAt)
          ? post.lastRefreshedAt
          : undefined,
      bridgedToStoryAt:
        typeof post.bridgedToStoryAt === 'number' &&
        Number.isFinite(post.bridgedToStoryAt)
          ? post.bridgedToStoryAt
          : undefined,
      ...(typeof post.isDrama === 'boolean'
        ? { isDrama: post.isDrama }
        : {}),
      ...(typeof post.unreadCommentCount === 'number' &&
      Number.isFinite(post.unreadCommentCount) &&
      post.unreadCommentCount > 0
        ? { unreadCommentCount: Math.min(99, Math.round(post.unreadCommentCount)) }
        : {}),
      ...(typeof post.storyClockMinutes === 'number' &&
      Number.isFinite(post.storyClockMinutes)
        ? { storyClockMinutes: Math.trunc(post.storyClockMinutes) }
        : {}),
      ...(typeof post.storyDateLabel === 'string' && post.storyDateLabel.trim()
        ? { storyDateLabel: post.storyDateLabel.trim().slice(0, 48) }
        : {}),
      ...(typeof post.storyDayKey === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(post.storyDayKey.trim())
        ? { storyDayKey: post.storyDayKey.trim() }
        : {}),
    };
  };

  const posts: ShowbizPhonePost[] = Array.isArray(rec.posts)
    ? rec.posts
        .map((p, idx) => normalizeSingleShowbizPost(p, idx))
        .filter((x): x is ShowbizPhonePost => Boolean(x))
        .slice(0, 80)
    : [];

  let artistProfilePosts: Record<string, ShowbizPhonePost[]> | undefined;
  if (rec.artistProfilePosts && typeof rec.artistProfilePosts === 'object') {
    const map: Record<string, ShowbizPhonePost[]> = {};
    const entries = Object.entries(
      rec.artistProfilePosts as Record<string, unknown>,
    ).slice(0, 120);
    for (const [artistKey, rawList] of entries) {
      const cleanKey = artistKey.trim().toLowerCase().slice(0, 90);
      if (!cleanKey || !Array.isArray(rawList)) continue;
      const cleanedList = rawList
        .map((p, idx) => normalizeSingleShowbizPost(p, idx))
        .filter((x): x is ShowbizPhonePost => Boolean(x))
        .slice(0, 12);
      if (cleanedList.length > 0) {
        map[cleanKey] = cleanedList;
      }
    }
    if (Object.keys(map).length > 0) {
      artistProfilePosts = map;
    }
  }

  const isSafeAvatarValue = (val: unknown): val is string => {
    if (typeof val !== 'string') return false;
    const trimmed = val.trim();
    if (!trimmed || trimmed.length > 220_000) return false;
    return (
      trimmed.startsWith('https://') ||
      trimmed.startsWith('http://') ||
      trimmed.startsWith('data:image/') ||
      trimmed.startsWith('idb-media://')
    );
  };

  const customMcAvatarData = isSafeAvatarValue(rec.customMcAvatarData)
    ? rec.customMcAvatarData.trim()
    : undefined;

  let artistAvatarUrls: Record<string, string> | undefined;
  if (rec.artistAvatarUrls && typeof rec.artistAvatarUrls === 'object') {
    const map: Record<string, string> = {};
    const entries = Object.entries(
      rec.artistAvatarUrls as Record<string, unknown>,
    ).slice(0, 260);
    for (const [artistKey, rawVal] of entries) {
      const cleanKey = artistKey.trim().toLowerCase().slice(0, 90);
      if (!cleanKey || !isSafeAvatarValue(rawVal)) continue;
      map[cleanKey] = rawVal.trim();
    }
    if (Object.keys(map).length > 0) {
      artistAvatarUrls = map;
    }
  }

  const rawCustomDisplayName =
    typeof rec.customDisplayName === 'string'
      ? rec.customDisplayName
          .replace(/[\r\n\t]+/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 48)
      : '';
  const rawCustomHandleSlug =
    typeof rec.customHandle === 'string'
      ? rec.customHandle
          .trim()
          .replace(/^@+/, '')
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/đ/gi, 'd')
          .toLowerCase()
          .replace(/[^a-z0-9._]+/g, '')
          .replace(/\.{2,}/g, '.')
          .replace(/^\.+|\.+$/g, '')
          .slice(0, 30)
      : '';
  const customHandle = rawCustomHandleSlug ? `@${rawCustomHandleSlug}` : '';

  const VALID_WALLPAPER_THEMES = new Set<string>([
    'dawn_rooftop',
    'daylight_studio',
    'golden_sunset',
    'seoul_neon',
    'midnight_velvet',
    'concert_spotlight',
    'drama_storm',
    'luxury_champagne',
  ]);

  let wallpaper: ShowbizWallpaperConfig | undefined;
  if (rec.wallpaper && typeof rec.wallpaper === 'object') {
    const wp = rec.wallpaper as Record<string, unknown>;
    const rawMode =
      wp.mode === 'preset' || wp.mode === 'custom' ? wp.mode : 'auto';
    const presetId =
      typeof wp.presetId === 'string' && VALID_WALLPAPER_THEMES.has(wp.presetId)
        ? (wp.presetId as ShowbizWallpaperThemeId)
        : undefined;
    const customImageData =
      typeof wp.customImageData === 'string' && wp.customImageData.trim()
        ? wp.customImageData.trim()
        : undefined;
    const lastAutoThemeId =
      typeof wp.lastAutoThemeId === 'string' &&
      VALID_WALLPAPER_THEMES.has(wp.lastAutoThemeId)
        ? (wp.lastAutoThemeId as ShowbizWallpaperThemeId)
        : undefined;
    wallpaper = {
      mode: rawMode === 'custom' && !customImageData ? 'auto' : rawMode,
      ...(presetId ? { presetId } : {}),
      ...(customImageData ? { customImageData } : {}),
      ...(typeof wp.locked === 'boolean' ? { locked: wp.locked } : {}),
      ...(lastAutoThemeId ? { lastAutoThemeId } : {}),
      ...(typeof wp.lastAutoReason === 'string' && wp.lastAutoReason.trim()
        ? { lastAutoReason: wp.lastAutoReason.trim().slice(0, 140) }
        : {}),
    };
  }

  const normalizeChartList = (
    rawList: unknown,
    board: ShowbizMusicChartBoard,
  ): ShowbizMusicChartEntry[] => {
    if (!Array.isArray(rawList)) return [];
    return rawList
      .map((item, idx): ShowbizMusicChartEntry | null => {
        if (!item || typeof item !== 'object') return null;
        const e = item as Record<string, unknown>;
        const title = typeof e.title === 'string' ? e.title.trim().slice(0, 90) : '';
        const artist =
          typeof e.artist === 'string' ? e.artist.trim().slice(0, 72) : '';
        if (!title || !artist) return null;
        const rank =
          typeof e.rank === 'number' && Number.isFinite(e.rank)
            ? Math.max(1, Math.min(100, Math.round(e.rank)))
            : idx + 1;
        const prevRank =
          typeof e.prevRank === 'number' && Number.isFinite(e.prevRank)
            ? Math.max(1, Math.min(100, Math.round(e.prevRank)))
            : rank;
        const peakRank =
          typeof e.peakRank === 'number' && Number.isFinite(e.peakRank)
            ? Math.max(1, Math.min(rank, Math.round(e.peakRank)))
            : Math.min(rank, prevRank);
        return {
          id:
            typeof e.id === 'string' && e.id.trim()
              ? e.id.trim()
              : `${board}_${idx + 1}`,
          board,
          rank,
          prevRank,
          peakRank,
          weeksOnChart:
            typeof e.weeksOnChart === 'number' && Number.isFinite(e.weeksOnChart)
              ? Math.max(1, Math.round(e.weeksOnChart))
              : 1,
          title,
          artist,
          ...(e.isStoryArtist ? { isStoryArtist: true } : {}),
          ...(e.isMcTrack ? { isMcTrack: true } : {}),
          ...(typeof e.contactId === 'string' && e.contactId.trim()
            ? { contactId: e.contactId.trim() }
            : {}),
          streamsLabel:
            typeof e.streamsLabel === 'string' && e.streamsLabel.trim()
              ? e.streamsLabel.trim().slice(0, 40)
              : '—',
          trendScore:
            typeof e.trendScore === 'number' && Number.isFinite(e.trendScore)
              ? Math.max(0, Math.round(e.trendScore))
              : 50,
          ...(typeof e.storyNote === 'string' && e.storyNote.trim()
            ? { storyNote: e.storyNote.trim().slice(0, 120) }
            : {}),
          ...(typeof e.coverUrl === 'string' &&
          (e.coverUrl.trim().startsWith('https://') ||
            e.coverUrl.trim().startsWith('http://') ||
            e.coverUrl.trim().startsWith('data:image/') ||
            e.coverUrl.trim().startsWith('idb-media://'))
            ? { coverUrl: e.coverUrl.trim().slice(0, 1500) }
            : {}),
          ...(typeof e.coverAvatarData === 'string' && e.coverAvatarData.trim()
            ? { coverAvatarData: e.coverAvatarData.trim() }
            : {}),
          ...(typeof e.coverThumbData === 'string' && e.coverThumbData.trim()
            ? { coverThumbData: e.coverThumbData.trim() }
            : {}),
          ...(typeof e.coverDescription === 'string' && e.coverDescription.trim()
            ? { coverDescription: e.coverDescription.trim().slice(0, 420) }
            : {}),
          ...(() => {
            const cm = normalizeVisualMeta(e.coverMeta);
            return cm ? { coverMeta: cm } : {};
          })(),
          ...(typeof e.featuringArtist === 'string' && e.featuringArtist.trim()
            ? { featuringArtist: e.featuringArtist.trim().slice(0, 80) }
            : {}),
          ...(typeof e.releaseId === 'string' && e.releaseId.trim()
            ? { releaseId: e.releaseId.trim().slice(0, 80) }
            : {}),
          ...(typeof e.trackId === 'string' && e.trackId.trim()
            ? { trackId: e.trackId.trim().slice(0, 80) }
            : {}),
          ...(typeof e.parentReleaseTitle === 'string' &&
          e.parentReleaseTitle.trim()
            ? { parentReleaseTitle: e.parentReleaseTitle.trim().slice(0, 110) }
            : {}),
          ...(typeof e.trackCount === 'number' &&
          Number.isFinite(e.trackCount) &&
          e.trackCount >= 1
            ? { trackCount: Math.min(60, Math.round(e.trackCount)) }
            : {}),
          ...(typeof e.releaseType === 'string' &&
          ['single', 'mv', 'demo', 'live', 'ep', 'mixtape', 'album'].includes(
            e.releaseType,
          )
            ? { releaseType: e.releaseType as ShowbizMusicReleaseType }
            : {}),
          ...(typeof e.dailyStreams === 'number' &&
          Number.isFinite(e.dailyStreams) &&
          e.dailyStreams >= 0
            ? { dailyStreams: Math.round(e.dailyStreams) }
            : {}),
          ...(typeof e.prevDailyStreams === 'number' &&
          Number.isFinite(e.prevDailyStreams) &&
          e.prevDailyStreams >= 0
            ? { prevDailyStreams: Math.round(e.prevDailyStreams) }
            : {}),
          ...(typeof e.streamDelta === 'number' &&
          Number.isFinite(e.streamDelta)
            ? { streamDelta: Math.round(e.streamDelta) }
            : {}),
          ...(typeof e.streamDeltaPct === 'number' &&
          Number.isFinite(e.streamDeltaPct)
            ? { streamDeltaPct: Number(e.streamDeltaPct.toFixed(1)) }
            : {}),
          ...(typeof e.daysOnChart === 'number' &&
          Number.isFinite(e.daysOnChart) &&
          e.daysOnChart >= 1
            ? { daysOnChart: Math.round(e.daysOnChart) }
            : {}),
          ...(Array.isArray(e.streamHistory)
            ? (() => {
                const hist = e.streamHistory
                  .filter((n): n is number => typeof n === 'number' && Number.isFinite(n) && n >= 0)
                  .map((n) => Math.round(n))
                  .slice(-8);
                return hist.length > 0 ? { streamHistory: hist } : {};
              })()
            : {}),
          ...(typeof e.lastCycleLabel === 'string' && e.lastCycleLabel.trim()
            ? { lastCycleLabel: e.lastCycleLabel.trim().slice(0, 80) }
            : {}),
        };
      })
      .filter((x): x is ShowbizMusicChartEntry => Boolean(x))
      .slice(0, 100);
  };

  let economy: ShowbizEconomyState | undefined;
  if (rec.economy && typeof rec.economy === 'object') {
    const eco = rec.economy as Record<string, unknown>;
    const billboard = normalizeChartList(eco.billboard, 'billboard');
    const billboardDaily = normalizeChartList(
      eco.billboardDaily,
      'billboard_daily',
    );
    const melon = normalizeChartList(eco.melon, 'melon');
    const albums = normalizeChartList(eco.albums, 'albums');
    const marketAssets: ShowbizMarketAsset[] = Array.isArray(eco.marketAssets)
      ? eco.marketAssets
          .map((item, idx): ShowbizMarketAsset | null => {
            if (!item || typeof item !== 'object') return null;
            const a = item as Record<string, unknown>;
            const symbol =
              typeof a.symbol === 'string'
                ? a.symbol.trim().toUpperCase().slice(0, 14)
                : '';
            const name =
              typeof a.name === 'string' ? a.name.trim().slice(0, 64) : '';
            if (!symbol || !name) return null;
            const kind: ShowbizMarketAssetKind =
              a.kind === 'crypto' ? 'crypto' : 'stock';
            const priceUsd =
              typeof a.priceUsd === 'number' &&
              Number.isFinite(a.priceUsd) &&
              a.priceUsd > 0
                ? Number(a.priceUsd.toFixed(a.priceUsd >= 10 ? 2 : 4))
                : 10;
            const prevPriceUsd =
              typeof a.prevPriceUsd === 'number' &&
              Number.isFinite(a.prevPriceUsd) &&
              a.prevPriceUsd > 0
                ? Number(a.prevPriceUsd.toFixed(a.prevPriceUsd >= 10 ? 2 : 4))
                : priceUsd;
            const changePct =
              typeof a.changePct === 'number' && Number.isFinite(a.changePct)
                ? Number(a.changePct.toFixed(2))
                : Number((((priceUsd - prevPriceUsd) / prevPriceUsd) * 100).toFixed(2));
            const history = Array.isArray(a.history)
              ? a.history
                  .filter(
                    (n): n is number =>
                      typeof n === 'number' && Number.isFinite(n) && n > 0,
                  )
                  .slice(-12)
              : [prevPriceUsd, priceUsd];
            return {
              id:
                typeof a.id === 'string' && a.id.trim()
                  ? a.id.trim()
                  : `asset_${symbol.toLowerCase()}_${idx}`,
              symbol,
              name,
              kind,
              sector:
                typeof a.sector === 'string' && a.sector.trim()
                  ? a.sector.trim().slice(0, 40)
                  : kind === 'crypto'
                    ? 'Crypto'
                    : 'Giải trí',
              priceUsd,
              prevPriceUsd,
              changePct,
              history: history.length >= 2 ? history : [prevPriceUsd, priceUsd],
              ...(typeof a.storyDriver === 'string' && a.storyDriver.trim()
                ? { storyDriver: a.storyDriver.trim().slice(0, 120) }
                : {}),
              ...(a.isStoryLinked ? { isStoryLinked: true } : {}),
            };
          })
          .filter((x): x is ShowbizMarketAsset => Boolean(x))
          .slice(0, 40)
      : [];

    const holdings: ShowbizPortfolioHolding[] = Array.isArray(eco.holdings)
      ? eco.holdings
          .map((item): ShowbizPortfolioHolding | null => {
            if (!item || typeof item !== 'object') return null;
            const h = item as Record<string, unknown>;
            const assetId =
              typeof h.assetId === 'string' ? h.assetId.trim() : '';
            const symbol =
              typeof h.symbol === 'string'
                ? h.symbol.trim().toUpperCase().slice(0, 14)
                : '';
            const quantity =
              typeof h.quantity === 'number' && Number.isFinite(h.quantity)
                ? Number(h.quantity.toFixed(6))
                : 0;
            const avgCostUsd =
              typeof h.avgCostUsd === 'number' &&
              Number.isFinite(h.avgCostUsd) &&
              h.avgCostUsd >= 0
                ? Number(h.avgCostUsd.toFixed(4))
                : 0;
            if (!assetId || !symbol || quantity <= 0) return null;
            return {
              assetId,
              symbol,
              quantity,
              avgCostUsd,
              updatedAt:
                typeof h.updatedAt === 'number' && Number.isFinite(h.updatedAt)
                  ? h.updatedAt
                  : now,
            };
          })
          .filter((x): x is ShowbizPortfolioHolding => Boolean(x))
          .slice(0, 40)
      : [];

    const VALID_TX_TYPES = new Set<string>([
      'income',
      'expense',
      'trade_buy',
      'trade_sell',
      'business_invest',
      'business_profit',
      'story_sync',
    ]);
    const transactions: ShowbizBankTransaction[] = Array.isArray(eco.transactions)
      ? eco.transactions
          .map((item, idx): ShowbizBankTransaction | null => {
            if (!item || typeof item !== 'object') return null;
            const t = item as Record<string, unknown>;
            const title =
              typeof t.title === 'string' ? t.title.trim().slice(0, 100) : '';
            const rawAmountUsd =
              typeof t.amountUsd === 'number' && Number.isFinite(t.amountUsd)
                ? Number(t.amountUsd.toFixed(2))
                : 0;
            if (!title || rawAmountUsd === 0) return null;
            const account: ShowbizBankAccountMode =
              t.account === 'company' ? 'company' : 'personal';
            const type: ShowbizBankTransactionType =
              typeof t.type === 'string' && VALID_TX_TYPES.has(t.type)
                ? (t.type as ShowbizBankTransactionType)
                : rawAmountUsd >= 0
                  ? 'income'
                  : 'expense';
            // Sửa tự động bản ghi cũ từng lưu dương khi mua Studio/BĐS/Xe
            const isLegacyPositivePurchase =
              rawAmountUsd > 0 &&
              (type === 'expense' || type === 'business_invest' || type === 'trade_buy') &&
              /^mua\s+/i.test(title);
            const amountUsd = isLegacyPositivePurchase ? -Math.abs(rawAmountUsd) : rawAmountUsd;
            return {
              id:
                typeof t.id === 'string' && t.id.trim()
                  ? t.id.trim()
                  : `sb_tx_${idx}_${now}`,
              account,
              type,
              title,
              amountUsd,
              ...(typeof t.note === 'string' && t.note.trim()
                ? { note: t.note.trim().slice(0, 140) }
                : {}),
              createdAt:
                typeof t.createdAt === 'number' && Number.isFinite(t.createdAt)
                  ? t.createdAt
                  : now,
            };
          })
          .filter((x): x is ShowbizBankTransaction => Boolean(x))
          .slice(0, 120)
      : [];

    const VALID_BIZ_CATS = new Set<string>([
      'music_project',
      'fashion_brand',
      'venue_studio',
      'live_event',
      'media_tech',
    ]);
    const VALID_FASHION_TYPES = new Set<string>([
      'shoes',
      'tops',
      'bottoms_set',
      'accessories',
      'custom',
    ]);
    const ventures: ShowbizBusinessVenture[] = Array.isArray(eco.ventures)
      ? eco.ventures
          .map((item, idx): ShowbizBusinessVenture | null => {
            if (!item || typeof item !== 'object') return null;
            const v = item as Record<string, unknown>;
            const name =
              typeof v.name === 'string' ? v.name.trim().slice(0, 84) : '';
            if (!name) return null;
            const category: ShowbizBusinessCategory =
              typeof v.category === 'string' && VALID_BIZ_CATS.has(v.category)
                ? (v.category as ShowbizBusinessCategory)
                : 'music_project';
            const account: ShowbizBankAccountMode =
              v.account === 'personal' ? 'personal' : 'company';
            const investedUsd =
              typeof v.investedUsd === 'number' && Number.isFinite(v.investedUsd)
                ? Math.max(0, Number(v.investedUsd.toFixed(2)))
                : 0;
            const valuationUsd =
              typeof v.valuationUsd === 'number' && Number.isFinite(v.valuationUsd)
                ? Math.max(0, Number(v.valuationUsd.toFixed(2)))
                : investedUsd;
            const status =
              v.status === 'paused' || v.status === 'exited' ? v.status : 'active';
            const riskLevel =
              v.riskLevel === 'low' || v.riskLevel === 'high'
                ? v.riskLevel
                : 'medium';
            const fashionLine: ShowbizFashionProductType | undefined =
              typeof v.fashionLine === 'string' && VALID_FASHION_TYPES.has(v.fashionLine)
                ? (v.fashionLine as ShowbizFashionProductType)
                : undefined;
            const items: ShowbizVentureProductItem[] | undefined = Array.isArray(v.items)
              ? v.items
                  .map((rawItem, itemIdx): ShowbizVentureProductItem | null => {
                    if (!rawItem || typeof rawItem !== 'object') return null;
                    const pi = rawItem as Record<string, unknown>;
                    const pName =
                      typeof pi.name === 'string' ? pi.name.trim().slice(0, 90) : '';
                    if (!pName) return null;
                    const pType: ShowbizFashionProductType =
                      typeof pi.productType === 'string' &&
                      VALID_FASHION_TYPES.has(pi.productType)
                        ? (pi.productType as ShowbizFashionProductType)
                        : fashionLine || 'shoes';
                    const batchQty =
                      typeof pi.batchQty === 'number' && Number.isFinite(pi.batchQty)
                        ? Math.max(1, Math.round(pi.batchQty))
                        : 100;
                    const releaseStatus: 'unreleased' | 'released' =
                      pi.releaseStatus === 'released' ? 'released' : 'unreleased';
                    const soldQty =
                      releaseStatus === 'released' &&
                      typeof pi.soldQty === 'number' &&
                      Number.isFinite(pi.soldQty)
                        ? Math.min(batchQty, Math.max(0, Math.round(pi.soldQty)))
                        : 0;
                    const pMeta = normalizeVisualMeta(pi.imageMeta);
                    const rawOrigin =
                      pi.origin === 'quick_catalog' ||
                      pi.origin === 'custom_design' ||
                      pi.origin === 'manual'
                        ? pi.origin
                        : undefined;
                    let expertReview: ShowbizVentureProductItem['expertReview'] = undefined;
                    if (pi.expertReview && typeof pi.expertReview === 'object') {
                      const er = pi.expertReview as Record<string, unknown>;
                      const rawGrade = er.grade;
                      const grade =
                        rawGrade === 'S' ||
                        rawGrade === 'A' ||
                        rawGrade === 'B' ||
                        rawGrade === 'C' ||
                        rawGrade === 'D'
                          ? rawGrade
                          : 'B';
                      const panelNotes = Array.isArray(er.panelNotes)
                        ? er.panelNotes
                            .filter((n): n is Record<string, unknown> => Boolean(n && typeof n === 'object'))
                            .slice(0, 6)
                            .map((n) => ({
                              role: typeof n.role === 'string' ? n.role.trim().slice(0, 80) : 'Chuyên gia',
                              expertName:
                                typeof n.expertName === 'string' ? n.expertName.trim().slice(0, 60) : 'Cố vấn',
                              score:
                                typeof n.score === 'number' && Number.isFinite(n.score)
                                  ? Math.max(0, Math.min(100, Math.round(n.score)))
                                  : 75,
                              comment: typeof n.comment === 'string' ? n.comment.trim().slice(0, 320) : '',
                            }))
                        : [];
                      const risks = Array.isArray(er.risks)
                        ? er.risks
                            .filter((r): r is string => typeof r === 'string' && Boolean(r.trim()))
                            .map((r) => r.trim().slice(0, 220))
                            .slice(0, 8)
                        : [];
                      const suggestions = Array.isArray(er.suggestions)
                        ? er.suggestions
                            .filter((s): s is string => typeof s === 'string' && Boolean(s.trim()))
                            .map((s) => s.trim().slice(0, 220))
                            .slice(0, 8)
                        : [];
                      if (typeof er.overallScore === 'number' && Number.isFinite(er.overallScore)) {
                        expertReview = {
                          overallScore: Math.max(0, Math.min(100, Math.round(er.overallScore))),
                          grade,
                          verdictLabel:
                            typeof er.verdictLabel === 'string' && er.verdictLabel.trim()
                              ? er.verdictLabel.trim().slice(0, 120)
                              : 'Đã qua thẩm định chuyên gia',
                          summary:
                            typeof er.summary === 'string' ? er.summary.trim().slice(0, 320) : '',
                          panelNotes,
                          risks,
                          suggestions,
                          demandBoostDelta:
                            typeof er.demandBoostDelta === 'number' && Number.isFinite(er.demandBoostDelta)
                              ? Math.max(-15, Math.min(15, Math.round(er.demandBoostDelta)))
                              : 0,
                          reviewedAt:
                            typeof er.reviewedAt === 'number' && Number.isFinite(er.reviewedAt)
                              ? er.reviewedAt
                              : now,
                        };
                      }
                    }
                    const rawLabCategory =
                      pi.labCategory === 'footwear' ||
                      pi.labCategory === 'apparel' ||
                      pi.labCategory === 'jewelry'
                        ? pi.labCategory
                        : undefined;
                    const rawTier =
                      pi.tier === 'gr' || pi.tier === 'limited' || pi.tier === 'collab'
                        ? pi.tier
                        : undefined;
                    return {
                      id:
                        typeof pi.id === 'string' && pi.id.trim()
                          ? pi.id.trim().slice(0, 64)
                          : `vitem_${idx}_${itemIdx}_${now}`,
                      name: pName,
                      productType: pType,
                      ...(rawLabCategory ? { labCategory: rawLabCategory } : {}),
                      ...(rawTier ? { tier: rawTier } : {}),
                      ...(typeof pi.subStyle === 'string' && pi.subStyle.trim()
                        ? { subStyle: pi.subStyle.trim().slice(0, 64) }
                        : {}),
                      ...(typeof pi.itemTypeLabel === 'string' && pi.itemTypeLabel.trim()
                        ? { itemTypeLabel: pi.itemTypeLabel.trim().slice(0, 64) }
                        : {}),
                      ...(typeof pi.silhouetteFit === 'string' && pi.silhouetteFit.trim()
                        ? { silhouetteFit: pi.silhouetteFit.trim().slice(0, 96) }
                        : {}),
                      ...(typeof pi.structureOrLinkedPair === 'string' &&
                      pi.structureOrLinkedPair.trim()
                        ? {
                            structureOrLinkedPair: pi.structureOrLinkedPair
                              .trim()
                              .slice(0, 180),
                          }
                        : {}),
                      ...(typeof pi.linkedFootwearId === 'string' &&
                      pi.linkedFootwearId.trim()
                        ? { linkedFootwearId: pi.linkedFootwearId.trim().slice(0, 80) }
                        : {}),
                      ...(typeof pi.linkedFootwearName === 'string' &&
                      pi.linkedFootwearName.trim()
                        ? { linkedFootwearName: pi.linkedFootwearName.trim().slice(0, 96) }
                        : {}),
                      ...(typeof pi.sizeOrEngraving === 'string' && pi.sizeOrEngraving.trim()
                        ? { sizeOrEngraving: pi.sizeOrEngraving.trim().slice(0, 180) }
                        : {}),
                      unitPriceUsd:
                        typeof pi.unitPriceUsd === 'number' &&
                        Number.isFinite(pi.unitPriceUsd)
                          ? Math.max(1, Number(pi.unitPriceUsd.toFixed(2)))
                          : 120,
                      unitCostUsd:
                        typeof pi.unitCostUsd === 'number' &&
                        Number.isFinite(pi.unitCostUsd)
                          ? Math.max(0, Number(pi.unitCostUsd.toFixed(2)))
                          : 38,
                      batchQty,
                      soldQty,
                      ...(typeof pi.marketingCostUsd === 'number' &&
                      Number.isFinite(pi.marketingCostUsd) &&
                      pi.marketingCostUsd > 0
                        ? {
                            marketingCostUsd: Math.max(
                              0,
                              Number(pi.marketingCostUsd.toFixed(2)),
                            ),
                          }
                        : {}),
                      ...(typeof pi.operatingCostPerCycleUsd === 'number' &&
                      Number.isFinite(pi.operatingCostPerCycleUsd) &&
                      pi.operatingCostPerCycleUsd > 0
                        ? {
                            operatingCostPerCycleUsd: Math.max(
                              0,
                              Number(pi.operatingCostPerCycleUsd.toFixed(2)),
                            ),
                          }
                        : {}),
                      ...(typeof pi.imageData === 'string' && pi.imageData.trim()
                        ? { imageData: pi.imageData.trim() }
                        : {}),
                      ...(typeof pi.thumbData === 'string' && pi.thumbData.trim()
                        ? { thumbData: pi.thumbData.trim() }
                        : {}),
                      ...(pMeta ? { imageMeta: pMeta } : {}),
                      ...(rawOrigin ? { origin: rawOrigin } : {}),
                      ...(typeof pi.material === 'string' && pi.material.trim()
                        ? { material: pi.material.trim().slice(0, 140) }
                        : {}),
                      ...(typeof pi.styleVibe === 'string' && pi.styleVibe.trim()
                        ? { styleVibe: pi.styleVibe.trim().slice(0, 120) }
                        : {}),
                      ...(typeof pi.colorPattern === 'string' && pi.colorPattern.trim()
                        ? { colorPattern: pi.colorPattern.trim().slice(0, 140) }
                        : {}),
                      ...(typeof pi.conceptNote === 'string' && pi.conceptNote.trim()
                        ? { conceptNote: pi.conceptNote.trim().slice(0, 360) }
                        : {}),
                      ...(expertReview ? { expertReview } : {}),
                      ...(typeof pi.releasedStoryDate === 'string' && pi.releasedStoryDate.trim()
                        ? { releasedStoryDate: pi.releasedStoryDate.trim().slice(0, 48) }
                        : {}),
                      releaseStatus,
                      ...(pi.salesLocked === true ? { salesLocked: true } : {}),
                      ...(typeof pi.fashionHouseId === 'string' && pi.fashionHouseId.trim()
                        ? { fashionHouseId: pi.fashionHouseId.trim().slice(0, 64) }
                        : {}),
                      ...(typeof pi.fashionHouseName === 'string' && pi.fashionHouseName.trim()
                        ? { fashionHouseName: pi.fashionHouseName.trim().slice(0, 72) }
                        : {}),
                    };
                  })
                  .filter((x): x is ShowbizVentureProductItem => Boolean(x))
                  .slice(0, 24)
              : undefined;
            const settledDayKeys = Array.isArray(v.settledDayKeys)
              ? Array.from(
                  new Set(
                    v.settledDayKeys
                      .filter((k): k is string => typeof k === 'string' && Boolean(k.trim()))
                      .map((k) => k.trim().slice(0, 48)),
                  ),
                ).slice(-90)
              : undefined;
            const vMeta = normalizeVisualMeta(v.imageMeta);
            return {
              id:
                typeof v.id === 'string' && v.id.trim()
                  ? v.id.trim()
                  : `sb_biz_${idx}_${now}`,
              name,
              category,
              account,
              ...(typeof v.dropCode === 'string' && v.dropCode.trim()
                ? { dropCode: v.dropCode.trim().slice(0, 36) }
                : {}),
              ...(typeof v.dropConceptNote === 'string' && v.dropConceptNote.trim()
                ? { dropConceptNote: v.dropConceptNote.trim().slice(0, 600) }
                : {}),
              ...(fashionLine ? { fashionLine } : {}),
              ...(typeof v.fashionHouseId === 'string' && v.fashionHouseId.trim()
                ? { fashionHouseId: v.fashionHouseId.trim().slice(0, 64) }
                : {}),
              ...(typeof v.fashionHouseName === 'string' && v.fashionHouseName.trim()
                ? { fashionHouseName: v.fashionHouseName.trim().slice(0, 72) }
                : {}),
              ...(items && items.length > 0 ? { items } : {}),
              ...(typeof v.maxProductSlots === 'number' && Number.isFinite(v.maxProductSlots) && v.maxProductSlots > 0
                ? { maxProductSlots: Math.max(1, Math.min(30, Math.round(v.maxProductSlots))) }
                : {}),
              ...(typeof v.maxTotalUnitsCap === 'number' && Number.isFinite(v.maxTotalUnitsCap) && v.maxTotalUnitsCap > 0
                ? { maxTotalUnitsCap: Math.max(50, Math.min(500_000, Math.round(v.maxTotalUnitsCap))) }
                : {}),
              ...(typeof v.productionCostUsd === 'number' &&
              Number.isFinite(v.productionCostUsd)
                ? { productionCostUsd: Math.max(0, Number(v.productionCostUsd.toFixed(2))) }
                : {}),
              ...(typeof v.operatingCostPerCycleUsd === 'number' &&
              Number.isFinite(v.operatingCostPerCycleUsd)
                ? {
                    operatingCostPerCycleUsd: Math.max(
                      0,
                      Number(v.operatingCostPerCycleUsd.toFixed(2)),
                    ),
                  }
                : {}),
              ...(typeof v.marketingCostUsd === 'number' &&
              Number.isFinite(v.marketingCostUsd)
                ? { marketingCostUsd: Math.max(0, Number(v.marketingCostUsd.toFixed(2))) }
                : {}),
              ...(typeof v.totalRevenueUsd === 'number' &&
              Number.isFinite(v.totalRevenueUsd)
                ? { totalRevenueUsd: Math.max(0, Number(v.totalRevenueUsd.toFixed(2))) }
                : {}),
              ...(typeof v.totalOperatingCostUsd === 'number' &&
              Number.isFinite(v.totalOperatingCostUsd)
                ? {
                    totalOperatingCostUsd: Math.max(
                      0,
                      Number(v.totalOperatingCostUsd.toFixed(2)),
                    ),
                  }
                : {}),
              ...(typeof v.aiDemandScore === 'number' &&
              Number.isFinite(v.aiDemandScore)
                ? { aiDemandScore: Math.min(100, Math.max(1, Math.round(v.aiDemandScore))) }
                : {}),
              ...(typeof v.aiProjectionNote === 'string' && v.aiProjectionNote.trim()
                ? { aiProjectionNote: v.aiProjectionNote.trim().slice(0, 260) }
                : {}),
              ...(settledDayKeys && settledDayKeys.length > 0 ? { settledDayKeys } : {}),
              ...(typeof v.lastSettledStoryDayKey === 'string' &&
              v.lastSettledStoryDayKey.trim()
                ? { lastSettledStoryDayKey: v.lastSettledStoryDayKey.trim().slice(0, 40) }
                : {}),
              ...(typeof v.coverImageData === 'string' && v.coverImageData.trim()
                ? { coverImageData: v.coverImageData.trim() }
                : {}),
              ...(typeof v.coverThumbData === 'string' && v.coverThumbData.trim()
                ? { coverThumbData: v.coverThumbData.trim() }
                : {}),
              ...(vMeta ? { imageMeta: vMeta } : {}),
              investedUsd,
              valuationUsd,
              monthlyYieldPct:
                typeof v.monthlyYieldPct === 'number' &&
                Number.isFinite(v.monthlyYieldPct)
                  ? Number(v.monthlyYieldPct.toFixed(1))
                  : 8,
              riskLevel,
              status,
              cyclesSettled:
                typeof v.cyclesSettled === 'number' &&
                Number.isFinite(v.cyclesSettled)
                  ? Math.max(0, Math.round(v.cyclesSettled))
                  : 0,
              totalProfitUsd:
                typeof v.totalProfitUsd === 'number' &&
                Number.isFinite(v.totalProfitUsd)
                  ? Number(v.totalProfitUsd.toFixed(2))
                  : 0,
              ...(typeof v.lastCycleNetUsd === 'number' &&
              Number.isFinite(v.lastCycleNetUsd)
                ? { lastCycleNetUsd: Number(v.lastCycleNetUsd.toFixed(2)) }
                : {}),
              ...(typeof v.lastStoryImpact === 'string' && v.lastStoryImpact.trim()
                ? { lastStoryImpact: v.lastStoryImpact.trim().slice(0, 140) }
                : {}),
              createdAt:
                typeof v.createdAt === 'number' && Number.isFinite(v.createdAt)
                  ? v.createdAt
                  : now,
              updatedAt:
                typeof v.updatedAt === 'number' && Number.isFinite(v.updatedAt)
                  ? v.updatedAt
                  : now,
            };
          })
          .filter((x): x is ShowbizBusinessVenture => Boolean(x))
          .slice(0, 30)
      : [];

    const realEstate = normalizeRealEstateList(eco.realEstate);
    const garage = normalizeGarageList(eco.garage);
    const equipmentCatalog = normalizeEquipmentCatalogList(eco.equipmentCatalog);

    const VALID_CONTRACT_TYPES = new Set<string>([
      'brand',
      'fashion_house',
      'artist_collab',
    ]);
    const VALID_CONTRACT_TIERS = new Set<string>([
      'indie',
      'mid_tier',
      'major',
      'luxury_global',
    ]);
    const VALID_CONTRACT_STATUSES = new Set<string>([
      'offer',
      'negotiating',
      'active',
      'completed',
      'declined',
      'cancelled',
    ]);
    const VALID_MANAGER_SOURCES = new Set<string>([
      'story',
      'contact',
      'chart_ecosystem',
      'auto_region',
      'custom',
    ]);
    const VALID_ECO_REGIONS = new Set<string>([
      'us_west_global',
      'us_east_global',
      'global_international',
      'kpop_korea',
      'vpop_vietnam',
      'uk_europe',
      'jpop_japan',
    ]);

    let managerProfile: ShowbizManagerProfile | undefined;
    if (eco.managerProfile && typeof eco.managerProfile === 'object') {
      const mp = eco.managerProfile as Record<string, unknown>;
      const mName =
        typeof mp.name === 'string' ? mp.name.trim().slice(0, 64) : '';
      if (mName) {
        managerProfile = {
          name: mName,
          roleTitle:
            typeof mp.roleTitle === 'string' && mp.roleTitle.trim()
              ? mp.roleTitle.trim().slice(0, 72)
              : 'Quản lý nghệ sĩ',
          ...(typeof mp.agencyName === 'string' && mp.agencyName.trim()
            ? { agencyName: mp.agencyName.trim().slice(0, 72) }
            : {}),
          source:
            typeof mp.source === 'string' && VALID_MANAGER_SOURCES.has(mp.source)
              ? (mp.source as ShowbizManagerProfile['source'])
              : 'auto_region',
          ...(mp.pinnedByUser ? { pinnedByUser: true } : {}),
          ...(typeof mp.contactId === 'string' && mp.contactId.trim()
            ? { contactId: mp.contactId.trim() }
            : {}),
          ...(typeof mp.updatedAt === 'number' && Number.isFinite(mp.updatedAt)
            ? { updatedAt: mp.updatedAt }
            : {}),
        };
      }
    }

    const rawContractBuckets: Array<{ list: unknown[]; fallbackStatus?: ShowbizContractStatus }> = [];
    if (Array.isArray(eco.contracts)) {
      rawContractBuckets.push({ list: eco.contracts });
    }
    if (Array.isArray(eco.activeContracts)) {
      rawContractBuckets.push({ list: eco.activeContracts, fallbackStatus: 'active' });
    }
    if (Array.isArray(eco.signedContracts)) {
      rawContractBuckets.push({ list: eco.signedContracts, fallbackStatus: 'active' });
    }
    if (Array.isArray(eco.contractHistory)) {
      rawContractBuckets.push({ list: eco.contractHistory, fallbackStatus: 'completed' });
    }
    if (Array.isArray(eco.completedContracts)) {
      rawContractBuckets.push({ list: eco.completedContracts, fallbackStatus: 'completed' });
    }
    if (Array.isArray(eco.pendingOffers)) {
      rawContractBuckets.push({ list: eco.pendingOffers, fallbackStatus: 'offer' });
    }
    // Also check top-level phone legacy fields if an older save stored contracts outside economy
    if (Array.isArray(rec.contracts)) {
      rawContractBuckets.push({ list: rec.contracts });
    }
    if (Array.isArray(rec.activeContracts)) {
      rawContractBuckets.push({ list: rec.activeContracts, fallbackStatus: 'active' });
    }
    if (Array.isArray(rec.signedContracts)) {
      rawContractBuckets.push({ list: rec.signedContracts, fallbackStatus: 'active' });
    }

    const combinedRawContracts: Array<{ item: unknown; fallbackStatus?: ShowbizContractStatus }> = [];
    for (const bucket of rawContractBuckets) {
      for (const item of bucket.list) {
        combinedRawContracts.push({ item, fallbackStatus: bucket.fallbackStatus });
      }
    }

    const seenContractIds = new Set<string>();
    const seenContractSignatures = new Set<string>();

    const contracts: ShowbizContractItem[] | undefined =
      rawContractBuckets.length > 0
        ? combinedRawContracts
            .map(({ item, fallbackStatus }, idx): ShowbizContractItem | null => {
              if (!item || typeof item !== 'object') return null;
              const c = item as Record<string, unknown>;
              const partnerName =
                typeof c.partnerName === 'string' && c.partnerName.trim()
                  ? c.partnerName.trim().slice(0, 80)
                  : typeof c.partner === 'string' && c.partner.trim()
                    ? c.partner.trim().slice(0, 80)
                    : typeof c.brandName === 'string' && c.brandName.trim()
                      ? c.brandName.trim().slice(0, 80)
                      : '';
              const roleTitle =
                typeof c.roleTitle === 'string' && c.roleTitle.trim()
                  ? c.roleTitle.trim().slice(0, 120)
                  : typeof c.title === 'string' && c.title.trim()
                    ? c.title.trim().slice(0, 120)
                    : typeof c.role === 'string' && c.role.trim()
                      ? c.role.trim().slice(0, 120)
                      : partnerName
                        ? `Hợp đồng thương mại · ${partnerName}`
                        : '';
              if (!partnerName || !roleTitle) return null;
              const resolvedId =
                typeof c.id === 'string' && c.id.trim()
                  ? c.id.trim()
                  : `sb_ctr_${idx}_${now}`;
              const sig = `${partnerName.toLowerCase()}|${roleTitle.toLowerCase()}`;
              if (seenContractIds.has(resolvedId) || seenContractSignatures.has(sig)) {
                return null;
              }
              seenContractIds.add(resolvedId);
              seenContractSignatures.add(sig);

              const partnerType: ShowbizContractPartnerType =
                typeof c.partnerType === 'string' &&
                VALID_CONTRACT_TYPES.has(c.partnerType)
                  ? (c.partnerType as ShowbizContractPartnerType)
                  : 'brand';
              const partnerTier: ShowbizContractPartnerTier =
                typeof c.partnerTier === 'string' &&
                VALID_CONTRACT_TIERS.has(c.partnerTier)
                  ? (c.partnerTier as ShowbizContractPartnerTier)
                  : 'mid_tier';
              const rawStatusStr =
                typeof c.status === 'string' ? c.status.trim().toLowerCase() : '';
              const mappedStatus: ShowbizContractStatus =
                VALID_CONTRACT_STATUSES.has(rawStatusStr)
                  ? (rawStatusStr as ShowbizContractStatus)
                  : rawStatusStr === 'signed' ||
                      rawStatusStr === 'in_progress' ||
                      rawStatusStr === 'ongoing'
                    ? 'active'
                    : rawStatusStr === 'done' || rawStatusStr === 'finished'
                      ? 'completed'
                      : fallbackStatus || (c.signedAt ? 'active' : 'offer');
              const status: ShowbizContractStatus = mappedStatus;
              const rawTotal =
                typeof c.totalValueUsd === 'number' && Number.isFinite(c.totalValueUsd)
                  ? c.totalValueUsd
                  : typeof c.valueUsd === 'number' && Number.isFinite(c.valueUsd)
                    ? c.valueUsd
                    : 10000;
              const totalValueUsd = Math.max(0, Number(rawTotal.toFixed(2)));
              const initialOfferUsd =
                typeof c.initialOfferUsd === 'number' &&
                Number.isFinite(c.initialOfferUsd)
                  ? Math.max(0, Number(c.initialOfferUsd.toFixed(2)))
                  : totalValueUsd;
              const upfrontUsd =
                typeof c.upfrontUsd === 'number' && Number.isFinite(c.upfrontUsd)
                  ? Math.max(0, Math.min(totalValueUsd, Number(c.upfrontUsd.toFixed(2))))
                  : Math.round(totalValueUsd * 0.35);
              const rawPaid =
                typeof c.paidUsd === 'number' && Number.isFinite(c.paidUsd)
                  ? c.paidUsd
                  : typeof c.disbursedUsd === 'number' && Number.isFinite(c.disbursedUsd)
                    ? c.disbursedUsd
                    : typeof c.amountPaidUsd === 'number' && Number.isFinite(c.amountPaidUsd)
                      ? c.amountPaidUsd
                      : status === 'completed'
                        ? totalValueUsd
                        : status === 'active'
                          ? upfrontUsd
                          : 0;
              const paidUsd = Math.max(0, Math.min(totalValueUsd, Number(rawPaid.toFixed(2))));
              const deliverables: ShowbizContractDeliverable[] = Array.isArray(
                c.deliverables,
              )
                ? c.deliverables
                    .map((d, dIdx): ShowbizContractDeliverable | null => {
                      if (!d || typeof d !== 'object') return null;
                      const dObj = d as Record<string, unknown>;
                      const label =
                        typeof dObj.label === 'string'
                          ? dObj.label.trim().slice(0, 120)
                          : '';
                      if (!label) return null;
                      return {
                        id:
                          typeof dObj.id === 'string' && dObj.id.trim()
                            ? dObj.id.trim()
                            : `del_${idx}_${dIdx}`,
                        label,
                        done: Boolean(dObj.done),
                        ...(typeof dObj.completedAt === 'number' &&
                        Number.isFinite(dObj.completedAt)
                          ? { completedAt: dObj.completedAt }
                          : {}),
                        ...(typeof dObj.durationMinutes === 'number' &&
                        Number.isFinite(dObj.durationMinutes) &&
                        dObj.durationMinutes > 0
                          ? { durationMinutes: Math.round(dObj.durationMinutes) }
                          : {}),
                      };
                    })
                    .filter((x): x is ShowbizContractDeliverable => Boolean(x))
                    .slice(0, 8)
                : [];
            const region: ShowbizRegionId =
              typeof c.region === 'string' && VALID_ECO_REGIONS.has(c.region)
                ? (c.region as ShowbizRegionId)
                : 'us_west_global';
            const partnerRegion: ShowbizRegionId | undefined =
              typeof c.partnerRegion === 'string' &&
              VALID_ECO_REGIONS.has(c.partnerRegion)
                ? (c.partnerRegion as ShowbizRegionId)
                : undefined;
            const validNegotiationStatuses = new Set<string>([
              'idle',
              'in_progress',
              'final_offer',
              'agreed',
              'declined',
            ]);
            const normalizedNegRounds =
              typeof c.negotiationRounds === 'number' &&
              Number.isFinite(c.negotiationRounds)
                ? Math.max(0, Math.min(5, Math.round(c.negotiationRounds)))
                : 0;
            const normalizedCurrentRound =
              typeof c.currentRound === 'number' &&
              Number.isFinite(c.currentRound)
                ? Math.max(
                    normalizedNegRounds,
                    Math.min(5, Math.round(c.currentRound)),
                  )
                : normalizedNegRounds;
            const negotiationMessages:
              | ShowbizContractNegotiationMessage[]
              | undefined = Array.isArray(c.negotiationMessages)
              ? c.negotiationMessages
                  .map((m, mIdx): ShowbizContractNegotiationMessage | null => {
                    if (!m || typeof m !== 'object') return null;
                    const mObj = m as Record<string, unknown>;
                    const mText =
                      typeof mObj.text === 'string'
                        ? mObj.text.trim().slice(0, 600)
                        : '';
                    if (!mText) return null;
                    const sender: ShowbizContractNegotiationMessage['sender'] =
                      mObj.sender === 'mc' ||
                      mObj.sender === 'partner' ||
                      mObj.sender === 'manager'
                        ? mObj.sender
                        : 'manager';
                    return {
                      id:
                        typeof mObj.id === 'string' && mObj.id.trim()
                          ? mObj.id.trim()
                          : `neg_msg_${idx}_${mIdx}_${now}`,
                      round:
                        typeof mObj.round === 'number' &&
                        Number.isFinite(mObj.round)
                          ? Math.max(0, Math.min(5, Math.round(mObj.round)))
                          : normalizedCurrentRound,
                      sender,
                      senderName:
                        typeof mObj.senderName === 'string' &&
                        mObj.senderName.trim()
                          ? mObj.senderName.trim().slice(0, 64)
                          : sender === 'partner'
                            ? partnerName
                            : managerProfile?.name || 'Quản lý đại diện',
                      text: mText,
                      ...(typeof mObj.proposedValueUsd === 'number' &&
                      Number.isFinite(mObj.proposedValueUsd)
                        ? {
                            proposedValueUsd: Math.max(
                              0,
                              Number(mObj.proposedValueUsd.toFixed(2)),
                            ),
                          }
                        : {}),
                      ...(typeof mObj.proposedUpfrontUsd === 'number' &&
                      Number.isFinite(mObj.proposedUpfrontUsd)
                        ? {
                            proposedUpfrontUsd: Math.max(
                              0,
                              Number(mObj.proposedUpfrontUsd.toFixed(2)),
                            ),
                          }
                        : {}),
                      ...(typeof mObj.proposedRoyaltyPct === 'number' &&
                      Number.isFinite(mObj.proposedRoyaltyPct) &&
                      mObj.proposedRoyaltyPct > 0
                        ? {
                            proposedRoyaltyPct: Math.min(
                              50,
                              Number(mObj.proposedRoyaltyPct.toFixed(1)),
                            ),
                          }
                        : {}),
                      createdAt:
                        typeof mObj.createdAt === 'number' &&
                        Number.isFinite(mObj.createdAt)
                          ? mObj.createdAt
                          : now,
                    };
                  })
                  .filter(
                    (x): x is ShowbizContractNegotiationMessage => Boolean(x),
                  )
                  .slice(-24)
              : undefined;
            const rawLatestTerms =
              c.latestOfferTerms && typeof c.latestOfferTerms === 'object'
                ? (c.latestOfferTerms as Record<string, unknown>)
                : null;
            const latestOfferTerms: ShowbizContractOfferTerms | undefined =
              rawLatestTerms
                ? {
                    totalValueUsd:
                      typeof rawLatestTerms.totalValueUsd === 'number' &&
                      Number.isFinite(rawLatestTerms.totalValueUsd)
                        ? Math.max(
                            0,
                            Number(rawLatestTerms.totalValueUsd.toFixed(2)),
                          )
                        : totalValueUsd,
                    upfrontUsd:
                      typeof rawLatestTerms.upfrontUsd === 'number' &&
                      Number.isFinite(rawLatestTerms.upfrontUsd)
                        ? Math.max(
                            0,
                            Number(rawLatestTerms.upfrontUsd.toFixed(2)),
                          )
                        : upfrontUsd,
                    ...(typeof rawLatestTerms.royaltyPct === 'number' &&
                    Number.isFinite(rawLatestTerms.royaltyPct) &&
                    rawLatestTerms.royaltyPct > 0
                      ? {
                          royaltyPct: Math.min(
                            50,
                            Number(rawLatestTerms.royaltyPct.toFixed(1)),
                          ),
                        }
                      : {}),
                    termsSummary:
                      typeof rawLatestTerms.termsSummary === 'string' &&
                      rawLatestTerms.termsSummary.trim()
                        ? rawLatestTerms.termsSummary.trim().slice(0, 260)
                        : typeof c.termsSummary === 'string'
                          ? c.termsSummary.trim().slice(0, 260)
                          : '',
                    updatedAt:
                      typeof rawLatestTerms.updatedAt === 'number' &&
                      Number.isFinite(rawLatestTerms.updatedAt)
                        ? rawLatestTerms.updatedAt
                        : now,
                  }
                : undefined;
            const negotiationStatus: ShowbizContractNegotiationStatus =
              typeof c.negotiationStatus === 'string' &&
              validNegotiationStatuses.has(c.negotiationStatus)
                ? (c.negotiationStatus as ShowbizContractNegotiationStatus)
                : status === 'active' || status === 'completed'
                  ? 'agreed'
                  : status === 'declined' || status === 'cancelled'
                    ? 'declined'
                    : normalizedCurrentRound >= 2
                      ? 'final_offer'
                      : normalizedCurrentRound > 0
                        ? 'in_progress'
                        : 'idle';
              return {
                id: resolvedId,
                partnerType,
                partnerName,
                partnerTier,
                ...(partnerRegion ? { partnerRegion } : {}),
                ...(typeof c.partnerContactId === 'string' &&
                c.partnerContactId.trim()
                  ? { partnerContactId: c.partnerContactId.trim() }
                  : {}),
                categoryLabel:
                  typeof c.categoryLabel === 'string' && c.categoryLabel.trim()
                    ? c.categoryLabel.trim().slice(0, 64)
                    : partnerType === 'fashion_house'
                      ? 'Nhà mốt'
                      : partnerType === 'artist_collab'
                        ? 'Hợp tác nghệ sĩ'
                        : 'Nhãn hàng',
                roleTitle,
                managerName:
                  typeof c.managerName === 'string' && c.managerName.trim()
                    ? c.managerName.trim().slice(0, 64)
                    : managerProfile?.name || 'Quản lý đại diện',
                ...(typeof c.managerRole === 'string' && c.managerRole.trim()
                  ? { managerRole: c.managerRole.trim().slice(0, 72) }
                  : {}),
                partnerOutreachNote:
                  typeof c.partnerOutreachNote === 'string'
                    ? c.partnerOutreachNote.trim().slice(0, 280)
                    : '',
                managerBrief:
                  typeof c.managerBrief === 'string'
                    ? c.managerBrief.trim().slice(0, 360)
                    : '',
                termsSummary:
                  typeof c.termsSummary === 'string'
                    ? c.termsSummary.trim().slice(0, 260)
                    : '',
                totalValueUsd,
                initialOfferUsd,
                upfrontUsd,
                paidUsd,
                ...(typeof c.royaltyPct === 'number' &&
                Number.isFinite(c.royaltyPct) &&
                c.royaltyPct > 0
                  ? { royaltyPct: Math.min(50, Number(c.royaltyPct.toFixed(1))) }
                  : {}),
                account: c.account === 'company' ? 'company' : 'personal',
                status,
                progressPct:
                  typeof c.progressPct === 'number' &&
                  Number.isFinite(c.progressPct)
                    ? Math.max(0, Math.min(100, Math.round(c.progressPct)))
                    : status === 'completed'
                      ? 100
                      : 0,
                durationTurns:
                  typeof c.durationTurns === 'number' &&
                  Number.isFinite(c.durationTurns)
                    ? Math.max(1, Math.min(30, Math.round(c.durationTurns)))
                    : 4,
                turnsElapsed:
                  typeof c.turnsElapsed === 'number' &&
                  Number.isFinite(c.turnsElapsed)
                    ? Math.max(0, Math.round(c.turnsElapsed))
                    : 0,
                negotiationRounds: normalizedCurrentRound,
                currentRound: normalizedCurrentRound,
                negotiationStatus,
                ...(latestOfferTerms ? { latestOfferTerms } : {}),
                ...(negotiationMessages && negotiationMessages.length > 0
                  ? { negotiationMessages }
                  : {}),
                deliverables,
                fameBoostFollowers:
                  typeof c.fameBoostFollowers === 'number' &&
                  Number.isFinite(c.fameBoostFollowers)
                    ? Math.max(0, Math.round(c.fameBoostFollowers))
                    : 0,
                fameBoostListeners:
                  typeof c.fameBoostListeners === 'number' &&
                  Number.isFinite(c.fameBoostListeners)
                    ? Math.max(0, Math.round(c.fameBoostListeners))
                    : 0,
                stockImpactPct:
                  typeof c.stockImpactPct === 'number' &&
                  Number.isFinite(c.stockImpactPct)
                    ? Math.max(-25, Math.min(35, Number(c.stockImpactPct.toFixed(2))))
                    : 2,
                region,
                createdAt:
                  typeof c.createdAt === 'number' && Number.isFinite(c.createdAt)
                    ? c.createdAt
                    : now,
                updatedAt:
                  typeof c.updatedAt === 'number' && Number.isFinite(c.updatedAt)
                    ? c.updatedAt
                    : now,
                ...(typeof c.signedAt === 'number' && Number.isFinite(c.signedAt)
                  ? { signedAt: c.signedAt }
                  : {}),
                ...(typeof c.completedAt === 'number' &&
                Number.isFinite(c.completedAt)
                  ? { completedAt: c.completedAt }
                  : {}),
                ...(typeof c.lastProgressNote === 'string' &&
                c.lastProgressNote.trim()
                  ? { lastProgressNote: c.lastProgressNote.trim().slice(0, 180) }
                  : {}),
                ...(typeof c.featuringArtist === 'string' &&
                c.featuringArtist.trim()
                  ? { featuringArtist: c.featuringArtist.trim().slice(0, 80) }
                  : {}),
                ...(typeof c.featuringRole === 'string' &&
                c.featuringRole.trim()
                  ? { featuringRole: c.featuringRole.trim().slice(0, 140) }
                  : {}),
                ...(typeof c.linkedTrackTitle === 'string' &&
                c.linkedTrackTitle.trim()
                  ? { linkedTrackTitle: c.linkedTrackTitle.trim().slice(0, 110) }
                  : {}),
                ...(typeof c.linkedWavId === 'string' && c.linkedWavId.trim()
                  ? { linkedWavId: c.linkedWavId.trim().slice(0, 64) }
                  : {}),
                ...(typeof c.linkedReleaseId === 'string' &&
                c.linkedReleaseId.trim()
                  ? { linkedReleaseId: c.linkedReleaseId.trim().slice(0, 64) }
                  : {}),
                ...(c.sourceOrigin === 'phone' ||
                c.sourceOrigin === 'story' ||
                c.sourceOrigin === 'manual'
                  ? { sourceOrigin: c.sourceOrigin }
                  : {}),
              };
            })
            .filter((x): x is ShowbizContractItem => Boolean(x))
            .slice(0, 80)
        : undefined;

    const computedContractsPaid = (contracts || []).reduce(
      (sum, c) => sum + (c.paidUsd || 0),
      0,
    );
    const rawTotalDisbursed =
      typeof eco.totalDisbursedUsd === 'number' &&
      Number.isFinite(eco.totalDisbursedUsd)
        ? eco.totalDisbursedUsd
        : typeof eco.totalDisbursed === 'number' &&
            Number.isFinite(eco.totalDisbursed)
          ? eco.totalDisbursed
          : 0;
    const totalDisbursedUsd = Math.max(
      computedContractsPaid,
      Math.max(0, Number(rawTotalDisbursed.toFixed(2))),
    );

    const VALID_EVENT_CATS = new Set<string>([
      'gala',
      'fashion_week',
      'music_festival',
      'awards_show',
      'film_festival',
    ]);
    const VALID_EVENT_STATUSES = new Set<string>([
      'invited',
      'accepted',
      'completed',
      'declined',
    ]);
    const VALID_EVENT_PHASES = new Set<string>([
      'travel_prep',
      'main_event',
      'afterparty_return',
    ]);
    const eventInvitations: ShowbizEventInvitation[] | undefined = Array.isArray(
      eco.eventInvitations,
    )
      ? eco.eventInvitations
          .map((ev, eIdx): ShowbizEventInvitation | null => {
            if (!ev || typeof ev !== 'object') return null;
            const eObj = ev as Record<string, unknown>;
            const evName =
              typeof eObj.name === 'string' ? eObj.name.trim().slice(0, 120) : '';
            if (!evName) return null;
            const milestones: ShowbizEventMilestone[] = Array.isArray(eObj.milestones)
              ? eObj.milestones
                  .map((m, mIdx): ShowbizEventMilestone | null => {
                    if (!m || typeof m !== 'object') return null;
                    const mObj = m as Record<string, unknown>;
                    const title =
                      typeof mObj.title === 'string'
                        ? mObj.title.trim().slice(0, 140)
                        : '';
                    if (!title) return null;
                    return {
                      id:
                        typeof mObj.id === 'string' && mObj.id.trim()
                          ? mObj.id.trim()
                          : `ev_ms_${eIdx}_${mIdx}`,
                      phase:
                        typeof mObj.phase === 'string' &&
                        VALID_EVENT_PHASES.has(mObj.phase)
                          ? (mObj.phase as ShowbizEventMilestone['phase'])
                          : mIdx === 0
                            ? 'travel_prep'
                            : mIdx === 1
                              ? 'main_event'
                              : 'afterparty_return',
                      title,
                      description:
                        typeof mObj.description === 'string'
                          ? mObj.description.trim().slice(0, 260)
                          : '',
                      location:
                        typeof mObj.location === 'string'
                          ? mObj.location.trim().slice(0, 96)
                          : '',
                      durationMinutes:
                        typeof mObj.durationMinutes === 'number' &&
                        Number.isFinite(mObj.durationMinutes) &&
                        mObj.durationMinutes > 0
                          ? Math.round(mObj.durationMinutes)
                          : 360,
                      done: Boolean(mObj.done),
                      ...(typeof mObj.completedAt === 'number' &&
                      Number.isFinite(mObj.completedAt)
                        ? { completedAt: mObj.completedAt }
                        : {}),
                      ...(Array.isArray(mObj.featuredCelebrities)
                        ? {
                            featuredCelebrities: mObj.featuredCelebrities
                              .filter((x): x is string => typeof x === 'string' && Boolean(x.trim()))
                              .map((x) => x.trim().slice(0, 64))
                              .slice(0, 6),
                          }
                        : {}),
                    };
                  })
                  .filter((x): x is ShowbizEventMilestone => Boolean(x))
                  .slice(0, 6)
              : [];
            return {
              id:
                typeof eObj.id === 'string' && eObj.id.trim()
                  ? eObj.id.trim()
                  : `sb_ev_${eIdx}_${now}`,
              eventKey:
                typeof eObj.eventKey === 'string' && eObj.eventKey.trim()
                  ? eObj.eventKey.trim().slice(0, 64)
                  : `ev_${eIdx}`,
              name: evName,
              category:
                typeof eObj.category === 'string' &&
                VALID_EVENT_CATS.has(eObj.category)
                  ? (eObj.category as ShowbizEventInvitation['category'])
                  : 'gala',
              city:
                typeof eObj.city === 'string' && eObj.city.trim()
                  ? eObj.city.trim().slice(0, 72)
                  : 'New York',
              venue:
                typeof eObj.venue === 'string' && eObj.venue.trim()
                  ? eObj.venue.trim().slice(0, 120)
                  : evName,
              eventMonth:
                typeof eObj.eventMonth === 'number' &&
                Number.isFinite(eObj.eventMonth)
                  ? Math.min(12, Math.max(1, Math.round(eObj.eventMonth)))
                  : 5,
              eventDateLabel:
                typeof eObj.eventDateLabel === 'string' &&
                eObj.eventDateLabel.trim()
                  ? eObj.eventDateLabel.trim().slice(0, 64)
                  : 'Sự kiện mùa giải',
              inviteReason:
                typeof eObj.inviteReason === 'string'
                  ? eObj.inviteReason.trim().slice(0, 260)
                  : '',
              invitedBy:
                typeof eObj.invitedBy === 'string' && eObj.invitedBy.trim()
                  ? eObj.invitedBy.trim().slice(0, 96)
                  : 'Ban tổ chức sự kiện',
              managerName:
                typeof eObj.managerName === 'string' && eObj.managerName.trim()
                  ? eObj.managerName.trim().slice(0, 64)
                  : managerProfile?.name || 'Quản lý đại diện',
              dressCodeOrRole:
                typeof eObj.dressCodeOrRole === 'string' &&
                eObj.dressCodeOrRole.trim()
                  ? eObj.dressCodeOrRole.trim().slice(0, 120)
                  : 'Khách mời VIP thảm đỏ',
              status:
                typeof eObj.status === 'string' &&
                VALID_EVENT_STATUSES.has(eObj.status)
                  ? (eObj.status as ShowbizEventInvitation['status'])
                  : 'invited',
              fameBoostFollowers:
                typeof eObj.fameBoostFollowers === 'number' &&
                Number.isFinite(eObj.fameBoostFollowers)
                  ? Math.max(0, Math.round(eObj.fameBoostFollowers))
                  : 0,
              fameBoostListeners:
                typeof eObj.fameBoostListeners === 'number' &&
                Number.isFinite(eObj.fameBoostListeners)
                  ? Math.max(0, Math.round(eObj.fameBoostListeners))
                  : 0,
              ...(typeof eObj.appearanceFeeUsd === 'number' &&
              Number.isFinite(eObj.appearanceFeeUsd) &&
              eObj.appearanceFeeUsd > 0
                ? { appearanceFeeUsd: Math.round(eObj.appearanceFeeUsd) }
                : {}),
              milestones,
              ...(typeof eObj.originCity === 'string' && eObj.originCity.trim()
                ? { originCity: eObj.originCity.trim().slice(0, 72) }
                : {}),
              createdAt:
                typeof eObj.createdAt === 'number' &&
                Number.isFinite(eObj.createdAt)
                  ? eObj.createdAt
                  : now,
              updatedAt:
                typeof eObj.updatedAt === 'number' &&
                Number.isFinite(eObj.updatedAt)
                  ? eObj.updatedAt
                  : now,
              ...(typeof eObj.acceptedAt === 'number' &&
              Number.isFinite(eObj.acceptedAt)
                ? { acceptedAt: eObj.acceptedAt }
                : {}),
              ...(typeof eObj.completedAt === 'number' &&
              Number.isFinite(eObj.completedAt)
                ? { completedAt: eObj.completedAt }
                : {}),
            };
          })
          .filter((x): x is ShowbizEventInvitation => Boolean(x))
          .slice(0, 30)
      : undefined;

    economy = {
      billboard,
      ...(billboardDaily.length > 0 ? { billboardDaily } : {}),
      melon,
      ...(albums.length > 0 ? { albums } : {}),
      marketAssets,
      holdings,
      personalBalanceUsd:
        typeof eco.personalBalanceUsd === 'number' &&
        Number.isFinite(eco.personalBalanceUsd)
          ? Number(eco.personalBalanceUsd.toFixed(2))
          : 125000,
      companyBalanceUsd:
        typeof eco.companyBalanceUsd === 'number' &&
        Number.isFinite(eco.companyBalanceUsd)
          ? Number(eco.companyBalanceUsd.toFixed(2))
          : 480000,
      companyName:
        typeof eco.companyName === 'string' && eco.companyName.trim()
          ? eco.companyName.trim().slice(0, 64)
          : 'Studio Entertainment',
      ...(typeof eco.companyFounded === 'boolean'
        ? { companyFounded: eco.companyFounded }
        : {}),
      ...(typeof eco.companyFoundedAt === 'number' &&
      Number.isFinite(eco.companyFoundedAt)
        ? { companyFoundedAt: eco.companyFoundedAt }
        : {}),
      ...(typeof eco.companyTicker === 'string' && eco.companyTicker.trim()
        ? { companyTicker: eco.companyTicker.trim().toUpperCase().slice(0, 8) }
        : {}),
      ...(typeof eco.companyInitialSharePriceUsd === 'number' &&
      Number.isFinite(eco.companyInitialSharePriceUsd) &&
      eco.companyInitialSharePriceUsd > 0
        ? {
            companyInitialSharePriceUsd: Number(
              eco.companyInitialSharePriceUsd.toFixed(2),
            ),
          }
        : {}),
      ...(eco.companyFoundedSource === 'story' ||
      eco.companyFoundedSource === 'manual'
        ? { companyFoundedSource: eco.companyFoundedSource }
        : {}),
      bankCardLast4:
        typeof eco.bankCardLast4 === 'string' && /^\d{4}$/.test(eco.bankCardLast4)
          ? eco.bankCardLast4
          : '8829',
      transactions,
      ventures,
      ...(managerProfile ? { managerProfile } : {}),
      ...(contracts ? { contracts } : {}),
      ...(totalDisbursedUsd > 0 ? { totalDisbursedUsd } : {}),
      ...(eventInvitations ? { eventInvitations } : {}),
      ...(typeof eco.lastEventsViewedAt === 'number' &&
      Number.isFinite(eco.lastEventsViewedAt) &&
      eco.lastEventsViewedAt > 0
        ? { lastEventsViewedAt: eco.lastEventsViewedAt }
        : {}),
      ...(typeof eco.lastContractsSyncAt === 'number' &&
      Number.isFinite(eco.lastContractsSyncAt)
        ? { lastContractsSyncAt: eco.lastContractsSyncAt }
        : {}),
      ...(typeof eco.lastContractsSyncTurnCount === 'number' &&
      Number.isFinite(eco.lastContractsSyncTurnCount)
        ? {
            lastContractsSyncTurnCount: Math.max(
              0,
              Math.round(eco.lastContractsSyncTurnCount),
            ),
          }
        : {}),
      ...(typeof eco.lastContractsViewedAt === 'number' &&
      Number.isFinite(eco.lastContractsViewedAt) &&
      eco.lastContractsViewedAt > 0
        ? { lastContractsViewedAt: eco.lastContractsViewedAt }
        : {}),
      ...(typeof eco.lastContractTriggerReach === 'number' &&
      Number.isFinite(eco.lastContractTriggerReach) &&
      eco.lastContractTriggerReach >= 0
        ? { lastContractTriggerReach: Math.round(eco.lastContractTriggerReach) }
        : {}),
      ...(typeof eco.lastContractTriggerBestRank === 'number' &&
      Number.isFinite(eco.lastContractTriggerBestRank) &&
      eco.lastContractTriggerBestRank > 0
        ? {
            lastContractTriggerBestRank: Math.round(
              eco.lastContractTriggerBestRank,
            ),
          }
        : {}),
      realEstate,
      garage,
      equipmentCatalog,
      ...(typeof eco.studioName === 'string' && eco.studioName.trim()
        ? { studioName: eco.studioName.trim().slice(0, 72) }
        : {}),
      ...(Array.isArray(eco.studioWavFiles)
        ? (() => {
            const VALID_WAV_PRESETS = new Set<string>([
              'intro_4',
              'verse1_4',
              'pre_chorus_4',
              'hook_4',
              'bridge_4',
              'outro_4',
            ]);
            const wavs: ShowbizStudioWavFile[] = eco.studioWavFiles
              .map((item, idx): ShowbizStudioWavFile | null => {
                if (!item || typeof item !== 'object') return null;
                const w = item as Record<string, unknown>;
                const wTitle =
                  typeof w.title === 'string' ? w.title.trim().slice(0, 100) : '';
                if (!wTitle) return null;
                const fileName =
                  typeof w.fileName === 'string' && w.fileName.trim()
                    ? w.fileName.trim().slice(0, 120)
                    : `${wTitle.replace(/[^a-zA-Z0-9_-]+/g, '_')}.wav`;
                const durationMinutes =
                  typeof w.durationMinutes === 'number' &&
                  Number.isFinite(w.durationMinutes) &&
                  w.durationMinutes > 0
                    ? Math.min(1440, Math.max(5, Math.round(w.durationMinutes)))
                    : 120;
                const audioQualityScore =
                  typeof w.audioQualityScore === 'number' &&
                  Number.isFinite(w.audioQualityScore)
                    ? Math.min(100, Math.max(1, Math.round(w.audioQualityScore)))
                    : 70;
                const lyricBarPresetId =
                  typeof w.lyricBarPresetId === 'string' &&
                  VALID_WAV_PRESETS.has(w.lyricBarPresetId)
                    ? (w.lyricBarPresetId as ShowbizLyricBarPresetId)
                    : undefined;
                const equippedGearNames = Array.isArray(w.equippedGearNames)
                  ? w.equippedGearNames
                      .filter((n): n is string => typeof n === 'string' && Boolean(n.trim()))
                      .map((n) => n.trim().slice(0, 80))
                      .slice(0, 12)
                  : undefined;
                return {
                  id:
                    typeof w.id === 'string' && w.id.trim()
                      ? w.id.trim().slice(0, 64)
                      : `wav_${idx}_${now}`,
                  title: wTitle,
                  fileName,
                  genre:
                    typeof w.genre === 'string' && w.genre.trim()
                      ? w.genre.trim().slice(0, 48)
                      : 'Pop / R&B',
                  lyrics:
                    typeof w.lyrics === 'string' ? w.lyrics.trim().slice(0, 24000) : '',
                  ...(lyricBarPresetId ? { lyricBarPresetId } : {}),
                  ...(typeof w.lyricBarFocusText === 'string' &&
                  w.lyricBarFocusText.trim()
                    ? { lyricBarFocusText: w.lyricBarFocusText.trim().slice(0, 600) }
                    : {}),
                  durationMinutes,
                  durationLabel:
                    typeof w.durationLabel === 'string' && w.durationLabel.trim()
                      ? w.durationLabel.trim().slice(0, 48)
                      : `${Math.floor(durationMinutes / 60)}h ${durationMinutes % 60}p`,
                  recordedAt:
                    typeof w.recordedAt === 'number' && Number.isFinite(w.recordedAt)
                      ? w.recordedAt
                      : now,
                  ...(typeof w.storyTimeLabel === 'string' && w.storyTimeLabel.trim()
                    ? { storyTimeLabel: w.storyTimeLabel.trim().slice(0, 48) }
                    : {}),
                  audioQualityScore,
                  mixStatus: w.mixStatus === 'mixed' ? 'mixed' : 'raw',
                  masterStatus: w.masterStatus === 'mastered' ? 'mastered' : 'unmastered',
                  arrangementStatus:
                    w.arrangementStatus === 'arranged' ? 'arranged' : 'draft',
                  ...(typeof w.arrangementNote === 'string' && w.arrangementNote.trim()
                    ? { arrangementNote: w.arrangementNote.trim().slice(0, 220) }
                    : {}),
                  ...(typeof w.studioNameSnapshot === 'string' &&
                  w.studioNameSnapshot.trim()
                    ? { studioNameSnapshot: w.studioNameSnapshot.trim().slice(0, 72) }
                    : {}),
                  ...(typeof w.studioValueAtRecordUsd === 'number' &&
                  Number.isFinite(w.studioValueAtRecordUsd)
                    ? {
                        studioValueAtRecordUsd: Math.max(
                          0,
                          Number(w.studioValueAtRecordUsd.toFixed(2)),
                        ),
                      }
                    : {}),
                  ...(equippedGearNames && equippedGearNames.length > 0
                    ? { equippedGearNames }
                    : {}),
                  ...(typeof w.coverAvatarData === 'string' && w.coverAvatarData.trim()
                    ? { coverAvatarData: w.coverAvatarData.trim() }
                    : {}),
                  ...(typeof w.coverThumbData === 'string' && w.coverThumbData.trim()
                    ? { coverThumbData: w.coverThumbData.trim() }
                    : {}),
                  ...(typeof w.coverDescription === 'string' && w.coverDescription.trim()
                    ? { coverDescription: w.coverDescription.trim().slice(0, 420) }
                    : {}),
                  ...(() => {
                    const cm = normalizeVisualMeta(w.coverMeta);
                    return cm ? { coverMeta: cm } : {};
                  })(),
                  ...(typeof w.featuringArtist === 'string' && w.featuringArtist.trim()
                    ? { featuringArtist: w.featuringArtist.trim().slice(0, 80) }
                    : {}),
                  ...(typeof w.featuringRole === 'string' && w.featuringRole.trim()
                    ? { featuringRole: w.featuringRole.trim().slice(0, 140) }
                    : {}),
                  ...(typeof w.linkedContractId === 'string' && w.linkedContractId.trim()
                    ? { linkedContractId: w.linkedContractId.trim().slice(0, 64) }
                    : {}),
                  ...(w.releasedToDistro ? { releasedToDistro: true } : {}),
                  ...(typeof w.releaseId === 'string' && w.releaseId.trim()
                    ? { releaseId: w.releaseId.trim().slice(0, 64) }
                    : {}),
                  ...(w.bridgedToStory ? { bridgedToStory: true } : {}),
                };
              })
              .filter((x): x is ShowbizStudioWavFile => Boolean(x))
              .slice(0, 60);
            return wavs.length > 0 ? { studioWavFiles: wavs } : {};
          })()
        : {}),
      ...(Array.isArray(eco.wardrobe)
        ? (() => {
            const wardrobeItems: ShowbizWardrobeItem[] = eco.wardrobe
              .map((raw, idx): ShowbizWardrobeItem | null => {
                if (!raw || typeof raw !== 'object') return null;
                const w = raw as Record<string, unknown>;
                const name = typeof w.name === 'string' ? w.name.trim().slice(0, 100) : '';
                if (!name) return null;
                const slot =
                  typeof w.slot === 'string' &&
                  VALID_WARDROBE_SLOTS.has(w.slot as ShowbizWardrobeSlot)
                    ? (w.slot as ShowbizWardrobeSlot)
                    : 'clothing';
                const source: ShowbizWardrobeItem['source'] =
                  w.source === 'fashion_shop' ||
                  w.source === 'mc_venture_release' ||
                  w.source === 'custom_wardrobe'
                    ? w.source
                    : 'fashion_shop';
                return {
                  id:
                    typeof w.id === 'string' && w.id.trim()
                      ? w.id.trim().slice(0, 80)
                      : `ward_${idx}_${now}`,
                  name,
                  brandId:
                    typeof w.brandId === 'string' && w.brandId.trim()
                      ? w.brandId.trim().slice(0, 64)
                      : 'custom_atelier',
                  brandName:
                    typeof w.brandName === 'string' && w.brandName.trim()
                      ? w.brandName.trim().slice(0, 72)
                      : 'Tủ đồ riêng',
                  slot,
                  categoryLabel:
                    typeof w.categoryLabel === 'string' && w.categoryLabel.trim()
                      ? w.categoryLabel.trim().slice(0, 64)
                      : 'Trang phục',
                  ...(typeof w.styleVibe === 'string' && w.styleVibe.trim()
                    ? { styleVibe: w.styleVibe.trim().slice(0, 120) }
                    : {}),
                  ...(typeof w.material === 'string' && w.material.trim()
                    ? { material: w.material.trim().slice(0, 120) }
                    : {}),
                  ...(typeof w.colorPattern === 'string' && w.colorPattern.trim()
                    ? { colorPattern: w.colorPattern.trim().slice(0, 120) }
                    : {}),
                  ...(typeof w.editionLabel === 'string' && w.editionLabel.trim()
                    ? { editionLabel: w.editionLabel.trim().slice(0, 64) }
                    : {}),
                  priceUsd:
                    typeof w.priceUsd === 'number' && Number.isFinite(w.priceUsd)
                      ? Math.max(0, Number(w.priceUsd.toFixed(2)))
                      : 0,
                  equipped: Boolean(w.equipped),
                  ...(typeof w.imageUrl === 'string' && w.imageUrl.trim()
                    ? { imageUrl: w.imageUrl.trim() }
                    : {}),
                  ...(typeof w.notes === 'string' && w.notes.trim()
                    ? { notes: w.notes.trim().slice(0, 260) }
                    : {}),
                  source,
                  ...(typeof w.ventureId === 'string' && w.ventureId.trim()
                    ? { ventureId: w.ventureId.trim().slice(0, 64) }
                    : {}),
                  ...(typeof w.ventureItemId === 'string' && w.ventureItemId.trim()
                    ? { ventureItemId: w.ventureItemId.trim().slice(0, 64) }
                    : {}),
                  acquiredAt:
                    typeof w.acquiredAt === 'number' && Number.isFinite(w.acquiredAt)
                      ? w.acquiredAt
                      : now,
                };
              })
              .filter((x): x is ShowbizWardrobeItem => Boolean(x))
              .slice(0, 180);
            return wardrobeItems.length > 0 ? { wardrobe: wardrobeItems } : {};
          })()
        : {}),
      ...(Array.isArray(eco.publishedFashionShopProducts)
        ? (() => {
            const pubItems: ShowbizPublishedShopProduct[] = eco.publishedFashionShopProducts
              .map((raw, idx): ShowbizPublishedShopProduct | null => {
                if (!raw || typeof raw !== 'object') return null;
                const p = raw as Record<string, unknown>;
                const name = typeof p.name === 'string' ? p.name.trim().slice(0, 100) : '';
                if (!name) return null;
                const slot =
                  typeof p.slot === 'string' &&
                  VALID_WARDROBE_SLOTS.has(p.slot as ShowbizWardrobeSlot)
                    ? (p.slot as ShowbizWardrobeSlot)
                    : 'clothing';
                const productType: ShowbizFashionProductType =
                  p.productType === 'shoes' ||
                  p.productType === 'tops' ||
                  p.productType === 'bottoms_set' ||
                  p.productType === 'accessories' ||
                  p.productType === 'custom'
                    ? p.productType
                    : 'tops';
                return {
                  id:
                    typeof p.id === 'string' && p.id.trim()
                      ? p.id.trim().slice(0, 96)
                      : `pub_${idx}_${now}`,
                  ventureId:
                    typeof p.ventureId === 'string' && p.ventureId.trim()
                      ? p.ventureId.trim().slice(0, 64)
                      : '',
                  ventureName:
                    typeof p.ventureName === 'string' && p.ventureName.trim()
                      ? p.ventureName.trim().slice(0, 96)
                      : 'BST Thời trang',
                  ventureItemId:
                    typeof p.ventureItemId === 'string' && p.ventureItemId.trim()
                      ? p.ventureItemId.trim().slice(0, 64)
                      : `item_${idx}`,
                  brandId:
                    typeof p.brandId === 'string' && p.brandId.trim()
                      ? p.brandId.trim().slice(0, 64)
                      : 'mc_house',
                  brandName:
                    typeof p.brandName === 'string' && p.brandName.trim()
                      ? p.brandName.trim().slice(0, 72)
                      : 'Studio Entertainment',
                  name,
                  slot,
                  productType,
                  categoryLabel:
                    typeof p.categoryLabel === 'string' && p.categoryLabel.trim()
                      ? p.categoryLabel.trim().slice(0, 64)
                      : 'BST Thời trang',
                  ...(typeof p.subStyle === 'string' && p.subStyle.trim()
                    ? { subStyle: p.subStyle.trim().slice(0, 64) }
                    : {}),
                  ...(typeof p.material === 'string' && p.material.trim()
                    ? { material: p.material.trim().slice(0, 120) }
                    : {}),
                  ...(typeof p.colorPattern === 'string' && p.colorPattern.trim()
                    ? { colorPattern: p.colorPattern.trim().slice(0, 120) }
                    : {}),
                  ...(typeof p.styleVibe === 'string' && p.styleVibe.trim()
                    ? { styleVibe: p.styleVibe.trim().slice(0, 120) }
                    : {}),
                  ...(typeof p.conceptNote === 'string' && p.conceptNote.trim()
                    ? { conceptNote: p.conceptNote.trim().slice(0, 320) }
                    : {}),
                  priceUsd:
                    typeof p.priceUsd === 'number' && Number.isFinite(p.priceUsd)
                      ? Math.max(1, Number(p.priceUsd.toFixed(2)))
                      : 180,
                  unitCostUsd:
                    typeof p.unitCostUsd === 'number' && Number.isFinite(p.unitCostUsd)
                      ? Math.max(0, Number(p.unitCostUsd.toFixed(2)))
                      : 45,
                  batchQty: (() => {
                    return typeof p.batchQty === 'number' && Number.isFinite(p.batchQty)
                      ? Math.max(1, Math.round(p.batchQty))
                      : 100;
                  })(),
                  soldQty: (() => {
                    const bQty =
                      typeof p.batchQty === 'number' && Number.isFinite(p.batchQty)
                        ? Math.max(1, Math.round(p.batchQty))
                        : 100;
                    if (p.releaseStatus !== 'released') return 0;
                    return typeof p.soldQty === 'number' && Number.isFinite(p.soldQty)
                      ? Math.min(bQty, Math.max(0, Math.round(p.soldQty)))
                      : 0;
                  })(),
                  ...(typeof p.imageUrl === 'string' && p.imageUrl.trim()
                    ? { imageUrl: p.imageUrl.trim() }
                    : {}),
                  ...(typeof p.expertScore === 'number' && Number.isFinite(p.expertScore)
                    ? { expertScore: Math.max(0, Math.min(100, Math.round(p.expertScore))) }
                    : {}),
                  ...(p.expertGrade === 'S' ||
                  p.expertGrade === 'A' ||
                  p.expertGrade === 'B' ||
                  p.expertGrade === 'C' ||
                  p.expertGrade === 'D'
                    ? { expertGrade: p.expertGrade }
                    : {}),
                  releaseStatus:
                    p.releaseStatus === 'released' ? 'released' : 'unreleased',
                  ...(p.salesLocked === true ? { salesLocked: true } : {}),
                  publishedAt:
                    typeof p.publishedAt === 'number' && Number.isFinite(p.publishedAt)
                      ? p.publishedAt
                      : now,
                };
              })
              .filter((x): x is ShowbizPublishedShopProduct => Boolean(x))
              .slice(0, 140);
            return pubItems.length > 0 ? { publishedFashionShopProducts: pubItems } : {};
          })()
        : {}),
      ...(Array.isArray(eco.flagshipBranches)
        ? (() => {
            const validStatuses = new Set<FlagshipBranchStatus>([
              'active',
              'paused',
              'preparing',
              'closed',
            ]);
            const validTiers = new Set<FlagshipStoreTier>([
              'flagship',
              'concept_store',
              'popup_atelier',
            ]);
            const validRegions = new Set<FlagshipRegionCode>([
              'us',
              'korea',
              'japan',
              'europe',
              'china_asia',
              'vietnam',
              'other',
            ]);
            const branches: ShowbizFlagshipBranch[] = eco.flagshipBranches
              .map((raw, idx): ShowbizFlagshipBranch | null => {
                if (!raw || typeof raw !== 'object') return null;
                const b = raw as Record<string, unknown>;
                const name = typeof b.name === 'string' ? b.name.trim().slice(0, 84) : '';
                const city = typeof b.city === 'string' ? b.city.trim().slice(0, 48) : '';
                if (!name || !city) return null;
                return {
                  id:
                    typeof b.id === 'string' && b.id.trim()
                      ? b.id.trim().slice(0, 72)
                      : `fls_branch_${idx}_${now}`,
                  name,
                  city,
                  district:
                    typeof b.district === 'string' && b.district.trim()
                      ? b.district.trim().slice(0, 64)
                      : city,
                  country:
                    typeof b.country === 'string' && b.country.trim()
                      ? b.country.trim().slice(0, 48)
                      : 'Quốc tế',
                  regionCode:
                    typeof b.regionCode === 'string' &&
                    validRegions.has(b.regionCode as FlagshipRegionCode)
                      ? (b.regionCode as FlagshipRegionCode)
                      : 'other',
                  storeTier:
                    typeof b.storeTier === 'string' &&
                    validTiers.has(b.storeTier as FlagshipStoreTier)
                      ? (b.storeTier as FlagshipStoreTier)
                      : 'flagship',
                  status:
                    typeof b.status === 'string' &&
                    validStatuses.has(b.status as FlagshipBranchStatus)
                      ? (b.status as FlagshipBranchStatus)
                      : 'active',
                  account: b.account === 'company' ? 'company' : 'personal',
                  setupDepositUsd:
                    typeof b.setupDepositUsd === 'number' && Number.isFinite(b.setupDepositUsd)
                      ? Math.max(0, Math.round(b.setupDepositUsd))
                      : 0,
                  monthlyRentUsd:
                    typeof b.monthlyRentUsd === 'number' && Number.isFinite(b.monthlyRentUsd)
                      ? Math.max(0, Math.round(b.monthlyRentUsd))
                      : 10_000,
                  monthlyOperatingUsd:
                    typeof b.monthlyOperatingUsd === 'number' &&
                    Number.isFinite(b.monthlyOperatingUsd)
                      ? Math.max(0, Math.round(b.monthlyOperatingUsd))
                      : 4_000,
                  capacityUnits:
                    typeof b.capacityUnits === 'number' && Number.isFinite(b.capacityUnits)
                      ? Math.max(20, Math.min(50_000, Math.round(b.capacityUnits)))
                      : 600,
                  ...(Array.isArray(b.allocatedVentureIds) && b.allocatedVentureIds.length > 0
                    ? {
                        allocatedVentureIds: b.allocatedVentureIds
                          .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
                          .slice(0, 40),
                      }
                    : {}),
                  hypeScore:
                    typeof b.hypeScore === 'number' && Number.isFinite(b.hypeScore)
                      ? Math.max(0, Math.min(100, Math.round(b.hypeScore)))
                      : 55,
                  footfallMultiplier:
                    typeof b.footfallMultiplier === 'number' &&
                    Number.isFinite(b.footfallMultiplier)
                      ? Math.max(0.7, Math.min(2.2, Number(b.footfallMultiplier)))
                      : 1.25,
                  openingCompleted: b.openingCompleted === true,
                  ...(typeof b.lastOpeningAt === 'number' && Number.isFinite(b.lastOpeningAt)
                    ? { lastOpeningAt: b.lastOpeningAt }
                    : {}),
                  ...(typeof b.lastSettledMonthKey === 'string' && b.lastSettledMonthKey.trim()
                    ? { lastSettledMonthKey: b.lastSettledMonthKey.trim().slice(0, 24) }
                    : {}),
                  ...(Array.isArray(b.settledMonthKeys)
                    ? {
                        settledMonthKeys: b.settledMonthKeys
                          .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
                          .slice(-36),
                      }
                    : {}),
                  totalUnitsSold:
                    typeof b.totalUnitsSold === 'number' && Number.isFinite(b.totalUnitsSold)
                      ? Math.max(0, Math.round(b.totalUnitsSold))
                      : 0,
                  totalGrossRevenueUsd:
                    typeof b.totalGrossRevenueUsd === 'number' &&
                    Number.isFinite(b.totalGrossRevenueUsd)
                      ? Number(b.totalGrossRevenueUsd.toFixed(2))
                      : 0,
                  totalRentPaidUsd:
                    typeof b.totalRentPaidUsd === 'number' && Number.isFinite(b.totalRentPaidUsd)
                      ? Number(b.totalRentPaidUsd.toFixed(2))
                      : 0,
                  totalOperatingPaidUsd:
                    typeof b.totalOperatingPaidUsd === 'number' &&
                    Number.isFinite(b.totalOperatingPaidUsd)
                      ? Number(b.totalOperatingPaidUsd.toFixed(2))
                      : 0,
                  totalNetProfitUsd:
                    typeof b.totalNetProfitUsd === 'number' && Number.isFinite(b.totalNetProfitUsd)
                      ? Number(b.totalNetProfitUsd.toFixed(2))
                      : 0,
                  monthsSettled:
                    typeof b.monthsSettled === 'number' && Number.isFinite(b.monthsSettled)
                      ? Math.max(0, Math.round(b.monthsSettled))
                      : 0,
                  ...(typeof b.lastSettlementSummary === 'string' &&
                  b.lastSettlementSummary.trim()
                    ? { lastSettlementSummary: b.lastSettlementSummary.trim().slice(0, 220) }
                    : {}),
                  createdAt:
                    typeof b.createdAt === 'number' && Number.isFinite(b.createdAt)
                      ? b.createdAt
                      : now,
                  updatedAt:
                    typeof b.updatedAt === 'number' && Number.isFinite(b.updatedAt)
                      ? b.updatedAt
                      : now,
                };
              })
              .filter((x): x is ShowbizFlagshipBranch => Boolean(x))
              .slice(0, 32);
            return branches.length > 0 ? { flagshipBranches: branches } : {};
          })()
        : {}),
      ...(Array.isArray(eco.flagshipOpeningEvents)
        ? (() => {
            const events: FlagshipOpeningEvent[] = eco.flagshipOpeningEvents
              .map((raw, idx): FlagshipOpeningEvent | null => {
                if (!raw || typeof raw !== 'object') return null;
                const e = raw as Record<string, unknown>;
                const title = typeof e.title === 'string' ? e.title.trim().slice(0, 100) : '';
                if (!title) return null;
                const guests: FlagshipOpeningGuest[] = Array.isArray(e.guests)
                  ? e.guests
                      .map((rg, gi): FlagshipOpeningGuest | null => {
                        if (!rg || typeof rg !== 'object') return null;
                        const g = rg as Record<string, unknown>;
                        const gName =
                          typeof g.name === 'string' ? g.name.trim().slice(0, 64) : '';
                        if (!gName) return null;
                        return {
                          id:
                            typeof g.id === 'string' && g.id.trim()
                              ? g.id.trim().slice(0, 64)
                              : `guest_${gi}`,
                          name: gName,
                          ...(typeof g.handle === 'string' && g.handle.trim()
                            ? { handle: g.handle.trim().slice(0, 48) }
                            : {}),
                          role:
                            typeof g.role === 'string' && g.role.trim()
                              ? g.role.trim().slice(0, 80)
                              : 'Khách mời VIP',
                          ...(typeof g.followers === 'number' && Number.isFinite(g.followers)
                            ? { followers: Math.max(0, Math.round(g.followers)) }
                            : {}),
                          source:
                            g.source === 'contact' || g.source === 'directory'
                              ? g.source
                              : 'custom',
                          feeUsd:
                            typeof g.feeUsd === 'number' && Number.isFinite(g.feeUsd)
                              ? Math.max(0, Math.round(g.feeUsd))
                              : 0,
                          hypeImpact:
                            typeof g.hypeImpact === 'number' && Number.isFinite(g.hypeImpact)
                              ? Math.max(1, Math.min(40, Math.round(g.hypeImpact)))
                              : 10,
                        };
                      })
                      .filter((x): x is FlagshipOpeningGuest => Boolean(x))
                      .slice(0, 8)
                  : [];
                return {
                  id:
                    typeof e.id === 'string' && e.id.trim()
                      ? e.id.trim().slice(0, 72)
                      : `fls_ev_${idx}_${now}`,
                  branchId:
                    typeof e.branchId === 'string' ? e.branchId.trim().slice(0, 72) : '',
                  branchName:
                    typeof e.branchName === 'string' && e.branchName.trim()
                      ? e.branchName.trim().slice(0, 84)
                      : 'Flagship Store',
                  cityLabel:
                    typeof e.cityLabel === 'string' && e.cityLabel.trim()
                      ? e.cityLabel.trim().slice(0, 80)
                      : '',
                  eventType:
                    e.eventType === 'reopening' || e.eventType === 'capsule_launch'
                      ? e.eventType
                      : 'grand_opening',
                  title,
                  guests,
                  totalEventCostUsd:
                    typeof e.totalEventCostUsd === 'number' &&
                    Number.isFinite(e.totalEventCostUsd)
                      ? Math.max(0, Math.round(e.totalEventCostUsd))
                      : 0,
                  hypeGain:
                    typeof e.hypeGain === 'number' && Number.isFinite(e.hypeGain)
                      ? Math.max(0, Math.min(60, Math.round(e.hypeGain)))
                      : 12,
                  mediaReachEstimate:
                    typeof e.mediaReachEstimate === 'number' &&
                    Number.isFinite(e.mediaReachEstimate)
                      ? Math.max(0, Math.round(e.mediaReachEstimate))
                      : 200_000,
                  ...(typeof e.storyDateLabel === 'string' && e.storyDateLabel.trim()
                    ? { storyDateLabel: e.storyDateLabel.trim().slice(0, 48) }
                    : {}),
                  ...(typeof e.storyDayKey === 'string' && e.storyDayKey.trim()
                    ? { storyDayKey: e.storyDayKey.trim().slice(0, 32) }
                    : {}),
                  ...(e.pushedToStory === true ? { pushedToStory: true } : {}),
                  ...(e.publishedToMxh === true ? { publishedToMxh: true } : {}),
                  ...(typeof e.note === 'string' && e.note.trim()
                    ? { note: e.note.trim().slice(0, 260) }
                    : {}),
                  createdAt:
                    typeof e.createdAt === 'number' && Number.isFinite(e.createdAt)
                      ? e.createdAt
                      : now,
                };
              })
              .filter((x): x is FlagshipOpeningEvent => Boolean(x))
              .slice(0, 60);
            return events.length > 0 ? { flagshipOpeningEvents: events } : {};
          })()
        : {}),
      ...(Array.isArray(eco.flagshipMonthlyReports)
        ? (() => {
            const reports: FlagshipMonthlyReport[] = eco.flagshipMonthlyReports
              .map((raw, idx): FlagshipMonthlyReport | null => {
                if (!raw || typeof raw !== 'object') return null;
                const r = raw as Record<string, unknown>;
                const branchName =
                  typeof r.branchName === 'string' ? r.branchName.trim().slice(0, 84) : '';
                if (!branchName) return null;
                return {
                  id:
                    typeof r.id === 'string' && r.id.trim()
                      ? r.id.trim().slice(0, 72)
                      : `fls_rep_${idx}_${now}`,
                  monthKey:
                    typeof r.monthKey === 'string' && r.monthKey.trim()
                      ? r.monthKey.trim().slice(0, 24)
                      : '2025-06',
                  monthLabel:
                    typeof r.monthLabel === 'string' && r.monthLabel.trim()
                      ? r.monthLabel.trim().slice(0, 48)
                      : 'Tháng',
                  branchId:
                    typeof r.branchId === 'string' ? r.branchId.trim().slice(0, 72) : '',
                  branchName,
                  cityLabel:
                    typeof r.cityLabel === 'string' ? r.cityLabel.trim().slice(0, 80) : '',
                  unitsSold:
                    typeof r.unitsSold === 'number' && Number.isFinite(r.unitsSold)
                      ? Math.max(0, Math.round(r.unitsSold))
                      : 0,
                  grossRevenueUsd:
                    typeof r.grossRevenueUsd === 'number' && Number.isFinite(r.grossRevenueUsd)
                      ? Number(r.grossRevenueUsd.toFixed(2))
                      : 0,
                  rentUsd:
                    typeof r.rentUsd === 'number' && Number.isFinite(r.rentUsd)
                      ? Math.max(0, Math.round(r.rentUsd))
                      : 0,
                  operatingCostUsd:
                    typeof r.operatingCostUsd === 'number' &&
                    Number.isFinite(r.operatingCostUsd)
                      ? Math.max(0, Math.round(r.operatingCostUsd))
                      : 0,
                  netCashflowUsd:
                    typeof r.netCashflowUsd === 'number' && Number.isFinite(r.netCashflowUsd)
                      ? Number(r.netCashflowUsd.toFixed(2))
                      : 0,
                  hypeAtSettlement:
                    typeof r.hypeAtSettlement === 'number' &&
                    Number.isFinite(r.hypeAtSettlement)
                      ? Math.max(0, Math.min(100, Math.round(r.hypeAtSettlement)))
                      : 55,
                  account: r.account === 'company' ? 'company' : 'personal',
                  settledAt:
                    typeof r.settledAt === 'number' && Number.isFinite(r.settledAt)
                      ? r.settledAt
                      : now,
                };
              })
              .filter((x): x is FlagshipMonthlyReport => Boolean(x))
              .slice(0, 96);
            return reports.length > 0 ? { flagshipMonthlyReports: reports } : {};
          })()
        : {}),
      ...(typeof eco.assetsSeededFromCharacterAt === 'number' &&
      Number.isFinite(eco.assetsSeededFromCharacterAt)
        ? { assetsSeededFromCharacterAt: eco.assetsSeededFromCharacterAt }
        : {}),
      ...(typeof eco.lastMarketRefreshAt === 'number' &&
      Number.isFinite(eco.lastMarketRefreshAt)
        ? { lastMarketRefreshAt: eco.lastMarketRefreshAt }
        : {}),
      ...(typeof eco.lastChartRefreshAt === 'number' &&
      Number.isFinite(eco.lastChartRefreshAt)
        ? { lastChartRefreshAt: eco.lastChartRefreshAt }
        : {}),
      ...(typeof eco.lastDailyBillboardCycleKey === 'string' &&
      eco.lastDailyBillboardCycleKey.trim()
        ? {
            lastDailyBillboardCycleKey: eco.lastDailyBillboardCycleKey
              .trim()
              .slice(0, 64),
          }
        : {}),
      ...(typeof eco.lastDailyBillboardCycleLabel === 'string' &&
      eco.lastDailyBillboardCycleLabel.trim()
        ? {
            lastDailyBillboardCycleLabel: eco.lastDailyBillboardCycleLabel
              .trim()
              .slice(0, 80),
          }
        : {}),
      ...(typeof eco.dailyBillboardCycleCount === 'number' &&
      Number.isFinite(eco.dailyBillboardCycleCount) &&
      eco.dailyBillboardCycleCount >= 1
        ? {
            dailyBillboardCycleCount: Math.round(eco.dailyBillboardCycleCount),
          }
        : {}),
      ...(typeof eco.lastStorySyncTurnCount === 'number' &&
      Number.isFinite(eco.lastStorySyncTurnCount)
        ? { lastStorySyncTurnCount: Math.max(0, Math.round(eco.lastStorySyncTurnCount)) }
        : {}),
      ...(typeof eco.lastMarketSummary === 'string' && eco.lastMarketSummary.trim()
        ? { lastMarketSummary: eco.lastMarketSummary.trim().slice(0, 180) }
        : {}),
      ...(typeof eco.lastChartSummary === 'string' && eco.lastChartSummary.trim()
        ? { lastChartSummary: eco.lastChartSummary.trim().slice(0, 180) }
        : {}),
      ...(typeof eco.lastFullShowbizSyncAt === 'number' &&
      Number.isFinite(eco.lastFullShowbizSyncAt)
        ? { lastFullShowbizSyncAt: eco.lastFullShowbizSyncAt }
        : {}),
      ...(typeof eco.lastFullShowbizSyncSummary === 'string' &&
      eco.lastFullShowbizSyncSummary.trim()
        ? { lastFullShowbizSyncSummary: eco.lastFullShowbizSyncSummary.trim().slice(0, 220) }
        : {}),
      ...(typeof eco.lastAutoOfferTurnCount === 'number' &&
      Number.isFinite(eco.lastAutoOfferTurnCount)
        ? { lastAutoOfferTurnCount: Math.max(0, Math.round(eco.lastAutoOfferTurnCount)) }
        : {}),
      ...(typeof eco.lastAutoOfferClockMinutes === 'number' &&
      Number.isFinite(eco.lastAutoOfferClockMinutes)
        ? { lastAutoOfferClockMinutes: Math.trunc(eco.lastAutoOfferClockMinutes) }
        : {}),
      ...(typeof eco.lastBigArtistOfferClockMinutes === 'number' &&
      Number.isFinite(eco.lastBigArtistOfferClockMinutes)
        ? { lastBigArtistOfferClockMinutes: Math.trunc(eco.lastBigArtistOfferClockMinutes) }
        : {}),
      ...(Array.isArray(eco.bigArtistOffersWindowClockMinutes)
        ? {
            bigArtistOffersWindowClockMinutes: eco.bigArtistOffersWindowClockMinutes
              .filter((n): n is number => typeof n === 'number' && Number.isFinite(n))
              .map((n) => Math.trunc(n))
              .slice(-12),
          }
        : {}),
      ...(typeof eco.restModeUntilClockMinutes === 'number' &&
      Number.isFinite(eco.restModeUntilClockMinutes)
        ? { restModeUntilClockMinutes: Math.trunc(eco.restModeUntilClockMinutes) }
        : {}),
      ...(Array.isArray(eco.settledStoryIncomeKeys)
        ? (() => {
            const keys = Array.from(
              new Set(
                eco.settledStoryIncomeKeys
                  .filter((k): k is string => typeof k === 'string' && Boolean(k.trim()))
                  .map((k) => k.trim().slice(0, 96)),
              ),
            ).slice(-120);
            return keys.length > 0 ? { settledStoryIncomeKeys: keys } : {};
          })()
        : {}),
    };
  }

  const VALID_TRENDING_CATS = new Set<string>([
    'music',
    'drama',
    'stage',
    'variety',
    'vlog',
    'interview',
  ]);
  const trendingVideos: ShowbizTrendingItem[] | undefined = Array.isArray(
    rec.trendingVideos,
  )
    ? rec.trendingVideos
        .map((item, idx): ShowbizTrendingItem | null => {
          if (!item || typeof item !== 'object') return null;
          const v = item as Record<string, unknown>;
          const title =
            typeof v.title === 'string' ? v.title.trim().slice(0, 140) : '';
          if (!title) return null;
          const rank =
            typeof v.rank === 'number' && Number.isFinite(v.rank)
              ? Math.max(1, Math.min(50, Math.round(v.rank)))
              : idx + 1;
          const category: ShowbizTrendingCategory =
            typeof v.category === 'string' && VALID_TRENDING_CATS.has(v.category)
              ? (v.category as ShowbizTrendingCategory)
              : 'music';
          return {
            id:
              typeof v.id === 'string' && v.id.trim()
                ? v.id.trim()
                : `sb_tr_${idx}_${now}`,
            rank,
            ...(typeof v.prevRank === 'number' && Number.isFinite(v.prevRank)
              ? { prevRank: Math.max(1, Math.min(50, Math.round(v.prevRank))) }
              : {}),
            title,
            channelName:
              typeof v.channelName === 'string' && v.channelName.trim()
                ? v.channelName.trim().slice(0, 64)
                : 'Showbiz Channel',
            channelHandle:
              typeof v.channelHandle === 'string' && v.channelHandle.trim()
                ? v.channelHandle.trim().slice(0, 40)
                : '@showbiz',
            verified: Boolean(v.verified),
            category,
            viewsCount:
              typeof v.viewsCount === 'number' && Number.isFinite(v.viewsCount)
                ? Math.max(0, Math.round(v.viewsCount))
                : 0,
            likesCount:
              typeof v.likesCount === 'number' && Number.isFinite(v.likesCount)
                ? Math.max(0, Math.round(v.likesCount))
                : 0,
            commentsCount:
              typeof v.commentsCount === 'number' &&
              Number.isFinite(v.commentsCount)
                ? Math.max(0, Math.round(v.commentsCount))
                : 0,
            durationLabel:
              typeof v.durationLabel === 'string' && v.durationLabel.trim()
                ? v.durationLabel.trim().slice(0, 16)
                : '3:30',
            publishedLabel:
              typeof v.publishedLabel === 'string' && v.publishedLabel.trim()
                ? v.publishedLabel.trim().slice(0, 48)
                : 'Vừa lên sóng',
            summary:
              typeof v.summary === 'string' ? v.summary.trim().slice(0, 260) : '',
            storyReason:
              typeof v.storyReason === 'string'
                ? v.storyReason.trim().slice(0, 180)
                : '',
            ...(v.isMcRelated ? { isMcRelated: true } : {}),
            ...(typeof v.releaseId === 'string' && v.releaseId.trim()
              ? { releaseId: v.releaseId.trim() }
              : {}),
            ...(typeof v.thumbnailData === 'string' && v.thumbnailData.trim()
              ? { thumbnailData: v.thumbnailData.trim() }
              : {}),
            ...(typeof v.accentGradient === 'string' && v.accentGradient.trim()
              ? { accentGradient: v.accentGradient.trim().slice(0, 160) }
              : {}),
            ...(typeof v.channelSubscribers === 'number' &&
            Number.isFinite(v.channelSubscribers) &&
            v.channelSubscribers >= 0
              ? { channelSubscribers: Math.round(v.channelSubscribers) }
              : {}),
            ...(typeof v.channelInstaFollowers === 'number' &&
            Number.isFinite(v.channelInstaFollowers) &&
            v.channelInstaFollowers >= 0
              ? { channelInstaFollowers: Math.round(v.channelInstaFollowers) }
              : {}),
            ...(Array.isArray(v.comments)
              ? {
                  comments: v.comments
                    .map((cm, cIdx): ShowbizMusicComment | null => {
                      if (!cm || typeof cm !== 'object') return null;
                      const c = cm as Record<string, unknown>;
                      const text =
                        typeof c.text === 'string' ? c.text.trim().slice(0, 420) : '';
                      if (!text) return null;
                      const tone =
                        c.tone === 'fan' ||
                        c.tone === 'stan' ||
                        c.tone === 'netizen' ||
                        c.tone === 'hater' ||
                        c.tone === 'critic' ||
                        c.tone === 'npc'
                          ? c.tone
                          : 'netizen';
                      return {
                        id:
                          typeof c.id === 'string' && c.id.trim()
                            ? c.id.trim()
                            : `sb_tr_cm_${idx}_${cIdx}_${now}`,
                        authorName:
                          typeof c.authorName === 'string' && c.authorName.trim()
                            ? c.authorName.trim().slice(0, 56)
                            : 'Khán giả',
                        authorHandle:
                          typeof c.authorHandle === 'string' && c.authorHandle.trim()
                            ? c.authorHandle.trim().slice(0, 40)
                            : '@viewer',
                        tone,
                        ...(typeof c.badgeLabel === 'string' && c.badgeLabel.trim()
                          ? { badgeLabel: c.badgeLabel.trim().slice(0, 36) }
                          : {}),
                        text,
                        likes:
                          typeof c.likes === 'number' && Number.isFinite(c.likes)
                            ? Math.max(0, Math.round(c.likes))
                            : 0,
                        ...(c.likedByMc ? { likedByMc: true } : {}),
                        ...(typeof c.artistHeartedBy === 'string' && c.artistHeartedBy.trim()
                          ? { artistHeartedBy: c.artistHeartedBy.trim().slice(0, 64) }
                          : {}),
                        ...(() => {
                          const reps = normalizeMusicCommentReplies(
                            c.replies,
                            now,
                            `sb_tr_rep_${idx}_${cIdx}`,
                          );
                          return reps ? { replies: reps } : {};
                        })(),
                        createdAt:
                          typeof c.createdAt === 'number' && Number.isFinite(c.createdAt)
                            ? c.createdAt
                            : now,
                        ...(typeof c.storyTimeLabel === 'string' && c.storyTimeLabel.trim()
                          ? { storyTimeLabel: c.storyTimeLabel.trim().slice(0, 40) }
                          : {}),
                        ...(c.isMc ? { isMc: true } : {}),
                      };
                    })
                    .filter((x): x is ShowbizMusicComment => Boolean(x))
                    .slice(0, 40),
                }
              : {}),
            updatedAt:
              typeof v.updatedAt === 'number' && Number.isFinite(v.updatedAt)
                ? v.updatedAt
                : now,
            ...(typeof v.bridgedToStoryAt === 'number' &&
            Number.isFinite(v.bridgedToStoryAt)
              ? { bridgedToStoryAt: v.bridgedToStoryAt }
              : {}),
          };
        })
        .filter((x): x is ShowbizTrendingItem => Boolean(x))
        .slice(0, 24)
    : undefined;

  const VALID_RELEASE_TYPES = new Set<string>([
    'single',
    'mv',
    'demo',
    'live',
    'ep',
    'mixtape',
    'album',
  ]);
  const VALID_FAN_TONES = new Set<string>([
    'fan',
    'stan',
    'netizen',
    'hater',
    'critic',
    'npc',
  ]);

  const musicReleases: ShowbizMusicRelease[] | undefined = Array.isArray(
    rec.musicReleases,
  )
    ? rec.musicReleases
        .map((item, idx): ShowbizMusicRelease | null => {
          if (!item || typeof item !== 'object') return null;
          const r = item as Record<string, unknown>;
          const title =
            typeof r.title === 'string' ? r.title.trim().slice(0, 110) : '';
          if (!title) return null;
          const releaseType: ShowbizMusicReleaseType =
            typeof r.releaseType === 'string' &&
            VALID_RELEASE_TYPES.has(r.releaseType)
              ? (r.releaseType as ShowbizMusicReleaseType)
              : 'single';
          const comments: ShowbizMusicComment[] = Array.isArray(r.comments)
            ? r.comments
                .map((cm, cIdx): ShowbizMusicComment | null => {
                  if (!cm || typeof cm !== 'object') return null;
                  const cObj = cm as Record<string, unknown>;
                  const text =
                    typeof cObj.text === 'string'
                      ? cObj.text.trim().slice(0, 360)
                      : '';
                  if (!text) return null;
                  const tone: ShowbizFanCommentTone =
                    typeof cObj.tone === 'string' &&
                    VALID_FAN_TONES.has(cObj.tone)
                      ? (cObj.tone as ShowbizFanCommentTone)
                      : 'fan';
                  return {
                    id:
                      typeof cObj.id === 'string' && cObj.id.trim()
                        ? cObj.id.trim()
                        : `sb_mc_${idx}_${cIdx}_${now}`,
                    authorName:
                      typeof cObj.authorName === 'string' &&
                      cObj.authorName.trim()
                        ? cObj.authorName.trim().slice(0, 56)
                        : 'Fan âm nhạc',
                    authorHandle:
                      typeof cObj.authorHandle === 'string' &&
                      cObj.authorHandle.trim()
                        ? cObj.authorHandle.trim().slice(0, 36)
                        : '@fanmusic',
                    tone,
                    ...(typeof cObj.badgeLabel === 'string' &&
                    cObj.badgeLabel.trim()
                      ? { badgeLabel: cObj.badgeLabel.trim().slice(0, 32) }
                      : {}),
                    text,
                    likes:
                      typeof cObj.likes === 'number' &&
                      Number.isFinite(cObj.likes)
                        ? Math.max(0, Math.round(cObj.likes))
                        : 0,
                    ...(cObj.likedByMc ? { likedByMc: true } : {}),
                    createdAt:
                      typeof cObj.createdAt === 'number' &&
                      Number.isFinite(cObj.createdAt)
                        ? cObj.createdAt
                        : now,
                    ...(typeof cObj.storyTimeLabel === 'string' &&
                    cObj.storyTimeLabel.trim()
                      ? {
                          storyTimeLabel: cObj.storyTimeLabel
                            .trim()
                            .slice(0, 40),
                        }
                      : {}),
                    ...(cObj.isMc ? { isMc: true } : {}),
                  };
                })
                .filter((x): x is ShowbizMusicComment => Boolean(x))
                .slice(0, 80)
            : [];
          const VALID_BAR_PRESETS = new Set<string>([
            'intro_4',
            'verse1_4',
            'pre_chorus_4',
            'hook_4',
            'bridge_4',
            'outro_4',
          ]);
          const VALID_DIST_PLATFORMS = new Set<string>([
            'youtube',
            'spotify',
            'billboard',
            'insta',
          ]);
          const tracks: ShowbizReleaseTrackItem[] | undefined = Array.isArray(r.tracks)
            ? r.tracks
                .map((tr, trIdx): ShowbizReleaseTrackItem | null => {
                  if (!tr || typeof tr !== 'object') return null;
                  const tObj = tr as Record<string, unknown>;
                  const trTitle =
                    typeof tObj.title === 'string'
                      ? tObj.title.trim().slice(0, 100)
                      : '';
                  if (!trTitle) return null;
                  const trPreset =
                    typeof tObj.lyricBarPresetId === 'string' &&
                    VALID_BAR_PRESETS.has(tObj.lyricBarPresetId)
                      ? (tObj.lyricBarPresetId as ShowbizLyricBarPresetId)
                      : undefined;
                  return {
                    id:
                      typeof tObj.id === 'string' && tObj.id.trim()
                        ? tObj.id.trim()
                        : `sb_tr_${idx}_${trIdx + 1}`,
                    trackNumber:
                      typeof tObj.trackNumber === 'number' &&
                      Number.isFinite(tObj.trackNumber) &&
                      tObj.trackNumber >= 1
                        ? Math.round(tObj.trackNumber)
                        : trIdx + 1,
                    title: trTitle,
                    ...(typeof tObj.featuredArtist === 'string' &&
                    tObj.featuredArtist.trim()
                      ? { featuredArtist: tObj.featuredArtist.trim().slice(0, 80) }
                      : {}),
                    ...(typeof tObj.genre === 'string' && tObj.genre.trim()
                      ? { genre: tObj.genre.trim().slice(0, 48) }
                      : {}),
                    ...(typeof tObj.description === 'string' &&
                    tObj.description.trim()
                      ? { description: tObj.description.trim().slice(0, 600) }
                      : {}),
                    ...(typeof tObj.lyrics === 'string' && tObj.lyrics.trim()
                      ? { lyrics: tObj.lyrics.trim().slice(0, 12000) }
                      : {}),
                    ...(trPreset ? { lyricBarPresetId: trPreset } : {}),
                    ...(typeof tObj.lyricBarFocusText === 'string' &&
                    tObj.lyricBarFocusText.trim()
                      ? { lyricBarFocusText: tObj.lyricBarFocusText.trim().slice(0, 600) }
                      : {}),
                    ...(typeof tObj.spotifyStreams === 'number' &&
                    Number.isFinite(tObj.spotifyStreams)
                      ? { spotifyStreams: Math.max(0, Math.round(tObj.spotifyStreams)) }
                      : {}),
                    ...(typeof tObj.spotifyDailyStreams === 'number' &&
                    Number.isFinite(tObj.spotifyDailyStreams)
                      ? {
                          spotifyDailyStreams: Math.max(
                            0,
                            Math.round(tObj.spotifyDailyStreams),
                          ),
                        }
                      : {}),
                    ...(typeof tObj.viewsCount === 'number' &&
                    Number.isFinite(tObj.viewsCount)
                      ? { viewsCount: Math.max(0, Math.round(tObj.viewsCount)) }
                      : {}),
                    ...(typeof tObj.spotifyGlobalRank === 'number' &&
                    Number.isFinite(tObj.spotifyGlobalRank) &&
                    tObj.spotifyGlobalRank >= 1
                      ? {
                          spotifyGlobalRank: Math.min(
                            100,
                            Math.round(tObj.spotifyGlobalRank),
                          ),
                        }
                      : {}),
                    ...(typeof tObj.spotifyRegionalRank === 'number' &&
                    Number.isFinite(tObj.spotifyRegionalRank) &&
                    tObj.spotifyRegionalRank >= 1
                      ? {
                          spotifyRegionalRank: Math.min(
                            100,
                            Math.round(tObj.spotifyRegionalRank),
                          ),
                        }
                      : {}),
                    ...(typeof tObj.spotifyPeakRank === 'number' &&
                    Number.isFinite(tObj.spotifyPeakRank) &&
                    tObj.spotifyPeakRank >= 1
                      ? {
                          spotifyPeakRank: Math.min(
                            100,
                            Math.round(tObj.spotifyPeakRank),
                          ),
                        }
                      : {}),
                    ...(typeof tObj.billboardCurrentRank === 'number' &&
                    Number.isFinite(tObj.billboardCurrentRank) &&
                    tObj.billboardCurrentRank >= 1
                      ? {
                          billboardCurrentRank: Math.min(
                            100,
                            Math.round(tObj.billboardCurrentRank),
                          ),
                        }
                      : {}),
                    ...(typeof tObj.billboardPeakRank === 'number' &&
                    Number.isFinite(tObj.billboardPeakRank) &&
                    tObj.billboardPeakRank >= 1
                      ? {
                          billboardPeakRank: Math.min(
                            100,
                            Math.round(tObj.billboardPeakRank),
                          ),
                        }
                      : {}),
                    ...(typeof tObj.melonCurrentRank === 'number' &&
                    Number.isFinite(tObj.melonCurrentRank) &&
                    tObj.melonCurrentRank >= 1
                      ? {
                          melonCurrentRank: Math.min(
                            100,
                            Math.round(tObj.melonCurrentRank),
                          ),
                        }
                      : {}),
                  };
                })
                .filter((x): x is ShowbizReleaseTrackItem => Boolean(x))
                .slice(0, 30)
            : undefined;
          const lyricBarPresetId: ShowbizLyricBarPresetId | undefined =
            typeof r.lyricBarPresetId === 'string' &&
            VALID_BAR_PRESETS.has(r.lyricBarPresetId)
              ? (r.lyricBarPresetId as ShowbizLyricBarPresetId)
              : undefined;
          const distributedPlatforms: ShowbizDistributionPlatform[] | undefined =
            Array.isArray(r.distributedPlatforms)
              ? Array.from(
                  new Set(
                    r.distributedPlatforms.filter(
                      (p): p is ShowbizDistributionPlatform =>
                        typeof p === 'string' && VALID_DIST_PLATFORMS.has(p),
                    ),
                  ),
                )
              : undefined;
          return {
            id:
              typeof r.id === 'string' && r.id.trim()
                ? r.id.trim()
                : `sb_rel_${idx}_${now}`,
            title,
            releaseType,
            genre:
              typeof r.genre === 'string' && r.genre.trim()
                ? r.genre.trim().slice(0, 48)
                : 'Pop / R&B',
            artistName:
              typeof r.artistName === 'string' && r.artistName.trim()
                ? r.artistName.trim().slice(0, 64)
                : 'Nghệ sĩ',
            artistHandle:
              typeof r.artistHandle === 'string' && r.artistHandle.trim()
                ? r.artistHandle.trim().slice(0, 36)
                : '@artist',
            description:
              typeof r.description === 'string'
                ? r.description.trim().slice(0, 800)
                : '',
            ...(tracks && tracks.length > 0 ? { tracks } : {}),
            ...(typeof r.lyrics === 'string' && r.lyrics.trim()
              ? { lyrics: r.lyrics.trim().slice(0, 24000) }
              : {}),
            ...(lyricBarPresetId ? { lyricBarPresetId } : {}),
            ...(typeof r.lyricBarFocusText === 'string' &&
            r.lyricBarFocusText.trim()
              ? { lyricBarFocusText: r.lyricBarFocusText.trim().slice(0, 600) }
              : {}),
            ...(typeof r.distributorName === 'string' && r.distributorName.trim()
              ? { distributorName: r.distributorName.trim().slice(0, 64) }
              : {}),
            ...(distributedPlatforms && distributedPlatforms.length > 0
              ? { distributedPlatforms }
              : {}),
            ...(typeof r.spotifyStreams === 'number' &&
            Number.isFinite(r.spotifyStreams)
              ? { spotifyStreams: Math.max(0, Math.round(r.spotifyStreams)) }
              : {}),
            ...(typeof r.spotifyDailyStreams === 'number' &&
            Number.isFinite(r.spotifyDailyStreams)
              ? {
                  spotifyDailyStreams: Math.max(
                    0,
                    Math.round(r.spotifyDailyStreams),
                  ),
                }
              : {}),
            ...(typeof r.royaltyEarnedUsd === 'number' &&
            Number.isFinite(r.royaltyEarnedUsd)
              ? { royaltyEarnedUsd: Math.max(0, Number(r.royaltyEarnedUsd.toFixed(2))) }
              : {}),
            ...(typeof r.royaltyPaidUsd === 'number' &&
            Number.isFinite(r.royaltyPaidUsd)
              ? { royaltyPaidUsd: Math.max(0, Number(r.royaltyPaidUsd.toFixed(2))) }
              : {}),
            ...(typeof r.sourceWavId === 'string' && r.sourceWavId.trim()
              ? { sourceWavId: r.sourceWavId.trim().slice(0, 64) }
              : {}),
            ...(typeof r.sourceWavFileName === 'string' && r.sourceWavFileName.trim()
              ? { sourceWavFileName: r.sourceWavFileName.trim().slice(0, 120) }
              : {}),
            ...(typeof r.audioQualityScore === 'number' &&
            Number.isFinite(r.audioQualityScore)
              ? {
                  audioQualityScore: Math.min(
                    100,
                    Math.max(1, Math.round(r.audioQualityScore)),
                  ),
                }
              : {}),
            ...(typeof r.billboardCurrentRank === 'number' &&
            Number.isFinite(r.billboardCurrentRank) &&
            r.billboardCurrentRank >= 1
              ? {
                  billboardCurrentRank: Math.min(
                    100,
                    Math.round(r.billboardCurrentRank),
                  ),
                }
              : {}),
            ...(typeof r.billboardPeakRank === 'number' &&
            Number.isFinite(r.billboardPeakRank) &&
            r.billboardPeakRank >= 1
              ? {
                  billboardPeakRank: Math.min(100, Math.round(r.billboardPeakRank)),
                }
              : {}),
            ...(typeof r.albumChartCurrentRank === 'number' &&
            Number.isFinite(r.albumChartCurrentRank) &&
            r.albumChartCurrentRank >= 1
              ? {
                  albumChartCurrentRank: Math.min(
                    100,
                    Math.round(r.albumChartCurrentRank),
                  ),
                }
              : {}),
            ...(typeof r.albumChartPeakRank === 'number' &&
            Number.isFinite(r.albumChartPeakRank) &&
            r.albumChartPeakRank >= 1
              ? {
                  albumChartPeakRank: Math.min(
                    100,
                    Math.round(r.albumChartPeakRank),
                  ),
                }
              : {}),
            ...(typeof r.spotifyAlbumRank === 'number' &&
            Number.isFinite(r.spotifyAlbumRank) &&
            r.spotifyAlbumRank >= 1
              ? {
                  spotifyAlbumRank: Math.min(
                    100,
                    Math.round(r.spotifyAlbumRank),
                  ),
                }
              : {}),
            ...(typeof r.spotifyAlbumPeakRank === 'number' &&
            Number.isFinite(r.spotifyAlbumPeakRank) &&
            r.spotifyAlbumPeakRank >= 1
              ? {
                  spotifyAlbumPeakRank: Math.min(
                    100,
                    Math.round(r.spotifyAlbumPeakRank),
                  ),
                }
              : {}),
            ...(Array.isArray(r.syncedNewsMilestones)
              ? (() => {
                  const ms = r.syncedNewsMilestones
                    .filter((m): m is string => typeof m === 'string' && Boolean(m.trim()))
                    .map((m) => m.trim().slice(0, 64))
                    .slice(0, 24);
                  return ms.length > 0 ? { syncedNewsMilestones: ms } : {};
                })()
              : {}),
            ...(typeof r.coverAvatarData === 'string' &&
            r.coverAvatarData.trim()
              ? { coverAvatarData: r.coverAvatarData.trim() }
              : {}),
            ...(typeof r.coverThumbData === 'string' &&
            r.coverThumbData.trim()
              ? { coverThumbData: r.coverThumbData.trim() }
              : {}),
            ...(typeof r.coverDescription === 'string' &&
            r.coverDescription.trim()
              ? { coverDescription: r.coverDescription.trim().slice(0, 420) }
              : {}),
            ...(() => {
              const cm = normalizeVisualMeta(r.coverMeta);
              return cm ? { coverMeta: cm } : {};
            })(),
            ...(typeof r.featuringArtist === 'string' &&
            r.featuringArtist.trim()
              ? { featuringArtist: r.featuringArtist.trim().slice(0, 80) }
              : {}),
            ...(typeof r.featuringRole === 'string' &&
            r.featuringRole.trim()
              ? { featuringRole: r.featuringRole.trim().slice(0, 140) }
              : {}),
            ...(typeof r.coverPrompt === 'string' && r.coverPrompt.trim()
              ? { coverPrompt: r.coverPrompt.trim().slice(0, 500) }
              : {}),
            viewsCount:
              typeof r.viewsCount === 'number' && Number.isFinite(r.viewsCount)
                ? Math.max(0, Math.round(r.viewsCount))
                : 0,
            likesCount:
              typeof r.likesCount === 'number' && Number.isFinite(r.likesCount)
                ? Math.max(0, Math.round(r.likesCount))
                : 0,
            sharesCount:
              typeof r.sharesCount === 'number' &&
              Number.isFinite(r.sharesCount)
                ? Math.max(0, Math.round(r.sharesCount))
                : 0,
            ...(r.likedByMc ? { likedByMc: true } : {}),
            ...(typeof r.trendingRank === 'number' &&
            Number.isFinite(r.trendingRank) &&
            r.trendingRank >= 1
              ? { trendingRank: Math.min(100, Math.round(r.trendingRank)) }
              : {}),
            ...(typeof r.fanBuzzSummary === 'string' && r.fanBuzzSummary.trim()
              ? { fanBuzzSummary: r.fanBuzzSummary.trim().slice(0, 200) }
              : {}),
            comments,
            createdAt:
              typeof r.createdAt === 'number' && Number.isFinite(r.createdAt)
                ? r.createdAt
                : now,
            ...(typeof r.storyTimeLabel === 'string' && r.storyTimeLabel.trim()
              ? { storyTimeLabel: r.storyTimeLabel.trim().slice(0, 48) }
              : {}),
            ...(typeof r.lastRefreshedAt === 'number' &&
            Number.isFinite(r.lastRefreshedAt)
              ? { lastRefreshedAt: r.lastRefreshedAt }
              : {}),
            ...(typeof r.bridgedToStoryAt === 'number' &&
            Number.isFinite(r.bridgedToStoryAt)
              ? { bridgedToStoryAt: r.bridgedToStoryAt }
              : {}),
          };
        })
        .filter((x): x is ShowbizMusicRelease => Boolean(x))
        .slice(0, 40)
    : undefined;

  const VALID_NEWS_CATS = new Set<string>([
    'drama',
    'interview',
    'music',
    'fashion',
    'industry',
  ]);
  const newsArticles: ShowbizNewsArticle[] | undefined = Array.isArray(
    rec.newsArticles,
  )
    ? rec.newsArticles
        .map((item, idx): ShowbizNewsArticle | null => {
          if (!item || typeof item !== 'object') return null;
          const a = item as Record<string, unknown>;
          const headline =
            typeof a.headline === 'string'
              ? a.headline.trim().slice(0, 160)
              : '';
          if (!headline) return null;
          const category: ShowbizNewsCategory =
            typeof a.category === 'string' && VALID_NEWS_CATS.has(a.category)
              ? (a.category as ShowbizNewsCategory)
              : 'drama';
          const bodyParagraphs = Array.isArray(a.bodyParagraphs)
            ? a.bodyParagraphs
                .map((p) => (typeof p === 'string' ? p.trim().slice(0, 600) : ''))
                .filter(Boolean)
                .slice(0, 12)
            : [];
          const relatedCharacters = Array.isArray(a.relatedCharacters)
            ? a.relatedCharacters
                .map((c) => (typeof c === 'string' ? c.trim().slice(0, 48) : ''))
                .filter(Boolean)
                .slice(0, 8)
            : [];
          return {
            id:
              typeof a.id === 'string' && a.id.trim()
                ? a.id.trim()
                : `sb_news_${idx}_${now}`,
            headline,
            subheadline:
              typeof a.subheadline === 'string'
                ? a.subheadline.trim().slice(0, 240)
                : '',
            category,
            sourceOutlet:
              typeof a.sourceOutlet === 'string' && a.sourceOutlet.trim()
                ? a.sourceOutlet.trim().slice(0, 56)
                : 'Showbiz Daily',
            ...(typeof a.authorByline === 'string' && a.authorByline.trim()
              ? { authorByline: a.authorByline.trim().slice(0, 64) }
              : {}),
            publishedLabel:
              typeof a.publishedLabel === 'string' && a.publishedLabel.trim()
                ? a.publishedLabel.trim().slice(0, 48)
                : 'Vừa cập nhật',
            readMinutes:
              typeof a.readMinutes === 'number' &&
              Number.isFinite(a.readMinutes)
                ? Math.max(1, Math.min(20, Math.round(a.readMinutes)))
                : 3,
            bodyParagraphs:
              bodyParagraphs.length > 0
                ? bodyParagraphs
                : [
                    typeof a.subheadline === 'string' && a.subheadline.trim()
                      ? a.subheadline.trim()
                      : headline,
                  ],
            relatedCharacters,
            ...(typeof a.quoteHighlight === 'string' && a.quoteHighlight.trim()
              ? { quoteHighlight: a.quoteHighlight.trim().slice(0, 260) }
              : {}),
            ...(typeof a.thumbnailData === 'string' && a.thumbnailData.trim()
              ? { thumbnailData: a.thumbnailData.trim() }
              : {}),
            ...(typeof a.thumbnailPrompt === 'string' &&
            a.thumbnailPrompt.trim()
              ? { thumbnailPrompt: a.thumbnailPrompt.trim().slice(0, 360) }
              : {}),
            ...(typeof a.accentGradient === 'string' && a.accentGradient.trim()
              ? { accentGradient: a.accentGradient.trim().slice(0, 160) }
              : {}),
            viewsCount:
              typeof a.viewsCount === 'number' && Number.isFinite(a.viewsCount)
                ? Math.max(0, Math.round(a.viewsCount))
                : 0,
            ...(a.isBreaking ? { isBreaking: true } : {}),
            createdAt:
              typeof a.createdAt === 'number' && Number.isFinite(a.createdAt)
                ? a.createdAt
                : now,
            ...(typeof a.bridgedToStoryAt === 'number' &&
            Number.isFinite(a.bridgedToStoryAt)
              ? { bridgedToStoryAt: a.bridgedToStoryAt }
              : {}),
            ...(typeof a.storyClockMinutes === 'number' &&
            Number.isFinite(a.storyClockMinutes)
              ? { storyClockMinutes: Math.trunc(a.storyClockMinutes) }
              : {}),
            ...(typeof a.storyDateLabel === 'string' && a.storyDateLabel.trim()
              ? { storyDateLabel: a.storyDateLabel.trim().slice(0, 48) }
              : {}),
            ...(typeof a.storyDayKey === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(a.storyDayKey.trim())
              ? { storyDayKey: a.storyDayKey.trim() }
              : {}),
            ...(Array.isArray(a.comments)
              ? {
                  comments: a.comments
                    .map((cm, cIdx): ShowbizMusicComment | null => {
                      if (!cm || typeof cm !== 'object') return null;
                      const c = cm as Record<string, unknown>;
                      const text =
                        typeof c.text === 'string' ? c.text.trim().slice(0, 420) : '';
                      if (!text) return null;
                      const tone =
                        c.tone === 'fan' ||
                        c.tone === 'stan' ||
                        c.tone === 'netizen' ||
                        c.tone === 'hater' ||
                        c.tone === 'critic' ||
                        c.tone === 'npc'
                          ? c.tone
                          : 'netizen';
                      return {
                        id:
                          typeof c.id === 'string' && c.id.trim()
                            ? c.id.trim()
                            : `sb_news_cm_${idx}_${cIdx}_${now}`,
                        authorName:
                          typeof c.authorName === 'string' && c.authorName.trim()
                            ? c.authorName.trim().slice(0, 56)
                            : 'Độc giả',
                        authorHandle:
                          typeof c.authorHandle === 'string' && c.authorHandle.trim()
                            ? c.authorHandle.trim().slice(0, 40)
                            : '@reader',
                        tone,
                        ...(typeof c.badgeLabel === 'string' && c.badgeLabel.trim()
                          ? { badgeLabel: c.badgeLabel.trim().slice(0, 36) }
                          : {}),
                        text,
                        likes:
                          typeof c.likes === 'number' && Number.isFinite(c.likes)
                            ? Math.max(0, Math.round(c.likes))
                            : 0,
                        ...(c.likedByMc ? { likedByMc: true } : {}),
                        ...(typeof c.artistHeartedBy === 'string' && c.artistHeartedBy.trim()
                          ? { artistHeartedBy: c.artistHeartedBy.trim().slice(0, 64) }
                          : {}),
                        ...(() => {
                          const reps = normalizeMusicCommentReplies(
                            c.replies,
                            now,
                            `sb_news_rep_${idx}_${cIdx}`,
                          );
                          return reps ? { replies: reps } : {};
                        })(),
                        createdAt:
                          typeof c.createdAt === 'number' && Number.isFinite(c.createdAt)
                            ? c.createdAt
                            : now,
                        ...(typeof c.storyTimeLabel === 'string' && c.storyTimeLabel.trim()
                          ? { storyTimeLabel: c.storyTimeLabel.trim().slice(0, 40) }
                          : {}),
                        ...(c.isMc ? { isMc: true } : {}),
                      };
                    })
                    .filter((x): x is ShowbizMusicComment => Boolean(x))
                    .slice(0, 35),
                }
              : {}),
          };
        })
        .filter((x): x is ShowbizNewsArticle => Boolean(x))
        .slice(0, 30)
    : undefined;

  const VALID_REGIONS = new Set<string>([
    'us_west_global',
    'us_east_global',
    'global_international',
    'kpop_korea',
    'vpop_vietnam',
    'uk_europe',
    'jpop_japan',
  ]);
  const VALID_YT_CREATOR_TYPES = new Set<string>([
    'artist',
    'label',
    'streamer',
    'vlogger',
    'entertainment',
    'podcast',
    'npc',
  ]);
  const VALID_FAME_TIERS = new Set<string>([
    'auto',
    'unknown',
    'rookie',
    'rising',
    'established',
    'star',
    'superstar',
  ]);
  const VALID_DIST_PLATFORMS_TOP = new Set<string>([
    'youtube',
    'spotify',
    'billboard',
    'insta',
  ]);

  const activeRegion: ShowbizRegionId | undefined =
    typeof rec.activeRegion === 'string' && VALID_REGIONS.has(rec.activeRegion)
      ? (rec.activeRegion as ShowbizRegionId)
      : undefined;

  let creatorStats: ShowbizCreatorStats | undefined;
  if (rec.creatorStats && typeof rec.creatorStats === 'object') {
    const cs = rec.creatorStats as Record<string, unknown>;
    const instaFollowers =
      typeof cs.instaFollowers === 'number' &&
      Number.isFinite(cs.instaFollowers)
        ? Math.max(0, Math.round(cs.instaFollowers))
        : 0;
    const youtubeSubscribers =
      typeof cs.youtubeSubscribers === 'number' &&
      Number.isFinite(cs.youtubeSubscribers)
        ? Math.max(0, Math.round(cs.youtubeSubscribers))
        : 0;
    const csRegion =
      typeof cs.activeRegion === 'string' && VALID_REGIONS.has(cs.activeRegion)
        ? (cs.activeRegion as ShowbizRegionId)
        : undefined;
    creatorStats = {
      instaFollowers,
      ...(typeof cs.instaDelta === 'number' &&
      Number.isFinite(cs.instaDelta) &&
      cs.instaDelta !== 0
        ? { instaDelta: Math.round(cs.instaDelta) }
        : {}),
      youtubeSubscribers,
      ...(typeof cs.youtubeDelta === 'number' &&
      Number.isFinite(cs.youtubeDelta) &&
      cs.youtubeDelta !== 0
        ? { youtubeDelta: Math.round(cs.youtubeDelta) }
        : {}),
      ...(typeof cs.spotifyMonthlyListeners === 'number' &&
      Number.isFinite(cs.spotifyMonthlyListeners) &&
      cs.spotifyMonthlyListeners >= 0
        ? { spotifyMonthlyListeners: Math.round(cs.spotifyMonthlyListeners) }
        : {}),
      ...(typeof cs.spotifyTotalStreams === 'number' &&
      Number.isFinite(cs.spotifyTotalStreams) &&
      cs.spotifyTotalStreams >= 0
        ? { spotifyTotalStreams: Math.round(cs.spotifyTotalStreams) }
        : {}),
      ...(typeof cs.fameTierLabel === 'string' && cs.fameTierLabel.trim()
        ? { fameTierLabel: cs.fameTierLabel.trim().slice(0, 48) }
        : {}),
      ...(cs.mainYoutubeRankInTop100 === null
        ? { mainYoutubeRankInTop100: null }
        : typeof cs.mainYoutubeRankInTop100 === 'number' &&
            Number.isFinite(cs.mainYoutubeRankInTop100) &&
            cs.mainYoutubeRankInTop100 >= 1
          ? {
              mainYoutubeRankInTop100: Math.min(
                100,
                Math.round(cs.mainYoutubeRankInTop100),
              ),
            }
          : {}),
      ...(typeof cs.youtubeTop100CutoffSubs === 'number' &&
      Number.isFinite(cs.youtubeTop100CutoffSubs) &&
      cs.youtubeTop100CutoffSubs > 0
        ? { youtubeTop100CutoffSubs: Math.round(cs.youtubeTop100CutoffSubs) }
        : {}),
      ...(csRegion ? { activeRegion: csRegion } : {}),
      ...(typeof cs.lastSyncedAt === 'number' &&
      Number.isFinite(cs.lastSyncedAt)
        ? { lastSyncedAt: cs.lastSyncedAt }
        : {}),
    };
  }

  const youtubeSubLeaderboard: ShowbizYoutubeChannelEntry[] | undefined =
    Array.isArray(rec.youtubeSubLeaderboard)
      ? rec.youtubeSubLeaderboard
          .map((item, idx): ShowbizYoutubeChannelEntry | null => {
            if (!item || typeof item !== 'object') return null;
            const ch = item as Record<string, unknown>;
            const name =
              typeof ch.name === 'string' ? ch.name.trim().slice(0, 64) : '';
            if (!name) return null;
            const chCreatorType =
              typeof ch.creatorType === 'string' &&
              VALID_YT_CREATOR_TYPES.has(ch.creatorType)
                ? (ch.creatorType as ShowbizYoutubeCreatorType)
                : undefined;
            const chRegion =
              typeof ch.region === 'string' && VALID_REGIONS.has(ch.region)
                ? (ch.region as ShowbizRegionId)
                : undefined;
            return {
              id:
                typeof ch.id === 'string' && ch.id.trim()
                  ? ch.id.trim()
                  : `sb_yt_ch_${idx}`,
              rank:
                typeof ch.rank === 'number' && Number.isFinite(ch.rank)
                  ? Math.max(1, Math.min(100, Math.round(ch.rank)))
                  : idx + 1,
              ...(typeof ch.prevRank === 'number' &&
              Number.isFinite(ch.prevRank)
                ? { prevRank: Math.max(1, Math.min(120, Math.round(ch.prevRank))) }
                : {}),
              name,
              handle:
                typeof ch.handle === 'string' && ch.handle.trim()
                  ? ch.handle.trim().slice(0, 40)
                  : '@channel',
              category:
                typeof ch.category === 'string' && ch.category.trim()
                  ? ch.category.trim().slice(0, 36)
                  : 'Âm nhạc & Giải trí',
              ...(chCreatorType ? { creatorType: chCreatorType } : {}),
              ...(chRegion ? { region: chRegion } : {}),
              subscribers:
                typeof ch.subscribers === 'number' &&
                Number.isFinite(ch.subscribers)
                  ? Math.max(0, Math.round(ch.subscribers))
                  : 0,
              ...(typeof ch.subDelta === 'number' &&
              Number.isFinite(ch.subDelta) &&
              ch.subDelta !== 0
                ? { subDelta: Math.round(ch.subDelta) }
                : {}),
              ...(typeof ch.instaFollowers === 'number' &&
              Number.isFinite(ch.instaFollowers) &&
              ch.instaFollowers >= 0
                ? { instaFollowers: Math.round(ch.instaFollowers) }
                : {}),
              ...(ch.isMain ? { isMain: true } : {}),
              ...(ch.isStoryNpc ? { isStoryNpc: true } : {}),
              ...(ch.verified ? { verified: true } : {}),
              ...(typeof ch.tierLabel === 'string' && ch.tierLabel.trim()
                ? { tierLabel: ch.tierLabel.trim().slice(0, 36) }
                : {}),
              ...(typeof ch.avatarData === 'string' && ch.avatarData.trim()
                ? { avatarData: ch.avatarData.trim() }
                : {}),
            };
          })
          .filter((x): x is ShowbizYoutubeChannelEntry => Boolean(x))
          .slice(0, 100)
      : undefined;

  const VALID_IG_CATEGORIES = new Set<string>([
    'artist',
    'media_outlet',
    'journalist_host',
    'actor',
    'athlete',
    'creator_fashion',
  ]);
  const instagramTop100: ShowbizInstagramRankEntry[] | undefined =
    Array.isArray(rec.instagramTop100)
      ? rec.instagramTop100
          .map((item, idx): ShowbizInstagramRankEntry | null => {
            if (!item || typeof item !== 'object') return null;
            const row = item as Record<string, unknown>;
            const name =
              typeof row.name === 'string' ? row.name.trim().slice(0, 64) : '';
            if (!name) return null;
            const category: ShowbizInstagramAccountCategory =
              typeof row.category === 'string' &&
              VALID_IG_CATEGORIES.has(row.category)
                ? (row.category as ShowbizInstagramAccountCategory)
                : 'artist';
            return {
              id:
                typeof row.id === 'string' && row.id.trim()
                  ? row.id.trim()
                  : `ig_saved_${idx}`,
              rank:
                typeof row.rank === 'number' && Number.isFinite(row.rank)
                  ? Math.max(1, Math.min(100, Math.round(row.rank)))
                  : idx + 1,
              name,
              handle:
                typeof row.handle === 'string' && row.handle.trim()
                  ? row.handle.trim().slice(0, 44)
                  : '@instagram',
              category,
              categoryLabel:
                typeof row.categoryLabel === 'string' &&
                row.categoryLabel.trim()
                  ? row.categoryLabel.trim().slice(0, 36)
                  : 'Nghệ sĩ',
              ...(typeof row.roleNote === 'string' && row.roleNote.trim()
                ? { roleNote: row.roleNote.trim().slice(0, 120) }
                : {}),
              followers:
                typeof row.followers === 'number' &&
                Number.isFinite(row.followers)
                  ? Math.max(0, Math.round(row.followers))
                  : 0,
              ...(row.verified ? { verified: true } : {}),
              ...(row.isMain ? { isMain: true } : {}),
              ...(row.isStoryNpc ? { isStoryNpc: true } : {}),
              ...(typeof row.avatarData === 'string' && row.avatarData.trim()
                ? { avatarData: row.avatarData.trim() }
                : {}),
              ...(typeof row.countryOrMarket === 'string' &&
              row.countryOrMarket.trim()
                ? { countryOrMarket: row.countryOrMarket.trim().slice(0, 32) }
                : {}),
            };
          })
          .filter((x): x is ShowbizInstagramRankEntry => Boolean(x))
          .slice(0, 100)
      : undefined;

  const normalizeSpotifyBoard = (
    rawBoard: unknown,
    board: ShowbizSpotifyChartId,
    limit: number,
  ): ShowbizSpotifyChartEntry[] => {
    if (!Array.isArray(rawBoard)) return [];
    return rawBoard
      .map((item, idx): ShowbizSpotifyChartEntry | null => {
        if (!item || typeof item !== 'object') return null;
        const e = item as Record<string, unknown>;
        const title =
          typeof e.title === 'string' ? e.title.trim().slice(0, 100) : '';
        const artist =
          typeof e.artist === 'string' ? e.artist.trim().slice(0, 72) : '';
        if (!title || !artist) return null;
        const rank =
          typeof e.rank === 'number' && Number.isFinite(e.rank)
            ? Math.max(1, Math.min(limit, Math.round(e.rank)))
            : idx + 1;
        const prevRank =
          typeof e.prevRank === 'number' && Number.isFinite(e.prevRank)
            ? Math.max(1, Math.min(limit + 20, Math.round(e.prevRank)))
            : rank;
        const peakRank =
          typeof e.peakRank === 'number' && Number.isFinite(e.peakRank)
            ? Math.max(1, Math.min(rank, Math.round(e.peakRank)))
            : Math.min(rank, prevRank);
        const eRegion =
          typeof e.region === 'string' && VALID_REGIONS.has(e.region)
            ? (e.region as ShowbizRegionId)
            : undefined;
        return {
          id:
            typeof e.id === 'string' && e.id.trim()
              ? e.id.trim()
              : `sp_${board}_${idx + 1}`,
          board,
          rank,
          prevRank,
          peakRank,
          daysOnChart:
            typeof e.daysOnChart === 'number' && Number.isFinite(e.daysOnChart)
              ? Math.max(1, Math.round(e.daysOnChart))
              : 1,
          title,
          artist,
          dailyStreams:
            typeof e.dailyStreams === 'number' &&
            Number.isFinite(e.dailyStreams)
              ? Math.max(0, Math.round(e.dailyStreams))
              : 0,
          totalStreams:
            typeof e.totalStreams === 'number' &&
            Number.isFinite(e.totalStreams)
              ? Math.max(0, Math.round(e.totalStreams))
              : 0,
          ...(typeof e.monthlyListeners === 'number' &&
          Number.isFinite(e.monthlyListeners) &&
          e.monthlyListeners >= 0
            ? { monthlyListeners: Math.round(e.monthlyListeners) }
            : {}),
          ...(typeof e.genre === 'string' && e.genre.trim()
            ? { genre: e.genre.trim().slice(0, 48) }
            : {}),
          ...(eRegion ? { region: eRegion } : {}),
          ...(e.isStoryArtist ? { isStoryArtist: true } : {}),
          ...(e.isMcTrack ? { isMcTrack: true } : {}),
          ...(typeof e.releaseId === 'string' && e.releaseId.trim()
            ? { releaseId: e.releaseId.trim() }
            : {}),
          ...(typeof e.storyNote === 'string' && e.storyNote.trim()
            ? { storyNote: e.storyNote.trim().slice(0, 140) }
            : {}),
          ...(typeof e.coverUrl === 'string' &&
          (e.coverUrl.trim().startsWith('https://') ||
            e.coverUrl.trim().startsWith('http://') ||
            e.coverUrl.trim().startsWith('data:image/') ||
            e.coverUrl.trim().startsWith('idb-media://'))
            ? { coverUrl: e.coverUrl.trim().slice(0, 1500) }
            : {}),
          ...(typeof e.coverThumbData === 'string' && e.coverThumbData.trim()
            ? { coverThumbData: e.coverThumbData.trim() }
            : {}),
          ...(typeof e.featuringArtist === 'string' && e.featuringArtist.trim()
            ? { featuringArtist: e.featuringArtist.trim().slice(0, 80) }
            : {}),
          ...(typeof e.trackId === 'string' && e.trackId.trim()
            ? { trackId: e.trackId.trim().slice(0, 80) }
            : {}),
          ...(typeof e.parentReleaseTitle === 'string' &&
          e.parentReleaseTitle.trim()
            ? { parentReleaseTitle: e.parentReleaseTitle.trim().slice(0, 110) }
            : {}),
          ...(typeof e.trackCount === 'number' &&
          Number.isFinite(e.trackCount) &&
          e.trackCount >= 1
            ? { trackCount: Math.min(60, Math.round(e.trackCount)) }
            : {}),
          ...(typeof e.releaseType === 'string' &&
          VALID_RELEASE_TYPES.has(e.releaseType)
            ? { releaseType: e.releaseType as ShowbizMusicReleaseType }
            : {}),
        };
      })
      .filter((x): x is ShowbizSpotifyChartEntry => Boolean(x))
      .slice(0, limit);
  };

  let spotifyCharts:
    | Record<ShowbizSpotifyChartId, ShowbizSpotifyChartEntry[]>
    | undefined;
  if (rec.spotifyCharts && typeof rec.spotifyCharts === 'object') {
    const sc = rec.spotifyCharts as Record<string, unknown>;
    const global_100 = normalizeSpotifyBoard(sc.global_100, 'global_100', 100);
    const regional_100 = normalizeSpotifyBoard(
      sc.regional_100,
      'regional_100',
      100,
    );
    const viral_50 = normalizeSpotifyBoard(sc.viral_50, 'viral_50', 50);
    const genre_100 = normalizeSpotifyBoard(sc.genre_100, 'genre_100', 100);
    const albums_100 = normalizeSpotifyBoard(sc.albums_100, 'albums_100', 100);
    if (
      global_100.length > 0 ||
      regional_100.length > 0 ||
      viral_50.length > 0 ||
      genre_100.length > 0 ||
      albums_100.length > 0
    ) {
      spotifyCharts = {
        global_100,
        regional_100,
        viral_50,
        genre_100,
        albums_100,
      };
    }
  }

  const VALID_PLAYLIST_SOURCES = new Set<string>([
    'catalog',
    'global_100',
    'viral_50',
    'regional_100',
  ]);
  const spotifyPlaylists: ShowbizSpotifyPlaylist[] | undefined = Array.isArray(
    rec.spotifyPlaylists,
  )
    ? rec.spotifyPlaylists
        .map((pl, idx): ShowbizSpotifyPlaylist | null => {
          if (!pl || typeof pl !== 'object') return null;
          const pObj = pl as Record<string, unknown>;
          const name =
            typeof pObj.name === 'string' ? pObj.name.trim().slice(0, 80) : '';
          if (!name) return null;
          const tracks: ShowbizSpotifyPlaylistTrack[] = Array.isArray(
            pObj.tracks,
          )
            ? pObj.tracks
                .map((tr, trIdx): ShowbizSpotifyPlaylistTrack | null => {
                  if (!tr || typeof tr !== 'object') return null;
                  const tObj = tr as Record<string, unknown>;
                  const title =
                    typeof tObj.title === 'string'
                      ? tObj.title.trim().slice(0, 100)
                      : '';
                  const artist =
                    typeof tObj.artist === 'string'
                      ? tObj.artist.trim().slice(0, 72)
                      : '';
                  if (!title || !artist) return null;
                  const source: ShowbizSpotifyPlaylistTrack['source'] =
                    typeof tObj.source === 'string' &&
                    VALID_PLAYLIST_SOURCES.has(tObj.source)
                      ? (tObj.source as ShowbizSpotifyPlaylistTrack['source'])
                      : 'catalog';
                  return {
                    id:
                      typeof tObj.id === 'string' && tObj.id.trim()
                        ? tObj.id.trim()
                        : `sp_pl_tr_${idx}_${trIdx}`,
                    title,
                    artist,
                    ...(typeof tObj.genre === 'string' && tObj.genre.trim()
                      ? { genre: tObj.genre.trim().slice(0, 48) }
                      : {}),
                    source,
                    ...(typeof tObj.sourceRank === 'number' &&
                    Number.isFinite(tObj.sourceRank) &&
                    tObj.sourceRank >= 1
                      ? { sourceRank: Math.round(tObj.sourceRank) }
                      : {}),
                    ...(typeof tObj.dailyStreams === 'number' &&
                    Number.isFinite(tObj.dailyStreams) &&
                    tObj.dailyStreams >= 0
                      ? { dailyStreams: Math.round(tObj.dailyStreams) }
                      : {}),
                    ...(typeof tObj.releaseId === 'string' &&
                    tObj.releaseId.trim()
                      ? { releaseId: tObj.releaseId.trim() }
                      : {}),
                    ...(typeof tObj.coverAvatarData === 'string' &&
                    tObj.coverAvatarData.trim()
                      ? { coverAvatarData: tObj.coverAvatarData.trim() }
                      : {}),
                    addedAt:
                      typeof tObj.addedAt === 'number' &&
                      Number.isFinite(tObj.addedAt)
                        ? tObj.addedAt
                        : now,
                  };
                })
                .filter((x): x is ShowbizSpotifyPlaylistTrack => Boolean(x))
                .slice(0, 150)
            : [];
          return {
            id:
              typeof pObj.id === 'string' && pObj.id.trim()
                ? pObj.id.trim()
                : `sp_pl_${idx}_${now}`,
            name,
            ...(typeof pObj.description === 'string' && pObj.description.trim()
              ? { description: pObj.description.trim().slice(0, 240) }
              : {}),
            tracks,
            createdAt:
              typeof pObj.createdAt === 'number' &&
              Number.isFinite(pObj.createdAt)
                ? pObj.createdAt
                : now,
            updatedAt:
              typeof pObj.updatedAt === 'number' &&
              Number.isFinite(pObj.updatedAt)
                ? pObj.updatedAt
                : now,
          };
        })
        .filter((x): x is ShowbizSpotifyPlaylist => Boolean(x))
        .slice(0, 30)
    : undefined;

  const distributionHistory: ShowbizDistributionRecord[] | undefined =
    Array.isArray(rec.distributionHistory)
      ? rec.distributionHistory
          .map((item, idx): ShowbizDistributionRecord | null => {
            if (!item || typeof item !== 'object') return null;
            const d = item as Record<string, unknown>;
            const title =
              typeof d.title === 'string' ? d.title.trim().slice(0, 100) : '';
            if (!title) return null;
            const platforms = Array.isArray(d.platforms)
              ? Array.from(
                  new Set(
                    d.platforms.filter(
                      (p): p is ShowbizDistributionPlatform =>
                        typeof p === 'string' && VALID_DIST_PLATFORMS_TOP.has(p),
                    ),
                  ),
                )
              : [];
            const dRegion: ShowbizRegionId =
              typeof d.region === 'string' && VALID_REGIONS.has(d.region)
                ? (d.region as ShowbizRegionId)
                : activeRegion || 'us_west_global';
            return {
              id:
                typeof d.id === 'string' && d.id.trim()
                  ? d.id.trim()
                  : `sb_dist_${idx}_${now}`,
              releaseId:
                typeof d.releaseId === 'string' && d.releaseId.trim()
                  ? d.releaseId.trim()
                  : `sb_rel_${idx}`,
              title,
              artistName:
                typeof d.artistName === 'string' && d.artistName.trim()
                  ? d.artistName.trim().slice(0, 64)
                  : 'Nghệ sĩ',
              distributorName:
                typeof d.distributorName === 'string' &&
                d.distributorName.trim()
                  ? d.distributorName.trim().slice(0, 64)
                  : 'Independent',
              platforms: platforms.length > 0 ? platforms : ['youtube', 'spotify'],
              publishedAt:
                typeof d.publishedAt === 'number' &&
                Number.isFinite(d.publishedAt)
                  ? d.publishedAt
                  : now,
              status: d.status === 'scheduled' ? 'scheduled' : 'live',
              estimatedRoyaltyUsd:
                typeof d.estimatedRoyaltyUsd === 'number' &&
                Number.isFinite(d.estimatedRoyaltyUsd)
                  ? Math.max(0, Number(d.estimatedRoyaltyUsd.toFixed(2)))
                  : 0,
              region: dRegion,
              ...(typeof d.coverAvatarData === 'string' &&
              d.coverAvatarData.trim()
                ? { coverAvatarData: d.coverAvatarData.trim() }
                : {}),
              ...(typeof d.coverThumbData === 'string' &&
              d.coverThumbData.trim()
                ? { coverThumbData: d.coverThumbData.trim() }
                : {}),
              ...(typeof d.coverDescription === 'string' &&
              d.coverDescription.trim()
                ? { coverDescription: d.coverDescription.trim().slice(0, 420) }
                : {}),
              ...(() => {
                const cm = normalizeVisualMeta(d.coverMeta);
                return cm ? { coverMeta: cm } : {};
              })(),
              ...(typeof d.featuringArtist === 'string' &&
              d.featuringArtist.trim()
                ? { featuringArtist: d.featuringArtist.trim().slice(0, 80) }
                : {}),
              ...(typeof d.featuringRole === 'string' &&
              d.featuringRole.trim()
                ? { featuringRole: d.featuringRole.trim().slice(0, 140) }
                : {}),
              ...(typeof d.lyrics === 'string' && d.lyrics.trim()
                ? { lyrics: d.lyrics.trim().slice(0, 24000) }
                : {}),
              ...(typeof d.trackCount === 'number' &&
              Number.isFinite(d.trackCount) &&
              d.trackCount >= 1
                ? { trackCount: Math.round(d.trackCount) }
                : {}),
              ...(typeof d.sourceWavId === 'string' && d.sourceWavId.trim()
                ? { sourceWavId: d.sourceWavId.trim().slice(0, 64) }
                : {}),
              ...(typeof d.sourceWavFileName === 'string' &&
              d.sourceWavFileName.trim()
                ? { sourceWavFileName: d.sourceWavFileName.trim().slice(0, 120) }
                : {}),
            };
          })
          .filter((x): x is ShowbizDistributionRecord => Boolean(x))
          .slice(0, 60)
      : undefined;

  let manualStatsOverride: CharacterStartingStats | undefined;
  if (rec.manualStatsOverride && typeof rec.manualStatsOverride === 'object') {
    const ms = rec.manualStatsOverride as Record<string, unknown>;
    const fameTier: ShowbizFameTierId | undefined =
      typeof ms.fameTier === 'string' && VALID_FAME_TIERS.has(ms.fameTier)
        ? (ms.fameTier as ShowbizFameTierId)
        : undefined;
    const cleanedOverride: CharacterStartingStats = {
      ...(fameTier ? { fameTier } : {}),
      ...(typeof ms.instaFollowers === 'number' &&
      Number.isFinite(ms.instaFollowers) &&
      ms.instaFollowers >= 0
        ? { instaFollowers: Math.round(ms.instaFollowers) }
        : {}),
      ...(typeof ms.youtubeSubscribers === 'number' &&
      Number.isFinite(ms.youtubeSubscribers) &&
      ms.youtubeSubscribers >= 0
        ? { youtubeSubscribers: Math.round(ms.youtubeSubscribers) }
        : {}),
      ...(typeof ms.spotifyMonthlyListeners === 'number' &&
      Number.isFinite(ms.spotifyMonthlyListeners) &&
      ms.spotifyMonthlyListeners >= 0
        ? { spotifyMonthlyListeners: Math.round(ms.spotifyMonthlyListeners) }
        : {}),
      ...(typeof ms.startingTrackTitle === 'string' && ms.startingTrackTitle.trim()
        ? { startingTrackTitle: ms.startingTrackTitle.trim().slice(0, 120) }
        : {}),
    };
    if (Object.keys(cleanedOverride).length > 0) {
      manualStatsOverride = cleanedOverride;
    }
  }

  const basePhone: ShowbizPhoneState = {
    contacts,
    dmThreads,
    groups,
    posts,
    lastSyncedAt:
      typeof rec.lastSyncedAt === 'number' && Number.isFinite(rec.lastSyncedAt)
        ? rec.lastSyncedAt
        : undefined,
    lastIncomingCheckedAt:
      typeof rec.lastIncomingCheckedAt === 'number' &&
      Number.isFinite(rec.lastIncomingCheckedAt)
        ? rec.lastIncomingCheckedAt
        : undefined,
    autoSaveNpcMemory:
      typeof rec.autoSaveNpcMemory === 'boolean'
        ? rec.autoSaveNpcMemory
        : true,
    hideDrama: Boolean(rec.hideDrama),
    ...(rawCustomDisplayName ? { customDisplayName: rawCustomDisplayName } : {}),
    ...(customHandle ? { customHandle } : {}),
    ...(activeRegion ? { activeRegion } : {}),
    ...(wallpaper ? { wallpaper } : {}),
    ...(economy ? { economy } : {}),
    ...(trendingVideos ? { trendingVideos } : {}),
    ...(typeof rec.lastTrendingUpdatedAt === 'number' &&
    Number.isFinite(rec.lastTrendingUpdatedAt)
      ? { lastTrendingUpdatedAt: rec.lastTrendingUpdatedAt }
      : {}),
    ...(musicReleases ? { musicReleases } : {}),
    ...(newsArticles ? { newsArticles } : {}),
    ...(typeof rec.lastNewsUpdatedAt === 'number' &&
    Number.isFinite(rec.lastNewsUpdatedAt)
      ? { lastNewsUpdatedAt: rec.lastNewsUpdatedAt }
      : {}),
    ...(creatorStats ? { creatorStats } : {}),
    ...(youtubeSubLeaderboard && youtubeSubLeaderboard.length > 0
      ? { youtubeSubLeaderboard }
      : {}),
    ...(typeof rec.lastYoutubeBoardUpdatedAt === 'number' &&
    Number.isFinite(rec.lastYoutubeBoardUpdatedAt)
      ? { lastYoutubeBoardUpdatedAt: rec.lastYoutubeBoardUpdatedAt }
      : {}),
    ...(instagramTop100 && instagramTop100.length > 0
      ? { instagramTop100 }
      : {}),
    ...(typeof rec.lastInstagramBoardUpdatedAt === 'number' &&
    Number.isFinite(rec.lastInstagramBoardUpdatedAt)
      ? { lastInstagramBoardUpdatedAt: rec.lastInstagramBoardUpdatedAt }
      : {}),
    ...(spotifyCharts ? { spotifyCharts } : {}),
    ...(typeof rec.lastSpotifyUpdatedAt === 'number' &&
    Number.isFinite(rec.lastSpotifyUpdatedAt)
      ? { lastSpotifyUpdatedAt: rec.lastSpotifyUpdatedAt }
      : {}),
    ...(spotifyPlaylists ? { spotifyPlaylists } : {}),
    ...(distributionHistory && distributionHistory.length > 0
      ? { distributionHistory }
      : {}),
    ...(manualStatsOverride ? { manualStatsOverride } : {}),
    ...(typeof rec.lastMaintenanceRepairAt === 'number' &&
    Number.isFinite(rec.lastMaintenanceRepairAt)
      ? { lastMaintenanceRepairAt: rec.lastMaintenanceRepairAt }
      : {}),
    ...(typeof rec.lastMaintenanceSummary === 'string' &&
    rec.lastMaintenanceSummary.trim()
      ? { lastMaintenanceSummary: rec.lastMaintenanceSummary.trim().slice(0, 220) }
      : {}),
    ...(typeof rec.oneTapSyncCompletedAt === 'number' &&
    Number.isFinite(rec.oneTapSyncCompletedAt)
      ? { oneTapSyncCompletedAt: rec.oneTapSyncCompletedAt }
      : {}),
    ...(typeof rec.oneTapSyncSaveFingerprint === 'string' &&
    rec.oneTapSyncSaveFingerprint.trim()
      ? { oneTapSyncSaveFingerprint: rec.oneTapSyncSaveFingerprint.trim().slice(0, 160) }
      : {}),
    ...(typeof rec.oneTapSyncSummary === 'string' &&
    rec.oneTapSyncSummary.trim()
      ? { oneTapSyncSummary: rec.oneTapSyncSummary.trim().slice(0, 180) }
      : {}),
    ...(Array.isArray(rec.blockedShowbizNames)
      ? (() => {
          const seen = new Set<string>();
          const cleaned: string[] = [];
          for (const rawItem of rec.blockedShowbizNames) {
            if (typeof rawItem !== 'string') continue;
            const trimmed = rawItem.trim().slice(0, 90);
            if (!trimmed) continue;
            const key = trimmed.toLowerCase();
            if (seen.has(key)) continue;
            seen.add(key);
            cleaned.push(trimmed);
            if (cleaned.length >= 300) break;
          }
          return cleaned.length > 0 ? { blockedShowbizNames: cleaned } : {};
        })()
      : {}),
    ...(artistProfilePosts ? { artistProfilePosts } : {}),
    ...(customMcAvatarData ? { customMcAvatarData } : {}),
    ...(artistAvatarUrls ? { artistAvatarUrls } : {}),
    ...(Array.isArray(rec.assistantChatHistory)
      ? (() => {
          const cleanedChat: ShowbizFixChatMessage[] = rec.assistantChatHistory
            .map((m, idx): ShowbizFixChatMessage | null => {
              if (!m || typeof m !== 'object') return null;
              const obj = m as Record<string, unknown>;
              const mText =
                typeof obj.text === 'string'
                  ? obj.text.trim().slice(0, 2400)
                  : '';
              if (!mText) return null;
              const role: ShowbizFixChatMessage['role'] =
                obj.role === 'user' ? 'user' : 'assistant';
              const badges = Array.isArray(obj.badges)
                ? obj.badges
                    .filter((b): b is string => typeof b === 'string' && Boolean(b.trim()))
                    .map((b) => b.trim().slice(0, 48))
                    .slice(0, 6)
                : undefined;
              return {
                id:
                  typeof obj.id === 'string' && obj.id.trim()
                    ? obj.id.trim()
                    : `fix_chat_${idx}_${now}`,
                role,
                text: mText,
                ...(badges && badges.length > 0 ? { badges } : {}),
                createdAt:
                  typeof obj.createdAt === 'number' &&
                  Number.isFinite(obj.createdAt)
                    ? obj.createdAt
                    : now,
              };
            })
            .filter((x): x is ShowbizFixChatMessage => Boolean(x))
            .slice(-60);
          return cleanedChat.length > 0
            ? { assistantChatHistory: cleanedChat }
            : {};
        })()
      : {}),
    ...(rec.assistantUndoSnapshot && typeof rec.assistantUndoSnapshot === 'object'
      ? (() => {
          const snap = rec.assistantUndoSnapshot as Record<string, unknown>;
          const snapshotJson =
            typeof snap.snapshotJson === 'string' &&
            snap.snapshotJson.trim().length > 2 &&
            snap.snapshotJson.length <= 1_800_000
              ? snap.snapshotJson
              : '';
          if (!snapshotJson) return {};
          const diffs = Array.isArray(snap.diffs)
            ? snap.diffs
                .filter((d): d is string => typeof d === 'string' && Boolean(d.trim()))
                .map((d) => d.trim().slice(0, 200))
                .slice(0, 30)
            : [];
          const rootStateSnapshotJson =
            typeof snap.rootStateSnapshotJson === 'string' &&
            snap.rootStateSnapshotJson.trim().length > 2 &&
            snap.rootStateSnapshotJson.length <= 600_000
              ? snap.rootStateSnapshotJson
              : undefined;
          const normalizedSnap: ShowbizAssistantUndoSnapshot = {
            id:
              typeof snap.id === 'string' && snap.id.trim()
                ? snap.id.trim().slice(0, 64)
                : `undo_${now}`,
            createdAt:
              typeof snap.createdAt === 'number' && Number.isFinite(snap.createdAt)
                ? snap.createdAt
                : now,
            label:
              typeof snap.label === 'string' && snap.label.trim()
                ? snap.label.trim().slice(0, 120)
                : 'Lần sửa gần nhất của Trợ lý',
            diffs,
            snapshotJson,
            ...(rootStateSnapshotJson ? { rootStateSnapshotJson } : {}),
          };
          return { assistantUndoSnapshot: normalizedSnap };
        })()
      : {}),
    ...(typeof rec.lastSyncedStoryDayKey === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(rec.lastSyncedStoryDayKey.trim())
      ? { lastSyncedStoryDayKey: rec.lastSyncedStoryDayKey.trim() }
      : {}),
    ...(typeof rec.lastSyncedStoryClockMinutes === 'number' &&
    Number.isFinite(rec.lastSyncedStoryClockMinutes)
      ? { lastSyncedStoryClockMinutes: Math.trunc(rec.lastSyncedStoryClockMinutes) }
      : {}),
    ...(typeof rec.lastSyncedStoryLocation === 'string' &&
    rec.lastSyncedStoryLocation.trim()
      ? { lastSyncedStoryLocation: rec.lastSyncedStoryLocation.trim().slice(0, 120) }
      : {}),
    ...(typeof rec.stateRevision === 'number' && Number.isFinite(rec.stateRevision)
      ? { stateRevision: Math.max(0, Math.round(rec.stateRevision)) }
      : {}),
    ...(Array.isArray(rec.recentPhoneToStoryEvents)
      ? (() => {
          const validKinds = new Set([
            'contract',
            'music',
            'billboard',
            'social',
            'news',
            'dm',
            'studio',
          ]);
          const events = rec.recentPhoneToStoryEvents
            .map((ev, idx) => {
              if (!ev || typeof ev !== 'object') return null;
              const o = ev as Record<string, unknown>;
              const summary =
                typeof o.summary === 'string' ? o.summary.trim().slice(0, 360) : '';
              if (!summary) return null;
              const kind =
                typeof o.kind === 'string' && validKinds.has(o.kind)
                  ? (o.kind as 'contract' | 'music' | 'billboard' | 'social' | 'news' | 'dm' | 'studio')
                  : 'social';
              return {
                id:
                  typeof o.id === 'string' && o.id.trim()
                    ? o.id.trim().slice(0, 64)
                    : `p2s_${idx}_${now}`,
                kind,
                summary,
                ...(typeof o.storyDateLabel === 'string' && o.storyDateLabel.trim()
                  ? { storyDateLabel: o.storyDateLabel.trim().slice(0, 48) }
                  : {}),
                ...(typeof o.storyClockMinutes === 'number' &&
                Number.isFinite(o.storyClockMinutes)
                  ? { storyClockMinutes: Math.trunc(o.storyClockMinutes) }
                  : {}),
                createdAt:
                  typeof o.createdAt === 'number' && Number.isFinite(o.createdAt)
                    ? o.createdAt
                    : now,
              };
            })
            .filter((x): x is NonNullable<typeof x> => Boolean(x))
            .slice(0, 24);
          return events.length > 0 ? { recentPhoneToStoryEvents: events } : {};
        })()
      : {}),
    ...(typeof rec.lastCelebrityRelationshipDayKey === 'string' &&
    rec.lastCelebrityRelationshipDayKey.trim()
      ? {
          lastCelebrityRelationshipDayKey: rec.lastCelebrityRelationshipDayKey
            .trim()
            .slice(0, 40),
        }
      : {}),
    ...(Array.isArray(rec.seenCelebrityGossipKeys)
      ? (() => {
          const seen = Array.from(
            new Set(
              rec.seenCelebrityGossipKeys
                .map((k) => (typeof k === 'string' ? k.trim().slice(0, 120) : ''))
                .filter(Boolean),
            ),
          ).slice(-60);
          return seen.length > 0 ? { seenCelebrityGossipKeys: seen } : {};
        })()
      : {}),
    ...(Array.isArray(rec.celebrityRelationships)
      ? (() => {
          const validStatus = new Set([
            'public_dating',
            'rumored_dating',
            'married_engaged',
            'single_private',
          ]);
          const validOrigins = new Set([
            'story',
            'showbiz_roster',
            'chart_ecosystem',
            'manual',
          ]);
          const records = rec.celebrityRelationships
            .map((item, idx) => {
              if (!item || typeof item !== 'object') return null;
              const o = item as Record<string, unknown>;
              const artistName =
                typeof o.artistName === 'string'
                  ? o.artistName.trim().slice(0, 80)
                  : '';
              if (!artistName) return null;
              const status =
                typeof o.status === 'string' && validStatus.has(o.status)
                  ? (o.status as
                      | 'public_dating'
                      | 'rumored_dating'
                      | 'married_engaged'
                      | 'single_private')
                  : 'single_private';
              const sourceOrigin =
                typeof o.sourceOrigin === 'string' &&
                validOrigins.has(o.sourceOrigin)
                  ? (o.sourceOrigin as
                      | 'story'
                      | 'showbiz_roster'
                      | 'chart_ecosystem'
                      | 'manual')
                  : 'showbiz_roster';
              return {
                id:
                  typeof o.id === 'string' && o.id.trim()
                    ? o.id.trim().slice(0, 64)
                    : `celeb_rel_${normalizeStrictDedupKey(artistName) || idx}`,
                artistName,
                ...(typeof o.artistHandle === 'string' && o.artistHandle.trim()
                  ? { artistHandle: o.artistHandle.trim().slice(0, 64) }
                  : {}),
                ...(typeof o.artistRole === 'string' && o.artistRole.trim()
                  ? { artistRole: o.artistRole.trim().slice(0, 64) }
                  : {}),
                ...(typeof o.partnerName === 'string' && o.partnerName.trim()
                  ? { partnerName: o.partnerName.trim().slice(0, 80) }
                  : {}),
                ...(typeof o.partnerRole === 'string' && o.partnerRole.trim()
                  ? { partnerRole: o.partnerRole.trim().slice(0, 64) }
                  : {}),
                status,
                statusLabel:
                  typeof o.statusLabel === 'string' && o.statusLabel.trim()
                    ? o.statusLabel.trim().slice(0, 80)
                    : 'Độc thân / Giữ kín đời tư',
                headline:
                  typeof o.headline === 'string'
                    ? o.headline.trim().slice(0, 180)
                    : '',
                detail:
                  typeof o.detail === 'string'
                    ? o.detail.trim().slice(0, 360)
                    : '',
                sourceOrigin,
                ...(typeof o.storyDayKey === 'string' && o.storyDayKey.trim()
                  ? { storyDayKey: o.storyDayKey.trim().slice(0, 40) }
                  : {}),
                ...(typeof o.storyDateLabel === 'string' &&
                o.storyDateLabel.trim()
                  ? { storyDateLabel: o.storyDateLabel.trim().slice(0, 48) }
                  : {}),
                ...(typeof o.storyClockMinutes === 'number' &&
                Number.isFinite(o.storyClockMinutes)
                  ? { storyClockMinutes: Math.trunc(o.storyClockMinutes) }
                  : {}),
                updatedAt:
                  typeof o.updatedAt === 'number' &&
                  Number.isFinite(o.updatedAt)
                    ? o.updatedAt
                    : now,
                ...(typeof o.linkedPostId === 'string' && o.linkedPostId.trim()
                  ? { linkedPostId: o.linkedPostId.trim().slice(0, 64) }
                  : {}),
                ...(typeof o.isBreakingToday === 'boolean'
                  ? { isBreakingToday: o.isBreakingToday }
                  : {}),
                ...(o.manualLocked === true ? { manualLocked: true } : {}),
                ...(Array.isArray(o.comments)
                  ? {
                      comments: o.comments
                        .map((cm, cIdx): ShowbizMusicComment | null => {
                          if (!cm || typeof cm !== 'object') return null;
                          const c = cm as Record<string, unknown>;
                          const text =
                            typeof c.text === 'string' ? c.text.trim().slice(0, 360) : '';
                          if (!text) return null;
                          const tone =
                            c.tone === 'fan' ||
                            c.tone === 'stan' ||
                            c.tone === 'netizen' ||
                            c.tone === 'hater' ||
                            c.tone === 'critic' ||
                            c.tone === 'npc'
                              ? c.tone
                              : 'netizen';
                          return {
                            id:
                              typeof c.id === 'string' && c.id.trim()
                                ? c.id.trim()
                                : `sb_rel_cm_${idx}_${cIdx}_${now}`,
                            authorName:
                              typeof c.authorName === 'string' && c.authorName.trim()
                                ? c.authorName.trim().slice(0, 56)
                                : 'Netizen',
                            authorHandle:
                              typeof c.authorHandle === 'string' && c.authorHandle.trim()
                                ? c.authorHandle.trim().slice(0, 40)
                                : '@showbiz',
                            tone,
                            ...(typeof c.badgeLabel === 'string' && c.badgeLabel.trim()
                              ? { badgeLabel: c.badgeLabel.trim().slice(0, 36) }
                              : {}),
                            text,
                            likes:
                              typeof c.likes === 'number' && Number.isFinite(c.likes)
                                ? Math.max(0, Math.round(c.likes))
                                : 0,
                            ...(c.likedByMc ? { likedByMc: true } : {}),
                            ...(typeof c.artistHeartedBy === 'string' && c.artistHeartedBy.trim()
                              ? { artistHeartedBy: c.artistHeartedBy.trim().slice(0, 64) }
                              : {}),
                            ...(() => {
                              const reps = normalizeMusicCommentReplies(
                                c.replies,
                                now,
                                `sb_rel_rep_${idx}_${cIdx}`,
                              );
                              return reps ? { replies: reps } : {};
                            })(),
                            createdAt:
                              typeof c.createdAt === 'number' && Number.isFinite(c.createdAt)
                                ? c.createdAt
                                : now,
                            ...(typeof c.storyTimeLabel === 'string' && c.storyTimeLabel.trim()
                              ? { storyTimeLabel: c.storyTimeLabel.trim().slice(0, 40) }
                              : {}),
                            ...(c.isMc ? { isMc: true } : {}),
                          };
                        })
                        .filter((x): x is ShowbizMusicComment => Boolean(x))
                        .sort((a, b) => {
                          const mcDiff = (b.isMc ? 1 : 0) - (a.isMc ? 1 : 0);
                          if (mcDiff !== 0) return mcDiff;
                          return (b.createdAt || 0) - (a.createdAt || 0);
                        })
                        .slice(0, 40),
                    }
                  : {}),
              };
            })
            .filter((x): x is NonNullable<typeof x> => Boolean(x))
            .slice(0, 80);
          return records.length > 0 ? { celebrityRelationships: records } : {};
        })()
      : {}),
    ...(Array.isArray(rec.storyChartAchievements)
      ? (() => {
          const validScopes = new Set<string>([
            'trending',
            'hot_trending',
            'viral',
            'billboard',
            'regional',
            'spotify',
          ]);
          const list: ShowbizStoryChartMilestone[] = rec.storyChartAchievements
            .map((item, idx): ShowbizStoryChartMilestone | null => {
              if (!item || typeof item !== 'object') return null;
              const o = item as Record<string, unknown>;
              const title =
                typeof o.title === 'string' ? o.title.trim().slice(0, 110) : '';
              const chartName =
                typeof o.chartName === 'string'
                  ? o.chartName.trim().slice(0, 80)
                  : '';
              const rank =
                typeof o.rank === 'number' && Number.isFinite(o.rank) && o.rank >= 1
                  ? Math.min(200, Math.round(o.rank))
                  : 0;
              if (!title || !chartName || !rank) return null;
              const scope: ShowbizStoryChartScope =
                typeof o.scope === 'string' && validScopes.has(o.scope)
                  ? (o.scope as ShowbizStoryChartScope)
                  : 'trending';
              return {
                id:
                  typeof o.id === 'string' && o.id.trim()
                    ? o.id.trim().slice(0, 80)
                    : `sc_ach_${idx}_${now}`,
                title,
                artistName:
                  typeof o.artistName === 'string' && o.artistName.trim()
                    ? o.artistName.trim().slice(0, 72)
                    : 'Nghệ sĩ',
                chartName,
                rank,
                scope,
                ...(typeof o.storyDayKey === 'string' && o.storyDayKey.trim()
                  ? { storyDayKey: o.storyDayKey.trim().slice(0, 32) }
                  : {}),
                ...(typeof o.storyDateLabel === 'string' && o.storyDateLabel.trim()
                  ? { storyDateLabel: o.storyDateLabel.trim().slice(0, 48) }
                  : {}),
                ...(typeof o.sourceNote === 'string' && o.sourceNote.trim()
                  ? { sourceNote: o.sourceNote.trim().slice(0, 180) }
                  : {}),
                detectedAt:
                  typeof o.detectedAt === 'number' && Number.isFinite(o.detectedAt)
                    ? o.detectedAt
                    : now,
              };
            })
            .filter((x): x is ShowbizStoryChartMilestone => Boolean(x))
            .slice(0, 32);
          return list.length > 0 ? { storyChartAchievements: list } : {};
        })()
      : {}),
    ...(Array.isArray(rec.followedNpcKeys)
      ? (() => {
          const keys = Array.from(
            new Set(
              rec.followedNpcKeys
                .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
                .map((x) => x.trim().slice(0, 64)),
            ),
          ).slice(0, 200);
          return keys.length > 0 ? { followedNpcKeys: keys } : {};
        })()
      : {}),
    ...(Array.isArray(rec.rapidLikeEvents)
      ? (() => {
          const events: ShowbizRapidLikeEvent[] = rec.rapidLikeEvents
            .map((item, idx): ShowbizRapidLikeEvent | null => {
              if (!item || typeof item !== 'object') return null;
              const o = item as Record<string, unknown>;
              const targetName =
                typeof o.targetName === 'string' ? o.targetName.trim().slice(0, 80) : '';
              if (!targetName) return null;
              return {
                id:
                  typeof o.id === 'string' && o.id.trim()
                    ? o.id.trim().slice(0, 72)
                    : `rlike_${idx}_${now}`,
                targetName,
                ...(typeof o.targetHandle === 'string' && o.targetHandle.trim()
                  ? { targetHandle: o.targetHandle.trim().slice(0, 64) }
                  : {}),
                ...(typeof o.targetRole === 'string' && o.targetRole.trim()
                  ? { targetRole: o.targetRole.trim().slice(0, 72) }
                  : {}),
                ...(typeof o.postId === 'string' && o.postId.trim()
                  ? { postId: o.postId.trim().slice(0, 72) }
                  : {}),
                count:
                  typeof o.count === 'number' && Number.isFinite(o.count)
                    ? Math.max(1, Math.round(o.count))
                    : 2,
                firstAt:
                  typeof o.firstAt === 'number' && Number.isFinite(o.firstAt)
                    ? o.firstAt
                    : now,
                lastAt:
                  typeof o.lastAt === 'number' && Number.isFinite(o.lastAt)
                    ? o.lastAt
                    : now,
                ...(typeof o.storyClockMinutes === 'number' &&
                Number.isFinite(o.storyClockMinutes)
                  ? { storyClockMinutes: Math.trunc(o.storyClockMinutes) }
                  : {}),
                ...(typeof o.storyDateLabel === 'string' && o.storyDateLabel.trim()
                  ? { storyDateLabel: o.storyDateLabel.trim().slice(0, 48) }
                  : {}),
                ...(typeof o.storyDayKey === 'string' && o.storyDayKey.trim()
                  ? { storyDayKey: o.storyDayKey.trim().slice(0, 32) }
                  : {}),
                ...(typeof o.processedToThreads === 'boolean'
                  ? { processedToThreads: o.processedToThreads }
                  : {}),
              };
            })
            .filter((x): x is ShowbizRapidLikeEvent => Boolean(x))
            .slice(0, 40);
          return events.length > 0 ? { rapidLikeEvents: events } : {};
        })()
      : {}),
    ...(Array.isArray(rec.threadsPosts)
      ? (() => {
          const validTones = new Set<string>([
            'spotter',
            'rumor',
            'tease',
            'defend',
            'ship',
            'skeptic',
            'mc',
          ]);
          const validTriggers = new Set<string>([
            'rapid_like',
            'gossip',
            'mc_post',
            'story_buzz',
            'beef',
            'world_chart',
          ]);
          const validMarkets = new Set<string>([
            'us_uk',
            'kpop',
            'jpop',
            'cpop',
            'eu_us',
            'hollywood',
            'global',
            'wavy',
            'mc',
          ]);
          const posts: ShowbizThreadsPost[] = rec.threadsPosts
            .map((item, idx): ShowbizThreadsPost | null => {
              if (!item || typeof item !== 'object') return null;
              const o = item as Record<string, unknown>;
              const content =
                typeof o.content === 'string' ? o.content.trim().slice(0, 500) : '';
              if (!content) return null;
              const rawReplies = Array.isArray(o.replies) ? o.replies : [];
              const replies: ShowbizThreadsReply[] = rawReplies
                .map((r, rIdx): ShowbizThreadsReply | null => {
                  if (!r || typeof r !== 'object') return null;
                  const ro = r as Record<string, unknown>;
                  const text =
                    typeof ro.text === 'string' ? ro.text.trim().slice(0, 280) : '';
                  if (!text) return null;
                  const tone: ShowbizThreadsReplyTone =
                    typeof ro.tone === 'string' && validTones.has(ro.tone)
                      ? (ro.tone as ShowbizThreadsReplyTone)
                      : 'rumor';
                  return {
                    id:
                      typeof ro.id === 'string' && ro.id.trim()
                        ? ro.id.trim().slice(0, 72)
                        : `th_r_${idx}_${rIdx}`,
                    authorTag:
                      typeof ro.authorTag === 'string' && ro.authorTag.trim()
                        ? ro.authorTag.trim().slice(0, 32)
                        : '@fan_buzz',
                    ...(typeof ro.authorName === 'string' && ro.authorName.trim()
                      ? { authorName: ro.authorName.trim().slice(0, 48) }
                      : {}),
                    tone,
                    text,
                    likes:
                      typeof ro.likes === 'number' && Number.isFinite(ro.likes)
                        ? Math.max(0, Math.round(ro.likes))
                        : 0,
                    createdAt:
                      typeof ro.createdAt === 'number' && Number.isFinite(ro.createdAt)
                        ? ro.createdAt
                        : now,
                    ...(typeof ro.storyDateLabel === 'string' && ro.storyDateLabel.trim()
                      ? { storyDateLabel: ro.storyDateLabel.trim().slice(0, 48) }
                      : {}),
                  };
                })
                .filter((x): x is ShowbizThreadsReply => Boolean(x))
                .slice(0, 24);
              const triggerKind =
                typeof o.triggerKind === 'string' && validTriggers.has(o.triggerKind)
                  ? (o.triggerKind as ShowbizThreadsPost['triggerKind'])
                  : 'gossip';
              const marketTag =
                typeof o.marketTag === 'string' && validMarkets.has(o.marketTag)
                  ? (o.marketTag as ShowbizThreadsMarketTag)
                  : undefined;
              return {
                id:
                  typeof o.id === 'string' && o.id.trim()
                    ? o.id.trim().slice(0, 72)
                    : `th_p_${idx}_${now}`,
                authorTag:
                  typeof o.authorTag === 'string' && o.authorTag.trim()
                    ? o.authorTag.trim().slice(0, 32)
                    : '@tea_box',
                ...(typeof o.authorBadge === 'string' && o.authorBadge.trim()
                  ? { authorBadge: o.authorBadge.trim().slice(0, 32) }
                  : {}),
                ...(typeof o.targetName === 'string' && o.targetName.trim()
                  ? { targetName: o.targetName.trim().slice(0, 80) }
                  : {}),
                ...(typeof o.targetHandle === 'string' && o.targetHandle.trim()
                  ? { targetHandle: o.targetHandle.trim().slice(0, 64) }
                  : {}),
                ...(marketTag ? { marketTag } : {}),
                triggerKind,
                content,
                ...(typeof o.photoHint === 'string' && o.photoHint.trim()
                  ? { photoHint: o.photoHint.trim().slice(0, 180) }
                  : {}),
                likes:
                  typeof o.likes === 'number' && Number.isFinite(o.likes)
                    ? Math.max(0, Math.round(o.likes))
                    : 0,
                reposts:
                  typeof o.reposts === 'number' && Number.isFinite(o.reposts)
                    ? Math.max(0, Math.round(o.reposts))
                    : 0,
                ...(typeof o.likedByMc === 'boolean' ? { likedByMc: o.likedByMc } : {}),
                replies,
                createdAt:
                  typeof o.createdAt === 'number' && Number.isFinite(o.createdAt)
                    ? o.createdAt
                    : now,
                ...(typeof o.storyClockMinutes === 'number' &&
                Number.isFinite(o.storyClockMinutes)
                  ? { storyClockMinutes: Math.trunc(o.storyClockMinutes) }
                  : {}),
                ...(typeof o.storyDateLabel === 'string' && o.storyDateLabel.trim()
                  ? { storyDateLabel: o.storyDateLabel.trim().slice(0, 48) }
                  : {}),
                ...(typeof o.storyDayKey === 'string' && o.storyDayKey.trim()
                  ? { storyDayKey: o.storyDayKey.trim().slice(0, 32) }
                  : {}),
                ...(typeof o.sourceEventId === 'string' && o.sourceEventId.trim()
                  ? { sourceEventId: o.sourceEventId.trim().slice(0, 72) }
                  : {}),
              };
            })
            .filter((x): x is ShowbizThreadsPost => Boolean(x))
            .slice(0, 50);
          return posts.length > 0 ? { threadsPosts: posts } : {};
        })()
      : {}),
    ...(typeof rec.lastThreadsScannedDayKey === 'string' && rec.lastThreadsScannedDayKey.trim()
      ? { lastThreadsScannedDayKey: rec.lastThreadsScannedDayKey.trim().slice(0, 32) }
      : {}),
    ...(typeof rec.threadsScanNonce === 'number' && Number.isFinite(rec.threadsScanNonce)
      ? { threadsScanNonce: Math.max(0, Math.round(rec.threadsScanNonce)) }
      : {}),
    ...(Array.isArray(rec.beefs)
      ? (() => {
          const validStatus = new Set<string>([
            'brewing',
            'escalating',
            'viral_peak',
            'truce',
            'ended',
          ]);
          const validRoundKinds = new Set<string>([
            'subtweet',
            'call_out',
            'diss_track',
            'rival_reply',
            'media_storm',
            'truce',
          ]);
          const validSentiments = new Set<string>([
            'mc_favored',
            'split',
            'backlash_risk',
          ]);
          const beefs: ShowbizBeefItem[] = rec.beefs
            .map((item, idx): ShowbizBeefItem | null => {
              if (!item || typeof item !== 'object') return null;
              const o = item as Record<string, unknown>;
              const targetName =
                typeof o.targetName === 'string' ? o.targetName.trim().slice(0, 80) : '';
              if (!targetName) return null;
              const rawRounds = Array.isArray(o.rounds) ? o.rounds : [];
              const rounds: ShowbizBeefRound[] = rawRounds
                .map((r, rIdx): ShowbizBeefRound | null => {
                  if (!r || typeof r !== 'object') return null;
                  const ro = r as Record<string, unknown>;
                  const content =
                    typeof ro.content === 'string' ? ro.content.trim().slice(0, 420) : '';
                  if (!content) return null;
                  const kind =
                    typeof ro.kind === 'string' && validRoundKinds.has(ro.kind)
                      ? (ro.kind as ShowbizBeefRoundKind)
                      : 'subtweet';
                  const actor =
                    ro.actor === 'rival' || ro.actor === 'media' ? ro.actor : 'mc';
                  return {
                    id:
                      typeof ro.id === 'string' && ro.id.trim()
                        ? ro.id.trim().slice(0, 72)
                        : `beef_r_${idx}_${rIdx}_${now}`,
                    actor,
                    actorName:
                      typeof ro.actorName === 'string' && ro.actorName.trim()
                        ? ro.actorName.trim().slice(0, 64)
                        : targetName,
                    kind,
                    ...(typeof ro.title === 'string' && ro.title.trim()
                      ? { title: ro.title.trim().slice(0, 96) }
                      : {}),
                    ...(typeof ro.genre === 'string' && ro.genre.trim()
                      ? { genre: ro.genre.trim().slice(0, 48) }
                      : {}),
                    content,
                    reactionSummary:
                      typeof ro.reactionSummary === 'string'
                        ? ro.reactionSummary.trim().slice(0, 220)
                        : '',
                    fameGain:
                      typeof ro.fameGain === 'number' && Number.isFinite(ro.fameGain)
                        ? Math.max(0, Math.round(ro.fameGain))
                        : 0,
                    streamBoost:
                      typeof ro.streamBoost === 'number' && Number.isFinite(ro.streamBoost)
                        ? Math.max(0, Math.round(ro.streamBoost))
                        : 0,
                    heatDelta:
                      typeof ro.heatDelta === 'number' && Number.isFinite(ro.heatDelta)
                        ? Math.round(ro.heatDelta)
                        : 0,
                    createdAt:
                      typeof ro.createdAt === 'number' && Number.isFinite(ro.createdAt)
                        ? ro.createdAt
                        : now,
                    ...(typeof ro.storyDateLabel === 'string' && ro.storyDateLabel.trim()
                      ? { storyDateLabel: ro.storyDateLabel.trim().slice(0, 48) }
                      : {}),
                  };
                })
                .filter((x): x is ShowbizBeefRound => Boolean(x))
                .slice(0, 16);
              const status =
                typeof o.status === 'string' && validStatus.has(o.status)
                  ? (o.status as ShowbizBeefStatus)
                  : 'brewing';
              const publicSentiment =
                typeof o.publicSentiment === 'string' &&
                validSentiments.has(o.publicSentiment)
                  ? (o.publicSentiment as ShowbizBeefItem['publicSentiment'])
                  : 'split';
              return {
                id:
                  typeof o.id === 'string' && o.id.trim()
                    ? o.id.trim().slice(0, 80)
                    : `beef_${idx}_${now}`,
                targetName,
                targetHandle:
                  typeof o.targetHandle === 'string' && o.targetHandle.trim()
                    ? o.targetHandle.trim().slice(0, 64)
                    : '@rival',
                targetRole:
                  typeof o.targetRole === 'string' && o.targetRole.trim()
                    ? o.targetRole.trim().slice(0, 80)
                    : 'Nghệ sĩ',
                ...(typeof o.targetFollowers === 'number' &&
                Number.isFinite(o.targetFollowers)
                  ? { targetFollowers: Math.max(0, Math.round(o.targetFollowers)) }
                  : {}),
                reason:
                  typeof o.reason === 'string' && o.reason.trim()
                    ? o.reason.trim().slice(0, 220)
                    : 'Va chạm Showbiz',
                status,
                heatLevel:
                  typeof o.heatLevel === 'number' && Number.isFinite(o.heatLevel)
                    ? Math.max(0, Math.min(100, Math.round(o.heatLevel)))
                    : 40,
                fameVelocityMultiplier:
                  typeof o.fameVelocityMultiplier === 'number' &&
                  Number.isFinite(o.fameVelocityMultiplier)
                    ? Math.max(1, Math.min(4, Number(o.fameVelocityMultiplier.toFixed(2))))
                    : 1.35,
                imagePressure:
                  typeof o.imagePressure === 'number' &&
                  Number.isFinite(o.imagePressure)
                    ? Math.max(0, Math.min(100, Math.round(o.imagePressure)))
                    : 25,
                publicSentiment,
                totalFameGained:
                  typeof o.totalFameGained === 'number' &&
                  Number.isFinite(o.totalFameGained)
                    ? Math.max(0, Math.round(o.totalFameGained))
                    : 0,
                totalStreamBoost:
                  typeof o.totalStreamBoost === 'number' &&
                  Number.isFinite(o.totalStreamBoost)
                    ? Math.max(0, Math.round(o.totalStreamBoost))
                    : 0,
                ...(typeof o.dissTrackTitle === 'string' && o.dissTrackTitle.trim()
                  ? { dissTrackTitle: o.dissTrackTitle.trim().slice(0, 96) }
                  : {}),
                ...(typeof o.dissGenre === 'string' && o.dissGenre.trim()
                  ? { dissGenre: o.dissGenre.trim().slice(0, 48) }
                  : {}),
                rounds,
                startedAt:
                  typeof o.startedAt === 'number' && Number.isFinite(o.startedAt)
                    ? o.startedAt
                    : now,
                lastUpdatedAt:
                  typeof o.lastUpdatedAt === 'number' &&
                  Number.isFinite(o.lastUpdatedAt)
                    ? o.lastUpdatedAt
                    : now,
                ...(typeof o.storyDateLabel === 'string' && o.storyDateLabel.trim()
                  ? { storyDateLabel: o.storyDateLabel.trim().slice(0, 48) }
                  : {}),
                ...(typeof o.storyDayKey === 'string' && o.storyDayKey.trim()
                  ? { storyDayKey: o.storyDayKey.trim().slice(0, 32) }
                  : {}),
                ...(typeof o.lastTickClockMinutes === 'number' &&
                Number.isFinite(o.lastTickClockMinutes)
                  ? { lastTickClockMinutes: Math.trunc(o.lastTickClockMinutes) }
                  : {}),
              };
            })
            .filter((x): x is ShowbizBeefItem => Boolean(x))
            .slice(0, 20);
          return beefs.length > 0 ? { beefs } : {};
        })()
      : {}),
    ...(Array.isArray(rec.phoneNotifications)
      ? (() => {
          const validKinds = new Set<string>([
            'dm',
            'group',
            'post_comment',
            'beef',
            'threads',
          ]);
          const notifs: ShowbizPhoneNotificationItem[] = rec.phoneNotifications
            .map((item, idx): ShowbizPhoneNotificationItem | null => {
              if (!item || typeof item !== 'object') return null;
              const o = item as Record<string, unknown>;
              const preview =
                typeof o.preview === 'string' ? o.preview.trim().slice(0, 200) : '';
              if (!preview) return null;
              const kind =
                typeof o.kind === 'string' && validKinds.has(o.kind)
                  ? (o.kind as ShowbizPhoneNotificationKind)
                  : 'dm';
              return {
                id:
                  typeof o.id === 'string' && o.id.trim()
                    ? o.id.trim().slice(0, 80)
                    : `notif_${idx}_${now}`,
                kind,
                senderName:
                  typeof o.senderName === 'string' && o.senderName.trim()
                    ? o.senderName.trim().slice(0, 72)
                    : 'Showbiz',
                ...(typeof o.senderHandle === 'string' && o.senderHandle.trim()
                  ? { senderHandle: o.senderHandle.trim().slice(0, 64) }
                  : {}),
                preview,
                targetId:
                  typeof o.targetId === 'string' && o.targetId.trim()
                    ? o.targetId.trim().slice(0, 80)
                    : 'main',
                ...(typeof o.targetTitle === 'string' && o.targetTitle.trim()
                  ? { targetTitle: o.targetTitle.trim().slice(0, 80) }
                  : {}),
                ...(typeof o.read === 'boolean' ? { read: o.read } : {}),
                createdAt:
                  typeof o.createdAt === 'number' && Number.isFinite(o.createdAt)
                    ? o.createdAt
                    : now,
                ...(typeof o.storyDateLabel === 'string' && o.storyDateLabel.trim()
                  ? { storyDateLabel: o.storyDateLabel.trim().slice(0, 48) }
                  : {}),
              };
            })
            .filter((x): x is ShowbizPhoneNotificationItem => Boolean(x))
            .slice(0, 45);
          return notifs.length > 0 ? { phoneNotifications: notifs } : {};
        })()
      : {}),
    ...(Array.isArray(rec.processedPhoneActivityTurnIds)
      ? {
          processedPhoneActivityTurnIds: rec.processedPhoneActivityTurnIds
            .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
            .slice(-60),
        }
      : {}),
    ...(rec.youtubeMcCommentsByVideoKey &&
    typeof rec.youtubeMcCommentsByVideoKey === 'object' &&
    !Array.isArray(rec.youtubeMcCommentsByVideoKey)
      ? (() => {
          const out: Record<string, ShowbizMusicComment[]> = {};
          for (const [k, list] of Object.entries(
            rec.youtubeMcCommentsByVideoKey as Record<string, unknown>,
          ).slice(0, 80)) {
            if (!k || !Array.isArray(list)) continue;
            const cleaned = list
              .map((cm, cIdx): ShowbizMusicComment | null => {
                if (!cm || typeof cm !== 'object') return null;
                const c = cm as Record<string, unknown>;
                const text =
                  typeof c.text === 'string' ? c.text.trim().slice(0, 420) : '';
                if (!text) return null;
                return {
                  id:
                    typeof c.id === 'string' && c.id.trim()
                      ? c.id.trim()
                      : `sb_yt_mc_${cIdx}_${now}`,
                  authorName:
                    typeof c.authorName === 'string' && c.authorName.trim()
                      ? c.authorName.trim().slice(0, 56)
                      : 'Wavy',
                  authorHandle:
                    typeof c.authorHandle === 'string' && c.authorHandle.trim()
                      ? c.authorHandle.trim().slice(0, 40)
                      : '@wavy',
                  tone: 'npc',
                  badgeLabel:
                    typeof c.badgeLabel === 'string' && c.badgeLabel.trim()
                      ? c.badgeLabel.trim().slice(0, 36)
                      : 'Chủ máy',
                  text,
                  likes:
                    typeof c.likes === 'number' && Number.isFinite(c.likes)
                      ? Math.max(0, Math.round(c.likes))
                      : 1,
                  ...(c.likedByMc ? { likedByMc: true } : {}),
                  ...(typeof c.artistHeartedBy === 'string' && c.artistHeartedBy.trim()
                    ? { artistHeartedBy: c.artistHeartedBy.trim().slice(0, 64) }
                    : {}),
                  ...(() => {
                    const reps = normalizeMusicCommentReplies(
                      c.replies,
                      now,
                      `sb_yt_mc_rep_${cIdx}`,
                    );
                    return reps ? { replies: reps } : {};
                  })(),
                  createdAt:
                    typeof c.createdAt === 'number' && Number.isFinite(c.createdAt)
                      ? c.createdAt
                      : now,
                  ...(typeof c.storyTimeLabel === 'string' && c.storyTimeLabel.trim()
                    ? { storyTimeLabel: c.storyTimeLabel.trim().slice(0, 40) }
                    : {}),
                  isMc: true,
                };
              })
              .filter((x): x is ShowbizMusicComment => Boolean(x))
              .slice(0, 30);
            if (cleaned.length > 0) out[k] = cleaned;
          }
          return Object.keys(out).length > 0
            ? { youtubeMcCommentsByVideoKey: out }
            : {};
        })()
      : {}),
    ...(Array.isArray(rec.youtubeMcCommentHistory)
      ? (() => {
          const hist = rec.youtubeMcCommentHistory
            .map((entry, idx) => {
              if (!entry || typeof entry !== 'object') return null;
              const o = entry as Record<string, unknown>;
              const commentText =
                typeof o.commentText === 'string'
                  ? o.commentText.trim().slice(0, 420)
                  : '';
              const videoTitle =
                typeof o.videoTitle === 'string'
                  ? o.videoTitle.trim().slice(0, 180)
                  : '';
              const channelName =
                typeof o.channelName === 'string'
                  ? o.channelName.trim().slice(0, 80)
                  : '';
              if (!commentText || !videoTitle || !channelName) return null;
              const source: 'trending' | 'music_release' =
                o.source === 'music_release' ? 'music_release' : 'trending';
              return {
                id:
                  typeof o.id === 'string' && o.id.trim()
                    ? o.id.trim().slice(0, 72)
                    : `yt_mc_act_${idx}_${now}`,
                commentId:
                  typeof o.commentId === 'string' && o.commentId.trim()
                    ? o.commentId.trim().slice(0, 72)
                    : `yt_mc_cm_${idx}_${now}`,
                source,
                videoId:
                  typeof o.videoId === 'string' && o.videoId.trim()
                    ? o.videoId.trim().slice(0, 80)
                    : `vid_${idx}`,
                videoTitle,
                channelName,
                ...(typeof o.channelHandle === 'string' && o.channelHandle.trim()
                  ? { channelHandle: o.channelHandle.trim().slice(0, 56) }
                  : {}),
                ...(typeof o.videoRank === 'number' && Number.isFinite(o.videoRank)
                  ? { videoRank: Math.max(1, Math.round(o.videoRank)) }
                  : {}),
                ...(typeof o.mcTrendingRank === 'number' &&
                Number.isFinite(o.mcTrendingRank)
                  ? { mcTrendingRank: Math.max(1, Math.round(o.mcTrendingRank)) }
                  : {}),
                ...(typeof o.mcTrendingTitle === 'string' &&
                o.mcTrendingTitle.trim()
                  ? { mcTrendingTitle: o.mcTrendingTitle.trim().slice(0, 140) }
                  : {}),
                commentText,
                mcName:
                  typeof o.mcName === 'string' && o.mcName.trim()
                    ? o.mcName.trim().slice(0, 64)
                    : 'Wavy',
                mcHandle:
                  typeof o.mcHandle === 'string' && o.mcHandle.trim()
                    ? o.mcHandle.trim().slice(0, 48)
                    : '@wavy',
                ...(typeof o.storyDateLabel === 'string' && o.storyDateLabel.trim()
                  ? { storyDateLabel: o.storyDateLabel.trim().slice(0, 48) }
                  : {}),
                ...(typeof o.storyClockMinutes === 'number' &&
                Number.isFinite(o.storyClockMinutes)
                  ? { storyClockMinutes: Math.trunc(o.storyClockMinutes) }
                  : {}),
                createdAt:
                  typeof o.createdAt === 'number' && Number.isFinite(o.createdAt)
                    ? o.createdAt
                    : now,
              };
            })
            .filter((x): x is NonNullable<typeof x> => Boolean(x))
            .slice(0, 36);
          return hist.length > 0 ? { youtubeMcCommentHistory: hist } : {};
        })()
      : {}),
  };

  // Gán tách riêng các trường mở rộng (YouTube Reaction, Doanh thu ngày, X, Reddit, Nhật ký kiểm tra cập nhật ngày)
  // để giữ kiểu dữ liệu gọn gàng và tránh TS2590 union quá phức tạp.
  const extPhone: Partial<ShowbizPhoneState> = {
    ...(Array.isArray(rec.youtubeReactionVideos)
      ? (() => {
          const validStyles = new Set<string>([
            'streamer',
            'producer_react',
            'vocal_coach',
            'hiphop_head',
            'kpop_reactor',
          ]);
          const validRelTypes = new Set<string>([
            'single',
            'mv',
            'ep',
            'mixtape',
            'album',
            'ost',
            'live',
          ]);
          const videos: ShowbizYoutubeReactionVideo[] = rec.youtubeReactionVideos
            .map((item, idx): ShowbizYoutubeReactionVideo | null => {
              if (!item || typeof item !== 'object') return null;
              const o = item as Record<string, unknown>;
              const title =
                typeof o.title === 'string' ? o.title.trim().slice(0, 180) : '';
              const targetTrackTitle =
                typeof o.targetTrackTitle === 'string'
                  ? o.targetTrackTitle.trim().slice(0, 120)
                  : '';
              if (!title || !targetTrackTitle) return null;
              const creatorStyle: ShowbizReactionCreatorStyle =
                typeof o.creatorStyle === 'string' && validStyles.has(o.creatorStyle)
                  ? (o.creatorStyle as ShowbizReactionCreatorStyle)
                  : 'streamer';
              const rawBd =
                o.breakdown && typeof o.breakdown === 'object'
                  ? (o.breakdown as Record<string, unknown>)
                  : {};
              const comments: ShowbizMusicComment[] = Array.isArray(o.comments)
                ? o.comments
                    .map((cm, cIdx): ShowbizMusicComment | null => {
                      if (!cm || typeof cm !== 'object') return null;
                      const c = cm as Record<string, unknown>;
                      const text =
                        typeof c.text === 'string' ? c.text.trim().slice(0, 420) : '';
                      if (!text) return null;
                      const tone: ShowbizFanCommentTone =
                        c.tone === 'fan' ||
                        c.tone === 'stan' ||
                        c.tone === 'netizen' ||
                        c.tone === 'critic' ||
                        c.tone === 'hater' ||
                        c.tone === 'npc'
                          ? c.tone
                          : 'fan';
                      return {
                        id:
                          typeof c.id === 'string' && c.id.trim()
                            ? c.id.trim().slice(0, 72)
                            : `yt_rx_cm_${idx}_${cIdx}`,
                        authorName:
                          typeof c.authorName === 'string' && c.authorName.trim()
                            ? c.authorName.trim().slice(0, 56)
                            : 'Viewer',
                        authorHandle:
                          typeof c.authorHandle === 'string' && c.authorHandle.trim()
                            ? c.authorHandle.trim().slice(0, 40)
                            : '@viewer',
                        tone,
                        ...(typeof c.badgeLabel === 'string' && c.badgeLabel.trim()
                          ? { badgeLabel: c.badgeLabel.trim().slice(0, 36) }
                          : {}),
                        text,
                        likes:
                          typeof c.likes === 'number' && Number.isFinite(c.likes)
                            ? Math.max(0, Math.round(c.likes))
                            : 0,
                        ...(c.likedByMc ? { likedByMc: true } : {}),
                        ...(c.isMc ? { isMc: true } : {}),
                        ...(typeof c.artistHeartedBy === 'string' && c.artistHeartedBy.trim()
                          ? { artistHeartedBy: c.artistHeartedBy.trim().slice(0, 64) }
                          : {}),
                        ...(() => {
                          const reps = normalizeMusicCommentReplies(
                            c.replies,
                            now,
                            `yt_rx_rep_${idx}_${cIdx}`,
                          );
                          return reps ? { replies: reps } : {};
                        })(),
                        createdAt:
                          typeof c.createdAt === 'number' && Number.isFinite(c.createdAt)
                            ? c.createdAt
                            : now,
                        ...(typeof c.storyTimeLabel === 'string' && c.storyTimeLabel.trim()
                          ? { storyTimeLabel: c.storyTimeLabel.trim().slice(0, 40) }
                          : {}),
                      };
                    })
                    .filter((x): x is ShowbizMusicComment => Boolean(x))
                    .slice(0, 28)
                : [];
              return {
                id:
                  typeof o.id === 'string' && o.id.trim()
                    ? o.id.trim().slice(0, 80)
                    : `yt_rx_${idx}_${now}`,
                channelName:
                  typeof o.channelName === 'string' && o.channelName.trim()
                    ? o.channelName.trim().slice(0, 72)
                    : 'Music Reactor',
                channelHandle:
                  typeof o.channelHandle === 'string' && o.channelHandle.trim()
                    ? o.channelHandle.trim().slice(0, 48)
                    : '@musicreactor',
                creatorStyle,
                subscribersLabel:
                  typeof o.subscribersLabel === 'string' && o.subscribersLabel.trim()
                    ? o.subscribersLabel.trim().slice(0, 32)
                    : '1.2M subs',
                title,
                targetTrackTitle,
                targetArtistName:
                  typeof o.targetArtistName === 'string' && o.targetArtistName.trim()
                    ? o.targetArtistName.trim().slice(0, 72)
                    : 'Nghệ sĩ',
                ...(typeof o.targetReleaseId === 'string' && o.targetReleaseId.trim()
                  ? { targetReleaseId: o.targetReleaseId.trim().slice(0, 80) }
                  : {}),
                ...(typeof o.targetReleaseType === 'string' &&
                validRelTypes.has(o.targetReleaseType)
                  ? {
                      targetReleaseType:
                        o.targetReleaseType as ShowbizMusicReleaseType,
                    }
                  : {}),
                ...(typeof o.isMcTarget === 'boolean' ? { isMcTarget: o.isMcTarget } : {}),
                genre:
                  typeof o.genre === 'string' && o.genre.trim()
                    ? o.genre.trim().slice(0, 48)
                    : 'Pop',
                durationLabel:
                  typeof o.durationLabel === 'string' && o.durationLabel.trim()
                    ? o.durationLabel.trim().slice(0, 16)
                    : '12:40',
                viewsCount:
                  typeof o.viewsCount === 'number' && Number.isFinite(o.viewsCount)
                    ? Math.max(0, Math.round(o.viewsCount))
                    : 85_000,
                likesCount:
                  typeof o.likesCount === 'number' && Number.isFinite(o.likesCount)
                    ? Math.max(0, Math.round(o.likesCount))
                    : 6_400,
                ...(typeof o.likedByMc === 'boolean' ? { likedByMc: o.likedByMc } : {}),
                ...(typeof o.accentGradient === 'string' && o.accentGradient.trim()
                  ? { accentGradient: o.accentGradient.trim().slice(0, 96) }
                  : {}),
                emotionHighlights: Array.isArray(o.emotionHighlights)
                  ? o.emotionHighlights
                      .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
                      .map((x) => x.trim().slice(0, 220))
                      .slice(0, 6)
                  : [],
                breakdown: {
                  beat:
                    typeof rawBd.beat === 'string' ? rawBd.beat.trim().slice(0, 240) : '',
                  flowOrVocal:
                    typeof rawBd.flowOrVocal === 'string'
                      ? rawBd.flowOrVocal.trim().slice(0, 240)
                      : '',
                  stageOrVisual:
                    typeof rawBd.stageOrVisual === 'string'
                      ? rawBd.stageOrVisual.trim().slice(0, 240)
                      : '',
                  verdict:
                    typeof rawBd.verdict === 'string'
                      ? rawBd.verdict.trim().slice(0, 240)
                      : '',
                },
                streamerQuote:
                  typeof o.streamerQuote === 'string'
                    ? o.streamerQuote.trim().slice(0, 320)
                    : '',
                scoreOutOf10:
                  typeof o.scoreOutOf10 === 'number' && Number.isFinite(o.scoreOutOf10)
                    ? Math.max(1, Math.min(10, Number(o.scoreOutOf10.toFixed(1))))
                    : 8.8,
                comments,
                storyDateLabel:
                  typeof o.storyDateLabel === 'string' && o.storyDateLabel.trim()
                    ? o.storyDateLabel.trim().slice(0, 48)
                    : 'Hôm nay',
                storyDayKey:
                  typeof o.storyDayKey === 'string' && o.storyDayKey.trim()
                    ? o.storyDayKey.trim().slice(0, 32)
                    : 'day_init',
                ...(typeof o.storyClockMinutes === 'number' &&
                Number.isFinite(o.storyClockMinutes)
                  ? { storyClockMinutes: Math.trunc(o.storyClockMinutes) }
                  : {}),
                createdAt:
                  typeof o.createdAt === 'number' && Number.isFinite(o.createdAt)
                    ? o.createdAt
                    : now,
                ...(typeof o.bridgedToStoryAt === 'number' &&
                Number.isFinite(o.bridgedToStoryAt)
                  ? { bridgedToStoryAt: o.bridgedToStoryAt }
                  : {}),
                ...(typeof o.syncedFromStoryTurnId === 'string' &&
                o.syncedFromStoryTurnId.trim()
                  ? { syncedFromStoryTurnId: o.syncedFromStoryTurnId.trim().slice(0, 80) }
                  : {}),
              };
            })
            .filter((x): x is ShowbizYoutubeReactionVideo => Boolean(x))
            .slice(0, 32);
          return videos.length > 0 ? { youtubeReactionVideos: videos } : {};
        })()
      : {}),
    ...(typeof rec.lastYoutubeReactionsUpdatedAt === 'number' &&
    Number.isFinite(rec.lastYoutubeReactionsUpdatedAt)
      ? { lastYoutubeReactionsUpdatedAt: rec.lastYoutubeReactionsUpdatedAt }
      : {}),
    ...(typeof rec.lastYoutubeReactionsDayKey === 'string' &&
    rec.lastYoutubeReactionsDayKey.trim()
      ? { lastYoutubeReactionsDayKey: rec.lastYoutubeReactionsDayKey.trim().slice(0, 32) }
      : {}),
    ...(Array.isArray(rec.dailyRevenueReports)
      ? (() => {
          const validRelTypes = new Set<string>([
            'single',
            'mv',
            'ep',
            'mixtape',
            'album',
            'ost',
            'live',
          ]);
          const reports: ShowbizDailyRevenueReport[] = rec.dailyRevenueReports
            .map((item, idx): ShowbizDailyRevenueReport | null => {
              if (!item || typeof item !== 'object') return null;
              const o = item as Record<string, unknown>;
              const dayKey =
                typeof o.dayKey === 'string' ? o.dayKey.trim().slice(0, 32) : '';
              if (!dayKey) return null;
              const releases: ShowbizDailyRevenueReleaseItem[] = Array.isArray(o.releases)
                ? o.releases
                    .map((r, rIdx): ShowbizDailyRevenueReleaseItem | null => {
                      if (!r || typeof r !== 'object') return null;
                      const ro = r as Record<string, unknown>;
                      const title =
                        typeof ro.title === 'string' ? ro.title.trim().slice(0, 120) : '';
                      if (!title) return null;
                      const trackBreakdown: ShowbizDailyRevenueTrackItem[] | undefined =
                        Array.isArray(ro.trackBreakdown) && ro.trackBreakdown.length > 0
                          ? ro.trackBreakdown
                              .map((tr): ShowbizDailyRevenueTrackItem | null => {
                                if (!tr || typeof tr !== 'object') return null;
                                const to = tr as Record<string, unknown>;
                                const trackTitle =
                                  typeof to.trackTitle === 'string'
                                    ? to.trackTitle.trim().slice(0, 120)
                                    : '';
                                if (!trackTitle) return null;
                                return {
                                  ...(typeof to.trackId === 'string' && to.trackId.trim()
                                    ? { trackId: to.trackId.trim().slice(0, 72) }
                                    : {}),
                                  trackTitle,
                                  spotifyUsd:
                                    typeof to.spotifyUsd === 'number' &&
                                    Number.isFinite(to.spotifyUsd)
                                      ? Number(to.spotifyUsd.toFixed(2))
                                      : 0,
                                  youtubeUsd:
                                    typeof to.youtubeUsd === 'number' &&
                                    Number.isFinite(to.youtubeUsd)
                                      ? Number(to.youtubeUsd.toFixed(2))
                                      : 0,
                                  appleOtherUsd:
                                    typeof to.appleOtherUsd === 'number' &&
                                    Number.isFinite(to.appleOtherUsd)
                                      ? Number(to.appleOtherUsd.toFixed(2))
                                      : 0,
                                  totalUsd:
                                    typeof to.totalUsd === 'number' &&
                                    Number.isFinite(to.totalUsd)
                                      ? Number(to.totalUsd.toFixed(2))
                                      : 0,
                                  streamsDelta:
                                    typeof to.streamsDelta === 'number' &&
                                    Number.isFinite(to.streamsDelta)
                                      ? Math.max(0, Math.round(to.streamsDelta))
                                      : 0,
                                };
                              })
                              .filter((x): x is ShowbizDailyRevenueTrackItem => Boolean(x))
                              .slice(0, 30)
                          : undefined;
                      return {
                        releaseId:
                          typeof ro.releaseId === 'string' && ro.releaseId.trim()
                            ? ro.releaseId.trim().slice(0, 80)
                            : `rel_${idx}_${rIdx}`,
                        title,
                        artistName:
                          typeof ro.artistName === 'string' && ro.artistName.trim()
                            ? ro.artistName.trim().slice(0, 72)
                            : 'Nghệ sĩ',
                        releaseType:
                          typeof ro.releaseType === 'string' &&
                          validRelTypes.has(ro.releaseType)
                            ? (ro.releaseType as ShowbizMusicReleaseType)
                            : 'single',
                        distributorName:
                          typeof ro.distributorName === 'string' &&
                          ro.distributorName.trim()
                            ? ro.distributorName.trim().slice(0, 64)
                            : 'DistroKid',
                        spotifyUsd:
                          typeof ro.spotifyUsd === 'number' &&
                          Number.isFinite(ro.spotifyUsd)
                            ? Number(ro.spotifyUsd.toFixed(2))
                            : 0,
                        youtubeUsd:
                          typeof ro.youtubeUsd === 'number' &&
                          Number.isFinite(ro.youtubeUsd)
                            ? Number(ro.youtubeUsd.toFixed(2))
                            : 0,
                        appleOtherUsd:
                          typeof ro.appleOtherUsd === 'number' &&
                          Number.isFinite(ro.appleOtherUsd)
                            ? Number(ro.appleOtherUsd.toFixed(2))
                            : 0,
                        totalUsd:
                          typeof ro.totalUsd === 'number' && Number.isFinite(ro.totalUsd)
                            ? Number(ro.totalUsd.toFixed(2))
                            : 0,
                        prevDayTotalUsd:
                          typeof ro.prevDayTotalUsd === 'number' &&
                          Number.isFinite(ro.prevDayTotalUsd)
                            ? Number(ro.prevDayTotalUsd.toFixed(2))
                            : 0,
                        deltaUsd:
                          typeof ro.deltaUsd === 'number' && Number.isFinite(ro.deltaUsd)
                            ? Number(ro.deltaUsd.toFixed(2))
                            : 0,
                        deltaPct:
                          typeof ro.deltaPct === 'number' && Number.isFinite(ro.deltaPct)
                            ? Number(ro.deltaPct.toFixed(1))
                            : 0,
                        dailyStreams:
                          typeof ro.dailyStreams === 'number' &&
                          Number.isFinite(ro.dailyStreams)
                            ? Math.max(0, Math.round(ro.dailyStreams))
                            : 0,
                        dailyViews:
                          typeof ro.dailyViews === 'number' &&
                          Number.isFinite(ro.dailyViews)
                            ? Math.max(0, Math.round(ro.dailyViews))
                            : 0,
                        ...(trackBreakdown && trackBreakdown.length > 0
                          ? { trackBreakdown }
                          : {}),
                      };
                    })
                    .filter((x): x is ShowbizDailyRevenueReleaseItem => Boolean(x))
                    .slice(0, 40)
                : [];
              return {
                id:
                  typeof o.id === 'string' && o.id.trim()
                    ? o.id.trim().slice(0, 72)
                    : `rev_day_${dayKey}`,
                dayKey,
                dateLabel:
                  typeof o.dateLabel === 'string' && o.dateLabel.trim()
                    ? o.dateLabel.trim().slice(0, 48)
                    : dayKey,
                cycleIndex:
                  typeof o.cycleIndex === 'number' && Number.isFinite(o.cycleIndex)
                    ? Math.max(1, Math.round(o.cycleIndex))
                    : 1,
                totalUsd:
                  typeof o.totalUsd === 'number' && Number.isFinite(o.totalUsd)
                    ? Number(o.totalUsd.toFixed(2))
                    : 0,
                prevTotalUsd:
                  typeof o.prevTotalUsd === 'number' && Number.isFinite(o.prevTotalUsd)
                    ? Number(o.prevTotalUsd.toFixed(2))
                    : 0,
                deltaUsd:
                  typeof o.deltaUsd === 'number' && Number.isFinite(o.deltaUsd)
                    ? Number(o.deltaUsd.toFixed(2))
                    : 0,
                deltaPct:
                  typeof o.deltaPct === 'number' && Number.isFinite(o.deltaPct)
                    ? Number(o.deltaPct.toFixed(1))
                    : 0,
                spotifyTotalUsd:
                  typeof o.spotifyTotalUsd === 'number' &&
                  Number.isFinite(o.spotifyTotalUsd)
                    ? Number(o.spotifyTotalUsd.toFixed(2))
                    : 0,
                youtubeTotalUsd:
                  typeof o.youtubeTotalUsd === 'number' &&
                  Number.isFinite(o.youtubeTotalUsd)
                    ? Number(o.youtubeTotalUsd.toFixed(2))
                    : 0,
                appleOtherTotalUsd:
                  typeof o.appleOtherTotalUsd === 'number' &&
                  Number.isFinite(o.appleOtherTotalUsd)
                    ? Number(o.appleOtherTotalUsd.toFixed(2))
                    : 0,
                releases,
                creditedToBalance: Boolean(o.creditedToBalance),
                createdAt:
                  typeof o.createdAt === 'number' && Number.isFinite(o.createdAt)
                    ? o.createdAt
                    : now,
              };
            })
            .filter((x): x is ShowbizDailyRevenueReport => Boolean(x))
            .slice(0, 30);
          return reports.length > 0 ? { dailyRevenueReports: reports } : {};
        })()
      : {}),
    ...(typeof rec.lastDailyRevenueDayKey === 'string' &&
    rec.lastDailyRevenueDayKey.trim()
      ? { lastDailyRevenueDayKey: rec.lastDailyRevenueDayKey.trim().slice(0, 32) }
      : {}),
    ...(Array.isArray(rec.xPosts)
      ? (() => {
          const validCats = new Set<string>([
            'trending',
            'music',
            'rumor',
            'fanwar',
            'media',
            'mc',
            'story_sync',
          ]);
          const posts: ShowbizXPost[] = rec.xPosts
            .map((item, idx): ShowbizXPost | null => {
              if (!item || typeof item !== 'object') return null;
              const o = item as Record<string, unknown>;
              const content =
                typeof o.content === 'string' ? o.content.trim().slice(0, 560) : '';
              if (!content) return null;
              const replies: ShowbizXReply[] = Array.isArray(o.replies)
                ? o.replies
                    .map((r, rIdx): ShowbizXReply | null => {
                      if (!r || typeof r !== 'object') return null;
                      const ro = r as Record<string, unknown>;
                      const text =
                        typeof ro.text === 'string' ? ro.text.trim().slice(0, 320) : '';
                      if (!text) return null;
                      return {
                        id:
                          typeof ro.id === 'string' && ro.id.trim()
                            ? ro.id.trim().slice(0, 72)
                            : `xr_${idx}_${rIdx}`,
                        authorName:
                          typeof ro.authorName === 'string' && ro.authorName.trim()
                            ? ro.authorName.trim().slice(0, 56)
                            : 'User',
                        authorHandle:
                          typeof ro.authorHandle === 'string' && ro.authorHandle.trim()
                            ? ro.authorHandle.trim().slice(0, 48)
                            : '@user',
                        ...(typeof ro.badge === 'string' && ro.badge.trim()
                          ? { badge: ro.badge.trim().slice(0, 32) }
                          : {}),
                        text,
                        likes:
                          typeof ro.likes === 'number' && Number.isFinite(ro.likes)
                            ? Math.max(0, Math.round(ro.likes))
                            : 0,
                        ...(ro.isMc ? { isMc: true } : {}),
                        createdAt:
                          typeof ro.createdAt === 'number' && Number.isFinite(ro.createdAt)
                            ? ro.createdAt
                            : now,
                        ...(typeof ro.storyDateLabel === 'string' &&
                        ro.storyDateLabel.trim()
                          ? { storyDateLabel: ro.storyDateLabel.trim().slice(0, 48) }
                          : {}),
                      };
                    })
                    .filter((x): x is ShowbizXReply => Boolean(x))
                    .slice(0, 24)
                : [];
              const category: ShowbizXPostCategory =
                typeof o.category === 'string' && validCats.has(o.category)
                  ? (o.category as ShowbizXPostCategory)
                  : 'trending';
              return {
                id:
                  typeof o.id === 'string' && o.id.trim()
                    ? o.id.trim().slice(0, 80)
                    : `xp_${idx}_${now}`,
                authorName:
                  typeof o.authorName === 'string' && o.authorName.trim()
                    ? o.authorName.trim().slice(0, 64)
                    : 'Chart News',
                authorHandle:
                  typeof o.authorHandle === 'string' && o.authorHandle.trim()
                    ? o.authorHandle.trim().slice(0, 48)
                    : '@chartnews',
                authorRole:
                  typeof o.authorRole === 'string' && o.authorRole.trim()
                    ? o.authorRole.trim().slice(0, 64)
                    : 'X User',
                ...(typeof o.verified === 'boolean' ? { verified: o.verified } : {}),
                category,
                content,
                ...(typeof o.quotedAuthor === 'string' && o.quotedAuthor.trim()
                  ? { quotedAuthor: o.quotedAuthor.trim().slice(0, 64) }
                  : {}),
                ...(typeof o.quotedHandle === 'string' && o.quotedHandle.trim()
                  ? { quotedHandle: o.quotedHandle.trim().slice(0, 48) }
                  : {}),
                ...(typeof o.quotedContent === 'string' && o.quotedContent.trim()
                  ? { quotedContent: o.quotedContent.trim().slice(0, 280) }
                  : {}),
                hashtags: Array.isArray(o.hashtags)
                  ? o.hashtags
                      .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
                      .map((x) => x.trim().slice(0, 40))
                      .slice(0, 8)
                  : [],
                likes:
                  typeof o.likes === 'number' && Number.isFinite(o.likes)
                    ? Math.max(0, Math.round(o.likes))
                    : 0,
                retweets:
                  typeof o.retweets === 'number' && Number.isFinite(o.retweets)
                    ? Math.max(0, Math.round(o.retweets))
                    : 0,
                quotes:
                  typeof o.quotes === 'number' && Number.isFinite(o.quotes)
                    ? Math.max(0, Math.round(o.quotes))
                    : 0,
                views:
                  typeof o.views === 'number' && Number.isFinite(o.views)
                    ? Math.max(0, Math.round(o.views))
                    : 0,
                ...(typeof o.likedByMc === 'boolean' ? { likedByMc: o.likedByMc } : {}),
                ...(typeof o.retweetedByMc === 'boolean'
                  ? { retweetedByMc: o.retweetedByMc }
                  : {}),
                replies,
                storyDateLabel:
                  typeof o.storyDateLabel === 'string' && o.storyDateLabel.trim()
                    ? o.storyDateLabel.trim().slice(0, 48)
                    : 'Hôm nay',
                storyDayKey:
                  typeof o.storyDayKey === 'string' && o.storyDayKey.trim()
                    ? o.storyDayKey.trim().slice(0, 32)
                    : 'day_init',
                createdAt:
                  typeof o.createdAt === 'number' && Number.isFinite(o.createdAt)
                    ? o.createdAt
                    : now,
                ...(typeof o.sourceTurnId === 'string' && o.sourceTurnId.trim()
                  ? { sourceTurnId: o.sourceTurnId.trim().slice(0, 80) }
                  : {}),
                ...(o.isMc ? { isMc: true } : {}),
              };
            })
            .filter((x): x is ShowbizXPost => Boolean(x))
            .slice(0, 50);
          return posts.length > 0 ? { xPosts: posts } : {};
        })()
      : {}),
    ...(typeof rec.xLastUpdatedDayKey === 'string' && rec.xLastUpdatedDayKey.trim()
      ? { xLastUpdatedDayKey: rec.xLastUpdatedDayKey.trim().slice(0, 32) }
      : {}),
    ...(typeof rec.xScanNonce === 'number' && Number.isFinite(rec.xScanNonce)
      ? { xScanNonce: Math.max(0, Math.round(rec.xScanNonce)) }
      : {}),
    ...(Array.isArray(rec.redditPosts)
      ? (() => {
          const posts: ShowbizRedditPost[] = rec.redditPosts
            .map((item, idx): ShowbizRedditPost | null => {
              if (!item || typeof item !== 'object') return null;
              const o = item as Record<string, unknown>;
              const title =
                typeof o.title === 'string' ? o.title.trim().slice(0, 220) : '';
              const body =
                typeof o.body === 'string' ? o.body.trim().slice(0, 1200) : '';
              if (!title || !body) return null;
              const comments: ShowbizRedditComment[] = Array.isArray(o.comments)
                ? o.comments
                    .map((c, cIdx): ShowbizRedditComment | null => {
                      if (!c || typeof c !== 'object') return null;
                      const co = c as Record<string, unknown>;
                      const text =
                        typeof co.text === 'string' ? co.text.trim().slice(0, 520) : '';
                      if (!text) return null;
                      return {
                        id:
                          typeof co.id === 'string' && co.id.trim()
                            ? co.id.trim().slice(0, 72)
                            : `rd_c_${idx}_${cIdx}`,
                        authorHandle:
                          typeof co.authorHandle === 'string' && co.authorHandle.trim()
                            ? co.authorHandle.trim().slice(0, 48)
                            : 'u/music_fan',
                        ...(typeof co.flair === 'string' && co.flair.trim()
                          ? { flair: co.flair.trim().slice(0, 40) }
                          : {}),
                        text,
                        upvotes:
                          typeof co.upvotes === 'number' && Number.isFinite(co.upvotes)
                            ? Math.round(co.upvotes)
                            : 1,
                        ...(co.isMc ? { isMc: true } : {}),
                        createdAt:
                          typeof co.createdAt === 'number' && Number.isFinite(co.createdAt)
                            ? co.createdAt
                            : now,
                        ...(typeof co.storyDateLabel === 'string' &&
                        co.storyDateLabel.trim()
                          ? { storyDateLabel: co.storyDateLabel.trim().slice(0, 48) }
                          : {}),
                      };
                    })
                    .filter((x): x is ShowbizRedditComment => Boolean(x))
                    .slice(0, 28)
                : [];
              const userVote: 1 | -1 | 0 =
                o.userVote === 1 || o.userVote === -1 ? o.userVote : 0;
              return {
                id:
                  typeof o.id === 'string' && o.id.trim()
                    ? o.id.trim().slice(0, 80)
                    : `rd_p_${idx}_${now}`,
                subreddit:
                  typeof o.subreddit === 'string' && o.subreddit.trim()
                    ? o.subreddit.trim().slice(0, 48)
                    : 'r/popheads',
                flair:
                  typeof o.flair === 'string' && o.flair.trim()
                    ? o.flair.trim().slice(0, 40)
                    : 'Discussion',
                title,
                authorHandle:
                  typeof o.authorHandle === 'string' && o.authorHandle.trim()
                    ? o.authorHandle.trim().slice(0, 48)
                    : 'u/music_insider',
                body,
                upvotes:
                  typeof o.upvotes === 'number' && Number.isFinite(o.upvotes)
                    ? Math.round(o.upvotes)
                    : 10,
                upvoteRatio:
                  typeof o.upvoteRatio === 'number' && Number.isFinite(o.upvoteRatio)
                    ? Math.max(10, Math.min(100, Math.round(o.upvoteRatio)))
                    : 92,
                ...(userVote !== 0 ? { userVote } : {}),
                comments,
                storyDateLabel:
                  typeof o.storyDateLabel === 'string' && o.storyDateLabel.trim()
                    ? o.storyDateLabel.trim().slice(0, 48)
                    : 'Hôm nay',
                storyDayKey:
                  typeof o.storyDayKey === 'string' && o.storyDayKey.trim()
                    ? o.storyDayKey.trim().slice(0, 32)
                    : 'day_init',
                createdAt:
                  typeof o.createdAt === 'number' && Number.isFinite(o.createdAt)
                    ? o.createdAt
                    : now,
                ...(typeof o.sourceTurnId === 'string' && o.sourceTurnId.trim()
                  ? { sourceTurnId: o.sourceTurnId.trim().slice(0, 80) }
                  : {}),
                ...(o.isMc ? { isMc: true } : {}),
              };
            })
            .filter((x): x is ShowbizRedditPost => Boolean(x))
            .slice(0, 45);
          return posts.length > 0 ? { redditPosts: posts } : {};
        })()
      : {}),
    ...(typeof rec.redditLastUpdatedDayKey === 'string' &&
    rec.redditLastUpdatedDayKey.trim()
      ? { redditLastUpdatedDayKey: rec.redditLastUpdatedDayKey.trim().slice(0, 32) }
      : {}),
    ...(typeof rec.redditScanNonce === 'number' && Number.isFinite(rec.redditScanNonce)
      ? { redditScanNonce: Math.max(0, Math.round(rec.redditScanNonce)) }
      : {}),
    ...(Array.isArray(rec.dailyUpdateLogs)
      ? (() => {
          const logs: ShowbizDailySystemUpdateLog[] = rec.dailyUpdateLogs
            .map((item): ShowbizDailySystemUpdateLog | null => {
              if (!item || typeof item !== 'object') return null;
              const o = item as Record<string, unknown>;
              const dayKey =
                typeof o.dayKey === 'string' ? o.dayKey.trim().slice(0, 32) : '';
              if (!dayKey) return null;
              const modules: ShowbizDailyUpdateModuleStatus[] = Array.isArray(o.modules)
                ? o.modules
                    .map((m): ShowbizDailyUpdateModuleStatus | null => {
                      if (!m || typeof m !== 'object') return null;
                      const mo = m as Record<string, unknown>;
                      const id =
                        typeof mo.id === 'string' ? mo.id.trim().slice(0, 48) : '';
                      const label =
                        typeof mo.label === 'string'
                          ? mo.label.trim().slice(0, 72)
                          : '';
                      if (!id || !label) return null;
                      return {
                        id,
                        label,
                        updated: Boolean(mo.updated),
                        detail:
                          typeof mo.detail === 'string'
                            ? mo.detail.trim().slice(0, 220)
                            : '',
                        ...(typeof mo.updatedAt === 'number' &&
                        Number.isFinite(mo.updatedAt)
                          ? { updatedAt: mo.updatedAt }
                          : {}),
                      };
                    })
                    .filter((x): x is ShowbizDailyUpdateModuleStatus => Boolean(x))
                    .slice(0, 16)
                : [];
              return {
                dayKey,
                dateLabel:
                  typeof o.dateLabel === 'string' && o.dateLabel.trim()
                    ? o.dateLabel.trim().slice(0, 48)
                    : dayKey,
                checkedAt:
                  typeof o.checkedAt === 'number' && Number.isFinite(o.checkedAt)
                    ? o.checkedAt
                    : now,
                completedCount:
                  typeof o.completedCount === 'number' &&
                  Number.isFinite(o.completedCount)
                    ? Math.max(0, Math.round(o.completedCount))
                    : modules.filter((m) => m.updated).length,
                totalCount:
                  typeof o.totalCount === 'number' && Number.isFinite(o.totalCount)
                    ? Math.max(1, Math.round(o.totalCount))
                    : Math.max(1, modules.length),
                modules,
              };
            })
            .filter((x): x is ShowbizDailySystemUpdateLog => Boolean(x))
            .slice(0, 30);
          return logs.length > 0 ? { dailyUpdateLogs: logs } : {};
        })()
      : {}),
  };

  return {
    ...basePhone,
    ...extPhone,
  };
}

/**
 * Kiểm tra ShowbizPhoneState có chứa dữ liệu thực sự (hợp đồng, nhạc, .wav, bảng tin, DM, tài sản...) hay chỉ là vỏ mặc định rỗng.
 */
export function hasSubstantialShowbizPhoneData(
  phone: ShowbizPhoneState | undefined | null,
): boolean {
  if (!phone) return false;
  if ((phone.musicReleases?.length || 0) > 0) return true;
  if ((phone.distributionHistory?.length || 0) > 0) return true;
  if ((phone.economy?.contracts?.length || 0) > 0) return true;
  if ((phone.economy?.studioWavFiles?.length || 0) > 0) return true;
  if ((phone.economy?.transactions?.length || 0) > 0) return true;
  if ((phone.economy?.equipmentCatalog?.length || 0) > 0) return true;
  if ((phone.posts?.length || 0) > 0) return true;
  if ((phone.newsArticles?.length || 0) > 0) return true;
  if ((phone.beefs?.length || 0) > 0) return true;
  if ((phone.threadsPosts?.length || 0) > 0) return true;
  if ((phone.youtubeReactionVideos?.length || 0) > 0) return true;
  if ((phone.dailyRevenueReports?.length || 0) > 0) return true;
  if ((phone.xPosts?.length || 0) > 0) return true;
  if ((phone.redditPosts?.length || 0) > 0) return true;
  if ((phone.dailyUpdateLogs?.length || 0) > 0) return true;
  if ((phone.youtubeMcCommentHistory?.length || 0) > 0) return true;
  if (Object.keys(phone.youtubeMcCommentsByVideoKey || {}).length > 0) return true;
  if (Object.values(phone.dmThreads || {}).some((list) => list.length > 0)) return true;
  if ((phone.contacts?.length || 0) > 0) return true;
  return false;
}

/**
 * Gộp an toàn ShowbizPhoneState khi khôi phục giữa IndexedDB và localStorage:
 * ưu tiên bản giàu dữ liệu hơn và KHÔNG BAO GIỜ ghi đè mất hợp đồng đã ký, file .wav, nhạc đã phát hành, BXH hay DM.
 */
export function mergeShowbizPhoneSafely(
  primary: ShowbizPhoneState | undefined | null,
  fallback: ShowbizPhoneState | undefined | null,
): ShowbizPhoneState {
  const hasPrimary = hasSubstantialShowbizPhoneData(primary);
  const hasFallback = hasSubstantialShowbizPhoneData(fallback);
  if (!hasPrimary && hasFallback && fallback) return fallback;
  if (hasPrimary && !hasFallback && primary) return primary;
  if (!primary && !fallback) return createDefaultShowbizPhoneState();
  const a = primary || createDefaultShowbizPhoneState();
  const b = fallback || createDefaultShowbizPhoneState();

  // Nếu một bên có stateRevision cao hơn rõ rệt và cũng đầy đủ dữ liệu cốt lõi thì chọn nó làm gốc
  const aRev = a.stateRevision || 0;
  const bRev = b.stateRevision || 0;
  const countSocialDepth = (p: ShowbizPhoneState): number => {
    const trendingDepth = (p.trendingVideos || []).reduce(
      (s, v) =>
        s +
        (v.comments?.length || 0) +
        (v.comments || []).reduce(
          (rs, c) =>
            rs +
            (c.isMc ? 3 : 0) +
            (c.replies?.length || 0) * 2 +
            (c.replies || []).filter((r) => r.isArtistOwner).length * 4,
          0,
        ),
      0,
    );
    const reactionDepth = (p.youtubeReactionVideos || []).reduce(
      (s, v) =>
        s +
        (v.comments?.length || 0) +
        (v.comments || []).reduce(
          (rs, c) =>
            rs +
            (c.isMc ? 3 : 0) +
            (c.replies?.length || 0) * 2 +
            (c.replies || []).filter((r) => r.isArtistOwner).length * 4,
          0,
        ),
      0,
    );
    const xDepth = (p.xPosts || []).reduce(
      (s, x) =>
        s +
        (x.isMc ? 3 : 0) +
        (x.replies?.length || 0) +
        (x.replies || []).filter((r) => r.isMc).length * 3,
      0,
    );
    const rdDepth = (p.redditPosts || []).reduce(
      (s, r) =>
        s +
        (r.isMc ? 3 : 0) +
        (r.comments?.length || 0) +
        (r.comments || []).filter((c) => c.isMc).length * 3,
      0,
    );
    const thDepth = (p.threadsPosts || []).reduce(
      (s, t) =>
        s +
        (t.replies?.length || 0) +
        (t.replies || []).filter((r) => r.tone === 'mc').length * 3,
      0,
    );
    return (
      trendingDepth +
      reactionDepth +
      xDepth +
      rdDepth +
      thDepth +
      (p.dailyRevenueReports?.length || 0) * 4 +
      (p.dailyUpdateLogs?.length || 0) * 2
    );
  };

  const aScore =
    (a.economy?.contracts?.filter((c) => c.status === 'active' || c.status === 'completed').length || 0) * 10 +
    (a.musicReleases?.length || 0) * 8 +
    (a.economy?.studioWavFiles?.length || 0) * 8 +
    (a.posts?.length || 0) +
    (a.threadsPosts?.length || 0) +
    (a.youtubeReactionVideos?.length || 0) +
    (a.xPosts?.length || 0) +
    (a.redditPosts?.length || 0) +
    countSocialDepth(a) +
    (a.celebrityRelationships || []).reduce(
      (s, r) =>
        s +
        (r.comments?.length || 0) +
        (r.comments || []).reduce(
          (rs, c) => rs + (c.isMc ? 4 : 0) + (c.replies?.length || 0) * 2,
          0,
        ),
      0,
    ) +
    Object.values(a.dmThreads || {}).reduce((s, arr) => s + arr.length, 0);
  const bScore =
    (b.economy?.contracts?.filter((c) => c.status === 'active' || c.status === 'completed').length || 0) * 10 +
    (b.musicReleases?.length || 0) * 8 +
    (b.economy?.studioWavFiles?.length || 0) * 8 +
    (b.posts?.length || 0) +
    (b.threadsPosts?.length || 0) +
    (b.youtubeReactionVideos?.length || 0) +
    (b.xPosts?.length || 0) +
    (b.redditPosts?.length || 0) +
    countSocialDepth(b) +
    (b.celebrityRelationships || []).reduce(
      (s, r) =>
        s +
        (r.comments?.length || 0) +
        (r.comments || []).reduce(
          (rs, c) => rs + (c.isMc ? 4 : 0) + (c.replies?.length || 0) * 2,
          0,
        ),
      0,
    ) +
    Object.values(b.dmThreads || {}).reduce((s, arr) => s + arr.length, 0);

  const base = bRev > aRev && bScore >= aScore ? b : aScore >= bScore ? a : b;
  const other = base === a ? b : a;

  const mergeMusicCommentsDeep = (
    primaryList?: ShowbizMusicComment[],
    secondaryList?: ShowbizMusicComment[],
    limit = 45,
  ): ShowbizMusicComment[] => {
    const pArr = primaryList || [];
    const sArr = secondaryList || [];
    if (pArr.length === 0) return sArr.slice(0, limit);
    if (sArr.length === 0) return pArr.slice(0, limit);
    const byId = new Map<string, ShowbizMusicComment>();
    const makeKey = (cm: ShowbizMusicComment) =>
      cm.id || `${String(cm.authorHandle || '').toLowerCase()}::${String(cm.text || '').trim().toLowerCase().slice(0, 64)}`;
    for (const cm of sArr) {
      byId.set(makeKey(cm), cm);
    }
    for (const cm of pArr) {
      const k = makeKey(cm);
      const prev = byId.get(k);
      if (!prev) {
        byId.set(k, cm);
        continue;
      }
      const repSeen = new Set<string>();
      const mergedReps = [...(cm.replies || []), ...(prev.replies || [])].filter((r) => {
        const rk = r.id || `${String(r.authorHandle || '').toLowerCase()}::${String(r.text || '').trim().toLowerCase().slice(0, 64)}`;
        if (repSeen.has(rk)) return false;
        repSeen.add(rk);
        return true;
      });
      byId.set(k, {
        ...prev,
        ...cm,
        likes: Math.max(prev.likes || 0, cm.likes || 0),
        ...(cm.artistHeartedBy || prev.artistHeartedBy
          ? { artistHeartedBy: cm.artistHeartedBy || prev.artistHeartedBy }
          : {}),
        ...(mergedReps.length > 0 ? { replies: mergedReps.slice(0, 24) } : {}),
      });
    }
    const all = Array.from(byId.values());
    const mcFirst = all.filter((c) => c.isMc);
    const others = all.filter((c) => !c.isMc);
    return [...mcFirst, ...others].slice(0, limit);
  };

  const mergedReleases = (() => {
    const baseList = base.musicReleases || [];
    const otherList = other.musicReleases || [];
    if (baseList.length === 0 && otherList.length === 0) return baseList;
    const byId = new Map<string, ShowbizMusicRelease>();
    for (const r of otherList) byId.set(r.id, r);
    for (const r of baseList) {
      const prev = byId.get(r.id);
      if (!prev) {
        byId.set(r.id, r);
      } else {
        byId.set(r.id, {
          ...prev,
          ...r,
          comments: mergeMusicCommentsDeep(r.comments, prev.comments, 80),
        });
      }
    }
    return Array.from(byId.values());
  })();

  const mergedTrendingVideos = (() => {
    const baseList = base.trendingVideos || [];
    const otherList = other.trendingVideos || [];
    if (baseList.length === 0 && otherList.length === 0) return undefined;
    const byId = new Map<string, ShowbizTrendingItem>();
    for (const v of otherList) byId.set(v.id, v);
    for (const v of baseList) {
      const prev = byId.get(v.id);
      if (!prev) {
        byId.set(v.id, v);
      } else {
        const mergedComments = mergeMusicCommentsDeep(v.comments, prev.comments, 45);
        byId.set(v.id, {
          ...prev,
          ...v,
          ...(mergedComments.length > 0 ? { comments: mergedComments } : {}),
          commentsCount: Math.max(v.commentsCount || 0, prev.commentsCount || 0, mergedComments.length),
        });
      }
    }
    return Array.from(byId.values()).slice(0, 30);
  })();

  const mergedDistro =
    (base.distributionHistory?.length || 0) >= (other.distributionHistory?.length || 0)
      ? base.distributionHistory
      : other.distributionHistory;
  const mergedContracts =
    (base.economy?.contracts?.length || 0) >= (other.economy?.contracts?.length || 0)
      ? base.economy?.contracts
      : other.economy?.contracts;
  const mergedWavs =
    (base.economy?.studioWavFiles?.length || 0) >= (other.economy?.studioWavFiles?.length || 0)
      ? base.economy?.studioWavFiles
      : other.economy?.studioWavFiles;
  const mergedBeefs =
    (base.beefs?.length || 0) >= (other.beefs?.length || 0)
      ? base.beefs
      : other.beefs;

  const mergedThreads = (() => {
    const baseList = base.threadsPosts || [];
    const otherList = other.threadsPosts || [];
    if (baseList.length === 0 && otherList.length === 0) return undefined;
    const byId = new Map<string, ShowbizThreadsPost>();
    for (const p of otherList) byId.set(p.id, p);
    for (const p of baseList) {
      const prev = byId.get(p.id);
      if (!prev) {
        byId.set(p.id, p);
        continue;
      }
      const seen = new Set<string>();
      const mcReps = [...(p.replies || []), ...(prev.replies || [])].filter((r) => r.tone === 'mc');
      const fanReps = (p.replies || []).filter((r) => r.tone !== 'mc');
      const prevFanReps = (prev.replies || []).filter((r) => r.tone !== 'mc');
      const chosenFans = fanReps.length > 0 ? fanReps : prevFanReps;
      const mergedReps = [...mcReps, ...chosenFans].filter((r) => {
        const dk = r.id || `${String(r.authorTag || '').toLowerCase()}::${String(r.text || '').trim().toLowerCase().slice(0, 64)}`;
        if (seen.has(dk)) return false;
        seen.add(dk);
        return true;
      });
      byId.set(p.id, {
        ...prev,
        ...p,
        replies: mergedReps.slice(0, 26),
      });
    }
    return Array.from(byId.values())
      .sort((x, y) => (y.createdAt || 0) - (x.createdAt || 0))
      .slice(0, 60);
  })();

  const mergedReactions = (() => {
    const baseList = base.youtubeReactionVideos || [];
    const otherList = other.youtubeReactionVideos || [];
    if (baseList.length === 0 && otherList.length === 0) return undefined;
    const byId = new Map<string, ShowbizYoutubeReactionVideo>();
    for (const v of otherList) byId.set(v.id, v);
    for (const v of baseList) {
      const prev = byId.get(v.id);
      if (!prev) {
        byId.set(v.id, v);
        continue;
      }
      byId.set(v.id, {
        ...prev,
        ...v,
        comments: mergeMusicCommentsDeep(v.comments, prev.comments, 28),
      });
    }
    return Array.from(byId.values())
      .sort((x, y) => (y.createdAt || 0) - (x.createdAt || 0))
      .slice(0, 32);
  })();

  const mergedDailyRevenues = (() => {
    const baseList = base.dailyRevenueReports || [];
    const otherList = other.dailyRevenueReports || [];
    if (baseList.length === 0 && otherList.length === 0) return undefined;
    const byDay = new Map<string, ShowbizDailyRevenueReport>();
    for (const r of otherList) byDay.set(r.dayKey || r.id, r);
    for (const r of baseList) {
      const k = r.dayKey || r.id;
      const prev = byDay.get(k);
      if (!prev || r.creditedToBalance || (r.createdAt || 0) >= (prev.createdAt || 0)) {
        byDay.set(k, {
          ...(prev || r),
          ...r,
          creditedToBalance: Boolean(r.creditedToBalance || prev?.creditedToBalance),
        });
      }
    }
    return Array.from(byDay.values())
      .sort((x, y) => (y.createdAt || 0) - (x.createdAt || 0))
      .slice(0, 30);
  })();

  const mergedXPosts = (() => {
    const baseList = base.xPosts || [];
    const otherList = other.xPosts || [];
    if (baseList.length === 0 && otherList.length === 0) return undefined;
    const byId = new Map<string, ShowbizXPost>();
    for (const p of otherList) byId.set(p.id, p);
    for (const p of baseList) {
      const prev = byId.get(p.id);
      if (!prev) {
        byId.set(p.id, p);
        continue;
      }
      const seen = new Set<string>();
      const mcReps = [...(p.replies || []), ...(prev.replies || [])].filter((r) => r.isMc);
      const baseAud = (p.replies || []).filter((r) => !r.isMc);
      const otherAud = (prev.replies || []).filter((r) => !r.isMc);
      const chosenAud = baseAud.length > 0 ? baseAud : otherAud;
      const mergedReps = [...mcReps, ...chosenAud].filter((r) => {
        const dk = r.id || `${String(r.authorHandle || '').toLowerCase()}::${String(r.text || '').trim().toLowerCase().slice(0, 64)}`;
        if (seen.has(dk)) return false;
        seen.add(dk);
        return true;
      });
      byId.set(p.id, {
        ...prev,
        ...p,
        replies: mergedReps.slice(0, 28),
      });
    }
    return Array.from(byId.values())
      .sort((x, y) => (y.createdAt || 0) - (x.createdAt || 0))
      .slice(0, 50);
  })();

  const mergedRedditPosts = (() => {
    const baseList = base.redditPosts || [];
    const otherList = other.redditPosts || [];
    if (baseList.length === 0 && otherList.length === 0) return undefined;
    const byId = new Map<string, ShowbizRedditPost>();
    for (const p of otherList) byId.set(p.id, p);
    for (const p of baseList) {
      const prev = byId.get(p.id);
      if (!prev) {
        byId.set(p.id, p);
        continue;
      }
      const seen = new Set<string>();
      const mcCm = [...(p.comments || []), ...(prev.comments || [])].filter((c) => c.isMc);
      const baseAud = (p.comments || []).filter((c) => !c.isMc);
      const otherAud = (prev.comments || []).filter((c) => !c.isMc);
      const chosenAud = baseAud.length > 0 ? baseAud : otherAud;
      const mergedCm = [...mcCm, ...chosenAud].filter((c) => {
        const dk = c.id || `${String(c.authorHandle || '').toLowerCase()}::${String(c.text || '').trim().toLowerCase().slice(0, 64)}`;
        if (seen.has(dk)) return false;
        seen.add(dk);
        return true;
      });
      byId.set(p.id, {
        ...prev,
        ...p,
        comments: mergedCm.slice(0, 32),
      });
    }
    return Array.from(byId.values())
      .sort((x, y) => (y.createdAt || 0) - (x.createdAt || 0))
      .slice(0, 45);
  })();

  const mergedDailyUpdateLogs = (() => {
    const baseList = base.dailyUpdateLogs || [];
    const otherList = other.dailyUpdateLogs || [];
    if (baseList.length === 0 && otherList.length === 0) return undefined;
    const byDay = new Map<string, ShowbizDailySystemUpdateLog>();
    for (const log of otherList) byDay.set(log.dayKey, log);
    for (const log of baseList) {
      const prev = byDay.get(log.dayKey);
      if (!prev || (log.checkedAt || 0) >= (prev.checkedAt || 0)) {
        byDay.set(log.dayKey, log);
      }
    }
    return Array.from(byDay.values())
      .sort((x, y) => (y.checkedAt || 0) - (x.checkedAt || 0))
      .slice(0, 30);
  })();
  const mergedCelebrityRelationships = (() => {
    const baseList = base.celebrityRelationships || [];
    const otherList = other.celebrityRelationships || [];
    if (baseList.length === 0 && otherList.length === 0) return undefined;
    const byKey = new Map<string, ShowbizCelebrityRelationshipRecord>();
    const makeKey = (r: ShowbizCelebrityRelationshipRecord) =>
      normalizeStrictDedupKey(r.artistName) || r.id;
    for (const r of otherList) {
      byKey.set(makeKey(r), r);
    }
    for (const r of baseList) {
      const k = makeKey(r);
      const prev = byKey.get(k);
      if (!prev) {
        byKey.set(k, r);
        continue;
      }
      const mergedComments = mergeMusicCommentsDeep(r.comments, prev.comments, 40);
      const keepPrevLocked =
        prev.manualLocked === true &&
        r.manualLocked !== true &&
        (r.sourceOrigin !== 'manual' || (prev.updatedAt || 0) >= (r.updatedAt || 0));
      const winner = keepPrevLocked ? prev : r;
      const fallback = keepPrevLocked ? r : prev;
      byKey.set(k, {
        ...fallback,
        ...winner,
        ...(winner.partnerName
          ? { partnerName: winner.partnerName }
          : { partnerName: undefined, partnerRole: undefined }),
        ...(mergedComments.length > 0 ? { comments: mergedComments } : {}),
      });
    }
    return Array.from(byKey.values()).slice(0, 80);
  })();
  const mergedPhoneNotifications =
    (base.phoneNotifications?.length || 0) >= (other.phoneNotifications?.length || 0)
      ? base.phoneNotifications
      : other.phoneNotifications;
  const mergedYtMcArchive: Record<string, ShowbizMusicComment[]> | undefined =
    base.youtubeMcCommentsByVideoKey || other.youtubeMcCommentsByVideoKey
      ? {
          ...(other.youtubeMcCommentsByVideoKey || {}),
          ...(base.youtubeMcCommentsByVideoKey || {}),
        }
      : undefined;
  const mergedYtMcHistory = (() => {
    const combined = [
      ...(base.youtubeMcCommentHistory || []),
      ...(other.youtubeMcCommentHistory || []),
    ];
    if (combined.length === 0) return undefined;
    const seen = new Set<string>();
    const dedup = combined
      .filter((item) => {
        const k = item.commentId || item.id;
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      })
      .sort((x, y) => (y.createdAt || 0) - (x.createdAt || 0))
      .slice(0, 36);
    return dedup.length > 0 ? dedup : undefined;
  })();

  return {
    ...other,
    ...base,
    musicReleases: mergedReleases,
    distributionHistory: mergedDistro,
    ...(mergedTrendingVideos ? { trendingVideos: mergedTrendingVideos } : {}),
    ...(mergedBeefs ? { beefs: mergedBeefs } : {}),
    ...(mergedThreads ? { threadsPosts: mergedThreads } : {}),
    ...(mergedReactions ? { youtubeReactionVideos: mergedReactions } : {}),
    ...(mergedDailyRevenues ? { dailyRevenueReports: mergedDailyRevenues } : {}),
    ...(mergedXPosts ? { xPosts: mergedXPosts } : {}),
    ...(mergedRedditPosts ? { redditPosts: mergedRedditPosts } : {}),
    ...(mergedDailyUpdateLogs ? { dailyUpdateLogs: mergedDailyUpdateLogs } : {}),
    ...(mergedCelebrityRelationships
      ? { celebrityRelationships: mergedCelebrityRelationships }
      : {}),
    ...(mergedPhoneNotifications
      ? { phoneNotifications: mergedPhoneNotifications }
      : {}),
    ...(mergedYtMcArchive
      ? { youtubeMcCommentsByVideoKey: mergedYtMcArchive }
      : {}),
    ...(mergedYtMcHistory
      ? { youtubeMcCommentHistory: mergedYtMcHistory }
      : {}),
    economy: base.economy || other.economy
      ? {
          ...(other.economy || base.economy!),
          ...(base.economy || {}),
          ...(mergedContracts ? { contracts: mergedContracts } : {}),
          ...(mergedWavs ? { studioWavFiles: mergedWavs } : {}),
        }
      : undefined,
  };
}

export function getActiveCompanionFromState(state: ArkState): CompanionProfile {
  if (!state || !Array.isArray(state.companions) || !state.companions.length) {
    return createDefaultCompanion();
  }
  return (
    state.companions.find((c) => c.id === state.activeCompanionId) ||
    state.companions[0]
  );
}

/**
 * Trả về hồ sơ Đồng hành ĐANG GẮN TRỰC TIẾP với save/lượt truyện hiện tại.
 * Nếu đang chơi một Save Slot độc lập / thế giới độc lập (`activeStoryCompanionId` là null hoặc không khớp),
 * trả về `undefined` để tuyệt đối không kéo nhầm NPC/hồ sơ từ save hoặc Đồng hành khác sang!
 */
export function getStoryBoundCompanionFromState(
  state: ArkState | undefined | null,
): CompanionProfile | undefined {
  if (!state || !Array.isArray(state.companions) || !state.companions.length) {
    return undefined;
  }
  const boundId =
    typeof state.activeStoryCompanionId === 'string'
      ? state.activeStoryCompanionId.trim()
      : '';
  if (!boundId) {
    // Nếu đang ở một save slot đã lưu kèm companionSnapshot, ưu tiên snapshot cô lập của chính slot đó
    if (state.activeSlotId && Array.isArray(state.slots)) {
      const slot = state.slots.find((s) => s.id === state.activeSlotId);
      if (slot?.companionSnapshot) {
        return slot.companionSnapshot;
      }
    }
    return undefined;
  }
  const found = state.companions.find((c) => c.id === boundId);
  if (found) return found;
  if (state.activeSlotId && Array.isArray(state.slots)) {
    const slot = state.slots.find((s) => s.id === state.activeSlotId);
    if (slot?.companionSnapshot) {
      return slot.companionSnapshot;
    }
  }
  return undefined;
}

export function triggerDownloadJson(
  filename: string,
  obj: unknown,
  options?: { compact?: boolean },
): number {
  const jsonText = options?.compact
    ? JSON.stringify(obj)
    : JSON.stringify(obj, null, 2);
  const blob = new Blob([jsonText], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return blob.size;
}

export interface ImageSaveFallbackPayload {
  /** URL safe to render in <img> (object URL, data URL, or remote URL) */
  previewUrl: string;
  /** Original source string (remote URL or data URL) */
  originalSrc: string;
  /** Safe filename with extension matching actual MIME type */
  filename: string;
  /** Ready-to-share File if Blob could be obtained (enables synchronous Web Share on tap) */
  file: File | null;
  /** Whether previewUrl is an object URL created by downloadImageSource and should be revoked on close */
  ownsObjectUrl: boolean;
  /** Context reason for showing the fallback modal */
  reason: 'mobile-save' | 'share-gesture' | 'cors-blocked' | 'iframe-fallback';
  /** Helpful localized instruction text */
  hint: string;
}

export interface DownloadImageOptions {
  onFallbackPreview?: (payload: ImageSaveFallbackPayload) => void;
}

export type DownloadImageOutcome =
  | 'shared'
  | 'downloaded'
  | 'fallback-modal'
  | 'cancelled'
  | 'error';

const MIME_TO_EXT: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
  'image/svg+xml': 'svg',
};

export function detectImageSaveEnv(): {
  isIOS: boolean;
  isAndroid: boolean;
  isMobile: boolean;
  isWebView: boolean;
  isInIframe: boolean;
} {
  if (typeof navigator === 'undefined' || typeof window === 'undefined') {
    return {
      isIOS: false,
      isAndroid: false,
      isMobile: false,
      isWebView: false,
      isInIframe: false,
    };
  }
  const ua = navigator.userAgent || '';
  const isIOS =
    /iPad|iPhone|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1);
  const isAndroid = /Android/i.test(ua);
  const hasCoarsePointer =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;
  const isMobile =
    isIOS ||
    isAndroid ||
    /Mobile|webOS|BlackBerry|IEMobile|Opera Mini/i.test(ua) ||
    (hasCoarsePointer && window.innerWidth <= 1024);
  const isWebView =
    /\bwv\b|WebView|FBAN|FBAV|Instagram|Line\/|Zalo|MicroMessenger/i.test(ua) ||
    (isIOS && !/Safari/i.test(ua));
  let isInIframe = false;
  try {
    isInIframe = window.self !== window.top;
  } catch {
    isInIframe = true;
  }
  return { isIOS, isAndroid, isMobile, isWebView, isInIframe };
}

export function ensureImageFilename(
  rawFilename: string,
  mimeType?: string,
): string {
  const cleaned = String(rawFilename || `ark_image_${Date.now()}.png`)
    .trim()
    .replace(/[^a-zA-Z0-9._-]+/g, '_')
    .replace(/^_+|_+$/g, '');
  const base = cleaned || `ark_image_${Date.now()}.png`;
  const normalizedMime = (mimeType || '').split(';')[0].trim().toLowerCase();
  const targetExt = MIME_TO_EXT[normalizedMime];
  if (!targetExt) {
    return /\.[a-z0-9]{2,5}$/i.test(base) ? base : `${base}.png`;
  }
  if (/\.[a-z0-9]{2,5}$/i.test(base)) {
    return base.replace(/\.[a-z0-9]{2,5}$/i, `.${targetExt}`);
  }
  return `${base}.${targetExt}`;
}

export function dataUrlToBlobSync(dataUrl: string): Blob | null {
  try {
    const commaIdx = dataUrl.indexOf(',');
    if (commaIdx < 0) return null;
    const header = dataUrl.slice(0, commaIdx);
    const body = dataUrl.slice(commaIdx + 1);
    const mimeMatch = /^data:([^;,]+)/i.exec(header);
    const mime = mimeMatch?.[1]?.trim() || 'image/png';
    if (/;base64/i.test(header)) {
      const binary = atob(body.replace(/\s+/g, ''));
      const len = binary.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i += 1) {
        bytes[i] = binary.charCodeAt(i);
      }
      return new Blob([bytes], { type: mime });
    }
    const decoded = decodeURIComponent(body);
    return new Blob([decoded], { type: mime });
  } catch {
    return null;
  }
}

async function fetchRemoteImageAsBlob(imgSrc: string): Promise<Blob | null> {
  try {
    const res = await fetch(imgSrc, { mode: 'cors', credentials: 'omit' });
    if (res.ok) {
      const blob = await res.blob();
      if (blob && blob.size > 0 && (!blob.type || blob.type.startsWith('image/') || blob.type === 'application/octet-stream')) {
        return blob;
      }
    }
  } catch {
    // Fall through to Server Proxy / Canvas attempt
  }

  // Fallback through /api/proxy so remote image hosts without CORS headers still download cleanly on PC & mobile
  if (/^https?:\/\//i.test(imgSrc)) {
    try {
      const proxyRes = await fetch('/api/proxy', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'ArkLiteProxy',
        },
        body: JSON.stringify({
          targetUrl: imgSrc,
          method: 'GET',
          headers: {
            Accept: 'image/*,*/*;q=0.8',
          },
        }),
      });
      if (proxyRes.ok) {
        const blob = await proxyRes.blob();
        if (blob && blob.size > 0 && blob.type.startsWith('image/')) {
          return blob;
        }
      }
    } catch {
      // Fall through to canvas attempt
    }
  }

  // Secondary CORS-enabled Image -> Canvas attempt (handles some CDN configurations)
  if (typeof Image === 'undefined' || typeof document === 'undefined') {
    return null;
  }
  return new Promise<Blob | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = window.setTimeout(() => resolve(null), 7000);
    img.onload = () => {
      window.clearTimeout(timer);
      try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        if (!w || !h) {
          resolve(null);
          return;
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0);
        canvas.toBlob((blob) => resolve(blob), 'image/png');
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      resolve(null);
    };
    img.src = imgSrc;
  });
}

export function canShareImageFile(file: File | null): boolean {
  if (!file || typeof navigator === 'undefined') return false;
  if (typeof navigator.share !== 'function') return false;
  if (typeof navigator.canShare === 'function') {
    try {
      return navigator.canShare({ files: [file] });
    } catch {
      return false;
    }
  }
  return true;
}

export async function shareImageFile(
  file: File,
  title: string,
): Promise<'shared' | 'cancelled' | 'unsupported'> {
  if (!canShareImageFile(file)) return 'unsupported';
  try {
    await navigator.share({
      files: [file],
      title,
    });
    return 'shared';
  } catch (err) {
    const name = err instanceof Error ? err.name : '';
    if (name === 'AbortError') return 'cancelled';
    return 'unsupported';
  }
}

export function triggerAnchorDownload(
  href: string,
  filename: string,
  openInNewTab = false,
): void {
  const a = document.createElement('a');
  a.href = href;
  if (!openInNewTab) {
    a.download = filename;
  } else {
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  }
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export async function downloadImageSource(
  imgSrc: string,
  filename: string,
  onNotify: (msg: string, type?: 'info' | 'err') => void,
  options?: DownloadImageOptions,
): Promise<DownloadImageOutcome> {
  if (!imgSrc) {
    onNotify('Không có ảnh để tải về máy.', 'err');
    return 'error';
  }

  const env = detectImageSaveEnv();
  const isVaultRef = isMediaRef(imgSrc);
  const isDataUrl = imgSrc.startsWith('data:');
  const isBlobUrl = imgSrc.startsWith('blob:');
  const isHttpUrl = /^https?:\/\//i.test(imgSrc);

  // 1. Obtain Blob synchronously when possible (data: URL) so mobile Web Share keeps user activation
  let blob: Blob | null = null;
  let hadAsyncFetch = false;

  if (isVaultRef) {
    hadAsyncFetch = true;
    blob = await getMediaBlob(extractMediaKey(imgSrc));
  } else if (isDataUrl) {
    blob = dataUrlToBlobSync(imgSrc);
  } else if (isBlobUrl) {
    hadAsyncFetch = true;
    try {
      const r = await fetch(imgSrc);
      if (r.ok) blob = await r.blob();
    } catch {
      blob = null;
    }
  } else if (isHttpUrl) {
    hadAsyncFetch = true;
    blob = await fetchRemoteImageAsBlob(imgSrc);
  }

  const mimeType =
    blob?.type && blob.type.startsWith('image/')
      ? blob.type
      : isDataUrl
        ? /^data:([^;,]+)/i.exec(imgSrc)?.[1] || 'image/png'
        : 'image/png';
  const safeName = ensureImageFilename(filename, mimeType);
  const file =
    blob && typeof File !== 'undefined'
      ? new File([blob], safeName, {
          type: mimeType,
          lastModified: Date.now(),
        })
      : null;

  const openFallbackModal = (
    reason: ImageSaveFallbackPayload['reason'],
    hint: string,
    bannerMsg: string,
  ): DownloadImageOutcome => {
    const ownsObjectUrl = Boolean(blob && !isBlobUrl);
    const previewUrl = ownsObjectUrl && blob ? URL.createObjectURL(blob) : imgSrc;
    if (options?.onFallbackPreview) {
      options.onFallbackPreview({
        previewUrl,
        originalSrc: imgSrc,
        filename: safeName,
        file,
        ownsObjectUrl,
        reason,
        hint,
      });
      onNotify(bannerMsg);
      return 'fallback-modal';
    }
    // No modal callback supplied: open image in new tab as last resort
    triggerAnchorDownload(previewUrl, safeName, true);
    if (ownsObjectUrl) {
      setTimeout(() => URL.revokeObjectURL(previewUrl), 60_000);
    }
    onNotify(bannerMsg);
    return 'fallback-modal';
  };

  // 2. Mobile (iOS / Android) flow: prioritize native Web Share API to save directly to Gallery/Photos
  if (env.isMobile) {
    if (file && canShareImageFile(file)) {
      const shareOutcome = await shareImageFile(file, safeName);
      if (shareOutcome === 'shared') {
        onNotify(
          'Đã mở bảng chia sẻ — chọn "Lưu hình ảnh" để lưu vào thư viện ảnh.',
        );
        return 'shared';
      }
      if (shareOutcome === 'cancelled') {
        onNotify('Đã hủy lưu ảnh.');
        return 'cancelled';
      }
      // Share was blocked (e.g. iframe policy or expired gesture after remote fetch) -> open fallback modal
      return openFallbackModal(
        hadAsyncFetch ? 'share-gesture' : 'mobile-save',
        'Chạm nút "Chia sẻ / Lưu ảnh" bên dưới hoặc chạm giữ trực tiếp vào ảnh để lưu vào thư viện điện thoại.',
        'Đã mở khung lưu ảnh — bấm "Chia sẻ / Lưu ảnh" hoặc chạm giữ ảnh để lưu.',
      );
    }

    // Android (outside iframe & WebView) with a valid Blob can use direct blob download
    if (
      env.isAndroid &&
      !env.isIOS &&
      !env.isInIframe &&
      !env.isWebView &&
      blob
    ) {
      const objUrl = URL.createObjectURL(blob);
      triggerAnchorDownload(objUrl, safeName, false);
      setTimeout(() => URL.revokeObjectURL(objUrl), 60_000);
      onNotify(`Đang tải ảnh về điện thoại: ${safeName}`);
      return 'downloaded';
    }

    // iOS Safari, mobile iframe, WebView, or CORS-blocked remote image -> show crisp save modal for 1-tap share or long-press save
    const hint = !blob && isHttpUrl
      ? 'Ảnh từ nguồn ngoài không thể tải ngầm do CORS. Hãy chạm giữ vào ảnh phía trên để lưu vào thư viện, hoặc bấm "Mở tab mới".'
      : 'Chạm giữ trực tiếp vào ảnh phía trên rồi chọn "Lưu vào Ảnh / Tải hình ảnh xuống" để lưu vào điện thoại.';
    return openFallbackModal(
      !blob && isHttpUrl
        ? 'cors-blocked'
        : env.isInIframe
          ? 'iframe-fallback'
          : 'mobile-save',
      hint,
      'Chạm giữ vào ảnh để lưu vào thư viện điện thoại (hoặc mở ở tab mới).',
    );
  }

  // 3. Desktop flow: normal direct file download whenever Blob is available
  if (blob) {
    const objUrl = URL.createObjectURL(blob);
    triggerAnchorDownload(objUrl, safeName, false);
    setTimeout(() => URL.revokeObjectURL(objUrl), 15_000);
    onNotify(`Đã tải ảnh về máy: ${safeName}`);
    return 'downloaded';
  }

  // Desktop fallback when remote URL blocks CORS fetch: show preview modal with Open in New Tab & Right-Click Save
  return openFallbackModal(
    'cors-blocked',
    'Nguồn ảnh hạn chế tải tự động (CORS). Bạn có thể nhấp chuột phải vào ảnh chọn "Lưu hình ảnh thành..." hoặc bấm "Mở tab mới".',
    'Nguồn ảnh giới hạn tải trực tiếp — đã mở khung xem ảnh để bạn lưu về máy.',
  );
}

const COMPOSER_DRAFT_STORAGE_KEY = 'ARK_LITE_COMPOSER_DRAFT_V1';
const AUTOSAVE_COMPOSER_DRAFT_KEY = 'composer_draft';
const MAX_COMPOSER_DRAFT_CHARS = 24_000;

interface StoredComposerDraftMap {
  [scopeKey: string]: {
    text: string;
    updatedAt: number;
  };
}

function readDraftMapFromWebStorage(): StoredComposerDraftMap {
  const tryParse = (raw: string | null): StoredComposerDraftMap | null => {
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as StoredComposerDraftMap;
      }
    } catch {
      // ignore corrupted draft payload
    }
    return null;
  };
  try {
    const fromLs = tryParse(localStorage.getItem(COMPOSER_DRAFT_STORAGE_KEY));
    if (fromLs) return fromLs;
  } catch {
    // ignore localStorage access error
  }
  try {
    const fromSs = tryParse(sessionStorage.getItem(COMPOSER_DRAFT_STORAGE_KEY));
    if (fromSs) return fromSs;
  } catch {
    // ignore sessionStorage access error
  }
  return {};
}

function writeDraftMapToWebStorage(map: StoredComposerDraftMap): void {
  const keys = Object.keys(map);
  if (keys.length === 0) {
    try {
      localStorage.removeItem(COMPOSER_DRAFT_STORAGE_KEY);
    } catch {
      // ignore
    }
    try {
      sessionStorage.removeItem(COMPOSER_DRAFT_STORAGE_KEY);
    } catch {
      // ignore
    }
    return;
  }
  // Keep at most 12 recent scopes so draft storage remains tiny
  const trimmed: StoredComposerDraftMap = {};
  keys
    .sort((a, b) => (map[b]?.updatedAt || 0) - (map[a]?.updatedAt || 0))
    .slice(0, 12)
    .forEach((k) => {
      trimmed[k] = map[k];
    });
  const serialized = JSON.stringify(trimmed);
  try {
    localStorage.setItem(COMPOSER_DRAFT_STORAGE_KEY, serialized);
  } catch {
    // ignore quota/access error
  }
  try {
    sessionStorage.setItem(COMPOSER_DRAFT_STORAGE_KEY, serialized);
  } catch {
    // ignore quota/access error
  }
}

let draftIdbMirrorTimer: number | null = null;
let draftIdbMirrorIdleHandle: number | null = null;
let draftIdbMirrorIdleUsesRic = false;
let pendingDraftIdbMap: StoredComposerDraftMap | null = null;

const COMPOSER_DRAFT_MAX_AGE_MS = 24 * 60 * 60 * 1000;
const COMPOSER_DRAFT_RESTORE_MAX_CHARS = 4000;

function sanitizeRestoredDraftEntry(
  entry: { text?: unknown; updatedAt?: unknown } | undefined,
): string {
  if (!entry || typeof entry.text !== 'string') return '';
  if (
    typeof entry.updatedAt === 'number' &&
    Number.isFinite(entry.updatedAt) &&
    Date.now() - entry.updatedAt > COMPOSER_DRAFT_MAX_AGE_MS
  ) {
    return '';
  }
  if (!entry.text.trim() || entry.text.length > COMPOSER_DRAFT_RESTORE_MAX_CHARS) {
    return '';
  }
  return entry.text;
}

function flushDraftMapToIndexedDbNow(map: StoredComposerDraftMap): void {
  void openAutoSaveDb()
    .then((db) => {
      if (!db || !db.objectStoreNames.contains(AUTOSAVE_STORE_NAME)) return;
      try {
        const tx = db.transaction(AUTOSAVE_STORE_NAME, 'readwrite');
        tx.onerror = (ev) => {
          try {
            ev?.preventDefault?.();
          } catch {
            // ignore
          }
          if (isClosedIdbError(tx.error)) {
            invalidateAutoSaveDbCache();
          }
        };
        tx.onabort = (ev) => {
          try {
            ev?.preventDefault?.();
          } catch {
            // ignore
          }
        };
        const store = tx.objectStore(AUTOSAVE_STORE_NAME);
        if (Object.keys(map).length === 0) {
          store.delete(AUTOSAVE_COMPOSER_DRAFT_KEY);
        } else {
          store.put(map, AUTOSAVE_COMPOSER_DRAFT_KEY);
        }
      } catch (err) {
        if (isClosedIdbError(err)) {
          invalidateAutoSaveDbCache();
        }
      }
    })
    .catch(() => {
      // ignore IDB draft mirror errors
    });
}

let lastMirroredDraftMapJson = '';

function mirrorDraftMapToIndexedDb(map: StoredComposerDraftMap): void {
  let serialized = '';
  try {
    serialized = JSON.stringify(map);
  } catch {
    serialized = '';
  }
  if (serialized && serialized === lastMirroredDraftMapJson) {
    return;
  }
  if (serialized) {
    lastMirroredDraftMapJson = serialized;
  }
  pendingDraftIdbMap = map;
  if (typeof window === 'undefined') {
    flushDraftMapToIndexedDbNow(map);
    return;
  }
  if (draftIdbMirrorTimer !== null) {
    window.clearTimeout(draftIdbMirrorTimer);
    draftIdbMirrorTimer = null;
  }
  if (draftIdbMirrorIdleHandle !== null) {
    if (draftIdbMirrorIdleUsesRic) {
      const cancelIdle = (
        window as Window & { cancelIdleCallback?: (id: number) => void }
      ).cancelIdleCallback;
      if (typeof cancelIdle === 'function') {
        cancelIdle(draftIdbMirrorIdleHandle);
      }
    } else {
      window.clearTimeout(draftIdbMirrorIdleHandle);
    }
    draftIdbMirrorIdleHandle = null;
    draftIdbMirrorIdleUsesRic = false;
  }

  draftIdbMirrorTimer = window.setTimeout(() => {
    draftIdbMirrorTimer = null;
    const runIdle = () => {
      const latestMap = pendingDraftIdbMap;
      pendingDraftIdbMap = null;
      if (latestMap) {
        flushDraftMapToIndexedDbNow(latestMap);
      }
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
      draftIdbMirrorIdleUsesRic = true;
      draftIdbMirrorIdleHandle = ric(
        () => {
          draftIdbMirrorIdleHandle = null;
          draftIdbMirrorIdleUsesRic = false;
          runIdle();
        },
        { timeout: 3000 },
      );
    } else {
      draftIdbMirrorIdleUsesRic = false;
      draftIdbMirrorIdleHandle = window.setTimeout(() => {
        draftIdbMirrorIdleHandle = null;
        runIdle();
      }, 100);
    }
  }, IDB_PERSIST_DEBOUNCE_MS);
}

export function loadComposerDraft(scopeKey: string): string {
  const key = (scopeKey || 'main').trim() || 'main';
  const map = readDraftMapFromWebStorage();
  return sanitizeRestoredDraftEntry(map[key]);
}

export async function loadComposerDraftFromIndexedDb(
  scopeKey: string,
): Promise<string> {
  const key = (scopeKey || 'main').trim() || 'main';
  const db = await openAutoSaveDb();
  if (!db) return '';
  return new Promise<string>((resolve) => {
    let settled = false;
    const safeResolve = (value: string) => {
      if (settled) return;
      settled = true;
      resolve(value);
    };
    try {
      if (!db.objectStoreNames.contains(AUTOSAVE_STORE_NAME)) {
        invalidateAutoSaveDbCache();
        safeResolve('');
        return;
      }
      const tx = db.transaction(AUTOSAVE_STORE_NAME, 'readonly');
      tx.onerror = (ev) => {
        try {
          ev?.preventDefault?.();
        } catch {
          // ignore
        }
        safeResolve('');
      };
      tx.onabort = (ev) => {
        try {
          ev?.preventDefault?.();
        } catch {
          // ignore
        }
        safeResolve('');
      };
      const req = tx
        .objectStore(AUTOSAVE_STORE_NAME)
        .get(AUTOSAVE_COMPOSER_DRAFT_KEY);
      req.onsuccess = () => {
        try {
          const raw = req.result as StoredComposerDraftMap | undefined;
          const entry = raw && typeof raw === 'object' ? raw[key] : undefined;
          safeResolve(sanitizeRestoredDraftEntry(entry));
        } catch {
          safeResolve('');
        }
      };
      req.onerror = (ev) => {
        try {
          ev?.preventDefault?.();
        } catch {
          // ignore
        }
        safeResolve('');
      };
    } catch (err) {
      if (isClosedIdbError(err)) {
        invalidateAutoSaveDbCache();
      }
      safeResolve('');
    }
  });
}

export function saveComposerDraft(scopeKey: string, text: string): void {
  const key = (scopeKey || 'main').trim() || 'main';
  const map = readDraftMapFromWebStorage();
  const normalized = typeof text === 'string' ? text.slice(0, MAX_COMPOSER_DRAFT_CHARS) : '';
  if (!normalized.trim()) {
    if (key in map) {
      delete map[key];
      writeDraftMapToWebStorage(map);
      mirrorDraftMapToIndexedDb(map);
    }
    return;
  }
  if (map[key]?.text === normalized) {
    return;
  }
  map[key] = {
    text: normalized,
    updatedAt: Date.now(),
  };
  writeDraftMapToWebStorage(map);
  mirrorDraftMapToIndexedDb(map);
}

export function clearComposerDraft(scopeKey: string): void {
  saveComposerDraft(scopeKey, '');
}

export function clearAllComposerDrafts(): void {
  try {
    localStorage.removeItem(COMPOSER_DRAFT_STORAGE_KEY);
  } catch {
    // ignore localStorage removal errors
  }
  try {
    sessionStorage.removeItem(COMPOSER_DRAFT_STORAGE_KEY);
  } catch {
    // ignore sessionStorage removal errors
  }
  mirrorDraftMapToIndexedDb({});
}

export interface CompressedAvatarResult {
  ok: boolean;
  dataUrl?: string;
  sizeKb?: number;
  format?: 'webp' | 'jpeg';
  error?: string;
}

const LEGACY_AVATAR_RECOMPRESS_MIN_CHARS = 34 * 1024; // ~25 KB binary threshold

function loadImageElementFromSrc(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Không thể giải mã tệp ảnh đại diện.'));
    img.src = src;
  });
}

/**
 * Center-crops any uploaded image File or legacy data:image/* string into a square
 * 128x128px avatar and encodes it as ultra-light WebP (fallback JPEG) at quality 0.68 (~10-25KB).
 */
export async function compressAvatarSourceTo128(
  source: File | string,
  options?: { size?: number; quality?: number },
): Promise<CompressedAvatarResult> {
  if (typeof document === 'undefined') {
    return { ok: false, error: 'Trình duyệt không hỗ trợ xử lý ảnh canvas.' };
  }

  const targetSize = Math.max(64, Math.min(256, Math.round(options?.size ?? 128)));
  const quality = Math.max(0.45, Math.min(0.85, options?.quality ?? 0.68));

  let objectUrlToRevoke: string | null = null;
  try {
    let imgSrc = '';
    if (typeof source === 'string') {
      const trimmed = source.trim();
      if (!trimmed.startsWith('data:image/')) {
        return { ok: false, error: 'Nguồn ảnh không phải dữ liệu base64 hợp lệ.' };
      }
      imgSrc = trimmed;
    } else {
      if (!source.type.startsWith('image/')) {
        return { ok: false, error: 'Vui lòng chọn tệp ảnh hợp lệ (JPG, PNG, WebP...).' };
      }
      if (source.size > 15 * 1024 * 1024) {
        return { ok: false, error: 'Ảnh quá lớn (> 15 MB). Vui lòng chọn ảnh nhỏ hơn.' };
      }
      objectUrlToRevoke = URL.createObjectURL(source);
      imgSrc = objectUrlToRevoke;
    }

    const img = await loadImageElementFromSrc(imgSrc);
    const srcW = img.naturalWidth || img.width;
    const srcH = img.naturalHeight || img.height;
    if (!srcW || !srcH) {
      return { ok: false, error: 'Kích thước ảnh không hợp lệ.' };
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetSize;
    canvas.height = targetSize;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return { ok: false, error: 'Không thể khởi tạo bộ vẽ ảnh 2D.' };
    }

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, targetSize, targetSize);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // Face-safe upper-weighted square crop: keeps full head, forehead, eyes, and subtle headroom intact
    const cropSide = Math.min(srcW, srcH);
    const sx = Math.max(0, Math.floor((srcW - cropSide) / 2));
    const sy =
      srcH > srcW
        ? Math.max(0, Math.floor((srcH - cropSide) * 0.14))
        : Math.max(0, Math.floor((srcH - cropSide) / 2));
    ctx.drawImage(img, sx, sy, cropSide, cropSide, 0, 0, targetSize, targetSize);

    let webpUrl = '';
    try {
      const candidate = canvas.toDataURL('image/webp', quality);
      if (candidate.startsWith('data:image/webp')) {
        webpUrl = candidate;
      }
    } catch {
      webpUrl = '';
    }

    const jpegUrl = canvas.toDataURL('image/jpeg', quality);
    const useWebp = Boolean(webpUrl && (!jpegUrl || webpUrl.length <= jpegUrl.length));
    const finalUrl = useWebp ? webpUrl : jpegUrl;

    if (!finalUrl || !finalUrl.startsWith('data:image/')) {
      return { ok: false, error: 'Không thể xuất ảnh đại diện nén.' };
    }

    // Approximate decoded binary size in KB (base64 is ~4/3 of binary)
    const base64Body = finalUrl.split(',')[1] || '';
    const approxBytes = Math.round((base64Body.length * 3) / 4);
    const sizeKb = Math.max(1, Math.round(approxBytes / 1024));

    return {
      ok: true,
      dataUrl: finalUrl,
      sizeKb,
      format: useWebp ? 'webp' : 'jpeg',
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Lỗi khi nén ảnh đại diện.',
    };
  } finally {
    if (objectUrlToRevoke) {
      try {
        URL.revokeObjectURL(objectUrlToRevoke);
      } catch {
        // ignore revoke error
      }
    }
  }
}

/**
 * Lazily re-compresses oversized legacy base64 avatars (> ~25KB) stored in an existing
 * ShowbizPhoneState down to 128x128px WebP/JPEG (quality 0.68), while leaving
 * lightweight HTTPS URLs and small avatars completely untouched.
 */
export async function recompressLegacyShowbizPhoneAvatars(
  phone: ShowbizPhoneState,
): Promise<{
  phone: ShowbizPhoneState;
  compressedCount: number;
  savedKb: number;
}> {
  if (typeof document === 'undefined' || !phone) {
    return { phone, compressedCount: 0, savedKb: 0 };
  }

  const cache = new Map<string, string>();
  let compressedCount = 0;
  let savedChars = 0;

  const maybeShrink = async (raw?: string): Promise<string | undefined> => {
    if (!raw || typeof raw !== 'string') return raw;
    const trimmed = raw.trim();
    if (
      !trimmed.startsWith('data:image/') ||
      trimmed.length <= LEGACY_AVATAR_RECOMPRESS_MIN_CHARS
    ) {
      return raw;
    }
    const cached = cache.get(trimmed);
    if (cached) return cached;

    const res = await compressAvatarSourceTo128(trimmed, {
      size: 128,
      quality: 0.68,
    });
    if (res.ok && res.dataUrl && res.dataUrl.length < trimmed.length * 0.9) {
      cache.set(trimmed, res.dataUrl);
      compressedCount += 1;
      savedChars += trimmed.length - res.dataUrl.length;
      return res.dataUrl;
    }
    cache.set(trimmed, raw);
    return raw;
  };

  let changed = false;

  const nextCustomMcAvatar = await maybeShrink(phone.customMcAvatarData);
  if (nextCustomMcAvatar !== phone.customMcAvatarData) changed = true;

  let nextArtistAvatarUrls = phone.artistAvatarUrls;
  if (phone.artistAvatarUrls) {
    const updatedMap: Record<string, string> = { ...phone.artistAvatarUrls };
    let mapChanged = false;
    for (const [key, val] of Object.entries(phone.artistAvatarUrls)) {
      const shrunk = await maybeShrink(val);
      if (shrunk && shrunk !== val) {
        updatedMap[key] = shrunk;
        mapChanged = true;
      }
    }
    if (mapChanged) {
      nextArtistAvatarUrls = updatedMap;
      changed = true;
    }
  }

  let contactsChanged = false;
  const nextContacts = await Promise.all(
    (phone.contacts || []).map(async (c) => {
      const shrunk = await maybeShrink(c.avatarData);
      if (shrunk !== c.avatarData) {
        contactsChanged = true;
        return { ...c, avatarData: shrunk };
      }
      return c;
    }),
  );
  if (contactsChanged) changed = true;

  let postsChanged = false;
  const nextPosts = await Promise.all(
    (phone.posts || []).map(async (p) => {
      const shrunk = await maybeShrink(p.authorAvatarData);
      if (shrunk !== p.authorAvatarData) {
        postsChanged = true;
        return { ...p, authorAvatarData: shrunk };
      }
      return p;
    }),
  );
  if (postsChanged) changed = true;

  if (!changed) {
    return { phone, compressedCount: 0, savedKb: 0 };
  }

  const savedKb = Math.max(1, Math.round((savedChars * 3) / 4 / 1024));
  return {
    phone: {
      ...phone,
      ...(nextCustomMcAvatar ? { customMcAvatarData: nextCustomMcAvatar } : {}),
      ...(nextArtistAvatarUrls ? { artistAvatarUrls: nextArtistAvatarUrls } : {}),
      contacts: nextContacts,
      posts: nextPosts,
    },
    compressedCount,
    savedKb,
  };
}

/**
 * Bidirectional avatar sync between the main story's Portrait Bank (Ảnh NV/NPC)
 * and the Showbiz Phone (artistAvatarUrls, customMcAvatarData, contacts, YouTube leaderboard, posts).
 * If either side has an avatar for a character and the other side is missing it, copies it over cleanly.
 */
export function syncAvatarsTwoWayBetweenPortraitBankAndPhone(
  portraitBank: PortraitBankConfig | undefined,
  phone: ShowbizPhoneState | undefined,
): {
  portraitBank: PortraitBankConfig;
  phone: ShowbizPhoneState;
  bankChanged: boolean;
  phoneChanged: boolean;
  syncedCount: number;
} {
  const baseBank = portraitBank || createDefaultPortraitBank();
  const basePhone = phone || createDefaultShowbizPhoneState();

  const isUsableAvatar = (val?: string): val is string => {
    if (!val || typeof val !== 'string') return false;
    const t = val.trim();
    return Boolean(
      t &&
        (t.startsWith('https://') ||
          t.startsWith('http://') ||
          t.startsWith('data:image/') ||
          t.startsWith('idb-media://')),
    );
  };
  // Must match normalizeShowbizPhoneState's 220_000 length limit so synced values are never stripped back on normalize
  const isPhoneSafeAvatar = (val?: string): val is string =>
    isUsableAvatar(val) && val.trim().length <= 220_000;
  const isMzstaticAlbumArt = (val?: string): boolean =>
    Boolean(val && /\bmzstatic\.com\b/i.test(val.trim()));
  const shouldReplaceWithCandidate = (
    current: string | undefined,
    candidate: string | undefined,
    requirePhoneLimit = false,
  ): candidate is string => {
    const validCandidate = requirePhoneLimit
      ? isPhoneSafeAvatar(candidate)
      : isUsableAvatar(candidate);
    if (!validCandidate || !candidate) return false;
    const candTrim = candidate.trim();
    const curTrim = typeof current === 'string' ? current.trim() : '';
    if (curTrim === candTrim) return false;
    if (!isUsableAvatar(current)) return true;
    // Upgrade legacy mzstatic.com album cover URL when the other side has a real Wikipedia/manual portrait
    if (isMzstaticAlbumArt(current) && !isMzstaticAlbumArt(candidate)) {
      return true;
    }
    return false;
  };

  // Build unified lookup map from Showbiz Phone -> Portrait Bank (real portraits outrank mzstatic album covers)
  const phoneAvatarByKey = new Map<string, string>();
  const registerPhoneAvatar = (key: string, val?: string) => {
    if (!key || !isUsableAvatar(val)) return;
    const trimmed = val.trim();
    const existing = phoneAvatarByKey.get(key);
    if (!existing || (isMzstaticAlbumArt(existing) && !isMzstaticAlbumArt(trimmed))) {
      phoneAvatarByKey.set(key, trimmed);
    }
  };
  for (const [k, v] of Object.entries(basePhone.artistAvatarUrls || {})) {
    registerPhoneAvatar(normalizeCharacterKey(k), v);
  }
  for (const c of basePhone.contacts || []) {
    registerPhoneAvatar(normalizeCharacterKey(c.name), c.avatarData);
  }
  for (const ch of basePhone.youtubeSubLeaderboard || []) {
    registerPhoneAvatar(normalizeCharacterKey(ch.name), ch.avatarData);
  }

  // Build lookup map from Portrait Bank -> Showbiz Phone (only phone-safe primary portrait imageData)
  const portraitAvatarByKey = new Map<string, string>();
  let mcPortraitAvatar = '';
  for (const p of baseBank.portraits || []) {
    const src = isPhoneSafeAvatar(p.imageData) ? p.imageData.trim() : '';
    if (!src) continue;
    if (p.isMc && !mcPortraitAvatar) {
      mcPortraitAvatar = src;
    }
    const pk = normalizeCharacterKey(p.name);
    if (pk) {
      const existing = portraitAvatarByKey.get(pk);
      if (!existing || (isMzstaticAlbumArt(existing) && !isMzstaticAlbumArt(src))) {
        portraitAvatarByKey.set(pk, src);
      }
    }
  }

  let bankChanged = false;
  let phoneChanged = false;
  let syncedCount = 0;

  // Direction 1: Showbiz Phone -> Portrait Bank (fill missing OR upgrade legacy mzstatic cover to real portrait)
  const mcPhoneAvatar = isUsableAvatar(basePhone.customMcAvatarData)
    ? basePhone.customMcAvatarData.trim()
    : '';
  const nextPortraits = (baseBank.portraits || []).map((p) => {
    const pk = normalizeCharacterKey(p.name);
    const fromPhone =
      (p.isMc && mcPhoneAvatar) || (pk ? phoneAvatarByKey.get(pk) : undefined);
    if (!shouldReplaceWithCandidate(p.imageData, fromPhone, false)) return p;
    bankChanged = true;
    syncedCount += 1;
    return {
      ...p,
      imageData: fromPhone.trim(),
      updatedAt: Date.now(),
    };
  });

  // Direction 2: Portrait Bank -> Showbiz Phone (fill missing OR upgrade legacy mzstatic cover to real portrait)
  const nextArtistAvatarUrls: Record<string, string> = {
    ...(basePhone.artistAvatarUrls || {}),
  };
  let urlMapSize = Object.keys(nextArtistAvatarUrls).length;
  let urlMapChanged = false;
  for (const [pk, src] of portraitAvatarByKey.entries()) {
    const cleanKey = pk.trim().toLowerCase().slice(0, 90);
    if (!cleanKey) continue;
    const isExistingKey = Object.prototype.hasOwnProperty.call(
      nextArtistAvatarUrls,
      cleanKey,
    );
    // Keep strictly below normalizeShowbizPhoneState's 260-entry cap so normalization never drops synced keys
    if (!isExistingKey && urlMapSize >= 255) continue;
    if (shouldReplaceWithCandidate(nextArtistAvatarUrls[cleanKey], src, true)) {
      nextArtistAvatarUrls[cleanKey] = src.trim();
      if (!isExistingKey) urlMapSize += 1;
      urlMapChanged = true;
      syncedCount += 1;
    }
  }

  let nextCustomMcAvatar = basePhone.customMcAvatarData;
  if (shouldReplaceWithCandidate(nextCustomMcAvatar, mcPortraitAvatar, true)) {
    nextCustomMcAvatar = mcPortraitAvatar.trim();
    phoneChanged = true;
    syncedCount += 1;
  }

  let contactsChanged = false;
  const nextContacts = (basePhone.contacts || []).map((c) => {
    const ck = normalizeCharacterKey(c.name);
    const fromPortrait = ck ? portraitAvatarByKey.get(ck) : undefined;
    const fromMap = ck ? nextArtistAvatarUrls[ck] : undefined;
    const best =
      fromPortrait && !isMzstaticAlbumArt(fromPortrait)
        ? fromPortrait
        : fromMap && !isMzstaticAlbumArt(fromMap)
          ? fromMap
          : fromPortrait || fromMap;
    if (!shouldReplaceWithCandidate(c.avatarData, best, true)) return c;
    contactsChanged = true;
    return { ...c, avatarData: best.trim() };
  });

  let ytChanged = false;
  const nextYt = Array.isArray(basePhone.youtubeSubLeaderboard)
    ? basePhone.youtubeSubLeaderboard.map((ch) => {
        const yk = normalizeCharacterKey(ch.name);
        const fromMap = yk ? nextArtistAvatarUrls[yk] : undefined;
        const fromPortrait = yk ? portraitAvatarByKey.get(yk) : undefined;
        const best =
          fromMap && !isMzstaticAlbumArt(fromMap)
            ? fromMap
            : fromPortrait && !isMzstaticAlbumArt(fromPortrait)
              ? fromPortrait
              : fromMap || fromPortrait;
        if (!shouldReplaceWithCandidate(ch.avatarData, best, true)) return ch;
        ytChanged = true;
        return { ...ch, avatarData: best.trim() };
      })
    : basePhone.youtubeSubLeaderboard;

  let postsChanged = false;
  const nextPosts = (basePhone.posts || []).map((p) => {
    if (p.isMc) return p;
    const pk = normalizeCharacterKey(p.authorName);
    const fromMap = pk ? nextArtistAvatarUrls[pk] : undefined;
    const fromPortrait = pk ? portraitAvatarByKey.get(pk) : undefined;
    const best =
      fromMap && !isMzstaticAlbumArt(fromMap)
        ? fromMap
        : fromPortrait && !isMzstaticAlbumArt(fromPortrait)
          ? fromPortrait
          : fromMap || fromPortrait;
    if (!shouldReplaceWithCandidate(p.authorAvatarData, best, true)) return p;
    postsChanged = true;
    return { ...p, authorAvatarData: best.trim() };
  });

  if (urlMapChanged || contactsChanged || ytChanged || postsChanged) {
    phoneChanged = true;
  }

  const nextBank = bankChanged
    ? { ...baseBank, portraits: nextPortraits }
    : baseBank;

  const nextPhone = phoneChanged
    ? {
        ...basePhone,
        ...(nextCustomMcAvatar ? { customMcAvatarData: nextCustomMcAvatar } : {}),
        ...(Object.keys(nextArtistAvatarUrls).length > 0
          ? { artistAvatarUrls: nextArtistAvatarUrls }
          : {}),
        contacts: contactsChanged ? nextContacts : basePhone.contacts,
        ...(ytChanged ? { youtubeSubLeaderboard: nextYt } : {}),
        posts: postsChanged ? nextPosts : basePhone.posts,
      }
    : basePhone;

  return {
    portraitBank: nextBank,
    phone: nextPhone,
    bankChanged,
    phoneChanged,
    syncedCount,
  };
}

export interface ImportedSaveCompactStats {
  compactedTurns: number;
  strippedImages: number;
  strippedRawFields: number;
}

const IMPORT_REDUNDANT_RAW_TAG_RE =
  /<(?:lk_cot|thinking|think|cot|reasoning|scratchpad|plan|planning|draft|system_log|debug_log)\b[^>]*>[\s\S]*?<\/(?:lk_cot|thinking|think|cot|reasoning|scratchpad|plan|planning|draft|system_log|debug_log)>/gi;

const LEGACY_HEAVY_TURN_KEYS: readonly string[] = [
  'debugLog',
  'rawLog',
  'rawPayload',
  'rawResponse',
  'promptLog',
  'requestPayload',
  'attachedImage',
  'attachedImages',
  'cot',
  'thinking',
  'reasoning',
  'draft',
  'cachedHtml',
];

/**
 * Compacts older turns immediately upon JSON Save Import:
 * - Preserves the latest `keepRecentPages` pages (default 2) untouched.
 * - On all older turns, strips inline `data:image/...` base64 strings and redundant
 *   raw/log/thinking fields while strictly keeping displayed story prose (`user`, `assistant`)
 *   and `mvuState`.
 */
export function compactImportedSaveTurns(
  turns: Turn[] | undefined,
  keepRecentPages = 2,
): { turns: Turn[]; stats: ImportedSaveCompactStats; changed: boolean } {
  if (!Array.isArray(turns) || turns.length === 0) {
    return {
      turns: [],
      stats: { compactedTurns: 0, strippedImages: 0, strippedRawFields: 0 },
      changed: false,
    };
  }
  const keepCount = Math.max(0, Math.floor(keepRecentPages));
  const cutoffIdx = Math.max(0, turns.length - keepCount);
  if (cutoffIdx === 0) {
    return {
      turns,
      stats: { compactedTurns: 0, strippedImages: 0, strippedRawFields: 0 },
      changed: false,
    };
  }

  let compactedTurns = 0;
  let strippedImages = 0;
  let strippedRawFields = 0;
  let anyChanged = false;

  const isInlineBase64Img = (val: unknown): val is string =>
    typeof val === 'string' && val.trim().startsWith('data:image/');

  const nextTurns = turns.map((turn, idx) => {
    if (idx >= cutoffIdx || !turn || typeof turn !== 'object') {
      return turn;
    }

    let turnDirty = false;
    let nextTurn: Turn = turn;
    const ensureClone = () => {
      if (!turnDirty) {
        nextTurn = { ...turn };
        turnDirty = true;
      }
    };

    if (isInlineBase64Img(turn.imageData)) {
      ensureClone();
      nextTurn.imageData = undefined;
      strippedImages += 1;
    }
    if (Array.isArray(turn.imageList) && turn.imageList.length > 0) {
      const kept = turn.imageList.filter((src) => !isInlineBase64Img(src));
      const removedCount = turn.imageList.length - kept.length;
      if (removedCount > 0) {
        ensureClone();
        nextTurn.imageList = kept.length > 0 ? kept : undefined;
        strippedImages += removedCount;
      }
    }
    if (isInlineBase64Img(turn.storyImageData)) {
      ensureClone();
      nextTurn.storyImageData = undefined;
      strippedImages += 1;
    }
    if (Array.isArray(turn.storyImages) && turn.storyImages.length > 0) {
      let itemChanged = false;
      const cleanedStoryImages = turn.storyImages
        .map((item) => {
          if (!item || typeof item !== 'object') return item;
          if (isInlineBase64Img(item.imageData)) {
            itemChanged = true;
            strippedImages += 1;
            return { ...item, imageData: '' };
          }
          return item;
        })
        .filter((item) => Boolean(item && (item.imageData || item.prompt)));
      if (itemChanged || cleanedStoryImages.length !== turn.storyImages.length) {
        ensureClone();
        nextTurn.storyImages =
          cleanedStoryImages.length > 0 ? cleanedStoryImages : undefined;
      }
    }

    if (
      typeof turn.rawAssistant === 'string' &&
      turn.rawAssistant.length > 0 &&
      typeof turn.assistant === 'string' &&
      turn.assistant.trim().length > 0
    ) {
      ensureClone();
      nextTurn.rawAssistant = undefined;
      strippedRawFields += 1;
    } else if (
      typeof turn.rawAssistant === 'string' &&
      IMPORT_REDUNDANT_RAW_TAG_RE.test(turn.rawAssistant)
    ) {
      IMPORT_REDUNDANT_RAW_TAG_RE.lastIndex = 0;
      const cleanedRaw = turn.rawAssistant
        .replace(IMPORT_REDUNDANT_RAW_TAG_RE, '')
        .trim();
      if (cleanedRaw !== turn.rawAssistant) {
        ensureClone();
        nextTurn.rawAssistant = cleanedRaw || undefined;
        strippedRawFields += 1;
      }
    }
    IMPORT_REDUNDANT_RAW_TAG_RE.lastIndex = 0;

    const rec = nextTurn as unknown as Record<string, unknown>;
    for (const key of LEGACY_HEAVY_TURN_KEYS) {
      if (key in rec && rec[key] !== undefined) {
        ensureClone();
        delete (nextTurn as unknown as Record<string, unknown>)[key];
        strippedRawFields += 1;
      }
    }

    if (turnDirty) {
      compactedTurns += 1;
      anyChanged = true;
    }
    return nextTurn;
  });

  return {
    turns: anyChanged ? nextTurns : turns,
    stats: { compactedTurns, strippedImages, strippedRawFields },
    changed: anyChanged,
  };
}

/**
 * Compacts older turns across an imported ArkState (active turns, saved slots,
 * and companion stories) while keeping the latest `keepRecentPages` pages intact.
 */
export function compactImportedSaveState(
  state: ArkState,
  keepRecentPages = 2,
): { state: ArkState; stats: ImportedSaveCompactStats } {
  const mainRes = compactImportedSaveTurns(state.turns, keepRecentPages);
  const totalStats: ImportedSaveCompactStats = { ...mainRes.stats };
  let changed = mainRes.changed;

  let nextSlots = state.slots;
  if (Array.isArray(state.slots) && state.slots.length > 0) {
    let slotsChanged = false;
    const mappedSlots = state.slots.map((slot) => {
      const res = compactImportedSaveTurns(slot.turns, keepRecentPages);
      if (!res.changed) return slot;
      slotsChanged = true;
      totalStats.compactedTurns += res.stats.compactedTurns;
      totalStats.strippedImages += res.stats.strippedImages;
      totalStats.strippedRawFields += res.stats.strippedRawFields;
      return { ...slot, turns: res.turns };
    });
    if (slotsChanged) {
      nextSlots = mappedSlots;
      changed = true;
    }
  }

  let nextCompanionStories = state.companionStories;
  if (state.companionStories && typeof state.companionStories === 'object') {
    let storiesChanged = false;
    const mappedStories: Record<string, Turn[]> = {};
    for (const [k, storyTurns] of Object.entries(state.companionStories)) {
      const res = compactImportedSaveTurns(storyTurns, keepRecentPages);
      mappedStories[k] = res.turns;
      if (res.changed) {
        storiesChanged = true;
        totalStats.compactedTurns += res.stats.compactedTurns;
        totalStats.strippedImages += res.stats.strippedImages;
        totalStats.strippedRawFields += res.stats.strippedRawFields;
      }
    }
    if (storiesChanged) {
      nextCompanionStories = mappedStories;
      changed = true;
    }
  }

  if (!changed) {
    return { state, stats: totalStats };
  }

  return {
    state: {
      ...state,
      turns: mainRes.turns,
      slots: nextSlots,
      companionStories: nextCompanionStories,
    },
    stats: totalStats,
  };
}

export interface InheritedSaveHistoryExtract {
  sourceName: string;
  turnCount: number;
  summaryText: string;
  relations: string[];
  mcHints: {
    name?: string;
    gender?: string;
    age?: string;
    ign?: string;
    realCountry?: string;
    realCity?: string;
    realProfession?: string;
    startingCash?: string;
    inGameGender?: string;
    inGameAppearance?: string;
    level?: number;
    regionName?: string;
    worldName?: string;
  };
}

const SAVE_INHERIT_STRIP_BLOCKS_RE =
  /<(?:mvu_state|lk_choices|lk_cot|thinking|think|cot|reasoning|scratchpad|wave_parallel|visual_memory|story_image_beats|image_prompt)\b[^>]*>[\s\S]*?<\/(?:mvu_state|lk_choices|lk_cot|thinking|think|cot|reasoning|scratchpad|wave_parallel|visual_memory|story_image_beats|image_prompt)>/gi;

const SAVE_INHERIT_BASE64_RE = /data:image\/[a-z0-9.+-]+;base64,[a-z0-9+/=]+/gi;

function cleanTextForInheritedHistory(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  const cleaned = raw
    .replace(SAVE_INHERIT_BASE64_RE, '')
    .replace(SAVE_INHERIT_STRIP_BLOCKS_RE, ' ')
    .replace(/\[(?:EIDOLON|Thế giới song song|THẾ GIỚI SONG SONG)[^\]]*\][\s\S]{0,600}?(?=\n\n|$)/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[\r\n]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
  if (!cleaned) return '';
  return cleaned.length > maxLen ? `${cleaned.slice(0, maxLen - 1).trim()}…` : cleaned;
}

/**
 * Extracts a compact, clean "Inherited History from Previous Save" payload from an uploaded
 * JSON save file so players can restart or transition into a new `eidolon_vrmmo` timeline
 * (e.g., +6 Months) while keeping key milestones, core characters/relationships, context,
 * and status — without carrying heavy base64 images or redundant raw logs.
 */
export function extractInheritedHistoryFromSaveJson(
  rawText: string,
  fileName = 'save.json',
): { ok: true; data: InheritedSaveHistoryExtract } | { ok: false; error: string } {
  const trimmed = String(rawText || '').trim();
  if (!trimmed) {
    return { ok: false, error: 'File save rỗng.' };
  }

  let parsed: Record<string, unknown>;
  try {
    const obj = JSON.parse(trimmed);
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
      return { ok: false, error: 'Nội dung JSON không phải đối tượng save hợp lệ.' };
    }
    parsed = obj as Record<string, unknown>;
  } catch (err) {
    return {
      ok: false,
      error: `Không đọc được JSON save: ${err instanceof Error ? err.message : String(err)}`,
    };
  }

  const wrappedInner =
    parsed.savedState && typeof parsed.savedState === 'object'
      ? (parsed.savedState as Record<string, unknown>)
      : parsed.state && typeof parsed.state === 'object'
        ? (parsed.state as Record<string, unknown>)
        : parsed.payload && typeof parsed.payload === 'object'
          ? (parsed.payload as Record<string, unknown>)
          : null;
  const root: Record<string, unknown> = wrappedInner
    ? { ...parsed, ...wrappedInner }
    : parsed;

  const rawTurns = Array.isArray(root.turns) ? (root.turns as Turn[]) : [];
  const compactTurns = compactImportedSaveTurns(rawTurns, 2).turns;
  const latestTurn = compactTurns.length > 0 ? compactTurns[compactTurns.length - 1] : undefined;
  const latestMvu = latestTurn?.mvuState;
  const latestEidolon = latestMvu?.eidolonVrmmo;

  const worldObj =
    root.world && typeof root.world === 'object'
      ? (root.world as Record<string, unknown>)
      : {};
  const playerObj =
    root.player && typeof root.player === 'object'
      ? (root.player as Record<string, unknown>)
      : {};
  const memoryObj =
    root.memory && typeof root.memory === 'object'
      ? (root.memory as Record<string, unknown>)
      : {};
  const contextObj =
    root.context && typeof root.context === 'object'
      ? (root.context as Record<string, unknown>)
      : {};
  const eidolonProfileObj =
    worldObj.eidolonVrmmoProfile && typeof worldObj.eidolonVrmmoProfile === 'object'
      ? (worldObj.eidolonVrmmoProfile as Record<string, unknown>)
      : {};

  const mcHints: InheritedSaveHistoryExtract['mcHints'] = {
    name: cleanTextForInheritedHistory(playerObj.name, 80) || undefined,
    gender: cleanTextForInheritedHistory(playerObj.gender, 40) || undefined,
    age: cleanTextForInheritedHistory(playerObj.age, 20) || undefined,
    ign:
      cleanTextForInheritedHistory(latestEidolon?.ign || eidolonProfileObj.ign, 60) ||
      undefined,
    realCountry:
      cleanTextForInheritedHistory(
        latestEidolon?.realCountry || eidolonProfileObj.realCountry,
        60,
      ) || undefined,
    realCity:
      cleanTextForInheritedHistory(
        latestEidolon?.realCity || eidolonProfileObj.realCity,
        60,
      ) || undefined,
    realProfession:
      cleanTextForInheritedHistory(
        latestEidolon?.realProfession || eidolonProfileObj.realProfession,
        100,
      ) || undefined,
    startingCash:
      cleanTextForInheritedHistory(
        latestEidolon?.cashBalance || eidolonProfileObj.startingCash,
        60,
      ) || undefined,
    inGameGender:
      cleanTextForInheritedHistory(
        latestEidolon?.inGameGender || eidolonProfileObj.inGameGender,
        40,
      ) || undefined,
    inGameAppearance:
      cleanTextForInheritedHistory(
        latestEidolon?.inGameAppearance || eidolonProfileObj.inGameAppearance,
        240,
      ) || undefined,
    level:
      typeof latestEidolon?.level === 'number' && Number.isFinite(latestEidolon.level)
        ? Math.max(1, Math.min(100, Math.round(latestEidolon.level)))
        : undefined,
    regionName:
      cleanTextForInheritedHistory(
        latestEidolon?.region || eidolonProfileObj.starterRegionName,
        100,
      ) || undefined,
    worldName: cleanTextForInheritedHistory(worldObj.name, 100) || undefined,
  };

  // 1. Collect deduplicated core characters & relationships (max 12)
  const relationLines: string[] = [];
  const seenRelKeys = new Set<string>();
  const pushRelation = (name: unknown, detail: unknown) => {
    const cleanName = cleanTextForInheritedHistory(name, 70);
    if (!cleanName) return;
    const key = cleanName.toLowerCase();
    if (seenRelKeys.has(key) || relationLines.length >= 12) return;
    seenRelKeys.add(key);
    const cleanDetail = cleanTextForInheritedHistory(detail, 120);
    relationLines.push(cleanDetail ? `${cleanName}: ${cleanDetail}` : cleanName);
  };

  if (Array.isArray(latestEidolon?.partyAndRelationships)) {
    for (const item of latestEidolon.partyAndRelationships) {
      if (!item || typeof item !== 'object') continue;
      pushRelation(
        item.name,
        [item.role, item.status, item.note].filter(Boolean).join(' · '),
      );
    }
  }
  if (Array.isArray(latestMvu?.relations)) {
    for (const rel of latestMvu.relations) {
      if (!rel || typeof rel !== 'object') continue;
      pushRelation(
        rel.name,
        [rel.kind, rel.attitude, rel.statusNote].filter(Boolean).join(' · '),
      );
    }
  }
  if (Array.isArray(memoryObj.characterStates)) {
    for (const st of memoryObj.characterStates as Array<Record<string, unknown>>) {
      if (!st || typeof st !== 'object' || st.isMc) continue;
      pushRelation(
        st.name,
        [st.location, st.status, st.mood].filter(Boolean).join(' · '),
      );
    }
  }

  // 2. Collect key milestones & context
  const sections: string[] = [];
  const worldLabel = [
    mcHints.worldName || 'Phiên trước',
    cleanTextForInheritedHistory(worldObj.genreLabel || worldObj.genre, 50),
  ]
    .filter(Boolean)
    .join(' · ');
  sections.push(
    `Nguồn save: ${fileName} (${worldLabel}${compactTurns.length > 0 ? ` · ${compactTurns.length} lượt` : ''}).`,
  );

  const mcLineParts = [
    mcHints.name ? `Nhân vật chính: ${mcHints.name}` : '',
    mcHints.ign ? `IGN cũ: ${mcHints.ign}` : '',
    latestEidolon?.currentClass ? `Nghề cũ: ${cleanTextForInheritedHistory(latestEidolon.currentClass, 80)}` : '',
    mcHints.level ? `Lv.${mcHints.level}` : '',
    mcHints.realCity || mcHints.realCountry
      ? `Đời thực: ${[mcHints.realCity, mcHints.realCountry].filter(Boolean).join(', ')}`
      : '',
    mcHints.startingCash ? `Tài chính đời thực: ${mcHints.startingCash}` : '',
    latestEidolon?.gold ? `Tiền game cũ: ${cleanTextForInheritedHistory(latestEidolon.gold, 50)}` : '',
    latestEidolon?.guildName && !/chưa gia nhập/i.test(latestEidolon.guildName)
      ? `Công hội cũ: ${cleanTextForInheritedHistory(latestEidolon.guildName, 60)}`
      : '',
  ].filter(Boolean);
  if (mcLineParts.length > 0) {
    sections.push(`Tình trạng chính: ${mcLineParts.join(' | ')}.`);
  }

  const entitiesNote = cleanTextForInheritedHistory(contextObj.entitiesNote, 360);
  if (entitiesNote) {
    sections.push(`Bối cảnh & thực thể cốt lõi: ${entitiesNote}`);
  }

  const rollingSummary = cleanTextForInheritedHistory(memoryObj.rollingSummary, 520);
  if (rollingSummary) {
    sections.push(`Tóm tắt diễn biến trước đó: ${rollingSummary}`);
  }

  if (Array.isArray(memoryObj.entries)) {
    const pinnedEntries = (memoryObj.entries as Array<Record<string, unknown>>)
      .filter((e) => e && typeof e === 'object' && (e.pinned || e.category === 'timeline' || e.category === 'event'))
      .slice(-5)
      .map((e) => {
        const t = cleanTextForInheritedHistory(e.title, 70);
        const c = cleanTextForInheritedHistory(e.content, 160);
        return t && c ? `• ${t}: ${c}` : c ? `• ${c}` : '';
      })
      .filter(Boolean);
    if (pinnedEntries.length > 0) {
      sections.push(`Các mốc ghi nhớ quan trọng:\n${pinnedEntries.join('\n')}`);
    }
  }

  // Extract concise recent story beats if rollingSummary was empty or short
  if (compactTurns.length > 0) {
    const pickedIndices = new Set<number>([0]);
    for (let i = Math.max(0, compactTurns.length - 3); i < compactTurns.length; i++) {
      pickedIndices.add(i);
    }
    const turnBeats = Array.from(pickedIndices)
      .sort((a, b) => a - b)
      .map((idx) => {
        const t = compactTurns[idx];
        const snippet = cleanTextForInheritedHistory(t?.assistant || t?.user, 190);
        return snippet ? `• Trang ${idx + 1}: ${snippet}` : '';
      })
      .filter(Boolean);
    if (turnBeats.length > 0) {
      sections.push(`Dấu mốc gần nhất từ save cũ:\n${turnBeats.join('\n')}`);
    }
  }

  if (relationLines.length > 0) {
    sections.push(`Nhân vật & mối quan hệ cốt lõi:\n${relationLines.map((r) => `• ${r}`).join('\n')}`);
  }

  if (Array.isArray(latestEidolon?.quests) && latestEidolon.quests.length > 0) {
    const qLines = latestEidolon.quests
      .slice(0, 4)
      .map((q) => {
        const title = cleanTextForInheritedHistory(q.title, 80);
        const status = cleanTextForInheritedHistory(q.status, 30);
        return title ? `${title}${status ? ` (${status})` : ''}` : '';
      })
      .filter(Boolean);
    if (qLines.length > 0) {
      sections.push(`Nhiệm vụ / tuyến việc đang dang dở: ${qLines.join('; ')}.`);
    }
  }

  const summaryText = sections.join('\n\n').slice(0, 2800).trim();

  return {
    ok: true,
    data: {
      sourceName: fileName,
      turnCount: compactTurns.length,
      summaryText,
      relations: relationLines,
      mcHints,
    },
  };
}




