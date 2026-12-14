import type {
  ShowbizBankAccountMode,
  ShowbizBankTransaction,
  ShowbizBusinessVenture,
  ShowbizEconomyState,
  ShowbizPublishedShopProduct,
  ShowbizVentureProductItem,
  ShowbizWardrobeItem,
  ShowbizWardrobeSlot,
} from '../types/ark';

export const WARDROBE_SLOT_LABELS: Record<ShowbizWardrobeSlot, string> = {
  clothing: 'Quần áo',
  footwear: 'Giày dép',
  eyewear: 'Kính mắt',
  necklace: 'Dây chuyền',
  watch: 'Đồng hồ',
  jewelry: 'Trang sức',
  accessory: 'Phụ kiện',
};

export const WARDROBE_SLOT_ORDER: ShowbizWardrobeSlot[] = [
  'clothing',
  'footwear',
  'eyewear',
  'necklace',
  'watch',
  'jewelry',
  'accessory',
];

/** Số lượng món tối đa có thể đeo/mặc cùng lúc ở mỗi slot */
export const WARDROBE_SLOT_MAX_EQUIPPED: Record<ShowbizWardrobeSlot, number> = {
  clothing: 4, // Áo khoác + áo trong + quần / set
  footwear: 1,
  eyewear: 1,
  necklace: 2,
  watch: 1,
  jewelry: 4, // Nhẫn + vòng tay + khuyên tai + cài áo
  accessory: 3, // Túi xách + mũ + thắt lưng / khăn
};

export type FashionHouseGroupId =
  | 'couture_luxury'
  | 'street_avantgarde'
  | 'footwear_eyewear'
  | 'jewelry_watches';

export const FASHION_HOUSE_GROUP_LABELS: Record<FashionHouseGroupId, string> = {
  couture_luxury: 'Nhà mốt Haute Couture & Luxury',
  street_avantgarde: 'Street-Luxury & Avant-Garde',
  footwear_eyewear: 'Giày dép & Kính mắt Độc bản',
  jewelry_watches: 'Trang sức Cao cấp & Đồng hồ Thụy Sĩ',
};

export interface FashionShopCatalogItem {
  id: string;
  brandId: string;
  brandName: string;
  name: string;
  slot: ShowbizWardrobeSlot;
  categoryLabel: string;
  material: string;
  colorPattern: string;
  styleVibe: string;
  editionLabel: string;
  priceUsd: number;
}

export interface RealFashionHouse {
  id: string;
  name: string;
  aliases?: string[];
  originCountry: string;
  group: FashionHouseGroupId;
  specialty: string;
  priceTierLabel: string;
  items: FashionShopCatalogItem[];
}

type RawCatalogTuple = [
  name: string,
  slot: ShowbizWardrobeSlot,
  categoryLabel: string,
  material: string,
  colorPattern: string,
  styleVibe: string,
  editionLabel: string,
  priceUsd: number,
];

function buildHouse(
  id: string,
  name: string,
  originCountry: string,
  group: FashionHouseGroupId,
  specialty: string,
  priceTierLabel: string,
  rawItems: RawCatalogTuple[],
  aliases?: string[],
): RealFashionHouse {
  return {
    id,
    name,
    ...(aliases ? { aliases } : {}),
    originCountry,
    group,
    specialty,
    priceTierLabel,
    items: rawItems.map((r, idx) => ({
      id: `fshop_${id}_${idx + 1}`,
      brandId: id,
      brandName: name,
      name: r[0],
      slot: r[1],
      categoryLabel: r[2],
      material: r[3],
      colorPattern: r[4],
      styleVibe: r[5],
      editionLabel: r[6],
      priceUsd: r[7],
    })),
  };
}

/**
 * 36 nhà mốt / thương hiệu thời trang, giày, kính, trang sức và đồng hồ có thật trên thế giới.
 * Mặc định đóng gói gọn trong UI — chỉ mở cửa hàng chi tiết khi người dùng tìm kiếm hoặc chọn nhà mốt.
 */
export const REAL_FASHION_HOUSES: RealFashionHouse[] = [
  // ==================== 1. COUTURE & LUXURY (15) ====================
  buildHouse(
    'louis_vuitton',
    'Louis Vuitton',
    'Pháp',
    'couture_luxury',
    'Haute Maroquinerie · Street-Couture · Trunk & Sneaker',
    '$850 – $58.000',
    [
      ['LV Monogram Leather Blouson', 'clothing', 'Áo khoác da', 'Da cừu dập Monogram chìm', 'Đen Obsidian', 'Luxury Runway', 'FW26 Showpiece', 6800],
      ['LV Damier Heritage Wool Varsity', 'clothing', 'Áo khoác Varsity', 'Dạ Wool + tay da bê', 'Nâu Damier / Kem', 'Pharrell Era', 'Runway Drop', 5400],
      ['LV Trainer Sneaker Crystal', 'footwear', 'Sneaker Low-Top', 'Da bê Ý nạm đá pha lê', 'Trắng / Bạc ánh kim', 'Hype Luxury', 'Limited Edition', 2350],
      ['LV 1.1 Millionaires Sunglasses', 'eyewear', 'Kính râm', 'Acetate cắt vát + bản lề vàng', 'Đen / Khóa Vàng', 'Hip-Hop Icon', 'Signature', 960],
      ['LV Cuban Chain Links Necklace', 'necklace', 'Dây chuyền bản lớn', 'Kim loại mạ Palladium khắc Monogram', 'Bạc Chrome', 'Stage Flex', 'Atelier', 1650],
      ['LV Tambour Ceramic Automatic', 'watch', 'Đồng hồ cơ', 'Gốm đen Ceramic + Vàng hồng', 'Đen / Rose Gold', 'Fine Watchmaking', 'Geneva Seal', 24500],
      ['LV Keepall Bandoulière 50 Monogram', 'accessory', 'Túi du lịch / Carry-on', 'Canvas phủ sáp & da Vachetta', 'Monogram Eclipse', 'Jet-Set', 'House Icon', 2750],
    ],
    ['lv', 'vuitton'],
  ),
  buildHouse(
    'chanel',
    'Chanel',
    'Pháp',
    'couture_luxury',
    'Tweed Couture · Classic Flap · Fine Jewelry & J12',
    '$1.100 – $42.000',
    [
      ['Chanel Lesage Bouclé Tweed Jacket', 'clothing', 'Áo khoác Tweed', 'Vải Tweed Lesage dệt sợi kim tuyến', 'Đen / Trắng Ngà', 'Parisian Couture', 'Métiers d’Art', 11200],
      ['Chanel Cashmere CC Cardigan', 'clothing', 'Áo len Cardigan', 'Cashmere Scotland 100%', 'Kem / Cúc ngọc trai', 'Quiet Luxury', 'Cruise', 4850],
      ['Chanel Combat Lambskin Boots', 'footwear', 'Boots cổ cao', 'Da cừu mềm chần trám', 'Đen tuyền', 'Chic Edge', 'Autumn-Winter', 2150],
      ['Chanel Shield Runway Sunglasses', 'eyewear', 'Kính râm bản rộng', 'Acetate đen + càng xích vàng', 'Đen / Vàng cổ điển', 'Red Carpet', 'Runway', 890],
      ['Chanel Coco Crush Quilted Ring', 'jewelry', 'Nhẫn vàng 18K', 'Vàng trắng 18K nạm kim cương', 'Bạch kim / Kim cương', 'Fine Jewelry', 'Signature', 4200],
      ['Chanel J12 Calibre 12.1 38mm', 'watch', 'Đồng hồ Ceramic', 'Gốm công nghệ cao chống xước', 'Đen bóng / Thép', 'Horlogerie', 'Calibre 12.1', 8950],
      ['Chanel Classic Medium Flap Bag', 'accessory', 'Túi xách biểu tượng', 'Da Caviar dập hạt + khóa CC vàng', 'Đen / Vàng 24K', 'Timeless Icon', 'Permanent', 10800],
    ],
  ),
  buildHouse(
    'dior',
    'Dior',
    'Pháp',
    'couture_luxury',
    'Tailoring · Oblique Street · Saddle & B30',
    '$780 – $28.000',
    [
      ['Dior Tailleur Oblique Wrap Blazer', 'clothing', 'Áo Blazer may đo', 'Len Virgin Wool cao cấp', 'Đen Tuyền / Xám Charcoal', 'Modern Tailoring', 'Men’s Couture', 3900],
      ['Dior Oblique Silk Bowling Shirt', 'clothing', 'Áo sơ mi lụa', 'Lụa Twill Ý họa tiết Oblique', 'Xanh Navy / Kem', 'Resort Luxury', 'Capsule', 2100],
      ['Dior B30 Technical Mesh Runner', 'footwear', 'Sneaker Runner', 'Lưới kỹ thuật + Da bê phản quang', 'Bạc / Trắng Kem', 'Sport-Luxury', 'Bestseller', 1190],
      ['DiorBlackSuit S10I Sunglasses', 'eyewear', 'Kính râm vuông', 'Acetate đen bóng + khớp CD', 'Đen Khói', 'Parisian Chic', 'Classic', 620],
      ['Dior CD Icon Chain Link Necklace', 'necklace', 'Dây chuyền mắt xích', 'Đồng thau mạ bạc Palladium', 'Bạc sáng', 'Street-Couture', 'Icon', 980],
      ['Dior Saddle Bag Grained Calfskin', 'accessory', 'Túi đeo chéo', 'Da bê nguyên hạt + khóa D kim loại', 'Đen Matte', 'House Signature', 'Iconic', 4400],
    ],
    ['christian dior'],
  ),
  buildHouse(
    'hermes',
    'Hermès',
    'Pháp',
    'couture_luxury',
    'Ultra-Luxury Leather · Cashmere · Birkin & Kelly',
    '$1.250 – $95.000',
    [
      ['Hermès Double-Face Cashmere Overcoat', 'clothing', 'Áo măng tô dài', 'Cashmere hai mặt khâu tay', 'Nâu Camel / Etoupe', 'Ultimate Old Money', 'Atelier Paris', 12800],
      ['Hermès Lambskin Blouson Jacket', 'clothing', 'Áo khoác da', 'Da cừu non Plongé cực mềm', 'Nâu Espresso', 'Quiet Luxury', 'Ready-to-Wear', 10500],
      ['Hermès Bouncing Suede Sneaker', 'footwear', 'Sneaker da lộn', 'Da dê lộn + đế tương phản chữ H', 'Kem / Cam Hermès', 'Refined Casual', 'Signature', 1120],
      ['Hermès Chaîne d’Ancre GM Bracelet', 'jewelry', 'Vòng tay bạc 925', 'Bạc Sterling 925 đúc thủ công', 'Bạc sáng', 'Collector', 'Paris Iconic', 1850],
      ['Hermès H08 Titanium Automatic', 'watch', 'Đồng hồ cơ Titanium', 'Vỏ Titanium phun cát + dây cao su', 'Xám Titan / Cam', 'Sport Haute', 'Calibre H1837', 7450],
      ['Hermès Birkin 35 Togo Leather', 'accessory', 'Túi xách siêu hiếm', 'Da bê Togo khâu yên ngựa thủ công', 'Đen Noir / Khóa Palladium', 'Ultra-VIP', 'Quota Allocation', 38500],
      ['Hermès Kelly 28 Crocodile Niloticus', 'accessory', 'Túi da cá sấu VIP', 'Da cá sấu bóng Niloticus', 'Đỏ Bordeaux / Vàng', 'Auction Grade', 'Haute Rare', 88000],
    ],
    ['hermes'],
  ),
  buildHouse(
    'gucci',
    'Gucci',
    'Ý',
    'couture_luxury',
    'Italian Maximalism · Horsebit · GG Monogram',
    '$580 – $14.500',
    [
      ['Gucci GG Jacquard Wool Bomber', 'clothing', 'Áo khoác Bomber', 'Len Jacquard dệt monogram GG', 'Nâu Be / Sọc Web', 'Italian Retro', 'Archive', 3200],
      ['Gucci Ancora Tailored Suit Set', 'clothing', 'Bộ Suit 2 mảnh', 'Len Ý Super 140s đứng phom', 'Đỏ Ancora / Đen', 'Red Carpet', 'Runway', 4950],
      ['Gucci 1953 Horsebit Leather Loafer', 'footwear', 'Giày Loafer da', 'Da bê Ý bóng + khóa hàm thiếc vàng', 'Đen / Khóa Vàng', 'Heritage Classic', '1953 Icon', 990],
      ['Gucci Rectangular Acetate Shades', 'eyewear', 'Kính râm bản ngang', 'Acetate dày + logo vàng càng kính', 'Đen / Tròng Đen', 'Milan Street', 'Core', 560],
      ['Gucci Interlocking G Silver Necklace', 'necklace', 'Dây chuyền bạc 925', 'Bạc 925 hoàn thiện cổ điển', 'Bạc Vintage', 'Italian Rock', 'Signature', 740],
      ['Gucci Horsebit 1955 Mini Bag', 'accessory', 'Túi đeo vai', 'Canvas GG Supreme + viền da nâu', 'Be Ebony', 'Italian Heritage', 'Classic', 3100],
    ],
  ),
  buildHouse(
    'prada',
    'Prada',
    'Ý',
    'couture_luxury',
    'Re-Nylon Tech · Monolith Boots · Minimalist Milan',
    '$620 – $11.000',
    [
      ['Prada Re-Nylon Cropped Blouson', 'clothing', 'Áo khoác Re-Nylon', 'Vải Re-Nylon tái chế cao cấp + tam giác tráng men', 'Đen Tuyền', 'Tech-Minimal', 'Signature', 2650],
      ['Prada Brushed Leather Trench Coat', 'clothing', 'Áo Trench da bóng', 'Da bê Spazzolato bóng gương', 'Đen Obsidian', 'Avant-Minimal', 'Runway', 8400],
      ['Prada Monolith Brushed Leather Boots', 'footwear', 'Boots đế hầm hố', 'Da bê đánh bóng + đế cao su 5.5cm', 'Đen + Túi mini cổ chân', 'Milan Street', 'Viral Icon', 1650],
      ['Prada Symbole Geometric Sunglasses', 'eyewear', 'Kính râm góc cạnh', 'Acetate điêu khắc hình học', 'Đen / Tròng xám đậm', 'Celebrity Favorite', 'Icon', 540],
      ['Prada Symbole Silver Triangle Pendant', 'necklace', 'Dây chuyền tam giác', 'Bạc 925 + men đen thủ công', 'Bạc / Đen', 'Minimalist', 'Signature', 920],
      ['Prada Re-Edition 2005 Leather Bag', 'accessory', 'Túi đeo vai', 'Da Saffiano chống xước', 'Đen / Khóa Bạc', 'Daily Luxury', 'Icon', 2450],
    ],
  ),
  buildHouse(
    'saint_laurent',
    'Saint Laurent (YSL)',
    'Pháp',
    'couture_luxury',
    'Rockstar Tailoring · Leather Biker · Sleek Noir',
    '$490 – $12.500',
    [
      ['Saint Laurent L01 Lambskin Motorcycle Jacket', 'clothing', 'Áo khoác da Biker', 'Da cừu Ý 100% siêu mịn', 'Đen Noir / Khóa Bạc', 'Rockstar Iconic', 'Permanent Icon', 5950],
      ['Saint Laurent Le Smoking Tuxedo Set', 'clothing', 'Bộ Tuxedo thảm đỏ', 'Len grain de poudre + ve lụa satin', 'Đen Tuyền', 'Red Carpet', 'Paris Atelier', 4800],
      ['Saint Laurent Wyatt 40 Harness Boots', 'footwear', 'Boots gót 4cm', 'Da bê trơn + đai khóa cổ chân', 'Đen / Nâu Da lộn', 'Rock & Roll', 'House Classic', 1390],
      ['Saint Laurent SL 276 Mica Shades', 'eyewear', 'Kính râm mắt mèo mảnh', 'Acetate đen sắc sảo', 'Đen Tuyền', 'Paparazzi Favorite', 'Bestseller', 485],
      ['Saint Laurent Cassandre Chain Necklace', 'necklace', 'Dây chuyền mảnh', 'Kim loại mạ vàng cổ + charm YSL', 'Vàng Antiqued', 'Parisian Night', 'Core', 650],
      ['Saint Laurent Le 5 à 7 Supple Bag', 'accessory', 'Túi kẹp nách', 'Da bê mềm + móc khóa Cassandre', 'Đen / Vàng', 'It-Bag', 'Signature', 2750],
    ],
    ['ysl', 'saint laurent'],
  ),
  buildHouse(
    'balenciaga',
    'Balenciaga',
    'Pháp',
    'couture_luxury',
    'Oversized Silhouette · Chunky Footwear · Dystopian Luxe',
    '$650 – $13.000',
    [
      ['Balenciaga Taxi Oversized Leather Jacket', 'clothing', 'Áo khoác da quá khổ', 'Da bê xử lý bạc màu thủ công', 'Đen Distressed', 'Dystopian Street', 'Runway', 6900],
      ['Balenciaga Tape Type Distressed Hoodie', 'clothing', 'Hoodie Oversized', 'Cotton Fleece dày 540gsm rách nghệ thuật', 'Xám Wash / Đen', 'Hype Street', 'Drop', 1350],
      ['Balenciaga 3XL Extreme Runner', 'footwear', 'Sneaker quá khổ', 'Lưới kỹ thuật + hiệu ứng mài bụi', 'Trắng Xám / Đỏ', 'Viral Footwear', 'Collector', 1190],
      ['Balenciaga Swift Oval Sunglasses', 'eyewear', 'Kính râm thể thao ôm mặt', 'Nylon sinh học + tròng tráng gương', 'Đen Bóng', 'Futuristic', 'Runway', 540],
      ['Balenciaga Rodeo Medium Leather Bag', 'accessory', 'Túi xách phom mềm', 'Da bê mịn + khóa xoay bạc cổ', 'Đen / Bạc', 'New Icon', 'Atelier', 4200],
    ],
  ),
  buildHouse(
    'bottega_veneta',
    'Bottega Veneta',
    'Ý',
    'couture_luxury',
    'Intrecciato Craft · Quiet Luxury · Sculptural Leather',
    '$720 – $16.000',
    [
      ['Bottega Veneta Intrecciato Leather Blouson', 'clothing', 'Áo khoác da đan', 'Da cừu đan Intrecciato thủ công', 'Nâu Fondant', 'Ultra Quiet Luxury', 'Atelier', 9600],
      ['Bottega Veneta Relaxed Wool Trench', 'clothing', 'Áo măng tô len', 'Len Gabardine Ý rủ nhẹ', 'Xanh Rêu / Đen', 'Editorial', 'Milan Runway', 4400],
      ['Bottega Veneta Tire Lug Chelsea Boots', 'footwear', 'Boots đế cao su', 'Da bê + đế lốp tương phản', 'Đen / Đế Đen', 'Modern Icon', 'Signature', 1450],
      ['Bottega Veneta Drop Silver Earrings', 'jewelry', 'Khuyên tai giọt nước', 'Bạc Sterling mạ vàng 18K', 'Vàng Gương', 'Sculptural', 'Viral Piece', 890],
      ['Bottega Veneta Andiamo Medium Bag', 'accessory', 'Túi xách đan da', 'Da cừu đan Intrecciato + nút thắt đồng', 'Nâu Đậm / Đen', 'Quiet Luxury Icon', 'Flagship', 5100],
    ],
    ['bv', 'bottega'],
  ),
  buildHouse(
    'celine',
    'Celine',
    'Pháp',
    'couture_luxury',
    'Indie Sleaze · Triomphe · Parisian Youth',
    '$520 – $9.800',
    [
      ['Celine Teddy Wool & Leather Varsity', 'clothing', 'Áo khoác Teddy', 'Len dạ Pháp phối tay da cừu', 'Đen / Trắng Kem', 'Paris Rock', 'House Icon', 3250],
      ['Celine Chasseur Tweed Jacket', 'clothing', 'Áo khoác dáng ngắn', 'Tweed dệt nút vàng Triomphe', 'Đen / Kem', 'Chic Luxury', 'Runway', 4100],
      ['Celine CT-02 Mid-Top Sneaker', 'footwear', 'Sneaker cổ lửng', 'Da bê mịn + quai dán chữ Celine', 'Trắng / Đen', 'Street Chic', 'Core', 980],
      ['Celine Triomphe 01 Oval Sunglasses', 'eyewear', 'Kính râm Oval', 'Acetate đen + logo Triomphe vàng', 'Đen / Vàng', 'Global It-Item', 'Bestseller', 550],
      ['Celine Maillon Triomphe Ring', 'jewelry', 'Nhẫn vàng ánh đồng', 'Đồng thau mạ vàng 18K', 'Vàng Bóng', 'Minimalist', 'Signature', 490],
      ['Celine Teen Triomphe Shiny Calfskin', 'accessory', 'Túi đeo chéo', 'Da bê bóng gương + khóa Triomphe', 'Đen / Vàng', 'Ambassador Icon', 'Flagship', 3950],
    ],
  ),
  buildHouse(
    'fendi',
    'Fendi',
    'Ý',
    'couture_luxury',
    'Roman Craft · FF Jacquard · Baguette & Peekaboo',
    '$640 – $12.800',
    [
      ['Fendi FF Jacquard Silk & Wool Knit', 'clothing', 'Áo len dệt monogram', 'Len pha lụa họa tiết FF Tobacco', 'Nâu Tobacco / Đen', 'Roman Luxury', 'Signature', 1850],
      ['Fendi Match Suede Low Sneaker', 'footwear', 'Sneaker cổ thấp', 'Da lộn mềm + sọc chữ F nổi', 'Trắng / Xám Kem', 'Retro Luxury', 'Core', 1050],
      ['Fendi First Crystal Sunglasses', 'eyewear', 'Kính không gọng pha lê', 'Tròng cắt chữ F + càng vàng mảnh', 'Hổ Phách / Vàng', 'Glamour', 'Runway', 640],
      ['Fendi Fendigraphy Chain Necklace', 'necklace', 'Dây chuyền chữ Fendi', 'Kim loại mạ vàng Palladium', 'Vàng / Bạc', 'Statement', 'Icon', 890],
      ['Fendi Baguette Leather Soft Trunk', 'accessory', 'Túi hộp đeo chéo', 'Da Cuoio Romano dập FF', 'Đen / Khóa Bạc', 'House Icon', 'Atelier', 3400],
    ],
  ),
  buildHouse(
    'valentino',
    'Valentino',
    'Ý',
    'couture_luxury',
    'Roman Haute Couture · Rockstud · VLogo',
    '$680 – $14.000',
    [
      ['Valentino Double-Breasted Couture Coat', 'clothing', 'Áo khoác dạ dài', 'Len Virgin Wool pha Cashmere', 'Đen / Đỏ Valentino', 'Red Carpet', 'Atelier Rome', 5600],
      ['Valentino Rockstud Combat Boots', 'footwear', 'Boots đinh tán', 'Da bê + đinh tán kim tự tháp', 'Đen / Đinh Đen', 'Edgy Couture', 'Signature', 1590],
      ['Valentino VLogo Titanium Eyewear', 'eyewear', 'Kính gọng Titan Nhật', 'Titanium Nhật mạ vàng thật', 'Vàng / Tròng Xanh Khói', 'Haute Eyewear', 'Akoni Craft', 890],
      ['Valentino VLogo Signature Chain', 'necklace', 'Dây chuyền VLogo', 'Kim loại mạ vàng cổ + pha lê Swarovski', 'Vàng Cổ', 'Editorial', 'Core', 780],
      ['Valentino Locò Calfskin Shoulder Bag', 'accessory', 'Túi kẹp nách', 'Da bê bóng + khóa VLogo', 'Đỏ Ruby / Đen', 'Evening Chic', 'Icon', 2950],
    ],
  ),
  buildHouse(
    'versace',
    'Versace',
    'Ý',
    'couture_luxury',
    'Barocco Silk · Medusa Gold · Stage Glamour',
    '$520 – $11.500',
    [
      ['Versace Barocco Printed Silk Shirt', 'clothing', 'Áo sơ mi lụa', 'Lụa Ý 100% in hoa văn Barocco vàng', 'Đen / Vàng Hoàng Gia', 'Stage Icon', 'House Signature', 1690],
      ['Versace Medusa Tailored Velvet Blazer', 'clothing', 'Blazer nhung sự kiện', 'Nhung lụa đen + cúc Medusa vàng', 'Đen / Vàng', 'After-Party', 'Runway', 3850],
      ['Versace Odissea Chunky Sneaker', 'footwear', 'Sneaker đế khối', 'Da bê + ốp Medusa cao su 3D', 'Đen / Vàng', 'Bold Street', 'Statement', 1050],
      ['Versace Medusa Biggie Sunglasses', 'eyewear', 'Kính râm Biggie', 'Acetate đen + huy hiệu Medusa vàng', 'Đen / Vàng', 'Hip-Hop Legend', 'Iconic', 420],
      ['Versace Greca Medusa Curb Necklace', 'necklace', 'Dây chuyền mắt xích', 'Mạ vàng 18K họa tiết Greca', 'Vàng Gương', 'Rapstar Flex', 'Signature', 1120],
    ],
  ),
  buildHouse(
    'burberry',
    'Burberry',
    'Anh',
    'couture_luxury',
    'British Heritage · Gabardine Trench · Check Cashmere',
    '$580 – $7.800',
    [
      ['Burberry Kensington Heritage Trench', 'clothing', 'Áo măng tô Gabardine', 'Cotton Gabardine chống thấm dệt tại Anh', 'Màu Mật Ong / Lót Check', 'British Icon', 'Made in England', 2690],
      ['Burberry Check Wool Overshirt', 'clothing', 'Áo khoác sơ mi dạ', 'Len Ý kẻ Burberry Check cổ điển', 'Cát Be / Đen Đỏ', 'Smart Street', 'Core', 1350],
      ['Burberry Marsh Rubber & Leather Boots', 'footwear', 'Boots đi mưa thời trang', 'Da bê phối cao su chống nước', 'Đen / Xanh Đêm', 'London Utility', 'Runway', 980],
      ['Burberry Giant Check Cashmere Scarf', 'accessory', 'Khăn choàng Cashmere', 'Cashmere Scotland chải tay 100%', 'Archive Beige Check', 'Timeless', 'Heritage', 620],
      ['Burberry Knight Medium Leather Bag', 'accessory', 'Túi da kẹp khóa ngựa', 'Da bê mềm + móc kẹp hình kỵ sĩ', 'Đen / Xám Bạc', 'New Era', 'Runway', 3250],
    ],
  ),
  buildHouse(
    'givenchy',
    'Givenchy',
    'Pháp',
    'couture_luxury',
    'Dark Parisian Street · 4G Hardware · Shark Lock',
    '$590 – $9.200',
    [
      ['Givenchy 4G Heavy Denim Jacket', 'clothing', 'Áo khoác Denim', 'Denim Nhật dệt nổi logo 4G', 'Đen Wash / Xám', 'Dark Street', 'Atelier', 2150],
      ['Givenchy Shark Lock Leather Boots', 'footwear', 'Boots khóa hàm cá mập', 'Da bê nguyên tấm + đai khóa 4G', 'Đen Matte', 'Editorial Icon', 'Signature', 2295],
      ['Givenchy GV Day Sunglasses', 'eyewear', 'Kính râm khung dày', 'Acetate đen sắc cạnh', 'Đen / Bạc', 'Dark Luxe', 'Core', 490],
      ['Givenchy G-Chain Lock Necklace', 'necklace', 'Dây chuyền khóa G', 'Kim loại mạ bạc sáng nặng tay', 'Bạc Chrome', 'Street-Couture', 'Bestseller', 1150],
      ['Givenchy Antigona Cube Mini Bag', 'accessory', 'Túi hộp da cấu trúc', 'Da bê bóng góc cạnh', 'Đen / Khóa Bạc', 'House Icon', 'Signature', 2250],
    ],
  ),

  // ==================== 2. STREET-LUXURY & AVANT-GARDE (8) ====================
  buildHouse(
    'chrome_hearts',
    'Chrome Hearts',
    'Mỹ (LA)',
    'street_avantgarde',
    'LA Gothic Silver · Cross Patch Leather & Denim · Eyewear',
    '$950 – $32.000',
    [
      ['Chrome Hearts Cemetery Cross Patch Jeans', 'clothing', 'Quần Denim vá da thập giá', 'Levi’s Vintage + 18 miếng da cừu Cross khâu tay', 'Xanh Wash / Da Đen', 'LA Rockstar Grail', 'Ultra-Rare VIP', 9800],
      ['Chrome Hearts Floral Cross Zip Hoodie', 'clothing', 'Hoodie khóa bạc 925', 'Cotton Heavyweight Mỹ + đầu kéo dao găm bạc 925', 'Đen / In chữ Gothic', 'West Coast Cult', 'Boutique Only', 1450],
      ['Chrome Hearts JJ Dean Leather Biker', 'clothing', 'Áo khoác da bạc 925', 'Da bò Mỹ nguyên tấm + toàn bộ khóa bạc 925', 'Đen / Bạc Sterling', 'Collector Grail', 'Custom Order', 14500],
      ['Chrome Hearts Cox Ucker Optical/Shades', 'eyewear', 'Kính gọng bạc 925', 'Acetate Nhật + khớp chữ thập bạc 925 thủ công', 'Đen / Bạc 925', 'Celebrity Grail', 'Made in Japan', 1850],
      ['Chrome Hearts Paper Chain + Tiny Cross', 'necklace', 'Dây chuyền bạc 925', 'Bạc Sterling 925 khắc chữ từng mắt xích', 'Bạc Oxidized', 'Rockstar Essential', 'Signature', 2450],
      ['Chrome Hearts Forever Spacer + Cemetery Ring', 'jewelry', 'Set nhẫn bạc 925', 'Bạc 925 đúc đặc khắc Gothic', 'Bạc Cổ Điển', 'LA Icon', 'Core Silver', 1680],
      ['Chrome Hearts 22K Gold Baby Fat Pavé', 'jewelry', 'Mặt dây vàng 22K kim cương', 'Vàng 22K nguyên khối nạm kim cương thiên nhiên', 'Vàng 22K / Kim cương', 'Ultra Flex', 'High Jewelry', 6400],
    ],
    ['ch', 'chrome'],
  ),
  buildHouse(
    'rick_owens',
    'Rick Owens',
    'Mỹ / Pháp',
    'street_avantgarde',
    'Dark Avant-Garde · Geobasket · Ramones · Drkshdw',
    '$680 – $8.500',
    [
      ['Rick Owens Stooges Calf Leather Jacket', 'clothing', 'Áo khoác da bất đối xứng', 'Da bê Ý cắt dáng ôm vai sắc', 'Đen Dust', 'Dark Avant-Garde', 'Mainline', 3450],
      ['Rick Owens Bauhaus Cargo Pants', 'clothing', 'Quần Cargo khóa kéo', 'Cotton Twill co giãn + khóa kéo kim loại lớn', 'Đen / Xám Pearl', 'Runway Utility', 'Icon', 1390],
      ['Rick Owens Geobasket High-Top', 'footwear', 'Sneaker cổ cao lưỡi dài', 'Da bê Ý + đế răng cưa màu sữa', 'Đen / Milk White', 'Avant-Garde Grail', 'Mainline Icon', 1290],
      ['Rick Owens DRKSHDW Abstract Ramones', 'footwear', 'Giày cổ cao đế khối', 'Canvas dày + mũi cao su đặc trưng', 'Đen / Đế Kem', 'Dark Street', 'DRKSHDW', 880],
      ['Rick Owens Kriester Shield Shades', 'eyewear', 'Kính che mặt kiến trúc', 'Nylon đen nguyên khối góc cạnh', 'Đen Matte', 'Futuristic', 'Runway', 690],
    ],
    ['rick', 'drkshdw'],
  ),
  buildHouse(
    'off_white',
    'Off-White',
    'Ý / Mỹ',
    'street_avantgarde',
    'Graphic Street-Luxury · Arrows · Zip-Tie',
    '$420 – $4.800',
    [
      ['Off-White Leather Patch Varsity Jacket', 'clothing', 'Áo khoác Varsity', 'Len Melton + tay da + huy hiệu thêu nổi', 'Đen / Trắng / Xanh', 'Hype Archive', 'Collector', 2850],
      ['Off-White Caravaggio Oversized Hoodie', 'clothing', 'Hoodie đồ họa', 'Cotton Fleece 480gsm in tranh cổ điển', 'Đen / In màu', 'Street Art', 'Classic', 780],
      ['Off-White Out of Office Calf Sneaker', 'footwear', 'Sneaker cổ thấp', 'Da bê + mũi tên Arrows + tag Zip-Tie', 'Trắng / Xanh Lá', 'Daily Hype', 'Bestseller', 635],
      ['Off-White Catalina Rectangular Shades', 'eyewear', 'Kính râm dày bản', 'Acetate đen bóng + logo mũi tên', 'Đen Tuyền', 'Streetwear', 'Core', 385],
      ['Off-White Industrial Yellow/Black Belt', 'accessory', 'Thắt lưng vải bản dài', 'Nylon dệt công nghiệp + khóa sắt', 'Đen / Vàng', 'Iconic Accent', 'Archive', 265],
    ],
    ['offwhite'],
  ),
  buildHouse(
    'fear_of_god',
    'Fear of God',
    'Mỹ (LA)',
    'street_avantgarde',
    'LA Elevated Tailoring · Eternal Collection · Minimalist',
    '$490 – $6.500',
    [
      ['Fear of God Eternal Wool Overcoat', 'clothing', 'Áo khoác dạ dáng rộng', 'Len Virgin Wool Ý vai rớt thanh lịch', 'Đen / Cát Warm Sand', 'LA Quiet Luxury', 'Eternal Line', 3650],
      ['Fear of God Heavy Fleece Hoodie', 'clothing', 'Hoodie phom boxy', 'Cotton Fleece Mỹ 580gsm siêu đứng phom', 'Xám Heather / Kem', 'Studio Uniform', 'Mainline', 895],
      ['Fear of God Double-Pleated Wool Trouser', 'clothing', 'Quần âu ống suông', 'Len Ý dệt chéo mềm rủ', 'Nâu Taupe / Đen', 'Modern Tailoring', 'Collection 8', 1150],
      ['Fear of God The Loafer Suede', 'footwear', 'Giày Loafer da lộn', 'Da lộn Ý nguyên tấm đế da mỏng', 'Kem / Đen', 'Minimalist Luxe', 'Made in Italy', 850],
    ],
    ['fog', 'essentials'],
  ),
  buildHouse(
    'amiri',
    'Amiri',
    'Mỹ (LA)',
    'street_avantgarde',
    'Hollywood Rock · Distressed MX1 · Bones Varsity',
    '$590 – $5.900',
    [
      ['Amiri Bones Leather Varsity Jacket', 'clothing', 'Áo khoác xương da', 'Dạ len + mảng xương da khâu nổi 2 tay', 'Đen / Kem / Đỏ', 'LA Hip-Hop Star', 'Signature', 2650],
      ['Amiri MX1 Pleated Leather Denim', 'clothing', 'Quần Jeans MX1', 'Denim Nhật co giãn + lót da cừu xếp ly', 'Đen Wash / Indigo', 'Rockstar Staple', 'House Icon', 1290],
      ['Amiri Skel Top Low Leather Sneaker', 'footwear', 'Sneaker họa tiết xương', 'Da bê cắt lớp hình xương bàn chân', 'Trắng / Đen', 'West Coast Hype', 'Bestseller', 790],
      ['Amiri Bandana Buckle Boots', 'footwear', 'Boots da khóa khăn', 'Da lộn + chi tiết họa tiết Paisley', 'Nâu Cát / Đen', 'Sunset Strip', 'Archive', 1450],
      ['Amiri MA-1 Acetate Sunglasses', 'eyewear', 'Kính râm LA', 'Acetate dày + logo MA vàng bên càng', 'Đen / Hổ Phách', 'Hollywood', 'Core', 540],
    ],
  ),
  buildHouse(
    'maison_margiela',
    'Maison Margiela',
    'Pháp',
    'street_avantgarde',
    'Deconstruction · Tabi · Replica GAT · Number Ring',
    '$460 – $6.200',
    [
      ['Maison Margiela Four-Stitch Wool Blazer', 'clothing', 'Blazer 4 mũi chỉ trắng', 'Len Ý cấu trúc giải tỏa phom dáng', 'Đen / Xám Than', 'Conceptual Luxe', 'Artisanal', 2890],
      ['Maison Margiela Tabi Split-Toe Boots', 'footwear', 'Boots mũi chẻ Tabi', 'Da bê mềm cực êm + gót trụ 6cm', 'Đen Tuyền', 'Fashion Insider', 'House Icon', 1450],
      ['Maison Margiela Replica GAT Sneaker', 'footwear', 'Sneaker cổ điển Đức', 'Da bê + da lộn đế Gum kinh điển', 'Trắng / Xám / Đế Gum', 'Clean Archive', 'Permanent', 690],
      ['Maison Margiela Numbers Silver Ring', 'jewelry', 'Nhẫn khắc dãy số 0-23', 'Bạc Sterling 925 hoàn thiện mờ', 'Bạc Brushed', 'Minimalist Cult', 'Signature', 460],
      ['Maison Margiela 5AC Classique Bag', 'accessory', 'Túi xách 5AC', 'Da bê hạt + lớp lót rút mở rộng', 'Đen / Nhãn số trắng', 'Conceptual', 'Icon', 2450],
    ],
    ['margiela', 'mm6'],
  ),
  buildHouse(
    'acne_studios',
    'Acne Studios',
    'Thụy Điển',
    'street_avantgarde',
    'Stockholm Cool · Shearling Jacket · Super Baggy Denim',
    '$380 – $4.200',
    [
      ['Acne Studios Velocite Shearling Jacket', 'clothing', 'Áo khoác lông cừu', 'Da cừu lộn lót lông Shearling dày ấm', 'Đen / Nâu Cacao', 'Nordic Luxe', 'Winter Grail', 3600],
      ['Acne Studios 2023M Super Baggy Jeans', 'clothing', 'Quần Jeans siêu rộng', 'Denim Ý 13oz wash hiệu ứng sơn cổ', 'Xanh Mài / Xám Bùn', 'Gen-Z Editorial', 'Viral Hit', 690],
      ['Acne Studios Mohair Check Scarf', 'accessory', 'Khăn len Mohair bản to', 'Len Mohair pha Alpaca siêu nhẹ', 'Kẻ Pastel / Xám Đen', 'Scandi Icon', 'Bestseller', 360],
      ['Acne Studios Musubi Midi Leather Bag', 'accessory', 'Túi nút thắt Obi', 'Da bê mềm Ý nút thắt lấy cảm hứng Nhật', 'Đen / Nâu Cam', 'Minimalist', 'Signature', 1650],
    ],
    ['acne'],
  ),
  buildHouse(
    'miu_miu',
    'Miu Miu',
    'Ý',
    'street_avantgarde',
    'Preppy Subversive · Matelassé · Bayonetta Eyewear',
    '$490 – $6.800',
    [
      ['Miu Miu Cropped Cashmere Cardigan', 'clothing', 'Áo len dáng lửng', 'Cashmere Ý + logo thêu ngực trái', 'Xám Tro / Xanh Navy', 'Editorial Trend', 'Runway', 2250],
      ['Miu Miu Distressed Leather Blouson', 'clothing', 'Áo khoác da cổ điển', 'Da Nappa xử lý màu vintage', 'Nâu Đậm / Đen', 'It-Girl / Boy', 'Showpiece', 5900],
      ['Miu Miu × New Balance 530 SL Suede', 'footwear', 'Sneaker da lộn đế siêu mỏng', 'Da lộn wash + dây giày kép', 'Nâu Cát / Trắng', 'Collab Grail', 'Sold-Out Edition', 1290],
      ['Miu Miu Regard Oval Optical/Shades', 'eyewear', 'Kính mắt Oval mỏng', 'Acetate đồi mồi + chữ Miu Miu vàng', 'Đồi Mồi / Đen', 'Viral Eyewear', 'Trend Icon', 515],
      ['Miu Miu Wander Matelassé Hobo Bag', 'accessory', 'Túi chần phồng Matelassé', 'Da Nappa chần sóng đặc trưng', 'Đen / Kem / Đỏ', 'It-Bag', 'Signature', 2750],
    ],
    ['miumiu'],
  ),

  // ==================== 3. FOOTWEAR & EYEWEAR SPECIALISTS (5) ====================
  buildHouse(
    'nike_jordan',
    'Nike / Jordan Brand',
    'Mỹ',
    'footwear_eyewear',
    'Sneaker Culture · Air Jordan Collector · Collab Grails',
    '$180 – $12.500',
    [
      ['Air Jordan 1 High OG “Chicago Lost & Found”', 'footwear', 'Sneaker High-Top', 'Da xử lý nứt cổ điển + hộp lưu trữ', 'Đỏ / Trắng / Đen', 'Sneakerhead Classic', 'Collector', 580],
      ['Air Jordan 1 High × Dior Limited', 'footwear', 'Sneaker Siêu Hiếm', 'Da bê Ý + dấu Swoosh dệt Dior Oblique', 'Xám Wolf / Trắng', 'Museum Grail', 'Numbered /8500', 11500],
      ['Travis Scott × Air Jordan 1 Low Reverse Mocha', 'footwear', 'Sneaker Low Collab', 'Da lộn Nubuck + dấu Swoosh ngược', 'Nâu Mocha / Kem', 'Hip-Hop Grail', 'Hype Collab', 1750],
      ['Nike Air Force 1 Low Craft “Triple White”', 'footwear', 'Sneaker Cổ thấp', 'Da hạt mềm nâng cấp', 'Trắng Tuyền', 'Everyday Staple', 'Core', 180],
      ['Jordan × Off-White Embroidered Track Set', 'clothing', 'Set thể thao collab', 'Vải dù dày + chi tiết thêu nổi', 'Xanh Rêu / Đen', 'Street Stage', 'Limited', 890],
    ],
    ['nike', 'jordan', 'air jordan'],
  ),
  buildHouse(
    'adidas_originals',
    'Adidas Originals',
    'Đức',
    'footwear_eyewear',
    'Samba · Gazelle · Y-3 Avant-Garde · Street Archive',
    '$130 – $1.450',
    [
      ['Adidas Samba OG × Wales Bonner Pony', 'footwear', 'Sneaker lưỡi gập', 'Da lộn + lông ngựa nhân tạo + mũi khâu tay', 'Báo Đốm / Nâu Kem', 'Fashion Week Staple', 'Collab Grail', 620],
      ['Adidas Gazelle Indoor Suede', 'footwear', 'Sneaker đế Gum trong', 'Da lộn mềm + 3 sọc da trơn', 'Đỏ Đô / Xanh Lá', 'Retro Clean', 'Core', 150],
      ['Adidas Y-3 Kaiwa Yohji Yamamoto', 'footwear', 'Sneaker Avant-Garde', 'Da Neoprene + đệm khối điêu khắc', 'Đen / Trắng', 'Japanese Tech', 'Y-3 Atelier', 450],
      ['Adidas Originals Firebird Leather Track Jacket', 'clothing', 'Áo khoác thể thao da', 'Da mềm 3 sọc trắng cổ điển', 'Đen / Trắng', 'Retro Hip-Hop', 'Archive', 580],
    ],
    ['adidas', 'y3', 'y-3'],
  ),
  buildHouse(
    'christian_louboutin',
    'Christian Louboutin',
    'Pháp',
    'footwear_eyewear',
    'Red-Sole Icons · Spikes Sneakers · Gala Footwear',
    '$950 – $4.200',
    [
      ['Louboutin Louis Junior Spikes Sneaker', 'footwear', 'Sneaker đinh tán đế đỏ', 'Da bê + mũi đinh tán kim loại + đế đỏ sơn mài', 'Đen / Đế Đỏ', 'Stage & Club Flex', 'Signature', 1190],
      ['Louboutin Dandelion Strass Loafer', 'footwear', 'Loafer đính đá thảm đỏ', 'Nhung đen nạm pha lê toàn thân + đế đỏ', 'Đen Pha Lê / Đế Đỏ', 'Award Show Gala', 'Couture', 3250],
      ['Louboutin Samson Leather Chelsea Boots', 'footwear', 'Boots da đế đỏ', 'Da bê bóng Ý + đế đỏ đặc trưng', 'Đen / Đế Đỏ', 'Rock Luxury', 'Classic', 1390],
      ['Louboutin Loubilab Crossbody Bag', 'accessory', 'Túi đeo chéo đế đỏ', 'Da hạt + mặt lưng cao su đỏ dập chữ ký', 'Đen / Đỏ Loubi', 'Night Out', 'Core', 1050],
    ],
    ['louboutin', 'red bottom'],
  ),
  buildHouse(
    'gentle_monster',
    'Gentle Monster',
    'Hàn Quốc',
    'footwear_eyewear',
    'Seoul Avant-Garde Eyewear · Maison Margiela Collab',
    '$290 – $720',
    [
      ['Gentle Monster × Maison Margiela MM107', 'eyewear', 'Kính râm Collab', 'Acetate đen + 4 mũi chỉ trắng bên càng', 'Đen Tuyền', 'Seoul-Paris Collab', 'Limited Drop', 480],
      ['Gentle Monster Dada 01 Oversized', 'eyewear', 'Kính râm phom lớn', 'Acetate đen bóng + chi tiết sao bạc', 'Đen / Bạc', 'Idol Airport Style', 'Bestseller', 360],
      ['Gentle Monster Atomic 02 Rimless Silver', 'eyewear', 'Kính không gọng Y2K', 'Khung Titanium mảnh + tròng xanh trong suốt', 'Bạc / Tròng Trong', 'Cyber Y2K', 'Viral Piece', 395],
      ['Gentle Monster Lilit 01 Flatba', 'eyewear', 'Kính râm vuông cổ điển', 'Acetate đen + tròng chống UV 99.9%', 'Đen / Tròng Nâu Khói', 'Daily Celebrity', 'Core Icon', 295],
      ['Gentle Monster Jentle Salon Custom Charm', 'eyewear', 'Kính gắn charm nghệ thuật', 'Acetate phối charm tháo lắp độc bản', 'Đen / Bạc / Ngọc trai', 'Collector Collab', 'Special Box', 520],
    ],
    ['gm', 'gentle'],
  ),
  buildHouse(
    'jacques_marie_mage',
    'Jacques Marie Mage',
    'Mỹ (LA)',
    'footwear_eyewear',
    'Ultra-Limited Numbered Japanese Acetate Eyewear',
    '$850 – $2.400',
    [
      ['JMM Dealan 10mm Japanese Acetate', 'eyewear', 'Kính đánh số giới hạn', 'Acetate Takiron Nhật 10mm + chốt mũi tên vàng', 'Đen Noir / Vàng', 'Hollywood Director', 'Limited /500', 920],
      ['JMM Enzo Bold Architectural Shades', 'eyewear', 'Kính gọng dày thủ công', 'Acetate điêu khắc tay tại Sabae, Nhật Bản', 'Hổ Phách / Vàng', 'Collector', 'Limited /350', 1050],
      ['JMM Zephirin 47 Optical/Sun', 'eyewear', 'Kính vintage siêu hiếm', 'Acetate trong suốt lộ lõi dây khắc vàng', 'Khói / Lõi Vàng', 'Quiet Luxury', 'Limited /400', 980],
      ['JMM Molino Precious Horn Edition', 'eyewear', 'Kính sừng tự nhiên VIP', 'Sừng trâu tự nhiên + vàng 18K', 'Nâu Vân Độc Bản', 'Bespoke Ultra-VIP', 'Limited /50', 2350],
    ],
    ['jmm'],
  ),

  // ==================== 4. HIGH JEWELRY & SWISS WATCHES (8) ====================
  buildHouse(
    'cartier',
    'Cartier',
    'Pháp',
    'jewelry_watches',
    'Maison of Kings · Love · Juste un Clou · Santos · Panthère',
    '$1.450 – $92.000',
    [
      ['Cartier Love Bracelet 18K Yellow Gold', 'jewelry', 'Vòng tay khóa ốc 18K', 'Vàng 18K nguyên khối kèm tua vít vàng', 'Vàng 18K', 'Timeless Flex', 'House Icon', 7650],
      ['Cartier Juste un Clou Diamond Ring', 'jewelry', 'Nhẫn hình đinh kim cương', 'Vàng trắng 18K nạm 22 viên kim cương', 'Vàng Trắng / Kim cương', 'Modern Luxury', 'Signature', 5150],
      ['Cartier Clash de Cartier Necklace', 'necklace', 'Dây chuyền đinh tán 18K', 'Vàng hồng 18K khớp động thủ công', 'Vàng Hồng', 'Edgy Haute', 'High Jewelry', 11400],
      ['Cartier Santos de Cartier Medium/Large', 'watch', 'Đồng hồ vuông biểu tượng', 'Thép & Vàng 18K + dây QuickSwitch', 'Bạc / Vàng 18K', 'Parisian Gentleman', 'Calibre 1847 MC', 12400],
      ['Cartier Crash / Panthère Gold Watch', 'watch', 'Đồng hồ sưu tầm VIP', 'Vàng 18K mặt số La Mã cổ điển', 'Vàng Nguyên Khối', 'Celebrity Grail', 'Collector', 46000],
      ['Cartier Première Rimless Wood & Gold Shades', 'eyewear', 'Kính gọng vàng Cartier', 'Gọng mạ vàng 18K + càng gỗ Bubinga', 'Vàng / Tròng Xanh Đậm', 'Hip-Hop Royalty', 'Iconic', 1650],
    ],
  ),
  buildHouse(
    'tiffany_co',
    'Tiffany & Co.',
    'Mỹ (NYC)',
    'jewelry_watches',
    'HardWear Links · Tiffany Lock · Diamonds',
    '$1.600 – $68.000',
    [
      ['Tiffany HardWear Graduated Link Necklace', 'necklace', 'Dây chuyền mắt xích lớn', 'Vàng 18K đánh bóng gương nặng tay', 'Vàng 18K', 'NYC Power Icon', 'Flagship', 19500],
      ['Tiffany HardWear Sterling Link Necklace', 'necklace', 'Dây chuyền bạc 925', 'Bạc Sterling 925 bản lớn', 'Bạc Gương', 'Modern Street-Luxe', 'Bestseller', 3400],
      ['Tiffany Lock Full Pavé Diamond Bangle', 'jewelry', 'Vòng tay khóa kim cương', 'Vàng hồng 18K nạm kín kim cương', 'Rose Gold / Kim cương', 'Red Carpet', 'High Jewelry', 34000],
      ['Tiffany T1 Wide Diamond Ring', 'jewelry', 'Nhẫn T1 kim cương', 'Vàng trắng 18K nạm kim cương nửa vòng', 'Vàng Trắng', 'Clean Luxury', 'Signature', 4250],
    ],
    ['tiffany'],
  ),
  buildHouse(
    'bvlgari',
    'Bvlgari',
    'Ý',
    'jewelry_watches',
    'Serpenti · B.zero1 · Octo Finissimo Watch',
    '$1.950 – $78.000',
    [
      ['Bvlgari B.zero1 Rock Chain Necklace', 'necklace', 'Dây chuyền B.zero1', 'Vàng hồng 18K + gốm đen Ceramic', 'Vàng Hồng / Đen', 'Roman Glamour', 'Signature', 4850],
      ['Bvlgari Serpenti Viper 18K Ring', 'jewelry', 'Nhẫn rắn cuộn 2 vòng', 'Vàng trắng 18K nạm kim cương Pavé', 'Bạch kim / Kim cương', 'High Jewelry', 'House Icon', 11200],
      ['Bvlgari Octo Finissimo Automatic Titanium', 'watch', 'Đồng hồ siêu mỏng kỷ lục', 'Titanium phun cát mỏng chỉ 5.15mm', 'Xám Titan', 'Horology Icon', 'World Record', 16800],
      ['Bvlgari Serpenti Forever Calfskin Bag', 'accessory', 'Túi khóa đầu rắn', 'Da bê mịn + khóa đầu rắn tráng men ngọc lục bảo', 'Xanh Ngọc / Đen', 'Gala Luxury', 'Signature', 3450],
    ],
    ['bulgari'],
  ),
  buildHouse(
    'van_cleef',
    'Van Cleef & Arpels',
    'Pháp',
    'jewelry_watches',
    'Alhambra Clover · Onyx & Mother-of-Pearl · High Jewelry',
    '$2.600 – $54.000',
    [
      ['Van Cleef Vintage Alhambra 5-Motif Bracelet', 'jewelry', 'Vòng tay cỏ 4 lá', 'Vàng 18K + Đá mã não đen Onyx tự nhiên', 'Vàng 18K / Đen Onyx', 'Old Money / Idol Favorite', 'House Icon', 5150],
      ['Van Cleef Vintage Alhambra Onyx Pendant', 'necklace', 'Dây chuyền cỏ 4 lá', 'Vàng 18K viền hạt + Đá Onyx đen', 'Vàng / Đen', 'Refined Charm', 'Bestseller', 3150],
      ['Van Cleef Magic Alhambra 16-Motif Long Necklace', 'necklace', 'Dây chuyền dài VIP', 'Vàng 18K + Xà cừ trắng & Onyx', 'Vàng / Trắng / Đen', 'Red Carpet High Jewelry', 'Boutique VIP', 29800],
      ['Van Cleef Perlée Clover Diamond Ring', 'jewelry', 'Nhẫn hạt vàng kim cương', 'Vàng hồng 18K chạm hạt + kim cương', 'Rose Gold / Kim cương', 'Parisian Elegance', 'Signature', 7600],
    ],
    ['vca', 'van cleef'],
  ),
  buildHouse(
    'rolex',
    'Rolex',
    'Thụy Sĩ',
    'jewelry_watches',
    'Daytona · Day-Date President · Submariner · GMT-Master II',
    '$11.500 – $125.000',
    [
      ['Rolex Cosmograph Daytona “Panda” 126500LN', 'watch', 'Đồng hồ Chronograph', 'Thép Oystersteel + vành Cerachrom đen', 'Mặt Trắng / Vành Đen', 'Global Grail', 'Waitlist Icon', 32500],
      ['Rolex Day-Date 40 “President” Olive Dial', 'watch', 'Đồng hồ Vàng Hồng 18K', 'Vàng Everose 18K nguyên khối + mặt xanh Olive', 'Rose Gold / Olive', 'CEO & Superstar', 'President Bracelet', 56000],
      ['Rolex Submariner Date “Starbucks”', 'watch', 'Đồng hồ lặn biểu tượng', 'Thép 904L + vành gốm xanh lá', 'Đen / Xanh Lá', 'Sport Classic', 'Certified Chronometer', 16800],
      ['Rolex GMT-Master II “Pepsi” Jubilee', 'watch', 'Đồng hồ 2 múi giờ', 'Vành gốm đỏ-xanh + dây Jubilee 5 mối', 'Đỏ Xanh / Thép', 'World Tour Jet-Set', 'Collector', 22500],
      ['Rolex Daytona Platinum Ice Blue', 'watch', 'Đồng hồ Bạch kim 950', 'Bạch kim nguyên khối 950 + mặt xanh băng', 'Bạch Kim / Ice Blue', 'Ultra-VIP Watch', 'Top Tier', 118000],
    ],
  ),
  buildHouse(
    'audemars_piguet',
    'Audemars Piguet',
    'Thụy Sĩ',
    'jewelry_watches',
    'Royal Oak · Offshore · Frosted Gold · Openworked',
    '$36.000 – $260.000',
    [
      ['AP Royal Oak “Jumbo” Extra-Thin 16202ST', 'watch', 'Đồng hồ bát giác huyền thoại', 'Thép hoàn thiện xước thủ công + mặt Petite Tapisserie xanh', 'Thép / Xanh Bleu Nuit', 'Holy Trinity Grail', 'Allocation Only', 74000],
      ['AP Royal Oak Chronograph 41 Rose Gold', 'watch', 'Đồng hồ vàng hồng 18K', 'Vàng hồng 18K + mặt đen Tapisserie', 'Rose Gold / Đen', 'Superstar Flex', 'Flagship', 98000],
      ['AP Royal Oak Frosted Gold 37/41mm', 'watch', 'Đồng hồ vàng chạm tuyết', 'Vàng trắng 18K đánh búa Florentine lấp lánh', 'Frosted White Gold', 'Stage Spotlight', 'Carolina Bucci Craft', 115000],
      ['AP Royal Oak Double Balance Wheel Openworked', 'watch', 'Đồng hồ lộ cơ Skeleton', 'Gốm đen Ceramic lộ toàn bộ máy cơ', 'Đen Ceramic / Lộ cơ', 'Billionaire Grail', 'Haute Horlogerie', 225000],
    ],
    ['ap', 'royal oak'],
  ),
  buildHouse(
    'patek_philippe',
    'Patek Philippe',
    'Thụy Sĩ',
    'jewelry_watches',
    'Nautilus · Aquanaut · Calatrava · Grand Complications',
    '$38.000 – $320.000',
    [
      ['Patek Philippe Nautilus 5811/1G White Gold', 'watch', 'Đồng hồ Nautilus 41mm', 'Vàng trắng 18K + mặt xanh chuyển sắc đen', 'Vàng Trắng / Sunburst Blue', 'Apex Collector', 'Holy Trinity', 148000],
      ['Patek Philippe Nautilus 5712/1A Moonphase', 'watch', 'Đồng hồ lịch tuần trăng', 'Thép + chỉ báo năng lượng & Moonphase', 'Thép / Xám Xanh', 'Connoisseur Icon', 'Rare', 118000],
      ['Patek Philippe Aquanaut 5167A / 5164R', 'watch', 'Đồng hồ thể thao sang trọng', 'Vàng hồng 18K + dây cao su Tropical nâu', 'Rose Gold / Nâu', 'Modern Mogul', 'VIP Favorite', 92000],
      ['Patek Philippe Calatrava 6119R Dress Watch', 'watch', 'Đồng hồ Dress cổ điển', 'Vàng hồng 18K vành Clous de Paris + dây cá sấu', 'Vàng Hồng / Đen', 'Quiet Old Money', 'Geneva Classic', 39500],
    ],
    ['patek', 'nautilus'],
  ),
  buildHouse(
    'richard_mille',
    'Richard Mille',
    'Thụy Sĩ',
    'jewelry_watches',
    'Ultra-Light Carbon TPT · Tourbillon · Mega-Star Horology',
    '$185.000 – $580.000',
    [
      ['Richard Mille RM 67-02 Extra Flat Carbon', 'watch', 'Đồng hồ siêu nhẹ 32g', 'Carbon TPT & Quartz TPT + dây thể thao co giãn', 'Đen / Đỏ / Trắng', 'Ultra-Rich Athlete & Star', 'Boutique VIP', 285000],
      ['Richard Mille RM 055 Bubba Watson White', 'watch', 'Đồng hồ gốm trắng lộ cơ', 'Vành ATZ White Ceramic + máy cơ Titanium', 'Trắng / Lộ Cơ', 'Headline Flex', 'Collector Icon', 345000],
      ['Richard Mille RM 11-03 Flyback Chronograph', 'watch', 'Đồng hồ bấm giờ vàng hồng', 'Vàng hồng 18K + Carbon TPT lộ cơ đa tầng', 'Rose Gold / Carbon', 'Mega-Star Statement', 'Rare Auction', 420000],
      ['Richard Mille RM 07-01 Snow-Set Diamonds', 'watch', 'Đồng hồ đính kim cương', 'Carbon TPT nạm kim cương kiểu tuyết rơi', 'Đen Carbon / Kim cương', 'Red Carpet Apex', 'High Horology', 245000],
    ],
    ['rm'],
  ),
];

export function makeMcOwnHouseId(companyName?: string): string {
  const slug = (companyName || 'wavy_maison')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 32);
  return `mc_house_${slug || 'wavy_maison'}`;
}

export function inferWardrobeSlotFromProductItem(
  item: Pick<ShowbizVentureProductItem, 'productType' | 'subStyle' | 'name' | 'labCategory' | 'itemTypeLabel'>,
): ShowbizWardrobeSlot {
  const hay = `${item.name || ''} ${item.itemTypeLabel || ''} ${item.subStyle || ''}`.toLowerCase();
  if (/(đồng hồ|watch|chronograph|rolex|nautilus|royal oak|tourbillon)/i.test(hay)) {
    return 'watch';
  }
  if (/(kính|shades|sunglasses|eyewear|optical|gọng)/i.test(hay)) {
    return 'eyewear';
  }
  if (/(dây chuyền|necklace|chain|pendant|vòng cổ|choker|mặt dây)/i.test(hay)) {
    return 'necklace';
  }
  if (
    item.labCategory === 'jewelry' ||
    /(nhẫn|ring|khuyên tai|bông tai|earring|vòng tay|lắc tay|bracelet|bangle|cuff|grillz|charm|brooch|ghim cài|trang sức|jewelry)/i.test(
      hay,
    )
  ) {
    return 'jewelry';
  }
  if (
    item.labCategory === 'footwear' ||
    item.productType === 'shoes' ||
    /(giày|sneaker|boots|loafer|runner|footwear|tabi|trainer|heel|clog|mule)/i.test(hay)
  ) {
    return 'footwear';
  }
  if (item.labCategory === 'apparel') {
    return 'clothing';
  }
  if (
    item.productType === 'accessories' ||
    /(túi|bag|cap|mũ|nón|belt|thắt lưng|scarf|khăn|trunk|box|ví)/i.test(hay)
  ) {
    return 'accessory';
  }
  return 'clothing';
}

export function resolveFashionHouseTarget(
  economy: ShowbizEconomyState,
  preferredHouseId?: string,
  preferredHouseName?: string,
): { brandId: string; brandName: string } {
  if (preferredHouseId) {
    const real = REAL_FASHION_HOUSES.find((h) => h.id === preferredHouseId);
    if (real) return { brandId: real.id, brandName: real.name };
    if (preferredHouseName?.trim()) {
      return { brandId: preferredHouseId, brandName: preferredHouseName.trim() };
    }
  }
  if (preferredHouseName?.trim()) {
    const q = preferredHouseName.trim().toLowerCase();
    const realByName = REAL_FASHION_HOUSES.find(
      (h) =>
        h.name.toLowerCase() === q ||
        (h.aliases || []).some((a) => a.toLowerCase() === q),
    );
    if (realByName) return { brandId: realByName.id, brandName: realByName.name };
    return {
      brandId: makeMcOwnHouseId(preferredHouseName),
      brandName: preferredHouseName.trim(),
    };
  }
  const ownName = economy.companyName?.trim() || 'Wavy Atelier';
  return {
    brandId: makeMcOwnHouseId(ownName),
    brandName: ownName,
  };
}

export function buildPublishedShopProductFromVentureItem(
  economy: ShowbizEconomyState,
  venture: ShowbizBusinessVenture,
  item: ShowbizVentureProductItem,
): ShowbizPublishedShopProduct {
  const house = resolveFashionHouseTarget(
    economy,
    item.fashionHouseId || venture.fashionHouseId,
    item.fashionHouseName || venture.fashionHouseName,
  );
  const slot = inferWardrobeSlotFromProductItem(item);
  const resolvedReleaseStatus: 'unreleased' | 'released' =
    item.releaseStatus === 'released' ? 'released' : 'unreleased';
  const resolvedSoldQty =
    resolvedReleaseStatus === 'released'
      ? Math.min(Math.max(1, Math.round(item.batchQty || 1)), Math.max(0, Math.round(item.soldQty || 0)))
      : 0;
  return {
    id: `pub_${venture.id}_${item.id}`,
    ventureId: venture.id,
    ventureName: venture.name,
    ventureItemId: item.id,
    brandId: house.brandId,
    brandName: house.brandName,
    name: item.name,
    slot,
    productType: item.productType,
    categoryLabel: item.subStyle || WARDROBE_SLOT_LABELS[slot],
    ...(item.subStyle ? { subStyle: item.subStyle } : {}),
    ...(item.material ? { material: item.material } : {}),
    ...(item.colorPattern ? { colorPattern: item.colorPattern } : {}),
    ...(item.styleVibe ? { styleVibe: item.styleVibe } : {}),
    ...(item.conceptNote ? { conceptNote: item.conceptNote } : {}),
    priceUsd: item.unitPriceUsd,
    unitCostUsd: item.unitCostUsd,
    batchQty: item.batchQty,
    soldQty: resolvedSoldQty,
    releaseStatus: resolvedReleaseStatus,
    ...(item.salesLocked === true ? { salesLocked: true } : {}),
    ...(item.imageData || item.thumbData || venture.coverImageData
      ? { imageUrl: item.imageData || item.thumbData || venture.coverImageData }
      : {}),
    ...(item.expertReview
      ? {
          expertScore: item.expertReview.overallScore,
          expertGrade: item.expertReview.grade,
        }
      : {}),
    publishedAt: Date.now(),
  };
}

/**
 * Đồng bộ sống danh sách sản phẩm đã phát hành của Main từ `ventures` sang `publishedFashionShopProducts`
 * (cập nhật tồn kho/soldQty, tên mẫu, giá bán, ảnh và nhà mốt liên kết).
 */
export function mergePublishedFashionShopProducts(
  economy: ShowbizEconomyState,
  ventures: ShowbizBusinessVenture[],
): ShowbizPublishedShopProduct[] {
  const existingMap = new Map<string, ShowbizPublishedShopProduct>();
  for (const p of economy.publishedFashionShopProducts || []) {
    existingMap.set(`${p.ventureId}::${p.ventureItemId}`, p);
  }

  const out: ShowbizPublishedShopProduct[] = [];
  const seenKeys = new Set<string>();
  const exitedVentureIds = new Set(
    ventures.filter((v) => v.status === 'exited').map((v) => v.id),
  );

  for (const v of ventures) {
    if (!Array.isArray(v.items) || v.items.length === 0) continue;
    for (const it of v.items) {
      const key = `${v.id}::${it.id}`;
      seenKeys.add(key);
      const prev = existingMap.get(key);
      const fresh = buildPublishedShopProductFromVentureItem(economy, v, it);
      out.push({
        ...fresh,
        publishedAt: prev?.publishedAt || fresh.publishedAt,
      });
    }
  }

  // Chỉ giữ lại vết sản phẩm của dự án ĐÃ THOÁI VỐN (exited) còn nằm trong ventures,
  // tuyệt đối không giữ sản phẩm mồ côi từ mẫu/BST/save đã xóa.
  for (const [key, prev] of existingMap.entries()) {
    if (!seenKeys.has(key) && exitedVentureIds.has(prev.ventureId)) {
      const rel: 'unreleased' | 'released' =
        prev.releaseStatus === 'released' ? 'released' : 'unreleased';
      out.push({
        ...prev,
        releaseStatus: rel,
        soldQty: rel === 'released' ? Math.min(prev.batchQty, Math.max(0, Math.round(prev.soldQty || 0))) : 0,
      });
    }
  }

  return out.slice(0, 160);
}

/**
 * Trả về danh sách đầy đủ các nhà mốt (36 nhà mốt có thật + nhà mốt riêng của Main nếu có phát hành hoặc đã lập công ty)
 * kèm sản phẩm đã phát hành của Main được gán đúng nhà mốt.
 */
export interface EnrichedFashionHouse extends RealFashionHouse {
  isMcOwnHouse?: boolean;
  publishedProducts: ShowbizPublishedShopProduct[];
}

function formatFlagshipPriceTierLabel(products: ShowbizPublishedShopProduct[]): string {
  if (products.length === 0) return 'Cửa hàng Flagship · Sẵn sàng niêm yết';
  const releasedCount = products.filter((p) => p.releaseStatus === 'released').length;
  const unreleasedCount = products.length - releasedCount;
  if (releasedCount > 0 && unreleasedCount > 0) {
    return `${releasedCount} đang mở bán · ${unreleasedCount} chờ ra mắt`;
  }
  if (releasedCount > 0) {
    return `${releasedCount} mẫu đang mở bán`;
  }
  return `${unreleasedCount} mẫu chờ ra mắt`;
}

export function getEnrichedFashionHouses(
  economy: ShowbizEconomyState,
): EnrichedFashionHouse[] {
  const allPublished = mergePublishedFashionShopProducts(economy, economy.ventures || []);
  const pubByBrand = new Map<string, ShowbizPublishedShopProduct[]>();
  for (const p of allPublished) {
    const arr = pubByBrand.get(p.brandId) || [];
    arr.push(p);
    pubByBrand.set(p.brandId, arr);
  }

  const houses: EnrichedFashionHouse[] = [];
  const knownIds = new Set<string>();

  // 1) Main's own Flagship Maison (always available so Main can browse their Flagship Store)
  const ownName = economy.companyName?.trim() || 'Wavy Atelier';
  const ownId = makeMcOwnHouseId(ownName);
  knownIds.add(ownId);
  const ownPubs = pubByBrand.get(ownId) || [];
  houses.push({
    id: ownId,
    name: ownName,
    aliases: [
      'flagship',
      'cua hang flagship',
      'wavys lab',
      'wavy',
      'main',
      'atelier',
      'thuong hieu cua toi',
      'cua hang cua toi',
    ],
    originCountry: 'Cửa hàng Flagship của Main',
    group: 'street_avantgarde',
    specialty: 'Bộ sưu tập & Thiết kế độc quyền Wavys LAB / thương hiệu của Main',
    priceTierLabel: formatFlagshipPriceTierLabel(ownPubs),
    items: [],
    isMcOwnHouse: true,
    publishedProducts: ownPubs,
  });

  // 2) 36 Real-world fashion houses
  for (const h of REAL_FASHION_HOUSES) {
    knownIds.add(h.id);
    houses.push({
      ...h,
      publishedProducts: pubByBrand.get(h.id) || [],
    });
  }

  // 3) Any extra custom brand name linked by player's published items
  for (const [brandId, list] of pubByBrand.entries()) {
    if (knownIds.has(brandId) || list.length === 0) continue;
    knownIds.add(brandId);
    houses.push({
      id: brandId,
      name: list[0].brandName,
      aliases: ['flagship', 'cua hang flagship', 'wavys lab'],
      originCountry: 'Cửa hàng Flagship liên kết',
      group: 'street_avantgarde',
      specialty: 'Thương hiệu & gian hàng Flagship liên kết dự án của Main',
      priceTierLabel: formatFlagshipPriceTierLabel(list),
      items: [],
      isMcOwnHouse: true,
      publishedProducts: list,
    });
  }

  // 4) Any custom fashion venture storefront even before adding items so opening it never fails
  for (const v of economy.ventures || []) {
    const targetId = v.fashionHouseId?.trim();
    if (!targetId || knownIds.has(targetId)) continue;
    knownIds.add(targetId);
    const list = pubByBrand.get(targetId) || [];
    houses.push({
      id: targetId,
      name: v.fashionHouseName?.trim() || v.name || ownName,
      aliases: ['flagship', 'cua hang flagship', 'wavys lab'],
      originCountry: 'Cửa hàng Flagship liên kết',
      group: 'street_avantgarde',
      specialty: `Gian hàng Flagship của dự án ${v.name}`,
      priceTierLabel: formatFlagshipPriceTierLabel(list),
      items: [],
      isMcOwnHouse: true,
      publishedProducts: list,
    });
  }

  return houses;
}

export function findMatchingEnrichedHouse(
  houses: EnrichedFashionHouse[],
  targetHouseId?: string | null,
): EnrichedFashionHouse | null {
  if (!targetHouseId) return null;
  const exact = houses.find((h) => h.id === targetHouseId);
  if (exact) return exact;
  if (targetHouseId.startsWith('mc_')) {
    return houses.find((h) => h.isMcOwnHouse) || null;
  }
  return null;
}

export interface FlagshipStoreSummary {
  ownHouseId: string;
  ownHouseName: string;
  totalItems: number;
  releasedCount: number;
  unreleasedCount: number;
  totalSoldUnits: number;
  totalBatchUnits: number;
  linkedHousesCount: number;
}

export function getFlagshipStoreSummary(
  economy: ShowbizEconomyState,
): FlagshipStoreSummary {
  const ownName = economy.companyName?.trim() || 'Wavy Atelier';
  const ownId = makeMcOwnHouseId(ownName);
  const allPublished = mergePublishedFashionShopProducts(economy, economy.ventures || []);
  let releasedCount = 0;
  let unreleasedCount = 0;
  let totalSoldUnits = 0;
  let totalBatchUnits = 0;
  const linkedHouseIds = new Set<string>([ownId]);

  for (const p of allPublished) {
    linkedHouseIds.add(p.brandId);
    totalBatchUnits += Math.max(0, Math.round(p.batchQty || 0));
    if (p.releaseStatus === 'released') {
      releasedCount += 1;
      totalSoldUnits += Math.max(0, Math.round(p.soldQty || 0));
    } else {
      unreleasedCount += 1;
    }
  }

  return {
    ownHouseId: ownId,
    ownHouseName: ownName,
    totalItems: allPublished.length,
    releasedCount,
    unreleasedCount,
    totalSoldUnits,
    totalBatchUnits,
    linkedHousesCount: linkedHouseIds.size,
  };
}

function applySlotEquipRules(
  wardrobe: ShowbizWardrobeItem[],
  targetId: string,
  wantEquipped: boolean,
): ShowbizWardrobeItem[] {
  const target = wardrobe.find((x) => x.id === targetId);
  if (!target) return wardrobe;

  if (!wantEquipped) {
    return wardrobe.map((x) => (x.id === targetId ? { ...x, equipped: false } : x));
  }

  const maxForSlot = WARDROBE_SLOT_MAX_EQUIPPED[target.slot] || 1;
  const currentlyEquippedInSlot = wardrobe.filter(
    (x) => x.slot === target.slot && x.equipped && x.id !== targetId,
  );

  // If slot is full, unequip the oldest item(s) in that slot
  const idsToUnequip = new Set<string>();
  if (currentlyEquippedInSlot.length >= maxForSlot) {
    const excessCount = currentlyEquippedInSlot.length - maxForSlot + 1;
    const sortedOldestFirst = [...currentlyEquippedInSlot].sort(
      (a, b) => a.acquiredAt - b.acquiredAt,
    );
    for (let i = 0; i < excessCount && i < sortedOldestFirst.length; i += 1) {
      idsToUnequip.add(sortedOldestFirst[i].id);
    }
  }

  return wardrobe.map((x) => {
    if (x.id === targetId) return { ...x, equipped: true };
    if (idsToUnequip.has(x.id)) return { ...x, equipped: false };
    return x;
  });
}

export function buyFashionShopItem(
  economy: ShowbizEconomyState,
  item: FashionShopCatalogItem,
  account: ShowbizBankAccountMode,
  options?: { autoEquip?: boolean },
): { ok: true; nextEconomy: ShowbizEconomyState; wardrobeItem: ShowbizWardrobeItem } | { ok: false; error: string } {
  const balance =
    account === 'company' ? economy.companyBalanceUsd : economy.personalBalanceUsd;
  if (item.priceUsd > balance + 0.01) {
    return {
      ok: false,
      error: `Số dư tài khoản ${account === 'company' ? 'Công ty' : 'Cá nhân'} không đủ mua "${item.name}" (cần $${item.priceUsd.toLocaleString('en-US')}, hiện có $${Math.floor(balance).toLocaleString('en-US')}).`,
    };
  }

  const now = Date.now();
  const wardrobeItem: ShowbizWardrobeItem = {
    id: `witem_${now}_${Math.random().toString(36).slice(2, 6)}`,
    name: item.name,
    brandId: item.brandId,
    brandName: item.brandName,
    slot: item.slot,
    categoryLabel: item.categoryLabel,
    styleVibe: item.styleVibe,
    material: item.material,
    colorPattern: item.colorPattern,
    editionLabel: item.editionLabel,
    priceUsd: item.priceUsd,
    equipped: false,
    source: 'fashion_shop',
    acquiredAt: now,
  };

  let nextWardrobe = [wardrobeItem, ...(economy.wardrobe || [])].slice(0, 180);
  if (options?.autoEquip) {
    nextWardrobe = applySlotEquipRules(nextWardrobe, wardrobeItem.id, true);
  }

  const tx: ShowbizBankTransaction = {
    id: `sb_tx_fshop_${now}_${Math.random().toString(36).slice(2, 5)}`,
    account,
    type: 'expense',
    title: `Mua đồ ${item.brandName}: ${item.name}`,
    amountUsd: -Number(item.priceUsd.toFixed(2)),
    note: `${WARDROBE_SLOT_LABELS[item.slot]} · ${item.categoryLabel} (${item.editionLabel})`.slice(0, 140),
    createdAt: now,
  };

  return {
    ok: true,
    wardrobeItem: nextWardrobe.find((x) => x.id === wardrobeItem.id) || wardrobeItem,
    nextEconomy: {
      ...economy,
      personalBalanceUsd:
        account === 'personal'
          ? Number((economy.personalBalanceUsd - item.priceUsd).toFixed(2))
          : economy.personalBalanceUsd,
      companyBalanceUsd:
        account === 'company'
          ? Number((economy.companyBalanceUsd - item.priceUsd).toFixed(2))
          : economy.companyBalanceUsd,
      wardrobe: nextWardrobe,
      transactions: [tx, ...economy.transactions].slice(0, 120),
    },
  };
}

export function claimPublishedProductToWardrobe(
  economy: ShowbizEconomyState,
  product: ShowbizPublishedShopProduct,
  options?: { autoEquip?: boolean },
): { nextEconomy: ShowbizEconomyState; wardrobeItem: ShowbizWardrobeItem; alreadyOwned: boolean } {
  const existing = (economy.wardrobe || []).find(
    (w) => w.ventureItemId && w.ventureItemId === product.ventureItemId,
  );
  if (existing) {
    const nextWardrobe = options?.autoEquip
      ? applySlotEquipRules(economy.wardrobe || [], existing.id, true)
      : economy.wardrobe || [];
    return {
      alreadyOwned: true,
      wardrobeItem: nextWardrobe.find((w) => w.id === existing.id) || existing,
      nextEconomy: { ...economy, wardrobe: nextWardrobe },
    };
  }

  const now = Date.now();
  const wardrobeItem: ShowbizWardrobeItem = {
    id: `witem_pub_${now}_${Math.random().toString(36).slice(2, 6)}`,
    name: product.name,
    brandId: product.brandId,
    brandName: product.brandName,
    slot: product.slot,
    categoryLabel: product.categoryLabel,
    ...(product.styleVibe ? { styleVibe: product.styleVibe } : {}),
    ...(product.material ? { material: product.material } : {}),
    ...(product.colorPattern ? { colorPattern: product.colorPattern } : {}),
    editionLabel: product.expertGrade
      ? `Artist Sample · Hạng ${product.expertGrade}`
      : 'Artist Sample',
    priceUsd: product.priceUsd,
    equipped: false,
    ...(product.imageUrl ? { imageUrl: product.imageUrl } : {}),
    notes: product.conceptNote || `Mẫu phát hành từ dự án "${product.ventureName}"`,
    source: 'mc_venture_release',
    ventureId: product.ventureId,
    ventureItemId: product.ventureItemId,
    acquiredAt: now,
  };

  let nextWardrobe = [wardrobeItem, ...(economy.wardrobe || [])].slice(0, 180);
  if (options?.autoEquip) {
    nextWardrobe = applySlotEquipRules(nextWardrobe, wardrobeItem.id, true);
  }

  return {
    alreadyOwned: false,
    wardrobeItem: nextWardrobe.find((w) => w.id === wardrobeItem.id) || wardrobeItem,
    nextEconomy: {
      ...economy,
      wardrobe: nextWardrobe,
    },
  };
}

export function addCustomWardrobeItem(
  economy: ShowbizEconomyState,
  input: {
    name: string;
    brandName: string;
    slot: ShowbizWardrobeSlot;
    categoryLabel?: string;
    material?: string;
    colorPattern?: string;
    styleVibe?: string;
    priceUsd?: number;
    imageUrl?: string;
    notes?: string;
    autoEquip?: boolean;
  },
): ShowbizEconomyState {
  const cleanName = input.name.trim().slice(0, 90);
  if (!cleanName) return economy;
  const house = resolveFashionHouseTarget(economy, undefined, input.brandName.trim() || economy.companyName);
  const now = Date.now();
  const item: ShowbizWardrobeItem = {
    id: `witem_custom_${now}_${Math.random().toString(36).slice(2, 6)}`,
    name: cleanName,
    brandId: house.brandId,
    brandName: input.brandName.trim().slice(0, 64) || house.brandName,
    slot: input.slot,
    categoryLabel: input.categoryLabel?.trim().slice(0, 48) || WARDROBE_SLOT_LABELS[input.slot],
    ...(input.material?.trim() ? { material: input.material.trim().slice(0, 120) } : {}),
    ...(input.colorPattern?.trim() ? { colorPattern: input.colorPattern.trim().slice(0, 120) } : {}),
    ...(input.styleVibe?.trim() ? { styleVibe: input.styleVibe.trim().slice(0, 120) } : {}),
    priceUsd: Math.max(0, Math.round(Number(input.priceUsd) || 0)),
    equipped: false,
    ...(input.imageUrl?.trim() ? { imageUrl: input.imageUrl.trim() } : {}),
    ...(input.notes?.trim() ? { notes: input.notes.trim().slice(0, 220) } : {}),
    source: 'custom_wardrobe',
    acquiredAt: now,
  };
  let nextWardrobe = [item, ...(economy.wardrobe || [])].slice(0, 180);
  if (input.autoEquip) {
    nextWardrobe = applySlotEquipRules(nextWardrobe, item.id, true);
  }
  return {
    ...economy,
    wardrobe: nextWardrobe,
  };
}

export function toggleEquipWardrobeItem(
  economy: ShowbizEconomyState,
  itemId: string,
): ShowbizEconomyState {
  const list = economy.wardrobe || [];
  const target = list.find((x) => x.id === itemId);
  if (!target) return economy;
  return {
    ...economy,
    wardrobe: applySlotEquipRules(list, itemId, !target.equipped),
  };
}

export function updateWardrobeItemImage(
  economy: ShowbizEconomyState,
  itemId: string,
  imageUrl?: string,
): ShowbizEconomyState {
  const list = economy.wardrobe || [];
  return {
    ...economy,
    wardrobe: list.map((x) =>
      x.id === itemId
        ? {
            ...x,
            imageUrl: imageUrl?.trim() || undefined,
          }
        : x,
    ),
  };
}

export function removeWardrobeItem(
  economy: ShowbizEconomyState,
  itemId: string,
): ShowbizEconomyState {
  return {
    ...economy,
    wardrobe: (economy.wardrobe || []).filter((x) => x.id !== itemId),
  };
}

export function buildWardrobeOutfitStoryPrompt(
  mcName: string,
  equippedItems: ShowbizWardrobeItem[],
): string {
  if (equippedItems.length === 0) {
    return `[Cập nhật Trang phục — Điện thoại Showbiz]\n${mcName} đang chọn outfit cho lịch trình sắp tới.`;
  }
  const lines = equippedItems.map((it) => {
    const details = [it.material, it.colorPattern, it.styleVibe].filter(Boolean).join(' · ');
    const tag = it.source === 'mc_venture_release' ? ' [Thiết kế/BST riêng của Main]' : '';
    return `- ${WARDROBE_SLOT_LABELS[it.slot]}: ${it.brandName} — ${it.name}${tag}${details ? ` (${details})` : ''}${it.priceUsd > 0 ? ` · ~$${it.priceUsd.toLocaleString('en-US')}` : ''}`;
  });
  return `[Cập nhật Trang phục & Trang bị đang mang — Điện thoại Showbiz]\n${mcName} vừa lên đồ với bộ trang phục & phụ kiện sau:\n${lines.join('\n')}\nHãy miêu tả đúng diện mạo, thương hiệu, đồng hồ/trang sức/kính/giày và phản ứng tự nhiên của NPC, stylist, paparazzi hoặc fan khi nhìn thấy outfit này của ${mcName}.`;
}
