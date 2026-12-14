import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Briefcase,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Copy,
  FileSignature,
  Handshake,
  History,
  Loader2,
  MapPin,
  MessageSquareText,
  Music2,
  Pencil,
  Plane,
  Plus,
  RefreshCw,
  Shirt,
  Sparkles,
  Store,
  Ticket,
  TrendingUp,
  UserCheck,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import type {
  ArkState,
  ShowbizBankAccountMode,
  ShowbizContractItem,
  ShowbizContractPartnerTier,
  ShowbizContractPartnerType,
  ShowbizCreatorStats,
  ShowbizEconomyState,
  ShowbizEventInvitation,
  ShowbizPhoneState,
} from '../types/ark';
import {
  acceptShowbizEventInvitation,
  buildContractStoryBridgePrompt,
  buildDeliverableStoryPrompt,
  buildEventMilestoneStoryPrompt,
  buildManagerAvailabilityReport,
  cancelShowbizContract,
  collectManagerCandidates,
  completeContractDeliverable,
  completeShowbizEventMilestone,
  countUnreadContractOffers,
  countUnreadEventInvitations,
  createCustomShowbizContract,
  createOrAttachFeaturingCollab,
  declineShowbizContract,
  declineShowbizEventInvitation,
  detectMainContractConflicts,
  detectStoryFeaturingOffers,
  estimateDeliverableDurationMinutes,
  evaluateContractMarketLeverage,
  formatDurationMinutesVi,
  generateAiInboundContractOffers,
  generateInboundContractOffers,
  getContractPartnerTierLabel,
  getContractPartnerTypeLabel,
  getContractStatusLabel,
  getShowbizEventCategoryLabel,
  markContractOffersViewed,
  markEventInvitationsViewed,
  negotiateShowbizContract,
  resolveShowbizManagerProfile,
  signShowbizContract,
  syncShowbizEventInvitationsWithClock,
  updateShowbizManagerProfile,
} from '../utils/showbizContracts';
import {
  formatSignedPct,
  formatUsd,
} from '../utils/showbizEconomy';
import { formatCompactMediaCount } from '../utils/showbizMediaEngine';
import {
  getShowbizMcProfile,
  resolveShowbizPhoneRuntimeSummary,
} from '../utils/showbizPhone';
import {
  getShowbizRegionMeta,
  resolveShowbizRegion,
} from '../utils/showbizRegionEngine';
import {
  addMinutesToClock,
  formatStoryClock,
  normalizeStoryClock,
} from '../utils/storyClock';
import { useHorizontalDragScroll } from '../utils/useHorizontalDragScroll';
import { useScrollActiveTabIntoView } from '../utils/useScrollActiveTabIntoView';
import { CurrencyInput } from './CurrencyInput';

type PrimarySectionMode = 'contracts' | 'events';
type ContractTab = 'offers' | 'active' | 'history';
type EventTab = 'invited' | 'accepted' | 'history';
type PartnerFilter = 'all' | ShowbizContractPartnerType;

interface ShowbizContractsAppProps {
  state: ArkState;
  phone: ShowbizPhoneState;
  economy: ShowbizEconomyState;
  onUpdateEconomy: (
    updater: (prev: ShowbizEconomyState) => ShowbizEconomyState,
  ) => void;
  onUpdatePhone: (
    updater: (prev: ShowbizPhoneState) => ShowbizPhoneState,
  ) => void;
  onAdvanceStoryClock?: (
    deltaMinutes: number,
    reason: string,
  ) => { prevLabel: string; nextLabel: string } | null;
  onBridgeToStory: (
    storyPrompt: string,
    options?: { autoSend?: boolean },
  ) => void;
  onOpenStocks?: () => void;
  onShowBanner?: (text: string, type?: 'info' | 'err') => void;
}

function getManagerSourceLabel(
  source: NonNullable<ShowbizEconomyState['managerProfile']>['source'],
): string {
  switch (source) {
    case 'story':
      return 'Đồng bộ từ truyện';
    case 'contact':
      return 'Từ danh bạ save';
    case 'chart_ecosystem':
      return 'Hệ sinh thái showbiz';
    case 'custom':
      return 'Đã ghim thủ công';
    default:
      return 'Tự gán theo khu vực';
  }
}

interface ContractCardItemProps {
  item: ShowbizContractItem;
  economy: ShowbizEconomyState;
  companyFounded: boolean;
  onSign: (contract: ShowbizContractItem) => void;
  onNegotiate: (contract: ShowbizContractItem, customNote?: string) => void;
  onDecline: (contract: ShowbizContractItem) => void;
  onCompleteDeliverable: (
    contract: ShowbizContractItem,
    deliverableId: string,
  ) => void;
  onCancel: (contract: ShowbizContractItem) => void;
  onConfigureFeaturing?: (contract: ShowbizContractItem) => void;
  onBridge: (
    contract: ShowbizContractItem,
    mode: 'offer' | 'signed' | 'progress' | 'completed',
  ) => void;
}

const ContractCardItem: React.FC<ContractCardItemProps> = React.memo(
  ({
    item,
    economy,
    companyFounded,
    onSign,
    onNegotiate,
    onDecline,
    onCompleteDeliverable,
    onCancel,
    onConfigureFeaturing,
    onBridge,
  }) => {
    const isOffer = item.status === 'offer' || item.status === 'negotiating';
    const isActive = item.status === 'active';
    const isCompleted = item.status === 'completed';
    const conflictInfo = useMemo(
      () => (isOffer ? detectMainContractConflicts(economy, item) : null),
      [isOffer, economy, item],
    );
    const currentRound = Math.max(item.negotiationRounds || 0, item.currentRound || 0);
    const negMessages = item.negotiationMessages || [];
    const latestTerms = item.latestOfferTerms;
    const displayValueUsd = latestTerms?.totalValueUsd ?? item.totalValueUsd;
    const displayUpfrontUsd = latestTerms?.upfrontUsd ?? item.upfrontUsd;
    const displayTermsSummary = latestTerms?.termsSummary || item.termsSummary;
    const negotiatedGainUsd = Math.max(0, displayValueUsd - (item.initialOfferUsd || displayValueUsd));
    const [counterNote, setCounterNote] = useState('');
    const PartnerIcon =
      item.partnerType === 'fashion_house'
        ? Shirt
        : item.partnerType === 'artist_collab'
          ? Music2
          : Store;
    const statusColor = isOffer
      ? 'text-amber-300'
      : isActive
        ? 'text-emerald-300'
        : isCompleted
          ? 'text-sky-300'
          : 'text-slate-400';

    return (
      <div className="space-y-2.5 rounded-2xl border border-white/[0.08] bg-[#101829]/95 p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <PartnerIcon className="h-3.5 w-3.5 shrink-0 text-amber-300" />
              <span className="truncate text-[13px] font-bold text-slate-50">
                {item.partnerName}
              </span>
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px] text-slate-400">
              <span>{getContractPartnerTypeLabel(item.partnerType)}</span>
              <span aria-hidden="true">·</span>
              <span>{getContractPartnerTierLabel(item.partnerTier)}</span>
              <span aria-hidden="true">·</span>
              <span className={`font-semibold ${statusColor}`}>
                {getContractStatusLabel(item.status)}
              </span>
              {currentRound > 0 && isOffer && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-amber-200 tabular-nums">
                    {currentRound >= 2
                      ? 'Giá chốt cuối (2/2)'
                      : `Đang đàm phán (${currentRound}/2)`}
                  </span>
                </>
              )}
            </div>
            <div className="mt-1 text-xs font-semibold text-slate-200">
              {item.roleTitle}
            </div>
            {(item.featuringArtist || item.linkedTrackTitle || item.sourceOrigin === 'story') && (
              <div className="mt-1 flex flex-wrap items-center gap-1">
                {item.featuringArtist && (
                  <span className="rounded-md bg-fuchsia-500/20 px-1.5 py-0.5 text-[10px] font-bold text-fuchsia-200 ring-1 ring-inset ring-fuchsia-400/35">
                    ft. {item.featuringArtist}
                    {item.featuringRole ? ` · ${item.featuringRole}` : ''}
                  </span>
                )}
                {item.linkedTrackTitle && (
                  <span className="rounded-md bg-sky-500/18 px-1.5 py-0.5 text-[10px] font-semibold text-sky-200 ring-1 ring-inset ring-sky-400/30">
                    Bài: “{item.linkedTrackTitle}”
                  </span>
                )}
                {item.sourceOrigin === 'story' && (
                  <span className="rounded-md bg-emerald-500/18 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-200">
                    Từ cốt truyện
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="shrink-0 text-right">
            <div className="text-[13.5px] font-bold tabular-nums text-emerald-300">
              {formatUsd(displayValueUsd)}
            </div>
            {negotiatedGainUsd > 0 && (
              <div className="text-[10px] font-semibold tabular-nums text-amber-300">
                +{formatUsd(negotiatedGainUsd)} sau đàm phán
              </div>
            )}
            <div className="text-[10.5px] tabular-nums text-slate-400">
              {item.durationTurns} lượt
              {item.paidUsd > 0
                ? ` · Đã trả ${formatUsd(item.paidUsd)}`
                : ` · Cọc ${formatUsd(displayUpfrontUsd)}`}
            </div>
          </div>
        </div>

        {/* Active Music Contracts / Projects Conflict Callout for Offers */}
        {isOffer && conflictInfo && (
          <div
            className={`rounded-xl px-2.5 py-2 ring-1 ring-inset ${
              conflictInfo.conflictLevel === 'high'
                ? 'bg-rose-500/12 ring-rose-400/35'
                : conflictInfo.conflictLevel === 'moderate'
                  ? 'bg-amber-500/10 ring-amber-400/30'
                  : 'bg-emerald-500/10 ring-emerald-400/25'
            }`}
          >
            <div className="flex items-center gap-1.5 text-[10.5px] font-bold">
              <AlertTriangle
                className={`h-3.5 w-3.5 shrink-0 ${
                  conflictInfo.conflictLevel === 'high'
                    ? 'text-rose-300'
                    : conflictInfo.conflictLevel === 'moderate'
                      ? 'text-amber-300'
                      : 'text-emerald-300'
                }`}
              />
              <span
                className={
                  conflictInfo.conflictLevel === 'high'
                    ? 'text-rose-200'
                    : conflictInfo.conflictLevel === 'moderate'
                      ? 'text-amber-200'
                      : 'text-emerald-200'
                }
              >
                Đối chiếu lịch nhạc đang vướng: {conflictInfo.conflictHeadline}
              </span>
            </div>
            {conflictInfo.conflictDetails.length > 0 && (
              <ul className="mt-1 space-y-0.5 pl-4 text-[10px] leading-snug text-slate-200 list-disc">
                {conflictInfo.conflictDetails.slice(0, 4).map((line, idx) => (
                  <li key={idx}>{line}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Manager relay message */}
        <div className="rounded-xl bg-[#0a101e] px-2.5 py-2 ring-1 ring-inset ring-white/[0.06]">
          <div className="flex flex-wrap items-center gap-x-1.5 text-[10.5px] text-amber-200/90">
            <span className="font-semibold">
              {item.managerName}
              {item.managerRole ? ` (${item.managerRole})` : ''} báo lại
            </span>
          </div>
          {item.partnerOutreachNote && (
            <p className="mt-0.5 text-[11px] text-slate-400">
              {item.partnerOutreachNote}
            </p>
          )}
          <p className="mt-1 text-[11.5px] leading-relaxed text-slate-200">
            {item.managerBrief}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">{displayTermsSummary}</p>
        </div>

        {/* Persisted Negotiation History */}
        {(negMessages.length > 0 || (currentRound > 0 && isOffer)) && (
          <div className="space-y-1.5 rounded-xl border border-amber-400/20 bg-[#0b1222] p-2.5">
            <div className="flex items-center justify-between gap-2 text-[10.5px]">
              <span className="font-bold text-amber-200">
                Nhật ký đàm phán đã lưu ({currentRound}/2 vòng)
              </span>
              <span className="font-semibold tabular-nums text-emerald-300">
                Đề nghị mới nhất: {formatUsd(displayValueUsd)}
              </span>
            </div>
            {negMessages.length > 0 ? (
              <div className="space-y-1.5">
                {negMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`rounded-lg px-2 py-1.5 text-[11px] leading-relaxed ${
                      msg.sender === 'partner'
                        ? 'bg-emerald-500/[0.09] text-slate-100 ring-1 ring-inset ring-emerald-400/20'
                        : 'bg-white/[0.04] text-slate-300 ring-1 ring-inset ring-white/[0.06]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[10px]">
                      <span className="font-semibold text-amber-200/90">
                        {msg.senderName}
                      </span>
                      {typeof msg.proposedValueUsd === 'number' && (
                        <span className="font-bold tabular-nums text-emerald-300">
                          {formatUsd(msg.proposedValueUsd)}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5">{msg.text}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-slate-300">
                {item.lastProgressNote ||
                  `Đã hoàn tất vòng ${currentRound}/2 · Mức giá mới nhất: ${formatUsd(displayValueUsd)}.`}
              </p>
            )}
          </div>
        )}

        {/* Impact metrics */}
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-slate-300">
          <span className="tabular-nums text-sky-300">
            +{formatCompactMediaCount(item.fameBoostFollowers)} follower
          </span>
          {item.fameBoostListeners > 0 && (
            <>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span className="tabular-nums text-emerald-300">
                +{formatCompactMediaCount(item.fameBoostListeners)} nghe/tháng
              </span>
            </>
          )}
          {companyFounded && (
            <>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span className="tabular-nums text-amber-300">
                Cổ phiếu thương hiệu{' '}
                {formatSignedPct(item.stockImpactPct)}
              </span>
            </>
          )}
          <span aria-hidden="true" className="text-slate-600">
            ·
          </span>
          <span className="text-slate-400">
            Nhận vào{' '}
            {item.account === 'company' ? 'Quỹ Công ty' : 'Ví cá nhân'}
          </span>
        </div>

        {/* Progress & deliverables */}
        {(isActive || isCompleted) && (
          <div className="space-y-1.5 rounded-xl bg-[#0a101e] p-2.5 ring-1 ring-inset ring-white/[0.06]">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-slate-300">
                Tiến độ triển khai
              </span>
              <span className="font-bold tabular-nums text-emerald-300">
                {item.progressPct}%
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
              <div
                className="h-full rounded-full bg-emerald-400 transition-[width] duration-300"
                style={{
                  width: `${Math.min(100, Math.max(0, item.progressPct))}%`,
                }}
              />
            </div>
            <div className="space-y-1.5 pt-1">
              {item.deliverables.map((del) => {
                const durMin =
                  del.durationMinutes ||
                  estimateDeliverableDurationMinutes(del.label, item.partnerType);
                return (
                  <div
                    key={del.id}
                    className="flex items-center justify-between gap-2 text-[11.5px]"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-1.5">
                      <CheckCircle2
                        className={`h-3.5 w-3.5 shrink-0 ${
                          del.done ? 'text-emerald-400' : 'text-slate-600'
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <div
                          className={`truncate ${
                            del.done
                              ? 'text-slate-400 line-through'
                              : 'text-slate-200'
                          }`}
                        >
                          {del.label}
                        </div>
                        {!del.done && isActive && (
                          <div className="inline-flex items-center gap-1 text-[10px] text-slate-400">
                            <Clock className="h-2.5 w-2.5 shrink-0 text-sky-300/80" />
                            <span>Dự kiến {formatDurationMinutesVi(durMin)} · Đưa thẳng vào truyện</span>
                          </div>
                        )}
                      </div>
                    </div>
                    {isActive && !del.done && (
                      <button
                        type="button"
                        onClick={() => onCompleteDeliverable(item, del.id)}
                        className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-lg bg-emerald-500/22 px-2.5 text-[10.5px] font-bold text-emerald-100 ring-1 ring-inset ring-emerald-400/40 hover:bg-emerald-500/32 whitespace-nowrap"
                      >
                        <span>Hoàn thành</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Optional counter-proposal note before next negotiation round */}
        {isOffer && currentRound < 2 && (
          <input
            type="text"
            value={counterNote}
            onChange={(e) => setCounterNote(e.target.value)}
            placeholder={`Ghi chú ép giá vòng ${currentRound + 1}/2 gửi qua ${item.managerName} (tùy chọn)...`}
            className="min-h-[36px] w-full rounded-xl bg-[#080e1b] px-2.5 text-[11.5px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.09] focus:outline-none focus:ring-amber-400/45"
          />
        )}

        {/* Action buttons */}
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          {isOffer && (
            <>
              <button
                type="button"
                onClick={() => onSign(item)}
                className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1 rounded-xl bg-emerald-500/24 px-3 text-[11.5px] font-bold text-emerald-100 ring-1 ring-inset ring-emerald-400/45 hover:bg-emerald-500/34 whitespace-nowrap"
              >
                <Handshake className="h-3.5 w-3.5 shrink-0" />
                <span>{currentRound > 0 ? 'Ký chốt ngay' : 'Ký hợp đồng'}</span>
              </button>
              <button
                type="button"
                disabled={currentRound >= 2}
                onClick={() => {
                  const note = counterNote.trim();
                  onNegotiate(item, note || undefined);
                  if (note) setCounterNote('');
                }}
                className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-xl bg-amber-500/18 px-3 text-[11.5px] font-semibold text-amber-100 ring-1 ring-inset ring-amber-400/35 hover:bg-amber-500/28 disabled:opacity-45 whitespace-nowrap"
              >
                <TrendingUp className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {currentRound >= 2
                    ? 'Đã chốt giá (2/2)'
                    : `Đàm phán (${currentRound}/2)`}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onDecline(item)}
                className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-xl bg-white/[0.04] px-2.5 text-[11px] font-medium text-slate-300 ring-1 ring-inset ring-white/[0.08] hover:bg-rose-500/18 hover:text-rose-200 whitespace-nowrap"
              >
                <X className="h-3.5 w-3.5 shrink-0" />
                <span>Từ chối</span>
              </button>
            </>
          )}

          {isActive && (
            <button
              type="button"
              onClick={() => onCancel(item)}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-white/[0.04] px-2.5 text-[11px] font-medium text-slate-400 ring-1 ring-inset ring-white/[0.08] hover:bg-rose-500/18 hover:text-rose-200 whitespace-nowrap"
            >
              <span>Hủy hợp đồng</span>
            </button>
          )}

          {item.partnerType === 'artist_collab' &&
            (isOffer || isActive) &&
            onConfigureFeaturing && (
              <button
                type="button"
                onClick={() => onConfigureFeaturing(item)}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-fuchsia-500/18 px-2.5 text-[11px] font-semibold text-fuchsia-100 ring-1 ring-inset ring-fuchsia-400/35 hover:bg-fuchsia-500/28 whitespace-nowrap"
              >
                <Music2 className="h-3.5 w-3.5 shrink-0" />
                <span>{item.linkedTrackTitle ? 'Đổi bài Ft.' : 'Gắn bài Ft.'}</span>
              </button>
            )}

          <button
            type="button"
            onClick={() =>
              onBridge(
                item,
                isOffer
                  ? 'offer'
                  : isCompleted
                    ? 'completed'
                    : item.progressPct > 0
                      ? 'progress'
                      : 'signed',
              )
            }
            className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-sky-500/14 px-2.5 text-[11px] font-semibold text-sky-200 ring-1 ring-inset ring-sky-400/30 hover:bg-sky-500/24 whitespace-nowrap"
          >
            <MessageSquareText className="h-3.5 w-3.5 shrink-0" />
            <span>Đưa vào truyện</span>
          </button>
        </div>
      </div>
    );
  },
);
ContractCardItem.displayName = 'ContractCardItem';

export const ShowbizContractsApp: React.FC<ShowbizContractsAppProps> = React.memo(
  ({
    state,
    phone,
    economy,
    onUpdateEconomy,
    onUpdatePhone,
    onAdvanceStoryClock,
    onBridgeToStory,
    onOpenStocks,
    onShowBanner,
  }) => {
    const mc = useMemo(
      () => getShowbizMcProfile(state),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [
        state.player,
        state.companions,
        state.activeCompanionId,
        state.activeStoryCompanionId,
        state.showbizPhone?.customDisplayName,
        state.showbizPhone?.customHandle,
      ],
    );
    const activeRegion = useMemo(
      () => resolveShowbizRegion(state, phone),
      [state, phone],
    );
    const regionMeta = useMemo(
      () => getShowbizRegionMeta(activeRegion),
      [activeRegion],
    );
    const runtime = useMemo(
      () => resolveShowbizPhoneRuntimeSummary(state.config),
      [state.config],
    );
    const manager = useMemo(
      () => resolveShowbizManagerProfile(state, phone, economy),
      [state, phone, economy],
    );
    const managerCandidates = useMemo(
      () => collectManagerCandidates(state, phone),
      [state, phone],
    );
    const leverage = useMemo(
      () => evaluateContractMarketLeverage(state, phone, economy),
      [state, phone, economy],
    );
    const storyClock = useMemo(
      () => normalizeStoryClock(state.memory?.storyClock),
      [state.memory?.storyClock],
    );
    const formattedClock = useMemo(
      () => formatStoryClock(storyClock),
      [storyClock],
    );

    const [sectionMode, setSectionMode] = useState<PrimarySectionMode>('contracts');
    const [subTab, setSubTab] = useState<ContractTab>('offers');
    const [eventTab, setEventTab] = useState<EventTab>('invited');
    const [partnerFilter, setPartnerFilter] = useState<PartnerFilter>('all');
    const sectionModeTabsRef = useScrollActiveTabIntoView(sectionMode);
    const sectionModeTabsDrag = useHorizontalDragScroll(sectionModeTabsRef);
    const subTabsRef = useScrollActiveTabIntoView(subTab);
    const subTabsDrag = useHorizontalDragScroll(subTabsRef);
    const eventTabsRef = useScrollActiveTabIntoView(eventTab);
    const eventTabsDrag = useHorizontalDragScroll(eventTabsRef);
    const partnerFilterRef = useScrollActiveTabIntoView(partnerFilter);
    const partnerFilterDrag = useHorizontalDragScroll(partnerFilterRef);
    const [aiLoading, setAiLoading] = useState(false);

    // Manager editor drawer & auto-generated availability report
    const [managerEditOpen, setManagerEditOpen] = useState(false);
    const [managerReportOpen, setManagerReportOpen] = useState(false);
    const [copiedManagerReport, setCopiedManagerReport] = useState(false);
    const managerReport = useMemo(
      () => buildManagerAvailabilityReport(state, phone, economy),
      [state, phone, economy],
    );
    const handleCopyManagerReport = useCallback(() => {
      const text = managerReport.text;
      const done = () => {
        setCopiedManagerReport(true);
        onShowBanner?.('Đã copy báo cáo lịch trống gửi Quản lý!', 'info');
        window.setTimeout(() => setCopiedManagerReport(false), 2200);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(text)
          .then(done)
          .catch(() => {
            try {
              const ta = document.createElement('textarea');
              ta.value = text;
              ta.style.position = 'fixed';
              ta.style.opacity = '0';
              document.body.appendChild(ta);
              ta.select();
              document.execCommand('copy');
              document.body.removeChild(ta);
              done();
            } catch {
              onShowBanner?.('Không thể copy tự động — bạn có thể bôi đen đoạn báo cáo để copy.', 'err');
            }
          });
      } else {
        try {
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
          done();
        } catch {
          onShowBanner?.('Không thể copy tự động — bạn có thể bôi đen đoạn báo cáo để copy.', 'err');
        }
      }
    }, [managerReport.text, onShowBanner]);
    const [managerNameDraft, setManagerNameDraft] = useState(manager.name);
    const [managerRoleDraft, setManagerRoleDraft] = useState(manager.roleTitle);
    const [managerAgencyDraft, setManagerAgencyDraft] = useState(
      manager.agencyName || '',
    );

    // Custom deal drawer
    const [customOpen, setCustomOpen] = useState(false);
    const [customType, setCustomType] =
      useState<ShowbizContractPartnerType>('brand');
    const [customTier, setCustomTier] =
      useState<ShowbizContractPartnerTier>('mid_tier');
    const [customPartner, setCustomPartner] = useState('');
    const [customRole, setCustomRole] = useState('');
    const [customValue, setCustomValue] = useState<number>(25000);
    const [customTerms, setCustomTerms] = useState('');
    const [customSignNow, setCustomSignNow] = useState(true);

    // 2-Way Featuring (ft.) Music Collab Drawer
    const [featOpen, setFeatOpen] = useState(false);
    const [featEditingContractId, setFeatEditingContractId] = useState<string>('');
    const [featArtist, setFeatArtist] = useState('');
    const [featRole, setFeatRole] = useState('Góp giọng Verse & Hook (ft.)');
    const [featTrackTitle, setFeatTrackTitle] = useState('');
    const [featSelectedWavId, setFeatSelectedWavId] = useState('');
    const [featSelectedReleaseId, setFeatSelectedReleaseId] = useState('');
    const [featValueUsd, setFeatValueUsd] = useState<number>(45000);
    const [featRoyaltyPct, setFeatRoyaltyPct] = useState<number>(25);
    const [featActivateNow, setFeatActivateNow] = useState(true);

    const studioWavFiles = economy.studioWavFiles || [];
    const musicReleases = phone.musicReleases || [];
    const quickContactArtists = useMemo(
      () =>
        (phone.contacts || [])
          .filter((c) => c.name && c.name.trim().length >= 2)
          .slice(0, 8),
      [phone.contacts],
    );

    // Signing account preference per session
    const [signAccount, setSignAccount] = useState<ShowbizBankAccountMode>(
      economy.companyFounded ? 'company' : 'personal',
    );

    const contracts = economy.contracts || [];
    const offersList = useMemo(
      () =>
        contracts.filter(
          (c) => c.status === 'offer' || c.status === 'negotiating',
        ),
      [contracts],
    );
    const activeList = useMemo(
      () => contracts.filter((c) => c.status === 'active'),
      [contracts],
    );
    const historyList = useMemo(
      () =>
        contracts.filter(
          (c) =>
            c.status === 'completed' ||
            c.status === 'declined' ||
            c.status === 'cancelled',
        ),
      [contracts],
    );

    const visibleList = useMemo(() => {
      const base =
        subTab === 'offers'
          ? offersList
          : subTab === 'active'
            ? activeList
            : historyList;
      if (partnerFilter === 'all') return base;
      return base.filter((c) => c.partnerType === partnerFilter);
    }, [subTab, offersList, activeList, historyList, partnerFilter]);

    const events = economy.eventInvitations || [];
    const invitedEvents = useMemo(
      () => events.filter((e) => e.status === 'invited'),
      [events],
    );
    const acceptedEvents = useMemo(
      () => events.filter((e) => e.status === 'accepted'),
      [events],
    );
    const historyEvents = useMemo(
      () =>
        events.filter(
          (e) => e.status === 'completed' || e.status === 'declined',
        ),
      [events],
    );
    const visibleEvents = useMemo(
      () =>
        eventTab === 'invited'
          ? invitedEvents
          : eventTab === 'accepted'
            ? acceptedEvents
            : historyEvents,
      [eventTab, invitedEvents, acceptedEvents, historyEvents],
    );

    const brandStock = useMemo(
      () =>
        economy.companyFounded
          ? economy.marketAssets.find(
              (a) => a.id === 'stk_story_company' || a.isStoryLinked,
            ) || null
          : null,
      [economy.companyFounded, economy.marketAssets],
    );

    const totalEarnedFromContracts = useMemo(() => {
      const computed = contracts.reduce((sum, c) => sum + (c.paidUsd || 0), 0);
      return Math.max(computed, economy.totalDisbursedUsd || 0);
    }, [contracts, economy.totalDisbursedUsd]);

    const applyEconomyAndStats = useCallback(
      (
        nextEconomy: ShowbizEconomyState,
        nextCreatorStats?: ShowbizCreatorStats,
      ) => {
        if (nextCreatorStats) {
          onUpdatePhone((prev) => ({
            ...prev,
            economy: nextEconomy,
            creatorStats: nextCreatorStats,
          }));
        } else {
          onUpdateEconomy(() => nextEconomy);
        }
      },
      [onUpdateEconomy, onUpdatePhone],
    );

    const unreadOffersCount = useMemo(
      () => countUnreadContractOffers(economy),
      [economy],
    );
    const unreadEventsCount = useMemo(
      () => countUnreadEventInvitations(economy),
      [economy],
    );

    // Mark offers viewed automatically when the player is on the Offers sub-tab
    useEffect(() => {
      if (sectionMode !== 'contracts' || subTab !== 'offers' || unreadOffersCount <= 0) return;
      const timer = window.setTimeout(() => {
        onUpdateEconomy((prev) => markContractOffersViewed(prev));
      }, 220);
      return () => window.clearTimeout(timer);
    }, [sectionMode, subTab, unreadOffersCount, onUpdateEconomy]);

    // Mark event invitations viewed when user opens Events tab
    useEffect(() => {
      if (sectionMode !== 'events' || eventTab !== 'invited' || unreadEventsCount <= 0) return;
      const timer = window.setTimeout(() => {
        onUpdateEconomy((prev) => markEventInvitationsViewed(prev));
      }, 220);
      return () => window.clearTimeout(timer);
    }, [sectionMode, eventTab, unreadEventsCount, onUpdateEconomy]);

    // Auto-populate eligible major event invitations based on storyClock when opening Events tab if empty
    const autoScannedEventsRef = useRef(false);
    useEffect(() => {
      if (sectionMode !== 'events' || autoScannedEventsRef.current) return;
      autoScannedEventsRef.current = true;
      const res = syncShowbizEventInvitationsWithClock(state, phone, economy);
      if (res.added.length > 0) {
        onUpdateEconomy(() => res.nextEconomy);
      }
    }, [sectionMode, state, phone, economy, onUpdateEconomy]);

    const latestRef = useRef({ state, phone, economy, signAccount, mcName: mc.name });
    latestRef.current = { state, phone, economy, signAccount, mcName: mc.name };

    // Auto-detect story-born Featuring (ft.) offers when turns advance
    const lastFeatScanTurnCountRef = useRef<number>(-1);
    useEffect(() => {
      const turnCount = state.turns?.length || 0;
      if (turnCount === 0 || lastFeatScanTurnCountRef.current === turnCount) return;
      lastFeatScanTurnCountRef.current = turnCount;
      const detected = detectStoryFeaturingOffers(state, phone, economy);
      if (detected.addedCount > 0) {
        onUpdateEconomy((prev) => ({
          ...prev,
          contracts: detected.contracts,
        }));
      }
    }, [state, phone, economy, onUpdateEconomy]);

    const handleFetchLocalOffers = () => {
      const storyFt = detectStoryFeaturingOffers(state, phone, economy);
      const baseEco: ShowbizEconomyState =
        storyFt.addedCount > 0
          ? { ...economy, contracts: storyFt.contracts }
          : economy;
      const res = generateInboundContractOffers(state, phone, baseEco, {
        count: 2,
        focusType: partnerFilter,
      });
      onUpdateEconomy(() => res.nextEconomy);
      setSubTab('offers');
      const totalAdded = res.added.length + storyFt.addedCount;
      onShowBanner?.(
        totalAdded > 0
          ? `${res.manager.name} vừa cập nhật ${totalAdded} lời mời mới${storyFt.addedCount > 0 ? ` (gồm ${storyFt.addedCount} kèo ft. từ cốt truyện)` : ''}.`
          : 'Các đối tác phù hợp hiện đã có trong hộp lời mời hoặc đang triển khai.',
        'info',
      );
    };

    const handleOpenFeaturingForContract = useCallback(
      (contract: ShowbizContractItem) => {
        setFeatEditingContractId(contract.id);
        setFeatArtist(contract.featuringArtist || contract.partnerName || '');
        setFeatRole(contract.featuringRole || 'Góp giọng Verse & Hook (ft.)');
        setFeatTrackTitle(contract.linkedTrackTitle || '');
        setFeatSelectedWavId(contract.linkedWavId || '');
        setFeatSelectedReleaseId(contract.linkedReleaseId || '');
        setFeatValueUsd(contract.totalValueUsd || 45000);
        setFeatRoyaltyPct(contract.royaltyPct || 25);
        setFeatActivateNow(contract.status === 'active');
        setFeatOpen(true);
      },
      [],
    );

    const handleSaveFeaturingCollab = (alsoBridgeToStory: boolean) => {
      const res = createOrAttachFeaturingCollab(state, phone, economy, {
        featuringArtist: featArtist,
        featuringRole: featRole,
        trackTitle: featTrackTitle,
        linkedWavId: featSelectedWavId || undefined,
        linkedReleaseId: featSelectedReleaseId || undefined,
        existingContractId: featEditingContractId || undefined,
        totalValueUsd: featValueUsd,
        royaltyPct: featRoyaltyPct,
        sourceOrigin: 'phone',
        activateImmediately: featActivateNow,
      });
      if (!res.ok) {
        onShowBanner?.(res.error, 'err');
        return;
      }
      onUpdatePhone(() => res.nextPhone);
      setFeatOpen(false);
      setFeatEditingContractId('');
      setSubTab(featActivateNow ? 'active' : 'offers');
      if (alsoBridgeToStory) {
        onBridgeToStory(res.storyBridgePrompt, { autoSend: true });
      }
      onShowBanner?.(
        `Đã đồng bộ 2 chiều kèo Featuring "${res.contract.linkedTrackTitle}" (ft. ${res.contract.featuringArtist}) giữa Hợp đồng, Studio & Cốt truyện!`,
        'info',
      );
    };

    const handleFetchAiOffers = async () => {
      if (aiLoading) return;
      setAiLoading(true);
      try {
        const res = await generateAiInboundContractOffers(
          state,
          phone,
          economy,
          partnerFilter,
        );
        onUpdateEconomy(() => res.nextEconomy);
        setSubTab('offers');
        onShowBanner?.(res.note, 'info');
      } finally {
        setAiLoading(false);
      }
    };

    const handleOpenManagerEdit = () => {
      setManagerNameDraft(manager.name);
      setManagerRoleDraft(manager.roleTitle);
      setManagerAgencyDraft(manager.agencyName || '');
      setManagerEditOpen((v) => !v);
    };

    const handleSaveManager = () => {
      if (!managerNameDraft.trim()) {
        onShowBanner?.('Hãy nhập tên quản lý đại diện.', 'err');
        return;
      }
      onUpdateEconomy((prev) =>
        updateShowbizManagerProfile(prev, {
          name: managerNameDraft,
          roleTitle: managerRoleDraft,
          agencyName: managerAgencyDraft,
          source: 'custom',
          pinnedByUser: true,
        }),
      );
      setManagerEditOpen(false);
      onShowBanner?.(
        `Đã cập nhật quản lý đại diện: ${managerNameDraft.trim()}.`,
        'info',
      );
    };

    const handleAutoSyncManager = () => {
      const unpinnedEco: ShowbizEconomyState = {
        ...economy,
        managerProfile: economy.managerProfile
          ? { ...economy.managerProfile, pinnedByUser: false }
          : undefined,
      };
      const detected = resolveShowbizManagerProfile(state, phone, unpinnedEco);
      onUpdateEconomy((prev) =>
        updateShowbizManagerProfile(prev, {
          name: detected.name,
          roleTitle: detected.roleTitle,
          agencyName: detected.agencyName,
          source: detected.source,
          contactId: detected.contactId,
          pinnedByUser: false,
        }),
      );
      setManagerNameDraft(detected.name);
      setManagerRoleDraft(detected.roleTitle);
      setManagerAgencyDraft(detected.agencyName || '');
      setManagerEditOpen(false);
      onShowBanner?.(
        `Đã tự đồng bộ quản lý từ mạch truyện/save: ${detected.name}.`,
        'info',
      );
    };

    const handleNegotiate = useCallback(
      (contract: ShowbizContractItem, customNote?: string) => {
        const cur = latestRef.current;
        const res = negotiateShowbizContract(
          cur.state,
          cur.phone,
          cur.economy,
          contract.id,
          customNote,
        );
        if (!res.ok) {
          onShowBanner?.(res.error, 'err');
          return;
        }
        onUpdateEconomy(() => res.nextEconomy);
        onShowBanner?.(res.message, 'info');
      },
      [onUpdateEconomy, onShowBanner],
    );

    const handleSign = useCallback(
      (contract: ShowbizContractItem) => {
        const cur = latestRef.current;
        const effectiveAccount: ShowbizBankAccountMode =
          cur.signAccount === 'company' && cur.economy.companyFounded
            ? 'company'
            : 'personal';
        const res = signShowbizContract(
          cur.state,
          cur.phone,
          cur.economy,
          contract.id,
          effectiveAccount,
        );
        if (!res.ok) {
          onShowBanner?.(res.error, 'err');
          return;
        }
        applyEconomyAndStats(res.nextEconomy, res.nextCreatorStats);
        setSubTab('active');
        onShowBanner?.(res.message, 'info');
      },
      [applyEconomyAndStats, onShowBanner],
    );

    const handleDecline = useCallback(
      (contract: ShowbizContractItem) => {
        const res = declineShowbizContract(latestRef.current.economy, contract.id);
        if (!res.ok) {
          onShowBanner?.(res.error, 'err');
          return;
        }
        onUpdateEconomy(() => res.nextEconomy);
        onShowBanner?.(
          `${contract.managerName} đã phản hồi từ chối lời mời của ${contract.partnerName}.`,
          'info',
        );
      },
      [onUpdateEconomy, onShowBanner],
    );

    const handleCompleteDeliverable = useCallback(
      (contract: ShowbizContractItem, deliverableId: string) => {
        const cur = latestRef.current;
        const res = completeContractDeliverable(
          cur.phone,
          cur.economy,
          contract.id,
          deliverableId,
        );
        if (!res.ok) {
          onShowBanner?.(res.error, 'err');
          return;
        }
        const safeDelta = Math.max(15, Math.round(res.durationMinutes || 0));
        const baseClock = normalizeStoryClock(cur.state.memory?.storyClock);
        const projectedNextLabel = formatStoryClock(
          addMinutesToClock(baseClock, safeDelta),
        ).shortDateTime;
        const storyPrompt = buildDeliverableStoryPrompt(
          res.contract,
          res.deliverableLabel,
          cur.mcName,
          res.durationMinutes,
          projectedNextLabel,
          res.completedContract,
          res.payoutUsd,
        );
        // Optimistic UI: close phone immediately on Frame 1 before mutating state & persisting in background
        onBridgeToStory(storyPrompt, { autoSend: true });
        window.setTimeout(() => {
          applyEconomyAndStats(res.nextEconomy, res.nextCreatorStats);
          onAdvanceStoryClock?.(
            res.durationMinutes,
            `Thực hiện hạng mục "${res.deliverableLabel}" (${contract.partnerName})`,
          );
          if (res.completedContract) {
            onShowBanner?.(
              `Hoàn tất 100% hợp đồng ${contract.partnerName} · Tất toán ${formatUsd(res.payoutUsd)} & đưa cảnh làm việc vào truyện!`,
              'info',
            );
          } else {
            onShowBanner?.(
              `Hoàn thành hạng mục (${res.contract.progressPct}%) · +${formatDurationMinutesVi(res.durationMinutes)} & chuyển thẳng vào mạch truyện.`,
              'info',
            );
          }
        }, 0);
      },
      [applyEconomyAndStats, onAdvanceStoryClock, onBridgeToStory, onShowBanner],
    );

    const handleScanEventInvitations = useCallback(() => {
      const cur = latestRef.current;
      const res = syncShowbizEventInvitationsWithClock(
        cur.state,
        cur.phone,
        cur.economy,
        { forceScan: true },
      );
      setEventTab('invited');
      window.setTimeout(() => {
        onUpdateEconomy(() => res.nextEconomy);
        onShowBanner?.(
          res.added.length > 0
            ? `Nhận được ${res.added.length} thư mời sự kiện / lễ hội mới phù hợp lịch & tầm ảnh hưởng!`
            : 'Hiện chưa có thêm thư mời sự kiện nào mở lịch trong tháng này. Hãy nâng độ phủ BXH hoặc đợi sang tháng kế tiếp.',
          'info',
        );
      }, 0);
    }, [onUpdateEconomy, onShowBanner]);

    const handleAcceptEvent = useCallback(
      (ev: ShowbizEventInvitation) => {
        const cur = latestRef.current;
        const res = acceptShowbizEventInvitation(
          cur.state,
          cur.phone,
          cur.economy,
          ev.id,
        );
        if (!res.ok) {
          onShowBanner?.(res.error, 'err');
          return;
        }
        setEventTab('accepted');
        window.setTimeout(() => {
          onUpdateEconomy(() => res.nextEconomy);
          onShowBanner?.(
            `Đã xác nhận tham dự ${ev.name}! Lịch trình 3 chặng (bay, thảm đỏ/sự kiện chính, after-party) đã sẵn sàng.`,
            'info',
          );
        }, 0);
      },
      [onUpdateEconomy, onShowBanner],
    );

    const handleDeclineEvent = useCallback(
      (ev: ShowbizEventInvitation) => {
        const res = declineShowbizEventInvitation(latestRef.current.economy, ev.id);
        if (!res.ok) {
          onShowBanner?.(res.error, 'err');
          return;
        }
        window.setTimeout(() => {
          onUpdateEconomy(() => res.nextEconomy);
          onShowBanner?.(`Đã gửi thư hồi đáp từ chối ${ev.name}.`, 'info');
        }, 0);
      },
      [onUpdateEconomy, onShowBanner],
    );

    const handleCompleteEventMilestone = useCallback(
      (ev: ShowbizEventInvitation, milestoneId: string) => {
        const cur = latestRef.current;
        const res = completeShowbizEventMilestone(
          cur.state,
          cur.phone,
          cur.economy,
          ev.id,
          milestoneId,
        );
        if (!res.ok) {
          onShowBanner?.(res.error, 'err');
          return;
        }
        const safeDelta = Math.max(
          15,
          Math.round(res.milestone.durationMinutes || 0),
        );
        const baseClock = normalizeStoryClock(cur.state.memory?.storyClock);
        const projectedNextLabel = formatStoryClock(
          addMinutesToClock(baseClock, safeDelta),
        ).shortDateTime;
        const prompt = buildEventMilestoneStoryPrompt(
          res.event,
          res.milestone,
          cur.mcName,
          projectedNextLabel,
          res.celebsEncountered,
          res.completedEvent,
        );
        // Optimistic UI: exit phone on Frame 1, persist state & advance clock off the tap thread
        onBridgeToStory(prompt, { autoSend: true });
        window.setTimeout(() => {
          applyEconomyAndStats(res.nextEconomy, res.nextCreatorStats);
          onAdvanceStoryClock?.(
            res.milestone.durationMinutes,
            `${ev.name}: ${res.milestone.title}`,
          );
          if (res.completedEvent) {
            onShowBanner?.(
              `Hoàn tất sự kiện ${ev.name}! Đang đưa chặng kết & cuộc gặp gỡ nghệ sĩ vào truyện...`,
              'info',
            );
          } else {
            onShowBanner?.(
              `Đã bước vào chặng "${res.milestone.title}" (+${formatDurationMinutesVi(res.milestone.durationMinutes)}) · Đang chuyển vào mạch truyện.`,
              'info',
            );
          }
        }, 0);
      },
      [applyEconomyAndStats, onAdvanceStoryClock, onBridgeToStory, onShowBanner],
    );

    const handleCancelContract = useCallback(
      (contract: ShowbizContractItem) => {
        const res = cancelShowbizContract(latestRef.current.economy, contract.id);
        if (!res.ok) {
          onShowBanner?.(res.error, 'err');
          return;
        }
        onUpdateEconomy(() => res.nextEconomy);
        onShowBanner?.(
          `Đã chấm dứt hợp đồng sớm với ${contract.partnerName}.`,
          'err',
        );
      },
      [onUpdateEconomy, onShowBanner],
    );

    const handleCreateCustom = () => {
      const res = createCustomShowbizContract(state, phone, economy, {
        partnerType: customType,
        partnerName: customPartner,
        partnerTier: customTier,
        roleTitle: customRole,
        totalValueUsd: customValue,
        termsSummary: customTerms,
        signImmediately: customSignNow,
        account:
          signAccount === 'company' && economy.companyFounded
            ? 'company'
            : 'personal',
      });
      if (!res.ok) {
        onShowBanner?.(res.error, 'err');
        return;
      }
      applyEconomyAndStats(res.nextEconomy, res.nextCreatorStats);
      setCustomPartner('');
      setCustomRole('');
      setCustomTerms('');
      setCustomOpen(false);
      setSubTab(customSignNow ? 'active' : 'offers');
      onShowBanner?.(
        `Đã lưu hợp đồng với ${res.contract.partnerName} (${formatUsd(res.contract.totalValueUsd)}).`,
        'info',
      );
    };

    const handleBridge = useCallback(
      (
        contract: ShowbizContractItem,
        mode: 'offer' | 'signed' | 'progress' | 'completed',
      ) => {
        onBridgeToStory(
          buildContractStoryBridgePrompt(contract, latestRef.current.mcName, mode),
        );
      },
      [onBridgeToStory],
    );

    return (
      <div className="space-y-2.5">
        {/* Top Primary Mode Switch: Hợp đồng Công việc vs Thư mời Sự kiện & Lễ hội */}
        <div
          {...sectionModeTabsDrag}
          className="mobile-h-tabs flex items-center gap-1 overflow-x-auto flex-nowrap whitespace-nowrap touch-pan-x scrollbar-none rounded-2xl border border-white/[0.08] bg-[#0b1220] p-1"
        >
          <button
            type="button"
            data-active={sectionMode === 'contracts' ? 'true' : undefined}
            onClick={() => setSectionMode('contracts')}
            className={`flex min-h-[40px] flex-none sm:flex-1 shrink-0 items-center justify-center gap-1.5 rounded-xl px-3 text-[12px] font-bold transition-colors whitespace-nowrap ${
              sectionMode === 'contracts'
                ? 'bg-amber-500/22 text-amber-100 ring-1 ring-inset ring-amber-400/45'
                : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
            }`}
          >
            <FileSignature className="h-3.5 w-3.5 shrink-0" />
            <span>Hợp đồng ({activeList.length + offersList.length})</span>
            {sectionMode !== 'contracts' && unreadOffersCount > 0 && (
              <span className="inline-flex h-[16px] min-w-[16px] shrink-0 items-center justify-center rounded-full bg-amber-400 px-1 text-[9.5px] font-extrabold text-slate-950 tabular-nums">
                {unreadOffersCount}
              </span>
            )}
          </button>

          <button
            type="button"
            data-active={sectionMode === 'events' ? 'true' : undefined}
            onClick={() => setSectionMode('events')}
            className={`flex min-h-[40px] flex-none sm:flex-1 shrink-0 items-center justify-center gap-1.5 rounded-xl px-3 text-[12px] font-bold transition-colors whitespace-nowrap ${
              sectionMode === 'events'
                ? 'bg-fuchsia-500/22 text-fuchsia-100 ring-1 ring-inset ring-fuchsia-400/45'
                : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
            }`}
          >
            <Ticket className="h-3.5 w-3.5 shrink-0" />
            <span>Sự kiện &amp; Lễ hội ({invitedEvents.length + acceptedEvents.length})</span>
            {sectionMode !== 'events' && unreadEventsCount > 0 && (
              <span className="inline-flex h-[16px] min-w-[16px] shrink-0 items-center justify-center rounded-full bg-fuchsia-400 px-1 text-[9.5px] font-extrabold text-slate-950 tabular-nums">
                {unreadEventsCount}
              </span>
            )}
          </button>
        </div>

        {/* ============================================================
            SECTION A: HỢP ĐỒNG CÔNG VIỆC
        ============================================================ */}
        {sectionMode === 'contracts' && (
          <>
            {/* Top Overview & Manager Representation Header */}
            <div className="space-y-2.5 rounded-2xl border border-white/[0.08] bg-[#101829]/95 p-3">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <FileSignature className="h-4 w-4 shrink-0 text-amber-300" />
                    <h3 className="text-[13.5px] font-bold leading-snug text-slate-50">
                      Hợp đồng · Nhãn hàng, Nhà mốt &amp; Nghệ sĩ
                    </h3>
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px] text-slate-400">
                    <span className="font-semibold text-amber-200">
                      {leverage.tierLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      Khung thực tế {leverage.estimatedDealRangeLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{regionMeta.shortLabel}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 sm:shrink-0">
                  <button
                    type="button"
                    onClick={handleFetchLocalOffers}
                    className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl bg-amber-500/20 px-2.5 text-[11px] font-semibold text-amber-100 ring-1 ring-inset ring-amber-400/40 transition-transform duration-75 hover:bg-amber-500/30 active:scale-95 whitespace-nowrap"
                  >
                    <RefreshCw className="h-3.5 w-3.5 shrink-0" />
                    <span>Báo kèo mới</span>
                  </button>
                  {runtime.isReady && (
                    <button
                      type="button"
                      disabled={aiLoading}
                      onClick={handleFetchAiOffers}
                      className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl bg-sky-500/18 px-2.5 text-[11px] font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/35 transition-transform duration-75 hover:bg-sky-500/28 active:scale-95 disabled:opacity-50 whitespace-nowrap"
                    >
                      {aiLoading ? (
                        <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5 shrink-0" />
                      )}
                      <span>AI theo truyện</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setFeatEditingContractId('');
                      setFeatOpen((v) => !v);
                    }}
                    className={`inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl px-2.5 text-[11px] font-semibold ring-1 ring-inset transition-transform duration-75 active:scale-95 whitespace-nowrap ${
                      featOpen
                        ? 'bg-fuchsia-500/30 text-fuchsia-50 ring-fuchsia-400/50'
                        : 'bg-fuchsia-500/18 text-fuchsia-100 ring-fuchsia-400/35 hover:bg-fuchsia-500/28'
                    }`}
                  >
                    <Music2 className="h-3.5 w-3.5 shrink-0" />
                    <span>+ Kèo Ft. nhạc</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCustomOpen((v) => !v)}
                    title="Ghi nhận hợp đồng đã thỏa thuận trong truyện"
                    className="inline-flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-slate-200 ring-1 ring-inset ring-white/[0.1] transition-transform duration-75 hover:bg-white/[0.12] active:scale-95"
                  >
                    <Plus className="h-4 w-4 shrink-0" />
                  </button>
                </div>
              </div>

              {/* Active Manager Row (Partner -> Manager -> Main) */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-[#0a101e] px-3 py-2">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-1.5 text-xs">
                    <UserCheck className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
                    <span className="font-bold text-slate-100">{manager.name}</span>
                    <span aria-hidden="true" className="text-slate-500">·</span>
                    <span className="truncate text-[11px] text-slate-300">
                      {manager.roleTitle}
                    </span>
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[10.5px] text-slate-400">
                    <span>{getManagerSourceLabel(manager.source)}</span>
                    {manager.agencyName && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{manager.agencyName}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span>Đối tác liên hệ quản lý trước rồi báo lại {mc.name}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setManagerReportOpen((v) => !v)}
                    className={`inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-lg px-2.5 text-[11px] font-semibold ring-1 ring-inset whitespace-nowrap ${
                      managerReportOpen
                        ? 'bg-emerald-500/25 text-emerald-100 ring-emerald-400/45'
                        : 'bg-sky-500/18 text-sky-100 ring-sky-400/35 hover:bg-sky-500/28'
                    }`}
                  >
                    <ClipboardList className="h-3.5 w-3.5 shrink-0" />
                    <span>Báo lại Quản lý</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenManagerEdit}
                    className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-lg bg-white/[0.06] px-2.5 text-[11px] font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.1] hover:bg-white/[0.12] whitespace-nowrap"
                  >
                    <Pencil className="h-3 w-3 shrink-0" />
                    <span>Đổi quản lý</span>
                  </button>
                </div>
              </div>

              {/* AUTO-GENERATED "BÁO LẠI QUẢN LÝ" SCHEDULE & CONFLICT REPORT CARD */}
              {managerReportOpen && (
                <div className="space-y-2 rounded-xl border border-emerald-400/30 bg-[#091322] p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-[12px] font-bold text-emerald-200">
                        <ClipboardList className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
                        <span>Báo lại Quản lý · Tổng hợp lịch vướng &amp; lịch trống</span>
                      </div>
                      <div className="mt-0.5 text-[10.5px] text-slate-400">
                        Tự động cập nhật từ state · {managerReport.freeSlotsLabel}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleCopyManagerReport}
                        className="inline-flex min-h-[30px] items-center gap-1 rounded-lg bg-emerald-500/25 px-2.5 text-[11px] font-bold text-emerald-100 ring-1 ring-inset ring-emerald-400/45 hover:bg-emerald-500/35"
                      >
                        {copiedManagerReport ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        <span>{copiedManagerReport ? 'Đã copy báo cáo' : 'Copy báo cáo'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onBridgeToStory(
                            `[Báo lịch trống cho Quản lý ${managerReport.managerName}]\n${mc.name} gửi báo cáo lịch trình và các hợp đồng âm nhạc đang vướng cho quản lý ${managerReport.managerName}:\n\n${managerReport.text}\n\nHãy để ${managerReport.managerName} tiếp nhận báo cáo này và trao đổi kế hoạch nhận kèo tiếp theo trong truyện.`,
                            { autoSend: true },
                          );
                        }}
                        className="inline-flex min-h-[30px] items-center gap-1 rounded-lg bg-sky-500/20 px-2.5 text-[11px] font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/35 hover:bg-sky-500/30"
                      >
                        <MessageSquareText className="h-3.5 w-3.5" />
                        <span>Gửi vào truyện</span>
                      </button>
                    </div>
                  </div>
                  <pre className="max-h-60 overflow-y-auto whitespace-pre-wrap rounded-xl bg-black/40 p-2.5 font-sans text-[11px] leading-relaxed text-slate-200 ring-1 ring-inset ring-white/[0.08]">
                    {managerReport.text}
                  </pre>
                </div>
              )}

              {/* Inline Manager Editor */}
              {managerEditOpen && (
                <div className="space-y-2 rounded-xl border border-sky-400/25 bg-[#0b1324] p-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11.5px] font-bold text-slate-100">
                      Chọn hoặc cập nhật Quản lý đại diện
                    </span>
                    <button
                      type="button"
                      onClick={handleAutoSyncManager}
                      className="text-[11px] font-semibold text-emerald-300 hover:text-emerald-200"
                    >
                      Tự lấy theo truyện/save
                    </button>
                  </div>
                  {managerCandidates.length > 0 && (
                    <div className="mobile-h-tabs flex items-center gap-1.5 overflow-x-auto flex-nowrap whitespace-nowrap touch-pan-x scrollbar-none pb-0.5">
                      {managerCandidates.map((cand) => (
                        <button
                          key={`${cand.source}_${cand.name}`}
                          type="button"
                          onClick={() => {
                            setManagerNameDraft(cand.name);
                            setManagerRoleDraft(cand.roleTitle);
                          }}
                          className="min-h-[32px] shrink-0 rounded-lg bg-white/[0.05] px-2.5 text-[11px] font-medium text-slate-200 ring-1 ring-inset ring-white/[0.09] hover:bg-sky-500/20 hover:text-sky-100 whitespace-nowrap"
                        >
                          {cand.name}
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      value={managerNameDraft}
                      onChange={(e) => setManagerNameDraft(e.target.value)}
                      placeholder="Tên quản lý (VD: Marcus Vance, Chị Linh...)"
                      className="min-h-[38px] w-full rounded-xl bg-[#070c17] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-sky-400/50"
                    />
                    <input
                      type="text"
                      value={managerRoleDraft}
                      onChange={(e) => setManagerRoleDraft(e.target.value)}
                      placeholder="Chức danh (VD: Quản lý cá nhân / Booking)"
                      className="min-h-[38px] w-full rounded-xl bg-[#070c17] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-sky-400/50"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={managerAgencyDraft}
                      onChange={(e) => setManagerAgencyDraft(e.target.value)}
                      placeholder="Đơn vị đại diện / Công ty (tùy chọn)"
                      className="min-h-[38px] min-w-0 flex-1 rounded-xl bg-[#070c17] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-sky-400/50"
                    />
                    <button
                      type="button"
                      onClick={handleSaveManager}
                      className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl bg-sky-500/25 px-3.5 text-xs font-bold text-sky-50 ring-1 ring-inset ring-sky-400/45 hover:bg-sky-500/35 whitespace-nowrap"
                    >
                      <Check className="h-3.5 w-3.5 shrink-0" />
                      <span>Lưu</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Compact Real-Time Metrics & Brand Stock Link */}
              <div className="grid grid-cols-3 gap-2 border-t border-white/[0.06] pt-2 text-[11px]">
                <div className="min-w-0">
                  <div className="text-[10px] text-slate-400">Tổng đã giải ngân</div>
                  <div className="mt-0.5 truncate font-bold text-emerald-300 tabular-nums">
                    {formatUsd(totalEarnedFromContracts, { compact: true })}
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] text-slate-400">Độ phủ hiện tại</div>
                  <div className="mt-0.5 truncate font-bold text-slate-100 tabular-nums">
                    {formatCompactMediaCount(leverage.effectiveReach)}
                    {leverage.bestChartRank ? ` · #${leverage.bestChartRank}` : ''}
                  </div>
                </div>
                <div className="min-w-0 text-right">
                  {brandStock ? (
                    <button
                      type="button"
                      onClick={onOpenStocks}
                      className="inline-flex flex-col items-end text-right hover:opacity-90"
                    >
                      <span className="text-[10px] text-slate-400">
                        CP {brandStock.symbol}
                      </span>
                      <span className="mt-0.5 inline-flex items-center gap-1 font-bold text-amber-200 tabular-nums">
                        {formatUsd(brandStock.priceUsd)}
                        <span
                          className={
                            brandStock.changePct >= 0
                              ? 'text-emerald-400'
                              : 'text-rose-400'
                          }
                        >
                          {formatSignedPct(brandStock.changePct)}
                        </span>
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onOpenStocks}
                      className="inline-flex flex-col items-end text-right hover:opacity-90"
                    >
                      <span className="text-[10px] text-slate-400">
                        Cổ phiếu thương hiệu
                      </span>
                      <span className="mt-0.5 font-semibold text-slate-300">
                        Chưa lập công ty
                      </span>
                    </button>
                  )}
                </div>
              </div>

              {/* Sub-Tabs */}
              <div
                {...subTabsDrag}
                className="mobile-h-tabs flex items-center gap-1 overflow-x-auto flex-nowrap whitespace-nowrap touch-pan-x scrollbar-none rounded-xl bg-[#090f1d] p-1 ring-1 ring-inset ring-white/[0.06]"
              >
                {(
                  [
                    {
                      id: 'offers',
                      label: `Lời mời (${offersList.length})`,
                      icon: Handshake,
                      badge: subTab !== 'offers' ? unreadOffersCount : 0,
                    },
                    {
                      id: 'active',
                      label: `Hiệu lực (${activeList.length})`,
                      icon: Briefcase,
                      badge: 0,
                    },
                    {
                      id: 'history',
                      label: `Lịch sử (${historyList.length})`,
                      icon: History,
                      badge: 0,
                    },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  const active = subTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      data-active={active ? 'true' : undefined}
                      onClick={() => setSubTab(tab.id)}
                      className={`flex min-h-[38px] flex-none sm:flex-1 shrink-0 items-center justify-center gap-1 rounded-lg px-2.5 text-[11.5px] font-semibold transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-amber-500/22 text-amber-100 ring-1 ring-inset ring-amber-400/40'
                          : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span>{tab.label}</span>
                      {tab.badge > 0 && (
                        <span className="inline-flex h-[16px] min-w-[16px] shrink-0 items-center justify-center rounded-full bg-amber-400 px-1 text-[9.5px] font-extrabold text-slate-950 tabular-nums">
                          {tab.badge > 99 ? '99+' : tab.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Partner Category Filter + Signing Account Toggle */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div
                  {...partnerFilterDrag}
                  className="mobile-h-tabs flex min-w-0 flex-1 items-center gap-1 overflow-x-auto flex-nowrap whitespace-nowrap touch-pan-x scrollbar-none"
                >
                  {(
                    [
                      { id: 'all', label: 'Tất cả' },
                      { id: 'brand', label: 'Nhãn hàng' },
                      { id: 'fashion_house', label: 'Nhà mốt' },
                      { id: 'artist_collab', label: 'Nghệ sĩ / Feat' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      data-active={partnerFilter === f.id ? 'true' : undefined}
                      onClick={() => setPartnerFilter(f.id)}
                      className={`min-h-[32px] shrink-0 rounded-lg px-2.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                        partnerFilter === f.id
                          ? 'bg-sky-500/22 text-sky-100 ring-1 ring-inset ring-sky-400/40'
                          : 'bg-white/[0.04] text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {subTab === 'offers' && (
                  <div className="inline-flex items-center gap-1 rounded-lg bg-[#090f1d] p-0.5 ring-1 ring-inset ring-white/[0.07]">
                    <button
                      type="button"
                      onClick={() => setSignAccount('personal')}
                      className={`inline-flex min-h-[28px] items-center gap-1 rounded-md px-2 text-[10.5px] font-semibold whitespace-nowrap ${
                        signAccount === 'personal' || !economy.companyFounded
                          ? 'bg-sky-500/24 text-sky-100'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Wallet className="h-3 w-3 shrink-0" />
                      <span>TK Cá nhân</span>
                    </button>
                    <button
                      type="button"
                      disabled={!economy.companyFounded}
                      title={
                        economy.companyFounded
                          ? `Nhận tiền hợp đồng vào quỹ ${economy.companyName}`
                          : 'Cần thành lập công ty để nhận vào tài khoản công ty'
                      }
                      onClick={() => setSignAccount('company')}
                      className={`inline-flex min-h-[28px] items-center gap-1 rounded-md px-2 text-[10.5px] font-semibold whitespace-nowrap disabled:opacity-40 ${
                        signAccount === 'company' && economy.companyFounded
                          ? 'bg-amber-500/24 text-amber-100'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Building2 className="h-3 w-3 shrink-0" />
                      <span>TK Công ty</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* 2-Way Featuring (ft.) Music Collab Drawer */}
            {featOpen && (
              <div className="space-y-2.5 rounded-2xl border border-fuchsia-400/35 bg-[#121629] p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-fuchsia-100">
                    <Music2 className="h-4 w-4 shrink-0 text-fuchsia-300" />
                    <span>
                      {featEditingContractId
                        ? 'Gắn bài hát & chốt dự án Featuring (ft.)'
                        : 'Tạo / Kết hợp ca khúc Featuring (ft.) · Đồng bộ 2 chiều'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setFeatOpen(false);
                      setFeatEditingContractId('');
                    }}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-white/[0.06] hover:text-slate-200"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Quick pick existing track from Studio .wav or Music Releases */}
                {(studioWavFiles.length > 0 || musicReleases.length > 0) && (
                  <div className="space-y-1">
                    <div className="text-[10.5px] font-semibold text-slate-300">
                      Chọn nhanh bài có sẵn từ Studio (.wav) / Kho nhạc (hoặc nhập tên bài mới bên dưới):
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {studioWavFiles.slice(0, 6).map((w) => (
                        <button
                          key={w.id}
                          type="button"
                          onClick={() => {
                            setFeatSelectedWavId(w.id);
                            setFeatSelectedReleaseId('');
                            setFeatTrackTitle(w.title);
                            if (w.featuringArtist && !featArtist.trim()) {
                              setFeatArtist(w.featuringArtist);
                            }
                          }}
                          className={`rounded-lg px-2 py-1 text-[10.5px] font-semibold ring-1 ring-inset ${
                            featSelectedWavId === w.id
                              ? 'bg-sky-500/28 text-sky-50 ring-sky-400/50'
                              : 'bg-[#090f1d] text-slate-300 ring-white/[0.08] hover:bg-white/[0.08]'
                          }`}
                        >
                          WAV: {w.title}
                        </button>
                      ))}
                      {musicReleases.slice(0, 6).map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => {
                            setFeatSelectedReleaseId(r.id);
                            setFeatSelectedWavId('');
                            setFeatTrackTitle(r.title);
                            if (r.featuringArtist && !featArtist.trim()) {
                              setFeatArtist(r.featuringArtist);
                            }
                          }}
                          className={`rounded-lg px-2 py-1 text-[10.5px] font-semibold ring-1 ring-inset ${
                            featSelectedReleaseId === r.id
                              ? 'bg-emerald-500/28 text-emerald-50 ring-emerald-400/50'
                              : 'bg-[#090f1d] text-slate-300 ring-white/[0.08] hover:bg-white/[0.08]'
                          }`}
                        >
                          Đã phát hành: {r.title}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={featTrackTitle}
                    onChange={(e) => {
                      setFeatTrackTitle(e.target.value);
                      setFeatSelectedWavId('');
                      setFeatSelectedReleaseId('');
                    }}
                    placeholder="Tên ca khúc hợp tác (chọn ở trên hoặc nhập bài mới)"
                    className="min-h-[38px] w-full rounded-xl bg-[#090f1d] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-fuchsia-400/50"
                  />
                  <input
                    type="text"
                    value={featArtist}
                    onChange={(e) => setFeatArtist(e.target.value)}
                    placeholder="Nghệ sĩ / nhân vật ft. (VD: Jennie, Rosé, SZA...)"
                    className="min-h-[38px] w-full rounded-xl bg-[#090f1d] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-fuchsia-400/50"
                  />
                </div>

                {quickContactArtists.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="text-[10px] text-slate-400">Chọn nhanh NPC:</span>
                    {quickContactArtists.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setFeatArtist(c.name)}
                        className="rounded-md bg-white/[0.05] px-2 py-0.5 text-[10px] font-medium text-slate-200 ring-1 ring-inset ring-white/[0.08] hover:bg-fuchsia-500/22 hover:text-fuchsia-100"
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <input
                    type="text"
                    value={featRole}
                    onChange={(e) => setFeatRole(e.target.value)}
                    placeholder="Vai trò ft. (Verse 2, Hook, Producer...)"
                    className="min-h-[38px] w-full rounded-xl bg-[#090f1d] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-fuchsia-400/50 sm:col-span-2"
                  />
                  <CurrencyInput
                    value={featValueUsd}
                    onChangeValue={setFeatValueUsd}
                    placeholder="Giá trị thỏa thuận USD"
                    className="min-h-[38px] w-full rounded-xl bg-[#090f1d] px-3 text-xs font-semibold text-slate-100 tabular-nums ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-fuchsia-400/50"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-300">
                    <label className="inline-flex cursor-pointer items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={featActivateNow}
                        onChange={(e) => setFeatActivateNow(e.target.checked)}
                        className="h-3.5 w-3.5 rounded"
                      />
                      <span>Chốt &amp; kích hoạt ngay</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5">
                      <span>Chia royalty:</span>
                      <input
                        type="number"
                        min={5}
                        max={50}
                        value={featRoyaltyPct}
                        onChange={(e) =>
                          setFeatRoyaltyPct(
                            Math.max(5, Math.min(50, Number(e.target.value) || 25)),
                          )
                        }
                        className="w-14 rounded-lg bg-[#090f1d] px-2 py-1 text-center text-xs font-bold text-fuchsia-200 tabular-nums ring-1 ring-inset ring-white/[0.1]"
                      />
                      <span>%</span>
                    </label>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleSaveFeaturingCollab(false)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-fuchsia-500/25 px-3 text-[11px] font-bold text-fuchsia-50 ring-1 ring-inset ring-fuchsia-400/45 hover:bg-fuchsia-500/35"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Lưu &amp; Đồng bộ 2 chiều</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveFeaturingCollab(true)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-sky-500/25 px-3 text-[11px] font-bold text-sky-50 ring-1 ring-inset ring-sky-400/45 hover:bg-sky-500/35"
                    >
                      <MessageSquareText className="h-3.5 w-3.5" />
                      <span>Lưu &amp; Đưa vào truyện</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Custom Contract Entry Drawer */}
            {customOpen && (
              <div className="space-y-2.5 rounded-2xl border border-amber-400/25 bg-[#101829]/95 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-100">
                    Ghi nhận hợp đồng theo diễn biến truyện
                  </span>
                  <button
                    type="button"
                    onClick={() => setCustomOpen(false)}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-white/[0.06] hover:text-slate-200"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'brand', label: 'Nhãn hàng' },
                      { id: 'fashion_house', label: 'Nhà mốt' },
                      { id: 'artist_collab', label: 'Nghệ sĩ / Feat' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setCustomType(opt.id)}
                      className={`min-h-[34px] rounded-lg px-2 text-[11px] font-semibold ring-1 ring-inset ${
                        customType === opt.id
                          ? 'bg-amber-500/22 text-amber-100 ring-amber-400/45'
                          : 'bg-[#0a101e] text-slate-300 ring-white/[0.08]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={customPartner}
                    onChange={(e) => setCustomPartner(e.target.value)}
                    placeholder="Tên nhãn hàng / nhà mốt / nghệ sĩ"
                    className="min-h-[38px] w-full rounded-xl bg-[#0a101e] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-amber-400/50"
                  />
                  <input
                    type="text"
                    value={customRole}
                    onChange={(e) => setCustomRole(e.target.value)}
                    placeholder="Vai trò / Dự án (VD: Bạn thân nhà mốt, Feat Single...)"
                    className="min-h-[38px] w-full rounded-xl bg-[#0a101e] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-amber-400/50"
                  />
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <CurrencyInput
                    value={customValue}
                    onChangeValue={setCustomValue}
                    placeholder="Tổng giá trị USD (VD: 25.000)"
                    className="min-h-[38px] w-full rounded-xl bg-[#0a101e] px-3 text-xs font-semibold text-slate-100 tabular-nums ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-amber-400/50"
                  />
                  <select
                    value={customTier}
                    onChange={(e) =>
                      setCustomTier(e.target.value as ShowbizContractPartnerTier)
                    }
                    className="min-h-[38px] w-full rounded-xl bg-[#0a101e] px-3 text-xs text-slate-100 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-amber-400/50"
                  >
                    <option value="indie">Quy mô: Indie / Nội địa</option>
                    <option value="mid_tier">Quy mô: Tầm trung</option>
                    <option value="major">Quy mô: Hãng lớn</option>
                    <option value="luxury_global">Quy mô: Xa xỉ / Toàn cầu</option>
                  </select>
                </div>
                <input
                  type="text"
                  value={customTerms}
                  onChange={(e) => setCustomTerms(e.target.value)}
                  placeholder="Điều khoản chính (tùy chọn)"
                  className="min-h-[38px] w-full rounded-xl bg-[#0a101e] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-amber-400/50"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-300">
                    <input
                      type="checkbox"
                      checked={customSignNow}
                      onChange={(e) => setCustomSignNow(e.target.checked)}
                      className="h-4 w-4 rounded"
                    />
                    <span>Ký &amp; giải ngân cọc 35% ngay</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleCreateCustom}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-amber-500/26 px-4 text-xs font-bold text-amber-50 ring-1 ring-inset ring-amber-400/45 hover:bg-amber-500/36"
                  >
                    <Check className="h-3.5 w-3.5 shrink-0" />
                    <span>Lưu hợp đồng</span>
                  </button>
                </div>
              </div>
            )}

            {/* Contract Cards List */}
            {visibleList.length === 0 ? (
              <div className="rounded-2xl border border-white/[0.08] bg-[#101829]/95 p-5 text-center">
                <p className="text-xs text-slate-300">
                  {subTab === 'offers'
                    ? `Hiện chưa có lời mời nào ở mục này. Bấm "Báo kèo mới" để ${manager.name} rà soát đề nghị từ nhãn hàng, nhà mốt và nghệ sĩ.`
                    : subTab === 'active'
                      ? 'Chưa có hợp đồng nào đang hiệu lực. Hãy xem mục Lời mời để đàm phán và ký kết.'
                      : 'Chưa có lịch sử hợp đồng hoàn tất hoặc từ chối.'}
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {visibleList.map((item) => (
                  <ContractCardItem
                    key={item.id}
                    item={item}
                    economy={economy}
                    companyFounded={Boolean(economy.companyFounded)}
                    onSign={handleSign}
                    onNegotiate={handleNegotiate}
                    onDecline={handleDecline}
                    onCompleteDeliverable={handleCompleteDeliverable}
                    onCancel={handleCancelContract}
                    onConfigureFeaturing={handleOpenFeaturingForContract}
                    onBridge={handleBridge}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {/* ============================================================
            SECTION B: THƯ MỜI SỰ KIỆN & LỄ HỘI QUỐC TẾ
        ============================================================ */}
        {sectionMode === 'events' && (
          <div className="space-y-2.5">
            <div className="space-y-2.5 rounded-2xl border border-fuchsia-400/20 bg-[#101829]/95 p-3">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <Ticket className="h-4 w-4 shrink-0 text-fuchsia-300" />
                    <h3 className="text-[13.5px] font-bold leading-snug text-slate-50">
                      Thư mời Sự kiện &amp; Lễ hội Quốc tế
                    </h3>
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px] text-slate-400">
                    <span className="inline-flex items-center gap-1 font-semibold text-fuchsia-200">
                      <CalendarDays className="h-3 w-3 shrink-0" />
                      <span>Lịch truyện: {formattedClock.shortDateTime}</span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Met Gala, Fashion Week, Coachella, Grammy, Cannes...</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleScanEventInvitations}
                  className="inline-flex min-h-[36px] self-start shrink-0 items-center gap-1.5 rounded-xl bg-fuchsia-500/22 px-3 text-[11.5px] font-semibold text-fuchsia-100 ring-1 ring-inset ring-fuchsia-400/40 transition-transform duration-75 hover:bg-fuchsia-500/32 active:scale-95 whitespace-nowrap"
                >
                  <RefreshCw className="h-3.5 w-3.5 shrink-0" />
                  <span>Kiểm tra thư mời theo lịch</span>
                </button>
              </div>

              {/* Event Sub-Tabs */}
              <div
                {...eventTabsDrag}
                className="mobile-h-tabs flex items-center gap-1 overflow-x-auto flex-nowrap whitespace-nowrap touch-pan-x scrollbar-none rounded-xl bg-[#090f1d] p-1 ring-1 ring-inset ring-white/[0.06]"
              >
                {(
                  [
                    {
                      id: 'invited',
                      label: `Thư mời (${invitedEvents.length})`,
                      badge: eventTab !== 'invited' ? unreadEventsCount : 0,
                    },
                    {
                      id: 'accepted',
                      label: `Đang tham dự (${acceptedEvents.length})`,
                      badge: 0,
                    },
                    {
                      id: 'history',
                      label: `Đã dự / Đóng (${historyEvents.length})`,
                      badge: 0,
                    },
                  ] as const
                ).map((t) => {
                  const active = eventTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      data-active={active ? 'true' : undefined}
                      onClick={() => setEventTab(t.id)}
                      className={`flex min-h-[36px] flex-none sm:flex-1 shrink-0 items-center justify-center gap-1 rounded-lg px-2.5 text-[11.5px] font-semibold transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-fuchsia-500/22 text-fuchsia-100 ring-1 ring-inset ring-fuchsia-400/40'
                          : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                      }`}
                    >
                      <span>{t.label}</span>
                      {t.badge > 0 && (
                        <span className="inline-flex h-[16px] min-w-[16px] shrink-0 items-center justify-center rounded-full bg-fuchsia-400 px-1 text-[9.5px] font-extrabold text-slate-950 tabular-nums">
                          {t.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {visibleEvents.length === 0 ? (
              <div className="rounded-2xl border border-white/[0.08] bg-[#101829]/95 p-5 text-center space-y-2">
                <p className="text-xs text-slate-300">
                  {eventTab === 'invited'
                    ? 'Chưa có thư mời sự kiện nào trong mục này. Bấm "Kiểm tra thư mời theo lịch" để quét các lễ hội & tuần lễ thời trang phù hợp tháng hiện tại và tầm ảnh hưởng của bạn.'
                    : eventTab === 'accepted'
                      ? 'Bạn chưa xác nhận tham dự sự kiện nào. Hãy chấp nhận thư mời để mở lịch trình bay & thảm đỏ 3 chặng!'
                      : 'Chưa có sự kiện nào đã hoàn tất hoặc từ chối.'}
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {visibleEvents.map((ev) => {
                  const isInvited = ev.status === 'invited';
                  const isAccepted = ev.status === 'accepted';
                  const isCompleted = ev.status === 'completed';
                  const doneCount = ev.milestones.filter((m) => m.done).length;
                  const pct =
                    ev.milestones.length > 0
                      ? Math.round((doneCount / ev.milestones.length) * 100)
                      : 0;

                  const expectedCelebs = Array.from(
                    new Set(
                      ev.milestones.flatMap((m) => m.featuredCelebrities || []),
                    ),
                  );

                  return (
                    <div
                      key={ev.id}
                      className="space-y-2.5 rounded-2xl border border-white/[0.09] bg-[#101829]/95 p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                            <span className="text-[10.5px] font-bold uppercase tracking-wide text-fuchsia-300">
                              {getShowbizEventCategoryLabel(ev.category)}
                            </span>
                            <span aria-hidden="true" className="text-slate-600">·</span>
                            <span className="text-[10.5px] text-amber-200 font-semibold">
                              {ev.eventDateLabel}
                            </span>
                          </div>
                          <h4 className="mt-0.5 text-[13.5px] font-extrabold text-white">
                            {ev.name}
                          </h4>
                          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-300">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3 w-3 shrink-0 text-sky-300" />
                              <span>{ev.city} · {ev.venue}</span>
                            </span>
                          </div>
                        </div>

                        <div className="shrink-0 text-right tabular-nums">
                          {(ev.appearanceFeeUsd ?? 0) > 0 ? (
                            <div className="text-xs font-bold text-emerald-300">
                              +{formatUsd(ev.appearanceFeeUsd ?? 0)}
                            </div>
                          ) : (
                            <div className="text-[11px] font-semibold text-fuchsia-200">
                              Khách mời VIP
                            </div>
                          )}
                          <div className="text-[10px] text-sky-300">
                            +{formatCompactMediaCount(ev.fameBoostFollowers)} fan
                          </div>
                        </div>
                      </div>

                      <div className="rounded-xl bg-[#0a101e] px-2.5 py-2 text-[11px] leading-relaxed text-slate-300 ring-1 ring-inset ring-white/[0.06]">
                        <div className="font-semibold text-fuchsia-200">
                          {ev.invitedBy} · Vai trò: {ev.dressCodeOrRole}
                        </div>
                        <p className="mt-0.5 text-slate-300/90">{ev.inviteReason}</p>
                        {expectedCelebs.length > 0 && (
                          <div className="mt-1.5 flex items-start gap-1.5 text-[10.5px] text-amber-200/90">
                            <Users className="mt-0.5 h-3 w-3 shrink-0" />
                            <span>
                              Khách mời dự kiến có mặt: {expectedCelebs.join(', ')}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* 3-Step Flight -> Main Event -> After-party Timeline */}
                      {(isAccepted || isCompleted) && (
                        <div className="space-y-1.5 rounded-xl bg-[#0a101e] p-2.5 ring-1 ring-inset ring-white/[0.06]">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="inline-flex items-center gap-1 font-semibold text-slate-200">
                              <Plane className="h-3.5 w-3.5 text-sky-300" />
                              <span>Lịch trình tham dự ({doneCount}/{ev.milestones.length} chặng)</span>
                            </span>
                            <span className="font-bold tabular-nums text-fuchsia-300">
                              {pct}%
                            </span>
                          </div>
                          <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
                            <div
                              className="h-full rounded-full bg-fuchsia-400 transition-[width] duration-300"
                              style={{ width: `${pct}%` }}
                            />
                          </div>

                          <div className="space-y-1.5 pt-1">
                            {ev.milestones.map((ms) => (
                              <div
                                key={ms.id}
                                className="flex items-center justify-between gap-2 rounded-lg bg-white/[0.025] px-2 py-1.5 text-[11px]"
                              >
                                <div className="flex min-w-0 flex-1 items-start gap-1.5">
                                  <CheckCircle2
                                    className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                                      ms.done ? 'text-emerald-400' : 'text-slate-500'
                                    }`}
                                  />
                                  <div className="min-w-0 flex-1">
                                    <div
                                      className={`font-semibold ${
                                        ms.done
                                          ? 'text-slate-400 line-through'
                                          : 'text-slate-100'
                                      }`}
                                    >
                                      {ms.title}
                                    </div>
                                    <div className="text-[10px] text-slate-400">
                                      {ms.location} · {formatDurationMinutesVi(ms.durationMinutes)}
                                    </div>
                                  </div>
                                </div>

                                {isAccepted && !ms.done && (
                                  <button
                                    type="button"
                                    onClick={() => handleCompleteEventMilestone(ev, ms.id)}
                                    className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-lg bg-fuchsia-500/24 px-2.5 text-[10.5px] font-bold text-fuchsia-50 ring-1 ring-inset ring-fuchsia-400/45 hover:bg-fuchsia-500/34 whitespace-nowrap"
                                  >
                                    <span>Hoàn thành</span>
                                  </button>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Action buttons for Invited / History */}
                      {isInvited && (
                        <div className="flex items-center gap-2 pt-0.5">
                          <button
                            type="button"
                            onClick={() => handleAcceptEvent(ev)}
                            className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-fuchsia-500/24 px-3 text-xs font-bold text-fuchsia-50 ring-1 ring-inset ring-fuchsia-400/45 hover:bg-fuchsia-500/34 whitespace-nowrap"
                          >
                            <Check className="h-3.5 w-3.5 shrink-0" />
                            <span>Chấp nhận tham dự</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeclineEvent(ev)}
                            className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-xl bg-white/[0.05] px-3 text-xs font-medium text-slate-300 ring-1 ring-inset ring-white/[0.09] hover:bg-rose-500/18 hover:text-rose-200 whitespace-nowrap"
                          >
                            <X className="h-3.5 w-3.5 shrink-0" />
                            <span>Từ chối</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    );
  },
);
ShowbizContractsApp.displayName = 'ShowbizContractsApp';
