import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Coins,
  Compass,
  Landmark,
  MapPin,
  ScrollText,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import type { MvuDongKinhMeta, MvuSnapshot } from '../types/ark';
import {
  createDefaultDongKinhMeta,
  formatDongKinhCurrencyLabel,
} from '../utils/dongKinhMvuHelper';

interface DongKinhMvuProps {
  snapshot: MvuSnapshot | null;
  pageLabel: string;
  mcName?: string;
  onClose: () => void;
  onInjectAction?: (text: string) => void;
}

type DongKinhTabId = 'overview' | 'relations' | 'affairs';

function getAffinityStage(score: number): string {
  if (score >= 80) return 'Tri kỷ chí cốt';
  if (score >= 60) return 'Thân thiết';
  if (score >= 40) return 'Người quen';
  if (score >= 20) return 'Quen biết sơ';
  return 'Xa lạ';
}

function getFameStage(score: number): string {
  if (score >= 80) return 'Nhất ngôn cửu đỉnh';
  if (score >= 60) return 'Có danh có tiếng';
  if (score >= 40) return 'Có chút danh tiếng';
  if (score >= 20) return 'Người quen mặt';
  return 'Vô danh';
}

function DeltaMark({ delta }: { delta?: number }) {
  if (!delta) return null;
  const isUp = delta > 0;
  return (
    <span
      className={`text-[11px] font-bold tabular-nums ${
        isUp ? 'text-[#9e2b25]' : 'text-[#56705c]'
      }`}
    >
      {isUp ? `▲${delta}` : `▼${Math.abs(delta)}`}
    </span>
  );
}

export const DongKinhMvu: React.FC<DongKinhMvuProps> = ({
  snapshot,
  pageLabel,
  mcName,
  onClose,
  onInjectAction,
}) => {
  const [activeTab, setActiveTab] = useState<DongKinhTabId>('overview');

  const meta: MvuDongKinhMeta = useMemo(
    () => snapshot?.dongKinh || createDefaultDongKinhMeta(),
    [snapshot],
  );

  const sortedRelations = useMemo(() => {
    const pinned = ['Yến Nhi', 'Mạnh Nguyên Lão'];
    return [...meta.relations].sort((a, b) => {
      const ia = pinned.indexOf(a.name);
      const ib = pinned.indexOf(b.name);
      if (ia >= 0 || ib >= 0) {
        return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
      }
      return b.affinity - a.affinity;
    });
  }, [meta.relations]);

  const quickActions = useMemo(
    () => [
      {
        label: 'Hỏi Yến Nhi chuyện trong nhà',
        prompt:
          'Ta đón lấy bát trà nóng từ tay Yến Nhi, nhấp một ngụm rồi hỏi nàng hôm nay gạo bột trong nhà còn bao nhiêu và ngoài ngõ có chuyện gì mới.',
      },
      {
        label: 'Sang gặp Mạnh Nguyên Lão',
        prompt:
          'Ta bước ra sân, ghé sang nhà bên thăm Mạnh Nguyên Lão xem hôm qua lão nghe được tích mới nào ở rạp Tây Oa.',
      },
      {
        label: 'Dạo chợ phiên Chùa Tương Quốc',
        prompt:
          'Ta sửa sang lại vạt áo, rời ngõ cầu Kim Lương dạo bước về phía chùa Đại Tương Quốc xem chợ phiên vạn dân hôm nay bày bán những món gì.',
      },
      {
        label: 'Dạo phố Mã Hành & rạp ngõ',
        prompt:
          'Ta thong thả men theo đường lớn về phía phố Mã Hành, ghé xem tiệm trà lầu rượu và nghe ngóng động tĩnh quanh các rạp ngõ câu lan.',
      },
    ],
    [],
  );

  const triggerAction = (prompt: string) => {
    if (!onInjectAction) return;
    onInjectAction(prompt);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Sổ Hành Tung — Đông Kinh Mộng Hoa Lục"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded border border-[#b79b5c] bg-gradient-to-br from-[#f6f0e4] to-[#efe6d4] text-[#2f2b26] shadow-2xl"
        style={{
          boxShadow:
            'inset 0 0 0 3px #f6f0e4, inset 0 0 0 4px #cbbfa6, 0 20px 50px rgba(24, 18, 10, 0.55)',
          fontFamily:
            '"Noto Serif", "Songti SC", "STSong", Georgia, Cambria, "Times New Roman", serif',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header: Vermilion Seal + Title + Song Clock */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#cbbfa6] bg-[#f3ead9]/90 px-4 py-3.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div
              className="flex h-10 w-8 shrink-0 flex-col items-center justify-center rounded-[2px] bg-[#9e2b25] px-1 text-center text-[10px] font-bold leading-[1.1] tracking-tight text-[#fdf6e8] shadow-sm"
              aria-hidden="true"
            >
              <span>BIỆN</span>
              <span>KINH</span>
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <h2 className="text-base font-extrabold tracking-[0.14em] text-[#2f2b26] sm:text-lg">
                  SỔ HÀNH TUNG
                </h2>
                <span className="text-xs font-medium tracking-[0.06em] text-[#5c5449]">
                  Đông Kinh Mộng Hoa Lục
                </span>
              </div>
              <p className="truncate text-[11px] text-[#5c5449]">
                {mcName ? `${mcName} · ` : ''}
                {pageLabel} · {meta.time.solarTerm}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-sm font-bold tracking-wide text-[#9e2b25] tabular-nums">
                {meta.time.date}
              </div>
              <div className="text-[11px] font-medium text-[#5c5449]">
                {meta.time.era} · {meta.time.hour}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng Sổ Hành Tung"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded border border-[#cbbfa6] bg-[#faf5ea] text-[#5c5449] transition-colors hover:border-[#9e2b25] hover:text-[#9e2b25]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Compact Top Strip: Location + Weather + Wealth */}
        <div className="grid grid-cols-1 gap-2 border-b border-[#cbbfa6]/80 bg-[#f8f3e8]/80 px-4 py-2.5 text-xs sm:grid-cols-3 sm:px-6">
          <div className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9e2b25]" />
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#5c5449]">
                Nơi ở hiện tại
              </div>
              <div className="font-semibold text-[#2f2b26]">
                {meta.travel.location}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <Coins className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#35566b]" />
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#5c5449]">
                Túi tiền hiện có
              </div>
              <div className="flex flex-wrap items-baseline gap-1.5 font-bold text-[#35566b] tabular-nums">
                <span>{formatDongKinhCurrencyLabel(meta.wealth)}</span>
                <DeltaMark delta={meta.cashDelta} />
                {meta.silverDelta ? (
                  <span className="text-[11px] font-bold text-[#9e2b25] tabular-nums">
                    ({meta.silverDelta > 0 ? `+${meta.silverDelta}` : meta.silverDelta}{' '}
                    lượng)
                  </span>
                ) : null}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <Compass className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#56705c]" />
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#5c5449]">
                Thiên thời · Điểm đến
              </div>
              <div className="text-[#2f2b26]">
                <span>{meta.time.weather}</span>
                {meta.travel.destination && meta.travel.destination !== 'Chưa định' ? (
                  <span className="text-[#5c5449]">
                    {' '}
                    · Đích: {meta.travel.destination}
                  </span>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        {/* Section Tabs */}
        <nav
          className="flex items-center gap-1 border-b border-[#cbbfa6] bg-[#efe6d4]/70 px-4 pt-2 sm:px-6"
          aria-label="Mục Sổ Hành Tung"
        >
          {(
            [
              {
                id: 'overview',
                label: 'Hành Tung & Tài Sản',
                icon: ScrollText,
              },
              {
                id: 'relations',
                label: `Quan Hệ (${sortedRelations.length}) & Danh Tiếng`,
                icon: Users,
              },
              {
                id: 'affairs',
                label: `Thế Sự & Công Việc (${meta.tasks.todos.length})`,
                icon: Landmark,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-bold tracking-wide transition-colors ${
                  isActive
                    ? 'border-[#9e2b25] text-[#9e2b25]'
                    : 'border-transparent text-[#5c5449] hover:text-[#2f2b26]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
          {activeTab === 'overview' && (
            <>
              {/* Thiên thời & Hành tung */}
              <section className="space-y-2.5">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#9e2b25]">
                  <span className="h-1.5 w-1.5 rotate-45 bg-[#9e2b25]" />
                  <span>Thiên thời &amp; Hành tung</span>
                  <span className="h-px flex-1 bg-gradient-to-r from-[#cbbfa6] to-transparent" />
                </div>
                <div className="grid grid-cols-1 gap-3 rounded border border-[#cbbfa6] bg-[#faf6ec]/80 p-3.5 sm:grid-cols-2">
                  <div>
                    <div className="text-[11px] font-semibold text-[#5c5449]">
                      Thời gian kinh kỳ
                    </div>
                    <div className="mt-0.5 text-sm font-bold text-[#2f2b26]">
                      {meta.time.era} · {meta.time.date} · {meta.time.hour}
                    </div>
                    <div className="mt-1 text-xs text-[#5c5449]">
                      Tiết khí: {meta.time.solarTerm}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold text-[#5c5449]">
                      Thời tiết
                    </div>
                    <div className="mt-0.5 text-sm font-medium text-[#2f2b26]">
                      {meta.time.weather}
                    </div>
                    <div className="mt-1 text-xs text-[#5c5449]">
                      Điểm đến: {meta.travel.destination}
                    </div>
                  </div>
                </div>
              </section>

              {/* Tài sản & Gia sản */}
              <section className="space-y-2.5">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#9e2b25]">
                  <span className="h-1.5 w-1.5 rotate-45 bg-[#9e2b25]" />
                  <span>Túi tiền &amp; Gia sản</span>
                  <span className="h-px flex-1 bg-gradient-to-r from-[#cbbfa6] to-transparent" />
                </div>
                <div className="grid grid-cols-1 gap-3 rounded border border-[#cbbfa6] bg-[#faf6ec]/80 p-3.5 sm:grid-cols-3">
                  <div>
                    <div className="text-[11px] font-semibold text-[#5c5449]">
                      Tiền đồng (1 quán ≈ 1.000 văn)
                    </div>
                    <div className="mt-1 flex items-baseline gap-2 text-lg font-extrabold text-[#35566b] tabular-nums">
                      <span>{meta.wealth.cash.toLocaleString('vi-VN')}</span>
                      <span className="text-xs font-semibold text-[#5c5449]">
                        văn
                      </span>
                      <DeltaMark delta={meta.cashDelta} />
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold text-[#5c5449]">
                      Lượng bạc
                    </div>
                    <div className="mt-1 flex items-baseline gap-2 text-lg font-extrabold text-[#35566b] tabular-nums">
                      <span>{meta.wealth.silver.toLocaleString('vi-VN')}</span>
                      <span className="text-xs font-semibold text-[#5c5449]">
                        lượng
                      </span>
                      <DeltaMark delta={meta.silverDelta} />
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold text-[#5c5449]">
                      Gia sản cố định
                    </div>
                    <div className="mt-1 text-xs leading-relaxed font-medium text-[#2f2b26]">
                      {meta.wealth.estate}
                    </div>
                  </div>
                </div>
              </section>

              {/* Việc hiện tại & Tin đồn nổi bật */}
              <section className="space-y-2.5">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#9e2b25]">
                  <span className="h-1.5 w-1.5 rotate-45 bg-[#9e2b25]" />
                  <span>Động tĩnh hiện tại</span>
                  <span className="h-px flex-1 bg-gradient-to-r from-[#cbbfa6] to-transparent" />
                </div>
                <div className="space-y-2.5 rounded border border-[#cbbfa6] bg-[#faf6ec]/80 p-3.5 text-xs leading-relaxed">
                  <div>
                    <span className="font-bold text-[#2f2b26]">Việc đang làm: </span>
                    <span className="text-[#5c5449]">{meta.tasks.current}</span>
                  </div>
                  <div className="border-t border-dashed border-[#cbbfa6] pt-2">
                    <span className="font-bold text-[#9e2b25]">Tin đồn đầu ngõ: </span>
                    <span className="font-medium text-[#2f2b26]">
                      {meta.affairs.rumor}
                    </span>
                  </div>
                </div>
              </section>

              {/* Quick Preview of Core People */}
              <section className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-1 items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#9e2b25]">
                    <span className="h-1.5 w-1.5 rotate-45 bg-[#9e2b25]" />
                    <span>Người gần gũi</span>
                    <span className="h-px flex-1 bg-gradient-to-r from-[#cbbfa6] to-transparent" />
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('relations')}
                    className="text-[11px] font-semibold text-[#35566b] underline-offset-2 hover:underline"
                  >
                    Xem đủ {sortedRelations.length} người →
                  </button>
                </div>
                <div className="space-y-2 rounded border border-[#cbbfa6] bg-[#faf6ec]/80 p-3.5">
                  {sortedRelations.slice(0, 4).map((rel) => (
                    <div
                      key={rel.name}
                      className="grid grid-cols-[120px_1fr_36px_38px] items-center gap-2.5 text-xs"
                    >
                      <span className="truncate font-bold text-[#2f2b26]">
                        {rel.name}
                      </span>
                      <div className="h-2 overflow-hidden rounded-full bg-[#78684e]/15">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#9e2b25] to-[#b79b5c] transition-all duration-500"
                          style={{ width: `${Math.max(0, Math.min(100, rel.affinity))}%` }}
                        />
                      </div>
                      <span className="text-right font-bold text-[#5c5449] tabular-nums">
                        {rel.affinity}
                      </span>
                      <span className="text-left">
                        <DeltaMark delta={rel.delta} />
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {activeTab === 'relations' && (
            <>
              {/* Sổ Quan Hệ */}
              <section className="space-y-2.5">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#9e2b25]">
                  <span className="h-1.5 w-1.5 rotate-45 bg-[#9e2b25]" />
                  <span>Sổ Quan Hệ ({sortedRelations.length}/10)</span>
                  <span className="h-px flex-1 bg-gradient-to-r from-[#cbbfa6] to-transparent" />
                </div>
                <div className="space-y-2.5">
                  {sortedRelations.map((rel) => (
                    <div
                      key={rel.name}
                      className="rounded border border-[#cbbfa6] bg-[#faf6ec]/85 p-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-baseline gap-2">
                          <span className="text-sm font-bold text-[#2f2b26]">
                            {rel.name}
                          </span>
                          <span className="text-xs font-medium text-[#5c5449]">
                            · {rel.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-semibold text-[#56705c]">
                            {getAffinityStage(rel.affinity)}
                          </span>
                          <span className="font-bold text-[#9e2b25] tabular-nums">
                            {rel.affinity}/100
                          </span>
                          <DeltaMark delta={rel.delta} />
                        </div>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#78684e]/15">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#9e2b25] to-[#b79b5c] transition-all duration-500"
                          style={{ width: `${Math.max(0, Math.min(100, rel.affinity))}%` }}
                        />
                      </div>
                      {rel.recentNote ? (
                        <p className="mt-2 text-xs leading-relaxed text-[#5c5449]">
                          {rel.recentNote}
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
              </section>

              {/* Danh Tiếng 6 Thế Lực */}
              <section className="space-y-2.5">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#9e2b25]">
                  <span className="h-1.5 w-1.5 rotate-45 bg-[#9e2b25]" />
                  <span>Danh Tiếng Lục Giới Biện Kinh</span>
                  <span className="h-px flex-1 bg-gradient-to-r from-[#cbbfa6] to-transparent" />
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {meta.reputation.map((rep) => (
                    <div
                      key={rep.faction}
                      className="rounded border border-[#cbbfa6] bg-[#faf6ec]/85 p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#2f2b26]">
                          {rep.faction}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-extrabold text-[#56705c] tabular-nums">
                            {rep.fame}
                          </span>
                          <DeltaMark delta={rep.delta} />
                        </div>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#78684e]/15">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#56705c] to-[#b79b5c] transition-all duration-500"
                          style={{ width: `${Math.max(0, Math.min(100, rep.fame))}%` }}
                        />
                      </div>
                      <div className="mt-1.5 flex items-baseline justify-between gap-2 text-[11px] text-[#5c5449]">
                        <span>{rep.attitude}</span>
                        <span className="shrink-0 font-semibold text-[#35566b]">
                          {getFameStage(rep.fame)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {activeTab === 'affairs' && (
            <>
              {/* Thế sự kinh thành */}
              <section className="space-y-2.5">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#9e2b25]">
                  <span className="h-1.5 w-1.5 rotate-45 bg-[#9e2b25]" />
                  <span>Thế Sự Kinh Thành</span>
                  <span className="h-px flex-1 bg-gradient-to-r from-[#cbbfa6] to-transparent" />
                </div>
                <div className="space-y-3 rounded border border-[#cbbfa6] bg-[#faf6ec]/85 p-4 text-xs leading-relaxed">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#9e2b25]">
                      Tin đồn phố phường
                    </div>
                    <p className="mt-0.5 text-sm font-semibold text-[#2f2b26]">
                      {meta.affairs.rumor}
                    </p>
                  </div>
                  <div className="grid grid-cols-1 gap-3 border-t border-dashed border-[#cbbfa6] pt-3 sm:grid-cols-3">
                    <div>
                      <div className="font-bold text-[#5c5449]">Tình hình thị trường</div>
                      <p className="mt-0.5 text-[#2f2b26]">{meta.affairs.market}</p>
                    </div>
                    <div>
                      <div className="font-bold text-[#5c5449]">Lệnh giới nghiêm</div>
                      <p className="mt-0.5 text-[#2f2b26]">{meta.affairs.curfew}</p>
                    </div>
                    <div>
                      <div className="font-bold text-[#5c5449]">Tình hình triều chính</div>
                      <p className="mt-0.5 text-[#2f2b26]">
                        {meta.affairs.courtSituation}
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* Công việc & Việc cần làm */}
              <section className="space-y-2.5">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#9e2b25]">
                  <span className="h-1.5 w-1.5 rotate-45 bg-[#9e2b25]" />
                  <span>Công Việc &amp; Việc Cần Làm</span>
                  <span className="h-px flex-1 bg-gradient-to-r from-[#cbbfa6] to-transparent" />
                </div>
                <div className="space-y-3 rounded border border-[#cbbfa6] bg-[#faf6ec]/85 p-4 text-xs">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#5c5449]">
                      Việc hiện tại
                    </div>
                    <p className="mt-1 text-sm font-medium text-[#2f2b26]">
                      {meta.tasks.current}
                    </p>
                  </div>
                  <div className="border-t border-dashed border-[#cbbfa6] pt-3">
                    <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#5c5449]">
                      Danh mục cần lo ({meta.tasks.todos.length}/5)
                    </div>
                    {meta.tasks.todos.length === 0 ? (
                      <p className="mt-1.5 italic text-[#5c5449]">
                        Tạm thời chưa có việc gấp cần lo liệu.
                      </p>
                    ) : (
                      <ul className="mt-2 space-y-2">
                        {meta.tasks.todos.map((todo) => (
                          <li
                            key={todo.title}
                            className="flex flex-col gap-0.5 rounded border border-[#cbbfa6]/80 bg-[#f6f0e4]/70 px-3 py-2"
                          >
                            <span className="font-bold text-[#2f2b26]">
                              {todo.title}
                            </span>
                            {todo.detail ? (
                              <span className="text-[#5c5449]">{todo.detail}</span>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </section>
            </>
          )}

          {/* Contextual Quick Actions */}
          {onInjectAction && (
            <section className="space-y-2 border-t border-dashed border-[#cbbfa6] pt-4">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#5c5449]">
                <Sparkles className="h-3.5 w-3.5 text-[#9e2b25]" />
                <span>Gợi ý hành động nhanh tại Biện Kinh</span>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {quickActions.map((act) => (
                  <button
                    key={act.label}
                    type="button"
                    onClick={() => triggerAction(act.prompt)}
                    className="flex items-center gap-2 rounded border border-[#cbbfa6] bg-[#faf5ea] px-3 py-2 text-left text-xs font-semibold text-[#2f2b26] transition-colors hover:border-[#9e2b25] hover:bg-[#f4e8d2] hover:text-[#9e2b25]"
                  >
                    <BookOpen className="h-3.5 w-3.5 shrink-0 text-[#9e2b25]" />
                    <span className="truncate">{act.label}</span>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
