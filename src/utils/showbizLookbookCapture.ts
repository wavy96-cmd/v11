import type {
  CharacterPortrait,
  CharacterStateSnapshot,
  CompanionNpc,
  MemoryEntry,
  MvuRelationItem,
  MvuShowbizAssetItem,
  MvuShowbizBrand,
  MvuShowbizChartEntry,
  MvuShowbizCompany,
  MvuShowbizContract,
  MvuShowbizFamily,
  MvuShowbizFanCampaign,
  MvuShowbizFandom,
  MvuShowbizFandomPlatform,
  MvuShowbizHotSearchItem,
  MvuShowbizLookbookItem,
  MvuShowbizMeta,
  MvuShowbizRegionalStar,
  MvuShowbizRelease,
  MvuShowbizSkill,
  MvuShowbizStarRegion,
  MvuSnapshot,
  MvuVitalStat,
  PlayerInfo,
  ShowbizPhoneContact,
  ShowbizPhoneState,
  Turn,
} from '../types/ark';
import { getTurnAttachedImages, getTurnStoryImages } from '../types/ark';
import {
  isHardBlacklistedJunkCharacterName,
  isNonPersonBrandObjectSongOrMetaName,
  isNonPersonCultivationOrWorldTerm,
  isShowbizStrictNonRealPersonName,
  lookupKnownCelebrityProfile,
  normalizeCharacterKey,
  splitNameAndParentheticalAliases,
} from './characterUtils';
import { SHOWBIZ_NPC_DIRECTORY } from './showbizNpcDirectory';

export const LOOKBOOK_TURN_IMAGE_PREFIX = 'turn-img:';

export type WabyssSubTabId =
  | 'all'
  | 'outerwear'
  | 'sneaker'
  | 'tops_bottoms'
  | 'accessories_atelier';

export const WABYSS_SUB_TABS: ReadonlyArray<{
  id: WabyssSubTabId;
  label: string;
}> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'outerwear', label: 'Outerwear' },
  { id: 'sneaker', label: 'Sneaker' },
  { id: 'tops_bottoms', label: 'Quần & Áo' },
  { id: 'accessories_atelier', label: 'Phụ Kiện / Atelier' },
];

export const SHOWBIZ_STAR_REGION_TABS: ReadonlyArray<{
  id: 'all' | MvuShowbizStarRegion;
  label: string;
}> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'us_uk', label: 'US-UK' },
  { id: 'korea', label: 'Hàn Quốc' },
  { id: 'china', label: 'Trung Quốc' },
  { id: 'japan', label: 'Nhật Bản' },
  { id: 'intl_vpop', label: 'Quốc tế / V-Pop' },
];

const DESIGN_ANCHOR_RE =
  /\b(?:sneaker|giày\s*(?:thể\s*thao|sneaker|chạy|da|boot|loafer|cổ\s*(?:cao|thấp))|streetwear|hoodie|jacket|bomber|varsity|blazer|trench\s*coat|puffer|parka|áo\s*(?:khoác|phao|phông|tee|sơ\s*mi|nỉ|da)|quần\s*(?:cargo|denim|jeans|ống\s*rộng|baggy)|lookbook|bộ\s*sưu\s*tập|\bBST\b|capsule\s*collection|phối\s*màu|colorway|silhouette|mẫu\s*(?:thiết\s*kế|giày|áo|mới|thử|prototype)|drop\s*(?:mới|giới\s*hạn|limited)|collab(?:oration)?|wabyss)\b/iu;

const MATERIAL_OR_DETAIL_RE =
  /\b(?:da\s*lộn|suede|nubuck|da\s*thuộc|da\s*bò|da\s*bê|leather|\bTPU\b|\bEVA\b|\bPU\b|lưới\s*mesh|\bmesh\b|knit|primeknit|flyknit|phản\s*quang|\b3M\b|reflective|đế\s*gum|gum\s*sole|outsole|midsole|air\s*unit|carbon\s*plate|sợi\s*carbon|denim|raw\s*denim|selvedge|canvas|nylon|ripstop|gore-?tex|velvet|nhung|lụa|silk|len\s*cashmere|cashmere|cotton\s*(?:nặng|heavyweight|400gsm|320gsm|organic)?|washed|distressed|acid\s*wash|thêu\s*nổi|embroid|dập\s*chìm|deboss|đính\s*đá|kim\s*loại|chrome|titanium|bạc\s*925|vàng\s*18k|lưỡi\s*gà|gót\s*giày|mũi\s*giày|dây\s*bản\s*to|form\s*(?:boxy|oversize|chunky|low-?top|high-?top|runner)|phom\s*(?:boxy|oversize|chunky|rộng|ôm))\b/giu;

const COLORWAY_HINT_RE =
  /(?:phối\s*màu|colorway|tông\s*màu|bảng\s*màu|gam\s*màu|màu\s*chủ\s*đạo|tone\s*màu)\s*[:\-–—]?\s*([^.!?\n;]{4,90})/iu;

const INLINE_COLOR_WORDS_RE =
  /\b(?:trắng\s*kem|off-?white|trắng\s*ngà|ivory|cream|đen\s*nhám|matte\s*black|obsidian|đen\s*tuyền|xám\s*khói|xám\s*bạc|slate|graphite|đỏ\s*rượu|burgundy|crimson|đỏ\s*đô|xanh\s*rêu|olive|xanh\s*navy|cobalt|xanh\s*băng|ice\s*blue|vàng\s*champagne|vàng\s*đồng|metallic\s*gold|bạc\s*ánh\s*kim|metallic\s*silver|nâu\s*đất|mocha|espresso|be\s*cát|sand|beige|tím\s*than|hồng\s*phấn|cam\s*cháy)\b/giu;

const QUOTED_DESIGN_NAME_RE =
  /[“"«『「]([^”"»』」\n]{3,56})[”"»』」]/gu;

const NAMED_DESIGN_PATTERN_RE =
  /(?:mẫu(?:\s*giày|\s*sneaker|\s*áo|\s*quần|\s*thiết\s*kế)?|đôi\s*(?:giày|sneaker)|chiếc\s*(?:hoodie|jacket|áo\s*khoác|bomber|varsity|blazer|parka|puffer|trench\s*coat|túi|nhẫn|kính)|thiết\s*kế\s+(?:mang\s*tên\s+)?)(?:mang\s*tên\s+)?([A-Z0-9][A-Za-zÀ-ỹ0-9\-_'’/&+ ]{2,44})/u;

const XML_TAG_STRIP_RE =
  /<(?:mvu_state|lk_choices|story_image_prompts|visual_memory|thinking|thought|reasoning|analysis|plan|outline|scratchpad|draft)\b[^>]*>[\s\S]*?<\/(?:mvu_state|lk_choices|story_image_prompts|visual_memory|thinking|thought|reasoning|analysis|plan|outline|scratchpad|draft)\s*>/gi;

// Strict junk/prose-fragment detection for Showbiz Lookbook auto-capture & legacy saves
const LOOKBOOK_PROSE_CLAUSE_RE =
  /(?<![A-Za-zÀ-ỹ0-9])(?:đều\s+dư\s+sức|dư\s+sức|rất\s+đẹp|cực\s+đẹp|quá\s+đỉnh|quá\s+chất|không\s+thua|chẳng\s+kém|có\s+thể|không\s+thể|được\s+làm|đang\s+mặc|vừa\s+mặc|bước\s+vào|nhìn\s+thấy|nói\s+rằng|cười\s+nói|thì\s+thầm|gật\s+đầu|lắc\s+đầu|chạm\s+tay|rút\s+ra|đưa\s+cho|mặc\s+trên|khoác\s+lên|diện\s+bộ|trông\s+như|cảm\s+giác|khiến\s+người|làm\s+cho|bởi\s+vì|cho\s+nên|vẫn\s+còn|chưa\s+từng|thực\s+chất|về\s+cơ\s+bản|nói\s+thật|thật\s+sự|quả\s+thật|chắc\s+chắn|đương\s+nhiên|tất\s+nhiên|ngay\s+lập\s+tức|trong\s+khi|sau\s+khi|trước\s+khi|bất\s+kỳ|mọi\s+người|ai\s+cũng|nhưng\s+mà|nếu\s+như|giống\s+như|tựa\s+như)(?![A-Za-zÀ-ỹ0-9])/iu;

// Rejects social-post / release-event / temporal narrative phrases (e.g. "Wabyss 01 anh mới đăng tối qua", "đợt mở bán Wabyss 01")
const LOOKBOOK_NARRATIVE_POST_RE =
  /(?<![A-Za-zÀ-ỹ0-9])(?:(?:anh|em|tôi|mình|cậu|hắn|cô\s*ấy|anh\s*ấy)\s+(?:mới|vừa|đã|đang|sẽ|từng)?\s*(?:đăng|up|post|tung|share|nhá|mặc|diện|ra\s*mắt|mở\s*bán|giới\s*thiệu|chia\s*sẻ|khoe|nhắc|nói|thiết\s*kế)|(?:mới|vừa|đã|sắp)\s+(?:đăng|tung|ra\s*mắt|mở\s*bán|phát\s*hành|nhá\s*hàng|lên\s*sóng|lộ\s*diện|cháy\s*hàng)|đăng\s+(?:tối|hôm|lên|tải|ảnh|clip|story|bài)|tung\s+ra|nhá\s+hàng|gây\s+(?:bão|sốt)|lên\s+(?:sóng|top|trending)|tối\s+qua|hôm\s+qua|đêm\s+qua|sáng\s+nay|trưa\s+nay|chiều\s+nay|tối\s+nay|hôm\s+nay|hồi\s+tối|hồi\s+sáng|tuần\s+(?:trước|này|sau)|tháng\s+(?:trước|này|sau)|vừa\s+rồi|lúc\s+nãy|mới\s+đây|nãy\s+giờ|đợt\s+(?:mở\s*bán|drop|ra\s*mắt|phát\s*hành|hàng)|buổi\s+(?:ra\s*mắt|chụp|quay|trình\s*diễn)|bài\s+(?:đăng|viết|post|báo)|ảnh\s+(?:nhá\s*hàng|chụp|hậu\s*trường))(?![A-Za-zÀ-ỹ0-9])/iu;

// Rejects collection/event wrapper titles rather than individual design products
const LOOKBOOK_EVENT_OR_COLLECTION_PREFIX_RE =
  /^(?:bộ\s*sưu\s*tập|bst|đợt\s*mở\s*bán|đợt\s*drop|đợt\s*ra\s*mắt|đợt\s*phát\s*hành|buổi\s*ra\s*mắt|sự\s*kiện|chiến\s*dịch|bài\s*đăng|bài\s*viết|bài\s*post|tin\s*tức|tin\s*đồn|hình\s*ảnh|ảnh\s*nhá\s*hàng|video|clip|story|livestream|chủ\s*đề)(?![A-Za-zÀ-ỹ0-9])/iu;

// Rejects bare brand/collection names without an actual garment/item name
const LOOKBOOK_BARE_COLLECTION_ONLY_RE =
  /^(?:wabyss(?:\s*0?1|\s*lab|\s*drop\s*0?1)?|wavys(?:\s*0?1|\s*lab)?)$/iu;

const LOOKBOOK_DIALOGUE_START_RE =
  /^(?:anh|em|tôi|tao|mày|cậu|bạn|chúng\s*ta|mình|họ|hắn|cô\s*ấy|anh\s*ấy|này|ừm|ờ|không|được|chưa|đã|đang|sẽ|vẫn|đều|cũng|nhưng|vì|nếu|khi|mà|rằng|hãy|đừng|chỉ|còn|phải|nên|rất|quá|thật|một\s+chiếc|một\s+đôi|một\s+bộ|chiếc\s+áo|chiếc\s+quần|đôi\s+giày)(?![A-Za-zÀ-ỹ0-9])/iu;

const LOOKBOOK_DANGLING_END_RE =
  /(?<![A-Za-zÀ-ỹ0-9])(?:của|với|và|hay|hoặc|nhưng|mà|là|thì|ở|tại|trong|trên|dưới|cho|để|từ|về|này|kia|đó|ấy|nhé|nhỉ|chứ|luôn|lắm|thôi|rồi|nữa|được|đâu|nha|vậy|sao|hơn|nhất|cả|đều|quá|rất|lại|qua|nay|nãy)$/iu;

const LOOKBOOK_AUTO_FALLBACK_RE =
  /^(?:thiết\s*kế\s+(?:sneaker|outerwear|streetwear|couture|accessory|lookbook)\s*#?\d+|(?:sneaker|outerwear|streetwear|couture|accessory|lookbook)\s*[·\-–]\s*[a-zà-ỹ\s/]+)$/iu;

// Pure generic garment / color / fit / fabric words — if a title consists ONLY of these, it lacks a real product/model name
const GENERIC_GARMENT_TOKENS = new Set([
  'ao', 'quan', 'giay', 'vay', 'dam', 'mu', 'non', 'tui', 'balo', 'kinh', 'nhan', 'day', 'vong', 'khan', 'tat', 'vo', 'gang', 'tay',
  'khoac', 'phao', 'da', 'ni', 'phong', 'thun', 'so', 'mi', 'len', 'gile', 'vest', 'bo', 'set', 'do', 'trang', 'phuc',
  'chiec', 'doi', 'cai', 'mau', 'thiet', 'ke', 'mot', 'nhung', 'cac', 'moi', 'cu', 'kieu', 'loai',
  'dang', 'phom', 'form', 'hop', 'rong', 'om', 'ngan', 'dai', 'lung', 'suong', 'bo', 'chun', 'co', 'cao', 'thap', 'ong', 'be', 'to', 'nho', 'vua',
  'den', 'trang', 'xam', 'xanh', 'do', 'nau', 'kem', 'bac', 'vang', 'tim', 'hong', 'cam', 'reu', 'than', 'khoi', 'tuyen', 'nham', 'bong', 'mo', 'nhat', 'dam', 'tuoi', 'lanh', 'am', 'mau',
  'tron', 'soc', 'ke', 'caro', 'hoa', 'van', 'in', 'theu', 'dap', 'phoi', 'det', 'may', 'cat', 'xe', 'rach', 'wash', 'washed',
  'nhe', 'day', 'mong', 'mem', 'cung', 'am', 'mat', 'thoang', 'chong', 'nuoc', 'gio', 'phan', 'quang',
  'vai', 'du', 'lon', 'bo', 'thuoc', 'luoi', 'nhung', 'lua', 'cotton', 'denim', 'jeans', 'jean', 'nylon', 'canvas', 'mesh', 'leather', 'suede', 'wool', 'knit', 'fleece', 'silk', 'linen', 'velvet', 'tpu', 'eva', 'pu',
  'jacket', 'coat', 'puffer', 'parka', 'bomber', 'trench', 'blazer', 'hoodie', 'sweatshirt', 'sweater', 'tee', 'tshirt', 'shirt', 'polo', 'pant', 'pants', 'cargo', 'trouser', 'trousers', 'short', 'shorts', 'jogger', 'joggers', 'sneaker', 'sneakers', 'shoe', 'shoes', 'boot', 'boots', 'loafer', 'bag', 'cap', 'hat', 'beanie', 'belt', 'scarf', 'glove', 'gloves', 'outerwear', 'streetwear', 'accessory', 'accessories', 'outfit', 'lookbook',
  'boxy', 'oversize', 'oversized', 'baggy', 'slim', 'wide', 'crop', 'cropped', 'basic', 'simple', 'plain', 'classic', 'regular', 'relaxed', 'loose', 'chunky', 'minimal', 'minimalist', 'heavyweight', 'lightweight', 'black', 'white', 'grey', 'gray', 'blue', 'red', 'green', 'brown', 'beige', 'cream', 'ivory', 'silver', 'gold', 'navy', 'olive', 'dark', 'light', 'matte',
  'va', 'voi', 'cua', 'cho', 'tai', 'tu', 'o', 'tren', 'duoi', 'trong', 'ngoai', 'dep', 'chat', 'xin', 'sang', 'tre', 'trung', 'ca', 'tinh', 'hien', 'dai', 'co', 'dien',
]);

function stripProseNoise(raw: string): string {
  return String(raw || '')
    .replace(XML_TAG_STRIP_RE, ' ')
    .replace(/<\/?content[^>]*>/gi, ' ')
    .replace(/\*\*|__|~~|`/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeLookbookKey(name: string): string {
  return String(name || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/**
 * Strict validator that filters out prose fragments, dialogue quotes, and generic
 * unnamed garment descriptions (e.g. "Archival đều dư sức", "áo khoác đen trắng",
 * "áo phao dáng hộp") from Showbiz lookbooks — both legacy saves and future updates.
 */
export function isValidShowbizLookbookItem(
  item: Partial<MvuShowbizLookbookItem> | null | undefined,
): boolean {
  if (!item || typeof item !== 'object') return false;
  const rawName = String(item.name || '').replace(/\s+/g, ' ').trim();
  if (!rawName || rawName.length < 3 || rawName.length > 72) return false;

  // Reject sentence-like punctuation or quotation marks
  if (/[?!…;]|,\s+\S+\s+\S+/.test(rawName)) return false;

  const words = rawName.split(/\s+/).filter(Boolean);
  if (words.length === 0 || words.length > 9) return false;

  // Reject auto-generated placeholder titles ("Thiết kế Outerwear #4", "Streetwear · Đen nhám")
  if (LOOKBOOK_AUTO_FALLBACK_RE.test(rawName)) return false;

  // Reject prose clauses, post/event descriptions, commentary, or dialogue fragments
  if (LOOKBOOK_PROSE_CLAUSE_RE.test(rawName)) return false;
  if (LOOKBOOK_NARRATIVE_POST_RE.test(rawName)) return false;
  if (LOOKBOOK_EVENT_OR_COLLECTION_PREFIX_RE.test(rawName)) return false;
  if (LOOKBOOK_BARE_COLLECTION_ONLY_RE.test(rawName)) return false;
  if (LOOKBOOK_DIALOGUE_START_RE.test(rawName)) return false;
  if (LOOKBOOK_DANGLING_END_RE.test(rawName)) return false;

  // Check if the name has at least one genuine proper model/brand/SKU token outside generic garment/color/fit words
  const normTokens = normalizeLookbookKey(rawName).split(/\s+/).filter(Boolean);
  if (normTokens.length === 0) return false;

  const hasAlphanumericModelCode = /(?:[a-z]\d|\d[a-z]|\b0\d\b|\bv\d+\b|\bmk[\-\s]?\d|\bno\.?\s*\d)/i.test(
    rawName,
  );
  const nonGenericTokens = normTokens.filter(
    (tok) => tok.length >= 2 && !GENERIC_GARMENT_TOKENS.has(tok),
  );

  // If every single word is generic clothing/color/fit/material ("áo khoác đen trắng", "áo phao dáng hộp") -> JUNK!
  if (nonGenericTokens.length === 0 && !hasAlphanumericModelCode) {
    return false;
  }

  // If the entire name is lowercase Vietnamese without any model code or brand name (e.g. prose fragment starting lowercase)
  const startsWithLowercase = /^[a-zà-ỹ]/u.test(rawName);
  const hasCapitalizedProperWord = words.some(
    (w) => /^[A-ZÀ-Ỹ][A-Za-zÀ-ỹ0-9\-_'’]+/.test(w) || /^[A-Z0-9]{2,}$/.test(w),
  );
  if (startsWithLowercase && !hasAlphanumericModelCode && !hasCapitalizedProperWord) {
    return false;
  }

  // Reject Vietnamese sentence-like phrasing containing personal pronouns, posting/narrative verbs, or predicates
  // (e.g. "Wabyss 01 anh mới đăng tối qua", "Archival đều dư sức", "Drop này rất ổn")
  const lowercaseViPredicateWords = words.filter((w) =>
    /^(?:anh|em|tôi|tao|mày|cậu|bạn|mình|họ|hắn|đăng|vừa|tung|nhá|bảo|kể|nhắc|nhắn|chụp|quay|gửi|xem|nghe|hỏi|đều|dư|sức|rất|quá|không|chưa|đang|đã|sẽ|vẫn|này|kia|đó|là|thì|mà|vì|nên|cũng|lại|lên|xuống|ra|vào|đi|đến|được|bị|phải|muốn|thích|biết|thấy|nói|làm|mặc|mang|dùng|có|ổn|đẹp|xấu|tốt|kém|thua|hơn|đợt|bài|buổi|hôm|nãy)$/iu.test(
      w,
    ),
  );
  if (lowercaseViPredicateWords.length >= 1) {
    return false;
  }

  return true;
}

export function sanitizeShowbizLookbookItems(
  items: MvuShowbizLookbookItem[] | undefined | null,
): MvuShowbizLookbookItem[] {
  if (!Array.isArray(items) || items.length === 0) return [];
  const out: MvuShowbizLookbookItem[] = [];
  const seen = new Set<string>();
  for (const item of items) {
    if (!isValidShowbizLookbookItem(item)) continue;
    const key = normalizeLookbookKey(item.name);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

/**
 * Classifies any Showbiz fashion lookbook item into one of the 4 concrete Wabyss 01 sub-tabs:
 * Outerwear | Sneaker | Quần & Áo | Phụ Kiện / Atelier
 */
export function classifyWabyssCategory(
  item: Pick<MvuShowbizLookbookItem, 'name' | 'category' | 'description' | 'materials'>,
): Exclude<WabyssSubTabId, 'all'> {
  const primary = `${item.category || ''} ${item.name || ''}`.toLowerCase();
  const fallback = `${primary} ${item.description || ''} ${item.materials || ''}`.toLowerCase();

  const check = (text: string): Exclude<WabyssSubTabId, 'all'> | null => {
    if (
      /(?:sneaker|giày|runner|trainer|boot|loafer|derby|clog|mule|slide|slip-?on|footwear|low-?top|high-?top|outsole|midsole|đế\s*gum|chân\s*đế)/iu.test(
        text,
      )
    ) {
      return 'sneaker';
    }
    if (
      /(?:outerwear|jacket|coat|trench|bomber|varsity|parka|puffer|áo\s*phao|áo\s*khoác|blazer|overcoat|windbreaker|shell|anorak|gile|vest|măng\s*tô|leather\s*coat)/iu.test(
        text,
      )
    ) {
      return 'outerwear';
    }
    if (
      /(?:accessory|accessories|phụ\s*kiện|trang\s*sức|jewelry|jewellery|bag|túi|backpack|balo|cap|hat|mũ|nón|beanie|eyewear|kính|belt|thắt\s*lưng|scarf|khăn|ring|nhẫn|necklace|dây\s*chuyền|bracelet|vòng\s*tay|watch|đồng\s*hồ|glove|găng\s*tay|socks|tất|atelier|couture|bespoke|archival|fragrance|nước\s*hoa|brooch|charm|object|keychain)/iu.test(
        text,
      )
    ) {
      return 'accessories_atelier';
    }
    if (
      /(?:hoodie|sweatshirt|sweater|knit|tee|t-?shirt|shirt|polo|sơ\s*mi|áo\s*phông|áo\s*thun|áo\s*nỉ|áo\s*len|tank|crop|quần|pant|trouser|cargo|denim|jean|short|jogger|skirt|váy|đầm|suit|streetwear|top|bottom|set\s*đồ)/iu.test(
        text,
      )
    ) {
      return 'tops_bottoms';
    }
    return null;
  };

  return check(primary) || check(fallback) || 'tops_bottoms';
}

export function isWabyss01LookbookItem(
  item: MvuShowbizLookbookItem,
  brandName?: string,
  hasWabyssContext = false,
): boolean {
  const col = String(item.collection || '').trim();
  const name = String(item.name || '').trim();
  const desc = String(item.description || '').trim();
  // Keep dedicated "The Wabyss LAB Atelier Collection" pieces in their own collection block when not explicitly tagged 01
  if (col && /atelier\s*collection/iu.test(col) && !/0?1\b/iu.test(col)) {
    return false;
  }
  if (/wabyss\s*(?:0?1|drop\s*0?1)/iu.test(col)) return true;
  if (/wabyss\s*0?1/iu.test(name) || /wabyss\s*0?1/iu.test(desc)) return true;
  if (/wabyss/iu.test(name) && !col) return true;
  const brandIsWabyss = /wabyss|wavys/iu.test(String(brandName || ''));
  if ((brandIsWabyss || hasWabyssContext) && !col) {
    return true;
  }
  return false;
}

function detectDesignCategory(text: string): string {
  const lower = text.toLowerCase();
  if (/(?:sneaker|giày|outsole|midsole|đế\s*gum|lưỡi\s*gà|gót\s*giày|boot|loafer|runner)/i.test(lower)) {
    return 'Sneaker';
  }
  if (/(?:jacket|bomber|varsity|trench|blazer|áo\s*khoác|áo\s*phao|coat|puffer|parka|outerwear)/i.test(lower)) {
    return 'Outerwear';
  }
  if (/(?:couture|haute|atelier|bespoke|đầm|váy\s*dạ\s*hội|thảm\s*đỏ)/i.test(lower)) {
    return 'Atelier';
  }
  if (/(?:kính|nhẫn|dây\s*chuyền|túi\s*xách|bag|đồng\s*hồ|mũ|cap|beanie|phụ\s*kiện|trang\s*sức)/i.test(lower)) {
    return 'Accessory';
  }
  return 'Streetwear';
}

function extractMaterials(text: string): string {
  const matches = text.match(MATERIAL_OR_DETAIL_RE) || [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const m of matches) {
    const clean = m.trim();
    const key = normalizeLookbookKey(clean);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(clean.charAt(0).toUpperCase() + clean.slice(1));
    if (out.length >= 5) break;
  }
  return out.join(' · ');
}

function extractColorway(text: string): string {
  const explicit = text.match(COLORWAY_HINT_RE);
  if (explicit && explicit[1]) {
    const cleaned = explicit[1]
      .split(/[,;]\s*(?:dùng|sử\s*dụng|chất\s*liệu|kết\s*hợp|với|làm\s*từ|phối\s*cùng|khung|đế|lớp|phom|form)\b/iu)[0]
      .trim()
      .replace(/[,;:\-]+$/, '')
      .trim();
    if (cleaned.length >= 4) {
      return cleaned.slice(0, 72);
    }
  }
  const colors = text.match(INLINE_COLOR_WORDS_RE) || [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const c of colors) {
    const clean = c.trim();
    const key = normalizeLookbookKey(clean);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(clean.charAt(0).toUpperCase() + clean.slice(1));
    if (out.length >= 4) break;
  }
  return out.join(' / ');
}

/**
 * Only extracts a genuine proper product/model name — returns null instead of
 * fabricating generic fallback titles or capturing dialogue/prose clauses.
 */
function extractStrictDesignTitle(sentenceBlock: string): string | null {
  // 1. Quoted proper design/model names near fashion anchors
  const quotedMatches = Array.from(sentenceBlock.matchAll(QUOTED_DESIGN_NAME_RE));
  for (const m of quotedMatches) {
    const candidate = (m[1] || '').trim();
    if (isValidShowbizLookbookItem({ name: candidate })) {
      return candidate;
    }
  }

  // 2. Explicit named design pattern (requires capitalized proper model name or alphanumeric code)
  const named = sentenceBlock.match(NAMED_DESIGN_PATTERN_RE);
  if (named && named[1]) {
    const clean = named[1]
      .replace(
        /\s+(?:anh|em|tôi|mình|cậu|mới|vừa|đã|đang|sẽ|đăng|tung|mở|bán|tối|hôm|với|bằng|có|được|mang|phối|gồm|từ|trên|trong|cho|của|nhưng|mà|rất|quá|đều|khiến|làm|trông|nhìn)(?![A-Za-zÀ-ỹ0-9]).*$/iu,
        '',
      )
      .trim();
    if (isValidShowbizLookbookItem({ name: clean })) {
      return clean;
    }
  }

  return null;
}

function extractCollectionName(text: string): string | undefined {
  const wabyssMatch = text.match(/\b(Wabyss\s*0?1)\b/i);
  if (wabyssMatch) return 'Wabyss 01';
  const bstMatch = text.match(/(?:bộ\s*sưu\s*tập|\bBST\b|capsule)\s+[“"«]?([A-Z0-9][A-Za-zÀ-ỹ0-9\-_ ]{2,32})[”"»]?/u);
  if (bstMatch && bstMatch[1]) {
    const clean = bstMatch[1]
      .replace(/\s+(?:của|với|gồm|ra\s*mắt|được|mang)\b.*$/iu, '')
      .trim();
    if (clean.length >= 3 && clean.length <= 36) return clean;
  }
  return undefined;
}

function pickTurnImageRef(turn: Turn): string | undefined {
  const storyImgs = getTurnStoryImages(turn);
  const doneStory = storyImgs.find(
    (img) => img.status !== 'error' && Boolean(img.imageData),
  );
  if (doneStory) {
    if (doneStory.imageData && /^https?:\/\//i.test(doneStory.imageData)) {
      return doneStory.imageData;
    }
    return `${LOOKBOOK_TURN_IMAGE_PREFIX}${turn.id}:story:${doneStory.position}`;
  }
  const attached = getTurnAttachedImages(turn);
  if (attached.length > 0) {
    if (/^https?:\/\//i.test(attached[0])) {
      return attached[0];
    }
    return `${LOOKBOOK_TURN_IMAGE_PREFIX}${turn.id}:user:0`;
  }
  return undefined;
}

export function resolveLookbookImageSrc(
  imageRef: string | undefined,
  turns: Turn[],
): string | undefined {
  if (!imageRef || !imageRef.trim()) return undefined;
  const trimmed = imageRef.trim();
  if (!trimmed.startsWith(LOOKBOOK_TURN_IMAGE_PREFIX)) {
    return trimmed;
  }
  const rest = trimmed.slice(LOOKBOOK_TURN_IMAGE_PREFIX.length);
  const parts = rest.split(':');
  if (parts.length < 3) return undefined;
  const turnId = parts[0];
  const sourceKind = parts[1];
  const slot = parts.slice(2).join(':');
  const turn = turns.find((t) => t.id === turnId);
  if (!turn) return undefined;
  if (sourceKind === 'story') {
    const imgs = getTurnStoryImages(turn);
    const hit = imgs.find((i) => i.position === slot) || imgs[0];
    return hit?.imageData;
  }
  if (sourceKind === 'user') {
    const idx = Number(slot) || 0;
    const attached = getTurnAttachedImages(turn);
    return attached[idx] || attached[0];
  }
  return undefined;
}

export async function compressLookbookThumbnailFile(
  file: File,
  maxWidth = 200,
  maxHeight = 240,
  quality = 0.74,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Tệp ảnh không hợp lệ.'));
      img.onload = () => {
        const scale = Math.min(
          1,
          maxWidth / Math.max(1, img.width),
          maxHeight / Math.max(1, img.height),
        );
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Không khởi tạo được canvas nén ảnh.'));
          return;
        }
        ctx.fillStyle = '#0b0b0e';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Automatically scans story turns to capture ONLY genuine named fashion/streetwear/sneaker
 * designs (never prose clauses, dialogue, or generic garment phrases).
 */
export function autoCaptureShowbizLookbookFromTurns(
  turns: Turn[],
  maxItems = 18,
): MvuShowbizLookbookItem[] {
  if (!Array.isArray(turns) || turns.length === 0) return [];
  const captured: MvuShowbizLookbookItem[] = [];
  const seenKeys = new Set<string>();

  for (let i = turns.length - 1; i >= 0; i--) {
    const turn = turns[i];
    if (!turn) continue;
    const combined = stripProseNoise(`${turn.user || ''}\n${turn.assistant || ''}`);
    if (!combined || combined.length < 30) continue;
    if (!DESIGN_ANCHOR_RE.test(combined)) continue;

    const sentences = combined
      .split(/(?<=[.!?…])\s+|\n+/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 18);

    const scored: Array<{ text: string; score: number; idx: number }> = [];
    for (let sIdx = 0; sIdx < sentences.length; sIdx++) {
      const s = sentences[sIdx];
      let score = 0;
      if (DESIGN_ANCHOR_RE.test(s)) score += 3;
      const matHits = (s.match(MATERIAL_OR_DETAIL_RE) || []).length;
      score += Math.min(matHits * 2, 8);
      if (COLORWAY_HINT_RE.test(s)) score += 3;
      const colorHits = (s.match(INLINE_COLOR_WORDS_RE) || []).length;
      score += Math.min(colorHits, 3);
      if (/(?:thiết\s*kế|phác\s*thảo|ra\s*mắt|mở\s*bán|sản\s*xuất|mẫu\s*thử|lookbook|bộ\s*sưu\s*tập|wabyss)/i.test(s)) {
        score += 2;
      }
      if (score >= 5) {
        scored.push({ text: s, score, idx: sIdx });
      }
    }

    if (scored.length === 0) continue;
    scored.sort((a, b) => b.score - a.score || a.idx - b.idx);
    const bestSentences = scored
      .slice(0, 2)
      .sort((a, b) => a.idx - b.idx)
      .map((x) => x.text);
    const snippetBlock = bestSentences.join(' ');
    const materials = extractMaterials(snippetBlock) || extractMaterials(combined);
    const colorway = extractColorway(snippetBlock) || extractColorway(combined);

    if (!materials && !colorway && scored[0].score < 7) {
      continue;
    }

    // Strict title check: if there is no real proper model name, DO NOT auto-capture junk
    const name = extractStrictDesignTitle(snippetBlock);
    if (!name) continue;

    const dedupeKey = normalizeLookbookKey(name);
    if (!dedupeKey || seenKeys.has(dedupeKey)) continue;
    seenKeys.add(dedupeKey);

    const category = detectDesignCategory(`${name} ${snippetBlock}`);
    const collection = extractCollectionName(`${snippetBlock} ${combined}`);
    const imageRef = pickTurnImageRef(turn);
    const description =
      snippetBlock.length > 240
        ? `${snippetBlock.slice(0, 237).trim()}…`
        : snippetBlock;

    const status = /(?:sold[\s-]?out|cháy\s*hàng|hết\s*sạch)/i.test(combined)
      ? 'Sold-out'
      : /(?:ra\s*mắt|mở\s*bán|phát\s*hành|drop)/i.test(combined)
        ? 'Đã ra mắt'
        : /(?:limited|giới\s*hạn|collab)/i.test(combined)
          ? 'Bản giới hạn'
          : 'Mẫu thiết kế';

    const candidate: MvuShowbizLookbookItem = {
      id: `auto_lb_${turn.id || i}`,
      name,
      category,
      ...(collection ? { collection } : {}),
      ...(colorway ? { colorway } : {}),
      ...(materials ? { materials } : {}),
      description,
      status,
      ...(imageRef ? { imageRef } : {}),
      sourceTurnIndex: i,
      autoCaptured: true,
    };
    if (!isValidShowbizLookbookItem(candidate)) continue;

    captured.push(candidate);
    if (captured.length >= maxItems) break;
  }

  return captured;
}

export function formatCompactUsd(amount?: number): string {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) return '';
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 1_000_000_000) {
    return `${sign}$${(abs / 1_000_000_000).toFixed(2)}B`;
  }
  if (abs >= 1_000_000) {
    return `${sign}$${(abs / 1_000_000).toFixed(2)}M`;
  }
  if (abs >= 1_000) {
    return `${sign}$${Math.round(abs).toLocaleString('en-US')}`;
  }
  return `${sign}$${Math.round(abs)}`;
}

export function formatCompactCount(n?: number): string {
  if (typeof n !== 'number' || !Number.isFinite(n) || n <= 0) return '';
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2)}B`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(Math.round(n));
}

function deriveStarTierFromFans(fansTotal: number): string {
  if (fansTotal >= 25_000_000) return 'Biểu tượng Toàn cầu';
  if (fansTotal >= 5_000_000) return 'Đỉnh lưu';
  if (fansTotal >= 1_000_000) return 'Sao hạng A';
  if (fansTotal >= 100_000) return 'Tân binh';
  return 'Thực tập sinh';
}

export function normalizeShowbizPersonKey(raw?: string): string {
  const cleaned = String(raw || '')
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  if (!cleaned) return '';
  const aliasMap: Record<string, string> = {
    'zack bia': 'zack bia',
    'zac bia': 'zack bia',
    jennie: 'jennie kim',
    'jennie kim': 'jennie kim',
    'kim jennie': 'jennie kim',
    'jennie ruby jane': 'jennie kim',
    lisa: 'lisa',
    lalisa: 'lisa',
    'lalisa manobal': 'lisa',
    jisoo: 'jisoo',
    'kim jisoo': 'jisoo',
    rose: 'rose',
    'park chaeyoung': 'rose',
    'roseanne park': 'rose',
    kendall: 'kendall jenner',
    'kendall jenner': 'kendall jenner',
    'jay chou': 'chau kiet luan',
    'chau kiet luan': 'chau kiet luan',
    'lay zhang': 'truong nghe hung',
    'truong nghe hung': 'truong nghe hung',
    'g e m': 'dang tu ky',
    gem: 'dang tu ky',
    'dang tu ky': 'dang tu ky',
    'jj lin': 'lam tuan kiet',
    'lam tuan kiet': 'lam tuan kiet',
    'eason chan': 'tran dich tan',
    'tran dich tan': 'tran dich tan',
    kun: 'thai tu khon',
    'cai xukun': 'thai tu khon',
    'thai tu khon': 'thai tu khon',
    'esther yu': 'ngu thu han',
    'yu shuxin': 'ngu thu han',
    'ngu thu han': 'ngu thu han',
    'zhao lusi': 'trieu lo tu',
    'trieu lo tu': 'trieu lo tu',
    'zhao xiaotang': 'trieu tieu duong',
    'trieu tieu duong': 'trieu tieu duong',
    'kong xueer': 'khong tuyet nhi',
    'snow kong': 'khong tuyet nhi',
    'khong tuyet nhi': 'khong tuyet nhi',
    'yi mengling': 'dich mong linh',
    yimengling: 'dich mong linh',
    'dich mong linh': 'dich mong linh',
    masiwei: 'masiwei',
    'ma siwei': 'masiwei',
    vava: 'vava',
    'mao yanqi': 'vava',
    gai: 'gai',
    'chau dien': 'gai',
    'jackson wang': 'jackson wang',
    'vuong gia nhi': 'jackson wang',
    'dylan wang': 'vuong hac de',
    'wang hedi': 'vuong hac de',
    'vuong hac de': 'vuong hac de',
    yuqi: 'tong vu ky',
    'song yuqi': 'tong vu ky',
    'tong vu ky': 'tong vu ky',
    'jackson yee': 'dich duong thien ti',
    'dich duong thien ti': 'dich duong thien ti',
    dilraba: 'dich le nhiet ba',
    'dich le nhiet ba': 'dich le nhiet ba',
    v: 'kim taehyung',
    taehyung: 'kim taehyung',
    'kim taehyung': 'kim taehyung',
    'lilas ikuta': 'lilas ikuta',
    ikura: 'lilas ikuta',
  };
  return aliasMap[cleaned] || cleaned;
}

const KNOWN_CHINESE_ARTIST_PROFILES: ReadonlyArray<{
  key: string;
  name: string;
  aliases: string[];
  role: string;
  groupOrAffil: string;
  countryLabel: string;
  handle?: string;
  followersLabel?: string;
  followersCount?: number;
}> = [
  {
    key: 'jackson wang',
    name: 'Jackson Wang',
    aliases: ['Jackson Wang', 'Vương Gia Nhĩ'],
    role: 'Nghệ sĩ Toàn cầu · Founder TEAM WANG',
    groupOrAffil: 'TEAM WANG / Thượng Hải & Hồng Kông',
    countryLabel: 'Trung Quốc / Hồng Kông',
    handle: '@jacksonwang852g7',
    followersLabel: '33.5M Fan',
    followersCount: 33_500_000,
  },
  {
    key: 'chau kiet luan',
    name: 'Châu Kiệt Luân (Jay Chou)',
    aliases: ['Châu Kiệt Luân', 'Jay Chou'],
    role: 'Thiên vương Nhạc Hoa & Nhà sưu tầm Nghệ thuật',
    groupOrAffil: 'JVR Music / Đài Bắc & Thượng Hải',
    countryLabel: 'Trung Quốc / Đài Loan',
    handle: '@jaychou',
    followersLabel: '9.8M Fan',
    followersCount: 9_800_000,
  },
  {
    key: 'trieu tieu duong',
    name: 'Triệu Tiểu Đường',
    aliases: ['Triệu Tiểu Đường', 'Zhao Xiaotang'],
    role: 'Nghệ sĩ, Vũ công & Diễn viên C-Pop',
    groupOrAffil: 'Bắc Kinh / THE9',
    countryLabel: 'Trung Quốc',
    handle: '@xiaotang_zhao',
    followersLabel: '11.8M Fan',
    followersCount: 11_800_000,
  },
  {
    key: 'khong tuyet nhi',
    name: 'Khổng Tuyết Nhi',
    aliases: ['Khổng Tuyết Nhi', 'Kong Xueer', 'Snow Kong'],
    role: 'Ca sĩ, Main Dancer & Diễn viên C-Pop',
    groupOrAffil: 'Thượng Hải / THE9',
    countryLabel: 'Trung Quốc',
    handle: '@snowkong_official',
    followersLabel: '10.6M Fan',
    followersCount: 10_600_000,
  },
  {
    key: 'trieu lo tu',
    name: 'Triệu Lộ Tư',
    aliases: ['Triệu Lộ Tư', 'Zhao Lusi'],
    role: 'Nữ diễn viên Gen Z hàng đầu C-Biz · Đại sứ Versace',
    groupOrAffil: 'Thành Đô & Bắc Kinh',
    countryLabel: 'Trung Quốc',
    handle: '@rooosyzh09',
    followersLabel: '31.2M Fan',
    followersCount: 31_200_000,
  },
  {
    key: 'ngu thu han',
    name: 'Ngu Thư Hân',
    aliases: ['Ngu Thư Hân', 'Esther Yu', 'Yu Shuxin'],
    role: 'Diễn viên & Ca sĩ C-Pop · Đại sứ Moschino',
    groupOrAffil: 'Thượng Hải / THE9',
    countryLabel: 'Trung Quốc',
    handle: '@estheeerrrrr',
    followersLabel: '24.8M Fan',
    followersCount: 24_800_000,
  },
  {
    key: 'dich mong linh',
    name: 'Dịch Mộng Linh',
    aliases: ['Dịch Mộng Linh', 'Yi Mengling', 'Yimengling'],
    role: 'KOL Thời trang & Diễn viên Thế hệ mới',
    groupOrAffil: 'Thượng Hải & Hàng Châu',
    countryLabel: 'Trung Quốc',
    handle: '@yimengling',
    followersLabel: '12.9M Fan',
    followersCount: 12_900_000,
  },
  {
    key: 'masiwei',
    name: 'Masiwei',
    aliases: ['Masiwei', 'Ma Siwei'],
    role: 'Rapper Tiên phong C-Hip-Hop · Higher Brothers & AFGK',
    groupOrAffil: 'Thành Đô (CDC) / 88rising',
    countryLabel: 'Trung Quốc (Thành Đô)',
    handle: '@masiwei1993',
    followersLabel: '8.4M Fan',
    followersCount: 8_400_000,
  },
  {
    key: 'vava',
    name: 'VaVa',
    aliases: ['VaVa'],
    role: 'Nữ Rapper hàng đầu Trung Quốc',
    groupOrAffil: 'Bắc Kinh & Thành Đô / C-Hip-Hop',
    countryLabel: 'Trung Quốc',
    handle: '@vava.mis',
    followersLabel: '6.7M Fan',
    followersCount: 6_700_000,
  },
  {
    key: 'gai',
    name: 'GAI (Châu Diên)',
    aliases: ['GAI', 'Châu Diên'],
    role: 'Quán quân Hip-Hop Trung Quốc · Chủ tịch Đông Phong Xưởng Bài',
    groupOrAffil: 'Trùng Khánh / CDC',
    countryLabel: 'Trung Quốc',
    handle: '@gai_zhouyan',
    followersLabel: '9.2M Fan',
    followersCount: 9_200_000,
  },
  {
    key: 'truong nghe hung',
    name: 'Trương Nghệ Hưng (Lay Zhang)',
    aliases: ['Trương Nghệ Hưng', 'Lay Zhang'],
    role: 'Nghệ sĩ Solo · Producer & Founder Chromosome Ent',
    groupOrAffil: 'Chromosome / Bắc Kinh',
    countryLabel: 'Trung Quốc',
    handle: '@layzhang',
    followersLabel: '14.2M Fan',
    followersCount: 14_200_000,
  },
  {
    key: 'dang tu ky',
    name: 'Đặng Tử Kỳ (G.E.M.)',
    aliases: ['Đặng Tử Kỳ', 'G.E.M.'],
    role: 'Diva Pop / R&B Hoa ngữ · Nhạc sĩ',
    groupOrAffil: 'G Nation / Hồng Kông & Thượng Hải',
    countryLabel: 'Trung Quốc / Hồng Kông',
    handle: '@gem0816',
    followersLabel: '12.6M Fan',
    followersCount: 12_600_000,
  },
  {
    key: 'lam tuan kiet',
    name: 'Lâm Tuấn Kiệt (JJ Lin)',
    aliases: ['Lâm Tuấn Kiệt', 'JJ Lin'],
    role: 'Thiên vương Vocal Nhạc Hoa · Producer',
    groupOrAffil: 'JFJ Productions / Đài Bắc & Thượng Hải',
    countryLabel: 'Trung Quốc / Đài Loan',
    handle: '@jjlin',
    followersLabel: '9.4M Fan',
    followersCount: 9_400_000,
  },
  {
    key: 'tran dich tan',
    name: 'Trần Dịch Tấn (Eason Chan)',
    aliases: ['Trần Dịch Tấn', 'Eason Chan'],
    role: 'Ca vương Cantopop & Mandopop',
    groupOrAffil: 'Hồng Kông',
    countryLabel: 'Trung Quốc / Hồng Kông',
    handle: '@mreasonchan',
    followersLabel: '5.8M Fan',
    followersCount: 5_800_000,
  },
  {
    key: 'vuong nhat bac',
    name: 'Vương Nhất Bác',
    aliases: ['Vương Nhất Bác', 'Wang Yibo'],
    role: 'Diễn viên Điện ảnh, Ca sĩ & Tay đua · Chanel',
    groupOrAffil: 'Yuehua / Bắc Kinh & Thượng Hải',
    countryLabel: 'Trung Quốc',
    handle: '@yibo.w_85',
    followersLabel: '42.5M Fan',
    followersCount: 42_500_000,
  },
  {
    key: 'tieu chien',
    name: 'Tiêu Chiến',
    aliases: ['Tiêu Chiến', 'Xiao Zhan'],
    role: 'Đỉnh lưu C-Biz · Diễn viên & Ca sĩ',
    groupOrAffil: 'Bắc Kinh / Trùng Khánh',
    countryLabel: 'Trung Quốc',
    handle: '@xz_1991x',
    followersLabel: '48.0M Fan',
    followersCount: 48_000_000,
  },
  {
    key: 'dich duong thien ti',
    name: 'Dịch Dương Thiên Tỉ',
    aliases: ['Dịch Dương Thiên Tỉ', 'Jackson Yee'],
    role: 'Ảnh đế Điện ảnh Hoa ngữ · Ca sĩ',
    groupOrAffil: 'Bắc Kinh',
    countryLabel: 'Trung Quốc',
    handle: '@__4444x__',
    followersLabel: '39.0M Fan',
    followersCount: 39_000_000,
  },
  {
    key: 'dich le nhiet ba',
    name: 'Địch Lệ Nhiệt Ba',
    aliases: ['Địch Lệ Nhiệt Ba', 'Dilraba'],
    role: 'Nữ đỉnh lưu C-Biz · Đại sứ Dior Toàn cầu',
    groupOrAffil: 'Thượng Hải & Bắc Kinh',
    countryLabel: 'Trung Quốc',
    handle: '@dear_dlrb',
    followersLabel: '46.0M Fan',
    followersCount: 46_000_000,
  },
  {
    key: 'luu diec phi',
    name: 'Lưu Diệc Phi',
    aliases: ['Lưu Diệc Phi', 'Liu Yifei'],
    role: 'Minh tinh Điện ảnh Quốc tế · Louis Vuitton',
    groupOrAffil: 'Bắc Kinh / Hollywood',
    countryLabel: 'Trung Quốc',
    handle: '@yifei_cc',
    followersLabel: '34.0M Fan',
    followersCount: 34_000_000,
  },
  {
    key: 'duong mich',
    name: 'Dương Mịch',
    aliases: ['Dương Mịch', 'Yang Mi'],
    role: 'Nữ diễn viên hạng A & Nhà sản xuất',
    groupOrAffil: 'Bắc Kinh & Thượng Hải',
    countryLabel: 'Trung Quốc',
    handle: '@yangmi_official',
    followersLabel: '44.0M Fan',
    followersCount: 44_000_000,
  },
  {
    key: 'trieu le dinh',
    name: 'Triệu Lệ Dĩnh',
    aliases: ['Triệu Lệ Dĩnh', 'Zhao Liying'],
    role: 'Nữ diễn viên Thực lực hàng đầu C-Biz',
    groupOrAffil: 'Bắc Kinh',
    countryLabel: 'Trung Quốc',
    handle: '@zhaoliying_official',
    followersLabel: '41.5M Fan',
    followersCount: 41_500_000,
  },
  {
    key: 'thai tu khon',
    name: 'Thái Từ Khôn (KUN)',
    aliases: ['Thái Từ Khôn', 'Cai Xukun', 'KUN'],
    role: 'Ca sĩ, Producer & Biểu tượng Thời trang C-Pop',
    groupOrAffil: 'Thượng Hải & Los Angeles',
    countryLabel: 'Trung Quốc',
    handle: '@caizikun_kun',
    followersLabel: '28.5M Fan',
    followersCount: 28_500_000,
  },
  {
    key: 'ly vinh hao',
    name: 'Lý Vinh Hạo',
    aliases: ['Lý Vinh Hạo', 'Li Ronghao'],
    role: 'Nhạc sĩ, Ca sĩ & Producer Hoa ngữ',
    groupOrAffil: 'Bắc Kinh',
    countryLabel: 'Trung Quốc',
    handle: '@lironghao_official',
    followersLabel: '15.4M Fan',
    followersCount: 15_400_000,
  },
  {
    key: 'hoa than vu',
    name: 'Hoa Thần Vũ',
    aliases: ['Hoa Thần Vũ', 'Hua Chenyu'],
    role: 'Ca sĩ & Nhạc sĩ Sân vận động C-Pop',
    groupOrAffil: 'Bắc Kinh',
    countryLabel: 'Trung Quốc',
    handle: '@huachenyuhcy',
    followersLabel: '26.2M Fan',
    followersCount: 26_200_000,
  },
  {
    key: 'chu tham',
    name: 'Chu Thâm',
    aliases: ['Chu Thâm', 'Zhou Shen'],
    role: 'Giọng ca Thực lực Nhạc Hoa',
    groupOrAffil: 'Thượng Hải',
    countryLabel: 'Trung Quốc',
    handle: '@charlie_zhoushen',
    followersLabel: '19.6M Fan',
    followersCount: 19_600_000,
  },
  {
    key: 'bach loc',
    name: 'Bạch Lộc',
    aliases: ['Bạch Lộc', 'Bai Lu'],
    role: 'Nữ diễn viên hàng đầu C-Biz',
    groupOrAffil: 'Bắc Kinh',
    countryLabel: 'Trung Quốc',
    handle: '@bailu_my',
    followersLabel: '25.4M Fan',
    followersCount: 25_400_000,
  },
  {
    key: 'vuong hac de',
    name: 'Vương Hạc Đệ (Dylan Wang)',
    aliases: ['Vương Hạc Đệ', 'Dylan Wang'],
    role: 'Nam diễn viên Gen Z & Founder D.Desirable',
    groupOrAffil: 'Thành Đô & Thượng Hải',
    countryLabel: 'Trung Quốc (Thành Đô)',
    handle: '@dylan_wang_1220',
    followersLabel: '21.7M Fan',
    followersCount: 21_700_000,
  },
  {
    key: 'tong vu ky',
    name: 'Tống Vũ Kỳ (Yuqi)',
    aliases: ['Tống Vũ Kỳ', 'Song Yuqi'],
    role: 'Ca sĩ & Nghệ sĩ Giải trí Trung - Hàn',
    groupOrAffil: 'Bắc Kinh & Seoul',
    countryLabel: 'Trung Quốc',
    handle: '@yuqisong.923',
    followersLabel: '11.2M Fan',
    followersCount: 11_200_000,
  },
];

const KNOWN_CHINESE_ARTIST_BY_KEY = new Map(
  KNOWN_CHINESE_ARTIST_PROFILES.map((p) => [p.key, p]),
);

const EXTRA_CHINESE_ARTIST_KEYS = new Set<string>([
  ...KNOWN_CHINESE_ARTIST_PROFILES.map((p) => p.key),
  'knowknow',
  'psy p',
  'psyp',
  'jony j',
  'tizzy t',
  'capper',
  'key l',
  'tiet chi khiem',
  'mao bat dich',
  'uong to lang',
  'vuong lam khai',
  'lil ghost',
  'luu vu ninh',
  'cuc tinh y',
  'thanh nghi',
  'ngo loi',
  'hua khai',
  'tran phi vu',
  'duong tu',
  'quan hieu dong',
  'au duong na na',
  'hoang tu thao',
  'loc ham',
  'ta dinh phong',
  'co thien lac',
  'luu duc hoa',
  'pham thua thua',
  'hoang minh hao',
  'manh my ky',
  'ngo tuyen nghi',
  'duong sieu viet',
  'trinh tieu',
  'vuong phi',
  'na anh',
  'thai y lam',
]);

const CHINESE_KEYWORDS_RE =
  /(?:trung\s*quốc|china|chinese|c-?pop|c-?biz|cbiz|mandopop|cantopop|hoa\s*ngữ|đại\s*lục|nội\s*địa\s*trung|bắc\s*kinh|beijing|thượng\s*hải|shanghai|thành\s*đô|chengdu|hồng\s*kông|hong\s*kong|đài\s*loan|taiwan|đài\s*bắc|taipei|hàng\s*châu|hangzhou|quảng\s*châu|guangzhou|thâm\s*quyến|shenzhen|trùng\s*khánh|chongqing|trường\s*sa|changsha|nam\s*kinh|nanjing|vũ\s*hán|wuhan|ma\s*cao|macau|weibo|douyin|bilibili|xiaohongshu|tiểu\s*hồng\s*thư|qq\s*music|netease\s*cloud|võng\s*dịch|kugou|mango\s*tv|tencent|iqiyi|youku|team\s*wang|jvr\s*music|chromosome|yuehua|nhạc\s*hoa|gia\s*hành|the9|higher\s*brothers|\bcdc\b|digi\s*ghetto|afgk|snh48|tfboys|đông\s*phong\s*xưởng|thanh\s*xuân\s*có\s*bạn|sáng\s*tạo\s*doanh|rap\s*of\s*china)/i;

const KPOP_PRIMARY_GROUP_RE =
  /(?:blackpink|aespa|ive\b|newjeans|le\s*sserafim|twice|stray\s*kids|seventeen|bts\b|exo\b|nct\b|sm\s*ent|yg\s*ent|jyp|hybe|starship|ador|bighit|theblacklabel|seoul|gangnam|hannam|k-?pop|melon)/i;

export function classifyShowbizStarRegion(
  countryLabel?: string,
  market?: string,
  role?: string,
  groupOrAffil?: string,
  name?: string,
  note?: string,
): MvuShowbizStarRegion {
  const nameKey = normalizeShowbizPersonKey(name);
  const countryLower = String(countryLabel || '').toLowerCase();
  const hay = `${countryLabel || ''} ${market || ''} ${role || ''} ${groupOrAffil || ''} ${note || ''}`.toLowerCase();

  const isKoreaPrimaryGroup =
    /^hàn\s*quốc\b/i.test(countryLower) && KPOP_PRIMARY_GROUP_RE.test(hay);

  if (EXTRA_CHINESE_ARTIST_KEYS.has(nameKey) && !isKoreaPrimaryGroup) {
    return 'china';
  }
  if (CHINESE_KEYWORDS_RE.test(hay) && !isKoreaPrimaryGroup) {
    return 'china';
  }
  if (/(?:hàn\s*quốc|korea|k-?pop|seoul|sm\s*ent|yg\s*ent|jyp|hybe|starship|ador|cube|pledis|fantagio|bighit|theblacklabel|melon)/i.test(hay)) {
    return 'korea';
  }
  if (/(?:nhật\s*bản|japan|j-?pop|tokyo|osaka|anime|oricon|yoasobi|sony\s*music\s*japan)/i.test(hay)) {
    return 'japan';
  }
  if (/(?:mỹ|anh|us-?uk|usa|uk\b|hollywood|châu\s*âu|pháp|ý|canada|australia|us_eu|billboard|grammy|paris|london|los\s*angeles|new\s*york|beverly\s*hills|atlanta|miami|nashville|calabasas|bồ\s*đào\s*nha|puerto\s*rico|barbados)/i.test(hay)) {
    return 'us_uk';
  }
  return 'intl_vpop';
}

const FAN_ACCOUNT_RE = /\b(?:fanpage|fandom|fc\b|hội\s*fan|trạm\s*tỷ|stan\s*acc|cộng\s*đồng\s*fan|người\s*hâm\s*mộ)\b/i;

const RANKING_NOISE_RELATION_RE =
  /(?:nghệ\s*sĩ\s*(?:billboard|bxh|top\s*bxh|spotify|viral|youtube|khu\s*vực|nổi\s*tiếng)|siêu\s*sao\s*spotify|chưa\s*quen\s*biết|chưa\s*từng\s*gặp|hộp\s*thư\s*công\s*việc\s*\/\s*kết\s*nối\s*nghệ\s*sĩ|kết\s*nối\s*nghệ\s*sĩ\s*qua\s*quản\s*lý|bảng\s*xếp\s*hạng|\bbxh\b|billboard\s*#\d+|melon\s*#\d+|spotify\s*(?:global|khu\s*vực)\s*#\d+|viral\s*50\s*#\d+|youtube\s*top\s*#\d+|danh\s*sách\s*nghệ\s*sĩ|top\s*\d+)/i;

const FOLLOWER_OR_RANK_ONLY_BIO_RE =
  /^(?:\s*(?:\d+(?:[.,]\d+)?\s*[kmb+]?\s*(?:fan|followers?|người\s*theo\s*dõi|streams?)|#?\d+\s*(?:billboard|melon|spotify|bxh|viral)[^.;]*|[·•\-–—,/|\s]+))+\s*$/i;

const PERSONAL_RELATION_CUE_RE =
  /(?:gia\s*đình|người\s*thân|bố\b|cha\b|mẹ\b|má\b|vợ\b|chồng\b|con\s*(?:trai|gái)|người\s*yêu|bạn\s*trai|bạn\s*gái|hôn\s*thê|hôn\s*phu|anh\s*(?:trai|ruột|họ)|chị\s*(?:gái|ruột|họ)|em\s*(?:trai|gái|ruột|họ)|chú\b|bác\b|cô\b|dì\b|bạn\s*thân|bạn\s*bè|bạn\s*cũ|bạn\s*học|tri\s*kỷ|đồng\s*nghiệp|cộng\s*sự|đối\s*tác|trợ\s*lý|đạo\s*diễn|nhà\s*sản\s*xuất|tiền\s*bối|hậu\s*bối|thân\s*thiết|quen\s*từ|quen\s*nhau|hợp\s*tác|từng\s*gặp|cùng\s*nhóm|phòng\s*thu)/i;

const EXPLICIT_CHART_STRANGER_TEXT_RE =
  /(?:chưa\s*quen\s*biết|chưa\s*từng\s*gặp|nghệ\s*sĩ\s*billboard|nghệ\s*sĩ\s*bxh|nghệ\s*sĩ\s*top\s*bxh|siêu\s*sao\s*spotify|nghệ\s*sĩ\s*spotify|nghệ\s*sĩ\s*viral\s*50|nghệ\s*sĩ\s*youtube\s*top|hộp\s*thư\s*công\s*việc\s*\/\s*kết\s*nối\s*nghệ\s*sĩ|kết\s*nối\s*nghệ\s*sĩ\s*qua\s*quản\s*lý)/i;

const SHOWBIZ_CELEB_OR_KOL_ROLE_RE =
  /(?:ca\s*sĩ|rapper|idol|thần\s*tượng|diễn\s*viên|minh\s*tinh|ảnh\s*đế|ảnh\s*hậu|người\s*mẫu|siêu\s*mẫu|model|producer|nhà\s*sản\s*xuất|nhạc\s*sĩ|dj\b|kol\b|influencer|streamer|creator|blogger|fashionista|đạo\s*diễn|nghệ\s*sĩ|đỉnh\s*lưu|thiên\s*vương|diva|singer|actor|actress|artist|musician|star)/i;

const PRIVATE_FAMILY_ONLY_ROLE_RE =
  /^(?:gia\s*đình|người\s*thân|bố|mẹ|cha|má|anh\s*trai|chị\s*gái|em\s*trai|em\s*gái|chú|bác|cô|dì|ông|bà|bạn\s*học|bạn\s*thời\s*thơ\s*ấu)$/i;

export function isUnacquaintedChartNoiseRecord(rec: {
  id?: string;
  name?: string;
  kind?: string;
  role?: string;
  faction?: string;
  realm?: string;
  attitude?: string;
  relation?: string;
  statusNote?: string;
  bio?: string;
  contactChannel?: string;
}): boolean {
  const idStr = String(rec.id || '');
  if (idStr.startsWith('sb_chart_')) return true;
  if (
    rec.contactChannel === 'stranger' ||
    rec.contactChannel === 'page' ||
    rec.contactChannel === 'fan'
  ) {
    return true;
  }
  const combined = `${rec.name || ''} ${rec.kind || ''} ${rec.role || ''} ${rec.relation || ''} ${rec.attitude || ''} ${rec.realm || ''} ${rec.statusNote || ''} ${rec.bio || ''}`;
  if (EXPLICIT_CHART_STRANGER_TEXT_RE.test(combined)) return true;

  // Stripping explicit management-proxy blurb before checking personal relation keywords
  const cleanCombined = combined
    .replace(/hộp\s*thư\s*công\s*việc\s*\/\s*kết\s*nối\s*nghệ\s*sĩ\s*qua\s*quản\s*lý\s*hoặc\s*dm\s*trực\s*tiếp\.?/gi, '')
    .trim();
  const hasPersonalRel = PERSONAL_RELATION_CUE_RE.test(cleanCombined);
  if (!hasPersonalRel && RANKING_NOISE_RELATION_RE.test(cleanCombined)) {
    return true;
  }
  const rankOrBio = `${rec.realm || ''} ${rec.statusNote || ''} ${rec.bio || ''}`.trim();
  const att = `${rec.attitude || ''} ${rec.relation || ''}`.trim();
  if (
    !hasPersonalRel &&
    rankOrBio &&
    FOLLOWER_OR_RANK_ONLY_BIO_RE.test(rankOrBio) &&
    (!att || /chưa\s*quen|không\s*quen|bxh|billboard|nghệ\s*sĩ/i.test(att))
  ) {
    return true;
  }
  return false;
}

const MEMORY_SCAN_LABEL_RE = /nhân\s*vật\s*trong\s*ký\s*ức/i;

const EXPLICIT_NON_PERSON_KIND_RE =
  /^(?:thương\s*hiệu|nhãn\s*hàng|nhãn\s*hiệu|công\s*ty|tập\s*đoàn|doanh\s*nghiệp|hãng\s*(?:thời\s*trang|đĩa|giải\s*trí|nhạc)|sản\s*phẩm|mẫu\s*(?:giày|thiết\s+kế|trang\s+phục)|giày|sneaker|trang\s*phục|bộ\s*sưu\s*tập|địa\s*điểm|địa\s*danh|thành\s*phố|quận|phường|khu\s*vực|khu\s*phố|dinh\s*thự|biệt\s*thự|tư\s*dinh|tòa\s*nhà|nhóm\s*nhạc|ban\s*nhạc|tổ\s*chức|cơ\s*quan|công\s*cụ|khái\s*niệm)$/i;

const SHOWBIZ_FRIEND_NON_PERSON_EXACT_KEYS = new Set<string>([
  // Sản phẩm, giày, bộ sưu tập, thương hiệu, công ty
  'wabyss',
  'wabyss 01',
  'wabyss01',
  'wavys',
  'wavys lab',
  'wavyslab',
  'wavy lab',
  'the wabyss lab',
  'wavy atelier',
  'atelier',
  'celine',
  'chanel',
  'dior',
  'christian dior',
  'gucci',
  'prada',
  'louis vuitton',
  'lv',
  'hermes',
  'saint laurent',
  'ysl',
  'balenciaga',
  'valentino',
  'versace',
  'burberry',
  'fendi',
  'givenchy',
  'bottega veneta',
  'miu miu',
  'miumiu',
  'jacquemus',
  'loewe',
  'chrome hearts',
  'rick owens',
  'fear of god',
  'off white',
  'nike',
  'adidas',
  'new balance',
  'converse',
  'air jordan',
  'yeezy',
  'supreme',
  'bape',
  'stussy',
  'cartier',
  'tiffany',
  'bulgari',
  'bvlgari',
  'van cleef',
  'rolex',
  'patek philippe',
  'audemars piguet',
  'richard mille',
  'omega',
  'tap doan ho tran',
  'nha ho tran',
  'gia toc ho tran',
  'oddatelier',
  'odd atelier',
  'lloud',
  'blissoo',
  'theblacklabel',
  'the black label',
  'yg',
  'yg entertainment',
  'sm',
  'sm entertainment',
  'jyp',
  'jyp entertainment',
  'hybe',
  'bighit',
  'ador',
  'starship',
  'jvr music',
  'chromosome',
  'yuehua',
  '88rising',
  'afgk',
  // Địa điểm, thành phố, khu phố, dinh thự
  'paris',
  'london',
  'new york',
  'los angeles',
  'milano',
  'milan',
  'tokyo',
  'seoul',
  'bac kinh',
  'thuong hai',
  'thanh do',
  'hong kong',
  'dai bac',
  'ma cao',
  'hang chau',
  'quang chau',
  'tham quyen',
  'trung khanh',
  'tan thien dia',
  'khu tan thien dia',
  'pho dong',
  'khu pho dong',
  'pho tay',
  'khu pho tay',
  'ngoai than',
  'ben thuong hai',
  'dinh thu ho tran',
  'biet thu ho tran',
  'tu dinh ho tran',
  'gangnam',
  'hannam',
  'hongdae',
  'shibuya',
  'beverly hills',
  'calabasas',
  'miami',
  'hollywood',
  'malibu',
  'champs elysees',
  'place vendome',
  // Nhóm nhạc, tổ chức
  'blackpink',
  'black pink',
  'team wang',
  'team wang design',
  'team wang records',
  'twice',
  'aespa',
  'bts',
  'exo',
  'nct',
  'ive',
  'newjeans',
  'new jeans',
  'le sserafim',
  'lesserafim',
  'stray kids',
  'seventeen',
  'bigbang',
  'big bang',
  '2ne1',
  'girls generation',
  'snsd',
  'red velvet',
  'itzy',
  'gidle',
  'g i dle',
  'babymonster',
  'baby monster',
  'the9',
  'higher brothers',
  'digi ghetto',
  'cdc',
  'snh48',
  'tfboys',
  'nhan vat trong ky uc',
]);

const SHOWBIZ_NON_PERSON_NAME_PREFIX_RE =
  /^(?:tập\s+đoàn|công\s+ty|hãng|thương\s+hiệu|nhãn\s+hàng|xưởng|dinh\s+thự|biệt\s+thự|tư\s+dinh|phủ\s+đệ|lâu\s+đài|khách\s+sạn|nhà\s+hàng|quán|tiệm|trung\s+tâm|sân\s+bay|tòa\s+nhà|cao\s+ốc|khu\s+(?:đô\s+thị|phố|vực|vip)|phố\s+(?:đông|tây|cổ|đi\s+bộ)|quận|phường|xã|thành\s+phố|thủ\s+đô|nhóm\s+nhạc|ban\s+nhạc|tổ\s+chức|hiệp\s+hội|bộ\s+sưu\s+tập|bst\s+|sản\s+phẩm|mẫu\s+(?:giày|áo|váy|quần|thiết\s+kế)|đôi\s+giày|giày\s+)\b/iu;

const SHOWBIZ_NON_PERSON_ENTITY_SUFFIX_OR_TOKEN_RE =
  /(?:^|\s|-)(?:wabyss(?:\s*\d+)?|wavys(?:\s*lab)?|atelier|celine|team\s+wang|black\s*pink|higher\s+brothers|oddatelier|lloud|blissoo|entertainment|records|holdings|corporation|corp|group|studios?|fashion\s+house|mansion|villa|penthouse|residence)(?:\s|$|-|\d)/iu;

/**
 * Returns true if a friend/relation candidate originated from the legacy memory scanner
 * ("NHÂN VẬT TRONG KÝ ỨC") or is a non-human entity (product, shoe, brand, company,
 * city, district, mansion, music group, or organization).
 * Verified real-human names (Jennie, Lisa, Rosé, Jisoo, Trần family, Kendall Jenner, etc.)
 * are safely preserved unless the record itself is tagged "NHÂN VẬT TRONG KÝ ỨC".
 */
export function isInvalidShowbizFriendOrMemoryNoiseRecord(rec: {
  name?: string;
  kind?: string;
  role?: string;
  relation?: string;
  attitude?: string;
  faction?: string;
  statusNote?: string;
  bio?: string;
}): boolean {
  const roleCombined = `${rec.kind || ''} ${rec.role || ''} ${rec.relation || ''} ${rec.attitude || ''}`.trim();
  if (MEMORY_SCAN_LABEL_RE.test(roleCombined)) {
    return true;
  }
  const singleKind = `${rec.kind || ''} ${rec.role || ''}`.trim();
  if (singleKind && EXPLICIT_NON_PERSON_KIND_RE.test(singleKind)) {
    return true;
  }

  const rawName = String(rec.name || '')
    .replace(/[*_`~#<>]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!rawName || rawName.length < 2) return true;

  const { baseName } = splitNameAndParentheticalAliases(rawName);
  const cleanBase = String(baseName || rawName).trim();
  if (!cleanBase || cleanBase.length < 2) return true;

  const normBase = normalizeShowbizPersonKey(cleanBase);
  const rawLowerKey = normalizeCharacterKey(cleanBase);
  if (!normBase || !rawLowerKey) return true;

  if (
    SHOWBIZ_FRIEND_NON_PERSON_EXACT_KEYS.has(normBase) ||
    SHOWBIZ_FRIEND_NON_PERSON_EXACT_KEYS.has(rawLowerKey)
  ) {
    return true;
  }
  if (
    SHOWBIZ_NON_PERSON_NAME_PREFIX_RE.test(cleanBase) ||
    SHOWBIZ_NON_PERSON_ENTITY_SUFFIX_OR_TOKEN_RE.test(cleanBase)
  ) {
    return true;
  }

  // Known verified individual humans always pass name checks (group/brand fields on their record do NOT disqualify them)
  const isVerifiedRealPerson = Boolean(
    lookupKnownCelebrityProfile(cleanBase) ||
      KNOWN_CHINESE_ARTIST_BY_KEY.has(normBase) ||
      SHOWBIZ_NPC_DIRECTORY.some(
        (d) => normalizeShowbizPersonKey(d.name) === normBase,
      ),
  );
  if (isVerifiedRealPerson) {
    return false;
  }

  if (
    isNonPersonBrandObjectSongOrMetaName(cleanBase) ||
    isShowbizStrictNonRealPersonName(cleanBase) ||
    isNonPersonCultivationOrWorldTerm(cleanBase) ||
    isHardBlacklistedJunkCharacterName(cleanBase)
  ) {
    return true;
  }

  return false;
}

export interface ResolvedShowbizFanContact {
  name: string;
  handle?: string;
  role?: string;
  followersLabel?: string;
  note?: string;
}

export interface ResolvedShowbizDossier {
  stageName: string;
  realName: string;
  roles: string[];
  starTier: string;
  storyDate: string;
  schedule: string;
  location: string;
  headline: string;
  cashLabel: string;
  netWorthLabel: string;
  fansLabel: string;
  agency: string;
  hp: MvuVitalStat;
  inspiration: MvuVitalStat;
  heat: MvuVitalStat;
  pressureNote: string;
  skills: MvuShowbizSkill[];
  releases: MvuShowbizRelease[];
  contracts: MvuShowbizContract[];
  company: MvuShowbizCompany;
  fashionBrand: MvuShowbizBrand & { lookbook: MvuShowbizLookbookItem[] };
  wabyss01Lookbook: MvuShowbizLookbookItem[];
  otherLookbook: MvuShowbizLookbookItem[];
  hasWabyssContext: boolean;
  assets: MvuShowbizAssetItem[];
  family: MvuShowbizFamily;
  /** Clean Bạn Bè list (real friends, colleagues, acquaintances, partners — never polluted by passive celebrity directories or fanpages) */
  friends: MvuRelationItem[];
  /** Alias kept for backward compatibility */
  relations: MvuRelationItem[];
  /** Billboard / MelOn / Regional music charts */
  charts: MvuShowbizChartEntry[];
  /** Famous regional artists separated from Bạn Bè */
  regionalStars: MvuShowbizRegionalStar[];
  /** Dedicated Fan / Fandom community state */
  fandom: MvuShowbizFandom & {
    platforms: MvuShowbizFandomPlatform[];
    campaigns: MvuShowbizFanCampaign[];
    fanContacts: ResolvedShowbizFanContact[];
  };
  hotSearch: MvuShowbizHotSearchItem[];
}

/**
 * Unifies live `<mvu_state>` Showbiz data, persisted `appState.showbizPhone` data (100% backward compatible),
 * player profile defaults, strict junk-free Lookbook / Wabyss 01 grouping, and clean separation of
 * Bạn Bè, BXH & Sao, and Fan.
 */
function cleanChartStrangerFieldsOnRealFriend(
  rel: MvuRelationItem,
  fallback?: {
    kind?: string;
    faction?: string;
    realm?: string;
    location?: string;
    attitude?: string;
    statusNote?: string;
    affinity?: number;
  },
): MvuRelationItem {
  const stripChartText = (val?: string): string => {
    const raw = String(val || '').trim();
    if (!raw) return '';
    if (EXPLICIT_CHART_STRANGER_TEXT_RE.test(raw) || RANKING_NOISE_RELATION_RE.test(raw)) {
      return '';
    }
    return raw;
  };
  const kind = stripChartText(rel.kind) || fallback?.kind;
  const attitude = stripChartText(rel.attitude) || fallback?.attitude || 'Quen biết';
  const statusNote =
    stripChartText(rel.statusNote) ||
    fallback?.statusNote ||
    'Có tương tác thực tế trong mạch truyện.';
  const realm = stripChartText(rel.realm) || fallback?.realm || '';
  return {
    ...rel,
    ...(kind ? { kind } : {}),
    faction: rel.faction || fallback?.faction,
    realm,
    location: rel.location || fallback?.location,
    attitude,
    affinity:
      typeof rel.affinity === 'number' ? rel.affinity : fallback?.affinity,
    statusNote,
  };
}

function getShowbizFriendPriorityScore(
  rel: MvuRelationItem,
  meta: {
    inCurrentSnapshot?: boolean;
    hasProfileOrDm?: boolean;
    inFamily?: boolean;
  },
): number {
  const combined = `${rel.kind || ''} ${rel.attitude || ''} ${rel.statusNote || ''} ${rel.faction || ''}`.toLowerCase();
  let score = 0;
  if (
    meta.inFamily ||
    /(?:gia\s*đình|người\s*thân|bố\b|cha\b|mẹ\b|má\b|vợ\b|chồng\b|người\s*yêu|bạn\s*trai|bạn\s*gái|hôn\s*thê|con\s*(?:trai|gái)|anh\s*trai|chị\s*gái|em\s*(?:trai|gái))/.test(
      combined,
    )
  ) {
    score += 1000;
  }
  if (meta.inCurrentSnapshot) score += 450;
  if (meta.hasProfileOrDm) score += 260;
  if (
    /(?:bạn\s*thân|tri\s*kỷ|thân\s*thiết|đồng\s*nghiệp|cộng\s*sự|đối\s*tác|quản\s*lý|producer|hợp\s*tác)/.test(
      combined,
    )
  ) {
    score += 150;
  }
  if (typeof rel.affinity === 'number') {
    score += Math.max(-100, Math.min(100, rel.affinity));
  }
  return score;
}

function deriveShowbizAttitudeFromAffinity(score?: number): string {
  if (typeof score !== 'number' || !Number.isFinite(score)) return 'Bạn bè';
  if (score <= -60) return 'Thù địch';
  if (score <= -25) return 'Địch ý';
  if (score <= -5) return 'Xa cách';
  if (score < 20) return 'Xã giao';
  if (score < 50) return 'Thiện cảm';
  if (score < 80) return 'Thân thiết';
  return 'Tri kỷ';
}

const HIDDEN_THREAD_OR_SYSTEM_TEXT_RE =
  /(?:\[?\s*sổ\s*tuyến\s*ẩn\s*\]?|<\/?(?:wave_parallel|parallel_world|parallel-world|wave_mind|lk_choices|mvu_state)\b|thế\s*giới\s*song\s*song)/iu;

const SCRAPED_BOILERPLATE_NOTE_RE =
  /^(?:đã\s+xuất\s+hiện\s+và\s+tương\s+tác\s+cùng\s+nhân\s+vật\s+chính\s+trong\s+truyện\.?|có\s+tương\s+tác\s+thực\s+tế\s+trong\s+mạch\s+truyện\.?|nhân\s+vật\s+đã\s+xuất\s+hiện\s+và\s+tương\s+tác\s+trong\s+truyện\.?|hộp\s*thư\s*công\s*việc\s*\/\s*kết\s*nối\s*nghệ\s*sĩ.*)$/iu;

const QUEN_BIET_ONLY_ATTITUDE_RE =
  /^(?:quen\s*biết|chưa\s*rõ|xã\s*giao|người\s*quen)?$/iu;

const CLOSE_PERSONAL_BOND_ATTITUDE_RE =
  /(?:gia\s*đình|người\s*thân|bố\b|cha\b|mẹ\b|má\b|vợ\b|chồng\b|người\s*yêu|bạn\s*trai|bạn\s*gái|hôn\s*thê|hôn\s*phu|bạn\s*thân|tri\s*kỷ|thân\s*thiết|yêu\s*thương)/iu;

const RAW_PROSE_NARRATION_CUE_RE =
  /(?:[“"«»]|—\s|\s—|\.{3}\s*$|…\s*$|:\s*[“"A-ZÀ-Ỹ]|\b(?:cô\s*ấy|anh\s*ấy|hắn|y\s+khẽ|nàng|cậu\s*ấy|bỗng\s*nhiên|quay\s*sang|nhếch\s*môi|khẽ\s*cười|nhìn\s*chằm\s*chằm)\b)/iu;

function normalizeProseCompareText(text?: string): string {
  return String(text || '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function extractShowbizTurnTextSegments(turns: Turn[]): {
  hiddenThreadBlocks: string[];
  mainProseParagraphs: string[];
} {
  const hiddenThreadBlocks: string[] = [];
  const mainProseParagraphs: string[] = [];

  const parallelTagRe =
    /<(wave_parallel|parallel_world|parallel-world|wave_mind)\b[^>]*>([\s\S]*?)(?:<\/\1\s*>|$)/gi;
  const bracketHiddenBlockRe =
    /\[\s*sổ\s*tuyến\s*ẩn[^\]]*\]([\s\S]*?)(?=\n\s*\[|<\/?(?:mvu_state|lk_choices|content)\b|$)/gi;

  for (const t of turns) {
    const rawCombined = `${t?.rawAssistant || ''}\n${t?.assistant || ''}\n${t?.user || ''}`;
    if (!rawCombined.trim()) continue;

    let m: RegExpExecArray | null;
    parallelTagRe.lastIndex = 0;
    while ((m = parallelTagRe.exec(rawCombined)) !== null) {
      const inner = String(m[2] || '').trim();
      if (inner.length >= 6) hiddenThreadBlocks.push(inner);
    }

    bracketHiddenBlockRe.lastIndex = 0;
    while ((m = bracketHiddenBlockRe.exec(rawCombined)) !== null) {
      const fullBlock = String(m[0] || '').trim();
      if (fullBlock.length >= 6) hiddenThreadBlocks.push(fullBlock);
    }

    const cleanMain = `${t?.user || ''}\n${t?.assistant || ''}`
      .replace(/<mvu_state\b[^>]*>[\s\S]*?(?:<\/mvu_state\s*>|$)/gi, '\n')
      .replace(/<lk_choices\b[^>]*>[\s\S]*?(?:<\/lk_choices\s*>|$)/gi, '\n')
      .replace(/<story_image_prompts\b[^>]*>[\s\S]*?(?:<\/story_image_prompts\s*>|$)/gi, '\n')
      .replace(/<(?:wave_parallel|parallel_world|parallel-world|wave_mind)\b[^>]*>[\s\S]*?(?:<\/(?:wave_parallel|parallel_world|parallel-world|wave_mind)\s*>|$)/gi, '\n')
      .replace(bracketHiddenBlockRe, '\n')
      .replace(/<\/?(?:content|story|narrative)\b[^>]*>/gi, '\n')
      .trim();

    if (!cleanMain) continue;
    for (const para of cleanMain.split(/\n+/)) {
      const trimmed = para.trim();
      if (trimmed.length >= 12) {
        mainProseParagraphs.push(trimmed);
      }
    }
  }

  return { hiddenThreadBlocks, mainProseParagraphs };
}

function noteMatchesCorpusSlice(
  note: string,
  corpusBlocks: string[],
  minLen = 20,
): boolean {
  const normNote = normalizeProseCompareText(note);
  if (normNote.length < minLen) return false;
  const probe = normNote.slice(0, Math.min(normNote.length, 64));
  for (const block of corpusBlocks) {
    const normBlock = normalizeProseCompareText(block);
    if (normBlock.includes(probe)) return true;
  }
  return false;
}

function looksLikeRawProseSlice(note?: string): boolean {
  const raw = String(note || '').trim();
  if (!raw) return false;
  if (HIDDEN_THREAD_OR_SYSTEM_TEXT_RE.test(raw)) return true;
  if (/^[\s"'“”«»—\-….,;:]+/.test(raw) && raw.length >= 40) return true;
  // Unmatched quote marks or raw narrative dialogue/em-dash slicing
  const openQuotes = (raw.match(/[“«]/g) || []).length;
  const closeQuotes = (raw.match(/[”»]/g) || []).length;
  const straightQuotes = (raw.match(/"/g) || []).length;
  if (openQuotes !== closeQuotes || straightQuotes % 2 === 1) return true;
  if (raw.length >= 90 && RAW_PROSE_NARRATION_CUE_RE.test(raw)) return true;
  // Legacy Section F literally sliced paragraphs with `para.slice(0, 150)`
  if (raw.length >= 135 && !/[.!?…”"]$/.test(raw)) return true;
  return false;
}

function sanitizeShowbizFriendStatusNote(
  rel: MvuRelationItem,
  hiddenBlocks: string[],
  mainProseParagraphs: string[],
): string {
  const raw = String(rel.statusNote || '').trim();
  const fallback =
    [rel.kind, rel.faction].filter(Boolean).join(' · ') ||
    'Đã tương tác trực tiếp trong truyện.';
  if (!raw) return fallback;
  if (
    HIDDEN_THREAD_OR_SYSTEM_TEXT_RE.test(raw) ||
    SCRAPED_BOILERPLATE_NOTE_RE.test(raw) ||
    looksLikeRawProseSlice(raw) ||
    noteMatchesCorpusSlice(raw, hiddenBlocks, 18) ||
    (raw.length >= 60 && noteMatchesCorpusSlice(raw, mainProseParagraphs, 32))
  ) {
    return fallback;
  }
  if (raw.length > 180) {
    const firstSentence = raw.split(/(?<=[.!?])\s+/)[0]?.trim();
    if (firstSentence && firstSentence.length >= 10 && firstSentence.length <= 160) {
      return firstSentence;
    }
    return `${raw.slice(0, 155).replace(/\s+\S*$/, '').trim()}…`;
  }
  return raw;
}

function paragraphMentionsTargetName(para: string, aliases: string[]): boolean {
  for (const rawAlias of aliases) {
    const alias = rawAlias.trim();
    if (!alias || alias.length < 2) continue;
    // Short single words (like "V", "IU") need strict capitalized word-boundary checks
    if (!/\s/.test(alias) && alias.length <= 3) {
      const re = new RegExp(`(?<!\\p{L})${alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\p{L})`, 'u');
      if (re.test(para)) return true;
      continue;
    }
    const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`(?<!\\p{L})${escaped}(?!\\p{L})`, 'iu');
    if (re.test(para)) return true;
  }
  return false;
}

export interface ShowbizStorySyncInput {
  snapshot: MvuSnapshot | null;
  mcName?: string;
  player?: PlayerInfo;
  showbizPhone?: ShowbizPhoneState;
  turns?: Turn[];
  portraits?: CharacterPortrait[];
  companionNpcs?: CompanionNpc[];
  characterStates?: CharacterStateSnapshot[];
  memoryEntries?: MemoryEntry[];
}

interface ExtractedShowbizCollections {
  friends: MvuRelationItem[];
  fanContacts: ResolvedShowbizFanContact[];
  regionalStars: MvuShowbizRegionalStar[];
}

function collectCleanShowbizRelationsAndStars(
  input: ShowbizStorySyncInput,
): ExtractedShowbizCollections {
  const {
    snapshot,
    mcName,
    player,
    showbizPhone,
    turns = [],
  } = input;
  const sb: MvuShowbizMeta = snapshot?.showbiz || {};

  const mcKeys = new Set<string>(
    [
      mcName,
      player?.name,
      snapshot?.destiny?.name,
      snapshot?.destiny?.title,
      sb.stageName,
      showbizPhone?.customDisplayName,
    ]
      .map((s) => normalizeShowbizPersonKey(s))
      .filter(Boolean),
  );
  const deletedRelKeys = new Set<string>(
    (snapshot?.deletedRelationKeys || [])
      .map((k) => normalizeShowbizPersonKey(k))
      .filter(Boolean),
  );
  const familyKeys = new Set<string>(
    [
      sb.family?.spouse?.name,
      ...(sb.family?.children || []).map((c) => c.name),
      ...(sb.family?.relatives || []).map((r) => r.name),
    ]
      .map((s) => normalizeShowbizPersonKey(s))
      .filter(Boolean),
  );

  const directoryByKey = new Map<string, (typeof SHOWBIZ_NPC_DIRECTORY)[number]>();
  for (const dir of SHOWBIZ_NPC_DIRECTORY) {
    const k = normalizeShowbizPersonKey(dir.name);
    if (k && !directoryByKey.has(k)) directoryByKey.set(k, dir);
  }

  const chartArtistKeys = new Set<string>();
  for (const ch of sb.charts || []) {
    if (!ch?.artist || ch.isMcTrack) continue;
    const primary = ch.artist.split(/\s*(?:&|feat\.?|ft\.?|x|,)\s*/i)[0]?.trim();
    const k = normalizeShowbizPersonKey(primary);
    if (k) chartArtistKeys.add(k);
  }
  for (const bb of showbizPhone?.economy?.billboard || []) {
    if (!bb?.artist || bb.isMcTrack) continue;
    const primary = bb.artist.split(/\s*(?:&|feat\.?|ft\.?|x|,)\s*/i)[0]?.trim();
    const k = normalizeShowbizPersonKey(primary);
    if (k) chartArtistKeys.add(k);
  }
  for (const ml of showbizPhone?.economy?.melon || []) {
    if (!ml?.artist || ml.isMcTrack) continue;
    const primary = ml.artist.split(/\s*(?:&|feat\.?|ft\.?|x|,)\s*/i)[0]?.trim();
    const k = normalizeShowbizPersonKey(primary);
    if (k) chartArtistKeys.add(k);
  }

  const { hiddenThreadBlocks, mainProseParagraphs } =
    extractShowbizTurnTextSegments(turns);

  // Discover Chinese/regional stars strictly for Tab `BXH & Sao` ONLY (NEVER touches Bạn Bè / relations)
  const proseDiscoveredStarKeys = new Set<string>();
  if (mainProseParagraphs.length > 0) {
    for (const cn of KNOWN_CHINESE_ARTIST_PROFILES) {
      if (mcKeys.has(cn.key)) continue;
      if (
        mainProseParagraphs.some((p) => paragraphMentionsTargetName(p, cn.aliases))
      ) {
        proseDiscoveredStarKeys.add(cn.key);
      }
    }
  }

  // Build Clean Bạn Bè (`friendMap`) & Fan (`fanContacts`)
  // STRICT RULE: Bạn Bè ONLY takes official NPCs recorded in `<mvu_state>` (`snapshot.relations`),
  // NEVER auto-scanning story prose, portraits, characterStates, contacts, or `[Sổ tuyến ẩn]`.
  const friendMap = new Map<string, MvuRelationItem>();
  const friendScoreMeta = new Map<
    string,
    { inCurrentSnapshot: boolean; hasProfileOrDm: boolean; inFamily: boolean }
  >();
  const fanContacts: ResolvedShowbizFanContact[] = [];
  const starMap = new Map<string, MvuShowbizRegionalStar>();

  const upsertStar = (star: MvuShowbizRegionalStar) => {
    const key = normalizeShowbizPersonKey(star.name);
    if (!key || mcKeys.has(key)) return;
    if (isInvalidShowbizFriendOrMemoryNoiseRecord({ name: star.name, role: star.role })) {
      return;
    }
    if (PRIVATE_FAMILY_ONLY_ROLE_RE.test((star.role || '').trim()) && !EXTRA_CHINESE_ARTIST_KEYS.has(key)) {
      return;
    }
    const recomputedRegion = classifyShowbizStarRegion(
      star.countryLabel,
      undefined,
      star.role,
      star.groupOrAffil,
      star.name,
      star.note,
    );
    const resolvedRegion: MvuShowbizStarRegion =
      recomputedRegion !== 'intl_vpop' ? recomputedRegion : star.region;
    const prev = starMap.get(key);
    if (!prev) {
      starMap.set(key, {
        ...star,
        region: resolvedRegion,
      });
      return;
    }
    starMap.set(key, {
      ...prev,
      ...star,
      id: prev.id || star.id,
      name: prev.name.length >= star.name.length ? prev.name : star.name,
      handle: star.handle || prev.handle,
      region: resolvedRegion === 'china' || prev.region === 'china' ? 'china' : resolvedRegion,
      countryLabel: star.countryLabel || prev.countryLabel,
      role:
        star.role && star.role !== 'Nghệ sĩ nổi tiếng'
          ? star.role
          : prev.role,
      groupOrAffil: star.groupOrAffil || prev.groupOrAffil,
      followersCount:
        typeof star.followersCount === 'number' &&
        star.followersCount > (prev.followersCount || 0)
          ? star.followersCount
          : prev.followersCount,
      followersLabel: star.followersLabel || prev.followersLabel,
      note:
        star.note && star.note.length > (prev.note || '').length
          ? star.note
          : prev.note || star.note,
      verified: Boolean(prev.verified || star.verified),
    });
  };

  // Helper to push an unacquainted chart artist/celeb cleanly to starMap ONLY (never friendMap)
  const routeChartStrangerToStars = (rec: {
    id?: string;
    name: string;
    handle?: string;
    role?: string;
    kind?: string;
    groupOrAffil?: string;
    followers?: number;
    followersLabel?: string;
    note?: string;
    verified?: boolean;
  }) => {
    const key = normalizeShowbizPersonKey(rec.name);
    if (!key || mcKeys.has(key) || starMap.has(key)) return;
    const dirMatch = directoryByKey.get(key);
    const cnMatch = KNOWN_CHINESE_ARTIST_BY_KEY.get(key);
    const roleStr = dirMatch?.role || cnMatch?.role || rec.role || rec.kind || 'Nghệ sĩ BXH';
    upsertStar({
      id: rec.id || dirMatch?.id,
      name: cnMatch?.name || dirMatch?.name || rec.name,
      handle: rec.handle || dirMatch?.handle || cnMatch?.handle,
      region: classifyShowbizStarRegion(
        dirMatch?.countryLabel || cnMatch?.countryLabel,
        dirMatch?.market,
        roleStr,
        dirMatch?.groupOrAffil || cnMatch?.groupOrAffil || rec.groupOrAffil,
        rec.name,
        rec.note,
      ),
      countryLabel: dirMatch?.countryLabel || cnMatch?.countryLabel,
      role: roleStr,
      groupOrAffil: dirMatch?.groupOrAffil || cnMatch?.groupOrAffil || rec.groupOrAffil,
      followersCount: rec.followers ?? dirMatch?.followers ?? cnMatch?.followersCount,
      followersLabel:
        rec.followersLabel ||
        (typeof rec.followers === 'number' && rec.followers > 0
          ? `${formatCompactCount(rec.followers)} Fan`
          : cnMatch?.followersLabel ||
            (dirMatch ? `${formatCompactCount(dirMatch.followers)} Fan` : undefined)),
      note: rec.note || dirMatch?.vibe,
      verified: rec.verified ?? dirMatch?.verified ?? true,
    });
  };

  const buildAliasesForKey = (name: string, key: string): string[] => {
    const { baseName, aliases } = splitNameAndParentheticalAliases(name);
    const dirMatch = directoryByKey.get(key);
    const cnMatch = KNOWN_CHINESE_ARTIST_BY_KEY.get(key);
    return Array.from(
      new Set(
        [
          name,
          baseName,
          ...aliases,
          ...(cnMatch?.aliases || []),
          ...(dirMatch ? [dirMatch.name] : []),
        ]
          .map((s) => String(s || '').trim())
          .filter((s) => s.length >= 2),
      ),
    );
  };

  const isPollutedQuenBietOrHiddenThreadRecord = (
    r: MvuRelationItem,
    key: string,
  ): boolean => {
    const hasAff = typeof r.affinity === 'number' && Number.isFinite(r.affinity);
    const attTrim = String(r.attitude || '').trim();
    const isCloseBond =
      familyKeys.has(key) ||
      CLOSE_PERSONAL_BOND_ATTITUDE_RE.test(
        `${r.kind || ''} ${attTrim} ${r.statusNote || ''}`,
      );
    const note = String(r.statusNote || '').trim();
    const allFields = `${r.name || ''} ${r.kind || ''} ${r.faction || ''} ${r.realm || ''} ${r.location || ''} ${attTrim} ${note}`;

    const hasHiddenMarker = HIDDEN_THREAD_OR_SYSTEM_TEXT_RE.test(allFields);
    const matchedHiddenNote =
      note.length >= 18 && noteMatchesCorpusSlice(note, hiddenThreadBlocks, 18);
    const matchedMainProseSlice =
      note.length >= 24 &&
      noteMatchesCorpusSlice(note, mainProseParagraphs, 24);

    // Check if character ONLY appeared inside `[Sổ tuyến ẩn]` / `<wave_parallel>` in available turns
    let appearsOnlyInHiddenThread = false;
    if (turns.length > 0 && !familyKeys.has(key)) {
      const targetAliases = buildAliasesForKey(r.name, key);
      const mentionedInHidden = hiddenThreadBlocks.some((b) =>
        paragraphMentionsTargetName(b, targetAliases),
      );
      if (mentionedInHidden) {
        const mentionedInMain = mainProseParagraphs.some((p) =>
          paragraphMentionsTargetName(p, targetAliases),
        );
        if (!mentionedInMain) {
          appearsOnlyInHiddenThread = true;
        }
      }
    }

    if (appearsOnlyInHiddenThread && (!hasAff || Math.abs(r.affinity!) < 40 || !isCloseBond)) {
      return true;
    }

    // Any non-close card whose text/note comes from `[Sổ tuyến ẩn]` or hidden-thread tags must be purged regardless of score
    if (!isCloseBond && (hasHiddenMarker || matchedHiddenNote)) {
      return true;
    }

    // Any un-scored (or zero-affinity) "Quen biết" / empty-attitude card created from raw prose/hidden-thread/directory scraping
    if ((!hasAff || r.affinity === 0) && QUEN_BIET_ONLY_ATTITUDE_RE.test(attTrim)) {
      if (
        hasHiddenMarker ||
        matchedHiddenNote ||
        matchedMainProseSlice ||
        SCRAPED_BOILERPLATE_NOTE_RE.test(note) ||
        looksLikeRawProseSlice(note) ||
        !note
      ) {
        return true;
      }
      const isCatalogCeleb =
        directoryByKey.has(key) ||
        KNOWN_CHINESE_ARTIST_BY_KEY.has(key) ||
        chartArtistKeys.has(key);
      if (isCatalogCeleb) {
        return true;
      }
    }

    return false;
  };

  // 1) Process ONLY official `<mvu_state>` relations (`snapshot.relations`)
  for (const r of snapshot?.relations || []) {
    if (!r || r.isDeceased || !r.name) continue;
    if (isInvalidShowbizFriendOrMemoryNoiseRecord(r)) continue;
    const key = normalizeShowbizPersonKey(r.name);
    if (!key || mcKeys.has(key) || deletedRelKeys.has(key)) continue;

    const combinedMeta = `${r.name} ${r.kind || ''} ${r.attitude || ''} ${r.statusNote || ''}`;
    if (FAN_ACCOUNT_RE.test(combinedMeta)) {
      fanContacts.push({
        name: r.name,
        handle: r.faction,
        role: r.kind || 'Cộng đồng Fan',
        followersLabel: r.realm,
        note: r.statusNote,
      });
      continue;
    }

    const isCatalogCeleb =
      directoryByKey.has(key) ||
      KNOWN_CHINESE_ARTIST_BY_KEY.has(key) ||
      chartArtistKeys.has(key);

    if (isUnacquaintedChartNoiseRecord(r)) {
      routeChartStrangerToStars({
        name: r.name,
        handle: r.faction,
        kind: r.kind,
        groupOrAffil: r.faction,
        followersLabel: r.realm,
        note: EXPLICIT_CHART_STRANGER_TEXT_RE.test(r.statusNote || '')
          ? undefined
          : r.statusNote,
      });
      continue;
    }

    if (isPollutedQuenBietOrHiddenThreadRecord(r, key)) {
      if (isCatalogCeleb) {
        routeChartStrangerToStars({
          name: r.name,
          handle: r.faction,
          kind: r.kind,
          groupOrAffil: r.faction,
          followersLabel: r.realm,
        });
      }
      continue;
    }

    const cleanedRel = cleanChartStrangerFieldsOnRealFriend(r);
    const safeStatusNote = sanitizeShowbizFriendStatusNote(
      cleanedRel,
      hiddenThreadBlocks,
      mainProseParagraphs,
    );
    const safeAttitude =
      cleanedRel.attitude && cleanedRel.attitude !== 'Quen biết'
        ? cleanedRel.attitude
        : typeof cleanedRel.affinity === 'number'
          ? deriveShowbizAttitudeFromAffinity(cleanedRel.affinity)
          : cleanedRel.attitude || 'Bạn bè';

    const finalizedRel: MvuRelationItem = {
      ...cleanedRel,
      attitude: safeAttitude,
      statusNote: safeStatusNote,
    };

    const existing = friendMap.get(key);
    if (!existing) {
      friendMap.set(key, finalizedRel);
      friendScoreMeta.set(key, {
        inCurrentSnapshot: true,
        hasProfileOrDm: typeof finalizedRel.affinity === 'number',
        inFamily: familyKeys.has(key),
      });
    } else {
      friendMap.set(key, {
        ...existing,
        ...finalizedRel,
        affinity:
          typeof finalizedRel.affinity === 'number'
            ? finalizedRel.affinity
            : existing.affinity,
        statusNote:
          finalizedRel.statusNote || existing.statusNote,
      });
    }
  }

  // 2) Process showbizPhone.contacts strictly for separating Fan vs unacquainted chart stars (never leaking strangers into friendMap!)
  for (const c of showbizPhone?.contacts || []) {
    const key = normalizeShowbizPersonKey(c.name);
    if (!key || mcKeys.has(key)) continue;
    const isFan =
      c.contactChannel === 'fan' ||
      (c.contactChannel === 'page' &&
        FAN_ACCOUNT_RE.test(`${c.name} ${c.role || ''} ${c.bio || ''}`)) ||
      FAN_ACCOUNT_RE.test(`${c.name} ${c.role || ''} ${c.relation || ''}`);
    if (isFan) {
      fanContacts.push({
        name: c.name,
        handle: c.handle,
        role: c.role || 'Fan / Fanpage',
        followersLabel:
          typeof c.followers === 'number' && c.followers > 0
            ? `${formatCompactCount(c.followers)} Fan`
            : undefined,
        note: c.bio || c.memoryNotes?.[0],
      });
      continue;
    }

    if (
      !friendMap.has(key) &&
      !isInvalidShowbizFriendOrMemoryNoiseRecord(c)
    ) {
      routeChartStrangerToStars({
        id: c.id,
        name: c.name,
        handle: c.handle,
        role: c.role,
        followers: c.followers,
        note: EXPLICIT_CHART_STRANGER_TEXT_RE.test(c.bio || '') ? undefined : c.bio,
        verified: c.verified,
      });
    }
  }

  // Sort Bạn Bè cleanly: family/lover -> current snapshot -> close friends/colleagues -> affinity
  const friends = Array.from(friendMap.entries())
    .sort(([keyA, relA], [keyB, relB]) => {
      const scoreA = getShowbizFriendPriorityScore(
        relA,
        friendScoreMeta.get(keyA) || {
          inCurrentSnapshot: true,
          hasProfileOrDm: false,
          inFamily: false,
        },
      );
      const scoreB = getShowbizFriendPriorityScore(
        relB,
        friendScoreMeta.get(keyB) || {
          inCurrentSnapshot: true,
          hasProfileOrDm: false,
          inFamily: false,
        },
      );
      if (scoreB !== scoreA) return scoreB - scoreA;
      return relA.name.localeCompare(relB.name, 'vi');
    })
    .map(([, rel]) => rel);

  // 3) Sync BXH & Sao Regional Stars from ALL sources (preserving dual-presence for interacted Chinese/global artists!)
  // 3a. Existing snapshot.showbiz.regionalStars (re-classified cleanly)
  for (const st of sb.regionalStars || []) {
    if (st?.name) upsertStar(st);
  }
  // 3b. Curated directory (includes 25+ Chinese stars + US-UK, Korea, Japan, V-Pop)
  for (const dir of SHOWBIZ_NPC_DIRECTORY) {
    upsertStar({
      id: dir.id,
      name: dir.name,
      handle: dir.handle,
      region: classifyShowbizStarRegion(
        dir.countryLabel,
        dir.market,
        dir.role,
        dir.groupOrAffil,
        dir.name,
        dir.vibe,
      ),
      countryLabel: dir.countryLabel,
      role: dir.role,
      groupOrAffil: dir.groupOrAffil,
      followersCount: dir.followers,
      followersLabel: `${formatCompactCount(dir.followers)} Fan`,
      note: dir.vibe,
      verified: dir.verified,
    });
  }
  // 3c. Chinese/regional stars detected in non-hidden main story prose (for BXH & Sao ONLY)
  for (const proseKey of proseDiscoveredStarKeys) {
    if (starMap.has(proseKey)) continue;
    const cnMatch = KNOWN_CHINESE_ARTIST_BY_KEY.get(proseKey);
    if (cnMatch) {
      upsertStar({
        name: cnMatch.name,
        handle: cnMatch.handle,
        region: 'china',
        countryLabel: cnMatch.countryLabel,
        role: cnMatch.role,
        groupOrAffil: cnMatch.groupOrAffil,
        followersCount: cnMatch.followersCount,
        followersLabel: cnMatch.followersLabel,
        verified: true,
      });
    }
  }
  // 3d. Interacted Friends / Company Artists who ARE celebrities/artists (dual-presence!)
  for (const fr of friends) {
    const key = normalizeShowbizPersonKey(fr.name);
    if (!key || mcKeys.has(key)) continue;
    const metaText = `${fr.kind || ''} ${fr.faction || ''} ${fr.realm || ''} ${fr.location || ''} ${fr.statusNote || ''}`;
    const isKnownArtist =
      EXTRA_CHINESE_ARTIST_KEYS.has(key) ||
      directoryByKey.has(key) ||
      Boolean(lookupKnownCelebrityProfile(fr.name));
    const hasArtistRole =
      SHOWBIZ_CELEB_OR_KOL_ROLE_RE.test(metaText) &&
      !PRIVATE_FAMILY_ONLY_ROLE_RE.test((fr.kind || '').trim());
    if (!isKnownArtist && !hasArtistRole) continue;
    const cnMatch = KNOWN_CHINESE_ARTIST_BY_KEY.get(key);
    const dirMatch = directoryByKey.get(key);
    const region = classifyShowbizStarRegion(
      cnMatch?.countryLabel || dirMatch?.countryLabel || fr.location,
      dirMatch?.market,
      fr.kind || cnMatch?.role || dirMatch?.role,
      fr.faction || cnMatch?.groupOrAffil || dirMatch?.groupOrAffil,
      fr.name,
      fr.statusNote,
    );
    upsertStar({
      id: dirMatch?.id,
      name: fr.name,
      handle:
        fr.faction && fr.faction.startsWith('@')
          ? fr.faction
          : dirMatch?.handle || cnMatch?.handle,
      region,
      countryLabel:
        region === 'china'
          ? cnMatch?.countryLabel || 'Trung Quốc'
          : dirMatch?.countryLabel,
      role: fr.kind || cnMatch?.role || dirMatch?.role || 'Nghệ sĩ nổi tiếng',
      groupOrAffil:
        fr.faction && !fr.faction.startsWith('@')
          ? fr.faction
          : cnMatch?.groupOrAffil || dirMatch?.groupOrAffil,
      followersCount: cnMatch?.followersCount ?? dirMatch?.followers,
      followersLabel:
        fr.realm && /\b(?:fan|follower|m|k)\b/i.test(fr.realm)
          ? fr.realm
          : cnMatch?.followersLabel ||
            (dirMatch ? `${formatCompactCount(dirMatch.followers)} Fan` : undefined),
      note: fr.statusNote || dirMatch?.vibe,
      verified: true,
    });
  }
  for (const ca of sb.company?.artists || []) {
    if (!ca?.name) continue;
    const region = classifyShowbizStarRegion(
      undefined,
      undefined,
      ca.role,
      sb.company?.name,
      ca.name,
      ca.note,
    );
    upsertStar({
      name: ca.name,
      region,
      role: ca.role || 'Nghệ sĩ công ty',
      groupOrAffil: sb.company?.name,
      tier: ca.tier,
      note: ca.note,
      verified: true,
    });
  }
  // 3e. Economy charts (Billboard / MelOn / Regional) & sb.charts
  for (const ch of sb.charts || []) {
    if (!ch?.artist || ch.isMcTrack) continue;
    const primaryArtist = ch.artist.split(/\s*(?:&|feat\.?|ft\.?|x|,)\s*/i)[0]?.trim();
    if (!primaryArtist || mcKeys.has(normalizeShowbizPersonKey(primaryArtist))) continue;
    const reg = classifyShowbizStarRegion(
      ch.chart === 'melon' ? 'Hàn Quốc' : undefined,
      undefined,
      ch.chartLabel,
      undefined,
      primaryArtist,
    );
    upsertStar({
      name: primaryArtist,
      region: reg,
      role: ch.chartLabel ? `Nghệ sĩ ${ch.chartLabel}` : 'Nghệ sĩ BXH',
      followersLabel: ch.metric,
      verified: true,
    });
  }
  for (const bb of showbizPhone?.economy?.billboard || []) {
    if (!bb?.artist || bb.isMcTrack) continue;
    const primaryArtist = bb.artist.split(/\s*(?:&|feat\.?|ft\.?|x|,)\s*/i)[0]?.trim();
    if (!primaryArtist || mcKeys.has(normalizeShowbizPersonKey(primaryArtist))) continue;
    upsertStar({
      name: primaryArtist,
      region: classifyShowbizStarRegion(undefined, undefined, 'Billboard Hot 100', undefined, primaryArtist),
      role: `Nghệ sĩ Billboard #${bb.rank}`,
      verified: true,
    });
  }
  for (const ml of showbizPhone?.economy?.melon || []) {
    if (!ml?.artist || ml.isMcTrack) continue;
    const primaryArtist = ml.artist.split(/\s*(?:&|feat\.?|ft\.?|x|,)\s*/i)[0]?.trim();
    if (!primaryArtist || mcKeys.has(normalizeShowbizPersonKey(primaryArtist))) continue;
    upsertStar({
      name: primaryArtist,
      region: classifyShowbizStarRegion('Hàn Quốc', undefined, 'MelOn Top 100', undefined, primaryArtist),
      role: `Nghệ sĩ MelOn #${ml.rank}`,
      verified: true,
    });
  }

  const regionalStars = Array.from(starMap.values()).sort((a, b) => {
    const fcA = a.followersCount || 0;
    const fcB = b.followersCount || 0;
    if (fcB !== fcA) return fcB - fcA;
    return a.name.localeCompare(b.name, 'vi');
  });

  return {
    friends,
    fanContacts,
    regionalStars,
  };
}

/**
 * Cleans Billboard/chart strangers & legacy prose-scraped/hidden-thread "Quen biết" cards out of
 * `snapshot.relations`, leaving ONLY genuine `<mvu_state>` relations with concise summaries,
 * and syncs `showbiz.regionalStars` persistently on MvuSnapshot.
 */
export function sanitizeAndSyncShowbizMvuSnapshot(
  input: ShowbizStorySyncInput,
): { snapshot: MvuSnapshot | null; changed: boolean } {
  const { snapshot } = input;
  if (!snapshot) return { snapshot: null, changed: false };

  const collected = collectCleanShowbizRelationsAndStars(input);

  // Merge existing deceased relations back after active cleaned friends (also strip junk/memory-scan records)
  const deceasedRels = (snapshot.relations || []).filter(
    (r) => Boolean(r?.isDeceased) && !isInvalidShowbizFriendOrMemoryNoiseRecord(r),
  );
  const nextRelations: MvuRelationItem[] = [...collected.friends, ...deceasedRels];

  const prevRels = snapshot.relations || [];
  const relsChanged =
    prevRels.length !== nextRelations.length ||
    prevRels.some((r, idx) => {
      const n = nextRelations[idx];
      return (
        !n ||
        r.name !== n.name ||
        (r.kind || '') !== (n.kind || '') ||
        (r.faction || '') !== (n.faction || '') ||
        (r.realm || '') !== (n.realm || '') ||
        (r.location || '') !== (n.location || '') ||
        (r.attitude || '') !== (n.attitude || '') ||
        (r.affinity ?? null) !== (n.affinity ?? null) ||
        (r.statusNote || '') !== (n.statusNote || '')
      );
    });

  // Persist curated regional stars (keep all China/interacted/story stars plus global top stars up to 140)
  const prevStars = snapshot.showbiz?.regionalStars || [];
  const nextStars = collected.regionalStars.slice(0, 140);
  const starsChanged =
    prevStars.length !== nextStars.length ||
    prevStars.some((s, idx) => {
      const n = nextStars[idx];
      return !n || s.name !== n.name || s.region !== n.region;
    });

  if (!relsChanged && !starsChanged) {
    return { snapshot, changed: false };
  }

  return {
    snapshot: {
      ...snapshot,
      relations: nextRelations,
      showbiz: {
        ...(snapshot.showbiz || {}),
        regionalStars: nextStars,
      },
    },
    changed: true,
  };
}

/**
 * Unifies live `<mvu_state>` Showbiz data, persisted `appState.showbizPhone` data (100% backward compatible),
 * player profile defaults, strict junk-free Lookbook / Wabyss 01 grouping, and clean separation of
 * Bạn Bè, BXH & Sao, and Fan.
 */
export function resolveShowbizDossier(options: {
  snapshot: MvuSnapshot | null;
  mcName: string;
  player?: PlayerInfo;
  showbizPhone?: ShowbizPhoneState;
  turns: Turn[];
  storyDateLabel?: string;
  portraits?: CharacterPortrait[];
  companionNpcs?: CompanionNpc[];
  characterStates?: CharacterStateSnapshot[];
  memoryEntries?: MemoryEntry[];
}): ResolvedShowbizDossier {
  const {
    snapshot,
    mcName,
    player,
    showbizPhone,
    turns,
    storyDateLabel,
    portraits = [],
    companionNpcs = [],
    characterStates = [],
    memoryEntries = [],
  } = options;
  const sb: MvuShowbizMeta = snapshot?.showbiz || {};
  const eco = showbizPhone?.economy;
  const stats = showbizPhone?.creatorStats;

  // 1. Fans & Star Tier
  const totalFansFromPhone =
    (stats?.instaFollowers || 0) +
    (stats?.youtubeSubscribers || 0) +
    (stats?.spotifyMonthlyListeners || 0);
  const peakFansFromPhone = Math.max(
    stats?.instaFollowers || 0,
    stats?.youtubeSubscribers || 0,
    stats?.spotifyMonthlyListeners || 0,
  );
  const fansLabel =
    sb.fansLabel ||
    sb.fandom?.totalFansLabel ||
    (peakFansFromPhone > 0
      ? `${formatCompactCount(peakFansFromPhone)} Fan`
      : snapshot?.vitals?.reputation || 'Chưa ghi nhận');

  const starTier =
    sb.starTier ||
    snapshot?.destiny?.realm ||
    (totalFansFromPhone > 0
      ? deriveStarTierFromFans(totalFansFromPhone)
      : 'Tân binh');

  // 2. Cash & Net Worth
  const personalCash =
    typeof eco?.personalBalanceUsd === 'number'
      ? eco.personalBalanceUsd
      : typeof player?.assets?.cashUsd === 'number'
        ? player.assets.cashUsd
        : undefined;
  const companyCash =
    typeof eco?.companyBalanceUsd === 'number' ? eco.companyBalanceUsd : 0;

  const realEstateSum = (eco?.realEstate || player?.assets?.realEstate || []).reduce(
    (sum, r) => sum + (r.estimatedValueUsd || 0),
    0,
  );
  const garageSum = (eco?.garage || player?.assets?.garage || []).reduce(
    (sum, g) => sum + (g.estimatedValueUsd || 0),
    0,
  );
  const equipSum = (
    eco?.equipmentCatalog ||
    player?.assets?.equipmentCatalog ||
    []
  ).reduce((sum, e) => sum + (e.estimatedValueUsd || 0), 0);
  const holdingsSum = (eco?.holdings || []).reduce((sum, h) => {
    const asset = eco?.marketAssets?.find((a) => a.id === h.assetId);
    const price = asset?.priceUsd ?? h.avgCostUsd;
    return sum + h.quantity * price;
  }, 0);
  const venturesSum = (eco?.ventures || []).reduce(
    (sum, v) => sum + (v.valuationUsd || v.investedUsd || 0),
    0,
  );
  const wardrobeSum = (eco?.wardrobe || []).reduce(
    (sum, w) => sum + (w.priceUsd || 0),
    0,
  );
  const computedNetWorth =
    (personalCash || 0) +
    companyCash +
    realEstateSum +
    garageSum +
    equipSum +
    holdingsSum +
    venturesSum +
    wardrobeSum;

  const cashLabel =
    sb.cashLabel ||
    snapshot?.vitals?.currency ||
    (personalCash !== undefined ? formatCompactUsd(personalCash) : 'Chưa cập nhật');

  const netWorthLabel =
    sb.netWorthLabel ||
    (player?.assets?.netWorthUsd
      ? formatCompactUsd(player.assets.netWorthUsd)
      : computedNetWorth > 0
        ? formatCompactUsd(computedNetWorth)
        : cashLabel);

  // 3. Stage name & roles
  const stageName =
    sb.stageName ||
    showbizPhone?.customDisplayName ||
    snapshot?.destiny?.title ||
    snapshot?.destiny?.name ||
    mcName ||
    'Nghệ sĩ';
  const realName = snapshot?.destiny?.name || mcName || stageName;

  const parsedRolesFromPlayer = (player?.role || '')
    .split(/[,/·•|]+/)
    .map((r) => r.trim())
    .filter(Boolean);
  const roles =
    sb.roles && sb.roles.length > 0
      ? sb.roles
      : parsedRolesFromPlayer.length > 0
        ? parsedRolesFromPlayer.slice(0, 5)
        : ['Nghệ sĩ'];

  // 4. Vitals / 3 modern progress bars
  const hp: MvuVitalStat = snapshot?.vitals?.hp || {
    current: 100,
    max: 100,
    label: snapshot?.vitals?.condition || 'Sung mãn',
  };
  const inspiration: MvuVitalStat = sb.inspiration ||
    snapshot?.vitals?.qi || {
      current: 88,
      max: 100,
      label: 'Cảm hứng dồi dào',
    };
  const heat: MvuVitalStat = sb.heat || {
    current: peakFansFromPhone >= 5_000_000 ? 84 : peakFansFromPhone >= 500_000 ? 64 : 42,
    max: 100,
    label: 'Ổn định',
  };

  // 5. Skills (Career Tab)
  const skills: MvuShowbizSkill[] =
    sb.skills && sb.skills.length > 0
      ? sb.skills
      : (snapshot?.techniques || []).map((t) => ({
          name: t.name,
          level: t.mastery || t.quality || 'Thành thạo',
          score:
            t.layerCurrent && t.layerMax
              ? Math.min(100, Math.round((t.layerCurrent / t.layerMax) * 100))
              : undefined,
          note: t.description,
        }));

  // 6. Releases & Charts
  const releaseMap = new Map<string, MvuShowbizRelease>();
  for (const r of sb.releases || []) {
    const key = normalizeLookbookKey(r.title);
    if (key) releaseMap.set(key, r);
  }
  for (const rel of showbizPhone?.musicReleases || []) {
    const key = normalizeLookbookKey(rel.title);
    if (!key || releaseMap.has(key)) continue;
    const bbHit = eco?.billboard?.find(
      (b) => normalizeLookbookKey(b.title) === key && b.isMcTrack,
    );
    const mlHit = eco?.melon?.find(
      (m) => normalizeLookbookKey(m.title) === key && m.isMcTrack,
    );
    const rankParts: string[] = [];
    if (bbHit) rankParts.push(`Billboard #${bbHit.rank}`);
    if (mlHit) rankParts.push(`MelOn #${mlHit.rank}`);
    releaseMap.set(key, {
      title: rel.title,
      kind: rel.releaseType?.toUpperCase() || 'SINGLE',
      chartRank: rankParts.join(' · ') || undefined,
      streams:
        typeof rel.spotifyStreams === 'number' && rel.spotifyStreams > 0
          ? `${formatCompactCount(rel.spotifyStreams)} streams`
          : undefined,
      note: rel.description || rel.genre,
    });
  }
  const releases = Array.from(releaseMap.values());

  // 7. Contracts & Agency
  const agency =
    sb.agency ||
    snapshot?.destiny?.faction ||
    eco?.managerProfile?.agencyName ||
    'Nghệ sĩ Độc lập';

  const contractMap = new Map<string, MvuShowbizContract>();
  for (const c of sb.contracts || []) {
    const key = normalizeLookbookKey(`${c.title} ${c.partner || ''}`);
    if (key) contractMap.set(key, c);
  }
  for (const c of eco?.contracts || []) {
    if (c.status === 'declined' || c.status === 'cancelled') continue;
    const key = normalizeLookbookKey(`${c.roleTitle} ${c.partnerName}`);
    if (!key || contractMap.has(key)) continue;
    contractMap.set(key, {
      title: c.roleTitle || c.categoryLabel,
      partner: c.partnerName,
      kind: c.categoryLabel,
      value: c.totalValueUsd ? formatCompactUsd(c.totalValueUsd) : undefined,
      status:
        c.status === 'active'
          ? 'Đang hiệu lực'
          : c.status === 'completed'
            ? 'Hoàn tất'
            : c.status === 'negotiating'
              ? 'Đang đàm phán'
              : 'Lời mời mới',
      note: c.termsSummary,
    });
  }
  const contracts = Array.from(contractMap.values());

  // 8. Company & Fashion Brand + Strictly Sanitized Lookbook + Wabyss 01 Grouping
  const company: MvuShowbizCompany = {
    name:
      sb.company?.name ||
      (eco?.companyFounded ? eco.companyName : undefined) ||
      snapshot?.destiny?.guild,
    level:
      sb.company?.level ||
      (eco?.companyFounded
        ? eco.companyTicker
          ? `Niêm yết · $${eco.companyTicker}`
          : 'Đang vận hành'
        : undefined),
    capital:
      sb.company?.capital ||
      (companyCash > 0 ? formatCompactUsd(companyCash) : undefined),
    revenue: sb.company?.revenue,
    artists: sb.company?.artists || [],
    projects:
      sb.company?.projects && sb.company.projects.length > 0
        ? sb.company.projects
        : (eco?.ventures || [])
            .filter((v) => v.category !== 'fashion_brand')
            .map((v) => ({
              title: v.name,
              kind: v.category,
              status: v.status === 'active' ? 'Đang vận hành' : v.status,
              budget: formatCompactUsd(v.investedUsd),
              note: v.lastStoryImpact || v.aiProjectionNote,
            })),
  };

  const fashionVentures = (eco?.ventures || []).filter(
    (v) => v.category === 'fashion_brand',
  );
  const lookbookMap = new Map<string, MvuShowbizLookbookItem>();

  // Priority 1: Explicit <mvu_state> lookbook items (strictly sanitized against junk)
  for (const item of sanitizeShowbizLookbookItems(sb.fashionBrand?.lookbook)) {
    const key = normalizeLookbookKey(item.name);
    if (!key) continue;
    lookbookMap.set(key, item);
  }
  // Priority 2: Persisted fashion venture items from showbizPhone (also sanitized)
  for (const fv of fashionVentures) {
    for (const item of fv.items || []) {
      const candidate: MvuShowbizLookbookItem = {
        id: item.id,
        name: item.name,
        category:
          item.subStyle ||
          (item.productType === 'shoes' ? 'Sneaker' : 'Streetwear'),
        colorway: item.colorPattern,
        materials: item.material,
        description:
          item.conceptNote ||
          item.structureOrLinkedPair ||
          `${item.styleVibe || 'Thiết kế độc quyền'} · Giá bán ${formatCompactUsd(item.unitPriceUsd)}`,
        collection: fv.name,
        price: formatCompactUsd(item.unitPriceUsd),
        status:
          item.batchQty > 0 && Math.round((item.soldQty / item.batchQty) * 100) >= 98
            ? 'Sold-out'
            : item.releaseStatus === 'released'
              ? `Đã bán ${item.batchQty > 0 ? Math.round((item.soldQty / item.batchQty) * 100) : 0}%`
              : 'Chờ ra mắt',
        imageRef: item.thumbData || item.imageData,
      };
      if (!isValidShowbizLookbookItem(candidate)) continue;
      const key = normalizeLookbookKey(candidate.name);
      if (!key || lookbookMap.has(key)) continue;
      lookbookMap.set(key, candidate);
    }
  }
  // Priority 3: Strict auto-capture from story turns (only named designs)
  const autoLookbook = autoCaptureShowbizLookbookFromTurns(turns);
  for (const item of autoLookbook) {
    const key = normalizeLookbookKey(item.name);
    if (!key || lookbookMap.has(key)) continue;
    lookbookMap.set(key, item);
  }

  const totalFashionRev = fashionVentures.reduce(
    (sum, v) => sum + (v.totalRevenueUsd || 0),
    0,
  );
  const fashionUnitsBatch = fashionVentures.reduce(
    (sum, v) =>
      sum + (v.items || []).reduce((s, it) => s + (it.batchQty || 0), 0),
    0,
  );
  const fashionUnitsSold = fashionVentures.reduce(
    (sum, v) =>
      sum + (v.items || []).reduce((s, it) => s + (it.soldQty || 0), 0),
    0,
  );

  const resolvedBrandName =
    sb.fashionBrand?.name ||
    fashionVentures[0]?.fashionHouseName ||
    fashionVentures[0]?.name;

  const allCleanLookbook = Array.from(lookbookMap.values());
  const hasWabyssContext =
    /wabyss/i.test(resolvedBrandName || '') ||
    allCleanLookbook.some(
      (it) => /wabyss/i.test(it.name) || /wabyss/i.test(it.collection || '') || /wabyss\s*0?1/i.test(it.description || ''),
    );

  const wabyss01Lookbook: MvuShowbizLookbookItem[] = [];
  const otherLookbook: MvuShowbizLookbookItem[] = [];
  for (const item of allCleanLookbook) {
    if (isWabyss01LookbookItem(item, resolvedBrandName, hasWabyssContext)) {
      wabyss01Lookbook.push(item);
    } else {
      otherLookbook.push(item);
    }
  }

  const fashionBrand: MvuShowbizBrand & { lookbook: MvuShowbizLookbookItem[] } = {
    name: resolvedBrandName,
    style:
      sb.fashionBrand?.style ||
      fashionVentures[0]?.dropConceptNote ||
      (allCleanLookbook.length > 0 ? 'Streetwear · Luxury Atelier' : undefined),
    revenue:
      sb.fashionBrand?.revenue ||
      (totalFashionRev > 0 ? formatCompactUsd(totalFashionRev) : undefined),
    soldOutRate:
      sb.fashionBrand?.soldOutRate ||
      (fashionUnitsBatch > 0
        ? `${Math.min(100, Math.round((fashionUnitsSold / fashionUnitsBatch) * 100))}%`
        : undefined),
    lookbook: allCleanLookbook,
  };

  // 9. Assets (4 categories)
  const assetMap = new Map<string, MvuShowbizAssetItem>();
  for (const a of sb.assets || []) {
    const key = normalizeLookbookKey(`${a.category}:${a.name}`);
    if (key) assetMap.set(key, a);
  }
  for (const re of eco?.realEstate || player?.assets?.realEstate || []) {
    const key = normalizeLookbookKey(`real_estate:${re.name}`);
    if (!assetMap.has(key)) {
      assetMap.set(key, {
        name: re.name,
        category: 'real_estate',
        valuation: formatCompactUsd(re.estimatedValueUsd),
        location: re.location || [re.city, re.country].filter(Boolean).join(', '),
        note: re.note,
      });
    }
  }
  for (const car of eco?.garage || player?.assets?.garage || []) {
    const key = normalizeLookbookKey(`vehicles:${car.name}`);
    if (!assetMap.has(key)) {
      assetMap.set(key, {
        name: car.name,
        category: 'vehicles',
        valuation: formatCompactUsd(car.estimatedValueUsd),
        location: [car.brand, car.color].filter(Boolean).join(' · '),
        note: car.note,
      });
    }
  }
  for (const h of eco?.holdings || []) {
    if (h.quantity <= 0) continue;
    const mkt = eco?.marketAssets?.find((a) => a.id === h.assetId);
    const val = h.quantity * (mkt?.priceUsd ?? h.avgCostUsd);
    const title = mkt ? `${mkt.name} (${mkt.symbol})` : h.symbol;
    const key = normalizeLookbookKey(`equity:${title}`);
    if (!assetMap.has(key)) {
      assetMap.set(key, {
        name: title,
        category: 'equity',
        valuation: formatCompactUsd(val),
        location: `${h.quantity.toLocaleString('en-US')} cp`,
        note: mkt?.sector,
      });
    }
  }
  for (const w of eco?.wardrobe || []) {
    if (w.priceUsd < 1000) continue;
    const key = normalizeLookbookKey(`luxury:${w.name}`);
    if (!assetMap.has(key)) {
      assetMap.set(key, {
        name: w.name,
        category: 'luxury',
        valuation: formatCompactUsd(w.priceUsd),
        location: w.brandName,
        note: [w.categoryLabel, w.material, w.colorPattern].filter(Boolean).join(' · '),
      });
    }
  }
  for (const inv of snapshot?.inventory || []) {
    const catLower = `${inv.category || ''} ${inv.name}`.toLowerCase();
    let mapped: MvuShowbizAssetItem['category'] | null = null;
    if (/(?:bất\s*động\s*sản|biệt\s*thự|penthouse|căn\s*hộ|trụ\s*sở|villa|studio)/i.test(catLower)) {
      mapped = 'real_estate';
    } else if (/(?:siêu\s*xe|xe\s*sang|du\s*thuyền|chuyên\s*cơ|porsche|ferrari|lamborghini|rolls|maybach|g63|mercedes|bmw|jet|yacht)/i.test(catLower)) {
      mapped = 'vehicles';
    } else if (/(?:cổ\s*phần|cổ\s*phiếu|quỹ\s*đầu\s*tư|chứng\s*khoán|bản\s*quyền)/i.test(catLower)) {
      mapped = 'equity';
    } else if (/(?:đồng\s*hồ|rolex|patek|audemars|richard\s*mille|hermes|birkin|chanel|dior|lv|louis\s*vuitton|trang\s*sức|kim\s*cương|xa\s*xỉ)/i.test(catLower)) {
      mapped = 'luxury';
    }
    if (!mapped) continue;
    const key = normalizeLookbookKey(`${mapped}:${inv.name}`);
    if (!assetMap.has(key)) {
      assetMap.set(key, {
        name: inv.name,
        category: mapped,
        valuation: inv.quantity && inv.quantity !== '1' ? inv.quantity : undefined,
        note: inv.effect,
      });
    }
  }
  const assets = Array.from(assetMap.values());

  // 10. Family
  const family: MvuShowbizFamily = {
    maritalStatus: sb.family?.maritalStatus || 'Độc thân',
    spouse: sb.family?.spouse || null,
    children: sb.family?.children || [],
    relatives: sb.family?.relatives || [],
  };

  // 11. Clean Bạn Bè + Fan + BXH & Sao Stars (strictly separated; interacted Chinese stars keep dual presence!)
  const collectedRelationsAndStars = collectCleanShowbizRelationsAndStars({
    snapshot,
    mcName,
    player,
    showbizPhone,
    turns,
    portraits,
    companionNpcs,
    characterStates,
    memoryEntries,
  });
  const friends = collectedRelationsAndStars.friends;
  const fanContacts = collectedRelationsAndStars.fanContacts;

  // 12. Charts (Billboard / MelOn / Regional) for Tab `BXH & Sao`
  const chartMap = new Map<string, MvuShowbizChartEntry>();
  const pushChart = (entry: MvuShowbizChartEntry) => {
    const k = `${entry.chart}:${entry.rank}:${normalizeLookbookKey(entry.title)}`;
    if (!chartMap.has(k)) chartMap.set(k, entry);
  };
  for (const ch of sb.charts || []) {
    pushChart(ch);
  }
  for (const b of eco?.billboard || []) {
    pushChart({
      rank: b.rank,
      title: b.title,
      artist: b.artist,
      chart: 'billboard',
      chartLabel: 'Billboard Hot 100',
      metric:
        b.streamsLabel ||
        (typeof b.dailyStreams === 'number' && b.dailyStreams > 0
          ? `${formatCompactCount(b.dailyStreams)}/ngày`
          : undefined),
      isMcTrack: b.isMcTrack,
      movement:
        typeof b.prevRank === 'number' && b.prevRank > 0
          ? b.prevRank > b.rank
            ? `▲${b.prevRank - b.rank}`
            : b.prevRank < b.rank
              ? `▼${b.rank - b.prevRank}`
              : '—'
          : 'NEW',
    });
  }
  for (const m of eco?.melon || []) {
    pushChart({
      rank: m.rank,
      title: m.title,
      artist: m.artist,
      chart: 'melon',
      chartLabel: 'MelOn Top 100',
      metric:
        m.streamsLabel ||
        (typeof m.dailyStreams === 'number' && m.dailyStreams > 0
          ? `${formatCompactCount(m.dailyStreams)}/ngày`
          : undefined),
      isMcTrack: m.isMcTrack,
      movement:
        typeof m.prevRank === 'number' && m.prevRank > 0
          ? m.prevRank > m.rank
            ? `▲${m.prevRank - m.rank}`
            : m.prevRank < m.rank
              ? `▼${m.rank - m.prevRank}`
              : '—'
          : 'NEW',
    });
  }
  // Lift any charted MC releases into BXH if not already listed
  for (const rel of releases) {
    if (!rel.chartRank) continue;
    const bbMatch = /billboard\s*#?(\d+)/i.exec(rel.chartRank);
    if (bbMatch) {
      pushChart({
        rank: Number(bbMatch[1]),
        title: rel.title,
        artist: stageName,
        chart: 'billboard',
        chartLabel: 'Billboard Hot 100',
        metric: rel.streams || rel.sales,
        isMcTrack: true,
      });
    }
    const mlMatch = /melon\s*#?(\d+)/i.exec(rel.chartRank);
    if (mlMatch) {
      pushChart({
        rank: Number(mlMatch[1]),
        title: rel.title,
        artist: stageName,
        chart: 'melon',
        chartLabel: 'MelOn Top 100',
        metric: rel.streams || rel.sales,
        isMcTrack: true,
      });
    }
    if (!bbMatch && !mlMatch) {
      const regMatch = /#(\d+)/.exec(rel.chartRank);
      pushChart({
        rank: regMatch ? Number(regMatch[1]) : 1,
        title: rel.title,
        artist: stageName,
        chart: 'regional',
        chartLabel: rel.chartRank,
        metric: rel.streams || rel.sales,
        isMcTrack: true,
      });
    }
  }
  const charts = Array.from(chartMap.values()).sort(
    (a, b) => a.rank - b.rank,
  );

  // 13. Merge economy chart artists into regionalStars too, alongside full China/story stars
  const starMap = new Map<string, MvuShowbizRegionalStar>();
  for (const st of collectedRelationsAndStars.regionalStars) {
    const k = normalizeShowbizPersonKey(st.name);
    if (k && !starMap.has(k)) starMap.set(k, st);
  }
  for (const ch of charts) {
    if (!ch.artist || ch.isMcTrack) continue;
    const primary = ch.artist.split(/\s*(?:&|feat\.?|ft\.?|x|,)\s*/i)[0]?.trim();
    if (!primary) continue;
    const k = normalizeShowbizPersonKey(primary);
    if (!k || starMap.has(k)) continue;
    const reg = classifyShowbizStarRegion(
      ch.chart === 'melon' ? 'Hàn Quốc' : undefined,
      undefined,
      ch.chartLabel,
      undefined,
      primary,
    );
    starMap.set(k, {
      name: primary,
      region: reg,
      role: ch.chartLabel ? `Nghệ sĩ ${ch.chartLabel}` : 'Nghệ sĩ BXH',
      followersLabel: ch.metric,
      verified: true,
    });
  }
  const regionalStars = Array.from(starMap.values()).sort(
    (a, b) => (b.followersCount || 0) - (a.followersCount || 0),
  );

  // 14. Dedicated Fan / Fandom state
  const platformMap = new Map<string, MvuShowbizFandomPlatform>();
  for (const p of sb.fandom?.platforms || []) {
    const key = normalizeLookbookKey(p.platform);
    if (key) platformMap.set(key, p);
  }
  if (stats?.instaFollowers && !platformMap.has('instagram')) {
    platformMap.set('instagram', {
      platform: 'Instagram',
      countLabel: formatCompactCount(stats.instaFollowers),
      deltaLabel:
        stats.instaDelta && stats.instaDelta !== 0
          ? `${stats.instaDelta > 0 ? '+' : ''}${formatCompactCount(Math.abs(stats.instaDelta))}`
          : undefined,
    });
  }
  if (stats?.youtubeSubscribers && !platformMap.has('youtube')) {
    platformMap.set('youtube', {
      platform: 'YouTube',
      countLabel: `${formatCompactCount(stats.youtubeSubscribers)} Sub`,
      deltaLabel:
        stats.youtubeDelta && stats.youtubeDelta !== 0
          ? `${stats.youtubeDelta > 0 ? '+' : ''}${formatCompactCount(Math.abs(stats.youtubeDelta))}`
          : undefined,
    });
  }
  if (stats?.spotifyMonthlyListeners && !platformMap.has('spotify')) {
    platformMap.set('spotify', {
      platform: 'Spotify',
      countLabel: `${formatCompactCount(stats.spotifyMonthlyListeners)}/tháng`,
    });
  }

  const loyaltyScore =
    typeof sb.fandom?.loyaltyScore === 'number'
      ? Math.max(0, Math.min(100, Math.round(sb.fandom.loyaltyScore)))
      : peakFansFromPhone >= 5_000_000
        ? 90
        : peakFansFromPhone >= 500_000
          ? 82
          : 74;

  const fandom = {
    fandomName: sb.fandom?.fandomName || `${stageName} Fandom`,
    totalFansLabel: sb.fandom?.totalFansLabel || fansLabel,
    loyaltyScore,
    loyaltyLabel:
      sb.fandom?.loyaltyLabel ||
      (loyaltyScore >= 88
        ? 'Trung thành tuyệt đối'
        : loyaltyScore >= 75
          ? 'Gắn kết & tích cực'
          : 'Đang mở rộng'),
    vibeNote:
      sb.fandom?.vibeNote ||
      sb.pressureNote ||
      'Cộng đồng fan luôn theo sát các dự án âm nhạc, thời trang và sự kiện lớn.',
    platforms: Array.from(platformMap.values()),
    campaigns: sb.fandom?.campaigns || [],
    fanContacts,
  };

  // 15. Hot Search
  const hotSearch: MvuShowbizHotSearchItem[] = [];
  const seenHot = new Set<string>();
  for (const h of sb.hotSearch || []) {
    const key = normalizeLookbookKey(h.keyword);
    if (!key || seenHot.has(key)) continue;
    seenHot.add(key);
    hotSearch.push(h);
  }
  if (hotSearch.length === 0) {
    for (const r of snapshot?.rumors || []) {
      const key = normalizeLookbookKey(r.title);
      if (!key || seenHot.has(key)) continue;
      seenHot.add(key);
      hotSearch.push({
        rank: hotSearch.length + 1,
        keyword: r.title.startsWith('#') ? r.title : `#${r.title}`,
        tag: r.status || 'Nóng',
        heatLabel: r.source || 'Mạng xã hội',
        reaction: r.content || r.title,
        sentiment: 'mixed',
      });
    }
  }
  if (hotSearch.length === 0) {
    for (const tp of (showbizPhone?.threadsPosts || []).slice(0, 5)) {
      const kw = tp.targetName ? `#${tp.targetName}` : `#ShowbizHot${hotSearch.length + 1}`;
      const key = normalizeLookbookKey(`${kw} ${tp.content.slice(0, 20)}`);
      if (seenHot.has(key)) continue;
      seenHot.add(key);
      hotSearch.push({
        rank: hotSearch.length + 1,
        keyword: kw,
        tag: tp.triggerKind === 'beef' ? 'Bạo' : 'Nóng',
        heatLabel: `${formatCompactCount(tp.likes) || tp.likes} lượt thích`,
        reaction: tp.content,
        sentiment: tp.triggerKind === 'beef' ? 'controversial' : 'mixed',
      });
    }
  }

  return {
    stageName,
    realName,
    roles,
    starTier,
    storyDate: sb.storyDate || storyDateLabel || 'Lịch trình hiện tại',
    schedule: sb.schedule || snapshot?.objectives?.[0]?.title || '',
    location:
      snapshot?.destiny?.location ||
      showbizPhone?.lastSyncedStoryLocation ||
      'Chưa rõ địa điểm',
    headline:
      sb.headline ||
      snapshot?.destiny?.fortune ||
      `${stageName} — Hồ Sơ Đỉnh Lưu & Đế Chế Giải Trí`,
    cashLabel,
    netWorthLabel,
    fansLabel,
    agency,
    hp,
    inspiration,
    heat,
    pressureNote: sb.pressureNote || snapshot?.destiny?.bodyStatus || '',
    skills,
    releases,
    contracts,
    company,
    fashionBrand,
    wabyss01Lookbook,
    otherLookbook,
    hasWabyssContext,
    assets,
    family,
    friends,
    relations: friends,
    charts,
    regionalStars,
    fandom,
    hotSearch,
  };
}
