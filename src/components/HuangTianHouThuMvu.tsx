import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Compass,
  Flame,
  HeartHandshake,
  Package,
  Scale,
  ScrollText,
  Shield,
  Sparkles,
  Swords,
  Users,
  X,
} from 'lucide-react';
import type {
  HuangTianHouThuThemeId,
  MvuHuangTianHouThuMeta,
  MvuSnapshot,
} from '../types/ark';
import {
  HUANG_TIAN_HOU_THU_THEMES,
  getHuangTianHouThuThemePreset,
} from '../data/huangTianHouThuLorebook';
import { createDefaultHuangTianHouThuMeta } from '../utils/huangTianHouThuMvuHelper';
import { ResolvedAvatarImage } from './ResolvedAvatarImage';

interface HuangTianHouThuMvuProps {
  snapshot: MvuSnapshot | null;
  mcName: string;
  mcAvatarData?: string;
  storyDateLabel?: string;
  currentPageIndex?: number;
  sourcePageIndex?: number | null;
  isLiveStream?: boolean;
  onClose: () => void;
  onInjectAction?: (text: string) => void;
}

type HthtTabId = 'destiny' | 'arts' | 'bonds' | 'world';

interface ThemeClassPalette {
  shell: string;
  header: string;
  card: string;
  subCard: string;
  border: string;
  text: string;
  muted: string;
  accentText: string;
  accentBadge: string;
  tabActive: string;
  tabIdle: string;
  barTrack: string;
  barFill: string;
  barJade: string;
  barCrimson: string;
  quoteBox: string;
  actionBtn: string;
}

const THEME_PALETTES: Record<HuangTianHouThuThemeId, ThemeClassPalette> = {
  cm: {
    shell: 'bg-[#17181c] text-[#eee4cd] border-[#69604d]/60',
    header: 'bg-[#111216] border-[#69604d]/50',
    card: 'bg-[#202228] border-[#69604d]/45',
    subCard: 'bg-[#17181c]/90 border-[#69604d]/35',
    border: 'border-[#69604d]/45',
    text: 'text-[#eee4cd]',
    muted: 'text-[#c4b89e]',
    accentText: 'text-[#dcc58d]',
    accentBadge: 'bg-[#dcc58d]/15 text-[#dcc58d] border-[#dcc58d]/40',
    tabActive: 'bg-[#dcc58d]/18 text-[#dcc58d] border-[#dcc58d]/60',
    tabIdle: 'bg-[#202228]/60 text-[#c4b89e] border-[#69604d]/35 hover:border-[#dcc58d]/40',
    barTrack: 'bg-[#111216]',
    barFill: 'bg-[#dcc58d]',
    barJade: 'bg-[#62b39b]',
    barCrimson: 'bg-[#c96256]',
    quoteBox: 'bg-[#111216]/90 border-[#62b39b]/45 text-[#d7efe6]',
    actionBtn: 'bg-[#dcc58d]/15 hover:bg-[#dcc58d]/25 text-[#eee4cd] border-[#dcc58d]/45',
  },
  qm: {
    shell: 'bg-[#221b19] text-[#ecddc4] border-[#755347]/65',
    header: 'bg-[#191513] border-[#755347]/55',
    card: 'bg-[#2b211d] border-[#755347]/50',
    subCard: 'bg-[#1f1816]/90 border-[#755347]/40',
    border: 'border-[#755347]/50',
    text: 'text-[#ecddc4]',
    muted: 'text-[#c8ab93]',
    accentText: 'text-[#de9878]',
    accentBadge: 'bg-[#de9878]/15 text-[#f2b89b] border-[#de9878]/45',
    tabActive: 'bg-[#de9878]/20 text-[#f2b89b] border-[#de9878]/65',
    tabIdle: 'bg-[#2b211d]/70 text-[#c8ab93] border-[#755347]/35 hover:border-[#de9878]/45',
    barTrack: 'bg-[#191513]',
    barFill: 'bg-[#de9878]',
    barJade: 'bg-[#b8865b]',
    barCrimson: 'bg-[#d9534f]',
    quoteBox: 'bg-[#191513]/90 border-[#de9878]/45 text-[#f3dac9]',
    actionBtn: 'bg-[#de9878]/15 hover:bg-[#de9878]/25 text-[#ecddc4] border-[#de9878]/45',
  },
  xn: {
    shell: 'bg-[#171c2c] text-[#e0e7f4] border-[#535f81]/65',
    header: 'bg-[#101522] border-[#535f81]/55',
    card: 'bg-[#20253a] border-[#535f81]/50',
    subCard: 'bg-[#141928]/90 border-[#535f81]/40',
    border: 'border-[#535f81]/50',
    text: 'text-[#e0e7f4]',
    muted: 'text-[#acb8d2]',
    accentText: 'text-[#bac9f4]',
    accentBadge: 'bg-[#bac9f4]/15 text-[#d4dffd] border-[#bac9f4]/40',
    tabActive: 'bg-[#bac9f4]/20 text-[#e6ecff] border-[#bac9f4]/65',
    tabIdle: 'bg-[#20253a]/70 text-[#acb8d2] border-[#535f81]/35 hover:border-[#bac9f4]/45',
    barTrack: 'bg-[#101522]',
    barFill: 'bg-[#bac9f4]',
    barJade: 'bg-[#6faec4]',
    barCrimson: 'bg-[#cf6b7e]',
    quoteBox: 'bg-[#101522]/90 border-[#bac9f4]/40 text-[#d8e3fb]',
    actionBtn: 'bg-[#bac9f4]/15 hover:bg-[#bac9f4]/25 text-[#e0e7f4] border-[#bac9f4]/45',
  },
  ft: {
    shell: 'bg-[#eae1cd] text-[#283735] border-[#b7a389]',
    header: 'bg-[#ded3ba] border-[#b7a389]',
    card: 'bg-[#e1d6bf] border-[#b7a389]',
    subCard: 'bg-[#ece4d2] border-[#c4b196]',
    border: 'border-[#b7a389]',
    text: 'text-[#283735]',
    muted: 'text-[#6b5f51]',
    accentText: 'text-[#963e2e]',
    accentBadge: 'bg-[#963e2e]/12 text-[#963e2e] border-[#963e2e]/35',
    tabActive: 'bg-[#963e2e] text-[#f8f2e4] border-[#963e2e]',
    tabIdle: 'bg-[#e1d6bf] text-[#5c5043] border-[#b7a389] hover:border-[#963e2e]/50',
    barTrack: 'bg-[#cfc1a5]',
    barFill: 'bg-[#963e2e]',
    barJade: 'bg-[#3d6b5e]',
    barCrimson: 'bg-[#b33224]',
    quoteBox: 'bg-[#f2ebdc] border-[#963e2e]/40 text-[#4c2821]',
    actionBtn: 'bg-[#963e2e]/12 hover:bg-[#963e2e]/20 text-[#7d2e20] border-[#963e2e]/40',
  },
  yh: {
    shell: 'bg-[#dce5d7] text-[#25443b] border-[#92aa95]',
    header: 'bg-[#cbd9c8] border-[#92aa95]',
    card: 'bg-[#d0ddcc] border-[#92aa95]',
    subCard: 'bg-[#e3ece0] border-[#a5bca8]',
    border: 'border-[#92aa95]',
    text: 'text-[#25443b]',
    muted: 'text-[#496459]',
    accentText: 'text-[#2c6652]',
    accentBadge: 'bg-[#3e7460]/15 text-[#255544] border-[#3e7460]/40',
    tabActive: 'bg-[#3e7460] text-[#f2f7f1] border-[#3e7460]',
    tabIdle: 'bg-[#d0ddcc] text-[#415d52] border-[#92aa95] hover:border-[#3e7460]/55',
    barTrack: 'bg-[#bacbb7]',
    barFill: 'bg-[#3e7460]',
    barJade: 'bg-[#2c7a6b]',
    barCrimson: 'bg-[#a6443a]',
    quoteBox: 'bg-[#e7f0e4] border-[#3e7460]/45 text-[#1f3e34]',
    actionBtn: 'bg-[#3e7460]/15 hover:bg-[#3e7460]/25 text-[#204c3d] border-[#3e7460]/45',
  },
};

const GRAND_STAGES: Array<'Khởi' | 'Thừa' | 'Chuyển' | 'Hợp'> = [
  'Khởi',
  'Thừa',
  'Chuyển',
  'Hợp',
];

function getDangerBadgeClass(danger: string, isLight: boolean): string {
  const d = danger.toLowerCase();
  if (d.includes('tuyệt') || d.includes('cao')) {
    return isLight
      ? 'bg-red-700/15 text-red-800 border-red-700/40'
      : 'bg-red-500/20 text-red-200 border-red-400/45';
  }
  if (d.includes('trung')) {
    return isLight
      ? 'bg-amber-700/15 text-amber-900 border-amber-700/40'
      : 'bg-amber-500/20 text-amber-200 border-amber-400/45';
  }
  return isLight
    ? 'bg-emerald-700/12 text-emerald-900 border-emerald-700/35'
    : 'bg-emerald-500/15 text-emerald-200 border-emerald-400/40';
}

function getKarmaCategoryClass(cat: string, isLight: boolean): string {
  if (cat === 'Oán') {
    return isLight
      ? 'bg-red-700/15 text-red-800 border-red-700/40'
      : 'bg-red-500/20 text-red-200 border-red-400/45';
  }
  if (cat === 'Ân') {
    return isLight
      ? 'bg-emerald-700/15 text-emerald-900 border-emerald-700/40'
      : 'bg-emerald-500/20 text-emerald-200 border-emerald-400/45';
  }
  if (cat === 'Thề') {
    return isLight
      ? 'bg-indigo-700/15 text-indigo-900 border-indigo-700/40'
      : 'bg-indigo-500/20 text-indigo-200 border-indigo-400/45';
  }
  return isLight
    ? 'bg-amber-700/15 text-amber-900 border-amber-700/40'
    : 'bg-amber-500/20 text-amber-200 border-amber-400/45';
}

function getOmenAuspiceClass(auspice: string, isLight: boolean): string {
  if (auspice === 'Cơ duyên') {
    return isLight
      ? 'bg-emerald-700/15 text-emerald-900 border-emerald-700/40'
      : 'bg-emerald-500/20 text-emerald-200 border-emerald-400/45';
  }
  if (auspice === 'Kiếp số') {
    return isLight
      ? 'bg-red-700/15 text-red-800 border-red-700/40'
      : 'bg-red-500/20 text-red-200 border-red-400/45';
  }
  return isLight
    ? 'bg-amber-700/15 text-amber-900 border-amber-700/40'
    : 'bg-amber-500/20 text-amber-200 border-amber-400/45';
}

export const HuangTianHouThuMvu: React.FC<HuangTianHouThuMvuProps> = ({
  snapshot,
  mcName,
  mcAvatarData,
  storyDateLabel,
  currentPageIndex,
  sourcePageIndex,
  isLiveStream,
  onClose,
  onInjectAction,
}) => {
  const meta: MvuHuangTianHouThuMeta = useMemo(() => {
    if (snapshot?.huangTianHouThu) return snapshot.huangTianHouThu;
    return createDefaultHuangTianHouThuMeta(undefined, storyDateLabel, mcName);
  }, [snapshot?.huangTianHouThu, storyDateLabel, mcName]);

  const [activeTab, setActiveTab] = useState<HthtTabId>('destiny');
  const [selectedTheme, setSelectedTheme] = useState<HuangTianHouThuThemeId>(
    meta.theme || 'cm',
  );

  const themePreset = getHuangTianHouThuThemePreset(selectedTheme);
  const palette = THEME_PALETTES[themePreset.id];
  const protag = meta.protagonist;
  const world = meta.world;

  const fireQuickAction = (prompt: string) => {
    if (!onInjectAction) return;
    onInjectAction(prompt);
    onClose();
  };

  const pageLabel =
    typeof sourcePageIndex === 'number' && sourcePageIndex >= 0
      ? `Hồi ${sourcePageIndex + 1}`
      : typeof currentPageIndex === 'number' && currentPageIndex >= 0
        ? `Hồi ${currentPageIndex + 1}`
        : null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 p-2 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Hoàng Thiên Hậu Thổ · Thiên Cơ Ngọc Giản"
      onClick={onClose}
    >
      <div
        className={`relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border shadow-2xl ${palette.shell}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`flex flex-col gap-3 border-b px-4 py-3.5 sm:px-5 ${palette.header}`}>
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className={`h-12 w-12 shrink-0 overflow-hidden rounded-xl border ${palette.border}`}>
                {mcAvatarData ? (
                  <ResolvedAvatarImage
                    src={mcAvatarData}
                    alt={protag.name || mcName}
                    keyHint={`htht_${protag.name || mcName}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className={`flex h-full w-full items-center justify-center text-lg font-bold ${palette.accentText}`}>
                    {(protag.name || mcName || 'Đ').slice(0, 1).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className={`truncate text-base sm:text-lg font-bold tracking-wide ${palette.text}`}>
                    {protag.name || mcName}
                  </h2>
                  <span className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${palette.accentBadge}`}>
                    {protag.systemName}
                  </span>
                  {pageLabel && (
                    <span className={`rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${palette.border} ${palette.muted}`}>
                      {pageLabel}
                      {isLiveStream ? ' · Đang diễn' : ''}
                    </span>
                  )}
                </div>
                <div className={`mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs ${palette.muted}`}>
                  <span>{protag.realm}</span>
                  <span>·</span>
                  <span>{protag.race}</span>
                  <span>·</span>
                  <span>{protag.sect || 'Tán tu'}</span>
                  <span>·</span>
                  <span>{world.time}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng Thiên Cơ Ngọc Giản"
              className={`rounded-lg border p-1.5 transition ${palette.border} ${palette.muted} hover:opacity-100`}
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* 5 Ancient Theme Switcher + Danger Badge */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className={`text-[10px] uppercase tracking-wider font-semibold mr-1 ${palette.muted}`}>
                Cổ phong:
              </span>
              {HUANG_TIAN_HOU_THU_THEMES.map((t) => {
                const active = t.id === selectedTheme;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedTheme(t.id)}
                    title={`${t.name} — ${t.subtitle}`}
                    className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition ${
                      active ? palette.tabActive : palette.tabIdle
                    }`}
                  >
                    {t.name}
                  </button>
                );
              })}
            </div>

            <span
              className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${getDangerBadgeClass(
                world.dangerLevel,
                themePreset.isLight,
              )}`}
            >
              Nguy cơ: {world.dangerLevel}
            </span>
          </div>

          {/* 4 Tabs */}
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {[
              { id: 'destiny' as const, label: 'Bản Mệnh & Tu Vi', icon: Flame },
              { id: 'arts' as const, label: 'Công Pháp & Hành Trang', icon: Swords },
              { id: 'bonds' as const, label: 'Gắn Kết & Nhân Quả', icon: HeartHandshake },
              { id: 'world' as const, label: 'Đại Thế & Thiên Cơ', icon: Compass },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-semibold transition ${
                    active ? palette.tabActive : palette.tabIdle
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-5 space-y-4">
          {/* TAB 1: BẢN MỆNH & TU VI */}
          {activeTab === 'destiny' && (
            <>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {/* Cultivation & Dao Heart */}
                <div className={`rounded-xl border p-3.5 space-y-3 ${palette.card}`}>
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold uppercase tracking-wider ${palette.accentText}`}>
                      Cảnh Giới & Đạo Tâm
                    </span>
                    <span className={`text-xs font-semibold ${palette.text}`}>
                      {protag.realm}
                    </span>
                  </div>

                  {/* Tu vi bar */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className={palette.muted}>Tiến độ Tu vi</span>
                      <span className={`font-semibold tabular-nums ${palette.accentText}`}>
                        {protag.cultivationProgress}%
                      </span>
                    </div>
                    <div className={`h-2 w-full overflow-hidden rounded-full ${palette.barTrack}`}>
                      <div
                        className={`h-full rounded-full transition-all ${palette.barFill}`}
                        style={{ width: `${protag.cultivationProgress}%` }}
                      />
                    </div>
                  </div>

                  {/* Đạo tâm bar */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className={palette.muted}>Đạo tâm</span>
                      <span className={`font-semibold tabular-nums ${palette.text}`}>
                        {protag.daoHeart}/100
                      </span>
                    </div>
                    <div className={`h-2 w-full overflow-hidden rounded-full ${palette.barTrack}`}>
                      <div
                        className={`h-full rounded-full transition-all ${palette.barJade}`}
                        style={{ width: `${protag.daoHeart}%` }}
                      />
                    </div>
                  </div>

                  <div className={`grid grid-cols-1 gap-2 rounded-lg border p-2.5 text-xs ${palette.subCard}`}>
                    <div>
                      <span className={`font-semibold ${palette.accentText}`}>Căn cơ: </span>
                      <span className={palette.text}>{protag.foundation}</span>
                    </div>
                    <div>
                      <span className={`font-semibold ${palette.accentText}`}>Chấp niệm: </span>
                      <span className={palette.text}>{protag.obsession}</span>
                    </div>
                    <div>
                      <span className={`font-semibold ${palette.accentText}`}>Xuất thân: </span>
                      <span className={palette.muted}>
                        {protag.origin} ({protag.gender} · {protag.race})
                      </span>
                    </div>
                  </div>
                </div>

                {/* Vitals & Divine Sense */}
                <div className={`rounded-xl border p-3.5 space-y-2.5 ${palette.card}`}>
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold uppercase tracking-wider ${palette.accentText}`}>
                      Sinh Lực & Thần Thức
                    </span>
                    <span className={`rounded border px-2 py-0.5 text-[11px] font-medium ${palette.border} ${palette.muted}`}>
                      {protag.status}
                    </span>
                  </div>

                  {[
                    { label: 'Sinh mệnh', val: protag.hp, cls: palette.barCrimson },
                    { label: 'Tinh huyết', val: protag.bloodEssence, cls: palette.barCrimson },
                    { label: 'Linh lực', val: protag.spiritPower, cls: palette.barJade },
                    { label: 'Thần thức', val: protag.divineSense, cls: palette.barFill },
                  ].map((v) => (
                    <div key={v.label} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className={palette.muted}>{v.label}</span>
                        <span className={`font-semibold tabular-nums ${palette.text}`}>
                          {v.val}/100
                        </span>
                      </div>
                      <div className={`h-1.5 w-full overflow-hidden rounded-full ${palette.barTrack}`}>
                        <div
                          className={`h-full rounded-full ${v.cls}`}
                          style={{ width: `${v.val}%` }}
                        />
                      </div>
                    </div>
                  ))}

                  <div className={`rounded-lg border p-2.5 text-xs space-y-1 ${palette.subCard}`}>
                    <div>
                      <span className={`font-semibold ${palette.accentText}`}>Thần niệm: </span>
                      <span className={palette.text}>{protag.divineThought}</span>
                    </div>
                    {(protag.appearance || protag.attire) && (
                      <div className={palette.muted}>
                        {[protag.appearance, protag.attire].filter(Boolean).join(' · ')}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Khí Vận */}
              <div className={`rounded-xl border p-3.5 space-y-2.5 ${palette.card}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className={`h-4 w-4 ${palette.accentText}`} />
                    <span className={`text-xs font-bold uppercase tracking-wider ${palette.accentText}`}>
                      Khí Vận & Mệnh Cách ({protag.fortunes.length})
                    </span>
                  </div>
                </div>

                {protag.fortunes.length === 0 ? (
                  <p className={`text-xs italic ${palette.muted}`}>
                    Chưa hiển lộ khí vận hay mệnh cách đặc thù.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {protag.fortunes.map((f) => (
                      <div
                        key={f.name}
                        className={`rounded-lg border p-2.5 space-y-1 ${palette.subCard}`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-xs font-bold ${palette.text}`}>{f.name}</span>
                          <span className={`rounded border px-1.5 py-0.5 text-[10px] ${palette.accentBadge}`}>
                            {f.category}
                          </span>
                        </div>
                        {f.effect && <p className={`text-xs ${palette.muted}`}>{f.effect}</p>}
                        <div className={`flex flex-wrap gap-2 text-[10px] ${palette.muted}`}>
                          <span>Trạng thái: {f.usageStatus}</span>
                          <span>·</span>
                          <span>Áp chế: {f.suppressionStatus}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Bách Nghệ: Đan đạo & Khí đạo */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  { title: 'Đan Đạo', craft: protag.alchemy },
                  { title: 'Khí Đạo', craft: protag.artifactCrafting },
                ].map(({ title, craft }) => (
                  <div key={title} className={`rounded-xl border p-3.5 space-y-2 ${palette.card}`}>
                    <div className="flex items-center justify-between text-xs">
                      <span className={`font-bold uppercase tracking-wider ${palette.accentText}`}>
                        {title}
                      </span>
                      <span className={`font-semibold ${palette.text}`}>{craft.grade}</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className={palette.muted}>Độ thuần thục</span>
                      <span className="font-semibold tabular-nums">{craft.proficiency}%</span>
                    </div>
                    <div className={`h-1.5 w-full overflow-hidden rounded-full ${palette.barTrack}`}>
                      <div
                        className={`h-full rounded-full ${palette.barJade}`}
                        style={{ width: `${craft.proficiency}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* TAB 2: CÔNG PHÁP & HÀNH TRANG */}
          {activeTab === 'arts' && (
            <>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {/* Công pháp */}
                <div className={`rounded-xl border p-3.5 space-y-2.5 ${palette.card}`}>
                  <div className="flex items-center gap-1.5">
                    <BookOpen className={`h-4 w-4 ${palette.accentText}`} />
                    <span className={`text-xs font-bold uppercase tracking-wider ${palette.accentText}`}>
                      Công Pháp ({protag.techniques.length})
                    </span>
                  </div>
                  {protag.techniques.length === 0 ? (
                    <p className={`text-xs italic ${palette.muted}`}>Chưa tu tập công pháp nào.</p>
                  ) : (
                    <div className="space-y-2">
                      {protag.techniques.map((t) => (
                        <div key={t.name} className={`rounded-lg border p-2.5 space-y-1.5 ${palette.subCard}`}>
                          <div className="flex items-center justify-between gap-2">
                            <span className={`text-xs font-bold ${palette.text}`}>{t.name}</span>
                            <span className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${palette.accentBadge}`}>
                              {t.stage} · {t.proficiency}%
                            </span>
                          </div>
                          <div className={`h-1.5 w-full overflow-hidden rounded-full ${palette.barTrack}`}>
                            <div
                              className={`h-full rounded-full ${palette.barFill}`}
                              style={{ width: `${t.proficiency}%` }}
                            />
                          </div>
                          <p className={`text-[11px] ${palette.muted}`}>
                            [{t.category}] {t.description || 'Đang lĩnh ngộ pháp môn.'}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Thần thông */}
                <div className={`rounded-xl border p-3.5 space-y-2.5 ${palette.card}`}>
                  <div className="flex items-center gap-1.5">
                    <Swords className={`h-4 w-4 ${palette.accentText}`} />
                    <span className={`text-xs font-bold uppercase tracking-wider ${palette.accentText}`}>
                      Thần Thông ({protag.divineAbilities.length})
                    </span>
                  </div>
                  {protag.divineAbilities.length === 0 ? (
                    <p className={`text-xs italic ${palette.muted}`}>Chưa lĩnh ngộ thần thông bí thuật.</p>
                  ) : (
                    <div className="space-y-2">
                      {protag.divineAbilities.map((d) => (
                        <div key={d.name} className={`rounded-lg border p-2.5 space-y-1 ${palette.subCard}`}>
                          <div className="flex items-center justify-between gap-2">
                            <span className={`text-xs font-bold ${palette.text}`}>{d.name}</span>
                            <span className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${palette.accentBadge}`}>
                              {d.mastery}
                            </span>
                          </div>
                          <p className={`text-[11px] ${palette.muted}`}>
                            [{d.category}] {d.description || 'Bí thuật sát phạt.'}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Khí vật */}
              <div className={`rounded-xl border p-3.5 space-y-2.5 ${palette.card}`}>
                <div className="flex items-center gap-1.5">
                  <Shield className={`h-4 w-4 ${palette.accentText}`} />
                  <span className={`text-xs font-bold uppercase tracking-wider ${palette.accentText}`}>
                    Khí Vật & Pháp Bảo ({protag.artifacts.length})
                  </span>
                </div>
                {protag.artifacts.length === 0 ? (
                  <p className={`text-xs italic ${palette.muted}`}>Chưa mang theo khí vật hay pháp bảo.</p>
                ) : (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {protag.artifacts.map((a) => (
                      <div key={a.name} className={`rounded-lg border p-2.5 space-y-1.5 ${palette.subCard}`}>
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-xs font-bold ${palette.text}`}>{a.name}</span>
                          <span className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${palette.accentBadge}`}>
                            {a.grade} · {a.category}
                          </span>
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className={palette.muted}>Độ hao tổn ({a.status})</span>
                            <span
                              className={`font-semibold tabular-nums ${
                                a.wear >= 70 ? 'text-red-400' : palette.text
                              }`}
                            >
                              {a.wear}/100
                            </span>
                          </div>
                          <div className={`h-1.5 w-full overflow-hidden rounded-full ${palette.barTrack}`}>
                            <div
                              className={`h-full rounded-full ${
                                a.wear >= 70 ? palette.barCrimson : palette.barJade
                              }`}
                              style={{ width: `${a.wear}%` }}
                            />
                          </div>
                        </div>
                        {a.description && <p className={`text-[11px] ${palette.muted}`}>{a.description}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Túi trữ vật */}
              <div className={`rounded-xl border p-3.5 space-y-2.5 ${palette.card}`}>
                <div className="flex items-center gap-1.5">
                  <Package className={`h-4 w-4 ${palette.accentText}`} />
                  <span className={`text-xs font-bold uppercase tracking-wider ${palette.accentText}`}>
                    Túi Trữ Vật ({protag.storageBag.length} loại)
                  </span>
                </div>
                {protag.storageBag.length === 0 ? (
                  <p className={`text-xs italic ${palette.muted}`}>Túi trữ vật hiện đang trống.</p>
                ) : (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {protag.storageBag.map((item) => (
                      <div
                        key={item.name}
                        className={`flex items-start justify-between gap-2 rounded-lg border p-2.5 ${palette.subCard}`}
                      >
                        <div className="min-w-0">
                          <div className={`text-xs font-bold ${palette.text}`}>{item.name}</div>
                          {item.description && (
                            <p className={`mt-0.5 text-[11px] ${palette.muted}`}>{item.description}</p>
                          )}
                        </div>
                        <span className={`shrink-0 rounded border px-1.5 py-0.5 text-[11px] font-bold tabular-nums ${palette.accentBadge}`}>
                          ×{item.quantity}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {/* TAB 3: MỐI GẮN KẾT & NHÂN QUẢ */}
          {activeTab === 'bonds' && (
            <>
              {/* Mối gắn kết */}
              <div className={`rounded-xl border p-3.5 space-y-2.5 ${palette.card}`}>
                <div className="flex items-center gap-1.5">
                  <HeartHandshake className={`h-4 w-4 ${palette.accentText}`} />
                  <span className={`text-xs font-bold uppercase tracking-wider ${palette.accentText}`}>
                    Mối Gắn Kết — Đạo Lữ · Chí Hữu · Linh Thú · Khí Linh ({meta.bonds.length})
                  </span>
                </div>
                {meta.bonds.length === 0 ? (
                  <p className={`text-xs italic ${palette.muted}`}>
                    Chưa kết định Đạo lữ, Chí hữu, Linh thú hay Khí linh đồng hành.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                    {meta.bonds.map((b) => (
                      <div key={b.name} className={`rounded-lg border p-3 space-y-2 ${palette.subCard}`}>
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <div className={`text-sm font-bold ${palette.text}`}>{b.name}</div>
                            <div className={`text-[11px] ${palette.muted}`}>
                              {b.realm} · {b.location}
                            </div>
                          </div>
                          <span className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${palette.accentBadge}`}>
                            {b.role}
                          </span>
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className={palette.muted}>Độ thân mật · {b.status}</span>
                            <span className="font-semibold tabular-nums">{b.intimacy}%</span>
                          </div>
                          <div className={`h-1.5 w-full overflow-hidden rounded-full ${palette.barTrack}`}>
                            <div
                              className={`h-full rounded-full ${palette.barFill}`}
                              style={{ width: `${b.intimacy}%` }}
                            />
                          </div>
                        </div>
                        {b.appearance && (
                          <p className={`text-[11px] ${palette.muted}`}>{b.appearance}</p>
                        )}
                        {b.innerVoice && (
                          <div className={`rounded-lg border px-2.5 py-2 text-xs italic ${palette.quoteBox}`}>
                            Tiếng lòng: “{b.innerVoice}”
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Nhân vật */}
              <div className={`rounded-xl border p-3.5 space-y-2.5 ${palette.card}`}>
                <div className="flex items-center gap-1.5">
                  <Users className={`h-4 w-4 ${palette.accentText}`} />
                  <span className={`text-xs font-bold uppercase tracking-wider ${palette.accentText}`}>
                    Nhân Vật Từng Gặp ({meta.characters.length})
                  </span>
                </div>
                {meta.characters.length === 0 ? (
                  <p className={`text-xs italic ${palette.muted}`}>Chưa ghi nhận nhân vật tu chân nào.</p>
                ) : (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {meta.characters.map((c) => (
                      <div key={c.name} className={`rounded-lg border p-2.5 space-y-1 ${palette.subCard}`}>
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-xs font-bold ${palette.text}`}>{c.name}</span>
                          <span className={`text-[11px] font-semibold tabular-nums ${palette.accentText}`}>
                            Hảo cảm {c.favorability}%
                          </span>
                        </div>
                        <div className={`text-[11px] ${palette.muted}`}>
                          {c.identity} · {c.realm} · {c.relation}
                        </div>
                        <div className={`text-[11px] ${palette.muted}`}>
                          Nơi ở: {c.location}
                          {c.recentStatus ? ` — ${c.recentStatus}` : ''}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Sổ Nhân Quả */}
              <div className={`rounded-xl border p-3.5 space-y-2.5 ${palette.card}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Scale className={`h-4 w-4 ${palette.accentText}`} />
                    <span className={`text-xs font-bold uppercase tracking-wider ${palette.accentText}`}>
                      Sổ Nhân Quả ({meta.karma.length}/12)
                    </span>
                  </div>
                </div>
                {meta.karma.length === 0 ? (
                  <p className={`text-xs italic ${palette.muted}`}>
                    Nhân quả thanh tịnh, chưa kết đại ân oán hay lời thề.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {meta.karma.map((k) => (
                      <div key={`${k.target}_${k.category}`} className={`rounded-lg border p-2.5 space-y-1 ${palette.subCard}`}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${getKarmaCategoryClass(
                                k.category,
                                themePreset.isLight,
                              )}`}
                            >
                              {k.category}
                            </span>
                            <span className={`text-xs font-bold ${palette.text}`}>{k.target}</span>
                          </div>
                          <span className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${palette.border} ${palette.muted}`}>
                            {k.weight} · {k.status}
                          </span>
                        </div>
                        {k.origin && <p className={`text-[11px] ${palette.muted}`}>{k.origin}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {/* TAB 4: ĐẠI THẾ & THIÊN CƠ */}
          {activeTab === 'world' && (
            <>
              {/* Không gian 6 tầng */}
              <div className={`rounded-xl border p-3.5 space-y-3 ${palette.card}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Compass className={`h-4 w-4 ${palette.accentText}`} />
                    <span className={`text-xs font-bold uppercase tracking-wider ${palette.accentText}`}>
                      Tọa Độ Không Gian 6 Tầng
                    </span>
                  </div>
                  <span className={`text-xs font-medium ${palette.muted}`}>{world.time}</span>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {[
                    { label: '1. Tinh hoàn', val: world.location.tinhHoan },
                    { label: '2. Đạo vực', val: world.location.daoVuc },
                    { label: '3. Đại giới', val: world.location.daiGioi },
                    { label: '4. Khu vực', val: world.location.khuVuc },
                    { label: '5. Địa điểm', val: world.location.diaDiem },
                    { label: '6. Mức độ nguy cơ', val: world.dangerLevel },
                  ].map((item) => (
                    <div key={item.label} className={`rounded-lg border p-2.5 ${palette.subCard}`}>
                      <div className={`text-[10px] uppercase tracking-wider ${palette.muted}`}>
                        {item.label}
                      </div>
                      <div className={`mt-0.5 text-xs font-semibold ${palette.text}`}>
                        {item.val || 'Chưa rõ'}
                      </div>
                    </div>
                  ))}
                </div>

                <div className={`rounded-lg border p-2.5 text-xs ${palette.subCard}`}>
                  <span className={`font-semibold ${palette.accentText}`}>Hoàn cảnh hiện tại: </span>
                  <span className={palette.muted}>{world.location.hoanCanh || 'Chưa rõ'}</span>
                </div>
              </div>

              {/* Đại Thế & Hồi chiêu kỳ ngộ */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <div className={`rounded-xl border p-3.5 space-y-2.5 md:col-span-2 ${palette.card}`}>
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold uppercase tracking-wider ${palette.accentText}`}>
                      Đại Thế Thiên Địa ({world.grandEvents.length}/2)
                    </span>
                  </div>
                  {world.grandEvents.length === 0 ? (
                    <p className={`text-xs italic ${palette.muted}`}>
                      Sóng ngầm còn ẩn dưới đáy biển, chưa khởi Đại Thế chấn động.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {world.grandEvents.map((ev) => (
                        <div key={ev.name} className={`rounded-lg border p-3 space-y-2 ${palette.subCard}`}>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className={`text-xs font-bold ${palette.text}`}>{ev.name}</span>
                            <span className={`text-[11px] ${palette.muted}`}>Phạm vi: {ev.scope}</span>
                          </div>
                          <div className="grid grid-cols-4 gap-1">
                            {GRAND_STAGES.map((st) => {
                              const active = ev.stage === st;
                              return (
                                <div
                                  key={st}
                                  className={`rounded border py-1 text-center text-[10px] font-bold ${
                                    active ? palette.tabActive : `${palette.border} ${palette.muted} opacity-60`
                                  }`}
                                >
                                  {st}
                                </div>
                              );
                            })}
                          </div>
                          {ev.summary && <p className={`text-xs ${palette.muted}`}>{ev.summary}</p>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className={`rounded-xl border p-3.5 flex flex-col justify-between space-y-3 ${palette.card}`}>
                  <div className="space-y-1.5">
                    <span className={`text-xs font-bold uppercase tracking-wider ${palette.accentText}`}>
                      Hồi Chiêu Kỳ Ngộ
                    </span>
                    <div className={`text-2xl font-bold tabular-nums ${palette.text}`}>
                      {world.opportunityCooldown}
                      <span className={`text-sm font-normal ${palette.muted}`}> / 15 lượt</span>
                    </div>
                    <div className={`h-2 w-full overflow-hidden rounded-full ${palette.barTrack}`}>
                      <div
                        className={`h-full rounded-full ${palette.barFill}`}
                        style={{
                          width: `${Math.round(((15 - world.opportunityCooldown) / 15) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                  <p className={`text-[11px] leading-relaxed ${palette.muted}`}>
                    {world.opportunityCooldown === 0
                      ? 'Thiên cơ đã chín muồi — kỳ ngộ ẩn tàng có thể tự nhiên hiển lộ.'
                      : 'Khi chưa hết hồi chiêu, mọi thu hoạch đều phải đổi bằng thực lực và mưu tính.'}
                  </p>
                </div>
              </div>

              {/* Quẻ Thiên Cơ */}
              <div className={`rounded-xl border p-3.5 space-y-2.5 ${palette.card}`}>
                <div className="flex items-center gap-1.5">
                  <ScrollText className={`h-4 w-4 ${palette.accentText}`} />
                  <span className={`text-xs font-bold uppercase tracking-wider ${palette.accentText}`}>
                    Thiên Cơ & Điềm Báo ({meta.celestialOmens.length}/8)
                  </span>
                </div>
                {meta.celestialOmens.length === 0 ? (
                  <p className={`text-xs italic ${palette.muted}`}>
                    Thiên cơ mờ mịt, chưa hiện quẻ điềm báo mới.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {meta.celestialOmens.map((o) => (
                      <div key={o.event} className={`rounded-lg border p-2.5 space-y-1.5 ${palette.subCard}`}>
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-xs font-bold ${palette.text}`}>{o.event}</span>
                          <span
                            className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${getOmenAuspiceClass(
                              o.auspice,
                              themePreset.isLight,
                            )}`}
                          >
                            {o.auspice}
                          </span>
                        </div>
                        {o.omen && <p className={`text-xs italic ${palette.text}`}>“{o.omen}”</p>}
                        <div className={`text-[10px] ${palette.muted}`}>Hiện trạng: {o.status}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer Quick Actions */}
        {onInjectAction && (
          <div className={`flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2.5 sm:px-5 ${palette.header}`}>
            <span className={`text-[11px] ${palette.muted}`}>Hành động nhanh:</span>
            <div className="flex flex-wrap gap-1.5">
              {[
                {
                  label: 'Tĩnh tọa vận công',
                  prompt: 'Ta tìm nơi kín đáo tĩnh tọa điều tức, vận chuyển linh khí củng cố tu vi và kiểm tra đạo tâm.',
                },
                {
                  label: 'Quét thần thức',
                  prompt: 'Ta lặng lẽ phóng thích thần thức dò xét khí cơ xung quanh, cảnh giác dị tượng và dấu vết nguy cơ.',
                },
                {
                  label: 'Nghiệm xét thiên cơ',
                  prompt: 'Ta tĩnh tâm suy diễn nhân quả hiện tại, quan sát dị tượng thiên địa để dò tìm manh mối thiên cơ.',
                },
              ].map((act) => (
                <button
                  key={act.label}
                  type="button"
                  onClick={() => fireQuickAction(act.prompt)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${palette.actionBtn}`}
                >
                  {act.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
