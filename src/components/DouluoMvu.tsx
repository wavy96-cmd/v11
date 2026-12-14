import { useState } from 'react';
import {
  Award,
  BookOpen,
  Briefcase,
  Coins,
  Compass,
  Crown,
  Flame,
  Gem,
  HeartPulse,
  Layers,
  MapPin,
  Shield,
  Sparkles,
  Swords,
  Users,
  Wind,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import type {
  DouluoEraId,
  MvuDouluoRingColor,
  MvuDouluoSoulBoneSlot,
  MvuSnapshot,
} from '../types/ark';
import { getDouluoEraMeta } from '../data/douluoBuiltInLorebook';
import { resolveDouluoRankTitle } from '../utils/douluoMvuHelper';
import { ResolvedAvatarImage } from './ResolvedAvatarImage';

interface DouluoMvuProps {
  snapshot: MvuSnapshot | null;
  mcName: string;
  mcAvatarData?: string;
  storyDateLabel?: string;
  douluoEra?: DouluoEraId;
  currentPageIndex: number;
  sourcePageIndex: number | null;
  isLiveStream?: boolean;
  onClose: () => void;
  onInjectAction?: (text: string) => void;
}

type DouluoTabKey = 'cultivation' | 'arsenal' | 'timeline';

const SIX_BONE_SLOTS: MvuDouluoSoulBoneSlot[] = [
  'Đầu',
  'Thân mình',
  'Tay trái',
  'Tay phải',
  'Chân trái',
  'Chân phải',
];

function getRingVisualStyle(color: MvuDouluoRingColor): {
  orb: string;
  ringBorder: string;
  badge: string;
  label: string;
} {
  switch (color) {
    case 'Trắng':
      return {
        orb: 'bg-slate-100/20 text-slate-100 shadow-[0_0_14px_rgba(241,245,249,0.45)]',
        ringBorder: 'ring-2 ring-slate-200/80',
        badge: 'bg-slate-200/18 text-slate-100 ring-slate-300/45',
        label: 'Trắng · Thập Niên',
      };
    case 'Vàng':
      return {
        orb: 'bg-yellow-400/25 text-yellow-100 shadow-[0_0_16px_rgba(250,204,21,0.5)]',
        ringBorder: 'ring-2 ring-yellow-300/90',
        badge: 'bg-yellow-400/18 text-yellow-200 ring-yellow-300/45',
        label: 'Vàng · Bách Niên',
      };
    case 'Tím':
      return {
        orb: 'bg-purple-500/28 text-purple-100 shadow-[0_0_18px_rgba(168,85,247,0.58)]',
        ringBorder: 'ring-2 ring-purple-400/90',
        badge: 'bg-purple-500/20 text-purple-200 ring-purple-400/45',
        label: 'Tím · Thiên Niên',
      };
    case 'Đen':
      return {
        orb: 'bg-zinc-950/90 text-slate-100 shadow-[0_0_18px_rgba(148,163,184,0.38)]',
        ringBorder: 'ring-2 ring-slate-400/85',
        badge: 'bg-zinc-900/90 text-slate-200 ring-slate-400/45',
        label: 'Đen · Vạn Niên',
      };
    case 'Đỏ':
      return {
        orb: 'bg-red-600/32 text-red-100 shadow-[0_0_20px_rgba(239,68,68,0.68)]',
        ringBorder: 'ring-2 ring-red-400/95',
        badge: 'bg-red-500/22 text-red-200 ring-red-400/50',
        label: 'Đỏ · Thập Vạn Niên',
      };
    case 'Cam Kim':
      return {
        orb: 'bg-gradient-to-br from-orange-500/45 to-amber-400/45 text-amber-50 shadow-[0_0_22px_rgba(251,146,60,0.72)]',
        ringBorder: 'ring-2 ring-orange-400/95',
        badge: 'bg-orange-500/22 text-orange-100 ring-orange-400/55',
        label: 'Cam Kim · Hung Thú',
      };
    case 'Vàng Kim':
      return {
        orb: 'bg-gradient-to-br from-amber-300/55 to-yellow-500/45 text-amber-50 shadow-[0_0_24px_rgba(251,191,36,0.78)]',
        ringBorder: 'ring-2 ring-amber-300',
        badge: 'bg-amber-400/24 text-amber-100 ring-amber-300/60',
        label: 'Vàng Kim · Triệu Niên',
      };
    case 'Thần Kim':
      return {
        orb: 'bg-gradient-to-br from-amber-200/65 via-yellow-400/50 to-sky-300/45 text-white shadow-[0_0_26px_rgba(253,224,71,0.85)]',
        ringBorder: 'ring-2 ring-amber-200',
        badge: 'bg-gradient-to-r from-amber-400/30 to-sky-400/25 text-amber-50 ring-amber-200/70',
        label: 'Thần Kim · Thần Cấp',
      };
    default:
      return {
        orb: 'bg-yellow-400/20 text-yellow-100',
        ringBorder: 'ring-2 ring-yellow-300/80',
        badge: 'bg-yellow-400/15 text-yellow-200 ring-yellow-300/40',
        label: String(color || 'Vàng'),
      };
  }
}

function getRankTierAccent(rank: number): string {
  if (rank >= 100) {
    return 'bg-gradient-to-r from-amber-400/30 via-yellow-300/25 to-sky-400/25 text-amber-100 ring-amber-300/65';
  }
  if (rank >= 91) {
    return 'bg-red-500/22 text-red-100 ring-red-400/55';
  }
  if (rank >= 71) {
    return 'bg-purple-500/22 text-purple-100 ring-purple-400/50';
  }
  if (rank >= 41) {
    return 'bg-sky-500/20 text-sky-100 ring-sky-400/45';
  }
  return 'bg-emerald-500/18 text-emerald-100 ring-emerald-400/40';
}

function getStandingTone(standing: string, score?: number): string {
  if (typeof score === 'number') {
    if (score >= 40) return 'bg-emerald-500/20 text-emerald-200 ring-emerald-400/40';
    if (score <= -30) return 'bg-rose-500/22 text-rose-200 ring-rose-400/45';
  }
  if (/đồng\s*minh|thân|kính|tôn|trung|ủng\s*hộ/i.test(standing)) {
    return 'bg-emerald-500/20 text-emerald-200 ring-emerald-400/40';
  }
  if (/thù|địch|truy\s*sát|đối\s*đầu|căm/i.test(standing)) {
    return 'bg-rose-500/22 text-rose-200 ring-rose-400/45';
  }
  return 'bg-amber-500/16 text-amber-200 ring-amber-400/35';
}

export function DouluoMvu({
  snapshot,
  mcName,
  mcAvatarData,
  storyDateLabel,
  douluoEra,
  currentPageIndex,
  sourcePageIndex,
  isLiveStream = false,
  onClose,
  onInjectAction,
}: DouluoMvuProps) {
  const [activeTab, setActiveTab] = useState<DouluoTabKey>('cultivation');

  const d = snapshot?.douluo;
  const activeEraId: DouluoEraId = d?.era || douluoEra || 'douluo_1';
  const eraMeta = getDouluoEraMeta(activeEraId);
  const displayName = snapshot?.destiny?.name?.trim() || mcName || 'Hồn Sư';
  const soulRank = d?.soulPowerRank ?? 10;
  const rankTitle = d?.rankTitle || resolveDouluoRankTitle(soulRank);
  const portraitSrc = snapshot?.portraitImage || mcAvatarData || '';

  const hp = snapshot?.vitals?.hp;
  const qi = snapshot?.vitals?.qi;
  const hpPct =
    hp && hp.max > 0 ? Math.max(0, Math.min(100, Math.round((hp.current / hp.max) * 100))) : 100;
  const qiPct =
    qi && qi.max > 0 ? Math.max(0, Math.min(100, Math.round((qi.current / qi.max) * 100))) : 100;

  const martialSouls = d?.martialSouls || [];
  const soulBones = d?.soulBones || [];
  const externalBones = soulBones.filter((b) => b.slot === 'Ngoại Phụ');
  const standardBoneBySlot = new Map(
    soulBones
      .filter((b) => b.slot !== 'Ngoại Phụ')
      .map((b) => [b.slot, b] as const),
  );

  const butterflyScore = d?.butterflyScore ?? 0;
  const butterflyBarClass =
    butterflyScore >= 70
      ? 'bg-gradient-to-r from-rose-500 to-amber-400'
      : butterflyScore >= 35
        ? 'bg-gradient-to-r from-amber-400 to-sky-400'
        : 'bg-gradient-to-r from-sky-400 to-indigo-400';

  const syncLabel = isLiveStream
    ? 'Đang đồng bộ trực tiếp...'
    : sourcePageIndex !== null && sourcePageIndex >= 0
      ? sourcePageIndex === currentPageIndex
        ? `Đồng bộ trang ${currentPageIndex + 1}`
        : `Dữ liệu từ trang ${sourcePageIndex + 1}`
      : 'Khởi tạo hồ sơ Đấu La';

  const handleQuickPrompt = (prompt: string) => {
    if (!onInjectAction) return;
    onInjectAction(prompt);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[92] flex items-end justify-center bg-black/82 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Vũ Trụ Đấu La Đại Lục — Bảng Trạng Thái Hồn Sư"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border-t border-amber-400/25 bg-[#0b101d] text-slate-100 shadow-[0_24px_70px_-16px_rgba(2,6,23,0.92)] sm:rounded-2xl sm:border"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="flex justify-center bg-[#10182b] pt-2.5 pb-1 sm:hidden">
          <div className="h-1 w-10 rounded-full bg-amber-200/25" />
        </div>

        {/* Header */}
        <div className="relative border-b border-amber-400/20 bg-gradient-to-r from-[#111930] via-[#131d36] to-[#1a1628] px-4 py-3.5 sm:px-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-amber-500/15 ring-1 ring-inset ring-amber-400/40">
                {portraitSrc ? (
                  <ResolvedAvatarImage
                    src={portraitSrc}
                    alt={displayName}
                    keyHint={`douluo-mvu-avatar-${displayName}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Crown className="h-5 w-5 text-amber-300" />
                )}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate text-base font-bold tracking-tight text-white">
                    {displayName}
                  </h2>
                  <span
                    className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold ring-1 ring-inset ${getRankTierAccent(soulRank)}`}
                  >
                    <Sparkles className="h-3 w-3 shrink-0" />
                    <span>
                      Cấp {soulRank} · {rankTitle}
                    </span>
                  </span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-300/90">
                  <span className="font-semibold text-amber-200">
                    {eraMeta.shortLabel} · {d?.eraLabel || eraMeta.title}
                  </span>
                  <span className="text-slate-500">·</span>
                  <span className="truncate text-slate-400">
                    {d?.douluoDate || storyDateLabel || eraMeta.defaultEraDate}
                  </span>
                  <span className="hidden text-slate-500 sm:inline">·</span>
                  <span className="hidden text-slate-400 tabular-nums sm:inline">
                    {syncLabel}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng bảng MVU Đấu La Đại Lục"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-white/[0.08] hover:text-white"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>

        {/* Tab Bar */}
        <div
          role="tablist"
          aria-label="Mục trạng thái Đấu La Đại Lục"
          className="grid shrink-0 grid-cols-3 gap-1.5 border-b border-white/[0.08] bg-[#0e1526] px-3 py-2 sm:px-5"
        >
          {(
            [
              {
                key: 'cultivation',
                label: 'Tu Vi & Võ Hồn',
                icon: Zap,
              },
              {
                key: 'arsenal',
                label: 'Trang Bị & Thế Lực',
                icon: Shield,
              },
              {
                key: 'timeline',
                label: 'Thời Không & Hồ Điệp',
                icon: Compass,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.key)}
                className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-amber-400/18 text-amber-100 ring-1 ring-inset ring-amber-400/45 shadow-[0_0_16px_-6px_rgba(251,191,36,0.45)]'
                    : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-5">
          {activeTab === 'cultivation' && (
            <div className="space-y-4">
              {/* Top Cultivation & Vitals Strip */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-amber-400/20 bg-gradient-to-br from-[#141c32] to-[#111626] p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-300/85">
                      Cảnh Giới Hồn Lực
                    </span>
                    <span className="text-xs font-bold tabular-nums text-amber-200">
                      Cấp {soulRank}
                    </span>
                  </div>
                  <div className="mt-1 text-base font-bold text-white">
                    {rankTitle}
                  </div>
                  <div className="mt-2 space-y-1 text-xs text-slate-300">
                    {d?.equivalentTier && (
                      <div className="flex items-start gap-1.5">
                        <Swords className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                        <span>
                          <span className="text-slate-400">Chiến lực thực tế: </span>
                          <span className="font-medium text-amber-100">
                            {d.equivalentTier}
                          </span>
                        </span>
                      </div>
                    )}
                    {d?.spiritualPower && (
                      <div className="flex items-start gap-1.5">
                        <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-300" />
                        <span>
                          <span className="text-slate-400">Tinh Thần Lực: </span>
                          <span className="font-medium text-sky-100">
                            {d.spiritualPower}
                          </span>
                        </span>
                      </div>
                    )}
                    {snapshot?.destiny?.location && (
                      <div className="flex items-start gap-1.5">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <span className="text-slate-300">
                          {snapshot.destiny.location}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="rounded-2xl border border-white/[0.08] bg-[#12192c]/90 p-3.5">
                  <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <HeartPulse className="h-3.5 w-3.5 text-rose-400" />
                      Trạng Thái Thể Chất &amp; Hồn Lực
                    </span>
                    <span className="text-[11px] font-medium normal-case text-slate-300">
                      {snapshot?.vitals?.condition ||
                        snapshot?.destiny?.bodyStatus ||
                        'Sung mãn'}
                    </span>
                  </div>
                  <div className="mt-3 space-y-2.5">
                    <div>
                      <div className="mb-1 flex justify-between text-[11px]">
                        <span className="text-slate-400">Khí Huyết / Sinh Lực</span>
                        <span className="font-semibold tabular-nums text-rose-200">
                          {hp ? `${hp.current}/${hp.max}` : '100/100'}
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-white/[0.07]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-rose-500 to-rose-400 transition-all"
                          style={{ width: `${hpPct}%` }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="mb-1 flex justify-between text-[11px]">
                        <span className="text-slate-400">Dự Trữ Hồn Lực</span>
                        <span className="font-semibold tabular-nums text-sky-200">
                          {qi ? `${qi.current}/${qi.max}` : '100/100'}
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-white/[0.07]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-sky-500 to-amber-300 transition-all"
                          style={{ width: `${qiPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Martial Souls & Soul Rings */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-200">
                    <Flame className="h-4 w-4 text-amber-400" />
                    Võ Hồn &amp; Cấu Hình Hồn Hoàn
                  </h3>
                  <span className="text-[11px] text-slate-400">
                    {martialSouls.length > 0
                      ? `${martialSouls.length} Võ Hồn đã thức tỉnh`
                      : 'Chưa ghi nhận Võ Hồn'}
                  </span>
                </div>

                {martialSouls.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-white/[0.12] bg-white/[0.02] p-4 text-center text-xs text-slate-400">
                    Chính văn chưa ghi nhận Võ Hồn &amp; Hồn Hoàn cụ thể. Hãy tiếp tục diễn biến hoặc thức tỉnh Võ Hồn để bảng tự đồng bộ.
                  </div>
                ) : (
                  martialSouls.map((soul, sIdx) => (
                    <div
                      key={`${soul.name}-${sIdx}`}
                      className="rounded-2xl border border-amber-400/20 bg-[#12192c]/95 p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-white">
                              {soul.name}
                            </span>
                            <span className="rounded-md bg-amber-400/15 px-2 py-0.5 text-[11px] font-semibold text-amber-200 ring-1 ring-inset ring-amber-400/35">
                              {soul.quality}
                            </span>
                            {soul.category && (
                              <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-[11px] text-slate-300">
                                {soul.category}
                              </span>
                            )}
                            {soul.extremeAttribute && (
                              <span className="rounded-md bg-sky-500/18 px-2 py-0.5 text-[11px] font-semibold text-sky-200 ring-1 ring-inset ring-sky-400/40">
                                Cực Hạn: {soul.extremeAttribute}
                              </span>
                            )}
                            {soul.isAwakenedTrueBody && (
                              <span className="rounded-md bg-purple-500/20 px-2 py-0.5 text-[11px] font-semibold text-purple-200 ring-1 ring-inset ring-purple-400/45">
                                Võ Hồn Chân Thân
                              </span>
                            )}
                          </div>
                          {soul.note && (
                            <p className="mt-1 text-xs leading-relaxed text-slate-300/90">
                              {soul.note}
                            </p>
                          )}
                        </div>
                        <span className="text-[11px] font-semibold text-slate-400 tabular-nums">
                          {soul.rings.length} Hồn Hoàn
                        </span>
                      </div>

                      {/* Visual Glowing Soul Ring Bar */}
                      {soul.rings.length > 0 ? (
                        <div className="mt-3 space-y-2.5">
                          <div className="flex flex-wrap items-center gap-2.5 rounded-xl bg-black/30 px-3 py-2.5 ring-1 ring-inset ring-white/[0.06]">
                            {soul.rings.map((ring) => {
                              const vis = getRingVisualStyle(ring.color);
                              return (
                                <div
                                  key={`${soul.name}-orb-${ring.index}`}
                                  title={`Đệ ${ring.index} Hồn Hoàn · ${ring.ageLabel} (${ring.color}) · ${ring.skillName}`}
                                  className="flex flex-col items-center gap-1"
                                >
                                  <div
                                    className={`relative flex h-9 w-9 items-center justify-center rounded-full text-xs font-extrabold ${vis.orb} ${vis.ringBorder}`}
                                  >
                                    <span>{ring.index}</span>
                                    {ring.goldStripes && ring.goldStripes > 0 ? (
                                      <span className="absolute -top-1.5 -right-1.5 rounded-full bg-amber-300 px-1 text-[9px] font-black text-slate-950 shadow">
                                        {ring.goldStripes}V
                                      </span>
                                    ) : null}
                                  </div>
                                  <span className="max-w-[64px] truncate text-[10px] font-medium text-slate-300">
                                    {ring.ageLabel}
                                  </span>
                                </div>
                              );
                            })}
                          </div>

                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {soul.rings.map((ring) => {
                              const vis = getRingVisualStyle(ring.color);
                              return (
                                <div
                                  key={`${soul.name}-card-${ring.index}`}
                                  className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-2.5"
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                                    <span className="text-xs font-bold text-white">
                                      Đệ {ring.index} · {ring.skillName}
                                    </span>
                                    <span
                                      className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${vis.badge}`}
                                    >
                                      {ring.color} · {ring.ageLabel}
                                      {ring.goldStripes && ring.goldStripes > 0
                                        ? ` · ${ring.goldStripes} vân vàng`
                                        : ''}
                                    </span>
                                  </div>
                                  {ring.sourceBeast && (
                                    <div className="mt-1 text-[11px] text-amber-200/80">
                                      Nguồn: {ring.sourceBeast}
                                    </div>
                                  )}
                                  {ring.skillDesc && (
                                    <p className="mt-1 text-[11px] leading-relaxed text-slate-300/90">
                                      {ring.skillDesc}
                                    </p>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        <div className="mt-2.5 rounded-xl bg-white/[0.025] px-3 py-2 text-[11px] text-slate-400">
                          Chưa hấp thụ Hồn Hoàn cho Võ Hồn này.
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>

              {/* 6-Slot Soul Bones + External Soul Bones */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-200">
                    <Gem className="h-4 w-4 text-sky-400" />
                    Hồn Cốt (6 Vị Trí Chính &amp; Ngoại Phụ)
                  </h3>
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    {soulBones.length} khối đã dung hợp
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {SIX_BONE_SLOTS.map((slot) => {
                    const bone = standardBoneBySlot.get(slot);
                    return (
                      <div
                        key={slot}
                        className={`rounded-xl border p-2.5 ${
                          bone
                            ? 'border-sky-400/35 bg-sky-950/25'
                            : 'border-white/[0.07] bg-white/[0.02]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            {slot}
                          </span>
                          {bone && (
                            <span className="rounded bg-sky-400/20 px-1.5 py-0.5 text-[10px] font-semibold text-sky-200">
                              {bone.ageLabel}
                            </span>
                          )}
                        </div>
                        {bone ? (
                          <>
                            <div className="mt-1 text-xs font-bold text-white">
                              {bone.name}
                            </div>
                            {bone.skillName && (
                              <div className="mt-0.5 text-[11px] font-medium text-amber-200">
                                Kỹ năng: {bone.skillName}
                              </div>
                            )}
                            {bone.effect && (
                              <p className="mt-0.5 text-[11px] leading-snug text-slate-300/85">
                                {bone.effect}
                              </p>
                            )}
                          </>
                        ) : (
                          <div className="mt-1.5 text-[11px] italic text-slate-500">
                            Chưa dung hợp
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {externalBones.length > 0 && (
                  <div className="space-y-2">
                    {externalBones.map((bone, idx) => (
                      <div
                        key={`ext-bone-${idx}-${bone.name}`}
                        className="rounded-xl border border-purple-400/40 bg-purple-950/25 p-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <div className="flex items-center gap-2">
                            <span className="rounded-md bg-purple-500/25 px-2 py-0.5 text-[10px] font-bold uppercase text-purple-100 ring-1 ring-inset ring-purple-400/45">
                              Ngoại Phụ Hồn Cốt
                            </span>
                            <span className="text-xs font-bold text-white">
                              {bone.name}
                            </span>
                          </div>
                          <span className="text-[11px] font-semibold text-purple-200">
                            {bone.ageLabel}
                          </span>
                        </div>
                        {(bone.skillName || bone.effect) && (
                          <p className="mt-1.5 text-xs leading-relaxed text-slate-200/90">
                            {bone.skillName ? `[${bone.skillName}] ` : ''}
                            {bone.effect || ''}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Domains, Fusion Skills, Soul Spirits */}
              {(d?.domains?.length ||
                d?.fusionSkills?.length ||
                d?.soulSpirits?.length) && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {d?.domains && d.domains.length > 0 && (
                    <div className="rounded-2xl border border-white/[0.08] bg-[#12192c]/85 p-3">
                      <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-200">
                        <Wind className="h-3.5 w-3.5 text-amber-400" />
                        Lĩnh Vực
                      </div>
                      <div className="space-y-2">
                        {d.domains.map((dom, i) => (
                          <div key={`dom-${i}`} className="text-xs">
                            <div className="font-semibold text-white">
                              {dom.name}
                              {dom.kind ? (
                                <span className="ml-1 text-[10px] font-normal text-amber-200/80">
                                  ({dom.kind})
                                </span>
                              ) : null}
                            </div>
                            {dom.effect && (
                              <p className="mt-0.5 text-[11px] text-slate-300/85">
                                {dom.effect}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {d?.fusionSkills && d.fusionSkills.length > 0 && (
                    <div className="rounded-2xl border border-white/[0.08] bg-[#12192c]/85 p-3">
                      <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-purple-200">
                        <Layers className="h-3.5 w-3.5 text-purple-400" />
                        Võ Hồn Dung Hợp Kỹ
                      </div>
                      <ul className="space-y-1.5 text-xs text-slate-200">
                        {d.fusionSkills.map((fs, i) => (
                          <li key={`fs-${i}`} className="leading-snug">
                            • {fs}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {d?.soulSpirits && d.soulSpirits.length > 0 && (
                    <div className="rounded-2xl border border-white/[0.08] bg-[#12192c]/85 p-3">
                      <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-200">
                        <Sparkles className="h-3.5 w-3.5 text-sky-400" />
                        Hồn Linh Đồng Hành
                      </div>
                      <ul className="space-y-1.5 text-xs text-slate-200">
                        {d.soulSpirits.map((sp, i) => (
                          <li key={`sp-${i}`} className="leading-snug">
                            • {sp}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Quick Actions */}
              {onInjectAction && (
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      handleQuickPrompt(
                        `${displayName} khoanh chân minh tưởng, vận chuyển công pháp nội lực để ngưng tụ Hồn Lực và rèn luyện Tinh Thần Lực.`,
                      )
                    }
                    className="rounded-xl bg-amber-500/18 px-3 py-2 text-xs font-semibold text-amber-100 ring-1 ring-inset ring-amber-400/40 transition-colors hover:bg-amber-500/28"
                  >
                    Minh tưởng tu luyện Hồn Lực
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleQuickPrompt(
                        `${displayName} giải phóng Võ Hồn, kiểm tra toàn bộ Hồn Hoàn cùng Hồn Cốt trên người và cân nhắc mục tiêu săn tìm Hồn Thú tiếp theo.`,
                      )
                    }
                    className="rounded-xl bg-white/[0.05] px-3 py-2 text-xs font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.12] transition-colors hover:bg-white/[0.10]"
                  >
                    Kiểm tra Võ Hồn &amp; săn Hồn Hoàn
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'arsenal' && (
            <div className="space-y-4">
              {/* Godhood & Trials */}
              <div className="rounded-2xl border border-amber-300/30 bg-gradient-to-br from-[#1d1729] via-[#17192d] to-[#121828] p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-200">
                    <Crown className="h-4 w-4 text-amber-300" />
                    Thần Vị · Cửu Khảo · Thần Khí
                  </h3>
                  {d?.godhood?.godTier && (
                    <span className="rounded-md bg-amber-400/20 px-2 py-0.5 text-[11px] font-bold text-amber-100 ring-1 ring-inset ring-amber-300/50">
                      {d.godhood.godTier}
                    </span>
                  )}
                </div>
                {d?.godhood ? (
                  <div className="mt-2.5 grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
                    <div>
                      <span className="text-slate-400">Thần Vị truyền thừa: </span>
                      <span className="font-bold text-amber-100">
                        {d.godhood.godTitle || 'Chưa mở khóa'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400">Thần Khí: </span>
                      <span className="font-semibold text-white">
                        {d.godhood.divineWeapon || 'Chưa sở hữu'}
                      </span>
                    </div>
                    {d.godhood.trialName && (
                      <div>
                        <span className="text-slate-400">Thần Khảo: </span>
                        <span className="font-semibold text-sky-200">
                          {d.godhood.trialName}
                        </span>
                      </div>
                    )}
                    {d.godhood.trialProgress && (
                      <div>
                        <span className="text-slate-400">Tiến độ: </span>
                        <span className="font-semibold text-emerald-200">
                          {d.godhood.trialProgress}
                        </span>
                      </div>
                    )}
                    {d.godhood.note && (
                      <p className="col-span-full text-[11px] leading-relaxed text-slate-300/90">
                        {d.godhood.note}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-slate-400">
                    Chưa kích hoạt truyền thừa Thần Vị hay Cửu Khảo (Hải Thần / Tu La / Thiên Sứ / La Sát / Kim Long Vương...).
                  </p>
                )}
              </div>

              {/* Battle Armor & Mecha */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/[0.08] bg-[#12192c]/90 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-200">
                      <Shield className="h-3.5 w-3.5 text-amber-400" />
                      Đấu Khải (1–4 Chữ)
                    </span>
                    <span className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-semibold text-slate-300">
                      {d?.battleArmor?.tier || 'Chưa có'}
                    </span>
                  </div>
                  {d?.battleArmor && d.battleArmor.tier !== 'Chưa có' ? (
                    <div className="mt-2 space-y-1 text-xs">
                      {d.battleArmor.name && (
                        <div className="font-bold text-white">
                          {d.battleArmor.name}
                        </div>
                      )}
                      {d.battleArmor.forgeGrade && (
                        <div className="text-amber-200/90">
                          Rèn đúc: {d.battleArmor.forgeGrade}
                        </div>
                      )}
                      {d.battleArmor.progress && (
                        <div className="text-sky-200/90">
                          Tiến độ: {d.battleArmor.progress}
                        </div>
                      )}
                      {d.battleArmor.effect && (
                        <p className="text-[11px] leading-relaxed text-slate-300">
                          {d.battleArmor.effect}
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
                      {activeEraId === 'douluo_3'
                        ? 'Chưa chế tạo Đấu Khải. Ở thời đại Đấu 3, rèn đúc & thiết kế Đấu Khải 1–4 chữ là cột trụ đột phá chiến lực.'
                        : 'Thời đại hiện tại chưa phổ biến công nghệ Đấu Khải (trừ khi tạo biến số Hồ Điệp vượt thời đại).'}
                    </p>
                  )}
                </div>

                <div className="rounded-2xl border border-white/[0.08] bg-[#12192c]/90 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-200">
                      <Wrench className="h-3.5 w-3.5 text-sky-400" />
                      Cơ Giáp (5 Màu)
                    </span>
                    <span className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-semibold text-slate-300">
                      {d?.mecha?.tier || 'Chưa có'}
                    </span>
                  </div>
                  {d?.mecha && d.mecha.tier !== 'Chưa có' ? (
                    <div className="mt-2 space-y-1 text-xs">
                      {d.mecha.name && (
                        <div className="font-bold text-white">{d.mecha.name}</div>
                      )}
                      {d.mecha.effect && (
                        <p className="text-[11px] leading-relaxed text-slate-300">
                          {d.mecha.effect}
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
                      {activeEraId === 'douluo_3'
                        ? 'Chưa sở hữu Cơ Giáp cá nhân (Trắng / Vàng / Tím / Đen / Đỏ).'
                        : 'Chưa sở hữu Cơ Giáp (phổ biến từ cuối Đấu 2 / thời đại Đấu 3).'}
                    </p>
                  )}
                </div>
              </div>

              {/* Soul Tools & Inventory */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#12192c]/90 p-3.5">
                <div className="mb-2.5 flex items-center justify-between">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-200">
                    <Swords className="h-3.5 w-3.5 text-amber-400" />
                    Hồn Đạo Khí · Ám Khí · Hành Trang
                  </h3>
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="inline-flex items-center gap-1 font-semibold text-amber-200">
                      <Coins className="h-3.5 w-3.5" />
                      {d?.goldSoulCoins ||
                        snapshot?.vitals?.currency ||
                        'Chưa rõ Kim Hồn Tệ'}
                    </span>
                    {d?.contributionPoints && (
                      <span className="text-sky-200">
                        · {d.contributionPoints}
                      </span>
                    )}
                  </div>
                </div>

                {d?.soulTools && d.soulTools.length > 0 && (
                  <div className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {d.soulTools.map((tool, i) => (
                      <div
                        key={`tool-${i}-${tool.name}`}
                        className="rounded-xl border border-amber-400/20 bg-white/[0.03] p-2.5"
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="text-xs font-bold text-white">
                            {tool.name}
                          </span>
                          {tool.levelLabel && (
                            <span className="rounded bg-amber-400/18 px-1.5 py-0.5 text-[10px] font-semibold text-amber-200">
                              {tool.levelLabel}
                            </span>
                          )}
                        </div>
                        {tool.kind && (
                          <div className="mt-0.5 text-[10px] text-slate-400">
                            {tool.kind}
                          </div>
                        )}
                        {tool.effect && (
                          <p className="mt-1 text-[11px] leading-snug text-slate-300">
                            {tool.effect}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {snapshot?.inventory && snapshot.inventory.length > 0 ? (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {snapshot.inventory.map((item, idx) => (
                      <div
                        key={`inv-${idx}-${item.name}`}
                        className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5"
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="text-xs font-semibold text-slate-100">
                            {item.name}
                          </span>
                          {item.quantity && (
                            <span className="text-[11px] font-medium text-amber-200/85 tabular-nums">
                              ×{item.quantity}
                            </span>
                          )}
                        </div>
                        {(item.category || item.effect) && (
                          <p className="mt-0.5 text-[11px] leading-snug text-slate-400">
                            {item.category ? `[${item.category}] ` : ''}
                            {item.effect || ''}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : !(d?.soulTools && d.soulTools.length > 0) ? (
                  <p className="text-xs text-slate-400">
                    Chưa ghi nhận Hồn Đạo Khí, Tiên Thảo, Ám Khí hay vật phẩm trong hành trang.
                  </p>
                ) : null}
              </div>

              {/* Personal Assets & Estates */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#12192c]/90 p-3.5">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-200">
                    <Briefcase className="h-3.5 w-3.5 text-amber-400" />
                    Tài Sản &amp; Sản Nghiệp (Phủ Đệ · Thương Hội · Kho Báu)
                  </h3>
                  <span className="text-[11px] font-semibold tabular-nums text-amber-200">
                    {(d?.assets || []).length} mục
                  </span>
                </div>
                {d?.assets && d.assets.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {d.assets.map((asset, idx) => (
                      <span
                        key={`asset-${idx}-${asset}`}
                        className="rounded-lg border border-amber-400/25 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-100"
                      >
                        {asset}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">
                    Chưa ghi nhận phủ đệ, cổ phần Thương Hội / Đường Môn, vườn Tiên Thảo hay khoáng mạch riêng.
                  </p>
                )}
              </div>

              {/* Factions & Relations */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#12192c]/90 p-3.5">
                <h3 className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-200">
                  <Users className="h-3.5 w-3.5 text-sky-400" />
                  Thế Lực Đại Lục &amp; Nhân Mạch
                </h3>

                {d?.factions && d.factions.length > 0 ? (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {d.factions.map((fac, idx) => (
                      <div
                        key={`fac-${idx}-${fac.name}`}
                        className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className="text-xs font-bold text-white">
                            {fac.name}
                          </span>
                          <span
                            className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${getStandingTone(fac.standing, fac.score)}`}
                          >
                            {fac.standing}
                            {typeof fac.score === 'number'
                              ? ` (${fac.score > 0 ? '+' : ''}${fac.score})`
                              : ''}
                          </span>
                        </div>
                        {fac.role && (
                          <div className="mt-1 text-[11px] font-medium text-amber-200/85">
                            Thân phận: {fac.role}
                          </div>
                        )}
                        {fac.note && (
                          <p className="mt-0.5 text-[11px] leading-snug text-slate-300/85">
                            {fac.note}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">
                    Chưa ghi nhận danh vọng cụ thể với các thế lực (Sử Lai Khắc, Võ Hồn Điện, Thất Bảo Lưu Ly Tông, Truyền Linh Tháp...).
                  </p>
                )}

                {snapshot?.relations && snapshot.relations.length > 0 && (
                  <div className="mt-3 border-t border-white/[0.07] pt-3">
                    <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Nhân Vật Nguyên Tác &amp; Đồng Hành
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {snapshot.relations.map((rel, idx) => (
                        <div
                          key={`rel-${idx}-${rel.name}`}
                          className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5"
                        >
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="text-xs font-bold text-white">
                              {rel.name}
                            </span>
                            <span className="text-[11px] font-medium text-amber-200/90">
                              {rel.attitude ||
                                (typeof rel.affinity === 'number'
                                  ? `${rel.affinity}/100`
                                  : 'Quen biết')}
                            </span>
                          </div>
                          {rel.statusNote && (
                            <p className="mt-0.5 text-[11px] leading-snug text-slate-300/85">
                              {rel.statusNote}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'timeline' && (
            <div className="space-y-4">
              {/* Era, Arc & Scene */}
              <div className="rounded-2xl border border-amber-400/25 bg-gradient-to-br from-[#161c34] to-[#111626] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-amber-300" />
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-200">
                      Mốc Thời Không · {eraMeta.shortLabel} ({eraMeta.title})
                    </span>
                  </div>
                  <span className="rounded-md bg-amber-400/18 px-2 py-0.5 text-[11px] font-semibold text-amber-100 ring-1 ring-inset ring-amber-400/40">
                    {d?.douluoDate || storyDateLabel || eraMeta.defaultEraDate}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div className="rounded-xl bg-black/25 p-3 ring-1 ring-inset ring-white/[0.06]">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Thiên / Chương Hồi Hiện Tại
                    </div>
                    <div className="mt-1 text-xs font-bold text-white">
                      {d?.arcTitle || eraMeta.defaultArc}
                    </div>
                  </div>
                  <div className="rounded-xl bg-black/25 p-3 ring-1 ring-inset ring-white/[0.06]">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Màn / Biến Cố Đang Diễn Ra
                    </div>
                    <div className="mt-1 text-xs font-bold text-amber-100">
                      {d?.sceneTitle || 'Khởi đầu hành trình tại Đấu La Đại Lục'}
                    </div>
                  </div>
                </div>

                {d?.headline && (
                  <div className="mt-3 rounded-xl border border-sky-400/25 bg-sky-950/25 px-3 py-2 text-xs text-sky-100">
                    <span className="font-bold text-sky-300">
                      Tin Đại Lục:{' '}
                    </span>
                    {d.headline}
                  </div>
                )}
              </div>

              {/* Butterfly Effect Panel */}
              <div className="rounded-2xl border border-purple-400/25 bg-[#13172b] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-purple-200">
                    <Sparkles className="h-4 w-4 text-purple-300" />
                    Hiệu Ứng Hồ Điệp · Viết Lại Nguyên Tác Vĩnh Viễn
                  </h3>
                  <span className="text-xs font-extrabold tabular-nums text-amber-200">
                    Độ sai lệch: {butterflyScore}%
                  </span>
                </div>
                <div className="mt-2.5 h-2.5 overflow-hidden rounded-full bg-white/[0.08]">
                  <div
                    className={`h-full rounded-full transition-all ${butterflyBarClass}`}
                    style={{ width: `${Math.max(4, butterflyScore)}%` }}
                  />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  {d?.butterflySummary ||
                    'Dòng thời gian nguyên tác vẫn đang vận hành ổn định. Mọi can thiệp lớn vào nhân vật, cơ duyên Tiên Thảo, Hồn Cốt hay Thần Vị sẽ được ghi nhận vĩnh viễn tại đây.'}
                </p>

                {d?.butterflyEvents && d.butterflyEvents.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {d.butterflyEvents.map((ev, idx) => (
                      <div
                        key={`bf-${idx}-${ev.title}`}
                        className="rounded-xl border border-purple-400/25 bg-purple-950/20 p-3"
                      >
                        <div className="flex items-center gap-1.5 text-xs font-bold text-purple-100">
                          <Award className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                          <span>{ev.title}</span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-200/90">
                          {ev.divergence}
                        </p>
                        {ev.impact && (
                          <div className="mt-1 text-[11px] font-medium text-amber-200/90">
                            Hệ quả vĩnh viễn: {ev.impact}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Objectives & Rumors */}
              {(snapshot?.objectives?.length || snapshot?.rumors?.length) && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {snapshot?.objectives && snapshot.objectives.length > 0 && (
                    <div className="rounded-2xl border border-white/[0.08] bg-[#12192c]/90 p-3.5">
                      <div className="mb-2 text-xs font-bold uppercase tracking-wider text-emerald-200">
                        Mục Tiêu Hiện Tại
                      </div>
                      <div className="space-y-2">
                        {snapshot.objectives.map((obj, idx) => (
                          <div
                            key={`obj-${idx}-${obj.title}`}
                            className="rounded-xl bg-white/[0.025] p-2.5 text-xs"
                          >
                            <div className="font-semibold text-white">
                              {obj.title}
                            </div>
                            {obj.progress && (
                              <p className="mt-0.5 text-[11px] text-slate-300/85">
                                {obj.progress}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {snapshot?.rumors && snapshot.rumors.length > 0 && (
                    <div className="rounded-2xl border border-white/[0.08] bg-[#12192c]/90 p-3.5">
                      <div className="mb-2 text-xs font-bold uppercase tracking-wider text-amber-200">
                        Đồn Đại &amp; Cơ Duyên
                      </div>
                      <div className="space-y-2">
                        {snapshot.rumors.map((r, idx) => (
                          <div
                            key={`rum-${idx}-${r.title}`}
                            className="rounded-xl bg-white/[0.025] p-2.5 text-xs"
                          >
                            <div className="font-semibold text-white">
                              {r.title}
                            </div>
                            {r.content && (
                              <p className="mt-0.5 text-[11px] text-slate-300/85">
                                {r.content}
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
          )}
        </div>
      </div>
    </div>
  );
}
