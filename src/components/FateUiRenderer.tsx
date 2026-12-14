import React, { memo } from 'react';
import {
  BadgeCheck,
  BarChart3,
  Bell,
  BookOpen,
  Building2,
  Eye,
  FileSignature,
  Flame,
  Heart,
  Image as ImageIcon,
  Landmark,
  MessageCircle,
  MessageSquare,
  Repeat2,
  Sparkles,
  ThumbsUp,
  TrendingUp,
} from 'lucide-react';

export interface ParsedFateUiBlock {
  type: string;
  rawLines: string[];
}

export type StoryFateUiSegment =
  | { kind: 'prose'; text: string }
  | { kind: 'fate_ui'; blocks: ParsedFateUiBlock[] };

const SUPPORTED_STANDALONE_TYPES = new Set([
  'wechat',
  'notification',
  'notify',
  'system',
  'alert',
  'bank',
  'contract',
  'forum',
  'lkn',
  'long_khong',
  'weibo',
  'dashboard',
  'stats',
  'backend',
  'tangyuan',
  'thangyuan',
  'zhagao',
  'chat',
  'news',
  'novel',
  'novel_chapter',
  'manuscript',
]);

const TECHNICAL_TAG_BLOCK_RE =
  /<(UpdateVariable|Analysis|JSONPatch|CP32_EVENT|lk_cot|tawa_cot|cot|thinking|thought|think|reasoning|reflection)\b[^>]*>[\s\S]*?(?:<\/\1\s*>|$)/gi;
const STRAY_TECHNICAL_TAG_RE =
  /<\/?(?:UpdateVariable|Analysis|JSONPatch|CP32_EVENT|StatusPlaceHolder[A-Za-z0-9_-]*|lk_cot|tawa_cot|cot|thinking|thought|think|reasoning|reflection|content)\b[^>]*\/?>/gi;

const FATE_UI_OPEN_LINE_RE = /^<fate_ui\b[^>]*>$/i;
const FATE_UI_CLOSE_LINE_RE = /^<\/fate_ui\s*>$/i;
const NOVEL_OPEN_LINE_RE = /^<novel_chapter\b[^>]*>$/i;
const NOVEL_CLOSE_LINE_RE = /^<\/novel_chapter\s*>$/i;
const TRIPLE_COLON_OPEN_RE = /^:::([a-zA-Z0-9_-]+)(?:\s+(.*))?$/;
const TRIPLE_COLON_CLOSE_RE = /^:::\s*$/;
const META_BRACKET_RE = /^\[([^\]|\r\n]{1,40})\|([^\]\r\n]*)\]$/;
const CURLY_TOKEN_RE = /^\{([^}|\r\n]{1,36})\|([\s\S]*)\}$/;

// Legacy auto-detection for older saved turns without <novel_chapter> tags
const LEGACY_CHAPTER_HEADING_LINE_RE =
  /^\s*(?:#{1,4}\s+)?(?:\*{1,2}|_{1,2})?(?:[【\[]\s*)?(?:Chương|Hồi)\s+(\d+)(?:\s*[:：\-–—]\s*([^\n*#]+?))?(?:\s*[】\]])?(?:\*{1,2}|_{1,2})?\s*$/iu;
const LEGACY_CHAPTER_END_LINE_RE =
  /^\s*(?:[-—–*=~·\s]*(?:Hết\s+(?:chương|đoạn\s+bản\s+thảo|phần\s+chính\s+văn)(?:\s+\d+)?|Kết\s+thúc\s+chương(?:\s+\d+)?)[\s\-—–*=~·]*|\[\s*Tầng\s+Hiện\s+Thực[^\]]*\])\s*$/iu;
const LEGACY_HUD_OR_REALWORLD_BOUNDARY_RE =
  /^\s*(?:(?:✍️?|📊|📋|🧭|🗓️|⛰️|🎮|⚽)\s*\[|\[\s*(?:KHỞI\s*ĐIỂM|Tầng\s*Hiện\s*Thực|BẢNG\s*TRẠNG\s*THÁI|Gợi\s*ý|Lựa\s*chọn)\b|<\/?(?:mvu_state|lk_choices|wave_parallel|parallel_world)\b)/iu;
const LEGACY_DIVIDER_LINE_RE = /^\s*(?:[-*_]{3,}|═{3,}|─{3,}|━{3,})\s*$/;
const WEBNOVEL_CONTEXT_HINT_RE =
  /(?:KHỞI\s*ĐIỂM|<\/?fate_ui\b|:::(?:wechat|notification|bank|contract|forum|weibo|dashboard|tangyuan|thangyuan|zhagao|novel)\b|Mật\s*Ong|Thang\s*Viên|Bánh\s*Rán|hậu\s*đài\s*tác\s*giả|bản\s*thảo|bút\s*danh|độc\s*giả|tỷ\s*lệ\s*đọc\s*tiếp|cất\s*giữ|phiếu\s*đề\s*cử)/i;

const LK_TAG_ATTRS_SRC = `(?:[^>"']|"[^"]*"|'[^']*')*`;
const LK_ANY_FEATURE_FAST_RE = /lk[\s_-]*(?:stamp|memo|parallel|status)/i;
const LK_ESCAPED_TAG_RE =
  /(?:&lt;|＜)\s*(\/?)\s*(lk[\s_-]*(?:stamp|memo|parallel|status))\b((?:(?!(?:&gt;|＞))[\s\S])*?)(\/?)\s*(?:&gt;|＞)/gi;
const LK_RAW_VARIANT_TAG_RE = new RegExp(
  `<\\s*(\\/?)\\s*(lk[\\s_-]*(?:stamp|memo|parallel|status))\\b(${LK_TAG_ATTRS_SRC})(\\/?)\\s*>`,
  'gi',
);
const LK_BACKTICK_WRAP_RE = new RegExp(
  '`+(<\\/?(?:lk_stamp|lk_memo|lk_parallel|lk_status)\\b' + LK_TAG_ATTRS_SRC + '\\/?\\s*>)`+',
  'gi',
);
const LK_EMPTY_WRAPPER_SELF_RE = new RegExp(
  `<(p|span)\\b[^>]*>[ \\t\\u00a0\\u3000]*<(?:lk_stamp|lk_memo|lk_parallel|lk_status)\\b${LK_TAG_ATTRS_SRC}\\/\\s*>[ \\t\\u00a0\\u3000]*<\\/\\1\\s*>`,
  'gi',
);
const LK_EMPTY_WRAPPER_MEMO_RE = new RegExp(
  `<(p|span)\\b[^>]*>[ \\t\\u00a0\\u3000]*<lk_memo\\b${LK_TAG_ATTRS_SRC}>[\\s\\S]*?<\\/lk_memo\\s*>[ \\t\\u00a0\\u3000]*<\\/\\1\\s*>`,
  'gi',
);
const LK_MEMO_PAIRED_RE = new RegExp(
  `<lk_memo\\b${LK_TAG_ATTRS_SRC}>[\\s\\S]*?<\\/lk_memo\\s*>`,
  'gi',
);
const LK_MEMO_ANY_TAG_RE = new RegExp(
  `<\\/?lk_memo\\b${LK_TAG_ATTRS_SRC}\\/?\\s*>`,
  'gi',
);
const LK_STAMP_SELF_CLOSING_LINE_START_RE = new RegExp(
  `(^|\\r?\\n)[ \\t]*<lk_stamp\\b${LK_TAG_ATTRS_SRC}\\/\\s*>[ \\t]*`,
  'gi',
);
const LK_STAMP_SELF_CLOSING_RE = new RegExp(
  `<lk_stamp\\b${LK_TAG_ATTRS_SRC}\\/\\s*>`,
  'gi',
);
const LK_STAMP_PAIRED_RE = new RegExp(
  `<lk_stamp\\b${LK_TAG_ATTRS_SRC}>([\\s\\S]*?)<\\/lk_stamp\\s*>`,
  'gi',
);
const LK_STAMP_ORPHAN_LINE_START_RE = new RegExp(
  `(^|\\r?\\n)[ \\t]*<\\/?lk_stamp\\b${LK_TAG_ATTRS_SRC}\\/?\\s*>[ \\t]*`,
  'gi',
);
const LK_STAMP_ORPHAN_TAG_RE = new RegExp(
  `<\\/?lk_stamp\\b${LK_TAG_ATTRS_SRC}\\/?\\s*>`,
  'gi',
);
const LK_PARALLEL_SELF_CLOSING_LINE_START_RE = new RegExp(
  `(^|\\r?\\n)[ \\t]*<lk_parallel\\b${LK_TAG_ATTRS_SRC}\\/\\s*>[ \\t]*`,
  'gi',
);
const LK_PARALLEL_SELF_CLOSING_RE = new RegExp(
  `<lk_parallel\\b${LK_TAG_ATTRS_SRC}\\/\\s*>`,
  'gi',
);
const LK_PARALLEL_ORPHAN_LINE_START_RE = new RegExp(
  `(^|\\r?\\n)[ \\t]*<\\/?lk_parallel\\b${LK_TAG_ATTRS_SRC}\\/?\\s*>[ \\t]*`,
  'gi',
);
const LK_PARALLEL_ORPHAN_TAG_RE = new RegExp(
  `<\\/?lk_parallel\\b${LK_TAG_ATTRS_SRC}\\/?\\s*>`,
  'gi',
);
const LK_STATUS_SELF_CLOSING_LINE_START_RE = new RegExp(
  `(^|\\r?\\n)[ \\t]*<lk_status\\b${LK_TAG_ATTRS_SRC}\\/\\s*>[ \\t]*`,
  'gi',
);
const LK_STATUS_SELF_CLOSING_RE = new RegExp(
  `<lk_status\\b${LK_TAG_ATTRS_SRC}\\/\\s*>`,
  'gi',
);
const LK_STATUS_PAIRED_RE = new RegExp(
  `<lk_status\\b${LK_TAG_ATTRS_SRC}>([\\s\\S]*?)<\\/lk_status\\s*>`,
  'gi',
);
const LK_STATUS_OPEN_ONLY_RE = new RegExp(
  `<lk_status\\b${LK_TAG_ATTRS_SRC}>`,
  'gi',
);
const LK_STATUS_CLOSE_ONLY_RE = /<\/lk_status\s*>/gi;
const LK_STATUS_ORPHAN_LINE_START_RE = new RegExp(
  `(^|\\r?\\n)[ \\t]*<\\/?lk_status\\b${LK_TAG_ATTRS_SRC}\\/?\\s*>[ \\t]*`,
  'gi',
);
const LK_STATUS_ORPHAN_TAG_RE = new RegExp(
  `<\\/?lk_status\\b${LK_TAG_ATTRS_SRC}\\/?\\s*>`,
  'gi',
);

export function isMachineMetadataInnerText(trimmed: string): boolean {
  if (!trimmed) return true;
  if (/^\{[\s\S]*\}$/.test(trimmed)) return true;
  if (/^\[[\s\S]*\{[\s\S]*\}[\s\S]*\]$/.test(trimmed)) return true;
  if (
    /^(?:[a-z_][a-z0-9_-]*\s*=\s*[^|\n]+(?:\s*[|;,]\s*|\s*\r?\n\s*)?)+$/i.test(
      trimmed,
    )
  ) {
    return true;
  }
  return false;
}

/**
 * Strips/normalizes `<lk_stamp...>`, `<lk_memo...>`, `<lk_parallel...>`, and `<lk_status...>`
 * tags (including spaced/underscored/hyphenated variants, paired, self-closing `/>`, unclosed,
 * attributed, multi-line, and HTML-escaped forms) while preserving visible location/time
 * headers, story prose, and valid feature content.
 */
export function stripLkStampAndMemoTags(
  raw: string,
  options?: { preserveReadableStatusBlocks?: boolean },
): string {
  if (!raw || !LK_ANY_FEATURE_FAST_RE.test(raw)) return raw;

  const preserveReadableStatusBlocks = Boolean(
    options?.preserveReadableStatusBlocks,
  );

  // 1. Canonicalize escaped, fullwidth, spaced, and hyphenated tag names
  let out = raw
    .replace(
      LK_ESCAPED_TAG_RE,
      (
        _m,
        closeSlash: string,
        rawName: string,
        attrs: string,
        selfSlash: string,
      ) => {
        const canon = rawName.toLowerCase().replace(/[\s_-]+/g, '_');
        return `<${closeSlash}${canon}${attrs}${selfSlash}>`;
      },
    )
    .replace(
      LK_RAW_VARIANT_TAG_RE,
      (
        _m,
        closeSlash: string,
        rawName: string,
        attrs: string,
        selfSlash: string,
      ) => {
        const canon = rawName.toLowerCase().replace(/[\s_-]+/g, '_');
        return `<${closeSlash}${canon}${attrs}${selfSlash}>`;
      },
    )
    // Unwrap accidental inline backticks around bare feature tags
    .replace(LK_BACKTICK_WRAP_RE, '$1')
    // Remove <p>/<span> wrappers that solely contain a hidden tag
    .replace(LK_EMPTY_WRAPPER_MEMO_RE, '')
    .replace(LK_EMPTY_WRAPPER_SELF_RE, '')
    // Remove paired <lk_memo...>...</lk_memo> blocks and any self-closing/stray <lk_memo...> tags
    .replace(LK_MEMO_PAIRED_RE, '')
    .replace(LK_MEMO_ANY_TAG_RE, '')
    // Remove self-closing <lk_stamp .../> tags
    .replace(LK_STAMP_SELF_CLOSING_LINE_START_RE, '$1')
    .replace(LK_STAMP_SELF_CLOSING_RE, '')
    // Paired <lk_stamp ...>...</lk_stamp>: drop machine metadata, unwrap readable scene header text
    .replace(LK_STAMP_PAIRED_RE, (_m, inner: string) => {
      const trimmed = String(inner || '').trim();
      if (isMachineMetadataInnerText(trimmed)) return '';
      return trimmed;
    })
    // Remove any remaining orphan <lk_stamp ...> or </lk_stamp> tags
    .replace(LK_STAMP_ORPHAN_LINE_START_RE, '$1')
    .replace(LK_STAMP_ORPHAN_TAG_RE, '')
    // Remove self-closing or leftover orphan <lk_parallel ...> / </lk_parallel> tags
    .replace(LK_PARALLEL_SELF_CLOSING_LINE_START_RE, '$1')
    .replace(LK_PARALLEL_SELF_CLOSING_RE, '')
    .replace(LK_PARALLEL_ORPHAN_LINE_START_RE, '$1')
    .replace(LK_PARALLEL_ORPHAN_TAG_RE, '')
    // Remove self-closing <lk_status .../> tags
    .replace(LK_STATUS_SELF_CLOSING_LINE_START_RE, '$1')
    .replace(LK_STATUS_SELF_CLOSING_RE, '');

  if (preserveReadableStatusBlocks) {
    // Keep readable <lk_status> blocks tokenized on clean line boundaries for collapsible HUD rendering
    const preservedStatusTokens: string[] = [];
    out = out.replace(LK_STATUS_PAIRED_RE, (_m, inner: string) => {
      const trimmed = String(inner || '').trim();
      if (isMachineMetadataInnerText(trimmed)) return '';
      const idx = preservedStatusTokens.length;
      preservedStatusTokens.push(`\n<lk_status>\n${trimmed}\n</lk_status>\n`);
      return `\uE00DARKLKSTAT_${idx}\uE00E`;
    });
    // Strip orphan closing </lk_status> that had no opener, normalize unclosed <lk_status ...> opener
    out = out
      .replace(LK_STATUS_CLOSE_ONLY_RE, '')
      .replace(LK_STATUS_OPEN_ONLY_RE, '\n<lk_status>\n');
    if (preservedStatusTokens.length > 0) {
      out = out.replace(
        /\uE00DARKLKSTAT_(\d+)\uE00E/g,
        (_m, idxStr: string) => preservedStatusTokens[Number(idxStr)] ?? '',
      );
    }
  } else {
    out = out
      .replace(LK_STATUS_PAIRED_RE, (_m, inner: string) => {
        const trimmed = String(inner || '').trim();
        if (isMachineMetadataInnerText(trimmed)) return '';
        return trimmed;
      })
      .replace(LK_STATUS_ORPHAN_LINE_START_RE, '$1')
      .replace(LK_STATUS_ORPHAN_TAG_RE, '');
  }

  if (out !== raw) {
    out = out
      .replace(/[ \t]+(?=\r?\n|$)/g, '')
      .replace(/(?<=\S)[ \t]{2,}(?=\S)/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .replace(/^(?:[ \t]*\r?\n)+/, '')
      .replace(/(?:\r?\n[ \t]*)+$/, '');
  }
  return out;
}

/**
 * Strip technical metadata tags (<UpdateVariable>, <Analysis>, <JSONPatch>, <thinking>)
 * and unwrap <content>...</content> cleanly for display.
 */
export function stripTechnicalAiTags(
  raw: string,
  options?: { preserveReadableStatusBlocks?: boolean },
): string {
  if (!raw) return '';
  let out = raw;
  out = out.replace(TECHNICAL_TAG_BLOCK_RE, '');
  out = out.replace(STRAY_TECHNICAL_TAG_RE, '');
  out = stripLkStampAndMemoTags(out, options);
  if (
    out.includes('lkp-prose-on') ||
    out.includes('::::') ||
    out.includes('◇')
  ) {
    if (out.includes('lkp-prose-on')) {
      out = out
        .replace(
          /<span\b[^>]*\bclass\s*=\s*(?:["'][^"']*\blkp-prose-on\b[^"']*["']|lkp-prose-on(?:\s|>|\/))[^>]*>\s*<\/span\s*>/gi,
          '',
        )
        .replace(
          /&lt;span\b(?:(?!&gt;).)*?\blkp-prose-on\b(?:(?!&gt;).)*?&gt;\s*&lt;\/span\s*&gt;/gi,
          '',
        );
    }
    if (out.includes('::::')) {
      out = out
        .replace(/:{4,}[ \t]*system\b[ \t]*/gi, '')
        .replace(/:{4,}/g, '');
    }
    if (out.includes('◇')) {
      out = out
        .replace(/^[ \t\u00a0\u3000]*◇(?:[ \t\u00a0\u3000]*◇)*[ \t\u00a0\u3000]*$/gm, '')
        .replace(/[ \t\u00a0\u3000]*◇+[ \t\u00a0\u3000]*(?=\r?\n|$)/g, '');
    }
  }
  return out.replace(/\n{3,}/g, '\n\n').trim();
}

export function hasFateUiMarkup(raw: string): boolean {
  if (!raw) return false;
  if (
    /<\/?(?:fate_ui|novel_chapter)\b/i.test(raw) ||
    /(?:^|\n)[ \t]*:::(?:wechat|notification|notify|bank|contract|forum|lkn|weibo|dashboard|tangyuan|thangyuan|zhagao|novel|novel_chapter|manuscript)\b/i.test(
      raw,
    )
  ) {
    return true;
  }
  // Backward-compatible detection for older saved turns with titled "Chương X: ..." headings
  if (
    /(?:^|\n)[ \t]*(?:#{1,4}[ \t]+)?(?:\*{1,2}|_{1,2})?(?:[【\[]\s*)?Chương[ \t]+\d+[ \t]*[:：\-–—][ \t]*[^\n]+/iu.test(
      raw,
    )
  ) {
    return true;
  }
  return false;
}

function normalizeFateUiBoundaries(input: string): string {
  let out = input;
  if (/<\/?fate_ui\b/i.test(out)) {
    out = out
      .replace(/(<fate_ui\b[^>]*>)/gi, '\n$1\n')
      .replace(/(<\/fate_ui\s*>)/gi, '\n$1\n');
  }
  if (/<\/?novel_chapter\b/i.test(out)) {
    out = out
      .replace(/(<novel_chapter\b[^>]*>)/gi, '\n$1\n')
      .replace(/(<\/novel_chapter\s*>)/gi, '\n$1\n');
  }
  if (out.includes(':::')) {
    out = out
      .replace(/([^\n])[ \t]*(:::[a-zA-Z0-9_-]+)/g, '$1\n$2')
      .replace(/^([ \t]*:::[a-zA-Z0-9_-]+)[ \t]+(.+)$/gm, '$1\n$2')
      .replace(/^(.+?)[ \t]*:::[ \t]*$/gm, (_m, before: string) =>
        before.trim() ? `${before}\n:::` : ':::',
      );
  }
  return out;
}

function inferCardTypeFromLines(lines: string[]): string {
  const sample = lines.slice(0, 6).join('\n');
  if (/\{Thang\||Thang\s*Viên|Bánh\s*Trôi/i.test(sample)) return 'tangyuan';
  if (/\{Cao\||Bánh\s*Rán/i.test(sample)) return 'zhagao';
  if (/\[Liên\s*hệ\||\{Nhận\||\{Gửi\|/i.test(sample)) return 'wechat';
  if (/\[Ngân\s*hàng\||\[Số\s*dư\|/i.test(sample)) return 'bank';
  if (/\[Bên\s*A\||\{Điều\|/i.test(sample)) return 'contract';
  if (/\{Lầu\||\[Chủ\s*thớt\|/i.test(sample)) return 'forum';
  if (/\[Xác\s*thực\||\{Bình\||\[Chia\s*sẻ\|/i.test(sample)) return 'weibo';
  if (/\[Cất\s*giữ\||\[Sưu\s*tầm\||\[Phiếu\s*đề\s*cử\|/i.test(sample))
    return 'dashboard';
  if (/\[Ứng\s*dụng\|/i.test(sample)) return 'notification';
  return 'notification';
}

function parseFateUiInnerBlocks(fateLines: string[]): ParsedFateUiBlock[] {
  const blocks: ParsedFateUiBlock[] = [];
  let orphan: string[] = [];
  let i = 0;

  const flushOrphan = () => {
    const cleaned = orphan.filter((l) => l.trim().length > 0);
    if (cleaned.length > 0) {
      blocks.push({
        type: inferCardTypeFromLines(cleaned),
        rawLines: cleaned,
      });
    }
    orphan = [];
  };

  while (i < fateLines.length) {
    const lt = fateLines[i].trim();
    const openMatch = TRIPLE_COLON_OPEN_RE.exec(lt);
    if (openMatch) {
      flushOrphan();
      const subType = openMatch[1].toLowerCase();
      const subLines: string[] = [];
      if (openMatch[2]?.trim()) subLines.push(openMatch[2].trim());
      i += 1;
      while (i < fateLines.length) {
        const subTrimmed = fateLines[i].trim();
        if (TRIPLE_COLON_CLOSE_RE.test(subTrimmed)) {
          i += 1;
          break;
        }
        if (TRIPLE_COLON_OPEN_RE.test(subTrimmed)) {
          break;
        }
        subLines.push(fateLines[i]);
        i += 1;
      }
      blocks.push({ type: subType, rawLines: subLines });
      continue;
    }
    if (TRIPLE_COLON_CLOSE_RE.test(lt)) {
      i += 1;
      continue;
    }
    orphan.push(fateLines[i]);
    i += 1;
  }

  flushOrphan();
  return blocks;
}

/**
 * Splits a narrative message into alternating prose segments and structured Fate UI card blocks.
 */
export function splitStoryIntoFateUiSegments(raw: string): StoryFateUiSegment[] {
  const cleaned = stripTechnicalAiTags(raw);
  if (!cleaned) return [];
  if (!hasFateUiMarkup(cleaned)) {
    return [{ kind: 'prose', text: cleaned }];
  }

  const normalized = normalizeFateUiBoundaries(cleaned);
  const lines = normalized.split(/\r?\n/);
  const segments: StoryFateUiSegment[] = [];
  const hasWebnovelContextHint = WEBNOVEL_CONTEXT_HINT_RE.test(cleaned);
  const allowLegacyChapterAutoDetect =
    !/<\/?novel_chapter\b/i.test(cleaned) &&
    !/(?:^|\n)[ \t]*:::(?:novel|novel_chapter|manuscript)\b/i.test(cleaned);

  let proseBuf: string[] = [];
  let i = 0;

  const flushProse = () => {
    const joined = proseBuf.join('\n').trim();
    if (joined) {
      segments.push({ kind: 'prose', text: joined });
    }
    proseBuf = [];
  };

  while (i < lines.length) {
    const trimmed = lines[i].trim();

    // 1. Explicit <novel_chapter>...</novel_chapter> block (supports streaming unclosed tails)
    if (NOVEL_OPEN_LINE_RE.test(trimmed)) {
      flushProse();
      const chapterLines: string[] = [];
      i += 1;
      while (i < lines.length && !NOVEL_CLOSE_LINE_RE.test(lines[i].trim())) {
        if (
          FATE_UI_OPEN_LINE_RE.test(lines[i].trim()) ||
          LEGACY_HUD_OR_REALWORLD_BOUNDARY_RE.test(lines[i])
        ) {
          break;
        }
        chapterLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length && NOVEL_CLOSE_LINE_RE.test(lines[i].trim())) {
        i += 1;
      }
      if (chapterLines.some((ln) => ln.trim().length > 0)) {
        segments.push({
          kind: 'fate_ui',
          blocks: [{ type: 'novel', rawLines: chapterLines }],
        });
      }
      continue;
    }

    if (NOVEL_CLOSE_LINE_RE.test(trimmed)) {
      i += 1;
      continue;
    }

    // 2. Explicit <fate_ui>...</fate_ui> block
    if (FATE_UI_OPEN_LINE_RE.test(trimmed)) {
      flushProse();
      const fateLines: string[] = [];
      i += 1;
      while (i < lines.length && !FATE_UI_CLOSE_LINE_RE.test(lines[i].trim())) {
        fateLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length && FATE_UI_CLOSE_LINE_RE.test(lines[i].trim())) {
        i += 1;
      }
      const parsedBlocks = parseFateUiInnerBlocks(fateLines);
      if (parsedBlocks.length > 0) {
        segments.push({ kind: 'fate_ui', blocks: parsedBlocks });
      }
      continue;
    }

    // 3. Standalone :::type ... ::: block (including :::novel ... :::)
    const standaloneMatch = TRIPLE_COLON_OPEN_RE.exec(trimmed);
    if (
      standaloneMatch &&
      SUPPORTED_STANDALONE_TYPES.has(standaloneMatch[1].toLowerCase())
    ) {
      flushProse();
      const subType = standaloneMatch[1].toLowerCase();
      const cardLines: string[] = [];
      if (standaloneMatch[2]?.trim()) cardLines.push(standaloneMatch[2].trim());
      i += 1;
      while (i < lines.length) {
        const nextTrimmed = lines[i].trim();
        if (TRIPLE_COLON_CLOSE_RE.test(nextTrimmed)) {
          i += 1;
          break;
        }
        if (
          FATE_UI_OPEN_LINE_RE.test(nextTrimmed) ||
          FATE_UI_CLOSE_LINE_RE.test(nextTrimmed) ||
          NOVEL_OPEN_LINE_RE.test(nextTrimmed) ||
          NOVEL_CLOSE_LINE_RE.test(nextTrimmed) ||
          TRIPLE_COLON_OPEN_RE.test(nextTrimmed)
        ) {
          break;
        }
        cardLines.push(lines[i]);
        i += 1;
      }
      segments.push({
        kind: 'fate_ui',
        blocks: [{ type: subType, rawLines: cardLines }],
      });
      continue;
    }

    // 4. Backward-compatible auto-detection for legacy turns starting a chapter with "Chương X: ..."
    const legacyHeadingMatch = allowLegacyChapterAutoDetect
      ? LEGACY_CHAPTER_HEADING_LINE_RE.exec(trimmed)
      : null;
    if (
      legacyHeadingMatch &&
      (hasWebnovelContextHint || Boolean(legacyHeadingMatch[2]?.trim()))
    ) {
      const startIdx = i;
      const chapterLines: string[] = [lines[i]];
      let j = i + 1;
      let nonEmptyBodyCount = 0;

      while (j < lines.length) {
        const nextTrimmed = lines[j].trim();
        if (
          FATE_UI_OPEN_LINE_RE.test(nextTrimmed) ||
          FATE_UI_CLOSE_LINE_RE.test(nextTrimmed) ||
          NOVEL_OPEN_LINE_RE.test(nextTrimmed) ||
          TRIPLE_COLON_OPEN_RE.test(nextTrimmed) ||
          LEGACY_HUD_OR_REALWORLD_BOUNDARY_RE.test(lines[j])
        ) {
          break;
        }
        if (LEGACY_CHAPTER_END_LINE_RE.test(nextTrimmed)) {
          // Consume explicit "— Hết chương —" marker line (unless it's [Tầng Hiện Thực])
          if (!/^\s*\[\s*Tầng\s+Hiện\s+Thực/i.test(nextTrimmed)) {
            j += 1;
          }
          break;
        }
        if (LEGACY_DIVIDER_LINE_RE.test(nextTrimmed)) {
          // Divider after chapter body separates back to Real-World Tier
          if (nonEmptyBodyCount > 0) {
            j += 1;
            break;
          }
          j += 1;
          continue;
        }
        if (
          nonEmptyBodyCount > 0 &&
          LEGACY_CHAPTER_HEADING_LINE_RE.test(nextTrimmed)
        ) {
          // Next chapter starts on its own manuscript card
          break;
        }
        if (nextTrimmed.length > 0) {
          nonEmptyBodyCount += 1;
        }
        chapterLines.push(lines[j]);
        j += 1;
      }

      if (nonEmptyBodyCount >= 1) {
        flushProse();
        segments.push({
          kind: 'fate_ui',
          blocks: [{ type: 'novel', rawLines: chapterLines }],
        });
        i = j;
        continue;
      }
      // If only a standalone heading with no body, leave it in prose
      i = startIdx;
    }

    if (
      FATE_UI_CLOSE_LINE_RE.test(trimmed) ||
      TRIPLE_COLON_CLOSE_RE.test(trimmed)
    ) {
      i += 1;
      continue;
    }

    proseBuf.push(lines[i]);
    i += 1;
  }

  flushProse();
  return segments;
}

/**
 * Formats numbers >= 10,000 into Chinese/Vietnamese webnovel "Vạn" unit (e.g. 12500 -> "1,25 Vạn").
 */
export function formatWanNumber(raw: string | number | undefined): string {
  if (raw === undefined || raw === null) return '—';
  const str = String(raw).trim();
  if (!str) return '—';
  if (/vạn|万|%|chưa|không/i.test(str)) return str;

  const numericCandidate = str.replace(/[,._\s]/g, '');
  if (!/^[+-]?\d+$/.test(numericCandidate)) {
    return str;
  }
  const num = Number(numericCandidate);
  if (!Number.isFinite(num)) return str;
  const abs = Math.abs(num);
  if (abs >= 10_000) {
    const wan = num / 10_000;
    const formatted =
      Math.abs(wan) >= 100
        ? wan.toFixed(0)
        : Number(wan.toFixed(2)).toString().replace('.', ',');
    return `${formatted} Vạn`;
  }
  return num.toLocaleString('en-US');
}

function normalizeKey(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

interface ParsedMetaAndItems {
  meta: Record<string, string>;
  orderedMeta: Array<{ key: string; normKey: string; value: string }>;
  tokens: Array<{ tag: string; normTag: string; rest: string }>;
  plainLines: string[];
}

function parseBlockContent(rawLines: string[]): ParsedMetaAndItems {
  const meta: Record<string, string> = {};
  const orderedMeta: Array<{ key: string; normKey: string; value: string }> = [];
  const tokens: Array<{ tag: string; normTag: string; rest: string }> = [];
  const plainLines: string[] = [];

  for (const rawLine of rawLines) {
    const line = rawLine.trim();
    if (!line) continue;

    const metaMatch = META_BRACKET_RE.exec(line);
    if (metaMatch) {
      const key = metaMatch[1].trim();
      const value = metaMatch[2].trim();
      const normKey = normalizeKey(key);
      meta[normKey] = value;
      orderedMeta.push({ key, normKey, value });
      continue;
    }

    const curlyMatch = CURLY_TOKEN_RE.exec(line);
    if (curlyMatch) {
      const tag = curlyMatch[1].trim();
      const rest = curlyMatch[2].trim();
      tokens.push({ tag, normTag: normalizeKey(tag), rest });
      continue;
    }

    plainLines.push(line);
  }

  return { meta, orderedMeta, tokens, plainLines };
}

function pickMeta(meta: Record<string, string>, keys: string[]): string {
  for (const k of keys) {
    const norm = normalizeKey(k);
    if (meta[norm]) return meta[norm];
  }
  return '';
}

function highlightWeiboText(text: string): React.ReactNode {
  const parts = text.split(/(#[^#\n]{1,42}#)/g);
  return parts.map((part, idx) =>
    part.startsWith('#') && part.endsWith('#') && part.length > 2 ? (
      <span key={idx} className="font-medium text-sky-400">
        {part}
      </span>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    ),
  );
}

/* ============================================================================
 * 1. WECHAT CARD (:::wechat)
 * ============================================================================ */
const WeChatCard = memo(function WeChatCard({
  lines,
}: {
  lines: string[];
}) {
  const parsed = parseBlockContent(lines);
  const contact =
    pickMeta(parsed.meta, [
      'Liên hệ',
      'Người gửi',
      'Nhóm',
      'Tiêu đề',
      'Contact',
    ]) || 'WeChat';

  type Bubble =
    | { kind: 'time'; text: string }
    | { kind: 'sent'; text: string }
    | { kind: 'received'; sender: string; text: string };

  const bubbles: Bubble[] = [];

  for (const tok of parsed.tokens) {
    if (
      tok.normTag === 'thoi gian' ||
      tok.normTag === 'time' ||
      tok.normTag === 'he thong'
    ) {
      if (tok.rest) bubbles.push({ kind: 'time', text: tok.rest });
      continue;
    }

    if (
      tok.normTag === 'gui' ||
      tok.normTag === 'toi' ||
      tok.normTag === 'me' ||
      tok.normTag === 'user'
    ) {
      bubbles.push({ kind: 'sent', text: tok.rest });
      continue;
    }

    if (
      tok.normTag === 'nhan' ||
      tok.normTag === 'msg' ||
      tok.normTag === 'recv'
    ) {
      const pipeIdx = tok.rest.indexOf('|');
      if (pipeIdx > 0) {
        const sender = tok.rest.slice(0, pipeIdx).trim();
        const body = tok.rest.slice(pipeIdx + 1).trim();
        bubbles.push({ kind: 'received', sender: sender || contact, text: body });
      } else {
        bubbles.push({ kind: 'received', sender: contact, text: tok.rest });
      }
      continue;
    }

    // Legacy fallback: {Mật Ong|Nội dung}
    bubbles.push({
      kind: 'received',
      sender: tok.tag,
      text: tok.rest,
    });
  }

  for (const plain of parsed.plainLines) {
    const colonMatch = /^([^:：]{1,24})\s*[:：]\s*(.+)$/.exec(plain);
    if (colonMatch) {
      const who = colonMatch[1].trim();
      const body = colonMatch[2].trim();
      if (/^(?:tôi|me|user|gửi)$/i.test(who)) {
        bubbles.push({ kind: 'sent', text: body });
      } else {
        bubbles.push({ kind: 'received', sender: who, text: body });
      }
    } else {
      bubbles.push({ kind: 'received', sender: contact, text: plain });
    }
  }

  return (
    <div className="my-3.5 w-full max-w-full overflow-hidden rounded-2xl border border-emerald-500/25 bg-[#121920] shadow-md">
      {/* WeChat top bar */}
      <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] bg-[#1a242d] px-3.5 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#07c160]/20 text-[#07c160] ring-1 ring-[#07c160]/35">
            <MessageCircle className="h-3.5 w-3.5" />
          </span>
          <span className="truncate text-xs font-bold tracking-wide text-slate-100">
            {contact}
          </span>
        </div>
        <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wider text-emerald-300/80">
          WeChat
        </span>
      </div>

      {/* Message area */}
      <div className="space-y-2.5 bg-[#141c24] px-3 py-3.5 sm:px-4">
        {bubbles.length === 0 ? (
          <div className="text-center text-xs italic text-slate-400">
            Đang nhận tin nhắn WeChat...
          </div>
        ) : (
          bubbles.map((b, idx) => {
            if (b.kind === 'time') {
              return (
                <div key={idx} className="flex justify-center py-0.5">
                  <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-[10.5px] text-slate-400">
                    {b.text}
                  </span>
                </div>
              );
            }
            if (b.kind === 'sent') {
              return (
                <div key={idx} className="flex justify-end">
                  <div className="max-w-[84%] rounded-2xl rounded-tr-sm bg-[#95ec69] px-3 py-2 text-[13.5px] leading-relaxed font-medium text-slate-950 shadow-sm break-words [overflow-wrap:anywhere]">
                    {b.text}
                  </div>
                </div>
              );
            }
            const initials = (b.sender || 'W').slice(0, 1).toUpperCase();
            return (
              <div key={idx} className="flex items-start gap-2">
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20 text-[11px] font-bold text-emerald-200 ring-1 ring-emerald-400/30">
                  {initials}
                </div>
                <div className="min-w-0 max-w-[82%]">
                  <div className="mb-0.5 text-[10.5px] font-semibold text-slate-400">
                    {b.sender}
                  </div>
                  <div className="rounded-2xl rounded-tl-sm bg-white px-3 py-2 text-[13.5px] leading-relaxed text-slate-900 shadow-sm break-words [overflow-wrap:anywhere]">
                    {b.text}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
});

/* ============================================================================
 * 2. NOTIFICATION BANNER (:::notification)
 * ============================================================================ */
const NotificationCard = memo(function NotificationCard({
  lines,
}: {
  lines: string[];
}) {
  const parsed = parseBlockContent(lines);
  const appName =
    pickMeta(parsed.meta, ['Ứng dụng', 'App', 'Nguồn', 'Nền tảng']) ||
    'Thông Báo Hệ Thống';
  const title = pickMeta(parsed.meta, ['Tiêu đề', 'Title']);
  const content = pickMeta(parsed.meta, ['Nội dung', 'Content', 'Chi tiết']);
  const timeText = pickMeta(parsed.meta, ['Thời gian', 'Time']) || 'Vừa xong';

  const bodyLines = [
    ...(content ? [content] : []),
    ...parsed.plainLines,
    ...parsed.tokens.map((t) => `${t.tag}: ${t.rest}`),
  ];

  return (
    <div className="my-3.5 w-full max-w-full overflow-hidden rounded-2xl border border-amber-400/25 bg-gradient-to-br from-[#191c2b] to-[#111522] p-3.5 shadow-md">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/35">
            <Bell className="h-3.5 w-3.5" />
          </span>
          <span className="truncate text-[11.5px] font-bold tracking-wide text-amber-200">
            {appName}
          </span>
        </div>
        <span className="shrink-0 text-[10.5px] text-slate-400">{timeText}</span>
      </div>
      {title && (
        <div className="mb-1 text-[13.5px] font-bold text-slate-50 break-words">
          {title}
        </div>
      )}
      {bodyLines.length > 0 && (
        <div className="space-y-1 text-[13px] leading-relaxed text-slate-200/95 break-words [overflow-wrap:anywhere]">
          {bodyLines.map((ln, idx) => (
            <p key={idx}>{ln}</p>
          ))}
        </div>
      )}
    </div>
  );
});

/* ============================================================================
 * 3. BANK BALANCE ALERT (:::bank)
 * ============================================================================ */
const BankCard = memo(function BankCard({ lines }: { lines: string[] }) {
  const parsed = parseBlockContent(lines);
  const bankName =
    pickMeta(parsed.meta, ['Ngân hàng', 'Bank']) || 'Ngân Hàng Trung Quốc';
  const category =
    pickMeta(parsed.meta, ['Thể loại', 'Loại giao dịch', 'Giao dịch']) ||
    'Biến động số dư';
  const amount = pickMeta(parsed.meta, ['Số tiền', 'Tiền', 'Biến động']) || '0';
  const balance = pickMeta(parsed.meta, ['Số dư', 'Số dư hiện tại', 'Balance']);
  const summary =
    pickMeta(parsed.meta, ['Tóm tắt', 'Nội dung', 'Ghi chú']) ||
    parsed.plainLines.join(' · ');

  const isNegative = amount.trim().startsWith('-');
  const isPositive = amount.trim().startsWith('+') || !isNegative;

  return (
    <div className="my-3.5 w-full max-w-full overflow-hidden rounded-2xl border border-emerald-400/25 bg-gradient-to-br from-[#0e1e1c] via-[#101c24] to-[#0c141d] shadow-md">
      <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] bg-emerald-500/[0.08] px-3.5 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <Landmark className="h-4 w-4 shrink-0 text-emerald-300" />
          <span className="truncate text-xs font-bold text-emerald-100">
            {bankName}
          </span>
        </div>
        <span className="shrink-0 rounded-md bg-white/[0.07] px-2 py-0.5 text-[10.5px] font-semibold text-slate-200">
          {category}
        </span>
      </div>

      <div className="p-3.5 sm:p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Số tiền biến động
          </span>
          <span
            className={`text-xl font-extrabold tabular-nums tracking-tight ${
              isNegative
                ? 'text-rose-300'
                : isPositive
                  ? 'text-emerald-300'
                  : 'text-slate-100'
            }`}
          >
            {amount.includes('¥') || /tệ|cny|vnd/i.test(amount)
              ? amount
              : `${amount} ¥`}
          </span>
        </div>

        {balance && (
          <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl bg-white/[0.04] px-3 py-2 text-xs ring-1 ring-inset ring-white/[0.06]">
            <span className="text-slate-400">Số dư khả dụng</span>
            <span className="font-bold tabular-nums text-slate-100">
              {balance.includes('¥') || /tệ|cny|vnd/i.test(balance)
                ? balance
                : `${balance} ¥`}
            </span>
          </div>
        )}

        {summary && (
          <div className="mt-2.5 border-t border-white/[0.07] pt-2 text-[12.5px] leading-relaxed text-slate-300 break-words">
            <span className="font-semibold text-slate-400">Tóm tắt: </span>
            {summary}
          </div>
        )}
      </div>
    </div>
  );
});

/* ============================================================================
 * 4. OFFICIAL CONTRACT DOCUMENT (:::contract)
 * ============================================================================ */
const ContractCard = memo(function ContractCard({
  lines,
}: {
  lines: string[];
}) {
  const parsed = parseBlockContent(lines);
  const title =
    pickMeta(parsed.meta, ['Tiêu đề', 'Tên hợp đồng']) ||
    'Hợp Đồng Sáng Tác & Bản Quyền';
  const partyA = pickMeta(parsed.meta, ['Bên A', 'Nền tảng']);
  const partyB = pickMeta(parsed.meta, ['Bên B', 'Tác giả']);
  const signDate = pickMeta(parsed.meta, ['Ngày ký', 'Thời gian']);
  const note = pickMeta(parsed.meta, ['Ghi chú', 'Lưu ý']);

  const clauses: Array<{ num: string; text: string }> = [];
  for (const tok of parsed.tokens) {
    if (tok.normTag === 'dieu' || tok.normTag === 'khoan' || tok.normTag === 'clause') {
      const pipeIdx = tok.rest.indexOf('|');
      if (pipeIdx > 0) {
        clauses.push({
          num: tok.rest.slice(0, pipeIdx).trim(),
          text: tok.rest.slice(pipeIdx + 1).trim(),
        });
      } else {
        clauses.push({ num: String(clauses.length + 1), text: tok.rest });
      }
    } else {
      clauses.push({ num: tok.tag, text: tok.rest });
    }
  }
  for (const plain of parsed.plainLines) {
    clauses.push({ num: String(clauses.length + 1), text: plain });
  }

  return (
    <div className="my-3.5 w-full max-w-full overflow-hidden rounded-2xl border border-amber-300/30 bg-[#171620] shadow-md">
      <div className="border-b border-amber-300/20 bg-amber-500/[0.08] px-3.5 py-3 text-center">
        <div className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-widest text-amber-300">
          <FileSignature className="h-3.5 w-3.5" />
          <span>Văn Bản Hợp Đồng Chính Thức</span>
        </div>
        <h4 className="mt-1 text-sm font-extrabold text-amber-50 break-words">
          {title}
        </h4>
      </div>

      <div className="space-y-3 p-3.5 sm:p-4">
        {(partyA || partyB) && (
          <div className="grid grid-cols-1 gap-2 rounded-xl bg-white/[0.03] p-2.5 text-xs ring-1 ring-inset ring-white/[0.07] sm:grid-cols-2">
            {partyA && (
              <div>
                <div className="text-[10.5px] font-semibold uppercase tracking-wide text-slate-400">
                  Bên A (Nền tảng)
                </div>
                <div className="mt-0.5 font-semibold text-slate-100 break-words">
                  {partyA}
                </div>
              </div>
            )}
            {partyB && (
              <div>
                <div className="text-[10.5px] font-semibold uppercase tracking-wide text-slate-400">
                  Bên B (Tác giả)
                </div>
                <div className="mt-0.5 font-semibold text-slate-100 break-words">
                  {partyB}
                </div>
              </div>
            )}
          </div>
        )}

        {clauses.length > 0 && (
          <div className="space-y-2">
            {clauses.map((cl, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2 rounded-lg bg-white/[0.025] px-2.5 py-2 text-[13px] leading-relaxed text-slate-200"
              >
                <span className="mt-0.5 shrink-0 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10.5px] font-bold text-amber-200">
                  Điều {cl.num}
                </span>
                <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">
                  {cl.text}
                </span>
              </div>
            ))}
          </div>
        )}

        {(signDate || note) && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-2.5 text-[11.5px] text-slate-400">
            {note && <span className="min-w-0 flex-1 italic">{note}</span>}
            {signDate && (
              <span className="shrink-0 font-semibold text-amber-200/90 tabular-nums">
                Ngày ký: {signDate}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
});

/* ============================================================================
 * 5. FORUM / BOOK REVIEW THREAD (:::forum)
 * ============================================================================ */
const ForumCard = memo(function ForumCard({ lines }: { lines: string[] }) {
  const parsed = parseBlockContent(lines);
  const category =
    pickMeta(parsed.meta, ['Chuyên mục', 'Diễn đàn', 'Khu vực']) ||
    'Khu Bình Luận Sách';
  const title =
    pickMeta(parsed.meta, ['Tiêu đề', 'Chủ đề']) || 'Thảo luận độc giả';
  const author =
    pickMeta(parsed.meta, ['Chủ thớt', 'Tác giả', 'ID']) || 'Độc giả ẩn danh';
  const timeText = pickMeta(parsed.meta, ['Thời gian', 'Time']) || 'Gần đây';
  const body = pickMeta(parsed.meta, ['Nội dung', 'Content']);
  const repliesCount = pickMeta(parsed.meta, ['Lượt phản hồi', 'Phản hồi', 'Trả lời']);
  const viewsCount = pickMeta(parsed.meta, ['Lượt xem', 'Xem']);

  const floors: Array<{ floor: string; user: string; text: string }> = [];
  for (const tok of parsed.tokens) {
    if (tok.normTag === 'lau' || tok.normTag === 'tang' || tok.normTag === 'floor') {
      const parts = tok.rest.split('|').map((p) => p.trim());
      if (parts.length >= 3) {
        floors.push({
          floor: parts[0],
          user: parts[1],
          text: parts.slice(2).join(' | '),
        });
      } else if (parts.length === 2) {
        floors.push({
          floor: String(floors.length + 1),
          user: parts[0],
          text: parts[1],
        });
      } else if (tok.rest) {
        floors.push({
          floor: String(floors.length + 1),
          user: 'Độc giả',
          text: tok.rest,
        });
      }
    } else {
      floors.push({
        floor: String(floors.length + 1),
        user: tok.tag,
        text: tok.rest,
      });
    }
  }

  for (const plain of parsed.plainLines) {
    const floorMatch = /^(\d+)[Ll]\s*[:：\-]?\s*(?:([^:：]{1,28})[:：]\s*)?(.+)$/.exec(
      plain,
    );
    if (floorMatch) {
      floors.push({
        floor: floorMatch[1],
        user: floorMatch[2]?.trim() || 'Độc giả',
        text: floorMatch[3].trim(),
      });
    } else if (!body) {
      floors.push({
        floor: String(floors.length + 1),
        user: 'Độc giả',
        text: plain,
      });
    }
  }

  return (
    <div className="my-3.5 w-full max-w-full overflow-hidden rounded-2xl border border-cyan-400/25 bg-[#0e1726] shadow-md">
      {/* Forum header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-cyan-500/[0.08] px-3.5 py-2">
        <div className="flex min-w-0 items-center gap-1.5 text-[11px] font-bold text-cyan-300">
          <MessageSquare className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{category}</span>
        </div>
        {(repliesCount || viewsCount) && (
          <div className="flex items-center gap-3 text-[11px] text-slate-400 tabular-nums">
            {repliesCount && (
              <span className="inline-flex items-center gap-1">
                <MessageCircle className="h-3 w-3 text-cyan-400" />
                {formatWanNumber(repliesCount)}
              </span>
            )}
            {viewsCount && (
              <span className="inline-flex items-center gap-1">
                <Eye className="h-3 w-3 text-slate-400" />
                {formatWanNumber(viewsCount)}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Main post */}
      <div className="p-3.5 sm:p-4">
        <h4 className="text-[14px] font-bold leading-snug text-slate-50 break-words">
          {title}
        </h4>
        <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
          <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 font-semibold text-cyan-200">
            Chủ thớt: {author}
          </span>
          <span>·</span>
          <span>{timeText}</span>
        </div>

        {body && (
          <p className="mt-2.5 text-[13.5px] leading-relaxed text-slate-200 break-words [overflow-wrap:anywhere]">
            {body}
          </p>
        )}

        {/* Floors list */}
        {floors.length > 0 && (
          <div className="mt-3 space-y-2 border-t border-white/[0.08] pt-3">
            {floors.map((fl, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-white/[0.03] px-3 py-2 ring-1 ring-inset ring-white/[0.06]"
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-semibold text-cyan-200 truncate">
                    {fl.user}
                  </span>
                  <span className="shrink-0 font-mono text-[10.5px] font-bold text-slate-400">
                    #{fl.floor.replace(/[lL]$/i, '')}L
                  </span>
                </div>
                <p className="mt-1 text-[13px] leading-relaxed text-slate-200/95 break-words [overflow-wrap:anywhere]">
                  {fl.text}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
});

/* ============================================================================
 * 6. WEIBO POST CARD (:::weibo)
 * ============================================================================ */
const WeiboCard = memo(function WeiboCard({ lines }: { lines: string[] }) {
  const parsed = parseBlockContent(lines);
  const username =
    pickMeta(parsed.meta, ['Tên người dùng', 'Tài khoản', 'Người dùng']) ||
    'Weibo';
  const verified = pickMeta(parsed.meta, ['Xác thực', 'Danh hiệu']);
  const content =
    pickMeta(parsed.meta, ['Nội dung', 'Bài viết']) ||
    parsed.plainLines.join('\n');
  const imageDesc = pickMeta(parsed.meta, ['Hình ảnh', 'Ảnh']);
  const shares = pickMeta(parsed.meta, ['Chia sẻ', 'Chuyển tiếp']) || '0';
  const commentsCount = pickMeta(parsed.meta, ['Bình luận']) || '0';
  const likes = pickMeta(parsed.meta, ['Lượt thích', 'Thích', 'Like']) || '0';

  const comments: Array<{ user: string; text: string; likes?: string }> = [];
  for (const tok of parsed.tokens) {
    if (tok.normTag === 'binh' || tok.normTag === 'cmt' || tok.normTag === 'comment') {
      const parts = tok.rest.split('|').map((p) => p.trim());
      if (parts.length >= 3) {
        comments.push({
          user: parts[0],
          text: parts[1],
          likes: parts[2],
        });
      } else if (parts.length === 2) {
        comments.push({ user: parts[0], text: parts[1] });
      } else if (tok.rest) {
        comments.push({ user: 'Cư dân mạng', text: tok.rest });
      }
    } else {
      comments.push({ user: tok.tag, text: tok.rest });
    }
  }

  return (
    <div className="my-3.5 w-full max-w-full overflow-hidden rounded-2xl border border-orange-400/25 bg-[#18141f] shadow-md">
      <div className="flex items-center justify-between gap-2 border-b border-white/[0.07] bg-orange-500/[0.08] px-3.5 py-2">
        <div className="flex items-center gap-1.5 text-[11px] font-bold text-orange-300">
          <Flame className="h-3.5 w-3.5" />
          <span>Weibo</span>
        </div>
        <span className="text-[10px] font-medium text-orange-200/75">
          Tin nóng cộng đồng
        </span>
      </div>

      <div className="p-3.5 sm:p-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-orange-500/35 to-rose-500/30 text-xs font-extrabold text-orange-100 ring-1 ring-orange-400/40">
            {username.slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1">
              <span className="truncate text-[13.5px] font-bold text-slate-50">
                {username}
              </span>
              {verified && (
                <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-amber-400" />
              )}
            </div>
            {verified && (
              <div className="truncate text-[11px] text-amber-200/80">
                {verified}
              </div>
            )}
          </div>
        </div>

        {content && (
          <p className="mt-2.5 whitespace-pre-wrap text-[13.5px] leading-relaxed text-slate-100 break-words [overflow-wrap:anywhere]">
            {highlightWeiboText(content)}
          </p>
        )}

        {imageDesc && (
          <div className="mt-2.5 flex items-start gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-xs text-slate-300">
            <ImageIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-300" />
            <span className="break-words">{imageDesc}</span>
          </div>
        )}

        {/* Engagement bar */}
        <div className="mt-3 grid grid-cols-3 divide-x divide-white/[0.07] rounded-xl bg-white/[0.03] py-2 text-center text-[11.5px] font-semibold text-slate-300 tabular-nums ring-1 ring-inset ring-white/[0.06]">
          <div className="flex items-center justify-center gap-1.5">
            <Repeat2 className="h-3.5 w-3.5 text-slate-400" />
            <span>{formatWanNumber(shares)}</span>
          </div>
          <div className="flex items-center justify-center gap-1.5">
            <MessageCircle className="h-3.5 w-3.5 text-slate-400" />
            <span>{formatWanNumber(commentsCount)}</span>
          </div>
          <div className="flex items-center justify-center gap-1.5">
            <Heart className="h-3.5 w-3.5 text-rose-400" />
            <span>{formatWanNumber(likes)}</span>
          </div>
        </div>

        {/* Comments */}
        {comments.length > 0 && (
          <div className="mt-3 space-y-2 border-t border-white/[0.07] pt-2.5">
            {comments.map((cmt, idx) => (
              <div
                key={idx}
                className="flex items-start justify-between gap-2 rounded-lg bg-white/[0.025] px-2.5 py-2 text-[12.5px]"
              >
                <div className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">
                  <span className="font-semibold text-orange-200">
                    {cmt.user}:{' '}
                  </span>
                  <span className="text-slate-200">{cmt.text}</span>
                </div>
                {cmt.likes && (
                  <span className="inline-flex shrink-0 items-center gap-1 text-[10.5px] text-slate-400 tabular-nums">
                    <ThumbsUp className="h-3 w-3" />
                    {formatWanNumber(cmt.likes)}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
});

/* ============================================================================
 * 7. AUTHOR BACKEND DASHBOARD (:::dashboard)
 * ============================================================================ */
const DashboardCard = memo(function DashboardCard({
  lines,
}: {
  lines: string[];
}) {
  const parsed = parseBlockContent(lines);
  const platform =
    pickMeta(parsed.meta, ['Nền tảng', 'Platform']) || 'Hậu Đài Tác Gia';
  const workTitle =
    pickMeta(parsed.meta, ['Tác phẩm', 'Tiêu đề', 'Sách']) || 'Tác phẩm đang viết';
  const updatedAt = pickMeta(parsed.meta, ['Ngày cập nhật', 'Cập nhật', 'Thời gian']);
  const totalWords = pickMeta(parsed.meta, ['Tổng số chữ', 'Số chữ']);

  const collections = pickMeta(parsed.meta, ['Cất giữ', 'Sưu tầm', 'Thu tàng']);
  const recVotes = pickMeta(parsed.meta, ['Phiếu đề cử', 'Đề cử']);
  const monthlyVotes = pickMeta(parsed.meta, ['Phiếu tháng', 'Nguyệt phiếu', 'Vé tháng']);

  const avgSub = pickMeta(parsed.meta, [
    'Đặt mua trung bình',
    'Quân đính',
    'Đặt đọc bình quân',
  ]);
  const retention = pickMeta(parsed.meta, [
    'Tỷ lệ đọc tiếp',
    'Tỷ lệ đọc đuổi',
    'Tỷ lệ truy độc',
    'Truy độc',
  ]);
  const ranking = pickMeta(parsed.meta, ['Xếp hạng', 'Bảng xếp hạng']);

  const consumedKeys = new Set(
    [
      'Nền tảng',
      'Platform',
      'Tác phẩm',
      'Tiêu đề',
      'Sách',
      'Ngày cập nhật',
      'Cập nhật',
      'Thời gian',
      'Tổng số chữ',
      'Số chữ',
      'Cất giữ',
      'Sưu tầm',
      'Thu tàng',
      'Phiếu đề cử',
      'Đề cử',
      'Phiếu tháng',
      'Nguyệt phiếu',
      'Vé tháng',
      'Đặt mua trung bình',
      'Quân đính',
      'Đặt đọc bình quân',
      'Tỷ lệ đọc tiếp',
      'Tỷ lệ đọc đuổi',
      'Tỷ lệ truy độc',
      'Truy độc',
      'Xếp hạng',
      'Bảng xếp hạng',
    ].map(normalizeKey),
  );

  const extraPairs = parsed.orderedMeta.filter(
    (item) => !consumedKeys.has(item.normKey),
  );

  const secondaryRows: Array<{ label: string; value: string }> = [];
  if (avgSub) {
    secondaryRows.push({
      label: 'Đặt mua trung bình',
      value: formatWanNumber(avgSub),
    });
  }
  if (retention) {
    secondaryRows.push({ label: 'Tỷ lệ đọc tiếp', value: retention });
  }
  if (ranking) {
    secondaryRows.push({ label: 'Xếp hạng', value: ranking });
  }
  for (const extra of extraPairs) {
    secondaryRows.push({
      label: extra.key,
      value: formatWanNumber(extra.value),
    });
  }

  return (
    <div className="my-3.5 w-full max-w-full overflow-hidden rounded-2xl border border-teal-400/25 bg-gradient-to-br from-[#0c1a27] via-[#0e1a28] to-[#0a1320] shadow-md">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-teal-500/[0.09] px-3.5 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-teal-500/20 text-teal-300 ring-1 ring-teal-400/35">
            <BarChart3 className="h-3.5 w-3.5" />
          </span>
          <div className="min-w-0">
            <div className="truncate text-[10.5px] font-bold uppercase tracking-wider text-teal-300">
              {platform}
            </div>
            <div className="truncate text-[13px] font-bold text-slate-50">
              {workTitle}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] text-slate-300 tabular-nums">
          {totalWords && (
            <span className="inline-flex items-center gap-1 rounded-md bg-white/[0.06] px-2 py-0.5 font-semibold text-teal-100">
              <BookOpen className="h-3 w-3 text-teal-300" />
              {formatWanNumber(totalWords)} chữ
            </span>
          )}
          {updatedAt && (
            <span className="rounded-md bg-white/[0.05] px-2 py-0.5 text-slate-400">
              {updatedAt}
            </span>
          )}
        </div>
      </div>

      {/* 3 Big Metric Tiles */}
      <div className="p-3.5 sm:p-4">
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-xl border border-teal-400/20 bg-teal-500/[0.07] px-2.5 py-2.5 text-center">
            <div className="text-[10.5px] font-medium text-slate-400">
              Cất giữ
            </div>
            <div className="mt-1 text-base font-extrabold tabular-nums text-teal-200 sm:text-lg">
              {formatWanNumber(collections || '0')}
            </div>
          </div>
          <div className="rounded-xl border border-sky-400/20 bg-sky-500/[0.07] px-2.5 py-2.5 text-center">
            <div className="text-[10.5px] font-medium text-slate-400">
              Phiếu đề cử
            </div>
            <div className="mt-1 text-base font-extrabold tabular-nums text-sky-200 sm:text-lg">
              {formatWanNumber(recVotes || '0')}
            </div>
          </div>
          <div className="rounded-xl border border-amber-400/20 bg-amber-500/[0.07] px-2.5 py-2.5 text-center">
            <div className="text-[10.5px] font-medium text-slate-400">
              Phiếu tháng
            </div>
            <div className="mt-1 text-base font-extrabold tabular-nums text-amber-200 sm:text-lg">
              {formatWanNumber(monthlyVotes || '0')}
            </div>
          </div>
        </div>

        {/* Secondary rows */}
        {secondaryRows.length > 0 && (
          <div className="mt-3 divide-y divide-white/[0.06] rounded-xl bg-white/[0.025] px-3 ring-1 ring-inset ring-white/[0.06]">
            {secondaryRows.map((row, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-2 py-2 text-xs"
              >
                <span className="flex items-center gap-1.5 text-slate-400">
                  <TrendingUp className="h-3 w-3 text-teal-400/75" />
                  <span>{row.label}</span>
                </span>
                <span className="text-right font-semibold tabular-nums text-slate-100">
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        )}

        {parsed.plainLines.length > 0 && (
          <div className="mt-2.5 space-y-1 text-xs leading-relaxed text-slate-300">
            {parsed.plainLines.map((ln, idx) => (
              <p key={idx}>{ln}</p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
});

/* ============================================================================
 * 8. AI WRITING ASSISTANT DIALOG (:::tangyuan & :::zhagao)
 * ============================================================================ */
const AssistantDialogCard = memo(function AssistantDialogCard({
  kind,
  lines,
}: {
  kind: 'tangyuan' | 'zhagao';
  lines: string[];
}) {
  const parsed = parseBlockContent(lines);
  const isTangyuan = kind === 'tangyuan';
  const assistantLabel = isTangyuan
    ? 'Trợ Lý Bánh Trôi (Thang Viên)'
    : 'Trợ Lý Bánh Rán';
  const assistantShort = isTangyuan ? 'Thang Viên' : 'Bánh Rán';
  const badgeEmoji = isTangyuan ? '🍡' : '🥐';

  type Msg = { side: 'ai' | 'user'; speaker: string; text: string };
  const messages: Msg[] = [];

  for (const tok of parsed.tokens) {
    if (
      tok.normTag === 'toi' ||
      tok.normTag === 'me' ||
      tok.normTag === 'user' ||
      tok.normTag === 'gui'
    ) {
      messages.push({ side: 'user', speaker: 'Bạn', text: tok.rest });
    } else if (
      tok.normTag === 'thang' ||
      tok.normTag === 'thang vien' ||
      tok.normTag === 'banh troi' ||
      tok.normTag === 'cao' ||
      tok.normTag === 'banh ran' ||
      tok.normTag === 'ai'
    ) {
      messages.push({
        side: 'ai',
        speaker: assistantShort,
        text: tok.rest,
      });
    } else {
      messages.push({ side: 'ai', speaker: tok.tag, text: tok.rest });
    }
  }

  for (const plain of parsed.plainLines) {
    const colonMatch = /^([^:：]{1,22})\s*[:：]\s*(.+)$/.exec(plain);
    if (colonMatch) {
      const who = colonMatch[1].trim();
      const body = colonMatch[2].trim();
      if (/^(?:tôi|me|user|bạn)$/i.test(who)) {
        messages.push({ side: 'user', speaker: 'Bạn', text: body });
      } else {
        messages.push({ side: 'ai', speaker: who, text: body });
      }
    } else {
      messages.push({ side: 'ai', speaker: assistantShort, text: plain });
    }
  }

  const theme = isTangyuan
    ? {
        shell: 'border-violet-400/28 bg-[#151427]',
        header: 'border-violet-400/20 bg-violet-500/[0.10] text-violet-200',
        aiBubble:
          'bg-violet-500/15 text-slate-100 ring-1 ring-inset ring-violet-400/25',
        userBubble:
          'bg-sky-500/25 text-sky-50 ring-1 ring-inset ring-sky-400/35',
        speakerColor: 'text-violet-300',
      }
    : {
        shell: 'border-amber-400/28 bg-[#1a1622]',
        header: 'border-amber-400/20 bg-amber-500/[0.10] text-amber-200',
        aiBubble:
          'bg-amber-500/14 text-slate-100 ring-1 ring-inset ring-amber-400/25',
        userBubble:
          'bg-emerald-500/22 text-emerald-50 ring-1 ring-inset ring-emerald-400/35',
        speakerColor: 'text-amber-300',
      };

  return (
    <div
      className={`my-3.5 w-full max-w-full overflow-hidden rounded-2xl border shadow-md ${theme.shell}`}
    >
      <div
        className={`flex items-center justify-between gap-2 border-b px-3.5 py-2.5 ${theme.header}`}
      >
        <div className="flex min-w-0 items-center gap-2 text-xs font-bold tracking-wide">
          <span className="text-sm">{badgeEmoji}</span>
          <span className="truncate">{assistantLabel}</span>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 text-[10px] font-semibold uppercase tracking-wider opacity-85">
          <Sparkles className="h-3 w-3" />
          Trợ lý AI
        </span>
      </div>

      <div className="space-y-2.5 px-3 py-3 sm:px-4">
        {messages.length === 0 ? (
          <div className="text-xs italic text-slate-400">
            {assistantShort} đang suy nghĩ...
          </div>
        ) : (
          messages.map((m, idx) =>
            m.side === 'user' ? (
              <div key={idx} className="flex justify-end">
                <div
                  className={`max-w-[84%] rounded-2xl rounded-tr-sm px-3 py-2 text-[13.5px] leading-relaxed break-words [overflow-wrap:anywhere] ${theme.userBubble}`}
                >
                  {m.text}
                </div>
              </div>
            ) : (
              <div key={idx} className="flex items-start gap-2">
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/[0.07] text-sm ring-1 ring-white/[0.10]">
                  {badgeEmoji}
                </div>
                <div className="min-w-0 max-w-[84%]">
                  <div
                    className={`mb-0.5 text-[10.5px] font-bold ${theme.speakerColor}`}
                  >
                    {m.speaker}
                  </div>
                  <div
                    className={`rounded-2xl rounded-tl-sm px-3 py-2 text-[13.5px] leading-relaxed break-words [overflow-wrap:anywhere] ${theme.aiBubble}`}
                  >
                    {m.text}
                  </div>
                </div>
              </div>
            ),
          )
        )}
      </div>
    </div>
  );
});

/* ============================================================================
 * 9. MANUSCRIPT / BOOK PAGE CARD (<novel_chapter> / :::novel)
 *    Eye-friendly warm charcoal paper (Dark) & aged parchment (Light)
 * ============================================================================ */
function renderNovelInlineText(text: string): React.ReactNode {
  const tokens = text.split(/(\*\*[^*\n]+?\*\*|\*[^*\n]+?\*|“[^”\n]+?”|"[^"\n]+?")/g);
  return tokens.map((tok, idx) => {
    if (!tok) return null;
    if (tok.startsWith('**') && tok.endsWith('**') && tok.length > 4) {
      return (
        <strong
          key={idx}
          className="font-semibold text-[#F4EFE6] [.light_&]:text-[#1A1816] [[data-theme=light]_&]:text-[#1A1816]"
        >
          {tok.slice(2, -2)}
        </strong>
      );
    }
    if (tok.startsWith('*') && tok.endsWith('*') && tok.length > 2) {
      return (
        <em
          key={idx}
          className="italic text-[#D7D1C6] [.light_&]:text-[#44403A] [[data-theme=light]_&]:text-[#44403A]"
        >
          {tok.slice(1, -1)}
        </em>
      );
    }
    if (
      (tok.startsWith('“') && tok.endsWith('”')) ||
      (tok.startsWith('"') && tok.endsWith('"'))
    ) {
      return (
        <span
          key={idx}
          className="text-[#F0ECE3] [.light_&]:text-[#1F1D1A] [[data-theme=light]_&]:text-[#1F1D1A]"
        >
          {tok}
        </span>
      );
    }
    return <React.Fragment key={idx}>{tok}</React.Fragment>;
  });
}

const NovelChapterCard = memo(function NovelChapterCard({
  lines,
}: {
  lines: string[];
}) {
  let chapterHeading = '';
  let chapterNumLabel = '';
  let bookSubtitle = '';
  const bodyParagraphs: string[] = [];

  for (let idx = 0; idx < lines.length; idx += 1) {
    const trimmed = lines[idx].trim();
    if (!trimmed) continue;

    // Optional metadata brackets inside :::novel
    const metaMatch = META_BRACKET_RE.exec(trimmed);
    if (metaMatch) {
      const k = normalizeKey(metaMatch[1]);
      const v = metaMatch[2].trim();
      if (k === 'tieu de' || k === 'chuong' || k === 'title') {
        chapterHeading = v;
        const numProbe = /(?:Chương|Hồi)\s*(\d+)/i.exec(v);
        if (numProbe) chapterNumLabel = `CHƯƠNG ${numProbe[1]}`;
        continue;
      }
      if (k === 'tac pham' || k === 'sach' || k === 'ten sach') {
        bookSubtitle = v;
        continue;
      }
    }

    // Ignore manual end-of-chapter footer markers to avoid duplication
    if (LEGACY_CHAPTER_END_LINE_RE.test(trimmed)) {
      continue;
    }

    // Detect chapter title on the first non-empty line
    if (!chapterHeading && bodyParagraphs.length === 0) {
      const headingMatch = LEGACY_CHAPTER_HEADING_LINE_RE.exec(trimmed);
      if (headingMatch) {
        const cleanTitle = trimmed
          .replace(/^#{1,4}\s+/, '')
          .replace(/^[*_]+|[*_]+$/g, '')
          .trim();
        chapterHeading = cleanTitle;
        chapterNumLabel = `CHƯƠNG ${headingMatch[1]}`;
        continue;
      }
      if (/^#{1,4}\s+/.test(trimmed)) {
        chapterHeading = trimmed
          .replace(/^#{1,4}\s+/, '')
          .replace(/^[*_]+|[*_]+$/g, '')
          .trim();
        const numProbe = /(?:Chương|Hồi)\s*(\d+)/i.exec(chapterHeading);
        if (numProbe) chapterNumLabel = `CHƯƠNG ${numProbe[1]}`;
        continue;
      }
    }

    bodyParagraphs.push(trimmed);
  }

  const headerTag = chapterNumLabel
    ? `BẢN THẢO TIỂU THUYẾT · ${chapterNumLabel}`
    : 'BẢN THẢO TIỂU THUYẾT';

  return (
    <section
      aria-label={chapterHeading || 'Bản thảo tiểu thuyết'}
      className="my-4 w-full max-w-full overflow-hidden rounded-2xl border border-[#2E3340] border-l-[3px] border-l-[#C89D54]/45 bg-[#1B1E26] text-[#E2DDD5] shadow-[0_6px_24px_rgba(0,0,0,0.28)] [.light_&]:border-[#D8CEBE] [.light_&]:border-l-[#B3863B]/65 [.light_&]:bg-[#EFE9DA] [.light_&]:text-[#2C2A27] [[data-theme=light]_&]:border-[#D8CEBE] [[data-theme=light]_&]:border-l-[#B3863B]/65 [[data-theme=light]_&]:bg-[#EFE9DA] [[data-theme=light]_&]:text-[#2C2A27]"
    >
      {/* Subtle manuscript top bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2E3340]/85 bg-[#161920]/90 px-4 py-2.5 sm:px-6 [.light_&]:border-[#D8CEBE] [.light_&]:bg-[#E7DFCD] [[data-theme=light]_&]:border-[#D8CEBE] [[data-theme=light]_&]:bg-[#E7DFCD]">
        <div className="flex min-w-0 items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#C89D54] [.light_&]:text-[#8A6124] [[data-theme=light]_&]:text-[#8A6124]">
          <BookOpen className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{headerTag}</span>
        </div>
        {bookSubtitle && (
          <span className="truncate text-[11px] font-medium text-[#9B968D] [.light_&]:text-[#6B6459] [[data-theme=light]_&]:text-[#6B6459]">
            《{bookSubtitle}》
          </span>
        )}
      </div>

      {/* Manuscript reading body */}
      <div className="px-4 py-4 sm:px-6 sm:py-5">
        {chapterHeading && (
          <h3 className="mb-4 border-b border-[#2E3340]/70 pb-3 text-[16.5px] font-bold leading-snug tracking-tight text-[#E5C07B] sm:text-[18px] break-words [.light_&]:border-[#D8CEBE] [.light_&]:text-[#7A5117] [[data-theme=light]_&]:border-[#D8CEBE] [[data-theme=light]_&]:text-[#7A5117]">
            {chapterHeading}
          </h3>
        )}

        {bodyParagraphs.length === 0 ? (
          <p className="text-sm italic text-[#9A958C] [.light_&]:text-[#6B6459] [[data-theme=light]_&]:text-[#6B6459]">
            Đang gõ bản thảo...
          </p>
        ) : (
          <div className="space-y-3.5 text-[15.5px] leading-[1.86] tracking-[0.005em] sm:text-[16px]">
            {bodyParagraphs.map((para, idx) => {
              if (LEGACY_DIVIDER_LINE_RE.test(para)) {
                return (
                  <div
                    key={idx}
                    className="my-3 flex items-center justify-center gap-3 text-[11px] text-[#7D7870] [.light_&]:text-[#8D8477] [[data-theme=light]_&]:text-[#8D8477]"
                  >
                    <span className="h-px w-10 bg-[#2E3340] [.light_&]:bg-[#D8CEBE] [[data-theme=light]_&]:bg-[#D8CEBE]" />
                    <span>✦</span>
                    <span className="h-px w-10 bg-[#2E3340] [.light_&]:bg-[#D8CEBE] [[data-theme=light]_&]:bg-[#D8CEBE]" />
                  </div>
                );
              }
              return (
                <p
                  key={idx}
                  className="indent-6 break-words [overflow-wrap:anywhere] sm:indent-7"
                >
                  {renderNovelInlineText(para)}
                </p>
              );
            })}
          </div>
        )}

        {/* Subtle end-of-manuscript mark */}
        <div className="mt-5 flex items-center justify-center gap-3 border-t border-[#2E3340]/60 pt-3 text-[11.5px] italic tracking-wide text-[#9A958C] [.light_&]:border-[#D8CEBE] [.light_&]:text-[#6F685C] [[data-theme=light]_&]:border-[#D8CEBE] [[data-theme=light]_&]:text-[#6F685C]">
          <span>— Hết đoạn bản thảo —</span>
        </div>
      </div>
    </section>
  );
});

/* ============================================================================
 * GENERIC FALLBACK CARD (for any custom :::type)
 * ============================================================================ */
const GenericFateCard = memo(function GenericFateCard({
  type,
  lines,
}: {
  type: string;
  lines: string[];
}) {
  const parsed = parseBlockContent(lines);
  return (
    <div className="my-3.5 w-full max-w-full overflow-hidden rounded-2xl border border-slate-700/80 bg-[#121928] shadow-md">
      <div className="flex items-center gap-2 border-b border-white/[0.07] bg-white/[0.04] px-3.5 py-2 text-xs font-bold uppercase tracking-wide text-slate-200">
        <Building2 className="h-3.5 w-3.5 text-sky-300" />
        <span>{type}</span>
      </div>
      <div className="space-y-1.5 p-3.5 text-[13.5px] leading-relaxed text-slate-200">
        {parsed.orderedMeta.map((m, idx) => (
          <div key={`m_${idx}`} className="text-xs">
            <span className="font-semibold text-slate-400">{m.key}: </span>
            <span className="text-slate-100">{m.value}</span>
          </div>
        ))}
        {parsed.tokens.map((t, idx) => (
          <div key={`t_${idx}`}>
            <span className="font-semibold text-sky-300">{t.tag}: </span>
            <span>{t.rest}</span>
          </div>
        ))}
        {parsed.plainLines.map((ln, idx) => (
          <p key={`p_${idx}`} className="break-words [overflow-wrap:anywhere]">
            {ln}
          </p>
        ))}
      </div>
    </div>
  );
});

export interface FateUiRendererProps {
  blocks: ParsedFateUiBlock[];
}

export const FateUiRenderer = memo(function FateUiRenderer({
  blocks,
}: FateUiRendererProps) {
  if (!blocks || blocks.length === 0) return null;

  return (
    <div className="w-full max-w-full space-y-2.5">
      {blocks.map((block, idx) => {
        const t = block.type.trim().toLowerCase();
        if (t === 'novel' || t === 'novel_chapter' || t === 'manuscript') {
          return <NovelChapterCard key={idx} lines={block.rawLines} />;
        }
        if (t === 'wechat' || t === 'chat') {
          return <WeChatCard key={idx} lines={block.rawLines} />;
        }
        if (
          t === 'notification' ||
          t === 'notify' ||
          t === 'system' ||
          t === 'alert' ||
          t === 'notice'
        ) {
          return <NotificationCard key={idx} lines={block.rawLines} />;
        }
        if (t === 'bank') {
          return <BankCard key={idx} lines={block.rawLines} />;
        }
        if (t === 'contract' || t === 'document') {
          return <ContractCard key={idx} lines={block.rawLines} />;
        }
        if (t === 'forum' || t === 'lkn' || t === 'long_khong' || t === 'news') {
          return <ForumCard key={idx} lines={block.rawLines} />;
        }
        if (t === 'weibo') {
          return <WeiboCard key={idx} lines={block.rawLines} />;
        }
        if (t === 'dashboard' || t === 'stats' || t === 'backend' || t === 'hau_dai') {
          return <DashboardCard key={idx} lines={block.rawLines} />;
        }
        if (t === 'tangyuan' || t === 'thangyuan' || t === 'thang' || t === 'thang_vien') {
          return (
            <AssistantDialogCard
              key={idx}
              kind="tangyuan"
              lines={block.rawLines}
            />
          );
        }
        if (t === 'zhagao' || t === 'cao' || t === 'banh_ran') {
          return (
            <AssistantDialogCard
              key={idx}
              kind="zhagao"
              lines={block.rawLines}
            />
          );
        }
        return <GenericFateCard key={idx} type={block.type} lines={block.rawLines} />;
      })}
    </div>
  );
});
