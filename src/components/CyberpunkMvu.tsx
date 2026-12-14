import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Backpack,
  Briefcase,
  Building2,
  Clock,
  CloudRain,
  Coins,
  Cpu,
  Eye,
  Flame,
  HeartPulse,
  Layers,
  MapPin,
  Radio,
  ShieldAlert,
  Swords,
  Terminal,
  UserCheck,
  Users,
  X,
  Zap,
} from 'lucide-react';
import type {
  CyberpunkImplantSlot,
  MvuCyberpunkMeta,
  MvuSnapshot,
} from '../types/ark';
import {
  createDefaultCyberpunkMeta,
  formatCyberpunkCredits,
  getCyberpunkStandingLabel,
} from '../utils/cyberpunkMvuHelper';

interface CyberpunkMvuProps {
  snapshot: MvuSnapshot | null;
  mcName: string;
  pageLabel: string;
  onClose: () => void;
}

type CyberpunkTabId =
  | 'overview'
  | 'cyberware'
  | 'contracts'
  | 'factions'
  | 'contacts_gear';

const MEGACORP_DESCRIPTIONS: Record<string, string> = {
  'Aether Corp': 'Hàng không vũ trụ · Năng lượng hạt nhân · Tầng Mây',
  BioSyn: 'Công nghệ sinh học · Thuốc ức chế · Nhân bản',
  'Kurosawa Heavy': 'Vũ khí quân dụng · Giáp cơ khí · Cyberware chiến đấu',
  'Nexus Net': 'Hạ tầng mạng thần kinh · ICE · Cyberdeck & AI',
  OmniBank: 'Tài chính toàn cầu · Hệ thống Credits · Tín dụng ngầm',
};

function getDistrictBadgeTone(tier: MvuCyberpunkMeta['environment']['districtTier']): string {
  if (tier === 'Tầng Mây') {
    return 'bg-sky-500/15 text-sky-200 ring-sky-400/35';
  }
  if (tier === 'Tầng Cống Ngầm') {
    return 'bg-fuchsia-500/15 text-fuchsia-200 ring-fuchsia-400/35';
  }
  return 'bg-cyan-500/15 text-cyan-200 ring-cyan-400/35';
}

function getDangerBadgeTone(danger: string): string {
  const d = danger.toLowerCase();
  if (/cực|tử|s\b|nguy hiểm cao|rất cao/.test(d)) {
    return 'bg-rose-500/20 text-rose-200 ring-rose-400/40';
  }
  if (/cao|nặng|gắt/.test(d)) {
    return 'bg-amber-500/20 text-amber-200 ring-amber-400/40';
  }
  return 'bg-cyan-500/15 text-cyan-200 ring-cyan-400/35';
}

function getRepBarColor(rep: number): string {
  if (rep <= -60) return 'bg-rose-500';
  if (rep <= -25) return 'bg-orange-400';
  if (rep < 15) return 'bg-slate-400';
  if (rep < 50) return 'bg-cyan-400';
  return 'bg-emerald-400';
}

function getRepTextTone(rep: number): string {
  if (rep <= -60) return 'text-rose-300';
  if (rep <= -25) return 'text-orange-300';
  if (rep < 15) return 'text-slate-300';
  if (rep < 50) return 'text-cyan-300';
  return 'text-emerald-300';
}

function getHumanityStage(humanity: number): {
  label: string;
  tone: string;
  bar: string;
  isDanger: boolean;
} {
  if (humanity < 30) {
    return {
      label: 'Nguy cơ Loạn Thần Cyber',
      tone: 'text-rose-300',
      bar: 'bg-rose-500',
      isDanger: true,
    };
  }
  if (humanity < 55) {
    return {
      label: 'Căng thẳng thần kinh',
      tone: 'text-amber-300',
      bar: 'bg-amber-400',
      isDanger: false,
    };
  }
  return {
    label: 'Ổn định',
    tone: 'text-cyan-300',
    bar: 'bg-cyan-400',
    isDanger: false,
  };
}

export const CyberpunkMvu: React.FC<CyberpunkMvuProps> = ({
  snapshot,
  mcName,
  pageLabel,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<CyberpunkTabId>('overview');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const meta: MvuCyberpunkMeta =
    snapshot?.cyberpunk || createDefaultCyberpunkMeta(null, mcName);

  const { environment, protagonist, cyberware, contracts, factions, gear } = meta;
  const humanityStage = getHumanityStage(protagonist.humanity);
  const loadRatio =
    cyberware.maxSafeLoad > 0
      ? Math.min(100, Math.round((cyberware.totalLoad / cyberware.maxSafeLoad) * 100))
      : 0;
  const isOverloaded = cyberware.totalLoad > cyberware.maxSafeLoad;

  const implantSlots: Array<{
    key: 'optics' | 'nervous' | 'weapon' | 'deck';
    label: string;
    subtitle: string;
    icon: React.ReactNode;
    slot: CyberpunkImplantSlot | null;
  }> = [
    {
      key: 'optics',
      label: 'Thị giác',
      subtitle: 'Khe Quang Học · Kiroshi / Quân Dụng',
      icon: <Eye className="h-4 w-4 text-cyan-300" />,
      slot: cyberware.optics,
    },
    {
      key: 'nervous',
      label: 'Thần kinh',
      subtitle: 'Hệ Phản Xạ · Tủy Sống · Sandevistan',
      icon: <Zap className="h-4 w-4 text-fuchsia-300" />,
      slot: cyberware.nervous,
    },
    {
      key: 'weapon',
      label: 'Vũ khí cấy ghép',
      subtitle: 'Chi Trên · Lưỡi Đao · Tay Cơ Khí',
      icon: <Swords className="h-4 w-4 text-amber-300" />,
      slot: cyberware.weapon,
    },
    {
      key: 'deck',
      label: 'Hệ điều hành Deck',
      subtitle: 'Cyberdeck · RAM Netrunning · Phá ICE',
      icon: <Cpu className="h-4 w-4 text-sky-300" />,
      slot: cyberware.deck,
    },
  ];

  const corpEntries = Object.entries(factions.corporations || {});
  const gangEntries = Object.entries(factions.gangs || {});
  const reserveEntries = Object.entries(cyberware.reserveChrome || {});
  const gearEntries = Object.entries(gear || {});
  const assetEntries = Object.entries(meta.assets || {});

  const tabs: Array<{
    id: CyberpunkTabId;
    label: string;
    count?: number;
    icon: React.ReactNode;
  }> = [
    {
      id: 'overview',
      label: 'Tổng quan',
      icon: <Activity className="h-3.5 w-3.5" />,
    },
    {
      id: 'cyberware',
      label: 'Cấy ghép',
      count: implantSlots.filter((s) => Boolean(s.slot)).length,
      icon: <Cpu className="h-3.5 w-3.5" />,
    },
    {
      id: 'contracts',
      label: 'Hợp đồng',
      count: contracts.active.length,
      icon: <Briefcase className="h-3.5 w-3.5" />,
    },
    {
      id: 'factions',
      label: 'Phe phái',
      count: corpEntries.length + gangEntries.length,
      icon: <Building2 className="h-3.5 w-3.5" />,
    },
    {
      id: 'contacts_gear',
      label: 'Liên lạc & Tài sản',
      count: factions.contacts.length + gearEntries.length + assetEntries.length,
      icon: <Users className="h-3.5 w-3.5" />,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center bg-[#03060d]/85 p-2 sm:p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Thiết Bị Đầu Cuối Neural-Link · Cyberpunk 2099"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-cyan-400/25 bg-[#060a12] text-slate-100 shadow-[0_24px_80px_rgba(0,0,0,0.85)]">
        {/* Header */}
        <header className="shrink-0 border-b border-white/[0.08] bg-[#0a101d] px-4 py-3.5 sm:px-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-cyan-500/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-cyan-300 ring-1 ring-inset ring-cyan-400/30">
                  <Terminal className="h-3 w-3" />
                  Neural-Link OS · 2099
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${getDistrictBadgeTone(
                    environment.districtTier,
                  )}`}
                >
                  <Layers className="h-3 w-3" />
                  {environment.districtTier}
                </span>
                <span className="text-[11px] font-mono tabular-nums text-slate-400">
                  {pageLabel}
                </span>
              </div>

              <h2 className="mt-1.5 truncate text-base font-bold tracking-tight text-white sm:text-lg">
                {protagonist.alias || mcName}
                <span className="ml-2 text-xs font-medium text-cyan-300/90 sm:text-sm">
                  · {protagonist.origin}
                </span>
              </h2>

              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1 font-mono tabular-nums text-slate-300">
                  <Clock className="h-3.5 w-3.5 text-cyan-400/80" />
                  {environment.dateTime}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-fuchsia-400/80" />
                  {environment.location}
                </span>
                <span className="inline-flex items-center gap-1">
                  <CloudRain className="h-3.5 w-3.5 text-sky-400/80" />
                  {environment.weather}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng Thiết Bị Đầu Cuối Neural-Link"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-300 transition-colors hover:border-cyan-400/40 hover:bg-cyan-500/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Cyberpsychosis Alert Banner */}
          {humanityStage.isDanger && (
            <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-rose-500/45 bg-rose-950/50 px-3 py-2.5 text-xs text-rose-100">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <div className="min-w-0">
                <p className="font-semibold text-rose-200">
                  Cảnh báo Loạn Thần Cyber · Nhân tính chỉ còn{' '}
                  <span className="font-mono tabular-nums">{protagonist.humanity}%</span>
                </p>
                <p className="mt-0.5 text-rose-200/85">
                  Vượt dưới ngưỡng 30% — dễ phát sinh ảo giác võng mạc, mất kiểm soát hành vi và bị Đội đặc nhiệm MaxTac đưa vào diện truy lùng. Cần tiêm thuốc ức chế Immunoblocker hoặc gặp Ripperdoc giảm tải cấy ghép.
                </p>
              </div>
            </div>
          )}

          {/* 4-KPI Strip */}
          <div className="mt-3.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <div className="rounded-xl border border-white/[0.07] bg-[#0e1628] px-3 py-2">
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>Credits</span>
                <Coins className="h-3.5 w-3.5 text-amber-300" />
              </div>
              <div className="mt-1 font-mono text-sm font-bold tabular-nums text-amber-200 sm:text-base">
                {formatCyberpunkCredits(protagonist.credits)}
              </div>
            </div>

            <div
              className={`rounded-xl border px-3 py-2 ${
                humanityStage.isDanger
                  ? 'border-rose-500/45 bg-rose-950/35'
                  : 'border-white/[0.07] bg-[#0e1628]'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>Nhân Tính</span>
                <ShieldAlert
                  className={`h-3.5 w-3.5 ${
                    humanityStage.isDanger ? 'text-rose-400' : 'text-cyan-300'
                  }`}
                />
              </div>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <span
                  className={`font-mono text-sm font-bold tabular-nums sm:text-base ${humanityStage.tone}`}
                >
                  {protagonist.humanity}%
                </span>
                <span className="truncate text-[10px] font-medium text-slate-400">
                  {humanityStage.isDanger ? 'Loạn Thần' : humanityStage.label}
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full rounded-full transition-all ${humanityStage.bar}`}
                  style={{ width: `${Math.max(0, Math.min(100, protagonist.humanity))}%` }}
                />
              </div>
            </div>

            <div className="rounded-xl border border-white/[0.07] bg-[#0e1628] px-3 py-2">
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>Uy Tín Phố</span>
                <Radio className="h-3.5 w-3.5 text-fuchsia-300" />
              </div>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <span className="font-mono text-sm font-bold tabular-nums text-fuchsia-200 sm:text-base">
                  {protagonist.streetCred}
                  <span className="text-xs font-normal text-slate-500">/100</span>
                </span>
                <span className="text-[10px] text-slate-400">Street Cred</span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-fuchsia-400 transition-all"
                  style={{ width: `${Math.max(0, Math.min(100, protagonist.streetCred))}%` }}
                />
              </div>
            </div>

            <div
              className={`rounded-xl border px-3 py-2 ${
                isOverloaded
                  ? 'border-amber-400/45 bg-amber-950/30'
                  : 'border-white/[0.07] bg-[#0e1628]'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>Tải Cyberware</span>
                <Cpu
                  className={`h-3.5 w-3.5 ${
                    isOverloaded ? 'text-amber-300' : 'text-cyan-300'
                  }`}
                />
              </div>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <span
                  className={`font-mono text-sm font-bold tabular-nums sm:text-base ${
                    isOverloaded ? 'text-amber-200' : 'text-cyan-200'
                  }`}
                >
                  {cyberware.totalLoad}/{cyberware.maxSafeLoad}%
                </span>
                <span className="font-mono text-[10px] tabular-nums text-slate-400">
                  Nhiệt {protagonist.neuralHeat}%
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full rounded-full transition-all ${
                    isOverloaded ? 'bg-amber-400' : 'bg-cyan-400'
                  }`}
                  style={{ width: `${loadRatio}%` }}
                />
              </div>
            </div>
          </div>

          {/* Tab Navigation */}
          <nav
            aria-label="Danh mục Thiết Bị Đầu Cuối Neural-Link"
            className="mt-3.5 flex gap-1.5 overflow-x-auto pb-0.5"
          >
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-inset ring-cyan-400/45'
                      : 'bg-white/[0.03] text-slate-400 hover:bg-white/[0.06] hover:text-slate-200'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  {typeof tab.count === 'number' && (
                    <span
                      className={`rounded px-1.5 py-0.2 font-mono text-[10px] tabular-nums ${
                        active
                          ? 'bg-cyan-400/20 text-cyan-100'
                          : 'bg-white/[0.06] text-slate-400'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </header>

        {/* Main Content */}
        <main className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {/* Thời gian & Khu vực */}
              <section className="rounded-xl border border-white/[0.08] bg-[#0b1220] p-4">
                <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
                  <MapPin className="h-3.5 w-3.5" />
                  Thời gian & Khu vực · Tân Cửu Long
                </h3>
                <dl className="mt-3 space-y-2.5 text-xs">
                  <div className="flex items-start justify-between gap-3 border-b border-white/[0.05] pb-2">
                    <dt className="text-slate-400">Thời gian</dt>
                    <dd className="text-right font-mono tabular-nums text-slate-100">
                      {environment.dateTime}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-3 border-b border-white/[0.05] pb-2">
                    <dt className="text-slate-400">Tầng đô thị</dt>
                    <dd className="text-right font-semibold text-cyan-200">
                      {environment.districtTier}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-3 border-b border-white/[0.05] pb-2">
                    <dt className="text-slate-400">Vị trí hiện tại</dt>
                    <dd className="text-right text-slate-100">{environment.location}</dd>
                  </div>
                  <div className="flex items-start justify-between gap-3 border-b border-white/[0.05] pb-2">
                    <dt className="text-slate-400">Thời tiết & Khí quyển</dt>
                    <dd className="text-right text-slate-200">{environment.weather}</dd>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-slate-400">Mức báo động an ninh</dt>
                    <dd className="text-right font-medium text-amber-200">
                      {environment.alertLevel}
                    </dd>
                  </div>
                </dl>
              </section>

              {/* Sinh trắc & Trạng thái Nhân vật chính */}
              <section className="rounded-xl border border-white/[0.08] bg-[#0b1220] p-4">
                <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-fuchsia-300">
                  <HeartPulse className="h-3.5 w-3.5" />
                  Sinh Trắc Neural-Link
                </h3>

                <div className="mt-3 space-y-3">
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-300">Sinh lực cơ thể</span>
                      <span className="font-mono font-semibold tabular-nums text-emerald-300">
                        {protagonist.health}/100
                      </span>
                    </div>
                    <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-emerald-400"
                        style={{ width: `${Math.max(0, Math.min(100, protagonist.health))}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-300">
                        Nhân Tính (Ngưỡng Loạn Thần &lt; 30%)
                      </span>
                      <span className={`font-mono font-semibold tabular-nums ${humanityStage.tone}`}>
                        {protagonist.humanity}%
                      </span>
                    </div>
                    <div className="relative mt-1 h-2 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className={`h-full rounded-full ${humanityStage.bar}`}
                        style={{ width: `${Math.max(0, Math.min(100, protagonist.humanity))}%` }}
                      />
                      <div
                        className="pointer-events-none absolute top-0 bottom-0 w-px bg-rose-300/80"
                        style={{ left: '30%' }}
                        title="Ngưỡng Loạn Thần Cyber (30%)"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1 text-slate-300">
                        <Flame className="h-3.5 w-3.5 text-orange-400" />
                        Nhiệt thần kinh / RAM tải mạng
                      </span>
                      <span className="font-mono font-semibold tabular-nums text-orange-300">
                        {protagonist.neuralHeat}%
                      </span>
                    </div>
                    <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className={`h-full rounded-full ${
                          protagonist.neuralHeat >= 75 ? 'bg-rose-500' : 'bg-orange-400'
                        }`}
                        style={{
                          width: `${Math.max(0, Math.min(100, protagonist.neuralHeat))}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="rounded-lg border border-white/[0.06] bg-[#070c17] px-3 py-2.5 text-xs">
                    <div className="text-[11px] font-medium text-slate-400">
                      Trạng thái thần kinh hiện tại
                    </div>
                    <p
                      className={`mt-1 font-medium ${
                        humanityStage.isDanger ? 'text-rose-200' : 'text-slate-100'
                      }`}
                    >
                      {protagonist.statusEffect}
                    </p>
                  </div>
                </div>
              </section>

              {/* Hợp đồng nổi bật + Ghi chú đồng bộ */}
              <section className="rounded-xl border border-white/[0.08] bg-[#0b1220] p-4 md:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
                    <Briefcase className="h-3.5 w-3.5" />
                    Hợp đồng đang mở ({contracts.active.length})
                  </h3>
                  {contracts.active.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('contracts')}
                      className="text-xs font-medium text-cyan-300 hover:text-cyan-200"
                    >
                      Xem tất cả →
                    </button>
                  )}
                </div>

                {contracts.active.length === 0 ? (
                  <p className="mt-2.5 text-xs text-slate-400">
                    Chưa có hợp đồng Fixer nào đang nhận. Liên hệ Fixer hoặc vào mạng ngầm để tìm việc.
                  </p>
                ) : (
                  <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {contracts.active.slice(0, 2).map((c) => (
                      <div
                        key={c.id}
                        className="rounded-lg border border-white/[0.07] bg-[#070c17] p-3 text-xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-semibold text-white">{c.title}</span>
                          <span className="shrink-0 font-mono font-semibold tabular-nums text-amber-200">
                            {formatCyberpunkCredits(c.rewardCredits)}
                          </span>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
                          <span>Fixer: {c.fixer}</span>
                          <span>·</span>
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-medium ring-1 ring-inset ${getDangerBadgeTone(
                              c.dangerLevel,
                            )}`}
                          >
                            {c.dangerLevel}
                          </span>
                          <span className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px] text-slate-300">
                            {c.status}
                          </span>
                        </div>
                        <p className="mt-1.5 line-clamp-2 text-slate-300">{c.objective}</p>
                      </div>
                    ))}
                  </div>
                )}

                {meta.lastPatchAnalysis && (
                  <p className="mt-3 border-t border-white/[0.06] pt-2.5 text-[11px] text-slate-400">
                    Đồng bộ gần nhất: <span className="text-slate-300">{meta.lastPatchAnalysis}</span>
                  </p>
                )}
              </section>
            </div>
          )}

          {/* TAB 2: CYBERWARE */}
          {activeTab === 'cyberware' && (
            <div className="space-y-4">
              <section className="rounded-xl border border-white/[0.08] bg-[#0b1220] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                      Tổng Tải Cấy Ghép Cơ Thể
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Vượt quá ngưỡng an toàn sẽ bào mòn Nhân Tính và tăng nhiệt thần kinh mỗi lượt hành động.
                    </p>
                  </div>
                  <div className="text-right font-mono tabular-nums">
                    <span
                      className={`text-base font-bold ${
                        isOverloaded ? 'text-amber-300' : 'text-cyan-200'
                      }`}
                    >
                      {cyberware.totalLoad}%
                    </span>
                    <span className="text-xs text-slate-400"> / {cyberware.maxSafeLoad}% an toàn</span>
                  </div>
                </div>
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full ${
                      isOverloaded ? 'bg-amber-400' : 'bg-cyan-400'
                    }`}
                    style={{ width: `${loadRatio}%` }}
                  />
                </div>
              </section>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {implantSlots.map((item) => (
                  <article
                    key={item.key}
                    className={`rounded-xl border p-4 ${
                      item.slot
                        ? 'border-cyan-400/25 bg-[#0b1323]'
                        : 'border-white/[0.07] bg-[#090f1b]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#060a12]">
                          {item.icon}
                        </span>
                        <div>
                          <h4 className="text-xs font-semibold text-white">{item.label}</h4>
                          <p className="text-[11px] text-slate-400">{item.subtitle}</p>
                        </div>
                      </div>
                      {item.slot ? (
                        <span className="rounded-md bg-cyan-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-cyan-200 ring-1 ring-inset ring-cyan-400/30">
                          +{item.slot.load}% tải
                        </span>
                      ) : (
                        <span className="rounded-md bg-white/[0.05] px-2 py-0.5 text-[11px] text-slate-400">
                          Khe trống
                        </span>
                      )}
                    </div>

                    {item.slot ? (
                      <div className="mt-3 border-t border-white/[0.06] pt-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-sm font-bold text-slate-100">{item.slot.name}</span>
                          <span className="rounded bg-fuchsia-500/15 px-1.5 py-0.5 text-[10px] font-medium text-fuchsia-200 ring-1 ring-inset ring-fuchsia-400/30">
                            {item.slot.tier}
                          </span>
                        </div>
                        {item.slot.effect && (
                          <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                            {item.slot.effect}
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="mt-3 border-t border-white/[0.05] pt-2.5 text-xs text-slate-500">
                        Chưa cấy ghép mô-đun. Có thể tìm Ripperdoc chợ đen để lắp đặt.
                      </p>
                    )}
                  </article>
                ))}
              </div>

              <section className="rounded-xl border border-white/[0.08] bg-[#0b1220] p-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Linh kiện & Chrome dự phòng ({reserveEntries.length})
                </h3>
                {reserveEntries.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-500">
                    Chưa có linh kiện cấy ghép dự phòng trong kho.
                  </p>
                ) : (
                  <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {reserveEntries.map(([name, desc]) => (
                      <div
                        key={name}
                        className="rounded-lg border border-white/[0.06] bg-[#070c17] px-3 py-2 text-xs"
                      >
                        <div className="font-semibold text-cyan-200">{name}</div>
                        <p className="mt-0.5 text-slate-300">{desc}</p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* TAB 3: CONTRACTS */}
          {activeTab === 'contracts' && (
            <div className="space-y-4">
              <section>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                  Hợp đồng Fixer đang theo dõi ({contracts.active.length})
                </h3>
                {contracts.active.length === 0 ? (
                  <div className="mt-2.5 rounded-xl border border-white/[0.07] bg-[#0b1220] p-4 text-xs text-slate-400">
                    Hiện chưa có hợp đồng nào đang mở.
                  </div>
                ) : (
                  <div className="mt-2.5 space-y-2.5">
                    {contracts.active.map((c) => (
                      <article
                        key={c.id}
                        className="rounded-xl border border-cyan-400/20 bg-[#0b1220] p-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <h4 className="text-sm font-bold text-white">{c.title}</h4>
                            <p className="mt-0.5 text-xs text-slate-400">
                              Fixer giao việc:{' '}
                              <span className="font-medium text-slate-200">{c.fixer}</span>
                            </p>
                          </div>
                          <div className="text-right">
                            <div className="font-mono text-sm font-bold tabular-nums text-amber-200">
                              {formatCyberpunkCredits(c.rewardCredits)}
                            </div>
                            <div className="mt-1 flex flex-wrap justify-end gap-1.5">
                              <span
                                className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${getDangerBadgeTone(
                                  c.dangerLevel,
                                )}`}
                              >
                                Độ nguy hiểm: {c.dangerLevel}
                              </span>
                              <span className="rounded bg-white/[0.07] px-1.5 py-0.5 text-[10px] font-medium text-cyan-200">
                                {c.status}
                              </span>
                            </div>
                          </div>
                        </div>
                        <p className="mt-2.5 border-t border-white/[0.06] pt-2.5 text-xs leading-relaxed text-slate-300">
                          {c.objective}
                        </p>
                      </article>
                    ))}
                  </div>
                )}
              </section>

              <section className="rounded-xl border border-white/[0.08] bg-[#0b1220] p-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Hợp đồng đã hoàn tất ({contracts.completed.length})
                </h3>
                {contracts.completed.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-500">
                    Chưa có hợp đồng hoàn tất nào được ghi vào hồ sơ Neural-Link.
                  </p>
                ) : (
                  <ul className="mt-2.5 space-y-1.5 text-xs text-slate-300">
                    {contracts.completed.map((title, idx) => (
                      <li
                        key={`${title}_${idx}`}
                        className="flex items-center gap-2 rounded-lg border border-white/[0.05] bg-[#070c17] px-3 py-2"
                      >
                        <span className="font-mono text-[10px] text-emerald-400">✓</span>
                        <span>{title}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          )}

          {/* TAB 4: FACTIONS */}
          {activeTab === 'factions' && (
            <div className="space-y-5">
              {/* 5 Đại Tập Đoàn */}
              <section>
                <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
                  <Building2 className="h-3.5 w-3.5" />
                  5 Đại Tập Đoàn (Megacorps)
                </h3>
                <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {corpEntries.map(([name, standing]) => {
                    const normalizedPct = Math.max(
                      0,
                      Math.min(100, Math.round(((standing.rep + 100) / 200) * 100)),
                    );
                    const stanceLabel =
                      standing.stance || getCyberpunkStandingLabel(standing.rep);
                    return (
                      <article
                        key={name}
                        className="rounded-xl border border-white/[0.08] bg-[#0b1220] p-3.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h4 className="truncate text-sm font-bold text-white">{name}</h4>
                            {MEGACORP_DESCRIPTIONS[name] && (
                              <p className="mt-0.5 text-[11px] text-slate-400">
                                {MEGACORP_DESCRIPTIONS[name]}
                              </p>
                            )}
                          </div>
                          <div className="shrink-0 text-right">
                            <span
                              className={`font-mono text-sm font-bold tabular-nums ${getRepTextTone(
                                standing.rep,
                              )}`}
                            >
                              {standing.rep > 0 ? `+${standing.rep}` : standing.rep}
                            </span>
                            <div className="text-[10px] font-medium text-slate-400">
                              {stanceLabel}
                            </div>
                          </div>
                        </div>
                        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                          <div
                            className={`h-full rounded-full ${getRepBarColor(standing.rep)}`}
                            style={{ width: `${normalizedPct}%` }}
                          />
                        </div>
                        {standing.note && (
                          <p className="mt-2 text-[11px] text-slate-300">{standing.note}</p>
                        )}
                      </article>
                    );
                  })}
                </div>
              </section>

              {/* Băng đảng đường phố */}
              <section>
                <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-fuchsia-300">
                  <Radio className="h-3.5 w-3.5" />
                  Băng Đảng Đường Phố & Thế Lực Ngầm
                </h3>
                {gangEntries.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-500">Chưa ghi nhận dữ liệu băng đảng.</p>
                ) : (
                  <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {gangEntries.map(([name, standing]) => {
                      const normalizedPct = Math.max(
                        0,
                        Math.min(100, Math.round(((standing.rep + 100) / 200) * 100)),
                      );
                      const stanceLabel =
                        standing.stance || getCyberpunkStandingLabel(standing.rep);
                      return (
                        <article
                          key={name}
                          className="rounded-xl border border-white/[0.08] bg-[#0b1220] p-3.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="truncate text-xs font-bold text-white">{name}</h4>
                            <span
                              className={`font-mono text-xs font-bold tabular-nums ${getRepTextTone(
                                standing.rep,
                              )}`}
                            >
                              {standing.rep > 0 ? `+${standing.rep}` : standing.rep}
                            </span>
                          </div>
                          <div className="mt-1 text-[11px] text-slate-400">{stanceLabel}</div>
                          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                            <div
                              className={`h-full rounded-full ${getRepBarColor(standing.rep)}`}
                              style={{ width: `${normalizedPct}%` }}
                            />
                          </div>
                          {standing.note && (
                            <p className="mt-2 text-[11px] text-slate-300">{standing.note}</p>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* TAB 5: CONTACTS & GEAR */}
          {activeTab === 'contacts_gear' && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <section className="rounded-xl border border-white/[0.08] bg-[#0b1220] p-4">
                <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
                  <UserCheck className="h-3.5 w-3.5" />
                  Sổ Liên Lạc Ngầm ({factions.contacts.length})
                </h3>
                {factions.contacts.length === 0 ? (
                  <p className="mt-2.5 text-xs text-slate-500">Chưa có liên hệ nào.</p>
                ) : (
                  <div className="mt-3 space-y-2.5">
                    {factions.contacts.map((c, idx) => (
                      <article
                        key={`${c.name}_${idx}`}
                        className="rounded-lg border border-white/[0.06] bg-[#070c17] p-3 text-xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="font-bold text-white">{c.name}</h4>
                            <p className="text-[11px] text-cyan-300/90">
                              {c.role} · <span className="text-slate-400">{c.faction}</span>
                            </p>
                          </div>
                          <span
                            className={`shrink-0 font-mono text-xs font-semibold tabular-nums ${getRepTextTone(
                              c.trust,
                            )}`}
                          >
                            Tin cậy {c.trust > 0 ? `+${c.trust}` : c.trust}
                          </span>
                        </div>
                        {c.note && (
                          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
                            {c.note}
                          </p>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </section>

              <section className="rounded-xl border border-white/[0.08] bg-[#0b1220] p-4">
                <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
                  <Backpack className="h-3.5 w-3.5" />
                  Trang Bị &amp; Vật Phẩm ({gearEntries.length})
                </h3>
                {gearEntries.length === 0 ? (
                  <p className="mt-2.5 text-xs text-slate-500">
                    Ba lô hiện chưa có trang bị hoặc thuốc ức chế nào.
                  </p>
                ) : (
                  <div className="mt-3 space-y-2">
                    {gearEntries.map(([name, desc]) => (
                      <article
                        key={name}
                        className="rounded-lg border border-white/[0.06] bg-[#070c17] px-3 py-2.5 text-xs"
                      >
                        <div className="font-semibold text-amber-200">{name}</div>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-slate-300">
                          {desc}
                        </p>
                      </article>
                    ))}
                  </div>
                )}
              </section>

              <section className="rounded-xl border border-white/[0.08] bg-[#0b1220] p-4 md:col-span-2">
                <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                  <Building2 className="h-3.5 w-3.5" />
                  Tài Sản, Nơi Trú Ẩn &amp; Phương Tiện ({assetEntries.length})
                </h3>
                {assetEntries.length === 0 ? (
                  <p className="mt-2.5 text-xs text-slate-500">
                    Chưa ghi nhận bất động sản, safehouse, xe bay/mô tô hay ví lạnh/cổ phần nào.
                  </p>
                ) : (
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {assetEntries.map(([name, desc]) => (
                      <article
                        key={name}
                        className="rounded-lg border border-emerald-400/20 bg-[#070c17] px-3 py-2.5 text-xs"
                      >
                        <div className="font-semibold text-emerald-200">{name}</div>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-slate-300">
                          {desc}
                        </p>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
