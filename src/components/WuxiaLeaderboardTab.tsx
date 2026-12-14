import { useMemo, useState } from 'react';
import {
  Award,
  Check,
  ChevronDown,
  Coins,
  Crown,
  Flame,
  Lock,
  Send,
  Shield,
  Skull,
  Sparkles,
  Swords,
  Trophy,
  Users,
} from 'lucide-react';
import type { MvuSnapshot } from '../types/ark';
import type { MvuTitleTier } from '../utils/mvuState';
import {
  buildWuxiaLeaderboards,
  WUXIA_25_REALMS,
  WUXIA_SECT_BOARDS,
  type WuxiaBoardId,
  type WuxiaLeaderboardEntry,
  type WuxiaUnlockedTitle,
} from '../data/wuxiaLeaderboardData';

type LeaderboardSubTab = WuxiaBoardId | 'titles';

interface WuxiaLeaderboardTabProps {
  snapshot: MvuSnapshot | null;
  mcName: string;
  activeTitle: string;
  onEquipTitle?: (title: string, tier: MvuTitleTier) => void;
  onUnequipTitle?: () => void;
  onInjectAction: (prompt: string) => void;
}

const SUB_TABS: Array<{
  id: LeaderboardSubTab;
  label: string;
  icon: typeof Trophy;
}> = [
  { id: 'sect', label: 'Môn Phái', icon: Users },
  { id: 'rising', label: 'Tân Tinh (25)', icon: Flame },
  { id: 'grandmaster', label: 'Thiên Hạ (15)', icon: Crown },
  { id: 'righteous', label: 'Hiệp Nghĩa', icon: Shield },
  { id: 'infamy', label: 'Ác Nhân', icon: Skull },
  { id: 'wealth', label: 'Phú Hộ · Thần Binh', icon: Coins },
  { id: 'titles', label: 'Danh Hiệu', icon: Award },
];

function getRankNumberClass(rank: number): string {
  if (rank === 1) return 'text-amber-300 font-bold';
  if (rank === 2) return 'text-slate-200 font-bold';
  if (rank === 3) return 'text-orange-300 font-bold';
  return 'text-slate-400 font-semibold';
}

function getTitleTierVisual(tier: MvuTitleTier): {
  text: string;
  surface: string;
  label: string;
} {
  if (tier === 'than_thoai') {
    return {
      text: 'text-amber-200',
      surface: 'border-amber-400/38 bg-amber-500/14',
      label: 'Thần Thoại',
    };
  }
  if (tier === 'ma_dau') {
    return {
      text: 'text-rose-200',
      surface: 'border-rose-400/38 bg-rose-500/12',
      label: 'Huyết Lệnh Ma Đầu',
    };
  }
  if (tier === 'tuyet_the') {
    return {
      text: 'text-violet-200',
      surface: 'border-violet-400/35 bg-violet-500/12',
      label: 'Tuyệt Thế',
    };
  }
  if (tier === 'cao_thu') {
    return {
      text: 'text-sky-200',
      surface: 'border-sky-400/32 bg-sky-500/10',
      label: 'Cao Thủ',
    };
  }
  return {
    text: 'text-slate-200',
    surface: 'border-white/[0.10] bg-white/[0.04]',
    label: 'Tân Tú',
  };
}

export function WuxiaLeaderboardTab({
  snapshot,
  mcName,
  activeTitle,
  onEquipTitle,
  onUnequipTitle,
  onInjectAction,
}: WuxiaLeaderboardTabProps) {
  const [subTab, setSubTab] = useState<LeaderboardSubTab>('rising');
  const [selectedSectId, setSelectedSectId] = useState<string | null>(null);
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);

  const boardData = useMemo(
    () => buildWuxiaLeaderboards(snapshot, mcName, selectedSectId),
    [snapshot, mcName, selectedSectId],
  );

  const {
    summary,
    activeSect,
    sectEntries,
    risingEntries,
    grandmasterEntries,
    righteousEntries,
    infamyEntries,
    wealthEntries,
    titles,
  } = boardData;

  const unlockedTitleCount = useMemo(
    () => titles.filter((t) => t.unlocked).length,
    [titles],
  );

  const currentBoardTitle: WuxiaUnlockedTitle | null = useMemo(() => {
    if (subTab === 'titles') return null;
    return titles.find((t) => t.boardId === subTab) || null;
  }, [subTab, titles]);

  const activeEntries: WuxiaLeaderboardEntry[] = useMemo(() => {
    switch (subTab) {
      case 'sect':
        return sectEntries;
      case 'rising':
        return risingEntries;
      case 'grandmaster':
        return grandmasterEntries;
      case 'righteous':
        return righteousEntries;
      case 'infamy':
        return infamyEntries;
      case 'wealth':
        return wealthEntries;
      default:
        return [];
    }
  }, [
    subTab,
    sectEntries,
    risingEntries,
    grandmasterEntries,
    righteousEntries,
    infamyEntries,
    wealthEntries,
  ]);

  const normalizedActiveTitle = (activeTitle || '').trim().toLowerCase();

  const buildRowActionPrompt = (
    entry: WuxiaLeaderboardEntry,
    board: WuxiaBoardId,
  ): { label: string; prompt: string } => {
    if (board === 'infamy') {
      return {
        label: 'Truy tung Huyết Lệnh',
        prompt: `${summary.mcName} dò hỏi tin tức và dấu vết của trọng phạm ${entry.name} (Hạng ${entry.rank} Ác Nhân Bảng · ${entry.bountyLabel || entry.metricLabel}) tại các tửu lâu và nha môn gần nhất.`,
      };
    }
    if (board === 'wealth') {
      return {
        label: 'Dò tin thương hội / bảo vật',
        prompt: `${summary.mcName} nghe ngóng tin tức về ${entry.name} (${entry.innerArt}) trên Phú Hộ & Thần Binh Bảng để tìm cơ hội giao dịch hoặc dò manh mối bảo vật.`,
      };
    }
    if (board === 'grandmaster' || board === 'righteous') {
      return {
        label: 'Bái phỏng thỉnh giáo',
        prompt: `${summary.mcName} tìm hiểu hành tung của tiền bối ${entry.name} (${entry.faction} · ${entry.realm}) với ý định bái phỏng thỉnh giáo võ học hoặc lĩnh hội tâm đắc giang hồ.`,
      };
    }
    return {
      label: 'Khiêu chiến luận võ',
      prompt: `${summary.mcName} gửi chiến thư hoặc tìm cơ hội luận võ tỷ thí công bằng với ${entry.name} (Hạng ${entry.rank} · ${entry.faction} · ${entry.realm}) để kiểm chứng thực lực và tranh đoạt thứ hạng trên Bảng Vàng.`,
    };
  };

  const boardSubtitle = useMemo(() => {
    switch (subTab) {
      case 'sect':
        return `Top 10 nội bộ ${activeSect.name} · ${activeSect.alignment}`;
      case 'rising':
        return 'Top 25 Kỳ Tài & Tân Tinh Võ Lâm xếp theo Cảnh Giới 25 Bậc và Tầng Nội Công';
      case 'grandmaster':
        return 'Top 15 Đại Tông Sư & Võ Lâm Minh Chủ đứng trên đỉnh phong võ học';
      case 'righteous':
        return 'Top 15 Đại Hiệp Chính Đạo xếp theo điểm Hiệp Nghĩa toàn giang hồ';
      case 'infamy':
        return 'Top 15 Ma Đầu & Trọng Phạm chịu Huyết Lệnh Truy Nã của Cẩm Y Vệ / Lục Phiến Môn';
      case 'wealth':
        return 'Top 15 Cự Phú Quan Ngân và chủ nhân các Thần Binh · Phong Vật Chí 3 Sao';
      case 'titles':
        return `Đã mở khóa ${unlockedTitleCount}/${titles.length} danh hiệu Bảng Vàng · Đeo để NPC nhận diện danh tiếng`;
    }
  }, [subTab, activeSect, unlockedTitleCount, titles.length]);

  return (
    <div className="space-y-3">
      {/* Compact MC Standing Overview */}
      <div className="rounded-2xl border border-amber-400/20 bg-gradient-to-br from-[#231911]/95 via-[#18120e]/95 to-[#120e0b] px-3.5 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-200">
              <Trophy className="h-3.5 w-3.5 shrink-0 text-amber-300" />
              <span className="truncate">{summary.mcName}</span>
              <span className="text-slate-500" aria-hidden="true">
                ·
              </span>
              <span className="truncate font-normal text-slate-300">
                {summary.factionName}
              </span>
            </div>
            <div className="mt-1 text-[11.5px] text-slate-300 tabular-nums">
              <span className="font-semibold text-amber-300">
                {summary.realmName}
              </span>{' '}
              <span className="text-slate-400">
                (Bậc {summary.realmLevel}/{WUXIA_25_REALMS.length})
              </span>
              <span className="mx-1.5 text-slate-600" aria-hidden="true">
                ·
              </span>
              <span>
                {summary.innerArtName} · Tầng {summary.innerLayer}
              </span>
              {summary.isJianghuInnerArt && (
                <span className="ml-1.5 text-[10.5px] font-medium text-amber-300/85">
                  (Nội Công Giang Hồ)
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSubTab('titles')}
            className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-amber-500/18 px-3 text-xs font-semibold text-amber-100 ring-1 ring-inset ring-amber-400/35 transition-colors hover:bg-amber-500/28 active:scale-[0.98]"
          >
            <Award className="h-3.5 w-3.5 shrink-0 text-amber-300" />
            <span>
              Danh hiệu ({unlockedTitleCount}/{titles.length})
            </span>
          </button>
        </div>

        {/* Dynamic rank summary row (clean unboxed metadata, tabular numbers) */}
        <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-white/[0.07] pt-2 text-[11px] text-slate-400 tabular-nums">
          <span>
            Môn Phái:{' '}
            <strong className="text-slate-200">
              {summary.isFactionlessOrHidden
                ? 'Vô Môn Phái'
                : summary.sectRank
                  ? `Hạng ${summary.sectRank}/10`
                  : 'Ngoài Top 10'}
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Tân Tinh:{' '}
            <strong className="text-amber-200">
              {summary.risingRank
                ? `Hạng ${summary.risingRank}/25`
                : summary.risingEligible
                  ? 'Ngoài Top 25'
                  : 'Chưa mở khóa'}
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Hiệp Nghĩa:{' '}
            <strong className="text-emerald-300">
              {summary.righteousPoints.toLocaleString('vi-VN')}
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Ác Danh:{' '}
            <strong className="text-rose-300">
              {summary.infamyPoints.toLocaleString('vi-VN')}
            </strong>
          </span>
        </div>
      </div>

      {/* Horizontal Sub-Board Navigation */}
      <div
        role="tablist"
        aria-label="Chọn bảng xếp hạng võ lâm"
        className="flex gap-1.5 overflow-x-auto pb-0.5"
      >
        {SUB_TABS.map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setSubTab(t.id);
                setExpandedRowId(null);
              }}
              className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-amber-500/22 text-amber-100 ring-1 ring-inset ring-amber-400/45'
                  : 'bg-white/[0.04] text-slate-300 ring-1 ring-inset ring-white/[0.08] hover:bg-white/[0.08] hover:text-white'
              }`}
            >
              <Icon
                className={`h-3.5 w-3.5 shrink-0 ${
                  active ? 'text-amber-300' : 'text-slate-400'
                }`}
              />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Board description + instant unlockable title banner for active board */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-400">{boardSubtitle}</p>
        {currentBoardTitle && currentBoardTitle.unlocked && onEquipTitle && (
          <button
            type="button"
            onClick={() =>
              normalizedActiveTitle ===
              currentBoardTitle.title.trim().toLowerCase()
                ? onUnequipTitle?.()
                : onEquipTitle(currentBoardTitle.title, currentBoardTitle.tier)
            }
            className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-[11px] font-semibold transition-colors ${
              normalizedActiveTitle ===
              currentBoardTitle.title.trim().toLowerCase()
                ? 'bg-emerald-500/18 text-emerald-200 ring-1 ring-inset ring-emerald-400/40'
                : 'bg-amber-500/20 text-amber-100 ring-1 ring-inset ring-amber-400/40 hover:bg-amber-500/30'
            }`}
          >
            {normalizedActiveTitle ===
            currentBoardTitle.title.trim().toLowerCase() ? (
              <>
                <Check className="h-3.5 w-3.5 shrink-0" />
                <span>Đang đeo: {currentBoardTitle.title}</span>
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                <span>Đeo: {currentBoardTitle.title}</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Sect Selector (only on Môn Phái Bảng) */}
      {subTab === 'sect' && (
        <div className="space-y-2 rounded-2xl border border-white/[0.08] bg-black/25 p-3">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="wuxia-sect-select"
              className="text-xs font-semibold text-slate-200"
            >
              Lọc Môn Phái / Thế Lực ({WUXIA_SECT_BOARDS.length})
            </label>
            {summary.matchedSectId &&
              activeSect.id !== summary.matchedSectId && (
                <button
                  type="button"
                  onClick={() => setSelectedSectId(summary.matchedSectId)}
                  className="text-[11px] font-semibold text-amber-300 hover:text-amber-200"
                >
                  Về phái của bạn
                </button>
              )}
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {WUXIA_SECT_BOARDS.map((sect) => {
              const isSelected = activeSect.id === sect.id;
              const isMcSect = summary.matchedSectId === sect.id;
              return (
                <button
                  key={sect.id}
                  type="button"
                  onClick={() => {
                    setSelectedSectId(sect.id);
                    setExpandedRowId(null);
                  }}
                  className={`inline-flex min-h-[36px] shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2.5 text-[11.5px] font-medium transition-colors ${
                    isSelected
                      ? 'bg-amber-500/24 text-amber-100 ring-1 ring-inset ring-amber-400/45'
                      : 'bg-white/[0.04] text-slate-300 hover:bg-white/[0.09] hover:text-white'
                  }`}
                >
                  <span>{sect.shortName}</span>
                  {isMcSect && (
                    <span className="text-[10px] font-bold text-amber-300">
                      ★
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <div className="text-[11px] leading-relaxed text-slate-400">
            Hạng 1–3 nhận danh hiệu{' '}
            <span className="text-amber-200/90">
              {activeSect.topTitles.join(' / ')}
            </span>
            ; Hạng 4–10 nhận{' '}
            <span className="text-slate-200">
              {activeSect.eliteTitle} / {activeSect.stewardTitle}
            </span>
            .
          </div>
        </div>
      )}

      {/* Promotion Gate Banner on Môn Phái & Tân Tinh Bảng */}
      {(subTab === 'sect' || subTab === 'rising') && (
        <div
          className={`rounded-xl border px-3 py-2 text-[11.5px] leading-relaxed ${
            summary.risingEligible
              ? 'border-emerald-400/25 bg-emerald-950/25 text-emerald-200/95'
              : 'border-amber-400/25 bg-amber-950/20 text-amber-100/90'
          }`}
        >
          {summary.risingEligibilityNote}
        </div>
      )}

      {/* Titles Vault View */}
      {subTab === 'titles' ? (
        <div className="space-y-2.5">
          {titles.map((t) => {
            const visual = getTitleTierVisual(t.tier);
            const isEquipped =
              normalizedActiveTitle === t.title.trim().toLowerCase();
            return (
              <div
                key={t.id}
                className={`rounded-2xl border p-3.5 transition-colors ${
                  isEquipped
                    ? 'border-amber-400/50 bg-amber-950/30'
                    : t.unlocked
                      ? visual.surface
                      : 'border-white/[0.06] bg-black/25 opacity-80'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      {t.unlocked ? (
                        <Award
                          className={`h-4 w-4 shrink-0 ${visual.text}`}
                        />
                      ) : (
                        <Lock className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                      )}
                      <span
                        className={`text-sm font-bold ${
                          t.unlocked ? visual.text : 'text-slate-400'
                        }`}
                      >
                        {t.title}
                      </span>
                    </div>
                    <div className="mt-1 text-[11px] text-slate-400">
                      <span>{t.boardLabel}</span>
                      <span className="mx-1.5" aria-hidden="true">
                        ·
                      </span>
                      <span className="tabular-nums text-slate-300">
                        {t.rankText}
                      </span>
                      <span className="mx-1.5" aria-hidden="true">
                        ·
                      </span>
                      <span>Cấp {visual.label}</span>
                    </div>
                    <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-300/90">
                      {t.unlocked ? t.npcReaction : `Điều kiện: ${t.requirement}`}
                    </p>
                  </div>

                  <div className="shrink-0 pt-0.5">
                    {t.unlocked ? (
                      onEquipTitle ? (
                        <button
                          type="button"
                          onClick={() =>
                            isEquipped
                              ? onUnequipTitle?.()
                              : onEquipTitle(t.title, t.tier)
                          }
                          className={`inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-xs font-semibold transition-colors active:scale-[0.98] ${
                            isEquipped
                              ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-inset ring-emerald-400/40 hover:bg-rose-500/20 hover:text-rose-200 hover:ring-rose-400/40'
                              : 'bg-amber-500/22 text-amber-100 ring-1 ring-inset ring-amber-400/45 hover:bg-amber-500/32'
                          }`}
                        >
                          {isEquipped ? (
                            <>
                              <Check className="h-3.5 w-3.5 shrink-0" />
                              <span>Đang đeo</span>
                            </>
                          ) : (
                            <span>Đeo Danh Hiệu</span>
                          )}
                        </button>
                      ) : null
                    ) : (
                      <span className="inline-flex min-h-[34px] items-center px-2 text-[11px] font-medium text-slate-500">
                        Chưa mở
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Ranked List View */
        <div className="divide-y divide-white/[0.07] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#14100d]/90">
          {activeEntries.map((entry) => {
            const expanded = expandedRowId === entry.id;
            const actionMeta = !entry.isMc
              ? buildRowActionPrompt(entry, subTab)
              : null;

            return (
              <div
                key={entry.id}
                className={
                  entry.isMc
                    ? 'bg-amber-500/12 ring-1 ring-inset ring-amber-400/35'
                    : ''
                }
              >
                <button
                  type="button"
                  onClick={() =>
                    setExpandedRowId(expanded ? null : entry.id)
                  }
                  className="flex min-h-[58px] w-full items-center gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-white/[0.03]"
                >
                  {/* Rank column */}
                  <div
                    className={`w-7 shrink-0 text-center text-sm tabular-nums ${getRankNumberClass(
                      entry.rank,
                    )}`}
                  >
                    #{entry.rank}
                  </div>

                  {/* Main info */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-1.5">
                      <span
                        className={`text-sm font-semibold ${
                          entry.isMc ? 'text-amber-200' : 'text-white'
                        }`}
                      >
                        {entry.name}
                      </span>
                      {entry.isMc && (
                        <span className="text-[11px] font-bold text-amber-300">
                          (Bạn)
                        </span>
                      )}
                      <span className="text-[11.5px] text-slate-400">
                        · {entry.faction}
                      </span>
                    </div>

                    <div className="mt-0.5 text-[11.5px] text-slate-300/90 tabular-nums">
                      <span
                        className={
                          subTab === 'infamy'
                            ? 'font-medium text-rose-300'
                            : subTab === 'righteous'
                              ? 'font-medium text-emerald-300'
                              : 'font-medium text-amber-200/90'
                        }
                      >
                        {entry.realm}
                      </span>
                      <span className="mx-1.5 text-slate-600" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-slate-300">
                        {subTab === 'wealth'
                          ? entry.innerArt
                          : `${entry.innerArt} (Tầng ${entry.innerLayer})`}
                      </span>
                    </div>

                    {entry.bountyLabel && (
                      <div className="mt-0.5 text-[11px] font-medium text-rose-300/90 tabular-nums">
                        {entry.bountyLabel}
                      </div>
                    )}
                    {subTab === 'sect' && entry.titleGranted && (
                      <div className="mt-0.5 text-[11px] text-amber-200/75">
                        Danh hiệu nội môn: {entry.titleGranted}
                      </div>
                    )}
                  </div>

                  {/* Right metric + disclosure */}
                  <div className="flex shrink-0 items-center gap-2">
                    <div className="hidden text-right text-[11px] font-medium text-slate-300 tabular-nums sm:block">
                      {subTab === 'righteous' ||
                      subTab === 'infamy' ||
                      subTab === 'wealth'
                        ? entry.metricLabel
                        : `Bậc ${entry.realmLevel}`}
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-150 ${
                        expanded ? 'rotate-180 text-slate-200' : ''
                      }`}
                    />
                  </div>
                </button>

                {expanded && (
                  <div className="border-t border-white/[0.06] bg-black/30 px-4 py-3 text-xs">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] text-slate-300 tabular-nums">
                      <span>{entry.metricLabel}</span>
                      {entry.titleGranted && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-amber-200">
                            Danh hiệu: {entry.titleGranted}
                          </span>
                        </>
                      )}
                    </div>
                    {entry.signatureNote && (
                      <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-400">
                        {entry.signatureNote}
                      </p>
                    )}

                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      {entry.isMc && entry.titleGranted && onEquipTitle ? (
                        <button
                          type="button"
                          onClick={() =>
                            onEquipTitle(
                              entry.titleGranted!,
                              subTab === 'infamy'
                                ? 'ma_dau'
                                : entry.rank <= 3
                                  ? 'than_thoai'
                                  : entry.rank <= 10
                                    ? 'tuyet_the'
                                    : 'cao_thu',
                            )
                          }
                          className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-amber-500/22 px-3 text-xs font-semibold text-amber-100 ring-1 ring-inset ring-amber-400/45 transition-colors hover:bg-amber-500/32"
                        >
                          <Award className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                          <span>Đeo danh hiệu này</span>
                        </button>
                      ) : actionMeta ? (
                        <button
                          type="button"
                          onClick={() => onInjectAction(actionMeta.prompt)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-amber-500/20 px-3 text-xs font-semibold text-amber-100 ring-1 ring-inset ring-amber-400/40 transition-colors hover:bg-amber-500/30"
                        >
                          {subTab === 'sect' || subTab === 'rising' ? (
                            <Swords className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                          ) : (
                            <Send className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                          )}
                          <span>{actionMeta.label}</span>
                        </button>
                      ) : null}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
