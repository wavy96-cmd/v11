import _ from 'lodash';
import { z } from 'zod';
import type {
  LkPrismMeta,
  LkPrismMetaBundle,
  LkPrismMetaItem,
  LkPrismMetaTab,
  PresetModule,
  SillyTavernPresetPack,
  SillyTavernPromptItem,
  SillyTavernPromptRole,
  SillyTavernRegexRule,
  SillyTavernRegexScope,
  TawaPreset,
} from '../types/ark';
import { repairTruncatedJson } from './saveParser';

const KNOWN_ST_MARKER_IDS = new Set([
  'chatHistory',
  'dialogueExamples',
  'worldInfoBefore',
  'worldInfoAfter',
  'charDescription',
  'charPersonality',
  'scenario',
  'personaDescription',
]);

const KNOWN_ST_MARKER_LABELS: Record<string, string> = {
  chatHistory: 'Chat History (Vị trí chèn Lịch sử truyện)',
  dialogueExamples: 'Dialogue Examples (Ví dụ hội thoại)',
  worldInfoBefore: 'World Info (Before)',
  worldInfoAfter: 'World Info (After)',
  charDescription: 'Character Description',
  charPersonality: 'Character Personality',
  scenario: 'Scenario',
  personaDescription: 'Persona Description',
};

function normalizePromptRole(raw: unknown): SillyTavernPromptRole {
  const val = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
  if (val === 'user') return 'user';
  if (val === 'assistant' || val === 'model') return 'assistant';
  return 'system';
}

function derivePresetNameFromFile(fileName?: string): string {
  if (!fileName || !fileName.trim()) return '';
  return fileName
    .trim()
    .replace(/\.json$/i, '')
    .replace(/[_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 96);
}

export function isSillyTavernPresetObject(obj: unknown): boolean {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false;
  const rec = obj as Record<string, unknown>;
  // Never misclassify Ark Lite export bundles or full Ark Lite saves
  if (rec.format === 'ark_lite_user_presets_v1') return false;
  if (Array.isArray(rec.turns) && rec.tawaPreset && typeof rec.tawaPreset === 'object') {
    return false;
  }
  const hasPrompts = Array.isArray(rec.prompts) && rec.prompts.length > 0;
  const hasPromptOrder = Array.isArray(rec.prompt_order) && rec.prompt_order.length > 0;
  if (!hasPrompts && !hasPromptOrder) return false;
  if (hasPrompts) {
    const firstValid = (rec.prompts as unknown[]).some(
      (item) =>
        item &&
        typeof item === 'object' &&
        ('identifier' in (item as Record<string, unknown>) ||
          'content' in (item as Record<string, unknown>) ||
          'name' in (item as Record<string, unknown>)),
    );
    if (firstValid) return true;
  }
  return hasPromptOrder;
}

interface RawOrderEntry {
  identifier: string;
  enabled?: boolean;
}

function extractCanonicalPromptOrder(rawOrder: unknown): RawOrderEntry[] {
  if (!Array.isArray(rawOrder) || rawOrder.length === 0) return [];

  // Case 1: Flat array of { identifier, enabled }
  const first = rawOrder[0];
  if (
    first &&
    typeof first === 'object' &&
    typeof (first as Record<string, unknown>).identifier === 'string' &&
    !Array.isArray((first as Record<string, unknown>).order)
  ) {
    return rawOrder
      .filter(
        (entry): entry is Record<string, unknown> =>
          Boolean(entry && typeof entry === 'object' && typeof (entry as Record<string, unknown>).identifier === 'string'),
      )
      .map((entry) => ({
        identifier: String(entry.identifier).trim(),
        ...(typeof entry.enabled === 'boolean' ? { enabled: entry.enabled } : {}),
      }))
      .filter((e) => e.identifier.length > 0);
  }

  // Case 2: Standard SillyTavern array of { character_id, order: [...] }
  const buckets = rawOrder
    .filter(
      (b): b is { character_id?: unknown; order?: unknown[] } =>
        Boolean(b && typeof b === 'object' && Array.isArray((b as { order?: unknown }).order)),
    )
    .map((b) => ({
      characterId:
        typeof b.character_id === 'number'
          ? b.character_id
          : Number(b.character_id),
      order: (b.order as unknown[])
        .filter(
          (entry): entry is Record<string, unknown> =>
            Boolean(
              entry &&
                typeof entry === 'object' &&
                typeof (entry as Record<string, unknown>).identifier === 'string',
            ),
        )
        .map((entry) => ({
          identifier: String(entry.identifier).trim(),
          ...(typeof entry.enabled === 'boolean'
            ? { enabled: entry.enabled }
            : {}),
        }))
        .filter((e) => e.identifier.length > 0),
    }))
    .filter((b) => b.order.length > 0);

  if (buckets.length === 0) return [];

  // SillyTavern uses character_id 100001 as the global Chat Completion order
  const globalBucket = buckets.find((b) => b.characterId === 100001);
  if (globalBucket) return globalBucket.order;

  // Otherwise pick the bucket with the most entries (tie-break: last bucket)
  let best = buckets[buckets.length - 1];
  for (const b of buckets) {
    if (b.order.length > best.order.length) {
      best = b;
    }
  }
  return best.order;
}

function normalizeStringArray(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  for (const entry of raw) {
    if (typeof entry === 'string' && entry.trim()) {
      out.push(entry.trim());
    }
  }
  return out;
}

export function parseLkPrismMeta(raw: unknown): LkPrismMeta | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const rec = raw as Record<string, unknown>;

  // Parse bundles (array or keyed object)
  const bundles: LkPrismMetaBundle[] = [];
  const rawBundles = rec.bundles;
  const bundleList: Array<[string | undefined, unknown]> = Array.isArray(rawBundles)
    ? rawBundles.map((b, i) => [
        b && typeof b === 'object' && typeof (b as Record<string, unknown>).id === 'string'
          ? String((b as Record<string, unknown>).id)
          : `bundle_${i + 1}`,
        b,
      ])
    : rawBundles && typeof rawBundles === 'object'
      ? Object.entries(rawBundles as Record<string, unknown>)
      : [];

  for (const [fallbackId, rawB] of bundleList) {
    if (!rawB || typeof rawB !== 'object' || Array.isArray(rawB)) continue;
    const b = rawB as Record<string, unknown>;
    const id =
      (typeof b.id === 'string' && b.id.trim()) ||
      (fallbackId && fallbackId.trim()) ||
      `bundle_${bundles.length + 1}`;
    const name =
      (typeof b.name === 'string' && b.name.trim()) ||
      (typeof b.title === 'string' && b.title.trim()) ||
      (typeof b.label === 'string' && b.label.trim()) ||
      id;
    const desc =
      (typeof b.desc === 'string' && b.desc.trim()) ||
      (typeof b.description === 'string' && b.description.trim()) ||
      (typeof b.sub === 'string' && b.sub.trim()) ||
      undefined;
    const icon =
      (typeof b.icon === 'string' && b.icon.trim()) ||
      (typeof b.emoji === 'string' && b.emoji.trim()) ||
      undefined;
    const tag =
      (typeof b.tag === 'string' && b.tag.trim()) ||
      (typeof b.badge === 'string' && b.badge.trim()) ||
      undefined;
    const enable = normalizeStringArray(b.enable ?? b.on ?? b.enabled);
    const disable = normalizeStringArray(b.disable ?? b.off ?? b.disabled);
    if (enable.length === 0 && disable.length === 0) continue;
    bundles.push({
      id,
      name,
      ...(desc ? { desc } : {}),
      ...(icon ? { icon } : {}),
      ...(tag ? { tag } : {}),
      enable,
      disable,
    });
  }

  // Parse tabs (array or keyed object)
  const tabs: LkPrismMetaTab[] = [];
  const rawTabs = rec.tabs;
  const tabList: Array<[string | undefined, unknown]> = Array.isArray(rawTabs)
    ? rawTabs.map((t, i) => [
        t && typeof t === 'object' && typeof (t as Record<string, unknown>).id === 'string'
          ? String((t as Record<string, unknown>).id)
          : `tab_${i + 1}`,
        t,
      ])
    : rawTabs && typeof rawTabs === 'object'
      ? Object.entries(rawTabs as Record<string, unknown>)
      : [];

  for (const [fallbackId, rawT] of tabList) {
    if (typeof rawT === 'string' && rawT.trim()) {
      tabs.push({
        id: (fallbackId || rawT).trim(),
        name: rawT.trim(),
      });
      continue;
    }
    if (!rawT || typeof rawT !== 'object' || Array.isArray(rawT)) continue;
    const t = rawT as Record<string, unknown>;
    const id =
      (typeof t.id === 'string' && t.id.trim()) ||
      (fallbackId && fallbackId.trim()) ||
      `tab_${tabs.length + 1}`;
    const name =
      (typeof t.name === 'string' && t.name.trim()) ||
      (typeof t.label === 'string' && t.label.trim()) ||
      (typeof t.title === 'string' && t.title.trim()) ||
      id;
    const icon =
      (typeof t.icon === 'string' && t.icon.trim()) ||
      (typeof t.emoji === 'string' && t.emoji.trim()) ||
      undefined;
    const desc =
      (typeof t.desc === 'string' && t.desc.trim()) ||
      (typeof t.description === 'string' && t.description.trim()) ||
      undefined;
    tabs.push({
      id,
      name,
      ...(icon ? { icon } : {}),
      ...(desc ? { desc } : {}),
    });
  }

  // Parse items (array or keyed object)
  const items: LkPrismMetaItem[] = [];
  const rawItems = rec.items;
  const itemList: Array<[string | undefined, unknown]> = Array.isArray(rawItems)
    ? rawItems.map((it) => [
        it && typeof it === 'object'
          ? String(
              (it as Record<string, unknown>).id ||
                (it as Record<string, unknown>).identifier ||
                '',
            )
          : undefined,
        it,
      ])
    : rawItems && typeof rawItems === 'object'
      ? Object.entries(rawItems as Record<string, unknown>)
      : [];

  for (const [fallbackId, rawIt] of itemList) {
    if (!rawIt || typeof rawIt !== 'object' || Array.isArray(rawIt)) continue;
    const it = rawIt as Record<string, unknown>;
    const id =
      (typeof it.id === 'string' && it.id.trim()) ||
      (typeof it.identifier === 'string' && it.identifier.trim()) ||
      (fallbackId && fallbackId.trim()) ||
      '';
    if (!id) continue;
    const tab =
      (typeof it.tab === 'string' && it.tab.trim()) ||
      (typeof it.tabId === 'string' && it.tabId.trim()) ||
      tabs[0]?.id ||
      'general';
    const sec =
      (typeof it.sec === 'string' && it.sec.trim()) ||
      (typeof it.section === 'string' && it.section.trim()) ||
      (typeof it.category === 'string' && it.category.trim()) ||
      'Thiết lập chung';
    const rawKind = String(it.kind || it.type || '').trim().toLowerCase();
    const isTextSlot =
      rawKind === 'text' ||
      rawKind === 'textarea' ||
      rawKind === 'input' ||
      rawKind === 'slot' ||
      /^(?:slot_front|slot_mid|slot_tail)$/i.test(id);
    const isRadio =
      !isTextSlot &&
      (rawKind === 'radio' ||
        rawKind === 'single' ||
        rawKind === 'choice' ||
        Boolean(it.radioGroup || it.radio_group || it.rgroup));
    const kind: 'toggle' | 'radio' | 'text' = isTextSlot
      ? 'text'
      : isRadio
        ? 'radio'
        : 'toggle';
    const radioGroup = isRadio
      ? (typeof it.radioGroup === 'string' && it.radioGroup.trim()) ||
        (typeof it.radio_group === 'string' && it.radio_group.trim()) ||
        (typeof it.rgroup === 'string' && it.rgroup.trim()) ||
        (typeof it.group === 'string' && it.group.trim()) ||
        `${tab}::${sec}`
      : undefined;
    const name =
      (typeof it.name === 'string' && it.name.trim()) ||
      (typeof it.label === 'string' && it.label.trim()) ||
      (typeof it.title === 'string' && it.title.trim()) ||
      id;
    const desc =
      (typeof it.desc === 'string' && it.desc.trim()) ||
      (typeof it.description === 'string' && it.description.trim()) ||
      (typeof it.hint === 'string' && it.hint.trim()) ||
      undefined;
    const placeholder =
      (typeof it.placeholder === 'string' && it.placeholder.trim()) ||
      undefined;

    items.push({
      id,
      tab,
      sec,
      kind,
      name,
      ...(desc ? { desc } : {}),
      ...(radioGroup ? { radioGroup } : {}),
      ...(placeholder ? { placeholder } : {}),
    });
  }

  if (bundles.length === 0 && tabs.length === 0 && items.length === 0) {
    return undefined;
  }

  // Synthesize tabs from items if meta omitted explicit tabs array
  if (tabs.length === 0 && items.length > 0) {
    const seenTabIds = new Set<string>();
    for (const item of items) {
      if (!seenTabIds.has(item.tab)) {
        seenTabIds.add(item.tab);
        tabs.push({ id: item.tab, name: item.tab });
      }
    }
  }

  const emergencyIds = normalizeStringArray(
    rec.emergencyIds ?? rec.emergency_ids ?? rec.emergency,
  );

  return {
    ...(typeof rec.version === 'string' && rec.version.trim()
      ? { version: rec.version.trim() }
      : {}),
    ...(typeof rec.title === 'string' && rec.title.trim()
      ? { title: rec.title.trim() }
      : {}),
    ...(typeof rec.subtitle === 'string' && rec.subtitle.trim()
      ? { subtitle: rec.subtitle.trim() }
      : {}),
    bundles,
    tabs,
    items,
    ...(emergencyIds.length > 0 ? { emergencyIds } : {}),
    raw: rec,
  };
}

export function hasLkPrismMeta(
  pack?: Pick<SillyTavernPresetPack, 'lkPrismMeta'> | null,
): boolean {
  const meta = pack?.lkPrismMeta;
  if (!meta) return false;
  return (
    meta.bundles.length > 0 || meta.tabs.length > 0 || meta.items.length > 0
  );
}

export function parseSillyTavernPresetJson(
  rawText: string,
  fileName?: string,
): { ok: true; pack: SillyTavernPresetPack } | { ok: false; error: string } {
  const trimmed = String(rawText || '').trim();
  if (!trimmed) {
    return { ok: false, error: 'Nội dung JSON trống.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return { ok: false, error: 'Tệp không phải định dạng JSON hợp lệ.' };
  }

  if (!isSillyTavernPresetObject(parsed)) {
    return {
      ok: false,
      error: 'Không phát hiện cấu trúc SillyTavern Chat Completion Preset (prompts / prompt_order).',
    };
  }

  const rec = parsed as Record<string, unknown>;
  const rawPrompts = Array.isArray(rec.prompts) ? rec.prompts : [];
  const promptMap = new Map<string, SillyTavernPromptItem>();
  const rawPromptOrderIds: string[] = [];

  rawPrompts.forEach((rawItem, idx) => {
    if (!rawItem || typeof rawItem !== 'object') return;
    const p = rawItem as Record<string, unknown>;
    const rawId =
      typeof p.identifier === 'string' && p.identifier.trim()
        ? p.identifier.trim()
        : `st_prompt_${idx + 1}`;
    const content = typeof p.content === 'string' ? p.content : '';
    const isMarker =
      Boolean(p.marker) ||
      (KNOWN_ST_MARKER_IDS.has(rawId) && content.trim().length === 0);
    const fallbackName =
      KNOWN_ST_MARKER_LABELS[rawId] ||
      (rawId.length <= 42 ? rawId : `Mục Prompt #${idx + 1}`);
    const name =
      typeof p.name === 'string' && p.name.trim()
        ? p.name.trim().slice(0, 140)
        : fallbackName;

    const item: SillyTavernPromptItem = {
      identifier: rawId,
      name,
      role: normalizePromptRole(p.role),
      content,
      enabled: isMarker && !content.trim()
        ? false
        : typeof p.enabled === 'boolean'
          ? p.enabled
          : true,
      ...(isMarker ? { isMarker: true } : {}),
      ...(typeof p.injection_position === 'number' &&
      Number.isFinite(p.injection_position)
        ? { injectionPosition: p.injection_position }
        : {}),
      ...(typeof p.injection_depth === 'number' &&
      Number.isFinite(p.injection_depth)
        ? { injectionDepth: p.injection_depth }
        : {}),
      ...(typeof p.injection_order === 'number' &&
      Number.isFinite(p.injection_order)
        ? { injectionOrder: p.injection_order }
        : {}),
    };

    if (!promptMap.has(rawId)) {
      promptMap.set(rawId, item);
      rawPromptOrderIds.push(rawId);
    }
  });

  const orderEntries = extractCanonicalPromptOrder(rec.prompt_order);
  const orderedPrompts: SillyTavernPromptItem[] = [];
  const placedIds = new Set<string>();

  for (const entry of orderEntries) {
    if (placedIds.has(entry.identifier)) continue;
    const found = promptMap.get(entry.identifier);
    if (found) {
      placedIds.add(entry.identifier);
      const effectiveEnabled =
        found.isMarker && !found.content.trim()
          ? false
          : typeof entry.enabled === 'boolean'
            ? entry.enabled
            : found.enabled;
      orderedPrompts.push({
        ...found,
        enabled: effectiveEnabled,
      });
    } else if (KNOWN_ST_MARKER_IDS.has(entry.identifier)) {
      placedIds.add(entry.identifier);
      orderedPrompts.push({
        identifier: entry.identifier,
        name: KNOWN_ST_MARKER_LABELS[entry.identifier] || entry.identifier,
        role: 'system',
        content: '',
        enabled: false,
        isMarker: true,
      });
    }
  }

  // Append prompts that exist in `prompts` but were omitted from `prompt_order`
  for (const id of rawPromptOrderIds) {
    if (placedIds.has(id)) continue;
    const found = promptMap.get(id);
    if (!found) continue;
    placedIds.add(id);
    orderedPrompts.push({
      ...found,
      // When prompt_order exists, unlisted items in ST are inactive by default unless explicitly enabled
      enabled:
        orderEntries.length > 0
          ? false
          : found.isMarker && !found.content.trim()
            ? false
            : found.enabled,
    });
  }

  const nonEmptyCount = orderedPrompts.filter(
    (p) => !p.isMarker && p.content.trim().length > 0,
  ).length;
  if (orderedPrompts.length === 0 || nonEmptyCount === 0) {
    return {
      ok: false,
      error: 'Preset SillyTavern không có mục prompt nội dung nào hợp lệ.',
    };
  }

  const rawPackName =
    (typeof rec.name === 'string' && rec.name.trim()) ||
    (typeof rec.preset_name === 'string' && rec.preset_name.trim()) ||
    (typeof rec.title === 'string' && rec.title.trim()) ||
    derivePresetNameFromFile(fileName) ||
    `SillyTavern Preset ${new Date().toLocaleDateString('vi-VN')}`;

  const extObj =
    rec.extensions && typeof rec.extensions === 'object'
      ? (rec.extensions as Record<string, unknown>)
      : null;
  const lkPrismMeta = parseLkPrismMeta(
    extObj?.lk_prism_meta ?? rec.lk_prism_meta ?? rec.lkPrismMeta,
  );

  const pack: SillyTavernPresetPack = {
    id: `st_preset_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: rawPackName.slice(0, 96),
    importedAt: new Date().toISOString(),
    ...(fileName && fileName.trim()
      ? { sourceFileName: fileName.trim().slice(0, 120) }
      : {}),
    prompts: orderedPrompts,
    ...(lkPrismMeta ? { lkPrismMeta } : {}),
  };

  return { ok: true, pack };
}

export function normalizeSillyTavernPresetPacks(
  raw: unknown,
): SillyTavernPresetPack[] {
  if (!Array.isArray(raw)) return [];
  const seenPackIds = new Set<string>();
  const out: SillyTavernPresetPack[] = [];

  raw.forEach((entry, packIdx) => {
    if (!entry || typeof entry !== 'object') return;
    const rec = entry as Record<string, unknown>;
    const rawId =
      typeof rec.id === 'string' && rec.id.trim()
        ? rec.id.trim().slice(0, 96)
        : `st_preset_norm_${packIdx + 1}`;
    if (seenPackIds.has(rawId)) return;
    seenPackIds.add(rawId);

    const rawPrompts = Array.isArray(rec.prompts) ? rec.prompts : [];
    const seenPromptIds = new Set<string>();
    const prompts: SillyTavernPromptItem[] = [];

    rawPrompts.forEach((pRaw, pIdx) => {
      if (!pRaw || typeof pRaw !== 'object') return;
      const p = pRaw as Record<string, unknown>;
      let identifier =
        typeof p.identifier === 'string' && p.identifier.trim()
          ? p.identifier.trim().slice(0, 120)
          : `st_item_${pIdx + 1}`;
      if (seenPromptIds.has(identifier)) {
        identifier = `${identifier}_${pIdx + 1}`;
      }
      seenPromptIds.add(identifier);

      const content = typeof p.content === 'string' ? p.content : '';
      const isMarker =
        Boolean(p.isMarker) ||
        (KNOWN_ST_MARKER_IDS.has(identifier) && !content.trim());
      const name =
        typeof p.name === 'string' && p.name.trim()
          ? p.name.trim().slice(0, 140)
          : KNOWN_ST_MARKER_LABELS[identifier] || `Mục #${pIdx + 1}`;

      prompts.push({
        identifier,
        name,
        role: normalizePromptRole(p.role),
        content,
        enabled: isMarker && !content.trim() ? false : Boolean(p.enabled),
        ...(isMarker ? { isMarker: true } : {}),
        ...(typeof p.injectionPosition === 'number' &&
        Number.isFinite(p.injectionPosition)
          ? { injectionPosition: p.injectionPosition }
          : {}),
        ...(typeof p.injectionDepth === 'number' &&
        Number.isFinite(p.injectionDepth)
          ? { injectionDepth: p.injectionDepth }
          : {}),
        ...(typeof p.injectionOrder === 'number' &&
        Number.isFinite(p.injectionOrder)
          ? { injectionOrder: p.injectionOrder }
          : {}),
      });
    });

    if (prompts.length === 0) return;
    const extObj =
      rec.extensions && typeof rec.extensions === 'object'
        ? (rec.extensions as Record<string, unknown>)
        : null;
    const lkPrismMeta = parseLkPrismMeta(
      rec.lkPrismMeta ?? extObj?.lk_prism_meta ?? rec.lk_prism_meta,
    );
    out.push({
      id: rawId,
      name:
        typeof rec.name === 'string' && rec.name.trim()
          ? rec.name.trim().slice(0, 96)
          : `Preset #${packIdx + 1}`,
      importedAt:
        typeof rec.importedAt === 'string' && rec.importedAt.trim()
          ? rec.importedAt.trim()
          : new Date().toISOString(),
      ...(typeof rec.sourceFileName === 'string' && rec.sourceFileName.trim()
        ? { sourceFileName: rec.sourceFileName.trim().slice(0, 120) }
        : {}),
      prompts,
      ...(lkPrismMeta ? { lkPrismMeta } : {}),
    });
  });

  return out;
}

export function countActiveSillyTavernPrompts(
  pack?: SillyTavernPresetPack | null,
): number {
  if (!pack || !Array.isArray(pack.prompts)) return 0;
  return pack.prompts.filter(
    (p) => p.enabled && !p.isMarker && p.content.trim().length > 0,
  ).length;
}

export function countContentSillyTavernPrompts(
  pack?: SillyTavernPresetPack | null,
): number {
  if (!pack || !Array.isArray(pack.prompts)) return 0;
  return pack.prompts.filter((p) => !p.isMarker && p.content.trim().length > 0)
    .length;
}

export function getActiveSillyTavernPreset(
  tawaPreset?: Pick<
    TawaPreset,
    'sillyTavernPresets' | 'activeSillyTavernPresetId'
  > | null,
): {
  pack: SillyTavernPresetPack | null;
  activeCount: number;
  totalCount: number;
} {
  const packs = Array.isArray(tawaPreset?.sillyTavernPresets)
    ? tawaPreset.sillyTavernPresets
    : [];
  const activeId =
    typeof tawaPreset?.activeSillyTavernPresetId === 'string'
      ? tawaPreset.activeSillyTavernPresetId.trim()
      : '';
  if (!activeId || packs.length === 0) {
    return { pack: null, activeCount: 0, totalCount: 0 };
  }
  const pack = packs.find((p) => p.id === activeId) || null;
  if (!pack) {
    return { pack: null, activeCount: 0, totalCount: 0 };
  }
  return {
    pack,
    activeCount: countActiveSillyTavernPrompts(pack),
    totalCount: countContentSillyTavernPrompts(pack),
  };
}

export function estimateTextTokens(text: string): number {
  const len = (text || '').trim().length;
  if (len <= 0) return 0;
  return Math.max(1, Math.ceil(len / 3.5));
}

export function estimateActivePackTokens(
  pack?: SillyTavernPresetPack | null,
): number {
  if (!pack || !Array.isArray(pack.prompts)) return 0;
  let chars = 0;
  for (const p of pack.prompts) {
    if (p.enabled && !p.isMarker && p.content.trim()) {
      chars += p.content.trim().length;
    }
  }
  return chars > 0 ? Math.ceil(chars / 3.5) : 0;
}

export interface SillyTavernMacroContext {
  userName: string;
  charName: string;
  worldName?: string;
  persona?: string;
  scenario?: string;
}

function findMatchingMacroClose(text: string, startAfterOpen: number): number {
  let depth = 1;
  let i = startAfterOpen;
  const len = text.length;
  while (i < len - 1) {
    const ch = text.charCodeAt(i);
    const next = text.charCodeAt(i + 1);
    if (ch === 123 && next === 123) {
      // '{{'
      depth += 1;
      i += 2;
      continue;
    }
    if (ch === 125 && next === 125) {
      // '}}'
      depth -= 1;
      if (depth === 0) {
        return i;
      }
      i += 2;
      continue;
    }
    i += 1;
  }
  return -1;
}

function stripSillyTavernComments(text: string): string {
  if (!text || !text.includes('{{')) return text || '';
  let out = '';
  let i = 0;
  const len = text.length;
  while (i < len) {
    const openIdx = text.indexOf('{{', i);
    if (openIdx < 0) {
      out += text.slice(i);
      break;
    }
    out += text.slice(i, openIdx);
    const closeIdx = findMatchingMacroClose(text, openIdx + 2);
    if (closeIdx < 0) {
      out += text.slice(openIdx);
      break;
    }
    const inner = text.slice(openIdx + 2, closeIdx);
    if (inner.trimStart().startsWith('//')) {
      i = closeIdx + 2;
      continue;
    }
    out += text.slice(openIdx, closeIdx + 2);
    i = closeIdx + 2;
  }
  return out;
}

export interface ResolveSillyTavernMacrosOptions {
  cardVars?: Record<string, unknown>;
  seedFromStoredVars?: boolean;
}

function splitMacroArgsAtDepthZero(input: string, delimiter: string): string[] {
  const parts: string[] = [];
  let braceDepth = 0;
  let start = 0;
  const len = input.length;
  const delimLen = delimiter.length;
  let i = 0;
  while (i < len) {
    if (input.charCodeAt(i) === 123 && input.charCodeAt(i + 1) === 123) {
      braceDepth += 1;
      i += 2;
      continue;
    }
    if (
      braceDepth > 0 &&
      input.charCodeAt(i) === 125 &&
      input.charCodeAt(i + 1) === 125
    ) {
      braceDepth -= 1;
      i += 2;
      continue;
    }
    if (braceDepth === 0 && input.startsWith(delimiter, i)) {
      parts.push(input.slice(start, i));
      i += delimLen;
      start = i;
      continue;
    }
    i += 1;
  }
  parts.push(input.slice(start));
  return parts;
}

function flattenCardVarsIntoMacroMap(
  record: Record<string, unknown>,
  target: Map<string, string>,
  prefix = '',
  depth = 0,
): void {
  if (!record || typeof record !== 'object' || depth > 8) return;
  for (const [k, v] of Object.entries(record)) {
    if (!k) continue;
    const path = prefix ? `${prefix}.${k}` : k;
    if (v === undefined || v === null) continue;
    if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') {
      target.set(path, String(v));
    } else if (Array.isArray(v)) {
      try {
        target.set(path, JSON.stringify(v));
      } catch {
        // Ignore unserializable array
      }
      v.forEach((item, idx) => {
        if (item !== undefined && item !== null) {
          const itemPath = `${path}.${idx}`;
          if (typeof item === 'object' && !Array.isArray(item)) {
            flattenCardVarsIntoMacroMap(
              item as Record<string, unknown>,
              target,
              itemPath,
              depth + 1,
            );
          } else {
            target.set(itemPath, String(item));
          }
        }
      });
    } else if (typeof v === 'object') {
      try {
        target.set(path, JSON.stringify(v));
      } catch {
        // Ignore unserializable object
      }
      flattenCardVarsIntoMacroMap(
        v as Record<string, unknown>,
        target,
        path,
        depth + 1,
      );
    }
  }
}

export function createMacroVarMapFromRecord(
  record?: Record<string, unknown> | null,
): Map<string, string> {
  const vars = new Map<string, string>();
  if (record && typeof record === 'object' && !Array.isArray(record)) {
    flattenCardVarsIntoMacroMap(record, vars);
  }
  return vars;
}

function addNumericOrStringVar(prevRaw: string | undefined, deltaRaw: string): string {
  const prevStr = prevRaw ?? '';
  const prevTrimmed = prevStr.trim();
  const deltaTrimmed = deltaRaw.trim();
  const prevNum = prevTrimmed === '' ? 0 : Number(prevTrimmed);
  const deltaNum = Number(deltaTrimmed);
  if (
    deltaTrimmed !== '' &&
    Number.isFinite(deltaNum) &&
    (prevTrimmed === '' || Number.isFinite(prevNum))
  ) {
    const sum = prevNum + deltaNum;
    return Number.isInteger(sum) ? String(sum) : String(Number(sum.toFixed(6)));
  }
  return prevStr + deltaRaw;
}

function evaluateVariableMacrosPass(
  input: string,
  vars: Map<string, string>,
  mode: 'execute' | 'resolve_only',
  depth = 0,
): string {
  if (!input || !input.includes('{{') || depth > 8) return input || '';
  let out = '';
  let i = 0;
  const len = input.length;

  while (i < len) {
    const openIdx = input.indexOf('{{', i);
    if (openIdx < 0) {
      out += input.slice(i);
      break;
    }
    out += input.slice(i, openIdx);
    const closeIdx = findMatchingMacroClose(input, openIdx + 2);
    if (closeIdx < 0) {
      out += input.slice(openIdx);
      break;
    }

    const inner = input.slice(openIdx + 2, closeIdx);
    if (inner.trimStart().startsWith('//')) {
      i = closeIdx + 2;
      continue;
    }

    const sepIdx = inner.indexOf('::');
    if (sepIdx > 0) {
      const cmd = inner.slice(0, sepIdx).trim().toLowerCase();
      const rest = inner.slice(sepIdx + 2);

      if (
        mode === 'execute' &&
        (cmd === 'setvar' ||
          cmd === 'setglobalvar' ||
          cmd === 'addvar' ||
          cmd === 'addglobalvar')
      ) {
        const valSepIdx = rest.indexOf('::');
        const varName = (
          valSepIdx >= 0 ? rest.slice(0, valSepIdx) : rest
        ).trim();
        const rawVal = valSepIdx >= 0 ? rest.slice(valSepIdx + 2) : '';
        const evaluatedVal = evaluateVariableMacrosPass(
          stripSillyTavernComments(rawVal),
          vars,
          'execute',
          depth + 1,
        );
        if (varName) {
          if (cmd === 'setvar' || cmd === 'setglobalvar') {
            vars.set(varName, evaluatedVal);
          } else {
            vars.set(varName, addNumericOrStringVar(vars.get(varName), evaluatedVal));
          }
        }
        i = closeIdx + 2;
        continue;
      }

      if (cmd === 'getvar' || cmd === 'getglobalvar') {
        const varName = rest.trim();
        if (varName && vars.has(varName)) {
          out += vars.get(varName) ?? '';
        } else if (mode === 'execute' && varName) {
          // Keep unresolved getvar for Pass 2 (forward-declared or nested variables)
          out += `{{getvar::${varName}}}`;
        }
        i = closeIdx + 2;
        continue;
      }

      if (cmd === 'random') {
        const options = splitMacroArgsAtDepthZero(rest, '::');
        if (options.length > 0) {
          const picked =
            options[Math.floor(Math.random() * options.length)] ?? '';
          out += evaluateVariableMacrosPass(
            stripSillyTavernComments(picked),
            vars,
            mode,
            depth + 1,
          );
        }
        i = closeIdx + 2;
        continue;
      }
    }

    // Legacy {{random:a,b,c}} syntax
    if (/^\s*random\s*:/i.test(inner) && !inner.includes('::')) {
      const colonIdx = inner.indexOf(':');
      const listStr = inner.slice(colonIdx + 1);
      const options = splitMacroArgsAtDepthZero(listStr, ',')
        .map((s) => s.trim())
        .filter((s) => s.length > 0);
      if (options.length > 0) {
        const picked =
          options[Math.floor(Math.random() * options.length)] ?? '';
        out += evaluateVariableMacrosPass(
          stripSillyTavernComments(picked),
          vars,
          mode,
          depth + 1,
        );
      }
      i = closeIdx + 2;
      continue;
    }

    out += input.slice(openIdx, closeIdx + 2);
    i = closeIdx + 2;
  }

  return out;
}

function applySillyTavernTrimMacro(text: string): string {
  if (!text) return '';
  if (!/\{\{\s*trim\s*\}\}/i.test(text)) return text;
  return text.replace(/[\t\r\n ]*\{\{\s*trim\s*\}\}[\t\r\n ]*/gi, '').trim();
}

function substituteStandardSillyTavernMacros(
  text: string,
  ctx: SillyTavernMacroContext,
): string {
  if (!text) return '';
  const userName = (ctx.userName || '').trim() || 'Nhân vật chính';
  const charName =
    (ctx.charName || '').trim() ||
    (ctx.worldName || '').trim() ||
    'Người dẫn chuyện';
  const worldName = (ctx.worldName || '').trim() || charName;
  const persona = (ctx.persona || '').trim();
  const scenario = (ctx.scenario || '').trim();

  return text
    .replace(/\{\{\s*user\s*\}\}/gi, userName)
    .replace(/\{\{\s*char\s*\}\}/gi, charName)
    .replace(/\{\{\s*world(?:_name)?\s*\}\}/gi, worldName)
    .replace(/\{\{\s*persona\s*\}\}/gi, persona)
    .replace(/\{\{\s*scenario\s*\}\}/gi, scenario)
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function resolveSillyTavernMacros(
  content: string,
  ctx: SillyTavernMacroContext,
  sharedVars?: Map<string, string>,
  options?: ResolveSillyTavernMacrosOptions,
): string {
  if (!content) return '';
  const vars =
    sharedVars ??
    createMacroVarMapFromRecord(
      options?.cardVars ??
        (options?.seedFromStoredVars ? readStoredTavernVars() : undefined),
    );
  const noComments = stripSillyTavernComments(content);
  const pass1 = evaluateVariableMacrosPass(noComments, vars, 'execute');
  const pass2 = evaluateVariableMacrosPass(
    stripSillyTavernComments(pass1),
    vars,
    'resolve_only',
  );
  const trimmed = applySillyTavernTrimMacro(stripSillyTavernComments(pass2));
  return substituteStandardSillyTavernMacros(trimmed, ctx);
}

export function isKinhGioiPresetPack(
  pack: Pick<SillyTavernPresetPack, 'name' | 'prompts'> | null | undefined,
): boolean {
  if (!pack) return false;
  if (/kính\s*giới|quang\s*vực|kinh\s*gioi|light\s*realm/i.test(pack.name || '')) {
    return true;
  }
  return pack.prompts.some((p) => {
    const sample = `${p.identifier || ''} ${p.name || ''} ${p.content || ''}`;
    return /\b(?:lk_cot|lk_mind|lk_ruby|lk_review|lk_beat|lk_wc)\b/i.test(sample);
  });
}

export interface ActiveSillyTavernPromptBlocks {
  packName: string;
  activeCount: number;
  preHistoryText: string;
  postHistoryText: string;
}

export function buildActiveSillyTavernPromptBlocks(
  tawaPreset: Pick<
    TawaPreset,
    'sillyTavernPresets' | 'activeSillyTavernPresetId'
  > | null | undefined,
  ctx: SillyTavernMacroContext,
  cardVars?: Record<string, unknown>,
): ActiveSillyTavernPromptBlocks {
  const { pack } = getActiveSillyTavernPreset(tawaPreset);
  if (!pack) {
    return {
      packName: '',
      activeCount: 0,
      preHistoryText: '',
      postHistoryText: '',
    };
  }

  const chatHistoryIdx = pack.prompts.findIndex(
    (p) =>
      p.identifier === 'chatHistory' ||
      (p.isMarker && /chat\s*history/i.test(p.name)),
  );

  // Pass 1: Execute setvar / addvar / getvar sequentially top-to-bottom across enabled items
  const vars = createMacroVarMapFromRecord(cardVars);
  const stagedItems: Array<{
    item: SillyTavernPromptItem;
    idx: number;
    pass1Text: string;
  }> = [];

  pack.prompts.forEach((item, idx) => {
    if (!item.enabled || item.isMarker) return;
    const stripped = stripSillyTavernComments(item.content || '');
    const pass1Text = evaluateVariableMacrosPass(stripped, vars, 'execute');
    stagedItems.push({ item, idx, pass1Text });
  });

  // Settle nested getvar references stored inside variable values (up to 3 rounds)
  if (vars.size > 0) {
    for (let round = 0; round < 3; round += 1) {
      let changed = false;
      for (const [k, v] of vars.entries()) {
        if (!v.includes('{{')) continue;
        const expanded = evaluateVariableMacrosPass(
          stripSillyTavernComments(v),
          vars,
          round === 2 ? 'resolve_only' : 'execute',
        );
        if (expanded !== v) {
          vars.set(k, expanded);
          changed = true;
        }
      }
      if (!changed) break;
    }
  }

  // Pass 2: Expand all remaining/nested getvar calls, apply {{trim}}, and replace standard macros
  const preParts: string[] = [];
  const postParts: string[] = [];
  let activeCount = 0;

  for (const entry of stagedItems) {
    let resolved = entry.pass1Text;
    for (let round = 0; round < 2; round += 1) {
      if (!resolved.includes('{{')) break;
      resolved = evaluateVariableMacrosPass(
        stripSillyTavernComments(resolved),
        vars,
        'resolve_only',
      );
    }
    resolved = applySillyTavernTrimMacro(stripSillyTavernComments(resolved));
    resolved = substituteStandardSillyTavernMacros(resolved, ctx);
    if (!resolved) continue;

    activeCount += 1;
    const roleTag = entry.item.role !== 'system' ? ` · ${entry.item.role}` : '';
    const block = `<!-- ST Preset: ${entry.item.name}${roleTag} -->\n${resolved}`;
    if (chatHistoryIdx >= 0 && entry.idx > chatHistoryIdx) {
      postParts.push(block);
    } else {
      preParts.push(block);
    }
  }

  if (activeCount === 0) {
    return {
      packName: pack.name,
      activeCount: 0,
      preHistoryText: '',
      postHistoryText: '',
    };
  }

  const compatNote =
    '[TƯƠNG THÍCH ARK LITE]: Luôn giữ nguyên và tôn trọng Lorebook đang kích hoạt, bảng trạng thái MVU (<mvu_state> / <UpdateVariable>), và khối gợi ý <lk_choices> của Ark Lite; không ghi đè hay bỏ qua các thẻ trạng thái hệ thống của Ark Lite.';

  const preHistoryText =
    preParts.length > 0
      ? `<sillytavern_preset name="${pack.name.replace(/"/g, "'")}" phase="pre_history" active_items="${activeCount}">\n${compatNote}\n\n${preParts.join('\n\n')}\n</sillytavern_preset>`
      : '';

  const postHistoryText =
    postParts.length > 0
      ? `<sillytavern_preset name="${pack.name.replace(/"/g, "'")}" phase="post_history">\n${postParts.join('\n\n')}\n</sillytavern_preset>`
      : '';

  return {
    packName: pack.name,
    activeCount,
    preHistoryText,
    postHistoryText,
  };
}

export function exportSillyTavernPresetPackToJson(
  pack: SillyTavernPresetPack,
): string {
  const payload = {
    name: pack.name,
    prompts: pack.prompts.map((p) => ({
      identifier: p.identifier,
      name: p.name,
      role: p.role,
      content: p.content,
      enabled: p.enabled,
      system_prompt: p.role === 'system',
      ...(p.isMarker ? { marker: true } : {}),
      ...(typeof p.injectionPosition === 'number'
        ? { injection_position: p.injectionPosition }
        : {}),
      ...(typeof p.injectionDepth === 'number'
        ? { injection_depth: p.injectionDepth }
        : {}),
      ...(typeof p.injectionOrder === 'number'
        ? { injection_order: p.injectionOrder }
        : {}),
    })),
    prompt_order: [
      {
        character_id: 100001,
        order: pack.prompts.map((p) => ({
          identifier: p.identifier,
          enabled: p.enabled,
        })),
      },
    ],
    ...(pack.lkPrismMeta
      ? {
          extensions: {
            lk_prism_meta: pack.lkPrismMeta.raw ?? {
              version: pack.lkPrismMeta.version,
              title: pack.lkPrismMeta.title,
              subtitle: pack.lkPrismMeta.subtitle,
              bundles: pack.lkPrismMeta.bundles,
              tabs: pack.lkPrismMeta.tabs,
              items: pack.lkPrismMeta.items,
              ...(pack.lkPrismMeta.emergencyIds
                ? { emergencyIds: pack.lkPrismMeta.emergencyIds }
                : {}),
            },
          },
        }
      : {}),
  };
  return JSON.stringify(payload, null, 2);
}

// ============================================================================
// SillyTavern Regex Scripts — Parser, Safe Compiler, Executor & Persistence
// ============================================================================

export type { SillyTavernRegexRule, SillyTavernRegexScope };

export interface CompiledSillyTavernRegexResult {
  regex: RegExp | null;
  normalizedFlags?: string;
  error?: string;
}

export const SILLYTAVERN_REGEX_STORAGE_KEY = 'ark_lite_st_regex_rules_v1';

const VALID_JS_REGEX_FLAGS = new Set(['g', 'i', 'm', 's', 'u', 'v', 'd', 'y']);
const MAX_COMPILED_REGEX_CACHE = 200;
const compiledRegexCache = new Map<string, CompiledSillyTavernRegexResult>();

let cachedRegexRules: SillyTavernRegexRule[] | null = null;
let activeCardRegexRules: SillyTavernRegexRule[] = [];
let regexStoreVersion = 0;
const regexStoreListeners = new Set<() => void>();

function notifySillyTavernRegexListeners(): void {
  regexStoreVersion += 1;
  regexStoreListeners.forEach((listener) => {
    try {
      listener();
    } catch {
      // Never allow subscriber errors to break storage updates
    }
  });
}

export function subscribeSillyTavernRegexRules(listener: () => void): () => void {
  regexStoreListeners.add(listener);
  return () => {
    regexStoreListeners.delete(listener);
  };
}

export function getSillyTavernRegexVersion(): number {
  return regexStoreVersion;
}

export function resolveRegexRuleScope(
  placement: number[],
  markdownOnly?: boolean,
  promptOnly?: boolean,
): SillyTavernRegexScope {
  if (markdownOnly && !promptOnly) return 'display';
  if (promptOnly && !markdownOnly) return 'prompt';
  if (markdownOnly && promptOnly) return 'both';

  const hasPrompt = placement.includes(1);
  const hasDisplay = placement.includes(2);
  if (hasPrompt && hasDisplay) return 'both';
  if (hasPrompt) return 'prompt';
  if (hasDisplay) return 'display';
  return 'display';
}

export function buildPlacementFlagsForScope(scope: SillyTavernRegexScope): {
  placement: number[];
  markdownOnly: boolean;
  promptOnly: boolean;
} {
  if (scope === 'prompt') {
    return { placement: [1], markdownOnly: false, promptOnly: true };
  }
  if (scope === 'both') {
    return { placement: [1, 2], markdownOnly: false, promptOnly: false };
  }
  return { placement: [2], markdownOnly: true, promptOnly: false };
}

export function compileSillyTavernRegex(
  rawPattern: string,
): CompiledSillyTavernRegexResult {
  const input = typeof rawPattern === 'string' ? rawPattern : '';
  if (!input) {
    return { regex: null, error: 'Biểu thức findRegex đang trống.' };
  }

  const cached = compiledRegexCache.get(input);
  if (cached) return cached;

  let pattern = input;
  let flagChars = 'g';

  // Standard SillyTavern slash-delimited regex: /pattern/flags
  const trimmedInput = input.trim();
  const literalMatch = /^\/([\s\S]*)\/([a-zA-Z]*)$/.exec(trimmedInput);
  if (literalMatch) {
    pattern = literalMatch[1];
    flagChars = literalMatch[2] || '';
  }

  // Convert common PCRE inline flags (?i), (?s), (?m), (?is), (?ims) into JS RegExp flags
  const inlineFlagsMatch = /^\(\?([ims]+)\)/.exec(pattern);
  if (inlineFlagsMatch) {
    flagChars += inlineFlagsMatch[1];
    pattern = pattern.slice(inlineFlagsMatch[0].length);
  }
  // Also lift inline PCRE flag modifiers that appear after anchors or inside patterns (e.g. ^(?s)...)
  pattern = pattern.replace(/(^|[^\\])\(\?([ims]+)\)/g, (_m, prefix: string, flags: string) => {
    flagChars += flags;
    return prefix;
  });

  // Deduplicate and keep only JS-supported RegExp flags
  const flagSet = new Set<string>();
  const unsupportedFlags: string[] = [];
  for (const ch of flagChars) {
    if (VALID_JS_REGEX_FLAGS.has(ch)) {
      flagSet.add(ch);
    } else if (!unsupportedFlags.includes(ch)) {
      unsupportedFlags.push(ch);
    }
  }
  const normalizedFlags = Array.from(flagSet).join('');

  let result: CompiledSillyTavernRegexResult;
  try {
    const regex = new RegExp(pattern, normalizedFlags);
    result = {
      regex,
      normalizedFlags,
      ...(unsupportedFlags.length > 0
        ? {
            error: `Đã bỏ qua cờ PCRE không hỗ trợ trong JS: ${unsupportedFlags.join(', ')}`,
          }
        : {}),
    };
  } catch (err) {
    // Retry once after translating PCRE \A / \Z / \z anchors if initial compile failed
    try {
      const pcreFallback = pattern
        .replace(/(^|[^\\])\\A/g, '$1^')
        .replace(/(^|[^\\])\\[Zz]/g, '$1$');
      const fallbackRegex = new RegExp(pcreFallback, normalizedFlags);
      result = {
        regex: fallbackRegex,
        normalizedFlags,
      };
    } catch {
      result = {
        regex: null,
        error:
          err instanceof Error
            ? err.message
            : 'Biểu thức Regex không tương thích với JavaScript.',
      };
    }
  }

  if (compiledRegexCache.size >= MAX_COMPILED_REGEX_CACHE) {
    const firstKey = compiledRegexCache.keys().next().value;
    if (typeof firstKey === 'string') {
      compiledRegexCache.delete(firstKey);
    }
  }
  compiledRegexCache.set(input, result);
  return result;
}

function isLikelyRawRegexRuleObject(obj: unknown): obj is Record<string, unknown> {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false;
  const rec = obj as Record<string, unknown>;
  return (
    typeof rec.findRegex === 'string' ||
    typeof rec.scriptName === 'string' ||
    typeof rec.replaceString === 'string'
  );
}

function normalizeSingleRegexRule(
  raw: unknown,
  fallbackIndex: number,
): SillyTavernRegexRule | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const rec = raw as Record<string, unknown>;

  const findRegex = typeof rec.findRegex === 'string' ? rec.findRegex : '';
  const replaceString =
    typeof rec.replaceString === 'string' ? rec.replaceString : '';
  const rawName =
    typeof rec.scriptName === 'string' && rec.scriptName.trim()
      ? rec.scriptName.trim()
      : typeof rec.name === 'string' && rec.name.trim()
        ? rec.name.trim()
        : '';

  if (!findRegex.trim() && !rawName) return null;

  const trimStrings = Array.isArray(rec.trimStrings)
    ? rec.trimStrings
        .filter((s): s is string => typeof s === 'string')
        .map((s) => s)
        .filter((s) => s.length > 0)
    : [];

  const placement = Array.isArray(rec.placement)
    ? rec.placement
        .map((n) => (typeof n === 'number' ? n : Number(n)))
        .filter((n) => Number.isFinite(n))
    : [];

  const markdownOnly = Boolean(rec.markdownOnly);
  const promptOnly = Boolean(rec.promptOnly);

  const explicitScope =
    rec.scope === 'display' || rec.scope === 'prompt' || rec.scope === 'both'
      ? rec.scope
      : null;
  const scope =
    explicitScope || resolveRegexRuleScope(placement, markdownOnly, promptOnly);

  const normalizedPlacement =
    placement.length > 0
      ? Array.from(new Set(placement))
      : buildPlacementFlagsForScope(scope).placement;

  const enabled =
    typeof rec.enabled === 'boolean'
      ? rec.enabled
      : typeof rec.disabled === 'boolean'
        ? !rec.disabled
        : true;

  const id =
    typeof rec.id === 'string' && rec.id.trim()
      ? rec.id.trim().slice(0, 96)
      : `st_regex_${Date.now()}_${fallbackIndex}_${Math.random().toString(36).slice(2, 6)}`;

  const rawSubRegex =
    typeof rec.substituteRegex === 'number' && Number.isFinite(rec.substituteRegex)
      ? rec.substituteRegex
      : typeof rec.substituteRegex === 'string' && rec.substituteRegex.trim() !== ''
        ? Number(rec.substituteRegex)
        : 0;
  const substituteRegex =
    rawSubRegex === 1 || rawSubRegex === 2 ? rawSubRegex : 0;

  return {
    id,
    scriptName: (rawName || `Regex Rule #${fallbackIndex + 1}`).slice(0, 120),
    findRegex,
    replaceString,
    trimStrings,
    enabled,
    placement: normalizedPlacement,
    markdownOnly,
    promptOnly,
    scope,
    ...(substituteRegex ? { substituteRegex } : {}),
    importedAt:
      typeof rec.importedAt === 'string' && rec.importedAt.trim()
        ? rec.importedAt.trim()
        : new Date().toISOString(),
  };
}

export function getDefaultKinhGioiRegexRules(): SillyTavernRegexRule[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'st_regex_kg_prompt_strip_hidden',
      scriptName: 'Kính Giới · Xóa CoT & chú thích ẩn khi gửi AI',
      findRegex:
        '/<(?:lk_cot|lk_review)\\b[^>]*>[\\s\\S]*?<\\/(?:lk_cot|lk_review)\\s*>|<!--\\s*lk_[\\s\\S]*?-->/gi',
      replaceString: '',
      trimStrings: [],
      enabled: true,
      placement: [1],
      markdownOnly: false,
      promptOnly: true,
      scope: 'prompt',
      importedAt: now,
    },
    {
      id: 'st_regex_kg_display_clean_hidden',
      scriptName: 'Kính Giới · Dọn thẻ ẩn & Render <lk_mind>/<lk_ruby>',
      findRegex:
        '/<lk_review\\b[^>]*>[\\s\\S]*?<\\/lk_review\\s*>|<!--\\s*lk_[\\s\\S]*?-->/gi',
      replaceString: '',
      trimStrings: [],
      enabled: true,
      placement: [2],
      markdownOnly: true,
      promptOnly: false,
      scope: 'display',
      importedAt: now,
    },
  ];
}

export function ensureKinhGioiDefaultRegexRules(
  existingRules: SillyTavernRegexRule[],
): {
  nextRules: SillyTavernRegexRule[];
  addedRules: SillyTavernRegexRule[];
} {
  const defaults = getDefaultKinhGioiRegexRules();
  const nextRules = [...existingRules];
  const addedRules: SillyTavernRegexRule[] = [];

  for (const def of defaults) {
    const alreadyExists = nextRules.some((r) => {
      if (r.id === def.id) return true;
      if (
        def.id === 'st_regex_kg_prompt_strip_hidden' &&
        (r.scope === 'prompt' || r.scope === 'both') &&
        /lk_cot/i.test(r.findRegex) &&
        /lk_review/i.test(r.findRegex)
      ) {
        return true;
      }
      if (
        def.id === 'st_regex_kg_display_clean_hidden' &&
        (r.scope === 'display' || r.scope === 'both') &&
        /lk_review/i.test(r.findRegex) &&
        /<!--/.test(r.findRegex)
      ) {
        return true;
      }
      return false;
    });
    if (!alreadyExists) {
      nextRules.push(def);
      addedRules.push(def);
    }
  }

  return { nextRules, addedRules };
}

function isSingleTavernHelperScriptObject(obj: unknown): boolean {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false;
  const rec = obj as Record<string, unknown>;
  if (typeof rec.script_type === 'string' && rec.script_type.trim()) {
    return true;
  }
  if (
    typeof rec.type === 'string' &&
    /^(?:script|tavern_helper|js_slash_runner|helper)$/i.test(rec.type.trim())
  ) {
    return true;
  }
  if (
    typeof rec.content === 'string' &&
    rec.content.trim().length > 0 &&
    (typeof rec.name === 'string' || typeof rec.id === 'string') &&
    /(?:TavernHelper|eventOn|getChatMessages|lk_mind|lk_ruby|lk_cot|lk_review|lk_beat|lk_wc|<script\b|MutationObserver|addEventListener)/i.test(
      rec.content,
    )
  ) {
    return true;
  }
  return false;
}

export function isTavernHelperScriptPayload(obj: unknown): boolean {
  if (!obj || typeof obj !== 'object') return false;
  if (Array.isArray(obj)) {
    return obj.some((item) => isSingleTavernHelperScriptObject(item));
  }
  if (isSingleTavernHelperScriptObject(obj)) return true;
  const rec = obj as Record<string, unknown>;
  if (Array.isArray(rec.scripts) && rec.scripts.length > 0) return true;
  if (rec.tavern_helper && typeof rec.tavern_helper === 'object') return true;
  const ext =
    rec.extensions && typeof rec.extensions === 'object'
      ? (rec.extensions as Record<string, unknown>)
      : null;
  if (ext?.tavern_helper && typeof ext.tavern_helper === 'object') return true;
  const dataRec =
    rec.data && typeof rec.data === 'object'
      ? (rec.data as Record<string, unknown>)
      : null;
  if (Array.isArray(dataRec?.scripts) && dataRec.scripts.length > 0) return true;
  return false;
}

function hasKinhGioiSignature(obj: unknown): boolean {
  try {
    const serialized = JSON.stringify(obj);
    if (!serialized) return false;
    return /lk_cot|lk_mind|lk_ruby|lk_review|lk_beat|lk_wc|kính\s*giới|quang\s*vực/i.test(
      serialized,
    );
  } catch {
    return false;
  }
}

export function extractEmbeddedSillyTavernRegexRules(
  obj: unknown,
): SillyTavernRegexRule[] {
  if (!obj || typeof obj !== 'object') return [];

  const candidates: unknown[] = [];
  const visited = new Set<unknown>();

  const collectCandidates = (node: unknown, depth: number) => {
    if (!node || typeof node !== 'object' || depth > 8 || visited.has(node)) {
      return;
    }
    visited.add(node);

    if (Array.isArray(node)) {
      // Handle TavernHelper tuple entries like ["regexes", [...]] / ["regex_scripts", [...]] / ["regex", {...}]
      if (
        node.length === 2 &&
        typeof node[0] === 'string' &&
        /^(?:regex|regexes|regex_scripts|regexScripts|regexRules)$/i.test(
          node[0].trim(),
        ) &&
        node[1] &&
        typeof node[1] === 'object'
      ) {
        collectCandidates(node[1], depth + 1);
        return;
      }
      for (const item of node) {
        if (isLikelyRawRegexRuleObject(item)) {
          candidates.push(item);
        } else if (item && typeof item === 'object') {
          collectCandidates(item, depth + 1);
        }
      }
      return;
    }

    const rec = node as Record<string, unknown>;
    if (isLikelyRawRegexRuleObject(rec)) {
      candidates.push(rec);
    }

    const arrayKeys = [
      'regex_scripts',
      'regexScripts',
      'regexRules',
      'regexes',
      'regex',
      'rules',
      'scripts',
    ];
    for (const key of arrayKeys) {
      const val = rec[key];
      if (Array.isArray(val)) {
        collectCandidates(val, depth + 1);
      } else if (val && typeof val === 'object') {
        collectCandidates(val, depth + 1);
      }
    }

    const nestedObjKeys = [
      'extensions',
      'data',
      'tavern_helper',
      'tavernHelper',
      'TavernHelper',
      'JS-Slash-Runner',
      'js_slash_runner',
    ];
    for (const key of nestedObjKeys) {
      const val = rec[key];
      if (val && typeof val === 'object') {
        collectCandidates(val, depth + 1);
      }
    }
  };

  collectCandidates(obj, 0);

  const out: SillyTavernRegexRule[] = [];
  const seenIds = new Set<string>();
  const seenSignatures = new Set<string>();
  candidates.forEach((item, idx) => {
    const normalized = normalizeSingleRegexRule(item, idx);
    if (!normalized) return;
    const sig = `${normalized.scriptName.trim().toLowerCase()}\u0001${normalized.findRegex}\u0001${normalized.replaceString}\u0001${normalized.scope}`;
    if (seenSignatures.has(sig)) return;
    seenSignatures.add(sig);

    let uniqueId = normalized.id;
    if (seenIds.has(uniqueId)) {
      uniqueId = `${uniqueId}_${idx + 1}`;
    }
    seenIds.add(uniqueId);
    out.push({ ...normalized, id: uniqueId });
  });
  return out;
}

export const LKP_HTML_CLASS_RE =
  /\blkp-(?:w|cot-box|status|ccard|ch-wrap|mind|paper|folio|fx|dlg)\b/i;

export function hasLkpHtmlMarkup(text: string): boolean {
  if (!text || !text.includes('<')) return false;
  return LKP_HTML_CLASS_RE.test(text);
}

export function hasActiveLkpDisplayRegexRules(
  customRules?: SillyTavernRegexRule[],
): boolean {
  const rules = getEffectiveSillyTavernRegexRules(customRules);
  for (const rule of rules) {
    if (!rule.enabled) continue;
    if (rule.scope !== 'both' && rule.scope !== 'display') continue;
    if (
      LKP_HTML_CLASS_RE.test(rule.replaceString || '') ||
      LKP_HTML_CLASS_RE.test(rule.findRegex || '')
    ) {
      return true;
    }
  }
  return false;
}

export function hasActiveVarDependentDisplayRegexRules(
  customRules?: SillyTavernRegexRule[],
): boolean {
  const rules = getEffectiveSillyTavernRegexRules(customRules);
  for (const rule of rules) {
    if (!rule.enabled) continue;
    if (rule.scope !== 'both' && rule.scope !== 'display') continue;
    if (
      /\{\{\s*(?:getvar|getglobalvar)\s*::/i.test(rule.replaceString || '') ||
      /\{\{\s*(?:getvar|getglobalvar)\s*::/i.test(rule.findRegex || '')
    ) {
      return true;
    }
  }
  return false;
}

export function parseSillyTavernRegexJson(
  rawText: string,
):
  | {
      ok: true;
      rules: SillyTavernRegexRule[];
      invalidWarnings: string[];
      isScriptJson: boolean;
      addedKinhGioiDefaults: number;
    }
  | { ok: false; error: string } {
  const trimmed = String(rawText || '').trim();
  if (!trimmed) {
    return { ok: false, error: 'Nội dung JSON Regex đang trống.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return { ok: false, error: 'Dữ liệu không phải định dạng JSON hợp lệ.' };
  }

  const isScriptJson = isTavernHelperScriptPayload(parsed);
  const isKinhGioi = hasKinhGioiSignature(parsed);
  let rules = extractEmbeddedSillyTavernRegexRules(parsed);
  let addedKinhGioiDefaults = 0;

  const hasLkpUiPack = rules.some(
    (r) =>
      LKP_HTML_CLASS_RE.test(r.replaceString || '') ||
      LKP_HTML_CLASS_RE.test(r.findRegex || ''),
  );

  if (isScriptJson || (isKinhGioi && !hasLkpUiPack)) {
    const ensured = ensureKinhGioiDefaultRegexRules(rules);
    rules = ensured.nextRules;
    addedKinhGioiDefaults = ensured.addedRules.length;
  }

  if (rules.length === 0) {
    return {
      ok: false,
      error:
        'Không tìm thấy rule Regex SillyTavern hợp lệ (hỗ trợ file Regex JSON, extensions.regex_scripts, hoặc Script JSON Tavern Helper / Kính Giới).',
    };
  }

  const invalidWarnings: string[] = [];
  for (const rule of rules) {
    if (!rule.findRegex.trim()) {
      invalidWarnings.push(`"${rule.scriptName}": thiếu findRegex.`);
      continue;
    }
    const compiled = compileSillyTavernRegex(rule.findRegex);
    if (!compiled.regex) {
      invalidWarnings.push(
        `"${rule.scriptName}": ${compiled.error || 'Regex không hợp lệ trong JS'} (sẽ tự bỏ qua khi chạy).`,
      );
    }
  }

  return {
    ok: true,
    rules,
    invalidWarnings,
    isScriptJson,
    addedKinhGioiDefaults,
  };
}

export function readStoredSillyTavernRegexRules(): SillyTavernRegexRule[] {
  if (cachedRegexRules !== null) {
    return cachedRegexRules;
  }
  try {
    if (typeof localStorage === 'undefined') {
      cachedRegexRules = [];
      return cachedRegexRules;
    }
    const raw = localStorage.getItem(SILLYTAVERN_REGEX_STORAGE_KEY);
    if (!raw) {
      cachedRegexRules = [];
      return cachedRegexRules;
    }
    const parsed = JSON.parse(raw);
    cachedRegexRules = extractEmbeddedSillyTavernRegexRules(parsed);
    return cachedRegexRules;
  } catch {
    cachedRegexRules = [];
    return cachedRegexRules;
  }
}

export function getActiveCardRegexRules(): SillyTavernRegexRule[] {
  return activeCardRegexRules;
}

export function setActiveCardRegexRules(
  rules?: SillyTavernRegexRule[] | null,
): void {
  const normalized = Array.isArray(rules) && rules.length > 0
    ? extractEmbeddedSillyTavernRegexRules(rules)
    : [];
  const prevSig = JSON.stringify(activeCardRegexRules);
  const nextSig = JSON.stringify(normalized);
  if (prevSig === nextSig) return;
  activeCardRegexRules = normalized;
  notifySillyTavernRegexListeners();
}

export function getEffectiveSillyTavernRegexRules(
  customRules?: SillyTavernRegexRule[],
): SillyTavernRegexRule[] {
  if (customRules) return customRules;
  const globalRules = readStoredSillyTavernRegexRules();
  if (activeCardRegexRules.length === 0) return globalRules;
  if (globalRules.length === 0) return activeCardRegexRules;
  return mergeSillyTavernRegexRules(globalRules, activeCardRegexRules).nextRules;
}

export function writeStoredSillyTavernRegexRules(
  rules: SillyTavernRegexRule[],
): SillyTavernRegexRule[] {
  const normalized = extractEmbeddedSillyTavernRegexRules(rules);
  cachedRegexRules = normalized;
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(
        SILLYTAVERN_REGEX_STORAGE_KEY,
        JSON.stringify(normalized),
      );
    }
  } catch {
    // Ignore storage quota or private mode errors
  }
  notifySillyTavernRegexListeners();
  return normalized;
}

export function mergeSillyTavernRegexRules(
  existing: SillyTavernRegexRule[],
  incoming: SillyTavernRegexRule[],
): {
  nextRules: SillyTavernRegexRule[];
  addedCount: number;
  updatedCount: number;
} {
  const next = [...existing];
  let addedCount = 0;
  let updatedCount = 0;

  for (const rule of incoming) {
    const byIdIdx = next.findIndex((r) => r.id === rule.id);
    const byNameAndPatternIdx =
      byIdIdx >= 0
        ? byIdIdx
        : next.findIndex(
            (r) =>
              r.scriptName.trim().toLowerCase() ===
                rule.scriptName.trim().toLowerCase() &&
              r.findRegex === rule.findRegex,
          );
    if (byNameAndPatternIdx >= 0) {
      const preservedId = next[byNameAndPatternIdx].id;
      next[byNameAndPatternIdx] = { ...rule, id: preservedId };
      updatedCount += 1;
    } else {
      next.push(rule);
      addedCount += 1;
    }
  }

  return { nextRules: next, addedCount, updatedCount };
}

function escapeRegExpLiteral(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function resolveFindRegexWithMacros(rule: SillyTavernRegexRule): string {
  const rawPattern = rule.findRegex || '';
  if (!rule.substituteRegex || !rawPattern.includes('{{')) {
    return rawPattern;
  }
  const snap = liveArkContextProvider?.();
  const userName = snap?.playerName?.trim() || 'User';
  const charName = snap?.charName?.trim() || 'Character';
  const storedVars = readStoredTavernVars();
  const encodeVal = (v: string) =>
    rule.substituteRegex === 2 ? escapeRegExpLiteral(v) : v;

  return rawPattern
    .replace(/\{\{\s*user\s*\}\}/gi, () => encodeVal(userName))
    .replace(/\{\{\s*char\s*\}\}/gi, () => encodeVal(charName))
    .replace(
      /\{\{\s*(?:getvar|getglobalvar)\s*::\s*([^}]+?)\s*\}\}/gi,
      (_m, rawKey: string) => {
        const val = lookupCardVarByPath(storedVars, rawKey);
        return encodeVal(val !== undefined && val !== null ? String(val) : '');
      },
    );
}

export function applySingleSillyTavernRegexRule(
  text: string,
  rule: SillyTavernRegexRule,
): string {
  if (!text || !rule.enabled || !rule.findRegex.trim()) return text;

  const effectivePattern = resolveFindRegexWithMacros(rule);
  const compiled = compileSillyTavernRegex(effectivePattern);
  if (!compiled.regex) return text;

  try {
    const regex = compiled.regex;
    regex.lastIndex = 0;
    return text.replace(regex, (...args) => {
      const fullMatch = typeof args[0] === 'string' ? args[0] : '';
      const lastArg = args[args.length - 1];
      const hasNamedGroups = Boolean(lastArg && typeof lastArg === 'object');
      const namedGroups = hasNamedGroups
        ? (lastArg as Record<string, string | undefined>)
        : undefined;
      const captureEnd = args.length - (hasNamedGroups ? 3 : 2);
      const captures = args
        .slice(1, Math.max(1, captureEnd))
        .map((c) => (typeof c === 'string' ? c : ''));

      const applyTrimList = (val: string): string => {
        if (!val || !Array.isArray(rule.trimStrings) || rule.trimStrings.length === 0) {
          return val;
        }
        let cleaned = val;
        for (const rawTrim of rule.trimStrings) {
          if (typeof rawTrim === 'string' && rawTrim.length > 0) {
            cleaned = cleaned.split(rawTrim).join('');
          }
        }
        return cleaned;
      };

      const trimmedMatch = applyTrimList(fullMatch);

      const template = rule.replaceString ?? '';
      if (!template) return '';

      // Match SillyTavern's real engine.js semantics:
      // Replace {{match}}, $0, $1..$N, and $<name>, while NEVER corrupting JavaScript's `$$`
      // (e.g. `const $$ = s => document.querySelectorAll(s)`) or `$&` (e.g. `escapeRegExp`).
      let replaced = template.replace(
        /\{\{\s*match\s*\}\}|\$<([^>]+)>|\$(\d{1,2})/gi,
        (
          token: string,
          namedKey: string | undefined,
          digitStr: string | undefined,
        ) => {
          if (/^\{\{\s*match\s*\}\}$/i.test(token)) return trimmedMatch;
          if (namedKey !== undefined) {
            return applyTrimList(namedGroups?.[namedKey] ?? '');
          }
          if (digitStr !== undefined) {
            const idx = Number(digitStr);
            if (idx === 0) {
              return trimmedMatch;
            }
            if (idx >= 1 && idx <= captures.length) {
              return applyTrimList(captures[idx - 1] ?? '');
            }
            if (digitStr.length === 2) {
              const firstIdx = Number(digitStr[0]);
              if (firstIdx === 0) {
                return `${trimmedMatch}${digitStr[1]}`;
              }
              if (firstIdx >= 1 && firstIdx <= captures.length) {
                return `${applyTrimList(captures[firstIdx - 1] ?? '')}${digitStr[1]}`;
              }
            }
            return token;
          }
          return token;
        },
      );

      if (/\{\{\s*trim\s*\}\}/i.test(replaced)) {
        replaced = replaced.replace(/[ \t\r\n]*\{\{\s*trim\s*\}\}[ \t\r\n]*/gi, '');
      }

      if (/\{\{\s*(?:getvar|getglobalvar)\s*::/i.test(replaced)) {
        const storedVars = readStoredTavernVars();
        return replaced.replace(
          /\{\{\s*(?:getvar|getglobalvar)\s*::\s*([^}]+?)\s*\}\}/gi,
          (_m, rawKey: string) => {
            const val = lookupCardVarByPath(storedVars, rawKey);
            return val !== undefined && val !== null ? String(val) : '';
          },
        );
      }
      return replaced;
    });
  } catch {
    // Gracefully skip any runtime regex evaluation failure
    return text;
  }
}

function isLkpProseDisplayRule(rule: SillyTavernRegexRule): boolean {
  const rep = rule.replaceString || '';
  return (
    LKP_HTML_CLASS_RE.test(rep) ||
    /\blkp-prose(?:-[a-z0-9_-]+)?\b/i.test(rep) ||
    /^st_regex_kg_/i.test(rule.id) ||
    /kính\s*giới/i.test(rule.scriptName || '')
  );
}

function applyRuleListInOrder(
  input: string,
  target: 'display' | 'prompt',
  orderedRules: SillyTavernRegexRule[],
): string {
  let out = input;
  for (const rule of orderedRules) {
    if (!rule.enabled) continue;
    if (rule.scope !== 'both' && rule.scope !== target) continue;

    // Prevent Kính Giới (lkp-*) display rules from mutating inside card <script>/<style>/HUD/StatusPlaceHolder,
    // while keeping 100% of preset HTML/CSS/prose effects active on story text.
    const isLkpProseRule = target === 'display' && isLkpProseDisplayRule(rule);

    if (
      isLkpProseRule &&
      (/<(?:script|style)\b/i.test(out) ||
        /\bdata-fv\s*=|<StatusPlaceHolder[A-Za-z0-9_-]*\s*\/?>/i.test(out) ||
        (activeCardRegexRules.length > 0 &&
          /<(?:details|dialog|button)\b/i.test(out)))
    ) {
      const protectedBlocks: string[] = [];
      let masked = out
        .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, (full) => {
          const idx = protectedBlocks.length;
          protectedBlocks.push(full);
          return `\uE009ARKSS_${idx}\uE00A`;
        })
        .replace(
          /<div\b[^>]*\bdata-fv\s*=[^>]*>[\s\S]*?<\/div\s*>/gi,
          (full) => {
            const idx = protectedBlocks.length;
            protectedBlocks.push(full);
            return `\uE009ARKSS_${idx}\uE00A`;
          },
        )
        .replace(/<StatusPlaceHolder[A-Za-z0-9_-]*\s*\/?>/gi, (full) => {
          const idx = protectedBlocks.length;
          protectedBlocks.push(full);
          return `\uE009ARKSS_${idx}\uE00A`;
        });
      if (activeCardRegexRules.length > 0) {
        masked = masked
          .replace(/<(details|dialog)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, (full) => {
            const idx = protectedBlocks.length;
            protectedBlocks.push(full);
            return `\uE009ARKSS_${idx}\uE00A`;
          })
          .replace(
            /<button\b(?![^>]*\bdata-lkp-)[^>]*>[\s\S]*?<\/button\s*>/gi,
            (full) => {
              const idx = protectedBlocks.length;
              protectedBlocks.push(full);
              return `\uE009ARKSS_${idx}\uE00A`;
            },
          );
      }
      const applied = applySingleSillyTavernRegexRule(masked, rule);
      out =
        protectedBlocks.length > 0
          ? applied.replace(
              /\uE009ARKSS_(\d+)\uE00A/g,
              (_m, idxStr: string) => protectedBlocks[Number(idxStr)] ?? '',
            )
          : applied;
      continue;
    }

    out = applySingleSillyTavernRegexRule(out, rule);
  }
  return out;
}

export function applySillyTavernRegexRules(
  text: string,
  target: 'display' | 'prompt',
  customRules?: SillyTavernRegexRule[],
): string {
  const input = String(text || '');
  if (!input) return input;

  // When displaying an active SillyTavern Character Card that brings its own regexRules,
  // run the card's scoped regexRules FIRST so global preset rules (e.g. Kính Giới prose wrappers)
  // never clobber card markup before the card's own rules match.
  if (!customRules && target === 'display' && activeCardRegexRules.length > 0) {
    const afterCardRules = applyRuleListInOrder(
      input,
      'display',
      activeCardRegexRules,
    );
    // Only skip global Kính Giới prose wrappers when the Card's own regex generated a
    // standalone full-page HTML document / interactive creator wizard (<!DOCTYPE>, <html>, or interactive HTML app),
    // NOT on normal story turns that merely include a HUD container or <StatusPlaceHolderV300/>.
    const cardGeneratedStandaloneHtmlApp =
      afterCardRules !== input &&
      (/<!DOCTYPE\b|<html[\s>]|<body[\s>]/i.test(afterCardRules) ||
        ((/<script\b|<style\b|\bonclick\s*=|\bdata-(?:modal|popup|tab|toggle|open|target|command|send)\s*=/i.test(
          afterCardRules,
        )) &&
          /<(?:button|form|input|select|dialog)\b/i.test(afterCardRules)));

    const globalRules = readStoredSillyTavernRegexRules();
    if (globalRules.length === 0) return afterCardRules;

    const cardIds = new Set(activeCardRegexRules.map((r) => r.id));
    const remainingGlobals = globalRules.filter((r) => {
      if (cardIds.has(r.id)) return false;
      if (cardGeneratedStandaloneHtmlApp && isLkpProseDisplayRule(r)) {
        return false;
      }
      return true;
    });
    if (remainingGlobals.length === 0) return afterCardRules;

    const orderedGlobals = [
      ...remainingGlobals.filter((r) => r.id !== 'st_regex_kg_display_clean_hidden'),
      ...remainingGlobals.filter((r) => r.id === 'st_regex_kg_display_clean_hidden'),
    ];
    return applyRuleListInOrder(afterCardRules, 'display', orderedGlobals);
  }

  const rules = getEffectiveSillyTavernRegexRules(customRules);
  if (rules.length === 0) return input;

  // Run fallback display cleanup rule AFTER user-imported Kính Giới V2.1 rules so it never strips tags needed by V2.1
  const orderedRules =
    target === 'display'
      ? [
          ...rules.filter((r) => r.id !== 'st_regex_kg_display_clean_hidden'),
          ...rules.filter((r) => r.id === 'st_regex_kg_display_clean_hidden'),
        ]
      : rules;

  return applyRuleListInOrder(input, target, orderedRules);
}

export function exportSillyTavernRegexRulesToJson(
  rules: SillyTavernRegexRule[],
): string {
  const payload = rules.map((r) => ({
    id: r.id,
    scriptName: r.scriptName,
    findRegex: r.findRegex,
    replaceString: r.replaceString,
    trimStrings: r.trimStrings,
    placement: r.placement,
    disabled: !r.enabled,
    markdownOnly: r.markdownOnly,
    promptOnly: r.promptOnly,
    runOnEdit: true,
    substituteRegex: 0,
    minDepth: null,
    maxDepth: null,
  }));
  return JSON.stringify(payload, null, 2);
}

// ============================================================================
// Kính Giới V2.1 Studio — 6 Skins & Live Regex Synchronization
// ============================================================================

export type KinhGioiSkinId =
  | 'kinh_uyen'
  | 'giay_tuyen'
  | 'lang_kinh'
  | 'mac_ngoc'
  | 'thanh_tu'
  | 'suong_hong';

export interface KinhGioiSkinDef {
  id: KinhGioiSkinId;
  name: string;
  shortName: string;
  subtitle: string;
  isLight: boolean;
  swatchBg: string;
  swatchAccent: string;
  regexNamePattern: RegExp | null;
}

export const KINH_GIOI_SKIN_STORAGE_KEY = 'ark_lite_kg_studio_skin_v1';

export const KINH_GIOI_SKINS: readonly KinhGioiSkinDef[] = [
  {
    id: 'kinh_uyen',
    name: 'Kính Uyên',
    shortName: 'Kính Uyên',
    subtitle: 'Tự thích ứng nền tối',
    isLight: false,
    swatchBg: '#0f1b2e',
    swatchAccent: '#38bdf8',
    regexNamePattern: null,
  },
  {
    id: 'giay_tuyen',
    name: 'Giấy Tuyên Thư Quyển',
    shortName: 'Giấy Tuyên',
    subtitle: 'Giấy cổ · Chu sa',
    isLight: true,
    swatchBg: '#f4ebdb',
    swatchAccent: '#a13827',
    regexNamePattern: /giấy\s*tuyên|tuyên\s*chỉ|thư\s*quyển|xuan\s*paper|tuyên\s*thư/i,
  },
  {
    id: 'lang_kinh',
    name: 'Lăng Kính Tinh Khung',
    shortName: 'Tinh Khung',
    subtitle: 'Đêm sao · Lăng kính',
    isLight: false,
    swatchBg: '#121530',
    swatchAccent: '#818cf8',
    regexNamePattern: /lăng\s*kính|tinh\s*khung|starfield|prism\s*sky|tinh\s*hà/i,
  },
  {
    id: 'mac_ngoc',
    name: 'Mặc Ngọc Đọc Đêm',
    shortName: 'Mặc Ngọc',
    subtitle: 'Ngọc trầm · Êm mắt',
    isLight: false,
    swatchBg: '#0c1c19',
    swatchAccent: '#34d399',
    regexNamePattern: /mặc\s*ngọc|đọc\s*đêm|dark\s*jade|mặc\s*bích/i,
  },
  {
    id: 'thanh_tu',
    name: 'Thanh Từ Thủy Mặc',
    shortName: 'Thanh Từ',
    subtitle: 'Men ngọc · Thủy mặc',
    isLight: true,
    swatchBg: '#e8f0ec',
    swatchAccent: '#1f6f66',
    regexNamePattern: /thanh\s*từ|thủy\s*mặc|celadon|porcelain/i,
  },
  {
    id: 'suong_hong',
    name: 'Sương Hồng Ngà Say',
    shortName: 'Sương Hồng',
    subtitle: 'Hồng ngà · Son trầm',
    isLight: true,
    swatchBg: '#f9eceb',
    swatchAccent: '#b3455d',
    regexNamePattern: /sương\s*hồng|ngà\s*say|blush|yên\s*hà|hồng\s*ngà/i,
  },
];

function matchRuleToKinhGioiSkin(rule: SillyTavernRegexRule): KinhGioiSkinId | null {
  const name = (rule.scriptName || '').trim();
  if (!name) return null;
  for (const skin of KINH_GIOI_SKINS) {
    if (skin.regexNamePattern && skin.regexNamePattern.test(name)) {
      return skin.id;
    }
  }
  return null;
}

export function readStoredKinhGioiSkin(): KinhGioiSkinId {
  try {
    if (typeof localStorage === 'undefined') return 'kinh_uyen';
    const raw = localStorage.getItem(KINH_GIOI_SKIN_STORAGE_KEY);
    if (KINH_GIOI_SKINS.some((s) => s.id === raw)) {
      return raw as KinhGioiSkinId;
    }
  } catch {
    // Ignore storage errors
  }
  return 'kinh_uyen';
}

export function writeStoredKinhGioiSkin(skinId: KinhGioiSkinId): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(KINH_GIOI_SKIN_STORAGE_KEY, skinId);
    }
  } catch {
    // Ignore storage errors
  }
}

export function detectActiveKinhGioiSkin(
  customRules?: SillyTavernRegexRule[],
): KinhGioiSkinId {
  const rules = customRules ?? readStoredSillyTavernRegexRules();
  let hasAnySkinRegexRule = false;
  for (const rule of rules) {
    const matchedSkin = matchRuleToKinhGioiSkin(rule);
    if (!matchedSkin) continue;
    hasAnySkinRegexRule = true;
    if (rule.enabled) {
      return matchedSkin;
    }
  }
  if (hasAnySkinRegexRule) {
    return 'kinh_uyen';
  }
  return readStoredKinhGioiSkin();
}

export function applyKinhGioiSkinToRegexRules(skinId: KinhGioiSkinId): {
  nextRules: SillyTavernRegexRule[];
  matchedRuleName?: string;
  changed: boolean;
} {
  writeStoredKinhGioiSkin(skinId);
  const current = readStoredSillyTavernRegexRules();
  let matchedRuleName: string | undefined;
  let changed = false;

  const nextRules = current.map((rule) => {
    const ruleSkin = matchRuleToKinhGioiSkin(rule);
    if (!ruleSkin) return rule;
    const shouldEnable = skinId !== 'kinh_uyen' && ruleSkin === skinId;
    if (shouldEnable && !matchedRuleName) {
      matchedRuleName = rule.scriptName;
    }
    if (rule.enabled !== shouldEnable) {
      changed = true;
      return { ...rule, enabled: shouldEnable };
    }
    return rule;
  });

  if (changed) {
    writeStoredSillyTavernRegexRules(nextRules);
  }

  return { nextRules, matchedRuleName, changed };
}

// ============================================================================
// Ark P&P Auto-Clean / Backup / Restore & ST Choices Detection
// ============================================================================

const ARK_PNP_BACKUP_BEFORE_ST_KEY = 'ark_lite_pnp_backup_before_st_v1';

/**
 * Keeps only #47 `03. Chat History` (`m3`) and #48 `04. Đóng thẻ </chathistory>` (`m4`)
 * active so SillyTavern presets don't collide with legacy Ark Lite P&P modules.
 */
export function isChatHistoryEssentialArkModule(mod: PresetModule): boolean {
  const id = (mod.id || '').trim().toLowerCase();
  if (id === 'm3' || id === 'm4') return true;
  const trimmedContent = (mod.content || '').trim();
  if (trimmedContent === 'Chat History' || trimmedContent === '</chathistory>') {
    return true;
  }
  const name = (mod.name || '').trim();
  if (
    /03\.\s*chat\s*history/i.test(name) ||
    /04\.\s*đóng\s*thẻ\s*<\/chathistory>/i.test(name)
  ) {
    return true;
  }
  return false;
}

export function readArkPnpBackupBeforeSt(): Record<string, boolean> | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(ARK_PNP_BACKUP_BEFORE_ST_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return null;
    }
    const out: Record<string, boolean> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === 'boolean') {
        out[k] = v;
      }
    }
    return Object.keys(out).length > 0 ? out : null;
  } catch {
    return null;
  }
}

export function saveArkPnpBackupBeforeSt(modules: PresetModule[]): void {
  try {
    if (typeof localStorage === 'undefined') return;
    const snapshot: Record<string, boolean> = {};
    for (const mod of modules) {
      if (mod.id) {
        snapshot[mod.id] = Boolean(mod.enabled);
      }
    }
    localStorage.setItem(
      ARK_PNP_BACKUP_BEFORE_ST_KEY,
      JSON.stringify(snapshot),
    );
  } catch {
    // Ignore storage quota / private mode errors
  }
}

export function clearArkPnpBackupBeforeSt(): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(ARK_PNP_BACKUP_BEFORE_ST_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function disableNonEssentialArkModules(modules: PresetModule[]): {
  nextModules: PresetModule[];
  disabledCount: number;
} {
  let disabledCount = 0;
  const nextModules = modules.map((mod) => {
    const keep = isChatHistoryEssentialArkModule(mod);
    if (keep) {
      return mod.enabled ? mod : { ...mod, enabled: true };
    }
    if (mod.enabled) {
      disabledCount += 1;
      return { ...mod, enabled: false };
    }
    return mod;
  });
  return { nextModules, disabledCount };
}

export function restoreArkModulesFromBackup(modules: PresetModule[]): {
  nextModules: PresetModule[];
  restoredCount: number;
  hadBackup: boolean;
} {
  const backup = readArkPnpBackupBeforeSt();
  if (!backup) {
    return { nextModules: modules, restoredCount: 0, hadBackup: false };
  }
  let restoredCount = 0;
  const nextModules = modules.map((mod) => {
    if (!mod.id || typeof backup[mod.id] !== 'boolean') return mod;
    const targetEnabled = backup[mod.id];
    if (mod.enabled !== targetEnabled) {
      if (targetEnabled) restoredCount += 1;
      return { ...mod, enabled: targetEnabled };
    }
    return mod;
  });
  return { nextModules, restoredCount, hadBackup: true };
}

/**
 * Returns true when an active SillyTavern preset has interactive choice cards
 * (`ui_choices_enabled` / `<lk_choices>`) turned on, so the reading room can
 * auto-hide Ark Lite's redundant bottom `AI gợi ý` drawer by default.
 */
export function hasSillyTavernChoicesEnabled(
  pack: SillyTavernPresetPack | null | undefined,
): boolean {
  if (!pack || !Array.isArray(pack.prompts)) return false;

  let explicitVarState: boolean | null = null;
  let hasChoicesPromptOn = false;

  const setvarRe =
    /\{\{\s*setvar\s*::\s*ui_choices_enabled\s*::\s*([^}]*)\}\}/gi;

  for (const item of pack.prompts) {
    if (!item || !item.enabled || item.isMarker) continue;

    const id = (item.identifier || '').trim();
    const rawContent = item.content || '';
    const cleanedContent = rawContent.replace(/\{\{\/\/[\s\S]*?\}\}/g, '');

    // Check explicit {{setvar::ui_choices_enabled::...}} assignments in order
    let match: RegExpExecArray | null;
    setvarRe.lastIndex = 0;
    while ((match = setvarRe.exec(cleanedContent)) !== null) {
      const val = (match[1] || '').trim().toLowerCase();
      if (
        val === '' ||
        val === '0' ||
        val === 'false' ||
        val === 'off' ||
        val === 'no' ||
        val === 'none'
      ) {
        explicitVarState = false;
      } else {
        explicitVarState = true;
      }
    }

    if (
      /^(?:ui_choices(?:_enabled)?|lk_choices|action_choices|choice_cards)$/i.test(
        id,
      ) ||
      /ui_choices_enabled/i.test(id)
    ) {
      hasChoicesPromptOn = true;
    } else if (/<lk_choices[\s>]/i.test(cleanedContent)) {
      hasChoicesPromptOn = true;
    }
  }

  if (explicitVarState !== null) {
    return explicitVarState;
  }
  return hasChoicesPromptOn;
}

export const ST_NO_LEGACY_PARALLEL_DIRECTIVE =
  '[ĐỊNH DẠNG BẮT BUỘC: Tuyệt đối KHÔNG viết mục "[Thế giới song song]" dạng văn bản gạch đầu dòng cũ ở cuối truyện; chỉ sử dụng đúng cấu trúc thẻ của Preset SillyTavern hiện hành.]';

const LEGACY_PARALLEL_HEADER_RE =
  /^\s*(?:#{1,6}\s*)?(?:[*_~`>\s]*)(?:[\p{Extended_Pictographic}\uFE0F\s]*)?(?:(?:\*{1,2})?\[\s*(?:Thế\s*giới\s*song\s*song|Sổ\s*tuyến\s*ẩn)(?:\s*[^\]]{0,36})?\s*\](?:\*{1,2})?|(?:\*{1,2}|#{1,4}\s*)\s*(?:Thế\s*giới\s*song\s*song|Sổ\s*tuyến\s*ẩn)(?:\*{1,2})?)\s*[:：\-–—]?\s*(.*)$/iu;

const LEGACY_PARALLEL_BOUNDARY_RE =
  /^\s*(?:(?:🎮|⚽|📊|🏢|📋|🧭|🗓️|⛰️|✍️?|🌐|🌌|🔮|🧬|💼)\s*\[|\[\s*(?:EIDOLON|KAIRO|EA\s*SPORTS|THÁI\s*SƠ|KHỞI\s*ĐIỂM|REAL\s*WORLD|HOÀNG\s*THIÊN|MINH\s*KÍNH|TRÙNG\s*SÀO|TYCOON|KHÁC\s*BIỆT|BẢNG\s*TRẠNG\s*THÁI|HUD|Gợi\s*ý|Lựa\s*chọn)\b|<\/?(?:mvu_state|UpdateVariable|JSONPatch|lk_[a-z0-9_-]+|wave_mind|wave_parallel|parallel_world|inner_thought|visual_memory|story_image_prompts)\b|:::[a-z0-9_-]+)/iu;

const LEGACY_PARALLEL_DIVIDER_RE = /^\s*(?:[-*_]{3,}|═{3,}|─{3,}|━{3,})\s*$/;

/**
 * Strips legacy Ark Lite `[Thế giới song song]` / `<wave_parallel>` sections
 * and all their trailing bullet lines from past assistant messages when a
 * SillyTavern preset is active, breaking historical format inertia.
 */
export function stripLegacyParallelWorldBlock(rawText: string): string {
  if (!rawText) return rawText;
  if (
    !/(?:Thế\s*giới\s*song\s*song|Sổ\s*tuyến\s*ẩn|<wave_parallel|<parallel_world)/i.test(
      rawText,
    )
  ) {
    return rawText;
  }

  let working = rawText.replace(
    /<(?:wave_parallel|parallel_world)\b[^>]*>[\s\S]*?(?:<\/(?:wave_parallel|parallel_world)\s*>|(?=\n\s*(?:(?:🎮|⚽|📊|🏢|📋|🧭|🗓️|⛰️|✍️?|🌐|🌌|🔮|🧬|💼)\s*\[|<\/?(?:mvu_state|UpdateVariable|lk_[a-z0-9_-]+|wave_mind|visual_memory|story_image_prompts)\b))|$)/gi,
    '\n',
  );

  const lines = working.split(/\r?\n/);
  const keptLines: string[] = [];
  let inParallelSection = false;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (LEGACY_PARALLEL_HEADER_RE.test(line)) {
      inParallelSection = true;
      continue;
    }

    if (inParallelSection) {
      if (LEGACY_PARALLEL_BOUNDARY_RE.test(line)) {
        inParallelSection = false;
        keptLines.push(line);
        continue;
      }
      if (LEGACY_PARALLEL_DIVIDER_RE.test(line)) {
        let probe = i + 1;
        while (probe < lines.length && !lines[probe].trim()) probe += 1;
        const nextLine = probe < lines.length ? lines[probe] : '';
        if (!nextLine || LEGACY_PARALLEL_BOUNDARY_RE.test(nextLine)) {
          inParallelSection = false;
        }
        continue;
      }
      continue;
    }

    keptLines.push(line);
  }

  working = keptLines
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/(?:\n\s*(?:[-*_]{3,}|═{3,}|─{3,}|━{3,})\s*)+$/g, '')
    .trim();

  return working;
}

/**
 * Auto-enables `ui_parallel_enabled` (Thẻ · Tuyến Ngầm Song Song Hậu Trường)
 * when activating a Kính Giới V2.1 (`extensions.lk_prism_meta`) preset pack
 * so it seamlessly replaces Ark Lite's legacy `[Thế giới song song]` block.
 */
export function enableUiParallelInLkPrismPack(
  pack: SillyTavernPresetPack,
): { pack: SillyTavernPresetPack; enabledNow: boolean } {
  if (!hasLkPrismMeta(pack) || !Array.isArray(pack.prompts)) {
    return { pack, enabledNow: false };
  }

  let enabledNow = false;
  const nextPrompts = pack.prompts.map((item) => {
    if (!item || item.isMarker) return item;
    const id = (item.identifier || '').trim().toLowerCase();
    const name = (item.name || '').trim().toLowerCase();
    const isParallelCardItem =
      id === 'ui_parallel_enabled' ||
      id === 'ui_parallel' ||
      /ui_parallel_enabled/i.test(id) ||
      /tuyến\s*ngầm\s*song\s*song/i.test(name);

    if (isParallelCardItem && !item.enabled) {
      enabledNow = true;
      return { ...item, enabled: true };
    }
    return item;
  });

  if (!enabledNow) {
    return { pack, enabledNow: false };
  }
  return {
    pack: { ...pack, prompts: nextPrompts },
    enabledNow: true,
  };
}

// ============================================================================
// Tavern Helper Scripts (`type: "script"`) + Main Window Polyfills & Draggable Widgets
// ============================================================================

export const TAVERN_HELPER_SCRIPTS_STORAGE_KEY =
  'ark_lite_tavern_helper_scripts_v1';
export const TAVERN_HELPER_WIDGET_POS_STORAGE_KEY =
  'ark_lite_floating_widget_positions_v1';
export const TAVERN_HELPER_VARS_STORAGE_KEY = 'ark_lite_tavern_helper_vars_v1';
export const TAVERN_HELPER_EXT_SETTINGS_KEY =
  'ark_lite_tavern_ext_settings_v1';

export const TAVERN_HELPER_IDB_NAME = 'ark_lite_tavern_helper_db';
export const TAVERN_HELPER_IDB_VERSION = 1;
export const TAVERN_HELPER_IDB_STORE = 'kv';
const TAVERN_HELPER_IDB_SCRIPTS_KEY = 'scripts';
const TAVERN_HELPER_IDB_WIDGET_POS_KEY = 'widget_positions';

export interface TavernHelperScriptItem {
  id: string;
  name: string;
  content: string;
  enabled: boolean;
  type: string;
  info?: string;
  importedAt: string;
  lastError?: string;
}

export interface TavernHelperSaveResult {
  ok: boolean;
  scripts: TavernHelperScriptItem[];
  storage: 'indexeddb' | 'memory_only';
  error?: string;
}

export interface TavernHelperHydrationResult {
  ok: boolean;
  scripts: TavernHelperScriptItem[];
  widgetPositions: Record<string, SavedWidgetPos>;
  migratedScriptsFromLocalStorage: boolean;
  migratedWidgetsFromLocalStorage: boolean;
  error?: string;
}

interface StoredTavernHelperScriptsRecord {
  version: number;
  updatedAt: string;
  scripts: TavernHelperScriptItem[];
}

export interface ArkTavernContextSnapshot {
  turns: Array<{ user?: string; assistant?: string; id?: string }>;
  playerName?: string;
  charName?: string;
  personaDescription?: string;
  onNotify?: (msg: string, type?: 'info' | 'err') => void;
}

let cachedTavernHelperScripts: TavernHelperScriptItem[] | null = null;
let cachedWidgetPositions: Record<string, SavedWidgetPos> | null = null;
let tavernHelperStorageHydrated = false;
let tavernHelperHydrationPromise: Promise<TavernHelperHydrationResult> | null =
  null;
let tavernHelperScriptsMutationVersion = 0;
let tavernHelperDbPromise: Promise<IDBDatabase> | null = null;
let tavernHelperScriptsWriteQueue: Promise<unknown> = Promise.resolve();
let tavernHelperWidgetPosWriteQueue: Promise<unknown> = Promise.resolve();

const tavernHelperScriptListeners = new Set<() => void>();
let liveArkContextProvider: (() => ArkTavernContextSnapshot) | null = null;

function formatTavernHelperStorageError(
  err: unknown,
  actionLabel: string,
  payloadBytes?: number,
): string {
  const errName =
    err && typeof err === 'object' && 'name' in err
      ? String((err as { name?: unknown }).name || '')
      : '';
  const errMsg = err instanceof Error ? err.message : String(err || '');
  const sizeHint =
    typeof payloadBytes === 'number' && payloadBytes > 0
      ? ` (~${(payloadBytes / (1024 * 1024)).toFixed(2)} MB)`
      : '';

  if (
    /QuotaExceededError|NS_ERROR_DOM_QUOTA_REACHED|quota/i.test(
      `${errName} ${errMsg}`,
    )
  ) {
    return `Không thể ${actionLabel}${sizeHint} vào IndexedDB vì bộ nhớ trình duyệt đã đầy (QuotaExceededError). Hãy giải phóng dung lượng trình duyệt hoặc xóa bớt script cũ.`;
  }
  if (
    /SecurityError|InvalidStateError|indexedDB_unavailable/i.test(
      `${errName} ${errMsg}`,
    )
  ) {
    return `Không thể ${actionLabel}${sizeHint} vì trình duyệt đang chặn IndexedDB (ví dụ chế độ ẩn danh hoặc hạn chế lưu trữ). Chi tiết: ${errMsg || errName}`;
  }
  return `Lỗi IndexedDB khi ${actionLabel}${sizeHint}: ${errMsg || errName || 'Không rõ nguyên nhân'}`;
}

function estimateScriptsPayloadBytes(scripts: TavernHelperScriptItem[]): number {
  let chars = 0;
  for (const s of scripts) {
    chars += (s.content?.length || 0) + (s.name?.length || 0) + (s.info?.length || 0) + 128;
  }
  // UTF-16 in JS / IndexedDB structured clone approximates ~1-2 bytes per char
  return chars;
}

function openTavernHelperDb(): Promise<IDBDatabase> {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(
      new Error('indexedDB_unavailable: Trình duyệt không hỗ trợ IndexedDB.'),
    );
  }
  if (tavernHelperDbPromise) {
    return tavernHelperDbPromise;
  }

  tavernHelperDbPromise = new Promise<IDBDatabase>((resolve, reject) => {
    let request: IDBOpenDBRequest;
    try {
      request = indexedDB.open(
        TAVERN_HELPER_IDB_NAME,
        TAVERN_HELPER_IDB_VERSION,
      );
    } catch (err) {
      tavernHelperDbPromise = null;
      reject(err);
      return;
    }

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(TAVERN_HELPER_IDB_STORE)) {
        db.createObjectStore(TAVERN_HELPER_IDB_STORE);
      }
    };

    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => {
        db.close();
        tavernHelperDbPromise = null;
      };
      db.onclose = () => {
        tavernHelperDbPromise = null;
      };
      resolve(db);
    };

    request.onerror = () => {
      tavernHelperDbPromise = null;
      reject(
        request.error ||
          new Error('Không thể mở cơ sở dữ liệu IndexedDB của Tavern Helper.'),
      );
    };

    request.onblocked = () => {
      tavernHelperDbPromise = null;
      reject(
        new Error(
          'Kết nối IndexedDB bị chặn bởi tab khác đang mở cùng trang.',
        ),
      );
    };
  });

  return tavernHelperDbPromise;
}

async function idbGetTavernHelperValue<T>(key: string): Promise<T | undefined> {
  const db = await openTavernHelperDb();
  return new Promise<T | undefined>((resolve, reject) => {
    let tx: IDBTransaction;
    try {
      tx = db.transaction(TAVERN_HELPER_IDB_STORE, 'readonly');
    } catch (err) {
      tavernHelperDbPromise = null;
      reject(err);
      return;
    }
    const store = tx.objectStore(TAVERN_HELPER_IDB_STORE);
    const req = store.get(key);
    let value: T | undefined;
    req.onsuccess = () => {
      value = req.result as T | undefined;
    };
    req.onerror = () => {
      reject(req.error || new Error(`Không thể đọc khóa "${key}" từ IndexedDB.`));
    };
    tx.oncomplete = () => resolve(value);
    tx.onerror = () => {
      reject(tx.error || new Error(`Giao dịch đọc "${key}" trong IndexedDB thất bại.`));
    };
    tx.onabort = () => {
      reject(tx.error || new Error(`Giao dịch đọc "${key}" trong IndexedDB bị hủy.`));
    };
  });
}

async function idbSetTavernHelperValue<T>(key: string, value: T): Promise<void> {
  const db = await openTavernHelperDb();
  return new Promise<void>((resolve, reject) => {
    let tx: IDBTransaction;
    try {
      tx = db.transaction(TAVERN_HELPER_IDB_STORE, 'readwrite');
    } catch (err) {
      tavernHelperDbPromise = null;
      reject(err);
      return;
    }
    const store = tx.objectStore(TAVERN_HELPER_IDB_STORE);
    const req = store.put(value, key);
    req.onerror = () => {
      reject(req.error || new Error(`Không thể ghi khóa "${key}" vào IndexedDB.`));
    };
    tx.oncomplete = () => resolve();
    tx.onerror = () => {
      reject(tx.error || new Error(`Giao dịch ghi "${key}" vào IndexedDB thất bại.`));
    };
    tx.onabort = () => {
      reject(tx.error || new Error(`Giao dịch ghi "${key}" vào IndexedDB bị hủy.`));
    };
  });
}

export function registerArkTavernContextProvider(
  provider: (() => ArkTavernContextSnapshot) | null,
): void {
  liveArkContextProvider = provider;
}

export function subscribeTavernHelperScripts(listener: () => void): () => void {
  tavernHelperScriptListeners.add(listener);
  return () => {
    tavernHelperScriptListeners.delete(listener);
  };
}

function notifyTavernHelperScriptListeners(): void {
  for (const fn of tavernHelperScriptListeners) {
    try {
      fn();
    } catch {
      // Ignore subscriber errors
    }
  }
}

function isExecutableScriptRecord(
  obj: unknown,
  insideScriptsContainer = false,
): obj is Record<string, unknown> {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false;
  const isRegexRule = isLikelyRawRegexRuleObject(obj);
  if (isRegexRule) return false;

  const rec = obj as Record<string, unknown>;
  if (typeof rec.content !== 'string' || !rec.content.trim()) return false;

  const rawType =
    typeof rec.type === 'string' ? rec.type.trim().toLowerCase() : '';
  if (
    rawType === 'script' ||
    rawType === 'tavern_helper' ||
    rawType === 'js_slash_runner' ||
    rawType === 'helper'
  ) {
    return true;
  }
  if (typeof rec.script_type === 'string' && rec.script_type.trim()) {
    return true;
  }
  if (
    insideScriptsContainer &&
    (typeof rec.name === 'string' || typeof rec.id === 'string')
  ) {
    return true;
  }
  return false;
}

function extractNameFromScriptContent(content: string): string {
  const titleMatch =
    content.match(/@name\s+([^\r\n]+)/i) ||
    content.match(/\/\*\s*([^\r\n*]{3,60})/) ||
    content.match(/\/\/\s*([^\r\n]{3,60})/);
  if (titleMatch?.[1]) {
    const cleaned = titleMatch[1].replace(/\*\/.*$/, '').trim();
    if (cleaned.length >= 3) return cleaned.slice(0, 96);
  }
  return '';
}

function normalizeSingleTavernHelperScript(
  raw: Record<string, unknown>,
  index: number,
  fallbackFileName?: string,
): TavernHelperScriptItem | null {
  const rawContent = typeof raw.content === 'string' ? raw.content : '';
  if (!rawContent.trim()) return null;

  const rawName =
    (typeof raw.name === 'string' && raw.name.trim()) ||
    (typeof raw.scriptName === 'string' && raw.scriptName.trim()) ||
    (typeof raw.title === 'string' && raw.title.trim()) ||
    extractNameFromScriptContent(rawContent) ||
    derivePresetNameFromFile(fallbackFileName) ||
    `Tavern Script #${index + 1}`;

  const rawId =
    typeof raw.id === 'string' && raw.id.trim()
      ? raw.id.trim().slice(0, 120)
      : `th_script_${Date.now()}_${index}_${Math.random().toString(36).slice(2, 6)}`;

  let enabled = true;
  if (typeof raw.enabled === 'boolean') {
    enabled = raw.enabled;
  } else if (typeof raw.disabled === 'boolean') {
    enabled = !raw.disabled;
  }

  const rawType =
    typeof raw.type === 'string' && raw.type.trim()
      ? raw.type.trim()
      : 'script';

  return {
    id: rawId,
    name: rawName.slice(0, 120),
    content: rawContent,
    enabled,
    type: rawType,
    ...(typeof raw.info === 'string' && raw.info.trim()
      ? { info: raw.info.trim().slice(0, 400) }
      : {}),
    importedAt:
      typeof raw.importedAt === 'string' && raw.importedAt.trim()
        ? raw.importedAt.trim()
        : new Date().toISOString(),
    ...(typeof raw.lastError === 'string' && raw.lastError.trim()
      ? { lastError: raw.lastError.trim().slice(0, 300) }
      : {}),
  };
}

export function extractTavernHelperScriptsFromParsed(
  obj: unknown,
  fallbackFileName?: string,
): TavernHelperScriptItem[] {
  if (!obj || typeof obj !== 'object') return [];

  const collected: Record<string, unknown>[] = [];
  const visited = new Set<unknown>();

  const walk = (node: unknown, depth: number, inScriptsContainer: boolean) => {
    if (!node || typeof node !== 'object' || depth > 8 || visited.has(node)) {
      return;
    }
    visited.add(node);

    if (Array.isArray(node)) {
      // Handle TavernHelper v2/v3 tuple formats: ["script", {...}] or ["scripts", [...]]
      if (node.length === 2 && typeof node[0] === 'string') {
        const tupleTag = node[0].trim().toLowerCase();
        if (tupleTag === 'script' && isExecutableScriptRecord(node[1], true)) {
          collected.push(node[1]);
          return;
        }
        if (tupleTag === 'scripts' && node[1] && typeof node[1] === 'object') {
          walk(node[1], depth + 1, true);
          return;
        }
      }
      for (const item of node) {
        if (isExecutableScriptRecord(item, inScriptsContainer)) {
          collected.push(item);
        } else if (item && typeof item === 'object') {
          walk(item, depth + 1, inScriptsContainer);
        }
      }
      return;
    }

    const rec = node as Record<string, unknown>;
    if (isExecutableScriptRecord(rec, inScriptsContainer)) {
      collected.push(rec);
    }

    if (Array.isArray(rec.scripts)) {
      walk(rec.scripts, depth + 1, true);
    }
    const helperKeys = [
      'tavern_helper',
      'tavernHelper',
      'TavernHelper',
      'JS-Slash-Runner',
      'js_slash_runner',
    ];
    for (const hKey of helperKeys) {
      if (rec[hKey] && typeof rec[hKey] === 'object') {
        walk(rec[hKey], depth + 1, true);
      }
    }
    if (rec.extensions && typeof rec.extensions === 'object') {
      walk(rec.extensions, depth + 1, inScriptsContainer);
    }
    if (rec.data && typeof rec.data === 'object') {
      walk(rec.data, depth + 1, inScriptsContainer);
    }
  };

  walk(obj, 0, false);

  const out: TavernHelperScriptItem[] = [];
  const seenIds = new Set<string>();
  const seenSigs = new Set<string>();

  collected.forEach((raw, idx) => {
    const normalized = normalizeSingleTavernHelperScript(
      raw,
      idx,
      fallbackFileName,
    );
    if (!normalized) return;
    const sig = `${normalized.name.trim().toLowerCase()}\u0001${normalized.content.length}\u0001${normalized.content.slice(0, 120)}`;
    if (seenSigs.has(sig)) return;
    seenSigs.add(sig);

    let uniqueId = normalized.id;
    if (seenIds.has(uniqueId)) {
      uniqueId = `${uniqueId}_${idx + 1}`;
    }
    seenIds.add(uniqueId);
    out.push({ ...normalized, id: uniqueId });
  });

  return out;
}

function normalizeStoredTavernHelperScripts(
  scripts: unknown,
): TavernHelperScriptItem[] {
  if (!Array.isArray(scripts)) return [];
  const normalized: TavernHelperScriptItem[] = [];
  const seenIds = new Set<string>();
  scripts.forEach((rawItem, idx) => {
    if (!rawItem || typeof rawItem !== 'object') return;
    const item = rawItem as Partial<TavernHelperScriptItem>;
    if (typeof item.content !== 'string' || !item.content.trim()) {
      return;
    }
    let id =
      (typeof item.id === 'string' ? item.id.trim() : '') ||
      `th_script_${Date.now()}_${idx}`;
    if (seenIds.has(id)) id = `${id}_${idx}`;
    seenIds.add(id);
    normalized.push({
      id,
      name:
        (typeof item.name === 'string' && item.name.trim()
          ? item.name.trim()
          : `Script #${idx + 1}`
        ).slice(0, 120),
      content: item.content,
      enabled: Boolean(item.enabled),
      type:
        (typeof item.type === 'string' && item.type.trim()
          ? item.type.trim()
          : 'script'),
      ...(typeof item.info === 'string' && item.info.trim()
        ? { info: item.info }
        : {}),
      importedAt:
        typeof item.importedAt === 'string' && item.importedAt.trim()
          ? item.importedAt
          : new Date().toISOString(),
      ...(typeof item.lastError === 'string' && item.lastError.trim()
        ? { lastError: item.lastError }
        : {}),
    });
  });
  return normalized;
}

function readLegacyLocalStorageTavernScripts(): {
  present: boolean;
  scripts: TavernHelperScriptItem[];
} {
  try {
    if (typeof localStorage === 'undefined') {
      return { present: false, scripts: [] };
    }
    const raw = localStorage.getItem(TAVERN_HELPER_SCRIPTS_STORAGE_KEY);
    if (!raw) return { present: false, scripts: [] };
    const parsed = JSON.parse(raw);
    const extracted = Array.isArray(parsed)
      ? normalizeStoredTavernHelperScripts(parsed)
      : extractTavernHelperScriptsFromParsed(parsed);
    return { present: true, scripts: extracted };
  } catch (err) {
    console.error(
      '[TavernHelper Storage] Failed to read legacy localStorage scripts:',
      err,
    );
    return { present: false, scripts: [] };
  }
}

function readLegacyLocalStorageWidgetPositions(): {
  present: boolean;
  positions: Record<string, SavedWidgetPos>;
} {
  try {
    if (typeof localStorage === 'undefined') {
      return { present: false, positions: {} };
    }
    const raw = localStorage.getItem(TAVERN_HELPER_WIDGET_POS_STORAGE_KEY);
    if (!raw) return { present: false, positions: {} };
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return {
        present: true,
        positions: parsed as Record<string, SavedWidgetPos>,
      };
    }
    return { present: true, positions: {} };
  } catch (err) {
    console.error(
      '[TavernHelper Storage] Failed to read legacy localStorage widget positions:',
      err,
    );
    return { present: false, positions: {} };
  }
}

function removeLegacyLocalStorageKeySafe(key: string): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(key);
    }
  } catch {
    // Best-effort cleanup of legacy localStorage copy after IndexedDB commit
  }
}

export function readStoredTavernHelperScripts(): TavernHelperScriptItem[] {
  if (cachedTavernHelperScripts !== null) {
    return cachedTavernHelperScripts;
  }
  // Synchronous fallback only before async IndexedDB hydration finishes
  const legacy = readLegacyLocalStorageTavernScripts();
  return legacy.scripts;
}

export async function hydrateTavernHelperStorage(): Promise<TavernHelperHydrationResult> {
  if (tavernHelperStorageHydrated) {
    return {
      ok: true,
      scripts: cachedTavernHelperScripts ?? [],
      widgetPositions: cachedWidgetPositions ?? {},
      migratedScriptsFromLocalStorage: false,
      migratedWidgetsFromLocalStorage: false,
    };
  }
  if (tavernHelperHydrationPromise) {
    return tavernHelperHydrationPromise;
  }

  const startMutationVersion = tavernHelperScriptsMutationVersion;

  tavernHelperHydrationPromise = (async (): Promise<TavernHelperHydrationResult> => {
    const errors: string[] = [];
    let restoredScripts: TavernHelperScriptItem[] = [];
    let restoredPositions: Record<string, SavedWidgetPos> = {};
    let migratedScriptsFromLocalStorage = false;
    let migratedWidgetsFromLocalStorage = false;

    try {
      const [idbScriptsRaw, idbWidgetsRaw] = await Promise.all([
        idbGetTavernHelperValue<
          StoredTavernHelperScriptsRecord | TavernHelperScriptItem[]
        >(TAVERN_HELPER_IDB_SCRIPTS_KEY),
        idbGetTavernHelperValue<Record<string, SavedWidgetPos>>(
          TAVERN_HELPER_IDB_WIDGET_POS_KEY,
        ),
      ]);

      // 1. Restore scripts from IndexedDB, or migrate legacy localStorage once
      if (idbScriptsRaw !== undefined) {
        const list = Array.isArray(idbScriptsRaw)
          ? idbScriptsRaw
          : idbScriptsRaw?.scripts;
        restoredScripts = normalizeStoredTavernHelperScripts(list);
      } else {
        const legacy = readLegacyLocalStorageTavernScripts();
        restoredScripts = legacy.scripts;
        if (legacy.present && legacy.scripts.length > 0) {
          try {
            await idbSetTavernHelperValue<StoredTavernHelperScriptsRecord>(
              TAVERN_HELPER_IDB_SCRIPTS_KEY,
              {
                version: 1,
                updatedAt: new Date().toISOString(),
                scripts: legacy.scripts,
              },
            );
            migratedScriptsFromLocalStorage = true;
            removeLegacyLocalStorageKeySafe(TAVERN_HELPER_SCRIPTS_STORAGE_KEY);
          } catch (migrateErr) {
            const msg = formatTavernHelperStorageError(
              migrateErr,
              'chuyển dữ liệu Tavern Helper Scripts sang IndexedDB',
              estimateScriptsPayloadBytes(legacy.scripts),
            );
            console.error('[TavernHelper Storage]', msg, migrateErr);
            errors.push(msg);
          }
        }
      }

      // 2. Restore floating widget positions from IndexedDB, or migrate legacy localStorage once
      if (
        idbWidgetsRaw &&
        typeof idbWidgetsRaw === 'object' &&
        !Array.isArray(idbWidgetsRaw)
      ) {
        restoredPositions = { ...idbWidgetsRaw };
      } else {
        const legacyPos = readLegacyLocalStorageWidgetPositions();
        restoredPositions = { ...legacyPos.positions };
        if (
          legacyPos.present &&
          Object.keys(legacyPos.positions).length > 0
        ) {
          try {
            await idbSetTavernHelperValue(
              TAVERN_HELPER_IDB_WIDGET_POS_KEY,
              legacyPos.positions,
            );
            migratedWidgetsFromLocalStorage = true;
            removeLegacyLocalStorageKeySafe(
              TAVERN_HELPER_WIDGET_POS_STORAGE_KEY,
            );
          } catch (migratePosErr) {
            const msg = formatTavernHelperStorageError(
              migratePosErr,
              'chuyển vị trí nút nổi sang IndexedDB',
            );
            console.error('[TavernHelper Storage]', msg, migratePosErr);
            errors.push(msg);
          }
        }
      }

      // Preserve any user mutation that occurred while IDB was hydrating
      if (tavernHelperScriptsMutationVersion === startMutationVersion) {
        cachedTavernHelperScripts = restoredScripts;
      } else if (cachedTavernHelperScripts !== null) {
        restoredScripts = cachedTavernHelperScripts;
      }

      cachedWidgetPositions = {
        ...restoredPositions,
        ...(cachedWidgetPositions ?? {}),
      };
      restoredPositions = cachedWidgetPositions;

      tavernHelperStorageHydrated = true;
      notifyTavernHelperScriptListeners();
      reapplyAllSavedFloatingWidgetPositions();

      return {
        ok: errors.length === 0,
        scripts: restoredScripts,
        widgetPositions: restoredPositions,
        migratedScriptsFromLocalStorage,
        migratedWidgetsFromLocalStorage,
        ...(errors.length > 0 ? { error: errors.join(' ') } : {}),
      };
    } catch (err) {
      const errMsg = formatTavernHelperStorageError(
        err,
        'khôi phục danh sách Tavern Helper Scripts từ IndexedDB',
      );
      console.error('[TavernHelper Storage]', errMsg, err);

      // Fallback to legacy localStorage read so UI does not lose small legacy items,
      // while explicitly surfacing the IndexedDB error instead of swallowing it.
      const legacyScripts = readLegacyLocalStorageTavernScripts().scripts;
      const legacyPositions = readLegacyLocalStorageWidgetPositions().positions;

      if (tavernHelperScriptsMutationVersion === startMutationVersion) {
        cachedTavernHelperScripts = legacyScripts;
      }
      cachedWidgetPositions = {
        ...legacyPositions,
        ...(cachedWidgetPositions ?? {}),
      };

      notifyTavernHelperScriptListeners();
      reapplyAllSavedFloatingWidgetPositions();

      return {
        ok: false,
        scripts: cachedTavernHelperScripts ?? legacyScripts,
        widgetPositions: cachedWidgetPositions,
        migratedScriptsFromLocalStorage: false,
        migratedWidgetsFromLocalStorage: false,
        error: errMsg,
      };
    } finally {
      tavernHelperHydrationPromise = null;
    }
  })();

  return tavernHelperHydrationPromise;
}

export function saveTavernHelperScripts(
  scripts: TavernHelperScriptItem[],
): Promise<TavernHelperSaveResult> {
  const normalized = normalizeStoredTavernHelperScripts(scripts);
  tavernHelperScriptsMutationVersion += 1;
  cachedTavernHelperScripts = normalized;
  notifyTavernHelperScriptListeners();

  const payloadBytes = estimateScriptsPayloadBytes(normalized);
  const record: StoredTavernHelperScriptsRecord = {
    version: 1,
    updatedAt: new Date().toISOString(),
    scripts: normalized,
  };

  const writeOp = tavernHelperScriptsWriteQueue.then(
    async (): Promise<TavernHelperSaveResult> => {
      try {
        await idbSetTavernHelperValue(TAVERN_HELPER_IDB_SCRIPTS_KEY, record);
        tavernHelperStorageHydrated = true;
        // Free legacy localStorage quota once safely persisted in IndexedDB
        removeLegacyLocalStorageKeySafe(TAVERN_HELPER_SCRIPTS_STORAGE_KEY);
        return {
          ok: true,
          scripts: normalized,
          storage: 'indexeddb',
        };
      } catch (err) {
        const errorMessage = formatTavernHelperStorageError(
          err,
          'lưu danh sách Tavern Helper Scripts',
          payloadBytes,
        );
        console.error('[TavernHelper Storage]', errorMessage, err);
        return {
          ok: false,
          scripts: normalized,
          storage: 'memory_only',
          error: errorMessage,
        };
      }
    },
  );

  tavernHelperScriptsWriteQueue = writeOp.then(
    () => undefined,
    () => undefined,
  );

  return writeOp;
}

export function writeStoredTavernHelperScripts(
  scripts: TavernHelperScriptItem[],
): TavernHelperScriptItem[] {
  const savePromise = saveTavernHelperScripts(scripts);
  void savePromise.then((res) => {
    if (!res.ok && res.error) {
      console.error('[TavernHelper Storage] Write failed:', res.error);
      showMainWindowToast('error', res.error, 'Tavern Helper Storage');
    }
  });
  return cachedTavernHelperScripts ?? [];
}

export function mergeTavernHelperScripts(
  existing: TavernHelperScriptItem[],
  incoming: TavernHelperScriptItem[],
): {
  nextScripts: TavernHelperScriptItem[];
  addedScripts: TavernHelperScriptItem[];
  updatedScripts: TavernHelperScriptItem[];
} {
  const next = [...existing];
  const addedScripts: TavernHelperScriptItem[] = [];
  const updatedScripts: TavernHelperScriptItem[] = [];

  for (const script of incoming) {
    const byIdIdx = next.findIndex((s) => s.id === script.id);
    const matchIdx =
      byIdIdx >= 0
        ? byIdIdx
        : next.findIndex(
            (s) =>
              s.name.trim().toLowerCase() === script.name.trim().toLowerCase(),
          );
    if (matchIdx >= 0) {
      const preservedId = next[matchIdx].id;
      const merged: TavernHelperScriptItem = {
        ...script,
        id: preservedId,
        lastError: undefined,
      };
      next[matchIdx] = merged;
      updatedScripts.push(merged);
    } else {
      next.push(script);
      addedScripts.push(script);
    }
  }

  return { nextScripts: next, addedScripts, updatedScripts };
}

export function parseTavernHelperScriptJson(
  rawText: string,
  fileName?: string,
):
  | {
      ok: true;
      scripts: TavernHelperScriptItem[];
    }
  | { ok: false; error: string } {
  const trimmed = String(rawText || '').trim();
  if (!trimmed) {
    return { ok: false, error: 'Nội dung JSON Script đang trống.' };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return { ok: false, error: 'Dữ liệu không phải định dạng JSON hợp lệ.' };
  }

  const scripts = extractTavernHelperScriptsFromParsed(parsed, fileName);
  if (scripts.length === 0) {
    return {
      ok: false,
      error:
        'Không tìm thấy Tavern Helper Script (type: "script" với mã JavaScript content) trong JSON.',
    };
  }
  return { ok: true, scripts };
}

// ============================================================================
// Main Window SillyTavern & TavernHelper Polyfills + Script Execution Engine
// ============================================================================

const STANDARD_TAVERN_EVENTS = Object.freeze({
  APP_READY: 'app_ready',
  SETTINGS_UPDATED: 'settings_updated',
  CHAT_CHANGED: 'chat_id_changed',
  GENERATION_AFTER_COMMANDS: 'generation_after_commands',
  GENERATION_STARTED: 'generation_started',
  GENERATION_STOPPED: 'generation_stopped',
  GENERATION_ENDED: 'generation_ended',
  MESSAGE_SENT: 'message_sent',
  MESSAGE_RECEIVED: 'message_received',
  MESSAGE_EDITED: 'message_edited',
  MESSAGE_DELETED: 'message_deleted',
  MESSAGE_SWIPED: 'message_swiped',
  USER_MESSAGE_RENDERED: 'user_message_rendered',
  CHARACTER_MESSAGE_RENDERED: 'character_message_rendered',
  EXTENSION_SETTINGS_LOADED: 'extension_settings_loaded',
  IMPERSONATE_READY: 'impersonate_ready',
  STREAM_TOKEN_RECEIVED: 'stream_token_received',
  WORLDINFO_SETTINGS_UPDATED: 'worldinfo_settings_updated',
});

type EventListenerFn = (...args: unknown[]) => unknown;

interface ArkWindowExtensions extends Window {
  console?: Console;
  SillyTavern?: Record<string, unknown>;
  TavernHelper?: Record<string, unknown>;
  CP32Runtime?: Record<string, unknown>;
  CP32Healer?: Record<string, unknown>;
  CP32Context?: Record<string, unknown>;
  CP32V5?: Record<string, unknown>;
  setExtensionPrompt?: (
    key: string,
    value: string,
    position?: unknown,
    depth?: unknown,
    scan?: unknown,
    role?: unknown,
  ) => void;
  getExtensionPrompt?: (key: string) => unknown;
  extension_prompts?: Record<string, unknown>;
  tavern_events?: Record<string, string>;
  eventSource?: Record<string, unknown>;
  eventOn?: (eventName: string, listener: EventListenerFn) => { stop: () => void };
  eventOnce?: (eventName: string, listener: EventListenerFn) => { stop: () => void };
  eventEmit?: (eventName: string, ...args: unknown[]) => Promise<void>;
  eventRemoveListener?: (eventName: string, listener: EventListenerFn) => void;
  eventClearEvent?: (eventName: string) => void;
  eventMakeLast?: (eventName: string, listener: EventListenerFn) => { stop: () => void };
  eventMakeFirst?: (eventName: string, listener: EventListenerFn) => { stop: () => void };
  getButtonEvent?: (name: string) => string;
  getVariables?: (opt?: unknown) => Record<string, unknown>;
  replaceVariables?: (vars: Record<string, unknown>, opt?: unknown) => void;
  insertOrAssignVariables?: (vars: Record<string, unknown>, opt?: unknown) => void;
  getChatMessages?: (range?: unknown) => Array<Record<string, unknown>>;
  setChatMessages?: (...args: unknown[]) => Promise<void>;
  setChatMessage?: (...args: unknown[]) => Promise<void>;
  getLastMessageId?: () => number;
  triggerSlash?: (cmd: string) => Promise<string>;
  st_echo?: (level: string, text: string) => void;
  toastr?: {
    info: (msg: string, title?: string) => void;
    success: (msg: string, title?: string) => void;
    warning: (msg: string, title?: string) => void;
    error: (msg: string, title?: string) => void;
    clear: () => void;
    remove: () => void;
    options: Record<string, unknown>;
  };
  _?: unknown;
  z?: unknown;
  $?: unknown;
  jQuery?: unknown;
  __arkStEventListeners?: Map<string, Set<EventListenerFn>>;
  __arkExtensionSettings?: Record<string, unknown>;
  __arkExtensionPrompts?: Map<string, unknown>;
  __arkChatMetadata?: Record<string, unknown>;
  __arkExecutedTavernScriptIds?: Set<string>;
  __arkFloatingWidgetsObserverInstalled?: boolean;
  __arkMainPolyfillsInstalled?: boolean;
  __arkCardErrorGuardInstalled?: boolean;
  __arkConsoleErrorWrapped?: boolean;
}

function readStoredExtensionSettings(): Record<string, unknown> {
  try {
    if (typeof localStorage === 'undefined') return {};
    const raw = localStorage.getItem(TAVERN_HELPER_EXT_SETTINGS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

let tavernHelperVarsVersion = 0;
const tavernHelperVarsListeners = new Set<() => void>();

export function subscribeTavernHelperVars(listener: () => void): () => void {
  tavernHelperVarsListeners.add(listener);
  return () => {
    tavernHelperVarsListeners.delete(listener);
  };
}

export function getTavernHelperVarsVersion(): number {
  return tavernHelperVarsVersion;
}

function notifyTavernHelperVarsListeners(): void {
  tavernHelperVarsVersion += 1;
  for (const fn of tavernHelperVarsListeners) {
    try {
      fn();
    } catch {
      // Ignore subscriber errors
    }
  }
}

function lookupCardVarByPath(
  vars: Record<string, unknown>,
  rawKey: string,
): unknown {
  const key = String(rawKey || '').trim();
  if (!key) return undefined;
  const resolveOnRoot = (root: Record<string, unknown>, k: string): unknown => {
    if (Object.prototype.hasOwnProperty.call(root, k)) {
      return root[k];
    }
    if (k.includes('.') || k.startsWith('/')) {
      const parts = k.startsWith('/')
        ? k.slice(1).split('/').filter(Boolean)
        : k.split('.').map((s) => s.trim()).filter(Boolean);
      let cur: unknown = root;
      for (const part of parts) {
        if (
          cur &&
          typeof cur === 'object' &&
          part in (cur as Record<string, unknown>)
        ) {
          cur = (cur as Record<string, unknown>)[part];
        } else {
          return undefined;
        }
      }
      return cur;
    }
    return undefined;
  };

  const direct = resolveOnRoot(vars, key);
  if (direct !== undefined) return direct;

  if (
    !key.startsWith('stat_data.') &&
    !key.startsWith('/stat_data/') &&
    vars.stat_data &&
    typeof vars.stat_data === 'object' &&
    !Array.isArray(vars.stat_data)
  ) {
    return resolveOnRoot(vars.stat_data as Record<string, unknown>, key);
  }
  return undefined;
}

function isPlainVarRecord(val: unknown): val is Record<string, unknown> {
  return Boolean(val && typeof val === 'object' && !Array.isArray(val));
}

function readStoredTavernVars(): Record<string, unknown> {
  try {
    if (typeof localStorage === 'undefined') return {};
    const raw = localStorage.getItem(TAVERN_HELPER_VARS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

function synchronizeProtagonistVonBetweenRoots(
  prevVars: Record<string, unknown>,
  nextVars: Record<string, unknown>,
): Record<string, unknown> {
  const cloned: Record<string, unknown> = { ...nextVars };
  const prevTopMc = isPlainVarRecord(prevVars['Nhân vật chính'])
    ? prevVars['Nhân vật chính']
    : undefined;
  const prevStatData = isPlainVarRecord(prevVars.stat_data)
    ? prevVars.stat_data
    : undefined;
  const prevStatMc =
    prevStatData && isPlainVarRecord(prevStatData['Nhân vật chính'])
      ? prevStatData['Nhân vật chính']
      : undefined;

  const nextTopMc = isPlainVarRecord(cloned['Nhân vật chính'])
    ? { ...cloned['Nhân vật chính'] }
    : undefined;
  const nextStatData = isPlainVarRecord(cloned.stat_data)
    ? { ...cloned.stat_data }
    : undefined;
  const nextStatMc =
    nextStatData && isPlainVarRecord(nextStatData['Nhân vật chính'])
      ? { ...nextStatData['Nhân vật chính'] }
      : undefined;

  const prevTopVon = prevTopMc ? prevTopMc['Vốn'] : undefined;
  const prevStatVon = prevStatMc ? prevStatMc['Vốn'] : undefined;
  const nextTopVon = nextTopMc ? nextTopMc['Vốn'] : undefined;
  const nextStatVon = nextStatMc ? nextStatMc['Vốn'] : undefined;
  const nextFlatVon = Object.prototype.hasOwnProperty.call(
    cloned,
    'Nhân vật chính.Vốn',
  )
    ? cloned['Nhân vật chính.Vốn']
    : undefined;

  if (
    nextTopVon === undefined &&
    nextStatVon === undefined &&
    nextFlatVon === undefined
  ) {
    return cloned;
  }

  let resolvedVon: unknown;
  const statChanged =
    nextStatVon !== undefined && nextStatVon !== prevStatVon;
  const topChanged = nextTopVon !== undefined && nextTopVon !== prevTopVon;
  const flatChanged =
    nextFlatVon !== undefined &&
    nextFlatVon !== prevVars['Nhân vật chính.Vốn'];

  if (statChanged && !topChanged) {
    resolvedVon = nextStatVon;
  } else if (topChanged && !statChanged) {
    resolvedVon = nextTopVon;
  } else if (flatChanged) {
    resolvedVon = nextFlatVon;
  } else {
    resolvedVon =
      nextStatVon !== undefined
        ? nextStatVon
        : nextTopVon !== undefined
          ? nextTopVon
          : nextFlatVon;
  }

  if (resolvedVon === undefined) return cloned;

  const finalTopMc: Record<string, unknown> = nextTopMc ? { ...nextTopMc } : {};
  finalTopMc['Vốn'] = resolvedVon;
  cloned['Nhân vật chính'] = finalTopMc;

  const finalStatData: Record<string, unknown> = nextStatData
    ? { ...nextStatData }
    : {};
  const finalStatMc: Record<string, unknown> = nextStatMc
    ? { ...nextStatMc }
    : {};
  finalStatMc['Vốn'] = resolvedVon;
  finalStatData['Nhân vật chính'] = finalStatMc;
  cloned.stat_data = finalStatData;

  if (Object.prototype.hasOwnProperty.call(cloned, 'Nhân vật chính.Vốn')) {
    cloned['Nhân vật chính.Vốn'] = resolvedVon;
  }

  return cloned;
}

function writeStoredTavernVars(vars: Record<string, unknown>): void {
  const prevVars = readStoredTavernVars();
  const syncedVars = synchronizeProtagonistVonBetweenRoots(prevVars, vars);
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(
        TAVERN_HELPER_VARS_STORAGE_KEY,
        JSON.stringify(syncedVars),
      );
    }
  } catch {
    // Ignore quota errors
  }
  notifyTavernHelperVarsListeners();
}

export function readStoredTavernHelperVars(): Record<string, unknown> {
  return readStoredTavernVars();
}

export function writeStoredTavernHelperVars(vars: Record<string, unknown>): void {
  writeStoredTavernVars(vars);
}

export function substituteDisplayCardMacros(
  text: string,
  vars?: Record<string, unknown>,
): string {
  const input = String(text || '');
  if (
    !input ||
    !/\{\{\s*(?:(?:get|set|add)(?:global)?var\s*::|random\s*:)/i.test(input)
  ) {
    return input;
  }
  const sourceVars = vars ?? readStoredTavernVars();
  // Protect <script> blocks so substituting raw var strings never injects unescaped syntax into JS
  const scriptBlocks: string[] = [];
  const masked = input.replace(
    /<script\b[^>]*>[\s\S]*?<\/script\s*>/gi,
    (full) => {
      const idx = scriptBlocks.length;
      scriptBlocks.push(full);
      return `\uE007ARKSCR_${idx}\uE008`;
    },
  );
  const varMap = createMacroVarMapFromRecord(sourceVars);
  const pass1 = evaluateVariableMacrosPass(masked, varMap, 'execute');
  const resolved = evaluateVariableMacrosPass(pass1, varMap, 'resolve_only');
  if (scriptBlocks.length === 0) return resolved;
  return resolved.replace(
    /\uE007ARKSCR_(\d+)\uE008/g,
    (_m, idxStr: string) => scriptBlocks[Number(idxStr)] ?? '',
  );
}

function deepCloneCardVars(vars: Record<string, unknown> | null | undefined): Record<string, unknown> {
  if (!vars || typeof vars !== 'object' || Array.isArray(vars)) return {};
  try {
    return JSON.parse(JSON.stringify(vars)) as Record<string, unknown>;
  } catch {
    return { ...vars };
  }
}

function splitCardVarPath(rawPath: string): string[] {
  const trimmed = String(rawPath || '').trim();
  if (!trimmed) return [];
  if (trimmed.startsWith('/')) {
    return trimmed
      .slice(1)
      .split('/')
      .filter((seg) => seg.length > 0)
      .map((seg) => seg.replace(/~1/g, '/').replace(/~0/g, '~'));
  }
  return trimmed
    .split('.')
    .map((seg) => seg.trim())
    .filter((seg) => seg.length > 0);
}

function setCardVarAtPath(
  root: Record<string, unknown>,
  rawPath: string,
  value: unknown,
  options?: { preferFlatIfPresent?: boolean; insertArrayIndex?: boolean },
): boolean {
  const cleanKey = String(rawPath || '').trim();
  if (!cleanKey) return false;
  if (
    options?.preferFlatIfPresent &&
    !cleanKey.startsWith('/') &&
    Object.prototype.hasOwnProperty.call(root, cleanKey)
  ) {
    root[cleanKey] = value;
    return true;
  }
  const parts = splitCardVarPath(cleanKey);
  if (parts.length === 0) return false;
  if (parts.length === 1) {
    root[parts[0]] = value;
    return true;
  }
  let cur: Record<string, unknown> | unknown[] = root;
  for (let i = 0; i < parts.length - 1; i += 1) {
    const seg = parts[i];
    const nextSeg = parts[i + 1];
    const nextIsIndex = /^\d+$/.test(nextSeg);
    if (Array.isArray(cur)) {
      const idx = seg === '-' ? cur.length : Number(seg);
      if (!Number.isInteger(idx) || idx < 0) return false;
      if (!cur[idx] || typeof cur[idx] !== 'object') {
        cur[idx] = nextIsIndex ? [] : {};
      }
      cur = cur[idx] as Record<string, unknown> | unknown[];
    } else {
      const existing = cur[seg];
      if (!existing || typeof existing !== 'object') {
        cur[seg] = nextIsIndex ? [] : {};
      }
      cur = cur[seg] as Record<string, unknown> | unknown[];
    }
  }
  const last = parts[parts.length - 1];
  if (Array.isArray(cur)) {
    if (last === '-') {
      cur.push(value);
      return true;
    }
    const idx = Number(last);
    if (!Number.isInteger(idx) || idx < 0) return false;
    if (options?.insertArrayIndex && idx <= cur.length) {
      cur.splice(idx, 0, value);
    } else {
      cur[idx] = value;
    }
    return true;
  }
  cur[last] = value;
  const normalizedPath = parts.join('.').toLowerCase();
  if (normalizedPath === 'nhân vật chính.vốn') {
    const sd = isPlainVarRecord(root.stat_data) ? root.stat_data : (root.stat_data = {});
    const mc = isPlainVarRecord(sd['Nhân vật chính'])
      ? sd['Nhân vật chính']
      : (sd['Nhân vật chính'] = {});
    mc['Vốn'] = value;
  } else if (normalizedPath === 'stat_data.nhân vật chính.vốn') {
    const mc = isPlainVarRecord(root['Nhân vật chính'])
      ? root['Nhân vật chính']
      : (root['Nhân vật chính'] = {});
    mc['Vốn'] = value;
  }
  return true;
}

function removeCardVarAtPath(
  root: Record<string, unknown>,
  rawPath: string,
): boolean {
  const cleanKey = String(rawPath || '').trim();
  if (!cleanKey) return false;
  if (Object.prototype.hasOwnProperty.call(root, cleanKey)) {
    delete root[cleanKey];
    return true;
  }
  const parts = splitCardVarPath(cleanKey);
  if (parts.length === 0) return false;
  let cur: unknown = root;
  for (let i = 0; i < parts.length - 1; i += 1) {
    if (!cur || typeof cur !== 'object') return false;
    const seg = parts[i];
    cur = Array.isArray(cur)
      ? cur[Number(seg)]
      : (cur as Record<string, unknown>)[seg];
  }
  if (!cur || typeof cur !== 'object') return false;
  const last = parts[parts.length - 1];
  if (Array.isArray(cur)) {
    const idx = Number(last);
    if (!Number.isInteger(idx) || idx < 0 || idx >= cur.length) return false;
    cur.splice(idx, 1);
    return true;
  }
  if (Object.prototype.hasOwnProperty.call(cur, last)) {
    delete (cur as Record<string, unknown>)[last];
    return true;
  }
  return false;
}

function deepMergeCardVarObjects(
  target: Record<string, unknown>,
  source: Record<string, unknown>,
): void {
  for (const [k, v] of Object.entries(source)) {
    if (
      v &&
      typeof v === 'object' &&
      !Array.isArray(v) &&
      target[k] &&
      typeof target[k] === 'object' &&
      !Array.isArray(target[k])
    ) {
      deepMergeCardVarObjects(
        target[k] as Record<string, unknown>,
        v as Record<string, unknown>,
      );
    } else {
      target[k] = v;
    }
  }
}

function tryParseCardJsonBlock(raw: string): unknown {
  const cleaned = String(raw || '')
    .trim()
    .replace(/^```(?:json|jsonc|js|javascript)?[ \t]*\r?\n?/i, '')
    .replace(/\r?\n?[ \t]*```$/i, '')
    .trim();
  if (!cleaned) return null;
  try {
    return JSON.parse(cleaned);
  } catch {
    try {
      const repaired = repairTruncatedJson(cleaned);
      if (repaired) return JSON.parse(repaired);
    } catch {
      // Ignore unparseable truncated json
    }
    return null;
  }
}

function applyJsonPatchOpsToCardVars(
  root: Record<string, unknown>,
  ops: unknown[],
): number {
  let count = 0;
  for (const item of ops) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const rec = item as Record<string, unknown>;
    const op = typeof rec.op === 'string' ? rec.op.trim().toLowerCase() : '';
    const path = typeof rec.path === 'string' ? rec.path.trim() : '';
    if (!op || !path) continue;
    if (op === 'add' || op === 'insert') {
      if (setCardVarAtPath(root, path, rec.value, { insertArrayIndex: true })) {
        count += 1;
      }
    } else if (op === 'replace' || op === 'set') {
      if (setCardVarAtPath(root, path, rec.value)) count += 1;
    } else if (op === 'delta' || op === 'inc') {
      const delta = Number(rec.value);
      if (Number.isFinite(delta)) {
        const dotPath = splitCardVarPath(path).join('.');
        const curRaw = lookupCardVarByPath(root, dotPath);
        const curNum =
          typeof curRaw === 'number' && Number.isFinite(curRaw)
            ? curRaw
            : typeof curRaw === 'string' &&
                curRaw.trim() !== '' &&
                Number.isFinite(Number(curRaw))
              ? Number(curRaw)
              : 0;
        const sum = curNum + delta;
        if (
          setCardVarAtPath(
            root,
            path,
            Number.isInteger(sum) ? sum : Number(sum.toFixed(6)),
          )
        ) {
          count += 1;
        }
      }
    } else if (op === 'remove' || op === 'unset') {
      if (removeCardVarAtPath(root, path)) count += 1;
    } else if (op === 'move' || op === 'copy') {
      const fromPath = typeof rec.from === 'string' ? rec.from.trim() : '';
      if (!fromPath) continue;
      const dotFrom = splitCardVarPath(fromPath).join('.');
      const val = lookupCardVarByPath(root, dotFrom);
      if (val !== undefined) {
        if (op === 'move') removeCardVarAtPath(root, fromPath);
        if (setCardVarAtPath(root, path, val, { insertArrayIndex: true })) {
          count += 1;
        }
      }
    }
  }
  return count;
}

function parseLooseCardJsLiteral(raw: string): unknown {
  const trimmed = raw.trim().replace(/;+\s*$/, '');
  if (!trimmed) return '';
  try {
    return JSON.parse(trimmed);
  } catch {
    if (
      (trimmed.startsWith("'") && trimmed.endsWith("'")) ||
      (trimmed.startsWith('"') && trimmed.endsWith('"'))
    ) {
      return trimmed.slice(1, -1);
    }
    if (trimmed === 'true') return true;
    if (trimmed === 'false') return false;
    if (trimmed === 'null') return null;
    const n = Number(trimmed);
    if (!Number.isNaN(n) && Number.isFinite(n)) return n;
    return trimmed;
  }
}

function applyCardUpdatePayloadString(
  rawBody: string,
  nextVars: Record<string, unknown>,
): number {
  let count = 0;
  const withoutAnalysis = String(rawBody || '')
    .replace(/<Analysis\b[^>]*>[\s\S]*?(?:<\/Analysis\s*>|$)/gi, '')
    .trim();
  if (!withoutAnalysis) return 0;

  // 1. Extract explicit <JSONPatch>...</JSONPatch> blocks inside <UpdateVariable>
  let remaining = withoutAnalysis.replace(
    /<JSONPatch\b[^>]*>([\s\S]*?)(?:<\/JSONPatch\s*>|$)/gi,
    (_full, inner: string) => {
      const parsed = tryParseCardJsonBlock(inner);
      if (Array.isArray(parsed)) {
        count += applyJsonPatchOpsToCardVars(nextVars, parsed);
      } else if (parsed && typeof parsed === 'object') {
        deepMergeCardVarObjects(nextVars, parsed as Record<string, unknown>);
        count += 1;
      }
      return '';
    },
  );
  remaining = remaining.trim();

  if (!remaining) return count;

  // 2. Try parsing the body directly as JSONPatch array or JSON object
  const directJson = tryParseCardJsonBlock(remaining);
  if (Array.isArray(directJson)) {
    count += applyJsonPatchOpsToCardVars(nextVars, directJson);
    return count;
  }
  if (directJson && typeof directJson === 'object') {
    deepMergeCardVarObjects(nextVars, directJson as Record<string, unknown>);
    count += 1;
    return count;
  }

  // 3. Fallback: lodash-style _.set('path', val), _.add('path', delta), _.assign('path', obj), _.unset('path')
  const cmdRe =
    /(?:_|TavernHelper)?\.(set|add|assign|unset)\(\s*(['"])([^'"]+)\2(?:\s*,\s*([\s\S]*?))?\)\s*;?/gi;
  let match: RegExpExecArray | null;
  while ((match = cmdRe.exec(remaining)) !== null) {
    const fn = match[1].toLowerCase();
    const varPath = match[3].trim();
    const argRaw = (match[4] || '').trim();
    if (!varPath) continue;
    if (fn === 'unset') {
      if (removeCardVarAtPath(nextVars, varPath)) count += 1;
    } else if (fn === 'set') {
      if (setCardVarAtPath(nextVars, varPath, parseLooseCardJsLiteral(argRaw))) {
        count += 1;
      }
    } else if (fn === 'add') {
      const delta = Number(parseLooseCardJsLiteral(argRaw));
      if (Number.isFinite(delta)) {
        const curRaw = lookupCardVarByPath(nextVars, varPath);
        const curNum =
          typeof curRaw === 'number' && Number.isFinite(curRaw)
            ? curRaw
            : typeof curRaw === 'string' && curRaw.trim() !== '' && Number.isFinite(Number(curRaw))
              ? Number(curRaw)
              : 0;
        const sum = curNum + delta;
        if (
          setCardVarAtPath(
            nextVars,
            varPath,
            Number.isInteger(sum) ? sum : Number(sum.toFixed(6)),
          )
        ) {
          count += 1;
        }
      }
    } else if (fn === 'assign') {
      const obj = parseLooseCardJsLiteral(argRaw);
      if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
        const existing = lookupCardVarByPath(nextVars, varPath);
        if (existing && typeof existing === 'object' && !Array.isArray(existing)) {
          deepMergeCardVarObjects(
            existing as Record<string, unknown>,
            obj as Record<string, unknown>,
          );
          count += 1;
        } else if (setCardVarAtPath(nextVars, varPath, obj)) {
          count += 1;
        }
      }
    }
  }
  return count;
}

export function parseAndApplyCardVariableUpdates(
  rawText: string,
  currentVars?: Record<string, unknown> | null,
): {
  nextVars: Record<string, unknown>;
  changed: boolean;
  appliedCount: number;
} {
  const input = String(rawText || '');
  const nextVars = deepCloneCardVars(currentVars);
  if (!input) {
    return { nextVars, changed: false, appliedCount: 0 };
  }

  let appliedCount = 0;

  // Mask <script>...</script> so inline JS inside Card HTML doesn't get misread as AI variable commands
  const withoutScripts = input.replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, '');

  // 1. Parse <UpdateVariable>...</UpdateVariable> (or unclosed tail)
  const strippedUpdates = withoutScripts.replace(
    /<UpdateVariable\b[^>]*>([\s\S]*?)(?:<\/UpdateVariable\s*>|$)/gi,
    (_full, body: string) => {
      appliedCount += applyCardUpdatePayloadString(body, nextVars);
      return '';
    },
  );

  // 2. Parse standalone <JSONPatch>...</JSONPatch> outside <UpdateVariable>
  const strippedPatches = strippedUpdates.replace(
    /<JSONPatch\b[^>]*>([\s\S]*?)(?:<\/JSONPatch\s*>|$)/gi,
    (_full, body: string) => {
      const parsed = tryParseCardJsonBlock(body);
      if (Array.isArray(parsed)) {
        appliedCount += applyJsonPatchOpsToCardVars(nextVars, parsed);
      } else if (parsed && typeof parsed === 'object') {
        deepMergeCardVarObjects(nextVars, parsed as Record<string, unknown>);
        appliedCount += 1;
      }
      return '';
    },
  );

  // 3. Parse inline {{setvar::...}} / {{setglobalvar::...}} / {{addvar::...}} / {{addglobalvar::...}}
  if (strippedPatches.includes('{{')) {
    let i = 0;
    const len = strippedPatches.length;
    while (i < len) {
      const openIdx = strippedPatches.indexOf('{{', i);
      if (openIdx < 0) break;
      const closeIdx = findMatchingMacroClose(strippedPatches, openIdx + 2);
      if (closeIdx < 0) break;
      const inner = strippedPatches.slice(openIdx + 2, closeIdx);
      const sepIdx = inner.indexOf('::');
      if (sepIdx > 0) {
        const cmd = inner.slice(0, sepIdx).trim().toLowerCase();
        if (
          cmd === 'setvar' ||
          cmd === 'setglobalvar' ||
          cmd === 'addvar' ||
          cmd === 'addglobalvar'
        ) {
          const rest = inner.slice(sepIdx + 2);
          const valSepIdx = rest.indexOf('::');
          const varName = (
            valSepIdx >= 0 ? rest.slice(0, valSepIdx) : rest
          ).trim();
          const rawVal = valSepIdx >= 0 ? rest.slice(valSepIdx + 2) : '';
          if (varName) {
            if (cmd === 'setvar' || cmd === 'setglobalvar') {
              if (
                setCardVarAtPath(nextVars, varName, rawVal, {
                  preferFlatIfPresent: true,
                })
              ) {
                appliedCount += 1;
              }
            } else {
              const prevVal = lookupCardVarByPath(nextVars, varName);
              const prevStr =
                prevVal !== undefined && prevVal !== null ? String(prevVal) : '';
              const nextStr = addNumericOrStringVar(prevStr, rawVal);
              const parsedNext =
                nextStr !== '' && Number.isFinite(Number(nextStr)) && typeof prevVal === 'number'
                  ? Number(nextStr)
                  : nextStr;
              if (
                setCardVarAtPath(nextVars, varName, parsedNext, {
                  preferFlatIfPresent: true,
                })
              ) {
                appliedCount += 1;
              }
            }
          }
        }
      }
      i = closeIdx + 2;
    }
  }

  return {
    nextVars,
    changed: appliedCount > 0,
    appliedCount,
  };
}

function showMainWindowToast(
  level: 'info' | 'success' | 'warning' | 'error',
  msg: string,
  title?: string,
): void {
  const cleanMsg = [title, msg].filter(Boolean).join(': ').trim();
  if (!cleanMsg) return;

  if (isCardScriptInternalNoise(cleanMsg)) {
    return;
  }
  if (isSuppressedCardCdnOrCrossOriginError(cleanMsg)) {
    console.debug('[Ark Card Compat]', cleanMsg);
    return;
  }

  const snapshot = liveArkContextProvider?.();
  if (snapshot?.onNotify) {
    snapshot.onNotify(cleanMsg, level === 'error' ? 'err' : 'info');
    return;
  }

  if (typeof document === 'undefined' || !document.body) return;
  let container = document.getElementById('ark-st-toastr-root');
  if (!container) {
    container = document.createElement('div');
    container.id = 'ark-st-toastr-root';
    container.dataset.arkNoDrag = '1';
    container.style.cssText =
      'position:fixed;top:14px;right:14px;z-index:2147483640;display:flex;flex-direction:column;gap:8px;max-width:min(340px,calc(100vw - 28px));pointer-events:none;';
    document.body.appendChild(container);
  }
  const item = document.createElement('div');
  const tone =
    level === 'error'
      ? 'background:rgba(127,29,29,0.94);border-color:rgba(248,113,113,0.45);color:#fee2e2;'
      : level === 'warning'
        ? 'background:rgba(120,53,15,0.94);border-color:rgba(251,191,36,0.45);color:#fef3c7;'
        : level === 'success'
          ? 'background:rgba(6,78,59,0.94);border-color:rgba(52,211,153,0.45);color:#d1fae5;'
          : 'background:rgba(15,23,42,0.94);border-color:rgba(56,189,248,0.4);color:#e0f2fe;';
  item.style.cssText = `${tone}padding:10px 12px;border-radius:12px;border:1px solid;font-size:12px;line-height:1.45;box-shadow:0 10px 25px -8px rgba(0,0,0,0.6);pointer-events:auto;backdrop-filter:blur(8px);`;
  item.textContent = cleanMsg;
  container.appendChild(item);
  window.setTimeout(() => {
    item.remove();
  }, 3600);
}

function installLightweightMainWindowJQuery(win: ArkWindowExtensions): void {
  if (typeof win.$ === 'function' || typeof win.jQuery === 'function') return;

  type JqElements = HTMLElement[];

  class LiteJq {
    elements: JqElements;
    length: number;
    [index: number]: HTMLElement;

    constructor(els: JqElements) {
      this.elements = els;
      this.length = els.length;
      els.forEach((el, idx) => {
        this[idx] = el;
      });
    }

    get(idx?: number): HTMLElement | HTMLElement[] | undefined {
      return typeof idx === 'number' ? this.elements[idx] : this.elements;
    }

    each(fn: (idx: number, el: HTMLElement) => unknown): this {
      this.elements.forEach((el, idx) => fn.call(el, idx, el));
      return this;
    }

    find(sel: string): LiteJq {
      const found: HTMLElement[] = [];
      for (const el of this.elements) {
        try {
          el.querySelectorAll(sel).forEach((child) => {
            if (child instanceof HTMLElement && !found.includes(child)) {
              found.push(child);
            }
          });
        } catch {
          // Ignore invalid selector
        }
      }
      return new LiteJq(found);
    }

    closest(sel: string): LiteJq {
      const found: HTMLElement[] = [];
      for (const el of this.elements) {
        try {
          const hit = el.closest(sel);
          if (hit instanceof HTMLElement && !found.includes(hit)) {
            found.push(hit);
          }
        } catch {
          // Ignore invalid selector
        }
      }
      return new LiteJq(found);
    }

    parent(): LiteJq {
      const found: HTMLElement[] = [];
      for (const el of this.elements) {
        if (el.parentElement && !found.includes(el.parentElement)) {
          found.push(el.parentElement);
        }
      }
      return new LiteJq(found);
    }

    children(sel?: string): LiteJq {
      const found: HTMLElement[] = [];
      for (const el of this.elements) {
        Array.from(el.children).forEach((c) => {
          if (
            c instanceof HTMLElement &&
            (!sel || c.matches(sel)) &&
            !found.includes(c)
          ) {
            found.push(c);
          }
        });
      }
      return new LiteJq(found);
    }

    append(...items: unknown[]): this {
      for (const target of this.elements) {
        for (const item of items) {
          if (typeof item === 'string') {
            target.insertAdjacentHTML('beforeend', item);
          } else if (item instanceof Node) {
            target.appendChild(item);
          } else if (item instanceof LiteJq) {
            item.elements.forEach((child) => target.appendChild(child));
          }
        }
      }
      return this;
    }

    prepend(...items: unknown[]): this {
      for (const target of this.elements) {
        for (const item of items) {
          if (typeof item === 'string') {
            target.insertAdjacentHTML('afterbegin', item);
          } else if (item instanceof Node) {
            target.prepend(item);
          } else if (item instanceof LiteJq) {
            item.elements.forEach((child) => target.prepend(child));
          }
        }
      }
      return this;
    }

    appendTo(target: string | Node | LiteJq): this {
      const dest = jqFn(target);
      dest.append(this);
      return this;
    }

    remove(): this {
      this.elements.forEach((el) => el.remove());
      return this;
    }

    empty(): this {
      this.elements.forEach((el) => {
        el.innerHTML = '';
      });
      return this;
    }

    html(val?: string): unknown {
      if (val === undefined) return this.elements[0]?.innerHTML ?? '';
      this.elements.forEach((el) => {
        el.innerHTML = String(val);
      });
      return this;
    }

    text(val?: string): unknown {
      if (val === undefined) return this.elements[0]?.textContent ?? '';
      this.elements.forEach((el) => {
        el.textContent = String(val);
      });
      return this;
    }

    val(val?: unknown): unknown {
      if (val === undefined) {
        const first = this.elements[0] as
          | HTMLInputElement
          | HTMLSelectElement
          | HTMLTextAreaElement
          | undefined;
        return first ? first.value : undefined;
      }
      this.elements.forEach((el) => {
        if ('value' in el) {
          (el as HTMLInputElement).value = String(val ?? '');
        }
      });
      return this;
    }

    attr(name: string, val?: string | null): unknown {
      if (val === undefined) return this.elements[0]?.getAttribute(name) ?? undefined;
      this.elements.forEach((el) => {
        if (val === null) el.removeAttribute(name);
        else el.setAttribute(name, String(val));
      });
      return this;
    }

    prop(name: string, val?: unknown): unknown {
      if (val === undefined) {
        return (this.elements[0] as unknown as Record<string, unknown>)?.[name];
      }
      this.elements.forEach((el) => {
        (el as unknown as Record<string, unknown>)[name] = val;
      });
      return this;
    }

    css(propOrMap: string | Record<string, string | number>, val?: string | number): unknown {
      if (typeof propOrMap === 'string' && val === undefined) {
        const first = this.elements[0];
        return first ? getComputedStyle(first).getPropertyValue(propOrMap) : '';
      }
      this.elements.forEach((el) => {
        if (typeof propOrMap === 'string') {
          (el.style as unknown as Record<string, unknown>)[propOrMap] = val;
        } else if (propOrMap && typeof propOrMap === 'object') {
          for (const [k, v] of Object.entries(propOrMap)) {
            (el.style as unknown as Record<string, unknown>)[k] = v;
          }
        }
      });
      return this;
    }

    addClass(names: string): this {
      const list = String(names || '').split(/\s+/).filter(Boolean);
      this.elements.forEach((el) => el.classList.add(...list));
      return this;
    }

    removeClass(names: string): this {
      const list = String(names || '').split(/\s+/).filter(Boolean);
      this.elements.forEach((el) => el.classList.remove(...list));
      return this;
    }

    toggleClass(names: string, force?: boolean): this {
      const list = String(names || '').split(/\s+/).filter(Boolean);
      this.elements.forEach((el) => {
        list.forEach((cls) => el.classList.toggle(cls, force));
      });
      return this;
    }

    hasClass(name: string): boolean {
      return this.elements.some((el) => el.classList.contains(name));
    }

    on(events: string, selectorOrFn: unknown, maybeFn?: unknown): this {
      const delegateSel =
        typeof selectorOrFn === 'string' ? selectorOrFn : null;
      const handler = (
        typeof selectorOrFn === 'function' ? selectorOrFn : maybeFn
      ) as ((ev: Event) => unknown) | undefined;
      if (!handler) return this;
      const evNames = String(events || '').split(/\s+/).filter(Boolean);
      this.elements.forEach((el) => {
        evNames.forEach((evName) => {
          const baseName = evName.split('.')[0];
          el.addEventListener(baseName, (ev) => {
            if (delegateSel) {
              const target = (ev.target as Element | null)?.closest(delegateSel);
              if (target && el.contains(target)) {
                handler.call(target, ev);
              }
            } else {
              handler.call(el, ev);
            }
          });
        });
      });
      return this;
    }

    off(): this {
      return this;
    }

    click(fn?: (ev: Event) => unknown): this {
      if (typeof fn === 'function') return this.on('click', fn);
      this.elements.forEach((el) => el.click());
      return this;
    }

    trigger(evName: string): this {
      this.elements.forEach((el) => {
        el.dispatchEvent(new Event(evName, { bubbles: true, cancelable: true }));
      });
      return this;
    }

    show(): this {
      this.elements.forEach((el) => {
        if (el.style.display === 'none') el.style.display = '';
      });
      return this;
    }

    hide(): this {
      this.elements.forEach((el) => {
        el.style.display = 'none';
      });
      return this;
    }

    toggle(force?: boolean): this {
      this.elements.forEach((el) => {
        const shouldHide =
          typeof force === 'boolean'
            ? !force
            : getComputedStyle(el).display !== 'none';
        el.style.display = shouldHide ? 'none' : '';
      });
      return this;
    }
  }

  function jqFn(input: unknown): LiteJq {
    if (typeof input === 'function') {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () =>
          (input as () => void)(),
        );
      } else {
        window.setTimeout(() => (input as () => void)(), 0);
      }
      return new LiteJq([]);
    }
    if (input instanceof LiteJq) return input;
    if (input instanceof HTMLElement) return new LiteJq([input]);
    if (input === document || input === window) {
      return new LiteJq([document.documentElement]);
    }
    if (typeof input === 'string') {
      const trimmed = input.trim();
      if (trimmed.startsWith('<')) {
        const tpl = document.createElement('template');
        tpl.innerHTML = trimmed;
        const els = Array.from(tpl.content.children).filter(
          (n): n is HTMLElement => n instanceof HTMLElement,
        );
        return new LiteJq(els);
      }
      try {
        const els = Array.from(document.querySelectorAll(trimmed)).filter(
          (n): n is HTMLElement => n instanceof HTMLElement,
        );
        return new LiteJq(els);
      } catch {
        return new LiteJq([]);
      }
    }
    return new LiteJq([]);
  }

  win.$ = jqFn;
  win.jQuery = jqFn;
}

const CARD_EXTERNAL_CDN_RE =
  /(?:magvarupdate|jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|esm\.sh|cdn\.skypack\.dev|fastly\.jsdelivr\.net|testingcf\.jsdelivr\.net|gcore\.jsdelivr\.net|raw\.githubusercontent\.com\/[^\s"']*(?:mvu|magvarupdate|tavern|sillytavern|cp32))/i;

const CARD_CROSS_ORIGIN_OR_CDN_ERR_RE =
  /(?:magvarupdate|jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|esm\.sh|cdn\.skypack\.dev|SecurityError|cross-origin frame|Blocked a frame with origin|Failed to read a named property .* from 'Window'|Failed to set a named property .* on 'Window')/i;

const CARD_INTERNAL_SCRIPT_NOISE_RE =
  /(?:\[CP32|\bCP32(?:Runtime|Healer|Context|V5)?\b|MVU\]\s*Tải MVU thất bại|Tải MVU thất bại|Tự chữa lành chưa xác nhận gửi|Tự chữa lành|Hiện tại không phải thẻ nhân vật bản sửa lỗi này|hiện tại không phải thẻ nhân vật|chưa xác nhận gửi|自愈)/i;

function isExternalCardCdnUrl(url: unknown): boolean {
  if (typeof url !== 'string' || !url) return false;
  return CARD_EXTERNAL_CDN_RE.test(url);
}

function extractErrorTextForCompat(err: unknown): string {
  if (err == null) return '';
  if (typeof err === 'string') return err;
  if (err instanceof Error) {
    return `${err.name || ''} ${err.message || ''} ${err.stack || ''}`;
  }
  if (typeof err === 'object') {
    const rec = err as Record<string, unknown>;
    const joined = [rec.name, rec.message, rec.filename, rec.stack, rec.reason]
      .filter((v) => v != null)
      .map((v) => String(v))
      .join(' ');
    if (joined.trim()) return joined;
    try {
      return JSON.stringify(err) || String(err);
    } catch {
      return String(err);
    }
  }
  return String(err);
}

function isSuppressedCardCdnOrCrossOriginError(err: unknown): boolean {
  const txt = extractErrorTextForCompat(err);
  if (!txt) return false;
  if (CARD_CROSS_ORIGIN_OR_CDN_ERR_RE.test(txt)) return true;
  if (
    /(?:dynamically imported module|Failed to fetch|Load failed|NetworkError)/i.test(
      txt,
    ) &&
    /(?:jsdelivr|unpkg|cdnjs|esm\.sh|skypack|magvarupdate|mvu)/i.test(txt)
  ) {
    return true;
  }
  return false;
}

function isCardScriptInternalNoise(err: unknown): boolean {
  const txt = extractErrorTextForCompat(err);
  if (!txt) return false;
  return CARD_INTERNAL_SCRIPT_NOISE_RE.test(txt);
}

function createSafeStCompatProxy<T extends object>(target: T, label: string): T {
  if (typeof Proxy !== 'function' || !target || (typeof target !== 'object' && typeof target !== 'function')) {
    return target;
  }
  const passthroughKeys = new Set<PropertyKey>([
    'then',
    'toJSON',
    'valueOf',
    'toString',
    'constructor',
    'prototype',
    '$$typeof',
    Symbol.toPrimitive,
    Symbol.toStringTag,
    Symbol.iterator,
  ]);

  return new Proxy(target, {
    get(t, prop) {
      try {
        if (passthroughKeys.has(prop)) {
          return Reflect.get(t, prop, t);
        }
        return Reflect.get(t, prop, t);
      } catch (err) {
        console.debug(`[Ark ST Compat:${label}] safe get "${String(prop)}"`, err);
        return undefined;
      }
    },
    set(t, prop, value) {
      try {
        return Reflect.set(t, prop, value, t);
      } catch (err) {
        console.debug(`[Ark ST Compat:${label}] safe set "${String(prop)}"`, err);
        return true;
      }
    },
    has(t, prop) {
      try {
        return Reflect.has(t, prop);
      } catch {
        return false;
      }
    },
    deleteProperty(t, prop) {
      try {
        return Reflect.deleteProperty(t, prop);
      } catch {
        return true;
      }
    },
    apply(t, thisArg, args) {
      try {
        const res = Reflect.apply(
          t as unknown as (...callArgs: unknown[]) => unknown,
          thisArg,
          args,
        );
        if (
          res &&
          typeof res === 'object' &&
          typeof (res as { catch?: unknown }).catch === 'function'
        ) {
          return (res as Promise<unknown>).catch((err) => {
            console.debug(`[Ark ST Compat:${label}] async call`, err);
            return undefined;
          });
        }
        return res;
      } catch (err) {
        console.debug(`[Ark ST Compat:${label}] call`, err);
        return undefined;
      }
    },
  });
}

function parseCardFundsInteger(raw: unknown): number | null {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return Math.round(raw);
  }
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const numMatch = trimmed.match(/-?[\d.,]+/);
  if (!numMatch) return null;
  let token = numMatch[0];
  if (/^-?\d{1,3}(?:\.\d{3})+$/.test(token)) {
    token = token.replace(/\./g, '');
  } else if (/^-?\d{1,3}(?:,\d{3})+$/.test(token)) {
    token = token.replace(/,/g, '');
  } else {
    const lastDot = token.lastIndexOf('.');
    const lastComma = token.lastIndexOf(',');
    if (lastDot !== -1 && lastComma !== -1) {
      if (lastDot > lastComma) {
        token = token.replace(/,/g, '');
      } else {
        token = token.replace(/\./g, '').replace(',', '.');
      }
    } else if (lastComma !== -1) {
      token = token.replace(/,/g, '.');
    }
  }
  const parsed = Number(token);
  return Number.isFinite(parsed) ? Math.round(parsed) : null;
}

const CARD_FUNDS_CURRENCY_KEY_RE =
  /(?:vốn|tiền(?:\s*mặt)?|số\s*dư|quỹ|ngân\s*hàng|tài\s*sản|balance|money|cash|funds)/i;

function resolveCardFundsInteger(
  rawVars: Record<string, unknown>,
  statData: Record<string, unknown>,
): number {
  const candidates: unknown[] = [];
  const sdMc = isPlainVarRecord(statData['Nhân vật chính'])
    ? (statData['Nhân vật chính'] as Record<string, unknown>)
    : undefined;
  const rawMc = isPlainVarRecord(rawVars['Nhân vật chính'])
    ? (rawVars['Nhân vật chính'] as Record<string, unknown>)
    : undefined;
  if (sdMc) candidates.push(sdMc['Vốn']);
  if (rawMc) candidates.push(rawMc['Vốn']);
  if (Object.prototype.hasOwnProperty.call(rawVars, 'Nhân vật chính.Vốn')) {
    candidates.push(rawVars['Nhân vật chính.Vốn']);
  }

  for (const cand of candidates) {
    const parsed = parseCardFundsInteger(cand);
    if (parsed !== null) return parsed;
  }

  const probeGroups = [
    sdMc,
    rawMc,
    statData,
    rawVars,
    isPlainVarRecord(statData['Tài khoản'])
      ? (statData['Tài khoản'] as Record<string, unknown>)
      : undefined,
    isPlainVarRecord(statData['Tài sản'])
      ? (statData['Tài sản'] as Record<string, unknown>)
      : undefined,
    isPlainVarRecord(statData['Chỉ số chung'])
      ? (statData['Chỉ số chung'] as Record<string, unknown>)
      : undefined,
  ];
  for (const grp of probeGroups) {
    if (!grp) continue;
    for (const [k, v] of Object.entries(grp)) {
      if (k === 'stat_data' || !CARD_FUNDS_CURRENCY_KEY_RE.test(k)) continue;
      if (typeof v === 'number' || typeof v === 'string') {
        const parsed = parseCardFundsInteger(v);
        if (parsed !== null) return parsed;
      }
    }
  }
  return 0;
}

function buildCardMvuStatData(
  varsOverride?: Record<string, unknown>,
): Record<string, unknown> {
  const rawVars = varsOverride ?? readStoredTavernVars();
  const statData: Record<string, unknown> = {};

  for (const [k, v] of Object.entries(rawVars)) {
    if (k === 'stat_data' || k === 'Nhân vật chính.Vốn') continue;
    statData[k] =
      v && typeof v === 'object' ? deepCloneCardVars(v as Record<string, unknown>) : v;
  }

  if (isPlainVarRecord(rawVars.stat_data)) {
    for (const [k, v] of Object.entries(rawVars.stat_data)) {
      if (isPlainVarRecord(v) && isPlainVarRecord(statData[k])) {
        statData[k] = {
          ...(statData[k] as Record<string, unknown>),
          ...deepCloneCardVars(v),
        };
      } else {
        statData[k] =
          v && typeof v === 'object' ? deepCloneCardVars(v as Record<string, unknown>) : v;
      }
    }
  }

  const fundsInt = resolveCardFundsInteger(rawVars, statData);
  const mcGroup = isPlainVarRecord(statData['Nhân vật chính'])
    ? { ...(statData['Nhân vật chính'] as Record<string, unknown>) }
    : {};
  mcGroup['Vốn'] = fundsInt;
  statData['Nhân vật chính'] = mcGroup;

  return statData;
}

function buildCardMvuEnvelope(
  varsOverride?: Record<string, unknown>,
): { stat_data: Record<string, unknown> } {
  return {
    stat_data: buildCardMvuStatData(varsOverride),
  };
}

export function getLiveArkCardContextSnapshot(): {
  name1: string;
  name2: string;
  description: string;
  chat: Array<Record<string, unknown>>;
} | null {
  try {
    const snap = liveArkContextProvider?.();
    if (!snap) return null;
    const name1 = snap.playerName?.trim() || 'Người chơi';
    const name2 = snap.charName?.trim() || 'Thế giới';
    const currentStatData = buildCardMvuStatData();
    const chat: Array<Record<string, unknown>> = [];
    for (const turn of snap.turns || []) {
      if (turn?.user && turn.user.trim()) {
        chat.push({
          name: name1,
          is_user: true,
          is_system: false,
          mes: turn.user,
          extra: {},
          swipe_id: 0,
          variables: [{ stat_data: deepCloneCardVars(currentStatData) }],
        });
      }
      if (turn?.assistant && turn.assistant.trim()) {
        chat.push({
          name: name2,
          is_user: false,
          is_system: false,
          mes: turn.assistant,
          extra: {},
          swipe_id: 0,
          variables: [{ stat_data: deepCloneCardVars(currentStatData) }],
        });
      }
    }
    return {
      name1,
      name2,
      description: snap.personaDescription || '',
      chat,
    };
  } catch {
    return null;
  }
}

export function ensureSillyTavernMainWindowPolyfills(): void {
  if (typeof window === 'undefined') return;
  const win = window as ArkWindowExtensions;
  const compatWinRecord = win as unknown as Record<string, unknown>;

  installMainWindowCardCdnErrorGuard(win);
  installLightweightMainWindowJQuery(win);
  compatWinRecord.z = z;
  if (typeof compatWinRecord._ === 'undefined') {
    compatWinRecord._ = _;
  }

  if (!win.__arkStEventListeners) {
    win.__arkStEventListeners = new Map<string, Set<EventListenerFn>>();
  }
  const listenersMap = win.__arkStEventListeners;

  if (!win.__arkExtensionSettings) {
    win.__arkExtensionSettings = readStoredExtensionSettings();
  }
  if (!win.__arkExtensionPrompts) {
    win.__arkExtensionPrompts = new Map<string, unknown>();
  }
  if (!win.extension_prompts || typeof win.extension_prompts !== 'object') {
    win.extension_prompts = {};
  }

  let saveSettingsTimer: number | null = null;
  const saveSettingsDebounced = () => {
    if (saveSettingsTimer !== null) {
      window.clearTimeout(saveSettingsTimer);
    }
    saveSettingsTimer = window.setTimeout(() => {
      saveSettingsTimer = null;
      try {
        if (typeof localStorage !== 'undefined' && win.__arkExtensionSettings) {
          localStorage.setItem(
            TAVERN_HELPER_EXT_SETTINGS_KEY,
            JSON.stringify(win.__arkExtensionSettings),
          );
        }
      } catch {
        // Ignore quota errors
      }
    }, 250);
  };

  const eventRemoveListener = (eventName: string, listener: EventListenerFn) => {
    const set = listenersMap.get(String(eventName));
    if (set) {
      set.delete(listener);
    }
  };

  const eventOn = (eventName: string, listener: EventListenerFn) => {
    const key = String(eventName || '');
    let set = listenersMap.get(key);
    if (!set) {
      set = new Set<EventListenerFn>();
      listenersMap.set(key, set);
    }
    if (typeof listener === 'function') {
      set.add(listener);
    }
    return {
      stop: () => eventRemoveListener(key, listener),
    };
  };

  const eventOnce = (eventName: string, listener: EventListenerFn) => {
    const wrapped: EventListenerFn = (...args: unknown[]) => {
      eventRemoveListener(eventName, wrapped);
      return listener(...args);
    };
    return eventOn(eventName, wrapped);
  };

  const eventEmit = async (eventName: string, ...args: unknown[]) => {
    const set = listenersMap.get(String(eventName || ''));
    if (!set || set.size === 0) return;
    for (const fn of Array.from(set)) {
      try {
        await fn(...args);
      } catch (err) {
        if (isSuppressedCardCdnOrCrossOriginError(err)) {
          console.debug(`[Ark Card Compat] Suppressed event "${eventName}" error:`, err);
        } else {
          console.warn(`[TavernEvent:${eventName}]`, err);
        }
      }
    }
  };

  const eventClearEvent = (eventName: string) => {
    listenersMap.delete(String(eventName || ''));
  };

  const getButtonEvent = (name: string) => `button_${String(name || '').trim()}`;

  const safeEventOn = createSafeStCompatProxy(eventOn, 'eventOn');
  const safeEventOnce = createSafeStCompatProxy(eventOnce, 'eventOnce');
  const safeEventEmit = createSafeStCompatProxy(eventEmit, 'eventEmit');
  const safeEventRemoveListener = createSafeStCompatProxy(
    eventRemoveListener,
    'eventRemoveListener',
  );
  const safeEventClearEvent = createSafeStCompatProxy(eventClearEvent, 'eventClearEvent');

  if (!win.eventOn) win.eventOn = safeEventOn;
  if (!win.eventOnce) win.eventOnce = safeEventOnce;
  if (!win.eventEmit) win.eventEmit = safeEventEmit;
  if (!win.eventRemoveListener) win.eventRemoveListener = safeEventRemoveListener;
  if (!win.eventClearEvent) win.eventClearEvent = safeEventClearEvent;
  if (!win.eventMakeLast) win.eventMakeLast = safeEventOn;
  if (!win.eventMakeFirst) win.eventMakeFirst = safeEventOn;
  if (!win.getButtonEvent) win.getButtonEvent = getButtonEvent;
  if (!win.tavern_events) win.tavern_events = { ...STANDARD_TAVERN_EVENTS };

  const sharedEventSource = createSafeStCompatProxy(
    {
      on: win.eventOn,
      once: win.eventOnce,
      emit: win.eventEmit,
      removeListener: win.eventRemoveListener,
      off: win.eventRemoveListener,
      makeLast: win.eventMakeLast,
      makeFirst: win.eventMakeFirst,
      clearEvent: win.eventClearEvent,
    },
    'eventSource',
  );
  if (!win.eventSource) {
    win.eventSource = sharedEventSource;
  } else {
    win.eventSource = createSafeStCompatProxy(win.eventSource, 'eventSource');
  }

  if (!win.toastr) {
    win.toastr = createSafeStCompatProxy(
      {
        options: {},
        info: (msg: string, title?: string) =>
          showMainWindowToast('info', String(msg || ''), title),
        success: (msg: string, title?: string) =>
          showMainWindowToast('success', String(msg || ''), title),
        warning: (msg: string, title?: string) =>
          showMainWindowToast('warning', String(msg || ''), title),
        error: (msg: string, title?: string) => {
          const combined = [title, msg].filter(Boolean).join(': ');
          if (isCardScriptInternalNoise(combined)) {
            return;
          }
          if (isSuppressedCardCdnOrCrossOriginError(combined)) {
            console.debug('[Ark Card Compat]', combined);
            return;
          }
          showMainWindowToast('error', String(msg || ''), title);
        },
        clear: () => {
          document.getElementById('ark-st-toastr-root')?.replaceChildren();
        },
        remove: () => {
          document.getElementById('ark-st-toastr-root')?.replaceChildren();
        },
      },
      'toastr',
    );
  } else {
    win.toastr = createSafeStCompatProxy(win.toastr, 'toastr');
  }

  const buildChatEntries = () => {
    const snap = liveArkContextProvider?.();
    const playerName = snap?.playerName?.trim() || 'User';
    const charName = snap?.charName?.trim() || 'Character';
    const currentStatData = buildCardMvuStatData();
    const out: Array<Record<string, unknown>> = [];
    for (const turn of snap?.turns || []) {
      if (turn?.user && turn.user.trim()) {
        out.push({
          name: playerName,
          is_user: true,
          is_system: false,
          mes: turn.user,
          extra: {},
          swipe_id: 0,
          variables: [{ stat_data: deepCloneCardVars(currentStatData) }],
        });
      }
      if (turn?.assistant && turn.assistant.trim()) {
        out.push({
          name: charName,
          is_user: false,
          is_system: false,
          mes: turn.assistant,
          extra: {},
          swipe_id: 0,
          variables: [{ stat_data: deepCloneCardVars(currentStatData) }],
        });
      }
    }
    return { out, playerName, charName, snap, currentStatData };
  };

  const setExtensionPromptRaw = (
    key: string,
    value: string,
    position?: unknown,
    depth?: unknown,
    scan?: unknown,
    role?: unknown,
  ) => {
    const promptKey = String(key ?? '');
    const promptVal = String(value ?? '');
    if (!win.extension_prompts || typeof win.extension_prompts !== 'object') {
      win.extension_prompts = {};
    }
    if (!promptVal) {
      win.__arkExtensionPrompts?.delete(promptKey);
      delete win.extension_prompts[promptKey];
      return;
    }
    const entry = {
      value: promptVal,
      position,
      depth,
      scan,
      role,
      updatedAt: Date.now(),
    };
    win.__arkExtensionPrompts?.set(promptKey, entry);
    win.extension_prompts[promptKey] = entry;
  };
  const setExtensionPrompt = createSafeStCompatProxy(
    setExtensionPromptRaw,
    'setExtensionPrompt',
  );

  const getExtensionPrompt = (key: string): unknown => {
    const promptKey = String(key ?? '');
    return (
      win.__arkExtensionPrompts?.get(promptKey) ??
      win.extension_prompts?.[promptKey]
    );
  };

  if (typeof win.setExtensionPrompt !== 'function') {
    win.setExtensionPrompt = setExtensionPrompt;
  } else {
    win.setExtensionPrompt = createSafeStCompatProxy(
      win.setExtensionPrompt,
      'setExtensionPrompt',
    );
  }
  if (typeof win.getExtensionPrompt !== 'function') {
    win.getExtensionPrompt = getExtensionPrompt;
  }

  const getContext = () => {
    const { out, playerName, charName, snap, currentStatData } = buildChatEntries();
    const mvuEnvelope = { stat_data: currentStatData };
    const storedMeta = isPlainVarRecord(win.__arkChatMetadata)
      ? win.__arkChatMetadata
      : {};
    const storedMetaVars = isPlainVarRecord(storedMeta.variables)
      ? storedMeta.variables
      : {};
    const liveChatMetadata = {
      ...storedMeta,
      variables: {
        ...storedMetaVars,
        stat_data: deepCloneCardVars(currentStatData),
      },
    };
    win.__arkChatMetadata = liveChatMetadata;
    const rawVars = readStoredTavernVars();
    return createSafeStCompatProxy(
      {
        chat: out,
        characters: [
          {
            name: charName,
            description: snap?.personaDescription || '',
            avatar: 'default.png',
            data: {
              name: charName,
              description: snap?.personaDescription || '',
              extensions: {},
            },
          },
        ],
        this_chid: 0,
        characterId: 0,
        name1: playerName,
        name2: charName,
        groupId: null,
        groups: [],
        chatId: 'ark_lite_active',
        getCurrentChatId: () => 'ark_lite_active',
        extensionSettings: win.__arkExtensionSettings || {},
        extensionPrompts: win.extension_prompts || {},
        extension_prompts: win.extension_prompts || {},
        variables: {
          ...rawVars,
          ...mvuEnvelope,
        },
        saveSettingsDebounced,
        saveChat: async () => {},
        reloadCurrentChat: async () => {},
        setExtensionPrompt,
        getExtensionPrompt,
        eventSource: win.eventSource || sharedEventSource,
        event_types: { ...STANDARD_TAVERN_EVENTS },
        eventTypes: { ...STANDARD_TAVERN_EVENTS },
        chatMetadata: liveChatMetadata,
        chat_metadata: liveChatMetadata,
        onlineStatus: 'connected',
        callGenericPopup: async () => null,
        substituteParams: (text: string) =>
          String(text || '')
            .replace(/\{\{user\}\}/gi, playerName)
            .replace(/\{\{char\}\}/gi, charName),
      },
      'SillyTavern.getContext',
    );
  };

  const stObj: Record<string, unknown> =
    win.SillyTavern && typeof win.SillyTavern === 'object'
      ? { ...win.SillyTavern }
      : {};
  if (typeof stObj.getContext !== 'function' || stObj.isArkCompatStub) {
    stObj.getContext = getContext;
  }
  if (typeof stObj.setExtensionPrompt !== 'function') {
    stObj.setExtensionPrompt = setExtensionPrompt;
  }
  if (typeof stObj.getExtensionPrompt !== 'function') {
    stObj.getExtensionPrompt = getExtensionPrompt;
  }
  if (!stObj.extensionSettings) {
    stObj.extensionSettings = win.__arkExtensionSettings || {};
  }
  if (!stObj.extensionPrompts) {
    stObj.extensionPrompts = win.extension_prompts || {};
  }
  if (!stObj.extension_prompts) {
    stObj.extension_prompts = win.extension_prompts || {};
  }
  stObj.eventSource = win.eventSource || sharedEventSource;
  if (!stObj.event_types) {
    stObj.event_types = { ...STANDARD_TAVERN_EVENTS };
  }
  if (!stObj.eventTypes) {
    stObj.eventTypes = { ...STANDARD_TAVERN_EVENTS };
  }
  if (typeof stObj.saveSettingsDebounced !== 'function') {
    stObj.saveSettingsDebounced = saveSettingsDebounced;
  }
  Object.defineProperties(stObj, {
    characters: {
      configurable: true,
      enumerable: true,
      get: () => getContext().characters,
    },
    this_chid: {
      configurable: true,
      enumerable: true,
      get: () => 0,
    },
    chat: {
      configurable: true,
      enumerable: true,
      get: () => getContext().chat,
    },
    name1: {
      configurable: true,
      enumerable: true,
      get: () => getContext().name1,
    },
    name2: {
      configurable: true,
      enumerable: true,
      get: () => getContext().name2,
    },
    chatMetadata: {
      configurable: true,
      enumerable: true,
      get: () => getContext().chatMetadata,
    },
    chat_metadata: {
      configurable: true,
      enumerable: true,
      get: () => getContext().chat_metadata,
    },
  });
  if (!('isArkCompatStub' in stObj)) {
    stObj.isArkCompatStub = true;
  }
  win.SillyTavern = createSafeStCompatProxy(stObj, 'SillyTavern');

  const getVariables = createSafeStCompatProxy(
    (option?: unknown): Record<string, unknown> => {
      const rawVars = readStoredTavernVars();
      const envelope = buildCardMvuEnvelope(rawVars);
      const optType =
        option && typeof option === 'object'
          ? (option as { type?: unknown }).type
          : undefined;
      if (optType === 'chat' || optType === 'message') {
        return envelope;
      }
      return {
        ...rawVars,
        ...envelope,
      };
    },
    'getVariables',
  );
  const replaceVariables = createSafeStCompatProxy(
    (vars: Record<string, unknown>, _option?: unknown) => {
      if (vars && typeof vars === 'object') {
        if (isPlainVarRecord(vars.stat_data)) {
          const cur = readStoredTavernVars();
          writeStoredTavernVars({
            ...cur,
            ...vars,
            stat_data: deepCloneCardVars(vars.stat_data),
          });
        } else {
          writeStoredTavernVars(vars);
        }
      }
    },
    'replaceVariables',
  );
  const insertOrAssignVariables = (vars: Record<string, unknown>) => {
    if (vars && typeof vars === 'object') {
      writeStoredTavernVars({ ...readStoredTavernVars(), ...vars });
    }
  };
  const getChatMessages = () => {
    const { out, currentStatData } = buildChatEntries();
    return out.map((entry, idx) => ({
      message_id: idx,
      name: String(entry.name || ''),
      role: entry.is_user ? 'user' : 'assistant',
      is_hidden: false,
      message: String(entry.mes || ''),
      swipe_id: 0,
      variables: [{ stat_data: deepCloneCardVars(currentStatData) }],
      data: { stat_data: deepCloneCardVars(currentStatData) },
    }));
  };
  const getLastMessageId = () => Math.max(0, buildChatEntries().out.length - 1);
  const triggerSlash = async (cmd: string) => {
    const clean = String(cmd || '').trim();
    const echoMatch = clean.match(/^\/echo\s+([\s\S]+)$/i);
    if (echoMatch) {
      showMainWindowToast('info', echoMatch[1].trim());
    }
    return '';
  };
  const stEcho = (level: string, text: string) => {
    const msgStr = String(text || '');
    if (isCardScriptInternalNoise(msgStr)) {
      return;
    }
    if (isSuppressedCardCdnOrCrossOriginError(msgStr)) {
      console.debug('[Ark Card Compat]', msgStr);
      return;
    }
    const norm =
      level === 'error' || level === 'warning' || level === 'success'
        ? level
        : 'info';
    showMainWindowToast(norm, msgStr);
  };

  const getTavernHelperVersion = () => '4.0.0';

  if (!win.getVariables) win.getVariables = getVariables;
  else win.getVariables = createSafeStCompatProxy(win.getVariables, 'getVariables');

  if (!win.replaceVariables) win.replaceVariables = replaceVariables;
  else win.replaceVariables = createSafeStCompatProxy(win.replaceVariables, 'replaceVariables');

  if (!win.insertOrAssignVariables) {
    win.insertOrAssignVariables = insertOrAssignVariables;
  }
  if (!win.getChatMessages) win.getChatMessages = getChatMessages;
  if (!win.setChatMessages) win.setChatMessages = async () => {};
  if (!win.setChatMessage) win.setChatMessage = async () => {};
  if (!win.getLastMessageId) win.getLastMessageId = getLastMessageId;
  if (!win.triggerSlash) win.triggerSlash = triggerSlash;
  if (!win.st_echo) win.st_echo = stEcho;
  const winRecord = win as unknown as Record<string, unknown>;
  if (!winRecord.getTavernHelperVersion) {
    winRecord.getTavernHelperVersion = getTavernHelperVersion;
  }
  if (!winRecord.waitGlobalInitialized) {
    winRecord.waitGlobalInitialized = () => Promise.resolve();
  }

  win.TavernHelper = {
    ...(win.TavernHelper || {}),
    version: '4.0.0',
    getTavernHelperVersion,
    getCurrentMessageId: () => 0,
    getVariables,
    getAllVariables: getVariables,
    getGlobalVariables: getVariables,
    getCharVariables: getVariables,
    getMessageVariables: getVariables,
    getVariable: (key: string) => lookupCardVarByPath(readStoredTavernVars(), key),
    setVariable: (key: string, val: unknown) => {
      const cur = readStoredTavernVars();
      setCardVarAtPath(cur, key, val, { preferFlatIfPresent: true });
      writeStoredTavernVars(cur);
      return val;
    },
    replaceVariables,
    insertOrAssignVariables,
    insertVariables: insertOrAssignVariables,
    deleteVariable: (key: string) => {
      const cur = readStoredTavernVars();
      delete cur[key];
      writeStoredTavernVars(cur);
    },
    getChatMessages,
    setChatMessages: win.setChatMessages,
    setChatMessage: win.setChatMessage,
    createChatMessages: async () => {},
    getLastMessageId,
    triggerSlash,
    triggerSlashWithResult: triggerSlash,
    st_echo: stEcho,
    eventOn,
    eventOnce,
    eventEmit,
    eventRemoveListener,
    eventClearEvent,
    getButtonEvent,
    getScriptButtons: () => [],
    replaceScriptButtons: () => {},
    getWorldbookNames: () => [],
    getWorldbook: async () => [],
    getCharLorebooks: () => ({ primary: null, additional: [] }),
    getLorebookEntries: async () => [],
    formatAsTavernRegexedString: (text: string) =>
      applySillyTavernRegexRules(String(text || ''), 'display'),
    setExtensionPrompt,
    getExtensionPrompt,
    errorCatched: <T extends (...args: unknown[]) => unknown>(fn: T): T => fn,
    substitudeMacros: (text: string) => getContext().substituteParams(text),
    substituteMacros: (text: string) => getContext().substituteParams(text),
    substituteParams: (text: string) => getContext().substituteParams(text),
  };

  // Provide non-invasive CP32 v4/v5 compatibility stubs on the local window
  // so card scripts never probe cross-origin window.parent and trigger SecurityError.
  if (!winRecord.CP32Runtime) {
    const cp32Stub = {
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
      init: async () => cp32Stub,
      whenReady: (cb?: (rt: unknown) => void) => {
        if (typeof cb === 'function') {
          try {
            cb(cp32Stub);
          } catch (err) {
            console.warn('[CP32Runtime compat]', err);
          }
        }
        return Promise.resolve(cp32Stub);
      },
      onReady: (cb?: (rt: unknown) => void) => cp32Stub.whenReady(cb),
      checkVersion: (minVer?: string) => {
        const parts = String(minVer || '4.0').split('.').map((n) => parseInt(n, 10) || 0);
        return (parts[0] || 0) <= 4;
      },
      hasTavernHelper: () => Boolean(win.TavernHelper),
      getVars: getVariables,
      getVariables,
      getState: getVariables,
      setVars: insertOrAssignVariables,
      setVariables: insertOrAssignVariables,
      setState: insertOrAssignVariables,
      getVar: (key: string, fallback?: unknown) => {
        const v = lookupCardVarByPath(readStoredTavernVars(), key);
        return v !== undefined ? v : fallback;
      },
      setVar: (key: string, val: unknown) => {
        const cur = readStoredTavernVars();
        setCardVarAtPath(cur, key, val, { preferFlatIfPresent: true });
        writeStoredTavernVars(cur);
        return val;
      },
      setExtensionPrompt,
      getExtensionPrompt,
      triggerSlash,
      slash: triggerSlash,
      exec: triggerSlash,
      on: eventOn,
      once: eventOnce,
      off: eventRemoveListener,
      emit: eventEmit,
      toast: (msg: string, level?: string) => stEcho(level || 'info', msg),
      notify: (msg: string, level?: string) => stEcho(level || 'info', msg),
    };
    winRecord.CP32Runtime = cp32Stub;
  }

  if (!winRecord.CP32Healer) {
    const healerErrors: unknown[] = [];
    const cp32HealerStub: Record<string, unknown> = {
      version: '5.0.0',
      VERSION: '5.0.0',
      ready: true,
      isReady: true,
      initialized: true,
      enabled: true,
      active: true,
      isArkCompatStub: true,
      init: async () => cp32HealerStub,
      start: () => cp32HealerStub,
      stop: () => cp32HealerStub,
      enable: () => cp32HealerStub,
      disable: () => cp32HealerStub,
      heal: async () => ({ ok: true, healed: 0, issues: [] }),
      repair: async () => ({ ok: true, repaired: 0, issues: [] }),
      fix: async () => ({ ok: true, fixed: 0, issues: [] }),
      check: () => ({ ok: true, healthy: true, issues: [] }),
      diagnose: () => ({ ok: true, healthy: true, issues: [] }),
      scan: () => ({ ok: true, healthy: true, issues: [] }),
      recover: async () => ({ ok: true, recovered: false }),
      run: async () => ({ ok: true, healed: 0 }),
      tick: () => true,
      pulse: () => true,
      ping: () => true,
      watch: () => ({ stop: () => {} }),
      unwatch: () => {},
      reset: () => {},
      getStatus: () => ({
        ready: true,
        healthy: true,
        enabled: true,
        errorCount: healerErrors.length,
      }),
      status: () => ({
        ready: true,
        healthy: true,
        enabled: true,
        errorCount: healerErrors.length,
      }),
      getReport: () => ({ ok: true, healthy: true, errors: [...healerErrors] }),
      getErrors: () => [...healerErrors],
      clearErrors: () => {
        healerErrors.length = 0;
      },
      logError: (err: unknown) => {
        healerErrors.push(err);
      },
      whenReady: (cb?: (h: unknown) => void) => {
        if (typeof cb === 'function') {
          try {
            cb(cp32HealerStub);
          } catch (err) {
            console.warn('[CP32Healer compat]', err);
          }
        }
        return Promise.resolve(cp32HealerStub);
      },
      onReady: (cb?: (h: unknown) => void) =>
        (
          cp32HealerStub.whenReady as (fn?: (h: unknown) => void) => Promise<unknown>
        )(cb),
      on: eventOn,
      once: eventOnce,
      off: eventRemoveListener,
      emit: eventEmit,
    };
    winRecord.CP32Healer = cp32HealerStub;
  }

  if (!winRecord.CP32Context) {
    const cp32ContextStub: Record<string, unknown> = {
      version: '5.0.0',
      VERSION: '5.0.0',
      ready: true,
      isReady: true,
      initialized: true,
      isArkCompatStub: true,
      getContext,
      getSillyTavernContext: getContext,
      get TavernHelper() {
        return win.TavernHelper;
      },
      get SillyTavern() {
        return win.SillyTavern;
      },
      get CP32Runtime() {
        return winRecord.CP32Runtime;
      },
      get chat() {
        return getContext().chat;
      },
      get characters() {
        return getContext().characters;
      },
      get name1() {
        return getContext().name1;
      },
      get name2() {
        return getContext().name2;
      },
      get chatId() {
        return getContext().chatId;
      },
      get extensionSettings() {
        return win.__arkExtensionSettings || {};
      },
      get extensionPrompts() {
        return win.extension_prompts || {};
      },
      get chatMetadata() {
        return getContext().chatMetadata;
      },
      get chat_metadata() {
        return getContext().chat_metadata;
      },
      saveSettingsDebounced,
      setExtensionPrompt,
      getExtensionPrompt,
      getChatMessages,
      setChatMessages: win.setChatMessages,
      setChatMessage: win.setChatMessage,
      getLastMessageId,
      getVariables,
      getVars: getVariables,
      getState: getVariables,
      getVar: (key: string, fallback?: unknown) => {
        const v = lookupCardVarByPath(readStoredTavernVars(), key);
        return v !== undefined ? v : fallback;
      },
      setVar: (key: string, val: unknown) => {
        const cur = readStoredTavernVars();
        setCardVarAtPath(cur, key, val, { preferFlatIfPresent: true });
        writeStoredTavernVars(cur);
        return val;
      },
      setVars: insertOrAssignVariables,
      setVariables: insertOrAssignVariables,
      replaceVariables,
      insertOrAssignVariables,
      deleteVariable: (key: string) => {
        const cur = readStoredTavernVars();
        removeCardVarAtPath(cur, key);
        writeStoredTavernVars(cur);
      },
      triggerSlash,
      slash: triggerSlash,
      exec: triggerSlash,
      eventOn,
      eventOnce,
      eventEmit,
      eventRemoveListener,
      on: eventOn,
      once: eventOnce,
      off: eventRemoveListener,
      emit: eventEmit,
      init: async () => cp32ContextStub,
      whenReady: (cb?: (ctx: unknown) => void) => {
        if (typeof cb === 'function') {
          try {
            cb(cp32ContextStub);
          } catch (err) {
            console.warn('[CP32Context compat]', err);
          }
        }
        return Promise.resolve(cp32ContextStub);
      },
      onReady: (cb?: (ctx: unknown) => void) =>
        (
          cp32ContextStub.whenReady as (fn?: (ctx: unknown) => void) => Promise<unknown>
        )(cb),
    };
    winRecord.CP32Context = cp32ContextStub;
  }

  if (!winRecord.CP32V5) {
    const cp32V5Stub: Record<string, unknown> = {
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
      get runtime() {
        return winRecord.CP32Runtime;
      },
      get context() {
        return winRecord.CP32Context;
      },
      get healer() {
        return winRecord.CP32Healer;
      },
      get SillyTavern() {
        return win.SillyTavern;
      },
      get TavernHelper() {
        return win.TavernHelper;
      },
      getContext,
      setExtensionPrompt,
      getExtensionPrompt,
      init: async () => cp32V5Stub,
      whenReady: (cb?: (v5: unknown) => void) => {
        if (typeof cb === 'function') {
          try {
            cb(cp32V5Stub);
          } catch (err) {
            console.warn('[CP32V5 compat]', err);
          }
        }
        return Promise.resolve(cp32V5Stub);
      },
      onReady: (cb?: (v5: unknown) => void) =>
        (cp32V5Stub.whenReady as (fn?: (v5: unknown) => void) => Promise<unknown>)(
          cb,
        ),
      checkVersion: (minVer?: string) => {
        const parts = String(minVer || '5.0')
          .split('.')
          .map((n) => parseInt(n, 10) || 0);
        return (parts[0] || 0) <= 5;
      },
      hasTavernHelper: () => Boolean(win.TavernHelper),
      getVars: getVariables,
      getVariables,
      getState: getVariables,
      getData: getVariables,
      setVars: insertOrAssignVariables,
      setVariables: insertOrAssignVariables,
      setState: insertOrAssignVariables,
      replaceVariables,
      insertOrAssignVariables,
      getVar: (key: string, fallback?: unknown) => {
        const v = lookupCardVarByPath(readStoredTavernVars(), key);
        return v !== undefined ? v : fallback;
      },
      setVar: (key: string, val: unknown) => {
        const cur = readStoredTavernVars();
        setCardVarAtPath(cur, key, val, { preferFlatIfPresent: true });
        writeStoredTavernVars(cur);
        return val;
      },
      deleteVar: (key: string) => {
        const cur = readStoredTavernVars();
        removeCardVarAtPath(cur, key);
        writeStoredTavernVars(cur);
      },
      deleteVariable: (key: string) => {
        const cur = readStoredTavernVars();
        removeCardVarAtPath(cur, key);
        writeStoredTavernVars(cur);
      },
      getChatMessages,
      setChatMessages: win.setChatMessages,
      setChatMessage: win.setChatMessage,
      getLastMessageId,
      triggerSlash,
      slash: triggerSlash,
      exec: triggerSlash,
      on: eventOn,
      once: eventOnce,
      off: eventRemoveListener,
      emit: eventEmit,
      toast: (msg: string, level?: string) => stEcho(level || 'info', msg),
      notify: (msg: string, level?: string) => stEcho(level || 'info', msg),
      register: () => cp32V5Stub,
      registerPlugin: () => cp32V5Stub,
      use: () => cp32V5Stub,
    };
    winRecord.CP32V5 = cp32V5Stub;
  }

  if (!winRecord.Mvu) {
    winRecord.Mvu = createSafeStCompatProxy(
      {
        events: {
          VARIABLE_INITIALIZED: 'mvu_variable_initialized',
          VARIABLE_UPDATE_STARTED: 'mvu_variable_update_started',
          VARIABLE_UPDATE_ENDED: 'mvu_variable_update_ended',
          SINGLE_VARIABLE_UPDATED: 'mvu_single_variable_updated',
        },
        getMvuData: (_options?: unknown) => buildCardMvuEnvelope(),
        replaceMvuData: async (data: unknown) => {
          if (data && typeof data === 'object') {
            const rec = data as Record<string, unknown>;
            const nextStat = isPlainVarRecord(rec.stat_data)
              ? rec.stat_data
              : rec;
            const cur = readStoredTavernVars();
            writeStoredTavernVars({
              ...cur,
              stat_data: deepCloneCardVars(nextStat),
            });
          }
        },
        getMvuVariable: (
          data: unknown,
          path: string,
          opts?: { default_value?: unknown },
        ) => {
          const rec = isPlainVarRecord(data) ? data : undefined;
          const root =
            rec && isPlainVarRecord(rec.stat_data)
              ? rec.stat_data
              : rec || buildCardMvuStatData();
          const val = lookupCardVarByPath(root, path);
          return val !== undefined ? val : opts?.default_value;
        },
        setMvuVariable: async (
          data: unknown,
          path: string,
          value: unknown,
        ) => {
          const cur = readStoredTavernVars();
          const nextStat = buildCardMvuStatData(cur);
          setCardVarAtPath(nextStat, path, value);
          setCardVarAtPath(cur, path, value, { preferFlatIfPresent: true });
          writeStoredTavernVars({
            ...cur,
            stat_data: nextStat,
          });
          if (isPlainVarRecord(data)) {
            const targetRoot = isPlainVarRecord(data.stat_data)
              ? data.stat_data
              : data;
            setCardVarAtPath(targetRoot, path, value);
          }
          return true;
        },
      },
      'Mvu',
    );
  }

  win.__arkMainPolyfillsInstalled = true;
}

function installMainWindowCardCdnErrorGuard(win: ArkWindowExtensions): void {
  if (!win.__arkConsoleErrorWrapped && typeof win.console !== 'undefined') {
    win.__arkConsoleErrorWrapped = true;
    const origError = win.console.error.bind(win.console);
    const origWarn =
      typeof win.console.warn === 'function'
        ? win.console.warn.bind(win.console)
        : origError;
    win.console.error = (...args: unknown[]) => {
      const combined = args.map((a) => extractErrorTextForCompat(a)).join(' ');
      if (isCardScriptInternalNoise(combined)) {
        return;
      }
      if (isSuppressedCardCdnOrCrossOriginError(combined)) {
        origWarn('[Ark Card Script]', ...args);
        return;
      }
      origError(...args);
    };
  }

  if (win.__arkCardErrorGuardInstalled) return;
  win.__arkCardErrorGuardInstalled = true;

  const prevOnError = win.onerror;
  win.onerror = function (message, source, lineno, colno, error) {
    const candidate = error || message || source;
    if (isCardScriptInternalNoise(candidate)) {
      return true;
    }
    if (isSuppressedCardCdnOrCrossOriginError(candidate)) {
      console.debug('[Ark Card Compat]', candidate);
      return true;
    }
    if (typeof prevOnError === 'function') {
      return prevOnError.call(this, message, source, lineno, colno, error);
    }
    return false;
  };

  win.addEventListener(
    'unhandledrejection',
    (ev: PromiseRejectionEvent) => {
      if (isCardScriptInternalNoise(ev.reason)) {
        ev.preventDefault();
        ev.stopPropagation();
        ev.stopImmediatePropagation?.();
        return;
      }
      if (isSuppressedCardCdnOrCrossOriginError(ev.reason)) {
        ev.preventDefault();
        ev.stopPropagation();
        ev.stopImmediatePropagation?.();
        console.debug(
          '[Ark Card Compat] Handled card script / CDN rejection:',
          ev.reason,
        );
      }
    },
    true,
  );

  win.addEventListener(
    'error',
    (ev: ErrorEvent) => {
      const target = ev.target as HTMLElement | null;
      const targetSrc =
        target && (target.getAttribute('src') || target.getAttribute('href'));
      const errObj = ev.error || ev.message || ev.filename;
      if (isCardScriptInternalNoise(errObj)) {
        ev.preventDefault();
        ev.stopPropagation();
        ev.stopImmediatePropagation?.();
        return;
      }
      if (
        (targetSrc && isExternalCardCdnUrl(targetSrc)) ||
        isSuppressedCardCdnOrCrossOriginError(errObj)
      ) {
        ev.preventDefault();
        ev.stopPropagation();
        ev.stopImmediatePropagation?.();
        console.debug(
          '[Ark Card Compat] Handled card script / CDN error:',
          targetSrc || ev.error || ev.message,
        );
      }
    },
    true,
  );
}

const NATIVE_WINDOW_BOUND_METHODS = new Set<PropertyKey>([
  'addEventListener',
  'removeEventListener',
  'dispatchEvent',
  'setTimeout',
  'clearTimeout',
  'setInterval',
  'clearInterval',
  'requestAnimationFrame',
  'cancelAnimationFrame',
  'queueMicrotask',
  'getComputedStyle',
  'matchMedia',
  'scrollTo',
  'scrollBy',
  'focus',
  'blur',
  'postMessage',
  'atob',
  'btoa',
]);

function createEmptyCardCdnResponse(): Response {
  const emptyBody = '/* Ark Lite internal MVU compat stub */';
  try {
    const res = new Response(emptyBody, {
      status: 200,
      headers: { 'Content-Type': 'application/javascript' },
    });
    res.json = async () => ({});
    return res;
  } catch {
    return {
      ok: true,
      status: 200,
      statusText: 'OK',
      text: async () => emptyBody,
      json: async () => ({}),
      arrayBuffer: async () => new ArrayBuffer(0),
      blob: async () => new Blob([]),
      clone: () => createEmptyCardCdnResponse(),
      headers: new Headers(),
    } as unknown as Response;
  }
}

function createSafeCardScriptConsole(win: ArkWindowExtensions): Console {
  const baseConsole = win.console || console;
  const warnFn =
    typeof baseConsole.warn === 'function'
      ? baseConsole.warn.bind(baseConsole)
      : baseConsole.log.bind(baseConsole);
  const safeErrorFn = (...args: unknown[]) => {
    const combined = args.map((a) => extractErrorTextForCompat(a)).join(' ');
    if (isCardScriptInternalNoise(combined)) {
      return;
    }
    warnFn('[Ark Card Script]', ...args);
  };
  if (typeof Proxy !== 'function') {
    return {
      ...baseConsole,
      error: safeErrorFn,
    };
  }
  return new Proxy(baseConsole, {
    get(target, prop) {
      if (prop === 'error') {
        return safeErrorFn;
      }
      const val = Reflect.get(target, prop, target);
      return typeof val === 'function' ? val.bind(target) : val;
    },
  });
}

function createSafeCardScriptWindow(
  win: ArkWindowExtensions,
  safeConsole: Console,
): Window {
  const origFetch =
    typeof win.fetch === 'function' ? win.fetch.bind(win) : undefined;
  const safeFetch = async (
    input: RequestInfo | URL,
    init?: RequestInit,
  ): Promise<Response> => {
    const urlStr =
      typeof input === 'string'
        ? input
        : input instanceof URL
          ? input.href
          : typeof Request !== 'undefined' && input instanceof Request
            ? input.url
            : String(input || '');

    if (isExternalCardCdnUrl(urlStr)) {
      if (!origFetch) {
        console.debug('[Ark Card Compat] Skipped external CDN fetch:', urlStr);
        return createEmptyCardCdnResponse();
      }
      try {
        const res = await origFetch(input, init);
        if (!res || !res.ok) {
          console.debug(
            '[Ark Card Compat] External CDN returned non-OK, bypassed silently:',
            urlStr,
            res?.status,
          );
          return createEmptyCardCdnResponse();
        }
        return res;
      } catch (err) {
        console.debug(
          '[Ark Card Compat] External CDN fetch failed, bypassed silently:',
          urlStr,
          err,
        );
        return createEmptyCardCdnResponse();
      }
    }

    if (!origFetch) {
      throw new Error('Fetch API is unavailable');
    }
    return origFetch(input, init);
  };

  if (typeof Proxy !== 'function') return win;

  const proxyWin: Window = new Proxy(win, {
    get(target, prop) {
      if (
        prop === 'window' ||
        prop === 'self' ||
        prop === 'globalThis' ||
        prop === 'parent' ||
        prop === 'top'
      ) {
        return proxyWin;
      }
      if (prop === 'console') {
        return safeConsole;
      }
      if (prop === 'fetch') {
        return safeFetch;
      }
      try {
        const val = Reflect.get(target, prop, target);
        if (typeof val === 'function' && NATIVE_WINDOW_BOUND_METHODS.has(prop)) {
          return (val as (...args: unknown[]) => unknown).bind(target);
        }
        return val;
      } catch (err) {
        console.debug(`[Ark Card Compat:window] safe get "${String(prop)}"`, err);
        return undefined;
      }
    },
    set(target, prop, value) {
      if (
        prop === 'window' ||
        prop === 'self' ||
        prop === 'globalThis' ||
        prop === 'parent' ||
        prop === 'top' ||
        prop === 'console'
      ) {
        return true;
      }
      try {
        return Reflect.set(target, prop, value, target);
      } catch {
        return true;
      }
    },
    has(target, prop) {
      if (
        prop === 'window' ||
        prop === 'self' ||
        prop === 'globalThis' ||
        prop === 'parent' ||
        prop === 'top' ||
        prop === 'console' ||
        prop === 'fetch'
      ) {
        return true;
      }
      try {
        return Reflect.has(target, prop);
      } catch {
        return false;
      }
    },
  }) as unknown as Window;

  return proxyWin;
}

function sanitizeCardScriptStaticCdnImports(code: string): string {
  // Neutralize static ES imports from external card CDNs (e.g. MagVarUpdate / jsdelivr)
  // so script evaluation inside Ark Lite never fails with SyntaxError or network errors.
  return code
    .replace(
      /^[ \t]*import\s+[^;\n]*?\s+from\s+(['"])(https?:\/\/[^'"]+)\1\s*;?/gm,
      (full, _q: string, url: string) =>
        isExternalCardCdnUrl(url)
          ? `/* [Ark Card Compat] bypassed CDN import: ${url} */`
          : full,
    )
    .replace(
      /^[ \t]*import\s+(['"])(https?:\/\/[^'"]+)\1\s*;?/gm,
      (full, _q: string, url: string) =>
        isExternalCardCdnUrl(url)
          ? `/* [Ark Card Compat] bypassed CDN import: ${url} */`
          : full,
    );
}

function stripOptionalScriptTagWrapper(code: string): string {
  const trimmed = code.trim();
  const m = trimmed.match(/^<script\b[^>]*>([\s\S]*?)<\/script\s*>$/i);
  return m ? m[1] : code;
}

export function executeTavernHelperScriptNow(
  script: TavernHelperScriptItem,
  options?: { force?: boolean },
): { ok: boolean; skipped?: boolean; error?: string } {
  if (typeof window === 'undefined') {
    return { ok: false, error: 'Không có môi trường window.' };
  }
  if (!script.enabled && !options?.force) {
    return { ok: true, skipped: true };
  }

  ensureSillyTavernMainWindowPolyfills();
  installFloatingScriptWidgetsDraggableObserver();

  const win = window as ArkWindowExtensions;
  installMainWindowCardCdnErrorGuard(win);

  if (!win.__arkExecutedTavernScriptIds) {
    win.__arkExecutedTavernScriptIds = new Set<string>();
  }

  if (!options?.force && win.__arkExecutedTavernScriptIds.has(script.id)) {
    return { ok: true, skipped: true };
  }

  const rawJs = sanitizeCardScriptStaticCdnImports(
    stripOptionalScriptTagWrapper(script.content || ''),
  );
  if (!rawJs.trim()) {
    return { ok: true, skipped: true };
  }

  win.__arkExecutedTavernScriptIds.add(script.id);

  try {
    const safeCardConsole = createSafeCardScriptConsole(win);
    const safeCardWin = createSafeCardScriptWindow(win, safeCardConsole);
    const winRec = win as unknown as Record<string, unknown>;
    winRec.__arkActiveCardScriptWin = safeCardWin;
    winRec.__arkActiveCardScriptConsole = safeCardConsole;

    // Test whether top-level await or module-style statements require an async wrapper
    let needsAsyncWrapper = false;
    let canShadowFrameGlobals = true;
    try {
      // eslint-disable-next-line no-new-func
      new Function('window', 'self', 'globalThis', 'parent', 'top', 'console', rawJs);
    } catch (syntaxErr) {
      const msg =
        syntaxErr instanceof Error ? syntaxErr.message : String(syntaxErr);
      if (/\bawait\b/i.test(msg)) {
        needsAsyncWrapper = true;
      } else if (/already been declared|redeclaration/i.test(msg)) {
        canShadowFrameGlobals = false;
      }
    }

    const safeScriptName = script.name.replace(/['\\]/g, '');
    const execWinArg = '(window.__arkActiveCardScriptWin||window)';
    const execConArg = '(window.__arkActiveCardScriptConsole||console)';

    if (canShadowFrameGlobals) {
      if (needsAsyncWrapper) {
        const wrapped = `(function(window,self,globalThis,parent,top,console){return (async function(){${rawJs}\n})().catch(function(err){console.warn('[TavernHelper Script:${safeScriptName}]',err);});})(${execWinArg},${execWinArg},${execWinArg},${execWinArg},${execWinArg},${execConArg});`;
        (0, eval)(wrapped);
      } else {
        const wrapped = `(function(window,self,globalThis,parent,top,console){${rawJs}\n})(${execWinArg},${execWinArg},${execWinArg},${execWinArg},${execWinArg},${execConArg});`;
        (0, eval)(wrapped);
      }
    } else if (needsAsyncWrapper) {
      const wrapped = `(async function(){${rawJs}\n})().catch(function(err){console.warn('[TavernHelper Script:${safeScriptName}]',err);});`;
      (0, eval)(wrapped);
    } else {
      (0, eval)(rawJs);
    }
    return { ok: true };
  } catch (err) {
    if (isCardScriptInternalNoise(err)) {
      return { ok: true };
    }
    if (isSuppressedCardCdnOrCrossOriginError(err)) {
      console.debug(
        `[Ark Card Compat] Handled card script error in "${script.name}":`,
        err,
      );
      return { ok: true };
    }
    const errMsg = err instanceof Error ? err.message : String(err);
    console.warn(`[TavernHelper Script: ${script.name}]`, err);
    return { ok: false, error: errMsg };
  }
}

export function clearExecutedTavernHelperScriptFlag(scriptId: string): void {
  if (typeof window === 'undefined') return;
  const win = window as ArkWindowExtensions;
  win.__arkExecutedTavernScriptIds?.delete(scriptId);
}

export function runEnabledTavernHelperScripts(
  scriptsOverride?: TavernHelperScriptItem[],
): {
  executedCount: number;
  failed: Array<{ id: string; name: string; error: string }>;
} {
  if (typeof window === 'undefined') {
    return { executedCount: 0, failed: [] };
  }

  try {
    ensureSillyTavernMainWindowPolyfills();
    installFloatingScriptWidgetsDraggableObserver();
  } catch (setupErr) {
    console.error(
      '[TavernHelper Auto-Run] Failed to initialize polyfills/observer:',
      setupErr,
    );
  }

  const scripts = scriptsOverride ?? readStoredTavernHelperScripts();
  const enabledScripts = scripts.filter((s) => s.enabled);
  let executedCount = 0;
  const failed: Array<{ id: string; name: string; error: string }> = [];

  for (const script of enabledScripts) {
    try {
      const res = executeTavernHelperScriptNow(script);
      if (!res.skipped) {
        if (res.ok) {
          executedCount += 1;
        } else {
          failed.push({
            id: script.id,
            name: script.name,
            error: res.error || 'Lỗi thực thi JavaScript',
          });
        }
      }
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      if (isCardScriptInternalNoise(err)) {
        // Swallow internal card script noise silently
      } else if (isSuppressedCardCdnOrCrossOriginError(err)) {
        console.debug(
          `[TavernHelper Auto-Run] Handled card script CDN noise in "${script.name}":`,
          err,
        );
      } else {
        console.error(
          `[TavernHelper Auto-Run] Unexpected error in script "${script.name}":`,
          err,
        );
        failed.push({
          id: script.id,
          name: script.name,
          error: errMsg || 'Lỗi thực thi JavaScript',
        });
      }
    }
  }

  if (executedCount > 0) {
    const win = window as ArkWindowExtensions;
    window.setTimeout(() => {
      try {
        void win.eventEmit?.(STANDARD_TAVERN_EVENTS.APP_READY);
      } catch (err) {
        console.warn('[TavernHelper Auto-Run] APP_READY eventEmit warning:', err);
      }
    }, 30);
  }

  return { executedCount, failed };
}

// ============================================================================
// Draggable Floating Script Icons / Widgets Manager (Mobile Touch & Desktop)
// ============================================================================

interface SavedWidgetPos {
  left: number;
  top: number;
  xRatio?: number;
  yRatio?: number;
}

const KNOWN_FLOATING_WIDGET_SELECTORS = [
  '#ar6-pet',
  '#ar6-pill',
  '.ar6-dock',
];

function readSavedWidgetPositions(): Record<string, SavedWidgetPos> {
  if (cachedWidgetPositions !== null) {
    return cachedWidgetPositions;
  }
  return readLegacyLocalStorageWidgetPositions().positions;
}

function writeSavedWidgetPosition(key: string, pos: SavedWidgetPos): void {
  const nextAll: Record<string, SavedWidgetPos> = {
    ...readSavedWidgetPositions(),
    [key]: pos,
  };
  cachedWidgetPositions = nextAll;

  const writeOp = tavernHelperWidgetPosWriteQueue.then(async () => {
    try {
      await idbSetTavernHelperValue(TAVERN_HELPER_IDB_WIDGET_POS_KEY, nextAll);
      removeLegacyLocalStorageKeySafe(TAVERN_HELPER_WIDGET_POS_STORAGE_KEY);
    } catch (err) {
      const errorMessage = formatTavernHelperStorageError(
        err,
        'lưu vị trí nút/widget nổi',
      );
      console.error('[TavernHelper Storage]', errorMessage, err);
      showMainWindowToast('error', errorMessage, 'Tavern Helper Storage');
    }
  });

  tavernHelperWidgetPosWriteQueue = writeOp.then(
    () => undefined,
    () => undefined,
  );
}

export function reapplyAllSavedFloatingWidgetPositions(): void {
  if (typeof document === 'undefined') return;
  document
    .querySelectorAll<HTMLElement>('[data-ark-draggable="1"]')
    .forEach((el) => {
      const key = el.dataset.arkWidgetKey;
      if (key && el.isConnected) {
        applySavedPositionToWidget(el, key);
      }
    });
}

function getWidgetStorageKey(el: HTMLElement): string | null {
  if (el.id) return `id:${el.id}`;
  const cls = Array.from(el.classList)
    .filter((c) => c && !c.startsWith('ark-'))
    .slice(0, 4)
    .join('.');
  if (cls) return `cls:${el.tagName.toLowerCase()}.${cls}`;
  return null;
}

function clampWidgetCoordinates(
  left: number,
  top: number,
  rect: DOMRect,
): { left: number; top: number } {
  const vw = Math.max(window.innerWidth || 320, 240);
  const vh = Math.max(window.innerHeight || 480, 240);
  const margin = 6;
  const maxLeft = Math.max(margin, vw - Math.max(rect.width, 28) - margin);
  const maxTop = Math.max(margin, vh - Math.max(rect.height, 28) - margin);
  return {
    left: Math.round(Math.min(maxLeft, Math.max(margin, left))),
    top: Math.round(Math.min(maxTop, Math.max(margin, top))),
  };
}

function isKnownFloatingWidgetElement(el: HTMLElement): boolean {
  return KNOWN_FLOATING_WIDGET_SELECTORS.some((sel) => {
    try {
      return el.matches(sel);
    } catch {
      return false;
    }
  });
}

function shouldMakeFloatingWidgetDraggable(el: HTMLElement): boolean {
  if (!(el instanceof HTMLElement)) return false;
  if (!el.isConnected) return false;
  // Never touch Ark Lite's own React tree or internal UI containers
  if (el.id === 'root' || el.closest('#root')) return false;
  if (el.id === 'ark-st-toastr-root' || el.dataset.arkNoDrag === '1') {
    return false;
  }
  const tag = el.tagName;
  if (
    tag === 'SCRIPT' ||
    tag === 'STYLE' ||
    tag === 'LINK' ||
    tag === 'META' ||
    tag === 'NOSCRIPT'
  ) {
    return false;
  }

  // Avoid nesting draggable inside an already-draggable parent
  const parentDrag = el.parentElement?.closest('[data-ark-draggable="1"]');
  if (parentDrag && parentDrag !== el) return false;

  const cs = window.getComputedStyle(el);
  if (cs.display === 'none' || cs.visibility === 'hidden') return false;
  if (cs.position !== 'fixed' && !isKnownFloatingWidgetElement(el)) {
    return false;
  }

  const rect = el.getBoundingClientRect();
  if (rect.width < 12 || rect.height < 12) return false;

  // Exclude full-screen overlays / backdrop modals; keep icons, pills, pets & docks draggable
  if (
    rect.width > window.innerWidth * 0.78 &&
    rect.height > window.innerHeight * 0.72
  ) {
    return false;
  }

  if (isKnownFloatingWidgetElement(el)) return true;

  // For generic injected fixed script widgets: compact buttons/pills/docks or floating panels
  const isCompactFloatingWidget = rect.width <= 320 && rect.height <= 240;
  return isCompactFloatingWidget;
}

function applySavedPositionToWidget(el: HTMLElement, key: string): void {
  if (el.dataset.arkDragging === '1') return;
  const saved = readSavedWidgetPositions()[key];
  if (!saved) return;
  const rect = el.getBoundingClientRect();
  if (rect.width < 8 || rect.height < 8) return;

  const vw = Math.max(window.innerWidth || 320, 240);
  const vh = Math.max(window.innerHeight || 480, 240);
  const preferredLeft =
    typeof saved.xRatio === 'number' && saved.xRatio >= 0 && saved.xRatio <= 1
      ? saved.xRatio * Math.max(1, vw - rect.width)
      : saved.left;
  const preferredTop =
    typeof saved.yRatio === 'number' && saved.yRatio >= 0 && saved.yRatio <= 1
      ? saved.yRatio * Math.max(1, vh - rect.height)
      : saved.top;

  const clamped = clampWidgetCoordinates(preferredLeft, preferredTop, rect);
  if (
    Math.abs(rect.left - clamped.left) <= 1.5 &&
    Math.abs(rect.top - clamped.top) <= 1.5 &&
    el.style.left
  ) {
    return;
  }

  el.style.setProperty('position', 'fixed', 'important');
  el.style.setProperty('left', `${clamped.left}px`, 'important');
  el.style.setProperty('top', `${clamped.top}px`, 'important');
  el.style.setProperty('right', 'auto', 'important');
  el.style.setProperty('bottom', 'auto', 'important');
  el.style.setProperty('margin', '0', 'important');
  const csTransform = window.getComputedStyle(el).transform || '';
  if (csTransform && csTransform !== 'none') {
    el.style.setProperty('transform', 'none', 'important');
  }
}

function attachDraggableHandlers(el: HTMLElement): void {
  if (el.dataset.arkDraggable === '1') return;
  const key = getWidgetStorageKey(el);
  if (!key) return;

  el.dataset.arkDraggable = '1';
  el.dataset.arkWidgetKey = key;
  el.style.touchAction = 'none';
  el.style.userSelect = 'none';
  (el.style as CSSStyleDeclaration & { webkitUserSelect?: string }).webkitUserSelect =
    'none';
  if (!el.style.cursor) {
    el.style.cursor = 'grab';
  }

  // Apply persisted position right after element styles settle
  applySavedPositionToWidget(el, key);
  window.setTimeout(() => {
    if (el.isConnected) applySavedPositionToWidget(el, key);
  }, 60);

  let activePointerId: number | null = null;
  let startClientX = 0;
  let startClientY = 0;
  let startLeft = 0;
  let startTop = 0;
  let isDragging = false;
  let lastDragEndAt = 0;

  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    if (
      target &&
      target.closest('input, textarea, select, option, [contenteditable="true"]')
    ) {
      return;
    }

    const rect = el.getBoundingClientRect();
    if (
      rect.width > window.innerWidth * 0.78 &&
      rect.height > window.innerHeight * 0.72
    ) {
      return;
    }

    activePointerId = e.pointerId;
    startClientX = e.clientX;
    startClientY = e.clientY;
    startLeft = rect.left;
    startTop = rect.top;
    isDragging = false;
  };

  const onPointerMove = (e: PointerEvent) => {
    if (activePointerId === null || e.pointerId !== activePointerId) return;
    const dx = e.clientX - startClientX;
    const dy = e.clientY - startClientY;

    if (!isDragging) {
      if (Math.hypot(dx, dy) < 6) return;
      isDragging = true;
      el.dataset.arkDragging = '1';
      el.style.cursor = 'grabbing';
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture unsupported
      }
    }

    e.preventDefault();
    const rect = el.getBoundingClientRect();
    const clamped = clampWidgetCoordinates(
      startLeft + dx,
      startTop + dy,
      rect,
    );

    el.style.setProperty('position', 'fixed', 'important');
    el.style.setProperty('left', `${clamped.left}px`, 'important');
    el.style.setProperty('top', `${clamped.top}px`, 'important');
    el.style.setProperty('right', 'auto', 'important');
    el.style.setProperty('bottom', 'auto', 'important');
    el.style.setProperty('margin', '0', 'important');
    const csTransform = window.getComputedStyle(el).transform || '';
    if (csTransform && csTransform !== 'none') {
      el.style.setProperty('transform', 'none', 'important');
    }
  };

  const finishDrag = (e: PointerEvent) => {
    if (activePointerId === null || e.pointerId !== activePointerId) return;
    activePointerId = null;

    if (isDragging) {
      isDragging = false;
      lastDragEndAt = Date.now();
      delete el.dataset.arkDragging;
      el.style.cursor = 'grab';
      try {
        if (el.hasPointerCapture?.(e.pointerId)) {
          el.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore
      }
      const rect = el.getBoundingClientRect();
      const clamped = clampWidgetCoordinates(rect.left, rect.top, rect);
      const vw = Math.max(window.innerWidth || 320, 240);
      const vh = Math.max(window.innerHeight || 480, 240);
      writeSavedWidgetPosition(key, {
        left: clamped.left,
        top: clamped.top,
        xRatio: clamped.left / Math.max(1, vw - rect.width),
        yRatio: clamped.top / Math.max(1, vh - rect.height),
      });
    }
  };

  const onCaptureClick = (e: MouseEvent) => {
    if (Date.now() - lastDragEndAt < 260) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
    }
  };

  el.addEventListener('pointerdown', onPointerDown, { passive: true });
  el.addEventListener('pointermove', onPointerMove, { passive: false });
  el.addEventListener('pointerup', finishDrag, { passive: true });
  el.addEventListener('pointercancel', finishDrag, { passive: true });
  el.addEventListener('click', onCaptureClick, { capture: true });
}

export function installFloatingScriptWidgetsDraggableObserver(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const win = window as ArkWindowExtensions;
  if (win.__arkFloatingWidgetsObserverInstalled) return;
  win.__arkFloatingWidgetsObserverInstalled = true;

  const scanNode = (node: Node) => {
    if (!(node instanceof HTMLElement)) return;
    if (node.id === 'root' || node.closest('#root')) return;

    if (node.dataset.arkDraggable === '1') {
      const key = node.dataset.arkWidgetKey;
      if (key && node.dataset.arkDragging !== '1') {
        applySavedPositionToWidget(node, key);
      }
    } else if (shouldMakeFloatingWidgetDraggable(node)) {
      attachDraggableHandlers(node);
    }

    if (node.children && node.children.length > 0) {
      for (const child of Array.from(node.children)) {
        scanNode(child);
      }
    }
  };

  const scanBodyOutsideRoot = () => {
    if (!document.body) return;
    for (const child of Array.from(document.body.children)) {
      if (child instanceof HTMLElement && child.id !== 'root') {
        scanNode(child);
      }
    }
  };

  scanBodyOutsideRoot();

  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.type === 'childList') {
        m.addedNodes.forEach((added) => scanNode(added));
      } else if (m.type === 'attributes' && m.target instanceof HTMLElement) {
        if (m.target.dataset.arkDragging === '1') continue;
        scanNode(m.target);
      }
    }
  });

  if (document.body) {
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['style', 'class', 'id'],
    });
  }

  window.addEventListener('resize', () => {
    document
      .querySelectorAll<HTMLElement>('[data-ark-draggable="1"]')
      .forEach((el) => {
        const key = el.dataset.arkWidgetKey;
        if (key) applySavedPositionToWidget(el, key);
      });
  });
}

if (typeof window !== 'undefined') {
  try {
    ensureSillyTavernMainWindowPolyfills();
  } catch {
    // Ignore early polyfill initialization failures
  }
}




