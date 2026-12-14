import type {
  ArkState,
  ShowbizCelebrityRelationshipRecord,
  ShowbizCreatorStats,
  ShowbizFanCommentTone,
  ShowbizMusicComment,
  ShowbizMusicCommentReply,
  ShowbizMusicRelease,
  ShowbizMusicReleaseType,
  ShowbizNewsArticle,
  ShowbizNewsCategory,
  ShowbizPhoneComment,
  ShowbizPhonePost,
  ShowbizPhoneState,
  ShowbizRegionId,
  ShowbizTrendingCategory,
  ShowbizTrendingItem,
  ShowbizYoutubeChannelEntry,
} from '../types/ark';
import { hasImageGeneratorConfigured } from '../types/ark';
import {
  callAiJsonOrTextDetailed,
  requestComfyUiImage,
  requestCustomImage,
  requestLatentImage,
  requestSeedreamImage,
  stripStoryPlanningAndMeta,
} from './api';
import {
  importExternalAvatarFromFile,
  resolveAvatarSourceForStorage,
} from './avatarUpload';
import {
  isShowbizStrictNonRealPersonName,
  lookupKnownCelebrityProfile,
  normalizeCharacterKey,
} from './characterUtils';
import { formatCompactCountDot } from './currencyFormat';
import {
  buildShowbizPhoneEffectiveState,
  buildShowbizProtectedMainKeys,
  buildShowbizWorkTitleKeys,
  getShowbizMcProfile,
  isJunkShowbizSocialAuthor,
  lookupRealWorldCelebrityFollowers,
  makeShowbizHandle,
  resolveShowbizPhoneRuntimeSummary,
} from './showbizPhone';
import {
  formatGenreContextCue,
  pickGenreAudienceReaction,
  resolveMusicGenreProfile,
} from './showbizMusicGenres';
import {
  analyzeReleaseLyrics,
  buildRegionYoutubeTop100Seeds,
  evaluateSubMilestoneStatus,
  getShowbizRegionMeta,
  isForeignCreatorForRegion,
  normalizeStartingStats,
  resolveShowbizRegion,
  type SubMilestoneStatus,
} from './showbizRegionEngine';
import { formatStoryClock, getStoryClockStamp } from './storyClock';

const SHOWBIZ_BOUNDARY_RULE =
  'RANH GIỚI THỂ LOẠI BẮT BUỘC: Chỉ viết theo bối cảnh đời thường, hiện đại, giải trí, âm nhạc, idol, showbiz, truyền thông. TUYỆT ĐỐI KHÔNG trộn yếu tố tu tiên, kiếm hiệp, cảnh giới, linh khí, tông môn hay hệ thống tu luyện.';

const TRENDING_GRADIENTS = [
  'linear-gradient(135deg, #991b1b 0%, #be123c 48%, #1e1b4b 100%)',
  'linear-gradient(135deg, #1d4ed8 0%, #4338ca 52%, #0f172a 100%)',
  'linear-gradient(135deg, #b45309 0%, #db2777 55%, #1e293b 100%)',
  'linear-gradient(135deg, #0f766e 0%, #0369a1 52%, #0f172a 100%)',
  'linear-gradient(135deg, #6d28d9 0%, #c026d3 52%, #111827 100%)',
  'linear-gradient(135deg, #334155 0%, #1e293b 50%, #020617 100%)',
];

const NEWS_GRADIENTS: Record<ShowbizNewsCategory, string> = {
  drama: 'linear-gradient(135deg, #881337 0%, #be123c 45%, #111827 100%)',
  interview: 'linear-gradient(135deg, #1e3a8a 0%, #0284c7 48%, #0f172a 100%)',
  music: 'linear-gradient(135deg, #581c87 0%, #db2777 50%, #0f172a 100%)',
  fashion: 'linear-gradient(135deg, #78350f 0%, #d97706 48%, #1c1917 100%)',
  industry: 'linear-gradient(135deg, #115e59 0%, #0f766e 48%, #0f172a 100%)',
};

export function formatCompactMediaCount(n?: number): string {
  return formatCompactCountDot(n ?? 0);
}

export function getStoryClockCompactLabel(state: ArkState): string {
  const clock = state.memory?.storyClock;
  if (clock?.initialized) {
    const formatted = formatStoryClock(clock);
    return `${formatted.timeStr} · ${formatted.dateStr}`;
  }
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm} · Hôm nay`;
}

function buildCompactStoryContext(state: ArkState, phone: ShowbizPhoneState): string {
  const mc = getShowbizMcProfile(state);
  const clockLabel = getStoryClockCompactLabel(state);
  const recentTurns = (state.turns || [])
    .slice(-4)
    .map((t, idx) => {
      const u = String(t.user || '').trim().slice(0, 180);
      const a = stripStoryPlanningAndMeta(String(t.assistant || ''))
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 420);
      return `[Lượt gần #${idx + 1}] Hành động: ${u || '(tiếp diễn)'} | Diễn biến: ${a || '(trống)'}`;
    })
    .join('\n');

  const contactsLine = (phone.contacts || [])
    .slice(0, 14)
    .map((c) => `${c.name} (${c.role || 'Showbiz'}${c.relation ? `, ${c.relation}` : ''})`)
    .join('; ');

  const postsLine = (phone.posts || [])
    .slice(0, 8)
    .map(
      (p) =>
        `- ${p.authorName} (${p.authorHandle}${p.isDrama ? ' · DRAMA' : ''}): "${p.content.slice(0, 140)}" [♥${p.likes}, 💬${p.comments?.length || 0}]`,
    )
    .join('\n');

  const releasesLine = (phone.musicReleases || [])
    .slice(0, 6)
    .map(
      (r) =>
        `- "${r.title}" (${r.releaseType.toUpperCase()} · ${r.genre}) bởi ${r.artistName} (${r.artistHandle}): ${formatCompactMediaCount(r.viewsCount)} view, ${formatCompactMediaCount(r.likesCount)} tim — ${r.description.slice(0, 110)}`,
    )
    .join('\n');

  const recentMemories = (state.memory?.entries || [])
    .slice(0, 6)
    .map((m) => `- ${m.title}: ${m.content.slice(0, 120)}`)
    .join('\n');

  const activeRegion = resolveShowbizRegion(state, phone);
  const regionMeta = getShowbizRegionMeta(activeRegion);

  return [
    `THỜI GIAN TRONG GAME: ${clockLabel}`,
    `KHU VỰC / THỊ TRƯỜNG ĐỊA LÝ BẮT BUỘC: ${regionMeta.label} (${regionMeta.shortLabel}) — ${regionMeta.description}`,
    `TRUNG TÂM & TÒA SOẠN ĐÚNG KHU VỰC: Địa điểm: ${regionMeta.hubs.join(', ')} | Báo chí: ${regionMeta.mediaOutlets.join(', ')}`,
    `NHÂN VẬT CHÍNH (CHỦ ĐIỆN THOẠI): ${mc.name} (${mc.handle})${mc.hasCustomSocialIdentity ? ` [Tên thật trong truyện: ${mc.realName}]` : ''}${mc.role ? ` — ${mc.role}` : ''}`,
    `BỐI CẢNH: ${state.world?.name || 'Đô thị & Showbiz hiện đại'} — ${state.world?.setting?.slice(0, 220) || 'Giới giải trí hiện đại'}`,
    contactsLine ? `NHÂN VẬT / NPC TRONG SAVE: ${contactsLine}` : '',
    releasesLine ? `SẢN PHẨM ÂM NHẠC ĐÃ UPLOAD CỦA MAIN:\n${releasesLine}` : '',
    postsLine ? `BÀI ĐĂNG MXH GẦN ĐÂY:\n${postsLine}` : '',
    recentMemories ? `TRÍ NHỚ CỐT TRUYỆN:\n${recentMemories}` : '',
    recentTurns ? `DIỄN BIẾN TRUYỆN CHÍNH GẦN NHẤT:\n${recentTurns}` : '',
  ]
    .filter(Boolean)
    .join('\n\n');
}

function tryParseJsonPayload<T>(rawText: string): T | null {
  const cleaned = String(rawText || '').trim();
  if (!cleaned) return null;
  const fenced = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : cleaned;
  const startBrace = candidate.indexOf('{');
  const startBracket = candidate.indexOf('[');
  let start = -1;
  if (startBrace !== -1 && startBracket !== -1) {
    start = Math.min(startBrace, startBracket);
  } else {
    start = startBrace !== -1 ? startBrace : startBracket;
  }
  if (start === -1) return null;
  const slice = candidate.slice(start);
  const endChar = slice[0] === '[' ? ']' : '}';
  const end = slice.lastIndexOf(endChar);
  if (end === -1) return null;
  try {
    return JSON.parse(slice.slice(0, end + 1)) as T;
  } catch {
    return null;
  }
}

/**
 * Compresses any uploaded File, data URL, or external image URL into a lightweight
 * square-friendly cover avatar thumbnail (<= 220px, ~8–28 KB) stored exclusively inside
 * `ShowbizMusicRelease.coverAvatarData` so it stays crisp and light and is never pruned
 * by chat-turn temporary image cleanup.
 */
export async function compressMusicCoverAvatar(
  source: File | string,
  options?: { maxEdge?: number; quality?: number },
): Promise<{
  ok: boolean;
  imageData?: string;
  approxKb?: number;
  error?: string;
}> {
  const maxEdge = options?.maxEdge ?? 220;
  const quality = options?.quality ?? 0.78;
  if (typeof source === 'string') {
    const res = await resolveAvatarSourceForStorage(source, {
      maxEdge,
      quality,
    });
    return {
      ok: res.ok,
      imageData: res.imageData,
      approxKb: res.approxKb,
      error: res.error,
    };
  }
  const res = await importExternalAvatarFromFile(source, {
    maxEdge,
    quality,
  });
  return {
    ok: res.ok,
    imageData: res.imageData,
    approxKb: res.approxKb,
    error: res.error,
  };
}

/**
 * Generates BOTH a crisp square cover (`coverAvatarData`, <= 220px) AND an ultra-lightweight
 * thumbnail (`coverThumbData`, <= 96px, ~4–10 KB) so mobile lists/charts render instantly
 * and cover art thumbnails survive localStorage reload without bloating storage.
 */
export async function compressMusicCoverBundle(
  source: File | string,
): Promise<{
  ok: boolean;
  coverAvatarData?: string;
  coverThumbData?: string;
  approxKb?: number;
  error?: string;
}> {
  const mainRes = await compressMusicCoverAvatar(source, {
    maxEdge: 220,
    quality: 0.78,
  });
  if (!mainRes.ok || !mainRes.imageData) {
    return { ok: false, error: mainRes.error };
  }
  const thumbRes = await compressMusicCoverAvatar(mainRes.imageData, {
    maxEdge: 96,
    quality: 0.68,
  });
  return {
    ok: true,
    coverAvatarData: mainRes.imageData,
    coverThumbData:
      thumbRes.ok && thumbRes.imageData ? thumbRes.imageData : mainRes.imageData,
    approxKb: mainRes.approxKb,
  };
}

async function renderImageWithConfiguredProvider(
  state: ArkState,
  prompt: string,
  size = '1024x1024',
  logPrefix = '[ShowbizCover]',
): Promise<{ ok: boolean; imageUrl?: string; error?: string }> {
  const cfg = state.config;
  if (!hasImageGeneratorConfigured(cfg)) {
    return {
      ok: false,
      error: 'Chưa cấu hình API tạo ảnh (Seedream / Custom / ComfyUI / Latent) trong mục Cấu hình.',
    };
  }
  const provider = cfg.imageProvider || 'seedream';
  if (provider === 'comfyui') {
    const activeWf =
      cfg.activeComfyuiWorkflowId && Array.isArray(cfg.comfyuiWorkflows)
        ? cfg.comfyuiWorkflows.find((wf) => wf.id === cfg.activeComfyuiWorkflowId)
        : undefined;
    const workflowJson = (cfg.comfyuiWorkflowJson || activeWf?.workflowJson || '').trim();
    const res = await requestComfyUiImage({
      baseUrlRaw: (cfg.comfyuiUrl || '').trim(),
      workflowJson,
      prompt,
      negativePrompt: cfg.comfyuiNegativePrompt || activeWf?.negativePrompt || '',
      size,
      nodeMapping: cfg.comfyuiNodeMapping || activeWf?.nodeMapping,
      logPrefix,
    });
    return { ok: res.ok, imageUrl: res.imageUrl, error: res.error };
  }
  if (provider === 'custom') {
    const res = await requestCustomImage({
      endpointRaw: (cfg.customImageUrl || '').trim(),
      apiKey: cfg.customImageApiKey || cfg.proxyKey || '',
      authHeader: cfg.customImageAuthHeader,
      model: cfg.customImageModel,
      formatMode: cfg.customImageFormatMode,
      jsonTemplate: cfg.customImageJsonTemplate,
      prompt,
      negativePrompt: cfg.customImageNegativePrompt,
      size,
      useServerProxy: cfg.customImageUseServerProxy ?? cfg.useServerProxy ?? true,
      preserveOriginalPrompt: true,
      logPrefix,
    });
    return { ok: res.ok, imageUrl: res.imageUrl, error: res.error };
  }
  if (provider === 'latent') {
    const res = await requestLatentImage({
      endpointRaw: cfg.latentUrl,
      apiKey: cfg.latentApiKey || '',
      model: cfg.latentModel,
      prompt,
      positivePrefix: cfg.latentPositivePrefix,
      negativePrompt: cfg.latentNegativePrompt,
      size: cfg.latentSize || '832x832',
      steps: cfg.latentSteps,
      scale: cfg.latentScale,
      sampler: cfg.latentSampler,
      noiseSchedule: cfg.latentNoiseSchedule,
      ucPreset: cfg.latentUcPreset,
      qualityToggle: cfg.latentQualityToggle,
      useServerProxy: cfg.latentUseServerProxy ?? cfg.useServerProxy ?? true,
      logPrefix,
    });
    return { ok: res.ok, imageUrl: res.imageUrl, error: res.error };
  }
  const res = await requestSeedreamImage({
    endpointRaw: (cfg.seedreamUrl || cfg.proxyUrl || '').trim(),
    apiKey: (cfg.seedreamApiKey || cfg.proxyKey || '').trim(),
    model: (cfg.seedreamModel || 'seedream-5.0-pro').trim(),
    prompt,
    size,
    usingProxyFallback: !cfg.seedreamUrl?.trim(),
    useServerProxy: cfg.useServerProxy ?? true,
    preserveOriginalPrompt: true,
    logPrefix,
  });
  return { ok: res.ok, imageUrl: res.imageUrl, error: res.error };
}

/**
 * Uses Showbiz Phone AI to craft a crisp album/single cover art prompt in English,
 * and if the user has an image generator configured, renders & compresses it down
 * into a lightweight cover avatar thumbnail (<= 220px).
 */
export async function composeAndGenerateMusicCoverWithAi(
  state: ArkState,
  draft: {
    title: string;
    genre: string;
    releaseType: ShowbizMusicReleaseType;
    description: string;
    artistName: string;
  },
): Promise<{
  ok: boolean;
  coverPrompt: string;
  coverAvatarData?: string;
  approxKb?: number;
  note: string;
}> {
  const runtime = resolveShowbizPhoneRuntimeSummary(state.config);
  const cleanTitle = draft.title.trim() || 'Untitled Single';
  const cleanGenre = draft.genre.trim() || 'Modern Pop / R&B';
  const cleanDesc = draft.description.trim();

  let coverPrompt = `Modern editorial music album cover artwork for "${cleanTitle}" (${cleanGenre}), medium close-up head-and-shoulders portrait composition, clear face and expressive eyes centered in upper third with subtle headroom above the head, moody studio lighting, sleek contemporary fashion photography aesthetic, rich tonal contrast, square 1:1 composition, never cropped at forehead or chin, no watermark, no messy text, ultra clean commercial release cover`;

  if (runtime.isReady) {
    try {
      const effectiveState = buildShowbizPhoneEffectiveState(state);
      const aiRes = await callAiJsonOrTextDetailed(
        effectiveState,
        [
          `Hãy viết 1 prompt tiếng Anh ngắn gọn (40–70 từ) để tạo ảnh bìa album/single âm nhạc hiện đại cho bản phát hành sau:`,
          `- Tên bài: ${cleanTitle}`,
          `- Loại: ${draft.releaseType.toUpperCase()}`,
          `- Thể loại: ${cleanGenre}`,
          `- Nghệ sĩ: ${draft.artistName}`,
          cleanDesc ? `- Concept / Mô tả / Lời: ${cleanDesc.slice(0, 320)}` : '',
          `Yêu cầu BẮT BUỘC về bố cục ảnh: Nếu có hình người/nghệ sĩ, luôn dùng khung chân dung cận mặt hoặc trung cảnh từ ngực trở lên (medium close-up / head-and-shoulders / bust shot), lấy rõ khuôn mặt, đôi mắt và biểu cảm tự nhiên, chừa khoảng trống nhẹ phía trên đỉnh đầu (subtle headroom) để hiển thị làm thumbnail/avatar vuông không bao giờ bị cắt mất trán hay mắt. Phong cách bìa nhạc thương mại hiện đại, không chữ lộn xộn, không watermark, tỷ lệ 1:1, hoàn toàn hiện đại (không cổ trang/tu tiên). Chỉ trả về đúng 1 đoạn prompt tiếng Anh.`,
        ]
          .filter(Boolean)
          .join('\n'),
        {
          systemPrompt: `Bạn là Giám đốc nghệ thuật (Art Director) chuyên thiết kế ảnh bìa album & single cho nghệ sĩ showbiz hiện đại. ${SHOWBIZ_BOUNDARY_RULE}`,
          taskSlot: 'showbizPhone',
          timeoutMs: 32000,
          maxTokens: 220,
          logPrefix: '[ShowbizMusic:CoverPrompt]',
        },
      );
      if (aiRes.ok && aiRes.text?.trim()) {
        coverPrompt = aiRes.text
          .trim()
          .replace(/^["'`]+|["'`]+$/g, '')
          .replace(/^Prompt:\s*/i, '')
          .slice(0, 420);
      }
    } catch {
      // Keep clean default prompt if text AI call fails
    }
  }

  if (!hasImageGeneratorConfigured(state.config)) {
    return {
      ok: true,
      coverPrompt,
      note: 'AI đã viết xong prompt ảnh bìa nhạc. (Chưa cấu hình API tạo ảnh nên bạn có thể dán/chọn ảnh từ máy hoặc cấu hình Seedream/Image API để vẽ tự động.)',
    };
  }

  const gen = await renderImageWithConfiguredProvider(
    state,
    coverPrompt,
    '1024x1024',
    '[ShowbizMusic:CoverArt]',
  );
  if (!gen.ok || !gen.imageUrl) {
    return {
      ok: true,
      coverPrompt,
      note: `AI đã viết prompt ảnh bìa, nhưng gọi máy tạo ảnh chưa thành công (${gen.error || 'lỗi kết nối'}). Bạn vẫn có thể chọn ảnh từ máy.`,
    };
  }

  const compressed = await compressMusicCoverAvatar(gen.imageUrl, {
    maxEdge: 220,
    quality: 0.78,
  });
  if (compressed.ok && compressed.imageData) {
    return {
      ok: true,
      coverPrompt,
      coverAvatarData: compressed.imageData,
      approxKb: compressed.approxKb,
      note: `Đã tạo & thu gọn ảnh bìa avatar cho bài nhạc (~${compressed.approxKb || 18} KB).`,
    };
  }

  return {
    ok: true,
    coverPrompt,
    coverAvatarData: gen.imageUrl,
    note: 'Đã tạo ảnh bìa nhạc từ prompt AI.',
  };
}

function resolveBestThumbnailFromSave(
  state: ArkState,
  phone: ShowbizPhoneState,
  hints: string[],
): string | undefined {
  const normHints = hints
    .map((h) => normalizeCharacterKey(h))
    .filter((k) => k.length >= 2);
  if (!normHints.length) return undefined;

  // 1. Check Main music releases cover avatars first
  for (const rel of phone.musicReleases || []) {
    if (!rel.coverAvatarData) continue;
    const relKey = normalizeCharacterKey(`${rel.title} ${rel.artistName}`);
    if (normHints.some((h) => relKey.includes(h) || h.includes(relKey))) {
      return rel.coverAvatarData;
    }
  }

  // 2. Check recent MXH posts with images
  for (const post of phone.posts || []) {
    if (!post.imageData) continue;
    const pKey = normalizeCharacterKey(`${post.authorName} ${post.content.slice(0, 80)}`);
    if (normHints.some((h) => pKey.includes(h))) {
      return post.imageData;
    }
  }

  // 3. Check Showbiz contacts & Portrait Bank
  for (const c of phone.contacts || []) {
    if (!c.avatarData) continue;
    const cKey = normalizeCharacterKey(c.name);
    if (cKey && normHints.some((h) => h.includes(cKey) || cKey.includes(h))) {
      return c.avatarData;
    }
  }
  for (const p of state.portraitBank?.portraits || []) {
    if (!p.imageData) continue;
    const pKey = normalizeCharacterKey(p.name);
    if (pKey && normHints.some((h) => h.includes(pKey) || pKey.includes(h))) {
      return p.imageData;
    }
  }
  return undefined;
}

export type ShowbizFameTierId =
  | 'unknown'
  | 'rookie'
  | 'rising'
  | 'established'
  | 'star'
  | 'superstar';

export interface MainShowbizFameAssessment {
  tier: ShowbizFameTierId;
  tierLabel: string;
  activeRegion: ShowbizRegionId;
  instaFollowers: number;
  youtubeSubscribers: number;
  spotifyMonthlyListeners: number;
  hasStoryViralMoment: boolean;
  canEnterTopTrending: boolean;
  maxMainTrendingRank: number;
  initialViewsRange: [number, number];
  refreshViewsRange: [number, number];
  hardViewsCapPerWave: number;
  likeRate: number;
  shareRate: number;
  subConversionRate: number;
  instaConversionRate: number;
  reason: string;
}

const SUPERSTAR_CUE_RE =
  /\b(siêu\s*sao\s*quốc\s*tế|global\s*star|ngôi\s*sao\s*toàn\s*cầu|billboard\s*hot\s*100|grammy|oscar|chục\s*triệu\s*follower|trăm\s*triệu\s*view|đại\s*sứ\s*toàn\s*cầu|huyền\s*thoại\s*âm\s*nhạc)\b/i;

const A_LIST_STAR_CUE_RE =
  /\b(ngôi\s*sao\s*hạng\s*a|hạng\s*a|a-list|siêu\s*sao|ảnh\s*đế|ảnh\s*hậu|top\s*star|sold\s*out\s*(?:sân\s*vận\s*động|concert|show)|triệu\s*fan|hàng\s*triệu\s*lượt\s*xem|quán\s*quân)\b/i;

const ESTABLISHED_ARTIST_CUE_RE =
  /\b(ca\s*sĩ\s*nổi\s*tiếng|nghệ\s*sĩ\s*nổi\s*tiếng|rapper\s*nổi\s*tiếng|diễn\s*viên\s*nổi\s*tiếng|idol\s*nổi\s*tiếng|hit\s*lớn|album\s*đầu\s*tay|phủ\s*sóng|lọt\s*top\s*trending|top\s*1\s*trending)\b/i;

const RISING_ARTIST_CUE_RE =
  /\b(nghệ\s*sĩ\s*trẻ|tân\s*binh\s*nổi\s*bật|indie|producer|nhạc\s*sĩ\s*trẻ|streamer|kol|influencer|debut|ra\s*mắt\s*single|thí\s*sinh\s*nổi\s*bật)\b/i;

const VIRAL_STORY_CUE_RE =
  /\b(viral|gây\s*bão|lên\s*xu\s*hướng|top\s*trending|hot\s*search|triệu\s*view|phá\s*kỷ\s*lục|cháy\s*vé|sold\s*out|bùng\s*nổ\s*mạng\s*xã\s*hội|dậy\s*sóng\s*cđm|cơn\s*sốt)\b/i;

function stableSeedFromText(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function getYoutubeTierLabel(subs: number): string {
  if (subs >= 50_000_000) return 'Nút Hồng Ngọc / Toàn cầu';
  if (subs >= 10_000_000) return 'Nút Kim Cương';
  if (subs >= 1_000_000) return 'Nút Vàng';
  if (subs >= 100_000) return 'Nút Bạc';
  if (subs >= 10_000) return 'Kênh Đang Lên';
  return 'Tân Binh';
}

function getFameTierFromMetrics(
  instaFollowers: number,
  youtubeSubscribers: number,
): { tier: ShowbizFameTierId; tierLabel: string } {
  const reach = Math.max(instaFollowers, youtubeSubscribers * 1.4);
  if (reach >= 12_000_000) {
    return { tier: 'superstar', tierLabel: 'Siêu sao toàn cầu' };
  }
  if (reach >= 1_500_000) {
    return { tier: 'star', tierLabel: 'Ngôi sao hạng A' };
  }
  if (reach >= 180_000) {
    return { tier: 'established', tierLabel: 'Nghệ sĩ tên tuổi' };
  }
  if (reach >= 18_000) {
    return { tier: 'rising', tierLabel: 'Nghệ sĩ đang lên' };
  }
  if (reach >= 2_200) {
    return { tier: 'rookie', tierLabel: 'Tân binh / Indie' };
  }
  return { tier: 'unknown', tierLabel: 'Người mới / Vô danh' };
}

/**
 * Đánh giá danh tiếng thực tế của tài khoản người cầm máy / Main dựa trên dữ liệu thực trong save:
 * hồ sơ MC, lượt follow/sub đã tích lũy, sản phẩm âm nhạc, bài đăng MXH và diễn biến truyện gần nhất.
 * Tuyệt đối không bơm fame ảo cho tài khoản chưa có sức ảnh hưởng thật.
 */
export function evaluateMainShowbizFame(
  state: ArkState,
  phone: ShowbizPhoneState,
): MainShowbizFameAssessment {
  const mc = getShowbizMcProfile(state);
  const seed = stableSeedFromText(`${mc.realName}|${mc.handle}|${state.world?.name || ''}`);
  const jitter = (seed % 100) / 100; // 0..0.99

  const profileText = [mc.role, mc.bio, state.player?.role, state.player?.description]
    .filter(Boolean)
    .join(' ');
  const recentStoryText = (state.turns || [])
    .slice(-6)
    .map((t) => stripStoryPlanningAndMeta(t.assistant || ''))
    .join('\n');
  const recentMemText = (state.memory?.entries || [])
    .slice(0, 8)
    .map((m) => `${m.title} ${m.content}`)
    .join('\n');
  const combinedNarrative = `${profileText}\n${recentMemText}\n${recentStoryText}`;

  const mcNameLower = mc.name.toLowerCase();
  const mcRealLower = mc.realName.toLowerCase();
  const mcMentionedInViralScene = (state.turns || [])
    .slice(-4)
    .some((t) => {
      const txt = stripStoryPlanningAndMeta(t.assistant || '');
      if (!VIRAL_STORY_CUE_RE.test(txt)) return false;
      const lower = txt.toLowerCase();
      return (
        (mcNameLower.length >= 2 && lower.includes(mcNameLower)) ||
        (mcRealLower.length >= 2 && lower.includes(mcRealLower))
      );
    });

  const activeRegion = resolveShowbizRegion(state, phone);
  const startingStats = state.player?.startingStats
    ? normalizeStartingStats(state.player.startingStats)
    : null;

  // Ước lượng baseline ban đầu theo đúng xuất phát điểm trong save
  let baseInsta = Math.round(320 + jitter * 860);
  let baseYt = Math.round(85 + jitter * 340);
  let baseSpotify = Math.round(140 + jitter * 480);

  if (startingStats) {
    baseInsta = startingStats.instaFollowers ?? baseInsta;
    baseYt = startingStats.youtubeSubscribers ?? baseYt;
    baseSpotify = startingStats.spotifyMonthlyListeners ?? baseSpotify;
  } else {
    const knownReal =
      lookupRealWorldCelebrityFollowers(mc.name) ||
      lookupRealWorldCelebrityFollowers(mc.realName);
    if (knownReal && knownReal.followers > 0) {
      baseInsta = knownReal.followers;
      baseYt = Math.round(knownReal.followers * (0.28 + jitter * 0.14));
      baseSpotify = Math.round(knownReal.followers * (0.35 + jitter * 0.18));
    } else if (SUPERSTAR_CUE_RE.test(profileText)) {
      baseInsta = Math.round(14_000_000 + jitter * 12_000_000);
      baseYt = Math.round(5_800_000 + jitter * 6_200_000);
      baseSpotify = Math.round(18_000_000 + jitter * 16_000_000);
    } else if (A_LIST_STAR_CUE_RE.test(profileText)) {
      baseInsta = Math.round(1_800_000 + jitter * 2_400_000);
      baseYt = Math.round(620_000 + jitter * 980_000);
      baseSpotify = Math.round(2_400_000 + jitter * 2_800_000);
    } else if (ESTABLISHED_ARTIST_CUE_RE.test(profileText)) {
      baseInsta = Math.round(240_000 + jitter * 360_000);
      baseYt = Math.round(92_000 + jitter * 165_000);
      baseSpotify = Math.round(320_000 + jitter * 420_000);
    } else if (RISING_ARTIST_CUE_RE.test(profileText)) {
      baseInsta = Math.round(18_500 + jitter * 28_000);
      baseYt = Math.round(4_800 + jitter * 11_500);
      baseSpotify = Math.round(24_000 + jitter * 36_000);
    } else if (ESTABLISHED_ARTIST_CUE_RE.test(combinedNarrative) && mcMentionedInViralScene) {
      baseInsta = Math.round(38_000 + jitter * 45_000);
      baseYt = Math.round(12_000 + jitter * 18_000);
      baseSpotify = Math.round(48_000 + jitter * 52_000);
    }
  }

  // Tính đóng góp tích lũy tự nhiên từ bài đăng MXH và sản phẩm âm nhạc thực tế của Main
  const mcPosts = (phone.posts || []).filter((p) => p.isMc || p.authorId === 'mc');
  const totalMcPostLikes = mcPosts.reduce((sum, p) => sum + (p.likes || 0), 0);
  const mcReleases = phone.musicReleases || [];
  const totalReleaseViews = mcReleases.reduce((sum, r) => sum + (r.viewsCount || 0), 0);
  const totalSpotifyStreams = mcReleases.reduce(
    (sum, r) => sum + (r.spotifyStreams || 0),
    0,
  );
  const maxReleaseViews = mcReleases.reduce((mx, r) => Math.max(mx, r.viewsCount || 0), 0);

  const organicInstaFromActivity =
    Math.round(totalMcPostLikes * 0.35) + Math.round(totalReleaseViews * 0.012);
  const organicYtFromActivity =
    Math.round(totalReleaseViews * 0.018) + Math.round(totalMcPostLikes * 0.08);
  const organicSpotifyFromActivity =
    Math.round(totalSpotifyStreams * 0.14) + Math.round(totalReleaseViews * 0.035);

  const savedStats = phone.creatorStats;
  const manualOverride = phone.manualStatsOverride;

  const instaFollowers =
    typeof savedStats?.instaFollowers === 'number' &&
    Number.isFinite(savedStats.instaFollowers) &&
    savedStats.instaFollowers >= 0 &&
    (savedStats.lastSyncedAt ?? 0) > 0
      ? Math.round(savedStats.instaFollowers)
      : typeof manualOverride?.instaFollowers === 'number' &&
          Number.isFinite(manualOverride.instaFollowers)
        ? Math.max(0, Math.round(manualOverride.instaFollowers))
        : Math.max(0, baseInsta + organicInstaFromActivity);

  const youtubeSubscribers =
    typeof savedStats?.youtubeSubscribers === 'number' &&
    Number.isFinite(savedStats.youtubeSubscribers) &&
    savedStats.youtubeSubscribers >= 0 &&
    (savedStats.lastSyncedAt ?? 0) > 0
      ? Math.round(savedStats.youtubeSubscribers)
      : typeof manualOverride?.youtubeSubscribers === 'number' &&
          Number.isFinite(manualOverride.youtubeSubscribers)
        ? Math.max(0, Math.round(manualOverride.youtubeSubscribers))
        : Math.max(0, baseYt + organicYtFromActivity);

  const spotifyMonthlyListeners =
    typeof savedStats?.spotifyMonthlyListeners === 'number' &&
    Number.isFinite(savedStats.spotifyMonthlyListeners) &&
    savedStats.spotifyMonthlyListeners >= 0 &&
    (savedStats.lastSyncedAt ?? 0) > 0
      ? Math.round(savedStats.spotifyMonthlyListeners)
      : typeof manualOverride?.spotifyMonthlyListeners === 'number' &&
          Number.isFinite(manualOverride.spotifyMonthlyListeners)
        ? Math.max(0, Math.round(manualOverride.spotifyMonthlyListeners))
        : Math.max(0, baseSpotify + organicSpotifyFromActivity);

  const { tier, tierLabel } = getFameTierFromMetrics(
    instaFollowers,
    youtubeSubscribers,
  );

  // Chỉ được lên Top Trending khi thực sự đủ fame hoặc có biến cố viral rõ ràng / bài đạt ngưỡng viral
  const hasRealViralTrack = maxReleaseViews >= 85_000;
  const canEnterTopTrending =
    tier === 'superstar' ||
    tier === 'star' ||
    tier === 'established' ||
    hasRealViralTrack ||
    (mcMentionedInViralScene && (instaFollowers >= 25_000 || youtubeSubscribers >= 10_000));

  let maxMainTrendingRank = 10;
  let initialViewsRange: [number, number] = [280, 1_900];
  let refreshViewsRange: [number, number] = [160, 1_400];
  let hardViewsCapPerWave = 4_800;
  let likeRate = 0.11;
  let shareRate = 0.022;
  let subConversionRate = 0.055;
  let instaConversionRate = 0.075;

  switch (tier) {
    case 'unknown':
      maxMainTrendingRank = 10;
      initialViewsRange = [240, 1_850];
      refreshViewsRange = [150, 1_450];
      hardViewsCapPerWave = mcMentionedInViralScene ? 18_000 : 4_200;
      likeRate = 0.12;
      shareRate = 0.024;
      subConversionRate = 0.065;
      instaConversionRate = 0.085;
      break;
    case 'rookie':
      maxMainTrendingRank = 8;
      initialViewsRange = [1_600, 9_500];
      refreshViewsRange = [1_200, 7_800];
      hardViewsCapPerWave = mcMentionedInViralScene ? 48_000 : 18_000;
      likeRate = 0.12;
      shareRate = 0.025;
      subConversionRate = 0.055;
      instaConversionRate = 0.07;
      break;
    case 'rising':
      maxMainTrendingRank = 5;
      initialViewsRange = [11_000, 48_000];
      refreshViewsRange = [8_500, 38_000];
      hardViewsCapPerWave = mcMentionedInViralScene ? 140_000 : 75_000;
      likeRate = 0.115;
      shareRate = 0.026;
      subConversionRate = 0.042;
      instaConversionRate = 0.055;
      break;
    case 'established':
      maxMainTrendingRank = 3;
      initialViewsRange = [65_000, 240_000];
      refreshViewsRange = [48_000, 195_000];
      hardViewsCapPerWave = mcMentionedInViralScene ? 520_000 : 340_000;
      likeRate = 0.105;
      shareRate = 0.024;
      subConversionRate = 0.028;
      instaConversionRate = 0.038;
      break;
    case 'star':
      maxMainTrendingRank = 1;
      initialViewsRange = [320_000, 1_250_000];
      refreshViewsRange = [210_000, 920_000];
      hardViewsCapPerWave = mcMentionedInViralScene ? 2_400_000 : 1_600_000;
      likeRate = 0.095;
      shareRate = 0.022;
      subConversionRate = 0.02;
      instaConversionRate = 0.026;
      break;
    case 'superstar':
      maxMainTrendingRank = 1;
      initialViewsRange = [1_200_000, 4_800_000];
      refreshViewsRange = [750_000, 3_200_000];
      hardViewsCapPerWave = 7_500_000;
      likeRate = 0.09;
      shareRate = 0.021;
      subConversionRate = 0.015;
      instaConversionRate = 0.02;
      break;
  }

  const regionMeta = getShowbizRegionMeta(activeRegion);
  const reason = canEnterTopTrending
    ? `${mc.name} (${tierLabel} · ${regionMeta.shortLabel}, ${formatCompactMediaCount(youtubeSubscribers)} sub YT · ${formatCompactMediaCount(instaFollowers)} follow IG) đã đủ độ phủ sóng để cạnh tranh trên Top Trending.`
    : `${mc.name} hiện ở mức ${tierLabel} (${regionMeta.shortLabel} · ${formatCompactMediaCount(youtubeSubscribers)} sub YT · ${formatCompactMediaCount(instaFollowers)} follow IG), chưa đủ sức viral để tự chen lên Top Trending nếu chưa có hit hoặc sự kiện bùng nổ.`;

  return {
    tier,
    tierLabel,
    activeRegion,
    instaFollowers,
    youtubeSubscribers,
    spotifyMonthlyListeners,
    hasStoryViralMoment: mcMentionedInViralScene,
    canEnterTopTrending,
    maxMainTrendingRank,
    initialViewsRange,
    refreshViewsRange,
    hardViewsCapPerWave,
    likeRate,
    shareRate,
    subConversionRate,
    instaConversionRate,
    reason,
  };
}

export interface YoutubeLeaderboardSyncResult {
  creatorStats: ShowbizCreatorStats;
  leaderboard: ShowbizYoutubeChannelEntry[];
  mainEntry: ShowbizYoutubeChannelEntry;
  /** Thứ hạng của Main trong Top 100 (1..100), hoặc null nếu Main chưa vượt qua mốc #100 */
  mainRankInTop100: number | null;
  /** Giữ tương thích ngược: thứ hạng nếu Main nằm trong Top 20, ngược lại null */
  mainRankInTop20: number | null;
  /** Trạng thái cột mốc thực tế của Main ("Hạng #X/100" | "Mục tiêu triệu sub" | "Mục tiêu Top 100") */
  mainMilestone: SubMilestoneStatus;
  /** Các NPC truyện / nghệ sĩ / streamer trong save chưa đủ chỉ số vào Top 100 — hiển thị "Mục tiêu triệu sub" thay vì thứ hạng ảo */
  unrankedStoryChannels: Array<
    ShowbizYoutubeChannelEntry & { milestone: SubMilestoneStatus }
  >;
  /** Số kênh ngoại lai lạc khu vực đã bị tự động lọc bỏ khi tái cấu trúc BXH */
  removedForeignCount: number;
  /** Ngưỡng sub thực tế của kênh hạng #100 để lọt vào bảng */
  youtubeTop100CutoffSubs: number;
  /** Khu vực/thị trường đang áp dụng */
  region: ShowbizRegionId;
  /** Kênh mục tiêu kế tiếp cần vượt mặt để leo hạng (hoặc #100 nếu đang Ngoài Top 100) */
  nextTargetChannel: ShowbizYoutubeChannelEntry | null;
  subsNeededForNextRank: number;
  updatedAt: number;
}

/**
 * Đồng bộ chỉ số Follow Insta / Sub YouTube / Spotify Monthly Listeners của Main và dựng
 * BXH YouTube 1–100 chuẩn theo môi trường / khu vực địa lý (đa dạng nghệ sĩ, nhãn đĩa,
 * vlogger, streamer, podcast) — tự động lọc sạch kênh ngoại lai lạc khu vực và TUYỆT ĐỐI
 * KHÔNG gán thứ hạng ảo cho Main hay NPC chưa đủ chỉ số (hiển thị "Mục tiêu triệu sub").
 */
export function syncYoutubeSubLeaderboard(
  state: ArkState,
  phone: ShowbizPhoneState,
  options?: {
    youtubeDelta?: number;
    instaDelta?: number;
    spotifyDelta?: number;
    nudgeRivals?: boolean;
    forceRebuildRegion?: boolean;
  },
): YoutubeLeaderboardSyncResult {
  const mc = getShowbizMcProfile(state);
  const now = Date.now();
  const region = resolveShowbizRegion(state, phone);
  const regionMeta = getShowbizRegionMeta(region);
  const fame = evaluateMainShowbizFame(state, { ...phone, activeRegion: region });
  const protectedMainKeys = buildShowbizProtectedMainKeys(state);
  const extraWorkTitleKeys = buildShowbizWorkTitleKeys(phone);

  const ytDelta =
    typeof options?.youtubeDelta === 'number' && Number.isFinite(options.youtubeDelta)
      ? Math.round(options.youtubeDelta)
      : 0;
  const igDelta =
    typeof options?.instaDelta === 'number' && Number.isFinite(options.instaDelta)
      ? Math.round(options.instaDelta)
      : 0;
  const spDelta =
    typeof options?.spotifyDelta === 'number' && Number.isFinite(options.spotifyDelta)
      ? Math.round(options.spotifyDelta)
      : 0;

  const nextYtSubs = Math.max(0, fame.youtubeSubscribers + ytDelta);
  const nextInstaFollowers = Math.max(0, fame.instaFollowers + igDelta);
  const nextSpotifyListeners = Math.max(0, fame.spotifyMonthlyListeners + spDelta);
  const { tierLabel } = getFameTierFromMetrics(nextInstaFollowers, nextYtSubs);

  const prevBoard = Array.isArray(phone.youtubeSubLeaderboard)
    ? phone.youtubeSubLeaderboard
    : [];
  let removedForeignCount = 0;

  const prevHasForeign = prevBoard.some(
    (r) =>
      !r.isMain &&
      (isForeignCreatorForRegion(`${r.name} ${r.handle} ${r.category || ''}`, region) ||
        (r.region && r.region !== region)),
  );
  const prevBoardMatchesRegion =
    !options?.forceRebuildRegion &&
    !prevHasForeign &&
    prevBoard.length >= 95 &&
    prevBoard.every((r) => !r.region || r.region === region) &&
    prevBoard.some((r) => r.region === region);

  if (prevHasForeign) {
    removedForeignCount += prevBoard.filter(
      (r) =>
        !r.isMain &&
        (isForeignCreatorForRegion(`${r.name} ${r.handle} ${r.category || ''}`, region) ||
          (r.region && r.region !== region)),
    ).length;
  }

  const prevRankByKey = new Map<string, number>();
  for (const row of prevBoard) {
    const k = normalizeCharacterKey(row.isMain ? '__MAIN__' : row.name);
    if (k) prevRankByKey.set(k, row.rank);
  }

  const channelMap = new Map<string, ShowbizYoutubeChannelEntry>();

  // 1. Giữ lại dữ liệu biến động sub của các kênh hợp khu vực nếu bảng cũ đã sạch & khớp vùng
  if (prevBoardMatchesRegion) {
    for (const row of prevBoard) {
      if (row.isMain) continue;
      if (
        isForeignCreatorForRegion(`${row.name} ${row.handle} ${row.category || ''}`, region)
      ) {
        removedForeignCount += 1;
        continue;
      }
      if (
        isShowbizStrictNonRealPersonName(row.name, {
          protectedKeys: protectedMainKeys,
          extraWorkTitleKeys,
          allowMediaOrFanAccount: true,
        })
      ) {
        continue;
      }
      const key = normalizeCharacterKey(row.name);
      if (!key) continue;
      const nudge = options?.nudgeRivals
        ? Math.round(
            row.subscribers *
              (((stableSeedFromText(`${row.id}_${now}`) % 7) - 2) * 0.002),
          )
        : 0;
      const nextSubs = Math.max(50_000, row.subscribers + nudge);
      channelMap.set(key, {
        ...row,
        region,
        subscribers: nextSubs,
        ...(nudge !== 0 ? { subDelta: nudge } : {}),
        tierLabel: getYoutubeTierLabel(nextSubs),
      });
    }
  }

  // 2. Nạp 100 kênh chuẩn theo đúng khu vực địa lý (đa dạng nghệ sĩ, nhãn đĩa, streamer, vlogger, podcast)
  const regionSeeds = buildRegionYoutubeTop100Seeds(region);
  for (const seedCh of regionSeeds) {
    const key = normalizeCharacterKey(seedCh.name);
    if (!key || channelMap.has(key)) continue;
    channelMap.set(key, {
      ...seedCh,
      prevRank: prevRankByKey.get(key),
      region,
      tierLabel: getYoutubeTierLabel(seedCh.subscribers),
    });
  }

  // 3. Xử lý các NPC trong save:
  // - Tự động lọc nghệ sĩ ngoại lai không thuộc khu vực bối cảnh khỏi BXH công cộng.
  // - Nếu đủ ngưỡng sub #100 -> xếp hạng công bằng trong Top 100.
  // - Nếu chưa đủ ngưỡng -> KHÔNG gán thứ hạng ảo, đưa vào danh sách unrankedStoryChannels với trạng thái "Mục tiêu triệu sub".
  const seedCutoff =
    regionSeeds[regionSeeds.length - 1]?.subscribers ||
    regionMeta.youtubeTop100CutoffSubs;
  const unrankedStoryMap = new Map<
    string,
    ShowbizYoutubeChannelEntry & { milestone: SubMilestoneStatus }
  >();
  const mcKey = normalizeCharacterKey(mc.realName || mc.name);
  const mcDisplayKey = normalizeCharacterKey(mc.name);

  for (const c of phone.contacts || []) {
    if (c.contactChannel === 'fan' || c.contactChannel === 'stranger') continue;
    if (
      isShowbizStrictNonRealPersonName(c.name, {
        protectedKeys: protectedMainKeys,
        extraWorkTitleKeys,
        allowMediaOrFanAccount: false,
      })
    ) {
      continue;
    }
    const key = normalizeCharacterKey(c.name);
    if (!key || key === mcKey || key === mcDisplayKey) continue;
    const isForeignNpc = isForeignCreatorForRegion(
      `${c.name} ${c.handle || ''} ${c.role || ''}`,
      region,
    );
    if (isForeignNpc) {
      removedForeignCount += 1;
      continue;
    }

    const realCeleb = lookupKnownCelebrityProfile(c.name);
    const contactFollowers = c.followers || 0;
    const estSubs = Math.round(
      (contactFollowers || 0) * (0.34 + ((stableSeedFromText(c.name) % 20) / 100)),
    );
    const roleLower = `${c.role || ''} ${realCeleb?.role || ''}`.toLowerCase();
    const inferredCreatorType: ShowbizYoutubeChannelEntry['creatorType'] =
      /(streamer|twitch|kick|gaming|live)/i.test(roleLower)
        ? 'streamer'
        : /(vlog|youtuber|creator|tiktok|influencer)/i.test(roleLower)
          ? 'vlogger'
          : /(podcast|host|mc|phỏng vấn|báo)/i.test(roleLower)
            ? 'podcast'
            : /(label|hãng đĩa|công ty|ent|agency)/i.test(roleLower)
              ? 'label'
              : 'artist';

    if (estSubs >= seedCutoff) {
      const existing = channelMap.get(key);
      channelMap.set(key, {
        id: existing?.id || `sb_yt_npc_${c.id}`,
        rank: existing?.rank || 100,
        prevRank: prevRankByKey.get(key),
        name: c.name,
        handle: c.handle || makeShowbizHandle(c.name),
        category: c.role || realCeleb?.role || 'Nghệ sĩ / Creator',
        creatorType: existing?.creatorType || inferredCreatorType,
        region,
        subscribers: Math.max(existing?.subscribers || 0, estSubs),
        subDelta: existing?.subDelta,
        instaFollowers: contactFollowers || existing?.instaFollowers,
        isMain: false,
        isStoryNpc: true,
        verified: true,
        tierLabel: getYoutubeTierLabel(Math.max(existing?.subscribers || 0, estSubs)),
        avatarData: c.avatarData || existing?.avatarData,
      });
    } else if (
      estSubs >= 500 ||
      /(idol|ca sĩ|singer|rapper|producer|nhạc sĩ|nghệ sĩ|artist|streamer|youtuber|vlogger|dj|band|diễn viên|actor|model|creator)/i.test(
        roleLower,
      )
    ) {
      const npcMilestone = evaluateSubMilestoneStatus(estSubs, seedCutoff, null);
      unrankedStoryMap.set(key, {
        id: `sb_yt_story_${c.id}`,
        rank: 0,
        name: c.name,
        handle: c.handle || makeShowbizHandle(c.name),
        category: c.role || realCeleb?.role || 'Creator / Nghệ sĩ trong truyện',
        creatorType: inferredCreatorType,
        region,
        subscribers: Math.max(0, estSubs),
        instaFollowers: contactFollowers,
        isMain: false,
        isStoryNpc: true,
        verified: estSubs >= 100_000 || contactFollowers >= 250_000,
        tierLabel: npcMilestone.badgeLabel,
        avatarData: c.avatarData,
        milestone: npcMilestone,
      });
    }
  }

  // Sắp xếp toàn bộ 100 kênh đối thủ thực tế
  const top100Rivals = Array.from(channelMap.values())
    .sort((a, b) => b.subscribers - a.subscribers)
    .slice(0, 100);

  const actualCutoffSubs =
    top100Rivals[top100Rivals.length - 1]?.subscribers ||
    regionMeta.youtubeTop100CutoffSubs;

  // Cập nhật lại milestone với actualCutoffSubs chính xác cho unrankedStoryChannels
  const unrankedStoryChannels = Array.from(unrankedStoryMap.values())
    .filter((ch) => !top100Rivals.some((r) => normalizeCharacterKey(r.name) === normalizeCharacterKey(ch.name)))
    .map((ch) => {
      const milestone = evaluateSubMilestoneStatus(
        ch.subscribers,
        actualCutoffSubs,
        null,
      );
      return {
        ...ch,
        tierLabel: milestone.badgeLabel,
        milestone,
      };
    })
    .sort((a, b) => b.subscribers - a.subscribers)
    .slice(0, 16);

  const mainEntryBase: ShowbizYoutubeChannelEntry = {
    id: 'sb_yt_main',
    rank: 0,
    prevRank: prevRankByKey.get('__main__'),
    name: mc.name,
    handle: mc.handle,
    category: mc.role || tierLabel,
    creatorType: 'artist',
    region,
    subscribers: nextYtSubs,
    ...(ytDelta !== 0 ? { subDelta: ytDelta } : {}),
    instaFollowers: nextInstaFollowers,
    isMain: true,
    isStoryNpc: false,
    verified: nextYtSubs >= 100_000 || nextInstaFollowers >= 250_000,
    tierLabel: getYoutubeTierLabel(nextYtSubs),
    avatarData: mc.avatarData,
  };

  // CHỐNG ƯU TIÊN MAIN: Main CHỈ được xuất hiện trong BXH 1–100 nếu nextYtSubs >= actualCutoffSubs
  const qualifiesForTop100 = nextYtSubs >= actualCutoffSubs;
  const combinedPool = qualifiesForTop100
    ? [...top100Rivals, mainEntryBase]
    : [...top100Rivals];

  const leaderboard = combinedPool
    .sort((a, b) => {
      if (b.subscribers !== a.subscribers) return b.subscribers - a.subscribers;
      return a.isMain ? -1 : b.isMain ? 1 : 0;
    })
    .slice(0, 100)
    .map((entry, idx) => ({
      ...entry,
      rank: idx + 1,
    }));

  const mainInTop100 = leaderboard.find((e) => e.isMain) || null;
  const mainRankInTop100 = mainInTop100 ? mainInTop100.rank : null;
  const mainMilestone = evaluateSubMilestoneStatus(
    nextYtSubs,
    actualCutoffSubs,
    mainRankInTop100,
  );
  const mainEntry: ShowbizYoutubeChannelEntry = mainInTop100 || {
    ...mainEntryBase,
    tierLabel: mainMilestone.badgeLabel,
  };

  let nextTargetChannel: ShowbizYoutubeChannelEntry | null = null;
  if (mainInTop100) {
    if (mainInTop100.rank > 1) {
      nextTargetChannel = leaderboard[mainInTop100.rank - 2] || null;
    }
  } else {
    nextTargetChannel = leaderboard[leaderboard.length - 1] || null;
  }

  const subsNeededForNextRank = nextTargetChannel
    ? Math.max(0, nextTargetChannel.subscribers - nextYtSubs + 1)
    : 0;

  const creatorStats: ShowbizCreatorStats = {
    instaFollowers: nextInstaFollowers,
    ...(igDelta !== 0
      ? { instaDelta: igDelta }
      : phone.creatorStats?.instaDelta
        ? { instaDelta: phone.creatorStats.instaDelta }
        : {}),
    youtubeSubscribers: nextYtSubs,
    ...(ytDelta !== 0
      ? { youtubeDelta: ytDelta }
      : phone.creatorStats?.youtubeDelta
        ? { youtubeDelta: phone.creatorStats.youtubeDelta }
        : {}),
    spotifyMonthlyListeners: nextSpotifyListeners,
    spotifyTotalStreams: (phone.musicReleases || []).reduce(
      (sum, r) => sum + (r.spotifyStreams || 0),
      0,
    ),
    mainYoutubeRankInTop100: mainRankInTop100,
    youtubeTop100CutoffSubs: actualCutoffSubs,
    activeRegion: region,
    fameTierLabel: tierLabel,
    lastSyncedAt: now,
  };

  return {
    creatorStats,
    leaderboard,
    mainEntry,
    mainRankInTop100,
    mainRankInTop20:
      mainRankInTop100 !== null && mainRankInTop100 <= 20 ? mainRankInTop100 : null,
    mainMilestone,
    unrankedStoryChannels,
    removedForeignCount,
    youtubeTop100CutoffSubs: actualCutoffSubs,
    region,
    nextTargetChannel,
    subsNeededForNextRank,
    updatedAt: now,
  };
}

function resolveChannelAudienceStats(
  channelName: string,
  phone: ShowbizPhoneState,
  mcProfile: ReturnType<typeof getShowbizMcProfile>,
  fame: MainShowbizFameAssessment,
): { subscribers: number; instaFollowers: number } {
  const key = normalizeCharacterKey(channelName);
  if (
    key &&
    (key === normalizeCharacterKey(mcProfile.name) ||
      key === normalizeCharacterKey(mcProfile.realName))
  ) {
    return {
      subscribers: fame.youtubeSubscribers,
      instaFollowers: fame.instaFollowers,
    };
  }
  const boardHit = (phone.youtubeSubLeaderboard || []).find(
    (c) => normalizeCharacterKey(c.name) === key,
  );
  if (boardHit) {
    return {
      subscribers: boardHit.subscribers,
      instaFollowers:
        boardHit.instaFollowers || Math.round(boardHit.subscribers * 1.15),
    };
  }
  const contactHit = (phone.contacts || []).find(
    (c) => normalizeCharacterKey(c.name) === key,
  );
  if (contactHit?.followers) {
    return {
      subscribers: Math.max(
        4_500,
        Math.round(contactHit.followers * 0.42),
      ),
      instaFollowers: contactHit.followers,
    };
  }
  const realCeleb = lookupRealWorldCelebrityFollowers(channelName);
  if (realCeleb?.followers) {
    return {
      subscribers: Math.round(realCeleb.followers * 0.36),
      instaFollowers: realCeleb.followers,
    };
  }
  const seed = stableSeedFromText(channelName);
  const subs = Math.round(180_000 + (seed % 4_200_000));
  return {
    subscribers: subs,
    instaFollowers: Math.round(subs * 0.85),
  };
}

function buildFallbackTrendingVideos(
  state: ArkState,
  phone: ShowbizPhoneState,
): ShowbizTrendingItem[] {
  const mc = getShowbizMcProfile(state);
  const clockLabel = getStoryClockCompactLabel(state);
  const now = Date.now();
  const fame = evaluateMainShowbizFame(state, phone);
  const protectedMainKeys = buildShowbizProtectedMainKeys(state);
  const extraWorkTitleKeys = buildShowbizWorkTitleKeys(phone);
  const prevMap = new Map(
    (phone.trendingVideos || []).map((v) => [normalizeCharacterKey(v.title), v.rank]),
  );
  const items: ShowbizTrendingItem[] = [];

  // Chỉ đưa sản phẩm của Main lên Top Trending khi thực sự đủ fame hoặc đạt ngưỡng viral thực tế
  const eligibleReleases = (phone.musicReleases || [])
    .filter((rel) => fame.canEnterTopTrending || rel.viewsCount >= 65_000)
    .sort((a, b) => b.viewsCount - a.viewsCount)
    .slice(0, fame.tier === 'superstar' || fame.tier === 'star' ? 2 : 1);

  for (const rel of eligibleReleases) {
    const title = `${rel.artistName} — "${rel.title}" (${rel.releaseType.toUpperCase()} Official)`;
    const viewsCount = Math.max(rel.viewsCount, 0);
    const likesCount = Math.max(rel.likesCount, 0);
    items.push({
      id: `sb_tr_rel_${rel.id}`,
      rank: items.length + 1,
      prevRank: prevMap.get(normalizeCharacterKey(title)),
      title,
      channelName: rel.artistName,
      channelHandle: rel.artistHandle,
      verified: fame.youtubeSubscribers >= 100_000 || fame.instaFollowers >= 250_000,
      channelSubscribers: fame.youtubeSubscribers,
      channelInstaFollowers: fame.instaFollowers,
      category: rel.releaseType === 'live' ? 'stage' : 'music',
      viewsCount,
      likesCount,
      commentsCount: Math.max(rel.comments.length, Math.round(likesCount * 0.08)),
      durationLabel: rel.releaseType === 'mv' ? '3:48' : rel.releaseType === 'demo' ? '2:14' : '3:26',
      publishedLabel: rel.storyTimeLabel || clockLabel,
      summary:
        rel.description.slice(0, 180) ||
        `Bản phát hành ${rel.genre} của ${rel.artistName} đang nhận phản hồi tốt từ khán giả.`,
      storyReason:
        rel.fanBuzzSummary ||
        `Đạt ${formatCompactMediaCount(viewsCount)} lượt xem thực tế (${fame.tierLabel}).`,
      isMcRelated: true,
      releaseId: rel.id,
      thumbnailData: rel.coverAvatarData || mc.avatarData,
      accentGradient: TRENDING_GRADIENTS[0],
      updatedAt: now,
    });
  }

  // Kéo các bài đăng MXH thực sự có tương tác cao (bỏ qua bài rác & không bơm ảo bài ít tim của Main)
  const hotPosts = [...(phone.posts || [])]
    .filter((post) => {
      if (post.isMc && !fame.canEnterTopTrending && post.likes < 8_000) return false;
      if (
        !post.isMc &&
        isJunkShowbizSocialAuthor(post.authorName, post.authorHandle, {
          protectedMainKeys,
          extraWorkTitleKeys,
          allowMediaOrFanAccount: true,
        })
      ) {
        return false;
      }
      return post.likes >= 350 || Boolean(post.isDrama);
    })
    .sort((a, b) => b.likes + (b.comments?.length || 0) * 15 - (a.likes + (a.comments?.length || 0) * 15))
    .slice(0, 2);

  for (const post of hotPosts) {
    const snippet = post.content.replace(/\s+/g, ' ').trim().slice(0, 68);
    const title = post.isDrama
      ? `[NÓNG] Dư luận bàn tán quanh bài đăng của ${post.authorName}: "${snippet}..."`
      : `Phản ứng CĐM trước động thái mới của ${post.authorName}`;
    const channelName = post.isDrama ? 'Showbiz Radar 24h' : `${post.authorName} FanCam`;
    const audience = resolveChannelAudienceStats(channelName, phone, mc, fame);
    const estViews = Math.max(28_000, post.likes * 14 + 22_000);
    items.push({
      id: `sb_tr_post_${post.id}`,
      rank: items.length + 1,
      prevRank: prevMap.get(normalizeCharacterKey(title)),
      title,
      channelName,
      channelHandle: post.isDrama ? '@showbizradar24h' : makeShowbizHandle(post.authorName),
      verified: true,
      channelSubscribers: audience.subscribers,
      channelInstaFollowers: post.authorFollowers || audience.instaFollowers,
      category: post.isDrama ? 'drama' : 'vlog',
      viewsCount: estViews,
      likesCount: Math.max(1_800, Math.round(estViews * 0.08)),
      commentsCount: Math.max(180, (post.comments?.length || 3) * 85),
      durationLabel: post.isDrama ? '8:16' : '5:04',
      publishedLabel: clockLabel,
      summary: post.content.slice(0, 200),
      storyReason: post.isDrama
        ? 'Chủ đề đang được cộng đồng mạng bàn luận nhiều trên bảng tin trong game.'
        : `Tương tác tăng đều sau bài đăng của ${post.authorName}.`,
      isMcRelated: post.isMc || post.content.toLowerCase().includes(mc.name.toLowerCase()),
      thumbnailData: post.imageData || post.authorAvatarData,
      accentGradient: TRENDING_GRADIENTS[items.length % TRENDING_GRADIENTS.length],
      updatedAt: now,
    });
  }

  // Các kênh ngôi sao / nghệ sĩ lớn có sẵn trong save hoặc thị trường giải trí thực tế (không ép tên Main vào nếu chưa đủ fame)
  const cleanContacts = (phone.contacts || []).filter(
    (c) =>
      c.contactChannel !== 'fan' &&
      c.contactChannel !== 'stranger' &&
      !isShowbizStrictNonRealPersonName(c.name, {
        protectedKeys: protectedMainKeys,
        extraWorkTitleKeys,
      }),
  );
  const topContacts = [...cleanContacts]
    .sort((a, b) => (b.followers || 0) - (a.followers || 0))
    .slice(0, 3);

  const region = resolveShowbizRegion(state, phone);
  const regionMeta = getShowbizRegionMeta(region);

  const regionalFallbackTemplates: Record<
    ShowbizRegionId,
    Array<{
      title: string;
      channelName: string;
      channelHandle: string;
      category: ShowbizTrendingCategory;
      duration: string;
      views: number;
      subs: number;
      insta: number;
      summary: string;
      reason: string;
      hint: string;
    }>
  > = {
    us_west_global: [
      {
        title: `Kendrick Lamar — Live from Inglewood Kia Forum (4K Uncut Performance)`,
        channelName: 'Kendrick Lamar',
        channelHandle: '@kendricklamar',
        category: 'stage',
        duration: '6:14',
        views: 4_820_000,
        subs: 19_400_000,
        insta: 18_700_000,
        summary: 'Đêm diễn cháy vé tại Los Angeles với bản phối live West Coast khiến toàn bộ khán đài bùng nổ.',
        reason: 'Tâm điểm âm nhạc Bờ Tây và dẫn đầu lượt tìm kiếm trên YouTube US.',
        hint: 'Kendrick Lamar',
      },
      {
        title: `IShowSpeed — CRAZY Hollywood Blvd IRL Stream Highlights w/ Surprise Guests`,
        channelName: 'IShowSpeed',
        channelHandle: '@ishowspeed',
        category: 'variety',
        duration: '22:48',
        views: 3_640_000,
        subs: 38_500_000,
        insta: 34_200_000,
        summary: 'Buổi IRL stream giữa lòng Hollywood kéo theo hàng nghìn fan vây kín đại lộ danh vọng.',
        reason: 'Clip cắt từ buổi livestream đạt hàng triệu lượt xem chỉ sau nửa ngày.',
        hint: 'IShowSpeed',
      },
      {
        title: `Kai Cenat — 24h LA Penthouse Stream Recap ft. West Coast Producers`,
        channelName: 'Kai Cenat Live',
        channelHandle: '@kaicenatlive',
        category: 'vlog',
        duration: '28:15',
        views: 2_910_000,
        subs: 14_800_000,
        insta: 13_400_000,
        summary: 'Kai Cenat tụ họp cùng các producer và khách mời tại biệt thự đồi Hollywood thử beat xuyên đêm.',
        reason: 'Cộng đồng streamer & hip-hop Bờ Tây chia sẻ rầm rộ trên X và TikTok.',
        hint: 'Kai Cenat',
      },
      {
        title: `Billie Eilish & FINNEAS — Inside Our LA Home Studio (Acoustic Session)`,
        channelName: 'Billie Eilish',
        channelHandle: '@billieeilish',
        category: 'music',
        duration: '11:32',
        views: 2_480_000,
        subs: 54_200_000,
        insta: 121_000_000,
        summary: 'Hai anh em tiết lộ quy trình thu âm analog tối giản ngay tại phòng thu ở Los Angeles.',
        reason: 'Lượng người hâm mộ toàn cầu tương tác mạnh ngay giờ đầu phát sóng.',
        hint: 'Billie Eilish',
      },
      {
        title: `Sabrina Carpenter — Sunset Blvd Pop-Up Show & Backstage Diary`,
        channelName: 'Sabrina Carpenter',
        channelHandle: '@sabrinacarpenter',
        category: 'stage',
        duration: '8:45',
        views: 1_960_000,
        subs: 11_200_000,
        insta: 45_000_000,
        summary: 'Buổi diễn pop-up bất ngờ tại Sunset Strip cùng hậu trường chuẩn bị cho tour Bắc Mỹ.',
        reason: 'Chuỗi ca khúc Pop giữ nhịp ổn định trên Billboard & Spotify US.',
        hint: 'Sabrina Carpenter',
      },
    ],
    us_east_global: [
      {
        title: `Taylor Swift — Electric Lady Studios NYC Late-Night Acoustic Film`,
        channelName: 'Taylor Swift',
        channelHandle: '@taylorswift',
        category: 'music',
        duration: '9:18',
        views: 5_240_000,
        subs: 61_500_000,
        insta: 283_000_000,
        summary: 'Thước phim hậu trường thu âm đêm muộn tại phòng thu huyền thoại ở Greenwich Village, New York.',
        reason: 'Tạo làn sóng bàn luận mạnh mẽ trên toàn cầu ngay khi lên sóng.',
        hint: 'Taylor Swift',
      },
      {
        title: `Kai Cenat — Times Square Pop-Up & Brooklyn Studio Marathon`,
        channelName: 'Kai Cenat Live',
        channelHandle: '@kaicenatlive',
        category: 'variety',
        duration: '24:10',
        views: 3_180_000,
        subs: 14_800_000,
        insta: 13_400_000,
        summary: 'Buổi phát sóng trực tiếp từ New York với hàng loạt khoảnh khắc bất ngờ cùng bạn bè creator.',
        reason: 'Dẫn đầu bảng xu hướng giải trí & livestream khu vực Bờ Đông Mỹ.',
        hint: 'Kai Cenat',
      },
      {
        title: `A$AP Rocky — SoHo Midnight Visual Teaser & Fashion Week Diary`,
        channelName: 'A$AP Rocky',
        channelHandle: '@asaprocky',
        category: 'vlog',
        duration: '5:40',
        views: 1_850_000,
        subs: 9_600_000,
        insta: 19_200_000,
        summary: 'Góc nhìn hậu trường tuần lễ thời trang New York xen lẫn đoạn nhạc nhá hàng cho album mới.',
        reason: 'Giới thời trang & hip-hop NYC đồng loạt trích dẫn.',
        hint: 'A$AP Rocky',
      },
      {
        title: `The Breakfast Club — State of East Coast Hip-Hop & Streaming 2026`,
        channelName: 'Breakfast Club Power 105.1',
        channelHandle: '@breakfastclubam',
        category: 'interview',
        duration: '36:12',
        views: 940_000,
        subs: 6_200_000,
        insta: 4_800_000,
        summary: 'Cuộc thảo luận thẳng thắn về chuyển dịch quyền lực từ hãng đĩa truyền thống sang nghệ sĩ độc lập.',
        reason: 'Clip cắt phỏng vấn lan truyền nhanh trên mạng xã hội âm nhạc Mỹ.',
        hint: 'Breakfast Club',
      },
    ],
    global_international: [
      {
        title: `MrBeast — Surviving 72 Hours Inside a Global Music Festival`,
        channelName: 'MrBeast',
        channelHandle: '@mrbeast',
        category: 'variety',
        duration: '19:44',
        views: 14_200_000,
        subs: 382_000_000,
        insta: 68_000_000,
        summary: 'Thử thách quy mô lớn hậu trường lễ hội âm nhạc quốc tế cùng dàn khách mời streamer đình đám.',
        reason: 'Kênh giải trí số 1 thế giới duy trì tốc độ tăng view kỷ lục.',
        hint: 'MrBeast',
      },
      {
        title: `The Weeknd — Stadium Tour Encore Visual Film (4K Global Stream)`,
        channelName: 'The Weeknd',
        channelHandle: '@theweeknd',
        category: 'stage',
        duration: '7:05',
        views: 4_120_000,
        subs: 38_400_000,
        insta: 77_000_000,
        summary: 'Sân khấu ánh sáng quy mô sân vận động tổng kết chặng lưu diễn châu Âu và Bắc Mỹ.',
        reason: 'Giữ vững vị thế nghệ sĩ có lượng nghe hàng tháng hàng đầu Spotify.',
        hint: 'The Weeknd',
      },
      {
        title: `IShowSpeed — World Tour IRL Stream Best Moments`,
        channelName: 'IShowSpeed',
        channelHandle: '@ishowspeed',
        category: 'variety',
        duration: '21:15',
        views: 3_540_000,
        subs: 38_500_000,
        insta: 34_200_000,
        summary: 'Hành trình livestream đi qua nhiều thành phố lớn thu hút hàng trăm nghìn người xem đồng thời.',
        reason: 'Tạo hàng loạt meme và đoạn cắt viral trên toàn cầu.',
        hint: 'IShowSpeed',
      },
      {
        title: `BLACKPINK — World Tour Encore Stage Highlight (4K Official Recap)`,
        channelName: 'BLACKPINK Official',
        channelHandle: '@blackpink',
        category: 'stage',
        duration: '5:12',
        views: 3_120_000,
        subs: 96_200_000,
        insta: 58_400_000,
        summary: 'Tổng hợp những khoảnh khắc bùng nổ nhất đêm diễn encore quy tụ hàng chục nghìn khán giả.',
        reason: 'Kênh nhóm nhạc có lượng đăng ký dẫn đầu YouTube toàn cầu.',
        hint: 'BLACKPINK',
      },
    ],
    kpop_korea: [
      {
        title: `HYBE LABELS — Special Comeback Showcase Live Stage (4K)`,
        channelName: 'HYBE LABELS',
        channelHandle: '@hybelabels',
        category: 'stage',
        duration: '4:42',
        views: 4_650_000,
        subs: 76_800_000,
        insta: 24_000_000,
        summary: 'Sân khấu comeback dàn dựng hoành tráng tại Seoul thu hút lượng fan quốc tế theo dõi trực tuyến.',
        reason: 'Kênh nhãn đĩa hàng đầu K-Pop luôn dẫn đầu lượt xem 24h đầu.',
        hint: 'HYBE LABELS',
      },
      {
        title: `BLACKPINK — Seoul Dome Encore Documentary Teaser`,
        channelName: 'BLACKPINK Official',
        channelHandle: '@blackpink',
        category: 'music',
        duration: '3:55',
        views: 3_880_000,
        subs: 96_200_000,
        insta: 58_400_000,
        summary: 'Nhá hàng hậu trường tập luyện và phòng thu trước loạt dự án solo và nhóm.',
        reason: 'Tạo sóng bàn luận mạnh trên các diễn đàn K-Pop và X.',
        hint: 'BLACKPINK',
      },
      {
        title: `IU — Palette Acoustic Talk & Live Duet Episode`,
        channelName: '이지금 [IU Official]',
        channelHandle: '@dlwlrma',
        category: 'interview',
        duration: '34:20',
        views: 1_920_000,
        subs: 10_400_000,
        insta: 33_500_000,
        summary: 'Tập trò chuyện âm nhạc thân mật kết hợp hát live cùng ban nhạc acoustic tại Seoul.',
        reason: 'Được khán giả Hàn Quốc yêu thích nhờ phần hát live trọn vẹn.',
        hint: 'IU',
      },
      {
        title: `aespa — Choreography Practice & Behind The Scenes`,
        channelName: 'aespa',
        channelHandle: '@aespa',
        category: 'stage',
        duration: '4:18',
        views: 1_540_000,
        subs: 7_200_000,
        insta: 14_800_000,
        summary: 'Video phòng tập vũ đạo sắc nét cho ca khúc chủ đề đang đứng cao trên Melon Top 100.',
        reason: 'Tương tác mạnh từ cộng đồng nhảy cover và fan K-Pop.',
        hint: 'aespa',
      },
    ],
    uk_europe: [
      {
        title: `Dua Lipa — Live from Royal Albert Hall London (Orchestra Cut)`,
        channelName: 'Dua Lipa',
        channelHandle: '@dualipa',
        category: 'stage',
        duration: '5:34',
        views: 2_680_000,
        subs: 24_600_000,
        insta: 87_500_000,
        summary: 'Màn trình diễn kết hợp dàn nhạc giao hưởng tại London nhận cơn mưa lời khen từ giới phê bình Anh.',
        reason: 'Phủ sóng bảng xu hướng âm nhạc UK & Châu Âu.',
        hint: 'Dua Lipa',
      },
      {
        title: `Sidemen — $100,000 London Studio & Music Challenge`,
        channelName: 'Sidemen',
        channelHandle: '@sidemen',
        category: 'variety',
        duration: '58:12',
        views: 4_350_000,
        subs: 22_100_000,
        insta: 6_900_000,
        summary: 'Tập Sidemen Sunday tuần này quy tụ dàn khách mời UK tạo nên loạt tình huống cười ra nước mắt.',
        reason: 'Top #1 tab Giải trí YouTube Vương quốc Anh.',
        hint: 'Sidemen',
      },
      {
        title: `Central Cee — West London Freestyle Session (GRMDaily Exclusive)`,
        channelName: 'Central Cee',
        channelHandle: '@centralcee',
        category: 'music',
        duration: '3:12',
        views: 2_140_000,
        subs: 6_400_000,
        insta: 15_600_000,
        summary: 'Bản freestyle nhịp drill sắc bén quay một cú máy trên đường phố Tây London.',
        reason: 'Được chia sẻ dày đặc trong cộng đồng UK Rap và TikTok Châu Âu.',
        hint: 'Central Cee',
      },
      {
        title: `Chicken Shop Date — Amelia Dimoldenberg Backstage London Special`,
        channelName: 'Amelia Dimoldenberg',
        channelHandle: '@ameliadimoldenberg',
        category: 'interview',
        duration: '12:40',
        views: 1_480_000,
        subs: 3_200_000,
        insta: 3_800_000,
        summary: 'Màn phỏng vấn hài hước đặc trưng tại London khiến khán giả thích thú.',
        reason: 'Hàng loạt đoạn đối đáp duyên dáng lên xu hướng ngắn.',
        hint: 'Amelia',
      },
    ],
    jpop_japan: [
      {
        title: `YOASOBI — Tokyo Dome Live Digest (4K Official)`,
        channelName: 'Ayase / YOASOBI',
        channelHandle: '@ayase_yoasobi',
        category: 'stage',
        duration: '5:28',
        views: 2_940_000,
        subs: 7_400_000,
        insta: 2_600_000,
        summary: 'Trích đoạn đêm diễn kín khán đài tại Tokyo Dome với hệ thống hiệu ứng ánh sáng ấn tượng.',
        reason: 'Dẫn đầu bảng thịnh hành âm nhạc Nhật Bản.',
        hint: 'YOASOBI',
      },
      {
        title: `THE FIRST TAKE — One-Shot Acoustic Vocal Performance`,
        channelName: 'THE FIRST TAKE',
        channelHandle: '@the_firsttake',
        category: 'music',
        duration: '4:52',
        views: 2_310_000,
        subs: 10_600_000,
        insta: 1_500_000,
        summary: 'Bản thu một lần duy nhất không chỉnh sửa phô diễn nội lực giọng hát trong phòng trắng quen thuộc.',
        reason: 'Format âm nhạc đặc trưng của Nhật tiếp tục giữ sức hút lớn.',
        hint: 'FIRST TAKE',
      },
      {
        title: `Kenshi Yonezu — Official Music Video Making Film`,
        channelName: 'Kenshi Yonezu 米津玄師',
        channelHandle: '@kenshiyonezu',
        category: 'vlog',
        duration: '10:15',
        views: 1_780_000,
        subs: 7_600_000,
        insta: 3_100_000,
        summary: 'Hậu trường sản xuất hình ảnh và hòa âm cho đĩa đơn mới phát hành tại Tokyo.',
        reason: 'Được cộng đồng yêu nhạc J-Pop thảo luận sôi nổi.',
        hint: 'Kenshi Yonezu',
      },
      {
        title: `HIKAKIN — Tokyo Creator Studio Tour & 24h Challenge`,
        channelName: 'HikakinTV',
        channelHandle: '@hikakintv',
        category: 'variety',
        duration: '18:22',
        views: 1_650_000,
        subs: 19_200_000,
        insta: 2_200_000,
        summary: 'Vlog giải trí mới nhất từ creator kỳ cựu hàng đầu Nhật Bản.',
        reason: 'Lượng người xem ổn định trong khung giờ tối tại Nhật.',
        hint: 'HIKAKIN',
      },
    ],
    vpop_vietnam: [
      {
        title: `Sơn Tùng M-TP — Behind The Scenes Studio Session (Official Vlog)`,
        channelName: 'Sơn Tùng M-TP Official',
        channelHandle: '@sontungmtp',
        category: 'vlog',
        duration: '12:08',
        views: 1_480_000,
        subs: 11_200_000,
        insta: 7_900_000,
        summary: 'Hậu trường thu âm và thử nghiệm hòa âm mới cùng ekip sản xuất trong phòng thu riêng.',
        reason: 'Lượng người đăng ký lớn giúp video nhanh chóng đứng top thịnh hành V-Pop.',
        hint: 'Sơn Tùng',
      },
      {
        title: `MixiGaming — Talkshow Đêm Khuya & Highlights Giải Trí Cùng Anh Em`,
        channelName: 'MixiGaming',
        channelHandle: '@mixigaming',
        category: 'variety',
        duration: '26:15',
        views: 1_120_000,
        subs: 7_850_000,
        insta: 3_200_000,
        summary: 'Buổi livestream trò chuyện hài hước thu hút hơn trăm nghìn mắt xem cùng lúc.',
        reason: 'Kênh streamer hàng đầu Việt Nam giữ nhiệt đều trên tab Thịnh hành.',
        hint: 'MixiGaming',
      },
      {
        title: `HIEUTHUHAI & Tổ Đội — Hậu trường tập duyệt trước đêm diễn cuối tuần`,
        channelName: 'HIEUTHUHAI',
        channelHandle: '@hieuthuhai',
        category: 'stage',
        duration: '16:34',
        views: 685_000,
        subs: 1_350_000,
        insta: 2_600_000,
        summary: 'Không khí tập luyện vui nhộn xen lẫn áp lực chạy nước rút của ekip trước giờ G.',
        reason: 'Tương tác đều từ cộng đồng fan nhạc trẻ TP.HCM và Hà Nội.',
        hint: 'HIEUTHUHAI',
      },
      {
        title: `Đen Vâu — Live Acoustic Session Giữa Rừng Thông (Official)`,
        channelName: 'Đen Vâu Official',
        channelHandle: '@denvauofficial',
        category: 'music',
        duration: '5:08',
        views: 840_000,
        subs: 5_200_000,
        insta: 2_400_000,
        summary: 'Bản phối mộc mạc gần gũi với lời rap tự sự đời thường được khán giả chia sẻ rộng rãi.',
        reason: 'Lượt nghe tự nhiên bền bỉ ngay sau khi ra mắt.',
        hint: 'Đen Vâu',
      },
    ],
  };

  const marketVideos = [
    ...(topContacts[0]
      ? [
          {
            title: `[LIVE STAGE 4K] ${topContacts[0].name} — Spotlight Showcase (${regionMeta.hubs[0] || 'Live'})`,
            channelName: topContacts[0].name,
            channelHandle: topContacts[0].handle,
            category: 'stage' as const,
            duration: '4:19',
            views: Math.max(185_000, Math.round((topContacts[0].followers || 600_000) * 0.14)),
            subs: Math.max(85_000, Math.round((topContacts[0].followers || 600_000) * 0.38)),
            insta: topContacts[0].followers || 600_000,
            summary: `Màn trình diễn live của ${topContacts[0].name} tại ${regionMeta.hubs[0] || 'sân khấu chính'} thu hút lượng lớn khán giả.`,
            reason: `Fancam của ${topContacts[0].name} đang leo top nhờ độ phủ sóng sẵn có trong giới.`,
            hint: topContacts[0].name,
          },
        ]
      : []),
    ...(topContacts[1]
      ? [
          {
            title: `Phỏng vấn độc quyền ${topContacts[1].name} trên ${regionMeta.mediaOutlets[0] || 'Press Desk'}`,
            channelName: regionMeta.mediaOutlets[0] || 'Entertainment Press',
            channelHandle: makeShowbizHandle(regionMeta.mediaOutlets[0] || 'press'),
            category: 'interview' as const,
            duration: '14:25',
            views: Math.max(142_000, Math.round((topContacts[1].followers || 450_000) * 0.11)),
            subs: 2_450_000,
            insta: 1_920_000,
            summary: `${topContacts[1].name} chia sẻ về kế hoạch phát hành dự án và góc nhìn thị trường ${regionMeta.shortLabel}.`,
            reason: 'Đoạn trích phỏng vấn đang được các trang tin giải trí dẫn lại.',
            hint: topContacts[1].name,
          },
        ]
      : []),
    ...(regionalFallbackTemplates[region] || regionalFallbackTemplates.us_west_global),
  ];

  for (const mv of marketVideos) {
    if (items.length >= 6) break;
    items.push({
      id: `sb_tr_mkt_${items.length}_${now}`,
      rank: items.length + 1,
      prevRank: prevMap.get(normalizeCharacterKey(mv.title)),
      title: mv.title,
      channelName: mv.channelName,
      channelHandle: mv.channelHandle,
      verified: true,
      channelSubscribers: mv.subs,
      channelInstaFollowers: mv.insta,
      category: mv.category,
      viewsCount: mv.views,
      likesCount: Math.round(mv.views * 0.085),
      commentsCount: Math.round(mv.views * 0.0065),
      durationLabel: mv.duration,
      publishedLabel: clockLabel,
      summary: mv.summary,
      storyReason: mv.reason,
      isMcRelated: false,
      thumbnailData: resolveBestThumbnailFromSave(state, phone, [mv.hint, mv.channelName]),
      accentGradient: TRENDING_GRADIENTS[items.length % TRENDING_GRADIENTS.length],
      updatedAt: now,
    });
  }

  return items
    .sort((a, b) => b.viewsCount - a.viewsCount)
    .map((it, idx) => ({ ...it, rank: idx + 1 }));
}

export async function refreshShowbizTrendingWithAi(
  state: ArkState,
  phone: ShowbizPhoneState,
): Promise<{ ok: boolean; items: ShowbizTrendingItem[]; usedAi: boolean; note: string }> {
  const runtime = resolveShowbizPhoneRuntimeSummary(state.config);
  const mc = getShowbizMcProfile(state);
  const clockLabel = getStoryClockCompactLabel(state);
  const now = Date.now();
  const region = resolveShowbizRegion(state, phone);
  const regionMeta = getShowbizRegionMeta(region);
  const fame = evaluateMainShowbizFame(state, { ...phone, activeRegion: region });
  const protectedMainKeys = buildShowbizProtectedMainKeys(state);
  const extraWorkTitleKeys = buildShowbizWorkTitleKeys(phone);
  const prevRanks = new Map(
    (phone.trendingVideos || []).map((v) => [normalizeCharacterKey(v.title), v.rank]),
  );

  if (!runtime.isReady) {
    const fallback = buildFallbackTrendingVideos(state, phone);
    return {
      ok: true,
      items: fallback,
      usedAi: false,
      note: `Đã cập nhật Top Trending (${regionMeta.shortLabel}) bám sát fame & bối cảnh thực tế.`,
    };
  }

  try {
    const effectiveState = buildShowbizPhoneEffectiveState(state);
    const context = buildCompactStoryContext(state, phone);
    const prompt = [
      `Dựa trên khu vực/thị trường "${regionMeta.label}" và ngữ cảnh hiện tại trong game, hãy tạo bảng TOP TRENDING (6–8 video/MV/livestream/sự kiện hot nhất lúc ${clockLabel}) trên YouTube.`,
      `QUY TẮC KHU VỰC & ĐA DẠNG NỘI DUNG BẮT BUỘC:`,
      `- Mọi kênh, nghệ sĩ, hãng đĩa, streamer, vlogger và tòa soạn PHẢI thuộc đúng khu vực/thị trường "${regionMeta.label}" (${regionMeta.hubs.join(', ')}).`,
      region !== 'vpop_vietnam'
        ? `- TUYỆT ĐỐI KHÔNG chèn nghệ sĩ/streamer địa phương Việt Nam (như Sơn Tùng, HIEUTHUHAI, Đen Vâu, Độ Mixi...) vào Top Trending của thị trường "${regionMeta.shortLabel}"!`
        : `- Bám sát hệ sinh thái V-Pop & giải trí Việt Nam kết hợp một vài siêu sao toàn cầu nổi bật.`,
      `- Đa dạng loại nhà sáng tạo: kết hợp ca sĩ/rapper/nhãn đĩa lớn, streamer nổi tiếng (VD: IShowSpeed, Kai Cenat, CaseOh, Ludwig, Sidemen... tùy khu vực), vlogger giải trí và phỏng vấn âm nhạc — KHÔNG chỉ có mỗi âm nhạc và KHÔNG xoay quanh Main.`,
      `QUY TẮC FAME THỰC TẾ & CHỐNG ƯU TIÊN MAIN:`,
      `- Hiện trạng của Main (${mc.name} / ${mc.handle}): ${fame.tierLabel} — YouTube ${formatCompactMediaCount(fame.youtubeSubscribers)} sub · Instagram ${formatCompactMediaCount(fame.instaFollowers)} follow.`,
      fame.canEnterTopTrending
        ? `- Main đã có nền tảng nhất định (${fame.tierLabel}), có thể xuất hiện tối đa 1 video ở thứ hạng hợp lý (từ #${fame.maxMainTrendingRank} trở xuống) nếu thực sự có sản phẩm/sự kiện mới; các vị trí còn lại PHẢI là thế giới bên ngoài tự vận hành.`
        : `- Main HIỆN CHƯA ĐỦ FAME / ĐỘ VIRAL để lọt Top Trending! TUYỆT ĐỐI KHÔNG ép video của Main lên Top Trending và KHÔNG bơm view/tim ảo. 100% Top Trending phải là nghệ sĩ, streamer, vlogger và sự kiện lớn của thị trường "${regionMeta.shortLabel}".`,
      `- TUYỆT ĐỐI KHÔNG dùng tên rác (nhân vật anime, ngày thứ, công cụ kỹ thuật).`,
      `- Viết mô tả & tiêu đề bằng tiếng Việt tự nhiên (giữ nguyên tên riêng nghệ sĩ/kênh/địa danh quốc tế).`,
      `- Chỉ trả về JSON thuần theo cấu trúc:`,
      `{"items":[{"rank":1,"title":"...","channelName":"...","channelHandle":"@...","channelSubscribers":19400000,"channelInstaFollowers":18700000,"verified":true,"category":"music|drama|stage|variety|vlog|interview","viewsCount":1450000,"likesCount":112000,"commentsCount":8800,"durationLabel":"3:45","publishedLabel":"Vừa lên sóng · ${clockLabel}","summary":"1-2 câu mô tả video","storyReason":"Lý do lọt Top Trending bám sát thị trường ${regionMeta.shortLabel}","isMcRelated":false,"relatedCharacter":"tên nhân vật chính của video"}]}`,
      ``,
      context,
    ].join('\n');

    const res = await callAiJsonOrTextDetailed(effectiveState, prompt, {
      systemPrompt: `Bạn là hệ thống thuật toán YouTube Trending thực tế trong thế giới giải trí hiện đại. Luôn bám sát fame thật, lượng sub/follower và diễn biến thực tế lúc ${clockLabel}, không bơm view ảo. ${SHOWBIZ_BOUNDARY_RULE}`,
      taskSlot: 'showbizPhone',
      timeoutMs: 45000,
      maxTokens: 2800,
      logPrefix: '[ShowbizVideo:Trending]',
    });

    if (!res.ok || !res.text) {
      const fallback = buildFallbackTrendingVideos(state, phone);
      return {
        ok: true,
        items: fallback,
        usedAi: false,
        note: `Đã cập nhật Top Trending cục bộ (${res.errorMessage || 'AI không phản hồi'}).`,
      };
    }

    const parsed = tryParseJsonPayload<{ items?: Array<Record<string, unknown>> } | Array<Record<string, unknown>>>(res.text);
    const rawList = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.items)
        ? parsed.items
        : [];

    if (!rawList.length) {
      const fallback = buildFallbackTrendingVideos(state, phone);
      return {
        ok: true,
        items: fallback,
        usedAi: false,
        note: 'Đã cập nhật Top Trending từ dữ liệu save hiện tại.',
      };
    }

    const validCats = new Set<ShowbizTrendingCategory>([
      'music',
      'drama',
      'stage',
      'variety',
      'vlog',
      'interview',
    ]);

    const items: ShowbizTrendingItem[] = rawList
      .map((raw, idx): ShowbizTrendingItem | null => {
        const title = typeof raw.title === 'string' ? raw.title.trim().slice(0, 140) : '';
        if (!title) return null;
        const channelName =
          typeof raw.channelName === 'string' && raw.channelName.trim()
            ? raw.channelName.trim().slice(0, 64)
            : 'Showbiz Official';

        // Chặn kênh tên rác (anime, ngày thứ, công cụ kỹ thuật, sân vận động, tu tiên)
        if (
          isShowbizStrictNonRealPersonName(channelName, {
            protectedKeys: protectedMainKeys,
            extraWorkTitleKeys,
            allowMediaOrFanAccount: true,
          })
        ) {
          return null;
        }

        const catRaw = String(raw.category || 'music').trim().toLowerCase() as ShowbizTrendingCategory;
        const category: ShowbizTrendingCategory = validCats.has(catRaw) ? catRaw : 'music';
        const relatedHint = typeof raw.relatedCharacter === 'string' ? raw.relatedCharacter : '';

        const matchedRelease = (phone.musicReleases || []).find((r) => {
          const rKey = normalizeCharacterKey(r.title);
          return rKey.length >= 2 && normalizeCharacterKey(title).includes(rKey);
        });

        const lowerTitle = title.toLowerCase();
        const lowerChannel = channelName.toLowerCase();
        const mentionsMc =
          Boolean(raw.isMcRelated || matchedRelease) ||
          (mc.name.length >= 2 &&
            (lowerTitle.includes(mc.name.toLowerCase()) ||
              lowerChannel.includes(mc.name.toLowerCase()))) ||
          (mc.realName.length >= 2 &&
            (lowerTitle.includes(mc.realName.toLowerCase()) ||
              lowerChannel.includes(mc.realName.toLowerCase())));

        // Nếu Main chưa đủ fame/viral thực tế, chặn AI tự ý nhét video của Main lên Top Trending
        if (
          mentionsMc &&
          !fame.canEnterTopTrending &&
          (!matchedRelease || matchedRelease.viewsCount < 65_000)
        ) {
          return null;
        }

        const fallbackAudience = resolveChannelAudienceStats(
          channelName,
          phone,
          mc,
          fame,
        );
        const channelSubscribers = mentionsMc && lowerChannel.includes(mc.name.toLowerCase())
          ? fame.youtubeSubscribers
          : typeof raw.channelSubscribers === 'number' &&
              Number.isFinite(raw.channelSubscribers) &&
              raw.channelSubscribers > 0
            ? Math.round(raw.channelSubscribers)
            : fallbackAudience.subscribers;
        const channelInstaFollowers = mentionsMc && lowerChannel.includes(mc.name.toLowerCase())
          ? fame.instaFollowers
          : typeof raw.channelInstaFollowers === 'number' &&
              Number.isFinite(raw.channelInstaFollowers) &&
              raw.channelInstaFollowers > 0
            ? Math.round(raw.channelInstaFollowers)
            : fallbackAudience.instaFollowers;

        let viewsCount =
          typeof raw.viewsCount === 'number' && Number.isFinite(raw.viewsCount)
            ? Math.max(800, Math.round(raw.viewsCount))
            : Math.round(480_000 / (idx + 1) + 45_000);
        if (matchedRelease) {
          viewsCount = Math.min(
            Math.max(matchedRelease.viewsCount, Math.round(fame.hardViewsCapPerWave * 1.15)),
            viewsCount,
          );
        } else if (mentionsMc) {
          viewsCount = Math.min(viewsCount, Math.round(fame.hardViewsCapPerWave * 1.4));
        }

        const likesCount =
          typeof raw.likesCount === 'number' && Number.isFinite(raw.likesCount)
            ? Math.min(Math.round(viewsCount * 0.25), Math.max(80, Math.round(raw.likesCount)))
            : Math.max(80, Math.round(viewsCount * 0.085));
        const commentsCount =
          typeof raw.commentsCount === 'number' && Number.isFinite(raw.commentsCount)
            ? Math.min(Math.round(likesCount * 0.4), Math.max(12, Math.round(raw.commentsCount)))
            : Math.max(12, Math.round(likesCount * 0.08));

        const thumbnailData =
          matchedRelease?.coverAvatarData ||
          resolveBestThumbnailFromSave(state, phone, [relatedHint, channelName, title]);

        return {
          id: `sb_tr_ai_${now}_${idx}`,
          rank: idx + 1,
          prevRank: prevRanks.get(normalizeCharacterKey(title)),
          title,
          channelName,
          channelHandle:
            typeof raw.channelHandle === 'string' && raw.channelHandle.trim()
              ? raw.channelHandle.trim().startsWith('@')
                ? raw.channelHandle.trim().slice(0, 36)
                : `@${raw.channelHandle.trim().slice(0, 35)}`
              : makeShowbizHandle(channelName, idx + 1),
          verified: raw.verified !== false && channelSubscribers >= 100_000,
          channelSubscribers,
          channelInstaFollowers,
          category,
          viewsCount,
          likesCount,
          commentsCount,
          durationLabel:
            typeof raw.durationLabel === 'string' && raw.durationLabel.trim()
              ? raw.durationLabel.trim().slice(0, 14)
              : category === 'music'
                ? '3:42'
                : '9:18',
          publishedLabel:
            typeof raw.publishedLabel === 'string' && raw.publishedLabel.trim()
              ? raw.publishedLabel.trim().slice(0, 48)
              : clockLabel,
          summary:
            typeof raw.summary === 'string' && raw.summary.trim()
              ? raw.summary.trim().slice(0, 240)
              : '',
          storyReason:
            typeof raw.storyReason === 'string' && raw.storyReason.trim()
              ? raw.storyReason.trim().slice(0, 180)
              : `Đang thịnh hành lúc ${clockLabel}.`,
          isMcRelated: mentionsMc,
          ...(matchedRelease ? { releaseId: matchedRelease.id } : {}),
          ...(thumbnailData ? { thumbnailData } : {}),
          accentGradient: TRENDING_GRADIENTS[idx % TRENDING_GRADIENTS.length],
          updatedAt: now,
        };
      })
      .filter((x): x is ShowbizTrendingItem => Boolean(x))
      .sort((a, b) => b.viewsCount - a.viewsCount)
      .slice(0, 10)
      .map((it, idx) => ({ ...it, rank: idx + 1 }));

    const finalItems = items.length >= 3 ? items : buildFallbackTrendingVideos(state, phone);

    return {
      ok: true,
      items: finalItems,
      usedAi: items.length >= 3,
      note: `Đã làm mới Top Trending theo fame & diễn biến thực tế (${clockLabel}).`,
    };
  } catch {
    const fallback = buildFallbackTrendingVideos(state, phone);
    return {
      ok: true,
      items: fallback,
      usedAi: false,
      note: 'Đã cập nhật Top Trending từ dữ liệu hiện tại trong save.',
    };
  }
}

function buildFallbackMusicComments(
  state: ArkState,
  phone: ShowbizPhoneState,
  release: ShowbizMusicRelease,
  isInitialUpload: boolean,
): {
  comments: ShowbizMusicComment[];
  deltaViews: number;
  deltaLikes: number;
  deltaShares: number;
  deltaYoutubeSubs: number;
  deltaInstaFollowers: number;
  trendingRank?: number;
  buzzSummary: string;
} {
  const clockLabel = getStoryClockCompactLabel(state);
  const now = Date.now();
  const fame = evaluateMainShowbizFame(state, phone);
  const seed = stableSeedFromText(`${release.id}_${release.viewsCount}_${isInitialUpload}`);
  const ratio = (seed % 100) / 100;
  const [minV, maxV] = isInitialUpload ? fame.initialViewsRange : fame.refreshViewsRange;
  const deltaViews = Math.max(120, Math.round(minV + (maxV - minV) * (0.25 + ratio * 0.65)));
  const deltaLikes = Math.max(14, Math.round(deltaViews * fame.likeRate));
  const deltaShares = Math.max(2, Math.round(deltaViews * fame.shareRate));
  const deltaYoutubeSubs = Math.max(4, Math.round(deltaViews * fame.subConversionRate));
  const deltaInstaFollowers = Math.max(6, Math.round(deltaViews * fame.instaConversionRate));
  const totalAfter = release.viewsCount + deltaViews;

  const isLowFame = fame.tier === 'unknown' || fame.tier === 'rookie';
  const commentLikeScale = isLowFame ? 0.04 : fame.tier === 'rising' ? 0.25 : 1;

  const protectedMainKeys = buildShowbizProtectedMainKeys(state);
  const extraWorkTitleKeys = buildShowbizWorkTitleKeys(phone);
  const knownNpc = (phone.contacts || []).find(
    (c) =>
      c.contactChannel !== 'fan' &&
      c.contactChannel !== 'stranger' &&
      !isShowbizStrictNonRealPersonName(c.name, {
        protectedKeys: protectedMainKeys,
        extraWorkTitleKeys,
      }),
  );

  const region = resolveShowbizRegion(state, phone);
  const regionMeta = getShowbizRegionMeta(region);
  const lyricAnalysis = analyzeReleaseLyrics(release);
  const quote1 = lyricAnalysis.highlightedQuotes[0] || '';
  const quote2 = lyricAnalysis.highlightedQuotes[1] || quote1;
  const moodStr = lyricAnalysis.moodTags[0] || `chất ${release.genre}`;
  const isVnRegion = region === 'vpop_vietnam';
  const epTracks = Array.isArray(release.tracks) ? release.tracks : [];
  const isMultiTrackEp = epTracks.length >= 2;
  const tq1 = lyricAnalysis.trackQuotes[0];
  const tq2 = lyricAnalysis.trackQuotes[1] || tq1;
  const tq3 = lyricAnalysis.trackQuotes[2] || tq2 || tq1;

  const comments: ShowbizMusicComment[] = [
    {
      id: `sb_mc_${now}_1`,
      authorName: isVnRegion
        ? isLowFame
          ? 'Thính Giả Đêm Muộn'
          : 'Mây Đu Idol 24/7'
        : isLowFame
          ? 'LateNightVinyl'
          : 'CoastlineStans',
      authorHandle: isVnRegion
        ? isLowFame
          ? '@thinhgiademmuon'
          : '@mayduidol'
        : isLowFame
          ? '@latenightvinyl'
          : '@coastlinestans',
      tone: isLowFame ? 'fan' : 'stan',
      badgeLabel: isLowFame ? 'Người nghe mới' : 'Fan cứng',
      text:
        isMultiTrackEp && tq1
          ? tq1.quote
            ? `Nghe liền mạch cả EP ${epTracks.length} bài "${release.title}" mà mê nhất Track #${String(tq1.trackNumber).padStart(2, '0')} "${tq1.title}"!! Đoạn ${tq1.presetLabel} câu "${tq1.quote}" nổi da gà thật sự, đúng chất ${release.artistName}.`
            : `Nghe xuyên suốt EP ${epTracks.length} bài "${release.title}" xong phải replay ngay Track #${String(tq1.trackNumber).padStart(2, '0')} "${tq1.title}"!! Màu ${release.genre} của ${release.artistName} cực kỳ liền mạch.`
          : quote1
            ? `Nghe tới đoạn ${lyricAnalysis.focusPresetLabel} câu "${quote1}" mà nổi da gà luôn!! ${release.artistName} viết lời ${moodStr} — ${pickGenreAudienceReaction(release.genre, now)}`
            : isLowFame
              ? `Tình cờ thuật toán đề xuất "${release.title}" của ${release.artistName}, ${pickGenreAudienceReaction(release.genre, now)} Bấm sub ủng hộ kênh mới!`
              : `Cắm tai nghe ngay giây đầu tiên!! "${release.title}" (${release.genre}) của ${release.artistName}: ${pickGenreAudienceReaction(release.genre, now)}`,
      likes: Math.max(4, Math.round((isInitialUpload ? 840 : 1620) * commentLikeScale)),
      createdAt: now - 4000,
      storyTimeLabel: clockLabel,
    },
    {
      id: `sb_mc_${now}_2`,
      authorName: isVnRegion ? 'Khách Qua Đường Nghe Nhạc' : 'PasserbyEars',
      authorHandle: isVnRegion ? '@passerby_ears_vn' : '@passerby_ears',
      tone: 'netizen',
      badgeLabel: 'Người nghe',
      text:
        isMultiTrackEp && tq2
          ? tq2.quote
            ? `Không phải fan sẵn nhưng bấm nghe thử EP "${release.title}" thì bị kẹt ở Track #${String(tq2.trackNumber).padStart(2, '0')} "${tq2.title}" — đoạn ${tq2.presetLabel} câu "${tq2.quote}" rất giàu hình ảnh.`
            : `Ấn tượng cách sắp xếp tracklist của EP "${release.title}", chuyển từ "${tq1?.title || 'bài mở đầu'}" sang Track #${String(tq2.trackNumber).padStart(2, '0')} "${tq2.title}" mượt bất ngờ.`
          : quote2
            ? `Không phải fan sẵn nhưng đoạn 4 bar (${lyricAnalysis.focusPresetLabel}) có câu "${quote2}" thực sự có hình ảnh. ${pickGenreAudienceReaction(release.genre, now + 1)}`
            : isLowFame
              ? `Chưa nghe tên ${release.artistName} bao giờ nhưng bài "${release.title}" (${resolveMusicGenreProfile(release.genre).shortLabel}) phối khí khá sạch và dễ nghe. Mong kênh ra thêm bài đều tay.`
              : `Thấy mọi người share "${release.title}" trên bảng tin ${regionMeta.shortLabel} nên bấm nghe thử. ${pickGenreAudienceReaction(release.genre, now + 2)}`,
      likes: Math.max(2, Math.round((isInitialUpload ? 520 : 1120) * commentLikeScale)),
      createdAt: now - 3000,
      storyTimeLabel: clockLabel,
    },
    {
      id: `sb_mc_${now}_3`,
      authorName: isVnRegion ? 'Góc Soi Beat' : 'CritiqueCheck',
      authorHandle: isVnRegion ? '@soibeat_vn' : '@critiquecheck',
      tone: 'hater',
      badgeLabel: isLowFame ? 'Góp ý thẳng' : 'Khó tính',
      text:
        isMultiTrackEp && tq3
          ? tq3.quote
            ? `Cả EP có vài điểm sáng nhưng Track #${String(tq3.trackNumber).padStart(2, '0')} "${tq3.title}" câu "${tq3.quote}" đẩy nhịp vẫn hơi an toàn, thêm cú bẻ beat sẽ đắt giá hơn.`
            : `EP "${release.title}" có concept ổn nhưng nhịp giữa Track #${String(tq3.trackNumber).padStart(2, '0')} "${tq3.title}" hơi lặp màu với nửa đầu, cần điểm nhấn mạnh tay hơn.`
          : quote1
            ? `Câu "${quote1}" ở đoạn ${lyricAnalysis.focusPresetLabel} có ý tứ ổn nhưng cách đẩy nhịp sang đoạn sau vẫn hơi an toàn, thêm chút biến tấu vocal sẽ bứt phá hơn.`
            : isLowFame
              ? `Đoạn verse đầu nghe ổn nhưng cao trào điệp khúc vẫn còn hơi an toàn, cần thêm điểm nhấn nếu muốn bứt ra khỏi tệp người nghe nhỏ.`
              : `Nghe cũng tạm ổn thôi chứ chưa tới mức bùng nổ bảng xếp hạng ngay đâu, để xem giữ nhiệt được bao lâu.`,
      likes: Math.max(1, Math.round((isInitialUpload ? 140 : 280) * commentLikeScale)),
      createdAt: now - 2000,
      storyTimeLabel: clockLabel,
    },
    {
      id: `sb_mc_${now}_4`,
      authorName: isVnRegion ? 'Minh Khoa Mixing' : 'Devon Cole Mixing',
      authorHandle: isVnRegion ? '@khoa_mixmaster' : '@devoncole_mix',
      tone: 'critic',
      badgeLabel: 'Producer',
      text:
        isMultiTrackEp
          ? `Xét tổng thể cấu trúc EP ${epTracks.length} bài "${release.title}": khâu sequencing & xử lý vocal giữ đúng tinh thần ${moodStr}. ${tq1 ? `Nên cắt đúng 4 bar ${tq1.presetLabel} của Track #${String(tq1.trackNumber).padStart(2, '0')} "${tq1.title}" làm focus single kéo stream.` : ''}`
          : lyricAnalysis.hasLyrics
            ? `Xét góc độ sản xuất: phần xử lý vocal ở ${lyricAnalysis.focusPresetLabel} bám đúng tinh thần ${moodStr}. Nếu ${release.artistName} cắt đúng 4 bar này làm teaser TikTok/Reels sẽ kéo sub tự nhiên rất tốt.`
            : `Phần phối khí ${release.genre} xử lý vocal gọn, nhịp chuyển đoạn mượt. Nếu ${release.artistName} giữ phong độ này vài sản phẩm nữa sẽ kéo tệp sub tự nhiên rất tốt.`,
      likes: Math.max(3, Math.round((isInitialUpload ? 420 : 880) * commentLikeScale)),
      createdAt: now - 1000,
      storyTimeLabel: clockLabel,
    },
  ];

  if (knownNpc) {
    comments.push({
      id: `sb_mc_${now}_5`,
      authorName: knownNpc.name,
      authorHandle: knownNpc.handle,
      tone: 'npc',
      badgeLabel: knownNpc.role || 'Quen biết',
      text:
        isMultiTrackEp && tq1
          ? `Chúc mừng ra mắt EP "${release.title}" nhé ${release.artistName}! Nghe xong cả ${epTracks.length} track mà ấn tượng nhất "${tq1.title}"${tq1.quote ? ` — câu "${tq1.quote}" đúng chất cậu luôn` : ''}.`
          : quote1
            ? `Chúc mừng ra mắt "${release.title}" nhé ${release.artistName}! Nghe câu "${quote1}" mà thấy rõ chất riêng của cậu luôn.`
            : `Chúc mừng ra mắt "${release.title}" nhé ${release.artistName}! Nghe xong là nhớ ngay không khí hôm trước luôn.`,
      likes: Math.max(6, Math.round((isInitialUpload ? 1400 : 2600) * commentLikeScale)),
      createdAt: now,
      storyTimeLabel: clockLabel,
    });
  }

  const earnedTrendingRank =
    fame.canEnterTopTrending || totalAfter >= 85_000
      ? Math.max(
          fame.maxMainTrendingRank,
          Math.min(20, release.trendingRank ? release.trendingRank - 1 : fame.maxMainTrendingRank + 3),
        )
      : undefined;

  return {
    comments,
    deltaViews,
    deltaLikes,
    deltaShares,
    deltaYoutubeSubs,
    deltaInstaFollowers,
    trendingRank: earnedTrendingRank,
    buzzSummary: isLowFame
      ? `Phản hồi ban đầu tích cực từ khán giả nghe đoạn ${lyricAnalysis.focusPresetLabel} lúc ${clockLabel} (+${formatCompactMediaCount(deltaViews)} view, +${formatCompactMediaCount(deltaYoutubeSubs)} sub YT).`
      : `Lượng tương tác tăng trưởng tự nhiên lúc ${clockLabel}: +${formatCompactMediaCount(deltaViews)} lượt xem, +${formatCompactMediaCount(deltaYoutubeSubs)} sub YT.`,
  };
}

export async function generateMusicFanReactionsWithAi(
  state: ArkState,
  phone: ShowbizPhoneState,
  release: ShowbizMusicRelease,
  options?: { isInitialUpload?: boolean },
): Promise<{
  ok: boolean;
  newComments: ShowbizMusicComment[];
  deltaViews: number;
  deltaLikes: number;
  deltaShares: number;
  deltaYoutubeSubs: number;
  deltaInstaFollowers: number;
  trendingRank?: number;
  fanBuzzSummary: string;
  usedAi: boolean;
}> {
  const isInitialUpload = Boolean(options?.isInitialUpload);
  const runtime = resolveShowbizPhoneRuntimeSummary(state.config);
  const clockLabel = getStoryClockCompactLabel(state);
  const now = Date.now();
  const region = resolveShowbizRegion(state, phone);
  const regionMeta = getShowbizRegionMeta(region);
  const fame = evaluateMainShowbizFame(state, { ...phone, activeRegion: region });
  const lyricAnalysis = analyzeReleaseLyrics(release);
  const protectedMainKeys = buildShowbizProtectedMainKeys(state);
  const extraWorkTitleKeys = buildShowbizWorkTitleKeys(phone);

  if (!runtime.isReady) {
    const fb = buildFallbackMusicComments(state, phone, release, isInitialUpload);
    return {
      ok: true,
      newComments: fb.comments,
      deltaViews: fb.deltaViews,
      deltaLikes: fb.deltaLikes,
      deltaShares: fb.deltaShares,
      deltaYoutubeSubs: fb.deltaYoutubeSubs,
      deltaInstaFollowers: fb.deltaInstaFollowers,
      trendingRank: fb.trendingRank,
      fanBuzzSummary: fb.buzzSummary,
      usedAi: false,
    };
  }

  try {
    const effectiveState = buildShowbizPhoneEffectiveState(state);
    const context = buildCompactStoryContext(state, phone);
    const existingPreview = (release.comments || [])
      .slice(0, 6)
      .map((c) => `- ${c.authorName} [${c.tone}]: ${c.text}`)
      .join('\n');
    const [minV, maxV] = isInitialUpload ? fame.initialViewsRange : fame.refreshViewsRange;

    const fullLyricsBlock = (release.lyrics || '').trim().slice(0, 12000);
    const coverMetaDesc = (release.coverDescription || release.coverPrompt || '').trim();
    const featTag = release.featuringArtist
      ? ` (ft. ${release.featuringArtist}${release.featuringRole ? ` · ${release.featuringRole}` : ''})`
      : '';
    const epTracks = Array.isArray(release.tracks) ? release.tracks : [];
    const epTracklistBlock =
      epTracks.length > 0
        ? epTracks
            .slice(0, 14)
            .map((tr) => {
              const num = String(tr.trackNumber).padStart(2, '0');
              const feat = tr.featuredArtist ? ` (feat. ${tr.featuredArtist})` : '';
              const trConcept = (tr.description || '').trim();
              const trLyricsSnippet = (tr.lyrics || '').trim().slice(0, 1200);
              return [
                `  Track #${num}: "${tr.title}"${feat}${trConcept ? ` — Concept: ${trConcept.slice(0, 160)}` : ''}`,
                trLyricsSnippet ? `    Full Lyrics:\n${trLyricsSnippet}` : '',
              ]
                .filter(Boolean)
                .join('\n');
            })
            .join('\n')
        : '';

    const prompt = [
      `Nghệ sĩ ${release.artistName}${featTag} (${release.artistHandle}) tại thị trường "${regionMeta.label}" vừa ${isInitialUpload ? 'PHÁT HÀNH MỚI' : 'CẬP NHẬT TƯƠNG TÁC THỜI GIAN THỰC CHO'} sản phẩm âm nhạc sau:`,
      `- Tên sản phẩm: "${release.title}"${featTag} (${release.releaseType.toUpperCase()}${epTracks.length > 0 ? ` · ${epTracks.length} track` : ''})`,
      `- Thể loại / Phong cách: ${release.genre}`,
      `- Concept / Mô tả chung: ${release.description || '(không ghi thêm)'}`,
      coverMetaDesc
        ? `- ẢNH BÌA CHÍNH THỨC (PHẢI BÁM ĐÚNG, KHÔNG ĐƯỢC BỊA ẢNH BÌA KHÁC): ${coverMetaDesc}`
        : '',
      release.billboardCurrentRank
        ? `- Thứ hạng BXH hiện tại: #${release.billboardCurrentRank} Billboard Hot 100${release.spotifyStreams ? ` · ${formatCompactMediaCount(release.spotifyStreams)} lượt stream Spotify` : ''}`
        : release.spotifyStreams
          ? `- Lượt stream Spotify: ${formatCompactMediaCount(release.spotifyStreams)}`
          : '',
      epTracklistBlock
        ? `- TRACKLIST CHI TIẾT CỦA EP / MINI ALBUM (${epTracks.length} ca khúc):\n${epTracklistBlock}`
        : '',
      !epTracklistBlock && fullLyricsBlock
        ? `- TOÀN BỘ LỜI BÀI HÁT CHÍNH THỨC (FULL LYRICS — NGHE TRỌN BÀI, KHÔNG CẮT 4 BAR):\n${fullLyricsBlock}`
        : '',
      `- Fame thực tế của chủ kênh: ${fame.tierLabel} (${formatCompactMediaCount(fame.youtubeSubscribers)} sub YouTube · ${formatCompactMediaCount(fame.instaFollowers)} follow Insta)`,
      `- Chỉ số bài hiện tại: ${release.viewsCount} lượt xem · ${release.likesCount} tim · ${release.sharesCount} chia sẻ`,
      `- Khoảng tăng lượt xem hợp lý cho đợt này: khoảng ${minV.toLocaleString('en-US')} đến ${maxV.toLocaleString('en-US')} lượt xem (TUYỆT ĐỐI KHÔNG bơm view/tim ảo vượt xa tầm fame hiện tại; nếu chủ kênh còn mới thì đặt "trendingRank": null).`,
      existingPreview ? `Bình luận trước đó (không lặp lại nguyên văn):\n${existingPreview}` : '',
      ``,
      `YÊU CẦU BẮT BUỘC VỀ BÌNH LUẬN ĐA SẮC THÁI SAU KHI NGHE TRỌN BÀI:`,
      epTracks.length > 0
        ? `- Đây là EP / Mini Album gồm ${epTracks.length} ca khúc. ÍT NHẤT 4 bình luận PHẢI gọi đúng tên/số thứ tự các track khác nhau trong Tracklist ở trên và trích dẫn tự nhiên câu lyric đắt giá, giai điệu, phối khí hoặc phần ft. của từng track — TUYỆT ĐỐI không khen chung chung.`
        : `- Khán giả đã nghe TRỌN VẸN toàn bộ bài hát (từ Verse, Pre-chorus, Chorus đến Bridge/Outro). KHÔNG ép định dạng "4 bar nghe thử". ÍT NHẤT 3–4 bình luận PHẢI trích dẫn tự nhiên những câu lyric đắt giá ở nhiều đoạn khác nhau, nhận xét về vibe, giai điệu, sản xuất âm nhạc${release.featuringArtist ? `, sự hòa quyện với ${release.featuringArtist}` : ''} hoặc concept ảnh bìa thật.`,
      `- Tên người bình luận & sắc thái cộng đồng phải khớp khu vực "${regionMeta.shortLabel}" (viết nội dung bình luận bằng tiếng Việt tự nhiên, giữ nguyên câu lyric tiếng Anh nếu lời là tiếng Anh).`,
      `- Tạo 5–6 bình luận đa sắc thái chân thực đúng tầm fame của kênh (kết hợp fan trung thành, người nghe mới qua đường, producer/nhà phê bình phân tích kỹ thuật mix-master/giai điệu, ý kiến tranh luận/trái chiều có cơ sở và 1 NPC đồng nghiệp nếu phù hợp).`,
      `- TUYỆT ĐỐI KHÔNG dùng tên rác (ngày thứ, nhân vật anime, sân vận động, công cụ kỹ thuật).`,
      `Chỉ trả về JSON thuần theo đúng cấu trúc:`,
      `{"deltaViews":${Math.round((minV + maxV) / 2)},"deltaLikes":${Math.round(((minV + maxV) / 2) * fame.likeRate)},"deltaShares":${Math.round(((minV + maxV) / 2) * fame.shareRate)},"trendingRank":${fame.canEnterTopTrending ? Math.max(fame.maxMainTrendingRank, 5) : 'null'},"fanBuzzSummary":"Tóm tắt 1 câu ngắn phản ứng đa chiều của cộng đồng sau khi nghe trọn bài","comments":[{"authorName":"...","authorHandle":"@...","tone":"stan|fan|netizen|hater|critic|npc","badgeLabel":"Người nghe|Fan cứng|CĐM|Góp ý|Producer|Đồng nghiệp","text":"Nội dung bình luận tự nhiên có nhắc đúng câu lyric/giai điệu/vibe của bài","likes":42}]}`,
      ``,
      context,
    ]
      .filter(Boolean)
      .join('\n');

    const res = await callAiJsonOrTextDetailed(effectiveState, prompt, {
      systemPrompt: `Bạn là hệ thống mô phỏng phản ứng khán giả & bình luận YouTube/âm nhạc chân thực theo đúng tầm danh tiếng thật trong save. Không bơm view ảo. ${SHOWBIZ_BOUNDARY_RULE}`,
      taskSlot: 'showbizPhone',
      timeoutMs: 45000,
      maxTokens: 1500,
      logPrefix: '[ShowbizMusic:FanReactions]',
    });

    if (!res.ok || !res.text) {
      const fb = buildFallbackMusicComments(state, phone, release, isInitialUpload);
      return {
        ok: true,
        newComments: fb.comments,
        deltaViews: fb.deltaViews,
        deltaLikes: fb.deltaLikes,
        deltaShares: fb.deltaShares,
        deltaYoutubeSubs: fb.deltaYoutubeSubs,
        deltaInstaFollowers: fb.deltaInstaFollowers,
        trendingRank: fb.trendingRank,
        fanBuzzSummary: fb.buzzSummary,
        usedAi: false,
      };
    }

    const parsed = tryParseJsonPayload<{
      deltaViews?: number;
      deltaLikes?: number;
      deltaShares?: number;
      trendingRank?: number | null;
      fanBuzzSummary?: string;
      comments?: Array<Record<string, unknown>>;
    }>(res.text);

    const validTones = new Set<ShowbizFanCommentTone>([
      'fan',
      'stan',
      'netizen',
      'hater',
      'critic',
      'npc',
    ]);
    const isLowFame = fame.tier === 'unknown' || fame.tier === 'rookie';
    const rawComments = Array.isArray(parsed?.comments) ? parsed.comments : [];
    const newComments: ShowbizMusicComment[] = rawComments
      .map((c, idx): ShowbizMusicComment | null => {
        const text = typeof c.text === 'string' ? c.text.trim().slice(0, 360) : '';
        if (!text) return null;
        const rawTone = String(c.tone || 'fan').trim().toLowerCase() as ShowbizFanCommentTone;
        const tone: ShowbizFanCommentTone = validTones.has(rawTone) ? rawTone : 'fan';
        const authorName =
          typeof c.authorName === 'string' && c.authorName.trim()
            ? c.authorName.trim().slice(0, 56)
            : 'Khán giả nghe nhạc';
        const authorHandle =
          typeof c.authorHandle === 'string' && c.authorHandle.trim()
            ? c.authorHandle.trim().startsWith('@')
              ? c.authorHandle.trim().slice(0, 36)
              : `@${c.authorHandle.trim().slice(0, 35)}`
            : makeShowbizHandle(authorName, idx + 1);

        if (
          isJunkShowbizSocialAuthor(authorName, authorHandle, {
            isMc: false,
            protectedMainKeys,
            extraWorkTitleKeys,
            allowMediaOrFanAccount: tone !== 'npc',
          })
        ) {
          return null;
        }

        const maxCommentLikes = isLowFame ? 180 : fame.tier === 'rising' ? 2_200 : 35_000;
        const rawLikes =
          typeof c.likes === 'number' && Number.isFinite(c.likes)
            ? Math.max(1, Math.round(c.likes))
            : Math.max(2, Math.round((isLowFame ? 38 : 640) / (idx + 1)));

        return {
          id: `sb_mc_ai_${now}_${idx}`,
          authorName,
          authorHandle,
          tone,
          badgeLabel:
            typeof c.badgeLabel === 'string' && c.badgeLabel.trim()
              ? c.badgeLabel.trim().slice(0, 28)
              : undefined,
          text,
          likes: Math.min(maxCommentLikes, rawLikes),
          createdAt: now - (rawComments.length - idx) * 1000,
          storyTimeLabel: clockLabel,
        };
      })
      .filter((x): x is ShowbizMusicComment => Boolean(x))
      .slice(0, 10);

    if (!newComments.length) {
      const fb = buildFallbackMusicComments(state, phone, release, isInitialUpload);
      return {
        ok: true,
        newComments: fb.comments,
        deltaViews: fb.deltaViews,
        deltaLikes: fb.deltaLikes,
        deltaShares: fb.deltaShares,
        deltaYoutubeSubs: fb.deltaYoutubeSubs,
        deltaInstaFollowers: fb.deltaInstaFollowers,
        trendingRank: fb.trendingRank,
        fanBuzzSummary: fb.buzzSummary,
        usedAi: false,
      };
    }

    const rawDeltaViews =
      typeof parsed?.deltaViews === 'number' && Number.isFinite(parsed.deltaViews)
        ? Math.round(parsed.deltaViews)
        : Math.round((minV + maxV) / 2);
    const deltaViews = Math.max(
      Math.round(minV * 0.6),
      Math.min(fame.hardViewsCapPerWave, rawDeltaViews),
    );
    const rawDeltaLikes =
      typeof parsed?.deltaLikes === 'number' && Number.isFinite(parsed.deltaLikes)
        ? Math.round(parsed.deltaLikes)
        : Math.round(deltaViews * fame.likeRate);
    const deltaLikes = Math.max(
      Math.max(8, Math.round(deltaViews * 0.04)),
      Math.min(Math.round(deltaViews * 0.24), rawDeltaLikes),
    );
    const rawDeltaShares =
      typeof parsed?.deltaShares === 'number' && Number.isFinite(parsed.deltaShares)
        ? Math.round(parsed.deltaShares)
        : Math.round(deltaViews * fame.shareRate);
    const deltaShares = Math.max(
      Math.max(1, Math.round(deltaViews * 0.008)),
      Math.min(Math.round(deltaLikes * 0.35), rawDeltaShares),
    );

    const deltaYoutubeSubs = Math.max(
      3,
      Math.round(deltaViews * fame.subConversionRate),
    );
    const deltaInstaFollowers = Math.max(
      5,
      Math.round(deltaViews * fame.instaConversionRate),
    );
    const totalAfter = release.viewsCount + deltaViews;
    const canRankNow = fame.canEnterTopTrending || totalAfter >= 65_000;
    const parsedRank =
      typeof parsed?.trendingRank === 'number' && Number.isFinite(parsed.trendingRank)
        ? Math.max(fame.maxMainTrendingRank, Math.min(30, Math.round(parsed.trendingRank)))
        : undefined;
    const trendingRank = canRankNow ? parsedRank ?? release.trendingRank : undefined;

    return {
      ok: true,
      newComments,
      deltaViews,
      deltaLikes,
      deltaShares,
      deltaYoutubeSubs,
      deltaInstaFollowers,
      trendingRank,
      fanBuzzSummary:
        typeof parsed?.fanBuzzSummary === 'string' && parsed.fanBuzzSummary.trim()
          ? parsed.fanBuzzSummary.trim().slice(0, 190)
          : `Lượt nghe tăng thêm +${formatCompactMediaCount(deltaViews)} lúc ${clockLabel}.`,
      usedAi: true,
    };
  } catch {
    const fb = buildFallbackMusicComments(state, phone, release, isInitialUpload);
    return {
      ok: true,
      newComments: fb.comments,
      deltaViews: fb.deltaViews,
      deltaLikes: fb.deltaLikes,
      deltaShares: fb.deltaShares,
      deltaYoutubeSubs: fb.deltaYoutubeSubs,
      deltaInstaFollowers: fb.deltaInstaFollowers,
      trendingRank: fb.trendingRank,
      fanBuzzSummary: fb.buzzSummary,
      usedAi: false,
    };
  }
}

export function buildYoutubeMilestoneStoryBridgePrompt(
  sync: YoutubeLeaderboardSyncResult,
  mcName: string,
): string {
  const regionMeta = getShowbizRegionMeta(sync.region);
  const rankText = sync.mainRankInTop100
    ? `đang xếp hạng #${sync.mainRankInTop100}/100 trên BXH Sub YouTube (${regionMeta.shortLabel})`
    : `hiện đang ở trạng thái "${sync.mainMilestone.badgeLabel}" — ${sync.mainMilestone.detailLabel}`;
  const nextLine = sync.nextTargetChannel
    ? `Mốc cạnh tranh Top 100: vượt qua kênh #${sync.nextTargetChannel.rank} ${sync.nextTargetChannel.name} (${formatCompactMediaCount(sync.nextTargetChannel.subscribers)} sub, còn thiếu ${formatCompactMediaCount(sync.subsNeededForNextRank)} sub).`
    : `Hiện đã vươn lên vị trí số 1 trên BXH Sub YouTube toàn bảng!`;

  return [
    `${mcName} mở ứng dụng ShowbizTube kiểm tra số liệu kênh cá nhân (${sync.mainEntry.name} ${sync.mainEntry.handle}): hiện đạt ${formatCompactMediaCount(sync.creatorStats.youtubeSubscribers)} lượt đăng ký YouTube, ${formatCompactMediaCount(sync.creatorStats.instaFollowers)} lượt theo dõi Instagram và ${formatCompactMediaCount(sync.creatorStats.spotifyMonthlyListeners || 0)} người nghe hàng tháng Spotify — ${rankText}.`,
    nextLine,
    `Hãy đưa cột mốc phát triển kênh và lộ trình sự nghiệp này vào mạch truyện chính một cách tự nhiên, đúng tầm danh tiếng thực tế hiện tại của ${mcName} tại khu vực ${regionMeta.label}.`,
  ].join('\n\n');
}

function buildFallbackNewsArticles(
  state: ArkState,
  phone: ShowbizPhoneState,
): ShowbizNewsArticle[] {
  const mc = getShowbizMcProfile(state);
  const clockLabel = getStoryClockCompactLabel(state);
  const now = Date.now();
  const region = resolveShowbizRegion(state, phone);
  const regionMeta = getShowbizRegionMeta(region);
  const fame = evaluateMainShowbizFame(state, { ...phone, activeRegion: region });
  const outlets = regionMeta.mediaOutlets;
  const articles: ShowbizNewsArticle[] = [];

  const dramaPost = (phone.posts || []).find((p) => p.isDrama && !p.isMc);
  const latestRelease = (phone.musicReleases || [])[0];
  const topNpc = (phone.contacts || []).find(
    (c) => c.contactChannel !== 'fan' && c.contactChannel !== 'stranger',
  );

  // 1. Tin tức thế giới giải trí vận hành độc lập theo đúng khu vực địa lý (KHÔNG xoay quanh Main)
  const worldHeadlinesByRegion: Record<
    ShowbizRegionId,
    Array<{
      headline: string;
      subheadline: string;
      category: ShowbizNewsCategory;
      outlet: string;
      byline: string;
      body: string[];
      quote: string;
      chars: string[];
      views: number;
      isBreaking?: boolean;
    }>
  > = {
    us_west_global: [
      {
        headline: 'Cuộc đua âm nhạc Bờ Tây: Kendrick Lamar & dàn producer Los Angeles khuấy đảo mùa lễ hội',
        subheadline: 'Các phòng thu lớn từ Inglewood tới West Hollywood kín lịch khi làn sóng album mới chuẩn bị đổ bộ Billboard.',
        category: 'music',
        outlet: outlets[0] || 'Variety',
        byline: 'Los Angeles Music Desk',
        body: [
          `Thị trường âm nhạc Los Angeles tuần này ghi nhận loạt động thái dồn dập từ các hãng đĩa lớn như Interscope, Atlantic và Republic trước thềm mùa phát hành cao điểm.`,
          `Các chuyên gia Billboard nhận định chất liệu West Coast pha trộn R&B tối giản và sản xuất live band đang chiếm ưu thế mạnh trên bảng xếp hạng streaming Bắc Mỹ.`,
          `Nhiều nghệ sĩ trẻ độc lập tại California cũng đang tận dụng nền tảng phân phối số để đưa demo trực tiếp tới các curator playlist lớn.`,
        ],
        quote: '"Los Angeles chưa bao giờ thiếu âm thanh mới — chỉ cần một bản thu đủ chân thật, cả bờ Tây sẽ nhắc tên bạn."',
        chars: ['Kendrick Lamar', 'Billie Eilish'],
        views: 218_400,
        isBreaking: true,
      },
      {
        headline: 'Làn sóng Livestream IRL bùng nổ Hollywood: IShowSpeed & Kai Cenat tái định nghĩa độ phủ sóng giải trí',
        subheadline: 'Các buổi phát sóng trực tiếp thu hút hàng trăm nghìn người xem đồng thời đang cạnh tranh trực diện với truyền hình truyền thống.',
        category: 'industry',
        outlet: outlets[3] || 'Complex',
        byline: 'Digital Culture Desk',
        body: [
          `Chỉ trong 48 giờ qua, các đoạn cắt từ chuỗi IRL stream tại Los Angeles của nhóm creator hàng đầu Mỹ đã thu về hàng chục triệu lượt xem trên YouTube và X.`,
          `Nhiều hãng đĩa lớn hiện xem việc hợp tác cùng streamer lớn là kênh đẩy viral hiệu quả ngang ngửa radio truyền thống.`,
        ],
        quote: '"Một khoảnh khắc tự phát trên livestream giờ có thể đưa một ca khúc lên Viral 50 nhanh hơn cả chiến dịch billboard triệu đô."',
        chars: ['IShowSpeed', 'Kai Cenat'],
        views: 174_200,
      },
      {
        headline: 'Thảm đỏ sự kiện Beverly Hills: Xu hướng tối giản cổ điển áp đảo mùa thời trang cuối năm',
        subheadline: 'Các nhà mốt lớn đồng loạt chọn những gương mặt nghệ sĩ có dấu ấn thẩm mỹ riêng cho chiến dịch mới tại California.',
        category: 'fashion',
        outlet: outlets[5] || 'The Hollywood Reporter',
        byline: 'Style & Culture',
        body: [
          `Đêm tiệc điện ảnh & âm nhạc tại Beverly Hills quy tụ hàng loạt đạo diễn, ca sĩ và ngôi sao hạng A với phong cách thanh lịch tiết chế.`,
          `Giới phê bình thời trang đánh giá xu hướng "quiet luxury" kết hợp streetwear Bờ Tây sẽ tiếp tục thống trị trong hai quý tới.`,
        ],
        quote: '"Khí chất tự nhiên trước ống kính luôn bền vững hơn mọi chiêu trò thảm đỏ."',
        chars: ['Sabrina Carpenter', 'Zendaya'],
        views: 112_900,
      },
    ],
    us_east_global: [
      {
        headline: 'Sân khấu New York rực sáng: Các phòng thu Brooklyn & Manhattan bước vào mùa phát hành cao điểm',
        subheadline: 'Từ Electric Lady Studios tới các câu lạc bộ indie Brooklyn, làn sóng Pop & Hip-Hop Bờ Đông đang tăng tốc mạnh.',
        category: 'music',
        outlet: outlets[0] || 'Billboard',
        byline: 'NYC Music Bureau',
        body: [
          `Lịch biểu diễn tại Madison Square Garden và Barclays Center liên tục báo cháy vé ngay trong ngày mở bán đầu tiên.`,
          `Các nhà sản xuất tại New York cho biết lượng nghe streaming buổi tối tăng vọt với các ca khúc mang màu sắc đô thị hoài niệm.`,
        ],
        quote: '"New York luôn là nơi kiểm chứng bản lĩnh sân khấu khắc nghiệt nhất của mọi nghệ sĩ."',
        chars: ['Taylor Swift', 'A$AP Rocky'],
        views: 196_000,
        isBreaking: true,
      },
      {
        headline: 'Tuần lễ Thời trang & Văn hóa SoHo: Giao điểm mới giữa nghệ sĩ âm nhạc và nhà thiết kế trẻ',
        subheadline: 'Nhiều buổi trình diễn kết hợp live set đang biến các kho xưởng nghệ thuật tại Manhattan thành tâm điểm truyền thông.',
        category: 'fashion',
        outlet: outlets[4] || 'Vulture',
        byline: 'Culture Desk',
        body: [
          `Giới truyền thông New York ghi nhận sự bùng nổ của các pop-up showcase kết hợp ra mắt bộ sưu tập giới hạn và nghe thử album mới.`,
          `Các thương hiệu lớn ưu tiên những nghệ sĩ có cá tính rõ nét thay vì chỉ chạy theo lượt tương tác ngắn hạn.`,
        ],
        quote: '"Âm nhạc và thời trang ở Manhattan vốn luôn chia sẻ chung một nhịp thở."',
        chars: ['A$AP Rocky', 'Ice Spice'],
        views: 124_500,
      },
    ],
    global_international: [
      {
        headline: 'Báo cáo Streaming Toàn Cầu: Cuộc cạnh tranh khốc liệt ở Top 100 Spotify & YouTube',
        subheadline: 'Hàng loạt siêu sao Pop, Latin và Hip-Hop giữ ngưỡng hơn 1,4 triệu lượt nghe mỗi ngày để trụ vững Top 100 Global.',
        category: 'industry',
        outlet: outlets[0] || 'Billboard',
        byline: 'Global Charts Desk',
        body: [
          `Dữ liệu cập nhật trong tuần cho thấy rào cản để bước vào Top 100 Toàn cầu đang ở mức cao nhất từ trước tới nay.`,
          `Bên cạnh các tên tuổi kỳ cựu như Taylor Swift, The Weeknd hay Bad Bunny, nhiều nghệ sĩ mới từ Mỹ, Anh và Mỹ Latin đang bứt tốc qua Viral 50.`,
        ],
        quote: '"Muốn góp mặt trong Top 100 Global, bài hát cần sức bền thực sự chứ không chỉ cơn sốt một đêm."',
        chars: ['The Weeknd', 'Taylor Swift'],
        views: 245_000,
        isBreaking: true,
      },
      {
        headline: 'Kỷ nguyên Creator Toàn Cầu: MrBeast, IShowSpeed và các sự kiện trực tuyến vượt mốc chục triệu lượt xem',
        subheadline: 'Ranh giới giữa ngôi sao giải trí truyền thống và nhà sáng tạo nội dung YouTube ngày càng thu hẹp.',
        category: 'drama',
        outlet: outlets[3] || 'Variety',
        byline: 'Creator Economy',
        body: [
          `Các giải đấu giao hữu, thử thách quy mô lớn và chuỗi livestream xuyên quốc gia đang trở thành thỏi nam châm hút tài trợ lớn nhất ngành giải trí.`,
          `Giới phân tích dự báo doanh thu bản quyền và hợp tác thương hiệu của top creator sẽ tiếp tục lập đỉnh mới trong năm nay.`,
        ],
        quote: '"Khán giả toàn cầu tìm kiếm cảm giác sống cùng khoảnh khắc theo thời gian thực."',
        chars: ['MrBeast', 'IShowSpeed'],
        views: 188_400,
      },
    ],
    kpop_korea: [
      {
        headline: 'Đường đua Comeback Seoul nóng rực: Các nhóm nhạc hàng đầu tranh vị trí dẫn đầu Melon Top 100',
        subheadline: 'Lịch phát hành dày đặc trong tháng khiến các sân khấu âm nhạc cuối tuần và bảng xếp hạng digital biến động từng giờ.',
        category: 'music',
        outlet: outlets[0] || 'Soompi',
        byline: 'Seoul Entertainment Desk',
        body: [
          `Nhiều công ty giải trí lớn tại Seoul đồng loạt tung teaser cho đợt quảng bá mới, đẩy nhiệt độ thảo luận trên diễn đàn Hàn Quốc tăng mạnh.`,
          `Các chuyên gia nhận định yếu tố hát live vững và chất nhạc dễ nghe đại chúng đang là chìa khóa giữ hạng trên Melon.`,
        ],
        quote: '"Bám trụ Top 10 Melon đòi hỏi cả fandom hùng hậu lẫn sự đón nhận của công chúng đại chúng."',
        chars: ['IU', 'aespa'],
        views: 168_000,
        isBreaking: true,
      },
      {
        headline: 'Hậu trường Seoul Fashion & Brand Deals: Dàn idol thế hệ mới phủ sóng các nhà mốt xa xỉ',
        subheadline: 'Các chiến dịch quảng bá khu vực Châu Á - Thái Bình Dương tiếp tục săn đón gương mặt K-Pop có sức ảnh hưởng toàn cầu.',
        category: 'fashion',
        outlet: outlets[1] || 'Dispatch Korea',
        byline: 'Style Bureau',
        body: [
          `Từ khu Gangnam tới Seongsu-dong, loạt sự kiện pop-up của các thương hiệu thời trang cao cấp thu hút đông đảo phóng viên và người hâm mộ.`,
        ],
        quote: '"Sức ảnh hưởng hình ảnh của nghệ sĩ Hàn Quốc vẫn duy trì độ phủ rộng khắp thị trường quốc tế."',
        chars: ['BLACKPINK', 'IVE'],
        views: 118_500,
      },
    ],
    uk_europe: [
      {
        headline: 'Làn sóng âm nhạc London & Châu Âu: UK Pop, Drill và Indie cùng bứt tốc trên bảng xếp hạng',
        subheadline: 'Các đêm diễn tại O2 Arena và Royal Albert Hall liên tục ghi nhận tỷ lệ lấp đầy ấn tượng.',
        category: 'music',
        outlet: outlets[0] || 'NME',
        byline: 'London Music Desk',
        body: [
          `Giới phê bình Anh ghi nhận một năm sôi động khi cả nhạc pop đại chúng lẫn các nghệ sĩ rap/electronic độc lập ở London đều tạo dấu ấn rõ nét.`,
          `Các lễ hội mùa hè tại Anh và Châu Âu đã công bố dàn line-up quy tụ nhiều tên tuổi lớn song hành cùng gương mặt trẻ.`,
        ],
        quote: '"London luôn biết cách biến âm thanh đường phố thành xu hướng toàn cầu."',
        chars: ['Dua Lipa', 'Central Cee'],
        views: 152_000,
        isBreaking: true,
      },
      {
        headline: 'Cộng đồng Creator Vương quốc Anh lập kỷ lục mới với các dự án giải trí quy mô sân vận động',
        subheadline: 'Sidemen cùng các nhóm sáng tạo nội dung trẻ chứng minh sức hút bền bỉ trên YouTube UK.',
        category: 'industry',
        outlet: outlets[1] || 'The Guardian Music',
        byline: 'Media Desk',
        body: [
          `Doanh thu từ các sự kiện trực tiếp kết hợp bán vé online của creator Anh đang mở ra mô hình giải trí độc lập đáng chú ý.`,
        ],
        quote: '"Sự gắn kết cộng đồng chính là tài sản lớn nhất của thế hệ creator mới."',
        chars: ['Sidemen', 'KSI'],
        views: 114_200,
      },
    ],
    jpop_japan: [
      {
        headline: 'Đường đua Oricon & Billboard Japan: YOASOBI, Ado và thế hệ nghệ sĩ phòng thu mới thống trị streaming',
        subheadline: 'Các sân khấu Dome tại Tokyo và Osaka tiếp tục cháy vé cùng sức lan tỏa mạnh từ định dạng hát live một lần.',
        category: 'music',
        outlet: outlets[0] || 'Oricon News',
        byline: 'Tokyo Music Desk',
        body: [
          `Thị trường âm nhạc Nhật Bản ghi nhận lượng nghe tăng trưởng ổn định trên cả Spotify Japan lẫn YouTube Music.`,
          `Nhiều nhạc sĩ tự sản xuất (Vocaloid/Indie producer) đang chuyển mình thành những tên tuổi lớn trên sân khấu quốc tế.`,
        ],
        quote: '"Sự cầu toàn trong hòa âm và cấu trúc giai điệu tạo nên bản sắc không thể trộn lẫn của J-Pop."',
        chars: ['YOASOBI', 'Kenshi Yonezu'],
        views: 146_000,
        isBreaking: true,
      },
      {
        headline: 'Văn hóa Livehouse Shibuya & Shimokitazawa: Cái nôi nuôi dưỡng các ban nhạc trẻ Nhật Bản',
        subheadline: 'Nhiều bản thu live từ sân khấu nhỏ bất ngờ lên xu hướng sau khi được chia sẻ rộng rãi trên mạng xã hội.',
        category: 'industry',
        outlet: outlets[1] || 'Natalie Music',
        byline: 'Live Scene Desk',
        body: [
          `Các đêm diễn cuối tuần tại Tokyo tiếp tục là điểm hẹn quen thuộc của giới săn tìm tài năng và khán giả yêu nhạc sống.`,
        ],
        quote: '"Mọi nghệ sĩ lớn của Tokyo đều từng bắt đầu từ những sân khấu vài trăm khán giả."',
        chars: ['Ado', 'Fujii Kaze'],
        views: 92_400,
      },
    ],
    vpop_vietnam: [
      {
        headline: 'Đường đua V-Pop & Streaming cuối tuần: Loạt dự án âm nhạc và live concert sôi động tại TP.HCM & Hà Nội',
        subheadline: 'Khán giả trẻ ưu tiên những sản phẩm có đầu tư chỉn chu về bản phối lẫn trình diễn sân khấu trực tiếp.',
        category: 'music',
        outlet: outlets[0] || 'Billboard Vietnam',
        byline: 'Ban Âm Nhạc',
        body: [
          `Thị trường giải trí Việt Nam tuần này chứng kiến sự cạnh tranh sôi nổi giữa các nghệ sĩ tên tuổi và dàn rapper/ca sĩ thế hệ mới.`,
          `Các sân khấu lễ hội âm nhạc ngoài trời thu hút hàng chục nghìn khán giả, tạo đòn bẩy mạnh cho lượt nghe trên YouTube và Spotify.`,
        ],
        quote: '"Khán giả ngày càng tinh tế, chỉ những sản phẩm thực sự chạm cảm xúc mới trụ vững trên bảng xếp hạng."',
        chars: ['Sơn Tùng M-TP', 'HIEUTHUHAI'],
        views: 138_000,
        isBreaking: true,
      },
      {
        headline: 'Làn sóng Livestream & Content Creator Việt Nam mở rộng hợp tác cùng nghệ sĩ giải trí',
        subheadline: 'Các buổi trò chuyện đêm khuya và hậu trường sân khấu tiếp tục giữ nhiệt cao trên tab Thịnh hành.',
        category: 'industry',
        outlet: outlets[1] || 'L\'OFFICIEL Vietnam',
        byline: 'Văn hóa Số',
        body: [
          `Sự kết hợp giữa streamer kỳ cựu và các ca sĩ, producer trẻ giúp nhiều ca khúc nhanh chóng tiếp cận tệp người nghe mới.`,
        ],
        quote: '"Tính gần gũi và phản ứng tự nhiên là điểm cộng lớn giúp nội dung lan tỏa bền vững."',
        chars: ['MixiGaming', 'Đen Vâu'],
        views: 98_500,
      },
    ],
  };

  const clockStamp = getStoryClockStamp(state.memory?.storyClock);
  const regionStories =
    worldHeadlinesByRegion[region] || worldHeadlinesByRegion.us_west_global;
  regionStories.forEach((st, idx) => {
    articles.push({
      id: `sb_news_world_${region}_${now}_${idx}`,
      headline: st.headline,
      subheadline: st.subheadline,
      category: st.category,
      sourceOutlet: st.outlet,
      authorByline: st.byline,
      publishedLabel: clockStamp.dateLabel,
      readMinutes: 3 + (idx % 3),
      bodyParagraphs: st.body,
      relatedCharacters: st.chars,
      quoteHighlight: st.quote,
      thumbnailData: resolveBestThumbnailFromSave(state, phone, st.chars),
      accentGradient: NEWS_GRADIENTS[st.category],
      viewsCount: st.views,
      isBreaking: Boolean(st.isBreaking),
      createdAt: now - idx * 1200,
      storyClockMinutes: clockStamp.clockMinutes - idx * 15,
      storyDateLabel: clockStamp.dateLabel,
      storyDayKey: clockStamp.dayKey,
    });
  });

  // 2. Chỉ đưa tin về bài đăng drama của NPC thật trong save nếu có
  if (dramaPost) {
    articles.push({
      id: `sb_news_post_${dramaPost.id}`,
      headline: `Dư luận ${regionMeta.shortLabel} bàn tán trước động thái mới của ${dramaPost.authorName}`,
      subheadline: dramaPost.content.slice(0, 150),
      category: 'drama',
      sourceOutlet: outlets[outlets.length - 1] || 'Entertainment Wire',
      authorByline: 'Social Desk',
      publishedLabel: clockLabel,
      readMinutes: 3,
      bodyParagraphs: [
        `Vào thời điểm ${clockLabel}, tài khoản ${dramaPost.authorName} (${dramaPost.authorHandle}) đăng tải chia sẻ thu hút nhiều luồng ý kiến trái chiều: "${dramaPost.content.slice(0, 220)}".`,
        `Bài viết hiện đạt ${formatCompactMediaCount(dramaPost.likes)} lượt thích cùng nhiều bình luận bàn tán từ cộng đồng yêu giải trí.`,
      ],
      relatedCharacters: [dramaPost.authorName],
      quoteHighlight: `"Một dòng trạng thái ngắn ngủi nhưng lập tức châm ngòi cho cuộc tranh luận sôi nổi trên mạng xã hội."`,
      thumbnailData: dramaPost.imageData || dramaPost.authorAvatarData,
      accentGradient: NEWS_GRADIENTS.drama,
      viewsCount: Math.max(42_000, dramaPost.likes * 5 + 14_000),
      isBreaking: false,
      createdAt: now - 3500,
      storyClockMinutes: clockStamp.clockMinutes,
      storyDateLabel: clockStamp.dateLabel,
      storyDayKey: clockStamp.dayKey,
    });
  }

  // 3. Nếu có NPC nổi bật trong save, thêm 1 tin phỏng vấn về chính NPC đó (KHÔNG ép dính Main)
  if (topNpc) {
    articles.push({
      id: `sb_news_npc_${topNpc.id}_${now}`,
      headline: `Góc trò chuyện cùng ${topNpc.name}: Dự án mới và nhịp sống tại ${regionMeta.hubs[0] || regionMeta.shortLabel}`,
      subheadline: `${topNpc.name} chia sẻ về lịch trình làm việc gần đây cùng kỳ vọng cho chặng đường sắp tới.`,
      category: 'interview',
      sourceOutlet: outlets[1] || 'Rolling Stone',
      authorByline: 'Feature Interview',
      publishedLabel: clockStamp.dateLabel,
      readMinutes: 4,
      bodyParagraphs: [
        `Trong cuộc phỏng vấn ngắn bên lề lịch trình lúc ${clockLabel}, ${topNpc.name}${topNpc.role ? ` (${topNpc.role})` : ''} cho biết bản thân đang dồn toàn lực cho các dự án chất lượng hơn là chạy theo ồn ào.`,
        `Các đồng nghiệp trong giới tại ${regionMeta.hubs[0] || regionMeta.shortLabel} đánh giá cao sự tập trung và phong độ ổn định của ${topNpc.name} suốt thời gian qua.`,
      ],
      relatedCharacters: [topNpc.name],
      quoteHighlight: `"Sản phẩm tốt và thái độ làm nghề nghiêm túc mới là thứ giữ khán giả ở lại lâu dài."`,
      thumbnailData: topNpc.avatarData,
      accentGradient: NEWS_GRADIENTS.interview,
      viewsCount: Math.max(28_000, Math.round((topNpc.followers || 200_000) * 0.08)),
      createdAt: now - 4500,
      storyClockMinutes: clockStamp.clockMinutes - 30,
      storyDateLabel: clockStamp.dateLabel,
      storyDayKey: clockStamp.dayKey,
    });
  }

  // 4. CHỈ thêm 1 bài về Main nếu Main THỰC SỰ có sản phẩm phát hành đủ chú ý hoặc fame cao
  if (latestRelease && (fame.canEnterTopTrending || latestRelease.viewsCount >= 25_000)) {
    const lyricSummary = analyzeReleaseLyrics(latestRelease);
    const quoteLine = lyricSummary.highlightedQuotes[0];
    articles.push({
      id: `sb_news_rel_${latestRelease.id}`,
      headline: `${latestRelease.artistName} giới thiệu "${latestRelease.title}": Điểm sáng mới trong dòng ${latestRelease.genre}`,
      subheadline: `Bản ${latestRelease.releaseType.toUpperCase()} đang nhận phản hồi tích cực từ người nghe với ${formatCompactMediaCount(latestRelease.viewsCount)} lượt xem.`,
      category: 'music',
      sourceOutlet: outlets[2] || 'Pitchfork',
      authorByline: 'New Music Radar',
      publishedLabel: clockStamp.dateLabel,
      readMinutes: 3,
      bodyParagraphs: [
        `Sản phẩm "${latestRelease.title}" của ${latestRelease.artistName} (${latestRelease.artistHandle}) ghi nhận ${formatCompactMediaCount(latestRelease.viewsCount)} lượt xem và phản hồi tự nhiên từ cộng đồng yêu nhạc ${regionMeta.shortLabel}.`,
        quoteLine
          ? `Điểm nhấn được nhiều người nghe nhắc lại nằm ở đoạn ${lyricSummary.focusPresetLabel} với câu hát "${quoteLine}", mang đậm ${lyricSummary.moodTags[0] || 'cảm xúc riêng'}.`
          : latestRelease.description || `Bản thu cho thấy định hướng âm nhạc rõ ràng và cách xử lý vocal gọn gàng.`,
      ],
      relatedCharacters: [latestRelease.artistName, mc.name].filter(Boolean),
      quoteHighlight: quoteLine
        ? `"${quoteLine}" — câu hát đang được cộng đồng người nghe nhắc lại nhiều nhất từ "${latestRelease.title}".`
        : `"Một bước tiến đáng ghi nhận về màu sắc âm nhạc của ${latestRelease.artistName}."`,
      thumbnailData: latestRelease.coverAvatarData || mc.avatarData,
      accentGradient: NEWS_GRADIENTS.music,
      viewsCount: Math.max(18_000, Math.round(latestRelease.viewsCount * 0.35)),
      isBreaking: fame.tier === 'star' || fame.tier === 'superstar',
      createdAt: now - 5200,
      storyClockMinutes: clockStamp.clockMinutes - 45,
      storyDateLabel: clockStamp.dateLabel,
      storyDayKey: clockStamp.dayKey,
    });
  }

  return articles;
}

export async function refreshShowbizNewsWithAi(
  state: ArkState,
  phone: ShowbizPhoneState,
): Promise<{ ok: boolean; articles: ShowbizNewsArticle[]; usedAi: boolean; note: string }> {
  const runtime = resolveShowbizPhoneRuntimeSummary(state.config);
  const clockLabel = getStoryClockCompactLabel(state);
  const now = Date.now();
  const region = resolveShowbizRegion(state, phone);
  const regionMeta = getShowbizRegionMeta(region);
  const mc = getShowbizMcProfile(state);
  const fame = evaluateMainShowbizFame(state, { ...phone, activeRegion: region });

  if (!runtime.isReady) {
    const fallback = buildFallbackNewsArticles(state, phone);
    return {
      ok: true,
      articles: fallback,
      usedAi: false,
      note: `Đã tổng hợp bản tin giải trí khu vực ${regionMeta.shortLabel} cân bằng & thực tế.`,
    };
  }

  try {
    const effectiveState = buildShowbizPhoneEffectiveState(state);
    const context = buildCompactStoryContext(state, phone);
    const prompt = [
      `Tổng hợp nhanh 3–4 bài báo ngắn gọn cho mục "Tin tức Giải trí & Showbiz" khu vực "${regionMeta.label}" (${regionMeta.mediaOutlets.slice(0, 4).join(', ')}) lúc ${clockLabel}.`,
      `QUY TẮC BẮT BUỘC:`,
      `- 100% tòa soạn, nghệ sĩ, địa danh PHẢI bám đúng thị trường "${regionMeta.label}".`,
      region !== 'vpop_vietnam'
        ? `- KHÔNG đưa báo chí hay nghệ sĩ Việt Nam vào bản tin thị trường "${regionMeta.shortLabel}".`
        : `- Bám sát hệ sinh thái truyền thông & showbiz Việt Nam.`,
      `- ÍT NHẤT 2–3 bài về nghệ sĩ/sự kiện/thời trang/âm nhạc độc lập của thị trường "${regionMeta.shortLabel}" (không xoay quanh Main nếu chưa có biến cố lớn).`,
      fame.canEnterTopTrending || (phone.musicReleases || []).length > 0
        ? `- Tối đa 1 bài nhắc tới ${mc.name} nếu thật sự có sự kiện công khai phù hợp tầm ${fame.tierLabel}.`
        : `- Main hiện ở mức ${fame.tierLabel}: không viết bài xoay quanh Main.`,
      `- Mỗi bài ngắn gọn 2–3 đoạn súc tích, tiếng Việt tự nhiên, giữ tên riêng quốc tế.`,
      `Trả về JSON thuần:`,
      `{"articles":[{"headline":"...","subheadline":"...","category":"drama|interview|music|fashion|industry","sourceOutlet":"${regionMeta.mediaOutlets[0] || 'Variety'}","authorByline":"Tên PV","publishedLabel":"${clockLabel}","readMinutes":2,"bodyParagraphs":["Đoạn 1...","Đoạn 2..."],"relatedCharacters":["Tên NV"],"quoteHighlight":"Trích dẫn ngắn","viewsCount":85000,"isBreaking":true}]}`,
      ``,
      context,
    ].join('\n');

    const res = await callAiJsonOrTextDetailed(effectiveState, prompt, {
      systemPrompt: `Tổng biên tập Tin tức Giải trí khu vực ${regionMeta.label}. Trả lời cực nhanh, ngắn gọn, JSON thuần hợp lệ. ${SHOWBIZ_BOUNDARY_RULE}`,
      taskSlot: 'showbizPhone',
      timeoutMs: 24000,
      maxTokens: 1150,
      logPrefix: '[ShowbizNews:Synthesize]',
    });

    if (!res.ok || !res.text) {
      const fallback = buildFallbackNewsArticles(state, phone);
      return {
        ok: true,
        articles: fallback,
        usedAi: false,
        note: `Đã tổng hợp tin cục bộ (${res.errorMessage || 'AI không phản hồi'}).`,
      };
    }

    const parsed = tryParseJsonPayload<{ articles?: Array<Record<string, unknown>> } | Array<Record<string, unknown>>>(res.text);
    const rawList = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.articles)
        ? parsed.articles
        : [];

    if (!rawList.length) {
      const fallback = buildFallbackNewsArticles(state, phone);
      return {
        ok: true,
        articles: fallback,
        usedAi: false,
        note: 'Đã tổng hợp bản tin từ dữ liệu truyện & MXH hiện tại.',
      };
    }

    const validCats = new Set<ShowbizNewsCategory>([
      'drama',
      'interview',
      'music',
      'fashion',
      'industry',
    ]);

    const articles: ShowbizNewsArticle[] = rawList
      .map((raw, idx): ShowbizNewsArticle | null => {
        const headline =
          typeof raw.headline === 'string' ? raw.headline.trim().slice(0, 160) : '';
        if (!headline) return null;
        const rawCat = String(raw.category || 'drama').trim().toLowerCase() as ShowbizNewsCategory;
        const category: ShowbizNewsCategory = validCats.has(rawCat) ? rawCat : 'drama';
        const relatedCharacters = Array.isArray(raw.relatedCharacters)
          ? raw.relatedCharacters
              .map((c) => (typeof c === 'string' ? c.trim().slice(0, 48) : ''))
              .filter(Boolean)
              .slice(0, 6)
          : [];
        const bodyParagraphs = Array.isArray(raw.bodyParagraphs)
          ? raw.bodyParagraphs
              .map((p) => (typeof p === 'string' ? p.trim().slice(0, 600) : ''))
              .filter(Boolean)
              .slice(0, 10)
          : [];
        const subheadline =
          typeof raw.subheadline === 'string'
            ? raw.subheadline.trim().slice(0, 240)
            : bodyParagraphs[0]?.slice(0, 180) || headline;

        const thumbnailData = resolveBestThumbnailFromSave(state, phone, [
          ...relatedCharacters,
          headline,
        ]);

        return {
          id: `sb_news_ai_${now}_${idx}`,
          headline,
          subheadline,
          category,
          sourceOutlet:
            typeof raw.sourceOutlet === 'string' && raw.sourceOutlet.trim()
              ? raw.sourceOutlet.trim().slice(0, 56)
              : 'Showbiz Daily',
          authorByline:
            typeof raw.authorByline === 'string' && raw.authorByline.trim()
              ? raw.authorByline.trim().slice(0, 64)
              : undefined,
          publishedLabel:
            typeof raw.publishedLabel === 'string' && raw.publishedLabel.trim()
              ? raw.publishedLabel.trim().slice(0, 48)
              : clockLabel,
          readMinutes:
            typeof raw.readMinutes === 'number' && Number.isFinite(raw.readMinutes)
              ? Math.max(1, Math.min(15, Math.round(raw.readMinutes)))
              : 3,
          bodyParagraphs: bodyParagraphs.length ? bodyParagraphs : [subheadline],
          relatedCharacters,
          quoteHighlight:
            typeof raw.quoteHighlight === 'string' && raw.quoteHighlight.trim()
              ? raw.quoteHighlight.trim().slice(0, 260)
              : undefined,
          ...(thumbnailData ? { thumbnailData } : {}),
          ...(typeof raw.thumbnailPrompt === 'string' && raw.thumbnailPrompt.trim()
            ? { thumbnailPrompt: raw.thumbnailPrompt.trim().slice(0, 340) }
            : {}),
          accentGradient: NEWS_GRADIENTS[category],
          viewsCount:
            typeof raw.viewsCount === 'number' && Number.isFinite(raw.viewsCount)
              ? Math.max(1_500, Math.round(raw.viewsCount))
              : Math.round(115_000 / (idx + 1) + 12_000),
          isBreaking: Boolean(raw.isBreaking || idx === 0),
          createdAt: now - idx * 1000,
          storyClockMinutes: getStoryClockStamp(state.memory?.storyClock).clockMinutes - idx * 12,
          storyDateLabel: getStoryClockStamp(state.memory?.storyClock).dateLabel,
          storyDayKey: getStoryClockStamp(state.memory?.storyClock).dayKey,
        };
      })
      .filter((x): x is ShowbizNewsArticle => Boolean(x))
      .slice(0, 10);

    return {
      ok: true,
      articles: articles.length ? articles : buildFallbackNewsArticles(state, phone),
      usedAi: articles.length > 0,
      note: `Đã cập nhật nhanh ${articles.length} tin tức Showbiz mới nhất.`,
    };
  } catch {
    const fallback = buildFallbackNewsArticles(state, phone);
    return {
      ok: true,
      articles: fallback,
      usedAi: false,
      note: 'Đã tổng hợp bản tin Showbiz từ diễn biến hiện tại.',
    };
  }
}

function hashSeedString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

/**
 * Tạo bài đăng MXH của Main khi bấm "Share về trang cá nhân" một bài báo,
 * kèm 3–6 bình luận tự nhiên từ fan / netizen / đồng nghiệp phản hồi ngay lập tức.
 */
export function buildSharedNewsPostWithReactions(
  state: ArkState,
  phone: ShowbizPhoneState,
  article: ShowbizNewsArticle,
  caption: string,
): ShowbizPhonePost {
  const mc = getShowbizMcProfile(state);
  const mcInstaFollowers = Math.max(
    1_200,
    Math.round(phone.creatorStats?.instaFollowers || 2_500),
  );
  const now = Date.now();
  const trimmedCaption = caption.trim();
  const seed = hashSeedString(`${article.id}|${article.headline}|${trimmedCaption}|${now}`);
  const mentionsMc =
    article.headline.toLowerCase().includes(mc.name.toLowerCase()) ||
    article.relatedCharacters.some(
      (c) => c.toLowerCase() === mc.name.toLowerCase(),
    );

  const fanProfiles: Array<{
    name: string;
    handle: string;
    group: 'fan' | 'netizen' | 'media' | 'npc';
    badge?: string;
  }> = [
    { name: 'Minh Anh', handle: '@minhanh.music', group: 'fan', badge: 'Fan cứng' },
    { name: 'Hải Đăng', handle: '@haidang_beats', group: 'netizen' },
    { name: 'Linh Chi', handle: '@linhchi.vibe', group: 'fan', badge: 'Top Fan' },
    { name: 'Khang Trần', handle: '@khangtran99', group: 'netizen' },
    { name: 'Hóng Showbiz 24h', handle: '@hongshowbiz24h', group: 'media', badge: 'Tin nhanh' },
    { name: 'Thảo Vy', handle: '@thaovy.daily', group: 'fan' },
    { name: 'Quốc Bảo', handle: '@qbao.studio', group: 'netizen' },
    { name: 'Mỹ Duyên', handle: '@myduyen_k', group: 'fan' },
  ];

  const poolTexts: string[] = mentionsMc
    ? [
        `Đọc bài trên ${article.sourceOutlet} mà tự hào quá ${mc.name} ơi!! Quá xứng đáng luôn 🔥`,
        trimmedCaption
          ? `Caption của ${mc.name} đỉnh thật sự, đọc xong nổi hết da gà 😭✨`
          : `Lên hẳn ${article.sourceOutlet} rồi, năm nay bùng nổ chắc chắn luôn!`,
        `Ai theo dõi ${mc.name} từ hồi đầu mới thấy chặng đường này xứng đáng cỡ nào 👏`,
        `Vừa thấy bài báo lướt qua newsfeed đã thấy ${mc.name} share liền, năng lượng đỉnh quá!`,
        `Cộng đồng đang bàn tán bài này rần rần từ sáng tới giờ luôn á.`,
        `Hóng dự án tiếp theo của ${mc.name}, lên báo lớn thế này là tín hiệu quá đẹp rồi!`,
      ]
    : [
        trimmedCaption
          ? `Đồng ý 100% với góc nhìn của ${mc.name} luôn, đọc bài ${article.sourceOutlet} mà suy ngẫm ghê.`
          : `Ủa ${mc.name} cũng đang theo dõi vụ "${article.headline.slice(0, 42)}..." này hả? 👀`,
        `Bài trên ${article.sourceOutlet} đang hot rần rần khắp MXH, không ngờ ${mc.name} share nhanh vậy luôn 😂`,
        `Thấy ${mc.name} share là biết sắp có tín hiệu thú vị hoặc góc nhìn trong nghề rồi nè.`,
        `Tin showbiz hôm nay căng thật sự, lướt đâu cũng thấy bàn tán bài này.`,
        `Gu cập nhật tin tức của ${mc.name} nhanh hơn cả paparazzi nữa haha 🔥`,
        `Cảm giác dân trong ngành nhìn vụ này sẽ có nhiều chuyện hậu trường lắm đây.`,
      ];

  // Try inserting 1 familiar NPC contact if available
  const knownNpc = (phone.contacts || []).find(
    (c) =>
      c.contactChannel === 'known' &&
      c.name.trim().toLowerCase() !== mc.name.trim().toLowerCase(),
  );

  const commentCount = 4 + (seed % 3); // 4..6 comments
  const comments: ShowbizPhoneComment[] = [];

  if (knownNpc) {
    comments.push({
      id: `sb_share_cm_npc_${now}`,
      authorId: knownNpc.id,
      authorName: knownNpc.name,
      authorHandle: knownNpc.handle,
      authorGroup: 'npc',
      authorBadge: knownNpc.role ? knownNpc.role.slice(0, 24) : 'Quen biết',
      likes: 18 + (seed % 45),
      text: mentionsMc
        ? `Chúc mừng nha ${mc.name}, lên ${article.sourceOutlet} nhìn uy tín hẳn luôn đó! 👏`
        : `Mới đọc bài này trên ${article.sourceOutlet} xong thì thấy bạn share liền luôn 😆`,
      createdAt: now + 1000,
      isMc: false,
    });
  }

  for (let i = 0; i < commentCount && comments.length < 6; i += 1) {
    const prof = fanProfiles[(seed + i * 3) % fanProfiles.length];
    const txt = poolTexts[(seed + i) % poolTexts.length];
    comments.push({
      id: `sb_share_cm_${now}_${i}`,
      authorId: `fan_share_${(seed + i) % 999}`,
      authorName: prof.name,
      authorHandle: prof.handle,
      authorGroup: prof.group,
      ...(prof.badge ? { authorBadge: prof.badge } : {}),
      likes: 6 + ((seed + i * 17) % 140),
      text: txt,
      createdAt: now + (i + 2) * 1000,
      isMc: false,
    });
  }

  const baseLikes = Math.max(
    42,
    Math.min(
      850_000,
      Math.round(
        mcInstaFollowers * (0.018 + ((seed % 15) / 1000)),
      ),
    ),
  );

  return {
    id: `sb_post_share_${now}_${seed % 1000}`,
    authorId: 'mc',
    authorName: mc.name,
    authorHandle: mc.handle,
    authorRole: mc.role || 'Nghệ sĩ',
    authorType: 'artist',
    authorAvatarData: mc.avatarData,
    verified: mcInstaFollowers >= 50_000,
    authorFollowers: mcInstaFollowers,
    isMc: true,
    content: trimmedCaption,
    sharedNews: {
      articleId: article.id,
      headline: article.headline,
      subheadline: article.subheadline,
      sourceOutlet: article.sourceOutlet,
      category: article.category,
      publishedLabel: article.publishedLabel,
      accentGradient: article.accentGradient,
      ...(article.thumbnailData ? { thumbnailData: article.thumbnailData } : {}),
    },
    hashtags: [`#${article.sourceOutlet.replace(/[^a-zA-Z0-9]/g, '') || 'ShowbizNews'}`],
    likes: baseLikes,
    likedByMc: false,
    shares: Math.max(5, Math.round(baseLikes * 0.08)),
    sharedByMc: true,
    comments,
    createdAt: now,
    isDrama: article.category === 'drama',
    storyClockMinutes: getStoryClockStamp(state.memory?.storyClock).clockMinutes,
    storyDateLabel: getStoryClockStamp(state.memory?.storyClock).dateLabel,
    storyDayKey: getStoryClockStamp(state.memory?.storyClock).dayKey,
  };
}

/**
 * Khóa nhận diện bền vững cho mỗi video Trending YouTube (khớp cả khi reload Trend sinh ID mới).
 */
export function makeYoutubeVideoCommentKey(
  video: Pick<ShowbizTrendingItem, 'id' | 'title' | 'channelName' | 'releaseId'>,
): string {
  if (video.releaseId && video.releaseId.trim()) {
    return `rel::${video.releaseId.trim()}`;
  }
  const ch = normalizeCharacterKey(video.channelName || '');
  const title = normalizeCharacterKey(video.title || '');
  if (ch || title) return `vid::${ch}::${title}`;
  return `id::${video.id}`;
}

function normalizeCommentTextSignature(text?: string): string {
  return String(text || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[.!?…~]+$/g, '')
    .trim();
}

function normalizeCommentAuthorSignature(name?: string, handle?: string): string {
  const h = String(handle || '')
    .trim()
    .toLowerCase()
    .replace(/^@+/, '');
  if (h) return `@${h}`;
  const n = normalizeCharacterKey(name || '');
  return n || String(name || '').trim().toLowerCase();
}

function mergeCommentReplies(
  a?: ShowbizMusicCommentReply[],
  b?: ShowbizMusicCommentReply[],
  maxReplies = 18,
): ShowbizMusicCommentReply[] {
  const combined = [...(a || []), ...(b || [])];
  if (combined.length === 0) return [];
  const byKey = new Map<string, ShowbizMusicCommentReply>();
  const seenTextSet = new Set<string>();
  const authorReplyCount = new Map<string, number>();

  for (const r of combined) {
    if (!r || !r.text?.trim()) continue;
    const normText = normalizeCommentTextSignature(r.text).slice(0, 120);
    if (!normText) continue;
    const authorSig = normalizeCommentAuthorSignature(r.authorName, r.authorHandle);
    const key = r.id?.startsWith('sb_yt_rep_story_')
      ? `story::${normalizeCharacterKey(r.authorName)}::${normText}`
      : `${authorSig}::${normText}`;
    const prev = byKey.get(key);
    if (!prev) {
      // Avoid identical reply text repeated under different handles/IDs
      if (seenTextSet.has(normText)) continue;
      // Avoid the exact same non-story, non-MC author spamming multiple identical-style replies on 1 comment
      const prevCount = authorReplyCount.get(authorSig) || 0;
      if (!r.isMc && !r.isStorySynced && prevCount >= 1) continue;
      seenTextSet.add(normText);
      authorReplyCount.set(authorSig, prevCount + 1);
      byKey.set(key, r);
    } else {
      byKey.set(key, {
        ...prev,
        ...r,
        likes: Math.max(prev.likes || 0, r.likes || 0),
        likedByMc: Boolean(prev.likedByMc || r.likedByMc),
        isArtistOwner: Boolean(prev.isArtistOwner || r.isArtistOwner),
        isStorySynced: Boolean(prev.isStorySynced || r.isStorySynced),
        verified: Boolean(prev.verified || r.verified),
      });
    }
  }
  const list = Array.from(byKey.values());
  // Prioritize artist/story-synced replies first, then chronological / popularity
  list.sort((x, y) => {
    const scoreX = (x.isArtistOwner ? 4 : 0) + (x.isStorySynced ? 2 : 0) + (x.isMc ? 1 : 0);
    const scoreY = (y.isArtistOwner ? 4 : 0) + (y.isStorySynced ? 2 : 0) + (y.isMc ? 1 : 0);
    if (scoreX !== scoreY) return scoreY - scoreX;
    return (x.createdAt || 0) - (y.createdAt || 0);
  });
  return list.slice(0, maxReplies);
}

function dedupeMusicCommentsKeepingMcFirst(
  mcComments: ShowbizMusicComment[],
  audienceComments: ShowbizMusicComment[],
  maxTotal = 45,
): ShowbizMusicComment[] {
  const mcMap = new Map<string, ShowbizMusicComment>();
  const mcTextToKey = new Map<string, string>();
  for (const cm of mcComments) {
    if (!cm || !cm.text?.trim()) continue;
    const normText = normalizeCommentTextSignature(cm.text);
    const matchedKey = (normText && mcTextToKey.get(normText)) || cm.id || `mc::${normText}`;
    const prev = mcMap.get(matchedKey);
    if (!prev) {
      const cleanedReplies = cm.replies?.length ? mergeCommentReplies(cm.replies, []) : undefined;
      mcMap.set(matchedKey, {
        ...cm,
        isMc: true,
        ...(cleanedReplies?.length ? { replies: cleanedReplies } : {}),
      });
      if (normText) mcTextToKey.set(normText, matchedKey);
    } else {
      const mergedReplies = mergeCommentReplies(prev.replies, cm.replies);
      mcMap.set(matchedKey, {
        ...prev,
        ...cm,
        id: prev.id || cm.id,
        isMc: true,
        likes: Math.max(prev.likes || 0, cm.likes || 0),
        likedByMc: Boolean(prev.likedByMc || cm.likedByMc),
        ...(prev.artistHeartedBy || cm.artistHeartedBy
          ? { artistHeartedBy: cm.artistHeartedBy || prev.artistHeartedBy }
          : {}),
        ...(mergedReplies.length > 0 ? { replies: mergedReplies } : {}),
      });
    }
  }
  const pinnedMc = Array.from(mcMap.values());
  pinnedMc.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

  const seenIds = new Set<string>(pinnedMc.map((c) => c.id).filter(Boolean));
  const seenTexts = new Set<string>(
    pinnedMc.map((c) => normalizeCommentTextSignature(c.text)).filter(Boolean),
  );
  const seenAuthorText = new Set<string>();
  const seenAuthors = new Set<string>();
  const others: ShowbizMusicComment[] = [];

  for (const cm of audienceComments) {
    if (!cm || !cm.text?.trim() || cm.isMc) continue;
    const normText = normalizeCommentTextSignature(cm.text);
    const authorSig = normalizeCommentAuthorSignature(cm.authorName, cm.authorHandle);
    const authorTextKey = `${authorSig}::${normText}`;
    if (cm.id && seenIds.has(cm.id)) continue;
    if (normText && seenTexts.has(normText)) continue;
    if (seenAuthorText.has(authorTextKey)) continue;
    // Prevent the exact same audience account from appearing repeatedly on the same thread
    if (authorSig && seenAuthors.has(authorSig)) continue;
    if (cm.id) seenIds.add(cm.id);
    if (normText) seenTexts.add(normText);
    seenAuthorText.add(authorTextKey);
    if (authorSig) seenAuthors.add(authorSig);
    others.push(cm);
  }
  const keepOtherLimit = Math.max(8, maxTotal - pinnedMc.length);
  return [...pinnedMc, ...others.slice(0, keepOtherLimit)];
}

export function dedupeCelebrityRelationshipComments(
  comments: ShowbizMusicComment[] | undefined,
  maxTotal = 36,
): ShowbizMusicComment[] {
  const list = Array.isArray(comments) ? comments : [];
  if (list.length === 0) return [];
  const mcOnly = list.filter((c) => c?.isMc);
  const audienceOnly = list.filter((c) => c && !c.isMc);
  return dedupeMusicCommentsKeepingMcFirst(mcOnly, audienceOnly, maxTotal);
}

/**
 * Bảo toàn tuyệt đối bình luận của Main (Wavy) khi tải lại / cập nhật danh sách YouTube Trending.
 * - Ghép lại toàn bộ bình luận `isMc: true` theo cả `video.id`, `releaseId`, và `channelName::title`.
 * - Nếu video Main từng bình luận tạm rớt khỏi danh sách Trend mới, vẫn giữ video đó cuối danh sách
 *   để Main không bao giờ bị mất dấu bình luận đã đăng, đồng thời trả về kho lưu trữ `nextArchive`.
 */
export function mergePreservedMcCommentsIntoTrendingVideos(
  prevVideos: ShowbizTrendingItem[] | undefined,
  nextVideos: ShowbizTrendingItem[],
  existingArchive?: Record<string, ShowbizMusicComment[]>,
): {
  mergedVideos: ShowbizTrendingItem[];
  nextArchive: Record<string, ShowbizMusicComment[]>;
  preservedMcCommentCount: number;
} {
  const prevList = prevVideos || [];
  const archive: Record<string, ShowbizMusicComment[]> = {
    ...(existingArchive || {}),
  };

  const addToArchive = (key: string, comments: ShowbizMusicComment[]) => {
    if (!key || comments.length === 0) return;
    const cur = archive[key] || [];
    archive[key] = dedupeMusicCommentsKeepingMcFirst([...comments, ...cur], [], 30);
  };

  const prevById = new Map<string, ShowbizTrendingItem>();
  const prevByKey = new Map<string, ShowbizTrendingItem>();
  const matchedPrevIds = new Set<string>();

  for (const pv of prevList) {
    prevById.set(pv.id, pv);
    const k = makeYoutubeVideoCommentKey(pv);
    prevByKey.set(k, pv);
    const mcOnly = (pv.comments || []).filter((c) => c.isMc);
    if (mcOnly.length > 0) {
      addToArchive(k, mcOnly);
      addToArchive(pv.id, mcOnly);
    }
  }

  let preservedMcCommentCount = 0;

  const mergedNext = nextVideos.map((nv) => {
    const key = makeYoutubeVideoCommentKey(nv);
    const matchedPrev = prevById.get(nv.id) || prevByKey.get(key);
    if (matchedPrev) matchedPrevIds.add(matchedPrev.id);

    const mcFromArchive = [
      ...(archive[key] || []),
      ...(archive[nv.id] || []),
      ...(matchedPrev ? archive[matchedPrev.id] || [] : []),
    ];
    const mcFromPrev = (matchedPrev?.comments || []).filter((c) => c.isMc);
    const mcFromNext = (nv.comments || []).filter((c) => c.isMc);
    const allMc = dedupeMusicCommentsKeepingMcFirst(
      [...mcFromNext, ...mcFromPrev, ...mcFromArchive],
      [],
      30,
    );

    const audienceComments =
      nv.comments && nv.comments.length > 0
        ? nv.comments.filter((c) => !c.isMc)
        : (matchedPrev?.comments || []).filter((c) => !c.isMc);

    if (allMc.length === 0 && audienceComments.length === 0) {
      return nv;
    }

    if (allMc.length > 0) {
      preservedMcCommentCount += allMc.length;
      addToArchive(key, allMc);
      addToArchive(nv.id, allMc);
    }

    const mergedComments = dedupeMusicCommentsKeepingMcFirst(allMc, audienceComments, 45);
    return {
      ...nv,
      comments: mergedComments,
      commentsCount: Math.max(
        nv.commentsCount || 0,
        matchedPrev?.commentsCount || 0,
        mergedComments.length,
      ),
    };
  });

  // Giữ lại các video Trend cũ mà Main đã từng bình luận nếu bản refresh mới không trả về video đó
  const rescuedPrevVideos: ShowbizTrendingItem[] = [];
  for (const pv of prevList) {
    if (matchedPrevIds.has(pv.id)) continue;
    const mcOnly = (pv.comments || []).filter((c) => c.isMc);
    if (mcOnly.length === 0) continue;
    preservedMcCommentCount += mcOnly.length;
    rescuedPrevVideos.push({
      ...pv,
      rank: mergedNext.length + rescuedPrevVideos.length + 1,
      comments: dedupeMusicCommentsKeepingMcFirst(
        mcOnly,
        (pv.comments || []).filter((c) => !c.isMc),
        45,
      ),
    });
  }

  const finalVideos = [...mergedNext, ...rescuedPrevVideos].slice(0, 18);

  return {
    mergedVideos: finalVideos,
    nextArchive: archive,
    preservedMcCommentCount,
  };
}

/**
 * Tạo 7–10 bình luận sát tiêu đề, kênh và bối cảnh truyện cho 1 video Trending ShowbizTube.
 * Hỗ trợ `reloadNonce` để mỗi lần bấm Reload bình luận đều mang luồng bình luận mới sống động.
 */
export function generateTrendingVideoComments(
  state: ArkState,
  phone: ShowbizPhoneState,
  video: ShowbizTrendingItem,
  reloadNonce = 0,
): ShowbizMusicComment[] {
  const clockLabel = getStoryClockCompactLabel(state);
  const mc = getShowbizMcProfile(state);
  const region = resolveShowbizRegion(state, phone);
  const now = Date.now();
  const seed = hashSeedString(
    `${video.id}|${video.title}|${video.channelName}|reload:${reloadNonce}`,
  );
  const count = 7 + (seed % 4); // 7..10 comments

  const viewerPool: Array<{
    name: string;
    handle: string;
    tone: ShowbizMusicComment['tone'];
    badge?: string;
  }> = [
    { name: 'Tuấn Kiệt', handle: '@tuankiet.wav', tone: 'fan', badge: 'Fan cứng' },
    { name: 'Phương Linh', handle: '@plinh.daily', tone: 'stan', badge: 'Top Comment' },
    { name: 'Sơn Hải', handle: '@sonhai_review', tone: 'critic', badge: 'Review Nhạc' },
    { name: 'Ngọc Hân', handle: '@ngochan_98', tone: 'netizen' },
    { name: 'Kẻ Khó Tính', handle: '@realcheck_vn', tone: 'hater' },
    { name: 'Đức Mạnh', handle: '@manhduc.prod', tone: 'critic' },
    { name: 'Khánh Vy', handle: '@khanhvy.stan', tone: 'stan' },
    { name: 'Hoàng Nam', handle: '@hnam_chill', tone: 'netizen' },
    { name: 'Bảo Trâm', handle: '@baotram.vibe', tone: 'fan' },
    { name: 'Alex Nguyen', handle: '@alexng.sound', tone: 'netizen' },
    { name: 'Mina Park', handle: '@minapark.kr', tone: 'stan' },
    { name: 'Jayce Kim', handle: '@jayce_808', tone: 'critic' },
    { name: 'Linh Chi', handle: '@linhchi_live', tone: 'fan', badge: 'Cú đêm' },
    { name: 'Tâm An', handle: '@taman.beats', tone: 'critic' },
    { name: 'Devon LA', handle: '@devon_westside', tone: 'stan' },
    { name: 'Sora Sato', handle: '@sora_tokyo', tone: 'netizen' },
  ];

  const shortTitle = video.title.slice(0, 48);
  const cat = video.category;
  const isGlobal = region !== 'vpop_vietnam';

  const byCategory: Record<ShowbizTrendingItem['category'], string[]> = {
    music: [
      `Đoạn điệp khúc của ${video.channelName} trong "${shortTitle}" bắt tai dã man, nghe replay 10 lần chưa chán 🔥`,
      `Phần mix & master bài này sạch thật sự, đeo tai nghe lên đoạn drop nổi hết da gà!`,
      `View tăng chóng mặt luôn, mới đăng mà lọt Top #${video.rank} Trending quá xứng đáng.`,
      `Thật lòng mà nói đoạn verse 2 hơi ngắn, nhưng tổng thể hook vẫn cuốn không lối thoát.`,
      `Không phải fan cứng của ${video.channelName} đâu mà nghe xong phải bấm đăng ký kênh ngay lập tức 👏`,
      `Có ai thấy màu MV lẫn góc quay lần này nâng tầm hẳn so với sản phẩm trước không?`,
      `Nói thật hơi overhype chút, nhưng công nhận đoạn chorus dễ viral trên mạng xã hội.`,
      `Nghe lúc nửa đêm đúng mood cực kỳ, ${video.channelName} chưa bao giờ làm người nghe thất vọng.`,
      `Chúc mừng Top #${video.rank} Trending! Chắc chắn tuần này càn quét cả Spotify lẫn BXH luôn.`,
      isGlobal
        ? `Fan quốc tế lẫn fan Việt đều kéo vào cày view rần rần, đẳng cấp thật sự!`
        : `Nhạc thế này mới gọi là chất lượng, mong sớm có bản live band nữa!`,
      `Lúc ${clockLabel} vẫn còn hàng chục nghìn người đang xem cùng lúc, sức hút khủng khiếp thật sự.`,
      `Beat chuyển nhịp ở đoạn bridge thông minh vãi, nghe trên loa xịn chắc rung cả phòng.`,
      `Ai từ TikTok / Reels chạy qua tìm bản full điểm danh phát nào 🙋‍♂️🔥`,
    ],
    stage: [
      `Hát live sân khấu này của ${video.channelName} đỉnh thực sự, ăn đứt bản thu luôn 🎤🔥`,
      `Thần thái làm chủ sân khấu không đùa được, tiếng cổ vũ bên dưới nghe mà nổi da gà.`,
      `Đoạn chuyển tone ở phút cuối làm cả khán đài bùng nổ, xem qua màn hình vẫn thấy cháy!`,
      `Camera quay hơi rung mấy giây đầu nhưng nhìn tổng thể tiết mục quá mãn nhãn.`,
      `Chứng minh thực lực bằng sân khấu live thế này thì anti hết đường cãi luôn 👏`,
      `Ai đi xem trực tiếp đêm diễn này chắc sướng điên người, ước gì có mặt ở đó 😭`,
      `Giọng hơi hụt nhẹ một câu lúc chạy sân khấu nhưng năng lượng kéo lại 10/10.`,
      `Top #${video.rank} Trending hoàn toàn xứng đáng, màn trình diễn đáng nhớ nhất tuần!`,
      `Đoạn fanchant đồng thanh nghe đã tai kinh khủng.`,
      `Đề nghị ${video.channelName} tung bản full fancam 4K để cày tới sáng!!`,
      `Ánh sáng sân khấu kết hợp visual đoạn cao trào làm mình tua lại 5 lần rồi.`,
    ],
    drama: [
      `Vụ "${shortTitle}" đang ầm ĩ khắp MXH từ sáng tới giờ, xem clip mới thấy nhiều chi tiết bất ngờ 👀`,
      `Khoan đã, nghe hai chiều rồi hãy kết luận chứ mấy clip cắt ghép hay dẫn dắt dư luận lắm.`,
      `Showbiz tuần nào cũng có biến mới, vừa mới yên được hai hôm lại nổ drama tiếp 😂`,
      `Biểu cảm trong đoạn giữa clip nhìn rõ gượng luôn á, chắc chắn có chuyện hậu trường.`,
      `Nói gì thì nói, truyền thông khai thác góc này quá gắt, kéo view lên Top #${video.rank} nhanh thật.`,
      `Hóng phía công ty quản lý lên tiếng chính thức xem sao, chứ cư dân mạng đang chia hai phe rồi.`,
      `Mình chỉ vào đọc bình luận cho đỡ tối cổ thôi, ai tóm tắt giúp đầu đuôi với 😅`,
      `Đúng là người nổi tiếng, nhất cử nhất động đều bị soi từng giây một.`,
      `Chờ diễn biến tiếp theo, cảm giác câu chuyện này chưa dừng lại ở đây đâu.`,
      `Giữ cái đầu lạnh nha mọi người, đợi thêm bằng chứng rõ ràng đã.`,
      `Bên Threads cũng đang bùng nổ vụ này luôn rồi, tốc độ lan truyền chóng mặt.`,
    ],
    interview: [
      `Cách trả lời phỏng vấn của ${video.channelName} tinh tế và EQ cao thật sự 👏`,
      `Đoạn chia sẻ về áp lực phía sau ánh đèn nghe chạm quá, không ngờ họ trải qua nhiều như vậy.`,
      `MC hỏi mấy câu xoáy ghê mà xử lý mượt không chê vào đâu được.`,
      `Xem hết buổi trò chuyện mới có cái nhìn khác hẳn, chân thành chứ không kiểu kịch bản PR.`,
      `Khúc cười đùa hậu trường dễ thương xỉu, đúng kiểu ngoài đời gần gũi lắm luôn.`,
      `Cảm ơn ekip đã làm buổi phỏng vấn sâu sắc thế này, xem cuốn từ đầu tới cuối.`,
      `Có một hai câu trả lời hơi an toàn nhưng nhìn chung rất chuyên nghiệp.`,
      `Câu nói ở giữa clip xứng đáng cắt làm quote luôn á, nghe thấm thật.`,
      `Mong sớm có phần 2, thời lượng thế này xem vẫn thấy thòm thèm!`,
      `Video chất lượng thế này lên Top #${video.rank} Trending là quá hợp lý.`,
    ],
    variety: [
      `Cười xỉu từ phút thứ 2 luôn, chương trình mời đúng người tạo miếng hài đỉnh quá 😂🔥`,
      `Tương tác giữa các khách mời tự nhiên kinh khủng, xem giải trí xả stress cực tốt.`,
      `Đoạn thử thách bất ngờ ở cuối đúng kiểu lật kèo không ai ngờ tới haha!`,
      `Biểu cảm lúc thua trò chơi đáng để cắt làm meme cả năm luôn á 😭`,
      `Tập này edit duyên cực, thêm hiệu ứng vừa đủ không bị lố.`,
      `Mình vừa ăn cơm vừa xem mà suýt sặc mấy lần, đề nghị làm thêm nhiều tập kiểu này!`,
      `Lúc đầu tưởng hơi nhạt ai dè càng về sau càng cuốn không rời mắt nổi.`,
      `Đúng chuẩn vitamin vui vẻ cuối tuần, cày view lên Top 1 nào mọi người!`,
      `Khúc mọi người đồng thanh phản ứng y hệt nhau làm mình tua lại xem 3 lần.`,
      `Chemistry đỉnh thế này bảo sao lọt Top #${video.rank} Trending vèo vèo.`,
    ],
    vlog: [
      `Xem vlog đời thường của ${video.channelName} thấy dễ chịu và gần gũi ghê ✨`,
      `Góc quay đẹp như phim điện ảnh luôn, màu video ấm áp xem rất thư giãn.`,
      `Đoạn hậu trường chuẩn bị lịch trình nhìn mới thấy nghệ sĩ chạy show vất vả cỡ nào.`,
      `Mê cái năng lượng tích cực trong vlog này, xem xong tự dưng có động lực làm việc hẳn!`,
      `Xin info quán cà phê / outfit xuất hiện ở phút thứ 3 với mọi người ơi 😍`,
      `Nhạc nền lồng vào vlog tinh tế thật, không bị ồn mà cực kỳ hợp vibe.`,
      `Ước gì tuần nào ${video.channelName} cũng ra đều một tập vlog hậu trường thế này.`,
      `Bình thường thấy trên sân khấu lạnh lùng mà trong vlog đáng yêu quá trời haha.`,
      `Tuy không quá kịch tính nhưng kiểu chân thực thế này lại cực kỳ cuốn hút.`,
      `Cảm giác như được đi cùng cả ngày vậy, ủng hộ kênh lên Top #${video.rank}!`,
    ],
  };

  const lines = byCategory[cat] || byCategory.music;
  const results: ShowbizMusicComment[] = [];

  for (let i = 0; i < count; i += 1) {
    const viewer = viewerPool[(seed + i * 5 + reloadNonce * 3) % viewerPool.length];
    let text = lines[(seed + i * 2 + reloadNonce) % lines.length];
    if (video.isMcRelated && i === 0 && reloadNonce % 2 === 0) {
      text = `Ủng hộ ${mc.name} hết mình!! "${shortTitle}" quá đỉnh, cày view lên Top cao hơn nữa nào 🔥🔥`;
    }
    const baseLikes = Math.max(
      4,
      Math.round(
        ((video.likesCount || 1200) / (18 + i * 11)) *
          (0.6 + ((seed + i * 7 + reloadNonce * 3) % 9) * 0.08),
      ),
    );
    results.push({
      id: `sb_tr_cm_${video.id}_${reloadNonce}_${i}_${now}`,
      authorName: viewer.name,
      authorHandle: viewer.handle,
      tone: viewer.tone,
      ...(viewer.badge ? { badgeLabel: viewer.badge } : {}),
      text,
      likes: Math.min(48_000, baseLikes),
      createdAt: now - (count - i) * 60_000 * (2 + (i % 5)),
      storyTimeLabel: clockLabel,
      isMc: false,
    });
  }

  return results;
}

const YOUTUBE_ARTIST_GROUP_ALIASES: Array<{
  keys: string[];
  members: Array<{ name: string; handle: string; badge: string }>;
}> = [
  {
    keys: ['lisa', 'lalisa', 'lloud', 'blackpink', 'jennie', 'rose', 'rosé', 'jisoo'],
    members: [
      { name: 'LISA', handle: '@lalalalisa_m', badge: 'Nghệ sĩ · Chủ kênh' },
      { name: 'BLACKPINK', handle: '@BLACKPINK', badge: 'Official Channel' },
      { name: 'JENNIE', handle: '@jennierubyjane', badge: 'BLACKPINK' },
      { name: 'ROSÉ', handle: '@roses_are_rosie', badge: 'BLACKPINK' },
      { name: 'JISOO', handle: '@sooyaaa__', badge: 'BLACKPINK' },
    ],
  },
  {
    keys: ['bts', 'jungkook', 'jimin', 'taehyung', 'suga', 'rm', 'jin', 'jhope', 'hybe'],
    members: [
      { name: 'Jung Kook', handle: '@jungkook', badge: 'BTS · Nghệ sĩ' },
      { name: 'BTS', handle: '@BTS', badge: 'Official Channel' },
    ],
  },
  {
    keys: ['aespa', 'karina', 'winter', 'giselle', 'ningning'],
    members: [
      { name: 'aespa', handle: '@aespa', badge: 'Official Channel' },
      { name: 'KARINA', handle: '@katarinabluu', badge: 'aespa' },
    ],
  },
  {
    keys: ['newjeans', 'minji', 'hanni', 'danielle', 'haerin', 'hyein'],
    members: [{ name: 'NewJeans', handle: '@NewJeans_official', badge: 'Official Channel' }],
  },
];

function extractQuotedReplyNearYoutubeCue(text: string): string | null {
  if (!text) return null;
  // Look for quoted speech near reply / comment / trả lời / rep / bình luận / gõ cues
  const cueRegex =
    /(?:reply|trả lời|rep lại|phản hồi|bình luận lại|comment lại|gõ dòng|nhắn lại|viết lại)[^"“”\n]{0,90}["“]([^"”\n]{4,220})["”]/i;
  const m = text.match(cueRegex);
  if (m && m[1]?.trim().length >= 4) {
    return m[1].trim();
  }
  // Fallback: quoted line containing Main's handle or thank-you/music/collab cue near YouTube mention
  const ytBlockIdx = text.search(/(?:youtube|bình luận|comment|trending|mv|top\s*#?1|top\s*#?2)/i);
  if (ytBlockIdx >= 0) {
    const windowText = text.slice(Math.max(0, ytBlockIdx - 120), ytBlockIdx + 520);
    const quoteMatch = windowText.match(/["“]([^"”\n]{6,200})["”]/);
    if (quoteMatch && quoteMatch[1]?.trim().length >= 6) {
      const candidate = quoteMatch[1].trim();
      if (!/^\[.*\]$/.test(candidate)) return candidate;
    }
  }
  return null;
}

/**
 * Đồng bộ hai chiều Truyện <-> YouTube cho bình luận của Main:
 * - Quét các lượt truyện gần đây để bắt phản hồi / thả tim / reply của nghệ sĩ chủ video hoặc NPC/nhóm liên quan (VD: Lisa / BLACKPINK).
 * - Cập nhật lượt tim thực tế (không bị kẹt 1 tim từ bản thân) & sinh luồng phản hồi (reply) của fan/netizen bám ngữ cảnh video & bình luận của Main.
 */
export function enrichMcYoutubeCommentsWithReplies(
  state: ArkState,
  phone: ShowbizPhoneState,
  video: ShowbizTrendingItem,
  mcComments: ShowbizMusicComment[],
  reloadNonce = 0,
): { comments: ShowbizMusicComment[]; addedRepliesCount: number; syncedStoryRepliesCount: number } {
  if (!mcComments || mcComments.length === 0) {
    return { comments: [], addedRepliesCount: 0, syncedStoryRepliesCount: 0 };
  }

  const clockLabel = getStoryClockCompactLabel(state);
  const now = Date.now();
  const channelLower = `${video.channelName || ''} ${video.channelHandle || ''} ${video.title || ''}`.toLowerCase();

  // Build candidate artist/NPC responders for this video
  const candidateActors: Array<{
    name: string;
    handle: string;
    badge: string;
    isOwner: boolean;
    matchKeys: string[];
  }> = [
    {
      name: video.channelName || 'Chủ kênh',
      handle:
        video.channelHandle ||
        `@${(video.channelName || 'artist').toLowerCase().replace(/[^a-z0-9]/g, '')}`,
      badge: 'Chủ kênh',
      isOwner: true,
      matchKeys: [
        normalizeCharacterKey(video.channelName || ''),
        ...(video.channelName || '')
          .toLowerCase()
          .split(/[\s\-_\/&|,]+/)
          .filter((w) => w.length >= 3),
      ].filter(Boolean),
    },
  ];

  for (const grp of YOUTUBE_ARTIST_GROUP_ALIASES) {
    if (grp.keys.some((k) => channelLower.includes(k))) {
      for (const mem of grp.members) {
        if (
          !candidateActors.some(
            (a) => normalizeCharacterKey(a.name) === normalizeCharacterKey(mem.name),
          )
        ) {
          candidateActors.push({
            name: mem.name,
            handle: mem.handle,
            badge: mem.badge,
            isOwner:
              normalizeCharacterKey(mem.name) === normalizeCharacterKey(video.channelName || '') ||
              channelLower.includes(mem.name.toLowerCase()),
            matchKeys: [normalizeCharacterKey(mem.name), mem.name.toLowerCase()],
          });
        }
      }
    }
  }

  // Scan recent story turns for NPC/artist YouTube reaction or reply
  const recentTurns = (state.turns || []).slice(-12);
  const storyRepliesDetected: Array<{
    actor: (typeof candidateActors)[number];
    text: string;
    hearted: boolean;
  }> = [];

  for (let tIdx = recentTurns.length - 1; tIdx >= 0; tIdx -= 1) {
    const turn = recentTurns[tIdx];
    const combined = `${turn.assistant || ''}\n${turn.user || ''}`;
    const combinedLower = combined.toLowerCase();
    const hasYoutubeSignal =
      /(?:youtube|bình luận|comment|reply|trả lời|thả tim|thả tym|rep lại|trending|showbiztube|top\s*#?1|top\s*#?2)/i.test(
        combinedLower,
      );
    if (!hasYoutubeSignal) continue;

    for (const actor of candidateActors) {
      const mentioned = actor.matchKeys.some((k) => k && combinedLower.includes(k));
      if (!mentioned) continue;
      if (
        storyRepliesDetected.some(
          (x) => normalizeCharacterKey(x.actor.name) === normalizeCharacterKey(actor.name),
        )
      ) {
        continue;
      }
      const hasHeartCue = /(?:thả tim|thả tym|bấm tim|like bình luận|hearted|tim cho bình luận)/i.test(
        combinedLower,
      );
      const hasReplyCue = /(?:reply|trả lời|phản hồi|rep lại|bình luận lại|comment lại|gõ dòng|nhắn dưới|cảm ơn|khen lại|trêu lại)/i.test(
        combinedLower,
      );
      if (!hasHeartCue && !hasReplyCue && storyRepliesDetected.length > 0) continue;

      const extracted = extractQuotedReplyNearYoutubeCue(turn.assistant || '');
      // Chỉ đồng bộ reply từ mạch truyện khi thực sự trích xuất được câu trả lời có thật trong truyện (không chèn câu văn mẫu cứng)
      if (extracted) {
        storyRepliesDetected.push({
          actor,
          text: extracted.slice(0, 260),
          hearted: hasHeartCue || hasReplyCue || actor.isOwner,
        });
      }
    }
  }

  // Compute fame scale for realistic likes on Main's verified comment
  const followers = Math.max(
    phone.creatorStats?.instaFollowers || 0,
    phone.creatorStats?.youtubeSubscribers || 0,
    phone.creatorStats?.spotifyMonthlyListeners || 0,
    18_000,
  );
  const fameMult =
    followers >= 10_000_000
      ? 3.8
      : followers >= 2_000_000
        ? 2.4
        : followers >= 500_000
          ? 1.5
          : followers >= 100_000
            ? 1.0
            : 0.55;

  let addedRepliesCount = 0;
  let syncedStoryRepliesCount = 0;

  const enriched = mcComments.map((cm, idx) => {
    const existingReplies = cm.replies || [];
    const newReplies: ShowbizMusicCommentReply[] = [];
    let artistHeartedBy = cm.artistHeartedBy;
    const seed = hashSeedString(`${video.id}|${cm.id}|${cm.text}|r:${reloadNonce}|${idx}`);

    // Inject story-synced NPC / artist replies extracted verbatim from story prose
    for (let sIdx = 0; sIdx < storyRepliesDetected.length; sIdx += 1) {
      const det = storyRepliesDetected[sIdx];
      if (det.hearted && !artistHeartedBy) {
        artistHeartedBy = det.actor.name;
      }
      const alreadyHasActorReply = existingReplies.some(
        (r) =>
          normalizeCharacterKey(r.authorName) === normalizeCharacterKey(det.actor.name) &&
          r.isStorySynced,
      );
      if (!alreadyHasActorReply) {
        syncedStoryRepliesCount += 1;
        newReplies.push({
          id: `sb_yt_rep_story_${cm.id}_${normalizeCharacterKey(det.actor.name)}`,
          authorName: det.actor.name,
          authorHandle: det.actor.handle,
          tone: 'npc',
          badgeLabel: `${det.actor.badge} · Truyện`,
          text: det.text,
          likes: Math.max(420, Math.round((video.likesCount || 4500) * 0.035 + 320 * fameMult)),
          verified: true,
          isArtistOwner: det.actor.isOwner,
          isStorySynced: true,
          createdAt: now - (storyRepliesDetected.length - sIdx) * 45_000,
          storyTimeLabel: clockLabel,
        });
      }
    }

    const hasArtistReplyNow =
      Boolean(artistHeartedBy) ||
      existingReplies.some((r) => r.isArtistOwner) ||
      newReplies.some((r) => r.isArtistOwner);

    const mergedReplies = mergeCommentReplies(existingReplies, newReplies, 24);
    const deltaAdded = Math.max(0, mergedReplies.length - existingReplies.length);
    addedRepliesCount += deltaAdded;

    // Realistic like count growth for Main's comment (never stuck at 1 after reload/sync!)
    const artistBoost = hasArtistReplyNow ? 2.15 : 1;
    const targetLikesFloor = Math.max(
      12,
      Math.round(
        (24 + (seed % 75) + reloadNonce * 18) *
          fameMult *
          artistBoost +
          Math.min(3600, (video.likesCount || 800) * 0.01),
      ),
    );
    const currentLikes = Math.max(1, cm.likes || 1);
    const nextLikes =
      currentLikes <= 2
        ? targetLikesFloor
        : Math.max(
            currentLikes + (reloadNonce > 0 || deltaAdded > 0 ? Math.max(4, Math.round(targetLikesFloor * 0.12)) : 0),
            targetLikesFloor,
          );

    return {
      ...cm,
      isMc: true,
      likes: Math.min(95_000, nextLikes),
      ...(artistHeartedBy ? { artistHeartedBy } : {}),
      ...(mergedReplies.length > 0 ? { replies: mergedReplies } : {}),
    };
  });

  return { comments: enriched, addedRepliesCount, syncedStoryRepliesCount };
}

/**
 * Tự động đồng bộ hai chiều các phản hồi từ mạch truyện / cắt cảnh NPC (như Lisa / BLACKPINK...)
 * vào toàn bộ video Trending trên YouTube mà Main đã bình luận.
 */
export function syncAllTrendingYoutubeCommentsFromStory(
  state: ArkState,
  phone: ShowbizPhoneState,
): {
  trendingVideos?: ShowbizTrendingItem[];
  youtubeMcCommentsByVideoKey?: Record<string, ShowbizMusicComment[]>;
  syncedRepliesCount: number;
} {
  const videos = phone.trendingVideos || [];
  if (videos.length === 0) {
    return {
      trendingVideos: phone.trendingVideos,
      youtubeMcCommentsByVideoKey: phone.youtubeMcCommentsByVideoKey,
      syncedRepliesCount: 0,
    };
  }

  const archive: Record<string, ShowbizMusicComment[]> = {
    ...(phone.youtubeMcCommentsByVideoKey || {}),
  };
  let totalSynced = 0;
  let changed = false;

  const nextVideos = videos.map((v) => {
    const key = makeYoutubeVideoCommentKey(v);
    const archivedMc = [
      ...(archive[v.id] || []),
      ...(v.releaseId ? archive[`rel::${v.releaseId}`] || [] : []),
      ...(key ? archive[key] || [] : []),
    ].filter((c) => c && c.isMc);
    const existingMc = (v.comments || []).filter((c) => c.isMc);
    const allMc = dedupeMusicCommentsKeepingMcFirst([...existingMc, ...archivedMc], [], 30);
    if (allMc.length === 0) return v;

    const enriched = enrichMcYoutubeCommentsWithReplies(state, phone, v, allMc, 0);
    if (
      enriched.addedRepliesCount > 0 ||
      enriched.syncedStoryRepliesCount > 0 ||
      enriched.comments.some((c, i) => c.likes !== allMc[i]?.likes || c.artistHeartedBy !== allMc[i]?.artistHeartedBy)
    ) {
      changed = true;
      totalSynced += enriched.addedRepliesCount + enriched.syncedStoryRepliesCount;
    }

    const others = (v.comments || []).filter((c) => !c.isMc);
    const mergedComments = dedupeMusicCommentsKeepingMcFirst(enriched.comments, others, 45);
    const mcOnly = mergedComments.filter((c) => c.isMc);
    if (mcOnly.length > 0) {
      archive[v.id] = mcOnly;
      if (v.releaseId) archive[`rel::${v.releaseId}`] = mcOnly;
      if (key) archive[key] = mcOnly;
    }
    const totalReplyCount = mergedComments.reduce((s, c) => s + (c.replies?.length || 0), 0);
    return {
      ...v,
      comments: mergedComments,
      commentsCount: Math.max(v.commentsCount || 0, mergedComments.length + totalReplyCount),
    };
  });

  if (!changed) {
    return {
      trendingVideos: phone.trendingVideos,
      youtubeMcCommentsByVideoKey: phone.youtubeMcCommentsByVideoKey,
      syncedRepliesCount: 0,
    };
  }

  return {
    trendingVideos: nextVideos,
    youtubeMcCommentsByVideoKey: archive,
    syncedRepliesCount: totalSynced,
  };
}

/**
 * Làm mới luồng bình luận cho 1 video Trending mà tuyệt đối giữ nguyên toàn bộ bình luận của Main (`isMc: true`)
 * đồng thời đồng bộ reply từ truyện/NPC & cộng đồng fan vào đúng luồng bình luận của Main.
 */
export function refreshTrendingVideoCommentsPreservingMc(
  state: ArkState,
  phone: ShowbizPhoneState,
  video: ShowbizTrendingItem,
  reloadNonce: number,
  archivedMcComments?: ShowbizMusicComment[],
): {
  comments: ShowbizMusicComment[];
  preservedMcCount: number;
  addedAudienceCount: number;
  addedRepliesCount: number;
  syncedStoryRepliesCount: number;
} {
  const existingMc = (video.comments || []).filter((c) => c.isMc);
  const baseMc = dedupeMusicCommentsKeepingMcFirst(
    [...existingMc, ...(archivedMcComments || [])],
    [],
    30,
  );
  const enrichedMc = enrichMcYoutubeCommentsWithReplies(
    state,
    phone,
    video,
    baseMc,
    Math.max(1, reloadNonce),
  );
  const freshAudience = generateTrendingVideoComments(
    state,
    phone,
    video,
    reloadNonce,
  );
  const merged = dedupeMusicCommentsKeepingMcFirst(enrichedMc.comments, freshAudience, 45);
  return {
    comments: merged,
    preservedMcCount: enrichedMc.comments.length,
    addedAudienceCount: freshAudience.length,
    addedRepliesCount: enrichedMc.addedRepliesCount,
    syncedStoryRepliesCount: enrichedMc.syncedStoryRepliesCount,
  };
}

/**
 * Sinh / làm mới bình luận độc giả dưới bài báo Tin tức Showbiz (luôn giữ bình luận của Main).
 */
export function generateNewsArticleComments(
  state: ArkState,
  article: ShowbizNewsArticle,
  reloadNonce = 0,
): ShowbizMusicComment[] {
  const clockLabel = getStoryClockCompactLabel(state);
  const now = Date.now();
  const seed = hashSeedString(
    `${article.id}|${article.headline}|${article.sourceOutlet}|n:${reloadNonce}`,
  );
  const readers: Array<{
    name: string;
    handle: string;
    tone: ShowbizMusicComment['tone'];
    badge?: string;
  }> = [
    { name: 'Minh Khôi', handle: '@mkhoi_news', tone: 'netizen', badge: 'Độc giả' },
    { name: 'Hải Yến', handle: '@hyen.press', tone: 'critic', badge: 'Phân tích' },
    { name: 'Thảo Vy', handle: '@tvy_showbiz', tone: 'fan' },
    { name: 'Quốc Anh', handle: '@qanh.check', tone: 'hater', badge: 'Phản biện' },
    { name: 'Gia Hân', handle: '@giahan_24h', tone: 'stan' },
    { name: 'Kevin Tran', handle: '@kevint_la', tone: 'critic' },
    { name: 'Lan Phương', handle: '@lanphuong.k', tone: 'netizen' },
    { name: 'Tùng Lâm', handle: '@tunglam.media', tone: 'critic', badge: 'Trong ngành' },
  ];

  const shortHead = article.headline.slice(0, 56);
  const focusChar = article.relatedCharacters?.[0] || 'nhân vật chính trong bài';
  const pools: Record<ShowbizNewsCategory, string[]> = {
    drama: [
      `Đọc bài của ${article.sourceOutlet} mà bất ngờ thật sự, vụ "${shortHead}" đúng kiểu càng đào càng nhiều tình tiết 👀`,
      `Khoan vội kết luận, báo giật tít mạnh tay lắm nhưng công nhận câu chuyện của ${focusChar} đang hot nhất hôm nay.`,
      `Cư dân mạng trên Threads lẫn MXH đang cãi nhau kịch liệt về bài báo này luôn rồi!`,
      `Phía đại diện truyền thông xử lý khủng hoảng lần này quyết định tất cả, hóng thông cáo tiếp theo.`,
      `Mình theo dõi ${focusChar} từ lâu nên vẫn chờ nghe phản hồi chính thức từ hai phía.`,
      `Showbiz tháng này không ngày nào yên ả, vừa mở máy lên đã thấy tin nóng từ ${article.sourceOutlet}.`,
      `Đoạn trích dẫn giữa bài nghe ẩn ý sâu xa thật, đọc kỹ mới thấy không hề đơn giản.`,
    ],
    interview: [
      `Bài phỏng vấn này của ${article.sourceOutlet} chất lượng quá, góc nhìn của ${focusChar} rất chín chắn 👏`,
      `Đoạn quote nổi bật trong bài nghe thấm thật sự, đúng kiểu người đã trải qua áp lực lớn của showbiz.`,
      `Phóng viên đặt câu hỏi tinh tế nên ${focusChar} mới chia sẻ cởi mở đến vậy.`,
      `Đọc xong có thiện cảm hơn hẳn, không bị sáo rỗng như mấy bài PR thông thường.`,
      `Hy vọng sớm có video phỏng vấn đầy đủ chứ đọc chữ vẫn thấy cuốn không dứt.`,
      `Một trong những bài phỏng vấn đáng đọc nhất tuần này trên ${article.sourceOutlet}.`,
    ],
    music: [
      `Phân tích âm nhạc bài này rất chuẩn, thị trường đang dịch chuyển nhanh và ${focusChar} nắm bắt quá tốt 🔥`,
      `Nhìn số liệu stream với độ thảo luận gần đây là đủ hiểu sức bật không phải dạng vừa.`,
      `Mình cực kỳ hóng sản phẩm kế tiếp sau bài báo này, chất nhạc đang vào độ chín rồi.`,
      `Báo quốc tế cũng bắt đầu nhắc tên rồi kìa, đúng là thời tới cản không nổi.`,
      `Khán giả giờ nghe nhạc kỹ tính lắm, trụ được trên BXH nghĩa là sản phẩm phải có thực lực thật.`,
      `Đọc xong phải mở ngay Spotify nghe lại luôn mới đã!`,
    ],
    fashion: [
      `Visual lẫn khí chất của ${focusChar} trong chiến dịch này đúng chuẩn high-fashion không lệch đi đâu được ✨`,
      `Các nhà mốt lớn dạo này chọn gương mặt đại diện mát tay thật, độ nhận diện tăng vùn vụt.`,
      `Ảnh chụp lookbook sắc nét kinh khủng, dự là item này lại cháy hàng khắp store thôi.`,
      `Khí chất này bước lên thảm đỏ quốc tế chắc chắn chiếm trọn ống kính phóng viên.`,
      `Đẳng cấp thật sự, vừa có nhạc vừa có thời trang song hành thế này độ phủ mới bền.`,
      `Xin info thương hiệu trong bài gấp, phối đồ quá sang!`,
    ],
    industry: [
      `Bài phân tích hậu trường của ${article.sourceOutlet} mở mang tầm mắt thật, sau ánh đèn toàn những nước cờ lớn.`,
      `Ai làm trong ngành giải trí đọc bài này mới thấy chiến lược của ekip ${focusChar} bài bản cỡ nào.`,
      `Thị trường năm nay cạnh tranh khốc liệt nhưng nhân tố mới biết cách bứt phá vẫn thắng đậm.`,
      `Thích đọc mấy bài chuyên sâu về hậu trường thế này hơn là tin đồn câu view.`,
      `Chờ xem bước đi tiếp theo trong quý này, chắc chắn còn nhiều cú bắt tay bất ngờ.`,
      `Thông tin quá sắc bén, thảo nào bài lên top đọc nhiều nhanh thế.`,
    ],
  };

  const lines = pools[article.category] || pools.drama;
  const count = 5 + (seed % 3);
  return Array.from({ length: count }, (_, i) => {
    const r = readers[(seed + i * 3 + reloadNonce * 2) % readers.length];
    return {
      id: `sb_news_cm_${article.id}_${reloadNonce}_${i}_${now}`,
      authorName: r.name,
      authorHandle: r.handle,
      tone: r.tone,
      ...(r.badge ? { badgeLabel: r.badge } : {}),
      text: lines[(seed + i + reloadNonce) % lines.length],
      likes: 18 + ((seed + i * 29 + reloadNonce * 11) % 340),
      createdAt: now - (count - i) * 90_000,
      storyTimeLabel: clockLabel,
      isMc: false,
    };
  });
}

export function refreshNewsArticleCommentsPreservingMc(
  state: ArkState,
  article: ShowbizNewsArticle,
  reloadNonce: number,
): ShowbizMusicComment[] {
  const mc = getShowbizMcProfile(state);
  const clockLabel = getStoryClockCompactLabel(state);
  const now = Date.now();
  const existingMc = (article.comments || []).filter((c) => c.isMc);
  const enrichedMc = existingMc.map((cm, idx) => {
    const snippet = cm.text.trim().slice(0, 72);
    const seed = hashSeedString(`news_rep|${article.id}|${cm.id}|${reloadNonce}|${idx}`);
    const existingAuthors = new Set(
      (cm.replies || []).map((r) => normalizeCommentAuthorSignature(r.authorName, r.authorHandle)),
    );
    const replierPool: Array<{
      name: string;
      handle: string;
      tone: ShowbizMusicComment['tone'];
      badge: string;
      buildText: () => string;
    }> = [
      {
        name: 'Độc giả Minh Anh',
        handle: '@minhanh_news',
        tone: 'fan',
        badge: 'Độc giả',
        buildText: () =>
          `@${mc.handle.replace(/^@/, '')} nói chuẩn luôn vụ "${snippet}", đọc xong bài báo này mình cũng nghĩ y vậy!`,
      },
      {
        name: 'Media Critic VN',
        handle: '@media_critic',
        tone: 'critic',
        badge: 'Phân tích',
        buildText: () =>
          `Đồng tình với góc nhìn của ${mc.name} (${mc.handle}) — câu "${snippet}" đánh trúng trọng tâm bài viết này đấy.`,
      },
      {
        name: 'Tin Nhanh 24h',
        handle: '@tin24h_buzz',
        tone: 'netizen',
        badge: 'Hóng tin',
        buildText: () =>
          `Trời ơi ${mc.handle} cũng vào đọc bài này kìa 👀 nghe ${mc.name} nhận xét "${snippet}" là thấy cộng đồng sắp bàn tán tiếp rồi!`,
      },
      {
        name: 'Hậu Trường Showbiz',
        handle: '@backstage_talk',
        tone: 'stan',
        badge: 'Fan cứng',
        buildText: () =>
          `Rep ${mc.handle}: công nhận ${mc.name} nói quá thật, bảo sao bình luận này vừa lên đã có người vào thả tim liền.`,
      },
    ];
    const picked: ShowbizMusicCommentReply[] = [];
    for (let k = 0; k < replierPool.length && picked.length < 2; k += 1) {
      const cand = replierPool[(seed + k * 3 + reloadNonce) % replierPool.length];
      const sig = normalizeCommentAuthorSignature(cand.name, cand.handle);
      if (existingAuthors.has(sig)) continue;
      existingAuthors.add(sig);
      picked.push({
        id: `sb_news_rep_${cm.id}_${reloadNonce}_${k}_${now}`,
        authorName: cand.name,
        authorHandle: cand.handle,
        tone: cand.tone,
        badgeLabel: cand.badge,
        text: cand.buildText(),
        likes: 14 + ((seed + k * 23 + reloadNonce * 9) % 140),
        createdAt: now - (2 - k) * 35_000,
        storyTimeLabel: clockLabel,
      });
    }
    const mergedReplies = mergeCommentReplies(cm.replies, picked, 12);
    return {
      ...cm,
      isMc: true,
      likes: Math.max(cm.likes || 1, 8 + ((seed + reloadNonce * 11) % 65)),
      ...(mergedReplies.length > 0 ? { replies: mergedReplies } : {}),
    };
  });
  const fresh = generateNewsArticleComments(state, article, reloadNonce);
  return dedupeMusicCommentsKeepingMcFirst(enrichedMc, fresh, 35);
}

export async function refreshNewsArticleCommentsWithAi(
  state: ArkState,
  article: ShowbizNewsArticle,
  reloadNonce: number,
  options?: { mode?: 'reload' | 'mc_comment'; latestMcCommentId?: string },
): Promise<{
  comments: ShowbizMusicComment[];
  keptMcCount: number;
  addedRepliesCount: number;
  usedAi: boolean;
}> {
  const mode = options?.mode || 'reload';
  const existing = Array.isArray(article.comments) ? article.comments : [];
  const existingMc = existing.filter((c) => c.isMc && c.text?.trim());
  const existingAudience = existing.filter((c) => !c.isMc && c.text?.trim());
  const runtime = resolveShowbizPhoneRuntimeSummary(state.config);

  if (existingMc.length === 0 || !runtime.isReady) {
    const synced = refreshNewsArticleCommentsPreservingMc(state, article, reloadNonce);
    const prevRepCount = existingMc.reduce((s, c) => s + (c.replies?.length || 0), 0);
    const nextRepCount = synced
      .filter((c) => c.isMc)
      .reduce((s, c) => s + (c.replies?.length || 0), 0);
    return {
      comments: synced,
      keptMcCount: synced.filter((c) => c.isMc).length,
      addedRepliesCount: Math.max(0, nextRepCount - prevRepCount),
      usedAi: false,
    };
  }

  const mc = getShowbizMcProfile(state);
  const clockLabel = getStoryClockCompactLabel(state);
  const now = Date.now();
  const effectiveState = buildShowbizPhoneEffectiveState(state);
  const targetMcList = options?.latestMcCommentId
    ? [
        ...existingMc.filter((c) => c.id === options.latestMcCommentId),
        ...existingMc.filter((c) => c.id !== options.latestMcCommentId),
      ]
    : existingMc;
  const mcLines = targetMcList
    .slice(0, 3)
    .map((cm) => `- [commentId=${cm.id}] ${mc.name} (${mc.handle}): "${cm.text}"`)
    .join('\n');

  const systemPrompt = [
    'Bạn mô phỏng bình luận độc giả & phản hồi MXH dưới một bài báo Showbiz.',
    `- Người chơi (${mc.name} / ${mc.handle}) vừa bình luận trên bài báo này.${mc.hasCustomSocialIdentity ? ` Chỉ gọi bằng "${mc.name}" hoặc "${mc.handle}", không để lộ "${mc.realName}".` : ''}`,
    '- BẮT BUỘC tạo 2–3 phản hồi TRỰC TIẾP (mcReplies) trả lời sát nội dung bình luận của người chơi (có nhắc @handle hoặc ý chính), từ các tài khoản KHÁC NHAU (độc giả, fan, nhà phê bình, hoặc nhân vật liên quan nếu hợp lý).',
    '- Trả về DUY NHẤT JSON hợp lệ:',
    '{"mcReplies":[{"replyToCommentId":"id_mc","authorName":"Tên","authorHandle":"@handle","badgeLabel":"Độc giả|Fan cứng|Phân tích|NPC","tone":"fan|netizen|critic|npc","text":"Nội dung trả lời trực tiếp"}]}',
  ].join('\n');

  const promptText = [
    `BÀI BÁO: ${article.headline}`,
    article.subheadline ? `Tóm tắt: ${article.subheadline}` : '',
    article.relatedCharacters?.length
      ? `Nhân vật liên quan: ${article.relatedCharacters.join(', ')}`
      : '',
    `\nBÌNH LUẬN CỦA ${mc.name} (${mc.handle}) CẦN TRẢ LỜI TRỰC TIẾP:\n${mcLines}`,
    '\nHãy tạo 2–3 mcReplies trả lời thẳng vào bình luận trên, mỗi tài khoản khác nhau.',
  ]
    .filter(Boolean)
    .join('\n');

  try {
    const res = await callAiJsonOrTextDetailed(effectiveState, promptText, {
      systemPrompt,
      taskSlot: 'showbizPhone',
      timeoutMs: 30000,
      maxTokens: 1100,
      logPrefix: '[ShowbizNews:ReplyAI]',
    });
    if (res.ok && res.text) {
      const cleaned = stripStoryPlanningAndMeta(res.text).trim();
      const fb = cleaned.indexOf('{');
      const lb = cleaned.lastIndexOf('}');
      if (fb >= 0 && lb > fb) {
        const parsed = JSON.parse(cleaned.slice(fb, lb + 1)) as {
          mcReplies?: Array<{
            replyToCommentId?: string;
            authorName?: string;
            authorHandle?: string;
            badgeLabel?: string;
            tone?: string;
            text?: string;
          }>;
        };
        const validTones = new Set<ShowbizFanCommentTone>([
          'fan',
          'stan',
          'netizen',
          'critic',
          'hater',
          'npc',
        ]);
        const mcIdSet = new Set(existingMc.map((c) => c.id));
        const defaultTargetId =
          (options?.latestMcCommentId && mcIdSet.has(options.latestMcCommentId)
            ? options.latestMcCommentId
            : existingMc[0]?.id) || '';
        const byMcId = new Map<string, ShowbizMusicCommentReply[]>();
        const usedAuthors = new Set<string>();
        const usedTexts = new Set<string>();
        for (const cm of existingMc) {
          for (const r of cm.replies || []) {
            usedTexts.add(normalizeCommentTextSignature(r.text));
          }
        }
        for (let i = 0; i < (parsed.mcReplies || []).length && i < 6; i += 1) {
          const item = parsed.mcReplies![i];
          const text = String(item?.text || '').trim().slice(0, 280);
          if (!text) continue;
          const authorName = String(item?.authorName || '').trim().slice(0, 48) || `Độc giả ${i + 1}`;
          if (
            normalizeCharacterKey(authorName) === normalizeCharacterKey(mc.name) ||
            normalizeCharacterKey(authorName) === normalizeCharacterKey(mc.realName)
          ) {
            continue;
          }
          const authorHandle = String(item?.authorHandle || '').trim().startsWith('@')
            ? String(item.authorHandle).trim().slice(0, 36)
            : makeShowbizHandle(authorName);
          const aSig = normalizeCommentAuthorSignature(authorName, authorHandle);
          const tSig = normalizeCommentTextSignature(text);
          if (usedAuthors.has(aSig) || usedTexts.has(tSig)) continue;
          usedAuthors.add(aSig);
          usedTexts.add(tSig);
          const targetId =
            item?.replyToCommentId && mcIdSet.has(item.replyToCommentId)
              ? item.replyToCommentId
              : defaultTargetId;
          if (!targetId) continue;
          const bucket = byMcId.get(targetId) || [];
          bucket.push({
            id: `sb_news_ai_rep_${targetId}_${reloadNonce}_${i}_${now}`,
            authorName,
            authorHandle,
            tone: validTones.has(item?.tone as ShowbizFanCommentTone)
              ? (item!.tone as ShowbizFanCommentTone)
              : 'netizen',
            badgeLabel: String(item?.badgeLabel || '').trim().slice(0, 24) || 'Độc giả',
            text,
            likes: 15 + ((now + i * 29) % 160),
            createdAt: now - (4 - i) * 20_000,
            storyTimeLabel: clockLabel,
          });
          byMcId.set(targetId, bucket);
        }

        let addedRepliesCount = 0;
        const enrichedMc = existingMc.map((cm) => {
          const prevReplies = cm.replies || [];
          const incoming = byMcId.get(cm.id) || [];
          const mergedReplies = mergeCommentReplies(prevReplies, incoming, 16);
          addedRepliesCount += Math.max(0, mergedReplies.length - prevReplies.length);
          return {
            ...cm,
            isMc: true,
            likes: Math.max(
              cm.likes || 1,
              (cm.likes || 1) + (incoming.length > 0 ? 7 + incoming.length * 4 : 0),
            ),
            ...(mergedReplies.length > 0 ? { replies: mergedReplies } : {}),
          };
        });
        if (addedRepliesCount > 0) {
          const audience =
            mode === 'mc_comment' && existingAudience.length > 0
              ? existingAudience
              : generateNewsArticleComments(state, article, reloadNonce);
          const merged = dedupeMusicCommentsKeepingMcFirst(enrichedMc, audience, 35);
          return {
            comments: merged,
            keptMcCount: merged.filter((c) => c.isMc).length,
            addedRepliesCount,
            usedAi: true,
          };
        }
      }
    }
  } catch (err) {
    console.warn('[ShowbizNews:ReplyAI] Fallback to contextual news replies:', err);
  }

  const synced = refreshNewsArticleCommentsPreservingMc(state, article, reloadNonce);
  const prevRepCount = existingMc.reduce((s, c) => s + (c.replies?.length || 0), 0);
  const nextRepCount = synced
    .filter((c) => c.isMc)
    .reduce((s, c) => s + (c.replies?.length || 0), 0);
  return {
    comments: synced,
    keptMcCount: synced.filter((c) => c.isMc).length,
    addedRepliesCount: Math.max(0, nextRepCount - prevRepCount),
    usedAi: false,
  };
}

/**
 * Sinh / làm mới bình luận MXH cho mục "Đời tư & Hẹn hò Sao" (luôn bảo toàn bình luận của Main).
 */
export function generateCelebrityRelationshipComments(
  state: ArkState,
  rec: ShowbizCelebrityRelationshipRecord,
  reloadNonce = 0,
  excludeTexts?: Set<string>,
): ShowbizMusicComment[] {
  const clockLabel = getStoryClockCompactLabel(state);
  const now = Date.now();
  const seed = hashSeedString(
    `${rec.id}|${rec.artistName}|${rec.status}|${rec.partnerName || ''}|cr:${reloadNonce}`,
  );
  const partner = rec.partnerName ? rec.partnerName : 'người bí ẩn';
  const tags: Array<{
    name: string;
    handle: string;
    tone: ShowbizMusicComment['tone'];
    badgeLabel: string;
  }> = [
    { name: 'Tea Hunter', handle: '@tea_box', tone: 'netizen', badgeLabel: 'Hóng trà' },
    { name: 'Cam Spotter', handle: '@cam_spot', tone: 'stan', badgeLabel: 'Soi hint' },
    { name: 'Pop Radar', handle: '@pop_radar', tone: 'fan', badgeLabel: 'Fan cứng' },
    { name: 'Real Check', handle: '@real_ck', tone: 'critic', badgeLabel: 'Phân tích' },
    { name: 'Ship Room', handle: '@ship_rm', tone: 'stan', badgeLabel: 'Đẩy thuyền' },
    { name: 'Lurk 99', handle: '@lurk_99', tone: 'hater', badgeLabel: 'Cà khịa' },
    { name: 'Dispatch Fan', handle: '@disp_kr', tone: 'netizen', badgeLabel: 'Tin nóng' },
    { name: 'Night Scroll', handle: '@owl_2am', tone: 'netizen', badgeLabel: 'Cú đêm' },
    { name: 'Backstage Eye', handle: '@bstage_eye', tone: 'critic', badgeLabel: 'Hậu trường' },
    { name: 'Stan Daily', handle: '@stan_daily', tone: 'fan', badgeLabel: 'Top Fan' },
    { name: 'Vibe Check', handle: '@vibe_chk', tone: 'netizen', badgeLabel: 'CĐM' },
    { name: 'Media Watch', handle: '@media_w', tone: 'critic', badgeLabel: 'Báo chí' },
  ];

  const scriptsByStatus: Record<ShowbizCelebrityRelationshipRecord['status'], string[]> = {
    public_dating: [
      `${rec.artistName} với ${partner} công khai nhìn đẹp đôi xỉu luôn á, visual bùng nổ thực sự 💖`,
      `Khỏi phải đồn đoán nữa rồi, cặp đôi quyền lực mới của giới giải trí gọi tên ${rec.artistName} & ${partner}!`,
      `Nghe bảo hai bên hợp tính nhau lắm, nhìn ảnh paparazzi chụp thôi đã thấy năng lượng tích cực.`,
      `Fan của ${rec.artistName} chúc phúc nhiệt tình luôn, miễn thần tượng hạnh phúc là được.`,
      `Từ hồi tin đồn râm ran mình đã nghi rồi, quả nhiên hôm nay công khai thật!`,
      `Cặp ${rec.artistName} & ${partner} mà đi thảm đỏ chung chắc sập luôn hot search toàn cầu 🔥`,
      `Công khai thẳng thắn thế này lại đỡ mệt, khỏi bị mấy trang lá cải thêu dệt linh tinh.`,
      `Mấy khoảnh khắc ${rec.artistName} cười rạng rỡ gần đây hóa ra là đang yêu đó mọi người ơi 🥰`,
      `Chemistry của ${rec.artistName} với ${partner} nhìn qua màn hình thôi cũng thấy ngọt lịm.`,
      `Fan lâu năm nhưng thấy ${rec.artistName} thoải mái bên ${partner} như vậy cũng thấy mừng thay.`,
      `Đẳng cấp cặp đôi hạng A, truyền thông quốc tế đưa tin liên tục từ sáng tới giờ.`,
      `Nhìn ánh mắt dành cho nhau là biết nghiêm túc thật rồi, mong hai người đi đường dài cùng nhau ✨`,
      `Kịch bản phim tình cảm cũng không đẹp bằng khung hình của ${rec.artistName} và ${partner} nữa.`,
      `Mình đặt gạch hóng ảnh đôi chính chủ đăng lên Instagram trong tuần này nha!`,
    ],
    rumored_dating: [
      `Khoan đã, vụ ${rec.artistName} dính tin đồn với ${partner} là thật hay chỉ trùng lịch trình thôi vậy mọi người 👀`,
      `Zoom ảnh chụp hậu trường đi mấy ní, thấy ${rec.artistName} đứng gần ${partner} hơi bị tự nhiên nha!`,
      `Bên công ty chưa xác nhận thì cứ hóng nhẹ thôi, nhưng phải công nhận tổ hợp này gây bão mạng thật.`,
      `Cứ mỗi lần có tin đồn liên quan tới ${rec.artistName} là Threads với MXH lại thức trắng đêm 😂`,
      `Tôi đặt kèo 70% là có tương tác thật, còn hẹn hò hay dự án chung thì đợi tuần sau rõ liền.`,
      `Soi kỹ phụ kiện với góc check-in của ${rec.artistName} kìa, trùng hợp tới 3 lần liên tiếp thì khó chối lắm nha 🕵️`,
      `Nếu ${rec.artistName} và ${partner} thành đôi thật thì showbiz năm nay chấn động luôn chứ đùa.`,
      `Thôi đừng suy diễn quá đà, lỡ hai người đang bàn collab âm nhạc hay quảng cáo chung thì sao?`,
      `Phản hồi kiểu "tôn trọng đời sống riêng tư" của công ty nghe quen quá rồi mấy ní ơi, hiểu ý nhau hết rồi 😅`,
      `Mới sáng ra mở điện thoại thấy tên ${rec.artistName} leo #1 trending vì tin hẹn hò, trà này đậm quá!`,
      `Ai có ảnh rõ hơn không chứ ảnh paparazzi mờ căm vậy mà netizen cũng soi ra được ${rec.artistName}, bái phục thật.`,
      `Đúng kiểu không có lửa làm sao có khói, từ sau sự kiện thời trang là thấy hai bên tương tác khác hẳn.`,
      `Fan ${rec.artistName} bình tĩnh đi, có hẹn hò thật cũng là quyền riêng tư của nghệ sĩ mà.`,
      `Hóng tới cuối tuần xem phía ${rec.artistName} có lên bài đính chính hay im lặng cho qua luôn 👀`,
    ],
    married_engaged: [
      `Chúc mừng hạnh phúc ${rec.artistName} và ${partner}!! Đúng chuẩn cặp đôi viên mãn nhất showbiz 💍✨`,
      `Nhìn cách ${rec.artistName} giữ gìn hạnh phúc giữa showbiz ồn ào mà ngưỡng mộ ghê.`,
      `Mỗi lần thấy tin mới về gia đình ${rec.artistName} là thấy ấm lòng hẳn.`,
      `Cả sự nghiệp lẫn đời tư đều đỉnh cao, đúng hình mẫu đáng mơ ước!`,
      `Hy vọng hai người sớm có thêm khoảnh khắc chung tại sự kiện lớn sắp tới.`,
      `Bao nhiêu năm rồi mà ${rec.artistName} với ${partner} vẫn tình cảm như hồi mới yêu vậy 🥹`,
      `Giữa một rừng drama showbiz thì tin về ${rec.artistName} & ${partner} đúng là liều vitamin tích cực.`,
      `Chắc chắn là một trong những cặp đôi được công chúng ủng hộ bền bỉ nhất luôn.`,
      `Cách ${rec.artistName} nhắc về ${partner} trong phỏng vấn tinh tế và trân trọng cực kỳ.`,
      `Vừa có gia đình êm ấm vừa giữ vững phong độ nghệ thuật, quá nể ${rec.artistName} 👏`,
      `Nhìn hai người đồng hành qua từng cột mốc sự nghiệp thấy đẹp thật sự.`,
      `Chúc tổ ấm nhỏ của ${rec.artistName} và ${partner} mãi bình yên và rạng rỡ nhé 💖`,
      `Đám đông trên MXH hôm nay ai cũng thả tim rần rần cho cặp đôi này luôn.`,
      `Chuẩn mục tiêu hôn nhân của giới giải trí, kín đáo nhưng lúc nào xuất hiện cũng tỏa sáng ✨`,
    ],
    single_private: [
      `${rec.artistName} đang ở thời kỳ tập trung tối đa cho sự nghiệp, độc thân vui tính thế này lại càng cuốn ✨`,
      `Đúng kiểu kín tiếng đời tư để khán giả chú ý vào tác phẩm, rất nể ${rec.artistName}.`,
      `Độc thân nhưng tin đồn ghép đôi vẫn cứ bay tới tấp quanh ${rec.artistName} mỗi tuần haha 😂`,
      `Mong ${rec.artistName} giữ phong độ đỉnh cao thế này cho dự án sắp tới nha!`,
      `Không ồn ào tình ái, chỉ thấy chạy lịch trình và tung sản phẩm chất lượng.`,
      `Thích năng lượng độc lập của ${rec.artistName} ghê, tự làm chủ mọi thứ chẳng cần chiêu trò.`,
      `Khỏi yêu đương vội, cứ ra thêm hit và đi tour cháy vé như hiện tại là fan mê mệt rồi 🔥`,
      `Paparazzi bám theo ${rec.artistName} cả tháng chắc cũng chỉ chụp được cảnh đi phòng thu với tập gym thôi quá.`,
      `Đời tư sạch bóng, tập trung chuyên môn, bảo sao nhãn hàng lớn nào cũng tranh nhau mời ${rec.artistName}.`,
      `Lịch trình dày đặc từ studio tới tuần lễ thời trang thế kia thì lấy đâu thời gian hẹn hò thật chứ 😅`,
      `Càng kín tiếng lại càng giữ được sức hút bí ẩn, đúng phong thái ngôi sao hạng A.`,
      `Fan quốc tế khen ${rec.artistName} giữ ranh giới đời tư rất khéo, không bao giờ để tin đồn ảnh hưởng sân khấu.`,
      `Độc thân đỉnh cao là đây chứ đâu, mỗi lần xuất hiện là visual lại thăng hạng vù vù 💫`,
      `Ủng hộ ${rec.artistName} sống thoải mái theo nhịp riêng, bao giờ sẵn sàng thì chia sẻ sau cũng được.`,
    ],
  };

  const lines = scriptsByStatus[rec.status] || scriptsByStatus.rumored_dating;
  const freshCandidates = excludeTexts && excludeTexts.size > 0
    ? lines.filter((line) => !excludeTexts.has(line.trim().toLowerCase()))
    : lines;
  const activePool = freshCandidates.length >= 3 ? freshCandidates : lines;

  // Deterministic shuffle/stride per reloadNonce so consecutive reloads never repeat the same set
  const count = reloadNonce > 0 ? 4 + ((seed + reloadNonce) % 3) : 4;
  const actualCount = Math.min(count, activePool.length);
  const startIdx = (seed + reloadNonce * 5) % activePool.length;
  const stride = activePool.length > 5 ? 2 + ((seed + reloadNonce) % 3) : 1;

  const pickedLines: string[] = [];
  const usedLocal = new Set<number>();
  for (let i = 0; i < activePool.length && pickedLines.length < actualCount; i += 1) {
    const idx = (startIdx + i * stride) % activePool.length;
    if (usedLocal.has(idx)) continue;
    usedLocal.add(idx);
    pickedLines.push(activePool[idx]);
  }
  for (let i = 0; i < activePool.length && pickedLines.length < actualCount; i += 1) {
    if (!usedLocal.has(i)) {
      usedLocal.add(i);
      pickedLines.push(activePool[i]);
    }
  }

  // Pick distinct authors with coprime stride (gcd(5, 12) = 1) so no handle repeats in the same reload
  const usedAuthorSigs = new Set<string>();
  return pickedLines.map((text, i) => {
    let chosen = tags[(seed + i * 5 + reloadNonce * 7) % tags.length];
    for (let step = 0; step < tags.length; step += 1) {
      const cand = tags[(seed + i * 5 + reloadNonce * 7 + step) % tags.length];
      const sig = normalizeCommentAuthorSignature(cand.name, cand.handle);
      if (!usedAuthorSigs.has(sig)) {
        chosen = cand;
        usedAuthorSigs.add(sig);
        break;
      }
    }
    return {
      id: `sb_rel_cm_${rec.id}_${reloadNonce}_${i}_${now}_${Math.random().toString(36).slice(2, 5)}`,
      authorName: chosen.name,
      authorHandle: chosen.handle,
      tone: chosen.tone,
      badgeLabel: chosen.badgeLabel,
      text,
      likes: 24 + ((seed + i * 29 + reloadNonce * 17) % 380),
      createdAt: now - (pickedLines.length - i) * 65_000,
      storyTimeLabel: clockLabel,
      isMc: false,
    };
  });
}

function buildDirectRepliesToMcCelebrityComment(
  state: ArkState,
  rec: ShowbizCelebrityRelationshipRecord,
  mcComment: ShowbizMusicComment,
  reloadNonce: number,
  existingReplies?: ShowbizMusicCommentReply[],
): ShowbizMusicCommentReply[] {
  const mc = getShowbizMcProfile(state);
  const mcHandle = mc.handle || makeShowbizHandle(mc.name);
  const mcName = mc.name;
  const clockLabel = getStoryClockCompactLabel(state);
  const now = Date.now();
  const rawText = String(mcComment.text || '').trim();
  const lower = rawText.toLowerCase();
  const shortQuote =
    rawText.length > 68 ? `${rawText.slice(0, 65).trim()}...` : rawText;
  const partner = rec.partnerName ? rec.partnerName : 'nửa kia';
  const seed = hashSeedString(
    `celeb_mc_rep|${rec.id}|${mcComment.id}|${rawText}|${reloadNonce}`,
  );

  const isQuestion = /\?|thật không|thật hả|thật á|sao|thế à|phải không|đúng không|pr\b|chiêu trò/i.test(
    lower,
  );
  const isSupportive =
    /chúc mừng|đẹp đôi|xứng đôi|dễ thương|ngọt|ủng hộ|hạnh phúc|mãi bên|love|cute|đỉnh|tuyệt|thích/i.test(
      lower,
    );
  const isTeasingOrFunny =
    /haha|hihi|lmao|lol|xỉu|ảo|trời|ủa|gì vậy|bất ngờ|chấn động|sốc|drama|trà|hóng|🤣|😂|👀/i.test(
      lower,
    );
  const isSkepticalOrCritique =
    /không tin|xạo|giả|pr|làm màu|thôi đi|kỳ|lạ|chắc gì|khó tin|chả tin/i.test(
      lower,
    );

  const existingAuthorSigs = new Set(
    (existingReplies || []).map((r) =>
      normalizeCommentAuthorSignature(r.authorName, r.authorHandle),
    ),
  );
  const existingNormTexts = new Set(
    (existingReplies || []).map((r) => normalizeCommentTextSignature(r.text)),
  );

  const artistHandle =
    rec.artistHandle && rec.artistHandle.startsWith('@')
      ? rec.artistHandle
      : makeShowbizHandle(rec.artistName);

  const candidatePool: Array<{
    name: string;
    handle: string;
    tone: ShowbizMusicComment['tone'];
    badgeLabel: string;
    isArtistOwner?: boolean;
    verified?: boolean;
    text: string;
  }> = [];

  if (isQuestion || isSkepticalOrCritique) {
    candidatePool.push(
      {
        name: 'Tea Hunter',
        handle: '@tea_box',
        tone: 'netizen',
        badgeLabel: 'Hóng trà',
        text: `${mcHandle} hỏi trúng chỗ mọi người đang nghi luôn ("${shortQuote}") — mình soi lịch trình của ${rec.artistName} mấy hôm nay thấy trùng khớp nhiều chi tiết lắm đó 👀`,
      },
      {
        name: 'Backstage Eye',
        handle: '@bstage_eye',
        tone: 'critic',
        badgeLabel: 'Hậu trường',
        text: `Trả lời ${mcHandle}: ${mcName} tỉnh táo phết, nghe câu "${shortQuote}" xong mình cũng phải nghĩ lại xem bên ${rec.artistName} đang úp mở thật hay chuẩn bị công bố gì tiếp theo.`,
      },
      {
        name: 'Cam Spotter',
        handle: '@cam_spot',
        tone: 'stan',
        badgeLabel: 'Soi hint',
        text: `Ủa ${mcName} (${mcHandle}) cũng vào soi tin của ${rec.artistName} hả 😂 vụ "${shortQuote}" chắc phải đợi chính chủ lên tiếng mới chốt kèo được!`,
      },
      {
        name: 'Real Check',
        handle: '@real_ck',
        tone: 'critic',
        badgeLabel: 'Phân tích',
        text: `${mcHandle} nói có lý á, với góc nhìn người trong nghề như ${mcName} mà còn phải đặt câu hỏi "${shortQuote}" thì chuyện ${rec.artistName} & ${partner} chưa dừng lại ở đây đâu.`,
      },
    );
  } else if (isSupportive) {
    candidatePool.push(
      {
        name: rec.artistName,
        handle: artistHandle,
        tone: 'npc',
        badgeLabel: 'Chính chủ',
        isArtistOwner: true,
        verified: true,
        text: `Cảm ơn ${mcName} (${mcHandle}) nhiều nhé! Đọc dòng "${shortQuote}" thấy ấm lòng thật sự ✨`,
      },
      {
        name: 'Ship Room',
        handle: '@ship_rm',
        tone: 'stan',
        badgeLabel: 'Đẩy thuyền',
        text: `Trời ơi ${mcHandle} vào bình luận "${shortQuote}" kìa!! Có cả ${mcName} gửi lời ủng hộ cho ${rec.artistName} là thấy năng lượng tích cực ngập tràn luôn 💖`,
      },
      {
        name: 'Pop Radar',
        handle: '@pop_radar',
        tone: 'fan',
        badgeLabel: 'Fan cứng',
        text: `Rep ${mcHandle}: chuẩn luôn ${mcName} ơi, thấy ${mcName} khen "${shortQuote}" mà fan của ${rec.artistName} cũng mát lòng mát dạ theo!`,
      },
      {
        name: 'Stan Daily',
        handle: '@stan_daily',
        tone: 'fan',
        badgeLabel: 'Top Fan',
        text: `Mới thấy bình luận "${shortQuote}" của ${mcName} (${mcHandle}) là phải bấm tim liền, nghệ sĩ ủng hộ nhau nhìn dễ thương xỉu 🥰`,
      },
    );
  } else if (isTeasingOrFunny) {
    candidatePool.push(
      {
        name: 'Night Scroll',
        handle: '@owl_2am',
        tone: 'netizen',
        badgeLabel: 'Cú đêm',
        text: `${mcHandle} comment câu "${shortQuote}" làm mình cười sặc luôn 😂 hóa ra ${mcName} cũng thức hóng biến ${rec.artistName} chung với cư dân mạng!`,
      },
      {
        name: 'Dispatch Fan',
        handle: '@disp_kr',
        tone: 'netizen',
        badgeLabel: 'Tin nóng',
        text: `Khoan đã, ${mcName} (${mcHandle}) mà còn thốt lên "${shortQuote}" thì biết độ chấn động của tin ${rec.artistName} cỡ nào rồi đó 👀`,
      },
      {
        name: 'Vibe Check',
        handle: '@vibe_chk',
        tone: 'netizen',
        badgeLabel: 'CĐM',
        text: `Trả lời ${mcHandle}: ${mcName} nói đúng tim đen cả khu bình luận luôn haha, nghe "${shortQuote}" xong khỏi cần đọc thêm tóm tắt!`,
      },
      {
        name: 'Lurk 99',
        handle: '@lurk_99',
        tone: 'stan',
        badgeLabel: 'Bắt trend',
        text: `Chụp màn hình câu "${shortQuote}" của ${mcHandle} gấp mấy ní ơi, mai báo giải trí lại giật tít ${mcName} phản ứng cực gắt về ${rec.artistName} cho coi 😂`,
      },
    );
  } else {
    candidatePool.push(
      {
        name: 'Pop Radar',
        handle: '@pop_radar',
        tone: 'fan',
        badgeLabel: 'Fan cứng',
        text: `Trả lời ${mcHandle}: thấy ${mcName} nhắc "${shortQuote}" ngay dưới tin của ${rec.artistName} mà khu bình luận xôn xao hẳn lên luôn!`,
      },
      {
        name: 'Real Check',
        handle: '@real_ck',
        tone: 'critic',
        badgeLabel: 'Phân tích',
        text: `${mcHandle} nói gọn mà thấm nha — ý "${shortQuote}" của ${mcName} phản ánh đúng góc nhìn thực tế của giới showbiz vụ ${rec.artistName} luôn.`,
      },
      {
        name: 'Media Watch',
        handle: '@media_w',
        tone: 'netizen',
        badgeLabel: 'Báo chí',
        text: `Không ngờ ${mcName} (${mcHandle}) cũng để lại bình luận "${shortQuote}" ở bài này, giờ cộng đồng đang bàn tán phản ứng của ${mcName} còn sôi nổi hơn cả tin gốc 👀`,
      },
      {
        name: 'Tea Hunter',
        handle: '@tea_box',
        tone: 'netizen',
        badgeLabel: 'Hóng trà',
        text: `Rep ${mcHandle}: đồng quan điểm với ${mcName} vụ "${shortQuote}" nhé, để xem phía ${rec.artistName} có phản hồi gì thêm không!`,
      },
    );
  }

  const picked: ShowbizMusicCommentReply[] = [];
  const wantCount = reloadNonce <= 1 ? 2 : 1;
  for (let i = 0; i < candidatePool.length && picked.length < wantCount; i += 1) {
    const item = candidatePool[(seed + i + reloadNonce) % candidatePool.length];
    const authorSig = normalizeCommentAuthorSignature(item.name, item.handle);
    const textSig = normalizeCommentTextSignature(item.text);
    if (existingAuthorSigs.has(authorSig) || existingNormTexts.has(textSig)) continue;
    existingAuthorSigs.add(authorSig);
    existingNormTexts.add(textSig);
    picked.push({
      id: `sb_rel_mc_rep_${mcComment.id}_${reloadNonce}_${i}_${now}_${Math.random().toString(36).slice(2, 5)}`,
      authorName: item.name,
      authorHandle: item.handle,
      tone: item.tone,
      badgeLabel: item.badgeLabel,
      text: item.text,
      likes: 18 + ((seed + i * 31 + reloadNonce * 13) % 210),
      ...(item.verified ? { verified: true } : {}),
      ...(item.isArtistOwner ? { isArtistOwner: true } : {}),
      createdAt: now - (wantCount - i) * 35_000,
      storyTimeLabel: clockLabel,
    });
  }
  return picked;
}

function enrichMcCelebrityRelationshipCommentsFallback(
  state: ArkState,
  rec: ShowbizCelebrityRelationshipRecord,
  mcComments: ShowbizMusicComment[],
  reloadNonce: number,
): { comments: ShowbizMusicComment[]; addedRepliesCount: number } {
  let addedRepliesCount = 0;
  const enriched = mcComments.map((cm, idx) => {
    const existingReplies = cm.replies || [];
    const generated = buildDirectRepliesToMcCelebrityComment(
      state,
      rec,
      cm,
      Math.max(1, reloadNonce),
      existingReplies,
    );
    const mergedReplies = mergeCommentReplies(existingReplies, generated, 16);
    addedRepliesCount += Math.max(0, mergedReplies.length - existingReplies.length);
    const seed = hashSeedString(`celeb_mc_likes|${rec.id}|${cm.id}|${reloadNonce}|${idx}`);
    const nextLikes = Math.max(
      cm.likes || 1,
      (cm.likes || 1) + 6 + ((seed + reloadNonce * 9) % 42),
    );
    return {
      ...cm,
      isMc: true,
      likes: nextLikes,
      ...(mergedReplies.length > 0 ? { replies: mergedReplies } : {}),
    };
  });
  return { comments: enriched, addedRepliesCount };
}

export function refreshCelebrityRelationshipCommentsPreservingMc(
  state: ArkState,
  rec: ShowbizCelebrityRelationshipRecord,
  reloadNonce: number,
): ShowbizMusicComment[] {
  const dedupedExisting = dedupeCelebrityRelationshipComments(rec.comments || [], 36);
  const existingMc = dedupedExisting.filter((c) => c.isMc);
  const prevAudienceTexts = new Set(
    dedupedExisting
      .filter((c) => !c.isMc && typeof c.text === 'string' && c.text.trim())
      .map((c) => normalizeCommentTextSignature(c.text)),
  );
  const enrichedMc =
    existingMc.length > 0
      ? enrichMcCelebrityRelationshipCommentsFallback(
          state,
          rec,
          existingMc,
          Math.max(1, reloadNonce),
        ).comments
      : [];
  const fresh = generateCelebrityRelationshipComments(
    state,
    rec,
    reloadNonce,
    prevAudienceTexts,
  );
  return dedupeMusicCommentsKeepingMcFirst(enrichedMc, fresh, 36);
}

/**
 * Làm mới bình luận mục "Đời tư & Hẹn hò Sao" có AI phản hồi TRỰC TIẾP nội dung bình luận của người chơi (Wavy / @handle)
 * khi người chơi đã bình luận trên bài; tự động fallback mượt mà và chống trùng tuyệt đối.
 */
export async function refreshCelebrityRelationshipCommentsWithAi(
  state: ArkState,
  rec: ShowbizCelebrityRelationshipRecord,
  reloadNonce: number,
  options?: { mode?: 'reload' | 'mc_comment'; latestMcCommentId?: string },
): Promise<{
  comments: ShowbizMusicComment[];
  keptMcCount: number;
  addedRepliesCount: number;
  addedAudienceCount: number;
  usedAi: boolean;
}> {
  const mode = options?.mode || 'reload';
  const dedupedExisting = dedupeCelebrityRelationshipComments(rec.comments || [], 36);
  const existingMc = dedupedExisting.filter((c) => c.isMc);
  const existingAudience = dedupedExisting.filter((c) => !c.isMc);
  const prevAudienceTexts = new Set(
    existingAudience
      .filter((c) => typeof c.text === 'string' && c.text.trim())
      .map((c) => normalizeCommentTextSignature(c.text)),
  );
  const freshFallbackAudience = generateCelebrityRelationshipComments(
    state,
    rec,
    reloadNonce,
    prevAudienceTexts,
  );

  const runtime = resolveShowbizPhoneRuntimeSummary(state.config);
  if (!runtime.isReady) {
    const fallbackEnriched =
      existingMc.length > 0
        ? enrichMcCelebrityRelationshipCommentsFallback(
            state,
            rec,
            existingMc,
            Math.max(1, reloadNonce),
          )
        : { comments: [], addedRepliesCount: 0 };
    const audienceBase =
      mode === 'mc_comment' && existingAudience.length > 0
        ? existingAudience
        : freshFallbackAudience;
    const merged = dedupeMusicCommentsKeepingMcFirst(
      fallbackEnriched.comments,
      audienceBase,
      36,
    );
    const keptMcCount = merged.filter((c) => c.isMc).length;
    return {
      comments: merged,
      keptMcCount,
      addedRepliesCount: fallbackEnriched.addedRepliesCount,
      addedAudienceCount: Math.max(0, merged.length - keptMcCount),
      usedAi: false,
    };
  }

  const mc = getShowbizMcProfile(state);
  const clockLabel = getStoryClockCompactLabel(state);
  const now = Date.now();
  const effectiveState = buildShowbizPhoneEffectiveState(state);
  const protectedMainKeys = buildShowbizProtectedMainKeys(state);
  const extraWorkTitleKeys = buildShowbizWorkTitleKeys(state.showbizPhone);

  // Detect any known NPCs / celebrities mentioned in Wavy's comments or involved in this relationship
  const contacts = state.showbizPhone?.contacts || [];
  const allCelebs = state.showbizPhone?.celebrityRelationships || [];
  const mcCombinedLower = existingMc.map((c) => c.text.toLowerCase()).join(' ');
  const knownMentionedNpcs: Array<{ name: string; handle: string; role: string }> = [];
  const addedNpcKeys = new Set<string>();
  const tryAddNpc = (name?: string, handle?: string, role?: string) => {
    const clean = (name || '').trim();
    if (!clean) return;
    const k = normalizeCharacterKey(clean);
    if (!k || addedNpcKeys.has(k)) return;
    if (k === normalizeCharacterKey(mc.name) || k === normalizeCharacterKey(mc.realName)) return;
    addedNpcKeys.add(k);
    knownMentionedNpcs.push({
      name: clean,
      handle: handle && handle.startsWith('@') ? handle : makeShowbizHandle(clean),
      role: role || 'Nghệ sĩ / NPC',
    });
  };
  tryAddNpc(rec.artistName, rec.artistHandle, rec.artistRole || 'Chính chủ tin');
  if (rec.partnerName && !/bí ẩn|nửa kia|cùng ngành/i.test(rec.partnerName)) {
    tryAddNpc(rec.partnerName, undefined, rec.partnerRole || 'Người liên quan');
  }
  for (const c of contacts) {
    const firstWord = c.name.trim().split(/\s+/)[0]?.toLowerCase() || '';
    if (
      mcCombinedLower.includes(c.name.toLowerCase()) ||
      (firstWord.length >= 3 && mcCombinedLower.includes(firstWord)) ||
      (c.handle && mcCombinedLower.includes(c.handle.toLowerCase()))
    ) {
      tryAddNpc(c.name, c.handle, c.role || c.relation || 'NPC quen biết');
    }
  }
  for (const r of allCelebs) {
    const firstWord = r.artistName.trim().split(/\s+/)[0]?.toLowerCase() || '';
    if (
      mcCombinedLower.includes(r.artistName.toLowerCase()) ||
      (firstWord.length >= 3 && mcCombinedLower.includes(firstWord))
    ) {
      tryAddNpc(r.artistName, r.artistHandle, r.artistRole || 'Ngôi sao Showbiz');
    }
  }
  for (const c of contacts.slice(0, 6)) {
    if (knownMentionedNpcs.length >= 10) break;
    tryAddNpc(c.name, c.handle, c.role || c.relation || 'NPC quen biết');
  }

  const orderedMcForPrompt = options?.latestMcCommentId
    ? [
        ...existingMc.filter((c) => c.id === options.latestMcCommentId),
        ...existingMc.filter((c) => c.id !== options.latestMcCommentId),
      ]
    : existingMc;

  const mcCommentLines = orderedMcForPrompt
    .slice(0, 4)
    .map((cm) => {
      const prevRep = (cm.replies || [])
        .slice(-4)
        .map((r) => `    · Đã rep bởi ${r.authorName} (${r.authorHandle}): "${r.text.slice(0, 90)}"`)
        .join('\n');
      return `- [commentId=${cm.id}] ${mc.name} (${mc.handle}): "${cm.text}"${prevRep ? `\n${prevRep}` : ''}`;
    })
    .join('\n');

  const existingAudienceSnippet = existingAudience
    .slice(0, 6)
    .map((c) => `- ${c.authorName} (${c.authorHandle}): "${c.text.slice(0, 90)}"`)
    .join('\n');

  const npcRosterLines = knownMentionedNpcs
    .map((n) => `- ${n.name} (${n.handle}) · ${n.role}`)
    .join('\n');

  const systemPrompt = [
    'Bạn mô phỏng bình luận và phản hồi Mạng Xã Hội dưới mục "Đời tư & Hẹn hò Sao" trên Điện thoại Showbiz hiện đại.',
    existingMc.length > 0
      ? `- Người chơi (${mc.name} / ${mc.handle}) ĐÃ BÌNH LUẬN trực tiếp trên tin này.${mc.hasCustomSocialIdentity ? ` BẮT BUỘC chỉ gọi bằng "${mc.name}" hoặc "${mc.handle}", không để lộ tên thật "${mc.realName}".` : ''}`
      : `- Hãy tạo các bình luận MXH mới, sắc sảo và tự nhiên của cộng đồng mạng, fan, trang tin/hậu trường về tin đời tư này.`,
    existingMc.length > 0
      ? `- NHIỆM VỤ CHÍNH: Sinh 2–3 phản hồi (mcReplies) TRẢ LỜI TRỰC TIẾP nội dung bình luận của người chơi (${mc.name} / ${mc.handle}). BẮT BUỘC có tag "${mc.handle}" hoặc nhắc thẳng ý người chơi vừa viết. Nếu người chơi nhắc tên sao/NPC cụ thể (ví dụ chính chủ ${rec.artistName}, ${rec.partnerName || 'người liên quan'} hoặc NPC trong danh sách), ưu tiên để chính NPC đó hoặc fan của họ vào rep cực tự nhiên, dí dỏm, đúng tính cách!`
      : '',
    mode === 'reload'
      ? '- Kèm thêm 3–4 bình luận mới chung về tin đời tư (audienceComments) từ các tài khoản KHÁC NHAU hoàn toàn mới so với bình luận cũ.'
      : '- Kèm thêm 1–2 bình luận mới từ CĐM bàn tán thêm nếu hợp lý (audienceComments).',
    '- CHỐNG TRÙNG TUYỆT ĐỐI: Mỗi tài khoản chỉ xuất hiện TỐI ĐA 1 lần; KHÔNG lặp lại bất kỳ câu bình luận hay phản hồi nào đã có.',
    'Trả về DUY NHẤT JSON hợp lệ:',
    '{"mcReplies":[{"replyToCommentId":"id_binh_luan_cua_mc","authorName":"Tên","authorHandle":"@handle","badgeLabel":"Chính chủ|NPC|Fan cứng|Hóng trà|CĐM|Phân tích","tone":"npc|fan|netizen|stan|critic|hater","isArtistOwner":false,"text":"@handle Nội dung rep trực tiếp câu bình luận của người chơi"}],"audienceComments":[{"authorName":"Tên khác","authorHandle":"@handle_khac","badgeLabel":"Hóng trà|Soi hint|CĐM|Fan cứng","tone":"netizen|fan|stan|critic","text":"Bình luận mới về tin đời tư"}]}',
  ]
    .filter(Boolean)
    .join('\n');

  const promptText = [
    `TIN ĐỜI TƯ & HẸN HÒ SAO:`,
    `- Nghệ sĩ: ${rec.artistName}${rec.artistHandle ? ` (${rec.artistHandle})` : ''}${rec.partnerName ? ` · Liên quan: ${rec.partnerName}` : ''}`,
    `- Trạng thái: ${rec.statusLabel}`,
    `- Tiêu đề: ${rec.headline}`,
    `- Chi tiết: ${rec.detail}`,
    npcRosterLines
      ? `\nNHÂN VẬT / SAO LIÊN QUAN CÓ THỂ VÀO PHẢN HỒI NẾU HỢP NGỮ CẢNH:\n${npcRosterLines}`
      : '',
    existingMc.length > 0
      ? `\nBÌNH LUẬN CỦA NGƯỜI CHƠI (${mc.name} / ${mc.handle}) CẦN ĐƯỢC TRẢ LỜI TRỰC TIẾP:\n${mcCommentLines}`
      : '',
    existingAudienceSnippet
      ? `\nBÌNH LUẬN ĐÃ CÓ (TUYỆT ĐỐI KHÔNG LẶP LẠI):\n${existingAudienceSnippet}`
      : '',
    existingMc.length > 0
      ? `\nHãy sinh 2–3 mcReplies trả lời thẳng vào nội dung bình luận của ${mc.name} (${mc.handle})${mode === 'reload' ? ' và thêm 3–4 audienceComments mới hoàn toàn khác biệt' : ''}.`
      : '\nHãy sinh 4–5 audienceComments mới hoàn toàn khác biệt về tin đời tư này.',
  ]
    .filter(Boolean)
    .join('\n');

  try {
    const res = await callAiJsonOrTextDetailed(effectiveState, promptText, {
      systemPrompt,
      taskSlot: 'showbizPhone',
      timeoutMs: 38000,
      maxTokens: 1600,
      logPrefix: `[ShowbizCelebRel:${mode === 'mc_comment' ? 'McReply' : 'ReloadBL'}]`,
    });

    if (res.ok && res.text) {
      const cleaned = stripStoryPlanningAndMeta(res.text).trim();
      const firstBrace = cleaned.indexOf('{');
      const lastBrace = cleaned.lastIndexOf('}');
      if (firstBrace >= 0 && lastBrace > firstBrace) {
        const parsed = JSON.parse(cleaned.slice(firstBrace, lastBrace + 1)) as {
          mcReplies?: Array<{
            replyToCommentId?: string;
            authorName?: string;
            authorHandle?: string;
            badgeLabel?: string;
            tone?: string;
            isArtistOwner?: boolean;
            text?: string;
          }>;
          audienceComments?: Array<{
            authorName?: string;
            authorHandle?: string;
            badgeLabel?: string;
            tone?: string;
            text?: string;
          }>;
        };

        const validTones = new Set<ShowbizFanCommentTone>([
          'fan',
          'stan',
          'netizen',
          'critic',
          'hater',
          'npc',
        ]);
        const safeTone = (t?: string): ShowbizFanCommentTone =>
          t && validTones.has(t as ShowbizFanCommentTone)
            ? (t as ShowbizFanCommentTone)
            : 'netizen';

        const mcIdSet = new Set(existingMc.map((c) => c.id));
        const defaultTargetMcId =
          (options?.latestMcCommentId && mcIdSet.has(options.latestMcCommentId)
            ? options.latestMcCommentId
            : existingMc[0]?.id) || '';
        const repliesByMcId = new Map<string, ShowbizMusicCommentReply[]>();
        const usedReplyAuthors = new Set<string>();
        const usedReplyTexts = new Set<string>();

        // Pre-seed already existing reply texts so AI never duplicates an earlier reply
        for (const cm of existingMc) {
          for (const r of cm.replies || []) {
            usedReplyTexts.add(normalizeCommentTextSignature(r.text));
          }
        }

        const rawMcReplies = Array.isArray(parsed?.mcReplies) ? parsed.mcReplies : [];
        for (let i = 0; i < rawMcReplies.length && i < 6; i += 1) {
          const item = rawMcReplies[i];
          const text = String(item?.text || '').trim().slice(0, 280);
          if (!text) continue;
          const authorName = String(item?.authorName || '').trim().slice(0, 48) || `Netizen ${i + 1}`;
          if (
            normalizeCharacterKey(authorName) === normalizeCharacterKey(mc.name) ||
            normalizeCharacterKey(authorName) === normalizeCharacterKey(mc.realName)
          ) {
            continue;
          }
          const authorHandle = String(item?.authorHandle || '').trim().startsWith('@')
            ? String(item.authorHandle).trim().slice(0, 36)
            : makeShowbizHandle(authorName);
          const isKnownRealNpc = addedNpcKeys.has(normalizeCharacterKey(authorName));
          if (
            !isKnownRealNpc &&
            isJunkShowbizSocialAuthor(authorName, authorHandle, {
              isMc: false,
              protectedMainKeys,
              extraWorkTitleKeys,
              allowMediaOrFanAccount: true,
            })
          ) {
            continue;
          }
          const authorSig = normalizeCommentAuthorSignature(authorName, authorHandle);
          const textSig = normalizeCommentTextSignature(text);
          if (usedReplyAuthors.has(authorSig) || usedReplyTexts.has(textSig)) continue;
          usedReplyAuthors.add(authorSig);
          usedReplyTexts.add(textSig);

          const targetId =
            item?.replyToCommentId && mcIdSet.has(item.replyToCommentId)
              ? item.replyToCommentId
              : defaultTargetMcId;
          if (!targetId) continue;

          const isOwner =
            Boolean(item?.isArtistOwner) ||
            normalizeCharacterKey(authorName) === normalizeCharacterKey(rec.artistName) ||
            Boolean(
              rec.partnerName &&
                normalizeCharacterKey(authorName) === normalizeCharacterKey(rec.partnerName),
            );
          const isNpcTone = isOwner || isKnownRealNpc || item?.tone === 'npc';
          const replyObj: ShowbizMusicCommentReply = {
            id: `sb_rel_ai_rep_${targetId}_${reloadNonce}_${i}_${now}_${Math.random().toString(36).slice(2, 5)}`,
            authorName,
            authorHandle,
            tone: isNpcTone ? 'npc' : safeTone(item?.tone),
            badgeLabel:
              String(item?.badgeLabel || '').trim().slice(0, 24) ||
              (isOwner ? 'Chính chủ' : isKnownRealNpc ? 'Sao' : 'CĐM'),
            text,
            likes: 18 + ((now + i * 37) % 240),
            ...(isOwner || isKnownRealNpc ? { verified: true } : {}),
            ...(isOwner ? { isArtistOwner: true } : {}),
            createdAt: now - (6 - i) * 28_000,
            storyTimeLabel: clockLabel,
          };
          const bucket = repliesByMcId.get(targetId) || [];
          bucket.push(replyObj);
          repliesByMcId.set(targetId, bucket);
        }

        let addedRepliesCount = 0;
        const enrichedMc = existingMc.map((cm, idx) => {
          const existingReplies = cm.replies || [];
          let incoming = repliesByMcId.get(cm.id) || [];
          const shouldGuaranteeReply =
            mode === 'reload' ||
            !options?.latestMcCommentId ||
            cm.id === options.latestMcCommentId;
          if (incoming.length === 0 && shouldGuaranteeReply) {
            incoming = buildDirectRepliesToMcCelebrityComment(
              state,
              rec,
              cm,
              Math.max(1, reloadNonce),
              existingReplies,
            );
          }
          const mergedReplies = mergeCommentReplies(existingReplies, incoming, 18);
          addedRepliesCount += Math.max(0, mergedReplies.length - existingReplies.length);
          const seed = hashSeedString(`celeb_mc_ai_likes|${rec.id}|${cm.id}|${reloadNonce}|${idx}`);
          return {
            ...cm,
            isMc: true,
            likes: Math.max(
              cm.likes || 1,
              (cm.likes || 1) + (incoming.length > 0 ? 8 + ((seed + reloadNonce * 11) % 45) : 0),
            ),
            ...(mergedReplies.length > 0 ? { replies: mergedReplies } : {}),
          };
        });

        const aiAudience: ShowbizMusicComment[] = [];
        const rawAudience = Array.isArray(parsed?.audienceComments)
          ? parsed.audienceComments
          : [];
        for (let i = 0; i < rawAudience.length && i < 6; i += 1) {
          const item = rawAudience[i];
          const text = String(item?.text || '').trim().slice(0, 280);
          if (!text) continue;
          const textSig = normalizeCommentTextSignature(text);
          if (prevAudienceTexts.has(textSig) || usedReplyTexts.has(textSig)) continue;
          const authorName = String(item?.authorName || '').trim().slice(0, 48) || `Khán giả ${i + 1}`;
          if (
            normalizeCharacterKey(authorName) === normalizeCharacterKey(mc.name) ||
            normalizeCharacterKey(authorName) === normalizeCharacterKey(mc.realName)
          ) {
            continue;
          }
          const authorHandle = String(item?.authorHandle || '').trim().startsWith('@')
            ? String(item.authorHandle).trim().slice(0, 36)
            : makeShowbizHandle(authorName);
          const authorSig = normalizeCommentAuthorSignature(authorName, authorHandle);
          if (usedReplyAuthors.has(authorSig)) continue;
          usedReplyAuthors.add(authorSig);
          usedReplyTexts.add(textSig);
          aiAudience.push({
            id: `sb_rel_ai_cm_${rec.id}_${reloadNonce}_${i}_${now}_${Math.random().toString(36).slice(2, 5)}`,
            authorName,
            authorHandle,
            tone: safeTone(item?.tone),
            badgeLabel: String(item?.badgeLabel || '').trim().slice(0, 24) || 'CĐM',
            text,
            likes: 22 + ((now + i * 43) % 320),
            createdAt: now - (6 - i) * 55_000,
            storyTimeLabel: clockLabel,
            isMc: false,
          });
        }

        const audiencePool =
          mode === 'mc_comment'
            ? [...aiAudience, ...existingAudience, ...freshFallbackAudience]
            : aiAudience.length >= 2
              ? [...aiAudience, ...freshFallbackAudience.slice(0, 2)]
              : [...aiAudience, ...freshFallbackAudience];

        const merged = dedupeMusicCommentsKeepingMcFirst(enrichedMc, audiencePool, 36);
        const keptMcCount = merged.filter((c) => c.isMc).length;
        return {
          comments: merged,
          keptMcCount,
          addedRepliesCount,
          addedAudienceCount: Math.max(0, merged.length - keptMcCount),
          usedAi: true,
        };
      }
    }
  } catch (err) {
    console.warn('[ShowbizCelebRel] AI reply generation failed, using contextual fallback:', err);
  }

  const fallbackEnriched =
    existingMc.length > 0
      ? enrichMcCelebrityRelationshipCommentsFallback(
          state,
          rec,
          existingMc,
          Math.max(1, reloadNonce),
        )
      : { comments: [], addedRepliesCount: 0 };
  const fallbackAudiencePool =
    mode === 'mc_comment' && existingAudience.length > 0
      ? existingAudience
      : freshFallbackAudience;
  const merged = dedupeMusicCommentsKeepingMcFirst(
    fallbackEnriched.comments,
    fallbackAudiencePool,
    36,
  );
  const keptMcCount = merged.filter((c) => c.isMc).length;
  return {
    comments: merged,
    keptMcCount,
    addedRepliesCount: fallbackEnriched.addedRepliesCount,
    addedAudienceCount: Math.max(0, merged.length - keptMcCount),
    usedAi: false,
  };
}

/**
 * Làm mới bình luận trên bài đăng Trang cá nhân Nghệ sĩ (giữ nguyên toàn bộ bình luận của Main,
 * sinh phản hồi trực tiếp nếu Main đã bình luận và chống trùng tác giả/nội dung).
 */
export function refreshArtistProfilePostCommentsPreservingMc(
  artistName: string,
  post: ShowbizPhonePost,
  reloadNonce: number,
  mcIdentity?: { name: string; handle: string },
): ShowbizPhoneComment[] {
  const now = Date.now();
  const seed = hashSeedString(
    `${post.id}|${artistName}|${post.content.slice(0, 48)}|ap:${reloadNonce}`,
  );
  const existingComments = post.comments || [];
  const existingMc = existingComments.filter((c) => c.isMc);

  const pool: Array<{
    name: string;
    handle: string;
    group: ShowbizPhoneComment['authorGroup'];
    badge: string;
  }> = [
    { name: 'Stan Daily', handle: '@stan_daily', group: 'fan', badge: 'Fan cứng' },
    { name: 'Pop Snap', handle: '@pop_snap', group: 'netizen', badge: 'CĐM' },
    { name: 'Backstage Insider', handle: '@insider_la', group: 'media', badge: 'Báo chí' },
    { name: 'Vibe Check', handle: '@vibecheck_09', group: 'fan', badge: 'Top Fan' },
    { name: 'Style Watch', handle: '@style_watch', group: 'brand', badge: 'Thời trang' },
    { name: 'Night Owl', handle: '@owl_scroll', group: 'netizen', badge: 'Cú đêm' },
    { name: 'Sound Critic', handle: '@sound_ck', group: 'netizen', badge: 'Review' },
  ];

  const lines = [
    `${artistName} đăng bài nào là visual bùng nổ bài đó, không góc chết thật sự 🔥`,
    `Đợi mãi mới thấy ${artistName} cập nhật trang cá nhân, thông báo vừa rung là chạy vào liền!`,
    `Khí chất này đúng kiểu ngôi sao hạng A, càng nhìn càng cuốn 😍`,
    `Khoan nha, bối cảnh trong bài này nhìn quen quen, có phải đang chuẩn bị cho dự án mới không đó 👀`,
    `Lượt tương tác tăng theo từng giây luôn, sức hút của ${artistName} chưa bao giờ giảm nhiệt.`,
    `Năng lượng cực kỳ xịn, mong sớm thấy ${artistName} xuất hiện ở sự kiện lớn sắp tới!`,
    `Chụp màn hình lưu lại ngay, vibe bài này đỉnh thực sự ✨`,
  ];

  // Build direct replies to MC's latest comment when MC has commented on this profile post
  const mcReplies: ShowbizPhoneComment[] = [];
  const usedAuthors = new Set<string>();
  const usedTexts = new Set<string>();

  if (existingMc.length > 0) {
    const targetMc = existingMc[0];
    const mcName = mcIdentity?.name || targetMc.authorName || 'Bạn';
    const mcHandle = mcIdentity?.handle || targetMc.authorHandle || makeShowbizHandle(mcName);
    const shortQuote =
      targetMc.text.trim().length > 64
        ? `${targetMc.text.trim().slice(0, 61)}...`
        : targetMc.text.trim();
    const artistHandle =
      post.authorHandle && post.authorHandle.startsWith('@')
        ? post.authorHandle
        : makeShowbizHandle(artistName);

    const directCandidates: Array<{
      authorId: string;
      name: string;
      handle: string;
      group: ShowbizPhoneComment['authorGroup'];
      badge: string;
      text: string;
    }> = [
      {
        authorId: post.authorId || `artist_${normalizeCharacterKey(artistName)}`,
        name: artistName,
        handle: artistHandle,
        group: 'npc',
        badge: 'Chính chủ',
        text: `${mcHandle} nhắc "${shortQuote}" nghe hợp lý quá nè, cảm ơn ${mcName} ghé bài nhé ✨`,
      },
      {
        authorId: `fan_ap_rep_1`,
        name: 'Pop Snap',
        handle: '@pop_snap',
        group: 'fan',
        badge: 'Fan cứng',
        text: `Ôi ${mcHandle} bình luận "${shortQuote}" ngay bài của ${artistName} kìa!! Màn tương tác này làm fan phấn khích thực sự 👀`,
      },
      {
        authorId: `fan_ap_rep_2`,
        name: 'Backstage Insider',
        handle: '@insider_la',
        group: 'media',
        badge: 'Báo chí',
        text: `Trả lời ${mcHandle}: ${mcName} nhận xét "${shortQuote}" trúng ý luôn, bảo sao bình luận vừa lên đã hút tương tác cực mạnh.`,
      },
    ];

    for (let i = 0; i < directCandidates.length && mcReplies.length < 2; i += 1) {
      const cand = directCandidates[(seed + i + reloadNonce) % directCandidates.length];
      const aSig = normalizeCommentAuthorSignature(cand.name, cand.handle);
      const tSig = normalizeCommentTextSignature(cand.text);
      if (usedAuthors.has(aSig) || usedTexts.has(tSig)) continue;
      usedAuthors.add(aSig);
      usedTexts.add(tSig);
      mcReplies.push({
        id: `sb_ap_mcrep_${post.id}_${reloadNonce}_${i}_${now}`,
        authorId: cand.authorId,
        authorName: cand.name,
        authorHandle: cand.handle,
        authorGroup: cand.group,
        authorBadge: cand.badge,
        likes: 42 + ((seed + i * 31 + reloadNonce * 11) % 290),
        text: cand.text,
        createdAt: now - (2 - i) * 25_000,
        replyToCommentId: targetMc.id,
        replyToAuthorName: mcName,
        replyToHandle: mcHandle,
      });
    }
  }

  const freshCount = existingMc.length > 0 ? 3 : 4 + (seed % 3);
  const fresh: ShowbizPhoneComment[] = [];
  for (let i = 0; i < pool.length && fresh.length < freshCount; i += 1) {
    const p = pool[(seed + i * 3 + reloadNonce * 2) % pool.length];
    const aSig = normalizeCommentAuthorSignature(p.name, p.handle);
    if (usedAuthors.has(aSig)) continue;
    const text = lines[(seed + i + reloadNonce) % lines.length];
    const tSig = normalizeCommentTextSignature(text);
    if (usedTexts.has(tSig)) continue;
    usedAuthors.add(aSig);
    usedTexts.add(tSig);
    fresh.push({
      id: `sb_ap_rl_${post.id}_${reloadNonce}_${i}_${now}`,
      authorId: `fan_ap_${i}`,
      authorName: p.name,
      authorHandle: p.handle,
      authorGroup: p.group,
      authorBadge: p.badge,
      likes: 35 + ((seed + i * 27 + reloadNonce * 13) % 420),
      text,
      createdAt: now - (freshCount - i) * 45_000,
    });
  }

  // Giữ toàn bộ bình luận của Main (đã chống trùng) + rep trực tiếp ngay bên dưới + bình luận mới
  const seenMcIds = new Set<string>();
  const seenMcTexts = new Set<string>();
  const keptMc = existingMc.filter((c) => {
    const tSig = normalizeCommentTextSignature(c.text);
    if (seenMcIds.has(c.id) || (tSig && seenMcTexts.has(tSig))) return false;
    seenMcIds.add(c.id);
    if (tSig) seenMcTexts.add(tSig);
    return true;
  });

  // Preserve previous direct replies to MC (deduped) + new direct replies
  const prevMcReplies = existingComments.filter(
    (c) => !c.isMc && Boolean(c.replyToCommentId),
  );
  const finalAudience: ShowbizPhoneComment[] = [];
  const finalSeenAuthors = new Set<string>();
  const finalSeenTexts = new Set<string>(seenMcTexts);
  for (const c of [...mcReplies, ...prevMcReplies, ...fresh]) {
    const aSig = normalizeCommentAuthorSignature(c.authorName, c.authorHandle);
    const tSig = normalizeCommentTextSignature(c.text);
    if (!tSig || finalSeenTexts.has(tSig) || finalSeenAuthors.has(aSig)) continue;
    finalSeenTexts.add(tSig);
    finalSeenAuthors.add(aSig);
    finalAudience.push(c);
  }

  return [...keptMc, ...finalAudience].slice(0, 40);
}

export async function generateNewsThumbnailWithAi(
  state: ArkState,
  article: ShowbizNewsArticle,
): Promise<{ ok: boolean; thumbnailData?: string; note: string }> {
  const basePrompt =
    article.thumbnailPrompt ||
    `Editorial entertainment press photography representing modern showbiz headline: ${article.headline}, medium close-up bust shot framing from chest up, subject face and eyes clearly visible in upper-center with subtle headroom above the head, cinematic press lighting, magazine cover quality, 4:3 horizontal framing, realistic modern setting, no text, no watermark`;
  const prompt = /head-and-shoulders|bust shot|medium close-up|headroom/i.test(
    basePrompt,
  )
    ? basePrompt
    : `${basePrompt}, medium close-up bust shot framing, clear face and eyes with subtle headroom above the head, never cropped at forehead`;
  const gen = await renderImageWithConfiguredProvider(
    state,
    prompt,
    '1024x768',
    '[ShowbizNews:Thumbnail]',
  );
  if (!gen.ok || !gen.imageUrl) {
    return {
      ok: false,
      note: gen.error || 'Chưa tạo được ảnh thumbnail cho bài báo.',
    };
  }
  const compressed = await compressMusicCoverAvatar(gen.imageUrl, {
    maxEdge: 420,
    quality: 0.72,
  });
  return {
    ok: true,
    thumbnailData: compressed.ok && compressed.imageData ? compressed.imageData : gen.imageUrl,
    note: `Đã tạo ảnh thumbnail báo chí (~${compressed.approxKb || 32} KB).`,
  };
}

export function buildMusicReleaseStoryBridgePrompt(
  release: ShowbizMusicRelease,
  mcName: string,
  focus: 'release' | 'comments' = 'release',
): string {
  const releaseComments = release.comments || [];
  const mcReleaseComments = releaseComments.filter((c) => c.isMc);
  const audienceReleaseComments = releaseComments.filter((c) => !c.isMc);
  const topComments = [...mcReleaseComments.slice(0, 2), ...audienceReleaseComments.slice(0, 4)]
    .slice(0, 5)
    .map(
      (c) =>
        `- ${c.authorName}${c.isMc ? ' [BÌNH LUẬN CHÍNH CHỦ CỦA MAIN]' : ` (${c.badgeLabel || c.tone})`}: "${c.text}"`,
    )
    .join('\n');

  const featLabel = release.featuringArtist
    ? ` (ft. ${release.featuringArtist}${release.featuringRole ? ` · ${release.featuringRole}` : ''})`
    : '';
  const coverDesc = (release.coverDescription || release.coverPrompt || '').trim();
  const fullLyrics = (release.lyrics || '').trim();

  const epTracks = Array.isArray(release.tracks) ? release.tracks : [];
  const epTracklistSummary =
    epTracks.length > 0
      ? `Tracklist tách riêng từng bài (${epTracks.length} ca khúc — mỗi bài có stream & thứ hạng BXH riêng):\n` +
        epTracks
          .slice(0, 12)
          .map((t) => {
            const num = String(t.trackNumber).padStart(2, '0');
            const feat = t.featuredArtist ? ` feat. ${t.featuredArtist}` : '';
            const trStats = [
              t.spotifyStreams ? `${formatCompactMediaCount(t.spotifyStreams)} stream` : '',
              t.billboardCurrentRank ? `Billboard #${t.billboardCurrentRank}` : '',
              t.spotifyGlobalRank ? `Spotify Global #${t.spotifyGlobalRank}` : '',
            ]
              .filter(Boolean)
              .join(' · ');
            const trLyrics = (t.lyrics || '').trim();
            return `  #${num} "${t.title}"${feat}${trStats ? ` [${trStats}]` : ''}${trLyrics ? `\n${trLyrics}` : ''}`;
          })
          .join('\n')
      : '';

  const chartStats = [
    release.viewsCount ? `${formatCompactMediaCount(release.viewsCount)} lượt xem` : '',
    release.spotifyStreams ? `${formatCompactMediaCount(release.spotifyStreams)} lượt stream Spotify` : '',
    release.likesCount ? `${formatCompactMediaCount(release.likesCount)} lượt thích` : '',
    release.albumChartCurrentRank ? `hạng #${release.albumChartCurrentRank} BXH Album / Mixtape` : '',
    release.spotifyAlbumRank ? `hạng #${release.spotifyAlbumRank} Spotify Albums` : '',
    release.billboardCurrentRank && epTracks.length === 0 ? `hạng #${release.billboardCurrentRank} Billboard Hot 100` : '',
    release.trendingRank ? `hạng #${release.trendingRank} Top Trending` : '',
  ]
    .filter(Boolean)
    .join(' · ');

  const genreCue = formatGenreContextCue(release.genre);

  if (focus === 'comments') {
    return [
      `${mcName} mở ứng dụng Âm nhạc / MXH trên điện thoại xem làn sóng phản ứng đa sắc thái của khán giả, fan và đồng nghiệp dưới sản phẩm "${release.title}"${featLabel} (${release.releaseType.toUpperCase()}${epTracks.length > 0 ? ` · ${epTracks.length} bài` : ''} · ${release.genre}${chartStats ? `, hiện đạt ${chartStats}` : ''}).`,
      `Đặc trưng thể loại & âm sắc: ${genreCue}`,
      coverDesc ? `Ảnh bìa chính thức của bài (giữ đúng hình ảnh thật, KHÔNG tự bịa ảnh bìa khác): ${coverDesc}` : '',
      epTracklistSummary,
      !epTracklistSummary && fullLyrics
        ? `FULL LYRICS CHÍNH THỨC CỦA BÀI HÁT (khán giả & NPC đã nghe trọn vẹn bài hát, KHÔNG ép nghe thử 4 bar):\n${fullLyrics}`
        : '',
      release.fanBuzzSummary ? `Tình hình dư luận: ${release.fanBuzzSummary}` : '',
      topComments ? `Một số bình luận nổi bật của fan & cộng đồng mạng:\n${topComments}` : '',
      `Hãy tiếp diễn mạch truyện chính theo bối cảnh hiện tại của ${mcName}, khắc họa phản ứng tự nhiên, đa chiều của ${mcName}, khán giả và các NPC liên quan đúng sắc thái thể loại ${release.genre} (chỉ những người thực sự có mặt hoặc có lý do nghe qua nền tảng số — không tự bịa cuộc gặp chưa có).`,
    ]
      .filter(Boolean)
      .join('\n\n');
  }

  return [
    `${mcName} (nghệ danh ${release.artistName}${featLabel} · ${release.artistHandle}) vừa chính thức phát hành sản phẩm âm nhạc "${release.title}"${featLabel} (${release.releaseType.toUpperCase()}${epTracks.length > 0 ? ` · ${epTracks.length} track` : ''} · thể loại ${release.genre}${release.distributorName ? ` · phát hành qua ${release.distributorName}` : ''}).`,
    `Màu âm nhạc & cảm giác nghe (${release.genre}): ${genreCue}`,
    release.description ? `Nội dung / concept chung: ${release.description.slice(0, 320)}` : '',
    coverDesc
      ? `Ảnh bìa chính thức (bắt buộc mô tả đúng chi tiết ảnh bìa thật này nếu có nhắc tới, TUYỆT ĐỐI không bịa ảnh bìa khác): ${coverDesc}`
      : release.coverAvatarData || release.coverThumbData
        ? `Bài hát đã đính kèm ảnh bìa chính thức trên hệ thống Showbiz Phone (giữ đúng concept "${release.title}", không tự bịa chi tiết thị giác trái ngược).`
        : '',
    chartStats ? `Chỉ số hiện tại: ${chartStats}.` : '',
    epTracklistSummary,
    !epTracklistSummary && fullLyrics
      ? `TOÀN BỘ LỜI BÀI HÁT (FULL LYRICS — ĐẦY ĐỦ CÁC VERSE/CHORUS/BRIDGE):\n${fullLyrics}`
      : '',
    topComments ? `Phản ứng ban đầu từ fan & cộng đồng mạng:\n${topComments}` : '',
    `Hãy đưa sự kiện phát hành này vào mạch truyện chính: để NPC, khán giả MXH và fan nghe TRỌN BÀI một cách tự nhiên rồi phản ứng đa sắc thái theo cá tính từng người (miêu tả đúng chất âm thanh ${release.genre}, trích dẫn câu lyric đắt giá, nhận xét vibe/giai điệu/phối khí/sản xuất). KHÔNG yêu cầu người chơi dán lại lyric hay ảnh bìa, KHÔNG ép định dạng "4 bar nghe thử", và KHÔNG tự bịa việc nhân vật chưa quen đang ở cạnh ${mcName}.`,
  ]
    .filter(Boolean)
    .join('\n\n');
}

export function buildTrendingStoryBridgePrompt(
  item: ShowbizTrendingItem,
  mcName: string,
): string {
  const mcComments = (item.comments || []).filter((c) => c.isMc);
  const mcCommentsBlock =
    mcComments.length > 0
      ? `BÌNH LUẬN CHÍNH CHỦ CỦA ${mcName.toUpperCase()} VỪA ĐĂNG DƯỚI VIDEO NÀY (Video ID: ${item.id} · Kênh: ${item.channelName} ${item.channelHandle} · Trending #${item.rank}):\n${mcComments
          .slice(0, 3)
          .map(
            (c) =>
              `- ${c.authorName} (${c.authorHandle}${c.storyTimeLabel ? ` · ${c.storyTimeLabel}` : ''}): "${c.text}"`,
          )
          .join('\n')}`
      : '';

  return [
    `${mcName} lướt bảng Top Trending Video & Âm nhạc trên điện thoại và chú ý tới video đang đứng #${item.rank} Thịnh hành: "${item.title}" từ kênh ${item.channelName} (${item.channelHandle}) với ${formatCompactMediaCount(item.viewsCount)} lượt xem.`,
    item.summary ? `Tóm tắt nội dung: ${item.summary}` : '',
    item.storyReason ? `Lý do gây bão: ${item.storyReason}` : '',
    mcCommentsBlock,
    mcComments.length > 0
      ? `Hãy đưa diễn biến Top Trending và bình luận cụ thể trên của ${mcName} vào mạch truyện chính; nếu cắt cảnh sang ${item.channelName} hoặc nghệ sĩ/nhóm liên quan đang xem YouTube/BXH, hãy để họ nhận ra và phản hồi trực tiếp đúng nội dung bình luận đó của ${mcName}.`
      : `Hãy đưa diễn biến Top Trending này vào mạch truyện chính một cách tự nhiên, bám sát vị trí, cảm xúc và mối quan hệ hiện tại của ${mcName}.`,
  ]
    .filter(Boolean)
    .join('\n\n');
}

export function buildNewsArticleStoryBridgePrompt(
  article: ShowbizNewsArticle,
  mcName: string,
): string {
  return [
    `${mcName} đọc được bài báo mới trên ứng dụng Tin tức Showbiz (${article.sourceOutlet} · ${article.publishedLabel}): "${article.headline}".`,
    article.subheadline ? `Tóm tắt: ${article.subheadline}` : '',
    article.quoteHighlight ? `Trích dẫn gây chú ý: ${article.quoteHighlight}` : '',
    `Hãy tiếp diễn mạch truyện chính khi thông tin từ bài báo này lan truyền và tác động thực tế tới ${mcName} cùng các nhân vật liên quan trong bối cảnh hiện tại.`,
  ]
    .filter(Boolean)
    .join('\n\n');
}
