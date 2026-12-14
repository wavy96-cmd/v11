import type { WorldLorebookEntry } from '../types/ark';
import { extractCharacterCardLorebookEntries } from './lorebook';
import {
  applySillyTavernRegexRules,
  extractEmbeddedSillyTavernRegexRules,
  extractTavernHelperScriptsFromParsed,
  type SillyTavernRegexRule,
  type TavernHelperScriptItem,
} from './sillyTavernPreset';

export interface ParsedSillyTavernCharacterCard {
  name: string;
  description: string;
  personality: string;
  scenario: string;
  firstMes: string;
  alternateGreetings: string[];
  systemPrompt: string;
  postHistoryInstructions: string;
  lorebookEntries: WorldLorebookEntry[];
  regexRules: SillyTavernRegexRule[];
  embeddedScripts: TavernHelperScriptItem[];
  initialVariables?: Record<string, unknown>;
  avatarDataUrl?: string;
  specVersion: string;
  sourceFileName: string;
  hasInteractiveHtml: boolean;
}

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function hasPngSignature(bytes: Uint8Array): boolean {
  if (bytes.length < 8) return false;
  for (let i = 0; i < PNG_SIGNATURE.length; i += 1) {
    if (bytes[i] !== PNG_SIGNATURE[i]) return false;
  }
  return true;
}

export function detectInteractiveCardHtmlMarkup(text: string): boolean {
  if (!text || !text.includes('<')) return false;
  const withoutCodeFences = text.replace(/```[\s\S]*?```/g, '');
  if (
    /<(?:style|script|button|form|input|select|textarea|fieldset)\b[^>]*>/i.test(
      withoutCodeFences,
    ) ||
    /<iframe\b[^>]*\bsrcdoc\s*=/i.test(withoutCodeFences) ||
    /<!DOCTYPE\b|<html[\s>]/i.test(withoutCodeFences)
  ) {
    return true;
  }
  return /<(?:div|section|article|table|details)\b[^>]*\b(?:class|id|style|onclick|data-[a-z0-9_-]+)\s*=/i.test(
    withoutCodeFences,
  );
}

function readUint32BE(bytes: Uint8Array, offset: number): number {
  return (
    ((bytes[offset] << 24) |
      (bytes[offset + 1] << 16) |
      (bytes[offset + 2] << 8) |
      bytes[offset + 3]) >>>
    0
  );
}

function decodeLatin1(bytes: Uint8Array): string {
  let out = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
    out += String.fromCharCode(...slice);
  }
  return out;
}

async function decompressZlibBytes(bytes: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('Trình duyệt không hỗ trợ giải nén chunk iTXt nén trong file PNG.');
  }
  const formats: Array<'deflate' | 'deflate-raw'> = ['deflate', 'deflate-raw'];
  let lastError: unknown = null;
  for (const format of formats) {
    try {
      const ds = new DecompressionStream(format);
      const copyBuffer = new Uint8Array(bytes).buffer;
      const stream = new Blob([copyBuffer])
        .stream()
        .pipeThrough(ds as unknown as ReadableWritablePair<Uint8Array, Uint8Array>);
      const ab = await new Response(stream).arrayBuffer();
      return new Uint8Array(ab);
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Không giải nén được dữ liệu PNG iTXt.');
}

function decodeBase64Utf8Json(rawPayload: string): Record<string, unknown> {
  const trimmed = rawPayload.trim();
  if (!trimmed) {
    throw new Error('Payload thẻ nhân vật trong ảnh PNG bị rỗng.');
  }

  // Some exporters store raw JSON directly in tEXt/iTXt instead of base64
  if (trimmed.startsWith('{')) {
    const parsedDirect = JSON.parse(trimmed);
    if (parsedDirect && typeof parsedDirect === 'object') {
      return parsedDirect as Record<string, unknown>;
    }
  }

  let normalized = trimmed.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
  const mod = normalized.length % 4;
  if (mod > 0) {
    normalized += '='.repeat(4 - mod);
  }

  const binary = atob(normalized);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const jsonText = new TextDecoder('utf-8').decode(bytes);
  const parsed = JSON.parse(jsonText);
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Dữ liệu JSON bên trong PNG không hợp lệ.');
  }
  return parsed as Record<string, unknown>;
}

async function extractPngCardPayload(buffer: ArrayBuffer): Promise<Record<string, unknown>> {
  const bytes = new Uint8Array(buffer);
  if (!hasPngSignature(bytes)) {
    throw new Error('File không đúng định dạng ảnh PNG hợp lệ.');
  }

  const payloads = new Map<string, string>();
  const utf8Decoder = new TextDecoder('utf-8');
  let offset = 8;

  while (offset + 12 <= bytes.length) {
    const length = readUint32BE(bytes, offset);
    const type = String.fromCharCode(
      bytes[offset + 4],
      bytes[offset + 5],
      bytes[offset + 6],
      bytes[offset + 7],
    );
    const dataStart = offset + 8;
    const dataEnd = dataStart + length;
    if (dataEnd + 4 > bytes.length) break;

    if (type === 'tEXt') {
      const chunk = bytes.subarray(dataStart, dataEnd);
      const nullIdx = chunk.indexOf(0);
      if (nullIdx > 0) {
        const keyword = decodeLatin1(chunk.subarray(0, nullIdx)).trim().toLowerCase();
        if (keyword === 'ccv3' || keyword === 'chara') {
          const text = decodeLatin1(chunk.subarray(nullIdx + 1));
          if (text.trim()) payloads.set(keyword, text);
        }
      }
    } else if (type === 'zTXt') {
      const chunk = bytes.subarray(dataStart, dataEnd);
      const nullIdx = chunk.indexOf(0);
      if (nullIdx > 0 && nullIdx + 2 <= chunk.length) {
        const keyword = decodeLatin1(chunk.subarray(0, nullIdx)).trim().toLowerCase();
        if (keyword === 'ccv3' || keyword === 'chara') {
          try {
            const decompressed = await decompressZlibBytes(
              chunk.subarray(nullIdx + 2),
            );
            const text = utf8Decoder.decode(decompressed);
            if (text.trim()) payloads.set(keyword, text);
          } catch {
            // Skip malformed compressed chunk
          }
        }
      }
    } else if (type === 'iTXt') {
      const chunk = bytes.subarray(dataStart, dataEnd);
      const kwEnd = chunk.indexOf(0);
      if (kwEnd > 0 && kwEnd + 3 < chunk.length) {
        const keyword = decodeLatin1(chunk.subarray(0, kwEnd)).trim().toLowerCase();
        if (keyword === 'ccv3' || keyword === 'chara') {
          const compressionFlag = chunk[kwEnd + 1];
          // chunk[kwEnd + 2] is compressionMethod (0)
          let cursor = kwEnd + 3;
          const langEnd = chunk.indexOf(0, cursor);
          if (langEnd !== -1) {
            cursor = langEnd + 1;
            const transEnd = chunk.indexOf(0, cursor);
            if (transEnd !== -1) {
              cursor = transEnd + 1;
              let textBytes: Uint8Array = chunk.subarray(cursor);
              if (compressionFlag === 1) {
                textBytes = await decompressZlibBytes(textBytes);
              }
              const text = utf8Decoder.decode(textBytes);
              if (text.trim()) payloads.set(keyword, text);
            }
          }
        }
      }
    } else if (type === 'IEND') {
      break;
    }

    offset = dataEnd + 4;
  }

  // Prioritize V3 (ccv3) over V2 (chara)
  const chosenPayload = payloads.get('ccv3') ?? payloads.get('chara');
  if (!chosenPayload) {
    throw new Error(
      'Không tìm thấy dữ liệu Character Card (ccv3 / chara) trong ảnh PNG này.',
    );
  }

  return decodeBase64Utf8Json(chosenPayload);
}

async function createAvatarThumbnailFromBlob(
  blob: Blob,
): Promise<string | undefined> {
  if (typeof document === 'undefined') {
    return undefined;
  }
  let objectUrl = '';
  try {
    objectUrl = URL.createObjectURL(blob);
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Không tải được ảnh đại diện Card.'));
      el.src = objectUrl;
    });
    const maxEdge = 240;
    const w = img.naturalWidth || img.width || maxEdge;
    const h = img.naturalHeight || img.height || maxEdge;
    const scale = Math.min(1, maxEdge / Math.max(w, h));
    const targetW = Math.max(1, Math.round(w * scale));
    const targetH = Math.max(1, Math.round(h * scale));
    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;
    ctx.drawImage(img, 0, 0, targetW, targetH);
    const webp = canvas.toDataURL('image/webp', 0.84);
    if (webp.startsWith('data:image/webp')) return webp;
    return canvas.toDataURL('image/jpeg', 0.86);
  } catch {
    return undefined;
  } finally {
    if (objectUrl) {
      try {
        URL.revokeObjectURL(objectUrl);
      } catch {
        // ignore
      }
    }
  }
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function normalizeParsedCardObject(
  raw: Record<string, unknown>,
  sourceFileName: string,
  avatarDataUrl?: string,
): ParsedSillyTavernCharacterCard {
  const nestedData =
    raw.data && typeof raw.data === 'object' && !Array.isArray(raw.data)
      ? (raw.data as Record<string, unknown>)
      : null;

  const data = nestedData || raw;
  const specRaw = asString(raw.spec).trim();
  const specVersion =
    specRaw === 'chara_card_v3'
      ? 'V3'
      : specRaw === 'chara_card_v2' || nestedData
        ? 'V2'
        : 'V1';

  const fallbackName =
    sourceFileName.replace(/\.(png|json)$/i, '').trim() || 'Thế Giới Mới';
  const name =
    asString(data.name).trim() || asString(raw.name).trim() || fallbackName;

  const description = asString(data.description);
  const personality = asString(data.personality);
  const scenario = asString(data.scenario);
  const firstMes = asString(data.first_mes);

  const alternateGreetingsRaw = Array.isArray(data.alternate_greetings)
    ? data.alternate_greetings
    : Array.isArray(raw.alternate_greetings)
      ? raw.alternate_greetings
      : [];
  const alternateGreetings = alternateGreetingsRaw.filter(
    (item): item is string => typeof item === 'string' && item.trim().length > 0,
  );

  const systemPrompt = asString(data.system_prompt);
  const postHistoryInstructions = asString(data.post_history_instructions);

  // Extract 100% of character_book.entries + extended card lorebook fields -> WorldLorebookEntry[]
  const lorebookEntries = extractCharacterCardLorebookEntries(raw, data);

  // Extract extensions.regex_scripts & TavernHelper embedded scripts/variables from BOTH data.extensions and raw.extensions
  const dataExt =
    data.extensions && typeof data.extensions === 'object'
      ? (data.extensions as Record<string, unknown>)
      : undefined;
  const rawExt =
    raw.extensions && typeof raw.extensions === 'object'
      ? (raw.extensions as Record<string, unknown>)
      : undefined;

  const extractExtensionSources = [
    dataExt,
    rawExt,
    data.regex_scripts ? { regex_scripts: data.regex_scripts } : undefined,
    raw.regex_scripts ? { regex_scripts: raw.regex_scripts } : undefined,
    data.regexRules ? { regexRules: data.regexRules } : undefined,
    raw.regexRules ? { regexRules: raw.regexRules } : undefined,
    data.scripts ? { scripts: data.scripts } : undefined,
    raw.scripts ? { scripts: raw.scripts } : undefined,
  ].filter(Boolean);

  const regexRules = extractEmbeddedSillyTavernRegexRules(extractExtensionSources);
  const embeddedScripts = extractTavernHelperScriptsFromParsed(
    extractExtensionSources,
    sourceFileName,
  );

  // Extract optional initial variables bundled in extensions.TavernHelper / extensions.tavern_helper
  const initialVariables: Record<string, unknown> = {};
  const extractHelperVars = (node: unknown, depth = 0) => {
    if (!node || typeof node !== 'object' || depth > 5) return;
    if (Array.isArray(node)) {
      if (
        node.length === 2 &&
        typeof node[0] === 'string' &&
        node[0].trim().toLowerCase() === 'variables' &&
        node[1] &&
        typeof node[1] === 'object' &&
        !Array.isArray(node[1])
      ) {
        Object.assign(initialVariables, node[1] as Record<string, unknown>);
        return;
      }
      for (const item of node) {
        extractHelperVars(item, depth + 1);
      }
      return;
    }
    const rec = node as Record<string, unknown>;
    if (
      rec.variables &&
      typeof rec.variables === 'object' &&
      !Array.isArray(rec.variables)
    ) {
      Object.assign(initialVariables, rec.variables as Record<string, unknown>);
    }
    for (const k of ['TavernHelper', 'tavern_helper', 'tavernHelper']) {
      if (rec[k] && typeof rec[k] === 'object') {
        extractHelperVars(rec[k], depth + 1);
      }
    }
  };
  extractHelperVars(dataExt);
  extractHelperVars(rawExt);

  const checkGreetingInteractive = (greeting: string): boolean => {
    if (!greeting) return false;
    if (detectInteractiveCardHtmlMarkup(greeting)) return true;
    if (regexRules.length > 0) {
      const rendered = applySillyTavernRegexRules(greeting, 'display', regexRules);
      if (rendered !== greeting && detectInteractiveCardHtmlMarkup(rendered)) {
        return true;
      }
    }
    return false;
  };

  const hasInteractiveHtml =
    checkGreetingInteractive(firstMes) ||
    alternateGreetings.some((g) => checkGreetingInteractive(g));

  return {
    name,
    description,
    personality,
    scenario,
    firstMes,
    alternateGreetings,
    systemPrompt,
    postHistoryInstructions,
    lorebookEntries,
    regexRules,
    embeddedScripts,
    ...(Object.keys(initialVariables).length > 0 ? { initialVariables } : {}),
    ...(avatarDataUrl ? { avatarDataUrl } : {}),
    specVersion,
    sourceFileName,
    hasInteractiveHtml,
  };
}

export async function parseSillyTavernCharacterCardBuffer(
  buffer: ArrayBuffer,
  sourceFileName: string,
  mimeType = '',
): Promise<ParsedSillyTavernCharacterCard> {
  const bytes = new Uint8Array(buffer);
  const isPng =
    hasPngSignature(bytes) ||
    mimeType.toLowerCase() === 'image/png' ||
    sourceFileName.toLowerCase().endsWith('.png');

  if (isPng) {
    const pngBlob = new Blob([buffer], { type: 'image/png' });
    const [rawObj, avatarDataUrl] = await Promise.all([
      extractPngCardPayload(buffer),
      createAvatarThumbnailFromBlob(pngBlob),
    ]);
    return normalizeParsedCardObject(rawObj, sourceFileName, avatarDataUrl);
  }

  const text = new TextDecoder('utf-8').decode(bytes).trim();
  if (/^(?:<!doctype|<html)/i.test(text)) {
    throw new Error(
      'Link trả về trang HTML thay vì tệp .png hoặc .json trực tiếp. Hãy sao chép đúng link trực tiếp tới ảnh .png hoặc tải tệp về máy.',
    );
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('Dữ liệu không phải ảnh PNG có gắn Card hay tệp JSON hợp lệ.');
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('File JSON không phải định dạng Character Card SillyTavern.');
  }
  return normalizeParsedCardObject(
    parsed as Record<string, unknown>,
    sourceFileName,
  );
}

export async function parseSillyTavernCharacterCardFile(
  file: File,
): Promise<ParsedSillyTavernCharacterCard> {
  const buffer = await file.arrayBuffer();
  return parseSillyTavernCharacterCardBuffer(buffer, file.name, file.type);
}

async function fetchUrlArrayBufferWithTimeout(
  targetUrl: string,
  timeoutMs = 15000,
): Promise<{ buffer: ArrayBuffer; contentType: string }> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(targetUrl, {
      mode: 'cors',
      credentials: 'omit',
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const contentType = res.headers.get('content-type') || '';
    const buffer = await res.arrayBuffer();
    if (!buffer.byteLength) {
      throw new Error('Tệp tải về bị rỗng.');
    }
    return { buffer, contentType };
  } finally {
    window.clearTimeout(timer);
  }
}

export async function parseSillyTavernCharacterCardFromUrl(
  rawUrl: string,
): Promise<ParsedSillyTavernCharacterCard> {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    throw new Error('Vui lòng dán URL ảnh Card (.png) hoặc file .json.');
  }
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(trimmed);
  } catch {
    throw new Error('URL không hợp lệ. Vui lòng nhập đường dẫn bắt đầu bằng https:// hoặc http://.');
  }
  if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
    throw new Error('Chỉ hỗ trợ đường dẫn http:// hoặc https://.');
  }

  const rawPathName = decodeURIComponent(
    parsedUrl.pathname.split('/').pop() || '',
  ).trim();
  const sourceFileName = rawPathName || 'remote_card.png';

  const candidates = [
    trimmed,
    `https://corsproxy.io/?url=${encodeURIComponent(trimmed)}`,
    `https://api.allorigins.win/raw?url=${encodeURIComponent(trimmed)}`,
  ];

  let lastCardFormatError: Error | null = null;
  let lastNetworkOrCorsError: unknown = null;

  for (const candidateUrl of candidates) {
    try {
      const { buffer, contentType } = await fetchUrlArrayBufferWithTimeout(
        candidateUrl,
        15000,
      );
      try {
        return await parseSillyTavernCharacterCardBuffer(
          buffer,
          sourceFileName,
          contentType,
        );
      } catch (parseErr) {
        // Distinguish between HTML proxy error page (keep trying next candidate) vs real PNG missing chara chunk
        const bytes = new Uint8Array(buffer);
        if (hasPngSignature(bytes)) {
          lastCardFormatError =
            parseErr instanceof Error ? parseErr : new Error(String(parseErr));
          break;
        }
        lastCardFormatError =
          parseErr instanceof Error ? parseErr : new Error(String(parseErr));
      }
    } catch (netErr) {
      lastNetworkOrCorsError = netErr;
    }
  }

  if (lastCardFormatError) {
    throw lastCardFormatError;
  }

  const errMsg =
    lastNetworkOrCorsError instanceof Error
      ? lastNetworkOrCorsError.message
      : '';
  if (/abort/i.test(errMsg)) {
    throw new Error(
      'Hết thời gian tải ảnh Card từ URL. Vui lòng tải tệp .png về máy rồi chọn từ thiết bị.',
    );
  }
  throw new Error(
    'Trang chứa ảnh chặn tải trực tiếp từ trình duyệt (CORS). Vui lòng mở link lưu ảnh .png về máy rồi chọn tệp từ thiết bị.',
  );
}

/**
 * Replace {{char}} always, and replace {{user}} ONLY when userName is provided.
 * If userName is blank, preserve {{user}} so any character creator embedded in first_mes works natively.
 */
export function applyCharacterCardTemplateMacros(
  text: string,
  options: { userName?: string; charName?: string },
): string {
  if (!text) return '';
  let out = text;
  const trimmedChar = (options.charName || '').trim();
  const trimmedUser = (options.userName || '').trim();

  if (trimmedChar) {
    out = out.replace(/\{\{\s*char\s*\}\}|<BOT>/gi, trimmedChar);
  }
  if (trimmedUser) {
    out = out.replace(/\{\{\s*user\s*\}\}|<USER>/gi, trimmedUser);
  }
  return out;
}

export function buildGreetingPreviewText(
  rawText: string,
  maxLength = 150,
  regexRules?: SillyTavernRegexRule[],
): string {
  if (!rawText) return '(Lời mở đầu trống)';
  const effectiveText =
    Array.isArray(regexRules) && regexRules.length > 0
      ? applySillyTavernRegexRules(rawText, 'display', regexRules)
      : rawText;
  const stripped = effectiveText
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!stripped) return '(Giao diện HTML/Trình khởi tạo nhân vật tương tác)';
  if (stripped.length <= maxLength) return stripped;
  return `${stripped.slice(0, maxLength).trimEnd()}…`;
}
