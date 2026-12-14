import type {
  ArkState,
  ShowbizFanCommentTone,
  ShowbizMusicComment,
  ShowbizMusicCommentReply,
  ShowbizMusicRelease,
  ShowbizPhoneState,
  ShowbizRedditComment,
  ShowbizRedditPost,
  ShowbizThreadsPost,
  ShowbizThreadsReply,
  ShowbizThreadsReplyTone,
  ShowbizTrendingItem,
  ShowbizXPost,
  ShowbizXReply,
  ShowbizYoutubeReactionVideo,
} from '../types/ark';
import { callAiJsonOrTextDetailed } from './api';
import {
  buildShowbizPhoneEffectiveState,
  getShowbizMcProfile,
  makeShowbizHandle,
  resolveShowbizPhoneRuntimeSummary,
} from './showbizPhone';
import { getStoryClockStamp } from './storyClock';

export interface ShowbizPhoneAiCallResult {
  ok: boolean;
  text: string | null;
  parsedJson: unknown;
  usedFallbackMain: boolean;
  modelUsed?: string;
  errorMessage?: string;
}

/**
 * Rút gọn tên nghệ danh sạch (ví dụ "Wavy ( Trần Thiện )" -> "Wavy")
 * để không bị lặp nguyên chuỗi ngoặc đơn cứng nhắc trên X / Threads / YouTube.
 */
export function getCleanMcStageName(state: ArkState): string {
  const mc = getShowbizMcProfile(state);
  const raw = (mc.name || mc.realName || 'Wavy').trim();
  const stripped = raw.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
  return stripped || raw || 'Wavy';
}

function normalizeKey(s?: string): string {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/**
 * Kiểm tra trong lượt truyện gần đây hoặc trạng thái hiện tại có thực sự phát sinh
 * hoạt động / phát hành / tranh chấp / sự kiện liên quan trực tiếp đến Wavy hay không.
 */
export function hasActiveWavyActivityForX(
  state: ArkState,
  phone: ShowbizPhoneState,
): { active: boolean; summary: string } {
  const stageName = getCleanMcStageName(state);
  const mc = getShowbizMcProfile(state);
  const mcTokens = Array.from(
    new Set(
      [stageName, mc.name, mc.realName, String(mc.handle || '').replace(/^@/, '')]
        .map((x) => normalizeKey(x))
        .filter((x) => x.length >= 3),
    ),
  );

  // 1) Active ongoing beef involving Wavy
  const activeBeef = (phone.beefs || []).find(
    (b) => b.status === 'brewing' || b.status === 'escalating' || b.status === 'viral_peak',
  );
  if (activeBeef) {
    return {
      active: true,
      summary: `Đang có beef/tranh chấp với ${activeBeef.targetName}: "${activeBeef.reason}"`,
    };
  }

  // 2) Recent phone-to-story social/music event (last 3 turns or recent)
  const latestTurn = (state.turns || [])[Math.max(0, (state.turns || []).length - 1)];
  const latestText = `${latestTurn?.user || ''}\n${latestTurn?.assistant || ''}`;
  const latestNorm = normalizeKey(latestText);
  const stamp = getStoryClockStamp(state.memory?.storyClock);

  const recentReleaseToday = (phone.musicReleases || []).find(
    (r) =>
      (Boolean(r.storyTimeLabel) && r.storyTimeLabel!.includes(stamp.dateStr)) ||
      (r.title && latestNorm.includes(normalizeKey(r.title)) && normalizeKey(r.title).length >= 3),
  );
  if (recentReleaseToday) {
    return {
      active: true,
      summary: `${stageName} vừa có hoạt động liên quan sản phẩm "${recentReleaseToday.title}"`,
    };
  }

  // 3) Check if latest turn explicitly mentions a public showbiz/music/X event involving Wavy
  const publicCueRe =
    /(?:ra\s*mat|phat\s*hanh|mv|single|album|mixtape|billboard|trending|spotify|youtube|twitter|x\.com|threads|scandal|drama|beef|collab|concert|san\s*khau|livestream|phong\s*van|giai\s*thuong)/i;
  if (
    latestText.trim().length > 20 &&
    publicCueRe.test(latestNorm) &&
    mcTokens.some((tk) => latestNorm.includes(tk))
  ) {
    return {
      active: true,
      summary: `Diễn biến truyện gần nhất có hoạt động công chúng liên quan ${stageName}.`,
    };
  }

  return { active: false, summary: '' };
}

function sanitizeJsonControlChars(input: string): string {
  let out = '';
  let inString = false;
  let escaped = false;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    if (escaped) {
      out += ch;
      escaped = false;
      continue;
    }
    if (ch === '\\' && inString) {
      out += ch;
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      out += ch;
      continue;
    }
    if (inString) {
      if (ch === '\n') {
        out += '\\n';
        continue;
      }
      if (ch === '\r') {
        continue;
      }
      if (ch === '\t') {
        out += '\\t';
        continue;
      }
    }
    out += ch;
  }
  return out;
}

function tryJsonParseRelaxed(candidate: string): unknown {
  const trimmed = candidate.trim();
  if (!trimmed) return null;
  try {
    return JSON.parse(trimmed);
  } catch {
    // try sanitized control chars + trailing comma cleanup
  }
  const cleaned = sanitizeJsonControlChars(trimmed).replace(/,\s*([}\]])/g, '$1');
  try {
    return JSON.parse(cleaned);
  } catch {
    return null;
  }
}

/**
 * Khi model thinking/reasoning bị cắt cụt JSON giữa chừng ở một mảng (comments/replies/posts/viewerReplies),
 * thu hồi tất cả object con đã hoàn chỉnh bên trong mảng đó thay vì trả null gây lỗi trống!
 */
function recoverTruncatedJsonObject(text: string): Record<string, unknown> | null {
  const arrayKeys = ['comments', 'replies', 'posts', 'viewerReplies', 'items'];
  const recovered: Record<string, unknown> = {};
  let foundAny = false;

  for (const key of arrayKeys) {
    const keyRe = new RegExp(`"${key}"\\s*:\\s*\\[`, 'i');
    const m = keyRe.exec(text);
    if (!m) continue;
    const arrStart = m.index + m[0].length;
    const items: unknown[] = [];
    let i = arrStart;
    while (i < text.length) {
      while (i < text.length && /[\s,]/.test(text[i])) i += 1;
      if (i >= text.length || text[i] === ']') break;
      if (text[i] !== '{') {
        i += 1;
        continue;
      }
      let depth = 0;
      let inStr = false;
      let esc = false;
      let endIdx = -1;
      for (let j = i; j < text.length; j += 1) {
        const ch = text[j];
        if (esc) {
          esc = false;
          continue;
        }
        if (ch === '\\' && inStr) {
          esc = true;
          continue;
        }
        if (ch === '"') {
          inStr = !inStr;
          continue;
        }
        if (!inStr) {
          if (ch === '{') depth += 1;
          else if (ch === '}') {
            depth -= 1;
            if (depth === 0) {
              endIdx = j;
              break;
            }
          }
        }
      }
      if (endIdx < 0) break; // Object cuối bị cắt cụt — dừng và giữ các object hoàn chỉnh phía trước
      const objSlice = text.slice(i, endIdx + 1);
      const parsedObj = tryJsonParseRelaxed(objSlice);
      if (parsedObj && typeof parsedObj === 'object') {
        items.push(parsedObj);
      }
      i = endIdx + 1;
    }
    if (items.length > 0) {
      recovered[key] = items;
      foundAny = true;
    }
  }

  // Also try recovering single-object fields like artistReply / streamerReply / mcOwnerReply / mcStreamerReply
  const singleObjKeys = ['artistReply', 'streamerReply', 'mcOwnerReply', 'mcStreamerReply'];
  for (const key of singleObjKeys) {
    const keyRe = new RegExp(`"${key}"\\s*:\\s*\\{`, 'i');
    const m = keyRe.exec(text);
    if (!m) continue;
    const objStart = m.index + m[0].length - 1;
    let depth = 0;
    let inStr = false;
    let esc = false;
    let endIdx = -1;
    for (let j = objStart; j < text.length; j += 1) {
      const ch = text[j];
      if (esc) {
        esc = false;
        continue;
      }
      if (ch === '\\' && inStr) {
        esc = true;
        continue;
      }
      if (ch === '"') {
        inStr = !inStr;
        continue;
      }
      if (!inStr) {
        if (ch === '{') depth += 1;
        else if (ch === '}') {
          depth -= 1;
          if (depth === 0) {
            endIdx = j;
            break;
          }
        }
      }
    }
    if (endIdx > objStart) {
      const parsedObj = tryJsonParseRelaxed(text.slice(objStart, endIdx + 1));
      if (parsedObj && typeof parsedObj === 'object') {
        recovered[key] = parsedObj;
        foundAny = true;
      }
    }
  }

  return foundAny ? recovered : null;
}

function tryExtractJson(raw: string): unknown {
  const strippedThinking = String(raw || '')
    .replace(/<(?:think|thought|reasoning)>[\s\S]*?<\/(?:think|thought|reasoning)>/gi, '')
    .trim();
  const text = strippedThinking || String(raw || '').trim();
  if (!text) return null;

  // 1. Direct parse (relaxed)
  const direct = tryJsonParseRelaxed(text);
  if (direct !== null) return direct;

  // 2. Strip ```json ... ``` fences (try all fenced blocks, preferring the last valid JSON block)
  const fenceRegex = /```(?:json)?\s*([\s\S]*?)```/gi;
  let fenceMatch: RegExpExecArray | null = null;
  let lastParsedFence: unknown = null;
  while ((fenceMatch = fenceRegex.exec(text)) !== null) {
    if (fenceMatch[1]) {
      const p = tryJsonParseRelaxed(fenceMatch[1]);
      if (p !== null) lastParsedFence = p;
    }
  }
  if (lastParsedFence !== null) return lastParsedFence;

  // 3. Extract outermost {...} or [...]
  const firstObj = text.indexOf('{');
  const firstArr = text.indexOf('[');
  let start = -1;
  let endChar = '}';
  if (firstObj >= 0 && (firstArr < 0 || firstObj < firstArr)) {
    start = firstObj;
    endChar = '}';
  } else if (firstArr >= 0) {
    start = firstArr;
    endChar = ']';
  }
  if (start >= 0) {
    const end = text.lastIndexOf(endChar);
    if (end > start) {
      const parsedSlice = tryJsonParseRelaxed(text.slice(start, end + 1));
      if (parsedSlice !== null) return parsedSlice;
    }
  }

  // 4. Truncated JSON recovery for thinking/reasoning proxy models that hit max_tokens
  const recovered = recoverTruncatedJsonObject(text);
  if (recovered !== null) return recovered;

  return null;
}

/**
 * Gọi AI trực tiếp qua "Slot Model — Điện thoại Showbiz".
 * Nếu Slot Điện thoại lỗi hoặc trả rỗng, TỰ ĐỘNG fallback sang Model chính đang hoạt động của Proxy.
 * KHÔNG BAO GIỜ throw lỗi chưa bắt ra ngoài (luôn trả về object kết quả có errorMessage rõ ràng).
 */
export async function callShowbizPhoneAiWithMainFallback(
  state: ArkState,
  promptText: string,
  options?: {
    systemPrompt?: string;
    maxTokens?: number;
    temperature?: number;
    timeoutMs?: number;
    logPrefix?: string;
  },
): Promise<ShowbizPhoneAiCallResult> {
  try {
    const runtime = resolveShowbizPhoneRuntimeSummary(state.config);
    const effectiveState = buildShowbizPhoneEffectiveState(state);
    const sysPrompt =
      options?.systemPrompt ||
      'Bạn là bộ máy mô phỏng mạng xã hội & nghệ sĩ Showbiz chân thực. CHỈ trả về JSON hợp lệ theo đúng schema được yêu cầu, không giải thích thừa, không bọc lời dẫn.';
    const maxTokens = options?.maxTokens ?? 2800;
    const timeoutMs = options?.timeoutMs ?? 45_000;
    const logPrefix = options?.logPrefix || '[ShowbizPhoneAI]';

    let slotRes = null as Awaited<ReturnType<typeof callAiJsonOrTextDetailed>> | null;
    if (runtime.isReady) {
      slotRes = await callAiJsonOrTextDetailed(effectiveState, promptText, {
        systemPrompt: sysPrompt,
        maxTokens,
        timeoutMs,
        taskSlot: 'showbizPhone',
        logPrefix,
      });
      if (slotRes.ok && slotRes.text) {
        const parsed = tryExtractJson(slotRes.text);
        if (parsed !== null) {
          return {
            ok: true,
            text: slotRes.text,
            parsedJson: parsed,
            usedFallbackMain: false,
            modelUsed: slotRes.modelUsed,
          };
        }
      }
    }

    // Automatic fallback to main Proxy model if Slot Model failed or returned invalid JSON
    const mainUrl = (state.config?.proxyUrl || '').trim();
    const mainModel = (state.config?.model || '').trim();
    const isDifferentFromSlot =
      !runtime.isReady ||
      mainUrl !== runtime.effectiveProxyUrl ||
      mainModel !== runtime.effectiveModel ||
      runtime.hasCustomKey ||
      runtime.hasCustomEndpoint ||
      (state.config?.apiProtocol || 'openai') !== runtime.effectiveProtocol;

    if (mainUrl && (isDifferentFromSlot || !slotRes?.ok || !tryExtractJson(slotRes?.text || ''))) {
      const mainState: ArkState = {
        ...state,
        config: {
          ...state.config,
          proxyUrl: mainUrl,
          model: mainModel || runtime.effectiveModel,
        },
      };
      const fallbackRes = await callAiJsonOrTextDetailed(mainState, promptText, {
        systemPrompt: sysPrompt,
        maxTokens,
        timeoutMs,
        modelOverride: mainModel || undefined,
        logPrefix: `${logPrefix}[FallbackMain]`,
      });
      if (fallbackRes.ok && fallbackRes.text) {
        const parsed = tryExtractJson(fallbackRes.text);
        if (parsed !== null) {
          return {
            ok: true,
            text: fallbackRes.text,
            parsedJson: parsed,
            usedFallbackMain: true,
            modelUsed: fallbackRes.modelUsed,
          };
        }
      }
      return {
        ok: false,
        text: fallbackRes.text || slotRes?.text || null,
        parsedJson: null,
        usedFallbackMain: true,
        modelUsed: fallbackRes.modelUsed || slotRes?.modelUsed,
        errorMessage:
          fallbackRes.errorMessage ||
          slotRes?.errorMessage ||
          'Không thể phân tích phản hồi JSON từ Model Điện thoại & Model chính.',
      };
    }

    return {
      ok: false,
      text: slotRes?.text || null,
      parsedJson: null,
      usedFallbackMain: false,
      modelUsed: slotRes?.modelUsed,
      errorMessage:
        slotRes?.errorMessage ||
        (slotRes?.ok
          ? 'Model Điện thoại trả về nội dung không đúng định dạng JSON.'
          : 'Chưa cấu hình Proxy URL cho Slot Điện thoại Showbiz.'),
    };
  } catch (err) {
    return {
      ok: false,
      text: null,
      parsedJson: null,
      usedFallbackMain: false,
      errorMessage:
        err instanceof Error && err.message
          ? err.message
          : 'Lỗi kết nối bất ngờ khi gọi Slot Model Điện thoại.',
    };
  }
}

function buildCompactStoryAndArtistContext(
  state: ArkState,
  phone: ShowbizPhoneState,
  focusArtistName?: string,
): string {
  const stageName = getCleanMcStageName(state);
  const mc = getShowbizMcProfile(state);
  const stamp = getStoryClockStamp(state.memory?.storyClock);
  const lines: string[] = [
    `Ngày giờ hiện tại trong truyện: ${stamp.dateLabel}`,
    `Nhân vật chính (người chơi): ${stageName} (${mc.handle})`,
  ];

  if (focusArtistName) {
    const focusKey = normalizeKey(focusArtistName);
    const contact = (phone.contacts || []).find((c) => {
      const ck = normalizeKey(c.name);
      return ck && (ck === focusKey || ck.includes(focusKey) || focusKey.includes(ck));
    });
    if (contact) {
      const notes = (contact.memoryNotes || []).slice(-2).join('; ');
      lines.push(
        `Hồ sơ nghệ sĩ/chủ kênh "${contact.name}" (${contact.handle}): vai trò=${contact.role || 'Nghệ sĩ'}, quan hệ=${contact.relation || 'Đồng nghiệp Showbiz'}, tiểu sử/ghi chú=${contact.bio || notes || 'Chuyên nghiệp'}.`,
      );
      const dmHistory = (phone.dmThreads?.[contact.id] || []).slice(-3);
      if (dmHistory.length > 0) {
        lines.push(
          `Tin nhắn DM gần đây giữa ${stageName} và ${contact.name}: ${dmHistory
            .map((m) => `${m.isMc || m.senderId === 'mc' ? stageName : contact.name}: "${String(m.text || '').slice(0, 90)}"`)
            .join(' | ')}`,
        );
      }
    }
    const memHits = (state.memory?.entries || [])
      .filter((e) => normalizeKey(`${e.title || ''} ${e.content || ''}`).includes(focusKey))
      .slice(-2);
    for (const mh of memHits) {
      lines.push(`Ký ức liên quan ${focusArtistName}: ${mh.title || ''} — ${String(mh.content || '').slice(0, 160)}`);
    }
  }

  const recentTurns = (state.turns || []).slice(-2);
  if (recentTurns.length > 0) {
    const snippet = recentTurns
      .map((t) => (t.assistant || '').replace(/<[^>]+>[\s\S]*?<\/[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(-240))
      .filter(Boolean)
      .join(' // ');
    if (snippet) {
      lines.push(`Tóm tắt diễn biến truyện rất gần đây: ${snippet}`);
    }
  }

  return lines.join('\n');
}

function sanitizeFanTone(raw: unknown): ShowbizFanCommentTone {
  if (
    raw === 'fan' ||
    raw === 'stan' ||
    raw === 'netizen' ||
    raw === 'hater' ||
    raw === 'critic' ||
    raw === 'npc'
  ) {
    return raw;
  }
  return 'netizen';
}

function sanitizeThreadsTone(raw: unknown): ShowbizThreadsReplyTone {
  if (
    raw === 'ship' ||
    raw === 'skeptic' ||
    raw === 'rumor' ||
    raw === 'defend' ||
    raw === 'tease' ||
    raw === 'spotter'
  ) {
    return raw;
  }
  return 'tease';
}

function sanitizeHandle(raw: unknown, fallbackName: string): string {
  const s = typeof raw === 'string' ? raw.trim() : '';
  if (s.startsWith('@') && s.length >= 2) return s.slice(0, 36);
  if (s.length >= 2) return `@${s.replace(/^@+/, '').replace(/\s+/g, '').slice(0, 34)}`;
  return makeShowbizHandle(fallbackName);
}

/* =========================================================================
 * 1. YOUTUBE TRENDING & MC RELEASES — ARTIST/OWNER REPLY + VIEWER COMMENTS
 * ========================================================================= */

export async function generateYoutubeOwnerAndCommunityRepliesWithAi(
  state: ArkState,
  phone: ShowbizPhoneState,
  params: {
    videoTitle: string;
    channelName: string;
    channelHandle: string;
    videoSummary?: string;
    isMcVideo: boolean;
    mcCommentText: string;
    parentCommentAuthor?: string;
    parentCommentText?: string;
  },
): Promise<{
  ok: boolean;
  artistHeartedBy?: string;
  replies: ShowbizMusicCommentReply[];
  errorMessage?: string;
}> {
  const stageName = getCleanMcStageName(state);
  const mc = getShowbizMcProfile(state);
  const clockLabel = getStoryClockStamp(state.memory?.storyClock).dateLabel;
  const now = Date.now();
  const context = buildCompactStoryAndArtistContext(
    state,
    phone,
    params.isMcVideo ? params.parentCommentAuthor : params.channelName,
  );

  const prompt = `${context}

BỐI CẢNH VIDEO YOUTUBE:
- Tiêu đề video: "${params.videoTitle}"
- Chủ kênh / Nghệ sĩ đăng video: ${params.channelName} (${params.channelHandle})
- Mô tả ngắn: ${params.videoSummary || 'Video âm nhạc / giải trí trên YouTube'}
- Video này có phải của chính ${stageName} không: ${params.isMcVideo ? 'CÓ' : 'KHÔNG (video của nghệ sĩ/kênh khác)'}
${params.parentCommentText ? `- Bình luận gốc đang được ${stageName} trả lời (${params.parentCommentAuthor}): "${params.parentCommentText}"\n` : ''}- Nội dung bình luận THẬT mà ${stageName} (${mc.handle}) vừa gửi: "${params.mcCommentText}"

YÊU CẦU QUAN TRỌNG:
1. Viết phản hồi tự nhiên bằng tiếng Việt (có thể pha chút tiếng Anh/slang mạng nếu hợp nhân vật quốc tế), BÁM SÁT 100% nội dung bình luận thật "${params.mcCommentText}" và tiêu đề video "${params.videoTitle}".
2. TUYỆT ĐỐI KHÔNG dùng câu văn mẫu rập khuôn, KHÔNG tự bịa số liệu Billboard/Spotify nếu bình luận không nhắc tới. Nếu bình luận ngắn/đùa/bâng quơ (như "zzz", "haha", "ok"), phản ứng tự nhiên kiểu thắc mắc/trêu đùa/hưởng ứng đúng câu đó!
3. ${
    params.isMcVideo
      ? 'Vì đây là kênh của chính nhân vật chính, KHÔNG cần chủ kênh tự trả lời lại mình; đặt "artistReply": null và sinh 2-3 bình luận phản hồi từ fan/khán giả thực sự trả lời đúng câu của chủ kênh.'
      : `Sinh "artistReply" từ chính chủ kênh/nghệ sĩ ${params.channelName} (đúng danh tính, tính cách, thái độ và mối quan hệ thật với ${stageName} — ví dụ thân thiết thì trêu đùa ấm áp, xã giao thì lịch sự cool ngầu, có hiềm khích thì sắc sảo/cà khịa nhẹ) + 2-3 "viewerReplies" từ khán giả bên dưới.`
  }

TRẢ VỀ DUY NHẤT JSON:
{
  "artistHearted": true,
  "artistReply": ${
    params.isMcVideo
      ? 'null'
      : `{
    "authorName": "${params.channelName}",
    "authorHandle": "${params.channelHandle}",
    "badgeLabel": "Chủ kênh",
    "text": "Nội dung trả lời chân thực, đúng tính cách nghệ sĩ (1-2 câu)"
  }`
  },
  "viewerReplies": [
    {
      "authorName": "Tên người xem tự nhiên",
      "authorHandle": "@handle",
      "tone": "fan|stan|netizen|critic|hater",
      "badgeLabel": "tùy chọn hoặc bỏ trống",
      "text": "Phản hồi bám sát bình luận của ${stageName}"
    }
  ]
}`;

  const res = await callShowbizPhoneAiWithMainFallback(state, prompt, {
    maxTokens: 2600,
    temperature: 0.9,
    logPrefix: '[YT-ReplyAI]',
  });

  if (!res.ok || !res.parsedJson || typeof res.parsedJson !== 'object') {
    return { ok: false, replies: [], errorMessage: res.errorMessage };
  }

  const data = res.parsedJson as Record<string, unknown>;
  const replies: ShowbizMusicCommentReply[] = [];
  let artistHeartedBy: string | undefined;

  if (!params.isMcVideo && data.artistReply && typeof data.artistReply === 'object') {
    const ar = data.artistReply as Record<string, unknown>;
    const text = typeof ar.text === 'string' ? ar.text.trim().slice(0, 320) : '';
    if (text) {
      const aName =
        typeof ar.authorName === 'string' && ar.authorName.trim()
          ? ar.authorName.trim().slice(0, 56)
          : params.channelName;
      const aHandle = sanitizeHandle(ar.authorHandle, params.channelHandle || aName);
      if (data.artistHearted !== false) {
        artistHeartedBy = aName;
      }
      replies.push({
        id: `sb_yt_ai_owner_${now}_${Math.random().toString(36).slice(2, 6)}`,
        authorName: aName,
        authorHandle: aHandle,
        tone: 'npc',
        badgeLabel:
          typeof ar.badgeLabel === 'string' && ar.badgeLabel.trim()
            ? ar.badgeLabel.trim().slice(0, 32)
            : 'Chủ kênh · Nghệ sĩ',
        text,
        likes: 340 + (now % 920),
        verified: true,
        isArtistOwner: true,
        createdAt: now + 500,
        storyTimeLabel: clockLabel,
      });
    }
  }

  const rawViewers = Array.isArray(data.viewerReplies) ? data.viewerReplies : [];
  rawViewers.slice(0, 3).forEach((item, idx) => {
    if (!item || typeof item !== 'object') return;
    const o = item as Record<string, unknown>;
    const text = typeof o.text === 'string' ? o.text.trim().slice(0, 320) : '';
    if (!text) return;
    const authorName =
      typeof o.authorName === 'string' && o.authorName.trim()
        ? o.authorName.trim().slice(0, 48)
        : `Viewer ${idx + 1}`;
    replies.push({
      id: `sb_yt_ai_vr_${now}_${idx}_${Math.random().toString(36).slice(2, 5)}`,
      authorName,
      authorHandle: sanitizeHandle(o.authorHandle, authorName),
      tone: sanitizeFanTone(o.tone),
      ...(typeof o.badgeLabel === 'string' && o.badgeLabel.trim()
        ? { badgeLabel: o.badgeLabel.trim().slice(0, 28) }
        : {}),
      text,
      likes: 18 + ((now + idx * 73) % 240),
      createdAt: now + 1000 + idx * 400,
      storyTimeLabel: clockLabel,
    });
  });

  return {
    ok: replies.length > 0,
    ...(artistHeartedBy ? { artistHeartedBy } : {}),
    replies,
  };
}

export async function generateYoutubeAudienceCommentsWithAi(
  state: ArkState,
  phone: ShowbizPhoneState,
  video: ShowbizTrendingItem,
  existingComments: ShowbizMusicComment[],
): Promise<{
  ok: boolean;
  audienceComments: ShowbizMusicComment[];
  mcOwnerReply?: {
    targetCommentId: string;
    artistHeartedBy?: string;
    replies: ShowbizMusicCommentReply[];
  };
  errorMessage?: string;
}> {
  const stageName = getCleanMcStageName(state);
  const clockLabel = getStoryClockStamp(state.memory?.storyClock).dateLabel;
  const now = Date.now();
  const context = buildCompactStoryAndArtistContext(state, phone, video.channelName);
  const existingSnippets = (existingComments || [])
    .slice(0, 8)
    .map((c) => `- ${c.authorName || 'Viewer'}: "${String(c.text || '').slice(0, 80)}"`)
    .join('\n');

  const mcWithoutOwnerReply = !video.isMcRelated
    ? existingComments.find(
        (c) => c.isMc && !(c.replies || []).some((r) => r.isArtistOwner),
      )
    : undefined;

  const prompt = `${context}

VIDEO YOUTUBE ĐANG LÀM MỚI BÌNH LUẬN:
- Tiêu đề: "${video.title}"
- Kênh: ${video.channelName} (${video.channelHandle})
- Danh mục: ${video.category} · Top #${video.rank} Trending
- Mô tả: ${video.summary || 'Không có'}
${existingSnippets ? `- Một số bình luận đã có (KHÔNG ĐƯỢC LẶP LẠI Ý HOẶC CÂU NÀY):\n${existingSnippets}` : ''}
${
  mcWithoutOwnerReply
    ? `\nĐẶC BIỆT: ${stageName} đã bình luận dưới video này câu: "${mcWithoutOwnerReply.text}" và chủ kênh ${video.channelName} chưa trả lời. Hãy sinh luôn phản hồi chân thực của ${video.channelName} + 1-2 khán giả reply vào bình luận đó trong trường "mcCommentReplies"!`
    : ''
}

YÊU CẦU:
- Sinh 6 bình luận khán giả MỚI HOÀN TOÀN, tự nhiên, đa dạng góc nhìn (khen/phân tích/đùa/soi chi tiết/nhận xét thật), bám sát đúng tiêu đề và chủ đề video "${video.title}".
- KHÔNG dùng câu văn mẫu chung chung lặp lại, KHÔNG bịa số liệu BXH nếu video không phải chủ đề BXH.

TRẢ VỀ DUY NHẤT JSON:
{
  "comments": [
    {
      "authorName": "Tên người xem đa dạng (Việt/Quốc tế phù hợp video)",
      "authorHandle": "@handle",
      "tone": "fan|stan|netizen|critic|hater",
      "badgeLabel": "tùy chọn hoặc rỗng",
      "text": "Nội dung bình luận tự nhiên"
    }
  ]${
    mcWithoutOwnerReply
      ? `,
  "mcArtistHearted": true,
  "mcOwnerReply": {
    "text": "Phản hồi đúng tính cách của ${video.channelName} trả lời bình luận '${mcWithoutOwnerReply.text}' của ${stageName}"
  },
  "mcViewerReplies": [
    {
      "authorName": "Tên fan",
      "authorHandle": "@handle",
      "tone": "fan|stan|netizen",
      "text": "Phản ứng tự nhiên về bình luận của ${stageName}"
    }
  ]`
      : ''
  }
}`;

  const res = await callShowbizPhoneAiWithMainFallback(state, prompt, {
    maxTokens: 2800,
    temperature: 0.92,
    logPrefix: '[YT-ReloadAI]',
  });

  if (!res.ok || !res.parsedJson || typeof res.parsedJson !== 'object') {
    return { ok: false, audienceComments: [], errorMessage: res.errorMessage };
  }

  const data = res.parsedJson as Record<string, unknown>;
  const rawList = Array.isArray(data.comments) ? data.comments : [];
  const audienceComments: ShowbizMusicComment[] = rawList
    .slice(0, 8)
    .map((item, idx): ShowbizMusicComment | null => {
      if (!item || typeof item !== 'object') return null;
      const o = item as Record<string, unknown>;
      const text = typeof o.text === 'string' ? o.text.trim().slice(0, 400) : '';
      if (!text) return null;
      const authorName =
        typeof o.authorName === 'string' && o.authorName.trim()
          ? o.authorName.trim().slice(0, 52)
          : `Khán giả ${idx + 1}`;
      return {
        id: `sb_yt_ai_cm_${video.id}_${now}_${idx}_${Math.random().toString(36).slice(2, 5)}`,
        authorName,
        authorHandle: sanitizeHandle(o.authorHandle, authorName),
        tone: sanitizeFanTone(o.tone),
        ...(typeof o.badgeLabel === 'string' && o.badgeLabel.trim()
          ? { badgeLabel: o.badgeLabel.trim().slice(0, 30) }
          : {}),
        text,
        likes: Math.max(8, Math.round(((video.likesCount || 1500) / (25 + idx * 14)) + ((now + idx * 41) % 190))),
        createdAt: now - (8 - idx) * 45_000,
        storyTimeLabel: clockLabel,
        isMc: false,
      };
    })
    .filter((x): x is ShowbizMusicComment => Boolean(x));

  let mcOwnerReply:
    | {
        targetCommentId: string;
        artistHeartedBy?: string;
        replies: ShowbizMusicCommentReply[];
      }
    | undefined;

  if (mcWithoutOwnerReply) {
    const reps: ShowbizMusicCommentReply[] = [];
    let artistHeartedBy: string | undefined;
    if (data.mcOwnerReply && typeof data.mcOwnerReply === 'object') {
      const orText = typeof (data.mcOwnerReply as Record<string, unknown>).text === 'string'
        ? String((data.mcOwnerReply as Record<string, unknown>).text).trim().slice(0, 320)
        : '';
      if (orText) {
        if (data.mcArtistHearted !== false) artistHeartedBy = video.channelName;
        reps.push({
          id: `sb_yt_ai_or_${now}_${Math.random().toString(36).slice(2, 6)}`,
          authorName: video.channelName,
          authorHandle: video.channelHandle || makeShowbizHandle(video.channelName),
          tone: 'npc',
          badgeLabel: 'Chủ kênh · Nghệ sĩ',
          text: orText,
          likes: 310 + (now % 650),
          verified: true,
          isArtistOwner: true,
          createdAt: now + 300,
          storyTimeLabel: clockLabel,
        });
      }
    }
    const rawVr = Array.isArray(data.mcViewerReplies) ? data.mcViewerReplies : [];
    rawVr.slice(0, 2).forEach((vr, idx) => {
      if (!vr || typeof vr !== 'object') return;
      const o = vr as Record<string, unknown>;
      const text = typeof o.text === 'string' ? o.text.trim().slice(0, 280) : '';
      if (!text) return;
      const name = typeof o.authorName === 'string' && o.authorName.trim() ? o.authorName.trim().slice(0, 48) : `Viewer ${idx + 1}`;
      reps.push({
        id: `sb_yt_ai_mcvr_${now}_${idx}_${Math.random().toString(36).slice(2, 5)}`,
        authorName: name,
        authorHandle: sanitizeHandle(o.authorHandle, name),
        tone: sanitizeFanTone(o.tone),
        text,
        likes: 22 + ((now + idx * 53) % 180),
        createdAt: now + 600 + idx * 250,
        storyTimeLabel: clockLabel,
      });
    });
    if (reps.length > 0) {
      mcOwnerReply = {
        targetCommentId: mcWithoutOwnerReply.id,
        ...(artistHeartedBy ? { artistHeartedBy } : {}),
        replies: reps,
      };
    }
  }

  return {
    ok: audienceComments.length > 0 || Boolean(mcOwnerReply),
    audienceComments,
    ...(mcOwnerReply ? { mcOwnerReply } : {}),
  };
}

/* =========================================================================
 * 2. YOUTUBE REACTION — STREAMER REPLY + VIEWER COMMENTS
 * ========================================================================= */

export async function generateReactionOwnerAndViewerRepliesWithAi(
  state: ArkState,
  phone: ShowbizPhoneState,
  video: ShowbizYoutubeReactionVideo,
  mcCommentText: string,
): Promise<{
  ok: boolean;
  artistHeartedBy?: string;
  replies: ShowbizMusicCommentReply[];
  errorMessage?: string;
}> {
  const stageName = getCleanMcStageName(state);
  const mc = getShowbizMcProfile(state);
  const clockLabel = getStoryClockStamp(state.memory?.storyClock).dateLabel;
  const now = Date.now();
  const context = buildCompactStoryAndArtistContext(state, phone, video.channelName);

  const prompt = `${context}

VIDEO YOUTUBE REACTION:
- Kênh Streamer/Creator: ${video.channelName} (${video.channelHandle}) · Phong cách: ${video.creatorStyle} · ${video.subscribersLabel}
- Tiêu đề video reaction: "${video.title}"
- Bài hát đang được react: "${video.targetTrackTitle}" của ${video.targetArtistName} (Thể loại: ${video.genre})
- Điểm streamer chấm: ${video.scoreOutOf10}/10 · Câu quote streamer: "${video.streamerQuote}"
- Bình luận THẬT mà nghệ sĩ ${stageName} (${mc.handle}) vừa để lại dưới video reaction này: "${mcCommentText}"

YÊU CẦU:
1. Viết phản hồi ("streamerReply") của chính chủ kênh ${video.channelName} đúng cá tính streamer/creator (${video.creatorStyle}), bám sát nội dung bình luận thật "${mcCommentText}" và bài hát "${video.targetTrackTitle}". Nếu bình luận của ${stageName} ngắn/đùa/troll (như "zzz", "haha"), streamer phản ứng hài hước/bất ngờ tự nhiên theo đúng câu đó, KHÔNG máy móc rập khuôn.
2. Viết thêm 2 phản hồi ("viewerReplies") từ khán giả xem kênh reaction chứng kiến ${stageName} vào bình luận.

TRẢ VỀ DUY NHẤT JSON:
{
  "streamerHearted": true,
  "streamerReply": {
    "text": "Lời trả lời tự nhiên, đúng chất streamer của ${video.channelName}"
  },
  "viewerReplies": [
    {
      "authorName": "Tên khán giả",
      "authorHandle": "@handle",
      "tone": "fan|stan|netizen|critic",
      "text": "Phản ứng tự nhiên dưới bình luận của ${stageName}"
    }
  ]
}`;

  const res = await callShowbizPhoneAiWithMainFallback(state, prompt, {
    maxTokens: 2600,
    temperature: 0.9,
    logPrefix: '[Reaction-ReplyAI]',
  });

  if (!res.ok || !res.parsedJson || typeof res.parsedJson !== 'object') {
    return { ok: false, replies: [], errorMessage: res.errorMessage };
  }

  const data = res.parsedJson as Record<string, unknown>;
  const replies: ShowbizMusicCommentReply[] = [];
  let artistHeartedBy: string | undefined;

  if (data.streamerReply && typeof data.streamerReply === 'object') {
    const text = typeof (data.streamerReply as Record<string, unknown>).text === 'string'
      ? String((data.streamerReply as Record<string, unknown>).text).trim().slice(0, 340)
      : '';
    if (text) {
      if (data.streamerHearted !== false) {
        artistHeartedBy = video.channelName;
      }
      replies.push({
        id: `yt_rx_ai_owner_${now}_${Math.random().toString(36).slice(2, 6)}`,
        authorName: video.channelName,
        authorHandle: video.channelHandle,
        tone: 'npc',
        badgeLabel: 'Chủ kênh Reaction',
        text,
        likes: 220 + (now % 540),
        verified: true,
        isArtistOwner: true,
        createdAt: now + 400,
        storyTimeLabel: clockLabel,
      });
    }
  }

  const rawViewers = Array.isArray(data.viewerReplies) ? data.viewerReplies : [];
  rawViewers.slice(0, 2).forEach((item, idx) => {
    if (!item || typeof item !== 'object') return;
    const o = item as Record<string, unknown>;
    const text = typeof o.text === 'string' ? o.text.trim().slice(0, 280) : '';
    if (!text) return;
    const name = typeof o.authorName === 'string' && o.authorName.trim() ? o.authorName.trim().slice(0, 48) : `Subscriber ${idx + 1}`;
    replies.push({
      id: `yt_rx_ai_vr_${now}_${idx}_${Math.random().toString(36).slice(2, 5)}`,
      authorName: name,
      authorHandle: sanitizeHandle(o.authorHandle, name),
      tone: sanitizeFanTone(o.tone),
      text,
      likes: 15 + ((now + idx * 67) % 160),
      createdAt: now + 900 + idx * 350,
      storyTimeLabel: clockLabel,
    });
  });

  return {
    ok: replies.length > 0,
    ...(artistHeartedBy ? { artistHeartedBy } : {}),
    replies,
  };
}

export async function generateReactionCommentsWithAi(
  state: ArkState,
  phone: ShowbizPhoneState,
  video: ShowbizYoutubeReactionVideo,
): Promise<{
  ok: boolean;
  comments: ShowbizMusicComment[];
  mcOwnerReply?: {
    targetCommentId: string;
    artistHeartedBy?: string;
    replies: ShowbizMusicCommentReply[];
  };
  errorMessage?: string;
}> {
  const stageName = getCleanMcStageName(state);
  const clockLabel = getStoryClockStamp(state.memory?.storyClock).dateLabel;
  const now = Date.now();
  const context = buildCompactStoryAndArtistContext(state, phone, video.channelName);
  const existingLines = (video.comments || [])
    .slice(0, 8)
    .map((c) => `- ${c.authorName || 'Viewer'}: "${String(c.text || '').slice(0, 80)}"`)
    .join('\n');
  const mcNeedingReply = (video.comments || []).find(
    (c) => c.isMc && !(c.replies || []).some((r) => r.isArtistOwner),
  );

  const prompt = `${context}

VIDEO YOUTUBE REACTION CẦN LÀM MỚI BÌNH LUẬN:
- Kênh Streamer: ${video.channelName} (${video.channelHandle}) · Style: ${video.creatorStyle}
- Tiêu đề: "${video.title}"
- React bài: "${video.targetTrackTitle}" — ${video.targetArtistName} (${video.genre}) · Điểm: ${video.scoreOutOf10}/10
- Quote streamer: "${video.streamerQuote}"
${existingLines ? `- Bình luận đã có (KHÔNG LẶP LẠI):\n${existingLines}` : ''}
${
  mcNeedingReply
    ? `\nĐẶC BIỆT: ${stageName} đã bình luận câu "${mcNeedingReply.text}" và streamer ${video.channelName} chưa trả lời. Sinh thêm phản hồi tự nhiên của ${video.channelName} trong "mcStreamerReply".`
    : ''
}

YÊU CẦU:
- Sinh 5-6 bình luận khán giả mới tự nhiên dưới video reaction này (nói về phản ứng của streamer ${video.channelName}, beat/flow/vocal của "${video.targetTrackTitle}", điểm ${video.scoreOutOf10}/10, đề xuất react tiếp...).
- KHÔNG lặp lại câu mẫu cũ, KHÔNG bịa số liệu BXH vô căn cứ.

TRẢ VỀ DUY NHẤT JSON:
{
  "comments": [
    {
      "authorName": "Tên người xem",
      "authorHandle": "@handle",
      "tone": "fan|stan|netizen|critic|hater",
      "badgeLabel": "tùy chọn hoặc rỗng",
      "text": "Bình luận tự nhiên bám sát video reaction"
    }
  ]${
    mcNeedingReply
      ? `,
  "mcStreamerReply": {
    "text": "Phản hồi đúng chất của streamer ${video.channelName} trả lời bình luận '${mcNeedingReply.text}' của ${stageName}"
  }`
      : ''
  }
}`;

  const res = await callShowbizPhoneAiWithMainFallback(state, prompt, {
    maxTokens: 2800,
    temperature: 0.92,
    logPrefix: '[Reaction-ReloadAI]',
  });

  if (!res.ok || !res.parsedJson || typeof res.parsedJson !== 'object') {
    return { ok: false, comments: [], errorMessage: res.errorMessage };
  }

  const data = res.parsedJson as Record<string, unknown>;
  const rawComments = Array.isArray(data.comments) ? data.comments : [];
  const comments: ShowbizMusicComment[] = rawComments
    .slice(0, 7)
    .map((item, idx): ShowbizMusicComment | null => {
      if (!item || typeof item !== 'object') return null;
      const o = item as Record<string, unknown>;
      const text = typeof o.text === 'string' ? o.text.trim().slice(0, 380) : '';
      if (!text) return null;
      const authorName =
        typeof o.authorName === 'string' && o.authorName.trim()
          ? o.authorName.trim().slice(0, 48)
          : `Viewer ${idx + 1}`;
      return {
        id: `yt_rx_ai_cm_${video.id}_${now}_${idx}_${Math.random().toString(36).slice(2, 5)}`,
        authorName,
        authorHandle: sanitizeHandle(o.authorHandle, authorName),
        tone: sanitizeFanTone(o.tone),
        ...(typeof o.badgeLabel === 'string' && o.badgeLabel.trim()
          ? { badgeLabel: o.badgeLabel.trim().slice(0, 28) }
          : {}),
        text,
        likes: 20 + ((now + idx * 89) % 420),
        createdAt: now - (7 - idx) * 40_000,
        storyTimeLabel: clockLabel,
      };
    })
    .filter((x): x is ShowbizMusicComment => Boolean(x));

  let mcOwnerReply:
    | { targetCommentId: string; artistHeartedBy?: string; replies: ShowbizMusicCommentReply[] }
    | undefined;

  if (mcNeedingReply && data.mcStreamerReply && typeof data.mcStreamerReply === 'object') {
    const text = typeof (data.mcStreamerReply as Record<string, unknown>).text === 'string'
      ? String((data.mcStreamerReply as Record<string, unknown>).text).trim().slice(0, 340)
      : '';
    if (text) {
      mcOwnerReply = {
        targetCommentId: mcNeedingReply.id,
        artistHeartedBy: video.channelName,
        replies: [
          {
            id: `yt_rx_ai_sr_${now}_${Math.random().toString(36).slice(2, 6)}`,
            authorName: video.channelName,
            authorHandle: video.channelHandle,
            tone: 'npc',
            badgeLabel: 'Chủ kênh Reaction',
            text,
            likes: 180 + (now % 380),
            verified: true,
            isArtistOwner: true,
            createdAt: now + 300,
            storyTimeLabel: clockLabel,
          },
        ],
      };
    }
  }

  return {
    ok: comments.length > 0 || Boolean(mcOwnerReply),
    comments,
    ...(mcOwnerReply ? { mcOwnerReply } : {}),
  };
}

/* =========================================================================
 * CANONICAL ID MATCHING HELPERS (UNIFIED KEYS ACROSS SAVE / SUBMIT / RELOAD)
 * ========================================================================= */

export function matchesXPost(a: ShowbizXPost, b: ShowbizXPost): boolean {
  if (a.id && b.id && a.id === b.id) return true;
  const sigA = `${normalizeKey(a.authorHandle)}::${normalizeKey(String(a.content || '').slice(0, 48))}`;
  const sigB = `${normalizeKey(b.authorHandle)}::${normalizeKey(String(b.content || '').slice(0, 48))}`;
  return Boolean(sigA && sigA === sigB);
}

export function matchesRedditPost(a: ShowbizRedditPost, b: ShowbizRedditPost): boolean {
  if (a.id && b.id && a.id === b.id) return true;
  const sigA = `${normalizeKey(a.subreddit)}::${normalizeKey(String(a.title || '').slice(0, 48))}`;
  const sigB = `${normalizeKey(b.subreddit)}::${normalizeKey(String(b.title || '').slice(0, 48))}`;
  return Boolean(sigA && sigA === sigB);
}

export function matchesReactionVideo(
  a: ShowbizYoutubeReactionVideo,
  b: ShowbizYoutubeReactionVideo,
): boolean {
  if (a.id && b.id && a.id === b.id) return true;
  const sigA = `${normalizeKey(a.channelHandle)}::${normalizeKey(a.targetTrackTitle)}::${normalizeKey(String(a.title || '').slice(0, 40))}`;
  const sigB = `${normalizeKey(b.channelHandle)}::${normalizeKey(b.targetTrackTitle)}::${normalizeKey(String(b.title || '').slice(0, 40))}`;
  return Boolean(sigA && sigA === sigB);
}

/* =========================================================================
 * 3. X (TWITTER) — REPLIES + POST SCAN (STRICT GROUNDING + NO UNPROMPTED WAVY)
 * ========================================================================= */

export async function generateXRepliesWithAi(
  state: ArkState,
  phone: ShowbizPhoneState,
  post: ShowbizXPost,
  options: {
    mode: 'new_post' | 'mc_reply' | 'reload';
    latestMcText?: string;
  },
): Promise<{
  ok: boolean;
  replies: ShowbizXReply[];
  errorMessage?: string;
}> {
  const stageName = getCleanMcStageName(state);
  const stamp = getStoryClockStamp(state.memory?.storyClock);
  const now = Date.now();
  const context = buildCompactStoryAndArtistContext(state, phone, post.isMc ? undefined : post.authorName);
  const existingLines = (post.replies || [])
    .slice(0, 8)
    .map((r) => `- ${r.authorName || 'User'} (${r.authorHandle || '@user'}): "${String(r.text || '').slice(0, 80)}"`)
    .join('\n');

  const existingMcReplies = (post.replies || []).filter(
    (r) => r.isMc && Boolean(r.text?.trim()),
  );
  const effectiveMcText =
    options.latestMcText?.trim() || existingMcReplies[0]?.text?.trim() || '';
  const hasMcReplyOnPost = Boolean(effectiveMcText);

  const countWanted = options.mode === 'mc_reply' ? '2-3' : '4-5';
  const postAuthorDesc = post.isMc
    ? `${stageName} (${post.authorHandle}) — chính chủ`
    : `${post.authorName} (${post.authorHandle})`;

  const prompt = `${context}

BÀI ĐĂNG TRÊN MẠNG XÃ HỘI X:
- Người đăng: ${postAuthorDesc}
- Nội dung bài đăng THẬT: "${post.content}"
${post.hashtags?.length ? `- Hashtags: ${post.hashtags.join(' ')}` : ''}
${existingLines ? `- Bình luận đã có (KHÔNG ĐƯỢC LẶP LẠI):\n${existingLines}` : ''}
${
  options.mode === 'mc_reply' && effectiveMcText
    ? `\nSỰ KIỆN VỪA XẢY RA: ${stageName} vừa reply dưới bài đăng này với nội dung THẬT: "${effectiveMcText}". Hãy sinh ${countWanted} reply mới từ cộng đồng mạng X (hoặc chủ bài đăng nếu hợp lý) phản ứng TRỰC TIẾP với câu "${effectiveMcText}" này!`
    : hasMcReplyOnPost
      ? `\nNGƯỜI CHƠI ${stageName} ĐÃ BÌNH LUẬN DƯỚI BÀI X NÀY: "${effectiveMcText}".\nHÃY SINH ${countWanted} REPLY MỚI, TRONG ĐÓ BẮT BUỘC CÓ ÍT NHẤT 2–3 REPLY TRẢ LỜI TRỰC TIẾP NỘI DUNG "${effectiveMcText}" CỦA ${stageName} (KHÔNG chỉ viết comment chung chung vào bài) + 1–2 reply mới khác về bài đăng.`
      : `\nHÃY SINH ${countWanted} BÌNH LUẬN (REPLY) MỚI TỰ NHIÊN TỪ CỘNG ĐỒNG X DƯỚI BÀI ĐĂNG TRÊN.`
}

QUY TẮC BẮT BUỘC:
1. BÁM SÁT 100% NỘI DUNG THẬT CỦA BÀI ĐĂNG ("${post.content}")${effectiveMcText ? ` VÀ REPLY CỦA ${stageName} ("${effectiveMcText}")` : ''}.
2. NẾU bài đăng ngắn gọn, đùa cợt, buồn ngủ hoặc bâng quơ (ví dụ "zzz", "zz", "alo", "đói quá", "haha"), người dùng X PHẢI phản ứng đúng kiểu thắc mắc, trêu đùa, hỏi thăm hoặc meme theo đúng câu đó! TUYỆT ĐỐI CẤM tự suy diễn ra số liệu Billboard, Spotify, album comeback hay drama không hề có trong bài!
3. ${hasMcReplyOnPost ? `Vì ${stageName} đã trực tiếp bình luận trên bài này, hãy phản hồi tự nhiên câu bình luận của ${stageName}.` : `KHÔNG tự nhắc tên "${stageName}" nếu bài đăng này KHÔNG liên quan đến ${stageName} và ${stageName} không bình luận trong bài.`}
4. MỖI tài khoản chỉ xuất hiện TỐI ĐA 1 lần; KHÔNG lặp lại nội dung giống nhau hoặc đã có.
5. Ngôn ngữ tự nhiên kiểu người dùng X (ngắn gọn, sắc sảo, hài hước, đa chiều, không văn mẫu).

TRẢ VỀ DUY NHẤT JSON:
{
  "replies": [
    {
      "authorName": "Tên tài khoản X",
      "authorHandle": "@handle",
      "badge": "tùy chọn hoặc rỗng",
      "text": "Nội dung reply tự nhiên, ngắn gọn"
    }
  ]
}`;

  const res = await callShowbizPhoneAiWithMainFallback(state, prompt, {
    maxTokens: 2600,
    temperature: 0.92,
    logPrefix: '[X-ReplyAI]',
  });

  if (!res.ok || !res.parsedJson || typeof res.parsedJson !== 'object') {
    return { ok: false, replies: [], errorMessage: res.errorMessage };
  }

  const data = res.parsedJson as Record<string, unknown>;
  const rawList = Array.isArray(data.replies) ? data.replies : [];
  const seenAuthors = new Set<string>();
  const seenTexts = new Set<string>(
    (post.replies || []).map((r) => String(r.text || '').trim().toLowerCase().replace(/\s+/g, ' ')),
  );
  const replies: ShowbizXReply[] = rawList
    .slice(0, 6)
    .map((item, idx): ShowbizXReply | null => {
      if (!item || typeof item !== 'object') return null;
      const o = item as Record<string, unknown>;
      const text = typeof o.text === 'string' ? o.text.trim().slice(0, 280) : '';
      const normText = text.toLowerCase().replace(/\s+/g, ' ');
      if (!text || seenTexts.has(normText)) return null;
      const authorName =
        typeof o.authorName === 'string' && o.authorName.trim()
          ? o.authorName.trim().slice(0, 48)
          : `X User ${idx + 1}`;
      const authorHandle = sanitizeHandle(o.authorHandle, authorName);
      const authorKey = authorHandle.toLowerCase();
      if (seenAuthors.has(authorKey)) return null;
      seenAuthors.add(authorKey);
      seenTexts.add(normText);
      return {
        id: `x_ai_rp_${post.id}_${now}_${idx}_${Math.random().toString(36).slice(2, 5)}`,
        authorName,
        authorHandle,
        ...(typeof o.badge === 'string' && o.badge.trim()
          ? { badge: o.badge.trim().slice(0, 28) }
          : {}),
        text,
        likes: 12 + ((now + idx * 59) % 340),
        createdAt: now - (6 - idx) * 25_000,
        storyDateLabel: stamp.dateLabel,
      };
    })
    .filter((x): x is ShowbizXReply => Boolean(x));

  return { ok: replies.length > 0, replies };
}

export async function generateXScanPostsWithAi(
  state: ArkState,
  phone: ShowbizPhoneState,
): Promise<{
  ok: boolean;
  posts: ShowbizXPost[];
  errorMessage?: string;
}> {
  const stageName = getCleanMcStageName(state);
  const stamp = getStoryClockStamp(state.memory?.storyClock);
  const now = Date.now();
  const wavyActivity = hasActiveWavyActivityForX(state, phone);

  const existingHeadlines = (phone.xPosts || [])
    .slice(0, 8)
    .map((p) => `- ${p.authorHandle || '@user'}: "${String(p.content || '').slice(0, 70)}"`)
    .join('\n');

  const prompt = `Ngày hiện tại trong truyện: ${stamp.dateLabel}
${wavyActivity.active ? `Hoạt động thật của ${stageName}: ${wavyActivity.summary}` : `LƯU Ý QUAN TRỌNG: Hiện tại KHÔNG CÓ sự kiện hay hoạt động nào liên quan đến ${stageName}. TUYỆT ĐỐI KHÔNG nhắc tên ${stageName} hay "${getShowbizMcProfile(state).name}" trong bất kỳ bài đăng hay reply nào!`}
${existingHeadlines ? `Các bài X đã có (KHÔNG LẶP LẠI):\n${existingHeadlines}` : ''}

YÊU CẦU:
- Sinh 3 bài đăng X mới nhất từ các tài khoản tin tức âm nhạc/showbiz quốc tế (US-UK, K-Pop, J-Pop, C-Pop, Âu-Mỹ như @PopBase, @chartdata, @PopCrave, @KpopCharts, @RollingStone, @Billboard, @ComplexMusic...) với nội dung sống động, tự nhiên.
- Mỗi bài kèm 2-3 reply chân thực từ cộng đồng X bám đúng nội dung bài đó.
- ${wavyActivity.active ? `Có thể có tối đa 1 bài nhắc tới ${stageName} (chỉ dùng nghệ danh "${stageName}", không ghi tên thật trong ngoặc đơn) nếu thực sự liên quan hoạt động trên; 2 bài còn lại nói về các ngôi sao quốc tế khác.` : `Cả 3 bài PHẢI nói về các ngôi sao/BXH/thời trang/âm nhạc quốc tế khác, KHÔNG ĐƯỢC NHẮC TỚI ${stageName}!`}

TRẢ VỀ DUY NHẤT JSON:
{
  "posts": [
    {
      "authorName": "Tên tài khoản",
      "authorHandle": "@handle",
      "authorRole": "Thống kê BXH|Tin Giải trí|Báo K-Pop|US-UK|J-Pop|Hollywood",
      "verified": true,
      "category": "trending|music|rumor|fanwar|media",
      "content": "Nội dung bài đăng X (1-3 câu hấp dẫn)",
      "hashtags": ["#Tag1", "#Tag2"],
      "replies": [
        { "authorName": "Tên user", "authorHandle": "@user", "text": "Reply tự nhiên" }
      ]
    }
  ]
}`;

  const res = await callShowbizPhoneAiWithMainFallback(state, prompt, {
    maxTokens: 3200,
    temperature: 0.9,
    logPrefix: '[X-ScanAI]',
  });

  if (!res.ok || !res.parsedJson || typeof res.parsedJson !== 'object') {
    return { ok: false, posts: [], errorMessage: res.errorMessage };
  }

  const data = res.parsedJson as Record<string, unknown>;
  const rawPosts = Array.isArray(data.posts) ? data.posts : [];
  const validCats = new Set(['trending', 'music', 'rumor', 'fanwar', 'media', 'mc', 'story_sync']);
  const mcBlockTokens = !wavyActivity.active
    ? [normalizeKey(stageName), normalizeKey(getShowbizMcProfile(state).realName)].filter((x) => x.length >= 3)
    : [];

  const posts: ShowbizXPost[] = rawPosts
    .slice(0, 3)
    .map((item, idx): ShowbizXPost | null => {
      if (!item || typeof item !== 'object') return null;
      const o = item as Record<string, unknown>;
      const content = typeof o.content === 'string' ? o.content.trim().slice(0, 420) : '';
      if (!content) return null;
      // Double safety guard for Requirement #3: strip any accidental Wavy post when inactive
      if (
        mcBlockTokens.length > 0 &&
        mcBlockTokens.some((tk) => normalizeKey(content).includes(tk))
      ) {
        return null;
      }
      const authorName =
        typeof o.authorName === 'string' && o.authorName.trim()
          ? o.authorName.trim().slice(0, 56)
          : 'Pop Crave';
      const rawReplies = Array.isArray(o.replies) ? o.replies : [];
      const replies: ShowbizXReply[] = rawReplies
        .slice(0, 4)
        .map((r, rIdx): ShowbizXReply | null => {
          if (!r || typeof r !== 'object') return null;
          const ro = r as Record<string, unknown>;
          const rText = typeof ro.text === 'string' ? ro.text.trim().slice(0, 260) : '';
          if (!rText) return null;
          if (
            mcBlockTokens.length > 0 &&
            mcBlockTokens.some((tk) => normalizeKey(rText).includes(tk))
          ) {
            return null;
          }
          const rName = typeof ro.authorName === 'string' && ro.authorName.trim() ? ro.authorName.trim().slice(0, 48) : `User ${rIdx + 1}`;
          return {
            id: `x_ai_scan_rp_${now}_${idx}_${rIdx}`,
            authorName: rName,
            authorHandle: sanitizeHandle(ro.authorHandle, rName),
            text: rText,
            likes: 25 + ((now + idx * 43 + rIdx * 31) % 320),
            createdAt: now - (idx + 1) * 60_000 + rIdx * 10_000,
            storyDateLabel: stamp.dateLabel,
          };
        })
        .filter((x): x is ShowbizXReply => Boolean(x));

      const hashtags = Array.isArray(o.hashtags)
        ? o.hashtags
            .filter((h): h is string => typeof h === 'string' && h.trim().length > 1)
            .map((h) => (h.trim().startsWith('#') ? h.trim().slice(0, 32) : `#${h.trim().slice(0, 31)}`))
            .slice(0, 5)
        : [];

      const category =
        typeof o.category === 'string' && validCats.has(o.category)
          ? (o.category as ShowbizXPost['category'])
          : 'trending';

      return {
        id: `x_ai_scan_${stamp.dayKey}_${now}_${idx}_${Math.random().toString(36).slice(2, 5)}`,
        authorName,
        authorHandle: sanitizeHandle(o.authorHandle, authorName),
        authorRole:
          typeof o.authorRole === 'string' && o.authorRole.trim()
            ? o.authorRole.trim().slice(0, 48)
            : 'Tin tức Giải trí Toàn cầu',
        verified: o.verified !== false,
        category,
        content,
        hashtags,
        likes: 2_400 + ((now + idx * 913) % 24_000),
        retweets: 420 + ((now + idx * 317) % 4_800),
        quotes: 110 + ((now + idx * 97) % 1_200),
        views: 95_000 + ((now + idx * 7_113) % 850_000),
        likedByMc: false,
        retweetedByMc: false,
        replies,
        storyDateLabel: stamp.dateLabel,
        storyDayKey: stamp.dayKey,
        createdAt: now - idx * 45_000,
      };
    })
    .filter((x): x is ShowbizXPost => Boolean(x));

  return { ok: posts.length > 0, posts };
}

/* =========================================================================
 * 4. REDDIT — COMMENTS + THREAD SCAN (STRICT GROUNDING, ZERO BOILERPLATE)
 * ========================================================================= */

export async function generateRedditCommentsWithAi(
  state: ArkState,
  phone: ShowbizPhoneState,
  post: ShowbizRedditPost,
  options: {
    mode: 'new_post' | 'mc_comment' | 'reload';
    latestMcText?: string;
  },
): Promise<{
  ok: boolean;
  comments: ShowbizRedditComment[];
  errorMessage?: string;
}> {
  const stageName = getCleanMcStageName(state);
  const stamp = getStoryClockStamp(state.memory?.storyClock);
  const now = Date.now();
  const context = buildCompactStoryAndArtistContext(state, phone);
  const existingLines = (post.comments || [])
    .slice(0, 8)
    .map((c) => `- ${c.authorHandle || 'u/user'}: "${String(c.text || '').slice(0, 80)}"`)
    .join('\n');
  const existingMcComments = (post.comments || []).filter(
    (c) => c.isMc && Boolean(c.text?.trim()),
  );
  const effectiveMcText =
    options.latestMcText?.trim() || existingMcComments[0]?.text?.trim() || '';
  const hasMcCommentOnPost = Boolean(effectiveMcText);
  const countWanted = options.mode === 'mc_comment' ? '2-3' : '4-5';

  const prompt = `${context}

THREAD TRÊN REDDIT (${post.subreddit}):
- Người đăng: ${post.authorHandle} ${post.isMc ? `(tài khoản của ${stageName})` : ''}
- Flair: ${post.flair || '[DISCUSSION]'}
- Tiêu đề THẬT: "${post.title}"
- Nội dung bài viết THẬT: "${post.body}"
${existingLines ? `- Bình luận đã có (KHÔNG LẶP LẠI):\n${existingLines}` : ''}
${
  options.mode === 'mc_comment' && effectiveMcText
    ? `\nSỰ KIỆN VỪA XẢY RA: ${stageName} vừa bình luận trong thread câu THẬT: "${effectiveMcText}". Hãy sinh ${countWanted} bình luận mới từ các Redditor phản hồi TRỰC TIẾP đúng nội dung câu "${effectiveMcText}"!`
    : hasMcCommentOnPost
      ? `\nNGƯỜI CHƠI ${stageName} ĐÃ BÌNH LUẬN TRONG THREAD NÀY: "${effectiveMcText}".\nHÃY SINH ${countWanted} BÌNH LUẬN REDDIT MỚI, TRONG ĐÓ BẮT BUỘC CÓ ÍT NHẤT 2–3 BÌNH LUẬN PHẢN HỒI TRỰC TIẾP ĐÚNG NỘI DUNG "${effectiveMcText}" CỦA ${stageName} (KHÔNG chỉ bình luận chung chung về thread) + 1–2 bình luận mới khác.`
      : `\nHÃY SINH ${countWanted} BÌNH LUẬN REDDIT MỚI TỰ NHIÊN TRONG ${post.subreddit} DƯỚI THREAD NÀY.`
}

QUY TẮC BẮT BUỘC:
1. BÁM SÁT 100% TIÊU ĐỀ ("${post.title}") VÀ NỘI DUNG THẬT ("${post.body}")${effectiveMcText ? ` VÀ BÌNH LUẬN CỦA ${stageName} ("${effectiveMcText}")` : ''}.
2. NẾU tiêu đề/nội dung ngắn gọn, đùa cợt, shitpost hoặc bâng quơ (ví dụ "zzz", "zz", "test", "buồn ngủ"), Redditor PHẢI phản ứng đúng kiểu Reddit (hỏi "OP ngủ gật trên bàn phím à?", trêu đùa hài hước, hỏi mod có xóa bài không...) — TUYỆT ĐỐI CẤM bịa chuyện số liệu Spotify/Billboard hay "phân tích vụ này"!
3. MỖI tài khoản u/username chỉ xuất hiện TỐI ĐA 1 lần; KHÔNG lặp lại nội dung đã có.
4. Đúng văn phong Reddit (${post.subreddit}): có phân tích, hài hước, phản biện nhẹ, đặt tên tài khoản dạng u/username tự nhiên.

TRẢ VỀ DUY NHẤT JSON:
{
  "comments": [
    {
      "authorHandle": "u/ten_redditor",
      "flair": "flair ngắn tùy chọn",
      "text": "Nội dung bình luận tự nhiên bám sát bài viết"
    }
  ]
}`;

  const res = await callShowbizPhoneAiWithMainFallback(state, prompt, {
    maxTokens: 2600,
    temperature: 0.92,
    logPrefix: '[Reddit-CommentAI]',
  });

  if (!res.ok || !res.parsedJson || typeof res.parsedJson !== 'object') {
    return { ok: false, comments: [], errorMessage: res.errorMessage };
  }

  const data = res.parsedJson as Record<string, unknown>;
  const rawList = Array.isArray(data.comments) ? data.comments : [];
  const seenAuthors = new Set<string>();
  const seenTexts = new Set<string>(
    (post.comments || []).map((c) => String(c.text || '').trim().toLowerCase().replace(/\s+/g, ' ')),
  );
  const comments: ShowbizRedditComment[] = rawList
    .slice(0, 6)
    .map((item, idx): ShowbizRedditComment | null => {
      if (!item || typeof item !== 'object') return null;
      const o = item as Record<string, unknown>;
      const text = typeof o.text === 'string' ? o.text.trim().slice(0, 480) : '';
      const normText = text.toLowerCase().replace(/\s+/g, ' ');
      if (!text || seenTexts.has(normText)) return null;
      const rawAuthor =
        typeof o.authorHandle === 'string' && o.authorHandle.trim()
          ? o.authorHandle.trim()
          : typeof o.author === 'string' && o.author.trim()
            ? o.author.trim()
            : `redditor_${idx + 1}`;
      const authorHandle = rawAuthor.startsWith('u/')
        ? rawAuthor.slice(0, 40)
        : `u/${rawAuthor.replace(/^[@u\/]+/, '').replace(/\s+/g, '_').slice(0, 36)}`;
      const authorKey = authorHandle.toLowerCase();
      if (seenAuthors.has(authorKey)) return null;
      seenAuthors.add(authorKey);
      seenTexts.add(normText);
      return {
        id: `rd_ai_cm_${post.id}_${now}_${idx}_${Math.random().toString(36).slice(2, 5)}`,
        authorHandle,
        ...(typeof o.flair === 'string' && o.flair.trim()
          ? { flair: o.flair.trim().slice(0, 28) }
          : {}),
        text,
        upvotes: 14 + ((now + idx * 61) % 380),
        createdAt: now - (6 - idx) * 30_000,
        storyDateLabel: stamp.dateLabel,
      };
    })
    .filter((x): x is ShowbizRedditComment => Boolean(x));

  return { ok: comments.length > 0, comments };
}

export async function generateRedditScanPostsWithAi(
  state: ArkState,
  phone: ShowbizPhoneState,
): Promise<{
  ok: boolean;
  posts: ShowbizRedditPost[];
  errorMessage?: string;
}> {
  const stamp = getStoryClockStamp(state.memory?.storyClock);
  const now = Date.now();
  const wavyActivity = hasActiveWavyActivityForX(state, phone);
  const stageName = getCleanMcStageName(state);
  const existingTitles = (phone.redditPosts || [])
    .slice(0, 8)
    .map((p) => `- ${p.subreddit || 'r/popheads'}: "${String(p.title || '').slice(0, 70)}"`)
    .join('\n');

  const prompt = `Ngày hiện tại: ${stamp.dateLabel}
${wavyActivity.active ? `Hoạt động thật gần đây của ${stageName}: ${wavyActivity.summary}` : `Không có hoạt động đặc biệt của ${stageName}, hãy tập trung hoàn toàn vào các chủ đề âm nhạc/showbiz quốc tế đa dạng (US-UK, K-Pop, J-Pop, Hip-Hop, C-Pop, Hollywood).`}
${existingTitles ? `Các thread đã có (KHÔNG LẶP LẠI):\n${existingTitles}` : ''}

YÊU CẦU:
- Sinh 3 thread Reddit mới thuộc các subreddit âm nhạc/giải trí (r/popheads, r/hiphopheads, r/kpop, r/Music, r/Fauxmoi, r/jpop) với tiêu đề, nội dung phân tích/thảo luận sắc nét và 2-3 bình luận Redditor bám sát nội dung từng thread.

TRẢ VỀ DUY NHẤT JSON:
{
  "posts": [
    {
      "subreddit": "r/popheads",
      "authorHandle": "u/username",
      "flair": "[DISCUSSION]|[FRESH]|[CHART]|[TEA]",
      "title": "Tiêu đề thread hấp dẫn",
      "body": "Nội dung thảo luận 2-3 câu",
      "comments": [
        { "authorHandle": "u/redditor", "flair": "tùy chọn", "text": "Bình luận tự nhiên" }
      ]
    }
  ]
}`;

  const res = await callShowbizPhoneAiWithMainFallback(state, prompt, {
    maxTokens: 3200,
    temperature: 0.9,
    logPrefix: '[Reddit-ScanAI]',
  });

  if (!res.ok || !res.parsedJson || typeof res.parsedJson !== 'object') {
    return { ok: false, posts: [], errorMessage: res.errorMessage };
  }

  const data = res.parsedJson as Record<string, unknown>;
  const rawPosts = Array.isArray(data.posts) ? data.posts : [];

  const posts: ShowbizRedditPost[] = rawPosts
    .slice(0, 3)
    .map((item, idx): ShowbizRedditPost | null => {
      if (!item || typeof item !== 'object') return null;
      const o = item as Record<string, unknown>;
      const title = typeof o.title === 'string' ? o.title.trim().slice(0, 220) : '';
      const body = typeof o.body === 'string' ? o.body.trim().slice(0, 800) : '';
      if (!title) return null;
      const rawSub = typeof o.subreddit === 'string' && o.subreddit.trim() ? o.subreddit.trim() : 'r/popheads';
      const subreddit = rawSub.startsWith('r/') ? rawSub.slice(0, 36) : `r/${rawSub.slice(0, 34)}`;
      const rawAuthor =
        typeof o.authorHandle === 'string' && o.authorHandle.trim()
          ? o.authorHandle.trim()
          : typeof o.author === 'string' && o.author.trim()
            ? o.author.trim()
            : `music_fan_${idx + 1}`;
      const authorHandle = rawAuthor.startsWith('u/')
        ? rawAuthor.slice(0, 40)
        : `u/${rawAuthor.replace(/^[@u\/]+/, '').replace(/\s+/g, '_').slice(0, 36)}`;

      const rawC = Array.isArray(o.comments) ? o.comments : [];
      const comments: ShowbizRedditComment[] = rawC
        .slice(0, 4)
        .map((c, cIdx): ShowbizRedditComment | null => {
          if (!c || typeof c !== 'object') return null;
          const co = c as Record<string, unknown>;
          const cText = typeof co.text === 'string' ? co.text.trim().slice(0, 420) : '';
          if (!cText) return null;
          const cAuthRaw =
            typeof co.authorHandle === 'string' && co.authorHandle.trim()
              ? co.authorHandle.trim()
              : typeof co.author === 'string' && co.author.trim()
                ? co.author.trim()
                : `commenter_${cIdx + 1}`;
          const cAuth = cAuthRaw.startsWith('u/')
            ? cAuthRaw.slice(0, 40)
            : `u/${cAuthRaw.replace(/^[@u\/]+/, '').replace(/\s+/g, '_').slice(0, 36)}`;
          return {
            id: `rd_ai_sc_cm_${now}_${idx}_${cIdx}`,
            authorHandle: cAuth,
            ...(typeof co.flair === 'string' && co.flair.trim() ? { flair: co.flair.trim().slice(0, 28) } : {}),
            text: cText,
            upvotes: 24 + ((now + idx * 47 + cIdx * 33) % 310),
            createdAt: now - (idx + 1) * 60_000 + cIdx * 12_000,
            storyDateLabel: stamp.dateLabel,
          };
        })
        .filter((x): x is ShowbizRedditComment => Boolean(x));

      const flair =
        typeof o.flair === 'string' && o.flair.trim()
          ? o.flair.trim().slice(0, 32)
          : '[DISCUSSION]';

      return {
        id: `rd_ai_scan_${stamp.dayKey}_${now}_${idx}_${Math.random().toString(36).slice(2, 5)}`,
        subreddit,
        flair,
        title,
        authorHandle,
        body: body || title,
        upvotes: 280 + ((now + idx * 311) % 3_200),
        upvoteRatio: 86 + ((now + idx * 7) % 13),
        comments,
        storyDateLabel: stamp.dateLabel,
        storyDayKey: stamp.dayKey,
        createdAt: now - idx * 50_000,
      };
    })
    .filter((x): x is ShowbizRedditPost => Boolean(x));

  return { ok: posts.length > 0, posts };
}

/* =========================================================================
 * 5. THREADS — REPLIES FOR NEW POSTS, MC REPLIES & RELOAD BL
 * ========================================================================= */

export async function generateThreadsRepliesWithAi(
  state: ArkState,
  phone: ShowbizPhoneState,
  post: ShowbizThreadsPost,
  options: {
    mode: 'new_post' | 'mc_reply' | 'reload';
    latestMcText?: string;
  },
): Promise<{
  ok: boolean;
  replies: ShowbizThreadsReply[];
  errorMessage?: string;
}> {
  const stageName = getCleanMcStageName(state);
  const stamp = getStoryClockStamp(state.memory?.storyClock);
  const now = Date.now();
  const context = buildCompactStoryAndArtistContext(state, phone, post.targetName);
  const existingLines = (post.replies || [])
    .slice(0, 8)
    .map((r) => `- ${r.authorTag || '@user'}: "${String(r.text || '').slice(0, 80)}"`)
    .join('\n');
  const existingMcReplies = (post.replies || []).filter(
    (r) => r.tone === 'mc' && Boolean(r.text?.trim()),
  );
  const effectiveMcText =
    options.latestMcText?.trim() || existingMcReplies[0]?.text?.trim() || '';
  const hasMcReplyOnPost = Boolean(effectiveMcText);
  const countWanted = options.mode === 'mc_reply' ? '2-3' : '5-6';

  const prompt = `${context}

BÀI ĐĂNG TRÊN THREADS:
- Tác giả: ${post.authorTag} ${post.authorBadge ? `(${post.authorBadge})` : ''}
- Chủ đề / Nhân vật liên quan: ${post.targetName || 'Showbiz'}
- Nội dung bài đăng THẬT: "${post.content}"
${post.photoHint ? `- Ảnh đính kèm: ${post.photoHint}` : ''}
${existingLines ? `- Bình luận đã có (KHÔNG LẶP LẠI):\n${existingLines}` : ''}
${
  options.mode === 'mc_reply' && effectiveMcText
    ? `\nSỰ KIỆN VỪA XẢY RA: ${stageName} chính chủ vừa bình luận dưới bài Threads này câu THẬT: "${effectiveMcText}". Hãy sinh ${countWanted} bình luận mới từ netizen Threads phản ứng TRỰC TIẾP đúng câu "${effectiveMcText}" (tự nhiên, KHÔNG viết câu rập khuôn "TRỜI ƠI CHÍNH CHỦ CHỤP MÀN HÌNH LẸ")!`
    : hasMcReplyOnPost
      ? `\nNGƯỜI CHƠI ${stageName} ĐÃ BÌNH LUẬN DƯỚI BÀI THREADS NÀY: "${effectiveMcText}".\nHÃY SINH ${countWanted} BÌNH LUẬN MỚI, TRONG ĐÓ BẮT BUỘC CÓ ÍT NHẤT 2–3 BÌNH LUẬN PHẢN HỒI TRỰC TIẾP ĐÚNG NỘI DUNG "${effectiveMcText}" CỦA ${stageName} (KHÔNG chỉ bình luận chung chung về bài) + 2–3 bình luận mới khác.`
      : `\nHÃY SINH ${countWanted} BÌNH LUẬN MỚI TỰ NHIÊN TỪ CỘNG ĐỒNG THREADS DƯỚI BÀI ĐĂNG NÀY.`
}

QUY TẮC BẮT BUỘC:
1. BÁM SÁT 100% NỘI DUNG THẬT CỦA BÀI ĐĂNG ("${post.content}")${effectiveMcText ? ` VÀ BÌNH LUẬN CỦA ${stageName} ("${effectiveMcText}")` : ''}.
2. NẾU người đăng viết ngắn, đùa, buồn ngủ hoặc bâng quơ (ví dụ "zzz", "zz", "chán quá"), netizen Threads PHẢI phản ứng trêu đùa/hỏi thăm đúng nội dung đó — TUYỆT ĐỐI CẤM bịa số liệu BXH, thông báo comeback hay drama không hề tồn tại!
3. MỖI tag @authorTag chỉ xuất hiện TỐI ĐA 1 lần; KHÔNG lặp lại nội dung giống nhau hoặc đã có.
4. Đặt tag ngắn gọn dạng @tag (VD @cu_dem, @pop_tea, @nguoi_qua_duong...).

TRẢ VỀ DUY NHẤT JSON:
{
  "replies": [
    {
      "authorTag": "@short_tag",
      "tone": "ship|skeptic|rumor|defend|tease|spotter",
      "text": "Nội dung bình luận tự nhiên kiểu Threads"
    }
  ]
}`;

  const res = await callShowbizPhoneAiWithMainFallback(state, prompt, {
    maxTokens: 2600,
    temperature: 0.92,
    logPrefix: '[Threads-ReplyAI]',
  });

  if (!res.ok || !res.parsedJson || typeof res.parsedJson !== 'object') {
    return { ok: false, replies: [], errorMessage: res.errorMessage };
  }

  const data = res.parsedJson as Record<string, unknown>;
  const rawList = Array.isArray(data.replies) ? data.replies : [];
  const seenAuthors = new Set<string>();
  const seenTexts = new Set<string>(
    (post.replies || []).map((r) => String(r.text || '').trim().toLowerCase().replace(/\s+/g, ' ')),
  );
  const replies: ShowbizThreadsReply[] = rawList
    .slice(0, 7)
    .map((item, idx): ShowbizThreadsReply | null => {
      if (!item || typeof item !== 'object') return null;
      const o = item as Record<string, unknown>;
      const text = typeof o.text === 'string' ? o.text.trim().slice(0, 280) : '';
      const normText = text.toLowerCase().replace(/\s+/g, ' ');
      if (!text || seenTexts.has(normText)) return null;
      const authorTag = sanitizeHandle(o.authorTag, `threads_user_${idx + 1}`);
      const authorKey = authorTag.toLowerCase();
      if (seenAuthors.has(authorKey)) return null;
      seenAuthors.add(authorKey);
      seenTexts.add(normText);
      return {
        id: `th_ai_rp_${post.id}_${now}_${idx}_${Math.random().toString(36).slice(2, 5)}`,
        authorTag,
        tone: sanitizeThreadsTone(o.tone),
        text,
        likes: 16 + ((now + idx * 53) % 280),
        createdAt: now - (7 - idx) * 28_000,
        storyDateLabel: stamp.dateLabel,
      };
    })
    .filter((x): x is ShowbizThreadsReply => Boolean(x));

  return { ok: replies.length > 0, replies };
}

/**
 * Sinh phản hồi khán giả khi chính chủ bình luận dưới sản phẩm âm nhạc (MC release) của mình.
 */
export async function generateReleaseMcCommentRepliesWithAi(
  state: ArkState,
  phone: ShowbizPhoneState,
  release: ShowbizMusicRelease,
  mcCommentText: string,
): Promise<{ ok: boolean; replies: ShowbizMusicCommentReply[]; errorMessage?: string }> {
  return generateYoutubeOwnerAndCommunityRepliesWithAi(state, phone, {
    videoTitle: release.featuringArtist
      ? `${release.title} (ft. ${release.featuringArtist})`
      : release.title,
    channelName: release.artistName || getCleanMcStageName(state),
    channelHandle: release.artistHandle || getShowbizMcProfile(state).handle,
    videoSummary: `${release.genre || 'Music'} · ${release.releaseType || 'single'}`,
    isMcVideo: true,
    mcCommentText,
  });
}
