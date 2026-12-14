import { useMemo, useState } from 'react';
import {
  Briefcase,
  Building2,
  Crown,
  DollarSign,
  Gem,
  Heart,
  Landmark,
  Lightbulb,
  MapPin,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import type { MvuSnapshot } from '../types/ark';
import {
  createDefaultTycoonMeta,
  formatTycoonCompactUsd,
  formatTycoonUsd,
} from '../utils/tycoonMvuHelper';
import { ResolvedAvatarImage } from './ResolvedAvatarImage';

interface TycoonMvuProps {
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

type TycoonTabId = 'overview' | 'assets' | 'leads' | 'relations';

export function TycoonMvu({
  snapshot,
  mcName,
  mcAvatarData,
  storyDateLabel,
  currentPageIndex,
  sourcePageIndex,
  isLiveStream,
  onClose,
  onInjectAction,
}: TycoonMvuProps) {
  const meta = useMemo(
    () => snapshot?.tycoon || createDefaultTycoonMeta(),
    [snapshot?.tycoon],
  );
  const isSystemMode = meta.mode === 'system';

  const [activeTab, setActiveTab] = useState<TycoonTabId>('overview');

  const resolvedTab: TycoonTabId =
    !isSystemMode && activeTab === 'leads' ? 'overview' : activeTab;

  const tabs: Array<{ id: TycoonTabId; label: string }> = [
    { id: 'overview', label: 'Doanh nghiệp & Deal' },
    { id: 'assets', label: `Tài sản (${meta.assets.length})` },
    ...(isSystemMode
      ? [
          {
            id: 'leads' as TycoonTabId,
            label: `Hệ Thống (${meta.systemLeads.length})`,
          },
        ]
      : []),
    { id: 'relations', label: `Nhân mạch (${meta.relationships.length})` },
  ];

  const pageTag = isLiveStream
    ? 'Đang stream'
    : sourcePageIndex !== null && sourcePageIndex >= 0
      ? sourcePageIndex === currentPageIndex
        ? `Trang ${currentPageIndex + 1}`
        : `Đồng bộ Trang ${sourcePageIndex + 1}`
      : `Trang ${currentPageIndex + 1}`;

  const ownershipPct = Math.min(100, Math.max(0, meta.ownershipPercent || 0));

  return (
    <div
      className="fixed inset-0 z-[92] flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Hồ sơ Thương Trường · Đế Chế Tài Chính & Công Nghệ"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-amber-400/25 bg-[#0b111c] text-slate-100 shadow-[0_24px_64px_-12px_rgba(0,0,0,0.85)] sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Terminal Header */}
        <div className="border-b border-white/[0.08] bg-gradient-to-r from-[#11192b] via-[#131d2f] to-[#1a1813] px-4 py-3.5 sm:px-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-2xl border border-amber-400/35 bg-[#152036] flex items-center justify-center">
                {mcAvatarData || snapshot?.portraitImage ? (
                  <ResolvedAvatarImage
                    src={mcAvatarData || snapshot?.portraitImage || ''}
                    keyHint={`tycoon_mvu_${mcName}`}
                    alt={mcName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Crown className="h-6 w-6 text-amber-300" />
                )}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <h2 className="truncate text-sm font-bold text-white sm:text-base">
                    {mcName || snapshot?.destiny?.name || 'Nhà sáng lập'}
                  </h2>
                  <span
                    className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ring-1 ring-inset ${
                      isSystemMode
                        ? 'bg-amber-500/20 text-amber-200 ring-amber-400/40'
                        : 'bg-emerald-500/18 text-emerald-200 ring-emerald-400/35'
                    }`}
                  >
                    {isSystemMode ? (
                      <>
                        <Sparkles className="h-3 w-3" />
                        <span>Hệ Thống Dắt Mối</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="h-3 w-3" />
                        <span>Thực Chiến</span>
                      </>
                    )}
                  </span>
                </div>

                <div className="mt-0.5 truncate text-xs font-medium text-amber-200/90">
                  {meta.identityTitle || snapshot?.destiny?.title}
                </div>

                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-sky-300" />
                    {meta.city}
                  </span>
                  <span>·</span>
                  <span className="tabular-nums">
                    {meta.date || storyDateLabel || 'Thời gian thực'}
                  </span>
                  <span>·</span>
                  <span className="text-slate-300">{pageTag}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng bảng MVU Thương Trường"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-slate-300 transition-colors hover:bg-white/[0.12] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Wealth KPI Strip */}
        <div className="grid grid-cols-2 gap-2.5 border-b border-white/[0.07] bg-[#0e1523] px-4 py-3 sm:px-5">
          <div className="rounded-2xl border border-emerald-400/25 bg-emerald-950/20 px-3 py-2.5">
            <div className="flex items-center justify-between gap-1 text-[11px] font-medium text-emerald-200/85">
              <span className="inline-flex items-center gap-1">
                <DollarSign className="h-3.5 w-3.5 text-emerald-300" />
                <span>Tiền mặt khả dụng</span>
              </span>
              <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-200">
                {formatTycoonCompactUsd(meta.cashBalance)}
              </span>
            </div>
            <div className="mt-1 truncate text-base font-extrabold tracking-tight text-white tabular-nums sm:text-lg">
              {formatTycoonUsd(meta.cashBalance)}
            </div>
          </div>

          <div className="rounded-2xl border border-amber-400/25 bg-amber-950/20 px-3 py-2.5">
            <div className="flex items-center justify-between gap-1 text-[11px] font-medium text-amber-200/85">
              <span className="inline-flex items-center gap-1">
                <Landmark className="h-3.5 w-3.5 text-amber-300" />
                <span>Tài sản ròng</span>
              </span>
              <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">
                {formatTycoonCompactUsd(meta.netWorth)}
              </span>
            </div>
            <div className="mt-1 truncate text-base font-extrabold tracking-tight text-amber-100 tabular-nums sm:text-lg">
              {formatTycoonUsd(meta.netWorth)}
            </div>
          </div>
        </div>

        {/* Tab Strip */}
        <div className="flex gap-1.5 overflow-x-auto border-b border-white/[0.07] bg-[#0c1320] px-4 py-2 sm:px-5">
          {tabs.map((tab) => {
            const active = resolvedTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[36px] shrink-0 rounded-xl px-3 text-xs font-semibold transition-all whitespace-nowrap ${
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

        {/* Scrollable Content */}
        <div className="flex-1 space-y-3.5 overflow-y-auto px-4 py-4 sm:px-5">
          {resolvedTab === 'overview' && (
            <>
              {/* Company & Valuation Card */}
              <div className="rounded-2xl border border-white/[0.09] bg-[#121c2e] p-3.5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sky-300">
                      <Building2 className="h-3.5 w-3.5" />
                      <span>Doanh nghiệp / Quỹ chủ quản</span>
                    </div>
                    <div className="mt-1 text-base font-bold text-white">
                      {meta.companyName}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-400">
                      Xuất thân: {meta.origin}
                    </div>
                  </div>
                  <span className="rounded-lg bg-sky-500/15 px-2.5 py-1 text-[11px] font-semibold text-sky-200 ring-1 ring-inset ring-sky-400/30">
                    {meta.stage}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2.5 rounded-xl bg-[#0b121f] p-2.5">
                  <div>
                    <div className="text-[11px] text-slate-400">
                      Định giá hiện tại
                    </div>
                    <div className="mt-0.5 text-sm font-bold text-emerald-200 tabular-nums">
                      {formatTycoonCompactUsd(meta.companyValuation)}
                      <span className="ml-1.5 text-[11px] font-normal text-slate-400">
                        ({formatTycoonUsd(meta.companyValuation)})
                      </span>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>Cổ phần nắm giữ</span>
                      <span className="font-bold text-amber-200 tabular-nums">
                        {ownershipPct}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/[0.08]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400"
                        style={{ width: `${ownershipPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Active Portfolio & M&A Deals */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-300">
                    <TrendingUp className="h-3.5 w-3.5 text-emerald-300" />
                    <span>Danh mục cổ phiếu, dự án &amp; thương vụ M&amp;A</span>
                  </h3>
                  <span className="text-[11px] text-slate-400">
                    {meta.portfolio.length} mục
                  </span>
                </div>

                {meta.portfolio.length > 0 ? (
                  <div className="space-y-2">
                    {meta.portfolio.map((deal, idx) => (
                      <div
                        key={`${deal.name}-${idx}`}
                        className="rounded-xl border border-white/[0.08] bg-[#121c2e]/85 px-3.5 py-2.5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="text-xs font-semibold text-white">
                            {deal.name}
                          </div>
                          {deal.kind && (
                            <span className="rounded bg-white/[0.07] px-2 py-0.5 text-[10px] font-medium text-sky-200">
                              {deal.kind}
                            </span>
                          )}
                        </div>
                        {(deal.stakeOrValue || deal.status) && (
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-300">
                            {deal.stakeOrValue && (
                              <span className="font-medium text-emerald-300">
                                {deal.stakeOrValue}
                              </span>
                            )}
                            {deal.stakeOrValue && deal.status && (
                              <span className="text-slate-500">·</span>
                            )}
                            {deal.status && <span>{deal.status}</span>}
                          </div>
                        )}
                        {deal.note && (
                          <div className="mt-1 text-[11px] text-slate-400">
                            {deal.note}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-white/[0.1] bg-[#101827] px-3.5 py-4 text-center text-xs text-slate-400">
                    Chưa có thương vụ cổ phiếu, dự án hay M&amp;A đang chạy.
                  </div>
                )}
              </div>

              {!isSystemMode && (
                <div className="rounded-xl border border-white/[0.07] bg-[#101827] px-3.5 py-2.5 text-[11px] text-slate-400">
                  <span className="font-semibold text-slate-200">
                    Chế độ Thực Chiến:
                  </span>{' '}
                  Hệ thống dắt mối đang tắt. Mọi bước tiến dựa hoàn toàn vào năng
                  lực đàm phán, dòng tiền và nhân mạch thực tế.
                </div>
              )}
            </>
          )}

          {resolvedTab === 'assets' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-300">
                  <Gem className="h-3.5 w-3.5 text-amber-300" />
                  <span>Tài sản thượng lưu &amp; Bất động sản</span>
                </h3>
                <span className="text-[11px] text-slate-400">
                  {meta.forbesNote || 'Cập nhật theo chính văn'}
                </span>
              </div>

              {meta.assets.length > 0 ? (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {meta.assets.map((asset, idx) => (
                    <div
                      key={`${asset}-${idx}`}
                      className="flex items-start gap-2.5 rounded-xl border border-amber-400/20 bg-[#131d2f] px-3 py-2.5"
                    >
                      <Briefcase className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                      <span className="text-xs leading-relaxed text-slate-100">
                        {asset}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-white/[0.1] bg-[#101827] px-3.5 py-6 text-center text-xs text-slate-400">
                  Chưa sở hữu bất động sản, siêu xe, chuyên cơ hay đồng hồ xa xỉ
                  nào.
                </div>
              )}
            </div>
          )}

          {resolvedTab === 'leads' && isSystemMode && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-200">
                  <Lightbulb className="h-3.5 w-3.5 text-amber-300" />
                  <span>Kèo Hệ Thống Dắt Mối Đang Quét</span>
                </h3>
                <span className="text-[11px] text-amber-300/80">
                  Chỉ bật ở Chế độ Hệ Thống
                </span>
              </div>

              {meta.systemLeads.length > 0 ? (
                <div className="space-y-2.5">
                  {meta.systemLeads.map((lead, idx) => (
                    <div
                      key={`${lead.title}-${idx}`}
                      className="rounded-2xl border border-amber-400/30 bg-gradient-to-br from-[#1b1a14] to-[#121927] p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-xs font-bold leading-snug text-amber-100">
                          {lead.title}
                        </div>
                        <span className="shrink-0 rounded-md bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                          {lead.status === 'done'
                            ? 'Đã chốt'
                            : lead.status === 'skipped'
                              ? 'Bỏ qua'
                              : 'Đang mở'}
                        </span>
                      </div>
                      <div className="mt-2 space-y-1 text-[11px] text-slate-300">
                        {lead.capitalNeeded && (
                          <div>
                            <span className="text-slate-400">Vốn cần thiết: </span>
                            <span className="font-semibold text-emerald-300">
                              {lead.capitalNeeded}
                            </span>
                          </div>
                        )}
                        {lead.expectedReturn && (
                          <div>
                            <span className="text-slate-400">Kỳ vọng: </span>
                            <span className="font-semibold text-amber-200">
                              {lead.expectedReturn}
                            </span>
                          </div>
                        )}
                        {lead.riskNote && (
                          <div>
                            <span className="text-slate-400">Rủi ro ẩn: </span>
                            <span className="text-rose-200/90">{lead.riskNote}</span>
                          </div>
                        )}
                      </div>
                      {onInjectAction && lead.status !== 'done' && (
                        <button
                          type="button"
                          onClick={() => {
                            onInjectAction(
                              `Phân tích sâu và triển khai bước đầu cho kèo: ${lead.title}`,
                            );
                            onClose();
                          }}
                          className="mt-2.5 inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-amber-500/20 px-3 text-[11px] font-semibold text-amber-100 ring-1 ring-inset ring-amber-400/40 transition-colors hover:bg-amber-500/30"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>Theo kèo này ngay</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-amber-400/25 bg-[#111622] px-3.5 py-6 text-center text-xs text-slate-400">
                  Hệ Thống đang quét dữ liệu thị trường — hãy ra lệnh tìm cơ hội
                  mới trong truyện để nhận kèo mới.
                </div>
              )}
            </div>
          )}

          {resolvedTab === 'relations' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-300">
                  <Users className="h-3.5 w-3.5 text-rose-300" />
                  <span>Nhân mạch, Đối tác &amp; Giới thượng lưu</span>
                </h3>
                <span className="text-[11px] text-slate-400">
                  {meta.relationships.length} người
                </span>
              </div>

              {meta.relationships.length > 0 ? (
                <div className="space-y-2">
                  {meta.relationships.map((rel, idx) => (
                    <div
                      key={`${rel.name}-${idx}`}
                      className="rounded-xl border border-white/[0.08] bg-[#121c2e] px-3.5 py-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="truncate text-xs font-bold text-white">
                            {rel.name}
                          </div>
                          <div className="text-[11px] text-sky-200/90">
                            {rel.role}
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5 rounded-lg bg-rose-500/15 px-2 py-1 text-[11px] font-bold text-rose-200 ring-1 ring-inset ring-rose-400/30 tabular-nums">
                          <Heart className="h-3 w-3 fill-rose-400 text-rose-400" />
                          <span>{rel.affinity}%</span>
                        </div>
                      </div>
                      {rel.note && (
                        <div className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
                          {rel.note}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-white/[0.1] bg-[#101827] px-3.5 py-6 text-center text-xs text-slate-400">
                  Chưa ghi nhận đối tác, nhà đầu tư, đối thủ hay nhân vật thân
                  mật nào.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
