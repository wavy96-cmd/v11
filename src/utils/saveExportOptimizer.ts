import type {
  CharacterPortrait,
  PlayerInfo,
  SaveSlot,
  ShowbizPhoneState,
  Turn,
  WorldGenreId,
  WorldInfo,
} from '../types/ark';
import { ATTACHED_IMAGE_RETENTION_PAGES } from './mediaMemoryManager';

export type SaveExportMode = 'full' | 'optimized';

export interface SaveExportStats {
  mode: SaveExportMode;
  scope: 'save' | 'backup';
  fileName: string;
  rawBytes: number;
  finalBytes: number;
  savedBytes: number;
  savedPercent: number;
  compressedImages: number;
  trimmedDraftFields: number;
}

export interface SaveSizeEstimate {
  fullBytes: number;
  optimizedBytes: number;
  savedBytes: number;
  savedPercent: number;
  inlineImageCount: number;
  inlineImageBytes: number;
}

export interface OptimizeSaveOptions {
  /** Minimum data-URL character length before attempting canvas recompression. */
  minImageCharsToCompress?: number;
  /** Optional custom compressor (useful for tests or custom environments). */
  imageCompressor?: (
    dataUrl: string,
    maxDimension: number,
    quality: number,
  ) => Promise<string>;
}

const DATA_IMAGE_PREFIX = 'data:image/';
const DEFAULT_MIN_IMAGE_CHARS = 32_000;

export function formatSaveFileSize(bytes: number): string {
  const safe = Number.isFinite(bytes) && bytes > 0 ? bytes : 0;
  if (safe >= 1024 * 1024) {
    return `${(safe / (1024 * 1024)).toFixed(2)} MB`;
  }
  if (safe >= 1024) {
    return `${Math.max(1, Math.round(safe / 1024))} KB`;
  }
  return `${Math.max(0, Math.round(safe))} B`;
}

export function measureUtf8Bytes(text: string): number {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(text).length;
  }
  return text.length;
}

/**
 * Reconciles optimizer stats with actual Blob download byte count
 * so both Save and Full Backup exports report identical, accurate metrics.
 */
export function finalizeExportDownloadStats(
  baseStats: SaveExportStats,
  downloadedBytes: number,
): SaveExportStats {
  const finalBytes = downloadedBytes || baseStats.finalBytes;
  const savedBytes = Math.max(0, baseStats.rawBytes - finalBytes);
  const savedPercent =
    baseStats.rawBytes > 0
      ? Math.min(99, Math.round((savedBytes / baseStats.rawBytes) * 100))
      : 0;
  return {
    ...baseStats,
    finalBytes,
    savedBytes,
    savedPercent,
  };
}

const WORLD_GENRE_FILENAME_LABELS: Readonly<Record<WorldGenreId, string>> =
  Object.freeze({
    slice_of_life: 'Doi-Thuong',
    different_life: 'Cuoc-Doi-Khac-Biet',
    showbiz: 'Showbiz-Hien-Dai',
    football: 'EA-FC-Bong-Da',
    webnovel: 'Khoi-Diem-Van-Hoc-Mang',
    tycoon: 'Thuong-Chien-Tai-Phiet',
    tycoon_cashback: 'Than-Hao-Hoan-Tien',
    sandbox_god: 'Sang-The-Than-Minh',
    beast_tamer: 'Ngu-Thu',
    real_world_sim: 'Mo-Phong-Thuc-Te',
    huang_tian_hou_thu: 'Hoang-Thien-Hau-Tho',
    eidolon_vrmmo: 'EIDOLON-Royal-Road',
    xianxia_vrmmo: 'Thai-So-Linh-Gioi',
    kairo_studio: 'Kairo-Studio',
    hong_kong: 'Giang-Ho-Hong-Kong',
    esports: 'Esports-Chuyen-Nghiep',
    hunter_jujutsu: 'Hunter-Jujutsu',
    court_intrigue: 'Cung-Dau',
    dong_kinh: 'Dong-Kinh-Mong-Hoa-Luc',
    ancient: 'Kiem-Hiep',
    xianxia: 'Tu-Tien',
    xuanhuan: 'Huyen-Huyen',
    one_piece: 'One-Piece',
    pokemon: 'Pokemon',
    apocalypse: 'Tan-The',
    urban: 'Do-Thi',
    fantasy: 'Fantasy',
    scifi: 'Sci-Fi',
  });

const GENERIC_WORLD_NAME_KEYS = new Set([
  'chua-dat-ten',
  'mac-dinh',
  'default',
  'untitled',
  'world',
  'the-gioi',
]);

/**
 * Chuẩn hóa một đoạn tên file thân thiện (bỏ dấu tiếng Việt, giữ chữ cái/số/dấu gạch ngang gọn gàng,
 * loại bỏ ký tự đặc biệt gây lỗi tên file trên Windows / macOS / iOS / Android).
 */
export function sanitizeFriendlyFileNameSegment(
  raw?: string | null,
  fallback = 'Save',
  maxLength = 42,
): string {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return fallback;

  let candidate = trimmed;
  if (candidate.length > maxLength) {
    const primaryPart = candidate.split(/\s*[·—|]\s*/)[0]?.trim() || '';
    if (primaryPart.length >= 4) {
      candidate = primaryPart;
    }
  }

  const normalized = candidate
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^A-Za-z0-9]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '');

  if (!normalized) return fallback;
  if (normalized.length <= maxLength) return normalized;

  const sliced = normalized.slice(0, maxLength);
  const lastDash = sliced.lastIndexOf('-');
  const tidy =
    lastDash >= Math.floor(maxLength * 0.55)
      ? sliced.slice(0, lastDash)
      : sliced;
  return tidy.replace(/-+$/g, '') || fallback;
}

export function formatSaveDateStamp(date: Date = new Date()): string {
  const pad2 = (n: number) => String(n).padStart(2, '0');
  return `${pad2(date.getDate())}-${pad2(date.getMonth() + 1)}-${date.getFullYear()}`;
}

export interface FriendlySaveFileNameInput {
  world?: Partial<WorldInfo> | null;
  player?: Partial<PlayerInfo> | null;
  slotName?: string | null;
  /** 0-based active page index (for current active session); omitted for saved slots. */
  currentPageIndex?: number | null;
  /** Total turns/pages in this save or slot. */
  totalTurns?: number | null;
  date?: Date;
}

/**
 * Tạo tên file Save / Slot JSON thân thiện:
 * `[Tên Thế Giới hoặc Thể Loại] - [Tên Nhân Vật Chính] - Tr.[Số Trang Hiện Tại] - [Ngày-Tháng-Năm].json`
 */
export function buildFriendlySaveFileName(
  input: FriendlySaveFileNameInput,
): string {
  const rawWorldName = (input.world?.name || '').trim();
  const normalizedWorldCheck = sanitizeFriendlyFileNameSegment(
    rawWorldName,
    '',
    60,
  ).toLowerCase();
  const hasMeaningfulWorldName =
    Boolean(normalizedWorldCheck) &&
    !GENERIC_WORLD_NAME_KEYS.has(normalizedWorldCheck);

  const genreLabelFallback =
    (input.world?.genreLabel || '').trim() ||
    (input.world?.genre
      ? WORLD_GENRE_FILENAME_LABELS[input.world.genre] || ''
      : '');

  const worldSource = hasMeaningfulWorldName
    ? rawWorldName
    : genreLabelFallback || (input.slotName || '').trim() || 'Ark-Lite';

  const worldSegment = sanitizeFriendlyFileNameSegment(
    worldSource,
    'Ark-Lite',
    42,
  );
  const mcSegment = sanitizeFriendlyFileNameSegment(
    input.player?.name,
    'Nhan-Vat',
    32,
  );

  const totalTurns = Math.max(0, Math.floor(Number(input.totalTurns) || 0));
  let pageNumber = totalTurns;
  if (
    totalTurns > 0 &&
    typeof input.currentPageIndex === 'number' &&
    Number.isFinite(input.currentPageIndex)
  ) {
    pageNumber = Math.min(
      totalTurns,
      Math.max(1, Math.floor(input.currentPageIndex) + 1),
    );
  }

  const dateStamp = formatSaveDateStamp(input.date);
  return `${worldSegment} - ${mcSegment} - Tr.${pageNumber} - ${dateStamp}.json`;
}

/**
 * Tạo tên file sao lưu toàn bộ: `ArkLite-FullBackup-[Ngày-Tháng-Năm].json`
 */
export function buildFriendlyFullBackupFileName(
  date: Date = new Date(),
): string {
  return `ArkLite-FullBackup-${formatSaveDateStamp(date)}.json`;
}

export function formatExportBannerMessage(stats: SaveExportStats): string {
  const scopeLabel = stats.scope === 'backup' ? 'Full Backup' : 'Save';
  const nameSuffix = stats.fileName ? ` "${stats.fileName}"` : '';
  if (stats.mode === 'optimized') {
    const imgNote =
      stats.compressedImages > 0 ? `, nén ${stats.compressedImages} ảnh` : '';
    return stats.savedPercent > 0
      ? `Đã xuất ${scopeLabel} tối ưu${nameSuffix} (${formatSaveFileSize(stats.rawBytes)} → ${formatSaveFileSize(stats.finalBytes)}, giảm ${stats.savedPercent}%${imgNote}).`
      : `Đã xuất ${scopeLabel} tối ưu${nameSuffix} (${formatSaveFileSize(stats.finalBytes)}).`;
  }
  return stats.scope === 'backup'
    ? `Đã tải file Backup đầy đủ${nameSuffix} (${formatSaveFileSize(stats.finalBytes)}) an toàn về máy!`
    : `Đã tải file Save đầy đủ${nameSuffix} (${formatSaveFileSize(stats.finalBytes)}) kèm trí nhớ dài hạn.`;
}

function isCompressibleDataImageUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  if (!value.startsWith(DATA_IMAGE_PREFIX)) return false;
  if (value.startsWith('data:image/svg+xml')) return false;
  return true;
}

/**
 * Downscales and re-encodes an inline base64 data URL image via <canvas>
 * for lightweight Save JSON export. Never inflates size and fails safely.
 */
export async function compressDataUrlForLiteExport(
  dataUrl: string,
  maxDimension: number,
  quality: number,
  minCharsToCompress = DEFAULT_MIN_IMAGE_CHARS,
): Promise<string> {
  if (!isCompressibleDataImageUrl(dataUrl)) return dataUrl;
  if (dataUrl.length < minCharsToCompress) return dataUrl;
  if (typeof document === 'undefined' || typeof Image === 'undefined') {
    return dataUrl;
  }

  return new Promise<string>((resolve) => {
    const img = new Image();
    let settled = false;
    const finish = (result: string) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };

    const timer = setTimeout(() => finish(dataUrl), 4500);

    img.onload = () => {
      clearTimeout(timer);
      try {
        const srcW = img.naturalWidth || img.width || 0;
        const srcH = img.naturalHeight || img.height || 0;
        if (!srcW || !srcH) {
          finish(dataUrl);
          return;
        }
        const longest = Math.max(srcW, srcH);
        const scale = longest > maxDimension ? maxDimension / longest : 1;
        const dstW = Math.max(1, Math.round(srcW * scale));
        const dstH = Math.max(1, Math.round(srcH * scale));

        const canvas = document.createElement('canvas');
        canvas.width = dstW;
        canvas.height = dstH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          finish(dataUrl);
          return;
        }
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, dstW, dstH);

        let best = dataUrl;
        try {
          const webp = canvas.toDataURL('image/webp', quality);
          if (
            webp.startsWith('data:image/webp') &&
            webp.length < best.length
          ) {
            best = webp;
          }
        } catch {
          // ignore unsupported webp
        }

        try {
          const jpeg = canvas.toDataURL('image/jpeg', quality);
          if (
            jpeg.startsWith('data:image/jpeg') &&
            jpeg.length < best.length
          ) {
            best = jpeg;
          }
        } catch {
          // ignore
        }

        finish(best);
      } catch {
        finish(dataUrl);
      }
    };

    img.onerror = () => {
      clearTimeout(timer);
      finish(dataUrl);
    };

    img.src = dataUrl;
  });
}

interface OptimizeContext {
  minImageChars: number;
  compressor: (
    dataUrl: string,
    maxDimension: number,
    quality: number,
  ) => Promise<string>;
  cache: Map<string, string>;
  compressedImages: number;
  trimmedDraftFields: number;
}

async function compressImageField(
  value: unknown,
  maxDimension: number,
  quality: number,
  ctx: OptimizeContext,
): Promise<string | undefined> {
  if (typeof value !== 'string' || !value) return undefined;
  if (
    !isCompressibleDataImageUrl(value) ||
    value.length < ctx.minImageChars
  ) {
    return value;
  }
  const cacheKey = `${maxDimension}|${quality}|${value.length}|${value.slice(0, 64)}|${value.slice(-32)}`;
  const cached = ctx.cache.get(cacheKey);
  if (cached !== undefined) {
    if (cached.length < value.length) {
      ctx.compressedImages += 1;
    }
    return cached;
  }

  const next = await ctx.compressor(value, maxDimension, quality);
  const chosen = next && next.length < value.length ? next : value;
  ctx.cache.set(cacheKey, chosen);
  if (chosen.length < value.length) {
    ctx.compressedImages += 1;
  }
  return chosen;
}

async function optimizeTurnForLiteExport(
  rawTurn: unknown,
  ctx: OptimizeContext,
  turnIndex?: number,
  totalTurns?: number,
): Promise<Record<string, unknown>> {
  if (!rawTurn || typeof rawTurn !== 'object') {
    return {};
  }
  const src = rawTurn as Record<string, unknown>;
  const out: Record<string, unknown> = { ...src };

  // Strip redundant rawAssistant prose when assistant already holds final story text
  if (
    typeof out.rawAssistant === 'string' &&
    typeof out.assistant === 'string' &&
    out.assistant.trim().length > 0
  ) {
    delete out.rawAssistant;
    ctx.trimmedDraftFields += 1;
  }

  // Strip regenerable beat image prompt drafts
  if ('storyImagePrompts' in out) {
    delete out.storyImagePrompts;
    ctx.trimmedDraftFields += 1;
  }

  // Trim verbose regenerable single-turn image generation prompt
  if (
    typeof out.storyImagePrompt === 'string' &&
    out.storyImagePrompt.length > 180
  ) {
    delete out.storyImagePrompt;
    ctx.trimmedDraftFields += 1;
  }

  // Auto-prune user-attached chat images on turns older than the latest 3 pages
  // (AI long-term memory & story text already preserve what happened in those images)
  const isBeyondAttachedRetention =
    typeof turnIndex === 'number' &&
    typeof totalTurns === 'number' &&
    totalTurns > ATTACHED_IMAGE_RETENTION_PAGES &&
    turnIndex < totalTurns - ATTACHED_IMAGE_RETENTION_PAGES;

  if (isBeyondAttachedRetention) {
    const oldListCount = Array.isArray(out.imageList)
      ? out.imageList.filter((x) => typeof x === 'string' && x.trim().length > 0)
          .length
      : 0;
    const oldSingleCount =
      oldListCount === 0 &&
      typeof out.imageData === 'string' &&
      out.imageData.trim().length > 0
        ? 1
        : 0;
    const prunedCount = oldListCount + oldSingleCount;
    if (prunedCount > 0) {
      delete out.imageData;
      delete out.imageList;
      out.attachedImageClearedCount =
        (typeof out.attachedImageClearedCount === 'number'
          ? out.attachedImageClearedCount
          : 0) + prunedCount;
      ctx.trimmedDraftFields += prunedCount;
    }
  }

  // Omit empty optional strings
  if (out.imageCaption === '') delete out.imageCaption;
  if (out.imageData === '') delete out.imageData;
  if (out.storyImageData === '') delete out.storyImageData;

  if (typeof out.storyImageData === 'string' && out.storyImageData) {
    const compressed = await compressImageField(out.storyImageData, 640, 0.66, ctx);
    if (compressed) out.storyImageData = compressed;
  }

  if (typeof out.imageData === 'string' && out.imageData) {
    const compressed = await compressImageField(out.imageData, 640, 0.66, ctx);
    if (compressed) out.imageData = compressed;
  }

  if (Array.isArray(out.imageList) && out.imageList.length > 0) {
    const nextList: string[] = [];
    for (const item of out.imageList) {
      if (typeof item !== 'string' || !item) continue;
      const compressed = await compressImageField(item, 640, 0.66, ctx);
      if (compressed) nextList.push(compressed);
    }
    if (nextList.length > 0) {
      out.imageList = nextList;
    } else {
      delete out.imageList;
    }
  }

  if (Array.isArray(out.storyImages) && out.storyImages.length > 0) {
    const nextStoryImages: Record<string, unknown>[] = [];
    for (const entry of out.storyImages) {
      if (!entry || typeof entry !== 'object') continue;
      const rec = { ...(entry as Record<string, unknown>) };
      if (typeof rec.prompt === 'string' && rec.prompt.length > 180) {
        delete rec.prompt;
        ctx.trimmedDraftFields += 1;
      }
      if (typeof rec.imageData === 'string' && rec.imageData) {
        const compressed = await compressImageField(rec.imageData, 640, 0.66, ctx);
        if (compressed) rec.imageData = compressed;
      }
      nextStoryImages.push(rec);
    }
    out.storyImages = nextStoryImages;
  }

  return out;
}

async function optimizePortraitBankForLiteExport(
  rawBank: unknown,
  ctx: OptimizeContext,
): Promise<unknown> {
  if (!rawBank || typeof rawBank !== 'object') return rawBank;
  const bank = rawBank as Record<string, unknown>;
  const out: Record<string, unknown> = { ...bank };

  if (Array.isArray(bank.portraits)) {
    const nextPortraits: Record<string, unknown>[] = [];
    for (const item of bank.portraits) {
      if (!item || typeof item !== 'object') continue;
      const p = { ...(item as Record<string, unknown>) };

      // Strip internal debug comparison logs (narrative profile & relationships stay 100% intact)
      if ('lastReferenceComparison' in p) {
        delete p.lastReferenceComparison;
        ctx.trimmedDraftFields += 1;
      }
      if ('appliedComparisonPatch' in p) {
        delete p.appliedComparisonPatch;
        ctx.trimmedDraftFields += 1;
      }
      if (typeof p.lastPrompt === 'string' && p.lastPrompt.length > 220) {
        delete p.lastPrompt;
        ctx.trimmedDraftFields += 1;
      }

      const rawImg = typeof p.imageData === 'string' ? p.imageData : '';
      const rawRef =
        typeof p.referenceImageData === 'string' ? p.referenceImageData : '';

      if (rawImg) {
        const compressed = await compressImageField(rawImg, 360, 0.68, ctx);
        if (compressed) p.imageData = compressed;
      }

      if (rawRef) {
        if (rawImg && rawRef === rawImg) {
          // Avoid storing exact duplicate base64 twice
          delete p.referenceImageData;
          ctx.trimmedDraftFields += 1;
        } else {
          const compressedRef = await compressImageField(
            rawRef,
            320,
            0.58,
            ctx,
          );
          if (compressedRef) p.referenceImageData = compressedRef;
        }
      }

      nextPortraits.push(p);
    }
    out.portraits = nextPortraits;
  }

  return out;
}

async function optimizeShowbizPhoneForLiteExport(
  rawPhone: unknown,
  ctx: OptimizeContext,
): Promise<unknown> {
  if (!rawPhone || typeof rawPhone !== 'object') return rawPhone;
  const phone = rawPhone as Record<string, unknown>;
  const out: Record<string, unknown> = { ...phone };

  // Keep 100% of contacts, dmThreads, groups, posts, customDisplayName, customHandle,
  // wallpaper settings, and economy (Billboard, Melon, Market assets/holdings, Bank & Business).
  // Only compress oversized inline data:image/* payloads.
  if (Array.isArray(phone.contacts)) {
    const nextContacts: unknown[] = [];
    for (const c of phone.contacts) {
      if (!c || typeof c !== 'object') {
        nextContacts.push(c);
        continue;
      }
      const rec = { ...(c as Record<string, unknown>) };
      if (typeof rec.avatarData === 'string' && rec.avatarData) {
        const compressed = await compressImageField(
          rec.avatarData,
          200,
          0.66,
          ctx,
        );
        if (compressed) rec.avatarData = compressed;
      }
      nextContacts.push(rec);
    }
    out.contacts = nextContacts;
  }

  if (Array.isArray(phone.posts)) {
    const nextPosts: unknown[] = [];
    for (const post of phone.posts) {
      if (!post || typeof post !== 'object') {
        nextPosts.push(post);
        continue;
      }
      const rec = { ...(post as Record<string, unknown>) };
      if (typeof rec.imageData === 'string' && rec.imageData) {
        const compressed = await compressImageField(
          rec.imageData,
          640,
          0.66,
          ctx,
        );
        if (compressed) rec.imageData = compressed;
      }
      nextPosts.push(rec);
    }
    out.posts = nextPosts;
  }

  if (phone.wallpaper && typeof phone.wallpaper === 'object') {
    const wp = { ...(phone.wallpaper as Record<string, unknown>) };
    if (typeof wp.customImageData === 'string' && wp.customImageData) {
      const compressed = await compressImageField(
        wp.customImageData,
        720,
        0.66,
        ctx,
      );
      if (compressed) wp.customImageData = compressed;
    }
    out.wallpaper = wp;
  }

  // Keep 100% of Main's music releases, fan comments, and small cover avatars (never stripped!)
  if (Array.isArray(phone.musicReleases)) {
    const nextReleases: unknown[] = [];
    for (const rel of phone.musicReleases) {
      if (!rel || typeof rel !== 'object') {
        nextReleases.push(rel);
        continue;
      }
      const rec = { ...(rel as Record<string, unknown>) };
      if (typeof rec.coverAvatarData === 'string' && rec.coverAvatarData) {
        const compressed = await compressImageField(
          rec.coverAvatarData,
          200,
          0.72,
          ctx,
        );
        if (compressed) rec.coverAvatarData = compressed;
      }
      nextReleases.push(rec);
    }
    out.musicReleases = nextReleases;
  }

  if (Array.isArray(phone.trendingVideos)) {
    const nextTrending: unknown[] = [];
    for (const item of phone.trendingVideos) {
      if (!item || typeof item !== 'object') {
        nextTrending.push(item);
        continue;
      }
      const rec = { ...(item as Record<string, unknown>) };
      if (typeof rec.thumbnailData === 'string' && rec.thumbnailData) {
        const compressed = await compressImageField(
          rec.thumbnailData,
          360,
          0.66,
          ctx,
        );
        if (compressed) rec.thumbnailData = compressed;
      }
      nextTrending.push(rec);
    }
    out.trendingVideos = nextTrending;
  }

  if (Array.isArray(phone.newsArticles)) {
    const nextNews: unknown[] = [];
    for (const art of phone.newsArticles) {
      if (!art || typeof art !== 'object') {
        nextNews.push(art);
        continue;
      }
      const rec = { ...(art as Record<string, unknown>) };
      if (typeof rec.thumbnailData === 'string' && rec.thumbnailData) {
        const compressed = await compressImageField(
          rec.thumbnailData,
          420,
          0.66,
          ctx,
        );
        if (compressed) rec.thumbnailData = compressed;
      }
      nextNews.push(rec);
    }
    out.newsArticles = nextNews;
  }

  return out;
}

function optimizeStoryImageConfigForLiteExport(
  rawStoryImage: unknown,
  ctx: OptimizeContext,
): unknown {
  if (!rawStoryImage || typeof rawStoryImage !== 'object') return rawStoryImage;
  const cfg = { ...(rawStoryImage as Record<string, unknown>) };
  // Style preview sample images are purely UI preview references (kept locally in vault)
  if (
    cfg.sampleImages &&
    typeof cfg.sampleImages === 'object' &&
    Object.keys(cfg.sampleImages as Record<string, unknown>).length > 0
  ) {
    cfg.sampleImages = {};
    ctx.trimmedDraftFields += 1;
  }
  return cfg;
}

async function optimizeCompanionsForLiteExport(
  rawCompanions: unknown,
  ctx: OptimizeContext,
): Promise<unknown> {
  if (!Array.isArray(rawCompanions)) return rawCompanions;
  const next: unknown[] = [];
  for (const item of rawCompanions) {
    if (!item || typeof item !== 'object') {
      next.push(item);
      continue;
    }
    const rec = { ...(item as Record<string, unknown>) };
    if (typeof rec.avatarData === 'string' && rec.avatarData) {
      const compressed = await compressImageField(
        rec.avatarData,
        320,
        0.66,
        ctx,
      );
      if (compressed) rec.avatarData = compressed;
    }
    next.push(rec);
  }
  return next;
}

async function optimizeSlotForLiteExport(
  rawSlot: unknown,
  ctx: OptimizeContext,
): Promise<unknown> {
  if (!rawSlot || typeof rawSlot !== 'object') return rawSlot;
  const slot = { ...(rawSlot as Record<string, unknown>) };

  if (Array.isArray(slot.turns)) {
    const nextTurns: Record<string, unknown>[] = [];
    const total = slot.turns.length;
    for (let idx = 0; idx < total; idx += 1) {
      nextTurns.push(
        await optimizeTurnForLiteExport(slot.turns[idx], ctx, idx, total),
      );
    }
    slot.turns = nextTurns;
  }

  if (slot.portraitBank) {
    slot.portraitBank = await optimizePortraitBankForLiteExport(
      slot.portraitBank,
      ctx,
    );
  }

  if (slot.showbizPhone) {
    slot.showbizPhone = await optimizeShowbizPhoneForLiteExport(
      slot.showbizPhone,
      ctx,
    );
  }

  if (slot.companionSnapshot && typeof slot.companionSnapshot === 'object') {
    const comp = { ...(slot.companionSnapshot as Record<string, unknown>) };
    if (typeof comp.avatarData === 'string' && comp.avatarData) {
      const compressed = await compressImageField(
        comp.avatarData,
        320,
        0.66,
        ctx,
      );
      if (compressed) comp.avatarData = compressed;
    }
    slot.companionSnapshot = comp;
  }

  return slot;
}

/**
 * Optimizes a Save or Full Backup payload for compact mobile export while preserving
 * 100% of storyline, player/world, NPCs & relationships, long-term memory, cultivation,
 * Showbiz Phone (contacts/DM/groups/posts/wallpaper/charts/market/bank), and backward
 * compatibility with `applyImportedJsonText`.
 */
export async function optimizeSavePayloadForExport<
  T extends Record<string, unknown>,
>(
  rawPayload: T,
  scope: 'save' | 'backup',
  fileName: string,
  options?: OptimizeSaveOptions,
): Promise<{ payload: Record<string, unknown>; stats: SaveExportStats }> {
  const rawBytes = measureUtf8Bytes(JSON.stringify(rawPayload, null, 2));

  const ctx: OptimizeContext = {
    minImageChars: options?.minImageCharsToCompress ?? DEFAULT_MIN_IMAGE_CHARS,
    compressor:
      options?.imageCompressor ||
      ((url, maxDim, q) =>
        compressDataUrlForLiteExport(
          url,
          maxDim,
          q,
          options?.minImageCharsToCompress ?? DEFAULT_MIN_IMAGE_CHARS,
        )),
    cache: new Map<string, string>(),
    compressedImages: 0,
    trimmedDraftFields: 0,
  };

  const out: Record<string, unknown> = { ...rawPayload };

  // Drop duplicate savedState.turns mirror when top-level turns already exists
  if (Array.isArray(out.turns) && out.savedState && typeof out.savedState === 'object') {
    delete out.savedState;
    ctx.trimmedDraftFields += 1;
  }

  if (Array.isArray(out.turns)) {
    const nextTurns: Record<string, unknown>[] = [];
    const total = out.turns.length;
    for (let idx = 0; idx < total; idx += 1) {
      nextTurns.push(
        await optimizeTurnForLiteExport(out.turns[idx], ctx, idx, total),
      );
    }
    out.turns = nextTurns;
  }

  if (out.portraitBank) {
    out.portraitBank = await optimizePortraitBankForLiteExport(
      out.portraitBank,
      ctx,
    );
  }

  if (out.showbizPhone) {
    out.showbizPhone = await optimizeShowbizPhoneForLiteExport(
      out.showbizPhone,
      ctx,
    );
  }

  if (out.storyImage) {
    out.storyImage = optimizeStoryImageConfigForLiteExport(out.storyImage, ctx);
  }

  if (typeof out.lobbyBgDataUrl === 'string' && out.lobbyBgDataUrl) {
    const compressed = await compressImageField(
      out.lobbyBgDataUrl,
      720,
      0.64,
      ctx,
    );
    if (compressed) out.lobbyBgDataUrl = compressed;
  }

  if (Array.isArray(out.companions)) {
    out.companions = await optimizeCompanionsForLiteExport(out.companions, ctx);
  }

  if (Array.isArray(out.slots)) {
    const nextSlots: unknown[] = [];
    for (const s of out.slots) {
      nextSlots.push(await optimizeSlotForLiteExport(s, ctx));
    }
    out.slots = nextSlots;
  }

  if (out.companionStories && typeof out.companionStories === 'object') {
    const nextStories: Record<string, unknown[]> = {};
    for (const [cid, list] of Object.entries(
      out.companionStories as Record<string, unknown>,
    )) {
      if (!Array.isArray(list)) continue;
      const nextList: Record<string, unknown>[] = [];
      const total = list.length;
      for (let idx = 0; idx < total; idx += 1) {
        nextList.push(
          await optimizeTurnForLiteExport(list[idx], ctx, idx, total),
        );
      }
      nextStories[cid] = nextList;
    }
    out.companionStories = nextStories;
  }

  if (out.companionPortraits && typeof out.companionPortraits === 'object') {
    const nextPortraits: Record<string, unknown> = {};
    for (const [cid, bank] of Object.entries(
      out.companionPortraits as Record<string, unknown>,
    )) {
      nextPortraits[cid] = await optimizePortraitBankForLiteExport(bank, ctx);
    }
    out.companionPortraits = nextPortraits;
  }

  if (out.companionPhones && typeof out.companionPhones === 'object') {
    const nextPhones: Record<string, unknown> = {};
    for (const [cid, phone] of Object.entries(
      out.companionPhones as Record<string, unknown>,
    )) {
      nextPhones[cid] = await optimizeShowbizPhoneForLiteExport(phone, ctx);
    }
    out.companionPhones = nextPhones;
  }

  out._exportMeta = {
    mode: 'optimized',
    version: 1,
    exportedAt: new Date().toISOString(),
  };

  const finalBytes = measureUtf8Bytes(JSON.stringify(out));
  const savedBytes = Math.max(0, rawBytes - finalBytes);
  const savedPercent =
    rawBytes > 0 ? Math.min(99, Math.round((savedBytes / rawBytes) * 100)) : 0;

  return {
    payload: out,
    stats: {
      mode: 'optimized',
      scope,
      fileName,
      rawBytes,
      finalBytes,
      savedBytes,
      savedPercent,
      compressedImages: ctx.compressedImages,
      trimmedDraftFields: ctx.trimmedDraftFields,
    },
  };
}

/**
 * Fast synchronous size estimate for current save (Full vs Optimized)
 * so users see expected file size reduction before exporting.
 */
export function estimateCurrentSaveExportSizes(input: {
  turns: Turn[];
  portraits: CharacterPortrait[];
  showbizPhone?: ShowbizPhoneState;
  slots?: SaveSlot[];
}): SaveSizeEstimate {
  let turnsTextBytes = 0;
  let turnsRawAssistantBytes = 0;
  let turnsInlineImageBytes = 0;
  let inlineImageCount = 0;
  let otherInlineImageBytes = 0;
  let otherTextBytes = 14_000; // base config, player, world, context, preset overhead

  const countImg = (val: unknown, isTurnImg: boolean) => {
    if (!isCompressibleDataImageUrl(val)) return;
    inlineImageCount += 1;
    if (isTurnImg) {
      turnsInlineImageBytes += val.length;
    } else {
      otherInlineImageBytes += val.length;
    }
  };

  const turnsArr = input.turns || [];
  const attachedCutoff = Math.max(
    0,
    turnsArr.length - ATTACHED_IMAGE_RETENTION_PAGES,
  );
  for (let idx = 0; idx < turnsArr.length; idx += 1) {
    const t = turnsArr[idx];
    turnsTextBytes +=
      ((t.user?.length || 0) + (t.assistant?.length || 0)) * 1.35 + 220;
    const rawAny = t as unknown as Record<string, unknown>;
    if (
      typeof rawAny.rawAssistant === 'string' &&
      rawAny.rawAssistant.length > 0
    ) {
      turnsRawAssistantBytes += rawAny.rawAssistant.length * 1.35;
    }
    countImg(t.storyImageData, true);
    if (idx >= attachedCutoff) {
      if (Array.isArray(t.imageList) && t.imageList.length > 0) {
        for (const src of t.imageList) countImg(src, true);
      } else {
        countImg(t.imageData, true);
      }
    }
    if (Array.isArray(t.storyImages)) {
      for (const si of t.storyImages) {
        countImg(si?.imageData, true);
      }
    }
  }

  for (const p of input.portraits || []) {
    otherTextBytes +=
      ((p.name?.length || 0) +
        (p.appearance?.length || 0) +
        (p.personality?.length || 0) +
        (p.relationships?.length || 0)) *
        1.35 +
      420;
    countImg(p.imageData, false);
    const pAny = p as unknown as Record<string, unknown>;
    countImg(pAny.referenceImageData, false);
  }

  if (input.showbizPhone) {
    const phone = input.showbizPhone;
    otherTextBytes +=
      (phone.contacts?.length || 0) * 320 +
      (phone.posts?.length || 0) * 520 +
      (phone.groups?.length || 0) * 420 +
      Object.values(phone.dmThreads || {}).reduce(
        (acc, list) => acc + (list?.length || 0) * 180,
        0,
      ) +
      4_500;
    for (const c of phone.contacts || []) {
      countImg(c.avatarData, false);
    }
    for (const post of phone.posts || []) {
      countImg(post.imageData, false);
    }
    for (const rel of phone.musicReleases || []) {
      otherTextBytes += 380 + (rel.comments?.length || 0) * 160;
      countImg(rel.coverAvatarData, false);
    }
    for (const tr of phone.trendingVideos || []) {
      otherTextBytes += 340;
      countImg(tr.thumbnailData, false);
    }
    for (const art of phone.newsArticles || []) {
      otherTextBytes += 720;
      countImg(art.thumbnailData, false);
    }
    countImg(phone.wallpaper?.customImageData, false);
  }

  const inlineImageBytes = turnsInlineImageBytes + otherInlineImageBytes;

  // Full export includes pretty-print indentation (~18% on JSON text) AND duplicate savedState.turns mirror
  const turnBlockFull =
    (turnsTextBytes + turnsRawAssistantBytes) * 1.18 + turnsInlineImageBytes;
  const fullBytes = Math.max(
    4_096,
    Math.round(
      turnBlockFull * 2 + // turns + savedState.turns duplicate in full export
        otherTextBytes * 1.18 +
        otherInlineImageBytes,
    ),
  );

  // Optimized export removes duplicate savedState, strips rawAssistant, minifies JSON,
  // and compresses oversized inline images (~26% typical footprint after WebP/JPEG downscale)
  const estimatedCompressedImages =
    inlineImageBytes > 0
      ? Math.round(
          Math.min(
            inlineImageBytes,
            inlineImageBytes * 0.28 + inlineImageCount * 14_000,
          ),
        )
      : 0;
  const optimizedBytes = Math.max(
    2_048,
    Math.min(
      fullBytes,
      Math.round(turnsTextBytes + otherTextBytes + estimatedCompressedImages),
    ),
  );

  const savedBytes = Math.max(0, fullBytes - optimizedBytes);
  const savedPercent =
    fullBytes > 0 ? Math.min(95, Math.round((savedBytes / fullBytes) * 100)) : 0;

  return {
    fullBytes,
    optimizedBytes,
    savedBytes,
    savedPercent,
    inlineImageCount,
    inlineImageBytes,
  };
}
