import type {
  ArkState,
  ShowbizBusinessVenture,
  ShowbizFashionExpertReview,
  ShowbizFashionProductType,
  ShowbizLabCategory,
  ShowbizProductTier,
  ShowbizVentureProductItem,
} from '../types/ark';
import { callAiJsonOrText } from './api';

export const DEFAULT_LAB_MAX_UNITS_CAP = 10000;

export const LAB_CATEGORY_META: Record<
  ShowbizLabCategory,
  {
    id: ShowbizLabCategory;
    label: string;
    shortLabel: string;
    viLabel: string;
    badgeCls: string;
    defaultPriceUsd: number;
    defaultCostUsd: number;
    defaultQty: number;
  }
> = {
  footwear: {
    id: 'footwear',
    label: 'Footwear',
    shortLabel: 'Footwear',
    viLabel: 'Giày dép',
    badgeCls: 'bg-sky-500/20 text-sky-200 ring-sky-400/35',
    defaultPriceUsd: 260,
    defaultCostUsd: 78,
    defaultQty: 300,
  },
  apparel: {
    id: 'apparel',
    label: 'Apparel',
    shortLabel: 'Apparel',
    viLabel: 'Quần áo',
    badgeCls: 'bg-violet-500/20 text-violet-200 ring-violet-400/35',
    defaultPriceUsd: 220,
    defaultCostUsd: 64,
    defaultQty: 300,
  },
  jewelry: {
    id: 'jewelry',
    label: 'Jewelry',
    shortLabel: 'Jewelry',
    viLabel: 'Trang sức',
    badgeCls: 'bg-amber-500/20 text-amber-200 ring-amber-400/35',
    defaultPriceUsd: 195,
    defaultCostUsd: 52,
    defaultQty: 200,
  },
};

export const LAB_CATEGORIES_ORDER: ShowbizLabCategory[] = [
  'footwear',
  'apparel',
  'jewelry',
];

export const PRODUCT_TIER_META: Record<
  ShowbizProductTier,
  {
    id: ShowbizProductTier;
    label: string;
    shortLabel: string;
    badgeCls: string;
    defaultQty: number;
  }
> = {
  gr: {
    id: 'gr',
    label: 'Bản Thương Mại (GR)',
    shortLabel: 'GR',
    badgeCls: 'bg-slate-500/22 text-slate-200 ring-slate-400/35',
    defaultQty: 400,
  },
  limited: {
    id: 'limited',
    label: 'Bản Giới Hạn (Limited)',
    shortLabel: 'Limited',
    badgeCls: 'bg-amber-500/22 text-amber-200 ring-amber-400/40',
    defaultQty: 180,
  },
  collab: {
    id: 'collab',
    label: 'Collab',
    shortLabel: 'Collab',
    badgeCls: 'bg-fuchsia-500/22 text-fuchsia-200 ring-fuchsia-400/40',
    defaultQty: 240,
  },
};

export const PRODUCT_TIERS_ORDER: ShowbizProductTier[] = ['gr', 'limited', 'collab'];

export interface LabProductFormDraft {
  id?: string;
  labCategory: ShowbizLabCategory;
  tier: ShowbizProductTier;
  name: string;
  /** Footwear: Loại giày | Apparel: Loại món | Jewelry: Loại trang sức */
  itemTypeLabel: string;
  /** Apparel / Footwear: Phom dáng */
  silhouetteFit: string;
  /** Footwear: Chất liệu | Apparel: Chất liệu vải | Jewelry: Chất liệu / hoàn thiện */
  material: string;
  /** Phối màu (hỗ trợ nhiều phối màu) */
  colorPattern: string;
  /** Apparel / Footwear: Chi tiết cấu trúc & phối/giày liên kết */
  structureOrLinkedPair: string;
  /** Apparel: ID mẫu giày Footwear đang có trong BST / Wavys LAB liên kết */
  linkedFootwearId: string;
  /** Apparel: Tên mẫu giày Footwear liên kết */
  linkedFootwearName: string;
  /** Jewelry: Kích thước / chi tiết khắc */
  sizeOrEngraving: string;
  unitCostUsd: number;
  unitPriceUsd: number;
  batchQty: number;
  marketingCostUsd: number;
  operatingCostPerCycleUsd: number;
  projectMaxUnitsCap: number;
  conceptNote: string;
  imageData: string;
  thumbData: string;
}

export interface LabFootwearOption {
  id: string;
  name: string;
  ventureId?: string;
  ventureName: string;
  isCurrentVenture: boolean;
  colorPattern?: string;
  tier?: ShowbizProductTier;
}

export interface ProductFinancialSummary {
  productionSubtotalUsd: number;
  marketingCostUsd: number;
  operatingCostPerCycleUsd: number;
  totalCapitalUsd: number;
  unitTotalCostUsd: number;
  grossMarginPct: number;
  netMarginPct: number;
  projectedRevenueUsd: number;
  projectedNetProfitUsd: number;
}

export function computeProductFinancials(input: {
  unitCostUsd: number;
  unitPriceUsd: number;
  batchQty: number;
  marketingCostUsd?: number;
  operatingCostPerCycleUsd?: number;
}): ProductFinancialSummary {
  const unitCost = Math.max(0, Number(input.unitCostUsd) || 0);
  const unitPrice = Math.max(0, Number(input.unitPriceUsd) || 0);
  const qty = Math.max(0, Math.round(Number(input.batchQty) || 0));
  const marketing = Math.max(0, Number(input.marketingCostUsd) || 0);
  const operating = Math.max(0, Number(input.operatingCostPerCycleUsd) || 0);

  const productionSubtotalUsd = Number((unitCost * qty).toFixed(2));
  const totalCapitalUsd = Number((productionSubtotalUsd + marketing + operating).toFixed(2));
  const unitTotalCostUsd = qty > 0 ? totalCapitalUsd / qty : unitCost;
  const grossMarginPct =
    unitPrice > 0 ? Math.round(((unitPrice - unitCost) / unitPrice) * 100) : 0;
  const netMarginPct =
    unitPrice > 0 ? Math.round(((unitPrice - unitTotalCostUsd) / unitPrice) * 100) : 0;
  const projectedRevenueUsd = Number((unitPrice * qty).toFixed(2));
  const projectedNetProfitUsd = Number((projectedRevenueUsd - totalCapitalUsd).toFixed(2));

  return {
    productionSubtotalUsd,
    marketingCostUsd: Number(marketing.toFixed(2)),
    operatingCostPerCycleUsd: Number(operating.toFixed(2)),
    totalCapitalUsd,
    unitTotalCostUsd: Number(unitTotalCostUsd.toFixed(2)),
    grossMarginPct,
    netMarginPct,
    projectedRevenueUsd,
    projectedNetProfitUsd,
  };
}

export function computeItemTotalCapitalUsd(
  item: Pick<
    ShowbizVentureProductItem,
    'unitCostUsd' | 'batchQty' | 'marketingCostUsd' | 'operatingCostPerCycleUsd'
  >,
): number {
  const prod = Math.max(0, Number(item.unitCostUsd) || 0) * Math.max(0, Math.round(item.batchQty || 0));
  const mkt = Math.max(0, Number(item.marketingCostUsd) || 0);
  const op = Math.max(0, Number(item.operatingCostPerCycleUsd) || 0);
  return Number((prod + mkt + op).toFixed(2));
}

const JEWELRY_REGEX =
  /(nhẫn|ring|dây chuyền|vòng cổ|necklace|chain|pendant|choker|vòng tay|lắc tay|bracelet|bangle|cuff|khuyên tai|bông tai|earring|stud|hoop|grillz|charm|brooch|ghim cài|trang sức|jewelry|jewellery|bạc\s*925|sterling\s*925|vàng\s*18k|vàng\s*14k|18k\s*gold|rhodium|patina|mặt dây)/i;

const FOOTWEAR_REGEX =
  /(giày|sneaker|boot|boots|loafer|runner|trainer|clog|mule|slide|sandal|slip-?on|derby|oxford|tabi|footwear|high-?top|low-?top|mid-?top|midsole|outsole|đế giày|mũi giày|lưỡi gà|gót giày|phom giày)/i;

const BOTTOMS_REGEX =
  /(quần|trouser|pant|pants|jean|denim|cargo|short|shorts|chân váy|váy|skirt|đầm|dress|tracksuit|set\s+đồ|bộ\s+đồ|suit|jumpsuit)/i;

export function inferLabCategoryFromItem(
  item: Pick<
    ShowbizVentureProductItem,
    'labCategory' | 'productType' | 'subStyle' | 'itemTypeLabel' | 'name' | 'material'
  >,
): ShowbizLabCategory {
  if (
    item.labCategory === 'footwear' ||
    item.labCategory === 'apparel' ||
    item.labCategory === 'jewelry'
  ) {
    return item.labCategory;
  }
  const hay = `${item.name || ''} ${item.itemTypeLabel || ''} ${item.subStyle || ''} ${item.material || ''}`;
  if (item.productType === 'shoes' || FOOTWEAR_REGEX.test(hay)) {
    return 'footwear';
  }
  if (item.productType === 'accessories' && JEWELRY_REGEX.test(hay)) {
    return 'jewelry';
  }
  if (JEWELRY_REGEX.test(hay)) {
    return 'jewelry';
  }
  if (item.productType === 'accessories') {
    return 'jewelry';
  }
  return 'apparel';
}

export function mapLabCategoryToProductType(
  labCategory: ShowbizLabCategory,
  itemTypeLabel?: string,
  name?: string,
): ShowbizFashionProductType {
  if (labCategory === 'footwear') return 'shoes';
  if (labCategory === 'jewelry') return 'accessories';
  const hay = `${itemTypeLabel || ''} ${name || ''}`;
  if (BOTTOMS_REGEX.test(hay)) return 'bottoms_set';
  return 'tops';
}

export function getFashionLineLabelForItem(
  item: Pick<ShowbizVentureProductItem, 'labCategory' | 'productType' | 'subStyle' | 'itemTypeLabel' | 'name' | 'material'>,
): string {
  const cat = inferLabCategoryFromItem(item);
  return `${LAB_CATEGORY_META[cat].label} (${LAB_CATEGORY_META[cat].viLabel})`;
}

/**
 * Thu thập danh sách tất cả mẫu giày Footwear đang có trong BST hiện tại,
 * danh sách mẫu nháp hiện tại (nếu có) và các BST Wavys LAB khác để liên kết cho Apparel.
 */
export function collectAvailableLabFootwearOptions(params: {
  ventures?: ShowbizBusinessVenture[];
  currentVentureId?: string;
  currentVentureName?: string;
  extraDraftItems?: ShowbizVentureProductItem[];
}): LabFootwearOption[] {
  const { ventures = [], currentVentureId, currentVentureName, extraDraftItems = [] } = params;
  const out: LabFootwearOption[] = [];
  const seenIds = new Set<string>();

  const pushIfFootwear = (
    it: ShowbizVentureProductItem,
    meta: { ventureId?: string; ventureName: string; isCurrentVenture: boolean },
  ) => {
    const cleanName = (it.name || '').trim();
    if (!cleanName || !it.id) return;
    if (inferLabCategoryFromItem(it) !== 'footwear') return;
    if (seenIds.has(it.id)) return;
    seenIds.add(it.id);
    out.push({
      id: it.id,
      name: cleanName,
      ventureId: meta.ventureId,
      ventureName: meta.ventureName,
      isCurrentVenture: meta.isCurrentVenture,
      ...(it.colorPattern ? { colorPattern: it.colorPattern } : {}),
      ...(it.tier ? { tier: it.tier } : {}),
    });
  };

  // 1. Current venture Footwear items first
  if (currentVentureId) {
    const cur = ventures.find((v) => v.id === currentVentureId);
    if (cur && Array.isArray(cur.items)) {
      for (const it of cur.items) {
        pushIfFootwear(it, {
          ventureId: cur.id,
          ventureName: cur.name,
          isCurrentVenture: true,
        });
      }
    }
  }

  // 2. Draft Footwear items in the active New BST form
  for (const it of extraDraftItems) {
    pushIfFootwear(it, {
      ventureId: currentVentureId,
      ventureName: currentVentureName?.trim() || 'BST đang tạo',
      isCurrentVenture: true,
    });
  }

  // 3. Other Wavys LAB / fashion ventures
  for (const v of ventures) {
    if (v.status === 'exited') continue;
    if (currentVentureId && v.id === currentVentureId) continue;
    if (!Array.isArray(v.items) || v.items.length === 0) continue;
    for (const it of v.items) {
      pushIfFootwear(it, {
        ventureId: v.id,
        ventureName: v.name,
        isCurrentVenture: false,
      });
    }
  }

  return out;
}

/**
 * Tự động khớp mẫu giày Footwear sẵn có khi văn bản mô tả Apparel nhắc tới tên mẫu giày.
 */
export function matchFootwearOptionFromText(
  text: string,
  options: LabFootwearOption[],
): LabFootwearOption | null {
  const hay = (text || '').toLowerCase();
  if (!hay || options.length === 0) return null;
  // Prefer exact full name match (longest name first)
  const sorted = [...options].sort((a, b) => b.name.length - a.name.length);
  for (const opt of sorted) {
    const low = opt.name.toLowerCase();
    if (low.length >= 3 && hay.includes(low)) return opt;
  }
  return null;
}

/**
 * Giải quyết tên hiển thị mới nhất của giày Footwear liên kết (ưu tiên tìm theo ID trong ventures, fallback sang linkedFootwearName đã lưu).
 */
export function resolveLinkedFootwearDisplayName(
  item: Pick<ShowbizVentureProductItem, 'linkedFootwearId' | 'linkedFootwearName'>,
  ventures?: ShowbizBusinessVenture[],
): string {
  if (item.linkedFootwearId && Array.isArray(ventures)) {
    for (const v of ventures) {
      const found = (v.items || []).find((x) => x.id === item.linkedFootwearId);
      if (found && found.name.trim()) return found.name.trim();
    }
  }
  return (item.linkedFootwearName || '').trim();
}

/**
 * Tạo state form sạch tuyệt đối khi bấm "Tạo mẫu mới" hoặc "Đổi danh mục".
 * Không giữ lại tên, phom dáng, chất liệu, chi tiết, phối màu hay ảnh của món trước.
 */
export function createCleanLabDraft(
  category: ShowbizLabCategory,
  options?: {
    projectMaxUnitsCap?: number;
    remainingUnits?: number;
  },
): LabProductFormDraft {
  const meta = LAB_CATEGORY_META[category];
  const cap =
    typeof options?.projectMaxUnitsCap === 'number' && options.projectMaxUnitsCap > 0
      ? Math.round(options.projectMaxUnitsCap)
      : DEFAULT_LAB_MAX_UNITS_CAP;
  const qty =
    typeof options?.remainingUnits === 'number' && options.remainingUnits > 0
      ? Math.min(meta.defaultQty, Math.max(1, options.remainingUnits))
      : meta.defaultQty;

  return {
    labCategory: category,
    tier: 'gr',
    name: '',
    itemTypeLabel: '',
    silhouetteFit: '',
    material: '',
    colorPattern: '',
    structureOrLinkedPair: '',
    linkedFootwearId: '',
    linkedFootwearName: '',
    sizeOrEngraving: '',
    unitCostUsd: meta.defaultCostUsd,
    unitPriceUsd: meta.defaultPriceUsd,
    batchQty: qty,
    marketingCostUsd: 0,
    operatingCostPerCycleUsd: 0,
    projectMaxUnitsCap: cap,
    conceptNote: '',
    imageData: '',
    thumbData: '',
  };
}

/**
 * Nạp dữ liệu an toàn từ mẫu cũ (hoặc mẫu mới) vào form chỉnh sửa.
 * Mọi field mới bị thiếu đều fallback an toàn, không lỗi render.
 */
export function createLabDraftFromItem(
  item: ShowbizVentureProductItem,
  projectMaxUnitsCap = DEFAULT_LAB_MAX_UNITS_CAP,
): LabProductFormDraft {
  const cat = inferLabCategoryFromItem(item);
  const tier: ShowbizProductTier =
    item.tier === 'limited' || item.tier === 'collab' ? item.tier : 'gr';
  const fallbackDetails = item.imageMeta?.keyDetails || '';

  return {
    id: item.id,
    labCategory: cat,
    tier,
    name: item.name || '',
    itemTypeLabel: item.itemTypeLabel || item.subStyle || '',
    silhouetteFit: cat === 'jewelry' ? '' : item.silhouetteFit || '',
    material: item.material || item.imageMeta?.styleOrMaterial || '',
    colorPattern: item.colorPattern || item.imageMeta?.colors || '',
    structureOrLinkedPair:
      cat === 'jewelry' ? '' : item.structureOrLinkedPair || fallbackDetails,
    linkedFootwearId: cat === 'apparel' ? item.linkedFootwearId || '' : '',
    linkedFootwearName: cat === 'apparel' ? item.linkedFootwearName || '' : '',
    sizeOrEngraving: cat === 'jewelry' ? item.sizeOrEngraving || fallbackDetails : '',
    unitCostUsd: Math.max(0, Number(item.unitCostUsd) || 0),
    unitPriceUsd: Math.max(1, Number(item.unitPriceUsd) || 1),
    batchQty: Math.max(1, Math.round(Number(item.batchQty) || 1)),
    marketingCostUsd: Math.max(0, Number(item.marketingCostUsd) || 0),
    operatingCostPerCycleUsd: Math.max(0, Number(item.operatingCostPerCycleUsd) || 0),
    projectMaxUnitsCap: Math.max(50, Math.round(projectMaxUnitsCap || DEFAULT_LAB_MAX_UNITS_CAP)),
    conceptNote: item.conceptNote || item.imageMeta?.caption || '',
    imageData: item.imageData || '',
    thumbData: item.thumbData || '',
  };
}

export function buildVentureProductItemFromLabDraft(
  draft: LabProductFormDraft,
  meta: {
    id?: string;
    soldQty?: number;
    origin?: ShowbizVentureProductItem['origin'];
    storyDateLabel?: string;
    releaseStatus?: 'unreleased' | 'released';
    salesLocked?: boolean;
    fashionHouseId?: string;
    fashionHouseName?: string;
    expertReview?: ShowbizFashionExpertReview;
  } = {},
): ShowbizVentureProductItem {
  const cat = draft.labCategory;
  const cleanName = draft.name.trim().slice(0, 90);
  const cleanType = draft.itemTypeLabel.trim().slice(0, 64);
  const cleanFit = cat === 'jewelry' ? '' : draft.silhouetteFit.trim().slice(0, 96);
  const cleanMaterial = draft.material.trim().slice(0, 140);
  const cleanColor = draft.colorPattern.trim().slice(0, 140);
  const cleanStructure = cat === 'jewelry' ? '' : draft.structureOrLinkedPair.trim().slice(0, 180);
  const cleanLinkedFootwearId =
    cat === 'apparel' ? (draft.linkedFootwearId || '').trim().slice(0, 80) : '';
  const cleanLinkedFootwearName =
    cat === 'apparel' ? (draft.linkedFootwearName || '').trim().slice(0, 96) : '';
  const cleanSizeEngraving = cat === 'jewelry' ? draft.sizeOrEngraving.trim().slice(0, 180) : '';
  const cleanConcept = draft.conceptNote.trim().slice(0, 360);

  const productType = mapLabCategoryToProductType(cat, cleanType, cleanName);
  const subStyle =
    [cleanType, cleanFit].filter(Boolean).join(' · ').slice(0, 64) ||
    LAB_CATEGORY_META[cat].viLabel;
  const rawKeyDetails = cat === 'jewelry' ? cleanSizeEngraving : cleanStructure;
  const keyDetails =
    cat === 'apparel' &&
    cleanLinkedFootwearName &&
    !rawKeyDetails.toLowerCase().includes(cleanLinkedFootwearName.toLowerCase())
      ? [rawKeyDetails, `Phối giày: ${cleanLinkedFootwearName}`].filter(Boolean).join(' · ').slice(0, 220)
      : rawKeyDetails;
  const unitCostUsd = Number(Math.max(0, Number(draft.unitCostUsd) || 0).toFixed(2));
  const unitPriceUsd = Number(Math.max(1, Number(draft.unitPriceUsd) || 1).toFixed(2));
  const batchQty = Math.max(1, Math.round(Number(draft.batchQty) || 1));
  const marketingCostUsd = Number(Math.max(0, Number(draft.marketingCostUsd) || 0).toFixed(2));
  const operatingCostPerCycleUsd = Number(
    Math.max(0, Number(draft.operatingCostPerCycleUsd) || 0).toFixed(2),
  );
  const resolvedReleaseStatus: 'unreleased' | 'released' =
    meta.releaseStatus === 'released' ? 'released' : 'unreleased';
  const soldQty =
    resolvedReleaseStatus === 'released'
      ? Math.min(batchQty, Math.max(0, Math.round(meta.soldQty || 0)))
      : 0;

  return {
    id:
      meta.id ||
      draft.id ||
      `vitem_lab_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name: cleanName,
    productType,
    labCategory: cat,
    tier: draft.tier,
    subStyle,
    ...(cleanType ? { itemTypeLabel: cleanType } : {}),
    ...(cleanFit ? { silhouetteFit: cleanFit } : {}),
    ...(cleanStructure ? { structureOrLinkedPair: cleanStructure } : {}),
    ...(cleanLinkedFootwearId ? { linkedFootwearId: cleanLinkedFootwearId } : {}),
    ...(cleanLinkedFootwearName ? { linkedFootwearName: cleanLinkedFootwearName } : {}),
    ...(cleanSizeEngraving ? { sizeOrEngraving: cleanSizeEngraving } : {}),
    unitPriceUsd,
    unitCostUsd,
    batchQty,
    soldQty,
    releaseStatus: resolvedReleaseStatus,
    ...(meta.salesLocked === true ? { salesLocked: true } : {}),
    ...(marketingCostUsd > 0 ? { marketingCostUsd } : {}),
    ...(operatingCostPerCycleUsd > 0 ? { operatingCostPerCycleUsd } : {}),
    origin: meta.origin || 'custom_design',
    ...(cleanMaterial ? { material: cleanMaterial } : {}),
    ...(cleanColor ? { colorPattern: cleanColor } : {}),
    styleVibe: PRODUCT_TIER_META[draft.tier].label,
    ...(cleanConcept ? { conceptNote: cleanConcept } : {}),
    ...(meta.expertReview ? { expertReview: meta.expertReview } : {}),
    ...(resolvedReleaseStatus === 'released' && meta.storyDateLabel
      ? { releasedStoryDate: meta.storyDateLabel }
      : {}),
    ...(meta.fashionHouseId ? { fashionHouseId: meta.fashionHouseId } : {}),
    ...(meta.fashionHouseName ? { fashionHouseName: meta.fashionHouseName } : {}),
    ...(draft.imageData ? { imageData: draft.imageData } : {}),
    ...(draft.thumbData ? { thumbData: draft.thumbData } : {}),
    imageMeta: {
      objectType: `${LAB_CATEGORY_META[cat].label} · ${subStyle}`,
      ...(cleanColor ? { colors: cleanColor } : {}),
      ...(cleanMaterial ? { styleOrMaterial: cleanMaterial } : {}),
      ...(keyDetails ? { keyDetails } : {}),
      ...(cleanConcept ? { caption: cleanConcept } : {}),
    },
  };
}

// ============================================================================
// SMART SPLIT / PASTE PARSER (RULE-BASED INSTANT + OPTIONAL AI REFINEMENT)
// ============================================================================

export interface ParsedLabProductCandidate {
  tempId: string;
  selected: boolean;
  draft: LabProductFormDraft;
  priceEstimatedFromSet?: boolean;
  sourceExcerpt?: string;
}

export interface SmartSplitParseResult {
  items: ParsedLabProductCandidate[];
  dropConceptNote: string;
  detectedDropName?: string;
  detectedSetPriceUsd?: number;
  warnings: string[];
  source: 'local' | 'ai';
}

function cleanMarkdown(s: string): string {
  return s
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^#+\s*/gm, '')
    .trim();
}

function parseUsdFromText(text: string): number | null {
  // Matches: $320, $1,250, $280 - $340, 320$, 320 USD
  const rangeMatch = text.match(
    /(?:\$|USD\s*)(\d{1,3}(?:[.,]\d{3})+|\d+(?:\.\d+)?)\s*[-–~]\s*(?:\$|USD\s*)?(\d{1,3}(?:[.,]\d{3})+|\d+(?:\.\d+)?)/i,
  );
  if (rangeMatch) {
    const a = normalizeNumberToken(rangeMatch[1]);
    const b = normalizeNumberToken(rangeMatch[2]);
    if (a > 0 && b > 0) return Math.round((a + b) / 2);
  }
  const dollarFirst = text.match(/(?:\$|USD\s*)(\d{1,3}(?:[.,]\d{3})+|\d+(?:\.\d+)?)(?:\s*(k|K))?/i);
  if (dollarFirst) {
    let val = normalizeNumberToken(dollarFirst[1]);
    if (dollarFirst[2]) val *= 1000;
    if (val >= 5 && val <= 500_000) return Math.round(val);
  }
  const dollarAfter = text.match(/(\d{1,3}(?:[.,]\d{3})+|\d+(?:\.\d+)?)\s*(k|K)?\s*(?:\$|USD)\b/i);
  if (dollarAfter) {
    let val = normalizeNumberToken(dollarAfter[1]);
    if (dollarAfter[2]) val *= 1000;
    if (val >= 5 && val <= 500_000) return Math.round(val);
  }
  return null;
}

function normalizeNumberToken(raw: string): number {
  const trimmed = raw.trim();
  // Distinguish thousands separator like 1.200 or 1,200 from decimal like 19.5
  if (/^\d{1,3}([.,]\d{3})+$/.test(trimmed)) {
    return Number(trimmed.replace(/[.,]/g, '')) || 0;
  }
  return Number(trimmed.replace(/,/g, '')) || 0;
}

function detectCategoryFromText(text: string): ShowbizLabCategory {
  const t = text.toLowerCase();
  let jewelryScore = 0;
  let footwearScore = 0;
  let apparelScore = 0;

  const jewelryPatterns: Array<[RegExp, number]> = [
    [/(nhẫn|signet\s*ring|band\s*ring|\bring\b)/i, 5],
    [/(dây chuyền|vòng cổ|necklace|cuban\s*chain|\bchain\b|pendant|choker|mặt dây)/i, 5],
    [/(vòng tay|lắc tay|bracelet|bangle|\bcuff\b)/i, 5],
    [/(khuyên tai|bông tai|earring|ear\s*cuff|hoop)/i, 5],
    [/(grillz|charm|brooch|ghim cài|trang sức|jewelry|jewellery)/i, 6],
    [/(bạc\s*925|sterling\s*925|vàng\s*18k|vàng\s*14k|18k|rhodium|patina|khắc\s*laser|khắc\s*chữ|đính đá|men đen)/i, 3],
  ];

  const footwearPatterns: Array<[RegExp, number]> = [
    [/(giày|sneaker|boots?|loafer|runner|trainer|clog|mule|slide|sandal|footwear|tabi|derby|oxford)/i, 6],
    [/(midsole|outsole|vibram|đế răng cưa|đế cao su|đế giày|mũi giày|lưỡi gà|gót giày|phom giày|cổ cao|cổ thấp)/i, 4],
    [/(đôi\s*giày|\bpair\b|\bsize\s*(3[5-9]|4[0-6])\b)/i, 2],
  ];

  const apparelPatterns: Array<[RegExp, number]> = [
    [/(áo khoác|parka|jacket|bomber|blazer|trench|coat|windbreaker|varsity|anorak|cardigan|gile|vest)/i, 6],
    [/(áo thun|t-?shirt|\btee\b|polo|sơ mi|shirt|hoodie|sweatshirt|sweater|knit|tank\s*top|croptop|long-?sleeve)/i, 6],
    [/(quần|trousers?|pants?|cargo|denim|jeans?|shorts?|track\s*pants?|chân váy|váy|skirt|đầm|dress|tracksuit)/i, 6],
    [/(vải|nylon|cotton|french\s*terry|gsm|lót lụa|chống nước|dệt kim|denim\s*\d+oz|boxy|oversized|relaxed|straight\s*leg|cắt may|đường may|gấu áo|ống quần)/i, 3],
  ];

  for (const [rx, w] of jewelryPatterns) if (rx.test(t)) jewelryScore += w;
  for (const [rx, w] of footwearPatterns) if (rx.test(t)) footwearScore += w;
  for (const [rx, w] of apparelPatterns) if (rx.test(t)) apparelScore += w;

  // Guard: Apparel descriptions often mention "phối cùng giày Wabyss 01" — don't let linked-shoe mentions misclassify Apparel as Footwear!
  if (
    apparelScore >= 5 &&
    /(phối cùng giày|phối với giày|đi cùng giày|ăn khớp với giày|giày liên kết|pair with|match.*shoe)/i.test(t)
  ) {
    footwearScore = Math.max(0, footwearScore - 6);
  }

  if (jewelryScore >= footwearScore && jewelryScore >= apparelScore && jewelryScore > 0) {
    return 'jewelry';
  }
  if (footwearScore > apparelScore && footwearScore > 0) {
    return 'footwear';
  }
  return 'apparel';
}

function normalizeTierValue(raw: unknown): ShowbizProductTier | null {
  if (typeof raw !== 'string') return null;
  const low = raw.trim().toLowerCase();
  if (!low) return null;
  if (/(^|\b)(limited|bản giới hạn|phiên bản giới hạn|giới hạn|độc bản)(\b|$)/i.test(low)) {
    return 'limited';
  }
  if (/(^|\b)(collab|collaboration|hợp tác)(\b|$)/i.test(low)) {
    return 'collab';
  }
  if (/(^|\b)(gr|general\s*release|thương mại|bản thương mại)(\b|$)/i.test(low)) {
    return 'gr';
  }
  return null;
}

function detectTierFromText(text: string, headerText = ''): ShowbizProductTier {
  // 1. Explicit labeled tier line always takes highest priority (e.g. "Phân hạng: Limited", "Tier: GR")
  const explicitLabel = text.match(
    /(?:^|\n)\s*[-•*▪▫+]?\s*(?:phân hạng|tier|hạng|phiên bản|edition)\s*[:：\-—]\s*([^\n]+)/i,
  );
  if (explicitLabel?.[1]) {
    const normalized = normalizeTierValue(explicitLabel[1]);
    if (normalized) return normalized;
  }

  // 2. Explicit tag inside header like "(Limited)", "[Limited]", "— Limited"
  if (headerText) {
    if (/(?:\(|\[|—|–|-|\|)\s*(?:limited(?:\s*edition)?|bản giới hạn|giới hạn|độc bản)/i.test(headerText)) {
      return 'limited';
    }
    if (/(?:\(|\[|—|–|-|\|)\s*(?:collab|collaboration)/i.test(headerText)) {
      return 'collab';
    }
    if (/(?:\(|\[|—|–|-|\|)\s*(?:gr|bản thương mại|general\s*release)\b/i.test(headerText)) {
      return 'gr';
    }
  }

  const hasLimitedSignal =
    /(limited(?:\s*edition)?|bản giới hạn|phiên bản giới hạn|giới hạn|siêu giới hạn|số lượng có hạn|đánh số|numbered|001\s*[-–/]\s*\d+|exclusive|collector|capsule|f&f|friends\s*&\s*family|runway\s*edition|độc bản)/i.test(
      text,
    );
  // Strict collab detection: avoid matching "kết hợp cùng giày" or case-insensitive "x ..." measurements
  const hasCollabSignal =
    /(collab|collaboration|hợp tác\s+(?:với|cùng)\s+(?!giày|đôi|set|mẫu))/i.test(text) ||
    /(?:×|\bx)\s+[A-Z][A-Za-z0-9&'.-]{2,}/.test(text);

  if (hasLimitedSignal && !hasCollabSignal) return 'limited';
  if (hasCollabSignal && !hasLimitedSignal) return 'collab';
  if (hasLimitedSignal && hasCollabSignal) {
    // If header explicitly mentions Limited, keep Limited; otherwise Collab
    return /(limited|giới hạn|độc bản)/i.test(headerText) ? 'limited' : 'collab';
  }
  return 'gr';
}

function inferItemTypeLabel(category: ShowbizLabCategory, title: string, body: string): string {
  const combined = `${title} ${body}`;
  if (category === 'jewelry') {
    const map: Array<[RegExp, string]> = [
      [/(grillz)/i, 'Grillz'],
      [/(nhẫn|signet\s*ring|band\s*ring|\bring\b)/i, 'Nhẫn'],
      [/(dây chuyền|vòng cổ|necklace|chain|pendant|choker|mặt dây)/i, 'Dây chuyền'],
      [/(vòng tay|lắc tay|bracelet|bangle|\bcuff\b)/i, 'Vòng tay'],
      [/(khuyên tai|bông tai|earring|ear\s*cuff|hoop)/i, 'Khuyên tai'],
      [/(charm|móc khóa|keychain)/i, 'Charm'],
      [/(brooch|ghim cài)/i, 'Ghim cài (Brooch)'],
    ];
    for (const [rx, label] of map) if (rx.test(combined)) return label;
    return 'Trang sức';
  }
  if (category === 'footwear') {
    const map: Array<[RegExp, string]> = [
      [/(chelsea\s*boot|combat\s*boot|boot|boots)/i, 'Boots'],
      [/(loafer)/i, 'Loafer'],
      [/(clog|mule)/i, 'Mule / Clog'],
      [/(runner|running)/i, 'Chunky Runner'],
      [/(high-?top|cổ cao)/i, 'Sneaker High-Top'],
      [/(low-?top|cổ thấp)/i, 'Sneaker Low-Top'],
      [/(sneaker|trainer|giày)/i, 'Sneaker'],
    ];
    for (const [rx, label] of map) if (rx.test(combined)) return label;
    return 'Sneaker';
  }
  // Apparel
  const apparelMap: Array<[RegExp, string]> = [
    [/(parka)/i, 'Áo khoác / Parka'],
    [/(trench|măng tô)/i, 'Áo khoác Trench'],
    [/(bomber|varsity)/i, 'Áo khoác Bomber'],
    [/(blazer|suit\s*jacket)/i, 'Blazer'],
    [/(áo khoác|jacket|shell|windbreaker|anorak|coat)/i, 'Áo khoác'],
    [/(hoodie)/i, 'Hoodie'],
    [/(sweatshirt|sweater|len|knit|cardigan)/i, 'Sweater / Knit'],
    [/(sơ mi|shirt)/i, 'Áo sơ mi'],
    [/(áo thun|t-?shirt|\btee\b|long-?sleeve)/i, 'Áo thun'],
    [/(quần cargo|cargo\s*pant)/i, 'Quần Cargo'],
    [/(quần jean|denim\s*pant|selvedge)/i, 'Quần Denim'],
    [/(quần âu|trousers?|tailored\s*pant)/i, 'Quần âu'],
    [/(quần short|shorts)/i, 'Quần Short'],
    [/(quần|pants?)/i, 'Quần'],
    [/(tracksuit|set\s+đồ|bộ\s+đồ)/i, 'Set Outfit'],
    [/(đầm|váy|dress|skirt)/i, 'Đầm / Váy'],
  ];
  for (const [rx, label] of apparelMap) if (rx.test(combined)) return label;
  return 'Áo / Trang phục';
}

function extractLabeledField(lines: string[], labelRegex: RegExp): string {
  const hits: string[] = [];
  for (const rawLine of lines) {
    const line = rawLine.replace(/^[-•*▪▫+]\s*/, '').trim();
    const match = line.match(labelRegex);
    if (match && match[1]) {
      const val = match[1].trim();
      if (val) hits.push(val);
    }
  }
  return hits.join('; ');
}

function extractBatchQtyFromText(text: string): number | null {
  // Check numbered series like 001-250 or 001/500
  const seriesMatch = text.match(/\b0{1,3}1\s*[-–/]\s*(\d{2,5})\b/);
  if (seriesMatch) {
    const n = Number(seriesMatch[1]);
    if (n >= 1 && n <= 100_000) return n;
  }
  // Check explicit quantity phrases (supports Vietnamese Apparel/Limited phrasing like "Giới hạn chỉ 150 chiếc", "SL: 80 áo", "Limited 120 sp")
  const qtyPatterns = [
    /(?:số lượng|sl\s*lô|sl|quy mô|giới hạn|limited(?:\s*to)?|edition\s*of|batch|sản xuất)\s*[:：]?\s*(?:chỉ|khoảng|đúng|tối đa)?\s*(\d{1,3}(?:[.,]\d{3})+|\d{1,5})\s*(?:sp|sản phẩm|chiếc|cái|áo|quần|bộ|set|đôi|món|pcs|pieces|units|pairs)?/i,
    /\b(\d{1,3}(?:[.,]\d{3})+|\d{1,5})\s*(?:sp|sản phẩm|chiếc|cái|áo|quần|bộ|đôi|món|pcs|pieces|units|pairs)\b/i,
  ];
  for (const rx of qtyPatterns) {
    const m = text.match(rx);
    if (m && m[1]) {
      const n = normalizeNumberToken(m[1]);
      if (n >= 1 && n <= 100_000) return Math.round(n);
    }
  }
  return null;
}

function extractSetPriceFromText(text: string): number | null {
  const lines = text.split(/\r?\n/);
  for (const line of lines) {
    if (/(full\s*set|trọn bộ|nguyên set|cả set|combo|giá set|set\s*price|toàn bộ)/i.test(line)) {
      const p = parseUsdFromText(line);
      if (p && p >= 40) return p;
    }
  }
  return null;
}

function isProductHeaderLine(line: string): boolean {
  const clean = cleanMarkdown(line).trim();
  if (!clean || clean.length < 3) return false;
  // Explicit product prefix: Sản phẩm 1:, SP 2 —, Mẫu 1:, Món 1:, Item 1:, Product 1:, Look 1:
  if (
    /^(?:sản phẩm|sp|mẫu|món|item|product|look|piece|sku)\s*#?\s*\d{1,2}\s*[:：\-—–.)]/i.test(
      clean,
    )
  ) {
    return true;
  }
  // Numbered heading: "1. Obsidian Parka — Áo khoác..." or "1) Wabyss Ring"
  if (/^\d{1,2}\s*[.)]\s+\S/.test(clean)) {
    // Reject obvious sub-bullet labels like "1. Chất liệu: ..."
    if (
      /^\d{1,2}\s*[.)]\s*(?:chất liệu|phom|phối màu|màu sắc|chi tiết|giá|số lượng|kích thước|khắc|ghi chú|mô tả)\b/i.test(
        clean,
      )
    ) {
      return false;
    }
    return true;
  }
  // Category bracket header: "[Apparel] ..." or "[Jewelry] ..."
  if (/^\[(?:apparel|jewelry|footwear|quần áo|trang sức|giày dép)\]/i.test(clean)) {
    return true;
  }
  return false;
}

function isOutroOrSummaryBlock(header: string): boolean {
  return /^(?:ghi chú|lưu ý|tổng kết|tổng hợp|gợi ý phối|bối cảnh|chiến lược|giá trọn bộ|combo|full set|set gợi ý|concept chung|tổng quan)/i.test(
    cleanMarkdown(header).trim(),
  );
}

function cleanProductTitle(rawHeader: string): {
  title: string;
  subtitleHint: string;
} {
  let s = cleanMarkdown(rawHeader)
    .replace(/^(?:sản phẩm|sp|mẫu|món|item|product|look|piece|sku)\s*#?\s*\d{1,2}\s*[:：\-—–.)]?\s*/i, '')
    .replace(/^\d{1,2}\s*[.)]\s+/, '')
    .replace(/^\[(?:apparel|jewelry|footwear|quần áo|trang sức|giày dép)\]\s*/i, '')
    .trim();

  // Strip trailing parenthetical price/tier like "($320)" or "(Limited)"
  s = s
    .replace(/\s*\([^)]*(?:\$|USD|limited|collab|\bGR\b)[^)]*\)\s*$/i, '')
    .trim();

  // Split "Tên mẫu — Loại món / mô tả ngắn" or "Tên mẫu: Mô tả"
  let title = s;
  let subtitleHint = '';
  const emDashIdx = s.search(/\s+[—–]\s+|\s+-\s+/);
  if (emDashIdx > 2) {
    title = s.slice(0, emDashIdx).trim();
    subtitleHint = s.slice(emDashIdx).replace(/^\s*[—–-]\s*/, '').trim();
  } else {
    const colonIdx = s.indexOf(':');
    if (colonIdx > 2 && colonIdx < 60) {
      title = s.slice(0, colonIdx).trim();
      subtitleHint = s.slice(colonIdx + 1).trim();
    }
  }
  // Remove trailing price tokens from title
  title = title.replace(/\s*[-–—|·]?\s*(?:\$|USD\s*)\d[\d.,]*(?:\s*[-–~]\s*\$?\d[\d.,]*)?\s*$/i, '').trim();
  return { title: title.slice(0, 90), subtitleHint };
}

function estimateCostFromPrice(
  priceUsd: number,
  category: ShowbizLabCategory,
  tier: ShowbizProductTier,
): number {
  const baseRatio =
    category === 'footwear' ? 0.31 : category === 'jewelry' ? 0.27 : 0.29;
  const tierAdj = tier === 'limited' ? 0.03 : tier === 'collab' ? 0.02 : 0;
  return Math.max(8, Math.round(priceUsd * (baseRatio + tierAdj)));
}

export function parseLabIdeaText(
  rawText: string,
  options?: { defaultMaxUnitsCap?: number; footwearOptions?: LabFootwearOption[] },
): SmartSplitParseResult {
  const maxUnitsCap = options?.defaultMaxUnitsCap || DEFAULT_LAB_MAX_UNITS_CAP;
  const footwearOptions = options?.footwearOptions || [];
  const text = (rawText || '').trim();
  if (!text) {
    return {
      items: [],
      dropConceptNote: '',
      warnings: ['Chưa có nội dung văn bản để tách.'],
      source: 'local',
    };
  }

  const lines = text.split(/\r?\n/);
  const introLines: string[] = [];
  const outroLines: string[] = [];
  const rawBlocks: Array<{ header: string; bodyLines: string[] }> = [];

  let currentBlock: { header: string; bodyLines: string[] } | null = null;
  let inOutro = false;

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      if (currentBlock) currentBlock.bodyLines.push('');
      continue;
    }

    if (isProductHeaderLine(trimmed)) {
      if (isOutroOrSummaryBlock(trimmed)) {
        if (currentBlock) {
          rawBlocks.push(currentBlock);
          currentBlock = null;
        }
        inOutro = true;
        outroLines.push(cleanMarkdown(trimmed));
        continue;
      }
      inOutro = false;
      if (currentBlock) rawBlocks.push(currentBlock);
      currentBlock = { header: trimmed, bodyLines: [] };
      continue;
    }

    if (!currentBlock && isOutroOrSummaryBlock(trimmed) && rawBlocks.length > 0) {
      inOutro = true;
      outroLines.push(cleanMarkdown(trimmed));
      continue;
    }

    if (inOutro) {
      outroLines.push(cleanMarkdown(trimmed));
    } else if (currentBlock) {
      currentBlock.bodyLines.push(trimmed);
    } else {
      introLines.push(cleanMarkdown(trimmed));
    }
  }
  if (currentBlock) rawBlocks.push(currentBlock);

  // Fallback splitter: if no explicit numbered/Sản phẩm headers were found, try splitting paragraphs by blank lines where first line looks like a titled item ("Tên — mô tả" or "**Tên**")
  if (rawBlocks.length === 0) {
    const paragraphs = text
      .split(/\n\s*\n+/)
      .map((p) => p.trim())
      .filter(Boolean);
    const candidateBlocks: Array<{ header: string; bodyLines: string[] }> = [];
    const nonProductIntro: string[] = [];

    paragraphs.forEach((p, idx) => {
      const pLines = p.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const first = pLines[0] || '';
      const hasProductSignal =
        FOOTWEAR_REGEX.test(p) ||
        JEWELRY_REGEX.test(p) ||
        /(áo|quần|parka|hoodie|jacket|shirt|tee|denim|trouser|blazer|bomber|vest|đầm|váy)/i.test(p) ||
        parseUsdFromText(p) !== null;
      const looksLikeIntro =
        idx === 0 &&
        paragraphs.length > 1 &&
        /(bộ sưu tập|bst|collection|drop|concept|bối cảnh|tổng quan|cảm hứng)/i.test(first) &&
        !/(?:—|–)\s*(?:áo|quần|giày|nhẫn|dây chuyền|vòng|khuyên|parka|hoodie|sneaker)/i.test(first);

      if (looksLikeIntro || !hasProductSignal || isOutroOrSummaryBlock(first)) {
        nonProductIntro.push(cleanMarkdown(p));
      } else {
        candidateBlocks.push({ header: first, bodyLines: pLines.slice(1) });
      }
    });

    if (candidateBlocks.length > 0) {
      rawBlocks.push(...candidateBlocks);
      introLines.length = 0;
      introLines.push(...nonProductIntro);
    }
  }

  const contextText = [...introLines, ...outroLines].join('\n').trim();
  const detectedSetPriceUsd = extractSetPriceFromText(text) || undefined;

  // Try extracting BST / Drop name from intro
  let detectedDropName: string | undefined;
  for (const line of introLines) {
    const m = line.match(/(?:bst|bộ sưu tập|collection|drop|dự án)\s*[:：\-—]?\s*([^\n—–|]{2,48})/i);
    if (m && m[1]) {
      detectedDropName = m[1].trim().replace(/["""'']/g, '');
      break;
    }
  }

  const parsedItems: ParsedLabProductCandidate[] = rawBlocks.map((blk, idx) => {
    const { title, subtitleHint } = cleanProductTitle(blk.header);
    const cleanBodyLines = blk.bodyLines.map((l) => cleanMarkdown(l)).filter(Boolean);
    const fullText = [title, subtitleHint, ...cleanBodyLines].join('\n');

    const labCategory = detectCategoryFromText(fullText);
    const tier = detectTierFromText(fullText, blk.header);
    const explicitType = extractLabeledField(
      cleanBodyLines,
      /^(?:loại món|loại sản phẩm|loại trang sức|loại giày|danh mục|type|category)\s*[:：\-—]\s*(.+)$/i,
    );
    const itemTypeLabel =
      explicitType ||
      (subtitleHint && subtitleHint.length <= 42 && !/\$/.test(subtitleHint)
        ? subtitleHint
        : inferItemTypeLabel(labCategory, title, fullText));

    const silhouetteFit =
      labCategory === 'jewelry'
        ? ''
        : extractLabeledField(
            cleanBodyLines,
            /^(?:phom dáng|phom|form|dáng|fit|silhouette)\s*[:：\-—]\s*(.+)$/i,
          );

    const material = extractLabeledField(
      cleanBodyLines,
      /^(?:chất liệu(?:\s*vải|\s*\/?\s*hoàn thiện)?|vải|hoàn thiện|kim loại|material|fabric|finish)\s*[:：\-—]\s*(.+)$/i,
    );

    const colorPattern = extractLabeledField(
      cleanBodyLines,
      /^(?:phối màu|màu sắc|màu|bảng màu|colorway|colors?|palette)\s*[:：\-—]\s*(.+)$/i,
    );

    const structureOrLinkedPair =
      labCategory === 'jewelry'
        ? ''
        : extractLabeledField(
            cleanBodyLines,
            /^(?:chi tiết(?:\s*cấu trúc|\s*nổi bật|\s*&\s*phối.*)?|cấu trúc|phối(?:\s*cùng|\s*giày|\s*đồ)?|giày liên kết|set phối|đế|details?|construction|pair(?:ing)?)\s*[:：\-—]\s*(.+)$/i,
          );

    const sizeOrEngraving =
      labCategory === 'jewelry'
        ? extractLabeledField(
            cleanBodyLines,
            /^(?:kích thước(?:\s*\/?\s*chi tiết khắc)?|size|chiều dài|trọng lượng|chi tiết khắc|khắc|engraving|dimensions?|series|chi tiết(?:\s*nổi bật)?)\s*[:：\-—]\s*(.+)$/i,
          )
        : '';

    // Remaining unlabeled descriptive lines go into details or concept note
    const labeledLineRx =
      /^[-•*▪▫+]?\s*(?:loại món|loại sản phẩm|loại trang sức|loại giày|danh mục|type|category|phom dáng|phom|form|dáng|fit|silhouette|chất liệu|vải|hoàn thiện|kim loại|material|fabric|finish|phối màu|màu sắc|màu|bảng màu|colorway|colors?|palette|chi tiết|cấu trúc|phối|giày liên kết|set phối|kích thước|size|chiều dài|trọng lượng|khắc|engraving|giá|price|vốn|cost|số lượng|sl|marketing|vận hành|phân hạng|tier)\b/i;

    const extraNotes = cleanBodyLines
      .filter((l) => !labeledLineRx.test(l))
      .map((l) => l.replace(/^[-•*▪▫+]\s*/, '').trim())
      .filter(Boolean);

    // Price extraction: prioritize lines specifically about retail price, avoid cost lines and full-set price lines
    let retailPrice: number | null = null;
    let unitCost: number | null = null;
    let marketingUsd = 0;
    let operatingUsd = 0;

    for (const l of cleanBodyLines) {
      if (/(?:giá vốn|vốn sx|chi phí sx|unit\s*cost|\bcost\b)/i.test(l)) {
        const c = parseUsdFromText(l);
        if (c && c > 0) unitCost = c;
        continue;
      }
      if (/(?:marketing|\bmkt\b|quảng bá)/i.test(l)) {
        const m = parseUsdFromText(l);
        if (m && m > 0) marketingUsd = m;
        continue;
      }
      if (/(?:vận hành|operating|mỗi kỳ)/i.test(l)) {
        const o = parseUsdFromText(l);
        if (o && o > 0) operatingUsd = o;
        continue;
      }
      if (
        /(?:giá bán|giá lẻ|retail|giá dự kiến|\bgiá\b|\bprice\b)/i.test(l) &&
        !/(?:full\s*set|trọn bộ|nguyên set)/i.test(l)
      ) {
        const p = parseUsdFromText(l);
        if (p && p > 0) retailPrice = p;
      }
    }
    if (!retailPrice) {
      // Check header or any non-cost/non-set line for a $ amount
      const headerPrice = parseUsdFromText(blk.header);
      if (headerPrice && headerPrice > 0) {
        retailPrice = headerPrice;
      } else {
        for (const l of cleanBodyLines) {
          if (/(?:giá vốn|vốn sx|marketing|vận hành|full\s*set|trọn bộ|nguyên set)/i.test(l)) {
            continue;
          }
          const p = parseUsdFromText(l);
          if (p && p > 0) {
            retailPrice = p;
            break;
          }
        }
      }
    }

    const detectedQty = extractBatchQtyFromText(fullText);
    const defaultPrice = LAB_CATEGORY_META[labCategory].defaultPriceUsd;
    const finalPrice = retailPrice || defaultPrice;
    const finalCost =
      unitCost !== null && unitCost < finalPrice
        ? unitCost
        : estimateCostFromPrice(finalPrice, labCategory, tier);
    const finalQty = detectedQty || PRODUCT_TIER_META[tier].defaultQty;

    const fallbackDetail =
      !structureOrLinkedPair && !sizeOrEngraving && extraNotes.length > 0
        ? extraNotes[0].slice(0, 180)
        : '';

    const matchedFootwear =
      labCategory === 'apparel'
        ? matchFootwearOptionFromText(
            `${structureOrLinkedPair} ${extraNotes.join(' ')} ${blk.header} ${contextText}`,
            footwearOptions,
          )
        : null;

    const draft: LabProductFormDraft = {
      labCategory,
      tier,
      name: title || `Mẫu ${LAB_CATEGORY_META[labCategory].shortLabel} #${idx + 1}`,
      itemTypeLabel: itemTypeLabel.slice(0, 64),
      silhouetteFit: silhouetteFit.slice(0, 96),
      material: material.slice(0, 140),
      colorPattern: colorPattern.slice(0, 140),
      structureOrLinkedPair:
        labCategory === 'jewelry'
          ? ''
          : (structureOrLinkedPair || fallbackDetail).slice(0, 180),
      linkedFootwearId: matchedFootwear?.id || '',
      linkedFootwearName: matchedFootwear?.name || '',
      sizeOrEngraving:
        labCategory === 'jewelry'
          ? (sizeOrEngraving || fallbackDetail).slice(0, 180)
          : '',
      unitCostUsd: finalCost,
      unitPriceUsd: finalPrice,
      batchQty: finalQty,
      marketingCostUsd: marketingUsd,
      operatingCostPerCycleUsd: operatingUsd,
      projectMaxUnitsCap: maxUnitsCap,
      conceptNote: extraNotes.slice(fallbackDetail ? 1 : 0).join(' · ').slice(0, 320),
      imageData: '',
      thumbData: '',
    };

    return {
      tempId: `split_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 5)}`,
      selected: true,
      draft,
      priceEstimatedFromSet: !retailPrice && Boolean(detectedSetPriceUsd),
      sourceExcerpt: [blk.header, ...cleanBodyLines.slice(0, 2)].join(' | ').slice(0, 140),
    };
  });

  // If items lack individual prices and a full-set price was detected, allocate proportionally!
  const missingPriceItems = parsedItems.filter((c) => c.priceEstimatedFromSet);
  if (detectedSetPriceUsd && missingPriceItems.length > 0) {
    const getWeight = (c: ParsedLabProductCandidate): number => {
      if (c.draft.labCategory === 'footwear') return 1.35;
      if (c.draft.labCategory === 'jewelry') return 0.7;
      if (/(parka|jacket|coat|trench|bomber|blazer|áo khoác)/i.test(c.draft.itemTypeLabel + ' ' + c.draft.name)) {
        return 1.45;
      }
      if (/(quần|hoodie|trouser|cargo|denim)/i.test(c.draft.itemTypeLabel + ' ' + c.draft.name)) {
        return 1.05;
      }
      return 0.85;
    };
    const pricedSum = parsedItems
      .filter((c) => !c.priceEstimatedFromSet)
      .reduce((s, c) => s + c.draft.unitPriceUsd, 0);
    const pool = Math.max(
      missingPriceItems.length * 45,
      detectedSetPriceUsd - pricedSum > missingPriceItems.length * 35
        ? detectedSetPriceUsd - pricedSum
        : detectedSetPriceUsd,
    );
    const totalWeight = missingPriceItems.reduce((s, c) => s + getWeight(c), 0) || 1;
    for (const c of missingPriceItems) {
      const share = Math.max(25, Math.round((pool * (getWeight(c) / totalWeight)) / 5) * 5);
      c.draft.unitPriceUsd = share;
      c.draft.unitCostUsd = estimateCostFromPrice(share, c.draft.labCategory, c.draft.tier);
    }
  }

  const warnings: string[] = [];
  if (parsedItems.length === 0) {
    warnings.push(
      'Không nhận diện được mục sản phẩm riêng biệt. Hãy đánh dấu mỗi món bằng "Sản phẩm 1:", "1." hoặc xuống dòng trống giữa các món.',
    );
  }
  if (missingPriceItems.length > 0 && detectedSetPriceUsd) {
    warnings.push(
      `Đã tự phân bổ giá bán lẻ cho ${missingPriceItems.length} món dựa trên giá trọn bộ $${detectedSetPriceUsd.toLocaleString('en-US')} — bạn có thể sửa lại trực tiếp từng ô.`,
    );
  }

  return {
    items: parsedItems,
    dropConceptNote: contextText.slice(0, 600),
    detectedDropName,
    detectedSetPriceUsd,
    warnings,
    source: 'local',
  };
}

/**
 * Tùy chọn tinh chỉnh danh sách đã tách bằng Proxy AI hiện hành của app.
 * Luôn fallback an toàn về kết quả tách cục bộ nếu Proxy chưa bật hoặc trả lỗi.
 */
export async function refineParsedLabItemsWithAi(
  state: ArkState,
  rawText: string,
  localResult: SmartSplitParseResult,
  footwearOptions: LabFootwearOption[] = [],
): Promise<SmartSplitParseResult> {
  const maxUnitsCap =
    localResult.items[0]?.draft.projectMaxUnitsCap || DEFAULT_LAB_MAX_UNITS_CAP;
  try {
    const prompt = [
      'Bạn là chuyên viên cấu trúc dữ liệu sản phẩm cho thương hiệu thời trang/lifestyle Wavys LAB.',
      'Hãy đọc đoạn ý tưởng thô sau và tách thành danh sách sản phẩm JSON chuẩn cho 3 nhóm: "footwear" (Giày dép), "apparel" (Quần áo), "jewelry" (Trang sức).',
      'Quy tắc bắt buộc:',
      '- Bỏ qua phần dẫn nhập chung không phải sản phẩm, gom phần bối cảnh BST/set phối vào "dropConceptNote".',
      '- Phân hạng "tier" chỉ gồm: "gr" | "limited" | "collab". BẮT BUỘC giữ đúng "limited" cho các mẫu Quần áo/Giày/Trang sức có ghi Limited / giới hạn / đánh số / độc bản.',
      '- Với Apparel điền rõ: itemTypeLabel (Loại món), silhouetteFit (Phom dáng), material (Chất liệu vải), structureOrLinkedPair (Chi tiết cấu trúc & phối/giày liên kết).',
      '- Với Jewelry điền rõ: itemTypeLabel (Loại trang sức), material (Chất liệu/hoàn thiện), sizeOrEngraving (Kích thước / chi tiết khắc).',
      '- Với Footwear điền rõ: itemTypeLabel (Loại giày), silhouetteFit (Phom giày), material (Chất liệu), structureOrLinkedPair (Chi tiết đế/cấu trúc).',
      '- Nếu có giá từng món thì lấy đúng giá món (USD); nếu chỉ có giá trọn bộ set thì chia hợp lý theo từng món và đặt priceEstimatedFromSet=true.',
      '- Trả về DUY NHẤT 1 JSON object hợp lệ dạng:',
      '{"dropConceptNote":string,"detectedDropName":string,"items":[{"labCategory":"footwear"|"apparel"|"jewelry","tier":"gr"|"limited"|"collab","name":string,"itemTypeLabel":string,"silhouetteFit":string,"material":string,"colorPattern":string,"structureOrLinkedPair":string,"sizeOrEngraving":string,"unitPriceUsd":number,"unitCostUsd":number,"batchQty":number,"marketingCostUsd":number,"operatingCostPerCycleUsd":number,"conceptNote":string,"priceEstimatedFromSet":boolean}]}',
      '',
      '--- VĂN BẢN Ý TƯỞNG ---',
      rawText.slice(0, 6000),
    ].join('\n');

    const raw = await callAiJsonOrText(state, prompt, {
      systemPrompt:
        'Chỉ trả về JSON hợp lệ không markdown thừa, giữ đúng tiếng Việt tự nhiên và tên mẫu gốc từ văn bản người dùng.',
      maxTokens: 1600,
      timeoutMs: 18_000,
    });
    if (!raw) return localResult;

    const clean = raw.replace(/```(?:json)?/gi, '').replace(/```/g, '').trim();
    const s = clean.indexOf('{');
    const e = clean.lastIndexOf('}');
    if (s < 0 || e <= s) return localResult;

    const parsed = JSON.parse(clean.slice(s, e + 1)) as Record<string, unknown>;
    const rawItems = Array.isArray(parsed.items) ? parsed.items : [];
    if (rawItems.length === 0) return localResult;

    const aiCandidates: ParsedLabProductCandidate[] = rawItems
      .filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object'))
      .slice(0, 20)
      .map((r, idx) => {
        const cat: ShowbizLabCategory =
          r.labCategory === 'footwear' || r.labCategory === 'jewelry' || r.labCategory === 'apparel'
            ? r.labCategory
            : detectCategoryFromText(`${String(r.name || '')} ${String(r.itemTypeLabel || '')}`);
        const tier: ShowbizProductTier =
          normalizeTierValue(r.tier) ||
          detectTierFromText(
            `${String(r.name || '')} ${String(r.conceptNote || '')} ${String(r.structureOrLinkedPair || '')}`,
            String(r.name || ''),
          );
        const priceNum = Number(r.unitPriceUsd);
        const unitPriceUsd =
          Number.isFinite(priceNum) && priceNum >= 5 && priceNum <= 500_000
            ? Math.round(priceNum)
            : LAB_CATEGORY_META[cat].defaultPriceUsd;
        const costNum = Number(r.unitCostUsd);
        const unitCostUsd =
          Number.isFinite(costNum) && costNum >= 1 && costNum < unitPriceUsd
            ? Math.round(costNum)
            : estimateCostFromPrice(unitPriceUsd, cat, tier);
        const qtyNum = Number(r.batchQty);
        const batchQty =
          Number.isFinite(qtyNum) && qtyNum >= 1 && qtyNum <= 100_000
            ? Math.round(qtyNum)
            : PRODUCT_TIER_META[tier].defaultQty;
        const mktNum = Number(r.marketingCostUsd);
        const opNum = Number(r.operatingCostPerCycleUsd);
        const structureText =
          cat === 'jewelry' ? '' : String(r.structureOrLinkedPair || '').trim().slice(0, 180);
        const matchedFootwear =
          cat === 'apparel'
            ? matchFootwearOptionFromText(
                `${structureText} ${String(r.conceptNote || '')} ${String(r.name || '')}`,
                footwearOptions,
              )
            : null;

        return {
          tempId: `split_ai_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 5)}`,
          selected: true,
          priceEstimatedFromSet: Boolean(r.priceEstimatedFromSet),
          draft: {
            labCategory: cat,
            tier,
            name: String(r.name || '').trim().slice(0, 90) || `Mẫu #${idx + 1}`,
            itemTypeLabel: String(r.itemTypeLabel || '').trim().slice(0, 64),
            silhouetteFit: cat === 'jewelry' ? '' : String(r.silhouetteFit || '').trim().slice(0, 96),
            material: String(r.material || '').trim().slice(0, 140),
            colorPattern: String(r.colorPattern || '').trim().slice(0, 140),
            structureOrLinkedPair: structureText,
            linkedFootwearId: matchedFootwear?.id || '',
            linkedFootwearName: matchedFootwear?.name || '',
            sizeOrEngraving:
              cat === 'jewelry' ? String(r.sizeOrEngraving || '').trim().slice(0, 180) : '',
            unitCostUsd,
            unitPriceUsd,
            batchQty,
            marketingCostUsd: Number.isFinite(mktNum) && mktNum > 0 ? Math.round(mktNum) : 0,
            operatingCostPerCycleUsd: Number.isFinite(opNum) && opNum > 0 ? Math.round(opNum) : 0,
            projectMaxUnitsCap: maxUnitsCap,
            conceptNote: String(r.conceptNote || '').trim().slice(0, 320),
            imageData: '',
            thumbData: '',
          },
        };
      });

    if (aiCandidates.length === 0) return localResult;

    return {
      items: aiCandidates,
      dropConceptNote:
        typeof parsed.dropConceptNote === 'string' && parsed.dropConceptNote.trim()
          ? parsed.dropConceptNote.trim().slice(0, 600)
          : localResult.dropConceptNote,
      detectedDropName:
        typeof parsed.detectedDropName === 'string' && parsed.detectedDropName.trim()
          ? parsed.detectedDropName.trim().slice(0, 80)
          : localResult.detectedDropName,
      detectedSetPriceUsd: localResult.detectedSetPriceUsd,
      warnings: [],
      source: 'ai',
    };
  } catch {
    return localResult;
  }
}
