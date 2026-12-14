import React, { useMemo, useState } from 'react';
import {
  Building2,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronUp,
  Coins,
  Crown,
  Flame,
  Globe2,
  MapPin,
  Megaphone,
  Pause,
  Play,
  Plus,
  ReceiptText,
  Scissors,
  Search,
  Settings2,
  Share2,
  Sparkles,
  Store,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import type {
  ArkState,
  FlagshipBranchStatus,
  FlagshipOpeningEvent,
  FlagshipOpeningGuest,
  FlagshipRegionCode,
  FlagshipStoreTier,
  ShowbizBankAccountMode,
  ShowbizEconomyState,
  ShowbizFlagshipBranch,
  ShowbizPhonePost,
  ShowbizPhoneState,
} from '../types/ark';
import {
  FLAGSHIP_EVENT_TYPE_LABELS,
  FLAGSHIP_REGION_LABELS,
  FLAGSHIP_STATUS_LABELS,
  FLAGSHIP_TIER_LABELS,
  GLOBAL_FLAGSHIP_LOCATIONS,
  buildFlagshipGuestCandidates,
  buildFlagshipOpeningMxhPost,
  buildFlagshipOpeningStoryPrompt,
  computeBranchEligibleInventory,
  computeFlagshipOperationsSummary,
  formatUsdCompactSimple,
  hostFlagshipOpeningEvent,
  openFlagshipBranch,
  settleFlagshipBranchesManually,
  updateFlagshipBranch,
  type FlagshipLocationPreset,
} from '../utils/showbizFlagshipEngine';
import { formatUsd } from '../utils/showbizEconomy';
import { getStoryClockStamp } from '../utils/storyClock';

interface ShowbizFlagshipBranchesPanelProps {
  state: ArkState;
  phone: ShowbizPhoneState;
  economy: ShowbizEconomyState;
  mcName: string;
  accountMode: ShowbizBankAccountMode;
  onChangeAccountMode?: (mode: ShowbizBankAccountMode) => void;
  onUpdateEconomy: (updater: (prev: ShowbizEconomyState) => ShowbizEconomyState) => void;
  onBridgeToStory: (storyPrompt: string) => void;
  onPublishShowcasePost?: (post: ShowbizPhonePost) => Promise<void> | void;
  onShowBanner?: (text: string, type?: 'info' | 'err') => void;
}

const REGION_ORDER: FlagshipRegionCode[] = [
  'korea',
  'us',
  'japan',
  'europe',
  'china_asia',
  'vietnam',
  'other',
];

function formatFollowersCompact(n: number): string {
  if (!n || n <= 0) return 'VIP';
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}K`;
  return `${n}`;
}

export const ShowbizFlagshipBranchesPanel: React.FC<ShowbizFlagshipBranchesPanelProps> = React.memo(
  ({
    state,
    phone,
    economy,
    mcName,
    accountMode,
    onChangeAccountMode,
    onUpdateEconomy,
    onBridgeToStory,
    onPublishShowcasePost,
    onShowBanner,
  }) => {
    const brandName = (economy.companyName || '').trim() || 'Wavys LAB';
    const storyStamp = useMemo(
      () => getStoryClockStamp(state.memory?.storyClock),
      [state.memory?.storyClock],
    );

    const opsSummary = useMemo(() => computeFlagshipOperationsSummary(economy), [economy]);
    const branches = economy.flagshipBranches || [];
    const reports = economy.flagshipMonthlyReports || [];
    const openingEvents = economy.flagshipOpeningEvents || [];
    const activeVentures = useMemo(
      () => (economy.ventures || []).filter((v) => v.status === 'active'),
      [economy.ventures],
    );

    const activeBalanceUsd =
      accountMode === 'company' ? economy.companyBalanceUsd : economy.personalBalanceUsd;

    // ------------------------------------------------------------------
    // 1. Open New Global Branch Form State
    // ------------------------------------------------------------------
    const [showOpenDrawer, setShowOpenDrawer] = useState(false);
    const [locationMode, setLocationMode] = useState<'preset' | 'custom'>('preset');
    const [selectedPresetId, setSelectedPresetId] = useState<string>(GLOBAL_FLAGSHIP_LOCATIONS[0].id);
    const [branchName, setBranchName] = useState<string>(
      `${brandName} ${GLOBAL_FLAGSHIP_LOCATIONS[0].city} Flagship`,
    );
    const [cityInput, setCityInput] = useState<string>(GLOBAL_FLAGSHIP_LOCATIONS[0].city);
    const [districtInput, setDistrictInput] = useState<string>(GLOBAL_FLAGSHIP_LOCATIONS[0].district);
    const [countryInput, setCountryInput] = useState<string>(GLOBAL_FLAGSHIP_LOCATIONS[0].country);
    const [regionInput, setRegionInput] = useState<FlagshipRegionCode>(
      GLOBAL_FLAGSHIP_LOCATIONS[0].regionCode,
    );
    const [tierInput, setTierInput] = useState<FlagshipStoreTier>(
      GLOBAL_FLAGSHIP_LOCATIONS[0].defaultTier,
    );
    const [initialStatusInput, setInitialStatusInput] = useState<FlagshipBranchStatus>('active');
    const [depositInput, setDepositInput] = useState<number>(
      GLOBAL_FLAGSHIP_LOCATIONS[0].setupDepositUsd,
    );
    const [rentInput, setRentInput] = useState<number>(GLOBAL_FLAGSHIP_LOCATIONS[0].monthlyRentUsd);
    const [operatingInput, setOperatingInput] = useState<number>(
      GLOBAL_FLAGSHIP_LOCATIONS[0].monthlyOperatingUsd,
    );
    const [capacityInput, setCapacityInput] = useState<number>(
      GLOBAL_FLAGSHIP_LOCATIONS[0].capacityUnits,
    );
    const [footfallInput, setFootfallInput] = useState<number>(
      GLOBAL_FLAGSHIP_LOCATIONS[0].footfallMultiplier,
    );
    const [selectedVentureIds, setSelectedVentureIds] = useState<string[]>([]);

    const applyPresetLocation = (preset: FlagshipLocationPreset) => {
      setSelectedPresetId(preset.id);
      setLocationMode('preset');
      setBranchName(`${brandName} ${preset.city} ${FLAGSHIP_TIER_LABELS[preset.defaultTier]}`);
      setCityInput(preset.city);
      setDistrictInput(preset.district);
      setCountryInput(preset.country);
      setRegionInput(preset.regionCode);
      setTierInput(preset.defaultTier);
      setDepositInput(preset.setupDepositUsd);
      setRentInput(preset.monthlyRentUsd);
      setOperatingInput(preset.monthlyOperatingUsd);
      setCapacityInput(preset.capacityUnits);
      setFootfallInput(preset.footfallMultiplier);
    };

    const handleCreateBranch = () => {
      const res = openFlagshipBranch(economy, {
        name: branchName,
        city: cityInput,
        district: districtInput,
        country: countryInput,
        regionCode: regionInput,
        storeTier: tierInput,
        status: initialStatusInput,
        account: accountMode,
        setupDepositUsd: depositInput,
        monthlyRentUsd: rentInput,
        monthlyOperatingUsd: operatingInput,
        capacityUnits: capacityInput,
        allocatedVentureIds: selectedVentureIds.length > 0 ? selectedVentureIds : undefined,
        footfallMultiplier: locationMode === 'preset' ? footfallInput : 1.25,
        storyDayKey: storyStamp.dayKey,
      });
      if (!res.ok) {
        onShowBanner?.(res.error, 'err');
        return;
      }
      onUpdateEconomy(() => res.nextEconomy);
      setShowOpenDrawer(false);
      setSelectedVentureIds([]);
      onShowBanner?.(
        `Đã thuê mặt bằng & mở ${res.branch.name} (${res.branch.city}) · Đặt cọc -${formatUsdCompactSimple(res.branch.setupDepositUsd)}.`,
        'info',
      );
    };

    // ------------------------------------------------------------------
    // 2. Per-branch Config Editor + Close Confirmation
    // ------------------------------------------------------------------
    const [editingBranchId, setEditingBranchId] = useState<string | null>(null);
    const [editName, setEditName] = useState('');
    const [editRent, setEditRent] = useState(0);
    const [editOperating, setEditOperating] = useState(0);
    const [editCapacity, setEditCapacity] = useState(500);
    const [editVentureIds, setEditVentureIds] = useState<string[]>([]);
    const [confirmCloseBranchId, setConfirmCloseBranchId] = useState<string | null>(null);

    const openBranchEditor = (b: ShowbizFlagshipBranch) => {
      if (editingBranchId === b.id) {
        setEditingBranchId(null);
        setConfirmCloseBranchId(null);
        return;
      }
      setOpeningDrawerBranchId(null);
      setEditingBranchId(b.id);
      setConfirmCloseBranchId(null);
      setEditName(b.name);
      setEditRent(b.monthlyRentUsd);
      setEditOperating(b.monthlyOperatingUsd);
      setEditCapacity(b.capacityUnits);
      setEditVentureIds(b.allocatedVentureIds || []);
    };

    const handleSaveBranchConfig = (branchId: string) => {
      const res = updateFlagshipBranch(economy, branchId, {
        name: editName,
        monthlyRentUsd: editRent,
        monthlyOperatingUsd: editOperating,
        capacityUnits: editCapacity,
        allocatedVentureIds: editVentureIds,
      });
      if (!res.ok) {
        onShowBanner?.(res.error, 'err');
        return;
      }
      onUpdateEconomy(() => res.nextEconomy);
      setEditingBranchId(null);
      onShowBanner?.(`Đã cập nhật cấu hình chi nhánh ${res.branch.name}.`, 'info');
    };

    const handleToggleBranchStatus = (b: ShowbizFlagshipBranch) => {
      const nextStatus: FlagshipBranchStatus =
        b.status === 'active' ? 'paused' : 'active';
      const res = updateFlagshipBranch(economy, b.id, { status: nextStatus });
      if (!res.ok) {
        onShowBanner?.(res.error, 'err');
        return;
      }
      onUpdateEconomy(() => res.nextEconomy);
      onShowBanner?.(
        nextStatus === 'active'
          ? `Đã kích hoạt hoạt động cho ${b.name}.`
          : `Đã tạm dừng ${b.name} (giảm phí vận hành còn 20%, thuê giữ chỗ 60%).`,
        'info',
      );
    };

    const handleCloseBranchPermanently = (b: ShowbizFlagshipBranch) => {
      const res = updateFlagshipBranch(economy, b.id, { status: 'closed' });
      if (!res.ok) {
        onShowBanner?.(res.error, 'err');
        return;
      }
      onUpdateEconomy(() => res.nextEconomy);
      setEditingBranchId(null);
      setConfirmCloseBranchId(null);
      onShowBanner?.(`Đã đóng cửa chi nhánh ${b.name} (ngừng trừ phí thuê hàng tháng).`, 'info');
    };

    // ------------------------------------------------------------------
    // 3. Monthly Settlement Actions
    // ------------------------------------------------------------------
    const handleSettleMonth = (branchId?: string) => {
      const res = settleFlagshipBranchesManually(economy, {
        branchId,
        storyDayKey: storyStamp.dayKey,
      });
      if (!res.ok) {
        onShowBanner?.(res.error, 'err');
        return;
      }
      onUpdateEconomy(() => res.nextEconomy);
      const label = branchId
        ? 'Đã chốt tháng chi nhánh'
        : `Đã chốt tháng ${res.settledCount} chi nhánh`;
      onShowBanner?.(
        `${label}: bán ${res.totalUnitsSold} sp · DT ${formatUsdCompactSimple(res.totalRevenueUsd)} · Thuê & VH -${formatUsdCompactSimple(res.totalFixedCostUsd)} · Ròng ${formatUsdCompactSimple(res.totalNetUsd, true)}.`,
        res.totalNetUsd >= 0 ? 'info' : 'err',
      );
    };

    // ------------------------------------------------------------------
    // 4. Celebrity Ribbon-Cutting & Opening Event Drawer
    // ------------------------------------------------------------------
    const [openingDrawerBranchId, setOpeningDrawerBranchId] = useState<string | null>(null);
    const [eventType, setEventType] = useState<FlagshipOpeningEvent['eventType']>('grand_opening');
    const [eventTitle, setEventTitle] = useState('');
    const [eventProdCost, setEventProdCost] = useState(12_000);
    const [eventNote, setEventNote] = useState('');
    const [selectedGuests, setSelectedGuests] = useState<FlagshipOpeningGuest[]>([]);
    const [guestSourceTab, setGuestSourceTab] = useState<'contact' | 'directory' | 'custom'>(
      'contact',
    );
    const [guestSearch, setGuestSearch] = useState('');
    const [customGuestName, setCustomGuestName] = useState('');
    const [customGuestRole, setCustomGuestRole] = useState('Khách mời VIP / Nghệ sĩ');
    const [customGuestFee, setCustomGuestFee] = useState(0);
    const [pushToStory, setPushToStory] = useState(true);
    const [publishToMxh, setPublishToMxh] = useState(true);

    const guestCandidates = useMemo(() => buildFlagshipGuestCandidates(phone), [phone]);
    const contactCandidates = useMemo(
      () => guestCandidates.filter((g) => g.source === 'contact'),
      [guestCandidates],
    );
    const directoryCandidates = useMemo(
      () => guestCandidates.filter((g) => g.source === 'directory'),
      [guestCandidates],
    );

    const visibleGuestCandidates = useMemo(() => {
      const pool = guestSourceTab === 'contact' ? contactCandidates : directoryCandidates;
      const q = guestSearch.trim().toLowerCase();
      if (!q) return pool.slice(0, 20);
      return pool
        .filter((g) => `${g.name} ${g.role} ${g.handle || ''}`.toLowerCase().includes(q))
        .slice(0, 20);
    }, [contactCandidates, directoryCandidates, guestSourceTab, guestSearch]);

    const openRibbonCuttingDrawer = (b: ShowbizFlagshipBranch) => {
      if (openingDrawerBranchId === b.id) {
        setOpeningDrawerBranchId(null);
        return;
      }
      setEditingBranchId(null);
      setOpeningDrawerBranchId(b.id);
      const nextType: FlagshipOpeningEvent['eventType'] = b.openingCompleted
        ? 'capsule_launch'
        : 'grand_opening';
      setEventType(nextType);
      setEventTitle(
        nextType === 'grand_opening'
          ? `Lễ Cắt Băng Khai Trương ${b.name}`
          : `Sự kiện Ra Mắt BST & VIP Night tại ${b.name}`,
      );
      setEventProdCost(b.storeTier === 'flagship' ? 14_000 : b.storeTier === 'concept_store' ? 9_500 : 6_000);
      setEventNote('');
      setSelectedGuests([]);
      setGuestSearch('');
      setGuestSourceTab(contactCandidates.length > 0 ? 'contact' : 'directory');
      setPushToStory(true);
      setPublishToMxh(Boolean(onPublishShowcasePost));
    };

    const toggleGuestSelection = (guest: FlagshipOpeningGuest) => {
      setSelectedGuests((prev) => {
        const exists = prev.some((g) => g.id === guest.id);
        if (exists) return prev.filter((g) => g.id !== guest.id);
        if (prev.length >= 8) {
          onShowBanner?.('Tối đa 8 khách mời đặc biệt mỗi sự kiện.', 'err');
          return prev;
        }
        return [...prev, guest];
      });
    };

    const handleAddCustomGuest = () => {
      const cleanName = customGuestName.trim();
      if (!cleanName) {
        onShowBanner?.('Hãy nhập tên khách mời VIP / người nổi tiếng.', 'err');
        return;
      }
      if (selectedGuests.length >= 8) {
        onShowBanner?.('Tối đa 8 khách mời đặc biệt mỗi sự kiện.', 'err');
        return;
      }
      const newGuest: FlagshipOpeningGuest = {
        id: `custom_guest_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        name: cleanName.slice(0, 48),
        role: customGuestRole.trim().slice(0, 48) || 'Khách mời VIP',
        followers: 2_500_000,
        source: 'custom',
        feeUsd: Math.max(0, Math.round(Number(customGuestFee) || 0)),
        hypeImpact: 12,
      };
      setSelectedGuests((prev) => [...prev, newGuest]);
      setCustomGuestName('');
      setCustomGuestFee(0);
    };

    const projectedEventStats = useMemo(() => {
      const guestFees = selectedGuests.reduce((s, g) => s + Math.max(0, g.feeUsd || 0), 0);
      const totalCost = Math.max(0, Math.round(eventProdCost || 0)) + guestFees;
      const baseHype = eventType === 'grand_opening' ? 14 : eventType === 'capsule_launch' ? 11 : 9;
      const guestHype = selectedGuests.reduce((s, g) => s + Math.max(4, g.hypeImpact || 8), 0);
      const hypeGain = Math.min(45, baseHype + Math.round(guestHype * 0.72));
      const totalFollowers = selectedGuests.reduce(
        (s, g) => s + Math.max(50_000, g.followers || 180_000),
        0,
      );
      const reach = Math.round(180_000 + totalFollowers * 0.14 + hypeGain * 22_000);
      return { guestFees, totalCost, hypeGain, reach };
    }, [selectedGuests, eventProdCost, eventType]);

    const handleHostOpeningEvent = async (b: ShowbizFlagshipBranch) => {
      const canPublishMxh = publishToMxh && Boolean(onPublishShowcasePost);
      const res = hostFlagshipOpeningEvent(economy, {
        branchId: b.id,
        eventType,
        title: eventTitle,
        guests: selectedGuests,
        productionCostUsd: eventProdCost,
        account: accountMode,
        storyDateLabel: storyStamp.dateLabel,
        storyDayKey: storyStamp.dayKey,
        pushedToStory: pushToStory,
        publishedToMxh: canPublishMxh,
        note: eventNote,
      });
      if (!res.ok) {
        onShowBanner?.(res.error, 'err');
        return;
      }

      const inv = computeBranchEligibleInventory(res.nextEconomy, res.branch);
      onUpdateEconomy(() => res.nextEconomy);
      setOpeningDrawerBranchId(null);

      if (canPublishMxh && onPublishShowcasePost) {
        const displayName = (phone.customDisplayName || mcName || 'Wavy').trim();
        const displayHandle =
          (phone.customHandle || '').trim() ||
          `@${displayName.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'wavyslab'}`;
        const firstVentureCover = (res.nextEconomy.ventures || []).find(
          (v) => v.coverImageData || v.coverThumbData,
        );
        const post = buildFlagshipOpeningMxhPost({
          mcName: displayName,
          mcHandle: displayHandle,
          mcRole: `Founder · ${brandName}`,
          companyName: brandName,
          branch: res.branch,
          event: res.event,
          sampleItemNames: inv.sampleItemNames,
          coverImageData: firstVentureCover?.coverImageData || firstVentureCover?.coverThumbData,
          storyDateLabel: storyStamp.dateLabel,
          storyClockMinutes: storyStamp.clockMinutes,
          storyDayKey: storyStamp.dayKey,
        });
        void onPublishShowcasePost(post);
      }

      if (pushToStory) {
        const prompt = buildFlagshipOpeningStoryPrompt({
          mcName,
          companyName: brandName,
          branch: res.branch,
          event: res.event,
          sampleItemNames: inv.sampleItemNames,
        });
        onBridgeToStory(prompt);
      }

      onShowBanner?.(
        `Đã tổ chức "${res.event.title}" (${res.branch.city}) · +${res.event.hypeGain} Hype (hiện ${res.branch.hypeScore}/100)${res.event.totalEventCostUsd > 0 ? ` · -${formatUsdCompactSimple(res.event.totalEventCostUsd)}` : ''}.`,
        'info',
      );
    };

    // ------------------------------------------------------------------
    // 5. History Section Toggle (Reports vs Events)
    // ------------------------------------------------------------------
    const [historyTab, setHistoryTab] = useState<'none' | 'reports' | 'events'>('none');

    const selectedPresetObj = useMemo(
      () => GLOBAL_FLAGSHIP_LOCATIONS.find((l) => l.id === selectedPresetId) || GLOBAL_FLAGSHIP_LOCATIONS[0],
      [selectedPresetId],
    );

    return (
      <div className="space-y-2.5">
        {/* GLOBAL OPERATIONS KPI & ACTION HEADER */}
        <div className="space-y-2.5 rounded-2xl border border-emerald-400/25 bg-[#10192b] p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[12.5px] font-extrabold text-slate-50">
                <Globe2 className="h-4 w-4 shrink-0 text-emerald-300" />
                <span>Hệ thống Chi nhánh Flagship — {brandName}</span>
              </div>
              <div className="text-[10px] text-slate-400">
                Tự động chốt doanh thu bán lẻ &amp; trừ thuê mặt bằng khi qua tháng mới · Ngày truyện:{' '}
                <span className="text-sky-300">{storyStamp.dateLabel}</span>
              </div>
            </div>

            {/* Account Switcher */}
            <div className="flex items-center gap-1 rounded-lg bg-[#0b1323] p-0.5 ring-1 ring-white/[0.08]">
              <button
                type="button"
                onClick={() => onChangeAccountMode?.('personal')}
                className={`rounded-md px-2 py-1 text-[10px] font-bold transition ${
                  accountMode === 'personal'
                    ? 'bg-emerald-500/24 text-emerald-100 ring-1 ring-emerald-400/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Cá nhân: {formatUsd(economy.personalBalanceUsd, { compact: true })}
              </button>
              {economy.companyFounded && (
                <button
                  type="button"
                  onClick={() => onChangeAccountMode?.('company')}
                  className={`rounded-md px-2 py-1 text-[10px] font-bold transition ${
                    accountMode === 'company'
                      ? 'bg-sky-500/24 text-sky-100 ring-1 ring-sky-400/40'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Công ty: {formatUsd(economy.companyBalanceUsd, { compact: true })}
                </button>
              )}
            </div>
          </div>

          {/* 4-cell KPI strip */}
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            <div className="rounded-xl bg-[#0b1323] px-2.5 py-2 ring-1 ring-white/[0.06]">
              <div className="text-[9.5px] text-slate-400">Chi nhánh hoạt động</div>
              <div className="mt-0.5 text-[13px] font-extrabold text-emerald-200 tabular-nums">
                {opsSummary.activeBranches}
                <span className="text-[10px] font-semibold text-slate-400">
                  /{opsSummary.totalBranches}
                </span>
              </div>
              <div className="text-[9px] text-slate-500">
                Hype TB {opsSummary.avgHypeScore || 0}/100
              </div>
            </div>

            <div className="rounded-xl bg-[#0b1323] px-2.5 py-2 ring-1 ring-white/[0.06]">
              <div className="text-[9.5px] text-slate-400">Thuê + VH / tháng</div>
              <div className="mt-0.5 text-[13px] font-extrabold text-amber-200 tabular-nums">
                {formatUsdCompactSimple(opsSummary.monthlyTotalFixedCostUsd)}
              </div>
              <div className="truncate text-[9px] text-slate-500 tabular-nums">
                Thuê {formatUsdCompactSimple(opsSummary.monthlyRentCommitmentUsd)} · VH{' '}
                {formatUsdCompactSimple(opsSummary.monthlyOperatingCommitmentUsd)}
              </div>
            </div>

            <div className="rounded-xl bg-[#0b1323] px-2.5 py-2 ring-1 ring-white/[0.06]">
              <div className="text-[9.5px] text-slate-400">Doanh thu lũy kế</div>
              <div className="mt-0.5 text-[13px] font-extrabold text-sky-200 tabular-nums">
                {formatUsdCompactSimple(opsSummary.totalGrossRevenueUsd)}
              </div>
              <div className="text-[9px] text-slate-500 tabular-nums">
                Đã bán {opsSummary.totalUnitsSold.toLocaleString('en-US')} sp
              </div>
            </div>

            <div className="rounded-xl bg-[#0b1323] px-2.5 py-2 ring-1 ring-white/[0.06]">
              <div className="text-[9.5px] text-slate-400">Dòng tiền ròng</div>
              <div
                className={`mt-0.5 text-[13px] font-extrabold tabular-nums ${
                  opsSummary.totalNetProfitUsd >= 0 ? 'text-emerald-300' : 'text-rose-300'
                }`}
              >
                {formatUsdCompactSimple(opsSummary.totalNetProfitUsd, true)}
              </div>
              <div className="truncate text-[9px] text-slate-500 tabular-nums">
                {opsSummary.latestMonthLabel
                  ? `${opsSummary.latestMonthLabel}: ${formatUsdCompactSimple(opsSummary.latestMonthNetUsd, true)}`
                  : 'Chưa chốt kỳ tháng'}
              </div>
            </div>
          </div>

          {/* Primary Actions Row */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowOpenDrawer((v) => !v)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-emerald-500/24 px-3 text-[11.5px] font-bold text-emerald-50 ring-1 ring-inset ring-emerald-400/45 transition-colors hover:bg-emerald-500/34"
            >
              <Plus className="h-3.5 w-3.5 shrink-0" />
              <span>{showOpenDrawer ? 'Đóng form thuê mặt bằng' : 'Thuê mặt bằng & Mở chi nhánh'}</span>
            </button>

            {opsSummary.activeBranches + opsSummary.pausedBranches > 0 && (
              <button
                type="button"
                onClick={() => handleSettleMonth()}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-sky-500/20 px-3 text-[11.5px] font-bold text-sky-100 ring-1 ring-inset ring-sky-400/40 transition-colors hover:bg-sky-500/30"
              >
                <CalendarClock className="h-3.5 w-3.5 shrink-0" />
                <span>Chốt tháng toàn hệ thống</span>
              </button>
            )}

            {(reports.length > 0 || openingEvents.length > 0) && (
              <div className="flex w-full items-center gap-1.5 sm:ml-auto sm:w-auto">
                <button
                  type="button"
                  onClick={() => setHistoryTab((t) => (t === 'reports' ? 'none' : 'reports'))}
                  className={`inline-flex min-h-[36px] flex-1 items-center justify-center gap-1 rounded-lg px-2.5 text-[10.5px] font-semibold ring-1 ring-inset sm:flex-none ${
                    historyTab === 'reports'
                      ? 'bg-sky-500/22 text-sky-100 ring-sky-400/40'
                      : 'bg-white/[0.05] text-slate-300 ring-white/[0.08] hover:bg-white/[0.1]'
                  }`}
                >
                  <ReceiptText className="h-3 w-3" />
                  <span>Báo cáo ({reports.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setHistoryTab((t) => (t === 'events' ? 'none' : 'events'))}
                  className={`inline-flex min-h-[36px] flex-1 items-center justify-center gap-1 rounded-lg px-2.5 text-[10.5px] font-semibold ring-1 ring-inset sm:flex-none ${
                    historyTab === 'events'
                      ? 'bg-amber-500/22 text-amber-100 ring-amber-400/40'
                      : 'bg-white/[0.05] text-slate-300 ring-white/[0.08] hover:bg-white/[0.1]'
                  }`}
                >
                  <Scissors className="h-3 w-3" />
                  <span>Khai trương ({openingEvents.length})</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ============================================================ */}
        {/* COLLAPSIBLE DRAWER: RENT & OPEN NEW GLOBAL FLAGSHIP BRANCH   */}
        {/* ============================================================ */}
        {showOpenDrawer && (
          <div className="space-y-2.5 rounded-2xl border border-emerald-400/30 bg-[#0d1628] p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[12px] font-bold text-emerald-100">
                <Building2 className="h-4 w-4 shrink-0 text-emerald-300" />
                <span>Thuê mặt bằng &amp; Mở chi nhánh toàn cầu</span>
              </div>
              <button
                type="button"
                onClick={() => setShowOpenDrawer(false)}
                className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-white/[0.06] text-slate-400 hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Mode Switch: 12 Global Fashion Capitals vs Custom Location */}
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#09101f] p-1 ring-1 ring-white/[0.08]">
              <button
                type="button"
                onClick={() => setLocationMode('preset')}
                className={`min-h-[30px] rounded-lg text-[10.5px] font-bold transition ${
                  locationMode === 'preset'
                    ? 'bg-emerald-500/24 text-emerald-100 ring-1 ring-emerald-400/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                12 Kinh đô thời trang
              </button>
              <button
                type="button"
                onClick={() => setLocationMode('custom')}
                className={`min-h-[30px] rounded-lg text-[10.5px] font-bold transition ${
                  locationMode === 'custom'
                    ? 'bg-sky-500/24 text-sky-100 ring-1 ring-sky-400/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Tự nhập thành phố / khu vực
              </button>
            </div>

            {locationMode === 'preset' && (
              <div className="space-y-1.5">
                <select
                  value={selectedPresetId}
                  onChange={(e) => {
                    const found = GLOBAL_FLAGSHIP_LOCATIONS.find((l) => l.id === e.target.value);
                    if (found) applyPresetLocation(found);
                  }}
                  className="min-h-[36px] w-full rounded-xl bg-[#141f35] px-2.5 text-[11.5px] font-semibold text-slate-100 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-emerald-400/50"
                >
                  {GLOBAL_FLAGSHIP_LOCATIONS.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.city} ({loc.district}, {loc.country}) — Thuê{' '}
                      {formatUsdCompactSimple(loc.monthlyRentUsd)}/tháng · Cọc{' '}
                      {formatUsdCompactSimple(loc.setupDepositUsd)}
                    </option>
                  ))}
                </select>
                <div className="rounded-lg bg-[#09101f] px-2.5 py-1.5 text-[10px] text-slate-300">
                  <span className="font-semibold text-emerald-300">
                    {selectedPresetObj.city} · {selectedPresetObj.district}:
                  </span>{' '}
                  {selectedPresetObj.vibeNote}
                </div>
              </div>
            )}

            {/* Branch Form Fields */}
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              <label className="space-y-0.5 sm:col-span-2">
                <span className="text-[10px] font-semibold text-slate-400">Tên cửa hàng / chi nhánh</span>
                <input
                  type="text"
                  value={branchName}
                  onChange={(e) => setBranchName(e.target.value)}
                  placeholder={`VD: ${brandName} Seongsu Flagship`}
                  className="min-h-[34px] w-full rounded-lg bg-[#141f35] px-2.5 text-[11.5px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.09] focus:outline-none focus:ring-emerald-400/50"
                />
              </label>

              {locationMode === 'custom' && (
                <>
                  <label className="space-y-0.5">
                    <span className="text-[10px] font-semibold text-slate-400">Thành phố</span>
                    <input
                      type="text"
                      value={cityInput}
                      onChange={(e) => setCityInput(e.target.value)}
                      placeholder="VD: Busan, Bangkok, Berlin..."
                      className="min-h-[34px] w-full rounded-lg bg-[#141f35] px-2.5 text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.09] focus:outline-none"
                    />
                  </label>
                  <label className="space-y-0.5">
                    <span className="text-[10px] font-semibold text-slate-400">Quận / Khu phố</span>
                    <input
                      type="text"
                      value={districtInput}
                      onChange={(e) => setDistrictInput(e.target.value)}
                      placeholder="VD: Hannam-dong, Siam Square..."
                      className="min-h-[34px] w-full rounded-lg bg-[#141f35] px-2.5 text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.09] focus:outline-none"
                    />
                  </label>
                  <label className="space-y-0.5">
                    <span className="text-[10px] font-semibold text-slate-400">Quốc gia</span>
                    <input
                      type="text"
                      value={countryInput}
                      onChange={(e) => setCountryInput(e.target.value)}
                      placeholder="VD: Hàn Quốc, Thái Lan..."
                      className="min-h-[34px] w-full rounded-lg bg-[#141f35] px-2.5 text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.09] focus:outline-none"
                    />
                  </label>
                  <label className="space-y-0.5">
                    <span className="text-[10px] font-semibold text-slate-400">Khu vực</span>
                    <select
                      value={regionInput}
                      onChange={(e) => setRegionInput(e.target.value as FlagshipRegionCode)}
                      className="min-h-[34px] w-full rounded-lg bg-[#141f35] px-2 text-[11px] font-semibold text-slate-100 ring-1 ring-inset ring-white/[0.09] focus:outline-none"
                    >
                      {REGION_ORDER.map((r) => (
                        <option key={r} value={r}>
                          {FLAGSHIP_REGION_LABELS[r]}
                        </option>
                      ))}
                    </select>
                  </label>
                </>
              )}

              <label className="space-y-0.5">
                <span className="text-[10px] font-semibold text-slate-400">Mô hình cửa hàng</span>
                <select
                  value={tierInput}
                  onChange={(e) => setTierInput(e.target.value as FlagshipStoreTier)}
                  className="min-h-[34px] w-full rounded-lg bg-[#141f35] px-2 text-[11px] font-semibold text-slate-100 ring-1 ring-inset ring-white/[0.09] focus:outline-none"
                >
                  <option value="flagship">Flagship Store (Chủ lực)</option>
                  <option value="concept_store">Concept Store (Showroom)</option>
                  <option value="popup_atelier">Pop-up Atelier (Giới hạn)</option>
                </select>
              </label>

              <label className="space-y-0.5">
                <span className="text-[10px] font-semibold text-slate-400">Trạng thái ban đầu</span>
                <select
                  value={initialStatusInput}
                  onChange={(e) => setInitialStatusInput(e.target.value as FlagshipBranchStatus)}
                  className="min-h-[34px] w-full rounded-lg bg-[#141f35] px-2 text-[11px] font-semibold text-slate-100 ring-1 ring-inset ring-white/[0.09] focus:outline-none"
                >
                  <option value="active">Đang hoạt động ngay</option>
                  <option value="preparing">Chuẩn bị khai trương (chờ cắt băng)</option>
                </select>
              </label>

              <label className="space-y-0.5">
                <span className="text-[10px] font-semibold text-slate-400">Đặt cọc &amp; Thi công ($)</span>
                <input
                  type="number"
                  min={0}
                  value={depositInput}
                  onChange={(e) => setDepositInput(Math.max(0, Number(e.target.value) || 0))}
                  className="min-h-[34px] w-full rounded-lg bg-[#141f35] px-2.5 text-[11px] font-bold text-amber-200 ring-1 ring-inset ring-white/[0.09] tabular-nums focus:outline-none"
                />
              </label>

              <label className="space-y-0.5">
                <span className="text-[10px] font-semibold text-slate-400">Sức chứa trưng bày (sp)</span>
                <input
                  type="number"
                  min={20}
                  value={capacityInput}
                  onChange={(e) => setCapacityInput(Math.max(20, Number(e.target.value) || 100))}
                  className="min-h-[34px] w-full rounded-lg bg-[#141f35] px-2.5 text-[11px] font-bold text-sky-200 ring-1 ring-inset ring-white/[0.09] tabular-nums focus:outline-none"
                />
              </label>

              <label className="space-y-0.5">
                <span className="text-[10px] font-semibold text-slate-400">Tiền thuê mặt bằng / tháng ($)</span>
                <input
                  type="number"
                  min={0}
                  value={rentInput}
                  onChange={(e) => setRentInput(Math.max(0, Number(e.target.value) || 0))}
                  className="min-h-[34px] w-full rounded-lg bg-[#141f35] px-2.5 text-[11px] font-bold text-rose-200 ring-1 ring-inset ring-white/[0.09] tabular-nums focus:outline-none"
                />
              </label>

              <label className="space-y-0.5">
                <span className="text-[10px] font-semibold text-slate-400">Chi phí vận hành / tháng ($)</span>
                <input
                  type="number"
                  min={0}
                  value={operatingInput}
                  onChange={(e) => setOperatingInput(Math.max(0, Number(e.target.value) || 0))}
                  className="min-h-[34px] w-full rounded-lg bg-[#141f35] px-2.5 text-[11px] font-bold text-rose-200 ring-1 ring-inset ring-white/[0.09] tabular-nums focus:outline-none"
                />
              </label>
            </div>

            {/* Optional BST / Venture Allocation */}
            {activeVentures.length > 0 && (
              <div className="space-y-1">
                <div className="text-[10px] font-semibold text-slate-400">
                  Phân bổ BST / Dự án bán tại chi nhánh (để trống = toàn bộ sản phẩm đã mở bán của {brandName}):
                </div>
                <div className="flex flex-wrap gap-1">
                  {activeVentures.map((v) => {
                    const checked = selectedVentureIds.includes(v.id);
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() =>
                          setSelectedVentureIds((prev) =>
                            checked ? prev.filter((id) => id !== v.id) : [...prev, v.id],
                          )
                        }
                        className={`rounded-lg px-2 py-1 text-[10px] font-semibold ring-1 ring-inset transition ${
                          checked
                            ? 'bg-emerald-500/24 text-emerald-100 ring-emerald-400/45'
                            : 'bg-[#141f35] text-slate-300 ring-white/[0.08] hover:bg-white/[0.08]'
                        }`}
                      >
                        {checked ? '✓ ' : ''}
                        {v.dropCode ? `[${v.dropCode}] ` : ''}
                        {v.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-2">
              <div className="text-[10px] text-slate-400 tabular-nums">
                Trừ đặt cọc từ TK {accountMode === 'company' ? 'Công ty' : 'Cá nhân'}:{' '}
                <span className={depositInput > activeBalanceUsd ? 'font-bold text-rose-300' : 'font-bold text-emerald-300'}>
                  {formatUsdCompactSimple(depositInput)}
                </span>{' '}
                / {formatUsd(activeBalanceUsd, { compact: true })}
              </div>
              <button
                type="button"
                onClick={handleCreateBranch}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-emerald-500/28 px-3.5 text-[11.5px] font-bold text-emerald-50 ring-1 ring-emerald-400/50 hover:bg-emerald-500/38"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Ký hợp đồng thuê &amp; Mở chi nhánh</span>
              </button>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* COLLAPSIBLE FINANCIAL REPORTS & OPENING EVENTS HISTORY        */}
        {/* ============================================================ */}
        {historyTab === 'reports' && (
          <div className="space-y-2 rounded-2xl border border-sky-400/25 bg-[#0d1628] p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11.5px] font-bold text-sky-100">
                <ReceiptText className="h-3.5 w-3.5 text-sky-300" />
                <span>Báo cáo Doanh thu &amp; Chi phí hàng tháng ({reports.length})</span>
              </div>
              <button
                type="button"
                onClick={() => setHistoryTab('none')}
                className="text-slate-400 hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            {reports.length === 0 ? (
              <div className="text-[11px] text-slate-400">Chưa có báo cáo tháng nào.</div>
            ) : (
              <div className="max-h-[260px] space-y-1.5 overflow-y-auto pr-0.5">
                {reports.slice(0, 24).map((r) => (
                  <div
                    key={r.id}
                    className="flex flex-wrap items-center justify-between gap-1.5 rounded-xl bg-[#111c32] px-2.5 py-2 text-[10.5px] ring-1 ring-white/[0.06]"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-slate-100">
                        {r.monthLabel} · {r.branchName}
                      </div>
                      <div className="text-[9.5px] text-slate-400 tabular-nums">
                        {r.cityLabel} · Bán {r.unitsSold} sp · DT {formatUsdCompactSimple(r.grossRevenueUsd)} · Thuê &amp; VH -
                        {formatUsdCompactSimple(r.rentUsd + r.operatingCostUsd)}
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-md px-2 py-0.5 text-[10.5px] font-extrabold tabular-nums ${
                        r.netCashflowUsd >= 0
                          ? 'bg-emerald-500/18 text-emerald-200 ring-1 ring-emerald-400/30'
                          : 'bg-rose-500/18 text-rose-200 ring-1 ring-rose-400/30'
                      }`}
                    >
                      {formatUsdCompactSimple(r.netCashflowUsd, true)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {historyTab === 'events' && (
          <div className="space-y-2 rounded-2xl border border-amber-400/25 bg-[#0d1628] p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11.5px] font-bold text-amber-100">
                <Scissors className="h-3.5 w-3.5 text-amber-300" />
                <span>Lịch sử Cắt băng Khai trương &amp; Sự kiện ({openingEvents.length})</span>
              </div>
              <button
                type="button"
                onClick={() => setHistoryTab('none')}
                className="text-slate-400 hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            {openingEvents.length === 0 ? (
              <div className="text-[11px] text-slate-400">Chưa tổ chức sự kiện khai trương nào.</div>
            ) : (
              <div className="max-h-[260px] space-y-1.5 overflow-y-auto pr-0.5">
                {openingEvents.slice(0, 20).map((ev) => (
                  <div
                    key={ev.id}
                    className="space-y-1 rounded-xl bg-[#111c32] px-2.5 py-2 text-[10.5px] ring-1 ring-white/[0.06]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span className="font-bold text-amber-100">{ev.title}</span>
                      <span className="rounded bg-amber-500/18 px-1.5 py-0.5 text-[9.5px] font-bold text-amber-200 tabular-nums">
                        +{ev.hypeGain} Hype · ~{Math.round(ev.mediaReachEstimate / 1000)}K reach
                      </span>
                    </div>
                    <div className="text-[9.5px] text-slate-400">
                      {ev.branchName} ({ev.cityLabel})
                      {ev.storyDateLabel ? ` · ${ev.storyDateLabel}` : ''} · Chi phí{' '}
                      {formatUsdCompactSimple(ev.totalEventCostUsd)}
                    </div>
                    {ev.guests.length > 0 && (
                      <div className="text-[9.5px] text-sky-200/90">
                        Khách mời: {ev.guests.map((g) => g.name).join(', ')}
                      </div>
                    )}
                    <div className="flex flex-wrap items-center gap-1 text-[9px]">
                      {ev.pushedToStory && (
                        <span className="rounded bg-violet-500/18 px-1.5 py-0.5 font-semibold text-violet-200">
                          Đã đẩy vào truyện
                        </span>
                      )}
                      {ev.publishedToMxh && (
                        <span className="rounded bg-sky-500/18 px-1.5 py-0.5 font-semibold text-sky-200">
                          Đã đăng MXH
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ============================================================ */}
        {/* GLOBAL BRANCHES LIST                                         */}
        {/* ============================================================ */}
        {branches.length === 0 ? (
          <div className="space-y-2.5 rounded-2xl border border-white/[0.08] bg-[#10192b] p-4 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30">
              <Store className="h-5 w-5" />
            </div>
            <div className="text-[12.5px] font-bold text-slate-100">
              Chưa mở chi nhánh Flagship toàn cầu nào
            </div>
            <p className="mx-auto max-w-md text-[11px] text-slate-400">
              Thuê mặt bằng tại Seoul, Los Angeles, Tokyo, Paris, New York hay TP.HCM để bán lẻ trực tiếp các sản phẩm đã mở bán của {brandName}, theo dõi doanh thu – tiền thuê hàng tháng và mời dàn sao tới cắt băng khai trương.
            </p>
            <button
              type="button"
              onClick={() => setShowOpenDrawer(true)}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-emerald-500/24 px-3.5 text-[11.5px] font-bold text-emerald-50 ring-1 ring-emerald-400/45 hover:bg-emerald-500/34"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Mở chi nhánh Flagship đầu tiên</span>
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {branches.map((branch) => {
              const inv = computeBranchEligibleInventory(economy, branch);
              const isOpeningOpen = openingDrawerBranchId === branch.id;
              const isConfigOpen = editingBranchId === branch.id;
              const isClosed = branch.status === 'closed';
              const statusTone =
                branch.status === 'active'
                  ? 'bg-emerald-500/18 text-emerald-200 ring-emerald-400/35'
                  : branch.status === 'preparing'
                    ? 'bg-amber-500/18 text-amber-200 ring-amber-400/35'
                    : branch.status === 'paused'
                      ? 'bg-sky-500/18 text-sky-200 ring-sky-400/35'
                      : 'bg-slate-700/40 text-slate-400 ring-white/10';

              return (
                <div
                  key={branch.id}
                  className={`space-y-2 rounded-2xl border p-3 ${
                    isClosed
                      ? 'border-white/[0.06] bg-[#0d1423]/75 opacity-80'
                      : 'border-white/[0.09] bg-[#10192b]'
                  }`}
                >
                  {/* Branch Header */}
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Crown className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                        <span className="truncate text-[12.5px] font-extrabold text-slate-50">
                          {branch.name}
                        </span>
                        <span className="rounded bg-white/[0.07] px-1.5 py-0.5 text-[9px] font-semibold text-slate-300">
                          {FLAGSHIP_TIER_LABELS[branch.storeTier]}
                        </span>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[9px] font-bold ring-1 ring-inset ${statusTone}`}
                        >
                          {FLAGSHIP_STATUS_LABELS[branch.status]}
                        </span>
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[10px] text-slate-400">
                        <span className="inline-flex items-center gap-0.5 text-sky-300">
                          <MapPin className="h-3 w-3 shrink-0" />
                          {branch.city}
                          {branch.district && branch.district !== branch.city
                            ? ` · ${branch.district}`
                            : ''}
                          , {branch.country}
                        </span>
                        <span>·</span>
                        <span>TK {branch.account === 'company' ? 'Công ty' : 'Cá nhân'}</span>
                        <span>·</span>
                        <span
                          className={
                            branch.openingCompleted ? 'text-emerald-300' : 'text-amber-300'
                          }
                        >
                          {branch.openingCompleted ? 'Đã cắt băng khai trương' : 'Chưa cắt băng'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 rounded-lg bg-amber-500/14 px-2 py-1 text-[10.5px] font-bold text-amber-200 ring-1 ring-amber-400/30 tabular-nums">
                      <Flame className="h-3 w-3 shrink-0" />
                      <span>Hype {branch.hypeScore}/100</span>
                    </div>
                  </div>

                  {/* Branch Metrics Grid */}
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                    <div className="rounded-xl bg-[#0b1323] px-2 py-1.5">
                      <div className="text-[9px] text-slate-400">Thuê + VH / tháng</div>
                      <div className="text-[11px] font-bold text-rose-200 tabular-nums">
                        {formatUsdCompactSimple(branch.monthlyRentUsd + branch.monthlyOperatingUsd)}
                      </div>
                      <div className="truncate text-[8.5px] text-slate-500 tabular-nums">
                        Thuê {formatUsdCompactSimple(branch.monthlyRentUsd)} · VH{' '}
                        {formatUsdCompactSimple(branch.monthlyOperatingUsd)}
                      </div>
                    </div>

                    <div className="rounded-xl bg-[#0b1323] px-2 py-1.5">
                      <div className="text-[9px] text-slate-400">Hàng mở bán phân bổ</div>
                      <div className="text-[11px] font-bold text-emerald-200 tabular-nums">
                        {inv.allocatedCappedUnits.toLocaleString('en-US')}/
                        {branch.capacityUnits.toLocaleString('en-US')} sp
                      </div>
                      <div className="truncate text-[8.5px] text-slate-500 tabular-nums">
                        {inv.eligibleItemCount} mẫu sẵn bán
                        {inv.unreleasedItemCount > 0 ? ` · ${inv.unreleasedItemCount} chờ` : ''}
                        {inv.lockedItemCount > 0 ? ` · ${inv.lockedItemCount} khóa` : ''}
                      </div>
                    </div>

                    <div className="rounded-xl bg-[#0b1323] px-2 py-1.5">
                      <div className="text-[9px] text-slate-400">Doanh thu lũy kế</div>
                      <div className="text-[11px] font-bold text-sky-200 tabular-nums">
                        {formatUsdCompactSimple(branch.totalGrossRevenueUsd)}
                      </div>
                      <div className="text-[8.5px] text-slate-500 tabular-nums">
                        Đã bán {branch.totalUnitsSold.toLocaleString('en-US')} sp · {branch.monthsSettled} kỳ
                      </div>
                    </div>

                    <div className="rounded-xl bg-[#0b1323] px-2 py-1.5">
                      <div className="text-[9px] text-slate-400">Lãi ròng chi nhánh</div>
                      <div
                        className={`text-[11px] font-bold tabular-nums ${
                          branch.totalNetProfitUsd >= 0 ? 'text-emerald-300' : 'text-rose-300'
                        }`}
                      >
                        {formatUsdCompactSimple(branch.totalNetProfitUsd, true)}
                      </div>
                      <div className="truncate text-[8.5px] text-slate-500">
                        {branch.allocatedVentureIds?.length
                          ? `Gắn ${branch.allocatedVentureIds.length} BST riêng`
                          : 'Toàn bộ BST mở bán'}
                      </div>
                    </div>
                  </div>

                  {/* Warning if no sellable released stock */}
                  {!isClosed && inv.eligibleItemCount === 0 && (
                    <div className="rounded-lg bg-amber-500/10 px-2.5 py-1.5 text-[10px] text-amber-200 ring-1 ring-amber-400/25">
                      Chi nhánh hiện có 0 sản phẩm mở bán còn kho ({inv.unreleasedItemCount} mẫu chờ ra mắt,{' '}
                      {inv.lockedItemCount} mẫu đang khóa). Sản phẩm chưa mở bán hoặc bị khóa sẽ không tự tính tiêu thụ.
                    </div>
                  )}

                  {branch.lastSettlementSummary && (
                    <div className="truncate rounded-lg bg-[#0a1120] px-2.5 py-1 text-[9.5px] text-slate-300">
                      Kỳ gần nhất: {branch.lastSettlementSummary}
                    </div>
                  )}

                  {/* Branch Action Bar */}
                  {!isClosed && (
                    <div className="flex flex-wrap items-center gap-1.5 border-t border-white/[0.06] pt-2">
                      <button
                        type="button"
                        onClick={() => openRibbonCuttingDrawer(branch)}
                        className={`inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 text-[11px] font-bold ring-1 ring-inset transition-colors ${
                          isOpeningOpen
                            ? 'bg-amber-500/32 text-amber-50 ring-amber-300/60'
                            : 'bg-amber-500/20 text-amber-100 ring-amber-400/40 hover:bg-amber-500/30'
                        }`}
                      >
                        <Scissors className="h-3.5 w-3.5 shrink-0" />
                        <span>
                          {branch.openingCompleted ? 'Sự kiện & Khách mời' : 'Cắt băng khai trương'}
                        </span>
                      </button>

                      {(branch.status === 'active' || branch.status === 'paused') && (
                        <button
                          type="button"
                          onClick={() => handleSettleMonth(branch.id)}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-sky-500/18 px-2.5 text-[11px] font-bold text-sky-100 ring-1 ring-inset ring-sky-400/35 hover:bg-sky-500/28"
                        >
                          <Coins className="h-3.5 w-3.5 shrink-0" />
                          <span>Chốt tháng</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleToggleBranchStatus(branch)}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-white/[0.06] px-2.5 text-[11px] font-semibold text-slate-200 ring-1 ring-inset ring-white/10 hover:bg-white/[0.12]"
                      >
                        {branch.status === 'active' ? (
                          <>
                            <Pause className="h-3.5 w-3.5 shrink-0" />
                            <span>Tạm dừng</span>
                          </>
                        ) : (
                          <>
                            <Play className="h-3.5 w-3.5 shrink-0" />
                            <span>Mở cửa hoạt động</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => openBranchEditor(branch)}
                        className={`ml-auto inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 text-[11px] font-semibold ring-1 ring-inset ${
                          isConfigOpen
                            ? 'bg-violet-500/24 text-violet-100 ring-violet-400/45'
                            : 'bg-white/[0.05] text-slate-300 ring-white/[0.08] hover:bg-white/[0.1]'
                        }`}
                      >
                        <Settings2 className="h-3.5 w-3.5 shrink-0" />
                        <span>Cấu hình</span>
                        {isConfigOpen ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  )}

                  {/* ==================================================== */}
                  {/* INLINE CELEBRITY RIBBON-CUTTING & LAUNCH EVENT DRAWER*/}
                  {/* ==================================================== */}
                  {isOpeningOpen && (
                    <div className="space-y-2.5 rounded-xl border border-amber-400/35 bg-[#0b1323] p-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-[11.5px] font-bold text-amber-100">
                          <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                          <span>Mời sao cắt băng khai trương &amp; Sự kiện — {branch.city}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setOpeningDrawerBranchId(null)}
                          className="text-slate-400 hover:text-slate-200"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                        <label className="space-y-0.5">
                          <span className="text-[10px] font-semibold text-slate-400">Loại sự kiện</span>
                          <select
                            value={eventType}
                            onChange={(e) => {
                              const t = e.target.value as FlagshipOpeningEvent['eventType'];
                              setEventType(t);
                              setEventTitle(`${FLAGSHIP_EVENT_TYPE_LABELS[t]} ${branch.name}`);
                            }}
                            className="min-h-[32px] w-full rounded-lg bg-[#141f35] px-2 text-[11px] font-semibold text-slate-100 ring-1 ring-white/[0.09] focus:outline-none"
                          >
                            <option value="grand_opening">Cắt băng khai trương</option>
                            <option value="capsule_launch">Ra mắt BST tại chi nhánh</option>
                            <option value="reopening">Tái khai trương / Private VIP</option>
                          </select>
                        </label>

                        <label className="space-y-0.5">
                          <span className="text-[10px] font-semibold text-slate-400">
                            Ngân sách dàn dựng / thảm đỏ ($)
                          </span>
                          <input
                            type="number"
                            min={0}
                            value={eventProdCost}
                            onChange={(e) =>
                              setEventProdCost(Math.max(0, Number(e.target.value) || 0))
                            }
                            className="min-h-[32px] w-full rounded-lg bg-[#141f35] px-2.5 text-[11px] font-bold text-amber-200 ring-1 ring-white/[0.09] tabular-nums focus:outline-none"
                          />
                        </label>

                        <label className="space-y-0.5 sm:col-span-2">
                          <span className="text-[10px] font-semibold text-slate-400">Tên sự kiện</span>
                          <input
                            type="text"
                            value={eventTitle}
                            onChange={(e) => setEventTitle(e.target.value)}
                            placeholder={`VD: Lễ Cắt Băng Khai Trương ${branch.name}`}
                            className="min-h-[32px] w-full rounded-lg bg-[#141f35] px-2.5 text-[11px] text-slate-100 ring-1 ring-white/[0.09] focus:outline-none"
                          />
                        </label>

                        <label className="space-y-0.5 sm:col-span-2">
                          <span className="text-[10px] font-semibold text-slate-400">
                            Điểm nhấn kịch bản / ghi chú (tùy chọn)
                          </span>
                          <input
                            type="text"
                            value={eventNote}
                            onChange={(e) => setEventNote(e.target.value)}
                            placeholder="VD: Trưng bày bản mẫu Wabyss 01, DJ set ngoài trời, tặng quà VIP..."
                            className="min-h-[32px] w-full rounded-lg bg-[#141f35] px-2.5 text-[10.5px] text-slate-100 placeholder:text-slate-500 ring-1 ring-white/[0.09] focus:outline-none"
                          />
                        </label>
                      </div>

                      {/* Guest Selector */}
                      <div className="space-y-1.5 rounded-xl bg-[#09101f] p-2 ring-1 ring-white/[0.06]">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <div className="flex items-center gap-1 text-[10.5px] font-bold text-slate-200">
                            <Users className="h-3.5 w-3.5 text-amber-300" />
                            <span>Chọn dàn sao &amp; khách mời ({selectedGuests.length}/8)</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setGuestSourceTab('contact')}
                              className={`rounded-md px-2 py-0.5 text-[9.5px] font-bold ${
                                guestSourceTab === 'contact'
                                  ? 'bg-emerald-500/24 text-emerald-100 ring-1 ring-emerald-400/40'
                                  : 'bg-white/[0.05] text-slate-400'
                              }`}
                            >
                              Liên hệ ({contactCandidates.length})
                            </button>
                            <button
                              type="button"
                              onClick={() => setGuestSourceTab('directory')}
                              className={`rounded-md px-2 py-0.5 text-[9.5px] font-bold ${
                                guestSourceTab === 'directory'
                                  ? 'bg-sky-500/24 text-sky-100 ring-1 ring-sky-400/40'
                                  : 'bg-white/[0.05] text-slate-400'
                              }`}
                            >
                              Sao Showbiz ({directoryCandidates.length})
                            </button>
                            <button
                              type="button"
                              onClick={() => setGuestSourceTab('custom')}
                              className={`rounded-md px-2 py-0.5 text-[9.5px] font-bold ${
                                guestSourceTab === 'custom'
                                  ? 'bg-violet-500/24 text-violet-100 ring-1 ring-violet-400/40'
                                  : 'bg-white/[0.05] text-slate-400'
                              }`}
                            >
                              Tự nhập VIP
                            </button>
                          </div>
                        </div>

                        {/* Selected Guests Chips */}
                        {selectedGuests.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {selectedGuests.map((g) => (
                              <span
                                key={g.id}
                                className="inline-flex items-center gap-1 rounded-lg bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold text-amber-100 ring-1 ring-amber-400/35"
                              >
                                <span>{g.name}</span>
                                <span className="text-[9px] text-amber-200/80 tabular-nums">
                                  {g.feeUsd > 0 ? formatUsdCompactSimple(g.feeUsd) : 'Free'}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => toggleGuestSelection(g)}
                                  className="text-amber-200 hover:text-white"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </span>
                            ))}
                          </div>
                        )}

                        {guestSourceTab === 'custom' ? (
                          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
                            <input
                              type="text"
                              value={customGuestName}
                              onChange={(e) => setCustomGuestName(e.target.value)}
                              placeholder="Tên nghệ sĩ / VIP..."
                              className="min-h-[30px] rounded-lg bg-[#141f35] px-2 text-[10.5px] text-slate-100 placeholder:text-slate-500 ring-1 ring-white/[0.08] focus:outline-none"
                            />
                            <input
                              type="text"
                              value={customGuestRole}
                              onChange={(e) => setCustomGuestRole(e.target.value)}
                              placeholder="Vai trò (VD: Stylist, Idol...)"
                              className="min-h-[30px] rounded-lg bg-[#141f35] px-2 text-[10.5px] text-slate-100 placeholder:text-slate-500 ring-1 ring-white/[0.08] focus:outline-none"
                            />
                            <div className="flex gap-1">
                              <input
                                type="number"
                                min={0}
                                value={customGuestFee}
                                onChange={(e) =>
                                  setCustomGuestFee(Math.max(0, Number(e.target.value) || 0))
                                }
                                placeholder="Phí ($)"
                                className="min-h-[30px] min-w-0 flex-1 rounded-lg bg-[#141f35] px-2 text-[10.5px] text-amber-200 ring-1 ring-white/[0.08] tabular-nums focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={handleAddCustomGuest}
                                className="inline-flex min-h-[30px] shrink-0 items-center gap-1 rounded-lg bg-violet-500/24 px-2.5 text-[10px] font-bold text-violet-100 ring-1 ring-violet-400/40"
                              >
                                <UserPlus className="h-3 w-3" />
                                <span>Thêm</span>
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-1.5 rounded-lg bg-[#141f35] px-2 ring-1 ring-white/[0.08]">
                              <Search className="h-3 w-3 shrink-0 text-slate-500" />
                              <input
                                type="text"
                                value={guestSearch}
                                onChange={(e) => setGuestSearch(e.target.value)}
                                placeholder="Tìm tên nghệ sĩ, idol, stylist..."
                                className="min-h-[28px] w-full bg-transparent text-[10.5px] text-slate-100 placeholder:text-slate-500 focus:outline-none"
                              />
                            </div>

                            {visibleGuestCandidates.length === 0 ? (
                              <div className="py-2 text-center text-[10px] text-slate-500">
                                Không có khách mời phù hợp. Chuyển tab “Sao Showbiz” hoặc “Tự nhập VIP”.
                              </div>
                            ) : (
                              <div className="grid max-h-[155px] grid-cols-1 gap-1 overflow-y-auto pr-0.5 sm:grid-cols-2">
                                {visibleGuestCandidates.map((g) => {
                                  const isPicked = selectedGuests.some((s) => s.id === g.id);
                                  return (
                                    <button
                                      key={g.id}
                                      type="button"
                                      onClick={() => toggleGuestSelection(g)}
                                      className={`flex items-center justify-between gap-1.5 rounded-lg px-2 py-1.5 text-left ring-1 ring-inset transition ${
                                        isPicked
                                          ? 'bg-amber-500/20 text-amber-50 ring-amber-400/45'
                                          : 'bg-[#121c30] text-slate-200 ring-white/[0.07] hover:bg-[#17243d]'
                                      }`}
                                    >
                                      <div className="min-w-0">
                                        <div className="truncate text-[10.5px] font-bold">
                                          {isPicked ? '✓ ' : ''}
                                          {g.name}
                                        </div>
                                        <div className="truncate text-[9px] text-slate-400">
                                          {g.role} · {formatFollowersCompact(g.followers || 0)}
                                        </div>
                                      </div>
                                      <div className="shrink-0 text-right tabular-nums">
                                        <div className="text-[9.5px] font-bold text-emerald-300">
                                          +{g.hypeImpact} Hype
                                        </div>
                                        <div className="text-[9px] text-amber-200">
                                          {g.feeUsd > 0 ? formatUsdCompactSimple(g.feeUsd) : 'Miễn phí'}
                                        </div>
                                      </div>
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Sync Options & Submit */}
                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-2">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-200">
                            <label className="inline-flex cursor-pointer items-center gap-1.5">
                              <input
                                type="checkbox"
                                checked={pushToStory}
                                onChange={(e) => setPushToStory(e.target.checked)}
                                className="h-3.5 w-3.5 rounded accent-amber-400"
                              />
                              <Megaphone className="h-3 w-3 text-violet-300" />
                              <span>Đẩy vào mạch truyện</span>
                            </label>
                            {onPublishShowcasePost && (
                              <label className="inline-flex cursor-pointer items-center gap-1.5">
                                <input
                                  type="checkbox"
                                  checked={publishToMxh}
                                  onChange={(e) => setPublishToMxh(e.target.checked)}
                                  className="h-3.5 w-3.5 rounded accent-sky-400"
                                />
                                <Share2 className="h-3 w-3 text-sky-300" />
                                <span>Đăng bài MXH</span>
                              </label>
                            )}
                          </div>
                          <div className="text-[9.5px] text-slate-400 tabular-nums">
                            Tổng chi phí:{' '}
                            <span
                              className={
                                projectedEventStats.totalCost > activeBalanceUsd
                                  ? 'font-bold text-rose-300'
                                  : 'font-bold text-amber-200'
                              }
                            >
                              {formatUsdCompactSimple(projectedEventStats.totalCost)}
                            </span>{' '}
                            · Dự kiến{' '}
                            <span className="font-bold text-emerald-300">
                              +{projectedEventStats.hypeGain} Hype
                            </span>{' '}
                            (~{Math.round(projectedEventStats.reach / 1000).toLocaleString('en-US')}K tiếp cận)
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => void handleHostOpeningEvent(branch)}
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-amber-500/28 px-3.5 text-[11px] font-extrabold text-amber-50 ring-1 ring-amber-300/55 hover:bg-amber-500/38"
                        >
                          <Scissors className="h-3.5 w-3.5" />
                          <span>Tổ chức cắt băng khai trương</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* ==================================================== */}
                  {/* INLINE BRANCH CONFIG EDITOR                          */}
                  {/* ==================================================== */}
                  {isConfigOpen && (
                    <div className="space-y-2 rounded-xl border border-violet-400/30 bg-[#0b1323] p-2.5">
                      <div className="text-[11px] font-bold text-violet-100">
                        Cấu hình chi nhánh — {branch.city}
                      </div>
                      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                        <label className="space-y-0.5 sm:col-span-2">
                          <span className="text-[9.5px] text-slate-400">Tên chi nhánh</span>
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="min-h-[32px] w-full rounded-lg bg-[#141f35] px-2.5 text-[11px] text-slate-100 ring-1 ring-white/[0.09] focus:outline-none"
                          />
                        </label>
                        <label className="space-y-0.5">
                          <span className="text-[9.5px] text-slate-400">Thuê mặt bằng / tháng ($)</span>
                          <input
                            type="number"
                            min={0}
                            value={editRent}
                            onChange={(e) => setEditRent(Math.max(0, Number(e.target.value) || 0))}
                            className="min-h-[32px] w-full rounded-lg bg-[#141f35] px-2.5 text-[11px] text-rose-200 ring-1 ring-white/[0.09] tabular-nums focus:outline-none"
                          />
                        </label>
                        <label className="space-y-0.5">
                          <span className="text-[9.5px] text-slate-400">Vận hành / tháng ($)</span>
                          <input
                            type="number"
                            min={0}
                            value={editOperating}
                            onChange={(e) =>
                              setEditOperating(Math.max(0, Number(e.target.value) || 0))
                            }
                            className="min-h-[32px] w-full rounded-lg bg-[#141f35] px-2.5 text-[11px] text-rose-200 ring-1 ring-white/[0.09] tabular-nums focus:outline-none"
                          />
                        </label>
                        <label className="space-y-0.5 sm:col-span-2">
                          <span className="text-[9.5px] text-slate-400">Sức chứa trưng bày (sp)</span>
                          <input
                            type="number"
                            min={20}
                            value={editCapacity}
                            onChange={(e) =>
                              setEditCapacity(Math.max(20, Number(e.target.value) || 100))
                            }
                            className="min-h-[32px] w-full rounded-lg bg-[#141f35] px-2.5 text-[11px] text-sky-200 ring-1 ring-white/[0.09] tabular-nums focus:outline-none"
                          />
                        </label>
                      </div>

                      {activeVentures.length > 0 && (
                        <div className="space-y-1">
                          <div className="text-[9.5px] text-slate-400">
                            Phân bổ BST riêng (bỏ chọn tất cả = bán toàn bộ BST đã mở bán):
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {activeVentures.map((v) => {
                              const picked = editVentureIds.includes(v.id);
                              return (
                                <button
                                  key={v.id}
                                  type="button"
                                  onClick={() =>
                                    setEditVentureIds((prev) =>
                                      picked ? prev.filter((id) => id !== v.id) : [...prev, v.id],
                                    )
                                  }
                                  className={`rounded-lg px-2 py-0.5 text-[9.5px] font-semibold ring-1 ring-inset ${
                                    picked
                                      ? 'bg-violet-500/24 text-violet-100 ring-violet-400/45'
                                      : 'bg-[#141f35] text-slate-300 ring-white/[0.08]'
                                  }`}
                                >
                                  {picked ? '✓ ' : ''}
                                  {v.name}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-2">
                        {confirmCloseBranchId === branch.id ? (
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-semibold text-rose-200">
                              Xác nhận đóng vĩnh viễn?
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCloseBranchPermanently(branch)}
                              className="rounded-lg bg-rose-500/28 px-2 py-1 text-[10px] font-bold text-rose-50 ring-1 ring-rose-400/50"
                            >
                              Đóng cửa
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmCloseBranchId(null)}
                              className="rounded-lg bg-white/[0.07] px-2 py-1 text-[10px] text-slate-300"
                            >
                              Hủy
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmCloseBranchId(branch.id)}
                            className="rounded-lg bg-rose-500/15 px-2.5 py-1 text-[10px] font-semibold text-rose-200 ring-1 ring-rose-400/30 hover:bg-rose-500/25"
                          >
                            Đóng cửa chi nhánh
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleSaveBranchConfig(branch.id)}
                          className="inline-flex min-h-[30px] items-center gap-1 rounded-lg bg-violet-500/28 px-3 text-[10.5px] font-bold text-violet-50 ring-1 ring-violet-400/45 hover:bg-violet-500/38"
                        >
                          <Check className="h-3 w-3" />
                          <span>Lưu cấu hình</span>
                        </button>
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
  },
);
ShowbizFlagshipBranchesPanel.displayName = 'ShowbizFlagshipBranchesPanel';
