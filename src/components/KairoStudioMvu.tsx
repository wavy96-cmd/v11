import { useMemo, useState } from 'react';
import {
  BarChart3,
  Calendar,
  ChevronDown,
  ChevronUp,
  DollarSign,
  Film,
  Flame,
  Lightbulb,
  Sparkles,
  TrendingUp,
  Users,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import type { MvuKairoStudioMeta, MvuSnapshot } from '../types/ark';
import {
  evaluateKairoGenreThemeCombo,
  type KairoComboTier,
} from '../data/kairoStudioBuiltInLorebook';
import {
  createDefaultKairoStudioMeta,
  formatKairoCompactNumber,
  formatKairoUsd,
} from '../utils/kairoStudioMvuHelper';
import { ResolvedAvatarImage } from './ResolvedAvatarImage';
import {
  detectKairoIconicCharacterId,
  KAIRO_ICONIC_CHARACTERS,
  KairoCharacterPixelAvatar,
  Kairobot,
  PixelArtPen,
  PixelConsole,
  PixelFireIdea,
  PixelMangaBook,
  PixelMusicNote,
  PixelScript,
  PixelTrophy,
  renderKairoIconicAvatarById,
} from './KairoPixelIcons';

interface KairoStudioMvuProps {
  snapshot: MvuSnapshot | null;
  mcName: string;
  mcAvatarData?: string;
  storyDateLabel?: string;
  currentPageIndex: number;
  sourcePageIndex: number | null;
  isLiveStream?: boolean;
  onClose: () => void;
  onInjectAction?: (text: string) => void;
}

type KairoTabId = 'studio' | 'staff' | 'works';

const COMBO_TIER_STYLE: Record<KairoComboTier, string> = {
  'Combo Huyền Thoại':
    'border-amber-400/70 bg-gradient-to-r from-amber-500/25 to-yellow-500/20 text-amber-200 shadow-sm shadow-amber-500/15',
  'Tuyệt Vời': 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200',
  'Bình Thường': 'border-sky-400/45 bg-sky-500/15 text-sky-200',
  'Lệch Pha': 'border-rose-400/60 bg-rose-500/20 text-rose-200',
};

const IDEA_KIND_STYLE: Record<string, string> = {
  'Thể loại': 'border-indigo-400/45 bg-indigo-500/15 text-indigo-200',
  'Chủ đề': 'border-amber-400/45 bg-amber-500/15 text-amber-200',
  'Tư liệu nghiên cứu': 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200',
};

const STAFF_KIND_STYLE: Record<string, string> = {
  'Nhân sự nội bộ': 'border-sky-400/45 bg-sky-500/15 text-sky-200',
  'Biên tập viên / NXB': 'border-violet-400/45 bg-violet-500/15 text-violet-200',
  'Đối tác / Seiyuu': 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200',
  'Đối thủ / Đồng nghiệp': 'border-rose-400/45 bg-rose-500/15 text-rose-200',
};

export function KairoStudioMvu({
  snapshot,
  mcName,
  mcAvatarData,
  currentPageIndex,
  sourcePageIndex,
  isLiveStream,
  onClose,
  onInjectAction,
}: KairoStudioMvuProps) {
  const [activeTab, setActiveTab] = useState<KairoTabId>('studio');
  const [isHeaderExpanded, setIsHeaderExpanded] = useState(false);

  const meta: MvuKairoStudioMeta = useMemo(() => {
    if (snapshot?.kairoStudio) return snapshot.kairoStudio;
    return createDefaultKairoStudioMeta(undefined, mcName);
  }, [snapshot?.kairoStudio, mcName]);

  const activeProject = meta.activeProject;
  const activeProjectCombo = useMemo(() => {
    if (!activeProject) return null;
    return evaluateKairoGenreThemeCombo(
      activeProject.genre,
      activeProject.theme,
      activeProject.compatibility,
    );
  }, [activeProject]);
  const maxProjectStat = useMemo(() => {
    if (!activeProject) return 100;
    const vals = [
      activeProject.stats.artGraphics,
      activeProject.stats.storyScript,
      activeProject.stats.soundRhythm,
      activeProject.stats.creativity,
    ];
    return Math.max(100, ...vals);
  }, [activeProject]);

  const totalPayrollUsd = useMemo(
    () =>
      (meta.staffAndPartners || []).reduce(
        (sum, s) => sum + (s.monthlySalaryUsd || 0),
        0,
      ),
    [meta.staffAndPartners],
  );

  const hallOfFameCount = useMemo(
    () => (meta.releasedWorks || []).filter((w) => w.hallOfFame || w.totalScore >= 32).length,
    [meta.releasedWorks],
  );

  const triggerAction = (actionText: string) => {
    if (!onInjectAction) return;
    onInjectAction(actionText);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="relative flex w-full max-w-4xl max-h-[94dvh] sm:max-h-[90vh] flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl border border-amber-400/30 bg-[#0d111a] text-slate-100 shadow-2xl shadow-black/70"
        onClick={(e) => e.stopPropagation()}
      >
        {/* COLLAPSIBLE HEADER (Default collapsed for crisp mobile ergonomics) */}
        <div className="border-b border-amber-400/20 bg-gradient-to-r from-[#171d2c] via-[#131926] to-[#1a1626] px-3.5 py-2.5 sm:px-5 sm:py-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              {mcAvatarData ? (
                <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-amber-400/40 bg-slate-900">
                  <ResolvedAvatarImage
                    src={mcAvatarData}
                    keyHint={`kairo_mc_${mcName || meta.studioName}`}
                    alt={meta.studioName}
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-amber-400/50 bg-slate-900 shadow-inner">
                  <Kairobot size={34} />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <h2 className="text-sm sm:text-base font-bold text-amber-100 whitespace-normal break-words leading-snug">
                    {meta.studioName}
                  </h2>
                  <span className="rounded border border-amber-400/40 bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">
                    Cấp {meta.studioLevel}
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-300">
                    {formatKairoUsd(meta.fundsUsd)}
                  </span>
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-300">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3 w-3 text-amber-300 shrink-0" />
                    {meta.timeLabel}
                  </span>
                  <span className="text-slate-500">·</span>
                  <span className="text-sky-200">{meta.trackLabel}</span>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsHeaderExpanded((v) => !v)}
                className="inline-flex items-center gap-1 rounded-lg border border-amber-400/35 bg-amber-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-amber-100 hover:bg-amber-500/20 transition"
                aria-expanded={isHeaderExpanded}
              >
                {isHeaderExpanded ? (
                  <>
                    Thu gọn <ChevronUp className="h-3.5 w-3.5" />
                  </>
                ) : (
                  <>
                    Chi tiết <ChevronDown className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-700/80 bg-slate-800/70 p-1.5 text-slate-300 hover:bg-slate-700 hover:text-white transition"
                aria-label="Đóng bảng Kairo Studio"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {isHeaderExpanded && (
            <div className="mt-3 space-y-2.5 border-t border-amber-400/15 pt-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="rounded-lg border border-emerald-400/25 bg-emerald-950/20 px-2.5 py-2">
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-300/80">
                    Quỹ Studio
                  </div>
                  <div className="mt-0.5 text-sm font-bold text-emerald-200 whitespace-normal break-words">
                    {formatKairoUsd(meta.fundsUsd)}
                  </div>
                  <div
                    className={`text-[10px] font-medium ${
                      meta.monthlyNetUsd >= 0 ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    Thu/Chi tháng: {formatKairoUsd(meta.monthlyNetUsd, true)}
                  </div>
                </div>

                <div className="rounded-lg border border-amber-400/25 bg-amber-950/20 px-2.5 py-2">
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-300/80">
                    Danh tiếng & Fan
                  </div>
                  <div className="mt-0.5 text-sm font-bold text-amber-200">
                    ⭐ {meta.fame.toLocaleString('en-US')} · {formatKairoCompactNumber(meta.fans)} fan
                  </div>
                  <div className="text-[10px] text-amber-200/75">
                    Hall of Fame: {hallOfFameCount} tác phẩm
                  </div>
                </div>

                <div className="rounded-lg border border-sky-400/25 bg-sky-950/20 px-2.5 py-2">
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-sky-300/80">
                    Trụ sở & Quy mô
                  </div>
                  <div className="mt-0.5 text-xs font-bold text-sky-100 whitespace-normal break-words">
                    {meta.hqScaleLabel}
                  </div>
                  <div className="text-[10px] text-slate-300 whitespace-normal break-words">
                    {meta.headquarters}
                  </div>
                </div>

                <div className="rounded-lg border border-violet-400/25 bg-violet-950/20 px-2.5 py-2">
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-violet-300/80">
                    Nghiên cứu & Nhân sự
                  </div>
                  <div className="mt-0.5 text-sm font-bold text-violet-200">
                    {meta.researchPoints} RP · {meta.staffAndPartners.length} người
                  </div>
                  <div className="text-[10px] text-slate-300">
                    Quỹ lương: {formatKairoUsd(totalPayrollUsd)}/tháng
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-slate-700/60 bg-slate-900/60 px-3 py-2 text-[11px] text-slate-300 space-y-1">
                <div className="whitespace-normal break-words">
                  <span className="font-semibold text-amber-200">Xu hướng thị trường 2026: </span>
                  {meta.currentTrend}
                </div>
                <div className="whitespace-normal break-words">
                  <span className="font-semibold text-sky-200">Mục tiêu hiện tại: </span>
                  {meta.currentGoal}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 3 MAIN TABS */}
        <div className="grid grid-cols-3 border-b border-slate-800 bg-[#101522] px-2 pt-2 gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTab('studio')}
            className={`flex items-center justify-center gap-1.5 rounded-t-lg px-2 py-2.5 text-xs font-bold transition border-b-2 ${
              activeTab === 'studio'
                ? 'border-amber-400 bg-amber-500/15 text-amber-100'
                : 'border-transparent text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
            }`}
          >
            <Film className="h-3.5 w-3.5 shrink-0" />
            <span className="whitespace-normal text-center leading-tight">
              Studio, Thiết Bị & Dự Án
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('staff')}
            className={`flex items-center justify-center gap-1.5 rounded-t-lg px-2 py-2.5 text-xs font-bold transition border-b-2 ${
              activeTab === 'staff'
                ? 'border-sky-400 bg-sky-500/15 text-sky-100'
                : 'border-transparent text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
            }`}
          >
            <Users className="h-3.5 w-3.5 shrink-0" />
            <span className="whitespace-normal text-center leading-tight">
              Nhân Sự & Đối Tác ({meta.staffAndPartners.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('works')}
            className={`flex items-center justify-center gap-1.5 rounded-t-lg px-2 py-2.5 text-xs font-bold transition border-b-2 ${
              activeTab === 'works'
                ? 'border-emerald-400 bg-emerald-500/15 text-emerald-100'
                : 'border-transparent text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
            }`}
          >
            <PixelTrophy size={15} />
            <span className="whitespace-normal text-center leading-tight">
              Tác Phẩm, Doanh Thu & BXH
            </span>
          </button>
        </div>

        {/* BODY CONTENT */}
        <div className="flex-1 overflow-y-auto px-3.5 py-3.5 sm:px-5 sm:py-4 space-y-4">
          {/* TAB 1: STUDIO, THIẾT BỊ & DỰ ÁN */}
          {activeTab === 'studio' && (
            <>
              {/* Active Project & 4 Creative Stat Bars */}
              <div className="rounded-xl border border-amber-400/30 bg-gradient-to-br from-[#171c2b] to-[#111622] p-3.5 sm:p-4 space-y-3.5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                      <Sparkles className="h-3.5 w-3.5" />
                      Dự Án Đang Sản Xuất
                    </div>
                    {activeProject ? (
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <h3 className="text-base sm:text-lg font-extrabold text-white whitespace-normal break-words">
                          {activeProject.title}
                        </h3>
                        {activeProjectCombo && (
                          <span
                            title={activeProjectCombo.effectHint}
                            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-bold tracking-tight ${COMBO_TIER_STYLE[activeProjectCombo.tier]}`}
                          >
                            {activeProjectCombo.badgeText}
                          </span>
                        )}
                      </div>
                    ) : (
                      <h3 className="mt-1 text-sm font-semibold text-slate-300">
                        Chưa khởi động dự án nào — Hãy nghiên cứu ý tưởng hoặc mở dự án mới!
                      </h3>
                    )}
                  </div>

                  {activeProject && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-md border border-slate-600/70 bg-slate-800/80 px-2 py-0.5 text-[11px] font-semibold text-slate-200">
                        {activeProject.medium}
                      </span>
                      <span className="rounded-md border border-violet-400/40 bg-violet-500/15 px-2 py-0.5 text-[11px] font-semibold text-violet-200">
                        {activeProject.phase}
                      </span>
                    </div>
                  )}
                </div>

                {activeProject ? (
                  <>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-300">
                      <span>
                        <strong className="text-slate-100">Phối hợp:</strong>{' '}
                        {activeProject.genre} + {activeProject.theme}
                      </span>
                      {activeProject.platformOrPublisher && (
                        <span>
                          <strong className="text-slate-100">Nền tảng / NXB:</strong>{' '}
                          {activeProject.platformOrPublisher}
                        </span>
                      )}
                    </div>

                    {/* Progress bar */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-slate-300">Tiến độ hoàn thiện</span>
                        <span className="text-amber-300">{activeProject.progressPct}%</span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-amber-500 via-orange-400 to-emerald-400 transition-all duration-300"
                          style={{ width: `${Math.min(100, Math.max(0, activeProject.progressPct))}%` }}
                        />
                      </div>
                    </div>

                    {/* 4 Kairosoft Creative Stat Bars with Pixel Art Icons */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                      {[
                        {
                          label: 'Nét vẽ / Đồ họa',
                          value: activeProject.stats.artGraphics,
                          barClass: 'from-pink-500 to-rose-400',
                          textClass: 'text-rose-200',
                          icon: <PixelArtPen size={18} />,
                        },
                        {
                          label: 'Kịch bản / Cốt truyện',
                          value: activeProject.stats.storyScript,
                          barClass: 'from-sky-500 to-cyan-400',
                          textClass: 'text-sky-200',
                          icon: <PixelScript size={18} />,
                        },
                        {
                          label: 'Âm thanh / Nhịp điệu',
                          value: activeProject.stats.soundRhythm,
                          barClass: 'from-violet-500 to-purple-400',
                          textClass: 'text-violet-200',
                          icon: <PixelMusicNote size={18} />,
                        },
                        {
                          label: 'Độ sáng tạo',
                          value: activeProject.stats.creativity,
                          barClass: 'from-amber-500 to-yellow-400',
                          textClass: 'text-amber-200',
                          icon: <PixelFireIdea size={18} />,
                        },
                      ].map((stat) => {
                        const pct = Math.min(
                          100,
                          Math.round((stat.value / maxProjectStat) * 100),
                        );
                        return (
                          <div
                            key={stat.label}
                            className="rounded-lg border border-slate-700/70 bg-slate-900/70 px-3 py-2 space-y-1.5"
                          >
                            <div className="flex items-center justify-between text-xs">
                              <span className="inline-flex items-center gap-2 font-semibold text-slate-200">
                                {stat.icon}
                                {stat.label}
                              </span>
                              <span className={`font-extrabold ${stat.textClass}`}>
                                {stat.value}
                              </span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                              <div
                                className={`h-full rounded-full bg-gradient-to-r ${stat.barClass}`}
                                style={{ width: `${Math.max(4, pct)}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {activeProject.note && (
                      <p className="text-xs text-slate-300 whitespace-normal break-words">
                        <strong className="text-amber-200">Ghi chú tiến độ:</strong>{' '}
                        {activeProject.note}
                      </p>
                    )}
                  </>
                ) : (
                  <p className="text-xs text-slate-400 whitespace-normal break-words">
                    Gợi ý: Đi hiệu sách, mua game/light novel nghiên cứu nguồn cảm hứng hoặc tổ chức họp lên ý tưởng Thể loại + Chủ đề để khởi chạy dự án đầu tiên.
                  </p>
                )}

                {onInjectAction && (
                  <div className="flex flex-wrap gap-2 pt-1 border-t border-slate-800/80">
                    <button
                      type="button"
                      onClick={() =>
                        triggerAction(
                          `Ra ngoài nghiên cứu nguồn cảm hứng thực tế (ghé hiệu sách, xem phim hoặc chơi thử tác phẩm đối thủ) để mở khóa chủ đề mới và kiếm điểm nghiên cứu cho ${meta.studioName}.`,
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-amber-100 hover:bg-amber-500/20 transition"
                    >
                      <Lightbulb className="h-3.5 w-3.5" />
                      Nghiên cứu ý tưởng mới
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        triggerAction(
                          `Kiểm tra quỹ ${formatKairoUsd(meta.fundsUsd)} và tìm mua nâng cấp máy móc / bàn vẽ / cơ sở vật chất cho ${meta.studioName}.`,
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/35 bg-sky-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-sky-100 hover:bg-sky-500/20 transition"
                    >
                      <Wrench className="h-3.5 w-3.5" />
                      Nâng cấp thiết bị
                    </button>
                    {activeProject ? (
                      <button
                        type="button"
                        onClick={() =>
                          triggerAction(
                            `Tập trung toàn đội đẩy mạnh giai đoạn sản xuất tiếp theo cho dự án "${activeProject.title}" (tăng tiến độ và 4 chỉ số sáng tạo).`,
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/35 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-100 hover:bg-emerald-500/20 transition"
                      >
                        <Flame className="h-3.5 w-3.5" />
                        Chạy tiến độ dự án
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          triggerAction(
                            `Lập kế hoạch khởi động dự án mới cho ${meta.studioName}: chọn phối hợp Thể loại + Chủ đề độc đáo nhất từ kho ý tưởng hiện có.`,
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/35 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-100 hover:bg-emerald-500/20 transition"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        Khởi động dự án mới
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Equipment & Facility Upgrades */}
              <div className="rounded-xl border border-sky-400/25 bg-[#121826] p-3.5 sm:p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-200">
                    <PixelConsole size={18} />
                    Máy Móc & Cơ Sở Vật Chất Studio ({meta.equipment.length})
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {meta.hqScaleLabel}
                  </span>
                </div>

                {meta.equipment.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {meta.equipment.map((eq, idx) => (
                      <div
                        key={`${eq.name}_${idx}`}
                        className="rounded-lg border border-slate-700/70 bg-slate-900/75 p-3 space-y-1.5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-1.5">
                          <div className="flex items-center gap-2 min-w-0 flex-1">
                            {/vẽ|bút|wacom|đồ\s*họa/i.test(`${eq.name} ${eq.category}`) ? (
                              <PixelArtPen size={16} />
                            ) : /thu\s*âm|loa|tai\s*nghe|âm\s*thanh/i.test(`${eq.name} ${eq.category}`) ? (
                              <PixelMusicNote size={16} />
                            ) : /sách|kệ|tài\s*liệu|manga/i.test(`${eq.name} ${eq.category}`) ? (
                              <PixelMangaBook size={16} />
                            ) : (
                              <PixelConsole size={16} />
                            )}
                            <div className="text-xs font-bold text-slate-100 whitespace-normal break-words">
                              {eq.name}
                            </div>
                          </div>
                          <span className="shrink-0 rounded border border-sky-400/40 bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-bold text-sky-200">
                            {eq.tier}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {eq.category}
                          {eq.status ? ` · ${eq.status}` : ''}
                        </div>
                        <div className="text-[11px] text-emerald-300 whitespace-normal break-words leading-relaxed">
                          {eq.bonus}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">
                    Chưa có danh sách máy móc cụ thể.
                  </p>
                )}
              </div>

              {/* Unlocked Ideas, Themes & Research */}
              <div className="rounded-xl border border-violet-400/25 bg-[#121826] p-3.5 sm:p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-200">
                    <PixelMangaBook size={18} />
                    Kho Ý Tưởng, Chủ Đề & Tư Liệu Đã Mở Khóa ({meta.unlockedIdeas.length})
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded border border-amber-400/45 bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold text-amber-200">
                    <PixelFireIdea size={14} />
                    Điểm Nghiên cứu: {meta.researchPoints} RP
                  </span>
                </div>

                {meta.unlockedIdeas.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {meta.unlockedIdeas.map((idea, idx) => (
                      <div
                        key={`${idea.name}_${idx}`}
                        className="rounded-lg border border-slate-700/70 bg-slate-900/70 px-3 py-2 flex flex-col gap-1"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-100 whitespace-normal break-words">
                            {idea.kind === 'Tư liệu nghiên cứu' ? (
                              <PixelMangaBook size={15} />
                            ) : idea.kind === 'Thể loại' ? (
                              <PixelScript size={15} />
                            ) : (
                              <PixelFireIdea size={15} />
                            )}
                            {idea.name}
                          </span>
                          <span
                            className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${
                              IDEA_KIND_STYLE[idea.kind] || IDEA_KIND_STYLE['Chủ đề']
                            }`}
                          >
                            {idea.kind}
                            {idea.level && idea.level > 1 ? ` · Lv.${idea.level}` : ''}
                          </span>
                        </div>
                        {idea.source && (
                          <div className="text-[11px] text-slate-400 whitespace-normal break-words">
                            Nguồn cảm hứng: {idea.source}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">
                    Chưa mở khóa chủ đề mới nào. Hãy đi hiệu sách, xem phim hoặc chơi game nghiên cứu!
                  </p>
                )}

                {meta.summaryEquipmentIdeas && (
                  <div className="rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-[11px] text-slate-300 whitespace-normal break-words">
                    <span className="font-semibold text-amber-200">Tóm tắt HUD lượt này: </span>
                    {meta.summaryEquipmentIdeas}
                  </div>
                )}
              </div>
            </>
          )}

          {/* TAB 2: NHÂN SỰ & ĐỐI TÁC */}
          {activeTab === 'staff' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-400/25 bg-[#121826] px-3.5 py-2.5">
                <div className="text-xs text-slate-200">
                  <strong className="text-sky-200">Tổng nhân sự & đối tác đã gặp:</strong>{' '}
                  {meta.staffAndPartners.length} người ·{' '}
                  <strong className="text-amber-200">Tổng quỹ lương tháng:</strong>{' '}
                  {formatKairoUsd(totalPayrollUsd)}
                </div>
                {onInjectAction && (
                  <button
                    type="button"
                    onClick={() =>
                      triggerAction(
                        `Tổ chức một buổi liên hoan ăn uống hoặc tặng thưởng nóng cho các thành viên ${meta.studioName} để hồi phục Thể lực và kích hoạt Cảm hứng (Aura).`,
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-100 hover:bg-emerald-500/25 transition"
                  >
                    <Zap className="h-3.5 w-3.5" />
                    Liên hoan hồi Thể lực
                  </button>
                )}
              </div>

              {meta.staffAndPartners.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {meta.staffAndPartners.map((member, idx) => {
                    const stamina = Math.max(0, Math.min(100, member.staminaPct));
                    const isLowStamina = stamina < 35;
                    const isAura = /bùng\s*nổ|aura/i.test(member.inspirationStatus);
                    const staminaBarColor =
                      stamina >= 70
                        ? 'from-emerald-500 to-teal-400'
                        : stamina >= 35
                          ? 'from-amber-500 to-yellow-400'
                          : 'from-rose-600 to-red-400';

                    return (
                      <div
                        key={`${member.name}_${idx}`}
                        className={`rounded-xl border p-3.5 space-y-2.5 ${
                          isAura
                            ? 'border-amber-400/55 bg-gradient-to-br from-amber-950/30 via-[#151a2a] to-[#121724]'
                            : 'border-slate-700/75 bg-[#121826]'
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="flex items-start gap-2.5 min-w-0 flex-1">
                            <KairoCharacterPixelAvatar
                              name={member.name}
                              role={member.role}
                              size={40}
                              className="rounded-lg border border-amber-400/40 overflow-hidden shadow-sm"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="text-sm font-bold text-white whitespace-normal break-words">
                                {member.name}
                              </div>
                              <div className="text-xs text-sky-200 whitespace-normal break-words">
                                {member.role}
                              </div>
                            </div>
                          </div>
                          <span
                            className={`shrink-0 rounded border px-2 py-0.5 text-[10px] font-bold ${
                              STAFF_KIND_STYLE[member.kind] ||
                              STAFF_KIND_STYLE['Nhân sự nội bộ']
                            }`}
                          >
                            {member.kind}
                          </span>
                        </div>

                        <div className="text-xs text-slate-300 whitespace-normal break-words">
                          <span className="font-semibold text-slate-200">Kỹ năng: </span>
                          {member.skillSummary}
                        </div>

                        {/* Stamina bar */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-semibold text-slate-300">
                              Thể lực (Stamina)
                              {isLowStamina && (
                                <span className="ml-1.5 text-rose-300 font-bold">
                                  ⚠ Nguy cơ kiệt sức
                                </span>
                              )}
                            </span>
                            <span
                              className={`font-bold ${
                                isLowStamina ? 'text-rose-300' : 'text-emerald-200'
                              }`}
                            >
                              {stamina}%
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                            <div
                              className={`h-full rounded-full bg-gradient-to-r ${staminaBarColor}`}
                              style={{ width: `${stamina}%` }}
                            />
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-800/80 text-[11px]">
                          <span
                            className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-bold ${
                              isAura
                                ? 'border border-amber-400/60 bg-amber-500/20 text-amber-200'
                                : 'border border-slate-700 bg-slate-800/80 text-slate-200'
                            }`}
                          >
                            <Sparkles className="h-3 w-3" />
                            {member.inspirationStatus}
                          </span>

                          <div className="flex flex-wrap items-center gap-2 text-slate-300">
                            {member.monthlySalaryUsd > 0 && (
                              <span className="font-semibold text-amber-200">
                                {formatKairoUsd(member.monthlySalaryUsd)}/tháng
                              </span>
                            )}
                            {typeof member.affinity === 'number' && (
                              <span className="text-emerald-300">
                                Thân thiết: {member.affinity}
                              </span>
                            )}
                          </div>
                        </div>

                        {member.note && (
                          <p className="text-[11px] text-slate-400 whitespace-normal break-words leading-relaxed">
                            {member.note}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-xl border border-slate-800 bg-[#121826] p-5 text-center text-xs text-slate-400">
                  Chưa có hồ sơ nhân sự hay đối tác nào ngoài người sáng lập. Hãy đi tuyển dụng, gặp biên tập viên hoặc hợp tác họa sĩ/Seiyuu!
                </div>
              )}

              {/* Iconic Kairosoft Recurring Characters Roster Showcase */}
              <div className="rounded-xl border border-amber-400/25 bg-[#121826] p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-200">
                    <Kairobot size={20} className="rounded border border-amber-400/40" />
                    Dàn Nhân Vật Kinh Điển Kairosoft (Giám Khảo · Nhà Đầu Tư · Siêu Nhân Sự)
                  </div>
                  <span className="text-[10.5px] text-slate-400">
                    Gặp qua sự kiện / Lễ Trao Giải / Chiêu mộ hạng S
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {KAIRO_ICONIC_CHARACTERS.map((char) => {
                    const isMet = meta.staffAndPartners.some(
                      (s) => detectKairoIconicCharacterId(s.name, s.role) === char.id,
                    );
                    return (
                      <div
                        key={char.id}
                        className={`flex items-start gap-2.5 rounded-lg border p-2.5 ${
                          isMet
                            ? 'border-emerald-400/45 bg-emerald-950/20'
                            : 'border-slate-800 bg-slate-900/65'
                        }`}
                      >
                        {renderKairoIconicAvatarById(
                          char.id,
                          38,
                          'rounded-md border border-slate-700 overflow-hidden',
                        )}
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex flex-wrap items-center justify-between gap-1">
                            <span className="text-xs font-bold text-slate-100 whitespace-normal break-words">
                              {char.name}
                            </span>
                            <span
                              className={`rounded px-1.5 py-0.5 text-[9.5px] font-bold ${
                                isMet
                                  ? 'border border-emerald-400/45 bg-emerald-500/20 text-emerald-200'
                                  : 'border border-slate-700 bg-slate-800 text-slate-400'
                              }`}
                            >
                              {isMet ? 'Đã gặp' : 'Chưa gặp'}
                            </span>
                          </div>
                          <div className="text-[10.5px] font-medium text-amber-200/90 whitespace-normal break-words">
                            {char.title}
                          </div>
                          <div className="text-[10px] text-slate-400 whitespace-normal break-words leading-snug">
                            {char.specialty}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: TÁC PHẨM, DOANH THU & BXH */}
          {activeTab === 'works' && (
            <div className="space-y-4">
              {/* Monthly P&L & Awards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="rounded-xl border border-emerald-400/25 bg-[#121826] p-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-emerald-300">
                    <DollarSign className="h-3.5 w-3.5" />
                    Quỹ Hiện Tại
                  </div>
                  <div className="mt-1 text-base font-extrabold text-emerald-200">
                    {formatKairoUsd(meta.fundsUsd)}
                  </div>
                  <div
                    className={`mt-0.5 text-[11px] font-semibold ${
                      meta.monthlyNetUsd >= 0 ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    Thu/Chi tháng: {formatKairoUsd(meta.monthlyNetUsd, true)}
                  </div>
                </div>

                <div className="rounded-xl border border-sky-400/25 bg-[#121826] p-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-sky-300">
                    <TrendingUp className="h-3.5 w-3.5" />
                    Dòng Tiền Tháng
                  </div>
                  <div className="mt-1 text-xs text-emerald-200">
                    Thu dự kiến: <strong>+{formatKairoUsd(meta.monthlyIncomeUsd)}</strong>
                  </div>
                  <div className="mt-0.5 text-xs text-rose-300">
                    Chi cố định: <strong>-{formatKairoUsd(meta.monthlyExpenseUsd)}</strong>
                  </div>
                </div>

                <div className="rounded-xl border border-amber-400/25 bg-[#121826] p-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-amber-300">
                    <PixelTrophy size={16} />
                    Giải Thưởng & Hall of Fame
                  </div>
                  <div className="mt-1 text-sm font-bold text-amber-200">
                    {hallOfFameCount} Hall of Fame · {meta.awardsWon.length} Giải thưởng
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400 whitespace-normal break-words">
                    {meta.awardsWon.length > 0
                      ? meta.awardsWon.join(' · ')
                      : 'Hướng tới Lễ Trao Giải Cuối Năm Tháng 12'}
                  </div>
                </div>
              </div>

              {/* Released Works History */}
              <div className="rounded-xl border border-amber-400/25 bg-[#121826] p-3.5 sm:p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-200">
                    <PixelTrophy size={18} />
                    Lịch Sử Tác Phẩm Đã Phát Hành ({meta.releasedWorks.length})
                  </div>
                  <span className="text-[11px] text-slate-400">
                    ≥ 32/40 = Hall of Fame
                  </span>
                </div>

                {meta.releasedWorks.length > 0 ? (
                  <div className="space-y-2.5">
                    {meta.releasedWorks.map((work, idx) => {
                      const isHof = work.hallOfFame || work.totalScore >= 32;
                      return (
                        <div
                          key={`${work.title}_${idx}`}
                          className={`rounded-xl border p-3 space-y-2 ${
                            isHof
                              ? 'border-amber-400/55 bg-gradient-to-r from-amber-950/30 via-[#161b2a] to-[#121724]'
                              : 'border-slate-700/75 bg-slate-900/75'
                          }`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                {/game/i.test(work.medium) ? (
                                  <PixelConsole size={16} />
                                ) : /manga|truyện|novel/i.test(work.medium) ? (
                                  <PixelMangaBook size={16} />
                                ) : (
                                  <PixelScript size={16} />
                                )}
                                <span className="text-sm font-extrabold text-white whitespace-normal break-words">
                                  {work.title}
                                </span>
                                <span className="rounded border border-slate-600 bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold text-slate-200">
                                  {work.medium}
                                </span>
                                {isHof && (
                                  <span className="inline-flex items-center gap-1 rounded border border-amber-400/60 bg-amber-500/20 px-2 py-0.5 text-[10px] font-extrabold text-amber-200">
                                    <PixelTrophy size={13} />
                                    HALL OF FAME
                                  </span>
                                )}
                              </div>
                              <div className="mt-0.5 text-[11px] text-slate-400 whitespace-normal break-words">
                                {work.genreTheme ? `${work.genreTheme} · ` : ''}
                                Phát hành: {work.releaseTime}
                              </div>
                            </div>

                            <div className="text-right shrink-0">
                              <div
                                className={`text-base font-black ${
                                  isHof ? 'text-amber-300' : 'text-sky-200'
                                }`}
                              >
                                {work.totalScore}/40
                              </div>
                              {work.criticScores && work.criticScores.length > 0 && (
                                <div className="text-[10px] text-slate-400">
                                  [{work.criticScores.join(' · ')}]
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                            <span className="text-emerald-300 font-semibold">
                              Doanh thu: {formatKairoUsd(work.revenueUsd)}
                            </span>
                            <span className="text-slate-300">
                              Tiêu thụ: {work.salesOrViews}
                            </span>
                          </div>

                          {work.adaptations && (
                            <div className="text-[11px] text-violet-200 whitespace-normal break-words">
                              <strong>Chuyển thể & Bản quyền:</strong> {work.adaptations}
                            </div>
                          )}
                          {work.awards && (
                            <div className="text-[11px] text-amber-200 whitespace-normal break-words">
                              <strong>Giải thưởng:</strong> {work.awards}
                            </div>
                          )}
                          {work.criticHighlight && (
                            <div className="text-[11px] italic text-slate-300 whitespace-normal break-words">
                              “{work.criticHighlight}”
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">
                    Chưa có tác phẩm nào phát hành. Hoàn thành dự án đầu tay để nhận điểm chấm từ 4 nhà phê bình (thang 40) và mở doanh thu bản quyền!
                  </p>
                )}
              </div>

              {/* Market Rankings */}
              <div className="rounded-xl border border-emerald-400/25 bg-[#121826] p-3.5 sm:p-4 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-200">
                  <BarChart3 className="h-4 w-4 text-emerald-300" />
                  Bảng Xếp Hạng Thị Trường & Đối Thủ Cạnh Tranh
                </div>

                <div className="space-y-1.5">
                  {meta.marketRankings.map((row, idx) => (
                    <div
                      key={`${row.studioOrWork}_${idx}`}
                      className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs ${
                        row.isPlayer
                          ? 'border-amber-400/55 bg-amber-500/15 text-amber-100'
                          : 'border-slate-800 bg-slate-900/70 text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <span
                          className={`inline-flex h-6 min-w-[2rem] items-center justify-center rounded font-extrabold text-[11px] ${
                            row.rank <= 3
                              ? 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
                              : row.isPlayer
                                ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40'
                                : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          #{row.rank}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="font-bold whitespace-normal break-words">
                            {row.studioOrWork}
                            {row.isPlayer ? ' (Studio của bạn)' : ''}
                          </div>
                          {row.regionOrCategory && (
                            <div className="text-[11px] text-slate-400 whitespace-normal break-words">
                              {row.regionOrCategory}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="text-[11px] font-semibold text-emerald-300 whitespace-normal break-words">
                        {row.metric}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-[#0b0f18] px-4 py-2.5 text-[11px] text-slate-400">
          <div>
            {isLiveStream
              ? 'Đang đồng bộ trực tiếp từ lượt đang phát...'
              : sourcePageIndex !== null
                ? `Đồng bộ trực tiếp từ Trang ${sourcePageIndex + 1} (Đang xem Trang ${currentPageIndex + 1})`
                : `Trang ${currentPageIndex + 1} · Kairo Studio MVU`}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}
