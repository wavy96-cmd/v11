import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Building2,
  Car,
  CheckCircle2,
  Coins,
  Crown,
  Gem,
  Heart,
  Landmark,
  MapPin,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Users,
  Wallet,
  Watch,
  X,
} from 'lucide-react';
import type {
  MvuSnapshot,
  MvuTycoonCashbackAssetCategory,
  MvuTycoonCashbackQuestItem,
  MvuTycoonCashbackRelationItem,
  TycoonCashbackProfile,
} from '../types/ark';
import {
  createDefaultTycoonCashbackMeta,
  formatCashbackCompactRmb,
  formatCashbackRmb,
  getTycoonCashbackBranchRules,
  parseCashbackMoneyRmb,
  resolveTycoonCashbackSystemType,
  syncTycoonCashbackSnapshotFromMeta,
} from '../utils/tycoonCashbackMvuHelper';
import { ResolvedAvatarImage } from './ResolvedAvatarImage';

interface TycoonCashbackMvuProps {
  snapshot: MvuSnapshot | null;
  profile?: Partial<TycoonCashbackProfile> | null;
  mcName: string;
  mcAvatarData?: string;
  storyDateLabel?: string;
  currentPageIndex: number;
  sourcePageIndex: number | null;
  isLiveStream?: boolean;
  onClose: () => void;
  onInjectAction?: (text: string) => void;
  onUpdateSnapshot?: (nextSnapshot: MvuSnapshot, notice?: string) => void;
}

type CashbackTabId = 'overview' | 'assets' | 'relations';

function getAssetCategoryMeta(category: MvuTycoonCashbackAssetCategory) {
  switch (category) {
    case 'real_estate':
      return { label: 'Bất động sản', Icon: Building2, color: 'text-amber-300' };
    case 'supercar':
      return { label: 'Siêu xe', Icon: Car, color: 'text-sky-300' };
    case 'equity':
      return { label: 'Cổ phần', Icon: TrendingUp, color: 'text-emerald-300' };
    case 'luxury':
      return { label: 'Hàng hiệu', Icon: Watch, color: 'text-violet-300' };
    default:
      return { label: 'Tài sản khác', Icon: Gem, color: 'text-slate-300' };
  }
}

function parsePointsFromReward(rewardText: string): number {
  const m = /(\d+)\s*(?:điểm|diem|pts|points)/i.exec(rewardText || '');
  if (!m) return 150;
  const n = Number(m[1]);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : 150;
}

function parseBonusCashFromReward(quest: MvuTycoonCashbackQuestItem): number {
  if (quest.cashbackMultiplier && quest.cashbackMultiplier > 1) {
    return Math.round(quest.targetAmount * quest.cashbackMultiplier);
  }
  const reward = quest.reward || '';
  const multMatch = /x(\d+(?:\.\d+)?)/i.exec(reward);
  if (multMatch) {
    const mult = Number(multMatch[1]);
    if (Number.isFinite(mult) && mult > 1) {
      return Math.round(quest.targetAmount * mult);
    }
  }
  const moneyMatch = /(?:¥|￥|\+)\s*([0-9][0-9,]*(?:\.\d+)?)\s*(ức|tỷ|ty|triệu|trieu|vạn|van|nghìn|nghin|k|m|b)?/i.exec(
    reward,
  );
  if (moneyMatch) {
    const parsed = parseCashbackMoneyRmb(
      `${moneyMatch[1]} ${moneyMatch[2] || ''}`,
      0,
    );
    if (parsed > 0) return parsed;
  }
  return 0;
}

export function TycoonCashbackMvu({
  snapshot,
  profile,
  mcName,
  mcAvatarData,
  storyDateLabel,
  currentPageIndex,
  sourcePageIndex,
  isLiveStream,
  onClose,
  onInjectAction,
  onUpdateSnapshot,
}: TycoonCashbackMvuProps) {
  const meta = useMemo(() => {
    if (snapshot?.tycoonCashback) return snapshot.tycoonCashback;
    return createDefaultTycoonCashbackMeta(
      profile,
      mcName,
      storyDateLabel,
    );
  }, [snapshot?.tycoonCashback, profile, mcName, storyDateLabel]);

  const resolvedSystemType = resolveTycoonCashbackSystemType({
    rawSystemType: meta.systemType,
    profile,
  });
  const branch = useMemo(
    () => getTycoonCashbackBranchRules(resolvedSystemType),
    [resolvedSystemType],
  );

  const [activeTab, setActiveTab] = useState<CashbackTabId>('overview');

  const pageTag = isLiveStream
    ? 'Đang stream'
    : sourcePageIndex !== null && sourcePageIndex >= 0
      ? sourcePageIndex === currentPageIndex
        ? `Trang ${currentPageIndex + 1}`
        : `Đồng bộ Trang ${sourcePageIndex + 1}`
      : `Trang ${currentPageIndex + 1}`;

  const pointsNext = Math.max(
    100,
    meta.systemPointsNext || meta.systemLevel * 1000,
  );
  const levelProgressPct = Math.min(
    100,
    Math.max(0, Math.round((meta.systemPoints / pointsNext) * 100)),
  );

  const openQuestCount = meta.activeQuests.filter(
    (q) => q.status === 'active' || q.status === 'completed',
  ).length;

  const relationships: MvuTycoonCashbackRelationItem[] = useMemo(() => {
    if (meta.relationships && meta.relationships.length > 0) {
      return meta.relationships;
    }
    if (snapshot?.relations && snapshot.relations.length > 0) {
      return snapshot.relations.map((r) => {
        const beautyMatch = /(\d{1,3})\s*\/\s*100/.exec(r.realm || '');
        const beautyScore = beautyMatch ? Number(beautyMatch[1]) : undefined;
        return {
          name: r.name,
          role: r.kind || 'Nhân mạch',
          ...(beautyScore && beautyScore > 0 ? { beautyScore } : {}),
          affinity:
            typeof r.affinity === 'number' && Number.isFinite(r.affinity)
              ? r.affinity
              : 50,
          ...(r.attitude ? { shockLevel: r.attitude } : {}),
          ...(r.statusNote ? { note: r.statusNote } : {}),
        };
      });
    }
    return [];
  }, [meta.relationships, snapshot?.relations]);

  const tabs: Array<{ id: CashbackTabId; label: string }> = [
    {
      id: 'overview',
      label: `Tài Chính & NV (${openQuestCount})`,
    },
    { id: 'assets', label: `Tài Sản (${meta.assets.length})` },
    { id: 'relations', label: `Mối Quan Hệ (${relationships.length})` },
  ];

  const handleClaimQuestReward = (quest: MvuTycoonCashbackQuestItem) => {
    const rewardCash = parseBonusCashFromReward(quest);
    const rewardPoints = parsePointsFromReward(quest.reward);

    if (onUpdateSnapshot) {
      let nextPoints = (meta.systemPoints || 0) + rewardPoints;
      let nextLevel = meta.systemLevel || 1;
      let nextThreshold = Math.max(100, meta.systemPointsNext || nextLevel * 1000);
      while (nextPoints >= nextThreshold && nextLevel < 99) {
        nextPoints -= nextThreshold;
        nextLevel += 1;
        nextThreshold = nextLevel * 1000;
      }

      const nextQuests = meta.activeQuests.map((q) =>
        q.id === quest.id ? { ...q, status: 'claimed' as const } : q,
      );

      const nextMeta = {
        ...meta,
        personalCash: (meta.personalCash || 0) + rewardCash,
        systemLevel: nextLevel,
        systemPoints: nextPoints,
        systemPointsNext: nextThreshold,
        activeQuests: nextQuests,
      };
      const synced = syncTycoonCashbackSnapshotFromMeta(
        nextMeta,
        snapshot,
        mcName,
      );
      onUpdateSnapshot(synced, `Đã nhận thưởng nhiệm vụ "${quest.title}"`);
    }

    onInjectAction?.(
      `Nhận thưởng nhiệm vụ "${quest.title}" (${quest.reward}). Hãy xác nhận phát thưởng đầy đủ cho Ký chủ và cập nhật tiến trình nhiệm vụ mới trong chính văn.`,
    );
  };

  return (
    <div
      className="fixed inset-0 z-[92] flex items-end justify-center bg-black/80 pt-14 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Bảng Trạng Thái Hệ Thống Thần Hào Cẩu Huyết"
      onClick={onClose}
    >
      <div
        className="flex max-h-full w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border border-amber-400/25 bg-[#0b111c] text-slate-100 shadow-[0_24px_64px_-12px_rgba(0,0,0,0.85)] sm:max-h-[90dvh] sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top System Header */}
        <header className="shrink-0 border-b border-white/[0.08] bg-gradient-to-r from-[#11192b] via-[#131d2f] to-[#1c1710] px-4 py-3.5 sm:px-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 flex-1 items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-amber-400/35 bg-[#152036] sm:h-12 sm:w-12">
                {mcAvatarData || snapshot?.portraitImage ? (
                  <ResolvedAvatarImage
                    src={mcAvatarData || snapshot?.portraitImage || ''}
                    keyHint={`tycoon_cashback_mvu_${mcName}`}
                    alt={mcName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Crown className="h-5 w-5 text-amber-300 sm:h-6 sm:w-6" />
                )}
              </div>

              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <h2 className="truncate text-sm font-bold text-white sm:text-base">
                    {mcName || snapshot?.destiny?.name || 'Ký Chủ Hệ Thống'}
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold tracking-wide text-amber-200 ring-1 ring-inset ring-amber-400/40">
                    <Sparkles className="h-3 w-3 shrink-0" />
                    <span>{branch.shortBadge}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/18 px-2 py-0.5 text-[10px] font-bold text-emerald-200 ring-1 ring-inset ring-emerald-400/35 tabular-nums">
                    <Award className="h-3 w-3 shrink-0" />
                    <span>Hệ Thống Lv.{meta.systemLevel}</span>
                  </span>
                </div>

                {/* System Level XP Bar */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="h-1.5 w-24 shrink-0 overflow-hidden rounded-full bg-white/[0.08] sm:w-32">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-300"
                      style={{ width: `${levelProgressPct}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-medium text-amber-200/90 tabular-nums">
                    Điểm tích lũy: {meta.systemPoints.toLocaleString('en-US')}/
                    {pointsNext.toLocaleString('en-US')}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3 shrink-0 text-sky-300" />
                    <span>{meta.city}</span>
                  </span>
                  <span>·</span>
                  <span className="tabular-nums">
                    {meta.storyDate || storyDateLabel || '2026'}
                  </span>
                  <span>·</span>
                  <span className="text-slate-300">{pageTag}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng bảng Hệ Thống Thần Hào"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-slate-300 transition-colors hover:bg-white/[0.12] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Tab Strip */}
        <nav
          aria-label="Mục trạng thái Thần Hào"
          className="shrink-0 border-b border-white/[0.07] bg-[#0c1320] px-4 py-2.5 sm:px-5"
        >
          <div className="mobile-h-tabs flex items-center gap-1.5">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[36px] shrink-0 rounded-xl px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-amber-500/20 text-amber-100 ring-1 ring-inset ring-amber-400/45'
                      : 'bg-white/[0.04] text-slate-300 hover:bg-white/[0.08] hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Scrollable Body */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] sm:px-5">
          {activeTab === 'overview' && (
            <div className="flex flex-col gap-4">
              {/* Finance KPIs */}
              <section className="flex flex-col gap-2.5" aria-label="Tài chính">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-200">
                    <Coins className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                    <span>Tài Chính Hiện Tại</span>
                  </h3>
                  <span className="text-[11px] text-slate-400">
                    Cập nhật tự động theo lượt
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <div className="flex min-w-0 flex-col gap-1 rounded-2xl border border-amber-400/25 bg-amber-950/20 p-3">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-amber-200/90">
                      <span className="inline-flex items-center gap-1.5">
                        <Coins className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                        <span>Quỹ Hệ Thống</span>
                      </span>
                      <span className="shrink-0 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-200 tabular-nums">
                        {formatCashbackCompactRmb(meta.systemFund)}
                      </span>
                    </div>
                    <div className="break-words text-base font-extrabold tracking-tight text-amber-100 tabular-nums">
                      {formatCashbackRmb(meta.systemFund)}
                    </div>
                    <div className="text-[11px] leading-snug text-amber-200/75">
                      Giải ngân nhiệm vụ ({branch.shortBadge})
                    </div>
                  </div>

                  <div className="flex min-w-0 flex-col gap-1 rounded-2xl border border-emerald-400/25 bg-emerald-950/20 p-3">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-emerald-200/90">
                      <span className="inline-flex items-center gap-1.5">
                        <Wallet className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
                        <span>Tiền Mặt Cá Nhân</span>
                      </span>
                      <span className="shrink-0 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-200 tabular-nums">
                        {formatCashbackCompactRmb(meta.personalCash)}
                      </span>
                    </div>
                    <div className="break-words text-base font-extrabold tracking-tight text-white tabular-nums">
                      {formatCashbackRmb(meta.personalCash)}
                    </div>
                    <div className="text-[11px] leading-snug text-emerald-200/75">
                      Thưởng &amp; hoàn tiền tiêu tự do
                    </div>
                  </div>

                  <div className="flex min-w-0 flex-col gap-1 rounded-2xl border border-sky-400/25 bg-sky-950/20 p-3">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-sky-200/90">
                      <span className="inline-flex items-center gap-1.5">
                        <Landmark className="h-3.5 w-3.5 shrink-0 text-sky-300" />
                        <span>Tổng Tài Sản</span>
                      </span>
                      <span className="shrink-0 rounded bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-bold text-sky-200 tabular-nums">
                        {meta.assets.length} món
                      </span>
                    </div>
                    <div className="break-words text-base font-extrabold tracking-tight text-sky-100 tabular-nums">
                      {formatCashbackRmb(meta.totalAssetsValue)}
                    </div>
                    <div className="text-[11px] leading-snug text-sky-200/75">
                      Nhà, xe, đồ hiệu &amp; cổ phần
                    </div>
                  </div>
                </div>
              </section>

              {/* Active Branch Rule Summary */}
              <div className="flex flex-col gap-1.5 rounded-2xl border border-amber-400/20 bg-[#121a2b] p-3.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-bold text-amber-200">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-amber-300" />
                    <span>Nhánh Hệ Thống: {branch.label}</span>
                  </span>
                  {resolvedSystemType === 'daily_black_card' &&
                    typeof meta.dailySpendLimit === 'number' &&
                    meta.dailySpendLimit > 0 && (
                      <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-200 tabular-nums">
                        Hạn mức ngày:{' '}
                        {formatCashbackCompactRmb(meta.dailySpentAmount ?? 0)} /{' '}
                        {formatCashbackCompactRmb(meta.dailySpendLimit)}
                      </span>
                    )}
                </div>
                <p className="break-words text-[11px] leading-relaxed text-slate-300">
                  {meta.systemRuleSummary || branch.validSpendRule}
                </p>
              </div>

              {/* Active Spending Quests */}
              <section
                className="flex flex-col gap-2.5"
                aria-label="Nhiệm Vụ Tiêu Tiền Hiện Tại"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-200">
                    <Target className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                    <span>Nhiệm Vụ Tiêu Tiền Hiện Tại</span>
                  </h3>
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    {meta.activeQuests.length} nhiệm vụ
                  </span>
                </div>

                {meta.activeQuests.length > 0 ? (
                  <div className="grid grid-cols-1 gap-3">
                    {meta.activeQuests.map((quest) => {
                      const pct = Math.min(
                        100,
                        Math.max(
                          0,
                          Math.round(
                            (quest.spentAmount / Math.max(1, quest.targetAmount)) *
                              100,
                          ),
                        ),
                      );
                      const isReadyToClaim =
                        quest.status === 'completed' ||
                        (quest.status === 'active' &&
                          quest.spentAmount >= quest.targetAmount);
                      const isClaimed = quest.status === 'claimed';
                      const isFailed = quest.status === 'failed';

                      return (
                        <article
                          key={quest.id}
                          className={`flex min-w-0 flex-col gap-3 rounded-2xl border p-3.5 ${
                            isReadyToClaim
                              ? 'border-emerald-400/40 bg-emerald-950/20'
                              : isClaimed
                                ? 'border-white/[0.07] bg-[#101725]/80 opacity-85'
                                : isFailed
                                  ? 'border-rose-400/25 bg-rose-950/15'
                                  : 'border-amber-400/25 bg-[#121b2d]'
                          }`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="break-words text-sm font-bold text-white">
                                  {quest.title}
                                </span>
                                {quest.cashbackMultiplier &&
                                  quest.cashbackMultiplier > 1 && (
                                    <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-200 tabular-nums">
                                      Hoàn x{quest.cashbackMultiplier}
                                    </span>
                                  )}
                              </div>
                              <div className="mt-0.5 text-[11px] text-slate-400">
                                Thời hạn: {quest.deadline}
                              </div>
                            </div>

                            <span
                              className={`shrink-0 rounded-lg px-2 py-0.5 text-[10px] font-bold ring-1 ring-inset ${
                                isReadyToClaim
                                  ? 'bg-emerald-500/20 text-emerald-200 ring-emerald-400/45'
                                  : isClaimed
                                    ? 'bg-slate-500/15 text-slate-300 ring-white/15'
                                    : isFailed
                                      ? 'bg-rose-500/20 text-rose-200 ring-rose-400/40'
                                      : 'bg-sky-500/18 text-sky-200 ring-sky-400/35'
                              }`}
                            >
                              {isReadyToClaim
                                ? 'Đủ điều kiện nhận'
                                : isClaimed
                                  ? 'Đã nhận thưởng'
                                  : isFailed
                                    ? 'Hết hạn'
                                    : 'Đang chạy'}
                            </span>
                          </div>

                          {/* Spend Progress Bar */}
                          <div className="flex flex-col gap-1.5">
                            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[11px]">
                              <span className="text-slate-300">
                                Tiến độ đã tiêu / hạn mức
                              </span>
                              <span className="font-bold text-white tabular-nums">
                                {formatCashbackRmb(quest.spentAmount)} /{' '}
                                {formatCashbackRmb(quest.targetAmount)} ({pct}%)
                              </span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.08]">
                              <div
                                className={`h-full rounded-full transition-all duration-300 ${
                                  isReadyToClaim || isClaimed
                                    ? 'bg-emerald-400'
                                    : isFailed
                                      ? 'bg-rose-400'
                                      : 'bg-gradient-to-r from-amber-400 to-emerald-400'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>

                          {/* Valid Condition & Reward */}
                          <div className="flex flex-col gap-2 rounded-xl border border-white/[0.06] bg-[#0b121f] p-3 text-[11px] leading-relaxed">
                            <div className="flex items-start gap-2 text-slate-300">
                              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                              <div className="min-w-0 flex-1 break-words">
                                <span className="font-semibold text-amber-200">
                                  Điều kiện hợp lệ:{' '}
                                </span>
                                <span>{quest.validCondition}</span>
                              </div>
                            </div>
                            <div className="flex items-start gap-2 text-slate-300">
                              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-300" />
                              <div className="min-w-0 flex-1 break-words">
                                <span className="font-semibold text-emerald-200">
                                  Phần thưởng:{' '}
                                </span>
                                <span>{quest.reward}</span>
                              </div>
                            </div>
                          </div>

                          {/* Claim Reward Button when quest is completed */}
                          {isReadyToClaim && !isClaimed && !isFailed && (
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleClaimQuestReward(quest)}
                                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-emerald-500/25 px-3.5 text-xs font-bold text-emerald-100 ring-1 ring-inset ring-emerald-400/50 transition-colors hover:bg-emerald-500/35"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                                <span>Nhận thưởng ngay</span>
                              </button>
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-amber-400/25 bg-[#101827] px-4 py-6 text-center text-xs leading-relaxed text-slate-400">
                    Chưa có nhiệm vụ tiêu tiền đang chạy. Nhiệm vụ mới sẽ tự
                    động cập nhật theo diễn biến trong chính văn.
                  </div>
                )}
              </section>
            </div>
          )}

          {activeTab === 'assets' && (
            <section
              className="flex flex-col gap-3"
              aria-label="Danh Sách Tài Sản Đang Sở Hữu"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-300">
                  <Gem className="h-3.5 w-3.5 shrink-0 text-sky-300" />
                  <span>Danh Sách Tài Sản Đang Sở Hữu</span>
                </h3>
                <span className="text-xs font-bold text-sky-200 tabular-nums">
                  Tổng: {formatCashbackRmb(meta.totalAssetsValue)}
                </span>
              </div>

              {meta.assets.length > 0 ? (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {meta.assets.map((asset, idx) => {
                    const catMeta = getAssetCategoryMeta(asset.category);
                    const Icon = catMeta.Icon;
                    return (
                      <div
                        key={`${asset.name}-${idx}`}
                        className="flex min-w-0 flex-col gap-1.5 rounded-2xl border border-white/[0.09] bg-[#121c2e] p-3.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex min-w-0 flex-1 items-start gap-2">
                            <Icon
                              className={`mt-0.5 h-4 w-4 shrink-0 ${catMeta.color}`}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="break-words text-xs font-bold text-white">
                                {asset.name}
                              </div>
                              <div className="text-[10px] text-slate-400">
                                {catMeta.label}
                              </div>
                            </div>
                          </div>
                          {asset.estimatedValueRmb > 0 && (
                            <span className="shrink-0 rounded-md bg-sky-500/15 px-2 py-0.5 text-[11px] font-bold text-sky-200 tabular-nums">
                              {formatCashbackCompactRmb(asset.estimatedValueRmb)}
                            </span>
                          )}
                        </div>
                        {asset.note && (
                          <div className="break-words text-[11px] leading-relaxed text-slate-300">
                            {asset.note}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-white/[0.1] bg-[#101827] px-4 py-7 text-center text-xs leading-relaxed text-slate-400">
                  Chưa sở hữu nhà đất, siêu xe, đồ hiệu hay cổ phần nào. Tài sản
                  sẽ tự động cập nhật khi bạn mua sắm hoặc nhận thưởng trong
                  truyện.
                </div>
              )}
            </section>
          )}

          {activeTab === 'relations' && (
            <section
              className="flex flex-col gap-3"
              aria-label="Mối Quan Hệ Nhân Vật"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-300">
                  <Users className="h-3.5 w-3.5 shrink-0 text-rose-300" />
                  <span>Mối Quan Hệ Nhân Vật</span>
                </h3>
                <span className="text-[11px] text-slate-400 tabular-nums">
                  {relationships.length} người
                </span>
              </div>

              {relationships.length > 0 ? (
                <div className="grid grid-cols-1 gap-2.5">
                  {relationships.map((rel, idx) => (
                    <div
                      key={`${rel.name}-${idx}`}
                      className="flex min-w-0 flex-col gap-1.5 rounded-2xl border border-white/[0.08] bg-[#121c2e] p-3.5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="break-words text-xs font-bold text-white">
                              {rel.name}
                            </span>
                            {typeof rel.beautyScore === 'number' &&
                              rel.beautyScore > 0 && (
                                <span className="rounded bg-amber-500/18 px-1.5 py-0.5 text-[10px] font-bold text-amber-200 tabular-nums">
                                  Nhan sắc {rel.beautyScore}/100
                                </span>
                              )}
                          </div>
                          <div className="mt-0.5 break-words text-[11px] text-sky-200/90">
                            {rel.role}
                            {rel.shockLevel ? ` · ${rel.shockLevel}` : ''}
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1 rounded-lg bg-rose-500/15 px-2 py-1 text-[11px] font-bold text-rose-200 ring-1 ring-inset ring-rose-400/30 tabular-nums">
                          <Heart className="h-3 w-3 shrink-0 fill-rose-400 text-rose-400" />
                          <span>{rel.affinity}/100</span>
                        </div>
                      </div>
                      {rel.note && (
                        <div className="break-words text-[11px] leading-relaxed text-slate-300">
                          {rel.note}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-white/[0.1] bg-[#101827] px-4 py-7 text-center text-xs leading-relaxed text-slate-400">
                  Chưa ghi nhận mối quan hệ nhân vật nào trong mạch truyện hiện
                  tại. Danh sách sẽ tự động cập nhật sau mỗi lượt.
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
