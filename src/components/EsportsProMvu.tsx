import React, { useMemo, useState } from 'react';
import {
  Activity,
  Award,
  Ban,
  Brain,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Coins,
  Flame,
  Gamepad2,
  Layers,
  Lock,
  Megaphone,
  MessageSquare,
  Shield,
  Sparkles,
  Swords,
  Trophy,
  Users,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import type {
  MvuEsportsMatchSlot,
  MvuEsportsMeta,
  MvuSnapshot,
} from '../types/ark';
import {
  computeEsportsOverallRating,
  ESPORTS_STAGE_ORDER,
  getDefaultMediaPressureLabel,
  getEsportsStageIndex,
  isEsportsHeadCoachRole,
} from '../utils/esportsMvuHelper';
import { getLolChampionAvatarUrl } from '../utils/lolChampionAssets';

export interface EsportsProMvuProps {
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

type EsportsTabId = 'profile' | 'season' | 'roster';

function ChampionAvatar({
  championName,
  size = 'md',
  banned = false,
}: {
  championName: string;
  size?: 'xs' | 'sm' | 'md';
  banned?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const url = useMemo(
    () => getLolChampionAvatarUrl(championName),
    [championName],
  );

  const dimClass =
    size === 'xs'
      ? 'h-6 w-6 rounded'
      : size === 'sm'
        ? 'h-7 w-7 rounded-md'
        : 'h-9 w-9 rounded-lg';

  const iconClass =
    size === 'xs' ? 'h-3 w-3' : size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';

  if (!url || failed) {
    return (
      <div
        title={championName}
        className={`relative flex shrink-0 items-center justify-center border ${dimClass} ${
          banned
            ? 'border-rose-500/40 bg-rose-950/60 text-rose-300/80'
            : 'border-sky-400/35 bg-sky-950/70 text-sky-300'
        }`}
      >
        <Swords className={iconClass} />
      </div>
    );
  }

  return (
    <div
      title={championName}
      className={`relative shrink-0 overflow-hidden border ${dimClass} ${
        banned ? 'border-rose-500/45 bg-slate-950' : 'border-sky-400/35 bg-slate-950'
      }`}
    >
      <img
        src={url}
        alt={championName}
        loading="lazy"
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover ${banned ? 'opacity-45 grayscale' : ''}`}
      />
      {banned && (
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-rose-950/35">
          <Ban className="h-3.5 w-3.5 text-rose-400" />
        </span>
      )}
    </div>
  );
}

function getForumTagTone(tag?: string): string {
  const lower = (tag || '').toLowerCase();
  if (/chuyển\s*nhượng|hợp\s*đồng|tài\s*trợ|off-?season/i.test(lower)) {
    return 'text-amber-300';
  }
  if (/drama|tranh\s*cãi|căng|xe\s*tải|chỉ\s*trích/i.test(lower)) {
    return 'text-rose-300';
  }
  return 'text-sky-300';
}

function getPressureStyle(pressure: number): {
  bar: string;
  text: string;
} {
  if (pressure >= 75) {
    return {
      bar: 'bg-gradient-to-r from-amber-500 to-rose-500',
      text: 'text-rose-300',
    };
  }
  if (pressure >= 45) {
    return {
      bar: 'bg-gradient-to-r from-sky-500 to-amber-400',
      text: 'text-amber-300',
    };
  }
  return {
    bar: 'bg-gradient-to-r from-emerald-500 to-sky-400',
    text: 'text-emerald-300',
  };
}

function MatchSlotRow({
  slot,
  side,
}: {
  slot: MvuEsportsMatchSlot;
  side: 'blue' | 'red';
}) {
  return (
    <div
      className={`flex items-center gap-2 rounded-lg border px-2 py-1.5 ${
        slot.isPlayer
          ? 'border-amber-400/45 bg-amber-500/12'
          : side === 'blue'
            ? 'border-sky-500/20 bg-sky-950/20'
            : 'border-rose-500/20 bg-rose-950/20'
      }`}
    >
      <ChampionAvatar championName={slot.champion} size="sm" />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-1.5">
          <span className="truncate text-xs font-bold text-white">
            {slot.ign}
          </span>
          {slot.kda && (
            <span className="shrink-0 text-[11px] font-bold tabular-nums text-amber-200">
              {slot.kda}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between gap-1.5 text-[10px] text-slate-400">
          <span className="truncate">
            {slot.champion} · {slot.role}
          </span>
          {typeof slot.cs === 'number' && (
            <span className="shrink-0 tabular-nums text-slate-500">
              {slot.cs} CS
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export const EsportsProMvu: React.FC<EsportsProMvuProps> = ({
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
  const [activeTab, setActiveTab] = useState<EsportsTabId>('profile');

  const es: MvuEsportsMeta = useMemo(() => {
    if (snapshot?.esports) return snapshot.esports;
    return {
      careerMode: 'player',
      ign: mcName || 'ProPlayer',
      role: 'Đường Giữa (Mid)',
      signatureChamps: ['Azir', 'Orianna', 'Ahri', 'Sylas'],
      teamName: snapshot?.destiny?.faction || 'Chiến đội 2026',
      leagueName: 'LCK · LoL Esports 2026',
      tournamentEvent: 'LCK Mùa Xuân 2026 · Fearless Draft',
      fearlessDraft: true,
      mediaPressure: 32,
      mediaPressureLabel: getDefaultMediaPressureLabel(32),
      salaryLabel: 'Đang cập nhật',
      rankTier: 'Thách Đấu Hàn (KR Challenger)',
      stats: {
        apm: 86,
        reflex: 85,
        tactics: 83,
        mentality: 82,
        championPool: 84,
        synergy: 80,
      },
      stage: 'Vòng bảng',
      wins: 0,
      losses: 0,
      standings: [],
      teammates: [],
      rivals: [],
      forumBuzz: [],
    };
  }, [snapshot, mcName]);

  const isHeadCoach = isEsportsHeadCoachRole(es.careerMode, es.role);
  const ovr = computeEsportsOverallRating(es.stats);
  const stageIdx = getEsportsStageIndex(es.stage);
  const standings = es.standings || [];
  const teammates = es.teammates || [];
  const rivals = es.rivals || [];
  const forumBuzz = es.forumBuzz || [];
  const signatureChamps = es.signatureChamps || [];
  const esportsAssets = es.assets || [];
  const cashDisplay =
    es.cashLabel?.trim() || snapshot?.vitals?.currency?.trim() || '';
  const objectives = snapshot?.objectives || [];
  const activeMatch = es.activeMatch;

  const portraitSrc = snapshot?.portraitImage || mcAvatarData || '';
  const displayName = snapshot?.destiny?.name || mcName || es.ign;
  const seasonText =
    es.tournamentEvent ||
    es.seasonLabel ||
    storyDateLabel ||
    'LoL Esports Mùa Giải 2026';
  const totalGames = es.wins + es.losses;
  const winRate =
    totalGames > 0 ? Math.round((es.wins / totalGames) * 100) : null;
  const mediaPressure = Math.max(0, Math.min(100, es.mediaPressure ?? 35));
  const mediaPressureLabel =
    es.mediaPressureLabel || getDefaultMediaPressureLabel(mediaPressure);
  const pressureStyle = getPressureStyle(mediaPressure);

  const triggerAction = (prompt: string) => {
    if (!onInjectAction) return;
    onInjectAction(prompt);
    onClose();
  };

  const statItems = [
    {
      label: isHeadCoach ? 'Mechanics Đội' : 'Mechanics (APM)',
      value: es.stats.apm,
      icon: Zap,
      bar: 'bg-gradient-to-r from-sky-500 to-cyan-300',
      text: 'text-sky-300',
    },
    {
      label: 'Macro · Chiến Thuật',
      value: es.stats.tactics,
      icon: Brain,
      bar: 'bg-gradient-to-r from-amber-500 to-yellow-300',
      text: 'text-amber-300',
    },
    {
      label: 'Champion Pool (Bể Tướng)',
      value: es.stats.championPool ?? es.stats.reflex,
      icon: Layers,
      bar: 'bg-gradient-to-r from-indigo-500 to-sky-400',
      text: 'text-indigo-300',
    },
    {
      label: 'Mental (Tâm Lý)',
      value: es.stats.mentality,
      icon: Shield,
      bar: 'bg-gradient-to-r from-emerald-500 to-teal-300',
      text: 'text-emerald-300',
    },
    {
      label: 'Synergy (Độ Ăn Ý)',
      value: es.stats.synergy ?? 80,
      icon: Users,
      bar: 'bg-gradient-to-r from-cyan-500 to-emerald-400',
      text: 'text-cyan-300',
    },
  ];

  const tabs: Array<{
    id: EsportsTabId;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: string | number;
  }> = [
    {
      id: 'profile',
      label: isHeadCoach ? 'Head Coach' : 'Tuyển Thủ',
      icon: isHeadCoach ? ClipboardList : Gamepad2,
      badge: `OVR ${ovr}`,
    },
    {
      id: 'season',
      label: activeMatch ? 'Giải & 5v5' : 'Mùa Giải & BXH',
      icon: Trophy,
      badge: `${es.wins}W-${es.losses}L`,
    },
    {
      id: 'roster',
      label: 'Đội Hình & Tin',
      icon: Users,
      badge: teammates.length + forumBuzz.length || undefined,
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
      aria-label="Bảng MVU LoL Esports 2026"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border border-sky-400/25 bg-[#080c16] text-slate-100 shadow-[0_0_40px_rgba(56,189,248,0.16)] sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1 w-full bg-gradient-to-r from-sky-500 via-indigo-400 to-amber-400" />

        {/* Header */}
        <div className="border-b border-white/10 bg-gradient-to-b from-[#0f172a] to-[#0a101f] px-4 py-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              {portraitSrc ? (
                <img
                  src={portraitSrc}
                  alt={es.ign}
                  className="h-12 w-12 shrink-0 rounded-xl border border-sky-400/40 object-cover shadow-md"
                />
              ) : (
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-sky-400/40 bg-sky-950/60 text-sm font-black tracking-tight text-sky-300">
                  {es.ign.slice(0, 3).toUpperCase()}
                </div>
              )}

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold">
                  <span className="uppercase tracking-wider text-sky-300">
                    {es.teamName}
                  </span>
                  <span className="text-slate-600">·</span>
                  <span className="text-amber-300">
                    {isHeadCoach ? 'Head Coach' : es.role}
                  </span>
                  {es.fearlessDraft !== false && (
                    <>
                      <span className="text-slate-600">·</span>
                      <span className="text-cyan-300">Fearless Draft</span>
                    </>
                  )}
                  {isLiveStream && (
                    <span className="text-[10px] font-medium text-cyan-200">
                      (Đang đồng bộ)
                    </span>
                  )}
                </div>
                <h2 className="mt-0.5 truncate text-base font-extrabold tracking-tight text-white">
                  {isHeadCoach ? 'HLV ' : 'ID: '}
                  <span className="text-sky-300">{es.ign}</span>
                  {displayName && displayName !== es.ign ? (
                    <span className="ml-1.5 text-xs font-medium text-slate-400">
                      ({displayName})
                    </span>
                  ) : null}
                </h2>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-400">
                  <span className="truncate">
                    {es.leagueName || 'LoL Esports 2026'}
                  </span>
                  <span className="text-slate-600">·</span>
                  <span className="truncate">{seasonText}</span>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <div className="hidden flex-col items-end rounded-lg border border-sky-400/30 bg-sky-500/10 px-2.5 py-1 sm:flex">
                <span className="text-[9px] font-semibold uppercase tracking-wider text-sky-300/80">
                  OVR
                </span>
                <span className="text-sm font-black tabular-nums text-white">
                  {ovr}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition hover:border-sky-400/40 hover:bg-sky-500/15 hover:text-white"
                aria-label="Đóng bảng MVU Esports"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Compact Live Broadcast Status Strip */}
          <div className="mt-2.5 grid grid-cols-3 gap-1.5">
            <div className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5">
              <div className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
                Giải đấu · Vòng
              </div>
              <div className="mt-0.5 truncate text-xs font-bold text-amber-300">
                {es.stage}
              </div>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5">
              <div className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
                Thành tích
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 text-xs font-bold tabular-nums">
                <span className="text-emerald-400">{es.wins}W</span>
                <span className="text-slate-500">–</span>
                <span className="text-rose-400">{es.losses}L</span>
                {es.teamRank && (
                  <span className="ml-auto text-[10px] text-sky-300">
                    {es.teamRank}
                  </span>
                )}
              </div>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5">
              <div className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
                Áp lực truyền thông
              </div>
              <div className={`mt-0.5 truncate text-xs font-bold tabular-nums ${pressureStyle.text}`}>
                {mediaPressure}/100
              </div>
            </div>
          </div>

          {isHistorical && (
            <div className="mt-2 rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] text-amber-200">
              Đang xem hồ sơ tại lượt cũ #{(sourcePageIndex ?? 0) + 1}.
            </div>
          )}
        </div>

        {/* 3-Tab Navigation */}
        <div className="grid grid-cols-3 border-b border-white/10 bg-[#0b1120]">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap px-2 text-xs font-semibold transition ${
                  active
                    ? 'bg-sky-500/10 text-white'
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                }`}
              >
                <Icon
                  className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-sky-400' : 'text-slate-500'}`}
                />
                <span className="truncate">{tab.label}</span>
                {tab.badge !== undefined && (
                  <span
                    className={`hidden text-[10px] tabular-nums sm:inline-block ${
                      active ? 'text-sky-200' : 'text-slate-500'
                    }`}
                  >
                    ({tab.badge})
                  </span>
                )}
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-sky-500 via-cyan-300 to-amber-400" />
                )}
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-3.5 overflow-y-auto px-4 py-3.5">
          {!snapshot && (
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-center">
              <p className="text-sm font-medium text-slate-200">
                Hồ sơ LoL Esports 2026 sẽ tự động đồng bộ ngay sau lượt kể đầu tiên.
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Hỗ trợ cả Tuyển thủ &amp; Head Coach: 5 chỉ số, Fearless Draft 5v5, Ban/Pick có ảnh tướng, BXH và dư luận FMKorea / Hupu / Reddit.
              </p>
            </div>
          )}

          {/* TAB 1: HỒ SƠ TUYỂN THỦ / HEAD COACH */}
          {activeTab === 'profile' && (
            <div className="space-y-3.5">
              {es.headline && (
                <div className="rounded-xl border border-sky-400/25 bg-sky-950/25 px-3.5 py-2.5">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-sky-300">
                    <Sparkles className="h-3 w-3" />
                    Tiêu điểm sàn đấu 2026
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-200">
                    {es.headline}
                  </p>
                </div>
              )}

              {/* Identity & Signature Champions with Riot CDN Avatars */}
              <div className="space-y-2.5 rounded-xl border border-white/10 bg-[#0e1526] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-200">
                    <Award className="h-4 w-4 text-amber-400" />
                    {isHeadCoach
                      ? 'Hồ Sơ Huấn Luyện Viên Trưởng'
                      : 'Hồ Sơ Tuyển Thủ Chuyên Nghiệp'}
                  </div>
                  {es.rankTier && (
                    <span className="text-[11px] font-bold text-amber-300">
                      {es.rankTier}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2">
                    <div className="text-[10px] text-slate-400">
                      {isHeadCoach ? 'Danh xưng · Vai trò' : 'ID Thi Đấu · Vị Trí'}
                    </div>
                    <div className="mt-0.5 font-bold text-white">
                      {es.ign} · <span className="text-sky-300">{es.role}</span>
                    </div>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2">
                    <div className="text-[10px] text-slate-400">
                      {isHeadCoach ? 'Đội Tuyển · Ngân Sách' : 'Chiến Đội · Lương / Số Dư'}
                    </div>
                    <div className="mt-0.5 truncate font-bold text-white">
                      {es.teamName}
                    </div>
                    {es.salaryLabel && (
                      <div className="mt-0.5 flex items-center gap-1 text-[10px] text-amber-300">
                        <Coins className="h-3 w-3 shrink-0" />
                        <span className="truncate">{es.salaryLabel}</span>
                      </div>
                    )}
                    {cashDisplay && (
                      <div className="mt-0.5 flex items-center gap-1 text-[10px] text-emerald-300">
                        <Wallet className="h-3 w-3 shrink-0" />
                        <span className="truncate">Số dư: {cashDisplay}</span>
                      </div>
                    )}
                  </div>
                </div>

                {signatureChamps.length > 0 && (
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      {isHeadCoach
                        ? 'Tướng Chủ Bài Chiến Thuật (Draft Pool)'
                        : 'Tướng Tủ (Signature Pool)'}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {signatureChamps.map((champ) => (
                        <div
                          key={champ}
                          className="flex items-center gap-2 rounded-lg border border-sky-400/25 bg-[#121c33] py-1 pr-2.5 pl-1"
                        >
                          <ChampionAvatar championName={champ} size="sm" />
                          <span className="text-xs font-semibold text-sky-100">
                            {champ}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Personal Finance & Owned Assets */}
              <div className="rounded-xl border border-white/10 bg-[#0e1526] p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-200">
                    <Briefcase className="h-4 w-4 text-emerald-400" />
                    Tài Chính Cá Nhân &amp; Tài Sản Sở Hữu
                  </div>
                  <span className="text-xs font-bold tabular-nums text-emerald-300">
                    {cashDisplay || 'Chưa ghi nhận số dư'}
                  </span>
                </div>

                {es.salaryLabel && (
                  <div className="text-[11px] text-amber-200/90">
                    Thu nhập / Hợp đồng: <span className="font-semibold">{es.salaryLabel}</span>
                  </div>
                )}

                {esportsAssets.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    Chưa ghi nhận tài sản cá nhân (căn hộ, xe cộ, dàn PC/gear thi đấu, cổ phần thương hiệu).
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {esportsAssets.map((asset, idx) => (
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

              {/* 5 Core 2026 LoL Stats */}
              <div className="rounded-xl border border-white/10 bg-[#0e1526] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-200">
                    <Activity className="h-4 w-4 text-sky-400" />
                    {isHeadCoach
                      ? '5 Chỉ Số Chiến Thuật & Đội Hình'
                      : '5 Chỉ Số Thực Chiến 2026'}
                  </div>
                  <span className="text-xs font-black tabular-nums text-sky-300">
                    OVR {ovr}/100
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {statItems.map((st) => {
                    const Icon = st.icon;
                    return (
                      <div
                        key={st.label}
                        className="rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                            <Icon className={`h-3.5 w-3.5 ${st.text}`} />
                            {st.label}
                          </span>
                          <span className={`text-sm font-black tabular-nums ${st.text}`}>
                            {st.value}
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                          <div
                            className={`h-full rounded-full ${st.bar}`}
                            style={{ width: `${Math.max(4, st.value)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Media Pressure & Fan Sentiment */}
              <div className="rounded-xl border border-white/10 bg-[#0e1526] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-200">
                    <Megaphone className="h-4 w-4 text-amber-400" />
                    Áp Lực Truyền Thông · Dư Luận
                  </div>
                  <span className={`text-xs font-black tabular-nums ${pressureStyle.text}`}>
                    {mediaPressure}/100
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full ${pressureStyle.bar}`}
                    style={{ width: `${Math.max(4, mediaPressure)}%` }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-slate-300">
                  {mediaPressureLabel}
                  <span className="text-slate-500"> · FMKorea · Hupu · Reddit</span>
                </p>
              </div>

              {/* Active Objectives */}
              {objectives.length > 0 && (
                <div className="rounded-xl border border-white/10 bg-[#0e1526] p-3.5">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-200">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    Mục Tiêu Trước Mắt
                  </div>
                  <div className="mt-2 space-y-2">
                    {objectives.map((obj, idx) => (
                      <div
                        key={`${obj.title}-${idx}`}
                        className="rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-white">
                            {obj.title}
                          </span>
                          <span className="shrink-0 text-[10px] font-medium text-sky-300">
                            {obj.status === 'completed'
                              ? 'Hoàn thành'
                              : obj.status === 'failed'
                                ? 'Thất bại'
                                : 'Đang tiến hành'}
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
                    ))}
                  </div>
                </div>
              )}

              {onInjectAction && (
                <div className="flex flex-wrap gap-2">
                  {isHeadCoach ? (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          triggerAction(
                            'Cầm sổ tay chiến thuật bước ra sau lưng 5 tuyển thủ, mở phòng Ban/Pick Fearless Draft 3 phút và chốt đội hình khắc chế đối thủ.',
                          )
                        }
                        className="min-h-[44px] rounded-lg border border-sky-400/35 bg-sky-500/10 px-3 text-xs font-semibold text-sky-200 transition hover:bg-sky-500/20"
                      >
                        Vào phòng Ban/Pick Fearless Draft
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          triggerAction(
                            'Tập trung cả đội trong phòng VOD Review sau lịch Scrim 12 tiếng, mổ băng pha giao tranh Baron và kiểm tra bể tướng dự phòng cho ván 5.',
                          )
                        }
                        className="min-h-[44px] rounded-lg border border-amber-400/35 bg-amber-500/10 px-3 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/20"
                      >
                        Mổ băng VOD Review &amp; Scrim
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          triggerAction(
                            'Mở máy leo rank Thách Đấu Hàn đêm khuya để mài Mechanics và mở rộng bể tướng (Champion Pool) chuẩn bị cho loạt BO5 Fearless Draft.',
                          )
                        }
                        className="min-h-[44px] rounded-lg border border-sky-400/35 bg-sky-500/10 px-3 text-xs font-semibold text-sky-200 transition hover:bg-sky-500/20"
                      >
                        Leo rank Thách Đấu Hàn luyện tay
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          triggerAction(
                            'Cùng đồng đội và Head Coach vào phòng đấu tập Scrim 5v5, luyện phối hợp macro mục tiêu lớn và bài dị cho ván 4–5.',
                          )
                        }
                        className="min-h-[44px] rounded-lg border border-amber-400/35 bg-amber-500/10 px-3 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/20"
                      >
                        Đấu tập Scrim 5v5 cả đội
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: MÙA GIẢI 2026, 5v5 BAN/PICK & BXH */}
          {activeTab === 'season' && (
            <div className="space-y-3.5">
              {/* Live / Recent 5v5 Draft & KDA Board */}
              {activeMatch && (
                <div className="space-y-3 rounded-xl border border-sky-400/30 bg-[#0e1526] p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-200">
                      <Swords className="h-4 w-4 text-sky-400" />
                      {activeMatch.seriesLabel || 'Diễn Biến Trận Đấu 5v5 · Ban/Pick'}
                    </div>
                    <span className="text-[11px] font-semibold text-amber-300">
                      {activeMatch.format || 'Fearless Draft · BO5'}
                    </span>
                  </div>

                  {(activeMatch.gameClock ||
                    activeMatch.scoreLabel ||
                    activeMatch.goldDiff) && (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-white/10 bg-[#090f1d] px-3 py-2 text-xs tabular-nums">
                      {activeMatch.gameClock && (
                        <span className="font-semibold text-sky-300">
                          {activeMatch.gameClock}
                        </span>
                      )}
                      {activeMatch.scoreLabel && (
                        <span className="font-bold text-white">
                          {activeMatch.scoreLabel}
                        </span>
                      )}
                      {activeMatch.goldDiff && (
                        <span className="ml-auto font-semibold text-amber-300">
                          {activeMatch.goldDiff}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Bans Row */}
                  {((activeMatch.blueBans && activeMatch.blueBans.length > 0) ||
                    (activeMatch.redBans && activeMatch.redBans.length > 0)) && (
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {activeMatch.blueBans && activeMatch.blueBans.length > 0 && (
                        <div className="rounded-lg border border-sky-500/20 bg-sky-950/15 px-2.5 py-2">
                          <div className="text-[10px] font-semibold uppercase tracking-wider text-sky-300">
                            Cấm · {activeMatch.blueTeam || 'Đội Xanh'}
                          </div>
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {activeMatch.blueBans.map((champ) => (
                              <ChampionAvatar
                                key={`bb-${champ}`}
                                championName={champ}
                                size="xs"
                                banned
                              />
                            ))}
                          </div>
                        </div>
                      )}
                      {activeMatch.redBans && activeMatch.redBans.length > 0 && (
                        <div className="rounded-lg border border-rose-500/20 bg-rose-950/15 px-2.5 py-2">
                          <div className="text-[10px] font-semibold uppercase tracking-wider text-rose-300">
                            Cấm · {activeMatch.redTeam || 'Đội Đỏ'}
                          </div>
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {activeMatch.redBans.map((champ) => (
                              <ChampionAvatar
                                key={`rb-${champ}`}
                                championName={champ}
                                size="xs"
                                banned
                              />
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Fearless Draft Locked Pool */}
                  {activeMatch.fearlessLocked &&
                    activeMatch.fearlessLocked.length > 0 && (
                      <div className="rounded-lg border border-amber-400/25 bg-amber-950/15 px-2.5 py-2">
                        <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                          <Lock className="h-3 w-3" />
                          Fearless Draft · Đã Khóa Ở Các Ván Trước ({activeMatch.fearlessLocked.length})
                        </div>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {activeMatch.fearlessLocked.map((champ) => (
                            <div
                              key={`fl-${champ}`}
                              className="flex items-center gap-1 rounded border border-amber-400/20 bg-black/30 pr-1.5"
                            >
                              <ChampionAvatar
                                championName={champ}
                                size="xs"
                                banned
                              />
                              <span className="text-[10px] text-amber-200/85">
                                {champ}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  {/* 5v5 Blue vs Red Picks & KDA */}
                  {((activeMatch.blueLineup && activeMatch.blueLineup.length > 0) ||
                    (activeMatch.redLineup && activeMatch.redLineup.length > 0)) && (
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-sky-300">
                          Đội Xanh · {activeMatch.blueTeam || es.teamName}
                        </div>
                        {(activeMatch.blueLineup || []).map((slot, idx) => (
                          <MatchSlotRow
                            key={`bl-${slot.ign}-${idx}`}
                            slot={slot}
                            side="blue"
                          />
                        ))}
                      </div>
                      <div className="space-y-1.5">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-rose-300">
                          Đội Đỏ · {activeMatch.redTeam || 'Đối Thủ'}
                        </div>
                        {(activeMatch.redLineup || []).map((slot, idx) => (
                          <MatchSlotRow
                            key={`rl-${slot.ign}-${idx}`}
                            slot={slot}
                            side="red"
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 2026 Tournament Stage Progression */}
              <div className="rounded-xl border border-white/10 bg-[#0e1526] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-200">
                    <Trophy className="h-4 w-4 text-amber-400" />
                    Lộ Trình Mùa Giải 2026
                  </div>
                  <span className="text-[11px] font-semibold text-sky-300">
                    {seasonText}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-5">
                  {ESPORTS_STAGE_ORDER.map((stageName, idx) => {
                    const isCurrent = idx === stageIdx;
                    const isPassed = idx < stageIdx;
                    return (
                      <div
                        key={stageName}
                        className={`rounded-lg border px-2 py-2 text-center transition ${
                          isCurrent
                            ? 'border-sky-400/70 bg-gradient-to-b from-sky-500/25 to-indigo-950/30 text-white shadow-[0_0_14px_rgba(56,189,248,0.2)]'
                            : isPassed
                              ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200'
                              : 'border-white/10 bg-white/[0.02] text-slate-500'
                        }`}
                      >
                        <div className="text-[9px] font-mono uppercase opacity-75">
                          Chặng {idx + 1}
                        </div>
                        <div className="mt-0.5 text-[11px] font-bold leading-tight">
                          {stageName}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  <div className="rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2">
                    <div className="text-[10px] text-slate-400">
                      Thành tích Thắng – Bại
                    </div>
                    <div className="mt-0.5 flex items-baseline gap-2">
                      <span className="text-base font-black tabular-nums text-emerald-400">
                        {es.wins}W
                      </span>
                      <span className="text-slate-500">–</span>
                      <span className="text-base font-black tabular-nums text-rose-400">
                        {es.losses}L
                      </span>
                      {winRate !== null && (
                        <span className="ml-auto text-[11px] font-semibold tabular-nums text-sky-300">
                          {winRate}% WR
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2">
                    <div className="text-[10px] text-slate-400">
                      Thứ hạng hiện tại
                    </div>
                    <div className="mt-0.5 text-base font-black tabular-nums text-amber-300">
                      {es.teamRank || 'Đang tranh hạng'}
                    </div>
                  </div>
                </div>

                {es.nextMatch && (
                  <div className="mt-2.5 rounded-lg border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-100">
                    <span className="font-bold text-amber-300">
                      Trận tiếp theo:{' '}
                    </span>
                    {es.nextMatch}
                  </div>
                )}
              </div>

              {/* Standings Table */}
              <div className="rounded-xl border border-white/10 bg-[#0e1526] p-3.5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-200">
                  <Flame className="h-4 w-4 text-sky-400" />
                  Bảng Xếp Hạng Chiến Đội
                </div>

                {standings.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-400">
                    BXH mùa giải sẽ tự động cập nhật khi chiến đội bắt đầu thi đấu các vòng chính thức.
                  </p>
                ) : (
                  <div className="mt-2.5 overflow-hidden rounded-lg border border-white/10">
                    <div className="grid grid-cols-[44px_1fr_76px] border-b border-white/10 bg-white/[0.04] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      <span>Hạng</span>
                      <span>Chiến đội</span>
                      <span className="text-right">Thắng–Bại</span>
                    </div>
                    <div className="divide-y divide-white/5">
                      {standings.map((row) => {
                        const isMe =
                          row.isPlayerTeam ||
                          row.team.toLowerCase().includes(es.teamName.toLowerCase());
                        return (
                          <div
                            key={`${row.rank}-${row.team}`}
                            className={`grid grid-cols-[44px_1fr_76px] items-center px-3 py-2 text-xs ${
                              isMe
                                ? 'bg-sky-500/15 font-bold text-white'
                                : 'text-slate-300'
                            }`}
                          >
                            <span
                              className={`font-black tabular-nums ${
                                row.rank === 1
                                  ? 'text-amber-300'
                                  : row.rank <= 3
                                    ? 'text-sky-300'
                                    : 'text-slate-400'
                              }`}
                            >
                              #{row.rank}
                            </span>
                            <span className="truncate pr-2">
                              {row.team}
                              {isMe && (
                                <span className="ml-1.5 text-[10px] font-semibold text-sky-300">
                                  (Đội bạn)
                                </span>
                              )}
                            </span>
                            <span className="text-right font-semibold tabular-nums">
                              <span className="text-emerald-400">{row.wins}</span>
                              <span className="text-slate-500">–</span>
                              <span className="text-rose-400">{row.losses}</span>
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {onInjectAction && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      triggerAction(
                        'Chốt phương án Cấm/Chọn Fearless Draft 3 phút trên sân khấu, tính toán bể tướng ván 4–5 và bắt bài vị trí yếu nhất của đối thủ.',
                      )
                    }
                    className="min-h-[44px] rounded-lg border border-sky-400/35 bg-sky-500/10 px-3 text-xs font-semibold text-sky-200 transition hover:bg-sky-500/20"
                  >
                    Họp Ban/Pick Fearless Draft
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      triggerAction(
                        'Bước lên sân khấu thi đấu chính thức, đeo tai nghe cách âm và bắt đầu ván đấu BO5 trước hàng vạn khán giả.',
                      )
                    }
                    className="min-h-[44px] rounded-lg border border-amber-400/35 bg-amber-500/10 px-3 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/20"
                  >
                    Bước lên sân khấu thi đấu
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: ĐỘI HÌNH & CHUYỂN NHƯỢNG / DIỄN ĐÀN */}
          {activeTab === 'roster' && (
            <div className="space-y-3.5">
              {/* Teammates with Riot CDN Champion Avatars */}
              <div className="rounded-xl border border-white/10 bg-[#0e1526] p-3.5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-200">
                  <Users className="h-4 w-4 text-sky-400" />
                  Đội Hình Chủ Lực ({es.teamName})
                </div>

                {teammates.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-400">
                    Danh sách đội hình 5 người, tướng tủ và độ ăn ý phối hợp sẽ hiển thị tại đây khi vào trận.
                  </p>
                ) : (
                  <div className="mt-2.5 space-y-2">
                    {teammates.map((tm, idx) => (
                      <div
                        key={`${tm.ign}-${idx}`}
                        className="rounded-lg border border-white/10 bg-white/[0.02] p-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="min-w-0">
                            <span className="text-xs font-extrabold text-white">
                              {tm.ign}
                            </span>
                            {tm.realName && (
                              <span className="ml-1 text-[11px] text-slate-400">
                                ({tm.realName})
                              </span>
                            )}
                            <span className="ml-2 text-[11px] font-semibold text-sky-300">
                              {tm.role}
                            </span>
                          </div>
                          <span className="text-[11px] font-bold tabular-nums text-emerald-300">
                            Ăn ý {tm.synergy}%
                          </span>
                        </div>

                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-400"
                            style={{ width: `${Math.max(4, tm.synergy)}%` }}
                          />
                        </div>

                        {tm.signatureChamps && tm.signatureChamps.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {tm.signatureChamps.map((c) => (
                              <div
                                key={c}
                                className="flex items-center gap-1.5 rounded-md border border-white/10 bg-[#121a2d] py-0.5 pr-2 pl-0.5"
                              >
                                <ChampionAvatar championName={c} size="xs" />
                                <span className="text-[11px] font-medium text-slate-200">
                                  {c}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}

                        {(tm.form || tm.note) && (
                          <p className="mt-1.5 text-[11px] text-slate-400">
                            {tm.form || ''}
                            {tm.form && tm.note ? ' · ' : ''}
                            {tm.note || ''}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Rivals */}
              <div className="rounded-xl border border-white/10 bg-[#0e1526] p-3.5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-200">
                  <Swords className="h-4 w-4 text-rose-400" />
                  Đối Thủ Truyền Kiếp
                </div>

                {rivals.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-400">
                    Chưa có đối thủ truyền kiếp nào được ghi nhận.
                  </p>
                ) : (
                  <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {rivals.map((rv, idx) => (
                      <div
                        key={`${rv.ign}-${idx}`}
                        className="rounded-lg border border-rose-500/25 bg-rose-950/15 p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-white">
                            {rv.ign}
                          </span>
                          {rv.threatLevel && (
                            <span className="text-[11px] font-bold text-rose-300">
                              {rv.threatLevel}
                            </span>
                          )}
                        </div>
                        {(rv.team || rv.role) && (
                          <div className="mt-0.5 text-[11px] text-slate-300">
                            {rv.team || ''}
                            {rv.team && rv.role ? ' · ' : ''}
                            {rv.role || ''}
                          </div>
                        )}
                        {rv.rivalryNote && (
                          <p className="mt-1 text-[11px] text-slate-400">
                            {rv.rivalryNote}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Transfers & Esports Forum Buzz */}
              <div className="rounded-xl border border-white/10 bg-[#0e1526] p-3.5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-200">
                  <MessageSquare className="h-4 w-4 text-amber-400" />
                  Chuyển Nhượng Off-Season &amp; Diễn Đàn (FMKorea · Hupu · Reddit)
                </div>

                {forumBuzz.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-400">
                    Phản ứng cộng đồng mạng sau trận đấu và tin đồn chuyển nhượng sẽ xuất hiện tại đây.
                  </p>
                ) : (
                  <div className="mt-2.5 space-y-2">
                    {forumBuzz.map((post, idx) => (
                      <div
                        key={`${post.title}-${idx}`}
                        className="rounded-lg border border-white/10 bg-white/[0.02] p-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className="text-[10px] font-semibold text-slate-400">
                            {post.source}
                          </span>
                          {post.tag && (
                            <span
                              className={`text-[10px] font-bold uppercase tracking-wide ${getForumTagTone(post.tag)}`}
                            >
                              {post.tag}
                            </span>
                          )}
                        </div>
                        <div className="mt-1 text-xs font-bold text-white">
                          {post.title}
                        </div>
                        <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                          {post.summary}
                        </p>
                      </div>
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
                        'Mở điện thoại lướt FMKorea, Hupu và Reddit xem cộng đồng mạng bàn tán gì sau trận đấu và họp báo vừa rồi.',
                      )
                    }
                    className="min-h-[44px] rounded-lg border border-sky-400/35 bg-sky-500/10 px-3 text-xs font-semibold text-sky-200 transition hover:bg-sky-500/20"
                  >
                    Lướt FMKorea / Hupu / Reddit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      triggerAction(
                        'Gặp Ban Giám Đốc trao đổi về ngân sách chuyển nhượng Off-Season, hợp đồng tuyển thủ tự do và thực tập sinh Trainee từ Thách Đấu Hàn.',
                      )
                    }
                    className="min-h-[44px] rounded-lg border border-amber-400/35 bg-amber-500/10 px-3 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/20"
                  >
                    Họp Chuyển Nhượng Off-Season
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
