import type {
  FlagshipBranchStatus,
  FlagshipMonthlyReport,
  FlagshipOpeningEvent,
  FlagshipOpeningGuest,
  FlagshipRegionCode,
  FlagshipStoreTier,
  ShowbizBankAccountMode,
  ShowbizBankTransaction,
  ShowbizBusinessVenture,
  ShowbizEconomyState,
  ShowbizFlagshipBranch,
  ShowbizPhoneContact,
  ShowbizPhonePost,
  ShowbizPhoneState,
  ShowbizVentureProductItem,
} from '../types/ark';
import { SHOWBIZ_NPC_DIRECTORY } from './showbizNpcDirectory';
import { mergePublishedFashionShopProducts } from './showbizWardrobeShop';

export interface FlagshipLocationPreset {
  id: string;
  city: string;
  district: string;
  country: string;
  regionCode: FlagshipRegionCode;
  defaultTier: FlagshipStoreTier;
  setupDepositUsd: number;
  monthlyRentUsd: number;
  monthlyOperatingUsd: number;
  capacityUnits: number;
  footfallMultiplier: number;
  vibeNote: string;
}

export const FLAGSHIP_TIER_LABELS: Record<FlagshipStoreTier, string> = {
  flagship: 'Flagship Store',
  concept_store: 'Concept Store',
  popup_atelier: 'Pop-up Atelier',
};

export const FLAGSHIP_STATUS_LABELS: Record<FlagshipBranchStatus, string> = {
  active: 'Đang hoạt động',
  paused: 'Tạm dừng',
  preparing: 'Chuẩn bị khai trương',
  closed: 'Đã đóng cửa',
};

export const FLAGSHIP_EVENT_TYPE_LABELS: Record<
  FlagshipOpeningEvent['eventType'],
  string
> = {
  grand_opening: 'Cắt băng khai trương',
  capsule_launch: 'Ra mắt BST tại chi nhánh',
  reopening: 'Tái khai trương / Private VIP',
};

export const FLAGSHIP_REGION_LABELS: Record<FlagshipRegionCode, string> = {
  korea: 'Hàn Quốc',
  us: 'Mỹ',
  japan: 'Nhật Bản',
  europe: 'Châu Âu',
  china_asia: 'Châu Á / HK',
  vietnam: 'Việt Nam',
  other: 'Khu vực khác',
};

export const GLOBAL_FLAGSHIP_LOCATIONS: ReadonlyArray<FlagshipLocationPreset> = [
  {
    id: 'loc_seoul_seongsu',
    city: 'Seoul',
    district: 'Seongsu-dong',
    country: 'Hàn Quốc',
    regionCode: 'korea',
    defaultTier: 'flagship',
    setupDepositUsd: 55_000,
    monthlyRentUsd: 12_500,
    monthlyOperatingUsd: 5_200,
    capacityUnits: 900,
    footfallMultiplier: 1.42,
    vibeNote: 'Thủ phủ streetwear & pop-up của giới idol, stylist và Gen Z Seoul.',
  },
  {
    id: 'loc_seoul_cheongdam',
    city: 'Seoul',
    district: 'Cheongdam-dong',
    country: 'Hàn Quốc',
    regionCode: 'korea',
    defaultTier: 'flagship',
    setupDepositUsd: 95_000,
    monthlyRentUsd: 21_000,
    monthlyOperatingUsd: 8_400,
    capacityUnits: 1_100,
    footfallMultiplier: 1.5,
    vibeNote: 'Đại lộ nhà mốt xa xỉ Gangnam — chuẩn đón VIP, báo chí & nghệ sĩ hạng A.',
  },
  {
    id: 'loc_la_melrose',
    city: 'Los Angeles',
    district: 'Melrose Ave',
    country: 'Mỹ',
    regionCode: 'us',
    defaultTier: 'flagship',
    setupDepositUsd: 88_000,
    monthlyRentUsd: 19_500,
    monthlyOperatingUsd: 8_200,
    capacityUnits: 1_200,
    footfallMultiplier: 1.55,
    vibeNote: 'Tuyến phố sneaker, streetwear & paparazzi sầm uất bậc nhất Hollywood.',
  },
  {
    id: 'loc_nyc_soho',
    city: 'New York',
    district: 'SoHo · Mercer St',
    country: 'Mỹ',
    regionCode: 'us',
    defaultTier: 'flagship',
    setupDepositUsd: 110_000,
    monthlyRentUsd: 26_000,
    monthlyOperatingUsd: 9_800,
    capacityUnits: 1_400,
    footfallMultiplier: 1.65,
    vibeNote: 'Tâm điểm thời trang Bắc Mỹ, lưu lượng khách sưu tầm & hypebeast cực cao.',
  },
  {
    id: 'loc_tokyo_aoyama',
    city: 'Tokyo',
    district: 'Aoyama / Harajuku',
    country: 'Nhật Bản',
    regionCode: 'japan',
    defaultTier: 'flagship',
    setupDepositUsd: 78_000,
    monthlyRentUsd: 16_800,
    monthlyOperatingUsd: 6_900,
    capacityUnits: 950,
    footfallMultiplier: 1.48,
    vibeNote: 'Thánh địa archive, footwear kỹ thuật và khách mua sưu tầm tinh tế.',
  },
  {
    id: 'loc_paris_marais',
    city: 'Paris',
    district: 'Le Marais',
    country: 'Pháp',
    regionCode: 'europe',
    defaultTier: 'concept_store',
    setupDepositUsd: 84_000,
    monthlyRentUsd: 18_500,
    monthlyOperatingUsd: 7_500,
    capacityUnits: 850,
    footfallMultiplier: 1.46,
    vibeNote: 'Khu showroom nghệ thuật & Fashion Week, tăng mạnh uy tín quốc tế.',
  },
  {
    id: 'loc_london_soho',
    city: 'London',
    district: 'Soho · Brewer St',
    country: 'Anh',
    regionCode: 'europe',
    defaultTier: 'concept_store',
    setupDepositUsd: 72_000,
    monthlyRentUsd: 16_200,
    monthlyOperatingUsd: 6_400,
    capacityUnits: 820,
    footfallMultiplier: 1.38,
    vibeNote: 'Giao điểm âm nhạc underground, streetwear Anh và nghệ sĩ châu Âu.',
  },
  {
    id: 'loc_milan_tortona',
    city: 'Milan',
    district: 'Via Tortona',
    country: 'Ý',
    regionCode: 'europe',
    defaultTier: 'concept_store',
    setupDepositUsd: 68_000,
    monthlyRentUsd: 14_800,
    monthlyOperatingUsd: 5_900,
    capacityUnits: 800,
    footfallMultiplier: 1.34,
    vibeNote: 'Khu thiết kế & chế tác da thủ công Milan, mạnh về footwear và jewelry.',
  },
  {
    id: 'loc_shanghai_anfu',
    city: 'Thượng Hải',
    district: 'Anfu Road',
    country: 'Trung Quốc',
    regionCode: 'china_asia',
    defaultTier: 'flagship',
    setupDepositUsd: 64_000,
    monthlyRentUsd: 14_000,
    monthlyOperatingUsd: 5_400,
    capacityUnits: 1_050,
    footfallMultiplier: 1.45,
    vibeNote: 'Tâm điểm check-in fashionista & sức tiêu thụ bản Limited rất nhanh.',
  },
  {
    id: 'loc_hk_central',
    city: 'Hồng Kông',
    district: 'Central · Queen’s Rd',
    country: 'Hồng Kông',
    regionCode: 'china_asia',
    defaultTier: 'concept_store',
    setupDepositUsd: 76_000,
    monthlyRentUsd: 17_500,
    monthlyOperatingUsd: 6_600,
    capacityUnits: 860,
    footfallMultiplier: 1.4,
    vibeNote: 'Khách VIP châu Á chi mạnh tay cho trang sức, giày collab và bản giới hạn.',
  },
  {
    id: 'loc_singapore_orchard',
    city: 'Singapore',
    district: 'Orchard Road',
    country: 'Singapore',
    regionCode: 'china_asia',
    defaultTier: 'concept_store',
    setupDepositUsd: 54_000,
    monthlyRentUsd: 12_200,
    monthlyOperatingUsd: 4_800,
    capacityUnits: 760,
    footfallMultiplier: 1.28,
    vibeNote: 'Trung tâm mua sắm Đông Nam Á, dòng khách du lịch quốc tế ổn định.',
  },
  {
    id: 'loc_hcmc_dongkhoi',
    city: 'TP. Hồ Chí Minh',
    district: 'Quận 1 · Đồng Khởi / Thảo Điền',
    country: 'Việt Nam',
    regionCode: 'vietnam',
    defaultTier: 'flagship',
    setupDepositUsd: 26_000,
    monthlyRentUsd: 5_600,
    monthlyOperatingUsd: 2_400,
    capacityUnits: 750,
    footfallMultiplier: 1.22,
    vibeNote: 'Chi phí thuê tối ưu, cộng đồng fan & local fashion cực kỳ trung thành.',
  },
];

export function getMonthKeyFromStoryDayKey(storyDayKey?: string): string {
  const clean = String(storyDayKey || '').trim();
  const match = clean.match(/^(\d{4}-\d{2})/);
  if (match) return match[1];
  return '2025-06';
}

export function formatMonthKeyLabel(monthKey: string): string {
  const m = String(monthKey || '').match(/^(\d{4})-(\d{2})$/);
  if (!m) return monthKey || 'Chu kỳ tháng';
  return `Tháng ${m[2]}/${m[1]}`;
}

export function formatUsdCompactSimple(amount: number, signed = false): string {
  const n = Number.isFinite(amount) ? amount : 0;
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : signed && n > 0 ? '+' : '';
  return `${sign}$${Math.round(abs).toLocaleString('en-US')}`;
}

function isItemSellableInFlagship(item: ShowbizVentureProductItem): boolean {
  if (item.releaseStatus !== 'released') return false;
  if (item.salesLocked === true) return false;
  return Math.max(0, Math.round(item.batchQty || 0) - Math.round(item.soldQty || 0)) > 0;
}

export interface BranchEligibleInventorySummary {
  eligibleItemCount: number;
  sellableUnits: number;
  allocatedCappedUnits: number;
  unreleasedItemCount: number;
  lockedItemCount: number;
  sampleItemNames: string[];
}

export function computeBranchEligibleInventory(
  economy: ShowbizEconomyState,
  branch: Pick<ShowbizFlagshipBranch, 'capacityUnits' | 'allocatedVentureIds'>,
): BranchEligibleInventorySummary {
  const allocatedSet =
    Array.isArray(branch.allocatedVentureIds) && branch.allocatedVentureIds.length > 0
      ? new Set(branch.allocatedVentureIds)
      : null;

  let eligibleItemCount = 0;
  let sellableUnits = 0;
  let unreleasedItemCount = 0;
  let lockedItemCount = 0;
  const sampleItemNames: string[] = [];

  for (const v of economy.ventures || []) {
    if (v.status !== 'active') continue;
    if (allocatedSet && !allocatedSet.has(v.id)) continue;
    for (const it of v.items || []) {
      if (it.releaseStatus !== 'released') {
        unreleasedItemCount += 1;
        continue;
      }
      if (it.salesLocked === true) {
        lockedItemCount += 1;
        continue;
      }
      const rem = Math.max(0, Math.round(it.batchQty || 0) - Math.round(it.soldQty || 0));
      if (rem > 0) {
        eligibleItemCount += 1;
        sellableUnits += rem;
        if (sampleItemNames.length < 4) {
          sampleItemNames.push(it.name);
        }
      }
    }
  }

  const cap = Math.max(1, Math.round(branch.capacityUnits || 500));
  return {
    eligibleItemCount,
    sellableUnits,
    allocatedCappedUnits: Math.min(cap, sellableUnits),
    unreleasedItemCount,
    lockedItemCount,
    sampleItemNames,
  };
}

export interface FlagshipOperationsSummary {
  totalBranches: number;
  activeBranches: number;
  pausedBranches: number;
  preparingBranches: number;
  closedBranches: number;
  monthlyRentCommitmentUsd: number;
  monthlyOperatingCommitmentUsd: number;
  monthlyTotalFixedCostUsd: number;
  totalCapacityUnits: number;
  totalUnitsSold: number;
  totalGrossRevenueUsd: number;
  totalRentPaidUsd: number;
  totalOperatingPaidUsd: number;
  totalNetProfitUsd: number;
  avgHypeScore: number;
  latestMonthRevenueUsd: number;
  latestMonthFixedCostUsd: number;
  latestMonthNetUsd: number;
  latestMonthLabel?: string;
}

export function computeFlagshipOperationsSummary(
  economy: ShowbizEconomyState,
): FlagshipOperationsSummary {
  const branches = economy.flagshipBranches || [];
  const reports = economy.flagshipMonthlyReports || [];

  let activeBranches = 0;
  let pausedBranches = 0;
  let preparingBranches = 0;
  let closedBranches = 0;
  let monthlyRentCommitmentUsd = 0;
  let monthlyOperatingCommitmentUsd = 0;
  let totalCapacityUnits = 0;
  let totalUnitsSold = 0;
  let totalGrossRevenueUsd = 0;
  let totalRentPaidUsd = 0;
  let totalOperatingPaidUsd = 0;
  let totalNetProfitUsd = 0;
  let hypeSum = 0;
  let hypeCount = 0;

  for (const b of branches) {
    totalUnitsSold += Math.max(0, Math.round(b.totalUnitsSold || 0));
    totalGrossRevenueUsd += Number(b.totalGrossRevenueUsd || 0);
    totalRentPaidUsd += Number(b.totalRentPaidUsd || 0);
    totalOperatingPaidUsd += Number(b.totalOperatingPaidUsd || 0);
    totalNetProfitUsd += Number(b.totalNetProfitUsd || 0);

    if (b.status === 'active') {
      activeBranches += 1;
      monthlyRentCommitmentUsd += Number(b.monthlyRentUsd || 0);
      monthlyOperatingCommitmentUsd += Number(b.monthlyOperatingUsd || 0);
      totalCapacityUnits += Math.max(0, Math.round(b.capacityUnits || 0));
      hypeSum += Number(b.hypeScore || 50);
      hypeCount += 1;
    } else if (b.status === 'paused') {
      pausedBranches += 1;
      monthlyRentCommitmentUsd += Math.round(Number(b.monthlyRentUsd || 0) * 0.6);
      monthlyOperatingCommitmentUsd += Math.round(Number(b.monthlyOperatingUsd || 0) * 0.2);
    } else if (b.status === 'preparing') {
      preparingBranches += 1;
      totalCapacityUnits += Math.max(0, Math.round(b.capacityUnits || 0));
    } else {
      closedBranches += 1;
    }
  }

  let latestMonthRevenueUsd = 0;
  let latestMonthFixedCostUsd = 0;
  let latestMonthNetUsd = 0;
  let latestMonthLabel: string | undefined;

  if (reports.length > 0) {
    const latestKey = reports[0].monthKey;
    latestMonthLabel = reports[0].monthLabel;
    for (const r of reports) {
      if (r.monthKey !== latestKey) continue;
      latestMonthRevenueUsd += Number(r.grossRevenueUsd || 0);
      latestMonthFixedCostUsd += Number(r.rentUsd || 0) + Number(r.operatingCostUsd || 0);
      latestMonthNetUsd += Number(r.netCashflowUsd || 0);
    }
  }

  return {
    totalBranches: branches.length,
    activeBranches,
    pausedBranches,
    preparingBranches,
    closedBranches,
    monthlyRentCommitmentUsd: Number(monthlyRentCommitmentUsd.toFixed(2)),
    monthlyOperatingCommitmentUsd: Number(monthlyOperatingCommitmentUsd.toFixed(2)),
    monthlyTotalFixedCostUsd: Number(
      (monthlyRentCommitmentUsd + monthlyOperatingCommitmentUsd).toFixed(2),
    ),
    totalCapacityUnits,
    totalUnitsSold,
    totalGrossRevenueUsd: Number(totalGrossRevenueUsd.toFixed(2)),
    totalRentPaidUsd: Number(totalRentPaidUsd.toFixed(2)),
    totalOperatingPaidUsd: Number(totalOperatingPaidUsd.toFixed(2)),
    totalNetProfitUsd: Number(totalNetProfitUsd.toFixed(2)),
    avgHypeScore: hypeCount > 0 ? Math.round(hypeSum / hypeCount) : 0,
    latestMonthRevenueUsd: Number(latestMonthRevenueUsd.toFixed(2)),
    latestMonthFixedCostUsd: Number(latestMonthFixedCostUsd.toFixed(2)),
    latestMonthNetUsd: Number(latestMonthNetUsd.toFixed(2)),
    latestMonthLabel,
  };
}

export function openFlagshipBranch(
  economy: ShowbizEconomyState,
  input: {
    name: string;
    city: string;
    district: string;
    country: string;
    regionCode: FlagshipRegionCode;
    storeTier: FlagshipStoreTier;
    status?: FlagshipBranchStatus;
    account: ShowbizBankAccountMode;
    setupDepositUsd: number;
    monthlyRentUsd: number;
    monthlyOperatingUsd: number;
    capacityUnits: number;
    allocatedVentureIds?: string[];
    footfallMultiplier?: number;
    storyDayKey?: string;
  },
):
  | { ok: true; nextEconomy: ShowbizEconomyState; branch: ShowbizFlagshipBranch }
  | { ok: false; error: string } {
  const name = input.name.trim().slice(0, 84);
  const city = input.city.trim().slice(0, 48);
  const district = input.district.trim().slice(0, 64);
  const country = input.country.trim().slice(0, 48);
  if (!name) return { ok: false, error: 'Hãy nhập tên cửa hàng / chi nhánh.' };
  if (!city) return { ok: false, error: 'Hãy nhập tên thành phố mở chi nhánh.' };

  const setupDepositUsd = Math.max(0, Math.round(Number(input.setupDepositUsd) || 0));
  const monthlyRentUsd = Math.max(0, Math.round(Number(input.monthlyRentUsd) || 0));
  const monthlyOperatingUsd = Math.max(0, Math.round(Number(input.monthlyOperatingUsd) || 0));
  const capacityUnits = Math.max(20, Math.min(50_000, Math.round(Number(input.capacityUnits) || 500)));

  const balance =
    input.account === 'company' ? economy.companyBalanceUsd : economy.personalBalanceUsd;
  if (setupDepositUsd > balance + 0.01) {
    return {
      ok: false,
      error: `Số dư tài khoản ${input.account === 'company' ? 'Công ty' : 'Cá nhân'} không đủ để đặt cọc & thi công mặt bằng (${formatUsdCompactSimple(setupDepositUsd)}).`,
    };
  }

  const now = Date.now();
  const monthKey = getMonthKeyFromStoryDayKey(input.storyDayKey);
  const tierBaseHype =
    input.storeTier === 'flagship' ? 62 : input.storeTier === 'concept_store' ? 56 : 52;

  const branch: ShowbizFlagshipBranch = {
    id: `fls_branch_${now}_${Math.random().toString(36).slice(2, 6)}`,
    name,
    city,
    district: district || city,
    country: country || FLAGSHIP_REGION_LABELS[input.regionCode],
    regionCode: input.regionCode,
    storeTier: input.storeTier,
    status: input.status || 'active',
    account: input.account,
    setupDepositUsd,
    monthlyRentUsd,
    monthlyOperatingUsd,
    capacityUnits,
    ...(Array.isArray(input.allocatedVentureIds) && input.allocatedVentureIds.length > 0
      ? { allocatedVentureIds: Array.from(new Set(input.allocatedVentureIds)) }
      : {}),
    hypeScore: tierBaseHype,
    footfallMultiplier: Math.max(
      0.7,
      Math.min(2.2, Number(input.footfallMultiplier || 1.25)),
    ),
    openingCompleted: false,
    lastSettledMonthKey: monthKey,
    settledMonthKeys: [monthKey],
    totalUnitsSold: 0,
    totalGrossRevenueUsd: 0,
    totalRentPaidUsd: 0,
    totalOperatingPaidUsd: 0,
    totalNetProfitUsd: 0,
    monthsSettled: 0,
    createdAt: now,
    updatedAt: now,
  };

  const tx: ShowbizBankTransaction | null =
    setupDepositUsd > 0
      ? {
          id: `sb_tx_fls_open_${branch.id}`,
          account: input.account,
          type: 'business_invest',
          title: `Thuê mặt bằng & Mở ${FLAGSHIP_TIER_LABELS[input.storeTier]}: ${branch.name}`,
          amountUsd: -setupDepositUsd,
          note: `${branch.city}${branch.district ? ` (${branch.district})` : ''} · Thuê ${formatUsdCompactSimple(monthlyRentUsd)}/tháng · VH ${formatUsdCompactSimple(monthlyOperatingUsd)}/tháng`,
          createdAt: now,
        }
      : null;

  const nextEconomy: ShowbizEconomyState = {
    ...economy,
    personalBalanceUsd:
      input.account === 'personal'
        ? Number((economy.personalBalanceUsd - setupDepositUsd).toFixed(2))
        : economy.personalBalanceUsd,
    companyBalanceUsd:
      input.account === 'company'
        ? Number((economy.companyBalanceUsd - setupDepositUsd).toFixed(2))
        : economy.companyBalanceUsd,
    flagshipBranches: [branch, ...(economy.flagshipBranches || [])].slice(0, 32),
    transactions: tx
      ? [tx, ...(economy.transactions || [])].slice(0, 120)
      : economy.transactions,
  };

  return { ok: true, nextEconomy, branch };
}

export function updateFlagshipBranch(
  economy: ShowbizEconomyState,
  branchId: string,
  patch: Partial<
    Pick<
      ShowbizFlagshipBranch,
      | 'name'
      | 'status'
      | 'monthlyRentUsd'
      | 'monthlyOperatingUsd'
      | 'capacityUnits'
      | 'allocatedVentureIds'
      | 'account'
      | 'storeTier'
    >
  >,
): { ok: true; nextEconomy: ShowbizEconomyState; branch: ShowbizFlagshipBranch } | { ok: false; error: string } {
  const branches = economy.flagshipBranches || [];
  const idx = branches.findIndex((b) => b.id === branchId);
  if (idx < 0) return { ok: false, error: 'Không tìm thấy chi nhánh Flagship.' };

  const cur = branches[idx];
  const updated: ShowbizFlagshipBranch = {
    ...cur,
    ...(typeof patch.name === 'string' && patch.name.trim()
      ? { name: patch.name.trim().slice(0, 84) }
      : {}),
    ...(patch.status ? { status: patch.status } : {}),
    ...(patch.account ? { account: patch.account } : {}),
    ...(patch.storeTier ? { storeTier: patch.storeTier } : {}),
    ...(typeof patch.monthlyRentUsd === 'number' && Number.isFinite(patch.monthlyRentUsd)
      ? { monthlyRentUsd: Math.max(0, Math.round(patch.monthlyRentUsd)) }
      : {}),
    ...(typeof patch.monthlyOperatingUsd === 'number' && Number.isFinite(patch.monthlyOperatingUsd)
      ? { monthlyOperatingUsd: Math.max(0, Math.round(patch.monthlyOperatingUsd)) }
      : {}),
    ...(typeof patch.capacityUnits === 'number' && Number.isFinite(patch.capacityUnits)
      ? { capacityUnits: Math.max(20, Math.min(50_000, Math.round(patch.capacityUnits))) }
      : {}),
    ...(patch.allocatedVentureIds !== undefined
      ? {
          allocatedVentureIds:
            patch.allocatedVentureIds.length > 0
              ? Array.from(new Set(patch.allocatedVentureIds))
              : undefined,
        }
      : {}),
    updatedAt: Date.now(),
  };

  const nextBranches = [...branches];
  nextBranches[idx] = updated;

  return {
    ok: true,
    branch: updated,
    nextEconomy: {
      ...economy,
      flagshipBranches: nextBranches,
    },
  };
}

interface InternalBranchSettlementResult {
  updatedBranch: ShowbizFlagshipBranch;
  updatedVentures: ShowbizBusinessVenture[];
  report: FlagshipMonthlyReport;
  tx: ShowbizBankTransaction;
  netCashflowUsd: number;
  grossRevenueUsd: number;
  unitsSold: number;
}

function settleBranchMonthInternal(
  economy: ShowbizEconomyState,
  ventures: ShowbizBusinessVenture[],
  branch: ShowbizFlagshipBranch,
  options: {
    monthKey: string;
    monthLabel: string;
    isManual?: boolean;
  },
): InternalBranchSettlementResult {
  const now = Date.now();
  const isPaused = branch.status === 'paused';
  const rentUsd = isPaused
    ? Math.round((branch.monthlyRentUsd || 0) * 0.6)
    : Math.round(branch.monthlyRentUsd || 0);
  const operatingCostUsd = isPaused
    ? Math.round((branch.monthlyOperatingUsd || 0) * 0.2)
    : Math.round(branch.monthlyOperatingUsd || 0);

  let unitsSold = 0;
  let grossRevenueUsd = 0;
  let nextVentures = ventures;

  // STRICT RULE: Only active branches sell, and ONLY released + unlocked items with remaining stock!
  if (branch.status === 'active') {
    const allocatedSet =
      Array.isArray(branch.allocatedVentureIds) && branch.allocatedVentureIds.length > 0
        ? new Set(branch.allocatedVentureIds)
        : null;

    // Collect eligible sellable item refs
    const candidates: Array<{ vIdx: number; itIdx: number; remaining: number; item: ShowbizVentureProductItem }> = [];
    let totalRemaining = 0;
    ventures.forEach((v, vIdx) => {
      if (v.status !== 'active') return;
      if (allocatedSet && !allocatedSet.has(v.id)) return;
      (v.items || []).forEach((it, itIdx) => {
        if (!isItemSellableInFlagship(it)) return;
        const remaining = Math.max(0, Math.round(it.batchQty || 0) - Math.round(it.soldQty || 0));
        if (remaining > 0) {
          candidates.push({ vIdx, itIdx, remaining, item: it });
          totalRemaining += remaining;
        }
      });
    });

    if (candidates.length > 0 && totalRemaining > 0) {
      const hypeFactor = 0.55 + Math.max(10, Math.min(100, branch.hypeScore || 55)) / 110;
      const tierFactor =
        branch.storeTier === 'flagship' ? 1.0 : branch.storeTier === 'concept_store' ? 0.82 : 0.72;
      const openingBonus = branch.openingCompleted ? 1.15 : 0.92;
      const footfall = Math.max(0.75, Math.min(2.0, branch.footfallMultiplier || 1.2));

      // Monthly sell-through budget capped by branch display capacity AND real remaining stock
      const rawCapDemand = Math.round(
        Math.max(8, (branch.capacityUnits || 400) * 0.26 * hypeFactor * tierFactor * openingBonus * footfall),
      );
      let remainingDemandBudget = Math.min(
        Math.max(1, Math.round(branch.capacityUnits || 400)),
        totalRemaining,
        rawCapDemand,
      );

      // Copy ventures only when we actually sell
      const clonedVentures = ventures.map((v) => ({
        ...v,
        items: Array.isArray(v.items) ? v.items.map((it) => ({ ...it })) : v.items,
      }));
      const ventureRevenueDelta = new Map<number, number>();

      for (const c of candidates) {
        if (remainingDemandBudget <= 0) break;
        const weight = c.remaining / totalRemaining;
        const tierRarityCap =
          c.item.tier === 'limited' ? 0.55 : c.item.tier === 'collab' ? 0.62 : 0.42;
        const maxForThisItem = Math.max(1, Math.ceil(c.remaining * tierRarityCap));
        const desired = Math.max(1, Math.round(remainingDemandBudget * weight));
        const delta = Math.min(c.remaining, remainingDemandBudget, maxForThisItem, desired);
        if (delta <= 0) continue;

        const targetItem = clonedVentures[c.vIdx].items![c.itIdx];
        targetItem.soldQty = Math.min(targetItem.batchQty, targetItem.soldQty + delta);
        const revDelta = Number((delta * (targetItem.unitPriceUsd || 0)).toFixed(2));
        unitsSold += delta;
        grossRevenueUsd = Number((grossRevenueUsd + revDelta).toFixed(2));
        remainingDemandBudget -= delta;
        ventureRevenueDelta.set(c.vIdx, (ventureRevenueDelta.get(c.vIdx) || 0) + revDelta);
      }

      if (unitsSold > 0) {
        for (const [vIdx, revDelta] of ventureRevenueDelta.entries()) {
          const v = clonedVentures[vIdx];
          v.totalProfitUsd = Number(((v.totalProfitUsd || 0) + revDelta).toFixed(2));
          v.updatedAt = now;
        }
        nextVentures = clonedVentures;
      }
    }
  }

  const netCashflowUsd = Number((grossRevenueUsd - rentUsd - operatingCostUsd).toFixed(2));
  const nextHype =
    branch.status === 'active'
      ? Math.max(35, Math.min(100, Math.round((branch.hypeScore || 55) - 2 + (unitsSold > 0 ? 1 : 0))))
      : Math.max(25, Math.round((branch.hypeScore || 50) - 4));

  const cityLabel = `${branch.city}${branch.district && branch.district !== branch.city ? ` · ${branch.district}` : ''}`;
  const updatedBranch: ShowbizFlagshipBranch = {
    ...branch,
    hypeScore: nextHype,
    lastSettledMonthKey: options.monthKey,
    settledMonthKeys: Array.from(
      new Set([...(branch.settledMonthKeys || []), options.monthKey]),
    ).slice(-36),
    totalUnitsSold: (branch.totalUnitsSold || 0) + unitsSold,
    totalGrossRevenueUsd: Number(((branch.totalGrossRevenueUsd || 0) + grossRevenueUsd).toFixed(2)),
    totalRentPaidUsd: Number(((branch.totalRentPaidUsd || 0) + rentUsd).toFixed(2)),
    totalOperatingPaidUsd: Number(
      ((branch.totalOperatingPaidUsd || 0) + operatingCostUsd).toFixed(2),
    ),
    totalNetProfitUsd: Number(((branch.totalNetProfitUsd || 0) + netCashflowUsd).toFixed(2)),
    monthsSettled: (branch.monthsSettled || 0) + 1,
    lastSettlementSummary:
      unitsSold > 0
        ? `${options.monthLabel}: bán ${unitsSold} sp · DT ${formatUsdCompactSimple(grossRevenueUsd)} · Thuê & VH -${formatUsdCompactSimple(rentUsd + operatingCostUsd)} · Ròng ${formatUsdCompactSimple(netCashflowUsd, true)}`
        : `${options.monthLabel}: 0 sp bán lẻ (chưa có hàng mở bán/còn kho) · Thuê & VH -${formatUsdCompactSimple(rentUsd + operatingCostUsd)}`,
    updatedAt: now,
  };

  const report: FlagshipMonthlyReport = {
    id: `fls_rep_${branch.id}_${options.monthKey}_${now}_${Math.random().toString(36).slice(2, 5)}`,
    monthKey: options.monthKey,
    monthLabel: options.monthLabel,
    branchId: branch.id,
    branchName: branch.name,
    cityLabel,
    unitsSold,
    grossRevenueUsd,
    rentUsd,
    operatingCostUsd,
    netCashflowUsd,
    hypeAtSettlement: nextHype,
    account: branch.account,
    settledAt: now,
  };

  const tx: ShowbizBankTransaction = {
    id: `sb_tx_fls_m_${branch.id}_${now}_${Math.random().toString(36).slice(2, 5)}`,
    account: branch.account,
    type: netCashflowUsd >= 0 ? 'business_profit' : 'expense',
    title: `Flagship ${options.monthLabel}: ${branch.name}`,
    amountUsd: netCashflowUsd,
    note: `${cityLabel} · Bán ${unitsSold} sp (DT ${formatUsdCompactSimple(grossRevenueUsd)}) · Thuê ${formatUsdCompactSimple(rentUsd)} + VH ${formatUsdCompactSimple(operatingCostUsd)}${options.isManual ? ' · Chốt thủ công' : ' · Đồng bộ tháng'}`,
    createdAt: now,
  };

  return {
    updatedBranch,
    updatedVentures: nextVentures,
    report,
    tx,
    netCashflowUsd,
    grossRevenueUsd,
    unitsSold,
  };
}

export function settleFlagshipBranchesManually(
  economy: ShowbizEconomyState,
  options?: {
    branchId?: string;
    storyDayKey?: string;
    monthLabelOverride?: string;
  },
):
  | {
      ok: true;
      nextEconomy: ShowbizEconomyState;
      settledCount: number;
      totalUnitsSold: number;
      totalRevenueUsd: number;
      totalFixedCostUsd: number;
      totalNetUsd: number;
    }
  | { ok: false; error: string } {
  const branches = economy.flagshipBranches || [];
  const targets = options?.branchId
    ? branches.filter((b) => b.id === options.branchId)
    : branches.filter((b) => b.status === 'active' || b.status === 'paused');

  if (targets.length === 0) {
    return {
      ok: false,
      error: options?.branchId
        ? 'Không tìm thấy chi nhánh này.'
        : 'Chưa có chi nhánh Flagship nào đang hoạt động để chốt tháng.',
    };
  }

  const baseMonthKey = getMonthKeyFromStoryDayKey(options?.storyDayKey);
  const targetIds = new Set(targets.map((b) => b.id));
  let workingVentures = economy.ventures || [];
  let nextPersonal = economy.personalBalanceUsd;
  let nextCompany = economy.companyBalanceUsd;
  const newReports: FlagshipMonthlyReport[] = [];
  const newTxs: ShowbizBankTransaction[] = [];
  let totalUnitsSold = 0;
  let totalRevenueUsd = 0;
  let totalFixedCostUsd = 0;
  let totalNetUsd = 0;
  let settledCount = 0;

  const nextBranches = branches.map((b) => {
    if (!targetIds.has(b.id)) return b;
    if (b.status === 'closed' || b.status === 'preparing') return b;
    const cycleNumber = (b.monthsSettled || 0) + 1;
    const monthLabel =
      options?.monthLabelOverride ||
      `${formatMonthKeyLabel(baseMonthKey)} (Kỳ #${cycleNumber})`;
    const res = settleBranchMonthInternal(economy, workingVentures, b, {
      monthKey: `${baseMonthKey}_c${cycleNumber}`,
      monthLabel,
      isManual: true,
    });
    workingVentures = res.updatedVentures;
    if (b.account === 'company') {
      nextCompany = Number((nextCompany + res.netCashflowUsd).toFixed(2));
    } else {
      nextPersonal = Number((nextPersonal + res.netCashflowUsd).toFixed(2));
    }
    newReports.push(res.report);
    newTxs.push(res.tx);
    totalUnitsSold += res.unitsSold;
    totalRevenueUsd = Number((totalRevenueUsd + res.grossRevenueUsd).toFixed(2));
    totalFixedCostUsd = Number(
      (totalFixedCostUsd + res.report.rentUsd + res.report.operatingCostUsd).toFixed(2),
    );
    totalNetUsd = Number((totalNetUsd + res.netCashflowUsd).toFixed(2));
    settledCount += 1;
    return res.updatedBranch;
  });

  if (settledCount === 0) {
    return {
      ok: false,
      error: 'Chi nhánh đang ở trạng thái Chuẩn bị khai trương hoặc Đã đóng cửa.',
    };
  }

  return {
    ok: true,
    settledCount,
    totalUnitsSold,
    totalRevenueUsd,
    totalFixedCostUsd,
    totalNetUsd,
    nextEconomy: {
      ...economy,
      personalBalanceUsd: nextPersonal,
      companyBalanceUsd: nextCompany,
      ventures: workingVentures,
      publishedFashionShopProducts: mergePublishedFashionShopProducts(
        economy,
        workingVentures,
      ),
      flagshipBranches: nextBranches,
      flagshipMonthlyReports: [
        ...newReports,
        ...(economy.flagshipMonthlyReports || []),
      ].slice(0, 96),
      transactions: [...newTxs, ...(economy.transactions || [])].slice(0, 120),
    },
  };
}

/**
 * Tự động hạch toán doanh thu bán lẻ & trừ chi phí thuê mặt bằng + vận hành khi đồng hồ truyện bước sang THÁNG MỚI.
 * Idempotent theo `monthKey` (`YYYY-MM`) — không bao giờ trừ trùng hay tự chạy khi chưa đổi tháng.
 */
export function advanceFlagshipBranchesByStoryClock(
  economy: ShowbizEconomyState,
  storyDayKey: string,
): {
  nextEconomy: ShowbizEconomyState;
  settledCount: number;
  totalNetUsd: number;
  summaryNotes: string[];
} {
  const branches = economy.flagshipBranches || [];
  if (!storyDayKey || branches.length === 0) {
    return { nextEconomy: economy, settledCount: 0, totalNetUsd: 0, summaryNotes: [] };
  }

  const currentMonthKey = getMonthKeyFromStoryDayKey(storyDayKey);
  const currentMonthLabel = formatMonthKeyLabel(currentMonthKey);

  let workingVentures = economy.ventures || [];
  let nextPersonal = economy.personalBalanceUsd;
  let nextCompany = economy.companyBalanceUsd;
  const newReports: FlagshipMonthlyReport[] = [];
  const newTxs: ShowbizBankTransaction[] = [];
  const summaryNotes: string[] = [];
  let settledCount = 0;
  let totalNetUsd = 0;
  let touched = false;

  const nextBranches = branches.map((b) => {
    if (b.status !== 'active' && b.status !== 'paused') return b;
    const settledSet = new Set(b.settledMonthKeys || []);
    if (!b.lastSettledMonthKey) {
      touched = true;
      return {
        ...b,
        lastSettledMonthKey: currentMonthKey,
        settledMonthKeys: Array.from(new Set([...settledSet, currentMonthKey])).slice(-36),
      };
    }
    const lastMonthCore = b.lastSettledMonthKey.slice(0, 7);
    if (currentMonthKey <= lastMonthCore || settledSet.has(currentMonthKey)) {
      return b;
    }

    const res = settleBranchMonthInternal(economy, workingVentures, b, {
      monthKey: currentMonthKey,
      monthLabel: currentMonthLabel,
      isManual: false,
    });
    workingVentures = res.updatedVentures;
    if (b.account === 'company') {
      nextCompany = Number((nextCompany + res.netCashflowUsd).toFixed(2));
    } else {
      nextPersonal = Number((nextPersonal + res.netCashflowUsd).toFixed(2));
    }
    newReports.push(res.report);
    newTxs.push(res.tx);
    settledCount += 1;
    totalNetUsd = Number((totalNetUsd + res.netCashflowUsd).toFixed(2));
    touched = true;
    summaryNotes.push(
      `Flagship ${b.city}: ${res.unitsSold > 0 ? `+${res.unitsSold} sp, ` : ''}${formatUsdCompactSimple(res.netCashflowUsd, true)}`,
    );
    return res.updatedBranch;
  });

  if (!touched) {
    return { nextEconomy: economy, settledCount: 0, totalNetUsd: 0, summaryNotes: [] };
  }

  return {
    nextEconomy: {
      ...economy,
      personalBalanceUsd: nextPersonal,
      companyBalanceUsd: nextCompany,
      ventures: workingVentures,
      publishedFashionShopProducts: mergePublishedFashionShopProducts(
        economy,
        workingVentures,
      ),
      flagshipBranches: nextBranches,
      flagshipMonthlyReports: [
        ...newReports,
        ...(economy.flagshipMonthlyReports || []),
      ].slice(0, 96),
      transactions: [...newTxs, ...(economy.transactions || [])].slice(0, 120),
    },
    settledCount,
    totalNetUsd,
    summaryNotes,
  };
}

export function buildFlagshipGuestCandidates(
  phone: ShowbizPhoneState,
): FlagshipOpeningGuest[] {
  const out: FlagshipOpeningGuest[] = [];
  const seenNames = new Set<string>();

  const pushUnique = (guest: FlagshipOpeningGuest) => {
    const key = guest.name.trim().toLowerCase();
    if (!key || seenNames.has(key)) return;
    seenNames.add(key);
    out.push(guest);
  };

  // 1) Contacts from phone (friends/collabs/story characters — friendly / discounted fee!)
  for (const c of (phone.contacts || []) as ShowbizPhoneContact[]) {
    const name = (c.name || '').trim();
    if (!name) continue;
    const followers = Math.max(0, Math.round(c.followers || 0));
    const relationText = String(c.relation || '').toLowerCase();
    const isClose = /(thân|người yêu|vợ|chồng|gia đình|anh em|ekip|close|partner|family|bạn)/.test(
      relationText,
    );
    const baseFee = isClose
      ? 0
      : followers >= 15_000_000
        ? 12_000
        : followers >= 3_000_000
          ? 6_000
          : followers >= 500_000
            ? 2_500
            : 0;
    const hypeImpact =
      followers >= 25_000_000
        ? 22
        : followers >= 8_000_000
          ? 16
          : followers >= 1_500_000
            ? 12
            : 8;
    pushUnique({
      id: `contact_${c.id}`,
      name,
      handle: c.handle,
      role: c.role || (isClose ? 'Bạn thân / Ekip' : 'Khách mời quen biết'),
      followers,
      source: 'contact',
      feeUsd: baseFee,
      hypeImpact,
    });
  }

  // 2) Global Showbiz NPC Directory (K-Pop, US-UK, Hollywood, Fashion, Producer/CEO, Media)
  for (const npc of SHOWBIZ_NPC_DIRECTORY) {
    const followers = Math.max(0, Math.round(npc.followers || 0));
    const feeUsd =
      followers >= 40_000_000
        ? 28_000
        : followers >= 15_000_000
          ? 16_000
          : followers >= 5_000_000
            ? 9_500
            : 4_500;
    const hypeImpact =
      followers >= 40_000_000
        ? 26
        : followers >= 15_000_000
          ? 19
          : followers >= 5_000_000
            ? 14
            : 10;
    pushUnique({
      id: `dir_${npc.id}`,
      name: npc.name,
      handle: npc.handle,
      role: npc.role,
      followers,
      source: 'directory',
      feeUsd,
      hypeImpact,
    });
  }

  return out;
}

export function hostFlagshipOpeningEvent(
  economy: ShowbizEconomyState,
  input: {
    branchId: string;
    eventType: FlagshipOpeningEvent['eventType'];
    title: string;
    guests: FlagshipOpeningGuest[];
    productionCostUsd: number;
    account: ShowbizBankAccountMode;
    storyDateLabel?: string;
    storyDayKey?: string;
    pushedToStory?: boolean;
    publishedToMxh?: boolean;
    note?: string;
  },
):
  | {
      ok: true;
      nextEconomy: ShowbizEconomyState;
      branch: ShowbizFlagshipBranch;
      event: FlagshipOpeningEvent;
    }
  | { ok: false; error: string } {
  const branches = economy.flagshipBranches || [];
  const idx = branches.findIndex((b) => b.id === input.branchId);
  if (idx < 0) return { ok: false, error: 'Không tìm thấy chi nhánh Flagship.' };

  const branch = branches[idx];
  const productionCostUsd = Math.max(0, Math.round(Number(input.productionCostUsd) || 0));
  const guestFeesUsd = input.guests.reduce(
    (sum, g) => sum + Math.max(0, Math.round(Number(g.feeUsd) || 0)),
    0,
  );
  const totalEventCostUsd = productionCostUsd + guestFeesUsd;

  const balance =
    input.account === 'company' ? economy.companyBalanceUsd : economy.personalBalanceUsd;
  if (totalEventCostUsd > balance + 0.01) {
    return {
      ok: false,
      error: `Số dư tài khoản ${input.account === 'company' ? 'Công ty' : 'Cá nhân'} không đủ để tổ chức sự kiện (${formatUsdCompactSimple(totalEventCostUsd)}).`,
    };
  }

  const now = Date.now();
  const baseEventHype =
    input.eventType === 'grand_opening' ? 14 : input.eventType === 'capsule_launch' ? 11 : 9;
  const guestHypeSum = input.guests.reduce(
    (sum, g) => sum + Math.max(4, Math.round(g.hypeImpact || 8)),
    0,
  );
  const hypeGain = Math.min(45, baseEventHype + Math.round(guestHypeSum * 0.72));
  const totalGuestFollowers = input.guests.reduce(
    (sum, g) => sum + Math.max(50_000, Math.round(g.followers || 180_000)),
    0,
  );
  const mediaReachEstimate = Math.round(
    180_000 + totalGuestFollowers * 0.14 + hypeGain * 22_000,
  );

  const cityLabel = `${branch.city}${branch.district && branch.district !== branch.city ? ` · ${branch.district}` : ''}`;
  const event: FlagshipOpeningEvent = {
    id: `fls_ev_${branch.id}_${now}_${Math.random().toString(36).slice(2, 5)}`,
    branchId: branch.id,
    branchName: branch.name,
    cityLabel,
    eventType: input.eventType,
    title:
      input.title.trim().slice(0, 100) ||
      `${FLAGSHIP_EVENT_TYPE_LABELS[input.eventType]} ${branch.name}`,
    guests: input.guests.slice(0, 8),
    totalEventCostUsd,
    hypeGain,
    mediaReachEstimate,
    ...(input.storyDateLabel ? { storyDateLabel: input.storyDateLabel } : {}),
    ...(input.storyDayKey ? { storyDayKey: input.storyDayKey } : {}),
    ...(input.pushedToStory ? { pushedToStory: true } : {}),
    ...(input.publishedToMxh ? { publishedToMxh: true } : {}),
    ...(input.note?.trim() ? { note: input.note.trim().slice(0, 260) } : {}),
    createdAt: now,
  };

  const updatedBranch: ShowbizFlagshipBranch = {
    ...branch,
    status: branch.status === 'preparing' ? 'active' : branch.status,
    openingCompleted: true,
    lastOpeningAt: now,
    hypeScore: Math.min(100, Math.round((branch.hypeScore || 55) + hypeGain)),
    updatedAt: now,
  };

  const nextBranches = [...branches];
  nextBranches[idx] = updatedBranch;

  const guestNamesText =
    event.guests.length > 0
      ? `Khách mời: ${event.guests.map((g) => g.name).join(', ')}`
      : 'Khách mời báo chí & VIP';

  const tx: ShowbizBankTransaction | null =
    totalEventCostUsd > 0
      ? {
          id: `sb_tx_fls_ev_${event.id}`,
          account: input.account,
          type: 'business_invest',
          title: `${FLAGSHIP_EVENT_TYPE_LABELS[input.eventType]}: ${branch.name}`,
          amountUsd: -totalEventCostUsd,
          note: `${cityLabel} · ${guestNamesText} · +${hypeGain} Hype`,
          createdAt: now,
        }
      : null;

  return {
    ok: true,
    branch: updatedBranch,
    event,
    nextEconomy: {
      ...economy,
      personalBalanceUsd:
        input.account === 'personal'
          ? Number((economy.personalBalanceUsd - totalEventCostUsd).toFixed(2))
          : economy.personalBalanceUsd,
      companyBalanceUsd:
        input.account === 'company'
          ? Number((economy.companyBalanceUsd - totalEventCostUsd).toFixed(2))
          : economy.companyBalanceUsd,
      flagshipBranches: nextBranches,
      flagshipOpeningEvents: [
        event,
        ...(economy.flagshipOpeningEvents || []),
      ].slice(0, 60),
      transactions: tx
        ? [tx, ...(economy.transactions || [])].slice(0, 120)
        : economy.transactions,
    },
  };
}

export function buildFlagshipOpeningStoryPrompt(params: {
  mcName: string;
  companyName?: string;
  branch: ShowbizFlagshipBranch;
  event: FlagshipOpeningEvent;
  sampleItemNames?: string[];
}): string {
  const { mcName, companyName, branch, event, sampleItemNames } = params;
  const brandTitle = companyName?.trim() || 'Wavys LAB';
  const guestDesc =
    event.guests.length > 0
      ? event.guests.map((g) => `${g.name} (${g.role})`).join(', ')
      : 'giới biên tập thời trang, stylist & khách mời VIP';
  const itemsLine =
    sampleItemNames && sampleItemNames.length > 0
      ? `\n- Sản phẩm mở bán trưng bày nổi bật: ${sampleItemNames.join(', ')}.`
      : '';
  const noteLine = event.note ? `\n- Điểm nhấn kịch bản sự kiện: ${event.note}` : '';
  return `[Sự kiện ${FLAGSHIP_EVENT_TYPE_LABELS[event.eventType]} Cửa hàng Flagship — Điện thoại Showbiz]\n${mcName} (${brandTitle}) chính thức tổ chức "${event.title}" cho chi nhánh ${branch.name} (${FLAGSHIP_TIER_LABELS[branch.storeTier]}) tại ${branch.district}, ${branch.city}, ${branch.country}.\n- Dàn khách mời tới dự & cắt băng khai trương: ${guestDesc}.\n- Chi phí tổ chức: ${formatUsdCompactSimple(event.totalEventCostUsd)} · Độ phủ truyền thông ước tính ~${Math.round(event.mediaReachEstimate / 1000).toLocaleString('en-US')}K lượt tiếp cận · Hype chi nhánh đạt ${branch.hypeScore}/100 (+${event.hypeGain}).${itemsLine}${noteLine}\nHãy triển khai mạch truyện sống động quanh buổi cắt băng khai trương cửa hàng này (thảm đỏ / photo wall, phản ứng của khách mời nổi tiếng khi cầm cắt băng cùng ${mcName}, đám đông fan & truyền thông bên ngoài mặt bằng ${branch.district}, không gian trưng bày bên trong cửa hàng).`;
}

export function buildFlagshipOpeningMxhPost(params: {
  mcName: string;
  mcHandle: string;
  mcRole: string;
  mcAvatarData?: string;
  companyName?: string;
  branch: ShowbizFlagshipBranch;
  event: FlagshipOpeningEvent;
  sampleItemNames?: string[];
  coverImageData?: string;
  storyDateLabel?: string;
  storyClockMinutes?: number;
  storyDayKey?: string;
}): ShowbizPhonePost {
  const now = Date.now();
  const brandTitle = params.companyName?.trim() || 'Wavys LAB';
  const guestMentions = params.event.guests
    .map((g) => (g.handle ? `${g.name} (${g.handle})` : g.name))
    .join(', ');
  const cityTag = `#${params.branch.city.replace(/[^a-zA-Z0-9\u00C0-\u1EF9]+/g, '') || 'Flagship'}`;
  const itemsLine =
    params.sampleItemNames && params.sampleItemNames.length > 0
      ? `Trưng bày & mở bán trực tiếp: ${params.sampleItemNames.join(' · ')}.`
      : '';

  return {
    id: `sb_post_fls_open_${now}_${Math.random().toString(36).slice(2, 5)}`,
    authorId: 'mc',
    authorName: params.mcName,
    authorHandle: params.mcHandle,
    authorRole: params.mcRole,
    authorType: 'user',
    verified: true,
    authorAvatarData: params.mcAvatarData,
    isMc: true,
    content: [
      `✂️ CHÍNH THỨC CẮT BĂNG KHAI TRƯƠNG ${params.branch.name.toUpperCase()} tại ${params.branch.district}, ${params.branch.city}!`,
      guestMentions
        ? `Cảm ơn dàn khách mời đặc biệt đã đến chung vui và cắt băng khai trương cùng ${brandTitle}: ${guestMentions}.`
        : `Cảm ơn anh em, truyền thông và các khách mời VIP đã lấp kín không gian ${params.branch.name} hôm nay.`,
      itemsLine,
      params.event.note || '',
      `Cửa hàng đã chính thức mở cửa đón khách — hẹn gặp mọi người tại ${params.branch.district}!`,
    ]
      .filter(Boolean)
      .join('\n'),
    ...(params.coverImageData ? { imageData: params.coverImageData, imageUpdatedAt: now } : {}),
    locationTag: `${params.branch.name} · ${params.branch.city}, ${params.branch.country}`,
    hashtags: ['#WavysLAB', '#FlagshipOpening', cityTag, '#GrandOpening'],
    likes: Math.max(12, Math.round(params.event.hypeGain * 85)),
    shares: Math.max(3, Math.round(params.event.hypeGain * 16)),
    likedByMc: true,
    sharedByMc: false,
    comments: [],
    createdAt: now,
    ...(params.storyDateLabel ? { storyDateLabel: params.storyDateLabel } : {}),
    ...(typeof params.storyClockMinutes === 'number'
      ? { storyClockMinutes: params.storyClockMinutes }
      : {}),
    ...(params.storyDayKey ? { storyDayKey: params.storyDayKey } : {}),
  };
}
