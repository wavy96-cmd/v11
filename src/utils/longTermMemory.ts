import type {
  AutoMemoryBookEntry,
  CharacterStateSnapshot,
  CoreJournalState,
  DynamicNpcDossier,
  LongTermMemoryShard,
  LongTermShardImportance,
  MacroJournalEntry,
  MemoryArcStatus,
  MemoryEntry,
  MemoryEntryCategory,
  MemoryEntrySource,
  MemoryImportance,
  MemoryManagerConfig,
  MicroJournalEntry,
  NpcDossierSnapshot,
  Turn,
  WorkingScratchpadState,
  WorldGenreId,
  WorldInfo,
} from '../types/ark';
import {
  cleanAndDeduplicateCharacterStates,
  normalizeCharacterKey,
} from './characterUtils';

export const DEFAULT_MEMORY_ARC = 'Mạch truyện chính';
export const MAX_LONG_TERM_ENTRIES = 120;
export const MAX_PINNED_ENTRIES = 40;
export const MAX_CHARACTER_STATES = 36;
export const MAX_ROLLING_SUMMARY_CHARS = 6000;
export const MAX_ENTRY_TITLE_CHARS = 88;
export const MAX_ENTRY_CONTENT_CHARS = 360;
export const MAX_ENTITIES_PER_ENTRY = 6;
export const MAX_WITNESSES_PER_ENTRY = 12;
export const MAX_KEYWORDS_PER_ENTRY = 8;

export const MEMORY_CATEGORY_LABELS: Record<MemoryEntryCategory, string> = {
  event: 'Sự kiện',
  relationship: 'Quan hệ',
  promise: 'Lời hứa / Bí mật',
  timeline: 'Mốc thời gian',
  detail: 'Chi tiết cốt lõi',
};

const STOP_WORDS = new Set([
  'cua', 'nhung', 'trong', 'duoc', 'mot', 'nguoi', 'voi', 'nhung', 'rang',
  'dang', 'cung', 'van', 'nay', 'kia', 'han', 'nang', 'co', 'anh', 'toi',
  'ta', 'nguoi', 'chang', 'chi', 'vao', 'ra', 'len', 'xuong', 'tren', 'duoi',
  'giua', 'nhu', 'khi', 'luc', 'sau', 'truoc', 'da', 'se', 'bang', 'tu',
  'den', 've', 'lai', 'thi', 'ma', 'boi', 'vi', 'neu', 'tuy', 'rat', 'qua',
  'that', 'khe', 'nhe', 'lang', 'buoc', 'nhin', 'noi', 'cuoi', 'tieng',
  'anh', 'mat', 'tay', 'gio', 'dem', 'troi', 'long', 'hoi', 'tho', 'dung',
  'ngoi', 'quay', 'nghe', 'thay', 'biet', 'muon', 'phai', 'con', 'deu',
  'chua', 'tung', 'theo', 'noi', 'ben', 'ngoai', 'cua', 'chiec', 'khong',
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'into', 'about',
  'trang', 'luot', 'truyen', 'canh', 'hien', 'tai', 'vua', 'moi', 'hay',
  'hoac', 'day', 'kia', 'nen', 'cu', 'chang', 'dung', 'nua', 'roi', 'xong',
  'cho', 'de', 'lam', 'di', 'toi', 'mot', 'hai', 'ba', 'bon', 'nam', 'nhieu',
]);

export function normalizeMemoryTextKey(text: string): string {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9\s]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Lookbehind-free sentence splitter compatible with all browsers (including older Safari/iOS WebViews).
 */
export function splitSentencesSafe(text: string): string[] {
  const clean = String(text || '')
    .replace(/\r\n?/g, '\n')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return [];
  const matches = clean.match(/[^.!?…]+(?:[.!?…]+["”’»)\]]*|$)/g);
  if (!matches) return [clean];
  return matches.map((s) => s.trim()).filter(Boolean);
}

function trimClean(text: string, maxLen: number): string {
  const clean = String(text || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen);
  const lastSentencePunct = Math.max(
    sliced.lastIndexOf('. '),
    sliced.lastIndexOf('! '),
    sliced.lastIndexOf('? '),
    sliced.lastIndexOf('… '),
  );
  if (lastSentencePunct >= Math.floor(maxLen * 0.45)) {
    return sliced.slice(0, lastSentencePunct + 1).trim();
  }
  const rest = clean.slice(maxLen, maxLen + 220);
  const nextPunct = rest.search(/[.!?…](?:\s|$)/);
  if (nextPunct >= 0) {
    return clean.slice(0, maxLen + nextPunct + 1).trim();
  }
  const lastSoftPunct = Math.max(
    sliced.lastIndexOf('; '),
    sliced.lastIndexOf(', '),
  );
  if (lastSoftPunct >= Math.floor(maxLen * 0.58)) {
    return sliced.slice(0, lastSoftPunct + 1).trim();
  }
  const lastSpace = sliced.lastIndexOf(' ');
  return (lastSpace >= Math.floor(maxLen * 0.65)
    ? sliced.slice(0, lastSpace)
    : sliced
  ).trim();
}

function trimCleanMultiline(text: string, maxLen: number): string {
  const normalized = String(text || '')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  if (normalized.length <= maxLen) return normalized;
  const sliced = normalized.slice(0, maxLen);
  const lastSentencePunct = Math.max(
    sliced.lastIndexOf('. '),
    sliced.lastIndexOf('.\n'),
    sliced.lastIndexOf('! '),
    sliced.lastIndexOf('!\n'),
    sliced.lastIndexOf('? '),
    sliced.lastIndexOf('?\n'),
    sliced.lastIndexOf('… '),
    sliced.lastIndexOf('…\n'),
  );
  if (lastSentencePunct >= Math.floor(maxLen * 0.45)) {
    return sliced.slice(0, lastSentencePunct + 1).trim();
  }
  const rest = normalized.slice(maxLen, maxLen + 260);
  const nextPunct = rest.search(/[.!?…](?:\s|$)/);
  if (nextPunct >= 0) {
    return normalized.slice(0, maxLen + nextPunct + 1).trim();
  }
  const lastSpace = sliced.lastIndexOf(' ');
  return (lastSpace >= Math.floor(maxLen * 0.65)
    ? sliced.slice(0, lastSpace)
    : sliced
  ).trim();
}

const COMMON_CAPITALIZED_STARTERS = new Set([
  'hanh', 'dong', 'dien', 'bien', 'trang', 'chuong', 'tuyen', 'nhan', 'vat',
  'chinh', 'phu', 'canh', 'cat', 'goc', 'nhin', 'the', 'gioi', 'song',
  'khi', 'luc', 'sau', 'truoc', 'trong', 'ngoai', 'tren', 'duoi', 'giua',
  'neu', 'boi', 'vi', 'voi', 'cua', 'tai', 'ben', 'phia', 'sang', 'qua',
  'han', 'nang', 'anh', 'co', 'toi', 'ta', 'nguoi', 'chang', 'no', 'ho',
  'moi', 'mot', 'hai', 'ba', 'bon', 'nam', 'nhung', 'cac', 'day', 'do',
  'kia', 'nay', 'va', 'roi', 'nhung', 'tuy', 'con', 'cung', 'van', 'da',
  'dang', 'se', 'phai', 'can', 'muon', 'thay', 'nghe', 'nhin', 'buoc',
  'noi', 'cuoi', 'hoi', 'dap', 'khong', 'chua', 'tung', 'theo', 'vua',
  'tu', 'den', 've', 'lai', 'thi', 'ma', 'cho', 'de', 'lam', 'di', 'rat',
  'qua', 'that', 'khe', 'nhe', 'lang', 'bong', 'chot', 'ngay', 'lap', 'tuc',
  'tiep', 'tuc', 'bat', 'dau', 'ket', 'thuc', 'xuat', 'hien', 'chuyen',
  'dung', 'ngoi', 'quay', 'mo', 'dong', 'lay', 'cam', 'rut', 'tra', 'ban',
  'tien', 'hanh', 'hien', 'nay', 'hom', 'dem', 'chieu', 'trua', 'mai',
]);

const BLOCKED_GARBAGE_KEYWORDS = new Set([
  'nghiep',
  'that nghiep',
  'nghe nghiep',
  'than phan',
  'chuc nghiep',
  'cong viec',
  'khong ro',
  'chua ro',
  'khong ro dia diem',
  'chua xac dinh',
  'dia diem',
  'vi tri',
  'khong co',
]);

function isValidProperKeywordCandidate(raw: string): boolean {
  const clean = String(raw || '').replace(/\s+/g, ' ').trim();
  if (clean.length < 2 || clean.length > 48) return false;
  if (/^\d+$/.test(clean)) return false;
  const norm = normalizeMemoryTextKey(clean);
  if (!norm || norm.length < 2) return false;
  if (BLOCKED_GARBAGE_KEYWORDS.has(norm)) return false;
  const tokens = norm.split(' ').filter(Boolean);
  if (!tokens.length) return false;
  if (
    tokens.every(
      (t) =>
        BLOCKED_GARBAGE_KEYWORDS.has(t) ||
        COMMON_CAPITALIZED_STARTERS.has(t) ||
        STOP_WORDS.has(t),
    )
  ) {
    return false;
  }

  // Reject single unaccented lowercase words or common filler words
  const hasSpaces = clean.includes(' ');
  const startsUpper = /^\p{Lu}/u.test(clean);
  const hasMixedUpper = /\p{Lu}/u.test(clean.slice(1));
  if (!hasSpaces) {
    if (!startsUpper && !hasMixedUpper) return false;
    if (COMMON_CAPITALIZED_STARTERS.has(tokens[0]) || STOP_WORDS.has(tokens[0])) {
      return false;
    }
    return clean.length >= 3;
  }

  // For multi-word phrases, ensure not every word is a generic starter/stopword
  const meaningfulTokens = tokens.filter(
    (t) =>
      !COMMON_CAPITALIZED_STARTERS.has(t) &&
      !STOP_WORDS.has(t) &&
      !BLOCKED_GARBAGE_KEYWORDS.has(t),
  );
  if (meaningfulTokens.length === 0) return false;
  // Require at least one capitalized word in multi-word phrases
  if (!/\p{Lu}/u.test(clean)) return false;
  return true;
}

export function extractProperNounKeywords(
  text: string,
  entities?: string[],
  maxKeywords = 5,
): string[] {
  const results: string[] = [];
  const seen = new Set<string>();
  const pushCandidate = (raw: string) => {
    const clean = String(raw || '')
      .replace(/^#/, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 48);
    if (!isValidProperKeywordCandidate(clean)) return;
    const norm = normalizeMemoryTextKey(clean);
    if (!norm || seen.has(norm)) return;
    seen.add(norm);
    results.push(clean);
  };

  for (const ent of entities || []) {
    pushCandidate(ent);
    if (results.length >= maxKeywords) return results;
  }

  const cleanedText = String(text || '')
    .replace(/\[(?:Tuyến NPC|Trang|Chương|Thế giới song song)[^\]]*\]/gi, ' ')
    .replace(/(?:^|\n|\s)(?:Hành động(?:\s+người\s+chơi)?|Diễn biến|Nhân vật|Địa điểm)\s*:/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // 1) Multi-word capitalized proper noun phrases (names, sects, places, techniques, artifacts)
  const multiWordMatches =
    cleanedText.match(
      /\b\p{Lu}[\p{L}0-9'_-]{1,20}(?:\s+\p{Lu}[\p{L}0-9'_-]{1,20}){1,4}\b/gu,
    ) || [];
  for (const rawPhrase of multiWordMatches) {
    const words = rawPhrase.trim().split(/\s+/);
    while (words.length > 1) {
      const firstRawLower = words[0].trim().toLowerCase();
      const firstNorm = normalizeMemoryTextKey(words[0]);
      if (
        firstRawLower !== 'thất' &&
        (COMMON_CAPITALIZED_STARTERS.has(firstNorm) || STOP_WORDS.has(firstNorm))
      ) {
        words.shift();
      } else {
        break;
      }
    }
    if (words.length >= 2) {
      pushCandidate(words.join(' '));
    } else if (words.length === 1) {
      pushCandidate(words[0]);
    }
    if (results.length >= maxKeywords) return results;
  }

  // 2) Single proper nouns appearing mid-sentence (lookbehind-free for full Safari/iOS compatibility)
  const midSentenceRe = /(?:[^\n.!?:;…]\s)(\p{Lu}[\p{L}0-9'_-]{2,22})(?=$|[\s,.;:!?…—–\-"”’')\]»])/gu;
  let midMatch: RegExpExecArray | null;
  while ((midMatch = midSentenceRe.exec(cleanedText)) !== null) {
    const word = midMatch[1];
    if (!word) continue;
    const norm = normalizeMemoryTextKey(word);
    // Skip if already covered as part of a multi-word proper noun phrase
    const coveredByPhrase = results.some((r) =>
      ` ${normalizeMemoryTextKey(r)} `.includes(` ${norm} `),
    );
    if (coveredByPhrase) continue;
    pushCandidate(word);
    if (results.length >= maxKeywords) return results;
  }

  return results.slice(0, maxKeywords);
}

function tokenizeKeywords(text: string): string[] {
  const norm = normalizeMemoryTextKey(text);
  if (!norm) return [];
  const rawTokens = norm.split(' ');
  const out: string[] = [];
  const seen = new Set<string>();
  for (const tok of rawTokens) {
    if (tok.length < 3 || STOP_WORDS.has(tok) || /^\d+$/.test(tok)) continue;
    if (!seen.has(tok)) {
      seen.add(tok);
      out.push(tok);
    }
  }
  return out;
}

export function extractMemoryKeywords(
  title: string,
  content: string,
  entities?: string[],
): string[] {
  return extractProperNounKeywords(
    [title, content].filter(Boolean).join(' '),
    entities,
    5,
  );
}

export function countWordsForMemory(text: string): number {
  const clean = String(text || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return 0;
  return clean.split(' ').filter(Boolean).length;
}

export const EXTENDED_VR_MEMORY_GENRE_IDS = [
  'xianxia_vrmmo',
  'eidolon_vrmmo',
] as const;

export const EXTENDED_VR_MEMORY_BADGE_LABEL =
  '[Chế độ VRMMO: Trí nhớ mở rộng x2]';

const EXTENDED_VR_LEGACY_WORLD_PATTERNS = [
  'thai so linh gioi',
  'tu tien vrmmo',
  'eidolon: royal road',
  'eidolon royal road',
  'royal road',
  'con duong de vuong',
  'luc dia versailles',
];

export interface ExtendedVrMemoryProfile {
  enabled: boolean;
  badgeLabel: string;
  maxOutputTokens: number;
  hybridRagTopK: number;
  hybridRagMaxChars: number;
  hybridRagShardMaxChars: number;
  vectorRagTopK: number;
  autoBooksMaxMatches: number;
  journalPromptMaxChars: number;
  microMaxBullets: number;
  dossierPromptMaxChars: number;
  dossierMaxActive: number;
  backfillRawMemoryCap: number;
  assistantSliceForPageExtract: number;
  assistantSliceForBackfillPage: number;
}

/**
 * Tự động kích hoạt Chế độ Trí Nhớ Mở Rộng Chuyên Sâu (Extended VR Memory Profile)
 * CHỈ cho 2 thế giới: Tu Tiên VRMMO (`xianxia_vrmmo`) và Royal Road (`eidolon_vrmmo`).
 */
export function isExtendedVrMemoryWorld(
  world?: Partial<WorldInfo> | null,
  explicitGenre?: WorldGenreId | null,
): boolean {
  const genre = explicitGenre ?? world?.genre;
  if (genre === 'xianxia_vrmmo' || genre === 'eidolon_vrmmo') {
    return true;
  }
  if (genre) {
    return false;
  }
  const normName = normalizeMemoryTextKey(world?.name || '');
  if (!normName) return false;
  return EXTENDED_VR_LEGACY_WORLD_PATTERNS.some((pat) =>
    normName.includes(pat),
  );
}

export function resolveExtendedVrMemoryProfile(
  world?: Partial<WorldInfo> | null,
  explicitGenre?: WorldGenreId | null,
): ExtendedVrMemoryProfile {
  const enabled = isExtendedVrMemoryWorld(world, explicitGenre);
  return {
    enabled,
    badgeLabel: EXTENDED_VR_MEMORY_BADGE_LABEL,
    maxOutputTokens: enabled ? 6144 : 4096,
    hybridRagTopK: enabled ? 10 : 8,
    hybridRagMaxChars: enabled ? 6800 : 5200,
    hybridRagShardMaxChars: enabled ? 1350 : 900,
    vectorRagTopK: enabled ? 8 : 6,
    autoBooksMaxMatches: enabled ? 12 : 6,
    journalPromptMaxChars: enabled ? 30000 : MAX_JOURNAL_PROMPT_CHARS,
    microMaxBullets: enabled ? 8 : 6,
    dossierPromptMaxChars: enabled ? 5600 : 4200,
    dossierMaxActive: enabled ? 20 : 16,
    backfillRawMemoryCap: enabled ? 36 : 24,
    assistantSliceForPageExtract: enabled ? 12000 : 8000,
    assistantSliceForBackfillPage: enabled ? 4600 : 3400,
  };
}

export function resolveTargetShardRangeForPage(
  text: string,
  options?: { extendedVrMode?: boolean },
): {
  wordCount: number;
  minShards: number;
  maxShards: number;
} {
  const wordCount = countWordsForMemory(text);
  if (options?.extendedVrMode) {
    return { wordCount, minShards: 4, maxShards: 6 };
  }
  if (wordCount >= 1500) {
    return { wordCount, minShards: 3, maxShards: 4 };
  }
  return { wordCount, minShards: 3, maxShards: 3 };
}

const TECHNICAL_META_BLOCK_RE =
  /<(scene_audit|lk_cot|lk_mind|wave_mind|lk_parallel|wave_parallel|UpdateVariable|mvu_state|JSONPatch|initvar|lk_choices|visual_memory|story_image_prompts|fate_ui|status_panel|thinking|thought|reasoning|analysis)\b[^>]*>[\s\S]*?<\/\1\s*>/gi;

const FENCED_STATUS_CONTAINER_RE =
  /(?:^|\n)[ \t]*:{3,}[ \t]*(?:status|dashboard|hud|stats?|panel|system|summary|meta|info|author|character|inventory|quest|world|mvu|backend|hau[-_ ]?dai)\b[\s\S]*?(?:\n[ \t]*:{3,}[ \t]*(?=\n|$)|$)/gim;

const TRAILING_DASHBOARD_HEADER_RE =
  /(?:^|\n)[ \t]*(?:#{1,6}[ \t]*|[*_>`•\-–—| \t]*)*(?:[📊📍🧭📌]\s*)?(?:Hậu\s*Đài(?:\s*[&và/+\-]\s*Thông\s*Số)?|Bảng\s*(?:Thông\s*Số|Trạng\s*Thái|Hậu\s*Đài)|Thông\s*Số\s*(?:Nhân\s*Vật|Hiện\s*Tại|Hậu\s*Đài))(?:\s*[:：\-—])?[\s\S]*$/iu;

const INLINE_DASHBOARD_MARKER_RE =
  /(?:^|\s)(?::{3,}\s*)?📊\s*(?:Hậu\s*Đài(?:\s*[&và/+\-]\s*Thông\s*Số)?|Bảng\s*(?:Thông\s*Số|Trạng\s*Thái)|Thông\s*Số|Trạng\s*Thái)[\s\S]*$/iu;

const CURRENT_STATUS_HEADING_LINE_RE =
  /^\s*(?:#{1,6}\s*|[*_>`•\-–—| \t]*)*(?:[📊📍🧭📌🗺️📋⚔️]\s*)?(?:Tình\s*Hình\s*Hiện\s*Tại|Trạng\s*Thái\s*Hiện\s*Tại|Tình\s*Trạng\s*Hiện\s*Tại)(?:\s*[—–\-:：][\s\S]*)?$/iu;

const INLINE_CURRENT_STATUS_SNIPPET_RE =
  /(?:^|\s)(?:#{1,6}\s*|\*\*|__)?(?:[📊📍🧭📌🗺️📋⚔️]\s*)?(?:Tình\s*Hình\s*Hiện\s*Tại|Trạng\s*Thái\s*Hiện\s*Tại|Tình\s*Trạng\s*Hiện\s*Tại)\s*[—–\-:：][^\n]*(?:\*\*|__)?/giu;

const TRAILING_STAT_BULLET_LINE_RE =
  /^\s*(?:[-*•▪▫▸►]\s*)?(?:[🎮⛰️📊🗡️🛡️👥💰🎒📍⏳📅❤️⚡💠🔥✨📌🔖🏆💎📜⚖️🧭🔔💬]\s*)?(?:\*\*|__)?(?:Mức\s*truy\s*nã|Truy\s*nã|Tiền\s*truy\s*nã|Tài\s*sản|Ngân\s*lượng|Linh\s*thạch|Tiền\s*mặt|Số\s*dư|Cảnh\s*giới|Tu\s*vi|Cấp\s*độ|Level|HP|MP|Thể\s*lực|Linh\s*lực|Nội\s*lực|Sức\s*mạnh|Danh\s*vọng|Uy\s*danh|Hảo\s*cảm|Quan\s*hệ|Nhiệm\s*vụ(?:\s*hiện\s*tại)?|Vị\s*trí(?:\s*hiện\s*tại)?|Địa\s*điểm|Thời\s*gian|Ngày(?:\s*giờ)?|Trang\s*bị|Vật\s*phẩm|Kỹ\s*năng|Công\s*pháp|Trạng\s*thái(?:\s*hiện\s*tại)?|Lượt\s*đọc|Sưu\s*tầm|Đề\s*cử|Nhuận\s*bút|Nhiệt\s*độ|Bình\s*luận|Tiến\s*độ|Chỉ\s*số|Thông\s*số|Hậu\s*đài)\s*(?:\*\*|__)?\s*[:：]/iu;

const INLINE_TRAILING_STAT_SNIPPET_RE =
  /(?:\s*[-•]\s*(?:\*\*|__)?(?:Mức\s*truy\s*nã|Tài\s*sản|Ngân\s*lượng|Linh\s*thạch|Danh\s*vọng|Cảnh\s*giới|Trạng\s*thái|Vị\s*trí|Thời\s*gian)\s*(?:\*\*|__)?\s*[:：][\s\S]*)$/iu;

const FENCE_MARKER_LINE_RE = /^\s*:{3,}\s*[a-zA-Z0-9_-]*\s*$/;

const DIALOGUE_QUOTE_RE =
  /["“”「」『』«»]|(?:^|\n)\s*[–—-]\s+[\p{Lu}]/u;

const CHARACTER_INTERACTION_VERB_RE =
  /\b(?:nói|đáp|hỏi|cười|mỉm\s*cười|khẽ\s*cười|gọi|quát|bảo|thì\s*thầm|gầm|hét|trả\s*lời|lên\s*tiếng|nhíu\s*mày|cau\s*mày|trừng|liếc|bước\s*(?:tới|vào|ra|lên|xuống|đi|lại)|xông\s*(?:tới|vào|lên)|lao\s*(?:tới|vào|ra|lên)|rút\s*(?:ra|kiếm|đao|vũ\s*khí|súng|thẻ)|vung\s*(?:kiếm|đao|tay|gậy|trượng)?|chém|đấm|đá|né\s*(?:tránh|đòn)?|đỡ\s*(?:đòn)?|thi\s*triển|vận\s*công|tế\s*ra|cầm\s*(?:lấy|chặt)?|nắm\s*(?:chặt|lấy)?|trao|nhận\s*(?:lấy|được|nhiệm\s*vụ|thưởng)?|đưa\s*(?:tay|ra|cho)?|mở\s*(?:cửa|khóa|hộp|túi|bảng|máy|miệng)|gõ\s*(?:cửa|phím)|mua|bán|trả\s*(?:tiền|giá|nợ)|giao\s*dịch|ký\s*(?:hợp\s*đồng|tên)|hẹn|thỏa\s*thuận|đồng\s*ý|từ\s*chối|quyết\s*định|phát\s*hiện|kiểm\s*tra|đăng\s*nhập|đăng\s*xuất|nhìn\s*(?:thấy|về\s*phía|chằm\s*chằm|sang|xuống|lên)|quay\s*(?:lại|đầu|người|sang)|đứng\s*(?:dậy|trước|lên)|ngồi\s*(?:xuống|tại|vào)|gật\s*đầu|lắc\s*đầu|thở\s*dài|lạnh\s*giọng|cắt\s*ngang|chặn\s*(?:lại|đường)?|đuổi\s*(?:theo)?|tấn\s*công|phản\s*công|kích\s*hoạt|đột\s*phá|luyện|chế\s*tạo|nhắn\s*tin|bình\s*luận|ngẩng\s*đầu|cúi\s*đầu|giơ\s*tay|vẫy\s*tay|ôm|giật\s*(?:mình|lấy)?|phi\s*thân|tuyên\s*bố|cảnh\s*cáo|uy\s*hiếp|đe\s*dọa|thương\s*lượng|mặc\s*cả|chốt\s*kèo|giao\s*kèo|hứa|thề|cam\s*kết|rời\s*khỏi)\b/iu;

const OPENING_SPACE_SETTING_RE =
  /^(?:(?:bên\s*trong|trong|ngoài|trên|dưới|giữa|tại|khắp|phía\s*(?:trước|sau|xa|trên|dưới)|dọc\s*theo|từ\s*xa)\s+(?:đại\s*sảnh|sảnh|đại\s*điện|căn\s*phòng|phòng|hành\s*lang|không\s*gian|tầng\s*không|bầu\s*trời|boong\s*tàu|mạn\s*tàu|mặt\s*biển|biển\s*cả|bến\s*cảng|con\s*phố|khu\s*phố|quảng\s*trường|khu\s*rừng|rừng\s*rậm|thung\s*lũng|đỉnh\s*núi|sơn\s*đỉnh|thành\s*trì|tòa\s*tháp|lâu\s*đài|quán\s*trà|tửu\s*lâu|khách\s*điếm|sân\s*tập|lôi\s*đài|văn\s*phòng|phòng\s*khách|cửa\s*hàng|khu\s*chợ|đấu\s*giá\s*trường|phó\s*bản|bí\s*cảnh|động\s*phủ|bầu\s*không\s*khí|khung\s*cảnh)|(?:gió(?:\s*biển|\s*lạnh|\s*đêm|\s*chiều|\s*núi)?|cơn\s*gió|làn\s*gió|nắng|ánh\s*(?:nắng|sáng|trăng|đèn|hoàng\s*hôn|bình\s*minh|chiều|ban\s*mai)|mây|bầu\s*trời|trời|mưa|cơn\s*mưa|sương|sóng(?:\s*biển)?|mặt\s*(?:biển|nước|hồ|sông|trời)|hoàng\s*hôn|bình\s*minh|bóng\s*đêm|màn\s*đêm|đêm(?:\s*khuya|\s*xuống|\s*tối)?|buổi\s*(?:sáng|trưa|chiều|tối)|chiều\s*tà|rạng\s*đông|không\s*khí|bầu\s*không\s*khí|khung\s*cảnh|cảnh\s*sắc|tiếng\s*(?:sóng|gió|mưa|chim|ồn|xì\s*xào)|mùi\s*(?:biển|hương|gỗ|cỏ|đất|khói|rượu|trà|mặn)|những\s*(?:tia\s*nắng|đám\s*mây|cơn\s*gió|ngọn\s*đèn|hạt\s*mưa)|từng\s*(?:đợt\s*sóng|cơn\s*gió|tia\s*nắng|hạt\s*mưa|làn\s*khói)))\b/iu;

const PURE_SCENERY_WEATHER_RE =
  /\b(?:gió(?:\s*biển)?|nắng|ánh\s*(?:nắng|sáng|trăng|đèn|hoàng\s*hôn|bình\s*minh|chiều|ban\s*mai)|mây|bầu\s*trời|trời\s*(?:xanh|âm\s*u|quang|mưa|tối|sáng|nắng|chiều|đêm|lạnh|nóng|se\s*lạnh)|cơn\s*mưa|mưa\s*(?:phùn|rào|rơi|lất\s*phất|nặng\s*hạt)|sương\s*(?:mù|sớm|lạnh|khói|giăng)|sóng\s*(?:biển|vỗ|lăn\s*tăn|dập\s*dờn)|mặt\s*(?:biển|nước|hồ|sông|trăng|trời)|tầng\s*không|đại\s*sảnh|hoàng\s*hôn|bình\s*minh|bóng\s*đêm|màn\s*đêm|không\s*khí|khung\s*cảnh|cảnh\s*sắc|tiết\s*trời|mùa\s*(?:xuân|hạ|thu|đông)|tán\s*cây|lá\s*(?:cây|rơi|xào\s*xạc|vàng)|cơn\s*gió|làn\s*gió|hơi\s*mặn|mùi\s*(?:biển|đất|cỏ|mưa|gỗ|khói|hương)|tiếng\s*(?:sóng|gió|mưa|chim|côn\s*trùng|ve|nước\s*chảy)|tĩnh\s*lặng|vắng\s*lặng|mờ\s*ảo|se\s*lạnh|oi\s*bức|ẩm\s*ướt|nhuộm\s*(?:vàng|đỏ|cam|tím)|phủ\s*(?:đầy|kín|một\s*lớp)|trải\s*dài|lững\s*lờ|dịu\s*nhẹ|rực\s*rỡ|bảng\s*lảng|rộng\s*lớn|trang\s*nghiêm|lộng\s*lẫy|uy\s*nghiêm)\b/iu;

const HUMAN_ACTOR_PRONOUN_RE =
  /\b(?:hắn|nàng|y|gã|anh|cô|ông|bà|cậu|chị|em|tôi|ta|ngươi|họ|chàng|thiếu\s*niên|thiếu\s*nữ|lão|nhân\s*vật|độc\s*giả|biên\s*tập|người\s*chơi|đồng\s*đội|đối\s*thủ|sư\s*phụ|sư\s*huynh|sư\s*tỷ|sư\s*muội|sư\s*đệ|trưởng\s*lão|tông\s*chủ|bang\s*chủ|chủ\s*quán|chưởng\s*quỹ|quản\s*gia|thuyền\s*trưởng)\b/iu;

const PLOT_CONFRONTATION_RE =
  /\b(?:tấn\s*công|phản\s*công|chém|đấm|đá|tranh\s*cãi|cãi|uy\s*hiếp|đe\s*dọa|cảnh\s*cáo|trừng|bạo\s*phát|đối\s*đầu|giao\s*thủ|quyết\s*đấu|phục\s*kich|phục\s*kích|ám\s*sát|truy\s*sát|đụng\s*độ|xung\s*đột|khiêu\s*khích|phản\s*bội|bẫy|vây\s*công|sát\s*ý|đánh\s*bại|trọng\s*thương)\b/iu;

const PLOT_DEAL_AGREEMENT_RE =
  /\b(?:thỏa\s*thuận|đồng\s*ý|chốt\s*kèo|giao\s*kèo|ký\s*hợp\s*đồng|hợp\s*đồng|nhuận\s*bút|hứa|cam\s*kết|mua|bán|giao\s*dịch|đấu\s*giá|trả\s*giá|mặc\s*cả|nhận\s*thưởng|phần\s*thưởng|hợp\s*tác|liên\s*minh|tổ\s*đội|bang\s*hội|chia\s*chác|điều\s*kiện|lời\s*mời|đề\s*nghị|thương\s*lượng|chuyển\s*khoản)\b/iu;

const PLOT_SKILL_ITEM_QUEST_RE =
  /\b(?:kỹ\s*năng|công\s*pháp|chiêu\s*thức|pháp\s*bảo|trang\s*bị|vũ\s*khí|vật\s*phẩm|đan\s*dược|bí\s*kíp|nhiệm\s*vụ|nhiệm\s*vụ\s*ẩn|đột\s*phá|thăng\s*cấp|cảnh\s*giới|kích\s*hoạt|thi\s*triển|tế\s*ra|rút\s*ra|lĩnh\s*ngộ|phẩm\s*cấp|truyền\s*thừa|bảo\s*vật|linh\s*thạch|ngân\s*lượng|tuyệt\s*học|nội\s*công|danh\s*vọng|xếp\s*hạng|bảng\s*xếp\s*hạng|đăng\s*chương|bản\s*thảo)\b/iu;

const PLOT_MOVEMENT_TURN_RE =
  /\b(?:phát\s*hiện|bất\s*ngờ|đột\s*nhiên|tiết\s*lộ|bí\s*mật|manh\s*mối|chân\s*tướng|di\s*chuyển|rời\s*khỏi|tiến\s*vào|đặt\s*chân|xuất\s*hiện|chạm\s*trán|quyết\s*định|chuyển\s*hướng|đăng\s*nhập|đăng\s*xuất|bùng\s*nổ|biến\s*cố|bước\s*ngoặt|manh\s*nha|khởi\s*hành|lên\s*đường)\b/iu;

/**
 * Strips trailing status dashboards (`📊 Hậu Đài & Thông Số`, `**Tình Hình Hiện Tại — ...**`,
 * `:::status`, `:::dashboard`, trailing `- **Mức truy nã:**` / `- **Tài sản:**` stat lists,
 * and stray `:::` fences) while preserving intact narrative paragraphs across both VR/IRL layers and all worlds.
 */
export function stripTrailingStatusDashboardAndFences(rawText: string): string {
  const withoutBlocks = String(rawText || '')
    .replace(/\r\n?/g, '\n')
    .replace(TECHNICAL_META_BLOCK_RE, '\n')
    .replace(/<\/?(?:novel_chapter|content)\b[^>]*>/gi, '\n')
    .replace(/^[ \t]*:{3,}[ \t]*(?:novel|chapter|story|prose)\b[^\n]*$/gim, '\n')
    .replace(FENCED_STATUS_CONTAINER_RE, '\n')
    .replace(/```[\s\S]*?```/g, '\n')
    .replace(/\[Thế giới song song\][\s\S]*$/i, '')
    .replace(TRAILING_DASHBOARD_HEADER_RE, '')
    .replace(INLINE_DASHBOARD_MARKER_RE, '');

  const rawLines = withoutBlocks.split('\n');

  // If a `**Tình Hình Hiện Tại — ...**` block or 2+ stat-bullet lines appear in the final 45% of the page, cut from there down
  const tailScanStart = Math.floor(rawLines.length * 0.55);
  let cutIndex = rawLines.length;
  for (let i = tailScanStart; i < rawLines.length; i += 1) {
    const line = rawLines[i].trim();
    if (!line) continue;
    if (CURRENT_STATUS_HEADING_LINE_RE.test(line)) {
      cutIndex = i;
      break;
    }
    if (!TRAILING_STAT_BULLET_LINE_RE.test(line)) continue;
    let statCount = 1;
    for (let j = i + 1; j < Math.min(rawLines.length, i + 6); j += 1) {
      const nextLine = rawLines[j].trim();
      if (!nextLine || FENCE_MARKER_LINE_RE.test(nextLine)) continue;
      if (TRAILING_STAT_BULLET_LINE_RE.test(nextLine)) {
        statCount += 1;
      } else {
        break;
      }
    }
    if (statCount >= 2) {
      cutIndex = i;
      break;
    }
  }

  // Also strip any standalone `**Tình Hình Hiện Tại — ...**` heading lines appearing anywhere in the kept lines
  const keptLines = rawLines
    .slice(0, cutIndex)
    .filter((l) => !CURRENT_STATUS_HEADING_LINE_RE.test(l.trim()));

  // Trim any remaining trailing status/fence/divider/stat-bullet lines from the bottom up
  while (keptLines.length > 0) {
    const tail = keptLines[keptLines.length - 1].trim();
    if (
      !tail ||
      FENCE_MARKER_LINE_RE.test(tail) ||
      CURRENT_STATUS_HEADING_LINE_RE.test(tail) ||
      /^[-=─━═_*~•·]{3,}$/.test(tail) ||
      /^[🎮⛰️📊🗡️🛡️👥💰🎒📍⏳📅❤️⚡💠🔥✨📌🔖]+/u.test(tail) ||
      TRAILING_STAT_BULLET_LINE_RE.test(tail) ||
      /^(?:#{1,6}\s*|[*_> ]*)(?:📊|Hậu\s*Đài|Thông\s*Số|Bảng\s*Trạng\s*Thái|Tình\s*Hình\s*Hiện\s*Tại|Trạng\s*Thái\s*Hiện\s*Tại)/iu.test(tail)
    ) {
      keptLines.pop();
    } else {
      break;
    }
  }

  return keptLines.join('\n').trim();
}

/**
 * Cleans any leftover `:::`, `📊 Hậu Đài & Thông Số`, `**Tình Hình Hiện Tại — ...**`,
 * or trailing stat-bullet artifacts out of already-generated summary bullets / chapter summaries / shards.
 */
export function cleanJournalSummaryArtifactText(rawText: string): string {
  const cleaned = String(rawText || '')
    .replace(/\r\n?/g, '\n')
    .replace(TECHNICAL_META_BLOCK_RE, ' ')
    .replace(FENCED_STATUS_CONTAINER_RE, '\n')
    .replace(TRAILING_DASHBOARD_HEADER_RE, '')
    .replace(INLINE_DASHBOARD_MARKER_RE, '')
    .replace(INLINE_CURRENT_STATUS_SNIPPET_RE, ' ')
    .replace(INLINE_TRAILING_STAT_SNIPPET_RE, '')
    .replace(/\s*:{3,}[a-zA-Z0-9_-]*\s*/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  const kept = cleaned
    .split('\n')
    .filter((l) => {
      const t = l.trim();
      if (!t) return true;
      if (FENCE_MARKER_LINE_RE.test(t)) return false;
      if (CURRENT_STATUS_HEADING_LINE_RE.test(t)) return false;
      if (TRAILING_STAT_BULLET_LINE_RE.test(t)) return false;
      if (/^📊/.test(t)) return false;
      return true;
    })
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return kept;
}

/**
 * Strip ONLY technical/XML/HUD/dashboard/meta tags & trailing stat panels while strictly
 * preserving intact narrative paragraphs (`\n`). NEVER removes individual prose sentences via regex.
 */
export function cleanNarrativePreserveParagraphs(rawText: string): string {
  const withoutDashboards = stripTrailingStatusDashboardAndFences(rawText);

  const cleanedLines: string[] = [];
  for (const rawLine of withoutDashboards.split('\n')) {
    let line = rawLine
      .replace(INLINE_CURRENT_STATUS_SNIPPET_RE, ' ')
      .replace(/\s*:{3,}[a-zA-Z0-9_-]*\s*/g, ' ')
      .replace(/[ \t]+/g, ' ')
      .trim();
    if (!line) {
      cleanedLines.push('');
      continue;
    }
    if (FENCE_MARKER_LINE_RE.test(line)) {
      continue;
    }
    if (CURRENT_STATUS_HEADING_LINE_RE.test(line)) {
      continue;
    }
    // Strip HUD/status-bar lines or decorative ASCII dividers only
    if (/^[🎮⛰️📊🗡️🛡️👥💰🎒📍⏳📅❤️⚡💠🔥✨📌🔖]+/u.test(line)) {
      continue;
    }
    if (TRAILING_STAT_BULLET_LINE_RE.test(line)) {
      continue;
    }
    if (/^[-=─━═_*~•·]{3,}$/.test(line)) {
      continue;
    }
    if (/^<\/?[a-z_][a-z0-9_-]*\b[^>]*>$/i.test(line)) {
      continue;
    }
    line = line
      .replace(/^(?:Hành động(?:\s+người\s+chơi)?|Diễn biến)\s*:\s*/i, '')
      .trim();
    if (line) {
      cleanedLines.push(line);
    }
  }

  return cleanedLines
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function splitCleanParagraphs(rawText: string): string[] {
  const cleaned = cleanNarrativePreserveParagraphs(rawText);
  if (!cleaned) return [];
  return cleaned
    .split(/\n+/)
    .map((p) => p.replace(/[ \t]+/g, ' ').trim())
    .filter((p) => p.length >= 12 || DIALOGUE_QUOTE_RE.test(p));
}

/**
 * Detects whether an opening paragraph is purely external scenery / weather / lighting / space description
 * (e.g. "Gió biển trên tầng không...", "Ánh nắng ban mai...", "Bên trong đại sảnh...")
 * with NO dialogue and NO genuine character action/interaction.
 */
export function isPureSceneryOpeningParagraph(
  paragraph: string,
  knownNames: string[] = [],
): boolean {
  const p = String(paragraph || '').trim();
  if (!p) return true;
  if (DIALOGUE_QUOTE_RE.test(p)) return false;

  const hasActor =
    HUMAN_ACTOR_PRONOUN_RE.test(p) ||
    (knownNames.length > 0 && detectMentionedEntities(p, knownNames, 1).length > 0);
  const hasStrongAction =
    CHARACTER_INTERACTION_VERB_RE.test(p) ||
    PLOT_CONFRONTATION_RE.test(p) ||
    PLOT_DEAL_AGREEMENT_RE.test(p);

  if (hasActor && hasStrongAction) return false;
  if (OPENING_SPACE_SETTING_RE.test(p)) return true;
  if (PURE_SCENERY_WEATHER_RE.test(p) && !hasStrongAction) return true;
  if (!hasActor && !hasStrongAction && p.length < 420) return true;
  return false;
}

/**
 * Strips trailing status dashboards/fences AND skips leading pure-scenery/weather/space opening paragraphs
 * so both AI and local 5-page / 25-page summary pipelines start directly from character action or dialogue.
 */
export function stripLeadingSceneryParagraphsForSummary(
  rawText: string,
  knownNames: string[] = [],
): string {
  const paragraphs = splitCleanParagraphs(rawText);
  if (!paragraphs.length) return '';
  let startIdx = 0;
  const maxSkip = Math.min(4, paragraphs.length - 1);
  while (
    startIdx < maxSkip &&
    isPureSceneryOpeningParagraph(paragraphs[startIdx], knownNames)
  ) {
    startIdx += 1;
  }
  return paragraphs.slice(startIdx).join('\n\n').trim();
}

export interface SemanticNarrativeBlock {
  blockIndex: number;
  startParaIdx: number;
  endParaIdx: number;
  paragraphs: string[];
  text: string;
  score: number;
}

export function scoreSemanticNarrativeBlock(
  text: string,
  options: {
    blockIndex: number;
    paragraphs: string[];
    knownNames?: string[];
  },
): number {
  const clean = String(text || '').trim();
  if (!clean) return -10;
  const knownNames = options.knownNames || [];
  let score = 0;

  // 1) High bonus for dialogue quotes ("...", “...”, 「...」, dash dialogue)
  const quoteMatches =
    clean.match(/["“「『«][^"”」』»\n]{4,}["”」』»]/g) || [];
  const dashDialogueMatches =
    clean.match(/(?:^|\n)\s*[–—-]\s+[\p{Lu}]/gu) || [];
  const dialogueTurns = quoteMatches.length + dashDialogueMatches.length;
  if (dialogueTurns > 0) {
    score += 4.5 + Math.min(6.5, (dialogueTurns - 1) * 1.8);
  }

  // 2) High bonus for known character / NPC names and capitalized proper nouns
  const mentionedKnown =
    knownNames.length > 0 ? detectMentionedEntities(clean, knownNames, 8) : [];
  score += Math.min(12, mentionedKnown.length * 3.0);

  const properNouns = extractProperNounKeywords(clean, [], 6);
  score += Math.min(6, properNouns.length * 1.1);

  // 3) High bonus for plot-driving actions (confrontation, deals, skills/items, turning points)
  if (PLOT_CONFRONTATION_RE.test(clean)) score += 4.5;
  if (PLOT_DEAL_AGREEMENT_RE.test(clean)) score += 4.5;
  if (PLOT_SKILL_ITEM_QUEST_RE.test(clean)) score += 4.0;
  if (PLOT_MOVEMENT_TURN_RE.test(clean)) score += 3.0;
  if (CHARACTER_INTERACTION_VERB_RE.test(clean)) score += 2.0;

  // 4) Ideal self-contained context length bonus (280–620 chars)
  if (clean.length >= 280 && clean.length <= 650) {
    score += 1.5;
  } else if (clean.length < 180) {
    score -= 1.5;
  }

  // 5) Mild penalty for pure opening scenery / weather / lighting with no character interaction
  const allScenery =
    options.paragraphs.length > 0 &&
    options.paragraphs.every((p) => isPureSceneryOpeningParagraph(p, knownNames));
  if (allScenery) {
    score -= options.blockIndex === 0 ? 6.5 : 3.5;
  } else if (
    options.blockIndex === 0 &&
    dialogueTurns === 0 &&
    mentionedKnown.length === 0 &&
    PURE_SCENERY_WEATHER_RE.test(clean) &&
    !PLOT_CONFRONTATION_RE.test(clean) &&
    !PLOT_DEAL_AGREEMENT_RE.test(clean)
  ) {
    score -= 3.0;
  }

  return score;
}

/**
 * Groups consecutive intact paragraphs into contiguous Semantic Blocks of 2–3 adjacent paragraphs
 * (~300–500 chars; min 280–450 chars when page has enough text), merging short trailing stubs so
 * every block preserves coherent narrative context without ever chopping isolated sentences.
 */
export function buildSemanticBlocksFromParagraphs(
  paragraphs: string[],
  options: {
    minChars?: number;
    maxChars?: number;
    knownNames?: string[];
  } = {},
): SemanticNarrativeBlock[] {
  const minChars = options.minChars ?? 280;
  const maxChars = options.maxChars ?? 520;
  const knownNames = options.knownNames || [];

  const cleanParas = paragraphs.map((p) => p.trim()).filter(Boolean);
  if (!cleanParas.length) return [];

  // Edge case: page is a single unbroken wall of text (1 giant paragraph > 1.6x maxChars)
  let workingParas = cleanParas;
  if (cleanParas.length === 1 && cleanParas[0].length > Math.round(maxChars * 1.6)) {
    const sentences = splitSentencesSafe(cleanParas[0]).filter((s) => s.length >= 8);
    if (sentences.length >= 4) {
      const grouped: string[] = [];
      let acc = '';
      let count = 0;
      for (const s of sentences) {
        const next = acc ? `${acc} ${s}` : s;
        if (acc && count >= 2 && next.length > maxChars && acc.length >= minChars) {
          grouped.push(acc);
          acc = s;
          count = 1;
        } else {
          acc = next;
          count += 1;
        }
      }
      if (acc) grouped.push(acc);
      if (grouped.length >= 2) {
        workingParas = grouped;
      }
    }
  }

  const rawGroups: Array<{
    startParaIdx: number;
    endParaIdx: number;
    paragraphs: string[];
  }> = [];

  let curStart = 0;
  let curParas: string[] = [];
  let curLen = 0;

  for (let i = 0; i < workingParas.length; i += 1) {
    const p = workingParas[i];
    const addedLen = curParas.length > 0 ? curLen + 2 + p.length : p.length;

    if (curParas.length === 0) {
      curStart = i;
      curParas = [p];
      curLen = p.length;
      continue;
    }

    const belowMin = curLen < minChars;
    const fitsThreeParas = curParas.length < 3 && addedLen <= maxChars;
    const fitsSecondParaWithSoftCap =
      curParas.length === 1 && (belowMin || addedLen <= maxChars + 80);

    if (fitsThreeParas || fitsSecondParaWithSoftCap || (belowMin && curParas.length < 4 && addedLen <= maxChars + 180)) {
      curParas.push(p);
      curLen = addedLen;
    } else {
      rawGroups.push({
        startParaIdx: curStart,
        endParaIdx: i - 1,
        paragraphs: curParas,
      });
      curStart = i;
      curParas = [p];
      curLen = p.length;
    }
  }
  if (curParas.length > 0) {
    rawGroups.push({
      startParaIdx: curStart,
      endParaIdx: workingParas.length - 1,
      paragraphs: curParas,
    });
  }

  // Merge stubby trailing or orphan fragments (< 220 chars) into adjacent neighbor so context never breaks
  const minStubChars = Math.min(220, Math.floor(minChars * 0.78));
  let idx = rawGroups.length - 1;
  while (idx > 0 && rawGroups.length >= 2) {
    const g = rawGroups[idx];
    const gLen = g.paragraphs.join('\n\n').length;
    if (gLen < minStubChars) {
      const prev = rawGroups[idx - 1];
      prev.paragraphs = [...prev.paragraphs, ...g.paragraphs];
      prev.endParaIdx = g.endParaIdx;
      rawGroups.splice(idx, 1);
    }
    idx -= 1;
  }

  return rawGroups.map((g, blockIndex) => {
    const text = g.paragraphs.join('\n\n').trim();
    const score = scoreSemanticNarrativeBlock(text, {
      blockIndex,
      paragraphs: g.paragraphs,
      knownNames,
    });
    return {
      blockIndex,
      startParaIdx: g.startParaIdx,
      endParaIdx: g.endParaIdx,
      paragraphs: g.paragraphs,
      text,
      score,
    };
  });
}

/**
 * Samples a long page across all 3 chronological zones (Đầu trang · Giữa trang · Cuối trang)
 * instead of truncating the tail, so AI summarizers always see opening, middle climax, and closing outcome.
 */
export function samplePageThreeZonesForSummary(
  rawText: string,
  maxChars = 3400,
): string {
  const cleaned = cleanNarrativePreserveParagraphs(rawText);
  if (!cleaned) return '';
  if (cleaned.length <= maxChars) return cleaned;

  const headBudget = Math.floor(maxChars * 0.35);
  const midBudget = Math.floor(maxChars * 0.35);
  const tailBudget = Math.max(400, maxChars - headBudget - midBudget - 24);

  const headSlice = trimCleanMultiline(cleaned.slice(0, headBudget + 180), headBudget);

  const midCenter = Math.floor(cleaned.length * 0.5);
  const midRawStart = Math.max(headBudget, midCenter - Math.floor(midBudget * 0.5));
  // Snap middle start forward to the nearest paragraph or sentence start
  let midStart = midRawStart;
  const nextParaBreak = cleaned.indexOf('\n', midRawStart);
  if (nextParaBreak > midRawStart && nextParaBreak - midRawStart <= 180) {
    midStart = nextParaBreak + 1;
  } else {
    const nextDot = cleaned.indexOf('. ', midRawStart);
    if (nextDot > midRawStart && nextDot - midRawStart <= 160) {
      midStart = nextDot + 2;
    }
  }
  const midSlice = trimCleanMultiline(
    cleaned.slice(midStart, midStart + midBudget + 180),
    midBudget,
  );

  const tailRawStart = Math.max(
    midStart + Math.floor(midBudget * 0.6),
    cleaned.length - tailBudget - 120,
  );
  let tailStart = tailRawStart;
  const tailParaBreak = cleaned.indexOf('\n', tailRawStart);
  if (tailParaBreak > tailRawStart && tailParaBreak - tailRawStart <= 160) {
    tailStart = tailParaBreak + 1;
  } else {
    const tailDot = cleaned.indexOf('. ', tailRawStart);
    if (tailDot > tailRawStart && tailDot - tailRawStart <= 140) {
      tailStart = tailDot + 2;
    }
  }
  const tailSlice = cleaned.slice(tailStart).trim();

  return [headSlice, midSlice, tailSlice].filter(Boolean).join('\n[...]\n');
}

/**
 * Extracts a coherent 3-beat plot summary for a single page (Đầu trang · Giữa trang · Cuối trang;
 * target 400–550 chars in normal mode, 460–640 chars in Extended VR mode) by advancing past
 * pure scenery opening paragraphs and synthesizing Opening + Middle Climax + Closing Outcome.
 */
export function extractPagePlotSummaryPreserveParagraphs(
  rawText: string,
  options: {
    knownNames?: string[];
    minChars?: number;
    maxChars?: number;
  } = {},
): string {
  const minChars = options.minChars ?? 400;
  const maxChars = options.maxChars ?? 550;
  const softMax = maxChars + 90;
  const knownNames = options.knownNames || [];

  const paragraphs = splitCleanParagraphs(rawText);
  if (!paragraphs.length) return '';

  // Completely skip leading pure-scenery / weather / space paragraphs until the first paragraph with character action or dialogue
  let startIdx = 0;
  const maxSkip = Math.min(4, paragraphs.length - 1);
  while (
    startIdx < maxSkip &&
    isPureSceneryOpeningParagraph(paragraphs[startIdx], knownNames)
  ) {
    startIdx += 1;
  }
  let active = paragraphs.slice(startIdx);
  if (!active.length) return '';

  const totalText = active.join(' ');
  if (totalText.length <= softMax) {
    return cleanJournalSummaryArtifactText(totalText);
  }

  // If a page has only 1–2 huge paragraphs, split into 3 chronological sentence zones so Opening + Middle + Closing are all captured
  if (active.length <= 2) {
    const allSentences = splitSentencesSafe(totalText).filter((s) => s.length >= 12);
    if (allSentences.length >= 6) {
      const third = Math.floor(allSentences.length / 3);
      const twoThirds = Math.floor((allSentences.length * 2) / 3);
      active = [
        allSentences.slice(0, third).join(' '),
        allSentences.slice(third, twoThirds).join(' '),
        allSentences.slice(twoThirds).join(' '),
      ].filter(Boolean);
    }
  }

  // Helper to take an intact paragraph or, if a single paragraph is huge, complete sentences within budget
  const fitBeat = (para: string, budget: number, preferTail = false): string => {
    const cleanP = para.replace(/[ \t]+/g, ' ').trim();
    if (cleanP.length <= budget + 45) return cleanP;
    if (preferTail) {
      const sents = splitSentencesSafe(cleanP).filter((s) => s.length >= 10);
      if (sents.length >= 2) {
        let acc = '';
        for (let i = sents.length - 1; i >= 0; i -= 1) {
          const cand = acc ? `${sents[i]} ${acc}` : sents[i];
          if (acc && cand.length > budget + 45) break;
          acc = cand;
        }
        if (acc.length >= Math.floor(budget * 0.5)) return acc;
      }
    }
    return extractCompleteSentencesBlock(
      cleanP,
      Math.max(100, Math.floor(budget * 0.68)),
      budget,
    );
  };

  if (active.length === 1) {
    return cleanJournalSummaryArtifactText(
      extractCompleteSentencesBlock(active[0], minChars, maxChars),
    );
  }

  if (active.length === 2) {
    const combined = `${active[0]} ${active[1]}`;
    if (combined.length <= softMax) {
      return cleanJournalSummaryArtifactText(combined);
    }
    const firstPart = fitBeat(active[0], Math.round(maxChars * 0.52));
    const secondPart = fitBeat(active[1], Math.round(maxChars * 0.48), true);
    return cleanJournalSummaryArtifactText(`${firstPart} ${secondPart}`.trim());
  }

  // 3+ paragraphs: capture 3 chronological beats (Đầu trang -> Giữa trang cao trào/thỏa thuận/chiến đấu -> Cuối trang kết quả/chuyển trạng thái)
  const firstIdx = 0;
  let lastIdx = active.length - 1;
  while (
    lastIdx > firstIdx + 1 &&
    isPureSceneryOpeningParagraph(active[lastIdx], knownNames)
  ) {
    lastIdx -= 1;
  }
  let midBestIdx = Math.floor((firstIdx + lastIdx) / 2);
  let midBestScore = -Infinity;
  for (let i = 1; i < lastIdx; i += 1) {
    const sc = scoreSemanticNarrativeBlock(active[i], {
      blockIndex: i,
      paragraphs: [active[i]],
      knownNames,
    });
    if (sc > midBestScore) {
      midBestScore = sc;
      midBestIdx = i;
    }
  }

  const chosenIndices = Array.from(new Set([firstIdx, midBestIdx, lastIdx])).sort(
    (a, b) => a - b,
  );
  const fullChosen = chosenIndices.map((idx) => active[idx]).join(' ');
  if (fullChosen.length <= softMax) {
    return cleanJournalSummaryArtifactText(fullChosen);
  }

  // Allocate proportional budgets across the 3 sequential beats (~32% / 36% / 32%) without cutting mid-sentence
  const beatRatios =
    chosenIndices.length === 3
      ? [0.32, 0.36, 0.32]
      : chosenIndices.length === 2
        ? [0.52, 0.48]
        : [1];
  const beats: string[] = [];
  for (let bIdx = 0; bIdx < chosenIndices.length; bIdx += 1) {
    const pIdx = chosenIndices[bIdx];
    const budget = Math.max(115, Math.round(maxChars * (beatRatios[bIdx] || 0.33)));
    const isLastBeat = bIdx === chosenIndices.length - 1;
    const piece = fitBeat(active[pIdx], budget, isLastBeat);
    if (piece) beats.push(piece);
  }
  const merged = cleanJournalSummaryArtifactText(beats.join(' ').trim());
  if (merged.length >= minChars) {
    return merged;
  }

  // If still below minChars, append one more high-signal remaining paragraph in chronological order
  const pickedSet = new Set(chosenIndices);
  const extraIndices = active
    .map((_, i) => i)
    .filter((i) => !pickedSet.has(i))
    .sort(
      (a, b) =>
        scoreSemanticNarrativeBlock(active[b], {
          blockIndex: b,
          paragraphs: [active[b]],
          knownNames,
        }) -
        scoreSemanticNarrativeBlock(active[a], {
          blockIndex: a,
          paragraphs: [active[a]],
          knownNames,
        }),
    );
  const expanded = [...chosenIndices];
  let accMerged = merged;
  for (const extraIdx of extraIndices) {
    if (accMerged.length >= minChars) break;
    expanded.push(extraIdx);
    expanded.sort((a, b) => a - b);
    const perBudget = Math.max(100, Math.floor(maxChars / expanded.length));
    accMerged = cleanJournalSummaryArtifactText(
      expanded
        .map((idx, pos) => fitBeat(active[idx], perBudget, pos === expanded.length - 1))
        .filter(Boolean)
        .join(' '),
    );
    if (accMerged.length >= minChars) return accMerged;
  }
  return accMerged || merged;
}

export function extractCompleteSentencesBlock(
  rawText: string,
  minChars = 400,
  maxChars = 620,
): string {
  const cleaned = cleanNarrativePreserveParagraphs(rawText)
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return '';

  const sentences = splitSentencesSafe(cleaned).filter((s) => s.length >= 12);

  if (!sentences.length) {
    const hardLimit = Math.min(cleaned.length, maxChars + 220);
    const punctIdx = cleaned.slice(Math.min(minChars, hardLimit)).search(/[.!?…]/);
    if (punctIdx >= 0) {
      const endIdx = Math.min(minChars, hardLimit) + punctIdx + 1;
      return cleaned.slice(0, endIdx).trim();
    }
    const base = trimClean(cleaned, maxChars);
    return /[.!?…]$/.test(base) ? base : `${base}.`;
  }

  let acc = '';
  for (const s of sentences) {
    const next = acc ? `${acc} ${s}` : s;
    if (next.length <= maxChars) {
      acc = next;
      if (acc.length >= minChars) {
        // Keep adding only if another sentence fits cleanly within maxChars
        continue;
      }
    } else if (!acc || acc.length < Math.floor(minChars * 0.72)) {
      // Allow completing the current sentence up to maxChars + 220 so we never truncate mid-sentence
      if (next.length <= maxChars + 220) {
        acc = next;
      }
      break;
    } else {
      break;
    }
  }

  if (!acc) {
    acc = sentences[0].slice(0, maxChars + 220).trim();
  }
  if (!/[.!?…]["”’»)]*$/.test(acc)) {
    const lastPunct = Math.max(acc.lastIndexOf('.'), acc.lastIndexOf('!'), acc.lastIndexOf('?'));
    if (lastPunct >= Math.floor(acc.length * 0.5)) {
      acc = acc.slice(0, lastPunct + 1).trim();
    } else {
      acc = `${acc}.`;
    }
  }
  return acc;
}

export function sanitizeEntityList(
  raw: unknown,
  maxItems = MAX_ENTITIES_PER_ENTRY,
): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of raw) {
    const clean = String(item || '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 40);
    if (clean.length < 2) continue;
    const key = normalizeCharacterKey(clean);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    result.push(clean);
    if (result.length >= maxItems) break;
  }
  return result;
}

export function normalizeMemoryArcName(raw?: string): string {
  const clean = String(raw || '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 72);
  return clean || DEFAULT_MEMORY_ARC;
}

export function normalizeMemoryArcStatus(raw?: unknown): MemoryArcStatus {
  return raw === 'closed' ? 'closed' : 'active';
}

export function detectMentionedEntities(
  text: string,
  knownNames: string[],
  maxItems = MAX_ENTITIES_PER_ENTRY,
): string[] {
  const normText = ` ${normalizeMemoryTextKey(text)} `;
  if (normText.trim().length < 2) return [];
  const found: string[] = [];
  const seen = new Set<string>();
  for (const rawName of knownNames) {
    const clean = (rawName || '').trim();
    if (clean.length < 2) continue;
    const key = normalizeCharacterKey(clean);
    if (!key || seen.has(key)) continue;
    const normName = normalizeMemoryTextKey(clean);
    if (!normName || normName.length < 2) continue;
    if (normText.includes(` ${normName} `)) {
      seen.add(key);
      found.push(clean);
      if (found.length >= maxItems) break;
    }
  }
  return found;
}

export function sanitizeMemoryEntry(
  entry: MemoryEntry,
  knownNames: string[] = [],
): MemoryEntry {
  const rawBody = entry.content || entry.event || entry.title || '';
  const title = trimClean(
    entry.title || rawBody.slice(0, 52) || 'Ký ức',
    MAX_ENTRY_TITLE_CHARS,
  );
  const content = trimClean(
    entry.content || entry.event || entry.title || '',
    MAX_ENTRY_CONTENT_CHARS,
  );
  const event = trimClean(
    entry.event || content || title,
    MAX_ENTRY_CONTENT_CHARS,
  );
  const arc = normalizeMemoryArcName(entry.arc);
  const status = normalizeMemoryArcStatus(entry.status);
  const validCategories = new Set<MemoryEntryCategory>([
    'event',
    'relationship',
    'promise',
    'timeline',
    'detail',
  ]);
  const category: MemoryEntryCategory = validCategories.has(entry.category)
    ? entry.category
    : 'event';

  const baseEntities = sanitizeEntityList(entry.entities);
  const inferredEntities = knownNames.length
    ? detectMentionedEntities(`${title} ${content}`, knownNames)
    : [];
  const mergedEntities = sanitizeEntityList([
    ...baseEntities,
    ...inferredEntities,
  ]);
  const witnesses = sanitizeEntityList(
    Array.isArray(entry.witnesses) ? entry.witnesses : [],
    MAX_WITNESSES_PER_ENTRY,
  );

  const rawImp = entry.importance;
  const importance: MemoryImportance =
    rawImp === 1 || rawImp === 2 || rawImp === 3
      ? rawImp
      : category === 'promise' || category === 'relationship'
        ? 3
        : category === 'event'
          ? 2
          : 1;

  const keywords =
    Array.isArray(entry.keywords) && entry.keywords.length > 0
      ? entry.keywords
          .map((k) => normalizeMemoryTextKey(k))
          .filter((k) => k.length >= 2 && !BLOCKED_GARBAGE_KEYWORDS.has(k))
          .slice(0, MAX_KEYWORDS_PER_ENTRY)
      : extractMemoryKeywords(
          `${arc} ${title}`,
          content,
          [...mergedEntities, ...witnesses],
        );

  const validSources = new Set<MemoryEntrySource>([
    'ai',
    'local',
    'manual',
    'compacted',
  ]);

  return {
    id: entry.id || `mem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    title,
    content,
    category,
    arc,
    status,
    event,
    witnesses,
    ...(typeof entry.turnIndex === 'number' && Number.isFinite(entry.turnIndex)
      ? { turnIndex: Math.max(0, Math.floor(entry.turnIndex)) }
      : {}),
    pinned: Boolean(entry.pinned),
    ...(mergedEntities.length ? { entities: mergedEntities } : {}),
    importance,
    ...(keywords.length ? { keywords } : {}),
    ...(entry.source && validSources.has(entry.source)
      ? { source: entry.source }
      : {}),
    updatedAt:
      typeof entry.updatedAt === 'number' && Number.isFinite(entry.updatedAt)
        ? entry.updatedAt
        : Date.now(),
  };
}

interface HeuristicSignalRule {
  category: MemoryEntryCategory;
  importance: MemoryImportance;
  titlePrefix: string;
  pattern: RegExp;
}

const LOCAL_MEMORY_SIGNAL_RULES: HeuristicSignalRule[] = [
  {
    category: 'promise',
    importance: 3,
    titlePrefix: 'Lời hứa / Bí mật',
    pattern:
      /(?:\b(?:hứa|lời\s+hứa|thề|lời\s+thề|ước\s+hẹn|giao\s+ước|mật\s+ước|cam\s+kết|đừng\s+nói\s+với\s+ai|giữ\s+bí\s+mật|bí\s+mật|thân\s+phận\s+thật|sự\s+thật\s+đằng\s+sau|che\s+giấu|nợ\s+ân\s+tình|hẹn\s+gặp\s+lại|giao\s+kèo)\b)/i,
  },
  {
    category: 'relationship',
    importance: 3,
    titlePrefix: 'Mốc quan hệ',
    pattern:
      /(?:\b(?:tỏ\s+tình|đính\s+ước|cầu\s+hôn|kết\s+nghĩa|bái\s+sư|nhận\s+đệ\s+tử|phản\s+bội|trở\s+mặt|từ\s+mặt|hòa\s+giải|tha\s+thứ|kết\s+đồng\s+minh|liên\s+minh|thù\s+địch|thừa\s+nhận\s+tình\s+cảm|chính\s+thức\s+(?:yêu|hẹn\s+hò|chia\s+tay))\b)/i,
  },
  {
    category: 'event',
    importance: 2,
    titlePrefix: 'Sự kiện',
    pattern:
      /(?:\b(?:đột\s+phá|phát\s+hiện\s+ra|bị\s+phục\s+kích|bị\s+bắt\s+cóc|đánh\s+bại|ký\s+kết|nhận\s+nhiệm\s+vụ|lên\s+đường\s+(?:đến|tới)|trọng\s+thương|mất\s+tích|tuyên\s+chiến|vén\s+màn|chiếm\s+được|phá\s+hủy)\b)/i,
  },
  {
    category: 'detail',
    importance: 2,
    titlePrefix: 'Chi tiết then chốt',
    pattern:
      /(?:\b(?:trao\s+cho|tặng\s+lại|giao\s+lại|tín\s+vật|chìa\s+khóa|mật\s+thư|bản\s+đồ\s+cổ|di\s+vật|mật\s+mã|dấu\s+ấn|lời\s+nguyền|nhật\s+ký\s+cũ)\b)/i,
  },
];

/**
 * Lightweight deterministic extractor that captures promises, secrets,
 * relationship milestones, and key plot details locally right after a turn
 * completes — ensuring long-term continuity even offline or before AI sync.
 */
export function extractLocalLongTermMemories(params: {
  userText: string;
  assistantText: string;
  turnIndex: number;
  knownCharacterNames: string[];
}): Omit<MemoryEntry, 'id' | 'pinned' | 'updatedAt'>[] {
  const { userText, assistantText, turnIndex, knownCharacterNames } = params;
  const combined = [assistantText, userText]
    .filter(Boolean)
    .join('\n')
    .replace(/\r?\n+/g, ' ')
    .trim();

  if (combined.length < 30) return [];

  const sentences = splitSentencesSafe(combined)
    .map((s) => s.replace(/\s+/g, ' ').trim())
    .filter((s) => s.length >= 24 && s.length <= 360);

  if (!sentences.length) return [];

  interface ScoredCandidate {
    rule: HeuristicSignalRule;
    sentence: string;
    entities: string[];
    score: number;
  }

  const scored: ScoredCandidate[] = [];
  for (const sentence of sentences) {
    for (const rule of LOCAL_MEMORY_SIGNAL_RULES) {
      if (!rule.pattern.test(sentence)) continue;
      const entities = detectMentionedEntities(sentence, knownCharacterNames);
      let score = rule.importance * 12 + entities.length * 10;
      if (sentence.length >= 45 && sentence.length <= 210) score += 6;
      if (/[“”"]/.test(sentence) && rule.category === 'promise') score += 8;
      scored.push({ rule, sentence, entities, score });
      break;
    }
  }

  if (!scored.length) return [];

  scored.sort((a, b) => b.score - a.score);

  const picked: Omit<MemoryEntry, 'id' | 'pinned' | 'updatedAt'>[] = [];
  const usedCategories = new Set<MemoryEntryCategory>();

  const sceneWitnesses = detectMentionedEntities(
    combined,
    knownCharacterNames,
    MAX_WITNESSES_PER_ENTRY,
  );

  for (const item of scored) {
    if (picked.length >= 2) break;
    // Prefer diverse categories within the same turn
    if (usedCategories.has(item.rule.category) && scored.length > 2) continue;
    usedCategories.add(item.rule.category);

    const entityLead = item.entities.length
      ? item.entities.slice(0, 2).join(' & ')
      : '';
    const title = trimClean(
      entityLead
        ? `${item.rule.titlePrefix}: ${entityLead}`
        : `${item.rule.titlePrefix} (Trang ${turnIndex + 1})`,
      MAX_ENTRY_TITLE_CHARS,
    );
    const content = trimClean(item.sentence, MAX_ENTRY_CONTENT_CHARS);
    const witnesses = sanitizeEntityList(
      [...item.entities, ...sceneWitnesses],
      MAX_WITNESSES_PER_ENTRY,
    );
    const keywords = extractMemoryKeywords(title, content, [
      ...item.entities,
      ...witnesses,
    ]);

    picked.push({
      title,
      content,
      event: content,
      arc: DEFAULT_MEMORY_ARC,
      status: 'active',
      witnesses,
      category: item.rule.category,
      turnIndex,
      ...(item.entities.length ? { entities: item.entities } : {}),
      importance: item.rule.importance,
      ...(keywords.length ? { keywords } : {}),
      source: 'local',
    });
  }

  return picked;
}

function tokenJaccardSimilarity(aTokens: string[], bTokens: string[]): number {
  if (!aTokens.length || !bTokens.length) return 0;
  const setA = new Set(aTokens);
  const setB = new Set(bTokens);
  let inter = 0;
  for (const t of setA) {
    if (setB.has(t)) inter += 1;
  }
  const union = setA.size + setB.size - inter;
  return union > 0 ? inter / union : 0;
}

function areEntriesDuplicateOrOverlapping(
  existing: MemoryEntry,
  incoming: MemoryEntry,
): boolean {
  const titleA = normalizeMemoryTextKey(existing.title);
  const titleB = normalizeMemoryTextKey(incoming.title);
  if (titleA && titleB && titleA === titleB) return true;

  const contentA = normalizeMemoryTextKey(existing.content);
  const contentB = normalizeMemoryTextKey(incoming.content);
  if (contentA && contentB) {
    if (contentA === contentB) return true;
    if (
      contentA.length >= 28 &&
      contentB.length >= 28 &&
      (contentA.includes(contentB) || contentB.includes(contentA))
    ) {
      return true;
    }
  }

  // AI extraction for the same turn upgrades a local heuristic entry of the same category
  if (
    existing.source === 'local' &&
    incoming.source === 'ai' &&
    existing.turnIndex !== undefined &&
    existing.turnIndex === incoming.turnIndex &&
    existing.category === incoming.category
  ) {
    return true;
  }

  const tokensA = tokenizeKeywords(`${existing.title} ${existing.content}`);
  const tokensB = tokenizeKeywords(`${incoming.title} ${incoming.content}`);
  const sim = tokenJaccardSimilarity(tokensA, tokensB);
  if (sim >= 0.62) return true;
  if (existing.category === incoming.category && sim >= 0.48) return true;

  return false;
}

export function mergeMemoryEntries(
  existingEntries: MemoryEntry[],
  incomingItems: Array<Omit<MemoryEntry, 'id' | 'pinned' | 'updatedAt'> & Partial<Pick<MemoryEntry, 'id' | 'pinned' | 'updatedAt'>>>,
  knownNames: string[] = [],
): MemoryEntry[] {
  const nowTs = Date.now();
  const next = existingEntries.map((e) => sanitizeMemoryEntry(e, knownNames));

  for (let i = 0; i < incomingItems.length; i += 1) {
    const raw = incomingItems[i];
    const candidate = sanitizeMemoryEntry(
      {
        id:
          raw.id ||
          `mem_${nowTs}_${i}_${Math.random().toString(36).slice(2, 5)}`,
        title: raw.title,
        content: raw.content,
        event: raw.event,
        arc: raw.arc,
        status: raw.status,
        witnesses: raw.witnesses,
        category: raw.category,
        turnIndex: raw.turnIndex,
        pinned: Boolean(raw.pinned),
        entities: raw.entities,
        importance: raw.importance,
        keywords: raw.keywords,
        source: raw.source,
        updatedAt: raw.updatedAt || nowTs + i,
      },
      knownNames,
    );
    if (!candidate.title && !candidate.content) continue;

    const existingIdx = next.findIndex((e) =>
      areEntriesDuplicateOrOverlapping(e, candidate),
    );
    if (existingIdx >= 0) {
      const cur = next[existingIdx];
      // Do not let a local heuristic overwrite a manual or AI-curated memory
      if (
        candidate.source === 'local' &&
        (cur.source === 'manual' || cur.source === 'ai')
      ) {
        continue;
      }
      const mergedEntities = sanitizeEntityList([
        ...(cur.entities || []),
        ...(candidate.entities || []),
      ]);
      const mergedWitnesses = sanitizeEntityList(
        [...(cur.witnesses || []), ...(candidate.witnesses || [])],
        MAX_WITNESSES_PER_ENTRY,
      );
      const mergedImp = Math.max(
        cur.importance || 1,
        candidate.importance || 1,
      ) as MemoryImportance;
      const preferCandidateText =
        candidate.source === 'manual' ||
        candidate.source === 'ai' ||
        candidate.content.length >= cur.content.length;
      const mergedTitle = preferCandidateText
        ? candidate.title || cur.title
        : cur.title;
      const mergedContent = preferCandidateText
        ? candidate.content || cur.content
        : cur.content;
      const mergedArc =
        candidate.arc && candidate.arc !== DEFAULT_MEMORY_ARC
          ? candidate.arc
          : cur.arc || candidate.arc || DEFAULT_MEMORY_ARC;
      const mergedStatus: MemoryArcStatus =
        candidate.status === 'closed' || cur.status === 'closed'
          ? candidate.source === 'manual'
            ? normalizeMemoryArcStatus(candidate.status)
            : candidate.status === 'closed'
              ? 'closed'
              : cur.status || 'active'
          : 'active';

      next[existingIdx] = sanitizeMemoryEntry(
        {
          ...cur,
          title: mergedTitle,
          content: mergedContent,
          event: mergedContent,
          arc: mergedArc,
          status: mergedStatus,
          witnesses: mergedWitnesses,
          category: candidate.category || cur.category,
          turnIndex: candidate.turnIndex ?? cur.turnIndex,
          pinned: cur.pinned || candidate.pinned,
          entities: mergedEntities,
          importance: mergedImp,
          source:
            cur.source === 'manual'
              ? 'manual'
              : candidate.source || cur.source,
          updatedAt: Math.max(cur.updatedAt || 0, candidate.updatedAt || nowTs),
        },
        knownNames,
      );
    } else {
      next.unshift(candidate);
    }
  }

  return next;
}

export function estimateMemoryFootprintBytes(
  memory: MemoryManagerConfig | undefined,
): number {
  if (!memory) return 0;
  try {
    return JSON.stringify(memory).length;
  } catch {
    return 0;
  }
}

export interface MemoryCompactionResult {
  memory: MemoryManagerConfig;
  removedDuplicates: number;
  compactedCount: number;
  prunedStates: number;
  savedBytes: number;
}

/**
 * Enforces strict storage/RAM budgets on Long-Term Memory:
 * - Trims oversized fields & deduplicates overlapping entries
 * - Caps character states to MAX_CHARACTER_STATES (always keeping MC)
 * - Caps entries to MAX_LONG_TERM_ENTRIES while folding overflowed old low-priority
 *   entries into a compact archived milestone digest so story continuity isn't lost.
 */
export function compactLongTermMemory(
  memory: MemoryManagerConfig,
  knownNames: string[] = [],
): MemoryCompactionResult {
  const beforeBytes = estimateMemoryFootprintBytes(memory);
  const rawEntries = Array.isArray(memory.entries) ? memory.entries : [];

  // 1. Deduplicate and sanitize all entries (newest/manual/pinned first)
  const sortedRaw = [...rawEntries].sort((a, b) => {
    if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
    const impDiff = (b.importance || 1) - (a.importance || 1);
    if (impDiff !== 0) return impDiff;
    return (b.updatedAt || 0) - (a.updatedAt || 0);
  });

  const deduped: MemoryEntry[] = [];
  let removedDuplicates = 0;
  for (const raw of sortedRaw) {
    const clean = sanitizeMemoryEntry(raw, knownNames);
    if (!clean.title && !clean.content) {
      removedDuplicates += 1;
      continue;
    }
    const dupIdx = deduped.findIndex((e) =>
      areEntriesDuplicateOrOverlapping(e, clean),
    );
    if (dupIdx >= 0) {
      removedDuplicates += 1;
      const cur = deduped[dupIdx];
      deduped[dupIdx] = sanitizeMemoryEntry(
        {
          ...cur,
          pinned: cur.pinned || clean.pinned,
          importance: Math.max(
            cur.importance || 1,
            clean.importance || 1,
          ) as MemoryImportance,
          entities: sanitizeEntityList([
            ...(cur.entities || []),
            ...(clean.entities || []),
          ]),
          updatedAt: Math.max(cur.updatedAt || 0, clean.updatedAt || 0),
        },
        knownNames,
      );
    } else {
      deduped.push(clean);
    }
  }

  // 2. Active Arcs vs Closed Arcs compaction:
  //    - Active Arcs (status === 'active') are NEVER auto-compacted, truncated, or deleted;
  //      100% of their milestones & witnesses remain intact until the Arc is closed.
  //    - Closed Arcs (status === 'closed') are compressed per Arc into concise historical summaries.
  const activeArcEntries = deduped.filter(
    (e) => normalizeMemoryArcStatus(e.status) === 'active',
  );
  const closedArcEntries = deduped.filter(
    (e) => normalizeMemoryArcStatus(e.status) === 'closed',
  );

  const closedByArc = new Map<string, MemoryEntry[]>();
  for (const item of closedArcEntries) {
    const arcName = normalizeMemoryArcName(item.arc);
    const list = closedByArc.get(arcName) || [];
    list.push(item);
    closedByArc.set(arcName, list);
  }

  const compactedClosedEntries: MemoryEntry[] = [];
  let compactedCount = 0;
  let nextSummaryContent = (memory.rollingSummary?.content || '').trim();

  for (const [arcName, items] of closedByArc.entries()) {
    const pinnedClosed = items.filter((e) => e.pinned);
    const nonPinnedClosed = items.filter((e) => !e.pinned);
    compactedClosedEntries.push(...pinnedClosed);

    if (nonPinnedClosed.length <= 1) {
      compactedClosedEntries.push(...nonPinnedClosed);
      continue;
    }

    const existingDigest = nonPinnedClosed.find((e) => e.source === 'compacted');
    const detailItems = nonPinnedClosed.filter((e) => e.source !== 'compacted');
    const orderedDetails = [...detailItems].sort(
      (a, b) => (a.turnIndex ?? 0) - (b.turnIndex ?? 0),
    );
    const prevParts = existingDigest
      ? existingDigest.content
          .replace(/^Tóm tắt Arc đã đóng:\s*/i, '')
          .replace(/\.$/, '')
          .split(/\s*;\s*/)
          .map((s) => s.trim())
          .filter(Boolean)
      : [];
    const newParts = orderedDetails
      .map((e) => {
        const tag = e.turnIndex !== undefined ? `[T${e.turnIndex + 1}] ` : '';
        const body = trimClean(e.event || e.content || e.title, 76);
        return `${tag}${body}`;
      })
      .filter(Boolean);
    const mergedParts = Array.from(new Set([...prevParts, ...newParts]));
    const selectedParts: string[] = [];
    let accLen = 24;
    for (let idx = mergedParts.length - 1; idx >= 0; idx -= 1) {
      const seg = mergedParts[idx];
      if (
        accLen + seg.length + 2 > MAX_ENTRY_CONTENT_CHARS &&
        selectedParts.length >= 2
      ) {
        break;
      }
      selectedParts.unshift(seg);
      accLen += seg.length + 2;
    }

    const digestContent = trimClean(
      `Tóm tắt Arc đã đóng: ${selectedParts.join('; ')}.`,
      MAX_ENTRY_CONTENT_CHARS,
    );
    const mergedEntities = sanitizeEntityList(
      nonPinnedClosed.flatMap((e) => e.entities || []),
    );
    const mergedWitnesses = sanitizeEntityList(
      nonPinnedClosed.flatMap((e) => e.witnesses || []),
      MAX_WITNESSES_PER_ENTRY,
    );
    const mergedKeywords = Array.from(
      new Set(
        nonPinnedClosed
          .flatMap((e) => e.keywords || [])
          .concat(extractMemoryKeywords(arcName, digestContent, [...mergedEntities, ...mergedWitnesses])),
      ),
    ).slice(0, MAX_KEYWORDS_PER_ENTRY);

    compactedCount += Math.max(0, nonPinnedClosed.length - 1);
    compactedClosedEntries.push(
      sanitizeMemoryEntry(
        {
          id:
            existingDigest?.id ||
            `mem_closed_${normalizeMemoryTextKey(arcName).replace(/\s+/g, '_').slice(0, 24)}_${Date.now()}`,
          title: trimClean(`Tóm tắt Arc: ${arcName}`, MAX_ENTRY_TITLE_CHARS),
          content: digestContent,
          event: digestContent,
          arc: arcName,
          status: 'closed',
          witnesses: mergedWitnesses,
          category: 'timeline',
          pinned: false,
          entities: mergedEntities,
          importance: 2,
          keywords: mergedKeywords,
          source: 'compacted',
          updatedAt: Date.now(),
        },
        knownNames,
      ),
    );
  }

  const finalEntries = [...activeArcEntries, ...compactedClosedEntries];

  // 3. Enforce rolling summary char budget cleanly
  if (nextSummaryContent.length > MAX_ROLLING_SUMMARY_CHARS) {
    // Keep the beginning anchor and the latest section so old + recent arcs remain coherent
    const headLen = Math.floor(MAX_ROLLING_SUMMARY_CHARS * 0.35);
    const tailLen = MAX_ROLLING_SUMMARY_CHARS - headLen - 12;
    const head = trimClean(nextSummaryContent.slice(0, headLen), headLen);
    const tail = nextSummaryContent.slice(-tailLen).trim();
    nextSummaryContent = `${head}\n[...]\n${tail}`;
  }

  // 4. Sanitize, deduplicate (including real-name/stage-name aliases) & enforce character states budget
  const rawStates = Array.isArray(memory.characterStates)
    ? memory.characterStates
    : [];
  const { states: cleanedStates } = cleanAndDeduplicateCharacterStates(
    rawStates,
    { knownValidNames: knownNames },
  );
  const dedupedStates = cleanedStates
    .map((st) => ({
      ...st,
      location: sanitizeMemoryLocation(st.location, 90),
      mood: trimClean(st.mood || '', 72),
      status: trimClean(st.status || '', 140),
    }))
    .sort((a, b) => {
      if (a.isMc !== b.isMc) return a.isMc ? -1 : 1;
      return (b.updatedAt || 0) - (a.updatedAt || 0);
    });
  const nextStates = dedupedStates.slice(0, MAX_CHARACTER_STATES);
  const prunedStates = Math.max(0, rawStates.length - nextStates.length);

  const normalizedJournal = normalizeHierarchicalJournalState(memory);
  const compactShards = Array.isArray(memory.longTermShards)
    ? stripVectorsFromLongTermShards(sanitizeLongTermShardList(memory.longTermShards))
    : [];
  const cleanDossiers = Array.isArray(memory.npcDossiers)
    ? sanitizeDynamicNpcDossierList(memory.npcDossiers)
    : [];
  const nextMemory: MemoryManagerConfig = {
    ...memory,
    entries: finalEntries,
    characterStates: nextStates,
    rollingSummary: {
      ...memory.rollingSummary,
      content: nextSummaryContent,
    },
    ...(normalizedJournal.workingScratchpad
      ? { workingScratchpad: normalizedJournal.workingScratchpad }
      : {}),
    ...(normalizedJournal.workingScratchpadByPage
      ? { workingScratchpadByPage: normalizedJournal.workingScratchpadByPage }
      : {}),
    ...(normalizedJournal.microSummaries
      ? { microSummaries: normalizedJournal.microSummaries }
      : {}),
    ...(normalizedJournal.macroSummaries
      ? { macroSummaries: normalizedJournal.macroSummaries }
      : {}),
    ...(typeof normalizedJournal.journalLastSummarizedPage === 'number'
      ? { journalLastSummarizedPage: normalizedJournal.journalLastSummarizedPage }
      : {}),
    ...(compactShards.length > 0 ? { longTermShards: compactShards } : {}),
    ...(cleanDossiers.length > 0 ? { npcDossiers: cleanDossiers } : {}),
  };

  const afterBytes = estimateMemoryFootprintBytes(nextMemory);
  return {
    memory: nextMemory,
    removedDuplicates,
    compactedCount,
    prunedStates,
    savedBytes: Math.max(0, beforeBytes - afterBytes),
  };
}

export interface RetrievedLongTermMemory {
  entry: MemoryEntry;
  score: number;
  matchedEntities: string[];
}

export function closeMemoryArc(
  memory: MemoryManagerConfig,
  arcName: string,
  knownNames: string[] = [],
): MemoryManagerConfig {
  const targetKey = normalizeMemoryTextKey(normalizeMemoryArcName(arcName));
  const updatedEntries = (memory.entries || []).map((entry) => {
    const entryArcKey = normalizeMemoryTextKey(normalizeMemoryArcName(entry.arc));
    if (entryArcKey !== targetKey) return entry;
    return {
      ...entry,
      arc: normalizeMemoryArcName(entry.arc),
      status: 'closed' as const,
      updatedAt: Date.now(),
    };
  });
  return compactLongTermMemory({ ...memory, entries: updatedEntries }, knownNames).memory;
}

export function reopenMemoryArc(
  memory: MemoryManagerConfig,
  arcName: string,
): MemoryManagerConfig {
  const targetKey = normalizeMemoryTextKey(normalizeMemoryArcName(arcName));
  const updatedEntries = (memory.entries || []).map((entry) => {
    const entryArcKey = normalizeMemoryTextKey(normalizeMemoryArcName(entry.arc));
    if (entryArcKey !== targetKey) return entry;
    return {
      ...entry,
      arc: normalizeMemoryArcName(entry.arc),
      status: 'active' as const,
      updatedAt: Date.now(),
    };
  });
  return { ...memory, entries: updatedEntries };
}

export function retrieveRelevantLongTermMemories(params: {
  memory: MemoryManagerConfig | undefined;
  activeCharacterNames?: string[];
  sceneText?: string;
  locationHints?: string[];
  currentTurnIndex?: number;
  maxEntries?: number;
  includeActiveArcs?: boolean;
}): RetrievedLongTermMemory[] {
  const {
    memory,
    activeCharacterNames = [],
    sceneText = '',
    locationHints = [],
    currentTurnIndex = 0,
    maxEntries = 12,
    includeActiveArcs = true,
  } = params;

  if (!memory || !Array.isArray(memory.entries) || memory.entries.length === 0) {
    return [];
  }

  const activeNameKeys = new Set<string>();
  const activeNormNames: string[] = [];
  for (const name of activeCharacterNames) {
    const clean = (name || '').trim();
    if (clean.length < 2) continue;
    const key = normalizeCharacterKey(clean);
    const norm = normalizeMemoryTextKey(clean);
    if (key) activeNameKeys.add(key);
    if (norm && norm.length >= 2) activeNormNames.push(norm);
  }

  const queryTokens = new Set<string>(
    tokenizeKeywords([sceneText, ...locationHints].join(' ')),
  );

  const scored: RetrievedLongTermMemory[] = [];

  for (const rawEntry of memory.entries) {
    const entry = sanitizeMemoryEntry(rawEntry);
    const isClosed = entry.status === 'closed';
    if (!includeActiveArcs && !isClosed) continue;

    const entryNormText = ` ${normalizeMemoryTextKey(`${entry.arc || ''} ${entry.title} ${entry.content} ${(entry.witnesses || []).join(' ')}`)} `;
    const entryEntityKeys = Array.from(
      new Set(
        [...(entry.entities || []), ...(entry.witnesses || [])]
          .map((e) => normalizeCharacterKey(e))
          .filter(Boolean),
      ),
    );

    const matchedEntities: string[] = [];
    const matchedKeySet = new Set<string>();

    // 1. Direct entity / witness match against characters currently present in the scene
    for (const rawEntity of [
      ...(entry.entities || []),
      ...(entry.witnesses || []),
    ]) {
      const ek = normalizeCharacterKey(rawEntity);
      if (!ek) continue;
      const isDirect =
        activeNameKeys.has(ek) ||
        Array.from(activeNameKeys).some(
          (ak) =>
            ak.length >= 3 &&
            ek.length >= 3 &&
            (ak.startsWith(`${ek} `) || ek.startsWith(`${ak} `)),
        );
      if (isDirect && !matchedKeySet.has(ek)) {
        matchedKeySet.add(ek);
        matchedEntities.push(rawEntity);
      }
    }

    // 2. Active character name appearing in memory title/content/witnesses
    let textEntityHits = 0;
    for (let i = 0; i < activeCharacterNames.length; i += 1) {
      const rawName = activeCharacterNames[i];
      const normName = normalizeMemoryTextKey(rawName);
      const key = normalizeCharacterKey(rawName);
      if (!normName || normName.length < 2 || matchedKeySet.has(key)) continue;
      if (entryNormText.includes(` ${normName} `)) {
        textEntityHits += 1;
        matchedKeySet.add(key);
        matchedEntities.push(rawName);
      }
    }

    // 3. Keyword / location / topic overlap with current scene
    const entryKeywords =
      entry.keywords && entry.keywords.length > 0
        ? entry.keywords
        : tokenizeKeywords(`${entry.arc || ''} ${entry.title} ${entry.content}`);
    let keywordHits = 0;
    for (const kw of entryKeywords) {
      if (queryTokens.has(kw)) keywordHits += 1;
    }

    // Closed Arcs are ONLY injected when matching keywords or characters appear in the current scene
    if (isClosed && matchedEntities.length === 0 && keywordHits === 0) {
      continue;
    }

    // 4. Priority weights: promises/secrets & relationship milestones stay sticky
    const categoryWeight =
      entry.category === 'promise'
        ? 18
        : entry.category === 'relationship'
          ? 15
          : entry.category === 'event'
            ? 10
            : entry.category === 'timeline'
              ? 9
              : 6;
    const importanceWeight =
      entry.importance === 3 ? 16 : entry.importance === 2 ? 8 : 2;
    const pinWeight = entry.pinned ? 42 : 0;

    // 5. Gentle recency bonus so fresh memories remain warm without burying old relevant ones
    let recencyWeight = 4;
    if (typeof entry.turnIndex === 'number' && currentTurnIndex > 0) {
      const dist = Math.max(0, currentTurnIndex - entry.turnIndex);
      recencyWeight = Math.max(0, 12 - Math.min(12, Math.floor(dist / 3)));
    }

    // 6. Active-character + scene-topic/location synergy boost
    const synergyWeight =
      matchedEntities.length > 0 && keywordHits > 0 ? 16 : 0;

    let score =
      Math.min(96, matchedEntities.length * 44) +
      Math.min(48, textEntityHits * 12) +
      Math.min(40, keywordHits * 10) +
      categoryWeight +
      importanceWeight +
      pinWeight +
      recencyWeight +
      synergyWeight;

    // 7. Anti-dilution penalty: if an unpinned entry is explicitly bound to OTHER characters
    // who are NOT in this scene and shares zero scene keywords, push it down so context stays focused.
    if (
      !entry.pinned &&
      activeNameKeys.size > 0 &&
      entryEntityKeys.length > 0 &&
      matchedEntities.length === 0 &&
      keywordHits === 0
    ) {
      score -= 30;
    }

    scored.push({ entry, score, matchedEntities });
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return (b.entry.updatedAt || 0) - (a.entry.updatedAt || 0);
  });

  // Always include top-scoring relevant entries; never allow Closed Arc entries through if unmatched
  const filtered = scored.filter(
    (s, idx) =>
      s.entry.pinned ||
      s.score > 10 ||
      (s.entry.status !== 'closed' && idx < 3),
  );
  if (filtered.length <= maxEntries) {
    return filtered;
  }

  const selected: RetrievedLongTermMemory[] = [];
  const selectedIds = new Set<string>();
  const categoryCounts: Record<string, number> = {};
  const maxPerNonPinnedCategory = Math.max(3, Math.ceil(maxEntries * 0.45));

  for (const item of filtered) {
    if (selected.length >= maxEntries) break;
    const cat = item.entry.category || 'fact';
    const currentCount = categoryCounts[cat] || 0;
    if (!item.entry.pinned && currentCount >= maxPerNonPinnedCategory) {
      continue;
    }
    selected.push(item);
    selectedIds.add(item.entry.id);
    categoryCounts[cat] = currentCount + 1;
  }

  if (selected.length < maxEntries) {
    for (const item of filtered) {
      if (selected.length >= maxEntries) break;
      if (selectedIds.has(item.entry.id)) continue;
      selected.push(item);
      selectedIds.add(item.entry.id);
    }
  }

  return selected;
}

export interface CoreCharacterTraitAnchor {
  name: string;
  role?: string;
  personality?: string;
  relationships?: string;
  locked?: boolean;
}

export function buildActiveArcsPromptBlock(
  memory: MemoryManagerConfig | undefined,
): string {
  if (!memory || !memory.enabled || !Array.isArray(memory.entries)) {
    return '';
  }
  const activeEntries = memory.entries
    .map((e) => sanitizeMemoryEntry(e))
    .filter((e) => e.status !== 'closed');
  if (activeEntries.length === 0) {
    return '';
  }

  const grouped = new Map<string, MemoryEntry[]>();
  for (const entry of activeEntries) {
    const arcName = normalizeMemoryArcName(entry.arc);
    const list = grouped.get(arcName) || [];
    list.push(entry);
    grouped.set(arcName, list);
  }

  const lines: string[] = [
    '[ACTIVE ARCS MEMORY & DANH SÁCH NHÂN CHỨNG (WITNESSES) — GIỮ NGUYÊN 100%]',
    '(Toàn bộ các tuyến truyện đang hoạt động dưới đây được giữ nguyên đầy đủ cùng danh sách nhân chứng có mặt. Đối chiếu BẮT BUỘC trước khi viết thoại hay phản ứng của NPC.)',
  ];

  for (const [arcName, entries] of grouped.entries()) {
    const ordered = [...entries].sort((a, b) => {
      const ta = a.turnIndex ?? Number.MAX_SAFE_INTEGER;
      const tb = b.turnIndex ?? Number.MAX_SAFE_INTEGER;
      if (ta !== tb) return ta - tb;
      return (a.updatedAt || 0) - (b.updatedAt || 0);
    });
    lines.push(`▸ Arc: ${arcName} (Đang mở · ${ordered.length} mốc)`);
    for (const item of ordered) {
      const pageTag =
        typeof item.turnIndex === 'number' ? `[T${item.turnIndex + 1}] ` : '';
      const eventText = trimClean(
        item.event || item.content || item.title,
        MAX_ENTRY_CONTENT_CHARS,
      );
      const witnessList =
        item.witnesses && item.witnesses.length > 0
          ? item.witnesses.join(', ')
          : item.entities && item.entities.length > 0
            ? item.entities.join(', ')
            : 'Chưa ghi nhận rõ';
      lines.push(
        `  - ${pageTag}${item.title}: ${eventText} | witnesses: [${witnessList}]`,
      );
    }
  }

  return lines.join('\n');
}

/**
 * Builds a concise, character-budgeted Long-Term Memory prompt block tailored
 * to the active scene's characters and context (used in both story turn generation
 * and AI turn suggestions).
 */
export function buildLongTermMemoryContextBlock(params: {
  memory: MemoryManagerConfig | undefined;
  activeCharacterNames?: string[];
  sceneText?: string;
  locationHints?: string[];
  currentTurnIndex?: number;
  maxEntries?: number;
  maxChars?: number;
  includeRollingSummary?: boolean;
  includeActiveArcs?: boolean;
  compactMode?: boolean;
  coreCharacterTraits?: CoreCharacterTraitAnchor[];
}): string {
  const {
    memory,
    activeCharacterNames = [],
    sceneText = '',
    locationHints = [],
    currentTurnIndex = 0,
    maxEntries = 18,
    maxChars = 4800,
    includeRollingSummary = true,
    includeActiveArcs = true,
    compactMode = false,
    coreCharacterTraits = [],
  } = params;

  if (!memory || !memory.enabled) return '';

  const sections: string[] = [];
  let usedChars = 0;

  // 1. Compact Rolling Summary (Long-Term Arc)
  const rsText = (memory.rollingSummary?.content || '').trim();
  if (includeRollingSummary && rsText && (currentTurnIndex > 0 || compactMode)) {
    const upTo =
      currentTurnIndex > 0
        ? Math.min(currentTurnIndex, memory.rollingSummary.summarizedUpToTurn || 0)
        : memory.rollingSummary.summarizedUpToTurn || 0;
    const summaryCap = compactMode
      ? Math.min(800, Math.floor(maxChars * 0.44))
      : Math.min(2600, Math.floor(maxChars * 0.48));
    const clippedRs = trimClean(rsText, summaryCap);
    const header = `[TÓM TẮT MẠCH TRUYỆN DÀI HẠN${upTo > 0 ? ` (Lượt 1–${upTo})` : ''}]`;
    const block = `${header}\n${clippedRs}`;
    sections.push(block);
    usedChars += block.length + 2;
  }

  // 2. Concise Core Character Traits & Relationship Anchor for active on-scene characters
  if (!compactMode && coreCharacterTraits.length > 0 && maxChars - usedChars >= 360) {
    const traitLines: string[] = [];
    const traitBudget = Math.min(720, Math.floor((maxChars - usedChars) * 0.3));
    let traitChars = 0;
    for (const item of coreCharacterTraits.slice(0, 6)) {
      const name = trimClean(item.name || '', 42);
      if (!name) continue;
      const details = [
        item.role ? trimClean(item.role, 36) : '',
        item.personality ? `Tính cách: ${trimClean(item.personality, 68)}` : '',
        item.relationships ? `Quan hệ: ${trimClean(item.relationships, 68)}` : '',
      ]
        .filter(Boolean)
        .join(' | ');
      if (!details) continue;
      const lockMark = item.locked ? ' [Khóa]' : '';
      const line = `- ${name}${lockMark}: ${details}`;
      if (traitChars + line.length + 1 > traitBudget && traitLines.length >= 1) {
        break;
      }
      traitLines.push(line);
      traitChars += line.length + 1;
    }
    if (traitLines.length > 0) {
      const block = `[ĐẶC ĐIỂM CỐT LÕI NHÂN VẬT ĐANG TƯƠNG TÁC]\n${traitLines.join('\n')}`;
      sections.push(block);
      usedChars += block.length + 2;
    }
  }

  // 3. Context-Targeted Long-Term Memories (Active Arcs when includeActiveArcs=true, plus keyword-triggered Closed Arcs)
  const retrieved = retrieveRelevantLongTermMemories({
    memory,
    activeCharacterNames,
    sceneText,
    locationHints,
    currentTurnIndex,
    maxEntries,
    includeActiveArcs,
  });

  if (retrieved.length > 0) {
    const remainingBudget = Math.max(260, maxChars - usedChars);
    const header = !includeActiveArcs
      ? '[KÝ ỨC ARC ĐÃ ĐÓNG LIÊN QUAN TỪ KHÓA / NHÂN VẬT HIỆN TẠI]'
      : compactMode
        ? '[TRÍ NHỚ DÀI HẠN LIÊN QUAN CẢNH HIỆN TẠI]'
        : '[TRÍ NHỚ DÀI HẠN LIÊN QUAN NHÂN VẬT & BỐI CẢNH HIỆN TẠI]';
    const guide = compactMode
      ? ''
      : '(Giữ nhất quán lời hứa, bí mật, nhân chứng, mốc quan hệ và hệ quả sự kiện cũ dưới đây; chỉ gợi nhắc tự nhiên khi hợp mạch cảnh hiện tại.)';

    const lines: string[] = [];
    let linesChars = header.length + guide.length + 4;

    for (const { entry, matchedEntities } of retrieved) {
      const catLabel = MEMORY_CATEGORY_LABELS[entry.category] || 'Ký ức';
      const arcLabel = entry.arc ? ` · Arc: ${entry.arc}` : '';
      const closedTag = entry.status === 'closed' ? ' · Đã đóng' : '';
      const pageTag =
        typeof entry.turnIndex === 'number' ? ` · T${entry.turnIndex + 1}` : '';
      const pinTag = entry.pinned ? ' · Ghim' : '';
      const witnessList =
        entry.witnesses && entry.witnesses.length > 0
          ? ` · witnesses: [${entry.witnesses.join(', ')}]`
          : '';
      const entityTag =
        matchedEntities.length > 0
          ? ` · NV: ${matchedEntities.slice(0, 3).join(', ')}`
          : entry.entities && entry.entities.length > 0
            ? ` · NV: ${entry.entities.slice(0, 2).join(', ')}`
            : '';
      const contentCap = compactMode ? 140 : 240;
      const snippet = trimClean(entry.event || entry.content, contentCap);
      const line = `- (${catLabel}${arcLabel}${closedTag}${pageTag}${pinTag}${entityTag}${witnessList}) ${entry.title}: ${snippet}`;
      if (linesChars + line.length + 1 > remainingBudget && lines.length >= 2) {
        break;
      }
      lines.push(line);
      linesChars += line.length + 1;
    }

    if (lines.length > 0) {
      sections.push(
        [header, guide, ...lines].filter(Boolean).join('\n'),
      );
    }
  }

  return sections.join('\n\n');
}

// ============================================================================
// LAYER 1B: REMEMORY (CORE JOURNAL)
// ============================================================================

export const MAX_CORE_JOURNAL_COMPANIONS = 8;
export const MAX_CORE_JOURNAL_PROMISES = 8;
export const MAX_CORE_JOURNAL_EVENTS = 12;

export function createEmptyCoreJournal(): CoreJournalState {
  return {
    companions: [],
    active_promises: [],
    key_events: [],
    lastUpdatedTurn: 0,
    updatedAt: 0,
  };
}

function sanitizeCoreJournalLineList(
  raw: unknown,
  maxItems: number,
  maxChars = 180,
): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    const clean = trimClean(String(item || ''), maxChars);
    if (clean.length < 3) continue;
    const key = normalizeMemoryTextKey(clean);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
    if (out.length >= maxItems) break;
  }
  return out;
}

export function sanitizeCoreJournal(
  raw?: Partial<CoreJournalState> | null,
): CoreJournalState {
  if (!raw || typeof raw !== 'object') {
    return createEmptyCoreJournal();
  }
  return {
    companions: sanitizeCoreJournalLineList(
      raw.companions,
      MAX_CORE_JOURNAL_COMPANIONS,
      140,
    ),
    active_promises: sanitizeCoreJournalLineList(
      raw.active_promises,
      MAX_CORE_JOURNAL_PROMISES,
      170,
    ),
    key_events: sanitizeCoreJournalLineList(
      raw.key_events,
      MAX_CORE_JOURNAL_EVENTS,
      190,
    ),
    lastUpdatedTurn:
      typeof raw.lastUpdatedTurn === 'number' &&
      Number.isFinite(raw.lastUpdatedTurn)
        ? Math.max(0, Math.floor(raw.lastUpdatedTurn))
        : 0,
    updatedAt:
      typeof raw.updatedAt === 'number' && Number.isFinite(raw.updatedAt)
        ? raw.updatedAt
        : 0,
  };
}

export function hasCoreJournalContent(
  journal?: Partial<CoreJournalState> | null,
): boolean {
  if (!journal) return false;
  return Boolean(
    (journal.companions && journal.companions.length > 0) ||
      (journal.active_promises && journal.active_promises.length > 0) ||
      (journal.key_events && journal.key_events.length > 0),
  );
}

export function buildCoreJournalPromptBlock(
  journal?: Partial<CoreJournalState> | null,
): string {
  const clean = sanitizeCoreJournal(journal);
  if (!hasCoreJournalContent(clean)) return '';
  const parts: string[] = [
    '[SỔ TAY REMEMORY CỐT LÕI (CORE JOURNAL — TRÍ NHỚ CHỦ CHỐT TỰ CẬP NHẬT)]',
  ];
  if (clean.companions.length > 0) {
    parts.push(
      `• Nhân vật đồng hành & trạng thái hiện tại:\n${clean.companions
        .map((c) => `  - ${c}`)
        .join('\n')}`,
    );
  }
  if (clean.active_promises.length > 0) {
    parts.push(
      `• Lời hứa, giao kèo & mục tiêu đang mở:\n${clean.active_promises
        .map((p) => `  - ${p}`)
        .join('\n')}`,
    );
  }
  if (clean.key_events.length > 0) {
    parts.push(
      `• Dấu mốc cốt lõi đã diễn ra:\n${clean.key_events
        .map((e) => `  - ${e}`)
        .join('\n')}`,
    );
  }
  return parts.join('\n');
}

// ============================================================================
// LAYER 2: AUTO MEMORY BOOKS (DYNAMIC KEYWORD-TRIGGERED LOREBOOK)
// ============================================================================

export const MAX_AUTO_MEMORY_BOOKS = 120;
export const MAX_BOOK_KEYWORDS = 8;
export const MAX_BOOK_CONTENT_CHARS = 320;

export function sanitizeAutoMemoryBookEntry(
  raw: Partial<AutoMemoryBookEntry> | null | undefined,
  fallbackIdx = 0,
): AutoMemoryBookEntry | null {
  if (!raw || typeof raw !== 'object') return null;
  const content = trimClean(String(raw.content || ''), MAX_BOOK_CONTENT_CHARS);
  if (content.length < 6) return null;

  const rawKeywords = Array.isArray(raw.keywords) ? raw.keywords : [];
  const kwSeen = new Set<string>();
  const keywords: string[] = [];
  for (const kw of rawKeywords) {
    const cleanKw = String(kw || '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 48);
    const norm = normalizeMemoryTextKey(cleanKw);
    if (norm.length < 2 || kwSeen.has(norm)) continue;
    kwSeen.add(norm);
    keywords.push(cleanKw);
    if (keywords.length >= MAX_BOOK_KEYWORDS) break;
  }

  if (keywords.length === 0) {
    for (const tok of tokenizeKeywords(content).slice(0, 5)) {
      if (!kwSeen.has(tok)) {
        kwSeen.add(tok);
        keywords.push(tok);
      }
    }
  }
  if (keywords.length === 0) return null;

  const witnesses = sanitizeEntityList(
    Array.isArray(raw.witnesses) ? raw.witnesses : [],
    MAX_WITNESSES_PER_ENTRY,
  );
  const turnIndex =
    typeof raw.turnIndex === 'number' && Number.isFinite(raw.turnIndex)
      ? Math.max(0, Math.floor(raw.turnIndex))
      : undefined;
  const id =
    String(raw.id || '').trim() ||
    `mbook_${turnIndex ?? fallbackIdx}_${normalizeMemoryTextKey(keywords[0]).slice(0, 18) || fallbackIdx}`;

  return {
    id,
    keywords,
    content,
    ...(witnesses.length ? { witnesses } : {}),
    ...(typeof turnIndex === 'number' ? { turnIndex } : {}),
    updatedAt:
      typeof raw.updatedAt === 'number' && Number.isFinite(raw.updatedAt)
        ? raw.updatedAt
        : Date.now(),
  };
}

export function sanitizeAutoMemoryBooks(
  rawList: unknown,
): AutoMemoryBookEntry[] {
  if (!Array.isArray(rawList)) return [];
  const out: AutoMemoryBookEntry[] = [];
  const seenIds = new Set<string>();
  const seenContentKeys = new Set<string>();
  for (let i = 0; i < rawList.length; i += 1) {
    const item = sanitizeAutoMemoryBookEntry(
      rawList[i] as Partial<AutoMemoryBookEntry>,
      i,
    );
    if (!item) continue;
    const contentKey = normalizeMemoryTextKey(item.content).slice(0, 120);
    if (seenIds.has(item.id) || (contentKey && seenContentKeys.has(contentKey))) {
      continue;
    }
    seenIds.add(item.id);
    if (contentKey) seenContentKeys.add(contentKey);
    out.push(item);
    if (out.length >= MAX_AUTO_MEMORY_BOOKS) break;
  }
  return out;
}

export function mergeAutoMemoryBooks(
  existing: AutoMemoryBookEntry[] | undefined,
  incoming: AutoMemoryBookEntry[] | undefined,
): AutoMemoryBookEntry[] {
  const combined = [...(existing || []), ...(incoming || [])];
  const byKey = new Map<string, AutoMemoryBookEntry>();
  for (let i = 0; i < combined.length; i += 1) {
    const clean = sanitizeAutoMemoryBookEntry(combined[i], i);
    if (!clean) continue;
    const contentKey = normalizeMemoryTextKey(clean.content).slice(0, 96);
    const dedupKey = clean.id.startsWith('mbook_manual_')
      ? clean.id
      : contentKey || clean.id;
    const prev = byKey.get(dedupKey);
    if (!prev) {
      byKey.set(dedupKey, clean);
    } else {
      const mergedKw = Array.from(
        new Set([...prev.keywords, ...clean.keywords]),
      ).slice(0, MAX_BOOK_KEYWORDS);
      const mergedWit = sanitizeEntityList(
        [...(prev.witnesses || []), ...(clean.witnesses || [])],
        MAX_WITNESSES_PER_ENTRY,
      );
      byKey.set(dedupKey, {
        ...prev,
        ...clean,
        keywords: mergedKw,
        ...(mergedWit.length ? { witnesses: mergedWit } : {}),
        updatedAt: Math.max(prev.updatedAt || 0, clean.updatedAt || 0),
      });
    }
  }
  return Array.from(byKey.values())
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
    .slice(0, MAX_AUTO_MEMORY_BOOKS);
}

/**
 * Ultra-lightweight deterministic fallback card extractor when a turn drops outside
 * the 10-turn raw sliding window and AI utility model is skipped or unavailable.
 */
export function extractLocalMemoryBooksFromTurns(options: {
  turns: Turn[];
  fromTurnIndex: number;
  toTurnIndexInclusive: number;
  knownNames?: string[];
}): AutoMemoryBookEntry[] {
  const { turns, fromTurnIndex, toTurnIndexInclusive, knownNames = [] } = options;
  const results: AutoMemoryBookEntry[] = [];
  const safeFrom = Math.max(0, fromTurnIndex);
  const safeTo = Math.min(turns.length - 1, toTurnIndexInclusive);
  for (let i = safeFrom; i <= safeTo; i += 1) {
    const t = turns[i];
    if (!t) continue;
    const rawAssistant = String(t.assistant || '')
      .replace(/<(scene_audit|lk_cot|lk_mind|wave_mind|lk_parallel|wave_parallel|UpdateVariable|mvu_state|lk_choices|visual_memory|story_image_prompts)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const rawUser = String(t.user || '').replace(/\s+/g, ' ').trim();
    if (!rawUser && !rawAssistant) continue;
    const combined = `${rawUser} ${rawAssistant}`.trim();
    const mentioned = detectMentionedEntities(combined, knownNames, 5);
    const capitalizedMatches = combined.match(/\b[\p{Lu}][\p{L}0-9_-]{1,22}(?:\s+[\p{Lu}][\p{L}0-9_-]{1,22}){0,2}\b/gu) || [];
    const candidateKeywords = Array.from(
      new Set([
        ...mentioned,
        ...capitalizedMatches
          .map((s) => s.trim())
          .filter((s) => s.length >= 3 && s.length <= 32),
        ...tokenizeKeywords(rawUser).slice(0, 4),
      ]),
    ).slice(0, MAX_BOOK_KEYWORDS);
    if (!candidateKeywords.length) continue;

    const snippet = trimClean(
      [
        rawUser ? `Hành động: ${trimClean(rawUser, 100)}` : '',
        rawAssistant ? trimClean(rawAssistant, 200) : '',
      ]
        .filter(Boolean)
        .join(' · '),
      MAX_BOOK_CONTENT_CHARS,
    );
    const entry = sanitizeAutoMemoryBookEntry(
      {
        id: `mbook_turn_${i}`,
        keywords: candidateKeywords,
        content: `[Trang ${i + 1}] ${snippet}`,
        witnesses: mentioned,
        turnIndex: i,
        updatedAt: Date.now(),
      },
      i,
    );
    if (entry) results.push(entry);
  }
  return results;
}

export function matchAutoMemoryBooks(
  books: AutoMemoryBookEntry[] | undefined,
  queryText: string,
  maxItems = 6,
): AutoMemoryBookEntry[] {
  const list = Array.isArray(books) ? books : [];
  if (!list.length) return [];
  const normQuery = ` ${normalizeMemoryTextKey(queryText)} `;
  if (normQuery.trim().length < 2) return [];

  const scored: Array<{ entry: AutoMemoryBookEntry; score: number }> = [];
  for (const entry of list) {
    if (!entry || !Array.isArray(entry.keywords) || !entry.content) continue;
    let hits = 0;
    for (const kw of entry.keywords) {
      const normKw = normalizeMemoryTextKey(kw);
      if (normKw.length < 2) continue;
      if (
        normQuery.includes(` ${normKw} `) ||
        (normKw.length >= 4 && normQuery.includes(normKw))
      ) {
        hits += normKw.includes(' ') ? 2 : 1;
      }
    }
    if (hits > 0) {
      const recencyBonus =
        typeof entry.turnIndex === 'number' ? entry.turnIndex * 0.001 : 0;
      scored.push({ entry, score: hits + recencyBonus });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, maxItems)
    .map((s) => s.entry);
}

export function buildAutoMemoryBooksPromptBlock(
  matchedBooks: AutoMemoryBookEntry[],
): string {
  if (!matchedBooks || !matchedBooks.length) return '';
  const lines = matchedBooks.map((b) => {
    const pageTag =
      typeof b.turnIndex === 'number' ? `[Trang ${b.turnIndex + 1}] ` : '';
    const witnessTag =
      b.witnesses && b.witnesses.length > 0
        ? ` (witnesses: [${b.witnesses.join(', ')}])`
        : '';
    return `- [${b.keywords.slice(0, 4).join(', ')}] ${pageTag}${b.content}${witnessTag}`;
  });
  return [
    '[AUTO MEMORY BOOKS — HỒ SƠ KÍCH HOẠT TỪ KHÓA TỪ CÁC LƯỢT CŨ]',
    '(Các thẻ dữ kiện về nhân vật phụ, vật phẩm, địa điểm hoặc bí mật khớp với hành động & bối cảnh hiện tại):',
    ...lines,
  ].join('\n');
}

// ============================================================================
// LAYER 3: BROWSER VECTOR RAG (INDEXEDDB + COSINE SIMILARITY + FALLBACK)
// ============================================================================

export interface VectorMemoryRecord {
  id: string;
  sessionKey: string;
  text: string;
  vector: number[];
  witnesses?: string[];
  turnIndex?: number;
  updatedAt: number;
}

export interface VectorMemorySearchHit {
  id: string;
  text: string;
  score: number;
  source: 'vector' | 'keyword';
  witnesses?: string[];
  turnIndex?: number;
}

const VECTOR_RAG_DB_NAME = 'ark_lite_vector_rag_v1';
const VECTOR_RAG_STORE_NAME = 'vectors';
const LONG_TERM_MEMORIES_STORE_NAME = 'longTermMemories';
const VECTOR_RAG_DB_VERSION = 2;
const MAX_VECTORS_PER_SESSION = 240;
const MAX_LONG_TERM_SHARDS_PER_SESSION = 960;

const memoryFallbackVectorStore = new Map<string, VectorMemoryRecord>();
const memoryFallbackLongTermStore = new Map<string, LongTermMemoryShard>();

export function cosineSimilarity(a: number[], b: number[]): number {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length === 0 || a.length !== b.length) {
    return 0;
  }
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i += 1) {
    const va = a[i];
    const vb = b[i];
    if (!Number.isFinite(va) || !Number.isFinite(vb)) return 0;
    dot += va * vb;
    normA += va * va;
    normB += vb * vb;
  }
  if (normA <= 0 || normB <= 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

export function keywordOverlapScore(queryText: string, docText: string): number {
  const qTokens = tokenizeKeywords(queryText);
  if (!qTokens.length) return 0;
  const normDoc = ` ${normalizeMemoryTextKey(docText)} `;
  if (normDoc.trim().length < 2) return 0;
  const docTokenSet = new Set(tokenizeKeywords(docText));
  let matched = 0;
  for (const tok of qTokens) {
    if (docTokenSet.has(tok) || normDoc.includes(` ${tok} `)) {
      matched += 1;
    }
  }
  if (!matched) return 0;
  const recall = matched / Math.min(qTokens.length, 8);
  const jaccardBonus =
    docTokenSet.size > 0 ? matched / (qTokens.length + docTokenSet.size - matched) : 0;
  return Math.min(1, recall * 0.78 + jaccardBonus * 0.22);
}

function openVectorRagDatabase(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(VECTOR_RAG_DB_NAME, VECTOR_RAG_DB_VERSION);
      req.onupgradeneeded = () => {
        try {
          const db = req.result;
          if (!db.objectStoreNames.contains(VECTOR_RAG_STORE_NAME)) {
            const store = db.createObjectStore(VECTOR_RAG_STORE_NAME, {
              keyPath: 'id',
            });
            store.createIndex('sessionKey', 'sessionKey', { unique: false });
          }
          if (!db.objectStoreNames.contains(LONG_TERM_MEMORIES_STORE_NAME)) {
            const ltStore = db.createObjectStore(LONG_TERM_MEMORIES_STORE_NAME, {
              keyPath: 'id',
            });
            ltStore.createIndex('sessionId', 'sessionId', { unique: false });
            ltStore.createIndex('session_page', ['sessionId', 'pageNumber'], {
              unique: false,
            });
          }
        } catch {
          // Keep upgrade non-fatal and preserve existing stores
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        try {
          db.onversionchange = () => {
            try {
              db.close();
            } catch {
              // ignore close errors
            }
          };
        } catch {
          // ignore
        }
        resolve(db);
      };
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function getSessionVectorMemoryRecords(
  sessionKey: string,
): Promise<VectorMemoryRecord[]> {
  const cleanSession = String(sessionKey || '').trim();
  if (!cleanSession) return [];

  const db = await openVectorRagDatabase();
  if (!db) {
    return Array.from(memoryFallbackVectorStore.values()).filter(
      (r) => r.sessionKey === cleanSession,
    );
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(VECTOR_RAG_STORE_NAME, 'readonly');
      const store = tx.objectStore(VECTOR_RAG_STORE_NAME);
      const index = store.index('sessionKey');
      const req = index.getAll(cleanSession);
      req.onsuccess = () => {
        const rows = Array.isArray(req.result)
          ? (req.result as VectorMemoryRecord[])
          : [];
        resolve(rows);
      };
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

export async function upsertVectorMemoryRecords(
  records: VectorMemoryRecord[],
): Promise<void> {
  const valid = (records || []).filter(
    (r) => r && r.id && r.sessionKey && r.text && r.text.trim().length >= 8,
  );
  if (!valid.length) return;

  for (const rec of valid) {
    memoryFallbackVectorStore.set(rec.id, rec);
  }

  const db = await openVectorRagDatabase();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(VECTOR_RAG_STORE_NAME, 'readwrite');
      const store = tx.objectStore(VECTOR_RAG_STORE_NAME);
      for (const rec of valid) {
        store.put(rec);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });

  // Keep per-session IndexedDB storage compact for mobile devices
  try {
    const sessionKey = valid[0].sessionKey;
    const allForSession = await getSessionVectorMemoryRecords(sessionKey);
    if (allForSession.length > MAX_VECTORS_PER_SESSION) {
      const sorted = [...allForSession].sort(
        (a, b) => (b.updatedAt || 0) - (a.updatedAt || 0),
      );
      const toDelete = sorted.slice(MAX_VECTORS_PER_SESSION);
      const tx = db.transaction(VECTOR_RAG_STORE_NAME, 'readwrite');
      const store = tx.objectStore(VECTOR_RAG_STORE_NAME);
      for (const oldRec of toDelete) {
        store.delete(oldRec.id);
        memoryFallbackVectorStore.delete(oldRec.id);
      }
    }
  } catch {
    // ignore cleanup failure
  }
}

export function searchVectorMemoriesLocally(options: {
  records: VectorMemoryRecord[];
  queryVector?: number[] | null;
  queryText: string;
  minCosine?: number;
  topK?: number;
}): VectorMemorySearchHit[] {
  const {
    records,
    queryVector,
    queryText,
    minCosine = 0.65,
    topK = 3,
  } = options;
  if (!records || !records.length) return [];

  const qVec = Array.isArray(queryVector) ? queryVector : [];
  if (qVec.length > 0) {
    const vectorHits: VectorMemorySearchHit[] = [];
    for (const rec of records) {
      if (!Array.isArray(rec.vector) || rec.vector.length !== qVec.length) {
        continue;
      }
      const sim = cosineSimilarity(qVec, rec.vector);
      if (sim >= minCosine) {
        vectorHits.push({
          id: rec.id,
          text: rec.text,
          score: sim,
          source: 'vector',
          witnesses: rec.witnesses,
          turnIndex: rec.turnIndex,
        });
      }
    }
    if (vectorHits.length > 0) {
      return vectorHits.sort((a, b) => b.score - a.score).slice(0, topK);
    }
  }

  // Graceful lightweight TypeScript keyword-overlap fallback when embedContent is unavailable or empty
  const kwHits: VectorMemorySearchHit[] = [];
  for (const rec of records) {
    const score = keywordOverlapScore(queryText, rec.text);
    if (score >= 0.24) {
      kwHits.push({
        id: rec.id,
        text: rec.text,
        score,
        source: 'keyword',
        witnesses: rec.witnesses,
        turnIndex: rec.turnIndex,
      });
    }
  }
  return kwHits.sort((a, b) => b.score - a.score).slice(0, topK);
}

export function buildVectorRagPromptBlock(
  hits: VectorMemorySearchHit[],
  options?: { maxItems?: number; extendedVrMode?: boolean },
): string {
  if (!hits || !hits.length) return '';
  const maxItems = options?.maxItems ?? (options?.extendedVrMode ? 6 : 3);
  const lines = hits.slice(0, maxItems).map((h, idx) => {
    const pageTag =
      typeof h.turnIndex === 'number' ? `[Trang ${h.turnIndex + 1}] ` : '';
    const witnessTag =
      h.witnesses && h.witnesses.length > 0
        ? ` · witnesses: [${h.witnesses.join(', ')}]`
        : '';
    const pct = Math.round(h.score * 100);
    const kind = h.source === 'vector' ? `Ngữ nghĩa ${pct}%` : `Khớp khóa ${pct}%`;
    return `${idx + 1}. (${kind}) ${pageTag}${trimClean(h.text, options?.extendedVrMode ? 420 : 280)}${witnessTag}`;
  });
  return [
    `[KÝ ỨC NGỮ NGHĨA DÀI HẠN ĐƯỢC TRUY XUẤT (BROWSER VECTOR RAG · TOP ${maxItems}${options?.extendedVrMode ? ' · VRMMO x2' : ''})]`,
    '(Các sự kiện cũ nhất có liên quan trực tiếp tới hành động/câu hỏi hiện tại):',
    ...lines,
  ].join('\n');
}

// ============================================================================
// TIER 1 & 2: WORKING SCRATCHPAD & HIERARCHICAL ROLLING JOURNAL (5 -> 25 PAGES)
// ============================================================================

export const WORKING_SCRATCHPAD_MAX_NPCS = 12;
export const WORKING_SCRATCHPAD_MAX_ITEMS = 8;
export const WORKING_SCRATCHPAD_MAX_PROMISES = 6;
export const MAX_SCRATCHPAD_SNAPSHOT_PAGES = 80;
export const MICRO_JOURNAL_BATCH_PAGES = 5;
export const MACRO_JOURNAL_MERGE_BATCH = 5; // 5 micro batches = 25 pages / chapter
export const MAX_JOURNAL_PROMPT_CHARS = 24000; // Generous budget preserving full 25-page chapters & 400–550 char/page 3-beat micro journal entries

export function createEmptyWorkingScratchpad(
  lastTurnNumber = 0,
): WorkingScratchpadState {
  return {
    mcLocationAndStatus: '',
    immediateGoal: '',
    presentNpcs: [],
    activeItems: [],
    activePromises: [],
    lastTurnNumber: Math.max(0, Math.floor(lastTurnNumber || 0)),
    updatedAt: 0,
  };
}

function sanitizeScratchpadShortList(
  raw: unknown,
  maxItems: number,
  maxChars = 110,
): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    const clean = trimClean(String(item || ''), maxChars);
    if (clean.length < 2) continue;
    const key = normalizeMemoryTextKey(clean);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
    if (out.length >= maxItems) break;
  }
  return out;
}

const VIETNAMESE_NPC_PRONOUN_TITLE_STOPWORDS = new Set([
  // Exact user-specified Vietnamese pronouns & titles
  'ngai',
  'ta',
  'nguoi',
  'han',
  'nang',
  'chang',
  'thiep',
  'lao',
  'ga',
  'a',
  'ten',
  'ke',
  'be ha',
  'nu hoang',
  'thuyen truong',
  'do doc',
  'phu quan',
  'ba xa',
  'qua than',
  'than qua',
  // Close standalone pronouns, honorifics & generic role titles
  'ngai ay',
  'han ta',
  'nang ta',
  'chang ta',
  'ga ta',
  'a ta',
  'lao ta',
  'lao gia',
  'lao ba',
  'lao nhan',
  'ong lao',
  'ba lao',
  'ten nay',
  'ten do',
  'ten kia',
  'ke nay',
  'ke do',
  'ke kia',
  'ke dich',
  'dich nhan',
  'ke la',
  'nguoi la',
  'chung ta',
  'chung toi',
  'cac nguoi',
  'bon ho',
  'bon chung',
  'bon han',
  'dam nguoi',
  'ca bang',
  'tat ca',
  'pho thuyen truong',
  'pho do doc',
  'thuy su do doc',
  'duc vua',
  'nha vua',
  'vua',
  'quoc vuong',
  'hoang de',
  'hoang hau',
  'hoang tu',
  'cong chua',
  'thai tu',
  'vuong gia',
  'dai nhan',
  'chu nhan',
  'ong xa',
  'vo yeu',
  'chong yeu',
  'tram',
  'bon toa',
  'bon vuong',
  'bon cung',
  'tai ha',
  'cac ha',
  'vi nay',
  'vi kia',
  'vi ay',
  'su phu',
  'su huynh',
  'su ty',
  'su de',
  'su muoi',
  'tien boi',
  'hau boi',
  'truong lao',
  'tong chu',
  'bang chu',
  'gia chu',
  'mon chu',
  'thanh chu',
  'quan gia',
  'chuong quy',
  'bac si',
  'hoa tieu',
  'kiem si',
  'dau bep',
  'xa thu',
  'nhac cong',
  'tho dong tau',
  'lai tau',
  'hai tac',
  'hai quan',
  'tuong quan',
  'dai tuong',
  'nguyen soai',
  'thu linh',
  'thuy thu',
  'thuyen vien',
  'dong doi',
  'linh gac',
  'thi ve',
  'ho ve',
  'thieu gia',
  'tieu thu',
  'cong tu',
  'co nuong',
  'thieu nien',
  'thieu nu',
  'co gai',
  'chang trai',
  'nguoi dan ong',
  'nguoi phu nu',
]);

const GENERIC_NON_NPC_KEYS = new Set([
  ...VIETNAMESE_NPC_PRONOUN_TITLE_STOPWORDS,
  'main',
  'mc',
  'nvc',
  'nhan vat chinh',
  'nguoi choi',
  'player',
  'toi',
  'minh',
  'co',
  'anh',
  'chi',
  'em',
  'ong',
  'ba',
  'cau',
  'y',
  'no',
  'ho',
  'ca nhom',
  'moi nguoi',
  'khong co',
  'khong ro',
  'chua ro',
  'chua ghi nhan',
  'tinh hinh hien tai',
  'hinh hien tai',
  'trang thai hien tai',
  'tinh trang hien tai',
  'hau dai',
  'thong so',
  'none',
  'null',
  'unknown',
]);

const NON_NPC_SINGLE_WORDS = new Set([
  'ngai', 'ta', 'nguoi', 'han', 'nang', 'chang', 'thiep', 'lao', 'ga', 'a', 'ten', 'ke',
  'bien', 'troi', 'dem', 'sang', 'chieu', 'trua', 'toi', 'gio', 'mua',
  'tau', 'thuyen', 'dao', 'phong', 'cua', 'ban', 'ghe', 'duong', 'nha', 'rung',
  'nui', 'song', 'kiem', 'sung', 'tien', 'vang', 'ruou', 'tra', 'nuoc',
  'lua', 'khoi', 'may', 'suong', 'anh', 'mat', 'tay', 'chan', 'dau', 'long',
  'tim', 'mau', 'hoi', 'tieng', 'am', 'mui', 'vi', 'sac', 'canh', 'vat',
  'chuyen', 'viec', 'luc', 'khi', 'sau', 'truoc', 'giua', 'ben', 'trong', 'ngoai',
  'tren', 'duoi', 'tat', 'moi', 'ca', 'chi', 'van', 'deu', 'cung', 'dang', 'vua',
  'sap', 'lai', 'thay', 'nghe', 'nhin', 'bong', 'chot', 'bat', 'ngay', 'lap', 'tuc',
  'nhung', 'tuy', 'neu', 'boi', 'vi', 'cho', 'de', 'voi', 'cua', 'tai', 'tu', 'den',
  'qua', 'ra', 'vao', 'len', 'xuong', 'di', 've', 'con', 'khong', 'chua', 'da', 'se',
  'dam', 'bon', 'nhom', 'doi', 'bang', 'phe', 'quan', 'linh',
  'trang', 'chuong', 'luot', 'the', 'gioi', 'tang', 'game', 'he', 'thong', 'nhiem',
  'hoang', 'cung', 'dien', 'quang', 'truong', 'vuong', 'quoc', 'hai', 'bo',
  'chinh', 'phu', 'tan', 'dai', 'sanh', 'boong', 'cang', 'thanh', 'lang',
  'tong', 'mon', 'phai', 'hoi', 'toc', 'gia', 'haki', 'beli', 'berry', 'berries',
  'sunny', 'thousand', 'merry', 'grand', 'line', 'new', 'world', 'red', 'blue',
  'super', 'yohohoho', 'shishishi', 'zehahaha', 'gurarara', 'worororo', 'mamamama',
  'dereshishi', 'fufufu', 'kishishishi', 'hahaha', 'hehehe', 'hihi', 'haha',
  // Common Vietnamese interjections, adjectives, nouns & non-person One Piece/fantasy terms
  'oi', 'um', 'cha', 'khoan', 'nay', 'nao', 'thoi', 'vang', 'dung', 'sai', 'hay',
  'mau', 'nhanh', 'cuu', 'tuyet', 'that', 'sao', 'gi', 'day', 'nua', 'roi', 'xong',
  'chao', 'tam', 'cam', 'xin', 'vui', 'buon', 'khoe', 'giong', 'khuon', 'co', 'suc',
  'khoanh', 'khac', 'su', 'niem', 'noi', 'mot', 'chin', 'muoi', 'tram', 'nghin',
  'ngan', 'trieu', 'ty', 'chuc', 'vai', 'nhieu', 'it', 'het', 'xem', 'biet', 'hieu',
  'nghi', 'tin', 'yeu', 'ghet', 'so', 'lo', 'giu', 'quen', 'nho', 'xanh', 'hong',
  'nau', 'xam', 'bac', 'sat', 'thep', 'go', 'giay', 'ao', 'mu', 'non', 'dep', 'nhan',
  'vong', 'tui', 'hop', 'ruong', 'chia', 'khoa', 'sach', 'thu', 'tranh', 'nen',
  'giuong', 'gac', 'san', 'vuon', 'cong', 'tuong', 'cot', 'cau', 'bai', 'vinh',
  'vuc', 'hang', 'dong', 'thac', 'suoi', 'dat', 'cat', 'bui', 'bun', 'tuyet', 'sam',
  'set', 'chop', 'bao', 'cola', 'poneglyph', 'poseidon', 'pluton', 'uranus', 'ryugu',
  'gyoncorde', 'sabaody', 'marineford', 'alabasta', 'dressrosa', 'wano', 'skypiea',
  'elbaf', 'water', 'enies', 'lobby', 'impel', 'down', 'mary', 'geoise', 'punk',
  'hazard', 'logia', 'paramecia', 'zoan', 'gomu', 'mero', 'ope', 'gura', 'yami',
  'pika', 'magu', 'hie', 'mera', 'soru', 'geppo', 'tekkai', 'shigan', 'rankyaku',
  'vivre', 'card', 'log', 'pose', 'eternal', 'mushi', 'buster', 'call',
]);

const NON_NPC_GROUP_OR_PLACE_RE =
  /^(?:tình\s*hình\s*hiện\s*tại|hình\s*hiện\s*tại|trạng\s*thái\s*hiện\s*tại|tình\s*trạng\s*hiện\s*tại|băng|đảo|quần\s*đảo|vương\s*quốc|vương\s*đô|kinh\s*đô|thủ\s*đô|đế\s*quốc|liên\s*bang|hải\s*quân|chính\s*phủ|thế\s*giới|tân\s*thế\s*giới|đại\s*hải\s*trình|hồng\s*thổ|hoàng\s*cung|long\s*cung|cung\s*điện|đại\s*sảnh|quảng\s*trường|rừng\s*hải\s*dương|con\s*tàu|chiếc\s*tàu|boong\s*tàu|chiến\s*hạm|thuyền\s*chiến|tổng\s*bộ|thánh\s*địa|tông\s*môn|bang\s*hội|công\s*hội|hiệp\s*hội|tổ\s*đội|nhóm|gia\s*tộc|bộ\s*tộc|tộc|làng|thành\s*phố|thành\s*trì|khu\s*vực|phòng|căn\s*phòng|quán|tửu\s*lâu|khách\s*điếm|nhà\s*hàng|bến\s*cảng|biển|đông\s*hải|tây\s*hải|nam\s*hải|bắc\s*hải|đại\s*dương|trái\s*ác\s*quỷ|mũ\s*rơm|thất\s*vũ\s*hải|tứ\s*hoàng|ngũ\s*lão\s*tinh|thiên\s*long\s*nhân|quân\s*cách\s*mạng|haki|lục\s*thức|hải\s*lâu\s*thạch|vũ\s*khí\s*cổ\s*đại|hệ\s*(?:logia|paramecia|zoan|thống)|bảng\s*(?:trạng\s*thái|thông\s*số|xếp\s*hạng)|hậu\s*đài|nhiệm\s*vụ|kỹ\s*năng|công\s*pháp|pháp\s*bảo|đan\s*dược|linh\s*thạch|ngân\s*lượng|phó\s*bản|bí\s*cảnh|cảnh\s*giới|khởi\s*điểm|cắt\s*cảnh|chuyển\s*cảnh|vĩ\s*thanh|ngoại\s*cảnh|tuyến\s*npc|cửu\s*xà|amazon\s*lily|thousand\s*sunny|going\s*merry|grand\s*line|red\s*line|mary\s*geoise|enies\s*lobby|impel\s*down|punk\s*hazard|whole\s*cake|laugh\s*tale|den\s*den\s*mushi|vivre\s*card|log\s*pose|eternal\s*pose|gomu\s*gomu|mero\s*mero|ope\s*ope|gura\s*gura|yami\s*yami|pika\s*pika|magu\s*magu|hie\s*hie|mera\s*mera|coup\s*de)\b/iu;

const NON_NPC_PLACE_OR_THING_SUFFIX_RE =
  /\s+(?:đảo|quốc|thành|làng|cung|điện|sảnh|cảng|biển|rừng|núi|sông|hồ|tháp|lâu|quán|phòng|đoàn|băng|hội|tông|môn|phái|tộc|quân|phủ|đài|viện|đường|phố|quận|huyện|tỉnh|châu|lục|cảnh|giới|trình|tàu|thuyền|kiếm|đao|thương|súng|trượng|giáp|đan|thạch|thẻ|bài|kinh|quyết|chưởng|quyền|trận|thức|pháp|quỷ|haki)$/iu;

const NPC_HONORIFIC_TITLE_PREFIX_RE =
  /^(?:đức\s+vua|nhà\s+vua|vua|quốc\s+vương|bệ\s+hạ|nữ\s+hoàng|hoàng\s+đế|hoàng\s+hậu|hoàng\s+tử|công\s+chúa|thuyền\s+trưởng|phó\s+thuyền\s+trưởng|bác\s+sĩ|hoa\s+tiêu|kiếm\s+sĩ|đầu\s+bếp|xạ\s+thủ|thợ\s+đóng\s+tàu|nhạc\s+công|lái\s+tàu|đô\s+đốc|phó\s+đô\s+đốc|thủy\s+sư\s+đô\s+đốc|đại\s+tướng|tướng\s+quân|trưởng\s+lão|tông\s+chủ|bang\s+chủ|sư\s+phụ|sư\s+huynh|sư\s+tỷ|tiền\s+bối|phu\s+quân|bà\s+xã|ngài|tên|kẻ|gã|ả|lão|chàng|nàng|hắn|ông|bà|anh|chị|cô|cậu|chú|bác)\s+/iu;

const MVU_META_MAP_KEYS = new Set([
  'count', 'total', 'summary', 'updatedat', 'note', 'notes', 'status', 'active',
  'label', 'title', 'description', 'version', 'id', 'type', 'max', 'min', 'current',
]);

function isCleanNameString(raw: unknown): raw is string {
  if (typeof raw !== 'string') return false;
  const t = raw.replace(/\s+/g, ' ').trim();
  if (t.length < 2 || t.length > 52) return false;
  if (/^\d+$/.test(t)) return false;
  const k = normalizeMemoryTextKey(t);
  if (!k || k.length < 2) return false;
  if (GENERIC_NON_NPC_KEYS.has(k) || MVU_META_MAP_KEYS.has(k.replace(/\s+/g, ''))) {
    return false;
  }
  return true;
}

/**
 * Extracts the Main Character's name from `mvu_state` across supported world schemas (English & Vietnamese keys).
 */
export function extractMcNameFromMvuState(mvuState: unknown): string {
  if (!mvuState || typeof mvuState !== 'object') return '';
  const root = mvuState as Record<string, unknown>;
  const containers: Array<Record<string, unknown>> = [root];

  const prioritySubKeys = new Set([
    'player',
    'mc',
    'character',
    'protagonist',
    'hero',
    'vitals',
    'profile',
    'info',
    'status',
    'characterprofile',
    'characterinfo',
    'mcprofile',
    'playerstatus',
    'nhanvat',
    'nhanvatchinh',
    'hoso',
    'thongtin',
    'thongtinnhanvat',
    'trangthai',
    'banthan',
    'eidolonvrmmo',
    'realworldsim',
    'differentlife',
    'xianxia',
    'apocalypse',
    'kairostudio',
    'qidian',
    'onepiece',
    'worldstate',
  ]);
  const nonMcSubKeyRe =
    /^(?:companions?|party|crew|crewmembers?|dongdoi|npcs?|npclist|relationships?|quanhe|affection|haocam|harem|allies|friends?|enemies|factions?|quests?|inventory|items?|skills?|world|map|locations?)$/i;

  for (const [k, v] of Object.entries(root)) {
    if (!v || typeof v !== 'object' || Array.isArray(v)) continue;
    const compact = normalizeMemoryTextKey(k).replace(/\s+/g, '');
    if (prioritySubKeys.has(compact)) {
      containers.push(v as Record<string, unknown>);
    }
  }
  // Secondary scan of other top-level nested objects (excluding NPC/companion/inventory boxes)
  for (const [k, v] of Object.entries(root)) {
    if (!v || typeof v !== 'object' || Array.isArray(v)) continue;
    const compact = normalizeMemoryTextKey(k).replace(/\s+/g, '');
    if (prioritySubKeys.has(compact) || nonMcSubKeyRe.test(compact)) continue;
    containers.push(v as Record<string, unknown>);
  }

  const nameKeySet = new Set([
    'mcname',
    'playername',
    'protagonistname',
    'charactername',
    'tennhanvat',
    'tennhanvatchinh',
    'hoten',
    'tenmc',
    'tennguoichoi',
    'name',
    'ten',
    'ign',
  ]);
  for (const box of containers) {
    for (const [k, val] of Object.entries(box)) {
      const compactKey = normalizeMemoryTextKey(k).replace(/\s+/g, '');
      if (!nameKeySet.has(compactKey)) continue;
      if (isCleanNameString(val)) {
        return val.trim();
      }
    }
  }
  return '';
}

function collectNamesFromUnknownCollection(raw: unknown, out: string[]): void {
  if (!raw) return;
  if (typeof raw === 'string') {
    for (const part of raw.split(/[,;•|/\n]+/)) {
      const clean = part.replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
      if (isCleanNameString(clean)) out.push(clean);
    }
    return;
  }
  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (typeof item === 'string') {
        const clean = item.replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
        if (isCleanNameString(clean)) out.push(clean);
      } else if (item && typeof item === 'object') {
        const obj = item as Record<string, unknown>;
        for (const k of ['name', 'ten', 'characterName', 'npcName', 'title', 'label']) {
          if (isCleanNameString(obj[k])) {
            out.push(String(obj[k]).trim());
            break;
          }
        }
      }
    }
    return;
  }
  if (typeof raw === 'object') {
    for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
      const compactKey = k.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (MVU_META_MAP_KEYS.has(compactKey)) continue;
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        const obj = v as Record<string, unknown>;
        const explicitName = obj.name ?? obj.ten ?? obj.characterName ?? obj.npcName;
        if (isCleanNameString(explicitName)) {
          out.push(String(explicitName).trim());
          continue;
        }
      }
      const cleanKey = k.replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
      if (isCleanNameString(cleanKey)) {
        out.push(cleanKey);
      }
    }
  }
}

/**
 * Extracts companion / crew / NPC / relationship names from `mvu_state`.
 */
export function extractNpcNamesFromMvuState(mvuState: unknown): string[] {
  if (!mvuState || typeof mvuState !== 'object') return [];
  const root = mvuState as Record<string, unknown>;
  const containers: Array<Record<string, unknown>> = [root];
  for (const val of Object.values(root)) {
    if (val && typeof val === 'object' && !Array.isArray(val)) {
      containers.push(val as Record<string, unknown>);
    }
  }
  const npcFieldRe =
    /^(?:companions?|party|crew|crewmembers?|dongdoi|npcs?|npclist|relationships?|quanhe|affection|haocam|harem|allies|friends?|characters?|team|guildmembers?|bonds?|social|contacts?|members?|nakama|thuyenvien|bandonghanh|danhsachnpc|nhanvat)$/i;
  const collected: string[] = [];
  for (const box of containers) {
    for (const [key, val] of Object.entries(box)) {
      const compact = key.replace(/[^a-zA-Z0-9]/g, '');
      if (npcFieldRe.test(compact)) {
        collectNamesFromUnknownCollection(val, collected);
      }
    }
  }
  return sanitizeEntityList(collected, 48);
}

/**
 * Extracts inventory / equipment / weapon / treasure item names from `mvu_state`.
 */
export function extractInventoryItemNamesFromMvuState(mvuState: unknown): string[] {
  if (!mvuState || typeof mvuState !== 'object') return [];
  const root = mvuState as Record<string, unknown>;
  const containers: Array<Record<string, unknown>> = [root];
  for (const val of Object.values(root)) {
    if (val && typeof val === 'object' && !Array.isArray(val)) {
      containers.push(val as Record<string, unknown>);
    }
  }
  const itemFieldRe =
    /^(?:inventory|items?|equipment|trangbi|vatpham|weapons?|vukhi|bag|tuido|artifacts?|phapbao|treasures?|bauvat|devilfruit|traiacquy|accessories|gear|loot|storage|khodo|consumables|potions|danduoc|tools|relics|cards)$/i;
  const collected: string[] = [];
  for (const box of containers) {
    for (const [key, val] of Object.entries(box)) {
      const compact = key.replace(/[^a-zA-Z0-9]/g, '');
      if (itemFieldRe.test(compact)) {
        collectNamesFromUnknownCollection(val, collected);
      }
    }
  }
  return sanitizeScratchpadItemList(collected, { maxItems: 48 });
}

function buildMcExclusionKeySet(options?: {
  mcName?: string;
  mvuState?: unknown;
  extraAliases?: string[];
}): Set<string> {
  const keys = new Set<string>(GENERIC_NON_NPC_KEYS);
  const rawNames = [
    options?.mcName || '',
    extractMcNameFromMvuState(options?.mvuState),
    ...(options?.extraAliases || []),
  ];
  for (const raw of rawNames) {
    const clean = String(raw || '').replace(/\([^)]*\)/g, '').trim();
    if (!clean) continue;
    const norm = normalizeMemoryTextKey(clean);
    if (norm) keys.add(norm);
    const charKey = normalizeCharacterKey(clean);
    if (charKey) keys.add(charKey);
  }
  return keys;
}

/**
 * Filters a candidate NPC list to strictly exclude the Main Character (MC) and generic labels.
 */
export function filterScratchpadPresentNpcs(
  rawNpcs: unknown,
  options?: {
    mcName?: string;
    mvuState?: unknown;
    extraAliases?: string[];
    maxItems?: number;
  },
): string[] {
  if (!Array.isArray(rawNpcs)) return [];
  const mcKeys = buildMcExclusionKeySet(options);
  const maxItems = options?.maxItems ?? WORKING_SCRATCHPAD_MAX_NPCS;
  const prelim: Array<{ name: string; norm: string; charKey: string; tokens: string[] }> = [];
  const seen = new Set<string>();
  for (const item of rawNpcs) {
    let clean = trimClean(
      String(item || '')
        .replace(/^[-•*]\s*/, '')
        .replace(/\([^)]*\)/g, '')
        .replace(/[*_`]+/g, '')
        .trim(),
      72,
    );
    if (clean.length < 2) continue;
    const rawNorm = normalizeMemoryTextKey(clean);
    const rawCharKey = normalizeCharacterKey(clean);
    if (!rawNorm || !rawCharKey) continue;
    // Block standalone pronouns & titles BEFORE stripping honorific prefixes (e.g. "Bà Xã", "Nữ Hoàng", "Bệ Hạ", "Ngài")
    if (mcKeys.has(rawNorm) || mcKeys.has(rawCharKey)) continue;
    if (NON_NPC_GROUP_OR_PLACE_RE.test(clean)) continue;

    const strippedTitle = clean.replace(NPC_HONORIFIC_TITLE_PREFIX_RE, '').trim();
    if (strippedTitle.length >= 2 && /^\p{Lu}/u.test(strippedTitle)) {
      clean = strippedTitle;
    }
    const norm = normalizeMemoryTextKey(clean);
    const charKey = normalizeCharacterKey(clean);
    if (!norm || !charKey) continue;
    if (mcKeys.has(norm) || mcKeys.has(charKey)) continue;
    if (NON_NPC_GROUP_OR_PLACE_RE.test(clean)) continue;
    const tokens = norm.split(' ').filter(Boolean);
    if (tokens.length === 1 && NON_NPC_SINGLE_WORDS.has(tokens[0])) continue;
    if (
      tokens.length >= 2 &&
      tokens.every(
        (t) =>
          NON_NPC_SINGLE_WORDS.has(t) ||
          COMMON_CAPITALIZED_STARTERS.has(t) ||
          STOP_WORDS.has(t) ||
          VIETNAMESE_NPC_PRONOUN_TITLE_STOPWORDS.has(t),
      )
    ) {
      continue;
    }
    if (seen.has(norm) || seen.has(charKey)) continue;
    seen.add(norm);
    seen.add(charKey);
    prelim.push({ name: clean, norm, charKey, tokens });
  }

  // Deduplicate single-word short aliases when a multi-word full name containing that exact token exists
  // (e.g. keep "Nico Robin" instead of emitting both "Nico Robin" and "Robin", while never collapsing "Jin" with "Jinbe")
  const multiWordTokenSets = prelim
    .filter((p) => p.tokens.length >= 2)
    .map((p) => new Set(p.tokens));

  const out: string[] = [];
  for (const entry of prelim) {
    if (
      entry.tokens.length === 1 &&
      multiWordTokenSets.some((tokSet) => tokSet.has(entry.tokens[0]))
    ) {
      continue;
    }
    out.push(entry.name);
    if (out.length >= maxItems) break;
  }
  return out;
}

const SCRATCHPAD_ITEM_NOISE_RE =
  /^(?:mang\s+(?:ra|theo|lại|vào|đi|đến|tới)|bật\s+(?:dậy|cười|khóc|lên|ra|người|lùi|mở)|cầm\s+(?:một\s+)?(?:chén|ly|cốc|tách|bát|đĩa|miếng|bàn\s*tay|tay)|nắm\s+(?:chặt|lấy|tay|bàn\s*tay)|rút\s+(?:lui|về|ra\s*khỏi|tay|chân)|mở\s+(?:miệng|mắt|cửa|rộng|lời|đầu)|đóng\s+(?:cửa|mắt)|đeo\s+(?:bám|đuổi)|nhận\s+(?:ra|thấy|xét|định|lời|biết)|sử\s*dụng\s+(?:sức|lực|giọng|ánh\s*mắt)|trao\s+(?:đổi\s+(?:ánh\s*mắt|vài\s*câu|lời)|ánh\s*nhìn)|không\s+có(?:\s+biến\s+động)?|chưa\s+có|trống|none|null|n\/a)\b/iu;

const SCRATCHPAD_ITEM_BANNED_BODY_OR_FOOD_RE =
  /\b(?:chén\s*rượu|ly\s*rượu|cốc\s*rượu|tách\s*trà|chén\s*trà|cốc\s*nước|ly\s*nước|bát\s*cơm|đĩa\s*thức\s*ăn|miếng\s*thịt|sự\s*nghiêm\s*túc|sự\s*bình\s*tĩnh|sự\s*im\s*lặng|sự\s*chú\s*ý|hơi\s*thở|ánh\s*mắt|ánh\s*nhìn|nụ\s*cười|vẻ\s*mặt|giọng\s*nói|bước\s*chân|bàn\s*tay|cánh\s*tay|đôi\s*mắt|tâm\s*trạng|cảm\s*giác|suy\s*nghĩ|bầu\s*không\s*khí|câu\s*hỏi|lời\s*nói|một\s*hơi|một\s*chút|không\s*có\s*biến\s*động)\b/iu;

const SCRATCHPAD_BARE_VERB_PREFIX_RE =
  /^(?:mang|bật|cầm|nắm|rút|mở|đóng|đeo|tháo|cất|nhận|trao|tặng|đưa|lấy|đứng|ngồi|bước|nhìn|nghe|nói|cười|hỏi|đáp|quay|chạy|nhảy)\s+(?:ra|vào|lên|xuống|dậy|theo|lại|đi|tới|về|lấy|chặt|một)\s*$/iu;

export function isValidScratchpadItemCandidate(raw: string): boolean {
  const clean = cleanJournalSummaryArtifactText(String(raw || ''))
    .replace(/^[-•*]\s*/, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (clean.length < 2 || clean.length > 96) return false;
  if (SCRATCHPAD_ITEM_NOISE_RE.test(clean)) return false;
  if (SCRATCHPAD_ITEM_BANNED_BODY_OR_FOOD_RE.test(clean)) return false;
  if (SCRATCHPAD_BARE_VERB_PREFIX_RE.test(clean)) return false;
  // Reject dialogue fragments or rhetorical questions accidentally captured inside quotes
  if (/[?!]/.test(clean) && clean.length > 24) return false;
  const norm = normalizeMemoryTextKey(clean);
  if (!norm || norm.length < 2) return false;
  const tokens = norm.split(' ').filter(Boolean);
  if (!tokens.length) return false;
  if (tokens.every((t) => STOP_WORDS.has(t) || COMMON_CAPITALIZED_STARTERS.has(t))) {
    return false;
  }
  return true;
}

export function sanitizeScratchpadItemList(
  raw: unknown,
  options?: { maxItems?: number },
): string[] {
  if (!Array.isArray(raw)) return [];
  const maxItems = options?.maxItems ?? WORKING_SCRATCHPAD_MAX_ITEMS;
  const out: string[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    const clean = trimClean(
      cleanJournalSummaryArtifactText(String(item || ''))
        .replace(/^[-•*]\s*/, '')
        .trim(),
      96,
    );
    if (!isValidScratchpadItemCandidate(clean)) continue;
    const key = normalizeMemoryTextKey(clean);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
    if (out.length >= maxItems) break;
  }
  return out;
}

export function sanitizeWorkingScratchpad(
  raw?: Partial<WorkingScratchpadState> | null,
): WorkingScratchpadState {
  if (!raw || typeof raw !== 'object') {
    return createEmptyWorkingScratchpad(0);
  }
  const mcLocationAndStatus = trimClean(
    cleanJournalSummaryArtifactText(String(raw.mcLocationAndStatus || '')),
    240,
  );
  const vrLayer = trimClean(
    cleanJournalSummaryArtifactText(String(raw.vrLayer || '')),
    480,
  );
  const irlLayer = trimClean(
    cleanJournalSummaryArtifactText(String(raw.irlLayer || '')),
    480,
  );
  const immediateGoal = trimClean(
    cleanJournalSummaryArtifactText(String(raw.immediateGoal || '')),
    240,
  );
  const presentNpcs = filterScratchpadPresentNpcs(raw.presentNpcs, {
    maxItems: WORKING_SCRATCHPAD_MAX_NPCS,
  });
  const activeItems = sanitizeScratchpadItemList(raw.activeItems, {
    maxItems: WORKING_SCRATCHPAD_MAX_ITEMS,
  });
  const activePromises = sanitizeScratchpadShortList(
    raw.activePromises,
    WORKING_SCRATCHPAD_MAX_PROMISES,
    150,
  );
  const lastTurnNumber =
    typeof raw.lastTurnNumber === 'number' && Number.isFinite(raw.lastTurnNumber)
      ? Math.max(0, Math.floor(raw.lastTurnNumber))
      : 0;
  const updatedAt =
    typeof raw.updatedAt === 'number' && Number.isFinite(raw.updatedAt)
      ? raw.updatedAt
      : 0;
  return {
    mcLocationAndStatus,
    ...(vrLayer ? { vrLayer } : {}),
    ...(irlLayer ? { irlLayer } : {}),
    immediateGoal,
    presentNpcs,
    activeItems,
    activePromises,
    lastTurnNumber,
    updatedAt,
  };
}

export function hasWorkingScratchpadContent(
  pad?: Partial<WorkingScratchpadState> | null,
): boolean {
  if (!pad) return false;
  return Boolean(
    (pad.mcLocationAndStatus && pad.mcLocationAndStatus.trim().length > 0) ||
      (pad.vrLayer && pad.vrLayer.trim().length > 0) ||
      (pad.irlLayer && pad.irlLayer.trim().length > 0) ||
      (pad.immediateGoal && pad.immediateGoal.trim().length > 0) ||
      (pad.presentNpcs && pad.presentNpcs.length > 0) ||
      (pad.activeItems && pad.activeItems.length > 0) ||
      (pad.activePromises && pad.activePromises.length > 0),
  );
}

export function sanitizeWorkingScratchpadByPage(
  raw: unknown,
): Record<number, WorkingScratchpadState> {
  if (!raw || typeof raw !== 'object') return {};
  const entries = Object.entries(raw as Record<string, unknown>)
    .map(([k, v]) => {
      const pageNum = Math.floor(Number(k));
      if (!Number.isFinite(pageNum) || pageNum < 1) return null;
      if (!v || typeof v !== 'object') return null;
      const cleanPad = sanitizeWorkingScratchpad({
        ...(v as Partial<WorkingScratchpadState>),
        lastTurnNumber: pageNum,
      });
      return [pageNum, cleanPad] as const;
    })
    .filter((pair): pair is readonly [number, WorkingScratchpadState] =>
      Boolean(pair),
    )
    .sort((a, b) => a[0] - b[0]);

  const trimmed =
    entries.length > MAX_SCRATCHPAD_SNAPSHOT_PAGES
      ? entries.slice(-MAX_SCRATCHPAD_SNAPSHOT_PAGES)
      : entries;
  const out: Record<number, WorkingScratchpadState> = {};
  for (const [pageNum, pad] of trimmed) {
    out[pageNum] = pad;
  }
  return out;
}

export function sanitizeMicroJournalEntry(
  raw: Partial<MicroJournalEntry> | null | undefined,
  fallbackIdx = 0,
): MicroJournalEntry | null {
  if (!raw || typeof raw !== 'object') return null;
  const fromPage =
    typeof raw.fromPage === 'number' && Number.isFinite(raw.fromPage)
      ? Math.max(1, Math.floor(raw.fromPage))
      : 0;
  const toPage =
    typeof raw.toPage === 'number' && Number.isFinite(raw.toPage)
      ? Math.max(fromPage || 1, Math.floor(raw.toPage))
      : 0;
  if (!fromPage || !toPage) return null;

  const rawBullets = Array.isArray(raw.bullets)
    ? raw.bullets.map((b) => cleanJournalSummaryArtifactText(String(b || '')))
    : raw.bullets;
  const bullets = sanitizeScratchpadShortList(rawBullets, 10, 1250);
  if (!bullets.length) return null;

  return {
    id:
      String(raw.id || '').trim() ||
      `micro_${fromPage}_${toPage}_${fallbackIdx}`,
    fromPage,
    toPage,
    bullets,
    createdAt:
      typeof raw.createdAt === 'number' && Number.isFinite(raw.createdAt)
        ? raw.createdAt
        : Date.now(),
  };
}

export function sanitizeMicroJournalList(raw: unknown): MicroJournalEntry[] {
  if (!Array.isArray(raw)) return [];
  const byRange = new Map<string, MicroJournalEntry>();
  for (let i = 0; i < raw.length; i += 1) {
    const clean = sanitizeMicroJournalEntry(
      raw[i] as Partial<MicroJournalEntry>,
      i,
    );
    if (!clean) continue;
    const rangeKey = `${clean.fromPage}-${clean.toPage}`;
    const prev = byRange.get(rangeKey);
    if (!prev || (clean.createdAt || 0) >= (prev.createdAt || 0)) {
      byRange.set(rangeKey, clean);
    }
  }
  return Array.from(byRange.values()).sort((a, b) => a.fromPage - b.fromPage);
}

export function sanitizeMacroJournalEntry(
  raw: Partial<MacroJournalEntry> | null | undefined,
  fallbackIdx = 0,
): MacroJournalEntry | null {
  if (!raw || typeof raw !== 'object') return null;
  const fromPage =
    typeof raw.fromPage === 'number' && Number.isFinite(raw.fromPage)
      ? Math.max(1, Math.floor(raw.fromPage))
      : 0;
  const toPage =
    typeof raw.toPage === 'number' && Number.isFinite(raw.toPage)
      ? Math.max(fromPage || 1, Math.floor(raw.toPage))
      : 0;
  if (!fromPage || !toPage) return null;

  const summary = trimCleanMultiline(
    cleanJournalSummaryArtifactText(String(raw.summary || '')),
    28000,
  );
  if (summary.length < 10) return null;

  const chapterIndex =
    typeof raw.chapterIndex === 'number' && Number.isFinite(raw.chapterIndex)
      ? Math.max(1, Math.floor(raw.chapterIndex))
      : fallbackIdx + 1;
  const title =
    trimClean(String(raw.title || ''), 120) ||
    `Chương ${chapterIndex} (Tr. ${fromPage}–${toPage})`;
  const sourceMicros = Array.isArray(raw.sourceMicros)
    ? sanitizeMicroJournalList(raw.sourceMicros)
    : undefined;

  return {
    id:
      String(raw.id || '').trim() ||
      `macro_${chapterIndex}_${fromPage}_${toPage}`,
    chapterIndex,
    fromPage,
    toPage,
    title,
    summary,
    ...(sourceMicros && sourceMicros.length ? { sourceMicros } : {}),
    createdAt:
      typeof raw.createdAt === 'number' && Number.isFinite(raw.createdAt)
        ? raw.createdAt
        : Date.now(),
  };
}

export function sanitizeMacroJournalList(raw: unknown): MacroJournalEntry[] {
  if (!Array.isArray(raw)) return [];
  const byRange = new Map<string, MacroJournalEntry>();
  for (let i = 0; i < raw.length; i += 1) {
    const clean = sanitizeMacroJournalEntry(
      raw[i] as Partial<MacroJournalEntry>,
      i,
    );
    if (!clean) continue;
    const rangeKey = `${clean.fromPage}-${clean.toPage}`;
    const prev = byRange.get(rangeKey);
    if (!prev || (clean.createdAt || 0) >= (prev.createdAt || 0)) {
      byRange.set(rangeKey, clean);
    }
  }
  return Array.from(byRange.values())
    .sort((a, b) => a.fromPage - b.fromPage)
    .map((m, idx) => ({ ...m, chapterIndex: idx + 1 }));
}

export function computeJournalLastSummarizedPage(
  macros: MacroJournalEntry[],
  micros: MicroJournalEntry[],
  explicitLastPage?: number,
): number {
  let maxTo = 0;
  for (const m of macros) {
    if (m.toPage > maxTo) maxTo = m.toPage;
  }
  for (const mi of micros) {
    if (mi.toPage > maxTo) maxTo = mi.toPage;
  }
  if (
    typeof explicitLastPage === 'number' &&
    Number.isFinite(explicitLastPage) &&
    explicitLastPage > maxTo
  ) {
    return Math.floor(explicitLastPage);
  }
  return maxTo;
}

export function normalizeHierarchicalJournalState(
  raw?: Partial<MemoryManagerConfig> | null,
): {
  workingScratchpad: WorkingScratchpadState;
  workingScratchpadByPage: Record<number, WorkingScratchpadState>;
  microSummaries: MicroJournalEntry[];
  macroSummaries: MacroJournalEntry[];
  journalLastSummarizedPage: number;
} {
  const workingScratchpad = sanitizeWorkingScratchpad(raw?.workingScratchpad);
  const workingScratchpadByPage = sanitizeWorkingScratchpadByPage(
    raw?.workingScratchpadByPage,
  );
  const microSummaries = sanitizeMicroJournalList(raw?.microSummaries);
  const macroSummaries = sanitizeMacroJournalList(raw?.macroSummaries);
  const journalLastSummarizedPage = computeJournalLastSummarizedPage(
    macroSummaries,
    microSummaries,
    raw?.journalLastSummarizedPage,
  );
  return {
    workingScratchpad,
    workingScratchpadByPage,
    microSummaries,
    macroSummaries,
    journalLastSummarizedPage,
  };
}

/**
 * Roll back Working Scratchpad (to page N-1 snapshot) and Hierarchical Journal
 * (pruning or losslessly unpacking straddling 25-page chapters) when story stops at `survivingPageCount`.
 */
export function rollbackHierarchicalJournalToPage(
  memory: Partial<MemoryManagerConfig> | null | undefined,
  survivingPageCount: number,
): {
  workingScratchpad: WorkingScratchpadState;
  workingScratchpadByPage: Record<number, WorkingScratchpadState>;
  microSummaries: MicroJournalEntry[];
  macroSummaries: MacroJournalEntry[];
  journalLastSummarizedPage: number;
} {
  const safePages = Math.max(0, Math.floor(survivingPageCount || 0));
  const norm = normalizeHierarchicalJournalState(memory);

  // 1. Prune Working Scratchpad snapshot map & restore strict page-N-1 snapshot
  const nextByPage: Record<number, WorkingScratchpadState> = {};
  for (const [k, pad] of Object.entries(norm.workingScratchpadByPage)) {
    const pNum = Math.floor(Number(k));
    if (pNum >= 1 && pNum <= safePages) {
      nextByPage[pNum] = pad;
    }
  }
  let nextPad: WorkingScratchpadState;
  if (safePages === 0) {
    nextPad = createEmptyWorkingScratchpad(0);
  } else if (nextByPage[safePages]) {
    nextPad = { ...nextByPage[safePages], lastTurnNumber: safePages };
  } else if (
    norm.workingScratchpad.lastTurnNumber &&
    norm.workingScratchpad.lastTurnNumber <= safePages &&
    hasWorkingScratchpadContent(norm.workingScratchpad)
  ) {
    nextPad = norm.workingScratchpad;
  } else {
    nextPad = createEmptyWorkingScratchpad(safePages);
  }

  // 2. Keep macros fully inside [1..safePages]; unpack straddling macros losslessly via sourceMicros
  const nextMacros: MacroJournalEntry[] = [];
  const unpackedMicros: MicroJournalEntry[] = [];
  for (const macro of norm.macroSummaries) {
    if (macro.toPage <= safePages) {
      nextMacros.push(macro);
    } else if (macro.fromPage <= safePages && Array.isArray(macro.sourceMicros)) {
      for (const sm of macro.sourceMicros) {
        if (sm.toPage <= safePages) {
          unpackedMicros.push(sm);
        }
      }
    }
  }

  // 3. Keep surviving micros <= safePages + unpacked surviving micros
  const nextMicros = sanitizeMicroJournalList([
    ...unpackedMicros,
    ...norm.microSummaries.filter((m) => m.toPage <= safePages),
  ]);
  const renumberedMacros = nextMacros.map((m, idx) => ({
    ...m,
    chapterIndex: idx + 1,
  }));
  const nextLastSummarized = computeJournalLastSummarizedPage(
    renumberedMacros,
    nextMicros,
    Math.min(norm.journalLastSummarizedPage, safePages),
  );

  return {
    workingScratchpad: nextPad,
    workingScratchpadByPage: nextByPage,
    microSummaries: nextMicros,
    macroSummaries: renumberedMacros,
    journalLastSummarizedPage: Math.min(nextLastSummarized, safePages),
  };
}

export function buildWorkingScratchpadPromptBlock(
  pad?: Partial<WorkingScratchpadState> | null,
  options?: {
    mcName?: string;
    fallbackMcLocation?: string;
    extendedVrMode?: boolean;
  },
): string {
  const clean = sanitizeWorkingScratchpad(pad);
  if (!hasWorkingScratchpadContent(clean)) return '';
  const mcLabel = options?.mcName?.trim()
    ? `${options.mcName.trim()}: `
    : '';
  const mcLineValue =
    clean.mcLocationAndStatus ||
    trimClean(options?.fallbackMcLocation || '', 200) ||
    'Giữ nguyên tại vị trí & hành động tuyến chính gần nhất';
  const showDualVrLayers = Boolean(
    options?.extendedVrMode || clean.vrLayer || clean.irlLayer,
  );
  const lines = [
    `[BẢNG NHÁP HIỆN TRƯỜNG (WORKING SCRATCHPAD${
      clean.lastTurnNumber ? ` · hết Trang ${clean.lastTurnNumber}` : ''
    }${options?.extendedVrMode ? ' · VRMMO SONG TẦNG' : ''}) — GHIM NGAY TRƯỚC LƯỢT MỚI]`,
    `[Vị trí & trạng thái nhân vật chính]: ${mcLabel}${mcLineValue}`,
    ...(showDualVrLayers
      ? [
          `[Tầng Trong Game (VR)]: ${
            clean.vrLayer ||
            `${mcLineValue}${
              clean.presentNpcs.length
                ? ` · Tổ đội/NPC đi cùng: ${clean.presentNpcs.join(', ')}`
                : ''
            }`
          }`,
          `[Tầng Đời Thực (IRL)]: ${
            clean.irlLayer ||
            'Chưa ghi nhận biến động mới ngoài đời thực (giữ nguyên trạng thái kết nối khoang/thiết bị VR, thời gian & tiền bạc ngoài đời gần nhất)'
          }`,
        ]
      : []),
    `a) Mục tiêu ngay trước mắt: ${clean.immediateGoal || 'Tiếp tục diễn biến tự nhiên theo tình huống hiện tại'}`,
    `b) Các NPC đang có mặt trực tiếp tại hiện trường: ${
      clean.presentNpcs.length
        ? clean.presentNpcs.join(', ')
        : 'Chưa ghi nhận NPC đứng cạnh (cảnh riêng / mới chuyển cảnh)'
    }`,
    `c) Vật phẩm / vũ khí vừa rút ra hoặc thay đổi: ${
      clean.activeItems.length ? clean.activeItems.join('; ') : 'Không có biến động vật phẩm'
    }`,
    `d) Lời hứa / kèo vừa chốt: ${
      clean.activePromises.length ? clean.activePromises.join('; ') : 'Chưa có giao kèo mới'
    }`,
  ];
  return lines.join('\n');
}

export function buildHierarchicalJournalPromptBlock(
  memory?: Partial<MemoryManagerConfig> | null,
  maxChars = MAX_JOURNAL_PROMPT_CHARS,
): string {
  if (!memory) return '';
  const macros = sanitizeMacroJournalList(memory.macroSummaries);
  const micros = sanitizeMicroJournalList(memory.microSummaries);
  if (!macros.length && !micros.length) return '';

  const header =
    '[SỔ NHẬT KÝ HÀNH TRÌNH (HIERARCHICAL ROLLING JOURNAL — BỐI CẢNH ĐÃ QUA NGOÀI 5 LƯỢT GẦN NHẤT)]';
  const sections: string[] = [];
  let remaining = Math.max(1200, maxChars - header.length - 80);

  // Micros (most recent compressed batches) get priority if ultra-long novel exceeds budget
  const microLines = micros.map((mi) => {
    const bulletStr = mi.bullets.map((b) => `  • ${b}`).join('\n');
    return `[Tr. ${mi.fromPage}–${mi.toPage}]\n${bulletStr}`;
  });
  const microSection =
    microLines.length > 0
      ? `▸ Diễn biến các chặng gần đây (nhóm 5 trang):\n${microLines.join('\n')}`
      : '';

  if (microSection) {
    remaining -= Math.min(remaining - 400, microSection.length + 12);
  }

  if (macros.length > 0) {
    const selectedMacroLines: string[] = [];
    // Always preserve Chapter 1 anchor + latest chapters from newest backward within budget
    const macroLines = macros.map(
      (m) =>
        `• [Chương ${m.chapterIndex} · Tr. ${m.fromPage}–${m.toPage}] ${m.title}: ${m.summary}`,
    );
    let usedMacroChars = 0;
    if (macroLines.length === 1) {
      selectedMacroLines.push(macroLines[0]);
    } else {
      const anchor = macroLines[0];
      selectedMacroLines.push(anchor);
      usedMacroChars += anchor.length + 1;
      const tailPicked: string[] = [];
      for (let i = macroLines.length - 1; i >= 1; i -= 1) {
        const line = macroLines[i];
        if (usedMacroChars + line.length + 1 > remaining && tailPicked.length >= 1) {
          break;
        }
        tailPicked.unshift(line);
        usedMacroChars += line.length + 1;
      }
      if (tailPicked.length < macroLines.length - 1) {
        selectedMacroLines.push('• [... Các chương giữa đã lưu gọn trong Sổ Nhật Ký ...]');
      }
      selectedMacroLines.push(...tailPicked);
    }
    sections.push(
      `▸ Tóm tắt các Chương đã qua (mỗi 25 trang):\n${selectedMacroLines.join('\n')}`,
    );
  }

  if (microSection) {
    sections.push(microSection);
  }

  return [header, ...sections].join('\n\n');
}

const TRAILING_EPILOGUE_CUTAWAY_START_RE =
  /^\s*(?:#{1,6}\s*|[*_>`•\-–—]+\s*)*(?:📍\s*)?(?:\[(?:Cắt\s*cảnh|Chuyển\s*cảnh|Tuyến\s*NPC|Góc\s*nhìn|Ngoại\s*cảnh|Vĩ\s*thanh|Bên\s*phía|Trong\s*lúc\s*đó)[^\]]*\]|(?:Cùng\s+lúc\s+đó|Trong\s+lúc\s+đó|Trong\s+khi\s+đó|Ở\s+một\s+nơi\s+khác|Tại\s+một\s+nơi\s+khác|Cách\s+đó\s+(?:rất\s+)?xa|Phía\s+bên\s+kia|Ở\s+phía\s+xa|Nơi\s+xa\s+xôi|Vĩ\s+thanh|Ngoại\s+cảnh|Cắt\s+cảnh|Chuyển\s+cảnh)\b)/iu;

const SCENE_BREAK_DIVIDER_LINE_RE =
  /^\s*(?:---+|===+|\*\*\*+|───+|━━━+|•\s*•\s*•|\*\s*\*\s*\*)\s*$/;

/**
 * Extracts the active main-scene prose for Working Scratchpad, stripping any short trailing
 * epilogue / cutaway / external cameo segment at the bottom of the page when the MC is present
 * in the main scene before the break and absent from that trailing coda.
 */
export function extractMainSceneTextForScratchpad(
  rawAssistantText: string,
  options?: {
    mcName?: string;
    mvuState?: unknown;
    isCutawayNpcScene?: boolean;
  },
): string {
  const withoutDash = stripTrailingStatusDashboardAndFences(rawAssistantText || '');
  if (!withoutDash) return '';

  const mcKeys = buildMcExclusionKeySet({
    mcName: options?.mcName,
    mvuState: options?.mvuState,
  });
  const concreteMcNames = [
    options?.mcName || '',
    extractMcNameFromMvuState(options?.mvuState),
  ]
    .map((n) => normalizeMemoryTextKey(String(n || '').replace(/\([^)]*\)/g, '').trim()))
    .filter((k) => k.length >= 2 && !GENERIC_NON_NPC_KEYS.has(k));

  const mentionsMc = (txt: string): boolean => {
    if (!concreteMcNames.length) return false;
    const norm = ` ${normalizeMemoryTextKey(txt)} `;
    return concreteMcNames.some((k) => norm.includes(` ${k} `));
  };

  // 1) Check explicit horizontal scene-break dividers near the tail (last 40% of page)
  if (!options?.isCutawayNpcScene) {
    const rawLines = withoutDash.split('\n');
    let lastDividerIdx = -1;
    for (let i = Math.floor(rawLines.length * 0.5); i < rawLines.length - 1; i += 1) {
      if (SCENE_BREAK_DIVIDER_LINE_RE.test(rawLines[i])) {
        lastDividerIdx = i;
      }
    }
    if (lastDividerIdx > 0) {
      const headText = cleanNarrativePreserveParagraphs(
        rawLines.slice(0, lastDividerIdx).join('\n'),
      );
      const tailText = cleanNarrativePreserveParagraphs(
        rawLines.slice(lastDividerIdx + 1).join('\n'),
      );
      if (
        headText.length >= 220 &&
        tailText.length > 0 &&
        tailText.length <= Math.max(900, Math.floor(headText.length * 0.55)) &&
        (!mentionsMc(tailText) || TRAILING_EPILOGUE_CUTAWAY_START_RE.test(tailText))
      ) {
        if (mentionsMc(headText) || TRAILING_EPILOGUE_CUTAWAY_START_RE.test(tailText)) {
          return headText;
        }
      }
    }
  }

  // 2) Check explicit epilogue/cutaway transition paragraph in the last 1–3 paragraphs
  const paragraphs = splitCleanParagraphs(withoutDash);
  if (!options?.isCutawayNpcScene && paragraphs.length >= 4) {
    const scanStart = Math.max(2, paragraphs.length - 3);
    for (let i = scanStart; i < paragraphs.length; i += 1) {
      if (TRAILING_EPILOGUE_CUTAWAY_START_RE.test(paragraphs[i])) {
        const headJoined = paragraphs.slice(0, i).join('\n\n');
        const tailJoined = paragraphs.slice(i).join('\n\n');
        if (headJoined.length >= 220 && !mentionsMc(tailJoined)) {
          return headJoined;
        }
      }
    }
  }

  // Keep mcKeys referenced for strict TS cleanliness if needed
  void mcKeys;
  return paragraphs.join('\n\n');
}

function matchCandidatesWordBoundary(
  text: string,
  candidates: string[],
  mcKeys: Set<string>,
  maxItems: number,
): string[] {
  const normText = ` ${normalizeMemoryTextKey(text)} `;
  if (normText.length <= 2 || !candidates.length) return [];
  const scored: Array<{ name: string; firstPos: number; count: number }> = [];
  const seen = new Set<string>();

  for (const raw of candidates) {
    const clean = String(raw || '').replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
    if (clean.length < 2) continue;
    const norm = normalizeMemoryTextKey(clean);
    const charKey = normalizeCharacterKey(clean);
    if (!norm || !charKey) continue;
    if (mcKeys.has(norm) || mcKeys.has(charKey)) continue;
    if (seen.has(norm) || seen.has(charKey)) continue;

    const needle = ` ${norm} `;
    const firstIdx = normText.indexOf(needle);
    if (firstIdx < 0) continue;

    let count = 0;
    let cursor = firstIdx;
    while (cursor >= 0) {
      count += 1;
      cursor = normText.indexOf(needle, cursor + needle.length - 1);
    }
    seen.add(norm);
    seen.add(charKey);
    scored.push({ name: clean, firstPos: firstIdx, count });
  }

  return scored
    .sort((a, b) => b.count - a.count || a.firstPos - b.firstPos)
    .slice(0, maxItems)
    .map((s) => s.name);
}

const PROPER_NAME_TOKEN_PATTERN = "[\\p{Lu}][\\p{L}'-]{1,18}";
const PROPER_NAME_PHRASE_PATTERN = `${PROPER_NAME_TOKEN_PATTERN}(?:\\s+(?:[\\p{Lu}]\\.|${PROPER_NAME_TOKEN_PATTERN})){0,2}`;

const SPEAKER_ACTION_VERB_PATTERN =
  '(?:nói|đáp|hỏi|reo(?:\\s*lên)?|cười|mỉm\\s*cười|khẽ\\s*cười|bật\\s*cười|phì\\s*cười|nhe\\s*răng|nhếch\\s*môi|cười\\s*(?:nhạt|khẽ|lớn|lạnh|tươi|phá|vang|ha\\s*hả|khà\\s*khà|khúc\\s*khích|rộ)|gọi|quát|bảo|thì\\s*thầm|gầm|hét(?:\\s*lên)?|gào\\s*lên|la\\s*lên|kêu\\s*lên|thốt\\s*(?:lên|ra)|buột\\s*miệng|tiếp\\s*lời|chen\\s*vào|phụ\\s*họa|trả\\s*lời|lên\\s*tiếng|cất\\s*tiếng|gật\\s*đầu|lắc\\s*đầu|nhíu\\s*mày|cau\\s*mày|nhìn|liếc|trừng|mở\\s*to|trợn\\s*mắt|chớp\\s*mắt|đỏ\\s*mặt|tái\\s*mặt|run\\s*rẩy|hoảng\\s*hốt|ngạc\\s*nhiên|sững\\s*sờ|bước\\s*(?:tới|vào|ra|lại|lên)|chạy\\s*(?:tới|đến|lại)|nhảy\\s*(?:lên|cẫng|tới)|lao\\s*(?:tới|vào)|quay\\s*(?:lại|đầu|sang|người)|xoay\\s*người|đứng\\s*(?:dậy|phắt|cạnh|trước|lên)|ngồi\\s*(?:xuống|cạnh|tựa)|bật\\s*dậy|giơ\\s*(?:tay|cao)|vẫy\\s*tay|xua\\s*tay|khoanh\\s*tay|chống\\s*nạnh|vỗ\\s*(?:vai|ngực|tay|đùi)|đập\\s*(?:tay|bàn|hai)|vuốt\\s*(?:râu|tóc|cằm)|xoa\\s*cằm|gãi\\s*đầu|nhún\\s*vai|bĩu\\s*môi|phồng\\s*má|cắn\\s*môi|nghiến\\s*răng|ôm|kéo|gảy|cầm|nắm|rút|vung|rót|nâng\\s*(?:ly|cốc|chén)|bưng|đặt|đưa|trao|chìa|mở\\s*(?:miệng|lời|cửa|sách)|khép|đóng|thở\\s*dài|lạnh\\s*giọng|trầm\\s*giọng|cắt\\s*ngang|lẩm\\s*bẩm|ngẩng\\s*đầu|cúi\\s*(?:đầu|chào)|lên\\s*giọng|nheo\\s*mắt|gằn\\s*giọng|hừ\\s*(?:lạnh|nhẹ)?|nhả\\s*khói|rít|châm|nhấp|uống|ăn|gắp|chỉ\\s*(?:tay|vào|về)|trêu|nhắc|giải\\s*thích|đề\\s*nghị|đồng\\s*ý|phản\\s*đối|cảnh\\s*báo|tuyên\\s*bố|kể|khuyên|ngăn|cản|chặn|đỡ|dìu|vác|bế|cõng|kiểm\\s*tra|quan\\s*sát|đọc|viết|vẽ|đang|vẫn|cũng|liền|vội|vừa|đã|lập\\s*tức)';

const OPTIONAL_VI_ADVERB_BRIDGE =
  '(?:\\s+[\\p{Ll}\'-]{1,12}){0,3}';

const SPEAKER_AFTER_QUOTE_RE = new RegExp(
  `["”」』»]\\s*(?:—\\s*|-\\s*)?(${PROPER_NAME_PHRASE_PATTERN})${OPTIONAL_VI_ADVERB_BRIDGE}\\s+${SPEAKER_ACTION_VERB_PATTERN}\\b`,
  'gu',
);

const SPEAKER_BEFORE_VERB_RE = new RegExp(
  `(?:^|[\\n.!?:;…,–—]\\s+|\\b(?:còn|trong\\s+khi|bên\\s+cạnh|phía\\s+sau|ngay\\s+cạnh|cùng|thấy|nghe)\\s+)(${PROPER_NAME_PHRASE_PATTERN})${OPTIONAL_VI_ADVERB_BRIDGE}\\s+${SPEAKER_ACTION_VERB_PATTERN}\\b`,
  'gu',
);

const SPEAKER_COLON_DIALOGUE_RE = new RegExp(
  `(?:^|[\\n.!?;…]\\s+)(${PROPER_NAME_PHRASE_PATTERN})${OPTIONAL_VI_ADVERB_BRIDGE}\\s*[:：]\\s*["“「『]`,
  'gu',
);

// Lookbehind-free mid-sentence proper-name matcher (full Safari/iOS WebView compatibility)
const MID_SENTENCE_PROPER_NAME_RE = new RegExp(
  `(?:[\\p{Ll}0-9]\\s+|[,;]\\s+)(${PROPER_NAME_PHRASE_PATTERN})(?=$|[\\s,.;:!?…—–\\-"”’')\\]»])`,
  'gu',
);

const LEADING_NAME_LIST_ITEM_RE = new RegExp(
  `(?:^|[\\n.!?:;…—–“"「『«]\\s*)(${PROPER_NAME_PHRASE_PATTERN})(?=,\\s+${PROPER_NAME_TOKEN_PATTERN})`,
  'gu',
);

function stripInlineMarkdownForNpcScan(text: string): string {
  return String(text || '')
    .replace(/\*\*|__|~~|`/g, '')
    .replace(/(^|\s)\*([^\s*][^*\n]*?)\*/g, '$1$2');
}

function buildTrustedSuffixCanonicalMap(
  trustedNpcPool: string[],
): Map<string, string> {
  const suffixToCanonical = new Map<string, string>();
  const ambiguousSuffix = new Set<string>();
  for (const known of trustedNpcPool) {
    const kn = normalizeMemoryTextKey(known);
    const kTokens = kn.split(' ').filter(Boolean);
    if (kTokens.length >= 2) {
      const lastTok = kTokens[kTokens.length - 1];
      if (
        lastTok.length >= 3 &&
        !NON_NPC_SINGLE_WORDS.has(lastTok) &&
        !VIETNAMESE_NPC_PRONOUN_TITLE_STOPWORDS.has(lastTok)
      ) {
        if (suffixToCanonical.has(lastTok) && suffixToCanonical.get(lastTok) !== known) {
          ambiguousSuffix.add(lastTok);
        } else {
          suffixToCanonical.set(lastTok, known);
        }
      }
    }
  }
  for (const amb of ambiguousSuffix) {
    suffixToCanonical.delete(amb);
  }
  return suffixToCanonical;
}

function detectSpeakerNamesInText(
  text: string,
  mcKeys: Set<string>,
  maxItems: number,
  trustedNpcPool: string[] = [],
): string[] {
  const cleanText = stripInlineMarkdownForNpcScan(text);
  if (!cleanText.trim()) return [];
  const counts = new Map<string, { display: string; hits: number; firstPos: number }>();
  const suffixToCanonical = buildTrustedSuffixCanonicalMap(trustedNpcPool);

  const acceptCandidate = (raw: string, matchIndex: number, weight: number) => {
    const rawTrimmed = raw.trim();
    if (!rawTrimmed) return;
    const rawNorm = normalizeMemoryTextKey(rawTrimmed);
    const rawCharKey = normalizeCharacterKey(rawTrimmed);
    if (!rawNorm || !rawCharKey) return;
    if (mcKeys.has(rawNorm) || mcKeys.has(rawCharKey)) return;

    const stripped = rawTrimmed.replace(NPC_HONORIFIC_TITLE_PREFIX_RE, '').trim();
    const words = (stripped || rawTrimmed).split(/\s+/).filter(Boolean);
    // Strip leading common Vietnamese sentence-starting filler words / pronouns (e.g. "Bỗng Luffy" -> "Luffy")
    while (words.length > 1) {
      const firstNorm = normalizeMemoryTextKey(words[0]);
      if (
        COMMON_CAPITALIZED_STARTERS.has(firstNorm) ||
        STOP_WORDS.has(firstNorm) ||
        NON_NPC_SINGLE_WORDS.has(firstNorm) ||
        VIETNAMESE_NPC_PRONOUN_TITLE_STOPWORDS.has(firstNorm)
      ) {
        words.shift();
      } else {
        break;
      }
    }
    if (!words.length) return;
    let cand = words.join(' ');
    if (NON_NPC_GROUP_OR_PLACE_RE.test(cand)) return;
    let norm = normalizeMemoryTextKey(cand);
    let charKey = normalizeCharacterKey(cand);
    if (!norm || !charKey) return;
    if (mcKeys.has(norm) || mcKeys.has(charKey)) return;

    if (words.length === 1) {
      if (cand.length < 3) return;
      if (cand.length <= 5 && cand === cand.toUpperCase() && /^[A-Z0-9-]+$/.test(cand)) {
        return;
      }
      if (
        COMMON_CAPITALIZED_STARTERS.has(norm) ||
        STOP_WORDS.has(norm) ||
        NON_NPC_SINGLE_WORDS.has(norm) ||
        VIETNAMESE_NPC_PRONOUN_TITLE_STOPWORDS.has(norm) ||
        BLOCKED_GARBAGE_KEYWORDS.has(norm)
      ) {
        return;
      }
      const canonical = suffixToCanonical.get(norm);
      if (canonical) {
        cand = canonical;
        norm = normalizeMemoryTextKey(cand);
        charKey = normalizeCharacterKey(cand);
        if (mcKeys.has(norm) || mcKeys.has(charKey)) return;
      }
    } else {
      const tokens = norm.split(' ').filter(Boolean);
      if (
        tokens.every(
          (t) =>
            COMMON_CAPITALIZED_STARTERS.has(t) ||
            STOP_WORDS.has(t) ||
            NON_NPC_SINGLE_WORDS.has(t) ||
            VIETNAMESE_NPC_PRONOUN_TITLE_STOPWORDS.has(t),
        )
      ) {
        return;
      }
    }

    const prev = counts.get(norm);
    if (prev) {
      prev.hits += weight;
      if (matchIndex < prev.firstPos) prev.firstPos = matchIndex;
    } else {
      counts.set(norm, { display: cand, hits: weight, firstPos: matchIndex });
    }
  };

  const patterns: Array<{ re: RegExp; weight: number }> = [
    { re: SPEAKER_AFTER_QUOTE_RE, weight: 3 },
    { re: SPEAKER_COLON_DIALOGUE_RE, weight: 3 },
    { re: SPEAKER_BEFORE_VERB_RE, weight: 2 },
  ];

  for (const { re, weight } of patterns) {
    re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(cleanText)) !== null) {
      if (m[1]) acceptCandidate(m[1], m.index, weight);
    }
  }

  return Array.from(counts.values())
    .sort((a, b) => b.hits - a.hits || a.firstPos - b.firstPos)
    .slice(0, maxItems)
    .map((x) => x.display);
}

/**
 * Scans the entire main-scene prose for capitalized proper names (1–3 words) appearing
 * mid-sentence or inside name lists (e.g. "cả Nami, Chopper và Franky", "nhìn sang Nami"),
 * strictly excluding MC, Vietnamese pronoun/title stopwords, locations, groups, and common words.
 */
function detectMidSentenceProperNamesInText(
  text: string,
  mcKeys: Set<string>,
  maxItems: number,
  options?: {
    trustedNpcPool?: string[];
    locationTexts?: string[];
  },
): string[] {
  const cleanText = stripInlineMarkdownForNpcScan(text);
  if (!cleanText.trim()) return [];
  const suffixToCanonical = buildTrustedSuffixCanonicalMap(
    options?.trustedNpcPool || [],
  );

  const locationKeySet = new Set<string>();
  for (const rawLoc of options?.locationTexts || []) {
    const cleaned = String(rawLoc || '').replace(/\([^)]*\)/g, ' ').trim();
    if (!cleaned) continue;
    const fullNorm = normalizeMemoryTextKey(cleaned);
    if (fullNorm.length >= 2) locationKeySet.add(fullNorm);
    for (const seg of cleaned.split(/[,;—–\-|/•]+/)) {
      const segNorm = normalizeMemoryTextKey(seg.trim());
      if (segNorm.length >= 2) locationKeySet.add(segNorm);
    }
  }

  const counts = new Map<string, { display: string; hits: number; firstPos: number }>();

  const acceptCandidate = (raw: string, matchIndex: number, weight: number) => {
    const rawTrimmed = raw.trim();
    if (!rawTrimmed) return;
    const rawNorm = normalizeMemoryTextKey(rawTrimmed);
    const rawCharKey = normalizeCharacterKey(rawTrimmed);
    if (!rawNorm || !rawCharKey) return;
    if (mcKeys.has(rawNorm) || mcKeys.has(rawCharKey)) return;
    if (locationKeySet.has(rawNorm)) return;
    if (NON_NPC_GROUP_OR_PLACE_RE.test(rawTrimmed)) return;

    const stripped = rawTrimmed.replace(NPC_HONORIFIC_TITLE_PREFIX_RE, '').trim();
    const words = (stripped || rawTrimmed).split(/\s+/).filter(Boolean);
    while (words.length > 1) {
      const firstNorm = normalizeMemoryTextKey(words[0]);
      if (
        COMMON_CAPITALIZED_STARTERS.has(firstNorm) ||
        STOP_WORDS.has(firstNorm) ||
        NON_NPC_SINGLE_WORDS.has(firstNorm) ||
        VIETNAMESE_NPC_PRONOUN_TITLE_STOPWORDS.has(firstNorm)
      ) {
        words.shift();
      } else {
        break;
      }
    }
    if (!words.length || words.length > 3) return;

    let cand = words.join(' ');
    if (NON_NPC_GROUP_OR_PLACE_RE.test(cand)) return;
    if (words.length >= 2 && NON_NPC_PLACE_OR_THING_SUFFIX_RE.test(cand)) return;

    let norm = normalizeMemoryTextKey(cand);
    let charKey = normalizeCharacterKey(cand);
    if (!norm || !charKey) return;
    if (mcKeys.has(norm) || mcKeys.has(charKey)) return;
    if (locationKeySet.has(norm)) return;

    if (words.length === 1) {
      if (cand.length < 3) return;
      if (cand.length <= 5 && cand === cand.toUpperCase() && /^[A-Z0-9-]+$/.test(cand)) {
        return;
      }
      if (
        COMMON_CAPITALIZED_STARTERS.has(norm) ||
        STOP_WORDS.has(norm) ||
        NON_NPC_SINGLE_WORDS.has(norm) ||
        VIETNAMESE_NPC_PRONOUN_TITLE_STOPWORDS.has(norm) ||
        BLOCKED_GARBAGE_KEYWORDS.has(norm)
      ) {
        return;
      }
      const canonical = suffixToCanonical.get(norm);
      if (canonical) {
        cand = canonical;
        norm = normalizeMemoryTextKey(cand);
        charKey = normalizeCharacterKey(cand);
        if (mcKeys.has(norm) || mcKeys.has(charKey) || locationKeySet.has(norm)) return;
      }
    } else {
      const tokens = norm.split(' ').filter(Boolean);
      if (
        tokens.every(
          (t) =>
            COMMON_CAPITALIZED_STARTERS.has(t) ||
            STOP_WORDS.has(t) ||
            NON_NPC_SINGLE_WORDS.has(t) ||
            VIETNAMESE_NPC_PRONOUN_TITLE_STOPWORDS.has(t),
        )
      ) {
        return;
      }
    }

    const prev = counts.get(norm);
    if (prev) {
      prev.hits += weight;
      if (matchIndex < prev.firstPos) prev.firstPos = matchIndex;
    } else {
      counts.set(norm, { display: cand, hits: weight, firstPos: matchIndex });
    }
  };

  for (const { re, weight } of [
    { re: MID_SENTENCE_PROPER_NAME_RE, weight: 2 },
    { re: LEADING_NAME_LIST_ITEM_RE, weight: 2 },
  ]) {
    re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(cleanText)) !== null) {
      if (m[1]) acceptCandidate(m[1], m.index, weight);
    }
  }

  return Array.from(counts.values())
    .sort((a, b) => b.hits - a.hits || a.firstPos - b.firstPos)
    .slice(0, maxItems)
    .map((x) => x.display);
}

const ITEM_ACQUISITION_VERB_SRC =
  '(?:nhận\\s*được|thu\\s*được|đạt\\s*được|rút\\s*ra|trang\\s*bị|mở\\s*rương|mở\\s*hộp|trả\\s*tiền|mua\\s*(?:được|lại|một)?|bán\\s*(?:được|đi)?|giao\\s*dịch|trao\\s*(?:cho|tặng|lại)?|tặng|đổi\\s*(?:lấy)?|nhặt\\s*được|rơi\\s*ra|tế\\s*ra|chế\\s*tạo|rèn\\s*ra|lấy\\s*ra|cất\\s*(?:vào|giữ)|đeo\\s*(?:lên|vào)?|rút\\s*(?:thanh|cây|khẩu)?)';

const QUOTED_ITEM_RE = new RegExp(
  `${ITEM_ACQUISITION_VERB_SRC}\\s+(?:vật\\s*phẩm\\s+|trang\\s*bị\\s+|pháp\\s*bảo\\s+|vũ\\s*khí\\s+|món\\s+|thanh\\s+|cây\\s+|chiếc\\s+|bộ\\s+|viên\\s+|cuốn\\s+|quyển\\s+|lá\\s+|hộp\\s+|trái\\s+)?(?:\\[([^\\[\\]\\n]{2,64})\\]|["“「『]([^"”」』\\n]{2,56})["”」』])`,
  'giu',
);

const CURRENCY_TX_RE =
  /(?:nhận\s*được|thu\s*được|trả(?:\s*tiền)?|thưởng|mua|bán|giao\s*dịch|mở\s*rương|cá\s*cược|chuyển\s*khoản|chi\s*trả|kiếm\s*được|truy\s*nã|giá|đặt\s*cọc)[^.!?\n]{0,42}?(\d[\d.,]*\s*(?:tỷ|triệu|nghìn|ngàn|vạn|ức|k|m|b)?\s*(?:Beli|Berry|Berries|vàng\s*ròng|vàng|đồng\s*vàng|bạc|ngân\s*lượng|lượng\s*bạc|linh\s*thạch|tiên\s*ngọc|xu\s*vàng|kim\s*tệ|đô\s*la|USD|Won|Yên|tệ))/giu;

const EXPLICIT_VALUABLE_ITEM_NOUN_SRC =
  '(?:Trái\\s*Ác\\s*Quỷ|danh\\s*kiếm|bảo\\s*kiếm|kiếm\\s*báu|đại\\s*đao|trường\\s*kiếm|trường\\s*đao|trường\\s*thương|đoản\\s*đao|dao\\s*găm|súng\\s*(?:lục|trường|hỏa\\s*mai)|vũ\\s*khí|trang\\s*bị|áo\\s*giáp|chiến\\s*giáp|khiên|pháp\\s*bảo|linh\\s*khí|thần\\s*khí|ma\\s*khí|đan\\s*dược|linh\\s*đan|đan\\s*hoàn|dược\\s*tề|bí\\s*kíp|công\\s*pháp|quyển\\s*trục|bản\\s*đồ(?:\\s*kho\\s*báu)?|la\\s*bàn(?:\\s*vĩnh\\s*cửu)?|Log\\s*Pose|Eternal\\s*Pose|Vivre\\s*Card|Den\\s*Den\\s*Mushi|Ốc\\s*Sên\\s*Truyền\\s*Tin|Hải\\s*Lâu\\s*Thạch|đá\\s*quý|kim\\s*cương|ngọc\\s*bội|nhẫn(?:\\s*trữ\\s*vật|\\s*không\\s*gian)?|túi\\s*trữ\\s*vật|vàng\\s*ròng|thỏi\\s*vàng|rương\\s*(?:báu|kho\\s*báu|vàng|trang\\s*bị)|chìa\\s*khóa|lệnh\\s*bài|phù\\s*lục|bùa\\s*chú|thẻ\\s*(?:ngân\\s*hàng|đen|vip|định\\s*danh)|hợp\\s*đồng|khế\\s*ước|bảo\\s*vật|cổ\\s*vật|di\\s*vật|tinh\\s*hạch|ma\\s*hạch|khoáng\\s*thạch)';

const EXPLICIT_VALUABLE_ITEM_RE = new RegExp(
  `${ITEM_ACQUISITION_VERB_SRC}[^.!?\\n]{0,36}?(${EXPLICIT_VALUABLE_ITEM_NOUN_SRC}(?:\\s+[\\p{Lu}\\p{L}0-9'_-]+){0,3})`,
  'giu',
);

const STANDALONE_BRACKETED_ITEM_RE =
  /(?:nhận\s*được|thu\s*được|mở\s*rương|trang\s*bị|vật\s*phẩm|phần\s*thưởng|rơi\s*ra)[^.!?\n]{0,24}?\[([^\[\]\n]{2,64})\]/giu;

function extractHighPrecisionActiveItems(options: {
  text: string;
  mvuState?: unknown;
}): string[] {
  const cleanText = String(options.text || '');
  if (!cleanText.trim()) return [];
  const normText = ` ${normalizeMemoryTextKey(cleanText)} `;
  const candidates: string[] = [];

  // 1) Items from `mvu_state` inventory/equipment actually mentioned in this turn
  const mvuItems = extractInventoryItemNamesFromMvuState(options.mvuState);
  for (const item of mvuItems) {
    const normItem = normalizeMemoryTextKey(item);
    if (normItem.length >= 2 && normText.includes(` ${normItem} `)) {
      candidates.push(item);
    }
  }

  // 2) Explicitly quoted or bracketed items paired with acquisition / equip / draw / trade verbs
  for (const re of [QUOTED_ITEM_RE, STANDALONE_BRACKETED_ITEM_RE]) {
    re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(cleanText)) !== null) {
      const inner = (m[1] || m[2] || '').trim();
      if (
        inner &&
        inner.length <= 64 &&
        !/\b(?:tôi|ta|ngươi|hắn|nàng|chúng\s*ta|các\s*ngươi)\b/i.test(inner)
      ) {
        candidates.push(inner);
      }
    }
  }

  // 3) Explicit currency / wealth transactions (Beli, vàng ròng, đá quý, linh thạch, ngân lượng...)
  CURRENCY_TX_RE.lastIndex = 0;
  let cm: RegExpExecArray | null;
  while ((cm = CURRENCY_TX_RE.exec(cleanText)) !== null) {
    if (cm[1]) candidates.push(cm[1].trim());
  }

  // 4) Explicit valuable item / weapon / treasure / Devil Fruit category nouns near acquisition/draw/trade verbs
  EXPLICIT_VALUABLE_ITEM_RE.lastIndex = 0;
  let vm: RegExpExecArray | null;
  while ((vm = EXPLICIT_VALUABLE_ITEM_RE.exec(cleanText)) !== null) {
    if (vm[1]) {
      const trimmed = vm[1]
        .replace(/\s+(?:để|và|rồi|nhưng|khi|với|từ|trong|ngoài|của|cho|tới|đến|ra|vào|lên|xuống).*$/i, '')
        .trim();
      if (trimmed) candidates.push(trimmed);
    }
  }

  return sanitizeScratchpadItemList(candidates, {
    maxItems: WORKING_SCRATCHPAD_MAX_ITEMS,
  });
}

export function extractLocalWorkingScratchpad(options: {
  userText: string;
  assistantText: string;
  turnNumber: number;
  prevPad?: Partial<WorkingScratchpadState> | null;
  presentNpcsHint?: string[];
  knownNames?: string[];
  npcDossiers?: DynamicNpcDossier[];
  mcName?: string;
  isCutawayNpcScene?: boolean;
  defaultMcLocation?: string;
  extendedVrMode?: boolean;
  mvuState?: unknown;
}): WorkingScratchpadState {
  const {
    userText,
    assistantText,
    turnNumber,
    prevPad,
    presentNpcsHint = [],
    knownNames = [],
    npcDossiers = [],
    mcName = '',
    isCutawayNpcScene = false,
    defaultMcLocation = '',
    extendedVrMode = false,
    mvuState,
  } = options;
  const prevClean = sanitizeWorkingScratchpad(prevPad);
  const cleanUser = cleanNarrativePreserveParagraphs(userText || '')
    .replace(/\s+/g, ' ')
    .trim();
  const cleanAssistantParagraphs = splitCleanParagraphs(assistantText || '');
  const cleanAssistant = cleanAssistantParagraphs.join(' ').trim();
  const combined = `${cleanUser} ${cleanAssistant}`.trim();

  // a) Immediate Goal
  const sentences = splitSentencesSafe(cleanAssistant).filter((s) => s.length >= 16);
  const goalCueSentence =
    sentences.find((s) =>
      /\b(?:phải|cần|muốn|tìm|đi\s+tới|chuẩn\s*bị|hẹn|quyết\s*định|tiến\s*vào|mục\s*tiêu|nhiệm\s*vụ)\b/i.test(
        s,
      ),
    ) ||
    sentences[sentences.length - 1] ||
    cleanUser;
  const immediateGoal = trimClean(
    goalCueSentence || prevClean.immediateGoal || 'Tiếp tục diễn biến hiện tại',
    200,
  );

  // MC Location & Ongoing Status (always preserved across cutaway NPC scenes)
  const cleanDefaultLoc = sanitizeMemoryLocation(defaultMcLocation, 90);
  let mcLocationAndStatus = prevClean.mcLocationAndStatus || '';
  if (isCutawayNpcScene) {
    if (!mcLocationAndStatus) {
      mcLocationAndStatus = trimClean(
        [
          cleanDefaultLoc ? `Tại ${cleanDefaultLoc}` : '',
          prevClean.immediateGoal
            ? `Đang tiếp tục: ${prevClean.immediateGoal}`
            : 'Đang ở tuyến chính (tách biệt với cảnh cắt)',
        ]
          .filter(Boolean)
          .join(' — '),
        220,
      );
    }
  } else {
    const tailAction = trimClean(
      sentences[sentences.length - 1] || cleanUser || immediateGoal,
      150,
    );
    const composedStatus = [
      cleanDefaultLoc &&
      !normalizeMemoryTextKey(tailAction).includes(normalizeMemoryTextKey(cleanDefaultLoc))
        ? `Tại ${cleanDefaultLoc}`
        : '',
      tailAction,
    ]
      .filter(Boolean)
      .join(' — ');
    mcLocationAndStatus = trimClean(
      composedStatus || prevClean.mcLocationAndStatus || immediateGoal,
      220,
    );
  }

  // b) Present NPCs (up to 12 for ensemble scenes):
  // 1) Strictly exclude MC (from options.mcName & mvu_state)
  // 2) Focus on the active main scene (excluding brief trailing epilogue/cutaway cameos)
  // 3) Prioritize NPCs with direct dialogue or active interaction verbs (1-word & multi-word)
  //    plus trusted world/crew/dossier NPCs participating in the main scene
  const mcKeys = buildMcExclusionKeySet({ mcName, mvuState });
  const dossierNames = (npcDossiers || []).map((d) => d.name).filter(Boolean);
  const mvuNpcNames = extractNpcNamesFromMvuState(mvuState);
  const trustedNpcPool = filterScratchpadPresentNpcs(
    [...dossierNames, ...mvuNpcNames, ...knownNames, ...presentNpcsHint],
    { mcName, mvuState, maxItems: 72 },
  );

  const mainSceneText =
    extractMainSceneTextForScratchpad(assistantText || '', {
      mcName,
      mvuState,
      isCutawayNpcScene,
    }) ||
    cleanAssistantParagraphs.join('\n') ||
    combined;

  const activeSpeakersInMainScene = detectSpeakerNamesInText(
    mainSceneText,
    mcKeys,
    WORKING_SCRATCHPAD_MAX_NPCS,
    trustedNpcPool,
  );
  const trustedNpcsInMainScene = matchCandidatesWordBoundary(
    mainSceneText,
    trustedNpcPool,
    mcKeys,
    WORKING_SCRATCHPAD_MAX_NPCS,
  );
  const midSentenceNpcsInMainScene = detectMidSentenceProperNamesInText(
    mainSceneText,
    mcKeys,
    WORKING_SCRATCHPAD_MAX_NPCS,
    {
      trustedNpcPool,
      locationTexts: [
        cleanDefaultLoc,
        extractLocationFromMvuState(mvuState, assistantText),
      ].filter(Boolean),
    },
  );
  const trustedNpcsInUserAction = cleanUser
    ? matchCandidatesWordBoundary(
        cleanUser,
        trustedNpcPool,
        mcKeys,
        WORKING_SCRATCHPAD_MAX_NPCS,
      )
    : [];
  const primaryMainSceneNpcs = filterScratchpadPresentNpcs(
    [
      ...activeSpeakersInMainScene,
      ...trustedNpcsInMainScene,
      ...midSentenceNpcsInMainScene,
      ...trustedNpcsInUserAction,
    ],
    {
      mcName,
      mvuState,
      maxItems: WORKING_SCRATCHPAD_MAX_NPCS,
    },
  );
  const filteredHintNpcs =
    primaryMainSceneNpcs.length === 0
      ? filterScratchpadPresentNpcs(presentNpcsHint, {
          mcName,
          mvuState,
          maxItems: WORKING_SCRATCHPAD_MAX_NPCS,
        })
      : [];

  const presentNpcs = filterScratchpadPresentNpcs(
    [...primaryMainSceneNpcs, ...filteredHintNpcs],
    {
      mcName,
      mvuState,
      maxItems: WORKING_SCRATCHPAD_MAX_NPCS,
    },
  );

  // c) Active Items / Weapons changed or drawn (high-precision only; empty if no real item change)
  const activeItems = extractHighPrecisionActiveItems({
    text: combined,
    mvuState,
  });

  // d) Active Promises / Deals
  const promiseCueSentences = sentences.filter((s) =>
    /\b(?:hứa|thề|giao\s*kèo|chốt\s*kèo|hẹn|đồng\s*ý|thỏa\s*thuận|cam\s*kết|trả\s*nợ|bồi\s*thường|điều\s*kiện|cá\s*cược)\b/i.test(
      s,
    ),
  );
  const activePromises = sanitizeScratchpadShortList(
    [...promiseCueSentences.map((s) => trimClean(s, 140)), ...prevClean.activePromises],
    WORKING_SCRATCHPAD_MAX_PROMISES,
    145,
  );

  // Dual-layer [Tầng Trong Game (VR)] & [Tầng Đời Thực (IRL)] for Extended VRMMO mode
  let vrLayer = prevClean.vrLayer || '';
  let irlLayer = prevClean.irlLayer || '';
  if (extendedVrMode) {
    const eid =
      mvuState &&
      typeof mvuState === 'object' &&
      (mvuState as Record<string, unknown>).eidolonVrmmo &&
      typeof (mvuState as Record<string, unknown>).eidolonVrmmo === 'object'
        ? ((mvuState as Record<string, unknown>).eidolonVrmmo as Record<string, unknown>)
        : null;
    const isLoggedOutCue =
      eid?.inGame === false ||
      /\b(?:đăng\s*xuất|thoát\s*game|rời\s*khoang\s*vr|tháo\s*mũ\s*vr|ngắt\s*kết\s*nối|ngoài\s*đời\s*thực)\b/i.test(
        combined,
      );
    const isLoggedInCue =
      eid?.inGame === true ||
      /\b(?:đăng\s*nhập|vào\s*game|trong\s*game|phó\s*bản|tông\s*môn|bản\s*đồ|tổ\s*đội|bang\s*hội|nhiệm\s*vụ)\b/i.test(
        combined,
      );
    const vrLocFromMvu =
      (typeof eid?.currentLocation === 'string' && eid.currentLocation.trim()) ||
      (typeof eid?.starterVillage === 'string' && eid.starterVillage.trim()) ||
      cleanDefaultLoc;
    const irlLocFromMvu =
      typeof eid?.realWorldLocation === 'string' ? eid.realWorldLocation.trim() : '';
    const irlCashFromMvu =
      typeof eid?.realCashLabel === 'string' ? eid.realCashLabel.trim() : '';
    const irlDateFromMvu =
      typeof eid?.realDateLabel === 'string' ? eid.realDateLabel.trim() : '';

    if (!isCutawayNpcScene && (!isLoggedOutCue || !vrLayer)) {
      const vrParts = [
        vrLocFromMvu ? `Vị trí VR: ${vrLocFromMvu}` : '',
        !isLoggedOutCue && immediateGoal ? `Mục tiêu/nhiệm vụ: ${immediateGoal}` : '',
        !isLoggedOutCue && presentNpcs.length
          ? `Tổ đội/NPC đi cùng: ${presentNpcs.join(', ')}`
          : '',
      ].filter(Boolean);
      if (vrParts.length > 0) {
        vrLayer = trimClean(vrParts.join(' · '), 460);
      }
    }
    if (!vrLayer) {
      vrLayer = trimClean(
        prevClean.vrLayer ||
          mcLocationAndStatus ||
          'Chưa ghi nhận chi tiết vị trí/nhiệm vụ trong game VR',
        460,
      );
    }

    const irlCueSentence = sentences.find((s) =>
      /\b(?:đăng\s*xuất|khoang\s*vr|thiết\s*bị\s*vr|đời\s*thực|tiền\s*mặt|ngân\s*hàng|tiền\s*thuê|công\s*việc|cuộc\s*hẹn|điện\s*thoại|bệnh\s*viện|gia\s*đình)\b/i.test(
        s,
      ),
    );
    const connState = isLoggedOutCue
      ? 'Đã đăng xuất khỏi khoang/thiết bị VR (đang ở ngoài đời thực)'
      : isLoggedInCue
        ? 'Đang online kết nối trong khoang/thiết bị VR'
        : '';
    const irlParts = [
      connState,
      irlLocFromMvu ? `Nơi ở/vị trí IRL: ${irlLocFromMvu}` : '',
      irlDateFromMvu ? `Thời gian IRL: ${irlDateFromMvu}` : '',
      irlCashFromMvu ? `Tài chính IRL: ${irlCashFromMvu}` : '',
      !isCutawayNpcScene && irlCueSentence
        ? trimClean(irlCueSentence, 180)
        : '',
    ].filter(Boolean);
    if (irlParts.length > 0) {
      irlLayer = trimClean(irlParts.join(' · '), 460);
    } else if (!irlLayer) {
      irlLayer =
        'Đang kết nối trong khoang/thiết bị VR · Chưa ghi nhận cuộc hẹn/biến động đời thực mới';
    }
  }

  return sanitizeWorkingScratchpad({
    mcLocationAndStatus,
    ...(extendedVrMode ? { vrLayer, irlLayer } : {}),
    immediateGoal,
    presentNpcs,
    activeItems,
    activePromises,
    lastTurnNumber: turnNumber,
    updatedAt: Date.now(),
  });
}

export function buildLocalMicroJournalEntry(options: {
  fromPage: number;
  toPage: number;
  turns: Turn[];
  knownNames?: string[];
  extendedVrMode?: boolean;
}): MicroJournalEntry {
  const {
    fromPage,
    toPage,
    turns,
    knownNames = [],
    extendedVrMode = false,
  } = options;
  const slice = turns.slice(Math.max(0, fromPage - 1), Math.max(0, toPage));
  const maxBullets = Math.max(slice.length + 1, extendedVrMode ? 8 : 6);
  const maxBulletChars = extendedVrMode ? 1150 : 960;
  const bullets: string[] = [];
  const allActors = new Set<string>();

  for (let i = 0; i < slice.length; i += 1) {
    const t = slice[i];
    if (!t) continue;
    const pageNum = fromPage + i;
    const cleanAssist = extractPagePlotSummaryPreserveParagraphs(
      t.assistant || '',
      {
        knownNames,
        minChars: extendedVrMode ? 460 : 400,
        maxChars: extendedVrMode ? 640 : 550,
      },
    );
    const cleanUser = cleanNarrativePreserveParagraphs(t.user || '')
      .replace(/\s+/g, ' ')
      .trim();
    for (const name of detectMentionedEntities(`${cleanUser} ${cleanAssist}`, knownNames, 8)) {
      allActors.add(name);
    }
    if (cleanAssist || cleanUser) {
      const body =
        cleanAssist ||
        extractPagePlotSummaryPreserveParagraphs(cleanUser, {
          knownNames,
          minChars: 160,
          maxChars: 320,
        });
      if (body) {
        bullets.push(`Trang ${pageNum}: ${body}`);
      }
    }
  }
  if (allActors.size > 0 && bullets.length < maxBullets) {
    bullets.push(`Nhân vật xuất hiện trong chặng: ${Array.from(allActors).slice(0, 12).join(', ')}.`);
  }
  if (!bullets.length) {
    bullets.push(`Diễn biến chặng Trang ${fromPage}–${toPage}.`);
  }
  return {
    id: `micro_${fromPage}_${toPage}_${Date.now()}`,
    fromPage,
    toPage,
    bullets: bullets.slice(0, maxBullets).map((b) => trimClean(b, maxBulletChars)),
    createdAt: Date.now(),
  };
}

export function buildLocalMacroChapterSummary(options: {
  chapterIndex: number;
  sourceMicros: MicroJournalEntry[];
  extendedVrMode?: boolean;
}): MacroJournalEntry {
  const ordered = [...options.sourceMicros].sort(
    (a, b) => a.fromPage - b.fromPage,
  );
  const fromPage = ordered[0]?.fromPage || 1;
  const toPage = ordered[ordered.length - 1]?.toPage || fromPage;
  // Preserve ALL event lines across all 5 micro stages (= all 25 pages intact), stripping only technical tags/variables
  const stageBlocks = ordered
    .map((m) => {
      const cleanedLines = (m.bullets || [])
        .map((b) =>
          cleanJournalSummaryArtifactText(cleanNarrativePreserveParagraphs(b))
            .replace(/\s+/g, ' ')
            .trim(),
        )
        .filter(Boolean);
      if (!cleanedLines.length) return '';
      return `[Chặng Tr. ${m.fromPage}–${m.toPage}]\n${cleanedLines.map((l) => `• ${l}`).join('\n')}`;
    })
    .filter(Boolean)
    .join('\n\n');
  return {
    id: `macro_${options.chapterIndex}_${fromPage}_${toPage}_${Date.now()}`,
    chapterIndex: options.chapterIndex,
    fromPage,
    toPage,
    title: `Chương ${options.chapterIndex} (Tr. ${fromPage}–${toPage})`,
    summary: trimCleanMultiline(
      stageBlocks || `Tổng hợp diễn biến từ Trang ${fromPage} đến Trang ${toPage}.`,
      28000,
    ),
    sourceMicros: ordered,
    createdAt: Date.now(),
  };
}

// ============================================================================
// HYBRID LONG-TERM MEMORY SHARDS (INDEXEDDB `longTermMemories` + BM25 + VECTOR)
// ============================================================================

export interface LongTermMemorySearchHit {
  shard: LongTermMemoryShard;
  score: number;
  cosineScore: number;
  bm25Score: number;
  metadataBoost: number;
  source: 'hybrid' | 'bm25_keyword';
  isAdjacentNeighbor?: boolean;
}

const NON_LOCATION_EXACT_KEYS = new Set([
  'that nghiep',
  'vo nghe',
  'khong nghe',
  'chua co viec',
  'lao dong tu do',
  'tu do',
  'tan tu',
  'sinh vien',
  'hoc sinh',
  'nhan vien',
  'cong nhan',
  'giao vien',
  'bac si',
  'ky su',
  'lap trinh vien',
  'tai xe',
  'shipper',
  'noi mon de tu',
  'ngoai mon de tu',
  'tap dich',
  'khong ro',
  'chua ro',
  'chua ro vi tri',
  'chua ro dia diem',
  'chua co vi tri',
  'khong ro vi tri',
  'khong ro dia diem',
  'chua xac dinh',
  'khong co',
  'none',
  'null',
  'undefined',
  'n a',
]);

const NON_LOCATION_BIO_OR_TITLE_RE =
  /\b(?:truy\s*nã|mức\s*truy\s*nã|tiền\s*thưởng|beli|belly|hải\s*tặc\s*độc\s*hành|độc\s*hành|người\s*sở\s*hữu|sở\s*hữu|trái\s*ác\s*quỷ|thức\s*tỉnh|hệ\s*(?:zoan|logia|paramecia)|haki\s*(?:bá\s*vương|vũ\s*trang|quan\s*sát)|cảnh\s*giới|tu\s*vi|cấp\s*độ|danh\s*hiệu|thân\s*phận|chức\s*danh|nghề\s*nghiệp|vai\s*trò|thành\s*viên\s*băng|thuyền\s*trưởng\s*băng|sức\s*mạnh|chiến\s*lực|tỷ\s*(?:beli|belly)|triệu\s*(?:beli|belly)|hp\s*[:/]|mp\s*[:/]|đang\s*đi\s*cùng|đạo\s*lữ|người\s*yêu|bà\s*xã|phu\s*quân)\b/iu;

export function isInvalidProfessionOrStatusLocation(
  raw?: string | null,
): boolean {
  const str = String(raw || '').trim();
  if (!str) return true;
  const stripped = str
    .replace(
      /^(?:Vị\s*trí(?:\s*hiện\s*tại)?|Địa\s*điểm(?:\s*hiện\s*tại)?|Nơi\s*ở|Khu\s*vực(?:\s*hiện\s*tại)?|Nghề\s*nghiệp|Thân\s*phận|Chức\s*nghiệp)\s*[:：]\s*/i,
      '',
    )
    .trim();
  const norm = normalizeMemoryTextKey(stripped);
  if (!norm || norm.length < 2) return true;
  if (NON_LOCATION_EXACT_KEYS.has(norm)) return true;
  if (NON_LOCATION_BIO_OR_TITLE_RE.test(stripped)) return true;
  if (
    /^(?:nghe\s+nghiep|than\s+phan|chuc\s+nghiep|cong\s+viec|danh\s+hieu|canh\s+gioi|tu\s+vi|trang\s+thai)\b/.test(
      normalizeMemoryTextKey(str),
    )
  ) {
    return true;
  }
  if (/^that\s+nghiep\b/.test(norm)) return true;
  // Reject long biography/status sentences (> 96 chars or > 11 words with sentence punctuation)
  const wordCount = norm.split(' ').filter(Boolean).length;
  if (stripped.length > 96 || (wordCount > 11 && /[·•.!?]/.test(stripped))) {
    return true;
  }
  return false;
}

export function sanitizeMemoryLocation(
  raw?: string | null,
  maxLen = 88,
): string {
  const rawStr = String(raw || '')
    .replace(
      /^(?:Vị\s*trí(?:\s*hiện\s*tại)?|Địa\s*điểm(?:\s*hiện\s*tại)?|Nơi\s*ở|Khu\s*vực(?:\s*hiện\s*tại)?)\s*[:：]\s*/i,
      '',
    )
    .replace(
      /\s*\|\s*(?:Nghề\s*nghiệp|Thân\s*phận|Chức\s*nghiệp|Cảnh\s*giới|Trạng\s*thái|Tài\s*sản)[\s\S]*$/i,
      '',
    )
    .trim();
  const cleaned = trimClean(rawStr, maxLen);
  if (!cleaned || isInvalidProfessionOrStatusLocation(cleaned)) return '';
  return cleaned;
}

function readLocationCandidateFromMvuObject(mvuObj: unknown): string {
  if (!mvuObj || typeof mvuObj !== 'object') return '';
  const m = mvuObj as Record<string, unknown>;
  const candidates: unknown[] = [];

  const eid =
    m.eidolonVrmmo && typeof m.eidolonVrmmo === 'object'
      ? (m.eidolonVrmmo as Record<string, unknown>)
      : null;
  if (eid) {
    if (eid.inGame === false) {
      candidates.push(
        eid.realWorldLocation,
        eid.currentLocation,
        eid.location,
        eid.starterVillage,
      );
    } else {
      candidates.push(
        eid.currentLocation,
        eid.location,
        eid.currentZone,
        eid.zone,
        eid.area,
        eid.starterVillage,
        eid.sect,
        eid.realWorldLocation,
      );
    }
  }

  for (const subKey of [
    'vitals',
    'worldState',
    'differentLife',
    'realWorldSim',
    'apocalypse',
    'kairoStudio',
    'xianxia',
  ]) {
    const sub =
      m[subKey] && typeof m[subKey] === 'object'
        ? (m[subKey] as Record<string, unknown>)
        : null;
    if (sub) {
      candidates.push(
        sub.currentLocation,
        sub.location,
        sub.sceneLocation,
        sub.area,
        sub.region,
        sub.address,
      );
    }
  }

  candidates.push(
    m.currentLocation,
    m.location,
    m.sceneLocation,
    m.realWorldLocation,
  );

  for (const cand of candidates) {
    if (typeof cand !== 'string') continue;
    const valid = sanitizeMemoryLocation(cand, 88);
    if (valid) return valid;
  }
  return '';
}

export function extractLocationFromMvuState(
  mvuState: unknown,
  assistantText?: string,
): string {
  const fromObj = readLocationCandidateFromMvuObject(mvuState);
  if (fromObj) return fromObj;

  const rawAssist = String(assistantText || '');
  if (!rawAssist.trim()) return '';

  const mvuTagMatch = rawAssist.match(
    /<mvu_state\b[^>]*>([\s\S]*?)<\/mvu_state\s*>/i,
  );
  if (mvuTagMatch?.[1]) {
    try {
      const parsed = JSON.parse(mvuTagMatch[1].trim());
      const fromTag = readLocationCandidateFromMvuObject(parsed);
      if (fromTag) return fromTag;
    } catch {
      // ignore malformed mvu_state JSON in raw text
    }
  }

  const hudLocMatch = rawAssist.match(
    /(?:^|\n)\s*📍\s*(?:Vị\s*trí(?:\s*hiện\s*tại)?|Địa\s*điểm(?:\s*hiện\s*tại)?|Nơi\s*ở|Khu\s*vực(?:\s*hiện\s*tại)?)\s*[:：]\s*([^\n]+)/i,
  );
  if (hudLocMatch?.[1]) {
    const cleanHudLoc = sanitizeMemoryLocation(hudLocMatch[1], 88);
    if (cleanHudLoc) return cleanHudLoc;
  }

  return '';
}

export function sanitizeLongTermMemoryShard(
  raw: Partial<LongTermMemoryShard> | null | undefined,
  fallbackSessionId = '',
): LongTermMemoryShard | null {
  if (!raw || typeof raw !== 'object') return null;
  const content = trimCleanMultiline(
    cleanJournalSummaryArtifactText(String(raw.content || '')),
    1800,
  );
  if (content.length < 8) return null;
  const pageNumber =
    typeof raw.pageNumber === 'number' && Number.isFinite(raw.pageNumber)
      ? Math.max(1, Math.floor(raw.pageNumber))
      : 1;
  const sessionId = String(raw.sessionId || fallbackSessionId || '').trim();
  const location = sanitizeMemoryLocation(raw.location, 88) || undefined;
  const npcs = sanitizeEntityList(raw.npcs, 8);
  const rawKeywords = Array.isArray(raw.keywords)
    ? raw.keywords
        .map((k) => trimClean(String(k || '').replace(/^#/, ''), 48))
        .filter((k) => isValidProperKeywordCandidate(k))
    : [];
  const dedupedRawKw: string[] = [];
  const kwSeen = new Set<string>();
  for (const k of rawKeywords) {
    const nk = normalizeMemoryTextKey(k);
    if (!nk || kwSeen.has(nk)) continue;
    kwSeen.add(nk);
    dedupedRawKw.push(k);
    if (dedupedRawKw.length >= 8) break;
  }
  const keywords =
    dedupedRawKw.length > 0
      ? dedupedRawKw
      : extractProperNounKeywords(
          `${location || ''} ${content}`,
          npcs,
          6,
        );
  const impRaw =
    typeof raw.importance === 'number' && Number.isFinite(raw.importance)
      ? Math.round(raw.importance)
      : 3;
  const importance = Math.min(5, Math.max(1, impRaw)) as LongTermShardImportance;
  const vector = Array.isArray(raw.vector)
    ? raw.vector.filter((n): n is number => typeof n === 'number' && Number.isFinite(n))
    : undefined;
  const nowTs = Date.now();
  return {
    id:
      String(raw.id || '').trim() ||
      `ltm_${pageNumber}_${nowTs}_${Math.random().toString(36).slice(2, 6)}`,
    sessionId,
    pageNumber,
    content,
    ...(location ? { location } : {}),
    ...(npcs.length > 0 ? { npcs } : {}),
    ...(keywords.length > 0 ? { keywords } : {}),
    importance,
    ...(vector && vector.length > 0 ? { vector } : {}),
    createdAt:
      typeof raw.createdAt === 'number' && Number.isFinite(raw.createdAt)
        ? raw.createdAt
        : nowTs,
    updatedAt:
      typeof raw.updatedAt === 'number' && Number.isFinite(raw.updatedAt)
        ? raw.updatedAt
        : nowTs,
  };
}

export function sanitizeLongTermShardList(
  raw: unknown,
  fallbackSessionId = '',
): LongTermMemoryShard[] {
  if (!Array.isArray(raw)) return [];
  const byId = new Map<string, LongTermMemoryShard>();
  for (const item of raw) {
    const clean = sanitizeLongTermMemoryShard(
      item as Partial<LongTermMemoryShard>,
      fallbackSessionId,
    );
    if (!clean) continue;
    const prev = byId.get(clean.id);
    if (!prev || (clean.updatedAt || 0) >= (prev.updatedAt || 0)) {
      byId.set(clean.id, clean);
    }
  }
  return Array.from(byId.values())
    .sort((a, b) => a.pageNumber - b.pageNumber || (a.createdAt || 0) - (b.createdAt || 0))
    .slice(-MAX_LONG_TERM_SHARDS_PER_SESSION);
}

export function stripVectorsFromLongTermShards(
  shards: LongTermMemoryShard[],
): LongTermMemoryShard[] {
  return (shards || []).map((s) => {
    if (!s.vector) return s;
    const copy = { ...s };
    delete copy.vector;
    return copy;
  });
}

export function mergeLongTermShardsWithFallback(
  primary: LongTermMemoryShard[],
  secondary: LongTermMemoryShard[],
  sessionId = '',
): LongTermMemoryShard[] {
  const map = new Map<string, LongTermMemoryShard>();
  for (const s of [...(secondary || []), ...(primary || [])]) {
    const clean = sanitizeLongTermMemoryShard(s, sessionId);
    if (!clean) continue;
    const prev = map.get(clean.id);
    if (!prev) {
      map.set(clean.id, clean);
    } else {
      const mergedVec =
        clean.vector && clean.vector.length > 0 ? clean.vector : prev.vector;
      const useNewer = (clean.updatedAt || 0) >= (prev.updatedAt || 0);
      map.set(clean.id, {
        ...(useNewer ? clean : prev),
        ...(mergedVec && mergedVec.length > 0 ? { vector: mergedVec } : {}),
      });
    }
  }
  return Array.from(map.values())
    .sort((a, b) => a.pageNumber - b.pageNumber || (a.createdAt || 0) - (b.createdAt || 0))
    .slice(-MAX_LONG_TERM_SHARDS_PER_SESSION);
}

export async function getLongTermMemoriesBySession(
  sessionId: string,
): Promise<LongTermMemoryShard[]> {
  const cleanSession = String(sessionId || '').trim();
  if (!cleanSession) return [];

  const db = await openVectorRagDatabase();
  if (!db || !db.objectStoreNames.contains(LONG_TERM_MEMORIES_STORE_NAME)) {
    return Array.from(memoryFallbackLongTermStore.values())
      .filter((s) => s.sessionId === cleanSession)
      .sort((a, b) => a.pageNumber - b.pageNumber || a.createdAt - b.createdAt);
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(LONG_TERM_MEMORIES_STORE_NAME, 'readonly');
      const store = tx.objectStore(LONG_TERM_MEMORIES_STORE_NAME);
      const req = store.indexNames.contains('sessionId')
        ? store.index('sessionId').getAll(cleanSession)
        : store.getAll();
      req.onsuccess = () => {
        const rows = Array.isArray(req.result)
          ? (req.result as LongTermMemoryShard[]).filter(
              (r) => !r?.sessionId || r.sessionId === cleanSession,
            )
          : [];
        const sanitized = sanitizeLongTermShardList(rows, cleanSession);
        for (const item of sanitized) {
          memoryFallbackLongTermStore.set(item.id, item);
        }
        resolve(sanitized);
      };
      req.onerror = () =>
        resolve(
          Array.from(memoryFallbackLongTermStore.values())
            .filter((s) => s.sessionId === cleanSession)
            .sort((a, b) => a.pageNumber - b.pageNumber || a.createdAt - b.createdAt),
        );
    } catch {
      resolve([]);
    }
  });
}

export async function upsertLongTermMemoryShards(
  shards: LongTermMemoryShard[],
): Promise<void> {
  const valid = sanitizeLongTermShardList(shards);
  if (!valid.length) return;

  for (const item of valid) {
    if (!item.sessionId) continue;
    memoryFallbackLongTermStore.set(item.id, item);
  }

  const db = await openVectorRagDatabase();
  if (!db || !db.objectStoreNames.contains(LONG_TERM_MEMORIES_STORE_NAME)) {
    return;
  }

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(LONG_TERM_MEMORIES_STORE_NAME, 'readwrite');
      const store = tx.objectStore(LONG_TERM_MEMORIES_STORE_NAME);
      for (const item of valid) {
        if (!item.sessionId) continue;
        store.put(item);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });

  // Mobile storage cap per session
  try {
    const sessionId = valid[0]?.sessionId;
    if (!sessionId) return;
    const all = await getLongTermMemoriesBySession(sessionId);
    if (all.length > MAX_LONG_TERM_SHARDS_PER_SESSION) {
      const byPriorityDesc = [...all].sort(
        (a, b) =>
          (b.importance || 3) - (a.importance || 3) ||
          b.pageNumber - a.pageNumber ||
          (b.updatedAt || 0) - (a.updatedAt || 0),
      );
      const toRemove = byPriorityDesc.slice(MAX_LONG_TERM_SHARDS_PER_SESSION);
      const tx = db.transaction(LONG_TERM_MEMORIES_STORE_NAME, 'readwrite');
      const store = tx.objectStore(LONG_TERM_MEMORIES_STORE_NAME);
      for (const victim of toRemove) {
        store.delete(victim.id);
        memoryFallbackLongTermStore.delete(victim.id);
      }
    }
  } catch {
    // ignore cleanup errors
  }
}

export async function deleteLongTermMemoryShardById(
  shardId: string,
): Promise<void> {
  const cleanId = String(shardId || '').trim();
  if (!cleanId) return;
  memoryFallbackLongTermStore.delete(cleanId);

  const db = await openVectorRagDatabase();
  if (!db || !db.objectStoreNames.contains(LONG_TERM_MEMORIES_STORE_NAME)) {
    return;
  }

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(LONG_TERM_MEMORIES_STORE_NAME, 'readwrite');
      tx.objectStore(LONG_TERM_MEMORIES_STORE_NAME).delete(cleanId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function deleteLongTermMemoriesFromPage(
  sessionId: string,
  fromPageNumber: number,
): Promise<void> {
  const cleanSession = String(sessionId || '').trim();
  const minPage = Math.max(1, Math.floor(fromPageNumber || 1));
  if (!cleanSession) return;

  for (const [id, item] of memoryFallbackLongTermStore.entries()) {
    if (item.sessionId === cleanSession && item.pageNumber >= minPage) {
      memoryFallbackLongTermStore.delete(id);
    }
  }

  const db = await openVectorRagDatabase();
  if (!db || !db.objectStoreNames.contains(LONG_TERM_MEMORIES_STORE_NAME)) {
    return;
  }

  const existing = await getLongTermMemoriesBySession(cleanSession);
  const victims = existing.filter((s) => s.pageNumber >= minPage);
  if (!victims.length) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(LONG_TERM_MEMORIES_STORE_NAME, 'readwrite');
      const store = tx.objectStore(LONG_TERM_MEMORIES_STORE_NAME);
      for (const victim of victims) {
        store.delete(victim.id);
        memoryFallbackLongTermStore.delete(victim.id);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function deleteLongTermMemoriesInRange(
  sessionId: string,
  fromPageInclusive: number,
  toPageInclusive: number,
): Promise<void> {
  const cleanSession = String(sessionId || '').trim();
  const minPage = Math.max(1, Math.floor(fromPageInclusive || 1));
  const maxPage = Math.max(minPage, Math.floor(toPageInclusive || minPage));
  if (!cleanSession) return;

  for (const [id, item] of memoryFallbackLongTermStore.entries()) {
    if (
      item.sessionId === cleanSession &&
      item.pageNumber >= minPage &&
      item.pageNumber <= maxPage
    ) {
      memoryFallbackLongTermStore.delete(id);
    }
  }

  const db = await openVectorRagDatabase();
  if (!db || !db.objectStoreNames.contains(LONG_TERM_MEMORIES_STORE_NAME)) {
    return;
  }

  const existing = await getLongTermMemoriesBySession(cleanSession);
  const victims = existing.filter(
    (s) => s.pageNumber >= minPage && s.pageNumber <= maxPage,
  );
  if (!victims.length) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(LONG_TERM_MEMORIES_STORE_NAME, 'readwrite');
      const store = tx.objectStore(LONG_TERM_MEMORIES_STORE_NAME);
      for (const victim of victims) {
        store.delete(victim.id);
        memoryFallbackLongTermStore.delete(victim.id);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function replaceSessionLongTermMemories(
  sessionId: string,
  shards: LongTermMemoryShard[],
): Promise<void> {
  const cleanSession = String(sessionId || '').trim();
  if (!cleanSession) return;

  await deleteLongTermMemoriesFromPage(cleanSession, 1);
  const normalized = sanitizeLongTermShardList(
    (shards || []).map((s) => ({ ...s, sessionId: cleanSession })),
    cleanSession,
  );
  if (normalized.length > 0) {
    await upsertLongTermMemoryShards(normalized);
  }
}

function tokenizeBm25Terms(text: string): string[] {
  const norm = normalizeMemoryTextKey(text);
  if (!norm) return [];
  const raw = norm.split(' ');
  const out: string[] = [];
  for (const tok of raw) {
    if (tok.length < 2 || STOP_WORDS.has(tok)) continue;
    out.push(tok);
  }
  return out;
}

export function hybridRetrieveLongTermMemories(options: {
  shards: LongTermMemoryShard[];
  queryText: string;
  queryVector?: number[] | null;
  maxPageInclusive: number;
  topK?: number;
  maxChars?: number;
  includeAdjacentNeighbors?: boolean;
}): LongTermMemorySearchHit[] {
  const {
    shards,
    queryText,
    queryVector,
    maxPageInclusive,
    topK = 8,
    maxChars = 5200,
    includeAdjacentNeighbors = true,
  } = options;
  if (maxPageInclusive < 1 || !Array.isArray(shards) || shards.length === 0) {
    return [];
  }

  // Strictly restrict search to shards outside the 5-turn raw sliding window
  const eligible = shards.filter(
    (s) =>
      s &&
      typeof s.pageNumber === 'number' &&
      s.pageNumber >= 1 &&
      s.pageNumber <= maxPageInclusive &&
      s.content &&
      s.content.trim().length >= 8,
  );
  if (!eligible.length) return [];

  const qTerms = Array.from(new Set(tokenizeBm25Terms(queryText)));
  const normQueryPadded = ` ${normalizeMemoryTextKey(queryText)} `;
  const qVec = Array.isArray(queryVector) ? queryVector : [];

  // Precompute BM25 document frequency & average length over eligible corpus
  const docTokensList = eligible.map((s) =>
    tokenizeBm25Terms(
      [s.content, s.location || '', ...(s.npcs || []), ...(s.keywords || [])].join(' '),
    ),
  );
  const N = eligible.length;
  const avgDl =
    docTokensList.reduce((sum, arr) => sum + arr.length, 0) / Math.max(1, N);
  const dfMap = new Map<string, number>();
  for (const docTerms of docTokensList) {
    const uniq = new Set(docTerms);
    for (const term of qTerms) {
      if (uniq.has(term)) {
        dfMap.set(term, (dfMap.get(term) || 0) + 1);
      }
    }
  }

  const k1 = 1.2;
  const b = 0.75;
  const scored: LongTermMemorySearchHit[] = [];

  for (let i = 0; i < eligible.length; i += 1) {
    const shard = eligible[i];
    const docTerms = docTokensList[i];
    const dl = Math.max(1, docTerms.length);
    const tfMap = new Map<string, number>();
    for (const term of docTerms) {
      tfMap.set(term, (tfMap.get(term) || 0) + 1);
    }

    let rawBm25 = 0;
    for (const term of qTerms) {
      const tf = tfMap.get(term) || 0;
      if (tf === 0) continue;
      const df = dfMap.get(term) || 0;
      const idf = Math.log((N - df + 0.5) / (df + 0.5) + 1);
      const tfNorm = (tf * (k1 + 1)) / (tf + k1 * (1 - b + (b * dl) / Math.max(1, avgDl)));
      rawBm25 += idf * tfNorm;
    }
    const bm25Score = rawBm25 > 0 ? rawBm25 / (rawBm25 + 2.2) : 0;

    // Exact metadata / proper-noun / location / NPC / keyword boost
    let metaPoints = 0;
    const metaTags = [
      shard.location || '',
      ...(shard.npcs || []),
      ...(shard.keywords || []),
    ];
    for (const tag of metaTags) {
      const cleanTag = normalizeMemoryTextKey(tag);
      if (cleanTag.length < 2) continue;
      if (normQueryPadded.includes(` ${cleanTag} `)) {
        metaPoints += cleanTag.includes(' ') ? 0.36 : 0.22;
      } else if (cleanTag.length >= 4 && normQueryPadded.includes(cleanTag)) {
        metaPoints += 0.16;
      }
    }
    const metadataBoost = Math.min(1, metaPoints);

    const hasComparableVector =
      qVec.length > 0 &&
      Array.isArray(shard.vector) &&
      shard.vector.length === qVec.length;
    const cosineScore = hasComparableVector
      ? Math.max(0, Math.min(1, cosineSimilarity(qVec, shard.vector!)))
      : 0;

    const impNorm = Math.min(5, Math.max(1, shard.importance || 3)) / 5;
    const combinedScore = hasComparableVector && cosineScore > 0
      ? cosineScore * 0.50 + bm25Score * 0.28 + metadataBoost * 0.14 + impNorm * 0.08
      : bm25Score * 0.56 + metadataBoost * 0.30 + impNorm * 0.14;

    const passesRelevanceGate = hasComparableVector
      ? cosineScore >= 0.48 || bm25Score >= 0.18 || metadataBoost >= 0.18
      : bm25Score >= 0.16 || metadataBoost >= 0.18;

    if (!passesRelevanceGate) continue;

    scored.push({
      shard,
      score: combinedScore,
      cosineScore,
      bm25Score,
      metadataBoost,
      source: hasComparableVector && cosineScore > 0 ? 'hybrid' : 'bm25_keyword',
    });
  }

  scored.sort(
    (a, b) =>
      b.score - a.score ||
      (b.shard.importance || 3) - (a.shard.importance || 3) ||
      b.shard.pageNumber - a.shard.pageNumber,
  );

  // Pack Top-K primary shards within budget (leaving room for adjacent continuity neighbors)
  const estimateHitChars = (shard: LongTermMemoryShard) =>
    shard.content.length +
    (shard.location?.length || 0) +
    (shard.npcs?.join(', ').length || 0) +
    48;

  const primaryBudget = includeAdjacentNeighbors
    ? Math.floor(maxChars * 0.78)
    : maxChars;
  const picked: LongTermMemorySearchHit[] = [];
  const pickedIds = new Set<string>();
  let charAcc = 64;
  for (const hit of scored) {
    if (picked.length >= topK) break;
    const estLineChars = estimateHitChars(hit.shard);
    if (picked.length > 0 && charAcc + estLineChars > primaryBudget) continue;
    picked.push(hit);
    pickedIds.add(hit.shard.id);
    charAcc += estLineChars;
  }

  if (!includeAdjacentNeighbors || picked.length === 0) {
    return picked;
  }

  // Group eligible shards by pageNumber for O(1) adjacent neighbor lookup (`page + 1` preferred, else `page - 1`)
  const shardsByPage = new Map<number, LongTermMemoryShard[]>();
  for (const s of eligible) {
    const bucket = shardsByPage.get(s.pageNumber);
    if (bucket) bucket.push(s);
    else shardsByPage.set(s.pageNumber, [s]);
  }

  const getTagSet = (s: LongTermMemoryShard): Set<string> => {
    const out = new Set<string>();
    for (const raw of [s.location || '', ...(s.npcs || []), ...(s.keywords || [])]) {
      const k = normalizeMemoryTextKey(raw);
      if (k.length >= 2) out.add(k);
    }
    return out;
  };

  const scoreNeighborAffinity = (anchor: LongTermMemoryShard, cand: LongTermMemoryShard): number => {
    const anchorTags = getTagSet(anchor);
    let overlap = 0;
    for (const tag of getTagSet(cand)) {
      if (anchorTags.has(tag)) overlap += 1;
    }
    return overlap * 10 + (cand.importance || 3);
  };

  const maxNeighborsToAdd = Math.min(4, Math.max(2, Math.floor(topK / 2)));
  const attachedByAnchorId = new Map<string, { before?: LongTermMemorySearchHit; after?: LongTermMemorySearchHit }>();
  let addedNeighbors = 0;

  for (const anchorHit of picked) {
    if (addedNeighbors >= maxNeighborsToAdd) break;
    const anchorPage = anchorHit.shard.pageNumber;
    const candidatePages = [anchorPage + 1, anchorPage - 1].filter(
      (p) => p >= 1 && p <= maxPageInclusive,
    );

    let chosenNeighbor: LongTermMemoryShard | null = null;
    for (const targetPage of candidatePages) {
      const pageShards = (shardsByPage.get(targetPage) || []).filter(
        (cand) => !pickedIds.has(cand.id),
      );
      if (!pageShards.length) continue;
      pageShards.sort(
        (a, b) =>
          scoreNeighborAffinity(anchorHit.shard, b) -
            scoreNeighborAffinity(anchorHit.shard, a) ||
          (b.importance || 3) - (a.importance || 3),
      );
      const best = pageShards[0];
      const estChars = estimateHitChars(best);
      if (charAcc + estChars <= maxChars) {
        chosenNeighbor = best;
        break;
      }
    }

    if (!chosenNeighbor) continue;
    pickedIds.add(chosenNeighbor.id);
    charAcc += estimateHitChars(chosenNeighbor);
    addedNeighbors += 1;

    const neighborHit: LongTermMemorySearchHit = {
      shard: chosenNeighbor,
      score: Math.max(0.05, anchorHit.score * 0.92),
      cosineScore: 0,
      bm25Score: 0,
      metadataBoost: 0,
      source: anchorHit.source,
      isAdjacentNeighbor: true,
    };
    const slot = attachedByAnchorId.get(anchorHit.shard.id) || {};
    if (chosenNeighbor.pageNumber < anchorPage) {
      slot.before = neighborHit;
    } else {
      slot.after = neighborHit;
    }
    attachedByAnchorId.set(anchorHit.shard.id, slot);
  }

  // Emit primary hits with their adjacent neighbor placed immediately before (page - 1) or after (page + 1)
  const expanded: LongTermMemorySearchHit[] = [];
  for (const anchorHit of picked) {
    const slot = attachedByAnchorId.get(anchorHit.shard.id);
    if (slot?.before) expanded.push(slot.before);
    expanded.push(anchorHit);
    if (slot?.after) expanded.push(slot.after);
  }
  return expanded;
}

export function buildHybridLongTermRagPromptBlock(
  hits: LongTermMemorySearchHit[],
  options?: {
    maxItems?: number;
    maxShardChars?: number;
    extendedVrMode?: boolean;
  },
): string {
  if (!hits || hits.length === 0) return '';
  const maxItems = options?.maxItems ?? (options?.extendedVrMode ? 14 : 12);
  const maxShardChars =
    options?.maxShardChars ?? (options?.extendedVrMode ? 1350 : 900);
  const sliced = hits.slice(0, maxItems);
  const lines = sliced.map((h) => {
    const s = h.shard;
    const adjTag = h.isAdjacentNeighbor ? ' · Liền kề' : '';
    const locTag = s.location ? ` [${s.location}]` : '';
    const npcTag = s.npcs && s.npcs.length > 0 ? ` (${s.npcs.slice(0, 4).join(', ')})` : '';
    return `- [Tr. ${s.pageNumber}${adjTag}]${locTag}${npcTag}: ${trimCleanMultiline(s.content, maxShardChars)}`;
  });
  return [
    options?.extendedVrMode
      ? `[KÝ ỨC DÀI HẠN ĐƯỢC GỢI NHỚ (CHẾ ĐỘ VRMMO MỞ RỘNG x2 · TOP ${sliced.length})]`
      : `[KÝ ỨC DÀI HẠN ĐƯỢC GỢI NHỚ (TOP ${sliced.length} MẢNH + MẠCH LIỀN KỀ)]`,
    options?.extendedVrMode
      ? '(Chuỗi nhiệm vụ ẩn, trang bị/pháp bảo & phẩm cấp, công pháp/kỹ năng, giao dịch, tổ đội/bang hội, danh vọng và quan hệ VR/IRL liên quan trực tiếp tới bối cảnh hiện tại):'
      : '(Các sự kiện, lời hứa, vật phẩm, bí mật và mạch trước/sau liền kề liên quan trực tiếp tới bối cảnh/hành động hiện tại):',
    ...lines,
  ].join('\n');
}

// ============================================================================
// DYNAMIC CONTEXT-AWARE NPC DOSSIERS (LATEST IMPRESSION · SECRET · ROLLBACK)
// ============================================================================

export const MAX_DYNAMIC_NPC_DOSSIERS = 48;
export const MAX_NPC_SNAPSHOTS_PER_DOSSIER = 24;

export const UNKNOWN_NPC_LOCATION_LABEL = 'Chưa rõ vị trí';

const NPC_DOSSIER_SCHEMA_KEY_STOPWORDS = new Set([
  'name',
  'ten',
  'location',
  'vitri',
  'diadiem',
  'status',
  'trangthai',
  'role',
  'vaitro',
  'relation',
  'relationship',
  'quanhe',
  'level',
  'capdo',
  'realm',
  'canhgioi',
  'title',
  'chucdanh',
  'hp',
  'mp',
  'sp',
  'exp',
  'xp',
  'gold',
  'money',
  'belly',
  'beli',
  'bounty',
  'inventory',
  'skills',
  'stats',
  'attributes',
  'equipment',
  'notes',
  'note',
  'summary',
  'description',
  'age',
  'gender',
  'race',
  'faction',
  'guild',
  'rank',
  'class',
  'job',
  'affection',
  'haocam',
  'bond',
  'loyalty',
  'trust',
  'mood',
  'state',
  'id',
  'uid',
  'key',
  'type',
  'value',
  'count',
  'max',
  'min',
  'current',
  'total',
]);

// Absolute non-NPC entities: Devil Fruits, skills, ships, locations, organizations, rarities & common Vietnamese words
const NON_NPC_DOMAIN_AND_GARBAGE_EXACT = new Set([
  'cai',
  'loi',
  'phat',
  'nhiet',
  'cuoc',
  'tac',
  'than',
  'chung',
  'kinh',
  'vay',
  'doc',
  'do doc',
  'model',
  'tori',
  'tori tori',
  'yatagarasu',
  'karasu',
  'karasu bunshin',
  'bunshin',
  'jolly roger',
  'jolly',
  'pacifista',
  'amazon lily',
  'amazon',
  'lily',
  'kuja',
  'grove',
  'vanh dai tinh',
  'vanh dai',
  'cay duong thu',
  'duong thu',
  'yarukiman',
  'quyen the',
  'thuong pham',
  'cuc pham',
  'ha pham',
  'trung pham',
  'than thoai',
  'marineford',
  'impel down',
  'chinh quyen the gioi',
  'chinh phu the gioi',
  'hai quan',
  'long cung',
  'long cung thanh',
  'cung dien ryugu',
  'ryugu',
  'sabaody',
  'quan dao sabaody',
  'dao nguoi ca',
  'enies lobby',
  'water 7',
  'wano',
  'wano quoc',
  'dressrosa',
  'alabasta',
  'skypiea',
  'punk hazard',
  'whole cake',
  'elbaf',
  'mariejois',
  'mary geoise',
  'red line',
  'grand line',
  'calm belt',
  'tan the gioi',
  'dai hai trinh',
  'thousand sunny',
  'going merry',
  'moby dick',
  'oro jackson',
  'red force',
  'haki',
  'zoan',
  'logia',
  'paramecia',
  'trai ac quy',
  'thuc tinh',
  'that vu hai',
  'tu hoang',
  'ngu lao tinh',
  'thien long nhan',
  'cach mang quan',
  'quan cach mang',
  'hai tac',
  'bang mu rom',
  'mu rom',
  'nguoi ca',
  'tien ca',
  // Common Vietnamese capitalized sentence-start words & ordinary nouns/adjectives/verbs
  'anh',
  'bong',
  'tieng',
  'con',
  'ngon',
  'dong',
  'lan',
  'bau',
  'khi',
  'hoi',
  'suc',
  'luc',
  'don',
  'chieu',
  'kiem',
  'dao',
  'thuong',
  'mui',
  'buoc',
  'mat',
  'tay',
  'chan',
  'dau',
  'vai',
  'nguc',
  'tim',
  'mau',
  'nuoc',
  'lua',
  'gio',
  'set',
  'dat',
  'troi',
  'bien',
  'song',
  'may',
  'mua',
  'dem',
  'ngay',
  'sang',
  'chieu',
  'toi',
  'noi',
  'cho',
  'phia',
  'ben',
  'tren',
  'duoi',
  'trong',
  'ngoai',
  'giua',
  'truoc',
  'sau',
  'canh',
  'gan',
  'xa',
  'moi',
  'tat',
  'tung',
  'nhieu',
  'hon',
  'kem',
  'rat',
  'qua',
  'that',
  'chi',
  'da',
  'dang',
  'se',
  'van',
  'cu',
  'lien',
  'chot',
  'dot',
  'bay',
  'nay',
  'mai',
  'xua',
  'lon',
  'nho',
  'cao',
  'thap',
  'dai',
  'ngan',
  'manh',
  'yeu',
  'nhanh',
  'cham',
  'nong',
  'lanh',
  'trang',
  'den',
  'xanh',
  'vang',
  'xam',
  'bac',
  'ngoc',
  'sat',
  'thep',
  'cat',
  'bui',
  'khoi',
  'suong',
  'tuyet',
  'bang',
  'bao',
  'giong',
  'sam',
  'chop',
  'tran',
  'buoi',
  'chuong',
  'phan',
  'muc',
  'khung',
  'hop',
  'tui',
  'ruong',
  'kho',
  'cua',
  'cong',
  'tuong',
  'san',
  'cau',
  'duong',
  'pho',
  'vuon',
  'phong',
  'sanh',
  'dien',
  'thap',
  'thanh',
  'lang',
  'thi',
  'quan',
  'huyen',
  'tinh',
  'vinh',
  'cang',
  'tau',
  'thuyen',
  'buom',
  'cot',
  'neo',
  'bai',
  'nui',
  'doi',
  'rung',
  'cay',
  'hoa',
  'goc',
  'hang',
  'vuc',
  'suoi',
  'thac',
  'dam',
  'lay',
  'thien',
  'dia',
  'nhan',
  'quy',
  'tien',
  'vuong',
  'hoang',
  'hau',
  'soai',
  'binh',
  'linh',
  'doan',
  'hoi',
  'phai',
  'tong',
  'mon',
  'gia',
  'toc',
  'nha',
  'nguoi',
  'khach',
  'chu',
  'thay',
  'tro',
  'ban',
  'thu',
  'dich',
  'ngai',
  'han',
  'nang',
  'chang',
  'thiep',
  'tram',
  'chinh',
  'nhung',
  'tuy',
  'boi',
  'nen',
  'neu',
  'cung',
  'voi',
  'hay',
  'hoac',
  'deu',
  'lai',
  'nua',
  'them',
  'bot',
  'thoi',
  'luon',
  'danh',
  'von',
  'thuc',
  'hien',
  'bat',
  'ngo',
  'hinh',
  'khac',
  'dac',
  'biet',
  'nguy',
  'hiem',
  'khung',
  'khiep',
  'tuyet',
  'hoan',
  'hao',
  'toan',
  'rieng',
  'dung',
  'sai',
  'tot',
  'xau',
  'dep',
  'song',
  'chet',
  'sinh',
  'nhin',
  'nghe',
  'hieu',
  'nghi',
  'muon',
  'phai',
  'can',
  'khong',
  'chua',
  'the',
  'nao',
  'sao',
  'day',
  'kia',
  'roi',
  'xong',
  'het',
  'the gioi',
  'hien tai',
  'tinh hinh',
  'tinh trang',
  'trang thai',
  'hau dai',
  'thong so',
  'chi tiet',
  'ket qua',
  'muc tieu',
  'nhiem vu',
  'su kien',
  'bi mat',
  'kho bau',
  'truyen thuyet',
  'thoi dai',
  'thoi gian',
  'khong gian',
  'khi tuc',
  'ap luc',
  'uy ap',
  'sat khi',
  'linh khi',
  'cuoc chien',
  'tran chien',
  'dai chien',
  'loi noi',
  'loi hua',
  'cai chet',
  'cai gia',
  'cai ten',
  'nhiet do',
  'nhiet huyet',
  'kinh hai',
  'kinh ngac',
  'kinh hoang',
  'chung ta',
  'chung toi',
  'chung no',
  'chung han',
]);

// Regex rejecting Devil Fruits, techniques, ships, places, organizations, rarities & broken quote fragments
const NON_NPC_DOMAIN_AND_GARBAGE_RE =
  /(?:['’"“”`]|^\d|\b(?:trái\s+ác\s+quỷ|model|mô\s*hình|thức\s*tỉnh|bunshin|yatagarasu|karasu|tori\s+tori|gomu\s+gomu|mero\s+mero|gura\s+gura|pika\s+pika|magu\s+magu|hie\s+hie|ope\s+ope|suna\s+suna|mera\s+mera|yami\s+yami|goro\s+goro|hana\s+hana|hito\s+hito|uo\s+uo|haki|nhẫn\s*thuật|công\s*pháp|tâm\s*pháp|chiêu\s*thức|kỹ\s*năng|bí\s*kíp|tuyệt\s*kỹ|hệ\s*(?:zoan|logia|paramecia)|thần\s*thoại|thượng\s*phẩm|cực\s*phẩm|hạ\s*phẩm|trung\s*phẩm|quyền\s*thế|jolly\s*roger|pacifista|vành\s*đai|cây\s*dương\s*thụ|dương\s*thụ|yarukiman|grove|amazon\s*lily|kuja|marineford|impel\s*down|enies\s*lobby|sabaody|thousand\s*sunny|going\s*merry|moby\s*dick|oro\s*jackson|red\s*force|mary\s*geoise|mariejois|long\s*cung|ryugu|red\s*line|grand\s*line|calm\s*belt|chính\s*quyền|chính\s*phủ|hải\s*quân|thế\s*giới|tân\s*thế\s*giới|đại\s*hải\s*trình|quần\s*đảo|hòn\s*đảo|đảo\s+|cung\s*điện|vương\s*quốc|tổng\s*bộ|căn\s*cứ|nhà\s*ngục|ngục\s*tối|thành\s*phố|thị\s*trấn|bến\s*cảng|thương\s*cảng|chiến\s*hạm|hạm\s*đội|con\s*tàu|chiếc\s*tàu|băng\s*hải\s*tặc|băng\s*mũ\s*rơm|bộ\s*tộc|đế\s*chế|liên\s*minh|tổ\s*chức|hiệp\s*hội|công\s*hội|tông\s*môn|học\s*viện|gia\s*tộc|vùng\s*biển|biển\s*(?:đông|tây|nam|bắc|xanh|đỏ)|khu\s*rừng|khu\s*vực|cái\s+|lời\s+|cuộc\s+)\b)/iu;

// Canonical deduplication table for recurring multi-alias characters
const CANONICAL_NPC_ALIAS_MAP: Record<string, string> = {
  luffy: 'Monkey D. Luffy',
  'monkey d luffy': 'Monkey D. Luffy',
  'monkey d. luffy': 'Monkey D. Luffy',
  'mu rom luffy': 'Monkey D. Luffy',
  zoro: 'Roronoa Zoro',
  'roronoa zoro': 'Roronoa Zoro',
  chopper: 'Tony Tony Chopper',
  'tony chopper': 'Tony Tony Chopper',
  'tony tony chopper': 'Tony Tony Chopper',
  robin: 'Nico Robin',
  'nico robin': 'Nico Robin',
  sanji: 'Vinsmoke Sanji',
  'vinsmoke sanji': 'Vinsmoke Sanji',
  nami: 'Nami',
  usopp: 'Usopp',
  franky: 'Franky',
  brook: 'Brook',
  jinbe: 'Jinbe',
  jinbei: 'Jinbe',
  hancock: 'Boa Hancock',
  'boa hancock': 'Boa Hancock',
  'nu hoang boa': 'Boa Hancock',
  'nu hoang hancock': 'Boa Hancock',
  'nu hoang boa hancock': 'Boa Hancock',
  'nu hoang hai tac boa': 'Boa Hancock',
  'nu hoang hai tac hancock': 'Boa Hancock',
  'nu hoang hai tac boa hancock': 'Boa Hancock',
  'nu de boa': 'Boa Hancock',
  'nu de hancock': 'Boa Hancock',
  'nu de boa hancock': 'Boa Hancock',
  'xa co boa': 'Boa Hancock',
  'xa co hancock': 'Boa Hancock',
  'xa co boa hancock': 'Boa Hancock',
  rayleigh: 'Silvers Rayleigh',
  'silvers rayleigh': 'Silvers Rayleigh',
  'vua bong toi rayleigh': 'Silvers Rayleigh',
  'vua bong toi silvers rayleigh': 'Silvers Rayleigh',
  sakazuki: 'Akainu / Sakazuki',
  akainu: 'Akainu / Sakazuki',
  'akainu sakazuki': 'Akainu / Sakazuki',
  'doc sakazuki': 'Akainu / Sakazuki',
  'do doc sakazuki': 'Akainu / Sakazuki',
  'thuy su do doc sakazuki': 'Akainu / Sakazuki',
  'do doc akainu': 'Akainu / Sakazuki',
  'thuy su do doc akainu': 'Akainu / Sakazuki',
  kizaru: 'Kizaru / Borsalino',
  borsalino: 'Kizaru / Borsalino',
  'kizaru borsalino': 'Kizaru / Borsalino',
  'doc kizaru': 'Kizaru / Borsalino',
  'do doc kizaru': 'Kizaru / Borsalino',
  'do doc borsalino': 'Kizaru / Borsalino',
  aokiji: 'Aokiji / Kuzan',
  kuzan: 'Aokiji / Kuzan',
  'aokiji kuzan': 'Aokiji / Kuzan',
  'doc aokiji': 'Aokiji / Kuzan',
  'do doc aokiji': 'Aokiji / Kuzan',
  'do doc kuzan': 'Aokiji / Kuzan',
  neptune: 'Vua Neptune',
  'vua neptune': 'Vua Neptune',
  'vua nguoi ca neptune': 'Vua Neptune',
  shirahoshi: 'Công chúa Shirahoshi',
  'cong chua shirahoshi': 'Công chúa Shirahoshi',
  'cong chua tien ca shirahoshi': 'Công chúa Shirahoshi',
  sengoku: 'Sengoku',
  'thuy su do doc sengoku': 'Sengoku',
  garp: 'Monkey D. Garp',
  'monkey d garp': 'Monkey D. Garp',
  'pho do doc garp': 'Monkey D. Garp',
  mihawk: 'Dracule Mihawk',
  'dracule mihawk': 'Dracule Mihawk',
  shanks: 'Shanks',
  'toc do shanks': 'Shanks',
  roger: 'Gol D. Roger',
  'gol d roger': 'Gol D. Roger',
  'vua hai tac roger': 'Gol D. Roger',
  ace: 'Portgas D. Ace',
  'portgas d ace': 'Portgas D. Ace',
  law: 'Trafalgar Law',
  'trafalgar law': 'Trafalgar Law',
  'trafalgar d water law': 'Trafalgar Law',
  doflamingo: 'Donquixote Doflamingo',
  'donquixote doflamingo': 'Donquixote Doflamingo',
  kuma: 'Bartholomew Kuma',
  'bartholomew kuma': 'Bartholomew Kuma',
  shakky: 'Shakky',
  gloriosa: 'Gloriosa',
  nyon: 'Bà Nyon',
  sandersonia: 'Boa Sandersonia',
  'boa sandersonia': 'Boa Sandersonia',
  marigold: 'Boa Marigold',
  'boa marigold': 'Boa Marigold',
};

// Ordered longest-compound-first so multi-word titles like "Nữ Hoàng Hải Tặc " or "Thủy Sư Đô Đốc " strip cleanly
const BROKEN_TITLE_PREFIX_STRIP_RE =
  /^(?:nữ\s+hoàng\s+hải\s+tặc|nữ\s+đế\s+hải\s+tặc|vua\s+hải\s+tặc|vua\s+bóng\s+tối|vua\s+người\s+cá|công\s+chúa\s+tiên\s+cá|công\s+chúa\s+người\s+cá|hoàng\s+đế\s+hải\s+tặc|thủy\s+sư\s+đô\s+đốc(?:\s+hải\s+quân)?|phó\s+đô\s+đốc(?:\s+hải\s+quân)?|chuẩn\s+đô\s+đốc(?:\s+hải\s+quân)?|đại\s+đô\s+đốc|đô\s+đốc(?:\s+hải\s+quân)?|đại\s+tướng(?:\s+hải\s+quân)?|đại\s+tá(?:\s+hải\s+quân)?|trung\s+tá|thiếu\s+tá|phó\s+thuyền\s+trưởng|thuyền\s+trưởng(?:\s+hải\s+tặc)?|tứ\s+hoàng|thất\s+vũ\s+hải|ngũ\s+lão\s+tinh|siêu\s+tân\s+tinh|đại\s+trưởng\s+lão|xà\s+cơ|nữ\s+hoàng|nữ\s+đế|hoàng\s+hậu|quốc\s+vương|hoàng\s+đế|vua|công\s+chúa|hoàng\s+tử|thái\s+tử|vương\s+tử|đội\s+trưởng|tướng\s+quân|tiến\s+sĩ|bác\s+sĩ|giáo\s+sư|sư\s+phụ|trưởng\s+lão|tông\s+chủ|bang\s+chủ|giáo\s+chủ|môn\s+chủ|điện\s+chủ|cung\s+chủ|thành\s+chủ|đảo\s+chủ|tộc\s+trưởng|hiệu\s+trưởng|thủ\s+lĩnh|lãnh\s+chúa|công\s+tước|hầu\s+tước|bá\s+tước|tử\s+tước|nam\s+tước|thánh\s+nữ|thần\s+nữ|ma\s+vương|quỷ\s+vương|kiếm\s+thánh|kiếm\s+vương|võ\s+thánh|đại\s+sư|tiên\s+tử|ma\s+tôn|đạo\s+tôn|thiên\s+đế|thiên\s+tôn|nhà\s+khảo\s+cổ|thợ\s+đóng\s+tàu|kiếm\s+sĩ|hoa\s+tiêu|xạ\s+thủ|đầu\s+bếp|nhạc\s+công|thiếu\s+gia|tiểu\s+thư|công\s+tử|phu\s+nhân|lão\s+gia|lão\s+bà|bà\s+lão|hải\s+tặc|hải\s+quân|đốc)\s+/iu;

const PURE_NPC_TITLE_ONLY_RE =
  /^(?:nữ\s+hoàng\s+hải\s+tặc|nữ\s+đế\s+hải\s+tặc|vua\s+hải\s+tặc|vua\s+bóng\s+tối|vua\s+người\s+cá|công\s+chúa\s+tiên\s+cá|thủy\s+sư\s+đô\s+đốc(?:\s+hải\s+quân)?|phó\s+đô\s+đốc(?:\s+hải\s+quân)?|đô\s+đốc(?:\s+hải\s+quân)?|phó\s+thuyền\s+trưởng|thuyền\s+trưởng(?:\s+hải\s+tặc)?|tứ\s+hoàng|thất\s+vũ\s+hải|ngũ\s+lão\s+tinh|siêu\s+tân\s+tinh|xà\s+cơ|nữ\s+hoàng|nữ\s+đế|hoàng\s+hậu|quốc\s+vương|hoàng\s+đế|vua|công\s+chúa|hoàng\s+tử|thái\s+tử|vương\s+tử|đội\s+trưởng|tướng\s+quân|đại\s+tướng|tiến\s+sĩ|bác\s+sĩ|sư\s+phụ|trưởng\s+lão|tông\s+chủ|bang\s+chủ|giáo\s+chủ|hiệu\s+trưởng|tộc\s+trưởng|thủ\s+lĩnh|lãnh\s+chúa)$/iu;

function stripLeadingNpcTitlePrefix(raw: string): string {
  let cur = String(raw || '').trim();
  for (let i = 0; i < 3; i += 1) {
    const next = cur.replace(BROKEN_TITLE_PREFIX_STRIP_RE, '').trim();
    if (!next || next === cur) break;
    cur = next;
  }
  return cur;
}

const MC_EPITHET_STOP_TOKENS = new Set([
  'qua',
  'than',
  'dai',
  'nhan',
  'vua',
  'hai',
  'tac',
  'thuyen',
  'truong',
  'do',
  'doc',
  'ngai',
  'ten',
  'ke',
  'chua',
  'chu',
  'de',
  'vuong',
  'ton',
  'su',
  'phu',
  'tien',
  'ma',
  'quy',
  'thanh',
  'hoang',
  'cong',
  'tu',
  'thieu',
  'gia',
  'lao',
  'to',
  'cao',
  'thu',
]);

function buildMcCoreTokenSet(options?: {
  mcName?: string;
  mvuState?: unknown;
  extraAliases?: string[];
}): Set<string> {
  const out = new Set<string>();
  const rawNames = [
    options?.mcName || '',
    extractMcNameFromMvuState(options?.mvuState),
    ...(options?.extraAliases || []),
  ];
  for (const raw of rawNames) {
    const rawStr = String(raw || '').trim();
    if (!rawStr) continue;
    // Split compound strings like "Jin — Quạ Thần" or "Quạ Thần (Jin)" into clean segments
    const segments = rawStr
      .split(/[()[\]—–\-·|/,;:]+/)
      .map((s) => s.replace(/['’"“”`*_]+/g, ' ').replace(/\s+/g, ' ').trim())
      .filter(Boolean);
    const allPieces = [
      rawStr.replace(/\([^)]*\)/g, ' ').replace(/['’"“”`*_]+/g, ' ').replace(/\s+/g, ' ').trim(),
      ...segments,
    ];
    for (const piece of allPieces) {
      const norm = normalizeMemoryTextKey(piece);
      if (!norm || norm.length < 2) continue;
      out.add(norm);
      const parts = norm.split(' ').filter((p) => p.length >= 2);
      if (parts.length === 1) {
        if (!MC_EPITHET_STOP_TOKENS.has(parts[0])) {
          out.add(parts[0]);
        }
      } else if (parts.length >= 2) {
        const last = parts[parts.length - 1];
        if (last.length >= 2 && !MC_EPITHET_STOP_TOKENS.has(last)) {
          out.add(last);
        }
        const first = parts[0];
        if (first.length >= 3 && !MC_EPITHET_STOP_TOKENS.has(first)) {
          out.add(first);
        }
      }
    }
  }
  return out;
}

export function isMcNameOrVariant(
  rawName: string,
  mcKeys: Set<string>,
  mcCoreTokens?: Set<string>,
): boolean {
  const clean = String(rawName || '')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/['’"“”`*_—–\-·|/,;:]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return true;
  const norm = normalizeMemoryTextKey(clean);
  const charKey = normalizeCharacterKey(clean);
  if (!norm || !charKey) return true;
  if (mcKeys.has(norm) || mcKeys.has(charKey)) return true;

  const strippedTitle = stripLeadingNpcTitlePrefix(clean);
  if (strippedTitle) {
    const stNorm = normalizeMemoryTextKey(strippedTitle);
    const stKey = normalizeCharacterKey(strippedTitle);
    if (mcKeys.has(stNorm) || mcKeys.has(stKey)) return true;
  }

  if (mcCoreTokens && mcCoreTokens.size > 0) {
    const tokens = norm.split(' ').filter(Boolean);
    for (const mcTok of mcCoreTokens) {
      if (!mcTok || mcTok.length < 2) continue;
      if (mcTok.includes(' ')) {
        if (norm === mcTok || ` ${norm} `.includes(` ${mcTok} `)) return true;
      } else {
        // Exact token-level match blocks "Thần Jin", "Quạ Thần Jin", "Jin đại nhân", "Thần' Jin" while sparing "Jinbe"
        if (tokens.includes(mcTok)) return true;
      }
    }
  }
  return false;
}

const CANONICAL_ALIAS_TARGET_KEYS = new Set(
  Object.values(CANONICAL_NPC_ALIAS_MAP).map((v) => normalizeMemoryTextKey(v)),
);

function rankRosterCandidateName(display: string): [number, number, number, number] {
  const norm = normalizeMemoryTextKey(display);
  const stripped = stripLeadingNpcTitlePrefix(display);
  const strippedNorm = normalizeMemoryTextKey(stripped);
  const isAliasTarget = CANONICAL_ALIAS_TARGET_KEYS.has(norm) ? 1 : 0;
  const hasLeadingTitle = strippedNorm && strippedNorm !== norm ? 1 : 0;
  const coreWordCount = strippedNorm ? strippedNorm.split(' ').filter(Boolean).length : 0;
  return [isAliasTarget, hasLeadingTitle ? 0 : 1, coreWordCount, stripped.length];
}

function compareRosterRankDesc(
  a: [number, number, number, number],
  b: [number, number, number, number],
): number {
  for (let i = 0; i < 4; i += 1) {
    if (b[i] !== a[i]) return b[i] - a[i];
  }
  return 0;
}

function resolveNameAgainstRoster(
  clean: string,
  extraRosterNames: string[],
): string {
  if (!extraRosterNames.length) return '';
  const selfNorm = normalizeMemoryTextKey(clean);
  const selfStripped = stripLeadingNpcTitlePrefix(clean);
  const selfCoreNorm = normalizeMemoryTextKey(selfStripped) || selfNorm;
  if (!selfCoreNorm) return '';
  const selfHasTitle = selfCoreNorm !== selfNorm;
  const selfCoreTokens = selfCoreNorm.split(' ').filter(Boolean);
  const selfRank = rankRosterCandidateName(clean);

  // Build normalized & ranked roster candidates (preferring canonical/untitled fuller names)
  interface RankedRosterEntry {
    display: string;
    norm: string;
    coreNorm: string;
    coreTokens: string[];
    slashParts: string[];
    rank: [number, number, number, number];
  }
  const uniqueByNorm = new Map<string, RankedRosterEntry>();
  for (const rawR of extraRosterNames) {
    const rClean = trimClean(
      String(rawR || '')
        .replace(/^[-•*]\s*/, '')
        .replace(/\([^)]*\)/g, '')
        .replace(/[*_`]+/g, '')
        .replace(/\s+/g, ' ')
        .trim(),
      64,
    );
    if (!rClean) continue;
    const rNorm = normalizeMemoryTextKey(rClean);
    if (!rNorm) continue;
    const rStripped = stripLeadingNpcTitlePrefix(rClean);
    const rCoreNorm = normalizeMemoryTextKey(rStripped) || rNorm;
    if (!rCoreNorm || PURE_NPC_TITLE_ONLY_RE.test(rClean)) continue;
    // Map through CANONICAL_NPC_ALIAS_MAP if possible so roster itself reflects canonical full names
    const mapped =
      CANONICAL_NPC_ALIAS_MAP[rNorm] ||
      CANONICAL_NPC_ALIAS_MAP[rCoreNorm] ||
      rClean;
    const mNorm = normalizeMemoryTextKey(mapped);
    if (!mNorm || uniqueByNorm.has(mNorm)) continue;
    const mStripped = stripLeadingNpcTitlePrefix(mapped);
    const mCoreNorm = normalizeMemoryTextKey(mStripped) || mNorm;
    const slashParts = mapped
      .split('/')
      .map((p) => normalizeMemoryTextKey(stripLeadingNpcTitlePrefix(p.trim())))
      .filter((p) => p.length >= 2);
    uniqueByNorm.set(mNorm, {
      display: mapped,
      norm: mNorm,
      coreNorm: mCoreNorm,
      coreTokens: mCoreNorm.split(' ').filter(Boolean),
      slashParts,
      rank: rankRosterCandidateName(mapped),
    });
  }

  const ranked = Array.from(uniqueByNorm.values()).sort((a, b) =>
    compareRosterRankDesc(a.rank, b.rank),
  );
  if (!ranked.length) return '';

  // 1) Exact stripped-base match (e.g., "Đô Đốc Zephyr" <-> "Zephyr", "Thuyền trưởng Kuro" <-> "Kuro")
  for (const cand of ranked) {
    if (cand.norm === selfNorm) continue;
    if (
      cand.coreNorm === selfCoreNorm ||
      cand.slashParts.includes(selfCoreNorm)
    ) {
      if (compareRosterRankDesc(cand.rank, selfRank) < 0) {
        return cand.display;
      }
    }
  }

  // 2) Prefix or Suffix token match against fuller multi-word roster NPCs
  // e.g. "Nữ Hoàng Hải Tặc Boa" (core: ["boa"]) -> "Boa Hancock" (["boa", "hancock"])
  //      "Công chúa Vivi" (core: ["vivi"]) -> "Nefertari Vivi" (["nefertari", "vivi"])
  //      "Vua Arthur" (core: ["arthur"]) -> "Arthur Pendragon" (["arthur", "pendragon"])
  const canMatchSubTokens =
    selfCoreTokens.length >= 2 ||
    (selfCoreTokens.length === 1 && selfCoreTokens[0].length >= 3);
  if (canMatchSubTokens) {
    const matchedTargets = new Map<string, RankedRosterEntry>();
    for (const cand of ranked) {
      if (cand.norm === selfNorm) continue;
      if (cand.coreTokens.length <= selfCoreTokens.length) continue;
      const isPrefix = selfCoreTokens.every((t, idx) => cand.coreTokens[idx] === t);
      const offset = cand.coreTokens.length - selfCoreTokens.length;
      const isSuffix = selfCoreTokens.every(
        (t, idx) => cand.coreTokens[offset + idx] === t,
      );
      if (!isPrefix && !isSuffix) continue;
      // Group matches by their coreNorm so titled duplicates of the same person count as 1 target
      const prevTarget = matchedTargets.get(cand.coreNorm);
      if (!prevTarget || compareRosterRankDesc(cand.rank, prevTarget.rank) < 0) {
        matchedTargets.set(cand.coreNorm, cand);
      }
    }
    if (matchedTargets.size === 1) {
      const only = Array.from(matchedTargets.values())[0];
      if (selfHasTitle || compareRosterRankDesc(only.rank, selfRank) < 0 || only.coreTokens.length > selfCoreTokens.length) {
        return only.display;
      }
    }
  }

  return '';
}

export function canonicalizeNpcDossierName(
  rawName: string,
  extraRosterNames: string[] = [],
): string {
  const clean = trimClean(
    String(rawName || '')
      .replace(/^[-•*]\s*/, '')
      .replace(/\([^)]*\)/g, '')
      .replace(/[*_`]+/g, '')
      .replace(/\s+/g, ' ')
      .trim(),
    64,
  );
  if (!clean) return '';

  const fullNorm = normalizeMemoryTextKey(clean);
  if (CANONICAL_NPC_ALIAS_MAP[fullNorm]) {
    return CANONICAL_NPC_ALIAS_MAP[fullNorm];
  }

  let stepStr = clean;
  for (let i = 0; i < 3; i += 1) {
    const nextStep = stepStr.replace(BROKEN_TITLE_PREFIX_STRIP_RE, '').trim();
    if (!nextStep || nextStep === stepStr) break;
    stepStr = nextStep;
    const stepNorm = normalizeMemoryTextKey(stepStr);
    if (stepNorm && CANONICAL_NPC_ALIAS_MAP[stepNorm]) {
      return CANONICAL_NPC_ALIAS_MAP[stepNorm];
    }
  }
  const stripped = stepStr;

  if (extraRosterNames.length > 0) {
    const rosterMatch = resolveNameAgainstRoster(clean, extraRosterNames);
    if (rosterMatch) return rosterMatch;
  }

  const withoutBrokenPrefix = /^đốc\s+/iu.test(clean) && stripped ? stripped : clean;
  return withoutBrokenPrefix;
}

function buildTrustedShortNameKeySet(
  trustedShortNames?: Iterable<string> | null,
): Set<string> {
  const out = new Set<string>();
  if (!trustedShortNames) return out;
  for (const raw of trustedShortNames) {
    const clean = trimClean(String(raw || ''), 64);
    if (!clean) continue;
    const norm = normalizeMemoryTextKey(clean);
    if (norm && !norm.includes(' ') && clean.length >= 2 && clean.length < 4) {
      out.add(norm);
    }
  }
  return out;
}

export function isValidNpcDossierName(
  name: string,
  options?: {
    trustedShortNames?: Iterable<string> | null;
  },
): boolean {
  const clean = trimClean(String(name || ''), 64);
  if (clean.length < 2) return false;
  if (/['’"“”`:;!?[\]{}<>=+*#\\]/.test(clean)) return false;
  const norm = normalizeMemoryTextKey(clean);
  if (!norm || norm.length < 2) return false;
  if (PURE_NPC_TITLE_ONLY_RE.test(clean)) return false;
  const compactAscii = norm.replace(/\s+/g, '');
  if (
    NPC_DOSSIER_SCHEMA_KEY_STOPWORDS.has(norm) ||
    NPC_DOSSIER_SCHEMA_KEY_STOPWORDS.has(compactAscii)
  ) {
    return false;
  }
  if (VIETNAMESE_NPC_PRONOUN_TITLE_STOPWORDS.has(norm)) return false;
  if (GENERIC_NON_NPC_KEYS.has(norm)) return false;
  const trustedShortKeys = buildTrustedShortNameKeySet(options?.trustedShortNames);
  const tokens = norm.split(' ').filter(Boolean);
  if (tokens.length > 5) return false;

  // Strict rule: 1-word names shorter than 4 characters (e.g., "Doc") are ONLY allowed if explicitly listed in MVU / Lorebook
  if (tokens.length === 1 && clean.length < 4) {
    if (!/\p{Lu}/u.test(clean)) return false;
    if (
      NON_NPC_SINGLE_WORDS.has(tokens[0]) ||
      COMMON_CAPITALIZED_STARTERS.has(tokens[0]) ||
      STOP_WORDS.has(tokens[0])
    ) {
      return false;
    }
    if (!trustedShortKeys.has(norm)) return false;
    return true;
  }

  if (NON_NPC_DOMAIN_AND_GARBAGE_EXACT.has(norm)) return false;
  const isCanonicalTarget = CANONICAL_ALIAS_TARGET_KEYS.has(norm);
  if (!isCanonicalTarget) {
    if (NON_NPC_GROUP_OR_PLACE_RE.test(clean)) return false;
    if (NON_NPC_DOMAIN_AND_GARBAGE_RE.test(clean)) return false;
    // If name carries a leading title (e.g. "Đô Đốc Doc"), its core name must also be valid
    const strippedCore = stripLeadingNpcTitlePrefix(clean);
    if (
      strippedCore &&
      normalizeMemoryTextKey(strippedCore) !== norm &&
      !isValidNpcDossierName(strippedCore, options)
    ) {
      return false;
    }
  }
  // Reject repeated syllable Devil Fruit patterns (e.g. "Tori Tori", "Gomu Gomu")
  if (tokens.length === 2 && tokens[0] === tokens[1]) return false;
  // Reject all-lowercase single ASCII/key-like tokens (e.g. "name", "location", "status")
  if (tokens.length === 1 && !/\p{Lu}/u.test(clean)) return false;
  if (
    tokens.length === 1 &&
    (NON_NPC_SINGLE_WORDS.has(tokens[0]) ||
      COMMON_CAPITALIZED_STARTERS.has(tokens[0]) ||
      STOP_WORDS.has(tokens[0]) ||
      BLOCKED_GARBAGE_KEYWORDS.has(tokens[0]))
  ) {
    return false;
  }
  if (
    tokens.length >= 2 &&
    !isCanonicalTarget &&
    tokens.every(
      (t) =>
        NON_NPC_SINGLE_WORDS.has(t) ||
        COMMON_CAPITALIZED_STARTERS.has(t) ||
        STOP_WORDS.has(t) ||
        VIETNAMESE_NPC_PRONOUN_TITLE_STOPWORDS.has(t) ||
        NON_NPC_DOMAIN_AND_GARBAGE_EXACT.has(t),
    )
  ) {
    return false;
  }
  return true;
}

export function validateAndCanonicalizeNpcDossierName(
  rawName: string,
  options?: {
    mcName?: string;
    mvuState?: unknown;
    extraAliases?: string[];
    rosterNames?: string[];
    trustedShortNames?: Iterable<string> | null;
  },
): string {
  const rawStr = String(rawName || '').trim();
  if (!rawStr) return '';
  const mcKeys = buildMcExclusionKeySet(options);
  const mcCoreTokens = buildMcCoreTokenSet(options);
  if (isMcNameOrVariant(rawStr, mcKeys, mcCoreTokens)) return '';
  const canonical = canonicalizeNpcDossierName(rawStr, options?.rosterNames || []);
  if (!canonical) return '';
  if (isMcNameOrVariant(canonical, mcKeys, mcCoreTokens)) return '';
  if (!isValidNpcDossierName(canonical, { trustedShortNames: options?.trustedShortNames })) {
    return '';
  }
  return canonical;
}

// ============================================================================
// PARAGRAPH-LOCAL GEOGRAPHICAL LOCATION EXTRACTOR (NEVER USES MC TITLES)
// ============================================================================

const KNOWN_GEOGRAPHICAL_PLACES: Array<{ re: RegExp; label: string }> = [
  { re: /(?:^|[^\p{L}\p{N}])(?:đảo\s*người\s*cá)(?=$|[^\p{L}\p{N}])/iu, label: 'Đảo Người Cá' },
  { re: /(?:^|[^\p{L}\p{N}])(?:cung\s*điện\s*ryugu|long\s*cung\s*thành|long\s*cung|ryugu)(?=$|[^\p{L}\p{N}])/iu, label: 'Cung điện Ryugu' },
  { re: /(?:^|[^\p{L}\p{N}])(?:amazon\s*lily|đảo\s*nữ\s*nhi|vương\s*quốc\s*kuja)(?=$|[^\p{L}\p{N}])/iu, label: 'Amazon Lily' },
  { re: /(?:^|[^\p{L}\p{N}])(?:quần\s*đảo\s*sabaody|sabaody)(?=$|[^\p{L}\p{N}])/iu, label: 'Quần đảo Sabaody' },
  { re: /(?:^|[^\p{L}\p{N}])(?:impel\s*down|đại\s*ngục\s*impel\s*down)(?=$|[^\p{L}\p{N}])/iu, label: 'Impel Down' },
  { re: /(?:^|[^\p{L}\p{N}])(?:marineford|tổng\s*bộ\s*hải\s*quân)(?=$|[^\p{L}\p{N}])/iu, label: 'Marineford' },
  { re: /(?:^|[^\p{L}\p{N}])(?:enies\s*lobby)(?=$|[^\p{L}\p{N}])/iu, label: 'Enies Lobby' },
  { re: /(?:^|[^\p{L}\p{N}])(?:water\s*7)(?=$|[^\p{L}\p{N}])/iu, label: 'Water 7' },
  { re: /(?:^|[^\p{L}\p{N}])(?:wano\s*quốc|đất\s*nước\s*wano)(?=$|[^\p{L}\p{N}])/iu, label: 'Wano Quốc' },
  { re: /(?:^|[^\p{L}\p{N}])(?:dressrosa)(?=$|[^\p{L}\p{N}])/iu, label: 'Dressrosa' },
  { re: /(?:^|[^\p{L}\p{N}])(?:alabasta)(?=$|[^\p{L}\p{N}])/iu, label: 'Alabasta' },
  { re: /(?:^|[^\p{L}\p{N}])(?:skypiea|đảo\s*trên\s*trời)(?=$|[^\p{L}\p{N}])/iu, label: 'Skypiea' },
  { re: /(?:^|[^\p{L}\p{N}])(?:punk\s*hazard)(?=$|[^\p{L}\p{N}])/iu, label: 'Punk Hazard' },
  { re: /(?:^|[^\p{L}\p{N}])(?:đảo\s*bánh|whole\s*cake(?:\s*island)?)(?=$|[^\p{L}\p{N}])/iu, label: 'Whole Cake Island' },
  { re: /(?:^|[^\p{L}\p{N}])(?:elbaf)(?=$|[^\p{L}\p{N}])/iu, label: 'Elbaf' },
  { re: /(?:^|[^\p{L}\p{N}])(?:mariejois|mary\s*geoise|thánh\s*địa\s*mary\s*geoise)(?=$|[^\p{L}\p{N}])/iu, label: 'Thánh địa Mary Geoise' },
  { re: /(?:^|[^\p{L}\p{N}])(?:thousand\s*sunny)(?=$|[^\p{L}\p{N}])/iu, label: 'Tàu Thousand Sunny' },
  { re: /(?:^|[^\p{L}\p{N}])(?:quán\s*bar\s*(?:của\s*)?shakky)(?=$|[^\p{L}\p{N}])/iu, label: 'Quán bar của Shakky' },
  { re: /(?:^|[^\p{L}\p{N}])(?:tân\s*thế\s*giới)(?=$|[^\p{L}\p{N}])/iu, label: 'Tân Thế Giới' },
  { re: /(?:^|[^\p{L}\p{N}])(?:biển\s*đông|east\s*blue)(?=$|[^\p{L}\p{N}])/iu, label: 'Biển Đông' },
  { re: /(?:^|[^\p{L}\p{N}])(?:biển\s*tây|west\s*blue)(?=$|[^\p{L}\p{N}])/iu, label: 'Biển Tây' },
  { re: /(?:^|[^\p{L}\p{N}])(?:biển\s*nam|south\s*blue)(?=$|[^\p{L}\p{N}])/iu, label: 'Biển Nam' },
  { re: /(?:^|[^\p{L}\p{N}])(?:biển\s*bắc|north\s*blue)(?=$|[^\p{L}\p{N}])/iu, label: 'Biển Bắc' },
];

const GENERIC_GEO_PLACE_PHRASE_RE =
  /\b(?:tại|ở|đến|tới|trên|trong|rời|về|đặt\s*chân\s*tới|tiến\s*vào|đóng\s*quân\s*tại)\s+((?:Đảo|Quần\s*đảo|Cung\s*điện|Long\s*Cung|Vương\s*quốc|Thành\s*phố|Thành|Cảng|Bến\s*cảng|Khu\s*rừng|Rừng|Quảng\s*trường|Vùng\s*biển|Tàu|Thị\s*trấn|Làng|Học\s*viện|Pháo\s*đài|Tổng\s*bộ|Nhà\s*ngục|Tông\s*môn|Sơn\s*cốc|Phủ|Quán)\s+[\p{Lu}][\p{L}0-9' -]{1,36})/gu;

export function extractGeographicalLocationFromParagraph(paragraph: string): string {
  const clean = stripInlineMarkdownForNpcScan(String(paragraph || '')).trim();
  if (!clean) return '';

  const matchedKnown: string[] = [];
  for (const item of KNOWN_GEOGRAPHICAL_PLACES) {
    if (item.re.test(clean) && !matchedKnown.includes(item.label)) {
      matchedKnown.push(item.label);
      if (matchedKnown.length >= 2) break;
    }
  }
  if (matchedKnown.length > 0) {
    const joined = matchedKnown.join(' / ');
    return sanitizeMemoryLocation(joined, 90);
  }

  GENERIC_GEO_PLACE_PHRASE_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = GENERIC_GEO_PLACE_PHRASE_RE.exec(clean)) !== null) {
    const candidate = String(m[1] || '')
      .replace(/[,.;:!?—–\-].*$/, '')
      .replace(/\s+(?:và|với|khi|nơi|cùng|để|nhưng|rồi|đang|đã|sẽ|của|cho|từ|bên|phía)\b[\s\S]*$/i, '')
      .trim();
    const valid = sanitizeMemoryLocation(candidate, 80);
    if (valid) return valid;
  }
  return '';
}

export interface NpcDossierFilterOptions {
  mcName?: string;
  mvuState?: unknown;
  extraAliases?: string[];
  trustedShortNames?: Iterable<string> | null;
  rosterNames?: string[];
}

function mergeTwoNpcDossierCards(
  prev: DynamicNpcDossier,
  incoming: DynamicNpcDossier,
  canonicalName: string,
): DynamicNpcDossier {
  const key = normalizeCharacterKey(canonicalName);
  const newer = incoming.lastSeenPage >= prev.lastSeenPage ? incoming : prev;
  const older = newer === incoming ? prev : incoming;
  const bestLoc =
    sanitizeMemoryLocation(newer.location, 120) ||
    sanitizeMemoryLocation(older.location, 120) ||
    UNKNOWN_NPC_LOCATION_LABEL;
  const snapMap = new Map<number, NpcDossierSnapshot>();
  for (const s of [...(older.snapshotsByPage || []), ...(newer.snapshotsByPage || [])]) {
    if (!s || typeof s.pageNumber !== 'number') continue;
    const prevSnap = snapMap.get(s.pageNumber);
    if (!prevSnap) {
      snapMap.set(s.pageNumber, s);
    } else {
      snapMap.set(s.pageNumber, {
        pageNumber: s.pageNumber,
        latestImpression: s.latestImpression || prevSnap.latestImpression,
        activeGoalOrSecret:
          (s.activeGoalOrSecret || '').length >= (prevSnap.activeGoalOrSecret || '').length
            ? s.activeGoalOrSecret
            : prevSnap.activeGoalOrSecret,
        ...(s.resources || prevSnap.resources
          ? { resources: s.resources || prevSnap.resources }
          : {}),
        location:
          sanitizeMemoryLocation(s.location, 120) ||
          sanitizeMemoryLocation(prevSnap.location, 120) ||
          UNKNOWN_NPC_LOCATION_LABEL,
        ...(s.vrIdentityAndLocation || prevSnap.vrIdentityAndLocation
          ? { vrIdentityAndLocation: s.vrIdentityAndLocation || prevSnap.vrIdentityAndLocation }
          : {}),
        ...(s.irlIdentityAndLocation || prevSnap.irlIdentityAndLocation
          ? { irlIdentityAndLocation: s.irlIdentityAndLocation || prevSnap.irlIdentityAndLocation }
          : {}),
      });
    }
  }
  const mergedSnapshots = Array.from(snapMap.values())
    .sort((a, b) => a.pageNumber - b.pageNumber)
    .slice(-MAX_NPC_SNAPSHOTS_PER_DOSSIER);
  return {
    ...newer,
    id: `npcd_${key.replace(/\s+/g, '_').slice(0, 24)}`,
    name: canonicalName,
    location: bestLoc,
    latestImpression: newer.latestImpression || older.latestImpression,
    activeGoalOrSecret:
      (newer.activeGoalOrSecret || '').length >= (older.activeGoalOrSecret || '').length
        ? newer.activeGoalOrSecret
        : older.activeGoalOrSecret,
    resources: newer.resources || older.resources,
    vrIdentityAndLocation: newer.vrIdentityAndLocation || older.vrIdentityAndLocation,
    irlIdentityAndLocation: newer.irlIdentityAndLocation || older.irlIdentityAndLocation,
    lastSeenPage: Math.max(prev.lastSeenPage, incoming.lastSeenPage),
    updatedAt: Math.max(prev.updatedAt || 0, incoming.updatedAt || 0),
    snapshotsByPage: mergedSnapshots,
  };
}

function buildNpcDossierMcMatchers(filterOpts?: NpcDossierFilterOptions): {
  hasMcFilter: boolean;
  mcKeys: Set<string>;
  mcCoreTokens: Set<string>;
} {
  const hasMcFilter = Boolean(
    filterOpts &&
      (filterOpts.mcName ||
        filterOpts.mvuState ||
        (Array.isArray(filterOpts.extraAliases) && filterOpts.extraAliases.length > 0)),
  );
  if (!hasMcFilter) {
    return {
      hasMcFilter: false,
      mcKeys: new Set<string>(),
      mcCoreTokens: new Set<string>(),
    };
  }
  return {
    hasMcFilter: true,
    mcKeys: buildMcExclusionKeySet(filterOpts),
    mcCoreTokens: buildMcCoreTokenSet(filterOpts),
  };
}

export function sanitizeDynamicNpcDossier(
  raw: Partial<DynamicNpcDossier> | null | undefined,
  filterOpts?: NpcDossierFilterOptions,
): DynamicNpcDossier | null {
  if (!raw || typeof raw !== 'object') return null;
  const rawName = trimClean(String(raw.name || ''), 64);
  if (!rawName) return null;
  const { hasMcFilter, mcKeys, mcCoreTokens } = buildNpcDossierMcMatchers(filterOpts);
  if (hasMcFilter && isMcNameOrVariant(rawName, mcKeys, mcCoreTokens)) return null;
  const name = canonicalizeNpcDossierName(rawName, filterOpts?.rosterNames || []);
  if (!name) return null;
  if (hasMcFilter && isMcNameOrVariant(name, mcKeys, mcCoreTokens)) return null;
  if (!isValidNpcDossierName(name, { trustedShortNames: filterOpts?.trustedShortNames })) {
    return null;
  }
  const latestImpression = trimClean(
    cleanJournalSummaryArtifactText(String(raw.latestImpression || '')),
    300,
  );
  const activeGoalOrSecret = trimClean(
    cleanJournalSummaryArtifactText(String(raw.activeGoalOrSecret || '')),
    480,
  );
  const resources = trimClean(
    cleanJournalSummaryArtifactText(String(raw.resources || '')),
    260,
  );
  const validLocation = sanitizeMemoryLocation(raw.location, 120);
  const location = validLocation || UNKNOWN_NPC_LOCATION_LABEL;
  const vrIdentityAndLocation = trimClean(
    cleanJournalSummaryArtifactText(String(raw.vrIdentityAndLocation || '')),
    260,
  );
  const irlIdentityAndLocation = trimClean(
    cleanJournalSummaryArtifactText(String(raw.irlIdentityAndLocation || '')),
    260,
  );
  if (
    !latestImpression &&
    !activeGoalOrSecret &&
    !resources &&
    !validLocation &&
    !vrIdentityAndLocation &&
    !irlIdentityAndLocation
  ) {
    return null;
  }

  const lastSeenPage =
    typeof raw.lastSeenPage === 'number' && Number.isFinite(raw.lastSeenPage)
      ? Math.max(1, Math.floor(raw.lastSeenPage))
      : 1;
  const updatedAt =
    typeof raw.updatedAt === 'number' && Number.isFinite(raw.updatedAt)
      ? raw.updatedAt
      : Date.now();
  const snapshotsRaw = Array.isArray(raw.snapshotsByPage) ? raw.snapshotsByPage : [];
  const snapMap = new Map<number, NpcDossierSnapshot>();
  for (const snap of snapshotsRaw) {
    if (!snap || typeof snap !== 'object') continue;
    const p =
      typeof snap.pageNumber === 'number' && Number.isFinite(snap.pageNumber)
        ? Math.max(1, Math.floor(snap.pageNumber))
        : 0;
    if (!p) continue;
    const snapResources = trimClean(
      cleanJournalSummaryArtifactText(String(snap.resources || '')),
      260,
    );
    const snapValidLoc = sanitizeMemoryLocation(snap.location, 120);
    const snapVr = trimClean(
      cleanJournalSummaryArtifactText(String(snap.vrIdentityAndLocation || '')),
      260,
    );
    const snapIrl = trimClean(
      cleanJournalSummaryArtifactText(String(snap.irlIdentityAndLocation || '')),
      260,
    );
    snapMap.set(p, {
      pageNumber: p,
      latestImpression: trimClean(
        cleanJournalSummaryArtifactText(String(snap.latestImpression || '')),
        300,
      ),
      activeGoalOrSecret: trimClean(
        cleanJournalSummaryArtifactText(String(snap.activeGoalOrSecret || '')),
        480,
      ),
      ...(snapResources ? { resources: snapResources } : {}),
      location: snapValidLoc || UNKNOWN_NPC_LOCATION_LABEL,
      ...(snapVr ? { vrIdentityAndLocation: snapVr } : {}),
      ...(snapIrl ? { irlIdentityAndLocation: snapIrl } : {}),
    });
  }
  if (!snapMap.has(lastSeenPage)) {
    snapMap.set(lastSeenPage, {
      pageNumber: lastSeenPage,
      latestImpression,
      activeGoalOrSecret,
      ...(resources ? { resources } : {}),
      location,
      ...(vrIdentityAndLocation ? { vrIdentityAndLocation } : {}),
      ...(irlIdentityAndLocation ? { irlIdentityAndLocation } : {}),
    });
  }
  const snapshotsByPage = Array.from(snapMap.values())
    .sort((a, b) => a.pageNumber - b.pageNumber)
    .slice(-MAX_NPC_SNAPSHOTS_PER_DOSSIER);

  return {
    id: `npcd_${normalizeCharacterKey(name).replace(/\s+/g, '_').slice(0, 24)}`,
    name,
    latestImpression,
    activeGoalOrSecret,
    ...(resources ? { resources } : {}),
    location,
    ...(vrIdentityAndLocation ? { vrIdentityAndLocation } : {}),
    ...(irlIdentityAndLocation ? { irlIdentityAndLocation } : {}),
    lastSeenPage,
    updatedAt,
    snapshotsByPage,
  };
}

export function sanitizeDynamicNpcDossierList(
  raw: unknown,
  filterOpts?: NpcDossierFilterOptions,
): DynamicNpcDossier[] {
  if (!Array.isArray(raw)) return [];
  const { hasMcFilter, mcKeys, mcCoreTokens } = buildNpcDossierMcMatchers(filterOpts);
  const rawCandidateNames = Array.from(
    new Set([
      ...(filterOpts?.rosterNames || []),
      ...raw
        .map((item) => trimClean(String((item as Partial<DynamicNpcDossier>)?.name || ''), 64))
        .filter((n) => n && !(hasMcFilter && isMcNameOrVariant(n, mcKeys, mcCoreTokens))),
    ]),
  );
  const pass1Opts: NpcDossierFilterOptions = {
    ...(filterOpts || {}),
    rosterNames: rawCandidateNames,
  };
  const prelim: DynamicNpcDossier[] = [];
  for (const item of raw) {
    const clean = sanitizeDynamicNpcDossier(
      item as Partial<DynamicNpcDossier>,
      pass1Opts,
    );
    if (clean) prelim.push(clean);
  }
  const allRosterNames = Array.from(
    new Set([...rawCandidateNames, ...prelim.map((d) => d.name)]),
  );
  const byKey = new Map<string, DynamicNpcDossier>();
  for (const item of prelim) {
    const resolvedName = canonicalizeNpcDossierName(item.name, allRosterNames);
    if (hasMcFilter && isMcNameOrVariant(resolvedName, mcKeys, mcCoreTokens)) continue;
    if (
      !isValidNpcDossierName(resolvedName, {
        trustedShortNames: filterOpts?.trustedShortNames,
      })
    ) {
      continue;
    }
    const key = normalizeCharacterKey(resolvedName);
    if (!key) continue;
    const normalizedItem: DynamicNpcDossier = {
      ...item,
      id: `npcd_${key.replace(/\s+/g, '_').slice(0, 24)}`,
      name: resolvedName,
    };
    const prev = byKey.get(key);
    if (!prev) {
      byKey.set(key, normalizedItem);
    } else {
      byKey.set(key, mergeTwoNpcDossierCards(prev, normalizedItem, resolvedName));
    }
  }
  return Array.from(byKey.values())
    .sort((a, b) => b.lastSeenPage - a.lastSeenPage || (b.updatedAt || 0) - (a.updatedAt || 0))
    .slice(0, MAX_DYNAMIC_NPC_DOSSIERS);
}

export function mergeUpdatedNpcDossiers(
  existing: DynamicNpcDossier[] | undefined,
  updates: Array<{
    name: string;
    latestImpression?: string;
    activeGoalOrSecret?: string;
    resources?: string;
    location?: string;
    vrIdentityAndLocation?: string;
    irlIdentityAndLocation?: string;
  }>,
  pageNumber: number,
  filterOpts?: NpcDossierFilterOptions,
): DynamicNpcDossier[] {
  const safePage = Math.max(1, Math.floor(pageNumber || 1));
  const { hasMcFilter, mcKeys, mcCoreTokens } = buildNpcDossierMcMatchers(filterOpts);
  const rawCombinedRoster = Array.from(
    new Set([
      ...(filterOpts?.rosterNames || []),
      ...(existing || [])
        .map((d) => String(d?.name || '').trim())
        .filter((n) => n && !(hasMcFilter && isMcNameOrVariant(n, mcKeys, mcCoreTokens))),
      ...(updates || [])
        .map((u) => String(u?.name || '').trim())
        .filter((n) => n && !(hasMcFilter && isMcNameOrVariant(n, mcKeys, mcCoreTokens))),
    ]),
  );
  const sanitizedExisting = sanitizeDynamicNpcDossierList(existing || [], {
    ...(filterOpts || {}),
    rosterNames: rawCombinedRoster,
  });
  const rosterNames = Array.from(
    new Set([
      ...rawCombinedRoster,
      ...sanitizedExisting.map((d) => d.name),
      ...(updates || [])
        .map((u) => String(u?.name || '').trim())
        .filter((n) => n && !(hasMcFilter && isMcNameOrVariant(n, mcKeys, mcCoreTokens)))
        .map((n) => canonicalizeNpcDossierName(n, rawCombinedRoster))
        .filter(Boolean),
    ]),
  );
  const byKey = new Map<string, DynamicNpcDossier>();
  for (const item of sanitizedExisting) {
    const canonName = canonicalizeNpcDossierName(item.name, rosterNames);
    if (hasMcFilter && isMcNameOrVariant(canonName, mcKeys, mcCoreTokens)) continue;
    if (
      !isValidNpcDossierName(canonName, {
        trustedShortNames: filterOpts?.trustedShortNames,
      })
    ) {
      continue;
    }
    const key = normalizeCharacterKey(canonName);
    if (!key) continue;
    const normalizedItem: DynamicNpcDossier = {
      ...item,
      id: `npcd_${key.replace(/\s+/g, '_').slice(0, 24)}`,
      name: canonName,
    };
    const prev = byKey.get(key);
    byKey.set(
      key,
      prev ? mergeTwoNpcDossierCards(prev, normalizedItem, canonName) : normalizedItem,
    );
  }
  const nowTs = Date.now();
  for (const upd of updates || []) {
    const rawUpdName = String(upd?.name || '').trim();
    if (!rawUpdName) continue;
    if (hasMcFilter && isMcNameOrVariant(rawUpdName, mcKeys, mcCoreTokens)) continue;
    const cleanName = canonicalizeNpcDossierName(rawUpdName, rosterNames);
    if (hasMcFilter && isMcNameOrVariant(cleanName, mcKeys, mcCoreTokens)) continue;
    if (
      !isValidNpcDossierName(cleanName, {
        trustedShortNames: filterOpts?.trustedShortNames,
      })
    ) {
      continue;
    }
    const key = normalizeCharacterKey(cleanName);
    if (!key) continue;
    const prev = byKey.get(key);
    const nextImp =
      trimClean(cleanJournalSummaryArtifactText(String(upd.latestImpression || '')), 300) ||
      prev?.latestImpression ||
      '';
    const nextGoal =
      trimClean(cleanJournalSummaryArtifactText(String(upd.activeGoalOrSecret || '')), 480) ||
      prev?.activeGoalOrSecret ||
      '';
    const nextResources =
      trimClean(cleanJournalSummaryArtifactText(String(upd.resources || '')), 260) ||
      prev?.resources ||
      '';
    const nextLocation =
      sanitizeMemoryLocation(upd.location, 120) ||
      sanitizeMemoryLocation(prev?.location, 120) ||
      UNKNOWN_NPC_LOCATION_LABEL;
    const nextVr =
      trimClean(cleanJournalSummaryArtifactText(String(upd.vrIdentityAndLocation || '')), 260) ||
      prev?.vrIdentityAndLocation ||
      '';
    const rawIrlCand = trimClean(
      cleanJournalSummaryArtifactText(String(upd.irlIdentityAndLocation || '')),
      260,
    );
    const isUnknownIrlPlaceholder =
      !rawIrlCand ||
      /^(?:chưa\s*(?:rõ|biết|tiết\s*lộ|hé\s*lộ)|không\s*(?:rõ|biết)|ẩn\s*danh|unknown|none|n\/a|-|—)/i.test(
        rawIrlCand,
      );
    const nextIrl =
      (!isUnknownIrlPlaceholder ? rawIrlCand : '') ||
      prev?.irlIdentityAndLocation ||
      '';
    if (
      !nextImp &&
      !nextGoal &&
      !nextResources &&
      nextLocation === UNKNOWN_NPC_LOCATION_LABEL &&
      !nextVr &&
      !nextIrl
    ) {
      continue;
    }

    const prevSnaps = Array.isArray(prev?.snapshotsByPage)
      ? [...prev.snapshotsByPage]
      : prev
        ? [
            {
              pageNumber: prev.lastSeenPage,
              latestImpression: prev.latestImpression,
              activeGoalOrSecret: prev.activeGoalOrSecret,
              ...(prev.resources ? { resources: prev.resources } : {}),
              location: sanitizeMemoryLocation(prev.location, 120) || UNKNOWN_NPC_LOCATION_LABEL,
              ...(prev.vrIdentityAndLocation
                ? { vrIdentityAndLocation: prev.vrIdentityAndLocation }
                : {}),
              ...(prev.irlIdentityAndLocation
                ? { irlIdentityAndLocation: prev.irlIdentityAndLocation }
                : {}),
            },
          ]
        : [];
    const filteredSnaps = prevSnaps.filter((s) => s.pageNumber !== safePage);
    filteredSnaps.push({
      pageNumber: safePage,
      latestImpression: nextImp,
      activeGoalOrSecret: nextGoal,
      ...(nextResources ? { resources: nextResources } : {}),
      location: nextLocation,
      ...(nextVr ? { vrIdentityAndLocation: nextVr } : {}),
      ...(nextIrl ? { irlIdentityAndLocation: nextIrl } : {}),
    });
    filteredSnaps.sort((a, b) => a.pageNumber - b.pageNumber);

    byKey.set(key, {
      id: `npcd_${key.replace(/\s+/g, '_').slice(0, 24)}`,
      name: cleanName,
      latestImpression: nextImp,
      activeGoalOrSecret: nextGoal,
      ...(nextResources ? { resources: nextResources } : {}),
      location: nextLocation,
      ...(nextVr ? { vrIdentityAndLocation: nextVr } : {}),
      ...(nextIrl ? { irlIdentityAndLocation: nextIrl } : {}),
      lastSeenPage: Math.max(prev?.lastSeenPage || 1, safePage),
      updatedAt: nowTs,
      snapshotsByPage: filteredSnaps.slice(-MAX_NPC_SNAPSHOTS_PER_DOSSIER),
    });
  }
  return Array.from(byKey.values())
    .sort((a, b) => b.lastSeenPage - a.lastSeenPage || (b.updatedAt || 0) - (a.updatedAt || 0))
    .slice(0, MAX_DYNAMIC_NPC_DOSSIERS);
}

interface MvuNpcRichHint {
  name: string;
  roleOrRelation?: string;
  status?: string;
  location?: string;
  affection?: string;
}

function extractNpcRichMetadataFromMvuState(
  mvuState: unknown,
): Map<string, MvuNpcRichHint> {
  const out = new Map<string, MvuNpcRichHint>();
  if (!mvuState || typeof mvuState !== 'object') return out;

  const register = (hint: MvuNpcRichHint) => {
    const cleanName = trimClean(hint.name, 64);
    if (!isValidNpcDossierName(cleanName, { trustedShortNames: [cleanName] })) return;
    const key = normalizeCharacterKey(cleanName);
    if (!key) return;
    const prev = out.get(key);
    out.set(key, {
      name: prev?.name || cleanName,
      roleOrRelation: hint.roleOrRelation || prev?.roleOrRelation,
      status: hint.status || prev?.status,
      location: hint.location || prev?.location,
      affection: hint.affection || prev?.affection,
    });
  };

  const inspectObjectEntry = (fallbackName: string, obj: Record<string, unknown>) => {
    const explicitName = obj.name ?? obj.ten ?? obj.characterName ?? obj.npcName;
    const name = isCleanNameString(explicitName)
      ? String(explicitName).trim()
      : fallbackName;
    if (!isCleanNameString(name)) return;
    const roleVal =
      obj.role ?? obj.vaiTro ?? obj.relation ?? obj.relationship ?? obj.quanHe ?? obj.title ?? obj.chucDanh ?? obj.faction;
    const statusVal =
      obj.status ?? obj.trangThai ?? obj.mood ?? obj.note ?? obj.notes ?? obj.summary ?? obj.state;
    const locVal = obj.location ?? obj.viTri ?? obj.diaDiem ?? obj.currentLocation;
    const affVal = obj.affection ?? obj.haoCam ?? obj.bond ?? obj.loyalty ?? obj.trust ?? obj.level;
    register({
      name,
      roleOrRelation: typeof roleVal === 'string' ? trimClean(roleVal, 80) : undefined,
      status: typeof statusVal === 'string' ? trimClean(statusVal, 120) : undefined,
      location: typeof locVal === 'string' ? sanitizeMemoryLocation(locVal, 90) : undefined,
      affection:
        typeof affVal === 'number' || typeof affVal === 'string'
          ? trimClean(String(affVal), 40)
          : undefined,
    });
  };

  const root = mvuState as Record<string, unknown>;
  const containers: Array<Record<string, unknown>> = [root];
  for (const val of Object.values(root)) {
    if (val && typeof val === 'object' && !Array.isArray(val)) {
      containers.push(val as Record<string, unknown>);
    }
  }
  const npcFieldRe =
    /^(?:companions?|party|crew|crewmembers?|dongdoi|npcs|npclist|relationships?|quanhe|affection|haocam|harem|allies|friends|characters|team|guildmembers?|bonds?|social|contacts?|members?|nakama|thuyenvien|bandonghanh|danhsachnpc|nhanvatphu|cacnhanvat)$/i;

  for (const box of containers) {
    for (const [key, val] of Object.entries(box)) {
      const compact = key.replace(/[^a-zA-Z0-9]/g, '');
      if (!npcFieldRe.test(compact) || !val) continue;
      if (Array.isArray(val)) {
        for (const item of val) {
          if (typeof item === 'string') {
            const clean = item.replace(/\([^)]*\)/g, '').trim();
            if (isCleanNameString(clean)) register({ name: clean });
          } else if (item && typeof item === 'object' && !Array.isArray(item)) {
            inspectObjectEntry('', item as Record<string, unknown>);
          }
        }
      } else if (typeof val === 'object') {
        const objVal = val as Record<string, unknown>;
        if (
          typeof objVal.name === 'string' &&
          ('location' in objVal ||
            'status' in objVal ||
            'hp' in objVal ||
            'level' in objVal ||
            'role' in objVal ||
            'relation' in objVal)
        ) {
          inspectObjectEntry('', objVal);
          continue;
        }
        for (const [k, v] of Object.entries(objVal)) {
          const compactSub = k.toLowerCase().replace(/[^a-z0-9]/g, '');
          if (
            MVU_META_MAP_KEYS.has(compactSub) ||
            NPC_DOSSIER_SCHEMA_KEY_STOPWORDS.has(compactSub)
          ) {
            continue;
          }
          const cleanKey = k.replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
          if (v && typeof v === 'object' && !Array.isArray(v)) {
            inspectObjectEntry(cleanKey, v as Record<string, unknown>);
          } else if (isCleanNameString(cleanKey) && isValidNpcDossierName(cleanKey)) {
            const valStr =
              typeof v === 'string' || typeof v === 'number'
                ? trimClean(String(v), 80)
                : undefined;
            register({
              name: cleanKey,
              status: valStr,
            });
          }
        }
      }
    }
  }
  return out;
}

const NPC_ROLE_CUE_PATTERNS: Array<{ re: RegExp; label: string }> = [
  { re: /\b(?:nữ\s*hoàng\s*hải\s*tặc|xà\s*cơ|nữ\s*đế|hoàng\s*hậu|nữ\s*hoàng)\b/iu, label: 'Nữ hoàng / Vương tộc' },
  { re: /\b(?:quốc\s*vương|đức\s*vua|nhà\s*vua|vua\s*hải\s*tặc|hoàng\s*đế)\b/iu, label: 'Quốc vương / Lãnh tụ' },
  { re: /\b(?:thủy\s*sư\s*đô\s*đốc|đô\s*đốc|phó\s*đô\s*đốc|hải\s*quân)\b/iu, label: 'Sĩ quan Hải quân' },
  { re: /\b(?:tứ\s*hoàng|thất\s*vũ\s*hải)\b/iu, label: 'Cường giả Đại Hải Trình' },
  { re: /\b(?:thuyền\s*trưởng|đội\s*trưởng|tông\s*chủ|bang\s*chủ)\b/iu, label: 'Thuyền trưởng / Thủ lĩnh' },
  { re: /\b(?:phó\s*thuyền\s*trưởng|vua\s*bóng\s*tối|kiếm\s*sĩ)\b/iu, label: 'Kiếm sĩ / Phó thuyền trưởng' },
  { re: /\b(?:hoa\s*tiêu|hàng\s*hải)\b/iu, label: 'Hoa tiêu' },
  { re: /\b(?:bác\s*sĩ|thầy\s*thuốc|y\s*sư)\b/iu, label: 'Bác sĩ' },
  { re: /\b(?:đầu\s*bếp)\b/iu, label: 'Đầu bếp' },
  { re: /\b(?:xạ\s*thủ)\b/iu, label: 'Xạ thủ' },
  { re: /\b(?:khảo\s*cổ|nhà\s*khảo\s*cổ)\b/iu, label: 'Nhà khảo cổ' },
  { re: /\b(?:thợ\s*đóng\s*tàu)\b/iu, label: 'Thợ đóng tàu' },
  { re: /\b(?:nhạc\s*công)\b/iu, label: 'Nhạc công' },
  { re: /\b(?:lái\s*tàu|người\s*cá)\b/iu, label: 'Người lái tàu / Chiến binh' },
  { re: /\b(?:vợ|phu\s*nhân|người\s*yêu|bà\s*xã|ái\s*thê|đạo\s*lữ)\b/iu, label: 'Người thương / Bạn đời' },
  { re: /\b(?:đồng\s*đội|đồng\s*hành|thuyền\s*viên|nakama|bạn\s*đồng\s*hành)\b/iu, label: 'Đồng đội / Bạn đồng hành' },
  { re: /\b(?:sư\s*phụ|tiền\s*bối|trưởng\s*lão)\b/iu, label: 'Sư phụ / Tiền bối' },
  { re: /\b(?:đối\s*thủ|kẻ\s*thù|kẻ\s*địch|phản\s*diện)\b/iu, label: 'Đối thủ / Thế lực đối địch' },
];

export interface LocalNpcDossierExtractedUpdate {
  name: string;
  lastSeenPage: number;
  latestImpression: string;
  activeGoalOrSecret: string;
  location?: string;
  resources?: string;
}

// Strict dialogue-attribution & titled-name patterns ONLY (NO blind capitalized scraping)
const STRICT_DIALOGUE_SPEAKER_VERB_PATTERN =
  '(?:nói|đáp|trả\\s*lời|hỏi|cười|mỉm\\s*cười|bật\\s*cười|khẽ\\s*cười|cười\\s*(?:nhạt|lớn|lạnh|tươi|khẽ|vang|ha\\s*hả|khà\\s*khà|khúc\\s*khích)|lên\\s*tiếng|cất\\s*tiếng|thì\\s*thầm|quát|gầm|hét(?:\\s*lên)?|gào\\s*lên|kêu\\s*lên|thốt\\s*(?:lên|ra)|buột\\s*miệng|tiếp\\s*lời|cắt\\s*ngang|trầm\\s*giọng|lạnh\\s*giọng|gằn\\s*giọng|lẩm\\s*bẩm|thở\\s*dài|nhíu\\s*mày|cau\\s*mày|gật\\s*đầu|lắc\\s*đầu|bảo|khẽ\\s*bảo|gọi|nhắc|cảnh\\s*báo|tuyên\\s*bố|giải\\s*thích|đề\\s*nghị|reo\\s*lên|hừ\\s*lạnh)';

const STRICT_NAME_TOKEN_PATTERN = '[\\p{Lu}][\\p{L}-]{1,18}';
const STRICT_NAME_PHRASE_PATTERN = `${STRICT_NAME_TOKEN_PATTERN}(?:\\s+(?:[A-Z]\\.|${STRICT_NAME_TOKEN_PATTERN})){0,3}`;
const STRICT_ADVERB_BRIDGE = '(?:\\s+[\\p{Ll}-]{1,12}){0,2}';

// Rule 2A-1: Closing quote "..." immediately followed by Name + speaking/reacting verb
const STRICT_AFTER_QUOTE_SPEAKER_RE = new RegExp(
  `["”」』»]\\s*(?:—\\s*|-\\s*)?(${STRICT_NAME_PHRASE_PATTERN})${STRICT_ADVERB_BRIDGE}\\s+${STRICT_DIALOGUE_SPEAKER_VERB_PATTERN}\\b`,
  'gu',
);

// Rule 2A-2: Name + speaking/reacting verb immediately before opening quote "..."
const STRICT_BEFORE_QUOTE_SPEAKER_RE = new RegExp(
  `(?:^|[\\n.!?;…,]\\s+)(${STRICT_NAME_PHRASE_PATTERN})${STRICT_ADVERB_BRIDGE}\\s+${STRICT_DIALOGUE_SPEAKER_VERB_PATTERN}[^"“「『\\n]{0,44}[:：,]?\\s*["“「『]`,
  'gu',
);

// Rule 2A-3: Direct Name: "..."
const STRICT_COLON_QUOTE_SPEAKER_RE = new RegExp(
  `(?:^|[\\n.!?;…]\\s+)(${STRICT_NAME_PHRASE_PATTERN})\\s*[:：]\\s*["“「『]`,
  'gu',
);

// Rule 2B-1: Explicit Honorific Title + Proper Name (e.g. "Thủy Sư Đô Đốc Sakazuki", "Vua Neptune", "Đô Đốc Kizaru")
const STRICT_TITLED_PERSON_RE = new RegExp(
  `\\b((?:Thủy\\s+Sư\\s+Đô\\s+Đốc|Phó\\s+Đô\\s+Đốc|Đô\\s+Đốc|Vua|Quốc\\s+Vương|Nữ\\s+Hoàng|Hoàng\\s+Đế|Công\\s+Chúa|Hoàng\\s+Tử|Thuyền\\s+Trưởng|Phó\\s+Thuyền\\s+Trưởng|Tứ\\s+Hoàng|Thất\\s+Vũ\\s+Hải|Đại\\s+Tướng|Tướng\\s+Quân|Tiến\\s+Sĩ|Bác\\s+Sĩ|Sư\\s+Phụ|Trưởng\\s+Lão|Tông\\s+Chủ|Bang\\s+Chủ|Giáo\\s+Chủ|Hiệu\\s+Trưởng|Đội\\s+Trưởng)\\s+${STRICT_NAME_TOKEN_PATTERN}(?:\\s+(?:[A-Z]\\.|${STRICT_NAME_TOKEN_PATTERN})){0,2})\\b`,
  'gu',
);

// Rule 2B-2: Full multi-part proper names with middle initial (e.g. "Monkey D. Luffy", "Portgas D. Ace", "Trafalgar D. Water Law")
const STRICT_FULL_INITIAL_NAME_RE =
  /\b([\p{Lu}][\p{Ll}]{1,15}\s+[A-Z]\.\s+[\p{Lu}][\p{Ll}]{1,15}(?:\s+[\p{Lu}][\p{Ll}]{1,15})?)\b/gu;

function detectStrictDialogueAndTitledNpcsInText(
  text: string,
  mcKeys: Set<string>,
  mcCoreTokens: Set<string>,
  rosterNames: string[],
  trustedShortNames?: Iterable<string> | null,
): string[] {
  const cleanText = stripInlineMarkdownForNpcScan(text);
  if (!cleanText.trim()) return [];
  const found = new Map<string, string>();

  const tryRegister = (rawCand: string) => {
    const rawTrimmed = String(rawCand || '').trim();
    if (!rawTrimmed) return;
    if (isMcNameOrVariant(rawTrimmed, mcKeys, mcCoreTokens)) return;

    // Strip leading common sentence-start filler words (e.g., "Còn Nami" -> "Nami")
    const words = rawTrimmed.split(/\s+/).filter(Boolean);
    while (words.length > 1) {
      const firstNorm = normalizeMemoryTextKey(words[0]);
      if (
        COMMON_CAPITALIZED_STARTERS.has(firstNorm) ||
        STOP_WORDS.has(firstNorm) ||
        NON_NPC_SINGLE_WORDS.has(firstNorm) ||
        VIETNAMESE_NPC_PRONOUN_TITLE_STOPWORDS.has(firstNorm) ||
        NON_NPC_DOMAIN_AND_GARBAGE_EXACT.has(firstNorm)
      ) {
        words.shift();
      } else {
        break;
      }
    }
    if (!words.length) return;
    const cleanedCandidate = words.join(' ');
    const canonical = validateAndCanonicalizeNpcDossierName(cleanedCandidate, {
      rosterNames,
      trustedShortNames,
    });
    if (!canonical) return;
    if (isMcNameOrVariant(canonical, mcKeys, mcCoreTokens)) return;
    const key = normalizeCharacterKey(canonical);
    if (!key) return;
    if (!found.has(key)) found.set(key, canonical);
  };

  for (const re of [
    STRICT_AFTER_QUOTE_SPEAKER_RE,
    STRICT_BEFORE_QUOTE_SPEAKER_RE,
    STRICT_COLON_QUOTE_SPEAKER_RE,
    STRICT_TITLED_PERSON_RE,
    STRICT_FULL_INITIAL_NAME_RE,
  ]) {
    re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(cleanText)) !== null) {
      if (m[1]) tryRegister(m[1]);
    }
  }

  // Also detect exact mentions of canonical multi-word character names from CANONICAL_NPC_ALIAS_MAP (e.g. "Roronoa Zoro", "Tony Tony Chopper", "Nico Robin", "Boa Hancock")
  const normPadded = ` ${normalizeMemoryTextKey(cleanText)} `;
  for (const [aliasNorm, canonicalDisplay] of Object.entries(CANONICAL_NPC_ALIAS_MAP)) {
    if (!aliasNorm.includes(' ')) continue;
    if (normPadded.includes(` ${aliasNorm} `)) {
      if (!isMcNameOrVariant(canonicalDisplay, mcKeys, mcCoreTokens)) {
        const key = normalizeCharacterKey(canonicalDisplay);
        if (key && !found.has(key)) found.set(key, canonicalDisplay);
      }
    }
  }

  return Array.from(found.values());
}

/**
 * Deterministically extracts & updates clean, deduplicated NPC dossiers strictly from 2 trusted sources:
 * 1) `mvu_state` companions/crew/relationships + active World Lorebook characters
 * 2) Strict dialogue attribution ("..." + speaking verb) and Honorific Title + Full Proper Name
 * Never runs blind capitalized-word scraping; strictly excludes MC & MC variants, Devil Fruits/skills/ships/places/orgs;
 * blocks 1-word names under 4 characters unless explicitly present in MVU or active Lorebook;
 * extracts real geographical locations from the nearest paragraph mentioning each NPC (falling back to 'Chưa rõ vị trí').
 */
export function extractLocalNpcDossierUpdatesFromTurns(options: {
  turns: Turn[];
  mcName?: string;
  latestMvuState?: unknown;
  mvuSnapshotsByPage?: Record<number, unknown>;
  knownNames?: string[];
  lorebookCharacterNames?: string[];
  existingDossiers?: DynamicNpcDossier[];
  defaultLocation?: string;
  minMentionsForDiscoveredNpc?: number;
  focusPageNumber?: number;
}): LocalNpcDossierExtractedUpdate[] {
  const turns = Array.isArray(options.turns) ? options.turns : [];
  if (!turns.length) return [];

  // Collect MC aliases from explicit mcName, latest MVU state, and all per-page MVU snapshots
  const allMcAliasesSet = new Set<string>();
  const pushMcAlias = (v?: string) => {
    const t = String(v || '').trim();
    if (t.length >= 2) allMcAliasesSet.add(t);
  };
  pushMcAlias(options.mcName);
  pushMcAlias(extractMcNameFromMvuState(options.latestMvuState));
  if (options.mvuSnapshotsByPage) {
    for (const snap of Object.values(options.mvuSnapshotsByPage)) {
      pushMcAlias(extractMcNameFromMvuState(snap));
    }
  }
  const allMcAliases = Array.from(allMcAliasesSet);

  const mcKeys = buildMcExclusionKeySet({
    mcName: options.mcName,
    mvuState: options.latestMvuState,
    extraAliases: allMcAliases,
  });
  const mcCoreTokens = buildMcCoreTokenSet({
    mcName: options.mcName,
    mvuState: options.latestMvuState,
    extraAliases: allMcAliases,
  });

  // 1) Gather Source 1A: MVU rich hints across latest state & per-page snapshots
  const rawMvuHints = extractNpcRichMetadataFromMvuState(options.latestMvuState);
  if (options.mvuSnapshotsByPage) {
    for (const snap of Object.values(options.mvuSnapshotsByPage)) {
      const subHints = extractNpcRichMetadataFromMvuState(snap);
      for (const [k, h] of subHints.entries()) {
        if (!rawMvuHints.has(k)) {
          rawMvuHints.set(k, h);
        } else {
          const prev = rawMvuHints.get(k)!;
          rawMvuHints.set(k, {
            name: prev.name,
            roleOrRelation: prev.roleOrRelation || h.roleOrRelation,
            status: prev.status || h.status,
            location: prev.location || h.location,
            affection: prev.affection || h.affection,
          });
        }
      }
    }
  }

  // Trusted 2–3 character 1-word NPC names come STRICTLY from MVU roster + active Lorebook (NEVER prose or stale dossiers)
  const trustedShortNames: string[] = [
    ...Array.from(rawMvuHints.values()).map((h) => h.name),
    ...(options.lorebookCharacterNames || []),
  ];

  // Canonicalize & strictly validate MVU hints
  const mvuHints = new Map<string, MvuNpcRichHint>();
  for (const h of rawMvuHints.values()) {
    const canon = validateAndCanonicalizeNpcDossierName(h.name, {
      mcName: options.mcName,
      mvuState: options.latestMvuState,
      extraAliases: allMcAliases,
      trustedShortNames,
    });
    if (!canon) continue;
    const key = normalizeCharacterKey(canon);
    if (!key) continue;
    const prev = mvuHints.get(key);
    mvuHints.set(key, {
      name: canon,
      roleOrRelation: h.roleOrRelation || prev?.roleOrRelation,
      status: h.status || prev?.status,
      location:
        sanitizeMemoryLocation(h.location, 120) ||
        sanitizeMemoryLocation(prev?.location, 120) ||
        undefined,
      affection: h.affection || prev?.affection,
    });
  }

  // Existing valid dossiers (sanitized, deduplicated, and strictly filtered against MC variants & short non-roster names)
  const existingByKey = new Map<string, DynamicNpcDossier>();
  for (const d of sanitizeDynamicNpcDossierList(options.existingDossiers || [], {
    mcName: options.mcName,
    mvuState: options.latestMvuState,
    extraAliases: allMcAliases,
    trustedShortNames,
  })) {
    if (isMcNameOrVariant(d.name, mcKeys, mcCoreTokens)) continue;
    existingByKey.set(normalizeCharacterKey(d.name), d);
  }

  // Source 1B: Active World Lorebook characters + known character names (strictly validated; knownNames NEVER bypass <4-char rule)
  const source1NamesMap = new Map<string, string>();
  const registerSource1 = (raw: string) => {
    const canon = validateAndCanonicalizeNpcDossierName(raw, {
      mcName: options.mcName,
      mvuState: options.latestMvuState,
      extraAliases: allMcAliases,
      trustedShortNames,
    });
    if (!canon) return;
    const key = normalizeCharacterKey(canon);
    if (key && !source1NamesMap.has(key)) {
      source1NamesMap.set(key, canon);
    }
  };
  for (const h of mvuHints.values()) registerSource1(h.name);
  for (const d of existingByKey.values()) registerSource1(d.name);
  for (const lbName of options.lorebookCharacterNames || []) registerSource1(lbName);
  for (const kn of options.knownNames || []) registerSource1(kn);

  const trustedRosterList = Array.from(source1NamesMap.values());

  // Pre-clean all turns once (splitting into clean paragraphs for paragraph-local location lookup)
  const preparedPages = turns.map((turn, idx) => {
    const pageNumber = idx + 1;
    const cleanedAssist = cleanNarrativePreserveParagraphs(turn?.assistant || '');
    const cleanedUser = cleanNarrativePreserveParagraphs(turn?.user || '');
    const combined = `${cleanedUser}\n${cleanedAssist}`.trim();
    const rawDoubleParas = cleanedAssist
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter((p) => p.length >= 16);
    const paragraphs =
      rawDoubleParas.length >= 2
        ? rawDoubleParas
        : cleanedAssist
            .split(/\n+/)
            .map((p) => p.trim())
            .filter((p) => p.length >= 16);
    const sentences = splitSentencesSafe(cleanedAssist).filter(
      (s) => s.length >= 20 && s.length <= 360,
    );
    return {
      pageNumber,
      combined,
      cleanedAssist,
      paragraphs,
      sentences,
    };
  });

  // Pass 1 (Source 2 ONLY): discover genuine NPCs via strict dialogue quotes + verb or Title + Full Name
  const discoveredByKey = new Map<string, { display: string; pages: Set<number> }>();
  for (const p of preparedPages) {
    if (!p.cleanedAssist) continue;
    const strictFound = detectStrictDialogueAndTitledNpcsInText(
      p.cleanedAssist,
      mcKeys,
      mcCoreTokens,
      trustedRosterList,
      trustedShortNames,
    );
    for (const rawName of strictFound) {
      const canon = validateAndCanonicalizeNpcDossierName(rawName, {
        mcName: options.mcName,
        mvuState: options.latestMvuState,
        extraAliases: allMcAliases,
        rosterNames: trustedRosterList,
        trustedShortNames,
      });
      if (!canon) continue;
      const key = normalizeCharacterKey(canon);
      if (!key) continue;
      const prev = discoveredByKey.get(key);
      if (prev) {
        prev.pages.add(p.pageNumber);
        if (canon.length > prev.display.length) prev.display = canon;
      } else {
        discoveredByKey.set(key, {
          display: canon,
          pages: new Set([p.pageNumber]),
        });
      }
    }
  }

  // Merge titled/prefixed/suffixed aliases into canonical full names across ALL trusted & discovered NPCs
  const allCombinedRosterNames = Array.from(
    new Set([
      ...trustedRosterList,
      ...Array.from(discoveredByKey.values()).map((d) => d.display),
    ]),
  );
  const allMultiWordNames = allCombinedRosterNames.filter((n) => n.includes(' '));
  const fullSuffixMap = buildTrustedSuffixCanonicalMap(allMultiWordNames);

  const finalRosterMap = new Map<string, { display: string; fromMvu: boolean }>();
  for (const name of trustedRosterList) {
    const canon = canonicalizeNpcDossierName(name, allCombinedRosterNames);
    if (
      !isValidNpcDossierName(canon, { trustedShortNames }) ||
      isMcNameOrVariant(canon, mcKeys, mcCoreTokens)
    ) {
      continue;
    }
    const key = normalizeCharacterKey(canon);
    if (!key) continue;
    finalRosterMap.set(key, {
      display: canon,
      fromMvu: Boolean(finalRosterMap.get(key)?.fromMvu) || mvuHints.has(key),
    });
  }
  for (const entry of discoveredByKey.values()) {
    const canon = canonicalizeNpcDossierName(entry.display, allCombinedRosterNames);
    if (
      !isValidNpcDossierName(canon, { trustedShortNames }) ||
      isMcNameOrVariant(canon, mcKeys, mcCoreTokens)
    ) {
      continue;
    }
    const key = normalizeCharacterKey(canon);
    if (!key) continue;
    if (!finalRosterMap.has(key)) {
      finalRosterMap.set(key, { display: canon, fromMvu: mvuHints.has(key) });
    }
  }

  // Build search aliases per canonical roster character (full name + alias keys + unambiguous surname/given-name suffix)
  const rosterEntries = Array.from(finalRosterMap.entries()).map(([key, info]) => {
    const aliases = new Set<string>();
    const fullNorm = normalizeMemoryTextKey(info.display);
    if (fullNorm) aliases.add(fullNorm);
    // Split slash aliases like "Akainu / Sakazuki" -> "akainu", "sakazuki"
    for (const part of info.display.split('/')) {
      const pn = normalizeMemoryTextKey(part.trim());
      if (pn.length >= 3) aliases.add(pn);
    }
    // Add known aliases from CANONICAL_NPC_ALIAS_MAP pointing to this canonical name
    for (const [aliasNorm, targetDisplay] of Object.entries(CANONICAL_NPC_ALIAS_MAP)) {
      if (normalizeCharacterKey(targetDisplay) === key && aliasNorm.length >= 3) {
        aliases.add(aliasNorm);
      }
    }
    const strippedTitleNorm = normalizeMemoryTextKey(
      stripLeadingNpcTitlePrefix(info.display),
    );
    if (strippedTitleNorm.length >= 3) aliases.add(strippedTitleNorm);
    const parts = fullNorm.split(' ').filter(Boolean);
    if (parts.length >= 2) {
      const last = parts[parts.length - 1];
      if (last.length >= 4 && fullSuffixMap.get(last) === info.display) {
        aliases.add(last);
      }
    }
    return {
      key,
      display: info.display,
      fromMvu: info.fromMvu,
      aliases: Array.from(aliases),
    };
  });

  interface PageMention {
    pageNumber: number;
    paragraphLocation: string;
    bestSentence: string;
    score: number;
    mentionCount: number;
    roleCue?: string;
  }

  const npcLedger = new Map<
    string,
    {
      displayName: string;
      totalMentions: number;
      pages: Map<number, PageMention>;
    }
  >();

  // Pass 2: scan every page for exact mentions, paragraph-local geographical locations, role cues & best memorable events
  for (const p of preparedPages) {
    if (!p.combined) continue;
    const paddedNorm = ` ${normalizeMemoryTextKey(p.combined)} `;
    for (const npc of rosterEntries) {
      let mentionCount = 0;
      for (const alias of npc.aliases) {
        const needle = ` ${alias} `;
        let idx = paddedNorm.indexOf(needle);
        while (idx >= 0) {
          mentionCount += 1;
          idx = paddedNorm.indexOf(needle, idx + needle.length - 1);
        }
      }
      if (mentionCount === 0) continue;

      // Extract geographical location ONLY from paragraphs mentioning this NPC (latest paragraph first)
      let paragraphLocation = '';
      for (let pi = p.paragraphs.length - 1; pi >= 0; pi -= 1) {
        const para = p.paragraphs[pi];
        const paraNorm = ` ${normalizeMemoryTextKey(para)} `;
        if (npc.aliases.some((a) => paraNorm.includes(` ${a} `))) {
          const foundLoc = extractGeographicalLocationFromParagraph(para);
          if (foundLoc) {
            paragraphLocation = foundLoc;
            break;
          }
        }
      }

      let bestSentence = '';
      let bestScore = -1;
      let detectedRole = '';

      for (const sent of p.sentences) {
        const sentPadded = ` ${normalizeMemoryTextKey(sent)} `;
        const mentionsHere = npc.aliases.some((a) => sentPadded.includes(` ${a} `));
        if (!mentionsHere) continue;

        if (!detectedRole) {
          for (const rc of NPC_ROLE_CUE_PATTERNS) {
            if (rc.re.test(sent)) {
              detectedRole = rc.label;
              break;
            }
          }
        }

        let sc = mentionCount;
        if (DIALOGUE_QUOTE_RE.test(sent)) sc += 6;
        if (PLOT_CONFRONTATION_RE.test(sent)) sc += 8;
        if (PLOT_DEAL_AGREEMENT_RE.test(sent)) sc += 8;
        if (PLOT_MOVEMENT_TURN_RE.test(sent)) sc += 6;
        if (PLOT_SKILL_ITEM_QUEST_RE.test(sent)) sc += 5;
        if (CHARACTER_INTERACTION_VERB_RE.test(sent)) sc += 4;
        if (sent.length >= 45 && sent.length <= 220) sc += 4;
        if (sc > bestScore) {
          bestScore = sc;
          bestSentence = sent;
        }
      }

      let ledger = npcLedger.get(npc.key);
      if (!ledger) {
        ledger = {
          displayName: npc.display,
          totalMentions: 0,
          pages: new Map(),
        };
        npcLedger.set(npc.key, ledger);
      }
      ledger.totalMentions += mentionCount;
      ledger.pages.set(p.pageNumber, {
        pageNumber: p.pageNumber,
        paragraphLocation,
        bestSentence: bestSentence || trimClean(p.sentences[0] || '', 160),
        score: bestScore,
        mentionCount,
        roleCue: detectedRole || undefined,
      });
    }
  }

  // Ensure MVU companions/relationships with zero prose mentions still receive a clean dossier card
  for (const [key, hint] of mvuHints.entries()) {
    if (isMcNameOrVariant(hint.name, mcKeys, mcCoreTokens) || npcLedger.has(key)) continue;
    npcLedger.set(key, {
      displayName: hint.name,
      totalMentions: 1,
      pages: new Map([
        [
          turns.length,
          {
            pageNumber: turns.length,
            paragraphLocation: sanitizeMemoryLocation(hint.location, 120),
            bestSentence: hint.status || '',
            score: 1,
            mentionCount: 1,
            roleCue: hint.roleOrRelation,
          },
        ],
      ]),
    });
  }

  const updates: LocalNpcDossierExtractedUpdate[] = [];
  for (const [key, ledger] of npcLedger.entries()) {
    const sortedPages = Array.from(ledger.pages.values()).sort(
      (a, b) => a.pageNumber - b.pageNumber,
    );
    if (!sortedPages.length) continue;

    // If focusPageNumber is specified (per-turn incremental update), only emit NPCs present on that page
    if (
      typeof options.focusPageNumber === 'number' &&
      options.focusPageNumber >= 1 &&
      !ledger.pages.has(options.focusPageNumber)
    ) {
      continue;
    }

    const latestMention = sortedPages[sortedPages.length - 1];
    const hint = mvuHints.get(key);
    const existing = existingByKey.get(key);

    const roleLabel =
      hint?.roleOrRelation ||
      sortedPages.find((pm) => pm.roleCue)?.roleCue ||
      '';
    const affLabel = hint?.affection ? `Hảo cảm/Mức độ: ${hint.affection}` : '';

    // Location STRICTLY comes from this NPC's own MVU location or nearest paragraph mentioning this NPC (NEVER MC's title/defaultLoc)
    const latestRealLoc =
      sanitizeMemoryLocation(hint?.location, 120) ||
      sanitizeMemoryLocation(latestMention.paragraphLocation, 120) ||
      sanitizeMemoryLocation(
        [...sortedPages].reverse().find((pm) => pm.paragraphLocation)?.paragraphLocation,
        120,
      ) ||
      sanitizeMemoryLocation(existing?.location, 120) ||
      '';
    const finalLocation = latestRealLoc || UNKNOWN_NPC_LOCATION_LABEL;

    const latestStatusSnippet = trimClean(
      hint?.status || latestMention.bestSentence || '',
      170,
    );
    const impressionParts = [
      roleLabel ? `Vai trò: ${roleLabel}` : '',
      affLabel,
      latestStatusSnippet ? `Hiện tại (Tr. ${latestMention.pageNumber}): ${latestStatusSnippet}` : '',
    ].filter(Boolean);
    const computedImpression = trimClean(impressionParts.join(' · '), 295);

    // Pick 2–3 most memorable events across distinct pages (preserving chronological order)
    const rankedMoments = [...sortedPages]
      .filter((pm) => pm.bestSentence && pm.bestSentence.length >= 18)
      .sort(
        (a, b) =>
          b.score - a.score ||
          b.mentionCount - a.mentionCount ||
          b.pageNumber - a.pageNumber,
      )
      .slice(0, 3)
      .sort((a, b) => a.pageNumber - b.pageNumber);

    const memorableEventsText = rankedMoments
      .map((pm) => `[Tr. ${pm.pageNumber}] ${trimClean(pm.bestSentence, 140)}`)
      .join(' ; ');

    const finalImpression =
      existing?.latestImpression &&
      existing.latestImpression.length >= 60 &&
      existing.lastSeenPage >= latestMention.pageNumber
        ? existing.latestImpression
        : computedImpression ||
          existing?.latestImpression ||
          `Xuất hiện gần nhất tại Trang ${latestMention.pageNumber}.`;

    const finalEvents =
      existing?.activeGoalOrSecret &&
      existing.activeGoalOrSecret.length >= 120 &&
      existing.lastSeenPage >= latestMention.pageNumber
        ? existing.activeGoalOrSecret
        : trimClean(
            memorableEventsText ||
              existing?.activeGoalOrSecret ||
              `Gắn liền với diễn biến tại Trang ${latestMention.pageNumber}.`,
            470,
          );

    updates.push({
      name: ledger.displayName,
      lastSeenPage: Math.max(latestMention.pageNumber, existing?.lastSeenPage || 1),
      latestImpression: finalImpression,
      activeGoalOrSecret: finalEvents,
      location: finalLocation,
    });
  }

  return updates
    .sort((a, b) => b.lastSeenPage - a.lastSeenPage)
    .slice(0, MAX_DYNAMIC_NPC_DOSSIERS);
}

export function rollbackNpcDossiersToPage(
  dossiers: DynamicNpcDossier[] | undefined,
  survivingPageCount: number,
): DynamicNpcDossier[] {
  const safeMaxPage = Math.max(0, Math.floor(survivingPageCount || 0));
  if (safeMaxPage === 0) return [];
  const next: DynamicNpcDossier[] = [];
  for (const item of sanitizeDynamicNpcDossierList(dossiers || [])) {
    const snaps = Array.isArray(item.snapshotsByPage) ? item.snapshotsByPage : [];
    const validSnaps = snaps
      .filter((s) => s.pageNumber <= safeMaxPage)
      .sort((a, b) => a.pageNumber - b.pageNumber);
    if (validSnaps.length > 0) {
      const latest = validSnaps[validSnaps.length - 1];
      const nextResources = latest.resources ?? item.resources;
      const nextLocation = latest.location ?? item.location;
      const nextVr = latest.vrIdentityAndLocation ?? item.vrIdentityAndLocation;
      const nextIrl = latest.irlIdentityAndLocation ?? item.irlIdentityAndLocation;
      next.push({
        ...item,
        latestImpression: latest.latestImpression || item.latestImpression,
        activeGoalOrSecret: latest.activeGoalOrSecret || item.activeGoalOrSecret,
        ...(nextResources ? { resources: nextResources } : {}),
        ...(nextLocation ? { location: nextLocation } : {}),
        ...(nextVr ? { vrIdentityAndLocation: nextVr } : {}),
        ...(nextIrl ? { irlIdentityAndLocation: nextIrl } : {}),
        lastSeenPage: latest.pageNumber,
        snapshotsByPage: validSnaps.slice(-MAX_NPC_SNAPSHOTS_PER_DOSSIER),
      });
    } else if (item.lastSeenPage <= safeMaxPage) {
      next.push(item);
    }
  }
  return next;
}

export function reindexNpcDossiersOnPageDelete(
  dossiers: DynamicNpcDossier[] | undefined,
  deletedPageNumber: number,
): DynamicNpcDossier[] {
  const delPage = Math.max(1, Math.floor(deletedPageNumber || 1));
  const next: DynamicNpcDossier[] = [];
  for (const item of sanitizeDynamicNpcDossierList(dossiers || [])) {
    const snaps = (item.snapshotsByPage || [])
      .filter((s) => s.pageNumber !== delPage)
      .map((s) => ({
        ...s,
        pageNumber: s.pageNumber > delPage ? s.pageNumber - 1 : s.pageNumber,
      }))
      .sort((a, b) => a.pageNumber - b.pageNumber);
    if (snaps.length > 0) {
      const latest = snaps[snaps.length - 1];
      const nextResources = latest.resources ?? item.resources;
      const nextLocation = latest.location ?? item.location;
      const nextVr = latest.vrIdentityAndLocation ?? item.vrIdentityAndLocation;
      const nextIrl = latest.irlIdentityAndLocation ?? item.irlIdentityAndLocation;
      next.push({
        ...item,
        latestImpression: latest.latestImpression || item.latestImpression,
        activeGoalOrSecret: latest.activeGoalOrSecret || item.activeGoalOrSecret,
        ...(nextResources ? { resources: nextResources } : {}),
        ...(nextLocation ? { location: nextLocation } : {}),
        ...(nextVr ? { vrIdentityAndLocation: nextVr } : {}),
        ...(nextIrl ? { irlIdentityAndLocation: nextIrl } : {}),
        lastSeenPage: latest.pageNumber,
        snapshotsByPage: snaps.slice(-MAX_NPC_SNAPSHOTS_PER_DOSSIER),
      });
    } else if (item.lastSeenPage !== delPage) {
      next.push({
        ...item,
        lastSeenPage:
          item.lastSeenPage > delPage ? item.lastSeenPage - 1 : item.lastSeenPage,
      });
    }
  }
  return next;
}

export function ensureNpcRouteShardPrefix(
  content: string,
  focusNpcName?: string,
): string {
  const cleanContent = trimCleanMultiline(String(content || ''), 1800);
  if (!cleanContent) return '';
  const existingMatch = cleanContent.match(/^\[Tuyến NPC:\s*([^\]]+)\]\s*([\s\S]*)$/i);
  if (existingMatch) {
    const existingNpc = trimClean(existingMatch[1] || '', 64);
    const body = trimCleanMultiline(existingMatch[2] || '', 1700);
    if (existingNpc && body) {
      return trimCleanMultiline(`[Tuyến NPC: ${existingNpc}] ${body}`, 1800);
    }
    return cleanContent;
  }
  const cleanNpc = trimClean(String(focusNpcName || ''), 64);
  if (!cleanNpc) return cleanContent;
  return trimCleanMultiline(`[Tuyến NPC: ${cleanNpc}] ${cleanContent}`, 1800);
}

export function buildLocalPageShardsFallback(options: {
  sessionId: string;
  pageNumber: number;
  userText: string;
  assistantText: string;
  knownNames?: string[];
  defaultLocation?: string;
  mvuState?: unknown;
  isCutawayNpcScene?: boolean;
  cutawayNpcName?: string;
  extendedVrMode?: boolean;
}): LongTermMemoryShard[] {
  const assistantParagraphs = splitCleanParagraphs(options.assistantText || '');
  const cleanUserParagraphs = splitCleanParagraphs(options.userText || '');
  const cleanAssistantJoined = assistantParagraphs.join('\n\n').trim();
  const cleanUserJoined = cleanUserParagraphs.join(' ').trim();
  if (!cleanAssistantJoined && !cleanUserJoined) return [];

  const resolvedLocation =
    sanitizeMemoryLocation(options.defaultLocation, 88) ||
    extractLocationFromMvuState(options.mvuState, options.assistantText) ||
    '';

  const knownNames = options.knownNames || [];
  const combined = `${cleanUserJoined}\n${cleanAssistantJoined}`;
  const npcs = detectMentionedEntities(combined, knownNames, 8);
  const resolvedFocusNpc =
    trimClean(String(options.cutawayNpcName || ''), 64) ||
    (options.isCutawayNpcScene ? npcs[0] || 'Nhân vật phụ' : '');
  const mergedNpcs = sanitizeEntityList(
    resolvedFocusNpc ? [resolvedFocusNpc, ...npcs] : npcs,
    8,
  );

  // Preserve intact paragraph blocks (never chop isolated single sentences):
  // Standard: Top 3 highest-scoring semantic blocks (2–3 contiguous paragraphs, ~300–500 chars)
  // Extended VRMMO: Top 4–6 highest-scoring semantic blocks (~340–660 chars)
  const rawSourceParagraphs =
    cleanAssistantJoined.length >= 80
      ? assistantParagraphs
      : [...cleanUserParagraphs, ...assistantParagraphs];
  const combinedKnown = Array.from(new Set([...knownNames, ...mergedNpcs]));
  const isExtVr = Boolean(options.extendedVrMode);
  const { wordCount, minShards, maxShards } = resolveTargetShardRangeForPage(
    rawSourceParagraphs.join('\n\n').trim(),
    { extendedVrMode: isExtVr },
  );
  const desiredShards = isExtVr
    ? wordCount >= 1800
      ? maxShards
      : wordCount >= 900
        ? Math.min(maxShards, minShards + 1)
        : minShards
    : wordCount >= 1500
      ? maxShards
      : minShards;

  // Skip leading pure-scenery opening paragraphs when enough active narrative paragraphs remain
  let shardStartIdx = 0;
  const maxShardSkip = Math.min(3, Math.max(0, rawSourceParagraphs.length - desiredShards));
  while (
    shardStartIdx < maxShardSkip &&
    isPureSceneryOpeningParagraph(rawSourceParagraphs[shardStartIdx], combinedKnown)
  ) {
    shardStartIdx += 1;
  }
  const sourceParagraphs = rawSourceParagraphs.slice(shardStartIdx);

  const semanticBlocks = buildSemanticBlocksFromParagraphs(sourceParagraphs, {
    minChars: isExtVr ? 320 : 280,
    maxChars: isExtVr ? 660 : 500,
    knownNames: combinedKnown,
  });

  if (semanticBlocks.length === 0) return [];

  // Select Top-N highest plot-weight blocks, then re-sort chronologically (top-to-bottom of page)
  const rankedBlocks = [...semanticBlocks].sort(
    (a, b) => b.score - a.score || a.blockIndex - b.blockIndex,
  );
  const selectedBlocks = rankedBlocks
    .slice(0, Math.min(desiredShards, rankedBlocks.length))
    .sort((a, b) => a.blockIndex - b.blockIndex);

  const seenSegKeys = new Set<string>();
  const baseTs = Date.now();
  const outShards: LongTermMemoryShard[] = [];

  for (let idx = 0; idx < selectedBlocks.length; idx += 1) {
    const block = selectedBlocks[idx];
    let content = block.text.trim();
    if (!content) continue;
    const dedupKey = normalizeMemoryTextKey(content);
    if (!dedupKey || seenSegKeys.has(dedupKey)) continue;
    seenSegKeys.add(dedupKey);

    if (options.isCutawayNpcScene && resolvedFocusNpc) {
      content = ensureNpcRouteShardPrefix(content, resolvedFocusNpc);
    }
    const segNpcs = detectMentionedEntities(content, mergedNpcs, 6);
    const effectiveNpcs = segNpcs.length > 0 ? segNpcs : mergedNpcs;
    const importance: LongTermShardImportance =
      block.score >= 16 ? 4 : block.score >= 9 || effectiveNpcs.length > 0 ? 3 : 2;
    const shard = sanitizeLongTermMemoryShard(
      {
        id: `ltm_${options.sessionId.slice(-12)}_p${options.pageNumber}_${outShards.length}`,
        sessionId: options.sessionId,
        pageNumber: options.pageNumber,
        content,
        ...(resolvedLocation ? { location: resolvedLocation } : {}),
        npcs: effectiveNpcs,
        keywords: extractProperNounKeywords(
          `${resolvedLocation} ${content}`.trim(),
          effectiveNpcs,
          isExtVr ? 7 : 5,
        ),
        importance,
        createdAt: baseTs + idx,
        updatedAt: baseTs + idx,
      },
      options.sessionId,
    );
    if (shard) outShards.push(shard);
  }
  return outShards;
}

export function filterContextAwareNpcDossiers(options: {
  dossiers: DynamicNpcDossier[] | undefined;
  presentNpcNames: string[];
  recentTurnsForLast3Pages: Turn[];
  currentActionText: string;
  retrievedShards: LongTermMemoryShard[];
  currentPageNumber: number;
  mcName?: string;
  maxActive?: number;
}): DynamicNpcDossier[] {
  const list = sanitizeDynamicNpcDossierList(options.dossiers || []);
  if (!list.length) return [];

  const mcKey = options.mcName ? normalizeCharacterKey(options.mcName) : '';
  const presentKeySet = new Set(
    (options.presentNpcNames || [])
      .map((n) => normalizeCharacterKey(n))
      .filter((k) => Boolean(k) && k !== mcKey),
  );
  const minRecentPage = Math.max(1, options.currentPageNumber - 3);
  const recent3Text = ` ${normalizeMemoryTextKey(
    (options.recentTurnsForLast3Pages || [])
      .slice(-3)
      .map((t) => `${t.user || ''} ${t.assistant || ''}`)
      .join(' '),
  )} `;
  const actionNorm = ` ${normalizeMemoryTextKey(options.currentActionText || '')} `;
  const shardTextNorm = ` ${normalizeMemoryTextKey(
    (options.retrievedShards || [])
      .map((s) => `${s.content} ${(s.npcs || []).join(' ')} ${(s.keywords || []).join(' ')}`)
      .join(' '),
  )} `;

  const active: DynamicNpcDossier[] = [];
  for (const dossier of list) {
    const key = normalizeCharacterKey(dossier.name);
    if (!key || key === mcKey) continue;
    const isPresentInScene = presentKeySet.has(key);
    const seenInLast3Pages =
      dossier.lastSeenPage >= minRecentPage || recent3Text.includes(` ${key} `);
    const mentionedInActionOrRag =
      actionNorm.includes(` ${key} `) || shardTextNorm.includes(` ${key} `);

    if (isPresentInScene || seenInLast3Pages || mentionedInActionOrRag) {
      active.push(dossier);
    }
  }
  return active.slice(0, options.maxActive ?? 16);
}

export function buildDynamicNpcDossierPromptBlock(
  dossiers: DynamicNpcDossier[],
  options?: { extendedVrMode?: boolean; maxChars?: number },
): string {
  if (!dossiers || dossiers.length === 0) return '';
  const extendedVrMode = Boolean(options?.extendedVrMode);
  const maxChars = options?.maxChars ?? (extendedVrMode ? 5600 : 4200);
  const lines: string[] = [];
  let chars = extendedVrMode ? 420 : 180;
  for (const d of dossiers) {
    const parts = extendedVrMode
      ? [
          `Trong Game (VR): ${
            d.vrIdentityAndLocation || d.location || 'Chưa rõ vị trí trong game'
          }`,
          `Đời Thực (IRL): ${
            d.irlIdentityAndLocation || 'Chưa tiết lộ trong truyện'
          }`,
          d.latestImpression ? `Ấn tượng/Thái độ: ${d.latestImpression}` : '',
          d.activeGoalOrSecret ? `Mục tiêu/Bí mật: ${d.activeGoalOrSecret}` : '',
          d.resources ? `Tài sản & Vật tư hiện có: ${d.resources}` : '',
        ]
          .filter(Boolean)
          .join(' | ')
      : [
          d.location
            ? `Vị trí địa lý hiện tại (mốc Tr. ${d.lastSeenPage}): ${d.location}`
            : '',
          d.latestImpression ? `Ấn tượng/Thái độ: ${d.latestImpression}` : '',
          d.activeGoalOrSecret ? `Mục tiêu/Bí mật: ${d.activeGoalOrSecret}` : '',
          d.resources ? `Tài sản & Vật tư hiện có: ${d.resources}` : '',
        ]
          .filter(Boolean)
          .join(' | ');
    if (!parts) continue;
    const line = `- ${d.name} [Tr. ${d.lastSeenPage}]: ${parts}`;
    if (lines.length > 0 && chars + line.length > maxChars) break;
    lines.push(line);
    chars += line.length + 1;
  }
  if (!lines.length) return '';
  if (extendedVrMode) {
    return [
      '[HỒ SƠ NPC ĐỘNG THEO NGỮ CẢNH — SONG TẦNG VR & ĐỜI THỰC (IRL)]',
      '(Chỉ nạp các NPC đang có mặt, vừa xuất hiện gần đây hoặc được gợi nhắc — KHÓA CỨNG vị trí Trong Game (VR), thân phận Đời Thực (IRL) nếu đã biết, thái độ, động cơ và tài sản/trang bị thực tế):',
      '⚠️ QUY TẮC THÉP CẤM LỘ DANH TÍNH ĐỜI THỰC (IRL): TUYỆT ĐỐI CẤM AI tự ý suy diễn, bịa đặt hoặc làm lộ tên thật / thân phận / vị trí Đời Thực (IRL) của bất kỳ NPC nào nếu trong truyện chưa từng tiết lộ (mục IRL ghi "Chưa tiết lộ trong truyện"). Không tự nối nhân vật VR ↔ IRL khi cốt truyện chưa chính thức hé lộ.',
      ...lines,
    ].join('\n');
  }
  return [
    '[HỒ SƠ NPC ĐỘNG THEO NGỮ CẢNH]',
    '(Chỉ nạp các NPC đang có mặt, vừa xuất hiện gần đây hoặc được gợi nhắc — KHÓA CỨNG vị trí địa lý hiện tại, thái độ, động cơ và năng lực tài chính/vật tư thực tế):',
    ...lines,
  ].join('\n');
}

// ============================================================================
// BACKGROUND MEMORY EXTRAS CACHE (BRIDGES ASYNC API.TS UPDATES -> PROMPT & UI)
// ============================================================================

const MEMORY_EXTRAS_STORAGE_PREFIX = 'ark_mem_extras_v1::';
const LAST_ACTIVE_MEM_SESSION_STORAGE_KEY = 'ark_last_mem_session_key_v1';

export interface MemoryExtrasCachePayload {
  coreJournal?: CoreJournalState;
  memoryBooks?: AutoMemoryBookEntry[];
  memoryBooksLastTurn?: number;
  workingScratchpad?: WorkingScratchpadState;
  workingScratchpadByPage?: Record<number, WorkingScratchpadState>;
  microSummaries?: MicroJournalEntry[];
  macroSummaries?: MacroJournalEntry[];
  journalLastSummarizedPage?: number;
  longTermShards?: LongTermMemoryShard[];
  npcDossiers?: DynamicNpcDossier[];
  replacedJournalAt?: number;
  updatedAt: number;
}

export function setLastActiveMemorySessionKey(sessionKey: string): void {
  const clean = String(sessionKey || '').trim();
  if (!clean || typeof window === 'undefined') return;
  try {
    window.sessionStorage?.setItem(LAST_ACTIVE_MEM_SESSION_STORAGE_KEY, clean);
    window.localStorage?.setItem(LAST_ACTIVE_MEM_SESSION_STORAGE_KEY, clean);
  } catch {
    // ignore storage errors
  }
}

export function getLastActiveMemorySessionKey(): string {
  if (typeof window === 'undefined') return '';
  try {
    return (
      window.sessionStorage?.getItem(LAST_ACTIVE_MEM_SESSION_STORAGE_KEY) ||
      window.localStorage?.getItem(LAST_ACTIVE_MEM_SESSION_STORAGE_KEY) ||
      ''
    );
  } catch {
    return '';
  }
}

export function readMemoryExtrasCache(
  sessionKey: string,
): MemoryExtrasCachePayload | null {
  const cleanKey = String(sessionKey || '').trim();
  if (!cleanKey || typeof window === 'undefined' || !window.localStorage) {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(
      `${MEMORY_EXTRAS_STORAGE_PREFIX}${cleanKey}`,
    );
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<MemoryExtrasCachePayload>;
    return {
      coreJournal: parsed.coreJournal
        ? sanitizeCoreJournal(parsed.coreJournal)
        : undefined,
      memoryBooks: Array.isArray(parsed.memoryBooks)
        ? sanitizeAutoMemoryBooks(parsed.memoryBooks)
        : undefined,
      memoryBooksLastTurn:
        typeof parsed.memoryBooksLastTurn === 'number' &&
        Number.isFinite(parsed.memoryBooksLastTurn)
          ? Math.max(0, Math.floor(parsed.memoryBooksLastTurn))
          : undefined,
      workingScratchpad: parsed.workingScratchpad
        ? sanitizeWorkingScratchpad(parsed.workingScratchpad)
        : undefined,
      workingScratchpadByPage: parsed.workingScratchpadByPage
        ? sanitizeWorkingScratchpadByPage(parsed.workingScratchpadByPage)
        : undefined,
      microSummaries: Array.isArray(parsed.microSummaries)
        ? sanitizeMicroJournalList(parsed.microSummaries)
        : undefined,
      macroSummaries: Array.isArray(parsed.macroSummaries)
        ? sanitizeMacroJournalList(parsed.macroSummaries)
        : undefined,
      journalLastSummarizedPage:
        typeof parsed.journalLastSummarizedPage === 'number' &&
        Number.isFinite(parsed.journalLastSummarizedPage)
          ? Math.max(0, Math.floor(parsed.journalLastSummarizedPage))
          : undefined,
      longTermShards: Array.isArray(parsed.longTermShards)
        ? stripVectorsFromLongTermShards(
            sanitizeLongTermShardList(parsed.longTermShards, cleanKey),
          )
        : undefined,
      npcDossiers: Array.isArray(parsed.npcDossiers)
        ? sanitizeDynamicNpcDossierList(parsed.npcDossiers)
        : undefined,
      replacedJournalAt:
        typeof parsed.replacedJournalAt === 'number' &&
        Number.isFinite(parsed.replacedJournalAt)
          ? parsed.replacedJournalAt
          : undefined,
      updatedAt:
        typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
    };
  } catch {
    return null;
  }
}

export function writeMemoryExtrasCache(
  sessionKey: string,
  patch: Partial<MemoryExtrasCachePayload>,
  options?: { replaceJournal?: boolean },
): MemoryExtrasCachePayload {
  const cleanKey = String(sessionKey || '').trim();
  const prev = cleanKey ? readMemoryExtrasCache(cleanKey) : null;
  const replaceJournal = Boolean(options?.replaceJournal);
  const next: MemoryExtrasCachePayload = {
    coreJournal: patch.coreJournal
      ? sanitizeCoreJournal(patch.coreJournal)
      : prev?.coreJournal,
    memoryBooks:
      patch.memoryBooks !== undefined
        ? sanitizeAutoMemoryBooks(patch.memoryBooks)
        : prev?.memoryBooks,
    memoryBooksLastTurn:
      typeof patch.memoryBooksLastTurn === 'number'
        ? replaceJournal
          ? Math.max(0, Math.floor(patch.memoryBooksLastTurn))
          : Math.max(prev?.memoryBooksLastTurn || 0, patch.memoryBooksLastTurn)
        : prev?.memoryBooksLastTurn,
    workingScratchpad:
      patch.workingScratchpad !== undefined
        ? sanitizeWorkingScratchpad(patch.workingScratchpad)
        : prev?.workingScratchpad,
    workingScratchpadByPage:
      patch.workingScratchpadByPage !== undefined
        ? sanitizeWorkingScratchpadByPage(patch.workingScratchpadByPage)
        : prev?.workingScratchpadByPage,
    microSummaries:
      patch.microSummaries !== undefined
        ? sanitizeMicroJournalList(patch.microSummaries)
        : prev?.microSummaries,
    macroSummaries:
      patch.macroSummaries !== undefined
        ? sanitizeMacroJournalList(patch.macroSummaries)
        : prev?.macroSummaries,
    journalLastSummarizedPage:
      typeof patch.journalLastSummarizedPage === 'number'
        ? replaceJournal
          ? Math.max(0, Math.floor(patch.journalLastSummarizedPage))
          : Math.max(
              prev?.journalLastSummarizedPage || 0,
              Math.floor(patch.journalLastSummarizedPage),
            )
        : prev?.journalLastSummarizedPage,
    longTermShards:
      patch.longTermShards !== undefined
        ? stripVectorsFromLongTermShards(
            sanitizeLongTermShardList(patch.longTermShards, cleanKey),
          )
        : prev?.longTermShards,
    npcDossiers:
      patch.npcDossiers !== undefined
        ? sanitizeDynamicNpcDossierList(patch.npcDossiers)
        : prev?.npcDossiers,
    replacedJournalAt: replaceJournal ? Date.now() : prev?.replacedJournalAt,
    updatedAt: Date.now(),
  };

  if (cleanKey && typeof window !== 'undefined' && window.localStorage) {
    setLastActiveMemorySessionKey(cleanKey);
    try {
      window.localStorage.setItem(
        `${MEMORY_EXTRAS_STORAGE_PREFIX}${cleanKey}`,
        JSON.stringify(next),
      );
    } catch {
      // ignore quota limits on mobile
    }
  }
  return next;
}

export function rollbackMemoryExtrasCacheToPage(
  sessionKey: string,
  survivingPageCount: number,
): void {
  const cleanKey = String(sessionKey || '').trim();
  if (!cleanKey || typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  const safePages = Math.max(0, Math.floor(survivingPageCount || 0));
  const prev = readMemoryExtrasCache(cleanKey);
  if (!prev) return;

  if (safePages === 0) {
    try {
      window.localStorage.removeItem(`${MEMORY_EXTRAS_STORAGE_PREFIX}${cleanKey}`);
    } catch {
      // ignore
    }
    return;
  }

  const rolled = rollbackHierarchicalJournalToPage(
    {
      workingScratchpad: prev.workingScratchpad,
      workingScratchpadByPage: prev.workingScratchpadByPage,
      microSummaries: prev.microSummaries,
      macroSummaries: prev.macroSummaries,
      journalLastSummarizedPage: prev.journalLastSummarizedPage,
    },
    safePages,
  );
  const nextBooks = (prev.memoryBooks || []).filter(
    (b) => typeof b.turnIndex !== 'number' || b.turnIndex < safePages,
  );
  const nextJournal =
    prev.coreJournal &&
    (prev.coreJournal.lastUpdatedTurn || 0) > safePages
      ? { ...prev.coreJournal, lastUpdatedTurn: safePages, updatedAt: Date.now() }
      : prev.coreJournal;
  const nextShards = (prev.longTermShards || []).filter(
    (s) => s.pageNumber <= safePages,
  );
  const nextDossiers = rollbackNpcDossiersToPage(prev.npcDossiers, safePages);

  writeMemoryExtrasCache(
    cleanKey,
    {
      coreJournal: nextJournal,
      memoryBooks: nextBooks,
      memoryBooksLastTurn: Math.min(prev.memoryBooksLastTurn || 0, safePages),
      workingScratchpad: rolled.workingScratchpad,
      workingScratchpadByPage: rolled.workingScratchpadByPage,
      microSummaries: rolled.microSummaries,
      macroSummaries: rolled.macroSummaries,
      journalLastSummarizedPage: rolled.journalLastSummarizedPage,
      longTermShards: nextShards,
      npcDossiers: nextDossiers,
    },
    { replaceJournal: true },
  );
}

export function mergeMemoryWithExtrasCache(
  memory: MemoryManagerConfig,
  sessionKey?: string,
): MemoryManagerConfig {
  const resolvedKey = sessionKey || getLastActiveMemorySessionKey();
  const cached = resolvedKey ? readMemoryExtrasCache(resolvedKey) : null;
  if (!cached) return memory;

  const stateJournal = memory.coreJournal
    ? sanitizeCoreJournal(memory.coreJournal)
    : undefined;
  const cacheJournal = cached.coreJournal;
  let mergedJournal = stateJournal;
  if (
    cacheJournal &&
    hasCoreJournalContent(cacheJournal) &&
    (!stateJournal ||
      !hasCoreJournalContent(stateJournal) ||
      (cacheJournal.updatedAt || 0) > (stateJournal.updatedAt || 0))
  ) {
    mergedJournal = cacheJournal;
  }

  const stateBooks = sanitizeAutoMemoryBooks(memory.memoryBooks);
  const cacheBooks = cached.memoryBooks || [];
  const mergedBooks =
    cacheBooks.length > 0
      ? mergeAutoMemoryBooks(stateBooks, cacheBooks)
      : stateBooks;
  const mergedLastBookTurn = Math.max(
    memory.memoryBooksLastTurn || 0,
    cached.memoryBooksLastTurn || 0,
  );

  // Merge Working Scratchpad (authoritative cache overwrite on resync, or newer updatedAt wins)
  const replacedAt = cached.replacedJournalAt || 0;
  const statePad = memory.workingScratchpad
    ? sanitizeWorkingScratchpad(memory.workingScratchpad)
    : undefined;
  const cachePad = cached.workingScratchpad
    ? sanitizeWorkingScratchpad(cached.workingScratchpad)
    : undefined;
  const cacheAuthoritativePad =
    replacedAt > 0 &&
    cached.workingScratchpad !== undefined &&
    replacedAt >= (statePad?.updatedAt || 0);
  let mergedPad = statePad;
  if (cacheAuthoritativePad && cachePad) {
    mergedPad = cachePad;
  } else if (
    cachePad &&
    hasWorkingScratchpadContent(cachePad) &&
    (!statePad ||
      !hasWorkingScratchpadContent(statePad) ||
      (cachePad.updatedAt || 0) > (statePad.updatedAt || 0))
  ) {
    mergedPad = cachePad;
  }

  const mergedPadByPage = cacheAuthoritativePad
    ? sanitizeWorkingScratchpadByPage(cached.workingScratchpadByPage || {})
    : sanitizeWorkingScratchpadByPage({
        ...(memory.workingScratchpadByPage || {}),
        ...(cached.workingScratchpadByPage || {}),
      });

  // Merge Hierarchical Journal (version with higher journalLastSummarizedPage wins)
  const stateMacros = sanitizeMacroJournalList(memory.macroSummaries);
  const cacheMacros = cached.macroSummaries || [];
  const stateMicros = sanitizeMicroJournalList(memory.microSummaries);
  const cacheMicros = cached.microSummaries || [];
  const stateLastPage = computeJournalLastSummarizedPage(
    stateMacros,
    stateMicros,
    memory.journalLastSummarizedPage,
  );
  const cacheLastPage = computeJournalLastSummarizedPage(
    cacheMacros,
    cacheMicros,
    cached.journalLastSummarizedPage,
  );
  const latestStateJournalTs = Math.max(
    0,
    ...stateMacros.map((m) => m.createdAt || 0),
    ...stateMicros.map((m) => m.createdAt || 0),
  );
  const useCacheJournal =
    (replacedAt > 0 && replacedAt >= latestStateJournalTs) ||
    cacheLastPage > stateLastPage ||
    (cacheLastPage === stateLastPage &&
      cacheMacros.length + cacheMicros.length >
        stateMacros.length + stateMicros.length);
  const mergedMacros = useCacheJournal ? cacheMacros : stateMacros;
  const mergedMicros = useCacheJournal ? cacheMicros : stateMicros;
  const mergedLastJournalPage = useCacheJournal
    ? cacheLastPage
    : Math.max(stateLastPage, cacheLastPage);

  const stateShards = sanitizeLongTermShardList(memory.longTermShards, resolvedKey);
  const cacheShards = sanitizeLongTermShardList(cached.longTermShards, resolvedKey);
  const latestStateShardTs = Math.max(
    0,
    ...stateShards.map((s) => s.updatedAt || s.createdAt || 0),
  );
  const cacheAuthoritativeShards =
    replacedAt > 0 &&
    cached.longTermShards !== undefined &&
    replacedAt >= latestStateShardTs;
  const mergedShards = cacheAuthoritativeShards
    ? stripVectorsFromLongTermShards(cacheShards)
    : cacheShards.length > 0
      ? stripVectorsFromLongTermShards(
          mergeLongTermShardsWithFallback(cacheShards, stateShards, resolvedKey),
        )
      : stripVectorsFromLongTermShards(stateShards);

  const stateDossiers = sanitizeDynamicNpcDossierList(memory.npcDossiers);
  const cacheDossiers = sanitizeDynamicNpcDossierList(cached.npcDossiers);
  const latestStateDossierTs = Math.max(
    0,
    ...stateDossiers.map((d) => d.updatedAt || 0),
  );
  const cacheAuthoritativeDossiers =
    replacedAt > 0 &&
    cached.npcDossiers !== undefined &&
    replacedAt >= latestStateDossierTs;

  let mergedDossiers: DynamicNpcDossier[];
  if (cacheAuthoritativeDossiers) {
    mergedDossiers = cacheDossiers;
  } else {
    const dossierMap = new Map<string, DynamicNpcDossier>();
    for (const d of [...stateDossiers, ...cacheDossiers]) {
      const k = normalizeCharacterKey(d.name);
      if (!k) continue;
      const prev = dossierMap.get(k);
      if (!prev || d.lastSeenPage > prev.lastSeenPage || (d.updatedAt || 0) > (prev.updatedAt || 0)) {
        dossierMap.set(k, d);
      }
    }
    mergedDossiers = sanitizeDynamicNpcDossierList(Array.from(dossierMap.values()));
  }

  return {
    ...memory,
    ...(mergedJournal ? { coreJournal: mergedJournal } : {}),
    ...(mergedBooks.length ? { memoryBooks: mergedBooks } : {}),
    ...(mergedLastBookTurn > 0
      ? { memoryBooksLastTurn: mergedLastBookTurn }
      : {}),
    workingScratchpad: mergedPad || createEmptyWorkingScratchpad(0),
    workingScratchpadByPage: mergedPadByPage,
    microSummaries: mergedMicros,
    macroSummaries: mergedMacros,
    journalLastSummarizedPage: mergedLastJournalPage,
    longTermShards: mergedShards,
    npcDossiers: mergedDossiers,
  };
}

export interface MemoryBackfillBatch {
  fromPage: number;
  toPage: number;
  needsMicro: boolean;
  needsShards: boolean;
}

export interface MemoryBackfillPlan {
  totalPages: number;
  outsideWindowUpTo: number;
  batches: MemoryBackfillBatch[];
  needsScratchpad: boolean;
  hasPending: boolean;
}

export function computeMemoryBackfillPlan(options: {
  totalPages: number;
  memory?: Partial<MemoryManagerConfig> | null;
  shards?: LongTermMemoryShard[];
  forceOverwrite?: boolean;
}): MemoryBackfillPlan {
  const totalPages = Math.max(0, Math.floor(options.totalPages || 0));
  if (totalPages <= 1) {
    return {
      totalPages,
      outsideWindowUpTo: 0,
      batches: [],
      needsScratchpad: false,
      hasPending: false,
    };
  }

  const forceOverwrite = Boolean(options.forceOverwrite);
  const outsideWindowUpTo = Math.max(0, totalPages - 5);
  const norm = normalizeHierarchicalJournalState(options.memory);
  const combinedShards = mergeLongTermShardsWithFallback(
    options.shards || [],
    options.memory?.longTermShards || [],
  );
  const shardPagesSet = new Set<number>();
  for (const shard of combinedShards) {
    if (shard && typeof shard.pageNumber === 'number' && shard.pageNumber >= 1) {
      shardPagesSet.add(Math.floor(shard.pageNumber));
    }
  }

  const isRangeCoveredInJournal = (fromP: number, toP: number): boolean => {
    if (norm.macroSummaries.some((m) => m.fromPage <= fromP && m.toPage >= toP)) {
      return true;
    }
    if (norm.microSummaries.some((mi) => mi.fromPage <= fromP && mi.toPage >= toP)) {
      return true;
    }
    return false;
  };

  const batches: MemoryBackfillBatch[] = [];
  for (let fromPage = 1; fromPage <= totalPages; fromPage += MICRO_JOURNAL_BATCH_PAGES) {
    const toPage = Math.min(totalPages, fromPage + MICRO_JOURNAL_BATCH_PAGES - 1);
    const isFull5OutsideWindow =
      toPage - fromPage + 1 === MICRO_JOURNAL_BATCH_PAGES &&
      toPage <= outsideWindowUpTo;
    const needsMicro =
      isFull5OutsideWindow && (forceOverwrite || !isRangeCoveredInJournal(fromPage, toPage));

    let hasAnyShardInRange = false;
    if (!forceOverwrite) {
      for (let p = fromPage; p <= toPage; p += 1) {
        if (shardPagesSet.has(p)) {
          hasAnyShardInRange = true;
          break;
        }
      }
    }
    const needsShards = forceOverwrite || !hasAnyShardInRange;

    if (needsMicro || needsShards) {
      batches.push({
        fromPage,
        toPage,
        needsMicro,
        needsShards,
      });
    }
  }

  const pad = norm.workingScratchpad;
  const needsScratchpad =
    totalPages > 1 &&
    (forceOverwrite ||
      !hasWorkingScratchpadContent(pad) ||
      (pad.lastTurnNumber || 0) < Math.max(1, totalPages - 1));

  return {
    totalPages,
    outsideWindowUpTo,
    batches,
    needsScratchpad,
    hasPending: batches.length > 0 || needsScratchpad,
  };
}

