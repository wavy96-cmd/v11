import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  Save,
  ShieldAlert,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type {
  LkPrismMetaBundle,
  LkPrismMetaItem,
  SillyTavernPresetPack,
  SillyTavernPromptItem,
} from '../types/ark';
import {
  applyKinhGioiSkinToRegexRules,
  countActiveSillyTavernPrompts,
  countContentSillyTavernPrompts,
  detectActiveKinhGioiSkin,
  estimateActivePackTokens,
  getSillyTavernRegexVersion,
  KINH_GIOI_SKINS,
  subscribeSillyTavernRegexRules,
  type KinhGioiSkinId,
} from '../utils/sillyTavernPreset';

interface SkinPalette {
  backdrop: string;
  sheet: string;
  headerBg: string;
  divider: string;
  handle: string;
  title: string;
  muted: string;
  subtle: string;
  surface: string;
  surfaceHover: string;
  surfaceActive: string;
  accentText: string;
  accentBtn: string;
  tabInactive: string;
  tabActive: string;
  toggleOff: string;
  toggleOn: string;
  toggleKnob: string;
  inputBg: string;
  emergencyOff: string;
  emergencyOn: string;
  toastBg: string;
}

const SKIN_PALETTES: Record<KinhGioiSkinId, SkinPalette> = {
  kinh_uyen: {
    backdrop: 'bg-slate-950/65',
    sheet:
      'bg-[#0c1424]/95 text-slate-100 border-slate-700/60 shadow-[0_-18px_50px_-14px_rgba(2,6,23,0.92)]',
    headerBg: 'bg-[#0e182b]/90',
    divider: 'border-white/[0.08]',
    handle: 'bg-slate-600/80',
    title: 'text-slate-50',
    muted: 'text-slate-400',
    subtle: 'text-slate-300',
    surface: 'bg-white/[0.04] border-white/[0.08]',
    surfaceHover: 'hover:bg-white/[0.08]',
    surfaceActive: 'bg-sky-500/18 border-sky-400/50 text-sky-50',
    accentText: 'text-sky-300',
    accentBtn:
      'bg-sky-500/24 text-sky-50 border-sky-400/50 hover:bg-sky-500/32',
    tabInactive: 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.05]',
    tabActive: 'bg-sky-500/22 text-sky-100 border-sky-400/45',
    toggleOff: 'bg-slate-700/80',
    toggleOn: 'bg-sky-500',
    toggleKnob: 'bg-white',
    inputBg:
      'bg-[#080f1d] text-slate-100 placeholder:text-slate-500 border-white/[0.11] focus:border-sky-400/60',
    emergencyOff:
      'bg-rose-500/10 border-rose-400/30 text-rose-100 hover:bg-rose-500/18',
    emergencyOn:
      'bg-rose-500/26 border-rose-400/65 text-rose-50 shadow-[0_0_24px_-10px_rgba(244,63,94,0.65)]',
    toastBg: 'bg-sky-500/18 text-sky-100 border-sky-400/35',
  },
  giay_tuyen: {
    backdrop: 'bg-stone-950/55',
    sheet:
      'bg-[#f6efe2]/97 text-[#231b12] border-[#d6c6ac] shadow-[0_-18px_50px_-14px_rgba(45,30,14,0.42)]',
    headerBg: 'bg-[#efe4d0]/95',
    divider: 'border-[#d6c6ac]/80',
    handle: 'bg-[#bba88b]',
    title: 'text-[#1e150c]',
    muted: 'text-[#6a5843]',
    subtle: 'text-[#423322]',
    surface: 'bg-[#ebe1cd]/75 border-[#d3c2a5]',
    surfaceHover: 'hover:bg-[#e5d8bf]',
    surfaceActive: 'bg-[#a13827]/12 border-[#a13827]/55 text-[#38140d]',
    accentText: 'text-[#9a3423]',
    accentBtn:
      'bg-[#9a3423] text-[#fdf7ee] border-[#7f2819] hover:bg-[#862b1c]',
    tabInactive: 'text-[#6a5843] hover:text-[#231b12] hover:bg-[#e6d9c1]/70',
    tabActive: 'bg-[#9a3423]/14 text-[#7c2416] border-[#9a3423]/45',
    toggleOff: 'bg-[#cbbba1]',
    toggleOn: 'bg-[#9a3423]',
    toggleKnob: 'bg-[#fffaf2]',
    inputBg:
      'bg-[#fbf6ec] text-[#231b12] placeholder:text-[#8f7b62] border-[#cfbda0] focus:border-[#9a3423]',
    emergencyOff:
      'bg-[#9a3423]/8 border-[#9a3423]/30 text-[#6e2115] hover:bg-[#9a3423]/15',
    emergencyOn: 'bg-[#9a3423] border-[#7a2517] text-[#fff8f0]',
    toastBg: 'bg-[#9a3423]/14 text-[#6d1f13] border-[#9a3423]/35',
  },
  lang_kinh: {
    backdrop: 'bg-[#050614]/70',
    sheet:
      'bg-[#0e1129]/95 text-indigo-50 border-indigo-400/30 shadow-[0_-18px_50px_-14px_rgba(12,10,48,0.92)]',
    headerBg: 'bg-[#121636]/92',
    divider: 'border-indigo-300/15',
    handle: 'bg-indigo-400/50',
    title: 'text-indigo-50',
    muted: 'text-indigo-300/75',
    subtle: 'text-indigo-100/90',
    surface: 'bg-indigo-400/[0.07] border-indigo-300/16',
    surfaceHover: 'hover:bg-indigo-400/[0.13]',
    surfaceActive: 'bg-indigo-500/25 border-indigo-400/60 text-white',
    accentText: 'text-indigo-300',
    accentBtn:
      'bg-indigo-500/30 text-indigo-50 border-indigo-400/55 hover:bg-indigo-500/40',
    tabInactive:
      'text-indigo-300/70 hover:text-indigo-100 hover:bg-indigo-400/10',
    tabActive: 'bg-indigo-500/28 text-white border-indigo-400/55',
    toggleOff: 'bg-indigo-950/90 border border-indigo-400/25',
    toggleOn: 'bg-indigo-400',
    toggleKnob: 'bg-white',
    inputBg:
      'bg-[#080a1c] text-indigo-50 placeholder:text-indigo-400/60 border-indigo-400/25 focus:border-indigo-400/70',
    emergencyOff:
      'bg-rose-500/12 border-rose-400/35 text-rose-100 hover:bg-rose-500/20',
    emergencyOn: 'bg-rose-500/30 border-rose-400/70 text-white',
    toastBg: 'bg-indigo-500/22 text-indigo-100 border-indigo-400/40',
  },
  mac_ngoc: {
    backdrop: 'bg-[#030b09]/70',
    sheet:
      'bg-[#0a1715]/96 text-[#e0f2ec] border-emerald-400/22 shadow-[0_-18px_50px_-14px_rgba(2,18,14,0.92)]',
    headerBg: 'bg-[#0d1f1c]/92',
    divider: 'border-emerald-300/14',
    handle: 'bg-emerald-500/45',
    title: 'text-[#ebfaf5]',
    muted: 'text-[#8fb5a9]',
    subtle: 'text-[#c3e2d8]',
    surface: 'bg-emerald-300/[0.05] border-emerald-300/14',
    surfaceHover: 'hover:bg-emerald-300/[0.10]',
    surfaceActive: 'bg-emerald-500/22 border-emerald-400/55 text-emerald-50',
    accentText: 'text-emerald-300',
    accentBtn:
      'bg-emerald-500/25 text-emerald-50 border-emerald-400/50 hover:bg-emerald-500/35',
    tabInactive:
      'text-[#8fb5a9] hover:text-[#e0f2ec] hover:bg-emerald-300/[0.08]',
    tabActive: 'bg-emerald-500/24 text-emerald-50 border-emerald-400/50',
    toggleOff: 'bg-[#1a332e]',
    toggleOn: 'bg-emerald-500',
    toggleKnob: 'bg-white',
    inputBg:
      'bg-[#06100e] text-[#e0f2ec] placeholder:text-[#668f82] border-emerald-300/18 focus:border-emerald-400/60',
    emergencyOff:
      'bg-rose-500/12 border-rose-400/32 text-rose-100 hover:bg-rose-500/20',
    emergencyOn: 'bg-rose-500/28 border-rose-400/65 text-rose-50',
    toastBg: 'bg-emerald-500/20 text-emerald-100 border-emerald-400/38',
  },
  thanh_tu: {
    backdrop: 'bg-slate-950/50',
    sheet:
      'bg-[#edf3f0]/97 text-[#182724] border-[#c2d4cc] shadow-[0_-18px_50px_-14px_rgba(14,42,38,0.34)]',
    headerBg: 'bg-[#e3ece7]/95',
    divider: 'border-[#c2d4cc]/85',
    handle: 'bg-[#9ab4a9]',
    title: 'text-[#12201d]',
    muted: 'text-[#4e6761]',
    subtle: 'text-[#2c433e]',
    surface: 'bg-[#e1ebe6]/80 border-[#bfd2c9]',
    surfaceHover: 'hover:bg-[#d7e5de]',
    surfaceActive: 'bg-[#1f6f66]/14 border-[#1f6f66]/55 text-[#103833]',
    accentText: 'text-[#1c665d]',
    accentBtn:
      'bg-[#1f6f66] text-[#f2faf7] border-[#175750] hover:bg-[#195d55]',
    tabInactive: 'text-[#4e6761] hover:text-[#182724] hover:bg-[#d7e5de]/75',
    tabActive: 'bg-[#1f6f66]/14 text-[#11423c] border-[#1f6f66]/45',
    toggleOff: 'bg-[#b5cac1]',
    toggleOn: 'bg-[#1f6f66]',
    toggleKnob: 'bg-white',
    inputBg:
      'bg-[#f7fbf9] text-[#182724] placeholder:text-[#6f8982] border-[#b7ccc2] focus:border-[#1f6f66]',
    emergencyOff:
      'bg-rose-600/10 border-rose-600/30 text-rose-900 hover:bg-rose-600/16',
    emergencyOn: 'bg-rose-700 border-rose-800 text-white',
    toastBg: 'bg-[#1f6f66]/14 text-[#10403a] border-[#1f6f66]/35',
  },
  suong_hong: {
    backdrop: 'bg-[#210d13]/52',
    sheet:
      'bg-[#fbf2f1]/97 text-[#2e1b20] border-[#e4c8ce] shadow-[0_-18px_50px_-14px_rgba(56,18,28,0.34)]',
    headerBg: 'bg-[#f5e7e6]/95',
    divider: 'border-[#e4c8ce]/85',
    handle: 'bg-[#cfa8b0]',
    title: 'text-[#261318]',
    muted: 'text-[#73515a]',
    subtle: 'text-[#4a2e36]',
    surface: 'bg-[#f3e4e3]/80 border-[#e0c2c9]',
    surfaceHover: 'hover:bg-[#edd9d8]',
    surfaceActive: 'bg-[#b3455d]/14 border-[#b3455d]/55 text-[#4a1220]',
    accentText: 'text-[#a33b52]',
    accentBtn:
      'bg-[#a83e55] text-[#fff7f8] border-[#8c3044] hover:bg-[#933449]',
    tabInactive: 'text-[#73515a] hover:text-[#2e1b20] hover:bg-[#eedad9]/75',
    tabActive: 'bg-[#b3455d]/14 text-[#781f33] border-[#b3455d]/45',
    toggleOff: 'bg-[#d8b8c0]',
    toggleOn: 'bg-[#a83e55]',
    toggleKnob: 'bg-white',
    inputBg:
      'bg-[#fffafa] text-[#2e1b20] placeholder:text-[#9c7881] border-[#dcbcc4] focus:border-[#a83e55]',
    emergencyOff:
      'bg-[#a83e55]/10 border-[#a83e55]/30 text-[#6e1c2f] hover:bg-[#a83e55]/16',
    emergencyOn: 'bg-[#a83e55] border-[#862b3f] text-white',
    toastBg: 'bg-[#a83e55]/14 text-[#6d1b2d] border-[#a83e55]/35',
  },
};

const DEFAULT_EMERGENCY_IDS = [
  'shield_deep_recover',
  'route_guard_lite',
  'trunc_heavy_pod',
];

function findPromptByFlexibleId(
  prompts: SillyTavernPromptItem[],
  targetId: string,
): SillyTavernPromptItem | undefined {
  const exact = prompts.find((p) => p.identifier === targetId);
  if (exact) return exact;
  const lower = targetId.toLowerCase();
  return prompts.find(
    (p) =>
      p.identifier.toLowerCase() === lower ||
      p.identifier.toLowerCase().endsWith(`_${lower}`) ||
      p.identifier.toLowerCase().endsWith(`-${lower}`),
  );
}

interface QuickRadioOption {
  label: string;
  itemId: string;
  radioGroup: string;
  siblingIds: string[];
}

function resolveQuickRadioOptions(
  items: LkPrismMetaItem[],
  groupCandidates: RegExp,
  slots: Array<{ label: string; pattern: RegExp }>,
): QuickRadioOption[] {
  const radioItems = items.filter((it) => it.kind === 'radio');
  if (radioItems.length === 0) return [];

  // Group radio items by radioGroup
  const byGroup = new Map<string, LkPrismMetaItem[]>();
  for (const it of radioItems) {
    const key = it.radioGroup || `${it.tab}::${it.sec}`;
    const arr = byGroup.get(key) || [];
    arr.push(it);
    byGroup.set(key, arr);
  }

  // Find best matching radioGroup
  let bestGroupKey = '';
  let bestGroupItems: LkPrismMetaItem[] = [];
  let bestScore = 0;

  for (const [groupKey, groupItems] of byGroup.entries()) {
    const combinedText = `${groupKey} ${groupItems
      .map((g) => `${g.tab} ${g.sec} ${g.id} ${g.name} ${g.desc || ''}`)
      .join(' ')}`;
    let score = 0;
    if (groupCandidates.test(combinedText)) score += 3;
    for (const slot of slots) {
      if (
        groupItems.some((g) =>
          slot.pattern.test(`${g.id} ${g.name} ${g.desc || ''}`),
        )
      ) {
        score += 2;
      }
    }
    if (score > bestScore && groupItems.length >= 2) {
      bestScore = score;
      bestGroupKey = groupKey;
      bestGroupItems = groupItems;
    }
  }

  if (bestScore < 3 || bestGroupItems.length === 0) return [];

  const allSiblingIds = bestGroupItems.map((g) => g.id);
  const usedIds = new Set<string>();
  const resolved: QuickRadioOption[] = [];

  for (const slot of slots) {
    const found = bestGroupItems.find(
      (g) =>
        !usedIds.has(g.id) &&
        slot.pattern.test(`${g.id} ${g.name} ${g.desc || ''}`),
    );
    if (found) {
      usedIds.add(found.id);
      resolved.push({
        label: slot.label,
        itemId: found.id,
        radioGroup: bestGroupKey,
        siblingIds: allSiblingIds,
      });
    }
  }

  // If fewer than 2 matched by slot patterns, show up to 3 actual items from that group
  if (resolved.length < 2) {
    return bestGroupItems.slice(0, 3).map((g) => ({
      label: g.name,
      itemId: g.id,
      radioGroup: bestGroupKey,
      siblingIds: allSiblingIds,
    }));
  }

  return resolved;
}

function resolveAntiGodmodItem(
  items: LkPrismMetaItem[],
  prompts: SillyTavernPromptItem[],
): { id: string; name: string; desc?: string } | null {
  const re =
    /cướp\s*lời|viết\s*thay|cấm\s*viết\s*thay|anti[_\s-]?godmod|no[_\s-]?impersonat|player[_\s-]?agency|no[_\s-]?user[_\s-]?speak|speak[_\s-]?for[_\s-]?user|ban[_\s-]?godmod/i;
  const fromMeta = items.find((it) =>
    re.test(`${it.id} ${it.name} ${it.desc || ''}`),
  );
  if (fromMeta) {
    return { id: fromMeta.id, name: fromMeta.name, desc: fromMeta.desc };
  }
  const fromPrompts = prompts.find(
    (p) => !p.isMarker && re.test(`${p.identifier} ${p.name}`),
  );
  if (fromPrompts) {
    return { id: fromPrompts.identifier, name: fromPrompts.name };
  }
  return null;
}

export interface KinhGioiFloatingOrbProps {
  onOpen: () => void;
  presetName?: string;
}

export const KinhGioiFloatingOrb = memo(function KinhGioiFloatingOrb({
  onOpen,
  presetName,
}: KinhGioiFloatingOrbProps) {
  const [dimmed, setDimmed] = useState(false);
  const timerRef = useRef<number | null>(null);

  const scheduleDim = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    setDimmed(false);
    timerRef.current = window.setTimeout(() => {
      setDimmed(true);
    }, 3600);
  }, []);

  useEffect(() => {
    scheduleDim();
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, [scheduleDim]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <button
      type="button"
      onClick={() => {
        scheduleDim();
        onOpen();
      }}
      onPointerEnter={() => setDimmed(false)}
      onPointerLeave={scheduleDim}
      onFocus={() => setDimmed(false)}
      onBlur={scheduleDim}
      title={`Mở Phòng Chiếu Kính Giới${presetName ? ` (${presetName})` : ''}`}
      aria-label="Mở Phòng Chiếu Kính Giới"
      className={`fixed right-3 bottom-24 sm:right-5 sm:bottom-28 z-[64] flex h-12 w-12 items-center justify-center rounded-full border border-sky-300/35 bg-[#0e192e]/82 text-xl shadow-[0_10px_28px_-8px_rgba(2,8,23,0.85)] backdrop-blur-md transition-all duration-300 hover:scale-105 hover:border-sky-300/65 hover:bg-[#132340]/95 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
        dimmed ? 'opacity-40 hover:opacity-100 focus-visible:opacity-100' : 'opacity-95'
      }`}
    >
      <span aria-hidden="true" className="leading-none select-none">
        🪞
      </span>
      <span
        aria-hidden="true"
        className="absolute top-0.5 right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#0c1424]"
      />
    </button>,
    document.body,
  );
});

export interface KinhGioiStudioModalProps {
  open: boolean;
  onClose: () => void;
  pack: SillyTavernPresetPack;
  onUpdatePack: (
    updater: (prevPack: SillyTavernPresetPack) => SillyTavernPresetPack,
    notice?: string,
  ) => void;
  onNotify?: (msg: string, type?: 'info' | 'err') => void;
}

export const KinhGioiStudioModal = memo(function KinhGioiStudioModal({
  open,
  onClose,
  pack,
  onUpdatePack,
  onNotify,
}: KinhGioiStudioModalProps) {
  const meta = pack.lkPrismMeta;
  const [activeTabId, setActiveTabId] = useState<string>('__quick__');
  const [textDrafts, setTextDrafts] = useState<Record<string, string>>({});
  const [inlineToast, setInlineToast] = useState<string>('');
  const toastTimerRef = useRef<number | null>(null);

  const stRegexVersion = useSyncExternalStore(
    subscribeSillyTavernRegexRules,
    getSillyTavernRegexVersion,
    getSillyTavernRegexVersion,
  );

  const activeSkinId = useMemo<KinhGioiSkinId>(
    () => detectActiveKinhGioiSkin(),
    [stRegexVersion, open],
  );
  const [skinOverride, setSkinOverride] = useState<KinhGioiSkinId | null>(null);
  const effectiveSkinId = skinOverride ?? activeSkinId;
  const theme = SKIN_PALETTES[effectiveSkinId];

  useEffect(() => {
    setSkinOverride(null);
  }, [activeSkinId, open]);

  // Sync text slot drafts whenever modal opens or pack changes
  useEffect(() => {
    if (!open || !meta) return;
    const nextDrafts: Record<string, string> = {};
    for (const item of meta.items) {
      if (item.kind !== 'text') continue;
      const found = findPromptByFlexibleId(pack.prompts, item.id);
      nextDrafts[item.id] = found?.content ?? '';
    }
    setTextDrafts(nextDrafts);
  }, [open, pack.id, pack.prompts, meta]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const flashNotice = useCallback(
    (msg: string) => {
      setInlineToast(msg);
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      toastTimerRef.current = window.setTimeout(() => {
        setInlineToast('');
      }, 2600);
      onNotify?.(msg);
    },
    [onNotify],
  );

  const promptEnabledMap = useMemo(() => {
    const map = new Map<string, boolean>();
    for (const p of pack.prompts) {
      map.set(p.identifier, Boolean(p.enabled));
    }
    return map;
  }, [pack.prompts]);

  const isPromptEnabled = useCallback(
    (id: string): boolean => {
      if (promptEnabledMap.has(id)) return Boolean(promptEnabledMap.get(id));
      const flex = findPromptByFlexibleId(pack.prompts, id);
      return Boolean(flex?.enabled);
    },
    [promptEnabledMap, pack.prompts],
  );

  const activeCount = useMemo(() => countActiveSillyTavernPrompts(pack), [pack]);
  const totalCount = useMemo(() => countContentSillyTavernPrompts(pack), [pack]);
  const activeTokens = useMemo(() => estimateActivePackTokens(pack), [pack]);

  const intimacyOptions = useMemo(
    () =>
      meta
        ? resolveQuickRadioOptions(
            meta.items,
            /thân\s*mật|intimacy|nsfw|r18|adult|tình\s*cảm|mức\s*độ/i,
            [
              {
                label: 'Chính kịch',
                pattern: /chính\s*kịch|sfw|clean|drama|nhẹ|thuần|plot/i,
              },
              {
                label: 'Tự nhiên',
                pattern: /tự\s*nhiên|natural|balance|vừa|mập\s*mờ|soft|romantic/i,
              },
              {
                label: 'Mở hết cỡ',
                pattern:
                  /mở\s*hết|hết\s*cỡ|full|max|uncensored|explicit|r18|nsfw|tối\s*đa|không\s*giới\s*hạn/i,
              },
            ],
          )
        : [],
    [meta],
  );

  const cotDepthOptions = useMemo(
    () =>
      meta
        ? resolveQuickRadioOptions(
            meta.items,
            /suy\s*luận|cot|tư\s*duy|reasoning|nhịp|bước|think/i,
            [
              {
                label: '4 nhịp',
                pattern: /\b4\b|4\s*nhịp|4\s*bước|fast|lite|nhanh|gọn/i,
              },
              {
                label: '8 bước',
                pattern: /\b8\b|8\s*bước|std|standard|chuẩn|cân\s*bằng|mid/i,
              },
              {
                label: '12 bước sâu',
                pattern: /\b12\b|12\s*bước|deep|sâu|full|heavy|chuyên\s*sâu/i,
              },
            ],
          )
        : [],
    [meta],
  );

  const antiGodmodItem = useMemo(
    () => (meta ? resolveAntiGodmodItem(meta.items, pack.prompts) : null),
    [meta, pack.prompts],
  );

  const emergencyIds = useMemo(() => {
    const rawIds =
      meta?.emergencyIds && meta.emergencyIds.length > 0
        ? meta.emergencyIds
        : DEFAULT_EMERGENCY_IDS;
    return rawIds.map((id) => {
      const matched = findPromptByFlexibleId(pack.prompts, id);
      return matched ? matched.identifier : id;
    });
  }, [meta, pack.prompts]);

  const emergencyEnabledCount = useMemo(
    () => emergencyIds.filter((id) => isPromptEnabled(id)).length,
    [emergencyIds, isPromptEnabled],
  );
  const isEmergencyAllOn =
    emergencyIds.length > 0 && emergencyEnabledCount === emergencyIds.length;

  const isBundleActive = useCallback(
    (bundle: LkPrismMetaBundle): boolean => {
      const checkEn = bundle.enable.filter((id) =>
        Boolean(findPromptByFlexibleId(pack.prompts, id)),
      );
      const checkDis = bundle.disable.filter((id) =>
        Boolean(findPromptByFlexibleId(pack.prompts, id)),
      );
      if (checkEn.length === 0 && checkDis.length === 0) return false;
      return (
        checkEn.every((id) => isPromptEnabled(id)) &&
        checkDis.every((id) => !isPromptEnabled(id))
      );
    },
    [pack.prompts, isPromptEnabled],
  );

  // --- Mutation Handlers ---
  const handleApplyBundle = (bundle: LkPrismMetaBundle) => {
    const enableSet = new Set(
      bundle.enable.map(
        (id) => findPromptByFlexibleId(pack.prompts, id)?.identifier || id,
      ),
    );
    const disableSet = new Set(
      bundle.disable.map(
        (id) => findPromptByFlexibleId(pack.prompts, id)?.identifier || id,
      ),
    );

    onUpdatePack((prev) => ({
      ...prev,
      prompts: prev.prompts.map((item) => {
        if (item.isMarker) return item;
        if (enableSet.has(item.identifier)) {
          return item.enabled ? item : { ...item, enabled: true };
        }
        if (disableSet.has(item.identifier)) {
          return item.enabled ? { ...item, enabled: false } : item;
        }
        return item;
      }),
    }));
    flashNotice(`Đã áp dụng phối cảnh "${bundle.name}".`);
  };

  const handleToggleItem = (itemId: string) => {
    const resolvedId =
      findPromptByFlexibleId(pack.prompts, itemId)?.identifier || itemId;
    onUpdatePack((prev) => ({
      ...prev,
      prompts: prev.prompts.map((p) =>
        p.identifier === resolvedId && !p.isMarker
          ? { ...p, enabled: !p.enabled }
          : p,
      ),
    }));
  };

  const handleSelectRadio = (
    targetId: string,
    siblingIds: string[],
    label?: string,
  ) => {
    const resolvedTarget =
      findPromptByFlexibleId(pack.prompts, targetId)?.identifier || targetId;
    const siblingSet = new Set(
      siblingIds.map(
        (id) => findPromptByFlexibleId(pack.prompts, id)?.identifier || id,
      ),
    );
    siblingSet.add(resolvedTarget);

    onUpdatePack((prev) => ({
      ...prev,
      prompts: prev.prompts.map((p) => {
        if (p.isMarker || !siblingSet.has(p.identifier)) return p;
        const shouldEnable = p.identifier === resolvedTarget;
        return p.enabled === shouldEnable ? p : { ...p, enabled: shouldEnable };
      }),
    }));
    if (label) {
      flashNotice(`Đã chuyển sang "${label}".`);
    }
  };

  const handleToggleEmergency = () => {
    const targetSet = new Set(emergencyIds);
    const nextEnabled = !isEmergencyAllOn;
    onUpdatePack((prev) => ({
      ...prev,
      prompts: prev.prompts.map((p) =>
        !p.isMarker && targetSet.has(p.identifier)
          ? { ...p, enabled: nextEnabled }
          : p,
      ),
    }));
    flashNotice(
      nextEnabled
        ? 'Đã bật combo Cấp cứu 1 bấm (chống từ chối & chống cắt ngang).'
        : 'Đã tắt combo Cấp cứu 1 bấm.',
    );
  };

  const handleSelectSkin = (skinId: KinhGioiSkinId) => {
    setSkinOverride(skinId);
    const skinMeta = KINH_GIOI_SKINS.find((s) => s.id === skinId);
    const res = applyKinhGioiSkinToRegexRules(skinId);
    if (skinId === 'kinh_uyen') {
      flashNotice('Đã chuyển giao diện về Kính Uyên (mặc định).');
    } else if (res.matchedRuleName) {
      flashNotice(`Đã bật skin "${skinMeta?.name || skinId}" trên khung truyện.`);
    } else {
      flashNotice(
        `Đã đổi bảng màu Phòng Chiếu sang "${skinMeta?.name || skinId}".`,
      );
    }
  };

  const handleSaveTextSlot = (item: LkPrismMetaItem) => {
    const nextContent = textDrafts[item.id] ?? '';
    const existing = findPromptByFlexibleId(pack.prompts, item.id);
    onUpdatePack((prev) => {
      if (existing) {
        return {
          ...prev,
          prompts: prev.prompts.map((p) =>
            p.identifier === existing.identifier
              ? { ...p, content: nextContent, enabled: true }
              : p,
          ),
        };
      }
      return {
        ...prev,
        prompts: [
          ...prev.prompts,
          {
            identifier: item.id,
            name: item.name,
            role: 'system',
            content: nextContent,
            enabled: true,
          },
        ],
      };
    });
    flashNotice(`Đã lưu & bật "${item.name}".`);
  };

  const handleDisableTextSlot = (item: LkPrismMetaItem) => {
    const existing = findPromptByFlexibleId(pack.prompts, item.id);
    if (!existing) return;
    onUpdatePack((prev) => ({
      ...prev,
      prompts: prev.prompts.map((p) =>
        p.identifier === existing.identifier ? { ...p, enabled: false } : p,
      ),
    }));
    flashNotice(`Đã tắt "${item.name}".`);
  };

  // Group items for the currently selected deep tab by `sec`
  const activeTabSections = useMemo(() => {
    if (!meta || activeTabId === '__quick__') return [];
    const tabItems = meta.items.filter((it) => it.tab === activeTabId);
    const secOrder: string[] = [];
    const bySec = new Map<string, LkPrismMetaItem[]>();
    for (const item of tabItems) {
      const secKey = item.sec || 'Thiết lập chung';
      if (!bySec.has(secKey)) {
        secOrder.push(secKey);
        bySec.set(secKey, []);
      }
      bySec.get(secKey)!.push(item);
    }
    return secOrder.map((secName) => ({
      secName,
      items: bySec.get(secName)!,
    }));
  }, [meta, activeTabId]);

  // Precompute all radioGroup sibling IDs across the entire meta for accurate radio exclusivity
  const radioGroupSiblingsMap = useMemo(() => {
    const map = new Map<string, string[]>();
    if (!meta) return map;
    for (const it of meta.items) {
      if (it.kind !== 'radio') continue;
      const gKey = it.radioGroup || `${it.tab}::${it.sec}`;
      const list = map.get(gKey) || [];
      list.push(it.id);
      map.set(gKey, list);
    }
    return map;
  }, [meta]);

  if (!open || !meta || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[92] flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Phòng Chiếu Kính Giới"
    >
      {/* Frosted backdrop */}
      <div
        className={`fixed inset-0 ${theme.backdrop} backdrop-blur-sm transition-opacity`}
        onClick={onClose}
      />

      {/* Bottom Sheet (mobile) / Centered Studio Console (desktop) */}
      <div
        className={`relative z-10 flex max-h-[88dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border sm:max-h-[86vh] sm:rounded-3xl backdrop-blur-xl transition-colors duration-200 ${theme.sheet}`}
      >
        {/* Mobile grab handle */}
        <div className="flex justify-center pt-2.5 pb-1 sm:hidden">
          <span className={`h-1.5 w-10 rounded-full ${theme.handle}`} />
        </div>

        {/* Compact Studio Header */}
        <div
          className={`shrink-0 border-b px-4 pt-2 pb-3 sm:px-5 sm:pt-4 ${theme.headerBg} ${theme.divider}`}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span aria-hidden="true" className="text-lg leading-none">
                  🪞
                </span>
                <h2
                  className={`truncate text-base font-bold tracking-tight sm:text-lg ${theme.title}`}
                >
                  {meta.title || 'Phòng Chiếu Kính Giới'}
                </h2>
              </div>
              <div
                className={`mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs tabular-nums ${theme.muted}`}
              >
                <span className="truncate max-w-[180px] sm:max-w-[280px]">
                  {pack.name}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {activeCount}/{totalCount} bật
                </span>
                <span aria-hidden="true">·</span>
                <span>~{activeTokens.toLocaleString('vi-VN')} tok</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng Phòng Chiếu Kính Giới"
              className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-colors active:scale-95 ${theme.surface} ${theme.surfaceHover}`}
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>

          {/* Multi-Row Visible Tab Bar: Quick Screen + 5 Deep Tabs (all 6 visible on mobile) */}
          <div
            role="tablist"
            aria-label="Khu vực điều khiển Kính Giới"
            className="mt-2.5 grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap sm:items-center"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTabId === '__quick__'}
              onClick={() => setActiveTabId('__quick__')}
              className={`inline-flex min-h-[38px] items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-center text-[11px] sm:px-3 sm:text-xs font-semibold leading-tight transition-colors active:scale-[0.98] ${
                activeTabId === '__quick__'
                  ? theme.tabActive
                  : `${theme.surface} ${theme.tabInactive}`
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" />
              <span className="line-clamp-2">Phối cảnh</span>
            </button>

            {meta.tabs.map((tab) => {
              const isSelected = activeTabId === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTabId(tab.id)}
                  className={`inline-flex min-h-[38px] items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-center text-[11px] sm:px-3 sm:text-xs font-semibold leading-tight transition-colors active:scale-[0.98] ${
                    isSelected
                      ? theme.tabActive
                      : `${theme.surface} ${theme.tabInactive}`
                  }`}
                >
                  {tab.icon && (
                    <span aria-hidden="true" className="shrink-0 leading-none">
                      {tab.icon}
                    </span>
                  )}
                  <span className="line-clamp-2">{tab.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Inline Non-Blocking Status Banner */}
        {inlineToast && (
          <div
            role="status"
            aria-live="polite"
            className={`shrink-0 border-b px-4 py-2 text-xs font-medium sm:px-5 ${theme.toastBg} ${theme.divider}`}
          >
            {inlineToast}
          </div>
        )}

        {/* Scrollable Studio Body */}
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5 sm:py-5 space-y-6">
          {activeTabId === '__quick__' ? (
            <>
              {/* 1. 1-Tap Bundles Grid */}
              {meta.bundles.length > 0 && (
                <section className="space-y-2.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className={`text-sm font-bold ${theme.title}`}>
                      Phối cảnh 1 bấm
                    </h3>
                    <span className={`text-xs tabular-nums ${theme.muted}`}>
                      {meta.bundles.length} kịch bản
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {meta.bundles.map((bundle) => {
                      const active = isBundleActive(bundle);
                      return (
                        <button
                          key={bundle.id}
                          type="button"
                          onClick={() => handleApplyBundle(bundle)}
                          aria-pressed={active}
                          className={`group flex min-h-[74px] flex-col justify-between rounded-2xl border p-3 text-left transition-all duration-150 active:scale-[0.985] ${
                            active
                              ? theme.surfaceActive
                              : `${theme.surface} ${theme.surfaceHover}`
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span
                              className={`text-xs font-bold leading-snug sm:text-[13px] ${
                                active ? '' : theme.title
                              }`}
                            >
                              {bundle.icon ? `${bundle.icon} ` : ''}
                              {bundle.name}
                            </span>
                            {active && (
                              <Check
                                className={`h-3.5 w-3.5 shrink-0 ${theme.accentText}`}
                              />
                            )}
                          </div>
                          {bundle.desc && (
                            <p
                              className={`mt-1.5 line-clamp-2 text-[11px] leading-relaxed ${
                                active ? 'opacity-85' : theme.muted
                              }`}
                            >
                              {bundle.desc}
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* 2. Quick 1-Tap Controls */}
              <section
                className={`space-y-4 border-t pt-5 ${theme.divider}`}
              >
                <h3 className={`text-sm font-bold ${theme.title}`}>
                  Chỉnh nhanh 1 chạm
                </h3>

                {/* Intimacy Segmented Selector */}
                {intimacyOptions.length > 0 && (
                  <div className="space-y-1.5">
                    <div className={`text-xs font-semibold ${theme.subtle}`}>
                      Mức độ thân mật
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {intimacyOptions.map((opt) => {
                        const active = isPromptEnabled(opt.itemId);
                        return (
                          <button
                            key={opt.itemId}
                            type="button"
                            aria-pressed={active}
                            onClick={() =>
                              handleSelectRadio(
                                opt.itemId,
                                opt.siblingIds,
                                opt.label,
                              )
                            }
                            className={`min-h-[44px] rounded-xl border px-2.5 text-xs font-semibold transition-colors active:scale-[0.985] ${
                              active
                                ? theme.surfaceActive
                                : `${theme.surface} ${theme.surfaceHover}`
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* CoT Depth Segmented Selector */}
                {cotDepthOptions.length > 0 && (
                  <div className="space-y-1.5">
                    <div className={`text-xs font-semibold ${theme.subtle}`}>
                      Độ sâu suy luận
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {cotDepthOptions.map((opt) => {
                        const active = isPromptEnabled(opt.itemId);
                        return (
                          <button
                            key={opt.itemId}
                            type="button"
                            aria-pressed={active}
                            onClick={() =>
                              handleSelectRadio(
                                opt.itemId,
                                opt.siblingIds,
                                opt.label,
                              )
                            }
                            className={`min-h-[44px] rounded-xl border px-2.5 text-xs font-semibold transition-colors active:scale-[0.985] ${
                              active
                                ? theme.surfaceActive
                                : `${theme.surface} ${theme.surfaceHover}`
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Anti-Godmodding Quick Toggle */}
                {antiGodmodItem && (() => {
                  const enabled = isPromptEnabled(antiGodmodItem.id);
                  return (
                    <button
                      type="button"
                      role="switch"
                      aria-checked={enabled}
                      onClick={() => {
                        handleToggleItem(antiGodmodItem.id);
                        flashNotice(
                          enabled
                            ? 'Đã tắt chế độ Chống cướp lời.'
                            : 'Đã bật chế độ Chống cướp lời (cấm viết thay).',
                        );
                      }}
                      className={`flex min-h-[54px] w-full items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition-colors active:scale-[0.99] ${
                        enabled
                          ? theme.surfaceActive
                          : `${theme.surface} ${theme.surfaceHover}`
                      }`}
                    >
                      <div className="min-w-0">
                        <div className={`text-xs font-bold sm:text-[13px] ${enabled ? '' : theme.title}`}>
                          Chống cướp lời
                        </div>
                        <div className={`mt-0.5 text-[11px] ${enabled ? 'opacity-80' : theme.muted}`}>
                          {antiGodmodItem.desc ||
                            'Cấm AI tự ý viết lời thoại hay hành động thay nhân vật chính'}
                        </div>
                      </div>
                      <span
                        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                          enabled ? theme.toggleOn : theme.toggleOff
                        }`}
                      >
                        <span
                          className={`inline-block h-4.5 w-4.5 transform rounded-full shadow transition-transform ${
                            theme.toggleKnob
                          } ${enabled ? 'translate-x-5.5' : 'translate-x-1'}`}
                        />
                      </span>
                    </button>
                  );
                })()}

                {/* 6 Skin Palette Switcher */}
                <div className="space-y-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className={`text-xs font-semibold ${theme.subtle}`}>
                      Giao diện khung truyện (6 skin)
                    </span>
                    <span className={`text-[11px] ${theme.muted}`}>
                      {KINH_GIOI_SKINS.find((s) => s.id === effectiveSkinId)
                        ?.name || 'Kính Uyên'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {KINH_GIOI_SKINS.map((skin) => {
                      const active = effectiveSkinId === skin.id;
                      return (
                        <button
                          key={skin.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => handleSelectSkin(skin.id)}
                          className={`flex min-h-[52px] items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-all active:scale-[0.985] ${
                            active
                              ? theme.surfaceActive
                              : `${theme.surface} ${theme.surfaceHover}`
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className="relative inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-black/15 shadow-inner"
                            style={{ backgroundColor: skin.swatchBg }}
                          >
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: skin.swatchAccent }}
                            />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-xs font-bold">
                              {skin.shortName}
                            </span>
                            <span
                              className={`block truncate text-[10.5px] ${
                                active ? 'opacity-80' : theme.muted
                              }`}
                            >
                              {skin.subtitle}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* 3. Emergency 1-Tap Rescue Bar */}
              <section className={`border-t pt-5 ${theme.divider}`}>
                <button
                  type="button"
                  onClick={handleToggleEmergency}
                  aria-pressed={isEmergencyAllOn}
                  className={`flex min-h-[58px] w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-all active:scale-[0.99] ${
                    isEmergencyAllOn ? theme.emergencyOn : theme.emergencyOff
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="text-lg leading-none" aria-hidden="true">
                      🚑
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold sm:text-[13px]">
                        Cấp cứu 1 bấm
                      </div>
                      <div className="mt-0.5 text-[11px] opacity-85">
                        Chống từ chối &amp; chống cắt ngang ({emergencyEnabledCount}/
                        {emergencyIds.length} thành phần đang bật)
                      </div>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5 text-xs font-bold whitespace-nowrap">
                    <ShieldAlert className="h-4 w-4 shrink-0" />
                    <span>{isEmergencyAllOn ? 'Đang bật' : 'Bật ngay'}</span>
                  </div>
                </button>
              </section>
            </>
          ) : (
            /* Deep 5-Tab Mixer */
            <div className="space-y-6">
              {activeTabSections.length === 0 ? (
                <p className={`py-8 text-center text-xs ${theme.muted}`}>
                  Không có mục điều chỉnh nào trong tab này.
                </p>
              ) : (
                activeTabSections.map(({ secName, items }, secIdx) => {
                  // Group consecutive/matching radio items together cleanly while preserving order
                  const renderedGroups: Array<
                    | { kind: 'radio_group'; groupKey: string; items: LkPrismMetaItem[] }
                    | { kind: 'single'; item: LkPrismMetaItem }
                  > = [];
                  const seenRadioGroups = new Set<string>();

                  for (const item of items) {
                    if (item.kind === 'radio') {
                      const gKey = item.radioGroup || `${item.tab}::${item.sec}`;
                      if (seenRadioGroups.has(gKey)) continue;
                      seenRadioGroups.add(gKey);
                      const groupItems = items.filter(
                        (it) =>
                          it.kind === 'radio' &&
                          (it.radioGroup || `${it.tab}::${it.sec}`) === gKey,
                      );
                      renderedGroups.push({
                        kind: 'radio_group',
                        groupKey: gKey,
                        items: groupItems,
                      });
                    } else {
                      renderedGroups.push({ kind: 'single', item });
                    }
                  }

                  return (
                    <section
                      key={secName}
                      className={`space-y-2.5 ${
                        secIdx > 0 ? `border-t pt-5 ${theme.divider}` : ''
                      }`}
                    >
                      <h3 className={`text-xs font-bold tracking-wide ${theme.accentText}`}>
                        {secName}
                      </h3>

                      <div className="space-y-2">
                        {renderedGroups.map((entry) => {
                          if (entry.kind === 'radio_group') {
                            const siblingIds =
                              radioGroupSiblingsMap.get(entry.groupKey) ||
                              entry.items.map((x) => x.id);
                            return (
                              <div
                                key={entry.groupKey}
                                role="radiogroup"
                                aria-label={secName}
                                className="grid grid-cols-1 gap-2 sm:grid-cols-2"
                              >
                                {entry.items.map((rItem) => {
                                  const active = isPromptEnabled(rItem.id);
                                  return (
                                    <button
                                      key={rItem.id}
                                      type="button"
                                      role="radio"
                                      aria-checked={active}
                                      onClick={() =>
                                        handleSelectRadio(
                                          rItem.id,
                                          siblingIds,
                                          rItem.name,
                                        )
                                      }
                                      className={`flex min-h-[50px] items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors active:scale-[0.99] ${
                                        active
                                          ? theme.surfaceActive
                                          : `${theme.surface} ${theme.surfaceHover}`
                                      }`}
                                    >
                                      <span
                                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                                          active
                                            ? 'border-current'
                                            : 'border-current opacity-40'
                                        }`}
                                      >
                                        {active && (
                                          <span className="h-2 w-2 rounded-full bg-current" />
                                        )}
                                      </span>
                                      <span className="min-w-0 flex-1">
                                        <span className="block text-xs font-bold leading-snug">
                                          {rItem.name}
                                        </span>
                                        {rItem.desc && (
                                          <span
                                            className={`mt-0.5 block text-[11px] leading-relaxed ${
                                              active ? 'opacity-80' : theme.muted
                                            }`}
                                          >
                                            {rItem.desc}
                                          </span>
                                        )}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            );
                          }

                          const item = entry.item;

                          if (item.kind === 'text') {
                            const enabled = isPromptEnabled(item.id);
                            const draft = textDrafts[item.id] ?? '';
                            return (
                              <div
                                key={item.id}
                                className={`space-y-2 rounded-2xl border p-3.5 ${theme.surface}`}
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="min-w-0">
                                    <div className={`text-xs font-bold ${theme.title}`}>
                                      {item.name}
                                    </div>
                                    {item.desc && (
                                      <p className={`mt-0.5 text-[11px] ${theme.muted}`}>
                                        {item.desc}
                                      </p>
                                    )}
                                  </div>
                                  <span
                                    className={`text-[11px] font-semibold tabular-nums ${
                                      enabled ? theme.accentText : theme.muted
                                    }`}
                                  >
                                    {enabled ? 'Đang bật' : 'Đang tắt'} ·{' '}
                                    {draft.length.toLocaleString('vi-VN')} ký tự
                                  </span>
                                </div>

                                <textarea
                                  value={draft}
                                  onChange={(e) =>
                                    setTextDrafts((prev) => ({
                                      ...prev,
                                      [item.id]: e.target.value,
                                    }))
                                  }
                                  rows={3}
                                  placeholder={
                                    item.placeholder ||
                                    `Nhập chỉ dẫn riêng cho ${item.name}...`
                                  }
                                  className={`w-full rounded-xl border p-2.5 text-xs leading-relaxed focus:outline-none ${theme.inputBg}`}
                                />

                                <div className="flex items-center justify-end gap-2">
                                  {enabled && (
                                    <button
                                      type="button"
                                      onClick={() => handleDisableTextSlot(item)}
                                      className={`min-h-[38px] rounded-xl border px-3 text-xs font-semibold transition-colors ${theme.surface} ${theme.surfaceHover}`}
                                    >
                                      Tắt khe này
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => handleSaveTextSlot(item)}
                                    className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors active:scale-[0.985] ${theme.accentBtn}`}
                                  >
                                    <Save className="h-3.5 w-3.5 shrink-0" />
                                    <span>Lưu &amp; Bật</span>
                                  </button>
                                </div>
                              </div>
                            );
                          }

                          // Standard toggle item
                          const enabled = isPromptEnabled(item.id);
                          return (
                            <button
                              key={item.id}
                              type="button"
                              role="switch"
                              aria-checked={enabled}
                              onClick={() => handleToggleItem(item.id)}
                              className={`flex min-h-[52px] w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors active:scale-[0.99] ${
                                enabled
                                  ? theme.surfaceActive
                                  : `${theme.surface} ${theme.surfaceHover}`
                              }`}
                            >
                              <div className="min-w-0 flex-1">
                                <div
                                  className={`text-xs font-bold leading-snug ${
                                    enabled ? '' : theme.title
                                  }`}
                                >
                                  {item.name}
                                </div>
                                {item.desc && (
                                  <div
                                    className={`mt-0.5 text-[11px] leading-relaxed ${
                                      enabled ? 'opacity-80' : theme.muted
                                    }`}
                                  >
                                    {item.desc}
                                  </div>
                                )}
                              </div>
                              <span
                                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                                  enabled ? theme.toggleOn : theme.toggleOff
                                }`}
                              >
                                <span
                                  className={`inline-block h-4.5 w-4.5 transform rounded-full shadow transition-transform ${
                                    theme.toggleKnob
                                  } ${enabled ? 'translate-x-5.5' : 'translate-x-1'}`}
                                />
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </section>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
});
