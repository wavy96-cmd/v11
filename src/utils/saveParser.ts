import {
  STORY_IMAGE_POSITIONS,
  type MvuSnapshot,
  type StoryImageBeatPrompts,
  type StoryImageItem,
  type StoryImagePosition,
  type Turn,
} from '../types/ark';

export function normalizeText(text: string): string {
  if (!text) return '';
  return String(text)
    .replace(/\s+([.,!?;:])/g, '$1')
    .trim();
}

export interface ParsedPresetStep {
  label: string;
  tag: string;
}

export interface ParsedStoryTurn {
  draftText: string;
  steps: ParsedPresetStep[];
  currentStepLabel: string;
  inDraftPhase: boolean;
  hasMainStory: boolean;
  mainText: string;
  metaText: string;
}

const POST_STORY_MARKERS: RegExp[] = [
  /\[KẾT THÚC PHẦN TRUYỆN\][\s\S]*$/i,
  /<incrementalSummary\b[^>]*>[\s\S]*$/i,
  /<tableEdit\b[^>]*>[\s\S]*$/i,
  /<summary\b[^>]*>[\s\S]*$/i,
  /<memory\b[^>]*>[\s\S]*$/i,
  /<world_state\b[^>]*>[\s\S]*$/i,
  /<state_update\b[^>]*>[\s\S]*$/i,
  /<finish\b[^>]*>[\s\S]*$/i,
  /^#0\s*Thông tin Hiện tại[\s\S]*$/im,
];

const DRAFT_TAG_NAMES =
  'lk_cot|tawa_cot|cot|thinking|thought|think|reasoning|reflection|analysis|plan|outline|draft|scratchpad|preset|meta';

const EXPLICIT_COT_TAG_RE =
  /^(?:lk_cot|tawa_cot|cot|thinking|thought|think|reasoning|reflection)$/i;

const NORMALIZE_ESCAPED_DRAFT_TAG_RE = new RegExp(
  `(?:&lt;|＜)\\s*(\\/?)\\s*(${DRAFT_TAG_NAMES})\\b[^>&＞\\r\\n]*?(?:&gt;|＞)`,
  'gi',
);

const NORMALIZE_SPACED_DRAFT_OPEN_RE = new RegExp(
  `<\\s+(${DRAFT_TAG_NAMES})\\b([^>]*)>`,
  'gi',
);

const NORMALIZE_SPACED_DRAFT_CLOSE_RE = new RegExp(
  `<\\s*\\/\\s*(${DRAFT_TAG_NAMES})\\s*>`,
  'gi',
);

const PAIRED_DRAFT_TAG_RE = new RegExp(
  `<(${DRAFT_TAG_NAMES})\\b[^>]*>([\\s\\S]*?)<\\/\\1\\s*>`,
  'gi',
);

const ORPHAN_CLOSE_DRAFT_RE = new RegExp(
  `<\\/(${DRAFT_TAG_NAMES})\\s*>`,
  'gi',
);

const ORPHAN_OPEN_DRAFT_RE = new RegExp(
  `<(${DRAFT_TAG_NAMES})\\b[^>]*>`,
  'i',
);

const STORY_WRAPPER_OPEN_RE =
  /<(story|narrative|content|response|main_story|prose)\b[^>]*>/i;

const STORY_WRAPPER_TAG_STRIP_RE =
  /<\/?(?:story|narrative|content|response|main_story|prose|chathistory)\b[^>]*>/gi;

const LEADING_PLAN_LINE_RE =
  /^(?:[-*+•>]\s*)?(?:\d+[.)]\s*)?(?:#+\s*)?(?:\*\*|__)?\s*(?:\[(?:system|plan|stage|goal|check|scene|character|pacing|resource|boot|ooc)[^\]]*\]|(?:plan\s+for\s+(?:the\s+)?stage|word\s*count|words?\s+per\s+paragraph|target\s*word\s*count|system\s*boot|resource\s*loading|scene\s*plan|plot\s*plan|action\s*plan|writing\s*plan|goal|goals|stage\s*\d+|phase\s*\d+|pacing|tone|pov|checklist|constraints?|outline|drafting|mục\s*tiêu|số\s*từ|kế\s*hoạch|giai\s*đoạn\s*\d+)\b(?:\*\*|__)?(?:\s*[:\-–—.\]]|$|\s+\d))/i;

const VIET_PROSE_CHAR_RE =
  /[àáâãèéêìíòóôõùúăđĩũơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;

const VIET_PROSE_FUNCTION_WORDS = new Set([
  'không', 'của', 'những', 'trong', 'được', 'một', 'người', 'với', 'nhưng',
  'rằng', 'đang', 'cũng', 'vẫn', 'này', 'kia', 'hắn', 'nàng', 'cô', 'anh',
  'tôi', 'ta', 'ngươi', 'chàng', 'chỉ', 'vào', 'ra', 'lên', 'xuống', 'trên',
  'dưới', 'giữa', 'như', 'khi', 'lúc', 'sau', 'trước', 'đã', 'sẽ', 'bằng',
  'từ', 'đến', 'về', 'lại', 'thì', 'mà', 'bởi', 'vì', 'nếu', 'tuy', 'rất',
  'quá', 'thật', 'khẽ', 'nhẹ', 'lặng', 'bước', 'nhìn', 'nói', 'cười', 'tiếng',
  'ánh', 'mắt', 'tay', 'gió', 'đêm', 'trời', 'lòng', 'hơi', 'thở', 'dừng',
  'đứng', 'ngồi', 'quay', 'nghe', 'thấy', 'biết', 'muốn', 'phải', 'còn',
  'đều', 'chưa', 'từng', 'cùng', 'theo', 'qua', 'nơi', 'bên', 'ngoài', 'cửa',
  'phòng', 'sân', 'đường', 'chiếc', 'mùi', 'sắc', 'giọng', 'khuôn', 'mặt',
  'đôi', 'bàn', 'chân', 'khoảng', 'chậm', 'rãi', 'bỗng', 'chợt', 'dần',
  'hơn', 'nhất', 'cả', 'mọi', 'mình', 'chính', 'ấy', 'đó', 'nào', 'gì',
  'sao', 'bao', 'nhiêu', 'lần', 'ngay', 'liền', 'vừa', 'mới', 'hay', 'hoặc',
  'vẫn', 'đây', 'đấy', 'kìa', 'thế', 'nên', 'cứ', 'chẳng', 'đừng', 'hãy',
  'nữa', 'rồi', 'xong', 'lấy', 'cho', 'để', 'làm', 'đi', 'về', 'tới',
]);

const ENGLISH_COT_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'into', 'onto', 'about',
  'must', 'will', 'would', 'should', 'could', 'need', 'needs', 'want', 'wants',
  'keep', 'keeping', 'avoid', 'ensure', 'ensuring', 'focus', 'focusing', 'make',
  'making', 'sure', 'here', 'there', 'start', 'begin', 'write', 'writing',
  'scene', 'story', 'world', 'core', 'character', 'characters', 'presence',
  'dialogue', 'setting', 'action', 'narrative', 'atmosphere', 'tone', 'pacing',
  'mood', 'emotion', 'emotional', 'detail', 'details', 'sensory', 'user',
  'prompt', 'response', 'draft', 'plan', 'planning', 'outline', 'outlining',
  'examining', 'prioritizing', 'defining', 'describing', 'analyzing',
  'analysing', 'establishing', 'developing', 'crafting', 'building', 'refining',
  'balancing', 'structuring', 'reviewing', 'checking', 'confirming', 'framing',
  'setting', 'exploring', 'considering', 'evaluating', 'determining',
  'identifying', 'selecting', 'weaving', 'shaping', 'preparing', 'addressing',
  'introducing', 'incorporating', 'maintaining', 'adjusting', 'aligning',
  'finalizing', 'transitioning', 'detailing', 'highlighting', 'portraying',
  'capturing', 'reflecting', 'integrating', 'grounding', 'expanding',
  'deepening', 'continuing', 'visualizing', 'staging', 'orchestrating',
  'formatting', 'navigating', 'handling', 'managing', 'tracking', 'mapping',
  'synthesizing', 'concluding', 'resolving', 'polishing', 'verifying',
  'validating', 'reconciling', 'applying', 'following', 'respecting',
  'initiating', 'executing', 'composing', 'generating', 'delivering',
  'completing', 'thinking', 'reasoning', 'understanding', 'interpreting',
  'deconstructing', 'assessing', 'summarizing', 'recalling', 'while', 'where',
  'when', 'which', 'their', 'her', 'his', 'she', 'he', 'they', 'them', 'its',
  'our', 'your', 'my', 'i', 'not', 'but', 'also', 'just', 'very', 'more',
  'most', 'some', 'such', 'through', 'between', 'without', 'before', 'after',
  'first', 'next', 'then', 'finally', 'now', 'so', 'because', 'since', 'being',
  'have', 'has', 'had', 'are', 'was', 'were', 'been', 'can', 'may', 'might',
  'how', 'what', 'why', 'who', 'vietnamese', 'prose', 'opening', 'context',
  'interaction', 'progression', 'continuity', 'directives', 'constraints',
  'requirements', 'guidelines', 'approach', 'strategy', 'perspective', 'flow',
  'tension', 'subtle', 'vivid', 'natural', 'paragraph', 'paragraphs', 'word',
  'words', 'count', 'length', 'stage', 'step', 'beat', 'goal', 'goals',
]);

const ENGLISH_COT_HEADING_VERB_RE =
  /^(?:examining|prioritizing|prioritising|defining|describing|analyzing|analysing|establishing|developing|crafting|building|structuring|planning|outlining|reviewing|checking|confirming|verifying|validating|framing|balancing|pacing|refining|introducing|incorporating|exploring|managing|navigating|handling|considering|evaluating|designing|writing|drafting|setting|mapping|tracking|focusing|maintaining|ensuring|assessing|determining|identifying|selecting|orchestrating|weaving|shaping|tuning|adjusting|aligning|synthesizing|synthesising|brainstorming|finalizing|finalising|wrapping|addressing|continuing|deepening|escalating|heightening|concluding|resolving|capturing|portraying|depicting|applying|following|respecting|adhering|preparing|initiating|executing|polishing|formatting|updating|reconciling|integrating|grounding|anchoring|elevating|amplifying|intensifying|layering|immersing|rendering|composing|generating|delivering|completing|finishing|transitioning|shifting|detailing|highlighting|reflecting|visualizing|visualising|staging|thinking|reasoning|understanding|interpreting|deconstructing|summarizing|summarising|recalling|opening|closing|checking|noting|deciding|choosing|creating|forming|guiding|steering|adapting|matching|blending|connecting|linking|bridging|clarifying|verifying)\b/i;

const ENGLISH_COT_SIGNAL_STRONG_RE =
  /(?:\b(?:I['’]m|I['’]ve|I['’]ll|I['’]d|I\s+(?:need|want|will|should|must|have|am|plan|intend|decided|aim|think|notice|see|can)\b|Let['’]s\b|My\s+(?:goal|plan|focus|aim|approach)\b|The\s+(?:user|prompt|scene|story|narrative|world|core|setting|goal|plan|tone|pacing|atmosphere|opening|character|characters|dialogue)\b|the\s+user['’]s\b|Now\s+(?:I['’]ll|I['’]m|let['’]s|for\s+the)\b|Make\s+sure\b|Focus\s+on\b|Keep\s+the\b|Ensure\s+the\b|Avoid\s+|Maintain\s+the\b|in\s+Vietnamese\b|Vietnamese\s+(?:prose|dialogue|narrative|story)\b|word\s*count\b|narrative\s+flow\b|sensory\s+details?\b|pacing\b|continuity\b|directives?\b|constraints?\b|point\s+of\s+view\b|\bPOV\b))/i;

function tokenizeLowerWords(text: string): string[] {
  const matches = String(text || '')
    .toLowerCase()
    .match(/[\p{L}]+(?:['’][\p{L}]+)?/gu);
  return matches || [];
}

export function countVietnameseProseWords(text: string): number {
  const words = tokenizeLowerWords(text);
  let count = 0;
  for (const w of words) {
    if (VIET_PROSE_FUNCTION_WORDS.has(w)) count += 1;
  }
  return count;
}

export function countEnglishCoTWords(text: string): number {
  const words = tokenizeLowerWords(text);
  let count = 0;
  for (const raw of words) {
    const base = raw.replace(/['’](?:s|m|ll|ve|d|re|t)$/i, '');
    if (ENGLISH_COT_WORDS.has(raw) || ENGLISH_COT_WORDS.has(base)) {
      count += 1;
    }
  }
  return count;
}

/**
 * Detects standalone English thinking/CoT section headings such as:
 * "**Examining the World**", "**Prioritizing the Core**",
 * "**Defining Uyển Nhi's Presence**", "**Describing the Scene**",
 * "### Crafting the Opening", etc.
 * Works accurately even when Vietnamese proper names (like "Uyển Nhi") appear inside the heading.
 */
export function isEnglishThinkingHeadingLine(rawLine: string): boolean {
  const line = String(rawLine || '').trim();
  if (!line || line.length > 125) return false;
  // Never treat dialogue lines as CoT headings
  if (/[“”"«»]/.test(line) || /^—\s+/.test(line)) return false;

  const isMarkdownBold =
    /^(?:[-*+•>]\s*)?(?:\d+[.)]\s*)?(?:\*\*|__)[^*_\n]{3,108}(?:\*\*|__)\s*:?\s*$/.test(
      line,
    );
  const isMarkdownHeading = /^(?:#{1,4}\s+)\S/.test(line);

  const stripped = line
    .replace(/^(?:[-*+•>]\s*)?(?:\d+[.)]\s*)?(?:#{1,4}\s*)?/, '')
    .replace(/^(\*\*|__)\s*/, '')
    .replace(/\s*(\*\*|__)\s*:?\s*$/, '')
    .replace(/:$/, '')
    .trim();

  if (!stripped || stripped.length < 3 || stripped.length > 105) return false;
  // Narrative sentences ending with period/exclamation/question/ellipsis are not headings
  if (/[.!?…]$/.test(stripped)) return false;

  const vietProseCount = countVietnameseProseWords(stripped);
  if (vietProseCount >= 2) return false;

  const engCount = countEnglishCoTWords(stripped);
  if (ENGLISH_COT_HEADING_VERB_RE.test(stripped) && vietProseCount === 0) {
    return true;
  }

  if ((isMarkdownBold || isMarkdownHeading) && vietProseCount === 0) {
    if (engCount >= 2) return true;
    // e.g. "**Core Directives**", "**Scene Focus**", "**Tone & Pacing**"
    if (engCount >= 1 && /^[A-Z][A-Za-z'’&-]+(?:\s+[^\s]{1,28}){1,9}$/.test(stripped)) {
      return true;
    }
  }

  return false;
}

/**
 * Detects whether a line or paragraph is English reasoning/CoT prose
 * (even when it mentions Vietnamese character or place names like "Uyển Nhi").
 */
export function isEnglishThinkingBlock(
  text: string,
  hasLaterVietnameseStory: boolean,
): boolean {
  const trimmed = String(text || '').trim();
  if (!trimmed) return false;

  const firstLine = trimmed.split(/\r?\n/)[0]?.trim() || '';
  const vietProseCount = countVietnameseProseWords(trimmed);
  const engCount = countEnglishCoTWords(trimmed);

  // Protect genuine Vietnamese prose & dialogue
  if (vietProseCount >= 3 && vietProseCount >= engCount) return false;
  if (vietProseCount >= 2 && /[“”"]/.test(trimmed) && engCount < vietProseCount * 2) {
    return false;
  }

  if (isEnglishThinkingHeadingLine(firstLine)) {
    const rest = trimmed.slice(firstLine.length).trim();
    if (!rest) return true;
    const restViet = countVietnameseProseWords(rest);
    const restEng = countEnglishCoTWords(rest);
    if (restViet === 0 && restEng >= 1) return true;
    if (restEng >= 4 && restEng >= restViet * 3) return true;
  }

  if (vietProseCount === 0) {
    if (ENGLISH_COT_SIGNAL_STRONG_RE.test(trimmed)) return true;
    if (hasLaterVietnameseStory && engCount >= 3) return true;
    if (
      /^(?:[-*+•>]\s*|\d+[.)]\s*|[A-Za-z][A-Za-z0-9\s/&-]{1,36}:\s+)/.test(
        firstLine,
      ) &&
      engCount >= 2
    ) {
      return true;
    }
  }

  // English CoT paragraph that mentions Vietnamese proper names or 1 short Vietnamese word
  if (
    engCount >= 5 &&
    engCount >= Math.max(3, vietProseCount * 3) &&
    (hasLaterVietnameseStory || ENGLISH_COT_SIGNAL_STRONG_RE.test(trimmed))
  ) {
    return true;
  }

  return false;
}

function hasVietnameseNarrativeProse(text: string): boolean {
  const lines = String(text || '').split(/\r?\n/);
  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;
    if (isEnglishThinkingHeadingLine(trimmed)) continue;
    if (LEADING_PLAN_LINE_RE.test(trimmed)) continue;
    const vietCount = countVietnameseProseWords(trimmed);
    const engCount = countEnglishCoTWords(trimmed);
    if (vietCount >= 3 && vietCount > engCount) return true;
    if (
      VIET_PROSE_CHAR_RE.test(trimmed) &&
      vietCount >= 2 &&
      engCount <= 1 &&
      trimmed.length >= 16
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Scans leading unwrapped English thinking/CoT/planning lines (including
 * **Examining the World**, **Defining Uyển Nhi's Presence**, **Describing the Scene**,
 * and English reasoning explanations) and returns the exact character offset
 * where the clean story begins.
 */
function findLeadingEnglishCoTEndOffset(
  text: string,
  allowTrailingHold = false,
): number {
  if (!text) return 0;
  const hasVietLater = hasVietnameseNarrativeProse(text);
  const lineRe = /[^\r\n]*(?:\r?\n|$)/g;
  let offset = 0;
  let matchedAnyCoT = false;
  let sawHeadingOrPlan = false;
  let m: RegExpExecArray | null;

  while ((m = lineRe.exec(text)) !== null) {
    const chunk = m[0];
    if (!chunk) break;
    const trimmed = chunk.trim();

    if (!trimmed || /^[-*_]{3,}$/.test(trimmed)) {
      if (matchedAnyCoT) {
        offset += chunk.length;
        continue;
      }
      offset += chunk.length;
      continue;
    }

    const vietCount = countVietnameseProseWords(trimmed);
    const engCount = countEnglishCoTWords(trimmed);

    // Stop immediately as soon as a genuine Vietnamese narrative/dialogue line starts
    if (
      vietCount >= 3 &&
      vietCount > engCount &&
      !isEnglishThinkingHeadingLine(trimmed) &&
      !LEADING_PLAN_LINE_RE.test(trimmed)
    ) {
      break;
    }
    if (
      VIET_PROSE_CHAR_RE.test(trimmed) &&
      vietCount >= 2 &&
      engCount <= 1 &&
      !isEnglishThinkingHeadingLine(trimmed) &&
      !LEADING_PLAN_LINE_RE.test(trimmed)
    ) {
      break;
    }

    const isHeading = isEnglishThinkingHeadingLine(trimmed);
    const isPlan = LEADING_PLAN_LINE_RE.test(trimmed);
    const isStrongCoT =
      vietCount <= 1 &&
      (ENGLISH_COT_SIGNAL_STRONG_RE.test(trimmed) ||
        (engCount >= 5 && engCount >= vietCount * 3));
    const isContinuationEnglish =
      (sawHeadingOrPlan || hasVietLater) &&
      vietCount <= 1 &&
      (engCount >= 2 ||
        (!VIET_PROSE_CHAR_RE.test(trimmed) &&
          /^(?:[-*+•>]\s*|\d+[.)]\s*|[A-Za-z][A-Za-z0-9\s/&-]{1,36}:\s+)/.test(
            trimmed,
          )));
    const isPartialHeadingWhileStreaming =
      allowTrailingHold &&
      !hasVietLater &&
      offset === 0 &&
      trimmed.length < 72 &&
      /^(?:\*\*|__|#{1,4}\s|\[|\d+[.)]\s*(?:\[|\*\*|__))/.test(trimmed) &&
      vietCount === 0;

    if (
      isHeading ||
      isPlan ||
      isStrongCoT ||
      isContinuationEnglish ||
      isPartialHeadingWhileStreaming
    ) {
      matchedAnyCoT = true;
      if (isHeading || isPlan || isStrongCoT) sawHeadingOrPlan = true;
      offset += chunk.length;
      continue;
    }

    break;
  }

  // Only commit the cut if we actually detected CoT/planning lines (and either
  // Vietnamese story follows, or we saw explicit CoT headings/signals, or streaming hold).
  if (!matchedAnyCoT) return 0;
  if (!hasVietLater && !sawHeadingOrPlan && !allowTrailingHold) return 0;
  return offset;
}

function extractPresetSteps(draftText: string, primaryTag: string): ParsedPresetStep[] {
  const steps: ParsedPresetStep[] = [];
  const seen = new Set<string>();
  const addStep = (rawLabel: string, tag: string) => {
    const clean = rawLabel
      .replace(/[*_`#]+/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 72);
    if (!clean) return;
    const key = clean.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    steps.push({ label: clean, tag });
  };

  const lines = String(draftText || '').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    // Bracketed preset headings like: 1. [SYSTEM BOOT & RESOURCE LOADING]
    const bracketMatch = /^(?:\d+[.)]\s*)?\[([^\]]{3,64})\]/.exec(line);
    if (bracketMatch) {
      addStep(bracketMatch[1], 'preset');
      continue;
    }

    // English bold thinking headings like: **Examining the World**, **Defining Uyển Nhi's Presence**
    if (isEnglishThinkingHeadingLine(line)) {
      addStep(line, primaryTag || 'thinking');
      continue;
    }

    // Markdown or numbered stage/plan headings like: Plan for Stage 1: ... / Stage 2 - ... / Goal: ...
    const stageMatch =
      /^(?:[-*+•>]\s*)?(?:\d+[.)]\s*)?(?:#+\s*)?(?:\*\*|__)?\s*((?:plan\s+for\s+(?:the\s+)?stage\s*\w*|stage\s*\d+|phase\s*\d+|giai\s*đoạn\s*\d+|goal|mục\s*tiêu|word\s*count|scene\s*plan|kế\s*hoạch|drafting|character\s*check|continuity\s*check)(?:\s*[:\-–—]\s*[^.\n]{1,42})?)/i.exec(
        line,
      );
    if (stageMatch) {
      addStep(stageMatch[1], primaryTag || 'plan');
    }
  }

  if (!steps.length && draftText.trim()) {
    const fallbackByTag: Record<string, string> = {
      lk_cot: 'Đang suy nghĩ (CoT)',
      tawa_cot: 'Đang suy nghĩ (TAWA CoT)',
      cot: 'Đang suy luận (CoT)',
      thinking: 'Đang suy nghĩ & lập dàn ý',
      think: 'Đang suy nghĩ & lập dàn ý',
      thought: 'Đang phân tích mạch truyện',
      reflection: 'Đang đối chiếu mạch truyện',
      plan: 'Đang lập kế hoạch phân cảnh',
      outline: 'Đang phác thảo dàn ý',
      draft: 'Đang viết bản nháp',
      preset: 'Đang xử lý thẻ preset',
      reasoning: 'Đang suy luận diễn biến',
    };
    addStep(
      fallbackByTag[primaryTag.toLowerCase()] || 'Đang xử lý preset & nháp',
      primaryTag || 'thinking',
    );
  }

  return steps.slice(-8);
}

export function parseStoryTurnStream(
  raw: string,
  showRawTags: boolean,
  isStreaming = false,
): ParsedStoryTurn {
  const text = String(raw || '');
  let cutIndex = -1;
  for (const re of POST_STORY_MARKERS) {
    if (re.source.startsWith('<summary\\b')) {
      const summaryScanRe = /<summary\b[^>]*>/gi;
      let sm: RegExpExecArray | null;
      while ((sm = summaryScanRe.exec(text)) !== null) {
        const before = text.slice(0, sm.index);
        const detailsOpens = (before.match(/<details\b/gi) || []).length;
        const detailsCloses = (before.match(/<\/details\s*>/gi) || []).length;
        if (detailsOpens > detailsCloses) {
          continue;
        }
        if (cutIndex === -1 || sm.index < cutIndex) {
          cutIndex = sm.index;
        }
        break;
      }
      continue;
    }
    const m = re.exec(text);
    if (m && (cutIndex === -1 || m.index < cutIndex)) {
      cutIndex = m.index;
    }
  }

  const bodyPart = cutIndex >= 0 ? text.slice(0, cutIndex) : text;
  const rawMetaPart = cutIndex >= 0 ? text.slice(cutIndex).trim() : '';
  const metaPart = showRawTags
    ? rawMetaPart
    : normalizeText(stripHiddenMvuTags(rawMetaPart, { isStreaming }));

  const draftSegments: string[] = [];
  let primaryTag = 'thinking';
  let working = showRawTags
    ? bodyPart
    : stripHiddenSceneAuditTags(bodyPart, { isStreaming });
  let hasOpenDraft = false;

  // Normalize HTML-escaped, fullwidth, or space-padded CoT/thinking tags (e.g. `< lk_cot >`, `&lt;lk_cot&gt;`)
  if (!showRawTags && working) {
    working = working
      .replace(
        NORMALIZE_ESCAPED_DRAFT_TAG_RE,
        (_m, slash: string, tag: string) =>
          slash ? `</${tag}>` : `<${tag}>`,
      )
      .replace(NORMALIZE_SPACED_DRAFT_OPEN_RE, '<$1$2>')
      .replace(NORMALIZE_SPACED_DRAFT_CLOSE_RE, '</$1>');
  }

  // 1. Collect paired <lk_cot>...</lk_cot>, <tawa_cot>...</tawa_cot>, <cot>...</cot>, <thinking>...</thinking>, <reasoning>...</reasoning>, etc.
  // Loop up to 4 passes to safely unwrap nested CoT blocks (e.g. <thinking><lk_cot>...</lk_cot></thinking>)
  for (let pass = 0; pass < 4; pass += 1) {
    let matchedAny = false;
    PAIRED_DRAFT_TAG_RE.lastIndex = 0;
    working = working.replace(
      PAIRED_DRAFT_TAG_RE,
      (_full, tag: string, inner: string) => {
        matchedAny = true;
        primaryTag = tag || primaryTag;
        if (inner && inner.trim()) {
          draftSegments.push(inner.trim());
        }
        return '\n';
      },
    );
    if (!matchedAny) break;
  }

  // 2. Handle orphan closing </thinking> / </lk_cot> (common when Prefill starts with an opening CoT tag)
  let lastCloseIdx = -1;
  let lastCloseLen = 0;
  let closeMatch: RegExpExecArray | null;
  ORPHAN_CLOSE_DRAFT_RE.lastIndex = 0;
  while ((closeMatch = ORPHAN_CLOSE_DRAFT_RE.exec(working)) !== null) {
    primaryTag = closeMatch[1] || primaryTag;
    lastCloseIdx = closeMatch.index;
    lastCloseLen = closeMatch[0].length;
  }
  if (lastCloseIdx >= 0) {
    const beforeClose = working.slice(0, lastCloseIdx).trim();
    if (beforeClose) {
      draftSegments.push(beforeClose);
    }
    working = working.slice(lastCloseIdx + lastCloseLen);
  }

  // 3. Handle explicit <story> / <narrative> / <content> wrapper if model switched directly into it
  const storyOpenMatch = STORY_WRAPPER_OPEN_RE.exec(working);
  if (storyOpenMatch) {
    const beforeStory = working.slice(0, storyOpenMatch.index).trim();
    if (beforeStory) {
      const cleanedBefore = beforeStory.replace(ORPHAN_OPEN_DRAFT_RE, '').trim();
      if (cleanedBefore) {
        draftSegments.push(cleanedBefore);
      }
    }
    working = working.slice(storyOpenMatch.index + storyOpenMatch[0].length);
  }

  // 4. Handle still-open <lk_cot> / <tawa_cot> / <cot> / <thinking> / <reasoning> / <plan> / <draft> while streaming or unclosed
  const openMatch = ORPHAN_OPEN_DRAFT_RE.exec(working);
  if (openMatch) {
    primaryTag = openMatch[1] || primaryTag;
    const isExplicitCotTag = EXPLICIT_COT_TAG_RE.test(openMatch[1] || '');
    const beforeOpen = working.slice(0, openMatch.index).trim();
    const afterOpen = working.slice(openMatch.index + openMatch[0].length);

    const paras = afterOpen.split(/\n{2,}/);
    let storyStartParaIdx = -1;

    if (isStreaming && isExplicitCotTag) {
      // During streaming, keep all Vietnamese/English CoT text inside draftSegments until the closing tag arrives
      // (only break out early if an explicit story/UI block tag begins).
      storyStartParaIdx = paras.findIndex((p) =>
        /<(?:wave_mind|fate_ui)\b/i.test(p),
      );
    } else if (!isStreaming && beforeOpen.length > 24 && isExplicitCotTag) {
      // Completed turn with an unclosed trailing CoT block (e.g., max_tokens cutoff): keep it collapsed in draftSegments.
      storyStartParaIdx = -1;
    } else {
      // Completed turn (or generic draft tag) where model forgot to close the tag before Vietnamese prose
      storyStartParaIdx = paras.findIndex((p) => {
        const trimmed = p.trim();
        if (/<(?:wave_mind|fate_ui)\b/i.test(trimmed)) return true;
        if (
          isExplicitCotTag &&
          /^(?:[-*+•>]\s|\d+[.)]\s|#{1,4}\s|\*\*|__|\[|---+$|={3,}$)/.test(
            trimmed,
          )
        ) {
          return false;
        }
        return (
          trimmed.length > 24 &&
          VIET_PROSE_CHAR_RE.test(trimmed) &&
          !LEADING_PLAN_LINE_RE.test(trimmed)
        );
      });
    }

    if (storyStartParaIdx >= 0) {
      const draftPart = paras.slice(0, storyStartParaIdx).join('\n\n').trim();
      if (draftPart) draftSegments.push(draftPart);
      const storyPart = paras.slice(storyStartParaIdx).join('\n\n').trim();
      working = [beforeOpen, storyPart].filter(Boolean).join('\n\n');
    } else {
      hasOpenDraft = true;
      if (afterOpen.trim()) {
        draftSegments.push(afterOpen.trim());
      }
      working = beforeOpen;
    }
  }

  // 5. Handle unwrapped leading preset/plan/English thinking paragraphs (e.g., **Examining the World**, **Defining Uyển Nhi's Presence**, etc.)
  if (!hasOpenDraft && working.trim()) {
    const cotEndOffset = findLeadingEnglishCoTEndOffset(working, isStreaming);
    if (cotEndOffset > 0) {
      const leadingDraft = working.slice(0, cotEndOffset).trim();
      if (leadingDraft) {
        draftSegments.push(leadingDraft);
        primaryTag = 'thinking';
      }
      working = working.slice(cotEndOffset);
      if (!working.trim()) {
        hasOpenDraft = true;
      }
    }
  }

  const stripVariableUpdateBlocksSafely = (input: string): string => {
    try {
      let out = stripHiddenMvuTags(String(input || ''), { isStreaming });
      if (!out) return '';

      // 1. Always strip cleanly paired variable/event update blocks first
      out = out
        .replace(/<UpdateVariable\b[^>]*>[\s\S]*?<\/UpdateVariable\s*>/gi, '')
        .replace(/<JSONPatch\b[^>]*>[\s\S]*?<\/JSONPatch\s*>/gi, '')
        .replace(/<CP32_EVENT\b[^>]*>[\s\S]*?<\/CP32_EVENT\s*>/gi, '')
        // Strip orphan closing variable/event tags without touching surrounding prose
        .replace(/<\/(?:UpdateVariable|JSONPatch|CP32_EVENT)\s*>/gi, '');

      // 2. For any remaining UNCLOSED <UpdateVariable> / <JSONPatch> / <CP32_EVENT> tag:
      // hide the unclosed tail ONLY when visible prose already exists before it, OR when
      // the remaining content after the tag is purely JSON/analysis markup (never wipe prose).
      const unclosedMatch = /<(UpdateVariable|JSONPatch|CP32_EVENT)\b[^>]*>/i.exec(out);
      if (unclosedMatch && typeof unclosedMatch.index === 'number') {
        const before = out.slice(0, unclosedMatch.index);
        const beforeVisible = normalizeText(
          before.replace(/<\/?[a-zA-Z_][^>]*>/g, ''),
        );
        if (beforeVisible.length > 0) {
          out = before;
        } else {
          // No visible prose before the tag: preserve any accidental prose after stripping
          // only variable tag markup / <Analysis> / JSON patch payload.
          const afterBody = out
            .slice(unclosedMatch.index + unclosedMatch[0].length)
            .replace(/<Analysis\b[^>]*>[\s\S]*?(?:<\/Analysis\s*>|$)/gi, '')
            .replace(/<JSONPatch\b[^>]*>[\s\S]*?(?:<\/JSONPatch\s*>|$)/gi, '')
            .replace(/<CP32_EVENT\b[^>]*>[\s\S]*?(?:<\/CP32_EVENT\s*>|$)/gi, '')
            .replace(/<\/?(?:UpdateVariable|JSONPatch|Analysis|CP32_EVENT)\b[^>]*>/gi, '')
            .replace(/```(?:json|xml)?[\s\S]*?(?:```|$)/gi, '')
            .trim();
          const looksLikeRawJson = /^[[{]/.test(afterBody);
          out = !looksLikeRawJson && afterBody.length > 0 ? afterBody : before;
        }
      }

      return out;
    } catch {
      return String(input || '');
    }
  };

  const stripMarkdownCodeFenceWrappers = (
    input: string,
    streamingMode = false,
  ): string => {
    try {
      let out = String(input || '');
      if (!out) return '';

      // 1. Unwrap complete fenced markdown/text/hud/status or bare ``` blocks while preserving all inner lines
      out = out.replace(
        /(^|\r?\n)[ \t]*```(?:markdown|md|text|txt|plaintext|plain|hud|status)?[ \t]*\r?\n([\s\S]*?)\r?\n[ \t]*```[ \t]*(?=\r?\n|$)/gi,
        '$1$2',
      );

      // 2. Strip any remaining standalone/unclosed opening or closing fence lines (common during streaming or unclosed HUD blocks)
      out = out
        .replace(
          /(^|\r?\n)[ \t]*```(?:markdown|md|text|txt|plaintext|plain|hud|status)?[ \t]*(?=\r?\n|$)/gi,
          '$1',
        )
        .replace(
          /(^|\r?\n)[ \t]*```(?:markdown|md|text|txt|plaintext|plain|hud|status)[ \t]+/gi,
          '$1',
        )
        .replace(/[ \t]*```[ \t]*(?=\r?\n|$)/g, '');

      // 3. During active streaming, hold back trailing partial backtick openers like `` or ```mark
      if (streamingMode) {
        out = out.replace(
          /(^|\r?\n)[ \t]*`{1,3}(?:[a-zA-Z]{0,12})?[ \t]*$/,
          '$1',
        );
      }

      return out;
    } catch {
      return String(input || '');
    }
  };

  let sanitizedWorking = stripVariableUpdateBlocksSafely(
    normalizeParallelWorldTags(working),
  )
    .replace(STORY_WRAPPER_TAG_STRIP_RE, '')
    .replace(/<visual_memory\b[^>]*>[\s\S]*?(?:<\/visual_memory\s*>|$)/gi, '')
    .replace(/<initvar\b[^>]*>[\s\S]*?(?:<\/initvar\s*>|$)/gi, '')
    .replace(/<StatusPlaceHolder[A-Za-z0-9_-]*\s*\/?>/gi, '')
    .replace(/<lk_choices\b[^>]*>[\s\S]*?(?:<\/lk_choices\s*>|$)/gi, '')
    .replace(/<story_image_prompts\b[^>]*>[\s\S]*?(?:<\/story_image_prompts>|$)/gi, '')
    .replace(/<image_prompts\b[^>]*>[\s\S]*?(?:<\/image_prompts>|$)/gi, '')
    .replace(/<state_update\b[^>]*>[\s\S]*?(?:<\/state_update>|$)/gi, '')
    .replace(/<finish\b[^>]*>[\s\S]*?(?:<\/finish>|$)/gi, '');

  sanitizedWorking = stripMarkdownCodeFenceWrappers(
    sanitizedWorking,
    isStreaming,
  );

  sanitizedWorking = sanitizeFateUiSpeakerTokens(sanitizedWorking, {
    isStreaming,
  });

  // While streaming with raw tags hidden, hold back an incomplete trailing `<...` tag fragment
  if (isStreaming && !showRawTags) {
    if (
      !hasOpenDraft &&
      /^\s*<(?:l|lk|lk_|lk_c|lk_co|lk_cot|ta|taw|tawa|tawa_|tawa_c|tawa_co|tawa_cot|c|co|cot|t|th|thi|thin|think|thinki|thinkin|thinking|tho|thou|thoug|though|thought|r|re|rea|reas|reaso|reason|reasoni|reasonin|reasoning|ref|refl|refle|reflec|reflect|reflecti|reflectio|reflection)\b[^>]*$/i.test(
        sanitizedWorking,
      )
    ) {
      hasOpenDraft = true;
    }
    sanitizedWorking = sanitizedWorking.replace(
      /<\/?(?:[a-zA-Z_][a-zA-Z0-9_\s="-]{0,48})?$/,
      '',
    );
  }

  const cleanedStory = normalizeText(sanitizedWorking);

  const draftText = draftSegments.join('\n\n').trim();
  const steps = extractPresetSteps(draftText, primaryTag);
  const currentStepLabel =
    steps[steps.length - 1]?.label ||
    (hasOpenDraft ? 'Đang xử lý preset & suy nghĩ...' : '');

  const hasMainStory = cleanedStory.length > 0;
  const inDraftPhase =
    !hasMainStory && (hasOpenDraft || draftText.length > 0);

  if (showRawTags) {
    return {
      draftText,
      steps,
      currentStepLabel,
      inDraftPhase,
      hasMainStory: bodyPart.trim().length > 0,
      mainText: normalizeText(normalizeParallelWorldTags(bodyPart)),
      metaText: metaPart,
    };
  }

  return {
    draftText,
    steps,
    currentStepLabel,
    inDraftPhase,
    hasMainStory,
    mainText: cleanedStory,
    metaText: metaPart,
  };
}

export function splitNarrativeAndMeta(
  raw: string,
  showRawTags: boolean,
): { mainText: string; metaText: string } {
  const parsed = parseStoryTurnStream(raw, showRawTags);
  if (parsed.mainText) {
    return { mainText: parsed.mainText, metaText: parsed.metaText };
  }
  const fallbackSource = showRawTags
    ? String(raw || '')
    : sanitizeFateUiSpeakerTokens(stripHiddenMvuTags(String(raw || '')));
  const fallback = normalizeText(fallbackSource);
  return {
    mainText: parsed.inDraftPhase && !showRawTags ? '' : fallback,
    metaText: parsed.metaText,
  };
}

const PARTIAL_LEADING_DRAFT_START_RE =
  /^\s*(?:<(?:l|lk|lk_|lk_c|lk_co|lk_cot|ta|taw|tawa|tawa_|tawa_c|tawa_co|tawa_cot|t|th|thi|thin|think|thinki|thinkin|thinking|tho|thou|thoug|though|thought|r|re|rea|reas|reaso|reason|reasoni|reasonin|reasoning|ref|refl|refle|reflec|reflect|reflecti|reflectio|reflection|a|an|ana|anal|analy|analys|analysi|analysis|p|pl|pla|plan|pr|pre|pres|prese|preset|o|ou|out|outl|outli|outlin|outline|d|dr|dra|draf|draft|s|sc|scr|scra|scrat|scratc|scratch|c|co|cot|m|me|met|meta)\b|\*\*|__|#{1,4}\s|\[|\d+[.)]\s*(?:\[|\*\*|__))/i;

const LEADING_BOLD_OR_META_LINE_RE =
  /^(?:[-*+•>]\s*)?(?:\d+[.)]\s*)?(?:#{1,4}\s+\S|(?:\*\*|__)[^*_\n]{2,96}(?:\*\*|__)|---+$|={3,}$|(?:kiểm\s+tra\s+nhanh|vị\s+trí\s+quan\s+sát|từ\s+ngữ\s+trực\s+diện|vật\s+lý\s+cơ\s+thể|ngũ\s+quan\s*&\s*thể\s+thái|trang\s+phục\s*&\s*trang\s+điểm)\s*[:(])/i;

const ENGLISH_OUTLINE_SIGNAL_RE =
  /\b(?:thinking|thought\s+process|analysis|analyze|analyzing|outline|drafting|plan|planning|scene\s+(?:setup|plan|goal|check)|word\s*count|target\s+length|pov|point\s+of\s+view|character\s+(?:state|check|profile|reaction)|continuity|constraint|constraints|checklist|body\s+physics|posture|appearance|grooming|intimacy|direct\s+terms|narrative\s+(?:person|goal|voice|arc)|user(?:'s)?\s+(?:action|input|prompt|message)|next\s+beat|pacing|tone|system\s+boot|resource\s+loading|step\s*\d+|stage\s*\d+|phase\s*\d+|response\s+plan|key\s+points?)\b/i;

const ENGLISH_PROSE_WORDS_RE =
  /\b(?:the|and|for|with|that|this|from|into|must|will|should|keep|avoid|ensure|focus|need|needs|here|start|begin|write|writing|scene|story|character|characters|dialogue|setting|action|hands?|body|eyes?)\b/gi;

/**
 * Returns the character offset in `raw` where the leading thinking / draft /
 * English outline section ends and the main narrative begins.
 * While the model is still streaming draft/thinking/English outline content
 * (and main story prose has not yet started), this returns `scanText.length`.
 */
export function getLeadingDraftEndOffset(raw: string): number {
  const text = String(raw || '');
  if (!text) return 0;

  let cutIndex = -1;
  for (const re of POST_STORY_MARKERS) {
    const m = re.exec(text);
    if (m && (cutIndex === -1 || m.index < cutIndex)) {
      cutIndex = m.index;
    }
  }
  const scanText = cutIndex >= 0 ? text.slice(0, cutIndex) : text;
  if (!scanText) return 0;

  let cursor = 0;

  // 0. Advance past any leading <scene_audit>...</scene_audit> blocks
  const leadingAuditMatch =
    /^\s*(?:<|&lt;|＜)\s*scene_audit\b[^>]*>[\s\S]*?(?:<\/\s*scene_audit\s*(?:>|&gt;|＞)|$)/i.exec(
      scanText,
    );
  if (leadingAuditMatch) {
    cursor = Math.max(cursor, leadingAuditMatch[0].length);
  }

  // 1. Advance past any closing draft tags (</thinking>, </plan>, </draft>, orphan </thinking>, etc.)
  ORPHAN_CLOSE_DRAFT_RE.lastIndex = 0;
  let closeMatch: RegExpExecArray | null;
  while ((closeMatch = ORPHAN_CLOSE_DRAFT_RE.exec(scanText)) !== null) {
    cursor = Math.max(cursor, closeMatch.index + closeMatch[0].length);
  }

  // 2. Advance past explicit <story> / <narrative> / <content> wrapper if present
  const storyMatch = STORY_WRAPPER_OPEN_RE.exec(scanText.slice(cursor));
  if (storyMatch) {
    cursor += storyMatch.index + storyMatch[0].length;
  }

  // 3. Handle still-open <lk_cot> / <tawa_cot> / <cot> / <thinking> / <reasoning> / <plan> / <draft> block while streaming
  const openMatch = ORPHAN_OPEN_DRAFT_RE.exec(scanText.slice(cursor));
  if (openMatch) {
    const isExplicitCotTag = EXPLICIT_COT_TAG_RE.test(openMatch[1] || '');
    const beforeOpen = scanText.slice(cursor, cursor + openMatch.index).trim();
    const beforeHasVietStory =
      beforeOpen.length > 24 &&
      VIET_PROSE_CHAR_RE.test(beforeOpen) &&
      !LEADING_PLAN_LINE_RE.test(beforeOpen.split(/\r?\n/)[0]?.trim() || '') &&
      !LEADING_BOLD_OR_META_LINE_RE.test(
        beforeOpen.split(/\r?\n/)[0]?.trim() || '',
      );

    if (!beforeHasVietStory) {
      const afterOpenStart = cursor + openMatch.index + openMatch[0].length;
      const afterOpen = scanText.slice(afterOpenStart);

      if (isExplicitCotTag) {
        // Never leak Vietnamese CoT paragraphs inside an unclosed <lk_cot>/<tawa_cot>/<cot>/<thinking>/<reasoning> while streaming
        const explicitStoryMarker = /<(?:wave_mind|fate_ui)\b/i.exec(afterOpen);
        if (explicitStoryMarker) {
          return afterOpenStart + explicitStoryMarker.index;
        }
        return scanText.length;
      }

      const sepRe = /\r?\n\s*\r?\n/g;
      let pStart = 0;
      let sepMatch: RegExpExecArray | null;
      while (true) {
        sepMatch = sepRe.exec(afterOpen);
        const pEnd = sepMatch ? sepMatch.index : afterOpen.length;
        const para = afterOpen.slice(pStart, pEnd);
        const trimmed = para.trim();
        const firstLine = trimmed.split(/\r?\n/)[0]?.trim() || '';
        if (
          trimmed.length > 24 &&
          VIET_PROSE_CHAR_RE.test(trimmed) &&
          !LEADING_PLAN_LINE_RE.test(firstLine) &&
          !LEADING_BOLD_OR_META_LINE_RE.test(firstLine)
        ) {
          const leadingWs = para.length - para.trimStart().length;
          return afterOpenStart + pStart + leadingWs;
        }
        if (!sepMatch) break;
        pStart = sepMatch.index + sepMatch[0].length;
      }
      return scanText.length;
    }
  }

  // 4. Advance past any leading whitespace immediately following a closing tag
  if (cursor > 0) {
    while (cursor < scanText.length && /\s/.test(scanText[cursor])) {
      cursor++;
    }
  }

  // 5. Scan leading unwrapped draft / markdown **...** / English outline & CoT blocks (including those mentioning Vietnamese names)
  const remainder = scanText.slice(cursor);
  if (!remainder) return cursor;

  const fastCoTOffset = findLeadingEnglishCoTEndOffset(remainder, true);
  if (fastCoTOffset > 0) {
    cursor += fastCoTOffset;
    return cursor;
  }

  const hasLaterVietProse = hasVietnameseNarrativeProse(remainder);
  const sepRe = /\r?\n\s*\r?\n/g;
  let relStart = 0;
  let sepMatch: RegExpExecArray | null;

  while (true) {
    sepMatch = sepRe.exec(remainder);
    const relEnd = sepMatch ? sepMatch.index : remainder.length;
    const nextRelStart = sepMatch
      ? sepMatch.index + sepMatch[0].length
      : remainder.length;

    const para = remainder.slice(relStart, relEnd);
    const trimmed = para.trim();
    if (!trimmed) {
      cursor += nextRelStart - relStart;
      if (!sepMatch) break;
      relStart = nextRelStart;
      continue;
    }

    const firstLine = trimmed.split(/\r?\n/)[0]?.trim() || '';
    const isPlanOrHeading =
      LEADING_PLAN_LINE_RE.test(firstLine) ||
      LEADING_BOLD_OR_META_LINE_RE.test(firstLine) ||
      isEnglishThinkingHeadingLine(firstLine);
    const isPartialStart =
      relStart === 0 &&
      trimmed.length < 48 &&
      PARTIAL_LEADING_DRAFT_START_RE.test(trimmed);
    const isEnglishCoT = isEnglishThinkingBlock(trimmed, hasLaterVietProse);
    const isAsciiOnly = !VIET_PROSE_CHAR_RE.test(trimmed);
    const englishWordHits = isAsciiOnly
      ? (trimmed.match(ENGLISH_PROSE_WORDS_RE) || []).length
      : 0;
    const isEnglishOutline =
      isEnglishCoT ||
      (isAsciiOnly &&
        (ENGLISH_OUTLINE_SIGNAL_RE.test(trimmed) ||
          (hasLaterVietProse && englishWordHits >= 2) ||
          (/^(?:[-*+•>]\s*|\d+[.)]\s*|[A-Za-z][A-Za-z0-9\s/&-]{1,36}:\s+)/.test(
            firstLine,
          ) &&
            englishWordHits >= 1)));

    if (isPlanOrHeading || isPartialStart || isEnglishOutline) {
      cursor += nextRelStart - relStart;
      if (!sepMatch) break;
      relStart = nextRelStart;
      continue;
    }

    break;
  }

  return cursor;
}

/**
 * Cleans a completed AI story response by stripping leading <thinking>/<reasoning>
 * tags and leading unwrapped English CoT/draft blocks (e.g. **Examining the World**,
 * **Prioritizing the Core**, **Defining Uyển Nhi's Presence**, **Describing the Scene**)
 * while keeping the Vietnamese story prose (and optional post-story metadata markers) intact.
 */
export interface ParsedLkChoiceItem {
  label?: string;
  text: string;
}

const LK_CHOICE_KNOWN_LABEL_RE =
  /^(?:lựa\s*chọn|phương\s*án|hướng\s*đi|gợi\s*ý|thuận\s*nhịp|khéo\s*léo|giữ\s*kẽ|thăm\s*dò|dò\s*xét|táo\s*bạo|phá\s*cách|chủ\s*động|chuyển\s*hướng|nội\s*tâm|hành\s*động|lời\s*thoại|phản\s*ứng|trung\s*lập|hài\s*hước|dịu\s*dàng|lạnh\s*lùng|cẩn\s*trọng|mạo\s*hiểm|đổi\s*tông|hạ\s*nhịp|tiếp\s*nhịp|option|choice)\b/i;

function cleanLkChoiceLine(rawLine: string): ParsedLkChoiceItem | null {
  let line = String(rawLine || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!line || /^[-–—=_*•.]{2,}$/.test(line)) return null;

  // Strip leading list markers: "1.", "1)", "[1]", "-", "*", "•", "A."
  line = line
    .replace(/^\s*(?:[-*•–—]+|\(?\d{1,2}\)?[.)\]:]|\[?\d{1,2}\]|[A-Da-d][.)])\s*/, '')
    .trim();
  if (!line) return null;

  let label: string | undefined;

  // Pattern 1: [Label] text or [Label]: text
  const bracketMatch = /^\[([^\]]{1,36})\]\s*(?:[:\-–—|]\s*)?(.+)$/.exec(line);
  if (bracketMatch && bracketMatch[2].trim()) {
    label = bracketMatch[1].trim();
    line = bracketMatch[2].trim();
  } else {
    // Pattern 2: **Label**: text or **Label** - text
    const boldMatch =
      /^\*\*([^*]{1,36})\*\*\s*(?:[:\-–—|]\s*)?(.+)$/.exec(line);
    if (boldMatch && boldMatch[2].trim()) {
      label = boldMatch[1].replace(/[:\-–—]+$/, '').trim();
      line = boldMatch[2].trim();
    } else {
      // Pattern 3: Known tone/choice label followed by ":" or "|" or "—"
      const colonMatch = /^([^:"“”]{2,32})\s*[:|—]\s*(.+)$/.exec(line);
      if (
        colonMatch &&
        colonMatch[2].trim() &&
        LK_CHOICE_KNOWN_LABEL_RE.test(colonMatch[1].trim())
      ) {
        label = colonMatch[1].trim();
        line = colonMatch[2].trim();
      }
    }
  }

  // Strip wrapping outer quotes only when wrapping the entire choice text
  if (
    (line.startsWith('"') && line.endsWith('"') && !line.slice(1, -1).includes('"')) ||
    (line.startsWith('“') && line.endsWith('”') && !line.slice(1, -1).includes('”')) ||
    (line.startsWith('`') && line.endsWith('`'))
  ) {
    line = line.slice(1, -1).trim();
  }

  if (line.length < 2) return null;
  return label ? { label, text: line } : { text: line };
}

/**
 * Extracts choice items from `<lk_choices>...</lk_choices>` at the end of an AI reply.
 * Ignores any draft `<thinking>`/`<thought>`/`<plan>` blocks so only final reply choices are returned.
 */
export function extractLkChoicesFromText(
  raw: string,
  options?: { requireClosed?: boolean },
): ParsedLkChoiceItem[] {
  const source = String(raw || '').trim();
  if (!source || !/<lk_choices\b/i.test(source)) return [];

  // Remove draft/thinking blocks before searching so draft mentions don't pollute extracted choices
  const withoutDrafts = source.replace(PAIRED_DRAFT_TAG_RE, '\n');

  const closedMatches: string[] = [];
  const closedRe = /<lk_choices\b[^>]*>([\s\S]*?)<\/lk_choices\s*>/gi;
  let m: RegExpExecArray | null;
  while ((m = closedRe.exec(withoutDrafts)) !== null) {
    if (m[1]?.trim()) {
      closedMatches.push(m[1].trim());
    }
  }

  let inner = closedMatches.length ? closedMatches[closedMatches.length - 1] : '';
  if (!inner && !options?.requireClosed) {
    const openMatch = /<lk_choices\b[^>]*>([\s\S]*)$/i.exec(withoutDrafts);
    if (openMatch?.[1]?.trim()) {
      inner = openMatch[1].trim();
    }
  }

  if (!inner) return [];

  const rawLines: string[] = [];

  // Support optional <choice>/<option>/<li> sub-tags inside <lk_choices>
  const subTagRe = /<(?:choice|option|item|li)\b[^>]*>([\s\S]*?)<\/(?:choice|option|item|li)\s*>/gi;
  let subMatch: RegExpExecArray | null;
  while ((subMatch = subTagRe.exec(inner)) !== null) {
    const piece = subMatch[1]?.trim();
    if (piece) rawLines.push(piece);
  }

  // Fallback: JSON array inside <lk_choices>
  if (!rawLines.length && inner.startsWith('[')) {
    try {
      const parsed = JSON.parse(inner);
      if (Array.isArray(parsed)) {
        for (const entry of parsed) {
          if (typeof entry === 'string' && entry.trim()) {
            rawLines.push(entry.trim());
          } else if (entry && typeof entry === 'object') {
            const rec = entry as Record<string, unknown>;
            const txt = String(rec.text || rec.content || rec.choice || rec.action || '').trim();
            const lbl = String(rec.label || rec.tag || rec.type || '').trim();
            if (txt) rawLines.push(lbl ? `[${lbl}] ${txt}` : txt);
          }
        }
      }
    } catch {
      // Fall through to line-by-line parsing
    }
  }

  // Standard line-by-line parsing (primary format)
  if (!rawLines.length) {
    for (const line of inner.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (trimmed) rawLines.push(trimmed);
    }
  }

  const seen = new Set<string>();
  const results: ParsedLkChoiceItem[] = [];
  for (const rawLine of rawLines) {
    const parsed = cleanLkChoiceLine(rawLine);
    if (!parsed) continue;
    const dedupKey = parsed.text.toLowerCase().replace(/\s+/g, ' ').trim();
    if (!dedupKey || seen.has(dedupKey)) continue;
    seen.add(dedupKey);
    results.push(parsed);
    if (results.length >= 12) break;
  }

  return results;
}

/**
 * Formats any raw visual summary string cleanly into the canonical single-line form:
 * `[Ảnh đính kèm tại Trang X: ...]`
 */
export function formatVisualMemoryLog(
  rawSummary: string,
  pageNumber: number,
): string {
  const safePageNum = Math.max(1, Math.floor(pageNumber || 1));
  let cleaned = String(rawSummary || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[\r\n]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return '';

  // Strip surrounding brackets/prefix if the model already included `[Ảnh đính kèm tại Trang X: ...]`
  cleaned = cleaned
    .replace(/^\[+/, '')
    .replace(/\]+$/, '')
    .replace(
      /^(?:ảnh\s*đính\s*kèm\s*(?:tại|ở)?\s*trang\s*\d+\s*[:：\-–—]\s*|visual\s*memory\s*(?:log)?\s*[:：\-–—]\s*)/i,
      '',
    )
    .trim();

  if (cleaned.length < 4) return '';
  if (cleaned.length > 420) {
    cleaned = `${cleaned.slice(0, 417).replace(/[\s,;:.]+$/, '')}…`;
  }
  return `[Ảnh đính kèm tại Trang ${safePageNum}: ${cleaned}]`;
}

/**
 * Extracts `<visual_memory>...</visual_memory>` from an AI turn response and normalizes it into
 * `[Ảnh đính kèm tại Trang X: ...]`.
 */
export function extractVisualMemoryFromText(
  raw: string,
  pageNumber: number,
): string {
  const source = String(raw || '');
  if (!source || !/<visual_memory\b/i.test(source)) return '';

  const withoutDrafts = source.replace(
    /<(?:lk_cot|tawa_cot|cot|thinking|thought|think|plan|draft|analysis|reasoning|reflection)\b[^>]*>[\s\S]*?<\/(?:lk_cot|tawa_cot|cot|thinking|thought|think|plan|draft|analysis|reasoning|reflection)\s*>/gi,
    '',
  );

  const closedRe = /<visual_memory\b[^>]*>([\s\S]*?)<\/visual_memory\s*>/gi;
  let inner = '';
  let match: RegExpExecArray | null;
  while ((match = closedRe.exec(withoutDrafts)) !== null) {
    if (match[1] && match[1].trim()) {
      inner = match[1].trim();
    }
  }
  if (!inner) {
    const openMatch = /<visual_memory\b[^>]*>([\s\S]*?)(?:<(?:lk_choices|mvu_state|story_image_prompts)\b|$)/i.exec(
      withoutDrafts,
    );
    if (openMatch?.[1]) {
      inner = openMatch[1].trim();
    }
  }

  return formatVisualMemoryLog(inner, pageNumber);
}

/**
 * Guaranteed fallback visual memory synthesizer when the user attached image(s)
 * on a turn and the model omitted `<visual_memory>...</visual_memory>`.
 */
export function buildFallbackVisualMemoryLog(options: {
  pageNumber: number;
  mcName?: string;
  presentNames?: string[];
  imageCaption?: string;
  userText?: string;
  assistantText?: string;
  imageCount?: number;
}): string {
  const {
    pageNumber,
    mcName = '',
    presentNames = [],
    imageCaption = '',
    userText = '',
    assistantText = '',
    imageCount = 1,
  } = options;

  const cleanMc = mcName.trim();
  const cleanCaption = imageCaption.trim().replace(/\s+/g, ' ');
  const cleanUser = userText.trim().replace(/\s+/g, ' ');
  const cleanAi = parseStoryTurnStream(assistantText || '', false, false)
    .mainText.replace(/<wave_mind\b[^>]*>[\s\S]*?<\/wave_mind\s*>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const parts: string[] = [];

  if (cleanCaption) {
    parts.push(cleanCaption.slice(0, 180));
  } else if (cleanUser && cleanUser.length <= 180) {
    parts.push(cleanUser);
  }

  const labeledNames = Array.from(
    new Set(
      presentNames
        .map((n) => n.trim())
        .filter(Boolean)
        .map((n) =>
          cleanMc && n.toLowerCase() === cleanMc.toLowerCase()
            ? `${cleanMc} ({{user}})`
            : n,
        ),
    ),
  ).slice(0, 5);

  if (labeledNames.length > 0) {
    const joinedSoFar = parts.join(' ').toLowerCase();
    const missingNames = labeledNames.filter((lbl) => {
      const base = lbl.replace(/\s*\(\{\{user\}\}\)/i, '').toLowerCase();
      return base && !joinedSoFar.includes(base);
    });
    if (missingNames.length > 0) {
      parts.push(`Nhân vật liên quan: ${missingNames.join(', ')}`);
    }
  }

  // Extract 1-2 highest-signal descriptive visual sentences from the AI's own reply
  if (cleanAi) {
    const sentences = cleanAi
      .split(/(?<=[.!?…])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 16 && s.length <= 240);
    const visualCueRe =
      /(?:ảnh|bức hình|tấm hình|khung hình|mặc|áo|váy|quần|tóc|đeo|kính|mũ|khoác|ngồi|đứng|đi cùng|cạnh|ăn|quán|nhìn|chụp|paparazzi|selfie|camera|màn hình)/i;
    const matched = sentences.filter((s) => visualCueRe.test(s)).slice(0, 2);
    const snippet = (matched.length > 0 ? matched : sentences.slice(0, 1))
      .join(' ')
      .trim();
    if (snippet) {
      parts.push(snippet.slice(0, 220));
    }
  }

  if (!parts.length) {
    parts.push(
      imageCount > 1
        ? `${imageCount} bức ảnh do người chơi gửi kèm`
        : 'Bức ảnh do người chơi gửi kèm',
    );
  }

  return formatVisualMemoryLog(parts.join(' · '), pageNumber);
}

export function extractStoryImageBeatPrompts(
  raw: string,
): StoryImageBeatPrompts | null {
  const source = String(raw || '');
  if (!source.trim()) return null;

  const cleanVal = (v: string | undefined): string | undefined => {
    const cleaned = String(v || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\[\s*(?:ngày|thời\s*gian|lượt|trang|khung|cảnh|hệ\s*thống|time|date|turn|frame)[^\]]*\]/gi, ' ')
      .replace(/\b\d{1,2}[/\-.]\d{1,2}[/\-.]\d{2,4}\b/g, ' ')
      .replace(/\b\d{4}[/\-.]\d{1,2}[/\-.]\d{1,2}\b/g, ' ')
      .replace(/\b(?:[01]?\d|2[0-3])\s*:\s*[0-5]\d(?:\s*:\s*[0-5]\d)?\b/g, ' ')
      .replace(/^["'`\s\-–—•*]+/, '')
      .replace(/["'`\s]+$/, '')
      .replace(/\s+/g, ' ')
      .trim();
    return cleaned.length >= 6 ? cleaned : undefined;
  };

  const blockMatch =
    /<story_image_prompts\b[^>]*>([\s\S]*?)(?:<\/story_image_prompts>|$)/i.exec(
      source,
    ) ||
    /<image_prompts\b[^>]*>([\s\S]*?)(?:<\/image_prompts>|$)/i.exec(source);

  const inner = blockMatch ? blockMatch[1].trim() : '';

  const readSubTag = (haystack: string, names: string[]): string | undefined => {
    const joined = names.join('|');
    const pairedRe = new RegExp(
      `<(?:${joined})\\b[^>]*>([\\s\\S]*?)<\\/(?:${joined})\\s*>`,
      'i',
    );
    const paired = pairedRe.exec(haystack);
    if (paired?.[1]) return cleanVal(paired[1]);
    return undefined;
  };

  let opening = inner
    ? readSubTag(inner, ['opening', 'start', 'head', 'open', 'frame1', 'frame_1', 'khung_dau'])
    : readSubTag(source, ['opening_image_prompt', 'image_prompt_opening']);
  let middle = inner
    ? readSubTag(inner, ['middle', 'mid', 'center', 'interaction', 'frame2', 'frame_2', 'khung_giua'])
    : readSubTag(source, ['middle_image_prompt', 'image_prompt_middle']);
  let ending = inner
    ? readSubTag(inner, ['ending', 'end', 'tail', 'closing', 'close', 'frame3', 'frame_3', 'khung_cuoi'])
    : readSubTag(source, ['ending_image_prompt', 'image_prompt_ending']);

  if (inner && !opening && !middle && !ending) {
    // Try JSON payload inside <story_image_prompts>
    const jsonMatch = /\{[\s\S]*\}/.exec(inner);
    if (jsonMatch) {
      try {
        const parsed = JSON.parse(jsonMatch[0]) as Record<string, unknown>;
        opening = cleanVal(
          String(parsed.opening ?? parsed.start ?? parsed.frame1 ?? ''),
        );
        middle = cleanVal(
          String(parsed.middle ?? parsed.mid ?? parsed.frame2 ?? ''),
        );
        ending = cleanVal(
          String(parsed.ending ?? parsed.end ?? parsed.frame3 ?? ''),
        );
      } catch {
        // Ignore malformed JSON and fall through to line parser
      }
    }
  }

  if (inner && !opening && !middle && !ending) {
    const lines = inner
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    for (const line of lines) {
      const mOpen =
        /^(?:[-*•]\s*)?(?:1[.)]\s*)?(?:\*\*)?(?:opening|khung\s*đầu|mở\s*cảnh|frame\s*1)(?:\*\*)?\s*[:\-–—]\s*(.+)$/i.exec(
          line,
        );
      if (mOpen && !opening) {
        opening = cleanVal(mOpen[1]);
        continue;
      }
      const mMid =
        /^(?:[-*•]\s*)?(?:2[.)]\s*)?(?:\*\*)?(?:middle|khung\s*giữa|tương\s*tác|frame\s*2)(?:\*\*)?\s*[:\-–—]\s*(.+)$/i.exec(
          line,
        );
      if (mMid && !middle) {
        middle = cleanVal(mMid[1]);
        continue;
      }
      const mEnd =
        /^(?:[-*•]\s*)?(?:3[.)]\s*)?(?:\*\*)?(?:ending|khung\s*cuối|kết\s*mở|frame\s*3)(?:\*\*)?\s*[:\-–—]\s*(.+)$/i.exec(
          line,
        );
      if (mEnd && !ending) {
        ending = cleanVal(mEnd[1]);
      }
    }
  }

  if (!opening && !middle && !ending) return null;
  return {
    ...(opening ? { opening } : {}),
    ...(middle ? { middle } : {}),
    ...(ending ? { ending } : {}),
  };
}

export function normalizeParallelWorldTags(text: string): string {
  const input = String(text || '');
  if (!/(?:parallel[\s_-]*world|wave[\s_-]*parallel)/i.test(input)) {
    return input;
  }
  return input
    // Unwrap markdown inline code or bold around parallel_world tags, e.g. `<parallel_world>` or **<parallel_world>**
    .replace(
      /(?:`+|\*\*|__)\s*(?:<|&lt;|＜)\s*(\/?)\s*(?:parallel[\s_-]*world|wave[\s_-]*parallel)\b[^>&＞]*?(?:>|&gt;|＞)\s*(?:`+|\*\*|__)/gi,
      (_m, slash: string) => (slash ? '</wave_parallel>' : '<wave_parallel>'),
    )
    // Convert HTML-escaped or fullwidth <parallel_world> / <wave_parallel> tags
    .replace(
      /(?:&lt;|＜)\s*(\/?)\s*(?:parallel[\s_-]*world|wave[\s_-]*parallel)\b[^>&＞]*?(?:&gt;|＞)/gi,
      (_m, slash: string) => (slash ? '</wave_parallel>' : '<wave_parallel>'),
    )
    // Normalize standard angle-bracket variants including spaces inside brackets
    .replace(
      /<\s*parallel[\s_-]*world\b[^>]*>/gi,
      '<wave_parallel>',
    )
    .replace(
      /<\s*\/\s*parallel[\s_-]*world\s*>/gi,
      '</wave_parallel>',
    )
    .replace(
      /<\s*wave[\s_-]*parallel\b[^>]*>/gi,
      '<wave_parallel>',
    )
    .replace(
      /<\s*\/\s*wave[\s_-]*parallel\s*>/gi,
      '</wave_parallel>',
    )
    // Deduplicate consecutive/nested <wave_parallel><wave_parallel>...</wave_parallel></wave_parallel>
    .replace(/(?:<wave_parallel>\s*){2,}/gi, '<wave_parallel>\n')
    .replace(/(?:\s*<\/wave_parallel>){2,}/gi, '\n</wave_parallel>');
}

export function extractSubstantiveStoryText(raw: string): string {
  const original = String(raw || '');
  if (!original.trim()) return '';

  const parsed = parseStoryTurnStream(original, false, false);
  let candidate = parsed.mainText || '';

  // Extra safety pass to remove any lingering <lk_cot>/<tawa_cot>/<cot>/<thought>/<thinking>/<think>/<reasoning> tags or blocks
  candidate = candidate
    .replace(
      /<(lk_cot|tawa_cot|cot|thought|thinking|think|reasoning|reflection|analysis|plan|outline|draft|scratchpad|preset|meta)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,
      '',
    )
    .replace(
      /^[\s\S]*?<\/(lk_cot|tawa_cot|cot|thought|thinking|think|reasoning|reflection|analysis|plan|outline|draft|scratchpad|preset|meta)\s*>/i,
      '',
    )
    .replace(
      /<(lk_cot|tawa_cot|cot|thought|thinking|think|reasoning|reflection|analysis|plan|outline|draft|scratchpad|preset|meta)\b[^>]*>[\s\S]*$/i,
      '',
    )
    .replace(STORY_WRAPPER_TAG_STRIP_RE, '')
    .replace(/<\/?[a-zA-Z_][a-zA-Z0-9_\s="-]{0,32}>/g, '');

  // Strip whitespace, newlines, backticks, quotes, punctuation, and isolated noise characters
  return candidate.replace(
    /[\s;,.`"'~_*#\-–—:|/\\()[\]{}<>!?…·•\u200B-\u200D\uFEFF]+/g,
    '',
  );
}

/**
 * Strips all `<scene_audit>` pre-prose self-check blocks (paired, unclosed while streaming,
 * HTML-escaped, fullwidth, or markdown-fenced) so they remain 100% invisible on player UI.
 */
export function stripHiddenSceneAuditTags(
  input: string,
  options?: { isStreaming?: boolean },
): string {
  const raw = String(input || '');
  if (!raw) return '';

  let out = raw
    .replace(
      /(?:&lt;|＜)\s*(\/?)\s*scene_audit\b[^>&＞]*?(?:&gt;|＞)/gi,
      (_m, slash: string) => (slash ? '</scene_audit>' : '<scene_audit>'),
    )
    .replace(/<\s*\/\s*scene_audit\s*>/gi, '</scene_audit>')
    .replace(/<\s*scene_audit\b([^>]*)>/gi, '<scene_audit$1>');

  // 1. Strip complete markdown fenced blocks that wrap <scene_audit>
  out = out.replace(
    /(?:^|\r?\n)[ \t]*```(?:xml|text|txt|markdown|md)?[ \t]*\r?\n[ \t]*<scene_audit\b[^>]*>[\s\S]*?<\/scene_audit\s*>[ \t]*(?:\r?\n[ \t]*```[ \t]*)?/gi,
    '\n',
  );

  // 2. Strip paired <scene_audit>...</scene_audit> blocks anywhere in text
  out = out.replace(/<scene_audit\b[^>]*>[\s\S]*?<\/scene_audit\s*>[ \t]*(?:\r?\n)?/gi, '');

  // 3. Strip unclosed <scene_audit>... while streaming
  out = out.replace(
    /(?:(?:\r?\n)[ \t]*```(?:xml|text|txt|markdown|md)?[ \t]*\r?\n)?[ \t]*<scene_audit\b[^>]*>[\s\S]*$/gi,
    '',
  );

  // 4. Strip truncated opening tag without '>' (e.g. `<scene_audit\n1. ...`)
  out = out.replace(
    /(?:(?:\r?\n)[ \t]*```(?:xml|text|txt|markdown|md)?[ \t]*\r?\n)?[ \t]*<\s*scene_audit\b[\s\S]*$/gi,
    '',
  );

  // 5. Strip orphan closing tags or trailing partial `<scene_audit` fragment while streaming
  out = out.replace(/<\/scene_audit\s*>/gi, '');
  if (options?.isStreaming) {
    out = out.replace(
      /<\s*\/?\s*s(?:c(?:e(?:n(?:e(?:_(?:a(?:u(?:d(?:i(?:t)?)?)?)?)?)?)?)?)?)?[ \t]*$/i,
      '',
    );
  }

  return out;
}

/**
 * Strips all `<mvu_state>` and `<scene_audit>` blocks from user-facing story text — both properly closed
 * pairs AND unclosed / truncated tails (including HTML-escaped, fullwidth, spaced, or markdown-code-fenced
 * variants) so internal blocks never leak onto the reading interface.
 */
export function stripHiddenMvuTags(
  input: string,
  options?: { isStreaming?: boolean },
): string {
  const raw = stripHiddenSceneAuditTags(String(input || ''), options);
  if (!raw) return '';

  // Normalize HTML-escaped / fullwidth / spaced <mvu_state> tags first
  let out = raw
    .replace(
      /(?:&lt;|＜)\s*(\/?)\s*mvu_state\b[^>&＞]*?(?:&gt;|＞)/gi,
      (_m, slash: string) => (slash ? '</mvu_state>' : '<mvu_state>'),
    )
    .replace(/<\s*\/\s*mvu_state\s*>/gi, '</mvu_state>')
    .replace(/<\s*mvu_state\b([^>]*)>/gi, '<mvu_state$1>');

  // 1. Strip complete markdown fenced blocks that directly wrap <mvu_state>
  out = out.replace(
    /(?:^|\r?\n)[ \t]*```(?:json|xml|text|txt|markdown|md)?[ \t]*\r?\n[ \t]*<mvu_state\b[^>]*>[\s\S]*?<\/mvu_state\s*>[ \t]*(?:\r?\n[ \t]*```[ \t]*)?/gi,
    '\n',
  );

  // 2. Strip all properly paired <mvu_state>...</mvu_state> blocks anywhere in text
  out = out.replace(/<mvu_state\b[^>]*>[\s\S]*?<\/mvu_state\s*>/gi, '');

  // 3. Strip unclosed <mvu_state>... to end of message (including optional leading fence)
  out = out.replace(
    /(?:(?:\r?\n)[ \t]*```(?:json|xml|text|txt|markdown|md)?[ \t]*\r?\n)?[ \t]*<mvu_state\b[^>]*>[\s\S]*$/gi,
    '',
  );

  // 4. Strip truncated/malformed opening tag without '>' (e.g. `<mvu_state\n{"destiny":...` or `<mvu_state`)
  out = out.replace(
    /(?:(?:\r?\n)[ \t]*```(?:json|xml|text|txt|markdown|md)?[ \t]*\r?\n)?[ \t]*<\s*mvu_state\b[\s\S]*$/gi,
    '',
  );

  // 5. Strip any orphan closing </mvu_state> tags or trailing partial opening tag while streaming
  out = out.replace(/<\/mvu_state\s*>/gi, '');
  if (options?.isStreaming) {
    out = out.replace(/<\s*\/?\s*m(?:v(?:u(?:_(?:s(?:t(?:a(?:t(?:e)?)?)?)?)?)?)?)?[ \t]*$/i, '');
  }

  // 6. Strip stray dangling ```json / ```xml fence left right at the tail after cutting an unclosed block
  out = out.replace(/(?:\r?\n)[ \t]*```(?:json|xml)[ \t]*$/gi, '');

  return out;
}

const FATE_UI_STRUCTURAL_ROW_KIND_RE =
  /^(?:stat|kpi|metric|row|item|field|info|meta|tx|entry|post|comment|floor|lầu|msg|chat|note|alert|notice|row_item)$/i;

/**
 * Normalizes escaped/fullwidth `<fate_ui>` tags and converts character/speaker tokens
 * (`{Cao|}` -> `**Bánh Rán:** `, `{Thang|}` -> `**Thang Viên:** `, `{Tôi|}`, `{Lầu|}`, etc.)
 * across both streaming and saved messages while PRESERVING `<fate_ui>`, `</fate_ui>`,
 * `:::type`, and `:::` container markers so UI renderers wrap them into styled Cards.
 */
export function sanitizeFateUiSpeakerTokens(
  input: string,
  options?: { isStreaming?: boolean },
): string {
  const raw = String(input || '');
  if (!raw) return '';

  let out = raw;

  // 1. Normalize escaped / fullwidth / markdown-wrapped <fate_ui> & </fate_ui> tags to canonical <fate_ui> / </fate_ui>
  out = out.replace(
    /(?:`+|\*\*|__)?(?:<|&lt;|＜)\s*(\/?)\s*fate_ui\b[^>&＞\r\n]*?(?:>|&gt;|＞)(?:`+|\*\*|__)?/gi,
    (_m, slash: string) => (slash ? '</fate_ui>' : '<fate_ui>'),
  );

  // 2. Convert speaker & character tokens {Cao|} -> **Bánh Rán:** , {Thang|} -> **Thang Viên:** , and clean stray {Speaker|...}
  out = out
    .replace(
      /(^|[^{])(?:`+|\*\*|__)?\{\s*Cao\s*\|\s*\}(?:`+|\*\*|__)?(?!\})[ \t]*/gi,
      '$1**Bánh Rán:** ',
    )
    .replace(
      /(^|[^{])(?:`+|\*\*|__)?\{\s*Cao\s*\|\s*([^{}\r\n]+?)\s*\}(?:`+|\*\*|__)?(?!\})/gi,
      '$1**Bánh Rán:** $2',
    )
    .replace(
      /(^|[^{])(?:`+|\*\*|__)?\{\s*Thang\s*\|\s*\}(?:`+|\*\*|__)?(?!\})[ \t]*/gi,
      '$1**Thang Viên:** ',
    )
    .replace(
      /(^|[^{])(?:`+|\*\*|__)?\{\s*Thang\s*\|\s*([^{}\r\n]+?)\s*\}(?:`+|\*\*|__)?(?!\})/gi,
      '$1**Thang Viên:** $2',
    )
    .replace(
      /(^|[^{])(?:`+|\*\*|__)?\{\s*Tôi\s*\|\s*\}(?:`+|\*\*|__)?(?!\})[ \t]*/gi,
      '$1**Tôi:** ',
    )
    .replace(
      /(^|[^{])(?:`+|\*\*|__)?\{\s*Tôi\s*\|\s*([^{}\r\n]+?)\s*\}(?:`+|\*\*|__)?(?!\})/gi,
      '$1**Tôi:** $2',
    )
    .replace(
      /(^|[^{])(?:`+|\*\*|__)?\{\s*Lầu\s*\|\s*\}(?:`+|\*\*|__)?(?!\})[ \t]*/gi,
      '$1**Bình luận:** ',
    )
    .replace(
      /(^|[^{])(?:`+|\*\*|__)?\{\s*([^{}|\r\n<>"]{1,32}?)\s*\|\s*\}(?:`+|\*\*|__)?(?!\})[ \t]*/g,
      (_m, prefix: string, speaker: string) =>
        `${prefix}**${speaker.trim()}:** `,
    )
    .replace(
      /(^|[^{])\{\s*([^{}|\r\n<>"]{1,32}?)\s*\|([^{}\r\n"]+?)\}(?!\})/g,
      (_m, prefix: string, head: string, rest: string) => {
        const cleanHead = head.trim();
        const cols = rest
          .split('|')
          .map((c) => c.trim())
          .filter(Boolean);
        if (!cols.length) return `${prefix}**${cleanHead}:** `;
        if (
          cols.length >= 2 &&
          FATE_UI_STRUCTURAL_ROW_KIND_RE.test(cleanHead)
        ) {
          return `${prefix}**${cols[0]}:** ${cols.slice(1).join(' · ')}`;
        }
        return `${prefix}**${cleanHead}:** ${cols.join(' · ')}`;
      },
    );

  // 3. While streaming, hold back incomplete trailing fragments of <fate_ui, `::` (before 3rd `:`), or `{Cao|`
  if (options?.isStreaming) {
    out = out
      .replace(
        /(?:<|&lt;|＜)\s*\/?\s*f(?:a(?:t(?:e(?:_(?:u(?:i)?)?)?)?)?)?(?:\b[^>]*?)?$/i,
        '',
      )
      .replace(/(?:^|\r?\n)[ \t]*::[ \t]*$/g, '')
      .replace(
        /(^|[^{])\{\s*(?:C(?:a(?:o)?)?|T(?:h(?:a(?:n(?:g)?)?)?|ô(?:i)?)?|L(?:ầ(?:u)?)?)(?:\s*\|[^}\r\n]*)?$/i,
        '$1',
      );
  }

  // 4. Collapse consecutive blank lines (3+ newlines -> 2 newlines)
  out = out.replace(/\r\n/g, '\n').replace(/\n(?:[ \t]*\n){2,}/g, '\n\n');

  return out;
}

/**
 * Strips `<fate_ui>`, `</fate_ui>`, `:::type`, and `:::` markers for plain-text consumers
 * (e.g. RAG/memory extraction) while converting speaker tokens cleanly.
 */
export function stripFateUiContainerMarkers(
  input: string,
  options?: { isStreaming?: boolean },
): string {
  const withCleanTokens = sanitizeFateUiSpeakerTokens(input, options);
  if (!withCleanTokens) return '';

  return withCleanTokens
    .replace(
      /(^|\r?\n)[ \t]*<\/?\s*fate_ui\b[^>]*>[ \t]*(?=\r?\n|$)/gi,
      '',
    )
    .replace(/<\/?\s*fate_ui\b[^>]*>/gi, '')
    .replace(
      /(^|\r?\n)[ \t]*(?:`+|\*\*|__)?:::[a-zA-Z0-9_-]*(?:`+|\*\*|__)?[ \t]*(?=\r?\n|$)/g,
      '',
    )
    .replace(/^([ \t]*):::[a-zA-Z0-9_-]+[ \t]+/gm, '$1')
    .replace(/:::[a-zA-Z0-9_-]+[ \t]*/g, '')
    .replace(/[ \t]*:::[ \t]*(?=\r?\n|$)/g, '')
    .replace(/\r\n/g, '\n')
    .replace(/^\n+/, '')
    .replace(/\n(?:[ \t]*\n){2,}/g, '\n\n');
}

export function sanitizeCompletedStoryResponse(raw: string): string {
  const original = normalizeParallelWorldTags(String(raw || '').trim());
  if (!original) return '';

  const parsed = parseStoryTurnStream(original, false, false);
  const cleanMain = sanitizeFateUiSpeakerTokens(
    normalizeParallelWorldTags(stripHiddenMvuTags(parsed.mainText).trim()),
  ).trim();
  if (!cleanMain) {
    // Fallback without leaking raw <mvu_state> / <UpdateVariable> / <JSONPatch> blocks if prose existed outside them
    const strippedFallback = sanitizeFateUiSpeakerTokens(
      stripHiddenMvuTags(original)
        .replace(/<UpdateVariable\b[^>]*>[\s\S]*?<\/UpdateVariable\s*>/gi, '')
        .replace(/<JSONPatch\b[^>]*>[\s\S]*?<\/JSONPatch\s*>/gi, '')
        .replace(/<\/?(?:UpdateVariable|JSONPatch)\b[^>]*>/gi, ''),
    ).trim();
    return strippedFallback;
  }
  const cleanMeta = sanitizeFateUiSpeakerTokens(
    stripHiddenMvuTags(parsed.metaText || '').trim(),
  ).trim();
  if (cleanMeta) {
    return `${cleanMain}\n\n${cleanMeta}`.trim();
  }
  return cleanMain;
}

function scanJsonState(s: string): {
  inStr: boolean;
  esc: boolean;
  stack: string[];
  safeCutOffsets: number[];
} {
  let inStr = false;
  let esc = false;
  const stack: string[] = [];
  const safeCutOffsets: number[] = [];

  for (let i = 0; i < s.length; i += 1) {
    const ch = s[i];
    if (inStr) {
      if (esc) {
        esc = false;
      } else if (ch === '\\') {
        esc = true;
      } else if (ch === '"') {
        inStr = false;
      }
    } else if (ch === '"') {
      inStr = true;
    } else if (ch === '{') {
      stack.push('}');
    } else if (ch === '[') {
      stack.push(']');
    } else if (ch === '}' || ch === ']') {
      if (stack.length && stack[stack.length - 1] === ch) {
        stack.pop();
      }
      safeCutOffsets.push(i + 1);
    } else if (ch === ',') {
      safeCutOffsets.push(i);
    }
  }

  return { inStr, esc, stack, safeCutOffsets };
}

function closeSingleJsonFragment(fragment: string): string {
  let s = fragment.trimEnd();
  if (!s) return s;

  const initial = scanJsonState(s);
  if (initial.inStr) {
    // Drop a trailing incomplete escape sequence (e.g. `\` or `\u00`) so the closing quote isn't escaped
    if (initial.esc) {
      s = s.slice(0, -1);
    }
    s = s.replace(/\\u[0-9a-fA-F]{0,3}$/, '');
    s += '"';
  }

  // Iteratively trim dangling incomplete tails outside strings (dangling commas, keys without values, partial literals)
  for (let pass = 0; pass < 6; pass += 1) {
    const before = s;
    s = s.trimEnd();
    // Trailing comma
    s = s.replace(/,\s*$/, '');
    // Dangling "key": with no value or partial primitive/number after colon
    s = s.replace(
      /,\s*"(?:\\.|[^"\\])*"\s*:\s*(?:t|tr|tru|f|fa|fal|fals|n|nu|nul|-|\d+\.|\d+[eE][+-]?)?\s*$/,
      '',
    );
    s = s.replace(
      /(\{)\s*"(?:\\.|[^"\\])*"\s*:\s*(?:t|tr|tru|f|fa|fal|fals|n|nu|nul|-|\d+\.|\d+[eE][+-]?)?\s*$/,
      '$1',
    );
    // Dangling partial primitive/number at end of an array
    s = s.replace(
      /([[,])\s*(?:t|tr|tru|f|fa|fal|fals|n|nu|nul|-|\d+\.|\d+[eE][+-]?)\s*$/,
      '$1',
    );
    s = s.replace(/,\s*$/, '');

    // If inside an object, remove a trailing lone string key with no `: value`
    const stateNow = scanJsonState(s);
    if (!stateNow.inStr && stateNow.stack[stateNow.stack.length - 1] === '}') {
      s = s.replace(/,\s*"(?:\\.|[^"\\])*"\s*$/, '');
      s = s.replace(/(\{)\s*"(?:\\.|[^"\\])*"\s*$/, '$1');
    }

    if (s === before) break;
  }

  const finalState = scanJsonState(s);
  if (finalState.inStr) {
    if (finalState.esc) s = s.slice(0, -1);
    s += '"';
  }
  s = s.replace(/,\s*$/, '');

  const stackToClose = scanJsonState(s).stack;
  while (stackToClose.length) {
    s += stackToClose.pop();
  }
  return s;
}

export function repairTruncatedJson(rawText: string): string {
  let s = String(rawText || '').trim();
  if (!s) return s;

  // Strip surrounding markdown code fences and any trailing XML/tag fragments after unclosed JSON
  s = s
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```\s*$/i, '')
    .trim();

  const firstObj = s.indexOf('{');
  const firstArr = s.indexOf('[');
  const startIdx =
    firstObj >= 0 && firstArr >= 0
      ? Math.min(firstObj, firstArr)
      : Math.max(firstObj, firstArr);
  if (startIdx > 0) {
    s = s.slice(startIdx);
  }

  // Strip trailing non-JSON tag fragments (e.g. `</mvu_state`, `<lk_choices>...`, trailing ```) that occur outside strings
  let inStr = false;
  let esc = false;
  let trailingCutIdx = -1;
  for (let i = 0; i < s.length; i += 1) {
    const ch = s[i];
    if (inStr) {
      if (esc) {
        esc = false;
      } else if (ch === '\\') {
        esc = true;
      } else if (ch === '"') {
        inStr = false;
      }
    } else {
      if (ch === '"') {
        inStr = true;
      } else if (ch === '<' || (ch === '`' && s.slice(i, i + 3) === '```')) {
        trailingCutIdx = i;
        break;
      }
    }
  }
  if (trailingCutIdx > 0) {
    s = s.slice(0, trailingCutIdx).trimEnd();
  }

  const direct = closeSingleJsonFragment(s);
  try {
    JSON.parse(direct);
    return direct;
  } catch {
    // Walk backward across safe comma / closing-bracket boundaries to recover the longest valid prefix
    const { safeCutOffsets } = scanJsonState(s);
    const maxAttempts = Math.min(safeCutOffsets.length, 32);
    for (let k = safeCutOffsets.length - 1; k >= safeCutOffsets.length - maxAttempts; k -= 1) {
      const cutPos = safeCutOffsets[k];
      if (cutPos <= 1) break;
      const candidate = closeSingleJsonFragment(s.slice(0, cutPos));
      try {
        JSON.parse(candidate);
        return candidate;
      } catch {
        // Continue backtracking to previous safe boundary
      }
    }
    return direct;
  }
}

export function parseSaveJsonSafe(rawText: string): {
  data: Record<string, unknown>;
  repaired: boolean;
  warning?: string;
} {
  try {
    return { data: JSON.parse(rawText), repaired: false };
  } catch (firstErr) {
    try {
      const fixed = repairTruncatedJson(rawText);
      const data = JSON.parse(fixed);
      return {
        data,
        repaired: true,
        warning: firstErr instanceof Error ? firstErr.message : String(firstErr),
      };
    } catch {
      throw firstErr;
    }
  }
}

function extractItemText(item: unknown): string {
  if (typeof item === 'string') return item;
  if (!item || typeof item !== 'object') return '';
  const obj = item as Record<string, unknown>;

  if (Array.isArray(obj.swipes) && obj.swipes.length) {
    const swipeId = typeof obj.swipeId === 'number' ? obj.swipeId : undefined;
    const currentSwipe =
      typeof obj.currentSwipe === 'number' ? obj.currentSwipe : undefined;
    const idx =
      swipeId !== undefined && obj.swipes[swipeId] != null
        ? swipeId
        : currentSwipe !== undefined && obj.swipes[currentSwipe] != null
          ? currentSwipe
          : obj.swipes.length - 1;
    const chosen = obj.swipes[idx] ?? obj.swipes[0];
    if (typeof chosen === 'string') return chosen;
    if (chosen && typeof chosen === 'object') {
      const c = chosen as Record<string, unknown>;
      return String(c.text ?? c.content ?? c.value ?? '');
    }
  }

  if (typeof obj.text === 'string') return obj.text;
  if (typeof obj.content === 'string') return obj.content;
  if (typeof obj.value === 'string') return obj.value;
  if (typeof obj.message === 'string') return obj.message;
  if (Array.isArray(obj.content)) {
    return obj.content
      .map((c) =>
        typeof c === 'string'
          ? c
          : String((c as Record<string, unknown>)?.text || ''),
      )
      .join('');
  }
  if (Array.isArray(obj.parts)) {
    return obj.parts
      .map((p) =>
        typeof p === 'string'
          ? p
          : String((p as Record<string, unknown>)?.text || ''),
      )
      .join('');
  }
  return '';
}

export function convertArrayToTurns(arr: unknown[]): Turn[] {
  const out: Turn[] = [];
  let pendingUser = '';

  for (const item of arr) {
    if (!item) continue;
    if (typeof item === 'string') {
      out.push({ id: `t_${out.length}`, user: '', assistant: item });
      continue;
    }
    const obj = item as Record<string, unknown>;
    if (
      'user' in obj ||
      'assistant' in obj ||
      'prompt' in obj ||
      'response' in obj
    ) {
      const rawTs = obj.createdAt ?? obj.timestamp ?? obj.savedAt;
      const parsedCreatedAt =
        typeof rawTs === 'number' && Number.isFinite(rawTs)
          ? rawTs
          : typeof rawTs === 'string' && rawTs
            ? Date.parse(rawTs)
            : NaN;
      const parsedDuration =
        typeof obj.durationMs === 'number' &&
        Number.isFinite(obj.durationMs) &&
        obj.durationMs > 0
          ? obj.durationMs
          : undefined;
      const parsedImageList = Array.isArray(obj.imageList)
        ? obj.imageList
            .filter(
              (item): item is string =>
                typeof item === 'string' && item.trim().length > 0,
            )
            .map((item) => item.trim())
        : [];
      const primaryImageData =
        typeof obj.imageData === 'string' && obj.imageData.trim()
          ? obj.imageData
          : parsedImageList[0] || '';
      const validStoryPosSet = new Set<StoryImagePosition>(STORY_IMAGE_POSITIONS);
      const parsedStoryImages: StoryImageItem[] = Array.isArray(obj.storyImages)
        ? obj.storyImages
            .filter(
              (entry): entry is Record<string, unknown> =>
                Boolean(entry) &&
                typeof entry === 'object' &&
                validStoryPosSet.has(
                  (entry as Record<string, unknown>)
                    .position as StoryImagePosition,
                ),
            )
            .map((entry) => {
              const pos = entry.position as StoryImagePosition;
              const imgData =
                typeof entry.imageData === 'string' && entry.imageData.trim()
                  ? entry.imageData.trim()
                  : undefined;
              return {
                id:
                  typeof entry.id === 'string' && entry.id.trim()
                    ? entry.id.trim()
                    : `${typeof obj.id === 'string' && obj.id ? obj.id : `t_${out.length}`}_${pos}`,
                position: pos,
                ...(imgData ? { imageData: imgData } : {}),
                prompt: typeof entry.prompt === 'string' ? entry.prompt : '',
                ...(typeof entry.subject === 'string' && entry.subject
                  ? { subject: entry.subject }
                  : {}),
                status: imgData ? ('done' as const) : ('error' as const),
                ...(typeof entry.error === 'string' && !imgData
                  ? { error: entry.error }
                  : {}),
              };
            })
            .filter((entry) => Boolean(entry.imageData))
        : [];
      const rawBeatPrompts =
        obj.storyImagePrompts && typeof obj.storyImagePrompts === 'object'
          ? (obj.storyImagePrompts as Record<string, unknown>)
          : null;
      const parsedBeatPrompts: StoryImageBeatPrompts | undefined =
        rawBeatPrompts
          ? {
              ...(typeof rawBeatPrompts.opening === 'string' &&
              rawBeatPrompts.opening.trim()
                ? { opening: rawBeatPrompts.opening.trim() }
                : {}),
              ...(typeof rawBeatPrompts.middle === 'string' &&
              rawBeatPrompts.middle.trim()
                ? { middle: rawBeatPrompts.middle.trim() }
                : {}),
              ...(typeof rawBeatPrompts.ending === 'string' &&
              rawBeatPrompts.ending.trim()
                ? { ending: rawBeatPrompts.ending.trim() }
                : {}),
            }
          : undefined;
      const hasBeatPrompts =
        parsedBeatPrompts && Object.keys(parsedBeatPrompts).length > 0;
      const parsedLkChoices = Array.isArray(obj.lkChoices)
        ? obj.lkChoices
            .map((entry) => {
              if (!entry || typeof entry !== 'object') return null;
              const rec = entry as Record<string, unknown>;
              const text = typeof rec.text === 'string' ? rec.text.trim() : '';
              if (!text) return null;
              const label =
                typeof rec.label === 'string' && rec.label.trim()
                  ? rec.label.trim()
                  : undefined;
              return label ? { label, text } : { text };
            })
            .filter((item): item is ParsedLkChoiceItem => Boolean(item))
            .slice(0, 12)
        : [];
      const parsedMvuState: MvuSnapshot | undefined =
        obj.mvuState &&
        typeof obj.mvuState === 'object' &&
        !Array.isArray(obj.mvuState)
          ? (obj.mvuState as MvuSnapshot)
          : undefined;
      out.push({
        id: typeof obj.id === 'string' && obj.id ? obj.id : `t_${out.length}`,
        user: String(obj.user ?? obj.prompt ?? ''),
        assistant: normalizeParallelWorldTags(
          String(obj.assistant ?? obj.response ?? extractItemText(obj)),
        ),
        imageData: primaryImageData,
        ...(parsedImageList.length > 1 ? { imageList: parsedImageList } : {}),
        imageCaption:
          typeof obj.imageCaption === 'string' ? obj.imageCaption : '',
        ...(typeof obj.attachedImageClearedCount === 'number' &&
        Number.isFinite(obj.attachedImageClearedCount) &&
        obj.attachedImageClearedCount > 0
          ? {
              attachedImageClearedCount: Math.floor(
                obj.attachedImageClearedCount,
              ),
            }
          : {}),
        ...(typeof obj.visualMemoryLog === 'string' && obj.visualMemoryLog.trim()
          ? { visualMemoryLog: obj.visualMemoryLog.trim() }
          : {}),
        ...(typeof obj.storyImageData === 'string' && obj.storyImageData
          ? { storyImageData: obj.storyImageData }
          : {}),
        ...(typeof obj.storyImagePrompt === 'string' && obj.storyImagePrompt
          ? { storyImagePrompt: obj.storyImagePrompt }
          : {}),
        ...(typeof obj.storyImageSubject === 'string' && obj.storyImageSubject
          ? { storyImageSubject: obj.storyImageSubject }
          : {}),
        ...(parsedStoryImages.length > 0
          ? { storyImages: parsedStoryImages }
          : {}),
        ...(hasBeatPrompts ? { storyImagePrompts: parsedBeatPrompts } : {}),
        ...(parsedLkChoices.length > 0 ? { lkChoices: parsedLkChoices } : {}),
        ...(parsedMvuState ? { mvuState: parsedMvuState } : {}),
        ...(Number.isFinite(parsedCreatedAt) && parsedCreatedAt > 0
          ? { createdAt: parsedCreatedAt }
          : {}),
        ...(parsedDuration ? { durationMs: parsedDuration } : {}),
      });
      continue;
    }

    const role = String(
      obj.role || obj.sender || (obj.is_user ? 'user' : '') || '',
    ).toLowerCase();
    const text = extractItemText(obj);
    if (!text && !role) continue;

    if (role === 'user' || role === 'player' || role === 'human') {
      if (pendingUser) {
        out.push({ id: `t_${out.length}`, user: pendingUser, assistant: '' });
      }
      pendingUser = text;
    } else if (
      role === 'assistant' ||
      role === 'model' ||
      role === 'ai' ||
      role === 'narrator' ||
      role === 'char'
    ) {
      out.push({
        id: `t_${out.length}`,
        user: pendingUser,
        assistant: normalizeParallelWorldTags(text),
      });
      pendingUser = '';
    } else if (text) {
      if (pendingUser) {
        out.push({
          id: `t_${out.length}`,
          user: pendingUser,
          assistant: normalizeParallelWorldTags(text),
        });
        pendingUser = '';
      } else {
        out.push({
          id: `t_${out.length}`,
          user: '',
          assistant: normalizeParallelWorldTags(text),
        });
      }
    }
  }
  if (pendingUser) {
    out.push({ id: `t_${out.length}`, user: pendingUser, assistant: '' });
  }
  return out;
}

export function extractTurnsFromObject(obj: unknown): Turn[] {
  if (!obj || typeof obj !== 'object') return [];
  const rec = obj as Record<string, unknown>;
  const savedState = rec.savedState as Record<string, unknown> | undefined;
  const dataObj = rec.data as Record<string, unknown> | undefined;
  const stateObj = rec.state as Record<string, unknown> | undefined;

  const candidates = [
    rec.turns,
    rec.chatTurns,
    rec.storyTurns,
    rec.messages,
    rec.chatHistory,
    rec.history,
    rec.chapters,
    rec.pages,
    rec.logs,
    rec.entries,
    savedState?.turns,
    savedState?.messages,
    savedState?.chatHistory,
    savedState?.history,
    dataObj?.turns,
    dataObj?.messages,
    dataObj?.history,
    stateObj?.turns,
    stateObj?.history,
  ];

  for (const arr of candidates) {
    if (Array.isArray(arr) && arr.length) {
      const turns = convertArrayToTurns(arr);
      if (turns.length) return turns;
    }
  }

  for (const k of Object.keys(rec)) {
    if (
      k === 'config' ||
      k === 'tawaPreset' ||
      k === 'safetySettings' ||
      k === 'slots'
    ) {
      continue;
    }
    const v = rec[k];
    if (v && typeof v === 'object') {
      const found = extractTurnsFromObject(v);
      if (found.length) return found;
    }
  }
  return [];
}
