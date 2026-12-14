import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Building2,
  Briefcase,
  CheckCircle2,
  Coins,
  Crown,
  Flame,
  Handshake,
  MapPin,
  ShieldAlert,
  Sparkles,
  Store,
  Users,
  X,
} from 'lucide-react';
import type {
  MvuHongKongMeta,
  MvuSnapshot,
} from '../types/ark';
import {
  formatHkdAmount,
  getDefaultPoliceHeatLabel,
  getHongKongRankIndex,
  HONG_KONG_RANK_CODE,
  HONG_KONG_RANK_ORDER,
} from '../utils/hongKongMvuHelper';

export interface HongKongTriadMvuProps {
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

type HongKongTabId = 'society' | 'turf' | 'crew' | 'police';

function getPoliceHeatStyle(level: number) {
  if (level >= 80) {
    return {
      barClass: 'bg-gradient-to-r from-rose-600 via-red-500 to-rose-400',
      badgeClass: 'border-rose-500/50 bg-rose-500/15 text-rose-300',
      textClass: 'text-rose-300',
      borderClass: 'border-rose-500/40',
      stageIndex: 3,
    };
  }
  if (level >= 55) {
    return {
      barClass: 'bg-gradient-to-r from-orange-600 via-amber-500 to-rose-500',
      badgeClass: 'border-orange-500/50 bg-orange-500/15 text-orange-300',
      textClass: 'text-orange-300',
      borderClass: 'border-orange-500/35',
      stageIndex: 2,
    };
  }
  if (level >= 30) {
    return {
      barClass: 'bg-gradient-to-r from-amber-500 to-yellow-400',
      badgeClass: 'border-amber-500/45 bg-amber-500/15 text-amber-300',
      textClass: 'text-amber-300',
      borderClass: 'border-amber-500/30',
      stageIndex: 1,
    };
  }
  return {
    barClass: 'bg-gradient-to-r from-cyan-500 to-emerald-400',
    badgeClass: 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300',
    textClass: 'text-cyan-300',
    borderClass: 'border-cyan-500/25',
    stageIndex: 0,
  };
}

function getFactionTone(relation: string, score: number) {
  const lower = relation.toLowerCase();
  if (/bổn\s*bang|đồng\s*minh|thân\s*thiết/i.test(lower) || score >= 45) {
    return {
      badge: 'border-emerald-500/40 bg-emerald-500/12 text-emerald-300',
      bar: 'bg-emerald-400',
    };
  }
  if (/đối\s*địch|thù|chiến|căng\s*thẳng/i.test(lower) || score <= -25) {
    return {
      badge: 'border-rose-500/45 bg-rose-500/15 text-rose-300',
      bar: 'bg-rose-500',
    };
  }
  return {
    badge: 'border-amber-500/40 bg-amber-500/12 text-amber-300',
    bar: 'bg-amber-400',
  };
}

function getTerritoryTone(status: string, pct: number) {
  const lower = status.toLowerCase();
  if (/địch|mất/i.test(lower) || pct < 25) {
    return {
      badge: 'border-rose-500/40 bg-rose-500/12 text-rose-300',
      bar: 'bg-gradient-to-r from-rose-600 to-rose-400',
    };
  }
  if (/tranh\s*chấp|giằng\s*co|hòa\s*hoãn/i.test(lower) || pct < 55) {
    return {
      badge: 'border-amber-500/40 bg-amber-500/12 text-amber-300',
      bar: 'bg-gradient-to-r from-amber-500 to-yellow-400',
    };
  }
  return {
    badge: 'border-cyan-500/40 bg-cyan-500/12 text-cyan-300',
    bar: 'bg-gradient-to-r from-cyan-500 to-teal-400',
  };
}

export const HongKongTriadMvu: React.FC<HongKongTriadMvuProps> = ({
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
  const [activeTab, setActiveTab] = useState<HongKongTabId>('society');

  const hk: MvuHongKongMeta = useMemo(() => {
    if (snapshot?.hongKong) return snapshot.hongKong;
    return {
      societyName: snapshot?.destiny?.faction || 'Hồng Hưng',
      branchName: snapshot?.destiny?.location || 'Cửu Long · Vượng Giác',
      rank: 'Tứ Cửu',
      reputation: 25,
      reputationLabel: 'Tân binh mới nhập cuộc',
      brotherhood: 70,
      brotherhoodLabel: 'Anh em hòa thuận',
      cashHkd: 0,
      cashLabel: 'HK$ 0',
      territories: [],
      businesses: [],
      brothers: [],
      factions: [],
      policeHeat: {
        level: 15,
        agency: 'O记 (OCTB) / ICAC',
        statusLabel: 'Êm ấm · Ngoài tầm ngắm',
      },
    };
  }, [snapshot]);

  const rankIndex = getHongKongRankIndex(hk.rank);
  const rankCode = HONG_KONG_RANK_CODE[hk.rank];
  const cashDisplay = formatHkdAmount(hk.cashHkd, hk.cashLabel);
  const heatLevel = Math.max(0, Math.min(100, hk.policeHeat?.level ?? 15));
  const heatAgency = hk.policeHeat?.agency || 'O记 (OCTB) / ICAC';
  const heatStatus = hk.policeHeat?.statusLabel || getDefaultPoliceHeatLabel(heatLevel);
  const heatStyle = getPoliceHeatStyle(heatLevel);

  const territories = hk.territories || [];
  const businesses = hk.businesses || [];
  const personalAssets = hk.personalAssets || [];
  const brothers = hk.brothers || [];
  const factions = hk.factions || [];
  const objectives = snapshot?.objectives || [];
  const inventory = snapshot?.inventory || [];
  const extraRelations = useMemo(() => {
    const brotherNames = new Set(
      brothers.map((b) => b.name.trim().toLowerCase()),
    );
    return (snapshot?.relations || []).filter(
      (r) => !brotherNames.has(r.name.trim().toLowerCase()),
    );
  }, [brothers, snapshot?.relations]);

  const portraitSrc = snapshot?.portraitImage || mcAvatarData || '';
  const displayName = snapshot?.destiny?.name || mcName || 'Nhân vật chính';
  const locationText =
    snapshot?.destiny?.location || hk.branchName || 'Vượng Giác · Hồng Kông';
  const dateText = hk.storyDate || storyDateLabel || 'Hồng Kông 80–90 · Đêm Neon';

  const triggerAction = (prompt: string) => {
    if (!onInjectAction) return;
    onInjectAction(prompt);
    onClose();
  };

  const tabs: Array<{
    id: HongKongTabId;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: string | number;
  }> = [
    {
      id: 'society',
      label: 'Xã Đoàn',
      icon: Crown,
      badge: rankCode,
    },
    {
      id: 'turf',
      label: 'Địa Bàn',
      icon: MapPin,
      badge: territories.length + businesses.length + personalAssets.length || undefined,
    },
    {
      id: 'crew',
      label: 'Huynh Đệ',
      icon: Users,
      badge: brothers.length + factions.length || undefined,
    },
    {
      id: 'police',
      label: 'O记 · ICAC',
      icon: ShieldAlert,
      badge: `${heatLevel}%`,
    },
  ];

  const isHistorical =
    typeof currentPageIndex === 'number' &&
    typeof sourcePageIndex === 'number' &&
    sourcePageIndex !== currentPageIndex;

  return (
    <div
      className="fixed inset-0 z-[92] flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Bảng MVU Giang Hồ Hồng Kông"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border border-rose-500/30 bg-[#0a0c14] text-slate-100 shadow-[0_0_40px_rgba(244,63,94,0.16)] sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Neon Accent Bar */}
        <div className="h-1 w-full bg-gradient-to-r from-rose-600 via-amber-400 to-cyan-400" />

        {/* Header */}
        <div className="relative border-b border-white/10 bg-gradient-to-b from-[#141726] to-[#0c0f1a] px-4 py-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              {portraitSrc ? (
                <img
                  src={portraitSrc}
                  alt={displayName}
                  className="h-12 w-12 shrink-0 rounded-xl border border-rose-500/40 object-cover shadow-md"
                />
              ) : (
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-rose-500/40 bg-rose-950/50 text-rose-300 font-bold text-base">
                  {rankCode}
                </div>
              )}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded border border-rose-500/40 bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-rose-300">
                    {hk.societyName || 'Xã Đoàn'}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded border border-amber-400/40 bg-amber-500/12 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                    {hk.rank} · {rankCode}
                  </span>
                  {isLiveStream && (
                    <span className="text-[10px] font-medium text-cyan-300 animate-pulse">
                      Đang đồng bộ...
                    </span>
                  )}
                </div>
                <h2 className="mt-1 truncate text-base font-bold tracking-tight text-white">
                  {displayName}
                  {hk.streetAlias ? (
                    <span className="ml-1.5 text-xs font-medium text-cyan-300/90">
                      “{hk.streetAlias}”
                    </span>
                  ) : null}
                </h2>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1 truncate">
                    <MapPin className="h-3 w-3 shrink-0 text-cyan-400" />
                    <span className="truncate">{locationText}</span>
                  </span>
                  <span className="text-slate-600">·</span>
                  <span className="truncate">{dateText}</span>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <div className="hidden sm:flex flex-col items-end rounded-lg border border-amber-400/30 bg-amber-500/10 px-2.5 py-1">
                <span className="text-[9px] font-semibold uppercase tracking-wider text-amber-300/80">
                  Tiền mặt
                </span>
                <span className="text-xs font-bold tabular-nums text-amber-300">
                  {cashDisplay}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 transition hover:border-rose-500/40 hover:bg-rose-500/15 hover:text-white"
                aria-label="Đóng bảng MVU Giang Hồ Hồng Kông"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Mobile Cash + Compact Police Heat Alert Strip */}
          <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-[1fr_auto]">
            <button
              type="button"
              onClick={() => setActiveTab('police')}
              className={`flex items-center gap-2.5 rounded-lg border ${heatStyle.borderClass} bg-[#0b0d17]/90 px-2.5 py-1.5 text-left transition hover:bg-white/5`}
            >
              <ShieldAlert className={`h-4 w-4 shrink-0 ${heatStyle.textClass}`} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="truncate font-semibold text-slate-200">
                    {heatAgency}
                    <span className={`ml-1.5 font-normal ${heatStyle.textClass}`}>
                      · {heatStatus}
                    </span>
                  </span>
                  <span className={`shrink-0 font-bold tabular-nums ${heatStyle.textClass}`}>
                    {heatLevel}%
                  </span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${heatStyle.barClass}`}
                    style={{ width: `${Math.max(4, heatLevel)}%` }}
                  />
                </div>
              </div>
            </button>

            <div className="flex sm:hidden items-center justify-between rounded-lg border border-amber-400/25 bg-amber-500/10 px-3 py-1.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-amber-200/80">
                <Coins className="h-3.5 w-3.5 text-amber-400" />
                Quỹ tiền mặt
              </span>
              <span className="text-xs font-bold tabular-nums text-amber-300">
                {cashDisplay}
              </span>
            </div>
          </div>

          {isHistorical && (
            <div className="mt-2 rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] text-amber-200">
              Đang xem hồ sơ tại lượt cũ #{(sourcePageIndex ?? 0) + 1}.
            </div>
          )}
        </div>

        {/* 4-Tab Navigation */}
        <div className="grid grid-cols-4 border-b border-white/10 bg-[#0d101c]">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex flex-col items-center justify-center gap-0.5 px-1 py-2.5 text-[11px] font-semibold transition sm:flex-row sm:gap-1.5 sm:text-xs ${
                  active
                    ? 'bg-rose-500/10 text-white'
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                }`}
              >
                <Icon
                  className={`h-3.5 w-3.5 ${active ? 'text-rose-400' : 'text-slate-500'}`}
                />
                <span className="truncate">{tab.label}</span>
                {tab.badge !== undefined && (
                  <span
                    className={`hidden sm:inline-block rounded px-1 py-0.5 text-[10px] tabular-nums ${
                      active
                        ? 'bg-rose-500/20 text-rose-200'
                        : 'bg-white/5 text-slate-400'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-rose-500 via-amber-400 to-cyan-400" />
                )}
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-4">
          {!snapshot && (
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-center">
              <p className="text-sm font-medium text-slate-200">
                Hồ sơ Giang Hồ sẽ tự động đồng bộ ngay sau lượt kể đầu tiên.
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Thứ bậc xã đoàn, địa bàn, sản nghiệp HK$, huynh đệ và mức cảnh báo O记 / ICAC được cập nhật 1 chiều từ chính văn.
              </p>
            </div>
          )}

          {/* TAB 1: THỨ BẬC XÃ ĐOÀN & UY DANH */}
          {activeTab === 'society' && (
            <div className="space-y-3.5">
              {hk.headline && (
                <div className="rounded-xl border border-cyan-500/25 bg-cyan-950/20 px-3.5 py-2.5">
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
                    <Sparkles className="h-3 w-3" />
                    Tình hình giang hồ đêm nay
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-200">
                    {hk.headline}
                  </p>
                </div>
              )}

              {/* Rank Ladder */}
              <div className="rounded-xl border border-white/10 bg-[#111524] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Crown className="h-4 w-4 text-amber-400" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                      Thứ Bậc Xã Đoàn
                    </h3>
                  </div>
                  <span className="text-[11px] font-semibold text-amber-300">
                    {hk.societyName || 'Xã đoàn'} · {hk.branchName || 'Đường khẩu'}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                  {HONG_KONG_RANK_ORDER.map((rankName, idx) => {
                    const isCurrent = idx === rankIndex;
                    const isPassed = idx < rankIndex;
                    return (
                      <div
                        key={rankName}
                        className={`rounded-lg border px-2 py-2 text-center transition ${
                          isCurrent
                            ? 'border-rose-400/70 bg-gradient-to-b from-rose-500/25 to-rose-950/30 text-white shadow-[0_0_14px_rgba(244,63,94,0.22)]'
                            : isPassed
                              ? 'border-amber-400/35 bg-amber-500/10 text-amber-200'
                              : 'border-white/10 bg-white/[0.02] text-slate-500'
                        }`}
                      >
                        <div className="text-[10px] font-mono opacity-80">
                          {HONG_KONG_RANK_CODE[rankName]}
                        </div>
                        <div className="mt-0.5 text-[11px] font-bold leading-tight">
                          {rankName}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Reputation & Brotherhood Meters */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-[#111524] p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-200">
                      <Award className="h-4 w-4 text-amber-400" />
                      Uy Danh Giang Hồ
                    </span>
                    <span className="text-sm font-bold tabular-nums text-amber-300">
                      {hk.reputation}/100
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-500 via-yellow-400 to-rose-400"
                      style={{ width: `${Math.max(4, hk.reputation)}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] text-slate-400">
                    {hk.reputationLabel || 'Danh tiếng trong giới xã đoàn Cảng Thơm'}
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#111524] p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-200">
                      <Flame className="h-4 w-4 text-rose-400" />
                      Nghĩa Khí Anh Em
                    </span>
                    <span className="text-sm font-bold tabular-nums text-rose-300">
                      {hk.brotherhood}/100
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-rose-500 via-pink-500 to-amber-400"
                      style={{ width: `${Math.max(4, hk.brotherhood)}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] text-slate-400">
                    {hk.brotherhoodLabel || 'Tình huynh đệ & chữ tín trong đường khẩu'}
                  </p>
                </div>
              </div>

              {/* Active Objectives */}
              {objectives.length > 0 && (
                <div className="rounded-xl border border-white/10 bg-[#111524] p-3.5">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-200">
                    <CheckCircle2 className="h-4 w-4 text-cyan-400" />
                    Sự Vụ Đang Diễn Ra
                  </div>
                  <div className="mt-2.5 space-y-2">
                    {objectives.map((obj, idx) => {
                      const statusLabel =
                        obj.status === 'completed'
                          ? 'Hoàn thành'
                          : obj.status === 'failed'
                            ? 'Thất bại'
                            : 'Đang làm';
                      return (
                        <div
                          key={`${obj.title}-${idx}`}
                          className="rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-white">
                              {obj.title}
                            </span>
                            <span className="shrink-0 rounded border border-cyan-500/30 bg-cyan-500/10 px-1.5 py-0.5 text-[10px] font-medium text-cyan-300">
                              {statusLabel}
                            </span>
                          </div>
                          {(obj.progress || obj.location) && (
                            <p className="mt-1 text-[11px] text-slate-400">
                              {obj.progress || ''}
                              {obj.progress && obj.location ? ' · ' : ''}
                              {obj.location || ''}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Quick Atmospheric Actions */}
              {onInjectAction && (
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      triggerAction(
                        'Rủ anh em ghé trà lâu đêm khuya gọi dimsum và trà Phổ Nhĩ, vừa ăn đêm vừa nắm tình hình các tuyến phố.',
                      )
                    }
                    className="rounded-lg border border-amber-400/35 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/20"
                  >
                    Ăn đêm trà lâu cùng anh em
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      triggerAction(
                        'Liên hệ đại ca trong đường khẩu báo cáo tình hình địa bàn và hỏi xem tối nay có việc gì cần ra mặt.',
                      )
                    }
                    className="rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/20"
                  >
                    Gặp đại ca nhận việc
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: ĐỊA BÀN & SẢN NGHIỆP */}
          {activeTab === 'turf' && (
            <div className="space-y-3.5">
              {/* Cash & Asset Overview */}
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-amber-200/80">
                    Tiền Mặt
                  </div>
                  <div className="mt-1 text-sm font-bold tabular-nums text-amber-300 sm:text-base">
                    {cashDisplay}
                  </div>
                </div>
                <div className="rounded-xl border border-cyan-500/25 bg-cyan-500/10 p-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-cyan-200/80">
                    Địa Bàn
                  </div>
                  <div className="mt-1 text-sm font-bold tabular-nums text-cyan-300 sm:text-base">
                    {territories.length} khu vực
                  </div>
                </div>
                <div className="rounded-xl border border-rose-500/25 bg-rose-500/10 p-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-rose-200/80">
                    Sản Nghiệp
                  </div>
                  <div className="mt-1 text-sm font-bold tabular-nums text-rose-300 sm:text-base">
                    {businesses.length} cơ sở
                  </div>
                </div>
              </div>

              {/* Territories */}
              <div className="rounded-xl border border-white/10 bg-[#111524] p-3.5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-200">
                  <MapPin className="h-4 w-4 text-cyan-400" />
                  Địa Bàn Cảng Thơm
                </div>

                {territories.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-400">
                    Chưa có địa bàn nào được ghi nhận. Khi bạn tiếp quản hoặc tranh chấp khu vực (Vượng Giác, Đồng La Loan, Tiêm Sa Chủy, Cửu Long, Du Ma Địa...), danh sách sẽ hiển thị tại đây.
                  </p>
                ) : (
                  <div className="mt-2.5 space-y-2.5">
                    {territories.map((t, idx) => {
                      const tone = getTerritoryTone(t.status, t.controlPct);
                      return (
                        <div
                          key={`${t.name}-${idx}`}
                          className="rounded-lg border border-white/10 bg-white/[0.02] p-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-white">
                                {t.name}
                              </span>
                              <span
                                className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${tone.badge}`}
                              >
                                {t.status}
                              </span>
                            </div>
                            <span className="text-xs font-bold tabular-nums text-cyan-300">
                              {t.controlPct}%
                            </span>
                          </div>
                          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                            <div
                              className={`h-full rounded-full ${tone.bar}`}
                              style={{ width: `${Math.max(4, t.controlPct)}%` }}
                            />
                          </div>
                          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                            <span className="text-slate-400">
                              {t.note || 'Tuyến phố hoạt động đêm'}
                            </span>
                            {t.incomeLabel && (
                              <span className="font-semibold tabular-nums text-amber-300">
                                {t.incomeLabel}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Businesses */}
              <div className="rounded-xl border border-white/10 bg-[#111524] p-3.5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-200">
                  <Store className="h-4 w-4 text-amber-400" />
                  Sản Nghiệp & Cơ Sở Kinh Doanh
                </div>

                {businesses.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-400">
                    Chưa có quán bar, hộp đêm, sòng bài hay bãi xe nào thuộc quyền quản lý.
                  </p>
                ) : (
                  <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {businesses.map((biz, idx) => (
                      <div
                        key={`${biz.name}-${idx}`}
                        className="rounded-lg border border-white/10 bg-white/[0.02] p-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="truncate text-xs font-bold text-white">
                              {biz.name}
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] text-slate-400">
                              <span className="rounded bg-white/10 px-1.5 py-0.5 text-slate-200">
                                {biz.kind}
                              </span>
                              {biz.district && <span>{biz.district}</span>}
                            </div>
                          </div>
                          {biz.revenueLabel && (
                            <span className="shrink-0 text-[11px] font-bold tabular-nums text-amber-300">
                              {biz.revenueLabel}
                            </span>
                          )}
                        </div>
                        {(biz.status || biz.note) && (
                          <p className="mt-1.5 text-[11px] text-slate-400">
                            {biz.status ? `${biz.status}` : ''}
                            {biz.status && biz.note ? ' · ' : ''}
                            {biz.note || ''}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Personal Assets */}
              <div className="rounded-xl border border-white/10 bg-[#111524] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-200">
                    <Briefcase className="h-4 w-4 text-emerald-400" />
                    Tài Sản Cá Nhân (Nhà Ở · Xe Sang · Đồng Hồ · Vàng Bạc)
                  </div>
                  <span className="text-[11px] font-semibold tabular-nums text-emerald-300">
                    {personalAssets.length} món
                  </span>
                </div>

                {personalAssets.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-400">
                    Chưa ghi nhận tài sản cá nhân đứng tên riêng (căn hộ, biệt thự Mid-Levels, xe sang, đồng hồ Rolex, vàng thỏi/cổ phiếu).
                  </p>
                ) : (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {personalAssets.map((asset, idx) => (
                      <span
                        key={`${asset}-${idx}`}
                        className="rounded-lg border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-100"
                      >
                        {asset}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {onInjectAction && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      triggerAction(
                        'Dẫn anh em đi một vòng kiểm tra các cơ sở đang quản lý, hỏi thăm chủ quán và thu khoản doanh thu định kỳ.',
                      )
                    }
                    className="rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
                  >
                    Tuần tra địa bàn & thu doanh thu
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      triggerAction(
                        'Tìm hiểu một tụ điểm mới (quán bar, hộp đêm hoặc bãi xe) để tính chuyện hùn vốn làm ăn mở rộng sản nghiệp.',
                      )
                    }
                    className="rounded-lg border border-amber-400/35 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/20"
                  >
                    Mở rộng cơ sở kinh doanh
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: HUYNH ĐỆ & BANG HỘI */}
          {activeTab === 'crew' && (
            <div className="space-y-3.5">
              {/* Trusted Brothers */}
              <div className="rounded-xl border border-white/10 bg-[#111524] p-3.5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-200">
                  <Users className="h-4 w-4 text-rose-400" />
                  Huynh Đệ & Đàn Em Thân Tín
                </div>

                {brothers.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-400">
                    Chưa có danh sách đàn em thân tín. Khi kết giao và thu phục anh em trong truyện, độ trung thành của họ sẽ tự cập nhật tại đây.
                  </p>
                ) : (
                  <div className="mt-2.5 space-y-2">
                    {brothers.map((bro, idx) => (
                      <div
                        key={`${bro.name}-${idx}`}
                        className="rounded-lg border border-white/10 bg-white/[0.02] p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <span className="text-xs font-bold text-white">
                              {bro.name}
                            </span>
                            {bro.role && (
                              <span className="ml-1.5 text-[11px] text-slate-400">
                                · {bro.role}
                              </span>
                            )}
                          </div>
                          <span className="shrink-0 text-[11px] font-bold tabular-nums text-rose-300">
                            Trung thành {bro.loyalty}%
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-rose-500 to-amber-400"
                            style={{ width: `${Math.max(4, bro.loyalty)}%` }}
                          />
                        </div>
                        {(bro.status || bro.note) && (
                          <p className="mt-1.5 text-[11px] text-slate-400">
                            {bro.status || ''}
                            {bro.status && bro.note ? ' · ' : ''}
                            {bro.note || ''}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Triad Factions */}
              <div className="rounded-xl border border-white/10 bg-[#111524] p-3.5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-200">
                  <Handshake className="h-4 w-4 text-amber-400" />
                  Quan Hệ Các Xã Đoàn
                </div>

                {factions.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-400">
                    Quan hệ với Hồng Hưng, Đông Tinh, Hòa Liên Thắng và các thế lực Cảng Thơm sẽ hiển thị tại đây.
                  </p>
                ) : (
                  <div className="mt-2.5 space-y-2">
                    {factions.map((fac, idx) => {
                      const tone = getFactionTone(fac.relation, fac.relationScore);
                      const pct = Math.max(
                        4,
                        Math.min(100, Math.round((fac.relationScore + 100) / 2)),
                      );
                      return (
                        <div
                          key={`${fac.name}-${idx}`}
                          className="rounded-lg border border-white/10 bg-white/[0.02] p-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-white">
                                {fac.name}
                              </span>
                              <span
                                className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${tone.badge}`}
                              >
                                {fac.relation}
                              </span>
                            </div>
                            <span className="text-[11px] font-bold tabular-nums text-slate-300">
                              {fac.relationScore > 0
                                ? `+${fac.relationScore}`
                                : fac.relationScore}
                            </span>
                          </div>
                          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                            <div
                              className={`h-full rounded-full ${tone.bar}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-slate-400">
                            {fac.leader && (
                              <span>
                                Đại diện: <strong className="text-slate-200">{fac.leader}</strong>
                              </span>
                            )}
                            {fac.turf && (
                              <span>
                                Địa bàn: <strong className="text-slate-200">{fac.turf}</strong>
                              </span>
                            )}
                          </div>
                          {fac.note && (
                            <p className="mt-1 text-[11px] text-slate-400">{fac.note}</p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Extra Key Contacts from relations */}
              {extraRelations.length > 0 && (
                <div className="rounded-xl border border-white/10 bg-[#111524] p-3.5">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-200">
                    <Building2 className="h-4 w-4 text-cyan-400" />
                    Nhân Mạch Khác
                  </div>
                  <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {extraRelations.map((rel, idx) => (
                      <div
                        key={`${rel.name}-${idx}`}
                        className="rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-xs font-bold text-white">
                            {rel.name}
                          </span>
                          {rel.attitude && (
                            <span className="shrink-0 text-[10px] text-cyan-300">
                              {rel.attitude}
                            </span>
                          )}
                        </div>
                        {(rel.faction || rel.realm) && (
                          <div className="text-[11px] text-slate-400">
                            {rel.faction || rel.realm}
                          </div>
                        )}
                        {rel.statusNote && (
                          <p className="mt-1 text-[11px] text-slate-400">
                            {rel.statusNote}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {onInjectAction && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      triggerAction(
                        'Mở một bàn tiệc nhỏ ở quán hải sản đại bài đương mời các anh em thân tín cụng ly gắn kết nghĩa khí.',
                      )
                    }
                    className="rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/20"
                  >
                    Mở tiệc khao anh em
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      triggerAction(
                        'Chủ động hẹn đại diện xã đoàn đối phương tới trà lâu Tiêm Sa Chủy ngồi xuống uống trà đàm phán phân chia lại lợi ích.',
                      )
                    }
                    className="rounded-lg border border-amber-400/35 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/20"
                  >
                    Hẹn đàm phán bàn tiệc
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: CẢNH SÁT (O记 / ICAC) & VẬT DỤNG */}
          {activeTab === 'police' && (
            <div className="space-y-3.5">
              <div
                className={`rounded-xl border ${heatStyle.borderClass} bg-[#111524] p-4`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <AlertTriangle className={`h-4 w-4 ${heatStyle.textClass}`} />
                      <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                        Mức Độ Chú Ý Của Cảnh Sát
                      </h3>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-slate-300">
                      Đơn vị theo dõi: <span className={heatStyle.textClass}>{heatAgency}</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <div className={`text-2xl font-black tabular-nums ${heatStyle.textClass}`}>
                      {heatLevel}%
                    </div>
                    <span
                      className={`inline-block rounded border px-1.5 py-0.5 text-[10px] font-semibold ${heatStyle.badgeClass}`}
                    >
                      {heatStatus}
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${heatStyle.barClass}`}
                    style={{ width: `${Math.max(4, heatLevel)}%` }}
                  />
                </div>

                {/* 4 Alert Stages */}
                <div className="mt-3 grid grid-cols-4 gap-1.5 text-center">
                  {[
                    { label: 'Êm ấm', range: '0–29%' },
                    { label: 'Để mắt', range: '30–54%' },
                    { label: 'Theo sát', range: '55–79%' },
                    { label: 'Càn quét', range: '80–100%' },
                  ].map((stage, idx) => {
                    const active = idx === heatStyle.stageIndex;
                    return (
                      <div
                        key={stage.label}
                        className={`rounded-lg border px-1.5 py-1.5 ${
                          active
                            ? `${heatStyle.badgeClass} font-bold`
                            : 'border-white/10 bg-white/[0.02] text-slate-500'
                        }`}
                      >
                        <div className="text-[11px]">{stage.label}</div>
                        <div className="text-[9px] tabular-nums opacity-80">
                          {stage.range}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {hk.policeHeat?.alertNote && (
                  <div className="mt-3 rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-xs text-slate-300">
                    {hk.policeHeat.alertNote}
                  </div>
                )}

                {onInjectAction && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        triggerAction(
                          'Nhắc anh em tạm thời ém quân, kinh doanh đàng hoàng kín tiếng vài ngày để tránh tạo cớ cho tổ O记 và ICAC.',
                        )
                      }
                      className="rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
                    >
                      Ém quân hạ nhiệt
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        triggerAction(
                          'Nhờ người quen trong giới luật sư và quan hệ hai bờ hắc bạch dò la động tĩnh mới nhất từ phía O记 và ICAC.',
                        )
                      }
                      className="rounded-lg border border-amber-400/35 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/20"
                    >
                      Dò la tin tức O记 / ICAC
                    </button>
                  </div>
                )}
              </div>

              {/* Pocket Items / Inventory */}
              {inventory.length > 0 && (
                <div className="rounded-xl border border-white/10 bg-[#111524] p-3.5">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-200">
                    <Briefcase className="h-4 w-4 text-cyan-400" />
                    Đồ Mang Theo & Giấy Tờ
                  </div>
                  <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {inventory.map((item, idx) => (
                      <div
                        key={`${item.name}-${idx}`}
                        className="rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-xs font-semibold text-white">
                            {item.name}
                          </span>
                          {item.quantity && item.quantity !== '1' && (
                            <span className="text-[10px] font-bold tabular-nums text-amber-300">
                              {item.quantity}
                            </span>
                          )}
                        </div>
                        {item.effect && (
                          <p className="mt-0.5 text-[11px] text-slate-400">
                            {item.effect}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
