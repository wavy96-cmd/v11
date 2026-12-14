import React, { memo, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Globe, Sparkles } from 'lucide-react';
import {
  extractSpeakerPrefixFromLine,
  normalizeCharacterKey,
} from '../utils/characterUtils';
import { findMatchRanges } from '../utils/search';
import { normalizeFootballLevelUpHud } from '../utils/footballMvuHelper';
import {
  sanitizeFateUiSpeakerTokens,
  stripHiddenMvuTags,
  stripHiddenSceneAuditTags,
} from '../utils/saveParser';
import { CharacterNameBadge } from './CharacterNameBadge';
import { FateUiBlock } from './FateUiBlock';

interface ProseRendererProps {
  text: string;
  highlightQuery?: string;
  isStreaming?: boolean;
  showRawTags?: boolean;
  emptyPlaceholder?: string;
  knownCharacterKeys?: Set<string>;
  mcNameKey?: string;
  prevFootballOvr?: number;
  knownFootballOvr?: number;
  onCharacterClick?: (characterName: string) => void;
  openingSlot?: React.ReactNode;
  middleSlot?: React.ReactNode;
  endingSlot?: React.ReactNode;
}

const RAW_META_OPEN_TAG_RE =
  /<(?:lk_cot|tawa_cot|cot|thinking|thought|think|reasoning|reflection|analysis|plan|outline|draft|scratchpad|preset|meta|system)\b[^>]*>/gi;
const RAW_META_CLOSE_TAG_RE =
  /<\/(?:lk_cot|tawa_cot|cot|thinking|thought|think|reasoning|reflection|analysis|plan|outline|draft|scratchpad|preset|meta|system)\s*>/gi;

function updateMetaBlockDepth(
  line: string,
  currentDepth: number,
): {
  insideMeta: boolean;
  nextDepth: number;
} {
  if (!line.includes('<')) {
    return { insideMeta: currentDepth > 0, nextDepth: currentDepth };
  }
  const opens = (line.match(RAW_META_OPEN_TAG_RE) || []).length;
  const closes = (line.match(RAW_META_CLOSE_TAG_RE) || []).length;
  const insideMeta = currentDepth > 0 || opens > 0;
  const nextDepth = Math.max(0, currentDepth + opens - closes);
  return { insideMeta, nextDepth };
}

function renderWithHighlights(
  text: string,
  query: string | undefined,
  baseClass: string,
  keyPrefix: string,
): React.ReactNode {
  if (!query || !query.trim()) {
    return <span className={baseClass}>{text}</span>;
  }
  const ranges = findMatchRanges(text, query);
  if (!ranges.length) {
    return <span className={baseClass}>{text}</span>;
  }
  const parts: React.ReactNode[] = [];
  let cursor = 0;
  ranges.forEach(([start, end], i) => {
    if (start > cursor) {
      parts.push(
        <span key={`${keyPrefix}-t-${i}`} className={baseClass}>
          {text.slice(cursor, start)}
        </span>,
      );
    }
    parts.push(
      <mark
        key={`${keyPrefix}-m-${i}`}
        className="rounded bg-amber-400/25 px-0.5 text-amber-100"
      >
        {text.slice(start, end)}
      </mark>,
    );
    cursor = end;
  });
  if (cursor < text.length) {
    parts.push(
      <span key={`${keyPrefix}-e`} className={baseClass}>
        {text.slice(cursor)}
      </span>,
    );
  }
  return parts;
}

/**
 * Renders inline Markdown (**bold**, *italic*) + quoted dialogue ("...", “...”, ‘...’).
 */
function renderStyledRuns(
  segment: string,
  highlightQuery?: string,
  softenTrailing = false,
  baseTextClass = 'text-[#e8eff8]',
): React.ReactNode[] {
  const tokenRe =
    /("[^"\n]+"|“[^”\n]+”|‘[^’\n]+’|\*\*[^*\n]+\*\*|\*(?!\s)[^*\n]+?(?<!\s)\*)/g;
  const nodes: React.ReactNode[] = [];
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = tokenRe.exec(segment)) !== null) {
    if (match.index > lastIdx) {
      nodes.push(
        <React.Fragment key={`a-${keyIdx}`}>
          {renderWithHighlights(
            segment.slice(lastIdx, match.index),
            highlightQuery,
            baseTextClass,
            `a-${keyIdx}`,
          )}
        </React.Fragment>,
      );
      keyIdx++;
    }
    const tok = match[0];
    if (tok.startsWith('**') && tok.endsWith('**') && tok.length > 4) {
      nodes.push(
        <React.Fragment key={`b-${keyIdx}`}>
          {renderWithHighlights(
            tok.slice(2, -2),
            highlightQuery,
            'font-semibold text-slate-100',
            `b-${keyIdx}`,
          )}
        </React.Fragment>,
      );
    } else if (tok.startsWith('*') && tok.endsWith('*') && tok.length > 2) {
      nodes.push(
        <React.Fragment key={`i-${keyIdx}`}>
          {renderWithHighlights(
            tok.slice(1, -1),
            highlightQuery,
            'italic text-sky-200/90',
            `i-${keyIdx}`,
          )}
        </React.Fragment>,
      );
    } else {
      nodes.push(
        <React.Fragment key={`d-${keyIdx}`}>
          {renderWithHighlights(
            tok,
            highlightQuery,
            'font-medium text-emerald-300',
            `d-${keyIdx}`,
          )}
        </React.Fragment>,
      );
    }
    keyIdx++;
    lastIdx = tokenRe.lastIndex;
  }

  if (lastIdx < segment.length) {
    const rest = segment.slice(lastIdx);
    if (softenTrailing && !highlightQuery && rest.length > 4) {
      const tipLen = Math.min(6, rest.length);
      const midLen = Math.min(8, Math.max(0, rest.length - tipLen));
      const softLen = Math.min(14, Math.max(0, rest.length - tipLen - midLen));
      const headEnd = rest.length - tipLen - midLen - softLen;
      const softEnd = headEnd + softLen;
      const midEnd = softEnd + midLen;

      if (headEnd > 0) {
        nodes.push(
          <span
            key={`r-${keyIdx}-head`}
            className={`${baseTextClass} transition-colors duration-500 ease-out`}
          >
            {rest.slice(0, headEnd)}
          </span>,
        );
      }
      if (softLen > 0) {
        nodes.push(
          <span
            key={`r-${keyIdx}-soft`}
            className="text-[#e8eff8]/80 transition-colors duration-500 ease-out"
          >
            {rest.slice(headEnd, softEnd)}
          </span>,
        );
      }
      if (midLen > 0) {
        nodes.push(
          <span
            key={`r-${keyIdx}-mid`}
            className="text-[#e8eff8]/65 transition-colors duration-500 ease-out"
          >
            {rest.slice(softEnd, midEnd)}
          </span>,
        );
      }
      nodes.push(
        <span
          key={`r-${keyIdx}-tip`}
          className="text-[#e8eff8]/45 transition-colors duration-500 ease-out"
        >
          {rest.slice(midEnd)}
        </span>,
      );
    } else {
      nodes.push(
        <React.Fragment key={`r-${keyIdx}`}>
          {renderWithHighlights(
            rest,
            highlightQuery,
            `${baseTextClass} transition-colors duration-500 ease-out`,
            `r-${keyIdx}`,
          )}
        </React.Fragment>,
      );
    }
  }

  return nodes;
}

type ProseBlock =
  | {
      kind: 'paragraph';
      text: string;
      initialMetaDepth: number;
    }
  | {
      kind: 'hud_card';
      text: string;
    }
  | {
      kind: 'wave_mind';
      text: string;
      unclosed?: boolean;
    }
  | {
      kind: 'wave_parallel';
      text: string;
      unclosed?: boolean;
    }
  | {
      kind: 'fate_ui';
      text: string;
      unclosed?: boolean;
    };

const STRAY_PARALLEL_OR_MIND_TAG_RE =
  /(?:<|&lt;|＜)\s*\/?\s*(?:parallel[\s_-]*world|wave[\s_-]*parallel|wave[\s_-]*mind)\b[^>&＞]*?(?:>|&gt;|＞)/gi;

/**
 * Extracts <wave_mind>...</wave_mind> inner-thought cards and <wave_parallel>/<parallel_world>
 * off-stage parallel-world cards cleanly before paragraph splitting, keeping multi-paragraph
 * content grouped inside a single collapsible card and guaranteeing no raw tag leaks into prose.
 */
const MIND_OR_PARALLEL_ENTRY_LINE_RE =
  /^\s*(?:[-*•>]\s*)?(?:#{1,4}\s*)?(?:\*\*[^*\n]{1,90}\*\*|\*[^*\n]{2,}\*$)/;

function findUnclosedSpecialBlockEnd(
  candidate: string,
  kind: 'wave_mind' | 'wave_parallel' | 'fate_ui',
  isStreaming: boolean,
): number {
  if (kind === 'fate_ui') {
    const parallelMatch = /(?:^|\n)[ \t]*(?:\*{0,2}\[\s*(?:Thế\s*giới\s*song\s*song|Sổ\s*tuyến\s*ẩn)[^\]]*\]|⛰️?\s*\[THÁI\s*SƠ|⚽?\s*\[EA\s*(?:SPORTS\s*)?FC\s*26|🎮\s*\[EIDOLON)/i.exec(
      candidate,
    );
    return parallelMatch ? parallelMatch.index : candidate.length;
  }

  // Split into non-empty paragraphs keeping their exact start/end offsets
  const paraRe = /[^\n]+(?:\n(?!\s*\n)[^\n]+)*/g;
  const paragraphs: Array<{ text: string; start: number; end: number }> = [];
  let pm: RegExpExecArray | null;
  while ((pm = paraRe.exec(candidate)) !== null) {
    paragraphs.push({
      text: pm[0],
      start: pm.index,
      end: pm.index + pm[0].length,
    });
  }

  if (paragraphs.length === 0) return candidate.length;

  if (kind === 'wave_mind') {
    let accumulatedLen = 0;
    let lastMindEnd = paragraphs[0].end;

    // Single unsplit block edge case: bold character thought lines followed immediately by long plain prose on next single newline
    if (paragraphs.length === 1 && paragraphs[0].text.length > 700) {
      const single = paragraphs[0].text;
      const lines = single.split('\n');
      let lineOffset = paragraphs[0].start;
      let sawMindHeader = false;
      for (let i = 0; i < lines.length; i += 1) {
        const line = lines[i];
        const trimmed = line.trim();
        const isHeaderOrThought = MIND_OR_PARALLEL_ENTRY_LINE_RE.test(trimmed);
        if (i === 0 && isHeaderOrThought) sawMindHeader = true;
        if (
          i > 0 &&
          sawMindHeader &&
          trimmed.length > 180 &&
          !isHeaderOrThought &&
          (!isStreaming || i < lines.length - 1)
        ) {
          return lineOffset;
        }
        if (isHeaderOrThought) sawMindHeader = true;
        lineOffset += line.length + 1;
      }
    }

    for (let i = 0; i < paragraphs.length; i += 1) {
      const p = paragraphs[i];
      const trimmed = p.text.trim();
      const firstLine = trimmed.split('\n')[0]?.trim() || '';
      const looksLikeMindEntry =
        MIND_OR_PARALLEL_ENTRY_LINE_RE.test(firstLine) ||
        trimmed
          .split('\n')
          .every((ln) => !ln.trim() || MIND_OR_PARALLEL_ENTRY_LINE_RE.test(ln.trim()));

      if (i === 0) {
        if (!isStreaming && trimmed.length > 650 && !looksLikeMindEntry) {
          return p.start;
        }
        accumulatedLen += trimmed.length;
        lastMindEnd = p.end;
        continue;
      }

      const hasDialogue = /[“”"«»]/.test(trimmed);
      const isClearlyMainProse =
        !looksLikeMindEntry &&
        (trimmed.length > 130 || hasDialogue || accumulatedLen > 520 || !isStreaming);

      if (isClearlyMainProse || accumulatedLen + trimmed.length > 1400) {
        return p.start;
      }

      accumulatedLen += trimmed.length;
      lastMindEnd = p.end;
    }
    return isStreaming ? candidate.length : lastMindEnd;
  }

  // wave_parallel: keep structured bold header / parallel blocks, stop before obvious non-parallel main narrative when not streaming at tail
  if (!isStreaming) {
    let lastParallelEnd = paragraphs[0].end;
    let totalParallelChars = 0;
    for (let i = 0; i < paragraphs.length; i += 1) {
      const p = paragraphs[i];
      const trimmed = p.text.trim();
      const firstLine = trimmed.split('\n')[0]?.trim() || '';
      const hasHeader = MIND_OR_PARALLEL_ENTRY_LINE_RE.test(firstLine);
      if (i >= 4 && !hasHeader && totalParallelChars > 900) {
        return p.start;
      }
      totalParallelChars += trimmed.length;
      lastParallelEnd = p.end;
    }
    return lastParallelEnd;
  }

  return candidate.length;
}

const HUD_EMOJI_LINE_RE =
  /^(?:⚽|🏟️|📅|⭐|⚡|🔥|💎|🌐|👔|💰|📊|❤️|🏠|🤝|📍|🕒|🏆|🎯|📈|👥|💵|🎮|🛡️|⚔️|🎒|📌|📋|🧬|💫|✍️?|💬|👤|🏢|📝|📖|🏅|🏷️?|🎭|💡|⛰️|⏳|🏛️|🧘|💠|🌿|🌟|📜|🥋|🎲|🔒|⏰|━)/u;

const HUD_TITLE_LINE_RE =
  /^(?:(?:⚽|✍️?|⛰️|🎮|📊|📋)\s*)?\[(?:THÁI\s*SƠ\s*LINH\s*GIỚI[^\]]*|EA\s*(?:SPORTS\s*)?FC\s*26[^\]]*HUD|KHỞI\s*ĐIỂM[^\]]*HUD|[^\]]*(?:TU\s*TIÊN\s*VRMMO\s*HUD|PLAYER\s+CAREER\s+HUD|HỒ\s+SƠ\s+TÁC\s+GIẢ|STATUS\s+HUD|BẢNG\s+TRẠNG\s+THÁI|THÔNG\s+TIN\s+HIỆN\s+TẠI)[^\]]*)\]/i;

const HUD_DIVIDER_RE = /^\s*[━─═]{3,}\s*$/;

const PROSE_PARALLEL_HEADER_RE =
  /^\s*(?:#{1,6}\s*)?(?:[*_~`>\s]*)(?:[\p{Extended_Pictographic}\uFE0F\s]*)?(?:(?:\*{1,2})?\[\s*(?:Thế\s*giới\s*song\s*song|Sổ\s*tuyến\s*ẩn)(?:\s*[^\]]{0,36})?\s*\](?:\*{1,2})?|(?:\*{1,2}|#{1,4}\s*)\s*(?:Thế\s*giới\s*song\s*song|Sổ\s*tuyến\s*ẩn)(?:\*{1,2})?)\s*[:：\-–—]?\s*(.*)$/iu;

const PROSE_PARALLEL_BOUNDARY_RE =
  /^\s*(?:(?:🎮|⚽|📊|🏢|📋|🧭|🗓️|⛰️|✍️?|🌐|🌌|🔮|🧬|💼)\s*\[|\[\s*(?:EIDOLON|KAIRO|EA\s*SPORTS|THÁI\s*SƠ|KHỞI\s*ĐIỂM|REAL\s*WORLD|HOÀNG\s*THIÊN|MINH\s*KÍNH|TRÙNG\s*SÀO|TYCOON|KHÁC\s*BIỆT|BẢNG\s*TRẠNG\s*THÁI|HUD|Gợi\s*ý|Lựa\s*chọn)\b|<\/?(?:mvu_state|UpdateVariable|JSONPatch|lk_choices|wave_mind|wave_parallel|parallel_world|inner_thought|visual_memory|story_image_prompts)\b)/iu;

const PROSE_DIVIDER_ONLY_RE = /^\s*(?:[-*_]{3,}|═{3,}|─{3,}|━{3,})\s*$/;

function cleanProseParallelBody(rawBody: string): string {
  const lines = String(rawBody || '').split(/\r?\n/);
  const cleaned: string[] = [];
  for (let i = 0; i < lines.length; i += 1) {
    const trimmed = lines[i].trim();
    if (cleaned.length === 0) {
      if (!trimmed || PROSE_DIVIDER_ONLY_RE.test(trimmed)) continue;
      const redundantHeader = PROSE_PARALLEL_HEADER_RE.exec(lines[i]);
      if (redundantHeader) {
        const inlineRest = (redundantHeader[1] || '').trim();
        if (inlineRest) cleaned.push(inlineRest);
        continue;
      }
    }
    cleaned.push(lines[i]);
  }
  while (
    cleaned.length > 0 &&
    (!cleaned[cleaned.length - 1].trim() ||
      PROSE_DIVIDER_ONLY_RE.test(cleaned[cleaned.length - 1].trim()))
  ) {
    cleaned.pop();
  }
  return cleaned.join('\n').trim();
}

function isHudStatusParagraph(part: string): boolean {
  const trimmed = part.trim();
  if (!trimmed) return false;
  if (PROSE_PARALLEL_HEADER_RE.test(trimmed.split('\n')[0] || '')) {
    return false;
  }
  if (
    /⛰️?\s*\[THÁI\s*SƠ\s*LINH\s*GIỚI[^\]]*HUD\]/i.test(trimmed) ||
    /⚽?\s*\[EA\s*(?:SPORTS\s*)?FC\s*26\s*[·|]\s*PLAYER\s*CAREER\s*HUD\]/i.test(
      trimmed,
    ) ||
    /✍️?\s*\[KHỞI\s*ĐIỂM\s*[·|]\s*HỒ\s*SƠ\s+TÁC\s*GIẢ\s*&\s*SÁNG\s*TÁC\s*HUD\]/i.test(
      trimmed,
    )
  ) {
    return true;
  }
  const lines = trimmed
    .split('\n')
    .map((ln) => ln.trim())
    .filter(Boolean);
  if (lines.length < 4) return false;
  const hudLineCount = lines.filter(
    (ln) => HUD_EMOJI_LINE_RE.test(ln) || HUD_TITLE_LINE_RE.test(ln),
  ).length;
  return hudLineCount >= 4 && hudLineCount / lines.length >= 0.6;
}

function buildProseHudSummary(lines: string[]): { title: string; summary: string } {
  const nonDivider = lines.map((l) => l.trim()).filter((l) => l && !HUD_DIVIDER_RE.test(l));
  const joined = nonDivider.join('\n');
  const isXianxiaHud =
    /THÁI\s*SƠ\s*LINH\s*GIỚI|TU\s*TIÊN\s*VRMMO/i.test(joined) ||
    (/Cảnh\s*giới\s*[:：]/i.test(joined) && /Linh\s*lực|Linh\s*thạch|Tứ\s*Căn\s*Cơ/i.test(joined));

  if (isXianxiaHud) {
    const realmMatch = /Cảnh\s*giới\s*[:：]\s*([^|\n]+)/i.exec(joined);
    const manaMatch = /Linh\s*lực\s*[:：]?\s*(\d+\s*\/\s*\d+)/i.exec(joined);
    const stonesMatch = /Linh\s*thạch\s*[:：]\s*([^|\n]+)/i.exec(joined);
    const parts = [
      realmMatch ? realmMatch[1].trim() : '',
      manaMatch ? `Linh lực ${manaMatch[1].replace(/\s+/g, '')}` : '',
      stonesMatch ? stonesMatch[1].trim() : '',
    ].filter(Boolean);
    return {
      title: '⛰️ Bảng Trạng Thái & HUD Tu Tiên',
      summary: parts.join(' · '),
    };
  }

  const headerLine = nonDivider.find((ln) => HUD_TITLE_LINE_RE.test(ln));
  const title = headerLine
    ? headerLine.replace(/[*_[\]]/g, '').replace(/\s+/g, ' ').trim()
    : '📊 Bảng Trạng Thái & HUD';
  const snippets: string[] = [];
  for (const ln of nonDivider) {
    if (ln === headerLine) continue;
    const cleaned = ln
      .replace(/^[\p{Extended_Pictographic}\uFE0F\s]+/u, '')
      .split('|')[0]
      .trim();
    if (!cleaned || cleaned.length < 3) continue;
    snippets.push(cleaned);
    if (snippets.length >= 2) break;
  }
  return { title, summary: snippets.join(' · ') };
}

function stripResidualFenceWrappers(raw: string, isStreaming = false): string {
  let out = String(raw || '')
    .replace(/\r\n/g, '\n')
    .replace(
      /(^|\n)[ \t]*```(?:markdown|md|text|txt|plaintext|plain|hud|status)?[ \t]*\n([\s\S]*?)\n[ \t]*```[ \t]*(?=\n|$)/gi,
      '$1$2',
    )
    .replace(
      /(^|\n)[ \t]*```(?:markdown|md|text|txt|plaintext|plain|hud|status)?[ \t]*(?=\n|$)/gi,
      '$1',
    )
    .replace(
      /(^|\n)[ \t]*```(?:markdown|md|text|txt|plaintext|plain|hud|status)[ \t]+/gi,
      '$1',
    )
    .replace(/[ \t]*```[ \t]*(?=\n|$)/g, '');

  if (isStreaming) {
    out = out.replace(/(^|\n)[ \t]*`{1,3}(?:[a-zA-Z]{0,12})?[ \t]*$/, '$1');
  }
  return out;
}

/**
 * Extracts <wave_mind>...</wave_mind> inner-thought cards and <wave_parallel>/<parallel_world>
 * off-stage parallel-world cards cleanly before paragraph splitting, keeping multi-paragraph
 * content grouped inside a single collapsible card and guaranteeing no raw tag leaks into prose.
 */
function parseProseBlocks(
  rawText: string,
  isStreaming = false,
  prevFootballOvr?: number,
  knownFootballOvr?: number,
  showRawTags = false,
): ProseBlock[] {
  const mvuSafeInput = showRawTags
    ? stripHiddenSceneAuditTags(String(rawText || ''), { isStreaming })
    : stripHiddenMvuTags(String(rawText || ''), { isStreaming });
  const hudSafeInput = isStreaming
    ? mvuSafeInput
    : normalizeFootballLevelUpHud(mvuSafeInput, prevFootballOvr, {
        knownSyncedOvr: knownFootballOvr,
      }).text;
  const unfencedInput = stripResidualFenceWrappers(hudSafeInput, isStreaming);
  const fateCleanInput = showRawTags
    ? unfencedInput
    : sanitizeFateUiSpeakerTokens(unfencedInput, { isStreaming });
  const normalizedInput = fateCleanInput
    .replace(
      /(?:`+|\*\*|__)\s*(?:<|&lt;|＜)\s*(\/?)\s*(?:parallel[\s_-]*world|wave[\s_-]*parallel)\b[^>&＞]*?(?:>|&gt;|＞)\s*(?:`+|\*\*|__)/gi,
      (_m, slash: string) => (slash ? '</wave_parallel>' : '<wave_parallel>'),
    )
    .replace(
      /(?:<|&lt;|＜)\s*(\/?)\s*(?:parallel[\s_-]*world|wave[\s_-]*parallel)\b[^>&＞]*?(?:>|&gt;|＞)/gi,
      (_m, slash: string) => (slash ? '</wave_parallel>' : '<wave_parallel>'),
    )
    .replace(
      /(?:`+|\*\*|__)?\s*(?:<|&lt;|＜)\s*(\/?)\s*wave[\s_-]*mind\b[^>&＞]*?(?:>|&gt;|＞)\s*(?:`+|\*\*|__)?/gi,
      (_m, slash: string) => (slash ? '</wave_mind>' : '<wave_mind>'),
    )
    .replace(/(?:<wave_parallel>\s*){2,}/gi, '<wave_parallel>\n')
    .replace(/(?:\s*<\/wave_parallel>){2,}/gi, '\n</wave_parallel>')
    .replace(/(?:<wave_mind>\s*){2,}/gi, '<wave_mind>\n')
    .replace(/(?:\s*<\/wave_mind>){2,}/gi, '\n</wave_mind>');

  if (!normalizedInput.trim()) return [];

  const blocks: ProseBlock[] = [];
  let depth = 0;

  const pushPlainParagraphChunk = (subChunk: string) => {
    const rawParts = subChunk
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);
    for (const part of rawParts) {
      if (isHudStatusParagraph(part)) {
        blocks.push({ kind: 'hud_card', text: part });
        continue;
      }
      const initialMetaDepth = depth;
      const lines = part.split('\n');
      for (const ln of lines) {
        depth = updateMetaBlockDepth(ln, depth).nextDepth;
      }
      blocks.push({ kind: 'paragraph', text: part, initialMetaDepth });
    }
  };

  const pushPlainWithStandaloneContainers = (subChunk: string) => {
    if (showRawTags || !subChunk.includes(':::')) {
      pushPlainParagraphChunk(subChunk);
      return;
    }

    const lines = subChunk.split('\n');
    let plainBuf: string[] = [];
    let containerType = '';
    let containerLines: string[] = [];
    let inContainer = false;

    const openRe =
      /^[ \t]*(?:`+|\*\*|__)?:::([a-zA-Z0-9_-]+)(?:[ \t]+(.*?))?(?:`+|\*\*|__)?[ \t]*$/;
    const closeRe = /^[ \t]*(?:`+|\*\*|__)?:::[ \t]*$/;

    const flushPlain = () => {
      const joined = plainBuf.join('\n').trim();
      plainBuf = [];
      if (joined) pushPlainParagraphChunk(joined);
    };

    const flushContainer = (unclosed: boolean) => {
      if (!inContainer) return;
      const body = containerLines.join('\n').trim();
      const type = containerType || 'card';
      inContainer = false;
      containerType = '';
      containerLines = [];
      if (body || unclosed) {
        blocks.push({
          kind: 'fate_ui',
          text: `:::${type}\n${body}${unclosed ? '' : '\n:::'}`,
          unclosed,
        });
      }
    };

    for (const line of lines) {
      const openMatch = openRe.exec(line);
      if (openMatch) {
        flushPlain();
        if (inContainer) flushContainer(false);
        const type = openMatch[1];
        const inlineRest = (openMatch[2] || '').trim();
        if (inlineRest && /[ \t]*:::[ \t]*$/.test(inlineRest)) {
          const singleBody = inlineRest.replace(/[ \t]*:::[ \t]*$/, '').trim();
          if (singleBody) {
            blocks.push({
              kind: 'fate_ui',
              text: `:::${type}\n${singleBody}\n:::`,
              unclosed: false,
            });
          }
          continue;
        }
        inContainer = true;
        containerType = type;
        if (inlineRest) containerLines.push(inlineRest);
        continue;
      }

      if (inContainer) {
        if (closeRe.test(line)) {
          flushContainer(false);
          continue;
        }
        if (PROSE_PARALLEL_BOUNDARY_RE.test(line)) {
          flushContainer(false);
          plainBuf.push(line);
          continue;
        }
        containerLines.push(line);
        continue;
      }

      plainBuf.push(line);
    }

    if (inContainer) {
      flushContainer(isStreaming);
    }
    flushPlain();
  };

  const pushProseChunk = (chunk: string) => {
    const cleanedChunk = chunk.replace(STRAY_PARALLEL_OR_MIND_TAG_RE, '');
    if (!showRawTags && /(?:Thế\s*giới\s*song\s*song|Sổ\s*tuyến\s*ẩn)/i.test(cleanedChunk)) {
      const lines = cleanedChunk.split('\n');
      let plainBuf: string[] = [];
      let parallelBuf: string[] = [];
      let inParallel = false;

      const flushPlainBuf = () => {
        const joined = plainBuf.join('\n').trim();
        plainBuf = [];
        if (joined) pushPlainWithStandaloneContainers(joined);
      };

      const flushParallelBuf = () => {
        if (!inParallel) return;
        const body = cleanProseParallelBody(parallelBuf.join('\n'));
        inParallel = false;
        parallelBuf = [];
        if (body) {
          blocks.push({
            kind: 'wave_parallel',
            text: body,
            unclosed: isStreaming,
          });
        }
      };

      for (let i = 0; i < lines.length; i += 1) {
        const line = lines[i];
        const headerMatch = PROSE_PARALLEL_HEADER_RE.exec(line);
        if (headerMatch) {
          flushPlainBuf();
          flushParallelBuf();
          inParallel = true;
          const inlineRest = (headerMatch[1] || '').trim();
          if (inlineRest) parallelBuf.push(inlineRest);
          continue;
        }
        if (inParallel) {
          if (PROSE_PARALLEL_BOUNDARY_RE.test(line) || /^[ \t]*:::[a-zA-Z0-9_-]+/.test(line)) {
            flushParallelBuf();
            plainBuf.push(line);
            continue;
          }
          if (PROSE_DIVIDER_ONLY_RE.test(line)) {
            let probe = i + 1;
            while (probe < lines.length && !lines[probe].trim()) probe += 1;
            const nextLine = probe < lines.length ? lines[probe] : '';
            if (!nextLine || PROSE_PARALLEL_BOUNDARY_RE.test(nextLine)) {
              flushParallelBuf();
            }
            continue;
          }
          parallelBuf.push(line);
          continue;
        }
        plainBuf.push(line);
      }
      flushParallelBuf();
      flushPlainBuf();
      return;
    }

    pushPlainWithStandaloneContainers(cleanedChunk);
  };

  const openTagRe =
    /<(wave_mind|wave_parallel|parallel_world|parallel-world|fate_ui)\b[^>]*>/gi;
  const anyBoundaryOpenRe =
    /<(?:wave_mind|wave_parallel|parallel_world|parallel-world|fate_ui|lk_choices|mvu_state|UpdateVariable|story_image_prompts|visual_memory)\b[^>]*>/gi;

  let cursor = 0;
  let openMatch: RegExpExecArray | null;

  while (cursor < normalizedInput.length) {
    openTagRe.lastIndex = cursor;
    openMatch = openTagRe.exec(normalizedInput);
    if (!openMatch) break;

    if (openMatch.index > cursor) {
      pushProseChunk(normalizedInput.slice(cursor, openMatch.index));
    }

    const rawTag = openMatch[1].toLowerCase();
    const openEnd = openMatch.index + openMatch[0].length;
    const blockKind: 'wave_mind' | 'wave_parallel' | 'fate_ui' =
      rawTag === 'wave_mind'
        ? 'wave_mind'
        : rawTag === 'fate_ui'
          ? 'fate_ui'
          : 'wave_parallel';

    const closeRe = new RegExp(`</${rawTag}\\s*>`, 'gi');
    closeRe.lastIndex = openEnd;
    const closeMatch = closeRe.exec(normalizedInput);

    anyBoundaryOpenRe.lastIndex = openEnd;
    const nextOpenMatch = anyBoundaryOpenRe.exec(normalizedInput);

    const hasValidCloseBeforeNextOpen =
      Boolean(closeMatch) &&
      (!nextOpenMatch || closeMatch!.index < nextOpenMatch.index);

    let rawInner = '';
    let unclosed = false;
    let nextCursor = openEnd;

    if (hasValidCloseBeforeNextOpen && closeMatch) {
      rawInner = normalizedInput.slice(openEnd, closeMatch.index);
      nextCursor = closeMatch.index + closeMatch[0].length;
    } else {
      unclosed = true;
      const boundaryEnd = nextOpenMatch
        ? nextOpenMatch.index
        : normalizedInput.length;
      const candidateSlice = normalizedInput.slice(openEnd, boundaryEnd);
      const boundedEnd = findUnclosedSpecialBlockEnd(
        candidateSlice,
        blockKind,
        isStreaming && boundaryEnd === normalizedInput.length,
      );
      rawInner = candidateSlice.slice(0, boundedEnd);
      nextCursor = openEnd + boundedEnd;
    }

    const rawInnerClean = rawInner
      .replace(STRAY_PARALLEL_OR_MIND_TAG_RE, '')
      .replace(
        unclosed ? /<\/?(?:[a-zA-Z_][a-zA-Z0-9_\s="-]{0,48})?$/ : /$^/,
        '',
      )
      .trim();
    const inner =
      blockKind === 'wave_parallel'
        ? cleanProseParallelBody(rawInnerClean)
        : rawInnerClean;

    if (inner || unclosed) {
      blocks.push({
        kind: blockKind,
        text: inner,
        unclosed,
      });
    }
    cursor = Math.max(openEnd, nextCursor);
  }

  if (cursor < normalizedInput.length) {
    pushProseChunk(normalizedInput.slice(cursor));
  }

  return blocks;
}

function extractWaveMindNames(content: string): string[] {
  const names: string[] = [];
  const seen = new Set<string>();
  const boldRe = /\*\*([^*\n]{1,42})\*\*/g;
  let m: RegExpExecArray | null;
  while ((m = boldRe.exec(content)) !== null) {
    const clean = m[1].replace(/[:：]\s*$/, '').trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    names.push(clean);
  }
  return names.slice(0, 4);
}

interface WaveMindCardProps {
  content: string;
  unclosed?: boolean;
  highlightQuery?: string;
  isActiveStreaming?: boolean;
}

const WaveMindCard = memo(function WaveMindCard({
  content,
  unclosed = false,
  highlightQuery,
  isActiveStreaming = false,
}: WaveMindCardProps) {
  const [manualExpanded, setManualExpanded] = useState(false);

  const hasSearchMatch = useMemo(() => {
    if (!highlightQuery || !highlightQuery.trim()) return false;
    return findMatchRanges(content, highlightQuery).length > 0;
  }, [content, highlightQuery]);

  const isExpanded = manualExpanded || hasSearchMatch;

  const characterNames = useMemo(
    () => extractWaveMindNames(content),
    [content],
  );

  const entries = useMemo(
    () =>
      content
        .split(/\n{1,}/)
        .map((line) => line.trim())
        .filter(Boolean),
    [content],
  );

  return (
    <div className="my-2 overflow-hidden rounded-xl border border-violet-400/20 bg-violet-950/25 shadow-sm">
      <button
        type="button"
        onClick={() => setManualExpanded((prev) => !prev)}
        aria-expanded={isExpanded}
        className="flex min-h-[44px] w-full items-center justify-between gap-2 px-3.5 py-2 text-left transition-colors hover:bg-violet-400/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/50"
      >
        <div className="flex min-w-0 items-center gap-2">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-violet-300" />
          <span className="text-xs font-semibold tracking-wide text-violet-200 whitespace-nowrap">
            Tiếng lòng
          </span>
          {characterNames.length > 0 && (
            <span className="truncate text-xs text-violet-300/80">
              · {characterNames.join(', ')}
            </span>
          )}
          {unclosed && isActiveStreaming && (
            <span className="text-[11px] italic text-violet-300/70">
              (đang viết...)
            </span>
          )}
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-violet-300/80">
          <span>{isExpanded ? 'Thu gọn' : 'Xem'}</span>
          {isExpanded ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </span>
      </button>

      {isExpanded && (
        <div className="space-y-2 border-t border-violet-400/15 bg-[#0e1322]/55 px-3.5 py-2.5 text-[14px] leading-[1.7] text-slate-200">
          {entries.length > 0 ? (
            entries.map((entry, i) => (
              <p
                key={i}
                className="border-l-2 border-violet-400/35 pl-2.5 whitespace-pre-wrap break-words [overflow-wrap:anywhere] min-w-0 max-w-full"
              >
                {renderStyledRuns(
                  entry,
                  highlightQuery,
                  false,
                  'text-violet-100/90',
                )}
              </p>
            ))
          ) : (
            <p className="text-xs italic text-violet-300/70">
              Đang tải nội tâm nhân vật...
            </p>
          )}
        </div>
      )}
    </div>
  );
});

const PARALLEL_HEADER_LINE_RE =
  /^(?:#{1,4}\s*)?\*\*([^*\n]{2,140})\*\*\s*[:：]?$/;

function extractParallelPreviewHeaders(content: string): string[] {
  const headers: string[] = [];
  const seen = new Set<string>();
  const lines = content.split(/\n+/).map((l) => l.trim());
  for (const line of lines) {
    const boldMatch = PARALLEL_HEADER_LINE_RE.exec(line);
    if (!boldMatch) continue;
    const raw = boldMatch[1].trim();
    if (!raw) continue;
    // Prefer the leading "Nhân vật｜Địa điểm" portion for compact mobile preview
    const segments = raw.split(/[｜|]/).map((s) => s.trim()).filter(Boolean);
    const label = segments.length >= 2 ? `${segments[0]} · ${segments[1]}` : raw;
    const key = label.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    headers.push(label);
    if (headers.length >= 3) break;
  }
  return headers;
}

interface WaveParallelCardProps {
  content: string;
  unclosed?: boolean;
  highlightQuery?: string;
  isActiveStreaming?: boolean;
}

const WaveParallelCard = memo(function WaveParallelCard({
  content,
  unclosed = false,
  highlightQuery,
  isActiveStreaming = false,
}: WaveParallelCardProps) {
  const [manualExpanded, setManualExpanded] = useState(false);

  const hasSearchMatch = useMemo(() => {
    if (!highlightQuery || !highlightQuery.trim()) return false;
    return findMatchRanges(content, highlightQuery).length > 0;
  }, [content, highlightQuery]);

  const isExpanded = manualExpanded || hasSearchMatch;

  const previewHeaders = useMemo(
    () => extractParallelPreviewHeaders(content),
    [content],
  );

  const paragraphs = useMemo(
    () =>
      content
        .split(/\n{1,}/)
        .map((line) => line.trim())
        .filter(Boolean),
    [content],
  );

  return (
    <div className="my-2.5 overflow-hidden rounded-xl border border-cyan-400/20 bg-cyan-950/20 shadow-sm">
      <button
        type="button"
        onClick={() => setManualExpanded((prev) => !prev)}
        aria-expanded={isExpanded}
        className="flex min-h-[44px] w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left transition-colors hover:bg-cyan-400/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/50"
      >
        <div className="flex min-w-0 items-center gap-2">
          <Globe className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
          <span className="text-xs font-semibold tracking-wide text-cyan-200 whitespace-nowrap">
            [Thế giới song song]
          </span>
          {previewHeaders.length > 0 ? (
            <span className="truncate text-xs text-cyan-300/80">
              · {previewHeaders.join(' / ')}
            </span>
          ) : paragraphs.length > 0 ? (
            <span className="truncate text-xs text-cyan-300/75">
              · {paragraphs.length} diễn biến
            </span>
          ) : null}
          {unclosed && isActiveStreaming && (
            <span className="text-[11px] italic text-cyan-300/70 whitespace-nowrap">
              (đang viết...)
            </span>
          )}
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-cyan-300/80">
          <span>{isExpanded ? 'Thu gọn' : 'Xem'}</span>
          {isExpanded ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </span>
      </button>

      {isExpanded && (
        <div className="space-y-2.5 border-t border-cyan-400/15 bg-[#0c1421]/65 px-3.5 py-3 text-[14.5px] leading-[1.75] text-slate-200">
          {paragraphs.length > 0 ? (
            paragraphs.map((line, i) => {
              const headerMatch = PARALLEL_HEADER_LINE_RE.exec(line);
              if (headerMatch) {
                return (
                  <div
                    key={i}
                    className={`${
                      i > 0 ? 'mt-3 pt-2.5 border-t border-cyan-400/12' : ''
                    } flex items-center gap-1.5 text-[13px] font-semibold text-cyan-200`}
                  >
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400/80" />
                    <span>
                      {renderWithHighlights(
                        headerMatch[1].trim(),
                        highlightQuery,
                        'text-cyan-200',
                        `pw-h-${i}`,
                      )}
                    </span>
                  </div>
                );
              }
              return (
                <p
                  key={i}
                  className="whitespace-pre-wrap break-words [overflow-wrap:anywhere] min-w-0 max-w-full text-slate-200/95"
                >
                  {renderStyledRuns(
                    line,
                    highlightQuery,
                    false,
                    'text-slate-200/95',
                  )}
                </p>
              );
            })
          ) : (
            <p className="text-xs italic text-cyan-300/70">
              Đang tải diễn biến ngoài sân khấu...
            </p>
          )}
        </div>
      )}
    </div>
  );
});

interface MemoParagraphProps {
  part: string;
  initialMetaDepth: number;
  idx: number;
  highlightQuery?: string;
  isActiveStreaming?: boolean;
  knownCharacterKeys?: Set<string>;
  mcNameKey?: string;
  onCharacterClick?: (characterName: string) => void;
}

const MemoParagraph = memo(function MemoParagraph({
  part,
  initialMetaDepth,
  idx,
  highlightQuery,
  isActiveStreaming = false,
  knownCharacterKeys,
  mcNameKey,
  onCharacterClick,
}: MemoParagraphProps) {
  const isThought =
    /^(\[\s*(suy nghĩ|nghĩ thầm|nội tâm)[^\]]*\]|\(\s*(suy nghĩ|nghĩ thầm|nội tâm)[^)]*\))/i.test(
      part,
    );

  // Standalone single-asterisk italic inner thought paragraph (*...*) from "Tiếng lòng Hòa vào chính văn"
  const isStandaloneItalicThought = useMemo(() => {
    const trimmed = part.trim();
    if (trimmed.length < 4) return false;
    if (!trimmed.startsWith('*') || !trimmed.endsWith('*')) return false;
    if (trimmed.startsWith('**') || trimmed.endsWith('**')) return false;
    const inner = trimmed.slice(1, -1);
    return !inner.includes('*');
  }, [part]);

  const lines = useMemo(() => part.split(/\r?\n/), [part]);

  const renderedContent = useMemo(() => {
    if (isThought) {
      return renderWithHighlights(
        part,
        highlightQuery,
        'italic text-sky-300',
        `th-${idx}`,
      );
    }

    if (isStandaloneItalicThought) {
      const inner = part.trim().slice(1, -1).trim();
      return renderWithHighlights(
        inner,
        highlightQuery,
        'italic text-sky-200/90',
        `it-${idx}`,
      );
    }

    let depth = initialMetaDepth;
    return lines.map((line, lineIdx) => {
      const isLastLine = lineIdx === lines.length - 1;
      const { insideMeta, nextDepth } = updateMetaBlockDepth(line, depth);
      depth = nextDepth;
      const soften = isActiveStreaming && isLastLine && !insideMeta;

      const speakerMatch = !insideMeta
        ? extractSpeakerPrefixFromLine(line, knownCharacterKeys)
        : null;

      return (
        <React.Fragment key={`ln-${idx}-${lineIdx}`}>
          {lineIdx > 0 && '\n'}
          {speakerMatch ? (
            <>
              {speakerMatch.leadingPrefix && (
                <span className="text-slate-400">
                  {speakerMatch.leadingPrefix}
                </span>
              )}
              <CharacterNameBadge
                name={speakerMatch.displayName}
                variant="prose"
                isMc={
                  Boolean(mcNameKey) &&
                  normalizeCharacterKey(speakerMatch.displayName) === mcNameKey
                }
                highlightQuery={highlightQuery}
                onClick={
                  onCharacterClick
                    ? () => onCharacterClick(speakerMatch.displayName)
                    : undefined
                }
                className="mr-1"
              />
              {speakerMatch.stageNote && (
                <span className="italic text-slate-400">
                  {speakerMatch.stageNote}
                </span>
              )}
              {speakerMatch.hasColon && (
                <span className="mr-1 text-slate-400">:</span>
              )}
              {speakerMatch.remainder &&
                renderStyledRuns(
                  speakerMatch.remainder,
                  highlightQuery,
                  soften,
                )}
            </>
          ) : (
            renderStyledRuns(line, highlightQuery, soften)
          )}
        </React.Fragment>
      );
    });
  }, [
    highlightQuery,
    idx,
    initialMetaDepth,
    isActiveStreaming,
    isStandaloneItalicThought,
    isThought,
    knownCharacterKeys,
    lines,
    mcNameKey,
    onCharacterClick,
    part,
  ]);

  return (
    <p
      className={`whitespace-pre-wrap break-words [overflow-wrap:anywhere] min-w-0 max-w-full transition-opacity duration-700 ease-out ${
        isStandaloneItalicThought
          ? 'border-l-2 border-sky-400/30 pl-3 text-[15px]'
          : ''
      } ${isActiveStreaming ? 'stream-text-breathing' : 'opacity-100'}`}
    >
      {renderedContent}
      {isActiveStreaming && (
        <span
          aria-hidden="true"
          className="stream-caret ml-0.5 inline-block h-[1.05em] w-[2px] translate-y-[2px] bg-sky-400 align-baseline"
        />
      )}
    </p>
  );
});

interface HudStatusCardProps {
  content: string;
  highlightQuery?: string;
}

const HudStatusCard = memo(function HudStatusCard({
  content,
  highlightQuery,
}: HudStatusCardProps) {
  const [manualExpanded, setManualExpanded] = useState(false);

  const hasSearchMatch = useMemo(() => {
    if (!highlightQuery || !highlightQuery.trim()) return false;
    return findMatchRanges(content, highlightQuery).length > 0;
  }, [content, highlightQuery]);

  const isExpanded = manualExpanded || hasSearchMatch;

  const lines = useMemo(
    () =>
      content
        .split(/\r?\n/)
        .map((ln) => ln.trimEnd())
        .filter((ln) => ln.trim().length > 0 && !HUD_DIVIDER_RE.test(ln.trim())),
    [content],
  );

  const { title, summary } = useMemo(() => buildProseHudSummary(lines), [lines]);

  return (
    <div className="my-3 min-w-0 max-w-full overflow-hidden rounded-xl border border-emerald-400/20 bg-[#0d1626]/85 shadow-sm">
      <button
        type="button"
        onClick={() => setManualExpanded((prev) => !prev)}
        aria-expanded={isExpanded}
        className="flex min-h-[40px] w-full items-center justify-between gap-2 px-3 py-2 text-left transition-colors hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/50 sm:px-3.5"
      >
        <div className="min-w-0 flex-1 truncate text-xs">
          <span className="font-semibold text-emerald-300">{title}</span>
          {summary && (
            <span className="text-[11px] font-normal text-slate-300/85 tabular-nums">
              {' '}
              · {summary}
            </span>
          )}
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 text-[10.5px] font-normal text-slate-400">
          <span>[Chạm để mở / thu gọn]</span>
          {isExpanded ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </span>
      </button>

      {isExpanded && (
        <div className="space-y-1 min-w-0 max-w-full border-t border-emerald-400/15 bg-[#0a111f]/75 px-3 py-2.5 text-[12.5px] leading-[1.65] text-slate-200 tabular-nums sm:px-4 sm:py-3 sm:text-[13.5px]">
          {lines.map((line, i) => {
            const isTitle = HUD_TITLE_LINE_RE.test(line.trim());
            return (
              <div
                key={i}
                className={`min-w-0 max-w-full whitespace-pre-wrap break-words [overflow-wrap:anywhere] ${
                  isTitle
                    ? 'mb-1.5 border-b border-emerald-400/15 pb-1.5 text-[12px] font-bold tracking-wide text-emerald-300 sm:text-[13px]'
                    : 'text-slate-200/95'
                }`}
              >
                {renderStyledRuns(
                  line,
                  highlightQuery,
                  false,
                  isTitle ? 'text-emerald-300 font-semibold' : 'text-slate-200/95',
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
});

export const ProseRenderer = memo(function ProseRenderer({
  text,
  highlightQuery,
  isStreaming = false,
  showRawTags = false,
  emptyPlaceholder = '(Chưa có nội dung)',
  knownCharacterKeys,
  mcNameKey,
  prevFootballOvr,
  knownFootballOvr,
  onCharacterClick,
  openingSlot,
  middleSlot,
  endingSlot,
}: ProseRendererProps) {
  const blocks = useMemo<ProseBlock[]>(
    () =>
      parseProseBlocks(
        text,
        isStreaming,
        prevFootballOvr,
        knownFootballOvr,
        showRawTags,
      ),
    [text, isStreaming, prevFootballOvr, knownFootballOvr, showRawTags],
  );

  // Compute paragraph boundary closest to 50% of main prose paragraphs (excluding collapsible mind/parallel cards)
  const middleInsertAfterIdx = useMemo(() => {
    const proseIndices: number[] = [];
    blocks.forEach((b, i) => {
      if (b.kind === 'paragraph') proseIndices.push(i);
    });
    if (proseIndices.length === 0) return 0;
    if (proseIndices.length <= 2) return proseIndices[0];
    const totalLen = proseIndices.reduce(
      (sum, idx) => sum + blocks[idx].text.length,
      0,
    );
    const halfLen = totalLen / 2;
    let acc = 0;
    let bestIdx = proseIndices[Math.max(0, Math.floor(proseIndices.length / 2) - 1)];
    let bestDiff = Number.POSITIVE_INFINITY;
    for (let k = 0; k < proseIndices.length - 1; k += 1) {
      const idx = proseIndices[k];
      acc += blocks[idx].text.length;
      const diff = Math.abs(acc - halfLen);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestIdx = idx;
      }
    }
    return bestIdx;
  }, [blocks]);

  if (!blocks.length) {
    return (
      <div className="min-w-0 max-w-full space-y-3.5">
        {openingSlot}
        <p
          className={`text-sm text-slate-400 transition-opacity duration-700 ease-out ${
            isStreaming ? 'stream-text-breathing' : 'opacity-100'
          }`}
        >
          {emptyPlaceholder}
          {isStreaming && (
            <span
              aria-hidden="true"
              className="stream-caret ml-0.5 inline-block h-[1em] w-[2px] translate-y-[2px] bg-sky-400 align-baseline"
            />
          )}
        </p>
        {middleSlot}
        {endingSlot}
      </div>
    );
  }

  return (
    <div
      className={`min-w-0 max-w-full space-y-3.5 text-[15.5px] leading-[1.8] tracking-[0.006em] transition-opacity duration-700 ease-out ${
        isStreaming ? 'opacity-[0.88]' : 'opacity-100'
      }`}
    >
      {openingSlot}
      {blocks.map((block, idx) => (
        <React.Fragment key={`${block.kind}_${idx}`}>
          {block.kind === 'wave_mind' ? (
            <WaveMindCard
              content={block.text}
              unclosed={block.unclosed}
              highlightQuery={highlightQuery}
              isActiveStreaming={isStreaming && idx === blocks.length - 1}
            />
          ) : block.kind === 'wave_parallel' ? (
            <WaveParallelCard
              content={block.text}
              unclosed={block.unclosed}
              highlightQuery={highlightQuery}
              isActiveStreaming={isStreaming && idx === blocks.length - 1}
            />
          ) : block.kind === 'fate_ui' ? (
            <FateUiBlock content={block.text} unclosed={block.unclosed} />
          ) : block.kind === 'hud_card' ? (
            <HudStatusCard
              content={block.text}
              highlightQuery={highlightQuery}
            />
          ) : (
            <MemoParagraph
              part={block.text}
              initialMetaDepth={block.initialMetaDepth}
              idx={idx}
              highlightQuery={highlightQuery}
              isActiveStreaming={isStreaming && idx === blocks.length - 1}
              knownCharacterKeys={knownCharacterKeys}
              mcNameKey={mcNameKey}
              onCharacterClick={onCharacterClick}
            />
          )}
          {middleSlot && idx === middleInsertAfterIdx && middleSlot}
        </React.Fragment>
      ))}
      {endingSlot}
    </div>
  );
});
