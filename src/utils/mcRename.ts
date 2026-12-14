import type {
  ArkState,
  CharacterPortrait,
  CharacterStateSnapshot,
  CompanionProfile,
  ContextConfig,
  MemoryEntry,
  MemoryManagerConfig,
  MvuSnapshot,
  PlayerInfo,
  PortraitBankConfig,
  SaveSlot,
  ShowbizPhoneState,
  Turn,
  WorldInfo,
} from '../types/ark';
import { normalizeCharacterKey } from './characterUtils';

export interface DirectMcSwitchInput {
  newName: string;
  newRole: string;
  newAppearance: string;
  newPronoun?: string;
}

export interface DirectMcSwitchResult {
  nextState: ArkState;
  oldName: string;
  newName: string;
  formerNames: string[];
  replacedCounts: {
    showbizPhone: number;
    mvuTurns: number;
    memoryEntries: number;
    characterStates: number;
    summaryUpdated: boolean;
    rulesUpdated: boolean;
    slotUpdated: boolean;
  };
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function slugifyHandle(name: string): string {
  const ascii = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 22);
  return `@${ascii || 'user'}`;
}

/**
 * Replaces every standalone occurrence of `oldName` (case-insensitive, Unicode-letter boundary safe)
 * with `newName`. Avoids touching partial words (e.g., won't mutate inside a longer Vietnamese word).
 */
export function replaceNameInText(
  text: string | undefined,
  oldNames: string[],
  newName: string,
): { text: string; count: number } {
  const src = typeof text === 'string' ? text : '';
  const target = newName.trim();
  if (!src || !target) return { text: src, count: 0 };

  const sortedOlds = Array.from(
    new Set(
      oldNames
        .map((n) => n.trim())
        .filter(
          (n) =>
            n.length >= 2 &&
            normalizeCharacterKey(n) !== normalizeCharacterKey(target),
        ),
    ),
  ).sort((a, b) => b.length - a.length);

  if (sortedOlds.length === 0) return { text: src, count: 0 };

  let out = src;
  let total = 0;

  for (const oldName of sortedOlds) {
    const escaped = escapeRegExp(oldName);
    // Use Unicode letter/digit negative lookbehind & lookahead so Vietnamese diacritics stay safe
    const re = new RegExp(
      `(?<![\\p{L}\\p{N}_])${escaped}(?![\\p{L}\\p{N}_])`,
      'giu',
    );
    out = out.replace(re, () => {
      total += 1;
      return target;
    });
  }

  return { text: out, count: total };
}

const SKIP_DEEP_KEYS = new Set([
  'id',
  'avatarData',
  'imageData',
  'referenceImageData',
  'storyImageData',
  'coverImageData',
  'bannerImageData',
  'wallpaperData',
  'customImageData',
  'createdAt',
  'updatedAt',
  'savedAt',
  'timestamp',
  'oneTapSyncSaveFingerprint',
  'audioData',
  'wavData',
]);

function replaceNamesDeep<T>(
  value: T,
  oldNames: string[],
  newName: string,
  oldHandleSlugs: string[],
  newHandle: string,
  counter: { count: number },
): T {
  if (typeof value === 'string') {
    // Never touch data URIs, vault refs, or http URLs
    if (
      value.startsWith('data:') ||
      value.startsWith('vault://') ||
      value.startsWith('blob:') ||
      value.startsWith('http://') ||
      value.startsWith('https://')
    ) {
      return value;
    }
    let nextStr: string = value;
    if (oldHandleSlugs.length > 0 && newHandle && nextStr.includes('@')) {
      for (const oldHandle of oldHandleSlugs) {
        if (!oldHandle || oldHandle.toLowerCase() === newHandle.toLowerCase()) {
          continue;
        }
        const hRe = new RegExp(
          `(?<![\\p{L}\\p{N}_])${escapeRegExp(oldHandle)}(?![\\p{L}\\p{N}_])`,
          'giu',
        );
        nextStr = nextStr.replace(hRe, () => {
          counter.count += 1;
          return newHandle;
        });
      }
    }
    const res = replaceNameInText(nextStr, oldNames, newName);
    if (res.count > 0) {
      counter.count += res.count;
      return res.text as unknown as T;
    }
    return nextStr as unknown as T;
  }

  if (Array.isArray(value)) {
    let changed = false;
    const mapped = value.map((item) => {
      const nextItem = replaceNamesDeep(
        item,
        oldNames,
        newName,
        oldHandleSlugs,
        newHandle,
        counter,
      );
      if (nextItem !== item) changed = true;
      return nextItem;
    });
    return (changed ? mapped : value) as unknown as T;
  }

  if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    let changed = false;
    const clone: Record<string, unknown> = {};
    for (const key of Object.keys(obj)) {
      const propVal = obj[key];
      if (SKIP_DEEP_KEYS.has(key)) {
        clone[key] = propVal;
        continue;
      }
      const nextPropVal = replaceNamesDeep(
        propVal,
        oldNames,
        newName,
        oldHandleSlugs,
        newHandle,
        counter,
      );
      if (nextPropVal !== propVal) changed = true;
      clone[key] = nextPropVal;
    }
    return (changed ? clone : value) as T;
  }

  return value;
}

function updateShowbizPhoneForMcRename(
  phone: ShowbizPhoneState | undefined,
  oldNames: string[],
  newName: string,
  oldHandles: string[],
  newHandle: string,
  newRole: string,
): { phone: ShowbizPhoneState | undefined; count: number } {
  if (!phone) return { phone, count: 0 };
  const counter = { count: 0 };
  const replaced = replaceNamesDeep(
    phone,
    oldNames,
    newName,
    oldHandles,
    newHandle,
    counter,
  );

  const oldKeys = new Set(oldNames.map((n) => normalizeCharacterKey(n)).filter(Boolean));
  const nextCustomDisplay =
    !replaced.customDisplayName ||
    oldKeys.has(normalizeCharacterKey(replaced.customDisplayName))
      ? newName
      : replaced.customDisplayName;
  if (nextCustomDisplay !== replaced.customDisplayName) {
    counter.count += 1;
  }

  const normalizedOldHandles = new Set(
    oldHandles.map((h) => h.trim().toLowerCase()).filter(Boolean),
  );
  const nextCustomHandle =
    replaced.customHandle &&
    normalizedOldHandles.has(replaced.customHandle.trim().toLowerCase())
      ? newHandle
      : replaced.customHandle;

  const nextPhone: ShowbizPhoneState = {
    ...replaced,
    customDisplayName: nextCustomDisplay,
    ...(nextCustomHandle ? { customHandle: nextCustomHandle } : {}),
    ...(replaced.economy
      ? {
          economy: {
            ...replaced.economy,
            // Also make sure companyName gets updated if it contained the old name (already handled by deep replace)
            ...(replaced.economy.companyName
              ? { companyName: replaced.economy.companyName }
              : {}),
          },
        }
      : {}),
  };

  // Update musicReleases artistName for MC-owned tracks if still holding an old name
  if (Array.isArray(nextPhone.musicReleases) && nextPhone.musicReleases.length > 0) {
    nextPhone.musicReleases = nextPhone.musicReleases.map((rel) => {
      if (oldKeys.has(normalizeCharacterKey(rel.artistName || ''))) {
        counter.count += 1;
        return {
          ...rel,
          artistName: newName,
          ...(nextCustomHandle ? { artistHandle: nextCustomHandle } : {}),
        };
      }
      return rel;
    });
  }

  // Update bio/role references if needed without touching NPC contacts
  void newRole;
  return { phone: nextPhone, count: counter.count };
}

function updateMvuSnapshotForMcRename(
  mvu: MvuSnapshot,
  oldNames: string[],
  newName: string,
  newRole: string,
  isLatestMvuTurn: boolean,
): { mvu: MvuSnapshot; changed: boolean } {
  const counter = { count: 0 };
  const deep = replaceNamesDeep(mvu, oldNames, newName, [], '', counter);
  const oldDestinyName = deep.destiny?.name || '';
  const nextTitle =
    isLatestMvuTurn && newRole.trim()
      ? newRole.trim()
      : deep.destiny?.title || '';

  const changed =
    counter.count > 0 ||
    oldDestinyName !== newName ||
    nextTitle !== (deep.destiny?.title || '');

  return {
    mvu: {
      ...deep,
      destiny: {
        ...deep.destiny,
        name: newName,
        title: nextTitle,
      },
    },
    changed,
  };
}

function updateMemoryForMcRename(
  memory: MemoryManagerConfig,
  oldNames: string[],
  newName: string,
  newRole: string,
): {
  memory: MemoryManagerConfig;
  entriesUpdated: number;
  statesUpdated: number;
  summaryUpdated: boolean;
} {
  const oldKeys = new Set(oldNames.map((n) => normalizeCharacterKey(n)).filter(Boolean));
  let entriesUpdated = 0;
  let statesUpdated = 0;
  let summaryUpdated = false;

  const nextEntries: MemoryEntry[] = (memory.entries || []).map((entry) => {
    const titleRes = replaceNameInText(entry.title, oldNames, newName);
    const contentRes = replaceNameInText(entry.content, oldNames, newName);
    let entitiesChanged = false;
    const nextEntities = (entry.entities || []).map((ent) => {
      if (oldKeys.has(normalizeCharacterKey(ent))) {
        entitiesChanged = true;
        return newName;
      }
      const r = replaceNameInText(ent, oldNames, newName);
      if (r.count > 0) {
        entitiesChanged = true;
        return r.text;
      }
      return ent;
    });
    let keywordsChanged = false;
    const nextKeywords = (entry.keywords || []).map((kw) => {
      if (oldKeys.has(normalizeCharacterKey(kw))) {
        keywordsChanged = true;
        return newName;
      }
      const r = replaceNameInText(kw, oldNames, newName);
      if (r.count > 0) {
        keywordsChanged = true;
        return r.text;
      }
      return kw;
    });
    if (
      titleRes.count > 0 ||
      contentRes.count > 0 ||
      entitiesChanged ||
      keywordsChanged
    ) {
      entriesUpdated += 1;
      return {
        ...entry,
        title: titleRes.text,
        content: contentRes.text,
        ...(entry.entities
          ? { entities: Array.from(new Set(nextEntities)) }
          : {}),
        ...(entry.keywords
          ? { keywords: Array.from(new Set(nextKeywords)) }
          : {}),
      };
    }
    return entry;
  });

  const nextStates: CharacterStateSnapshot[] = (memory.characterStates || []).map(
    (st) => {
      const isOldMc =
        Boolean(st.isMc) || oldKeys.has(normalizeCharacterKey(st.name || ''));
      const counter = { count: 0 };
      const deep = replaceNamesDeep(st, oldNames, newName, [], '', counter);
      if (isOldMc || counter.count > 0) {
        statesUpdated += 1;
        return {
          ...deep,
          ...(isOldMc
            ? {
                name: newName,
                isMc: true,
              }
            : {}),
        };
      }
      return st;
    },
  );

  const rs = memory.rollingSummary;
  const rsCounter = { count: 0 };
  const nextRollingSummary = rs
    ? replaceNamesDeep(rs, oldNames, newName, [], '', rsCounter)
    : rs;
  if (rsCounter.count > 0) {
    summaryUpdated = true;
  }

  const cultCounter = { count: 0 };
  const nextCultivation = memory.cultivation
    ? replaceNamesDeep(memory.cultivation, oldNames, newName, [], '', cultCounter)
    : memory.cultivation;
  if (cultCounter.count > 0) {
    summaryUpdated = true;
  }

  return {
    memory: {
      ...memory,
      entries: nextEntries,
      characterStates: nextStates,
      rollingSummary: nextRollingSummary,
      ...(nextCultivation ? { cultivation: nextCultivation } : {}),
    },
    entriesUpdated,
    statesUpdated,
    summaryUpdated,
  };
}

function updatePortraitBankForMcRename(
  bank: PortraitBankConfig,
  oldNames: string[],
  newName: string,
  newRole: string,
  newAppearance: string,
  avatarData?: string,
): PortraitBankConfig {
  const oldKeys = new Set(oldNames.map((n) => normalizeCharacterKey(n)).filter(Boolean));
  const newKey = normalizeCharacterKey(newName);
  let matchedMcPortrait = false;

  const updatedPortraits: CharacterPortrait[] = (bank.portraits || []).map((p) => {
    const pKey = normalizeCharacterKey(p.name || '');
    const isOldMc = Boolean(p.isMc) || (pKey !== '' && oldKeys.has(pKey));
    const isAlreadyNewMc = pKey !== '' && pKey === newKey;

    if (isOldMc || isAlreadyNewMc) {
      matchedMcPortrait = true;
      return {
        ...p,
        name: newName,
        role: newRole.trim() || p.role || 'Nhân vật chính',
        appearance: newAppearance.trim() || p.appearance || '',
        isMc: true,
        pinned: true,
        ...(avatarData ? { imageData: avatarData } : {}),
        updatedAt: Date.now(),
      };
    }

    // For NPC portraits, update any mention of old MC name inside relationships/contextSnippet/privateSecret
    const relRes = replaceNameInText(p.relationships, oldNames, newName);
    const ctxRes = replaceNameInText(p.contextSnippet, oldNames, newName);
    const secRes = replaceNameInText(p.privateSecret, oldNames, newName);
    if (relRes.count > 0 || ctxRes.count > 0 || secRes.count > 0) {
      return {
        ...p,
        ...(relRes.count > 0 ? { relationships: relRes.text } : {}),
        ...(ctxRes.count > 0 ? { contextSnippet: ctxRes.text } : {}),
        ...(secRes.count > 0 ? { privateSecret: secRes.text } : {}),
      };
    }
    return p;
  });

  // Deduplicate if both an old MC portrait and a portrait with newName existed
  const deduped: CharacterPortrait[] = [];
  let keptMc = false;
  for (const p of updatedPortraits) {
    if (p.isMc && normalizeCharacterKey(p.name) === newKey) {
      if (keptMc) continue;
      keptMc = true;
    }
    deduped.push(p);
  }

  // If this old save had NO MC portrait at all (even when old NPCs are gone), create a clean MC portrait
  if (!matchedMcPortrait) {
    deduped.unshift({
      id: `portrait_mc_${Date.now().toString(36)}`,
      name: newName,
      role: newRole.trim() || 'Nhân vật chính',
      appearance: newAppearance.trim(),
      isMc: true,
      pinned: true,
      ...(avatarData ? { imageData: avatarData } : {}),
      updatedAt: Date.now(),
    });
  }

  return {
    ...bank,
    portraits: deduped,
  };
}

/**
 * Applies a direct, save-wide Main Character ({{user}}) switch/rename completely independent of
 * whether the new character existed in previous NPC lists.
 * Synchronizes player profile, Showbiz Phone/Flagship, MVU, Long-term Memory & Rolling Summary,
 * personal rules, context notes, lorebook, portraits, companion snapshot, and active SaveSlot.
 */
export function applyDirectMainCharacterSwitch(
  prev: ArkState,
  input: DirectMcSwitchInput,
): DirectMcSwitchResult {
  const newName = input.newName.trim();
  const newRole = input.newRole.trim();
  const newAppearance = input.newAppearance.trim();
  const newPronoun = (input.newPronoun ?? prev.player?.pronoun ?? '').trim();

  const activeComp = prev.activeStoryCompanionId
    ? prev.companions.find((c) => c.id === prev.activeStoryCompanionId) || null
    : null;

  const oldName = (
    prev.player?.name ||
    activeComp?.mc?.name ||
    ''
  ).trim();

  const existingPrevious = Array.isArray(prev.player?.previousNames)
    ? prev.player.previousNames
    : [];

  const allFormerNames = Array.from(
    new Set(
      [...existingPrevious, oldName]
        .map((n) => String(n || '').trim())
        .filter(
          (n) =>
            n.length >= 2 &&
            normalizeCharacterKey(n) !== normalizeCharacterKey(newName),
        ),
    ),
  );

  // Handles that belonged to old MC names (for Showbiz Phone handle sync)
  const oldHandles: string[] = [];
  if (prev.player?.handle?.trim()) {
    const curHandle = prev.player.handle.trim();
    const oldSlugs = allFormerNames.map((n) => slugifyHandle(n).toLowerCase());
    if (oldSlugs.includes(curHandle.toLowerCase())) {
      oldHandles.push(curHandle);
    }
  }
  for (const fn of allFormerNames) {
    oldHandles.push(slugifyHandle(fn));
  }
  const newHandle = slugifyHandle(newName);

  // 1. Update PlayerInfo (including personalRules & backstory)
  const rulesRes = replaceNameInText(
    prev.player?.personalRules,
    allFormerNames,
    newName,
  );
  const backstoryRes = replaceNameInText(
    prev.player?.backstory,
    allFormerNames,
    newName,
  );
  const prevHandle = prev.player?.handle?.trim() || '';
  const shouldUpdateHandle =
    Boolean(prevHandle) &&
    oldHandles.some((h) => h.toLowerCase() === prevHandle.toLowerCase());

  const nextPlayer: PlayerInfo = {
    ...(prev.player || { name: newName, pronoun: newPronoun }),
    name: newName,
    pronoun: newPronoun,
    role: newRole,
    description: newAppearance,
    ...(shouldUpdateHandle ? { handle: newHandle } : {}),
    ...(prev.player?.personalRules !== undefined
      ? { personalRules: rulesRes.text }
      : {}),
    ...(prev.player?.backstory !== undefined
      ? { backstory: backstoryRes.text }
      : {}),
    previousNames: allFormerNames,
    renamedAt: Date.now(),
    renamedAtTurnCount: prev.turns?.length || 0,
  };

  // 2. Update Context entitiesNote
  const ctxEntitiesRes = replaceNameInText(
    prev.context?.entitiesNote,
    allFormerNames,
    newName,
  );
  const nextContext: ContextConfig = {
    ...prev.context,
    ...(ctxEntitiesRes.count > 0 ? { entitiesNote: ctxEntitiesRes.text } : {}),
  };

  // 3. Update World rules / setting / openingScenario / lorebook if mentioning old MC name
  const worldRulesRes = replaceNameInText(prev.world?.rules, allFormerNames, newName);
  const worldSettingRes = replaceNameInText(prev.world?.setting, allFormerNames, newName);
  const worldOpeningRes = replaceNameInText(
    prev.world?.openingScenario,
    allFormerNames,
    newName,
  );
  const loreCounter = { count: 0 };
  const nextLorebook = Array.isArray(prev.world?.lorebook)
    ? replaceNamesDeep(prev.world.lorebook, allFormerNames, newName, [], '', loreCounter)
    : prev.world?.lorebook;

  const nextWorld: WorldInfo = {
    ...prev.world,
    ...(worldRulesRes.count > 0 ? { rules: worldRulesRes.text } : {}),
    ...(worldSettingRes.count > 0 ? { setting: worldSettingRes.text } : {}),
    ...(worldOpeningRes.count > 0 ? { openingScenario: worldOpeningRes.text } : {}),
    ...(nextLorebook !== prev.world?.lorebook ? { lorebook: nextLorebook } : {}),
  };

  // 4. Update Showbiz Phone / Flagship
  const phoneUpdate = updateShowbizPhoneForMcRename(
    prev.showbizPhone,
    allFormerNames,
    newName,
    oldHandles,
    newHandle,
    newRole,
  );

  // 5. Update Memory (long-term entries, characterStates, rollingSummary, cultivation)
  const memoryUpdate = updateMemoryForMcRename(
    prev.memory,
    allFormerNames,
    newName,
    newRole,
  );

  // 6. Update Portrait Bank (ensuring MC portrait exists even on old saves without old NPCs)
  const nextPortraitBank = updatePortraitBankForMcRename(
    prev.portraitBank,
    allFormerNames,
    newName,
    newRole,
    newAppearance,
    nextPlayer.avatarData,
  );

  // 7. Update MVU snapshots & visualMemoryLogs on turns
  let lastMvuIdx = -1;
  for (let i = (prev.turns?.length || 0) - 1; i >= 0; i--) {
    if (prev.turns[i]?.mvuState) {
      lastMvuIdx = i;
      break;
    }
  }
  let mvuTurnsUpdated = 0;
  const nextTurns: Turn[] = (prev.turns || []).map((turn, idx) => {
    let changed = false;
    let nextMvu = turn.mvuState;
    if (turn.mvuState) {
      const mvuRes = updateMvuSnapshotForMcRename(
        turn.mvuState,
        allFormerNames,
        newName,
        newRole,
        idx === lastMvuIdx,
      );
      if (mvuRes.changed) {
        nextMvu = mvuRes.mvu;
        changed = true;
        mvuTurnsUpdated += 1;
      }
    }
    let nextVisualLog = turn.visualMemoryLog;
    if (turn.visualMemoryLog) {
      const vmRes = replaceNameInText(
        turn.visualMemoryLog,
        allFormerNames,
        newName,
      );
      if (vmRes.count > 0) {
        nextVisualLog = vmRes.text;
        changed = true;
      }
    }
    if (!changed) return turn;
    return {
      ...turn,
      ...(nextMvu ? { mvuState: nextMvu } : {}),
      ...(nextVisualLog ? { visualMemoryLog: nextVisualLog } : {}),
    };
  });

  // 8. Update active Companion profile & companion-scoped maps if story is bound to a companion
  const activeKey = prev.activeStoryCompanionId || null;
  let updatedCompanionSnapshot: CompanionProfile | null = null;
  const nextCompanions = activeKey
    ? prev.companions.map((comp) => {
        if (comp.id !== activeKey) return comp;
        const compCounter = { count: 0 };
        const nextComp: CompanionProfile = {
          ...comp,
          mc: {
            ...comp.mc,
            name: newName,
            ...(newPronoun ? { pronoun: newPronoun } : {}),
            ...(newRole ? { originRole: newRole } : {}),
            ...(newAppearance ? { appearance: newAppearance } : {}),
          },
          worldRules: replaceNameInText(comp.worldRules, allFormerNames, newName).text,
          note: replaceNameInText(comp.note, allFormerNames, newName).text,
          npcs: replaceNamesDeep(comp.npcs, allFormerNames, newName, [], '', compCounter),
        };
        updatedCompanionSnapshot = nextComp;
        return nextComp;
      })
    : prev.companions;

  // 9. Update active SaveSlot in state.slots
  let slotUpdated = false;
  const nextSlots: SaveSlot[] = prev.activeSlotId
    ? (prev.slots || []).map((slot) => {
        if (slot.id !== prev.activeSlotId) return slot;
        slotUpdated = true;
        return {
          ...slot,
          savedAt: new Date().toLocaleString('vi-VN'),
          player: nextPlayer,
          world: nextWorld,
          context: nextContext,
          memory: memoryUpdate.memory,
          portraitBank: nextPortraitBank,
          turns: nextTurns,
          ...(phoneUpdate.phone ? { showbizPhone: phoneUpdate.phone } : {}),
          ...(updatedCompanionSnapshot
            ? { companionSnapshot: updatedCompanionSnapshot }
            : {}),
        };
      })
    : prev.slots || [];

  const nextState: ArkState = {
    ...prev,
    player: nextPlayer,
    world: nextWorld,
    context: nextContext,
    memory: memoryUpdate.memory,
    portraitBank: nextPortraitBank,
    showbizPhone: phoneUpdate.phone,
    turns: nextTurns,
    companions: nextCompanions,
    slots: nextSlots,
    ...(activeKey
      ? {
          companionStories: {
            ...(prev.companionStories || {}),
            [activeKey]: nextTurns,
          },
          companionMemories: {
            ...(prev.companionMemories || {}),
            [activeKey]: memoryUpdate.memory,
          },
          companionPortraits: {
            ...(prev.companionPortraits || {}),
            [activeKey]: nextPortraitBank,
          },
          companionContexts: {
            ...(prev.companionContexts || {}),
            [activeKey]: nextContext,
          },
          ...(phoneUpdate.phone
            ? {
                companionPhones: {
                  ...(prev.companionPhones || {}),
                  [activeKey]: phoneUpdate.phone,
                },
              }
            : {}),
        }
      : {}),
  };

  return {
    nextState,
    oldName,
    newName,
    formerNames: allFormerNames,
    replacedCounts: {
      showbizPhone: phoneUpdate.count,
      mvuTurns: mvuTurnsUpdated,
      memoryEntries: memoryUpdate.entriesUpdated,
      characterStates: memoryUpdate.statesUpdated,
      summaryUpdated: memoryUpdate.summaryUpdated,
      rulesUpdated:
        rulesRes.count > 0 ||
        backstoryRes.count > 0 ||
        ctxEntitiesRes.count > 0 ||
        worldRulesRes.count > 0,
      slotUpdated,
    },
  };
}
