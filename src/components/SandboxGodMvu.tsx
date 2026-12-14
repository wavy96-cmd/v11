import { useMemo, useState } from 'react';
import {
  Activity,
  Archive,
  Clock,
  Coins,
  Crown,
  Dna,
  Flame,
  Gamepad2,
  Globe2,
  Home,
  Sparkles,
  UserCheck,
  Users,
  X,
  Zap,
} from 'lucide-react';
import type { MvuSnapshot } from '../types/ark';
import {
  createDefaultSandboxGodMeta,
  formatSandboxGodRmb,
} from '../utils/sandboxGodMvuHelper';
import { ResolvedAvatarImage } from './ResolvedAvatarImage';

interface SandboxGodMvuProps {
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

type SandboxGodTabId = 'host' | 'sandbox' | 'mini';

export function SandboxGodMvu({
  snapshot,
  mcName,
  mcAvatarData,
  storyDateLabel,
  currentPageIndex,
  sourcePageIndex,
  isLiveStream,
  onClose,
  onInjectAction,
}: SandboxGodMvuProps) {
  const meta = useMemo(
    () => snapshot?.sandboxGod || createDefaultSandboxGodMeta(),
    [snapshot?.sandboxGod],
  );

  const [activeTab, setActiveTab] = useState<SandboxGodTabId>('host');

  const usedGeneSlots = meta.hostGeneSlots.filter(
    (slot) => slot.name && !/^trống/i.test(slot.name.trim()),
  ).length;

  const tabs: Array<{ id: SandboxGodTabId; label: string }> = [
    { id: 'host', label: `Ký Chủ & 5 Slot Gene (${usedGeneSlots}/5)` },
    {
      id: 'sandbox',
      label: `Đại Sa Bàn (${meta.activeSandbox.eraHeroes.length})`,
    },
    {
      id: 'mini',
      label: `Tiểu Sa Bàn & Thu Hoạch (${meta.harvestLog.length})`,
    },
  ];

  const pageTag = isLiveStream
    ? 'Đang stream'
    : sourcePageIndex !== null && sourcePageIndex >= 0
      ? sourcePageIndex === currentPageIndex
        ? `Trang ${currentPageIndex + 1}`
        : `Đồng bộ Trang ${sourcePageIndex + 1}`
      : `Trang ${currentPageIndex + 1}`;

  const impurityPct = Math.min(100, Math.max(0, meta.faithImpurity || 0));
  const impurityHigh = impurityPct >= 30;
  const energyPct = Math.min(
    100,
    Math.max(6, Math.round((meta.hostEnergy / Math.max(1000, meta.hostEnergy * 1.15)) * 100)),
  );

  return (
    <div
      className="fixed inset-0 z-[92] flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Trùng Sào Phó Não · Sáng Thế Sa Bàn HUD"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-emerald-400/25 bg-[#081210] text-slate-100 shadow-[0_24px_64px_-12px_rgba(0,0,0,0.9)] sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bio-Hive Header */}
        <div className="border-b border-white/[0.08] bg-gradient-to-r from-[#0c1b17] via-[#0d1f1d] to-[#121626] px-4 py-3.5 sm:px-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-emerald-400/35 bg-[#102821]">
                {mcAvatarData || snapshot?.portraitImage ? (
                  <ResolvedAvatarImage
                    src={mcAvatarData || snapshot?.portraitImage || ''}
                    keyHint={`sandbox_god_mvu_${mcName}`}
                    alt={mcName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Dna className="h-6 w-6 text-emerald-300" />
                )}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <h2 className="truncate text-sm font-bold text-white sm:text-base">
                    {mcName || snapshot?.destiny?.name || 'Chủ Nhân Trùng Sào'}
                  </h2>
                  <span className="rounded-md bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-200 ring-1 ring-inset ring-emerald-400/40">
                    Gia tốc {meta.activeSandbox.timeSpeed}
                  </span>
                  <span className="rounded-md bg-white/[0.07] px-1.5 py-0.5 text-[10px] font-medium text-slate-300">
                    {pageTag}
                  </span>
                </div>
                <div className="mt-0.5 truncate text-[11px] font-medium text-emerald-200/90">
                  {meta.hostRealm}
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3 text-teal-400" />
                    {meta.realTimePassed || storyDateLabel || 'Ngày 1 · 09:00'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-amber-300">
                    <Coins className="h-3 w-3" />
                    {formatSandboxGodRmb(meta.cashBalance)}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng bảng Sáng Thế Sa Bàn"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-slate-300 transition-colors hover:bg-white/[0.12] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Key Metric Strip */}
          <div className="mt-3 grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-emerald-400/20 bg-emerald-500/[0.07] px-2.5 py-2">
              <div className="flex items-center gap-1 text-[10px] font-medium text-emerald-300/90">
                <Zap className="h-3 w-3" />
                <span>Năng lượng Trùng Sào</span>
              </div>
              <div className="mt-0.5 text-sm font-bold text-white tabular-nums">
                {meta.hostEnergy.toLocaleString('en-US')}
              </div>
            </div>

            <div
              className={`rounded-xl border px-2.5 py-2 ${
                impurityHigh
                  ? 'border-rose-400/35 bg-rose-500/12'
                  : 'border-amber-400/20 bg-amber-500/[0.07]'
              }`}
            >
              <div
                className={`flex items-center gap-1 text-[10px] font-medium ${
                  impurityHigh ? 'text-rose-200' : 'text-amber-200/90'
                }`}
              >
                <Flame className="h-3 w-3" />
                <span>Tạp chất hương hỏa</span>
              </div>
              <div className="mt-0.5 text-sm font-bold text-white tabular-nums">
                {impurityPct}%
              </div>
            </div>

            <div className="rounded-xl border border-cyan-400/20 bg-cyan-500/[0.07] px-2.5 py-2">
              <div className="flex items-center gap-1 text-[10px] font-medium text-cyan-200/90">
                <Globe2 className="h-3 w-3" />
                <span>Niên đại Sa Bàn</span>
              </div>
              <div className="mt-0.5 truncate text-sm font-bold text-white tabular-nums">
                Năm {meta.activeSandbox.ageYears.toLocaleString('en-US')}
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="mt-3 flex gap-1.5 overflow-x-auto pb-0.5">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`shrink-0 rounded-xl px-3 py-1.5 text-[11px] font-semibold transition-all ${
                    active
                      ? 'bg-emerald-500/25 text-emerald-100 ring-1 ring-inset ring-emerald-400/50'
                      : 'bg-white/[0.04] text-slate-400 hover:bg-white/[0.08] hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-3.5 overflow-y-auto px-4 py-3.5 sm:px-5">
          {activeTab === 'host' && (
            <>
              {/* Host Energy & Faith Impurity Bars */}
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-3.5 space-y-3">
                <div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-emerald-200 inline-flex items-center gap-1.5">
                      <Activity className="h-3.5 w-3.5" />
                      Trữ lượng Năng lượng Trùng Sào Phó Não
                    </span>
                    <span className="font-bold text-white tabular-nums">
                      {meta.hostEnergy.toLocaleString('en-US')} ĐV
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/[0.07]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-300 transition-all"
                      style={{ width: `${energyPct}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-amber-200 inline-flex items-center gap-1.5">
                      <Flame className="h-3.5 w-3.5" />
                      Tạp chất hương hỏa (Nguy cơ ô nhiễm ý thức)
                    </span>
                    <span
                      className={`font-bold tabular-nums ${
                        impurityHigh ? 'text-rose-300' : 'text-amber-200'
                      }`}
                    >
                      {impurityPct}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/[0.07]">
                    <div
                      className={`h-full rounded-full transition-all ${
                        impurityHigh
                          ? 'bg-gradient-to-r from-amber-500 to-rose-500'
                          : 'bg-gradient-to-r from-amber-400 to-orange-400'
                      }`}
                      style={{ width: `${Math.max(2, impurityPct)}%` }}
                    />
                  </div>
                  <p className="mt-1 text-[10px] leading-relaxed text-slate-400">
                    {impurityHigh
                      ? 'Cảnh báo: Tạp chất hương hỏa vượt ngưỡng 30%! Cần phân hủy hoặc chuyển hóa sang công cụ phụ trợ để tránh vẩn đục thần trí.'
                      : 'Tạp chất đang ở mức kiểm soát; ưu tiên thu hoạch công pháp và sinh lực thuần khiết từ Sa Bàn.'}
                  </p>
                </div>
              </div>

              {/* 5 Gene Slots */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-200">
                    <Dna className="h-3.5 w-3.5" />
                    5 Slot Gene Ký Chủ (Giới hạn cứng)
                  </h3>
                  <span className="text-[10px] text-slate-400">
                    Ép Slot 6 = Gen Sụp Đổ (trừ Thập Giai)
                  </span>
                </div>

                <div className="space-y-2">
                  {meta.hostGeneSlots.map((slot) => {
                    const isEmpty = !slot.name || /^trống/i.test(slot.name.trim());
                    const isBase = slot.slot === 1;
                    return (
                      <div
                        key={slot.slot}
                        className={`rounded-2xl border p-3 transition-colors ${
                          isBase
                            ? 'border-emerald-400/35 bg-emerald-500/[0.08]'
                            : isEmpty
                              ? 'border-dashed border-white/[0.12] bg-white/[0.02]'
                              : 'border-teal-400/25 bg-teal-500/[0.06]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2">
                            <span
                              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold tabular-nums ${
                                isBase
                                  ? 'bg-emerald-500/30 text-emerald-100'
                                  : isEmpty
                                    ? 'bg-white/[0.06] text-slate-400'
                                    : 'bg-teal-500/25 text-teal-100'
                              }`}
                            >
                              {slot.slot}
                            </span>
                            <div className="min-w-0">
                              <div
                                className={`truncate text-xs font-bold ${
                                  isEmpty ? 'text-slate-400' : 'text-white'
                                }`}
                              >
                                {slot.name}
                              </div>
                              {slot.origin && (
                                <div className="text-[10px] text-emerald-300/80">
                                  Nguồn: {slot.origin}
                                </div>
                              )}
                            </div>
                          </div>
                          <span className="shrink-0 rounded-md bg-black/30 px-1.5 py-0.5 text-[10px] font-semibold text-slate-300">
                            {isBase ? 'Chủng tộc gốc' : isEmpty ? 'Trống' : 'Đã khảm'}
                          </span>
                        </div>
                        {slot.effect && (
                          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
                            {slot.effect}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Real-life Đồng Thành Assets */}
              <div className="rounded-2xl border border-amber-400/20 bg-amber-500/[0.05] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-200">
                    <Home className="h-3.5 w-3.5" />
                    Tài Sản Thực Tế Ngoài Đời (Đồng Thành)
                  </h3>
                  <span className="text-xs font-bold text-amber-300 tabular-nums">
                    {formatSandboxGodRmb(meta.cashBalance)}
                  </span>
                </div>
                <ul className="mt-2 space-y-1.5">
                  {meta.realAssets.map((asset, idx) => (
                    <li
                      key={`${asset}_${idx}`}
                      className="flex items-start gap-2 rounded-xl bg-black/25 px-2.5 py-1.5 text-[11px] text-slate-200"
                    >
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                      <span>{asset}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}

          {activeTab === 'sandbox' && (
            <>
              {/* Đại Sa Bàn Overview */}
              <div className="rounded-2xl border border-emerald-400/25 bg-gradient-to-br from-emerald-500/[0.08] to-cyan-500/[0.04] p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                      Đại Sa Bàn · Màn Chắn Sinh Học
                    </div>
                    <h3 className="text-sm font-bold text-white">
                      {meta.activeSandbox.name}
                    </h3>
                  </div>
                  <span className="rounded-lg bg-emerald-500/20 px-2 py-1 text-[11px] font-bold text-emerald-100 ring-1 ring-inset ring-emerald-400/40">
                    Gia tốc {meta.activeSandbox.timeSpeed}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2 text-[11px] sm:grid-cols-2">
                  <div className="rounded-xl bg-black/25 px-3 py-2">
                    <div className="text-[10px] text-slate-400">Kỷ nguyên & Tuổi</div>
                    <div className="mt-0.5 font-semibold text-white">
                      {meta.activeSandbox.era} (Năm{' '}
                      {meta.activeSandbox.ageYears.toLocaleString('en-US')})
                    </div>
                  </div>
                  <div className="rounded-xl bg-black/25 px-3 py-2">
                    <div className="text-[10px] text-slate-400">Trần cảnh giới hiện tại</div>
                    <div className="mt-0.5 font-semibold text-cyan-200">
                      {meta.activeSandbox.maxRealm}
                    </div>
                  </div>
                  <div className="rounded-xl bg-black/25 px-3 py-2">
                    <div className="text-[10px] text-slate-400">Chủng tộc thống trị</div>
                    <div className="mt-0.5 font-semibold text-white">
                      {meta.activeSandbox.dominantSpecies}
                    </div>
                  </div>
                  <div className="rounded-xl bg-black/25 px-3 py-2">
                    <div className="text-[10px] text-slate-400">Dân số & Trình độ</div>
                    <div className="mt-0.5 font-semibold text-white">
                      {meta.activeSandbox.population} ·{' '}
                      {meta.activeSandbox.civilizationRank}
                    </div>
                  </div>
                </div>

                {meta.activeSandbox.genePool.length > 0 && (
                  <div>
                    <div className="mb-1.5 text-[10px] font-semibold text-slate-400">
                      Kho Gene Đột Biến Sa Bàn:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {meta.activeSandbox.genePool.map((g, idx) => (
                        <span
                          key={`${g}_${idx}`}
                          className="rounded-lg border border-emerald-400/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-100"
                        >
                          {g}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Kỷ Nguyên Chi Tử */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-200">
                    <Crown className="h-3.5 w-3.5" />
                    Kỷ Nguyên Chi Tử & Nhân Vật Chủ Chốt
                  </h3>
                  {onInjectAction && (
                    <button
                      type="button"
                      onClick={() => {
                        onInjectAction(
                          `Quan sát kỹ động tĩnh của các Kỷ Nguyên Chi Tử trong ${meta.activeSandbox.name} và kiểm tra ai đang chạm ngưỡng đột phá cảnh giới.`,
                        );
                        onClose();
                      }}
                      className="rounded-lg bg-cyan-500/18 px-2 py-1 text-[10px] font-semibold text-cyan-100 ring-1 ring-inset ring-cyan-400/35 hover:bg-cyan-500/28"
                    >
                      Quét Kỷ Nguyên Chi Tử
                    </button>
                  )}
                </div>

                {meta.activeSandbox.eraHeroes.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-white/[0.12] bg-white/[0.02] p-4 text-center text-xs text-slate-400">
                    Chưa có Kỷ Nguyên Chi Tử nổi bật ở kỷ nguyên sơ khai này. Hãy đẩy nhanh gia tốc hoặc gieo hạt giống văn minh!
                  </div>
                ) : (
                  <div className="space-y-2">
                    {meta.activeSandbox.eraHeroes.map((hero, idx) => (
                      <div
                        key={`${hero.name}_${idx}`}
                        className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <div className="text-xs font-bold text-white">
                              {hero.name}
                            </div>
                            <div className="text-[11px] text-cyan-200/90">
                              {hero.title}
                            </div>
                          </div>
                          <span className="rounded-lg bg-cyan-500/18 px-2 py-0.5 text-[10px] font-bold text-cyan-100 ring-1 ring-inset ring-cyan-400/35">
                            {hero.realm}
                          </span>
                        </div>
                        <div className="mt-1.5 text-[11px] text-slate-300">
                          <span className="text-slate-400">Trạng thái:</span>{' '}
                          {hero.status}
                        </div>
                        {hero.note && (
                          <div className="mt-1 text-[11px] text-slate-400">
                            {hero.note}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Hóa Thân (Avatars) */}
              <div className="space-y-2">
                <h3 className="inline-flex items-center gap-1.5 text-xs font-bold text-violet-200">
                  <UserCheck className="h-3.5 w-3.5" />
                  Hóa Thân Nhập Thế (Avatars)
                </h3>
                <div className="space-y-2">
                  {meta.avatars.map((av, idx) => (
                    <div
                      key={`${av.name}_${idx}`}
                      className="rounded-2xl border border-violet-400/20 bg-violet-500/[0.05] p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-xs font-bold text-white">
                          {av.name}{' '}
                          <span className="font-normal text-violet-200/85">
                            ({av.form})
                          </span>
                        </div>
                        <span
                          className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                            av.status === 'active'
                              ? 'bg-emerald-500/25 text-emerald-200'
                              : av.status === 'lost'
                                ? 'bg-rose-500/25 text-rose-200'
                                : 'bg-white/[0.08] text-slate-300'
                          }`}
                        >
                          {av.status === 'active'
                            ? 'Đang hoạt động'
                            : av.status === 'lost'
                              ? 'Đã tiêu hủy'
                              : 'Ngủ đông'}
                        </span>
                      </div>
                      <div className="mt-1 text-[11px] text-slate-300">
                        Vị trí: {av.location}
                      </div>
                      {av.note && (
                        <div className="mt-1 text-[11px] text-slate-400">
                          {av.note}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === 'mini' && (
            <>
              {/* Tiểu Sa Bàn ("Bào Tử Tiến Hóa" · Đệ Tứ Thiên Tai) */}
              <div className="rounded-2xl border border-fuchsia-400/25 bg-gradient-to-br from-fuchsia-500/[0.08] to-indigo-500/[0.05] p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-fuchsia-200">
                    <Gamepad2 className="h-4 w-4" />
                    <span>Tiểu Sa Bàn 30m² · Game &quot;Bào Tử Tiến Hóa&quot;</span>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-fuchsia-500/20 px-2 py-0.5 text-[11px] font-bold text-fuchsia-100 ring-1 ring-inset ring-fuchsia-400/40 tabular-nums">
                    <Users className="h-3 w-3" />
                    {meta.activeSandbox.playersOnline.toLocaleString('en-US')} Online
                  </span>
                </div>

                <div className="rounded-xl bg-black/25 px-3 py-2 text-[11px] text-slate-200">
                  <span className="font-semibold text-fuchsia-200">Trạng thái:</span>{' '}
                  {meta.activeSandbox.miniSandboxStatus}
                </div>

                <div className="rounded-xl bg-black/25 px-3 py-2 text-[11px] text-slate-200">
                  <span className="font-semibold text-amber-200">
                    Giống loài quái dị của Đệ Tứ Thiên Tai:
                  </span>{' '}
                  {meta.activeSandbox.sporeSpeciesNote}
                </div>

                {onInjectAction && (
                  <button
                    type="button"
                    onClick={() => {
                      onInjectAction(
                        'Kiểm tra diễn đàn game "Bào Tử Tiến Hóa" và quan sát các giống loài đột biến kỳ quặc mới nhất do đám người chơi Trái Đất chế tạo trong Tiểu Sa Bàn.',
                      );
                      onClose();
                    }}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-fuchsia-500/20 px-3 py-2 text-[11px] font-semibold text-fuchsia-100 ring-1 ring-inset ring-fuchsia-400/40 transition-colors hover:bg-fuchsia-500/30"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Soi diễn đàn &amp; giống loài mới của Game thủ</span>
                  </button>
                )}
              </div>

              {/* Harvest Log */}
              <div className="space-y-2">
                <h3 className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-200">
                  <Archive className="h-3.5 w-3.5" />
                  Kho Thu Hoạch Gen, Công Pháp &amp; Kỳ Vật ({meta.harvestLog.length})
                </h3>
                {meta.harvestLog.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-white/[0.12] bg-white/[0.02] p-4 text-center text-xs text-slate-400">
                    Chưa thu hoạch Gene hay Công pháp nào từ Sa Bàn. Hãy thúc đẩy diễn hóa hoặc trích xuất mẫu từ Kỷ Nguyên Chi Tử!
                  </div>
                ) : (
                  <div className="space-y-2">
                    {meta.harvestLog.map((item, idx) => (
                      <div
                        key={`${item.name}_${idx}`}
                        className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="text-xs font-bold text-white">
                            {item.name}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="rounded bg-white/[0.08] px-1.5 py-0.5 text-[10px] font-semibold text-slate-300">
                              {item.kind === 'gene'
                                ? 'Gene'
                                : item.kind === 'technique'
                                  ? 'Công pháp'
                                  : item.kind === 'relic'
                                    ? 'Kỳ vật'
                                    : 'Tài sản'}
                            </span>
                            {item.tier && (
                              <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">
                                {item.tier}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="mt-1 text-[10px] text-emerald-300/85">
                          Nguồn gốc: {item.source}
                        </div>
                        {item.effect && (
                          <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                            {item.effect}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
