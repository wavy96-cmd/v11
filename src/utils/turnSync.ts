import type {
  ArkState,
  MemoryManagerConfig,
  MvuSnapshot,
  StoryClockState,
  Turn,
} from '../types/ark';
import { extractMvuStateFromText } from './mvuState';
import { normalizeParallelWorldTags } from './saveParser';
import {
  createDefaultStoryClock,
  extractExplicitDateTimeFromText,
  inferStoryClockFromLegacyTurns,
  normalizeStoryClock,
} from './storyClock';
import {
  reindexNpcDossiersOnPageDelete,
  rollbackHierarchicalJournalToPage,
  rollbackNpcDossiersToPage,
} from './longTermMemory';

/**
 * Clamp any page index cleanly into [0, Math.max(0, turnCount - 1)].
 */
export function clampPageIndex(page: number, turnCount: number): number {
  const safeCount = Number.isFinite(turnCount) ? Math.max(0, Math.floor(turnCount)) : 0;
  if (safeCount <= 1) return 0;
  const parsed = Number.isFinite(page) ? Math.floor(page) : 0;
  return Math.min(Math.max(0, parsed), safeCount - 1);
}

/**
 * Guarantee every Turn has a unique, stable non-empty `id` so React keys and
 * async stream/image updates can match turns by ID instead of shifting indices.
 * Also normalizes legacy `<parallel_world>` tags into canonical `<wave_parallel>` blocks.
 */
export function ensureUniqueTurnIds(turns: Turn[]): Turn[] {
  if (!Array.isArray(turns) || turns.length === 0) return [];
  const seen = new Set<string>();
  let changed = false;
  const baseTs = Date.now();

  const normalized = turns.map((turn, idx) => {
    const rawId = typeof turn?.id === 'string' ? turn.id.trim() : '';
    let nextId = rawId;
    let idChanged = false;
    if (rawId && !seen.has(rawId)) {
      seen.add(rawId);
    } else {
      idChanged = true;
      const prefix = rawId ? `${rawId}_` : `turn_${turn?.createdAt || baseTs}_`;
      let candidate = `${prefix}${idx}`;
      let salt = 1;
      while (seen.has(candidate)) {
        candidate = `${prefix}${idx}_${salt++}`;
      }
      seen.add(candidate);
      nextId = candidate;
    }

    const rawAssistant = typeof turn?.assistant === 'string' ? turn.assistant : '';
    const cleanedAssistant =
      rawAssistant && /parallel[_-]?world/i.test(rawAssistant)
        ? normalizeParallelWorldTags(rawAssistant)
        : rawAssistant;
    const textChanged = cleanedAssistant !== rawAssistant;

    if (!idChanged && !textChanged) return turn;
    changed = true;
    return {
      ...turn,
      ...(idChanged ? { id: nextId } : {}),
      ...(textChanged ? { assistant: cleanedAssistant } : {}),
    };
  });

  return changed ? normalized : turns;
}

/**
 * Resolve which companion story key (if any) currently owns `state.turns`.
 * Supports explicit `activeStoryCompanionId` (string or null) and safely infers
 * ownership for legacy persisted states saved before `activeStoryCompanionId` existed.
 */
export function resolveActiveStoryCompanionKey(
  state: Pick<
    ArkState,
    'activeStoryCompanionId' | 'activeCompanionId' | 'companionStories' | 'turns'
  >,
): string | null {
  if (typeof state.activeStoryCompanionId === 'string') {
    const trimmed = state.activeStoryCompanionId.trim();
    return trimmed || null;
  }
  if (state.activeStoryCompanionId === null) {
    return null;
  }

  // Legacy migration: infer whether `state.turns` mirrors `companionStories[activeCompanionId]`
  const activeId = (state.activeCompanionId || '').trim();
  if (!activeId || !state.companionStories) return null;
  const compTurns = state.companionStories[activeId];
  if (!Array.isArray(compTurns)) return null;

  const curTurns = Array.isArray(state.turns) ? state.turns : [];
  if (compTurns.length !== curTurns.length) return null;
  if (curTurns.length === 0) return activeId;

  const firstMatches =
    Boolean(curTurns[0]?.id && compTurns[0]?.id && curTurns[0].id === compTurns[0].id) ||
    ((curTurns[0]?.user || '') === (compTurns[0]?.user || '') &&
      (curTurns[0]?.assistant || '') === (compTurns[0]?.assistant || ''));
  const lastIdx = curTurns.length - 1;
  const lastMatches =
    Boolean(
      curTurns[lastIdx]?.id &&
        compTurns[lastIdx]?.id &&
        curTurns[lastIdx].id === compTurns[lastIdx].id,
    ) ||
    ((curTurns[lastIdx]?.user || '') === (compTurns[lastIdx]?.user || '') &&
      (curTurns[lastIdx]?.assistant || '') === (compTurns[lastIdx]?.assistant || ''));

  return firstMatches && lastMatches ? activeId : null;
}

/**
 * Re-index all turn-referenced metadata inside MemoryManagerConfig when a turn at
 * `deletedIndex` is removed, preventing stale turn pointers or hidden deleted history.
 */
export function reindexMemoryOnTurnDelete(
  memory: MemoryManagerConfig,
  deletedIndex: number,
  nextTurnCount: number,
): MemoryManagerConfig {
  const safeCount = Math.max(0, nextTurnCount);

  // 1. Lorebook / Memory entries: remove unpinned entries extracted strictly from the deleted turn,
  // detach turnIndex on pinned entries from that turn, and shift higher indices down by 1.
  const nextEntries = (memory.entries || []).reduce<MemoryManagerConfig['entries']>(
    (acc, entry) => {
      if (typeof entry.turnIndex !== 'number') {
        acc.push(entry);
        return acc;
      }
      if (entry.turnIndex === deletedIndex) {
        if (entry.pinned) {
          acc.push({
            ...entry,
            turnIndex: undefined,
          });
        }
        return acc;
      }
      if (entry.turnIndex > deletedIndex) {
        acc.push({
          ...entry,
          turnIndex: entry.turnIndex - 1,
        });
        return acc;
      }
      acc.push(entry);
      return acc;
    },
    [],
  );

  // 2. Character states: shift lastTurnIndex > deletedIndex down by 1, clamp === deletedIndex
  const nextCharStates = (memory.characterStates || []).map((cs) => {
    if (typeof cs.lastTurnIndex !== 'number') return cs;
    if (safeCount === 0) {
      return { ...cs, lastTurnIndex: undefined };
    }
    if (cs.lastTurnIndex > deletedIndex) {
      return { ...cs, lastTurnIndex: cs.lastTurnIndex - 1 };
    }
    if (cs.lastTurnIndex === deletedIndex) {
      return {
        ...cs,
        lastTurnIndex: deletedIndex > 0 ? Math.min(deletedIndex - 1, safeCount - 1) : undefined,
      };
    }
    return cs;
  });

  // 3. Story clock lastTurnIndex
  let nextStoryClock = memory.storyClock;
  if (nextStoryClock && typeof nextStoryClock.lastTurnIndex === 'number') {
    const prevIdx = nextStoryClock.lastTurnIndex;
    let adjustedIdx: number | undefined = prevIdx;
    if (safeCount === 0) {
      adjustedIdx = undefined;
    } else if (prevIdx > deletedIndex) {
      adjustedIdx = prevIdx - 1;
    } else if (prevIdx === deletedIndex) {
      adjustedIdx = deletedIndex > 0 ? Math.min(deletedIndex - 1, safeCount - 1) : undefined;
    }
    if (adjustedIdx !== prevIdx) {
      nextStoryClock = {
        ...nextStoryClock,
        lastTurnIndex: adjustedIdx,
      };
    }
  }

  // 4. Rolling summary: keep summarizedUpToTurn strictly aligned and clear stale summary when empty
  const prevRolling = memory.rollingSummary || {
    content: '',
    summarizedUpToTurn: 0,
    updatedAt: 0,
  };
  let nextRolling = prevRolling;
  if (safeCount === 0) {
    if (prevRolling.content || prevRolling.summarizedUpToTurn > 0) {
      nextRolling = {
        content: '',
        summarizedUpToTurn: 0,
        updatedAt: Date.now(),
      };
    }
  } else if (prevRolling.summarizedUpToTurn > 0) {
    let nextUpTo = prevRolling.summarizedUpToTurn;
    if (deletedIndex < prevRolling.summarizedUpToTurn) {
      nextUpTo = Math.max(0, prevRolling.summarizedUpToTurn - 1);
    }
    nextUpTo = Math.min(nextUpTo, safeCount);
    if (nextUpTo !== prevRolling.summarizedUpToTurn) {
      nextRolling = {
        content: nextUpTo === 0 ? '' : prevRolling.content,
        summarizedUpToTurn: nextUpTo,
        updatedAt: Date.now(),
      };
    }
  }

  // 5. Hierarchical Rolling Journal & Working Scratchpad: roll back cleanly if deleted turn falls inside summarized range
  const rolledJournal = rollbackHierarchicalJournalToPage(
    memory,
    Math.min(safeCount, deletedIndex),
  );
  const safePadAtCount =
    safeCount === 0
      ? rolledJournal.workingScratchpad
      : memory.workingScratchpadByPage?.[safeCount] ||
        rolledJournal.workingScratchpad;
  const deletedPageNum = deletedIndex + 1;
  const nextLongTermShards = Array.isArray(memory.longTermShards)
    ? safeCount === 0
      ? []
      : memory.longTermShards
          .filter((s) => s.pageNumber !== deletedPageNum && s.pageNumber <= safeCount + 1)
          .map((s) =>
            s.pageNumber > deletedPageNum
              ? { ...s, pageNumber: s.pageNumber - 1 }
              : s,
          )
    : undefined;
  const nextNpcDossiers = Array.isArray(memory.npcDossiers)
    ? safeCount === 0
      ? []
      : reindexNpcDossiersOnPageDelete(memory.npcDossiers, deletedPageNum)
    : undefined;

  return {
    ...memory,
    entries: nextEntries,
    characterStates: nextCharStates,
    storyClock: nextStoryClock,
    rollingSummary: nextRolling,
    workingScratchpad: safePadAtCount,
    workingScratchpadByPage: rolledJournal.workingScratchpadByPage,
    microSummaries: rolledJournal.microSummaries,
    macroSummaries: rolledJournal.macroSummaries,
    journalLastSummarizedPage: rolledJournal.journalLastSummarizedPage,
    ...(nextLongTermShards ? { longTermShards: nextLongTermShards } : {}),
    ...(nextNpcDossiers ? { npcDossiers: nextNpcDossiers } : {}),
  };
}

/**
 * Re-index the in-memory `turnPreClockRef` map when a turn at `deletedIndex` is removed.
 */
export function reindexPreClockMapOnDelete(
  map: Map<number, StoryClockState>,
  deletedIndex: number,
): void {
  if (!map || map.size === 0) return;
  const entries = Array.from(map.entries());
  map.clear();
  for (const [key, val] of entries) {
    if (key === deletedIndex) continue;
    if (key > deletedIndex) {
      map.set(key - 1, val);
    } else {
      map.set(key, val);
    }
  }
}

/**
 * Pure, atomic deletion of a turn/page at `turnIndex` from `ArkState`.
 * Removes the turn cleanly, syncs companionStories & companionMemories, re-indexes
 * memory/clock/rollingSummary, and computes the exact non-drifting `currentPage`.
 */
export function deleteTurnFromState(
  state: ArkState,
  turnIndex: number,
  explicitCompKey?: string | null,
): {
  nextState: ArkState;
  deletedTurn: Turn | null;
  nextPage: number;
} {
  if (
    !Array.isArray(state.turns) ||
    turnIndex < 0 ||
    turnIndex >= state.turns.length
  ) {
    return {
      nextState: state,
      deletedTurn: null,
      nextPage: clampPageIndex(state.currentPage, state.turns?.length || 0),
    };
  }

  const deletedTurn = state.turns[turnIndex] || null;
  const nextTurns = ensureUniqueTurnIds(
    state.turns.filter((_, i) => i !== turnIndex),
  );

  // Compute exact non-drifting page index
  let nextPage = 0;
  if (nextTurns.length > 0) {
    if (turnIndex < state.currentPage) {
      nextPage = clampPageIndex(state.currentPage - 1, nextTurns.length);
    } else {
      nextPage = clampPageIndex(state.currentPage, nextTurns.length);
    }
  }

  const nextMemory = reindexMemoryOnTurnDelete(
    state.memory,
    turnIndex,
    nextTurns.length,
  );

  const compKey =
    explicitCompKey !== undefined
      ? explicitCompKey
      : resolveActiveStoryCompanionKey(state);

  let nextCompanionStories = state.companionStories || {};
  if (compKey) {
    nextCompanionStories = {
      ...nextCompanionStories,
      [compKey]: nextTurns,
    };
  } else if (deletedTurn?.id && state.activeCompanionId) {
    // Extra safety: if activeCompanionId's cached story still holds the exact deleted turn ID, prune it too
    const cached = nextCompanionStories[state.activeCompanionId];
    if (Array.isArray(cached) && cached.some((t) => t.id === deletedTurn.id)) {
      nextCompanionStories = {
        ...nextCompanionStories,
        [state.activeCompanionId]: cached.filter((t) => t.id !== deletedTurn.id),
      };
    }
  }

  const nextCompanionMemories = compKey
    ? {
        ...(state.companionMemories || {}),
        [compKey]: nextMemory,
      }
    : state.companionMemories || {};

  const nextState: ArkState = {
    ...state,
    turns: nextTurns,
    currentPage: nextPage,
    memory: nextMemory,
    companionStories: nextCompanionStories,
    companionMemories: nextCompanionMemories,
  };

  return {
    nextState,
    deletedTurn,
    nextPage,
  };
}

/**
 * Remove all pre-turn StoryClock entries at or after `cutIndex` when truncating a branch.
 */
export function truncatePreClockMapFromIndex(
  map: Map<number, StoryClockState>,
  cutIndex: number,
): void {
  if (!map || map.size === 0) return;
  for (const key of Array.from(map.keys())) {
    if (key >= cutIndex) {
      map.delete(key);
    }
  }
}

/**
 * Restore StoryClock cleanly to the end of the last surviving turn (`remainingTurns[remainingTurns.length - 1]`).
 */
export function restoreStoryClockForTruncatedTurns(
  prevClock: StoryClockState | undefined,
  remainingTurns: Turn[],
  preCutClock?: StoryClockState | null,
  worldHint?: string,
): StoryClockState {
  const baseOpts = {
    enabled: prevClock?.enabled,
    autoAdvance: prevClock?.autoAdvance,
  };
  if (remainingTurns.length === 0) {
    return createDefaultStoryClock(baseOpts);
  }

  const lastIdx = remainingTurns.length - 1;
  const lastTurn = remainingTurns[lastIdx];

  // 1. Exact pre-turn clock snapshot recorded right before the cut turn ran (= end of page N-1)
  if (preCutClock && preCutClock.initialized) {
    return {
      ...normalizeStoryClock(preCutClock),
      enabled: prevClock?.enabled ?? preCutClock.enabled,
      autoAdvance: prevClock?.autoAdvance ?? preCutClock.autoAdvance,
      lastTurnIndex: lastIdx,
      lastDeltaMinutes: 0,
      lastAdvanceReason: `Khôi phục mốc Trang ${lastIdx + 1}`,
      updatedAt: Date.now(),
    };
  }

  // 2. Parse storyClockSnapshot saved on the last surviving turn (or walk backward to the latest turn with a snapshot)
  for (let i = lastIdx; i >= 0; i--) {
    const snap = (remainingTurns[i]?.storyClockSnapshot || '').trim();
    if (!snap) continue;
    const baseClock = normalizeStoryClock(prevClock);
    const parsed = extractExplicitDateTimeFromText(snap, true);
    if (
      parsed &&
      (typeof parsed.year === 'number' ||
        typeof parsed.month === 'number' ||
        typeof parsed.day === 'number' ||
        typeof parsed.hour === 'number' ||
        typeof parsed.minute === 'number')
    ) {
      return {
        ...baseClock,
        enabled: prevClock?.enabled ?? baseClock.enabled,
        autoAdvance: prevClock?.autoAdvance ?? baseClock.autoAdvance,
        initialized: true,
        year: parsed.year ?? baseClock.year,
        month: parsed.month ?? baseClock.month,
        day: parsed.day ?? baseClock.day,
        hour: parsed.hour ?? baseClock.hour,
        minute: parsed.minute ?? baseClock.minute,
        lastTurnIndex: lastIdx,
        lastDeltaMinutes: 0,
        lastAdvanceReason: `Khôi phục mốc Trang ${lastIdx + 1}`,
        updatedAt: Date.now(),
      };
    }
  }

  // 3. Re-infer chronologically from the surviving turns
  const inferred = inferStoryClockFromLegacyTurns(
    remainingTurns,
    worldHint,
    baseOpts,
  );
  if (inferred.initialized) {
    return {
      ...inferred,
      lastTurnIndex: lastIdx,
      lastDeltaMinutes: 0,
      lastAdvanceReason: `Khôi phục mốc Trang ${lastIdx + 1}`,
      updatedAt: Date.now(),
    };
  }

  // 4. Fallback: preserve current clock settings with clamped lastTurnIndex
  return {
    ...normalizeStoryClock(prevClock),
    lastTurnIndex: lastIdx,
    updatedAt: Date.now(),
  };
}

/**
 * Roll back MemoryManagerConfig (entries, characterStates, storyClock, rollingSummary)
 * cleanly to the end of page `cutIndex - 1` when truncating from `cutIndex` onward.
 */
export function truncateMemoryFromTurn(
  memory: MemoryManagerConfig,
  cutIndex: number,
  remainingTurns: Turn[],
  preCutClock?: StoryClockState | null,
  worldHint?: string,
): MemoryManagerConfig {
  const safeCount = Math.max(0, remainingTurns.length);

  // 1. Drop all memory entries extracted from page N onward (turnIndex >= cutIndex)
  const nextEntries = (memory.entries || []).filter((entry) => {
    if (typeof entry.turnIndex !== 'number') return true;
    return entry.turnIndex < cutIndex;
  });

  // 2. Clamp character states: remove states that only ever appeared at/after cutIndex or clamp lastTurnIndex
  const nextCharStates = (memory.characterStates || []).map((cs) => {
    if (typeof cs.lastTurnIndex !== 'number') return cs;
    if (safeCount === 0) {
      return { ...cs, lastTurnIndex: undefined };
    }
    if (cs.lastTurnIndex >= cutIndex) {
      return {
        ...cs,
        lastTurnIndex: cutIndex > 0 ? Math.min(cutIndex - 1, safeCount - 1) : undefined,
      };
    }
    return cs;
  });

  // 3. Restore Story Clock back to the end of page N-1
  const nextStoryClock = restoreStoryClockForTruncatedTurns(
    memory.storyClock,
    remainingTurns,
    preCutClock,
    worldHint,
  );

  // 4. Rolling summary: if it already summarized pages >= cutIndex, clear stale future-branch summary
  const prevRolling = memory.rollingSummary || {
    content: '',
    summarizedUpToTurn: 0,
    updatedAt: 0,
  };
  let nextRolling = prevRolling;
  if (safeCount === 0 || prevRolling.summarizedUpToTurn > safeCount) {
    nextRolling = {
      content: '',
      summarizedUpToTurn: 0,
      updatedAt: Date.now(),
    };
  }

  // 5. Hierarchical Rolling Journal, Working Scratchpad, Auto Memory Books, Long-Term Shards & Dynamic NPC Dossiers rollback to page N-1 (`safeCount`)
  const rolledJournal = rollbackHierarchicalJournalToPage(memory, safeCount);
  const nextMemoryBooks = Array.isArray(memory.memoryBooks)
    ? memory.memoryBooks.filter(
        (b) => typeof b.turnIndex !== 'number' || b.turnIndex < safeCount,
      )
    : undefined;
  const nextMemoryBooksLastTurn =
    typeof memory.memoryBooksLastTurn === 'number'
      ? Math.min(memory.memoryBooksLastTurn, safeCount)
      : undefined;
  const nextCoreJournal =
    memory.coreJournal && (memory.coreJournal.lastUpdatedTurn || 0) > safeCount
      ? {
          ...memory.coreJournal,
          lastUpdatedTurn: safeCount,
          updatedAt: Date.now(),
        }
      : memory.coreJournal;
  const nextLongTermShards = Array.isArray(memory.longTermShards)
    ? memory.longTermShards.filter((s) => s.pageNumber <= safeCount)
    : undefined;
  const nextNpcDossiers = Array.isArray(memory.npcDossiers)
    ? rollbackNpcDossiersToPage(memory.npcDossiers, safeCount)
    : undefined;

  return {
    ...memory,
    entries: nextEntries,
    characterStates: nextCharStates,
    storyClock: nextStoryClock,
    rollingSummary: nextRolling,
    ...(nextCoreJournal ? { coreJournal: nextCoreJournal } : {}),
    ...(nextMemoryBooks ? { memoryBooks: nextMemoryBooks } : {}),
    ...(typeof nextMemoryBooksLastTurn === 'number'
      ? { memoryBooksLastTurn: nextMemoryBooksLastTurn }
      : {}),
    workingScratchpad: rolledJournal.workingScratchpad,
    workingScratchpadByPage: rolledJournal.workingScratchpadByPage,
    microSummaries: rolledJournal.microSummaries,
    macroSummaries: rolledJournal.macroSummaries,
    journalLastSummarizedPage: rolledJournal.journalLastSummarizedPage,
    ...(nextLongTermShards ? { longTermShards: nextLongTermShards } : {}),
    ...(nextNpcDossiers ? { npcDossiers: nextNpcDossiers } : {}),
  };
}

function hasValidMvuSnapshot(snap: unknown): snap is MvuSnapshot {
  return Boolean(snap && typeof snap === 'object' && Object.keys(snap as object).length > 0);
}

function extractTurnMvuSnapshot(turn?: Turn | null): MvuSnapshot | null {
  if (!turn) return null;
  if (hasValidMvuSnapshot(turn.mvuState)) {
    return turn.mvuState;
  }
  const fromRaw = turn.rawAssistant
    ? extractMvuStateFromText(turn.rawAssistant)
    : null;
  if (hasValidMvuSnapshot(fromRaw)) return fromRaw;
  const fromAssistant = turn.assistant
    ? extractMvuStateFromText(turn.assistant)
    : null;
  if (hasValidMvuSnapshot(fromAssistant)) return fromAssistant;
  return null;
}

/**
 * Resolves the surviving MVU snapshot for page `turnIndex` before truncation/clearing `rawAssistant`:
 * 1. Explicit valid `patch.mvuState` or `<mvu_state>` inside `patch.assistant`.
 * 2. Existing snapshot on `allTurns[turnIndex]` (from `mvuState`, `rawAssistant`, or `assistant`).
 * 3. Nearest preceding turn `turnIndex - 1 .. 0` that has a valid MVU snapshot.
 * 4. Nearest downstream turn `turnIndex + 1 .. end` (fallback so a save that already had MVU never loses it completely).
 */
function resolvePreservedMvuForTruncatedTurn(
  allTurns: Turn[],
  turnIndex: number,
  patch?: Partial<Turn>,
): MvuSnapshot | undefined {
  if (patch && hasValidMvuSnapshot(patch.mvuState)) {
    return patch.mvuState;
  }
  if (patch && typeof patch.assistant === 'string' && patch.assistant.trim()) {
    let prevSnap: MvuSnapshot | null = null;
    for (let i = turnIndex - 1; i >= 0; i -= 1) {
      const candidate = extractTurnMvuSnapshot(allTurns[i]);
      if (candidate) {
        prevSnap = candidate;
        break;
      }
    }
    const fromPatchedAssistant = extractMvuStateFromText(patch.assistant, {
      previousMvu: prevSnap,
      userText: allTurns[turnIndex]?.user,
      allowTraitOverride: true,
    });
    if (hasValidMvuSnapshot(fromPatchedAssistant)) {
      if (fromPatchedAssistant.eidolonVrmmo?.modeVariant === 'xianxia_vrmmo') {
        return {
          ...fromPatchedAssistant,
          eidolonVrmmo: {
            ...fromPatchedAssistant.eidolonVrmmo,
            traitsManualEditAt: Date.now(),
          },
        };
      }
      return fromPatchedAssistant;
    }
  }
  const currentSnap = extractTurnMvuSnapshot(allTurns[turnIndex]);
  if (currentSnap) return currentSnap;

  for (let i = turnIndex - 1; i >= 0; i -= 1) {
    const prevSnap = extractTurnMvuSnapshot(allTurns[i]);
    if (prevSnap) return prevSnap;
  }

  for (let i = turnIndex + 1; i < allTurns.length; i += 1) {
    const futureSnap = extractTurnMvuSnapshot(allTurns[i]);
    if (futureSnap) return futureSnap;
  }

  return undefined;
}

/**
 * Atomic branch-truncate / rollback from `cutIndex` (page N) through the end of the story.
 * - Deletes turn `cutIndex` and ALL subsequent turns (`cutIndex .. turns.length - 1`).
 * - Moves `currentPage` to `cutIndex - 1` (page N-1), or `0` (page 1) if deleting from page 1.
 * - Rolls back StoryClock, Memory entries, Rolling Summary, and keeps MVU aligned with page N-1.
 */
export function truncateTurnsFromState(
  state: ArkState,
  cutIndex: number,
  explicitCompKey?: string | null,
  preCutClock?: StoryClockState | null,
): {
  nextState: ArkState;
  removedCount: number;
  nextPage: number;
} {
  if (
    !Array.isArray(state.turns) ||
    cutIndex < 0 ||
    cutIndex >= state.turns.length
  ) {
    return {
      nextState: state,
      removedCount: 0,
      nextPage: clampPageIndex(state.currentPage, state.turns?.length || 0),
    };
  }

  const removedCount = state.turns.length - cutIndex;
  const slicedTurns = state.turns.slice(0, cutIndex);
  if (slicedTurns.length > 0) {
    const lastSurvivingIdx = slicedTurns.length - 1;
    const hasAnySurvivingMvu = slicedTurns.some((t) =>
      Boolean(extractTurnMvuSnapshot(t)),
    );
    const preservedMvu = hasAnySurvivingMvu
      ? extractTurnMvuSnapshot(slicedTurns[lastSurvivingIdx])
      : resolvePreservedMvuForTruncatedTurn(state.turns, lastSurvivingIdx);
    if (preservedMvu && !hasValidMvuSnapshot(slicedTurns[lastSurvivingIdx].mvuState)) {
      slicedTurns[lastSurvivingIdx] = {
        ...slicedTurns[lastSurvivingIdx],
        mvuState: preservedMvu,
      };
    }
  }
  const nextTurns = ensureUniqueTurnIds(slicedTurns);
  const nextPage = nextTurns.length > 0 ? nextTurns.length - 1 : 0;

  const worldHint = [
    state.world?.name,
    state.world?.genreLabel,
    state.world?.setting,
  ]
    .filter(Boolean)
    .join(' ');

  const nextMemory = truncateMemoryFromTurn(
    state.memory,
    cutIndex,
    nextTurns,
    preCutClock,
    worldHint,
  );

  const compKey =
    explicitCompKey !== undefined
      ? explicitCompKey
      : resolveActiveStoryCompanionKey(state);

  let nextCompanionStories = state.companionStories || {};
  if (compKey) {
    nextCompanionStories = {
      ...nextCompanionStories,
      [compKey]: nextTurns,
    };
  } else if (state.activeCompanionId && state.turns[cutIndex]?.id) {
    const cached = nextCompanionStories[state.activeCompanionId];
    if (Array.isArray(cached)) {
      const matchIdx = cached.findIndex((t) => t.id === state.turns[cutIndex].id);
      if (matchIdx !== -1) {
        nextCompanionStories = {
          ...nextCompanionStories,
          [state.activeCompanionId]: cached.slice(0, matchIdx),
        };
      }
    }
  }

  const nextCompanionMemories = compKey
    ? {
        ...(state.companionMemories || {}),
        [compKey]: nextMemory,
      }
    : state.companionMemories || {};

  const nextState: ArkState = {
    ...state,
    turns: nextTurns,
    currentPage: nextPage,
    memory: nextMemory,
    companionStories: nextCompanionStories,
    companionMemories: nextCompanionMemories,
  };

  return {
    nextState,
    removedCount,
    nextPage,
  };
}

/**
 * Atomic edit + branch-truncate from `turnIndex + 1` through the end of the story.
 * - Updates turn at `turnIndex` with `patch` (clearing stale `rawAssistant` when `assistant` changes).
 * - Deletes ALL downstream turns (`turnIndex + 1 .. turns.length - 1`) so `turnIndex` becomes the final page.
 * - Sets `currentPage` strictly to `turnIndex`.
 * - Rolls back downstream Memory entries, Character states, StoryClock, Rolling Summary,
 *   and synchronizes `companionStories` / `companionMemories`.
 */
export function updateTurnAndTruncateAfterInState(
  state: ArkState,
  turnIndex: number,
  patch: Partial<Turn>,
  explicitCompKey?: string | null,
  preCutClock?: StoryClockState | null,
): {
  nextState: ArkState;
  removedCount: number;
  nextPage: number;
} {
  if (
    !Array.isArray(state.turns) ||
    turnIndex < 0 ||
    turnIndex >= state.turns.length
  ) {
    return {
      nextState: state,
      removedCount: 0,
      nextPage: clampPageIndex(state.currentPage, state.turns?.length || 0),
    };
  }

  const cutIndex = turnIndex + 1;
  const removedCount = Math.max(0, state.turns.length - cutIndex);
  // IMPORTANT: Extract & preserve MVU snapshot BEFORE clearing `rawAssistant` or slicing downstream turns.
  const preservedMvu = resolvePreservedMvuForTruncatedTurn(
    state.turns,
    turnIndex,
    patch,
  );
  const sanitizedPatch: Partial<Turn> = { ...patch };
  if (
    Object.prototype.hasOwnProperty.call(sanitizedPatch, 'mvuState') &&
    !hasValidMvuSnapshot(sanitizedPatch.mvuState)
  ) {
    delete sanitizedPatch.mvuState;
  }

  const editedTurn: Turn = {
    ...state.turns[turnIndex],
    ...sanitizedPatch,
    ...(Object.prototype.hasOwnProperty.call(sanitizedPatch, 'assistant')
      ? { rawAssistant: undefined }
      : {}),
    ...(preservedMvu ? { mvuState: preservedMvu } : {}),
  };

  const nextTurns = ensureUniqueTurnIds([
    ...state.turns.slice(0, turnIndex),
    editedTurn,
  ]);
  const nextPage = nextTurns.length - 1;

  const worldHint = [
    state.world?.name,
    state.world?.genreLabel,
    state.world?.setting,
  ]
    .filter(Boolean)
    .join(' ');

  const nextMemory =
    removedCount > 0
      ? truncateMemoryFromTurn(
          state.memory,
          cutIndex,
          nextTurns,
          preCutClock,
          worldHint,
        )
      : state.memory;

  const compKey =
    explicitCompKey !== undefined
      ? explicitCompKey
      : resolveActiveStoryCompanionKey(state);

  let nextCompanionStories = state.companionStories || {};
  if (compKey) {
    nextCompanionStories = {
      ...nextCompanionStories,
      [compKey]: nextTurns,
    };
  } else if (state.activeCompanionId && state.turns[turnIndex]?.id) {
    const cached = nextCompanionStories[state.activeCompanionId];
    if (Array.isArray(cached)) {
      const matchIdx = cached.findIndex(
        (t) => t.id === state.turns[turnIndex].id,
      );
      if (matchIdx !== -1) {
        nextCompanionStories = {
          ...nextCompanionStories,
          [state.activeCompanionId]: [
            ...cached.slice(0, matchIdx),
            editedTurn,
          ],
        };
      }
    }
  }

  const nextCompanionMemories = compKey
    ? {
        ...(state.companionMemories || {}),
        [compKey]: nextMemory,
      }
    : state.companionMemories || {};

  const nextState: ArkState = {
    ...state,
    turns: nextTurns,
    currentPage: nextPage,
    memory: nextMemory,
    companionStories: nextCompanionStories,
    companionMemories: nextCompanionMemories,
  };

  return {
    nextState,
    removedCount,
    nextPage,
  };
}

