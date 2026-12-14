import type {
  ArkState,
  ShowbizBusinessVenture,
  ShowbizFashionExpertMemberNote,
  ShowbizFashionExpertReview,
  ShowbizFashionProductType,
  ShowbizPhoneState,
  ShowbizVentureProductItem,
} from '../types/ark';

import { callAiJsonOrText } from './api';
import { isChartEntryOwnedByMain } from './showbizPhone';
import {
  LAB_CATEGORY_META,
  PRODUCT_TIER_META,
  computeItemTotalCapitalUsd,
  computeProductFinancials,
  inferLabCategoryFromItem,
  type LabProductFormDraft,
} from './showbizLabParser';

export const DEFAULT_FASHION_MAX_SLOTS = 8;
export const DEFAULT_OTHER_VENTURE_MAX_SLOTS = 6;
export const DEFAULT_FASHION_MAX_UNITS_CAP = 10000;

export interface VentureCapacityInfo {
  usedSlots: number;
  maxSlots: number;
  remainingSlots: number;
  isSlotsFull: boolean;
  usedUnits: number;
  maxUnits: number;
  remainingUnits: number;
  isUnitsFull: boolean;
  slotUsagePct: number;
  unitUsagePct: number;
  isHardCapped: boolean;
  isNearCap: boolean;
}

export function getVentureCapacityInfo(venture: ShowbizBusinessVenture): VentureCapacityInfo {
  const items = Array.isArray(venture.items) ? venture.items : [];
  const usedSlots = items.length;
  const usedUnits = items.reduce((sum, it) => sum + Math.max(0, Math.round(it.batchQty || 0)), 0);

  const defaultMaxSlots =
    venture.category === 'fashion_brand'
      ? Math.max(DEFAULT_FASHION_MAX_SLOTS, usedSlots)
      : Math.max(DEFAULT_OTHER_VENTURE_MAX_SLOTS, usedSlots);

  const maxSlots =
    typeof venture.maxProductSlots === 'number' && venture.maxProductSlots > 0
      ? Math.max(1, Math.round(venture.maxProductSlots))
      : defaultMaxSlots;

  const defaultMaxUnits =
    usedUnits === 0
      ? DEFAULT_FASHION_MAX_UNITS_CAP
      : Math.max(DEFAULT_FASHION_MAX_UNITS_CAP, Math.ceil((usedUnits + 600) / 500) * 500);

  const maxUnits =
    typeof venture.maxTotalUnitsCap === 'number' && venture.maxTotalUnitsCap > 0
      ? Math.max(50, Math.round(venture.maxTotalUnitsCap))
      : defaultMaxUnits;

  const remainingSlots = Math.max(0, maxSlots - usedSlots);
  const remainingUnits = Math.max(0, maxUnits - usedUnits);
  const isSlotsFull = remainingSlots <= 0;
  const isUnitsFull = remainingUnits <= 0;
  const slotUsagePct = maxSlots > 0 ? Math.min(100, Math.round((usedSlots / maxSlots) * 100)) : 100;
  const unitUsagePct = maxUnits > 0 ? Math.min(100, Math.round((usedUnits / maxUnits) * 100)) : 100;
  const isHardCapped = isSlotsFull || isUnitsFull;
  const isNearCap = !isHardCapped && (unitUsagePct >= 82 || remainingSlots <= 1);

  return {
    usedSlots,
    maxSlots,
    remainingSlots,
    isSlotsFull,
    usedUnits,
    maxUnits,
    remainingUnits,
    isUnitsFull,
    slotUsagePct,
    unitUsagePct,
    isHardCapped,
    isNearCap,
  };
}

export interface QuickFashionPreset {
  id: string;
  name: string;
  productType: ShowbizFashionProductType;
  categoryGroup: 'outerwear_tops' | 'bottoms_dress' | 'shoes' | 'bags_accessories' | 'limited';
  silhouetteLabel: string;
  subStyle: string;
  material: string;
  colorPattern: string;
  styleVibe: string;
  keyDetails: string;
  unitCostUsd: number;
  unitPriceUsd: number;
  defaultBatchQty: number;
  editionTag: string;
  conceptNote: string;
}

export const QUICK_FASHION_FILTER_GROUPS: Array<{
  id: 'all' | QuickFashionPreset['categoryGroup'];
  label: string;
}> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'outerwear_tops', label: 'Áo khoác & Sơ mi' },
  { id: 'bottoms_dress', label: 'Quần âu & Đầm/Set' },
  { id: 'shoes', label: 'Giày & Boots' },
  { id: 'bags_accessories', label: 'Túi & Phụ kiện' },
  { id: 'limited', label: 'Limited' },
];

export const SHOWBIZ_QUICK_FASHION_PRESETS: QuickFashionPreset[] = [
  {
    id: 'qf_moto_leather',
    name: 'Obsidian Cropped Moto Jacket',
    productType: 'tops',
    categoryGroup: 'outerwear_tops',
    silhouetteLabel: 'Áo khoác da dáng lửng',
    subStyle: 'Cropped Leather Biker',
    material: 'Da cừu Ý hạt mịn (Full-Grain Lambskin)',
    colorPattern: 'Đen Obsidian · Khóa kéo bạc mờ',
    styleVibe: 'Street-Luxury / West Coast',
    keyDetails: 'Vai độn nhẹ, khóa kéo rãnh đôi, lót lụa in monogram chìm',
    unitCostUsd: 88,
    unitPriceUsd: 345,
    defaultBatchQty: 220,
    editionTag: 'Signature Cap',
    conceptNote: 'Áo khoác chủ lực cho sân khấu và streetstyle hậu trường LA, giữ phom sắc nét nhưng mềm vai.',
  },
  {
    id: 'qf_varsity_wool',
    name: 'LA Midnight Varsity Bomber',
    productType: 'tops',
    categoryGroup: 'outerwear_tops',
    silhouetteLabel: 'Áo khoác Varsity len dạ',
    subStyle: 'Varsity Jacket',
    material: 'Dạ Wool 600gsm phối tay da bê thật',
    colorPattern: 'Đỏ Burgundy / Tay Kem Vintage',
    styleVibe: 'Hip-Hop Luxe / Collegiate',
    keyDetails: 'Logo chenille thêu nổi ngực trái, bo gân sọc 2 màu',
    unitCostUsd: 74,
    unitPriceUsd: 268,
    defaultBatchQty: 280,
    editionTag: 'Tour Capsule',
    conceptNote: 'Cảm hứng văn hóa hip-hop bờ Tây nâng tầm chất liệu couture, dễ tạo cơn sốt khi nghệ sĩ mặc ở hậu trường.',
  },
  {
    id: 'qf_silk_cuban',
    name: 'Ivory Wave Silk Cuban Shirt',
    productType: 'tops',
    categoryGroup: 'outerwear_tops',
    silhouetteLabel: 'Áo sơ mi lụa cổ Cuban',
    subStyle: 'Tailored Shirt',
    material: 'Lụa tơ tằm mờ 22 Momme thoáng nhẹ',
    colorPattern: 'Trắng Ngà / Họa tiết sóng chìm',
    styleVibe: 'Quiet Luxury / Resort',
    keyDetails: 'Cúc xà cừ thật, tà xẻ nhẹ, độ rủ cao không nhăn gắt',
    unitCostUsd: 52,
    unitPriceUsd: 198,
    defaultBatchQty: 260,
    editionTag: 'Editorial Drop',
    conceptNote: 'Sơ mi mặc từ phòng thu sang tiệc tối trên du thuyền, nhấn mạnh sự phóng khoáng tinh tế.',
  },
  {
    id: 'qf_heavy_hoodie',
    name: 'Studio 520gsm Washed Hoodie',
    productType: 'tops',
    categoryGroup: 'outerwear_tops',
    silhouetteLabel: 'Hoodie Oversized nỉ dày',
    subStyle: 'Oversized Hoodie',
    material: 'Cotton French Terry 520gsm rửa acid',
    colorPattern: 'Xám Than Wash / Chỉ nổi ánh bạc',
    styleVibe: 'Streetwear / Off-Duty',
    keyDetails: 'Mũ 2 lớp đứng phom, vai rớt boxy, tag kim loại sau cổ',
    unitCostUsd: 38,
    unitPriceUsd: 138,
    defaultBatchQty: 420,
    editionTag: 'Core Best-Seller',
    conceptNote: 'Mẫu bán chạy số lượng lớn cho cộng đồng fan, biên lãi tốt và dễ phối mọi outfit.',
  },
  {
    id: 'qf_pleated_trousers',
    name: 'Double-Pleat Cashmere Trousers',
    productType: 'bottoms_set',
    categoryGroup: 'bottoms_dress',
    silhouetteLabel: 'Quần âu xếp ly ống rộng',
    subStyle: 'Tailored Wide Trousers',
    material: 'Len Merino pha Cashmere đứng phom',
    colorPattern: 'Đen Tuyền / Sọc Pinstripe mảnh',
    styleVibe: 'Old Money / Red Carpet',
    keyDetails: '2 ly trước sâu, khóa cài ẩn, ống suông phủ mũi giày',
    unitCostUsd: 48,
    unitPriceUsd: 185,
    defaultBatchQty: 260,
    editionTag: 'Tailoring Line',
    conceptNote: 'Quần âu may đo hiện đại tôn dáng trên thảm đỏ lẫn tạp chí thời trang.',
  },
  {
    id: 'qf_selvedge_denim',
    name: 'Archive Raw Selvedge Denim',
    productType: 'bottoms_set',
    categoryGroup: 'bottoms_dress',
    silhouetteLabel: 'Quần Denim ống rộng',
    subStyle: 'Wide-Leg Denim',
    material: 'Denim Selvedge Nhật 14oz wash mài thủ công',
    colorPattern: 'Xanh Indigo Đậm / Chỉ đồng cổ điển',
    styleVibe: 'Archive Street / Y2K',
    keyDetails: 'Đinh tán khắc ký hiệu hãng, mài râu mèo nhẹ tự nhiên',
    unitCostUsd: 44,
    unitPriceUsd: 168,
    defaultBatchQty: 320,
    editionTag: 'Archive Run',
    conceptNote: 'Phom rộng chuẩn streetstyle Seoul & LA, giữ độ đứng ống đẹp theo thời gian.',
  },
  {
    id: 'qf_satin_evening_set',
    name: 'Velvet Noir Sculpted Set',
    productType: 'bottoms_set',
    categoryGroup: 'bottoms_dress',
    silhouetteLabel: 'Đầm / Set cắt xẻ dự tiệc',
    subStyle: 'Evening Dress / Set',
    material: 'Lụa Satin Duchesse bóng mờ cao cấp',
    colorPattern: 'Đỏ Ruby Đậm / Viền đen tuyền',
    styleVibe: 'Couture / After-Party',
    keyDetails: 'Đường cắt eo tạo khối, dây đai kim loại mảnh ánh vàng',
    unitCostUsd: 78,
    unitPriceUsd: 310,
    defaultBatchQty: 160,
    editionTag: 'VIP Limited',
    conceptNote: 'Thiết kế dành riêng cho các đêm tiệc sau lễ trao giải và chiến dịch lookbook cao cấp.',
  },
  {
    id: 'qf_velour_tracksuit',
    name: 'West Coast Velour Tracksuit',
    productType: 'bottoms_set',
    categoryGroup: 'bottoms_dress',
    silhouetteLabel: 'Set Tracksuit nhung lì',
    subStyle: 'Tracksuit Set',
    material: 'Nhung Velour co giãn 4 chiều mịn lì',
    colorPattern: 'Xanh Navy Đậm / Sọc Kem bên hông',
    styleVibe: 'Studio Off-Duty / West Coast',
    keyDetails: 'Áo khóa kéo 2 chiều + quần ống suông thêu ký tự ngực',
    unitCostUsd: 56,
    unitPriceUsd: 215,
    defaultBatchQty: 280,
    editionTag: 'Artist Uniform',
    conceptNote: 'Bộ đồng phục phòng thu thoải mái nhưng sang mắt khi xuất hiện trước ống kính paparazzi.',
  },
  {
    id: 'qf_carbon_runner',
    name: 'Aero Carbon Chunky Runner',
    productType: 'shoes',
    categoryGroup: 'shoes',
    silhouetteLabel: 'Giày Chunky Runner',
    subStyle: 'Chunky Runner',
    material: 'Da lộn Ý phối lưới kỹ thuật thoáng khí',
    colorPattern: 'Trắng Kem / Bạc Chrome phản quang',
    styleVibe: 'Tech-Streetwear / Futuristic',
    keyDetails: 'Đế 2 lớp carbon nhẹ, dây giày phản quang, logo ép nhiệt gót',
    unitCostUsd: 64,
    unitPriceUsd: 240,
    defaultBatchQty: 300,
    editionTag: 'Footwear Hero',
    conceptNote: 'Mẫu sneaker mũi nhọn dễ viral trên TikTok/Sneakerhead nhờ phối màu kem-bạc dễ mang hằng ngày.',
  },
  {
    id: 'qf_chelsea_lug',
    name: 'Noir Lug-Sole Chelsea Boots',
    productType: 'shoes',
    categoryGroup: 'shoes',
    silhouetteLabel: 'Boots Chelsea đế răng cưa',
    subStyle: 'Chelsea Boots',
    material: 'Da bê nguyên tấm phủ sáp chống nước',
    colorPattern: 'Đen Bóng Mờ / Đế cao su răng cưa',
    styleVibe: 'Avant-Garde / Dark Luxury',
    keyDetails: 'Đế cao 4.5cm tôn dáng, quai kéo sau thêu chỉ đỏ',
    unitCostUsd: 78,
    unitPriceUsd: 295,
    defaultBatchQty: 200,
    editionTag: 'Runway Cut',
    conceptNote: 'Đôi boots hoàn hảo khi kết hợp quần âu ống rộng hoặc áo khoác da trên sân khấu.',
  },
  {
    id: 'qf_suede_lowtop',
    name: 'Espresso Suede Court Low',
    productType: 'shoes',
    categoryGroup: 'shoes',
    silhouetteLabel: 'Sneaker cổ thấp tối giản',
    subStyle: 'Sneaker Low-Top',
    material: 'Da lộn Ý mềm + lót da thật kháng mùi',
    colorPattern: 'Nâu Espresso / Đế Gum cổ điển',
    styleVibe: 'Minimalist Luxe / Daily',
    keyDetails: 'Đường may thủ công mũi giày, dập chìm chữ ký lưỡi gà',
    unitCostUsd: 52,
    unitPriceUsd: 195,
    defaultBatchQty: 340,
    editionTag: 'Everyday Icon',
    conceptNote: 'Sneaker sạch mắt, thanh lịch, dễ tiếp cận cả tệp khách thời trang đại chúng lẫn giới sưu tầm.',
  },
  {
    id: 'qf_mini_crossbody',
    name: 'Atelier Mini Crossbody Bag',
    productType: 'accessories',
    categoryGroup: 'bags_accessories',
    silhouetteLabel: 'Túi xách đeo chéo phom cứng',
    subStyle: 'Crossbody Bag',
    material: 'Da Saffiano dập vân chống xước',
    colorPattern: 'Đen Matte / Khóa vàng xước Champagne',
    styleVibe: 'Luxury Accessory / Editorial',
    keyDetails: 'Dây đeo tháo rời, khóa bấm nam châm khắc tên thương hiệu',
    unitCostUsd: 62,
    unitPriceUsd: 255,
    defaultBatchQty: 220,
    editionTag: 'Leather Goods',
    conceptNote: 'Phụ kiện da tăng giá trị thương hiệu, biên lợi nhuận cao và bền dáng.',
  },
  {
    id: 'qf_acetate_shades',
    name: 'Paparazzi Acetate Shades',
    productType: 'accessories',
    categoryGroup: 'bags_accessories',
    silhouetteLabel: 'Kính râm khung Acetate',
    subStyle: 'Sunglasses',
    material: 'Acetate Nhật thủ công & tròng UV400',
    colorPattern: 'Khói Hổ Phách / Gọng Titan mảnh',
    styleVibe: 'Rockstar / Paparazzi-Proof',
    keyDetails: 'Bản lề 5 khớp chắc tay, khắc laser logo bên càng kính',
    unitCostUsd: 26,
    unitPriceUsd: 128,
    defaultBatchQty: 380,
    editionTag: 'High-Margin Hit',
    conceptNote: 'Món phụ kiện đặc trưng của sao Hollywood, giá dễ chốt đơn và biên lãi vượt trội.',
  },
  {
    id: 'qf_cuban_chain',
    name: '925 Sterling Stage Chain',
    productType: 'accessories',
    categoryGroup: 'bags_accessories',
    silhouetteLabel: 'Dây chuyền bạc bản vừa',
    subStyle: 'Silver Chain',
    material: 'Bạc 925 nguyên khối mạ Rhodium chống xỉn',
    colorPattern: 'Bạc Gương / Khóa hộp khắc biểu tượng',
    styleVibe: 'Hip-Hop / Stage Jewelry',
    keyDetails: 'Mắt xích đánh bóng thủ công, kèm hộp nhung đánh số series',
    unitCostUsd: 42,
    unitPriceUsd: 175,
    defaultBatchQty: 240,
    editionTag: 'Numbered Series',
    conceptNote: 'Trang sức sân khấu mang đậm dấu ấn cá nhân của nghệ sĩ, cực hợp tệp fan sưu tầm.',
  },
  {
    id: 'qf_collector_trunk',
    name: 'Atelier Collector Capsule Box',
    productType: 'custom',
    categoryGroup: 'limited',
    silhouetteLabel: 'Set hộp sưu tầm giới hạn',
    subStyle: 'Collector Edition',
    material: 'Da Canvas phủ sáp + Khung góc kim loại + Nhung đỏ',
    colorPattern: 'Đen Monogram / Nội thất Đỏ Nhung',
    styleVibe: 'Ultra-Limited Collector',
    keyDetails: 'Đánh số thứ tự 001-100, thẻ chứng nhận chữ ký, quà kèm độc quyền',
    unitCostUsd: 138,
    unitPriceUsd: 495,
    defaultBatchQty: 100,
    editionTag: '100-Piece Cap',
    conceptNote: 'Ấn phẩm giới hạn tạo tiếng vang truyền thông và đẩy định giá thương hiệu lên phân khúc xa xỉ.',
  },
];

export interface CustomSilhouetteOption {
  id: string;
  label: string;
  productType: ShowbizFashionProductType;
  subStyle: string;
  benchmarkCost: [number, number];
  benchmarkPrice: [number, number];
  suggestedQty: number;
}

export const CUSTOM_FASHION_SILHOUETTES: CustomSilhouetteOption[] = [
  {
    id: 'sil_jacket',
    label: 'Áo khoác (Biker / Bomber / Blazer)',
    productType: 'tops',
    subStyle: 'Statement Jacket',
    benchmarkCost: [58, 130],
    benchmarkPrice: [210, 520],
    suggestedQty: 220,
  },
  {
    id: 'sil_shirt',
    label: 'Sơ mi / Áo kiểu',
    productType: 'tops',
    subStyle: 'Tailored Shirt',
    benchmarkCost: [32, 72],
    benchmarkPrice: [120, 290],
    suggestedQty: 280,
  },
  {
    id: 'sil_hoodie_tee',
    label: 'Hoodie / Áo thun Oversized',
    productType: 'tops',
    subStyle: 'Oversized Hoodie / Tee',
    benchmarkCost: [22, 52],
    benchmarkPrice: [75, 195],
    suggestedQty: 380,
  },
  {
    id: 'sil_trousers',
    label: 'Quần âu / Quần ống rộng',
    productType: 'bottoms_set',
    subStyle: 'Tailored Trousers',
    benchmarkCost: [36, 76],
    benchmarkPrice: [135, 310],
    suggestedQty: 260,
  },
  {
    id: 'sil_dress_set',
    label: 'Đầm / Set Outfit phối sẵn',
    productType: 'bottoms_set',
    subStyle: 'Designer Dress / Set',
    benchmarkCost: [54, 125],
    benchmarkPrice: [195, 480],
    suggestedQty: 180,
  },
  {
    id: 'sil_shoes',
    label: 'Giày Sneaker / Boots / Loafer',
    productType: 'shoes',
    subStyle: 'Designer Footwear',
    benchmarkCost: [48, 105],
    benchmarkPrice: [175, 420],
    suggestedQty: 260,
  },
  {
    id: 'sil_bag',
    label: 'Túi xách / Túi đeo chéo',
    productType: 'accessories',
    subStyle: 'Luxury Bag',
    benchmarkCost: [48, 120],
    benchmarkPrice: [185, 520],
    suggestedQty: 200,
  },
  {
    id: 'sil_accessory',
    label: 'Phụ kiện (Kính / Trang sức / Mũ)',
    productType: 'accessories',
    subStyle: 'Signature Accessory',
    benchmarkCost: [16, 60],
    benchmarkPrice: [65, 240],
    suggestedQty: 340,
  },
  {
    id: 'sil_capsule',
    label: 'Phiên bản Capsule / Collector',
    productType: 'custom',
    subStyle: 'Limited Capsule',
    benchmarkCost: [80, 190],
    benchmarkPrice: [290, 780],
    suggestedQty: 120,
  },
];

export const CUSTOM_FASHION_MATERIALS: string[] = [
  'Da cừu Ý hạt mịn',
  'Da lộn Ý cao cấp',
  'Cotton Heavyweight 520gsm',
  'Lụa tơ tằm Satin 22 Momme',
  'Len Merino pha Cashmere',
  'Dạ Wool 600gsm',
  'Denim Selvedge Nhật 14oz',
  'Vải dù Techwear chống nước',
  'Nhung Velour mịn lì',
  'Bạc 925 / Acetate Nhật',
];

export const CUSTOM_FASHION_COLORS: string[] = [
  'Đen Obsidian tối giản',
  'Trắng Kem / Ivory',
  'Đỏ Burgundy / Ruby',
  'Xám Than Wash Vintage',
  'Nâu Espresso / Gum',
  'Xanh Indigo / Chỉ đồng',
  'Bạc Chrome / Metallic',
  'Monogram dập chìm tone-on-tone',
];

export const CUSTOM_FASHION_VIBES: string[] = [
  'Street-Luxury / West Coast',
  'Quiet Luxury / Old Money',
  'Red Carpet / Couture',
  'Avant-Garde / Dark Luxury',
  'Y2K / Archive Street',
  'Minimalist Studio Off-Duty',
  'Stage Performance / Rockstar',
];

export interface CustomFashionDesignDraft {
  name: string;
  silhouetteId: string;
  productType: ShowbizFashionProductType;
  subStyle: string;
  material: string;
  colorPattern: string;
  styleVibe: string;
  keyDetails: string;
  unitCostUsd: number;
  unitPriceUsd: number;
  batchQty: number;
  conceptNote: string;
  imageData?: string;
  thumbData?: string;
}

export interface ExpertEvaluationResult {
  review: ShowbizFashionExpertReview;
  canRelease: boolean;
  hardBlockers: string[];
  source?: 'local' | 'ai';
}

export function evaluateCustomFashionDesign(params: {
  state: ArkState;
  phone: ShowbizPhoneState;
  venture: ShowbizBusinessVenture;
  accountBalanceUsd: number;
  mcName: string;
  draft: CustomFashionDesignDraft;
}): ExpertEvaluationResult {
  const { phone, venture, accountBalanceUsd, mcName, draft } = params;
  const capacity = getVentureCapacityInfo(venture);
  const sil =
    CUSTOM_FASHION_SILHOUETTES.find((s) => s.id === draft.silhouetteId) ||
    CUSTOM_FASHION_SILHOUETTES.find((s) => s.productType === draft.productType) ||
    CUSTOM_FASHION_SILHOUETTES[0];

  const cleanName = draft.name.trim();
  const material = draft.material.trim();
  const colorPattern = draft.colorPattern.trim();
  const styleVibe = draft.styleVibe.trim();
  const keyDetails = draft.keyDetails.trim();
  const conceptNote = draft.conceptNote.trim();
  const cost = Math.max(0, Number(draft.unitCostUsd) || 0);
  const price = Math.max(0, Number(draft.unitPriceUsd) || 0);
  const qty = Math.max(0, Math.round(Number(draft.batchQty) || 0));
  const totalProdCost = Number((cost * qty).toFixed(2));

  const followers = Math.max(
    phone.creatorStats?.instaFollowers || 0,
    phone.creatorStats?.spotifyMonthlyListeners || 0,
    25_000,
  );
  const mcNameLower = mcName.trim().toLowerCase();
  const hasTopChart =
    (phone.economy?.billboard || []).some(
      (e) =>
        e.rank <= 20 &&
        (e.isMcTrack === true ||
          (!e.contactId &&
            !e.id.includes('_story_npc_') &&
            mcNameLower.length >= 2 &&
            e.artist.trim().toLowerCase() === mcNameLower)),
    ) ||
    (phone.storyChartAchievements || []).some((a) => a.rank <= 10);

  const fameMultiplier =
    followers >= 10_000_000
      ? 1.48
      : followers >= 2_000_000
        ? 1.28
        : followers >= 500_000
          ? 1.12
          : 0.96;

  const risks: string[] = [];
  const suggestions: string[] = [];
  const hardBlockers: string[] = [];

  // Hard blockers
  if (!cleanName) {
    hardBlockers.push('Chưa đặt tên cho mẫu thiết kế.');
  }
  if (price <= 0) {
    hardBlockers.push('Giá bán lẻ dự kiến phải lớn hơn $0.');
  }
  if (qty <= 0) {
    hardBlockers.push('Số lượng sản xuất phải từ 1 sản phẩm trở lên.');
  }
  if (capacity.isSlotsFull) {
    hardBlockers.push(
      `Dự án "${venture.name}" đã chạm giới hạn số mẫu (${capacity.usedSlots}/${capacity.maxSlots} mẫu).`,
    );
  }
  if (capacity.isUnitsFull || qty > capacity.remainingUnits) {
    hardBlockers.push(
      `Số lượng lô (${qty.toLocaleString('en-US')} sp) vượt giới hạn sản lượng còn lại của dự án (còn ${capacity.remainingUnits.toLocaleString('en-US')} / ${capacity.maxUnits.toLocaleString('en-US')} sp).`,
    );
    risks.push(
      `Vượt giới hạn sản phẩm của dự án: hiện chỉ còn trống ${capacity.remainingUnits.toLocaleString('en-US')} sp trước khi chạm trần ${capacity.maxUnits.toLocaleString('en-US')} sp.`,
    );
    if (capacity.remainingUnits > 0) {
      suggestions.push(
        `Giảm số lượng lô xuống tối đa ${capacity.remainingUnits.toLocaleString('en-US')} sản phẩm để hợp lệ với giới hạn dự án.`,
      );
    }
  }
  if (totalProdCost > accountBalanceUsd + 0.01) {
    hardBlockers.push(
      `Không đủ số dư tài khoản ${venture.account === 'company' ? 'Công ty' : 'Cá nhân'} để sản xuất lô này (cần $${totalProdCost.toLocaleString('en-US')}, hiện có $${Math.floor(accountBalanceUsd).toLocaleString('en-US')}).`,
    );
    risks.push('Ngân sách sản xuất vượt số dư hiện có của tài khoản gắn với dự án.');
    suggestions.push('Giảm số lượng lô ban đầu hoặc nạp thêm tiền vào tài khoản trước khi phát hành.');
  }

  // --- PILLAR 1: Creative Director & Celebrity Stylist (Aesthetics, Material-Silhouette Fit, Brand Fit) ---
  let creativeScore = 66;
  const matLower = material.toLowerCase();
  const silLower = `${sil.label} ${draft.subStyle}`.toLowerCase();
  const vibeLower = styleVibe.toLowerCase();

  if (material.length >= 4) creativeScore += 7;
  else {
    creativeScore -= 8;
    risks.push('Chưa khai báo chất liệu vải/bề mặt cụ thể, khó định vị phân khúc sản phẩm.');
    suggestions.push('Chọn rõ chất liệu chủ đạo (da lộn, cotton 520gsm, lụa satin, len cashmere...).');
  }

  if (colorPattern.length >= 3) creativeScore += 6;
  else {
    creativeScore -= 5;
    suggestions.push('Bổ sung bảng màu / họa tiết rõ ràng để tăng độ nhận diện trên lookbook & MXH.');
  }

  if (styleVibe.length >= 3) creativeScore += 6;
  if (keyDetails.length >= 6) creativeScore += 5;
  if (conceptNote.length >= 24) creativeScore += 6;
  else {
    suggestions.push('Viết thêm 1–2 câu mô tả ý tưởng thiết kế để stylist & truyền thông dễ kể câu chuyện thương hiệu.');
  }

  // Material vs Silhouette compatibility heuristics
  let materialMismatch = false;
  if (
    /(giày|sneaker|boots|loafer|footwear|shoes)/i.test(silLower) &&
    /(lụa|satin|tơ tằm|voan|len|cashmere)/i.test(matLower) &&
    !/(da|lưới|canvas|suede|cao su)/i.test(matLower)
  ) {
    materialMismatch = true;
    creativeScore -= 16;
    risks.push(`Chất liệu "${material}" quá mỏng/mềm so với kết cấu ${sil.label}, dễ mất phom khi mang thực tế.`);
    suggestions.push('Đổi hoặc phối thêm da bê, da lộn, canvas dày hoặc lưới kỹ thuật cho phom giày.');
  } else if (
    /(sơ mi|shirt)/i.test(silLower) &&
    /(dạ wool 600|da bò dày|cao su|nhựa)/i.test(matLower)
  ) {
    materialMismatch = true;
    creativeScore -= 14;
    risks.push(`Chất liệu "${material}" quá nặng và bí cho phom sơ mi, giảm tính ứng dụng.`);
    suggestions.push('Dùng lụa tơ tằm, cotton poplin hoặc linen pha cao cấp để giữ độ thoáng & rủ.');
  } else if (
    /(đầm|dress|evening)/i.test(silLower) &&
    /(denim 14oz|vải dù)/i.test(matLower) &&
    !/(avant|y2k|street)/i.test(vibeLower)
  ) {
    creativeScore -= 8;
    risks.push(`Chất liệu "${material}" hơi cứng với phom ${sil.label} nếu không định hướng theo phong cách Avant-Garde/Street.`);
  } else if (
    (/(áo khoác|jacket|bomber|biker|blazer)/i.test(silLower) && /(da|dạ|wool|denim|techwear|velour)/i.test(matLower)) ||
    (/(quần âu|trousers)/i.test(silLower) && /(len|cashmere|wool|cotton|lụa)/i.test(matLower)) ||
    (/(giày|boots|sneaker)/i.test(silLower) && /(da|suede|lộn|canvas|lưới)/i.test(matLower)) ||
    (/(hoodie|tee)/i.test(silLower) && /(cotton|nỉ|french terry|velour)/i.test(matLower)) ||
    (/(đầm|set|sơ mi)/i.test(silLower) && /(lụa|satin|tơ tằm|nhung|velour|cashmere)/i.test(matLower)) ||
    (/(túi|bag|phụ kiện|accessory)/i.test(silLower) && /(da|saffiano|bạc|acetate|titan|canvas)/i.test(matLower))
  ) {
    creativeScore += 7;
  }

  // Wavy showbiz brand-fit synergy
  if (/(street|west coast|hip-hop|luxury|quiet|stage|rockstar|avant|minimal|couture|studio)/i.test(vibeLower)) {
    creativeScore += 4;
  }
  creativeScore = Math.max(32, Math.min(98, Math.round(creativeScore)));

  const creativeComment = materialMismatch
    ? `Ý tưởng "${cleanName || 'mẫu mới'}" có cá tính nhưng sự kết hợp giữa ${sil.label} và "${material}" đang bị lệch công năng. Cần chỉnh lại chất liệu để giữ được độ sang và cảm giác mặc thực tế.`
    : creativeScore >= 85
      ? `Phom ${sil.label} kết hợp ${material || 'chất liệu đã chọn'} cùng sắc thái ${colorPattern || 'tối giản'} cực kỳ ăn nhập với hình tượng nghệ sĩ của ${mcName}. Rất dễ tạo điểm nhấn khi lên lookbook hoặc mặc đi sự kiện.`
      : `Tổng thể "${cleanName || 'mẫu mới'}" (${styleVibe || 'đương đại'}) có nền thẩm mỹ khá ổn, nhưng bổ sung thêm chi tiết nhận diện độc bản sẽ giúp fan và báo chí nhớ mặt sản phẩm ngay lần đầu thấy.`;

  // --- PILLAR 2: Master Tailor & Production Specialist (Cost realism, Material tier, Edition scarcity) ---
  let prodScore = 72;
  const isLuxuryMaterial = /(da cừu|da bê|da lộn|cashmere|lụa|tơ tằm|saffiano|bạc 925|acetate|selvedge|wool 600)/i.test(matLower);
  const [minBenchCost, maxBenchCost] = sil.benchmarkCost;

  if (cost <= 0) {
    prodScore -= 25;
    risks.push('Giá vốn sản xuất đang bằng $0 — số liệu sản xuất chưa thực tế.');
  } else if (isLuxuryMaterial && cost < Math.round(minBenchCost * 0.72)) {
    prodScore -= 18;
    risks.push(
      `Giá vốn $${cost}/sp quá thấp so với chất liệu cao cấp "${material}" (mức xưởng chuẩn thường từ $${minBenchCost}+), rủi ro hoàn thiện kém và bị fan chê chất vải.`,
    );
    suggestions.push(`Nâng giá vốn sản xuất lên khoảng $${minBenchCost}–$${Math.round((minBenchCost + maxBenchCost) / 2)} để đảm bảo chất lượng xưởng.`);
  } else if (cost > maxBenchCost * 1.65) {
    prodScore -= 10;
    risks.push(`Giá vốn $${cost}/sp cao hơn đáng kể mặt bằng sản xuất ${sil.label}, dễ gây áp lực dòng tiền tồn kho.`);
    suggestions.push(`Tối ưu lại giá vốn về vùng $${minBenchCost}–$${maxBenchCost} hoặc định vị bản siêu giới hạn.`);
  } else {
    prodScore += 10;
  }

  if (qty > capacity.remainingUnits || capacity.isSlotsFull) {
    prodScore -= 22;
  } else if (qty >= 50 && qty <= Math.max(120, Math.round(sil.suggestedQty * 1.45))) {
    prodScore += 10;
  } else if (qty > sil.suggestedQty * 2.2) {
    prodScore -= 10;
    risks.push(`Sản lượng ${qty.toLocaleString('en-US')} sp cho một mẫu đơn lẻ khá lớn, làm giảm độ khan hiếm (scarcity) của đợt drop.`);
    suggestions.push(`Nên giữ lô mở bán đầu tiên quanh ${sil.suggestedQty}–${Math.round(sil.suggestedQty * 1.3)} sp để dễ tạo hiệu ứng Sold Out.`);
  } else if (qty < 25) {
    prodScore -= 4;
    suggestions.push('Lô dưới 25 sản phẩm có chi phí lên rập đơn vị cao; cân nhắc nâng lên 50–120 sp nếu không phải bản VIP.');
  }

  prodScore = Math.max(30, Math.min(97, Math.round(prodScore)));

  const prodComment =
    qty > capacity.remainingUnits
      ? `Lệnh sản xuất ${qty.toLocaleString('en-US')} sp đang vượt trần giới hạn còn lại của dự án (${capacity.remainingUnits.toLocaleString('en-US')} sp). Xưởng không thể mở dây chuyền trước khi điều chỉnh lại quy mô lô.`
      : prodScore >= 84
        ? `Cơ cấu giá vốn $${cost}/sp cho lô ${qty.toLocaleString('en-US')} chiếc rất sát thực tế gia công cao cấp. Quy mô giới hạn hợp lý để kiểm soát QC và tạo độ khan hiếm cho BST.`
        : `Định mức sản xuất hiện ở mức trung bình ($${cost}/sp · ${qty.toLocaleString('en-US')} sp). Cần rà soát lại độ khớp giữa chi phí vật tư "${material || 'chưa rõ'}" và quy mô lô trước khi ký xưởng.`;

  // --- PILLAR 3: Showbiz Market & Pricing Strategist (Price segment, Margin, Demand vs Fame) ---
  let marketScore = 70;
  const [minBenchPrice, maxBenchPrice] = sil.benchmarkPrice;
  const scaledMinPrice = Math.round(minBenchPrice * Math.max(0.85, fameMultiplier * 0.9));
  const scaledMaxPrice = Math.round(maxBenchPrice * fameMultiplier * (hasTopChart ? 1.15 : 1));
  const markup = cost > 0 ? price / cost : 0;
  const marginPct = price > 0 ? Math.round(((price - cost) / price) * 100) : 0;

  if (price <= cost) {
    marketScore -= 35;
    risks.push(`Giá bán $${price} thấp hơn hoặc bằng giá vốn $${cost} — bán ra sẽ lỗ trực tiếp từng sản phẩm!`);
    suggestions.push(`Đặt giá bán lẻ tối thiểu từ $${Math.max(scaledMinPrice, Math.round(cost * 2.5))} để có biên lãi lành mạnh.`);
  } else if (marginPct < 45) {
    marketScore -= 14;
    risks.push(`Biên lợi nhuận gộp chỉ ${marginPct}% (giá $${price} / vốn $${cost}), khá mỏng sau khi trừ chi phí vận hành & marketing.`);
    suggestions.push(`Tăng giá bán lên khoảng $${Math.round(cost * 2.8)}–$${Math.round(cost * 3.8)} để đạt biên lãi 64%–74%.`);
  } else if (markup > 7.5 || price > scaledMaxPrice * 1.45) {
    marketScore -= 18;
    risks.push(
      `Giá bán $${price} đang lệch phân khúc so với chuẩn ${sil.label} và độ phủ hiện tại của ${mcName} (vùng đẹp $${scaledMinPrice}–$${scaledMaxPrice}), dễ bị MXH soi là "ngáo giá".`,
    );
    suggestions.push(`Điều chỉnh giá lẻ về khoảng $${scaledMinPrice}–$${scaledMaxPrice} để tối ưu tốc độ cháy hàng.`);
  } else if (price < scaledMinPrice * 0.65 && isLuxuryMaterial) {
    marketScore -= 8;
    risks.push(`Định giá $${price} khá thấp so với hình ảnh xa xỉ của chất liệu "${material}", có thể làm giảm cảm nhận đẳng cấp của thương hiệu.`);
  } else if (markup >= 2.4 && markup <= 5.2 && price >= scaledMinPrice * 0.85 && price <= scaledMaxPrice * 1.15) {
    marketScore += 16;
  } else {
    marketScore += 6;
  }

  if (hasTopChart) marketScore += 6;
  if (followers >= 1_000_000) marketScore += 4;
  marketScore = Math.max(28, Math.min(98, Math.round(marketScore)));

  const marketComment =
    price <= cost
      ? `Mức giá $${price} trên vốn $${cost} là không thể thương mại hóa vì âm biên lãi. Cần chỉnh ngay khung giá trước khi niêm yết.`
      : marketScore >= 84
        ? `Điểm giá $${price} (biên lãi ${marginPct}%) nằm đúng "điểm ngọt" phân khúc của ${mcName}${hasTopChart ? ' kết hợp sức bật Top BXH' : ''}. Dự báo tốc độ tiêu thụ lô ${qty.toLocaleString('en-US')} sp sẽ rất tích cực.`
        : `Khung giá $${price} (biên lãi ${marginPct}%) cần cân chỉnh thêm để vừa giữ được hình ảnh thương hiệu ${mcName}, vừa khớp sức mua thực tế của tệp fan (vùng khuyến nghị $${scaledMinPrice}–$${scaledMaxPrice}).`;

  const overallScore = Math.max(
    25,
    Math.min(98, Math.round(creativeScore * 0.36 + prodScore * 0.28 + marketScore * 0.36)),
  );

  const grade: ShowbizFashionExpertReview['grade'] =
    overallScore >= 88
      ? 'S'
      : overallScore >= 78
        ? 'A'
        : overallScore >= 66
          ? 'B'
          : overallScore >= 52
            ? 'C'
            : 'D';

  const verdictLabel =
    grade === 'S'
      ? 'Chuẩn Flagship Showbiz — Sẵn sàng tạo cơn sốt'
      : grade === 'A'
        ? 'Rất khả thi — Khuyên đưa ra thị trường'
        : grade === 'B'
          ? 'Đạt chuẩn thương mại — Có thể mở bán'
          : grade === 'C'
            ? 'Còn rủi ro phân khúc — Nên tinh chỉnh thêm'
            : 'Rủi ro cao — Khuyến nghị sửa trước khi mở bán';

  const demandBoostDelta =
    grade === 'S' ? 8 : grade === 'A' ? 5 : grade === 'B' ? 2 : grade === 'C' ? -2 : -6;

  const summary =
    hardBlockers.length > 0
      ? `Hội đồng chấm ${overallScore}/100 (Hạng ${grade}), nhưng còn ${hardBlockers.length} điểm chặn bắt buộc cần xử lý trước khi mở bán.`
      : risks.length === 0
        ? `Hội đồng đồng thuận cao (${overallScore}/100 · Hạng ${grade}): thiết kế "${cleanName}" cân bằng xuất sắc giữa thẩm mỹ, chất liệu và bài toán lợi nhuận.`
        : `Hội đồng chấm ${overallScore}/100 (Hạng ${grade}). Mẫu có thể đưa ra thị trường, nhưng có ${risks.length} cảnh báo rủi ro nên cân nhắc tinh chỉnh.`;

  const panelNotes: ShowbizFashionExpertMemberNote[] = [
    {
      role: 'Giám đốc Sáng tạo & Stylist',
      expertName: 'Elena Vance',
      score: creativeScore,
      comment: creativeComment,
    },
    {
      role: 'Chuyên gia Sản xuất & Chất liệu',
      expertName: 'Kenji Takahashi',
      score: prodScore,
      comment: prodComment,
    },
    {
      role: 'Chiến lược Thị trường & Định giá',
      expertName: 'Marcus Sterling',
      score: marketScore,
      comment: marketComment,
    },
  ];

  return {
    review: {
      overallScore,
      grade,
      verdictLabel,
      summary,
      panelNotes,
      risks,
      suggestions:
        suggestions.length > 0
          ? suggestions
          : [
              'Có thể đẩy thêm ảnh lookbook thật và đăng bài teaser trên MXH ngay sau khi mở bán để tối đa hóa sức mua ngày đầu.',
            ],
      demandBoostDelta,
      reviewedAt: Date.now(),
    },
    canRelease: hardBlockers.length === 0,
    hardBlockers,
  };
}

export interface LabProductAppraisalParams {
  state: ArkState;
  phone: ShowbizPhoneState;
  venture: ShowbizBusinessVenture;
  accountBalanceUsd: number;
  mcName: string;
  draft: LabProductFormDraft;
  editingItem?: ShowbizVentureProductItem | null;
}

function scoreToGrade(score: number): ShowbizFashionExpertReview['grade'] {
  if (score >= 88) return 'S';
  if (score >= 78) return 'A';
  if (score >= 66) return 'B';
  if (score >= 52) return 'C';
  return 'D';
}

function gradeToDemandBoost(grade: ShowbizFashionExpertReview['grade']): number {
  return grade === 'S' ? 8 : grade === 'A' ? 5 : grade === 'B' ? 2 : grade === 'C' ? -2 : -6;
}

function extractSignificantTokens(text: string): string[] {
  const stop = new Set([
    'wavys',
    'limited',
    'collab',
    'edition',
    'model',
    'version',
    'color',
    'black',
    'white',
    'size',
    'mẫu',
    'bản',
    'giới',
    'hạn',
    'thương',
    'mại',
    'phối',
    'màu',
    'chất',
    'liệu',
  ]);
  return Array.from(
    new Set(
      text
        .toLowerCase()
        .replace(/[^a-z0-9à-ỹ\s-]/gi, ' ')
        .split(/\s+/)
        .map((t) => t.trim())
        .filter((t) => t.length >= 4 && !stop.has(t)),
    ),
  );
}

function assessCraftTier(
  cat: LabProductFormDraft['labCategory'],
  combinedText: string,
  material: string,
): { level: 0 | 1 | 2 | 3; label: string; mismatchReason?: string } {
  const low = combinedText.toLowerCase();
  const matLow = material.toLowerCase().trim();
  if (!matLow) {
    return { level: 0, label: 'chưa ghi rõ chất liệu' };
  }

  if (cat === 'footwear') {
    if (
      /(lụa|satin|tơ tằm|voan|chiffon|ren)/i.test(matLow) &&
      !/(da|suede|lộn|mesh|lưới|canvas|cao su|rubber|nubuck|nylon|cordura|gore|vibram|carbon|eva|tpu)/i.test(
        matLow,
      )
    ) {
      return {
        level: 1,
        label: 'chất liệu quá mềm cho phom giày',
        mismatchReason: `Chất liệu "${material}" quá mỏng/mềm để giữ kết cấu giày nếu không lót hoặc gia cố thêm da/lưới/cao su.`,
      };
    }
    if (
      /(carbon|vibram|gore-?tex|dyneema|cordura|da bê|calfskin|full-?grain|goodyear|thủ công|handmade|custom\s*mold|đúc riêng|3\s*lớp|chống nước|waterproof|titanium|titan|đánh số|series)/i.test(
        low,
      )
    ) {
      return { level: 3, label: 'chế tác kỹ thuật / vật liệu cao cấp' };
    }
    if (
      /(da lộn|suede|nubuck|da thật|leather|mesh|lưới kỹ thuật|phản quang|reflective|chunky|đế răng cưa|tpu|eva|layer|khóa|tag|khắc)/i.test(
        low,
      )
    ) {
      return { level: 2, label: 'vật liệu & cấu trúc có điểm nhấn' };
    }
    return { level: 1, label: 'vật liệu tiêu chuẩn' };
  }

  if (cat === 'jewelry') {
    if (
      /(18k|24k|14k|vàng|gold|bạch kim|platinum|kim cương|diamond|đá quý|sapphire|emerald|ruby|ngọc|grillz|đúc nguyên khối|solid|thủ công|handmade|đánh số|series)/i.test(
        low,
      )
    ) {
      return { level: 3, label: 'kim loại quý / chế tác thủ công cao cấp' };
    }
    if (
      /(bạc\s*925|925|sterling|rhodium|titan|titanium|patina|oxy hóa|oxidized|men|enamel|onyx|obsidian|khắc|engrave|mã bst|logo|charm|ngọc trai|pearl)/i.test(
        low,
      )
    ) {
      return { level: 2, label: 'hoàn thiện bạc/kim loại đặc trưng' };
    }
    return { level: 1, label: 'vật liệu trang sức cơ bản' };
  }

  // Apparel
  if (
    /(nylon\s*3\s*lớp|3\s*lớp|3-?layer|gore-?tex|chống nước|waterproof|lót lụa|lụa|silk|cashmere|da cừu|da bê|lambskin|calfskin|selvedge|japanese denim|dyneema|seam-?sealed|thủ công|handmade|500\s*gsm|520\s*gsm|600\s*gsm|đánh số|series)/i.test(
      low,
    )
  ) {
    return { level: 3, label: 'vải kỹ thuật / cao cấp giàu giá trị chế tác' };
  }
  if (
    /(heavyweight|400\s*gsm|450\s*gsm|french terry|nỉ dày|wool|len|denim|ripstop|waxed|washed|distressed|nylon|corduroy|velour|nhung|boxy|oversized|cropped|long-?line|modular|xẻ|khóa|tag|layer|phối)/i.test(
      low,
    )
  ) {
    return { level: 2, label: 'chất liệu & phom dáng có chủ đích' };
  }
  return { level: 1, label: 'chất liệu phổ thông' };
}

function buildAppraisalContextSnapshot(params: LabProductAppraisalParams) {
  const { state, phone, venture, draft, editingItem } = params;
  const cleanName = draft.name.trim();
  const siblingItems = (venture.items || []).filter(
    (x) => !editingItem || x.id !== editingItem.id,
  );

  const itemTokens = extractSignificantTokens(
    `${cleanName} ${draft.structureOrLinkedPair} ${draft.sizeOrEngraving} ${draft.conceptNote}`,
  );
  const bstTokens = extractSignificantTokens(
    `${venture.name} ${venture.dropCode || ''} ${venture.dropConceptNote || ''}`,
  );

  const detailsAndNoteLow =
    `${cleanName} ${draft.structureOrLinkedPair} ${draft.linkedFootwearName || ''} ${draft.sizeOrEngraving} ${draft.conceptNote} ${draft.colorPattern}`.toLowerCase();

  // Check if item links to sibling items or BST DNA (explicit linkedFootwearId/Name counts directly!)
  const explicitLinkedFootwear =
    draft.labCategory === 'apparel' && (draft.linkedFootwearId || draft.linkedFootwearName)
      ? siblingItems.find(
          (sib) =>
            (draft.linkedFootwearId && sib.id === draft.linkedFootwearId) ||
            (draft.linkedFootwearName &&
              sib.name.toLowerCase() === draft.linkedFootwearName.trim().toLowerCase()),
        ) ||
        (draft.linkedFootwearName?.trim()
          ? ({ name: draft.linkedFootwearName.trim() } as ShowbizVentureProductItem)
          : undefined)
      : undefined;

  const linkedSibling =
    explicitLinkedFootwear ||
    siblingItems.find((sib) => {
      const sibLow = sib.name.toLowerCase();
      if (sibLow.length >= 4 && detailsAndNoteLow.includes(sibLow)) return true;
      const sibTokens = extractSignificantTokens(sib.name);
      return sibTokens.some((t) => detailsAndNoteLow.includes(t));
    });
  const matchesBstDna =
    Boolean(linkedSibling) ||
    bstTokens.some((t) => detailsAndNoteLow.includes(t)) ||
    Boolean(
      venture.dropCode &&
        detailsAndNoteLow.includes(venture.dropCode.trim().toLowerCase()),
    );

  // Recent story turns & MXH posts
  const recentTurns = (state.turns || []).slice(-6);
  const storyCorpus = recentTurns
    .map((t) => `${t.user || ''} ${t.assistant || ''}`)
    .join(' ')
    .toLowerCase();
  const recentPosts = (phone.posts || []).slice(0, 20);
  const mxhCorpus = recentPosts
    .map((p) => `${p.content || ''} ${p.authorName || ''}`)
    .join(' ')
    .toLowerCase();

  const probeKeys = Array.from(
    new Set([
      ...(cleanName.length >= 4 ? [cleanName.toLowerCase()] : []),
      ...(venture.name.trim().length >= 4 ? [venture.name.trim().toLowerCase()] : []),
      ...(venture.dropCode?.trim() ? [venture.dropCode.trim().toLowerCase()] : []),
      ...itemTokens.slice(0, 4),
    ]),
  );

  const storyMentioned = probeKeys.some((k) => storyCorpus.includes(k));
  const mxhMentioned = probeKeys.some((k) => mxhCorpus.includes(k));

  const followers = Math.max(
    phone.creatorStats?.instaFollowers || 0,
    phone.creatorStats?.spotifyMonthlyListeners || 0,
    0,
  );
  const hasTopChart =
    (phone.economy?.billboard || []).some(
      (e) => isChartEntryOwnedByMain(e, state, phone) && e.rank <= 20,
    ) ||
    (phone.storyChartAchievements || []).some((a) => a.rank <= 10);

  const isReleased = editingItem?.releaseStatus === 'released';
  const soldQty = isReleased ? Math.max(0, Math.round(editingItem?.soldQty || 0)) : 0;

  return {
    siblingItems,
    linkedSibling,
    matchesBstDna,
    storyMentioned,
    mxhMentioned,
    followers,
    hasTopChart,
    isReleased,
    soldQty,
    recentStoryExcerpt: recentTurns
      .slice(-3)
      .map((t) => (t.assistant || t.user || '').replace(/\s+/g, ' ').trim().slice(0, 260))
      .filter(Boolean)
      .join(' | '),
    recentMxhExcerpt: recentPosts
      .slice(0, 5)
      .map((p) => `${p.authorName || 'MXH'}: ${(p.content || '').replace(/\s+/g, ' ').trim().slice(0, 120)}`)
      .filter(Boolean)
      .join(' | '),
  };
}

/**
 * Thẩm định sản phẩm Wavys LAB sát thực tế cho 3 nhóm Footwear / Apparel / Jewelry.
 * - KHÔNG ép điểm / hạ hạng chỉ vì giá bán lẻ khác mức mặc định.
 * - Đánh giá toàn diện theo danh mục, phân hạng (GR/Limited/Collab), chất liệu/phom/chi tiết chế tác,
 *   cơ cấu vốn-giá-biên lãi, quy mô lô, độ khớp BST/mạch truyện/MXH và tiến độ bán thực tế (nếu đã mở bán).
 */
export function evaluateLabProductDesign(
  params: LabProductAppraisalParams,
): ExpertEvaluationResult {
  const { venture, accountBalanceUsd, mcName, draft, editingItem } = params;
  const baseCap = getVentureCapacityInfo(venture);
  const editingBatch = editingItem ? Math.max(0, Math.round(editingItem.batchQty || 0)) : 0;
  const otherUnits = Math.max(0, baseCap.usedUnits - editingBatch);
  const effectiveMaxUnits = Math.max(
    otherUnits,
    Math.round(draft.projectMaxUnitsCap || baseCap.maxUnits || DEFAULT_FASHION_MAX_UNITS_CAP),
  );
  const remainingUnits = Math.max(0, effectiveMaxUnits - otherUnits);
  const isSlotsFull = !editingItem && baseCap.isSlotsFull;

  const cat = draft.labCategory;
  const catMeta = LAB_CATEGORY_META[cat];
  const tierMeta = PRODUCT_TIER_META[draft.tier];
  const ctx = buildAppraisalContextSnapshot(params);

  const cleanName = draft.name.trim();
  const itemType = draft.itemTypeLabel.trim();
  const fit = draft.silhouetteFit.trim();
  const material = draft.material.trim();
  const colorPattern = draft.colorPattern.trim();
  const details =
    cat === 'jewelry' ? draft.sizeOrEngraving.trim() : draft.structureOrLinkedPair.trim();
  const conceptNote = draft.conceptNote.trim();

  const financials = computeProductFinancials(draft);
  const cost = Math.max(0, Number(draft.unitCostUsd) || 0);
  const price = Math.max(0, Number(draft.unitPriceUsd) || 0);
  const qty = Math.max(0, Math.round(Number(draft.batchQty) || 0));
  const markup = cost > 0 ? price / cost : 0;

  const prevCapital = editingItem ? computeItemTotalCapitalUsd(editingItem) : 0;
  const requiredCashDelta = Math.max(
    0,
    Number((financials.totalCapitalUsd - prevCapital).toFixed(2)),
  );

  const craft = assessCraftTier(
    cat,
    `${itemType} ${fit} ${material} ${details} ${conceptNote} ${cleanName}`,
    material,
  );

  const risks: string[] = [];
  const suggestions: string[] = [];
  const hardBlockers: string[] = [];

  if (!cleanName) hardBlockers.push('Chưa nhập tên mẫu sản phẩm.');
  if (price <= 0) hardBlockers.push('Giá bán lẻ ($) phải lớn hơn 0.');
  if (qty <= 0) hardBlockers.push('SL lô (sp) phải từ 1 trở lên.');
  if (editingItem && ctx.isReleased && qty < ctx.soldQty) {
    hardBlockers.push(
      `SL lô (${qty}) không được thấp hơn số lượng đã bán (${ctx.soldQty} sp).`,
    );
  }
  if (isSlotsFull) {
    hardBlockers.push(
      `Dự án "${venture.name}" đã chạm giới hạn số mẫu (${baseCap.usedSlots}/${baseCap.maxSlots} mẫu).`,
    );
  }
  if (qty > remainingUnits) {
    hardBlockers.push(
      `SL lô (${qty.toLocaleString('en-US')} sp) vượt trần sản lượng còn lại (${remainingUnits.toLocaleString('en-US')} / ${effectiveMaxUnits.toLocaleString('en-US')} sp).`,
    );
    suggestions.push(
      `Nâng trần sản lượng dự án hoặc giảm SL lô về tối đa ${remainingUnits.toLocaleString('en-US')} sp.`,
    );
  }
  if (requiredCashDelta > accountBalanceUsd + 0.01) {
    hardBlockers.push(
      `Số dư TK ${venture.account === 'company' ? 'Công ty' : 'Cá nhân'} chưa đủ vốn (cần thêm $${requiredCashDelta.toLocaleString('en-US')}, hiện có $${Math.floor(accountBalanceUsd).toLocaleString('en-US')}).`,
    );
  }

  // ================= 1. THIẾT KẾ, CHẤT LIỆU & ĐỘ KHỚP BST =================
  let craftScore = 68;
  if (itemType.length >= 2) craftScore += 4;
  if (material.length >= 3) craftScore += 6;
  else {
    craftScore -= 11;
    risks.push('Chưa ghi rõ chất liệu/hoàn thiện, thiếu cơ sở thuyết phục mức giá bán lẻ.');
    suggestions.push(
      cat === 'jewelry'
        ? 'Ghi cụ thể chất liệu & hoàn thiện (VD: Bạc 925, Vàng 18K, Rhodium, patina cổ) để củng cố giá trị món.'
        : 'Ghi rõ chất liệu chủ đạo để củng cố độ tin cậy về chất lượng hoàn thiện.',
    );
  }
  if (craft.mismatchReason) {
    craftScore -= 15;
    risks.push(craft.mismatchReason);
  } else if (craft.level === 3) {
    craftScore += 11;
  } else if (craft.level === 2) {
    craftScore += 7;
  } else if (craft.level === 1) {
    craftScore += 2;
  }

  if (colorPattern.length >= 2) craftScore += 4;
  if (cat !== 'jewelry' && fit.length >= 3) craftScore += 4;
  if (details.length >= 6) craftScore += 6;
  else if (suggestions.length === 0) {
    suggestions.push(
      cat === 'jewelry'
        ? 'Bổ sung kích thước/trọng lượng hoặc chi tiết khắc mã BST để tăng giá trị sưu tầm.'
        : 'Bổ sung chi tiết cấu trúc hoặc set phối liên kết để tạo điểm neo nhận diện trong BST.',
    );
  }
  if (ctx.matchesBstDna) craftScore += 5;
  if (conceptNote.length >= 16) craftScore += 3;
  if ((draft.tier === 'limited' || draft.tier === 'collab') && craft.level >= 2) {
    craftScore += 3;
  }
  craftScore = Math.max(30, Math.min(98, Math.round(craftScore)));

  const craftHighlights = [
    itemType || catMeta.viLabel,
    fit ? `phom ${fit}` : '',
    material ? `chất liệu ${material}` : '',
    details ? (cat === 'jewelry' ? `chi tiết ${details}` : `cấu trúc ${details}`) : '',
  ]
    .filter(Boolean)
    .slice(0, 3)
    .join(', ');

  const dnaNote = ctx.linkedSibling
    ? ` ăn khớp trực tiếp với "${ctx.linkedSibling.name}" trong ${venture.name}`
    : ctx.matchesBstDna
      ? ` bám sát DNA của BST ${venture.name}`
      : '';

  const craftComment = craft.mismatchReason
    ? craft.mismatchReason
    : craft.level >= 2
      ? `${craftHighlights || cleanName} đạt ${craft.label}${dnaNote}, đủ độ hoàn thiện cho phân hạng ${tierMeta.shortLabel}.`
      : material
        ? `${craftHighlights || cleanName} ở mức ${craft.label}${dnaNote}; có thể nhấn mạnh thêm hoàn thiện hoặc chi tiết nhận diện riêng.`
        : `Mẫu "${cleanName || 'mới'}" (${catMeta.label} · ${tierMeta.shortLabel}) còn thiếu thông tin chất liệu/chi tiết chế tác để định vị rõ đẳng cấp.`;

  // ================= 2. ĐỊNH GIÁ, GIÁ VỐN & BIÊN LÃI (KHÔNG ÉP GIÁ MẪU) =================
  let pricingScore = 74;
  const highTicketThreshold =
    cat === 'jewelry' ? 450 : cat === 'footwear' ? 420 : 380;
  const isHighTicket = price >= highTicketThreshold;
  const isCollectorOrPrestige = draft.tier === 'limited' || draft.tier === 'collab';
  const hasRealCostBasis = cost > 0 && cost >= price * 0.2;
  const hasStrongBrandPull =
    ctx.followers >= 500_000 || ctx.hasTopChart || ctx.storyMentioned || ctx.mxhMentioned;
  const highPriceJustified =
    isCollectorOrPrestige || craft.level >= 2 || hasRealCostBasis || hasStrongBrandPull;

  if (price <= cost) {
    pricingScore -= 42;
    risks.push(`Giá bán $${price.toLocaleString('en-US')} thấp hơn hoặc bằng giá vốn $${cost.toLocaleString('en-US')} — bán ra bị lỗ trực tiếp.`);
    suggestions.unshift(
      `Nâng giá bán lẻ cao hơn giá vốn (tối thiểu từ $${Math.max(Math.round(cost * 2.2), cost + 25).toLocaleString('en-US')}) để có biên lãi dương.`,
    );
  } else {
    if (cost <= 0) {
      pricingScore -= 16;
      risks.push('Giá vốn SX đang bằng $0 nên chưa phản ánh chi phí gia công thực tế.');
    } else if (craft.level === 3 && cost < 18) {
      pricingScore -= 8;
      risks.push(
        `Giá vốn $${cost}/sp khá thấp so với mô tả chế tác cao cấp ("${material}"), dễ bị nghi ngờ chất lượng hoàn thiện.`,
      );
    }

    if (financials.netMarginPct < 15) {
      pricingScore -= 16;
      risks.push(
        `Biên lãi ròng chỉ ${financials.netMarginPct}% sau khi trừ MKT ($${financials.marketingCostUsd.toLocaleString('en-US')}) & vận hành ($${financials.operatingCostPerCycleUsd.toLocaleString('en-US')}).`,
      );
      if (suggestions.length === 0) {
        suggestions.push(
          'Giảm bớt ngân sách MKT/vận hành trên mẫu hoặc tăng nhẹ giá bán lẻ để bảo vệ biên lãi ròng trên 25%.',
        );
      }
    } else if (financials.netMarginPct < 28) {
      pricingScore -= 5;
      risks.push(`Biên lãi ròng ${financials.netMarginPct}% hơi mỏng, cần tốc độ bán đều để tối ưu lợi nhuận.`);
    } else if (financials.grossMarginPct < 38) {
      pricingScore -= 8;
      risks.push(`Biên lãi gộp ${financials.grossMarginPct}% khá sát giá vốn (hệ số giá ${markup.toFixed(1)}x).`);
    } else if (financials.grossMarginPct >= 50 && financials.netMarginPct >= 35) {
      pricingScore += 14;
    } else {
      pricingScore += 8;
    }

    // Đánh giá thực tế theo phân khúc giá cao — không trừ điểm máy móc khi có cơ sở!
    if (isHighTicket) {
      if (highPriceJustified) {
        if (isCollectorOrPrestige || craft.level === 3) {
          pricingScore += 4;
        }
        if (draft.tier === 'gr' && price >= highTicketThreshold * 2) {
          risks.push(
            `Giá $${price.toLocaleString('en-US')} ở phân khúc cao sẽ kén tệp khách đại chúng của bản GR, cần độ phủ hình ảnh mạnh.`,
          );
        } else if (price >= highTicketThreshold * 2.4 && ctx.followers < 200_000 && !ctx.storyMentioned) {
          risks.push(
            `Giá $${price.toLocaleString('en-US')} thuộc phân khúc sưu tầm cao — biên lãi tốt nhưng kén khách, phụ thuộc mạnh vào sức hút lookbook/truyện.`,
          );
        }
      } else if (markup > 9.5 && craft.level <= 1) {
        pricingScore -= 10;
        risks.push(
          `Giá bán $${price.toLocaleString('en-US')} gấp ${markup.toFixed(1)}x giá vốn trên bản GR nhưng chưa nêu vật liệu/chi tiết cao cấp đỡ giá.`,
        );
        if (suggestions.length === 0) {
          suggestions.push(
            'Nâng cấp mô tả chất liệu/chi tiết chế tác hoặc chuyển sang phân hạng Limited/Collab để xứng tầm mức giá này.',
          );
        }
      }
    }
  }
  pricingScore = Math.max(25, Math.min(98, Math.round(pricingScore)));

  const pricingComment =
    price <= cost
      ? `Giá bán $${price.toLocaleString('en-US')} so với vốn $${cost.toLocaleString('en-US')} bị âm biên lãi, cần chỉnh lại trước khi phát hành.`
      : isHighTicket && highPriceJustified
        ? `Giá $${price.toLocaleString('en-US')} (vốn $${cost.toLocaleString('en-US')} · biên gộp ${financials.grossMarginPct}% · ròng ${financials.netMarginPct}%) có cơ sở nhờ ${isCollectorOrPrestige ? `hạng ${tierMeta.shortLabel}` : 'độ phủ thương hiệu'}${craft.level >= 2 ? ' và chất liệu/chế tác tốt' : ''}; đổi lại tệp khách mua sẽ chọn lọc hơn.`
        : `Giá bán $${price.toLocaleString('en-US')} trên vốn $${cost.toLocaleString('en-US')} tạo biên gộp ${financials.grossMarginPct}% và biên ròng ${financials.netMarginPct}%${financials.netMarginPct >= 35 ? ', cơ cấu lợi nhuận khỏe.' : ', cần theo sát chi phí MKT/vận hành.'}`;

  // ================= 3. QUY MÔ LÔ, BỐI CẢNH TRUYỆN/MXH & TIÊU THỤ =================
  let marketScore = 72;
  const sellThroughPct =
    ctx.isReleased && qty > 0 ? Math.min(100, Math.round((ctx.soldQty / qty) * 100)) : 0;

  if (qty > remainingUnits || isSlotsFull) {
    marketScore -= 18;
  } else if (isCollectorOrPrestige) {
    if (qty > 0 && qty <= 50) {
      marketScore += 7;
      risks.push(
        `Lô rất nhỏ (${qty} sp) dễ cháy hàng nhanh để tạo hype, nhưng giới hạn trần doanh thu đợt mở bán đầu.`,
      );
    } else if (qty <= 500) {
      marketScore += 10;
    } else if (qty <= 1200) {
      marketScore += 5;
    } else {
      marketScore -= 6;
      risks.push(
        `SL lô ${qty.toLocaleString('en-US')} sp hơi lớn đối với phân hạng ${tierMeta.shortLabel}, dễ giảm cảm giác khan hiếm.`,
      );
      if (suggestions.length === 0) {
        suggestions.push(
          'Giữ lô Limited quanh 100–500 sp để tối ưu hiệu ứng khan hiếm, hoặc đổi sang bản GR nếu muốn đánh sản lượng lớn.',
        );
      }
    }
  } else {
    // GR
    if (qty >= 100 && qty <= Math.max(2500, Math.round(ctx.followers / 120))) {
      marketScore += 8;
    } else if (qty < 60) {
      marketScore += 3;
      risks.push(`Lô ${qty} sp khá nhỏ cho bản thương mại (GR), dễ hết hàng sớm khi cầu tăng.`);
    } else if (qty > 4000 && ctx.followers < 500_000 && !ctx.hasTopChart) {
      marketScore -= 6;
      risks.push(
        `SL lô ${qty.toLocaleString('en-US')} sp khá nặng so với độ phủ hiện tại, cần chiến dịch MKT mạnh để tránh tồn kho.`,
      );
    } else {
      marketScore += 5;
    }
  }

  if (ctx.storyMentioned) marketScore += 6;
  if (ctx.mxhMentioned) marketScore += 5;
  if (ctx.hasTopChart) marketScore += 5;
  if (ctx.followers >= 1_000_000) marketScore += 5;
  else if (ctx.followers >= 200_000) marketScore += 3;
  if (financials.marketingCostUsd > 0) marketScore += 3;
  if (ctx.linkedSibling) marketScore += 3;

  // Tiêu thụ thực tế nếu đã mở bán
  if (ctx.isReleased) {
    if (sellThroughPct >= 95) {
      marketScore += 10;
    } else if (sellThroughPct >= 60) {
      marketScore += 7;
    } else if (sellThroughPct >= 25) {
      marketScore += 3;
    } else if ((venture.cyclesSettled || 0) >= 2 && sellThroughPct < 15) {
      marketScore -= 7;
      risks.push(
        `Đã mở bán qua ${venture.cyclesSettled} kỳ nhưng mới bán ${ctx.soldQty}/${qty} sp (${sellThroughPct}%), tốc độ tiêu thụ đang chậm.`,
      );
      if (suggestions.length === 0) {
        suggestions.push(
          'Đẩy thêm bài lookbook MXH hoặc đưa vào mạch truyện để kích hoạt lại sức mua cho mẫu đang bán chậm.',
        );
      }
    }
  }

  marketScore = Math.max(28, Math.min(98, Math.round(marketScore)));

  const buzzTags: string[] = [];
  if (ctx.storyMentioned) buzzTags.push('đã có độ phủ trong mạch truyện');
  if (ctx.mxhMentioned) buzzTags.push('đang có tương tác trên MXH');
  if (ctx.hasTopChart) buzzTags.push('hưởng lực đẩy Top BXH');
  if (ctx.followers >= 200_000) {
    buzzTags.push(
      `tệp fan ${
        ctx.followers >= 1_000_000
          ? `${(ctx.followers / 1_000_000).toFixed(1)}M`
          : `${Math.round(ctx.followers / 1000)}K`
      }`,
    );
  }

  const salesClause = ctx.isReleased
    ? sellThroughPct >= 95
      ? `Thực tế đã cháy hàng (${ctx.soldQty}/${qty} sp)`
      : `Đã mở bán và tiêu thụ ${ctx.soldQty}/${qty} sp (${sellThroughPct}%)`
    : 'Đang ở trạng thái chờ ra mắt (0 đã bán)';

  const marketComment = `${salesClause} với lô ${qty.toLocaleString('en-US')} sp (${tierMeta.shortLabel})${
    buzzTags.length > 0 ? `, cộng hưởng tốt nhờ ${buzzTags.join(', ')}` : ` cho thương hiệu của ${mcName}`
  }.`;

  const overallScore = Math.max(
    25,
    Math.min(98, Math.round(craftScore * 0.35 + pricingScore * 0.33 + marketScore * 0.32)),
  );
  const grade = scoreToGrade(overallScore);

  const verdictLabel =
    grade === 'S'
      ? 'Đánh giá rất cao — Sức hút & cơ cấu nổi bật'
      : grade === 'A'
        ? 'Rất khả thi — Cân bằng tốt để ra mắt'
        : grade === 'B'
          ? 'Khá ổn — Đạt chuẩn thương mại, còn vài điểm lưu ý'
          : grade === 'C'
            ? 'Trung bình — Nên chỉnh lại thông số trước khi bán'
            : 'Rủi ro cao — Cần điều chỉnh giá/vốn hoặc thiết kế';

  const demandBoostDelta = gradeToDemandBoost(grade);

  const dedupedRisks = Array.from(new Set(risks)).slice(0, 3);
  const finalSuggestions = Array.from(new Set(suggestions)).slice(0, hardBlockers.length > 0 ? 2 : 1);

  const summary =
    hardBlockers.length > 0
      ? `Đạt ${overallScore}/100 (Hạng ${grade}), nhưng cần xử lý ${hardBlockers.length} điểm chặn về số dư/trần sản lượng trước khi lưu.`
      : dedupedRisks.length === 0
        ? `"${cleanName}" đạt ${overallScore}/100 (Hạng ${grade}): khớp tốt giữa chế tác ${catMeta.label}, hạng ${tierMeta.shortLabel} và biên lãi ròng ${financials.netMarginPct}%.`
        : `"${cleanName}" đạt ${overallScore}/100 (Hạng ${grade}): có nền tảng ${tierMeta.shortLabel} rõ ràng, lưu ý ${dedupedRisks[0].replace(/\.$/, '').toLowerCase()}.`;

  return {
    review: {
      overallScore,
      grade,
      verdictLabel,
      summary,
      panelNotes: [
        {
          role: 'Bản sắc & Chế tác',
          expertName: 'Thiết kế & Chất liệu',
          score: craftScore,
          comment: craftComment,
        },
        {
          role: 'Kinh tế & Phân khúc',
          expertName: 'Định giá & Biên lãi',
          score: pricingScore,
          comment: pricingComment,
        },
        {
          role: 'Lô hàng, Bối cảnh & Tiêu thụ',
          expertName: 'Quy mô & Sức hút',
          score: marketScore,
          comment: marketComment,
        },
      ],
      risks: dedupedRisks,
      suggestions: finalSuggestions,
      demandBoostDelta,
      reviewedAt: Date.now(),
    },
    canRelease: hardBlockers.length === 0,
    hardBlockers,
    source: 'local',
  };
}

/**
 * Tùy chọn gọi AI phân tích sâu hơn dựa trên đúng dữ liệu sản phẩm + BST + ngữ cảnh truyện/MXH hiện tại.
 * - An toàn tuyệt đối: không sửa bất kỳ state/save nào, luôn giữ hardBlockers từ local,
 *   và tự fallback về kết quả local nếu người dùng chưa cấu hình proxy AI hoặc AI lỗi.
 */
export async function refineLabAppraisalWithAi(
  params: LabProductAppraisalParams,
  localResult: ExpertEvaluationResult,
): Promise<ExpertEvaluationResult> {
  const { state, venture, mcName, draft } = params;
  const ctx = buildAppraisalContextSnapshot(params);
  const financials = computeProductFinancials(draft);
  const catMeta = LAB_CATEGORY_META[draft.labCategory];
  const tierMeta = PRODUCT_TIER_META[draft.tier];
  const details =
    draft.labCategory === 'jewelry'
      ? draft.sizeOrEngraving.trim()
      : draft.structureOrLinkedPair.trim();

  const siblingNames = ctx.siblingItems
    .slice(0, 8)
    .map((s) => `${s.name} ($${s.unitPriceUsd})`)
    .join(', ');

  const productSpecLines = [
    `- Tên mẫu: ${draft.name.trim()}`,
    `- Danh mục: ${catMeta.label} (${catMeta.viLabel}) | Phân hạng: ${tierMeta.label}`,
    draft.itemTypeLabel.trim() ? `- Loại món: ${draft.itemTypeLabel.trim()}` : '',
    draft.labCategory !== 'jewelry' && draft.silhouetteFit.trim()
      ? `- Phom dáng: ${draft.silhouetteFit.trim()}`
      : '',
    `- Chất liệu/hoàn thiện: ${draft.material.trim() || 'Chưa ghi rõ'}`,
    draft.colorPattern.trim() ? `- Phối màu: ${draft.colorPattern.trim()}` : '',
    draft.labCategory === 'apparel' && draft.linkedFootwearName?.trim()
      ? `- Giày Footwear liên kết: ${draft.linkedFootwearName.trim()}`
      : '',
    details
      ? `- ${draft.labCategory === 'jewelry' ? 'Kích thước / khắc' : 'Chi tiết cấu trúc & phối'}: ${details}`
      : '',
    draft.conceptNote.trim() ? `- Ý tưởng: ${draft.conceptNote.trim()}` : '',
    `- Kinh tế: Giá vốn $${draft.unitCostUsd}/sp | Giá bán lẻ $${draft.unitPriceUsd}/sp | Biên gộp ${financials.grossMarginPct}% | Biên ròng ${financials.netMarginPct}% | SL lô ${draft.batchQty} sp | MKT $${financials.marketingCostUsd} | Vận hành/kỳ $${financials.operatingCostPerCycleUsd}`,
    `- Trạng thái bán: ${ctx.isReleased ? `Đã mở bán (${ctx.soldQty}/${draft.batchQty} sp)` : 'Chờ ra mắt (chưa mở bán, 0 đã bán)'}`,
  ]
    .filter(Boolean)
    .join('\n');

  const contextLines = [
    `- Nghệ sĩ/Thương hiệu: ${mcName} | BST: ${venture.name}${venture.dropCode ? ` [${venture.dropCode}]` : ''}`,
    venture.dropConceptNote ? `- Concept BST: ${venture.dropConceptNote.slice(0, 220)}` : '',
    siblingNames ? `- Các mẫu khác trong BST: ${siblingNames}` : '',
    `- Độ phủ: ${ctx.followers.toLocaleString('en-US')} followers${ctx.hasTopChart ? ' · Đang có nhạc Top BXH' : ''}`,
    ctx.recentStoryExcerpt ? `- Ngữ cảnh truyện gần nhất: ${ctx.recentStoryExcerpt.slice(0, 480)}` : '',
    ctx.recentMxhExcerpt ? `- MXH gần đây: ${ctx.recentMxhExcerpt.slice(0, 320)}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const prompt = [
    'Bạn là giám đốc sản phẩm & định giá thực chiến của Wavys LAB (thời trang/giày/trang sức nghệ sĩ).',
    'Hãy thẩm định sản phẩm sau một cách khách quan, sắc bén và sát thực tế.',
    'NGUYÊN TẮC BẮT BUỘC:',
    '1. KHÔNG chấm điểm thấp hoặc ép hạng B chỉ vì giá bán lẻ cao hơn mức thông thường. Nếu giá cao đi kèm phân hạng Limited/Collab, chế tác kỹ thuật/kim loại quý, câu chuyện BST tốt hoặc sức hút nghệ sĩ mạnh, vẫn chấm cao (A/S) và chỉ rõ điểm mạnh + đánh đổi thực tế (VD: kén khách hơn, lô nhỏ dễ cháy hàng...).',
    '2. Chỉ trừ điểm mạnh khi có vấn đề thật: bán lỗ/biên lãi mỏng, thiếu chất liệu rõ ràng, chất liệu lệch công năng, quy mô lô mâu thuẫn phân hạng hoặc bán thực tế đang chậm.',
    '3. Viết cực kỳ ngắn gọn, súc tích bằng tiếng Việt tự nhiên — đúng 3 lý do giải thích rõ vì sao chấm điểm như vậy, tối đa 2 rủi ro thật, và tối đa 1 gợi ý điều chỉnh (để mảng rỗng nếu không cần chỉnh).',
    '4. Trả về DUY NHẤT 1 JSON hợp lệ dạng:',
    '{"overallScore":number,"verdictLabel":string,"summary":string,"reasons":[{"title":"Thiết kế & Chất liệu","score":number,"detail":string},{"title":"Định giá & Biên lãi","score":number,"detail":string},{"title":"Quy mô & Sức hút","score":number,"detail":string}],"risks":string[],"suggestion":string}',
    '',
    '--- THÔNG SỐ SẢN PHẨM ---',
    productSpecLines,
    '',
    '--- BỐI CẢNH BST, TRUYỆN & MXH ---',
    contextLines,
  ].join('\n');

  try {
    const raw = await callAiJsonOrText(state, prompt, {
      systemPrompt:
        'Chỉ trả về JSON hợp lệ không markdown thừa. Nhận định ngắn gọn, thẳng thắn, bám sát số liệu thật của sản phẩm.',
      maxTokens: 700,
      timeoutMs: 16_000,
    });
    if (!raw) return localResult;

    const clean = raw.replace(/```(?:json)?/gi, '').replace(/```/g, '').trim();
    const s = clean.indexOf('{');
    const e = clean.lastIndexOf('}');
    if (s < 0 || e <= s) return localResult;

    const parsed = JSON.parse(clean.slice(s, e + 1)) as Record<string, unknown>;
    const rawScore = Number(parsed.overallScore);
    if (!Number.isFinite(rawScore)) return localResult;

    // Safeguard: never let AI give high score when retail <= cost
    const maxAllowedScore = draft.unitPriceUsd <= draft.unitCostUsd ? 48 : 98;
    const overallScore = Math.max(25, Math.min(maxAllowedScore, Math.round(rawScore)));
    const grade = scoreToGrade(overallScore);

    const rawReasons = Array.isArray(parsed.reasons) ? parsed.reasons : [];
    const defaultRoles = [
      { title: 'Thiết kế & Chất liệu', role: 'Bản sắc & Chế tác' },
      { title: 'Định giá & Biên lãi', role: 'Kinh tế & Phân khúc' },
      { title: 'Quy mô & Sức hút', role: 'Lô hàng, Bối cảnh & Tiêu thụ' },
    ];
    const panelNotes: ShowbizFashionExpertMemberNote[] = defaultRoles.map((def, idx) => {
      const r =
        rawReasons[idx] && typeof rawReasons[idx] === 'object'
          ? (rawReasons[idx] as Record<string, unknown>)
          : null;
      const fallback = localResult.review.panelNotes[idx];
      const sc = Number(r?.score);
      return {
        expertName:
          typeof r?.title === 'string' && r.title.trim()
            ? r.title.trim().slice(0, 60)
            : def.title,
        role: def.role,
        score: Number.isFinite(sc)
          ? Math.max(25, Math.min(maxAllowedScore, Math.round(sc)))
          : fallback?.score ?? overallScore,
        comment:
          typeof r?.detail === 'string' && r.detail.trim()
            ? r.detail.trim().slice(0, 280)
            : fallback?.comment || '',
      };
    });

    const aiRisks = Array.isArray(parsed.risks)
      ? parsed.risks
          .filter((x): x is string => typeof x === 'string' && Boolean(x.trim()))
          .map((x) => x.trim().slice(0, 200))
          .slice(0, 2)
      : localResult.review.risks;

    const aiSuggestion =
      typeof parsed.suggestion === 'string' && parsed.suggestion.trim()
        ? [parsed.suggestion.trim().slice(0, 200)]
        : [];

    return {
      review: {
        overallScore,
        grade,
        verdictLabel:
          typeof parsed.verdictLabel === 'string' && parsed.verdictLabel.trim()
            ? parsed.verdictLabel.trim().slice(0, 100)
            : localResult.review.verdictLabel,
        summary:
          typeof parsed.summary === 'string' && parsed.summary.trim()
            ? parsed.summary.trim().slice(0, 280)
            : localResult.review.summary,
        panelNotes,
        risks: aiRisks,
        suggestions: aiSuggestion,
        demandBoostDelta: gradeToDemandBoost(grade),
        reviewedAt: Date.now(),
      },
      canRelease: localResult.canRelease,
      hardBlockers: localResult.hardBlockers,
      source: 'ai',
    };
  } catch {
    return localResult;
  }
}

export function buildSingleProductStoryPrompt(params: {
  mcName: string;
  companyName: string;
  venture: ShowbizBusinessVenture;
  item: ShowbizVentureProductItem;
}): string {
  const { mcName, companyName, venture, item } = params;
  const cat = inferLabCategoryFromItem(item);
  const catLabel = `${LAB_CATEGORY_META[cat].label} (${LAB_CATEGORY_META[cat].viLabel})`;
  const tierLabel = item.tier ? PRODUCT_TIER_META[item.tier].label : '';
  const originTag =
    item.origin === 'custom_design'
      ? 'mẫu thiết kế độc quyền của Wavys LAB'
      : 'mẫu sản phẩm mới bổ sung vào BST';
  const details = [
    `Danh mục: ${catLabel}`,
    tierLabel ? `Phân hạng: ${tierLabel}` : '',
    item.itemTypeLabel ? `Loại: ${item.itemTypeLabel}` : item.subStyle ? `Phom/Loại: ${item.subStyle}` : '',
    item.silhouetteFit ? `Phom dáng: ${item.silhouetteFit}` : '',
    item.material ? `Chất liệu: ${item.material}` : '',
    item.colorPattern ? `Phối màu: ${item.colorPattern}` : '',
    item.linkedFootwearName ? `Giày Footwear liên kết: ${item.linkedFootwearName}` : '',
    item.structureOrLinkedPair ? `Chi tiết cấu trúc & phối: ${item.structureOrLinkedPair}` : '',
    item.sizeOrEngraving ? `Kích thước / chi tiết khắc: ${item.sizeOrEngraving}` : '',
    !item.structureOrLinkedPair && !item.sizeOrEngraving && item.imageMeta?.keyDetails
      ? `Điểm nhấn: ${item.imageMeta.keyDetails}`
      : '',
  ]
    .filter(Boolean)
    .join(' · ');
  const reviewLine = item.expertReview
    ? `\n- Thẩm định chuyên gia: ${item.expertReview.overallScore}/100 (Hạng ${item.expertReview.grade} — ${item.expertReview.verdictLabel}). ${item.expertReview.summary}`
    : '';
  const conceptLine = item.conceptNote ? `\n- Ý tưởng thiết kế: ${item.conceptNote}` : '';
  const totalCapital = computeItemTotalCapitalUsd(item);
  const isUnreleased = item.releaseStatus !== 'released';
  const statusVerb = isUnreleased
    ? 'vừa hé lộ / chuẩn bị đưa vào kế hoạch phát hành'
    : 'vừa chính thức mở bán';
  return `[${isUnreleased ? 'Hé lộ mẫu chờ ra mắt' : 'Phát hành Sản phẩm'} Wavys LAB — Điện thoại Showbiz ${venture.dropCode ? `[${venture.dropCode}]` : ''}]\n${mcName} (${venture.account === 'company' ? companyName : mcName}) ${statusVerb} "${item.name}" (${originTag}) trong dự án "${venture.name}".\n- Thông số: Giá bán lẻ $${item.unitPriceUsd.toLocaleString('en-US')} (vốn SX $${item.unitCostUsd.toLocaleString('en-US')}/sp · Tổng vốn SX $${totalCapital.toLocaleString('en-US')}) · SL lô ${item.batchQty.toLocaleString('en-US')} sản phẩm.${details ? `\n- Chi tiết thiết kế: ${details}.` : ''}${conceptLine}${reviewLine}\nHãy đưa sự kiện này vào mạch truyện hiện tại một cách tự nhiên (phản ứng của ekip, stylist, người thân, fan hoặc truyền thông xoay quanh đúng tên mẫu, danh mục, chất liệu, phối màu${item.linkedFootwearName ? `, set phối cùng đôi giày ${item.linkedFootwearName}` : ''} và mức giá${isUnreleased ? ' — lưu ý mẫu này hiện đang ở trạng thái chờ ra mắt, chưa mở bán chính thức' : ''}).`;
}

export function buildBatchReleaseStoryPrompt(params: {
  mcName: string;
  companyName: string;
  venture: ShowbizBusinessVenture;
  releasedItems: ShowbizVentureProductItem[];
  storyDateLabel?: string;
}): string {
  const { mcName, companyName, venture, releasedItems, storyDateLabel } = params;
  const totalUnits = releasedItems.reduce((s, it) => s + it.batchQty, 0);
  const lines = releasedItems.slice(0, 12).map((it) => {
    const cat = inferLabCategoryFromItem(it);
    const tierTag = it.tier ? ` [${PRODUCT_TIER_META[it.tier].shortLabel}]` : '';
    const bits = [
      it.itemTypeLabel || it.subStyle || '',
      it.silhouetteFit ? `Phom: ${it.silhouetteFit}` : '',
      it.material || '',
      it.colorPattern || '',
      it.linkedFootwearName ? `Phối giày: ${it.linkedFootwearName}` : '',
      it.sizeOrEngraving || it.structureOrLinkedPair || '',
    ]
      .filter(Boolean)
      .join(' · ');
    return `- ${it.name} (${LAB_CATEGORY_META[cat].label}${tierTag}) · Giá $${it.unitPriceUsd.toLocaleString('en-US')} · SL ${it.batchQty.toLocaleString('en-US')} sp${bits ? ` · ${bits}` : ''}`;
  });
  const houseLabel = venture.fashionHouseName || companyName || mcName;
  return `[PHÁT HÀNH CHÍNH THỨC BST WAVYS LAB — ${venture.dropCode ? `[${venture.dropCode}] ` : ''}${venture.name}${storyDateLabel ? ` · ${storyDateLabel}` : ''}]\n${mcName} (${houseLabel}) vừa bấm phát hành chính thức toàn bộ ${releasedItems.length} mẫu sản phẩm đang chờ ra mắt (tổng ${totalUnits.toLocaleString('en-US')} sản phẩm) thuộc BST "${venture.name}":\n${lines.join('\n')}${venture.dropConceptNote ? `\n- Bối cảnh BST: ${venture.dropConceptNote}` : ''}\nHãy đưa khoảnh khắc mở bán chính thức đợt drop này vào mạch truyện hiện tại (truyền thông, fan săn hàng, hiệu ứng mạng xã hội, tốc độ chốt đơn ban đầu của các mẫu Limited/Collab và GR đúng tên sản phẩm, chất liệu và giá niêm yết).`;
}
