import { useMemo, useState } from 'react';
import {
  BookOpen,
  Coins,
  Compass,
  Crown,
  Eye,
  Landmark,
  ScrollText,
  Send,
  Shield,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import type {
  MvuCourtConfidant,
  MvuCourtEstateItem,
  MvuCourtFactionMember,
  MvuCourtMeta,
  MvuCourtSchemeItem,
  MvuSnapshot,
} from '../types/ark';
import {
  getDefaultPrestigeLabel,
  getDefaultPrestigeMetricName,
} from '../utils/courtMvuHelper';
import { ResolvedAvatarImage } from './ResolvedAvatarImage';

interface CourtIntrigueMvuProps {
  snapshot: MvuSnapshot | null;
  mcName: string;
  mcAvatarData?: string;
  storyDateLabel?: string;
  currentPageIndex?: number;
  sourcePageIndex?: number | null;
  isLiveStream?: boolean;
  onClose: () => void;
  onInjectAction?: (actionText: string) => void;
}

type CourtTabId = 'identity' | 'factions' | 'estates';

function clampPct(val: number): number {
  return Math.max(0, Math.min(100, Math.round(val)));
}

function getStanceTone(stance?: string, trust = 45, suspicion = 30): {
  label: string;
  textClass: string;
} {
  const s = (stance || '').trim();
  if (/đối\s*địch|thù|hãm\s*hại|nguy/i.test(s) || suspicion >= 70) {
    return { label: s || 'Đối địch', textClass: 'text-rose-300' };
  }
  if (/dè\s*chừng|nghi|cảnh\s*giác|xa\s*cách/i.test(s) || (suspicion >= 50 && trust < 48)) {
    return { label: s || 'Dè chừng', textClass: 'text-amber-300' };
  }
  if (/đồng\s*minh|tâm\s*giao|hậu\s*thuẫn|thân\s*tín/i.test(s) || (trust >= 68 && suspicion <= 35)) {
    return { label: s || 'Đồng minh', textClass: 'text-emerald-300' };
  }
  return { label: s || 'Trung lập', textClass: 'text-stone-300' };
}

function getRiskTone(risk?: string): { label: string; textClass: string } {
  const r = (risk || '').trim();
  if (/cao|hiểm|nguy|gấp/i.test(r)) {
    return { label: `Rủi ro ${r}`, textClass: 'text-rose-300' };
  }
  if (/trung/i.test(r)) {
    return { label: `Rủi ro ${r}`, textClass: 'text-amber-300' };
  }
  if (r) {
    return { label: `Rủi ro ${r}`, textClass: 'text-emerald-300' };
  }
  return { label: 'Rủi ro Trung bình', textClass: 'text-amber-300' };
}

function getStageTone(stage: string): string {
  if (/thành\s*công|hoàn\s*tất|thu\s*lưới/i.test(stage)) return 'text-emerald-300';
  if (/phát\s*giác|bại\s*lộ|nguy|vỡ\s*lở/i.test(stage)) return 'text-rose-300';
  return 'text-amber-200';
}

export function CourtIntrigueMvu({
  snapshot,
  mcName,
  mcAvatarData,
  storyDateLabel,
  currentPageIndex,
  sourcePageIndex,
  isLiveStream,
  onClose,
  onInjectAction,
}: CourtIntrigueMvuProps) {
  const [activeTab, setActiveTab] = useState<CourtTabId>('identity');

  const court: MvuCourtMeta = useMemo(() => {
    if (snapshot?.court) return snapshot.court;
    const title = snapshot?.destiny?.title || 'Thứ Nữ Phủ Định Quốc Công';
    const faction = snapshot?.destiny?.faction || 'Phủ Định Quốc Công';
    const location = snapshot?.destiny?.location || 'Trúc Ảnh Hiên · Kinh Thành';
    const inferredTrack: MvuCourtMeta['track'] =
      /hậu\s*cung|phi\s*tần|cung|tài\s*nhân|quý\s*nhân|chiêu\s*nghi/i.test(
        `${title} ${faction} ${location}`,
      )
        ? 'Hậu Cung'
        : /quan|triều|hàn\s*lâm|ngự\s*sử|mưu\s*sĩ|đông\s*cung|thượng\s*thư/i.test(
              `${title} ${faction} ${location}`,
            )
          ? 'Quan Trường'
          : 'Nội Trạch · Gia Tộc';
    const metricName = getDefaultPrestigeMetricName(inferredTrack);
    return {
      track: inferredTrack,
      rankTitle: title,
      residence: location,
      patron: faction,
      prestige: 36,
      prestigeMetricName: metricName,
      prestigeLabel: getDefaultPrestigeLabel(36, metricName),
      silverLabel: 'Chưa kiểm kê ngân lượng',
      factions: [],
      confidants: [],
      estates: [],
      schemes: [],
    };
  }, [snapshot]);

  const factions: MvuCourtFactionMember[] = useMemo(() => {
    if (court.factions && court.factions.length > 0) return court.factions;
    const rels = snapshot?.relations || [];
    return rels.slice(0, 8).map((r) => {
      const trust =
        typeof r.affinity === 'number'
          ? clampPct(Math.round((r.affinity + 100) / 2))
          : 50;
      const suspicion = clampPct(100 - trust);
      return {
        name: r.name,
        ...(r.kind || r.realm ? { title: r.kind || r.realm } : {}),
        ...(r.faction ? { faction: r.faction } : {}),
        trust,
        suspicion,
        stance: r.attitude || 'Trung lập',
        ...(r.statusNote ? { note: r.statusNote } : {}),
      };
    });
  }, [court.factions, snapshot?.relations]);

  const confidants: MvuCourtConfidant[] = court.confidants || [];
  const estates: MvuCourtEstateItem[] = court.estates || [];
  const schemes: MvuCourtSchemeItem[] = court.schemes || [];
  const objectives = snapshot?.objectives || [];

  const prestigePct = clampPct(court.prestige);
  const metricName =
    court.prestigeMetricName || getDefaultPrestigeMetricName(court.track);
  const prestigeLabel =
    court.prestigeLabel || getDefaultPrestigeLabel(prestigePct, metricName);
  const displayName = snapshot?.destiny?.name || mcName || 'Chủ Nhân';
  const displayDate = court.storyDate || storyDateLabel || '';
  const syncLabel = isLiveStream
    ? 'Đang đồng bộ chương hiện tại'
    : typeof sourcePageIndex === 'number' && typeof currentPageIndex === 'number'
      ? `Chương ${sourcePageIndex + 1}/${Math.max(currentPageIndex + 1, sourcePageIndex + 1)}`
      : 'Đồng bộ 1 chiều từ chính văn';

  const triggerAction = (promptText: string) => {
    if (!onInjectAction) return;
    onInjectAction(promptText);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[92] flex items-end justify-center bg-black/78 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Hồ Sơ Quyền Mưu và Cung Đấu"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border-t border-amber-200/15 bg-[#120e0d] text-stone-100 shadow-2xl sm:rounded-2xl sm:border"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 border-b border-amber-200/12 bg-[#1a1412] px-4 pt-3.5 pb-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-amber-300/25 bg-[#241b17]">
                {mcAvatarData ? (
                  <ResolvedAvatarImage
                    src={mcAvatarData}
                    keyHint={`court-mc-${displayName}`}
                    alt={displayName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-amber-300/80">
                    <Crown className="h-5 w-5" />
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <h2 className="truncate font-serif text-base font-semibold tracking-wide text-amber-100 sm:text-lg">
                    {displayName}
                  </h2>
                  <span className="text-xs font-medium text-amber-300/85">
                    {court.track}
                  </span>
                </div>
                <p className="truncate text-xs text-stone-300">
                  {court.rankTitle}
                  {court.rankGrade ? ` · ${court.rankGrade}` : ''}
                </p>
                <p className="truncate text-[11px] text-stone-400">
                  {[court.residence, displayDate || syncLabel]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng bảng Quyền Mưu và Cung Đấu"
              className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-amber-200/12 bg-[#231b18] text-stone-300 transition hover:border-amber-300/30 hover:text-amber-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-3 rounded-xl border border-amber-200/10 bg-[#140f0e] px-3 py-2.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-amber-200/90">
                {metricName}
                <span className="font-normal text-stone-400">
                  {' '}
                  · {prestigeLabel}
                </span>
              </span>
              <span className="shrink-0 font-semibold tabular-nums text-amber-300">
                {prestigePct}/100
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-stone-800/90">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#8f2424] via-[#c78a3b] to-[#e6be78] transition-all duration-300"
                style={{ width: `${prestigePct}%` }}
              />
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[11px] text-stone-400">
              <span className="truncate">
                Hậu thuẫn:{' '}
                <span className="text-stone-200">{court.patron}</span>
              </span>
              {court.silverLabel && (
                <span className="shrink-0 tabular-nums text-amber-200/90">
                  {court.silverLabel}
                </span>
              )}
            </div>
          </div>

          <div
            className="mt-3 grid grid-cols-3 gap-1.5 rounded-xl bg-[#120d0c] p-1"
            role="tablist"
            aria-label="Phân mục Hồ Sơ Quyền Mưu"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'identity'}
              onClick={() => setActiveTab('identity')}
              className={`flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2 text-xs font-medium transition ${
                activeTab === 'identity'
                  ? 'bg-[#2a1f1a] text-amber-200 shadow-sm ring-1 ring-amber-300/25'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <Crown className="h-3.5 w-3.5 shrink-0" />
              <span>Thân Phận</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'factions'}
              onClick={() => setActiveTab('factions')}
              className={`flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2 text-xs font-medium transition ${
                activeTab === 'factions'
                  ? 'bg-[#2a1f1a] text-amber-200 shadow-sm ring-1 ring-amber-300/25'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <Users className="h-3.5 w-3.5 shrink-0" />
              <span>Phe Phái</span>
              <span className="tabular-nums text-[11px] text-stone-400">
                ({factions.length + confidants.length})
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'estates'}
              onClick={() => setActiveTab('estates')}
              className={`flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2 text-xs font-medium transition ${
                activeTab === 'estates'
                  ? 'bg-[#2a1f1a] text-amber-200 shadow-sm ring-1 ring-amber-300/25'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <ScrollText className="h-3.5 w-3.5 shrink-0" />
              <span>Sản Nghiệp</span>
              <span className="tabular-nums text-[11px] text-stone-400">
                ({estates.length + schemes.length})
              </span>
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3.5 space-y-3.5">
          {activeTab === 'identity' && (
            <>
              {court.headline && (
                <section className="rounded-xl border border-amber-300/18 bg-[#1b1412] p-3.5">
                  <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-amber-300/85">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Gió Mây Nội Trạch · Triều Cục</span>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-stone-200">
                    {court.headline}
                  </p>
                </section>
              )}

              <section className="rounded-xl border border-amber-200/10 bg-[#191311] p-3.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-200">
                  <Landmark className="h-4 w-4 text-amber-300/85" />
                  <span>Thân Phận &amp; Phẩm Hàm Hiện Tại</span>
                </div>
                <dl className="mt-2.5 divide-y divide-amber-200/8 text-xs">
                  <div className="flex items-baseline justify-between gap-3 py-2">
                    <dt className="shrink-0 text-stone-400">Lộ tuyến</dt>
                    <dd className="text-right font-medium text-stone-100">
                      {court.track}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-3 py-2">
                    <dt className="shrink-0 text-stone-400">Tước vị / Phẩm hàm</dt>
                    <dd className="text-right font-medium text-amber-100">
                      {court.rankTitle}
                      {court.rankGrade ? ` · ${court.rankGrade}` : ''}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-3 py-2">
                    <dt className="shrink-0 text-stone-400">Thế lực hậu thuẫn</dt>
                    <dd className="text-right text-stone-200">{court.patron}</dd>
                  </div>
                  {court.residence && (
                    <div className="flex items-baseline justify-between gap-3 py-2">
                      <dt className="shrink-0 text-stone-400">Nơi cư trú</dt>
                      <dd className="text-right text-stone-200">
                        {court.residence}
                      </dd>
                    </div>
                  )}
                  {snapshot?.destiny?.bodyStatus && (
                    <div className="flex items-baseline justify-between gap-3 py-2">
                      <dt className="shrink-0 text-stone-400">Thần thái</dt>
                      <dd className="text-right text-stone-200">
                        {snapshot.destiny.bodyStatus}
                      </dd>
                    </div>
                  )}
                  {court.dowrySummary && (
                    <div className="flex items-baseline justify-between gap-3 py-2">
                      <dt className="shrink-0 text-stone-400">Gia sản nắm giữ</dt>
                      <dd className="text-right text-stone-200">
                        {court.dowrySummary}
                      </dd>
                    </div>
                  )}
                </dl>
              </section>

              {objectives.length > 0 && (
                <section className="rounded-xl border border-amber-200/10 bg-[#191311] p-3.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-amber-200">
                    <Compass className="h-4 w-4 text-amber-300/85" />
                    <span>Trọng Điểm Trước Mắt</span>
                  </div>
                  <div className="mt-2.5 space-y-2">
                    {objectives.slice(0, 4).map((obj, idx) => (
                      <div
                        key={`${obj.title}-${idx}`}
                        className="rounded-lg border border-amber-200/8 bg-[#130f0e] px-3 py-2"
                      >
                        <p className="text-xs font-medium text-stone-100">
                          {obj.title}
                        </p>
                        {(obj.progress || obj.location) && (
                          <p className="mt-1 text-[11px] leading-relaxed text-stone-400">
                            {[obj.progress, obj.location]
                              .filter(Boolean)
                              .join(' · ')}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {onInjectAction && (
                <section className="rounded-xl border border-amber-200/10 bg-[#191311] p-3.5">
                  <div className="text-xs font-semibold text-amber-200">
                    Nước Cờ Nhanh
                  </div>
                  <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() =>
                        triggerAction(
                          `Sắp xếp lễ nghi chỉnh tề, chuẩn bị trà ngon lễ vật để thỉnh an và thăm dò thái độ của ${court.patron}.`,
                        )
                      }
                      className="flex min-h-[44px] items-center justify-between gap-2 rounded-lg border border-amber-200/14 bg-[#221916] px-3 py-2 text-left text-xs text-stone-200 transition hover:border-amber-300/35 hover:text-amber-100"
                    >
                      <span>Thỉnh an &amp; củng cố hậu thuẫn</span>
                      <Send className="h-3.5 w-3.5 shrink-0 text-amber-300/80" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        triggerAction(
                          'Đóng cửa viện, cùng tâm phúc mở sổ sách kiểm kê ngân lượng, của hồi môn và rà soát nhân sự xung quanh.',
                        )
                      }
                      className="flex min-h-[44px] items-center justify-between gap-2 rounded-lg border border-amber-200/14 bg-[#221916] px-3 py-2 text-left text-xs text-stone-200 transition hover:border-amber-300/35 hover:text-amber-100"
                    >
                      <span>Mở sổ sách kiểm kê sản nghiệp</span>
                      <Send className="h-3.5 w-3.5 shrink-0 text-amber-300/80" />
                    </button>
                  </div>
                </section>
              )}
            </>
          )}

          {activeTab === 'factions' && (
            <>
              <section className="rounded-xl border border-amber-200/10 bg-[#191311] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-amber-200">
                    <Eye className="h-4 w-4 text-amber-300/85" />
                    <span>Sơ Đồ Phe Phái · Tín Nhiệm &amp; Cảnh Giác</span>
                  </div>
                  <span className="text-[11px] tabular-nums text-stone-400">
                    {factions.length} nhân vật
                  </span>
                </div>

                {factions.length === 0 ? (
                  <p className="mt-2.5 text-xs text-stone-400">
                    Chưa ghi nhận nhân vật phe phái chủ chốt. Dữ liệu sẽ tự cập nhật khi bạn giao thiệp trong truyện.
                  </p>
                ) : (
                  <div className="mt-3 space-y-2.5">
                    {factions.map((member, idx) => {
                      const trustPct = clampPct(member.trust);
                      const suspPct = clampPct(member.suspicion);
                      const stance = getStanceTone(
                        member.stance,
                        trustPct,
                        suspPct,
                      );
                      return (
                        <div
                          key={`${member.name}-${idx}`}
                          className="rounded-lg border border-amber-200/10 bg-[#130f0e] p-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                                <span className="text-sm font-semibold text-stone-100">
                                  {member.name}
                                </span>
                                {member.title && (
                                  <span className="text-[11px] text-amber-200/80">
                                    {member.title}
                                  </span>
                                )}
                              </div>
                              {member.faction && (
                                <p className="text-[11px] text-stone-400">
                                  {member.faction}
                                </p>
                              )}
                            </div>
                            <span
                              className={`shrink-0 text-xs font-medium ${stance.textClass}`}
                            >
                              {stance.label}
                            </span>
                          </div>

                          <div className="mt-2.5 grid grid-cols-2 gap-3">
                            <div>
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="text-stone-400">Tín nhiệm</span>
                                <span className="font-medium tabular-nums text-emerald-300">
                                  {trustPct}%
                                </span>
                              </div>
                              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-stone-800">
                                <div
                                  className="h-full rounded-full bg-emerald-500/80"
                                  style={{ width: `${trustPct}%` }}
                                />
                              </div>
                            </div>
                            <div>
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="text-stone-400">Cảnh giác</span>
                                <span className="font-medium tabular-nums text-rose-300">
                                  {suspPct}%
                                </span>
                              </div>
                              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-stone-800">
                                <div
                                  className="h-full rounded-full bg-rose-500/80"
                                  style={{ width: `${suspPct}%` }}
                                />
                              </div>
                            </div>
                          </div>

                          {member.note && (
                            <p className="mt-2 text-xs leading-relaxed text-stone-300">
                              {member.note}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className="rounded-xl border border-amber-200/10 bg-[#191311] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-amber-200">
                    <Shield className="h-4 w-4 text-amber-300/85" />
                    <span>Tâm Phúc · Nha Hoàn · Mật Thám Dưới Trướng</span>
                  </div>
                  <span className="text-[11px] tabular-nums text-stone-400">
                    {confidants.length} người
                  </span>
                </div>

                {confidants.length === 0 ? (
                  <p className="mt-2.5 text-xs text-stone-400">
                    Chưa có tâm phúc dưới trướng. Bạn có thể thu phục nha hoàn, ma ma hoặc cài tai mắt theo diễn biến truyện.
                  </p>
                ) : (
                  <div className="mt-3 space-y-2.5">
                    {confidants.map((person, idx) => {
                      const loyaltyPct = clampPct(person.loyalty);
                      return (
                        <div
                          key={`${person.name}-${idx}`}
                          className="rounded-lg border border-amber-200/10 bg-[#130f0e] p-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-baseline gap-x-2">
                                <span className="text-sm font-semibold text-stone-100">
                                  {person.name}
                                </span>
                                <span className="text-[11px] text-amber-200/80">
                                  {person.role}
                                </span>
                              </div>
                              {person.specialty && (
                                <p className="mt-0.5 text-[11px] text-stone-400">
                                  Sở trường: {person.specialty}
                                </p>
                              )}
                            </div>
                            <span className="shrink-0 text-xs font-medium tabular-nums text-emerald-300">
                              Trung thành {loyaltyPct}%
                            </span>
                          </div>

                          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-stone-800">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-amber-500/80 to-emerald-400/85"
                              style={{ width: `${loyaltyPct}%` }}
                            />
                          </div>

                          {(person.assignment || person.status) && (
                            <p className="mt-2 text-xs leading-relaxed text-stone-300">
                              {[person.assignment, person.status]
                                .filter(Boolean)
                                .join(' · ')}
                            </p>
                          )}

                          {onInjectAction && (
                            <div className="mt-2.5 flex justify-end">
                              <button
                                type="button"
                                onClick={() =>
                                  triggerAction(
                                    `Gọi riêng ${person.name} (${person.role}) vào dặn dò, phái đi dò la tin tức và xử lý việc mật dưới trướng.`,
                                  )
                                }
                                className="flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-amber-200/14 bg-[#221916] px-3 text-xs font-medium text-amber-200 transition hover:border-amber-300/35 hover:text-amber-100"
                              >
                                <span>Phái {person.name} dò tin</span>
                                <Send className="h-3 w-3 shrink-0" />
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </>
          )}

          {activeTab === 'estates' && (
            <>
              <section className="rounded-xl border border-amber-200/10 bg-[#191311] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-amber-200">
                    <Coins className="h-4 w-4 text-amber-300/85" />
                    <span>Sản Nghiệp · Của Hồi Môn · Ngân Phiếu</span>
                  </div>
                  <span className="text-[11px] tabular-nums text-stone-400">
                    {estates.length} hạng mục
                  </span>
                </div>

                {(court.silverLabel || court.dowrySummary) && (
                  <div className="mt-2.5 rounded-lg border border-amber-300/14 bg-[#140f0e] px-3 py-2 text-xs">
                    {court.silverLabel && (
                      <p className="font-medium tabular-nums text-amber-200">
                        Ngân lượng hiện có: {court.silverLabel}
                      </p>
                    )}
                    {court.dowrySummary && (
                      <p className="mt-0.5 text-stone-300">
                        {court.dowrySummary}
                      </p>
                    )}
                  </div>
                )}

                {estates.length === 0 ? (
                  <p className="mt-2.5 text-xs text-stone-400">
                    Chưa có điền trang, cửa hiệu hay rương của hồi môn nào được ghi sổ.
                  </p>
                ) : (
                  <div className="mt-3 space-y-2.5">
                    {estates.map((item, idx) => (
                      <div
                        key={`${item.name}-${idx}`}
                        className="rounded-lg border border-amber-200/10 bg-[#130f0e] p-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-stone-100">
                              {item.name}
                            </p>
                            <p className="mt-0.5 text-[11px] text-stone-400">
                              {[item.kind, item.status].filter(Boolean).join(' · ')}
                            </p>
                          </div>
                          {(item.valueLabel || item.yieldLabel) && (
                            <div className="shrink-0 text-right text-[11px] tabular-nums">
                              {item.valueLabel && (
                                <p className="font-medium text-amber-200">
                                  {item.valueLabel}
                                </p>
                              )}
                              {item.yieldLabel && (
                                <p className="text-emerald-300">
                                  {item.yieldLabel}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                        {item.note && (
                          <p className="mt-2 text-xs leading-relaxed text-stone-300">
                            {item.note}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="rounded-xl border border-amber-200/10 bg-[#191311] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-amber-200">
                    <BookOpen className="h-4 w-4 text-amber-300/85" />
                    <span>Mưu Cục &amp; Manh Mối Đang Triển Khai</span>
                  </div>
                  <span className="text-[11px] tabular-nums text-stone-400">
                    {schemes.length} hồ sơ
                  </span>
                </div>

                {schemes.length === 0 ? (
                  <p className="mt-2.5 text-xs text-stone-400">
                    Chưa có mưu cục hay manh mối nào được ghi nhận. Khi bạn bày kế hoặc nắm chứng cứ trong chính văn, hồ sơ sẽ hiện tại đây.
                  </p>
                ) : (
                  <div className="mt-3 space-y-2.5">
                    {schemes.map((scheme, idx) => {
                      const risk = getRiskTone(scheme.riskLevel);
                      const stageClass = getStageTone(scheme.stage);
                      return (
                        <div
                          key={`${scheme.title}-${idx}`}
                          className="rounded-lg border border-amber-200/10 bg-[#130f0e] p-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-stone-100">
                                {scheme.title}
                              </p>
                              <p className="mt-0.5 text-[11px] text-stone-400">
                                {[
                                  scheme.kind || 'Mưu cục',
                                  scheme.target ? `Mục tiêu: ${scheme.target}` : '',
                                ]
                                  .filter(Boolean)
                                  .join(' · ')}
                              </p>
                            </div>
                            <div className="shrink-0 text-right text-[11px]">
                              <p className={`font-medium ${stageClass}`}>
                                {scheme.stage}
                              </p>
                              <p className={risk.textClass}>{risk.label}</p>
                            </div>
                          </div>

                          {scheme.note && (
                            <p className="mt-2 text-xs leading-relaxed text-stone-300">
                              {scheme.note}
                            </p>
                          )}

                          {onInjectAction && (
                            <div className="mt-2.5 flex justify-end">
                              <button
                                type="button"
                                onClick={() =>
                                  triggerAction(
                                    `Bí mật đẩy bước tiếp theo cho "${scheme.title}"${scheme.target ? ` nhắm vào ${scheme.target}` : ''}, giữ kín dấu vết không để đánh rắn động cỏ.`,
                                  )
                                }
                                className="flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-amber-200/14 bg-[#221916] px-3 text-xs font-medium text-amber-200 transition hover:border-amber-300/35 hover:text-amber-100"
                              >
                                <span>Đẩy tiến độ mưu cục</span>
                                <Send className="h-3 w-3 shrink-0" />
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
