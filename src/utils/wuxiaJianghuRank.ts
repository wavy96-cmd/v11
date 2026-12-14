import type { MvuRelationItem, MvuSnapshot, MvuTechniqueItem } from '../types/ark';

export interface WuxiaMasterRealmTier {
  level: number; // 1..27
  name: string;
  aliases: string[];
  minLayer: number; // Equivalent reference layer range
  maxLayer: number;
}

/**
 * Full Cửu Âm Chân Kinh realm hierarchy (25 core tiers + 2 supreme Jianghu tiers:
 * Thâm Bất Khả Trắc [26] and Phản Phác Quy Chân [27]).
 */
export const WUXIA_MASTER_REALMS: WuxiaMasterRealmTier[] = [
  { level: 1, name: 'Bất Kham Nhất Kích', aliases: ['bat kham nhat kich'], minLayer: 1, maxLayer: 5 },
  { level: 2, name: 'Sơ Học Sạ Luyện', aliases: ['so hoc sa luyen', 'so hoc xa luyen'], minLayer: 6, maxLayer: 10 },
  { level: 3, name: 'Sơ Khuy Môn Kính', aliases: ['so khuy mon kinh'], minLayer: 11, maxLayer: 14 },
  { level: 4, name: 'Lược Hữu Tiểu Thành', aliases: ['luoc huu tieu thanh'], minLayer: 15, maxLayer: 17 },
  { level: 5, name: 'Giá Khinh Tựu Thục', aliases: ['gia khinh tuu thuc', 'gia kinh tuu thuc'], minLayer: 18, maxLayer: 19 },
  { level: 6, name: 'Dung Hội Quán Thông', aliases: ['dung hoi quan thong'], minLayer: 20, maxLayer: 22 },
  { level: 7, name: 'Lô Hỏa Thuần Thanh', aliases: ['lo hoa thuan thanh'], minLayer: 23, maxLayer: 24 },
  { level: 8, name: 'Kỳ Tài Xuất Chúng', aliases: ['ky tai xuat chung'], minLayer: 25, maxLayer: 26 },
  { level: 9, name: 'Thần Hồ Kỳ Kỹ', aliases: ['than ho ky ky'], minLayer: 27, maxLayer: 28 },
  { level: 10, name: 'Xuất Thần Nhập Hóa', aliases: ['xuat than nhap hoa'], minLayer: 29, maxLayer: 30 },
  { level: 11, name: 'Ngạo Thị Quần Hùng', aliases: ['ngao thi quan hung'], minLayer: 31, maxLayer: 31 },
  { level: 12, name: 'Đăng Phong Tạo Cực', aliases: ['dang phong tao cuc'], minLayer: 32, maxLayer: 33 },
  { level: 13, name: 'Vô Dữ Luận Tỉ', aliases: ['vo du luan ti', 'vo du luan ty'], minLayer: 34, maxLayer: 35 },
  { level: 14, name: 'Sở Hướng Phí Mị', aliases: ['so huong phi mi'], minLayer: 36, maxLayer: 38 },
  { level: 15, name: 'Nhất Đại Tôn Sư', aliases: ['nhat dai ton su'], minLayer: 39, maxLayer: 43 },
  { level: 16, name: 'Thần Công Cái Thế', aliases: ['than cong cai the'], minLayer: 44, maxLayer: 48 },
  { level: 17, name: 'Cử Thế Vô Song', aliases: ['cu the vo song'], minLayer: 49, maxLayer: 53 },
  { level: 18, name: 'Kinh Thế Hãi Tục', aliases: ['kinh the hai tuc'], minLayer: 54, maxLayer: 58 },
  { level: 19, name: 'Kinh Thiên Động Địa', aliases: ['kinh thien dong dia'], minLayer: 59, maxLayer: 61 },
  { level: 20, name: 'Chấn Cổ Thước Kim', aliases: ['chan co thuoc kim'], minLayer: 62, maxLayer: 64 },
  { level: 21, name: 'Siêu Phàm Nhập Thánh', aliases: ['sieu pham nhap thanh'], minLayer: 65, maxLayer: 66 },
  { level: 22, name: 'Uy Trấn Hoàn Vũ', aliases: ['uy tran hoan vu'], minLayer: 67, maxLayer: 69 },
  { level: 23, name: 'Vô Tiền Khoáng Hậu', aliases: ['vo tien khoang hau'], minLayer: 70, maxLayer: 71 },
  { level: 24, name: 'Thiên Nhân Hợp Nhất', aliases: ['thien nhan hop nhat'], minLayer: 72, maxLayer: 74 },
  { level: 25, name: 'Thâm Tàng Bất Lộ', aliases: ['tham tang bat lo'], minLayer: 75, maxLayer: 81 },
  { level: 26, name: 'Thâm Bất Khả Trắc', aliases: ['tham bat kha trac'], minLayer: 82, maxLayer: 85 },
  { level: 27, name: 'Phản Phác Quy Chân', aliases: ['phan phac quy chan', 'phan phat quy chan'], minLayer: 86, maxLayer: 99 },
];

export type WuxiaInnerArtSystemId =
  | 'jianghu_g1'
  | 'jianghu_g2'
  | 'jianghu_g3'
  | 'jianghu_g4'
  | 'jianghu_g5'
  | 'force_hidden'
  | 'sect_n1'
  | 'sect_n2'
  | 'sect_n3'
  | 'sect_n4'
  | 'sect_n5'
  | 'sect_n6';

export interface WuxiaInnerArtSpec {
  canonicalName: string;
  system: WuxiaInnerArtSystemId;
  systemLabel: string;
  factionHint?: string;
  maxLayer: number;
  aliases: string[];
  excludePatterns?: RegExp[];
}

export interface JianghuHighTierInnerArtSpec {
  canonicalName: string;
  aliases: string[];
  excludePatterns?: RegExp[];
}

export interface JianghuInnerArtRankTier {
  realmLevel: number; // 1..27 on WUXIA_MASTER_REALMS
  realmName: string;
  minLayer: number;
  maxLayer: number;
}

function makeTier(
  realmLevel: number,
  minLayer: number,
  maxLayer: number,
): JianghuInnerArtRankTier {
  const master = getMasterRealmByLevel(realmLevel);
  return {
    realmLevel: master.level,
    realmName: master.name,
    minLayer,
    maxLayer,
  };
}

// ============================================================================
// HỆ 1 — NỘI CÔNG GIANG HỒ (5 NHÓM MỐC TẦNG CHUẨN GOSU)
// ============================================================================

/**
 * Nhóm 1: Tử Hà Công, Nghịch Thiên Tà Công, Ngũ Hành Tâm Pháp, Vô Vọng Thần Công,
 * Tàn Dương Công Quyết, Bắc Minh Thần Công, Cửu Âm Chân Kinh, Cửu Dương Thần Công.
 */
export const JIANGHU_G1_TIERS: JianghuInnerArtRankTier[] = [
  makeTier(7, 1, 3),    // Lô Hỏa Thuần Thanh
  makeTier(8, 4, 8),    // Kỳ Tài Xuất Chúng
  makeTier(9, 9, 13),   // Thần Hồ Kỳ Kỹ
  makeTier(10, 14, 18), // Xuất Thần Nhập Hóa
  makeTier(11, 19, 23), // Ngạo Thị Quần Hùng
  makeTier(12, 24, 28), // Đăng Phong Tạo Cực
  makeTier(13, 29, 33), // Vô Dữ Luận Tỉ
  makeTier(14, 34, 38), // Sở Hướng Phí Mị
  makeTier(15, 39, 43), // Nhất Đại Tôn Sư
  makeTier(16, 44, 48), // Thần Công Cái Thế
  makeTier(17, 49, 53), // Cử Thế Vô Song
  makeTier(18, 54, 58), // Kinh Thế Hãi Tục
  makeTier(19, 59, 61), // Kinh Thiên Động Địa
  makeTier(20, 62, 64), // Chấn Cổ Thước Kim
  makeTier(21, 65, 66), // Siêu Phàm Nhập Thánh
  makeTier(22, 67, 69), // Uy Trấn Hoàn Vũ
  makeTier(23, 70, 71), // Vô Tiền Khoáng Hậu
  makeTier(24, 72, 74), // Thiên Nhân Hợp Nhất
  makeTier(25, 75, 81), // Thâm Tàng Bất Lộ
  makeTier(26, 82, 85), // Thâm Bất Khả Trắc
  makeTier(27, 86, 999), // Phản Phác Quy Chân
];

// Backwards-compatible alias
export const JIANGHU_INNER_ART_21_TIERS: JianghuInnerArtRankTier[] = JIANGHU_G1_TIERS;

/**
 * Nhóm 2: Hỗn Nguyên Công (1..38 riêng, từ 39+ giống Nhóm 1).
 */
export const JIANGHU_G2_TIERS: JianghuInnerArtRankTier[] = [
  makeTier(1, 1, 5),
  makeTier(2, 6, 10),
  makeTier(3, 11, 14),
  makeTier(4, 15, 17),
  makeTier(5, 18, 19),
  makeTier(6, 20, 22),
  makeTier(7, 23, 24),
  makeTier(8, 25, 26),
  makeTier(9, 27, 28),
  makeTier(10, 29, 30),
  makeTier(11, 31, 31),
  makeTier(12, 32, 33),
  makeTier(13, 34, 35),
  makeTier(14, 36, 38),
  ...JIANGHU_G1_TIERS.filter((t) => t.minLayer >= 39),
];

/**
 * Nhóm 3: Huyết Đao Kinh, Huyết Hải Ma Đao Lục, Độc Thiềm Công, Băng Tâm Quyết
 * (1..23 riêng, từ 24+ giống Nhóm 1).
 */
export const JIANGHU_G3_TIERS: JianghuInnerArtRankTier[] = [
  makeTier(1, 1, 2),
  makeTier(2, 3, 4),
  makeTier(3, 5, 5),
  makeTier(4, 6, 7),
  makeTier(5, 8, 9),
  makeTier(6, 10, 10),
  makeTier(7, 11, 13),
  makeTier(8, 14, 15),
  makeTier(9, 16, 18),
  makeTier(10, 19, 20),
  makeTier(11, 21, 23),
  ...JIANGHU_G1_TIERS.filter((t) => t.minLayer >= 24),
];

/**
 * Nhóm 4: Hấp Tinh Đại Pháp.
 */
export const JIANGHU_G4_TIERS: JianghuInnerArtRankTier[] = [
  makeTier(9, 1, 3),    // Thần Hồ Kỳ Kỹ
  makeTier(10, 4, 8),   // Xuất Thần Nhập Hóa
  makeTier(11, 9, 13),  // Ngạo Thị Quần Hùng
  makeTier(12, 14, 18), // Đăng Phong Tạo Cực
  makeTier(13, 19, 23), // Vô Dữ Luận Tỉ
  makeTier(14, 24, 28), // Sở Hướng Phí Mị
  makeTier(15, 29, 33), // Nhất Đại Tôn Sư
  makeTier(16, 34, 38), // Thần Công Cái Thế
  makeTier(17, 39, 43), // Cử Thế Vô Song
  makeTier(18, 44, 999), // Kinh Thế Hãi Tục (44–48+)
];

/**
 * Nhóm 5: Quỳ Hoa Bảo Điển.
 */
export const JIANGHU_G5_TIERS: JianghuInnerArtRankTier[] = [
  makeTier(13, 1, 3),   // Vô Dữ Luận Tỉ
  makeTier(14, 4, 8),   // Sở Hướng Phí Mị
  makeTier(15, 9, 13),  // Nhất Đại Tôn Sư
  makeTier(16, 14, 18), // Thần Công Cái Thế
  makeTier(17, 19, 23), // Cử Thế Vô Song
  makeTier(18, 24, 999), // Kinh Thế Hãi Tục (24–28+)
];

// ============================================================================
// HỆ 2 — NỘI CÔNG THẾ LỰC & THẬP ĐẠI ẨN THẾ (CHUẨN GOSU 1..86)
// ============================================================================

export const FORCE_HIDDEN_TIERS: JianghuInnerArtRankTier[] = [
  makeTier(1, 1, 2),    // Bất Kham Nhất Kích
  makeTier(2, 3, 4),    // Sơ Học Sạ Luyện
  makeTier(3, 5, 6),    // Sơ Khuy Môn Kính
  makeTier(4, 7, 9),    // Lược Hữu Tiểu Thành
  makeTier(5, 10, 14),  // Giá Khinh Tựu Thục
  makeTier(6, 15, 19),  // Dung Hội Quán Thông
  makeTier(7, 20, 24),  // Lô Hỏa Thuần Thanh
  makeTier(8, 25, 29),  // Kỳ Tài Xuất Chúng
  makeTier(9, 30, 34),  // Thần Hồ Kỳ Kỹ
  makeTier(10, 35, 39), // Xuất Thần Nhập Hóa
  makeTier(11, 40, 44), // Ngạo Thị Quần Hùng
  makeTier(12, 45, 49), // Đăng Phong Tạo Cực
  makeTier(13, 50, 54), // Vô Dữ Luận Tỉ
  makeTier(14, 55, 59), // Sở Hướng Phí Mị
  makeTier(15, 60, 64), // Nhất Đại Tôn Sư
  makeTier(16, 65, 69), // Thần Công Cái Thế
  makeTier(17, 70, 72), // Cử Thế Vô Song
  makeTier(18, 73, 75), // Kinh Thế Hãi Tục
  makeTier(19, 76, 78), // Kinh Thiên Động Địa
  makeTier(20, 79, 80), // Chấn Cổ Thước Kim
  makeTier(21, 81, 82), // Siêu Phàm Nhập Thánh
  makeTier(22, 83, 84), // Uy Trấn Hoàn Vũ
  makeTier(23, 85, 85), // Vô Tiền Khoáng Hậu
  makeTier(24, 86, 999), // Thiên Nhân Hợp Nhất
];

// ============================================================================
// HỆ 3 — NỘI CÔNG BÁT ĐẠI MÔN PHÁI (NỘI 1 – NỘI 6)
// ============================================================================

/** Nội 1 (Max 36 → Lô Hỏa Thuần Thanh [7]) */
export const SECT_N1_TIERS: JianghuInnerArtRankTier[] = [
  makeTier(1, 1, 5),
  makeTier(2, 6, 10),
  makeTier(3, 11, 15),
  makeTier(4, 16, 20),
  makeTier(5, 21, 25),
  makeTier(6, 26, 30),
  makeTier(7, 31, 999),
];

/** Nội 2 (Max 36 → Thần Hồ Kỳ Kỹ [9]; T13–16 → Giá Khinh Tựu Thục [5]) */
export const SECT_N2_TIERS: JianghuInnerArtRankTier[] = [
  makeTier(1, 1, 2),
  makeTier(2, 3, 5),
  makeTier(3, 6, 8),
  makeTier(4, 9, 12),
  makeTier(5, 13, 16),
  makeTier(6, 17, 21),
  makeTier(7, 22, 26),
  makeTier(8, 27, 31),
  makeTier(9, 32, 999),
];

/** Nội 3 (Max 36 → Ngạo Thị Quần Hùng [11]) */
export const SECT_N3_TIERS: JianghuInnerArtRankTier[] = [
  makeTier(1, 1, 3),
  makeTier(2, 4, 6),
  makeTier(3, 7, 9),
  makeTier(4, 10, 12),
  makeTier(5, 13, 15),
  makeTier(6, 16, 18),
  makeTier(7, 19, 21),
  makeTier(8, 22, 24),
  makeTier(9, 25, 27),
  makeTier(10, 28, 31),
  makeTier(11, 32, 999),
];

/** Nội 4 (Max 49 → Nhất Đại Tôn Sư [15]) */
export const SECT_N4_TIERS: JianghuInnerArtRankTier[] = [
  makeTier(1, 1, 3),
  makeTier(2, 4, 6),
  makeTier(3, 7, 9),
  makeTier(4, 10, 12),
  makeTier(5, 13, 15),
  makeTier(6, 16, 18),
  makeTier(7, 19, 21),
  makeTier(8, 22, 24),
  makeTier(9, 25, 28),
  makeTier(10, 29, 31),
  makeTier(11, 32, 35),
  makeTier(12, 36, 39),
  makeTier(13, 40, 42),
  makeTier(14, 43, 46),
  makeTier(15, 47, 999),
];

/** Nội 5 (Max 49 → Thần Công Cái Thế [16]) */
export const SECT_N5_TIERS: JianghuInnerArtRankTier[] = [
  makeTier(1, 1, 3),
  makeTier(2, 4, 6),
  makeTier(3, 7, 9),
  makeTier(4, 10, 12),
  makeTier(5, 13, 15),
  makeTier(6, 16, 18),
  makeTier(7, 19, 21),
  makeTier(8, 22, 24),
  makeTier(9, 25, 27),
  makeTier(10, 28, 30),
  makeTier(11, 31, 33),
  makeTier(12, 34, 36),
  makeTier(13, 37, 39),
  makeTier(14, 40, 42),
  makeTier(15, 43, 45),
  makeTier(16, 46, 999),
];

/** Nội 6 (Max 49 → Cử Thế Vô Song [17]) */
export const SECT_N6_TIERS: JianghuInnerArtRankTier[] = [
  makeTier(1, 1, 2),
  makeTier(2, 3, 5),
  makeTier(3, 6, 8),
  makeTier(4, 9, 11),
  makeTier(5, 12, 14),
  makeTier(6, 15, 17),
  makeTier(7, 18, 20),
  makeTier(8, 21, 23),
  makeTier(9, 24, 26),
  makeTier(10, 27, 29),
  makeTier(11, 30, 32),
  makeTier(12, 33, 35),
  makeTier(13, 36, 38),
  makeTier(14, 39, 41),
  makeTier(15, 42, 44),
  makeTier(16, 45, 46),
  makeTier(17, 47, 999),
];

export const WUXIA_SYSTEM_TIER_TABLES: Record<
  WuxiaInnerArtSystemId,
  JianghuInnerArtRankTier[]
> = {
  jianghu_g1: JIANGHU_G1_TIERS,
  jianghu_g2: JIANGHU_G2_TIERS,
  jianghu_g3: JIANGHU_G3_TIERS,
  jianghu_g4: JIANGHU_G4_TIERS,
  jianghu_g5: JIANGHU_G5_TIERS,
  force_hidden: FORCE_HIDDEN_TIERS,
  sect_n1: SECT_N1_TIERS,
  sect_n2: SECT_N2_TIERS,
  sect_n3: SECT_N3_TIERS,
  sect_n4: SECT_N4_TIERS,
  sect_n5: SECT_N5_TIERS,
  sect_n6: SECT_N6_TIERS,
};

// ============================================================================
// FULL 3-SYSTEM INTERNAL ART REGISTRY (CHUẨN GOSU CỬU ÂM CHÂN KINH)
// ============================================================================

export const WUXIA_ALL_INNER_ARTS: WuxiaInnerArtSpec[] = [
  // ---------- HỆ 1 — NỘI CÔNG GIANG HỒ (NHÓM 1) ----------
  {
    canonicalName: 'Bắc Minh Thần Công',
    system: 'jianghu_g1',
    systemLabel: 'Nội Công Giang Hồ · Nhóm 1',
    maxLayer: 86,
    aliases: ['bac minh than cong', 'bac minh'],
  },
  {
    canonicalName: 'Vô Vọng Thần Công',
    system: 'jianghu_g1',
    systemLabel: 'Nội Công Giang Hồ · Nhóm 1',
    maxLayer: 86,
    aliases: ['vo vong than cong', 'vo vong cong'],
  },
  {
    canonicalName: 'Tàn Dương Công Quyết',
    system: 'jianghu_g1',
    systemLabel: 'Nội Công Giang Hồ · Nhóm 1',
    maxLayer: 86,
    aliases: ['tan duong cong quyet', 'tan duong cong', 'tan duong than cong'],
  },
  {
    canonicalName: 'Tử Hà Công',
    system: 'jianghu_g1',
    systemLabel: 'Nội Công Giang Hồ · Nhóm 1',
    maxLayer: 86,
    aliases: ['tu ha cong'],
    excludePatterns: [/\btu ha than cong\b/],
  },
  {
    canonicalName: 'Nghịch Thiên Tà Công',
    system: 'jianghu_g1',
    systemLabel: 'Nội Công Giang Hồ · Nhóm 1',
    maxLayer: 86,
    aliases: ['nghich thien ta cong'],
  },
  {
    canonicalName: 'Ngũ Hành Tâm Pháp',
    system: 'jianghu_g1',
    systemLabel: 'Nội Công Giang Hồ · Nhóm 1',
    maxLayer: 86,
    aliases: ['ngu hanh tam phap'],
  },
  {
    canonicalName: 'Cửu Âm Chân Kinh',
    system: 'jianghu_g1',
    systemLabel: 'Nội Công Giang Hồ · Nhóm 1',
    maxLayer: 86,
    aliases: ['cuu am chan kinh', 'cuu am'],
    excludePatterns: [
      /\bcuu am bach cot trao\b/,
      /\bcuu am than trao\b/,
      /\bcuu am di thien\b/,
    ],
  },
  {
    canonicalName: 'Cửu Dương Thần Công',
    system: 'jianghu_g1',
    systemLabel: 'Nội Công Giang Hồ · Nhóm 1',
    maxLayer: 86,
    aliases: ['cuu duong than cong', 'cuu duong chan kinh', 'cuu duong'],
    excludePatterns: [
      /\bnga mi cuu duong\b/,
      /\bnga my cuu duong\b/,
      /\bvo dang cuu duong\b/,
      /\bthieu lam cuu duong\b/,
    ],
  },

  // ---------- HỆ 1 — NỘI CÔNG GIANG HỒ (NHÓM 2) ----------
  {
    canonicalName: 'Hỗn Nguyên Công',
    system: 'jianghu_g2',
    systemLabel: 'Nội Công Giang Hồ · Nhóm 2',
    maxLayer: 86,
    aliases: ['hon nguyen cong'],
  },

  // ---------- HỆ 1 — NỘI CÔNG GIANG HỒ (NHÓM 3) ----------
  {
    canonicalName: 'Huyết Đao Kinh',
    system: 'jianghu_g3',
    systemLabel: 'Nội Công Giang Hồ · Nhóm 3',
    maxLayer: 86,
    aliases: ['huyet dao kinh'],
  },
  {
    canonicalName: 'Huyết Hải Ma Đao Lục',
    system: 'jianghu_g3',
    systemLabel: 'Nội Công Giang Hồ · Nhóm 3',
    maxLayer: 86,
    aliases: ['huyet hai ma dao luc', 'huyet hai ma dao'],
  },
  {
    canonicalName: 'Độc Thiềm Công',
    system: 'jianghu_g3',
    systemLabel: 'Nội Công Giang Hồ · Nhóm 3',
    maxLayer: 86,
    aliases: ['doc thiem cong'],
  },
  {
    canonicalName: 'Băng Tâm Quyết',
    system: 'jianghu_g3',
    systemLabel: 'Nội Công Giang Hồ · Nhóm 3',
    maxLayer: 86,
    aliases: ['bang tam quyet'],
  },

  // ---------- HỆ 1 — NỘI CÔNG GIANG HỒ (NHÓM 4) ----------
  {
    canonicalName: 'Hấp Tinh Đại Pháp',
    system: 'jianghu_g4',
    systemLabel: 'Nội Công Giang Hồ · Nhóm 4',
    maxLayer: 49,
    aliases: ['hap tinh dai phap'],
  },

  // ---------- HỆ 1 — NỘI CÔNG GIANG HỒ (NHÓM 5) ----------
  {
    canonicalName: 'Quỳ Hoa Bảo Điển',
    system: 'jianghu_g5',
    systemLabel: 'Nội Công Giang Hồ · Nhóm 5',
    maxLayer: 49,
    aliases: ['quy hoa bao dien'],
  },

  // ---------- HỆ 2 — LỤC ĐẠI THẾ LỰC ----------
  {
    canonicalName: 'Huyền Minh Thần Công',
    system: 'force_hidden',
    systemLabel: 'Nội Công Thế Lực · Từ Gia Trang',
    factionHint: 'Từ Gia Trang',
    maxLayer: 86,
    aliases: ['huyen minh than cong'],
  },
  {
    canonicalName: 'Tam Dương Huyền Công',
    system: 'force_hidden',
    systemLabel: 'Nội Công Thế Lực · Kim Châm Thẩm Gia',
    factionHint: 'Kim Châm Thẩm Gia',
    maxLayer: 86,
    aliases: ['tam duong huyen cong'],
  },
  {
    canonicalName: 'Vạn Thú Tâm Kinh',
    system: 'force_hidden',
    systemLabel: 'Nội Công Thế Lực · Vạn Thú Sơn Trang',
    factionHint: 'Vạn Thú Sơn Trang',
    maxLayer: 86,
    aliases: ['van thu tam kinh'],
  },
  {
    canonicalName: 'Quỳ Hoa Tâm Pháp',
    system: 'force_hidden',
    systemLabel: 'Nội Công Thế Lực · Vô Căn Môn',
    factionHint: 'Vô Căn Môn',
    maxLayer: 86,
    aliases: ['quy hoa tam phap'],
  },
  {
    canonicalName: 'Minh Ngọc Thần Công',
    system: 'force_hidden',
    systemLabel: 'Nội Công Thế Lực · Di Hoa Cung',
    factionHint: 'Di Hoa Cung',
    maxLayer: 86,
    aliases: ['minh ngoc than cong'],
  },
  {
    canonicalName: 'Bích Hải Triều Sinh Khúc',
    system: 'force_hidden',
    systemLabel: 'Nội Công Thế Lực · Đào Hoa Đảo',
    factionHint: 'Đào Hoa Đảo',
    maxLayer: 86,
    aliases: ['bich hai trieu sinh khuc', 'bich hai trieu sinh'],
  },

  // ---------- HỆ 2 — NỘI 1–2 THẬP ĐẠI ẨN THẾ ----------
  {
    canonicalName: 'Ngọc Nữ Tâm Kinh',
    system: 'force_hidden',
    systemLabel: 'Nội Công Ẩn Thế · Cổ Mộ Phái',
    factionHint: 'Cổ Mộ',
    maxLayer: 86,
    aliases: ['ngoc nu tam kinh'],
  },
  {
    canonicalName: 'Cửu Âm Di Thiên',
    system: 'force_hidden',
    systemLabel: 'Nội Công Ẩn Thế · Cổ Mộ Phái',
    factionHint: 'Cổ Mộ',
    maxLayer: 86,
    aliases: ['cuu am di thien'],
  },
  {
    canonicalName: 'Hoa Sơn Tâm Pháp',
    system: 'force_hidden',
    systemLabel: 'Nội Công Ẩn Thế · Hoa Sơn Phái',
    factionHint: 'Hoa Sơn',
    maxLayer: 86,
    aliases: ['hoa son tam phap'],
  },
  {
    canonicalName: 'Tử Hà Thần Công',
    system: 'force_hidden',
    systemLabel: 'Nội Công Ẩn Thế · Hoa Sơn Phái',
    factionHint: 'Hoa Sơn',
    maxLayer: 86,
    aliases: ['tu ha than cong'],
  },
  {
    canonicalName: 'Huyết Đao Tâm Pháp',
    system: 'force_hidden',
    systemLabel: 'Nội Công Ẩn Thế · Huyết Đao Môn',
    factionHint: 'Huyết Đao Môn',
    maxLayer: 86,
    aliases: ['huyet dao tam phap'],
  },
  {
    canonicalName: 'Huyết Hải Ma Công',
    system: 'force_hidden',
    systemLabel: 'Nội Công Ẩn Thế · Huyết Đao Môn',
    factionHint: 'Huyết Đao Môn',
    maxLayer: 86,
    aliases: ['huyet hai ma cong'],
  },
  {
    canonicalName: 'Trường Phong Tâm Pháp',
    system: 'force_hidden',
    systemLabel: 'Nội Công Ẩn Thế · Trường Phong Tiêu Cục',
    factionHint: 'Trường Phong Tiêu Cục',
    maxLayer: 86,
    aliases: ['truong phong tam phap'],
  },
  {
    canonicalName: 'Phá Lãng Quyết',
    system: 'force_hidden',
    systemLabel: 'Nội Công Ẩn Thế · Trường Phong Tiêu Cục',
    factionHint: 'Trường Phong Tiêu Cục',
    maxLayer: 86,
    aliases: ['pha lang quyet'],
  },
  {
    canonicalName: 'Bát Nhã Tâm Kinh',
    system: 'force_hidden',
    systemLabel: 'Nội Công Ẩn Thế · Niệm La Bá',
    factionHint: 'Niệm La Bá',
    maxLayer: 86,
    aliases: ['bat nha tam kinh'],
  },
  {
    canonicalName: 'Niệm La Tâm Pháp',
    system: 'force_hidden',
    systemLabel: 'Nội Công Ẩn Thế · Niệm La Bá',
    factionHint: 'Niệm La Bá',
    maxLayer: 86,
    aliases: ['niem la tam phap'],
  },
  {
    canonicalName: 'Thần Thủy Tâm Pháp',
    system: 'force_hidden',
    systemLabel: 'Nội Công Ẩn Thế · Thần Thủy Cung',
    factionHint: 'Thần Thủy Cung',
    maxLayer: 86,
    aliases: ['than thuy tam phap'],
  },
  {
    canonicalName: 'Thương Lan Quyết',
    system: 'force_hidden',
    systemLabel: 'Nội Công Ẩn Thế · Thần Thủy Cung',
    factionHint: 'Thần Thủy Cung',
    maxLayer: 86,
    aliases: ['thuong lan quyet'],
  },
  {
    canonicalName: 'Ngũ Độc Tâm Kinh',
    system: 'force_hidden',
    systemLabel: 'Nội Công Ẩn Thế · Ngũ Tiên Giáo',
    factionHint: 'Ngũ Tiên Giáo',
    maxLayer: 86,
    aliases: ['ngu doc tam kinh'],
  },
  {
    canonicalName: 'Huyền Minh Độc Công',
    system: 'force_hidden',
    systemLabel: 'Nội Công Ẩn Thế · Ngũ Tiên Giáo',
    factionHint: 'Ngũ Tiên Giáo',
    maxLayer: 86,
    aliases: ['huyen minh doc cong'],
  },
  {
    canonicalName: 'Bồ Đề Tâm Pháp',
    system: 'force_hidden',
    systemLabel: 'Nội Công Ẩn Thế · Đạt Ma Phái',
    factionHint: 'Đạt Ma Phái',
    maxLayer: 86,
    aliases: ['bo de tam phap'],
  },
  {
    canonicalName: 'Kim Cang Bất Hoại Công',
    system: 'force_hidden',
    systemLabel: 'Nội Công Ẩn Thế · Đạt Ma Phái',
    factionHint: 'Đạt Ma Phái',
    maxLayer: 86,
    aliases: ['kim cang bat hoai cong', 'kim cuong bat hoai cong'],
  },
  {
    canonicalName: 'Tinh Miểu Tâm Pháp',
    system: 'force_hidden',
    systemLabel: 'Nội Công Ẩn Thế · Tinh Miểu Các',
    factionHint: 'Tinh Miểu Các',
    maxLayer: 86,
    aliases: ['tinh mieu tam phap'],
  },
  {
    canonicalName: 'Thiên Cơ Quyết',
    system: 'force_hidden',
    systemLabel: 'Nội Công Ẩn Thế · Tinh Miểu Các',
    factionHint: 'Tinh Miểu Các',
    maxLayer: 86,
    aliases: ['thien co quyet'],
  },
  {
    canonicalName: 'Thiên Luân Tâm Pháp',
    system: 'force_hidden',
    systemLabel: 'Nội Công Ẩn Thế · Thiên Luân Tự',
    factionHint: 'Thiên Luân Tự',
    maxLayer: 86,
    aliases: ['thien luan tam phap'],
  },
  {
    canonicalName: 'Phạn Âm Công',
    system: 'force_hidden',
    systemLabel: 'Nội Công Ẩn Thế · Thiên Luân Tự',
    factionHint: 'Thiên Luân Tự',
    maxLayer: 86,
    aliases: ['phan am cong'],
  },
  // ---------- HỆ 2 — TÂM PHÁP THẾ GIA & DANH MÔN CỔ ĐIỂN ----------
  {
    canonicalName: 'Tham Hợp Tâm Pháp',
    system: 'force_hidden',
    systemLabel: 'Nội Công Thế Gia · Cô Tô Mộ Dung',
    factionHint: 'Cô Tô Mộ Dung',
    maxLayer: 86,
    aliases: ['tham hop tam phap', 'tham hop chi tam phap'],
  },
  {
    canonicalName: 'Vô Lượng Tâm Pháp',
    system: 'force_hidden',
    systemLabel: 'Nội Công Thế Lực · Đại Lý · Vô Lượng Sơn',
    factionHint: 'Đại Lý',
    maxLayer: 86,
    aliases: ['vo luong tam phap'],
  },
  {
    canonicalName: 'Tiên Thiên Công',
    system: 'force_hidden',
    systemLabel: 'Nội Công Ẩn Thế · Toàn Chân Giáo',
    factionHint: 'Toàn Chân Giáo',
    maxLayer: 86,
    aliases: ['tien thien cong'],
  },
  {
    canonicalName: 'Nga Mi Cửu Dương Công',
    system: 'force_hidden',
    systemLabel: 'Nội Công Trấn Phái · Nga Mi',
    factionHint: 'Nga Mi',
    maxLayer: 86,
    aliases: ['nga mi cuu duong cong'],
  },
  {
    canonicalName: 'Bát Hoang Lục Hợp Công',
    system: 'force_hidden',
    systemLabel: 'Nội Công Ẩn Thế · Thiên Sơn Linh Thứu Cung',
    factionHint: 'Thiên Sơn',
    maxLayer: 86,
    aliases: [
      'bat hoang luc hop duy nga doc ton cong',
      'bat hoang luc hop duy nga doc ton',
      'bat hoang luc hop cong',
      'bat hoang luc hop',
    ],
  },
  {
    canonicalName: 'Tiểu Vô Tướng Công',
    system: 'force_hidden',
    systemLabel: 'Nội Công Ẩn Thế · Tiêu Dao Phái',
    factionHint: 'Tiêu Dao',
    maxLayer: 86,
    aliases: ['tieu vo tuong cong'],
  },
  {
    canonicalName: 'Hóa Công Đại Pháp',
    system: 'force_hidden',
    systemLabel: 'Nội Công Thế Lực · Tinh Túc Phái',
    factionHint: 'Tinh Túc Phái',
    maxLayer: 86,
    aliases: ['hoa cong dai phap'],
  },
  {
    canonicalName: 'Cáp Mô Công',
    system: 'force_hidden',
    systemLabel: 'Nội Công Thế Lực · Bạch Đà Sơn',
    factionHint: 'Bạch Đà Sơn',
    maxLayer: 86,
    aliases: ['cap mo cong'],
  },
  {
    canonicalName: 'Hàn Băng Chân Khí',
    system: 'force_hidden',
    systemLabel: 'Nội Công Thế Lực · Tung Sơn Phái',
    factionHint: 'Tung Sơn',
    maxLayer: 86,
    aliases: ['han bang chan khi'],
  },
  {
    canonicalName: 'Quang Minh Tâm Pháp',
    system: 'force_hidden',
    systemLabel: 'Nội Công Thế Lực · Minh Giáo',
    factionHint: 'Minh Giáo',
    maxLayer: 86,
    aliases: ['quang minh tam phap', 'thanh hoa tam phap', 'thanh hoa lenh tam phap'],
  },
  {
    canonicalName: 'Thanh Tâm Phổ Thiện Chú',
    system: 'force_hidden',
    systemLabel: 'Nội Công Thế Lực · Nhật Nguyệt Thần Giáo',
    factionHint: 'Nhật Nguyệt',
    maxLayer: 86,
    aliases: ['thanh tam pho thien chu', 'thanh tam pho thien cong', 'thanh tam pho thien'],
  },
  {
    canonicalName: 'Hằng Sơn Tâm Pháp',
    system: 'force_hidden',
    systemLabel: 'Nội Công Thế Lực · Hằng Sơn Phái',
    factionHint: 'Hằng Sơn',
    maxLayer: 86,
    aliases: ['hang son tam phap'],
  },

  // ---------- HỆ 3 — BÁT ĐẠI MÔN PHÁI · NỘI 1 (MAX 36 → LÔ HỎA THUẦN THANH) ----------
  {
    canonicalName: 'Thiền Định Công',
    system: 'sect_n1',
    systemLabel: 'Nội Công Môn Phái · Nội 1',
    factionHint: 'Thiếu Lâm',
    maxLayer: 36,
    aliases: ['thien dinh cong'],
  },
  {
    canonicalName: 'Lưỡng Nghi Hộ Tâm Công',
    system: 'sect_n1',
    systemLabel: 'Nội Công Môn Phái · Nội 1',
    factionHint: 'Võ Đang',
    maxLayer: 36,
    aliases: ['luong nghi ho tam cong'],
  },
  {
    canonicalName: 'Khí Trang Công',
    system: 'sect_n1',
    systemLabel: 'Nội Công Môn Phái · Nội 1',
    factionHint: 'Nga Mi',
    maxLayer: 36,
    aliases: ['khi trang cong'],
  },
  {
    canonicalName: 'Tiêu Dao Tâm Pháp',
    system: 'sect_n1',
    systemLabel: 'Nội Công Môn Phái · Nội 1',
    factionHint: 'Cái Bang',
    maxLayer: 36,
    aliases: ['tieu dao tam phap'],
  },
  {
    canonicalName: 'Thất Thải Độc Kinh',
    system: 'sect_n1',
    systemLabel: 'Nội Công Môn Phái · Nội 1',
    factionHint: 'Đường Môn',
    maxLayer: 36,
    aliases: ['that thai doc kinh'],
  },
  {
    canonicalName: 'Thông Tuệ Công',
    system: 'sect_n1',
    systemLabel: 'Nội Công Môn Phái · Nội 1',
    factionHint: 'Quân Tử Đường',
    maxLayer: 36,
    aliases: ['thong tue cong'],
  },
  {
    canonicalName: 'Huyền Nguyên Kinh',
    system: 'sect_n1',
    systemLabel: 'Nội Công Môn Phái · Nội 1',
    factionHint: 'Cẩm Y Vệ',
    maxLayer: 36,
    aliases: ['huyen nguyen kinh'],
  },
  {
    canonicalName: 'Song Tu Quyết',
    system: 'sect_n1',
    systemLabel: 'Nội Công Môn Phái · Nội 1',
    factionHint: 'Cực Lạc Cốc',
    maxLayer: 36,
    aliases: ['song tu quyet', 'song tu tam phap'],
  },

  // ---------- HỆ 3 — BÁT ĐẠI MÔN PHÁI · NỘI 2 (MAX 36 → THẦN HỒ KỲ KỸ) ----------
  {
    canonicalName: 'Nhị Chỉ Thiền',
    system: 'sect_n2',
    systemLabel: 'Nội Công Môn Phái · Nội 2',
    factionHint: 'Thiếu Lâm',
    maxLayer: 36,
    aliases: ['nhi chi thien'],
  },
  {
    canonicalName: 'Nội Đan Thuật',
    system: 'sect_n2',
    systemLabel: 'Nội Công Môn Phái · Nội 2',
    factionHint: 'Võ Đang',
    maxLayer: 36,
    aliases: ['noi dan thuat'],
  },
  {
    canonicalName: 'Ngũ Phù Kinh',
    system: 'sect_n2',
    systemLabel: 'Nội Công Môn Phái · Nội 2',
    factionHint: 'Nga Mi',
    maxLayer: 36,
    aliases: ['ngu phu kinh'],
  },
  {
    canonicalName: 'Ngọc Tuyết Thần Công',
    system: 'sect_n2',
    systemLabel: 'Nội Công Môn Phái · Nội 2',
    factionHint: 'Cái Bang',
    maxLayer: 36,
    aliases: ['ngoc tuyet than cong'],
  },
  {
    canonicalName: 'Ngũ Độc Kỳ Kinh',
    system: 'sect_n2',
    systemLabel: 'Nội Công Môn Phái · Nội 2',
    factionHint: 'Đường Môn',
    maxLayer: 36,
    aliases: ['ngu doc ky kinh'],
  },
  {
    canonicalName: 'Minh Ngọc Công',
    system: 'sect_n2',
    systemLabel: 'Nội Công Môn Phái · Nội 2',
    factionHint: 'Quân Tử Đường',
    maxLayer: 36,
    aliases: ['minh ngoc cong'],
    excludePatterns: [/\bminh ngoc than cong\b/],
  },
  {
    canonicalName: 'Thất Sát Tâm Kinh',
    system: 'sect_n2',
    systemLabel: 'Nội Công Môn Phái · Nội 2',
    factionHint: 'Cẩm Y Vệ',
    maxLayer: 36,
    aliases: ['that sat tam kinh'],
  },
  {
    canonicalName: 'Thiếu Dương Thần Công',
    system: 'sect_n2',
    systemLabel: 'Nội Công Môn Phái · Nội 2',
    factionHint: 'Cực Lạc Cốc',
    maxLayer: 36,
    aliases: ['thieu duong than cong'],
  },

  // ---------- HỆ 3 — BÁT ĐẠI MÔN PHÁI · NỘI 3 (MAX 36 → NGẠO THỊ QUẦN HÙNG) ----------
  {
    canonicalName: 'La Hán Phục Ma Công',
    system: 'sect_n3',
    systemLabel: 'Nội Công Môn Phái · Nội 3',
    factionHint: 'Thiếu Lâm',
    maxLayer: 36,
    aliases: ['la han phuc ma cong'],
  },
  {
    canonicalName: 'Thượng Thanh Vô Cực Công',
    system: 'sect_n3',
    systemLabel: 'Nội Công Môn Phái · Nội 3',
    factionHint: 'Võ Đang',
    maxLayer: 36,
    aliases: ['thuong thanh vo cuc cong'],
  },
  {
    canonicalName: 'Phi Huyền Kinh',
    system: 'sect_n3',
    systemLabel: 'Nội Công Môn Phái · Nội 3',
    factionHint: 'Nga Mi',
    maxLayer: 36,
    aliases: ['phi huyen kinh'],
  },
  {
    canonicalName: 'Giáng Long Tâm Pháp',
    system: 'sect_n3',
    systemLabel: 'Nội Công Môn Phái · Nội 3',
    factionHint: 'Cái Bang',
    maxLayer: 36,
    aliases: ['giang long tam phap', 'hang long tam phap'],
  },
  {
    canonicalName: 'Lục Hợp Kinh',
    system: 'sect_n3',
    systemLabel: 'Nội Công Môn Phái · Nội 3',
    factionHint: 'Đường Môn',
    maxLayer: 36,
    aliases: ['luc hop kinh'],
  },
  {
    canonicalName: 'Vong Tình Thiên Thư',
    system: 'sect_n3',
    systemLabel: 'Nội Công Môn Phái · Nội 3',
    factionHint: 'Quân Tử Đường',
    maxLayer: 36,
    aliases: ['vong tinh thien thu'],
  },
  {
    canonicalName: 'Thiên Tàm Công',
    system: 'sect_n3',
    systemLabel: 'Nội Công Môn Phái · Nội 3',
    factionHint: 'Cẩm Y Vệ',
    maxLayer: 36,
    aliases: ['thien tam cong'],
  },
  {
    canonicalName: 'Hợp Hoan Quyết',
    system: 'sect_n3',
    systemLabel: 'Nội Công Môn Phái · Nội 3',
    factionHint: 'Cực Lạc Cốc',
    maxLayer: 36,
    aliases: ['hop hoan quyet', 'hop hoan bi luc', 'hop hoan ma cong'],
  },

  // ---------- HỆ 3 — BÁT ĐẠI MÔN PHÁI · NỘI 4 (MAX 49 → NHẤT ĐẠI TÔN SƯ) ----------
  {
    canonicalName: 'Đạt Ma Tâm Kinh',
    system: 'sect_n4',
    systemLabel: 'Nội Công Môn Phái · Nội 4',
    factionHint: 'Thiếu Lâm',
    maxLayer: 49,
    aliases: ['dat ma tam kinh'],
  },
  {
    canonicalName: 'Thuần Dương Vô Cực Công',
    system: 'sect_n4',
    systemLabel: 'Nội Công Môn Phái · Nội 4',
    factionHint: 'Võ Đang',
    maxLayer: 49,
    aliases: ['thuan duong vo cuc cong'],
  },
  {
    canonicalName: 'Băng Cơ Ngọc Cốt Công',
    system: 'sect_n4',
    systemLabel: 'Nội Công Môn Phái · Nội 4',
    factionHint: 'Nga Mi',
    maxLayer: 49,
    aliases: ['bang co ngoc cot cong'],
  },
  {
    canonicalName: 'Hỗn Thiên Công',
    system: 'sect_n4',
    systemLabel: 'Nội Công Môn Phái · Nội 4',
    factionHint: 'Cái Bang',
    maxLayer: 49,
    aliases: ['hon thien cong'],
  },
  {
    canonicalName: 'Phần Thiên Lệnh',
    system: 'sect_n4',
    systemLabel: 'Nội Công Môn Phái · Nội 4',
    factionHint: 'Đường Môn',
    maxLayer: 49,
    aliases: ['phan thien lenh'],
  },
  {
    canonicalName: 'Bách Điểu Triều Phượng',
    system: 'sect_n4',
    systemLabel: 'Nội Công Môn Phái · Nội 4',
    factionHint: 'Quân Tử Đường',
    maxLayer: 49,
    aliases: ['bach dieu trieu phuong'],
  },
  {
    canonicalName: 'Địa Ngục Hoán Hồn Kinh',
    system: 'sect_n4',
    systemLabel: 'Nội Công Môn Phái · Nội 4',
    factionHint: 'Cẩm Y Vệ',
    maxLayer: 49,
    aliases: ['dia nguc hoan hon kinh'],
  },
  {
    canonicalName: 'Quỷ Vương Bí Quyết',
    system: 'sect_n4',
    systemLabel: 'Nội Công Môn Phái · Nội 4',
    factionHint: 'Cực Lạc Cốc',
    maxLayer: 49,
    aliases: ['quy vuong bi quyet'],
  },

  // ---------- HỆ 3 — BÁT ĐẠI MÔN PHÁI · NỘI 5 (MAX 49 → THẦN CÔNG CÁI THẾ) ----------
  {
    canonicalName: 'Dịch Cân Kinh',
    system: 'sect_n5',
    systemLabel: 'Nội Công Môn Phái · Nội 5',
    factionHint: 'Thiếu Lâm',
    maxLayer: 49,
    aliases: ['dich can kinh'],
  },
  {
    canonicalName: 'Thái Cực Thần Công',
    system: 'sect_n5',
    systemLabel: 'Nội Công Môn Phái · Nội 5',
    factionHint: 'Võ Đang',
    maxLayer: 49,
    aliases: ['thai cuc than cong'],
  },
  {
    canonicalName: 'Đại Thừa Niết Bàn Công',
    system: 'sect_n5',
    systemLabel: 'Nội Công Môn Phái · Nội 5',
    factionHint: 'Nga Mi',
    maxLayer: 49,
    aliases: ['dai thua niet ban cong'],
  },
  {
    canonicalName: 'Cầm Long Công',
    system: 'sect_n5',
    systemLabel: 'Nội Công Môn Phái · Nội 5',
    factionHint: 'Cái Bang',
    maxLayer: 49,
    aliases: ['cam long cong'],
  },
  {
    canonicalName: 'Đoạt Hồn Mật Lục',
    system: 'sect_n5',
    systemLabel: 'Nội Công Môn Phái · Nội 5',
    factionHint: 'Đường Môn',
    maxLayer: 49,
    aliases: ['doat hon mat luc'],
  },
  {
    canonicalName: 'Hạo Nhiên Chính Khí',
    system: 'sect_n5',
    systemLabel: 'Nội Công Môn Phái · Nội 5',
    factionHint: 'Quân Tử Đường',
    maxLayer: 49,
    aliases: ['hao nhien chinh khi'],
  },
  {
    canonicalName: 'Huyết Sát Đao Quyết',
    system: 'sect_n5',
    systemLabel: 'Nội Công Môn Phái · Nội 5',
    factionHint: 'Cẩm Y Vệ',
    maxLayer: 49,
    aliases: ['huyet sat dao quyet'],
  },
  {
    canonicalName: 'Ma Tương Quyết',
    system: 'sect_n5',
    systemLabel: 'Nội Công Môn Phái · Nội 5',
    factionHint: 'Cực Lạc Cốc',
    maxLayer: 49,
    aliases: ['ma tuong quyet', 'ma tuong tam kinh'],
  },

  // ---------- HỆ 3 — BÁT ĐẠI MÔN PHÁI · NỘI 6 (MAX 49 → CỬ THẾ VÔ SONG) ----------
  {
    canonicalName: 'Tẩy Tủy Kinh',
    system: 'sect_n6',
    systemLabel: 'Nội Công Môn Phái · Nội 6',
    factionHint: 'Thiếu Lâm',
    maxLayer: 49,
    aliases: ['tay tuy kinh'],
  },
  {
    canonicalName: 'Ỷ Thiên Đồ Long Công',
    system: 'sect_n6',
    systemLabel: 'Nội Công Môn Phái · Nội 6',
    factionHint: 'Võ Đang',
    maxLayer: 49,
    aliases: ['y thien do long cong'],
  },
  {
    canonicalName: 'Túy Tiên Công',
    system: 'sect_n6',
    systemLabel: 'Nội Công Môn Phái · Nội 6',
    factionHint: 'Cái Bang',
    maxLayer: 49,
    aliases: ['tuy tien cong'],
  },
  {
    canonicalName: 'Thiên Ma Giải Thể Đại Pháp',
    system: 'sect_n6',
    systemLabel: 'Nội Công Môn Phái · Nội 6',
    factionHint: 'Đường Môn',
    maxLayer: 49,
    aliases: ['thien ma giai the dai phap'],
  },
  {
    canonicalName: 'Lăng Vân Tâm Kinh',
    system: 'sect_n6',
    systemLabel: 'Nội Công Môn Phái · Nội 6',
    factionHint: 'Quân Tử Đường',
    maxLayer: 49,
    aliases: ['lang van tam kinh'],
  },
  {
    canonicalName: 'Tu La Luyện Ngục Công',
    system: 'sect_n6',
    systemLabel: 'Nội Công Môn Phái · Nội 6',
    factionHint: 'Cẩm Y Vệ',
    maxLayer: 49,
    aliases: ['tu la luyen nguc cong'],
  },
  {
    canonicalName: 'Thiên Ma Bát Âm Tâm Pháp',
    system: 'sect_n6',
    systemLabel: 'Nội Công Môn Phái · Nội 6',
    factionHint: 'Cực Lạc Cốc',
    maxLayer: 49,
    aliases: ['thien ma bat am tam phap', 'thien ma bat am'],
  },
];

// Nga Mi Nội 6 variant of Ngọc Nữ Tâm Kinh (disambiguated by Nga Mi context)
const NGA_MI_NGOC_NU_SPEC: WuxiaInnerArtSpec = {
  canonicalName: 'Ngọc Nữ Tâm Kinh',
  system: 'sect_n6',
  systemLabel: 'Nội Công Môn Phái · Nội 6 (Nga Mi)',
  factionHint: 'Nga Mi',
  maxLayer: 49,
  aliases: ['ngoc nu tam kinh'],
};

/**
 * All 15 Hệ 1 (Nội Công Giang Hồ) internal arts (backwards-compatible export).
 */
export const JIANGHU_HIGH_TIER_INNER_ARTS: JianghuHighTierInnerArtSpec[] =
  WUXIA_ALL_INNER_ARTS.filter((s) => s.system.startsWith('jianghu_')).map((s) => ({
    canonicalName: s.canonicalName,
    aliases: s.aliases,
    excludePatterns: s.excludePatterns,
  }));

// Pre-built flat alias index sorted longest-first so specific names (e.g. "Tử Hà Thần Công",
// "Quỳ Hoa Tâm Pháp", "Minh Ngọc Thần Công", "Huyết Hải Ma Đao Lục") ALWAYS match before
// shorter substrings ("Tử Hà Công", "Minh Ngọc Công", etc.).
const SORTED_INNER_ART_ALIAS_INDEX: Array<{
  alias: string;
  regex: RegExp;
  spec: WuxiaInnerArtSpec;
}> = WUXIA_ALL_INNER_ARTS.flatMap((spec) =>
  spec.aliases.map((alias) => ({
    alias,
    regex: new RegExp(`(?:^|\\s)${alias.replace(/\s+/g, '\\s+')}(?:$|\\s)`),
    spec,
  })),
).sort((a, b) => b.alias.length - a.alias.length);

export function foldWuxiaRankText(input: string): string {
  return String(input || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isJianghuSystem(system?: WuxiaInnerArtSystemId | null): boolean {
  return Boolean(system && system.startsWith('jianghu_'));
}

/**
 * Matches ANY internal art across all 3 GOSU systems (Hệ 1 Giang Hồ 5 nhóm,
 * Hệ 2 Thế Lực & Ẩn Thế, Hệ 3 Bát Đại Môn Phái Nội 1–6).
 */
export function matchWuxiaInnerArtSpec(
  text?: string,
  contextHint?: string,
): WuxiaInnerArtSpec | null {
  const folded = foldWuxiaRankText(text || '');
  if (!folded) return null;

  for (const item of SORTED_INNER_ART_ALIAS_INDEX) {
    if (!item.regex.test(folded)) continue;
    const spec = item.spec;
    if (spec.excludePatterns?.some((re) => re.test(folded))) {
      const exactCanonical = foldWuxiaRankText(spec.canonicalName);
      if (!new RegExp(`(?:^|\\s)${exactCanonical.replace(/\s+/g, '\\s+')}(?:$|\\s)`).test(folded)) {
        continue;
      }
    }
    // Disambiguate Ngọc Nữ Tâm Kinh (Nga Mi Nội 6 vs Cổ Mộ Ẩn Thế)
    if (spec.canonicalName === 'Ngọc Nữ Tâm Kinh') {
      const ctxFolded = foldWuxiaRankText(`${text || ''} ${contextHint || ''}`);
      if (/\bnga\s*m[iy]\b/.test(ctxFolded) && !/\bco\s*mo\b/.test(ctxFolded)) {
        return NGA_MI_NGOC_NU_SPEC;
      }
    }
    return spec;
  }

  return null;
}

/**
 * Backwards-compatible matcher for Hệ 1 (Nội Công Giang Hồ) internal arts.
 */
export function matchJianghuHighTierInnerArt(text?: string): string | null {
  const spec = matchWuxiaInnerArtSpec(text);
  if (!spec || !isJianghuSystem(spec.system)) return null;
  return spec.canonicalName;
}

export function getMasterRealmByLevel(level: number): WuxiaMasterRealmTier {
  const clamped = Math.max(1, Math.min(WUXIA_MASTER_REALMS.length, Math.round(level)));
  return WUXIA_MASTER_REALMS[clamped - 1];
}

export function getWuxiaInnerArtRankBySystemAndLayer(
  system: WuxiaInnerArtSystemId,
  layer: number,
): JianghuInnerArtRankTier {
  const safeLayer = Math.max(1, Math.round(layer || 1));
  const table = WUXIA_SYSTEM_TIER_TABLES[system] || JIANGHU_G1_TIERS;
  for (let i = table.length - 1; i >= 0; i--) {
    if (safeLayer >= table[i].minLayer) {
      return table[i];
    }
  }
  return table[0];
}

export function getWuxiaInnerArtRankByLayer(
  artOrSpec: string | WuxiaInnerArtSpec | null | undefined,
  layer: number,
  contextHint?: string,
): JianghuInnerArtRankTier | null {
  const spec =
    typeof artOrSpec === 'string'
      ? matchWuxiaInnerArtSpec(artOrSpec, contextHint)
      : artOrSpec || null;
  if (!spec) return null;
  return getWuxiaInnerArtRankBySystemAndLayer(spec.system, layer);
}

/**
 * Backwards-compatible helper: calculates Hệ 1 tier (defaults to Nhóm 1 if no art name provided).
 */
export function getJianghuInnerArtRankByLayer(
  layer: number,
  artName?: string,
): JianghuInnerArtRankTier {
  if (artName) {
    const spec = matchWuxiaInnerArtSpec(artName);
    if (spec) {
      return getWuxiaInnerArtRankBySystemAndLayer(spec.system, layer);
    }
  }
  return getWuxiaInnerArtRankBySystemAndLayer('jianghu_g1', layer);
}

export function getMasterRealmTierForJianghuLayer(
  layer: number,
  artName?: string,
): WuxiaMasterRealmTier {
  const jTier = getJianghuInnerArtRankByLayer(layer, artName);
  return getMasterRealmByLevel(jTier.realmLevel);
}

export function getMasterRealmTierForInnerArt(
  artOrSpec: string | WuxiaInnerArtSpec | null | undefined,
  layer: number,
  contextHint?: string,
): WuxiaMasterRealmTier | null {
  const tier = getWuxiaInnerArtRankByLayer(artOrSpec, layer, contextHint);
  return tier ? getMasterRealmByLevel(tier.realmLevel) : null;
}

/**
 * Maps any internal art layer to its equivalent master-ladder layer so combat-score
 * comparisons on Bảng Vàng align smoothly with the exact GOSU realm tier while
 * preserving the authentic displayed layer count.
 */
export function getEquivalentStandardLayerForArt(
  artOrSpec: string | WuxiaInnerArtSpec | null | undefined,
  layer: number,
  contextHint?: string,
): number {
  const safeLayer = Math.max(1, Math.round(layer || 1));
  const spec =
    typeof artOrSpec === 'string'
      ? matchWuxiaInnerArtSpec(artOrSpec, contextHint)
      : artOrSpec || null;
  const tier = spec
    ? getWuxiaInnerArtRankBySystemAndLayer(spec.system, safeLayer)
    : getWuxiaInnerArtRankBySystemAndLayer('jianghu_g1', safeLayer);
  const master = getMasterRealmByLevel(tier.realmLevel);
  const capMax = spec ? spec.maxLayer : 86;
  const effectiveMax = Math.min(tier.maxLayer, capMax);
  const tSpan = Math.max(1, effectiveMax - tier.minLayer);
  const progress = Math.max(0, Math.min(1, (safeLayer - tier.minLayer) / tSpan));
  const mSpan = Math.max(0, master.maxLayer - master.minLayer);
  return master.minLayer + progress * (mSpan > 0 ? mSpan : 0.8);
}

export function getEquivalentStandardLayerForJianghu(
  layer: number,
  artName?: string,
): number {
  return getEquivalentStandardLayerForArt(artName || null, layer);
}

export function findWuxiaRealmTierInText(text?: string): WuxiaMasterRealmTier | null {
  const folded = foldWuxiaRankText(text || '');
  if (!folded) return null;
  for (let i = WUXIA_MASTER_REALMS.length - 1; i >= 0; i--) {
    const r = WUXIA_MASTER_REALMS[i];
    if (r.aliases.some((al) => folded.includes(al))) {
      return r;
    }
  }
  return null;
}

export function extractLayerNumberFromTechnique(tech: MvuTechniqueItem): number {
  if (
    typeof tech.layerCurrent === 'number' &&
    Number.isFinite(tech.layerCurrent) &&
    tech.layerCurrent > 0
  ) {
    return Math.round(tech.layerCurrent);
  }
  const haystack = `${tech.mastery || ''} ${tech.name || ''} ${tech.description || ''}`;
  const explicitMatch = /(?:tầng|tầng\s*thứ|đệ)\s*(\d{1,3})/i.exec(haystack);
  if (explicitMatch) {
    const n = Number(explicitMatch[1]);
    if (Number.isFinite(n) && n > 0 && n <= 120) return n;
  }
  // Match "21/86" or "21/36" when NOT followed by fragment words (mảnh / quyển / phần / tờ)
  const ratioMatch =
    /(\d{1,3})\s*\/\s*(\d{1,3})(?!\s*(?:mảnh|quyển|phần|tờ|trang|chiêu|thức))/i.exec(
      tech.mastery || '',
    );
  if (ratioMatch) {
    const cur = Number(ratioMatch[1]);
    const max = Number(ratioMatch[2]);
    if (Number.isFinite(cur) && cur > 0 && cur <= 120 && max >= 9) {
      return cur;
    }
  }
  return 0;
}

export interface DetectedWuxiaInnerArtRank {
  techniqueName: string;
  canonicalName: string;
  system: WuxiaInnerArtSystemId;
  systemLabel: string;
  isJianghu: boolean;
  layer: number;
  tier: JianghuInnerArtRankTier;
  masterRealm: WuxiaMasterRealmTier;
}

export type DetectedJianghuInnerArtRank = DetectedWuxiaInnerArtRank;

/**
 * Finds the highest-realm internal art practiced in an MvuSnapshot across ALL 3 GOSU systems
 * (Hệ 1 Giang Hồ 5 nhóm, Hệ 2 Thế Lực & Ẩn Thế, Hệ 3 Bát Đại Môn Phái Nội 1–6).
 */
export function detectHighestWuxiaInnerArtRank(
  snapshot: MvuSnapshot | null | undefined,
): DetectedWuxiaInnerArtRank | null {
  if (!snapshot) return null;

  let best: DetectedWuxiaInnerArtRank | null = null;
  const techs = Array.isArray(snapshot.techniques) ? snapshot.techniques : [];
  const factionHint = snapshot.destiny?.faction || '';

  for (const tech of techs) {
    if (!tech?.name) continue;
    const spec = matchWuxiaInnerArtSpec(tech.name, factionHint);
    if (!spec) continue;

    // Exclude outer move sets if category explicitly says Chiêu thức / Ngoại công
    // (except Huyết Hải Ma Đao Lục and Huyết Sát Đao Quyết which contain "Đao" in their inner-art name)
    const catFolded = foldWuxiaRankText(tech.category || '');
    const isOuterMoveOnly =
      spec.canonicalName !== 'Huyết Hải Ma Đao Lục' &&
      spec.canonicalName !== 'Huyết Sát Đao Quyết' &&
      /\b(chieu thuc|kiem phap|dao phap|trao phap|chuong phap|quyen phap|khinh cong|bo phap|am khi)\b/.test(
        catFolded,
      ) &&
      !/\b(noi cong|tam phap|chan kinh|than cong|tam kinh|bi quyet|bi luc)\b/.test(catFolded);
    if (isOuterMoveOnly) continue;

    const layer = extractLayerNumberFromTechnique(tech);
    if (layer <= 0) continue;

    const tier = getWuxiaInnerArtRankBySystemAndLayer(spec.system, layer);
    const beatsCurrent =
      !best ||
      tier.realmLevel > best.tier.realmLevel ||
      (tier.realmLevel === best.tier.realmLevel && layer > best.layer);

    if (beatsCurrent) {
      best = {
        techniqueName: tech.name.trim(),
        canonicalName: spec.canonicalName,
        system: spec.system,
        systemLabel: spec.systemLabel,
        isJianghu: isJianghuSystem(spec.system),
        layer,
        tier,
        masterRealm: getMasterRealmByLevel(tier.realmLevel),
      };
    }
  }

  // Fallback: check if `destiny.realm` itself mentions a catalogued internal art + layer
  if (!best && snapshot.destiny?.realm) {
    const realmText = snapshot.destiny.realm;
    const spec = matchWuxiaInnerArtSpec(realmText, factionHint);
    if (spec) {
      const layerMatch = /(?:tầng|tầng\s*thứ|đệ)\s*(\d{1,3})/i.exec(realmText);
      const layer = layerMatch ? Number(layerMatch[1]) || 0 : 0;
      if (layer > 0) {
        const tier = getWuxiaInnerArtRankBySystemAndLayer(spec.system, layer);
        best = {
          techniqueName: spec.canonicalName,
          canonicalName: spec.canonicalName,
          system: spec.system,
          systemLabel: spec.systemLabel,
          isJianghu: isJianghuSystem(spec.system),
          layer,
          tier,
          masterRealm: getMasterRealmByLevel(tier.realmLevel),
        };
      }
    }
  }

  return best;
}

export function detectHighestJianghuInnerArtRank(
  snapshot: MvuSnapshot | null | undefined,
): DetectedWuxiaInnerArtRank | null {
  const best = detectHighestWuxiaInnerArtRank(snapshot);
  return best && best.isJianghu ? best : null;
}

/**
 * Replaces the Wuxia realm name inside a realm string with the target GOSU tier.
 * When `allowDowngrade` is true, also corrects inflated/miscomputed ranks back to the exact tier.
 */
function syncRealmTextToGosuTier(
  currentRealmText: string | undefined,
  targetTier: JianghuInnerArtRankTier,
  allowDowngrade = false,
): { nextRealm: string; changed: boolean } {
  const raw = String(currentRealmText || '').trim();
  const existingTier = findWuxiaRealmTierInText(raw);

  if (!allowDowngrade && existingTier && existingTier.level > targetTier.realmLevel) {
    return { nextRealm: raw, changed: false };
  }

  if (existingTier && existingTier.level === targetTier.realmLevel) {
    return { nextRealm: raw, changed: false };
  }

  if (!raw || /^(?:chưa\s*rõ|không\s*rõ|phàm\s*nhân|chưa\s*nhập\s*lưu|-|—)$/i.test(raw)) {
    return { nextRealm: targetTier.realmName, changed: true };
  }

  if (existingTier) {
    const directRe = new RegExp(
      existingTier.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
      'i',
    );
    if (directRe.test(raw)) {
      const replaced = raw.replace(directRe, targetTier.realmName).trim();
      return { nextRealm: replaced, changed: replaced !== raw };
    }
    const escapedPatterns = [existingTier.name, ...existingTier.aliases].map((s) =>
      s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
    );
    const altRe = new RegExp(
      escapedPatterns
        .map((p) =>
          p
            .replace(/a/gi, '[aàáảãạăằắẳẵặâầấẩẫậ]')
            .replace(/e/gi, '[eèéẻẽẹêềếểễệ]')
            .replace(/i/gi, '[iìíỉĩị]')
            .replace(/o/gi, '[oòóỏõọôồốổỗộơờớởỡợ]')
            .replace(/u/gi, '[uùúủũụưừứửữự]')
            .replace(/y/gi, '[yỳýỷỹỵ]')
            .replace(/d/gi, '[dđ]'),
        )
        .join('|'),
      'i',
    );
    if (altRe.test(raw)) {
      const replaced = raw.replace(altRe, targetTier.realmName).trim();
      return { nextRealm: replaced, changed: replaced !== raw };
    }
  }

  if (
    /^(?:tam\s*lưu|nhị\s*lưu|nhất\s*lưu|hậu\s*thiên|tiên\s*thiên|võ\s*đồ|nhập\s*môn)(?:\s*[·\-–—(].*)?$/i.test(
      raw,
    )
  ) {
    return { nextRealm: targetTier.realmName, changed: true };
  }

  return { nextRealm: targetTier.realmName, changed: raw !== targetTier.realmName };
}

function hasHigherUncataloguedInnerArt(
  snapshot: MvuSnapshot,
  detectedLevel: number,
): boolean {
  const techs = Array.isArray(snapshot.techniques) ? snapshot.techniques : [];
  for (const tech of techs) {
    if (!tech?.name) continue;
    if (matchWuxiaInnerArtSpec(tech.name, snapshot.destiny?.faction)) continue;
    const isInner =
      /nội\s*công|tâm\s*pháp|chân\s*kinh|thần\s*công|bảo\s*điển|tâm\s*quyết|nội\s*kình|công\s*quyết/i.test(
        `${tech.category || ''} ${tech.name || ''}`,
      );
    if (!isInner) continue;
    const layer = extractLayerNumberFromTechnique(tech);
    if (layer <= 0) continue;
    const fallbackTier = WUXIA_MASTER_REALMS.reduce(
      (acc, r) => (layer >= r.minLayer ? r : acc),
      WUXIA_MASTER_REALMS[0],
    );
    if (fallbackTier.level > detectedLevel) {
      return true;
    }
  }
  return false;
}

// ============================================================================
// CANONICAL MARTIAL ARTS & RANK AUDIT ENGINE (TOÀN BỘ NPC BẢNG VÀNG & MVU)
// ============================================================================

export interface WuxiaNpcAuditInput {
  name: string;
  faction?: string;
  innerArt?: string;
  innerLayer?: number;
  realmLevel?: number;
  realmText?: string;
  roleNote?: string;
  /** True for top mythic legends on Thiên Hạ Bảng who legitimately exceed standard sect caps */
  isSupremeLegend?: boolean;
}

export interface WuxiaNpcAuditResult {
  innerArt: string;
  innerLayer: number;
  realmLevel: number;
  realmName: string;
  matchedSpec: WuxiaInnerArtSpec | null;
  changed: boolean;
  reasons: string[];
}

interface CanonicalNpcMartialOverride {
  namePatterns: RegExp[];
  innerArt: string;
  /** Optional alternate inner art if context matches regex */
  altInnerArt?: { when: RegExp; innerArt: string };
  defaultLayer: number;
  /** If true, force layer down/exact to defaultLayer when save/seed has inflated/wrong art */
  lockLayer?: boolean;
  maxLayerCap?: number;
  factionFallback?: string;
}

const CANONICAL_NPC_OVERRIDES: CanonicalNpcMartialOverride[] = [
  {
    namePatterns: [/\bhoa\s+vo\s+khuyet\b/],
    innerArt: 'Minh Ngọc Thần Công',
    defaultLayer: 36,
    lockLayer: true,
    factionFallback: 'Di Hoa Cung',
  },
  {
    namePatterns: [/\btham\s+thanh\s+tung\b/],
    innerArt: 'Tam Dương Huyền Công',
    defaultLayer: 18,
    lockLayer: true,
    factionFallback: 'Kim Châm Thẩm Gia',
  },
  {
    namePatterns: [/\bgiang\s+van\s+doc\b/],
    innerArt: 'Thiếu Dương Thần Công',
    defaultLayer: 14,
    lockLayer: true,
    factionFallback: 'Cực Lạc Cốc',
  },
  {
    namePatterns: [/\blam\s+binh\s+chi\b/],
    innerArt: 'Hoa Sơn Tâm Pháp',
    altInnerArt: {
      when: /ta\s*kiem|quy\s*hoa|vo\s*can|tich\s*ta\s*thanh\s*cong|tu\s*cung/i,
      innerArt: 'Quỳ Hoa Tâm Pháp',
    },
    defaultLayer: 27,
    factionFallback: 'Hoa Sơn Phái',
  },
  {
    namePatterns: [/\ban\s+ly\b/],
    innerArt: 'Ngũ Độc Tâm Kinh',
    defaultLayer: 24,
    factionFallback: 'Ngũ Tiên Giáo',
  },
  {
    namePatterns: [/\bmoc\s+uyen\s+thanh\b/],
    innerArt: 'Vô Lượng Tâm Pháp',
    defaultLayer: 21,
    factionFallback: 'Đại Lý · Vô Lượng Sơn',
  },
  {
    namePatterns: [/\bmo\s+dung\s+phuc\b/],
    innerArt: 'Tham Hợp Tâm Pháp',
    defaultLayer: 60,
    lockLayer: true,
    factionFallback: 'Cô Tô Mộ Dung',
  },
];

/**
 * Martial art skill / move names that must NEVER appear in the Inner Art (Nội Công) column.
 */
const FORBIDDEN_MOVE_AS_INNER_ART_REGEX = new RegExp(
  [
    'kim\\s*cham\\s*do\\s*kiep',
    'dau\\s*chuyen\\s*tinh\\s*di',
    'tich\\s*ta\\s*kiem',
    'thien\\s*chu\\s*van\\s*doc\\s*thu',
    'tu\\s*tien',
    'hang\\s*long\\s*thap\\s*bat',
    'hang\\s*long\\s*noi\\s*kinh',
    'da\\s*cau\\s*bong',
    'doc\\s*co\\s*cuu\\s*kiem',
    'thai\\s*cuc\\s*kiem',
    'am\\s*nhien\\s*tieu\\s*hon',
    'huyen\\s*thiet\\s*trong\\s*kiem',
    'ngu\\s*doc\\s*than\\s*chuong',
    'bang\\s*phach\\s*ngan\\s*cham',
    'han\\s*bang\\s*mien\\s*chuong',
    'ung\\s*trao\\s*cam\\s*na',
    'that\\s*thuong\\s*quyen',
    'that\\s*thuong\\s*noi\\s*kinh',
    'thien\\s*son\\s*luc\\s*duong\\s*chuong',
    'thien\\s*son\\s*chiet\\s*mai\\s*thu',
    'ham\\s*sa\\s*xa\\s*anh',
    'hon\\s*nguyen\\s*tich\\s*lich\\s*thu',
    'nhat\\s*duong\\s*chi',
    'ngac\\s*vi\\s*tien',
    'khoai\\s*dao\\s*khinh\\s*cong',
    'hac\\s*hinh\\s*khinh\\s*cong',
    'khong\\s*minh\\s*quyen',
    'song\\s*thu\\s*ho\\s*bac',
    'dan\\s*chi\\s*than\\s*thong',
    'dan\\s*chi',
    'di\\s*hoa\\s*tiep\\s*ngoc',
    'dinh\\s*tu\\s*dao',
    'vo\\s*kiem\\s*thang\\s*huu\\s*kiem',
    'luc\\s*mach\\s*than\\s*kiem',
    'cuu\\s*am\\s*bach\\s*cot\\s*trao',
    'hac\\s*huyet\\s*than\\s*cham',
    'phong\\s*loi\\s*dao',
    'hoa\\s*son\\s*kiem\\s*khi',
    'kiem\\s*tong\\s*cuong\\s*phong',
  ].join('|'),
  'i',
);

const SECT_N1_TO_N3_BY_FACTION: Array<{
  pattern: RegExp;
  n1: string;
  n2: string;
  n3: string;
}> = [
  {
    pattern: /cuc\s*lac/,
    n1: 'Song Tu Quyết',
    n2: 'Thiếu Dương Thần Công',
    n3: 'Hợp Hoan Quyết',
  },
  {
    pattern: /thieu\s*lam/,
    n1: 'Thiền Định Công',
    n2: 'Nhị Chỉ Thiền',
    n3: 'La Hán Phục Ma Công',
  },
  {
    pattern: /vo\s*dang/,
    n1: 'Lưỡng Nghi Hộ Tâm Công',
    n2: 'Nội Đan Thuật',
    n3: 'Thượng Thanh Vô Cực Công',
  },
  {
    pattern: /nga\s*m[iy]/,
    n1: 'Khí Trang Công',
    n2: 'Ngũ Phù Kinh',
    n3: 'Phi Huyền Kinh',
  },
  {
    pattern: /cai\s*bang/,
    n1: 'Tiêu Dao Tâm Pháp',
    n2: 'Ngọc Tuyết Thần Công',
    n3: 'Giáng Long Tâm Pháp',
  },
  {
    pattern: /duong\s*mon|duong\s*gia/,
    n1: 'Thất Thải Độc Kinh',
    n2: 'Ngũ Độc Kỳ Kinh',
    n3: 'Lục Hợp Kinh',
  },
  {
    pattern: /quan\s*tu/,
    n1: 'Thông Tuệ Công',
    n2: 'Minh Ngọc Công',
    n3: 'Vong Tình Thiên Thư',
  },
  {
    pattern: /cam\s*y\s*ve|tran\s*phu\s*tu/,
    n1: 'Huyền Nguyên Kinh',
    n2: 'Thất Sát Tâm Kinh',
    n3: 'Thiên Tàm Công',
  },
];

function resolveCanonicalInnerArtForFaction(
  faction?: string,
  tierHint: 'low' | 'mid' | 'high' = 'mid',
): string {
  const f = foldWuxiaRankText(faction || '');
  for (const sect of SECT_N1_TO_N3_BY_FACTION) {
    if (sect.pattern.test(f)) {
      if (tierHint === 'low') return sect.n1;
      if (tierHint === 'high') return sect.n3;
      return sect.n2;
    }
  }
  if (/di\s*hoa/.test(f)) return 'Minh Ngọc Thần Công';
  if (/kim\s*cham|tham\s*gia/.test(f)) return 'Tam Dương Huyền Công';
  if (/co\s*to|mo\s*dung/.test(f)) return 'Tham Hợp Tâm Pháp';
  if (/dai\s*ly|vo\s*luong|doan\s*thi|tu\s*dai\s*ac/.test(f)) return 'Vô Lượng Tâm Pháp';
  if (/hoa\s*son/.test(f)) return tierHint === 'high' ? 'Tử Hà Thần Công' : 'Hoa Sơn Tâm Pháp';
  if (/ngu\s*tien|ngu\s*doc|bach\s*da/.test(f)) return 'Ngũ Độc Tâm Kinh';
  if (/co\s*mo/.test(f)) return 'Ngọc Nữ Tâm Kinh';
  if (/dao\s*hoa/.test(f)) return 'Bích Hải Triều Sinh Khúc';
  if (/vo\s*can/.test(f)) return 'Quỳ Hoa Tâm Pháp';
  if (/van\s*thu/.test(f)) return 'Vạn Thú Tâm Kinh';
  if (/truong\s*phong/.test(f)) return tierHint === 'high' ? 'Phá Lãng Quyết' : 'Trường Phong Tâm Pháp';
  if (/thien\s*son|linh\s*thuu/.test(f)) return 'Bát Hoang Lục Hợp Công';
  if (/minh\s*giao/.test(f)) return 'Quang Minh Tâm Pháp';
  if (/nhat\s*nguyet|hac\s*moc/.test(f)) return 'Thanh Tâm Phổ Thiện Chú';
  if (/toan\s*chan|bach\s*hoa/.test(f)) return 'Tiên Thiên Công';
  if (/hang\s*son/.test(f)) return 'Hằng Sơn Tâm Pháp';
  if (/tinh\s*tuc/.test(f)) return 'Hóa Công Đại Pháp';
  if (/tung\s*son/.test(f)) return 'Hàn Băng Chân Khí';
  if (/tu\s*gia/.test(f)) return 'Huyền Minh Thần Công';
  if (/huyet\s*dao/.test(f)) return 'Huyết Đao Tâm Pháp';
  return 'Hỗn Nguyên Công';
}

const LEADER_OR_SUPREME_TITLE_REGEX =
  /chuong\s*mon|coc\s*chu|phuong\s*truong|su\s*thai|bang\s*chu|cung\s*chu|giao\s*chu|tran\s*phu\s*su|thu\s*toa|truong\s*lao|dai\s*tong\s*su|phap\s*vuong|ta\s*huu\s*su|minh\s*chu|dao\s*to|thai\s*dau|chan\s*truyen|thien\s*ho|lao\s*to|tong\s*quan|tong\s*tieu\s*dau/i;

const AUTHORIZED_HIGH_TIER_SECT_NPCS = new Set([
  'huyen tu phuong truong',
  'huyen nan thu toa',
  'phuong chung dai su',
  'tao dia tang',
  'truong tam phong',
  'tong vien kieu',
  'du lien chau',
  'xung hu dao truong',
  'diet tuyet su thai',
  'quach tuong',
  'chu chi nhuoc',
  'kieu phong',
  'tieu phong',
  'hong that cong',
  'su hoa long',
  'duong thien hanh',
  'tieu biet tinh',
  'hoang phu dao',
  'luc binh thien ho',
  'don thien ta',
  'lenh ho xung',
  'truong vo ky',
  'quach tinh',
  'duong qua',
  'tieu long nu',
  'hu truc',
  'doan du',
  'yeu nguyet cung chu',
  'lien tinh nhi cung chu',
  'dong phuong bat bai',
  'nham nga hanh',
  'vuong trung duong',
  'tieu dao tu',
  'thien son dong lao',
  'phong thanh duong',
  'doc co cau bai',
  'hoang duoc su',
  'chu ba thong',
  'hoang sam nu tu',
]);

const JUNIOR_OR_OUTER_NPC_REGEX =
  /ngoai\s*mon|de\s*tu\s*(?:ngoai\s*mon|nhap\s*mon|so\s*nhap|ky\s*danh|binh\s*thuong|cap\s*thap)|lau\s*la|tap\s*dich|dao\s*dong|duoc\s*dong|muc\s*dong|chap\s*su|hieu\s*uy|tieu\s*ky|tu\s*y|thanh\s*y|bach\s*hac|tieu\s*ngu|tieu\s*phuc|tieu\s*bach|am\s*ti|giang\s*van\s*doc/i;

function normalizeCucLacInnerArtName(rawArt: string): string {
  const folded = foldWuxiaRankText(rawArt);
  if (/\bsong\s*tu\s*tam\s*phap\b/.test(folded)) return 'Song Tu Quyết';
  if (/\bhop\s*hoan\s*(?:bi\s*luc|ma\s*cong)\b/.test(folded)) return 'Hợp Hoan Quyết';
  if (/\bma\s*tuong\s*tam\s*kinh\b/.test(folded)) return 'Ma Tương Quyết';
  return rawArt.trim();
}

/**
 * Canonical Martial Arts & Rank Audit for any Wuxia NPC (Bảng Vàng & `<mvu_state>`).
 * 1. Applies exact canonical named NPC profiles (Hoa Vô Khuyết, Thẩm Thanh Tùng, Giang Vạn Độc, Lâm Bình Chi, Ân Ly, Mộc Uyển Thanh, Mộ Dung Phục).
 * 2. Normalizes Cực Lạc Cốc Nội 1–6 names (`Song Tu Quyết` → `Thiếu Dương Thần Công` → `Hợp Hoan Quyết` → `Quỷ Vương Bí Quyết` → `Ma Tương Quyết` → `Thiên Ma Bát Âm Tâm Pháp`).
 * 3. Strips / replaces martial art move names masquerading as Inner Arts with canonical faction Tâm Pháp Nội Công.
 * 4. Enforces Anti-Powercreep hierarchy (forbids outer disciples / non-leaders from holding sect Nội 5–6).
 * 5. Recalculates exact 3-system GOSU realm tier & level.
 */
export function auditWuxiaNpcMartialProfile(
  input: WuxiaNpcAuditInput,
): WuxiaNpcAuditResult {
  const reasons: string[] = [];
  const nameFolded = foldWuxiaRankText(input.name || '');
  const factionText = (input.faction || '').trim();
  const roleContext = `${input.name || ''} ${input.roleNote || ''} ${input.realmText || ''}`;
  const roleFolded = foldWuxiaRankText(roleContext);

  let innerArt = normalizeCucLacInnerArtName(input.innerArt || '');
  let innerLayer =
    typeof input.innerLayer === 'number' && Number.isFinite(input.innerLayer) && input.innerLayer > 0
      ? Math.round(input.innerLayer)
      : 0;
  let changed = innerArt !== (input.innerArt || '').trim();
  if (changed && input.innerArt) {
    reasons.push(`Chuẩn hóa tên nội công Cực Lạc Cốc → ${innerArt}`);
  }

  // Pass 1: Canonical Named NPC Overrides
  const matchedOverride = CANONICAL_NPC_OVERRIDES.find((ov) =>
    ov.namePatterns.some((re) => re.test(nameFolded)),
  );
  if (matchedOverride) {
    const useAlt =
      matchedOverride.altInnerArt &&
      matchedOverride.altInnerArt.when.test(`${input.innerArt || ''} ${roleContext}`);
    const targetArt = useAlt
      ? matchedOverride.altInnerArt!.innerArt
      : matchedOverride.innerArt;

    if (foldWuxiaRankText(innerArt) !== foldWuxiaRankText(targetArt)) {
      innerArt = targetArt;
      changed = true;
      reasons.push(`Chuẩn hóa tâm pháp đích danh → ${targetArt}`);
    }
    if (
      matchedOverride.lockLayer ||
      innerLayer <= 0 ||
      (matchedOverride.maxLayerCap && innerLayer > matchedOverride.maxLayerCap)
    ) {
      if (innerLayer !== matchedOverride.defaultLayer) {
        innerLayer = matchedOverride.defaultLayer;
        changed = true;
        reasons.push(`Chuẩn hóa số tầng đích danh → Tầng ${innerLayer}`);
      }
    }
  }

  // Pass 2: Move-to-Inner-Art Sanitizer (forbid Chiêu Thức Võ Học in Nội Công slot)
  const artFolded = foldWuxiaRankText(innerArt);
  if (!matchedOverride && (!innerArt || FORBIDDEN_MOVE_AS_INNER_ART_REGEX.test(artFolded))) {
    // Check if there is already a real catalogued inner art paired alongside a move name (e.g. "Cửu Âm Chân Kinh · Hàng Long")
    const strippedParts = innerArt
      .split(/[·/|+,–—-]/)
      .map((s) => s.trim())
      .filter((s) => s && !FORBIDDEN_MOVE_AS_INNER_ART_REGEX.test(foldWuxiaRankText(s)));
    const embeddedSpec = strippedParts
      .map((part) => matchWuxiaInnerArtSpec(part, factionText))
      .find((sp): sp is WuxiaInnerArtSpec => Boolean(sp));

    if (embeddedSpec) {
      innerArt = embeddedSpec.canonicalName;
    } else {
      const tierHint: 'low' | 'mid' | 'high' =
        innerLayer >= 34 || (input.realmLevel || 0) >= 13
          ? 'high'
          : innerLayer <= 18 && (input.realmLevel || 0) <= 6
            ? 'low'
            : 'mid';
      innerArt = resolveCanonicalInnerArtForFaction(factionText || roleContext, tierHint);
    }
    changed = true;
    reasons.push(`Thay chiêu thức bằng tâm pháp nội công chuẩn → ${innerArt}`);
  } else if (!matchedOverride && innerArt.includes('·')) {
    // Clean compound "InnerArt · Suffix" if the primary part is a recognized inner art
    const specInCompound = matchWuxiaInnerArtSpec(innerArt, factionText);
    if (specInCompound && foldWuxiaRankText(innerArt) !== foldWuxiaRankText(specInCompound.canonicalName)) {
      innerArt = specInCompound.canonicalName;
      changed = true;
      reasons.push(`Gọn hóa tên nội công chuẩn → ${innerArt}`);
    }
  }

  // Pass 3: Anti-Powercreep Hierarchy Guard for non-leader / outer-disciple NPCs
  let spec = matchWuxiaInnerArtSpec(innerArt, factionText);
  const isNamedHighTier = Array.from(AUTHORIZED_HIGH_TIER_SECT_NPCS).some(
    (k) => nameFolded === k || nameFolded.startsWith(`${k} `),
  );
  const isAuthorizedLeader =
    Boolean(input.isSupremeLegend) ||
    isNamedHighTier ||
    LEADER_OR_SUPREME_TITLE_REGEX.test(roleFolded);
  const isExplicitJunior =
    !input.isSupremeLegend &&
    !isNamedHighTier &&
    JUNIOR_OR_OUTER_NPC_REGEX.test(roleFolded);

  if (
    !matchedOverride &&
    spec &&
    (spec.system === 'sect_n5' || spec.system === 'sect_n6') &&
    (!isAuthorizedLeader || isExplicitJunior)
  ) {
    const sectFallbackFaction = factionText || spec.factionHint || '';
    const downgradedArt = resolveCanonicalInnerArtForFaction(
      sectFallbackFaction,
      isExplicitJunior ? 'low' : 'mid',
    );
    const maxCap = isExplicitJunior ? 18 : 30;
    innerArt = downgradedArt;
    if (innerLayer > maxCap || innerLayer <= 0) {
      innerLayer = isExplicitJunior ? Math.min(16, innerLayer || 14) : Math.min(28, innerLayer || 24);
    }
    spec = matchWuxiaInnerArtSpec(innerArt, sectFallbackFaction);
    changed = true;
    reasons.push(`Hạ nội công trấn phái (Nội 5–6) theo vai vế → ${innerArt} Tầng ${innerLayer}`);
  }

  // Clamp layer sanity for catalogued sect inner arts unless supreme mythic legend
  if (spec && innerLayer > 0 && !input.isSupremeLegend) {
    if (spec.system.startsWith('sect_') && innerLayer > spec.maxLayer) {
      innerLayer = spec.maxLayer;
      changed = true;
    }
  }

  // Pass 4: Recalculate exact 3-system GOSU realm tier
  let finalTier: WuxiaMasterRealmTier;
  if (spec && innerLayer > 0) {
    const computedTier = getMasterRealmTierForInnerArt(spec, innerLayer, factionText);
    if (computedTier) {
      if (
        input.isSupremeLegend &&
        typeof input.realmLevel === 'number' &&
        input.realmLevel > computedTier.level
      ) {
        finalTier = getMasterRealmByLevel(input.realmLevel);
      } else {
        finalTier = computedTier;
      }
    } else {
      finalTier = getMasterRealmByLevel(input.realmLevel || 1);
    }
  } else if (typeof input.realmLevel === 'number' && input.realmLevel > 0) {
    finalTier = getMasterRealmByLevel(input.realmLevel);
  } else {
    const fromText = findWuxiaRealmTierInText(input.realmText);
    finalTier = fromText || getMasterRealmByLevel(1);
  }

  if (typeof input.realmLevel === 'number' && finalTier.level !== input.realmLevel) {
    changed = true;
  }

  return {
    innerArt: innerArt || resolveCanonicalInnerArtForFaction(factionText, 'low'),
    innerLayer: Math.max(1, innerLayer || finalTier.minLayer),
    realmLevel: finalTier.level,
    realmName: finalTier.name,
    matchedSpec: spec,
    changed,
    reasons,
  };
}

function reconcileNpcRelationGosuRealm(rel: MvuRelationItem): {
  relation: MvuRelationItem;
  changed: boolean;
} {
  const combined = `${rel.realm || ''} ${rel.statusNote || ''}`;
  const nameFolded = foldWuxiaRankText(rel.name || '');
  const matchedOverride = CANONICAL_NPC_OVERRIDES.find((ov) =>
    ov.namePatterns.some((re) => re.test(nameFolded)),
  );
  const detectedSpec = matchWuxiaInnerArtSpec(combined, rel.faction);
  const layerMatch = /(?:tầng|tầng\s*thứ|đệ)\s*(\d{1,3})/i.exec(combined);
  const parsedLayer = layerMatch ? Number(layerMatch[1]) || 0 : 0;
  const hasForbiddenMove = FORBIDDEN_MOVE_AS_INNER_ART_REGEX.test(foldWuxiaRankText(combined));

  // Only rewrite relation if it has an explicit inner art + layer, a canonical named override,
  // a Cực Lạc outdated inner art name, or a move name wrongly cited as inner art.
  const hasOutdatedCucLacName =
    /\b(?:song\s*tu\s*tam\s*phap|hop\s*hoan\s*(?:bi\s*luc|ma\s*cong)|ma\s*tuong\s*tam\s*kinh)\b/i.test(
      foldWuxiaRankText(combined),
    );

  if (!matchedOverride && !(detectedSpec && parsedLayer > 0) && !hasOutdatedCucLacName && !hasForbiddenMove) {
    return { relation: rel, changed: false };
  }

  const existingTier = findWuxiaRealmTierInText(rel.realm);
  const audited = auditWuxiaNpcMartialProfile({
    name: rel.name,
    faction: rel.faction,
    innerArt: detectedSpec ? detectedSpec.canonicalName : rel.statusNote || rel.realm,
    innerLayer: parsedLayer,
    realmLevel: existingTier?.level,
    realmText: rel.realm,
    roleNote: `${rel.kind || ''} ${rel.statusNote || ''}`,
  });

  const targetTier: JianghuInnerArtRankTier = makeTier(
    audited.realmLevel,
    audited.innerLayer,
    audited.innerLayer,
  );
  let nextRealm = rel.realm;
  let nextStatusNote = rel.statusNote;
  let didChange = false;

  // Sync realm whenever override applies, or explicit innerArt + layer matched, or downgraded from Nội 5–6
  if (matchedOverride || (detectedSpec && parsedLayer > 0) || audited.reasons.length > 0) {
    const synced = syncRealmTextToGosuTier(rel.realm, targetTier, true);
    if (synced.changed) {
      nextRealm = synced.nextRealm;
      didChange = true;
    }
  }

  // Normalize Cực Lạc Cốc legacy inner art names and replace audited/downgraded inner art names inside statusNote
  if (nextStatusNote) {
    let normalizedNote = nextStatusNote
      .replace(/Song\s+Tu\s+Tâm\s+Pháp/gi, 'Song Tu Quyết')
      .replace(/Hợp\s+Hoan\s+(?:Bí\s+Lục|Ma\s+Công)/gi, 'Hợp Hoan Quyết')
      .replace(/Ma\s+Tương\s+Tâm\s+Kinh/gi, 'Ma Tương Quyết');

    // If a non-leader/overridden NPC previously had a downgraded Nội 5–6 art cited in statusNote, replace it
    if (
      detectedSpec &&
      foldWuxiaRankText(detectedSpec.canonicalName) !== foldWuxiaRankText(audited.innerArt)
    ) {
      const escapedOld = detectedSpec.canonicalName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const oldRe = new RegExp(escapedOld, 'gi');
      if (oldRe.test(normalizedNote)) {
        normalizedNote = normalizedNote.replace(oldRe, audited.innerArt);
      }
      if (detectedSpec.canonicalName === 'Thiên Ma Bát Âm Tâm Pháp') {
        normalizedNote = normalizedNote.replace(
          /Thiên\s+Ma\s+Bát\s+Âm(?:\s+Tâm\s+Pháp)?/gi,
          audited.innerArt,
        );
      }
    }

    // If a forbidden martial move name was cited as inner art in statusNote, replace with canonical Tâm Pháp
    if (hasForbiddenMove) {
      const moveNoteReplacements: Array<[RegExp, string]> = [
        [/Kim\s+Châm\s+Độ\s+Kiếp/gi, audited.innerArt],
        [/Đẩu\s+Chuyển\s+Tinh\s+Di/gi, audited.innerArt],
        [/Di\s+Hoa\s+Tiếp\s+Ngọc/gi, audited.innerArt],
        [/Tịch\s+Tà\s+Kiếm(?:\s+(?:Ý|Pháp))?/gi, audited.innerArt],
        [/Thiên\s+Chu\s+Vạn\s+Độc\s+Thủ/gi, audited.innerArt],
        [/Tụ\s+Tiễn/gi, audited.innerArt],
      ];
      for (const [re, rep] of moveNoteReplacements) {
        if (re.test(normalizedNote)) {
          normalizedNote = normalizedNote.replace(re, rep);
        }
      }
    }

    // Sync stale Tầng N in statusNote when layer was clamped/locked by canonical audit
    if (parsedLayer > 0 && parsedLayer !== audited.innerLayer) {
      normalizedNote = normalizedNote.replace(
        new RegExp(`(Tầng(?:\\s*thứ)?\\s*)${parsedLayer}\\b`, 'i'),
        `$1${audited.innerLayer}`,
      );
    }

    if (normalizedNote !== nextStatusNote) {
      nextStatusNote = normalizedNote;
      didChange = true;
    }
  }

  if (!didChange) return { relation: rel, changed: false };
  return {
    relation: {
      ...rel,
      realm: nextRealm,
      statusNote: nextStatusNote,
    },
    changed: true,
  };
}

/**
 * Automatically recalculates and synchronizes `destiny.realm`, NPC `relations[].realm`,
 * and `beautyBoard[].realm` on an MvuSnapshot according to the full 3-system GOSU
 * Cửu Âm Chân Kinh internal-art formula + Canonical Martial Arts & Rank Audit:
 * - Hệ 1: Nội Công Giang Hồ (5 layer-milestone groups)
 * - Hệ 2: Nội Công Thế Lực & Thập Đại Ẩn Thế
 * - Hệ 3: Nội Công Bát Đại Môn Phái (Nội 1 – Nội 6, chuẩn Cực Lạc Cốc)
 */
export function reconcileMvuSnapshotJianghuRealm(
  snapshot: MvuSnapshot | null,
): { snapshot: MvuSnapshot | null; changed: boolean } {
  if (!snapshot) return { snapshot, changed: false };

  let changed = false;
  let nextDestiny = snapshot.destiny;
  let nextTechniques = snapshot.techniques;

  // Normalize legacy Cực Lạc Cốc inner art names on MC techniques too
  if (Array.isArray(snapshot.techniques) && snapshot.techniques.length > 0) {
    let techChanged = false;
    const mappedTechs = snapshot.techniques.map((t) => {
      if (!t?.name) return t;
      const normalized = normalizeCucLacInnerArtName(t.name);
      if (normalized !== t.name.trim()) {
        techChanged = true;
        return { ...t, name: normalized };
      }
      return t;
    });
    if (techChanged) {
      nextTechniques = mappedTechs;
      changed = true;
    }
  }

  const workingForDetect =
    nextTechniques !== snapshot.techniques
      ? { ...snapshot, techniques: nextTechniques }
      : snapshot;

  const detected = detectHighestWuxiaInnerArtRank(workingForDetect);
  if (detected && snapshot.destiny) {
    const allowExactCorrection = !hasHigherUncataloguedInnerArt(
      workingForDetect,
      detected.tier.realmLevel,
    );
    const synced = syncRealmTextToGosuTier(
      snapshot.destiny.realm,
      detected.tier,
      allowExactCorrection,
    );
    if (synced.changed) {
      nextDestiny = {
        ...snapshot.destiny,
        realm: synced.nextRealm,
      };
      changed = true;
    }
  }

  let nextRelations = snapshot.relations;
  if (Array.isArray(snapshot.relations) && snapshot.relations.length > 0) {
    let relChanged = false;
    const mapped = snapshot.relations.map((rel) => {
      const r = reconcileNpcRelationGosuRealm(rel);
      if (r.changed) relChanged = true;
      return r.relation;
    });
    if (relChanged) {
      nextRelations = mapped;
      changed = true;
    }
  }

  let nextBeautyBoard = snapshot.beautyBoard;
  if (Array.isArray(snapshot.beautyBoard) && snapshot.beautyBoard.length > 0) {
    let beautyChanged = false;
    const mappedBeauty = snapshot.beautyBoard.map((item) => {
      if (!item?.hasMartialArts || !item.realm) return item;
      const combined = `${item.realm || ''} ${item.note || ''}`;
      const nameFolded = foldWuxiaRankText(item.name || '');
      const hasOverride = CANONICAL_NPC_OVERRIDES.some((ov) =>
        ov.namePatterns.some((re) => re.test(nameFolded)),
      );
      const spec = matchWuxiaInnerArtSpec(combined, item.faction);
      const layerMatch = /(?:tầng|tầng\s*thứ|đệ)\s*(\d{1,3})/i.exec(combined);
      const layer = layerMatch ? Number(layerMatch[1]) || 0 : 0;
      if (!hasOverride && !(spec && layer > 0)) return item;
      const audited = auditWuxiaNpcMartialProfile({
        name: item.name,
        faction: item.faction,
        innerArt: spec ? spec.canonicalName : item.note || item.realm,
        innerLayer: layer,
        realmText: item.realm,
        roleNote: item.note,
      });
      const synced = syncRealmTextToGosuTier(
        item.realm,
        makeTier(audited.realmLevel, audited.innerLayer, audited.innerLayer),
        true,
      );
      if (!synced.changed) return item;
      beautyChanged = true;
      return { ...item, realm: synced.nextRealm };
    });
    if (beautyChanged) {
      nextBeautyBoard = mappedBeauty;
      changed = true;
    }
  }

  if (!changed) {
    return { snapshot, changed: false };
  }

  return {
    snapshot: {
      ...snapshot,
      destiny: nextDestiny,
      techniques: nextTechniques,
      relations: nextRelations,
      beautyBoard: nextBeautyBoard,
    },
    changed: true,
  };
}
