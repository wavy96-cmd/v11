import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Backpack,
  Briefcase,
  Building2,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  Coins,
  Compass,
  Crown,
  Flame,
  Globe2,
  Heart,
  MapPin,
  Newspaper,
  Shield,
  Snowflake,
  Sparkles,
  ThermometerSnowflake,
  User,
  Users,
  X,
} from 'lucide-react';
import type {
  ApocalypseSubMode,
  MvuFrozenCharacter,
  MvuFrozenForce,
  MvuFrozenGlobalState,
  MvuFrozenHaremMember,
  MvuFrozenShelter,
  MvuSnapshot,
} from '../types/ark';
import {
  createDefaultFrozenGlobalState,
  FROZEN_SUPPLY_CATEGORIES,
  FROZEN_TECH_KEYS,
} from '../utils/apocalypseMvuHelper';
import { ResolvedAvatarImage } from './ResolvedAvatarImage';

interface ApocalypseMvuProps {
  snapshot: MvuSnapshot | null;
  mcName: string;
  mcAvatarData?: string;
  storyDateLabel?: string;
  apocalypseSubMode?: ApocalypseSubMode;
  currentPageIndex: number;
  sourcePageIndex: number;
  isLiveStream?: boolean;
  onClose: () => void;
  onInjectAction?: (text: string) => void;
}

type FrozenTabId =
  | 'world'
  | 'player'
  | 'shelter'
  | 'supplies'
  | 'forces'
  | 'harem'
  | 'events';

const TABS: Array<{ id: FrozenTabId; label: string; icon: React.FC<{ className?: string }> }> = [
  { id: 'world', label: 'Thế Giới', icon: Globe2 },
  { id: 'player', label: 'Người Chơi', icon: User },
  { id: 'shelter', label: 'Khu Tị Nạn', icon: Building2 },
  { id: 'supplies', label: 'Vật Tư', icon: Backpack },
  { id: 'forces', label: 'Thế Lực & NV', icon: Users },
  { id: 'harem', label: 'Hậu Cung', icon: Heart },
  { id: 'events', label: 'Sự Kiện', icon: CalendarClock },
];

const ProgressBar: React.FC<{
  value: number;
  max?: number;
  tone?: 'cyan' | 'amber' | 'rose' | 'emerald' | 'violet';
  label?: string;
  rightText?: string;
}> = ({ value, max = 100, tone = 'cyan', label, rightText }) => {
  const pct = Math.max(0, Math.min(100, max > 0 ? (value / max) * 100 : 0));
  const barColor =
    tone === 'amber'
      ? 'bg-amber-400'
      : tone === 'rose'
        ? 'bg-rose-400'
        : tone === 'emerald'
          ? 'bg-emerald-400'
          : tone === 'violet'
            ? 'bg-violet-400'
            : 'bg-cyan-400';

  return (
    <div className="space-y-1">
      {(label || rightText) && (
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="text-slate-300">{label}</span>
          <span className="font-semibold tabular-nums text-slate-100">
            {rightText}
          </span>
        </div>
      )}
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800/90 ring-1 ring-inset ring-white/[0.06]">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

const CollapsibleCard: React.FC<{
  title: string;
  subtitle?: string;
  badge?: string;
  badgeTone?: 'cyan' | 'amber' | 'rose' | 'emerald' | 'slate';
  defaultOpen?: boolean;
  children: React.ReactNode;
}> = ({
  title,
  subtitle,
  badge,
  badgeTone = 'slate',
  defaultOpen = false,
  children,
}) => {
  const [open, setOpen] = useState(defaultOpen);
  const badgeCls =
    badgeTone === 'cyan'
      ? 'bg-cyan-500/18 text-cyan-200 ring-cyan-400/35'
      : badgeTone === 'amber'
        ? 'bg-amber-500/18 text-amber-200 ring-amber-400/35'
        : badgeTone === 'rose'
          ? 'bg-rose-500/18 text-rose-200 ring-rose-400/35'
          : badgeTone === 'emerald'
            ? 'bg-emerald-500/18 text-emerald-200 ring-emerald-400/35'
            : 'bg-white/[0.06] text-slate-300 ring-white/10';

  return (
    <div className="overflow-hidden rounded-xl bg-[#0e1724]/92 ring-1 ring-inset ring-white/[0.08]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left transition-colors hover:bg-white/[0.03]"
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-100">{title}</span>
            {badge && (
              <span
                className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${badgeCls}`}
              >
                {badge}
              </span>
            )}
          </div>
          {subtitle && (
            <div className="mt-0.5 truncate text-[11px] text-slate-400">
              {subtitle}
            </div>
          )}
        </div>
        {open ? (
          <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
        )}
      </button>
      {open && (
        <div className="border-t border-white/[0.06] px-3.5 py-3 text-xs text-slate-200">
          {children}
        </div>
      )}
    </div>
  );
};

export const ApocalypseMvu: React.FC<ApocalypseMvuProps> = ({
  snapshot,
  mcName,
  mcAvatarData,
  storyDateLabel,
  currentPageIndex,
  sourcePageIndex,
  isLiveStream,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<FrozenTabId>('world');
  const [selectedShelterKey, setSelectedShelterKey] = useState<string>('');

  const frozen: MvuFrozenGlobalState = useMemo(() => {
    if (snapshot?.apocalypse?.frozenGlobal) {
      return snapshot.apocalypse.frozenGlobal;
    }
    return createDefaultFrozenGlobalState(null, mcName);
  }, [snapshot, mcName]);

  const shelterEntries = useMemo(
    () => Object.entries(frozen.shelters || {}),
    [frozen.shelters],
  );

  const activeShelter: MvuFrozenShelter | null = useMemo(() => {
    if (shelterEntries.length === 0) return null;
    if (selectedShelterKey && frozen.shelters[selectedShelterKey]) {
      return frozen.shelters[selectedShelterKey];
    }
    return shelterEntries[0][1];
  }, [shelterEntries, selectedShelterKey, frozen.shelters]);

  useEffect(() => {
    if (
      shelterEntries.length > 0 &&
      (!selectedShelterKey || !frozen.shelters[selectedShelterKey])
    ) {
      setSelectedShelterKey(shelterEntries[0][0]);
    }
  }, [shelterEntries, selectedShelterKey, frozen.shelters]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const forceList: MvuFrozenForce[] = useMemo(
    () => Object.values(frozen.forces || {}),
    [frozen.forces],
  );
  const charList: MvuFrozenCharacter[] = useMemo(
    () => Object.values(frozen.characters || {}),
    [frozen.characters],
  );
  const haremList: MvuFrozenHaremMember[] = useMemo(
    () => Object.values(frozen.harem || {}),
    [frozen.harem],
  );

  const totalSupplyItems = useMemo(() => {
    let total = 0;
    for (const cat of FROZEN_SUPPLY_CATEGORIES) {
      total += Object.keys(frozen.supplies?.inShelter?.[cat] || {}).length;
    }
    return total;
  }, [frozen.supplies]);

  const staminaTone =
    frozen.player.stamina <= 25
      ? 'rose'
      : frozen.player.stamina <= 55
        ? 'amber'
        : 'emerald';

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/82 p-2 backdrop-blur-md sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-[#080f18] text-slate-100 shadow-2xl ring-1 ring-inset ring-cyan-400/25"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Glacial Header */}
        <div className="border-b border-cyan-400/15 bg-gradient-to-r from-[#0b1827] via-[#0e1f33] to-[#0a1420] px-4 py-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-bold tracking-wide text-cyan-100">
                  <Snowflake className="h-4 w-4 text-cyan-300" />
                  BĂNG PHONG TOÀN CẦU v3.1.3
                </span>
                <span className="rounded-md bg-cyan-500/18 px-2 py-0.5 text-[10px] font-semibold text-cyan-200 ring-1 ring-inset ring-cyan-400/35">
                  {frozen.world.disasterStage} · {frozen.world.disasterCountdown}
                </span>
                {isLiveStream && (
                  <span className="rounded-md bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-200 ring-1 ring-inset ring-emerald-400/35">
                    Đang đồng bộ...
                  </span>
                )}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-slate-400">
                <span>
                  {frozen.world.timeText || storyDateLabel || 'Ngày 1 Tháng 3 Năm 2026'}
                </span>
                <span>·</span>
                <span className="text-slate-300">{frozen.world.location}</span>
                {sourcePageIndex >= 0 && (
                  <>
                    <span>·</span>
                    <span>
                      Trang {sourcePageIndex + 1}/{Math.max(1, currentPageIndex + 1)}
                    </span>
                  </>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng bảng MVU Băng Phong Toàn Cầu"
              className="rounded-lg bg-white/[0.05] p-1.5 text-slate-300 ring-1 ring-inset ring-white/10 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* 4-Metric Quick HUD */}
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <div className="rounded-lg bg-[#09131e]/90 px-2.5 py-2 ring-1 ring-inset ring-cyan-400/20">
              <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-cyan-300/80">
                <ThermometerSnowflake className="h-3 w-3" />
                Nhiệt Độ
              </div>
              <div className="mt-0.5 text-sm font-bold tabular-nums text-cyan-100">
                {frozen.world.temperature}{' '}
                <span className="text-[11px] font-normal text-slate-400">
                  (Cảm nhận {frozen.world.feelsLike})
                </span>
              </div>
            </div>
            <div className="rounded-lg bg-[#09131e]/90 px-2.5 py-2 ring-1 ring-inset ring-sky-400/20">
              <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-sky-300/80">
                <Snowflake className="h-3 w-3" />
                Tuyết &amp; Bão Tuyết
              </div>
              <div className="mt-0.5 text-sm font-bold tabular-nums text-sky-100">
                {frozen.world.snowDepthMeters}m{' '}
                <span className="text-[11px] font-normal text-slate-400">
                  · {frozen.world.blizzardCount} trận bão
                </span>
              </div>
            </div>
            <div className="rounded-lg bg-[#09131e]/90 px-2.5 py-2 ring-1 ring-inset ring-emerald-400/20">
              <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-emerald-300/80">
                <Activity className="h-3 w-3" />
                Tinh Lực / Thống Trị
              </div>
              <div className="mt-0.5 text-sm font-bold tabular-nums text-emerald-100">
                {frozen.player.stamina}/100{' '}
                <span className="text-[11px] font-normal text-amber-200">
                  · {frozen.player.dominance} uy
                </span>
              </div>
            </div>
            <div className="rounded-lg bg-[#09131e]/90 px-2.5 py-2 ring-1 ring-inset ring-amber-400/20">
              <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-amber-300/80">
                <Sparkles className="h-3 w-3" />
                Bàn Tay Vàng
              </div>
              <div className="mt-0.5 truncate text-xs font-bold text-amber-100">
                {frozen.player.goldenFinger.name === 'Không'
                  ? 'Phàm Nhân (Không)'
                  : `${frozen.player.goldenFinger.name} Lv.${frozen.player.goldenFinger.level}`}
              </div>
            </div>
          </div>
        </div>

        {/* 7-Tab Navigation Bar */}
        <div className="flex items-center gap-1 overflow-x-auto border-b border-white/[0.08] bg-[#0a111b] px-3 py-2">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            const countBadge =
              tab.id === 'shelter'
                ? shelterEntries.length
                : tab.id === 'supplies'
                  ? totalSupplyItems
                  : tab.id === 'forces'
                    ? forceList.length + charList.length
                    : tab.id === 'harem'
                      ? haremList.length
                      : tab.id === 'events'
                        ? frozen.events.storyLog.length +
                          frozen.events.explorationLog.length
                        : null;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all whitespace-nowrap ${
                  active
                    ? 'bg-cyan-500/22 text-cyan-100 ring-1 ring-inset ring-cyan-400/50'
                    : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
                {countBadge !== null && countBadge > 0 && (
                  <span className="rounded bg-white/10 px-1 py-0.2 text-[10px] tabular-nums text-slate-200">
                    {countBadge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Tab Body */}
        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {/* TAB 1: THẾ GIỚI */}
          {activeTab === 'world' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="rounded-xl bg-[#0e1724]/92 p-3.5 ring-1 ring-inset ring-white/[0.08]">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                    Môi Trường &amp; Khí Hậu Băng Phong
                  </div>
                  <dl className="mt-2.5 space-y-1.5 text-xs">
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-400">Thời gian:</dt>
                      <dd className="font-semibold text-slate-100">
                        {frozen.world.timeText}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-400">Địa điểm hiện tại:</dt>
                      <dd className="font-semibold text-cyan-100">
                        {frozen.world.location}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-400">Thời tiết:</dt>
                      <dd className="font-medium text-slate-100">
                        {frozen.world.weather}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-400">Nhiệt độ / Cảm nhận:</dt>
                      <dd className="font-semibold tabular-nums text-cyan-200">
                        {frozen.world.temperature} / {frozen.world.feelsLike}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-400">Độ dày lớp tuyết:</dt>
                      <dd className="font-semibold tabular-nums text-sky-200">
                        {frozen.world.snowDepthMeters} mét
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-400">Số trận bão tuyết:</dt>
                      <dd className="font-semibold tabular-nums text-amber-200">
                        {frozen.world.blizzardCount} trận
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="rounded-xl bg-[#0e1724]/92 p-3.5 ring-1 ring-inset ring-white/[0.08]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                      Tiến Trình Thảm Họa &amp; Tin Tức
                    </span>
                    <span className="rounded bg-amber-500/18 px-1.5 py-0.5 text-[10px] font-semibold text-amber-200 ring-1 ring-inset ring-amber-400/35">
                      {frozen.world.disasterCountdown}
                    </span>
                  </div>
                  <div className="mt-2 rounded-lg bg-slate-900/80 px-3 py-2 text-xs text-slate-200 ring-1 ring-inset ring-white/[0.06]">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Giai Đoạn Hiện Tại
                    </div>
                    <div className="mt-0.5 font-bold text-cyan-100">
                      {frozen.world.disasterStage}
                    </div>
                  </div>
                  {frozen.world.latestNews && (
                    <div className="mt-2 rounded-lg bg-cyan-500/10 px-3 py-2 text-xs text-cyan-100 ring-1 ring-inset ring-cyan-400/25">
                      <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                        <Newspaper className="h-3 w-3" />
                        Tin Mới Nhất
                      </div>
                      <p className="mt-1 leading-relaxed">
                        {frozen.world.latestNews}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {frozen.world.newsList.length > 0 && (
                <div className="rounded-xl bg-[#0e1724]/92 p-3.5 ring-1 ring-inset ring-white/[0.08]">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                    Bản Tin Đã Ghi Nhận ({frozen.world.newsList.length})
                  </div>
                  <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                    {frozen.world.newsList.map((news, idx) => (
                      <li
                        key={`${idx}-${news.slice(0, 20)}`}
                        className="rounded-lg bg-slate-900/75 px-3 py-1.5 ring-1 ring-inset ring-white/[0.05]"
                      >
                        {news}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {Object.keys(frozen.world.worldEvents || {}).length > 0 && (
                <div className="rounded-xl bg-[#0e1724]/92 p-3.5 ring-1 ring-inset ring-white/[0.08]">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    Sự Kiện Thế Giới Đang Diễn Ra
                  </div>
                  <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {Object.entries(frozen.world.worldEvents).map(([k, v]) => (
                      <div
                        key={k}
                        className="rounded-lg bg-slate-900/75 p-2.5 text-xs ring-1 ring-inset ring-white/[0.06]"
                      >
                        <div className="font-bold text-amber-100">{k}</div>
                        <div className="mt-1 leading-relaxed text-slate-300">
                          {v}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: NGƯỜI CHƠI */}
          {activeTab === 'player' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                <div className="sm:col-span-7 rounded-xl bg-[#0e1724]/92 p-3.5 ring-1 ring-inset ring-white/[0.08]">
                  <div className="flex items-start gap-3">
                    {mcAvatarData ? (
                      <ResolvedAvatarImage
                        src={mcAvatarData}
                        keyHint={`apoc_mc_${frozen.player.profile.name}`}
                        alt={frozen.player.profile.name}
                        className="h-14 w-14 shrink-0 rounded-xl object-cover ring-1 ring-cyan-400/40"
                      />
                    ) : (
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-200 ring-1 ring-cyan-400/35">
                        <User className="h-6 w-6" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-bold text-white">
                        {frozen.player.profile.name}
                      </div>
                      <div className="mt-0.5 text-xs text-cyan-200">
                        {frozen.player.profile.gender} ·{' '}
                        {frozen.player.profile.age} tuổi ·{' '}
                        {frozen.player.profile.occupation}
                      </div>
                      <div className="mt-1 text-[11px] text-slate-300">
                        Gia cảnh:{' '}
                        <span className="font-semibold text-amber-200">
                          {frozen.player.profile.familyBackground}
                        </span>
                      </div>
                      {frozen.player.profile.entryMode && (
                        <div className="mt-0.5 text-[11px] text-slate-400">
                          Lối vào: {frozen.player.profile.entryMode}
                        </div>
                      )}
                    </div>
                  </div>

                  {(frozen.player.profile.height ||
                    frozen.player.profile.weight ||
                    frozen.player.profile.background) && (
                    <div className="mt-3 space-y-1.5 border-t border-white/[0.06] pt-2.5 text-xs text-slate-300">
                      {(frozen.player.profile.height ||
                        frozen.player.profile.weight) && (
                        <div className="flex gap-4 text-[11px] text-slate-400">
                          {frozen.player.profile.height && (
                            <span>Chiều cao: {frozen.player.profile.height}</span>
                          )}
                          {frozen.player.profile.weight && (
                            <span>Cân nặng: {frozen.player.profile.weight}</span>
                          )}
                        </div>
                      )}
                      {frozen.player.profile.background && (
                        <p className="leading-relaxed text-slate-300">
                          {frozen.player.profile.background}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Trạng Thái */}
                <div className="sm:col-span-5 flex flex-col justify-between rounded-xl bg-[#0e1724]/92 p-3.5 ring-1 ring-inset ring-white/[0.08]">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                    Chỉ Số Trạng Thái
                  </div>
                  <div className="mt-3 space-y-3">
                    <ProgressBar
                      value={frozen.player.stamina}
                      max={100}
                      tone={staminaTone}
                      label="Tinh Lực (Thể chất & Thân nhiệt)"
                      rightText={`${frozen.player.stamina} / 100`}
                    />
                    <ProgressBar
                      value={frozen.player.dominance}
                      max={100}
                      tone="amber"
                      label="Sức Thống Trị (Uy quyền khu tị nạn)"
                      rightText={`${frozen.player.dominance} / 100`}
                    />
                  </div>
                  {frozen.player.stamina <= 30 && (
                    <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-rose-500/15 px-2.5 py-1.5 text-[11px] text-rose-200 ring-1 ring-inset ring-rose-400/35">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        Tinh Lực xuống thấp — cần ăn uống, sưởi ấm hoặc nghỉ ngơi!
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Bàn Tay Vàng */}
              <div className="rounded-xl bg-gradient-to-br from-[#141c2b] to-[#1a1610] p-4 ring-1 ring-inset ring-amber-400/30">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-amber-300" />
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-200">
                      Bàn Tay Vàng:{' '}
                      {frozen.player.goldenFinger.name === 'Không'
                        ? 'Không (Khởi đầu phàm nhân)'
                        : frozen.player.goldenFinger.name}
                    </span>
                  </div>
                  {frozen.player.goldenFinger.name !== 'Không' && (
                    <span className="rounded-md bg-amber-500/20 px-2 py-0.5 text-[11px] font-bold tabular-nums text-amber-100 ring-1 ring-inset ring-amber-400/40">
                      Cấp {frozen.player.goldenFinger.level} / 10
                    </span>
                  )}
                </div>
                {frozen.player.goldenFinger.name !== 'Không' && (
                  <div className="mt-3">
                    <ProgressBar
                      value={frozen.player.goldenFinger.exp}
                      max={frozen.player.goldenFinger.nextLevelExp}
                      tone="amber"
                      label="Kinh Nghiệm Nâng Cấp"
                      rightText={`${frozen.player.goldenFinger.exp} / ${frozen.player.goldenFinger.nextLevelExp}`}
                    />
                  </div>
                )}
                <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                  {frozen.player.goldenFinger.details ||
                    'Chưa có mô tả chi tiết nâng cấp.'}
                </p>
              </div>

              {/* Tài Chính Trao Đổi & Tài Sản Cá Nhân */}
              <div className="rounded-xl bg-[#0e1724]/92 p-3.5 ring-1 ring-inset ring-white/[0.08] space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-200">
                    <Briefcase className="h-4 w-4 text-amber-300" />
                    <span>Tài Chính Trao Đổi &amp; Tài Sản Cá Nhân</span>
                  </div>
                  <div className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/15 px-2.5 py-1 text-xs font-bold text-amber-200 ring-1 ring-inset ring-amber-400/30">
                    <Coins className="h-3.5 w-3.5 text-amber-300" />
                    <span>
                      {frozen.player.currency ||
                        snapshot?.vitals?.currency ||
                        snapshot?.apocalypse?.crystalCores?.summary ||
                        '0 Tinh Hạch · Vật tư trao đổi'}
                    </span>
                  </div>
                </div>

                {(() => {
                  const personalAssetList =
                    frozen.player.personalAssets &&
                    frozen.player.personalAssets.length > 0
                      ? frozen.player.personalAssets
                      : snapshot?.apocalypse?.personalAssets || [];
                  if (personalAssetList.length === 0) {
                    return (
                      <p className="text-xs text-slate-400">
                        Chưa ghi nhận tài sản riêng (biệt thự/căn hộ gia cố, xe bọc thép/xe trượt tuyết, máy phát điện riêng, kho bí mật).
                      </p>
                    );
                  }
                  return (
                    <div className="flex flex-wrap gap-1.5">
                      {personalAssetList.map((asset, idx) => (
                        <span
                          key={`apoc-asset-${idx}-${asset}`}
                          className="rounded-lg bg-cyan-500/12 px-2.5 py-1 text-xs font-medium text-cyan-100 ring-1 ring-inset ring-cyan-400/25"
                        >
                          {asset}
                        </span>
                      ))}
                    </div>
                  );
                })()}
              </div>
            </div>
          )}

          {/* TAB 3: KHU TỊ NẠN (Multi-shelter + 5 Công nghệ + 18 Khóa Thống Kê Thần Dân) */}
          {activeTab === 'shelter' && (
            <div className="space-y-3">
              {shelterEntries.length === 0 ? (
                <div className="rounded-xl bg-[#0e1724]/92 p-6 text-center text-xs text-slate-400 ring-1 ring-inset ring-white/[0.08]">
                  Chưa thành lập Khu Tị Nạn nào. Khi bạn xây dựng hoặc tiếp quản cứ điểm, dữ liệu 5 công nghệ &amp; 18 chỉ số Thống Kê Thần Dân sẽ tự động hiện tại đây.
                </div>
              ) : (
                <>
                  {shelterEntries.length > 1 && (
                    <div className="flex flex-wrap gap-1.5">
                      {shelterEntries.map(([key, sh]) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setSelectedShelterKey(key)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold ring-1 ring-inset transition-colors ${
                            selectedShelterKey === key
                              ? 'bg-cyan-500/22 text-cyan-100 ring-cyan-400/55'
                              : 'bg-white/[0.04] text-slate-300 ring-white/10 hover:bg-white/[0.08]'
                          }`}
                        >
                          {sh.name} ({sh.population}/{sh.capacity})
                        </button>
                      ))}
                    </div>
                  )}

                  {activeShelter && (
                    <div className="space-y-3">
                      {/* Overview */}
                      <div className="rounded-xl bg-[#0e1724]/92 p-3.5 ring-1 ring-inset ring-white/[0.08]">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-bold text-white">
                                {activeShelter.name}
                              </span>
                              <span className="rounded bg-cyan-500/18 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-200 ring-1 ring-inset ring-cyan-400/35">
                                {activeShelter.level}
                              </span>
                              <span
                                className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${
                                  activeShelter.established
                                    ? 'bg-emerald-500/18 text-emerald-200 ring-emerald-400/35'
                                    : 'bg-slate-700/50 text-slate-300 ring-white/10'
                                }`}
                              >
                                {activeShelter.established
                                  ? 'Đã Thành Lập'
                                  : 'Chưa Thành Lập Chính Thức'}
                              </span>
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-slate-400">
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3 w-3 text-cyan-300" />
                                {activeShelter.location || 'Chưa rõ vị trí'}
                              </span>
                              <span>· Trực thuộc: {activeShelter.affiliation}</span>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-2 text-xs tabular-nums">
                            <span className="rounded-lg bg-slate-900/90 px-2.5 py-1 ring-1 ring-inset ring-white/10">
                              <span className="text-slate-400">Trong nhà: </span>
                              <strong className="text-amber-200">
                                {activeShelter.indoorTemp || '—'}
                              </strong>
                            </span>
                            <span className="rounded-lg bg-slate-900/90 px-2.5 py-1 ring-1 ring-inset ring-white/10">
                              <span className="text-slate-400">Dân số: </span>
                              <strong className="text-cyan-200">
                                {activeShelter.population}/{activeShelter.capacity}
                              </strong>
                            </span>
                            <span className="rounded-lg bg-slate-900/90 px-2.5 py-1 ring-1 ring-inset ring-white/10">
                              <span className="text-slate-400">An toàn / Phòng thủ: </span>
                              <strong className="text-emerald-200">
                                Lv.{activeShelter.securityLevel} / {activeShelter.defense}
                              </strong>
                            </span>
                          </div>
                        </div>

                        {/* 5 Công Nghệ Cứ Điểm */}
                        <div className="mt-3.5 border-t border-white/[0.06] pt-3">
                          <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                            <Flame className="h-3.5 w-3.5 text-amber-300" />
                            <span>5 Công Nghệ Cứ Điểm</span>
                          </div>
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
                            {FROZEN_TECH_KEYS.map((techKey) => {
                              const item = activeShelter.tech[techKey];
                              return (
                                <div
                                  key={techKey}
                                  className="rounded-lg bg-slate-900/80 p-2.5 ring-1 ring-inset ring-white/[0.06]"
                                >
                                  <div className="text-[11px] font-semibold text-slate-200">
                                    {techKey}
                                  </div>
                                  <div className="mt-1 flex items-center justify-between text-[11px]">
                                    <span className="font-bold tabular-nums text-cyan-200">
                                      Lv.{item.level}
                                    </span>
                                    <span className="truncate text-[10px] text-slate-400">
                                      {item.status}
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* 18-Key Thống Kê Thần Dân */}
                      <div className="rounded-xl bg-[#0e1724]/92 p-3.5 ring-1 ring-inset ring-cyan-400/20">
                        <div className="mb-2.5 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-200">
                            <Users className="h-3.5 w-3.5 text-cyan-300" />
                            <span>Thống Kê Thần Dân (Đủ 18 Chỉ Số Cố Định)</span>
                          </div>
                          <span className="text-[11px] tabular-nums text-slate-400">
                            Nam {activeShelter.demographics.gender['Nam Giới']} · Nữ{' '}
                            {activeShelter.demographics.gender['Nữ Giới']}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                          {/* Nghề Nghiệp (6) */}
                          <div className="rounded-lg bg-slate-900/75 p-2.5 ring-1 ring-inset ring-white/[0.06]">
                            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                              Nghề Nghiệp (6)
                            </div>
                            <div className="mt-1.5 grid grid-cols-2 gap-1.5 text-[11px]">
                              {Object.entries(
                                activeShelter.demographics.professions,
                              ).map(([k, v]) => (
                                <div
                                  key={k}
                                  className="flex items-center justify-between rounded bg-white/[0.03] px-2 py-1"
                                >
                                  <span className="truncate text-slate-300">{k}</span>
                                  <span className="font-bold tabular-nums text-cyan-200">
                                    {v}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Giới Tính & Tù Nhân & Đặc Biệt */}
                          <div className="space-y-2 rounded-lg bg-slate-900/75 p-2.5 ring-1 ring-inset ring-white/[0.06]">
                            <div>
                              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Giới Tính &amp; Tù Nhân
                              </div>
                              <div className="mt-1 grid grid-cols-2 gap-1.5 text-[11px]">
                                <div className="flex justify-between rounded bg-white/[0.03] px-2 py-1">
                                  <span className="text-slate-300">Nam Giới</span>
                                  <strong className="tabular-nums text-sky-200">
                                    {activeShelter.demographics.gender['Nam Giới']}
                                  </strong>
                                </div>
                                <div className="flex justify-between rounded bg-white/[0.03] px-2 py-1">
                                  <span className="text-slate-300">Nữ Giới</span>
                                  <strong className="tabular-nums text-rose-200">
                                    {activeShelter.demographics.gender['Nữ Giới']}
                                  </strong>
                                </div>
                                <div className="flex justify-between rounded bg-white/[0.03] px-2 py-1">
                                  <span className="text-slate-300">Tù Nhân Nam</span>
                                  <strong className="tabular-nums text-amber-200">
                                    {activeShelter.demographics.prisoners['Nam Giới']}
                                  </strong>
                                </div>
                                <div className="flex justify-between rounded bg-white/[0.03] px-2 py-1">
                                  <span className="text-slate-300">Tù Nhân Nữ</span>
                                  <strong className="tabular-nums text-amber-200">
                                    {activeShelter.demographics.prisoners['Nữ Giới']}
                                  </strong>
                                </div>
                              </div>
                            </div>
                            <div>
                              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Thống Kê Đặc Biệt
                              </div>
                              <div className="mt-1 grid grid-cols-2 gap-1.5 text-[11px]">
                                {Object.entries(
                                  activeShelter.demographics.specialStats,
                                ).map(([k, v]) => (
                                  <div
                                    key={k}
                                    className="flex justify-between rounded bg-rose-500/10 px-2 py-1"
                                  >
                                    <span className="truncate text-rose-100/90">
                                      {k}
                                    </span>
                                    <strong className="tabular-nums text-rose-200">
                                      {v}
                                    </strong>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>

                          {/* Độ Tuổi Nam / Nữ */}
                          <div className="rounded-lg bg-slate-900/75 p-2.5 ring-1 ring-inset ring-white/[0.06]">
                            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                              Độ Tuổi · Nam Giới / Nữ Giới
                            </div>
                            <div className="mt-1.5 grid grid-cols-2 gap-2 text-[11px]">
                              <div className="space-y-1">
                                <div className="text-[10px] font-semibold text-sky-300">
                                  Nam Giới
                                </div>
                                {Object.entries(
                                  activeShelter.demographics.ageMale,
                                ).map(([k, v]) => (
                                  <div
                                    key={k}
                                    className="flex justify-between rounded bg-white/[0.03] px-2 py-0.5"
                                  >
                                    <span className="text-slate-300">{k}</span>
                                    <strong className="tabular-nums text-sky-200">
                                      {v}
                                    </strong>
                                  </div>
                                ))}
                              </div>
                              <div className="space-y-1">
                                <div className="text-[10px] font-semibold text-rose-300">
                                  Nữ Giới
                                </div>
                                {Object.entries(
                                  activeShelter.demographics.ageFemale,
                                ).map(([k, v]) => (
                                  <div
                                    key={k}
                                    className="flex justify-between rounded bg-white/[0.03] px-2 py-0.5"
                                  >
                                    <span className="text-slate-300">{k}</span>
                                    <strong className="tabular-nums text-rose-200">
                                      {v}
                                    </strong>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>

                          {/* Trạng Thái Nữ Giới (4) */}
                          <div className="rounded-lg bg-slate-900/75 p-2.5 ring-1 ring-inset ring-white/[0.06]">
                            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                              Trạng Thái Nữ Giới (4)
                            </div>
                            <div className="mt-1.5 grid grid-cols-2 gap-1.5 text-[11px]">
                              {Object.entries(
                                activeShelter.demographics.femaleStatus,
                              ).map(([k, v]) => (
                                <div
                                  key={k}
                                  className="flex justify-between rounded bg-white/[0.03] px-2 py-1"
                                >
                                  <span className="text-slate-300">{k}</span>
                                  <strong className="tabular-nums text-pink-200">
                                    {v}
                                  </strong>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Quy Tắc & Trừng Phạt */}
                      {(activeShelter.rules.length > 0 ||
                        activeShelter.punishments.length > 0) && (
                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                          <div className="rounded-xl bg-[#0e1724]/92 p-3 ring-1 ring-inset ring-white/[0.08]">
                            <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                              Quy Tắc Khu Tị Nạn
                            </div>
                            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-300">
                              {activeShelter.rules.length > 0 ? (
                                activeShelter.rules.map((r, i) => (
                                  <li key={i}>{r}</li>
                                ))
                              ) : (
                                <li className="list-none -ml-4 text-slate-500">
                                  Chưa ban hành quy tắc.
                                </li>
                              )}
                            </ul>
                          </div>
                          <div className="rounded-xl bg-[#0e1724]/92 p-3 ring-1 ring-inset ring-white/[0.08]">
                            <div className="text-[11px] font-bold uppercase tracking-wider text-rose-300">
                              Quy Chế Trừng Phạt
                            </div>
                            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-300">
                              {activeShelter.punishments.length > 0 ? (
                                activeShelter.punishments.map((p, i) => (
                                  <li key={i}>{p}</li>
                                ))
                              ) : (
                                <li className="list-none -ml-4 text-slate-500">
                                  Chưa thiết lập trừng phạt.
                                </li>
                              )}
                            </ul>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* TAB 4: VẬT TƯ (8 NHÓM — THẺ 3 CỘT) */}
          {activeTab === 'supplies' && (
            <div className="space-y-3">
              {FROZEN_SUPPLY_CATEGORIES.map((category) => {
                const items = Object.values(
                  frozen.supplies?.inShelter?.[category] || {},
                );
                return (
                  <div
                    key={category}
                    className="rounded-xl bg-[#0e1724]/92 p-3 ring-1 ring-inset ring-white/[0.08]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-cyan-200">
                        {category}
                      </span>
                      <span className="text-[11px] tabular-nums text-slate-400">
                        {items.length} loại
                      </span>
                    </div>
                    {items.length === 0 ? (
                      <div className="mt-1.5 text-[11px] text-slate-500">
                        Chưa có vật phẩm trong nhóm này.
                      </div>
                    ) : (
                      <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                        {items.map((item) => (
                          <div
                            key={item.name}
                            className="flex flex-col justify-between rounded-lg bg-slate-900/80 px-2.5 py-2 ring-1 ring-inset ring-white/[0.06]"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-xs font-semibold text-slate-100">
                                {item.name}
                              </span>
                              <span className="shrink-0 rounded bg-cyan-500/18 px-1.5 py-0.5 text-[11px] font-bold tabular-nums text-cyan-200">
                                x{item.count}
                                {item.unit ? ` ${item.unit}` : ''}
                              </span>
                            </div>
                            {item.note && (
                              <p className="mt-1 text-[10px] leading-relaxed text-slate-400">
                                {item.note}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              {(frozen.supplies.externalStorage.length > 0 ||
                frozen.supplies.scavengeableOutside.length > 0) && (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div className="rounded-xl bg-[#0e1724]/92 p-3 ring-1 ring-inset ring-white/[0.08]">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                      Kho Chứa Bên Ngoài
                    </div>
                    <ul className="mt-2 space-y-1 text-xs text-slate-300">
                      {frozen.supplies.externalStorage.length > 0 ? (
                        frozen.supplies.externalStorage.map((s, i) => (
                          <li key={i}>• {s}</li>
                        ))
                      ) : (
                        <li className="text-slate-500">Trống</li>
                      )}
                    </ul>
                  </div>
                  <div className="rounded-xl bg-[#0e1724]/92 p-3 ring-1 ring-inset ring-white/[0.08]">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                      Có Thể Thu Thập Bên Ngoài
                    </div>
                    <ul className="mt-2 space-y-1 text-xs text-slate-300">
                      {frozen.supplies.scavengeableOutside.length > 0 ? (
                        frozen.supplies.scavengeableOutside.map((s, i) => (
                          <li key={i}>• {s}</li>
                        ))
                      ) : (
                        <li className="text-slate-500">Chưa phát hiện</li>
                      )}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: THẾ LỰC & NHÂN VẬT */}
          {activeTab === 'forces' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  <Shield className="h-3.5 w-3.5" />
                  <span>Các Thế Lực ({forceList.length})</span>
                </div>
                {forceList.length === 0 ? (
                  <div className="rounded-xl bg-[#0e1724]/92 p-4 text-xs text-slate-400 ring-1 ring-inset ring-white/[0.08]">
                    Chưa ghi nhận thế lực bên ngoài nào.
                  </div>
                ) : (
                  forceList.map((f) => (
                    <CollapsibleCard
                      key={f.name}
                      title={f.name}
                      subtitle={`${f.type} · ${f.level} · ${f.memberCount} người · Thực lực: ${f.strength}`}
                      badge={f.relation}
                      badgeTone={
                        /thù|địch|cướp/i.test(f.relation)
                          ? 'rose'
                          : /đồng minh|thân/i.test(f.relation)
                            ? 'emerald'
                            : 'amber'
                      }
                    >
                      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                        {f.leader && (
                          <div>
                            <span className="text-slate-400">Thủ lĩnh: </span>
                            <span className="font-semibold">{f.leader}</span>
                          </div>
                        )}
                        {f.location && (
                          <div>
                            <span className="text-slate-400">Vị trí: </span>
                            <span>{f.location}</span>
                          </div>
                        )}
                        {f.activity && (
                          <div className="sm:col-span-2">
                            <span className="text-slate-400">Hoạt động: </span>
                            <span>{f.activity}</span>
                          </div>
                        )}
                        {f.note && (
                          <div className="sm:col-span-2 text-slate-400">
                            {f.note}
                          </div>
                        )}
                      </div>
                    </CollapsibleCard>
                  ))
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                  <Users className="h-3.5 w-3.5" />
                  <span>Nhân Vật Đã Gặp ({charList.length})</span>
                </div>
                {charList.length === 0 ? (
                  <div className="rounded-xl bg-[#0e1724]/92 p-4 text-xs text-slate-400 ring-1 ring-inset ring-white/[0.08]">
                    Chưa có nhân vật nào được ghi nhận trong sổ theo dõi.
                  </div>
                ) : (
                  charList.map((c) => (
                    <CollapsibleCard
                      key={c.name}
                      title={c.name}
                      subtitle={[
                        c.gender,
                        c.age ? `${c.age} tuổi` : null,
                        c.identity,
                        c.status,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                      badge={c.accompanying ? 'Đang Đồng Hành' : c.affinity}
                      badgeTone={c.accompanying ? 'cyan' : 'slate'}
                    >
                      <div className="space-y-2">
                        <ProgressBar
                          value={c.loyalty}
                          max={100}
                          tone="cyan"
                          label={`Độ Trung Thành (Hảo cảm: ${c.affinity})`}
                          rightText={`${c.loyalty}/100`}
                        />
                        {c.residence && (
                          <div>
                            <span className="text-slate-400">Nơi ở: </span>
                            <span>{c.residence}</span>
                          </div>
                        )}
                        {c.currentThought && (
                          <div className="rounded-lg bg-slate-900/75 px-2.5 py-1.5 italic text-slate-300">
                            “{c.currentThought}”
                          </div>
                        )}
                        {c.note && (
                          <div className="text-slate-400">{c.note}</div>
                        )}
                      </div>
                    </CollapsibleCard>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 6: HẬU CUNG */}
          {activeTab === 'harem' && (
            <div className="space-y-2.5">
              {haremList.length === 0 ? (
                <div className="rounded-xl bg-[#0e1724]/92 p-6 text-center text-xs text-slate-400 ring-1 ring-inset ring-white/[0.08]">
                  Danh sách Hậu Cung hiện đang trống.
                </div>
              ) : (
                haremList.map((h) => (
                  <CollapsibleCard
                    key={h.name}
                    title={h.name}
                    subtitle={[h.identity, h.relation, h.status]
                      .filter(Boolean)
                      .join(' · ')}
                    badge={`Hảo cảm ${h.affinity}`}
                    badgeTone="rose"
                    defaultOpen
                  >
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap gap-1.5 text-[10px] font-semibold">
                        <span
                          className={`rounded px-1.5 py-0.5 ring-1 ring-inset ${
                            h.virgin
                              ? 'bg-pink-500/18 text-pink-200 ring-pink-400/35'
                              : 'bg-rose-500/18 text-rose-200 ring-rose-400/35'
                          }`}
                        >
                          {h.virgin ? 'Còn Trinh' : 'Mất Trinh'}
                        </span>
                        {h.menstruating && (
                          <span className="rounded bg-red-500/20 px-1.5 py-0.5 text-red-200 ring-1 ring-inset ring-red-400/40">
                            Kỳ Kinh Nguyệt
                          </span>
                        )}
                        {h.pregnant && (
                          <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-amber-200 ring-1 ring-inset ring-amber-400/40">
                            Đang Mang Thai
                          </span>
                        )}
                        {h.inHeat && (
                          <span className="rounded bg-fuchsia-500/20 px-1.5 py-0.5 text-fuchsia-200 ring-1 ring-inset ring-fuchsia-400/40">
                            Kỳ Phát Tình
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <ProgressBar
                          value={h.affinity}
                          max={100}
                          tone="rose"
                          label="Độ Hảo Cảm"
                          rightText={`${h.affinity}/100`}
                        />
                        <ProgressBar
                          value={h.loyalty}
                          max={100}
                          tone="amber"
                          label="Độ Trung Thành"
                          rightText={`${h.loyalty}/100`}
                        />
                      </div>

                      {h.nsfwStatus && (
                        <div className="rounded-lg bg-rose-950/35 px-2.5 py-1.5 text-[11px] text-rose-100 ring-1 ring-inset ring-rose-400/25">
                          <span className="font-semibold text-rose-300">
                            Trạng thái riêng:{' '}
                          </span>
                          {h.nsfwStatus}
                        </div>
                      )}
                      {h.currentThought && (
                        <div className="rounded-lg bg-slate-900/75 px-2.5 py-1.5 italic text-slate-300">
                          “{h.currentThought}”
                        </div>
                      )}
                      {h.note && (
                        <div className="text-[11px] text-slate-400">{h.note}</div>
                      )}
                    </div>
                  </CollapsibleCard>
                ))
              )}
            </div>
          )}

          {/* TAB 7: SỰ KIỆN & GHI CHÉP KHÁM PHÁ */}
          {activeTab === 'events' && (
            <div className="space-y-3">
              {/* Hoạt Động Hiện Tại */}
              <div className="rounded-xl bg-[#0e1724]/92 p-3.5 ring-1 ring-inset ring-white/[0.08]">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                  <Crown className="h-3.5 w-3.5" />
                  <span>Hoạt Động Hiện Tại</span>
                </div>
                {frozen.events.currentActivities.length === 0 ? (
                  <div className="mt-1.5 text-xs text-slate-500">
                    Chưa có hoạt động đang thực hiện.
                  </div>
                ) : (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {frozen.events.currentActivities.map((act, idx) => (
                      <span
                        key={idx}
                        className="rounded-lg bg-cyan-500/15 px-2.5 py-1 text-xs text-cyan-100 ring-1 ring-inset ring-cyan-400/30"
                      >
                        {act}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Ghi Chép Khám Phá */}
              <div className="rounded-xl bg-[#0e1724]/92 p-3.5 ring-1 ring-inset ring-white/[0.08]">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                  <Compass className="h-3.5 w-3.5" />
                  <span>
                    Ghi Chép Khám Phá Địa Điểm ({frozen.events.explorationLog.length})
                  </span>
                </div>
                {frozen.events.explorationLog.length === 0 ? (
                  <div className="mt-1.5 text-xs text-slate-500">
                    Chưa có địa điểm nào được đánh dấu khám phá.
                  </div>
                ) : (
                  <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {frozen.events.explorationLog.map((rec, idx) => (
                      <div
                        key={`${rec.location}-${idx}`}
                        className="rounded-lg bg-slate-900/80 p-2.5 text-xs ring-1 ring-inset ring-white/[0.06]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-emerald-100">
                            {rec.location}
                          </span>
                          {rec.status && (
                            <span className="rounded bg-emerald-500/18 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-200">
                              {rec.status}
                            </span>
                          )}
                        </div>
                        <div className="mt-1 flex flex-wrap gap-2 text-[11px] text-slate-400">
                          {rec.day && <span>Ngày: {rec.day}</span>}
                          {rec.survivors && (
                            <span>Người sống sót: {rec.survivors}</span>
                          )}
                        </div>
                        {rec.note && (
                          <p className="mt-1 text-[11px] text-slate-300">
                            {rec.note}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Nhật Ký Cốt Truyện */}
              <div className="rounded-xl bg-[#0e1724]/92 p-3.5 ring-1 ring-inset ring-white/[0.08]">
                <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  Nhật Ký Cốt Truyện ({frozen.events.storyLog.length})
                </div>
                {frozen.events.storyLog.length === 0 ? (
                  <div className="mt-1.5 text-xs text-slate-500">
                    Chưa có ghi chép cốt truyện.
                  </div>
                ) : (
                  <ol className="mt-2 space-y-1.5 text-xs text-slate-300">
                    {frozen.events.storyLog.map((log, idx) => (
                      <li
                        key={idx}
                        className="rounded-lg bg-slate-900/75 px-3 py-2 ring-1 ring-inset ring-white/[0.05]"
                      >
                        <span className="mr-2 font-bold tabular-nums text-amber-300/80">
                          #{idx + 1}
                        </span>
                        {log}
                      </li>
                    ))}
                  </ol>
                )}
              </div>

              {frozen.lastPatchAnalysis && (
                <div className="rounded-xl bg-slate-900/70 px-3.5 py-2.5 text-[11px] text-slate-400 ring-1 ring-inset ring-white/[0.06]">
                  <span className="font-semibold text-cyan-300">
                    Cập nhật biến số gần nhất:{' '}
                  </span>
                  {frozen.lastPatchAnalysis}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
