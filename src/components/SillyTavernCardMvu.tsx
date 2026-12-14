import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Backpack,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Code2,
  Coins,
  Compass,
  Database,
  Edit3,
  Heart,
  Layers,
  MapPin,
  Plus,
  RefreshCw,
  Save,
  Search,
  Send,
  Shield,
  Sparkles,
  Target,
  Trash2,
  UserRound,
  Users,
  X,
  Zap,
} from 'lucide-react';
import type {
  MvuInventoryItem,
  MvuObjectiveItem,
  MvuRelationItem,
  MvuSnapshot,
  MvuTechniqueItem,
  PlayerInfo,
  Turn,
  WorldInfo,
  WorldLorebookEntry,
} from '../types/ark';
import {
  applyCardCurrencyOverride,
  extractCardDynamicSummary,
  extractMvuStateFromText,
  formatCardCurrencyAmount,
  getMvuVitalPercent,
  isCardHiddenTechnicalKey,
  mergeDynamicStatData,
  mergeMvuSnapshotPreservingHistory,
  parseCardCurrencyNumber,
} from '../utils/mvuState';

export interface SillyTavernCardMvuProps {
  snapshot: MvuSnapshot | null;
  cardVars?: Record<string, unknown> | null;
  world?: WorldInfo;
  lorebook?: WorldLorebookEntry[];
  player?: PlayerInfo;
  mcName: string;
  mcAvatarData?: string;
  storyDateLabel?: string;
  turns?: Turn[];
  currentPageIndex: number;
  sourcePageIndex: number | null;
  isLiveStream?: boolean;
  onClose: () => void;
  onInjectAction?: (prompt: string) => void;
  onUpdateSnapshot?: (next: MvuSnapshot) => void;
}

type CardMvuTabId = 'overview' | 'stats' | 'assets' | 'world';

const CARD_VAR_STORAGE_KEYS = [
  'ark_tavern_helper_vars_v1',
  'ark_st_tavern_vars_v1',
  'tavern_helper_vars',
  'st_tavern_helper_vars',
];

function readLocalCardVariables(): Record<string, unknown> {
  if (typeof window === 'undefined' || !window.localStorage) return {};
  const merged: Record<string, unknown> = {};
  for (const key of CARD_VAR_STORAGE_KEYS) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
          if (k && k !== '__proto__' && v !== undefined) {
            merged[k] = v;
          }
        }
      }
    } catch {
      // Ignore malformed storage entries
    }
  }
  return merged;
}

function isPlainRecord(val: unknown): val is Record<string, unknown> {
  return Boolean(val && typeof val === 'object' && !Array.isArray(val));
}

function isCurrentMaxObject(
  val: unknown,
): val is { current: number; max: number; label?: string } {
  if (!isPlainRecord(val)) return false;
  const cur = Number(val.current);
  const max = Number(val.max);
  if (!Number.isFinite(cur) || !Number.isFinite(max) || max <= 0) return false;
  const keys = Object.keys(val);
  return (
    keys.length <= 4 &&
    keys.every((k) => ['current', 'max', 'label', 'unit', 'note'].includes(k))
  );
}

function formatKeyLabel(key: string): string {
  const trimmed = key.trim();
  if (!trimmed) return 'Trường dữ liệu';
  if (/[\u00C0-\u024F\u1E00-\u1EFF\u4E00-\u9FFF]/.test(trimmed)) {
    return trimmed.replace(/_/g, ' ');
  }
  return trimmed
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function formatScalarPreview(val: unknown): string {
  if (val === null || val === undefined) return '—';
  if (typeof val === 'boolean') return val ? 'Có' : 'Không';
  if (typeof val === 'number') {
    return Number.isInteger(val) ? val.toLocaleString('vi-VN') : String(val);
  }
  if (typeof val === 'string') return val.trim() || '—';
  if (isCurrentMaxObject(val)) {
    return `${val.current} / ${val.max}${val.label ? ` · ${val.label}` : ''}`;
  }
  if (isPlainRecord(val)) {
    const rawAmount = val.amount ?? val.value ?? val.count;
    const rawUnit = val.unit ?? val.currency ?? val.label;
    if (
      (typeof rawAmount === 'number' || typeof rawAmount === 'string') &&
      typeof rawUnit === 'string' &&
      rawUnit.trim() &&
      Object.keys(val).length <= 3
    ) {
      const formattedAmount =
        typeof rawAmount === 'number' && Number.isInteger(rawAmount)
          ? rawAmount.toLocaleString('vi-VN')
          : String(rawAmount);
      return `${formattedAmount} ${rawUnit.trim()}`;
    }
    const visibleKeys = Object.keys(val).filter((k) => !isCardHiddenTechnicalKey(k));
    return `${visibleKeys.length} trường`;
  }
  if (Array.isArray(val)) {
    return `${val.length} mục`;
  }
  return String(val);
}

function parseSmartInputValue(raw: string): unknown {
  const trimmed = raw.trim();
  if (trimmed === '') return '';
  if (trimmed === 'true') return true;
  if (trimmed === 'false') return false;
  if (trimmed === 'null') return null;
  if (/^-?\d+(?:\.\d+)?$/.test(trimmed)) {
    const n = Number(trimmed);
    if (Number.isFinite(n)) return n;
  }
  if (
    (trimmed.startsWith('{') && trimmed.endsWith('}')) ||
    (trimmed.startsWith('[') && trimmed.endsWith(']'))
  ) {
    try {
      return JSON.parse(trimmed);
    } catch {
      return raw;
    }
  }
  return raw;
}

function setValueAtPath(
  root: Record<string, unknown>,
  path: string[],
  nextVal: unknown,
): Record<string, unknown> {
  if (path.length === 0) return root;
  const clone: Record<string, unknown> = { ...root };
  const [head, ...rest] = path;
  if (rest.length === 0) {
    clone[head] = nextVal;
    return clone;
  }
  const existing = clone[head];
  const child = isPlainRecord(existing) ? existing : {};
  clone[head] = setValueAtPath(child, rest, nextVal);
  return clone;
}

function deleteValueAtPath(
  root: Record<string, unknown>,
  path: string[],
): Record<string, unknown> {
  if (path.length === 0) return root;
  const clone: Record<string, unknown> = { ...root };
  const [head, ...rest] = path;
  if (rest.length === 0) {
    delete clone[head];
    return clone;
  }
  const existing = clone[head];
  if (isPlainRecord(existing)) {
    const updated = deleteValueAtPath(existing, rest);
    if (Object.keys(updated).length === 0) {
      delete clone[head];
    } else {
      clone[head] = updated;
    }
  }
  return clone;
}

function matchesSearchQuery(key: string, val: unknown, q: string): boolean {
  if (isCardHiddenTechnicalKey(key)) return false;
  if (!q) return true;
  if (key.toLowerCase().includes(q)) return true;
  if (val === null || val === undefined) return false;
  if (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean') {
    return String(val).toLowerCase().includes(q);
  }
  if (Array.isArray(val)) {
    return val.some((item, idx) => matchesSearchQuery(String(idx), item, q));
  }
  if (isPlainRecord(val)) {
    return Object.entries(val).some(
      ([k, v]) => !isCardHiddenTechnicalKey(k) && matchesSearchQuery(k, v, q),
    );
  }
  return false;
}

function getAffinityColor(affinity?: number): {
  badge: string;
  bar: string;
  label: string;
} {
  const val = typeof affinity === 'number' ? affinity : 0;
  if (val >= 70) {
    return {
      badge: 'text-emerald-200 bg-emerald-500/15 border-emerald-400/30',
      bar: 'bg-gradient-to-r from-emerald-500 to-teal-300',
      label: 'Gắn bó sâu sắc',
    };
  }
  if (val >= 25) {
    return {
      badge: 'text-sky-200 bg-sky-500/15 border-sky-400/30',
      bar: 'bg-gradient-to-r from-sky-500 to-cyan-300',
      label: 'Thiện cảm',
    };
  }
  if (val <= -40) {
    return {
      badge: 'text-rose-200 bg-rose-500/15 border-rose-400/30',
      bar: 'bg-gradient-to-r from-rose-600 to-red-400',
      label: 'Thù địch',
    };
  }
  if (val < 0) {
    return {
      badge: 'text-amber-200 bg-amber-500/15 border-amber-400/30',
      bar: 'bg-gradient-to-r from-amber-600 to-amber-400',
      label: 'Cảnh giác',
    };
  }
  return {
    badge: 'text-slate-200 bg-slate-500/15 border-slate-400/25',
    bar: 'bg-slate-400/75',
    label: 'Trung lập',
  };
}

export function SillyTavernCardMvu({
  snapshot,
  cardVars,
  world,
  lorebook,
  player,
  mcName,
  mcAvatarData,
  storyDateLabel,
  turns,
  currentPageIndex,
  sourcePageIndex,
  isLiveStream,
  onClose,
  onInjectAction,
  onUpdateSnapshot,
}: SillyTavernCardMvuProps) {
  const [activeTab, setActiveTab] = useState<CardMvuTabId>('overview');
  const [selectedStatGroup, setSelectedStatGroup] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [showScenario, setShowScenario] = useState(false);

  // Profile edit mode
  const [editingProfile, setEditingProfile] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [draftTitle, setDraftTitle] = useState('');
  const [draftRealm, setDraftRealm] = useState('');
  const [draftAptitude, setDraftAptitude] = useState('');
  const [draftFaction, setDraftFaction] = useState('');
  const [draftLocation, setDraftLocation] = useState('');
  const [draftTime, setDraftTime] = useState('');
  const [draftCondition, setDraftCondition] = useState('');
  const [draftCurrency, setDraftCurrency] = useState('');
  const [draftReputation, setDraftReputation] = useState('');
  const [draftHpCur, setDraftHpCur] = useState('100');
  const [draftHpMax, setDraftHpMax] = useState('100');
  const [draftQiCur, setDraftQiCur] = useState('100');
  const [draftQiMax, setDraftQiMax] = useState('100');

  // Quick balance editor state
  const [editingQuickBalance, setEditingQuickBalance] = useState(false);
  const [quickBalanceInput, setQuickBalanceInput] = useState('');
  const [quickBalanceUnit, setQuickBalanceUnit] = useState('NDT');

  // Dynamic statData editor states
  const [editingStatPath, setEditingStatPath] = useState<string | null>(null);
  const [editingStatValue, setEditingStatValue] = useState('');
  const [showAddVarForm, setShowAddVarForm] = useState(false);
  const [newVarGroup, setNewVarGroup] = useState('');
  const [newVarKey, setNewVarKey] = useState('');
  const [newVarVal, setNewVarVal] = useState('');
  const [rawJsonMode, setRawJsonMode] = useState(false);
  const [rawJsonDraft, setRawJsonDraft] = useState('');
  const [rawJsonError, setRawJsonError] = useState<string | null>(null);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  // Quick-add states for Skills, Inventory, Relations, Objectives
  const [addingSkill, setAddingSkill] = useState(false);
  const [skillName, setSkillName] = useState('');
  const [skillCategory, setSkillCategory] = useState('');
  const [skillTier, setSkillTier] = useState('');
  const [skillDesc, setSkillDesc] = useState('');

  const [addingItem, setAddingItem] = useState(false);
  const [itemName, setItemName] = useState('');
  const [itemCategory, setItemCategory] = useState('');
  const [itemQty, setItemQty] = useState('1');
  const [itemNote, setItemNote] = useState('');

  const [addingRelation, setAddingRelation] = useState(false);
  const [relName, setRelName] = useState('');
  const [relKind, setRelKind] = useState('');
  const [relFaction, setRelFaction] = useState('');
  const [relAttitude, setRelAttitude] = useState('Trung lập');
  const [relAffinity, setRelAffinity] = useState('10');
  const [relNote, setRelNote] = useState('');

  const [addingObjective, setAddingObjective] = useState(false);
  const [objTitle, setObjTitle] = useState('');
  const [objProgress, setObjProgress] = useState('');

  // Auto-clean view of snapshot (strictly ignore any leaked showbiz field)
  const cardMeta = world?.characterCard;
  const cardName =
    cardMeta?.cardName?.trim() || world?.name?.trim() || 'SillyTavern Character Card';
  const roleModeLabel =
    cardMeta?.roleMode === 'character'
      ? 'Chế độ Nhân Vật (Roleplay)'
      : 'Chế độ Thế Giới / Simulator';
  const avatarSrc =
    snapshot?.portraitImage ||
    mcAvatarData ||
    player?.avatarData ||
    cardMeta?.avatarDataUrl ||
    '';

  const displayName =
    snapshot?.destiny?.name?.trim() ||
    mcName.trim() ||
    player?.name?.trim() ||
    'Nhân vật chính';

  const localVars = useMemo(() => readLocalCardVariables(), [snapshot, cardVars, currentPageIndex]);
  const isLatestTurnView =
    !Array.isArray(turns) ||
    turns.length === 0 ||
    currentPageIndex >= turns.length - 1;

  // Extract fallback dynamic stat_data directly from the active turn if snapshot lacks statData
  const inferredTurnSnapshot = useMemo(() => {
    if (!Array.isArray(turns) || turns.length === 0) return null;
    const boundedIdx = Math.min(Math.max(0, currentPageIndex), turns.length - 1);
    const turn = turns[boundedIdx];
    const text = [turn?.rawAssistant, turn?.assistant].filter(Boolean).join('\n');
    if (!text.trim()) return null;
    return extractMvuStateFromText(text, {
      flavor: 'sillytavern_card',
      previousMvu: snapshot,
      mcName: displayName,
      cardVars: isLatestTurnView ? cardVars : undefined,
    });
  }, [turns, currentPageIndex, snapshot, displayName, isLatestTurnView, cardVars]);

  const effectiveSnapshot: MvuSnapshot = useMemo(() => {
    const base: MvuSnapshot = snapshot
      ? { ...snapshot }
      : inferredTurnSnapshot
        ? { ...inferredTurnSnapshot }
        : {
            destiny: {
              name: displayName,
              title: player?.role || '',
              realm: '',
              aptitude: '',
              fortune: storyDateLabel || '',
              location: String(world?.region || ''),
            },
            techniques: [],
            inventory: [],
            relations: [],
          };
    delete base.showbiz;
    return base;
  }, [snapshot, inferredTurnSnapshot, displayName, player?.role, storyDateLabel, world?.region]);

  const combinedStatData = useMemo(() => {
    const fromSnap = effectiveSnapshot.statData || null;
    const fromTurn = inferredTurnSnapshot?.statData || null;
    const fromCardVars =
      isLatestTurnView && cardVars && Object.keys(cardVars).length > 0
        ? cardVars
        : null;
    const fromLocal =
      isLatestTurnView && Object.keys(localVars).length > 0 ? localVars : null;
    return (
      mergeDynamicStatData(
        mergeDynamicStatData(
          mergeDynamicStatData(fromLocal, fromTurn),
          fromSnap,
        ),
        fromCardVars,
      ) || {}
    );
  }, [
    effectiveSnapshot.statData,
    inferredTurnSnapshot?.statData,
    isLatestTurnView,
    cardVars,
    localVars,
  ]);

  const cardDynamicSummary = useMemo(
    () => extractCardDynamicSummary(effectiveSnapshot, combinedStatData),
    [effectiveSnapshot, combinedStatData],
  );

  const statEntries = useMemo(
    () =>
      Object.entries(combinedStatData).filter(
        ([k]) => !isCardHiddenTechnicalKey(k),
      ),
    [combinedStatData],
  );

  // Count total leaf variables inside stat_data (excluding hidden technical keys)
  const totalStatCount = useMemo(() => {
    const countLeaves = (v: unknown, depth = 0): number => {
      if (depth > 8) return 1;
      if (isCurrentMaxObject(v)) return 1;
      if (Array.isArray(v)) return Math.max(1, v.length);
      if (isPlainRecord(v)) {
        const entries = Object.entries(v).filter(([k]) => !isCardHiddenTechnicalKey(k));
        if (entries.length === 0) return 0;
        return entries.reduce<number>(
          (sum, [, child]) => sum + countLeaves(child, depth + 1),
          0,
        );
      }
      return 1;
    };
    return statEntries.reduce<number>((sum, [, v]) => sum + countLeaves(v), 0);
  }, [statEntries]);

  // Split top-level statData into scalar/bar highlights and structured sections
  const { scalarHighlights, sectionGroups } = useMemo(() => {
    const scalars: Array<[string, unknown]> = [];
    const groups: Array<[string, Record<string, unknown>]> = [];
    for (const [k, v] of statEntries) {
      if (isPlainRecord(v) && !isCurrentMaxObject(v)) {
        groups.push([k, v]);
      } else {
        scalars.push([k, v]);
      }
    }
    return { scalarHighlights: scalars, sectionGroups: groups };
  }, [statEntries]);

  useEffect(() => {
    if (
      selectedStatGroup !== 'all' &&
      selectedStatGroup !== '__scalars__' &&
      !sectionGroups.some(([gk]) => gk === selectedStatGroup)
    ) {
      setSelectedStatGroup('all');
    }
  }, [selectedStatGroup, sectionGroups]);

  useEffect(() => {
    if (!syncNotice) return;
    const t = window.setTimeout(() => setSyncNotice(null), 3200);
    return () => window.clearTimeout(t);
  }, [syncNotice]);

  useEffect(() => {
    if (rawJsonMode) {
      setRawJsonDraft(JSON.stringify(combinedStatData, null, 2));
      setRawJsonError(null);
    }
  }, [rawJsonMode, combinedStatData]);

  const commitSnapshot = (next: MvuSnapshot, notice?: string) => {
    const sanitized: MvuSnapshot = { ...next };
    delete sanitized.showbiz;
    onUpdateSnapshot?.(sanitized);
    if (notice) setSyncNotice(notice);
  };

  const handleOpenProfileEdit = () => {
    const d = effectiveSnapshot.destiny || {};
    const v = effectiveSnapshot.vitals || {};
    setDraftName(d.name || displayName);
    setDraftTitle(d.title || '');
    setDraftRealm(d.realm || '');
    setDraftAptitude(d.aptitude || '');
    setDraftFaction(d.faction || '');
    setDraftLocation(d.location || '');
    setDraftTime(d.fortune || storyDateLabel || '');
    setDraftCondition(v.condition || d.bodyStatus || '');
    setDraftCurrency(v.currency || '');
    setDraftReputation(v.reputation || '');
    setDraftHpCur(String(v.hp?.current ?? 100));
    setDraftHpMax(String(v.hp?.max ?? 100));
    setDraftQiCur(String(v.qi?.current ?? 100));
    setDraftQiMax(String(v.qi?.max ?? 100));
    setEditingProfile(true);
  };

  const handleSaveProfile = () => {
    const hpCur = Math.max(0, Number(draftHpCur) || 0);
    const hpMax = Math.max(1, Number(draftHpMax) || 100);
    const qiCur = Math.max(0, Number(draftQiCur) || 0);
    const qiMax = Math.max(1, Number(draftQiMax) || 100);
    const next: MvuSnapshot = {
      ...effectiveSnapshot,
      destiny: {
        ...effectiveSnapshot.destiny,
        name: draftName.trim() || displayName,
        title: draftTitle.trim(),
        realm: draftRealm.trim(),
        aptitude: draftAptitude.trim(),
        faction: draftFaction.trim() || undefined,
        location: draftLocation.trim(),
        fortune: draftTime.trim(),
        bodyStatus: draftCondition.trim() || undefined,
      },
      vitals: {
        ...effectiveSnapshot.vitals,
        hp: { current: hpCur, max: hpMax },
        qi: { current: qiCur, max: qiMax },
        condition: draftCondition.trim() || undefined,
        currency: draftCurrency.trim() || undefined,
        reputation: draftReputation.trim() || undefined,
      },
    };
    commitSnapshot(next, 'Đã lưu cập nhật hồ sơ nhân vật.');
    setEditingProfile(false);
  };

  const handleResyncFromProse = () => {
    if (!Array.isArray(turns) || turns.length === 0) {
      setSyncNotice('Chưa có lượt truyện nào để đồng bộ.');
      return;
    }
    const maxIdx = Math.min(Math.max(0, currentPageIndex), turns.length - 1);
    let acc: MvuSnapshot | null = null;
    let matchedCount = 0;

    for (let i = 0; i <= maxIdx; i += 1) {
      const turn = turns[i];
      const text = [turn?.rawAssistant, turn?.assistant].filter(Boolean).join('\n');
      const extracted: MvuSnapshot | null = text.trim()
        ? extractMvuStateFromText(text, {
            flavor: 'sillytavern_card',
            previousMvu: acc,
            mcName: displayName,
            cardVars: i === 0 ? turn?.mvuState?.statData : undefined,
          })
        : null;
      if (extracted) {
        matchedCount += 1;
        acc = mergeMvuSnapshotPreservingHistory({
          previousMvu: acc,
          incoming: extracted,
          flavor: 'sillytavern_card',
          mcName: displayName,
        });
      } else if (turn?.mvuState) {
        const cleanTurnSnap: MvuSnapshot = { ...turn.mvuState };
        delete cleanTurnSnap.showbiz;
        acc = mergeMvuSnapshotPreservingHistory({
          previousMvu: acc,
          incoming: cleanTurnSnap,
          flavor: 'sillytavern_card',
          mcName: displayName,
        });
      }
    }

    const latestLocal = readLocalCardVariables();
    if (isLatestTurnView && cardVars && Object.keys(cardVars).length > 0) {
      acc = {
        ...(acc || effectiveSnapshot),
        statData: mergeDynamicStatData(acc?.statData, cardVars),
      };
    } else if (isLatestTurnView && Object.keys(latestLocal).length > 0) {
      acc = {
        ...(acc || effectiveSnapshot),
        statData: mergeDynamicStatData(acc?.statData, latestLocal),
      };
    }

    if (acc) {
      delete acc.showbiz;
      commitSnapshot(
        acc,
        matchedCount > 0
          ? `Đã đồng bộ dữ liệu động từ ${matchedCount} lượt chính văn.`
          : 'Đã đồng bộ lại biến số Card & trạng thái hiện tại.',
      );
    } else {
      setSyncNotice('Chưa tìm thấy thẻ <mvu_state> hay <stat_data> trong chính văn.');
    }
  };

  const handleOpenQuickBalanceEdit = () => {
    const primaryRes = cardDynamicSummary.pinnedResources[0];
    const currentRaw =
      primaryRes?.displayValue || effectiveSnapshot.vitals?.currency || '';
    const parsedNum = parseCardCurrencyNumber(
      primaryRes?.rawValue ?? currentRaw,
    );
    const unitMatch = String(currentRaw).match(
      /(?:NDT|VNĐ|VND|USD|CNY|RMB|EUR|JPY|GBP|tệ|nhân\s*dân\s*tệ|đ|vàng|bạc|linh\s*thạch|credits?|gold|yen|won)/iu,
    );
    setQuickBalanceInput(
      parsedNum !== null ? parsedNum.toLocaleString('vi-VN') : currentRaw,
    );
    setQuickBalanceUnit(unitMatch ? unitMatch[0] : 'NDT');
    setEditingQuickBalance(true);
  };

  const handleSaveQuickBalance = () => {
    const rawText = quickBalanceInput.trim();
    if (!rawText) return;
    const cleanUnit = quickBalanceUnit.trim() || 'NDT';
    const parsedNum = parseCardCurrencyNumber(rawText);
    const isNumericEntry =
      parsedNum !== null &&
      /^[-+]?\s*\d[\d.,\s]*(?:[a-zA-Z\u00C0-\u024F\u1E00-\u1EFF$]*)?$/.test(
        rawText,
      );

    let nextStat = combinedStatData;
    let formattedDisplay = rawText;

    if (isNumericEntry && parsedNum !== null) {
      formattedDisplay = formatCardCurrencyAmount(parsedNum, cleanUnit);
      nextStat = applyCardCurrencyOverride(combinedStatData, parsedNum, cleanUnit);
    } else {
      const primaryRes = cardDynamicSummary.pinnedResources[0];
      if (
        primaryRes &&
        primaryRes.path.length > 0 &&
        primaryRes.path[0] !== 'vitals'
      ) {
        nextStat = setValueAtPath(combinedStatData, primaryRes.path, rawText);
      } else {
        nextStat = setValueAtPath(combinedStatData, ['Số dư'], rawText);
      }
    }

    commitSnapshot(
      {
        ...effectiveSnapshot,
        vitals: {
          ...(effectiveSnapshot.vitals || {
            hp: { current: 100, max: 100 },
            qi: { current: 100, max: 100 },
          }),
          currency: formattedDisplay,
        },
        statData: nextStat,
      },
      `Đã cập nhật số dư: ${formattedDisplay}.`,
    );
    setEditingQuickBalance(false);
  };

  const handleSaveStatEdit = (path: string[]) => {
    const parsedVal = parseSmartInputValue(editingStatValue);
    const nextStat = setValueAtPath(combinedStatData, path, parsedVal);
    commitSnapshot(
      {
        ...effectiveSnapshot,
        statData: nextStat,
      },
      `Đã cập nhật "${path.join(' / ')}".`,
    );
    setEditingStatPath(null);
    setEditingStatValue('');
  };

  const handleDeleteStatKey = (path: string[]) => {
    const nextStat = deleteValueAtPath(combinedStatData, path);
    commitSnapshot(
      {
        ...effectiveSnapshot,
        statData: Object.keys(nextStat).length > 0 ? nextStat : undefined,
      },
      `Đã xóa biến "${path.join(' / ')}".`,
    );
  };

  const handleAddCustomVariable = () => {
    const key = newVarKey.trim();
    if (!key) return;
    const group = newVarGroup.trim();
    const path = group ? [group, key] : [key];
    const parsedVal = parseSmartInputValue(newVarVal);
    const nextStat = setValueAtPath(combinedStatData, path, parsedVal);
    commitSnapshot(
      {
        ...effectiveSnapshot,
        statData: nextStat,
      },
      `Đã thêm biến "${path.join(' / ')}".`,
    );
    setNewVarKey('');
    setNewVarVal('');
    setShowAddVarForm(false);
  };

  const handleApplyRawJson = () => {
    try {
      const parsed = JSON.parse(rawJsonDraft);
      if (!isPlainRecord(parsed)) {
        setRawJsonError('Dữ liệu stat_data phải là một JSON Object ({ ... }).');
        return;
      }
      setRawJsonError(null);
      commitSnapshot(
        {
          ...effectiveSnapshot,
          statData: Object.keys(parsed).length > 0 ? parsed : undefined,
        },
        'Đã lưu dữ liệu JSON stat_data.',
      );
      setRawJsonMode(false);
    } catch (err) {
      setRawJsonError(
        err instanceof Error ? `Lỗi cú pháp JSON: ${err.message}` : 'JSON không hợp lệ.',
      );
    }
  };

  const handleAddSkill = () => {
    if (!skillName.trim()) return;
    const item: MvuTechniqueItem = {
      name: skillName.trim(),
      category: skillCategory.trim() || undefined,
      mastery: skillTier.trim() || 'Sơ cấp',
      description: skillDesc.trim(),
    };
    commitSnapshot(
      {
        ...effectiveSnapshot,
        techniques: [...(effectiveSnapshot.techniques || []), item],
      },
      `Đã thêm kỹ năng "${item.name}".`,
    );
    setSkillName('');
    setSkillCategory('');
    setSkillTier('');
    setSkillDesc('');
    setAddingSkill(false);
  };

  const handleDeleteSkill = (idx: number) => {
    const next = [...(effectiveSnapshot.techniques || [])];
    next.splice(idx, 1);
    commitSnapshot({ ...effectiveSnapshot, techniques: next });
  };

  const handleAddInventoryItem = () => {
    if (!itemName.trim()) return;
    const parsedQty = Math.max(1, Number(itemQty) || 1);
    const item: MvuInventoryItem = {
      name: itemName.trim(),
      category: itemCategory.trim() || undefined,
      quantity: String(parsedQty),
      effect: itemNote.trim(),
    };
    commitSnapshot(
      {
        ...effectiveSnapshot,
        inventory: [...(effectiveSnapshot.inventory || []), item],
      },
      `Đã thêm vật phẩm "${item.name}".`,
    );
    setItemName('');
    setItemCategory('');
    setItemQty('1');
    setItemNote('');
    setAddingItem(false);
  };

  const handleDeleteInventory = (idx: number) => {
    const next = [...(effectiveSnapshot.inventory || [])];
    next.splice(idx, 1);
    commitSnapshot({ ...effectiveSnapshot, inventory: next });
  };

  const handleAddRelation = () => {
    if (!relName.trim()) return;
    const item: MvuRelationItem = {
      name: relName.trim(),
      kind: relKind.trim() || undefined,
      faction: relFaction.trim() || undefined,
      realm: '',
      attitude: relAttitude.trim() || 'Trung lập',
      affinity: Math.max(-100, Math.min(100, Number(relAffinity) || 0)),
      statusNote: relNote.trim(),
    };
    commitSnapshot(
      {
        ...effectiveSnapshot,
        relations: [...(effectiveSnapshot.relations || []), item],
      },
      `Đã thêm nhân vật "${item.name}".`,
    );
    setRelName('');
    setRelKind('');
    setRelFaction('');
    setRelAttitude('Trung lập');
    setRelAffinity('10');
    setRelNote('');
    setAddingRelation(false);
  };

  const handleDeleteRelation = (idx: number) => {
    const next = [...(effectiveSnapshot.relations || [])];
    next.splice(idx, 1);
    commitSnapshot({ ...effectiveSnapshot, relations: next });
  };

  const handleAddObjective = () => {
    if (!objTitle.trim()) return;
    const item: MvuObjectiveItem = {
      title: objTitle.trim(),
      status: 'active',
      progress: objProgress.trim() || undefined,
    };
    commitSnapshot(
      {
        ...effectiveSnapshot,
        objectives: [...(effectiveSnapshot.objectives || []), item],
      },
      `Đã thêm mục tiêu "${item.title}".`,
    );
    setObjTitle('');
    setObjProgress('');
    setAddingObjective(false);
  };

  const handleDeleteObjective = (idx: number) => {
    const next = [...(effectiveSnapshot.objectives || [])];
    next.splice(idx, 1);
    commitSnapshot({ ...effectiveSnapshot, objectives: next });
  };

  const renderStatValueNode = (
    key: string,
    val: unknown,
    path: string[],
    depth = 0,
  ) => {
    const pathId = path.join('::');
    const isEditing = editingStatPath === pathId;

    if (isEditing) {
      return (
        <div key={pathId} className="rounded-lg border border-sky-400/40 bg-slate-900/95 p-2.5">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-sky-200">{formatKeyLabel(key)}</span>
            <button
              type="button"
              onClick={() => setEditingStatPath(null)}
              className="text-xs text-slate-400 hover:text-slate-200"
            >
              Hủy
            </button>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={editingStatValue}
              onChange={(e) => setEditingStatValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveStatEdit(path);
                if (e.key === 'Escape') setEditingStatPath(null);
              }}
              className="w-full rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100 outline-none focus:border-sky-400"
              autoFocus
            />
            <button
              type="button"
              onClick={() => handleSaveStatEdit(path)}
              className="inline-flex shrink-0 items-center gap-1 rounded-md bg-sky-500/25 px-2.5 py-1.5 text-xs font-medium text-sky-100 ring-1 ring-sky-400/40 hover:bg-sky-500/35"
            >
              <Check className="h-3.5 w-3.5" />
              Lưu
            </button>
          </div>
        </div>
      );
    }

    if (isCurrentMaxObject(val)) {
      const pct = Math.max(0, Math.min(100, Math.round((val.current / val.max) * 100)));
      return (
        <div
          key={pathId}
          className="group min-w-0 overflow-hidden rounded-lg border border-slate-800/90 bg-slate-900/70 px-3 py-2.5"
        >
          <div className="mb-1.5 flex items-center justify-between gap-2 min-w-0">
            <span className="min-w-0 truncate text-xs font-medium text-slate-300">{formatKeyLabel(key)}</span>
            <div className="flex shrink-0 items-center gap-2">
              <span className="font-mono text-xs font-semibold text-teal-200">
                {val.current} / {val.max}
              </span>
              {onUpdateSnapshot && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingStatPath(pathId);
                    setEditingStatValue(JSON.stringify(val));
                  }}
                  className="opacity-60 transition hover:opacity-100 text-slate-400 hover:text-sky-300"
                  title="Chỉnh sửa"
                >
                  <Edit3 className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-teal-500 to-sky-400 transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
          {val.label && (
            <p className="mt-1 max-h-24 overflow-y-auto text-[11px] text-slate-400 break-all [overflow-wrap:anywhere]">{val.label}</p>
          )}
        </div>
      );
    }

    if (Array.isArray(val)) {
      const arrayCollapsed =
        val.length > 4 &&
        !qLower &&
        (pathId in collapsedGroups ? collapsedGroups[pathId] : true);
      return (
        <div
          key={pathId}
          className="sm:col-span-2 min-w-0 overflow-hidden rounded-lg border border-slate-800/80 bg-slate-900/60 px-3 py-2.5"
        >
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                if (val.length > 4) {
                  setCollapsedGroups((prev) => ({
                    ...prev,
                    [pathId]: !arrayCollapsed,
                  }));
                }
              }}
              className="flex items-center gap-1.5 text-left text-xs font-medium text-slate-300"
            >
              {val.length > 4 &&
                (arrayCollapsed ? (
                  <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5 text-teal-300" />
                ))}
              <span>{formatKeyLabel(key)}</span>
              <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400">
                {val.length} mục
              </span>
            </button>
            {onUpdateSnapshot && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setEditingStatPath(pathId);
                    setEditingStatValue(JSON.stringify(val));
                  }}
                  className="text-slate-500 hover:text-sky-300"
                  title="Sửa mảng JSON"
                >
                  <Edit3 className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteStatKey(path)}
                  className="text-slate-500 hover:text-rose-300"
                  title="Xóa"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>
          {val.length === 0 ? (
            <p className="text-xs italic text-slate-500">Trống</p>
          ) : arrayCollapsed ? (
            <p className="text-[11px] text-slate-400">
              Nhấn để mở {val.length} mục trong danh sách...
            </p>
          ) : (
            <div className="space-y-1.5">
              {val.map((entry, idx) =>
                isPlainRecord(entry) ? (
                  <div
                    key={`${pathId}_${idx}`}
                    className="rounded-md border border-slate-800/70 bg-slate-950/60 px-2.5 py-1.5 text-xs text-slate-200"
                  >
                    {Object.entries(entry)
                      .filter(([ek]) => !isCardHiddenTechnicalKey(ek))
                      .map(([ek, ev]) => (
                        <div key={ek} className="flex min-w-0 items-start justify-between gap-2 py-0.5">
                          <span className="shrink-0 text-slate-400">{formatKeyLabel(ek)}:</span>
                          <span className="min-w-0 max-h-24 overflow-y-auto text-right text-slate-100 break-all [overflow-wrap:anywhere]">
                            {formatScalarPreview(ev)}
                          </span>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div
                    key={`${pathId}_${idx}`}
                    className="min-w-0 max-h-24 overflow-y-auto rounded-md bg-slate-950/60 px-2.5 py-1 text-xs text-slate-200 break-all [overflow-wrap:anywhere]"
                  >
                    {formatScalarPreview(entry)}
                  </div>
                ),
              )}
            </div>
          )}
        </div>
      );
    }

    if (isPlainRecord(val) && depth < 8) {
      const entries = Object.entries(val).filter(
        ([ck, cv]) =>
          !isCardHiddenTechnicalKey(ck) &&
          (!qLower ||
            matchesSearchQuery(ck, cv, qLower) ||
            key.toLowerCase().includes(qLower)),
      );
      const defaultCollapsed = depth >= 2 && !qLower;
      const isNestedCollapsed =
        pathId in collapsedGroups
          ? Boolean(collapsedGroups[pathId])
          : defaultCollapsed;
      const scalarPreviewChunks = entries
        .filter(([, cv]) => !isPlainRecord(cv) && !Array.isArray(cv))
        .slice(0, 3)
        .map(([ck, cv]) => `${formatKeyLabel(ck)}: ${formatScalarPreview(cv)}`);
      return (
        <div
          key={pathId}
          className="sm:col-span-2 min-w-0 overflow-hidden rounded-lg border border-slate-800/85 bg-slate-950/55"
        >
          <div className="flex items-center justify-between gap-2 px-3 py-2">
            <button
              type="button"
              onClick={() =>
                setCollapsedGroups((prev) => ({
                  ...prev,
                  [pathId]: !isNestedCollapsed,
                }))
              }
              className="flex min-w-0 flex-1 items-center gap-1.5 text-left"
            >
              {isNestedCollapsed ? (
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-teal-300" />
              )}
              <span className="truncate text-xs font-semibold text-sky-200">
                {formatKeyLabel(key)}
              </span>
              <span className="shrink-0 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400">
                {entries.length}
              </span>
              {isNestedCollapsed && scalarPreviewChunks.length > 0 && (
                <span className="truncate text-[11px] text-slate-400">
                  · {scalarPreviewChunks.join(' · ')}
                </span>
              )}
            </button>
            {onUpdateSnapshot && (
              <button
                type="button"
                onClick={() => handleDeleteStatKey(path)}
                className="shrink-0 text-slate-500 hover:text-rose-300"
                title="Xóa nhóm này"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            )}
          </div>
          {!isNestedCollapsed && (
            <div className="grid grid-cols-1 gap-1.5 border-t border-slate-800/70 p-2.5 sm:grid-cols-2">
              {entries.length === 0 ? (
                <p className="text-xs italic text-slate-500">Không có trường con</p>
              ) : (
                entries.map(([ck, cv]) =>
                  renderStatValueNode(ck, cv, [...path, ck], depth + 1),
                )
              )}
            </div>
          )}
        </div>
      );
    }

    // Scalar value
    const isNumericGauge =
      typeof val === 'number' &&
      val >= 0 &&
      val <= 100 &&
      /(?:hp|mp|sp|san|hp|máu|nội|lực|thể|thiện|hảo|cảm|tâm|tinh|thần|stress|mood|exp|tiến|độ|trust|love|favor|affection|loyalty|hunger|thirst|energy|stamina|sanity|corruption|karma|progress|rate|pct|percent)/i.test(
        key,
      );

    return (
      <div
        key={pathId}
        className="group min-w-0 overflow-hidden rounded-lg border border-slate-800/75 bg-slate-900/65 px-3 py-2 transition hover:border-slate-700"
      >
        <div className="flex min-w-0 items-start justify-between gap-3">
          <span className="shrink-0 max-w-[45%] text-xs text-slate-400 break-words [overflow-wrap:anywhere]">{formatKeyLabel(key)}</span>
          <div className="flex min-w-0 flex-1 items-start justify-end gap-2 text-right">
            {typeof val === 'boolean' ? (
              <span
                className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${
                  val
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {val ? 'Có' : 'Không'}
              </span>
            ) : (
              <span className="min-w-0 max-h-24 overflow-y-auto text-xs font-medium text-slate-100 break-all [overflow-wrap:anywhere]">
                {formatScalarPreview(val)}
              </span>
            )}
            {onUpdateSnapshot && (
              <div className="flex shrink-0 items-center gap-1 opacity-70 transition group-hover:opacity-100">
                <button
                  type="button"
                  onClick={() => {
                    setEditingStatPath(pathId);
                    setEditingStatValue(
                      typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean'
                        ? String(val)
                        : JSON.stringify(val ?? ''),
                    );
                  }}
                  className="text-slate-500 hover:text-sky-300"
                  title="Chỉnh sửa"
                >
                  <Edit3 className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteStatKey(path)}
                  className="text-slate-500 hover:text-rose-300"
                  title="Xóa"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>
        </div>
        {isNumericGauge && (
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-teal-400"
              style={{ width: `${Math.max(0, Math.min(100, val as number))}%` }}
            />
          </div>
        )}
      </div>
    );
  };

  const destiny = effectiveSnapshot.destiny || {};
  const vitals = effectiveSnapshot.vitals;
  const hpStat = vitals?.hp;
  const qiStat = vitals?.qi;
  const techniques = effectiveSnapshot.techniques || [];
  const inventory = effectiveSnapshot.inventory || [];
  const relations = effectiveSnapshot.relations || [];
  const objectives = effectiveSnapshot.objectives || [];
  const rumors = effectiveSnapshot.rumors || [];

  const qLower = searchQuery.trim().toLowerCase();
  const filteredStatEntries = useMemo(
    () => statEntries.filter(([k, v]) => matchesSearchQuery(k, v, qLower)),
    [statEntries, qLower],
  );

  const tabs: Array<{
    id: CardMvuTabId;
    label: string;
    count?: number;
    icon: typeof Compass;
  }> = [
    { id: 'overview', label: 'Tổng Quan', icon: Compass },
    {
      id: 'stats',
      label: 'Biến Số Card',
      count: totalStatCount,
      icon: Database,
    },
    {
      id: 'assets',
      label: 'Kỹ Năng & Hành Trang',
      count: techniques.length + inventory.length,
      icon: Backpack,
    },
    {
      id: 'world',
      label: 'Quan Hệ & Sự Kiện',
      count: relations.length + objectives.length + rumors.length,
      icon: Users,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-[92] flex items-end justify-center bg-black/80 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Hồ Sơ & Trạng Thái Thế Giới — Character Card Dynamic Dossier"
      onClick={onClose}
    >
      <div
        className="flex h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-t-2xl border border-slate-700/80 bg-[#0b101b] text-slate-100 shadow-[0_24px_80px_rgba(0,0,0,0.85)] sm:h-[88dvh] sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="relative border-b border-slate-800/90 bg-gradient-to-r from-[#0e1525] via-[#11192d] to-[#0d1726] px-4 py-3.5 sm:px-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              {avatarSrc ? (
                <img
                  src={avatarSrc}
                  alt={cardName}
                  className="h-12 w-12 shrink-0 rounded-xl border border-sky-400/35 object-cover shadow-md"
                />
              ) : (
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-sky-400/30 bg-sky-500/15 text-sky-200">
                  <Layers className="h-5 w-5" />
                </div>
              )}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate text-base font-bold tracking-tight text-white sm:text-lg">
                    {cardName}
                  </h2>
                  <span className="rounded border border-teal-400/35 bg-teal-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-teal-200">
                    Dynamic Dossier
                  </span>
                  {isLiveStream && (
                    <span className="rounded border border-sky-400/35 bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-medium text-sky-200">
                      Đang đồng bộ...
                    </span>
                  )}
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1 text-slate-300">
                    <Sparkles className="h-3 w-3 text-sky-400" />
                    {roleModeLabel}
                  </span>
                  {cardMeta?.specVersion && (
                    <span>Spec {cardMeta.specVersion}</span>
                  )}
                  {(lorebook?.length || cardMeta?.lorebookCount || 0) > 0 && (
                    <span className="inline-flex items-center gap-1">
                      <BookOpen className="h-3 w-3 text-indigo-300" />
                      {lorebook?.length || cardMeta?.lorebookCount} Lorebook
                    </span>
                  )}
                  <span>
                    Lượt {Math.max(1, (sourcePageIndex !== null && sourcePageIndex >= 0 ? sourcePageIndex : currentPageIndex) + 1)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {onUpdateSnapshot && (
                <button
                  type="button"
                  onClick={handleResyncFromProse}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/30 bg-sky-500/15 px-2.5 py-1.5 text-xs font-medium text-sky-100 transition hover:bg-sky-500/25"
                  title="Quét lại thẻ <mvu_state>, <stat_data> và biến Card từ chính văn"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Đồng bộ chính văn</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700/80 bg-slate-900/80 text-slate-300 transition hover:bg-slate-800 hover:text-white"
                aria-label="Đóng bảng trạng thái"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {syncNotice && (
            <div className="mt-2.5 flex items-center gap-2 rounded-lg border border-teal-400/30 bg-teal-500/15 px-3 py-1.5 text-xs text-teal-100">
              <Check className="h-3.5 w-3.5 shrink-0 text-teal-300" />
              <span>{syncNotice}</span>
            </div>
          )}
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto border-b border-slate-800/90 bg-[#080d17] px-3 py-2 sm:px-5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  isActive
                    ? 'bg-sky-500/20 text-sky-100 ring-1 ring-inset ring-sky-400/45'
                    : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
                {typeof tab.count === 'number' && tab.count > 0 && (
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                      isActive
                        ? 'bg-sky-400/25 text-sky-100'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-5">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-4">
              {/* Highlighted Balance / Assets Card with Quick Edit */}
              {(() => {
                const primaryCurrency = cardDynamicSummary.pinnedResources[0];
                const secondaryCurrencies = cardDynamicSummary.pinnedResources.slice(1, 4);
                const balanceDisplay =
                  primaryCurrency?.displayValue ||
                  vitals?.currency?.trim() ||
                  'Chưa ghi nhận';
                const balanceLabel = primaryCurrency
                  ? primaryCurrency.groupLabel
                    ? `${primaryCurrency.groupLabel} › ${primaryCurrency.label}`
                    : primaryCurrency.label
                  : 'Tiền tệ / Vốn hiện có';
                return (
                  <div className="rounded-xl border border-amber-400/35 bg-gradient-to-br from-amber-500/[0.12] via-slate-900/80 to-slate-950/90 p-4 shadow-sm">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <Coins className="h-4 w-4 shrink-0 text-amber-300" />
                          <h3 className="text-xs font-bold uppercase tracking-wider text-amber-200">
                            Số Dư / Tài Sản
                          </h3>
                          <span className="truncate rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-medium text-amber-200/85">
                            {balanceLabel}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xl font-bold tracking-tight text-amber-100 tabular-nums sm:text-2xl">
                          {balanceDisplay}
                        </p>
                      </div>

                      {onUpdateSnapshot && !editingQuickBalance && (
                        <button
                          type="button"
                          onClick={handleOpenQuickBalanceEdit}
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-100 transition hover:bg-amber-500/25"
                        >
                          <Edit3 className="h-3.5 w-3.5 text-amber-300" />
                          Sửa nhanh
                        </button>
                      )}
                    </div>

                    {editingQuickBalance && onUpdateSnapshot && (
                      <div className="mt-3 space-y-2 rounded-lg border border-amber-400/35 bg-slate-950/85 p-3">
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_100px_auto]">
                          <input
                            type="text"
                            value={quickBalanceInput}
                            onChange={(e) => setQuickBalanceInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSaveQuickBalance();
                              if (e.key === 'Escape') setEditingQuickBalance(false);
                            }}
                            placeholder="Nhập số vốn mới (VD: 50.000)"
                            className="w-full rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white outline-none focus:border-amber-400 tabular-nums"
                            autoFocus
                          />
                          <input
                            type="text"
                            value={quickBalanceUnit}
                            onChange={(e) => setQuickBalanceUnit(e.target.value)}
                            placeholder="NDT"
                            aria-label="Đơn vị tiền tệ"
                            className="w-full rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-amber-200 outline-none focus:border-amber-400"
                          />
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setEditingQuickBalance(false)}
                              className="rounded-md border border-slate-700 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
                            >
                              Hủy
                            </button>
                            <button
                              type="button"
                              onClick={handleSaveQuickBalance}
                              className="inline-flex items-center gap-1 rounded-md bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
                            >
                              <Check className="h-3.5 w-3.5" />
                              Lưu
                            </button>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {[2000, 50000, 200000, 1000000].map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() =>
                                setQuickBalanceInput(preset.toLocaleString('vi-VN'))
                              }
                              className="rounded border border-slate-700/80 bg-slate-900/90 px-2 py-0.5 text-[11px] font-medium text-amber-200/90 hover:border-amber-400/50"
                            >
                              {preset.toLocaleString('vi-VN')}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {secondaryCurrencies.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2 border-t border-amber-400/15 pt-2.5">
                        {secondaryCurrencies.map((res) => (
                          <div
                            key={res.path.join('.')}
                            className="inline-flex items-center gap-1.5 rounded-md border border-amber-400/20 bg-slate-950/70 px-2.5 py-1 text-[11px]"
                          >
                            <span className="text-slate-400">{res.label}:</span>
                            <span className="font-semibold text-amber-100 tabular-nums">
                              {res.displayValue}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Protagonist Identity & World Anchor Card */}
              <div className="rounded-xl border border-slate-800 bg-slate-900/65 p-4">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <UserRound className="h-4 w-4 text-sky-300" />
                    <h3 className="text-sm font-semibold text-white">
                      Hồ Sơ Nhân Vật & Vị Trí Hiện Tại
                    </h3>
                  </div>
                  {onUpdateSnapshot && !editingProfile && (
                    <button
                      type="button"
                      onClick={handleOpenProfileEdit}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-xs text-slate-200 transition hover:border-sky-400/40 hover:text-sky-100"
                    >
                      <Edit3 className="h-3 w-3" />
                      Chỉnh sửa
                    </button>
                  )}
                </div>

                {editingProfile ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <label className="block">
                        <span className="mb-1 block text-[11px] text-slate-400">
                          Tên nhân vật chính
                        </span>
                        <input
                          value={draftName}
                          onChange={(e) => setDraftName(e.target.value)}
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white outline-none focus:border-sky-400"
                        />
                      </label>
                      <label className="block">
                        <span className="mb-1 block text-[11px] text-slate-400">
                          Danh xưng / Vai trò
                        </span>
                        <input
                          value={draftTitle}
                          onChange={(e) => setDraftTitle(e.target.value)}
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white outline-none focus:border-sky-400"
                        />
                      </label>
                      <label className="block">
                        <span className="mb-1 block text-[11px] text-slate-400">
                          Cấp bậc / Cảnh giới / Trình độ
                        </span>
                        <input
                          value={draftRealm}
                          onChange={(e) => setDraftRealm(e.target.value)}
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white outline-none focus:border-sky-400"
                        />
                      </label>
                      <label className="block">
                        <span className="mb-1 block text-[11px] text-slate-400">
                          Phe phái / Tổ chức
                        </span>
                        <input
                          value={draftFaction}
                          onChange={(e) => setDraftFaction(e.target.value)}
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white outline-none focus:border-sky-400"
                        />
                      </label>
                      <label className="block">
                        <span className="mb-1 block text-[11px] text-slate-400">
                          Thời điểm trong truyện
                        </span>
                        <input
                          value={draftTime}
                          onChange={(e) => setDraftTime(e.target.value)}
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white outline-none focus:border-sky-400"
                        />
                      </label>
                      <label className="block">
                        <span className="mb-1 block text-[11px] text-slate-400">
                          Địa điểm hiện tại
                        </span>
                        <input
                          value={draftLocation}
                          onChange={(e) => setDraftLocation(e.target.value)}
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white outline-none focus:border-sky-400"
                        />
                      </label>
                      <label className="block">
                        <span className="mb-1 block text-[11px] text-slate-400">
                          Thiên phú / Đặc điểm cốt lõi
                        </span>
                        <input
                          value={draftAptitude}
                          onChange={(e) => setDraftAptitude(e.target.value)}
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white outline-none focus:border-sky-400"
                        />
                      </label>
                      <label className="block">
                        <span className="mb-1 block text-[11px] text-slate-400">
                          Trạng thái thể chất & tinh thần
                        </span>
                        <input
                          value={draftCondition}
                          onChange={(e) => setDraftCondition(e.target.value)}
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white outline-none focus:border-sky-400"
                        />
                      </label>
                      <label className="block">
                        <span className="mb-1 block text-[11px] text-slate-400">
                          Tiền tệ / Tài nguyên
                        </span>
                        <input
                          value={draftCurrency}
                          onChange={(e) => setDraftCurrency(e.target.value)}
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white outline-none focus:border-sky-400"
                        />
                      </label>
                      <label className="block">
                        <span className="mb-1 block text-[11px] text-slate-400">
                          Danh vọng / Uy tín
                        </span>
                        <input
                          value={draftReputation}
                          onChange={(e) => setDraftReputation(e.target.value)}
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white outline-none focus:border-sky-400"
                        />
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <label className="block">
                          <span className="mb-1 block text-[11px] text-slate-400">
                            Sinh lực (HP)
                          </span>
                          <input
                            type="number"
                            value={draftHpCur}
                            onChange={(e) => setDraftHpCur(e.target.value)}
                            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white outline-none focus:border-sky-400"
                          />
                        </label>
                        <label className="block">
                          <span className="mb-1 block text-[11px] text-slate-400">
                            HP tối đa
                          </span>
                          <input
                            type="number"
                            value={draftHpMax}
                            onChange={(e) => setDraftHpMax(e.target.value)}
                            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white outline-none focus:border-sky-400"
                          />
                        </label>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <label className="block">
                          <span className="mb-1 block text-[11px] text-slate-400">
                            Năng lượng / Tinh thần
                          </span>
                          <input
                            type="number"
                            value={draftQiCur}
                            onChange={(e) => setDraftQiCur(e.target.value)}
                            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white outline-none focus:border-sky-400"
                          />
                        </label>
                        <label className="block">
                          <span className="mb-1 block text-[11px] text-slate-400">
                            Tối đa
                          </span>
                          <input
                            type="number"
                            value={draftQiMax}
                            onChange={(e) => setDraftQiMax(e.target.value)}
                            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white outline-none focus:border-sky-400"
                          />
                        </label>
                      </div>
                    </div>
                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setEditingProfile(false)}
                        className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
                      >
                        Hủy
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveProfile}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500/25 px-3.5 py-1.5 text-xs font-semibold text-sky-100 ring-1 ring-sky-400/50 hover:bg-sky-500/35"
                      >
                        <Save className="h-3.5 w-3.5" />
                        Lưu thay đổi
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="rounded-lg border border-slate-800/85 bg-slate-950/60 p-3">
                      <span className="text-[11px] uppercase tracking-wider text-slate-400">
                        Nhân vật
                      </span>
                      <p className="mt-1 text-sm font-semibold text-white">
                        {displayName}
                      </p>
                      {destiny.title && (
                        <p className="mt-0.5 text-xs text-sky-300">{destiny.title}</p>
                      )}
                    </div>

                    <div className="rounded-lg border border-slate-800/85 bg-slate-950/60 p-3">
                      <span className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wider text-slate-400">
                        <Clock className="h-3 w-3 text-teal-300" />
                        Thời gian & Địa điểm
                      </span>
                      <p className="mt-1 text-xs font-medium text-slate-100">
                        {destiny.fortune ||
                          cardDynamicSummary.secondaryChips[0] ||
                          storyDateLabel ||
                          'Theo diễn biến hiện tại'}
                      </p>
                      <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-slate-400">
                        <MapPin className="h-3 w-3 shrink-0 text-sky-400" />
                        <span>
                          {destiny.location ||
                            cardDynamicSummary.secondaryChips[1] ||
                            world?.region ||
                            'Chưa xác định'}
                        </span>
                      </p>
                    </div>

                    {(destiny.realm || destiny.faction || cardDynamicSummary.primaryBadge) && (
                      <div className="min-w-0 overflow-hidden rounded-lg border border-slate-800/85 bg-slate-950/60 p-3">
                        <span className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wider text-slate-400">
                          <Shield className="h-3 w-3 text-indigo-300" />
                          Trạng thái & Thế lực
                        </span>
                        <p className="mt-1 max-h-24 overflow-y-auto text-xs font-semibold text-indigo-200 break-all [overflow-wrap:anywhere]">
                          {destiny.realm || cardDynamicSummary.primaryBadge}
                        </p>
                        {destiny.faction && (
                          <p className="mt-0.5 max-h-24 overflow-y-auto text-xs text-slate-400 break-all [overflow-wrap:anywhere]">{destiny.faction}</p>
                        )}
                      </div>
                    )}

                    {(destiny.aptitude || destiny.bodyStatus || vitals?.condition) && (
                      <div className="min-w-0 overflow-hidden rounded-lg border border-slate-800/85 bg-slate-950/60 p-3 sm:col-span-2 lg:col-span-3">
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {destiny.aptitude && (
                            <div className="min-w-0">
                              <span className="text-[11px] uppercase tracking-wider text-slate-400">
                                Thiên phú / Thuộc tính cốt lõi
                              </span>
                              <p className="mt-0.5 max-h-24 overflow-y-auto text-xs text-slate-200 break-all [overflow-wrap:anywhere]">
                                {destiny.aptitude}
                              </p>
                            </div>
                          )}
                          {(vitals?.condition || destiny.bodyStatus) && (
                            <div className="min-w-0">
                              <span className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wider text-slate-400">
                                <Activity className="h-3 w-3 text-emerald-300" />
                                Trạng thái hiện tại
                              </span>
                              <p className="mt-0.5 max-h-24 overflow-y-auto text-xs text-slate-200 break-all [overflow-wrap:anywhere]">
                                {vitals?.condition || destiny.bodyStatus}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Vitals & Pinned Resources Row */}
                {(hpStat ||
                  qiStat ||
                  vitals?.currency ||
                  vitals?.reputation ||
                  cardDynamicSummary.pinnedResources.length > 0) && (
                  <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                    {cardDynamicSummary.pinnedResources.map((res) => (
                      <div
                        key={res.path.join('.')}
                        className="rounded-lg border border-amber-400/30 bg-amber-500/[0.08] p-2.5"
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="inline-flex items-center gap-1 text-[11px] text-amber-200/90">
                            <Coins className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                            {res.label}
                          </span>
                          {res.groupLabel && (
                            <span className="truncate rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] text-amber-200/80">
                              {res.groupLabel}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs font-bold text-amber-100 tabular-nums">
                          {res.displayValue}
                        </p>
                      </div>
                    ))}
                    {hpStat && (
                      <div className="rounded-lg border border-slate-800/85 bg-slate-950/60 p-2.5">
                        <div className="mb-1 flex items-center justify-between text-xs">
                          <span className="inline-flex items-center gap-1 text-slate-400">
                            <Heart className="h-3.5 w-3.5 text-rose-400" />
                            Sinh lực
                          </span>
                          <span className="font-mono font-semibold text-rose-200">
                            {hpStat.current}/{hpStat.max}
                          </span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-rose-500 to-pink-400"
                            style={{ width: `${getMvuVitalPercent(hpStat)}%` }}
                          />
                        </div>
                      </div>
                    )}
                    {qiStat && (
                      <div className="rounded-lg border border-slate-800/85 bg-slate-950/60 p-2.5">
                        <div className="mb-1 flex items-center justify-between text-xs">
                          <span className="inline-flex items-center gap-1 text-slate-400">
                            <Zap className="h-3.5 w-3.5 text-sky-400" />
                            Năng lượng
                          </span>
                          <span className="font-mono font-semibold text-sky-200">
                            {qiStat.current}/{qiStat.max}
                          </span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-sky-500 to-teal-300"
                            style={{ width: `${getMvuVitalPercent(qiStat)}%` }}
                          />
                        </div>
                      </div>
                    )}
                    {vitals?.currency && cardDynamicSummary.pinnedResources.length === 0 && (
                      <div className="rounded-lg border border-slate-800/85 bg-slate-950/60 p-2.5">
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                          <Coins className="h-3.5 w-3.5 text-amber-300" />
                          Tài nguyên / Tiền tệ
                        </span>
                        <p className="mt-1 text-xs font-semibold text-amber-200">
                          {vitals.currency}
                        </p>
                      </div>
                    )}
                    {vitals?.reputation && (
                      <div className="rounded-lg border border-slate-800/85 bg-slate-950/60 p-2.5">
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                          <Sparkles className="h-3.5 w-3.5 text-indigo-300" />
                          Danh vọng / Uy tín
                        </span>
                        <p className="mt-1 text-xs font-semibold text-indigo-200">
                          {vitals.reputation}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Dynamic Card Variables Preview */}
              <div className="rounded-xl border border-slate-800 bg-slate-900/65 p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Database className="h-4 w-4 text-teal-300" />
                    <h3 className="text-sm font-semibold text-white">
                      Trạng Thái Động Của Card (<code className="text-teal-300">stat_data</code>)
                    </h3>
                    {totalStatCount > 0 && (
                      <span className="rounded bg-teal-500/15 px-1.5 py-0.5 text-[11px] font-medium text-teal-200">
                        {totalStatCount} biến
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('stats')}
                    className="text-xs font-medium text-sky-300 hover:text-sky-200"
                  >
                    Sửa &amp; JSON →
                  </button>
                </div>

                {statEntries.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-slate-800 bg-slate-950/50 px-4 py-5 text-center">
                    <p className="text-xs text-slate-300">
                      Chưa ghi nhận biến số riêng nào từ <code className="text-teal-300">stat_data</code>,{' '}
                      <code className="text-teal-300">&lt;UpdateVariable&gt;</code> hoặc{' '}
                      <code className="text-teal-300">&lt;JSONPatch&gt;</code> ở lượt này.
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      Bảng sẽ tự động cập nhật ngay khi AI sinh thẻ trạng thái mới hoặc bạn có thể tự thêm biến số tùy chỉnh trong tab Biến Số Card.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {(sectionGroups.length > 1 ||
                      (sectionGroups.length === 1 && scalarHighlights.length > 0)) && (
                      <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-800/80 pb-2.5">
                        <button
                          type="button"
                          onClick={() => setSelectedStatGroup('all')}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                            selectedStatGroup === 'all'
                              ? 'bg-teal-500/20 text-teal-100 ring-1 ring-inset ring-teal-400/45'
                              : 'bg-slate-950/70 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          Tất cả ({statEntries.length})
                        </button>
                        {scalarHighlights.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setSelectedStatGroup('__scalars__')}
                            className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                              selectedStatGroup === '__scalars__'
                                ? 'bg-teal-500/20 text-teal-100 ring-1 ring-inset ring-teal-400/45'
                                : 'bg-slate-950/70 text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            Chỉ số chung ({scalarHighlights.length})
                          </button>
                        )}
                        {sectionGroups.map(([groupKey, groupObj]) => (
                          <button
                            key={groupKey}
                            type="button"
                            onClick={() => setSelectedStatGroup(groupKey)}
                            className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                              selectedStatGroup === groupKey
                                ? 'bg-teal-500/20 text-teal-100 ring-1 ring-inset ring-teal-400/45'
                                : 'bg-slate-950/70 text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            {formatKeyLabel(groupKey)} (
                            {Object.keys(groupObj).filter((k) => !isCardHiddenTechnicalKey(k)).length})
                          </button>
                        ))}
                      </div>
                    )}

                    {(selectedStatGroup === 'all' || selectedStatGroup === '__scalars__') &&
                      scalarHighlights.length > 0 && (
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                          {scalarHighlights.map(([k, v]) =>
                            renderStatValueNode(k, v, [k], 0),
                          )}
                        </div>
                      )}

                    {sectionGroups
                      .filter(
                        ([groupKey]) =>
                          selectedStatGroup === 'all' ||
                          selectedStatGroup === groupKey,
                      )
                      .map(([groupKey, groupObj]) => {
                        const groupKeyId = `ov::${groupKey}`;
                        const isCollapsed =
                          selectedStatGroup === 'all' && sectionGroups.length > 2
                            ? groupKeyId in collapsedGroups
                              ? Boolean(collapsedGroups[groupKeyId])
                              : false
                            : false;
                        const childEntries = Object.entries(groupObj).filter(
                          ([ck]) => !isCardHiddenTechnicalKey(ck),
                        );
                        return (
                          <div
                            key={groupKey}
                            className="min-w-0 overflow-hidden rounded-xl border border-slate-800/90 bg-slate-950/65"
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setCollapsedGroups((prev) => ({
                                  ...prev,
                                  [groupKeyId]: !isCollapsed,
                                }))
                              }
                              className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left"
                            >
                              <span className="flex items-center gap-2">
                                {isCollapsed ? (
                                  <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                                ) : (
                                  <ChevronDown className="h-3.5 w-3.5 text-teal-300" />
                                )}
                                <span className="text-xs font-semibold uppercase tracking-wider text-teal-200">
                                  {formatKeyLabel(groupKey)}
                                </span>
                                <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400">
                                  {childEntries.length}
                                </span>
                              </span>
                            </button>
                            {!isCollapsed && (
                              <div className="grid grid-cols-1 gap-2 border-t border-slate-800/75 p-3 sm:grid-cols-2">
                                {childEntries.map(([ck, cv]) =>
                                  renderStatValueNode(ck, cv, [groupKey, ck], 1),
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>

              {/* Active Objectives Quick Preview */}
              {objectives.length > 0 && (
                <div className="rounded-xl border border-slate-800 bg-slate-900/65 p-4">
                  <div className="mb-2.5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Target className="h-4 w-4 text-amber-300" />
                      <h3 className="text-sm font-semibold text-white">
                        Mục Tiêu & Sự Kiện Hiện Tại
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('world')}
                      className="text-xs text-sky-300 hover:text-sky-200"
                    >
                      Xem tất cả →
                    </button>
                  </div>
                  <div className="space-y-2">
                    {objectives.slice(0, 4).map((obj, idx) => (
                      <div
                        key={`${obj.title}_${idx}`}
                        className="flex items-center justify-between gap-3 rounded-lg border border-slate-800/80 bg-slate-950/60 px-3 py-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-slate-100">{obj.title}</p>
                          {obj.progress && (
                            <p className="mt-0.5 text-[11px] text-slate-400">
                              {obj.progress}
                            </p>
                          )}
                        </div>
                        {onInjectAction && (
                          <button
                            type="button"
                            onClick={() => {
                              onInjectAction(
                                `${displayName} tập trung thúc đẩy mục tiêu "${obj.title}" theo diễn biến hiện tại.`,
                              );
                              onClose();
                            }}
                            className="inline-flex shrink-0 items-center gap-1 rounded-md border border-sky-400/30 bg-sky-500/15 px-2.5 py-1 text-[11px] font-medium text-sky-100 hover:bg-sky-500/25"
                          >
                            <Send className="h-3 w-3" />
                            Thực hiện
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Collapsible Card Scenario / World Info */}
              {(cardMeta?.scenario || cardMeta?.description) && (
                <div className="rounded-xl border border-slate-800 bg-slate-900/50">
                  <button
                    type="button"
                    onClick={() => setShowScenario((v) => !v)}
                    className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-semibold text-slate-300 hover:text-white"
                  >
                    <span className="inline-flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-indigo-300" />
                      Thông Tin Bối Cảnh Card Gốc
                    </span>
                    {showScenario ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )}
                  </button>
                  {showScenario && (
                    <div className="space-y-2 border-t border-slate-800/80 px-4 py-3 text-xs leading-relaxed text-slate-300">
                      {cardMeta.scenario && (
                        <div>
                          <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                            Kịch bản (Scenario)
                          </p>
                          <p className="whitespace-pre-wrap text-slate-200">
                            {cardMeta.scenario.slice(0, 1200)}
                          </p>
                        </div>
                      )}
                      {cardMeta.description && (
                        <div>
                          <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                            Mô tả (Description)
                          </p>
                          <p className="whitespace-pre-wrap text-slate-300">
                            {cardMeta.description.slice(0, 1400)}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: DYNAMIC STAT_DATA / CARD VARS */}
          {activeTab === 'stats' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Tìm tên biến, nhóm chỉ số hoặc giá trị..."
                    className="w-full rounded-lg border border-slate-800 bg-slate-950/90 py-1.5 pl-8 pr-3 text-xs text-slate-100 outline-none placeholder:text-slate-500 focus:border-sky-400/50"
                  />
                </div>
                <div className="flex items-center gap-2">
                  {onUpdateSnapshot && (
                    <button
                      type="button"
                      onClick={() => {
                        setRawJsonMode(false);
                        setShowAddVarForm((v) => !v);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-teal-400/35 bg-teal-500/15 px-3 py-1.5 text-xs font-medium text-teal-100 hover:bg-teal-500/25"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Thêm biến số
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setRawJsonMode((v) => !v)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                      rawJsonMode
                        ? 'border-sky-400/45 bg-sky-500/20 text-sky-100'
                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:text-white'
                    }`}
                  >
                    <Code2 className="h-3.5 w-3.5" />
                    {rawJsonMode ? 'Xem dạng thẻ' : 'JSON nâng cao'}
                  </button>
                </div>
              </div>

              {showAddVarForm && onUpdateSnapshot && !rawJsonMode && (
                <div className="rounded-xl border border-teal-400/35 bg-slate-900/90 p-3.5">
                  <h4 className="mb-2.5 text-xs font-semibold text-teal-200">
                    Thêm biến số động vào stat_data
                  </h4>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <input
                      value={newVarGroup}
                      onChange={(e) => setNewVarGroup(e.target.value)}
                      placeholder="Tên nhóm (tùy chọn, VD: Sinh tồn)"
                      className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white outline-none focus:border-teal-400"
                    />
                    <input
                      value={newVarKey}
                      onChange={(e) => setNewVarKey(e.target.value)}
                      placeholder="Tên biến (bắt buộc, VD: Tinh thần)"
                      className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white outline-none focus:border-teal-400"
                    />
                    <input
                      value={newVarVal}
                      onChange={(e) => setNewVarVal(e.target.value)}
                      placeholder="Giá trị (chữ, số hoặc JSON)"
                      className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white outline-none focus:border-teal-400"
                    />
                  </div>
                  <div className="mt-2.5 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddVarForm(false)}
                      className="rounded-md border border-slate-700 px-3 py-1 text-xs text-slate-300 hover:bg-slate-800"
                    >
                      Đóng
                    </button>
                    <button
                      type="button"
                      onClick={handleAddCustomVariable}
                      className="inline-flex items-center gap-1 rounded-md bg-teal-500/25 px-3 py-1 text-xs font-semibold text-teal-100 ring-1 ring-teal-400/45 hover:bg-teal-500/35"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Thêm vào Card
                    </button>
                  </div>
                </div>
              )}

              {!rawJsonMode && cardDynamicSummary.pinnedResources.length > 0 && (
                <div className="rounded-xl border border-amber-400/25 bg-amber-500/[0.06] p-3">
                  <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-amber-200">
                    <Coins className="h-3.5 w-3.5 text-amber-300" />
                    <span>Tài Nguyên &amp; Tiền Tệ Ghim</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                    {cardDynamicSummary.pinnedResources.map((res) => (
                      <div
                        key={res.path.join('.')}
                        className="rounded-lg border border-amber-400/25 bg-slate-950/70 px-2.5 py-2"
                      >
                        <div className="flex items-center justify-between gap-1 text-[10px] text-amber-200/80">
                          <span className="truncate">{res.label}</span>
                          {res.groupLabel && (
                            <span className="truncate text-slate-400">{res.groupLabel}</span>
                          )}
                        </div>
                        <div className="mt-0.5 text-xs font-bold text-amber-100 tabular-nums">
                          {res.displayValue}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {!rawJsonMode &&
                !qLower &&
                (sectionGroups.length > 1 ||
                  (sectionGroups.length === 1 && scalarHighlights.length > 0)) && (
                  <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-800/80 pb-2.5">
                    <button
                      type="button"
                      onClick={() => setSelectedStatGroup('all')}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                        selectedStatGroup === 'all'
                          ? 'bg-teal-500/20 text-teal-100 ring-1 ring-inset ring-teal-400/45'
                          : 'bg-slate-900/80 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Tất cả ({statEntries.length})
                    </button>
                    {scalarHighlights.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setSelectedStatGroup('__scalars__')}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                          selectedStatGroup === '__scalars__'
                            ? 'bg-teal-500/20 text-teal-100 ring-1 ring-inset ring-teal-400/45'
                            : 'bg-slate-900/80 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        Chỉ số chung ({scalarHighlights.length})
                      </button>
                    )}
                    {sectionGroups.map(([groupKey, groupObj]) => (
                      <button
                        key={groupKey}
                        type="button"
                        onClick={() => setSelectedStatGroup(groupKey)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                          selectedStatGroup === groupKey
                            ? 'bg-teal-500/20 text-teal-100 ring-1 ring-inset ring-teal-400/45'
                            : 'bg-slate-900/80 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {formatKeyLabel(groupKey)} (
                        {Object.keys(groupObj).filter((k) => !isCardHiddenTechnicalKey(k)).length})
                      </button>
                    ))}
                  </div>
                )}

              {rawJsonMode ? (
                <div className="space-y-2.5">
                  <textarea
                    value={rawJsonDraft}
                    onChange={(e) => setRawJsonDraft(e.target.value)}
                    rows={16}
                    spellCheck={false}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 font-mono text-xs leading-relaxed text-teal-100 outline-none focus:border-sky-400"
                  />
                  {rawJsonError && (
                    <p className="text-xs text-rose-300">{rawJsonError}</p>
                  )}
                  {onUpdateSnapshot && (
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setRawJsonMode(false)}
                        className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
                      >
                        Hủy
                      </button>
                      <button
                        type="button"
                        onClick={handleApplyRawJson}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500/25 px-3.5 py-1.5 text-xs font-semibold text-sky-100 ring-1 ring-sky-400/45 hover:bg-sky-500/35"
                      >
                        <Save className="h-3.5 w-3.5" />
                        Áp dụng JSON
                      </button>
                    </div>
                  )}
                </div>
              ) : filteredStatEntries.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-800 bg-slate-900/40 px-5 py-10 text-center">
                  <Database className="mx-auto h-7 w-7 text-slate-600" />
                  <p className="mt-2 text-xs font-medium text-slate-300">
                    {searchQuery.trim()
                      ? 'Không tìm thấy biến số nào khớp từ khóa.'
                      : 'Chưa có dữ liệu biến số stat_data trong Save Slot này.'}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Mọi biến số từ thẻ &lt;mvu_state&gt;, &lt;stat_data&gt;, &lt;UpdateVariable&gt; và &lt;JSONPatch&gt; của Character Card sẽ tự động hiển thị tại đây.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {(() => {
                    const visibleEntries = qLower
                      ? filteredStatEntries
                      : selectedStatGroup === 'all'
                        ? filteredStatEntries
                        : selectedStatGroup === '__scalars__'
                          ? filteredStatEntries.filter(
                              ([, v]) => !isPlainRecord(v) || isCurrentMaxObject(v),
                            )
                          : filteredStatEntries.filter(([k]) => k === selectedStatGroup);
                    const topScalars = visibleEntries.filter(
                      ([, v]) => !isPlainRecord(v) || isCurrentMaxObject(v),
                    );
                    const topGroups = visibleEntries.filter(
                      ([, v]) => isPlainRecord(v) && !isCurrentMaxObject(v),
                    ) as Array<[string, Record<string, unknown>]>;

                    return (
                      <>
                        {topScalars.length > 0 && (
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {topScalars.map(([topKey, topVal]) =>
                              renderStatValueNode(topKey, topVal, [topKey], 0),
                            )}
                          </div>
                        )}
                        {topGroups.map(([topKey, topVal]) => {
                          const isCollapsed =
                            !qLower &&
                            selectedStatGroup === 'all' &&
                            Boolean(collapsedGroups[topKey]);
                          const childEntries = Object.entries(topVal).filter(
                            ([ck, cv]) =>
                              !isCardHiddenTechnicalKey(ck) &&
                              (matchesSearchQuery(ck, cv, qLower) ||
                                topKey.toLowerCase().includes(qLower)),
                          );
                          return (
                            <div
                              key={topKey}
                              className="min-w-0 overflow-hidden rounded-xl border border-slate-800 bg-slate-900/65"
                            >
                              <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setCollapsedGroups((prev) => ({
                                      ...prev,
                                      [topKey]: !isCollapsed,
                                    }))
                                  }
                                  className="flex flex-1 items-center gap-2 text-left"
                                >
                                  {isCollapsed ? (
                                    <ChevronRight className="h-4 w-4 text-slate-400" />
                                  ) : (
                                    <ChevronDown className="h-4 w-4 text-teal-300" />
                                  )}
                                  <span className="text-xs font-semibold uppercase tracking-wider text-teal-200">
                                    {formatKeyLabel(topKey)}
                                  </span>
                                  <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400">
                                    {childEntries.length}
                                  </span>
                                </button>
                                {onUpdateSnapshot && (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteStatKey([topKey])}
                                    className="text-slate-500 hover:text-rose-300"
                                    title="Xóa nhóm biến này"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                )}
                              </div>
                              {!isCollapsed && (
                                <div className="grid grid-cols-1 gap-2 border-t border-slate-800/80 p-3 sm:grid-cols-2">
                                  {childEntries.map(([ck, cv]) =>
                                    renderStatValueNode(ck, cv, [topKey, ck], 1),
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </>
                    );
                  })()}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: SKILLS & INVENTORY */}
          {activeTab === 'assets' && (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {/* Skills / Techniques */}
              <div className="rounded-xl border border-slate-800 bg-slate-900/65 p-4">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-sky-300" />
                    <h3 className="text-sm font-semibold text-white">
                      Kỹ Năng & Năng Lực ({techniques.length})
                    </h3>
                  </div>
                  {onUpdateSnapshot && (
                    <button
                      type="button"
                      onClick={() => setAddingSkill((v) => !v)}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800/80 px-2 py-1 text-xs text-slate-200 hover:border-sky-400/40"
                    >
                      <Plus className="h-3 w-3" />
                      Thêm
                    </button>
                  )}
                </div>

                {addingSkill && onUpdateSnapshot && (
                  <div className="mb-3 space-y-2 rounded-lg border border-sky-400/30 bg-slate-950/80 p-3">
                    <input
                      value={skillName}
                      onChange={(e) => setSkillName(e.target.value)}
                      placeholder="Tên kỹ năng / năng lực"
                      className="w-full rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white outline-none focus:border-sky-400"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        value={skillCategory}
                        onChange={(e) => setSkillCategory(e.target.value)}
                        placeholder="Phân loại"
                        className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white outline-none focus:border-sky-400"
                      />
                      <input
                        value={skillTier}
                        onChange={(e) => setSkillTier(e.target.value)}
                        placeholder="Cấp bậc / Độ thuần thục"
                        className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white outline-none focus:border-sky-400"
                      />
                    </div>
                    <input
                      value={skillDesc}
                      onChange={(e) => setSkillDesc(e.target.value)}
                      placeholder="Mô tả ngắn công dụng"
                      className="w-full rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white outline-none focus:border-sky-400"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setAddingSkill(false)}
                        className="text-xs text-slate-400 hover:text-slate-200"
                      >
                        Hủy
                      </button>
                      <button
                        type="button"
                        onClick={handleAddSkill}
                        className="rounded-md bg-sky-500/25 px-3 py-1 text-xs font-medium text-sky-100 ring-1 ring-sky-400/45"
                      >
                        Lưu
                      </button>
                    </div>
                  </div>
                )}

                {techniques.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-slate-800 px-3 py-6 text-center text-xs text-slate-500">
                    Chưa có kỹ năng hay năng lực nào được ghi nhận.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {techniques.map((tech, idx) => (
                      <div
                        key={`${tech.name}_${idx}`}
                        className="rounded-lg border border-slate-800/85 bg-slate-950/60 p-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-xs font-semibold text-white">
                                {tech.name}
                              </span>
                              {tech.mastery && (
                                <span className="rounded bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-medium text-sky-200">
                                  {tech.mastery}
                                </span>
                              )}
                              {tech.category && (
                                <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400">
                                  {tech.category}
                                </span>
                              )}
                            </div>
                            {tech.description && (
                              <p className="mt-1 text-xs text-slate-400">
                                {tech.description}
                              </p>
                            )}
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            {onInjectAction && (
                              <button
                                type="button"
                                onClick={() => {
                                  onInjectAction(
                                    `${displayName} sử dụng kỹ năng "${tech.name}" phù hợp với tình huống hiện tại.`,
                                  );
                                  onClose();
                                }}
                                className="rounded border border-sky-400/30 bg-sky-500/15 p-1 text-sky-200 hover:bg-sky-500/25"
                                title="Dùng trong lượt kế"
                              >
                                <Send className="h-3 w-3" />
                              </button>
                            )}
                            {onUpdateSnapshot && (
                              <button
                                type="button"
                                onClick={() => handleDeleteSkill(idx)}
                                className="rounded p-1 text-slate-500 hover:text-rose-300"
                                title="Xóa"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Inventory */}
              <div className="rounded-xl border border-slate-800 bg-slate-900/65 p-4">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Backpack className="h-4 w-4 text-teal-300" />
                    <h3 className="text-sm font-semibold text-white">
                      Hành Trang & Vật Phẩm ({inventory.length})
                    </h3>
                  </div>
                  {onUpdateSnapshot && (
                    <button
                      type="button"
                      onClick={() => setAddingItem((v) => !v)}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800/80 px-2 py-1 text-xs text-slate-200 hover:border-teal-400/40"
                    >
                      <Plus className="h-3 w-3" />
                      Thêm
                    </button>
                  )}
                </div>

                {addingItem && onUpdateSnapshot && (
                  <div className="mb-3 space-y-2 rounded-lg border border-teal-400/30 bg-slate-950/80 p-3">
                    <input
                      value={itemName}
                      onChange={(e) => setItemName(e.target.value)}
                      placeholder="Tên vật phẩm / trang bị"
                      className="w-full rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white outline-none focus:border-teal-400"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        value={itemCategory}
                        onChange={(e) => setItemCategory(e.target.value)}
                        placeholder="Phân loại"
                        className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white outline-none focus:border-teal-400"
                      />
                      <input
                        type="number"
                        min={1}
                        value={itemQty}
                        onChange={(e) => setItemQty(e.target.value)}
                        placeholder="Số lượng"
                        className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white outline-none focus:border-teal-400"
                      />
                    </div>
                    <input
                      value={itemNote}
                      onChange={(e) => setItemNote(e.target.value)}
                      placeholder="Ghi chú / công dụng"
                      className="w-full rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white outline-none focus:border-teal-400"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setAddingItem(false)}
                        className="text-xs text-slate-400 hover:text-slate-200"
                      >
                        Hủy
                      </button>
                      <button
                        type="button"
                        onClick={handleAddInventoryItem}
                        className="rounded-md bg-teal-500/25 px-3 py-1 text-xs font-medium text-teal-100 ring-1 ring-teal-400/45"
                      >
                        Lưu
                      </button>
                    </div>
                  </div>
                )}

                {inventory.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-slate-800 px-3 py-6 text-center text-xs text-slate-500">
                    Hành trang hiện chưa có vật phẩm nào.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {inventory.map((item, idx) => (
                      <div
                        key={`${item.name}_${idx}`}
                        className="rounded-lg border border-slate-800/85 bg-slate-950/60 p-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-xs font-semibold text-white">
                                {item.name}
                              </span>
                              {item.quantity && item.quantity !== '1' && (
                                <span className="rounded bg-teal-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-teal-200">
                                  x{item.quantity}
                                </span>
                              )}
                              {item.category && (
                                <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400">
                                  {item.category}
                                </span>
                              )}
                            </div>
                            {item.effect && (
                              <p className="mt-1 text-xs text-slate-400">{item.effect}</p>
                            )}
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            {onInjectAction && (
                              <button
                                type="button"
                                onClick={() => {
                                  onInjectAction(
                                    `${displayName} lấy ra và sử dụng "${item.name}" theo tình huống hiện tại.`,
                                  );
                                  onClose();
                                }}
                                className="rounded border border-teal-400/30 bg-teal-500/15 p-1 text-teal-200 hover:bg-teal-500/25"
                                title="Sử dụng vật phẩm"
                              >
                                <Send className="h-3 w-3" />
                              </button>
                            )}
                            {onUpdateSnapshot && (
                              <button
                                type="button"
                                onClick={() => handleDeleteInventory(idx)}
                                className="rounded p-1 text-slate-500 hover:text-rose-300"
                                title="Xóa"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: RELATIONS & OBJECTIVES / EVENTS */}
          {activeTab === 'world' && (
            <div className="space-y-4">
              {/* NPC Relations */}
              <div className="rounded-xl border border-slate-800 bg-slate-900/65 p-4">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-sky-300" />
                    <h3 className="text-sm font-semibold text-white">
                      Quan Hệ Nhân Vật & Thế Lực ({relations.length})
                    </h3>
                  </div>
                  {onUpdateSnapshot && (
                    <button
                      type="button"
                      onClick={() => setAddingRelation((v) => !v)}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800/80 px-2 py-1 text-xs text-slate-200 hover:border-sky-400/40"
                    >
                      <Plus className="h-3 w-3" />
                      Thêm nhân vật
                    </button>
                  )}
                </div>

                {addingRelation && onUpdateSnapshot && (
                  <div className="mb-3 space-y-2 rounded-lg border border-sky-400/30 bg-slate-950/80 p-3">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      <input
                        value={relName}
                        onChange={(e) => setRelName(e.target.value)}
                        placeholder="Tên nhân vật / NPC"
                        className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white outline-none focus:border-sky-400"
                      />
                      <input
                        value={relKind}
                        onChange={(e) => setRelKind(e.target.value)}
                        placeholder="Vai trò / Quan hệ"
                        className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white outline-none focus:border-sky-400"
                      />
                      <input
                        value={relFaction}
                        onChange={(e) => setRelFaction(e.target.value)}
                        placeholder="Phe phái / Nơi ở"
                        className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white outline-none focus:border-sky-400"
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      <input
                        value={relAttitude}
                        onChange={(e) => setRelAttitude(e.target.value)}
                        placeholder="Thái độ (VD: Thân thiện)"
                        className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white outline-none focus:border-sky-400"
                      />
                      <input
                        type="number"
                        min={-100}
                        max={100}
                        value={relAffinity}
                        onChange={(e) => setRelAffinity(e.target.value)}
                        placeholder="Thiện cảm (-100 đến 100)"
                        className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white outline-none focus:border-sky-400"
                      />
                      <input
                        value={relNote}
                        onChange={(e) => setRelNote(e.target.value)}
                        placeholder="Ghi chú tương tác gần nhất"
                        className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white outline-none focus:border-sky-400"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setAddingRelation(false)}
                        className="text-xs text-slate-400 hover:text-slate-200"
                      >
                        Hủy
                      </button>
                      <button
                        type="button"
                        onClick={handleAddRelation}
                        className="rounded-md bg-sky-500/25 px-3 py-1 text-xs font-medium text-sky-100 ring-1 ring-sky-400/45"
                      >
                        Lưu
                      </button>
                    </div>
                  </div>
                )}

                {relations.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-slate-800 px-3 py-6 text-center text-xs text-slate-500">
                    Chưa có nhân vật hay NPC nào được ghi nhận trong câu chuyện.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                    {relations.map((rel, idx) => {
                      const aff = typeof rel.affinity === 'number' ? rel.affinity : 0;
                      const style = getAffinityColor(aff);
                      const pct = Math.max(0, Math.min(100, Math.round((aff + 100) / 2)));
                      return (
                        <div
                          key={`${rel.name}_${idx}`}
                          className="rounded-lg border border-slate-800/85 bg-slate-950/60 p-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-xs font-semibold text-white">
                                  {rel.name}
                                </span>
                                {rel.kind && (
                                  <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
                                    {rel.kind}
                                  </span>
                                )}
                                <span
                                  className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${style.badge}`}
                                >
                                  {rel.attitude || style.label} ({aff > 0 ? `+${aff}` : aff})
                                </span>
                              </div>
                              {(rel.faction || rel.location) && (
                                <p className="mt-1 text-[11px] text-slate-400">
                                  {[rel.faction, rel.location].filter(Boolean).join(' · ')}
                                </p>
                              )}
                            </div>
                            <div className="flex shrink-0 items-center gap-1">
                              {onInjectAction && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onInjectAction(
                                      `${displayName} chủ động tìm gặp hoặc liên hệ với ${rel.name} để trao đổi tình hình hiện tại.`,
                                    );
                                    onClose();
                                  }}
                                  className="rounded border border-sky-400/30 bg-sky-500/15 p-1 text-sky-200 hover:bg-sky-500/25"
                                  title="Tương tác với nhân vật này"
                                >
                                  <Send className="h-3 w-3" />
                                </button>
                              )}
                              {onUpdateSnapshot && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteRelation(idx)}
                                  className="rounded p-1 text-slate-500 hover:text-rose-300"
                                  title="Xóa"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              )}
                            </div>
                          </div>
                          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-800">
                            <div
                              className={`h-full rounded-full ${style.bar}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          {rel.statusNote && (
                            <p className="mt-2 text-xs leading-relaxed text-slate-300">
                              {rel.statusNote}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Objectives & Rumors */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="rounded-xl border border-slate-800 bg-slate-900/65 p-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Target className="h-4 w-4 text-amber-300" />
                      <h3 className="text-sm font-semibold text-white">
                        Mục Tiêu & Nhiệm Vụ ({objectives.length})
                      </h3>
                    </div>
                    {onUpdateSnapshot && (
                      <button
                        type="button"
                        onClick={() => setAddingObjective((v) => !v)}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800/80 px-2 py-1 text-xs text-slate-200 hover:border-amber-400/40"
                      >
                        <Plus className="h-3 w-3" />
                        Thêm
                      </button>
                    )}
                  </div>

                  {addingObjective && onUpdateSnapshot && (
                    <div className="mb-3 space-y-2 rounded-lg border border-amber-400/30 bg-slate-950/80 p-3">
                      <input
                        value={objTitle}
                        onChange={(e) => setObjTitle(e.target.value)}
                        placeholder="Tên mục tiêu / nhiệm vụ"
                        className="w-full rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white outline-none focus:border-amber-400"
                      />
                      <input
                        value={objProgress}
                        onChange={(e) => setObjProgress(e.target.value)}
                        placeholder="Tiến độ / ghi chú ngắn"
                        className="w-full rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white outline-none focus:border-amber-400"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setAddingObjective(false)}
                          className="text-xs text-slate-400 hover:text-slate-200"
                        >
                          Hủy
                        </button>
                        <button
                          type="button"
                          onClick={handleAddObjective}
                          className="rounded-md bg-amber-500/25 px-3 py-1 text-xs font-medium text-amber-100 ring-1 ring-amber-400/45"
                        >
                          Lưu
                        </button>
                      </div>
                    </div>
                  )}

                  {objectives.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-slate-800 px-3 py-6 text-center text-xs text-slate-500">
                      Chưa có mục tiêu nào đang theo dõi.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {objectives.map((obj, idx) => (
                        <div
                          key={`${obj.title}_${idx}`}
                          className="flex items-start justify-between gap-2 rounded-lg border border-slate-800/85 bg-slate-950/60 p-3"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-white">{obj.title}</p>
                            {obj.progress && (
                              <p className="mt-1 text-xs text-slate-400">{obj.progress}</p>
                            )}
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            {onInjectAction && (
                              <button
                                type="button"
                                onClick={() => {
                                  onInjectAction(
                                    `${displayName} tập trung thực hiện mục tiêu "${obj.title}".`,
                                  );
                                  onClose();
                                }}
                                className="rounded border border-amber-400/30 bg-amber-500/15 p-1 text-amber-200 hover:bg-amber-500/25"
                                title="Thúc đẩy mục tiêu"
                              >
                                <Send className="h-3 w-3" />
                              </button>
                            )}
                            {onUpdateSnapshot && (
                              <button
                                type="button"
                                onClick={() => handleDeleteObjective(idx)}
                                className="rounded p-1 text-slate-500 hover:text-rose-300"
                                title="Xóa"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* World Events / Rumors */}
                <div className="rounded-xl border border-slate-800 bg-slate-900/65 p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <Compass className="h-4 w-4 text-indigo-300" />
                    <h3 className="text-sm font-semibold text-white">
                      Sự Kiện & Tin Tức Thế Giới ({rumors.length})
                    </h3>
                  </div>
                  {rumors.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-slate-800 px-3 py-6 text-center text-xs text-slate-500">
                      Chưa ghi nhận tin đồn hay biến cố lớn nào trong thế giới Card.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {rumors.map((r, idx) => (
                        <div
                          key={`${r.title}_${idx}`}
                          className="rounded-lg border border-slate-800/85 bg-slate-950/60 p-3"
                        >
                          <p className="text-xs font-semibold text-indigo-100">
                            {r.title}
                          </p>
                          {r.content && (
                            <p className="mt-1 text-xs text-slate-400">{r.content}</p>
                          )}
                          {(r.source || r.status) && (
                            <p className="mt-1 text-[11px] text-slate-500">
                              {[r.source, r.status].filter(Boolean).join(' · ')}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 border-t border-slate-800/90 bg-[#080d17] px-4 py-2.5 text-[11px] text-slate-400 sm:px-5">
          <span className="truncate">
            Chế độ Dynamic Dossier độc lập cho SillyTavern Character Card · Không dùng khuôn Showbiz
          </span>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-md border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-medium text-slate-200 hover:bg-slate-800"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}
