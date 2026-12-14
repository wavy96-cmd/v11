import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Award,
  Battery,
  Briefcase,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Flame,
  Gem,
  Heart,
  HeartPulse,
  Home,
  Landmark,
  MapPin,
  Newspaper,
  Shield,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  UserCheck,
  Users,
  X,
  Zap,
} from 'lucide-react';
import type {
  MvuFootballClubContext,
  MvuFootballMeta,
  MvuFootballNewsItem,
  MvuFootballRelationship,
  MvuSnapshot,
} from '../types/ark';
import {
  createDefaultFootballMeta,
  formatFootballCashEur,
  formatFootballMarketValueEurM,
  formatFootballWageEurK,
} from '../utils/footballMvuHelper';

export interface FootballCareerMvuProps {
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

type FootballTabId = 'overview' | 'stats' | 'club' | 'life';

function getAttrColor(val: number): { bar: string; text: string } {
  if (val >= 88) {
    return {
      bar: 'bg-gradient-to-r from-emerald-500 to-teal-300',
      text: 'text-emerald-300',
    };
  }
  if (val >= 78) {
    return {
      bar: 'bg-gradient-to-r from-amber-500 to-yellow-300',
      text: 'text-amber-300',
    };
  }
  if (val >= 65) {
    return {
      bar: 'bg-gradient-to-r from-sky-500 to-cyan-300',
      text: 'text-sky-300',
    };
  }
  return {
    bar: 'bg-slate-500',
    text: 'text-slate-300',
  };
}

function getAffinityColor(val: number): { bar: string; text: string } {
  if (val >= 75) {
    return {
      bar: 'bg-gradient-to-r from-emerald-500 to-teal-300',
      text: 'text-emerald-300',
    };
  }
  if (val >= 40) {
    return {
      bar: 'bg-gradient-to-r from-sky-500 to-emerald-400',
      text: 'text-sky-300',
    };
  }
  if (val >= 0) {
    return {
      bar: 'bg-slate-400',
      text: 'text-slate-300',
    };
  }
  return {
    bar: 'bg-gradient-to-r from-rose-600 to-rose-400',
    text: 'text-rose-300',
  };
}

function getStaminaTone(stamina: number): {
  label: string;
  bar: string;
  text: string;
} {
  if (stamina >= 75) {
    return {
      label: 'Sung sức',
      bar: 'bg-gradient-to-r from-emerald-500 to-teal-300',
      text: 'text-emerald-300',
    };
  }
  if (stamina >= 50) {
    return {
      label: 'Ổn định',
      bar: 'bg-gradient-to-r from-sky-500 to-cyan-300',
      text: 'text-sky-300',
    };
  }
  if (stamina >= 35) {
    return {
      label: 'Mệt nhẹ',
      bar: 'bg-gradient-to-r from-amber-500 to-yellow-300',
      text: 'text-amber-300',
    };
  }
  return {
    label: 'Quá tải · Nguy cơ chấn thương',
    bar: 'bg-gradient-to-r from-rose-600 to-rose-400',
    text: 'text-rose-300',
  };
}

function isPlayerInjured(healthStatus: string): boolean {
  return /chấn\s*thương|rách|đứt|căng\s*cơ|lật|gãy|nghỉ\s*thi\s*đấu|injured|bong\s*gân/i.test(
    healthStatus || '',
  );
}

interface RecentFormToken {
  code: 'T' | 'H' | 'B';
  title: string;
  cls: string;
}

function parseRecentFormTokens(recentForm: string): RecentFormToken[] {
  const raw = String(recentForm || '').trim();
  if (!raw || /chưa\s*thi\s*đấu/i.test(raw)) return [];
  const matches = raw.toUpperCase().match(/[THBWDL]/g) || [];
  return matches.slice(0, 5).map((ch) => {
    if (ch === 'T' || ch === 'W') {
      return {
        code: 'T',
        title: 'Thắng',
        cls: 'border-emerald-400/35 bg-emerald-500/20 text-emerald-200',
      };
    }
    if (ch === 'H' || ch === 'D') {
      return {
        code: 'H',
        title: 'Hòa',
        cls: 'border-amber-400/35 bg-amber-500/20 text-amber-200',
      };
    }
    return {
      code: 'B',
      title: 'Thua',
      cls: 'border-rose-400/35 bg-rose-500/20 text-rose-200',
    };
  });
}

export const FootballCareerMvu: React.FC<FootballCareerMvuProps> = ({
  snapshot,
  mcName,
  mcAvatarData,
  storyDateLabel,
  currentPageIndex = 0,
  sourcePageIndex = null,
  isLiveStream = false,
  onClose,
  onInjectAction,
}) => {
  const [activeTab, setActiveTab] = useState<FootballTabId>('overview');

  const fb: MvuFootballMeta = useMemo(() => {
    if (snapshot?.football) return snapshot.football;
    return createDefaultFootballMeta({
      club: snapshot?.destiny?.faction || 'Real Madrid Castilla / Đang thử việc',
      dateLabel: storyDateLabel || '15/08/2026',
    });
  }, [snapshot, storyDateLabel]);

  const mergedRelationships: MvuFootballRelationship[] = useMemo(() => {
    const map = new Map<string, MvuFootballRelationship>();
    for (const rel of fb.featuredRelationships || []) {
      if (!rel?.name) continue;
      map.set(rel.name.trim().toLowerCase(), rel);
    }
    for (const rel of snapshot?.relations || []) {
      if (!rel?.name || rel.isDeceased) continue;
      const key = rel.name.trim().toLowerCase();
      if (!map.has(key)) {
        map.set(key, {
          name: rel.name,
          role: rel.kind || rel.attitude || 'Liên hệ',
          affinity: typeof rel.affinity === 'number' ? rel.affinity : 50,
          note: rel.statusNote,
        });
      }
    }
    return Array.from(map.values());
  }, [fb.featuredRelationships, snapshot?.relations]);

  const portraitSrc = snapshot?.portraitImage || mcAvatarData || '';
  const displayName = snapshot?.destiny?.name?.trim() || mcName.trim() || 'Cầu thủ';
  const xpPct = Math.max(
    0,
    Math.min(100, Math.round((fb.xpCurrent / Math.max(1, fb.xpRequired)) * 100)),
  );
  const objectives = snapshot?.objectives || [];

  const syncLabel = isLiveStream
    ? `Trang ${currentPageIndex + 1} · Trực tiếp`
    : sourcePageIndex !== null && sourcePageIndex >= 0
      ? sourcePageIndex === currentPageIndex
        ? `Đồng bộ Trang ${sourcePageIndex + 1}`
        : `Giữ từ Trang ${sourcePageIndex + 1}`
      : `Trang ${currentPageIndex + 1} · Khởi đầu`;

  const attrList: { key: string; label: string; desc: string; value: number }[] = [
    { key: 'PAC', label: 'Tốc độ (PAC)', desc: 'Bứt tốc & Nước rút', value: fb.stats.pac },
    { key: 'SHO', label: 'Dứt điểm (SHO)', desc: 'Lực sút & Chọn vị trí', value: fb.stats.sho },
    { key: 'PAS', label: 'Chuyền bóng (PAS)', desc: 'Tầm nhìn & Chọc khe', value: fb.stats.pas },
    { key: 'DRI', label: 'Rê bóng (DRI)', desc: 'Kiểm soát & Thăng bằng', value: fb.stats.dri },
    { key: 'DEF', label: 'Phòng ngự (DEF)', desc: 'Cắt bóng & Kèm người', value: fb.stats.def },
    { key: 'PHY', label: 'Thể chất (PHY)', desc: 'Thể lực & Tranh chấp', value: fb.stats.phy },
  ];

  const stamina = Math.max(0, Math.min(100, Math.round(fb.stamina ?? 100)));
  const staminaTone = getStaminaTone(stamina);
  const healthStatus = fb.healthStatus || 'Khỏe mạnh';
  const injured = isPlayerInjured(healthStatus);
  const injuryHistory = fb.injuryHistory || [];
  const playerTraits = fb.playerTraits || [];
  const clubContext: MvuFootballClubContext = fb.clubContext || {
    manager: 'HLV trưởng CLB · Sơ đồ hiện đại 4-3-3',
    lockerRoomMood: 'Tập trung · Cạnh tranh lành mạnh',
    recentForm: 'Chưa thi đấu',
    competitions: 'Đầu mùa giải · Đang khởi động',
    careerTotals: {
      clubMatches: fb.seasonStats.matches,
      clubGoals: fb.seasonStats.goals,
      clubAssists: fb.seasonStats.assists,
      intlMatches: 0,
      intlGoals: 0,
      intlAssists: 0,
    },
    honors: [],
  };
  const recentFormTokens = parseRecentFormTokens(clubContext.recentForm);
  const newsFeed: MvuFootballNewsItem[] = useMemo(() => {
    if (fb.footballNews && fb.footballNews.length > 0) {
      return fb.footballNews.slice(0, 5);
    }
    if (fb.headline?.trim()) {
      return [
        {
          title: fb.headline.trim(),
          source: 'Truyền thông Bóng đá',
          tag: 'Tiêu điểm',
        },
      ];
    }
    return [];
  }, [fb.footballNews, fb.headline]);

  const triggerAction = (promptText: string) => {
    if (!onInjectAction) return;
    onInjectAction(promptText);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[92] flex items-end justify-center bg-black/80 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="EA SPORTS FC 26 — Player Career HUD"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl border-t border-emerald-400/25 bg-[#0B1220] text-slate-100 shadow-[0_24px_72px_rgba(0,0,0,0.85)] sm:rounded-2xl sm:border"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="flex justify-center bg-[#090F1B] pt-2.5 pb-1 sm:hidden">
          <div className="h-1 w-10 rounded-full bg-white/20" />
        </div>

        {/* Broadcast Header */}
        <div className="border-b border-white/[0.08] bg-gradient-to-r from-[#090F1B] via-[#0F1B31] to-[#0B1926] px-4 py-3.5 sm:px-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3.5">
              {/* Player Avatar / Crest */}
              <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-emerald-400/35 bg-[#122038]">
                {portraitSrc && !portraitSrc.startsWith('__cleared') ? (
                  <img
                    src={portraitSrc}
                    alt={displayName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Trophy className="h-6 w-6 text-emerald-300" />
                )}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                    EA SPORTS FC 26 · CAREER HUD
                  </span>
                  <span className="text-slate-600" aria-hidden="true">
                    ·
                  </span>
                  <span className="truncate text-[11px] font-medium text-slate-400 tabular-nums">
                    {fb.dateLabel} · Mùa {fb.season}
                  </span>
                </div>
                <h2 className="mt-0.5 truncate text-lg font-bold tracking-tight text-white sm:text-xl">
                  {displayName}
                </h2>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-slate-300">
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-200">
                    <Shield className="h-3.5 w-3.5 text-amber-300" />
                    {fb.club}
                  </span>
                  <span className="text-slate-600" aria-hidden="true">
                    |
                  </span>
                  <span className="inline-flex items-center gap-1 text-sky-200">
                    <Target className="h-3.5 w-3.5 text-sky-300" />
                    {fb.position} ({fb.fcIqRole})
                  </span>
                </div>
              </div>
            </div>

            {/* OVR / POT Hero Telemetry + Close */}
            <div className="flex shrink-0 items-start gap-3">
              <div className="flex items-center gap-2.5 rounded-xl border border-amber-400/30 bg-[#142038] px-3 py-1.5 text-right">
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    OVR
                  </div>
                  <div className="text-2xl font-black leading-none text-amber-300 tabular-nums">
                    {fb.ovr}
                  </div>
                </div>
                <div className="h-7 w-px bg-white/10" />
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    POT
                  </div>
                  <div className="text-lg font-bold leading-none text-emerald-300 tabular-nums">
                    {fb.potential}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng bảng FC 26 Career"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-300 transition-colors hover:bg-white/[0.1] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* XP Level-Up Progress Bar */}
          <div className="mt-3 flex items-center gap-3 text-[11px]">
            <span className="shrink-0 font-semibold text-slate-300 tabular-nums">
              XP {fb.xpCurrent.toLocaleString('en-US')} /{' '}
              {fb.xpRequired.toLocaleString('en-US')}
              {fb.xpGain > 0 ? (
                <span className="ml-1.5 font-bold text-emerald-300">
                  (+{fb.xpGain} XP)
                </span>
              ) : null}
            </span>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.08]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-amber-300 transition-all duration-300"
                style={{ width: `${xpPct}%` }}
              />
            </div>
            <span className="shrink-0 font-bold text-slate-300 tabular-nums">
              {xpPct}%
            </span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex overflow-x-auto border-b border-white/[0.08] bg-[#090F1B] px-3 sm:px-5">
          {[
            { id: 'overview' as FootballTabId, label: 'Tổng quan', icon: Trophy },
            { id: 'stats' as FootballTabId, label: 'Chỉ số & FM Traits', icon: Zap },
            { id: 'club' as FootballTabId, label: 'CLB & Tin tức', icon: Newspaper },
            { id: 'life' as FootballTabId, label: 'Đời tư & Quan hệ', icon: Heart },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex shrink-0 items-center gap-1.5 whitespace-nowrap px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'text-emerald-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{tab.label}</span>
                {active && (
                  <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-emerald-400" />
                )}
              </button>
            );
          })}
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-6">
          {activeTab === 'overview' && (
            <>
              {/* FM Physical Status (Stamina & Health) + Club Context Quick Strip */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div
                  className={`rounded-xl border p-3.5 ${
                    injured
                      ? 'border-rose-400/35 bg-[#1B1222]'
                      : 'border-white/[0.08] bg-[#111A2E]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-300">
                      <Battery className="h-3.5 w-3.5 text-emerald-300" />
                      <span>Thể lực &amp; Sức khỏe</span>
                    </div>
                    <span className={`text-xs font-bold tabular-nums ${staminaTone.text}`}>
                      {stamina}/100 · {staminaTone.label}
                    </span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/[0.08]">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${staminaTone.bar}`}
                      style={{ width: `${stamina}%` }}
                    />
                  </div>
                  <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
                    <span
                      className={`inline-flex min-w-0 items-center gap-1.5 font-medium ${
                        injured ? 'text-rose-200' : 'text-emerald-200'
                      }`}
                    >
                      {injured ? (
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-rose-400" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      )}
                      <span className="truncate">{healthStatus}</span>
                    </span>
                    {onInjectAction && (stamina < 80 || injured) && (
                      <button
                        type="button"
                        onClick={() =>
                          triggerAction(
                            injured
                              ? `${displayName} tuân thủ phác đồ hồi phục y tế, vật lý trị liệu và nghỉ ngơi cùng đội ngũ bác sĩ CLB để đẩy nhanh tiến độ bình phục.`
                              : `${displayName} dành thời gian nghỉ ngơi, ngâm đá lạnh, massage vật lý trị liệu và ngủ đủ giấc để hồi phục thể lực trước trận đấu tới.`,
                          )
                        }
                        className="shrink-0 rounded-lg border border-emerald-400/35 bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25"
                      >
                        Hồi phục
                      </button>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-white/[0.08] bg-[#111A2E] p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-300">
                      <Trophy className="h-3.5 w-3.5 text-amber-300" />
                      <span>Vị thế CLB &amp; 5 trận gần nhất</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('club')}
                      className="text-[11px] font-semibold text-emerald-300 hover:text-emerald-200"
                    >
                      CLB &amp; Tin →
                    </button>
                  </div>
                  <div className="mt-1.5 truncate text-xs font-semibold text-white">
                    {clubContext.competitions}
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="truncate text-[11px] text-slate-400">
                      Phòng thay đồ: {clubContext.lockerRoomMood}
                    </span>
                    {recentFormTokens.length > 0 ? (
                      <div className="flex shrink-0 items-center gap-1">
                        {recentFormTokens.map((tok, i) => (
                          <span
                            key={`${tok.code}_${i}`}
                            title={tok.title}
                            className={`flex h-5 w-5 items-center justify-center rounded border text-[10px] font-bold tabular-nums ${tok.cls}`}
                          >
                            {tok.code}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="shrink-0 text-[11px] text-slate-400">
                        {clubContext.recentForm}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Key Financial, Hype & Manager Rating Strip */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-white/[0.08] bg-[#111A2E] p-3">
                  <div className="text-[11px] font-medium text-slate-400">
                    Giá trị thị trường
                  </div>
                  <div className="mt-1 text-lg font-bold text-amber-300 tabular-nums">
                    {formatFootballMarketValueEurM(fb.marketValueEurM)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400 tabular-nums">
                    Lương: {formatFootballWageEurK(fb.weeklyWageEurK)}
                  </div>
                </div>

                <div className="rounded-xl border border-white/[0.08] bg-[#111A2E] p-3">
                  <div className="text-[11px] font-medium text-slate-400">
                    Điểm Sốt (Hype)
                  </div>
                  <div className="mt-1 flex items-baseline gap-1.5">
                    <span className="text-lg font-bold text-sky-300 tabular-nums">
                      {fb.hypePct}%
                    </span>
                    {fb.hypeDelta !== 0 && (
                      <span
                        className={`text-[11px] font-semibold tabular-nums ${
                          fb.hypeDelta > 0 ? 'text-emerald-300' : 'text-rose-300'
                        }`}
                      >
                        {fb.hypeDelta > 0 ? `+${fb.hypeDelta}%` : `${fb.hypeDelta}%`}
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 truncate text-[11px] text-slate-400 tabular-nums">
                    Fan: {fb.fansLabel}
                  </div>
                </div>

                <div className="rounded-xl border border-white/[0.08] bg-[#111A2E] p-3">
                  <div className="text-[11px] font-medium text-slate-400">
                    Lòng tin HLV
                  </div>
                  <div className="mt-1 text-lg font-bold text-emerald-300 tabular-nums">
                    {fb.managerRatingPct}%
                  </div>
                  <div className="mt-0.5 truncate text-[11px] text-slate-300">
                    {fb.squadRoleStatus}
                  </div>
                </div>

                <div className="rounded-xl border border-white/[0.08] bg-[#111A2E] p-3">
                  <div className="text-[11px] font-medium text-slate-400">
                    Phong độ (Sharpness)
                  </div>
                  <div className="mt-1 truncate text-sm font-bold text-white">
                    {fb.sharpnessLabel}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400 tabular-nums">
                    Hiệu ứng: {fb.sharpnessBonus >= 0 ? `+${fb.sharpnessBonus}` : fb.sharpnessBonus} OVR thực chiến
                  </div>
                </div>
              </div>

              {/* Cash Balance & Personal Assets Strip */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-emerald-400/25 bg-[#101c28] p-3.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                    <Landmark className="h-3.5 w-3.5" />
                    <span>Số dư tài khoản</span>
                  </div>
                  <div className="mt-1.5 text-xl font-black text-emerald-300 tabular-nums">
                    {formatFootballCashEur(fb.cashBalance ?? 45000)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400 tabular-nums">
                    Lương tuần: {formatFootballWageEurK(fb.weeklyWageEurK)}
                  </div>
                </div>

                <div className="rounded-xl border border-white/[0.08] bg-[#111A2E] p-3.5 sm:col-span-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-300">
                    <Gem className="h-3.5 w-3.5" />
                    <span>Tài sản &amp; Hợp đồng tài trợ</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-200 [overflow-wrap:anywhere]">
                    {fb.assets ||
                      fb.residenceAndAssets ||
                      'Căn hộ tiêu chuẩn gần trung tâm huấn luyện CLB'}
                  </p>
                </div>
              </div>

              {/* Season Stats Strip */}
              <div className="rounded-xl border border-white/[0.08] bg-[#111A2E] p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
                    <Activity className="h-4 w-4 text-emerald-300" />
                    Thống kê mùa giải {fb.season}
                  </h3>
                  <span className="text-xs text-slate-400 tabular-nums">
                    Avg Rating:{' '}
                    <strong className="text-amber-300">
                      {fb.seasonStats.avgRating.toFixed(1)}
                    </strong>{' '}
                    / 10.0
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-4 divide-x divide-white/[0.08] text-center">
                  <div>
                    <div className="text-[11px] text-slate-400">Số trận</div>
                    <div className="mt-0.5 text-xl font-bold text-white tabular-nums">
                      {fb.seasonStats.matches}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">Bàn thắng</div>
                    <div className="mt-0.5 text-xl font-bold text-emerald-300 tabular-nums">
                      {fb.seasonStats.goals}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">Kiến tạo</div>
                    <div className="mt-0.5 text-xl font-bold text-sky-300 tabular-nums">
                      {fb.seasonStats.assists}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">Điểm TB</div>
                    <div className="mt-0.5 text-xl font-bold text-amber-300 tabular-nums">
                      {fb.seasonStats.avgRating.toFixed(1)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Sports Media Headline */}
              {fb.headline && (
                <div className="rounded-xl border border-amber-400/25 bg-[#151E33] px-4 py-3">
                  <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    <Flame className="h-3.5 w-3.5" />
                    Tâm điểm truyền thông bóng đá
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-slate-100">
                    “{fb.headline}”
                  </p>
                </div>
              )}

              {/* Compact 6-Stat Summary + PlayStyles+ Preview */}
              <div className="rounded-xl border border-white/[0.08] bg-[#111A2E] p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
                    <TrendingUp className="h-4 w-4 text-sky-300" />
                    6 Chỉ số cốt lõi & PlayStyles+
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('stats')}
                    className="text-xs font-semibold text-emerald-300 hover:text-emerald-200"
                  >
                    Chi tiết →
                  </button>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-6">
                  {attrList.map((a) => {
                    const tone = getAttrColor(a.value);
                    return (
                      <div
                        key={a.key}
                        className="rounded-lg bg-white/[0.03] px-2.5 py-2 text-center"
                      >
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          {a.key}
                        </div>
                        <div className={`mt-0.5 text-lg font-extrabold tabular-nums ${tone.text}`}>
                          {a.value}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-3 space-y-1.5 border-t border-white/[0.07] pt-3 text-xs text-slate-300">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-amber-300">PlayStyles+:</span>
                    <span>
                      {fb.playStylesPlus.length > 0
                        ? fb.playStylesPlus.join(' · ')
                        : 'Chưa mở khóa PlayStyle+'}
                    </span>
                  </div>
                  {playerTraits.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-semibold text-sky-300">Thói quen FM:</span>
                      <span>{playerTraits.join(' · ')}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Active Career Objectives */}
              {objectives.length > 0 && (
                <div className="rounded-xl border border-white/[0.08] bg-[#111A2E] p-4">
                  <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
                    <Calendar className="h-4 w-4 text-amber-300" />
                    Mục tiêu mùa giải hiện tại
                  </h3>
                  <div className="mt-2.5 divide-y divide-white/[0.07]">
                    {objectives.slice(0, 5).map((obj, i) => (
                      <div
                        key={`${obj.title}_${i}`}
                        className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-white">
                            {obj.title}
                          </div>
                          {(obj.progress || obj.location) && (
                            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                              {obj.progress && <span>{obj.progress}</span>}
                              {obj.location && (
                                <span className="inline-flex items-center gap-1 text-slate-400">
                                  <MapPin className="h-3 w-3" />
                                  {obj.location}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                        {onInjectAction && (
                          <button
                            type="button"
                            onClick={() =>
                              triggerAction(
                                `${displayName} tập trung thực hiện mục tiêu "${obj.title}" ngay trong buổi tập và lịch trình hôm nay.`,
                              )
                            }
                            className="shrink-0 rounded-lg border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25"
                          >
                            Thực hiện
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {activeTab === 'stats' && (
            <>
              <div className="rounded-xl border border-white/[0.08] bg-[#111A2E] p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
                    <Zap className="h-4 w-4 text-amber-300" />
                    Hồ sơ chỉ số EA SPORTS FC 26
                  </h3>
                  <span className="text-xs font-semibold text-emerald-300 tabular-nums">
                    OVR {fb.ovr} / Tiềm năng {fb.potential}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {attrList.map((attr) => {
                    const tone = getAttrColor(attr.value);
                    return (
                      <div key={attr.key} className="space-y-1.5">
                        <div className="flex items-baseline justify-between gap-2">
                          <div>
                            <span className="text-sm font-bold text-white">
                              {attr.label}
                            </span>
                            <span className="ml-2 text-[11px] text-slate-400">
                              {attr.desc}
                            </span>
                          </div>
                          <span className={`text-base font-extrabold tabular-nums ${tone.text}`}>
                            {attr.value}
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-white/[0.08]">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${tone.bar}`}
                            style={{ width: `${Math.min(100, attr.value)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* PlayStyles & FC IQ Tactical Role */}
              <div className="rounded-xl border border-white/[0.08] bg-[#111A2E] p-4">
                <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
                  <Sparkles className="h-4 w-4 text-emerald-300" />
                  PlayStyles+ & Vai trò chiến thuật FC IQ
                </h3>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/[0.07] bg-[#0E1628] px-3.5 py-2.5">
                  <div>
                    <div className="text-[11px] text-slate-400">FC IQ Role chính</div>
                    <div className="text-sm font-bold text-sky-300">
                      {fb.position} · {fb.fcIqRole}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] text-slate-400">Phong độ thực chiến</div>
                    <div className="text-sm font-bold text-emerald-300">
                      {fb.sharpnessLabel}
                    </div>
                  </div>
                </div>

                <div className="mt-3 divide-y divide-white/[0.07]">
                  {fb.playStylesPlus.length > 0 ? (
                    fb.playStylesPlus.map((ps, idx) => (
                      <div
                        key={`${ps}_${idx}`}
                        className="flex items-center justify-between gap-3 py-2.5 first:pt-1 last:pb-0"
                      >
                        <div className="flex items-center gap-2.5">
                          <Award className="h-4 w-4 shrink-0 text-amber-300" />
                          <div>
                            <div className="text-sm font-bold text-white">{ps}</div>
                            <div className="text-[11px] text-slate-400">
                              {ps.includes('+')
                                ? 'Kỹ năng đặc trưng cấp PlayStyle+ (tạo đột biến trận lớn)'
                                : 'Kỹ năng nền tảng FC 26'}
                            </div>
                          </div>
                        </div>
                        {onInjectAction && (
                          <button
                            type="button"
                            onClick={() =>
                              triggerAction(
                                `${displayName} rèn luyện chuyên sâu kỹ năng ${ps} trên sân tập để nâng cao độ sắc bén trước trận đấu tới.`,
                              )
                            }
                            className="shrink-0 rounded-lg border border-amber-400/35 bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/25"
                          >
                            Rèn kỹ năng
                          </button>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="py-2 text-xs text-slate-400">
                      Chưa ghi nhận PlayStyles+ cụ thể trong mạch truyện.
                    </div>
                  )}
                </div>
              </div>

              {/* FM Player Traits */}
              <div className="rounded-xl border border-white/[0.08] bg-[#111A2E] p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-300">
                    <ClipboardList className="h-4 w-4" />
                    Thói quen thi đấu kiểu FM (Player Traits)
                  </h3>
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    {playerTraits.length} thói quen
                  </span>
                </div>
                {playerTraits.length > 0 ? (
                  <div className="mt-2.5 divide-y divide-white/[0.07]">
                    {playerTraits.map((trait, idx) => (
                      <div
                        key={`${trait}_${idx}`}
                        className="flex items-center justify-between gap-3 py-2 first:pt-1 last:pb-0 text-sm text-slate-100"
                      >
                        <span className="font-medium">{trait}</span>
                        <span className="text-[11px] text-slate-400">
                          Bản sắc thi đấu thực chiến
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-slate-400">
                    Chưa hình thành thói quen thi đấu cố định — sẽ tự phát triển qua các trận đấu lớn.
                  </p>
                )}
              </div>

              {/* Medical Status & Injury History */}
              <div className="rounded-xl border border-white/[0.08] bg-[#111A2E] p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-300">
                    <HeartPulse className="h-4 w-4" />
                    Hồ sơ Y tế &amp; Lịch sử chấn thương
                  </h3>
                  <span
                    className={`text-xs font-semibold ${
                      injured ? 'text-rose-300' : 'text-emerald-300'
                    }`}
                  >
                    {healthStatus}
                  </span>
                </div>
                <div className="mt-2.5 flex items-center justify-between gap-3 text-xs text-slate-300">
                  <span>Thể lực hiện tại</span>
                  <span className={`font-bold tabular-nums ${staminaTone.text}`}>
                    {stamina}/100 ({staminaTone.label})
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
                  <div
                    className={`h-full rounded-full ${staminaTone.bar}`}
                    style={{ width: `${stamina}%` }}
                  />
                </div>
                <div className="mt-3 border-t border-white/[0.07] pt-3">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Lịch sử chấn thương
                  </div>
                  {injuryHistory.length > 0 ? (
                    <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                      {injuryHistory.map((item, idx) => (
                        <li
                          key={`${item}_${idx}`}
                          className="flex items-start gap-2"
                        >
                          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1.5 text-xs text-slate-400">
                      Hồ sơ y tế sạch — chưa ghi nhận chấn thương đáng kể nào.
                    </p>
                  )}
                </div>
              </div>

              {/* Career Decisions */}
              {onInjectAction && (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() =>
                      triggerAction(
                        `${displayName} ở lại sân tập thêm giờ rèn bài dứt điểm, phối hợp FC IQ (${fb.fcIqRole}) để tích lũy XP tăng OVR (chú ý theo dõi thể lực).`,
                      )
                    }
                    className="flex items-center justify-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3 py-2.5 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25"
                  >
                    <Zap className="h-4 w-4" />
                    Tập thêm giờ (+XP / -Thể lực)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      triggerAction(
                        `${displayName} ưu tiên nghỉ ngơi, ngâm đá lạnh, massage vật lý trị liệu và hồi phục thể lực cùng chuyên gia dinh dưỡng CLB.`,
                      )
                    }
                    className="flex items-center justify-center gap-2 rounded-xl border border-teal-400/30 bg-teal-500/15 px-3 py-2.5 text-xs font-semibold text-teal-200 transition-colors hover:bg-teal-500/25"
                  >
                    <HeartPulse className="h-4 w-4" />
                    Nghỉ ngơi &amp; Hồi phục (+Thể lực)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      triggerAction(
                        `${displayName} gặp gỡ người đại diện (Agent) để rà soát đãi ngộ hợp đồng, cơ hội đá chính tại ${fb.club} và tin tức chuyển nhượng từ Fabrizio Romano.`,
                      )
                    }
                    className="flex items-center justify-center gap-2 rounded-xl border border-amber-400/30 bg-amber-500/15 px-3 py-2.5 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/25"
                  >
                    <Briefcase className="h-4 w-4" />
                    Làm việc với Agent
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      triggerAction(
                        `${displayName} tham dự sự kiện thương hiệu / chụp hình tạp chí & tương tác mạng xã hội để gia tăng Điểm Sốt (Hype) ngoài sân cỏ.`,
                      )
                    }
                    className="flex items-center justify-center gap-2 rounded-xl border border-sky-400/30 bg-sky-500/15 px-3 py-2.5 text-xs font-semibold text-sky-200 transition-colors hover:bg-sky-500/25"
                  >
                    <Sparkles className="h-4 w-4" />
                    Sự kiện Showbiz / PR
                  </button>
                </div>
              )}
            </>
          )}

          {activeTab === 'club' && (
            <>
              {/* Club Context: Manager, Locker Room, Competitions & 5-Match Form */}
              <div className="rounded-xl border border-white/[0.08] bg-[#111A2E] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
                    <Shield className="h-4 w-4" />
                    Bối cảnh CLB · {fb.club}
                  </h3>
                  <span className="text-xs text-slate-400 tabular-nums">
                    Mùa {fb.season}
                  </span>
                </div>

                <div className="mt-3 divide-y divide-white/[0.07] text-sm">
                  <div className="flex flex-col justify-between gap-1 py-2.5 first:pt-1 sm:flex-row sm:items-center">
                    <span className="text-xs font-medium text-slate-400">
                      HLV &amp; Chiến thuật
                    </span>
                    <span className="font-semibold text-white sm:text-right">
                      {clubContext.manager}
                    </span>
                  </div>
                  <div className="flex flex-col justify-between gap-1 py-2.5 sm:flex-row sm:items-center">
                    <span className="text-xs font-medium text-slate-400">
                      Phòng thay đồ
                    </span>
                    <span className="font-medium text-slate-200 sm:text-right">
                      {clubContext.lockerRoomMood}
                    </span>
                  </div>
                  <div className="flex flex-col justify-between gap-1 py-2.5 sm:flex-row sm:items-center">
                    <span className="text-xs font-medium text-slate-400">
                      Giải VĐQG &amp; Đấu trường Cúp
                    </span>
                    <span className="font-semibold text-emerald-300 sm:text-right">
                      {clubContext.competitions}
                    </span>
                  </div>
                  <div className="flex flex-col justify-between gap-2 py-2.5 last:pb-0 sm:flex-row sm:items-center">
                    <span className="text-xs font-medium text-slate-400">
                      Phong độ 5 trận gần nhất
                    </span>
                    {recentFormTokens.length > 0 ? (
                      <div className="flex items-center gap-1.5">
                        {recentFormTokens.map((tok, i) => (
                          <span
                            key={`${tok.code}_${i}`}
                            title={tok.title}
                            className={`flex h-6 w-6 items-center justify-center rounded border text-xs font-bold tabular-nums ${tok.cls}`}
                          >
                            {tok.code}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-xs font-medium text-slate-300">
                        {clubContext.recentForm}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Career Totals (Club + International) & Honors */}
              <div className="rounded-xl border border-white/[0.08] bg-[#111A2E] p-4">
                <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-300">
                  <Trophy className="h-4 w-4" />
                  Tổng thành tích sự nghiệp &amp; Danh hiệu
                </h3>

                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/[0.08] text-slate-400">
                        <th className="pb-2 font-semibold">Đấu trường</th>
                        <th className="pb-2 text-right font-semibold">Số trận</th>
                        <th className="pb-2 text-right font-semibold">Bàn thắng</th>
                        <th className="pb-2 text-right font-semibold">Kiến tạo</th>
                        <th className="pb-2 text-right font-semibold">Tổng G/A</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06] tabular-nums">
                      <tr>
                        <td className="py-2.5 font-semibold text-white">
                          Đội 1 (CLB)
                        </td>
                        <td className="py-2.5 text-right text-slate-200">
                          {clubContext.careerTotals.clubMatches}
                        </td>
                        <td className="py-2.5 text-right font-bold text-emerald-300">
                          {clubContext.careerTotals.clubGoals}
                        </td>
                        <td className="py-2.5 text-right font-bold text-sky-300">
                          {clubContext.careerTotals.clubAssists}
                        </td>
                        <td className="py-2.5 text-right font-bold text-amber-300">
                          {clubContext.careerTotals.clubGoals +
                            clubContext.careerTotals.clubAssists}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2.5 font-semibold text-white">
                          Đội tuyển Quốc gia (ĐTQG)
                        </td>
                        <td className="py-2.5 text-right text-slate-200">
                          {clubContext.careerTotals.intlMatches}
                        </td>
                        <td className="py-2.5 text-right font-bold text-emerald-300">
                          {clubContext.careerTotals.intlGoals}
                        </td>
                        <td className="py-2.5 text-right font-bold text-sky-300">
                          {clubContext.careerTotals.intlAssists}
                        </td>
                        <td className="py-2.5 text-right font-bold text-amber-300">
                          {clubContext.careerTotals.intlGoals +
                            clubContext.careerTotals.intlAssists}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="mt-3 border-t border-white/[0.07] pt-3">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Phòng truyền thống · Danh hiệu cá nhân &amp; tập thể
                  </div>
                  {clubContext.honors.length > 0 ? (
                    <ul className="mt-2 space-y-1.5 text-xs text-slate-200">
                      {clubContext.honors.map((honor, idx) => (
                        <li
                          key={`${honor}_${idx}`}
                          className="flex items-start gap-2"
                        >
                          <Award className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                          <span>{honor}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1.5 text-xs text-slate-400">
                      Chưa giành danh hiệu chính thức — cuộc đua danh hiệu mùa giải đang ở phía trước.
                    </p>
                  )}
                </div>
              </div>

              {/* 5 Latest Football News Headlines */}
              <div className="rounded-xl border border-white/[0.08] bg-[#111A2E] p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-300">
                    <Newspaper className="h-4 w-4" />
                    Bảng tin Bóng đá Thế giới &amp; Truyền thông
                  </h3>
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    {newsFeed.length} / 5 bản tin
                  </span>
                </div>

                {newsFeed.length > 0 ? (
                  <div className="mt-3 divide-y divide-white/[0.07]">
                    {newsFeed.map((item, idx) => (
                      <article
                        key={`${item.title}_${idx}`}
                        className="py-3 first:pt-1 last:pb-0"
                      >
                        {(item.source || item.tag) && (
                          <div className="text-[11px] font-medium text-slate-400">
                            {[item.source, item.tag].filter(Boolean).join(' · ')}
                          </div>
                        )}
                        <h4 className="mt-0.5 text-sm font-semibold leading-snug text-white">
                          {item.title}
                        </h4>
                        {item.summary && (
                          <p className="mt-1 text-xs leading-relaxed text-slate-300">
                            {item.summary}
                          </p>
                        )}
                      </article>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2.5 text-xs text-slate-400">
                    Bản tin bóng đá thế giới và phản ứng người hâm mộ sẽ tự cập nhật sau trận đấu hoặc lượt tiếp theo.
                  </p>
                )}
              </div>
            </>
          )}

          {activeTab === 'life' && (
            <>
              {/* Romance & Relationship Status (HUD Line 11) */}
              <div className="rounded-xl border border-rose-400/25 bg-[#141A2E] p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-300">
                    <Heart className="h-4 w-4" />
                    Tình cảm / Hẹn hò
                  </h3>
                  <span className="text-xs font-bold text-rose-200 tabular-nums">
                    Độ thân mật: {fb.romanticIntimacyPct}%
                  </span>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-white">
                      {fb.romanticStatus}
                    </div>
                    {fb.romanticPartner && (
                      <div className="mt-0.5 text-xs text-rose-200">
                        Đối tượng: {fb.romanticPartner}
                      </div>
                    )}
                  </div>
                  {onInjectAction && fb.romanticPartner && (
                    <button
                      type="button"
                      onClick={() =>
                        triggerAction(
                          `${displayName} nhắn tin hẹn gặp riêng ${fb.romanticPartner} sau buổi tập để dành thời gian bên nhau.`,
                        )
                      }
                      className="rounded-lg border border-rose-400/35 bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-200 transition-colors hover:bg-rose-500/25"
                    >
                      Hẹn hò / Nhắn tin
                    </button>
                  )}
                </div>

                <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/[0.08]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-rose-500 via-pink-400 to-amber-300 transition-all duration-300"
                    style={{ width: `${Math.min(100, fb.romanticIntimacyPct)}%` }}
                  />
                </div>
              </div>

              {/* Family, Cash & Assets */}
              <div className="rounded-xl border border-white/[0.08] bg-[#111A2E] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
                    <Home className="h-4 w-4" />
                    Gia đình, Số dư &amp; Tài sản
                  </h3>
                  <span className="text-xs font-bold text-emerald-300 tabular-nums">
                    Số dư: {formatFootballCashEur(fb.cashBalance ?? 45000)}
                  </span>
                </div>
                <div className="mt-2.5 space-y-2 text-sm text-slate-200">
                  <div>
                    <span className="text-xs font-semibold text-slate-400">
                      Gia đình &amp; Hậu phương:{' '}
                    </span>
                    <span>{fb.familyBackground}</span>
                  </div>
                  {(fb.assets || fb.residenceAndAssets) && (
                    <div>
                      <span className="text-xs font-semibold text-slate-400">
                        Tài sản &amp; Hợp đồng tài trợ:{' '}
                      </span>
                      <span>{fb.assets || fb.residenceAndAssets}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Featured Relationships (HUD Line 13) */}
              <div className="rounded-xl border border-white/[0.08] bg-[#111A2E] p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-300">
                    <Users className="h-4 w-4" />
                    Quan hệ nổi bật (HLV · Đồng đội · Agent · Showbiz)
                  </h3>
                  <span className="text-xs text-slate-400 tabular-nums">
                    {mergedRelationships.length} nhân vật
                  </span>
                </div>

                {mergedRelationships.length > 0 ? (
                  <div className="mt-3 divide-y divide-white/[0.07]">
                    {mergedRelationships.map((rel, idx) => {
                      const tone = getAffinityColor(rel.affinity);
                      const barWidth = Math.max(0, Math.min(100, Math.abs(rel.affinity)));
                      return (
                        <div
                          key={`${rel.name}_${idx}`}
                          className="py-3 first:pt-1 last:pb-0"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <UserCheck className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
                                <span className="text-sm font-bold text-white">
                                  {rel.name}
                                </span>
                                <span className="text-xs text-slate-400">
                                  · {rel.role}
                                </span>
                              </div>
                              {rel.note && (
                                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                                  {rel.note}
                                </p>
                              )}
                            </div>

                            <div className="flex shrink-0 items-center gap-2.5">
                              <span className={`text-xs font-bold tabular-nums ${tone.text}`}>
                                {rel.affinity}%
                              </span>
                              {onInjectAction && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    triggerAction(
                                      `${displayName} chủ động bắt chuyện, trao đổi công việc hoặc giao lưu với ${rel.name} (${rel.role}).`,
                                    )
                                  }
                                  className="rounded-lg border border-white/12 bg-white/[0.04] px-2.5 py-1 text-[11px] font-semibold text-slate-200 transition-colors hover:border-emerald-400/40 hover:text-emerald-200"
                                >
                                  Tương tác
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
                            <div
                              className={`h-full rounded-full ${tone.bar}`}
                              style={{ width: `${barWidth}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="mt-2.5 text-xs text-slate-400">
                    Chưa có nhân vật nổi bật nào được ghi nhận trong mạch truyện hiện tại.
                  </p>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] bg-[#090F1B] px-4 py-2.5 text-xs sm:px-6">
          <span className="text-slate-400">{syncLabel}</span>
          <div className="flex items-center gap-2">
            {onInjectAction && (
              <button
                type="button"
                onClick={() =>
                  triggerAction(
                    `${displayName} chuẩn bị bước vào trận đấu tiếp theo của ${fb.club}, giữ sự tập trung cao độ để tỏa sáng và ghi điểm với HLV.`,
                  )
                }
                className="rounded-lg border border-emerald-400/40 bg-emerald-500/20 px-3 py-1.5 font-semibold text-emerald-100 transition-colors hover:bg-emerald-500/30"
              >
                Vào trận / Ngày mới
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-white/10 bg-white/[0.05] px-3 py-1.5 font-medium text-slate-200 transition-colors hover:bg-white/[0.1]"
            >
              Đóng
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
