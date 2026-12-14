import type {
  ArkState,
  ShowbizBankAccountMode,
  ShowbizBankTransaction,
  ShowbizContractDeliverable,
  ShowbizContractItem,
  ShowbizContractNegotiationMessage,
  ShowbizContractOfferTerms,
  ShowbizContractPartnerTier,
  ShowbizContractPartnerType,
  ShowbizCreatorStats,
  ShowbizEconomyState,
  ShowbizEventCategory,
  ShowbizEventInvitation,
  ShowbizEventMilestone,
  ShowbizManagerProfile,
  ShowbizPhoneContact,
  ShowbizPhoneState,
  ShowbizRegionId,
} from '../types/ark';
import { callAiJsonOrTextDetailed, stripStoryPlanningAndMeta } from './api';
import { formatCompactCountDot } from './currencyFormat';
import {
  clockToEpochMinutes,
  normalizeStoryClock,
} from './storyClock';
import {
  applyBrandStockEventImpact,
  ensureShowbizEconomyState,
  formatUsd,
  refreshShowbizChartsAndMarket,
} from './showbizEconomy';
import {
  evaluateMainShowbizFame,
  getStoryClockCompactLabel,
} from './showbizMediaEngine';
import {
  buildShowbizPhoneEffectiveState,
  getShowbizMcProfile,
  isChartEntryOwnedByMain,
  resolveShowbizPhoneRuntimeSummary,
  sanitizeModernShowbizContextText,
} from './showbizPhone';
import {
  getShowbizRegionMeta,
  isForeignCreatorForRegion,
  resolveShowbizRegion,
} from './showbizRegionEngine';

// ============================================================================
// UTILITIES & DETERMINISTIC HASH
// ============================================================================

function stableHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function roundToRealisticAmount(rawUsd: number): number {
  const n = Math.max(500, Math.round(rawUsd));
  if (n >= 1_000_000) return Math.round(n / 25_000) * 25_000;
  if (n >= 200_000) return Math.round(n / 5_000) * 5_000;
  if (n >= 50_000) return Math.round(n / 1_000) * 1_000;
  if (n >= 10_000) return Math.round(n / 500) * 500;
  return Math.round(n / 100) * 100;
}

export function getContractPartnerTypeLabel(
  type: ShowbizContractPartnerType,
): string {
  switch (type) {
    case 'brand':
      return 'Nhãn hàng';
    case 'fashion_house':
      return 'Nhà mốt';
    case 'artist_collab':
      return 'Nghệ sĩ / Feat';
  }
}

export function getContractPartnerTierLabel(
  tier: ShowbizContractPartnerTier,
): string {
  switch (tier) {
    case 'indie':
      return 'Indie / Nội địa';
    case 'mid_tier':
      return 'Tầm trung';
    case 'major':
      return 'Hãng lớn';
    case 'luxury_global':
      return 'Xa xỉ / Toàn cầu';
  }
}

export function getContractStatusLabel(
  status: ShowbizContractItem['status'],
): string {
  switch (status) {
    case 'offer':
      return 'Lời mời mới';
    case 'negotiating':
      return 'Đang đàm phán';
    case 'active':
      return 'Đang hiệu lực';
    case 'completed':
      return 'Đã hoàn tất';
    case 'declined':
      return 'Đã từ chối';
    case 'cancelled':
      return 'Đã hủy';
  }
}

// ============================================================================
// 1. FLEXIBLE MANAGER RESOLUTION (STORY -> CONTACTS -> ECOSYSTEM -> REGION)
// ============================================================================

const REGION_DEFAULT_MANAGERS: Record<
  ShowbizRegionId,
  { name: string; roleTitle: string; agencyName: string }
> = {
  us_west_global: {
    name: 'Marcus Vance',
    roleTitle: 'Quản lý Nghệ sĩ & Đại diện Thương hiệu',
    agencyName: 'Pacific Crest Talent · Los Angeles',
  },
  us_east_global: {
    name: 'Rachel Sterling',
    roleTitle: 'Quản lý Cá nhân & Booking Thương mại',
    agencyName: 'Mercer Talent Group · New York',
  },
  global_international: {
    name: 'Elena Brooks',
    roleTitle: 'Quản lý Đại diện Quốc tế',
    agencyName: 'Vanguard Artist Management',
  },
  kpop_korea: {
    name: 'Park Min-jun',
    roleTitle: 'Trưởng nhóm Quản lý Nghệ sĩ',
    agencyName: 'Seoul Artist Desk · Gangnam',
  },
  vpop_vietnam: {
    name: 'Nguyễn Minh Khang',
    roleTitle: 'Quản lý Nghệ sĩ & Đối ngoại Nhãn hàng',
    agencyName: 'Saigon Talent Desk · TP.HCM',
  },
  uk_europe: {
    name: 'Oliver Bennett',
    roleTitle: 'Quản lý Nghệ sĩ & Hợp tác Thương hiệu',
    agencyName: 'Soho Artist Management · London',
  },
  jpop_japan: {
    name: 'Sato Kenji',
    roleTitle: 'Quản lý Nghệ sĩ & Điều phối Dự án',
    agencyName: 'Shibuya Music Desk · Tokyo',
  },
};

const MANAGER_STOPWORDS_RE =
  /^(của|riêng|mới|cũ|hiện|tại|công ty|nghệ sĩ|nhãn hàng|thương hiệu|bên|phía|chính|tôi|anh|chị|em|cậu|họ|mình|này|kia|đó|nào|ai|người|quản lý|manager|agent|assistant|trợ lý|nhóm|đội|ekip|ê-kíp|với|và|cho|đang|đã|sẽ|tên|là)$/i;

function isValidExtractedManagerName(raw: string, mcNames: string[]): boolean {
  const clean = raw.trim().replace(/\s+/g, ' ');
  if (clean.length < 2 || clean.length > 36) return false;
  const words = clean.split(' ').filter(Boolean);
  if (words.length === 0 || words.length > 4) return false;
  if (words.some((w) => MANAGER_STOPWORDS_RE.test(w))) return false;
  const lower = clean.toLowerCase();
  if (mcNames.some((n) => n && (lower === n || lower.includes(n)))) return false;
  if (/[0-9@#$%^&*=+<>[\]{}]/.test(clean)) return false;
  return true;
}

function detectManagerFromStoryText(
  state: ArkState,
  mcNames: string[],
): { name: string; roleTitle: string } | null {
  const snippets: string[] = [];
  for (const turn of (state.turns || []).slice(-16)) {
    if (turn?.user) snippets.push(turn.user);
    if (turn?.assistant) snippets.push(turn.assistant);
  }
  for (const mem of (state.memory?.entries || []).slice(-20)) {
    if (mem?.title || mem?.content) {
      snippets.push(`${mem.title || ''} ${mem.content || ''}`);
    }
  }
  if (state.player?.description) snippets.push(state.player.description);
  if (state.player?.personalRules) snippets.push(state.player.personalRules);

  const patterns: Array<{ re: RegExp; role: string }> = [
    {
      re: /(?:quản\s*lý|người\s*quản\s*lý|anh\s*quản\s*lý|chị\s*quản\s*lý)\s+(?:riêng\s+|cá\s*nhân\s+|của\s+\S+\s+)?(?:tên\s*(?:là\s*)?|là\s+)?([A-ZÀ-Ỹ][a-zà-ỹA-ZÀ-Ỹ.-]+(?:\s+[A-ZÀ-Ỹ][a-zà-ỹA-ZÀ-Ỹ.-]+){0,2})/u,
      role: 'Quản lý trong truyện',
    },
    {
      re: /([A-ZÀ-Ỹ][a-zà-ỹA-ZÀ-Ỹ.-]+(?:\s+[A-ZÀ-Ỹ][a-zà-ỹA-ZÀ-Ỹ.-]+){1,2})\s*(?:—|-|,|\()\s*(?:quản\s*lý|người\s*đại\s*diện|manager|talent\s*agent|booking\s*manager)/u,
      role: 'Quản lý trong truyện',
    },
    {
      re: /(?:manager|talent\s*agent|personal\s*manager|booking\s*agent)\s+(?:named\s+|is\s+)?([A-Z][a-zA-Z.-]+(?:\s+[A-Z][a-zA-Z.-]+){0,2})/,
      role: 'Artist Manager (từ truyện)',
    },
  ];

  for (let i = snippets.length - 1; i >= 0; i -= 1) {
    const text = sanitizeModernShowbizContextText(snippets[i] || '');
    if (!text) continue;
    for (const { re, role } of patterns) {
      const m = text.match(re);
      if (m?.[1] && isValidExtractedManagerName(m[1], mcNames)) {
        return {
          name: m[1].trim(),
          roleTitle: role,
        };
      }
    }
  }
  return null;
}

export interface ManagerCandidateOption {
  name: string;
  roleTitle: string;
  source: ShowbizManagerProfile['source'];
  contactId?: string;
}

export function collectManagerCandidates(
  state: ArkState,
  phone: ShowbizPhoneState,
): ManagerCandidateOption[] {
  const mc = getShowbizMcProfile(state);
  const mcNames = [mc.name, mc.realName]
    .map((s) => (s || '').trim().toLowerCase())
    .filter(Boolean);
  const region = resolveShowbizRegion(state, phone);
  const out: ManagerCandidateOption[] = [];
  const seen = new Set<string>();

  const pushUnique = (opt: ManagerCandidateOption) => {
    const key = opt.name.trim().toLowerCase();
    if (!key || seen.has(key)) return;
    if (mcNames.some((n) => n === key)) return;
    seen.add(key);
    out.push(opt);
  };

  // 1. From story turns / memory
  const fromStory = detectManagerFromStoryText(state, mcNames);
  if (fromStory) {
    pushUnique({
      name: fromStory.name,
      roleTitle: fromStory.roleTitle,
      source: 'story',
    });
  }

  // 2. From save contacts with manager/agent/assistant/booking/A&R/CEO role
  const contacts = phone.contacts || [];
  const scoredContacts = contacts
    .map((c) => {
      const hay = `${c.role || ''} ${c.relation || ''}`.toLowerCase();
      let score = 0;
      if (/(quản\s*lý|manager|đại\s*diện|talent\s*agent|booking)/i.test(hay)) {
        score = 100;
      } else if (/(trợ\s*lý|assistant|a&r|điều\s*phối|giám\s*đốc|ceo|founder|chủ\s*tịch|agency|label)/i.test(hay)) {
        score = 65;
      } else if (/(producer|nhà\s*sản\s*xuất|đạo\s*diễn|stylist|pr|truyền\s*thông)/i.test(hay)) {
        score = 35;
      }
      return { c, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  for (const item of scoredContacts.slice(0, 6)) {
    pushUnique({
      name: item.c.name,
      roleTitle: item.c.role || item.c.relation || 'Quản lý & Đối ngoại',
      source: 'contact',
      contactId: item.c.id,
    });
  }

  // 3. From portrait bank NPCs with manager/agent keywords
  for (const p of state.portraitBank?.portraits || []) {
    if (p.isMc || !p.name) continue;
    const hay = `${p.role || ''} ${p.contextSnippet || ''}`.toLowerCase();
    if (/(quản\s*lý|manager|đại\s*diện|agent|trợ\s*lý|booking|a&r)/i.test(hay)) {
      pushUnique({
        name: p.name,
        roleTitle: p.role || 'Quản lý trong save',
        source: 'story',
      });
    }
  }

  // 4. Region default manager fallback
  const def = REGION_DEFAULT_MANAGERS[region] || REGION_DEFAULT_MANAGERS.us_west_global;
  pushUnique({
    name: def.name,
    roleTitle: def.roleTitle,
    source: 'auto_region',
  });

  return out;
}

export function resolveShowbizManagerProfile(
  state: ArkState,
  phone: ShowbizPhoneState,
  existingEconomy?: ShowbizEconomyState,
): ShowbizManagerProfile {
  const eco = existingEconomy || phone.economy;
  if (eco?.managerProfile?.pinnedByUser && eco.managerProfile.name.trim()) {
    return eco.managerProfile;
  }

  const mc = getShowbizMcProfile(state);
  const mcNames = [mc.name, mc.realName]
    .map((s) => (s || '').trim().toLowerCase())
    .filter(Boolean);
  const region = resolveShowbizRegion(state, phone);
  const now = Date.now();

  // Priority 1: Explicit manager contact in save
  const explicitManagerContact = (phone.contacts || []).find((c) => {
    const hay = `${c.role || ''} ${c.relation || ''}`.toLowerCase();
    return (
      /(quản\s*lý|manager|người\s*đại\s*diện|talent\s*agent|booking\s*manager)/i.test(
        hay,
      ) && !mcNames.includes((c.name || '').trim().toLowerCase())
    );
  });
  if (explicitManagerContact) {
    return {
      name: explicitManagerContact.name,
      roleTitle:
        explicitManagerContact.role ||
        explicitManagerContact.relation ||
        'Quản lý đại diện',
      agencyName: eco?.companyFounded ? eco.companyName : undefined,
      source: 'contact',
      contactId: explicitManagerContact.id,
      updatedAt: now,
    };
  }

  // Priority 2: Detected directly from recent story turns or memory
  const fromStory = detectManagerFromStoryText(state, mcNames);
  if (fromStory) {
    return {
      name: fromStory.name,
      roleTitle: fromStory.roleTitle,
      agencyName: eco?.companyFounded ? eco.companyName : undefined,
      source: 'story',
      updatedAt: now,
    };
  }

  // Priority 3: Assistant / A&R / Agency contact in save
  const secondaryContact = (phone.contacts || []).find((c) => {
    const hay = `${c.role || ''} ${c.relation || ''}`.toLowerCase();
    return (
      /(trợ\s*lý|assistant|a&r|booking|đại\s*diện|agency)/i.test(hay) &&
      !mcNames.includes((c.name || '').trim().toLowerCase())
    );
  });
  if (secondaryContact) {
    return {
      name: secondaryContact.name,
      roleTitle: secondaryContact.role || 'Điều phối lịch trình & Hợp đồng',
      agencyName: eco?.companyFounded ? eco.companyName : undefined,
      source: 'contact',
      contactId: secondaryContact.id,
      updatedAt: now,
    };
  }

  // Priority 4: Keep existing auto manager if region matches
  if (eco?.managerProfile?.name && eco.managerProfile.source !== 'auto_region') {
    return eco.managerProfile;
  }

  // Priority 5: Region-authentic default manager
  const def = REGION_DEFAULT_MANAGERS[region] || REGION_DEFAULT_MANAGERS.us_west_global;
  return {
    name: def.name,
    roleTitle: def.roleTitle,
    agencyName: eco?.companyFounded ? eco.companyName : def.agencyName,
    source: 'auto_region',
    updatedAt: now,
  };
}

export function updateShowbizManagerProfile(
  economy: ShowbizEconomyState,
  input: {
    name: string;
    roleTitle?: string;
    agencyName?: string;
    source?: ShowbizManagerProfile['source'];
    contactId?: string;
    pinnedByUser?: boolean;
  },
): ShowbizEconomyState {
  const cleanName = input.name.trim().slice(0, 64);
  if (!cleanName) return economy;
  const nextProfile: ShowbizManagerProfile = {
    name: cleanName,
    roleTitle:
      input.roleTitle?.trim().slice(0, 80) ||
      economy.managerProfile?.roleTitle ||
      'Quản lý Nghệ sĩ & Hợp đồng',
    ...(input.agencyName?.trim()
      ? { agencyName: input.agencyName.trim().slice(0, 80) }
      : economy.companyFounded
        ? { agencyName: economy.companyName }
        : {}),
    source: input.source || 'custom',
    pinnedByUser: input.pinnedByUser !== false,
    ...(input.contactId ? { contactId: input.contactId } : {}),
    updatedAt: Date.now(),
  };

  // Sync open offers' manager attribution smoothly when user updates their manager
  const updatedContracts = (economy.contracts || []).map((c) =>
    c.status === 'offer' || c.status === 'negotiating'
      ? {
          ...c,
          managerName: nextProfile.name,
          managerRole: nextProfile.roleTitle,
        }
      : c,
  );

  return {
    ...economy,
    managerProfile: nextProfile,
    contracts: updatedContracts,
  };
}

// ============================================================================
// 2. REALISTIC FAME-CALIBRATED CONTRACT VALUATION ENGINE
// ============================================================================

export type ContractFameTier =
  | 'rookie'
  | 'rising'
  | 'breakout'
  | 'star'
  | 'global_icon';

export interface ContractMarketLeverage {
  tier: ContractFameTier;
  tierLabel: string;
  effectiveReach: number;
  followers: number;
  monthlyListeners: number;
  youtubeSubs: number;
  bestChartRank: number | null;
  completedContracts: number;
  companyFounded: boolean;
  allowedPartnerTiers: ShowbizContractPartnerTier[];
  estimatedDealRangeLabel: string;
}

export function evaluateContractMarketLeverage(
  state: ArkState,
  phone: ShowbizPhoneState,
  economy: ShowbizEconomyState,
): ContractMarketLeverage {
  const fame = evaluateMainShowbizFame(state, phone);
  const followers = Math.max(
    phone.creatorStats?.instaFollowers || 0,
    state.player?.startingStats?.instaFollowers || 0,
    fame.instaFollowers || 0,
  );
  const youtubeSubs = Math.max(
    phone.creatorStats?.youtubeSubscribers || 0,
    state.player?.startingStats?.youtubeSubscribers || 0,
    fame.youtubeSubscribers || 0,
  );
  const monthlyListeners = Math.max(
    phone.creatorStats?.spotifyMonthlyListeners || 0,
    state.player?.startingStats?.spotifyMonthlyListeners || 0,
  );
  const effectiveReach = Math.max(
    followers,
    monthlyListeners * 1.15,
    youtubeSubs * 1.4,
  );

  const chartRankCandidates = [
    ...(economy.billboard || []),
    ...(economy.melon || []),
  ]
    .filter((e) => isChartEntryOwnedByMain(e, state, phone))
    .map((e) => e.rank);
  const bestChartRank =
    chartRankCandidates.length > 0 ? Math.min(...chartRankCandidates) : null;

  const completedContracts = (economy.contracts || []).filter(
    (c) => c.status === 'completed',
  ).length;
  const companyFounded = Boolean(economy.companyFounded);

  let tier: ContractFameTier = 'rookie';
  let tierLabel = 'Tân binh / Indie';
  let allowedPartnerTiers: ShowbizContractPartnerTier[] = ['indie', 'mid_tier'];
  let estimatedDealRangeLabel = '$1.200 – $9.500';

  if (
    effectiveReach >= 8_000_000 ||
    (bestChartRank !== null && bestChartRank <= 15)
  ) {
    tier = 'global_icon';
    tierLabel = 'Siêu sao Toàn cầu';
    allowedPartnerTiers = ['major', 'luxury_global'];
    estimatedDealRangeLabel = '$450K – $3,6M';
  } else if (
    effectiveReach >= 1_500_000 ||
    (bestChartRank !== null && bestChartRank <= 45)
  ) {
    tier = 'star';
    tierLabel = 'Nghệ sĩ Hạng A';
    allowedPartnerTiers = ['mid_tier', 'major', 'luxury_global'];
    estimatedDealRangeLabel = '$110K – $920K';
  } else if (
    effectiveReach >= 220_000 ||
    (bestChartRank !== null && bestChartRank <= 100)
  ) {
    tier = 'breakout';
    tierLabel = 'Gương mặt Nổi bật';
    allowedPartnerTiers = ['indie', 'mid_tier', 'major'];
    estimatedDealRangeLabel = '$24K – $210K';
  } else if (effectiveReach >= 25_000 || completedContracts >= 2) {
    tier = 'rising';
    tierLabel = 'Nghệ sĩ Đang lên';
    allowedPartnerTiers = ['indie', 'mid_tier'];
    estimatedDealRangeLabel = '$5.500 – $48.000';
  }

  return {
    tier,
    tierLabel,
    effectiveReach: Math.round(effectiveReach),
    followers,
    monthlyListeners,
    youtubeSubs,
    bestChartRank,
    completedContracts,
    companyFounded,
    allowedPartnerTiers,
    estimatedDealRangeLabel,
  };
}

function getRealisticValueBandUsd(
  fameTier: ContractFameTier,
  partnerType: ShowbizContractPartnerType,
  partnerTier: ShowbizContractPartnerTier,
): [number, number] {
  // Real-world calibrated USD bands by Main fame tier & partner type
  const table: Record<
    ContractFameTier,
    Record<ShowbizContractPartnerType, [number, number]>
  > = {
    rookie: {
      brand: [1_200, 6_500],
      fashion_house: [2_000, 8_500],
      artist_collab: [800, 3_800],
    },
    rising: {
      brand: [6_500, 32_000],
      fashion_house: [12_000, 52_000],
      artist_collab: [5_000, 22_000],
    },
    breakout: {
      brand: [28_000, 125_000],
      fashion_house: [55_000, 210_000],
      artist_collab: [22_000, 88_000],
    },
    star: {
      brand: [130_000, 520_000],
      fashion_house: [240_000, 920_000],
      artist_collab: [95_000, 380_000],
    },
    global_icon: {
      brand: [520_000, 2_200_000],
      fashion_house: [950_000, 3_600_000],
      artist_collab: [380_000, 1_450_000],
    },
  };

  const [baseMin, baseMax] = table[fameTier][partnerType];
  const tierMult: Record<ShowbizContractPartnerTier, number> = {
    indie: 0.72,
    mid_tier: 1.0,
    major: 1.24,
    luxury_global: 1.42,
  };
  const m = tierMult[partnerTier] || 1;
  return [
    roundToRealisticAmount(baseMin * m),
    roundToRealisticAmount(baseMax * m),
  ];
}

// ============================================================================
// 3. REGION-AWARE BRAND, FASHION HOUSE & ARTIST COLLAB POOLS
// ============================================================================

interface PartnerSeed {
  name: string;
  partnerType: ShowbizContractPartnerType;
  tier: ShowbizContractPartnerTier;
  categoryLabel: string;
  roleByFame: Record<ContractFameTier, string>;
  deliverables: string[];
  termsNote: string;
  royaltyPct?: number;
  regions: ShowbizRegionId[] | 'all';
}

const PARTNER_CATALOG: ReadonlyArray<PartnerSeed> = [
  // ---- BRANDS (US / Global) ----
  {
    name: 'Brain Dead LA',
    partnerType: 'brand',
    tier: 'indie',
    categoryLabel: 'Streetwear & Lifestyle',
    roleByFame: {
      rookie: 'Gương mặt Lookbook Bộ sưu tập Capsule',
      rising: 'Nghệ sĩ Đồng hành Chiến dịch Streetwear',
      breakout: 'Đại diện Bộ sưu tập Giới hạn',
      star: 'Giám đốc Sáng tạo Bộ sưu tập Collab',
      global_icon: 'Đối tác Chiến lược Capsule Toàn cầu',
    },
    deliverables: [
      'Chụp bộ ảnh lookbook 8 khung hình tại studio',
      'Đăng 2 bài giới thiệu kèm tag chiến dịch trên MXH',
      'Xuất hiện 1 buổi pop-up ra mắt bộ sưu tập',
    ],
    termsNote: 'Thanh toán 35% khi ký, phần còn lại giải ngân theo từng hạng mục bàn giao.',
    regions: ['us_west_global', 'us_east_global', 'global_international'],
  },
  {
    name: 'Beats by Dre',
    partnerType: 'brand',
    tier: 'major',
    categoryLabel: 'Âm thanh & Công nghệ',
    roleByFame: {
      rookie: 'Creator Trải nghiệm Phòng thu',
      rising: 'Nghệ sĩ Đồng hành Chiến dịch Studio Sound',
      breakout: 'Đại diện Chiến dịch Tai nghe Mùa mới',
      star: 'Gương mặt Chiến dịch Toàn cầu Beats',
      global_icon: 'Đại sứ Toàn cầu & Phiên bản Ký tên Riêng',
    },
    deliverables: [
      'Quay TVC/Short 30 giây trong không gian phòng thu',
      'Xuất hiện cùng tai nghe trong hậu trường thu âm & MXH',
      'Tham dự buổi giới thiệu sản phẩm cho báo chí âm nhạc',
    ],
    termsNote: 'Độc quyền ngành hàng tai nghe trong thời gian hiệu lực, đặt cọc 40%.',
    regions: ['us_west_global', 'us_east_global', 'global_international', 'uk_europe'],
  },
  {
    name: 'Nike Sportswear',
    partnerType: 'brand',
    tier: 'major',
    categoryLabel: 'Thể thao & Văn hóa Đường phố',
    roleByFame: {
      rookie: 'Seeding & Lookbook Cộng đồng',
      rising: 'Gương mặt Chiến dịch Dòng Sneaker mới',
      breakout: 'Đối tác Chiến dịch Khu vực Nike',
      star: 'Đại sứ Chiến dịch Nike Music & Culture',
      global_icon: 'Hợp đồng Đại sứ Toàn cầu & Phối màu Signature',
    },
    deliverables: [
      'Bộ ảnh editorial ngoài trời + video behind-the-scenes',
      'Diện trang phục bộ sưu tập tại 2 lịch trình công khai',
      'Bài đăng ra mắt đồng bộ với ngày mở bán chính thức',
    ],
    termsNote: 'Thanh toán theo tiến độ 3 đợt, thưởng KPI nếu sản phẩm cháy hàng.',
    regions: 'all',
  },
  {
    name: 'Spotify RADAR & Studio',
    partnerType: 'brand',
    tier: 'mid_tier',
    categoryLabel: 'Nền tảng Streaming & Âm nhạc',
    roleByFame: {
      rookie: 'Nghệ sĩ Tâm điểm Playlist Khám phá',
      rising: 'Nghệ sĩ Chiến dịch Spotify RADAR',
      breakout: 'Gương mặt Billboard Chiến dịch Streaming',
      star: 'Đối tác Phiên Live Session Độc quyền',
      global_icon: 'Chiến dịch Toàn cầu & Billboard Times Square',
    },
    deliverables: [
      'Thu âm 1 bản Live Acoustic / Session độc quyền',
      'Quay clip phỏng vấn ngắn chia sẻ câu chuyện viết nhạc',
      'Chia sẻ chiến dịch nghe nhạc trên MXH cá nhân',
    ],
    termsNote: 'Hỗ trợ truyền thông playlist song song cát-xê sản xuất.',
    regions: 'all',
  },
  {
    name: 'Monster Energy Music',
    partnerType: 'brand',
    tier: 'mid_tier',
    categoryLabel: 'Đồ uống & Lễ hội Âm nhạc',
    roleByFame: {
      rookie: 'Nghệ sĩ Khách mời Showcase',
      rising: 'Gương mặt Đồng hành Chuỗi Đêm nhạc',
      breakout: 'Đại diện Chiến dịch Festival Mùa hè',
      star: 'Headliner & Đối tác Thương mại Festival',
      global_icon: 'Đối tác Tài trợ Tour diễn Độc quyền',
    },
    deliverables: [
      'Xuất hiện và trình diễn 1 set tại sự kiện thương hiệu',
      'Quay 1 clip quảng bá năng lượng hậu trường',
      'Giao lưu ký tặng nhanh cùng khán giả VIP',
    ],
    termsNote: 'Cọc 35% ngay khi chốt lịch, thanh toán dứt điểm sau sự kiện.',
    regions: ['us_west_global', 'us_east_global', 'uk_europe', 'global_international'],
  },
  // ---- BRANDS (K-Pop / V-Pop / Japan / UK) ----
  {
    name: 'Gentle Monster',
    partnerType: 'brand',
    tier: 'major',
    categoryLabel: 'Kính mắt & Nghệ thuật Thị giác',
    roleByFame: {
      rookie: 'Khách mời Trải nghiệm Flagship',
      rising: 'Gương mặt Lookbook Bộ sưu tập Mới',
      breakout: 'Đại diện Chiến dịch Khu vực Châu Á',
      star: 'Đại sứ Chiến dịch Toàn cầu Gentle Monster',
      global_icon: 'Bộ sưu tập Collab Độc quyền Toàn cầu',
    },
    deliverables: [
      'Chụp bộ ảnh concept nghệ thuật tại Flagship Space',
      'Đăng tải bộ ảnh unbox & phối đồ kính mắt trên MXH',
      'Dự tiệc khai trương không gian trưng bày mới',
    ],
    termsNote: 'Hợp đồng hình ảnh 1 mùa, thanh toán 40% khi ký.',
    regions: ['kpop_korea', 'global_international', 'us_west_global', 'jpop_japan'],
  },
  {
    name: 'Tamburins Seoul',
    partnerType: 'brand',
    tier: 'mid_tier',
    categoryLabel: 'Nước hoa & Mỹ phẩm Nghệ thuật',
    roleByFame: {
      rookie: 'Khách mời Seeding Ra mắt Mùi hương',
      rising: 'Gương mặt Bộ ảnh Chiến dịch Mùi hương',
      breakout: 'Đại diện Thương hiệu tại Seoul',
      star: 'Đại sứ Thương hiệu Tamburins',
      global_icon: 'Đại sứ Toàn cầu Chiến dịch Flagship',
    },
    deliverables: [
      'Quay video nghệ thuật 45 giây cho dòng nước hoa mới',
      'Bộ ảnh tạp chí đồng hành chiến dịch',
      'Tham dự đêm tiệc ra mắt tại Seongsu',
    ],
    termsNote: 'Cọc 35%, thanh toán đủ khi chiến dịch lên sóng.',
    regions: ['kpop_korea', 'jpop_japan'],
  },
  {
    name: 'Biti’s Hunter',
    partnerType: 'brand',
    tier: 'mid_tier',
    categoryLabel: 'Thời trang & Giày Việt Nam',
    roleByFame: {
      rookie: 'Gương mặt Bộ ảnh Streetwear',
      rising: 'Nghệ sĩ Đồng hành Chiến dịch Giới trẻ',
      breakout: 'Đại diện Chiến dịch TVC Toàn quốc',
      star: 'Đại sứ Thương hiệu Biti’s Hunter',
      global_icon: 'Đại sứ Chiến dịch Đặc biệt & Phiên bản Collab',
    },
    deliverables: [
      'Quay TVC/MV ngắn đồng hành thông điệp thương hiệu',
      'Chụp bộ ảnh key visual cho hệ thống cửa hàng',
      'Tham dự sự kiện ra mắt tại TP.HCM',
    ],
    termsNote: 'Thanh toán 3 đợt rõ ràng, không ràng buộc độc quyền ngoài ngành giày.',
    regions: ['vpop_vietnam'],
  },
  {
    name: 'Sony Audio Japan',
    partnerType: 'brand',
    tier: 'major',
    categoryLabel: 'Thiết bị Âm thanh & Phòng thu',
    roleByFame: {
      rookie: 'Creator Đánh giá Tai nghe Studio',
      rising: 'Nghệ sĩ Chiến dịch Dòng Walkman & Audio',
      breakout: 'Đại diện Hình ảnh Sony Audio Tokyo',
      star: 'Đại sứ Chiến dịch Âm thanh Hi-Res',
      global_icon: 'Đại sứ Toàn cầu Sony Music & Audio',
    },
    deliverables: [
      'Quay video trình diễn thu âm trực tiếp tại studio',
      'Bộ ảnh quảng bá trên billboard Shibuya',
      'Phỏng vấn báo chí âm nhạc về chất âm phòng thu',
    ],
    termsNote: 'Cọc 40% khi ký, thanh toán phần còn lại sau ngày lên hình.',
    regions: ['jpop_japan', 'global_international'],
  },

  // ---- FASHION HOUSES ----
  {
    name: 'Fear of God Essentials',
    partnerType: 'fashion_house',
    tier: 'mid_tier',
    categoryLabel: 'Nhà mốt Luxury Streetwear LA',
    roleByFame: {
      rookie: 'Khách mời Showroom & Lookbook',
      rising: 'Gương mặt Editorial Mùa Thu-Đông',
      breakout: 'Bạn thân Nhà mốt (Friend of the House)',
      star: 'Gương mặt Chiến dịch Toàn cầu Essentials',
      global_icon: 'Đối tác Bộ sưu tập Capsule Độc quyền',
    },
    deliverables: [
      'Thử đồ riêng tại showroom và chụp bộ ảnh editorial',
      'Diện thiết kế chủ đạo tại sự kiện thảm đỏ/âm nhạc',
      'Đăng tải bộ ảnh chiến dịch đồng bộ cùng nhà mốt',
    ],
    termsNote: 'Cung cấp tủ đồ riêng xuyên suốt chiến dịch, thanh toán cọc 35%.',
    regions: ['us_west_global', 'us_east_global', 'global_international'],
  },
  {
    name: 'Chrome Hearts',
    partnerType: 'fashion_house',
    tier: 'luxury_global',
    categoryLabel: 'Nhà mốt Thủ công & Trang sức Xa xỉ',
    roleByFame: {
      rookie: 'Khách mời Đặc biệt Phòng trưng bày LA',
      rising: 'Nghệ sĩ Đồng hành Hình ảnh Sân khấu',
      breakout: 'Bạn thân Nhà mốt Chrome Hearts',
      star: 'Đối tác Trang phục Sân khấu Bespoke',
      global_icon: 'Gương mặt Chiến dịch & Dòng Phụ kiện Riêng',
    },
    deliverables: [
      'Buổi fitting trang phục & trang sức thủ công riêng',
      'Xuất hiện cùng thiết kế đặt riêng trên sân khấu/MV',
      'Bộ ảnh chân dung đen trắng cho ấn phẩm nhà mốt',
    ],
    termsNote: 'Giá trị cao & kén gương mặt, thanh toán 40% khi ký.',
    regions: ['us_west_global', 'us_east_global', 'jpop_japan', 'global_international'],
  },
  {
    name: 'Saint Laurent',
    partnerType: 'fashion_house',
    tier: 'luxury_global',
    categoryLabel: 'Nhà mốt Cao cấp Paris',
    roleByFame: {
      rookie: 'Khách mời Hàng ghế Đầu (Show địa phương)',
      rising: 'Khách mời Tuần lễ Thời trang Paris',
      breakout: 'Bạn thân Nhà mốt (Friend of the House)',
      star: 'Đại sứ Khu vực Saint Laurent',
      global_icon: 'Đại sứ Toàn cầu Saint Laurent (Global Ambassador)',
    },
    deliverables: [
      'Tham dự hàng ghế đầu show diễn Paris Fashion Week',
      'Chụp bộ ảnh chiến dịch thời trang Thu-Đông',
      'Xuất hiện trên trang bìa tạp chí lớn cùng trang phục nhà mốt',
    ],
    termsNote: 'Điều khoản độc quyền ngành hàng luxury fashion trong thời hạn hợp đồng.',
    regions: 'all',
  },
  {
    name: 'Celine',
    partnerType: 'fashion_house',
    tier: 'luxury_global',
    categoryLabel: 'Nhà mốt Haute Couture Paris',
    roleByFame: {
      rookie: 'Gương mặt Ảnh Tạp chí cùng Trang phục Celine',
      rising: 'Khách mời Sự kiện Flagship',
      breakout: 'Bạn thân Nhà mốt Celine',
      star: 'Đại sứ Nhà mốt Celine',
      global_icon: 'Đại sứ Toàn cầu Celine & Chiến dịch Quốc tế',
    },
    deliverables: [
      'Bộ ảnh chiến dịch chụp tại Paris / studio chuẩn nhà mốt',
      'Xuất hiện tại sự kiện khai trương boutique flagship',
      'Diện trang phục thiết kế riêng trong sự kiện trao giải',
    ],
    termsNote: 'Thanh toán 40% ngay khi ký, đảm bảo quyền duyệt hình ảnh cuối cùng.',
    regions: ['kpop_korea', 'uk_europe', 'us_west_global', 'us_east_global', 'global_international', 'jpop_japan'],
  },
  {
    name: 'Bottega Veneta',
    partnerType: 'fashion_house',
    tier: 'luxury_global',
    categoryLabel: 'Nhà mốt Da thủ công Milan',
    roleByFame: {
      rookie: 'Khách mời Trải nghiệm Bộ sưu tập mới',
      rising: 'Gương mặt Bộ ảnh Editorial',
      breakout: 'Bạn thân Nhà mốt Bottega Veneta',
      star: 'Đại sứ Khu vực Bottega Veneta',
      global_icon: 'Đại sứ Toàn cầu Chiến dịch Milan',
    },
    deliverables: [
      'Tham dự show diễn Milan Fashion Week',
      'Chụp bộ ảnh chiến dịch túi & trang phục thủ công',
      'Xuất hiện trong bài phỏng vấn tạp chí thời trang',
    ],
    termsNote: 'Tối giản truyền thông, tập trung định vị hình ảnh nghệ sĩ đẳng cấp.',
    regions: 'all',
  },
  {
    name: 'CONG TRI Atelier',
    partnerType: 'fashion_house',
    tier: 'major',
    categoryLabel: 'Nhà mốt Cao cấp Việt Nam',
    roleByFame: {
      rookie: 'Khách mời Hàng ghế Đầu Runway',
      rising: 'Gương mặt Trình diễn Thiết kế Đặc biệt',
      breakout: 'Nàng thơ / Chàng thơ Bộ sưu tập mới',
      star: 'Đại diện Hình ảnh & Trang phục Sân khấu Độc quyền',
      global_icon: 'Đối tác Thảm đỏ Quốc tế & Bộ sưu tập Riêng',
    },
    deliverables: [
      'Fitting thiết kế đo ni đóng giày tại Atelier',
      'Xuất hiện trên thảm đỏ sự kiện lớn với thiết kế chủ đạo',
      'Bộ ảnh chân dung đăng tải trên tạp chí thời trang',
    ],
    termsNote: 'Kết hợp cát-xê hình ảnh và tài trợ toàn bộ trang phục biểu diễn.',
    regions: ['vpop_vietnam'],
  },
  {
    name: 'Burberry London',
    partnerType: 'fashion_house',
    tier: 'luxury_global',
    categoryLabel: 'Nhà mốt Di sản Anh Quốc',
    roleByFame: {
      rookie: 'Khách mời Đêm tiệc Âm nhạc London',
      rising: 'Gương mặt Lookbook Đường phố Anh',
      breakout: 'Bạn thân Nhà mốt Burberry',
      star: 'Đại sứ Burberry Music & Fashion',
      global_icon: 'Đại sứ Toàn cầu Burberry',
    },
    deliverables: [
      'Tham dự London Fashion Week hàng ghế đầu',
      'Quay chiến dịch hình ảnh mùa Đông tại London',
      'Diện thiết kế đặc trưng trong MV / sự kiện lớn',
    ],
    termsNote: 'Cọc 40%, thưởng hiệu ứng truyền thông sau tuần lễ thời trang.',
    regions: ['uk_europe', 'global_international', 'us_east_global'],
  },
  {
    name: 'A BATHING APE (BAPE)',
    partnerType: 'fashion_house',
    tier: 'major',
    categoryLabel: 'Nhà mốt Streetwear Tokyo',
    roleByFame: {
      rookie: 'Gương mặt Lookbook Cộng đồng',
      rising: 'Nghệ sĩ Đồng hành Bộ sưu tập Mùa mới',
      breakout: 'Gương mặt Chiến dịch Harajuku & Global',
      star: 'Đối tác Bộ sưu tập Collab Giới hạn',
      global_icon: 'Collab Toàn cầu & Cửa hàng Pop-up',
    },
    deliverables: [
      'Chụp bộ ảnh streetwear tại studio',
      'Video unbox & hậu trường phối đồ trên MXH',
      'Dự tiệc ra mắt bộ sưu tập giới hạn',
    ],
    termsNote: 'Cọc 35%, kèm chia sẻ doanh số sản phẩm collab nếu đạt mục tiêu.',
    royaltyPct: 6,
    regions: ['jpop_japan', 'us_west_global', 'global_international'],
  },
];

// Curated region-appropriate artists for fallback if save contacts/charts have few candidates
const REGION_COLLAB_ARTISTS: Record<
  ShowbizRegionId,
  Array<{ name: string; tier: ShowbizContractPartnerTier; genre: string }>
> = {
  us_west_global: [
    { name: 'Blxst', tier: 'mid_tier', genre: 'West Coast Melodic Rap / R&B' },
    { name: 'Kehlani', tier: 'major', genre: 'R&B / West Coast Pop' },
    { name: 'Ty Dolla $ign', tier: 'major', genre: 'West Coast Hip-Hop & R&B' },
    { name: 'Larry June', tier: 'indie', genre: 'Bay Area Smooth Rap' },
    { name: 'Anderson .Paak', tier: 'luxury_global', genre: 'Funk / Soul / Hip-Hop' },
  ],
  us_east_global: [
    { name: 'Joey Bada$$', tier: 'mid_tier', genre: 'East Coast Hip-Hop' },
    { name: 'A Boogie wit da Hoodie', tier: 'major', genre: 'Melodic Trap / R&B' },
    { name: 'Gracie Abrams', tier: 'major', genre: 'Indie Pop / Alt-Pop' },
    { name: 'MIKE', tier: 'indie', genre: 'Underground NYC Hip-Hop' },
    { name: 'A$AP Rocky', tier: 'luxury_global', genre: 'Hip-Hop / Fashion Icon' },
  ],
  global_international: [
    { name: 'Tyla', tier: 'major', genre: 'Pop / Amapiano / R&B' },
    { name: 'PinkPantheress', tier: 'mid_tier', genre: 'Alt-Pop / UK Garage' },
    { name: 'Omar Apollo', tier: 'mid_tier', genre: 'Alternative R&B / Pop' },
    { name: 'The Weeknd', tier: 'luxury_global', genre: 'Global Pop / R&B' },
  ],
  kpop_korea: [
    { name: 'pH-1', tier: 'indie', genre: 'K-HipHop / Melodic Rap' },
    { name: 'BIBI', tier: 'mid_tier', genre: 'Alt-R&B / K-Pop' },
    { name: 'ZICO', tier: 'major', genre: 'Hip-Hop / Producer' },
    { name: 'Crush', tier: 'major', genre: 'K-R&B / Soul' },
    { name: 'G-DRAGON', tier: 'luxury_global', genre: 'K-Pop / Fashion Icon' },
  ],
  vpop_vietnam: [
    { name: 'Wren Evans', tier: 'mid_tier', genre: 'V-Pop / Gen Z Alt-Pop' },
    { name: 'tlinh', tier: 'mid_tier', genre: 'R&B / Hip-Hop Việt' },
    { name: 'HIEUTHUHAI', tier: 'major', genre: 'Hip-Hop / Mainstream V-Pop' },
    { name: 'Bùi Công Nam', tier: 'indie', genre: 'Indie Pop / Acoustic' },
    { name: 'Sơn Tùng M-TP', tier: 'luxury_global', genre: 'V-Pop Superstar' },
  ],
  uk_europe: [
    { name: 'Central Cee', tier: 'major', genre: 'UK Rap / Drill' },
    { name: 'RAYE', tier: 'major', genre: 'UK Pop / R&B / Jazz' },
    { name: 'Knucks', tier: 'indie', genre: 'UK Jazzy Rap' },
    { name: 'Dave', tier: 'luxury_global', genre: 'UK Hip-Hop' },
  ],
  jpop_japan: [
    { name: 'Vaundy', tier: 'major', genre: 'J-Pop / Alt-Rock' },
    { name: 'Fujii Kaze', tier: 'major', genre: 'J-R&B / Pop' },
    { name: 'SIRUP', tier: 'indie', genre: 'Tokyo R&B / Soul' },
    { name: 'YOASOBI', tier: 'luxury_global', genre: 'J-Pop Duo' },
  ],
};

function buildArtistCollabCandidates(
  state: ArkState,
  phone: ShowbizPhoneState,
  economy: ShowbizEconomyState,
  region: ShowbizRegionId,
  leverage: ContractMarketLeverage,
): Array<{
  name: string;
  tier: ShowbizContractPartnerTier;
  genre: string;
  contactId?: string;
  sourceLabel: string;
}> {
  const mc = getShowbizMcProfile(state);
  const mcKeys = new Set(
    [mc.name, mc.realName]
      .map((s) => (s || '').trim().toLowerCase())
      .filter(Boolean),
  );
  const results: Array<{
    name: string;
    tier: ShowbizContractPartnerTier;
    genre: string;
    contactId?: string;
    sourceLabel: string;
  }> = [];
  const seen = new Set<string>();

  const pushArtist = (item: {
    name: string;
    tier: ShowbizContractPartnerTier;
    genre: string;
    contactId?: string;
    sourceLabel: string;
  }) => {
    const k = item.name.trim().toLowerCase();
    if (!k || seen.has(k) || mcKeys.has(k)) return;
    if (isForeignCreatorForRegion(item.name, region)) return;
    seen.add(k);
    results.push(item);
  };

  // 1. Artist contacts from current save
  for (const c of phone.contacts || []) {
    const hay = `${c.role || ''} ${c.relation || ''}`.toLowerCase();
    if (
      !/(ca\s*sĩ|rapper|nhạc\s*sĩ|producer|idol|nghệ\s*sĩ|singer|artist|dj|nhóm\s*nhạc|vocal)/i.test(
        hay,
      )
    ) {
      continue;
    }
    const fol = c.followers || 0;
    const tier: ShowbizContractPartnerTier =
      fol >= 10_000_000
        ? 'luxury_global'
        : fol >= 1_500_000
          ? 'major'
          : fol >= 150_000
            ? 'mid_tier'
            : 'indie';
    pushArtist({
      name: c.name,
      tier,
      genre: c.role || 'Nghệ sĩ cùng giới',
      contactId: c.id,
      sourceLabel: 'Liên hệ trong save',
    });
  }

  // 2. Artists from active regional charts (strictly matching region)
  const chartPool = [...(economy.melon || []).slice(0, 35), ...(economy.billboard || []).slice(0, 25)];
  for (const entry of chartPool) {
    if (!entry?.artist || entry.isStoryArtist) continue;
    const mainArtist = entry.artist.split(/\s*(?:&|feat\.?|ft\.?|x|,)\s*/i)[0]?.trim();
    if (!mainArtist || mainArtist.length < 2) continue;
    const tier: ShowbizContractPartnerTier =
      entry.rank <= 8
        ? 'luxury_global'
        : entry.rank <= 25
          ? 'major'
          : entry.rank <= 60
            ? 'mid_tier'
            : 'indie';
    if (!leverage.allowedPartnerTiers.includes(tier) && results.length >= 2) continue;
    pushArtist({
      name: mainArtist,
      tier,
      genre: `Nghệ sĩ BXH #${entry.rank}`,
      sourceLabel: `Hệ sinh thái BXH`,
    });
  }

  // 3. Curated regional artist seeds
  const seeds = REGION_COLLAB_ARTISTS[region] || REGION_COLLAB_ARTISTS.us_west_global;
  for (const s of seeds) {
    pushArtist({
      name: s.name,
      tier: s.tier,
      genre: s.genre,
      sourceLabel: getShowbizRegionMeta(region).shortLabel,
    });
  }

  // Prioritize artists whose tier fits Main's realistic leverage
  const matching = results.filter((a) =>
    leverage.allowedPartnerTiers.includes(a.tier),
  );
  return matching.length > 0 ? matching : results;
}

function buildContractFromPartnerSeed(
  seed: PartnerSeed,
  mcName: string,
  manager: ShowbizManagerProfile,
  region: ShowbizRegionId,
  leverage: ContractMarketLeverage,
  salt: string,
  now: number,
): ShowbizContractItem {
  const h = stableHash(`${seed.name}_${mcName}_${salt}`);
  const [minUsd, maxUsd] = getRealisticValueBandUsd(
    leverage.tier,
    seed.partnerType,
    seed.tier,
  );
  const ratio = (h % 100) / 100;
  const totalValueUsd = roundToRealisticAmount(minUsd + (maxUsd - minUsd) * ratio);
  const upfrontPct = seed.partnerType === 'fashion_house' ? 0.4 : 0.35;
  const upfrontUsd = roundToRealisticAmount(totalValueUsd * upfrontPct);
  const roleTitle = seed.roleByFame[leverage.tier];
  const durationTurns =
    seed.tier === 'luxury_global' ? 6 : seed.tier === 'major' ? 5 : 4;

  const outreachTemplates =
    seed.partnerType === 'fashion_house'
      ? [
          `Đội ngũ PR & Casting của nhà mốt ${seed.name} vừa gửi hồ sơ đề xuất trực tiếp đến ${manager.name} để hỏi lịch trống quý này của ${mcName}.`,
          `Giám đốc truyền thông ${seed.name} đã liên hệ riêng với ${manager.name}, đánh giá cao khí chất và độ nhận diện gần đây của ${mcName}.`,
        ]
      : [
          `Bộ phận Marketing của ${seed.name} đã gửi email đặt vấn đề với ${manager.name} về chiến dịch sắp tới dành cho ${mcName}.`,
          `Agency đại diện cho ${seed.name} vừa gọi trao đổi cùng ${manager.name}, gửi khung ngân sách khởi điểm cho hạng mục ${roleTitle}.`,
        ];
  const partnerOutreachNote = outreachTemplates[h % outreachTemplates.length];

  const managerBrief = `${manager.name} báo lại cho ${mcName}: "Bên ${seed.name} vừa chủ động nhắn qua anh/chị trước. Họ đề nghị vai trò ${roleTitle} với mức giá mở đầu ${formatUsd(totalValueUsd)} (cọc ${Math.round(upfrontPct * 100)}% khi ký). Với sức ảnh hưởng hiện tại (${leverage.tierLabel}), mức này khá sát thị trường — mình có thể ký luôn hoặc để ${manager.name} ép giá thêm 10–18%."`;

  const fameBoostFollowers = Math.round(
    (seed.tier === 'luxury_global'
      ? 26_000
      : seed.tier === 'major'
        ? 14_000
        : seed.tier === 'mid_tier'
          ? 5_500
          : 1_800) *
      (leverage.tier === 'global_icon'
        ? 3.2
        : leverage.tier === 'star'
          ? 2.1
          : leverage.tier === 'breakout'
            ? 1.4
            : leverage.tier === 'rising'
              ? 0.9
              : 0.45),
  );
  const fameBoostListeners = Math.round(fameBoostFollowers * 0.42);
  const stockImpactPct =
    seed.tier === 'luxury_global'
      ? 6.5
      : seed.tier === 'major'
        ? 4.4
        : seed.tier === 'mid_tier'
          ? 2.6
          : 1.4;

  return {
    id: `sb_ctr_${now}_${(h % 9000) + 1000}`,
    partnerType: seed.partnerType,
    partnerName: seed.name,
    partnerTier: seed.tier,
    partnerRegion: region,
    categoryLabel: seed.categoryLabel,
    roleTitle,
    managerName: manager.name,
    managerRole: manager.roleTitle,
    partnerOutreachNote,
    managerBrief,
    termsSummary: seed.termsNote,
    totalValueUsd,
    initialOfferUsd: totalValueUsd,
    upfrontUsd,
    paidUsd: 0,
    ...(seed.royaltyPct ? { royaltyPct: seed.royaltyPct } : {}),
    account: leverage.companyFounded ? 'company' : 'personal',
    status: 'offer',
    progressPct: 0,
    durationTurns,
    turnsElapsed: 0,
    negotiationRounds: 0,
    currentRound: 0,
    negotiationStatus: 'idle',
    latestOfferTerms: {
      totalValueUsd,
      upfrontUsd,
      ...(seed.royaltyPct ? { royaltyPct: seed.royaltyPct } : {}),
      termsSummary: seed.termsNote,
      updatedAt: now,
    },
    negotiationMessages: [],
    deliverables: seed.deliverables.map((label, idx) => ({
      id: `del_${now}_${idx}`,
      label,
      done: false,
    })),
    fameBoostFollowers,
    fameBoostListeners,
    stockImpactPct,
    region,
    createdAt: now,
    updatedAt: now,
  };
}

function buildArtistCollabContract(
  artist: {
    name: string;
    tier: ShowbizContractPartnerTier;
    genre: string;
    contactId?: string;
    sourceLabel: string;
  },
  mcName: string,
  manager: ShowbizManagerProfile,
  region: ShowbizRegionId,
  leverage: ContractMarketLeverage,
  salt: string,
  now: number,
): ShowbizContractItem {
  const h = stableHash(`artist_${artist.name}_${mcName}_${salt}`);
  const [minUsd, maxUsd] = getRealisticValueBandUsd(
    leverage.tier,
    'artist_collab',
    artist.tier,
  );
  const ratio = (h % 100) / 100;
  const totalValueUsd = roundToRealisticAmount(minUsd + (maxUsd - minUsd) * ratio);
  const upfrontUsd = roundToRealisticAmount(totalValueUsd * 0.35);
  const royaltyPct =
    leverage.tier === 'global_icon' || leverage.tier === 'star'
      ? 22
      : leverage.tier === 'breakout'
        ? 18
        : 14;

  const collabRoles = [
    `Góp giọng (Feat.) & Đồng sáng tác Single cùng ${artist.name}`,
    `Hợp tác Sản xuất & Trình diễn Track chủ đề với ${artist.name}`,
    `Remix Chính thức & Quay Visualizer cùng ${artist.name}`,
  ];
  const roleTitle = collabRoles[h % collabRoles.length];
  const partnerOutreachNote = `Quản lý & ê-kíp của ${artist.name} (${artist.sourceLabel}) đã liên hệ trước với ${manager.name}, gửi bản beat demo và đề xuất mời ${mcName} tham gia dự án mới.`;
  const managerBrief = `${manager.name} báo lại cho ${mcName}: "Phía ${artist.name} vừa nhắn cho anh/chị trước để hỏi xem ${mcName} có hứng thú làm chung một track không. Đề nghị hiện tại là ${formatUsd(totalValueUsd)} tiền bản quyền ứng trước + ${royaltyPct}% chia sẻ streaming. Nếu khớp màu nhạc, đây là kèo vừa có tiền tươi vừa đẩy mạnh tệp người nghe."`;

  const fameBoostFollowers = Math.round(
    (artist.tier === 'luxury_global'
      ? 24_000
      : artist.tier === 'major'
        ? 12_500
        : artist.tier === 'mid_tier'
          ? 5_200
          : 1_900) *
      (leverage.tier === 'global_icon'
        ? 2.8
        : leverage.tier === 'star'
          ? 1.9
          : leverage.tier === 'breakout'
            ? 1.35
            : 0.75),
  );
  const fameBoostListeners = Math.round(fameBoostFollowers * 1.45);
  const stockImpactPct =
    artist.tier === 'luxury_global'
      ? 5.6
      : artist.tier === 'major'
        ? 3.8
        : artist.tier === 'mid_tier'
          ? 2.3
          : 1.2;

  return {
    id: `sb_ctr_art_${now}_${(h % 9000) + 1000}`,
    partnerType: 'artist_collab',
    partnerName: artist.name,
    partnerTier: artist.tier,
    partnerRegion: region,
    ...(artist.contactId ? { partnerContactId: artist.contactId } : {}),
    categoryLabel: artist.genre,
    roleTitle,
    managerName: manager.name,
    managerRole: manager.roleTitle,
    partnerOutreachNote,
    managerBrief,
    termsSummary: `Cọc 35% khi chốt hợp đồng, thanh toán đủ sau bản master, chia ${royaltyPct}% doanh thu streaming.`,
    totalValueUsd,
    initialOfferUsd: totalValueUsd,
    upfrontUsd,
    paidUsd: 0,
    royaltyPct,
    account: leverage.companyFounded ? 'company' : 'personal',
    status: 'offer',
    progressPct: 0,
    durationTurns: 4,
    turnsElapsed: 0,
    negotiationRounds: 0,
    currentRound: 0,
    negotiationStatus: 'idle',
    latestOfferTerms: {
      totalValueUsd,
      upfrontUsd,
      royaltyPct,
      termsSummary: `Cọc 35% khi chốt hợp đồng, thanh toán đủ sau bản master, chia ${royaltyPct}% doanh thu streaming.`,
      updatedAt: now,
    },
    negotiationMessages: [],
    deliverables: [
      {
        id: `del_art_${now}_0`,
        label: 'Hoàn thiện phần verse / hook & chốt bản thu phòng thu',
        done: false,
      },
      {
        id: `del_art_${now}_1`,
        label: 'Duyệt bản mix-master & ghi hình teaser / visualizer',
        done: false,
      },
      {
        id: `del_art_${now}_2`,
        label: 'Phát hành đồng bộ & đăng bài quảng bá chéo trên MXH',
        done: false,
      },
    ],
    fameBoostFollowers,
    fameBoostListeners,
    stockImpactPct,
    region,
    createdAt: now,
    updatedAt: now,
  };
}

export function generateInboundContractOffers(
  state: ArkState,
  phone: ShowbizPhoneState,
  economy: ShowbizEconomyState,
  options?: {
    count?: number;
    focusType?: ShowbizContractPartnerType | 'all';
    salt?: string;
  },
): {
  nextEconomy: ShowbizEconomyState;
  added: ShowbizContractItem[];
  manager: ShowbizManagerProfile;
} {
  const count = Math.max(1, Math.min(3, options?.count ?? 2));
  const focusType = options?.focusType || 'all';
  const now = Date.now();
  const mc = getShowbizMcProfile(state);
  const mcName = mc.name || mc.realName || 'Wavy';
  const region = resolveShowbizRegion(state, phone);
  const manager = resolveShowbizManagerProfile(state, phone, economy);
  const leverage = evaluateContractMarketLeverage(state, phone, economy);

  const existingContracts = economy.contracts || [];
  const busyPartnerKeys = new Set(
    existingContracts
      .filter((c) => c.status === 'offer' || c.status === 'negotiating' || c.status === 'active')
      .map((c) => c.partnerName.trim().toLowerCase()),
  );

  const typesPlan: ShowbizContractPartnerType[] =
    focusType !== 'all'
      ? Array.from({ length: count }, () => focusType)
      : count === 1
        ? [
            (['brand', 'fashion_house', 'artist_collab'] as const)[
              stableHash(`${now}_${existingContracts.length}`) % 3
            ],
          ]
        : count === 2
          ? (['brand', 'artist_collab', 'fashion_house'] as const)
              .slice(
                existingContracts.length % 2,
                (existingContracts.length % 2) + 2,
              )
          : ['brand', 'fashion_house', 'artist_collab'];

  const added: ShowbizContractItem[] = [];
  const baseSalt = options?.salt || `${now}_${state.turns?.length || 0}`;

  typesPlan.forEach((ptype, idx) => {
    if (ptype === 'artist_collab') {
      const artists = buildArtistCollabCandidates(
        state,
        phone,
        economy,
        region,
        leverage,
      ).filter((a) => !busyPartnerKeys.has(a.name.trim().toLowerCase()));
      if (artists.length > 0) {
        const pick =
          artists[stableHash(`${baseSalt}_art_${idx}`) % artists.length];
        busyPartnerKeys.add(pick.name.trim().toLowerCase());
        added.push(
          buildArtistCollabContract(
            pick,
            mcName,
            manager,
            region,
            leverage,
            `${baseSalt}_${idx}`,
            now + idx * 7,
          ),
        );
      }
      return;
    }

    const regionPool = PARTNER_CATALOG.filter(
      (p) =>
        p.partnerType === ptype &&
        (p.regions === 'all' || p.regions.includes(region)) &&
        !busyPartnerKeys.has(p.name.trim().toLowerCase()),
    );
    const tierMatched = regionPool.filter((p) =>
      leverage.allowedPartnerTiers.includes(p.tier),
    );
    const pool = tierMatched.length > 0 ? tierMatched : regionPool;
    if (pool.length === 0) return;

    const pick = pool[stableHash(`${baseSalt}_${ptype}_${idx}`) % pool.length];
    busyPartnerKeys.add(pick.name.trim().toLowerCase());
    added.push(
      buildContractFromPartnerSeed(
        pick,
        mcName,
        manager,
        region,
        leverage,
        `${baseSalt}_${idx}`,
        now + idx * 7,
      ),
    );
  });

  const nextContracts = [...added, ...existingContracts].slice(0, 60);
  return {
    added,
    manager,
    nextEconomy: {
      ...economy,
      managerProfile: manager,
      contracts: nextContracts,
      lastContractsSyncAt: now,
      lastContractsSyncTurnCount: state.turns?.length || 0,
    },
  };
}

// Optional AI-assisted realistic inbound offer generation grounded in recent story turns
export async function generateAiInboundContractOffers(
  state: ArkState,
  phone: ShowbizPhoneState,
  economy: ShowbizEconomyState,
  focusType: ShowbizContractPartnerType | 'all' = 'all',
): Promise<{
  ok: boolean;
  nextEconomy: ShowbizEconomyState;
  added: ShowbizContractItem[];
  note: string;
}> {
  const runtime = resolveShowbizPhoneRuntimeSummary(state.config);
  if (!runtime.isReady) {
    const local = generateInboundContractOffers(state, phone, economy, {
      count: 2,
      focusType,
    });
    return {
      ok: true,
      nextEconomy: local.nextEconomy,
      added: local.added,
      note:
        local.added.length > 0
          ? `${local.manager.name} vừa chuyển ${local.added.length} lời mời hợp tác sát mức ảnh hưởng hiện tại.`
          : 'Hiện chưa có lời mời mới phù hợp.',
    };
  }

  const mc = getShowbizMcProfile(state);
  const mcName = mc.name || mc.realName || 'Wavy';
  const region = resolveShowbizRegion(state, phone);
  const regionMeta = getShowbizRegionMeta(region);
  const manager = resolveShowbizManagerProfile(state, phone, economy);
  const leverage = evaluateContractMarketLeverage(state, phone, economy);
  const clockLabel = getStoryClockCompactLabel(state);

  const recentStory = (state.turns || [])
    .slice(-3)
    .map((t) =>
      stripStoryPlanningAndMeta(`${t.user || ''} ${t.assistant || ''}`)
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 320),
    )
    .filter(Boolean)
    .join('\n');

  const prompt = `Bạn là hệ thống mô phỏng quản lý nghệ sĩ showbiz hiện đại thực tế.
THỜI GIAN: ${clockLabel}
KHU VỰC: ${regionMeta.label} (${regionMeta.shortLabel})
NGHỆ SĨ CHÍNH: ${mcName} (${mc.handle}) — Hạng danh tiếng hiện tại: ${leverage.tierLabel} (${formatCompactCountDot(leverage.followers)} Insta, ${formatCompactCountDot(leverage.monthlyListeners)} Spotify/tháng${leverage.bestChartRank ? `, BXH #${leverage.bestChartRank}` : ''})
QUẢN LÝ ĐẠI DIỆN: ${manager.name} (${manager.roleTitle})
DIỄN BIẾN TRUYỆN GẦN NHẤT:
${recentStory || '(Đang phát triển sự nghiệp giải trí/âm nhạc hiện đại)'}

Hãy tạo đúng 2 lời mời hợp đồng MỚI, trong đó phía nhãn hàng / nhà mốt / nghệ sĩ chủ động liên hệ với quản lý ${manager.name} trước, sau đó ${manager.name} báo lại cho ${mcName}.
${focusType !== 'all' ? `Ưu tiên loại đối tác: ${focusType}.` : 'Đa dạng loại đối tác giữa brand, fashion_house, artist_collab.'}
QUY TẮC BẮT BUỘC:
- Giá trị hợp đồng (totalValueUsd) PHẢI sát thực tế trong khung ${leverage.estimatedDealRangeLabel} theo mức nổi tiếng hiện tại (${leverage.tierLabel}), tuyệt đối KHÔNG thổi phồng vô lý.
- Đối tác phải khớp khu vực ${regionMeta.shortLabel} hoặc thương hiệu/nhà mốt quốc tế phù hợp, KHÔNG pha trộn sai khu vực.
- Trả về đúng JSON hợp lệ dạng mảng 2 phần tử, không markdown:
[
  {
    "partnerType": "brand" | "fashion_house" | "artist_collab",
    "partnerName": "Tên nhãn hàng / nhà mốt / nghệ sĩ",
    "partnerTier": "indie" | "mid_tier" | "major" | "luxury_global",
    "categoryLabel": "Ngành hàng hoặc dòng nhạc",
    "roleTitle": "Vai trò hợp tác cụ thể",
    "partnerOutreachNote": "1 câu mô tả cách đối tác liên hệ với quản lý trước",
    "managerBrief": "1-2 câu ${manager.name} báo lại cho ${mcName} kèm nhận định thực tế",
    "termsSummary": "Điều khoản thanh toán & phạm vi ngắn gọn",
    "totalValueUsd": 25000,
    "royaltyPct": 0,
    "deliverables": ["Hạng mục 1", "Hạng mục 2", "Hạng mục 3"]
  }
]`;

  try {
    const effectiveState = buildShowbizPhoneEffectiveState(state);
    const res = await callAiJsonOrTextDetailed(effectiveState, prompt, {
      systemPrompt:
        'Chỉ trả về JSON mảng hợp lệ gồm 2 lời mời hợp đồng showbiz sát thực tế đời thường/giải trí hiện đại. Tuyệt đối không dùng yếu tố tu tiên hay con số ảo phi lý.',
      maxTokens: 1100,
      logPrefix: '[ShowbizContracts]',
    });

    const rawText = String(res.text || '').trim();
    const fenced = rawText.match(/```(?:json)?\s*([\s\S]*?)```/i);
    const body = fenced ? fenced[1].trim() : rawText;
    const start = body.indexOf('[');
    const end = body.lastIndexOf(']');
    if (start >= 0 && end > start) {
      const parsed = JSON.parse(body.slice(start, end + 1)) as unknown[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        const now = Date.now();
        const existing = economy.contracts || [];
        const busyNames = new Set(
          existing
            .filter((c) => c.status === 'offer' || c.status === 'negotiating' || c.status === 'active')
            .map((c) => c.partnerName.toLowerCase()),
        );
        const added: ShowbizContractItem[] = [];

        parsed.slice(0, 2).forEach((rawItem, idx) => {
          if (!rawItem || typeof rawItem !== 'object') return;
          const r = rawItem as Record<string, unknown>;
          const partnerName = String(r.partnerName || '').trim().slice(0, 72);
          const roleTitle = String(r.roleTitle || '').trim().slice(0, 110);
          if (!partnerName || !roleTitle || busyNames.has(partnerName.toLowerCase())) {
            return;
          }
          if (isForeignCreatorForRegion(partnerName, region)) return;

          const partnerType: ShowbizContractPartnerType =
            r.partnerType === 'fashion_house' ||
            r.partnerType === 'artist_collab' ||
            r.partnerType === 'brand'
              ? r.partnerType
              : 'brand';

          let partnerTier: ShowbizContractPartnerTier =
            r.partnerTier === 'indie' ||
            r.partnerTier === 'mid_tier' ||
            r.partnerTier === 'major' ||
            r.partnerTier === 'luxury_global'
              ? r.partnerTier
              : leverage.allowedPartnerTiers[0] || 'mid_tier';
          if (!leverage.allowedPartnerTiers.includes(partnerTier)) {
            partnerTier =
              leverage.allowedPartnerTiers[leverage.allowedPartnerTiers.length - 1] ||
              'mid_tier';
          }

          // Strictly clamp AI value inside the realistic band for Main's current leverage
          const [bandMin, bandMax] = getRealisticValueBandUsd(
            leverage.tier,
            partnerType,
            partnerTier,
          );
          const rawVal = Number(r.totalValueUsd) || (bandMin + bandMax) / 2;
          const totalValueUsd = roundToRealisticAmount(
            Math.max(bandMin, Math.min(bandMax, rawVal)),
          );
          const upfrontUsd = roundToRealisticAmount(
            totalValueUsd * (partnerType === 'fashion_house' ? 0.4 : 0.35),
          );
          const rawDeliverables = Array.isArray(r.deliverables)
            ? r.deliverables
                .map((d) => String(d || '').trim().slice(0, 110))
                .filter(Boolean)
                .slice(0, 4)
            : [];
          const deliverables: ShowbizContractDeliverable[] = (
            rawDeliverables.length >= 2
              ? rawDeliverables
              : [
                  'Chốt concept & lịch trình sản xuất cùng đối tác',
                  'Hoàn thành buổi ghi hình / thu âm chính thức',
                  'Phát hành chiến dịch & đăng tải bài quảng bá',
                ]
          ).map((label, dIdx) => ({
            id: `del_ai_${now}_${idx}_${dIdx}`,
            label,
            done: false,
          }));

          const royaltyPct =
            typeof r.royaltyPct === 'number' &&
            Number.isFinite(r.royaltyPct) &&
            r.royaltyPct > 0
              ? Math.min(30, Number(r.royaltyPct.toFixed(1)))
              : partnerType === 'artist_collab'
                ? 15
                : undefined;

          const fameBoostFollowers = Math.round(
            (partnerTier === 'luxury_global'
              ? 25_000
              : partnerTier === 'major'
                ? 13_000
                : partnerTier === 'mid_tier'
                  ? 5_200
                  : 1_800) *
              (leverage.tier === 'global_icon'
                ? 3.0
                : leverage.tier === 'star'
                  ? 2.0
                  : leverage.tier === 'breakout'
                    ? 1.35
                    : 0.75),
          );

          busyNames.add(partnerName.toLowerCase());
          added.push({
            id: `sb_ctr_ai_${now}_${idx}`,
            partnerType,
            partnerName,
            partnerTier,
            partnerRegion: region,
            categoryLabel:
              String(r.categoryLabel || '').trim().slice(0, 56) ||
              getContractPartnerTypeLabel(partnerType),
            roleTitle,
            managerName: manager.name,
            managerRole: manager.roleTitle,
            partnerOutreachNote:
              String(r.partnerOutreachNote || '').trim().slice(0, 260) ||
              `Đại diện ${partnerName} vừa chủ động liên hệ với quản lý ${manager.name} để gửi đề xuất hợp tác.`,
            managerBrief:
              String(r.managerBrief || '').trim().slice(0, 340) ||
              `${manager.name} báo lại cho ${mcName}: "${partnerName} đề xuất ${roleTitle} ở mức ${formatUsd(totalValueUsd)} — sát với tầm ảnh hưởng hiện tại."`,
            termsSummary:
              String(r.termsSummary || '').trim().slice(0, 240) ||
              'Cọc 35–40% khi ký, thanh toán phần còn lại theo tiến độ bàn giao.',
            totalValueUsd,
            initialOfferUsd: totalValueUsd,
            upfrontUsd,
            paidUsd: 0,
            ...(royaltyPct ? { royaltyPct } : {}),
            account: leverage.companyFounded ? 'company' : 'personal',
            status: 'offer',
            progressPct: 0,
            durationTurns: partnerTier === 'luxury_global' ? 6 : 4,
            turnsElapsed: 0,
            negotiationRounds: 0,
            currentRound: 0,
            negotiationStatus: 'idle',
            latestOfferTerms: {
              totalValueUsd,
              upfrontUsd,
              ...(royaltyPct ? { royaltyPct } : {}),
              termsSummary:
                String(r.termsSummary || '').trim().slice(0, 240) ||
                'Cọc 35–40% khi ký, thanh toán phần còn lại theo tiến độ bàn giao.',
              updatedAt: now + idx * 5,
            },
            negotiationMessages: [],
            deliverables,
            fameBoostFollowers,
            fameBoostListeners: Math.round(
              fameBoostFollowers * (partnerType === 'artist_collab' ? 1.4 : 0.45),
            ),
            stockImpactPct:
              partnerTier === 'luxury_global'
                ? 6.2
                : partnerTier === 'major'
                  ? 4.2
                  : partnerTier === 'mid_tier'
                    ? 2.5
                    : 1.4,
            region,
            createdAt: now + idx * 5,
            updatedAt: now + idx * 5,
          });
        });

        if (added.length > 0) {
          return {
            ok: true,
            added,
            nextEconomy: {
              ...economy,
              managerProfile: manager,
              contracts: [...added, ...existing].slice(0, 60),
              lastContractsSyncAt: now,
              lastContractsSyncTurnCount: state.turns?.length || 0,
            },
            note: `${manager.name} vừa báo ${added.length} lời mời mới theo sát mạch truyện hiện tại.`,
          };
        }
      }
    }
  } catch {
    // Graceful fallback below
  }

  const fallback = generateInboundContractOffers(state, phone, economy, {
    count: 2,
    focusType,
  });
  return {
    ok: true,
    nextEconomy: fallback.nextEconomy,
    added: fallback.added,
    note: `${fallback.manager.name} vừa chuyển ${fallback.added.length} lời mời hợp tác sát thực tế thị trường.`,
  };
}

// ============================================================================
// 4. CONTRACT LIFECYCLE OPERATIONS (NEGOTIATE, SIGN, PROGRESS, COMPLETE, CANCEL)
// ============================================================================

export function negotiateShowbizContract(
  state: ArkState,
  phone: ShowbizPhoneState,
  economy: ShowbizEconomyState,
  contractId: string,
  customProposalNote?: string,
): {
  ok: true;
  nextEconomy: ShowbizEconomyState;
  contract: ShowbizContractItem;
  message: string;
} | { ok: false; error: string } {
  const list = economy.contracts || [];
  const idx = list.findIndex((c) => c.id === contractId);
  if (idx < 0) return { ok: false, error: 'Không tìm thấy hợp đồng.' };
  const target = list[idx];
  if (target.status !== 'offer' && target.status !== 'negotiating') {
    return { ok: false, error: 'Chỉ có thể đàm phán lời mời chưa ký.' };
  }
  const prevRound = Math.max(target.negotiationRounds || 0, target.currentRound || 0);
  if (prevRound >= 2) {
    return {
      ok: false,
      error: `${target.partnerName} đã chốt mức giá cuối cùng sau 2 vòng thương lượng.`,
    };
  }

  const leverage = evaluateContractMarketLeverage(state, phone, economy);
  const mc = getShowbizMcProfile(state);
  const now = Date.now();
  const h = stableHash(`${target.id}_neg_${prevRound}_${now}`);
  const nextRound = prevRound + 1;
  const trimmedNote = String(customProposalNote || '').trim().slice(0, 220);

  // Higher fame / completed deals improve negotiation lift
  const leverageBonus =
    leverage.tier === 'global_icon'
      ? 0.06
      : leverage.tier === 'star'
        ? 0.045
        : leverage.tier === 'breakout'
          ? 0.03
          : 0.015;
  const rawLiftPct =
    nextRound === 1
      ? 0.09 + ((h % 80) / 1000) + leverageBonus
      : 0.04 + ((h % 55) / 1000) + leverageBonus * 0.5;
  const nextTotal = roundToRealisticAmount(target.totalValueUsd * (1 + rawLiftPct));
  const deltaUsd = Math.max(0, nextTotal - target.totalValueUsd);
  const upfrontRatio = target.partnerType === 'fashion_house' ? 0.42 : 0.38;
  const nextUpfront = roundToRealisticAmount(nextTotal * upfrontRatio);
  const nextRoyalty =
    target.royaltyPct && target.partnerType === 'artist_collab'
      ? Math.min(30, Number((target.royaltyPct + 1.5).toFixed(1)))
      : target.royaltyPct;

  const updatedTermsSummary = [
    `Giá sau vòng ${nextRound}: ${formatUsd(nextTotal)}`,
    `cọc ${Math.round(upfrontRatio * 100)}% (${formatUsd(nextUpfront)}) khi ký`,
    nextRoyalty ? `chia ${nextRoyalty}% doanh thu streaming` : 'tất toán theo tiến độ bàn giao',
  ].join(', ') + '.';

  const latestOfferTerms: ShowbizContractOfferTerms = {
    totalValueUsd: nextTotal,
    upfrontUsd: nextUpfront,
    ...(nextRoyalty ? { royaltyPct: nextRoyalty } : {}),
    termsSummary: updatedTermsSummary,
    updatedAt: now,
  };

  const existingMsgs = Array.isArray(target.negotiationMessages)
    ? target.negotiationMessages
    : [];
  const outboundMsg: ShowbizContractNegotiationMessage = {
    id: `neg_${target.id}_r${nextRound}_out_${now}`,
    round: nextRound,
    sender: trimmedNote ? 'mc' : 'manager',
    senderName: trimmedNote ? mc.name : target.managerName,
    text: trimmedNote
      ? `[Vòng ${nextRound}] ${mc.name} trao đổi qua ${target.managerName}: "${trimmedNote}"`
      : `[Vòng ${nextRound}] ${target.managerName} gửi thư đề nghị nâng cát-xê cho ${mc.name} dựa trên sức hút (${leverage.tierLabel}) và độ phủ sóng hiện tại.`,
    createdAt: now,
  };
  const partnerReplyMsg: ShowbizContractNegotiationMessage = {
    id: `neg_${target.id}_r${nextRound}_in_${now + 1}`,
    round: nextRound,
    sender: 'partner',
    senderName: target.partnerName,
    text:
      nextRound >= 2
        ? `[Phản hồi vòng ${nextRound} · Giá chốt cuối] Phía ${target.partnerName} đồng ý nâng lên ${formatUsd(nextTotal)} (+${formatUsd(deltaUsd)}, cọc ${formatUsd(nextUpfront)}${nextRoyalty ? `, royalty ${nextRoyalty}%` : ''}). Đây là trần ngân sách cuối cùng của đối tác.`
        : `[Phản hồi vòng ${nextRound}] Phía ${target.partnerName} đồng ý điều chỉnh lên ${formatUsd(nextTotal)} (+${formatUsd(deltaUsd)}, cọc ${formatUsd(nextUpfront)}${nextRoyalty ? `, royalty ${nextRoyalty}%` : ''}). Vẫn còn dư địa thương lượng thêm 1 vòng cuối.`,
    proposedValueUsd: nextTotal,
    proposedUpfrontUsd: nextUpfront,
    ...(nextRoyalty ? { proposedRoyaltyPct: nextRoyalty } : {}),
    createdAt: now + 1,
  };
  const nextNegotiationMessages = [...existingMsgs, outboundMsg, partnerReplyMsg].slice(-20);

  const updated: ShowbizContractItem = {
    ...target,
    status: 'negotiating',
    totalValueUsd: nextTotal,
    upfrontUsd: nextUpfront,
    ...(nextRoyalty ? { royaltyPct: nextRoyalty } : {}),
    termsSummary: updatedTermsSummary,
    negotiationRounds: nextRound,
    currentRound: nextRound,
    negotiationStatus: nextRound >= 2 ? 'final_offer' : 'in_progress',
    latestOfferTerms,
    negotiationMessages: nextNegotiationMessages,
    updatedAt: now,
    managerBrief: `${target.managerName} cập nhật sau vòng đàm phán #${nextRound} cho ${mc.name}: "Phía ${target.partnerName} đồng ý nâng giá trị lên ${formatUsd(nextTotal)} (+${formatUsd(deltaUsd)}, cọc ${formatUsd(nextUpfront)})${nextRound >= 2 ? ' — đây là trần ngân sách cuối của họ rồi, nên chốt luôn.' : ', vẫn còn dư địa thương lượng nhẹ thêm 1 vòng nếu muốn.'}"`,
    lastProgressNote: `Đàm phán vòng ${nextRound}: nâng từ ${formatUsd(target.totalValueUsd)} → ${formatUsd(nextTotal)}`,
  };

  const nextContracts = [...list];
  nextContracts[idx] = updated;

  return {
    ok: true,
    contract: updated,
    nextEconomy: {
      ...economy,
      contracts: nextContracts,
    },
    message: `${target.managerName} thương lượng thành công với ${target.partnerName}: nâng giá lên ${formatUsd(nextTotal)} (+${formatUsd(deltaUsd)}).`,
  };
}

export function signShowbizContract(
  state: ArkState,
  phone: ShowbizPhoneState,
  economy: ShowbizEconomyState,
  contractId: string,
  accountOverride?: ShowbizBankAccountMode,
): {
  ok: true;
  nextEconomy: ShowbizEconomyState;
  nextCreatorStats?: ShowbizCreatorStats;
  contract: ShowbizContractItem;
  message: string;
} | { ok: false; error: string } {
  const list = economy.contracts || [];
  const idx = list.findIndex((c) => c.id === contractId);
  if (idx < 0) return { ok: false, error: 'Không tìm thấy hợp đồng.' };
  const target = list[idx];
  if (target.status !== 'offer' && target.status !== 'negotiating') {
    return { ok: false, error: 'Hợp đồng này không còn ở trạng thái chờ ký.' };
  }

  const now = Date.now();
  const chosenAccount: ShowbizBankAccountMode =
    accountOverride === 'company' && economy.companyFounded
      ? 'company'
      : accountOverride === 'personal'
        ? 'personal'
        : economy.companyFounded
          ? target.account
          : 'personal';

  const upfront = Math.min(target.totalValueUsd, Math.max(0, target.upfrontUsd));
  const curRound = Math.max(target.negotiationRounds || 0, target.currentRound || 0);
  const existingMsgs = Array.isArray(target.negotiationMessages)
    ? target.negotiationMessages
    : [];
  const signNoteMsg: ShowbizContractNegotiationMessage | null =
    curRound > 0 || existingMsgs.length > 0
      ? {
          id: `neg_${target.id}_signed_${now}`,
          round: curRound,
          sender: 'manager',
          senderName: target.managerName,
          text: `Đã chốt ký hợp đồng ở mức ${formatUsd(target.totalValueUsd)} (nhận cọc ${formatUsd(upfront)}).`,
          proposedValueUsd: target.totalValueUsd,
          proposedUpfrontUsd: upfront,
          ...(target.royaltyPct ? { proposedRoyaltyPct: target.royaltyPct } : {}),
          createdAt: now,
        }
      : null;
  const updated: ShowbizContractItem = {
    ...target,
    account: chosenAccount,
    status: 'active',
    currentRound: curRound,
    negotiationStatus: 'agreed',
    latestOfferTerms: target.latestOfferTerms || {
      totalValueUsd: target.totalValueUsd,
      upfrontUsd: upfront,
      ...(target.royaltyPct ? { royaltyPct: target.royaltyPct } : {}),
      termsSummary: target.termsSummary,
      updatedAt: now,
    },
    ...(signNoteMsg
      ? { negotiationMessages: [...existingMsgs, signNoteMsg].slice(-20) }
      : {}),
    paidUsd: upfront,
    signedAt: now,
    updatedAt: now,
    progressPct: Math.max(10, target.progressPct),
    lastProgressNote: `Đã ký hợp đồng qua ${target.managerName} · Nhận cọc ${formatUsd(upfront)}`,
  };

  const nextContracts = [...list];
  nextContracts[idx] = updated;

  const tx: ShowbizBankTransaction = {
    id: `sb_tx_ctr_sign_${target.id}_${now}`,
    account: chosenAccount,
    type: 'income',
    title: `Tạm ứng hợp đồng: ${target.partnerName}`,
    amountUsd: upfront,
    note: `${target.roleTitle} · Quản lý ${target.managerName}`,
    createdAt: now,
  };

  let nextEco: ShowbizEconomyState = {
    ...economy,
    personalBalanceUsd:
      chosenAccount === 'personal'
        ? Number((economy.personalBalanceUsd + upfront).toFixed(2))
        : economy.personalBalanceUsd,
    companyBalanceUsd:
      chosenAccount === 'company'
        ? Number((economy.companyBalanceUsd + upfront).toFixed(2))
        : economy.companyBalanceUsd,
    contracts: nextContracts,
    transactions: [tx, ...economy.transactions].slice(0, 120),
  };

  // Real-time brand stock impact on signing (40% of contract's total impact right away)
  if (nextEco.companyFounded) {
    const signImpact = (target.stockImpactPct / 100) * 0.45;
    nextEco = applyBrandStockEventImpact(
      nextEco,
      signImpact,
      `Ký hợp đồng ${target.partnerName} (${formatUsd(target.totalValueUsd)})`,
    );
  }

  // Immediate announcement fame bump (30% on signing, remaining 70% on completion)
  const curStats = phone.creatorStats;
  const signFollowers = Math.round(target.fameBoostFollowers * 0.3);
  const signListeners = Math.round(target.fameBoostListeners * 0.3);
  const nextCreatorStats: ShowbizCreatorStats | undefined = curStats
    ? {
        ...curStats,
        instaFollowers: curStats.instaFollowers + signFollowers,
        instaDelta: (curStats.instaDelta || 0) + signFollowers,
        spotifyMonthlyListeners:
          (curStats.spotifyMonthlyListeners || 0) + signListeners,
        lastSyncedAt: now,
      }
    : undefined;

  return {
    ok: true,
    nextEconomy: nextEco,
    nextCreatorStats,
    contract: updated,
    message: `Đã ký với ${target.partnerName} (${formatUsd(target.totalValueUsd)}) · Nhận cọc ${formatUsd(upfront)} vào TK ${chosenAccount === 'company' ? 'Công ty' : 'Cá nhân'}.`,
  };
}

export function declineShowbizContract(
  economy: ShowbizEconomyState,
  contractId: string,
): { ok: true; nextEconomy: ShowbizEconomyState } | { ok: false; error: string } {
  const list = economy.contracts || [];
  const idx = list.findIndex((c) => c.id === contractId);
  if (idx < 0) return { ok: false, error: 'Không tìm thấy lời mời.' };
  const target = list[idx];
  const now = Date.now();
  const nextContracts = [...list];
  nextContracts[idx] = {
    ...target,
    status: 'declined',
    negotiationStatus: 'declined',
    updatedAt: now,
    lastProgressNote: `${target.managerName} đã gửi thư từ chối lịch sự tới ${target.partnerName}.`,
  };
  return {
    ok: true,
    nextEconomy: {
      ...economy,
      contracts: nextContracts,
    },
  };
}

export function completeContractDeliverable(
  phone: ShowbizPhoneState,
  economy: ShowbizEconomyState,
  contractId: string,
  deliverableId: string,
): {
  ok: true;
  nextEconomy: ShowbizEconomyState;
  nextCreatorStats?: ShowbizCreatorStats;
  contract: ShowbizContractItem;
  completedContract: boolean;
  payoutUsd: number;
  deliverableLabel: string;
  durationMinutes: number;
} | { ok: false; error: string } {
  const list = economy.contracts || [];
  const idx = list.findIndex((c) => c.id === contractId);
  if (idx < 0) return { ok: false, error: 'Không tìm thấy hợp đồng.' };
  const target = list[idx];
  if (target.status !== 'active') {
    return { ok: false, error: 'Hợp đồng không ở trạng thái đang hiệu lực.' };
  }

  const now = Date.now();
  const nextDeliverables = target.deliverables.map((d) =>
    d.id === deliverableId && !d.done ? { ...d, done: true, completedAt: now } : d,
  );
  const doneCount = nextDeliverables.filter((d) => d.done).length;
  const totalCount = Math.max(1, nextDeliverables.length);
  const allDone = doneCount >= totalCount;
  const nextProgress = allDone
    ? 100
    : Math.min(95, Math.max(target.progressPct, Math.round((doneCount / totalCount) * 100)));

  const remainingTotal = Math.max(0, target.totalValueUsd - target.paidUsd);
  const milestonePayout = allDone
    ? Number(remainingTotal.toFixed(2))
    : Number(
        Math.min(
          remainingTotal,
          Math.max(0, ((target.totalValueUsd - target.upfrontUsd) / totalCount)),
        ).toFixed(2),
      );
  const nextPaid = Number(
    Math.min(target.totalValueUsd, target.paidUsd + milestonePayout).toFixed(2),
  );
  const doneItem = target.deliverables.find((d) => d.id === deliverableId);

  const updated: ShowbizContractItem = {
    ...target,
    deliverables: nextDeliverables,
    progressPct: nextProgress,
    paidUsd: nextPaid,
    status: allDone ? 'completed' : 'active',
    ...(allDone ? { completedAt: now } : {}),
    updatedAt: now,
    lastProgressNote: allDone
      ? `Hoàn tất toàn bộ hợp đồng · Tất toán ${formatUsd(milestonePayout)}`
      : `Xong hạng mục "${doneItem?.label || ''}" · Giải ngân ${formatUsd(milestonePayout)}`,
  };

  const nextContracts = [...list];
  nextContracts[idx] = updated;

  const nextTransactions = [...economy.transactions];
  if (milestonePayout > 0) {
    nextTransactions.unshift({
      id: `sb_tx_ctr_ms_${target.id}_${now}`,
      account: target.account,
      type: 'income',
      title: allDone
        ? `Tất toán hợp đồng: ${target.partnerName}`
        : `Giải ngân tiến độ: ${target.partnerName}`,
      amountUsd: milestonePayout,
      note: updated.lastProgressNote,
      createdAt: now,
    });
  }

  const nextTotalDisbursed = Math.max(
    economy.totalDisbursedUsd || 0,
    nextContracts.reduce((sum, c) => sum + (c.paidUsd || 0), 0),
  );

  let nextEco: ShowbizEconomyState = {
    ...economy,
    personalBalanceUsd:
      target.account === 'personal'
        ? Number((economy.personalBalanceUsd + milestonePayout).toFixed(2))
        : economy.personalBalanceUsd,
    companyBalanceUsd:
      target.account === 'company'
        ? Number((economy.companyBalanceUsd + milestonePayout).toFixed(2))
        : economy.companyBalanceUsd,
    contracts: nextContracts,
    totalDisbursedUsd: Number(nextTotalDisbursed.toFixed(2)),
    transactions: nextTransactions.slice(0, 120),
  };

  if (nextEco.companyFounded) {
    const impact = allDone
      ? (target.stockImpactPct / 100) * 0.75
      : (target.stockImpactPct / 100) * 0.22;
    nextEco = applyBrandStockEventImpact(
      nextEco,
      impact,
      allDone
        ? `Hoàn tất hợp đồng ${target.partnerName} (+${formatUsd(target.totalValueUsd)})`
        : `Đạt tiến độ ${nextProgress}% hợp đồng ${target.partnerName}`,
    );
  }

  let nextCreatorStats: ShowbizCreatorStats | undefined;
  if (allDone && phone.creatorStats) {
    const finalFollowers = Math.round(target.fameBoostFollowers * 0.7);
    const finalListeners = Math.round(target.fameBoostListeners * 0.7);
    nextCreatorStats = {
      ...phone.creatorStats,
      instaFollowers: phone.creatorStats.instaFollowers + finalFollowers,
      instaDelta: (phone.creatorStats.instaDelta || 0) + finalFollowers,
      spotifyMonthlyListeners:
        (phone.creatorStats.spotifyMonthlyListeners || 0) + finalListeners,
      lastSyncedAt: now,
    };
  }

  const deliverableLabel = doneItem?.label || 'Hạng mục hợp đồng';
  const durationMinutes =
    doneItem?.durationMinutes ||
    estimateDeliverableDurationMinutes(deliverableLabel, target.partnerType);

  return {
    ok: true,
    nextEconomy: nextEco,
    nextCreatorStats,
    contract: updated,
    completedContract: allDone,
    payoutUsd: milestonePayout,
    deliverableLabel,
    durationMinutes,
  };
}

export function cancelShowbizContract(
  economy: ShowbizEconomyState,
  contractId: string,
): { ok: true; nextEconomy: ShowbizEconomyState; contract: ShowbizContractItem } | { ok: false; error: string } {
  const list = economy.contracts || [];
  const idx = list.findIndex((c) => c.id === contractId);
  if (idx < 0) return { ok: false, error: 'Không tìm thấy hợp đồng.' };
  const target = list[idx];
  if (target.status !== 'active') {
    return { ok: false, error: 'Chỉ có thể chấm dứt hợp đồng đang hiệu lực.' };
  }
  const now = Date.now();
  const updated: ShowbizContractItem = {
    ...target,
    status: 'cancelled',
    updatedAt: now,
    lastProgressNote: `Đã chấm dứt hợp đồng sớm qua ${target.managerName} (đã nhận ${formatUsd(target.paidUsd)}).`,
  };
  const nextContracts = [...list];
  nextContracts[idx] = updated;

  let nextEco: ShowbizEconomyState = {
    ...economy,
    contracts: nextContracts,
  };
  if (nextEco.companyFounded) {
    nextEco = applyBrandStockEventImpact(
      nextEco,
      -Math.max(0.015, (target.stockImpactPct / 100) * 0.55),
      `Chấm dứt sớm hợp đồng với ${target.partnerName}`,
    );
  }
  return {
    ok: true,
    nextEconomy: nextEco,
    contract: updated,
  };
}

export function createCustomShowbizContract(
  state: ArkState,
  phone: ShowbizPhoneState,
  economy: ShowbizEconomyState,
  input: {
    partnerType: ShowbizContractPartnerType;
    partnerName: string;
    partnerTier: ShowbizContractPartnerTier;
    roleTitle: string;
    totalValueUsd: number;
    termsSummary?: string;
    signImmediately?: boolean;
    account?: ShowbizBankAccountMode;
  },
): {
  ok: true;
  nextEconomy: ShowbizEconomyState;
  nextCreatorStats?: ShowbizCreatorStats;
  contract: ShowbizContractItem;
} | { ok: false; error: string } {
  const partnerName = input.partnerName.trim().slice(0, 72);
  const roleTitle = input.roleTitle.trim().slice(0, 110);
  const totalValueUsd = Number(input.totalValueUsd);
  if (!partnerName || !roleTitle) {
    return { ok: false, error: 'Hãy nhập tên đối tác và vai trò/hạng mục hợp tác.' };
  }
  if (!Number.isFinite(totalValueUsd) || totalValueUsd <= 0) {
    return { ok: false, error: 'Giá trị hợp đồng phải lớn hơn $0.' };
  }

  const now = Date.now();
  const region = resolveShowbizRegion(state, phone);
  const manager = resolveShowbizManagerProfile(state, phone, economy);
  const mc = getShowbizMcProfile(state);
  const upfrontUsd = roundToRealisticAmount(totalValueUsd * 0.35);

  const contract: ShowbizContractItem = {
    id: `sb_ctr_custom_${now}`,
    partnerType: input.partnerType,
    partnerName,
    partnerTier: input.partnerTier,
    partnerRegion: region,
    categoryLabel: getContractPartnerTypeLabel(input.partnerType),
    roleTitle,
    managerName: manager.name,
    managerRole: manager.roleTitle,
    partnerOutreachNote: `Phía ${partnerName} đã trao đổi trực tiếp qua ${manager.name} theo diễn biến truyện.`,
    managerBrief: `${manager.name} xác nhận hồ sơ hợp đồng ${roleTitle} cùng ${partnerName} cho ${mc.name} với tổng giá trị ${formatUsd(totalValueUsd)}.`,
    termsSummary:
      input.termsSummary?.trim().slice(0, 220) ||
      'Cọc 35% khi ký, thanh toán phần còn lại theo tiến độ hoàn thành.',
    totalValueUsd: Number(totalValueUsd.toFixed(2)),
    initialOfferUsd: Number(totalValueUsd.toFixed(2)),
    upfrontUsd,
    paidUsd: 0,
    account:
      input.account === 'company' && economy.companyFounded
        ? 'company'
        : 'personal',
    status: 'offer',
    progressPct: 0,
    durationTurns: 4,
    turnsElapsed: 0,
    negotiationRounds: 0,
    currentRound: 0,
    negotiationStatus: 'idle',
    latestOfferTerms: {
      totalValueUsd: Number(totalValueUsd.toFixed(2)),
      upfrontUsd,
      termsSummary:
        input.termsSummary?.trim().slice(0, 220) ||
        'Cọc 35% khi ký, thanh toán phần còn lại theo tiến độ hoàn thành.',
      updatedAt: now,
    },
    negotiationMessages: [],
    deliverables: [
      { id: `del_c_${now}_0`, label: 'Chốt lịch trình & ký kết chính thức', done: false },
      { id: `del_c_${now}_1`, label: 'Thực hiện nội dung / sản xuất chiến dịch', done: false },
      { id: `del_c_${now}_2`, label: 'Công bố & nghiệm thu thanh toán cuối', done: false },
    ],
    fameBoostFollowers: Math.max(1500, Math.round(totalValueUsd * 0.08)),
    fameBoostListeners: Math.max(800, Math.round(totalValueUsd * 0.05)),
    stockImpactPct:
      input.partnerTier === 'luxury_global'
        ? 6.0
        : input.partnerTier === 'major'
          ? 4.0
          : input.partnerTier === 'mid_tier'
            ? 2.4
            : 1.4,
    region,
    createdAt: now,
    updatedAt: now,
  };

  const withAdded: ShowbizEconomyState = {
    ...economy,
    managerProfile: manager,
    contracts: [contract, ...(economy.contracts || [])].slice(0, 60),
  };

  if (input.signImmediately) {
    const signed = signShowbizContract(
      state,
      phone,
      withAdded,
      contract.id,
      input.account,
    );
    if (signed.ok) {
      return {
        ok: true,
        nextEconomy: signed.nextEconomy,
        nextCreatorStats: signed.nextCreatorStats,
        contract: signed.contract,
      };
    }
  }

  return {
    ok: true,
    nextEconomy: withAdded,
    contract,
  };
}

// ============================================================================
// 5. UNREAD BADGE & REAL-TIME TURN/FAME SYNC FOR CONTRACTS & BRAND STOCK
// ============================================================================

export function countUnreadContractOffers(
  economy?: Pick<ShowbizEconomyState, 'contracts' | 'lastContractsViewedAt'> | null,
): number {
  if (!economy || !Array.isArray(economy.contracts)) return 0;
  const viewedAt =
    typeof economy.lastContractsViewedAt === 'number' &&
    Number.isFinite(economy.lastContractsViewedAt)
      ? economy.lastContractsViewedAt
      : 0;
  let count = 0;
  for (const c of economy.contracts) {
    if (
      (c.status === 'offer' || c.status === 'negotiating') &&
      (c.createdAt || 0) > viewedAt
    ) {
      count += 1;
    }
  }
  return count;
}

export function markContractOffersViewed(
  economy: ShowbizEconomyState,
  viewedAt = Date.now(),
): ShowbizEconomyState {
  const latestOfferTs = (economy.contracts || []).reduce((maxTs, c) => {
    if (c.status === 'offer' || c.status === 'negotiating') {
      return Math.max(maxTs, c.createdAt || 0);
    }
    return maxTs;
  }, 0);
  const nextViewedAt = Math.max(viewedAt, latestOfferTs, economy.lastContractsViewedAt || 0);
  if (economy.lastContractsViewedAt === nextViewedAt) {
    return economy;
  }
  return {
    ...economy,
    lastContractsViewedAt: nextViewedAt,
  };
}

export function syncContractsAndBrandStockWithStory(
  state: ArkState,
  phone: ShowbizPhoneState,
): {
  changed: boolean;
  nextEconomy: ShowbizEconomyState;
  nextCreatorStats?: ShowbizCreatorStats;
  events: string[];
  newlyAddedOffers: ShowbizContractItem[];
  triggerReason?: string;
} {
  const baseEco = ensureShowbizEconomyState(state, phone);
  const currentTurns = state.turns?.length || 0;
  const now = Date.now();
  const events: string[] = [];
  const newlyAddedOffers: ShowbizContractItem[] = [];
  let triggerReason: string | undefined;

  let workingEco: ShowbizEconomyState = baseEco;
  let workingStats: ShowbizCreatorStats | undefined = phone.creatorStats;
  let changed = false;

  // Detect newly founded company compared to persisted phone.economy
  if (
    Boolean(workingEco.companyFounded) !== Boolean(phone.economy?.companyFounded) ||
    !phone.economy
  ) {
    changed = true;
    if (workingEco.companyFounded && !phone.economy?.companyFounded) {
      events.push(
        `Phát hiện thành lập công ty ${workingEco.companyName} — mở niêm yết ${workingEco.companyTicker || 'IPO'} ở mức ${formatUsd(workingEco.companyInitialSharePriceUsd || 3.5)}.`,
      );
    }
  }

  // 1. Resolve / update unpinned manager profile flexibly from story & contacts
  const resolvedManager = resolveShowbizManagerProfile(state, phone, workingEco);
  if (
    !workingEco.managerProfile ||
    (!workingEco.managerProfile.pinnedByUser &&
      (workingEco.managerProfile.name !== resolvedManager.name ||
        workingEco.managerProfile.source !== resolvedManager.source))
  ) {
    workingEco = {
      ...workingEco,
      managerProfile: resolvedManager,
    };
    changed = true;
  }

  // 2. First-time initialization of Contracts inbox (2 realistic offers relayed via manager)
  const hadContractsArray = Array.isArray(workingEco.contracts);
  if (!hadContractsArray) {
    const seeded = generateInboundContractOffers(state, phone, workingEco, {
      count: 2,
      salt: `init_${state.player?.name || 'main'}`,
    });
    workingEco = seeded.nextEconomy;
    changed = true;
  }

  // 3. Turn-by-turn real-time market sync (KHÔNG tự động hoàn tất ngầm đầu việc hợp đồng — để người chơi tự bấm [Hoàn thành] đẩy ra chính văn!)
  const prevSyncedTurns =
    typeof workingEco.lastContractsSyncTurnCount === 'number'
      ? workingEco.lastContractsSyncTurnCount
      : currentTurns;
  const turnDelta = Math.max(0, currentTurns - prevSyncedTurns);

  if (turnDelta > 0) {
    changed = true;
    workingEco = {
      ...workingEco,
      lastContractsSyncAt: now,
      lastContractsSyncTurnCount: currentTurns,
    };

    // Refresh brand stock & market prices dynamically per turn
    workingEco = refreshShowbizChartsAndMarket(
      state,
      {
        ...phone,
        economy: workingEco,
        ...(workingStats ? { creatorStats: workingStats } : {}),
      },
      'market',
    );
  } else if (workingEco.lastContractsSyncTurnCount === undefined) {
    workingEco = {
      ...workingEco,
      lastContractsSyncAt: now,
      lastContractsSyncTurnCount: currentTurns,
    };
    changed = true;
  }

  // 3B. Đồng bộ Thư mời Sự kiện & Lễ hội theo đúng tháng/mùa trên Story Clock
  const eventSync = syncShowbizEventInvitationsWithClock(state, phone, workingEco);
  if (eventSync.changed) {
    workingEco = eventSync.nextEconomy;
    changed = true;
    for (const ev of eventSync.added) {
      events.push(`Thư mời sự kiện mới: ${ev.name} (${ev.eventDateLabel}).`);
    }
  }

  // 4. Giãn nhịp lời mời hợp đồng & nghệ sĩ lớn theo đồng hồ trong game (storyClock) + độ nổi tiếng thực tế
  // Chừa khoảng nghỉ cho Main sinh hoạt đời thường, thu âm Studio & đi cốt truyện thay vì spam liên tục mỗi lượt/mỗi ngày.
  const phoneForLeverage: ShowbizPhoneState = {
    ...phone,
    economy: workingEco,
    ...(workingStats ? { creatorStats: workingStats } : {}),
  };
  const leverage = evaluateContractMarketLeverage(
    state,
    phoneForLeverage,
    workingEco,
  );
  const nowClockMinutes = clockToEpochMinutes(
    normalizeStoryClock(state.memory?.storyClock),
  );
  const prevReach = workingEco.lastContractTriggerReach;
  const prevBestRank = workingEco.lastContractTriggerBestRank;
  const openOffersCount = (workingEco.contracts || []).filter(
    (c) => c.status === 'offer' || c.status === 'negotiating',
  ).length;
  const activeContractsCount = (workingEco.contracts || []).filter(
    (c) => c.status === 'active',
  ).length;

  const lastOfferClockMin = workingEco.lastAutoOfferClockMinutes;
  const lastOfferTurn = workingEco.lastAutoOfferTurnCount ?? 0;
  const turnsSinceLastOffer = Math.max(0, currentTurns - lastOfferTurn);
  const inGameHoursSinceLastOffer =
    typeof lastOfferClockMin === 'number' && Number.isFinite(lastOfferClockMin)
      ? Math.max(0, (nowClockMinutes - lastOfferClockMin) / 60)
      : 999;

  // Cooldown tăng dần theo độ nổi tiếng (nghệ sĩ mới càng thưa hơn, sao lớn vẫn giãn tối thiểu 30–36h in-game)
  const minNormalCooldownHours =
    leverage.tier === 'global_icon'
      ? 30
      : leverage.tier === 'star'
        ? 36
        : leverage.tier === 'breakout'
          ? 42
          : 54;
  const minNormalCooldownTurns =
    leverage.tier === 'global_icon' || leverage.tier === 'star' ? 4 : 5;
  const maxAutoOpenOffers = leverage.tier === 'global_icon' ? 3 : 2;

  const isRestingWindow =
    typeof workingEco.restModeUntilClockMinutes === 'number' &&
    nowClockMinutes < workingEco.restModeUntilClockMinutes;
  const isBusyWithActiveContracts =
    activeContractsCount >= 2 && openOffersCount >= 1;

  const hasBaseline = typeof prevReach === 'number';
  const reachSpiked =
    hasBaseline &&
    leverage.effectiveReach >= Math.round((prevReach || 0) * 1.45 + 12_000);
  const rankEnteredOrClimbed =
    hasBaseline &&
    leverage.bestChartRank !== null &&
    (prevBestRank === undefined ||
      prevBestRank === null ||
      leverage.bestChartRank <= prevBestRank - 12 ||
      (leverage.bestChartRank <= 10 && (prevBestRank || 999) > 10) ||
      (leverage.bestChartRank <= 25 && (prevBestRank || 999) > 25));

  const majorMilestoneReady =
    (reachSpiked || rankEnteredOrClimbed) &&
    inGameHoursSinceLastOffer >= 24 &&
    turnsSinceLastOffer >= 2;
  const periodicPacedOffer =
    turnDelta > 0 &&
    openOffersCount === 0 &&
    activeContractsCount < 2 &&
    inGameHoursSinceLastOffer >= minNormalCooldownHours &&
    turnsSinceLastOffer >= minNormalCooldownTurns;

  // Giới hạn nhịp lời mời hợp tác với nghệ sĩ lớn (artist_collab / luxury_global): tối thiểu 96h (4 ngày in-game)
  const lastBigArtistClockMin = workingEco.lastBigArtistOfferClockMinutes;
  const hoursSinceBigArtist =
    typeof lastBigArtistClockMin === 'number' && Number.isFinite(lastBigArtistClockMin)
      ? Math.max(0, (nowClockMinutes - lastBigArtistClockMin) / 60)
      : 999;
  const recentBigWindow = (workingEco.bigArtistOffersWindowClockMinutes || []).filter(
    (ts) => nowClockMinutes - ts <= 7 * 24 * 60 && nowClockMinutes >= ts,
  );
  const maxBigArtistsPerWeek = leverage.tier === 'global_icon' ? 2 : 1;
  const canOfferBigArtistCollab =
    hoursSinceBigArtist >= 96 &&
    recentBigWindow.length < maxBigArtistsPerWeek &&
    (leverage.tier !== 'rookie' ||
      (leverage.bestChartRank !== null && leverage.bestChartRank <= 50));

  if (
    hadContractsArray &&
    !isRestingWindow &&
    !isBusyWithActiveContracts &&
    openOffersCount < maxAutoOpenOffers &&
    (majorMilestoneReady || periodicPacedOffer)
  ) {
    let focusType: ShowbizContractPartnerType | 'all' = 'brand';
    if (rankEnteredOrClimbed) {
      if (canOfferBigArtistCollab && (leverage.bestChartRank || 99) <= 25) {
        focusType = 'artist_collab';
      } else {
        focusType =
          (leverage.bestChartRank || 99) <= 20 ? 'fashion_house' : 'brand';
      }
      triggerReason = `BXH bứt phá #${leverage.bestChartRank}`;
    } else if (reachSpiked) {
      focusType =
        leverage.tier === 'star' || leverage.tier === 'global_icon'
          ? 'fashion_house'
          : 'brand';
      triggerReason = `Độ phủ sóng tăng mạnh (${leverage.tierLabel})`;
    } else {
      focusType =
        canOfferBigArtistCollab && currentTurns % 3 === 0
          ? 'artist_collab'
          : currentTurns % 2 === 0
            ? 'brand'
            : 'fashion_house';
      triggerReason = 'Lời mời định kỳ theo nhịp hoạt động';
    }

    const inbound = generateInboundContractOffers(
      state,
      phoneForLeverage,
      workingEco,
      {
        count: 1,
        focusType,
        salt: `auto_${currentTurns}_${leverage.bestChartRank || 0}_${Math.round(leverage.effectiveReach / 1000)}`,
      },
    );
    const addedItem = inbound.added[0];
    const isBigArtistOffer = Boolean(
      addedItem &&
        (addedItem.partnerType === 'artist_collab' ||
          addedItem.partnerTier === 'luxury_global'),
    );
    workingEco = {
      ...inbound.nextEconomy,
      lastContractTriggerReach: leverage.effectiveReach,
      ...(leverage.bestChartRank !== null
        ? { lastContractTriggerBestRank: leverage.bestChartRank }
        : {}),
      lastAutoOfferTurnCount: currentTurns,
      lastAutoOfferClockMinutes: nowClockMinutes,
      ...(isBigArtistOffer
        ? {
            lastBigArtistOfferClockMinutes: nowClockMinutes,
            bigArtistOffersWindowClockMinutes: [...recentBigWindow, nowClockMinutes].slice(-8),
          }
        : {}),
    };
    changed = true;
    if (addedItem) {
      newlyAddedOffers.push(...inbound.added);
      events.push(
        `${inbound.manager.name} báo lời mời mới từ ${addedItem.partnerName}${triggerReason ? ` (${triggerReason})` : ''}.`,
      );
    }
  } else if (
    !hasBaseline ||
    (leverage.bestChartRank !== null &&
      prevBestRank === undefined)
  ) {
    workingEco = {
      ...workingEco,
      lastContractTriggerReach: leverage.effectiveReach,
      ...(leverage.bestChartRank !== null
        ? { lastContractTriggerBestRank: leverage.bestChartRank }
        : {}),
    };
    changed = true;
  }

  return {
    changed,
    nextEconomy: workingEco,
    ...(workingStats && workingStats !== phone.creatorStats
      ? { nextCreatorStats: workingStats }
      : {}),
    events,
    newlyAddedOffers,
    triggerReason,
  };
}

export function estimateDeliverableDurationMinutes(
  label: string,
  partnerType: ShowbizContractPartnerType,
): number {
  const low = (label || '').toLowerCase();
  if (/(lưu\s*diễn|tour|chiến\s*dịch\s*toàn\s*cầu|chuỗi\s*sự\s*kiện|tuần\s*lễ)/i.test(low)) {
    return 4320; // 3 ngày
  }
  if (/(quay\s*tvc|quay\s*mv|video\s*chiến\s*dịch|quay\s*video|thu\s*âm|phòng\s*thu|prod|mastering|thu\s*hình)/i.test(low)) {
    return 1440; // 1 ngày (24 tiếng)
  }
  if (/(biểu\s*diễn|sân\s*khấu|showcase|concert|mini\s*show|festival)/i.test(low)) {
    return 480; // 8 tiếng (tổng duyệt + diễn)
  }
  if (/(chụp|lookbook|ảnh|tạp\s*chí|họp\s*báo|fitting|thử\s*đồ|phỏng\s*vấn|ra\s*mắt|thảm\s*đỏ)/i.test(low)) {
    return 300; // 5 tiếng (1 buổi)
  }
  if (/(đăng\s*bài|story|mxh|reel|tiktok|teaser)/i.test(low)) {
    return 120; // 2 tiếng
  }
  return partnerType === 'artist_collab' ? 1440 : 300;
}

export function formatDurationMinutesVi(minutes: number): string {
  const m = Math.max(30, Math.round(minutes));
  if (m >= 1440) {
    const days = Math.round((m / 1440) * 10) / 10;
    return `${days} ngày`;
  }
  const hrs = Math.round((m / 60) * 10) / 10;
  return `${hrs} tiếng`;
}

export function buildDeliverableStoryPrompt(
  contract: ShowbizContractItem,
  deliverableLabel: string,
  mcName: string,
  durationMinutes: number,
  updatedClockLabel: string,
  completedContract: boolean,
  payoutUsd: number,
): string {
  const typeLabel = getContractPartnerTypeLabel(contract.partnerType);
  const durLabel = formatDurationMinutesVi(durationMinutes);
  const clockNote = updatedClockLabel
    ? ` (thời gian trôi qua khoảng ${durLabel}, đồng hồ hiện tại đã cập nhật sang ${updatedClockLabel})`
    : ` (thời gian trôi qua khoảng ${durLabel})`;
  const completionPart = completedContract
    ? ` Đây là hạng mục cuối cùng hoàn tất 100% hợp đồng với ${contract.partnerName}, phía đối tác đã tất toán phần cát-xê còn lại ${formatUsd(payoutUsd)} (tổng giá trị ${formatUsd(contract.totalValueUsd)}) kèm hiệu ứng truyền thông bùng nổ.`
    : ` Tiến độ hợp đồng đạt ${contract.progressPct}%${payoutUsd > 0 ? `, giải ngân theo mốc ${formatUsd(payoutUsd)}` : ''}.`;

  return `[Lịch trình Hợp đồng — Thực hiện trực tiếp trong chính văn]\n${mcName} cùng quản lý ${contract.managerName} bước vào thực hiện hạng mục "${deliverableLabel}" thuộc hợp đồng ${typeLabel.toLowerCase()} "${contract.roleTitle}" với ${contract.partnerName}${clockNote}.${completionPart}\nHãy viết tiếp cảnh thực tế ${mcName} trực tiếp làm việc, tương tác tự nhiên với ê-kíp / đối tác / nghệ sĩ liên quan (không tóm tắt qua loa), giữ đúng mốc thời gian mới và nhịp mạch truyện hiện tại.`;
}

// ============================================================================
// MAJOR SHOWBIZ EVENTS & FESTIVALS (CALENDAR-ACCURATE INVITATIONS)
// ============================================================================

interface ShowbizEventTemplate {
  eventKey: string;
  name: string;
  category: ShowbizEventCategory;
  city: string;
  venue: string;
  /** Tháng sự kiện diễn ra (1..12) */
  eventMonth: number;
  /** Tháng mở gửi thư mời (trước 2-4 tuần) */
  inviteMonths: number[];
  eventDateLabel: string;
  invitedBy: string;
  dressCodeOrRole: string;
  minReach: number;
  requiresFashionOrHighFame?: boolean;
  fameBoostFollowers: number;
  fameBoostListeners: number;
  appearanceFeeUsd?: number;
  celebrityPool: string[];
}

export const SHOWBIZ_MAJOR_EVENTS_CATALOG: ShowbizEventTemplate[] = [
  {
    eventKey: 'grammy_awards',
    name: 'Lễ trao giải Grammy Awards',
    category: 'awards_show',
    city: 'Los Angeles',
    venue: 'Crypto.com Arena, Los Angeles',
    eventMonth: 2,
    inviteMonths: [1, 2],
    eventDateLabel: 'Đầu tháng 2 · Los Angeles',
    invitedBy: 'Recording Academy (Viện Hàn lâm Thu âm)',
    dressCodeOrRole: 'Khách mời Thảm đỏ & Khán đài Nghệ sĩ VIP',
    minReach: 180_000,
    fameBoostFollowers: 48_000,
    fameBoostListeners: 95_000,
    celebrityPool: ['The Weeknd', 'Billie Eilish', 'Kendrick Lamar', 'SZA', 'Taylor Swift', 'Bruno Mars', 'Sabrina Carpenter'],
  },
  {
    eventKey: 'nyfw_winter',
    name: 'New York Fashion Week (Thu–Đông)',
    category: 'fashion_week',
    city: 'New York',
    venue: 'Spring Studios & SoHo Runway, New York',
    eventMonth: 2,
    inviteMonths: [1, 2],
    eventDateLabel: 'Giữa tháng 2 · New York',
    invitedBy: 'CFDA & Nhà mốt đối tác',
    dressCodeOrRole: 'Hàng ghế đầu (Front Row VIP)',
    minReach: 90_000,
    fameBoostFollowers: 26_000,
    fameBoostListeners: 24_000,
    appearanceFeeUsd: 25_000,
    celebrityPool: ['A$AP Rocky', 'Rihanna', 'Jennie', 'Kendall Jenner', 'Timothée Chalamet', 'Hailey Bieber'],
  },
  {
    eventKey: 'milan_paris_fw_spring',
    name: 'Paris & Milan Fashion Week',
    category: 'fashion_week',
    city: 'Paris',
    venue: 'Grand Palais & Palais de Tokyo, Paris',
    eventMonth: 3,
    inviteMonths: [2, 3],
    eventDateLabel: 'Cuối tháng 2 – Đầu tháng 3 · Milan & Paris',
    invitedBy: 'Fédération de la Haute Couture / Nhà mốt tài trợ',
    dressCodeOrRole: 'Khách mời VIP Front Row · Đại diện khách mời nhà mốt',
    minReach: 150_000,
    requiresFashionOrHighFame: true,
    fameBoostFollowers: 42_000,
    fameBoostListeners: 35_000,
    appearanceFeeUsd: 45_000,
    celebrityPool: ['Lisa', 'Rosé', 'G-Dragon', 'Zendaya', 'Pharrell Williams', 'Travis Scott', 'Jisoo'],
  },
  {
    eventKey: 'coachella_festival',
    name: 'Coachella Valley Music & Arts Festival',
    category: 'music_festival',
    city: 'Indio, California',
    venue: 'Empire Polo Club, Indio (California)',
    eventMonth: 4,
    inviteMonths: [3, 4],
    eventDateLabel: 'Giữa tháng 4 · California',
    invitedBy: 'Goldenvoice / Coachella Booking',
    dressCodeOrRole: 'Nghệ sĩ Khách mời Sân khấu & VIP Artist Compound',
    minReach: 120_000,
    fameBoostFollowers: 52_000,
    fameBoostListeners: 120_000,
    appearanceFeeUsd: 65_000,
    celebrityPool: ['Tyler, The Creator', 'Frank Ocean', 'Lana Del Rey', 'Doja Cat', 'Bad Bunny', 'Jennie', 'Billie Eilish'],
  },
  {
    eventKey: 'met_gala',
    name: 'Met Gala (Costume Institute Benefit)',
    category: 'gala',
    city: 'New York',
    venue: 'The Metropolitan Museum of Art, New York',
    eventMonth: 5,
    inviteMonths: [4, 5],
    eventDateLabel: 'Thứ Hai đầu tiên của Tháng 5 · New York',
    invitedBy: 'Vogue & Nhà mốt bảo trợ bàn tiệc Met Gala',
    dressCodeOrRole: 'Khách mời Thảm đỏ Độc quyền (Trang phục Haute Couture đặt riêng)',
    minReach: 320_000,
    requiresFashionOrHighFame: true,
    fameBoostFollowers: 85_000,
    fameBoostListeners: 72_000,
    celebrityPool: ['Rihanna', 'A$AP Rocky', 'Zendaya', 'Jennie', 'Bad Bunny', 'Dua Lipa', 'Gigi Hadid', 'Kendall Jenner'],
  },
  {
    eventKey: 'cannes_festival',
    name: 'Liên hoan phim Quốc tế Cannes & Gala amfAR',
    category: 'film_festival',
    city: 'Cannes, Pháp',
    venue: 'Palais des Festivals & Hôtel du Cap-Eden-Roc, Cannes',
    eventMonth: 5,
    inviteMonths: [4, 5],
    eventDateLabel: 'Giữa tháng 5 · Cannes, Pháp',
    invitedBy: 'Ban tổ chức Cannes & Thương hiệu trang sức/thời trang',
    dressCodeOrRole: 'Khách mời Thảm đỏ Buổi công chiếu & Tiệc Du thuyền VIP',
    minReach: 220_000,
    fameBoostFollowers: 54_000,
    fameBoostListeners: 40_000,
    appearanceFeeUsd: 38_000,
    celebrityPool: ['Rosé', 'The Weeknd', 'Bella Hadid', 'Timothée Chalamet', 'Leonardo DiCaprio', 'Dua Lipa'],
  },
  {
    eventKey: 'rolling_loud_summer',
    name: 'Rolling Loud Music Festival',
    category: 'music_festival',
    city: 'Miami',
    venue: 'Hard Rock Stadium, Miami Gardens',
    eventMonth: 7,
    inviteMonths: [6, 7],
    eventDateLabel: 'Tháng 7 · Miami',
    invitedBy: 'Rolling Loud Productions',
    dressCodeOrRole: 'Set diễn Special Guest & Khu vực Backstage Artist',
    minReach: 70_000,
    fameBoostFollowers: 36_000,
    fameBoostListeners: 88_000,
    appearanceFeeUsd: 42_000,
    celebrityPool: ['Travis Scott', 'Playboi Carti', 'Future', 'Metro Boomin', 'Don Toliver', 'Central Cee', '21 Savage'],
  },
  {
    eventKey: 'mtv_vmas',
    name: 'MTV Video Music Awards (VMAs)',
    category: 'awards_show',
    city: 'New York',
    venue: 'UBS Arena, New York',
    eventMonth: 9,
    inviteMonths: [8, 9],
    eventDateLabel: 'Tháng 9 · New York',
    invitedBy: 'MTV Networks / Paramount',
    dressCodeOrRole: 'Nghệ sĩ Khách mời Thảm đỏ & Đề cử hạng mục',
    minReach: 130_000,
    fameBoostFollowers: 44_000,
    fameBoostListeners: 82_000,
    celebrityPool: ['Sabrina Carpenter', 'Taylor Swift', 'Olivia Rodrigo', 'Megan Thee Stallion', 'Lisa', 'Post Malone'],
  },
  {
    eventKey: 'paris_milan_fw_autumn',
    name: 'Paris & Milan Fashion Week (Xuân–Hè)',
    category: 'fashion_week',
    city: 'Paris',
    venue: 'Tuileries Garden & Via Montenapoleone, Paris / Milan',
    eventMonth: 10,
    inviteMonths: [9, 10],
    eventDateLabel: 'Cuối tháng 9 – Đầu tháng 10 · Milan & Paris',
    invitedBy: 'Nhà mốt Haute Couture & PR Quốc tế',
    dressCodeOrRole: 'Khách mời Front Row & Tiệc tối riêng của Giám đốc sáng tạo',
    minReach: 140_000,
    requiresFashionOrHighFame: true,
    fameBoostFollowers: 46_000,
    fameBoostListeners: 38_000,
    appearanceFeeUsd: 48_000,
    celebrityPool: ['Jennie', 'Jisoo', 'G-Dragon', 'Zendaya', 'Bella Hadid', 'A$AP Rocky', 'Kylie Jenner'],
  },
  {
    eventKey: 'rolling_loud_bbmas_nov',
    name: 'Billboard Music Awards & Rolling Loud California',
    category: 'awards_show',
    city: 'Las Vegas',
    venue: 'MGM Grand Garden Arena, Las Vegas',
    eventMonth: 11,
    inviteMonths: [10, 11, 12],
    eventDateLabel: 'Tháng 11 · Las Vegas',
    invitedBy: 'Billboard / Dick Clark Productions',
    dressCodeOrRole: 'Khách mời Top Chart & Biểu diễn đặc biệt',
    minReach: 110_000,
    fameBoostFollowers: 40_000,
    fameBoostListeners: 92_000,
    appearanceFeeUsd: 35_000,
    celebrityPool: ['Drake', 'The Weeknd', 'SZA', 'Morgan Wallen', 'Travis Scott', 'Metro Boomin', 'Billie Eilish'],
  },
];

export function getShowbizEventCategoryLabel(cat: ShowbizEventCategory): string {
  switch (cat) {
    case 'gala':
      return 'Gala Thượng lưu';
    case 'fashion_week':
      return 'Tuần lễ Thời trang';
    case 'music_festival':
      return 'Lễ hội Âm nhạc';
    case 'awards_show':
      return 'Lễ trao giải';
    case 'film_festival':
      return 'Liên hoan phim';
    default:
      return 'Sự kiện lớn';
  }
}

function resolveOriginCityForRegion(region: ShowbizRegionId): string {
  switch (region) {
    case 'us_west_global':
      return 'Los Angeles';
    case 'us_east_global':
      return 'New York';
    case 'kpop_korea':
      return 'Seoul';
    case 'vpop_vietnam':
      return 'TP.HCM';
    case 'uk_europe':
      return 'London';
    case 'jpop_japan':
      return 'Tokyo';
    default:
      return 'Los Angeles';
  }
}

function pickRandomEventCelebrities(
  template: ShowbizEventTemplate,
  phone: ShowbizPhoneState,
  economy: ShowbizEconomyState,
  seedStr: string,
): string[] {
  const dynamicPool: string[] = [...template.celebrityPool];
  for (const entry of (economy.billboard || []).slice(0, 10)) {
    if (entry.artist && !entry.isStoryArtist) dynamicPool.push(entry.artist);
  }
  for (const c of (phone.contacts || []).slice(0, 12)) {
    if ((c.followers || 0) >= 500_000 && c.name) dynamicPool.push(c.name);
  }
  const unique: string[] = [];
  const seen = new Set<string>();
  for (const name of dynamicPool) {
    const clean = name.split(/\s*(?:&|feat\.?|ft\.?|x|,)\s*/i)[0]?.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(clean);
  }
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i += 1) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const seed = Math.abs(h >>> 0);
  const picked: string[] = [];
  for (let i = 0; i < 4 && unique.length > 0; i += 1) {
    const idx = (seed + i * 7) % unique.length;
    picked.push(unique.splice(idx, 1)[0]);
  }
  return picked;
}

export function syncShowbizEventInvitationsWithClock(
  state: ArkState,
  phone: ShowbizPhoneState,
  economy: ShowbizEconomyState,
  options?: { forceScan?: boolean },
): {
  changed: boolean;
  nextEconomy: ShowbizEconomyState;
  added: ShowbizEventInvitation[];
  clockMonth: number;
} {
  const clock = normalizeStoryClock(state.memory?.storyClock);
  const currentMonth = clock.month;
  const currentYear = clock.year;
  const leverage = evaluateContractMarketLeverage(state, phone, economy);
  const manager = resolveShowbizManagerProfile(state, phone, economy);
  const existing = economy.eventInvitations || [];
  const existingKeys = new Set(existing.map((e) => e.eventKey));

  const activeFashionContract = (economy.contracts || []).find(
    (c) =>
      (c.status === 'active' || c.status === 'completed') &&
      c.partnerType === 'fashion_house',
  );
  const hasHighProfileContact = (phone.contacts || []).some(
    (c) => c.contactChannel === 'known' && (c.followers || 0) >= 800_000,
  );
  const hasStrongChart =
    leverage.bestChartRank !== null && leverage.bestChartRank <= 35;

  const matchingTemplates = SHOWBIZ_MAJOR_EVENTS_CATALOG.filter((tpl) => {
    const seasonKey = `${tpl.eventKey}_${currentYear}`;
    if (existingKeys.has(seasonKey) || existingKeys.has(tpl.eventKey)) return false;
    // Match exact invite month window (2-4 weeks ahead or during event month)
    const inSeason = tpl.inviteMonths.includes(currentMonth);
    if (!inSeason) return false;
    // Eligibility check: fame/reach, chart rank, fashion brand sponsor, or celebrity connection
    const meetsReach = leverage.effectiveReach >= tpl.minReach;
    const meetsFashionOrSponsor =
      Boolean(activeFashionContract) || hasStrongChart || hasHighProfileContact;
    if (tpl.requiresFashionOrHighFame) {
      return meetsReach || Boolean(activeFashionContract) || (hasStrongChart && leverage.bestChartRank! <= 20);
    }
    return meetsReach || meetsFashionOrSponsor || Boolean(options?.forceScan);
  });

  if (matchingTemplates.length === 0) {
    return {
      changed: false,
      nextEconomy: economy,
      added: [],
      clockMonth: currentMonth,
    };
  }

  const now = Date.now();
  const added: ShowbizEventInvitation[] = [];
  const maxAdd = options?.forceScan ? 2 : 1;

  for (const tpl of matchingTemplates.slice(0, maxAdd)) {
    const seasonKey = `${tpl.eventKey}_${currentYear}`;
    const sponsorNote = activeFashionContract
      ? `Được nhà mốt ${activeFashionContract.partnerName} đề cử suất khách mời VIP`
      : hasStrongChart
        ? `Thành tích nổi bật Top #${leverage.bestChartRank} BXH & sức hút truyền thông`
        : hasHighProfileContact
          ? 'Lời mời đặc biệt thông qua mạng lưới nghệ sĩ & PR showbiz'
          : `Độ phủ sóng ấn tượng (${leverage.tierLabel})`;

    added.push({
      id: `sb_ev_${tpl.eventKey}_${currentYear}_${now.toString(36)}`,
      eventKey: seasonKey,
      name: tpl.name,
      category: tpl.category,
      city: tpl.city,
      venue: tpl.venue,
      eventMonth: tpl.eventMonth,
      eventDateLabel: `${tpl.eventDateLabel} (${currentYear})`,
      inviteReason: sponsorNote,
      invitedBy: activeFashionContract && tpl.requiresFashionOrHighFame
        ? `${tpl.invitedBy} · Bảo trợ bởi ${activeFashionContract.partnerName}`
        : tpl.invitedBy,
      managerName: manager.name,
      dressCodeOrRole: tpl.dressCodeOrRole,
      status: 'invited',
      fameBoostFollowers: tpl.fameBoostFollowers,
      fameBoostListeners: tpl.fameBoostListeners,
      ...(tpl.appearanceFeeUsd ? { appearanceFeeUsd: tpl.appearanceFeeUsd } : {}),
      milestones: [],
      createdAt: now,
      updatedAt: now,
    });
  }

  return {
    changed: added.length > 0,
    added,
    clockMonth: currentMonth,
    nextEconomy: {
      ...economy,
      eventInvitations: [...added, ...existing].slice(0, 30),
    },
  };
}

export function acceptShowbizEventInvitation(
  state: ArkState,
  phone: ShowbizPhoneState,
  economy: ShowbizEconomyState,
  eventId: string,
): { ok: true; nextEconomy: ShowbizEconomyState; event: ShowbizEventInvitation } | { ok: false; error: string } {
  const list = economy.eventInvitations || [];
  const idx = list.findIndex((e) => e.id === eventId);
  if (idx < 0) return { ok: false, error: 'Không tìm thấy thư mời sự kiện.' };
  const target = list[idx];
  if (target.status !== 'invited') {
    return { ok: false, error: 'Thư mời sự kiện này đã được xử lý.' };
  }

  const now = Date.now();
  const region = resolveShowbizRegion(state, phone);
  const originCity = resolveOriginCityForRegion(region);
  const sameCity = originCity.toLowerCase() === target.city.toLowerCase();
  const template =
    SHOWBIZ_MAJOR_EVENTS_CATALOG.find((t) => target.eventKey.startsWith(t.eventKey)) ||
    SHOWBIZ_MAJOR_EVENTS_CATALOG[0];
  const celebStars = pickRandomEventCelebrities(
    template,
    phone,
    economy,
    `${target.id}_${now}`,
  );

  const isMusicFest = target.category === 'music_festival';
  const milestones: ShowbizEventMilestone[] = [
    {
      id: `${target.id}_ms_1`,
      phase: 'travel_prep',
      title: sameCity
        ? `Di chuyển nội đô tới ${target.city}, check-in khách sạn & thử trang phục fitting`
        : `Bay từ ${originCity} sang ${target.city}, check-in khách sạn 5 sao & thử trang phục fitting`,
      description: sameCity
        ? `Chốt tạo hình với stylist, duyệt kịch bản xuất hiện cùng ${target.managerName} và chuẩn bị hậu trường.`
        : `Khởi hành chuyến bay từ ${originCity} sang ${target.city}, nghỉ lấy sức, thử trang phục Haute Couture / outfit diễn và chốt lịch với ê-kíp.`,
      location: target.city,
      durationMinutes: sameCity ? 360 : 960, // 6 tiếng nếu cùng thành phố, 16 tiếng nếu bay quốc tế/liên bang
      done: false,
      featuredCelebrities: celebStars.slice(0, 2),
    },
    {
      id: `${target.id}_ms_2`,
      phase: 'main_event',
      title: isMusicFest
        ? `Tổng duyệt âm thanh & Biểu diễn / Tham dự chính thức tại ${target.name}`
        : `Bước lên Thảm đỏ & Dự lễ chính thức tại ${target.name}`,
      description: isMusicFest
        ? `Cháy sân khấu tại ${target.venue}, giao lưu khu vực Artist Compound và chụp hình cùng giới truyền thông.`
        : `Sải bước thảm đỏ ${target.venue} dưới ống kính paparazzi quốc tế, chụp ảnh, phỏng vấn nhanh và dự lễ chính.`,
      location: target.venue,
      durationMinutes: 360, // 6 tiếng
      done: false,
      featuredCelebrities: celebStars.slice(0, 3),
    },
    {
      id: `${target.id}_ms_3`,
      phase: 'afterparty_return',
      title: sameCity
        ? `Dự tiệc After-party VIP & Trở về nghỉ ngơi tại ${originCity}`
        : `Dự tiệc After-party VIP & Bay trở về ${originCity}`,
      description: `Góp mặt tại bữa tiệc kín quy tụ dàn sao hạng A, kết nối mối quan hệ showbiz mới rồi thu dọn hành lý ${sameCity ? 'trở về nhà' : `lên chuyến bay trở về ${originCity}`}.`,
      location: sameCity ? target.city : `${target.city} → ${originCity}`,
      durationMinutes: sameCity ? 300 : 840, // 5 tiếng hoặc 14 tiếng bay về
      done: false,
      featuredCelebrities: celebStars.slice(1, 4),
    },
  ];

  const updated: ShowbizEventInvitation = {
    ...target,
    status: 'accepted',
    originCity,
    milestones,
    acceptedAt: now,
    updatedAt: now,
  };

  const nextList = [...list];
  nextList[idx] = updated;

  return {
    ok: true,
    event: updated,
    nextEconomy: {
      ...economy,
      eventInvitations: nextList,
    },
  };
}

export function declineShowbizEventInvitation(
  economy: ShowbizEconomyState,
  eventId: string,
): { ok: true; nextEconomy: ShowbizEconomyState } | { ok: false; error: string } {
  const list = economy.eventInvitations || [];
  const idx = list.findIndex((e) => e.id === eventId);
  if (idx < 0) return { ok: false, error: 'Không tìm thấy thư mời sự kiện.' };
  const now = Date.now();
  const nextList = [...list];
  nextList[idx] = {
    ...list[idx],
    status: 'declined',
    updatedAt: now,
  };
  return {
    ok: true,
    nextEconomy: {
      ...economy,
      eventInvitations: nextList,
    },
  };
}

export function completeShowbizEventMilestone(
  state: ArkState,
  phone: ShowbizPhoneState,
  economy: ShowbizEconomyState,
  eventId: string,
  milestoneId: string,
): {
  ok: true;
  nextEconomy: ShowbizEconomyState;
  nextCreatorStats?: ShowbizCreatorStats;
  event: ShowbizEventInvitation;
  milestone: ShowbizEventMilestone;
  completedEvent: boolean;
  celebsEncountered: string[];
} | { ok: false; error: string } {
  const list = economy.eventInvitations || [];
  const idx = list.findIndex((e) => e.id === eventId);
  if (idx < 0) return { ok: false, error: 'Không tìm thấy sự kiện.' };
  const target = list[idx];
  if (target.status !== 'accepted') {
    return { ok: false, error: 'Sự kiện chưa ở trạng thái đang tham dự.' };
  }
  const msTarget = target.milestones.find((m) => m.id === milestoneId);
  if (!msTarget) return { ok: false, error: 'Không tìm thấy mốc lịch trình.' };

  const now = Date.now();
  const template =
    SHOWBIZ_MAJOR_EVENTS_CATALOG.find((t) => target.eventKey.startsWith(t.eventKey)) ||
    SHOWBIZ_MAJOR_EVENTS_CATALOG[0];
  const celebsEncountered =
    msTarget.featuredCelebrities && msTarget.featuredCelebrities.length > 0
      ? msTarget.featuredCelebrities
      : pickRandomEventCelebrities(template, phone, economy, `${eventId}_${milestoneId}_${now}`);

  const nextMilestones = target.milestones.map((m) =>
    m.id === milestoneId
      ? { ...m, done: true, completedAt: now, featuredCelebrities: celebsEncountered }
      : m,
  );
  const allDone = nextMilestones.every((m) => m.done);
  const updatedEvent: ShowbizEventInvitation = {
    ...target,
    milestones: nextMilestones,
    status: allDone ? 'completed' : 'accepted',
    ...(allDone ? { completedAt: now } : {}),
    updatedAt: now,
  };
  const nextList = [...list];
  nextList[idx] = updatedEvent;

  let nextEco: ShowbizEconomyState = {
    ...economy,
    eventInvitations: nextList,
  };

  if (allDone && target.appearanceFeeUsd && target.appearanceFeeUsd > 0) {
    const fee = target.appearanceFeeUsd;
    const tx: ShowbizBankTransaction = {
      id: `sb_tx_ev_fee_${target.id}_${now}`,
      account: economy.companyFounded ? 'company' : 'personal',
      type: 'income',
      title: `Cát-xê / Hỗ trợ tham dự: ${target.name}`,
      amountUsd: fee,
      note: `Hoàn tất lịch trình ${target.name} (${target.city})`,
      createdAt: now,
    };
    nextEco = {
      ...nextEco,
      personalBalanceUsd: economy.companyFounded
        ? nextEco.personalBalanceUsd
        : Number((nextEco.personalBalanceUsd + fee).toFixed(2)),
      companyBalanceUsd: economy.companyFounded
        ? Number((nextEco.companyBalanceUsd + fee).toFixed(2))
        : nextEco.companyBalanceUsd,
      transactions: [tx, ...nextEco.transactions].slice(0, 120),
    };
  }

  let nextCreatorStats: ShowbizCreatorStats | undefined;
  if (phone.creatorStats) {
    const factor = allDone ? 0.65 : 0.25;
    const addFol = Math.round(target.fameBoostFollowers * factor);
    const addLis = Math.round(target.fameBoostListeners * factor);
    nextCreatorStats = {
      ...phone.creatorStats,
      instaFollowers: phone.creatorStats.instaFollowers + addFol,
      instaDelta: (phone.creatorStats.instaDelta || 0) + addFol,
      spotifyMonthlyListeners:
        (phone.creatorStats.spotifyMonthlyListeners || 0) + addLis,
      lastSyncedAt: now,
    };
  }

  return {
    ok: true,
    nextEconomy: nextEco,
    nextCreatorStats,
    event: updatedEvent,
    milestone: { ...msTarget, done: true, completedAt: now, featuredCelebrities: celebsEncountered },
    completedEvent: allDone,
    celebsEncountered,
  };
}

export function buildEventMilestoneStoryPrompt(
  event: ShowbizEventInvitation,
  milestone: ShowbizEventMilestone,
  mcName: string,
  updatedClockLabel: string,
  celebsEncountered: string[],
  isEventFinished: boolean,
): string {
  const durLabel = formatDurationMinutesVi(milestone.durationMinutes);
  const celebList = celebsEncountered.length > 0
    ? celebsEncountered.join(', ')
    : 'các ngôi sao quốc tế đang góp mặt tại sự kiện';
  const clockNote = updatedClockLabel
    ? ` (thời gian di chuyển/tham dự kéo dài khoảng ${durLabel}, đồng hồ hiện tại cập nhật sang ${updatedClockLabel})`
    : ` (thời gian di chuyển/tham dự khoảng ${durLabel})`;

  const phaseHint =
    milestone.phase === 'travel_prep'
      ? `Tập trung miêu tả hành trình di chuyển / chuyến bay tới ${event.city}, check-in khách sạn, buổi thử trang phục fitting cùng stylist và cảm giác hào hứng trước giờ G.`
      : milestone.phase === 'main_event'
        ? `Tập trung miêu tả khoảnh khắc ${mcName} xuất hiện rực rỡ tại ${event.venue}, ánh đèn flash paparazzi, bầu không khí thảm đỏ/sân khấu chính và sự chú ý của giới truyền thông.`
        : `Tập trung miêu tả không khí tiệc After-party VIP kín tiếng, những cuộc trò chuyện thú vị hậu sự kiện và chuyến trở về ${event.originCity || 'thành phố cũ'} sau khi khép lại ${event.name}.`;

  return `[Lịch trình Sự kiện Lớn — ${event.name}]\n${mcName} thực hiện mốc lịch trình: "${milestone.title}" tại ${milestone.location}${clockNote}. Vai trò: ${event.dressCodeOrRole} (${event.invitedBy}).\n${phaseHint}\nYÊU CẦU TƯƠNG TÁC TỰ NHIÊN: Hãy để ${mcName} có những màn chạm mặt, trò chuyện ngắn, bắt tay hoặc chụp ảnh chung ngẫu nhiên nhưng chân thực với một vài người nổi tiếng đang có mặt tại sự kiện này (gợi ý: ${celebList}).${isEventFinished ? ` Khép lại trọn vẹn chuyến đi dự ${event.name} và phản ánh độ phủ sóng/hiệu ứng truyền thông sau sự kiện.` : ''}`;
}

export function countUnreadEventInvitations(
  economy?: Pick<ShowbizEconomyState, 'eventInvitations' | 'lastEventsViewedAt'> | null,
): number {
  if (!economy || !Array.isArray(economy.eventInvitations)) return 0;
  const viewedAt = economy.lastEventsViewedAt || 0;
  let count = 0;
  for (const ev of economy.eventInvitations) {
    if (ev.status !== 'invited') continue;
    const ts = ev.updatedAt || ev.createdAt || 0;
    if (ts > viewedAt || viewedAt === 0) count += 1;
  }
  return count;
}

export function markEventInvitationsViewed(
  economy: ShowbizEconomyState,
): ShowbizEconomyState {
  const latestTs = (economy.eventInvitations || []).reduce(
    (maxTs, ev) => Math.max(maxTs, ev.updatedAt || ev.createdAt || 0),
    0,
  );
  const stamp = Math.max(Date.now(), latestTs);
  if ((economy.lastEventsViewedAt || 0) >= stamp) return economy;
  return {
    ...economy,
    lastEventsViewedAt: stamp,
  };
}

export function buildContractStoryBridgePrompt(
  contract: ShowbizContractItem,
  mcName: string,
  mode: 'offer' | 'signed' | 'progress' | 'completed' = 'offer',
): string {
  const typeLabel = getContractPartnerTypeLabel(contract.partnerType);
  const royaltyPart = contract.royaltyPct
    ? `, kèm ${contract.royaltyPct}% chia sẻ doanh thu streaming`
    : '';
  if (mode === 'signed') {
    return `[Cập nhật từ Điện thoại Showbiz — Hợp đồng đã ký]\nQuản lý ${contract.managerName} vừa chốt ký hợp đồng ${typeLabel.toLowerCase()} giữa ${mcName} và ${contract.partnerName} (vai trò: ${contract.roleTitle}, tổng giá trị ${formatUsd(contract.totalValueUsd)}${royaltyPart}, đã nhận tạm ứng ${formatUsd(contract.upfrontUsd)}). Hãy đưa tin tức ký kết và lịch trình triển khai đầu tiên này vào mạch truyện hiện tại một cách tự nhiên.`;
  }
  if (mode === 'completed') {
    return `[Cập nhật từ Điện thoại Showbiz — Hoàn tất Hợp đồng]\nHợp đồng "${contract.roleTitle}" giữa ${mcName} và ${contract.partnerName} (qua quản lý ${contract.managerName}) vừa hoàn tất 100% và tất toán đủ ${formatUsd(contract.totalValueUsd)}. Hãy phản ánh hiệu ứng truyền thông, phản ứng khán giả và bước tiến sự nghiệp này vào mạch truyện hiện tại.`;
  }
  if (mode === 'progress') {
    return `[Cập nhật từ Điện thoại Showbiz — Tiến độ Hợp đồng]\nHợp đồng "${contract.roleTitle}" giữa ${mcName} và ${contract.partnerName} hiện đạt ${contract.progressPct}% (đã giải ngân ${formatUsd(contract.paidUsd)}/${formatUsd(contract.totalValueUsd)}). Quản lý ${contract.managerName} đang phối hợp các hạng mục tiếp theo. Hãy lồng ghép buổi làm việc/tiến độ hợp đồng này vào cảnh truyện nếu phù hợp.`;
  }
  return `[Cập nhật từ Điện thoại Showbiz — Quản lý báo lời mời Hợp đồng]\n${contract.partnerOutreachNote}\nQuản lý ${contract.managerName} nhắn báo lại cho ${mcName}: lời mời từ ${contract.partnerName} (${typeLabel}) cho hạng mục "${contract.roleTitle}" với giá trị đề nghị ${formatUsd(contract.totalValueUsd)}${royaltyPart}. Hãy để ${contract.managerName} trao đổi trực tiếp với ${mcName} về kèo hợp tác này trong mạch truyện một cách tự nhiên.`;
}

// ============================================================================
// MUSIC COMMITMENT CONFLICT DETECTION & AUTO MANAGER AVAILABILITY REPORT
// ============================================================================

export function isMusicCommitmentContract(contract: ShowbizContractItem): boolean {
  if (contract.partnerType === 'artist_collab') return true;
  const text = `${contract.roleTitle} ${contract.categoryLabel} ${contract.termsSummary}`.toLowerCase();
  return /(âm nhạc|nhạc|ca khúc|single|album|ep\b|feat|collab|thu âm|studio|mv\b|ost\b|sản xuất nhạc|phối khí|tour|concert|nhạc phim)/i.test(
    text,
  );
}

export interface ShowbizContractConflictAnalysis {
  activeMusicContracts: ShowbizContractItem[];
  activeRepresentationContracts: ShowbizContractItem[];
  activeMusicVentures: Array<{ id: string; name: string; category: string }>;
  inProgressStudioWavs: Array<{
    id: string;
    title: string;
    fileName: string;
    stageLabel: string;
  }>;
  acceptedEvents: ShowbizEventInvitation[];
  conflictLevel: 'none' | 'moderate' | 'high';
  conflictHeadline: string;
  conflictDetails: string[];
}

export function detectMainContractConflicts(
  economy: ShowbizEconomyState,
  candidate?: ShowbizContractItem | null,
): ShowbizContractConflictAnalysis {
  const allContracts = economy.contracts || [];
  const activeContracts = allContracts.filter(
    (c) => c.status === 'active' && (!candidate || c.id !== candidate.id),
  );
  const activeMusicContracts = activeContracts.filter(isMusicCommitmentContract);
  const activeRepresentationContracts = activeContracts.filter(
    (c) => !isMusicCommitmentContract(c),
  );

  const activeMusicVentures = (economy.ventures || [])
    .filter(
      (v) =>
        v.status === 'active' &&
        (v.category === 'music_project' ||
          v.category === 'venue_studio' ||
          v.category === 'live_event'),
    )
    .map((v) => ({ id: v.id, name: v.name, category: v.category }));

  const inProgressStudioWavs = (economy.studioWavFiles || [])
    .filter((w) => !w.releasedToDistro)
    .map((w) => {
      const missing: string[] = [];
      if (w.arrangementStatus !== 'arranged') missing.push('Phối khí');
      if (w.mixStatus !== 'mixed') missing.push('Mix');
      if (w.masterStatus !== 'mastered') missing.push('Master');
      return {
        id: w.id,
        title: w.title,
        fileName: w.fileName,
        stageLabel:
          missing.length > 0
            ? `Còn thiếu: ${missing.join(', ')}`
            : 'Đã xong .wav, chờ phát hành Distro',
      };
    });

  const acceptedEvents = (economy.eventInvitations || []).filter(
    (e) => e.status === 'accepted',
  );

  const candidateIsMusic = candidate ? isMusicCommitmentContract(candidate) : true;
  const sameCategoryBrandConflict =
    candidate && !candidateIsMusic
      ? activeRepresentationContracts.filter(
          (c) =>
            c.partnerType === candidate.partnerType &&
            c.categoryLabel.toLowerCase() === candidate.categoryLabel.toLowerCase(),
        )
      : [];

  const conflictDetails: string[] = [];
  for (const c of activeMusicContracts) {
    const remainingTasks = c.deliverables.filter((d) => !d.done);
    const ftTag = c.featuringArtist
      ? ` · Ft. ${c.featuringArtist}${c.linkedTrackTitle ? ` ("${c.linkedTrackTitle}")` : ''}`
      : '';
    conflictDetails.push(
      `[HĐ Nhạc đang vướng] ${c.partnerName} — ${c.roleTitle}${ftTag} (${c.progressPct}%, còn ${remainingTasks.length}/${c.deliverables.length} mốc)`,
    );
  }
  for (const v of activeMusicVentures) {
    conflictDetails.push(`[Dự án âm nhạc đang chạy] ${v.name}`);
  }
  for (const w of inProgressStudioWavs.slice(0, 3)) {
    conflictDetails.push(`[Phòng thu Studio] ${w.fileName} (${w.stageLabel})`);
  }
  for (const c of sameCategoryBrandConflict) {
    conflictDetails.push(
      `[Trùng nhóm đại diện] Đang ký ${c.partnerName} (${c.categoryLabel}) — cần kiểm tra điều khoản độc quyền`,
    );
  }

  const totalMusicLoad =
    activeMusicContracts.length +
    activeMusicVentures.length +
    Math.min(2, inProgressStudioWavs.length);

  let conflictLevel: 'none' | 'moderate' | 'high' = 'none';
  if (
    sameCategoryBrandConflict.length > 0 ||
    (candidateIsMusic && totalMusicLoad >= 3) ||
    activeMusicContracts.length >= 2
  ) {
    conflictLevel = 'high';
  } else if (totalMusicLoad >= 1 || acceptedEvents.length >= 1) {
    conflictLevel = 'moderate';
  }

  const conflictHeadline =
    conflictLevel === 'high'
      ? `Cảnh báo trùng lịch cao (${activeMusicContracts.length} HĐ nhạc + ${activeMusicVentures.length} dự án đang vướng)`
      : conflictLevel === 'moderate'
        ? `Đang vướng ${activeMusicContracts.length} HĐ nhạc / ${inProgressStudioWavs.length} bản thu Studio — cần cân đối lịch`
        : 'Lịch âm nhạc đang thoáng — thuận lợi nhận thêm dự án mới';

  return {
    activeMusicContracts,
    activeRepresentationContracts,
    activeMusicVentures,
    inProgressStudioWavs,
    acceptedEvents,
    conflictLevel,
    conflictHeadline,
    conflictDetails,
  };
}

export interface ShowbizManagerAvailabilityReport {
  text: string;
  managerName: string;
  busyMusicCount: number;
  busyBrandCount: number;
  openCategories: string[];
  freeSlotsLabel: string;
  generatedAt: number;
}

export function buildManagerAvailabilityReport(
  state: ArkState,
  phone: ShowbizPhoneState,
  economy: ShowbizEconomyState,
): ShowbizManagerAvailabilityReport {
  const mc = getShowbizMcProfile(state);
  const mcName = mc.name || mc.realName || 'Main';
  const manager = resolveShowbizManagerProfile(state, phone, economy);
  const conflicts = detectMainContractConflicts(economy, null);

  const pendingOffers = (economy.contracts || []).filter(
    (c) => c.status === 'offer' || c.status === 'negotiating',
  );

  const clock = state.memory?.storyClock;
  const clockLabel = clock
    ? `${String(clock.hour).padStart(2, '0')}:${String(clock.minute).padStart(2, '0')} · Ngày ${clock.day}/${clock.month}/${clock.year}`
    : 'Hiện tại';

  // Tính slot trống thực tế theo năng lực vận hành của nghệ sĩ
  const MAX_MUSIC_SLOTS = 3;
  const MAX_BRAND_SLOTS = 3;
  const MAX_FASHION_SLOTS = 2;

  const busyMusicCount =
    conflicts.activeMusicContracts.length + conflicts.activeMusicVentures.length;
  const activeBrands = conflicts.activeRepresentationContracts.filter(
    (c) => c.partnerType === 'brand',
  );
  const activeFashions = conflicts.activeRepresentationContracts.filter(
    (c) => c.partnerType === 'fashion_house',
  );

  const freeMusicSlots = Math.max(0, MAX_MUSIC_SLOTS - busyMusicCount);
  const freeBrandSlots = Math.max(0, MAX_BRAND_SLOTS - activeBrands.length);
  const freeFashionSlots = Math.max(0, MAX_FASHION_SLOTS - activeFashions.length);

  const openCategories: string[] = [];
  if (freeMusicSlots > 0) {
    openCategories.push(`Hợp tác âm nhạc / Feat / Studio (còn trống ${freeMusicSlots}/${MAX_MUSIC_SLOTS} slot)`);
  }
  if (freeBrandSlots > 0) {
    openCategories.push(`Đại diện Nhãn hàng / Commercial (còn trống ${freeBrandSlots}/${MAX_BRAND_SLOTS} slot)`);
  }
  if (freeFashionSlots > 0) {
    openCategories.push(`Nhà mốt / Đại sứ Thời trang (còn trống ${freeFashionSlots}/${MAX_FASHION_SLOTS} slot)`);
  }
  if (conflicts.acceptedEvents.length < 2) {
    openCategories.push('Sự kiện thảm đỏ / Lễ trao giải / Showcase ngắn ngày');
  }

  // Ước tính tổng số giờ công việc còn đọng của các hợp đồng đang chạy
  let remainingMinutes = 0;
  for (const c of [
    ...conflicts.activeMusicContracts,
    ...conflicts.activeRepresentationContracts,
  ]) {
    for (const d of c.deliverables) {
      if (!d.done) remainingMinutes += d.durationMinutes || 180;
    }
  }
  const remainingHours = Math.ceil(remainingMinutes / 60);

  const lines: string[] = [];
  lines.push(`📋 BÁO CÁO LỊCH TRÌNH & KÈO NHẠC GỬI QUẢN LÝ ${manager.name.toUpperCase()}`);
  lines.push(`• Nghệ sĩ: ${mcName} | Mốc thời gian: ${clockLabel}`);
  lines.push('');

  lines.push('1. HỢP ĐỒNG & DỰ ÁN LÀM NHẠC ĐANG VƯỚNG:');
  if (
    conflicts.activeMusicContracts.length === 0 &&
    conflicts.activeMusicVentures.length === 0 &&
    conflicts.inProgressStudioWavs.length === 0
  ) {
    lines.push('  - Hiện không vướng hợp đồng hay dự án làm nhạc nào.');
  } else {
    for (const c of conflicts.activeMusicContracts) {
      const undone = c.deliverables.filter((d) => !d.done);
      const nextStep = undone[0]?.label ? ` · Mốc kế: "${undone[0].label}"` : '';
      const ftTag = c.featuringArtist
        ? ` · Ft. ${c.featuringArtist}${c.linkedTrackTitle ? ` ("${c.linkedTrackTitle}")` : ''}`
        : '';
      lines.push(
        `  - [HĐ Collab/Nhạc] ${c.partnerName} — ${c.roleTitle}${ftTag} (${c.progressPct}%, giá trị ${formatUsd(c.totalValueUsd)}${nextStep})`,
      );
    }
    for (const v of conflicts.activeMusicVentures) {
      lines.push(`  - [Dự án đang chạy] ${v.name}`);
    }
    for (const w of conflicts.inProgressStudioWavs.slice(0, 4)) {
      lines.push(`  - [File Studio .wav] ${w.fileName} (${w.stageLabel})`);
    }
  }

  lines.push('');
  lines.push('2. HỢP ĐỒNG ĐẠI DIỆN / SỰ KIỆN & LỜI MỜI CHỜ DUYỆT:');
  if (
    conflicts.activeRepresentationContracts.length === 0 &&
    conflicts.acceptedEvents.length === 0
  ) {
    lines.push('  - Chưa vướng hợp đồng đại diện thương hiệu hay sự kiện lớn nào.');
  } else {
    for (const c of conflicts.activeRepresentationContracts) {
      const undoneCount = c.deliverables.filter((d) => !d.done).length;
      lines.push(
        `  - [${getContractPartnerTypeLabel(c.partnerType)}] ${c.partnerName} — ${c.roleTitle} (${c.progressPct}%, còn ${undoneCount} mốc)`,
      );
    }
    for (const ev of conflicts.acceptedEvents) {
      lines.push(`  - [Sự kiện đã nhận] ${ev.name} (${ev.eventDateLabel} · ${ev.city})`);
    }
  }
  if (pendingOffers.length > 0) {
    lines.push(
      `  - Đang có ${pendingOffers.length} lời mời chờ phản hồi: ${pendingOffers
        .slice(0, 4)
        .map((o) => `${o.partnerName} (${formatUsd(o.totalValueUsd, { compact: true })})`)
        .join(', ')}.`,
    );
  }

  lines.push('');
  lines.push('3. KHUNG THỜI GIAN & HẠNG MỤC CÒN TRỐNG CÓ THỂ NHẬN THÊM:');
  if (openCategories.length === 0) {
    lines.push(
      `  - Lịch hiện khá kín (còn ~${remainingHours} giờ công việc đọng). Nên ưu tiên hoàn tất các mốc đang chạy trước khi ký thêm kèo dài hạn.`,
    );
  } else {
    for (const cat of openCategories) {
      lines.push(`  + ${cat}`);
    }
    lines.push(
      `  - Quỹ thời gian dự kiến: còn ~${remainingHours} giờ hạng mục đang xử lý; ${
        remainingHours <= 12
          ? 'rảnh nhiều khung buổi chiều & tối trong tuần này, sẵn sàng vào studio hoặc chụp campaign ngay.'
          : remainingHours <= 30
            ? 'còn trống lịch xen kẽ giữa tuần & cuối tuần cho 1–2 kèo mới không trùng nhóm.'
            : 'nên chỉ nhận kèo ngắn ngày hoặc giãn deadline sang tuần kế tiếp.'
      }`,
    );
  }

  const freeSlotsLabel =
    openCategories.length > 0
      ? `Trống ${freeMusicSlots} nhạc · ${freeBrandSlots} nhãn hàng · ${freeFashionSlots} thời trang`
      : 'Lịch đang kín — ưu tiên hoàn tất mốc cũ';

  return {
    text: lines.join('\n'),
    managerName: manager.name,
    busyMusicCount,
    busyBrandCount: conflicts.activeRepresentationContracts.length,
    openCategories,
    freeSlotsLabel,
    generatedAt: Date.now(),
  };
}

// ============================================================================
// 2-WAY FEATURING (FT.) MUSIC COLLABORATION ENGINE (STORY <-> PHONE)
// ============================================================================

export interface FeaturingCollabInput {
  featuringArtist: string;
  featuringRole: string;
  trackTitle: string;
  genre?: string;
  linkedWavId?: string;
  linkedReleaseId?: string;
  existingContractId?: string;
  totalValueUsd?: number;
  royaltyPct?: number;
  sourceOrigin?: 'phone' | 'story' | 'manual';
  activateImmediately?: boolean;
}

/**
 * Tạo mới hoặc gắn thông tin Featuring (ft.) vào hợp đồng/bản thu .wav/bài phát hành,
 * tự động đồng bộ 2 chiều giữa Contracts, Studio .wav, Music Releases và Showbiz Phone.
 */
export function createOrAttachFeaturingCollab(
  state: ArkState,
  phone: ShowbizPhoneState,
  economy: ShowbizEconomyState,
  input: FeaturingCollabInput,
): {
  ok: true;
  contract: ShowbizContractItem;
  nextPhone: ShowbizPhoneState;
  storyBridgePrompt: string;
} | { ok: false; error: string } {
  const cleanArtist = input.featuringArtist.trim().slice(0, 80);
  const cleanTrack = input.trackTitle.trim().slice(0, 100);
  const cleanRole =
    input.featuringRole.trim().slice(0, 140) || 'Góp giọng Verse & Hook (ft.)';
  if (!cleanArtist) {
    return { ok: false, error: 'Hãy nhập tên nghệ sĩ / nhân vật kết hợp (ft.).' };
  }
  if (!cleanTrack) {
    return { ok: false, error: 'Hãy chọn hoặc nhập tên ca khúc hợp tác (ft.).' };
  }

  const now = Date.now();
  const mc = getShowbizMcProfile(state);
  const mcName = mc.name || mc.realName || 'Main';
  const region = resolveShowbizRegion(state, phone);
  const manager = resolveShowbizManagerProfile(state, phone, economy);

  const matchedWav = input.linkedWavId
    ? (economy.studioWavFiles || []).find((w) => w.id === input.linkedWavId)
    : (economy.studioWavFiles || []).find(
        (w) => w.title.toLowerCase() === cleanTrack.toLowerCase(),
      );
  const matchedRelease = input.linkedReleaseId
    ? (phone.musicReleases || []).find((r) => r.id === input.linkedReleaseId)
    : (phone.musicReleases || []).find(
        (r) => r.title.toLowerCase() === cleanTrack.toLowerCase(),
      );

  const contractId =
    input.existingContractId || `sb_ft_${now}_${Math.random().toString(36).slice(2, 6)}`;
  const existingContract = input.existingContractId
    ? (economy.contracts || []).find((c) => c.id === input.existingContractId)
    : undefined;

  const baseValue = Math.max(
    5_000,
    Math.round(
      input.totalValueUsd ??
        existingContract?.totalValueUsd ??
        45_000,
    ),
  );
  const royaltyPct = Math.max(
    5,
    Math.min(50, Math.round(input.royaltyPct ?? existingContract?.royaltyPct ?? 25)),
  );
  const nextStatus: ShowbizContractItem['status'] =
    input.activateImmediately === false
      ? existingContract?.status || 'offer'
      : 'active';

  const contract: ShowbizContractItem = existingContract
    ? {
        ...existingContract,
        partnerName: cleanArtist,
        roleTitle: `Featuring "${cleanTrack}" (ft. ${cleanArtist})`,
        featuringArtist: cleanArtist,
        featuringRole: cleanRole,
        linkedTrackTitle: cleanTrack,
        ...(matchedWav?.id ? { linkedWavId: matchedWav.id } : {}),
        ...(matchedRelease?.id ? { linkedReleaseId: matchedRelease.id } : {}),
        status: nextStatus,
        signedAt: existingContract.signedAt || (nextStatus === 'active' ? now : undefined),
        updatedAt: now,
        termsSummary: `Hợp tác âm nhạc "${cleanTrack}" ft. ${cleanArtist} · Vai trò: ${cleanRole} · Chia sẻ bản quyền ${royaltyPct}%.`,
        lastProgressNote: `Đã chốt hợp tác ft. ${cleanArtist} cho ca khúc "${cleanTrack}" (${cleanRole}).`,
      }
    : {
        id: contractId,
        partnerType: 'artist_collab',
        partnerName: cleanArtist,
        partnerTier: 'major',
        partnerRegion: region,
        categoryLabel: 'Featuring / Hợp tác âm nhạc (ft.)',
        roleTitle: `Featuring "${cleanTrack}" (ft. ${cleanArtist})`,
        managerName: manager.name,
        managerRole: manager.roleTitle,
        partnerOutreachNote:
          input.sourceOrigin === 'story'
            ? `${cleanArtist} và ${mcName} đã trao đổi trực tiếp trong mạch truyện chính về kèo hợp tác âm nhạc "${cleanTrack}".`
            : `${mcName} chủ động khởi tạo kèo hợp tác âm nhạc "${cleanTrack}" (ft. ${cleanArtist}) và chuyển quản lý ${manager.name} xác nhận.`,
        managerBrief: `Kèo Featuring "${cleanTrack}" cùng ${cleanArtist} (${cleanRole}). Đã đồng bộ sang Phòng thu Studio & Lịch trình.`,
        termsSummary: `Hợp tác thu âm, mix/master và phát hành "${cleanTrack}" (ft. ${cleanArtist}) · Vai trò: ${cleanRole} · Royalty ${royaltyPct}%.`,
        totalValueUsd: baseValue,
        initialOfferUsd: baseValue,
        upfrontUsd: Math.round(baseValue * 0.35),
        paidUsd: nextStatus === 'active' ? Math.round(baseValue * 0.35) : 0,
        royaltyPct,
        account: 'personal',
        status: nextStatus,
        progressPct: matchedRelease ? 100 : matchedWav ? 45 : 20,
        durationTurns: 4,
        turnsElapsed: 0,
        negotiationRounds: 1,
        currentRound: 1,
        negotiationStatus: nextStatus === 'active' ? 'agreed' : 'idle',
        deliverables: [
          {
            id: `ft_del_1_${now}`,
            label: `Gửi beat / bản nháp "${cleanTrack}" & chốt phần ${cleanRole} cùng ${cleanArtist}`,
            done: Boolean(matchedWav || matchedRelease),
            durationMinutes: 120,
            ...(matchedWav || matchedRelease ? { completedAt: now } : {}),
          },
          {
            id: `ft_del_2_${now}`,
            label: `Thu âm vocal ft. ${cleanArtist}, Mix & Master hoàn chỉnh file .wav`,
            done: Boolean(
              matchedRelease ||
                (matchedWav &&
                  matchedWav.mixStatus === 'mixed' &&
                  matchedWav.masterStatus === 'mastered'),
            ),
            durationMinutes: 180,
          },
          {
            id: `ft_del_3_${now}`,
            label: `Phát hành đa nền tảng Distro & quảng bá "${cleanTrack} (ft. ${cleanArtist})"`,
            done: Boolean(matchedRelease),
            durationMinutes: 90,
          },
        ],
        fameBoostFollowers: 22_000,
        fameBoostListeners: 85_000,
        stockImpactPct: 3.5,
        region,
        createdAt: now,
        updatedAt: now,
        ...(nextStatus === 'active' ? { signedAt: now } : {}),
        featuringArtist: cleanArtist,
        featuringRole: cleanRole,
        linkedTrackTitle: cleanTrack,
        ...(matchedWav?.id ? { linkedWavId: matchedWav.id } : {}),
        ...(matchedRelease?.id ? { linkedReleaseId: matchedRelease.id } : {}),
        sourceOrigin: input.sourceOrigin || 'phone',
        lastProgressNote: `Đã liên kết kèo ft. ${cleanArtist} cho "${cleanTrack}".`,
      };

  const nextContracts = existingContract
    ? (economy.contracts || []).map((c) => (c.id === contract.id ? contract : c))
    : [contract, ...(economy.contracts || [])].slice(0, 80);

  // Đồng bộ thẳng thông tin ft. sang file .wav trong Studio (hoặc tạo bản nháp .wav mới nếu chưa có)
  let nextWavs = [...(economy.studioWavFiles || [])];
  if (matchedWav) {
    nextWavs = nextWavs.map((w) =>
      w.id === matchedWav.id
        ? {
            ...w,
            featuringArtist: cleanArtist,
            featuringRole: cleanRole,
            linkedContractId: contract.id,
          }
        : w,
    );
  } else if (!matchedRelease) {
    const newWavId = `wav_ft_${now}_${Math.random().toString(36).slice(2, 5)}`;
    const draftWav = {
      id: newWavId,
      title: cleanTrack,
      fileName: `${cleanTrack.replace(/[^a-zA-Z0-9_-]+/g, '_')}_ft_${cleanArtist.replace(/[^a-zA-Z0-9_-]+/g, '_')}.wav`,
      genre: input.genre?.trim() || 'Pop / R&B',
      lyrics: '',
      durationMinutes: 120,
      durationLabel: '2 giờ',
      recordedAt: now,
      audioQualityScore: 76,
      mixStatus: 'raw' as const,
      masterStatus: 'unmastered' as const,
      arrangementStatus: 'draft' as const,
      arrangementNote: `Dự án hợp tác ft. ${cleanArtist} (${cleanRole})`,
      featuringArtist: cleanArtist,
      featuringRole: cleanRole,
      linkedContractId: contract.id,
    };
    nextWavs = [draftWav, ...nextWavs].slice(0, 60);
    contract.linkedWavId = newWavId;
  }

  // Đồng bộ sang musicReleases & distributionHistory nếu chọn từ bài đã phát hành
  const nextReleases = matchedRelease
    ? (phone.musicReleases || []).map((r) =>
        r.id === matchedRelease.id
          ? {
              ...r,
              featuringArtist: cleanArtist,
              featuringRole: cleanRole,
            }
          : r,
      )
    : phone.musicReleases;

  const nextDistHistory = matchedRelease
    ? (phone.distributionHistory || []).map((d) =>
        d.releaseId === matchedRelease.id
          ? {
              ...d,
              featuringArtist: cleanArtist,
              featuringRole: cleanRole,
            }
          : d,
      )
    : phone.distributionHistory;

  const clock = state.memory?.storyClock;
  const storyDateLabel = clock
    ? `${String(clock.day).padStart(2, '0')}/${String(clock.month).padStart(2, '0')}/${clock.year} · ${String(clock.hour).padStart(2, '0')}:${String(clock.minute).padStart(2, '0')}`
    : undefined;

  const nextEvent = {
    id: `p2s_ft_${now}_${Math.random().toString(36).slice(2, 5)}`,
    kind: 'contract' as const,
    summary: `Chốt kèo hợp tác âm nhạc "${cleanTrack}" ft. ${cleanArtist} (vai trò: ${cleanRole}) trên Showbiz Phone.`,
    ...(storyDateLabel ? { storyDateLabel } : {}),
    createdAt: now,
  };

  const nextPhone: ShowbizPhoneState = {
    ...phone,
    ...(nextReleases ? { musicReleases: nextReleases } : {}),
    ...(nextDistHistory ? { distributionHistory: nextDistHistory } : {}),
    economy: {
      ...economy,
      contracts: nextContracts,
      studioWavFiles: nextWavs,
    },
    recentPhoneToStoryEvents: [
      nextEvent,
      ...(phone.recentPhoneToStoryEvents || []),
    ].slice(0, 18),
  };

  const storyBridgePrompt = [
    `${mcName} vừa xác nhận kèo hợp tác âm nhạc "${cleanTrack}" (ft. ${cleanArtist}) trên Điện thoại Showbiz.`,
    `- Nghệ sĩ kết hợp: ${cleanArtist}`,
    `- Vai trò / phần đóng góp: ${cleanRole}`,
    `- Tình trạng bản thu: ${
      matchedRelease
        ? 'Liên kết với ca khúc trong danh mục phát hành'
        : matchedWav
          ? `Liên kết file Studio ${matchedWav.fileName}`
          : 'Đã khởi tạo file nháp .wav trong Phòng thu Studio'
    }`,
    `Hãy đưa thỏa thuận hợp tác âm nhạc (ft.) này vào diễn biến cốt truyện chính một cách tự nhiên, phù hợp với mối quan hệ, vị trí địa lý hiện tại và lịch trình thực tế của ${mcName} cùng ${cleanArtist}.`,
  ].join('\n');

  return {
    ok: true,
    contract,
    nextPhone,
    storyBridgePrompt,
  };
}

/**
 * Quét các lượt truyện gần nhất để tự động phát hiện lời mời / thỏa thuận Featuring (ft.)
 * phát sinh trong cốt truyện chính và đồng bộ về mục Hợp đồng Showbiz Phone.
 */
export function detectStoryFeaturingOffers(
  state: ArkState,
  phone: ShowbizPhoneState,
  economy: ShowbizEconomyState,
): { contracts: ShowbizContractItem[]; addedCount: number } {
  const existing = economy.contracts || [];
  const turns = (state.turns || []).slice(-6);
  if (turns.length === 0) return { contracts: existing, addedCount: 0 };

  const recentText = turns
    .map((t) => `${t.user || ''}\n${t.assistant || ''}`)
    .join('\n');
  if (!/(feat\.?|ft\.|hợp tác âm nhạc|collab nhạc|góp giọng|làm nhạc chung|kết hợp ca khúc)/i.test(recentText)) {
    return { contracts: existing, addedCount: 0 };
  }

  // Tìm tên NPC / nghệ sĩ xuất hiện cạnh từ khóa ft. / collab
  const candidateNames = new Set<string>();
  for (const c of phone.contacts || []) {
    if (c.name && c.name.trim().length >= 2) candidateNames.add(c.name.trim());
  }
  for (const cs of state.memory?.characterStates || []) {
    if (cs.name && cs.name.trim().length >= 2) candidateNames.add(cs.name.trim());
  }

  const mc = getShowbizMcProfile(state);
  const mcLowerSet = new Set(
    [mc.name, mc.realName, state.player?.name]
      .filter(Boolean)
      .map((s) => s!.trim().toLowerCase()),
  );

  const region = resolveShowbizRegion(state, phone);
  const manager = resolveShowbizManagerProfile(state, phone, economy);
  const now = Date.now();
  const nextList = [...existing];
  let addedCount = 0;

  // Trích tên bài hát nếu có trong ngoặc kép gần từ khóa ft.
  const quotedTitleMatch = recentText.match(
    /(?:bài|ca khúc|track|single|hit|demo)[^"\n]{0,24}["“]([^"”\n]{2,56})["”]/i,
  );
  const detectedTrackTitle = quotedTitleMatch?.[1]?.trim() || '';

  for (const rawName of candidateNames) {
    const lower = rawName.toLowerCase();
    if (mcLowerSet.has(lower)) continue;
    const escaped = rawName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const nearFeatRegex = new RegExp(
      `(?:${escaped}[^.\\n]{0,70}(?:feat\\.?|ft\\.|collab|góp giọng|hợp tác âm nhạc|làm nhạc chung)|(?:feat\\.?|ft\\.|collab|góp giọng|hợp tác âm nhạc|làm nhạc chung)[^.\\n]{0,70}${escaped})`,
      'i',
    );
    if (!nearFeatRegex.test(recentText)) continue;

    const alreadyExists = nextList.some(
      (c) =>
        c.partnerType === 'artist_collab' &&
        (c.partnerName.toLowerCase() === lower ||
          (c.featuringArtist || '').toLowerCase() === lower) &&
        c.status !== 'declined' &&
        c.status !== 'cancelled',
    );
    if (alreadyExists) continue;

    const isAgreed = /(?:đồng ý|chốt kèo|xác nhận|bắt tay|thu âm chung|đã nhận lời)/i.test(
      recentText,
    );
    const trackLabel = detectedTrackTitle || `Dự án Ft. cùng ${rawName}`;
    const newOffer: ShowbizContractItem = {
      id: `sb_story_ft_${now}_${addedCount}`,
      partnerType: 'artist_collab',
      partnerName: rawName,
      partnerTier: 'major',
      partnerRegion: region,
      categoryLabel: 'Featuring / Collab từ Cốt truyện (ft.)',
      roleTitle: `Lời mời Featuring "${trackLabel}" (ft. ${rawName})`,
      managerName: manager.name,
      managerRole: manager.roleTitle,
      partnerOutreachNote: `Phát hiện trực tiếp từ diễn biến cốt truyện gần nhất: đề xuất hợp tác âm nhạc (ft.) cùng ${rawName}.`,
      managerBrief: `Quản lý ${manager.name} đã ghi nhận kèo ft. cùng ${rawName} từ cốt truyện để bạn chọn bài, nhập vai trò ft. và xác nhận ngay trên Phone.`,
      termsSummary: `Hợp tác thu âm & phát hành ca khúc "${trackLabel}" (ft. ${rawName}). Chia sẻ bản quyền 25%.`,
      totalValueUsd: 55_000,
      initialOfferUsd: 55_000,
      upfrontUsd: 18_000,
      paidUsd: isAgreed ? 18_000 : 0,
      royaltyPct: 25,
      account: 'personal',
      status: isAgreed ? 'active' : 'offer',
      progressPct: isAgreed ? 20 : 0,
      durationTurns: 4,
      turnsElapsed: 0,
      negotiationRounds: 0,
      currentRound: 0,
      negotiationStatus: isAgreed ? 'agreed' : 'idle',
      deliverables: [
        {
          id: `sft_d1_${now}_${addedCount}`,
          label: `Chọn bài / gửi demo & chốt verse ft. cùng ${rawName}`,
          done: false,
          durationMinutes: 120,
        },
        {
          id: `sft_d2_${now}_${addedCount}`,
          label: `Thu âm, Mix & Master hoàn thiện bản .wav`,
          done: false,
          durationMinutes: 180,
        },
        {
          id: `sft_d3_${now}_${addedCount}`,
          label: `Phát hành Distro & đẩy chiến dịch quảng bá`,
          done: false,
          durationMinutes: 90,
        },
      ],
      fameBoostFollowers: 25_000,
      fameBoostListeners: 95_000,
      stockImpactPct: 3.5,
      region,
      createdAt: now,
      updatedAt: now,
      ...(isAgreed ? { signedAt: now } : {}),
      featuringArtist: rawName,
      featuringRole: 'Góp giọng Verse & Hook (ft.)',
      linkedTrackTitle: trackLabel,
      sourceOrigin: 'story',
    };
    nextList.unshift(newOffer);
    addedCount += 1;
    if (addedCount >= 2) break;
  }

  return { contracts: nextList.slice(0, 80), addedCount };
}

