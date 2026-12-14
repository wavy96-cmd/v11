import React, {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { createPortal } from 'react-dom';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Cpu,
  Download,
  Globe,
  Image as ImageIcon,
  ImageOff,
  Loader2,
  Maximize2,
  Minimize2,
  MoreHorizontal,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  STORY_IMAGE_POSITION_META,
  type StoryImageGenerationProgress,
  type StoryImageItem,
  type StoryImagePosition,
  type Turn,
} from '../types/ark';
import { useResolvedMediaUrl } from '../hooks/useResolvedMediaUrl';
import {
  parseStoryTurnStream,
  sanitizeFateUiSpeakerTokens,
  stripHiddenSceneAuditTags,
} from '../utils/saveParser';
import {
  applySillyTavernRegexRules,
  ensureSillyTavernMainWindowPolyfills,
  getActiveCardRegexRules,
  getLiveArkCardContextSnapshot,
  getSillyTavernRegexVersion,
  getTavernHelperVarsVersion,
  hasActiveLkpDisplayRegexRules,
  hasActiveVarDependentDisplayRegexRules,
  hasLkpHtmlMarkup,
  readStoredTavernHelperVars,
  subscribeSillyTavernRegexRules,
  subscribeTavernHelperVars,
  substituteDisplayCardMacros,
  TAVERN_HELPER_VARS_STORAGE_KEY,
  writeStoredTavernHelperVars,
} from '../utils/sillyTavernPreset';
import { StoryBeatImageCard } from './StoryBeatImageCard';
import {
  FateUiRenderer,
  hasFateUiMarkup,
  isMachineMetadataInnerText,
  splitStoryIntoFateUiSegments,
  stripLkStampAndMemoTags,
  stripTechnicalAiTags,
  type StoryFateUiSegment,
} from './FateUiRenderer';

type ParsedTurnStream = ReturnType<typeof parseStoryTurnStream>;

interface ExtractedSidePanels {
  proseText: string;
  parallelWorldText: string;
}

const MAX_SIDE_PANEL_CACHE = 48;
const sidePanelExtractCache = new Map<string, ExtractedSidePanels>();

const INNER_THOUGHT_HEADER_RE =
  /^\s*(?:#{1,6}\s*)?(?:[*_~`>\s]*)(?:[\p{Extended_Pictographic}\uFE0F\s]*)?(?:\*{1,2})?\[\s*Tiếng\s*lòng(?:\s*[^\]]{0,32})?\s*\](?:\*{1,2})?\s*[:：\-–—]?\s*(.*)$/iu;
const PARALLEL_WORLD_HEADER_RE =
  /^\s*(?:#{1,6}\s*)?(?:[*_~`>\s]*)(?:[\p{Extended_Pictographic}\uFE0F\s]*)?(?:(?:\*{1,2})?\[\s*(?:Thế\s*giới\s*song\s*song|Sổ\s*tuyến\s*ẩn)(?:\s*[^\]]{0,36})?\s*\](?:\*{1,2})?|(?:\*{1,2}|#{1,4}\s*)\s*(?:Thế\s*giới\s*song\s*song|Sổ\s*tuyến\s*ẩn)(?:\*{1,2})?)\s*[:：\-–—]?\s*(.*)$/iu;
const HUD_OR_BLOCK_BOUNDARY_RE =
  /^\s*(?:[-*_]{3,}\s*$|═{3,}|─{3,}|━{3,}|(?:🎮|⚽|📊|🏢|📋|🧭|🗓️|⛰️|✍️?|🌐|🌌|🔮|🧬|💼)\s*\[|\[\s*(?:EIDOLON|KAIRO|EA\s*SPORTS|THÁI\s*SƠ|KHỞI\s*ĐIỂM|REAL\s*WORLD|HOÀNG\s*THIÊN|MINH\s*KÍNH|TRÙNG\s*SÀO|TYCOON|KHÁC\s*BIỆT|BẢNG\s*TRẠNG\s*THÁI|HUD|Gợi\s*ý|Lựa\s*chọn)\b|<\/?(?:mvu_state|UpdateVariable|JSONPatch|lk_choices|wave_mind|wave_parallel|parallel_world|lk[\s_-]*parallel|lk[\s_-]*status|lk[\s_-]*memo|inner_thought|lk[\s_-]*mind|lk_review|visual_memory|story_image_prompts)\b)/iu;
const STRICT_NON_DIVIDER_BOUNDARY_RE =
  /^\s*(?:(?:🎮|⚽|📊|🏢|📋|🧭|🗓️|⛰️|✍️?|🌐|🌌|🔮|🧬|💼)\s*\[|\[\s*(?:EIDOLON|KAIRO|EA\s*SPORTS|THÁI\s*SƠ|KHỞI\s*ĐIỂM|REAL\s*WORLD|HOÀNG\s*THIÊN|MINH\s*KÍNH|TRÙNG\s*SÀO|TYCOON|KHÁC\s*BIỆT|BẢNG\s*TRẠNG\s*THÁI|HUD|Gợi\s*ý|Lựa\s*chọn)\b|<\/?(?:mvu_state|UpdateVariable|JSONPatch|lk_choices|wave_mind|wave_parallel|parallel_world|lk[\s_-]*parallel|lk[\s_-]*status|lk[\s_-]*memo|inner_thought|lk[\s_-]*mind|lk_review|visual_memory|story_image_prompts)\b)/iu;
const DIVIDER_ONLY_LINE_RE = /^\s*(?:[-*_]{3,}|═{3,}|─{3,}|━{3,})\s*$/;

function cleanExtractedParallelBody(rawBody: string): string {
  // Strip paired/self-closing/orphan lk_memo, lk_stamp, lk_parallel, lk_status AND any unclosed trailing <lk_memo...>
  const withoutUnclosedTailMemo = String(rawBody || '').replace(
    /(?:<|&lt;|＜)\s*lk[\s_-]*memo\b(?:(?:[^>"']|"[^"]*"|'[^']*')*)(?:>|&gt;|＞)(?![\s\S]*(?:<|&lt;|＜)\s*\/\s*lk[\s_-]*memo\s*(?:>|&gt;|＞))[\s\S]*$/i,
    '',
  );
  const sanitizedBody = stripLkStampAndMemoTags(withoutUnclosedTailMemo);
  const lines = sanitizedBody.split(/\r?\n/);
  const cleaned: string[] = [];
  for (let i = 0; i < lines.length; i += 1) {
    const trimmed = lines[i].trim();
    if (cleaned.length === 0) {
      if (!trimmed || DIVIDER_ONLY_LINE_RE.test(trimmed)) continue;
      const redundantHeader = PARALLEL_WORLD_HEADER_RE.exec(lines[i]);
      if (redundantHeader) {
        const inlineRest = (redundantHeader[1] || '').trim();
        if (inlineRest) cleaned.push(inlineRest);
        continue;
      }
    }
    cleaned.push(lines[i]);
  }
  while (cleaned.length > 0 && (!cleaned[cleaned.length - 1].trim() || DIVIDER_ONLY_LINE_RE.test(cleaned[cleaned.length - 1].trim()))) {
    cleaned.pop();
  }
  return cleaned.join('\n').trim();
}

function extractCollapsibleSidePanels(
  rawMainText: string,
  disabled: boolean,
): ExtractedSidePanels {
  if (disabled || !rawMainText) {
    return {
      proseText: rawMainText || '',
      parallelWorldText: '',
    };
  }

  const cached = sidePanelExtractCache.get(rawMainText);
  if (cached) {
    sidePanelExtractCache.delete(rawMainText);
    sidePanelExtractCache.set(rawMainText, cached);
    return cached;
  }

  // Only extract [Thế giới song song] / <wave_parallel> / <lk_parallel> into the bottom panel.
  // Keep Tiếng lòng (<wave_mind>, <inner_thought>, [Tiếng lòng]) INLINE right inside proseText!
  if (
    !/(?:Thế\s*giới\s*song\s*song|Sổ\s*tuyến\s*ẩn|(?:<|&lt;|＜)\s*\/?\s*(?:wave[\s_-]*parallel|parallel[\s_-]*world|lk[\s_-]*parallel)\b)/i.test(
      rawMainText,
    )
  ) {
    const plainResult: ExtractedSidePanels = {
      proseText: rawMainText,
      parallelWorldText: '',
    };
    if (sidePanelExtractCache.size >= MAX_SIDE_PANEL_CACHE) {
      const oldestKey = sidePanelExtractCache.keys().next().value;
      if (oldestKey !== undefined) sidePanelExtractCache.delete(oldestKey);
    }
    sidePanelExtractCache.set(rawMainText, plainResult);
    return plainResult;
  }

  const parallelParts: string[] = [];
  const protectedHtml = protectRawHtmlAndScriptBlocks(rawMainText);
  let working = protectedHtml.textWithTokens
    // Normalize escaped / fullwidth / spaced parallel-world XML tags (including <lk_parallel> variants)
    .replace(
      /(?:&lt;|＜)\s*(\/?)\s*(wave[\s_-]*parallel|parallel[\s_-]*world|lk[\s_-]*parallel)\b((?:(?!(?:&gt;|＞))[\s\S])*?)(\/?)\s*(?:&gt;|＞)/gi,
      (_m, closeSlash: string, tagName: string, attrs: string, selfSlash: string) =>
        `<${closeSlash}${tagName.toLowerCase().replace(/[\s_-]+/g, '_')}${attrs}${selfSlash}>`,
    )
    .replace(
      /<\s*(\/?)\s*(wave[\s_-]*parallel|parallel[\s_-]*world|lk[\s_-]*parallel)\b((?:[^>"']|"[^"]*"|'[^']*')*)(\/?)\s*>/gi,
      (_m, closeSlash: string, tagName: string, attrs: string, selfSlash: string) =>
        `<${closeSlash}${tagName.toLowerCase().replace(/[\s_-]+/g, '_')}${attrs}${selfSlash}>`,
    )
    // Remove self-closing <lk_parallel .../> / <wave_parallel .../> markers cleanly before body extraction
    .replace(
      /<(?:wave_parallel|parallel_world|lk_parallel)\b(?:[^>"']|"[^"]*"|'[^']*')*\/\s*>/gi,
      '',
    );

  // 1. Extract explicit XML tags (<wave_parallel>, <parallel_world>, <lk_parallel>) including unclosed streaming tails
  working = working.replace(
    /<(?:wave_parallel|parallel_world|lk_parallel)\b(?:[^>"']|"[^"]*"|'[^']*')*>([\s\S]*?)(?:<\/(?:wave_parallel|parallel_world|lk_parallel)\s*>|(?=\n\s*(?:(?:🎮|⚽|📊|🏢|📋|🧭|🗓️|⛰️|✍️?|🌐|🌌|🔮|🧬|💼)\s*\[|<\/?(?:mvu_state|UpdateVariable|lk_choices|lk[\s_-]*status|lk[\s_-]*memo|wave_mind|lk[\s_-]*mind)\b))|$)/gi,
    (_m, body: string) => {
      const cleaned = cleanExtractedParallelBody(
        restoreRawHtmlAndScriptBlocks(String(body || ''), protectedHtml.blocks),
      );
      if (cleaned) parallelParts.push(cleaned);
      return '\n';
    },
  );
  // Strip any leftover orphan closing </lk_parallel> / </wave_parallel> / </parallel_world> tags
  working = working.replace(
    /<\/(?:wave_parallel|parallel_world|lk_parallel)\s*>/gi,
    '',
  );

  // 2. Extract bracketed / markdown-headed sections ([Thế giới song song] / [Sổ tuyến ẩn])
  const lines = working.split(/\r?\n/);
  const keptLines: string[] = [];
  let inParallelPanel = false;
  let activeBuffer: string[] = [];

  const flushParallelPanel = () => {
    if (!inParallelPanel) return;
    const restoredBuf = restoreRawHtmlAndScriptBlocks(
      activeBuffer.join('\n'),
      protectedHtml.blocks,
    );
    const joined = cleanExtractedParallelBody(restoredBuf);
    if (joined) {
      parallelParts.push(joined);
    }
    inParallelPanel = false;
    activeBuffer = [];
  };

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const parallelMatch = PARALLEL_WORLD_HEADER_RE.exec(line);
    if (parallelMatch) {
      flushParallelPanel();
      inParallelPanel = true;
      const inlineRest = (parallelMatch[1] || '').trim();
      if (inlineRest) activeBuffer.push(inlineRest);
      continue;
    }

    if (inParallelPanel) {
      if (STRICT_NON_DIVIDER_BOUNDARY_RE.test(line)) {
        flushParallelPanel();
        keptLines.push(line);
        continue;
      }
      if (DIVIDER_ONLY_LINE_RE.test(line)) {
        let probe = i + 1;
        while (probe < lines.length && !lines[probe].trim()) probe += 1;
        const nextLine = probe < lines.length ? lines[probe] : '';
        if (!nextLine || STRICT_NON_DIVIDER_BOUNDARY_RE.test(nextLine)) {
          flushParallelPanel();
        }
        continue;
      }
      activeBuffer.push(line);
      continue;
    }

    keptLines.push(line);
  }
  flushParallelPanel();

  const cleanedProse = restoreRawHtmlAndScriptBlocks(
    keptLines
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .replace(/(?:\n\s*[-*_]{3,}\s*)+$/g, '')
      .trim(),
    protectedHtml.blocks,
  );

  const result: ExtractedSidePanels = {
    proseText: cleanedProse,
    parallelWorldText: parallelParts.join('\n\n').trim(),
  };
  if (sidePanelExtractCache.size >= MAX_SIDE_PANEL_CACHE) {
    const oldestKey = sidePanelExtractCache.keys().next().value;
    if (oldestKey !== undefined) sidePanelExtractCache.delete(oldestKey);
  }
  sidePanelExtractCache.set(rawMainText, result);
  return result;
}

const IS_COMPACT_MOBILE_VIEWPORT =
  typeof window !== 'undefined' && window.innerWidth < 640;

const STORY_PROSE_CONTAINER_CLASS =
  'min-w-0 max-w-full break-words [overflow-wrap:anywhere] text-[15.5px] sm:text-[16px] leading-[1.82] text-slate-200/95 selection:bg-sky-400/25';

const SKIP_CODE_TAGS: ReadonlySet<string> = new Set(['code', 'rt', 'rp']);
const SKIP_CODE_AND_BUTTON_TAGS: ReadonlySet<string> = new Set([
  'code',
  'button',
  'rt',
  'rp',
]);

// ============================================================================
// Kính Giới V2.1 (lkp-*) Safe HTML/CSS Renderer, SmartTheme :root Vars & Actions
// ============================================================================

const SMART_THEME_STYLE_ID = 'ark-st-smarttheme-vars';
const LKP_CHOICE_MODE_STORAGE_KEY = 'ark_lite_lkp_choice_mode_v1';
type LkpChoiceMode = 'send' | 'fill';

function ensureSmartThemeRootVars(): void {
  if (typeof document === 'undefined') return;
  if (document.getElementById(SMART_THEME_STYLE_ID)) return;
  const styleEl = document.createElement('style');
  styleEl.id = SMART_THEME_STYLE_ID;
  styleEl.textContent = `:root {
  --SmartThemeBodyColor: #e2e8f0;
  --SmartThemeEmColor: #cbd5e1;
  --SmartThemeUnderlineColor: #7dd3fc;
  --SmartThemeQuoteColor: #93c5fd;
  --SmartThemeBlurTintColor: rgba(15, 23, 42, 0.88);
  --SmartThemeChatTintColor: rgba(15, 23, 42, 0.78);
  --SmartThemeUserMesBlurTintColor: rgba(30, 41, 59, 0.72);
  --SmartThemeBotMesBlurTintColor: rgba(15, 23, 42, 0.85);
  --SmartThemeBorderColor: rgba(148, 163, 184, 0.22);
  --SmartThemeShadowColor: rgba(2, 6, 23, 0.55);
}
:where(.lkp-render-root) {
  max-width: 100%;
  overflow-wrap: anywhere;
}
:where(.lkp-render-root .lkp-w) {
  max-width: 100%;
  box-sizing: border-box;
}
:where(.lkp-render-root button),
:where(.lkp-render-root [role="button"]) {
  cursor: pointer;
  touch-action: manipulation;
}
:where(.lkp-render-root input:not([type="checkbox"]):not([type="radio"])),
:where(.lkp-render-root select),
:where(.lkp-render-root textarea) {
  max-width: 100%;
  color: #f8fafc;
  background-color: rgba(15, 23, 42, 0.72);
  border: 1px solid rgba(148, 163, 184, 0.35);
  border-radius: 0.5rem;
  padding: 0.4rem 0.6rem;
  font-size: 0.875rem;
}
:where(.lkp-render-root button.active),
:where(.lkp-render-root button.is-active),
:where(.lkp-render-root button.selected),
:where(.lkp-render-root button[aria-pressed="true"]),
:where(.lkp-render-root button[data-lkp-done="1"]) {
  opacity: 0.92;
  outline: 2px solid rgba(56, 189, 248, 0.72);
  box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.18);
}
:where(.lkp-render-root .ark-ui-island),
:where(.lkp-render-root .ark-ui-island p),
:where(.lkp-render-root .ark-ui-island div),
:where(.lkp-render-root .ark-ui-island summary),
:where(.lkp-render-root .ark-ui-island li) {
  text-indent: 0;
}`;
  document.head.appendChild(styleEl);
}

const LKP_FORBIDDEN_SUBTREE_TAGS: ReadonlySet<string> = new Set([
  'script',
  'iframe',
  'frame',
  'frameset',
  'object',
  'embed',
  'applet',
  'base',
  'link',
  'meta',
  'audio',
  'video',
  'source',
  'track',
  'portal',
  'noscript',
  'template',
  'foreignobject',
]);

const LKP_ALLOWED_TAGS: ReadonlySet<string> = new Set([
  'div',
  'span',
  'p',
  'br',
  'hr',
  'section',
  'article',
  'header',
  'footer',
  'main',
  'aside',
  'nav',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'blockquote',
  'pre',
  'code',
  'ul',
  'ol',
  'li',
  'dl',
  'dt',
  'dd',
  'table',
  'thead',
  'tbody',
  'tfoot',
  'tr',
  'th',
  'td',
  'caption',
  'colgroup',
  'col',
  'figure',
  'figcaption',
  'details',
  'summary',
  'form',
  'fieldset',
  'legend',
  'input',
  'textarea',
  'select',
  'option',
  'optgroup',
  'datalist',
  'button',
  'label',
  'progress',
  'meter',
  'mark',
  'small',
  'sub',
  'sup',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'del',
  'ins',
  'q',
  'cite',
  'abbr',
  'time',
  'kbd',
  'var',
  'ruby',
  'rt',
  'rp',
  'rb',
  'rtc',
  'wbr',
  'a',
  'img',
  'style',
  'svg',
  'path',
  'circle',
  'rect',
  'line',
  'polyline',
  'polygon',
  'ellipse',
  'g',
  'defs',
  'lineargradient',
  'radialgradient',
  'stop',
  'use',
  'symbol',
  'title',
  'dialog',
]);

const LKP_ALLOWED_ATTRS: ReadonlySet<string> = new Set([
  'class',
  'id',
  'style',
  'title',
  'dir',
  'lang',
  'role',
  'tabindex',
  'hidden',
  'open',
  'disabled',
  'type',
  'value',
  'name',
  'placeholder',
  'checked',
  'selected',
  'readonly',
  'required',
  'multiple',
  'maxlength',
  'minlength',
  'step',
  'rows',
  'cols',
  'for',
  'autocomplete',
  'pattern',
  'list',
  'size',
  'colspan',
  'rowspan',
  'scope',
  'headers',
  'alt',
  'width',
  'height',
  'loading',
  'decoding',
  'href',
  'src',
  'target',
  'rel',
  'viewbox',
  'fill',
  'stroke',
  'stroke-width',
  'stroke-linecap',
  'stroke-linejoin',
  'stroke-dasharray',
  'stroke-dashoffset',
  'd',
  'cx',
  'cy',
  'r',
  'rx',
  'ry',
  'x',
  'y',
  'x1',
  'y1',
  'x2',
  'y2',
  'points',
  'transform',
  'opacity',
  'fill-opacity',
  'stroke-opacity',
  'xmlns',
  'preserveaspectratio',
  'offset',
  'stop-color',
  'stop-opacity',
  'gradientunits',
  'gradienttransform',
  'min',
  'max',
]);

const LKP_SKIP_PROSE_TEXT_TAGS: ReadonlySet<string> = new Set([
  'style',
  'script',
  'pre',
  'code',
  'button',
  'summary',
  'input',
  'textarea',
  'select',
  'option',
  'optgroup',
  'datalist',
  'rt',
  'rp',
  'svg',
  'title',
]);

const LKP_BLOCK_BOUNDARY_TAGS: ReadonlySet<string> = new Set([
  'style',
  'div',
  'details',
  'form',
  'fieldset',
  'section',
  'article',
  'header',
  'footer',
  'main',
  'aside',
  'nav',
  'p',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'blockquote',
  'pre',
  'ul',
  'ol',
  'dl',
  'table',
  'figure',
  'hr',
]);

const LKP_PROSE_SHELL_CLASS_RE =
  /\b(?:lkp-w|lkp-paper|lkp-folio|lkp-prose|lkp-story|lkp-body|lkp-content|lkp-main|lkp-text|lkp-chapter|lkp-scene|lkp-narrative|lkp-stage|lkp-wrap|lkp-inner|lkp-page|lkp-frame)\b/i;
const LKP_WIDGET_CLASS_RE =
  /\b(?:lkp-status|lkp-ccard|lkp-ch-wrap|lkp-mind|lkp-cot-box|lkp-hud|lkp-card|lkp-bar|lkp-grid|lkp-hdr|lkp-hd|lkp-ft|lkp-nav|lkp-parallel|lkp-panel|lkp-badge|lkp-tag|lkp-chip|lkp-row|lkp-col|lkp-stat|lkp-meter|lkp-btn|lkp-choice)\b/i;
const LKP_WIDGET_TAGS: ReadonlySet<string> = new Set([
  'details',
  'summary',
  'form',
  'fieldset',
  'input',
  'textarea',
  'select',
  'label',
  'button',
  'table',
  'pre',
  'code',
  'style',
  'svg',
  'header',
  'footer',
  'nav',
  'aside',
]);
const LKP_PROSE_SHELL_TAGS: ReadonlySet<string> = new Set([
  'div',
  'section',
  'article',
  'main',
]);

type LkpFateBlockList = Extract<StoryFateUiSegment, { kind: 'fate_ui' }>['blocks'];

interface LkpCompiledDisplayResult {
  html: string;
  hasCotBox: boolean;
  fateBlocks: LkpFateBlockList[];
}

const LKP_HTML_CACHE_MAX = 36;
const lkpHtmlCache = new Map<string, LkpCompiledDisplayResult>();

const FATE_SLOT_TOKEN_RE = /ARKFATESLOT_(\d+)_END/g;
const LKP_INLINE_TOKEN_OPEN = '\uE001LKPINL';
const LKP_INLINE_TOKEN_CLOSE = '\uE002';
const LKP_INLINE_TOKEN_RE = /\uE001LKPINL(\d+)\uE002/g;
const MASK_NON_STORY_TAGS_RE =
  /<(style|lk_cot|tawa_cot|thinking|thought|cot|reasoning|lk_choices|lk_review)\b[^>]*>[\s\S]*?<\/\1\s*>/gi;

function extractFateUiPlaceholdersForLkp(
  rawText: string,
  startIndex = 0,
): {
  textWithTokens: string;
  fateBlocks: LkpFateBlockList[];
} {
  if (!rawText) {
    return { textWithTokens: rawText, fateBlocks: [] };
  }

  // Temporarily mask <style>, CoT, and control tags so :::news / :::wechat examples inside CoT aren't extracted as UI cards
  const maskedBlocks: string[] = [];
  const maskedRaw = rawText.replace(MASK_NON_STORY_TAGS_RE, (full) => {
    const idx = maskedBlocks.length;
    maskedBlocks.push(full);
    return `ARKMASKEDBLOCK_${idx}_END`;
  });

  // Normalize :::type and <fate_ui> line boundaries so inline WeChat / Bank / News / Dashboard blocks are always caught
  const maskedText = normalizeFateUiLineBoundaries(maskedRaw);

  if (!hasFateUiMarkup(maskedText)) {
    return { textWithTokens: rawText, fateBlocks: [] };
  }

  const segments = splitStoryIntoFateUiSegments(maskedText);
  const fateBlocks: LkpFateBlockList[] = [];
  const parts: string[] = [];

  for (const seg of segments) {
    if (seg.kind === 'fate_ui') {
      const slotIndex = startIndex + fateBlocks.length;
      fateBlocks.push(seg.blocks);
      parts.push(`\n\nARKFATESLOT_${slotIndex}_END\n\n`);
    } else {
      parts.push(seg.text);
    }
  }

  if (fateBlocks.length === 0) {
    return { textWithTokens: rawText, fateBlocks: [] };
  }

  let restored = parts.join('');
  if (maskedBlocks.length > 0) {
    restored = restored.replace(
      /ARKMASKEDBLOCK_(\d+)_END/g,
      (_m, idxStr: string) => maskedBlocks[Number(idxStr)] ?? '',
    );
  }

  return { textWithTokens: restored, fateBlocks };
}

function hasRichCardHtmlMarkup(text: string): boolean {
  if (!text || !text.includes('<')) return false;
  const scrubbed = text
    .replace(/```[\s\S]*?```/g, '')
    .replace(
      /<(mvu_state|UpdateVariable|JSONPatch|CP32_EVENT|lk_choices|lk_cot|lk_review|wave_mind|wave_parallel|inner_thought|fate_ui|lk_ruby)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,
      '',
    );
  if (/<style\b[^>]*>[\s\S]*?<\/style\s*>/i.test(scrubbed)) {
    return true;
  }
  if (
    /<(?:div|section|article|table|form|fieldset|details|header|footer|main|aside|nav|button)\b[^>]*>/i.test(
      scrubbed,
    )
  ) {
    return true;
  }
  return /<(?:input|select)\b[^>]*>/i.test(scrubbed);
}

const CARD_FENCE_HTML_RE =
  /<!DOCTYPE\b|<html\b|<style\b|<script\b|<button\b|<div\b|<section\b|<form\b|<iframe\b[^>]*\bsrcdoc\s*=|\bonclick\s*=|\bdata-(?:command|slash|send|step|fv)\s*=/i;

function unwrapFencedCardHtml(text: string): string {
  if (!text || !text.includes('```')) return text;
  return text.replace(
    /```(?:html?|htm|xml)?[ \t]*\r?\n([\s\S]*?)```/gi,
    (full, inner: string) => {
      if (CARD_FENCE_HTML_RE.test(inner)) {
        return `\n${inner}\n`;
      }
      return full;
    },
  );
}

function hasInteractiveCardMarkup(
  text: string,
  isSillyTavernCard = false,
): boolean {
  if (!text || !text.includes('<')) return false;
  const unwrapped = unwrapFencedCardHtml(text);
  const scrubbed = unwrapped
    .replace(/```[\s\S]*?```/g, '')
    .replace(
      /<(mvu_state|UpdateVariable|JSONPatch|CP32_EVENT|lk_choices|lk_cot|lk_review|wave_mind|wave_parallel|inner_thought|fate_ui|lk_ruby)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,
      '',
    );
  if (
    /<script\b/i.test(scrubbed) ||
    /<iframe\b[^>]*\bsrcdoc\s*=/i.test(scrubbed) ||
    /\bonclick\s*=|\bonchange\s*=|\bonsubmit\s*=/i.test(scrubbed) ||
    /<(?:input|select|textarea|form)\b/i.test(scrubbed) ||
    /\bdata-(?:command|slash|send|step)\s*=/i.test(scrubbed) ||
    /\brole\s*=\s*["']?button["']?/i.test(scrubbed) ||
    /<!DOCTYPE\b|<html\b/i.test(scrubbed)
  ) {
    return true;
  }
  if (
    isSillyTavernCard &&
    (/<dialog\b/i.test(scrubbed) ||
      /\bdata-(?:modal|popup|tab|toggle|open|panel|drawer|phone|shop)\s*=/i.test(
        scrubbed,
      ) ||
      (/<details\b(?![^>]*\bark-ui-island\b)/i.test(scrubbed) &&
        (/<style\b/i.test(scrubbed) ||
          /\bclass\s*=\s*["'][^"']*(?:phone|shop|store|profile|modal|popup|drawer|panel|hud|card)[^"']*["']/i.test(
            scrubbed,
          ))))
  ) {
    return true;
  }
  if (hasLkpHtmlMarkup(scrubbed)) {
    const hasNonLkpButton = /<button\b(?![^>]*\bdata-lkp-(?:send|cmode)\b)[^>]*>/i.test(scrubbed);
    if (!hasNonLkpButton) {
      return false;
    }
    return true;
  }
  return /\bdata-fv\s*=|<(?:div|section|article|main|header|footer|aside|nav|fieldset|details|table|dialog|body|button|style)\b/i.test(
    scrubbed,
  );
}

const ARK_RAW_HTML_TOKEN_OPEN = '\uE003ARKHTMLBLK';
const ARK_RAW_HTML_TOKEN_CLOSE = '\uE004';
const ARK_RAW_HTML_TOKEN_RE = /\uE003ARKHTMLBLK(\d+)\uE004/g;

const RAW_HTML_CONTAINER_TAG_SET: ReadonlySet<string> = new Set([
  'html',
  'head',
  'body',
  'title',
  'div',
  'section',
  'article',
  'main',
  'aside',
  'header',
  'footer',
  'nav',
  'form',
  'fieldset',
  'details',
  'table',
  'dialog',
  'template',
  'button',
  'select',
  'textarea',
  'label',
  'center',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'p',
  'ul',
  'ol',
  'li',
  'pre',
  'blockquote',
  'figure',
  'svg',
  'canvas',
  'video',
  'audio',
]);
const RAW_HTML_VOID_PROTECT_SET: ReadonlySet<string> = new Set([
  'input',
  'img',
  'hr',
  'br',
  'meta',
  'link',
  'source',
  'track',
]);

function findTagEndOutsideQuotes(source: string, openIdx: number): number {
  let quote: string | null = null;
  for (let i = openIdx + 1; i < source.length; i += 1) {
    const ch = source[i];
    if (quote) {
      if (ch === quote && source[i - 1] !== '\\') quote = null;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === '>') {
      return i;
    }
  }
  return -1;
}

function findMatchingRawTagEnd(
  source: string,
  afterOpenIdx: number,
  rawTagName: string,
): number {
  const lowerTag = rawTagName.toLowerCase();
  const closeRe = new RegExp(`<\\/${lowerTag}\\s*>`, 'ig');
  closeRe.lastIndex = afterOpenIdx;
  const match = closeRe.exec(source);
  return match ? match.index + match[0].length : -1;
}

function findBalancedContainerEnd(
  source: string,
  afterOpenIdx: number,
  containerTag: string,
): number {
  const lowerTarget = containerTag.toLowerCase();
  let depth = 1;
  let i = afterOpenIdx;
  const len = source.length;

  while (i < len && depth > 0) {
    const lt = source.indexOf('<', i);
    if (lt === -1) return -1;

    if (source.startsWith('<!--', lt)) {
      const endComment = source.indexOf('-->', lt + 4);
      i = endComment === -1 ? len : endComment + 3;
      continue;
    }

    const tagHeader = /^<(\/?)([a-z][a-z0-9:-]*)\b/i.exec(source.slice(lt, lt + 48));
    if (!tagHeader) {
      i = lt + 1;
      continue;
    }

    const isClose = tagHeader[1] === '/';
    const tagName = tagHeader[2].toLowerCase();
    const tagEnd = findTagEndOutsideQuotes(source, lt);
    if (tagEnd === -1) return -1;

    if (!isClose && (tagName === 'script' || tagName === 'style')) {
      const rawEnd = findMatchingRawTagEnd(source, tagEnd + 1, tagName);
      i = rawEnd === -1 ? tagEnd + 1 : rawEnd;
      continue;
    }

    const isSelfClosing = !isClose && source[tagEnd - 1] === '/';
    if (tagName === lowerTarget) {
      if (isClose) {
        depth -= 1;
        if (depth === 0) return tagEnd + 1;
      } else if (!isSelfClosing) {
        depth += 1;
      }
    }
    i = tagEnd + 1;
  }

  return -1;
}

function protectRawHtmlAndScriptBlocks(rawText: string): {
  textWithTokens: string;
  blocks: string[];
} {
  if (!rawText || !rawText.includes('<')) {
    return { textWithTokens: rawText || '', blocks: [] };
  }

  const blocks: string[] = [];
  let out = '';
  let i = 0;
  const len = rawText.length;

  while (i < len) {
    const lt = rawText.indexOf('<', i);
    if (lt === -1) {
      out += rawText.slice(i);
      break;
    }

    out += rawText.slice(i, lt);

    if (/^<!DOCTYPE\b/i.test(rawText.slice(lt, lt + 24))) {
      const docEnd = rawText.indexOf('>', lt);
      if (docEnd !== -1) {
        const blockIdx = blocks.length;
        blocks.push(rawText.slice(lt, docEnd + 1));
        out += `${ARK_RAW_HTML_TOKEN_OPEN}${blockIdx}${ARK_RAW_HTML_TOKEN_CLOSE}`;
        i = docEnd + 1;
        continue;
      }
    }

    if (rawText.startsWith('<!--', lt)) {
      const commentEnd = rawText.indexOf('-->', lt + 4);
      const endPos = commentEnd === -1 ? len : commentEnd + 3;
      const blockIdx = blocks.length;
      blocks.push(rawText.slice(lt, endPos));
      out += `${ARK_RAW_HTML_TOKEN_OPEN}${blockIdx}${ARK_RAW_HTML_TOKEN_CLOSE}`;
      i = endPos;
      continue;
    }

    const openMatch = /^<([a-z][a-z0-9:-]*)\b/i.exec(rawText.slice(lt, lt + 48));
    if (!openMatch) {
      out += '<';
      i = lt + 1;
      continue;
    }

    const tagName = openMatch[1].toLowerCase();
    const tagEnd = findTagEndOutsideQuotes(rawText, lt);
    if (tagEnd === -1) {
      out += rawText.slice(lt);
      break;
    }

    if (tagName === 'script' || tagName === 'style') {
      const endIdx = findMatchingRawTagEnd(rawText, tagEnd + 1, tagName);
      if (endIdx !== -1) {
        const blockIdx = blocks.length;
        blocks.push(rawText.slice(lt, endIdx));
        out += `${ARK_RAW_HTML_TOKEN_OPEN}${blockIdx}${ARK_RAW_HTML_TOKEN_CLOSE}`;
        i = endIdx;
        continue;
      }
    } else if (
      RAW_HTML_CONTAINER_TAG_SET.has(tagName) &&
      rawText[tagEnd - 1] !== '/'
    ) {
      const endIdx = findBalancedContainerEnd(rawText, tagEnd + 1, tagName);
      if (endIdx !== -1) {
        const blockIdx = blocks.length;
        blocks.push(rawText.slice(lt, endIdx));
        out += `${ARK_RAW_HTML_TOKEN_OPEN}${blockIdx}${ARK_RAW_HTML_TOKEN_CLOSE}`;
        i = endIdx;
        continue;
      }
    } else if (RAW_HTML_VOID_PROTECT_SET.has(tagName)) {
      const blockIdx = blocks.length;
      blocks.push(rawText.slice(lt, tagEnd + 1));
      out += `${ARK_RAW_HTML_TOKEN_OPEN}${blockIdx}${ARK_RAW_HTML_TOKEN_CLOSE}`;
      i = tagEnd + 1;
      continue;
    }

    out += rawText.slice(lt, tagEnd + 1);
    i = tagEnd + 1;
  }

  return { textWithTokens: out, blocks };
}

function restoreRawHtmlAndScriptBlocks(
  textWithTokens: string,
  blocks: string[],
): string {
  if (!textWithTokens || blocks.length === 0) return textWithTokens;
  let out = textWithTokens;
  // Support nested placeholder restoration (up to 3 passes) safely
  for (let pass = 0; pass < 3; pass += 1) {
    if (!out.includes(ARK_RAW_HTML_TOKEN_OPEN)) break;
    out = out.replace(
      ARK_RAW_HTML_TOKEN_RE,
      (_m, idxStr: string) => blocks[Number(idxStr)] ?? '',
    );
  }
  return out;
}

const TURN_SUMMARY_TAG_RE =
  /<(?:Tổng\s*kết|Tổng_kết|tong_ket|TongKet)\b[^>]*>([\s\S]*?)<\/(?:Tổng\s*kết|Tổng_kết|tong_ket|TongKet)\s*>/giu;

/**
 * Surgical, fast-path display sanitizer for leaked internal markers ONLY:
 * 1. `<span class="lkp-prose-on"[^>]*></span>` (both raw HTML and HTML-escaped forms)
 * 2. `::::system` / `::::` (4+ colons, preserving 3-colon FateUI `:::`)
 * 3. Standalone `◇` lines or trailing `◇` at the end of a line/block
 * Strictly preserves all preset HTML/classes/styles, `<script>`, `<style>`, `<StatusPlaceHolderV300/>`, and HUD.
 */
function sanitizeLeakedDisplayMarkers(
  raw: string,
  options?: { preserveReadableStatusBlocks?: boolean },
): string {
  if (!raw) return raw;
  const hasLkpProseOn = raw.includes('lkp-prose-on');
  const hasQuadColon = raw.includes('::::');
  const hasDiamond = raw.includes('◇');
  const hasLkFeatureTag = /lk[\s_-]*(?:stamp|memo|parallel|status)/i.test(raw);
  if (!hasLkpProseOn && !hasQuadColon && !hasDiamond && !hasLkFeatureTag) {
    return raw;
  }

  const protectedScriptStyle: string[] = [];
  let working = raw;
  if (
    raw.includes('<script') ||
    raw.includes('<SCRIPT') ||
    raw.includes('<style') ||
    raw.includes('<STYLE')
  ) {
    working = working.replace(
      /<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,
      (full) => {
        const idx = protectedScriptStyle.length;
        protectedScriptStyle.push(full);
        return `\uE00BARKCLEANSS_${idx}\uE00C`;
      },
    );
  }

  if (hasLkFeatureTag) {
    working = stripLkStampAndMemoTags(working, options);
  }

  if (hasLkpProseOn) {
    working = working
      // Exact raw `<span class="lkp-prose-on"...></span>` (any attribute order, empty body)
      .replace(
        /<span\b[^>]*\bclass\s*=\s*(?:["'][^"']*\blkp-prose-on\b[^"']*["']|lkp-prose-on(?:\s|>|\/))[^>]*>\s*<\/span\s*>/gi,
        '',
      )
      // HTML-escaped `&lt;span class=&quot;lkp-prose-on&quot; ...&gt;&lt;/span&gt;`
      .replace(
        /&lt;span\b(?:(?!&gt;).)*?\blkp-prose-on\b(?:(?!&gt;).)*?&gt;\s*&lt;\/span\s*&gt;/gi,
        '',
      );
  }

  if (hasQuadColon) {
    working = working
      .replace(/:{4,}[ \t]*system\b[ \t]*/gi, '')
      .replace(/:{4,}/g, '');
  }

  if (hasDiamond) {
    working = working
      // Empty <p>/<span> containing only ◇
      .replace(/<(p|span)\b[^>]*>[ \t\u00a0\u3000]*◇+[ \t\u00a0\u3000]*<\/\1\s*>/gi, '')
      // Standalone lines consisting only of ◇
      .replace(/^[ \t\u00a0\u3000]*◇(?:[ \t\u00a0\u3000]*◇)*[ \t\u00a0\u3000]*$/gm, '')
      // Trailing ◇ at end of line, paragraph, or block
      .replace(
        /[ \t\u00a0\u3000]*◇+[ \t\u00a0\u3000]*(?=\r?\n|$|<\/(?:p|div|span|li|section|article)\b|<br\b)/gi,
        '',
      );
  }

  if (working !== raw) {
    working = working.replace(/\n{3,}/g, '\n\n');
  }

  if (protectedScriptStyle.length > 0) {
    working = working.replace(
      /\uE00BARKCLEANSS_(\d+)\uE00C/g,
      (_m, idxStr: string) => protectedScriptStyle[Number(idxStr)] ?? '',
    );
  }

  return working;
}

function renderTurnSummaryBlockHtml(
  rawInner: string,
  variant: 'iframe' | 'prose',
): string {
  const lines = String(rawInner || '')
    .split(/\r?\n/)
    .map((ln) =>
      ln
        .trim()
        .replace(/^[-*•·▪▸–—]\s+/, '')
        .trim(),
    )
    .filter((ln) => ln.length > 0 && !/^[-_=─━═*]{3,}$/.test(ln));

  if (lines.length === 0) return '';

  const formatSummaryInline = (val: string): string =>
    escapeHtml(val)
      .replace(/\*\*([^*\n]+?)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`\n]+?)`/g, '<code>$1</code>');

  const rowsHtml = lines
    .map((line) => {
      const cleanLine = line.replace(/^\*\*([^*:：]{1,42})\*\*\s*[:：]\s*/, '$1: ');
      const kvMatch = /^([^:：]{1,42})[:：]\s*(.+)$/.exec(cleanLine);
      if (kvMatch) {
        const keyTxt = kvMatch[1].replace(/^\*\*|\*\*$/g, '').trim();
        const valTxt = kvMatch[2].trim();
        if (variant === 'iframe') {
          return `<div class="ark-turn-summary-row"><span class="ark-turn-summary-key">${escapeHtml(keyTxt)}</span><span class="ark-turn-summary-val">${formatSummaryInline(valTxt)}</span></div>`;
        }
        return `<div class="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 py-1 border-b border-white/[0.06] last:border-b-0 text-[13.5px] leading-snug"><span class="shrink-0 font-semibold text-amber-200/95">${escapeHtml(keyTxt)}:</span><span class="min-w-0 text-slate-200/95">${formatSummaryInline(valTxt)}</span></div>`;
      }
      if (variant === 'iframe') {
        return `<div class="ark-turn-summary-row ark-turn-summary-plain"><span class="ark-turn-summary-val">${formatSummaryInline(cleanLine)}</span></div>`;
      }
      return `<div class="py-1 border-b border-white/[0.06] last:border-b-0 text-[13.5px] leading-snug text-slate-200/95">${formatSummaryInline(cleanLine)}</div>`;
    })
    .join('');

  if (variant === 'iframe') {
    return `<section class="ark-turn-summary"><div class="ark-turn-summary-head">Tổng kết lượt</div><div class="ark-turn-summary-list">${rowsHtml}</div></section>`;
  }

  return `<section class="my-3.5 overflow-hidden rounded-xl border border-amber-400/25 bg-[#121628]/90"><div class="flex items-center justify-between border-b border-white/[0.07] bg-amber-500/[0.07] px-3.5 py-1.5 text-[11.5px] font-semibold uppercase tracking-wider text-amber-200/95"><span>Tổng kết lượt</span></div><div class="px-3.5 py-2">${rowsHtml}</div></section>`;
}

const PRESET_SAFE_INLINE_HTML_TAG_RE =
  /<\/?(?:span|ruby|rt|rp|em|strong|b|i|u|s|del|mark|small|sub|sup|br|hr|a|code)\b[^>]*>/gi;

function formatProseAroundCardBlocksToHtml(proseChunk: string): string {
  if (!proseChunk || !proseChunk.trim()) return proseChunk;
  const paragraphs = proseChunk.split(/\r?\n\s*\r?\n/);
  return paragraphs
    .map((para) => {
      const trimmed = para.trim();
      if (!trimmed) return '';
      const lines = trimmed.split(/\r?\n/).map((ln) => {
        // Preserve safe inline preset HTML tags (e.g. <span class="lkp-dlg">, <ruby>, <em>, <br>)
        // so preset styling is never escaped into literal text inside interactive card iframes.
        const inlineHtmlTokens: string[] = [];
        const maskedLine = ln.includes('<')
          ? ln.replace(PRESET_SAFE_INLINE_HTML_TAG_RE, (tag) => {
              const idx = inlineHtmlTokens.length;
              inlineHtmlTokens.push(tag);
              return `\uE00DARKINL_${idx}\uE00E`;
            })
          : ln;
        let escaped = escapeHtml(maskedLine);
        escaped = escaped
          .replace(/\*\*\*([^*\n]+?)\*\*\*/g, '<strong><em>$1</em></strong>')
          .replace(/\*\*([^*\n]+?)\*\*/g, '<strong>$1</strong>')
          .replace(/~~([^~\n]+?)~~/g, '<s>$1</s>')
          .replace(
            /(^|[\s(\[—–\-:"“「&;])\*([^*\n]+?)\*(?=$|[\s)\].,;:!?"”」—–\-])/g,
            '$1<em>$2</em>',
          );
        if (inlineHtmlTokens.length > 0) {
          escaped = escaped.replace(
            /\uE00DARKINL_(\d+)\uE00E/g,
            (_m, idxStr: string) => inlineHtmlTokens[Number(idxStr)] ?? '',
          );
        }
        const hMatch = /^\s*(#{1,4})\s+(.+)$/.exec(escaped);
        if (hMatch) {
          const level = Math.min(4, hMatch[1].length + 1);
          return `<h${level} class="ark-card-heading">${hMatch[2].trim()}</h${level}>`;
        }
        return escaped;
      });
      const joined = lines.join('<br>');
      if (/^<h[2-4]\b/i.test(joined) && !joined.includes('<br>')) {
        return joined;
      }
      return `<p class="ark-card-prose">${joined}</p>`;
    })
    .filter(Boolean)
    .join('\n');
}

const JS_RESERVED_WORDS: ReadonlySet<string> = new Set([
  'break',
  'case',
  'catch',
  'class',
  'const',
  'continue',
  'debugger',
  'default',
  'delete',
  'do',
  'else',
  'enum',
  'export',
  'extends',
  'false',
  'finally',
  'for',
  'function',
  'if',
  'import',
  'in',
  'instanceof',
  'let',
  'new',
  'null',
  'return',
  'super',
  'switch',
  'this',
  'throw',
  'true',
  'try',
  'typeof',
  'var',
  'void',
  'while',
  'with',
  'yield',
  'await',
  'async',
  'window',
  'document',
  'self',
  'globalThis',
  'undefined',
  'NaN',
  'Infinity',
  'arguments',
]);

function scanTopLevelScriptIdentifiers(code: string): {
  fnNames: string[];
  varNames: string[];
} {
  const fnNames: string[] = [];
  const varNames: string[] = [];
  const seenFn = new Set<string>();
  const seenVar = new Set<string>();

  let braceDepth = 0;
  let parenDepth = 0;
  let bracketDepth = 0;
  let mode:
    | 'normal'
    | 'line_comment'
    | 'block_comment'
    | 'single'
    | 'double'
    | 'template' = 'normal';
  const templateBraceStack: number[] = [];
  let prevSigChar = '';

  const len = code.length;
  let i = 0;

  while (i < len) {
    const ch = code[i];
    const next = code[i + 1] || '';

    if (mode === 'line_comment') {
      if (ch === '\n' || ch === '\r') mode = 'normal';
      i += 1;
      continue;
    }
    if (mode === 'block_comment') {
      if (ch === '*' && next === '/') {
        mode = 'normal';
        i += 2;
        continue;
      }
      i += 1;
      continue;
    }
    if (mode === 'single') {
      if (ch === '\\') {
        i += 2;
        continue;
      }
      if (ch === "'") {
        mode = 'normal';
        prevSigChar = "'";
      }
      i += 1;
      continue;
    }
    if (mode === 'double') {
      if (ch === '\\') {
        i += 2;
        continue;
      }
      if (ch === '"') {
        mode = 'normal';
        prevSigChar = '"';
      }
      i += 1;
      continue;
    }
    if (mode === 'template') {
      if (ch === '\\') {
        i += 2;
        continue;
      }
      if (ch === '$' && next === '{') {
        templateBraceStack.push(braceDepth);
        braceDepth += 1;
        mode = 'normal';
        prevSigChar = '{';
        i += 2;
        continue;
      }
      if (ch === '`') {
        mode = 'normal';
        prevSigChar = '`';
      }
      i += 1;
      continue;
    }

    // normal mode
    if (ch === '/' && next === '/') {
      mode = 'line_comment';
      i += 2;
      continue;
    }
    if (ch === '/' && next === '*') {
      mode = 'block_comment';
      i += 2;
      continue;
    }
    if (ch === "'") {
      mode = 'single';
      i += 1;
      continue;
    }
    if (ch === '"') {
      mode = 'double';
      i += 1;
      continue;
    }
    if (ch === '`') {
      mode = 'template';
      i += 1;
      continue;
    }

    // Heuristic regex literal skip when `/` follows an operator/delimiter
    if (
      ch === '/' &&
      next !== '/' &&
      next !== '*' &&
      (!prevSigChar || '=([{,;:!&|?+-*%^~<>'.includes(prevSigChar))
    ) {
      i += 1;
      let inClass = false;
      while (i < len) {
        const rc = code[i];
        if (rc === '\\') {
          i += 2;
          continue;
        }
        if (rc === '[') inClass = true;
        else if (rc === ']' && inClass) inClass = false;
        else if (rc === '/' && !inClass) {
          i += 1;
          while (i < len && /[a-z]/i.test(code[i])) i += 1;
          break;
        } else if (rc === '\n' || rc === '\r') {
          break;
        }
        i += 1;
      }
      prevSigChar = '/';
      continue;
    }

    if (ch === '{') {
      braceDepth += 1;
      prevSigChar = '{';
      i += 1;
      continue;
    }
    if (ch === '}') {
      braceDepth = Math.max(0, braceDepth - 1);
      if (
        templateBraceStack.length > 0 &&
        braceDepth === templateBraceStack[templateBraceStack.length - 1]
      ) {
        templateBraceStack.pop();
        mode = 'template';
      }
      prevSigChar = '}';
      i += 1;
      continue;
    }
    if (ch === '(') {
      parenDepth += 1;
      prevSigChar = '(';
      i += 1;
      continue;
    }
    if (ch === ')') {
      parenDepth = Math.max(0, parenDepth - 1);
      prevSigChar = ')';
      i += 1;
      continue;
    }
    if (ch === '[') {
      bracketDepth += 1;
      prevSigChar = '[';
      i += 1;
      continue;
    }
    if (ch === ']') {
      bracketDepth = Math.max(0, bracketDepth - 1);
      prevSigChar = ']';
      i += 1;
      continue;
    }

    if (
      braceDepth === 0 &&
      parenDepth === 0 &&
      bracketDepth === 0 &&
      /[A-Za-z_$]/.test(ch)
    ) {
      const prevCh = i > 0 ? code[i - 1] : '';
      if (!/[A-Za-z0-9_$.]/.test(prevCh)) {
        const slice = code.slice(i, i + 160);
        const fnMatch =
          /^(?:async\s+)?function(?:\s*\*|\s+)\s*([A-Za-z_$][A-Za-z0-9_$]*)\s*\(/.exec(
            slice,
          );
        if (fnMatch) {
          const name = fnMatch[1];
          if (name && !JS_RESERVED_WORDS.has(name) && !seenFn.has(name)) {
            seenFn.add(name);
            fnNames.push(name);
          }
          prevSigChar = 'f';
          i += fnMatch[0].length;
          continue;
        }
        const declMatch =
          /^(?:const|let|var|class)\s+([A-Za-z_$][A-Za-z0-9_$]*)\b/.exec(slice);
        if (declMatch) {
          const name = declMatch[1];
          if (
            name &&
            !JS_RESERVED_WORDS.has(name) &&
            !seenFn.has(name) &&
            !seenVar.has(name)
          ) {
            seenVar.add(name);
            varNames.push(name);
          }
          prevSigChar = 'v';
          i += declMatch[0].length;
          continue;
        }
      }
    }

    if (!/\s/.test(ch)) {
      prevSigChar = ch;
    }
    i += 1;
  }

  return { fnNames, varNames };
}

function safeJsonForInlineScript(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function isNonExecutableDataScriptAttrs(attrs: string): boolean {
  const m = /\btype\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(attrs);
  if (!m) return false;
  const rawType = (m[1] ?? m[2] ?? m[3] ?? '').trim().toLowerCase();
  if (!rawType) return false;
  if (
    rawType === 'module' ||
    rawType === 'text/javascript' ||
    rawType === 'application/javascript' ||
    rawType === 'application/ecmascript' ||
    rawType === 'text/ecmascript'
  ) {
    return false;
  }
  return true;
}

function decodeHtmlEntitiesForSrcdoc(encoded: string): string {
  if (!encoded || !encoded.includes('&')) return encoded;
  if (typeof document !== 'undefined') {
    try {
      const ta = document.createElement('textarea');
      ta.innerHTML = encoded;
      return ta.value;
    } catch {
      // Fallback below
    }
  }
  return encoded
    .replace(/&quot;/gi, '"')
    .replace(/&#34;/g, '"')
    .replace(/&apos;|&#39;|&#x27;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&');
}

function unwrapInlineSrcdocIframes(html: string): string {
  if (!html || !/<iframe\b/i.test(html)) return html;
  return html.replace(
    /<iframe\b([^>]*)>[\s\S]*?<\/iframe\s*>/gi,
    (full, attrs: string) => {
      const srcdocMatch =
        /\bsrcdoc\s*=\s*(?:"([\s\S]*?)"|'([\s\S]*?)')/i.exec(String(attrs || ''));
      if (!srcdocMatch) {
        return full;
      }
      const rawDoc = srcdocMatch[1] ?? srcdocMatch[2] ?? '';
      return rawDoc ? `\n${decodeHtmlEntitiesForSrcdoc(rawDoc)}\n` : '';
    },
  );
}

function scriptRequiresAsyncWrapper(code: string): boolean {
  if (!/\bawait\b/.test(code)) return false;
  try {
    // eslint-disable-next-line no-new-func
    new Function(code);
    return false;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return /\bawait\b/i.test(msg);
  }
}

const CARD_FRAME_SHADOW_DECL_RE =
  /(?:^|[;\n\r{}])\s*(?:var|let|const|function(?:\s*\*)?|class)\s+(?:window|self|globalThis|parent|top)\b/;

const CARD_CONSOLE_SHADOW_DECL_RE =
  /(?:^|[;\n\r{}])\s*(?:var|let|const|function(?:\s*\*)?|class)\s+console\b/;

const CARD_MAGVAR_STATIC_IMPORT_RE =
  /^[ \t]*import\s+(?:[^;\n]*?\s+from\s+)?(['"])(https?:\/\/[^'"]*magvarupdate[^'"]*)\1\s*;?/gim;

function transformSingleInteractiveCardScript(
  rawAttrs: string,
  rawBody: string,
): string {
  const attrs = String(rawAttrs || '');
  const body = String(rawBody || '').replace(
    CARD_MAGVAR_STATIC_IMPORT_RE,
    (_full, _q: string, url: string) =>
      `/* [Ark Card Compat] bypassed external MVU import: ${url} */`,
  );

  const isModule = /\btype\s*=\s*(['"]?)module\1/i.test(attrs);
  const hasSrc = /\bsrc\s*=\s*(['"]?)[^'"\s>]+/i.test(attrs);
  const hasEsImportStmt =
    isModule &&
    /^\s*import\s+(?:[\s\S]*?\bfrom\s+)?['"][^'"]+['"]/m.test(body);

  // Preserve type="module" if script genuinely uses ES static import statements;
  // otherwise run in classic global scope so inline onclick handlers can reach functions.
  const cleanedAttrs = hasEsImportStmt
    ? attrs
    : attrs
        .replace(/\s*\btype\s*=\s*(['"]?)module\1/gi, '')
        .replace(/\s*\bnomodule\b/gi, '');

  if (hasSrc && !body.trim()) {
    const safeSrcAttrs = /\bonerror\s*=/i.test(cleanedAttrs)
      ? cleanedAttrs
      : `${cleanedAttrs} onerror="console.debug('[Ark Card Compat] External script failed:',this&&this.src);return true;"`;
    return `<script${safeSrcAttrs}></script>`;
  }
  if (!body.trim()) {
    return `<script${cleanedAttrs}></script>`;
  }

  if (hasEsImportStmt) {
    const canShadowModuleFrame =
      !/^\s*export\b/m.test(body) && !CARD_FRAME_SHADOW_DECL_RE.test(body);
    const leadingModuleMatch = body.match(
      /^((?:\s*(?:\/\/[^\n]*|\/\*[\s\S]*?\*\/)?\s*import\s+(?:[\s\S]*?\bfrom\s+)?['"][^'"]+['"]\s*;?)+)([\s\S]*)$/,
    );
    if (
      canShadowModuleFrame &&
      leadingModuleMatch &&
      !/^\s*import\b/m.test(leadingModuleMatch[2])
    ) {
      const importHeader = leadingModuleMatch[1];
      const moduleBody = leadingModuleMatch[2];
      const canShadowConsoleMod = !CARD_CONSOLE_SHADOW_DECL_RE.test(moduleBody);
      const frameParamHeader = canShadowConsoleMod
        ? 'const __arkW=(typeof window!=="undefined"&&window.__arkSafeFrameProxy)||window;const __arkC=(typeof window!=="undefined"&&window.__arkSafeConsole)||console;'
        : 'const __arkW=(typeof window!=="undefined"&&window.__arkSafeFrameProxy)||window;';
      const params = canShadowConsoleMod
        ? 'window,self,globalThis,parent,top,console'
        : 'window,self,globalThis,parent,top';
      const args = canShadowConsoleMod
        ? '__arkW,__arkW,__arkW,__arkW,__arkW,__arkC'
        : '__arkW,__arkW,__arkW,__arkW,__arkW';
      const wrappedModuleBody = `${frameParamHeader}\nawait (async function(${params}){\ntry {\n${moduleBody}\n} catch (e) {\n  if (typeof __arkW.__arkIsSuppressedCdnError === 'function' && __arkW.__arkIsSuppressedCdnError(e)) {\n    console.debug('[Ark Card Compat]', e);\n  } else {\n    console.warn('[Card Script]', e);\n    if (typeof __arkW.__arkReportCardError === 'function') { __arkW.__arkReportCardError(e, 'Card Script'); }\n  }\n}\n})(${args});`;
      return `<script${cleanedAttrs}>\n${importHeader}\n${wrappedModuleBody}\n</script>`;
    }
    return `<script${cleanedAttrs}>\n${body}\n</script>`;
  }

  let normalizedBody = body;
  if (isModule || /^\s*export\s+/m.test(normalizedBody)) {
    normalizedBody = normalizedBody
      .replace(
        /^([ \t]*)export\s+default\s+(?=(?:async\s+)?function\b|class\b)/gm,
        '$1',
      )
      .replace(
        /^([ \t]*)export\s+(?=(?:async\s+)?function\b|const\b|let\b|var\b|class\b)/gm,
        '$1',
      );
  }

  const { fnNames, varNames } = scanTopLevelScriptIdentifiers(normalizedBody);
  const allExportNames = [...fnNames, ...varNames];

  const inTryExports = allExportNames
    .map(
      (name) =>
        `try{if(typeof ${name}!=='undefined'){window[${JSON.stringify(name)}]=${name};}}catch(_arkExpErr){}`,
    )
    .join('\n');

  const inFinallyFnExports = fnNames
    .map(
      (name) =>
        `try{if(typeof ${name}==='function'){window[${JSON.stringify(name)}]=${name};}}catch(_arkExpErr){}`,
    )
    .join('\n');

  const canShadowFrame = !CARD_FRAME_SHADOW_DECL_RE.test(normalizedBody);
  const canShadowConsole = !CARD_CONSOLE_SHADOW_DECL_RE.test(normalizedBody);
  const needsAsync = scriptRequiresAsyncWrapper(normalizedBody);
  const execBlock = `try {\n${normalizedBody}\n${inTryExports}\n} catch (e) {\n  if (typeof window.__arkIsSuppressedCdnError === 'function' && window.__arkIsSuppressedCdnError(e)) {\n    console.debug('[Ark Card Compat]', e);\n  } else {\n    console.warn('[Card Script]', e);\n    if (typeof window.__arkReportCardError === 'function') { window.__arkReportCardError(e, 'Card Script'); }\n  }\n}${
    inFinallyFnExports ? ` finally {\n${inFinallyFnExports}\n}` : ''
  }`;

  if (canShadowFrame) {
    const frameParamHeader = canShadowConsole
      ? 'var __arkW=(typeof window!=="undefined"&&window.__arkSafeFrameProxy)||window;var __arkC=(typeof window!=="undefined"&&window.__arkSafeConsole)||console;'
      : 'var __arkW=(typeof window!=="undefined"&&window.__arkSafeFrameProxy)||window;';
    const params = canShadowConsole
      ? 'window,self,globalThis,parent,top,console'
      : 'window,self,globalThis,parent,top';
    const args = canShadowConsole
      ? '__arkW,__arkW,__arkW,__arkW,__arkW,__arkC'
      : '__arkW,__arkW,__arkW,__arkW,__arkW';
    if (needsAsync) {
      return `<script${cleanedAttrs}>\n(function(){${frameParamHeader}return (async function(${params}){\n${execBlock}\n})(${args});})();\n</script>`;
    }
    return `<script${cleanedAttrs}>\n(function(){${frameParamHeader}(function(${params}){\n${execBlock}\n})(${args});})();\n</script>`;
  }

  if (needsAsync) {
    return `<script${cleanedAttrs}>\n(async function(){\n${execBlock}\n})();\n</script>`;
  }

  return `<script${cleanedAttrs}>\n${execBlock}\n</script>`;
}

function extractAndTransformCardScripts(cardHtml: string): {
  htmlWithoutScripts: string;
  deferredScriptsHtml: string;
} {
  if (!cardHtml || !/<script\b/i.test(cardHtml)) {
    return { htmlWithoutScripts: cardHtml, deferredScriptsHtml: '' };
  }

  // Mask HTML comments so commented-out <script> blocks are never extracted or executed
  const maskedComments: string[] = [];
  const withoutComments = cardHtml.replace(/<!--[\s\S]*?-->/g, (full) => {
    const idx = maskedComments.length;
    maskedComments.push(full);
    return `\uE007ARKCMT_${idx}\uE008`;
  });

  const deferredScripts: string[] = [];
  let htmlWithoutScripts = withoutComments.replace(
    /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi,
    (full, rawAttrs: string, rawBody: string) => {
      if (isNonExecutableDataScriptAttrs(String(rawAttrs || ''))) {
        return full;
      }
      deferredScripts.push(
        transformSingleInteractiveCardScript(rawAttrs, rawBody),
      );
      return '';
    },
  );

  if (maskedComments.length > 0) {
    htmlWithoutScripts = htmlWithoutScripts.replace(
      /\uE007ARKCMT_(\d+)\uE008/g,
      (_m, idxStr: string) => maskedComments[Number(idxStr)] ?? '',
    );
  }

  return {
    htmlWithoutScripts,
    deferredScriptsHtml: deferredScripts.join('\n'),
  };
}

function prepareInteractiveCardHtmlForIframe(rawText: string): string {
  if (!rawText) return '';
  const unwrappedText = unwrapInlineSrcdocIframes(unwrapFencedCardHtml(rawText));

  // Mask raw <script> and <style> first so internal tag stripping / unsafe tag cleanup
  // NEVER touches JS code strings or CSS rules inside the card.
  const scriptStyleProtected: string[] = [];
  let working = unwrappedText.replace(
    /<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,
    (full) => {
      const idx = scriptStyleProtected.length;
      scriptStyleProtected.push(full);
      return `\uE005ARKRAWSS_${idx}\uE006`;
    },
  );

  working = sanitizeLeakedDisplayMarkers(
    stripArkInternalTagsForLkp(working)
      .replace(/<!--\s*lk_[\s\S]*?-->/gi, '')
      .replace(/<(lk_cot|lk_review|lk_choices)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '')
      .replace(/<(lk_cot|lk_review|lk_choices)\b[^>]*>[\s\S]*$/gi, ''),
  )
    // Convert any remaining <Tổng kết>...</Tổng kết> (not already transformed by card regex) into a clean summary card
    .replace(TURN_SUMMARY_TAG_RE, (_full, inner: string) =>
      renderTurnSummaryBlockHtml(inner, 'iframe'),
    )
    // Preserve unconsumed <StatusPlaceHolderV300/> (or any StatusPlaceHolder*) as a silent DOM mount marker so it never escapes into literal text
    .replace(
      /<StatusPlaceHolder([A-Za-z0-9_-]*)\s*\/?>/gi,
      (_full, suffix: string) =>
        `<span data-ark-status-placeholder="${escapeHtml(suffix || 'Impl')}" style="display:none"></span>`,
    )
    // Strip unsafe meta refresh / base / remaining external iframes ONLY outside <script>/<style>
    .replace(/<meta\b[^>]*http-equiv\s*=\s*(['"]?)refresh\1[^>]*>/gi, '')
    .replace(/<base\b[^>]*>/gi, '')
    .replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe\s*>/gi, '');

  const cleaned =
    scriptStyleProtected.length > 0
      ? working.replace(
          /\uE005ARKRAWSS_(\d+)\uE006/g,
          (_m, idxStr: string) => scriptStyleProtected[Number(idxStr)] ?? '',
        )
      : working;

  // If this contains a full HTML document (<!DOCTYPE>, <html>, <body>), preserve verbatim without Markdown <p> wrapping
  if (
    /^\s*(?:<!DOCTYPE\b|<html\b)/i.test(cleaned) ||
    /<html[\s>]/i.test(cleaned) ||
    /<body[\s>]/i.test(cleaned)
  ) {
    return cleaned;
  }

  // Bypass Markdown parser completely for all <style>, <script>, and HTML containers
  const protectedBlocks = protectRawHtmlAndScriptBlocks(cleaned);
  if (protectedBlocks.blocks.length === 0) {
    return cleaned;
  }

  const parts = protectedBlocks.textWithTokens.split(/(\uE003ARKHTMLBLK\d+\uE004)/g);
  const formattedOutside = parts
    .map((segment) => {
      if (!segment) return '';
      if (
        segment.startsWith(ARK_RAW_HTML_TOKEN_OPEN) &&
        segment.endsWith(ARK_RAW_HTML_TOKEN_CLOSE)
      ) {
        return segment;
      }
      return formatProseAroundCardBlocksToHtml(segment);
    })
    .join('');

  return restoreRawHtmlAndScriptBlocks(
    formattedOutside,
    protectedBlocks.blocks,
  );
}

function buildInteractiveCardSrcDoc(
  cardBodyHtml: string,
  instanceId: string,
  initialVars: Record<string, unknown> = {},
  cardContextMeta?: {
    name1?: string;
    name2?: string;
    description?: string;
    chat?: Array<Record<string, unknown>>;
  } | null,
): string {
  const safeId = safeJsonForInlineScript(instanceId);
  const safeInitialVars = safeJsonForInlineScript(
    initialVars && typeof initialVars === 'object' ? initialVars : {},
  );
  const safeInitialHtml = safeJsonForInlineScript(cardBodyHtml || '');
  const resolvedPlayerName = cardContextMeta?.name1?.trim() || 'Người chơi';
  const resolvedCharName = cardContextMeta?.name2?.trim() || 'Thế giới';
  const resolvedCharDesc = cardContextMeta?.description || '';
  const safeCardMeta = safeJsonForInlineScript({
    name1: resolvedPlayerName,
    name2: resolvedCharName,
    description: resolvedCharDesc,
    chat: Array.isArray(cardContextMeta?.chat) ? cardContextMeta.chat : [],
  });
  const { htmlWithoutScripts, deferredScriptsHtml } =
    extractAndTransformCardScripts(cardBodyHtml);

  const bridgeScript = `<script data-ark-sys="1">
(function(){
  var INSTANCE_ID = ${safeId};
  var __arkMeta = ${safeCardMeta};
  var _realParentWin = null;
  try {
    if (window.parent && window.parent !== window) _realParentWin = window.parent;
  } catch (e) {}
  if (_realParentWin) {
    try {
      if (_realParentWin.z) window.z = _realParentWin.z;
      if (typeof window._ === 'undefined' && _realParentWin._) window._ = _realParentWin._;
    } catch (e) {}
  }

  window.__cardVars = Object.assign({}, ${safeInitialVars}, window.__cardVars || {}, window.__arkCardVars || {});
  window.__arkCardVars = window.__cardVars;

  function cloneArkPlainJson(val) {
    if (!val || typeof val !== 'object') return val;
    try { return JSON.parse(JSON.stringify(val)); } catch (e) { return Array.isArray(val) ? val.slice() : Object.assign({}, val); }
  }
  function parseArkFundsInt(raw) {
    if (typeof raw === 'number' && isFinite(raw)) return Math.round(raw);
    if (typeof raw !== 'string') return null;
    var trimmed = raw.trim();
    if (!trimmed) return null;
    var m = trimmed.match(/-?[\\d.,]+/);
    if (!m) return null;
    var token = m[0];
    if (/^-?\\d{1,3}(?:\\.\\d{3})+$/.test(token)) {
      token = token.replace(/\\./g, '');
    } else if (/^-?\\d{1,3}(?:,\\d{3})+$/.test(token)) {
      token = token.replace(/,/g, '');
    } else {
      var ld = token.lastIndexOf('.');
      var lc = token.lastIndexOf(',');
      if (ld !== -1 && lc !== -1) {
        token = ld > lc ? token.replace(/,/g, '') : token.replace(/\\./g, '').replace(',', '.');
      } else if (lc !== -1) {
        token = token.replace(/,/g, '.');
      }
    }
    var num = Number(token);
    return isFinite(num) ? Math.round(num) : null;
  }
  var ARK_FUNDS_KEY_RE = /(?:vốn|tiền(?:\\s*mặt)?|số\\s*dư|quỹ|ngân\\s*hàng|tài\\s*sản|balance|money|cash|funds)/i;
  function resolveArkFundsInt(rawVars, statData) {
    var sdMc = statData && statData['Nhân vật chính'] && typeof statData['Nhân vật chính'] === 'object' ? statData['Nhân vật chính'] : null;
    var rawMc = rawVars && rawVars['Nhân vật chính'] && typeof rawVars['Nhân vật chính'] === 'object' ? rawVars['Nhân vật chính'] : null;
    var cands = [];
    if (sdMc) cands.push(sdMc['Vốn']);
    if (rawMc) cands.push(rawMc['Vốn']);
    if (rawVars && Object.prototype.hasOwnProperty.call(rawVars, 'Nhân vật chính.Vốn')) {
      cands.push(rawVars['Nhân vật chính.Vốn']);
    }
    for (var i = 0; i < cands.length; i++) {
      var p = parseArkFundsInt(cands[i]);
      if (p !== null) return p;
    }
    var groups = [
      sdMc,
      rawMc,
      statData,
      rawVars,
      statData && statData['Tài khoản'],
      statData && statData['Tài sản'],
      statData && statData['Chỉ số chung']
    ];
    for (var g = 0; g < groups.length; g++) {
      var grp = groups[g];
      if (!grp || typeof grp !== 'object' || Array.isArray(grp)) continue;
      var keys = Object.keys(grp);
      for (var k = 0; k < keys.length; k++) {
        var key = keys[k];
        if (key === 'stat_data' || !ARK_FUNDS_KEY_RE.test(key)) continue;
        var v = grp[key];
        if (typeof v === 'number' || typeof v === 'string') {
          var parsed = parseArkFundsInt(v);
          if (parsed !== null) return parsed;
        }
      }
    }
    return 0;
  }
  function buildArkMvuStatData() {
    var rawVars = window.__cardVars && typeof window.__cardVars === 'object' ? window.__cardVars : {};
    var statData = {};
    var topKeys = Object.keys(rawVars);
    for (var i = 0; i < topKeys.length; i++) {
      var tk = topKeys[i];
      if (tk === 'stat_data' || tk === 'Nhân vật chính.Vốn') continue;
      statData[tk] = cloneArkPlainJson(rawVars[tk]);
    }
    if (rawVars.stat_data && typeof rawVars.stat_data === 'object' && !Array.isArray(rawVars.stat_data)) {
      var sdKeys = Object.keys(rawVars.stat_data);
      for (var j = 0; j < sdKeys.length; j++) {
        var sk = sdKeys[j];
        var sv = rawVars.stat_data[sk];
        if (sv && typeof sv === 'object' && !Array.isArray(sv) && statData[sk] && typeof statData[sk] === 'object' && !Array.isArray(statData[sk])) {
          statData[sk] = Object.assign({}, statData[sk], cloneArkPlainJson(sv));
        } else {
          statData[sk] = cloneArkPlainJson(sv);
        }
      }
    }
    var fundsInt = resolveArkFundsInt(rawVars, statData);
    var mcObj = statData['Nhân vật chính'] && typeof statData['Nhân vật chính'] === 'object' && !Array.isArray(statData['Nhân vật chính'])
      ? Object.assign({}, statData['Nhân vật chính'])
      : {};
    mcObj['Vốn'] = fundsInt;
    statData['Nhân vật chính'] = mcObj;
    return statData;
  }
  function buildArkMvuEnvelope() {
    return { stat_data: buildArkMvuStatData() };
  }
  function setArkNestedVar(targetRoot, rawPath, value) {
    if (!targetRoot || typeof targetRoot !== 'object') return;
    var cleanKey = String(rawPath || '').trim();
    if (!cleanKey) return;
    var parts = cleanKey.charAt(0) === '/'
      ? cleanKey.slice(1).split('/').filter(Boolean)
      : cleanKey.split('.').map(function(s) { return s.trim(); }).filter(Boolean);
    if (parts.length <= 1) {
      targetRoot[parts[0] || cleanKey] = value;
      return;
    }
    var cur = targetRoot;
    for (var i = 0; i < parts.length - 1; i++) {
      var seg = parts[i];
      if (!cur[seg] || typeof cur[seg] !== 'object') cur[seg] = {};
      cur = cur[seg];
    }
    cur[parts[parts.length - 1]] = value;
    var norm = parts.join('.').toLowerCase();
    if (norm === 'nhân vật chính.vốn') {
      if (!targetRoot.stat_data || typeof targetRoot.stat_data !== 'object') targetRoot.stat_data = {};
      if (!targetRoot.stat_data['Nhân vật chính'] || typeof targetRoot.stat_data['Nhân vật chính'] !== 'object') {
        targetRoot.stat_data['Nhân vật chính'] = {};
      }
      targetRoot.stat_data['Nhân vật chính']['Vốn'] = value;
    } else if (norm === 'stat_data.nhân vật chính.vốn') {
      if (!targetRoot['Nhân vật chính'] || typeof targetRoot['Nhân vật chính'] !== 'object') {
        targetRoot['Nhân vật chính'] = {};
      }
      targetRoot['Nhân vật chính']['Vốn'] = value;
    }
  }
  function enrichArkChatListWithMvu(list, mvuEnv) {
    var env = mvuEnv || buildArkMvuEnvelope();
    var arr = Array.isArray(list) ? list : [];
    for (var i = 0; i < arr.length; i++) {
      var entry = arr[i];
      if (!entry || typeof entry !== 'object') continue;
      if (typeof entry.swipe_id !== 'number') entry.swipe_id = 0;
      var sIdx = entry.swipe_id >= 0 ? entry.swipe_id : 0;
      if (!Array.isArray(entry.variables)) entry.variables = [];
      var existingVar = entry.variables[sIdx] && typeof entry.variables[sIdx] === 'object' ? entry.variables[sIdx] : {};
      entry.variables[sIdx] = Object.assign({}, existingVar, { stat_data: cloneArkPlainJson(env.stat_data) });
      if (sIdx !== 0) {
        var existingVar0 = entry.variables[0] && typeof entry.variables[0] === 'object' ? entry.variables[0] : {};
        entry.variables[0] = Object.assign({}, existingVar0, { stat_data: cloneArkPlainJson(env.stat_data) });
      }
    }
    return arr;
  }
  function getArkLiveChatMetadata(mvuEnv) {
    var env = mvuEnv || buildArkMvuEnvelope();
    var baseMeta = window.__arkChatMetadata && typeof window.__arkChatMetadata === 'object' ? window.__arkChatMetadata : {};
    var prevVars = baseMeta.variables && typeof baseMeta.variables === 'object' ? baseMeta.variables : {};
    baseMeta.variables = Object.assign({}, prevVars, { stat_data: cloneArkPlainJson(env.stat_data) });
    window.__arkChatMetadata = baseMeta;
    return baseMeta;
  }

  if (!window.__cardVars.stat_data || typeof window.__cardVars.stat_data !== 'object') {
    window.__cardVars.stat_data = buildArkMvuStatData();
  }

  var initialMvuEnv = buildArkMvuEnvelope();
  window.__arkChatMessages = window.__arkChatMessages || (
    Array.isArray(__arkMeta.chat) && __arkMeta.chat.length > 0
      ? __arkMeta.chat.map(function(entry, idx) {
          return Object.assign({ message_id: idx, role: entry.is_user ? 'user' : 'assistant', message: entry.mes || '', swipe_id: 0, variables: [{ stat_data: cloneArkPlainJson(initialMvuEnv.stat_data) }] }, entry);
        })
      : [{ message_id: 0, role: 'assistant', is_user: false, name: __arkMeta.name2 || 'Thế giới', message: ${safeInitialHtml}, mes: ${safeInitialHtml}, swipe_id: 0, variables: [{ stat_data: cloneArkPlainJson(initialMvuEnv.stat_data) }], data: {} }]
  );
  enrichArkChatListWithMvu(window.__arkChatMessages, initialMvuEnv);
  var sentTimestamp = 0;
  var screenSwappedAt = 0;
  var messageUpdateTimestamp = 0;
  var varChangeTimestamp = 0;
  var domMutationTimestamp = 0;
  var lastUserClickAt = 0;
  var pendingChatSyncTimer = null;
  var pendingLocalRenderTimer = null;
  var capturedErrors = [];

  // Polyfill localStorage & sessionStorage safely inside sandboxed iframe
  function createMemoryStorage() {
    var store = Object.create(null);
    return {
      getItem: function(k) { return Object.prototype.hasOwnProperty.call(store, String(k)) ? store[String(k)] : null; },
      setItem: function(k, v) { store[String(k)] = String(v); },
      removeItem: function(k) { delete store[String(k)]; },
      clear: function() { store = Object.create(null); },
      key: function(i) { var keys = Object.keys(store); return i >= 0 && i < keys.length ? keys[i] : null; },
      get length() { return Object.keys(store).length; }
    };
  }
  try {
    window.localStorage.getItem('__ark_probe__');
  } catch (e) {
    try {
      Object.defineProperty(window, 'localStorage', { value: createMemoryStorage(), configurable: true });
    } catch (_e2) {}
  }
  try {
    window.sessionStorage.getItem('__ark_probe__');
  } catch (e) {
    try {
      Object.defineProperty(window, 'sessionStorage', { value: createMemoryStorage(), configurable: true });
    } catch (_e2) {}
  }

  var _origConsoleError = typeof console !== 'undefined' && typeof console.error === 'function' ? console.error.bind(console) : null;
  var _origConsoleWarn = typeof console !== 'undefined' && typeof console.warn === 'function' ? console.warn.bind(console) : null;
  var _origConsoleDebug = typeof console !== 'undefined' && typeof console.debug === 'function' ? console.debug.bind(console) : null;

  var EXTERNAL_CDN_RE = /(?:magvarupdate|jsdelivr\\.net|unpkg\\.com|cdnjs\\.cloudflare\\.com|esm\\.sh|cdn\\.skypack\\.dev|fastly\\.jsdelivr\\.net|testingcf\\.jsdelivr\\.net|gcore\\.jsdelivr\\.net|raw\\.githubusercontent\\.com\\/[^\\s"']*(?:mvu|magvarupdate|tavern|sillytavern|cp32))/i;
  var SUPPRESSED_ERR_RE = /(?:magvarupdate|jsdelivr\\.net|unpkg\\.com|cdnjs\\.cloudflare\\.com|esm\\.sh|cdn\\.skypack\\.dev|SecurityError|cross-origin frame|Blocked a frame with origin|Failed to read a named property .* from 'Window'|Failed to set a named property .* on 'Window')/i;
  var CARD_INTERNAL_NOISE_RE = /(?:\\[CP32|\\bCP32(?:Runtime|Healer|Context|V5)?\\b|MVU\\]\\s*Tải MVU thất bại|Tải MVU thất bại|Tự chữa lành chưa xác nhận gửi|Tự chữa lành|Hiện tại không phải thẻ nhân vật bản sửa lỗi này|hiện tại không phải thẻ nhân vật|chưa xác nhận gửi|自愈)/i;

  function isExternalCdnUrl(url) {
    return typeof url === 'string' && Boolean(url) && EXTERNAL_CDN_RE.test(url);
  }
  function extractErrTxt(err) {
    if (err == null) return '';
    if (typeof err === 'string') return err;
    if (typeof err === 'object') {
      var joined = [err.name, err.message, err.filename, err.stack, err.reason]
        .filter(function(v) { return v != null; })
        .map(function(v) { return String(v); })
        .join(' ');
      if (joined.trim()) return joined;
      try { return JSON.stringify(err) || String(err); } catch (e) { return String(err); }
    }
    return String(err);
  }
  function isSuppressedCdnOrFrameError(err) {
    var txt = extractErrTxt(err);
    if (!txt) return false;
    if (SUPPRESSED_ERR_RE.test(txt)) return true;
    if (/(?:dynamically imported module|Failed to fetch|Load failed|NetworkError)/i.test(txt) &&
        /(?:jsdelivr|unpkg|cdnjs|esm\\.sh|skypack|magvarupdate|mvu)/i.test(txt)) {
      return true;
    }
    return false;
  }
  function isCardInternalNoise(err) {
    var txt = extractErrTxt(err);
    return Boolean(txt && CARD_INTERNAL_NOISE_RE.test(txt));
  }
  window.__arkIsSuppressedCdnError = isSuppressedCdnOrFrameError;
  window.__arkIsCardInternalNoise = isCardInternalNoise;

  var _wrappedCardConsoleError = function() {
    var args = Array.prototype.slice.call(arguments);
    var joined = args.map(extractErrTxt).join(' ');
    if (isCardInternalNoise(joined)) {
      return;
    }
    if (isSuppressedCdnOrFrameError(joined)) {
      if (_origConsoleDebug) _origConsoleDebug.apply(console, ['[Ark Card Compat]'].concat(args));
      return;
    }
    if (_origConsoleWarn) {
      _origConsoleWarn.apply(console, ['[Ark Card Script]'].concat(args));
    } else if (_origConsoleDebug) {
      _origConsoleDebug.apply(console, ['[Ark Card Script]'].concat(args));
    }
  };
  if (typeof console !== 'undefined' && !console.__arkCardErrorWrapped) {
    try {
      console.error = _wrappedCardConsoleError;
      console.__arkCardErrorWrapped = true;
    } catch (_ce) {}
  }
  var safeCardConsole = typeof Proxy === 'function' && typeof console !== 'undefined'
    ? new Proxy(console, {
        get: function(t, prop) {
          if (prop === 'error') return _wrappedCardConsoleError;
          var v = Reflect.get(t, prop, t);
          return typeof v === 'function' ? v.bind(t) : v;
        }
      })
    : console;
  window.__arkSafeConsole = safeCardConsole;

  function createEmptyCdnResponse() {
    var emptyText = '/* Ark Lite internal MVU compat stub */';
    try {
      if (typeof Response === 'function') {
        var r = new Response(emptyText, { status: 200, headers: { 'Content-Type': 'application/javascript' } });
        r.json = function() { return Promise.resolve({}); };
        return r;
      }
    } catch (e) {}
    return {
      ok: true,
      status: 200,
      statusText: 'OK',
      text: function() { return Promise.resolve(emptyText); },
      json: function() { return Promise.resolve({}); },
      arrayBuffer: function() { return Promise.resolve(new ArrayBuffer(0)); },
      blob: function() { return Promise.resolve(new Blob([])); },
      clone: createEmptyCdnResponse
    };
  }

  if (typeof window.fetch === 'function') {
    var _origFetch = window.fetch.bind(window);
    window.fetch = function(input, init) {
      var urlStr = '';
      try {
        if (typeof input === 'string') urlStr = input;
        else if (input && typeof input.url === 'string') urlStr = input.url;
        else if (input && typeof input.href === 'string') urlStr = input.href;
        else urlStr = String(input || '');
      } catch (e) {}
      if (isExternalCdnUrl(urlStr)) {
        return _origFetch(input, init).then(function(res) {
          if (!res || !res.ok) {
            console.debug('[Ark Card Compat] External CDN non-OK bypassed:', urlStr, res && res.status);
            return createEmptyCdnResponse();
          }
          return res;
        }).catch(function(err) {
          console.debug('[Ark Card Compat] External CDN fetch bypassed:', urlStr, err);
          return createEmptyCdnResponse();
        });
      }
      return _origFetch(input, init);
    };
  }

  function createSafeCompatProxy(target, label) {
    if (typeof Proxy !== 'function' || !target || (typeof target !== 'object' && typeof target !== 'function')) {
      return target;
    }
    return new Proxy(target, {
      get: function(t, prop) {
        try {
          return Reflect.get(t, prop, t);
        } catch (err) {
          console.debug('[Ark ST Compat:' + label + '] safe get', String(prop), err);
          return undefined;
        }
      },
      set: function(t, prop, val) {
        try {
          return Reflect.set(t, prop, val, t);
        } catch (err) {
          console.debug('[Ark ST Compat:' + label + '] safe set', String(prop), err);
          return true;
        }
      },
      has: function(t, prop) {
        try { return Reflect.has(t, prop); } catch (e) { return false; }
      },
      deleteProperty: function(t, prop) {
        try { return Reflect.deleteProperty(t, prop); } catch (e) { return true; }
      },
      apply: function(t, thisArg, args) {
        try {
          var res = Reflect.apply(t, thisArg, args);
          if (res && typeof res === 'object' && typeof res.catch === 'function') {
            return res.catch(function(err) {
              console.debug('[Ark ST Compat:' + label + '] async call', err);
              return undefined;
            });
          }
          return res;
        } catch (err) {
          console.debug('[Ark ST Compat:' + label + '] call', err);
          return undefined;
        }
      }
    });
  }

  var NATIVE_BOUND_PROPS = {
    addEventListener: 1, removeEventListener: 1, dispatchEvent: 1,
    setTimeout: 1, clearTimeout: 1, setInterval: 1, clearInterval: 1,
    requestAnimationFrame: 1, cancelAnimationFrame: 1, queueMicrotask: 1,
    getComputedStyle: 1, matchMedia: 1, scrollTo: 1, scrollBy: 1,
    focus: 1, blur: 1, postMessage: 1, atob: 1, btoa: 1, fetch: 1
  };
  if (typeof Proxy === 'function') {
    var safeFrameProxy = new Proxy(window, {
      get: function(t, prop) {
        if (prop === 'window' || prop === 'self' || prop === 'globalThis' || prop === 'parent' || prop === 'top') {
          return safeFrameProxy;
        }
        if (prop === 'console') {
          return safeCardConsole;
        }
        try {
          var val = Reflect.get(t, prop, t);
          if (typeof val === 'function' && NATIVE_BOUND_PROPS[prop]) {
            return val.bind(t);
          }
          return val;
        } catch (err) {
          console.debug('[Ark Card Compat:window] safe get', String(prop), err);
          return undefined;
        }
      },
      set: function(t, prop, val) {
        if (prop === 'window' || prop === 'self' || prop === 'globalThis' || prop === 'parent' || prop === 'top') {
          return true;
        }
        try { return Reflect.set(t, prop, val, t); } catch (e) { return true; }
      },
      has: function(t, prop) {
        if (prop === 'window' || prop === 'self' || prop === 'globalThis' || prop === 'parent' || prop === 'top') return true;
        try { return Reflect.has(t, prop); } catch (e) { return false; }
      }
    });
    window.__arkSafeFrameProxy = safeFrameProxy;
  } else {
    window.__arkSafeFrameProxy = window;
  }

  // Pre-declare safe local SillyTavern & CP32 v4/v5 globals immediately before any card script executes
  // so scripts (e.g. [Gắn HUD]) never probe window.parent / window.top and trigger cross-origin warnings.
  try {
    var storedExt = window.localStorage.getItem('ark_st_tavern_helper_extension_settings_v1');
    window.__arkExtensionSettings = window.__arkExtensionSettings || (storedExt ? JSON.parse(storedExt) : {});
  } catch (e) {
    window.__arkExtensionSettings = window.__arkExtensionSettings || {};
  }
  window.__arkExtensionPrompts = window.__arkExtensionPrompts || Object.create(null);
  window.extension_prompts = window.extension_prompts || Object.create(null);

  var _saveSettingsTimer = null;
  function saveSettingsDebounced() {
    if (_saveSettingsTimer !== null) window.clearTimeout(_saveSettingsTimer);
    _saveSettingsTimer = window.setTimeout(function() {
      _saveSettingsTimer = null;
      try {
        window.localStorage.setItem('ark_st_tavern_helper_extension_settings_v1', JSON.stringify(window.__arkExtensionSettings || {}));
      } catch (e) {}
    }, 200);
  }
  window.saveSettingsDebounced = saveSettingsDebounced;

  if (typeof window.setExtensionPrompt !== 'function') {
    window.setExtensionPrompt = createSafeCompatProxy(function(key, value, position, depth, scan, role) {
      var promptKey = String(key == null ? '' : key);
      var promptVal = String(value == null ? '' : value);
      if (!promptVal) {
        delete window.__arkExtensionPrompts[promptKey];
        delete window.extension_prompts[promptKey];
        return;
      }
      var entry = {
        value: promptVal,
        position: position,
        depth: depth,
        scan: scan,
        role: role,
        updatedAt: Date.now()
      };
      window.__arkExtensionPrompts[promptKey] = entry;
      window.extension_prompts[promptKey] = entry;
    }, 'setExtensionPrompt');
  }
  if (typeof window.getExtensionPrompt !== 'function') {
    window.getExtensionPrompt = function(key) {
      var promptKey = String(key == null ? '' : key);
      return window.__arkExtensionPrompts[promptKey] || window.extension_prompts[promptKey];
    };
  }

  window.__arkGetStContext = window.__arkGetStContext || function() {
    var charName = __arkMeta.name2 || 'Thế giới';
    var playerName = __arkMeta.name1 || 'Người chơi';
    var mvuEnv = buildArkMvuEnvelope();
    var chatList = enrichArkChatListWithMvu(window.__arkChatMessages || [], mvuEnv);
    var liveMeta = getArkLiveChatMetadata(mvuEnv);
    return createSafeCompatProxy({
      name1: playerName,
      name2: charName,
      this_chid: 0,
      characterId: 0,
      characters: [
        {
          name: charName,
          description: __arkMeta.description || '',
          avatar: 'default.png',
          data: {
            name: charName,
            description: __arkMeta.description || '',
            extensions: {}
          }
        }
      ],
      groupId: null,
      groups: [],
      chatId: 'ark_lite_active',
      getCurrentChatId: function() { return 'ark_lite_active'; },
      chat: chatList,
      variables: Object.assign({}, window.__cardVars || {}, mvuEnv),
      extensionSettings: window.__arkExtensionSettings || {},
      extensionPrompts: window.extension_prompts || {},
      extension_prompts: window.extension_prompts || {},
      saveSettingsDebounced: saveSettingsDebounced,
      setExtensionPrompt: window.setExtensionPrompt,
      getExtensionPrompt: window.getExtensionPrompt,
      eventSource: window.eventSource,
      event_types: window.tavern_events,
      eventTypes: window.tavern_events,
      executeSlashCommands: window.triggerSlash,
      executeSlashCommandsWithOptions: window.executeSlashCommandsWithOptions,
      substituteParams: typeof substituteStMacros === 'function' ? substituteStMacros : function(t) { return String(t || ''); },
      chatMetadata: liveMeta,
      chat_metadata: liveMeta,
      onlineStatus: 'connected',
      callGenericPopup: function() { return Promise.resolve(null); }
    }, 'SillyTavern.context');
  };

  if (!window.SillyTavern || typeof window.SillyTavern !== 'object') {
    window.SillyTavern = {};
  }
  window.SillyTavern.getContext = function() {
    return window.__arkGetStContext();
  };
  if (typeof window.SillyTavern.setExtensionPrompt !== 'function') {
    window.SillyTavern.setExtensionPrompt = window.setExtensionPrompt;
  }
  if (typeof window.SillyTavern.getExtensionPrompt !== 'function') {
    window.SillyTavern.getExtensionPrompt = window.getExtensionPrompt;
  }
  window.SillyTavern.extensionSettings = window.SillyTavern.extensionSettings || window.__arkExtensionSettings;
  window.SillyTavern.extensionPrompts = window.SillyTavern.extensionPrompts || window.extension_prompts;
  window.SillyTavern.extension_prompts = window.SillyTavern.extension_prompts || window.extension_prompts;
  window.SillyTavern.saveSettingsDebounced = window.SillyTavern.saveSettingsDebounced || saveSettingsDebounced;
  window.SillyTavern.isArkCompatStub = true;
  try {
    Object.defineProperties(window.SillyTavern, {
      characters: { configurable: true, enumerable: true, get: function() { return window.__arkGetStContext().characters; } },
      this_chid: { configurable: true, enumerable: true, get: function() { return 0; } },
      chat: { configurable: true, enumerable: true, get: function() { return window.__arkGetStContext().chat; } },
      name1: { configurable: true, enumerable: true, get: function() { return __arkMeta.name1 || 'Người chơi'; } },
      name2: { configurable: true, enumerable: true, get: function() { return __arkMeta.name2 || 'Thế giới'; } },
      chatMetadata: { configurable: true, enumerable: true, get: function() { return window.__arkGetStContext().chatMetadata; } },
      chat_metadata: { configurable: true, enumerable: true, get: function() { return window.__arkGetStContext().chat_metadata; } }
    });
  } catch (e) {}
  window.SillyTavern = createSafeCompatProxy(window.SillyTavern, 'SillyTavern');

  if (typeof window.CP32Healer === 'undefined') {
    (function initCp32HealerStub() {
      var healerErrors = [];
      var healer = {
        version: '5.0.0',
        VERSION: '5.0.0',
        ready: true,
        isReady: true,
        initialized: true,
        enabled: true,
        active: true,
        isArkCompatStub: true,
        init: function() { return Promise.resolve(healer); },
        start: function() { return healer; },
        stop: function() { return healer; },
        enable: function() { return healer; },
        disable: function() { return healer; },
        heal: function() { return Promise.resolve({ ok: true, healed: 0, issues: [] }); },
        repair: function() { return Promise.resolve({ ok: true, repaired: 0, issues: [] }); },
        fix: function() { return Promise.resolve({ ok: true, fixed: 0, issues: [] }); },
        check: function() { return { ok: true, healthy: true, issues: [] }; },
        diagnose: function() { return { ok: true, healthy: true, issues: [] }; },
        scan: function() { return { ok: true, healthy: true, issues: [] }; },
        recover: function() { return Promise.resolve({ ok: true, recovered: false }); },
        run: function() { return Promise.resolve({ ok: true, healed: 0 }); },
        tick: function() { return true; },
        pulse: function() { return true; },
        ping: function() { return true; },
        watch: function() { return { stop: function() {} }; },
        unwatch: function() {},
        reset: function() {},
        getStatus: function() {
          return { ready: true, healthy: true, enabled: true, errorCount: healerErrors.length };
        },
        status: function() {
          return { ready: true, healthy: true, enabled: true, errorCount: healerErrors.length };
        },
        getReport: function() { return { ok: true, healthy: true, errors: healerErrors.slice() }; },
        getErrors: function() { return healerErrors.slice(); },
        clearErrors: function() { healerErrors.length = 0; },
        logError: function(err) { healerErrors.push(err); },
        whenReady: function(cb) {
          if (typeof cb === 'function') {
            try { cb(healer); } catch (err) { if (window.__arkReportCardError) window.__arkReportCardError(err, 'CP32Healer'); }
          }
          return Promise.resolve(healer);
        },
        onReady: function(cb) { return healer.whenReady(cb); },
        on: function(ev, cb) { return window.eventOn ? window.eventOn(ev, cb) : { stop: function() {} }; },
        once: function(ev, cb) { return window.eventOnce ? window.eventOnce(ev, cb) : { stop: function() {} }; },
        off: function(ev, cb) { if (window.eventRemoveListener) window.eventRemoveListener(ev, cb); },
        emit: function(ev) {
          if (!window.eventEmit) return Promise.resolve();
          return window.eventEmit.apply(null, arguments);
        }
      };
      window.CP32Healer = healer;
    })();
  }

  if (typeof window.CP32Context === 'undefined') {
    (function initCp32ContextStub() {
      var ctxStub = {
        version: '5.0.0',
        VERSION: '5.0.0',
        ready: true,
        isReady: true,
        initialized: true,
        isArkCompatStub: true,
        getContext: function() { return window.SillyTavern.getContext(); },
        getSillyTavernContext: function() { return window.SillyTavern.getContext(); },
        get TavernHelper() { return window.TavernHelper; },
        get SillyTavern() { return window.SillyTavern; },
        get CP32Runtime() { return window.CP32Runtime; },
        get chat() { return window.SillyTavern.getContext().chat; },
        get characters() { return window.SillyTavern.getContext().characters || []; },
        get name1() { return window.SillyTavern.getContext().name1; },
        get name2() { return window.SillyTavern.getContext().name2; },
        get extensionSettings() { return window.__arkExtensionSettings || {}; },
        get extensionPrompts() { return window.extension_prompts || {}; },
        get chatMetadata() { return window.SillyTavern.getContext().chatMetadata; },
        get chat_metadata() { return window.SillyTavern.getContext().chat_metadata; },
        setExtensionPrompt: function() { return window.setExtensionPrompt.apply(null, arguments); },
        getExtensionPrompt: function(k) { return window.getExtensionPrompt(k); },
        getChatMessages: function(r) { return window.getChatMessages ? window.getChatMessages(r) : (window.__arkChatMessages || []); },
        setChatMessages: function() { return window.setChatMessages ? window.setChatMessages.apply(null, arguments) : Promise.resolve(); },
        setChatMessage: function() { return window.setChatMessage ? window.setChatMessage.apply(null, arguments) : Promise.resolve(); },
        getLastMessageId: function() { return window.getLastMessageId ? window.getLastMessageId() : 0; },
        getVariables: function() { return window.getVariables ? window.getVariables() : Object.assign({}, window.__cardVars || {}); },
        getVars: function() { return window.getVariables ? window.getVariables() : Object.assign({}, window.__cardVars || {}); },
        getState: function() { return window.getVariables ? window.getVariables() : Object.assign({}, window.__cardVars || {}); },
        getVar: function(k, fb) {
          var v = window.getVar ? window.getVar(k) : (window.__cardVars ? window.__cardVars[k] : undefined);
          return v !== undefined ? v : fb;
        },
        setVar: function(k, v) { return window.setVar ? window.setVar(k, v) : v; },
        setVars: function(p) { return window.insertOrAssignVariables ? window.insertOrAssignVariables(p) : p; },
        setVariables: function(p) { return window.insertOrAssignVariables ? window.insertOrAssignVariables(p) : p; },
        replaceVariables: function(n) { return window.replaceVariables ? window.replaceVariables(n) : n; },
        insertOrAssignVariables: function(p) { return window.insertOrAssignVariables ? window.insertOrAssignVariables(p) : p; },
        deleteVariable: function(k) { return window.deleteVariable ? window.deleteVariable(k) : undefined; },
        triggerSlash: function(c) { return window.triggerSlash ? window.triggerSlash(c) : Promise.resolve(''); },
        slash: function(c) { return window.triggerSlash ? window.triggerSlash(c) : Promise.resolve(''); },
        exec: function(c) { return window.triggerSlash ? window.triggerSlash(c) : Promise.resolve(''); },
        eventOn: function(ev, cb) { return window.eventOn ? window.eventOn(ev, cb) : { stop: function() {} }; },
        eventOnce: function(ev, cb) { return window.eventOnce ? window.eventOnce(ev, cb) : { stop: function() {} }; },
        eventEmit: function() { return window.eventEmit ? window.eventEmit.apply(null, arguments) : Promise.resolve(); },
        eventRemoveListener: function(ev, cb) { if (window.eventRemoveListener) window.eventRemoveListener(ev, cb); },
        on: function(ev, cb) { return window.eventOn ? window.eventOn(ev, cb) : { stop: function() {} }; },
        once: function(ev, cb) { return window.eventOnce ? window.eventOnce(ev, cb) : { stop: function() {} }; },
        off: function(ev, cb) { if (window.eventRemoveListener) window.eventRemoveListener(ev, cb); },
        emit: function() { return window.eventEmit ? window.eventEmit.apply(null, arguments) : Promise.resolve(); },
        init: function() { return Promise.resolve(ctxStub); },
        whenReady: function(cb) {
          if (typeof cb === 'function') {
            try { cb(ctxStub); } catch (err) { if (window.__arkReportCardError) window.__arkReportCardError(err, 'CP32Context'); }
          }
          return Promise.resolve(ctxStub);
        },
        onReady: function(cb) { return ctxStub.whenReady(cb); }
      };
      window.CP32Context = ctxStub;
    })();
  }

  if (typeof window.CP32V5 === 'undefined') {
    (function initCp32V5Stub() {
      var v5Stub = {
        version: '5.0.0',
        VERSION: '5.0.0',
        ver: '5.0',
        major: 5,
        minor: 0,
        apiVersion: 5,
        ready: true,
        isReady: true,
        initialized: true,
        isArkCompatStub: true,
        get runtime() { return window.CP32Runtime; },
        get context() { return window.CP32Context; },
        get healer() { return window.CP32Healer; },
        get SillyTavern() { return window.SillyTavern; },
        get TavernHelper() { return window.TavernHelper; },
        getContext: function() { return window.SillyTavern.getContext(); },
        setExtensionPrompt: function() { return window.setExtensionPrompt.apply(null, arguments); },
        getExtensionPrompt: function(k) { return window.getExtensionPrompt(k); },
        init: function() { return Promise.resolve(v5Stub); },
        whenReady: function(cb) {
          if (typeof cb === 'function') {
            try { cb(v5Stub); } catch (err) { if (window.__arkReportCardError) window.__arkReportCardError(err, 'CP32V5'); }
          }
          return Promise.resolve(v5Stub);
        },
        onReady: function(cb) { return v5Stub.whenReady(cb); },
        checkVersion: function(minVer) {
          var parts = String(minVer || '5.0').split('.').map(function(n) { return parseInt(n, 10) || 0; });
          return (parts[0] || 0) <= 5;
        },
        hasTavernHelper: function() { return Boolean(window.TavernHelper); },
        getVars: function() { return window.getVariables ? window.getVariables() : Object.assign({}, window.__cardVars || {}); },
        getVariables: function() { return window.getVariables ? window.getVariables() : Object.assign({}, window.__cardVars || {}); },
        getState: function() { return window.getVariables ? window.getVariables() : Object.assign({}, window.__cardVars || {}); },
        getData: function() { return window.getVariables ? window.getVariables() : Object.assign({}, window.__cardVars || {}); },
        setVars: function(p) { return window.insertOrAssignVariables ? window.insertOrAssignVariables(p) : p; },
        setVariables: function(p) { return window.insertOrAssignVariables ? window.insertOrAssignVariables(p) : p; },
        setState: function(p) { return window.insertOrAssignVariables ? window.insertOrAssignVariables(p) : p; },
        replaceVariables: function(n) { return window.replaceVariables ? window.replaceVariables(n) : n; },
        insertOrAssignVariables: function(p) { return window.insertOrAssignVariables ? window.insertOrAssignVariables(p) : p; },
        getVar: function(k, fb) {
          var v = window.getVar ? window.getVar(k) : (window.__cardVars ? window.__cardVars[k] : undefined);
          return v !== undefined ? v : fb;
        },
        setVar: function(k, v) { return window.setVar ? window.setVar(k, v) : v; },
        deleteVar: function(k) { return window.deleteVariable ? window.deleteVariable(k) : undefined; },
        deleteVariable: function(k) { return window.deleteVariable ? window.deleteVariable(k) : undefined; },
        getChatMessages: function(r) { return window.getChatMessages ? window.getChatMessages(r) : (window.__arkChatMessages || []); },
        setChatMessages: function() { return window.setChatMessages ? window.setChatMessages.apply(null, arguments) : Promise.resolve(); },
        setChatMessage: function() { return window.setChatMessage ? window.setChatMessage.apply(null, arguments) : Promise.resolve(); },
        getLastMessageId: function() { return window.getLastMessageId ? window.getLastMessageId() : 0; },
        triggerSlash: function(c) { return window.triggerSlash ? window.triggerSlash(c) : Promise.resolve(''); },
        slash: function(c) { return window.triggerSlash ? window.triggerSlash(c) : Promise.resolve(''); },
        exec: function(c) { return window.triggerSlash ? window.triggerSlash(c) : Promise.resolve(''); },
        on: function(ev, cb) { return window.eventOn ? window.eventOn(ev, cb) : { stop: function() {} }; },
        once: function(ev, cb) { return window.eventOnce ? window.eventOnce(ev, cb) : { stop: function() {} }; },
        off: function(ev, cb) { if (window.eventRemoveListener) window.eventRemoveListener(ev, cb); },
        emit: function() { return window.eventEmit ? window.eventEmit.apply(null, arguments) : Promise.resolve(); },
        getHudContainer: function() {
          return document.querySelector('[data-fv="hud"]') || document.querySelector('[data-fv]');
        },
        mount: function(target, data) {
          if (window.CP32Runtime && typeof window.CP32Runtime.mount === 'function') {
            return window.CP32Runtime.mount(target, data);
          }
          return v5Stub.getHudContainer();
        },
        mountHud: function(target, data) { return v5Stub.mount(target || '[data-fv="hud"]', data); },
        render: function(target, data) { return v5Stub.mount(target, data); },
        renderHud: function(target, data) { return v5Stub.mountHud(target, data); },
        refresh: function() { if (window.CP32Runtime && window.CP32Runtime.refresh) window.CP32Runtime.refresh(); return v5Stub; },
        update: function() { if (window.CP32Runtime && window.CP32Runtime.update) window.CP32Runtime.update(); return v5Stub; },
        toast: function(msg, level) { showCardToast(msg, level || 'info'); },
        notify: function(msg, level) { showCardToast(msg, level || 'info'); },
        register: function() { return v5Stub; },
        registerPlugin: function() { return v5Stub; },
        use: function() { return v5Stub; }
      };
      window.CP32V5 = v5Stub;
    })();
  }

  function postToParent(payload) {
    try {
      var targetParent = _realParentWin || (window.parent && window.parent !== window ? window.parent : null);
      if (targetParent && typeof targetParent.postMessage === 'function') {
        targetParent.postMessage(Object.assign({ instanceId: INSTANCE_ID }, payload), '*');
      }
    } catch (e) {}
  }

  function syncVarsToParent(isReplace) {
    varChangeTimestamp = Date.now();
    window.__arkCardVars = window.__cardVars;
    try {
      postToParent({
        type: 'ark-card-vars',
        vars: Object.assign({}, window.__cardVars),
        replace: Boolean(isReplace),
      });
    } catch (e) {}
  }

  function renderErrorBanner() {
    if (capturedErrors.length === 0) return;
    var mount = function() {
      var host = document.body || document.documentElement;
      if (!host) return;
      var bar = document.getElementById('__ark_card_error_bar');
      if (!bar) {
        bar = document.createElement('div');
        bar.id = '__ark_card_error_bar';
        bar.setAttribute('data-ark-sys', '1');
        bar.style.cssText = 'position:fixed;bottom:10px;right:10px;z-index:2147483647;max-width:min(380px,calc(100vw - 20px));padding:8px 10px;border-radius:10px;background:rgba(127,29,29,0.96);color:#fee2e2;border:1px solid rgba(248,113,113,0.6);font-size:11.5px;line-height:1.45;box-shadow:0 8px 24px rgba(2,6,23,0.55);font-family:Inter,system-ui,sans-serif;';
        host.appendChild(bar);
      }
      bar.innerHTML = '';
      var hdr = document.createElement('div');
      hdr.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px;font-weight:700;color:#fecaca;font-size:11px;';
      var title = document.createElement('span');
      title.textContent = 'Lỗi Script Card (' + capturedErrors.length + ')';
      var closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.textContent = '×';
      closeBtn.style.cssText = 'background:transparent;border:0;color:#fecaca;font-size:15px;line-height:1;cursor:pointer;padding:0 2px;';
      closeBtn.onclick = function() {
        capturedErrors = [];
        if (bar && bar.parentNode) bar.parentNode.removeChild(bar);
      };
      hdr.appendChild(title);
      hdr.appendChild(closeBtn);
      bar.appendChild(hdr);
      for (var i = 0; i < capturedErrors.length; i++) {
        var item = document.createElement('div');
        item.style.cssText = 'word-break:break-word;margin-top:2px;border-top:1px solid rgba(248,113,113,0.25);padding-top:3px;';
        item.textContent = capturedErrors[i];
        bar.appendChild(item);
      }
      bar.style.display = 'block';
    };
    if (document.body) mount();
    else document.addEventListener('DOMContentLoaded', mount, { once: true });
  }

  window.__arkReportCardError = function(err, contextLabel) {
    if (isSuppressedCdnOrFrameError(err)) {
      console.debug('[Ark Card Compat] Suppressed card CDN/frame error:', contextLabel || '', err);
      return;
    }
    if (isCardInternalNoise(err)) {
      return;
    }
    var msg = '';
    if (err && typeof err === 'object') {
      if (typeof err.message === 'string' && err.message) msg = err.message;
      else if (err.error && typeof err.error.message === 'string' && err.error.message) msg = err.error.message;
      else if (err.reason !== undefined) msg = (err.reason && err.reason.message) ? err.reason.message : String(err.reason);
      else msg = String(err);
      if (typeof err.lineno === 'number' && err.lineno > 0 && msg.indexOf('dòng') === -1) {
        msg += ' (dòng ' + err.lineno + ')';
      }
    } else {
      msg = String(err || 'Lỗi không xác định');
    }
    if (isSuppressedCdnOrFrameError(msg)) {
      console.debug('[Ark Card Compat] Suppressed card CDN/frame message:', msg);
      return;
    }
    if (isCardInternalNoise(msg)) {
      return;
    }
    if (contextLabel && msg.indexOf(contextLabel) === -1) {
      msg = contextLabel + ': ' + msg;
    }
    msg = msg.trim();
    if (!msg) return;
    if (capturedErrors.indexOf(msg) === -1) {
      capturedErrors.push(msg);
      if (capturedErrors.length > 5) capturedErrors.shift();
    }
    renderErrorBanner();
  };

  var _prevCardOnError = window.onerror;
  window.onerror = function(message, source, lineno, colno, error) {
    var candidate = error || message || source;
    if (isSuppressedCdnOrFrameError(candidate)) {
      console.debug('[Ark Card Compat] Suppressed card onerror:', candidate);
      return true;
    }
    if (isCardInternalNoise(candidate)) {
      return true;
    }
    if (typeof _prevCardOnError === 'function') {
      return _prevCardOnError.call(this, message, source, lineno, colno, error);
    }
    return false;
  };

  window.addEventListener('error', function(ev) {
    var tgt = ev && ev.target;
    var tgtSrc = tgt && tgt.getAttribute ? (tgt.getAttribute('src') || tgt.getAttribute('href') || '') : '';
    var errObj = ev && (ev.error || ev.message || ev.filename);
    if ((tgtSrc && isExternalCdnUrl(tgtSrc)) || isSuppressedCdnOrFrameError(errObj)) {
      if (ev.preventDefault) ev.preventDefault();
      if (ev.stopPropagation) ev.stopPropagation();
      if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
      console.debug('[Ark Card Compat] Suppressed external CDN/frame error event:', tgtSrc || (ev && (ev.message || ev.error)));
      return;
    }
    if (isCardInternalNoise(errObj)) {
      if (ev.preventDefault) ev.preventDefault();
      if (ev.stopPropagation) ev.stopPropagation();
      if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
      return;
    }
    if (ev && (ev.error || ev.message)) {
      window.__arkReportCardError(ev.error || ev);
    }
  }, true);
  window.addEventListener('unhandledrejection', function(ev) {
    if (ev && isSuppressedCdnOrFrameError(ev.reason)) {
      if (ev.preventDefault) ev.preventDefault();
      if (ev.stopPropagation) ev.stopPropagation();
      if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
      console.debug('[Ark Card Compat] Suppressed unhandled external CDN rejection:', ev.reason);
      return;
    }
    if (ev && isCardInternalNoise(ev.reason)) {
      if (ev.preventDefault) ev.preventDefault();
      if (ev.stopPropagation) ev.stopPropagation();
      if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
      return;
    }
    if (ev && ev.reason !== undefined) {
      window.__arkReportCardError(ev.reason, 'Async');
    }
  }, true);

  (function wrapReadyListeners() {
    var origDocAdd = document.addEventListener.bind(document);
    var origWinAdd = window.addEventListener.bind(window);
    function invokeReadyListener(target, type, listener) {
      window.setTimeout(function() {
        try {
          var ev = typeof Event === 'function' ? new Event(type) : { type: type };
          if (typeof listener === 'function') listener.call(target, ev);
          else if (listener && typeof listener.handleEvent === 'function') listener.handleEvent(ev);
        } catch (err) {
          window.__arkReportCardError(err, type);
        }
      }, 0);
    }
    document.addEventListener = function(type, listener, options) {
      if (type === 'DOMContentLoaded' && document.readyState !== 'loading' && listener) {
        invokeReadyListener(document, type, listener);
        return;
      }
      return origDocAdd(type, listener, options);
    };
    window.addEventListener = function(type, listener, options) {
      if ((type === 'DOMContentLoaded' && document.readyState !== 'loading') ||
          (type === 'load' && document.readyState === 'complete')) {
        if (listener) invokeReadyListener(window, type, listener);
        return;
      }
      return origWinAdd(type, listener, options);
    };
  })();

  function showCardToast(msg, level) {
    var clean = String(msg || '').replace(/\\s+/g, ' ').trim();
    if (!clean) return;
    if (isSuppressedCdnOrFrameError(clean)) {
      console.debug('[Ark Card Compat]', clean);
      return;
    }
    if (isCardInternalNoise(clean)) {
      return;
    }
    try {
      var mount = function() {
        var host = document.body || document.documentElement;
        if (!host) return;
        var toast = document.getElementById('__ark_card_toast');
        if (!toast) {
          toast = document.createElement('div');
          toast.id = '__ark_card_toast';
          toast.setAttribute('data-ark-sys', '1');
          toast.style.cssText = 'position:fixed;top:12px;right:12px;z-index:2147483647;max-width:min(340px,88vw);padding:8px 12px;border-radius:10px;background:rgba(15,23,42,0.94);color:#e2e8f0;border:1px solid rgba(56,189,248,0.45);font-size:12.5px;line-height:1.45;box-shadow:0 8px 24px rgba(2,6,23,0.45);pointer-events:none;transition:opacity .2s ease;';
          host.appendChild(toast);
        }
        toast.style.borderColor = level === 'error'
          ? 'rgba(248,113,113,0.6)'
          : level === 'warning'
            ? 'rgba(251,191,36,0.55)'
            : level === 'success'
              ? 'rgba(52,211,153,0.55)'
              : 'rgba(56,189,248,0.45)';
        toast.textContent = clean;
        toast.style.opacity = '1';
        window.clearTimeout(toast._t);
        toast._t = window.setTimeout(function() {
          toast.style.opacity = '0';
        }, 2600);
      };
      if (document.body) mount();
      else document.addEventListener('DOMContentLoaded', mount, { once: true });
    } catch (e) {}
  }

  function substituteStMacros(str, pipeVal) {
    var out = String(str || '');
    if (pipeVal !== undefined) {
      out = out.replace(/\\{\\{\\s*pipe\\s*\\}\\}/gi, String(pipeVal));
    }
    return out
      .replace(/\\{\\{\\s*(?:getvar|getglobalvar)\\s*::\\s*([^}\\s]+)\\s*\\}\\}/gi, function(_m, k) {
        var val = window.__cardVars[k];
        return val !== undefined && val !== null ? String(val) : '';
      })
      .replace(/\\{\\{\\s*user\\s*\\}\\}/gi, 'Người chơi');
  }

  function extractSendCommand(raw, pipeVal) {
    if (raw == null) return null;
    var s = substituteStMacros(String(raw), pipeVal).trim();
    if (!s) return null;
    if (/^\\/setinput\\b/i.test(s)) {
      var fillTxt = s.replace(/^\\/setinput\\s*/i, '').trim();
      return fillTxt ? { text: fillTxt, mode: 'fill' } : null;
    }
    if (/^\\/sendas\\b/i.test(s)) {
      var sendAsTxt = s.replace(/^\\/sendas\\s+(?:name\\s*=\\s*(?:"[^"]*"|'[^']*'|\\S+)\\s*)?/i, '').trim();
      return sendAsTxt ? { text: sendAsTxt, mode: 'send' } : null;
    }
    if (/^\\/send\\b/i.test(s)) {
      var sendTxt = s.replace(/^\\/send\\s*/i, '').trim();
      return sendTxt ? { text: sendTxt, mode: 'send' } : null;
    }
    if (/^\\/echo\\b/i.test(s)) {
      var echoTxt = s.replace(/^\\/echo\\s*/i, '').trim();
      if (echoTxt) showCardToast(echoTxt, 'info');
      return null;
    }
    if (/^\\/(?:setvar|setglobalvar|addvar|addglobalvar|flushvar|flushglobalvar|getvar|getglobalvar|setchatmessage|updatemessage|editmessage|mes|pass|trigger|hide|unhide|sys|comment|return|if|else)\\b/i.test(s)) {
      return null;
    }
    if (s.charAt(0) === '/') return null;
    return { text: s, mode: 'send' };
  }

  function emitSendToParent(text, mode) {
    var clean = String(text || '').trim();
    if (!clean) return false;
    sentTimestamp = Date.now();
    if (pendingChatSyncTimer) {
      window.clearTimeout(pendingChatSyncTimer);
      pendingChatSyncTimer = null;
    }
    postToParent({ type: 'ark-card-send', text: clean, mode: mode === 'fill' ? 'fill' : 'send' });
    return true;
  }

  function stripCardHtmlToPlainText(raw) {
    var str = String(raw || '');
    if (!/<[a-z]/i.test(str)) return str.trim();
    try {
      var div = document.createElement('div');
      div.innerHTML = str
        .replace(/<script\\b[^>]*>[\\s\\S]*?<\\/script\\s*>/gi, '')
        .replace(/<style\\b[^>]*>[\\s\\S]*?<\\/style\\s*>/gi, '');
      return (div.textContent || '').replace(/\\n{3,}/g, '\\n\\n').trim();
    } catch (e) {
      return str.replace(/<[^>]+>/g, ' ').replace(/\\s+/g, ' ').trim();
    }
  }

  function exportTopLevelIdentifiersFromSource(code) {
    var fnSet = {};
    var allSet = {};
    var fnRe = /(?:^|[;\\n\\r])\\s*(?:async\\s+)?function(?:\\s*\\*|\\s+)\\s*([A-Za-z_$][A-Za-z0-9_$]*)\\s*\\(/g;
    var declRe = /(?:^|[;\\n\\r])\\s*(?:const|let|var|class)\\s+([A-Za-z_$][A-Za-z0-9_$]*)\\b/g;
    var m;
    while ((m = fnRe.exec(code)) !== null) {
      if (m[1]) { fnSet[m[1]] = true; allSet[m[1]] = true; }
    }
    while ((m = declRe.exec(code)) !== null) {
      if (m[1]) allSet[m[1]] = true;
    }
    var inTry = [];
    var inFinally = [];
    Object.keys(allSet).forEach(function(name) {
      inTry.push('try{if(typeof ' + name + "!=='undefined'){window[" + JSON.stringify(name) + ']=' + name + ';}}catch(_e){}');
    });
    Object.keys(fnSet).forEach(function(name) {
      inFinally.push('try{if(typeof ' + name + "==='function'){window[" + JSON.stringify(name) + ']=' + name + ';}}catch(_e){}');
    });
    return { inTry: inTry.join('\\n'), inFinally: inFinally.join('\\n') };
  }

  function renderUpdatedCardHtmlInIframe(newHtml) {
    try {
      screenSwappedAt = Date.now();
      var rawStr = String(newHtml == null ? '' : newHtml);
      var host = document.body || document.documentElement;
      if (!host) return;

      // Clear previous dynamic head styles injected by earlier setChatMessages swaps
      var oldDynStyles = document.head ? document.head.querySelectorAll('[data-ark-dyn-style="1"]') : [];
      for (var s = 0; s < oldDynStyles.length; s++) {
        if (oldDynStyles[s].parentNode) oldDynStyles[s].parentNode.removeChild(oldDynStyles[s]);
      }

      // Remove previous card body content while keeping system toast/error/bridge nodes
      var existingChildren = Array.prototype.slice.call(host.childNodes);
      for (var c = 0; c < existingChildren.length; c++) {
        var child = existingChildren[c];
        if (child.nodeType === 1 && child.getAttribute && child.getAttribute('data-ark-sys') === '1') {
          continue;
        }
        host.removeChild(child);
      }

      var hasHtmlTags = /<[a-z!/]/i.test(rawStr);
      if (!hasHtmlTags) {
        var pWrap = document.createElement('div');
        pWrap.style.cssText = 'white-space:pre-wrap;line-height:1.75;padding:4px 0;';
        pWrap.textContent = rawStr;
        host.insertBefore(pWrap, host.firstChild);
        reportHeight();
        return;
      }

      var parser = new DOMParser();
      var parsed = parser.parseFromString(rawStr, 'text/html');
      var pendingScripts = [];

      function collectScriptsFrom(rootNode) {
        if (!rootNode) return;
        var list = Array.prototype.slice.call(rootNode.querySelectorAll('script'));
        for (var idx = 0; idx < list.length; idx++) {
          var sc = list[idx];
          var t = (sc.getAttribute('type') || '').trim().toLowerCase();
          var isNonJsData = Boolean(t && t !== 'module' && t !== 'text/javascript' && t !== 'application/javascript' && t !== 'application/ecmascript' && t !== 'text/ecmascript');
          if (isNonJsData) continue;
          pendingScripts.push({
            src: sc.getAttribute('src') || '',
            code: sc.textContent || ''
          });
          if (sc.parentNode) sc.parentNode.removeChild(sc);
        }
      }

      collectScriptsFrom(parsed.head);
      collectScriptsFrom(parsed.body);

      if (parsed.head && document.head) {
        var headNodes = Array.prototype.slice.call(parsed.head.childNodes);
        for (var h = 0; h < headNodes.length; h++) {
          var hn = headNodes[h];
          if (hn.nodeType === 1) {
            var hTag = hn.tagName.toLowerCase();
            if (hTag === 'style' || hTag === 'link') {
              var importedHeadNode = document.importNode(hn, true);
              importedHeadNode.setAttribute('data-ark-dyn-style', '1');
              document.head.appendChild(importedHeadNode);
            }
          }
        }
      }

      var insertAnchor = host.querySelector('[data-ark-sys="1"]');
      if (parsed.body) {
        var bodyNodes = Array.prototype.slice.call(parsed.body.childNodes);
        for (var b = 0; b < bodyNodes.length; b++) {
          var importedBodyNode = document.importNode(bodyNodes[b], true);
          if (insertAnchor) host.insertBefore(importedBodyNode, insertAnchor);
          else host.appendChild(importedBodyNode);
        }
      }

      hideReadOnlyBadges();

      // Execute extracted scripts AFTER all new HTML & CSS have mounted into DOM
      for (var k = 0; k < pendingScripts.length; k++) {
        var item = pendingScripts[k];
        var newScript = document.createElement('script');
        if (item.src && !item.code.trim()) {
          if (isExternalCdnUrl(item.src)) {
            newScript.onerror = function(ev) {
              if (ev && ev.preventDefault) ev.preventDefault();
              console.debug('[Ark Card Compat] External script CDN load bypassed:', item.src);
              return true;
            };
          }
          newScript.src = item.src;
          host.appendChild(newScript);
          continue;
        }
        var normCode = String(item.code || '')
          .replace(/^[ \\t]*import\\s+(?:[^;\\n]*?\\s+from\\s+)?(['"])(https?:\\/\\/[^'"]*magvarupdate[^'"]*)\\1\\s*;?/gim, '/* [Ark Card Compat] bypassed external MVU import */')
          .replace(/^([ \\t]*)export\\s+default\\s+(?=(?:async\\s+)?function\\b|class\\b)/gm, '$1')
          .replace(/^([ \\t]*)export\\s+(?=(?:async\\s+)?function\\b|const\\b|let\\b|var\\b|class\\b)/gm, '$1');
        var exp = exportTopLevelIdentifiersFromSource(normCode);
        var innerCode =
          'try {\\n' + normCode + '\\n' + exp.inTry + '\\n} catch (e) {\\n' +
          '  if (typeof window.__arkIsSuppressedCdnError === "function" && window.__arkIsSuppressedCdnError(e)) {\\n' +
          '    console.debug("[Ark Card Compat]", e);\\n' +
          '  } else {\\n' +
          '    console.warn("[Card Script]", e);\\n' +
          '    if (typeof window.__arkReportCardError === "function") { window.__arkReportCardError(e, "Card Script"); }\\n' +
          '  }\\n' +
          '}' + (exp.inFinally ? ' finally {\\n' + exp.inFinally + '\\n}' : '');
        var hasFrameDecl = /(?:^|[;\\n\\r{}])\\s*(?:var|let|const|function(?:\\s*\\*)?|class)\\s+(?:window|self|globalThis|parent|top)\\b/.test(normCode);
        var hasConsoleDecl = /(?:^|[;\\n\\r{}])\\s*(?:var|let|const|function(?:\\s*\\*)?|class)\\s+console\\b/.test(normCode);
        newScript.textContent = hasFrameDecl
          ? innerCode
          : hasConsoleDecl
            ? '(function(){var __arkW=window.__arkSafeFrameProxy||window;(function(window,self,globalThis,parent,top){\\n' + innerCode + '\\n})(__arkW,__arkW,__arkW,__arkW,__arkW);})();'
            : '(function(){var __arkW=window.__arkSafeFrameProxy||window;var __arkC=window.__arkSafeConsole||console;(function(window,self,globalThis,parent,top,console){\\n' + innerCode + '\\n})(__arkW,__arkW,__arkW,__arkW,__arkW,__arkC);})();';
        host.appendChild(newScript);
      }

      hideReadOnlyBadges();
      reportHeight();
      window.setTimeout(reportHeight, 60);
      window.eventEmit('character_message_rendered', 0);
      window.eventEmit('CHARACTER_MESSAGE_RENDERED', 0);
    } catch (err) {
      window.__arkReportCardError(err, 'Render Card HTML');
    }
  }
  window.__arkRenderCardHtml = renderUpdatedCardHtmlInIframe;

  // Provide SillyTavern / TavernHelper / JS-Slash-Runner compatibility shims
  window.send = function(text) {
    return emitSendToParent(text, 'send');
  };
  window.triggerSlash = async function(cmd) {
    var raw = String(cmd || '');
    var rawSegments = raw.split(/\\s*\\|{1,2}\\s*(?=\\/[a-z])|\\r?\\n\\s*(?=\\/[a-z])/i);
    var sendCollected = [];
    var fillCollected = [];
    var pipeVal = '';
    var triggered = false;
    var varsChangedInCall = false;

    for (var i = 0; i < rawSegments.length; i++) {
      var part = rawSegments[i].trim();
      if (!part) continue;

      var passMatch = part.match(/^\\/pass(?:\\s+([\\s\\S]*))?$/i);
      if (passMatch) {
        pipeVal = substituteStMacros(passMatch[1] || '', pipeVal).trim();
        continue;
      }

      var setMatch = part.match(/^\\/(?:setvar|setglobalvar)\\s+(?:key\\s*=\\s*)?(?:"([^"]+)"|'([^']+)'|([^\\s=]+))(?:\\s+([\\s\\S]*))?$/i);
      if (setMatch) {
        var keyName = (setMatch[1] || setMatch[2] || setMatch[3] || '').trim();
        if (keyName) {
          var rawSetArg = setMatch[4] !== undefined ? setMatch[4] : String(pipeVal || '');
          var nextVal = substituteStMacros(rawSetArg, pipeVal).trim();
          window.__cardVars[keyName] = nextVal;
          pipeVal = nextVal;
          varsChangedInCall = true;
          syncVarsToParent(false);
        }
        continue;
      }

      var getMatch = part.match(/^\\/(?:getvar|getglobalvar)\\s+(?:key\\s*=\\s*)?(?:"([^"]+)"|'([^']+)'|([^\\s=]+))\\s*$/i);
      if (getMatch) {
        var gKey = (getMatch[1] || getMatch[2] || getMatch[3] || '').trim();
        var gVal = gKey && window.__cardVars[gKey] !== undefined && window.__cardVars[gKey] !== null
          ? String(window.__cardVars[gKey])
          : '';
        pipeVal = gVal;
        continue;
      }

      var addMatch = part.match(/^\\/(?:addvar|addglobalvar)\\s+(?:key\\s*=\\s*)?(?:"([^"]+)"|'([^']+)'|([^\\s=]+))(?:\\s+([\\s\\S]*))?$/i);
      if (addMatch) {
        var aKey = (addMatch[1] || addMatch[2] || addMatch[3] || '').trim();
        var aRaw = substituteStMacros(addMatch[4] !== undefined ? addMatch[4] : String(pipeVal || ''), pipeVal).trim();
        if (aKey) {
          var curNum = Number(window.__cardVars[aKey]);
          var deltaNum = Number(aRaw);
          if (!isNaN(curNum) && !isNaN(deltaNum)) {
            window.__cardVars[aKey] = curNum + deltaNum;
          } else {
            window.__cardVars[aKey] = String(window.__cardVars[aKey] || '') + aRaw;
          }
          pipeVal = String(window.__cardVars[aKey]);
          varsChangedInCall = true;
          syncVarsToParent(false);
        }
        continue;
      }

      var flushMatch = part.match(/^\\/(?:flushvar|flushglobalvar)\\s+(?:key\\s*=\\s*)?(?:"([^"]+)"|'([^']+)'|([^\\s=]+))\\s*$/i);
      if (flushMatch) {
        var fKey = (flushMatch[1] || flushMatch[2] || flushMatch[3] || '').trim();
        if (fKey) {
          delete window.__cardVars[fKey];
          varsChangedInCall = true;
          syncVarsToParent(true);
        }
        pipeVal = '';
        continue;
      }

      var setMsgMatch = part.match(/^\\/(?:setchatmessage|updatemessage|editmessage|mes)\\s+(?:(?:id|message_id)\\s*=\\s*(\\d+)\\s+)?([\\s\\S]+)$/i);
      if (setMsgMatch) {
        var targetSlashId = setMsgMatch[1] ? parseInt(setMsgMatch[1], 10) : 0;
        var nextSlashMsg = substituteStMacros(setMsgMatch[2], pipeVal);
        await window.setChatMessage(nextSlashMsg, isNaN(targetSlashId) ? 0 : targetSlashId);
        pipeVal = nextSlashMsg;
        continue;
      }

      if (/^\\/trigger\\b/i.test(part)) {
        triggered = true;
        continue;
      }

      var extracted = extractSendCommand(part, pipeVal);
      if (extracted) {
        if (extracted.mode === 'fill') fillCollected.push(extracted.text);
        else sendCollected.push(extracted.text);
        pipeVal = extracted.text;
      }
    }

    if (sendCollected.length > 0) {
      emitSendToParent(sendCollected.join('\\n'), 'send');
    } else if (fillCollected.length > 0) {
      emitSendToParent(fillCollected.join('\\n'), 'fill');
    } else if (triggered) {
      var summary = collectAllCreatorData(null);
      postToParent({
        type: 'ark-card-trigger',
        text: summary || '',
        varsChanged: varsChangedInCall
      });
    }
    return pipeVal;
  };
  window.STscript = window.triggerSlash;
  window.executeSlashCommands = window.triggerSlash;
  window.executeSlashCommandsWithOptions = function(cmd) { return window.triggerSlash(cmd); };

  window.st_echo = function(typeOrMsg, maybeMsg) {
    var level = maybeMsg !== undefined ? String(typeOrMsg || 'info') : 'info';
    var msg = maybeMsg !== undefined ? maybeMsg : typeOrMsg;
    var text = typeof msg === 'string' ? msg : JSON.stringify(msg || '');
    showCardToast(text, level);
    return text;
  };

  window.getVar = function(k) {
    var key = String(k || '');
    if (Object.prototype.hasOwnProperty.call(window.__cardVars, key)) {
      return window.__cardVars[key];
    }
    var resolvePathOn = function(root) {
      if (!root || typeof root !== 'object') return undefined;
      if (Object.prototype.hasOwnProperty.call(root, key)) return root[key];
      if (key.indexOf('.') !== -1 || key.charAt(0) === '/') {
        var parts = key.charAt(0) === '/' ? key.slice(1).split('/').filter(Boolean) : key.split('.');
        var cur = root;
        for (var i = 0; i < parts.length; i++) {
          if (cur && typeof cur === 'object' && parts[i] in cur) cur = cur[parts[i]];
          else return undefined;
        }
        return cur;
      }
      return undefined;
    };
    var direct = resolvePathOn(window.__cardVars);
    if (direct !== undefined) return direct;
    if (window.__cardVars.stat_data && typeof window.__cardVars.stat_data === 'object') {
      return resolvePathOn(window.__cardVars.stat_data);
    }
    return undefined;
  };
  window.setVar = function(k, v) {
    var key = String(k || '');
    if (!key) return v;
    if (key.indexOf('.') !== -1 || key.charAt(0) === '/') {
      setArkNestedVar(window.__cardVars, key, v);
      if (Object.prototype.hasOwnProperty.call(window.__cardVars, key)) {
        window.__cardVars[key] = v;
      }
    } else {
      window.__cardVars[key] = v;
    }
    syncVarsToParent(false);
    return v;
  };
  window.getVariables = createSafeCompatProxy(function(opt) {
    var env = buildArkMvuEnvelope();
    if (opt && typeof opt === 'object' && (opt.type === 'chat' || opt.type === 'message')) {
      return env;
    }
    return Object.assign({}, window.__cardVars, env);
  }, 'getVariables');
  window.getAllVariables = window.getVariables;
  window.replaceVariables = createSafeCompatProxy(function(nextVars) {
    if (nextVars && typeof nextVars === 'object') {
      if (nextVars.stat_data && typeof nextVars.stat_data === 'object' && !Array.isArray(nextVars.stat_data)) {
        var clonedStat = cloneArkPlainJson(nextVars.stat_data);
        var merged = Object.assign({}, window.__cardVars || {}, nextVars, { stat_data: clonedStat });
        if (clonedStat['Nhân vật chính'] && typeof clonedStat['Nhân vật chính'] === 'object') {
          merged['Nhân vật chính'] = Object.assign({}, merged['Nhân vật chính'] || {}, clonedStat['Nhân vật chính']);
        }
        window.__cardVars = merged;
      } else {
        window.__cardVars = Object.assign({}, nextVars);
      }
      syncVarsToParent(true);
    }
    return window.__cardVars;
  }, 'replaceVariables');
  window.insertOrAssignVariables = function(patch) {
    if (patch && typeof patch === 'object') {
      window.__cardVars = Object.assign({}, window.__cardVars, patch);
      syncVarsToParent(false);
    }
    return window.__cardVars;
  };
  window.insertVariables = window.insertOrAssignVariables;
  window.setVariables = window.insertOrAssignVariables;
  window.deleteVariable = function(key) {
    delete window.__cardVars[String(key || '')];
    syncVarsToParent(true);
    return window.__cardVars;
  };
  window.updateVariablesWith = function(updater) {
    if (typeof updater === 'function') {
      var draft = Object.assign({}, window.__cardVars, buildArkMvuEnvelope());
      var res = updater(draft);
      window.__cardVars = (res && typeof res === 'object') ? res : draft;
      syncVarsToParent(true);
    }
    return window.__cardVars;
  };

  window.getChatMessages = function(range) {
    var list = enrichArkChatListWithMvu(window.__arkChatMessages.slice());
    for (var i = 0; i < list.length; i++) {
      if (list[i] && typeof list[i] === 'object') {
        var sd = list[i].variables && list[i].variables[0] && list[i].variables[0].stat_data ? list[i].variables[0].stat_data : buildArkMvuStatData();
        list[i].data = Object.assign({}, list[i].data || {}, { stat_data: cloneArkPlainJson(sd) });
      }
    }
    if (typeof range === 'number' && !isNaN(range)) {
      var idx = range < 0 ? list.length + range : range;
      return list[idx] ? [list[idx]] : [];
    }
    if (typeof range === 'string' && /^-?\\d+$/.test(range.trim())) {
      var sIdx = parseInt(range.trim(), 10);
      var rIdx = sIdx < 0 ? list.length + sIdx : sIdx;
      return list[rIdx] ? [list[rIdx]] : [];
    }
    return list;
  };
  window.getLastMessageId = function() {
    return Math.max(0, window.__arkChatMessages.length - 1);
  };
  window.setChatMessages = function(msgs) {
    var resolvedMsgs = typeof msgs === 'function' ? msgs(window.getChatMessages()) : msgs;
    var list = Array.isArray(resolvedMsgs) ? resolvedMsgs : (resolvedMsgs ? [resolvedMsgs] : []);
    var forwardedUserText = '';
    var updatedDisplayHtml = null;
    var updatedMsgId = 0;

    for (var i = 0; i < list.length; i++) {
      var rawEntry = list[i];
      if (rawEntry == null) continue;
      var m = typeof rawEntry === 'string'
        ? { message_id: i, role: 'assistant', is_user: false, message: rawEntry }
        : rawEntry;
      if (typeof m !== 'object') continue;
      var id = typeof m.message_id === 'number' ? m.message_id : 0;
      var existingMsg = window.__arkChatMessages[id] || { message_id: id, role: 'assistant', is_user: false };
      var mergedMsg = Object.assign({}, existingMsg, m);
      var hasMessageField = m.message !== undefined || m.mes !== undefined;
      if (hasMessageField) {
        var rawBody = m.message != null ? m.message : (m.mes != null ? m.mes : '');
        var msgBody = String(rawBody || '');
        mergedMsg.message = msgBody;
        mergedMsg.mes = msgBody;
        window.__arkChatMessages[id] = mergedMsg;
        if (m.role === 'user' || m.is_user === true) {
          if (msgBody.trim()) forwardedUserText = stripCardHtmlToPlainText(msgBody);
        } else {
          updatedDisplayHtml = msgBody;
          updatedMsgId = id;
        }
      } else {
        window.__arkChatMessages[id] = mergedMsg;
      }
    }

    if (updatedDisplayHtml !== null) {
      messageUpdateTimestamp = Date.now();
      screenSwappedAt = Date.now();
      if (pendingLocalRenderTimer) {
        window.clearTimeout(pendingLocalRenderTimer);
        pendingLocalRenderTimer = null;
      }
      postToParent({
        type: 'ark-card-update-message',
        message: updatedDisplayHtml,
        messageId: updatedMsgId
      });
      // Fallback local swap only if parent srcDoc does not reload within 85ms (e.g. identical raw text / no host handler)
      var snapshotHtml = updatedDisplayHtml;
      pendingLocalRenderTimer = window.setTimeout(function() {
        pendingLocalRenderTimer = null;
        renderUpdatedCardHtmlInIframe(snapshotHtml);
      }, 85);
    }

    var calledAt = Date.now();
    if (forwardedUserText && (calledAt - lastUserClickAt < 5000)) {
      pendingChatSyncTimer = window.setTimeout(function() {
        if (sentTimestamp >= calledAt - 20) return;
        var summary = collectAllCreatorData(null);
        emitSendToParent(summary ? summary + '\\n\\n' + forwardedUserText : forwardedUserText, 'send');
      }, 90);
    }
    return Promise.resolve();
  };
  window.setChatMessage = function(msgOrObj, indexOrObj) {
    var idx = 0;
    var payloadObj = msgOrObj;
    if (typeof msgOrObj === 'number') {
      idx = msgOrObj;
      payloadObj = indexOrObj;
    } else if (typeof indexOrObj === 'number') {
      idx = indexOrObj;
    }
    var payload = typeof payloadObj === 'string'
      ? { message_id: idx, message: payloadObj }
      : Object.assign({ message_id: idx }, payloadObj || {});
    return window.setChatMessages([payload]);
  };
  window.updateMessage = window.setChatMessage;
  window.updateChatMessage = window.setChatMessage;
  window.createChatMessages = function(msgs) {
    var list = Array.isArray(msgs) ? msgs : [msgs];
    var parts = [];
    for (var i = 0; i < list.length; i++) {
      var m = list[i];
      if (!m) continue;
      var txt = typeof m === 'string' ? m : (m.message || m.mes || '');
      var plain = stripCardHtmlToPlainText(txt);
      if (plain) parts.push(plain);
    }
    if (parts.length > 0) {
      emitSendToParent(parts.join('\\n'), 'send');
    }
    return Promise.resolve();
  };

  var _listeners = {};
  window.eventOn = createSafeCompatProxy(function(ev, cb) {
    if (!ev || typeof cb !== 'function') return { stop: function(){} };
    (_listeners[ev] = _listeners[ev] || []).push(cb);
    return {
      stop: function() { window.eventRemoveListener(ev, cb); }
    };
  }, 'eventOn');
  window.eventOnce = createSafeCompatProxy(function(ev, cb) {
    if (!ev || typeof cb !== 'function') return { stop: function(){} };
    var wrap = function() {
      window.eventRemoveListener(ev, wrap);
      return cb.apply(null, arguments);
    };
    return window.eventOn(ev, wrap);
  }, 'eventOnce');
  window.eventRemoveListener = createSafeCompatProxy(function(ev, cb) {
    var list = _listeners[ev];
    if (!list) return;
    var idx = list.indexOf(cb);
    if (idx >= 0) list.splice(idx, 1);
  }, 'eventRemoveListener');
  window.eventClearEvent = function(ev) {
    delete _listeners[ev];
  };
  window.eventEmit = createSafeCompatProxy(function(ev) {
    var args = Array.prototype.slice.call(arguments, 1);
    var list = (_listeners[ev] || []).slice();
    for (var i = 0; i < list.length; i++) {
      try { list[i].apply(null, args); } catch (e) { window.__arkReportCardError(e, 'Event ' + ev); }
    }
    return Promise.resolve();
  }, 'eventEmit');
  window.eventSource = createSafeCompatProxy({
    on: window.eventOn,
    once: window.eventOnce,
    emit: window.eventEmit,
    removeListener: window.eventRemoveListener,
    off: window.eventRemoveListener,
    makeLast: window.eventOn,
    makeFirst: window.eventOn,
    clearEvent: window.eventClearEvent
  }, 'eventSource');
  window.tavern_events = {
    APP_READY: 'app_ready',
    CHAT_CHANGED: 'chat_id_changed',
    MESSAGE_SENT: 'message_sent',
    MESSAGE_RECEIVED: 'message_received',
    MESSAGE_EDITED: 'message_edited',
    USER_MESSAGE_RENDERED: 'user_message_rendered',
    CHARACTER_MESSAGE_RENDERED: 'character_message_rendered',
    GENERATION_ENDED: 'generation_ended'
  };
  window.getButtonEvent = function(name) { return 'button_' + String(name || '').trim(); };
  window.waitGlobalInitialized = function() { return Promise.resolve(); };
  window.getTavernHelperVersion = function() { return '4.0.0'; };
  window.getCurrentMessageId = function() { return 0; };
  window.TavernHelper = {
    version: '4.0.0',
    getTavernHelperVersion: window.getTavernHelperVersion,
    getCurrentMessageId: window.getCurrentMessageId,
    getVar: window.getVar,
    setVar: window.setVar,
    getVariable: window.getVar,
    setVariable: window.setVar,
    getVariables: window.getVariables,
    getAllVariables: window.getAllVariables,
    getGlobalVariables: window.getVariables,
    getCharVariables: window.getVariables,
    getMessageVariables: window.getVariables,
    replaceVariables: window.replaceVariables,
    insertOrAssignVariables: window.insertOrAssignVariables,
    insertVariables: window.insertVariables,
    setVariables: window.setVariables,
    deleteVariable: window.deleteVariable,
    updateVariablesWith: window.updateVariablesWith,
    triggerSlash: window.triggerSlash,
    triggerSlashWithResult: window.triggerSlash,
    STscript: window.STscript,
    st_echo: window.st_echo,
    setChatMessage: window.setChatMessage,
    setChatMessages: window.setChatMessages,
    updateMessage: window.updateMessage,
    updateChatMessage: window.updateChatMessage,
    createChatMessages: window.createChatMessages,
    getChatMessages: window.getChatMessages,
    getLastMessageId: window.getLastMessageId,
    getWorldbookNames: function() { return []; },
    getWorldbook: function() { return Promise.resolve([]); },
    getCharLorebooks: function() { return { primary: null, additional: [] }; },
    getLorebookEntries: function() { return Promise.resolve([]); },
    getScriptButtons: function() { return []; },
    replaceScriptButtons: function() {},
    formatAsTavernRegexedString: function(s) { return String(s == null ? '' : s); },
    setExtensionPrompt: window.setExtensionPrompt,
    getExtensionPrompt: window.getExtensionPrompt,
    errorCatched: function(fn) { return fn; },
    generate: function(opts) {
      var promptText = typeof opts === 'string' ? opts : (opts && (opts.user_input || opts.prompt || opts.injects && opts.injects[0] && opts.injects[0].content) || '');
      if (promptText) {
        emitSendToParent(String(promptText), 'send');
      } else {
        postToParent({ type: 'ark-card-trigger', text: '', varsChanged: false });
      }
      return Promise.resolve('');
    },
    generateRaw: function(opts) { return window.TavernHelper.generate(opts); },
    substitudeMacros: substituteStMacros,
    substituteMacros: substituteStMacros,
    substituteParams: substituteStMacros,
    eventOn: window.eventOn,
    eventOnce: window.eventOnce,
    eventEmit: window.eventEmit,
    eventRemoveListener: window.eventRemoveListener,
    eventClearEvent: window.eventClearEvent,
    getButtonEvent: window.getButtonEvent
  };

  // Lightweight Mvu shim for cards checking window.Mvu
  if (typeof window.Mvu === 'undefined') {
    window.Mvu = {
      events: {
        VARIABLE_INITIALIZED: 'mvu_variable_initialized',
        VARIABLE_UPDATE_STARTED: 'mvu_variable_update_started',
        VARIABLE_UPDATE_ENDED: 'mvu_variable_update_ended',
        SINGLE_VARIABLE_UPDATED: 'mvu_single_variable_updated'
      },
      getMvuData: function() {
        return buildArkMvuEnvelope();
      },
      replaceMvuData: function(data) {
        if (data && typeof data === 'object') {
          var nextStat = data.stat_data && typeof data.stat_data === 'object' ? data.stat_data : data;
          var clonedStat = cloneArkPlainJson(nextStat);
          var nextVars = Object.assign({}, window.__cardVars || {}, clonedStat, { stat_data: clonedStat });
          window.replaceVariables(nextVars);
        }
        return Promise.resolve();
      },
      getMvuVariable: function(data, path, opts) {
        var root = data && data.stat_data ? data.stat_data : (data || buildArkMvuStatData());
        var parts = String(path || '').split('.').filter(Boolean);
        var cur = root;
        for (var i = 0; i < parts.length; i++) {
          if (cur && typeof cur === 'object' && parts[i] in cur) cur = cur[parts[i]];
          else return opts && 'default_value' in opts ? opts.default_value : undefined;
        }
        return cur;
      },
      setMvuVariable: function(data, path, value) {
        setArkNestedVar(window.__cardVars, path, value);
        var nextStat = buildArkMvuStatData();
        setArkNestedVar(nextStat, path, value);
        window.__cardVars.stat_data = nextStat;
        if (data && typeof data === 'object') {
          var root = data.stat_data && typeof data.stat_data === 'object' ? data.stat_data : data;
          setArkNestedVar(root, path, value);
        }
        syncVarsToParent(false);
        return Promise.resolve(true);
      }
    };
  }

  window.addEventListener('message', function(ev) {
    if (ev && ev.data && ev.data.type === 'ark-parent-vars-sync' && ev.data.instanceId === INSTANCE_ID) {
      if (ev.data.vars && typeof ev.data.vars === 'object') {
        window.__cardVars = cloneArkPlainJson(ev.data.vars);
        if (!window.__cardVars.stat_data || typeof window.__cardVars.stat_data !== 'object') {
          window.__cardVars.stat_data = buildArkMvuStatData();
        }
        window.__arkCardVars = window.__cardVars;
        enrichArkChatListWithMvu(window.__arkChatMessages || []);
      }
    }
  });

  // Expose real Lodash (_) from parent window when available; fallback to lightweight shim otherwise
  if (typeof window._ === 'undefined' && _realParentWin && _realParentWin._) {
    try { window._ = _realParentWin._; } catch (e) {}
  }
  if (typeof window._ === 'undefined') {
    window._ = createSafeCompatProxy({
      get: function(obj, path, def) {
        if (obj == null) return def;
        var parts = Array.isArray(path) ? path : String(path || '').replace(/\\[(\\d+)\\]/g, '.$1').replace(/\\[['"]([^'"]+)['"]\\]/g, '.$1').split('.').filter(Boolean);
        var cur = obj;
        for (var i = 0; i < parts.length; i++) {
          if (cur != null && typeof cur === 'object' && parts[i] in cur) cur = cur[parts[i]];
          else return def;
        }
        return cur === undefined ? def : cur;
      },
      set: function(obj, path, val) {
        if (!obj || typeof obj !== 'object') return obj;
        var parts = Array.isArray(path) ? path : String(path || '').replace(/\\[(\\d+)\\]/g, '.$1').replace(/\\[['"]([^'"]+)['"]\\]/g, '.$1').split('.').filter(Boolean);
        var cur = obj;
        for (var i = 0; i < parts.length - 1; i++) {
          if (!cur[parts[i]] || typeof cur[parts[i]] !== 'object') {
            cur[parts[i]] = /^\\d+$/.test(parts[i + 1]) ? [] : {};
          }
          cur = cur[parts[i]];
        }
        if (parts.length > 0) cur[parts[parts.length - 1]] = val;
        return obj;
      },
      has: function(obj, path) {
        return window._.get(obj, path, '__ARK_MISSING__') !== '__ARK_MISSING__';
      },
      cloneDeep: function(val) {
        try { return JSON.parse(JSON.stringify(val)); } catch (e) { return val; }
      },
      merge: function(target) {
        var out = target && typeof target === 'object' ? target : {};
        for (var i = 1; i < arguments.length; i++) {
          var src = arguments[i];
          if (!src || typeof src !== 'object') continue;
          Object.keys(src).forEach(function(k) {
            if (src[k] && typeof src[k] === 'object' && !Array.isArray(src[k]) && out[k] && typeof out[k] === 'object' && !Array.isArray(out[k])) {
              window._.merge(out[k], src[k]);
            } else {
              out[k] = src[k];
            }
          });
        }
        return out;
      },
      defaultsDeep: function(target) {
        var out = target && typeof target === 'object' ? target : {};
        for (var i = 1; i < arguments.length; i++) {
          var src = arguments[i];
          if (!src || typeof src !== 'object') continue;
          Object.keys(src).forEach(function(k) {
            if (out[k] === undefined) {
              out[k] = window._.cloneDeep(src[k]);
            } else if (src[k] && typeof src[k] === 'object' && !Array.isArray(src[k]) && out[k] && typeof out[k] === 'object' && !Array.isArray(out[k])) {
              window._.defaultsDeep(out[k], src[k]);
            }
          });
        }
        return out;
      },
      isEqual: function(a, b) {
        if (a === b) return true;
        try { return JSON.stringify(a) === JSON.stringify(b); } catch (e) { return false; }
      },
      isEmpty: function(v) {
        if (v == null) return true;
        if (Array.isArray(v) || typeof v === 'string') return v.length === 0;
        if (typeof v === 'object') return Object.keys(v).length === 0;
        return false;
      },
      isPlainObject: function(v) {
        return Boolean(v && typeof v === 'object' && !Array.isArray(v));
      },
      debounce: function(fn, wait) {
        var t = null;
        var d = function() {
          var ctx = this, args = arguments;
          window.clearTimeout(t);
          t = window.setTimeout(function() { t = null; fn.apply(ctx, args); }, wait || 0);
        };
        d.cancel = function() { window.clearTimeout(t); t = null; };
        return d;
      },
      throttle: function(fn, wait) {
        var last = 0;
        return function() {
          var now = Date.now();
          if (now - last >= (wait || 0)) {
            last = now;
            return fn.apply(this, arguments);
          }
        };
      },
      uniq: function(arr) {
        if (!Array.isArray(arr)) return [];
        var out = [];
        for (var i = 0; i < arr.length; i++) if (out.indexOf(arr[i]) === -1) out.push(arr[i]);
        return out;
      },
      flatten: function(arr) {
        if (!Array.isArray(arr)) return [];
        return Array.prototype.concat.apply([], arr);
      },
      pick: function(obj, keys) {
        var out = {};
        if (!obj || typeof obj !== 'object' || !Array.isArray(keys)) return out;
        for (var i = 0; i < keys.length; i++) if (keys[i] in obj) out[keys[i]] = obj[keys[i]];
        return out;
      },
      omit: function(obj, keys) {
        var out = obj && typeof obj === 'object' ? Object.assign({}, obj) : {};
        if (Array.isArray(keys)) for (var i = 0; i < keys.length; i++) delete out[keys[i]];
        return out;
      }
    }, '_');
  }

  // Expose real Zod v4 (window.z) from parent window (no manual Zod stub needed)
  if (typeof window.z === 'undefined' && _realParentWin && _realParentWin.z) {
    try { window.z = _realParentWin.z; } catch (e) {}
  }

  // CP32Runtime v4.0 compatibility bridge:
  // If a real user-imported CP32Runtime exists on parent window, expose it directly;
  // otherwise provide a compatible v4.0 bridge wired to TavernHelper, vars, slash commands & [data-fv="hud"].
  (function installCp32RuntimeBridge() {
    var parentRealCp32 = null;
    try {
      if (_realParentWin && _realParentWin.CP32Runtime && !_realParentWin.CP32Runtime.isArkCompatStub) {
        parentRealCp32 = _realParentWin.CP32Runtime;
      }
    } catch (e) {}

    if (parentRealCp32) {
      window.CP32Runtime = parentRealCp32;
      return;
    }

    var registeredViews = Object.create(null);
    var cp32 = {
      version: '4.0.0',
      VERSION: '4.0.0',
      ver: '4.0',
      major: 4,
      minor: 0,
      apiVersion: 4,
      ready: true,
      isReady: true,
      initialized: true,
      isArkCompatStub: true,
      init: function() { return Promise.resolve(cp32); },
      whenReady: function(cb) {
        if (typeof cb === 'function') {
          try { cb(cp32); } catch (err) { window.__arkReportCardError(err, 'CP32Runtime'); }
        }
        return Promise.resolve(cp32);
      },
      onReady: function(cb) { return cp32.whenReady(cb); },
      checkVersion: function(minVer) {
        var parts = String(minVer || '4.0').split('.').map(function(n) { return parseInt(n, 10) || 0; });
        return (parts[0] || 0) <= 4;
      },
      hasTavernHelper: function() { return Boolean(window.TavernHelper); },
      getVars: window.getVariables,
      getVariables: window.getVariables,
      getState: window.getVariables,
      getData: window.getVariables,
      setVars: window.insertOrAssignVariables,
      setVariables: window.insertOrAssignVariables,
      setState: window.insertOrAssignVariables,
      replaceVars: window.replaceVariables,
      updateState: function(patchOrFn) {
        if (typeof patchOrFn === 'function') return window.updateVariablesWith(patchOrFn);
        return window.insertOrAssignVariables(patchOrFn);
      },
      getVar: function(path, fallback) {
        var val = window.getVar(path);
        return val !== undefined ? val : fallback;
      },
      get: function(path, fallback) { return cp32.getVar(path, fallback); },
      setVar: window.setVar,
      set: window.setVar,
      send: window.send,
      sendMessage: window.send,
      triggerSlash: window.triggerSlash,
      slash: window.triggerSlash,
      runSlash: window.triggerSlash,
      exec: window.triggerSlash,
      setMessage: window.setChatMessage,
      updateMessage: window.setChatMessage,
      getMessages: window.getChatMessages,
      getLastMessage: function() {
        var list = window.getChatMessages();
        return list.length > 0 ? list[list.length - 1] : null;
      },
      generate: function(opts) { return window.TavernHelper.generate(opts); },
      trigger: function() { return window.TavernHelper.generate(); },
      on: window.eventOn,
      once: window.eventOnce,
      off: window.eventRemoveListener,
      emit: window.eventEmit,
      getHudContainer: function() {
        return document.querySelector('[data-fv="hud"]') || document.querySelector('[data-fv]');
      },
      registerView: function(name, renderer) {
        if (name && typeof renderer === 'function') {
          registeredViews[String(name)] = renderer;
        }
        return cp32;
      },
      mount: function(target, data) {
        var el = typeof target === 'string' ? document.querySelector(target) : (target || cp32.getHudContainer());
        if (el && typeof registeredViews.hud === 'function') {
          try { registeredViews.hud(el, data || window.getVariables()); } catch (err) { window.__arkReportCardError(err, 'CP32Runtime.mount'); }
        }
        reportHeight();
        return el;
      },
      mountHud: function(target, data) { return cp32.mount(target || '[data-fv="hud"]', data); },
      render: function(target, data) { return cp32.mount(target, data); },
      renderHud: function(target, data) { return cp32.mountHud(target, data); },
      refresh: function() { reportHeight(); return cp32; },
      update: function() { reportHeight(); return cp32; },
      unmount: function() {},
      storage: {
        get: function(k, def) {
          try {
            var raw = window.localStorage.getItem('cp32_' + String(k));
            return raw == null ? def : JSON.parse(raw);
          } catch (e) { return def; }
        },
        set: function(k, v) {
          try { window.localStorage.setItem('cp32_' + String(k), JSON.stringify(v)); } catch (e) {}
        },
        remove: function(k) {
          try { window.localStorage.removeItem('cp32_' + String(k)); } catch (e) {}
        }
      },
      setExtensionPrompt: window.setExtensionPrompt,
      getExtensionPrompt: window.getExtensionPrompt,
      toast: function(msg, level) { showCardToast(msg, level || 'info'); },
      notify: function(msg, level) { showCardToast(msg, level || 'info'); }
    };

    window.CP32Runtime = cp32;
    document.addEventListener('DOMContentLoaded', function() {
      try {
        window.dispatchEvent(new CustomEvent('CP32Runtime:ready', { detail: cp32 }));
        window.eventEmit('CP32Runtime:ready', cp32);
      } catch (e) {}
    }, { once: true });
  })();

  window.__arkGetStContext = function() {
    var charName = __arkMeta.name2 || 'Thế giới';
    var playerName = __arkMeta.name1 || 'Người chơi';
    var mvuEnv = buildArkMvuEnvelope();
    var chatList = enrichArkChatListWithMvu(window.__arkChatMessages || [], mvuEnv);
    var liveMeta = getArkLiveChatMetadata(mvuEnv);
    return createSafeCompatProxy({
      name1: playerName,
      name2: charName,
      this_chid: 0,
      characterId: 0,
      characters: [
        {
          name: charName,
          description: __arkMeta.description || '',
          avatar: 'default.png',
          data: {
            name: charName,
            description: __arkMeta.description || '',
            extensions: {}
          }
        }
      ],
      groupId: null,
      groups: [],
      chatId: 'ark_lite_active',
      getCurrentChatId: function() { return 'ark_lite_active'; },
      chat: chatList,
      variables: Object.assign({}, window.__cardVars || {}, mvuEnv),
      extensionSettings: window.__arkExtensionSettings || {},
      extensionPrompts: window.extension_prompts || {},
      extension_prompts: window.extension_prompts || {},
      saveSettingsDebounced: saveSettingsDebounced,
      setExtensionPrompt: window.setExtensionPrompt,
      getExtensionPrompt: window.getExtensionPrompt,
      eventSource: window.eventSource,
      event_types: window.tavern_events,
      eventTypes: window.tavern_events,
      executeSlashCommands: window.triggerSlash,
      executeSlashCommandsWithOptions: window.executeSlashCommandsWithOptions,
      substituteParams: substituteStMacros,
      chatMetadata: liveMeta,
      chat_metadata: liveMeta,
      onlineStatus: 'connected',
      callGenericPopup: function() { return Promise.resolve(null); },
      saveChat: function() {
        var first = window.__arkChatMessages && window.__arkChatMessages[0];
        if (first) {
          var nextHtml = first.mes !== undefined ? first.mes : first.message;
          if (typeof nextHtml === 'string') {
            return window.setChatMessages([{ message_id: 0, message: nextHtml }]);
          }
        }
        return Promise.resolve();
      },
      reloadCurrentChat: function() {
        var first = window.__arkChatMessages && window.__arkChatMessages[0];
        if (first) {
          var nextHtml = first.mes !== undefined ? first.mes : first.message;
          if (typeof nextHtml === 'string') {
            return window.setChatMessages([{ message_id: 0, message: nextHtml }]);
          }
        }
        return Promise.resolve();
      },
      updateMessageBlock: function(id, msgObj) {
        return window.setChatMessage(msgObj, typeof id === 'number' ? id : 0);
      }
    }, 'SillyTavern.context');
  };
  var stCompatBase = {
    getContext: window.__arkGetStContext,
    setExtensionPrompt: window.setExtensionPrompt,
    getExtensionPrompt: window.getExtensionPrompt,
    extensionSettings: window.__arkExtensionSettings || {},
    extensionPrompts: window.extension_prompts || {},
    extension_prompts: window.extension_prompts || {},
    saveSettingsDebounced: saveSettingsDebounced,
    eventSource: window.eventSource,
    event_types: window.tavern_events,
    eventTypes: window.tavern_events,
    isArkCompatStub: true
  };
  try {
    Object.defineProperties(stCompatBase, {
      characters: { configurable: true, enumerable: true, get: function() { return window.__arkGetStContext().characters; } },
      this_chid: { configurable: true, enumerable: true, get: function() { return 0; } },
      chat: { configurable: true, enumerable: true, get: function() { return window.__arkGetStContext().chat; } },
      name1: { configurable: true, enumerable: true, get: function() { return __arkMeta.name1 || 'Người chơi'; } },
      name2: { configurable: true, enumerable: true, get: function() { return __arkMeta.name2 || 'Thế giới'; } },
      chatMetadata: { configurable: true, enumerable: true, get: function() { return window.__arkGetStContext().chatMetadata; } },
      chat_metadata: { configurable: true, enumerable: true, get: function() { return window.__arkGetStContext().chat_metadata; } }
    });
  } catch (e) {}
  window.SillyTavern = createSafeCompatProxy(stCompatBase, 'SillyTavern');
  window.toastr = createSafeCompatProxy({
    options: {},
    success: function(m, t){ showCardToast(t ? t + ': ' + m : m, 'success'); },
    info: function(m, t){ showCardToast(t ? t + ': ' + m : m, 'info'); },
    warning: function(m, t){ showCardToast(t ? t + ': ' + m : m, 'warning'); },
    error: function(m, t){
      var combined = [t, m].filter(Boolean).join(': ');
      if (isSuppressedCdnOrFrameError(combined)) {
        console.debug('[Ark Card Compat] Suppressed toastr error:', combined);
        return;
      }
      if (isCardInternalNoise(combined)) {
        return;
      }
      showCardToast(combined, 'error');
    },
    clear: function(){ var el = document.getElementById('__ark_card_toast'); if (el) el.style.opacity = '0'; },
    remove: function(){ var el = document.getElementById('__ark_card_toast'); if (el) el.style.opacity = '0'; }
  }, 'toastr');
  window.alert = function(m){ showCardToast(m, 'info'); };
  window.confirm = function(){ return true; };

  // Lightweight jQuery ($) shim so cards using jQuery selectors/handlers work without external CDN
  if (typeof window.$ === 'undefined' && typeof window.jQuery === 'undefined') {
    var JQ = function(sel, ctx) {
      if (!(this instanceof JQ)) return new JQ(sel, ctx);
      this.length = 0;
      if (!sel) return this;
      if (typeof sel === 'function') {
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sel);
        else window.setTimeout(sel, 0);
        return this;
      }
      var nodes = [];
      if (sel === window || sel === document || sel.nodeType) {
        nodes = [sel];
      } else if (sel instanceof JQ) {
        return sel;
      } else if (Array.isArray(sel) || (typeof sel === 'object' && typeof sel.length === 'number')) {
        nodes = Array.prototype.slice.call(sel);
      } else if (typeof sel === 'string') {
        var trimmed = sel.trim();
        if (trimmed.charAt(0) === '<') {
          var tmp = document.createElement('div');
          tmp.innerHTML = trimmed;
          nodes = Array.prototype.slice.call(tmp.children);
        } else {
          try {
            var root = ctx && ctx.querySelectorAll ? ctx : document;
            nodes = Array.prototype.slice.call(root.querySelectorAll(trimmed));
          } catch (e) { nodes = []; }
        }
      }
      for (var i = 0; i < nodes.length; i++) this[i] = nodes[i];
      this.length = nodes.length;
      return this;
    };
    JQ.prototype = {
      ready: function(fn) {
        if (typeof fn === 'function') {
          if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
          else window.setTimeout(fn, 0);
        }
        return this;
      },
      get: function(idx) {
        if (idx === undefined) return this.toArray();
        var i = idx < 0 ? this.length + idx : idx;
        return this[i];
      },
      toArray: function() {
        var arr = [];
        for (var i = 0; i < this.length; i++) arr.push(this[i]);
        return arr;
      },
      each: function(fn) {
        for (var i = 0; i < this.length; i++) {
          if (fn.call(this[i], i, this[i]) === false) break;
        }
        return this;
      },
      map: function(fn) {
        var res = [];
        for (var i = 0; i < this.length; i++) res.push(fn.call(this[i], i, this[i]));
        return new JQ(res);
      },
      eq: function(idx) {
        var i = idx < 0 ? this.length + idx : idx;
        return new JQ(this[i] ? [this[i]] : []);
      },
      first: function() { return this.eq(0); },
      last: function() { return this.eq(-1); },
      filter: function(selOrFn) {
        var out = [];
        this.each(function(idx) {
          if (typeof selOrFn === 'function') {
            if (selOrFn.call(this, idx, this)) out.push(this);
          } else if (typeof selOrFn === 'string' && this.matches && this.matches(selOrFn)) {
            out.push(this);
          }
        });
        return new JQ(out);
      },
      not: function(selOrFn) {
        var out = [];
        this.each(function(idx) {
          if (typeof selOrFn === 'function') {
            if (!selOrFn.call(this, idx, this)) out.push(this);
          } else if (typeof selOrFn === 'string' && (!this.matches || !this.matches(selOrFn))) {
            out.push(this);
          } else if (selOrFn && selOrFn.nodeType && this !== selOrFn) {
            out.push(this);
          }
        });
        return new JQ(out);
      },
      find: function(sel) {
        var found = [];
        this.each(function() {
          if (!this.querySelectorAll) return;
          var list = this.querySelectorAll(sel);
          for (var j = 0; j < list.length; j++) {
            if (found.indexOf(list[j]) === -1) found.push(list[j]);
          }
        });
        return new JQ(found);
      },
      closest: function(sel) {
        var out = [];
        this.each(function() {
          if (this.closest) {
            var m = this.closest(sel);
            if (m && out.indexOf(m) === -1) out.push(m);
          }
        });
        return new JQ(out);
      },
      parent: function() {
        var out = [];
        this.each(function() {
          if (this.parentElement && out.indexOf(this.parentElement) === -1) out.push(this.parentElement);
        });
        return new JQ(out);
      },
      parents: function(sel) {
        var out = [];
        this.each(function() {
          var p = this.parentElement;
          while (p) {
            if ((!sel || (p.matches && p.matches(sel))) && out.indexOf(p) === -1) out.push(p);
            p = p.parentElement;
          }
        });
        return new JQ(out);
      },
      next: function(sel) {
        var out = [];
        this.each(function() {
          var n = this.nextElementSibling;
          if (n && (!sel || (n.matches && n.matches(sel))) && out.indexOf(n) === -1) out.push(n);
        });
        return new JQ(out);
      },
      prev: function(sel) {
        var out = [];
        this.each(function() {
          var p = this.previousElementSibling;
          if (p && (!sel || (p.matches && p.matches(sel))) && out.indexOf(p) === -1) out.push(p);
        });
        return new JQ(out);
      },
      children: function(sel) {
        var out = [];
        this.each(function() {
          var ch = this.children || [];
          for (var i = 0; i < ch.length; i++) {
            if (!sel || (ch[i].matches && ch[i].matches(sel))) out.push(ch[i]);
          }
        });
        return new JQ(out);
      },
      siblings: function(sel) {
        var out = [];
        this.each(function() {
          var p = this.parentElement;
          if (!p) return;
          var ch = p.children;
          for (var i = 0; i < ch.length; i++) {
            if (ch[i] !== this && (!sel || (ch[i].matches && ch[i].matches(sel))) && out.indexOf(ch[i]) === -1) {
              out.push(ch[i]);
            }
          }
        });
        return new JQ(out);
      },
      addClass: function(cls) {
        var list = String(cls || '').trim().split(/\\s+/).filter(Boolean);
        return this.each(function() {
          if (!this.classList) return;
          for (var i = 0; i < list.length; i++) this.classList.add(list[i]);
        });
      },
      removeClass: function(cls) {
        var list = String(cls || '').trim().split(/\\s+/).filter(Boolean);
        return this.each(function() {
          if (!this.classList) return;
          if (list.length === 0) { this.className = ''; return; }
          for (var i = 0; i < list.length; i++) this.classList.remove(list[i]);
        });
      },
      toggleClass: function(cls, force) {
        var list = String(cls || '').trim().split(/\\s+/).filter(Boolean);
        return this.each(function() {
          if (!this.classList) return;
          for (var i = 0; i < list.length; i++) {
            if (force === undefined) this.classList.toggle(list[i]);
            else this.classList.toggle(list[i], Boolean(force));
          }
        });
      },
      hasClass: function(cls) {
        return Boolean(this[0] && this[0].classList && this[0].classList.contains(cls));
      },
      show: function() { return this.each(function() { if (this.style) this.style.display = ''; }); },
      hide: function() { return this.each(function() { if (this.style) this.style.display = 'none'; }); },
      toggle: function(show) {
        return this.each(function() {
          if (!this.style) return;
          var isHidden = window.getComputedStyle(this).display === 'none';
          var shouldShow = show !== undefined ? Boolean(show) : isHidden;
          this.style.display = shouldShow ? '' : 'none';
        });
      },
      fadeIn: function(a, b) {
        this.show();
        var cb = typeof a === 'function' ? a : (typeof b === 'function' ? b : null);
        if (cb) this.each(function() { cb.call(this); });
        return this;
      },
      fadeOut: function(a, b) {
        this.hide();
        var cb = typeof a === 'function' ? a : (typeof b === 'function' ? b : null);
        if (cb) this.each(function() { cb.call(this); });
        return this;
      },
      slideDown: function(a, b) { return this.fadeIn(a, b); },
      slideUp: function(a, b) { return this.fadeOut(a, b); },
      slideToggle: function() { return this.toggle(); },
      animate: function(props, a, b) {
        if (props && typeof props === 'object') this.css(props);
        var cb = typeof a === 'function' ? a : (typeof b === 'function' ? b : null);
        if (cb) this.each(function() { cb.call(this); });
        return this;
      },
      text: function(val) {
        if (val === undefined) return this[0] ? (this[0].textContent || '') : '';
        return this.each(function() { this.textContent = String(val); });
      },
      html: function(val) {
        if (val === undefined) return this[0] ? (this[0].innerHTML || '') : '';
        return this.each(function() { this.innerHTML = String(val); });
      },
      val: function(val) {
        if (val === undefined) return this[0] ? this[0].value : '';
        return this.each(function() { this.value = val; });
      },
      attr: function(k, v) {
        if (typeof k === 'object' && k) {
          var self = this;
          Object.keys(k).forEach(function(key) { self.attr(key, k[key]); });
          return this;
        }
        if (v === undefined) return this[0] && this[0].getAttribute ? this[0].getAttribute(k) : undefined;
        return this.each(function() { if (this.setAttribute) this.setAttribute(k, String(v)); });
      },
      removeAttr: function(k) {
        return this.each(function() { if (this.removeAttribute) this.removeAttribute(k); });
      },
      prop: function(k, v) {
        if (v === undefined) return this[0] ? this[0][k] : undefined;
        return this.each(function() { this[k] = v; });
      },
      data: function(k, v) {
        if (typeof k === 'object' && k) {
          var self = this;
          Object.keys(k).forEach(function(key) { self.data(key, k[key]); });
          return this;
        }
        if (v === undefined) {
          if (!this[0] || !this[0].dataset) return undefined;
          return this[0].dataset[k] !== undefined ? this[0].dataset[k] : this[0].getAttribute('data-' + k);
        }
        return this.each(function() { if (this.dataset) this.dataset[k] = v; });
      },
      css: function(k, v) {
        if (typeof k === 'object' && k) {
          var self = this;
          Object.keys(k).forEach(function(key) { self.css(key, k[key]); });
          return this;
        }
        if (v === undefined) return this[0] ? window.getComputedStyle(this[0])[k] : '';
        return this.each(function() { if (this.style) this.style[k] = String(v); });
      },
      append: function(c) {
        return this.each(function() {
          var host = this;
          if (typeof c === 'string') host.insertAdjacentHTML('beforeend', c);
          else if (c instanceof JQ) c.each(function() { host.appendChild(this); });
          else if (c && c.nodeType) host.appendChild(c);
        });
      },
      prepend: function(c) {
        return this.each(function() {
          var host = this;
          if (typeof c === 'string') host.insertAdjacentHTML('afterbegin', c);
          else if (c instanceof JQ) c.each(function() { host.insertBefore(this, host.firstChild); });
          else if (c && c.nodeType) host.insertBefore(c, host.firstChild);
        });
      },
      after: function(c) {
        return this.each(function() {
          if (typeof c === 'string') this.insertAdjacentHTML('afterend', c);
          else if (c && c.nodeType && this.parentNode) this.parentNode.insertBefore(c, this.nextSibling);
        });
      },
      before: function(c) {
        return this.each(function() {
          if (typeof c === 'string') this.insertAdjacentHTML('beforebegin', c);
          else if (c && c.nodeType && this.parentNode) this.parentNode.insertBefore(c, this);
        });
      },
      appendTo: function(target) { new JQ(target).append(this); return this; },
      prependTo: function(target) { new JQ(target).prepend(this); return this; },
      clone: function() {
        var out = [];
        this.each(function() { if (this.cloneNode) out.push(this.cloneNode(true)); });
        return new JQ(out);
      },
      replaceWith: function(c) {
        return this.each(function() {
          if (!this.parentNode) return;
          if (typeof c === 'string') { this.insertAdjacentHTML('beforebegin', c); this.parentNode.removeChild(this); }
          else if (c && c.nodeType) { this.parentNode.replaceChild(c, this); }
        });
      },
      empty: function() { return this.each(function() { this.innerHTML = ''; }); },
      remove: function() { return this.each(function() { if (this.parentNode) this.parentNode.removeChild(this); }); },
      is: function(sel) { return Boolean(this[0] && this[0].matches && this[0].matches(sel)); },
      focus: function() { return this.each(function() { if (this.focus) this.focus(); }); },
      blur: function() { return this.each(function() { if (this.blur) this.blur(); }); },
      select: function() { return this.each(function() { if (this.select) this.select(); }); },
      on: function(events, selOrFn, maybeFn) {
        var sel = typeof selOrFn === 'string' ? selOrFn : null;
        var fn = typeof selOrFn === 'function' ? selOrFn : maybeFn;
        if (typeof fn !== 'function') return this;
        var evList = String(events || '').trim().split(/\\s+/).filter(Boolean);
        return this.each(function() {
          var targetEl = this;
          targetEl.__arkJqHandlers = targetEl.__arkJqHandlers || [];
          evList.forEach(function(evName) {
            var baseEv = evName.split('.')[0];
            if (!baseEv) return;
            var wrapper = function(ev) {
              if (!sel) {
                fn.call(targetEl, ev);
              } else if (ev.target && ev.target.closest) {
                var matched = ev.target.closest(sel);
                if (matched && targetEl.contains(matched)) fn.call(matched, ev);
              }
            };
            targetEl.addEventListener(baseEv, wrapper);
            targetEl.__arkJqHandlers.push({ ev: baseEv, rawEv: evName, orig: fn, wrapper: wrapper });
          });
        });
      },
      off: function(events) {
        if (!events) {
          return this.each(function() {
            var list = this.__arkJqHandlers || [];
            for (var i = 0; i < list.length; i++) {
              this.removeEventListener(list[i].ev, list[i].wrapper);
            }
            this.__arkJqHandlers = [];
          });
        }
        var evList = String(events).trim().split(/\\s+/).filter(Boolean);
        return this.each(function() {
          var list = this.__arkJqHandlers || [];
          var kept = [];
          for (var i = 0; i < list.length; i++) {
            var item = list[i];
            var hit = evList.some(function(req) { return req === item.rawEv || req.split('.')[0] === item.ev; });
            if (hit) this.removeEventListener(item.ev, item.wrapper);
            else kept.push(item);
          }
          this.__arkJqHandlers = kept;
        });
      },
      click: function(fn) { return fn ? this.on('click', fn) : this.each(function() { if (this.click) this.click(); }); },
      change: function(fn) { return fn ? this.on('change', fn) : this.trigger('change'); },
      input: function(fn) { return fn ? this.on('input', fn) : this.trigger('input'); },
      submit: function(fn) { return fn ? this.on('submit', fn) : this.trigger('submit'); },
      trigger: function(evName) {
        return this.each(function() {
          if (this.dispatchEvent) this.dispatchEvent(new Event(String(evName).split('.')[0], { bubbles: true, cancelable: true }));
        });
      }
    };
    JQ.fn = JQ.prototype;
    JQ.each = function(obj, fn) {
      if (Array.isArray(obj) || (obj && typeof obj.length === 'number')) {
        for (var i = 0; i < obj.length; i++) if (fn.call(obj[i], i, obj[i]) === false) break;
      } else if (obj && typeof obj === 'object') {
        Object.keys(obj).forEach(function(k) { fn.call(obj[k], k, obj[k]); });
      }
      return obj;
    };
    JQ.extend = function() {
      var target = arguments[0] || {};
      for (var i = 1; i < arguments.length; i++) {
        var src = arguments[i];
        if (src && typeof src === 'object') {
          Object.keys(src).forEach(function(k) { target[k] = src[k]; });
        }
      }
      return target;
    };
    JQ.trim = function(s) { return String(s || '').trim(); };
    window.$ = JQ;
    window.jQuery = JQ;
  }

  function hideReadOnlyBadges() {
    try {
      var nodes = document.querySelectorAll('div, span, p, small, strong, em, section, aside');
      for (var i = 0; i < nodes.length; i++) {
        var el = nodes[i];
        if (el.dataset.arkBannerHidden === '1') continue;
        if (el.querySelector('input, select, textarea, form, button')) continue;
        var txt = (el.textContent || '').replace(/\\s+/g, ' ').trim();
        if (!txt || txt.length > 180) continue;
        if (/Xem\\s*trước\\s*khởi\\s*đầu|Chỉ\\s*đọc\\s*[·•|:-]\\s*Không\\s*ghi\\s*biến|Chỉ\\s*đọc\\s*·\\s*Không\\s*ghi|Read-only\\s*preview/i.test(txt)) {
          el.style.setProperty('display', 'none', 'important');
          el.setAttribute('aria-hidden', 'true');
          el.dataset.arkBannerHidden = '1';
        }
      }
    } catch (e) {}
  }

  function findEnclosingOverlay(btn) {
    if (!btn) return null;
    var cur = btn.parentElement;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      var cls = (typeof cur.className === 'string' ? cur.className : '') || '';
      var role = cur.getAttribute('role') || '';
      var pos = '';
      try { pos = window.getComputedStyle(cur).position; } catch (e) {}
      if (
        role === 'dialog' ||
        /\\b(?:modal|overlay|backdrop|popup|dialog)\\b/i.test(cls) ||
        pos === 'fixed'
      ) {
        return cur;
      }
      cur = cur.parentElement;
    }
    return null;
  }

  function forceCloseOverlay(overlay) {
    if (!overlay) return;
    overlay.style.setProperty('display', 'none', 'important');
    overlay.style.setProperty('pointer-events', 'none', 'important');
    overlay.classList.remove('show', 'open', 'active', 'visible', 'is-open');
    overlay.setAttribute('aria-hidden', 'true');
  }

  function collectAllCreatorData(modalScope) {
    var lines = [];
    var seen = {};
    function pushLine(label, val) {
      var v = String(val || '').replace(/\\s+/g, ' ').trim();
      if (!v) return;
      var l = String(label || '').replace(/[:*]+$/, '').trim();
      var entry = l ? '- ' + l + ': ' + v : '- ' + v;
      if (!seen[entry]) {
        seen[entry] = true;
        lines.push(entry);
      }
    }

    var ctrls = document.querySelectorAll('input, select, textarea');
    for (var i = 0; i < ctrls.length; i++) {
      var c = ctrls[i];
      var tag = c.tagName.toLowerCase();
      var type = (c.getAttribute('type') || 'text').toLowerCase();
      if (type === 'button' || type === 'submit' || type === 'reset' || type === 'hidden') continue;
      var lbl = c.getAttribute('aria-label') || c.getAttribute('placeholder') || c.getAttribute('data-label') || '';
      if (!lbl && c.id) {
        var forLbl = document.querySelector('label[for="' + c.id.replace(/["\\\\]/g, '\\\\$&') + '"]');
        if (forLbl) lbl = (forLbl.textContent || '').trim();
      }
      if (!lbl) {
        var wrapLbl = c.closest('label');
        if (wrapLbl) lbl = (wrapLbl.textContent || '').trim();
      }
      if (!lbl && c.previousElementSibling) {
        var prevTxt = (c.previousElementSibling.textContent || '').trim();
        if (prevTxt.length <= 60) lbl = prevTxt;
      }
      if (!lbl) lbl = c.getAttribute('name') || '';

      if (tag === 'input' && (type === 'checkbox' || type === 'radio')) {
        if (!c.checked) continue;
        var cbVal = (c.value && c.value !== 'on') ? c.value : (lbl || 'Đã chọn');
        pushLine(c.name && c.name !== lbl ? c.name : '', cbVal);
      } else if (tag === 'select') {
        var opts = Array.prototype.slice.call(c.selectedOptions || [])
          .map(function(o){ return (o.textContent || o.value || '').trim(); })
          .filter(Boolean).join(', ');
        pushLine(lbl, opts);
      } else {
        pushLine(lbl, c.value);
      }
    }

    var activeBtns = document.querySelectorAll('button.active, button.is-active, button.selected, button[aria-pressed="true"], .card.selected, .card.active, .option.selected, .option.active, [data-selected="true"]');
    for (var j = 0; j < activeBtns.length; j++) {
      var ab = activeBtns[j];
      var t = (ab.getAttribute('data-value') || ab.textContent || '').replace(/\\s+/g, ' ').trim();
      if (!t || t.length > 140) continue;
      if (/^(?:1\\.|2\\.|3\\.|X|×|✕|Đóng|Quay lại)/i.test(t)) continue;
      pushLine('', t);
    }

    if (modalScope) {
      var summaryEls = modalScope.querySelectorAll('.summary, .preview, [class*="summary"], [class*="preview"], [class*="result"], p, li');
      for (var m = 0; m < summaryEls.length; m++) {
        var st = (summaryEls[m].textContent || '').replace(/\\s+/g, ' ').trim();
        if (st && st.length >= 6 && st.length <= 300 && !/Xem\\s*trước|Chỉ\\s*đọc|Không\\s*ghi/i.test(st)) {
          pushLine('', st);
        }
      }
    }

    var varKeys = Object.keys(window.__cardVars || {});
    for (var k = 0; k < varKeys.length; k++) {
      var vk = varKeys[k];
      var vv = window.__cardVars[vk];
      if (vv !== undefined && vv !== null && String(vv).trim()) {
        pushLine(vk, typeof vv === 'object' ? JSON.stringify(vv) : String(vv));
      }
    }

    if (lines.length === 0) return '';
    return '[Khởi tạo nhân vật / Thiết lập mở đầu]\\n' + lines.join('\\n');
  }

  function showClickDebugToast(text) {
    try {
      var mount = function() {
        var host = document.body || document.documentElement;
        if (!host) return;
        var dbg = document.getElementById('__ark_card_debug_toast');
        if (!dbg) {
          dbg = document.createElement('div');
          dbg.id = '__ark_card_debug_toast';
          dbg.setAttribute('data-ark-sys', '1');
          dbg.style.cssText = 'position:fixed;bottom:10px;left:10px;z-index:2147483647;max-width:min(520px,calc(100vw - 20px));display:flex;align-items:flex-start;gap:8px;padding:7px 10px;border-radius:9px;background:rgba(15,23,42,0.94);color:#fef08a;border:1px solid rgba(250,204,21,0.68);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;line-height:1.4;box-shadow:0 8px 22px rgba(2,6,23,0.55);word-break:break-word;pointer-events:none;';
          var msgSpan = document.createElement('span');
          msgSpan.className = '__ark_dbg_msg';
          msgSpan.style.flex = '1';
          var closeDbg = document.createElement('button');
          closeDbg.type = 'button';
          closeDbg.textContent = '×';
          closeDbg.setAttribute('data-ark-sys', '1');
          closeDbg.style.cssText = 'background:transparent;border:0;color:#fde68a;font-size:14px;line-height:1;cursor:pointer;padding:0 2px;flex-shrink:0;pointer-events:auto;';
          closeDbg.onclick = function(ev) {
            if (ev && ev.stopPropagation) ev.stopPropagation();
            if (dbg && dbg.parentNode) dbg.parentNode.removeChild(dbg);
          };
          dbg.appendChild(msgSpan);
          dbg.appendChild(closeDbg);
          host.appendChild(dbg);
        }
        var targetSpan = dbg.querySelector('.__ark_dbg_msg');
        if (targetSpan) targetSpan.textContent = text;
        dbg.style.display = 'flex';
        window.clearTimeout(dbg._t);
        dbg._t = window.setTimeout(function() {
          if (dbg && dbg.parentNode) dbg.parentNode.removeChild(dbg);
        }, 6500);
      };
      if (document.body || document.documentElement) mount();
    } catch (e) {}
  }

  function getBodySnapshotSig() {
    if (!document.body) return '';
    var parts = [];
    var children = document.body.children || [];
    for (var i = 0; i < children.length; i++) {
      var el = children[i];
      if (el.getAttribute && el.getAttribute('data-ark-sys') === '1') continue;
      var html = el.outerHTML || '';
      parts.push(html.length + ':' + html.slice(0, 200) + '|' + html.slice(-200));
    }
    return parts.join('||');
  }

  function isActionButtonCandidate(el) {
    if (!el || el.nodeType !== 1) return false;
    var tag = el.tagName.toLowerCase();
    if (tag === 'summary' || tag === 'label') {
      return (
        el.hasAttribute('onclick') ||
        el.hasAttribute('data-command') ||
        el.hasAttribute('data-slash') ||
        el.hasAttribute('data-send') ||
        el.hasAttribute('data-choice')
      );
    }
    if (tag === 'button' || tag === 'a') return true;
    if (tag === 'input') {
      var it = (el.getAttribute('type') || '').toLowerCase();
      return it === 'button' || it === 'submit';
    }
    if ((el.getAttribute('role') || '').toLowerCase() === 'button') return true;
    if (
      el.hasAttribute('onclick') ||
      el.hasAttribute('data-command') ||
      el.hasAttribute('data-slash') ||
      el.hasAttribute('data-send') ||
      el.hasAttribute('data-step') ||
      el.hasAttribute('data-choice') ||
      el.hasAttribute('data-submit') ||
      el.hasAttribute('data-confirm') ||
      el.hasAttribute('data-close') ||
      el.hasAttribute('data-dismiss')
    ) {
      return true;
    }
    var cls = typeof el.className === 'string' ? el.className : '';
    if (
      cls &&
      /(?:btn|button|choice|option|close|modal-close)/i.test(cls) &&
      !/(?:^|[\s_-])(?:group|list|wrap|wrapper|container|row|box|grid|bar|area|holder|section|panel|buttons|choices|options)(?:$|[\s_-])/i.test(cls) &&
      !el.querySelector('button, [role="button"], input[type="button"], input[type="submit"], a, [onclick], [data-command], [data-slash], [data-send]')
    ) {
      return true;
    }
    return false;
  }

  function closestActionButton(startEl) {
    if (!startEl) return null;
    var cur = startEl.nodeType === 1 ? startEl : startEl.parentElement;
    var classCandidate = null;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      var tag = cur.tagName ? cur.tagName.toLowerCase() : '';
      if (tag === 'summary' || tag === 'label') {
        if (
          cur.hasAttribute('onclick') ||
          cur.hasAttribute('data-command') ||
          cur.hasAttribute('data-slash') ||
          cur.hasAttribute('data-send') ||
          cur.hasAttribute('data-choice')
        ) {
          return cur;
        }
        return null;
      }
      if (
        tag === 'button' ||
        tag === 'a' ||
        (tag === 'input' && /^(?:button|submit)$/i.test(cur.getAttribute('type') || '')) ||
        (cur.getAttribute('role') || '').toLowerCase() === 'button' ||
        cur.hasAttribute('onclick') ||
        cur.hasAttribute('data-command') ||
        cur.hasAttribute('data-slash') ||
        cur.hasAttribute('data-send') ||
        cur.hasAttribute('data-step') ||
        cur.hasAttribute('data-choice') ||
        cur.hasAttribute('data-submit') ||
        cur.hasAttribute('data-confirm') ||
        cur.hasAttribute('data-close') ||
        cur.hasAttribute('data-dismiss')
      ) {
        return cur;
      }
      if (!classCandidate && isActionButtonCandidate(cur)) {
        classCandidate = cur;
      }
      cur = cur.parentElement;
    }
    return classCandidate;
  }

  function isElementHiddenInDom(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.hasAttribute('hidden')) return true;
    if (el.classList && (el.classList.contains('hidden') || el.classList.contains('d-none'))) return true;
    try {
      return window.getComputedStyle(el).display === 'none';
    } catch (e) {
      return el.style && el.style.display === 'none';
    }
  }

  function revealTargetElement(el, hideEl) {
    if (!el) return false;
    if (hideEl && hideEl !== el && hideEl !== document.body && hideEl !== document.documentElement) {
      hideEl.style.display = 'none';
      hideEl.setAttribute('aria-hidden', 'true');
    }
    el.removeAttribute('hidden');
    if (el.classList) {
      el.classList.remove('hidden', 'd-none');
      el.classList.add('active', 'show');
    }
    if (el.style) {
      if (el.style.display === 'none') el.style.display = '';
      if (window.getComputedStyle(el).display === 'none') {
        el.style.setProperty('display', 'block', 'important');
      }
    }
    el.removeAttribute('aria-hidden');
    screenSwappedAt = Date.now();
    reportHeight();
    window.setTimeout(reportHeight, 60);
    return true;
  }

  function revealHiddenStepForButton(btn) {
    if (!btn) return false;
    var targetSel = (btn.getAttribute('data-target') || '').trim();
    if (!targetSel) {
      var hrefAttr = (btn.getAttribute('href') || '').trim();
      if (hrefAttr.charAt(0) === '#' && hrefAttr.length > 1) targetSel = hrefAttr;
    }
    if (targetSel) {
      try {
        var normSel = targetSel.charAt(0) === '#' || targetSel.charAt(0) === '.' ? targetSel : '#' + targetSel;
        var explicitEl = document.querySelector(normSel);
        if (explicitEl && isElementHiddenInDom(explicitEl)) {
          var currentContainer = btn.closest('[data-step], [data-stage], .step, .stage, .screen, .page, section, div');
          var shouldHide = currentContainer && currentContainer.parentElement === explicitEl.parentElement ? currentContainer : null;
          return revealTargetElement(explicitEl, shouldHide);
        }
      } catch (e) {}
    }

    var stepAttr = (btn.getAttribute('data-step') || '').trim();
    if (stepAttr) {
      var escapedStep = stepAttr.replace(/["\\\\]/g, '\\\\$&');
      var stepCandidates = document.querySelectorAll(
        '[data-step-content="' + escapedStep + '"], [data-stage="' + escapedStep + '"], #step-' + escapedStep + ', #step' + escapedStep + ', .step-' + escapedStep
      );
      for (var s = 0; s < stepCandidates.length; s++) {
        var cand = stepCandidates[s];
        if (cand !== btn && isElementHiddenInDom(cand)) {
          var curStepWrap = btn.closest('[data-step-content], [data-stage], .step, .stage, .screen, .page, section');
          return revealTargetElement(cand, curStepWrap && curStepWrap.parentElement === cand.parentElement ? curStepWrap : null);
        }
      }
    }

    // Walk up up to 4 ancestors to see if the enclosing step/screen/panel has an immediately following hidden sibling step
    var walker = btn.parentElement;
    for (var depth = 0; depth < 5 && walker && walker !== document.body && walker !== document.documentElement; depth++) {
      var nextSib = walker.nextElementSibling;
      while (nextSib && nextSib.getAttribute && nextSib.getAttribute('data-ark-sys') === '1') {
        nextSib = nextSib.nextElementSibling;
      }
      if (
        nextSib &&
        isElementHiddenInDom(nextSib) &&
        !/^(?:script|style|template)$/i.test(nextSib.tagName) &&
        (nextSib.textContent || '').trim().length > 0
      ) {
        return revealTargetElement(nextSib, walker);
      }
      walker = walker.parentElement;
    }
    return false;
  }

  // Capture-phase listener so stopPropagation() inside a card button never blocks click diagnostics, slash attributes, or step fallbacks
  document.addEventListener('click', function(ev) {
    lastUserClickAt = Date.now();
    var target = ev.target;
    if (!target || !target.closest) return;
    if (target.closest('#__ark_card_error_bar, #__ark_card_debug_toast, #__ark_card_toast')) return;

    var btn = closestActionButton(target);
    var clickedEl = btn || (target.nodeType === 1 ? target : target.parentElement);
    if (clickedEl) {
      var clickedTag = clickedEl.tagName ? clickedEl.tagName.toLowerCase() : 'node';
      var clickedId = clickedEl.id ? '#' + clickedEl.id : '(none)';
      var rawCls = typeof clickedEl.className === 'string' ? clickedEl.className.trim().replace(/\\s+/g, '.') : '';
      var clickedCls = rawCls || '(none)';
      var rawOnclick = clickedEl.getAttribute ? clickedEl.getAttribute('onclick') : null;
      var clickedOnclick = rawOnclick
        ? rawOnclick.replace(/\\s+/g, ' ').trim().slice(0, 100)
        : (typeof clickedEl.onclick === 'function' ? '[JS onclick]' : '(none)');
      showClickDebugToast(
        'Clicked: <' + clickedTag + '> id=' + clickedId + ' class=' + clickedCls + ' onclick=' + clickedOnclick
      );
    }

    if (!btn) return;
    var txt = (btn.value || btn.textContent || btn.getAttribute('aria-label') || '').replace(/\\s+/g, ' ').trim();
    var overlay = findEnclosingOverlay(btn);
    var clickAt = Date.now();
    var snapBefore = getBodySnapshotSig();

    // 1. Support SillyTavern Slash-Button / Data-Attribute triggers (data-command, data-slash, data-send, data-choice)
    var dataSlash = (btn.getAttribute('data-command') || btn.getAttribute('data-slash') || '').trim();
    var dataSendAttr = (btn.getAttribute('data-send') || btn.getAttribute('data-choice') || '').trim();
    if (dataSlash || dataSendAttr) {
      window.setTimeout(function() {
        if (
          sentTimestamp >= clickAt - 5 ||
          messageUpdateTimestamp >= clickAt - 5 ||
          screenSwappedAt >= clickAt - 5 ||
          varChangeTimestamp >= clickAt - 5
        ) {
          return;
        }
        if (dataSlash) {
          window.triggerSlash(dataSlash);
          return;
        }
        if (dataSendAttr.charAt(0) === '/') {
          window.triggerSlash(dataSendAttr);
        } else {
          emitSendToParent(dataSendAttr, 'send');
        }
      }, 35);
      return;
    }

    var isCloseBtn =
      btn.classList.contains('close') ||
      btn.classList.contains('modal-close') ||
      btn.hasAttribute('data-close') ||
      btn.hasAttribute('data-dismiss') ||
      /^(?:x|×|✕|close|cancel|back|hủy|đóng|quay\\s*lại(?:\\s*chỉnh\\s*sửa)?)$/i.test(txt);

    if (isCloseBtn && overlay) {
      window.setTimeout(function() {
        try {
          if (window.getComputedStyle(overlay).display !== 'none') {
            forceCloseOverlay(overlay);
          }
          reportHeight();
        } catch (e) {}
      }, 65);
      return;
    }

    var isFinalConfirm =
      btn.hasAttribute('data-submit') ||
      btn.hasAttribute('data-confirm') ||
      /khởi\\s*đầu\\s*với\\s*thiết\\s*lập\\s*này|xác\\s*nhận\\s*(?:khởi\\s*tạo|bắt\\s*đầu|thiết\\s*lập)|bắt\\s*đầu\\s*(?:chơi|ngay|câu\\s*chuyện)|confirm\\s*(?:and|&)?\\s*start|start\\s*(?:game|story|now)|hoàn\\s*tất\\s*(?:tạo|khởi\\s*tạo)/i.test(txt);

    if (isFinalConfirm) {
      window.setTimeout(function() {
        if (overlay) forceCloseOverlay(overlay);
        if (sentTimestamp >= clickAt - 10 || screenSwappedAt >= clickAt - 10 || messageUpdateTimestamp >= clickAt - 10) {
          reportHeight();
          return;
        }
        var summary = collectAllCreatorData(overlay);
        if (summary) {
          emitSendToParent(summary, 'send');
        } else if (txt) {
          emitSendToParent(txt, 'send');
        }
        reportHeight();
      }, 160);
      return;
    }

    // 2. Static / unhandled button fallback: reveal next hidden DOM step OR send button label as step command
    var isUiControlTrigger =
      btn.hasAttribute('aria-expanded') ||
      btn.hasAttribute('aria-controls') ||
      btn.hasAttribute('data-toggle') ||
      btn.hasAttribute('data-tab') ||
      btn.hasAttribute('data-modal') ||
      btn.hasAttribute('data-popup') ||
      btn.hasAttribute('data-open') ||
      btn.hasAttribute('data-panel') ||
      btn.hasAttribute('data-view') ||
      btn.hasAttribute('data-page') ||
      btn.hasAttribute('data-screen') ||
      (btn.getAttribute('role') || '').toLowerCase() === 'tab' ||
      Boolean(btn.closest && btn.closest('[role="tablist"], .tabs, .tab-bar, .nav-tabs')) ||
      (btn.tagName.toLowerCase() === 'a' && (btn.getAttribute('href') || '').trim().charAt(0) === '#');

    if (!isUiControlTrigger && !/^(?:x|×|✕)$/i.test(txt)) {
      window.setTimeout(function() {
        if (
          sentTimestamp >= clickAt - 5 ||
          messageUpdateTimestamp >= clickAt - 5 ||
          screenSwappedAt >= clickAt - 5 ||
          varChangeTimestamp >= clickAt - 5 ||
          domMutationTimestamp >= clickAt - 5 ||
          getBodySnapshotSig() !== snapBefore
        ) {
          return;
        }
        if (revealHiddenStepForButton(btn)) {
          return;
        }
        if (txt && txt.length <= 180) {
          var summary = collectAllCreatorData(overlay);
          emitSendToParent(summary ? summary + '\\n\\n' + txt : txt, 'send');
        }
      }, 180);
    } else {
      window.setTimeout(reportHeight, 60);
    }
  }, true);

  document.addEventListener('keydown', function(ev) {
    if (ev.key !== 'Escape') return;
    var overlays = document.querySelectorAll('[role="dialog"], dialog[open], .modal, .overlay, .popup, .popover, .drawer, .dialog, [class*="modal"], [class*="overlay"], [class*="popup"], [class*="drawer"]');
    for (var i = 0; i < overlays.length; i++) {
      if (overlays[i].tagName === 'DIALOG' && typeof overlays[i].close === 'function') {
        try { overlays[i].close(); } catch (e) {}
      }
      forceCloseOverlay(overlays[i]);
    }
    reportHeight();
  });

  ['ark-card-send', 'send-message', 'st:send'].forEach(function(evName) {
    window.addEventListener(evName, function(ev) {
      var d = ev && ev.detail;
      var msg = typeof d === 'string' ? d : (d && (d.text || d.message || d.content));
      if (msg) emitSendToParent(msg, d && d.mode === 'fill' ? 'fill' : 'send');
    });
  });

  var OVERLAY_CANDIDATE_SELECTOR = '[role="dialog"], dialog[open], .modal, .overlay, .popup, .popover, .drawer, .dialog, [class*="modal"], [class*="overlay"], [class*="popup"], [class*="phone"], [class*="shop"], [class*="store"], [class*="profile"], [class*="drawer"], [id*="phone"], [id*="modal"], [id*="popup"], [id*="shop"], [data-fv]';
  var lastOverlayReportKey = '';

  function reportHeight() {
    try {
      var h = Math.max(
        document.documentElement ? document.documentElement.scrollHeight : 0,
        document.body ? document.body.scrollHeight : 0
      );
      var candidates = document.querySelectorAll(OVERLAY_CANDIDATE_SELECTOR);
      var seen = [];
      var activePopupSig = '';
      var hasRecentClick = lastUserClickAt > 0 && (Date.now() - lastUserClickAt) < 30000;

      function inspectEl(el) {
        if (!el || el.nodeType !== 1) return;
        if (seen.indexOf(el) !== -1) return;
        seen.push(el);
        if (el.getAttribute && el.getAttribute('data-ark-sys') === '1') return;
        if (el.id === '__ark_card_error_bar' || el.id === '__ark_card_toast' || el.id === '__ark_card_debug_toast') return;
        var cs = window.getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') return;
        var rect = el.getBoundingClientRect();
        if (rect.height <= 24) return;
        var neededH = Math.max(
          Math.ceil(rect.bottom + 24),
          Math.ceil(el.scrollHeight + 24),
          cs.position === 'fixed' ? Math.ceil(rect.height + 40) : 0
        );
        if (neededH > h) h = neededH;

        var isPopupLike =
          cs.position === 'fixed' ||
          el.tagName === 'DIALOG' ||
          rect.top < 0 ||
          (cs.position === 'absolute' && rect.height >= 260 && /modal|overlay|popup|phone|shop|store|profile|drawer|dialog/i.test((el.className || '') + ' ' + (el.id || '')));

        if (
          !activePopupSig &&
          isPopupLike &&
          rect.height >= 220 &&
          rect.width >= 200 &&
          (hasRecentClick || rect.top < 0 || el.tagName === 'DIALOG')
        ) {
          activePopupSig = (el.tagName || '') + '#' + (el.id || '') + '.' + (typeof el.className === 'string' ? el.className.slice(0, 60) : '');
        }
      }

      for (var i = 0; i < candidates.length; i++) {
        inspectEl(candidates[i]);
      }

      // Also catch dynamically styled fixed/absolute card widgets without standard class names
      if (document.body) {
        var allEls = document.body.querySelectorAll('div, section, aside, dialog, nav');
        var limit = Math.min(allEls.length, 160);
        for (var j = 0; j < limit; j++) {
          var node = allEls[j];
          var nStyle = node.style;
          if (nStyle && (nStyle.position === 'fixed' || nStyle.position === 'absolute')) {
            inspectEl(node);
          }
        }
      }

      var overlayStateKey = activePopupSig ? '1:' + activePopupSig : '0';
      if (overlayStateKey !== lastOverlayReportKey) {
        lastOverlayReportKey = overlayStateKey;
        postToParent({
          type: 'ark-card-overlay',
          open: Boolean(activePopupSig),
          sig: activePopupSig
        });
      }

      if (h > 0) {
        postToParent({ type: 'ark-card-resize', height: h });
      }
    } catch (e) {}
  }

  function isSystemMutationNode(node) {
    if (!node) return false;
    var el = node.nodeType === 1 ? node : node.parentElement;
    if (!el || !el.closest) return false;
    return Boolean(el.closest('[data-ark-sys="1"]'));
  }

  document.addEventListener('toggle', function() {
    domMutationTimestamp = Date.now();
    reportHeight();
    window.setTimeout(reportHeight, 50);
  }, true);

  document.addEventListener('change', function() {
    domMutationTimestamp = Date.now();
    reportHeight();
    window.setTimeout(reportHeight, 50);
  }, true);

  document.addEventListener('transitionend', function() {
    reportHeight();
  }, true);

  document.addEventListener('DOMContentLoaded', function() {
    hideReadOnlyBadges();
    reportHeight();
    if (typeof ResizeObserver !== 'undefined' && document.body) {
      new ResizeObserver(reportHeight).observe(document.body);
    }
    if (typeof MutationObserver !== 'undefined' && document.body) {
      new MutationObserver(function(mutations) {
        var hasCardDomChange = false;
        for (var i = 0; i < mutations.length; i++) {
          var m = mutations[i];
          if (!isSystemMutationNode(m.target)) {
            hasCardDomChange = true;
            break;
          }
        }
        if (hasCardDomChange) {
          domMutationTimestamp = Date.now();
        }
        hideReadOnlyBadges();
        reportHeight();
      }).observe(document.body, { childList: true, subtree: true, attributes: true, characterData: true });
    }
  });
  window.addEventListener('load', function() {
    hideReadOnlyBadges();
    reportHeight();
  });
})();
</script>`;

  const baseCss = `<style data-ark-sys="1">
html {
  -webkit-text-size-adjust: 100%;
}
html, body {
  position: relative;
  pointer-events: auto;
  margin: 0;
  padding: 0;
  width: 100%;
  max-width: 100%;
  background: transparent;
  color: #e2e8f0;
  font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  line-height: 1.65;
  overflow-x: hidden;
  -webkit-overflow-scrolling: touch;
  -webkit-tap-highlight-color: transparent;
}
*, *::before, *::after { box-sizing: border-box; }
img { max-width: 100%; height: auto; }
button, [role="button"], [role="tab"], summary, details, label, input[type="button"], input[type="submit"], select, a, [onclick], [data-command], [data-slash], [data-send], [data-step], [data-choice], [data-toggle], [data-tab], [data-target], [data-modal], [data-popup], [data-open], [class*="btn"], [class*="button"], [class*="choice"], [class*="option"] {
  pointer-events: auto !important;
  cursor: pointer;
  touch-action: manipulation;
}
input, textarea {
  pointer-events: auto !important;
  touch-action: manipulation;
}
dialog[open] {
  max-width: calc(100vw - 24px);
  max-height: calc(100dvh - 32px);
  overflow: auto;
  -webkit-overflow-scrolling: touch;
}
@media (pointer: coarse) {
  input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),
  select,
  textarea {
    font-size: max(16px, 1em);
  }
}
.ark-card-prose { margin: 0 0 0.75rem 0; }
.ark-card-heading { margin: 0.9rem 0 0.45rem 0; font-weight: 700; color: #bae6fd; }
.ark-turn-summary { margin: 0.85rem 0; border-radius: 12px; border: 1px solid rgba(251, 191, 36, 0.28); background: rgba(18, 22, 40, 0.9); overflow: hidden; }
.ark-turn-summary-head { padding: 6px 12px; font-size: 11.5px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: #fde68a; background: rgba(245, 158, 11, 0.09); border-bottom: 1px solid rgba(255, 255, 255, 0.07); }
.ark-turn-summary-list { padding: 6px 12px; }
.ark-turn-summary-row { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 8px; padding: 4px 0; border-bottom: 1px solid rgba(255, 255, 255, 0.06); font-size: 13.5px; line-height: 1.45; }
.ark-turn-summary-row:last-child { border-bottom: none; }
.ark-turn-summary-key { flex-shrink: 0; font-weight: 600; color: #fde68a; }
.ark-turn-summary-key::after { content: ':'; }
.ark-turn-summary-val { min-width: 0; color: #e2e8f0; }
</style>`;

  if (/<!DOCTYPE\b|<html[\s>]|<head[\s>]|<body[\s>]/i.test(htmlWithoutScripts)) {
    const htmlOpenCount = (htmlWithoutScripts.match(/<html[\s>]/gi) || []).length;
    const isSingleCleanDoc =
      htmlOpenCount <= 1 &&
      /^\s*(?:<!DOCTYPE\b[^>]*>\s*)?<html[\s>]/i.test(htmlWithoutScripts) &&
      /<\/html\s*>\s*$/i.test(htmlWithoutScripts);

    if (isSingleCleanDoc) {
      let docHtml = htmlWithoutScripts;
      if (/<head\b[^>]*>/i.test(docHtml)) {
        docHtml = docHtml.replace(/<head\b[^>]*>/i, (m) => `${m}\n${baseCss}\n${bridgeScript}`);
      } else if (/<html\b[^>]*>/i.test(docHtml)) {
        docHtml = docHtml.replace(/<html\b[^>]*>/i, (m) => `${m}\n<head>\n${baseCss}\n${bridgeScript}\n</head>`);
      }
      if (deferredScriptsHtml) {
        const lastBodyClose = docHtml.search(/<\/body\s*>(?![\s\S]*<\/body\s*>)/i);
        if (lastBodyClose !== -1) {
          docHtml = `${docHtml.slice(0, lastBodyClose)}${deferredScriptsHtml}\n${docHtml.slice(lastBodyClose)}`;
        } else {
          const lastHtmlClose = docHtml.search(/<\/html\s*>(?![\s\S]*<\/html\s*>)/i);
          if (lastHtmlClose !== -1) {
            docHtml = `${docHtml.slice(0, lastHtmlClose)}${deferredScriptsHtml}\n${docHtml.slice(lastHtmlClose)}`;
          } else {
            docHtml = `${docHtml}\n${deferredScriptsHtml}`;
          }
        }
      }
      return docHtml;
    }

    // Mixed HTML fragments (e.g. `<div data-fv="hud"></div>` + regex-generated `<!DOCTYPE html><html>...</html>`
    // or multiple embedded HTML documents): unify into one clean standards-mode document
    // so Quirks Mode never triggers and all styles/nodes remain intact in order.
    const extractedHeadChunks: string[] = [];
    const unifiedBodyHtml = htmlWithoutScripts
      .replace(/<head\b[^>]*>([\s\S]*?)<\/head\s*>/gi, (_m, headInner: string) => {
        if (headInner && headInner.trim()) {
          extractedHeadChunks.push(headInner.trim());
        }
        return '';
      })
      .replace(/<!DOCTYPE\b[^>]*>/gi, '')
      .replace(/<\/?html\b[^>]*>/gi, '')
      .replace(/<\/?body\b[^>]*>/gi, '');

    return `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
${baseCss}
${bridgeScript}
${extractedHeadChunks.join('\n')}
</head>
<body>
${unifiedBodyHtml}
${deferredScriptsHtml}
</body>
</html>`;
  }

  return `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
${baseCss}
${bridgeScript}
</head>
<body>
${htmlWithoutScripts}
${deferredScriptsHtml}
</body>
</html>`;
}

interface InteractiveCardIframeProps {
  html: string;
  turnId: string;
  isGenerating: boolean;
  isSillyTavernCard?: boolean;
  hasVarDependentContent?: boolean;
  onTriggerAi?: () => void;
  onUpdateMessage?: (nextAssistant: string) => void;
  onRequestVarRefresh?: () => void;
}

function readStoredCardIframeVars(): Record<string, unknown> {
  return readStoredTavernHelperVars();
}

const InteractiveCardIframe = memo(function InteractiveCardIframe({
  html,
  turnId,
  isGenerating,
  isSillyTavernCard = false,
  hasVarDependentContent = false,
  onTriggerAi,
  onUpdateMessage,
  onRequestVarRefresh,
}: InteractiveCardIframeProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const instanceId = useMemo(
    () => `ark_card_${turnId}_${Math.random().toString(36).slice(2, 8)}`,
    [turnId],
  );
  const [frameHeight, setFrameHeight] = useState(540);
  const [manualModalOpen, setManualModalOpen] = useState(false);
  const [autoPopupOpen, setAutoPopupOpen] = useState(false);
  const [activeOverlaySig, setActiveOverlaySig] = useState('');
  const [suppressedOverlaySig, setSuppressedOverlaySig] = useState('');

  const isModalOpen = isSillyTavernCard && (manualModalOpen || autoPopupOpen);

  const handleCollapseModal = useCallback(() => {
    setManualModalOpen(false);
    setAutoPopupOpen(false);
    if (activeOverlaySig) {
      setSuppressedOverlaySig(activeOverlaySig);
    }
  }, [activeOverlaySig]);

  useEffect(() => {
    setManualModalOpen(false);
    setAutoPopupOpen(false);
    setActiveOverlaySig('');
    setSuppressedOverlaySig('');
  }, [turnId]);

  useEffect(() => {
    if (!isModalOpen || typeof document === 'undefined') return;
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        handleCollapseModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.documentElement.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isModalOpen, handleCollapseModal]);

  const srcDoc = useMemo(() => {
    ensureSillyTavernMainWindowPolyfills();
    return buildInteractiveCardSrcDoc(
      html,
      instanceId,
      readStoredCardIframeVars(),
      isSillyTavernCard ? getLiveArkCardContextSnapshot() : null,
    );
  }, [html, instanceId, isSillyTavernCard]);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (!e.data || typeof e.data !== 'object') return;
      if (
        iframeRef.current?.contentWindow &&
        e.source !== iframeRef.current.contentWindow
      ) {
        return;
      }

      if (e.data.instanceId === instanceId && e.data.type === 'ark-card-resize') {
        const nextH = Number(e.data.height);
        if (Number.isFinite(nextH) && nextH > 0) {
          setFrameHeight(Math.max(240, Math.min(6400, Math.ceil(nextH) + 12)));
        }
        return;
      }

      if (e.data.instanceId === instanceId && e.data.type === 'ark-card-overlay') {
        if (!isSillyTavernCard) return;
        const isOpen = Boolean(e.data.open);
        const sig = typeof e.data.sig === 'string' ? e.data.sig : '';
        if (isOpen) {
          setActiveOverlaySig(sig);
          setSuppressedOverlaySig((prevSuppressed) => {
            if (prevSuppressed && prevSuppressed === sig) {
              return prevSuppressed;
            }
            setAutoPopupOpen(true);
            return '';
          });
        } else {
          setAutoPopupOpen(false);
          setActiveOverlaySig('');
          setSuppressedOverlaySig('');
        }
        return;
      }

      if (e.data.instanceId === instanceId && e.data.type === 'ark-card-vars') {
        if (e.data.vars && typeof e.data.vars === 'object' && !Array.isArray(e.data.vars)) {
          const incoming = e.data.vars as Record<string, unknown>;
          const nextVars = e.data.replace === true
            ? incoming
            : { ...readStoredCardIframeVars(), ...incoming };
          writeStoredTavernHelperVars(nextVars);
        }
        return;
      }

      if (e.data.instanceId === instanceId && e.data.type === 'ark-card-update-message') {
        const nextMsg = String(e.data.message ?? e.data.mes ?? '');
        if (onUpdateMessage) {
          onUpdateMessage(nextMsg);
        }
        return;
      }

      if (e.data.instanceId === instanceId && e.data.type === 'ark-card-trigger') {
        const summaryText = String(e.data.text ?? '').trim();
        if (summaryText) {
          dispatchLkpChoiceAction(summaryText, isGenerating ? 'fill' : 'send');
        } else if (e.data.varsChanged && hasVarDependentContent && onRequestVarRefresh) {
          onRequestVarRefresh();
        } else if (onTriggerAi) {
          onTriggerAi();
        } else {
          dispatchLkpChoiceAction('Bắt đầu câu chuyện', isGenerating ? 'fill' : 'send');
        }
        return;
      }

      if (
        (e.data.instanceId === instanceId && e.data.type === 'ark-card-send') ||
        e.data.type === 'send' ||
        e.data.action === 'send'
      ) {
        const payloadText = String(
          e.data.text ?? e.data.message ?? e.data.content ?? '',
        ).trim();
        if (payloadText) {
          const requestedMode: LkpChoiceMode =
            e.data.mode === 'fill' || isGenerating ? 'fill' : 'send';
          dispatchLkpChoiceAction(payloadText, requestedMode);
        }
      }
    };
    window.addEventListener('message', onMessage);
    const unsubVars = subscribeTavernHelperVars(() => {
      try {
        iframeRef.current?.contentWindow?.postMessage(
          {
            type: 'ark-parent-vars-sync',
            instanceId,
            vars: readStoredCardIframeVars(),
          },
          '*',
        );
      } catch {
        // Ignore cross-frame post errors
      }
    });
    return () => {
      window.removeEventListener('message', onMessage);
      unsubVars();
    };
  }, [
    instanceId,
    isGenerating,
    isSillyTavernCard,
    hasVarDependentContent,
    onTriggerAi,
    onUpdateMessage,
    onRequestVarRefresh,
  ]);

  if (!isSillyTavernCard) {
    return (
      <div className="relative z-20 my-2 w-full overflow-hidden rounded-xl border border-slate-700/45 bg-slate-950/30 pointer-events-auto">
        <iframe
          ref={iframeRef}
          title="Trình khởi tạo tương tác Character Card"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
          srcDoc={srcDoc}
          style={{ height: `${frameHeight}px` }}
          className="relative z-20 block w-full border-0 bg-transparent pointer-events-auto transition-[height] duration-150 ease-out"
        />
      </div>
    );
  }

  return (
    <div
      onClick={(e) => {
        if (isModalOpen && e.target === e.currentTarget) {
          handleCollapseModal();
        }
      }}
      className={
        isModalOpen
          ? 'fixed inset-0 z-[95] flex items-center justify-center bg-slate-950/82 p-2 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-sm sm:p-5 pointer-events-auto'
          : 'relative z-20 my-2 w-full min-w-0 max-w-full overflow-visible pointer-events-auto'
      }
    >
      <div
        className={
          isModalOpen
            ? 'flex h-[92dvh] max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-sky-400/35 bg-[#0b1220] shadow-[0_24px_70px_rgba(2,6,23,0.92)]'
            : 'relative w-full min-w-0 max-w-full overflow-visible rounded-xl border border-slate-700/45 bg-slate-950/30'
        }
      >
        <div
          className={
            isModalOpen
              ? 'flex shrink-0 items-center justify-between gap-2 border-b border-white/[0.08] bg-[#101a2e] px-3.5 py-2'
              : 'flex items-center justify-end px-2 pt-1.5 pb-0.5'
          }
        >
          {isModalOpen && (
            <span className="truncate text-xs font-semibold text-sky-200">
              Giao diện tương tác Character Card
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              if (isModalOpen) {
                handleCollapseModal();
              } else {
                setManualModalOpen(true);
              }
            }}
            title={
              isModalOpen
                ? 'Thu gọn về trang truyện'
                : 'Mở rộng thành Popup toàn khung'
            }
            aria-label={
              isModalOpen
                ? 'Thu gọn giao diện Character Card'
                : 'Mở rộng giao diện Character Card'
            }
            className={
              isModalOpen
                ? 'inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg bg-white/[0.08] px-2.5 text-xs font-semibold text-slate-100 ring-1 ring-inset ring-white/[0.12] transition-colors hover:bg-white/[0.14] active:scale-[0.98]'
                : 'inline-flex min-h-[28px] shrink-0 items-center gap-1 rounded-lg bg-slate-900/80 px-2 py-0.5 text-[11px] font-medium text-slate-300 ring-1 ring-inset ring-white/[0.08] transition-colors hover:bg-slate-800 hover:text-white active:scale-[0.98]'
            }
          >
            {isModalOpen ? (
              <>
                <Minimize2 className="h-3.5 w-3.5 text-sky-300" />
                <span>Thu gọn</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-3 w-3 text-sky-300" />
                <span>Mở rộng</span>
              </>
            )}
          </button>
        </div>
        <iframe
          ref={iframeRef}
          title="Trình khởi tạo tương tác Character Card"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
          srcDoc={srcDoc}
          style={{
            height: isModalOpen ? '100%' : `${frameHeight}px`,
            width: '100%',
            minWidth: '100%',
            maxWidth: '100%',
          }}
          className={
            isModalOpen
              ? 'relative z-20 block min-h-0 flex-1 border-0 bg-transparent pointer-events-auto'
              : 'relative z-20 block rounded-b-xl border-0 bg-transparent pointer-events-auto transition-[height] duration-150 ease-out'
          }
        />
      </div>
    </div>
  );
});

function splitCssSelectorList(selectorText: string): string[] {
  const parts: string[] = [];
  let cur = '';
  let parenDepth = 0;
  let bracketDepth = 0;
  let quote: string | null = null;
  for (let i = 0; i < selectorText.length; i += 1) {
    const ch = selectorText[i];
    if (quote) {
      cur += ch;
      if (ch === quote && selectorText[i - 1] !== '\\') quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      cur += ch;
      continue;
    }
    if (ch === '(') parenDepth += 1;
    else if (ch === ')' && parenDepth > 0) parenDepth -= 1;
    else if (ch === '[') bracketDepth += 1;
    else if (ch === ']' && bracketDepth > 0) bracketDepth -= 1;
    else if (ch === ',' && parenDepth === 0 && bracketDepth === 0) {
      if (cur.trim()) parts.push(cur.trim());
      cur = '';
      continue;
    }
    cur += ch;
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}

function scopeCssSelectorToRenderRoot(selectorText: string): string {
  return splitCssSelectorList(selectorText)
    .map((sel) => {
      if (
        sel.startsWith(':where(.lkp-render-root)') ||
        sel.startsWith('.lkp-render-root')
      ) {
        return sel;
      }
      if (/^(?::root|html|body)(?=[\s.:#\[>+~]|$)/i.test(sel)) {
        return sel.replace(
          /^(?::root|html|body)(?=[\s.:#\[>+~]|$)/i,
          ':where(.lkp-render-root)',
        );
      }
      return `:where(.lkp-render-root) ${sel}`;
    })
    .join(', ');
}

function scopeCssTextToRenderRoot(css: string): string {
  let out = '';
  let i = 0;
  const len = css.length;
  while (i < len) {
    // Skip CSS comments
    if (css[i] === '/' && css[i + 1] === '*') {
      const endComment = css.indexOf('*/', i + 2);
      if (endComment === -1) break;
      i = endComment + 2;
      continue;
    }

    // Collect prelude up to { or ;
    let preludeStart = i;
    let quote: string | null = null;
    while (i < len) {
      const ch = css[i];
      if (quote) {
        if (ch === quote && css[i - 1] !== '\\') quote = null;
        i += 1;
        continue;
      }
      if (ch === '"' || ch === "'") {
        quote = ch;
        i += 1;
        continue;
      }
      if (ch === '{' || ch === ';') break;
      i += 1;
    }

    const prelude = css.slice(preludeStart, i).trim();
    if (i >= len || css[i] === ';') {
      if (prelude) out += `${prelude};`;
      i += 1;
      continue;
    }

    // Find matching }
    const bodyStart = i + 1;
    let depth = 1;
    i += 1;
    quote = null;
    while (i < len && depth > 0) {
      const ch = css[i];
      if (quote) {
        if (ch === quote && css[i - 1] !== '\\') quote = null;
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (ch === '{') {
        depth += 1;
      } else if (ch === '}') {
        depth -= 1;
      }
      i += 1;
    }
    const body = css.slice(bodyStart, Math.max(bodyStart, i - 1));
    if (!prelude) continue;

    if (prelude.startsWith('@')) {
      const atLower = prelude.toLowerCase();
      if (
        atLower.startsWith('@media') ||
        atLower.startsWith('@supports') ||
        atLower.startsWith('@container') ||
        atLower.startsWith('@layer')
      ) {
        out += `${prelude} { ${scopeCssTextToRenderRoot(body)} }\n`;
      } else {
        // @keyframes, @font-face, @property, etc.
        out += `${prelude} { ${body} }\n`;
      }
    } else {
      out += `${scopeCssSelectorToRenderRoot(prelude)} { ${body} }\n`;
    }
  }
  return out;
}

function sanitizeLkpCssText(rawCss: string): string {
  if (!rawCss) return '';
  const cleaned = rawCss
    .replace(/@import\b[^;]*(?:;|$)/gi, '')
    .replace(/expression\s*\(/gi, 'invalid-expr(')
    .replace(/-moz-binding\s*:[^;]*(?:;|$)/gi, '')
    .replace(/behavior\s*:[^;]*(?:;|$)/gi, '')
    .replace(
      /url\(\s*(['"]?)\s*(?:javascript:|vbscript:|data:(?!image\/))[^)]*\)/gi,
      'none',
    )
    .replace(/<\/style/gi, '<\\/style');
  return scopeCssTextToRenderRoot(cleaned);
}

function sanitizeLkpInlineStyle(rawStyle: string): string {
  if (!rawStyle) return '';
  return rawStyle
    .replace(/@import\b[^;]*(?:;|$)/gi, '')
    .replace(/expression\s*\(/gi, '')
    .replace(/-moz-binding\s*:[^;]*(?:;|$)/gi, '')
    .replace(/behavior\s*:[^;]*(?:;|$)/gi, '')
    .replace(/(?:javascript|vbscript)\s*:/gi, '')
    .trim();
}

function isSafeLkpUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('#') || trimmed.startsWith('/')) return true;
  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('https://') ||
    lower.startsWith('http://') ||
    /^data:image\/(?:png|jpeg|jpg|gif|webp|avif);base64,/i.test(lower)
  ) {
    return true;
  }
  // Allow relative URLs with no scheme colon before first slash/query/hash
  const colonIdx = trimmed.indexOf(':');
  if (colonIdx < 0) return true;
  const slashIdx = trimmed.search(/[/?#]/);
  return slashIdx >= 0 && slashIdx < colonIdx;
}

function stripArkInternalTagsForLkp(rawAssistant: string): string {
  if (!rawAssistant) return '';
  return stripHiddenSceneAuditTags(rawAssistant)
    .replace(
      /<(mvu_state|UpdateVariable|JSONPatch|CP32_EVENT|story_image_prompts|visual_memory|world_event)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,
      '',
    )
    .replace(
      /<(mvu_state|UpdateVariable|JSONPatch|CP32_EVENT|story_image_prompts|visual_memory|world_event)\b[^>]*>[\s\S]*$/gi,
      '',
    )
    .trim();
}

function formatLkpInlineMarkdown(
  rawText: string,
  searchRegex: RegExp | null,
): string {
  let html = escapeHtml(rawText);

  // Fallback <lk_ruby> if any remained raw
  if (html.includes('&lt;lk_ruby')) {
    html = html
      .replace(
        /&lt;lk_ruby\b(?:(?!&gt;).)*?\brt=(?:&quot;((?:(?!&quot;).)*?)&quot;|&#39;((?:(?!&#39;).)*?)&#39;|([^\s&]+))(?:(?!&gt;).)*?&gt;([\s\S]*?)&lt;\/lk_ruby\s*&gt;/gi,
        (
          _m,
          rtDq: string | undefined,
          rtSq: string | undefined,
          rtBare: string | undefined,
          baseText: string,
        ) => {
          const rt = (rtDq ?? rtSq ?? rtBare ?? '').trim();
          const base = (baseText || '').trim();
          if (!base) return '';
          if (!rt) return base;
          return `<ruby class="mx-[1px] align-baseline">${base}<rp class="sr-only"> (</rp><rt class="px-0.5 text-[10px] font-normal leading-none opacity-80 select-none">${rt}</rt><rp class="sr-only">)</rp></ruby>`;
        },
      )
      .replace(/&lt;\/?lk_ruby\b(?:(?!&gt;).)*?&gt;/gi, '');
  }

  // Lightweight inline Markdown emphasis for raw prose inside/outside .lkp-w
  if (html.includes('*') || html.includes('~')) {
    html = transformTextNodes(
      html,
      (txt) =>
        txt
          .replace(
            /\*\*\*([^*\n]+?)\*\*\*/g,
            '<strong><em>$1</em></strong>',
          )
          .replace(/\*\*([^*\n]+?)\*\*/g, '<strong>$1</strong>')
          .replace(/~~([^~\n]+?)~~/g, '<s>$1</s>')
          .replace(
            /(^|[\s(\[—–\-:"“「…&;])\*([^*\n]+?)\*(?=$|[\s)\].,;:!?"”」—–\-…])/g,
            '$1<em>$2</em>',
          ),
      SKIP_CODE_TAGS,
    );
  }

  if (searchRegex) {
    html = transformTextNodes(
      html,
      (txt) => {
        searchRegex.lastIndex = 0;
        return txt.replace(
          searchRegex,
          '<mark class="rounded bg-amber-400/30 px-0.5 text-amber-100">$1</mark>',
        );
      },
      SKIP_CODE_TAGS,
    );
  }

  return html;
}

function formatLkpProseTextSegment(
  rawText: string,
  searchRegex: RegExp | null,
): string {
  let html = formatLkpInlineMarkdown(rawText, searchRegex);

  // Convert paragraph breaks & line breaks inside non-paragraph-wrapped elements
  if (html.includes('\n')) {
    html = html
      .replace(/\r\n/g, '\n')
      .replace(/\n{2,}/g, '<span class="block h-3" aria-hidden="true"></span>')
      .replace(/\n/g, '<br>');
  }

  return html;
}

function isLkpBlockSibling(node: ChildNode | null): boolean {
  if (!node || node.nodeType !== Node.ELEMENT_NODE) return false;
  const tag = (node as Element).tagName.toLowerCase();
  return LKP_BLOCK_BOUNDARY_TAGS.has(tag);
}

function isLkpWidgetElement(el: Element, isSillyTavernCard = false): boolean {
  if (el.hasAttribute('data-ark-fate-slot')) return true;
  const tag = el.tagName.toLowerCase();
  if (LKP_WIDGET_TAGS.has(tag)) return true;
  if (isSillyTavernCard) {
    if (tag === 'dialog') return true;
    if (
      el.hasAttribute('data-modal') ||
      el.hasAttribute('data-popup') ||
      el.hasAttribute('data-tab') ||
      el.hasAttribute('data-toggle') ||
      el.hasAttribute('data-open') ||
      el.hasAttribute('data-target') ||
      el.hasAttribute('data-fv')
    ) {
      return true;
    }
  }
  const cls = el.getAttribute('class') || '';
  if (cls && LKP_WIDGET_CLASS_RE.test(cls)) return true;
  if (
    isSillyTavernCard &&
    cls &&
    /\b(?:modal|popup|popover|drawer|phone|shop|store|profile|tab|tabs|sheet)\b/i.test(
      cls,
    )
  ) {
    return true;
  }
  return false;
}

function isLkpOuterProseShellDiv(el: Element): boolean {
  const tag = el.tagName.toLowerCase();
  if (!LKP_PROSE_SHELL_TAGS.has(tag)) return false;
  if (isLkpWidgetElement(el)) return false;
  const cls = el.getAttribute('class') || '';
  const hasProseShellClass = Boolean(cls && LKP_PROSE_SHELL_CLASS_RE.test(cls));

  let hasDirectNonEmptyProse = false;
  let hasRichArkBlockSyntax = false;
  for (const child of Array.from(el.childNodes)) {
    if (child.nodeType === Node.TEXT_NODE) {
      const val = child.nodeValue || '';
      if (val.trim()) {
        hasDirectNonEmptyProse = true;
        if (
          val.includes('\n') ||
          HUD_BLOCK_HEADER_RE.test(val) ||
          SYSTEM_NOTICE_LINE_RE.test(val.trim()) ||
          BOX_DRAWING_LINE_RE.test(val.trim()) ||
          INNER_THOUGHT_HEADER_RE.test(val) ||
          val.includes(':::') ||
          /<(?:wave_mind|inner_thought|fate_ui)\b/i.test(val)
        ) {
          hasRichArkBlockSyntax = true;
        }
      }
    } else if (
      child.nodeType === Node.ELEMENT_NODE &&
      !LKP_BLOCK_BOUNDARY_TAGS.has((child as Element).tagName.toLowerCase()) &&
      (child as Element).tagName.toLowerCase() !== 'br'
    ) {
      hasDirectNonEmptyProse = true;
    }
  }

  if (!hasDirectNonEmptyProse) return false;
  return hasProseShellClass || hasRichArkBlockSyntax;
}

function restoreInlineNodesInSubtree(
  doc: Document,
  root: Node,
  inlineNodes: Node[],
): void {
  if (inlineNodes.length === 0) return;
  const walk = (parent: Node) => {
    const children = Array.from(parent.childNodes);
    for (const child of children) {
      if (child.nodeType === Node.TEXT_NODE) {
        const text = child.nodeValue || '';
        if (!text.includes(LKP_INLINE_TOKEN_OPEN)) continue;
        const frag = doc.createDocumentFragment();
        let lastIdx = 0;
        LKP_INLINE_TOKEN_RE.lastIndex = 0;
        let match: RegExpExecArray | null;
        while ((match = LKP_INLINE_TOKEN_RE.exec(text)) !== null) {
          if (match.index > lastIdx) {
            frag.appendChild(doc.createTextNode(text.slice(lastIdx, match.index)));
          }
          const nodeIdx = Number(match[1]);
          const orig = inlineNodes[nodeIdx];
          if (orig) {
            frag.appendChild(orig.cloneNode(true));
          }
          lastIdx = match.index + match[0].length;
        }
        if (lastIdx < text.length) {
          frag.appendChild(doc.createTextNode(text.slice(lastIdx)));
        }
        parent.replaceChild(frag, child);
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        walk(child);
      }
    }
  };
  walk(root);
}

/**
 * Runs Ark Lite's full block & inline story compiler (`compileStoryTextToHtml`) on every
 * prose + inline-element run inside a Kính Giới (`lkp-*`) prose shell, preserving all live
 * Kính Giới inline elements (such as `<span class="lkp-dlg">`, `<ruby>`, `<em>`, `<strong>`)
 * while rendering 100% of Ark Lite UI blocks (World HUDs, System Notices, Box-Drawing HUDs,
 * Markdown Tables, Inline Mind Cards, fallback `:::type` cards, stat/rarity highlights, and
 * clickable character names) seamlessly alongside Kính Giới widgets.
 */
function wrapLkpDirectProseIntoParagraphs(
  doc: Document,
  container: Element,
  highlightQuery: string,
  charMatcher: CharacterMatcher,
): void {
  const children = Array.from(container.childNodes);
  const outNodes: Node[] = [];
  let runChunks: string[] = [];
  let runInlineNodes: Node[] = [];

  const flushProseRun = () => {
    if (runChunks.length === 0) return;
    const combinedText = runChunks.join('');
    const savedInlineNodes = runInlineNodes;
    runChunks = [];
    runInlineNodes = [];

    if (!combinedText.trim() && savedInlineNodes.length === 0) {
      return;
    }

    const compiledHtml = compileStoryTextToHtml(combinedText, {
      showRawTags: false,
      highlightQuery,
      charMatcher,
      useCache: false,
    });

    if (!compiledHtml) return;

    const tpl = doc.createElement('div');
    tpl.innerHTML = compiledHtml;
    restoreInlineNodesInSubtree(doc, tpl, savedInlineNodes);

    while (tpl.firstChild) {
      const node = tpl.firstChild;
      tpl.removeChild(node);
      if (node.nodeType === Node.ELEMENT_NODE) {
        const el = node as Element;
        const tag = el.tagName.toLowerCase();
        if (tag === 'p') {
          el.className = 'my-3 leading-relaxed';
        } else if (
          tag === 'details' ||
          tag === 'div' ||
          tag === 'blockquote' ||
          tag === 'pre' ||
          tag === 'table'
        ) {
          el.classList.add('ark-ui-island');
        }
      }
      outNodes.push(node);
    }
  };

  for (const child of children) {
    if (child.nodeType === Node.ELEMENT_NODE) {
      const el = child as Element;
      const tag = el.tagName.toLowerCase();
      if (tag === 'br') {
        runChunks.push('\n');
        continue;
      }
      if (LKP_BLOCK_BOUNDARY_TAGS.has(tag)) {
        flushProseRun();
        outNodes.push(el);
        continue;
      }
      // Inline Kính Giới element (e.g. <span class="lkp-dlg">, <em>, <strong>, <ruby>)
      const idx = runInlineNodes.length;
      runInlineNodes.push(el);
      runChunks.push(`${LKP_INLINE_TOKEN_OPEN}${idx}${LKP_INLINE_TOKEN_CLOSE}`);
      continue;
    }

    if (child.nodeType === Node.TEXT_NODE) {
      const raw = (child.nodeValue || '').replace(/\r\n/g, '\n');
      if (raw) {
        runChunks.push(raw);
      }
    }
  }

  flushProseRun();

  while (container.firstChild) {
    container.removeChild(container.firstChild);
  }
  for (const node of outNodes) {
    container.appendChild(node);
  }
}

function compileLkpDisplayHtml(
  rawHtml: string,
  highlightQuery: string,
  useCache: boolean,
  preExtractedFateBlocks: LkpFateBlockList[] = [],
  charMatcher: CharacterMatcher = EMPTY_CHAR_MATCHER,
  isSillyTavernCard = false,
): LkpCompiledDisplayResult {
  const query = highlightQuery.trim();
  const canUseCache = useCache && preExtractedFateBlocks.length === 0;
  const cacheKey = canUseCache
    ? `${isSillyTavernCard ? 1 : 0}\u0001${query}\u0001${charMatcher.signature}\u0001${rawHtml}`
    : '';
  if (canUseCache) {
    const cached = lkpHtmlCache.get(cacheKey);
    if (cached) {
      lkpHtmlCache.delete(cacheKey);
      lkpHtmlCache.set(cacheKey, cached);
      return cached;
    }
  }

  // Clean any Ark Lite internal tags, un-transformed raw Kính Giới control tags, & leaked display markers
  let preCleaned = sanitizeLeakedDisplayMarkers(
    stripArkInternalTagsForLkp(rawHtml)
      .replace(/<!--\s*lk_[\s\S]*?-->/gi, '')
      .replace(/<(lk_cot|lk_review|lk_choices)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '')
      .replace(/<(lk_cot|lk_review|lk_choices)\b[^>]*>[\s\S]*$/gi, ''),
  );

  // Fallback extraction if any WeChat / Bank / News / Dashboard / FateUI blocks remain in preCleaned
  const fateBlocks: LkpFateBlockList[] = [...preExtractedFateBlocks];
  const extra = extractFateUiPlaceholdersForLkp(preCleaned, fateBlocks.length);
  if (extra.fateBlocks.length > 0) {
    preCleaned = extra.textWithTokens;
    fateBlocks.push(...extra.fateBlocks);
  }

  // Replace FateUI slot placeholder tokens with dedicated block slot divs (protected by ark-ui-island)
  if (fateBlocks.length > 0) {
    preCleaned = preCleaned
      .replace(
        /<p\b[^>]*>\s*ARKFATESLOT_(\d+)_END\s*<\/p>/gi,
        '<div data-ark-fate-slot="$1" class="ark-ui-island my-3.5"></div>',
      )
      .replace(
        FATE_SLOT_TOKEN_RE,
        '<div data-ark-fate-slot="$1" class="ark-ui-island my-3.5"></div>',
      );
  }

  const searchRegex =
    query.length >= 2 ? new RegExp(`(${escapeRegExp(query)})`, 'giu') : null;

  if (typeof DOMParser === 'undefined') {
    const fallback: LkpCompiledDisplayResult = {
      html: preCleaned.replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, ''),
      hasCotBox: /\blkp-cot-box\b/i.test(preCleaned),
      fateBlocks,
    };
    return fallback;
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(
    `<div id="__lkp_root__">${preCleaned}</div>`,
    'text/html',
  );

  // Collect any <style> blocks hoisted into <head> by HTML5 parser and prepend into root
  const root = doc.getElementById('__lkp_root__') || doc.body;
  const headStyles = Array.from(doc.head.querySelectorAll('style'));
  for (let idx = headStyles.length - 1; idx >= 0; idx -= 1) {
    const st = headStyles[idx];
    const cloned = doc.createElement('style');
    cloned.textContent = sanitizeLkpCssText(st.textContent || '');
    if (cloned.textContent.trim()) {
      root.insertBefore(cloned, root.firstChild);
    }
  }

  const hasLkp = hasLkpHtmlMarkup(rawHtml);

  const sanitizeNodeTree = (
    parent: Node,
    skipProseFormat: boolean,
    deferDirectTextForParagraphWrap: boolean,
    insideLkpWidget: boolean,
  ): void => {
    const children = Array.from(parent.childNodes);
    for (const child of children) {
      if (child.nodeType === Node.COMMENT_NODE) {
        parent.removeChild(child);
        continue;
      }

      if (child.nodeType === Node.TEXT_NODE) {
        const rawNodeVal = child.nodeValue || '';
        if (
          rawNodeVal &&
          (rawNodeVal.includes('::::') ||
            rawNodeVal.includes('◇') ||
            rawNodeVal.includes('lkp-prose-on'))
        ) {
          const cleanedNodeVal = sanitizeLeakedDisplayMarkers(rawNodeVal);
          if (cleanedNodeVal !== rawNodeVal) {
            child.nodeValue = cleanedNodeVal;
          }
        }
        if (skipProseFormat || deferDirectTextForParagraphWrap || !hasLkp) continue;
        const val = child.nodeValue || '';
        if (!val.trim()) continue;
        // Only trim structural newlines adjacent to BLOCK siblings (never inline spans like .lkp-dlg)
        let normalized = val;
        if (isLkpBlockSibling(child.previousSibling)) {
          normalized = normalized.replace(/^[ \t]*\r?\n[ \t]*/, '');
        }
        if (isLkpBlockSibling(child.nextSibling)) {
          normalized = normalized.replace(/[ \t]*\r?\n[ \t]*$/, '');
        }
        const needsFormat =
          normalized.includes('\n') ||
          normalized.includes('**') ||
          normalized.includes('~~') ||
          normalized.includes('*') ||
          normalized.includes('<lk_ruby') ||
          Boolean(searchRegex);
        if (!needsFormat) {
          if (normalized !== val) child.nodeValue = normalized;
          continue;
        }
        const formatted = formatLkpProseTextSegment(normalized, searchRegex);
        const tpl = doc.createElement('span');
        tpl.innerHTML = formatted;
        const frag = doc.createDocumentFragment();
        while (tpl.firstChild) {
          frag.appendChild(tpl.firstChild);
        }
        parent.replaceChild(frag, child);
        continue;
      }

      if (child.nodeType !== Node.ELEMENT_NODE) {
        parent.removeChild(child);
        continue;
      }

      const el = child as Element;
      const tag = el.tagName.toLowerCase();

      if (LKP_FORBIDDEN_SUBTREE_TAGS.has(tag) || tag === 'lk_memo') {
        parent.removeChild(el);
        continue;
      }

      if (
        tag === 'span' &&
        /\blkp-prose-on\b/i.test(el.getAttribute('class') || '') &&
        !(el.textContent || '').trim()
      ) {
        parent.removeChild(el);
        continue;
      }

      if (tag === 'style') {
        const cleanedCss = sanitizeLkpCssText(el.textContent || '');
        if (!cleanedCss.trim()) {
          parent.removeChild(el);
        } else {
          el.textContent = cleanedCss;
        }
        continue;
      }

      if (!LKP_ALLOWED_TAGS.has(tag)) {
        // Unwrap unknown tag while preserving its sanitized children
        sanitizeNodeTree(
          el,
          skipProseFormat,
          deferDirectTextForParagraphWrap,
          insideLkpWidget,
        );
        const frag = doc.createDocumentFragment();
        while (el.firstChild) {
          frag.appendChild(el.firstChild);
        }
        parent.replaceChild(frag, el);
        continue;
      }

      // Sanitize attributes strictly
      for (const attr of Array.from(el.attributes)) {
        const attrName = attr.name.toLowerCase();
        const attrVal = attr.value;

        if (attrName === 'onclick') {
          const safeCallMatch = attrVal.match(
            /(?:send|triggerSlash|submitChoice|choose|selectChoice)\s*\(\s*(['"`])([\s\S]{1,220}?)\1\s*\)/i,
          );
          if (safeCallMatch?.[2]?.trim()) {
            const extractedText = safeCallMatch[2]
              .replace(/^\/send\s+/i, '')
              .trim();
            if (extractedText) {
              el.setAttribute('data-ark-click-text', extractedText);
            }
          }
          el.removeAttribute(attr.name);
          continue;
        }

        if (
          attrName.startsWith('on') ||
          attrName === 'srcdoc' ||
          attrName === 'action' ||
          attrName === 'formaction' ||
          attrName === 'xlink:href'
        ) {
          el.removeAttribute(attr.name);
          continue;
        }

        if (attrName.startsWith('data-') || attrName.startsWith('aria-')) {
          continue;
        }

        if (!LKP_ALLOWED_ATTRS.has(attrName)) {
          el.removeAttribute(attr.name);
          continue;
        }

        if (attrName === 'style') {
          const safeStyle = sanitizeLkpInlineStyle(attrVal);
          if (safeStyle) {
            el.setAttribute('style', safeStyle);
          } else {
            el.removeAttribute('style');
          }
          continue;
        }

        if (attrName === 'href' || attrName === 'src') {
          if (tag === 'use' && !attrVal.trim().startsWith('#')) {
            el.removeAttribute(attr.name);
            continue;
          }
          if (!isSafeLkpUrl(attrVal)) {
            el.removeAttribute(attr.name);
          }
          continue;
        }
      }

      if (tag === 'a') {
        const href = (el.getAttribute('href') || '').trim().toLowerCase();
        if (href.startsWith('http://') || href.startsWith('https://')) {
          el.setAttribute('target', '_blank');
          el.setAttribute('rel', 'noopener noreferrer');
        }
      }

      if (tag === 'button') {
        const rawType = (el.getAttribute('type') || '').trim().toLowerCase();
        if (rawType === 'submit') {
          el.setAttribute('data-ark-submit', '1');
        }
        el.setAttribute('type', 'button');
      }

      if (tag === 'input') {
        const rawType = (el.getAttribute('type') || '').trim().toLowerCase();
        if (rawType === 'file') {
          el.setAttribute('type', 'text');
        } else if (rawType === 'submit') {
          el.setAttribute('data-ark-submit', '1');
          el.setAttribute('type', 'button');
        }
      }

      const nextInsideWidget =
        insideLkpWidget || isLkpWidgetElement(el, isSillyTavernCard);
      const isOuterProseShell =
        !skipProseFormat && !insideLkpWidget && isLkpOuterProseShellDiv(el);
      sanitizeNodeTree(
        el,
        skipProseFormat || LKP_SKIP_PROSE_TEXT_TAGS.has(tag),
        isOuterProseShell,
        nextInsideWidget,
      );
      if (isOuterProseShell) {
        wrapLkpDirectProseIntoParagraphs(doc, el, query, charMatcher);
      }
    }
  };

  // Sanitize root (deferring root direct prose text nodes so we run the full Ark Lite compiler on them)
  sanitizeNodeTree(root, false, true, false);
  // Hide static "Xem trước khởi đầu · Chỉ đọc · Không ghi biến" notices if present
  root
    .querySelectorAll('div, span, p, small, strong, em, section, aside')
    .forEach((noticeEl) => {
      if (noticeEl.querySelector('input, select, textarea, form, button')) return;
      const txt = (noticeEl.textContent || '').replace(/\s+/g, ' ').trim();
      if (
        txt &&
        txt.length <= 180 &&
        /Xem\s*trước\s*khởi\s*đầu|Chỉ\s*đọc\s*[·•|:-]\s*Không\s*ghi\s*biến|Chỉ\s*đọc\s*·\s*Không\s*ghi|Read-only\s*preview/i.test(
          txt,
        )
      ) {
        (noticeEl as HTMLElement).style.setProperty('display', 'none', 'important');
        noticeEl.setAttribute('aria-hidden', 'true');
      }
    });
  wrapLkpDirectProseIntoParagraphs(doc, root, query, charMatcher);

  const result: LkpCompiledDisplayResult = {
    html: root.innerHTML,
    hasCotBox: Boolean(root.querySelector('.lkp-cot-box')),
    fateBlocks,
  };

  if (canUseCache) {
    if (lkpHtmlCache.size >= LKP_HTML_CACHE_MAX) {
      const oldestKey = lkpHtmlCache.keys().next().value;
      if (oldestKey !== undefined) lkpHtmlCache.delete(oldestKey);
    }
    lkpHtmlCache.set(cacheKey, result);
  }

  return result;
}

function isLkpFillModeString(raw: string): boolean {
  return /fill|input|edit|draft|điền|nhập|sửa/i.test(raw || '');
}

function readStoredLkpChoiceMode(): LkpChoiceMode {
  try {
    if (typeof localStorage === 'undefined') return 'send';
    const raw = localStorage.getItem(LKP_CHOICE_MODE_STORAGE_KEY);
    return raw === 'fill' ? 'fill' : 'send';
  } catch {
    return 'send';
  }
}

function writeStoredLkpChoiceMode(mode: LkpChoiceMode): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(LKP_CHOICE_MODE_STORAGE_KEY, mode);
    }
  } catch {
    // Ignore storage errors
  }
}

function applyLkpChoiceModeToWrap(
  wrap: HTMLElement,
  mode: LkpChoiceMode,
  updateSingleButtonLabel: boolean,
): void {
  wrap.dataset.lkpMode = mode;
  const modeBtns = Array.from(
    wrap.querySelectorAll<HTMLButtonElement>('button[data-lkp-cmode]'),
  );
  if (modeBtns.length >= 2) {
    for (const btn of modeBtns) {
      const btnMode: LkpChoiceMode = isLkpFillModeString(
        `${btn.dataset.lkpCmode || ''} ${btn.textContent || ''}`,
      )
        ? 'fill'
        : 'send';
      const active = btnMode === mode;
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.setAttribute('data-active', active ? '1' : '0');
      btn.classList.toggle('active', active);
      btn.classList.toggle('is-active', active);
    }
  } else if (modeBtns.length === 1) {
    const btn = modeBtns[0];
    btn.dataset.lkpCmode = mode;
    btn.setAttribute('data-lkp-mode', mode);
    btn.setAttribute('aria-pressed', mode === 'send' ? 'true' : 'false');
    if (updateSingleButtonLabel) {
      btn.textContent = mode === 'send' ? 'Gửi thẳng' : 'Điền ô';
    }
    btn.title =
      mode === 'send'
        ? 'Chế độ: Gửi thẳng (bấm để đổi sang Điền ô)'
        : 'Chế độ: Điền ô (bấm để đổi sang Gửi thẳng)';
  }
}

function resolveLkpChoiceModeFromWrap(wrap: HTMLElement | null): LkpChoiceMode {
  if (!wrap) return readStoredLkpChoiceMode();
  if (wrap.dataset.lkpMode === 'fill' || wrap.dataset.lkpMode === 'send') {
    return wrap.dataset.lkpMode;
  }
  const modeBtns = Array.from(
    wrap.querySelectorAll<HTMLButtonElement>('button[data-lkp-cmode]'),
  );
  if (modeBtns.length >= 2) {
    const activeBtn = modeBtns.find(
      (b) =>
        b.getAttribute('data-active') === '1' ||
        b.getAttribute('aria-pressed') === 'true' ||
        b.classList.contains('active') ||
        b.classList.contains('is-active'),
    );
    if (activeBtn) {
      return isLkpFillModeString(
        `${activeBtn.dataset.lkpCmode || ''} ${activeBtn.textContent || ''}`,
      )
        ? 'fill'
        : 'send';
    }
  } else if (modeBtns.length === 1) {
    const btn = modeBtns[0];
    const hint = `${btn.dataset.lkpCmode || ''} ${btn.textContent || ''}`;
    if (hint.trim()) {
      return isLkpFillModeString(hint) ? 'fill' : 'send';
    }
  }
  return readStoredLkpChoiceMode();
}

function findChatComposerTextarea(): HTMLTextAreaElement | null {
  if (typeof document === 'undefined') return null;
  const all = Array.from(document.querySelectorAll<HTMLTextAreaElement>('textarea'));
  const candidates = all.filter((el) => {
    if (el.disabled || el.readOnly) return false;
    if (el.closest('article') || el.closest('[role="dialog"]')) return false;
    const rects = el.getClientRects();
    return rects.length > 0;
  });
  return candidates.length > 0 ? candidates[candidates.length - 1] : null;
}

function findComposerSendButton(
  textarea: HTMLTextAreaElement,
): HTMLButtonElement | null {
  let container: HTMLElement | null = textarea.closest('form') || textarea.parentElement;
  for (let hop = 0; hop < 4 && container; hop += 1) {
    if (
      container.tagName === 'BODY' ||
      container.tagName === 'MAIN' ||
      container.querySelector('article')
    ) {
      break;
    }
    const buttons = Array.from(
      container.querySelectorAll<HTMLButtonElement>('button'),
    ).filter((b) => !b.disabled && b.getClientRects().length > 0);

    const submitBtn = buttons.find((b) => b.type === 'submit');
    if (submitBtn) return submitBtn;

    const labeledSend = buttons.find((b) => {
      const label = `${b.getAttribute('aria-label') || ''} ${b.title || ''} ${b.textContent || ''}`.trim();
      if (
        /hủy|dừng|stop|cancel|ảnh|image|đính\s*kèm|attach|mic|ghi\s*âm|xóa|thao\s*tác/i.test(
          label,
        )
      ) {
        return false;
      }
      return /^(?:gửi|send)(?:\s|$)|gửi\s*(?:lượt|tin|ngay|đi|hành\s*động)/i.test(
        label,
      );
    });
    if (labeledSend) return labeledSend;

    const iconSend = buttons.find((b) =>
      Boolean(
        b.querySelector(
          'svg.lucide-send, svg.lucide-send-horizontal, svg.lucide-arrow-up',
        ),
      ),
    );
    if (iconSend) return iconSend;

    container = container.parentElement;
  }
  return null;
}

function dispatchLkpChoiceAction(text: string, mode: LkpChoiceMode): void {
  const cleanText = text.trim();
  if (!cleanText || typeof window === 'undefined') return;

  window.dispatchEvent(
    new CustomEvent('ark:lkp-choice', {
      detail: { text: cleanText, mode },
    }),
  );

  const textarea = findChatComposerTextarea();
  if (!textarea) return;

  const nativeSetter = Object.getOwnPropertyDescriptor(
    window.HTMLTextAreaElement.prototype,
    'value',
  )?.set;
  if (nativeSetter) {
    nativeSetter.call(textarea, cleanText);
  } else {
    textarea.value = cleanText;
  }
  textarea.dispatchEvent(new Event('input', { bubbles: true }));
  textarea.dispatchEvent(new Event('change', { bubbles: true }));

  if (mode === 'fill') {
    textarea.focus();
    try {
      textarea.setSelectionRange(cleanText.length, cleanText.length);
    } catch {
      // Ignore selection range errors on unsupported inputs
    }
    textarea.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    return;
  }

  // mode === 'send': wait for React state commit so Send button is enabled with the new draft
  window.requestAnimationFrame(() => {
    window.setTimeout(() => {
      const sendBtn = findComposerSendButton(textarea);
      if (sendBtn && !sendBtn.disabled) {
        sendBtn.click();
        return;
      }
      const form = textarea.closest('form');
      if (form) {
        form.requestSubmit();
        return;
      }
      textarea.focus();
      textarea.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Enter',
          code: 'Enter',
          keyCode: 13,
          which: 13,
          bubbles: true,
          cancelable: true,
        }),
      );
    }, 45);
  });
}

function resolveCardControlFieldLabel(el: HTMLElement): string {
  const explicit =
    el.getAttribute('aria-label') ||
    el.getAttribute('data-label') ||
    el.getAttribute('placeholder') ||
    el.getAttribute('title') ||
    '';
  if (explicit.trim()) return explicit.trim();

  const id = el.getAttribute('id');
  if (id && el.ownerDocument) {
    const escapedId = id.replace(/["\\]/g, '\\$&');
    const lbl = el.ownerDocument.querySelector(`label[for="${escapedId}"]`);
    if (lbl?.textContent?.trim()) return lbl.textContent.trim();
  }

  const wrappingLabel = el.closest('label');
  if (wrappingLabel) {
    const clone = wrappingLabel.cloneNode(true) as HTMLElement;
    clone.querySelectorAll('input, select, textarea').forEach((n) => n.remove());
    const txt = (clone.textContent || '').trim();
    if (txt) return txt;
  }

  const prev = el.previousElementSibling as HTMLElement | null;
  if (prev && prev.textContent?.trim()) {
    const prevText = prev.textContent.trim();
    if (prevText.length <= 60) return prevText;
  }

  const name = el.getAttribute('name');
  return name ? name.trim() : '';
}

function collectCardCreatorSubmissionSummary(container: HTMLElement): string {
  const lines: string[] = [];
  const seenKeys = new Set<string>();
  const addLine = (label: string, val: string) => {
    const cleanVal = val.trim();
    if (!cleanVal) return;
    const cleanLabel = label.replace(/[:*]+$/, '').trim();
    const line = cleanLabel ? `- ${cleanLabel}: ${cleanVal}` : `- ${cleanVal}`;
    if (!seenKeys.has(line)) {
      seenKeys.add(line);
      lines.push(line);
    }
  };

  const controls = Array.from(
    container.querySelectorAll<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >('input, select, textarea'),
  );
  for (const ctrl of controls) {
    if (ctrl instanceof HTMLInputElement) {
      const t = (ctrl.type || 'text').toLowerCase();
      if (t === 'button' || t === 'submit' || t === 'reset' || t === 'hidden') {
        continue;
      }
      if (t === 'checkbox' || t === 'radio') {
        if (!ctrl.checked) continue;
        const label = resolveCardControlFieldLabel(ctrl);
        const val =
          ctrl.value && ctrl.value !== 'on'
            ? ctrl.value
            : label || ctrl.name || 'Đã chọn';
        addLine(ctrl.name && ctrl.name !== label ? ctrl.name : '', val);
        continue;
      }
      addLine(resolveCardControlFieldLabel(ctrl), ctrl.value);
    } else if (ctrl instanceof HTMLSelectElement) {
      const selectedLabels = Array.from(ctrl.selectedOptions)
        .map((opt) => (opt.textContent || opt.value || '').trim())
        .filter(Boolean)
        .join(', ');
      addLine(resolveCardControlFieldLabel(ctrl), selectedLabels);
    } else if (ctrl instanceof HTMLTextAreaElement) {
      addLine(resolveCardControlFieldLabel(ctrl), ctrl.value);
    }
  }

  const selectedButtons = Array.from(
    container.querySelectorAll<HTMLElement>(
      'button.active, button.is-active, button.selected, button[aria-pressed="true"], [role="button"].active, [role="button"].selected, [role="button"][aria-pressed="true"]',
    ),
  );
  for (const btn of selectedButtons) {
    if (btn.hasAttribute('data-ark-submit') || btn.hasAttribute('data-lkp-cmode')) {
      continue;
    }
    const text = (btn.dataset.value || btn.textContent || '').trim();
    if (!text) continue;
    const groupLabel =
      btn.closest('[data-label]')?.getAttribute('data-label') ||
      btn.getAttribute('data-group') ||
      '';
    addLine(groupLabel, text);
  }

  if (lines.length === 0) return '';
  return `[Khởi tạo nhân vật / Lựa chọn từ Card]\n${lines.join('\n')}`;
}

interface CharacterMatcher {
  signature: string;
  regex: RegExp | null;
  mcKey: string;
}

const EMPTY_CHAR_MATCHER: CharacterMatcher = Object.freeze({
  signature: '',
  regex: null,
  mcKey: '',
});

const MAX_STORY_HTML_CACHE = 48;
const storyHtmlCache = new Map<string, string>();

const SYSTEM_NOTICE_LINE_RE =
  /^(?:\*{1,2}|_{1,2})?(?:[\p{Extended_Pictographic}\uFE0F\s]*)?\[\s*(?:Thông\s*Báo(?:\s*Hệ\s*Thống)?|Hệ\s*Thống|SYSTEM|Cảnh\s*Báo|Nguy\s*Hiểm|Nhiệm\s*Vụ|Phần\s*Thưởng|Thành\s*Tựu|Thăng\s*Cấp|Kỹ\s*Năng|Trang\s*Bị|Vật\s*Phẩm|Thu\s*Hoạch|EIDOLON|KAIRO|EA\s*SPORTS|BẢNG\s*TRẠNG\s*THÁI|CHIẾN\s*ĐẤU|SỰ\s*KIỆN)\b/iu;

const HUD_BLOCK_HEADER_RE =
  /^\s*(?:#{1,4}\s*)?(?:\*{1,2}|_{1,2})?(?:(?:[\p{Extended_Pictographic}\uFE0F\u200D]+\s*)*)\[(?:THÁI\s*SƠ\s*LINH\s*GIỚI[^\]]*|EA\s*(?:SPORTS\s*)?FC\s*26[^\]]*|EIDOLON[^\]]*|KAIRO[^\]]*|KHỞI\s*ĐIỂM[^\]]*|CỬU\s*ÂM[^\]]*|SHOWBIZ[^\]]*|GIẢI\s*TRÍ[^\]]*|TU\s*TIÊN[^\]]*|REAL\s*WORLD[^\]]*|HOÀNG\s*THIÊN[^\]]*|MINH\s*KÍNH[^\]]*|TRÙNG\s*SÀO[^\]]*|TYCOON[^\]]*|KHÁC\s*BIỆT[^\]]*|VÕ\s*LÂM[^\]]*|GIANG\s*HỒ[^\]]*|[^\]]*(?:VRMMO\s*HUD|PLAYER\s+CAREER\s+HUD|HỒ\s+SƠ\s+(?:TÁC\s+GIẢ|NGHỆ\s+SĨ|NHÂN\s+VẬT|TU\s+SĨ|HIỆP\s+KHÁCH)|STATUS\s+HUD|BẢNG\s+(?:TRẠNG\s+THÁI|THÔNG\s+TIN|CHỈ\s+SỐ)(?:\s+&\s+HUD)?|THÔNG\s+TIN\s+NHÂN\s+VẬT|HUD))\s*\](?:\*{1,2}|_{1,2})?\s*$/iu;
const HUD_BODY_LINE_RE =
  /^\s*(?:[━─═]{3,}|(?:⛰️|🌐|⏳|💎|🏛️|🧘|💠|📍|📊|❤️|📜|⚔️|🥋|🎒|👥|🏟️|📅|⭐|⚡|🔥|👔|💰|🏠|🤝|🕒|🏆|🎯|📈|📉|💵|🎮|🛡️|📌|📋|🧬|💫|✨|✍️?|💬|👤|🏢|📝|📖|🏅|🎖️|🏷️?|🎭|🎬|🎤|🎵|🎶|📺|📷|📱|🏦|💳|🧧|📰|🗞️|🗡️|🩸|🧪|⚗️|🏮|🎐|🐉|👑|💍|🧾|💼|🎓|🧭|🗺️|🏯|⛩️|💡|🔮|🌌|⚽|🌿|🌟|🎲|🔒|⏰))/u;
const HUD_PLAIN_FIELD_RE =
  /^\s*(?:[-•▪▸]\s*)?(?:Cảnh\s*giới|Trạng\s*thái|Tứ\s*Căn\s*Cơ|Linh\s*căn|Đạo\s*thai|Thể\s*chất|Căn\s*cốt|Địa\s*vực|Khí\s*huyết|Linh\s*lực|Chỉ\s*số|Nhiệm\s*vụ|Công\s*pháp|Pháp\s*bảo|Túi\s*trữ\s*vật|Đồng\s*đạo|Đấu\s*Giá\s*Hội|Bế\s*quan|Linh\s*thạch|Bút\s*danh|Tác\s*phẩm|Thể\s*loại|Thu\s*nhập|Lượt\s*đọc|Đề\s*cử|Nguyệt\s*phiếu|Đặt\s*mua|Danh\s*tiếng|Độ\s*hot|Hâm\s*mộ|Lịch\s*trình|Dự\s*án|Công\s*ty|Nội\s*công|Kinh\s*mạch|Võ\s*học|Chiêu\s*thức|Môn\s*phái|Binh\s*khí|Tâm\s*pháp|Danh\s*vọng|Tài\s*sản|Số\s*dư|Cấp\s*bậc|Nghề\s*nghiệp|Thân\s*phận|Kỹ\s*năng|Trang\s*bị|Vị\s*trí|Thời\s*gian|Sức\s*khỏe|Tinh\s*thần|Thể\s*lực)\s*[:：]/i;
const HUD_DIVIDER_LINE_RE = /^\s*[━─═]{3,}\s*$/;

function isHudClusterLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed) return false;
  if (
    INNER_THOUGHT_HEADER_RE.test(line) ||
    PARALLEL_WORLD_HEADER_RE.test(line) ||
    /^\s*(?:\[\s*(?:Gợi\s*ý|Lựa\s*chọn)\b|<\/?(?:lk_choices|wave_mind|wave_parallel|parallel_world|inner_thought|lk_mind|lk_review|mvu_state|UpdateVariable)\b)/i.test(
      line,
    )
  ) {
    return false;
  }
  return (
    HUD_BLOCK_HEADER_RE.test(trimmed) ||
    HUD_BODY_LINE_RE.test(trimmed) ||
    HUD_PLAIN_FIELD_RE.test(trimmed)
  );
}

function buildCollapsedHudMeta(hudLines: string[]): {
  title: string;
  summary: string;
} {
  const nonDivider = hudLines
    .map((ln) => ln.trim())
    .filter((ln) => ln.length > 0 && !HUD_DIVIDER_LINE_RE.test(ln));
  const joined = nonDivider.join('\n');
  const isXianxiaHud =
    /THÁI\s*SƠ\s*LINH\s*GIỚI|TU\s*TIÊN\s*VRMMO/i.test(joined) ||
    (/Cảnh\s*giới\s*[:：]/i.test(joined) &&
      /Linh\s*lực|Linh\s*thạch|Tứ\s*Căn\s*Cơ/i.test(joined));

  if (isXianxiaHud) {
    const realmMatch = /Cảnh\s*giới\s*[:：]\s*([^|\n]+)/i.exec(joined);
    const manaMatch = /Linh\s*lực\s*[:：]?\s*(\d+\s*\/\s*\d+)/i.exec(joined);
    const stonesMatch = /Linh\s*thạch\s*[:：]\s*([^|\n]+)/i.exec(joined);
    const summaryParts = [
      realmMatch ? realmMatch[1].trim() : '',
      manaMatch ? `Linh lực ${manaMatch[1].replace(/\s+/g, '')}` : '',
      stonesMatch ? stonesMatch[1].trim() : '',
    ].filter(Boolean);
    return {
      title: '⛰️ Bảng Trạng Thái & HUD Tu Tiên',
      summary: summaryParts.join(' · '),
    };
  }

  const headerLine = nonDivider.find((ln) => HUD_BLOCK_HEADER_RE.test(ln));
  const cleanHeader = headerLine
    ? headerLine
        .replace(/[*_]/g, '')
        .replace(/[\[\]]/g, '')
        .replace(/\s+/g, ' ')
        .trim()
    : '📊 Bảng Trạng Thái & HUD';

  const detailSnippets: string[] = [];
  for (const ln of nonDivider) {
    if (ln === headerLine) continue;
    const cleaned = ln
      .replace(/^[\p{Extended_Pictographic}\uFE0F\s]+/u, '')
      .split('|')[0]
      .trim();
    if (!cleaned || cleaned.length < 3) continue;
    detailSnippets.push(cleaned);
    if (detailSnippets.length >= 2) break;
  }

  return {
    title: cleanHeader,
    summary: detailSnippets.join(' · '),
  };
}

const BOX_DRAWING_LINE_RE = /^\s*[╔╠╚║┌├└│═─]{2,}/;
const HORIZONTAL_RULE_RE = /^\s*(?:[-*_]{3,}|═{3,}|─{3,})\s*$/;
const UNORDERED_LIST_RE = /^\s*(?:[-*•▪▸])\s+(.+)$/;
const ORDERED_LIST_RE = /^\s*(\d{1,3})[.)]\s+(.+)$/;
const HEADING_RE = /^\s*(#{1,4})\s+(.+)$/;

const STAT_BRACKET_SKIP_RE =
  /^[+-]?\s*\d[\d.,]*%?\s*(?:HP|MP|SP|EXP|XP|DMG|Máu|Mana|sát\s*thương|Vàng|Bạc|Đồng|Xu)\b/i;

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeRegExp(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildCharacterMatcher(
  knownCharacterKeys: Set<string> | undefined,
  mcNameKey: string | undefined,
): CharacterMatcher {
  if (!knownCharacterKeys || knownCharacterKeys.size === 0) {
    return EMPTY_CHAR_MATCHER;
  }
  const normalizedNames: string[] = [];
  knownCharacterKeys.forEach((raw) => {
    const cleaned = String(raw || '').trim();
    if (cleaned.length >= 2) {
      normalizedNames.push(cleaned);
    }
  });
  if (normalizedNames.length === 0) {
    return EMPTY_CHAR_MATCHER;
  }
  normalizedNames.sort((a, b) => b.length - a.length);
  const capped = normalizedNames.slice(0, 72);
  const mcKey = (mcNameKey || '').trim().toLocaleLowerCase();
  const signature = `${mcKey}|${capped.join('\u0002')}`;
  try {
    const pattern = capped.map(escapeRegExp).join('|');
    const regex = new RegExp(
      `(^|[^\\p{L}\\p{N}_])(${pattern})(?![\\p{L}\\p{N}_])`,
      'giu',
    );
    return { signature, regex, mcKey };
  } catch {
    return EMPTY_CHAR_MATCHER;
  }
}

function transformTextNodes(
  html: string,
  fn: (text: string) => string,
  skipTags?: ReadonlySet<string>,
): string {
  const parts = html.split(/(<[^>]+>)/g);
  let skipDepth = 0;
  for (let i = 0; i < parts.length; i += 1) {
    const part = parts[i];
    if (!part) continue;
    if (part.charCodeAt(0) === 60 && part.charCodeAt(part.length - 1) === 62) {
      if (skipTags) {
        const isClosing = part.charCodeAt(1) === 47;
        const tagMatch = /^<\/?([a-z0-9]+)/i.exec(part);
        if (tagMatch && skipTags.has(tagMatch[1].toLowerCase())) {
          if (isClosing) {
            skipDepth = Math.max(0, skipDepth - 1);
          } else if (!part.endsWith('/>')) {
            skipDepth += 1;
          }
        }
      }
      continue;
    }
    if (skipDepth === 0) {
      parts[i] = fn(part);
    }
  }
  return parts.join('');
}

function getBracketAccentClass(innerText: string): string {
  if (
    /(?:Thông\s*Báo|Hệ\s*Thống|SYSTEM|EIDOLON|KAIRO|EA\s*SPORTS|BẢNG\s*TRẠNG\s*THÁI)/i.test(
      innerText,
    )
  ) {
    return 'font-semibold text-sky-300';
  }
  if (/(?:Cảnh\s*Báo|Nguy\s*Hiểm|Trừng\s*Phạt|Tử\s*Vong|Trúng\s*Độc)/i.test(innerText)) {
    return 'font-semibold text-rose-300';
  }
  if (
    /(?:Thần\s*Thoại|Bất\s*Hủ|Thần\s*Khí|Cổ\s*Thần|Chí\s*Tôn|Tuyệt\s*Thế|Mythic|Divine)/i.test(
      innerText,
    )
  ) {
    return 'font-semibold text-rose-300';
  }
  if (/(?:Huyền\s*Thoại|Truyền\s*Thuyết|Legendary|SSR|UR)/i.test(innerText)) {
    return 'font-semibold text-amber-300';
  }
  if (/(?:Sử\s*Thi|Cổ\s*Đại|Epic|\bSR\b)/i.test(innerText)) {
    return 'font-semibold text-violet-300';
  }
  if (/(?:Quý\s*Hiếm|Hiếm|Rare)/i.test(innerText)) {
    return 'font-semibold text-sky-300';
  }
  if (/(?:Tinh\s*Xảo|Cao\s*Cấp|Uncommon)/i.test(innerText)) {
    return 'font-semibold text-emerald-300';
  }
  if (/(?:Phổ\s*Thông|Thường|Common)/i.test(innerText)) {
    return 'font-medium text-slate-300';
  }
  if (/(?:Nhiệm\s*Vụ|Phần\s*Thưởng|Thành\s*Tựu|Thăng\s*Cấp)/i.test(innerText)) {
    return 'font-semibold text-amber-300';
  }
  return 'font-medium text-amber-200/95';
}

function getSystemBoxTone(firstLine: string): {
  boxClass: string;
  headerClass: string;
} {
  if (/(?:Cảnh\s*Báo|Nguy\s*Hiểm|Chiến\s*Đấu|Trừng\s*Phạt|Sát\s*Thương)/i.test(firstLine)) {
    return {
      boxClass:
        'my-3.5 rounded-xl border border-rose-400/35 bg-rose-950/35 px-3.5 py-2.5 text-[14px] leading-relaxed text-rose-100',
      headerClass: 'font-semibold text-rose-300',
    };
  }
  if (
    /(?:Phần\s*Thưởng|Nhiệm\s*Vụ|Thành\s*Tựu|Thăng\s*Cấp|Trang\s*Bị|Vật\s*Phẩm|Thu\s*Hoạch)/i.test(
      firstLine,
    )
  ) {
    return {
      boxClass:
        'my-3.5 rounded-xl border border-amber-400/35 bg-amber-950/30 px-3.5 py-2.5 text-[14px] leading-relaxed text-amber-100',
      headerClass: 'font-semibold text-amber-300',
    };
  }
  if (/(?:Kỹ\s*Năng|Hiệu\s*Ứng|Chúc\s*Phúc)/i.test(firstLine)) {
    return {
      boxClass:
        'my-3.5 rounded-xl border border-emerald-400/30 bg-emerald-950/30 px-3.5 py-2.5 text-[14px] leading-relaxed text-emerald-100',
      headerClass: 'font-semibold text-emerald-300',
    };
  }
  return {
    boxClass:
      'my-3.5 rounded-xl border border-sky-400/30 bg-[#0d1c33]/90 px-3.5 py-2.5 text-[14px] leading-relaxed text-sky-100',
    headerClass: 'font-semibold text-sky-300',
  };
}

function formatInlineHtml(
  rawLine: string,
  charMatcher: CharacterMatcher,
  searchRegex: RegExp | null,
): string {
  // 1. Escape all raw HTML first so untrusted text can never inject tags or attributes
  let html = escapeHtml(rawLine);

  // 1b. Render safe Kính Giới inline ruby annotations (<lk_ruby rt="chú âm">chữ gốc</lk_ruby>)
  if (html.includes('&lt;lk_ruby')) {
    html = html
      .replace(
        /&lt;lk_ruby\b(?:(?!&gt;).)*?\brt=(?:&quot;((?:(?!&quot;).)*?)&quot;|&#39;((?:(?!&#39;).)*?)&#39;|([^\s&]+))(?:(?!&gt;).)*?&gt;([\s\S]*?)&lt;\/lk_ruby\s*&gt;/gi,
        (
          _m,
          rtDq: string | undefined,
          rtSq: string | undefined,
          rtBare: string | undefined,
          baseText: string,
        ) => {
          const rt = (rtDq ?? rtSq ?? rtBare ?? '').trim();
          const base = (baseText || '').trim();
          if (!base) return '';
          if (!rt) return base;
          return `<ruby class="mx-[1px] align-baseline text-slate-100">${base}<rp class="sr-only"> (</rp><rt class="px-0.5 text-[10px] font-normal leading-none tracking-tight text-sky-300/90 select-none">${rt}</rt><rp class="sr-only">)</rp></ruby>`;
        },
      )
      .replace(/&lt;\/?lk_ruby\b(?:(?!&gt;).)*?&gt;/gi, '');
  }

  // 2. Inline code (`...`)
  if (html.includes('`')) {
    html = html.replace(
      /`([^`\n]{1,180})`/g,
      '<code class="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-[0.88em] text-sky-200">$1</code>',
    );
  }

  // 3. Markdown emphasis (bold+italic, bold, strikethrough, italic)
  if (html.includes('*') || html.includes('~') || html.includes('_')) {
    html = transformTextNodes(
      html,
      (txt) => {
        let out = txt;
        out = out.replace(
          /\*\*\*([^*\n]+?)\*\*\*/g,
          '<strong class="font-semibold text-slate-50"><em class="italic">$1</em></strong>',
        );
        out = out.replace(
          /\*\*([^*\n]+?)\*\*/g,
          '<strong class="font-semibold text-slate-50">$1</strong>',
        );
        out = out.replace(
          /~~([^~\n]+?)~~/g,
          '<s class="text-slate-400 line-through">$1</s>',
        );
        out = out.replace(
          /(^|[\s(\[—–\-:"“「&;])\*([^*\n]+?)\*(?=$|[\s)\].,;:!?"”」—–\-])/g,
          '$1<em class="italic text-slate-300/95">$2</em>',
        );
        out = out.replace(
          /(^|[\s(\[])_([^_\n]+?)_(?=$|[\s)\].,;:!?])/g,
          '$1<em class="italic text-slate-300/95">$2</em>',
        );
        return out;
      },
      SKIP_CODE_TAGS,
    );
  }

  // 4. RPG item/system/rarity brackets (【...】 and [...])
  if (html.includes('[') || html.includes('【')) {
    html = transformTextNodes(
      html,
      (txt) => {
        let out = txt.replace(/【([^】\n]{1,64})】/g, (_m, inner: string) => {
          const cls = getBracketAccentClass(inner);
          return `<span class="${cls}">【${inner}】</span>`;
        });
        out = out.replace(/\[([^\]\n]{2,64})\]/g, (full, inner: string) => {
          if (/^\d+$/.test(inner.trim()) || STAT_BRACKET_SKIP_RE.test(inner.trim())) {
            return full;
          }
          const cls = getBracketAccentClass(inner);
          return `<span class="${cls}">[${inner}]</span>`;
        });
        return out;
      },
      SKIP_CODE_TAGS,
    );
  }

  // 5. Damage, HP/MP, Buff/Stat deltas, EXP, Currency & OVR highlights
  html = transformTextNodes(
    html,
    (txt) => {
      let out = txt;
      // Negative HP / Armor / Reputation loss -> rose
      out = out.replace(
        /(^|[\s(\[|·,:])(-\s*\d[\d.,]*%?\s*(?:HP|Máu|Sinh\s*lực|Thể\s*lực|Giáp|Phòng\s*thủ|Độ\s*bền|Uy\s*tín|Hảo\s*cảm))(?=$|[\s)\]|·,.;:!?])/giu,
        '$1<span class="font-semibold tabular-nums text-rose-300">$2</span>',
      );
      // Damage numbers -> rose
      out = out.replace(
        /(^|[\s(\[|·,:])(\d[\d.,]*\s*(?:sát\s*thương(?:\s*(?:vật\s*lý|phép|chuẩn|chí\s*mạng|nguyên\s*tố|độc|lửa|băng|sét))?|DMG|damage))(?=$|[\s)\]|·,.;:!?])/giu,
        '$1<span class="font-semibold tabular-nums text-rose-300">$2</span>',
      );
      // Critical hit keywords -> rose bold
      out = out.replace(
        /(^|[^\p{L}\p{N}_])(CHÍ\s*MẠNG!?|CRIT(?:ICAL)?!?|ĐÒN\s*CHÍ\s*MẠNG)(?![\p{L}\p{N}_])/giu,
        '$1<span class="font-bold text-rose-400">$2</span>',
      );
      // MP / Mana / Energy -> sky
      out = out.replace(
        /(^|[\s(\[|·,:])([+-]?\s*\d[\d.,]*%?\s*(?:MP|Mana|Nội\s*lực|Linh\s*lực|Năng\s*lượng|SP))(?=$|[\s)\]|·,.;:!?])/giu,
        '$1<span class="font-semibold tabular-nums text-sky-300">$2</span>',
      );
      // Positive HP / Stats / Buffs -> emerald
      out = out.replace(
        /(^|[\s(\[|·,:])(\+\s*\d[\d.,]*%?\s*(?:HP|Máu|Sinh\s*lực|Thể\s*lực|Sát\s*thương(?:\s*(?:vật\s*lý|phép))?|Công\s*kích|Tấn\s*công|Phòng\s*thủ|Giáp|Tốc\s*đánh|Tốc\s*độ|Chí\s*mạng|Né\s*tránh|Chính\s*xác|Kháng\s*phép|Kháng\s*tất\s*cả|STR|AGI|INT|VIT|DEX|LUK|WIS|CON|OVR|Hảo\s*cảm|Thiện\s*cảm))(?=$|[\s)\]|·,.;:!?])/giu,
        '$1<span class="font-semibold tabular-nums text-emerald-300">$2</span>',
      );
      // EXP / Level up -> amber
      out = out.replace(
        /(^|[\s(\[|·,:])(\+?\s*\d[\d.,]*\s*(?:EXP|XP|Kinh\s*nghiệm))(?=$|[\s)\]|·,.;:!?])/giu,
        '$1<span class="font-semibold tabular-nums text-amber-200">$2</span>',
      );
      out = out.replace(
        /(^|[^\p{L}\p{N}_])(THĂNG\s*CẤP!?|LEVEL\s*UP!?)(?![\p{L}\p{N}_])/giu,
        '$1<span class="font-bold text-amber-300">$2</span>',
      );
      // Currency (Vàng / Bạc / Đồng)
      out = out.replace(
        /(^|[\s(\[|·,:])([+-]?\s*\d[\d.,]*\s*(?:Đồng\s*Vàng|Vàng|Gold|Kim\s*tệ))(?=$|[\s)\]|·,.;:!?])/giu,
        '$1<span class="font-semibold tabular-nums text-amber-300">$2</span>',
      );
      out = out.replace(
        /(^|[\s(\[|·,:])([+-]?\s*\d[\d.,]*\s*(?:Đồng\s*Bạc|Bạc|Silver|Ngân\s*tệ))(?=$|[\s)\]|·,.;:!?])/giu,
        '$1<span class="font-semibold tabular-nums text-slate-100">$2</span>',
      );
      out = out.replace(
        /(^|[\s(\[|·,:])([+-]?\s*\d[\d.,]*\s*(?:Đồng\s*lẻ|Xu|Copper|Coin))(?=$|[\s)\]|·,.;:!?])/giu,
        '$1<span class="font-semibold tabular-nums text-orange-300">$2</span>',
      );
      // Football OVR indicator
      out = out.replace(
        /(^|[\s(\[|·,:])(OVR\s*[:：]?\s*\d{2,3}(?:\s*\([+-]\d+\))?)(?=$|[\s)\]|·,.;:!?])/giu,
        '$1<span class="font-semibold tabular-nums text-emerald-300">$2</span>',
      );
      return out;
    },
    SKIP_CODE_TAGS,
  );

  // 6. Dialogue quotes subtle clarity highlight
  if (html.includes('&quot;') || html.includes('“') || html.includes('「')) {
    html = transformTextNodes(
      html,
      (txt) =>
        txt
          .replace(
            /&quot;((?:(?!&quot;).){2,320})&quot;/g,
            '<span class="text-slate-50">&quot;$1&quot;</span>',
          )
          .replace(/“([^”]{2,320})”/g, '<span class="text-slate-50">“$1”</span>')
          .replace(/「([^」]{2,320})」/g, '<span class="text-slate-50">「$1」</span>'),
      SKIP_CODE_TAGS,
    );
  }

  // 7. Known clickable character names (handled via single delegated click listener)
  if (charMatcher.regex) {
    html = transformTextNodes(
      html,
      (txt) =>
        txt.replace(charMatcher.regex!, (_m, prefix: string, name: string) => {
          const isMc =
            Boolean(charMatcher.mcKey) &&
            name.toLocaleLowerCase() === charMatcher.mcKey;
          const cls = isMc
            ? 'inline cursor-pointer rounded px-0.5 font-medium text-amber-200 underline decoration-amber-400/35 decoration-dotted underline-offset-4 hover:bg-amber-400/15'
            : 'inline cursor-pointer rounded px-0.5 font-medium text-sky-200 underline decoration-sky-400/35 decoration-dotted underline-offset-4 hover:bg-sky-400/15';
          return `${prefix}<button type="button" data-ark-char="${name}" class="${cls}">${name}</button>`;
        }),
      SKIP_CODE_AND_BUTTON_TAGS,
    );
  }

  // 8. Search query highlight
  if (searchRegex) {
    html = transformTextNodes(
      html,
      (txt) =>
        txt.replace(
          searchRegex,
          '<mark class="rounded bg-amber-400/30 px-0.5 text-amber-100">$1</mark>',
        ),
      SKIP_CODE_TAGS,
    );
  }

  return html;
}

const FATE_UI_OPEN_LINE_RE = /^<fate_ui\b[^>]*>$/i;
const FATE_UI_CLOSE_LINE_RE = /^<\/fate_ui\s*>$/i;
const TRIPLE_COLON_OPEN_LINE_RE = /^:::([a-zA-Z0-9_-]+)$/;
const TRIPLE_COLON_CLOSE_LINE_RE = /^:::\s*$/;
const FATE_UI_META_BRACKET_RE =
  /^\[([^\]|\r\n]{1,32})\|([^\]\r\n]{1,180})\]$/;

function getFateUiCardTheme(
  rawType: string,
  bodyLines: string[],
): {
  icon: string;
  label: string;
  cardClass: string;
  headerClass: string;
} {
  let t = (rawType || 'fate_ui').trim().toLowerCase();
  if (t === 'fate_ui' || t === 'card') {
    const sample = bodyLines.slice(0, 4).join('\n');
    if (/\*\*Bánh Rán:\*\*/i.test(sample)) t = 'zhagao';
    else if (/\*\*Thang Viên:\*\*/i.test(sample)) t = 'thangyuan';
  }

  switch (t) {
    case 'zhagao':
    case 'cao':
    case 'banh_ran':
      return {
        icon: '🥐',
        label: 'Trợ lý Bánh Rán',
        cardClass:
          'my-3.5 overflow-hidden rounded-xl border border-amber-400/22 border-l-4 border-l-amber-400 bg-[#151726]/92 shadow-sm',
        headerClass:
          'flex flex-wrap items-center justify-between gap-2 border-b border-amber-400/15 bg-amber-500/[0.07] px-3.5 py-2 text-[11.5px] font-bold tracking-wide text-amber-300',
      };
    case 'thangyuan':
    case 'tangyuan':
    case 'thang':
    case 'thang_vien':
      return {
        icon: '🍡',
        label: 'Trợ lý Thang Viên',
        cardClass:
          'my-3.5 overflow-hidden rounded-xl border border-violet-400/22 border-l-4 border-l-violet-400 bg-[#141528]/92 shadow-sm',
        headerClass:
          'flex flex-wrap items-center justify-between gap-2 border-b border-violet-400/15 bg-violet-500/[0.07] px-3.5 py-2 text-[11.5px] font-bold tracking-wide text-violet-300',
      };
    case 'dashboard':
    case 'stats':
    case 'analytics':
    case 'backend':
    case 'hau_dai':
      return {
        icon: '📊',
        label: 'Hậu Đài & Thông Số',
        cardClass:
          'my-3.5 overflow-hidden rounded-xl border border-teal-400/22 border-l-4 border-l-teal-400 bg-[#0d1927]/92 shadow-sm',
        headerClass:
          'flex flex-wrap items-center justify-between gap-2 border-b border-teal-400/15 bg-teal-500/[0.07] px-3.5 py-2 text-[11.5px] font-bold tracking-wide text-teal-300',
      };
    case 'wechat':
    case 'bank':
      return {
        icon: t === 'bank' ? '🏦' : '💬',
        label: t === 'bank' ? 'Biến Động Tài Khoản' : 'WeChat',
        cardClass:
          'my-3.5 overflow-hidden rounded-xl border border-emerald-400/22 border-l-4 border-l-emerald-400 bg-[#0c1b20]/92 shadow-sm',
        headerClass:
          'flex flex-wrap items-center justify-between gap-2 border-b border-emerald-400/15 bg-emerald-500/[0.07] px-3.5 py-2 text-[11.5px] font-bold tracking-wide text-emerald-300',
      };
    case 'notification':
    case 'system':
    case 'alert':
    case 'notice':
    case 'contract':
    case 'document':
      return {
        icon: t === 'contract' || t === 'document' ? '📜' : '🔔',
        label:
          t === 'contract'
            ? 'Hợp Đồng & Cam Kết'
            : t === 'document'
              ? 'Văn Bản Hệ Thống'
              : 'Thông Báo Hệ Thống',
        cardClass:
          'my-3.5 overflow-hidden rounded-xl border border-amber-400/22 border-l-4 border-l-amber-400 bg-[#161724]/92 shadow-sm',
        headerClass:
          'flex flex-wrap items-center justify-between gap-2 border-b border-amber-400/15 bg-amber-500/[0.07] px-3.5 py-2 text-[11.5px] font-bold tracking-wide text-amber-300',
      };
    case 'weibo':
    case 'trending':
    case 'breaking':
      return {
        icon: t === 'breaking' ? '🚨' : '🔥',
        label:
          t === 'breaking'
            ? 'TIN KHẨN'
            : t === 'trending'
              ? 'Bảng Hot Search'
              : 'Weibo · Tin Nóng',
        cardClass:
          'my-3.5 overflow-hidden rounded-xl border border-orange-400/24 border-l-4 border-l-orange-400 bg-[#191522]/92 shadow-sm',
        headerClass:
          'flex flex-wrap items-center justify-between gap-2 border-b border-orange-400/15 bg-orange-500/[0.07] px-3.5 py-2 text-[11.5px] font-bold tracking-wide text-orange-300',
      };
    case 'forum':
    case 'lkn':
    case 'long_khong':
      return {
        icon: '🗣️',
        label: 'Diễn Đàn Độc Giả',
        cardClass:
          'my-3.5 overflow-hidden rounded-xl border border-cyan-400/22 border-l-4 border-l-cyan-400 bg-[#0d1927]/92 shadow-sm',
        headerClass:
          'flex flex-wrap items-center justify-between gap-2 border-b border-cyan-400/15 bg-cyan-500/[0.07] px-3.5 py-2 text-[11.5px] font-bold tracking-wide text-cyan-300',
      };
    case 'qq':
    case 'sms':
    case 'call':
    case 'email':
      return {
        icon: '📱',
        label: 'Tin Nhắn & Liên Lạc',
        cardClass:
          'my-3.5 overflow-hidden rounded-xl border border-sky-400/22 border-l-4 border-l-sky-400 bg-[#0d1728]/92 shadow-sm',
        headerClass:
          'flex flex-wrap items-center justify-between gap-2 border-b border-sky-400/15 bg-sky-500/[0.07] px-3.5 py-2 text-[11.5px] font-bold tracking-wide text-sky-300',
      };
    default:
      return {
        icon: '✨',
        label:
          t && t !== 'fate_ui' && t !== 'card'
            ? t.toUpperCase()
            : 'Khung Giao Diện',
        cardClass:
          'my-3.5 overflow-hidden rounded-xl border border-teal-400/22 border-l-4 border-l-teal-400 bg-[#0e1828]/92 shadow-sm',
        headerClass:
          'flex flex-wrap items-center justify-between gap-2 border-b border-teal-400/15 bg-teal-500/[0.07] px-3.5 py-2 text-[11.5px] font-bold tracking-wide text-teal-300',
      };
  }
}

function normalizeFateUiLineBoundaries(input: string): string {
  let out = input;
  if (/<\/?fate_ui\b/i.test(out)) {
    out = out
      .replace(/(<fate_ui\b[^>]*>)/gi, '\n$1\n')
      .replace(/(<\/fate_ui\s*>)/gi, '\n$1\n');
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

export function compileStoryTextToHtml(
  rawText: string,
  options: {
    showRawTags?: boolean;
    highlightQuery?: string;
    charMatcher?: CharacterMatcher;
    emptyPlaceholder?: string;
    useCache?: boolean;
  } = {},
): string {
  const showRawTags = Boolean(options.showRawTags);
  const rawAuditStripped = stripHiddenSceneAuditTags(rawText || '');
  const useCache = options.useCache !== false;
  const text = showRawTags
    ? rawAuditStripped
    : sanitizeFateUiSpeakerTokens(
        stripTechnicalAiTags(rawAuditStripped, {
          preserveReadableStatusBlocks: true,
        }),
        {
          isStreaming: !useCache,
        },
      );
  const query = (options.highlightQuery || '').trim();
  const charMatcher = options.charMatcher || EMPTY_CHAR_MATCHER;
  const emptyPlaceholder = options.emptyPlaceholder || '';

  if (!text.trim()) {
    return emptyPlaceholder
      ? `<p class="text-sm text-slate-400">${escapeHtml(emptyPlaceholder)}</p>`
      : '';
  }

  const cacheKey = useCache
    ? `${showRawTags ? 'R' : 'P'}\u0001${query}\u0001${charMatcher.signature}\u0001${text}`
    : '';
  if (useCache) {
    const cached = storyHtmlCache.get(cacheKey);
    if (cached !== undefined) {
      storyHtmlCache.delete(cacheKey);
      storyHtmlCache.set(cacheKey, cached);
      return cached;
    }
  }

  const searchRegex =
    query.length >= 2 ? new RegExp(`(${escapeRegExp(query)})`, 'giu') : null;

  let compiled = '';
  if (showRawTags) {
    let escaped = escapeHtml(text);
    if (searchRegex) {
      escaped = escaped.replace(
        searchRegex,
        '<mark class="rounded bg-amber-400/30 px-0.5 text-amber-100">$1</mark>',
      );
    }
    compiled = `<pre class="whitespace-pre-wrap break-words [overflow-wrap:anywhere] font-mono text-[12.5px] leading-relaxed text-slate-300">${escaped}</pre>`;
  } else {
    // Strip hidden Kính Giới HTML comments (<!--lk_beat:...-->, <!--lk_wc:...-->), <lk_review>, & leaked markers
    const cleanedKinhGioiText = sanitizeLeakedDisplayMarkers(
      text.includes('<!--') || /<lk_review\b/i.test(text)
        ? text
            .replace(/<!--\s*lk_[\s\S]*?-->/gi, '')
            .replace(/<lk_review\b[^>]*>[\s\S]*?<\/lk_review\s*>/gi, '')
            .replace(/<lk_review\b[^>]*>[\s\S]*$/gi, '')
        : text,
      { preserveReadableStatusBlocks: true },
    );

    // Beautify any <Tổng kết>...</Tổng kết> block into a compact structured card token before Markdown formatting
    const turnSummaryCardBlocks: string[] = [];
    const summaryTokenizedText = cleanedKinhGioiText.replace(
      TURN_SUMMARY_TAG_RE,
      (_full, inner: string) => {
        const rendered = renderTurnSummaryBlockHtml(inner, 'prose');
        if (!rendered) return '';
        const idx = turnSummaryCardBlocks.length;
        turnSummaryCardBlocks.push(rendered);
        return `\n\uE007ARKSUMMARY_${idx}\uE008\n`;
      },
    );

    // Extract raw <style>, <script>, and balanced HTML container blocks BEFORE Markdown formatting
    const protectedCardBlocks =
      hasRichCardHtmlMarkup(summaryTokenizedText) ||
      /<(?:style|script)\b/i.test(summaryTokenizedText)
        ? protectRawHtmlAndScriptBlocks(summaryTokenizedText)
        : { textWithTokens: summaryTokenizedText, blocks: [] as string[] };

    const proseOnlyText = protectedCardBlocks.textWithTokens;
    const normalizedForBlocks = normalizeFateUiLineBoundaries(
      /<(?:\/?(?:wave_mind|inner_thought|lk_mind))\b/i.test(proseOnlyText)
        ? proseOnlyText
            .replace(/(<(?:wave_mind|inner_thought|lk_mind)\b[^>]*>)/gi, '\n$1\n')
            .replace(/(<\/(?:wave_mind|inner_thought|lk_mind)\s*>)/gi, '\n$1\n')
        : proseOnlyText,
    );
    const renderInlineMindHtml = (
      bodyLines: string[],
      characterName?: string,
    ): string => {
      const cleanedLines = bodyLines.map((l) => l.trim()).filter(Boolean);
      if (cleanedLines.length === 0) return '';
      const hasSearchMatch = Boolean(
        searchRegex &&
          cleanedLines.some((ml) => {
            searchRegex.lastIndex = 0;
            return searchRegex.test(ml);
          }),
      );
      const innerBody = cleanedLines
        .map(
          (ml) =>
            `<p class="mb-2 last:mb-0">${formatInlineHtml(ml, charMatcher, searchRegex)}</p>`,
        )
        .join('');
      const cleanChar = (characterName || '').trim();
      const titleHtml = cleanChar
        ? `<span class="min-w-0 truncate">💗 Tiếng lòng · <span class="text-rose-100">${escapeHtml(cleanChar)}</span></span>`
        : '<span>💗 Tiếng lòng</span>';
      return `<details class="my-3.5 overflow-hidden rounded-xl border border-rose-400/25 bg-[#14172a]/90"${hasSearchMatch ? ' open' : ''}><summary class="flex cursor-pointer list-none items-center justify-between gap-2 px-3.5 py-2 text-xs font-semibold text-rose-200 select-none hover:bg-white/[0.04] [&::-webkit-details-marker]:hidden">${titleHtml}<span class="shrink-0 text-[11px] font-normal text-slate-400">Chạm để mở / thu gọn</span></summary><div class="border-t border-white/[0.07] px-3.5 py-2.5 text-[14.5px] leading-relaxed text-slate-200/95">${innerBody}</div></details>`;
    };

    const renderCollapsibleHudHtml = (rawHudLines: string[]): string => {
      const cleanedLines = rawHudLines
        .map((ln) => ln.trimEnd())
        .filter((ln) => ln.trim().length > 0);
      if (cleanedLines.length === 0) return '';
      const { title, summary } = buildCollapsedHudMeta(cleanedLines);
      const hasSearchMatch = Boolean(
        searchRegex &&
          cleanedLines.some((ln) => {
            searchRegex.lastIndex = 0;
            return searchRegex.test(ln);
          }),
      );
      const bodyHtml = cleanedLines
        .filter((ln) => !HUD_DIVIDER_LINE_RE.test(ln.trim()))
        .map((ln) => {
          const isHeader = HUD_BLOCK_HEADER_RE.test(ln.trim());
          const formatted = formatInlineHtml(ln.trim(), charMatcher, searchRegex);
          if (isHeader) {
            return `<div class="mb-1 border-b border-emerald-400/15 pb-1 text-[12px] font-bold tracking-wide text-emerald-300 sm:text-[13px]">${formatted}</div>`;
          }
          return `<div class="leading-[1.65] text-slate-200/95">${formatted}</div>`;
        })
        .join('');
      const summaryHtml = summary
        ? `<span class="text-[11px] font-normal text-slate-300/85 tabular-nums"> · ${escapeHtml(summary)}</span>`
        : '';
      return `<details class="my-3.5 overflow-hidden rounded-xl border border-emerald-400/20 bg-[#0d1626]/85 shadow-sm"${hasSearchMatch ? ' open' : ''}><summary class="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-2 text-xs select-none hover:bg-white/[0.04] [&::-webkit-details-marker]:hidden"><div class="min-w-0 flex-1 truncate"><span class="font-semibold text-emerald-300">${escapeHtml(title)}</span>${summaryHtml}</div><span class="shrink-0 text-[10.5px] font-normal text-slate-400">[Chạm để mở / thu gọn]</span></summary><div class="space-y-1 border-t border-emerald-400/15 bg-[#0a111f]/75 px-3 py-2.5 text-[12.5px] leading-[1.65] text-slate-200 tabular-nums sm:px-3.5 sm:text-[13.5px]">${bodyHtml}</div></details>`;
    };

    const renderFateUiCardHtml = (
      containerType: string,
      rawCardLines: string[],
    ): string => {
      const theme = getFateUiCardTheme(containerType, rawCardLines);
      let headerSubtitle = '';
      const extraMetaPairs: Array<{ k: string; v: string }> = [];
      const contentLines: string[] = [];

      for (const ln of rawCardLines) {
        const lt = ln.trim();
        if (
          FATE_UI_OPEN_LINE_RE.test(lt) ||
          FATE_UI_CLOSE_LINE_RE.test(lt) ||
          TRIPLE_COLON_CLOSE_LINE_RE.test(lt) ||
          TRIPLE_COLON_OPEN_LINE_RE.test(lt)
        ) {
          continue;
        }
        const metaMatch = FATE_UI_META_BRACKET_RE.exec(lt);
        if (metaMatch) {
          const mk = metaMatch[1].trim();
          const mv = metaMatch[2].trim();
          if (
            !headerSubtitle &&
            /^(?:tiêu\s*đề|title|tên|name|thời\s*gian|time|ngày|date|người\s*gửi|sender|nhóm|group)$/i.test(
              mk,
            )
          ) {
            headerSubtitle = mv;
          } else {
            extraMetaPairs.push({ k: mk, v: mv });
          }
          continue;
        }
        contentLines.push(ln);
      }

      const bodyHtml = compileLinesToHtml(contentLines, false);
      const metaStripHtml =
        extraMetaPairs.length > 0
          ? `<div class="flex flex-wrap gap-x-3.5 gap-y-1 border-b border-white/[0.06] bg-white/[0.02] px-3.5 py-1.5 text-[11.5px] text-slate-300">${extraMetaPairs
              .map(
                ({ k, v }) =>
                  `<span><span class="text-slate-400">${escapeHtml(k)}: </span><span class="font-medium text-slate-100">${formatInlineHtml(v, charMatcher, searchRegex)}</span></span>`,
              )
              .join('')}</div>`
          : '';
      const subtitleHtml = headerSubtitle
        ? `<span class="truncate text-[11.5px] font-medium text-slate-200/90">${formatInlineHtml(headerSubtitle, charMatcher, searchRegex)}</span>`
        : '';

      const effectiveBodyHtml =
        bodyHtml ||
        (extraMetaPairs.length > 0
          ? ''
          : '<p class="text-xs italic text-slate-400">Đang nhận nội dung...</p>');

      return `<div class="${theme.cardClass}"><div class="${theme.headerClass}"><div class="flex min-w-0 items-center gap-1.5"><span>${theme.icon}</span><span>${escapeHtml(theme.label)}</span></div>${subtitleHtml}</div>${metaStripHtml}${effectiveBodyHtml ? `<div class="space-y-1.5 px-3.5 py-2.5 text-[14px] leading-[1.7] text-slate-200/95">${effectiveBodyHtml}</div>` : ''}</div>`;
    };

    const renderFateUiWrapperLines = (fateLines: string[]): string => {
      const subChunks: string[] = [];
      let orphanLines: string[] = [];
      let idx = 0;

      const flushOrphan = () => {
        const meaningful = orphanLines.some((l) => l.trim().length > 0);
        if (meaningful) {
          subChunks.push(renderFateUiCardHtml('fate_ui', orphanLines));
        }
        orphanLines = [];
      };

      while (idx < fateLines.length) {
        const lt = fateLines[idx].trim();
        const openSubMatch = TRIPLE_COLON_OPEN_LINE_RE.exec(lt);
        if (openSubMatch) {
          flushOrphan();
          const subType = openSubMatch[1];
          const subLines: string[] = [];
          idx += 1;
          while (idx < fateLines.length) {
            const subTrimmed = fateLines[idx].trim();
            if (TRIPLE_COLON_CLOSE_LINE_RE.test(subTrimmed)) {
              idx += 1;
              break;
            }
            if (TRIPLE_COLON_OPEN_LINE_RE.test(subTrimmed)) {
              break;
            }
            subLines.push(fateLines[idx]);
            idx += 1;
          }
          subChunks.push(renderFateUiCardHtml(subType, subLines));
          continue;
        }
        if (TRIPLE_COLON_CLOSE_LINE_RE.test(lt)) {
          idx += 1;
          continue;
        }
        orphanLines.push(fateLines[idx]);
        idx += 1;
      }
      flushOrphan();
      if (subChunks.length === 0) {
        return renderFateUiCardHtml('fate_ui', fateLines);
      }
      return subChunks.join('');
    };

    const compileLinesToHtml = (
      lines: string[],
      allowFateUiCards: boolean,
    ): string => {
      const chunks: string[] = [];
      let i = 0;

      while (i < lines.length) {
        const line = lines[i];
        const trimmed = line.trim();

        if (!trimmed) {
          i += 1;
          continue;
        }

        // <fate_ui>...</fate_ui> block (including unclosed while streaming)
        if (allowFateUiCards && FATE_UI_OPEN_LINE_RE.test(trimmed)) {
          const fateLines: string[] = [];
          i += 1;
          while (
            i < lines.length &&
            !FATE_UI_CLOSE_LINE_RE.test(lines[i].trim())
          ) {
            if (STRICT_NON_DIVIDER_BOUNDARY_RE.test(lines[i])) {
              break;
            }
            fateLines.push(lines[i]);
            i += 1;
          }
          if (i < lines.length && FATE_UI_CLOSE_LINE_RE.test(lines[i].trim())) {
            i += 1;
          }
          chunks.push(renderFateUiWrapperLines(fateLines));
          continue;
        }

        // Standalone :::type ... ::: container block (e.g. :::dashboard, :::zhagao, :::thangyuan)
        const containerMatch = allowFateUiCards
          ? TRIPLE_COLON_OPEN_LINE_RE.exec(trimmed)
          : null;
        if (containerMatch) {
          const containerType = containerMatch[1];
          const cardLines: string[] = [];
          i += 1;
          while (i < lines.length) {
            const nextTrimmed = lines[i].trim();
            if (TRIPLE_COLON_CLOSE_LINE_RE.test(nextTrimmed)) {
              i += 1;
              break;
            }
            if (
              FATE_UI_CLOSE_LINE_RE.test(nextTrimmed) ||
              FATE_UI_OPEN_LINE_RE.test(nextTrimmed) ||
              TRIPLE_COLON_OPEN_LINE_RE.test(nextTrimmed) ||
              STRICT_NON_DIVIDER_BOUNDARY_RE.test(lines[i])
            ) {
              break;
            }
            cardLines.push(lines[i]);
            i += 1;
          }
          chunks.push(renderFateUiCardHtml(containerType, cardLines));
          continue;
        }

        // Stray closing </fate_ui> or ::: markers
        if (
          FATE_UI_CLOSE_LINE_RE.test(trimmed) ||
          TRIPLE_COLON_CLOSE_LINE_RE.test(trimmed)
        ) {
          i += 1;
          continue;
        }

        // Kính Giới <lk_status>...</lk_status> block (including unclosed tail): render as collapsible status HUD card
        if (/^<lk_status\b[^>]*>$/i.test(trimmed)) {
          const statusLines: string[] = [];
          i += 1;
          while (
            i < lines.length &&
            !/^<\/lk_status\s*>$/i.test(lines[i].trim())
          ) {
            if (STRICT_NON_DIVIDER_BOUNDARY_RE.test(lines[i])) {
              break;
            }
            statusLines.push(lines[i]);
            i += 1;
          }
          if (i < lines.length && /^<\/lk_status\s*>$/i.test(lines[i].trim())) {
            i += 1;
          }
          const joinedStatus = statusLines.join('\n').trim();
          if (joinedStatus && !isMachineMetadataInnerText(joinedStatus)) {
            chunks.push(renderCollapsibleHudHtml(statusLines));
          }
          continue;
        }
        if (/^<\/lk_status\s*>$/i.test(trimmed)) {
          i += 1;
          continue;
        }

        // Inline Tiếng lòng XML block (<wave_mind>, <inner_thought>, or Kính Giới <lk_mind character="...">)
        const openMindMatch = /^<(?:wave_mind|inner_thought|lk[\s_-]*mind)\b([^>]*)>$/i.exec(
          trimmed,
        );
        if (openMindMatch) {
          const attrs = openMindMatch[1] || '';
          const charAttrMatch =
            /\b(?:character|char|name)\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s"'>]+))/i.exec(
              attrs,
            );
          const characterName = (
            charAttrMatch?.[1] ||
            charAttrMatch?.[2] ||
            charAttrMatch?.[3] ||
            ''
          ).trim();
          const mindLines: string[] = [];
          i += 1;
          while (
            i < lines.length &&
            !/^<\/(?:wave_mind|inner_thought|lk[\s_-]*mind)\s*>$/i.test(lines[i].trim())
          ) {
            mindLines.push(lines[i]);
            i += 1;
          }
          if (i < lines.length) i += 1;
          const mindHtml = renderInlineMindHtml(mindLines, characterName);
          if (mindHtml) chunks.push(mindHtml);
          continue;
        }
        if (/^<\/(?:wave_mind|inner_thought|lk[\s_-]*mind)\s*>$/i.test(trimmed)) {
          i += 1;
          continue;
        }

        // Inline bracketed [Tiếng lòng] block placed right inside the narrative
        const inlineMindHeaderMatch = INNER_THOUGHT_HEADER_RE.exec(line);
        if (inlineMindHeaderMatch) {
          const mindLines: string[] = [];
          const restOnHeader = (inlineMindHeaderMatch[1] || '').trim();
          if (restOnHeader) mindLines.push(restOnHeader);
          i += 1;
          // Skip at most one blank line right below header if body starts on next line
          if (mindLines.length === 0 && i < lines.length && !lines[i].trim()) {
            i += 1;
          }
          while (i < lines.length) {
            const nextTrimmed = lines[i].trim();
            if (!nextTrimmed) {
              if (mindLines.length > 0) break;
              i += 1;
              continue;
            }
            if (
              HUD_OR_BLOCK_BOUNDARY_RE.test(lines[i]) ||
              INNER_THOUGHT_HEADER_RE.test(lines[i]) ||
              PARALLEL_WORLD_HEADER_RE.test(lines[i]) ||
              HEADING_RE.test(lines[i]) ||
              HORIZONTAL_RULE_RE.test(nextTrimmed)
            ) {
              break;
            }
            mindLines.push(lines[i]);
            i += 1;
          }
          const mindHtml = renderInlineMindHtml(mindLines);
          if (mindHtml) chunks.push(mindHtml);
          continue;
        }

        // Fenced code / RPG stat block
        if (trimmed.startsWith('```')) {
          const codeLines: string[] = [];
          i += 1;
          while (i < lines.length && !lines[i].trim().startsWith('```')) {
            codeLines.push(lines[i]);
            i += 1;
          }
          if (i < lines.length) i += 1;
          const nonEmptyCodeLines = codeLines.filter((cl) => cl.trim().length > 0);
          const hudRatio =
            nonEmptyCodeLines.length > 0
              ? nonEmptyCodeLines.filter((cl) => isHudClusterLine(cl)).length /
                nonEmptyCodeLines.length
              : 0;
          if (
            nonEmptyCodeLines.length >= 3 &&
            (HUD_BLOCK_HEADER_RE.test(nonEmptyCodeLines[0].trim()) || hudRatio >= 0.65)
          ) {
            chunks.push(renderCollapsibleHudHtml(codeLines));
          } else {
            chunks.push(
              `<pre class="my-3 overflow-x-auto rounded-xl border border-white/[0.08] bg-[#0b1220] p-3 font-mono text-[12.5px] leading-relaxed text-slate-200 whitespace-pre-wrap break-words">${escapeHtml(codeLines.join('\n'))}</pre>`,
            );
          }
          continue;
        }

        // Horizontal rule
        if (HORIZONTAL_RULE_RE.test(trimmed)) {
          chunks.push('<hr class="my-4 border-0 border-t border-white/[0.10]" />');
          i += 1;
          continue;
        }

        // Blockquote / System notification box (> ...)
        if (/^\s*>/.test(line)) {
          const quoteLines: string[] = [];
          while (i < lines.length && /^\s*>/.test(lines[i])) {
            quoteLines.push(lines[i].replace(/^\s*>\s?/, ''));
            i += 1;
          }
          const firstNonEmpty = quoteLines.find((l) => l.trim().length > 0) || '';
          if (SYSTEM_NOTICE_LINE_RE.test(firstNonEmpty.trim())) {
            const { boxClass, headerClass } = getSystemBoxTone(firstNonEmpty);
            let headerStyled = false;
            const bodyHtml = quoteLines
              .map((ql) => {
                const qt = ql.trim();
                if (!qt) return '<div class="h-1.5"></div>';
                const formatted = formatInlineHtml(ql, charMatcher, searchRegex);
                if (!headerStyled) {
                  headerStyled = true;
                  return `<div class="${headerClass} mb-1">${formatted}</div>`;
                }
                return `<div class="leading-relaxed">${formatted}</div>`;
              })
              .join('');
            chunks.push(`<div class="${boxClass}">${bodyHtml}</div>`);
          } else {
            const bodyHtml = quoteLines
              .map((ql) => {
                if (!ql.trim()) return '<div class="h-1.5"></div>';
                return `<div>${formatInlineHtml(ql, charMatcher, searchRegex)}</div>`;
              })
              .join('');
            chunks.push(
              `<blockquote class="my-3 rounded-r-xl border-l-2 border-sky-400/45 bg-white/[0.03] py-2 pr-3 pl-3.5 text-slate-300 italic">${bodyHtml}</blockquote>`,
            );
          }
          continue;
        }

        // Multi-line HUD status block (e.g. ⛰️ [THÁI SƠ LINH GIỚI · TU TIÊN VRMMO HUD]) -> collapsible closed by default
        const looksLikeHudHeader = HUD_BLOCK_HEADER_RE.test(trimmed);
        let looksLikeUnheadedHud = false;
        if (!looksLikeHudHeader && HUD_BODY_LINE_RE.test(trimmed) && !HUD_DIVIDER_LINE_RE.test(trimmed)) {
          let nonDividerBodyHits = 1;
          let lookahead = i + 1;
          while (lookahead < lines.length && lookahead <= i + 6) {
            const lt = lines[lookahead].trim();
            if (!lt || HUD_DIVIDER_LINE_RE.test(lt)) {
              lookahead += 1;
              continue;
            }
            if (isHudClusterLine(lines[lookahead])) {
              nonDividerBodyHits += 1;
              lookahead += 1;
              if (nonDividerBodyHits >= 3) {
                looksLikeUnheadedHud = true;
                break;
              }
            } else {
              break;
            }
          }
        }

        if (looksLikeHudHeader || looksLikeUnheadedHud) {
          const hudLines: string[] = [lines[i]];
          let j = i + 1;
          while (j < lines.length) {
            const nextLine = lines[j];
            const nextTrimmed = nextLine.trim();
            if (!nextTrimmed) {
              let probe = j + 1;
              while (probe < lines.length && !lines[probe].trim()) probe += 1;
              if (probe < lines.length && isHudClusterLine(lines[probe])) {
                j += 1;
                continue;
              }
              break;
            }
            if (isHudClusterLine(nextLine)) {
              hudLines.push(nextLine);
              j += 1;
              continue;
            }
            break;
          }
          const meaningfulHudLines = hudLines.filter(
            (ln) => ln.trim().length > 0 && !HUD_DIVIDER_LINE_RE.test(ln.trim()),
          );
          if (meaningfulHudLines.length >= 2) {
            chunks.push(renderCollapsibleHudHtml(hudLines));
            i = j;
            continue;
          }
        }

        // Standalone System Notification line without `>` prefix
        if (SYSTEM_NOTICE_LINE_RE.test(trimmed)) {
          const { boxClass, headerClass } = getSystemBoxTone(trimmed);
          const formatted = formatInlineHtml(trimmed, charMatcher, searchRegex);
          chunks.push(
            `<div class="${boxClass}"><div class="${headerClass}">${formatted}</div></div>`,
          );
          i += 1;
          continue;
        }

        // Markdown table (| a | b |)
        if (trimmed.startsWith('|') && trimmed.endsWith('|') && trimmed.length > 2) {
          const tableLines: string[] = [];
          while (
            i < lines.length &&
            lines[i].trim().startsWith('|') &&
            lines[i].trim().endsWith('|')
          ) {
            tableLines.push(lines[i].trim());
            i += 1;
          }
          if (tableLines.length >= 2) {
            const rowsHtml: string[] = [];
            let isFirstRow = true;
            for (const rowLine of tableLines) {
              if (/^\|[\s:|\-]+\|$/.test(rowLine)) continue;
              const cells = rowLine
                .slice(1, -1)
                .split('|')
                .map((c) => c.trim());
              const cellTag = isFirstRow ? 'th' : 'td';
              const cellCls = isFirstRow
                ? 'border-b border-white/[0.10] bg-white/[0.04] px-3 py-2 font-semibold text-sky-200'
                : 'border-b border-white/[0.05] px-3 py-1.5 text-slate-200';
              rowsHtml.push(
                `<tr>${cells
                  .map(
                    (cell) =>
                      `<${cellTag} class="${cellCls}">${formatInlineHtml(cell, charMatcher, searchRegex)}</${cellTag}>`,
                  )
                  .join('')}</tr>`,
              );
              isFirstRow = false;
            }
            chunks.push(
              `<div class="my-3 overflow-x-auto rounded-xl border border-white/[0.09] bg-[#0d1526]/90"><table class="w-full border-collapse text-left text-[13px]"><tbody>${rowsHtml.join('')}</tbody></table></div>`,
            );
            continue;
          }
          // Single pipe line fallback
          chunks.push(
            `<p class="mb-3 last:mb-0">${formatInlineHtml(trimmed, charMatcher, searchRegex)}</p>`,
          );
          continue;
        }

        // Box-drawing HUD frame lines (╔═══╗ / ┌───┐ / ║ ... ║)
        if (BOX_DRAWING_LINE_RE.test(trimmed)) {
          const boxLines: string[] = [];
          while (
            i < lines.length &&
            (BOX_DRAWING_LINE_RE.test(lines[i].trim()) ||
              /^\s*[║│]/.test(lines[i]))
          ) {
            const stripped = lines[i].replace(/^\s*[║│]\s?/, '').replace(/\s?[║│]\s*$/, '');
            if (!/^[╔╠╚┌├└═─╗╣╝┐┤┘\s]+$/.test(stripped)) {
              boxLines.push(stripped);
            }
            i += 1;
          }
          if (boxLines.length > 0) {
            const innerHtml = boxLines
              .map(
                (bl) =>
                  `<div class="leading-relaxed">${formatInlineHtml(bl, charMatcher, searchRegex)}</div>`,
              )
              .join('');
            chunks.push(
              `<div class="my-3 rounded-xl border border-sky-400/24 bg-[#0d1628]/90 px-3.5 py-2.5 text-[13.5px] text-slate-200">${innerHtml}</div>`,
            );
          }
          continue;
        }

        // Headings (# .. ####)
        const headingMatch = HEADING_RE.exec(line);
        if (headingMatch) {
          const level = headingMatch[1].length;
          const content = formatInlineHtml(headingMatch[2].trim(), charMatcher, searchRegex);
          if (level <= 2) {
            chunks.push(
              `<h3 class="mt-4 mb-2 text-[17px] font-bold tracking-tight text-sky-200">${content}</h3>`,
            );
          } else {
            chunks.push(
              `<h4 class="mt-3.5 mb-1.5 text-[15.5px] font-bold text-slate-100">${content}</h4>`,
            );
          }
          i += 1;
          continue;
        }

        // Unordered list
        if (UNORDERED_LIST_RE.test(line)) {
          const items: string[] = [];
          while (i < lines.length) {
            const m = UNORDERED_LIST_RE.exec(lines[i]);
            if (!m) break;
            items.push(
              `<li class="pl-0.5">${formatInlineHtml(m[1], charMatcher, searchRegex)}</li>`,
            );
            i += 1;
          }
          chunks.push(
            `<ul class="my-2.5 list-disc space-y-1.5 pl-5 marker:text-sky-400/75">${items.join('')}</ul>`,
          );
          continue;
        }

        // Ordered list
        if (ORDERED_LIST_RE.test(line)) {
          const items: string[] = [];
          while (i < lines.length) {
            const m = ORDERED_LIST_RE.exec(lines[i]);
            if (!m) break;
            items.push(
              `<li class="pl-0.5">${formatInlineHtml(m[2], charMatcher, searchRegex)}</li>`,
            );
            i += 1;
          }
          chunks.push(
            `<ol class="my-2.5 list-decimal space-y-1.5 pl-5 marker:text-sky-400/75">${items.join('')}</ol>`,
          );
          continue;
        }

        // Standard story paragraph line
        chunks.push(
          `<p class="mb-3 last:mb-0">${formatInlineHtml(line, charMatcher, searchRegex)}</p>`,
        );
        i += 1;
      }

      return chunks.join('');
    };

    let compiledHtml = compileLinesToHtml(normalizedForBlocks.split(/\r?\n/), true);
    if (protectedCardBlocks.blocks.length > 0) {
      const sanitizedProtectedBlocks = protectedCardBlocks.blocks.map((blk) => {
        if (/^<script\b/i.test(blk.trim())) return '';
        return compileLkpDisplayHtml(blk, query, false, [], charMatcher).html;
      });
      compiledHtml = compiledHtml
        .replace(
          /<p\b[^>]*>\s*\uE003ARKHTMLBLK(\d+)\uE004\s*<\/p>/g,
          (_m, idxStr: string) => sanitizedProtectedBlocks[Number(idxStr)] ?? '',
        )
        .replace(
          ARK_RAW_HTML_TOKEN_RE,
          (_m, idxStr: string) => sanitizedProtectedBlocks[Number(idxStr)] ?? '',
        );
    }
    if (turnSummaryCardBlocks.length > 0) {
      compiledHtml = compiledHtml
        .replace(
          /<p\b[^>]*>\s*\uE007ARKSUMMARY_(\d+)\uE008\s*<\/p>/g,
          (_m, idxStr: string) => turnSummaryCardBlocks[Number(idxStr)] ?? '',
        )
        .replace(
          /\uE007ARKSUMMARY_(\d+)\uE008/g,
          (_m, idxStr: string) => turnSummaryCardBlocks[Number(idxStr)] ?? '',
        );
    }
    compiled = compiledHtml;
  }

  if (useCache) {
    if (storyHtmlCache.size >= MAX_STORY_HTML_CACHE) {
      const oldestKey = storyHtmlCache.keys().next().value;
      if (oldestKey !== undefined) storyHtmlCache.delete(oldestKey);
    }
    storyHtmlCache.set(cacheKey, compiled);
  }

  return compiled;
}

function splitStoryTextForMiddleSlot(text: string): [string, string] {
  const lines = text.split(/\r?\n/);
  if (lines.length < 4) return [text, ''];
  const targetChars = Math.floor(text.length * 0.5);
  let acc = 0;
  let inFence = false;
  let inMindBlock = false;
  let inFateUiBlock = false;
  let inTripleColonBlock = false;
  let bestSplitIdx = -1;
  let bestDist = Infinity;

  for (let i = 0; i < lines.length - 1; i += 1) {
    const trimmed = lines[i].trim();
    if (trimmed.startsWith('```')) {
      inFence = !inFence;
    }
    if (/<(?:wave_mind|inner_thought)\b[^>]*>/i.test(trimmed)) {
      inMindBlock = true;
    }
    if (/<\/(?:wave_mind|inner_thought)\s*>/i.test(trimmed)) {
      inMindBlock = false;
    }
    if (/<fate_ui\b[^>]*>/i.test(trimmed)) {
      inFateUiBlock = true;
    }
    if (/<\/fate_ui\s*>/i.test(trimmed)) {
      inFateUiBlock = false;
    }
    if (/^:::[a-zA-Z0-9_-]+/.test(trimmed)) {
      inTripleColonBlock = true;
    }
    if (/^:::\s*$/.test(trimmed)) {
      inTripleColonBlock = false;
    }
    acc += lines[i].length + 1;
    if (inFence || inMindBlock || inFateUiBlock || inTripleColonBlock) continue;
    // Do not split inside consecutive blockquote lines
    if (/^\s*>/.test(lines[i]) && /^\s*>/.test(lines[i + 1])) continue;
    const dist = Math.abs(acc - targetChars);
    if (dist < bestDist) {
      bestDist = dist;
      bestSplitIdx = i + 1;
    }
  }

  if (bestSplitIdx <= 0 || bestSplitIdx >= lines.length) {
    return [text, ''];
  }
  return [
    lines.slice(0, bestSplitIdx).join('\n'),
    lines.slice(bestSplitIdx).join('\n'),
  ];
}

export function prewarmRestoredTurnParseCache(
  turn: Turn | null | undefined,
): void {
  if (!turn || typeof turn.assistant !== 'string' || !turn.assistant) return;
  try {
    const parsed = parseStoryTurnStream(turn.assistant, false);
    if (parsed.mainText) {
      const panels = extractCollapsibleSidePanels(parsed.mainText, false);
      if (panels.proseText) {
        compileStoryTextToHtml(panels.proseText, { useCache: true });
      }
    }
    if (turn.user) {
      compileStoryTextToHtml(turn.user, { useCache: true });
    }
  } catch {
    // Ignore parse prewarm errors on legacy turns
  }
}

export const TurnAttachedImageItem = memo(function TurnAttachedImageItem({
  source,
  index,
  total,
  pageNumber,
  keyHint,
  caption,
  onDownload,
  onRemoveOne,
  onClearAttached,
  onOpenLightbox,
}: {
  source: string;
  index: number;
  total: number;
  pageNumber: number;
  keyHint: string;
  caption?: string;
  onDownload: (src: string, filename: string) => void;
  onRemoveOne?: () => void;
  onClearAttached?: () => void;
  onOpenLightbox: (url: string, label: string) => void;
}) {
  const { resolvedUrl, isLoading } = useResolvedMediaUrl(source, {
    keyHint,
    pageIndex: pageNumber - 1,
    kind: 'attach',
    enabled: Boolean(source),
  });
  const isSingle = total === 1;
  const label =
    total > 1
      ? `${caption || `Ảnh đính kèm Trang ${pageNumber}`} (${index + 1}/${total})`
      : caption || `Ảnh đính kèm Trang ${pageNumber}`;
  const filename =
    total > 1
      ? `luot_${pageNumber}_anh_${index + 1}.png`
      : `luot_${pageNumber}.png`;

  if (isSingle) {
    return (
      <div className="space-y-2">
        <div className="relative inline-block max-w-full">
          {resolvedUrl ? (
            <button
              type="button"
              onClick={() => onOpenLightbox(resolvedUrl, label)}
              className="group relative block max-w-full overflow-hidden rounded-xl text-left focus:outline-none focus:ring-2 focus:ring-sky-400/50"
            >
              <img
                src={resolvedUrl}
                alt={label}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="max-h-64 w-auto max-w-full rounded-xl ring-1 ring-white/[0.10] object-contain transition-transform duration-200 group-hover:scale-[1.01]"
              />
            </button>
          ) : (
            <div className="flex h-36 w-full max-w-xs items-center justify-center gap-2 rounded-xl bg-[#0e1625]/80 px-4 text-xs text-slate-400 ring-1 ring-white/[0.08]">
              <Loader2 className="h-4 w-4 animate-spin text-sky-400" />
              <span>
                {isLoading
                  ? 'Đang tải lại ảnh đính kèm...'
                  : 'Đang khôi phục ảnh...'}
              </span>
            </div>
          )}
          {onRemoveOne && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRemoveOne();
              }}
              aria-label="Gỡ ảnh đính kèm này"
              title="Gỡ ảnh đính kèm này (giữ nguyên trang truyện)"
              className="absolute top-2 right-2 z-10 inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-950/90 text-rose-200 shadow-md ring-1 ring-rose-400/55 transition-colors hover:bg-rose-600 hover:text-white active:scale-95"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onDownload(source, filename)}
            className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg bg-white/[0.055] px-2.5 text-xs font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.08] transition-colors hover:bg-white/[0.10]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Tải ảnh về máy</span>
          </button>
          {onClearAttached && (
            <button
              type="button"
              onClick={onClearAttached}
              title="Xóa dữ liệu ảnh tạm của lượt này để giảm RAM/lưu trữ (giữ nguyên chữ & chú thích)"
              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg bg-rose-500/12 px-2.5 text-xs font-semibold text-rose-200 ring-1 ring-inset ring-rose-400/24 transition-colors hover:bg-rose-500/22"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Xóa ảnh tạm (nhẹ máy)</span>
            </button>
          )}
          {caption && (
            <span className="text-xs text-slate-400">Chú thích: {caption}</span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="group relative overflow-hidden rounded-xl bg-[#0e1625]/85 ring-1 ring-white/[0.10]">
      {resolvedUrl ? (
        <button
          type="button"
          onClick={() => onOpenLightbox(resolvedUrl, label)}
          className="block aspect-[4/3] w-full overflow-hidden bg-[#0a111f] focus:outline-none focus:ring-2 focus:ring-sky-400/50"
          title="Bấm để phóng to ảnh"
        >
          <img
            src={resolvedUrl}
            alt={label}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-[50%_18%] transition-transform duration-200 group-hover:scale-[1.03]"
          />
        </button>
      ) : (
        <div className="flex aspect-[4/3] w-full items-center justify-center gap-1.5 text-[11px] text-slate-400">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-400" />
          <span>{isLoading ? 'Đang tải...' : 'Khôi phục...'}</span>
        </div>
      )}
      <span className="pointer-events-none absolute top-1.5 left-1.5 rounded-md bg-slate-950/90 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-slate-100 ring-1 ring-white/15">
        {index + 1}/{total}
      </span>
      {onRemoveOne && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemoveOne();
          }}
          aria-label={`Gỡ ảnh đính kèm #${index + 1}`}
          title={`Gỡ ảnh #${index + 1} (giữ nguyên trang truyện)`}
          className="absolute top-1.5 right-1.5 z-10 inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-950/90 text-rose-200 shadow-md ring-1 ring-rose-400/55 transition-colors hover:bg-rose-600 hover:text-white active:scale-95"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
      <button
        type="button"
        onClick={() => onDownload(source, filename)}
        aria-label={`Tải ảnh ${index + 1} về máy`}
        title="Tải ảnh về máy"
        className="absolute right-1.5 bottom-1.5 inline-flex h-7 w-7 items-center justify-center rounded-lg bg-slate-950/90 text-slate-200 ring-1 ring-white/15 transition-colors hover:bg-sky-500/30 hover:text-white"
      >
        <Download className="h-3.5 w-3.5" />
      </button>
    </div>
  );
});

export interface ChatMessageProps {
  turn: Turn;
  safePage: number;
  totalTurns: number;
  storyCardSurfaceClass: string;
  zenMode: boolean;
  isEditingUser: boolean;
  isEditingAi: boolean;
  onStartEditUser: () => void;
  onCancelEditUser: () => void;
  onSaveEditUser: (draft: string) => void;
  onStartEditAi: () => void;
  onCancelEditAi: () => void;
  onSaveEditAi: (draft: string) => void;
  onDeleteTurn: (pageIndex: number) => void;
  currentTurnAttachedImages: string[];
  currentAttachKey: string;
  isGenerating: boolean;
  genPhase: 'idle' | 'connecting' | 'receiving';
  isStreamingCurrentPage: boolean;
  parsedAi: ParsedTurnStream;
  showRawTags: boolean;
  showPostMeta: boolean;
  trimmedQuery: string;
  knownCharacterKeys: Set<string>;
  mcNameKey: string;
  prevTurnFootballOvr?: number;
  onCharacterClick: (characterName: string) => void;
  isAutoStoryImageOn: boolean;
  onToggleQuickAutoStoryImage: () => void;
  storyImageEnabled: boolean;
  hasSeedreamConfigured: boolean;
  isGeneratingImage: boolean;
  isGeneratingCurrentPageImage: boolean;
  generatingImageProgress?: StoryImageGenerationProgress | null;
  hasAnyCurrentTurnStoryImage: boolean;
  configuredBeatCount: number;
  activeTargetSummary: string;
  verifyingStoryBeatKey: string | null;
  currentTurnBeatMap: Partial<Record<StoryImagePosition, StoryImageItem>>;
  onTriggerGenerateStoryImageCurrentPage: () => void;
  onGenerateStoryImage: (pageIndex: number, position?: StoryImagePosition) => void;
  onVerifyStoryBeatImage?: (pageIndex: number, position: StoryImagePosition) => void;
  onToggleStoryBeatApplyComparison?: (
    pageIndex: number,
    position: StoryImagePosition,
    enabled: boolean,
  ) => void;
  onClearTurnStoryImage: (pageIndex: number, position?: StoryImagePosition) => void;
  onCancelStoryImage: () => void;
  onDownloadImage: (src: string, filename: string) => void;
  onRemoveTurnAttachedImage?: (pageIndex: number, imgIdx: number) => void;
  onClearTurnAttachedImages?: (pageIndex: number) => void;
  onOpenLightbox: (src: string, label: string) => void;
  isDraftExpanded: boolean;
  onToggleDraftExpanded: () => void;
  aiArticleRef: React.RefObject<HTMLElement | null>;
  draftPreviewRef: React.RefObject<HTMLDivElement | null>;
  onContinueCurrent?: () => void;
  onCardUpdateMessage?: (nextAssistant: string) => void;
  isSillyTavernCard?: boolean;
}

function areBeatMapsEqual(
  a: Partial<Record<StoryImagePosition, StoryImageItem>>,
  b: Partial<Record<StoryImagePosition, StoryImageItem>>,
): boolean {
  return (
    a.opening === b.opening &&
    a.middle === b.middle &&
    a.ending === b.ending
  );
}

function areStringArraysEqual(a: string[], b: string[]): boolean {
  if (a === b) return true;
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function areChatMessagePropsEqual(
  prev: ChatMessageProps,
  next: ChatMessageProps,
): boolean {
  return (
    prev.turn === next.turn &&
    prev.safePage === next.safePage &&
    prev.totalTurns === next.totalTurns &&
    prev.storyCardSurfaceClass === next.storyCardSurfaceClass &&
    prev.zenMode === next.zenMode &&
    prev.isEditingUser === next.isEditingUser &&
    prev.isEditingAi === next.isEditingAi &&
    prev.isGenerating === next.isGenerating &&
    prev.genPhase === next.genPhase &&
    prev.isStreamingCurrentPage === next.isStreamingCurrentPage &&
    prev.parsedAi === next.parsedAi &&
    prev.showRawTags === next.showRawTags &&
    prev.showPostMeta === next.showPostMeta &&
    prev.trimmedQuery === next.trimmedQuery &&
    prev.knownCharacterKeys === next.knownCharacterKeys &&
    prev.mcNameKey === next.mcNameKey &&
    prev.prevTurnFootballOvr === next.prevTurnFootballOvr &&
    prev.isAutoStoryImageOn === next.isAutoStoryImageOn &&
    prev.storyImageEnabled === next.storyImageEnabled &&
    prev.hasSeedreamConfigured === next.hasSeedreamConfigured &&
    prev.isGeneratingImage === next.isGeneratingImage &&
    prev.isGeneratingCurrentPageImage === next.isGeneratingCurrentPageImage &&
    prev.generatingImageProgress === next.generatingImageProgress &&
    prev.hasAnyCurrentTurnStoryImage === next.hasAnyCurrentTurnStoryImage &&
    prev.configuredBeatCount === next.configuredBeatCount &&
    prev.activeTargetSummary === next.activeTargetSummary &&
    prev.verifyingStoryBeatKey === next.verifyingStoryBeatKey &&
    prev.isSillyTavernCard === next.isSillyTavernCard &&
    (!next.isStreamingCurrentPage || prev.isDraftExpanded === next.isDraftExpanded) &&
    prev.currentAttachKey === next.currentAttachKey &&
    areStringArraysEqual(
      prev.currentTurnAttachedImages,
      next.currentTurnAttachedImages,
    ) &&
    areBeatMapsEqual(prev.currentTurnBeatMap, next.currentTurnBeatMap)
  );
}

export const ChatMessage = memo(function ChatMessage({
  turn,
  safePage,
  totalTurns,
  storyCardSurfaceClass,
  zenMode,
  isEditingUser,
  isEditingAi,
  onStartEditUser,
  onCancelEditUser,
  onSaveEditUser,
  onStartEditAi,
  onCancelEditAi,
  onSaveEditAi,
  onDeleteTurn,
  currentTurnAttachedImages,
  currentAttachKey,
  isGenerating,
  genPhase,
  isStreamingCurrentPage,
  parsedAi,
  showRawTags,
  showPostMeta,
  trimmedQuery,
  knownCharacterKeys,
  mcNameKey,
  prevTurnFootballOvr,
  onCharacterClick,
  isAutoStoryImageOn,
  onToggleQuickAutoStoryImage,
  storyImageEnabled,
  hasSeedreamConfigured,
  isGeneratingImage,
  isGeneratingCurrentPageImage,
  generatingImageProgress,
  hasAnyCurrentTurnStoryImage,
  configuredBeatCount,
  activeTargetSummary,
  verifyingStoryBeatKey,
  currentTurnBeatMap,
  onTriggerGenerateStoryImageCurrentPage,
  onGenerateStoryImage,
  onVerifyStoryBeatImage,
  onToggleStoryBeatApplyComparison,
  onClearTurnStoryImage,
  onCancelStoryImage,
  onDownloadImage,
  onRemoveTurnAttachedImage,
  onClearTurnAttachedImages,
  onOpenLightbox,
  isDraftExpanded,
  onToggleDraftExpanded,
  aiArticleRef,
  draftPreviewRef,
  onContinueCurrent,
  onCardUpdateMessage,
  isSillyTavernCard = false,
}: ChatMessageProps) {
  // Keep turn-editing drafts & collapsible panel states strictly local inside ChatMessage
  // so tapping [Thế giới song song], [Xem nháp], or mobile actions never re-renders ChatView or App
  const [editingUserDraft, setEditingUserDraft] = useState(turn.user || '');
  const [editingAiDraft, setEditingAiDraft] = useState(turn.assistant || '');
  const [parallelWorldOpen, setParallelWorldOpen] = useState(false);
  const [userActionsOpen, setUserActionsOpen] = useState(false);
  const [aiActionsOpen, setAiActionsOpen] = useState(false);
  const [localDraftExpanded, setLocalDraftExpanded] = useState(
    isStreamingCurrentPage ? isDraftExpanded : false,
  );

  useEffect(() => {
    if (isStreamingCurrentPage) {
      setLocalDraftExpanded(isDraftExpanded);
    }
  }, [isDraftExpanded, isStreamingCurrentPage]);

  useEffect(() => {
    setParallelWorldOpen(false);
    setUserActionsOpen(false);
    setAiActionsOpen(false);
    if (!isStreamingCurrentPage) {
      setLocalDraftExpanded(false);
    }
  }, [turn.id, isStreamingCurrentPage]);

  useEffect(() => {
    if (isEditingUser) {
      setEditingUserDraft(turn.user || '');
      setUserActionsOpen(false);
    }
  }, [isEditingUser, turn.id, turn.user]);

  useEffect(() => {
    if (isEditingAi) {
      setEditingAiDraft(turn.assistant || '');
      setAiActionsOpen(false);
    }
  }, [isEditingAi, turn.id, turn.assistant]);

  useEffect(() => {
    ensureSmartThemeRootVars();
  }, []);

  const stRegexVersion = useSyncExternalStore(
    subscribeSillyTavernRegexRules,
    getSillyTavernRegexVersion,
    getSillyTavernRegexVersion,
  );
  const tavernVarsVersion = useSyncExternalStore(
    subscribeTavernHelperVars,
    getTavernHelperVarsVersion,
    getTavernHelperVarsVersion,
  );
  const [cardVarRefreshTick, setCardVarRefreshTick] = useState(0);

  const hasVarDependentCardContent = useMemo(() => {
    const raw = `${parsedAi.mainText || ''}\n${turn.assistant || ''}`;
    if (
      /\{\{\s*(?:(?:get|set|add)(?:global)?var\s*::|random\s*:)/i.test(raw)
    ) {
      return true;
    }
    return hasActiveVarDependentDisplayRegexRules();
  }, [parsedAi.mainText, turn.assistant, stRegexVersion]);

  const effectiveVarsVersion = hasVarDependentCardContent ? tavernVarsVersion + cardVarRefreshTick : 0;

  const regexFilteredMainText = useMemo(() => {
    if (showRawTags) return parsedAi.mainText;
    const baseText = hasVarDependentCardContent
      ? substituteDisplayCardMacros(parsedAi.mainText, readStoredTavernHelperVars())
      : parsedAi.mainText;
    const regexApplied = applySillyTavernRegexRules(baseText, 'display');
    const resolved = hasVarDependentCardContent
      ? substituteDisplayCardMacros(regexApplied, readStoredTavernHelperVars())
      : regexApplied;
    return sanitizeLeakedDisplayMarkers(resolved);
  }, [parsedAi.mainText, showRawTags, stRegexVersion, hasVarDependentCardContent, effectiveVarsVersion]);

  const charMatcher = useMemo(
    () => buildCharacterMatcher(knownCharacterKeys, mcNameKey),
    [knownCharacterKeys, mcNameKey],
  );

  const interactiveCardIframeHtml = useMemo<string | null>(() => {
    if (showRawTags || isEditingAi || isStreamingCurrentPage) return null;

    // When an active Character Card has scoped regexRules, run display regexes on the full raw
    // turn.assistant FIRST (before parseStoryTurnStream strips/moves card-owned XML/tag blocks)
    // so markers alongside `<div data-fv="hud"></div>` always get transformed into startup HTML.
    if (turn.assistant && getActiveCardRegexRules().length > 0) {
      const rawVarSub = hasVarDependentCardContent
        ? substituteDisplayCardMacros(turn.assistant, readStoredTavernHelperVars())
        : turn.assistant;
      const rawRegexApplied = applySillyTavernRegexRules(rawVarSub, 'display');
      const rawFinal = hasVarDependentCardContent
        ? substituteDisplayCardMacros(rawRegexApplied, readStoredTavernHelperVars())
        : rawRegexApplied;
      if (hasInteractiveCardMarkup(rawFinal, isSillyTavernCard)) {
        return prepareInteractiveCardHtmlForIframe(rawFinal);
      }
    }

    if (hasInteractiveCardMarkup(regexFilteredMainText, isSillyTavernCard)) {
      return prepareInteractiveCardHtmlForIframe(regexFilteredMainText);
    }
    if (turn.assistant) {
      const varSub = hasVarDependentCardContent
        ? substituteDisplayCardMacros(turn.assistant, readStoredTavernHelperVars())
        : turn.assistant;
      const regexFallback = applySillyTavernRegexRules(varSub, 'display');
      const finalFallback = hasVarDependentCardContent
        ? substituteDisplayCardMacros(regexFallback, readStoredTavernHelperVars())
        : regexFallback;
      if (hasInteractiveCardMarkup(finalFallback, isSillyTavernCard)) {
        return prepareInteractiveCardHtmlForIframe(finalFallback);
      }
    }
    return null;
  }, [
    showRawTags,
    isEditingAi,
    isStreamingCurrentPage,
    regexFilteredMainText,
    turn.assistant,
    hasVarDependentCardContent,
    effectiveVarsVersion,
    stRegexVersion,
    isSillyTavernCard,
  ]);

  useEffect(() => {
    const content = regexFilteredMainText || turn.assistant || '';
    console.log('[CardRender]', {
      hasIframe: Boolean(interactiveCardIframeHtml),
      rawSnippet: content.slice(0, 300),
    });
  }, [interactiveCardIframeHtml, regexFilteredMainText, turn.assistant]);

  // Detect Kính Giới V2.1 (lkp-*) HTML/CSS produced by SillyTavern Regex
  // Extract legacy [Thế giới song song] & ALL Ark Lite FateUI cards (WeChat, Bank, News, Dashboard, etc.)
  // BEFORE running ST Regex so quotes inside cards are never altered, while compiling prose through
  // Ark Lite's full block renderer (World HUDs, System Notices, Tables, Mind Cards, Clickable Characters)
  const lkpRendered = useMemo<
    (LkpCompiledDisplayResult & { legacyParallelWorldText: string }) | null
  >(() => {
    if (showRawTags || isEditingAi || interactiveCardIframeHtml) return null;
    let candidate = '';
    let preExtractedFateBlocks: LkpFateBlockList[] = [];
    let legacyParallelWorldText = '';
    if (turn.assistant && hasActiveLkpDisplayRegexRules()) {
      const fullClean = stripArkInternalTagsForLkp(turn.assistant);
      const legacyExtracted = extractCollapsibleSidePanels(fullClean, false);
      const extracted = extractFateUiPlaceholdersForLkp(
        legacyExtracted.proseText,
        0,
      );
      const fromFull = applySillyTavernRegexRules(
        extracted.textWithTokens,
        'display',
      );
      if (hasLkpHtmlMarkup(fromFull) || hasRichCardHtmlMarkup(fromFull)) {
        candidate = fromFull;
        preExtractedFateBlocks = extracted.fateBlocks;
        legacyParallelWorldText = legacyExtracted.parallelWorldText;
      }
    }
    if (
      !candidate &&
      (hasLkpHtmlMarkup(regexFilteredMainText) ||
        hasRichCardHtmlMarkup(regexFilteredMainText))
    ) {
      const legacyFromParsed = extractCollapsibleSidePanels(
        parsedAi.mainText || '',
        false,
      );
      const extractedFromParsed = extractFateUiPlaceholdersForLkp(
        legacyFromParsed.proseText,
        0,
      );
      if (extractedFromParsed.fateBlocks.length > 0) {
        const reFiltered = applySillyTavernRegexRules(
          extractedFromParsed.textWithTokens,
          'display',
        );
        if (hasLkpHtmlMarkup(reFiltered) || hasRichCardHtmlMarkup(reFiltered)) {
          candidate = reFiltered;
          preExtractedFateBlocks = extractedFromParsed.fateBlocks;
          legacyParallelWorldText = legacyFromParsed.parallelWorldText;
        }
      }
      if (!candidate) {
        const legacyFromFiltered = extractCollapsibleSidePanels(
          regexFilteredMainText,
          false,
        );
        candidate = legacyFromFiltered.proseText;
        legacyParallelWorldText = legacyFromFiltered.parallelWorldText;
      }
    }
    if (!candidate) return null;
    const compiled = compileLkpDisplayHtml(
      candidate,
      trimmedQuery,
      !isStreamingCurrentPage,
      preExtractedFateBlocks,
      charMatcher,
      isSillyTavernCard,
    );
    return {
      ...compiled,
      legacyParallelWorldText,
    };
  }, [
    showRawTags,
    isEditingAi,
    regexFilteredMainText,
    parsedAi.mainText,
    turn.assistant,
    stRegexVersion,
    trimmedQuery,
    charMatcher,
    isStreamingCurrentPage,
    interactiveCardIframeHtml,
    isSillyTavernCard,
  ]);

  const lkpRootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key !== 'Escape' || !lkpRootRef.current) return;
      const overlays = lkpRootRef.current.querySelectorAll<HTMLElement>(
        '[role="dialog"], .modal, .overlay, .popup, .dialog, [class*="modal"], [class*="overlay"]',
      );
      overlays.forEach((ov) => {
        ov.style.setProperty('display', 'none', 'important');
        ov.setAttribute('aria-hidden', 'true');
      });
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
  const [lkpFatePortals, setLkpFatePortals] = useState<{
    html: string;
    slots: Array<{ index: number; el: HTMLElement }>;
  }>({ html: '', slots: [] });

  useLayoutEffect(() => {
    if (
      !lkpRendered ||
      lkpRendered.fateBlocks.length === 0 ||
      !lkpRootRef.current
    ) {
      setLkpFatePortals((prev) =>
        prev.slots.length === 0 && prev.html === ''
          ? prev
          : { html: '', slots: [] },
      );
      return;
    }
    const slotEls = Array.from(
      lkpRootRef.current.querySelectorAll<HTMLElement>('[data-ark-fate-slot]'),
    );
    const slots: Array<{ index: number; el: HTMLElement }> = [];
    for (const el of slotEls) {
      const idx = Number(el.getAttribute('data-ark-fate-slot'));
      if (
        Number.isInteger(idx) &&
        idx >= 0 &&
        idx < lkpRendered.fateBlocks.length
      ) {
        slots.push({ index: idx, el });
      }
    }
    setLkpFatePortals({ html: lkpRendered.html, slots });
  }, [lkpRendered]);

  useEffect(() => {
    if (!lkpRendered || !aiArticleRef.current) return;
    const storedMode = readStoredLkpChoiceMode();
    const wraps = aiArticleRef.current.querySelectorAll<HTMLElement>('.lkp-ch-wrap');
    wraps.forEach((wrap) => {
      const modeBtns = wrap.querySelectorAll<HTMLButtonElement>('button[data-lkp-cmode]');
      const shouldUpdateLabel = modeBtns.length === 1 && storedMode === 'fill';
      applyLkpChoiceModeToWrap(wrap, storedMode, shouldUpdateLabel);
    });
  }, [lkpRendered, aiArticleRef]);

  const regexFilteredMetaText = useMemo(
    () =>
      showRawTags
        ? parsedAi.metaText
        : applySillyTavernRegexRules(parsedAi.metaText, 'display'),
    [parsedAi.metaText, showRawTags, stRegexVersion],
  );

  const sidePanels = useMemo(
    () =>
      lkpRendered
        ? {
            proseText: '',
            parallelWorldText: lkpRendered.legacyParallelWorldText,
          }
        : extractCollapsibleSidePanels(regexFilteredMainText, showRawTags),
    [lkpRendered, regexFilteredMainText, showRawTags],
  );

  const handleDelegatedProseClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      // 1. Kính Giới V2.1 mode toggle button (button[data-lkp-cmode]: Gửi thẳng <-> Điền ô)
      const cmodeBtn = target.closest?.('button[data-lkp-cmode]') as
        | HTMLButtonElement
        | null;
      if (cmodeBtn) {
        e.preventDefault();
        e.stopPropagation();
        const wrap = cmodeBtn.closest('.lkp-ch-wrap') as HTMLElement | null;
        const modeBtns = wrap
          ? Array.from(
              wrap.querySelectorAll<HTMLButtonElement>('button[data-lkp-cmode]'),
            )
          : [cmodeBtn];
        let nextMode: LkpChoiceMode;
        if (modeBtns.length >= 2) {
          nextMode = isLkpFillModeString(
            `${cmodeBtn.dataset.lkpCmode || ''} ${cmodeBtn.textContent || ''}`,
          )
            ? 'fill'
            : 'send';
        } else {
          const current = resolveLkpChoiceModeFromWrap(wrap);
          nextMode = current === 'send' ? 'fill' : 'send';
        }
        writeStoredLkpChoiceMode(nextMode);
        if (wrap) {
          applyLkpChoiceModeToWrap(wrap, nextMode, true);
        } else {
          cmodeBtn.dataset.lkpCmode = nextMode;
          cmodeBtn.setAttribute('data-lkp-mode', nextMode);
          cmodeBtn.setAttribute('aria-pressed', nextMode === 'send' ? 'true' : 'false');
          cmodeBtn.textContent = nextMode === 'send' ? 'Gửi thẳng' : 'Điền ô';
        }
        return;
      }

      // 2. Kính Giới V2.1 action choice button (button[data-lkp-send])
      const sendBtn = target.closest?.('button[data-lkp-send]') as
        | HTMLButtonElement
        | null;
      if (sendBtn) {
        e.preventDefault();
        e.stopPropagation();
        const rawAttr = (sendBtn.getAttribute('data-lkp-send') || '').trim();
        const fallbackText = (
          sendBtn.querySelector('.lkp-ch-txt, .lkp-ch-t, .lkp-ch-body')
            ?.textContent ||
          sendBtn.textContent ||
          ''
        ).trim();
        const choiceText =
          rawAttr && rawAttr !== '1' && rawAttr.toLowerCase() !== 'true'
            ? rawAttr
            : fallbackText;
        if (!choiceText) return;

        const wrap = sendBtn.closest('.lkp-ch-wrap') as HTMLElement | null;
        const mode = resolveLkpChoiceModeFromWrap(wrap);

        sendBtn.setAttribute('data-lkp-done', '1');
        sendBtn.setAttribute('aria-pressed', 'true');

        dispatchLkpChoiceAction(choiceText, isGenerating ? 'fill' : mode);
        return;
      }

      // 3. Ark Lite clickable character highlight button
      const charBtn = target.closest?.('button[data-ark-char]') as
        | HTMLElement
        | null;
      const charName = charBtn?.dataset?.arkChar;
      if (charName) {
        e.stopPropagation();
        onCharacterClick(charName);
        return;
      }

      // 4. SillyTavern Character Card interactive buttons & Character Creator forms + anti-stuck modal close
      if (
        isSillyTavernCard &&
        target.closest?.('summary, label, input:not([type="button"]):not([type="submit"]), select, textarea, a[href]')
      ) {
        return;
      }

      const cardBtn = target.closest?.(
        'button, [role="button"], input[type="button"], .close, .modal-close, [data-close], [data-dismiss], [data-tab], [data-modal], [data-popup], [data-open]',
      ) as HTMLElement | null;
      if (cardBtn && lkpRootRef.current?.contains(cardBtn)) {
        const hasInlineToggleAttr =
          cardBtn.hasAttribute('aria-expanded') ||
          cardBtn.hasAttribute('aria-controls') ||
          cardBtn.hasAttribute('data-toggle') ||
          cardBtn.hasAttribute('data-tab') ||
          cardBtn.hasAttribute('data-modal') ||
          cardBtn.hasAttribute('data-popup') ||
          cardBtn.hasAttribute('data-open') ||
          cardBtn.getAttribute('role') === 'tab';

        if (
          isSillyTavernCard &&
          hasInlineToggleAttr &&
          !cardBtn.hasAttribute('data-send') &&
          !cardBtn.hasAttribute('data-choice') &&
          !cardBtn.hasAttribute('data-ark-click-text') &&
          !cardBtn.hasAttribute('data-submit')
        ) {
          e.preventDefault();
          e.stopPropagation();
          const targetKey = (
            cardBtn.getAttribute('data-target') ||
            cardBtn.getAttribute('data-modal') ||
            cardBtn.getAttribute('data-popup') ||
            cardBtn.getAttribute('data-open') ||
            cardBtn.getAttribute('data-tab') ||
            cardBtn.getAttribute('aria-controls') ||
            ''
          ).trim();
          if (targetKey && lkpRootRef.current) {
            const rawId = targetKey.replace(/^[#.]/, '');
            const escIdent =
              typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
                ? CSS.escape(rawId)
                : rawId.replace(/[^a-zA-Z0-9_-]/g, '\\$&');
            const escAttr = rawId.replace(/["\\]/g, '\\$&');
            let targetPanel: HTMLElement | null = null;
            try {
              targetPanel = lkpRootRef.current.querySelector<HTMLElement>(
                `#${escIdent}, .${escIdent}, [data-tab-panel="${escAttr}"], [data-panel="${escAttr}"], [data-modal-id="${escAttr}"]`,
              );
            } catch {
              targetPanel = null;
            }
            if (targetPanel) {
              const isHidden =
                targetPanel.hasAttribute('hidden') ||
                window.getComputedStyle(targetPanel).display === 'none';
              if (isHidden) {
                targetPanel.removeAttribute('hidden');
                targetPanel.classList.add('active', 'open', 'show');
                targetPanel.style.removeProperty('display');
                if (window.getComputedStyle(targetPanel).display === 'none') {
                  targetPanel.style.setProperty('display', 'block', 'important');
                }
                targetPanel.setAttribute('aria-hidden', 'false');
              } else {
                targetPanel.classList.remove('active', 'open', 'show');
                targetPanel.style.setProperty('display', 'none', 'important');
                targetPanel.setAttribute('aria-hidden', 'true');
              }
            }
          }
          return;
        }

        e.preventDefault();
        e.stopPropagation();

        const btnLabel = (
          cardBtn.getAttribute('data-ark-click-text') ||
          cardBtn.getAttribute('data-send') ||
          cardBtn.getAttribute('data-choice') ||
          cardBtn.getAttribute('aria-label') ||
          (cardBtn instanceof HTMLInputElement ? cardBtn.value : cardBtn.textContent) ||
          ''
        ).trim();

        const findEnclosingCardOverlay = (el: HTMLElement): HTMLElement | null => {
          let cur: HTMLElement | null = el.parentElement;
          while (cur && cur !== lkpRootRef.current) {
            const cls = typeof cur.className === 'string' ? cur.className : '';
            const role = cur.getAttribute('role') || '';
            let pos = '';
            try {
              pos = window.getComputedStyle(cur).position;
            } catch {
              pos = '';
            }
            if (
              role === 'dialog' ||
              /\b(?:modal|overlay|backdrop|popup|dialog|drawer)\b/i.test(cls) ||
              pos === 'fixed'
            ) {
              return cur;
            }
            cur = cur.parentElement;
          }
          return null;
        };

        const hideOverlaySafely = (overlay: HTMLElement | null) => {
          if (!overlay) return;
          overlay.style.setProperty('display', 'none', 'important');
          overlay.style.setProperty('pointer-events', 'none', 'important');
          overlay.classList.remove('show', 'open', 'active', 'visible', 'is-open');
          overlay.setAttribute('aria-hidden', 'true');
        };

        const enclosingOverlay = findEnclosingCardOverlay(cardBtn);
        const isCloseOrBackButton =
          cardBtn.classList.contains('close') ||
          cardBtn.classList.contains('modal-close') ||
          cardBtn.hasAttribute('data-close') ||
          cardBtn.hasAttribute('data-dismiss') ||
          /^(?:x|×|✕|close|cancel|back|hủy|đóng|quay\s*lại(?:\s*chỉnh\s*sửa)?)$/i.test(
            btnLabel,
          );

        if (isCloseOrBackButton) {
          hideOverlaySafely(enclosingOverlay);
          return;
        }

        const formOrScope =
          (cardBtn.closest('form') as HTMLElement | null) ||
          (cardBtn.closest(
            'fieldset, section, article, div',
          ) as HTMLElement | null) ||
          lkpRootRef.current;

        const rootHasFormControls = Boolean(
          lkpRootRef.current.querySelector('input:not([type="button"]), select, textarea'),
        );
        const scopeForSubmit =
          cardBtn.closest('form') ||
          (formOrScope.querySelector('input:not([type="button"]), select, textarea')
            ? formOrScope
            : lkpRootRef.current);

        const isExplicitSubmit =
          cardBtn.hasAttribute('data-ark-submit') ||
          cardBtn.hasAttribute('data-submit') ||
          cardBtn.hasAttribute('data-confirm') ||
          /khởi\s*đầu\s*với\s*thiết\s*lập\s*này|xác\s*nhận\s*(?:khởi\s*tạo|bắt\s*đầu|thiết\s*lập)|bắt\s*đầu\s*(?:chơi|ngay|câu\s*chuyện)|hoàn\s*tất\s*(?:tạo|khởi\s*tạo)/i.test(
            btnLabel,
          ) ||
          (rootHasFormControls &&
            /^(?:xác\s*nhận|bắt\s*đầu|khởi\s*tạo|tạo\s*(?:nhân\s*vật|hồ\s*sơ|thế\s*giới)|hoàn\s*tất|áp\s*dụng|gửi|confirm|start|submit|create|begin|play|apply|ok)$/i.test(
              btnLabel,
            ));

        if (isExplicitSubmit) {
          hideOverlaySafely(enclosingOverlay);
          const summary = rootHasFormControls
            ? collectCardCreatorSubmissionSummary(scopeForSubmit as HTMLElement)
            : '';
          const payloadText = summary || btnLabel;
          if (!payloadText) return;
          cardBtn.setAttribute('data-lkp-done', '1');
          cardBtn.setAttribute('aria-pressed', 'true');
          dispatchLkpChoiceAction(payloadText, isGenerating ? 'fill' : 'send');
          return;
        }

        const hasExplicitSendAttr =
          cardBtn.hasAttribute('data-ark-click-text') ||
          cardBtn.hasAttribute('data-send') ||
          cardBtn.hasAttribute('data-choice');

        // Inside a Character Creator card with form inputs, non-submit option buttons toggle selection
        if (rootHasFormControls && !hasExplicitSendAttr) {
          const siblingGroup = cardBtn.parentElement;
          const allowMulti = cardBtn.dataset.multi === 'true' ||
            siblingGroup?.getAttribute('data-multi') === 'true';
          if (siblingGroup && !allowMulti) {
            const siblings = Array.from(
              siblingGroup.querySelectorAll<HTMLElement>(':scope > button, :scope > [role="button"]'),
            );
            siblings.forEach((sib) => {
              if (sib !== cardBtn) {
                sib.classList.remove('active', 'is-active', 'selected');
                sib.setAttribute('aria-pressed', 'false');
              }
            });
          }
          const wasActive =
            cardBtn.classList.contains('active') ||
            cardBtn.classList.contains('selected') ||
            cardBtn.getAttribute('aria-pressed') === 'true';
          if (allowMulti && wasActive) {
            cardBtn.classList.remove('active', 'is-active', 'selected');
            cardBtn.setAttribute('aria-pressed', 'false');
          } else {
            cardBtn.classList.add('active', 'selected');
            cardBtn.setAttribute('aria-pressed', 'true');
          }

          // Sync value into target input if specified via data-target
          const targetSelectorOrId = cardBtn.dataset.target;
          if (targetSelectorOrId && lkpRootRef.current) {
            const targetInput =
              lkpRootRef.current.querySelector<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(
                `#${targetSelectorOrId.replace(/["\\]/g, '\\$&')}, [name="${targetSelectorOrId.replace(/["\\]/g, '\\$&')}"]`,
              );
            if (targetInput) {
              targetInput.value = cardBtn.dataset.value || btnLabel;
              targetInput.dispatchEvent(new Event('input', { bubbles: true }));
              targetInput.dispatchEvent(new Event('change', { bubbles: true }));
            }
          }
          return;
        }

        // Ignore pure accordion/collapse toggles without send payload
        if (hasInlineToggleAttr) {
          return;
        }

        if (btnLabel) {
          cardBtn.setAttribute('data-lkp-done', '1');
          cardBtn.setAttribute('aria-pressed', 'true');
          dispatchLkpChoiceAction(btnLabel, isGenerating ? 'fill' : 'send');
        }
      }
    },
    [onCharacterClick, isGenerating, isSillyTavernCard],
  );

  // Memoize story beat slots so beat image cards never re-create unnecessarily
  const beatSlots = useMemo(() => {
    const renderBeatSlot = (pos: StoryImagePosition) => {
      const item = currentTurnBeatMap[pos];
      if (!item) return undefined;
      return (
        <StoryBeatImageCard
          key={`${turn.id}_${pos}`}
          item={item}
          turnId={turn.id}
          pageIndex={safePage}
          storyImageEnabled={storyImageEnabled}
          isAnyGenerating={isGeneratingImage}
          isVerifyingReference={verifyingStoryBeatKey === `${turn.id}_${pos}`}
          onRegenerate={(p) => onGenerateStoryImage(safePage, p)}
          onVerifyReference={
            onVerifyStoryBeatImage
              ? (p) => onVerifyStoryBeatImage(safePage, p)
              : undefined
          }
          onToggleApplyComparison={
            onToggleStoryBeatApplyComparison
              ? (p, enabled) =>
                  onToggleStoryBeatApplyComparison(safePage, p, enabled)
              : undefined
          }
          onClear={(p) => onClearTurnStoryImage(safePage, p)}
          onCancel={onCancelStoryImage}
          onDownload={onDownloadImage}
          onOpenLightbox={onOpenLightbox}
        />
      );
    };
    return {
      openingSlot: renderBeatSlot('opening'),
      middleSlot: renderBeatSlot('middle'),
      endingSlot: renderBeatSlot('ending'),
    };
  }, [
    currentTurnBeatMap,
    turn.id,
    safePage,
    storyImageEnabled,
    isGeneratingImage,
    verifyingStoryBeatKey,
    onGenerateStoryImage,
    onVerifyStoryBeatImage,
    onToggleStoryBeatApplyComparison,
    onClearTurnStoryImage,
    onCancelStoryImage,
    onDownloadImage,
    onOpenLightbox,
  ]);

  // Compile user turn into 1 single static HTML string (0 nested React text nodes)
  const userCachedHtml = useMemo(() => {
    if (isEditingUser) return '';
    return compileStoryTextToHtml(turn.user || '', {
      highlightQuery: trimmedQuery,
      charMatcher,
      useCache: true,
    });
  }, [turn.id, turn.user, isEditingUser, trimmedQuery, charMatcher]);

  const isStreamingMainStory =
    isStreamingCurrentPage && (showRawTags || parsedAi.hasMainStory);
  const hasMiddleBeatSlot = Boolean(beatSlots.middleSlot);

  const hasFateUiInStory = useMemo(
    () => !showRawTags && !isEditingAi && hasFateUiMarkup(sidePanels.proseText),
    [showRawTags, isEditingAi, sidePanels.proseText],
  );

  type CompiledStorySegment =
    | { kind: 'prose'; html: string }
    | { kind: 'fate_ui'; blocks: Extract<StoryFateUiSegment, { kind: 'fate_ui' }>['blocks'] };

  const mainStorySegments = useMemo<{
    top: CompiledStorySegment[];
    bottom: CompiledStorySegment[];
  } | null>(() => {
    if (!hasFateUiInStory) return null;
    const compileSegList = (rawChunk: string): CompiledStorySegment[] => {
      const segs = splitStoryIntoFateUiSegments(rawChunk);
      const out: CompiledStorySegment[] = [];
      for (const seg of segs) {
        if (seg.kind === 'fate_ui') {
          out.push({ kind: 'fate_ui', blocks: seg.blocks });
        } else {
          const html = compileStoryTextToHtml(seg.text, {
            showRawTags: false,
            highlightQuery: trimmedQuery,
            charMatcher,
            useCache: !isStreamingMainStory,
          });
          if (html) {
            out.push({ kind: 'prose', html });
          }
        }
      }
      return out;
    };

    if (!hasMiddleBeatSlot) {
      return {
        top: compileSegList(sidePanels.proseText),
        bottom: [],
      };
    }
    const [topText, bottomText] = splitStoryTextForMiddleSlot(
      sidePanels.proseText,
    );
    return {
      top: compileSegList(topText),
      bottom: bottomText ? compileSegList(bottomText) : [],
    };
  }, [
    hasFateUiInStory,
    sidePanels.proseText,
    hasMiddleBeatSlot,
    trimmedQuery,
    charMatcher,
    isStreamingMainStory,
  ]);

  // Compile main story into 1 single static HTML string (only split when a middle beat image exists)
  const mainStoryHtml = useMemo(() => {
    if (isEditingAi || hasFateUiInStory) {
      return { topHtml: '', bottomHtml: '' };
    }
    const emptyPlaceholder = isStreamingCurrentPage
      ? 'Đang nhận nội dung'
      : '(Chưa có nội dung)';
    if (!hasMiddleBeatSlot || showRawTags) {
      return {
        topHtml: compileStoryTextToHtml(sidePanels.proseText, {
          showRawTags,
          highlightQuery: trimmedQuery,
          charMatcher,
          emptyPlaceholder,
          useCache: !isStreamingMainStory,
        }),
        bottomHtml: '',
      };
    }
    const [topText, bottomText] = splitStoryTextForMiddleSlot(
      sidePanels.proseText,
    );
    return {
      topHtml: compileStoryTextToHtml(topText, {
        showRawTags: false,
        highlightQuery: trimmedQuery,
        charMatcher,
        emptyPlaceholder,
        useCache: !isStreamingMainStory,
      }),
      bottomHtml: bottomText
        ? compileStoryTextToHtml(bottomText, {
            showRawTags: false,
            highlightQuery: trimmedQuery,
            charMatcher,
            useCache: !isStreamingMainStory,
          })
        : '',
    };
  }, [
    turn.id,
    sidePanels.proseText,
    isEditingAi,
    hasFateUiInStory,
    showRawTags,
    trimmedQuery,
    charMatcher,
    hasMiddleBeatSlot,
    isStreamingCurrentPage,
    isStreamingMainStory,
  ]);

  // Compile collapsible [Thế giới song song] panel lazily ONLY when open (0 DOM & 0 work when closed)
  const parallelWorldHtml = useMemo(() => {
    if (!parallelWorldOpen || !sidePanels.parallelWorldText) return '';
    return compileStoryTextToHtml(sidePanels.parallelWorldText, {
      highlightQuery: trimmedQuery,
      charMatcher,
      useCache: true,
    });
  }, [
    turn.id,
    parallelWorldOpen,
    sidePanels.parallelWorldText,
    trimmedQuery,
    charMatcher,
  ]);

  const renderUserSecondaryButtons = () => (
    <>
      <button
        type="button"
        onClick={() => {
          setEditingUserDraft(turn.user || '');
          onStartEditUser();
        }}
        className="inline-flex min-h-[34px] items-center justify-center rounded-lg bg-white/[0.055] px-2.5 sm:px-3 text-xs font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.08] transition-colors hover:bg-white/[0.10] hover:text-white active:scale-[0.98] whitespace-nowrap"
      >
        Sửa
      </button>
      <button
        type="button"
        onClick={() => onDeleteTurn(safePage)}
        title={`Xóa Trang ${safePage + 1} và các trang phía sau để viết lại nhánh mới`}
        aria-label={`Xóa từ Trang ${safePage + 1} trở về sau`}
        className="inline-flex min-h-[34px] items-center justify-center gap-1 rounded-lg bg-rose-500/12 px-2.5 text-xs font-semibold text-rose-200 ring-1 ring-inset ring-rose-400/24 transition-colors hover:bg-rose-500/22 hover:text-rose-100 active:scale-[0.98] whitespace-nowrap"
      >
        <Trash2 className="h-3.5 w-3.5 shrink-0" />
        <span>Xóa trang</span>
      </button>
    </>
  );

  const renderAiSecondaryButtons = () => (
    <>
      <button
        type="button"
        aria-pressed={isAutoStoryImageOn}
        onClick={onToggleQuickAutoStoryImage}
        title={
          isAutoStoryImageOn
            ? 'Đang bật tự động sinh ảnh theo lượt — bấm để đọc thuần chữ'
            : 'Đang đọc thuần chữ — bấm để bật lại tự động sinh ảnh'
        }
        className={`inline-flex min-h-[34px] items-center justify-center gap-1 rounded-lg px-2 text-xs font-semibold ring-1 ring-inset transition-colors active:scale-[0.98] whitespace-nowrap ${
          isAutoStoryImageOn
            ? 'bg-emerald-500/14 text-emerald-200 ring-emerald-400/28 hover:bg-emerald-500/22'
            : 'bg-white/[0.05] text-slate-300 ring-white/[0.08] hover:bg-white/[0.10] hover:text-white'
        }`}
      >
        {isAutoStoryImageOn ? (
          <ImageIcon className="h-3.5 w-3.5 shrink-0" />
        ) : (
          <ImageOff className="h-3.5 w-3.5 shrink-0" />
        )}
        <span>{isAutoStoryImageOn ? 'Tự vẽ' : 'Thuần chữ'}</span>
      </button>
      {(storyImageEnabled || hasSeedreamConfigured) && (
        <button
          type="button"
          disabled={isGeneratingImage || isStreamingCurrentPage}
          onClick={onTriggerGenerateStoryImageCurrentPage}
          className="inline-flex min-h-[34px] items-center justify-center gap-1 rounded-lg bg-sky-500/14 px-2.5 text-xs font-semibold text-sky-200 ring-1 ring-inset ring-sky-400/28 transition-colors hover:bg-sky-500/22 active:scale-[0.98] disabled:opacity-45 whitespace-nowrap"
        >
          {isGeneratingCurrentPageImage ? (
            <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
          ) : (
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
          )}
          <span>
            {isGeneratingCurrentPageImage
              ? generatingImageProgress && generatingImageProgress.total > 1
                ? `Đang vẽ (${generatingImageProgress.currentIndex}/${generatingImageProgress.total})...`
                : 'Đang vẽ...'
              : hasAnyCurrentTurnStoryImage
                ? 'Vẽ lại'
                : configuredBeatCount > 1
                  ? `Sinh ${configuredBeatCount} ảnh`
                  : 'Minh họa lượt truyện'}
          </span>
        </button>
      )}
      <button
        type="button"
        disabled={isStreamingCurrentPage}
        onClick={() => {
          setEditingAiDraft(turn.assistant || '');
          onStartEditAi();
        }}
        className="inline-flex min-h-[34px] items-center justify-center rounded-lg bg-white/[0.055] px-2.5 sm:px-3 text-xs font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.08] transition-colors hover:bg-white/[0.10] hover:text-white active:scale-[0.98] disabled:opacity-45 whitespace-nowrap"
      >
        Sửa
      </button>
    </>
  );

  return (
    <div className="space-y-3.5 [overflow-anchor:none]">
      {/* User Turn Box */}
      <article
        className={`${storyCardSurfaceClass} [backdrop-filter:none] [-webkit-backdrop-filter:none] rounded-2xl p-4 sm:p-5`}
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-2.5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
            <span className="font-semibold text-slate-100">Lượt gọi</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">Trang {safePage + 1}</span>
          </div>
          {!zenMode && (
            <div className="flex shrink-0 items-center gap-1.5">
              {isEditingUser ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      onCancelEditUser();
                      setEditingUserDraft('');
                    }}
                    className="inline-flex min-h-[34px] items-center justify-center rounded-lg bg-white/[0.04] px-2.5 text-xs font-semibold text-slate-300 ring-1 ring-inset ring-white/[0.08] transition-colors hover:bg-white/[0.09] hover:text-white active:scale-[0.98] whitespace-nowrap"
                  >
                    Hủy
                  </button>
                  <button
                    type="button"
                    title={
                      safePage < totalTurns - 1
                        ? `Lưu nội dung mới và xóa ${totalTurns - 1 - safePage} trang phía sau`
                        : undefined
                    }
                    onClick={() => onSaveEditUser(editingUserDraft)}
                    className="inline-flex min-h-[34px] items-center justify-center rounded-lg bg-sky-500/20 px-3 text-xs font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/40 transition-colors hover:bg-sky-500/30 active:scale-[0.98] whitespace-nowrap"
                  >
                    Lưu
                  </button>
                </>
              ) : IS_COMPACT_MOBILE_VIEWPORT ? (
                <button
                  type="button"
                  aria-expanded={userActionsOpen}
                  aria-label="Mở thao tác lượt gọi"
                  onClick={() => setUserActionsOpen((v) => !v)}
                  className={`inline-flex min-h-[32px] items-center justify-center gap-1 rounded-lg px-2.5 text-xs font-semibold ring-1 ring-inset transition-colors active:scale-[0.98] ${
                    userActionsOpen
                      ? 'bg-sky-500/18 text-sky-200 ring-sky-400/35'
                      : 'bg-white/[0.05] text-slate-300 ring-white/[0.08]'
                  }`}
                >
                  <MoreHorizontal className="h-3.5 w-3.5" />
                  <span>Thao tác</span>
                </button>
              ) : (
                renderUserSecondaryButtons()
              )}
            </div>
          )}
        </div>

        {/* Mobile secondary actions strip — 0 DOM mounted when closed */}
        {!zenMode &&
          !isEditingUser &&
          IS_COMPACT_MOBILE_VIEWPORT &&
          userActionsOpen && (
            <div className="mb-3 flex flex-wrap items-center justify-end gap-1.5 border-b border-white/[0.06] pb-2.5">
              {renderUserSecondaryButtons()}
            </div>
          )}

        {currentTurnAttachedImages.length > 0 ? (
          <div className="mb-3.5 space-y-2">
            {currentTurnAttachedImages.length === 1 ? (
              <TurnAttachedImageItem
                source={currentTurnAttachedImages[0]}
                index={0}
                total={1}
                pageNumber={safePage + 1}
                keyHint={currentAttachKey}
                caption={turn.imageCaption}
                onDownload={onDownloadImage}
                onRemoveOne={
                  onRemoveTurnAttachedImage && !isGenerating
                    ? () => onRemoveTurnAttachedImage(safePage, 0)
                    : undefined
                }
                onClearAttached={
                  onClearTurnAttachedImages && !isGenerating
                    ? () => onClearTurnAttachedImages(safePage)
                    : undefined
                }
                onOpenLightbox={onOpenLightbox}
              />
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-slate-400">
                  <span>
                    Đã đính kèm {currentTurnAttachedImages.length} ảnh · Bấm ảnh để phóng to hoặc × để gỡ riêng từng ảnh
                  </span>
                  {onClearTurnAttachedImages && !isGenerating && (
                    <button
                      type="button"
                      onClick={() => onClearTurnAttachedImages(safePage)}
                      className="inline-flex min-h-[28px] items-center gap-1 rounded-lg bg-rose-500/12 px-2 text-[11px] font-semibold text-rose-200 ring-1 ring-inset ring-rose-400/24 transition-colors hover:bg-rose-500/22"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>Xóa {currentTurnAttachedImages.length} ảnh tạm</span>
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {currentTurnAttachedImages.map((src, imgIdx) => (
                    <TurnAttachedImageItem
                      key={`${turn.id}_att_${imgIdx}`}
                      source={src}
                      index={imgIdx}
                      total={currentTurnAttachedImages.length}
                      pageNumber={safePage + 1}
                      keyHint={
                        imgIdx === 0
                          ? currentAttachKey
                          : `${currentAttachKey}:${imgIdx}`
                      }
                      caption={turn.imageCaption}
                      onDownload={onDownloadImage}
                      onRemoveOne={
                        onRemoveTurnAttachedImage && !isGenerating
                          ? () => onRemoveTurnAttachedImage(safePage, imgIdx)
                          : undefined
                      }
                      onOpenLightbox={onOpenLightbox}
                    />
                  ))}
                </div>
                {turn.imageCaption && (
                  <div className="text-xs text-slate-400">
                    Chú thích: {turn.imageCaption}
                  </div>
                )}
              </>
            )}
          </div>
        ) : (turn.attachedImageClearedCount || 0) > 0 ? (
          <div className="mb-3 flex flex-wrap items-center gap-2 rounded-xl bg-white/[0.03] px-3 py-2 text-[11.5px] text-slate-400 ring-1 ring-inset ring-white/[0.07]">
            <ImageOff className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span>
              Đã giải phóng {turn.attachedImageClearedCount} ảnh đính kèm (giữ nhẹ máy · trí nhớ truyện vẫn được lưu)
            </span>
            {turn.imageCaption && (
              <span className="text-slate-300">
                · Chú thích: {turn.imageCaption}
              </span>
            )}
          </div>
        ) : null}

        {isEditingUser ? (
          <textarea
            value={editingUserDraft}
            onChange={(e) => setEditingUserDraft(e.target.value)}
            rows={4}
            className="w-full rounded-xl border border-sky-400/50 bg-[#0e1625] p-3 text-sm leading-relaxed text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
          />
        ) : (
          <div
            className={STORY_PROSE_CONTAINER_CLASS}
            onClick={handleDelegatedProseClick}
            dangerouslySetInnerHTML={{ __html: userCachedHtml }}
          />
        )}
      </article>

      {/* AI Response Box */}
      <article
        ref={aiArticleRef}
        className={`${storyCardSurfaceClass} [backdrop-filter:none] [-webkit-backdrop-filter:none] rounded-2xl p-4 sm:p-6`}
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-3">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-400">
            <span className="font-semibold text-sky-300">Lượt trả lời</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">Trang {safePage + 1}</span>
          </div>
          {!zenMode && (
            <div className="flex shrink-0 flex-wrap items-center gap-1.5">
              {isEditingAi ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      onCancelEditAi();
                      setEditingAiDraft('');
                    }}
                    className="inline-flex min-h-[34px] items-center justify-center rounded-lg bg-white/[0.04] px-2.5 text-xs font-semibold text-slate-300 ring-1 ring-inset ring-white/[0.08] transition-colors hover:bg-white/[0.09] hover:text-white active:scale-[0.98] whitespace-nowrap"
                  >
                    Hủy
                  </button>
                  <button
                    type="button"
                    disabled={isStreamingCurrentPage}
                    title={
                      safePage < totalTurns - 1
                        ? `Lưu nội dung mới và xóa ${totalTurns - 1 - safePage} trang phía sau`
                        : undefined
                    }
                    onClick={() => onSaveEditAi(editingAiDraft)}
                    className="inline-flex min-h-[34px] items-center justify-center rounded-lg bg-sky-500/20 px-3 text-xs font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/40 transition-colors hover:bg-sky-500/30 active:scale-[0.98] disabled:opacity-45 whitespace-nowrap"
                  >
                    Lưu
                  </button>
                </>
              ) : IS_COMPACT_MOBILE_VIEWPORT ? (
                <button
                  type="button"
                  aria-expanded={aiActionsOpen}
                  aria-label="Mở thao tác lượt trả lời"
                  onClick={() => setAiActionsOpen((v) => !v)}
                  className={`inline-flex min-h-[32px] items-center justify-center gap-1 rounded-lg px-2.5 text-xs font-semibold ring-1 ring-inset transition-colors active:scale-[0.98] ${
                    aiActionsOpen
                      ? 'bg-sky-500/18 text-sky-200 ring-sky-400/35'
                      : 'bg-white/[0.05] text-slate-300 ring-white/[0.08]'
                  }`}
                >
                  <MoreHorizontal className="h-3.5 w-3.5" />
                  <span>Thao tác</span>
                </button>
              ) : (
                renderAiSecondaryButtons()
              )}
            </div>
          )}
        </div>

        {/* Mobile secondary actions strip — 0 DOM mounted when closed */}
        {!zenMode &&
          !isEditingAi &&
          IS_COMPACT_MOBILE_VIEWPORT &&
          aiActionsOpen && (
            <div className="mb-3.5 flex flex-wrap items-center justify-end gap-1.5 border-b border-white/[0.06] pb-3">
              {renderAiSecondaryButtons()}
            </div>
          )}

        {/* Non-blocking Sequential Beat Image Progress Strip */}
        {isGeneratingCurrentPageImage && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-sky-500/10 px-3.5 py-2.5 ring-1 ring-inset ring-sky-400/25">
            <div className="flex min-w-0 items-center gap-2.5 text-xs text-sky-100">
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-sky-300" />
              <span className="truncate">
                {generatingImageProgress
                  ? `Đang vẽ tuần tự (${generatingImageProgress.currentIndex}/${generatingImageProgress.total}) · ${
                      STORY_IMAGE_POSITION_META[
                        generatingImageProgress.currentPosition
                      ].label
                    }...`
                  : `Đang sinh ảnh minh họa (${activeTargetSummary})...`}
              </span>
            </div>
            <button
              type="button"
              onClick={onCancelStoryImage}
              className="min-h-[28px] shrink-0 rounded-lg bg-rose-500/16 px-2.5 text-[11px] font-semibold text-rose-200 ring-1 ring-inset ring-rose-400/30 hover:bg-rose-500/25"
            >
              Hủy
            </button>
          </div>
        )}

        {isEditingAi ? (
          <textarea
            value={editingAiDraft}
            onChange={(e) => setEditingAiDraft(e.target.value)}
            rows={9}
            className="w-full rounded-xl border border-sky-400/50 bg-[#0e1625] p-3 text-sm leading-relaxed text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
          />
        ) : (
          <>
            {/* Preset / Thinking / Draft Stage Panel — conditionally mounted (0 hidden DOM when closed) */}
            {!showRawTags && parsedAi.draftText && !lkpRendered?.hasCotBox && (
              <div
                className={`mb-4 overflow-hidden rounded-xl ring-1 ring-inset transition-colors ${
                  isStreamingCurrentPage && parsedAi.inDraftPhase
                    ? 'bg-sky-500/[0.08] ring-sky-400/28'
                    : 'bg-[#111a2b]/85 ring-white/[0.07]'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={localDraftExpanded}
                  onClick={() => {
                    setLocalDraftExpanded((v) => !v);
                    if (isStreamingCurrentPage) {
                      onToggleDraftExpanded();
                    }
                  }}
                  className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left transition-colors hover:bg-white/[0.04]"
                >
                  <div className="flex min-w-0 items-center gap-2 text-xs">
                    <Cpu
                      className={`h-3.5 w-3.5 shrink-0 ${
                        isStreamingCurrentPage && parsedAi.inDraftPhase
                          ? 'text-sky-300'
                          : 'text-slate-400'
                      }`}
                    />
                    <span className="truncate font-semibold text-slate-200">
                      {isStreamingCurrentPage && parsedAi.inDraftPhase
                        ? parsedAi.currentStepLabel ||
                          'Đang suy nghĩ & xử lý preset...'
                        : parsedAi.steps.length > 1
                          ? `Suy nghĩ của AI (${parsedAi.steps.length} bước đã thu gọn)`
                          : 'Suy nghĩ của AI (đã thu gọn)'}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1 text-[11px] font-medium text-slate-400">
                    <span>
                      {localDraftExpanded ? 'Thu gọn' : 'Xem suy nghĩ'}
                    </span>
                    {localDraftExpanded ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </div>
                </button>

                {localDraftExpanded && (
                  <div className="space-y-2 border-t border-white/[0.07] px-3.5 py-3">
                    {parsedAi.steps.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {parsedAi.steps.map((step, sIdx) => {
                          const isActiveStep =
                            isStreamingCurrentPage &&
                            parsedAi.inDraftPhase &&
                            sIdx === parsedAi.steps.length - 1;
                          return (
                            <span
                              key={`${step.label}-${sIdx}`}
                              className={`inline-flex max-w-full items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] ring-1 ring-inset ${
                                isActiveStep
                                  ? 'bg-sky-500/16 font-semibold text-sky-200 ring-sky-400/32'
                                  : 'bg-white/[0.045] text-slate-300 ring-white/[0.07]'
                              }`}
                            >
                              {isActiveStep ? (
                                <ChevronRight className="h-2.5 w-2.5 shrink-0 text-sky-300" />
                              ) : (
                                <CheckCircle2 className="h-2.5 w-2.5 shrink-0 text-emerald-400" />
                              )}
                              <span className="truncate">{step.label}</span>
                            </span>
                          );
                        })}
                      </div>
                    )}
                    <div
                      ref={draftPreviewRef}
                      className={`max-h-40 overflow-y-auto rounded-xl bg-[#0c1322] p-2.5 font-mono text-[11px] leading-relaxed whitespace-pre-wrap break-words text-slate-400 ring-1 ring-inset ring-white/[0.05] transition-opacity duration-700 ease-out ${
                        isStreamingCurrentPage && parsedAi.inDraftPhase
                          ? 'stream-text-breathing'
                          : 'opacity-100'
                      }`}
                    >
                      {parsedAi.draftText}
                      {isStreamingCurrentPage && parsedAi.inDraftPhase && (
                        <span
                          aria-hidden="true"
                          className="stream-caret ml-0.5 inline-block h-[1em] w-[2px] translate-y-[2px] bg-sky-400 align-baseline"
                        />
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Calm static status strip when Raw Tags are shown during streaming draft phase */}
            {showRawTags &&
              isStreamingCurrentPage &&
              parsedAi.inDraftPhase &&
              parsedAi.currentStepLabel && (
                <div className="mb-3 flex items-center gap-2 rounded-xl bg-sky-500/10 px-3 py-2 text-xs text-sky-200 ring-1 ring-inset ring-sky-400/25">
                  <Cpu className="h-3.5 w-3.5 shrink-0 text-sky-300" />
                  <span className="truncate">
                    Đang xử lý: {parsedAi.currentStepLabel}
                  </span>
                </div>
              )}

            {/* Main Story Narrative — compiled into 1 single static sanitized HTML block (>90% fewer React nodes) */}
            {!showRawTags &&
            isStreamingCurrentPage &&
            !parsedAi.hasMainStory &&
            !interactiveCardIframeHtml &&
            !lkpRendered ? (
              !parsedAi.draftText && (
                <p className="stream-text-breathing py-1 text-sm text-slate-400">
                  {genPhase === 'receiving'
                    ? 'Đang nhận dữ liệu...'
                    : 'Đang kết nối máy chủ...'}
                  <span
                    aria-hidden="true"
                    className="stream-caret ml-0.5 inline-block h-[1em] w-[2px] translate-y-[2px] bg-sky-400 align-baseline"
                  />
                </p>
              )
            ) : (
              <div className="min-w-0 max-w-full">
                {beatSlots.openingSlot && (
                  <div className="mb-4">{beatSlots.openingSlot}</div>
                )}
                {interactiveCardIframeHtml ? (
                  <>
                    <InteractiveCardIframe
                      html={interactiveCardIframeHtml}
                      turnId={turn.id}
                      isGenerating={isGenerating}
                      isSillyTavernCard={isSillyTavernCard}
                      hasVarDependentContent={hasVarDependentCardContent}
                      onTriggerAi={onContinueCurrent}
                      onUpdateMessage={onCardUpdateMessage}
                      onRequestVarRefresh={() => setCardVarRefreshTick((n) => n + 1)}
                    />
                    {beatSlots.middleSlot && (
                      <div className="my-4">{beatSlots.middleSlot}</div>
                    )}
                  </>
                ) : lkpRendered ? (
                  <>
                    {lkpFatePortals.html === lkpRendered.html &&
                      lkpFatePortals.slots.map(({ index, el }) => {
                        const blocks = lkpRendered.fateBlocks[index];
                        if (!blocks) return null;
                        return createPortal(
                          <FateUiRenderer blocks={blocks} />,
                          el,
                          `lkp_fate_${turn.id}_${index}`,
                        );
                      })}
                    <div
                      ref={lkpRootRef}
                      className="lkp-render-root min-w-0 max-w-full break-words [overflow-wrap:anywhere] text-[15.5px] sm:text-[16px] leading-[1.8] text-slate-200/95 selection:bg-sky-400/25"
                      onClick={handleDelegatedProseClick}
                      onSubmit={(e) => e.preventDefault()}
                      dangerouslySetInnerHTML={{ __html: lkpRendered.html }}
                    />
                    {beatSlots.middleSlot && (
                      <div className="my-4">{beatSlots.middleSlot}</div>
                    )}
                  </>
                ) : mainStorySegments ? (
                  <>
                    <div className="min-w-0 max-w-full space-y-2">
                      {mainStorySegments.top.map((seg, sIdx) =>
                        seg.kind === 'fate_ui' ? (
                          <FateUiRenderer
                            key={`top_fate_${sIdx}`}
                            blocks={seg.blocks}
                          />
                        ) : (
                          <div
                            key={`top_prose_${sIdx}`}
                            className={STORY_PROSE_CONTAINER_CLASS}
                            onClick={handleDelegatedProseClick}
                            dangerouslySetInnerHTML={{ __html: seg.html }}
                          />
                        ),
                      )}
                    </div>
                    {beatSlots.middleSlot && (
                      <div className="my-4">{beatSlots.middleSlot}</div>
                    )}
                    {mainStorySegments.bottom.length > 0 && (
                      <div className="min-w-0 max-w-full space-y-2">
                        {mainStorySegments.bottom.map((seg, sIdx) =>
                          seg.kind === 'fate_ui' ? (
                            <FateUiRenderer
                              key={`bot_fate_${sIdx}`}
                              blocks={seg.blocks}
                            />
                          ) : (
                            <div
                              key={`bot_prose_${sIdx}`}
                              className={STORY_PROSE_CONTAINER_CLASS}
                              onClick={handleDelegatedProseClick}
                              dangerouslySetInnerHTML={{ __html: seg.html }}
                            />
                          ),
                        )}
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <div
                      className={STORY_PROSE_CONTAINER_CLASS}
                      onClick={handleDelegatedProseClick}
                      dangerouslySetInnerHTML={{ __html: mainStoryHtml.topHtml }}
                    />
                    {beatSlots.middleSlot && (
                      <div className="my-4">{beatSlots.middleSlot}</div>
                    )}
                    {mainStoryHtml.bottomHtml && (
                      <div
                        className={STORY_PROSE_CONTAINER_CLASS}
                        onClick={handleDelegatedProseClick}
                        dangerouslySetInnerHTML={{
                          __html: mainStoryHtml.bottomHtml,
                        }}
                      />
                    )}
                  </>
                )}
                {isStreamingMainStory && (
                  <span
                    aria-hidden="true"
                    className="stream-caret mt-1 inline-block h-[1em] w-[2px] bg-sky-400 align-baseline"
                  />
                )}
              </div>
            )}

            {/* Collapsible Panel: [Thế giới song song] — standalone right below the end-of-page HUD */}
            {!showRawTags && sidePanels.parallelWorldText && (
              <div className="mt-3.5 overflow-hidden rounded-xl border border-slate-800 bg-slate-950/90 md:border-cyan-400/22 md:bg-[#0e1a2b]">
                <button
                  type="button"
                  aria-expanded={parallelWorldOpen}
                  onClick={() => setParallelWorldOpen((v) => !v)}
                  className="flex w-full min-h-[42px] items-center justify-between gap-2 px-3.5 py-2.5 text-left hover:bg-white/[0.04]"
                >
                  <div className="flex min-w-0 items-center gap-2 text-xs font-semibold text-cyan-200">
                    <Globe className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
                    <span className="truncate">[Thế giới song song]</span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1 text-[11px] font-medium text-slate-400">
                    <span>{parallelWorldOpen ? 'Thu gọn' : 'Mở xem'}</span>
                    {parallelWorldOpen ? (
                      <ChevronUp className="h-3.5 w-3.5 text-cyan-300" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </div>
                </button>
                {parallelWorldOpen && (
                  <div className="border-t border-slate-800 px-3.5 py-3 md:border-white/[0.07]">
                    <div
                      className={STORY_PROSE_CONTAINER_CLASS}
                      onClick={handleDelegatedProseClick}
                      dangerouslySetInnerHTML={{ __html: parallelWorldHtml }}
                    />
                  </div>
                )}
              </div>
            )}

            {!(
              !showRawTags &&
              isStreamingCurrentPage &&
              !parsedAi.hasMainStory
            ) &&
              beatSlots.endingSlot && (
                <div className="mt-4">{beatSlots.endingSlot}</div>
              )}

            {/* Detailed MVU / Post-Meta Block — 0 DOM mounted when closed */}
            {showPostMeta && regexFilteredMetaText && (
              <div className="mt-4 min-w-0 max-w-full rounded-xl border border-dashed border-white/[0.12] bg-[#101828]/80 p-3 font-mono text-xs whitespace-pre-wrap break-words [overflow-wrap:anywhere] text-slate-400">
                {regexFilteredMetaText}
              </div>
            )}

            {/* Stream Length-Limit / Interrupted Recovery Banner (keeps all streamed prose intact) */}
            {!isStreamingCurrentPage &&
              turn?.incompleteReason &&
              onContinueCurrent && (
                <div
                  role="status"
                  className={`mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-3.5 py-3 text-xs ring-1 ring-inset ${
                    turn.incompleteReason === 'length'
                      ? 'bg-amber-500/12 text-amber-100 ring-amber-400/35'
                      : 'bg-sky-500/12 text-sky-100 ring-sky-400/35'
                  }`}
                >
                  <div className="min-w-0 flex-1 leading-relaxed">
                    <div className="font-semibold">
                      {turn.incompleteReason === 'length'
                        ? 'Đã chạm giới hạn độ dài của lần gọi này — bấm Nối tiếp để viết phần còn lại'
                        : 'Luồng kết nối bị ngắt giữa chừng — toàn bộ nội dung đã stream được giữ nguyên'}
                    </div>
                    <div className="mt-0.5 text-[11px] opacity-85">
                      Hệ thống sẽ nối tiếp thẳng từ câu cuối đang dở với ngữ cảnh gọn để tiết kiệm lượt gọi thay vì làm lại từ đầu.
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      disabled={isGenerating}
                      onClick={onContinueCurrent}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 text-xs font-bold text-slate-950 shadow-sm transition-colors hover:bg-emerald-400 active:scale-[0.98] disabled:opacity-45 whitespace-nowrap"
                    >
                      <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                      <span>Nối tiếp đoạn dở</span>
                    </button>
                  </div>
                </div>
              )}
          </>
        )}
      </article>
    </div>
  );
}, areChatMessagePropsEqual);
