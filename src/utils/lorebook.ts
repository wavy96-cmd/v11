import type { Turn, WorldGenreId, WorldLorebookEntry } from '../types/ark';
import {
  resolveSillyTavernMacros,
  type SillyTavernMacroContext,
} from './sillyTavernPreset';

export interface ParsedLorebookImportResult {
  ok: boolean;
  entries: WorldLorebookEntry[];
  bookName?: string;
  skippedCount: number;
  error?: string;
}

export interface MatchedLorebookResult {
  matchedEntries: WorldLorebookEntry[];
  matchedKeywordsById: Record<string, string[]>;
}

const STRIP_META_FOR_SCAN_RE =
  /<(?:thinking|thought|reasoning|analysis|plan|outline|scratchpad|mvu_state|lk_choices|story_image_prompts|image_prompts)\b[^>]*>[\s\S]*?(?:<\/(?:thinking|thought|reasoning|analysis|plan|outline|scratchpad|mvu_state|lk_choices|story_image_prompts|image_prompts)\s*>|$)/gi;

export function parseKeywordsInput(raw: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of String(raw || '').split(/[,;\n]+/)) {
    const clean = part.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
  }
  return out;
}

export function formatKeywordsInput(keywords: string[]): string {
  return (keywords || [])
    .map((k) => String(k || '').trim())
    .filter(Boolean)
    .join(', ');
}

function normalizeKeywordList(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    const seen = new Set<string>();
    const out: string[] = [];
    for (const item of raw) {
      const s = String(item ?? '').trim();
      if (!s) continue;
      for (const sub of s.split(/[,;\n]+/)) {
        const clean = sub.trim();
        if (!clean) continue;
        const k = clean.toLowerCase();
        if (seen.has(k)) continue;
        seen.add(k);
        out.push(clean);
      }
    }
    return out;
  }
  if (typeof raw === 'string') {
    return parseKeywordsInput(raw);
  }
  return [];
}

export function normalizeWorldLorebookEntries(
  raw: unknown,
): WorldLorebookEntry[] {
  if (!Array.isArray(raw)) return [];
  const now = Date.now();
  const out: WorldLorebookEntry[] = [];
  const seenIds = new Set<string>();

  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const content = String(rec.content ?? '').trim();
    const name = String(rec.name ?? rec.comment ?? rec.title ?? '').trim();
    if (!content && !name) continue;

    let id =
      typeof rec.id === 'string' && rec.id.trim()
        ? rec.id.trim()
        : `lb_${now}_${i}`;
    if (seenIds.has(id)) {
      id = `${id}_${i}`;
    }
    seenIds.add(id);

    const keywords = normalizeKeywordList(rec.keywords ?? rec.key ?? rec.keys);
    const secondaryKeywords = normalizeKeywordList(
      rec.secondaryKeywords ?? rec.keysecondary ?? rec.secondary_keys,
    );
    const selective =
      typeof rec.selective === 'boolean' ? rec.selective : undefined;
    const selectiveLogicRaw = rec.selectiveLogic ?? rec.selective_logic;
    const selectiveLogic =
      typeof selectiveLogicRaw === 'number' && Number.isFinite(selectiveLogicRaw)
        ? selectiveLogicRaw
        : undefined;
    const sourceBook =
      typeof rec.sourceBook === 'string' && rec.sourceBook.trim()
        ? rec.sourceBook.trim()
        : undefined;

    const enabled =
      typeof rec.enabled === 'boolean'
        ? rec.enabled
        : typeof rec.disable === 'boolean'
          ? !rec.disable
          : typeof rec.disabled === 'boolean'
            ? !rec.disabled
            : true;
    const constant = Boolean(rec.constant);
    const orderRaw = rec.order ?? rec.insertion_order ?? rec.priority;
    const orderParsed =
      typeof orderRaw === 'number'
        ? orderRaw
        : typeof orderRaw === 'string' && orderRaw.trim() !== ''
          ? Number(orderRaw)
          : NaN;
    const orderVal = Number.isFinite(orderParsed) ? orderParsed : undefined;
    const updatedAt =
      typeof rec.updatedAt === 'number' && Number.isFinite(rec.updatedAt)
        ? rec.updatedAt
        : now;

    out.push({
      id,
      name: name || keywords[0] || secondaryKeywords[0] || `Mục #${out.length + 1}`,
      keywords,
      ...(secondaryKeywords.length > 0 ? { secondaryKeywords } : {}),
      ...(selective !== undefined ? { selective } : {}),
      ...(selectiveLogic !== undefined ? { selectiveLogic } : {}),
      ...(sourceBook ? { sourceBook } : {}),
      content,
      enabled,
      constant,
      ...(orderVal !== undefined ? { order: orderVal } : {}),
      updatedAt,
    });
  }

  return out;
}

function extractRawEntriesList(parsed: unknown): {
  rawItems: unknown[];
  bookName?: string;
} | null {
  if (Array.isArray(parsed)) {
    return { rawItems: parsed };
  }
  if (!parsed || typeof parsed !== 'object') return null;

  const obj = parsed as Record<string, unknown>;

  // Character Card V2/V3 embedded character_book
  const nestedCharBook =
    (obj.character_book && typeof obj.character_book === 'object'
      ? (obj.character_book as Record<string, unknown>)
      : null) ||
    (obj.data &&
    typeof obj.data === 'object' &&
    (obj.data as Record<string, unknown>).character_book &&
    typeof (obj.data as Record<string, unknown>).character_book === 'object'
      ? ((obj.data as Record<string, unknown>).character_book as Record<
          string,
          unknown
        >)
      : null);

  const root = nestedCharBook || obj;
  const bookName =
    typeof root.name === 'string' && root.name.trim()
      ? root.name.trim()
      : typeof obj.name === 'string' && obj.name.trim()
        ? obj.name.trim()
        : undefined;

  const entriesField = root.entries ?? root.lorebook ?? root.world_info;
  if (Array.isArray(entriesField)) {
    return { rawItems: entriesField, bookName };
  }
  if (entriesField && typeof entriesField === 'object') {
    const vals = Object.entries(entriesField as Record<string, unknown>)
      .sort(([aKey, aVal], [bKey, bVal]) => {
        const aUid =
          aVal && typeof aVal === 'object'
            ? Number((aVal as Record<string, unknown>).uid ?? aKey)
            : Number(aKey);
        const bUid =
          bVal && typeof bVal === 'object'
            ? Number((bVal as Record<string, unknown>).uid ?? bKey)
            : Number(bKey);
        if (Number.isFinite(aUid) && Number.isFinite(bUid)) {
          return aUid - bUid;
        }
        return aKey.localeCompare(bKey);
      })
      .map(([, val]) => val);
    return { rawItems: vals, bookName };
  }

  return null;
}

/**
 * Parses a SillyTavern World Info / Lorebook JSON file (object-keyed `entries`, array `entries`,
 * Character Card V2 `character_book`, or raw entry array).
 */
export function parseSillyTavernLorebookJson(
  rawJsonText: string,
): ParsedLorebookImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(String(rawJsonText || '').trim());
  } catch {
    return {
      ok: false,
      entries: [],
      skippedCount: 0,
      error: 'File JSON không hợp lệ hoặc bị lỗi cú pháp.',
    };
  }

  const extracted = extractRawEntriesList(parsed);
  if (!extracted) {
    return {
      ok: false,
      entries: [],
      skippedCount: 0,
      error:
        'Không tìm thấy trường `entries` đúng định dạng Lorebook / World Info của SillyTavern.',
    };
  }

  const now = Date.now();
  const entries: WorldLorebookEntry[] = [];
  let skippedCount = 0;

  extracted.rawItems.forEach((item, idx) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      skippedCount += 1;
      return;
    }
    const rec = item as Record<string, unknown>;
    const content = String(rec.content ?? '').trim();
    const comment = String(
      rec.comment ?? rec.name ?? rec.title ?? '',
    ).trim();

    if (!content) {
      skippedCount += 1;
      return;
    }

    const primaryKeys = normalizeKeywordList(
      rec.key ?? rec.keys ?? rec.keywords,
    );
    const secondaryKeys = normalizeKeywordList(
      rec.keysecondary ?? rec.secondary_keys ?? rec.secondaryKeywords,
    );
    const mergedKeys =
      primaryKeys.length > 0 ? primaryKeys : normalizeKeywordList(secondaryKeys);
    const selective =
      typeof rec.selective === 'boolean' ? rec.selective : undefined;
    const selectiveLogicRaw = rec.selectiveLogic ?? rec.selective_logic;
    const selectiveLogic =
      typeof selectiveLogicRaw === 'number' && Number.isFinite(selectiveLogicRaw)
        ? selectiveLogicRaw
        : undefined;

    const constant = Boolean(rec.constant);
    const enabled =
      typeof rec.disable === 'boolean'
        ? !rec.disable
        : typeof rec.disabled === 'boolean'
          ? !rec.disabled
          : typeof rec.enabled === 'boolean'
            ? rec.enabled
            : true;

    const orderRaw = rec.order ?? rec.insertion_order ?? rec.priority;
    const orderParsed =
      typeof orderRaw === 'number'
        ? orderRaw
        : typeof orderRaw === 'string' && orderRaw.trim() !== ''
          ? Number(orderRaw)
          : NaN;
    const order = Number.isFinite(orderParsed) ? orderParsed : undefined;

    entries.push({
      id: `lb_st_${now}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
      name: comment || mergedKeys[0] || secondaryKeys[0] || `Mục Lorebook #${entries.length + 1}`,
      keywords: mergedKeys,
      ...(secondaryKeys.length > 0 ? { secondaryKeywords: secondaryKeys } : {}),
      ...(selective !== undefined ? { selective } : {}),
      ...(selectiveLogic !== undefined ? { selectiveLogic } : {}),
      content,
      enabled,
      constant,
      ...(order !== undefined ? { order } : {}),
      updatedAt: now,
    });
  });

  if (entries.length === 0) {
    return {
      ok: false,
      entries: [],
      skippedCount,
      error: 'Không có mục Lorebook nào có nội dung hợp lệ để nhập.',
    };
  }

  return {
    ok: true,
    entries,
    bookName: extracted.bookName,
    skippedCount,
  };
}

function parseFiniteOrderNumber(raw: unknown): number | undefined {
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
  if (typeof raw === 'string' && raw.trim() !== '') {
    const n = Number(raw.trim());
    if (Number.isFinite(n)) return n;
  }
  return undefined;
}

function parseCardLorebookEnabledFlag(rec: Record<string, unknown>): boolean {
  if (typeof rec.disable === 'boolean') return !rec.disable;
  if (typeof rec.disabled === 'boolean') return !rec.disabled;
  if (typeof rec.enabled === 'boolean') return rec.enabled;
  if (rec.disable === 1 || rec.disable === '1' || rec.disable === 'true') return false;
  if (rec.disabled === 1 || rec.disabled === '1' || rec.disabled === 'true') return false;
  if (rec.enabled === 0 || rec.enabled === '0' || rec.enabled === 'false') return false;
  return true;
}

function looksLikeLorebookEntryObject(item: unknown): item is Record<string, unknown> {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return false;
  const rec = item as Record<string, unknown>;
  // Reject regex scripts or helper scripts accidentally passed in generic containers
  if ('findRegex' in rec || 'replaceString' in rec || 'script' in rec) {
    if (!('content' in rec) && !('key' in rec) && !('keys' in rec)) return false;
  }
  return (
    'content' in rec ||
    'key' in rec ||
    'keys' in rec ||
    'keywords' in rec ||
    'keysecondary' in rec ||
    'secondary_keys' in rec ||
    ('uid' in rec && ('comment' in rec || 'name' in rec))
  );
}

/**
 * Extracts 100% of Lorebook / World Book entries from a SillyTavern Character Card (V1/V2/V3 PNG or JSON),
 * scanning both `character_book.entries` and all extended lorebook fields (`world_info`, `lorebook`, `lorebooks`,
 * `worldbook`, `extensions.*`, `TavernHelper` worldbooks) while preserving primary & secondary keywords,
 * selective logic, insertion priority/order, and enabled/disabled state without any truncation.
 */
export function extractCharacterCardLorebookEntries(
  raw: Record<string, unknown>,
  data?: Record<string, unknown> | null,
): WorldLorebookEntry[] {
  const now = Date.now();
  const out: WorldLorebookEntry[] = [];
  const seenObjects = new WeakSet<object>();
  const seenFingerprints = new Set<string>();

  const parseMaybeJson = (val: unknown): unknown => {
    if (typeof val !== 'string') return val;
    const trimmed = val.trim();
    if (!trimmed || (!trimmed.startsWith('{') && !trimmed.startsWith('['))) {
      return null;
    }
    try {
      return JSON.parse(trimmed);
    } catch {
      return null;
    }
  };

  const pushEntryRecord = (
    rec: Record<string, unknown>,
    sourceBook?: string,
    fallbackSeq = 0,
  ) => {
    const content = String(rec.content ?? '').trim();
    const comment = String(rec.comment ?? rec.name ?? rec.title ?? '').trim();
    const primaryKeys = normalizeKeywordList(
      rec.key ?? rec.keys ?? rec.keywords,
    );
    const secondaryKeys = normalizeKeywordList(
      rec.keysecondary ?? rec.secondary_keys ?? rec.secondaryKeywords,
    );

    if (
      !content &&
      !comment &&
      primaryKeys.length === 0 &&
      secondaryKeys.length === 0
    ) {
      return;
    }

    const constant = Boolean(rec.constant);
    const enabled = parseCardLorebookEnabledFlag(rec);
    const selective =
      typeof rec.selective === 'boolean' ? rec.selective : undefined;
    const selectiveLogic = parseFiniteOrderNumber(
      rec.selectiveLogic ?? rec.selective_logic,
    );

    const extRec =
      rec.extensions && typeof rec.extensions === 'object' && !Array.isArray(rec.extensions)
        ? (rec.extensions as Record<string, unknown>)
        : undefined;
    const order =
      parseFiniteOrderNumber(rec.insertion_order) ??
      parseFiniteOrderNumber(rec.order) ??
      parseFiniteOrderNumber(rec.priority) ??
      parseFiniteOrderNumber(extRec?.position) ??
      parseFiniteOrderNumber(rec.displayIndex);

    const fp = JSON.stringify([
      comment.toLowerCase(),
      primaryKeys.map((k) => k.toLowerCase()),
      secondaryKeys.map((k) => k.toLowerCase()),
      content,
      enabled,
      constant,
      order ?? null,
    ]);
    if (seenFingerprints.has(fp)) return;
    seenFingerprints.add(fp);

    const effectiveKeywords =
      primaryKeys.length > 0 ? primaryKeys : secondaryKeys;

    out.push({
      id: `lb_card_${now}_${out.length}_${fallbackSeq}_${Math.random()
        .toString(36)
        .slice(2, 6)}`,
      name:
        comment ||
        effectiveKeywords[0] ||
        `Mục Lorebook #${out.length + 1}`,
      keywords: effectiveKeywords,
      ...(secondaryKeys.length > 0 ? { secondaryKeywords: secondaryKeys } : {}),
      ...(selective !== undefined ? { selective } : {}),
      ...(selectiveLogic !== undefined ? { selectiveLogic } : {}),
      ...(sourceBook ? { sourceBook } : {}),
      content,
      enabled,
      constant,
      ...(order !== undefined ? { order } : {}),
      updatedAt: now,
    });
  };

  const collectFromBookContainer = (
    rawNode: unknown,
    inheritedBookName?: string,
    depth = 0,
  ) => {
    if (depth > 6 || rawNode === null || rawNode === undefined) return;
    const node = parseMaybeJson(rawNode);
    if (!node || typeof node !== 'object') return;

    if (seenObjects.has(node)) return;
    seenObjects.add(node);

    if (Array.isArray(node)) {
      // Tuple form from TavernHelper: ['worldbook' | 'lorebook' | ..., payload]
      if (
        node.length === 2 &&
        typeof node[0] === 'string' &&
        /(?:world\s*book|world\s*info|lorebook|character_book)/i.test(node[0])
      ) {
        collectFromBookContainer(node[1], node[0].trim(), depth + 1);
        return;
      }

      node.forEach((item, idx) => {
        if (looksLikeLorebookEntryObject(item)) {
          pushEntryRecord(item, inheritedBookName, idx);
        } else if (item && typeof item === 'object') {
          collectFromBookContainer(item, inheritedBookName, depth + 1);
        }
      });
      return;
    }

    const obj = node as Record<string, unknown>;
    const localBookName =
      (typeof obj.name === 'string' && obj.name.trim()
        ? obj.name.trim()
        : typeof obj.book_name === 'string' && obj.book_name.trim()
          ? obj.book_name.trim()
          : inheritedBookName) || undefined;

    if (looksLikeLorebookEntryObject(obj) && !('entries' in obj)) {
      pushEntryRecord(obj, localBookName, 0);
      return;
    }

    const entriesField = obj.entries;
    if (entriesField !== undefined && entriesField !== null) {
      if (Array.isArray(entriesField)) {
        entriesField.forEach((entryItem, idx) => {
          if (entryItem && typeof entryItem === 'object' && !Array.isArray(entryItem)) {
            pushEntryRecord(
              entryItem as Record<string, unknown>,
              localBookName,
              idx,
            );
          }
        });
      } else if (typeof entriesField === 'object') {
        const sortedEntries = Object.entries(
          entriesField as Record<string, unknown>,
        ).sort(([aKey, aVal], [bKey, bVal]) => {
          const aRec =
            aVal && typeof aVal === 'object'
              ? (aVal as Record<string, unknown>)
              : null;
          const bRec =
            bVal && typeof bVal === 'object'
              ? (bVal as Record<string, unknown>)
              : null;
          const aOrder =
            parseFiniteOrderNumber(aRec?.uid) ??
            parseFiniteOrderNumber(aRec?.displayIndex) ??
            parseFiniteOrderNumber(aKey);
          const bOrder =
            parseFiniteOrderNumber(bRec?.uid) ??
            parseFiniteOrderNumber(bRec?.displayIndex) ??
            parseFiniteOrderNumber(bKey);
          if (aOrder !== undefined && bOrder !== undefined) {
            return aOrder - bOrder;
          }
          return aKey.localeCompare(bKey);
        });
        sortedEntries.forEach(([, val], idx) => {
          if (val && typeof val === 'object' && !Array.isArray(val)) {
            pushEntryRecord(val as Record<string, unknown>, localBookName, idx);
          }
        });
      }
    }

    // Check nested named books or extended lorebook containers inside this object
    for (const [k, v] of Object.entries(obj)) {
      if (k === 'entries' || !v || (typeof v !== 'object' && typeof v !== 'string')) {
        continue;
      }
      if (
        /^(?:character_book|world_info|worldInfo|worldbook|worldbooks|lorebook|lorebooks|extra_lorebooks|additional_lorebooks|embedded_lorebook|world_lorebook)$/i.test(
          k,
        )
      ) {
        collectFromBookContainer(v, localBookName, depth + 1);
      } else if (
        depth > 0 &&
        v &&
        typeof v === 'object' &&
        !Array.isArray(v) &&
        ('entries' in (v as Record<string, unknown>) ||
          Object.values(v as Record<string, unknown>).some((sub) =>
            looksLikeLorebookEntryObject(sub),
          ))
      ) {
        collectFromBookContainer(v, k, depth + 1);
      }
    }
  };

  const scanHelperContainer = (helperRaw: unknown, depth = 0) => {
    if (depth > 4 || !helperRaw || typeof helperRaw !== 'object') return;
    if (Array.isArray(helperRaw)) {
      if (
        helperRaw.length === 2 &&
        typeof helperRaw[0] === 'string' &&
        /(?:world\s*book|world\s*info|lorebook|character_book)/i.test(helperRaw[0])
      ) {
        collectFromBookContainer(helperRaw[1], helperRaw[0].trim(), 0);
        return;
      }
      for (const item of helperRaw) {
        scanHelperContainer(item, depth + 1);
      }
      return;
    }
    const helperObj = helperRaw as Record<string, unknown>;
    for (const key of [
      'character_book',
      'world_info',
      'worldInfo',
      'worldbook',
      'worldbooks',
      'lorebook',
      'lorebooks',
      'extra_lorebooks',
    ]) {
      if (helperObj[key] !== undefined) {
        collectFromBookContainer(helperObj[key], undefined, 0);
      }
    }
    for (const nestedKey of ['TavernHelper', 'tavern_helper', 'tavernHelper']) {
      if (helperObj[nestedKey] && typeof helperObj[nestedKey] === 'object') {
        scanHelperContainer(helperObj[nestedKey], depth + 1);
      }
    }
  };

  const primaryData = data && typeof data === 'object' ? data : raw;
  const roots = primaryData === raw ? [raw] : [primaryData, raw];

  // 1. Primary character_book.entries first
  for (const r of roots) {
    if (r.character_book !== undefined) {
      collectFromBookContainer(r.character_book, undefined, 0);
    }
  }

  // 2. Extended lorebook fields on root/data & extensions
  for (const r of roots) {
    for (const extBookKey of [
      'world_info',
      'worldInfo',
      'worldbook',
      'worldbooks',
      'lorebook',
      'lorebooks',
      'extra_lorebooks',
      'additional_lorebooks',
      'embedded_lorebook',
      'world_lorebook',
      'entries',
    ]) {
      if (r[extBookKey] !== undefined) {
        collectFromBookContainer(r[extBookKey], undefined, 0);
      }
    }
    if (r.extensions && typeof r.extensions === 'object') {
      const extObj = r.extensions as Record<string, unknown>;
      for (const extBookKey of [
        'character_book',
        'world_info',
        'worldInfo',
        'worldbook',
        'worldbooks',
        'lorebook',
        'lorebooks',
        'extra_lorebooks',
        'additional_lorebooks',
        'embedded_lorebook',
        'world_lorebook',
      ]) {
        if (extObj[extBookKey] !== undefined) {
          collectFromBookContainer(extObj[extBookKey], undefined, 0);
        }
      }
      scanHelperContainer(extObj, 0);
    }
  }

  return out;
}

/**
 * Serializes WorldLorebookEntry[] into standard SillyTavern World Info JSON format.
 */
export function buildSillyTavernLorebookPayload(
  entries: WorldLorebookEntry[],
  bookName?: string,
): Record<string, unknown> {
  const entriesMap: Record<string, Record<string, unknown>> = {};

  entries.forEach((entry, idx) => {
    const order =
      typeof entry.order === 'number' && Number.isFinite(entry.order)
        ? entry.order
        : 100 + idx;
    entriesMap[String(idx)] = {
      uid: idx,
      key: entry.keywords || [],
      keysecondary: entry.secondaryKeywords || [],
      comment: entry.name || `Entry ${idx + 1}`,
      content: entry.content || '',
      constant: Boolean(entry.constant),
      vectorized: false,
      selective: Boolean(entry.selective),
      selectiveLogic: typeof entry.selectiveLogic === 'number' ? entry.selectiveLogic : 0,
      addMemo: true,
      order,
      position: 0,
      disable: !entry.enabled,
      excludeRecursion: false,
      preventRecursion: false,
      delayUntilRecursion: false,
      probability: 100,
      useProbability: true,
      depth: 4,
      group: '',
      groupOverride: false,
      groupWeight: 100,
      scanDepth: null,
      caseSensitive: false,
      matchWholeWords: null,
      useGroupScoring: null,
      automationId: '',
      role: null,
      sticky: 0,
      cooldown: 0,
      delay: 0,
      displayIndex: idx,
    };
  });

  return {
    ...(bookName?.trim() ? { name: bookName.trim() } : {}),
    entries: entriesMap,
  };
}

export function downloadSillyTavernLorebookJson(
  entries: WorldLorebookEntry[],
  worldName?: string,
): void {
  const cleanTitle = (worldName || 'lorebook')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u00C0-\u1EF9]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const filename = `${cleanTitle || 'lorebook'}-sillytavern-lorebook.json`;
  const payload = buildSillyTavernLorebookPayload(entries, worldName);
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function stripMetaTagsForScan(text: string): string {
  return String(text || '')
    .replace(STRIP_META_FOR_SCAN_RE, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function doesKeywordMatchText(
  keyword: string,
  haystackRaw: string,
  haystackLower: string,
): boolean {
  const kw = keyword.trim();
  if (!kw) return false;

  // Support optional SillyTavern regex keyword syntax: /pattern/flags
  if (kw.length >= 3 && kw.startsWith('/')) {
    const lastSlash = kw.lastIndexOf('/');
    if (lastSlash > 1) {
      const pattern = kw.slice(1, lastSlash);
      const flagsRaw = kw.slice(lastSlash + 1);
      if (/^[gimsuy]*$/.test(flagsRaw)) {
        try {
          const flags = flagsRaw.includes('i') ? flagsRaw : `${flagsRaw}i`;
          const re = new RegExp(pattern, flags);
          return re.test(haystackRaw);
        } catch {
          // Fall back to literal match below
        }
      }
    }
  }

  const kwLower = kw.toLowerCase();
  // Short plain ASCII tokens (<= 3 chars, e.g. "AI", "MC", "HP", "K") use word boundary matching
  // to avoid false triggers inside unrelated words.
  if (kwLower.length <= 3 && /^[a-z0-9_]+$/i.test(kwLower)) {
    const boundaryRe = new RegExp(
      `(^|[^\\p{L}\\p{N}_])${escapeRegExp(kwLower)}($|[^\\p{L}\\p{N}_])`,
      'iu',
    );
    return boundaryRe.test(haystackRaw);
  }

  return haystackLower.includes(kwLower);
}

/**
 * Scans enabled Lorebook entries against the last `recentPages` story turns (default 3)
 * plus the current player input. Entries with `constant: true` are always activated.
 */
export function matchWorldLorebookEntries(options: {
  entries?: WorldLorebookEntry[] | null;
  turns?: Turn[] | null;
  turnIndex: number;
  currentUserInput?: string;
  openingScenario?: string;
  recentPages?: number;
}): MatchedLorebookResult {
  const {
    entries,
    turns = [],
    turnIndex,
    currentUserInput = '',
    openingScenario = '',
    recentPages = 3,
  } = options;

  const list = Array.isArray(entries) ? entries : [];
  if (list.length === 0) {
    return { matchedEntries: [], matchedKeywordsById: {} };
  }

  const safeTurns = Array.isArray(turns) ? turns : [];
  const startIdx = Math.max(0, turnIndex - Math.max(1, recentPages));
  const recentSlice = safeTurns.slice(startIdx, Math.max(0, turnIndex));

  const scanParts: string[] = [];
  for (const t of recentSlice) {
    if (!t) continue;
    if (t.user) scanParts.push(stripMetaTagsForScan(t.user));
    if (t.assistant) scanParts.push(stripMetaTagsForScan(t.assistant));
  }

  const activeUserText =
    currentUserInput.trim() || safeTurns[turnIndex]?.user?.trim() || '';
  if (activeUserText) {
    scanParts.push(stripMetaTagsForScan(activeUserText));
  }

  if (turnIndex === 0 && openingScenario.trim()) {
    scanParts.push(stripMetaTagsForScan(openingScenario));
  }

  const haystackRaw = scanParts.filter(Boolean).join('\n');
  const haystackLower = haystackRaw.toLowerCase();

  const matchedEntries: WorldLorebookEntry[] = [];
  const matchedKeywordsById: Record<string, string[]> = {};

  const indexed = list.map((entry, idx) => ({ entry, idx }));
  indexed.sort((a, b) => {
    if (a.entry.constant !== b.entry.constant) {
      return a.entry.constant ? -1 : 1;
    }
    const orderA =
      typeof a.entry.order === 'number' ? a.entry.order : 1000 + a.idx;
    const orderB =
      typeof b.entry.order === 'number' ? b.entry.order : 1000 + b.idx;
    if (orderA !== orderB) return orderA - orderB;
    return a.idx - b.idx;
  });

  for (const { entry } of indexed) {
    if (!entry || !entry.enabled || !entry.content?.trim()) continue;

    if (entry.constant) {
      matchedEntries.push(entry);
      matchedKeywordsById[entry.id] = ['Luôn kích hoạt'];
      continue;
    }

    const primaryList = Array.isArray(entry.keywords) ? entry.keywords : [];
    const secondaryList = Array.isArray(entry.secondaryKeywords)
      ? entry.secondaryKeywords
      : [];

    if (!haystackRaw || (primaryList.length === 0 && secondaryList.length === 0)) {
      continue;
    }

    const primaryHits: string[] = [];
    for (const kw of primaryList) {
      if (doesKeywordMatchText(kw, haystackRaw, haystackLower)) {
        primaryHits.push(kw);
      }
    }

    const secondaryHits: string[] = [];
    for (const kw of secondaryList) {
      if (doesKeywordMatchText(kw, haystackRaw, haystackLower)) {
        secondaryHits.push(kw);
      }
    }

    let isMatch = false;
    if (entry.selective && secondaryList.length > 0) {
      const primarySatisfied = primaryList.length === 0 || primaryHits.length > 0;
      const logic = typeof entry.selectiveLogic === 'number' ? entry.selectiveLogic : 0;
      let secondarySatisfied = true;
      if (logic === 0) {
        // AND ANY
        secondarySatisfied = secondaryHits.length > 0;
      } else if (logic === 1) {
        // NOT ALL
        secondarySatisfied = secondaryHits.length < secondaryList.length;
      } else if (logic === 2) {
        // NOT ANY
        secondarySatisfied = secondaryHits.length === 0;
      } else if (logic === 3) {
        // AND ALL
        secondarySatisfied = secondaryHits.length === secondaryList.length;
      }
      isMatch = primarySatisfied && secondarySatisfied;
    } else if (primaryList.length > 0) {
      isMatch = primaryHits.length > 0;
    } else {
      isMatch = secondaryHits.length > 0;
    }

    if (isMatch) {
      const combinedHits =
        primaryHits.length > 0 || secondaryHits.length > 0
          ? [...primaryHits, ...secondaryHits]
          : ['Khớp điều kiện lọc'];
      matchedEntries.push(entry);
      matchedKeywordsById[entry.id] = combinedHits;
    }
  }

  return { matchedEntries, matchedKeywordsById };
}

/**
 * Formats matched Lorebook entries into a concise `[Từ điển Thế giới (Lorebook)]` System Prompt block.
 */
export function buildLorebookSystemPromptBlock(
  matchedEntries: WorldLorebookEntry[],
  options?: {
    macroContext?: SillyTavernMacroContext;
    sharedVars?: Map<string, string>;
    cardVars?: Record<string, unknown>;
  },
): string {
  if (!Array.isArray(matchedEntries) || matchedEntries.length === 0) return '';

  const lines: string[] = [
    '[Từ điển Thế giới (Lorebook)]',
    'Các mục thiết lập thế giới dưới đây đã được kích hoạt theo ngữ cảnh hiện tại. Hãy bám sát chính xác các chi tiết, tên gọi và quy tắc này khi dẫn truyện:',
  ];

  for (const entry of matchedEntries) {
    const rawTitle = entry.name?.trim() || 'Mục thiết lập';
    const rawBody = entry.content.trim();
    if (!rawBody) continue;
    const title = options?.macroContext
      ? resolveSillyTavernMacros(rawTitle, options.macroContext, options.sharedVars, {
          cardVars: options.cardVars,
        }) || rawTitle
      : rawTitle;
    const body = options?.macroContext
      ? resolveSillyTavernMacros(rawBody, options.macroContext, options.sharedVars, {
          cardVars: options.cardVars,
        })
      : rawBody;
    if (!body) continue;
    lines.push(`- ${title}:\n${body}`);
  }

  return lines.length > 2 ? lines.join('\n\n') : '';
}

/**
 * Collects ALL enabled Lorebook entries (constant entries first, then ordered keyword entries)
 * into a structured text block for the AI Worldbuilder ("AI dựng thế giới").
 */
export function buildLorebookWorldSetupBlock(
  entries?: WorldLorebookEntry[] | null,
  maxChars = 48_000,
): { text: string; includedCount: number } {
  const list = Array.isArray(entries) ? entries : [];
  const enabled = list
    .map((entry, idx) => ({ entry, idx }))
    .filter(
      ({ entry }) =>
        Boolean(entry) &&
        entry.enabled !== false &&
        Boolean(entry.content?.trim()),
    );

  if (enabled.length === 0) {
    return { text: '', includedCount: 0 };
  }

  enabled.sort((a, b) => {
    if (Boolean(a.entry.constant) !== Boolean(b.entry.constant)) {
      return a.entry.constant ? -1 : 1;
    }
    const orderA =
      typeof a.entry.order === 'number' ? a.entry.order : 1000 + a.idx;
    const orderB =
      typeof b.entry.order === 'number' ? b.entry.order : 1000 + b.idx;
    if (orderA !== orderB) return orderA - orderB;
    return a.idx - b.idx;
  });

  const blocks: string[] = [];
  let usedChars = 0;
  let includedCount = 0;

  for (const { entry } of enabled) {
    const title = entry.name?.trim() || 'Mục thiết lập';
    const tag = entry.constant
      ? '[Luôn kích hoạt]'
      : Array.isArray(entry.keywords) && entry.keywords.length > 0
        ? `[Từ khóa: ${entry.keywords.slice(0, 10).join(', ')}]`
        : '[Đang bật]';
    const body = entry.content.trim();
    const block = `### ${title} ${tag}\n${body}`;

    if (usedChars + block.length + 2 <= maxChars) {
      blocks.push(block);
      usedChars += block.length + 2;
      includedCount += 1;
    } else {
      const remaining = maxChars - usedChars - 40;
      if (remaining > 180) {
        blocks.push(`${block.slice(0, remaining).trim()}...`);
        includedCount += 1;
      }
      break;
    }
  }

  return {
    text: blocks.join('\n\n'),
    includedCount,
  };
}

const GENRE_BUILTIN_ID_PREFIXES: Partial<Record<WorldGenreId, readonly string[]>> = {
  one_piece: ['op_builtin_'],
  xianxia: ['tutien_builtin_'],
  pokemon: ['pokemon_builtin_'],
  hong_kong: ['hk_triad_builtin_'],
  esports: ['esports_builtin_'],
  court_intrigue: ['court_intrigue_builtin_'],
  dong_kinh: ['dong_kinh_builtin_'],
  hunter_jujutsu: ['hunter_jujutsu_builtin_'],
  showbiz: ['showbiz_builtin_'],
  football: ['football_builtin_'],
  apocalypse: ['builtin_apoc_'],
  xuanhuan: ['douluo_builtin_'],
  different_life: ['builtin_difflife_'],
  scifi: ['builtin_cyberpunk_'],
  webnovel: ['webnovel_builtin_'],
  eidolon_vrmmo: ['eidolon_vrmmo_builtin_'],
  kairo_studio: ['kairo_studio_builtin_'],
};

const ALL_BUILTIN_PREFIXES_WITH_GENRE: Array<{
  genre: WorldGenreId;
  prefix: string;
}> = Object.entries(GENRE_BUILTIN_ID_PREFIXES).flatMap(([g, prefixes]) =>
  (prefixes || []).map((prefix) => ({
    genre: g as WorldGenreId,
    prefix,
  })),
);

const MODERN_GENRE_IDS = new Set<string>([
  'showbiz',
  'football',
  'webnovel',
  'slice_of_life',
  'urban',
  'different_life',
  'esports',
  'scifi',
  'hong_kong',
  'hunter_jujutsu',
  'apocalypse',
  'pokemon',
  'eidolon_vrmmo',
  'kairo_studio',
]);

const HISTORICAL_LORE_LEAK_RE =
  /(?:phủ\s*khai\s*phong|cầu\s*kim\s*lương|biện\s*kinh|năm\s*tuyên\s*hòa|đông\s*kinh\s*mộng\s*hoa\s*lục|chợ\s*đêm\s*châu\s*kiều|chùa\s*đại\s*tương\s*quốc|cửu\s*âm\s*chân\s*kinh|ngọc\s*giản\s*tu\s*chân)/i;

/**
 * Strictly filters World Lorebook entries so only entries compatible with `genre` survive:
 * - Removes built-in lorebook entries belonging to any OTHER genre.
 * - Never auto-enables or injects unrelated built-in lorebooks.
 * - For modern genres, removes historical/cultivation entries leaked from ancient saves.
 */
export function filterWorldLorebookForGenre(
  entries?: WorldLorebookEntry[] | null,
  genre?: WorldGenreId | string | null,
): WorldLorebookEntry[] {
  if (!Array.isArray(entries) || entries.length === 0) return [];
  const normalizedGenre = String(genre || '').trim().toLowerCase() as WorldGenreId | '';
  const isModern = Boolean(normalizedGenre && MODERN_GENRE_IDS.has(normalizedGenre));

  return entries.filter((entry) => {
    if (!entry || typeof entry !== 'object') return false;
    const id = String(entry.id || '').trim();
    const idLower = id.toLowerCase();

    for (const spec of ALL_BUILTIN_PREFIXES_WITH_GENRE) {
      if (idLower.startsWith(spec.prefix)) {
        if (!normalizedGenre || spec.genre !== normalizedGenre) {
          return false;
        }
      }
    }

    if (
      (/cuu_?am|nine_?yin/i.test(idLower) || /bát\s*mạch|võ\s*lâm/i.test(idLower)) &&
      normalizedGenre !== 'ancient'
    ) {
      return false;
    }

    if (isModern) {
      const combined = `${entry.name || ''} ${(entry.keywords || []).join(' ')} ${entry.content || ''}`;
      if (HISTORICAL_LORE_LEAK_RE.test(combined)) {
        return false;
      }
    }

    return true;
  });
}


