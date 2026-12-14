import { useMemo, useState } from 'react';
import {
  Activity,
  Compass,
  Crown,
  Dna,
  Flame,
  Gem,
  Heart,
  Package,
  Shield,
  Sparkles,
  Swords,
  UserCheck,
  X,
  Zap,
} from 'lucide-react';
import type { MvuSnapshot } from '../types/ark';
import {
  createDefaultBeastTamerMeta,
  formatBeastTamerSpiritStones,
} from '../utils/beastTamerMvuHelper';
import { ResolvedAvatarImage } from './ResolvedAvatarImage';

interface BeastTamerMvuProps {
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

type BeastTamerTabId = 'stats' | 'pets' | 'assets';

export function BeastTamerMvu({
  snapshot,
  mcName,
  mcAvatarData,
  storyDateLabel,
  currentPageIndex,
  sourcePageIndex,
  isLiveStream,
  onClose,
  onInjectAction,
}: BeastTamerMvuProps) {
  const meta = useMemo(
    () => snapshot?.beastTamer || createDefaultBeastTamerMeta(),
    [snapshot?.beastTamer],
  );

  const [activeTab, setActiveTab] = useState<BeastTamerTabId>('stats');

  const isBeast = meta.role === 'beast';
  const hpPct = Math.min(
    100,
    Math.max(0, Math.round((meta.stats.hp / Math.max(1, meta.stats.maxHp)) * 100)),
  );
  const mpPct = Math.min(
    100,
    Math.max(0, Math.round((meta.stats.mp / Math.max(1, meta.stats.maxMp)) * 100)),
  );
  const sanityPct = Math.min(100, Math.max(0, meta.stats.sanity));
  const minhKinhPct = Math.min(100, Math.max(0, meta.minhKinhEnergy));

  const minhKinhLow = minhKinhPct <= 15;
  const sanityLow = sanityPct <= 40;

  const pageTag = isLiveStream
    ? 'Đang stream'
    : sourcePageIndex !== null && sourcePageIndex >= 0
      ? sourcePageIndex === currentPageIndex
        ? `Trang ${currentPageIndex + 1}`
        : `Đồng bộ Trang ${sourcePageIndex + 1}`
      : `Trang ${currentPageIndex + 1}`;

  const tabs: Array<{ id: BeastTamerTabId; label: string }> = [
    { id: 'stats', label: 'Bản Thể & Chỉ Số' },
    {
      id: 'pets',
      label: isBeast
        ? `Huyết Mạch & Bầy Đàn (${meta.pets.length})`
        : `Sủng Thú & Minh Kính (${meta.pets.length})`,
    },
    { id: 'assets', label: `Tinh Thạch & Tài Sản (${meta.assets.length})` },
  ];

  const coreStatItems = [
    { label: 'STR', name: 'Sức mạnh', value: meta.stats.str, tone: 'text-rose-200' },
    { label: 'AGI', name: 'Tốc độ', value: meta.stats.agi, tone: 'text-emerald-200' },
    { label: 'INT', name: 'Trí tuệ', value: meta.stats.int, tone: 'text-sky-200' },
    { label: 'CON', name: 'Thể chất', value: meta.stats.con, tone: 'text-amber-200' },
    { label: 'SPI', name: 'Tinh thần', value: meta.stats.spi, tone: 'text-violet-200' },
    { label: 'DEF', name: 'Phòng thủ', value: meta.stats.def, tone: 'text-slate-200' },
    { label: 'BLD', name: 'Huyết mạch', value: meta.stats.bld, tone: 'text-fuchsia-200' },
    { label: 'LUCK', name: 'Khí vận', value: meta.stats.luck, tone: 'text-yellow-200' },
  ];

  const spiritStoneText =
    meta.spiritStoneLabel || formatBeastTamerSpiritStones(meta.cashBalance);

  return (
    <div
      className="fixed inset-0 z-[92] flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Minh Kính · Ngự Thú Đại Lục HUD"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-cyan-400/25 bg-[#070f17] text-slate-100 shadow-[0_24px_64px_-12px_rgba(0,0,0,0.9)] sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Minh Kính Bio-AI Header */}
        <div className="border-b border-white/[0.08] bg-gradient-to-r from-[#091824] via-[#0e1a2f] to-[#171229] px-4 py-3.5 sm:px-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-cyan-400/35 bg-[#0b2333]">
                {mcAvatarData || snapshot?.portraitImage ? (
                  <ResolvedAvatarImage
                    src={mcAvatarData || snapshot?.portraitImage || ''}
                    keyHint={`beast_tamer_mvu_${mcName}`}
                    alt={mcName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Dna className="h-6 w-6 text-cyan-300" />
                )}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <h2 className="truncate text-sm font-bold text-white sm:text-base">
                    {mcName || snapshot?.destiny?.name || (isBeast ? 'Dị Thú Bản Thể' : 'Ngự Thú Sư')}
                  </h2>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ring-1 ring-inset ${
                      isBeast
                        ? 'bg-fuchsia-500/20 text-fuchsia-200 ring-fuchsia-400/40'
                        : 'bg-cyan-500/20 text-cyan-200 ring-cyan-400/40'
                    }`}
                  >
                    {isBeast ? 'Dị Thú Bản Thể' : 'Ngự Thú Sư'}
                  </span>
                  <span className="rounded-md bg-white/[0.07] px-1.5 py-0.5 text-[10px] font-medium text-slate-300">
                    {pageTag}
                  </span>
                </div>

                <div className="mt-0.5 truncate text-[11px] font-medium text-cyan-200/90">
                  {meta.rank} · Hệ {meta.spiritAffinity}
                </div>

                <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Compass className="h-3 w-3 text-cyan-400" />
                    {meta.location}
                  </span>
                  <span className="truncate">{meta.date || storyDateLabel}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng bảng Minh Kính Ngự Thú"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-slate-300 transition-colors hover:bg-white/[0.12] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Vitals & Minh Kính Strip */}
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <div className="rounded-xl border border-rose-400/20 bg-rose-500/[0.08] px-2.5 py-1.5">
              <div className="flex items-center justify-between text-[10px] font-medium text-rose-200">
                <span className="inline-flex items-center gap-1">
                  <Heart className="h-3 w-3" />
                  HP
                </span>
                <span className="tabular-nums font-bold">
                  {meta.stats.hp}/{meta.stats.maxHp}
                </span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-black/40">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-rose-500 to-pink-400"
                  style={{ width: `${hpPct}%` }}
                />
              </div>
            </div>

            <div className="rounded-xl border border-sky-400/20 bg-sky-500/[0.08] px-2.5 py-1.5">
              <div className="flex items-center justify-between text-[10px] font-medium text-sky-200">
                <span className="inline-flex items-center gap-1">
                  <Flame className="h-3 w-3" />
                  MP / Hồn
                </span>
                <span className="tabular-nums font-bold">
                  {meta.stats.mp}/{meta.stats.maxMp}
                </span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-black/40">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-500 to-indigo-400"
                  style={{ width: `${mpPct}%` }}
                />
              </div>
            </div>

            <div
              className={`rounded-xl border px-2.5 py-1.5 ${
                sanityLow
                  ? 'border-amber-400/40 bg-amber-500/15'
                  : 'border-violet-400/20 bg-violet-500/[0.08]'
              }`}
            >
              <div className="flex items-center justify-between text-[10px] font-medium text-violet-200">
                <span className="inline-flex items-center gap-1">
                  <Shield className="h-3 w-3" />
                  Sanity
                </span>
                <span className="tabular-nums font-bold">{sanityPct}%</span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-black/40">
                <div
                  className={`h-full rounded-full ${
                    sanityLow
                      ? 'bg-gradient-to-r from-amber-500 to-rose-500'
                      : 'bg-gradient-to-r from-violet-500 to-fuchsia-400'
                  }`}
                  style={{ width: `${sanityPct}%` }}
                />
              </div>
            </div>

            <div
              className={`rounded-xl border px-2.5 py-1.5 ${
                minhKinhLow
                  ? 'border-rose-400/40 bg-rose-500/15'
                  : 'border-cyan-400/25 bg-cyan-500/[0.09]'
              }`}
            >
              <div className="flex items-center justify-between text-[10px] font-medium text-cyan-200">
                <span className="inline-flex items-center gap-1">
                  <Zap className="h-3 w-3" />
                  Minh Kính
                </span>
                <span className="tabular-nums font-bold">{minhKinhPct}%</span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-black/40">
                <div
                  className={`h-full rounded-full ${
                    minhKinhLow
                      ? 'bg-gradient-to-r from-rose-500 to-amber-500'
                      : 'bg-gradient-to-r from-cyan-400 to-teal-300'
                  }`}
                  style={{ width: `${minhKinhPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Spirit Stone Bar */}
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/20 bg-amber-500/[0.07] px-3 py-1.5 text-[11px]">
            <span className="inline-flex items-center gap-1.5 font-medium text-amber-200">
              <Gem className="h-3.5 w-3.5 text-amber-300" />
              Tinh Thạch hiện có:
            </span>
            <span className="font-bold text-amber-100 tabular-nums">
              {spiritStoneText}
            </span>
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
                      ? 'bg-cyan-500/25 text-cyan-100 ring-1 ring-inset ring-cyan-400/50'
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
          {activeTab === 'stats' && (
            <>
              {(minhKinhLow || sanityLow) && (
                <div className="rounded-2xl border border-rose-400/35 bg-rose-500/12 p-3 text-[11px] leading-relaxed text-rose-100">
                  {minhKinhLow && (
                    <div>
                      Cảnh báo Bio-AI Minh Kính: Năng lượng xuống {minhKinhPct}%. Cần nạp gấp Tinh Thạch hoặc Lõi Dị Thú trước khi hệ thống rơi vào ngủ đông!
                    </div>
                  )}
                  {sanityLow && (
                    <div className={minhKinhLow ? 'mt-1' : ''}>
                      Cảnh báo Sanity ({sanityPct}%): Nhiễu loạn tinh thần / ô nhiễm Vùng Zero ở mức nguy hiểm.
                    </div>
                  )}
                </div>
              )}

              {/* Identity, Element, Talent, Bloodline */}
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-cyan-300/80">
                    Thân phận & Trạng thái
                  </div>
                  <div className="mt-1 text-xs font-bold text-white">
                    {meta.profession}
                  </div>
                  {isBeast && (
                    <div className="mt-1 inline-flex items-center gap-1 rounded-md bg-fuchsia-500/20 px-2 py-0.5 text-[10px] font-semibold text-fuchsia-200">
                      <UserCheck className="h-3 w-3" />
                      {meta.beastContractStatus === 'contracted'
                        ? `Khế ước · Chủ nhân: ${meta.masterName || 'Chưa rõ'}`
                        : 'Hoang Dã Tự Do · Tự Thân Minh Giám'}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-amber-300/80">
                    Hệ Hồn Hỏa / Nguyên Tố
                  </div>
                  <div className="mt-1 text-xs font-bold text-amber-100">
                    {meta.spiritAffinity}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    Cảnh giới: {meta.rank}
                  </div>
                </div>

                <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300/80">
                    Thiên Phú Linh Hồn
                  </div>
                  <div className="mt-1 text-xs font-semibold text-emerald-100">
                    {meta.talent}
                  </div>
                </div>

                <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-fuchsia-300/80">
                    Huyết Mạch Liên Kết / Bản Thể
                  </div>
                  <div className="mt-1 text-xs font-semibold text-fuchsia-100">
                    {meta.bloodline}
                  </div>
                </div>
              </div>

              {/* 8 Core Stats */}
              <div className="rounded-2xl border border-cyan-400/20 bg-cyan-500/[0.04] p-3.5">
                <div className="mb-2.5 flex items-center justify-between">
                  <h3 className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-200">
                    <Activity className="h-3.5 w-3.5" />
                    8 Chỉ Số Sinh Học Minh Kính
                  </h3>
                  <span className="text-[10px] text-slate-400">
                    {isBeast ? 'Tự Thân Minh Giám' : 'Đồng Bộ Hồn Ấn'}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {coreStatItems.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl border border-white/[0.07] bg-black/30 px-2.5 py-2 text-center"
                    >
                      <div className={`text-[10px] font-bold ${item.tone}`}>
                        {item.label}
                      </div>
                      <div className="mt-0.5 text-base font-extrabold text-white tabular-nums">
                        {item.value}
                      </div>
                      <div className="truncate text-[9px] text-slate-400">
                        {item.name}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {onInjectAction && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onInjectAction(
                        isBeast
                          ? 'Kích hoạt Tự Thân Minh Giám quét lại 8 chỉ số huyết mạch bản thể và tìm con mồi hoặc tài nguyên tiến hóa phù hợp quanh khu vực hiện tại.'
                          : 'Kích hoạt Bio-AI Minh Kính quét chỉ số bản thân, kiểm tra độ tinh khiết sủng thú và rà soát tài nguyên tiến hóa xung quanh.',
                      );
                      onClose();
                    }}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-cyan-500/20 px-3 py-2 text-[11px] font-semibold text-cyan-100 ring-1 ring-inset ring-cyan-400/40 transition-colors hover:bg-cyan-500/30"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Quét Minh Kính &amp; Soi Lộ Trình</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onInjectAction(
                        'Sử dụng Tinh Thạch hoặc Lõi Dị Thú trong túi để nạp thêm năng lượng cho Hệ Thống Minh Kính.',
                      );
                      onClose();
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-500/18 px-3 py-2 text-[11px] font-semibold text-amber-100 ring-1 ring-inset ring-amber-400/35 transition-colors hover:bg-amber-500/28"
                  >
                    <Zap className="h-3.5 w-3.5" />
                    <span>Nạp Minh Kính</span>
                  </button>
                </div>
              )}
            </>
          )}

          {activeTab === 'pets' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-200">
                  <Crown className="h-3.5 w-3.5" />
                  {isBeast
                    ? 'Khế Ước / Bầy Đàn & Diễn Hóa Huyết Mạch'
                    : 'Đội Hình Sủng Thú & Diễn Hóa Minh Kính'}
                </h3>
                {onInjectAction && (
                  <button
                    type="button"
                    onClick={() => {
                      onInjectAction(
                        'Dùng Minh Kính phân tích chi tiết tỷ lệ thành công và nguyên liệu còn thiếu cho lần tiến hóa tiếp theo.',
                      );
                      onClose();
                    }}
                    className="rounded-lg bg-cyan-500/18 px-2 py-1 text-[10px] font-semibold text-cyan-100 ring-1 ring-inset ring-cyan-400/35 hover:bg-cyan-500/28"
                  >
                    Phân tích Tiến Hóa
                  </button>
                )}
              </div>

              {meta.pets.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/[0.12] bg-white/[0.02] p-4 text-center text-xs text-slate-400">
                  Chưa có sủng thú hay đồng hành nào được ghi nhận. Hãy dùng Minh Kính quét dị thú quanh khu vực để ký khế ước hoặc dẫn lộ huyết mạch.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {meta.pets.map((pet, idx) => (
                    <div
                      key={`${pet.name}_${idx}`}
                      className="rounded-2xl border border-cyan-400/20 bg-white/[0.03] p-3.5 space-y-2"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-sm font-bold text-white">
                              {pet.name}
                            </span>
                            <span className="rounded-md bg-cyan-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-200">
                              {pet.element}
                            </span>
                          </div>
                          <div className="mt-0.5 text-[11px] text-slate-300">
                            {pet.species} ·{' '}
                            <span className="text-fuchsia-200">{pet.bloodline}</span>
                          </div>
                        </div>

                        <span className="shrink-0 rounded-lg bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-200 ring-1 ring-inset ring-amber-400/35">
                          {pet.rank}
                        </span>
                      </div>

                      {/* Loyalty bar */}
                      <div>
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="text-slate-400">
                            {isBeast ? 'Độ gắn kết / Thân mật' : 'Trung thành (Loyalty)'}
                          </span>
                          <span className="font-bold text-emerald-200 tabular-nums">
                            {pet.loyalty}%
                          </span>
                        </div>
                        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-black/40">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-400"
                            style={{ width: `${Math.min(100, Math.max(0, pet.loyalty))}%` }}
                          />
                        </div>
                      </div>

                      {/* Skills */}
                      {pet.skills.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {pet.skills.map((skill, sIdx) => (
                            <span
                              key={`${skill}_${sIdx}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-white/[0.1] bg-black/30 px-2 py-0.5 text-[10px] text-slate-200"
                            >
                              <Swords className="h-2.5 w-2.5 text-cyan-300" />
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Evolution Path */}
                      <div className="rounded-xl border border-emerald-400/20 bg-emerald-500/[0.06] px-2.5 py-2 text-[11px] leading-relaxed text-emerald-100">
                        <span className="font-bold text-emerald-300">
                          Lộ trình Diễn Hóa Minh Kính:{' '}
                        </span>
                        {pet.evolutionPath}
                      </div>

                      {pet.note && (
                        <div className="text-[11px] text-slate-400">{pet.note}</div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'assets' && (
            <div className="space-y-3">
              <div className="rounded-2xl border border-amber-400/25 bg-gradient-to-br from-amber-500/12 to-orange-500/[0.05] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-200">
                    <Gem className="h-4 w-4 text-amber-300" />
                    Kho Tinh Thạch Lưu Thông
                  </span>
                  <span className="text-xs font-bold text-white tabular-nums">
                    {meta.cashBalance.toLocaleString('en-US')} Hạ phẩm quy đổi
                  </span>
                </div>
                <div className="mt-1.5 text-sm font-bold text-amber-100">
                  {spiritStoneText}
                </div>
                <p className="mt-1 text-[10px] text-amber-100/75">
                  Tỉ giá chuẩn: 1 Thượng phẩm = 100 Trung phẩm = 10.000 Hạ phẩm Tinh Thạch.
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-200">
                  <Package className="h-3.5 w-3.5" />
                  Lõi Quái, Thảo Dược, Hồn Khí &amp; Cơ Ngơi ({meta.assets.length})
                </h3>

                {meta.assets.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-white/[0.12] bg-white/[0.02] p-4 text-center text-xs text-slate-400">
                    Túi tài nguyên đang trống. Hãy săn Dị Thú ở Hoang Khu hoặc giao dịch tại Vạn Bảo Các / Quy Giáp Thành.
                  </div>
                ) : (
                  <ul className="space-y-1.5">
                    {meta.assets.map((asset, idx) => (
                      <li
                        key={`${asset}_${idx}`}
                        className="flex items-start gap-2 rounded-xl border border-white/[0.07] bg-white/[0.03] px-3 py-2 text-[11px] text-slate-200"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                        <span>{asset}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
